// Turns a car's box model or smooth mesh into triangles and draws the preview contact sheet: side, front, rear and top
// orthographic views, a front-3/4 and a rear-3/4 perspective, a header with the car's figures and a notes panel.
// Car frame: u forward, v right, z up (meters). The renderer works in a right-handed world x = u, y = -v, z = z, so
// that no view comes out mirrored.
import { Raster, makeImage, fillRect, gradient, line, blit, downsample, text, textWidth } from './raster.mjs';

export function rgbOf(c) {
  if (Array.isArray(c)) return c.slice(0, 3);
  c = String(c || '#888888');
  if (c[0] === '#') { const n = parseInt(c.length === 4 ? c.slice(1).replace(/./g, x => x + x) : c.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  const m = c.match(/[\d.]+/g);
  return m ? m.slice(0, 3).map(Number) : [136, 136, 136];
}
const tintL = (hex, t) => rgbOf(hex).map(c => Math.round(t >= 0 ? c + (255 - c) * t : c * (1 + t)));

// The box model's colors, as drawShapeModelRaw (140-trees.js) has them: [side, top, end] per kind
export function boxLook(car, G = {}) {
  const tint = (c, t) => rgbOf(typeof G.tint === 'function' ? G.tint(c, t) : tintL(c, t)), paint = car.previewPaint || car.paint || '#888888';
  const P = [rgbOf(paint), tint(paint, 0.1), tint(paint, -0.15)], blk = ['#161413', '#1f1c1a', '#121010'].map(rgbOf), glass = ['#141b23', '#1c2630', '#141b23'].map(rgbOf);
  const L = (...a) => a.map(rgbOf);
  const look = {
    p: P, s: P, r: P, k: blk, sk: blk, rk: blk, i: L('#131212', '#1a1817', '#131212'), c: L('#c9c9c4', '#e2e2dc', '#9a9a95'),
    g: glass, rg: glass, hl: [blk[0], blk[1], rgbOf('#fff6d6')], hlt: [blk[0], rgbOf('#e8e4d0'), rgbOf('#e8e4d0')], tl: L('#a8261c', '#c23a2a', '#d8402c'),
    pu: L('#1d2630', '#2a3440', '#fff6d6'), w: L('#e8e4da', '#f2eee4', '#d8d3c6'), rw: L('#e8e4da', '#f2eee4', '#d8d3c6'),
    wd: L('#8a5a32', '#9c6a3c', '#6e4626'), gn: L('#1f6a3a', '#2a7a46', '#185a30'), bf: [P[0], rgbOf('#2c2723'), P[2]],
    hc: (c => [rgbOf(c), tint(c, 0.1), tint(c, -0.15)])((car.horse && car.horse.coat) || '#7a4a2a'),
    pp: [blk[0], P[1], blk[2]], pl: [blk[0], blk[1], rgbOf('#fff6d6')], am: L('#c27a22', '#d68c30', '#e89a3a'), tr: L('#4a1210', '#5a1712', '#6a1a14'), ks: blk,
    wc: L('#7e7f7b', '#9a9b97', '#7e7f7b')
  };
  for (const T of [G.BOOM_LOOK, G.DECAL_LOOK]) if (T) for (const [k, v] of Object.entries(T)) look[k] = v.map(rgbOf);
  const R = car.rider || {hat: '#c4161c', top: '#2c4a7a', legs: '#3a4f6e', hands: '#1a1a1a'}, sh3 = c => [rgbOf(c), tint(c, 0.12), tint(c, -0.15)];
  Object.assign(look, {rh: sh3(R.hat), rj: sh3(R.top), rp: sh3(R.legs), rs: sh3(R.hands)});
  for (const [k, v] of Object.entries(car.cols || {})) look[k] = sh3(v);
  return look;
}

// Material response per box kind: [emissive, highlight strength, tightness]
const BOX_MAT = {c: [0, 0.5, 30], g: [0, 0.7, 60], rg: [0, 0.7, 60], p: [0, 0.25, 30], s: [0, 0.25, 30], r: [0, 0.25, 30], bf: [0, 0.2, 30],
  hl: [0.5, 0.3, 40], hlt: [0.5, 0.3, 40], pl: [0.5, 0.3, 40], tl: [0.45, 0.3, 40], am: [0.45, 0.3, 40], pu: [0.3, 0.3, 40]};

export class Scene {
  constructor() { this.P = []; this.N = []; this.C = []; this.M = []; this.S = []; this.I = []; this.n = 0; }
  // A vertex in car coordinates with its normal, color [r, g, b], material [em, ks, sh, rb, rg] and depth-order rank
  v(u, v, z, nu, nv, nz, col, mat, seq = 0) {
    this.P.push(u, -v, z); this.N.push(nu, -nv, nz); this.C.push(col[0], col[1], col[2]); this.M.push(mat[0], mat[1], mat[2], mat[3] || 0, mat[4] || 0); this.S.push(seq);
    return this.n++;
  }
  quad(a, b, c, d) { this.I.push(a, b, c, a, c, d); }
  get tris() { return this.I.length / 3; }
}

// A box with its own color per face group: side (+-v), top (+z), end (+-u)
function addBox(sc, u0, u1, v0, v1, z0, z1, look, mat, seq) {
  const [cs, ct, ce] = look, cb = cs.map(x => x * 0.55);
  const F = [
    [[u0, v0, z1], [u1, v0, z1], [u1, v1, z1], [u0, v1, z1], [0, 0, 1], ct],
    [[u0, v0, z0], [u0, v1, z0], [u1, v1, z0], [u1, v0, z0], [0, 0, -1], cb],
    [[u0, v1, z0], [u0, v1, z1], [u1, v1, z1], [u1, v1, z0], [0, 1, 0], cs],
    [[u0, v0, z0], [u1, v0, z0], [u1, v0, z1], [u0, v0, z1], [0, -1, 0], cs],
    [[u1, v0, z0], [u1, v1, z0], [u1, v1, z1], [u1, v0, z1], [1, 0, 0], ce],
    [[u0, v0, z0], [u0, v0, z1], [u0, v1, z1], [u0, v1, z0], [-1, 0, 0], ce]];
  for (const [a, b, c, d, n, col] of F) {
    const ix = [a, b, c, d].map(p => sc.v(p[0], p[1], p[2], n[0], n[1], n[2], col, mat, seq));
    sc.quad(...ix);
  }
}

// A box-model wheel: a drum along v at (u, v), the tread, the outer face's side wall, hub sectors and a cap
function addBoxWheel(sc, u, v, r, hw, W, outward, seq) {
  const N = 28, tread = rgbOf(W.tread), side = rgbOf(W.side), a = rgbOf(W.a), b = rgbOf(W.b), cap = rgbOf(W.cap), m = [0, 0.05, 8], fc = W.face || 0.62;
  const vo = v + outward * hw, vi = v - outward * hw;
  for (let k = 0; k < N; k++) {
    const t0 = k / N * Math.PI * 2, t1 = (k + 1) / N * Math.PI * 2, c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
    const col = k % 2 ? tread : tread.map(x => x + 10);
    sc.quad(sc.v(u + c0 * r, vi, r + s0 * r, c0, 0, s0, col, m, seq), sc.v(u + c0 * r, vo, r + s0 * r, c0, 0, s0, col, m, seq),
      sc.v(u + c1 * r, vo, r + s1 * r, c1, 0, s1, col, m, seq), sc.v(u + c1 * r, vi, r + s1 * r, c1, 0, s1, col, m, seq));
    for (const [vv, out] of [[vo, outward], [vi, -outward]]) {   // the side walls
      const ring = (r0, r1, col, dv) => sc.quad(sc.v(u + c0 * r0, vv + dv * out, r + s0 * r0, 0, out, 0, col, m, seq), sc.v(u + c0 * r1, vv + dv * out, r + s0 * r1, 0, out, 0, col, m, seq),
        sc.v(u + c1 * r1, vv + dv * out, r + s1 * r1, 0, out, 0, col, m, seq), sc.v(u + c1 * r0, vv + dv * out, r + s1 * r0, 0, out, 0, col, m, seq));
      ring(fc * r, r, side, 0);
      if (out === outward) { ring(0.17 * r, fc * r, Math.floor(k * W.n / N) % 2 ? b : a, 0.002); ring(0, 0.17 * r, cap, 0.004); }
      else ring(0, fc * r, side, 0);
    }
  }
}

// The box model of a car: its parts and its wheels as drawShapeModelRaw places them (static parts; no damage)
export function boxScene(car, parts, sh, G = {}) {
  const sc = new Scene(), look = boxLook(car, G), P = look.p;
  parts.forEach((p, i) => {
    const [k, u0, u1, v0, v1, z0, z1] = p;
    if (k === 'wc' || ![u0, u1, v0, v1, z0, z1].every(Number.isFinite) || u1 <= u0 || v1 <= v0 || z1 <= z0) return;
    const m = BOX_MAT[k] || [0, 0.08, 12];
    addBox(sc, u0, u1, v0, v1, z0, z1, look[k] || P, m, i + 1);
  });
  if (sh && !sh.noWheels && sh.axles && sh.axles.length) {
    const W = wheelLookOf(sh, G), r = car.r || 0.3, frontU = Math.max(...sh.axles), tw = sh.tw || 0.1;
    for (const u of sh.axles) for (const s of (sh.bike || (sh.trike && u === frontU) ? [0] : [-1, 1])) {
      if (sh.duals && (u !== frontU || sh.allDuals)) for (const o of [-1, 1]) addBoxWheel(sc, u, s * (sh.track + o * (tw + 0.015)), r, tw, W, s || 1, 0);
      else if (sh.rF && u === frontU) addBoxWheel(sc, u, 0, sh.rF, sh.twF, W, 1, 0);
      else addBoxWheel(sc, u, s * (sh.track || 0), r, tw, W, s || 1, 0);
    }
  }
  return sc;
}
function wheelLookOf(sh, G) {
  const tint = (c, t) => typeof G.tint === 'function' ? G.tint(c, t) : `rgb(${tintL(c, t).join(',')})`;
  if (sh && sh.wheelCol) { const c = sh.wheelCol; return {tread: tint(c, -0.1), side: c, a: tint(c, 0.18), b: tint(c, -0.3), cap: tint(c, -0.4), n: 12}; }
  const hub = (sh && sh.hub) || '#8e8f8a';
  if (sh && sh.rF) return {tread: '#1c1a18', side: '#141210', a: hub, b: sh.cast ? '#262523' : tint(hub, -0.68), cap: '#3a3836', n: sh.cast ? 10 : 18, face: sh.cast ? 0.74 : 0.8};
  return {tread: '#1c1a18', side: '#141210', a: hub, b: tint(hub, -0.42), cap: '#2a2826', n: 8};
}

// The smooth body: the mesh from smoothMeshFor (body group only: the pop-ups' pods and pockets stay down), and its
// wheels from smoothWheelMesh, colored by the car's material table
export function smoothScene(mesh, wheelMesh, r, tab) {
  const sc = new Scene(), mc = tab.mc, mp = tab.mp;
  const matOf = s => [mc[s * 4 + 3], mp[s * 4 + 2], mp[s * 4 + 3], mp[s * 4], mp[s * 4 + 1]], colOf = s => [mc[s * 4] * 255, mc[s * 4 + 1] * 255, mc[s * 4 + 2] * 255];
  const add = (m, xf, first = 0, count = m.indices.length) => {
    const base = sc.n, P = m.positions, N = m.normals;
    for (let i = 0; i < m.nVerts; i++) {
      const [u, v, z, nu, nv, nz] = xf(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2]), s = m.materials[i];
      sc.v(u, v, z, nu, nv, nz, colOf(s), matOf(s), 0);
    }
    for (let k = first; k < first + count; k++) sc.I.push(base + m.indices[k]);
  };
  const g = mesh.groups && mesh.groups.body || [0, mesh.indices.length];
  add(mesh, (u, v, z, a, b, c) => [u, v, z, a, b, c], g[0], g[1]);
  if (wheelMesh) {
    const w = (mesh.wheel && mesh.wheel.w || 0.1) / 0.095;
    for (const wh of mesh.wheels) add(wheelMesh, (x, y, z, a, b, c) => [wh.u + x * r, wh.v + wh.side * y * w, r + z * r, a, wh.side * b, c]);
  }
  return sc;
}

// ---------------------------------------------------------------------------------------------------------------
// Cameras and drawing

const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const SUN = norm([0.45, -0.5, 0.75]);   // (world: ahead, to the car's right, above)

// A camera looking along F (world) with the given up hint; persp: eye position, else orthographic
function camera(F, upHint = [0, 0, 1], eye = null) {
  F = norm(F);
  const R = norm(cross(F, upHint)), U = cross(R, F);
  return {F, R, U, eye, persp: !!eye};
}

// Fits a camera to a world-space box (corners) in a w x h raster with a margin; returns project(x, y, z) -> [sx, sy, key]
function fit(cam, box, w, h, margin) {
  const [x0, x1, y0, y1, z0, z1] = box, pts = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
  const e = cam.eye || [0, 0, 0], loc = p => { const d = [p[0] - e[0], p[1] - e[1], p[2] - e[2]], dz = dot(d, cam.F); return cam.persp ? [dot(d, cam.R) / dz, dot(d, cam.U) / dz, dz] : [dot(d, cam.R), dot(d, cam.U), dz]; };
  const L = pts.map(loc), ax = L.map(p => p[0]), ay = L.map(p => p[1]);
  const mx = [Math.min(...ax), Math.max(...ax)], my = [Math.min(...ay), Math.max(...ay)];
  const s = Math.min((w - 2 * margin) / (mx[1] - mx[0] || 1), (h - 2 * margin) / (my[1] - my[0] || 1));
  const cx = w / 2 - s * (mx[0] + mx[1]) / 2, cy = h / 2 + s * (my[0] + my[1]) / 2;
  const project = (x, y, z, seq = 0) => {
    const d = [x - e[0], y - e[1], z - e[2]], dz = dot(d, cam.F), a = dot(d, cam.R), b = dot(d, cam.U);
    if (cam.persp) return [cx + s * a / dz, cy - s * b / dz, 1 / (dz * (1 - seq * 1.5e-5))];
    return [cx + s * a, cy - s * b, -(dz - seq * 2e-5)];
  };
  return {project, scale: s};
}

function shade(sc, i, cam, box) {
  const n0 = [sc.N[i * 3], sc.N[i * 3 + 1], sc.N[i * 3 + 2]], p = [sc.P[i * 3], sc.P[i * 3 + 1], sc.P[i * 3 + 2]];
  const V = cam.persp ? norm([cam.eye[0] - p[0], cam.eye[1] - p[1], cam.eye[2] - p[2]]) : [-cam.F[0], -cam.F[1], -cam.F[2]];
  let n = norm(n0);
  if (dot(n, V) < 0) n = [-n[0], -n[1], -n[2]];
  const [em, ks, sh, rb, rg] = sc.M.slice(i * 5, i * 5 + 5), base = sc.C.slice(i * 3, i * 3 + 3);
  const diff = Math.max(0, dot(n, SUN)), H = norm([SUN[0] + V[0], SUN[1] + V[1], SUN[2] + V[2]]), spec = ks * Math.pow(Math.max(0, dot(n, H)), sh || 8);
  let k;
  if (box) k = em + (1 - em) * (0.8 + 0.28 * diff - 0.06);
  else k = em + (1 - em) * (0.3 + 0.62 * diff + 0.16 * (0.5 + 0.5 * n[2]) + 0.14 * Math.max(0, dot(n, V)));
  const fres = box ? 0 : rb + (rg - rb) * Math.pow(1 - Math.abs(dot(n, V)), 3), env = n[2] > -0.1 ? [205, 218, 232] : [110, 104, 96];
  return base.map((c, j) => Math.min(255, c * k * (1 - fres * 0.6) + env[j] * fres * 0.6 + 255 * spec * (box ? 0.3 : 0.4)));
}

function drawScene(R, sc, cam, project, box) {
  const n = sc.n, X = new Float32Array(n), Y = new Float32Array(n), K = new Float32Array(n), C = new Array(n);
  for (let i = 0; i < n; i++) {
    const q = project(sc.P[i * 3], sc.P[i * 3 + 1], sc.P[i * 3 + 2], sc.S[i]);
    X[i] = q[0]; Y[i] = q[1]; K[i] = q[2]; C[i] = shade(sc, i, cam, box);
  }
  const I = sc.I;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], c = I[t + 2];
    R.tri(X[a], Y[a], K[a], C[a], X[b], Y[b], K[b], C[b], X[c], Y[c], K[c], C[c]);
  }
}

