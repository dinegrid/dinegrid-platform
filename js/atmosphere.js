// Hero "liquid light" atmosphere: a flowing, domain-warped colour field rendered
// on the GPU behind the showcase. It morphs palette with the active website and
// reacts to scroll energy and the pointer. If WebGL is unavailable the original
// CSS wash stays in place, so nothing breaks.

import { createGL, createProgram, drawFullscreen, getUniforms, hexToRgb, lerp, clamp } from "./gl.js";

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;
uniform float uScroll;
uniform float uEnergy;
uniform vec2 uMouse;
uniform vec2 uGlow;
uniform vec3 uBase;
uniform vec3 uLight;
uniform vec3 uAccent;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = m * p + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * asp, uv.y);
  float t = uTime * 0.055;
  float e = uEnergy;

  // Domain-warped flow field
  vec2 q = vec2(fbm(p * 1.35 + vec2(0.0, t) + uScroll * 0.35),
                fbm(p * 1.35 + vec2(4.7, -t * 0.7) + 3.1));
  vec2 r = vec2(fbm(p * 1.6 + 2.6 * q + vec2(1.7, 9.2) + t * 0.6 + e * 0.5),
                fbm(p * 1.6 + 2.6 * q + vec2(8.3, 2.8) - t * 0.5));
  float f = fbm(p * 1.35 + 2.8 * r);

  vec3 col = uBase;

  // Airy diagonal wash so the copy side stays calm and legible
  float wash = smoothstep(0.12, 1.0, 1.0 - uv.x * 0.55 - (1.0 - uv.y) * 0.22 + (f - 0.55) * 1.2);
  col = mix(col, uLight, clamp(wash * 0.94, 0.0, 1.0));

  // Accent currents drifting through the right-hand side
  float swirl = smoothstep(0.48, 0.86, f + 0.09 * sin(uv.x * 4.0 - uv.y * 3.0 + t * 4.0 + uScroll * 3.0));
  float bias = smoothstep(0.12, 1.0, uv.x * 0.85 + (1.0 - uv.y) * 0.42);
  col = mix(col, mix(uBase, uAccent, 0.62), swirl * 0.44 * bias);

  // Warm bounce bottom-left
  float corner = smoothstep(0.7, 0.0, uv.x + uv.y * 0.85 + (f - 0.5) * 0.4);
  col = mix(col, mix(uBase, uAccent, 0.38), corner * 0.26);

  // Spotlight glow behind the phone
  vec2 g = p - uGlow;
  col += uLight * exp(-dot(g, g) * 3.1) * 0.42;

  // Pointer light
  vec2 m = p - vec2(uMouse.x * asp, uMouse.y);
  col += uLight * exp(-dot(m, m) * 6.0) * 0.28;

  // Soft flowing ribbons
  float rib = fbm(vec2(p.x * 1.8 + r.x * 1.9 + t * 0.9, p.y * 3.4 - t * 0.55 + r.y));
  col += (rib - 0.5) * 0.085 * (uLight + 0.25);

  // Dither + subtle grain to keep gradients silky
  float gr = hash(gl_FragCoord.xy + fract(uTime * 0.7) * 173.0) - 0.5;
  col += gr * 0.042;

  // Gentle vignette
  vec2 vg = (uv - vec2(0.5, 0.52)) * vec2(1.05, 1.12);
  col *= 1.0 - 0.15 * dot(vg, vg);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export function initAtmosphere(canvas, stage, reduced) {
  const gl = createGL(canvas, { alpha: false });
  if (!gl) return null;

  let program, U, buffer;
  try {
    program = createProgram(gl, VERT, FRAG);
    U = getUniforms(gl, program, [
      "uRes", "uTime", "uScroll", "uEnergy", "uMouse", "uGlow", "uBase", "uLight", "uAccent",
    ]);
    buffer = drawFullscreen(gl, program);
  } catch (err) {
    console.warn("[atmosphere]", err);
    return null;
  }

  const state = {
    time: 14,
    scroll: 0,
    energy: 0,
    lastScroll: 0,
    mouse: { x: 0.72, y: 0.5 },
    mouseT: { x: 0.72, y: 0.5 },
    cur: { base: [1, 0.82, 0.34], light: [1, 0.95, 0.76], accent: [1, 0.41, 0.22] },
    from: null,
    to: null,
    fade: 1,
  };
  let raf = 0;
  let visible = true;
  let last = 0;
  let width = 2;
  let height = 2;

  function resize() {
    const w = stage.clientWidth || 1;
    const h = stage.clientHeight || 1;
    // Smooth gradients do not need retina resolution; render lighter and let CSS upscale.
    const scale = w < 700 ? 0.72 : 0.62;
    const bw = Math.round(clamp(w * scale, 2, 1280));
    const bh = Math.round(clamp(h * scale, 2, 900));
    if (bw === width && bh === height) return;
    width = bw;
    height = bh;
    canvas.width = bw;
    canvas.height = bh;
    if (reduced.matches) draw();
  }

  function draw() {
    if (!gl || gl.isContextLost()) return;
    const asp = width / height;
    const glow = asp > 1.05 ? [0.72 * asp, 0.5] : [0.5 * asp, 0.56];
    const c = state.cur;
    gl.viewport(0, 0, width, height);
    gl.useProgram(program);
    gl.uniform2f(U.uRes, width, height);
    gl.uniform1f(U.uTime, state.time);
    gl.uniform1f(U.uScroll, state.scroll);
    gl.uniform1f(U.uEnergy, state.energy);
    gl.uniform2f(U.uMouse, state.mouse.x * asp, 1 - state.mouse.y);
    gl.uniform2f(U.uGlow, glow[0], glow[1]);
    gl.uniform3f(U.uBase, c.base[0], c.base[1], c.base[2]);
    gl.uniform3f(U.uLight, c.light[0], c.light[1], c.light[2]);
    gl.uniform3f(U.uAccent, c.accent[0], c.accent[1], c.accent[2]);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function mixPalette(a, b, t) {
    return {
      base: a.base.map((v, i) => lerp(v, b.base[i], t)),
      light: a.light.map((v, i) => lerp(v, b.light[i], t)),
      accent: a.accent.map((v, i) => lerp(v, b.accent[i], t)),
    };
  }

  function tick(now) {
    raf = 0;
    if (!visible) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (!reduced.matches) state.time += dt;

    if (state.to && state.fade < 1) {
      state.fade = Math.min(1, state.fade + dt / 1.15);
      const k = 1 - Math.pow(1 - state.fade, 3);
      state.cur = mixPalette(state.from, state.to, k);
    }
    state.mouse.x = lerp(state.mouse.x, state.mouseT.x, 1 - Math.pow(0.001, dt));
    state.mouse.y = lerp(state.mouse.y, state.mouseT.y, 1 - Math.pow(0.001, dt));
    state.energy *= Math.pow(0.12, dt);
    draw();
    if (!reduced.matches && visible) raf = requestAnimationFrame(tick);
  }

  function wake() {
    if (reduced.matches) {
      draw();
      return;
    }
    if (!raf && visible) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  }

  const paletteOf = (site) => ({ base: hexToRgb(site.base), light: hexToRgb(site.light), accent: hexToRgb(site.accent) });

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    },
    { threshold: 0 },
  );
  io.observe(stage);

  document.addEventListener("visibilitychange", () => {
    visible = !document.hidden && stage.getBoundingClientRect().bottom > 0;
    if (!document.hidden) wake();
  });

  // If the GPU drops the context, fade back to the CSS wash.
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    stage.classList.remove("gl-ready");
  });

  resize();
  state.cur = paletteOf({ base: "#ffcb56", light: "#fff1c2", accent: "#ff6937" });
  state.from = state.cur;
  state.to = state.cur;
  draw();
  wake();

  return {
    resize,
    setPalette(site, immediate = false) {
      const next = paletteOf(site);
      if (immediate || reduced.matches) {
        state.cur = next;
        state.from = state.to = next;
        state.fade = 1;
        draw();
        return;
      }
      state.from = state.cur;
      state.to = next;
      state.fade = 0;
      wake();
    },
    setScroll(p) {
      const prev = state.scroll;
      state.scroll = p;
      const delta = Math.abs(p - prev) * 2;
      state.energy = Math.min(1.2, state.energy + delta * 0.9);
      if (reduced.matches) draw();
      else wake();
    },
    setPointer(x, y) {
      state.mouseT.x = x;
      state.mouseT.y = y;
    },
  };
}
