// DineGrid Premium "3D Lab"
// A real-time, raymarched coffee cup rendered with raw WebGL and one fragment shader.
// No Three.js, no model files, no video: the scene is signed-distance fields,
// analytic studio lighting and a scroll-driven camera.
//
// Scroll choreography (mapped from the section's scroll progress):
//   0.00 - 0.27  hero turntable push-in
//   0.27 - 0.53  exploded view  (saucer drops, coffee lifts out, beans spread)
//   0.53 - 0.79  reassemble + glaze close-up
//   0.79 - 1.00  Premium hero angle + call to action
// Drag spins the cup; moving the pointer tilts the camera; glaze swatches re-skin uGlaze.
// The cup's outside carries a photographic coffee wrap (UV-mapped from assets/coffee-wrap.jpg),
// mirrored at the seam and blended into the selected glaze.

import { createGL, createProgram, drawFullscreen, getUniforms, hexToRgb, lerp, clamp, smoothstep } from "./gl.js";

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
uniform float uYaw;
uniform float uPitch;
uniform float uDist;
uniform float uLookY;
uniform float uExplode;
uniform vec2 uPointer;
uniform vec2 uCenter;
uniform vec3 uGlaze;
uniform sampler2D uPhoto;
uniform float uPhotoOn;

const float FLOOR_Y = -0.62;
const float EYE = 1.55; // focal length (in half-screen-height units)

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

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float sdRoundCyl(vec3 p, float r, float h, float rb) {
  vec2 d = vec2(length(p.xz) - r + rb, abs(p.y) - h + rb);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - rb;
}
float sdTorusY(vec3 p, vec2 t) { return length(vec2(length(p.xz) - t.x, p.y)) - t.y; }
float sdTorusZ(vec3 p, vec2 t) { return length(vec2(length(p.xy) - t.x, p.z)) - t.y; }
float sdSeg2(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
float sdEllipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / k1;
}

float sdBean(vec3 q) {
  float d = sdEllipsoid(q, vec3(0.185, 0.105, 0.125));
  // wavy crease carved into the two flat faces only
  float wave = 0.03 * sin(q.x * 24.0);
  float groove = max(abs(q.z - wave) - 0.019, abs(q.x) - 0.135);
  d = max(d, -max(groove, 0.042 - abs(q.y)));
  return d;
}

// ---------- Scene ----------
vec2 map(vec3 p) {
  float e = uExplode;
  float cupBase = 0.058 + 0.16 * e;
  float cofY = cupBase + 0.875 + 0.66 * e;

  // Studio floor
  vec2 res = vec2(p.y - FLOOR_Y, 5.0);

  // Saucer (drops away in the exploded view)
  vec3 ps = p;
  ps.y -= -0.32 * e;
  float dSaucer = smin(
    sdRoundCyl(ps - vec3(0.0, 0.045, 0.0), 1.12, 0.03, 0.028),
    sdTorusY(ps - vec3(0.0, 0.088, 0.0), vec2(1.055, 0.055)),
    0.06
  );
  if (dSaucer < res.x) res = vec2(dSaucer, 2.0);

  // Cup: revolved wall profile + base + handle
  vec3 pc = p;
  pc.y -= cupBase;
  vec2 pr = vec2(length(pc.xz), pc.y);
  float hh = clamp(pc.y / 1.06, 0.0, 1.0);
  float thick = 0.043 + 0.012 * sin(hh * 3.14159);
  float dWall = sdSeg2(pr, vec2(0.452, 0.052), vec2(0.605, 1.04)) - thick;
  float dBase = sdRoundCyl(pc - vec3(0.0, 0.048, 0.0), 0.48, 0.03, 0.026);
  float dCup = smin(dWall, dBase, 0.05);
  float dHandle = sdTorusZ(pc - vec3(0.835, 0.56, 0.0), vec2(0.262, 0.064));
  dCup = smin(dCup, dHandle, 0.07);
  if (dCup < res.x) res = vec2(dCup, 1.0);

  // Coffee disc with heart latte art (lifts out of the cup when exploded)
  vec3 pf = p;
  pf.y -= cofY;
  // The latte art turns to face the camera, like a barista presenting the cup.
  pf.xz = rot(-uYaw - 0.06 * e) * pf.xz;
  float dCoffee = sdRoundCyl(pf, 0.558, 0.017, 0.014);
  if (dCoffee < res.x) res = vec2(dCoffee, 3.0);

  // Floating coffee beans
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float dir = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
    float ang = 0.6 + fi * 1.2566 + uYaw * 0.22 + e * 0.55 + uTime * 0.045 * dir;
    float rad = (1.58 + 0.22 * sin(fi * 2.3 + 0.8)) * (1.0 + e * 0.34);
    float hgt = 0.30 + 0.40 * sin(fi * 1.9 + 0.4) + e * (0.55 + 0.15 * fi);
    vec3 c = vec3(cos(ang) * rad, hgt, sin(ang) * rad);
    vec3 q = p - c;
    float bl = length(q);
    float db;
    if (bl > 0.46) {
      db = bl - 0.27;
    } else {
      q.xz = rot(-ang + 1.35 + fi * 0.8 + e * (1.1 + fi * 0.28) + uTime * 0.1 * dir) * q.xz;
      q.xy = rot(0.45 + fi * 0.85 + 0.35 * sin(uTime * 0.25 + fi)) * q.xy;
      db = sdBean(q);
    }
    if (db < res.x) res = vec2(db, 4.0);
  }
  return res;
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.0016, -0.0016);
  return normalize(
    e.xyy * map(p + e.xyy).x +
    e.yyx * map(p + e.yyx).x +
    e.yxy * map(p + e.yxy).x +
    e.xxx * map(p + e.xxx).x
  );
}

