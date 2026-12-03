(() => {
  "use strict";

  const MIN_PC_VIEWPORT_WIDTH = 1024;
  const TARGET_FRAME_INTERVAL_MS = 1000 / 30;
  const MAX_DPR = 1.5;
  const SLOW_FRAME_THRESHOLD_MS = 24;
  const SLOW_FRAME_SUSTAINED_MS = 2200;
  const SLOW_FRAME_SESSION_KEY = "discat_starfield_throttled";
  const TRANSITION_DURATION_MS = 880;

  const MOBILE_UA_PATTERN = /Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle|Opera Mini|IEMobile/i;
  const SOFTWARE_RENDERER_PATTERN =
    /swiftshader|llvmpipe|softpipe|basic render|microsoft basic|warp|software rasterizer|mesa offscreen|osmesa|apple software|subzero|\bsoftware\b/i;

  const PALETTES = {
    "one-dark": {
      product: "one",
      mode: "dark",
      shootingStar: true,
      shootingRgb: [255, 248, 224],
      shootingMaxAlpha: 0.56,
      colors: [
        [255, 248, 232],
        [208, 192, 255],
        [255, 217, 138],
        [255, 184, 220],
      ],
      dustAlpha: [0.2, 0.58],
      glowAlpha: [0.26, 0.72],
      sparkleAlpha: [0.28, 0.78],
      veilTop: "rgba(18, 14, 48, 0.72)",
      veilMid: "rgba(42, 30, 96, 0.54)",
      veilEdge: "rgba(202, 180, 255, 0.42)",
    },
    "one-light": {
      product: "one",
      mode: "light",
      shootingStar: true,
      shootingRgb: [139, 114, 255],
      shootingMaxAlpha: 0.32,
      colors: [
        [139, 114, 255],
        [240, 118, 184],
        [242, 180, 56],
        [107, 182, 255],
      ],
      dustAlpha: [0.15, 0.36],
      glowAlpha: [0.18, 0.38],
      sparkleAlpha: [0.22, 0.48],
      veilTop: "rgba(242, 232, 255, 0.74)",
      veilMid: "rgba(226, 214, 255, 0.52)",
      veilEdge: "rgba(155, 128, 255, 0.34)",
    },
    "guard-dark": {
      product: "guard",
      mode: "dark",
      traceBase: "rgba(92, 206, 242, 0.13)",
      traceFine: "rgba(116, 232, 214, 0.085)",
      viaRing: "rgba(112, 222, 255, 0.22)",
      viaCore: "rgba(12, 26, 52, 0.85)",
      chipStroke: "rgba(104, 214, 248, 0.14)",
      chipFill: "rgba(18, 42, 78, 0.26)",
      pulsePrimary: [108, 236, 255],
      pulseSecondary: [122, 244, 210],
      pulseHead: [232, 252, 255],
      pulseMaxAlpha: 0.78,
      veilTop: "rgba(8, 24, 50, 0.76)",
      veilMid: "rgba(14, 48, 86, 0.52)",
      veilEdge: "rgba(102, 230, 255, 0.52)",
    },
    "guard-light": {
      product: "guard",
      mode: "light",
      traceBase: "rgba(44, 134, 232, 0.12)",
      traceFine: "rgba(38, 178, 170, 0.085)",
      viaRing: "rgba(44, 134, 232, 0.22)",
      viaCore: "rgba(244, 250, 255, 0.92)",
      chipStroke: "rgba(44, 134, 232, 0.14)",
      chipFill: "rgba(218, 236, 255, 0.34)",
      pulsePrimary: [44, 148, 244],
      pulseSecondary: [36, 188, 166],
      pulseHead: [110, 204, 255],
      pulseMaxAlpha: 0.56,
      veilTop: "rgba(226, 242, 255, 0.76)",
      veilMid: "rgba(206, 234, 255, 0.52)",
      veilEdge: "rgba(56, 162, 245, 0.42)",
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

  /* ---------- Deterministic PRNG for tidy PCB layouts ---------- */

  function createSeededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /* ---------- Scene A: Discat One (Starry Night + Occasional Shooting Stars) ---------- */

  function buildStarSprites(doc, palette) {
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
    const total = Math.max(68, Math.min(112, Math.round(area / 15800)));
    const sparkleCount = Math.max(6, Math.min(10, Math.round(total * 0.09)));
    const glowCount = Math.round(total * 0.24);
    const stars = [];

    for (let i = 0; i < total; i += 1) {
      const kind = i < sparkleCount ? "sparkle" : i < sparkleCount + glowCount ? "glow" : "dust";
      let x = Math.random() * width;
      let y = Math.random() * height;

      if (kind === "sparkle") {
        const lane = i % 3;
        if (lane === 0) {
          x = Math.random() * width * 0.24;
          y = Math.random() * height * 0.88;
        } else if (lane === 1) {
          x = width * (0.76 + Math.random() * 0.24);
          y = Math.random() * height * 0.88;
        } else {
          x = width * (0.14 + Math.random() * 0.72);
          y = Math.random() * height * 0.24;
        }
      }

      const radius =
        kind === "sparkle"
          ? 4.2 + Math.random() * 2.8
          : kind === "glow"
            ? 1.55 + Math.random() * 0.85
            : 0.75 + Math.random() * 0.75;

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

  /* ---------- Scene B: Discat Guard (Cyber PCB + Top-to-Bottom Electric Pulses) ---------- */

  function createCircuitBoard(width, height) {
    const grid = 28;
    const cols = Math.max(12, Math.floor(width / grid));
    const rand = createSeededRandom(Math.round(width) * 31 + Math.round(height) * 17 + 711);
    const traces = [];
    const chips = [];

    // Build clean vertical + 45-degree PCB traces routed strictly from top to bottom.
    const candidateCols = [];
    for (let c = 1; c < cols; c += 1) {
      const normX = c / cols;
      const inMargin = normX < 0.25 || normX > 0.75;
      // Richer circuit density in outer margins, calmer spacing behind central forms.
      if (inMargin ? c % 2 === 1 : c % 4 === 1) {
        candidateCols.push(c);
      }
    }

    for (let idx = 0; idx < candidateCols.length; idx += 1) {
      const baseCol = candidateCols[idx];
      let x = baseCol * grid;
      let y = rand() < 0.62 ? -8 : Math.round((rand() * height * 0.14) / grid) * grid;
      const targetEndY = height * (0.72 + rand() * 0.34);
      const points = [{ x, y }];
      const bends = 1 + Math.floor(rand() * 3);
      let bendDir = baseCol < cols * 0.5 ? 1 : -1;

      for (let b = 0; b < bends && y < targetEndY - grid * 2; b += 1) {
        const drop = (2 + Math.floor(rand() * 5)) * grid;
        y = Math.min(targetEndY, y + drop);
        points.push({ x, y });

        if (y >= targetEndY - grid * 2) {
          break;
        }
        const diag = (1 + Math.floor(rand() * 2)) * grid;
        const nextX = x + bendDir * diag;
        if (nextX >= grid && nextX <= width - grid) {
          x = nextX;
          y = Math.min(targetEndY, y + diag);
          points.push({ x, y });
          if (rand() < 0.55) {
            bendDir *= -1;
          }
        }
      }

      if (y < targetEndY) {
        y = Math.min(height + 12, targetEndY);
        points.push({ x, y });
      }

      const segLengths = [];
      let totalLength = 0;
      for (let i = 1; i < points.length; i += 1) {
        const len = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
        segLengths.push(len);
        totalLength += len;
      }
      if (totalLength < 120) {
        continue;
      }

      // Via nodes along bends & endpoints that gently light up as current passes.
      const vias = [];
      let accum = 0;
      for (let i = 0; i < points.length; i += 1) {
        if (i > 0) accum += segLengths[i - 1];
        const pt = points[i];
        if (pt.y > 12 && pt.y < height - 12 && (i === 0 || i === points.length - 1 || i % 2 === 1)) {
          vias.push({ x: pt.x, y: pt.y, dist: accum, radius: i === 0 || i === points.length - 1 ? 3.2 : 2.3 });
        }
      }

      const normX = (baseCol * grid) / Math.max(width, 1);
      const isMargin = normX < 0.24 || normX > 0.76;
      traces.push({
        points,
        segLengths,
        totalLength,
        vias,
        isMargin,
        fine: idx % 3 === 1,
        colorVariant: idx % 2,
      });
    }

    // Add 4-6 subtle SMD/IC chip outlines tucked gently into the left/right margins.
    const chipSlots = [
      { rx: 0.06, ry: 0.24, w: 34, h: 48 },
      { rx: 0.14, ry: 0.68, w: 42, h: 30 },
      { rx: 0.89, ry: 0.28, w: 38, h: 44 },
      { rx: 0.85, ry: 0.72, w: 44, h: 32 },
      { rx: 0.08, ry: 0.86, w: 30, h: 30 },
      { rx: 0.92, ry: 0.52, w: 28, h: 42 },
    ];
    for (const slot of chipSlots) {
      const cx = Math.round((width * slot.rx) / grid) * grid;
      const cy = Math.round((height * slot.ry) / grid) * grid;
      chips.push({ x: cx - slot.w * 0.5, y: cy - slot.h * 0.5, w: slot.w, h: slot.h });
    }

    return { traces, chips, width, height };
  }

  function sampleTracePoint(trace, dist) {
    const clamped = Math.max(0, Math.min(trace.totalLength, dist));
    let remaining = clamped;
    for (let i = 0; i < trace.segLengths.length; i += 1) {
      const segLen = trace.segLengths[i];
      if (remaining <= segLen || i === trace.segLengths.length - 1) {
        const t = segLen > 0 ? remaining / segLen : 0;
        const p0 = trace.points[i];
        const p1 = trace.points[i + 1];
        return {
          x: p0.x + (p1.x - p0.x) * t,
          y: p0.y + (p1.y - p0.y) * t,
        };
      }
      remaining -= segLen;
    }
    const last = trace.points[trace.points.length - 1];
    return { x: last.x, y: last.y };
  }

  function buildPcbBaseLayer(doc, board, palette, dpr) {
    const off = doc.createElement("canvas");
    off.width = Math.max(1, Math.round(board.width * dpr));
    off.height = Math.max(1, Math.round(board.height * dpr));
    const octx = off.getContext("2d");
    if (!octx) {
      return null;
    }
    octx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Subtle IC chip silhouettes in outer margins
    octx.lineWidth = 1;
    for (const chip of board.chips) {
      octx.fillStyle = palette.chipFill;
      octx.strokeStyle = palette.chipStroke;
      octx.beginPath();
      octx.roundRect ? octx.roundRect(chip.x, chip.y, chip.w, chip.h, 5) : octx.rect(chip.x, chip.y, chip.w, chip.h);
      octx.fill();
      octx.stroke();

      // Tiny IC pins on left & right sides
      const pinStep = 8;
      octx.beginPath();
      for (let py = chip.y + 6; py <= chip.y + chip.h - 6; py += pinStep) {
        octx.moveTo(chip.x - 5, py);
        octx.lineTo(chip.x, py);
        octx.moveTo(chip.x + chip.w, py);
        octx.lineTo(chip.x + chip.w + 5, py);
      }
      octx.stroke();
    }

    // Static PCB traces & solder via rings
    octx.lineCap = "round";
    octx.lineJoin = "round";
    for (const trace of board.traces) {
      octx.strokeStyle = trace.fine ? palette.traceFine : palette.traceBase;
      octx.lineWidth = trace.fine ? 1 : 1.35;
      octx.beginPath();
      octx.moveTo(trace.points[0].x, trace.points[0].y);
      for (let i = 1; i < trace.points.length; i += 1) {
        octx.lineTo(trace.points[i].x, trace.points[i].y);
      }
      octx.stroke();

      for (const via of trace.vias) {
        octx.beginPath();
        octx.arc(via.x, via.y, via.radius, 0, Math.PI * 2);
        octx.fillStyle = palette.viaCore;
        octx.fill();
        octx.lineWidth = 1.1;
        octx.strokeStyle = palette.viaRing;
        octx.stroke();
      }
    }

    return off;
  }

  function strokeTraceRange(ctx, trace, startDist, endDist) {
    if (endDist <= startDist) {
      return;
    }
    const clampedStart = Math.max(0, startDist);
    const clampedEnd = Math.min(trace.totalLength, endDist);
    if (clampedEnd <= clampedStart) {
      return;
    }
    const pStart = sampleTracePoint(trace, clampedStart);
    ctx.beginPath();
    ctx.moveTo(pStart.x, pStart.y);

    let accum = 0;
    for (let i = 0; i < trace.segLengths.length; i += 1) {
      const nextAccum = accum + trace.segLengths[i];
      if (nextAccum > clampedStart && nextAccum < clampedEnd) {
        ctx.lineTo(trace.points[i + 1].x, trace.points[i + 1].y);
      }
      accum = nextAccum;
    }
    const pEnd = sampleTracePoint(trace, clampedEnd);
    ctx.lineTo(pEnd.x, pEnd.y);
    ctx.stroke();
  }

  /* ---------- Main Controller ---------- */

  function createStarfieldController(
    win = typeof window !== "undefined" ? window : null,
    doc = typeof document !== "undefined" ? document : null,
  ) {
    if (!win || !doc) {
      return null;
    }

    let canvas = null;
    let ctx = null;
    let veilCanvas = null;
    let veilCtx = null;
    let rafId = null;
    let running = false;
    let width = 0;
    let height = 0;
    let dpr = 1;

    let currentProduct = "one";
    let currentTheme = "dark";
    let oneSprites = [];
    let stars = [];
    let pcbBoard = null;
    let pcbBaseLayer = null;
    let pcbBaseTheme = "";
    let pcbPulses = [];
    let nextPcbPulseAt = 0;
    let shootingStar = null;
    let nextShootingAt = 0;

    // Product switch curtain transition state
    let transition = null;
    let transitionVeilStreams = [];

    let lastRenderAt = 0;
    let lastStepAt = 0;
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
        if (doc.body) {
          doc.body.insertBefore(canvas, doc.body.firstChild);
        }
      }
      ctx = canvas.getContext("2d", { alpha: true });
      return canvas;
    }

    function ensureVeilCanvas() {
      if (veilCanvas && veilCanvas.isConnected) {
        return veilCanvas;
      }
      veilCanvas = doc.getElementById("discat-scene-transition");
      if (!veilCanvas) {
        veilCanvas = doc.createElement("canvas");
        veilCanvas.id = "discat-scene-transition";
        veilCanvas.className = "scene-transition-canvas";
        veilCanvas.setAttribute("aria-hidden", "true");
        if (doc.body) {
          doc.body.appendChild(veilCanvas);
        }
      }
      veilCtx = veilCanvas.getContext("2d", { alpha: true });
      return veilCanvas;
    }

    function releaseVeilCanvas() {
      if (doc.documentElement) {
        doc.documentElement.dataset.sceneTransition = "idle";
      }
      if (veilCanvas) {
        veilCanvas.width = 0;
        veilCanvas.height = 0;
      }
    }

    function getOnePalette(theme = currentTheme) {
      return PALETTES[`one-${theme}`] || PALETTES["one-dark"];
    }

    function getGuardPalette(theme = currentTheme) {
      return PALETTES[`guard-${theme}`] || PALETTES["guard-dark"];
    }

    function rebuildSceneAssets() {
      const onePal = getOnePalette();
      oneSprites = buildStarSprites(doc, onePal);
      if (width > 0 && height > 0) {
        if (!stars.length) {
          stars = createStars(width, height, onePal.colors.length);
        }
        if (!pcbBoard || pcbBoard.width !== width || pcbBoard.height !== height) {
          pcbBoard = createCircuitBoard(width, height);
        }
        pcbBaseLayer = buildPcbBaseLayer(doc, pcbBoard, getGuardPalette(), dpr);
        pcbBaseTheme = currentTheme;
      }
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

      const onePal = getOnePalette();
      stars = createStars(width, height, onePal.colors.length);
      oneSprites = buildStarSprites(doc, onePal);
      pcbBoard = createCircuitBoard(width, height);
      pcbBaseLayer = buildPcbBaseLayer(doc, pcbBoard, getGuardPalette(), dpr);
      pcbBaseTheme = currentTheme;
      pcbPulses = [];

      if (transition && veilCanvas && veilCtx) {
        veilCanvas.width = Math.round(width * dpr);
        veilCanvas.height = Math.round(height * dpr);
        veilCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    function scheduleNextShootingStar(nowMs, quick = false) {
      // One: calm occasional shooting star (~11-21 seconds, or quick welcome star on transition).
      nextShootingAt = quick ? nowMs + 240 : nowMs + 11000 + Math.random() * 10000;
    }

    function spawnShootingStar(nowMs) {
      const startX = width * (0.14 + Math.random() * 0.62);
      const startY = height * (0.05 + Math.random() * 0.24);
      const travel = 175 + Math.random() * 115;
      const angle = (20 + Math.random() * 14) * (Math.PI / 180);
      shootingStar = {
        x0: startX,
        y0: startY,
        dx: Math.cos(angle) * travel,
        dy: Math.sin(angle) * travel,
        startAt: nowMs,
        durationMs: 1050 + Math.random() * 250,
      };
    }

    function scheduleNextPcbPulse(nowMs) {
      nextPcbPulseAt = nowMs + 1500 + Math.random() * 1900;
    }

    function spawnPcbPulse(nowMs, options = {}) {
      if (!pcbBoard || !pcbBoard.traces.length) {
        return;
      }
      const traces = pcbBoard.traces;
      const activeIndices = new Set(pcbPulses.map((p) => p.traceIndex));
      let traceIndex = -1;
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const candidate = Math.floor(Math.random() * traces.length);
        if (!activeIndices.has(candidate)) {
          if (!options.preferMargin || traces[candidate].isMargin || attempt > 4) {
            traceIndex = candidate;
            break;
          }
        }
      }
      if (traceIndex < 0) {
        traceIndex = Math.floor(Math.random() * traces.length);
      }
      pcbPulses.push({
        traceIndex,
        dist: options.startOffset || 0,
        speed: options.speed || 215 + Math.random() * 95,
        tailLen: 95 + Math.random() * 55,
        intensity: options.intensity || 1,
        bornAt: nowMs,
      });
    }

    function triggerProductTransition(prevProduct, nextProduct, nowMs) {
      const direction = resolveTransitionDirection(prevProduct, nextProduct);
      if (!direction || !running) {
        return;
      }
      ensureVeilCanvas();
      if (veilCanvas && veilCtx) {
        veilCanvas.width = Math.round(width * dpr);
        veilCanvas.height = Math.round(height * dpr);
        veilCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      if (doc.documentElement) {
        doc.documentElement.dataset.sceneTransition = direction;
      }

      // Build lightweight descending accent streams for the veil curtain.
      transitionVeilStreams = [];
      if (direction === "to-guard") {
        const count = Math.max(10, Math.min(18, Math.round(width / 92)));
        for (let i = 0; i < count; i += 1) {
          const baseX = ((i + 0.5) / count) * width + (Math.random() - 0.5) * 28;
          const bendAt = 0.28 + Math.random() * 0.42;
          const bendDir = Math.random() < 0.5 ? -1 : 1;
          transitionVeilStreams.push({
            x: baseX,
            bendAt,
            bendOffset: bendDir * (20 + Math.random() * 24),
            delay: Math.random() * 0.16,
            hasNode: i % 2 === 0,
          });
        }
        // Power-on wave of electric pulses cascading down the Guard PCB
        pcbPulses = [];
        for (let k = 0; k < 5; k += 1) {
          spawnPcbPulse(nowMs, {
            startOffset: -k * 36,
            speed: 310 + Math.random() * 70,
            intensity: 1.1,
          });
        }
        scheduleNextPcbPulse(nowMs + 800);
      } else {
        const count = Math.max(18, Math.min(32, Math.round(width / 54)));
        for (let i = 0; i < count; i += 1) {
          transitionVeilStreams.push({
            x: Math.random() * width,
            ry: Math.random() * 0.88,
            size: 1.4 + Math.random() * 3.4,
            sparkle: i % 4 === 0,
            colorIndex: i % 4,
          });
        }
        // Trigger a gentle welcome shooting star as the night sky unfurls from above
        shootingStar = null;
        scheduleNextShootingStar(nowMs, true);
      }

      transition = {
        direction,
        fromProduct: prevProduct,
        toProduct: nextProduct,
        startAt: nowMs,
        durationMs: TRANSITION_DURATION_MS,
      };
    }

    function stepAndDrawOneScene(targetCtx, dtSec, nowMs) {
      const palette = getOnePalette();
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

        const distNorm = Math.hypot(star.x - centerX, star.y - centerY) / maxDist;
        alpha *= 0.72 + 0.28 * Math.min(1, distNorm * 1.25);

        const rgb = palette.colors[star.colorIndex % palette.colors.length];

        if (star.kind === "sparkle") {
          const sprite = oneSprites[star.colorIndex % oneSprites.length];
          if (sprite) {
            targetCtx.globalAlpha = alpha * 0.45;
            const halo = star.radius * 3.2;
            targetCtx.drawImage(sprite, star.x - halo * 0.5, star.y - halo * 0.5, halo, halo);
          }
          targetCtx.globalAlpha = 1;
          drawFourPointSparkle(targetCtx, star.x, star.y, star.radius * (0.88 + 0.18 * wave), rgb, alpha);
        } else if (star.kind === "glow") {
          const sprite = oneSprites[star.colorIndex % oneSprites.length];
          if (sprite) {
            targetCtx.globalAlpha = alpha;
            const size = star.radius * 5.2;
            targetCtx.drawImage(sprite, star.x - size * 0.5, star.y - size * 0.5, size, size);
            targetCtx.globalAlpha = 1;
          }
        } else {
          targetCtx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
          targetCtx.beginPath();
          targetCtx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
          targetCtx.fill();
        }
      }

      if (palette.shootingStar && !shootingStar && nowMs >= nextShootingAt) {
        spawnShootingStar(nowMs);
      }
      if (shootingStar) {
        const progress = (nowMs - shootingStar.startAt) / shootingStar.durationMs;
        if (progress >= 1) {
          shootingStar = null;
          scheduleNextShootingStar(nowMs);
        } else {
          const eased = 1 - Math.pow(1 - progress, 2);
          const headX = shootingStar.x0 + shootingStar.dx * eased;
          const headY = shootingStar.y0 + shootingStar.dy * eased;
          const tailFactor = Math.max(0, eased - 0.34);
          const tailX = shootingStar.x0 + shootingStar.dx * tailFactor;
          const tailY = shootingStar.y0 + shootingStar.dy * tailFactor;
          const fade = Math.sin(progress * Math.PI) * palette.shootingMaxAlpha;
          const [sr, sg, sb] = palette.shootingRgb;

          const grad = targetCtx.createLinearGradient(headX, headY, tailX, tailY);
          grad.addColorStop(0, `rgba(${sr}, ${sg}, ${sb}, ${fade})`);
          grad.addColorStop(0.45, `rgba(${sr}, ${sg}, ${sb}, ${fade * 0.45})`);
          grad.addColorStop(1, `rgba(${sr}, ${sg}, ${sb}, 0)`);
          targetCtx.strokeStyle = grad;
          targetCtx.lineWidth = 1.75;
          targetCtx.lineCap = "round";
          targetCtx.beginPath();
          targetCtx.moveTo(headX, headY);
          targetCtx.lineTo(tailX, tailY);
          targetCtx.stroke();

          // Soft glowing star head
          targetCtx.fillStyle = `rgba(${sr}, ${sg}, ${sb}, ${Math.min(1, fade * 1.35)})`;
          targetCtx.beginPath();
          targetCtx.arc(headX, headY, 2.0, 0, Math.PI * 2);
          targetCtx.fill();
        }
      }
    }

    function stepAndDrawGuardScene(targetCtx, dtSec, nowMs) {
      const palette = getGuardPalette();
      if (!pcbBoard) {
        pcbBoard = createCircuitBoard(width, height);
      }
      if (!pcbBaseLayer || pcbBaseTheme !== currentTheme) {
        pcbBaseLayer = buildPcbBaseLayer(doc, pcbBoard, palette, dpr);
        pcbBaseTheme = currentTheme;
      }

      if (pcbBaseLayer) {
        targetCtx.drawImage(pcbBaseLayer, 0, 0, width, height);
      }

      if (pcbPulses.length < 3 && nowMs >= nextPcbPulseAt) {
        spawnPcbPulse(nowMs, { preferMargin: pcbPulses.length > 0 });
        scheduleNextPcbPulse(nowMs);
      }

      const remaining = [];
      targetCtx.lineCap = "round";
      targetCtx.lineJoin = "round";

      for (let i = 0; i < pcbPulses.length; i += 1) {
        const pulse = pcbPulses[i];
        const trace = pcbBoard.traces[pulse.traceIndex];
        if (!trace) {
          continue;
        }
        pulse.dist += pulse.speed * dtSec;
        const headDist = pulse.dist;
        const tailDist = pulse.dist - pulse.tailLen;

        if (tailDist > trace.totalLength) {
          continue;
        }
        remaining.push(pulse);

        if (headDist <= 0) {
          continue;
        }

        const clampedHead = Math.min(trace.totalLength, headDist);
        const clampedTail = Math.max(0, tailDist);
        const pHead = sampleTracePoint(trace, clampedHead);
        const pTail = sampleTracePoint(trace, clampedTail);

        const edgeFadeIn = Math.min(1, headDist / 56);
        const edgeFadeOut = Math.min(1, Math.max(0, (trace.totalLength - tailDist) / 72));
        const marginWeight = trace.isMargin ? 1.0 : 0.68;
        const alpha = palette.pulseMaxAlpha * edgeFadeIn * edgeFadeOut * marginWeight * (pulse.intensity || 1);
        if (alpha <= 0.01) {
          continue;
        }

        const rgb = trace.colorVariant === 0 ? palette.pulsePrimary : palette.pulseSecondary;
        const grad = targetCtx.createLinearGradient(pHead.x, pHead.y, pTail.x, pTail.y);
        grad.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`);
        grad.addColorStop(0.55, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha * 0.42})`);
        grad.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);

        // Soft electric bloom under the trace
        targetCtx.strokeStyle = grad;
        targetCtx.lineWidth = 4.2;
        targetCtx.globalAlpha = 0.28;
        strokeTraceRange(targetCtx, trace, clampedTail, clampedHead);

        // Crisp electric filament
        targetCtx.globalAlpha = 1;
        targetCtx.lineWidth = 1.75;
        strokeTraceRange(targetCtx, trace, clampedTail, clampedHead);

        // Glowing leading electron spark
        if (headDist < trace.totalLength) {
          const [hr, hg, hb] = palette.pulseHead;
          const headGlow = targetCtx.createRadialGradient(pHead.x, pHead.y, 0, pHead.x, pHead.y, 7.5);
          headGlow.addColorStop(0, `rgba(${hr}, ${hg}, ${hb}, ${Math.min(1, alpha * 1.15)})`);
          headGlow.addColorStop(0.4, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha * 0.55})`);
          headGlow.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
          targetCtx.fillStyle = headGlow;
          targetCtx.beginPath();
          targetCtx.arc(pHead.x, pHead.y, 7.5, 0, Math.PI * 2);
          targetCtx.fill();
        }

        // Light up vias gently as the electric pulse passes them
        for (let v = 0; v < trace.vias.length; v += 1) {
          const via = trace.vias[v];
          const delta = headDist - via.dist;
          if (delta >= -12 && delta <= pulse.tailLen * 0.9) {
            const glow = Math.max(0, 1 - Math.abs(delta - 18) / (pulse.tailLen * 0.75)) * alpha;
            targetCtx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${glow * 0.55})`;
            targetCtx.beginPath();
            targetCtx.arc(via.x, via.y, via.radius + 3.2, 0, Math.PI * 2);
            targetCtx.fill();
          }
        }
      }

      pcbPulses = remaining;
    }

    function drawTransitionVeil(progress, wipeY) {
      if (!veilCtx || !transition) {
        return;
      }
      veilCtx.clearRect(0, 0, width, height);
      const envelope = Math.sin(progress * Math.PI);
      if (envelope <= 0.01) {
        return;
      }

      if (transition.direction === "to-guard") {
        const pal = getGuardPalette();
        const curtainH = Math.max(0, Math.min(height, wipeY));

        // Top-to-bottom translucent cyber circuit veil
        const veilGrad = veilCtx.createLinearGradient(0, Math.max(0, curtainH - 280), 0, curtainH);
        veilGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
        veilGrad.addColorStop(0.65, pal.veilMid);
        veilGrad.addColorStop(1, pal.veilTop);
        veilCtx.globalAlpha = envelope * 0.62;
        veilCtx.fillStyle = veilGrad;
        veilCtx.fillRect(0, 0, width, curtainH);

        // Cascading vertical + 45° glowing circuit streams flowing from top down to wipeY
        const [pr, pg, pb] = pal.pulsePrimary;
        const [hr, hg, hb] = pal.pulseHead;
        veilCtx.lineCap = "round";
        veilCtx.lineJoin = "round";

        for (let i = 0; i < transitionVeilStreams.length; i += 1) {
          const s = transitionVeilStreams[i];
          const localP = Math.max(0, Math.min(1, (progress - s.delay) / (1 - s.delay)));
          const endY = localP * (height + 40);
          if (endY <= 4) continue;
          const startY = Math.max(0, endY - 220);
          const bendY = height * s.bendAt;

          const sGrad = veilCtx.createLinearGradient(s.x, startY, s.x, endY);
          sGrad.addColorStop(0, `rgba(${pr}, ${pg}, ${pb}, 0)`);
          sGrad.addColorStop(0.75, `rgba(${pr}, ${pg}, ${pb}, ${envelope * 0.55})`);
          sGrad.addColorStop(1, `rgba(${hr}, ${hg}, ${hb}, ${envelope * 0.85})`);

          veilCtx.globalAlpha = 1;
          veilCtx.strokeStyle = sGrad;
          veilCtx.lineWidth = 1.85;
          veilCtx.beginPath();
          const diagLen = Math.abs(s.bendOffset);
          const afterBendY = bendY + diagLen;
          const xAtY = (yy) => {
            if (yy <= bendY) return s.x;
            if (yy <= afterBendY) {
              return s.x + s.bendOffset * ((yy - bendY) / Math.max(1, diagLen));
            }
            return s.x + s.bendOffset;
          };
          veilCtx.moveTo(xAtY(startY), startY);
          if (startY < bendY && endY > bendY) {
            veilCtx.lineTo(s.x, bendY);
          }
          if (startY < afterBendY && endY > afterBendY) {
            veilCtx.lineTo(s.x + s.bendOffset, afterBendY);
          }
          const tipX = xAtY(endY);
          veilCtx.lineTo(tipX, endY);
          veilCtx.stroke();

          // Leading electric bead & via ring at bottom of descending stream
          veilCtx.fillStyle = `rgba(${hr}, ${hg}, ${hb}, ${envelope * 0.9})`;
          veilCtx.beginPath();
          veilCtx.arc(tipX, endY, s.hasNode ? 3.2 : 2.1, 0, Math.PI * 2);
          veilCtx.fill();
        }

        // Crisp glowing cyan scan-wave edge along wipeY
        const edgeGrad = veilCtx.createLinearGradient(0, wipeY - 18, 0, wipeY + 12);
        edgeGrad.addColorStop(0, "rgba(102, 230, 255, 0)");
        edgeGrad.addColorStop(0.65, pal.veilEdge);
        edgeGrad.addColorStop(1, "rgba(102, 230, 255, 0)");
        veilCtx.globalAlpha = envelope * 0.85;
        veilCtx.fillStyle = edgeGrad;
        veilCtx.fillRect(0, wipeY - 18, width, 30);
      } else {
        // Guard -> One: dreamy starry night sky cascading smoothly from top to bottom
        const pal = getOnePalette();
        const curtainH = Math.max(0, Math.min(height, wipeY));

        const skyGrad = veilCtx.createLinearGradient(0, 0, 0, Math.max(1, curtainH));
        skyGrad.addColorStop(0, pal.veilTop);
        skyGrad.addColorStop(0.72, pal.veilMid);
        skyGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        veilCtx.globalAlpha = envelope * 0.68;
        veilCtx.fillStyle = skyGrad;
        veilCtx.fillRect(0, 0, width, curtainH);

        // Shimmering stardust pouring down inside the unrolling night veil
        veilCtx.globalAlpha = 1;
        for (let i = 0; i < transitionVeilStreams.length; i += 1) {
          const st = transitionVeilStreams[i];
          const sy = st.ry * curtainH;
          if (sy < 4 || sy > curtainH - 6) continue;
          const rgb = pal.colors[st.colorIndex % pal.colors.length];
          const edgeBoost = 1 - Math.abs(sy - curtainH * 0.72) / Math.max(1, curtainH);
          const alpha = envelope * (0.35 + 0.5 * Math.max(0, edgeBoost));
          if (st.sparkle) {
            drawFourPointSparkle(veilCtx, st.x, sy, st.size * 1.4, rgb, alpha);
          } else {
            veilCtx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
            veilCtx.beginPath();
            veilCtx.arc(st.x, sy, st.size * 0.55, 0, Math.PI * 2);
            veilCtx.fill();
          }
        }

        // Gentle welcome shooting star gliding inside the unrolling starry sky veil
        if (progress > 0.18 && progress < 0.84) {
          const sp = (progress - 0.18) / 0.66;
          const sx0 = width * 0.24;
          const sy0 = Math.min(curtainH * 0.34, height * 0.16);
          const sdx = Math.min(260, width * 0.22);
          const sdy = 76;
          const hx = sx0 + sdx * sp;
          const hy = sy0 + sdy * sp;
          const tf = Math.max(0, sp - 0.36);
          const tx = sx0 + sdx * tf;
          const ty = sy0 + sdy * tf;
          const sf = Math.sin(sp * Math.PI) * pal.shootingMaxAlpha;
          const [sr, sg, sb] = pal.shootingRgb;
          const sGrad = veilCtx.createLinearGradient(hx, hy, tx, ty);
          sGrad.addColorStop(0, `rgba(${sr}, ${sg}, ${sb}, ${sf})`);
          sGrad.addColorStop(1, `rgba(${sr}, ${sg}, ${sb}, 0)`);
          veilCtx.strokeStyle = sGrad;
          veilCtx.lineWidth = 2;
          veilCtx.lineCap = "round";
          veilCtx.beginPath();
          veilCtx.moveTo(hx, hy);
          veilCtx.lineTo(tx, ty);
          veilCtx.stroke();
          veilCtx.fillStyle = `rgba(${sr}, ${sg}, ${sb}, ${Math.min(1, sf * 1.4)})`;
          veilCtx.beginPath();
          veilCtx.arc(hx, hy, 2.2, 0, Math.PI * 2);
          veilCtx.fill();
        }

        // Soft lavender aurora stardust edge along wipeY
        const edgeGrad = veilCtx.createLinearGradient(0, wipeY - 26, 0, wipeY + 14);
        edgeGrad.addColorStop(0, "rgba(186, 162, 255, 0)");
        edgeGrad.addColorStop(0.6, pal.veilEdge);
        edgeGrad.addColorStop(1, "rgba(186, 162, 255, 0)");
        veilCtx.globalAlpha = envelope * 0.85;
        veilCtx.fillStyle = edgeGrad;
        veilCtx.fillRect(0, wipeY - 26, width, 40);
      }
      veilCtx.globalAlpha = 1;
    }

    function drawSceneByProduct(targetCtx, product, dtSec, nowMs) {
      if (product === "guard") {
        stepAndDrawGuardScene(targetCtx, dtSec, nowMs);
      } else {
        stepAndDrawOneScene(targetCtx, dtSec, nowMs);
      }
    }

    function drawFrame(nowMs) {
      if (!ctx) {
        return;
      }
      const dtSec = lastStepAt ? Math.min((nowMs - lastStepAt) / 1000, 0.12) : 0;
      lastStepAt = nowMs;

      ctx.clearRect(0, 0, width, height);

      if (transition) {
        const rawProgress = (nowMs - transition.startAt) / transition.durationMs;
        if (rawProgress >= 1) {
          transition = null;
          releaseVeilCanvas();
          drawSceneByProduct(ctx, currentProduct, dtSec, nowMs);
          return;
        }
        const eased = 1 - Math.pow(1 - Math.max(0, rawProgress), 3);
        const wipeY = eased * height;

        // Top region (0 .. wipeY): newly revealed product background
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, width, wipeY);
        ctx.clip();
        drawSceneByProduct(ctx, transition.toProduct, dtSec, nowMs);
        ctx.restore();

        // Bottom region (wipeY .. height): receding previous product background
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, wipeY, width, Math.max(0, height - wipeY));
        ctx.clip();
        drawSceneByProduct(ctx, transition.fromProduct, dtSec * 0.5, nowMs);
        ctx.restore();

        drawTransitionVeil(eased, wipeY);
        return;
      }

      drawSceneByProduct(ctx, currentProduct, dtSec, nowMs);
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
      const scene = resolveSceneState(doc);
      currentProduct = scene.product;
      currentTheme = scene.theme;
      resizeCanvas();
      slowTracker.reset();
      lastRenderAt = 0;
      lastStepAt = 0;
      shootingStar = null;
      transition = null;
      releaseVeilCanvas();

      const nowMs = win.performance ? win.performance.now() : Date.now();
      scheduleNextShootingStar(nowMs);
      scheduleNextPcbPulse(nowMs);
      if (currentProduct === "guard") {
        // Launch 1 gentle initial pulse shortly after opening Guard
        spawnPcbPulse(nowMs, { startOffset: 20, preferMargin: true });
      }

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
      pcbPulses = [];
      transition = null;
      releaseVeilCanvas();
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

    function handleThemeOrProductMutation() {
      const next = resolveSceneState(doc);
      const prevProduct = currentProduct;
      const prevTheme = currentTheme;
      currentProduct = next.product;
      currentTheme = next.theme;

      if (!running) {
        return;
      }
      if (prevTheme !== currentTheme) {
        rebuildSceneAssets();
      }
      if (prevProduct !== currentProduct) {
        const nowMs = win.performance ? win.performance.now() : Date.now();
        triggerProductTransition(prevProduct, currentProduct, nowMs);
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
      getGpuProbe: () => gpuProbeResult,
      getActiveScene: () => ({ product: currentProduct, theme: currentTheme, transitioning: Boolean(transition) }),
    };
  }

  const api = {
    MIN_PC_VIEWPORT_WIDTH,
    TRANSITION_DURATION_MS,
    isPcEnvironment,
    isMotionAllowed,
    isSoftwareRendererString,
    detectHardwareAcceleration,
    evaluateStarfieldEligibility,
    createSlowFrameTracker,
    resolveSceneState,
    resolvePaletteKey,
    resolveTransitionDirection,
    createCircuitBoard,
    sampleTracePoint,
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
