/* ---------- rust on the cars ---------- */
// Rust where cars really get it: round the wheel arches and along the sills, one side worse than the other (the user,
// 2026-12-31, after the Marketplace's photos showed it and the car itself was only browner). Looks only.
//   rustSpots(c)   a car's spots [{u, z, s: the side, r: how big, w: how much longer than tall}] from its rust (0 to 100) and
//                  a seed that never changes (its wear number, or its model and year), so the ad's photos, the car you meet
//                  and the car you own all have the same ones. Spot k comes at a set amount and grows from there, so a
//                  repair shrinks them and takes away the newest first
//   carRust()      in RUST_GLSL draws them per pixel in the dirt's shader (193: the smooth bodies' and the box models')
//                  and in the walk-around garage's own (407: its box models, pattern 23)
//   rustFlat       the same spots as small flat pieces: Classic, and any chip that can't do the shader
const RUST_N = 16, RUST_FROM = 5, RUST_STEP = 4;   // (the most spots; how much rust the first one takes; and each one after)
// A rusty car's paint is only a little duller: the rust itself is drawn on it
const rustPaint = (paint, rust) => mixHex(paint, '#6b4226', (rust || 0) / 100 * 0.1);
const rustSeed = c => c.wear !== undefined ? c.wear * 31 + 7 : [...`${c.id || c.body}:${c.year || ''}`].reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, 7);
// The painted panels that make up a car's sides (out as far as the widest, near enough)
const rustPanels = sh => { const L = sh.parts.filter(q => q[0] === 'p' || q[0] === 's' || q[0] === 'bf'), W = Math.max(...L.map(q => q[4])); return L.filter(q => q[4] > W * 0.72); };
const RUST_KEPT = new WeakMap();
function rustSpots(c, id = c.body && CARS[c.body] ? c.body : rosterOf(c).body) {
  if (!(c.rust > RUST_FROM)) return [];
  const key = id + ':' + Math.round(c.rust * 2), was = RUST_KEPT.get(c); if (was && was.key === key) return was.L;
  const C = CARS[id], sh = C && (C.shape || C.sideShape), L = [];
  if (sh && dentable(id) && sh.axles && sh.axles.length > 1) {
    const rnd = seeded(rustSeed(c)), f = Math.max(...sh.axles), b = Math.min(...sh.axles), r = C.r || 0.3, worst = rnd() < 0.5 ? -1 : 1, P = rustPanels(sh), W = Math.max(...P.map(p => p[4]));
    const trim = sh.parts.filter(p => p[4] > W * 0.9 && !['p', 's', 'r', 'bf'].includes(p[0]) && !DECAL_SIDE[p[0]]), hid = (u, z) => trim.some(p => p[1] < u + 0.02 && p[2] > u - 0.02 && p[5] < z + 0.02 && p[6] > z - 0.02), metal = (u, z) => P.some(p => p[1] <= u && p[2] >= u && p[5] <= z && p[6] >= z);
    for (let k = 0, n = 0; k < RUST_N * 3 && n < RUST_N; k++) {
      const s = rnd() < 0.68 ? worst : -worst, arch = rnd() < 0.5, a = rnd() < 0.65 ? b : f, t = Math.PI * (0.06 + rnd() * 0.88), g = rnd(), up = rnd() * 0.07, big = rnd(), long = rnd();
      const u = arch ? a + Math.cos(t) * (r * 1.27 + g * 0.05) : b + r * 1.4 + g * Math.max(0.2, f - b - r * 2.8), here = P.filter(p => p[1] <= u && p[2] >= u); if (!here.length) continue;
      let z = arch ? r + Math.sin(t) * (r * 1.23 + g * 0.05) : Math.min(...here.map(p => p[5])) + 0.03 + up;   // (a sill is wherever this body ends: high on a truck)
      if (!here.some(p => p[5] <= z && p[6] >= z)) { const top = here.map(p => p[5]).filter(q => q > z).sort((x, y) => x - y)[0]; if (top === undefined || top - z > 0.35) continue; z = top + 0.04; }   // (over a tall truck's tire: up to the metal)
      let uu = u; for (let i = 0; i < 6 && hid(uu, z); i++) { if (arch) { uu += Math.cos(t) * 0.035; z += Math.sin(t) * 0.035; } else z += 0.035; }   // (out from under black cladding)
      if (hid(uu, z) || !metal(uu, z)) continue;
      const age = c.rust - RUST_FROM - RUST_STEP * n++; if (age <= 0) break;
      L.push({u: uu, z, s, r: Math.min(0.14, 0.018 + (0.0012 + 0.0016 * big) * age + 0.012 * big * Math.min(1, age / 6)), w: arch ? 1.15 : 1.4 + long * 1.8});
    }
  }
  RUST_KEPT.set(c, {key, L, arr: new Map()});
  return L;
}
// For the shader: four numbers a spot, its side in the sign of its size; dz: how far a changed ride height moves the panels
function rustArr(c, id, dz = 0) {
  const L = rustSpots(c, id); if (!L.length) return null;
  const K = RUST_KEPT.get(c); let a = K.arr.get(dz); if (a) return a;
  a = new Float32Array(RUST_N * 4); L.forEach((q, i) => { a[i * 4] = q.u; a[i * 4 + 1] = q.z + dz; a[i * 4 + 2] = q.r * q.s; a[i * 4 + 3] = q.w; }); a.count = L.length; K.arr.set(dz, a);
  return a;
}
// Smooth noise over a car (the dirt's too)
const CAR_NOISE_GLSL = `
  float kh(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float kn(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(kh(i), kh(i + vec3(1.0, 0.0, 0.0)), f.x), mix(kh(i + vec3(0.0, 1.0, 0.0)), kh(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
               mix(mix(kh(i + vec3(0.0, 0.0, 1.0)), kh(i + vec3(1.0, 0.0, 1.0)), f.x), mix(kh(i + vec3(0.0, 1.0, 1.0)), kh(i + 1.0), f.x), f.y), f.z);
  }`;