float calcAO(vec3 p, vec3 n) {
  float occ = 0.0, sca = 1.0;
  for (int i = 0; i < 5; i++) {
    float h = 0.02 + 0.095 * float(i);
    float d = map(p + n * h).x;
    occ += (h - d) * sca;
    sca *= 0.72;
  }
  return clamp(1.0 - 1.55 * occ, 0.0, 1.0);
}

float softShadow(vec3 ro, vec3 rd, float mint, float maxt, float k) {
  float res = 1.0;
  float t = mint;
  for (int i = 0; i < 26; i++) {
    float h = map(ro + rd * t).x;
    res = min(res, k * h / t);
    t += clamp(h, 0.025, 0.32);
    if (res < 0.004 || t > maxt) break;
  }
  return clamp(res, 0.0, 1.0);
}

// Analytic studio environment used for glossy reflections
vec3 studio(vec3 d) {
  float up = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = mix(vec3(0.035, 0.02, 0.012), vec3(0.20, 0.125, 0.075), smoothstep(0.0, 1.0, up));
  // overhead softbox
  float sb = smoothstep(0.42, 0.93, dot(d, normalize(vec3(-0.32, 0.86, 0.42))));
  col += vec3(1.0, 0.87, 0.68) * sb * 1.45;
  // warm rim strip from behind-right
  float strip = smoothstep(0.80, 0.985, dot(d, normalize(vec3(0.78, 0.26, -0.56))));
  col += vec3(1.0, 0.70, 0.40) * strip * 1.35;
  // soft front fill card
  float card = smoothstep(0.74, 0.97, dot(d, normalize(vec3(0.5, 0.12, 0.86))));
  col += vec3(0.42, 0.34, 0.26) * card * 0.65;
  return col;
}

vec3 backdrop(vec2 uv0) {
  vec2 d = uv0 - uCenter;
  float glow = exp(-dot(d * vec2(0.82, 0.95), d * vec2(0.82, 0.95)) * 0.62);
  float halo = exp(-dot((d - vec2(0.0, 0.22)) * vec2(2.2, 2.6), (d - vec2(0.0, 0.22)) * vec2(2.2, 2.6)) * 0.9);
  vec3 col = vec3(0.045, 0.028, 0.018);
  col += vec3(0.30, 0.165, 0.075) * glow * 0.9;
  col += vec3(0.55, 0.30, 0.12) * halo * 0.34;
  return col;
}