const SKY0 = [226, 233, 240], SKY1 = [244, 246, 248], GROUND = [200, 196, 186], GRID = [120, 124, 130], INK = [24, 26, 30];

// One view of a scene into a panel w x h (drawn at twice the size and averaged). bb: the car box [u0, u1, v0, v1, z0, z1].
// kind: 'side' | 'front' | 'rear' | 'top' | 'f34' | 'r34'. Returns the panel image and the overlay labels to print.
function renderView(sc, kind, w, h, bb, box) {
  const S = 2, W = w * S, H = h * S, [u0, u1, v0, v1, z0, z1] = bb, wb = [u0, u1, -v1, -v0, Math.min(0, z0), z1];
  const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, cz = (z0 + z1) / 2, diag = Math.hypot(u1 - u0, v1 - v0, z1 - z0);
  let cam;
  if (kind === 'side') cam = camera([0, 1, 0]);                 // looking at the right side (front to the right)
  else if (kind === 'front') cam = camera([-1, 0, 0]);
  else if (kind === 'rear') cam = camera([1, 0, 0]);
  else if (kind === 'top') cam = camera([0, 0, -1], [0, 1, 0]);  // from above, front to the right
  else {
    const d = kind === 'f34' ? norm([1, -0.95, 0.62]) : norm([-1, 0.95, 0.62]), dist = 2.4 * diag;   // front-right, rear-left
    const eye = [cu + d[0] * dist, -cv + d[1] * dist, cz + d[2] * dist];
    cam = camera([cu - eye[0], -cv - eye[1], cz * 0.8 - eye[2]], [0, 0, 1], eye);
  }
  const R = new Raster(W, H, SKY1), img = R.img;
  const margin = (kind === 'side' || kind === 'top' ? 34 : 30) * S;
  const {project, scale} = fit(cam, wb, W, H, margin);
  const P = (u, v, z) => project(u, -v, z);
  const labels = [];
  gradient(img, 0, 0, W, H, SKY0, SKY1);
  if (kind === 'side' || kind === 'front' || kind === 'rear') {
    const gy = P(cu, cv, 0)[1];
    fillRect(img, 0, gy, W, H - gy, GROUND);
    // a grid: a line a meter along (or across), and every half meter up
    const ax = kind === 'side' ? 'u' : 'v', lo = kind === 'side' ? u0 : v0, hi = kind === 'side' ? u1 : v1;
    for (let m = Math.floor(lo) - 1; m <= Math.ceil(hi) + 1; m += 0.5) {
      const q = ax === 'u' ? P(m, 0, 0) : P(0, m, 0), major = Number.isInteger(m);
      line(img, q[0], 0, q[0], gy, GRID, major ? 0.28 : 0.1, S);
      line(img, q[0], gy, q[0], gy + (major ? 14 : 7) * S, INK, 0.9, S);
      if (major || ax === 'v') labels.push([q[0] / S, gy / S + 16, ax === 'u' ? (m > 0 ? '+' : '') + m : m ? Math.abs(m) + (m > 0 ? 'R' : 'L') : 'CL', 'c']);
    }
    for (let z = 0, dz = z1 > 2.6 ? 1 : 0.5; z <= z1 + dz; z += dz) {
      const q = P(cu, cv, z);
      line(img, 0, q[1], W, q[1], GRID, z === 0 ? 0 : 0.14, S);
      line(img, 0, q[1], 10 * S, q[1], INK, 0.9, S);
      labels.push([14, q[1] / S - 16, z.toFixed(1), 'l']);
    }
    line(img, 0, gy, W, gy, INK, 1, S);
  } else if (kind === 'top') {
    for (let m = Math.floor(u0) - 1; m <= Math.ceil(u1) + 1; m++) { const q = P(m, 0, 0); line(img, q[0], 0, q[0], H, GRID, 0.22, S); labels.push([q[0] / S, h - 20, (m > 0 ? '+' : '') + m, 'c']); }
    for (let m = -3; m <= 3; m++) { const q = P(0, m, 0); line(img, 0, q[1], W, q[1], GRID, m ? 0.22 : 0.4, S); }
  } else {
    // the ground: a meter grid and the car's shadow
    const gr = Math.ceil(Math.max(u1 - u0, v1 - v0) / 2) + 2;
    const sh = [[u0 - 0.05, v0 - 0.05], [u1 + 0.05, v0 - 0.05], [u1 + 0.05, v1 + 0.05], [u0 - 0.05, v1 + 0.05]].map(([u, v]) => P(u, v, 0));
    const shc = [176, 178, 180];
    R.tri(sh[0][0], sh[0][1], 0, shc, sh[1][0], sh[1][1], 0, shc, sh[2][0], sh[2][1], 0, shc, true);
    R.tri(sh[0][0], sh[0][1], 0, shc, sh[2][0], sh[2][1], 0, shc, sh[3][0], sh[3][1], 0, shc, true);
    for (let m = -gr; m <= gr; m++) {
      const a = P(cu + m, cv - gr, 0), b = P(cu + m, cv + gr, 0), c = P(cu - gr, cv + m, 0), d = P(cu + gr, cv + m, 0);
      line(img, a[0], a[1], b[0], b[1], GRID, 0.25, S); line(img, c[0], c[1], d[0], d[1], GRID, 0.25, S);
    }
  }
  drawScene(R, sc, cam, project, box);
  return {img: downsample(img, S), labels, scale: scale / S, P: (u, v, z) => { const q = P(u, v, z); return [q[0] / S, q[1] / S]; }};
}

