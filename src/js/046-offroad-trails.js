/* ---------- The off-road trails ---------- */
// Four more trails in the spirit of Boulder Canyon (2026-12-23), each a long loop of narrow track with its own trouble:
//   cedar  Cedar Hollow: old-growth forest. Giant cedars standing in the trail, fallen logs to climb, mud holes, creek fords.
//   frost  Frostbite Ridge: a mountain that is always under snow. A long climb, blue ice, drifts across the road, a frozen lake.
//   dunes  Sidewinder Dunes: open sand. Climbs that take a run-up, crests to fly off, whoops, soft sand that swallows speed.
//   bayou  Blackwater Bayou: a causeway through a swamp. Bogs, flooded dips, log roads, plank bridges, cypresses in the way.
// OFFROAD holds one description per trail; this file makes the ground from it (offHeights: one 1 m grid, built the first
// time a trail is driven), and 175-offroad-scenery.js makes and draws what stands on it, colors it and runs the hazards.
//   rw: half the track's width. zw: the water level. grade: the steepest the road is allowed to get (ledges and jumps come
//   on top). band: how far the road's level reaches out into the hills. hills: the land. creek: a stream the road fords.
//   pool: [x, y, rx, ry] a pond, or with ice a frozen lake at zw. feats: what is on the road, as [kind, where round the
//   lap (0-1), length in meters, height], put down in order, each moved on to the first clear stretch.
const OFF_KINDS = ['', 'mud', 'ice', 'drift', 'soft', 'wade', 'planks', 'corduroy', 'rock', 'whoops', 'log', 'jump'];
const OFFROAD = {
  cedar: {name: 'Cedar Hollow', on: 'Cedar Hollow, an old forest trail with logs, mud and creek fords', label: 'Cedar Hollow forest trail',
    route: smoothLoop([[175, 281], [254, 291], [330, 291], [406, 287], [431, 249], [397, 212], [329, 206], [216, 215], [104, 227], [62, 253], [62, 311], [68, 388], [107, 436], [173, 432], [206, 467], [179, 514], [110, 519], [42, 513], [16, 426], [14, 285], [-2, 177], [22, 134], [133, 142], [254, 143], [290, 99], [290, 24], [325, -9], [360, 31], [372, 102], [396, 135], [456, 148], [496, 192], [508, 260], [541, 290], [604, 287], [647, 321], [646, 400], [645, 468], [578, 497], [467, 501], [423, 458], [465, 419], [549, 420], [585, 386], [547, 350], [466, 360], [398, 367], [293, 369], [170, 374], [131, 324]]), rw: 3.4, zw: 5, grade: 0.16, band: 11, far: 240, sky: 'evergreen', fill: [66, 82, 58], dust: '122,102,78', clod: ['74,56,40', '96,74,52'], dusty: 0.35,
    hills: (x, y) => 16 + 9 * Math.sin(x / 150 + 0.4) * Math.cos(y / 130) + 4 * Math.sin(x / 61 - y / 77 + 1) + 0.5 * Math.sin(x / 11 + y / 17),
    creek: {w: 5, pts: [[330, 650], [282, 520], [242, 432], [235, 376], [300, 333], [385, 328], [400, 291], [388, 250], [370, 206], [335, 170], [322, 110], [289, 62], [200, 45], [90, 60], [-130, 20]]},
    feats: [['rock', 0.37, 6, 1.6], ['rock', 0.64, 7, 2], ['mud', 0.155, 26], ['mud', 0.27, 30], ['mud', 0.42, 34], ['mud', 0.585, 24], ['mud', 0.735, 30], ['mud', 0.87, 26],
      ['log', 0.075, 6, 0.3], ['log', 0.185, 6, 0.3], ['log', 0.2, 6, 0.34], ['log', 0.31, 6, 0.3], ['log', 0.45, 6, 0.32], ['log', 0.555, 6, 0.36], ['log', 0.69, 6, 0.3], ['log', 0.7, 6, 0.3], ['log', 0.81, 6, 0.34], ['log', 0.965, 6, 0.3],
      ['whoops', 0.235, 40, 0.16, 5], ['whoops', 0.77, 40, 0.18, 5]]},
  frost: {name: 'Frostbite Ridge', on: 'Frostbite Ridge, a snowbound mountain trail', label: 'Frostbite Ridge snow trail',
    route: smoothLoop([[508, 464], [576, 473], [664, 470], [707, 500], [660, 549], [578, 548], [508, 542], [440, 553], [363, 549], [316, 503], [309, 423], [271, 390], [189, 399], [153, 359], [164, 278], [124, 234], [81, 267], [85, 378], [118, 456], [194, 468], [246, 559], [324, 631], [477, 619], [554, 658], [515, 704], [391, 709], [265, 703], [190, 702], [163, 674], [168, 592], [126, 554], [47, 555], [12, 506], [8, 384], [-3, 275], [-12, 204], [65, 158], [155, 119], [166, 49], [204, 2], [276, 0], [352, 0], [388, 34], [389, 120], [428, 157], [509, 159], [558, 204], [559, 318], [518, 398], [468, 357], [462, 273], [432, 232], [359, 239], [320, 160], [277, 77], [233, 112], [239, 192], [245, 275], [273, 319], [350, 325], [391, 350], [384, 418], [434, 461]]), rw: 3.6, zw: 17, grade: 0.11, band: 12, far: 460, sky: 'snowfield', fill: [196, 206, 220], dust: '238,243,250', clod: ['226,233,242', '206,216,230'], dusty: 0.8, snow: true,
    hills: (x, y) => { const dx = x - 350, dy = y - 350, r = Math.hypot(dx, dy * 1.1); return 6 + 78 * Math.exp(-((r / 300) ** 2)) * (1 + 0.12 * smooth01(20, 150, r) * Math.sin(Math.atan2(dy, dx) * 5)) + 4 * Math.sin(x / 70) * Math.cos(y / 62) + 34 * smooth01(480, 800, r); },
    pool: [318, 722, 118, 58], ice: true,
    feats: [['rock', 0.335, 6, 1.4], ['rock', 0.79, 6, 1.5], ['ice', 0.075, 30], ['ice', 0.215, 36], ['ice', 0.36, 30], ['ice', 0.555, 40], ['ice', 0.655, 40], ['ice', 0.765, 30], ['ice', 0.955, 24],
      ['drift', 0.045, 8, 0.4], ['drift', 0.13, 9, 0.5], ['drift', 0.262, 8, 0.45], ['drift', 0.31, 8, 0.4], ['drift', 0.47, 9, 0.5], ['drift', 0.52, 8, 0.4], ['drift', 0.61, 10, 0.55], ['drift', 0.72, 8, 0.45], ['drift', 0.86, 9, 0.5], ['drift', 0.915, 8, 0.4]]},
  dunes: {name: 'Sidewinder Dunes', on: 'Sidewinder Dunes, a run through open sand', label: 'Sidewinder Dunes sand trail',
    route: smoothLoop([[89, 411], [-8, 466], [58, 522], [171, 526], [282, 515], [382, 510], [429, 565], [365, 622], [245, 614], [206, 673], [274, 725], [371, 715], [457, 727], [506, 688], [516, 585], [520, 483], [518, 384], [562, 334], [614, 421], [683, 504], [744, 359], [676, 202], [576, 187], [520, 144], [517, 59], [471, 19], [418, 68], [421, 208], [410, 353], [353, 415], [312, 373], [317, 267], [320, 147], [322, 35], [263, -16], [201, 46], [199, 169], [204, 313]]), rw: 5, zw: 3.4, grade: 0.17, band: 9, far: 460, sky: 'desert', fill: [214, 180, 132], dust: '222,190,136', clod: ['206,168,112', '226,192,138'], dusty: 1.6, open: true,
    // (each dune climbs gently from the west and falls away steeply to the east, its crest wandering north and south)
    hills: (x, y) => { const w = 40 * Math.sin(y / 170 + 0.8) + 18 * Math.sin(y / 63), p = ((x + w) / 150 % 1 + 1) % 1; return 4 + 19 * (p < 0.66 ? smooth01(0, 0.66, p) : 1 - smooth01(0.66, 1, p)) * (0.6 + 0.4 * Math.sin(y / 120 + x / 400)) + 0.35 * Math.sin(x / 13 + y / 21); },
    pool: [369, 235, 20, 46],
    feats: [['jump', 0.245, 0, 1.8], ['jump', 0.52, 0, 2], ['jump', 0.79, 0, 2.2], ['jump', 0.925, 0, 1.8], ['whoops', 0.09, 70, 0.4, 9], ['whoops', 0.36, 63, 0.45, 9], ['whoops', 0.7, 72, 0.4, 9],
      ['soft', 0.055, 40], ['soft', 0.18, 46], ['soft', 0.29, 40], ['soft', 0.44, 50], ['soft', 0.575, 46], ['soft', 0.65, 36], ['soft', 0.75, 50], ['soft', 0.88, 44]]},
  bayou: {name: 'Blackwater Bayou', on: 'Blackwater Bayou, a causeway through the swamp', label: 'Blackwater Bayou swamp trail',
    route: smoothLoop([[595, 186], [594, 265], [549, 288], [483, 300], [408, 311], [360, 265], [397, 219], [475, 221], [515, 187], [512, 117], [507, 47], [442, 3], [334, 6], [254, 8], [176, -5], [132, 24], [144, 114], [75, 155], [-8, 223], [-1, 339], [10, 418], [7, 483], [79, 513], [192, 512], [221, 467], [210, 393], [210, 333], [173, 311], [142, 346], [143, 417], [108, 442], [84, 398], [83, 324], [68, 249], [105, 224], [180, 223], [212, 142], [250, 77], [323, 89], [401, 80], [435, 114], [402, 152], [341, 139], [304, 180], [306, 264], [307, 342], [342, 372], [411, 361], [479, 363], [559, 362], [633, 364], [671, 288], [667, 184], [662, 82], [629, 8], [592, 34], [590, 95]]), rw: 3.3, zw: 1.6, grade: 0.1, band: 5, far: 260, sky: 'humid', fill: [98, 108, 84], dust: '112,98,74', clod: ['58,46,34', '78,64,44'], dusty: 0.15,
    hills: (x, y) => 1.75 + 0.8 * Math.sin(x / 33 + 2.1 * Math.sin(y / 61) + 0.9 * Math.sin(x / 97)) * Math.cos(y / 29 + 1.7 * Math.sin(x / 71) - 0.8 * Math.sin(y / 113)) + 0.4 * Math.sin(x / 19 + 1.5 * Math.sin(y / 23)) * Math.sin(y / 15) + 0.12 * Math.sin(x / 5 + y / 7),
    causeway: 0.4,
    feats: [['planks', 0.135, 30], ['planks', 0.41, 36], ['planks', 0.815, 34], ['corduroy', 0.065, 34], ['corduroy', 0.325, 40], ['corduroy', 0.56, 36], ['corduroy', 0.915, 34],
      ['wade', 0.19, 20, 0.34], ['wade', 0.29, 24, 0.38], ['wade', 0.47, 22, 0.36], ['wade', 0.63, 26, 0.42], ['wade', 0.77, 22, 0.38], ['wade', 0.955, 20, 0.34],
      ['mud', 0.095, 26], ['mud', 0.235, 34], ['mud', 0.375, 28], ['mud', 0.515, 36], ['mud', 0.605, 26], ['mud', 0.72, 32], ['mud', 0.865, 34],
      ['log', 0.17, 6, 0.28], ['log', 0.35, 6, 0.3], ['log', 0.66, 6, 0.3], ['log', 0.89, 6, 0.28]]}
};
const isOffMap = k => !!OFFROAD[k || MAP_KIND];
const OFF_BAND = 26;   // how far either side of the road the grid remembers where the road is (m)
let OFF_D = null;      // what stands on the trail being driven (175's offData), made afresh by setMap
// The ground of a trail: the land with the creek or pool cut into it, the road's own profile stamped along the route, and
// what is on the road worked into that profile. Beside the heights (d) each cell near the road keeps its place on it: the
// signed distance from the middle (o, right +) and how far round the lap it is (u). kind says what the road is made of
// every 2 m (an index into OFF_KINDS).
function offHeights(K) {
  const Q = OFFROAD[K];
  if (Q.H) return Q.H;
  const pts = [], R = Q.route, n0 = R.length, zw = Q.zw, P = Q.pool;
  let L = 0;
  for (let i = 0; i < n0; i++) { const a = R[i], b = R[(i + 1) % n0], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = Math.max(1, Math.round(l / 2)); for (let k = 0; k < s; k++) pts.push([a[0] + (b[0] - a[0]) * k / s, a[1] + (b[1] - a[1]) * k / s, L + l * k / s]); L += l; }
  const n = pts.length, kind = new Uint8Array(n), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), pad = 70;
  const G = {x0: Math.floor(Math.min(...xs) - pad), y0: Math.floor(Math.min(...ys) - pad), pts, kind, len: L, feats: []};
  G.w = Math.ceil(Math.max(...xs) + pad - G.x0); G.h = Math.ceil(Math.max(...ys) + pad - G.y0);
  // The creek: how far a point is from its middle, as a share of its half width
  const C = Q.creek, creekQ = (x, y) => { let b = 1e9; for (let i = 0; i < C.pts.length - 1; i++) { const p = C.pts[i], q = C.pts[i + 1]; b = Math.min(b, segDist(x, y, p[0], p[1], q[0], q[1])); } return b / C.w; };
  const poolQ = (x, y) => Math.hypot((x - P[0]) / P[2], (y - P[1]) / P[3]);
  // The land with its water: a channel 1.5 m deep down the creek, a hollow at a pool, a frozen lake dead flat
  const land = (x, y, near) => {
    let z = Q.hills(x, y);
    if (C) { z = Math.max(z, zw + 1.2); if (near) { const q = creekQ(x, y); if (q < 4) { const bed = zw - 1.5 * Math.max(0, 1 - q * q) + Math.max(0, q - 1) * 1.6; z += (bed - z) * smooth01(3.6, 1.05, q); } } }
    if (!Q.ice) { const e = Math.min(x - G.x0, y - G.y0, G.x0 + G.w - x, G.y0 + G.h - y); if (e < 52) z = Math.max(z, z + (Math.max(z, zw + 1) - z) * smooth01(52, 36, e)); }   // (the water stops short of the edge: in the open world other country begins there)
    if (P) { const q = poolQ(x, y); if (q < 2) { const bed = Q.ice ? zw : zw - 1.5 * (1 - Math.min(1, q * q)) + Math.max(0, q - 1) * 3; z += (bed - z) * smooth01(2, 1, q); } }
    return z;
  };
  G.land = land;
  // The road's height: the land smoothed along it, level across the frozen lake and down at the water in a ford, with its
  // grade held back, then the corners that leaves rounded off
  const wet = pts.map(p => (C && creekQ(p[0], p[1]) < 1.2) || (P && Q.ice && poolQ(p[0], p[1]) < 1.05)), fordZ = Q.ice ? zw : zw - 0.38;
  let prof = pts.map(p => land(p[0], p[1], false));
  const mean = W => { const A = prof.slice(); prof = A.map((v, i) => { if (wet[i]) return v; let a = 0; for (let k = -W; k <= W; k++) a += A[(i + k + n) % n]; return a / (2 * W + 1); }); };
  mean(9); mean(9);
  if (Q.causeway) prof = prof.map(z => Math.max(z, zw + Q.causeway));
  for (let i = 0; i < n; i++) if (wet[i]) prof[i] = fordZ;
  const g = Q.grade * L / n;
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < n * 2; i++) { const a = i % n, b = (i + 1) % n; if (!wet[b]) prof[b] = clamp(prof[b], prof[a] - g, prof[a] + g); }
    for (let i = n * 2; i > 0; i--) { const a = i % n, b = (i - 1) % n; if (!wet[b]) prof[b] = clamp(prof[b], prof[a] - g, prof[a] + g); }
  }
  mean(4); mean(4); mean(4);
  // What is on the road. busy marks what is taken: the start (30 m before to 60 m after), the fords, and each thing put down
  const busy = pts.map((p, i) => p[2] < 60 || p[2] > L - 30 || wet[i]);
  // (steep: the most the road may climb or fall there; soft and slippery ground goes where it is nearly level, or a
  // two-wheel-drive car could never get off it)
  const base = prof.slice(), place = (f, m, steep = 9) => { let i = Math.floor(f * n) % n; for (let t = 0; t < 400; t++) { let ok = i + m + 4 < n; if (steep < 1) for (let k = -2; ok && k <= m + 1; k += 2) if (Math.abs(base[(i + k + 3) % n] - base[(i + k + n) % n]) > steep * 3 * L / n) ok = false; for (let k = -3; ok && k <= m + 3; k++) if (busy[(i + k + n) % n]) ok = false; if (ok) { for (let k = -3; k <= m + 3; k++) busy[i + k] = true; return i; } i = (i + 2) % n; } return steep < 1 ? place(f, m, steep < 0.09 ? 0.1 : 9) : -1; };
  const logs = [], spans = [];
  for (const [name, f, len, up = 0, wave = 8] of Q.feats) {
    const m = name === 'rock' ? Math.round(len / 2) + 7 + Math.round(len * 0.35) : name === 'jump' ? 9 : Math.round(len / 2), i0 = place(f, m, /ice|mud|soft|drift|log/.test(name) ? 0.05 : 9);
    if (i0 < 0) continue;
    const code = OFF_KINDS.indexOf(name), F = {kind: name, i0, i1: i0 + m, a: pts[i0][2], b: pts[i0 + m][2], up};
    const ease = k => smooth01(0, 3, k) * smooth01(0, 3, m - k);   // (in and out over 6 m)
    for (let k = 0; k <= m; k++) {
      const i = i0 + k;
      if (name !== 'log') kind[i] = code;
      if (name === 'rock') { const a = Math.round(len / 2); prof[i] += k <= a ? up * k / a : k <= a + 7 ? up : up * Math.max(0, 1 - (k - a - 7) / (m - a - 7)); }
      else if (name === 'jump') prof[i] += k <= 6 ? up * k / 6 : up * (1 - (k - 6) / 3);
      else if (name === 'whoops') prof[i] += up * (0.5 - 0.5 * Math.cos((pts[i][2] - F.a) * 6.2832 / wave)) * ease(k);
      else if (name === 'mud') prof[i] += (-0.28 + 0.07 * Math.sin(pts[i][2] * 1.3)) * ease(k);   // a hollow, churned into holes
      else if (name === 'drift') prof[i] += up * ease(k);
      else if (name === 'wade') prof[i] += (zw - up - prof[i]) * ease(k);
      else if (name === 'corduroy') prof[i] += 0.03 * (k & 1 ? 1 : -1);
    }
    if (name === 'planks') { const z = Math.max(prof[i0], prof[i0 + m], zw + 0.7); for (let k = -3; k <= m + 3; k++) { const i = (i0 + k + n) % n; prof[i] += (z - prof[i]) * smooth01(-3, 0, k) * smooth01(m + 3, m, k); } spans.push(F); }
    if (name === 'log') { const p = pts[i0 + 1], q = pts[i0 + 2], l = Math.hypot(q[0] - p[0], q[1] - p[1]); logs.push(Object.assign(F, {x: p[0], y: p[1], dx: (q[0] - p[0]) / l, dy: (q[1] - p[1]) / l, u: p[2]})); }
    G.feats.push(F);
  }
  // Stamp the road: the nearest piece wins
  const N = G.w * G.h, o = new Float32Array(N).fill(99), uu = new Float32Array(N), road = new Float32Array(N), Rr = OFF_BAND;
  for (let i = 0; i < n; i++) {
    const [x, y, u] = pts[i], b = pts[(i + 1) % n], z = prof[i], z2 = prof[(i + 1) % n], sx = b[0] - x, sy = b[1] - y, sl = sx * sx + sy * sy || 1, sr = Math.sqrt(sl);
    for (let j = Math.max(0, Math.floor(y - Rr - G.y0)); j <= Math.min(G.h - 1, Math.ceil(y + Rr - G.y0)); j++) for (let e = Math.max(0, Math.floor(x - Rr - G.x0)); e <= Math.min(G.w - 1, Math.ceil(x + Rr - G.x0)); e++) {
      const px = G.x0 + e - x, py = G.y0 + j - y, t = clamp((px * sx + py * sy) / sl, 0, 1), d = Math.hypot(px - sx * t, py - sy * t), c = j * G.w + e;
      if (d < Math.abs(o[c]) && d < Rr) { o[c] = d * (py * sx - px * sy >= 0 ? 1 : -1); uu[c] = u + sr * t; road[c] = z + (z2 - z) * t; }
    }
  }
  // Everything together. The road's level holds to just past its edge, then blends into the land over the trail's band; a
  // plank bridge is only as wide as its deck, with a pool of deep water either side
  const d = new Float32Array(N), deck = 2.5;
  for (let j = 0; j < G.h; j++) for (let e = 0; e < G.w; e++) {
    const c = j * G.w + e, x = G.x0 + e, y = G.y0 + j, a = Math.abs(o[c]);
    let z = land(x, y, true), w = Q.rw + 1, band = Q.band;
    if (C) { const q = creekQ(x, y); if (q < 3) band = 3 + (band - 3) * smooth01(1, 3, q); }   // (the deep water comes right up to a ford)
    for (const F of spans) {
      const p = pts[(F.i0 + F.i1) >> 1], r = (F.b - F.a) / 2, q = Math.hypot(x - p[0], y - p[1]) / (r + 3);
      if (q < 1.5) { z += (zw - 1.5 * Math.max(0, 1 - q * q * 0.7) - z) * smooth01(1.5, 1, q); if (a < 12 && uu[c] > F.a && uu[c] < F.b) { w = deck; band = 0.7; } }
    }
    if (a < 90) z += (road[c] - z) * smooth01(w + band, w, a);
    if (a < Q.rw + 3) for (const F of logs) { const s = (x - F.x) * F.dx + (y - F.y) * F.dy; if (Math.abs(s) < 3 && Math.abs(uu[c] - F.u) < 6) z += F.up * Math.exp(-s * s / 0.7) * smooth01(Q.rw + 3, Q.rw + 1, a); }
    d[c] = z;
  }
  Object.assign(G, {d, o, u: uu, prof, wet, logs, spans});
  Q.H = G;
  return G;
}
function offElev(x, y, K = MAP_KIND) {
  const Q = OFFROAD[K], H = Q.H || offHeights(K), fx = x - H.x0, fy = y - H.y0, i = Math.floor(fx), j = Math.floor(fy);
  if (i < 0 || j < 0 || i >= H.w - 1 || j >= H.h - 1) return H.land(x, y, true);
  const a = fx - i, b = fy - j, o = j * H.w + i, d = H.d;
  return (d[o] * (1 - a) + d[o + 1] * a) * (1 - b) + (d[o + H.w] * (1 - a) + d[o + H.w + 1] * a) * b;
}
// Where a point is on the trail: OL.o its distance from the middle of the road (right +; 99 away from it), OL.u how far
// round the lap, OL.k what is underfoot there (an index into OFF_KINDS; 0 the plain track, or off it)
const OL = {o: 99, u: 0, k: 0};
function offLook(x, y, K = MAP_KIND) {
  const Q = OFFROAD[K], H = Q.H || offHeights(K), fx = x - H.x0, fy = y - H.y0, i = Math.floor(fx), j = Math.floor(fy);
  OL.o = 99; OL.k = 0;
  if (Q.ice && Math.hypot((x - Q.pool[0]) / Q.pool[2], (y - Q.pool[1]) / Q.pool[3]) < 1) OL.k = 2;   // out on the frozen lake it is ice everywhere
  if (i < 0 || j < 0 || i >= H.w - 1 || j >= H.h - 1) return OL;
  const c = j * H.w + i, o = H.o, a = fx - i, b = fy - j, p = o[c], q = o[c + 1], r = o[c + H.w], s = o[c + H.w + 1];
  if (p > 90) return OL;
  OL.o = Math.max(p, q, r, s) - Math.min(p, q, r, s) < 3 ? (p * (1 - a) + q * a) * (1 - b) + (r * (1 - a) + s * a) * b : p;   // (smooth across cells, but not across the seam between two stretches)
  OL.u = H.u[c];
  if (!OL.k && Math.abs(OL.o) < Q.rw + 0.9) OL.k = H.kind[Math.min(H.kind.length - 1, Math.round(OL.u / H.len * H.pts.length))];
  return OL;
}
