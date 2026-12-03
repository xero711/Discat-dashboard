(() => {
  "use strict";

  const TRANSITION_DURATION_MS = 820;
  const THEME_MORPH_MS = 320;
  const MAX_DPR = 1.25;
  const MAX_PULSES = 4;

  const VERTEX_SHADER_SOURCE = `
    attribute vec2 a_pos;
    void main() {
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAGMENT_SHADER_SOURCE = `
    precision highp float;

    uniform vec2 u_res;
    uniform vec2 u_css_res;
    uniform float u_time;
    uniform float u_light;
    uniform float u_scene_from;
    uniform float u_scene_to;
    uniform float u_wipe;
    uniform float u_transition_active;

    // Shooting star (One): origin xy, dir xy, progress (0..1, <0 inactive), maxAlpha
    uniform vec4 u_shoot_geom;
    uniform vec2 u_shoot_meta;

    // Guard electric pulses (up to 4): head xy (uv), tail xy (uv), meta (alpha, colorMix, active, 0)
    uniform vec4 u_pulse_pts[4];
    uniform vec4 u_pulse_meta[4];

    uniform sampler2D u_pcb;

    float hash21(vec2 p) {
      p = fract(p * vec2(234.34, 435.345));
      p += dot(p, p + 34.23);
      return fract(p.x * p.y);
    }

    vec2 hash22(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.xx + p3.yz) * p3.zy);
    }

    float segDist(vec2 p, vec2 a, vec2 b, out float along) {
      vec2 pa = p - a;
      vec2 ba = b - a;
      float denom = max(dot(ba, ba), 1e-6);
      float h = clamp(dot(pa, ba) / denom, 0.0, 1.0);
      along = h;
      return length(pa - ba * h);
    }

    vec3 oneBackdrop(vec2 uv) {
      vec3 darkBase = vec3(0.098, 0.086, 0.251);
      vec3 darkA = vec3(0.769, 0.675, 1.0);
      vec3 darkB = vec3(1.0, 0.651, 0.839);
      vec3 darkC = vec3(1.0, 0.878, 0.549);

      vec3 lightBase = vec3(0.973, 0.953, 1.0);
      vec3 lightA = vec3(0.769, 0.682, 1.0);
      vec3 lightB = vec3(1.0, 0.729, 0.878);
      vec3 lightC = vec3(1.0, 0.910, 0.659);

      float dA = length((uv - vec2(0.08, -0.04)) * vec2(1.15, 1.45));
      float dB = length((uv - vec2(0.94, 0.06)) * vec2(1.2, 1.45));
      float dC = length((uv - vec2(0.52, 1.04)) * vec2(1.25, 1.55));

      float gA = smoothstep(0.78, 0.0, dA);
      float gB = smoothstep(0.75, 0.0, dB);
      float gC = smoothstep(0.74, 0.0, dC);

      vec3 darkCol = darkBase;
      darkCol = mix(darkCol, darkA, gA * 0.19);
      darkCol = mix(darkCol, darkB, gB * 0.13);
      darkCol = mix(darkCol, darkC, gC * 0.09);

      vec3 lightCol = lightBase;
      lightCol = mix(lightCol, lightA, gA * 0.26);
      lightCol = mix(lightCol, lightB, gB * 0.22);
      lightCol = mix(lightCol, lightC, gC * 0.20);

      return mix(darkCol, lightCol, u_light);
    }

    vec3 guardBackdrop(vec2 uv) {
      vec3 darkBase = vec3(0.055, 0.114, 0.220);
      vec3 darkA = vec3(0.518, 0.831, 1.0);
      vec3 darkB = vec3(0.533, 0.941, 0.824);
      vec3 darkC = vec3(1.0, 0.878, 0.549);

      vec3 lightBase = vec3(0.933, 0.969, 1.0);
      vec3 lightA = vec3(0.604, 0.831, 1.0);
      vec3 lightB = vec3(0.604, 0.941, 0.839);
      vec3 lightC = vec3(1.0, 0.910, 0.659);

      float dA = length((uv - vec2(0.08, -0.04)) * vec2(1.15, 1.45));
      float dB = length((uv - vec2(0.94, 0.06)) * vec2(1.2, 1.45));
      float dC = length((uv - vec2(0.52, 1.04)) * vec2(1.25, 1.55));

      float gA = smoothstep(0.78, 0.0, dA);
      float gB = smoothstep(0.75, 0.0, dB);
      float gC = smoothstep(0.74, 0.0, dC);

      vec3 darkCol = darkBase;
      darkCol = mix(darkCol, darkA, gA * 0.19);
      darkCol = mix(darkCol, darkB, gB * 0.13);
      darkCol = mix(darkCol, darkC, gC * 0.07);

      vec3 lightCol = lightBase;
      lightCol = mix(lightCol, lightA, gA * 0.28);
      lightCol = mix(lightCol, lightB, gB * 0.22);
      lightCol = mix(lightCol, lightC, gC * 0.16);

      return mix(darkCol, lightCol, u_light);
    }

    vec3 starPaletteColor(float idx) {
      vec3 d0 = vec3(1.0, 0.973, 0.910);
      vec3 d1 = vec3(0.816, 0.753, 1.0);
      vec3 d2 = vec3(1.0, 0.851, 0.541);
      vec3 d3 = vec3(1.0, 0.722, 0.863);

      vec3 l0 = vec3(0.545, 0.447, 1.0);
      vec3 l1 = vec3(0.941, 0.463, 0.722);
      vec3 l2 = vec3(0.949, 0.706, 0.220);
      vec3 l3 = vec3(0.420, 0.714, 1.0);

      vec3 dc = idx < 0.25 ? d0 : (idx < 0.5 ? d1 : (idx < 0.75 ? d2 : d3));
      vec3 lc = idx < 0.25 ? l0 : (idx < 0.5 ? l1 : (idx < 0.75 ? l2 : l3));
      return mix(dc, lc, u_light);
    }

    vec3 evalStarLayer(vec2 px, vec2 uv, float cellSize, float driftSpeed, float density, float sparkleChance, float centerCalm) {
      vec2 drifted = px + vec2(driftSpeed * 0.22 * u_time, driftSpeed * u_time);
      vec2 cell = floor(drifted / cellSize);
      vec2 local = fract(drifted / cellSize) - 0.5;
      float seed = hash21(cell);
      if (seed > density) {
        return vec3(0.0);
      }

      vec2 rnd = hash22(cell + 17.3);
      vec2 offset = (rnd - 0.5) * 0.72;
      vec2 diffPx = (local - offset) * cellSize;
      float d = length(diffPx);

      float period = 5.5 + rnd.x * 7.5;
      float phase = rnd.y * 6.2831853 + u_time * (6.2831853 / period);
      float twinkle = 0.5 + 0.5 * sin(phase);

      vec3 col = starPaletteColor(fract(seed * 19.7));
      float isSparkle = step(density * (1.0 - sparkleChance), seed);

      // Keep 4-point sparkles preferentially toward margins and upper sky
      float marginMask = smoothstep(0.24, 0.46, abs(uv.x - 0.5)) + smoothstep(0.26, 0.04, uv.y);
      isSparkle *= clamp(marginMask, 0.0, 1.0);

      float intensity = 0.0;
      if (isSparkle > 0.5) {
        float sr = 5.2 + rnd.x * 2.4;
        vec2 ad = abs(diffPx);
        float starShape = pow(ad.x / sr, 0.55) + pow(ad.y / sr, 0.55);
        float core = smoothstep(1.0, 0.15, starShape);
        float halo = exp(-d * 0.22) * 0.42;
        intensity = (core * 0.92 + halo) * (0.28 + 0.54 * twinkle);
      } else {
        float radius = 0.85 + rnd.x * 1.15;
        float core = smoothstep(radius + 0.65, radius * 0.15, d);
        float halo = exp(-d * (0.58 / max(radius, 0.8))) * 0.28;
        intensity = (core + halo) * (0.22 + 0.52 * twinkle);
      }

      float modeScale = mix(1.0, 0.56, u_light);
      return col * (intensity * centerCalm * modeScale);
    }

    vec3 evalOneScene(vec2 px, vec2 uv) {
      vec3 bg = oneBackdrop(uv);
      float distFromCenter = length((uv - vec2(0.5, 0.5)) * vec2(1.15, 1.0));
      float centerCalm = 0.68 + 0.32 * smoothstep(0.18, 0.62, distFromCenter);

      vec3 stars = vec3(0.0);
      stars += evalStarLayer(px, uv, 128.0, 0.75, 0.64, 0.0, centerCalm);
      stars += evalStarLayer(px + vec2(53.0, 91.0), uv, 196.0, 1.15, 0.52, 0.34, centerCalm);

      // Occasional graceful shooting star
      float shootProg = u_shoot_meta.x;
      if (shootProg >= 0.0 && shootProg <= 1.0) {
        float eased = 1.0 - (1.0 - shootProg) * (1.0 - shootProg);
        vec2 originPx = u_shoot_geom.xy * u_css_res;
        vec2 deltaPx = u_shoot_geom.zw * u_css_res;
        vec2 headPx = originPx + deltaPx * eased;
        float tailFrac = max(0.0, eased - 0.32);
        vec2 tailPx = originPx + deltaPx * tailFrac;

        float along = 0.0;
        float sd = segDist(px, tailPx, headPx, along);
        float fade = sin(shootProg * 3.14159265) * u_shoot_meta.y;
        float tailWidth = mix(0.6, 2.0, along);
        float lineMask = smoothstep(tailWidth + 1.0, 0.0, sd) * pow(along, 1.65);
        float headGlow = exp(-length(px - headPx) * 0.35) * 1.15;
        vec3 shootCol = mix(vec3(1.0, 0.97, 0.88), vec3(0.545, 0.447, 1.0), u_light);
        stars += shootCol * ((lineMask + headGlow) * fade);
      }

      // Additive in dark sky, gentle alpha-tint blend in pastel light sky
      vec3 darkResult = bg + stars;
      float rawStarMax = max(stars.r, max(stars.g, stars.b));
      vec3 lightTint = stars / max(rawStarMax, 1e-4);
      float lightStrength = clamp(rawStarMax, 0.0, 0.52);
      vec3 lightResult = mix(bg, lightTint, lightStrength);
      return mix(darkResult, lightResult, u_light);
    }

    vec3 evalGuardScene(vec2 px, vec2 uv) {
      vec3 bg = guardBackdrop(uv);
      vec4 pcb = texture2D(u_pcb, uv);
      float traceMask = pcb.r;
      float viaMask = pcb.g;
      float bloomMask = pcb.b;

      vec3 traceColDark = vec3(0.361, 0.808, 0.949);
      vec3 viaColDark = vec3(0.439, 0.871, 1.0);
      vec3 traceColLight = vec3(0.173, 0.525, 0.910);
      vec3 viaColLight = vec3(0.141, 0.698, 0.667);

      vec3 traceCol = mix(traceColDark, traceColLight, u_light);
      vec3 viaCol = mix(viaColDark, viaColLight, u_light);

      float baseTraceAlpha = mix(0.18, 0.14, u_light);
      float baseViaAlpha = mix(0.24, 0.20, u_light);
      vec3 col = mix(bg, traceCol, traceMask * baseTraceAlpha);
      col = mix(col, viaCol, viaMask * baseViaAlpha);

      // Top-to-bottom flowing electric pulses along actual PCB traces
      vec3 pulsePrimary = mix(vec3(0.424, 0.925, 1.0), vec3(0.173, 0.580, 0.957), u_light);
      vec3 pulseSecondary = mix(vec3(0.478, 0.957, 0.824), vec3(0.141, 0.737, 0.651), u_light);
      vec3 headTint = mix(vec3(0.92, 0.99, 1.0), vec3(0.40, 0.78, 1.0), u_light);

      float pulseMax = mix(0.86, 0.56, u_light);
      vec3 electric = vec3(0.0);

      for (int i = 0; i < 4; i++) {
        vec4 meta = u_pulse_meta[i];
        if (meta.z < 0.5) continue;
        vec2 headPx = u_pulse_pts[i].xy * u_css_res;
        vec2 tailPx = u_pulse_pts[i].zw * u_css_res;
        float along = 0.0;
        float d = segDist(px, tailPx, headPx, along);

        // Soft lateral corridor following the trace bends so only the copper path lights up
        float corridor = exp(-d * 0.055);
        float trail = pow(along, 1.35) * corridor;
        float headDist = length(px - headPx);
        float headSpark = exp(-headDist * 0.14);

        vec3 pCol = mix(pulsePrimary, pulseSecondary, meta.y);
        float copperEnergy = (traceMask * 1.15 + bloomMask * 0.55 + viaMask * 1.45) * trail;
        float sparkEnergy = headSpark * (0.45 + traceMask * 0.85);
        electric += (pCol * copperEnergy + headTint * sparkEnergy) * (meta.x * pulseMax);
      }

      vec3 darkResult = col + electric;
      float rawEMax = max(electric.r, max(electric.g, electric.b));
      vec3 eCol = electric / max(rawEMax, 1e-4);
      float eMag = clamp(rawEMax, 0.0, 0.65);
      vec3 lightResult = mix(col, eCol, eMag);
      return mix(darkResult, lightResult, u_light);
    }

    vec3 evalScene(float sceneId, vec2 px, vec2 uv) {
      if (sceneId > 0.5) {
        return evalGuardScene(px, uv);
      }
      return evalOneScene(px, uv);
    }

    void main() {
      vec2 uv = vec2(gl_FragCoord.x / u_res.x, 1.0 - gl_FragCoord.y / u_res.y);
      vec2 px = uv * u_css_res;

      vec3 color;
      if (u_transition_active > 0.5) {
        // Silky, natural top-to-bottom feathered morph strictly behind all UI cards
        float feather = 0.24;
        float waveRipple = sin(uv.x * 4.5 + u_time * 1.8) * 0.014;
        float wipeCenter = u_wipe * (1.0 + feather * 2.0) - feather + waveRipple;
        float mixTo = smoothstep(wipeCenter + feather, wipeCenter - feather, uv.y);

        vec3 fromCol = evalScene(u_scene_from, px, uv);
        vec3 toCol = evalScene(u_scene_to, px, uv);
        color = mix(fromCol, toCol, mixTo);

        // Whisper-soft atmospheric glow along the feathered horizon (no hard line)
        float band = exp(-pow((uv.y - wipeCenter) / 0.085, 2.0));
        float env = sin(clamp(u_wipe, 0.0, 1.0) * 3.14159265);
        vec3 seamCol = u_scene_to > 0.5
          ? mix(vec3(0.40, 0.86, 1.0), vec3(0.22, 0.64, 0.96), u_light)
          : mix(vec3(0.74, 0.64, 1.0), vec3(0.60, 0.48, 1.0), u_light);
        color = mix(color, seamCol, band * env * mix(0.11, 0.08, u_light));
      } else {
        color = evalScene(u_scene_to, px, uv);
      }

      // Subtle triangular dither to eliminate 8-bit gradient banding
      float dither = (hash21(gl_FragCoord.xy + fract(u_time)) - 0.5) / 255.0;
      gl_FragColor = vec4(clamp(color + dither, 0.0, 1.0), 1.0);
    }
  `;

  function createSeededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function createCircuitBoard(width, height) {
    const grid = 28;
    const cols = Math.max(12, Math.floor(width / grid));
    const rand = createSeededRandom(Math.round(width) * 31 + Math.round(height) * 17 + 711);
    const traces = [];
    const chips = [];

    const candidateCols = [];
    for (let c = 1; c < cols; c += 1) {
      const normX = c / cols;
      const inMargin = normX < 0.25 || normX > 0.75;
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
      traces.push({
        points,
        segLengths,
        totalLength,
        vias,
        isMargin: normX < 0.24 || normX > 0.76,
        fine: idx % 3 === 1,
        colorVariant: idx % 2,
      });
    }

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

  function make2dCanvas(w, h) {
    if (typeof OffscreenCanvas !== "undefined") {
      return new OffscreenCanvas(w, h);
    }
    if (typeof document !== "undefined") {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c;
    }
    return null;
  }

  // Bake crisp static PCB channels ONCE into a single RGBA image:
  // R = crisp copper traces & IC outlines, G = circular solder vias, B = soft wide trace bloom
  function bakePcbTextureSource(board, dpr) {
    const tw = Math.max(1, Math.round(board.width * dpr));
    const th = Math.max(1, Math.round(board.height * dpr));
    const texCanvas = make2dCanvas(tw, th);
    if (!texCanvas) {
      return null;
    }
    const ctx = texCanvas.getContext("2d");
    if (!ctx) {
      return null;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, board.width, board.height);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // B channel: soft bloom halo around traces (for silky electric pulse glow in GLSL)
    for (const trace of board.traces) {
      ctx.strokeStyle = "rgba(0, 0, 255, 0.34)";
      ctx.lineWidth = trace.fine ? 5.5 : 7.0;
      ctx.beginPath();
      ctx.moveTo(trace.points[0].x, trace.points[0].y);
      for (let i = 1; i < trace.points.length; i += 1) {
        ctx.lineTo(trace.points[i].x, trace.points[i].y);
      }
      ctx.stroke();
    }

    // R channel: crisp IC chips + copper traces
    for (const chip of board.chips) {
      ctx.fillStyle = "rgba(255, 0, 0, 0.24)";
      ctx.strokeStyle = "rgba(255, 0, 0, 0.85)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(chip.x, chip.y, chip.w, chip.h, 5);
      } else {
        ctx.rect(chip.x, chip.y, chip.w, chip.h);
      }
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      for (let py = chip.y + 6; py <= chip.y + chip.h - 6; py += 8) {
        ctx.moveTo(chip.x - 5, py);
        ctx.lineTo(chip.x, py);
        ctx.moveTo(chip.x + chip.w, py);
        ctx.lineTo(chip.x + chip.w + 5, py);
      }
      ctx.stroke();
    }

    for (const trace of board.traces) {
      ctx.strokeStyle = trace.fine ? "rgba(255, 0, 0, 0.65)" : "rgba(255, 0, 0, 0.95)";
      ctx.lineWidth = trace.fine ? 1.1 : 1.45;
      ctx.beginPath();
      ctx.moveTo(trace.points[0].x, trace.points[0].y);
      for (let i = 1; i < trace.points.length; i += 1) {
        ctx.lineTo(trace.points[i].x, trace.points[i].y);
      }
      ctx.stroke();
    }

    // G channel: circular solder vias
    for (const trace of board.traces) {
      for (const via of trace.vias) {
        ctx.strokeStyle = "rgba(0, 255, 0, 0.95)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(via.x, via.y, via.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "rgba(0, 255, 0, 0.32)";
        ctx.beginPath();
        ctx.arc(via.x, via.y, via.radius + 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    return texCanvas;
  }

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createWebGlSceneRenderer(canvas, initialOptions = {}) {
    const attrs = {
      failIfMajorPerformanceCaveat: true,
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: "low-power",
    };
    const gl =
      canvas.getContext("webgl2", attrs) ||
      canvas.getContext("webgl", attrs) ||
      canvas.getContext("experimental-webgl", attrs);
    if (!gl) {
      return null;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
    if (!vs || !fs) {
      return null;
    }
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }

    // Single fullscreen triangle (3 vertices, zero vertex overhead)
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      res: gl.getUniformLocation(program, "u_res"),
      cssRes: gl.getUniformLocation(program, "u_css_res"),
      time: gl.getUniformLocation(program, "u_time"),
      light: gl.getUniformLocation(program, "u_light"),
      sceneFrom: gl.getUniformLocation(program, "u_scene_from"),
      sceneTo: gl.getUniformLocation(program, "u_scene_to"),
      wipe: gl.getUniformLocation(program, "u_wipe"),
      transitionActive: gl.getUniformLocation(program, "u_transition_active"),
      shootGeom: gl.getUniformLocation(program, "u_shoot_geom"),
      shootMeta: gl.getUniformLocation(program, "u_shoot_meta"),
      pulsePts: gl.getUniformLocation(program, "u_pulse_pts"),
      pulseMeta: gl.getUniformLocation(program, "u_pulse_meta"),
      pcb: gl.getUniformLocation(program, "u_pcb"),
    };

    const pcbTexture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, pcbTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

    gl.useProgram(program);
    gl.uniform1i(uniforms.pcb, 0);

    // Pre-allocated typed arrays (ZERO per-frame GC allocations!)
    const pulsePtsData = new Float32Array(MAX_PULSES * 4);
    const pulseMetaData = new Float32Array(MAX_PULSES * 4);

    let width = Math.max(1, Math.round(initialOptions.width || 1280));
    let height = Math.max(1, Math.round(initialOptions.height || 720));
    let dpr = Math.min(Number(initialOptions.dpr || 1), MAX_DPR);

    let product = initialOptions.product === "guard" ? "guard" : "one";
    let theme = initialOptions.theme === "light" ? "light" : "dark";
    let lightVal = theme === "light" ? 1.0 : 0.0;
    let lightTarget = lightVal;

    let pcbBoard = null;
    let pcbPulses = [];
    let nextPcbPulseAt = 0;
    let shootingStar = null;
    let nextShootingAt = 0;
    let transition = null;

    let rafId = null;
    let paused = false;
    let destroyed = false;
    let startEpochMs = 0;
    let lastNowMs = 0;

    function nowFn() {
      return typeof performance !== "undefined" ? performance.now() : Date.now();
    }

    function uploadPcbTexture() {
      pcbBoard = createCircuitBoard(width, height);
      const texSource = bakePcbTextureSource(pcbBoard, dpr);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pcbTexture);
      if (texSource) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texSource);
      } else {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      }
      pcbPulses = [];
    }

    function resize(nextW, nextH, nextDpr) {
      width = Math.max(1, Math.round(nextW || 1));
      height = Math.max(1, Math.round(nextH || 1));
      dpr = Math.min(Number(nextDpr || 1), MAX_DPR);
      const pw = Math.max(1, Math.round(width * dpr));
      const ph = Math.max(1, Math.round(height * dpr));
      canvas.width = pw;
      canvas.height = ph;
      gl.viewport(0, 0, pw, ph);
      uploadPcbTexture();
    }

    function scheduleShootingStar(nowMs, quick) {
      nextShootingAt = quick ? nowMs + 320 : nowMs + 11000 + Math.random() * 10000;
    }

    function spawnShootingStar(nowMs) {
      const startX = 0.14 + Math.random() * 0.62;
      const startY = 0.05 + Math.random() * 0.24;
      const travelX = 0.13 + Math.random() * 0.08;
      const travelY = 0.06 + Math.random() * 0.06;
      shootingStar = {
        x0: startX,
        y0: startY,
        dx: travelX,
        dy: travelY,
        startAt: nowMs,
        durationMs: 1080 + Math.random() * 240,
      };
    }

    function schedulePcbPulse(nowMs) {
      nextPcbPulseAt = nowMs + 1500 + Math.random() * 1800;
    }

    function spawnPcbPulse(options = {}) {
      if (!pcbBoard || !pcbBoard.traces.length) {
        return;
      }
      const traces = pcbBoard.traces;
      const used = new Set(pcbPulses.map((p) => p.traceIndex));
      let traceIndex = -1;
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const idx = Math.floor(Math.random() * traces.length);
        if (!used.has(idx)) {
          if (!options.preferMargin || traces[idx].isMargin || attempt > 4) {
            traceIndex = idx;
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
        speed: options.speed || 225 + Math.random() * 85,
        tailLen: 95 + Math.random() * 55,
        intensity: options.intensity || 1.0,
      });
    }

    function setState(nextProduct, nextTheme, triggerTransition) {
      const safeProduct = nextProduct === "guard" ? "guard" : "one";
      const safeTheme = nextTheme === "light" ? "light" : "dark";
      const prevProduct = product;
      product = safeProduct;
      theme = safeTheme;
      lightTarget = theme === "light" ? 1.0 : 0.0;

      if (triggerTransition && prevProduct !== safeProduct) {
        const nowMs = nowFn();
        transition = {
          from: prevProduct === "guard" ? 1.0 : 0.0,
          to: safeProduct === "guard" ? 1.0 : 0.0,
          startAt: null,
          durationMs: TRANSITION_DURATION_MS,
        };
        if (safeProduct === "guard") {
          pcbPulses = [];
          for (let k = 0; k < 3; k += 1) {
            spawnPcbPulse({
              startOffset: -k * 52,
              speed: 265 + Math.random() * 55,
              intensity: 0.95,
              preferMargin: true,
            });
          }
          schedulePcbPulse(nowMs + 1000);
        } else {
          shootingStar = null;
          scheduleShootingStar(nowMs, true);
        }
      }
    }

    function stepAndRender(nowMs) {
      if (destroyed || paused) {
        return;
      }
      if (!startEpochMs) {
        startEpochMs = nowMs;
      }
      const dtSec = lastNowMs ? Math.min((nowMs - lastNowMs) / 1000, 0.05) : 0.016;
      lastNowMs = nowMs;
      const elapsedSec = (nowMs - startEpochMs) / 1000;

      // Smooth theme color morph at native refresh rate
      if (Math.abs(lightTarget - lightVal) > 0.001) {
        const step = dtSec / (THEME_MORPH_MS / 1000);
        if (lightTarget > lightVal) {
          lightVal = Math.min(lightTarget, lightVal + step);
        } else {
          lightVal = Math.max(lightTarget, lightVal - step);
        }
      } else {
        lightVal = lightTarget;
      }

      // Transition wipe progression (anchored cleanly on first painted rAF frame!)
      let sceneFrom = product === "guard" ? 1.0 : 0.0;
      let sceneTo = sceneFrom;
      let wipeVal = 1.0;
      let transActive = 0.0;

      if (transition) {
        if (transition.startAt === null) {
          transition.startAt = nowMs;
        }
        const raw = (nowMs - transition.startAt) / transition.durationMs;
        if (raw >= 1.0) {
          transition = null;
        } else {
          const t = Math.max(0.0, raw);
          // Silky quintic ease-in-out
          wipeVal = t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
          sceneFrom = transition.from;
          sceneTo = transition.to;
          transActive = 1.0;
        }
      }

      const oneActive = sceneTo < 0.5 || (transActive > 0.5 && sceneFrom < 0.5);
      const guardActive = sceneTo > 0.5 || (transActive > 0.5 && sceneFrom > 0.5);

      // Update shooting star (One)
      let shootProg = -1.0;
      if (oneActive) {
        if (!shootingStar && nowMs >= nextShootingAt) {
          spawnShootingStar(nowMs);
        }
        if (shootingStar) {
          shootProg = (nowMs - shootingStar.startAt) / shootingStar.durationMs;
          if (shootProg >= 1.0) {
            shootingStar = null;
            shootProg = -1.0;
            scheduleShootingStar(nowMs, false);
          }
        }
      }

      // Update Guard PCB electric pulses (strictly top-to-bottom along trace segments)
      pulsePtsData.fill(0);
      pulseMetaData.fill(0);
      if (guardActive && pcbBoard && pcbBoard.traces.length) {
        if (pcbPulses.length < 3 && nowMs >= nextPcbPulseAt) {
          spawnPcbPulse({ preferMargin: pcbPulses.length > 0 });
          schedulePcbPulse(nowMs);
        }
        const kept = [];
        for (let i = 0; i < pcbPulses.length && kept.length < MAX_PULSES; i += 1) {
          const p = pcbPulses[i];
          const trace = pcbBoard.traces[p.traceIndex];
          if (!trace) continue;
          p.dist += p.speed * dtSec;
          const tailDist = p.dist - p.tailLen;
          if (tailDist > trace.totalLength) continue;
          kept.push(p);

          if (p.dist <= 0) continue;
          const idx = kept.length - 1;
          const headPt = sampleTracePoint(trace, Math.min(trace.totalLength, p.dist));
          const tailPt = sampleTracePoint(trace, Math.max(0, tailDist));
          const fadeIn = Math.min(1.0, p.dist / 56.0);
          const fadeOut = Math.min(1.0, Math.max(0.0, (trace.totalLength - tailDist) / 72.0));
          const marginWeight = trace.isMargin ? 1.0 : 0.7;

          pulsePtsData[idx * 4 + 0] = headPt.x / width;
          pulsePtsData[idx * 4 + 1] = headPt.y / height;
          pulsePtsData[idx * 4 + 2] = tailPt.x / width;
          pulsePtsData[idx * 4 + 3] = tailPt.y / height;

          pulseMetaData[idx * 4 + 0] = fadeIn * fadeOut * marginWeight * p.intensity;
          pulseMetaData[idx * 4 + 1] = trace.colorVariant;
          pulseMetaData[idx * 4 + 2] = 1.0;
          pulseMetaData[idx * 4 + 3] = 0.0;
        }
        pcbPulses = kept;
      }

      // Bind uniforms & draw 1 single fullscreen triangle (pure GPU, < 0.05ms CPU!)
      gl.uniform2f(uniforms.res, canvas.width, canvas.height);
      gl.uniform2f(uniforms.cssRes, width, height);
      gl.uniform1f(uniforms.time, elapsedSec);
      gl.uniform1f(uniforms.light, lightVal);
      gl.uniform1f(uniforms.sceneFrom, sceneFrom);
      gl.uniform1f(uniforms.sceneTo, sceneTo);
      gl.uniform1f(uniforms.wipe, wipeVal);
      gl.uniform1f(uniforms.transitionActive, transActive);

      if (shootingStar && shootProg >= 0.0) {
        gl.uniform4f(uniforms.shootGeom, shootingStar.x0, shootingStar.y0, shootingStar.dx, shootingStar.dy);
        gl.uniform2f(uniforms.shootMeta, shootProg, lightVal > 0.5 ? 0.34 : 0.58);
      } else {
        gl.uniform4f(uniforms.shootGeom, 0, 0, 0, 0);
        gl.uniform2f(uniforms.shootMeta, -1.0, 0.0);
      }

      gl.uniform4fv(uniforms.pulsePts, pulsePtsData);
      gl.uniform4fv(uniforms.pulseMeta, pulseMetaData);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function loop(nowMs) {
      if (destroyed || paused) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(loop);
      stepAndRender(nowMs);
    }

    function start() {
      if (destroyed) return;
      paused = false;
      lastNowMs = 0;
      const nowMs = nowFn();
      if (!nextShootingAt) scheduleShootingStar(nowMs, false);
      if (!nextPcbPulseAt) schedulePcbPulse(nowMs);
      if (product === "guard" && !pcbPulses.length) {
        spawnPcbPulse({ startOffset: 24, preferMargin: true });
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(loop);
      }
    }

    function pause() {
      paused = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function destroy() {
      destroyed = true;
      pause();
      try {
        gl.deleteTexture(pcbTexture);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        const lose = gl.getExtension("WEBGL_lose_context");
        if (lose && typeof lose.loseContext === "function") {
          lose.loseContext();
        }
      } catch {
        // Ignore cleanup errors.
      }
    }

    resize(width, height, dpr);
    start();

    return {
      resize,
      setState,
      start,
      pause,
      destroy,
    };
  }

  const rendererApi = {
    TRANSITION_DURATION_MS,
    MAX_DPR,
    createCircuitBoard,
    sampleTracePoint,
    createWebGlSceneRenderer,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = rendererApi;
  }
  if (typeof globalThis !== "undefined") {
    globalThis.__DISCAT_SCENE_RENDERER__ = rendererApi;
  }
})();