// The contact sheet: views, the header (title and figures) and a notes panel. info: {title, sub, notes: [[text, color]],
// axles: [u...], r}. Returns an image about 1600 x 1056.
export function contactSheet(sc, bb, info, box) {
  const Wd = 1600, Hd = 1084, top = 84, sheet = makeImage(Wd, Hd, [250, 250, 250]);
  const panels = [['side', 0, top, 1000, 340, 'SIDE (RIGHT)'], ['front', 1000, top, 300, 340, 'FRONT'], ['rear', 1300, top, 300, 340, 'REAR'],
    ['top', 0, top + 340, 1000, 260, 'TOP (FRONT RIGHT)'], ['f34', 0, top + 600, 800, 400, 'FRONT 3/4 (RIGHT)'], ['r34', 800, top + 600, 800, 400, 'REAR 3/4 (LEFT)']];
  for (const [kind, x, y, w, h, title] of panels) {
    const v = renderView(sc, kind, w, h, bb, box);
    blit(sheet, v.img, x, y);
    for (const [lx, ly, s, al] of v.labels) {
      const tx = Math.round(al === 'c' ? lx - textWidth(String(s), 2) / 2 : lx);
      if (tx >= 2 && tx + textWidth(String(s), 2) <= w - 2 && ly >= 30 && ly <= h - 16) text(sheet, x + tx, y + Math.round(ly), s, INK, 2, al === 'l' ? [255, 255, 255, 0.6] : null);
    }
    if (kind === 'side' && info.axles) for (const a of info.axles) {   // the axles, marked on the ground
      const q = v.P(a, 0, 0), q2 = v.P(a, 0, info.r || 0.3);
      for (let k = 0; k < 7; k++) fillRect(sheet, x + q[0] - k, y + q[1] + 2 + k, 2 * k + 1, 1, [200, 40, 30]);
      line(sheet, x + q2[0] - 4, y + q2[1], x + q2[0] + 4, y + q2[1], [200, 40, 30], 1);
      line(sheet, x + q2[0], y + q2[1] - 4, x + q2[0], y + q2[1] + 4, [200, 40, 30], 1);
    }
    if (kind === 'side') text(sheet, x + w - 8 - textWidth(`1 M = ${v.scale.toFixed(0)} PX`, 2), y + 8, `1 M = ${v.scale.toFixed(0)} PX`, INK, 2, [255, 255, 255, 0.8]);
    text(sheet, x + 8, y + 8, title, INK, 2, [255, 255, 255, 0.75]);
    line(sheet, x, y, x + w, y, [150, 150, 150]); line(sheet, x, y, x, y + h, [150, 150, 150]);
  }
  // the notes panel (the console has the full list)
  const nx = 1000, ny = top + 340, nw = 600, nh = 260, per = Math.floor((nw - 16) / 12), rows = Math.floor((nh - 12) / 20);
  fillRect(sheet, nx, ny, nw, nh, [255, 255, 255]);
  line(sheet, nx, ny, nx, ny + nh, [150, 150, 150]); line(sheet, nx, ny, nx + nw, ny, [150, 150, 150]);
  const lines = [];
  for (const [s, col] of info.notes || []) for (const l of wrap(s, per)) lines.push([l, col]);
  if (lines.length > rows) { lines.length = rows - 1; lines.push(['... (the console lists everything)', [90, 90, 90]]); }
  lines.forEach(([s, col], i) => text(sheet, nx + 8, ny + 8 + i * 20, s, col || INK, 2));
  text(sheet, 8, 8, info.title, INK, 3);
  text(sheet, 8, 38, clip(info.sub, 132), [50, 54, 60], 2);
  if (info.sub2) text(sheet, 8, 60, clip(info.sub2, 132), [50, 54, 60], 2);
  return sheet;
}
const clip = (s, n) => (s = String(s)).length > n ? s.slice(0, n - 1) + '~' : s;
function wrap(s, n) {
  const out = [];
  s = String(s);
  while (s.length > n) { let k = s.lastIndexOf(' ', n); if (k < n / 3) k = n; out.push(s.slice(0, k)); s = '  ' + s.slice(k).trimStart(); }
  out.push(s);
  return out;
}