vec3 coffeeAlbedo(vec3 pf) {
  vec2 q = pf.xz;
  float rad = length(q);
  // hand-poured heart, pointing up-screen (-z), gently wobbling as milk would
  vec2 h = vec2(q.x, -q.y) / 0.285;
  h.y -= 0.12;
  h += 0.018 * vec2(sin(h.y * 9.0 + uTime * 0.3), sin(h.x * 8.0 - uTime * 0.25));
  float heart = pow(h.x * h.x + h.y * h.y - 1.0, 3.0) - h.x * h.x * h.y * h.y * h.y;
  float milk = smoothstep(0.02, -0.035, heart);
  float ring = smoothstep(0.11, 0.0, abs(heart)) * (1.0 - milk);

  float ang = atan(q.y, q.x);
  vec2 sp = q * 5.2 + vec2(cos(ang + uTime * 0.08), sin(ang + uTime * 0.08)) * 0.55 + uTime * 0.05;
  float swirl = fbm(sp);
  vec3 espresso = vec3(0.145, 0.058, 0.024);
  vec3 crema = vec3(0.66, 0.38, 0.16);
  vec3 col = mix(espresso, crema, smoothstep(0.22, 0.86, swirl + rad * 0.62));
  col = mix(col, vec3(0.94, 0.78, 0.55), ring * 0.8);
  col = mix(col, vec3(0.985, 0.94, 0.85), milk);
  // micro-foam shimmer inside the milk
  col *= 0.955 + 0.045 * sin(rad * 70.0 + swirl * 5.0);
  // side wall of the disc
  float edge = smoothstep(0.50, 0.562, rad);
  col = mix(col, vec3(0.42, 0.25, 0.12), edge);
  return col;
}

