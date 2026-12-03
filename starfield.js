(() => {
  "use strict";

  const MIN_PC_VIEWPORT_WIDTH = 1024;
  const TARGET_FRAME_INTERVAL_MS = 1000 / 30;
  const MAX_DPR = 1.5;
  const SLOW_FRAME_THRESHOLD_MS = 24;
  const SLOW_FRAME_SUSTAINED_MS = 2200;
  const SLOW_FRAME_SESSION_KEY = "discat_starfield_throttled";

  const MOBILE_UA_PATTERN = /Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle|Opera Mini|IEMobile/i;
  const SOFTWARE_RENDERER_PATTERN =
    /swiftshader|llvmpipe|softpipe|basic render|microsoft basic|warp|software rasterizer|mesa offscreen|osmesa|apple software|subzero|\bsoftware\b/i;

  const PALETTES = {
    "one-dark": {
      mode: "dark",
      shootingStar: true,
      shootingColor: "rgba(255, 245, 220, 1)",
      colors: [
        [255, 248, 232],
        [208, 192, 255],
        [255, 217, 138],
        [255, 184, 220],
      ],
      dustAlpha: [0.18, 0.54],
      glowAlpha: [0.24, 0.68],
      sparkleAlpha: [0.26, 0.74],
    },
    "guard-dark": {
      mode: "dark",
      shootingStar: true,
      shootingColor: "rgba(232, 248, 255, 1)",
      colors: [
        [238, 248, 255],
        [142, 216, 255],
        [143, 240, 210],
        [255, 226, 154],
      ],
      dustAlpha: [0.18, 0.54],
      glowAlpha: [0.24, 0.68],
      sparkleAlpha: [0.26, 0.72],
    },
    "one-light": {
      mode: "light",
      shootingStar: false,
      shootingColor: "rgba(139, 114, 255, 1)",
      colors: [
        [139, 114, 255],
        [240, 118, 184],
        [242, 180, 56],
        [107, 182, 255],
      ],
      dustAlpha: [0.14, 0.34],
      glowAlpha: [0.16, 0.36],
      sparkleAlpha: [0.2, 0.44],
    },
    "guard-light": {
      mode: "light",
      shootingStar: false,
      shootingColor: "rgba(79, 163, 240, 1)",
      colors: [
        [79, 163, 240],
        [62, 198, 156],
        [120, 178, 245],
        [242, 180, 56],
      ],
      dustAlpha: [0.14, 0.34],
      glowAlpha: [0.16, 0.36],
      sparkleAlpha: [0.2, 0.44],
    },
  };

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
    const wideEnough =
      width >= MIN_PC_VIEWPORT_WIDTH ||
      safeMatchMedia(win, `(min-width: ${MIN_PC_VIEWPORT_WIDTH}px)`).matches;
    return wideEnough;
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

  function writeSessionThrottled(win) {
    try {
      if (win && win.sessionStorage) {
        win.sessionStorage.setItem(SLOW_FRAME_SESSION_KEY, "1");
      }
    } catch {
      // Ignore storage errors.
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

  function resolvePaletteKey(doc) {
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
    return `${safeProduct}-${safeTheme}`;
  }

  function buildSprites(doc, palette) {
    const sprites = [];
    for (const [r, g, b] of palette.colors) {
      const size = 24;
      const off = doc.createElement("canvas");
      off.width = size;
      off.height = size;
      const octx = off.getContext("2d");
      if (!octx) {
        sprites.push(null);
        continue;
      }
      const c = size / 2;
      const grad = octx.createRadialGradient(c, c, 0, c, c, c);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`);
      grad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, 0.72)`);
      grad.addColorStop(0.62, `rgba(${r}, ${g}, ${b}, 0.16)`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      octx.fillStyle = grad;
      octx.fillRect(0, 0, size, size);
      sprites.push(off);
    }
    return sprites;
  }

  function createStars(width, height, colorCount) {
    const area = Math.max(width * height, 1);
    const total = Math.max(64, Math.min(108, Math.round(area / 16500)));
    const sparkleCount = Math.max(6, Math.min(9, Math.round(total * 0.085)));
    const glowCount = Math.round(total * 0.22);
    const stars = [];

    for (let i = 0; i < total; i += 1) {
      const kind = i < sparkleCount ? "sparkle" : i < sparkleCount + glowCount ? "glow" : "dust";
      let x = Math.random() * width;
      let y = Math.random() * height;

      // Place signature 4-point sparkles gently toward the margins/upper sky, away from dense center forms.
      if (kind === "sparkle") {
        const lane = i % 3;
        if (lane === 0) {
          x = Math.random() * width * 0.22;
          y = Math.random() * height * 0.85;
        } else if (lane === 1) {
          x = width * (0.78 + Math.random() * 0.22);
          y = Math.random() * height * 0.85;
        } else {
          x = width * (0.14 + Math.random() * 0.72);
          y = Math.random() * height * 0.22;
        }
      }

      const radius =
        kind === "sparkle"
          ? 4.2 + Math.random() * 2.8
          : kind === "glow"
            ? 1.55 + Math.random() * 0.85
            : 0.75 + Math.random() * 0.75;

      // Calm, unhurried twinkling periods (5.5s - 14s) and whisper-slow drift (0.4 - 1.3 px/sec).
      const periodSec =
        kind === "sparkle"
          ? 8.5 + Math.random() * 5.5
          : kind === "glow"
            ? 6.0 + Math.random() * 5.0
            : 5.5 + Math.random() * 7.5;

      stars.push({
        kind,
        x,
        y,
        radius,
        colorIndex: i % colorCount,
        phase: Math.random() * Math.PI * 2,
        speedRad: (Math.PI * 2) / periodSec,
        vx: (Math.random() - 0.5) * 0.65,
        vy: -(0.35 + Math.random() * 0.85),
      });
    }
    return stars;
  }

  function drawFourPointSparkle(ctx, x, y, radius, rgb, alpha) {
    const [r, g, b] = rgb;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
    ctx.beginPath();
    const inner = radius * 0.22;
    ctx.moveTo(0, -radius);
    ctx.quadraticCurveTo(inner * 0.6, -inner * 0.6, radius, 0);
    ctx.quadraticCurveTo(inner * 0.6, inner * 0.6, 0, radius);
    ctx.quadraticCurveTo(-inner * 0.6, inner * 0.6, -radius, 0);
    ctx.quadraticCurveTo(-inner * 0.6, -inner * 0.6, 0, -radius);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function createStarfieldController(win = typeof window !== "undefined" ? window : null, doc = typeof document !== "undefined" ? document : null) {
    if (!win || !doc) {
      return null;
    }

    let canvas = null;
    let ctx = null;
    let rafId = null;
    let running = false;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let paletteKey = "";
    let palette = PALETTES["one-dark"];
    let sprites = [];
    let stars = [];
    let lastRenderAt = 0;
    let lastStepAt = 0;
    let shootingStar = null;
    let nextShootingAt = 0;
    let gpuProbeResult = null;
    let resizeTimer = null;
    let observer = null;
    const slowTracker = createSlowFrameTracker();

    const reducedMotionMq = safeMatchMedia(win, "(prefers-reduced-motion: reduce)");
    const pointerFineMq = safeMatchMedia(win, "(hover: hover) and (pointer: fine)");
    const minWidthMq = safeMatchMedia(win, `(min-width: ${MIN_PC_VIEWPORT_WIDTH}px)`);

    function ensureCanvas() {
      if (canvas && canvas.isConnected) {
        return canvas;
      }
      canvas = doc.getElementById("discat-starfield");
      if (!canvas) {
        canvas = doc.createElement("canvas");
        canvas.id = "discat-starfield";
        canvas.className = "starfield-canvas";
        canvas.setAttribute("aria-hidden", "true");
        const body = doc.body;
        if (body) {
          body.insertBefore(canvas, body.firstChild);
        }
      }
      ctx = canvas.getContext("2d", { alpha: true });
      return canvas;
    }

    function syncPalette() {
      const nextKey = resolvePaletteKey(doc);
      if (nextKey === paletteKey && sprites.length) {
        return;
      }
      paletteKey = nextKey;
      palette = PALETTES[nextKey] || PALETTES["one-dark"];
      sprites = buildSprites(doc, palette);
    }

    function resizeCanvas() {
      if (!canvas || !ctx) {
        return;
      }
      width = Math.max(1, Math.round(win.innerWidth || 0));
      height = Math.max(1, Math.round(win.innerHeight || 0));
      dpr = Math.min(Number(win.devicePixelRatio || 1), MAX_DPR);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = createStars(width, height, palette.colors.length);
    }

    function scheduleNextShootingStar(nowMs) {
      // Whisper-rare shooting star: once every 28-46 seconds, strictly subtle.
      nextShootingAt = nowMs + 28000 + Math.random() * 18000;
    }

    function maybeSpawnShootingStar(nowMs) {
      if (!palette.shootingStar || shootingStar || nowMs < nextShootingAt) {
        return;
      }
      const startX = width * (0.18 + Math.random() * 0.58);
      const startY = height * (0.06 + Math.random() * 0.24);
      const travel = 150 + Math.random() * 90;
      const angle = (22 + Math.random() * 12) * (Math.PI / 180);
      shootingStar = {
        x0: startX,
        y0: startY,
        dx: Math.cos(angle) * travel,
        dy: Math.sin(angle) * travel,
        startAt: nowMs,
        durationMs: 1150,
      };
    }

    function drawFrame(nowMs) {
      if (!ctx) {
        return;
      }
      const dtSec = lastStepAt ? Math.min((nowMs - lastStepAt) / 1000, 0.12) : 0;
      lastStepAt = nowMs;

      ctx.clearRect(0, 0, width, height);

      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const maxDist = Math.hypot(centerX, centerY) || 1;

      for (let i = 0; i < stars.length; i += 1) {
        const star = stars[i];
        star.phase += star.speedRad * dtSec;
        star.x += star.vx * dtSec;
        star.y += star.vy * dtSec;

        if (star.y < -8) star.y = height + 8;
        if (star.y > height + 8) star.y = -8;
        if (star.x < -8) star.x = width + 8;
        if (star.x > width + 8) star.x = -8;

        const wave = 0.5 + 0.5 * Math.sin(star.phase);
        const range =
          star.kind === "sparkle"
            ? palette.sparkleAlpha
            : star.kind === "glow"
              ? palette.glowAlpha
              : palette.dustAlpha;
        let alpha = range[0] + (range[1] - range[0]) * wave;

        // Keep center form reading area slightly calmer than the outer starry frame.
        const distNorm = Math.hypot(star.x - centerX, star.y - centerY) / maxDist;
        alpha *= 0.72 + 0.28 * Math.min(1, distNorm * 1.25);

        const rgb = palette.colors[star.colorIndex % palette.colors.length];

        if (star.kind === "sparkle") {
          const sprite = sprites[star.colorIndex % sprites.length];
          if (sprite) {
            ctx.globalAlpha = alpha * 0.45;
            const halo = star.radius * 3.2;
            ctx.drawImage(sprite, star.x - halo * 0.5, star.y - halo * 0.5, halo, halo);
          }
          ctx.globalAlpha = 1;
          drawFourPointSparkle(ctx, star.x, star.y, star.radius * (0.88 + 0.18 * wave), rgb, alpha);
        } else if (star.kind === "glow") {
          const sprite = sprites[star.colorIndex % sprites.length];
          if (sprite) {
            ctx.globalAlpha = alpha;
            const size = star.radius * 5.2;
            ctx.drawImage(sprite, star.x - size * 0.5, star.y - size * 0.5, size, size);
            ctx.globalAlpha = 1;
          }
        } else {
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      maybeSpawnShootingStar(nowMs);
      if (shootingStar) {
        const progress = (nowMs - shootingStar.startAt) / shootingStar.durationMs;
        if (progress >= 1) {
          shootingStar = null;
          scheduleNextShootingStar(nowMs);
        } else {
          const eased = 1 - Math.pow(1 - progress, 2);
          const headX = shootingStar.x0 + shootingStar.dx * eased;
          const headY = shootingStar.y0 + shootingStar.dy * eased;
          const tailFactor = Math.max(0, eased - 0.28);
          const tailX = shootingStar.x0 + shootingStar.dx * tailFactor;
          const tailY = shootingStar.y0 + shootingStar.dy * tailFactor;
          const fade = Math.sin(progress * Math.PI) * 0.36;

          const grad = ctx.createLinearGradient(headX, headY, tailX, tailY);
          grad.addColorStop(0, `rgba(255, 250, 235, ${fade})`);
          grad.addColorStop(1, "rgba(255, 250, 235, 0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(headX, headY);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
        }
      }
    }

    function tick(nowMs) {
      if (!running) {
        return;
      }
      rafId = win.requestAnimationFrame(tick);
      if (doc.hidden) {
        return;
      }
      if (lastRenderAt && nowMs - lastRenderAt < TARGET_FRAME_INTERVAL_MS) {
        return;
      }
      lastRenderAt = nowMs;

      const drawStart = win.performance ? win.performance.now() : nowMs;
      drawFrame(nowMs);
      const drawEnd = win.performance ? win.performance.now() : nowMs;
      if (slowTracker.record(drawEnd - drawStart, nowMs)) {
        writeSessionThrottled(win);
        deactivate("slow-frame-fallback");
      }
    }

    function setRootFlag(stateValue) {
      if (doc.documentElement) {
        doc.documentElement.dataset.starfield = stateValue;
      }
    }

    function activate() {
      if (running) {
        return;
      }
      ensureCanvas();
      if (!ctx) {
        setRootFlag("off");
        return;
      }
      syncPalette();
      resizeCanvas();
      slowTracker.reset();
      lastRenderAt = 0;
      lastStepAt = 0;
      shootingStar = null;
      const nowMs = win.performance ? win.performance.now() : Date.now();
      scheduleNextShootingStar(nowMs);
      running = true;
      setRootFlag("active");
      drawFrame(nowMs);
      if (!doc.hidden) {
        rafId = win.requestAnimationFrame(tick);
      }
    }

    function deactivate(reason = "disabled") {
      running = false;
      if (rafId !== null && typeof win.cancelAnimationFrame === "function") {
        win.cancelAnimationFrame(rafId);
      }
      rafId = null;
      shootingStar = null;
      setRootFlag("off");
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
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
        if (rafId !== null && typeof win.cancelAnimationFrame === "function") {
          win.cancelAnimationFrame(rafId);
          rafId = null;
        }
        return;
      }
      lastStepAt = 0;
      lastRenderAt = 0;
      slowTracker.reset();
      if (rafId === null) {
        rafId = win.requestAnimationFrame(tick);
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
        resizeCanvas();
      }, 160);
    }

    function handleThemeMutation() {
      if (!running) {
        return;
      }
      syncPalette();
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
        observer = new MutationObserver(handleThemeMutation);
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
      getGpuProbe: () => gpuProbeResult,
    };
  }

  const api = {
    MIN_PC_VIEWPORT_WIDTH,
    isPcEnvironment,
    isMotionAllowed,
    isSoftwareRendererString,
    detectHardwareAcceleration,
    evaluateStarfieldEligibility,
    createSlowFrameTracker,
    resolvePaletteKey,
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
