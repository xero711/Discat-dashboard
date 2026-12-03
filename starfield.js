(() => {
  "use strict";

  const MIN_PC_VIEWPORT_WIDTH = 1024;
  const SLOW_FRAME_THRESHOLD_MS = 24;
  const SLOW_FRAME_SUSTAINED_MS = 2200;
  const SLOW_FRAME_SESSION_KEY = "discat_starfield_throttled";

  const MOBILE_UA_PATTERN = /Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle|Opera Mini|IEMobile/i;
  const SOFTWARE_RENDERER_PATTERN =
    /swiftshader|llvmpipe|softpipe|basic render|microsoft basic|warp|software rasterizer|mesa offscreen|osmesa|apple software|subzero|\bsoftware\b/i;

  const rendererMod =
    typeof globalThis !== "undefined" && globalThis.__DISCAT_SCENE_RENDERER__
      ? globalThis.__DISCAT_SCENE_RENDERER__
      : typeof require === "function"
        ? require("./scene-renderer.js")
        : null;

  function safeMatchMedia(win, query) {
    try {
      if (win && typeof win.matchMedia === "function") {
        return win.matchMedia(query);
      }
    } catch {
      // Ignore matchMedia failures in restricted environments.
    }
    return { matches: false, addEventListener: null, removeEventListener: null };
  }

  function isPcEnvironment(win = typeof window !== "undefined" ? window : null) {
    if (!win) {
      return false;
    }
    const nav = win.navigator || {};
    if (nav.userAgentData && nav.userAgentData.mobile === true) {
      return false;
    }
    const ua = String(nav.userAgent || "");
    if (MOBILE_UA_PATTERN.test(ua)) {
      return false;
    }
    // iPadOS Safari reports "Macintosh" in UA while exposing multi-touch points.
    if (/Macintosh/i.test(ua) && Number(nav.maxTouchPoints || 0) > 1) {
      return false;
    }
    const pointerFine = safeMatchMedia(win, "(hover: hover) and (pointer: fine)").matches;
    if (!pointerFine) {
      return false;
    }
    const width = Number(win.innerWidth || 0);
    return (
      width >= MIN_PC_VIEWPORT_WIDTH ||
      safeMatchMedia(win, `(min-width: ${MIN_PC_VIEWPORT_WIDTH}px)`).matches
    );
  }

  function isMotionAllowed(win = typeof window !== "undefined" ? window : null) {
    if (!win) {
      return false;
    }
    if (safeMatchMedia(win, "(prefers-reduced-motion: reduce)").matches) {
      return false;
    }
    const connection = win.navigator && win.navigator.connection;
    if (connection && connection.saveData === true) {
      return false;
    }
    return true;
  }

  function isSoftwareRendererString(value) {
    const text = String(value || "").trim();
    if (!text) {
      return false;
    }
    return SOFTWARE_RENDERER_PATTERN.test(text);
  }

  function detectHardwareAcceleration(doc = typeof document !== "undefined" ? document : null) {
    if (!doc || typeof doc.createElement !== "function") {
      return { supported: false, reason: "no-document", renderer: "" };
    }
    let probeCanvas = null;
    let gl = null;
    try {
      probeCanvas = doc.createElement("canvas");
      probeCanvas.width = 1;
      probeCanvas.height = 1;
      const attrs = {
        failIfMajorPerformanceCaveat: true,
        antialias: false,
        alpha: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: "low-power",
      };
      gl =
        probeCanvas.getContext("webgl2", attrs) ||
        probeCanvas.getContext("webgl", attrs) ||
        probeCanvas.getContext("experimental-webgl", attrs);
      if (!gl) {
        return { supported: false, reason: "no-hw-webgl", renderer: "" };
      }

      const rendererParts = [];
      try {
        const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
        if (debugInfo) {
          const unmaskedRenderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
          const unmaskedVendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
          if (unmaskedVendor) rendererParts.push(String(unmaskedVendor));
          if (unmaskedRenderer) rendererParts.push(String(unmaskedRenderer));
        }
      } catch {
        // Masked in privacy-hardened browsers; fall through to standard parameters.
      }
      try {
        const stdVendor = gl.getParameter(gl.VENDOR);
        const stdRenderer = gl.getParameter(gl.RENDERER);
        if (stdVendor) rendererParts.push(String(stdVendor));
        if (stdRenderer) rendererParts.push(String(stdRenderer));
      } catch {
        // Ignore parameter errors.
      }

      const combinedRenderer = rendererParts.join(" | ");
      if (isSoftwareRendererString(combinedRenderer)) {
        return { supported: false, reason: "software-renderer", renderer: combinedRenderer };
      }
      return { supported: true, reason: "ok", renderer: combinedRenderer };
    } catch {
      return { supported: false, reason: "probe-error", renderer: "" };
    } finally {
      try {
        if (gl) {
          const loseExt = gl.getExtension("WEBGL_lose_context");
          if (loseExt && typeof loseExt.loseContext === "function") {
            loseExt.loseContext();
          }
        }
      } catch {
        // Ignore cleanup errors.
      }
      if (probeCanvas) {
        probeCanvas.width = 0;
        probeCanvas.height = 0;
      }
      gl = null;
      probeCanvas = null;
    }
  }

  function readSessionThrottled(win) {
    try {
      return win && win.sessionStorage && win.sessionStorage.getItem(SLOW_FRAME_SESSION_KEY) === "1";
    } catch {
      return false;
    }
  }

  function evaluateStarfieldEligibility(options = {}) {
    const win = options.win ?? (typeof window !== "undefined" ? window : null);
    const doc = options.doc ?? (typeof document !== "undefined" ? document : null);
    const gpuProbe = options.gpuProbe ?? null;

    if (!isPcEnvironment(win)) {
      return { enabled: false, reason: "not-pc" };
    }
    if (!isMotionAllowed(win)) {
      return { enabled: false, reason: "motion-or-data-restricted" };
    }
    if (readSessionThrottled(win)) {
      return { enabled: false, reason: "session-throttled" };
    }
    const gpu = gpuProbe || detectHardwareAcceleration(doc);
    if (!gpu || !gpu.supported) {
      return { enabled: false, reason: gpu?.reason || "no-hw-webgl" };
    }
    return { enabled: true, reason: "ok", renderer: gpu.renderer || "" };
  }

  function createSlowFrameTracker() {
    let overBudgetSince = null;
    let avgDrawMs = 0;
    return {
      record(drawMs, nowMs) {
        avgDrawMs = avgDrawMs === 0 ? drawMs : avgDrawMs * 0.8 + drawMs * 0.2;
        if (avgDrawMs > SLOW_FRAME_THRESHOLD_MS) {
          if (overBudgetSince === null) {
            overBudgetSince = nowMs;
          }
          return nowMs - overBudgetSince >= SLOW_FRAME_SUSTAINED_MS;
        }
        overBudgetSince = null;
        return false;
      },
      reset() {
        overBudgetSince = null;
        avgDrawMs = 0;
      },
    };
  }

  function resolveSceneState(doc) {
    const root = doc && doc.documentElement;
    const body = doc && doc.body;
    const product =
      (root && root.dataset && root.dataset.dashboardProduct) ||
      (body && body.classList.contains("body--guard") ? "guard" : "one");
    const theme =
      (root && root.dataset && root.dataset.dashboardTheme) ||
      (body && body.classList.contains("body--light") ? "light" : "dark");
    const safeProduct = product === "guard" ? "guard" : "one";
    const safeTheme = theme === "light" ? "light" : "dark";
    return {
      product: safeProduct,
      theme: safeTheme,
      key: `${safeProduct}-${safeTheme}`,
    };
  }

  function resolvePaletteKey(doc) {
    return resolveSceneState(doc).key;
  }

  function resolveTransitionDirection(prevProduct, nextProduct) {
    if (!prevProduct || !nextProduct || prevProduct === nextProduct) {
      return null;
    }
    if (prevProduct === "one" && nextProduct === "guard") {
      return "to-guard";
    }
    if (prevProduct === "guard" && nextProduct === "one") {
      return "to-one";
    }
    return null;
  }

  function resolveWorkerUrl(doc) {
    try {
      const scripts = doc && doc.querySelectorAll ? doc.querySelectorAll('script[src*="starfield.js"]') : [];
      if (scripts.length > 0) {
        const src = scripts[scripts.length - 1].getAttribute("src") || "";
        const qIndex = src.indexOf("?");
        const query = qIndex >= 0 ? src.slice(qIndex) : "";
        return `./scene-worker.js${query}`;
      }
    } catch {
      // Fall back to bare path.
    }
    return "./scene-worker.js";
  }

  function createStarfieldController(
    win = typeof window !== "undefined" ? window : null,
    doc = typeof document !== "undefined" ? document : null,
  ) {
    if (!win || !doc) {
      return null;
    }

    let canvas = null;
    let worker = null;
    let mainRenderer = null;
    let running = false;
    let backend = "none";
    let currentProduct = "one";
    let currentTheme = "dark";
    let gpuProbeResult = null;
    let resizeTimer = null;
    let observer = null;

    const reducedMotionMq = safeMatchMedia(win, "(prefers-reduced-motion: reduce)");
    const pointerFineMq = safeMatchMedia(win, "(hover: hover) and (pointer: fine)");
    const minWidthMq = safeMatchMedia(win, `(min-width: ${MIN_PC_VIEWPORT_WIDTH}px)`);

    function setRootFlag(value) {
      if (doc.documentElement) {
        doc.documentElement.dataset.starfield = value;
      }
    }

    function createFreshCanvas() {
      const existing = doc.getElementById("discat-starfield");
      if (existing && existing.parentNode) {
        existing.parentNode.removeChild(existing);
      }
      const nextCanvas = doc.createElement("canvas");
      nextCanvas.id = "discat-starfield";
      nextCanvas.className = "starfield-canvas";
      nextCanvas.setAttribute("aria-hidden", "true");
      if (doc.body) {
        doc.body.insertBefore(nextCanvas, doc.body.firstChild);
      }
      canvas = nextCanvas;
      return nextCanvas;
    }

    function startMainThreadWebGl() {
      const api =
        (typeof globalThis !== "undefined" && globalThis.__DISCAT_SCENE_RENDERER__) || rendererMod;
      if (!api || typeof api.createWebGlSceneRenderer !== "function") {
        setRootFlag("off");
        return false;
      }
      const c = createFreshCanvas();
      mainRenderer = api.createWebGlSceneRenderer(c, {
        width: win.innerWidth || 1280,
        height: win.innerHeight || 720,
        dpr: win.devicePixelRatio || 1,
        product: currentProduct,
        theme: currentTheme,
      });
      if (!mainRenderer) {
        setRootFlag("off");
        return false;
      }
      backend = "webgl-main";
      running = true;
      if (doc.hidden) {
        mainRenderer.pause();
      }
      setRootFlag("active");
      return true;
    }

    function startWorkerWebGl() {
      const canUseWorker =
        typeof win.Worker === "function" &&
        typeof win.OffscreenCanvas === "function" &&
        typeof HTMLCanvasElement !== "undefined" &&
        typeof HTMLCanvasElement.prototype.transferControlToOffscreen === "function";

      if (!canUseWorker) {
        return false;
      }

      try {
        const c = createFreshCanvas();
        const offscreen = c.transferControlToOffscreen();
        const w = new win.Worker(resolveWorkerUrl(doc));
        worker = w;
        backend = "webgl-worker";
        running = true;

        w.onmessage = (event) => {
          const msg = event && event.data;
          if (!msg) return;
          if (msg.type === "ready") {
            if (running && worker === w) {
              setRootFlag("active");
              if (doc.hidden) {
                w.postMessage({ type: "pause" });
              }
            }
          } else if (msg.type === "init-error") {
            if (worker === w) {
              w.terminate();
              worker = null;
              running = false;
              backend = "none";
              startMainThreadWebGl();
            }
          }
        };

        w.onerror = () => {
          if (worker === w) {
            w.terminate();
            worker = null;
            running = false;
            backend = "none";
            startMainThreadWebGl();
          }
        };

        w.postMessage(
          {
            type: "init",
            canvas: offscreen,
            width: win.innerWidth || 1280,
            height: win.innerHeight || 720,
            dpr: win.devicePixelRatio || 1,
            product: currentProduct,
            theme: currentTheme,
          },
          [offscreen],
        );
        return true;
      } catch {
        if (worker) {
          worker.terminate();
          worker = null;
        }
        running = false;
        backend = "none";
        return false;
      }
    }

    function activate() {
      if (running) {
        return;
      }
      const scene = resolveSceneState(doc);
      currentProduct = scene.product;
      currentTheme = scene.theme;

      if (!startWorkerWebGl()) {
        startMainThreadWebGl();
      }
    }

    function deactivate(reason = "disabled") {
      running = false;
      backend = "none";
      if (worker) {
        try {
          worker.postMessage({ type: "destroy" });
          worker.terminate();
        } catch {
          // Ignore worker shutdown errors.
        }
        worker = null;
      }
      if (mainRenderer) {
        mainRenderer.destroy();
        mainRenderer = null;
      }
      setRootFlag("off");
      if (canvas && canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
      canvas = null;
      return reason;
    }

    function syncEligibility() {
      if (!isPcEnvironment(win) || !isMotionAllowed(win) || readSessionThrottled(win)) {
        deactivate("ineligible");
        return false;
      }
      if (!gpuProbeResult) {
        gpuProbeResult = detectHardwareAcceleration(doc);
      }
      if (!gpuProbeResult.supported) {
        deactivate(gpuProbeResult.reason);
        return false;
      }
      activate();
      return true;
    }

    function handleVisibilityChange() {
      if (!running) {
        return;
      }
      if (doc.hidden) {
        if (worker) worker.postMessage({ type: "pause" });
        if (mainRenderer) mainRenderer.pause();
      } else {
        if (worker) worker.postMessage({ type: "resume" });
        if (mainRenderer) mainRenderer.start();
      }
    }

    function handleResize() {
      if (resizeTimer !== null) {
        win.clearTimeout(resizeTimer);
      }
      resizeTimer = win.setTimeout(() => {
        resizeTimer = null;
        if (!syncEligibility()) {
          return;
        }
        const nextW = win.innerWidth || 1280;
        const nextH = win.innerHeight || 720;
        const nextDpr = win.devicePixelRatio || 1;
        if (worker) {
          worker.postMessage({ type: "resize", width: nextW, height: nextH, dpr: nextDpr });
        } else if (mainRenderer) {
          mainRenderer.resize(nextW, nextH, nextDpr);
        }
      }, 150);
    }

    function handleThemeOrProductMutation() {
      const next = resolveSceneState(doc);
      const productChanged = next.product !== currentProduct;
      const themeChanged = next.theme !== currentTheme;
      if (!productChanged && !themeChanged) {
        return;
      }
      currentProduct = next.product;
      currentTheme = next.theme;
      if (!running) {
        return;
      }
      if (worker) {
        worker.postMessage({
          type: "state",
          product: currentProduct,
          theme: currentTheme,
          transition: productChanged,
        });
      } else if (mainRenderer) {
        mainRenderer.setState(currentProduct, currentTheme, productChanged);
      }
    }

    function addMqListener(mq, fn) {
      if (!mq) return;
      if (typeof mq.addEventListener === "function") {
        mq.addEventListener("change", fn);
      } else if (typeof mq.addListener === "function") {
        mq.addListener(fn);
      }
    }

    function init() {
      doc.addEventListener("visibilitychange", handleVisibilityChange);
      win.addEventListener("resize", handleResize, { passive: true });
      addMqListener(reducedMotionMq, syncEligibility);
      addMqListener(pointerFineMq, syncEligibility);
      addMqListener(minWidthMq, syncEligibility);
      if (typeof MutationObserver === "function" && doc.documentElement) {
        observer = new MutationObserver(handleThemeOrProductMutation);
        observer.observe(doc.documentElement, {
          attributes: true,
          attributeFilter: ["data-dashboard-product", "data-dashboard-theme"],
        });
        if (doc.body) {
          observer.observe(doc.body, {
            attributes: true,
            attributeFilter: ["class"],
          });
        }
      }
      syncEligibility();
    }

    return {
      init,
      syncEligibility,
      deactivate,
      isRunning: () => running,
      getBackend: () => backend,
      getGpuProbe: () => gpuProbeResult,
      getActiveScene: () => ({ product: currentProduct, theme: currentTheme, backend }),
    };
  }

  const api = {
    MIN_PC_VIEWPORT_WIDTH,
    TRANSITION_DURATION_MS: rendererMod ? rendererMod.TRANSITION_DURATION_MS : 820,
    isPcEnvironment,
    isMotionAllowed,
    isSoftwareRendererString,
    detectHardwareAcceleration,
    evaluateStarfieldEligibility,
    createSlowFrameTracker,
    resolveSceneState,
    resolvePaletteKey,
    resolveTransitionDirection,
    createCircuitBoard: rendererMod ? rendererMod.createCircuitBoard : null,
    sampleTracePoint: rendererMod ? rendererMod.sampleTracePoint : null,
    createStarfieldController,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (typeof globalThis !== "undefined") {
    globalThis.__DISCAT_STARFIELD__ = api;
  }

  if (typeof window !== "undefined" && typeof document !== "undefined") {
    const start = () => {
      const controller = createStarfieldController(window, document);
      if (controller) {
        controller.init();
        window.__DISCAT_STARFIELD_CONTROLLER__ = controller;
      }
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", start, { once: true });
    } else {
      start();
    }
  }
})();