vec3 shade(vec3 p, vec3 n, vec3 rd, float mat) {
  vec3 keyDir = normalize(vec3(-0.42, 0.86, 0.55));
  vec3 rimDir = normalize(vec3(0.78, 0.30, -0.55));
  vec3 fillDir = normalize(vec3(0.55, 0.18, 0.82));
  vec3 keyCol = vec3(1.0, 0.88, 0.74);
  vec3 rimCol = vec3(1.0, 0.60, 0.30);
  vec3 fillCol = vec3(0.50, 0.46, 0.44);

  float e = uExplode;

  // ---- matte studio floor ----
  if (mat > 4.5) {
    float dist = length(p.xz);
    float pool = exp(-dist * dist * 0.13);
    float sh = softShadow(p + n * 0.004, keyDir, 0.06, 7.5, 4.2);
    vec3 base = vec3(0.050, 0.032, 0.022);
    vec3 lit = base + vec3(0.46, 0.285, 0.14) * pool * 0.62;
    vec3 col = base * 0.85 + (lit - base) * (0.16 + 0.84 * sh);
    // subtle warm bounce from the glaze
    col += uGlaze * pool * 0.035 * sh;
    return col;
  }

  vec3 albedo = vec3(0.9);
  float specPow = 90.0, specAmt = 0.9, refl = 0.35;
  float inner = 0.0;

  if (mat < 1.5) {
    // glazed ceramic cup: cream interior, coloured glaze outside
    vec3 pc = p;
    pc.y -= 0.058 + 0.16 * e;
    float r = length(pc.xz);
    float hh = clamp(pc.y / 1.06, 0.0, 1.0);
    float rc = mix(0.452, 0.605, hh);
    float interior = step(pc.y, 1.0) * step(r, rc - 0.012) * step(0.075, pc.y);
    inner = interior;
    // rich, glazed colour: slightly boosted saturation over the swatch
    vec3 glaze = mix(vec3(dot(uGlaze, vec3(0.333))), uGlaze, 1.22);
    albedo = mix(glaze, vec3(0.965, 0.925, 0.855), interior);
    specPow = 120.0; specAmt = 1.05; refl = 0.55;
    // Photographic coffee wrap: UV-mapped around the outside wall, mirrored at
    // the seam so there is no visible join. Fades out at the rim, base and handle.
    float wrapMask = 0.0;
    if (uPhotoOn > 0.5) {
      float ang = atan(pc.z, pc.x);
      float uu = ang * 0.15915494 + 0.81; // offset so the latte faces the camera first
      float mu = 1.0 - abs(2.0 * fract(uu) - 1.0);
      float band = smoothstep(0.05, 0.22, pc.y) * (1.0 - smoothstep(0.78, 0.98, pc.y));
      float handleFade = smoothstep(0.42, 0.72, pc.x) * smoothstep(0.30, 0.48, pc.y) * (1.0 - smoothstep(0.72, 0.85, pc.y));
      vec3 photo = texture2D(uPhoto, vec2(mu, clamp(pc.y / 1.06, 0.0, 1.0))).rgb;
      float lum = dot(photo, vec3(0.299, 0.587, 0.114));
      vec3 photoTinted = photo * mix(vec3(1.0), glaze * 1.30, 0.32);
      wrapMask = band * (1.0 - handleFade) * (1.0 - interior);
      // coffee tones print strongly; the photo's white background melts into the glaze
      float amt = wrapMask * (0.16 + 0.66 * smoothstep(0.92, 0.40, lum));
      albedo = mix(albedo, photoTinted, amt);
      specPow = mix(specPow, mix(55.0, 150.0, lum), wrapMask * 0.45);
      refl = mix(refl, 0.38, wrapMask * 0.4);
    }
    // fine ceramic speckle so the glaze is not perfectly CG-smooth
    float grain = noise(vec2(pc.x * 16.0 + pc.y * 6.0, pc.z * 16.0 - pc.y * 3.0));
    albedo *= 0.97 + 0.05 * grain * (1.0 - wrapMask);
  } else if (mat < 2.5) {
    // ivory saucer
    albedo = vec3(0.945, 0.90, 0.82);
    specPow = 85.0; specAmt = 0.85; refl = 0.42;
  } else if (mat < 3.5) {
    // espresso + milk heart
    vec3 pf = p;
    pf.y -= 0.058 + 0.16 * e + 0.875 + 0.66 * e;
    pf.xz = rot(-uYaw - 0.06 * e) * pf.xz;
    albedo = coffeeAlbedo(pf);
    specPow = 190.0; specAmt = 1.15; refl = 0.32;
  } else {
    // roasted bean
    albedo = vec3(0.205, 0.092, 0.044) + 0.03 * n.y;
    specPow = 55.0; specAmt = 0.6; refl = 0.28;
  }

  float ao = calcAO(p, n);
  float sh = softShadow(p + n * 0.004, keyDir, 0.035, 5.0, 13.0);
  float dif = max(dot(n, keyDir), 0.0);
  vec3 hv = normalize(keyDir - rd);
  float spe = pow(max(dot(n, hv), 0.0), specPow) * specAmt * sh;
  float ndv = max(dot(n, -rd), 0.0);
  float fres = pow(1.0 - ndv, 4.0);

  // rim light (back-right) picks out the silhouette
  float rimDif = max(dot(n, rimDir), 0.0);
  vec3 rhv = normalize(rimDir - rd);
  float rimSpe = pow(max(dot(n, rhv), 0.0), specPow * 0.65) * (0.35 + 0.65 * rimDif);
  float rimFres = pow(1.0 - ndv, 2.6) * (0.35 + 0.65 * rimDif);

  vec3 col = albedo * (vec3(0.075, 0.06, 0.055) + keyCol * dif * sh * 1.12
             + fillCol * max(dot(n, fillDir), 0.0) * 0.22 * ao);
  col += keyCol * spe * 1.15;
  col += rimCol * (rimSpe * 0.55 + rimFres * albedo * 0.55);
  col += studio(reflect(rd, n)) * fres * refl * (0.30 + 0.70 * ao);
  col *= mix(1.0, ao, 0.55);
  // warm bounce inside the cup so the cream interior reads in the exploded view
  col += albedo * vec3(0.50, 0.33, 0.19) * inner * (0.35 + 0.65 * ao);
  return col;
}

