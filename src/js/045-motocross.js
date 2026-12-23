/* ---------- Quarry Hill, the motocross track ---------- */
// A kilometer of packed dirt folded back and forth across a field, built for dirt bikes: tabletops, two doubles, a run of
// rollers and a bermed turn at the end of every straight. The hills are made of the ground itself: the track is a height
// grid (2 m, the same spacing as the WebGL ground's mesh, so what you see is what you ride), worked out once from the
// route. Everything the dirt maps have applies (loose ground, bales, the off-course penalty in races).
const MX_ROUTE = smoothLoop([[50, 0], [100, 0], [150, 0], [190, 8], [208, 32], [196, 58], [165, 66], [110, 64], [60, 62], [34, 72], [28, 94], [44, 112], [80, 114],
  [130, 108], [175, 104], [215, 112], [232, 140], [222, 170], [190, 182], [140, 180], [95, 176], [50, 182], [5, 184], [-32, 172], [-46, 142], [-36, 112], [-44, 80],
  [-62, 50], [-60, 18], [-35, 2], [0, 0]]);
const MX_RW = 4.6;
const isMxMap = () => MAP_KIND === 'mx';
// The jumps, each placed by a spot on the track (its middle). table: up, a flat top, down. double: a lip, a gap and a
// landing; come up short and you drop into the gap. rollers: n low humps. h: height, up: the ramp's length, top: the flat
// (or the gap), down: the landing
const MX_JUMPS = [
  {at: [112, 0], kind: 'table', h: 1.7, up: 9, top: 9, down: 12},
  {at: [112, 64], kind: 'double', h: 1.8, up: 9, top: 11, down: 12},
  {at: [88, 114], kind: 'rollers', h: 0.75, n: 5, len: 9},
  {at: [160, 105], kind: 'table', h: 1.5, up: 8, top: 5, down: 11},
  {at: [146, 180], kind: 'table', h: 2.5, up: 10, top: 14, down: 15},
  {at: [48, 182], kind: 'double', h: 2.0, up: 10, top: 12, down: 13},
  {at: [-40, 98], kind: 'rollers', h: 0.6, n: 3, len: 10}
];
let MX_H = null;
const mxBase = (x, y) => 1.6 * Math.sin(x / 95 + 0.5) * Math.cos(y / 80) + 0.8 * Math.sin((x + y) / 60);
// One jump's height at d meters from its middle along the track
function mxJumpZ(J, d) {
  const e = t => t * t * (3 - 2 * t);
  if (J.kind === 'rollers') { const W = J.n * J.len, p = d + W / 2; return p < 0 || p > W ? 0 : J.h * (0.5 - 0.5 * Math.cos(p / J.len * 2 * Math.PI)); }
  const p = d + J.top / 2;   // from the lip
  if (p < -J.up || p > J.top + J.down) return 0;
  // (the ramp steepens toward the lip like a dug one, so it throws you; the landing falls away evenly)
  if (p < 0) { const t = 1 + p / J.up; return J.h * (0.45 * t + 0.55 * t * t); }
  if (p > J.top) return J.h * (1 - e((p - J.top) / J.down) * 0.4 - (p - J.top) / J.down * 0.6);
  return J.kind === 'double' ? J.h * (1 - 0.72 * Math.sin(Math.PI * p / J.top)) : J.h;
}
function mxBuild() {
  const P = MX_ROUTE, n = P.length, seg = []; let L = 0;
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push({ax: a[0], ay: a[1], dx: (b[0] - a[0]) / len, dy: (b[1] - a[1]) / len, len, u: L}); L += len; }
  const near = (x, y) => {
    let best = null;
    for (const g of seg) {
      const t = Math.max(0, Math.min(g.len, (x - g.ax) * g.dx + (y - g.ay) * g.dy)), px = x - g.ax - g.dx * t, py = y - g.ay - g.dy * t, d = Math.hypot(px, py);
      if (!best || d < best.d) best = {d, u: g.u + t, o: Math.sign(-px * g.dy + py * g.dx) * d};   // (o: + to the right of the way you ride)
    }
    return best;
  };
  const wrap = d => ((d + L / 2) % L + L) % L - L / 2;
  const js = MX_JUMPS.map(J => Object.assign({u0: near(J.at[0], J.at[1]).u}, J));
  // How hard the track bends (+ right) every 2 m, over 16 m and smoothed, for the berms
  const nk = Math.ceil(L / 2), head = u => { u = (u % L + L) % L; const g = seg.find(q => u < q.u + q.len) || seg[n - 1]; return Math.atan2(g.dy, g.dx); };
  let k = new Float32Array(nk);
  for (let i = 0; i < nk; i++) { let d = head(i * 2 + 8) - head(i * 2 - 8); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; k[i] = d / 16; }
  const ks = k.map((_, i) => { let s = 0; for (let j = -3; j <= 3; j++) s += k[(i + j + nk) % nk]; return s / 7; });
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]), m = 18, S2 = 2;
  const x0 = Math.floor((Math.min(...xs) - m) / S2) * S2, y0 = Math.floor((Math.min(...ys) - m) / S2) * S2, w = Math.ceil((Math.max(...xs) + m - x0) / S2) + 1, h = Math.ceil((Math.max(...ys) + m - y0) / S2) + 1;
  const z = new Float32Array(w * h), berm = new Float32Array(w * h), sm = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = x0 + i * S2, y = y0 + j * S2, q = near(x, y);
    let v = mxBase(x, y);
    if (q.d < 16) {
      const side = 1 - sm((q.d - MX_RW - 0.6) / 6);   // full height across the track, banked down over 6 m beside it
      let jz = 0; for (const J of js) jz = Math.max(jz, mxJumpZ(J, wrap(q.u - J.u0)));
      const kk = ks[Math.floor(q.u / 2) % nk], b = sm((Math.abs(kk) - 0.012) / 0.028), out = -Math.sign(kk) * q.o;   // (out: meters toward the outside of the bend)
      const bz = b * 1.25 * sm((out - 0.4) / (MX_RW - 0.2)) * (1 - sm((out - MX_RW - 1.2) / 5));
      v += jz * side + bz; berm[j * w + i] = b * sm((out - 0.2) / 3) * side;
    }
    z[j * w + i] = v;
  }
  return (MX_H = {x0, y0, w, h, z, berm, L, jumps: js, seg});
}
function mxGrid(A, x, y, off) {
  const G = MX_H, fx = (x - G.x0) / 2, fy = (y - G.y0) / 2;
  if (!(fx >= 0 && fy >= 0 && fx < G.w - 1 && fy < G.h - 1)) return off;
  const i = fx | 0, j = fy | 0, tx = fx - i, ty = fy - j, k = j * G.w + i;
  return (A[k] * (1 - tx) + A[k + 1] * tx) * (1 - ty) + (A[k + G.w] * (1 - tx) + A[k + G.w + 1] * tx) * ty;
}
function mxElev(x, y) {
  if (!MX_H) mxBuild();
  const v = mxGrid(MX_H.z, x, y, NaN);
  return v === v ? v : mxBase(x, y);
}
// How far up a berm you are (0-1): it leans the ground into the bend, so the tires hold more
const mxBerm = (x, y) => { if (!MX_H) mxBuild(); return mxGrid(MX_H.berm, x, y, 0); };
// What stands round it: a finish arch over the line, a start gate's rail behind it, flags at every lip and banners along
// the start straight (colors only, no names of anything real)
function addMxItems(items, dist) {
  if (!MX_H) mxBuild();
  const L = ROUTE_LEN, put = (u, o, reach, fn) => {
    const p = roadside(((u % L) + L) % L, o), d = dist(p.x, p.y);
    if (d < reach && !hiddenByTerrain(p.x, p.y)) glcItem(items, d, p.x, p.y, () => fn({x: p.x, y: p.y, hx: p.dx, hy: p.dy}));
  };
  const box = (b, u0, u1, v0, v1, z0, z1, c) => drawBox(b, u0, u1, v0, v1, z0, z1, c, tint(c, 0.12), tint(c, -0.14), null);
  put(0, 0, 260, b => {
    const w = MX_RW + 0.9;
    for (const s of [-1, 1]) box(b, -0.25, 0.25, s * w - 0.25, s * w + 0.25, 0, 4.6, '#c6262e');
    box(b, -0.2, 0.2, -w - 0.25, w + 0.25, 4.6, 5.7, '#c6262e');
    for (let k = 0; k < 10; k++) for (let r = 0; r < 2; r++) { const v0 = -w + 0.4 + k * (2 * w - 0.8) / 10; box(b, -0.24, 0.24, v0, v0 + (2 * w - 0.8) / 10, 4.75 + r * 0.4, 5.15 + r * 0.4, (k + r) % 2 ? '#161616' : '#f0f0ea'); }
  });
  for (const J of MX_H.jumps) {
    if (J.kind === 'rollers') continue;
    for (const s of [-1, 1]) put(J.u0 - J.top / 2, s * (MX_RW + 1), 170, b => { box(b, -0.03, 0.03, -0.03, 0.03, 0, 2.6, '#e8e4da'); box(b, -0.7, -0.03, -0.02, 0.02, 1.8, 2.55, s > 0 ? '#e8c21e' : '#ee6a12'); });
  }
  const cols = ['#2a5aa8', '#e8c21e', '#c6262e', '#f0f0ea', '#3fae2a'];
  for (let k = 0; k < 14; k++) for (const s of [-1, 1]) put(14 + k * 4.2, s * (MX_RW + 1.9), 150, b => { box(b, -2, 2, -0.04, 0.04, 0.1, 0.95, cols[(k + (s > 0 ? 2 : 0)) % 5]); box(b, -1.2, 1.2, -0.06, 0.06, 0.42, 0.62, (k + (s > 0 ? 2 : 0)) % 5 === 3 ? '#161616' : '#f0f0ea'); });
}