// (needs uK[6].w, how many spots: 193)
const RUST_GLSL = `
  uniform vec4 uRs[${RUST_N}];   // [along, up, size (minus: the left side), how much longer than tall]
  void carRust(vec3 b, vec3 n, float n1, float n2, float n3, float n4, float fine, inout vec4 mc, inout vec4 mp, inout vec3 N) {
    float f = 0.0, run = 0.0, deep = 0.0;
    for (int i = 0; i < ${RUST_N}; i++) {
      if (float(i) >= uK[6].w) break;
      vec4 q = uRs[i]; float r = abs(q.z);
      if (q.z * b.y < 0.0) continue;
      vec2 d = vec2((b.x - q.x) / q.w, b.z - q.y) / r; float k = max(0.0, 1.0 - dot(d, d) * 0.3);
      f = 1.0 - (1.0 - f) * (1.0 - k * k); deep = max(deep, k * smoothstep(0.045, 0.1, r));   // (spots that meet run together)
      run = max(run, (1.0 - smoothstep(0.3, 1.0, abs(d.x))) * step(d.y, 0.0) * (1.0 + max(-4.0, d.y) * 0.25) * smoothstep(0.025, 0.07, r));
    }
    if (f + run <= 0.0) return;
    float face = smoothstep(0.25, 0.5, abs(n.y)), t = f + ((n1 - 0.5) * 0.22 + (n2 - 0.5) * 0.5 + (n3 - 0.5) * 0.4 + (n4 - 0.5) * 0.16) * smoothstep(0.0, 0.25, f);
    float bub = smoothstep(0.2, 0.36, t) * face, rust = smoothstep(0.34, 0.5, t) * face, hole = smoothstep(0.97, 1.03, t * 0.6 + deep * 0.52) * face * step(0.001, deep);
    float st = run * (0.35 + 0.65 * smoothstep(0.35, 0.7, kn(vec3(b.x * 46.0, 3.0, b.z * 3.0)))) * 0.3 * face;
    vec3 col = mix(vec3(0.58, 0.3, 0.12), vec3(0.27, 0.145, 0.085), smoothstep(0.42, 0.85, t + (n2 - 0.5) * 0.3)) * (0.72 + 0.34 * n3 + 0.24 * n4);
    mc.rgb = mix(mc.rgb, vec3(0.42, 0.24, 0.12), st);                             // rusty water run down from it
    mc.rgb = mix(mc.rgb, mc.rgb * 0.72 + vec3(0.07, 0.035, 0.01), bub * 0.75);   // the paint lifting round it
    mc.rgb = mix(mc.rgb, col, rust); mc.rgb = mix(mc.rgb, vec3(0.035, 0.028, 0.024), hole);   // and rusted right through
    float all = max(rust, hole); mc.w *= 1.0 - all; mp = mix(mp, vec4(0.0, 0.02, 0.02, 12.0), all); mp.z *= 1.0 - 0.5 * bub;
    N = normalize(N + (bub * 0.22 + rust * 0.2) * fine * (vec3(n3, n4, n2) - 0.5));
  }`;