void main() {
  vec2 uv0 = (2.0 * gl_FragCoord.xy - uRes) / uRes.y;
  vec2 uv = uv0 - uCenter;

  float yaw = uYaw + uPointer.x * 0.15;
  float pitch = uPitch + uPointer.y * 0.06;
  vec3 ta = vec3(0.0, uLookY, 0.0);
  vec3 ro = ta + uDist * vec3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch));
  vec3 ww = normalize(ta - ro);
  vec3 uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0)));
  vec3 vv = cross(uu, ww);
  vec3 rd = normalize(uv.x * uu + uv.y * vv + EYE * ww);

  // Raymarch
  float t = 0.0;
  float mat = -1.0;
  for (int i = 0; i < 88; i++) {
    vec3 pos = ro + rd * t;
    vec2 h = map(pos);
    if (h.x < 0.0013 * t) { mat = h.y; break; }
    t += h.x * 0.92;
    if (t > 34.0) break;
  }

  vec3 bg = backdrop(uv0);
  vec3 col = bg;
  if (mat > 0.0) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    col = shade(p, n, rd, mat);
    if (mat > 4.5) col = mix(col, bg, smoothstep(2.9, 8.5, length(p.xz)));
  }

  // ---- steam (screen-space wisps above the coffee) ----
  vec3 S = vec3(0.0, 1.03 + 0.82 * uExplode, 0.0);
  vec3 rel = S - ro;
  float dz = max(dot(rel, ww), 0.2);
  vec2 sp = vec2(dot(rel, uu), dot(rel, vv)) * (EYE / dz) + uCenter;
  vec2 sv = uv0 - sp;
  float hgt = sv.y;
  float st = uTime;
  float sway = sin(hgt * 5.0 + st * 0.5) * 0.085 * max(hgt, 0.0) + sin(hgt * 11.0 - st * 0.8) * 0.022 * max(hgt, 0.0);
  float wid = 0.055 + max(hgt, 0.0) * 0.6;
  float column = smoothstep(wid, 0.0, abs(sv.x - sway)) * smoothstep(-0.05, 0.08, hgt) * smoothstep(0.70, 0.12, hgt);
  float n1 = fbm(vec2(sv.x * 7.0 - sway * 4.0 + st * 0.12, hgt * 3.1 - st * 0.8));
  float n2 = fbm(vec2(sv.x * 15.0 + st * 0.2, hgt * 6.2 - st * 1.45) + 4.7);
  float wisp = smoothstep(0.40, 0.80, n1 * 0.76 + n2 * 0.40);
  float steam = column * wisp * 0.62;
  col = mix(col, vec3(1.0, 0.94, 0.86), clamp(steam, 0.0, 1.0));

  // ---- grade: vignette + grain ----
  vec2 vq = uv * vec2(0.78, 0.92);
  col *= 1.0 - 0.42 * smoothstep(0.55, 1.95, length(vq));
  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.03;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

// Piecewise smooth keyframe track: stops = [[progress, value], ...]
function track(p, stops) {
  if (p <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    if (p <= stops[i][0]) {
      const [p0, v0] = stops[i - 1];
      const [p1, v1] = stops[i];
      const t = smoothstep(p0, p1, p);
      return v0 + (v1 - v0) * t;
    }
  }
  return stops[stops.length - 1][1];
}

// Scroll choreography: progress 0..1 -> camera + exploded state
const TRACKS = {
  yaw: [[0, -0.68], [0.27, -0.14], [0.53, 0.52], [0.79, 1.52], [1, 0.8]],
  pitch: [[0, 0.17], [0.27, 0.21], [0.41, 0.6], [0.53, 0.6], [0.68, 0.2], [0.79, 0.15], [1, 0.2]],
  dist: [[0, 4.75], [0.27, 4.0], [0.41, 5.05], [0.53, 5.15], [0.68, 4.05], [0.79, 3.9], [1, 4.1]],
  lookY: [[0, 0.46], [0.27, 0.48], [0.41, 0.84], [0.53, 0.86], [0.68, 0.5], [0.79, 0.5], [1, 0.54]],
  explode: [[0.265, 0], [0.405, 1], [0.55, 1], [0.675, 0]],
};

// Step boundaries as fractions of the lab scroll
const STEP_AT = [0, 0.265, 0.545, 0.785];

