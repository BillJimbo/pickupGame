/* ---------- The paved raceways and the drift park ---------- */
// Four paved tracks of our own (none is a copy of a real one), each one entry in RACEWAYS: hand-placed points [x, y, height]
// round the lap, the first in the middle of the start straight (which runs along +x), smoothed like the other courses. The
// land takes its height from those points too, so the hills belong to the track: level across the road, easing out to the
// country over 40 m. Everything beside the road is worked out from the bends: red and white curbs, gravel traps on the
// outside, tire walls behind them. What stands there is in 177-raceway-scenery.js, the drift scoring in 403-drift.js.
// A new track is one more entry here plus its button in index.html (and `sky`, a kind in SKY_KINDS).
const RACEWAYS = {
  drift: {name: 'Smokehouse Drift Park', label: 'Smokehouse Drift Park', on: 'Smokehouse Drift Park, where sideways scores', sign: 'SMOKEHOUSE', rw: 7, paved: 7, trees: 130, pit: [-10, 100], sky: 'day', drift: true,
    pts: [[0, 0, 0], [70, 0, 0], [140, 4, 0], [205, 32, 0], [228, 90, 0], [196, 142, 0], [138, 160, 0], [104, 196, 0], [128, 240, 0], [188, 258, 0], [222, 304, 0], [190, 352, 0], [120, 362, 0], [50, 344, 0],
      [16, 292, 0], [34, 236, 0], [24, 180, 0], [-34, 158, 0], [-92, 130, 0], [-112, 72, 0], [-86, 20, 0], [-40, 1, 0]]},
  lakeside: {name: 'Pintail Lake Raceway', label: 'Pintail Lake Raceway', on: 'Pintail Lake Raceway, short and twisty', sign: 'PINTAIL LAKE', rw: 5.5, trees: 420, pit: [-20, 130], sky: 'day', lake: {x: 78, y: 190, rx: 88, ry: 66, z: 1.2},
    pts: [[0, 0, 5], [70, 0, 5], [160, 0, 5], [245, 4, 6], [300, 36, 7], [298, 92, 6.5], [258, 134, 5], [264, 190, 4.5], [325, 218, 6], [382, 262, 8.5], [370, 330, 9], [300, 356, 7.5], [230, 326, 6], [165, 318, 4.5],
      [105, 350, 4.5], [35, 392, 6], [-55, 384, 8], [-104, 322, 8.5], [-78, 256, 6.5], [-82, 194, 5], [-142, 150, 5.5], [-172, 86, 6.5], [-134, 22, 6], [-70, 0, 5.2]]},
  kestrel: {name: 'Kestrel Ridge Raceway', label: 'Kestrel Ridge Raceway', on: 'Kestrel Ridge Raceway, fast and hilly', sign: 'KESTREL RIDGE', rw: 6, trees: 520, pit: [-110, 110], sky: 'day',
    pts: [[0, 0, 6], [120, 0, 6], [250, 0, 9], [380, 6, 15], [478, 50, 21], [512, 138, 25], [562, 214, 26], [660, 246, 27], [722, 304, 28], [700, 376, 28], [618, 392, 27], [530, 366, 26], [454, 384, 21], [426, 446, 14],
      [362, 490, 10], [270, 474, 8], [170, 440, 6], [70, 452, 4], [-40, 446, 3], [-122, 392, 4], [-140, 300, 8], [-196, 226, 11], [-268, 166, 11], [-280, 80, 9], [-222, 18, 7], [-120, 0, 6]]},
  mesa: {name: 'Red Mesa Raceway', label: 'Red Mesa Raceway', on: 'Red Mesa Raceway, flat out in the desert', sign: 'RED MESA', rw: 6.5, trees: 45, pit: [-60, 220], sky: 'canyon', desert: true,
    pts: [[0, 0, 4], [180, 0, 4], [400, 0, 4], [620, 4, 5], [780, 50, 7], [856, 160, 9], [838, 280, 10], [752, 350, 10], [664, 376, 9], [600, 440, 8], [624, 526, 8], [722, 566, 9], [860, 570, 11], [978, 616, 12], [1010, 716, 11],
      [936, 796, 9], [800, 810, 8], [640, 790, 8], [490, 762, 9], [390, 696, 10], [350, 600, 9], [272, 520, 8], [150, 494, 7], [20, 500, 7], [-104, 466, 8], [-176, 370, 9], [-170, 262, 8], [-218, 172, 6], [-204, 66, 5], [-120, 6, 4.4]]}
};
const isRaceway = (k = MAP_KIND) => !!RACEWAYS[k];
// The route in x and y (as smoothLoop makes it) with the height carried along
for (const Q of Object.values(RACEWAYS)) {
  Q.route = smoothLoop(Q.pts.map(p => [p[0], p[1]]));
  const K = Q.pts, n = K.length, z = [];
  for (let i = 0; i < n; i++) {
    const a = K[(i - 1 + n) % n], b = K[i], c = K[(i + 1) % n], d = K[(i + 2) % n], steps = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 6);
    for (let k = 0; k < steps; k++) { const t = k / steps, t2 = t * t, t3 = t2 * t; z.push(0.5 * (2 * b[2] + (c[2] - a[2]) * t + (2 * a[2] - 5 * b[2] + 4 * c[2] - d[2]) * t2 + (3 * b[2] - a[2] - 3 * c[2] + d[2]) * t3)); }
  }
  Q.rz = z; Q.flat = K.every(p => p[2] === 0);
}
const RW_CELL = 16, RW_REACH = 34;
// Everything worked out from a track's route, once, the first time it is asked for: its pieces filed in 16 m cells, the
// bends, and which side of the road has a curb, a trap and a tire wall at each 2 m of the lap
function rwBuild(Q) {
  if (Q.B) return Q.B;
  const R = Q.route, n = R.length, segs = [], cells = new Map();
  let len = 0;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = R[i], [bx, by] = R[(i + 1) % n], l = Math.hypot(bx - ax, by - ay), g = {ax, ay, bx, by, len: l, u0: len, dx: (bx - ax) / l, dy: (by - ay) / l, z0: Q.rz[i], z1: Q.rz[(i + 1) % n]};
    segs.push(g); len += l;
    for (let p = Math.floor((Math.min(ax, bx) - RW_REACH) / RW_CELL); p <= Math.floor((Math.max(ax, bx) + RW_REACH) / RW_CELL); p++) for (let q = Math.floor((Math.min(ay, by) - RW_REACH) / RW_CELL); q <= Math.floor((Math.max(ay, by) + RW_REACH) / RW_CELL); q++) { const k = p * 65536 + q; (cells.get(k) || cells.set(k, []).get(k)).push(g); }
  }
  const at = u => { u = ((u % len) + len) % len; let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (u <= segs[m].u0 + segs[m].len) hi = m; else lo = m + 1; } const g = segs[lo], s = u - g.u0; return {x: g.ax + g.dx * s, y: g.ay + g.dy * s, dx: g.dx, dy: g.dy}; };
  // How hard the road bends (radians a meter, + to the right), over 16 m, every 2 m
  const N = Math.floor(len / 2), kap = new Float32Array(N);
  for (let i = 0; i < N; i++) { const a = at(i * 2 - 8), b = at(i * 2 + 8); kap[i] = wrapA(Math.atan2(b.dy, b.dx) - Math.atan2(a.dy, a.dx)) / 16; }
  const bends = [], cut = 1 / 130;
  for (let i = 0; i < N; i++) {
    if (Math.abs(kap[i]) < cut || (i && Math.abs(kap[i - 1]) >= cut && Math.sign(kap[i - 1]) === Math.sign(kap[i]))) continue;
    let j = i, top = i; const s = Math.sign(kap[i]);
    while (j < N - 1 && Math.abs(kap[j + 1]) >= cut && Math.sign(kap[j + 1]) === s) { j++; if (Math.abs(kap[j]) > Math.abs(kap[top])) top = j; }
    if ((j - i) * 2 >= 14) bends.push({u0: i * 2, u1: j * 2, ua: top * 2, side: s, r: 1 / Math.abs(kap[top])});
  }
  // Per 2 m and side (0 left, 1 right): bit 1 a curb, bit 2 a gravel trap, bit 4 a tire wall
  const edge = [new Uint8Array(N), new Uint8Array(N)], mark = (side, a, b, bit) => { for (let u = a; u <= b; u += 2) edge[side > 0 ? 1 : 0][((Math.round(u / 2) % N) + N) % N] |= bit; };
  for (const b of bends) {
    const L = b.u1 - b.u0;
    mark(b.side, b.u0 + L * 0.15, b.u1 - L * 0.1, 1);
    mark(-b.side, b.u0 - 22, b.u0 + 4, 1); mark(-b.side, b.u1 - 12, b.u1 + 26, 1);
    if (b.r < 95) { mark(-b.side, b.u0 + L * 0.2, b.u1 + 34, 2); mark(-b.side, b.u0 + L * 0.1, b.u1 + 44, 4); }
  }
  return (Q.B = {segs, cells, len, N, kap, bends, edge, at});
}
// Where a point is on the track: RL_AT.o meters across (+ right; 99 when far off), u along. One object, reused
const RL_AT = {o: 99, u: 0, g: null};
function rwLook(x, y, Q = RACEWAYS[MAP_KIND]) {
  const B = rwBuild(Q), L = B.cells.get(Math.floor(x / RW_CELL) * 65536 + Math.floor(y / RW_CELL));
  RL_AT.o = 99; RL_AT.u = 0; RL_AT.g = null;
  if (!L) return RL_AT;
  let best = 1e9, bg = null, bt = 0;
  for (const g of L) { const px = x - g.ax, py = y - g.ay, t = Math.max(0, Math.min(g.len, px * g.dx + py * g.dy)), ex = px - g.dx * t, ey = py - g.dy * t, d = ex * ex + ey * ey; if (d < best) { best = d; bg = g; bt = t; } }
  RL_AT.o = Math.sqrt(best) * ((x - bg.ax) * -bg.dy + (y - bg.ay) * bg.dx >= 0 ? 1 : -1); RL_AT.u = bg.u0 + bt; RL_AT.g = bg;
  return RL_AT;
}
const rwEdge = (B, o, u) => B.edge[o > 0 ? 1 : 0][Math.min(B.N - 1, Math.floor(u / 2))];
// The pit lane: along the right of the start straight, easing out of the road and back into it at its ends
function rwPitLane(Q, x, y) {
  const [a, b] = Q.pit, t = clamp((x < a ? a - x : x > b ? x - b : 0) / 45, 0, 1), s = t * t * (3 - 2 * t);
  return t < 1 && Math.abs(y - ((Q.rw + 9) * (1 - s) + (Q.rw - 2.5) * s)) < 3.2;
}
// What the ground is beside the road (nothing under it): 0 grass or desert, 27 gravel, 28 paved run-off, 29 the pit lane
function rwUnder(x, y, L = rwLook(x, y)) {
  const Q = RACEWAYS[MAP_KIND], a = Math.abs(L.o);
  if (rwPitLane(Q, x, y) || (x > Q.pit[0] && x < Q.pit[1] && y > Q.rw + 5.8 && y < Q.rw + 38)) return 29;   // (and the paddock)
  if (a > 30) return 0;
  if (Q.paved) return a < Q.rw + Q.paved + 0.5 * Math.sin(L.u / 9) ? 28 : 0;
  const e = rwEdge(Q.B, L.o, L.u);
  return e & 2 && a > Q.rw + 2.6 && a < Q.rw + 14 + 0.8 * Math.sin(L.u / 7) ? 27 : 0;
}
// The whole surface: 1 asphalt, 3 white paint, 26 the red of a curb, and rwUnder's beside them
function rwSurface(x, y) {
  const Q = RACEWAYS[MAP_KIND], L = rwLook(x, y), a = Math.abs(L.o), W = Q.rw;
  if (a < W) return a > W - 0.25 ? 3 : 1;
  if (a < W + 1 && rwEdge(Q.B, L.o, L.u) & 1) return Math.floor(L.u / 1.5) % 2 ? 26 : 3;
  return rwUnder(x, y, L);
}
const rwPaved = (x, y) => { const s = rwSurface(x, y); return s !== 0 && s !== 27; };
// The curb's stripes for the ground shader: where along a red (+) or white (-) stripe, in meters to its nearest end (the
// aux texture's B; 0 where there is no curb)
function rwCurbCode(L, B) {
  if (!(rwEdge(B, L.o, L.u) & 1)) return 0;
  const m = L.u % 3, f = m < 1.5 ? -Math.min(m, 1.5 - m) : Math.min(m - 1.5, 3 - m);
  return Math.round(160 + f * 90);
}
// Heights: a 2 m grid made once. The land is a blend of the track's own points by distance; near the road it eases to the
// road's height at the nearest part of the lap
const RW_G = 2, RW_PAD = 260;
function rwHeights(Q) {
  const B = rwBuild(Q), xs = Q.pts.map(p => p[0]), ys = Q.pts.map(p => p[1]), ox = Math.min(...xs) - RW_PAD, oy = Math.min(...ys) - RW_PAD;
  const w = Math.ceil((Math.max(...xs) + RW_PAD - ox) / RW_G) + 2, h = Math.ceil((Math.max(...ys) + RW_PAD - oy) / RW_G) + 2;
  // the land on a coarse 16 m grid (it changes slowly), read back smoothly
  const C = 16, cw = Math.ceil(w * RW_G / C) + 2, ch = Math.ceil(h * RW_G / C) + 2, land = new Float32Array(cw * ch);
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
    const x = ox + i * C, y = oy + j * C; let s = 0, t = 0;
    for (const p of Q.pts) { const d2 = (x - p[0]) ** 2 + (y - p[1]) ** 2, k = 1 / (d2 + 1600) ** 1.5; s += k * p[2]; t += k; }
    land[j * cw + i] = s / t + 1.6 * Math.sin(x / 61 + 0.7) * Math.cos(y / 53) + 1.1 * Math.sin((x + y) / 37);
  }
  const Z = new Float32Array(w * h), near = new Float32Array(w * h).fill(1e9), sum = new Float32Array(w * h), wt = new Float32Array(w * h), rim = Q.rw + 46, E = Math.ceil(rim / RW_G);
  // each 4 m of the road lends its height to the ground round it, the nearest counting for nearly everything
  for (let u = 0; u < B.len; u += 4) {
    const p = B.at(u), g = rwLook(p.x, p.y, Q).g, z = g.z0 + (g.z1 - g.z0) * clamp((u - g.u0) / g.len, 0, 1), ci = Math.round((p.x - ox) / RW_G), cj = Math.round((p.y - oy) / RW_G);
    for (let j = Math.max(0, cj - E); j <= Math.min(h - 1, cj + E); j++) for (let i = Math.max(0, ci - E); i <= Math.min(w - 1, ci + E); i++) {
      const dx = ox + i * RW_G - p.x, dy = oy + j * RW_G - p.y, d2 = dx * dx + dy * dy, k = 1 / ((d2 + 9) * (d2 + 9)), c = j * w + i;
      sum[c] += k * z; wt[c] += k; if (d2 < near[c]) near[c] = d2;
    }
  }
  const lk = Q.lake;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const c = j * w + i, x = i * RW_G / C, y = j * RW_G / C, a = Math.floor(x), b = Math.floor(y), fx = x - a, fy = y - b, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), q = b * cw + a;
    let z = (land[q] * (1 - sx) + land[q + 1] * sx) * (1 - sy) + (land[q + cw] * (1 - sx) + land[q + cw + 1] * sx) * sy;
    if (lk) { const e = Math.hypot((ox + i * RW_G - lk.x) / lk.rx, (oy + j * RW_G - lk.y) / lk.ry); if (e < 1.35) z = z + (lk.z - 1.9 - z) * (1 - smooth01(0.72, 1.3, e)); }   // the lake's bed
    if (wt[c]) { const k = 1 - smooth01(Q.rw + 12, rim - 2, Math.sqrt(near[c])); z += (sum[c] / wt[c] - z) * k; }
    Z[c] = z;
  }
  return (Q.H = {Z, w, h, ox, oy});
}
function rwElev(K, x, y) {
  const Q = RACEWAYS[K]; if (Q.flat) return 0;
  const H = Q.H || rwHeights(Q), fx = clamp((x - H.ox) / RW_G, 0, H.w - 1.001), fy = clamp((y - H.oy) / RW_G, 0, H.h - 1.001), i = Math.floor(fx), j = Math.floor(fy), a = fx - i, b = fy - j, c = j * H.w + i, Z = H.Z;
  return (Z[c] * (1 - a) + Z[c + 1] * a) * (1 - b) + (Z[c + H.w] * (1 - a) + Z[c + H.w + 1] * a) * b;
}
// How deep the lake is here (0 anywhere else)
const rwDepth = (x, y) => { const k = (RACEWAYS[MAP_KIND] || {}).lake; return k && ((x - k.x) / k.rx) ** 2 + ((y - k.y) / k.ry) ** 2 < 1.5 ? Math.max(0, k.z - rwElev(MAP_KIND, x, y)) : 0; };