// ---- Whose rust the car being drawn shows: yours, the one set in WEAR_CAR, or an old one out in traffic (DENT_CAR, 365)
const rustOf = () => { const c = DRAW_PLAYER && !SHOWCASE ? CAREER_CAR || CFG.ownLook : WEAR_CAR || (SHOWCASE ? null : DENT_CAR); return c && c.rust > RUST_FROM ? c : null; };
// About one in six of the county's cars from before 1996 has some, for as long as that car is around
function rustBeater(c) {
  if (c.rustB !== c.body + c.paint) {
    c.rustB = c.body + c.paint; const C = CARS[c.body], y = C && C.year, k = 1 + Math.floor(Math.random() * 9999);
    const h = seeded(k)(); c.wear = k; c.rust = y && y < 1996 && h < 0.17 ? Math.round(14 + h / 0.17 * 48) : 0;
  }
  return c;
}

// ---- Without the shader
// How far out the side is at a point: of the box model, or of a smooth body (id)
function rustSkin(id, sh) { const P = rustPanels(sh); return (u, z) => { let v = 0; for (const p of P) if (p[1] <= u && p[2] >= u && p[5] <= z + 0.02 && p[6] >= z) v = Math.max(v, Math.abs(p[4])); return v || null; }; }
const RUST_COLS = ['#7a4522', '#5a3218', '#8a5228'];
// Classic: from drawShapeModelRaw and the Ram's, after the body like the damage patches, only on the side facing the camera
function rustFlat(cp, id, dz = 0) {
  const c = rustOf(); if (!c || (GLC.rec && GLS.dv)) return;
  const L = rustSpots(c, id); if (!L.length) return;
  const C = CARS[id], skin = rustSkin(id, C.shape || C.sideShape), camV = -(CAMX - cp.x) * cp.hy + (CAMY - cp.y) * cp.hx; QKEY = -4.85e8;
  L.forEach((q, i) => {
    if (q.s * camV <= 0) return; const v = skin(q.u, q.z); if (!v) return;
    const put = (du, d2, hu, hz, col, o) => { const a = q.s * v, e = q.s * (v + o); drawBox(cp, q.u + du - hu, q.u + du + hu, Math.min(a, e), Math.max(a, e), q.z + d2 - hz + dz, q.z + d2 + hz + dz, col, col, col, null); }, r = q.r;
    put(0, 0, r * q.w, r * 0.55, RUST_COLS[i % 3], 0.012); put(r * 0.2, r * 0.1, r * q.w * 0.6, r * 0.95, RUST_COLS[(i + 1) % 3], 0.014); if (r > 0.07) put(0, 0, r * q.w * 0.4, r * 0.4, '#1a1310', 0.018);
  });
  QKEY = null;
}