export function initLab(section, reduced) {
  const pin = section.querySelector(".lab-pin");
  const canvas = section.querySelector("#lab-canvas");
  const steps = [...section.querySelectorAll(".lab-step")];
  const segs = [...section.querySelectorAll(".lab-seg")];
  const glazes = [...section.querySelectorAll(".glaze")];
  const live = section.querySelector(".lab-live");
  if (!pin || !canvas) return null;

  let gl = createGL(canvas);
  let program, U, buffer, glOk = false;
  if (gl) {
    try {
      program = createProgram(gl, VERT, FRAG);
      U = getUniforms(gl, program, [
        "uRes", "uTime", "uYaw", "uPitch", "uDist", "uLookY", "uExplode",
        "uPointer", "uCenter", "uGlaze", "uPhoto", "uPhotoOn",
      ]);
      buffer = drawFullscreen(gl, program);
      glOk = true;
    } catch (err) {
      console.warn("[3D lab] shader unavailable", err);
      gl = null;
    }
  }

  const S = {
    progress: 0,
    active: -1,
    time: 2.4,
    visible: false,
    ready: false,
    lost: false,
    raf: 0,
    last: 0,
    // smoothed camera state
    yaw: TRACKS.yaw[0][1],
    pitch: TRACKS.pitch[0][1],
    dist: TRACKS.dist[0][1],
    lookY: TRACKS.lookY[0][1],
    explode: 0,
    // interaction
    ptr: { x: 0, y: 0 },
    ptrT: { x: 0, y: 0 },
    drag: 0,
    dragT: 0,
    dragging: false,
    dragX: 0,
    // glaze
    glaze: hexToRgb("#e8a13c"),
    glazeT: hexToRgb("#e8a13c"),
    // layout
    w: 2, h: 2,
    center: [0, 0],
    distMul: 1,
    scale: 0.64,
    cap: 960,
    slow: 0,
    frameMs: 16,
    photoOn: false,
  };

  // ---------- photographic coffee wrap (texture mapped around the cup) ----------
  let photoTex = null;
  if (glOk) {
    photoTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, photoTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    // amber placeholder until the photo arrives (shader ignores it while uPhotoOn = 0)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([232, 161, 60, 255]));
    const img = new Image();
    img.onload = () => {
      if (!gl || S.lost) return;
      gl.bindTexture(gl.TEXTURE_2D, photoTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      S.photoOn = true;
      if (reduced.matches) renderStill();
      else wake();
    };
    img.onerror = () => {
      S.photoOn = false; // solid glaze fallback
    };
    img.src = "assets/coffee-wrap.jpg";
  }

  // ---------- layout ----------
  function measure() {
    const w = pin.clientWidth || 1;
    const h = pin.clientHeight || 1;
    const pinRect = pin.getBoundingClientRect();
    const portrait = w / h <= 1.05;
    const head = pin.querySelector(".lab-head")?.getBoundingClientRect();
    const copy = pin.querySelector(".lab-copy")?.getBoundingClientRect();
    // Measure relative to the pin so off-screen positions never skew the layout.
    const headBottom = head ? head.bottom - pinRect.top : 86;
    const copyTop = copy ? copy.top - pinRect.top : h * 0.62;
    const copyRight = copy ? copy.right - pinRect.left : w * 0.46;
    let cx = w * 0.5, cy = h * 0.45;
    if (!portrait) {
      const left = Math.min(copyRight, w * 0.56);
      cx = left + (w - left) * 0.5;
      cy = headBottom + (h - headBottom) * 0.47;
    } else {
      const top = headBottom + 4;
      const bottom = Math.max(top + 120, copyTop - 6);
      cy = (top + bottom) / 2;
    }
    // scene centre in unshifted uv space (y up, aspect corrected)
    S.center = [(2 * cx - w) / h, 1 - (2 * cy) / h];
    S.distMul = portrait ? 1.24 : w < 1050 ? 1.06 : 0.98;
    S.portrait = portrait;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const bw = Math.min(S.cap, Math.max(160, Math.round(w * dpr * S.scale)));
    const bh = Math.max(120, Math.round((bw * h) / w));
    if (bw !== S.w || bh !== S.h) {
      S.w = bw;
      S.h = bh;
      canvas.width = bw;
      canvas.height = bh;
    }
    if (reduced.matches) draw();
  }

  // ---------- draw ----------
  function draw() {
    if (!glOk || !gl || S.lost || gl.isContextLost() || !S.ready) return;
    gl.viewport(0, 0, S.w, S.h);
    gl.useProgram(program);
    gl.uniform2f(U.uRes, S.w, S.h);
    gl.uniform1f(U.uTime, S.time);
    gl.uniform1f(U.uYaw, S.yaw);
    gl.uniform1f(U.uPitch, S.pitch);
    gl.uniform1f(U.uDist, S.dist * S.distMul);
    gl.uniform1f(U.uLookY, S.lookY);
    gl.uniform1f(U.uExplode, S.explode);
    gl.uniform2f(U.uPointer, S.ptr.x, S.ptr.y);
    gl.uniform2f(U.uCenter, S.center[0], S.center[1]);
    gl.uniform3f(U.uGlaze, S.glaze[0], S.glaze[1], S.glaze[2]);
    if (photoTex) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, photoTex);
      gl.uniform1i(U.uPhoto, 0);
    }
    gl.uniform1f(U.uPhotoOn, S.photoOn ? 1 : 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // Set smoothed state directly to the scroll targets (used for the first frame / stills)
  function snapCamera(time) {
    const p = S.progress;
    S.drag = S.dragT;
    S.yaw = track(p, TRACKS.yaw) + 0.055 * Math.sin(time * 0.28) + S.drag;
    S.pitch = track(p, TRACKS.pitch);
    S.dist = track(p, TRACKS.dist);
    S.lookY = track(p, TRACKS.lookY);
    S.explode = track(p, TRACKS.explode);
    S.ptr = { ...S.ptrT };
    S.glaze = [...S.glazeT];
  }

  // Single still frame for the current scroll position (reduced motion, resize).
  function renderStill() {
    updateProgress();
    snapCamera(S.time);
    if (glOk) draw();
  }

  function updateProgress() {
    const rect = section.getBoundingClientRect();
    const total = Math.max(1, section.offsetHeight - window.innerHeight);
    S.progress = clamp(-rect.top / total, 0, 1);
    let idx = 0;
    for (let i = 0; i < STEP_AT.length; i++) if (S.progress >= STEP_AT[i]) idx = i;
    if (idx !== S.active) {
      S.active = idx;
      steps.forEach((el, i) => {
        el.classList.toggle("is-active", i === idx);
        el.setAttribute("aria-current", i === idx ? "step" : "false");
      });
      // let assistive tech focus the commission button only in the last beat
    }
    segs.forEach((seg, i) => {
      const f = clamp(S.progress * segs.length - i, 0, 1);
      seg.style.setProperty("--f", f.toFixed(3));
    });
  }

  // ---------- frame loop ----------
  function frame(now) {
    S.raf = 0;
    if (!S.visible) return;
    const dt = Math.min(0.05, S.last ? (now - S.last) / 1000 : 0.016);
    S.frameMs = lerp(S.frameMs, dt * 1000, 0.08);
    S.last = now;
    if (reduced.matches) {
      renderStill();
      return;
    }
    S.time += dt;
    updateProgress();
    if (S.lost) return;

    const p = S.progress;
    const k = 1 - Math.pow(0.0012, dt); // frame-rate independent smoothing
    const idle = 0.055 * Math.sin(S.time * 0.28);

    // drag target springs back to centre when released
    if (!S.dragging) S.dragT *= Math.pow(0.02, dt);
    S.drag = lerp(S.drag, S.dragT, k);

    S.yaw = lerp(S.yaw, track(p, TRACKS.yaw) + idle + S.drag, k);
    S.pitch = lerp(S.pitch, track(p, TRACKS.pitch) + S.explode * 0.02, k);
    S.dist = lerp(S.dist, track(p, TRACKS.dist), k);
    S.lookY = lerp(S.lookY, track(p, TRACKS.lookY), k);
    S.explode = lerp(S.explode, track(p, TRACKS.explode), k);

    S.ptr.x = lerp(S.ptr.x, S.ptrT.x, 1 - Math.pow(0.01, dt));
    S.ptr.y = lerp(S.ptr.y, S.ptrT.y, 1 - Math.pow(0.01, dt));

    S.glaze = S.glaze.map((v, i) => lerp(v, S.glazeT[i], 1 - Math.pow(0.002, dt)));

    if (glOk) draw();

    // adaptive resolution: step down if the GPU is struggling
    if (glOk && S.frameMs > 30 && S.scale > 0.34) {
      S.slow += dt;
      if (S.slow > 0.9) {
        S.slow = 0;
        S.scale = Math.max(0.34, S.scale * 0.82);
        S.cap = Math.max(320, Math.min(S.cap, 960) * 0.85);
        measure();
      }
    } else {
      S.slow = Math.max(0, S.slow - dt * 0.5);
    }

    S.raf = requestAnimationFrame(frame);
  }

  function wake() {
    if (!S.visible) return;
    if (reduced.matches) {
      renderStill();
      return;
    }
    if (S.lost) return;
    if (!S.raf) {
      S.last = 0;
      S.raf = requestAnimationFrame(frame);
    }
  }

  // ---------- interactions ----------
  pin.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest("a, button")) return;
    S.dragging = true;
    S.dragX = e.clientX;
    pin.classList.add("is-dragging");
    pin.setPointerCapture?.(e.pointerId);
  });
  pin.addEventListener("pointermove", (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = -(e.clientY / window.innerHeight - 0.5) * 2;
    S.ptrT.x = clamp(x, -1, 1);
    S.ptrT.y = clamp(y, -1, 1);
    if (S.dragging) {
      const dx = e.clientX - S.dragX;
      S.dragX = e.clientX;
      S.dragT = clamp(S.dragT - dx * 0.0085, -2.2, 2.2);
      if (reduced.matches) renderStill();
    }
  });
  const endDrag = (e) => {
    if (!S.dragging) return;
    S.dragging = false;
    pin.classList.remove("is-dragging");
    try { pin.releasePointerCapture?.(e.pointerId); } catch {}
  };
  pin.addEventListener("pointerup", endDrag);
  pin.addEventListener("pointercancel", endDrag);
  pin.addEventListener("pointerleave", () => {
    S.ptrT.x = 0;
    S.ptrT.y = 0;
  });

  const glazeName = section.querySelector(".glaze-name");
  glazes.forEach((btn, i) => {
    btn.addEventListener("click", () => {
      glazes.forEach((b, j) => b.setAttribute("aria-pressed", j === i ? "true" : "false"));
      S.glazeT = hexToRgb(btn.dataset.glaze);
      if (glazeName) glazeName.textContent = btn.dataset.name;
      if (reduced.matches) {
        S.glaze = [...S.glazeT];
        draw();
      }
    });
  });
  if (!glOk && live) live.innerHTML = "<b></b> Static preview";

  // Keyboard nudge: arrows spin the cup while the lab region has focus.
  pin.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (e.target.closest("button, a, input, select, textarea")) return;
    e.preventDefault();
    S.dragT = clamp(S.dragT + (e.key === "ArrowLeft" ? 1 : -1) * 0.4, -2.2, 2.2);
    if (reduced.matches) renderStill();
  });

  // ---------- lifecycle ----------
  const io = new IntersectionObserver(
    ([entry]) => {
      S.visible = entry.isIntersecting;
      if (S.visible) {
        if (reduced.matches) {
          renderStill();
        } else {
          updateProgress();
          if (!S.ready) snapCamera(S.time);
          wake();
        }
      }
    },
    { threshold: 0.01 },
  );
  io.observe(pin);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      S.visible = false;
    } else if (pin.getBoundingClientRect().bottom > 0 && pin.getBoundingClientRect().top < window.innerHeight) {
      S.visible = true;
      wake();
    }
  });

  const onResize = () => {
    measure();
    if (reduced.matches) renderStill();
    wake();
  };
  window.addEventListener("resize", onResize);
  window.addEventListener(
    "scroll",
    () => {
      if (reduced.matches) renderStill();
      else if (S.lost) updateProgress();
    },
    { passive: true },
  );

  reduced.addEventListener?.("change", () => {
    measure();
    if (reduced.matches) renderStill();
    else wake();
  });

  // A lost GPU context falls back to the static SVG preview; DOM steps keep working.
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    S.lost = true;
    S.ready = false;
    S.photoOn = false;
    pin.classList.remove("gl-ready");
    if (live) {
      live.classList.remove("is-live");
      live.innerHTML = "<b></b> Static preview";
    }
  });

  // initial
  updateProgress();
  if (steps.length === 0 || S.active < 0) {
    S.active = 0;
    steps[0]?.classList.add("is-active");
  }
  measure();
  snapCamera(S.time);
  S.ready = true;
  if (glOk) {
    draw();
    pin.classList.add("gl-ready");
    if (live) live.classList.add("is-live");
  }
  // re-measure once fonts/layout settle
  requestAnimationFrame(() => {
    measure();
    snapCamera(S.time);
    if (glOk) draw();
  });

  return { gl: glOk, refresh: onResize };
}
