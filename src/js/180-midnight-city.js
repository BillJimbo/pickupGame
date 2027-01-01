/* ---------- Midnight City ---------- */
// A street circuit at night ('night', 'nightR'): 4 km of four-lane road between lit office blocks, with concrete
// barriers along both sides, street lamps, neon signs, a wet shine on the road, dumb two-way traffic (trafficStep) and
// racers who swerve through it (nightAi). Everything that stands still is laid out once by nightData as boxes and
// flat polygons with their night colors already in them, drawn on the graphics chip by glsNight or, on the Classic
// renderer, by addNightItems. The ground's light is baked from a grid of lamp and neon pools (nightLight, nightGround).
// Cars keep their day colors in their parts lists: drawModelOf darkens them while they are drawn (NIGHT_K, nightTint).
let NIGHT = null, NIGHT_K = null, NIGHT_CAR = null;
const rgbS = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;
const NEON = [[255, 47, 146], [47, 230, 255], [57, 255, 122], [255, 181, 46], [164, 107, 255], [255, 59, 59], [255, 240, 90]];
const NIGHT_WORDS = ['HOTEL', 'BAR', 'NOODLES', 'ARCADE', 'TIRES', 'MOTEL', 'DINER', 'PIZZA', 'GARAGE', 'OPEN', '24H', 'CLUB', 'TACOS', 'PAWN', 'SUSHI', 'GINOS', 'BILLS', 'NEON', 'KARAOKE', 'BOWL'];
// A little block font for the signs: five rows of five
const NIGHT_FONT = {A: '.###.#...#######...##...#', B: '####.#...#####.#...#####.', C: '.#####....#....#.....####', D: '####.#...##...##...#####.', E: '######....####.#....#####', G: '.#####....#..###...#.###.', H: '#...##...#######...##...#', I: '#####..#....#....#..#####', K: '#...##..#.###..#..#.#...#', L: '#....#....#....#....#####', M: '#...###.###.#.##...##...#', N: '#...###..##.#.##..###...#', O: '.###.#...##...##...#.###.', P: '####.#...#####.#....#....', R: '####.#...#####.#..#.#...#', S: '.#####.....###.....#####.', T: '#####..#....#....#....#..', U: '#...##...##...##...#.###.', W: '#...##...##.#.###.###...#', Y: '#...#.#.#...#....#....#..', F: '######....####.#....#....', V: '#...##...##...#.#.#...#..', X: '#...#.#.#...#...#.#.#...#', 9: '.###.#...#.####....#.###.', 2: '####.....#.###.#....#####', 4: '#...##...######....#....#'};
// The legs' road and barrier sizes at a point along one (t meters from its start)
const legHw = (g, t) => g.a.hw + (g.b.hw - g.a.hw) * clamp(t / g.len, 0, 1);
const legEdge = (g, t) => { const f = clamp(t / g.len, 0, 1); return g.a.hw + g.a.wall + (g.b.hw + g.b.wall - g.a.hw - g.a.wall) * f; };
const legZ = (g, t) => g.a.z + (g.b.z - g.a.z) * clamp(t / g.len, 0, 1);
// Is a point inside the walled road, allowing a margin m inward of the barrier? A hard corner's square is part of it.
function nightInside(x, y, m) {
  for (const g of NIGHT_LEGS) {
    const t = (x - g.ax) * g.dx + (y - g.ay) * g.dy, o = (x - g.ax) * -g.dy + (y - g.ay) * g.dx, e = legEdge(g, t) - m;
    if (Math.abs(o) > e) continue;
    if (t >= -(g.a.hard ? e : 2) && t <= g.len + (g.b.hard ? e : 2)) return true;
  }
  return false;
}
// How far a point stands from the walled road (0 inside it), for keeping the blocks clear
function nightClear(x, y) {
  let best = 1e9;
  for (const g of NIGHT_LEGS) {
    const t = clamp((x - g.ax) * g.dx + (y - g.ay) * g.dy, 0, g.len), d = Math.hypot(g.ax + g.dx * t - x, g.ay + g.dy * t - y) - legEdge(g, t);
    if (d < best) best = d;
  }
  return best;
}
// What is overhead at a point: 2 in the tunnel, 1 under an overpass, 0 open sky
function nightCover(x, y) {
  const T = NIGHT_TUN, tt = T ? (x - T.ax) * T.dx + (y - T.ay) * T.dy : 0;
  if (T && tt > 0 && tt < T.len && Math.abs((x - T.ax) * -T.dy + (y - T.ay) * T.dx) < T.a.hw + T.a.wall + 1.5) return 2;
  for (const v of NIGHT_VIA) { const t = (x - v.ax) * v.dx + (y - v.ay) * v.dy; if (t > 0 && t < v.len && Math.abs((x - v.ax) * -v.dy + (y - v.ay) * v.dx) < v.w) return 1; }
  return 0;
}
// The height map: the raised road on a 1 m grid, falling to the street just outside its walls. Built once.
let NIGHT_H = null;
function nightHeights() {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const high = NIGHT_LEGS.filter(g => g.a.z > 0 || g.b.z > 0);
  for (const g of high) { x0 = Math.min(x0, g.ax, g.bx); x1 = Math.max(x1, g.ax, g.bx); y0 = Math.min(y0, g.ay, g.by); y1 = Math.max(y1, g.ay, g.by); }
  const pad = 24, H = {x0: x0 - pad, y0: y0 - pad, w: Math.ceil(x1 - x0 + pad * 2), h: Math.ceil(y1 - y0 + pad * 2)};
  H.d = new Float32Array(H.w * H.h);
  const near = new Float32Array(H.w * H.h).fill(1e9);
  for (const g of high) {
    const R = legEdge(g, 0) + 6, i0 = Math.max(0, Math.floor(Math.min(g.ax, g.bx) - R - H.x0)), i1 = Math.min(H.w - 1, Math.ceil(Math.max(g.ax, g.bx) + R - H.x0)), j0 = Math.max(0, Math.floor(Math.min(g.ay, g.by) - R - H.y0)), j1 = Math.min(H.h - 1, Math.ceil(Math.max(g.ay, g.by) + R - H.y0));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = H.x0 + i, y = H.y0 + j, t = clamp((x - g.ax) * g.dx + (y - g.ay) * g.dy, 0, g.len), d = Math.hypot(g.ax + g.dx * t - x, g.ay + g.dy * t - y), e = legEdge(g, t) + 0.6;
      // The nearest leg sets the height (taking the highest would make steps where legs meet on a climb)
      const o = j * H.w + i;
      if (d < near[o]) { near[o] = d; H.d[o] = legZ(g, t) * (d <= e ? 1 : Math.max(0, 1 - (d - e) / 3)); }
    }
  }
  return H;
}
function nightElev(x, y) {
  const H = NIGHT_H || (NIGHT_H = nightHeights()), fx = x - H.x0, fy = y - H.y0, i = Math.floor(fx), j = Math.floor(fy);
  if (i < 0 || j < 0 || i >= H.w - 1 || j >= H.h - 1) return 0;
  const a = fx - i, b = fy - j, o = j * H.w + i, d = H.d;
  return (d[o] * (1 - a) + d[o + 1] * a) * (1 - b) + (d[o + H.w] * (1 - a) + d[o + H.w + 1] * a) * b;
}
// Along the route (for this direction): the road's half width and whether it is one way, every 2 m
let NIGHT_RT = null;
function nightRouteInfo() {
  const n = Math.ceil(ROUTE_LEN / 2) + 1, hw = new Float32Array(n), ow = new Uint8Array(n);
  let s = 0;
  for (let i = 0; i < n; i++) {
    const u = i * 2;
    while (s < SEGS.length - 1 && u > SEGS[s].u0 + SEGS[s].len) s++;
    const q = SEGS[s], k = clamp(u - q.u0, 0, q.len), x = q.ax + q.dx * k, y = q.ay + q.dy * k;
    let best = 1e9, bh = 7.5, bo = 0;
    for (const g of NIGHT_LEGS) {
      const t = clamp((x - g.ax) * g.dx + (y - g.ay) * g.dy, 0, g.len), d = Math.hypot(g.ax + g.dx * t - x, g.ay + g.dy * t - y);
      if (d < best) { best = d; bh = legHw(g, t); bo = (g.a.wall < 3 && !g.a.tun) || (g.b.wall < 3 && !g.b.tun) ? 1 : 0; }
    }
    hw[i] = bh; ow[i] = bo;
  }
  let ow0 = n * 2, ow1 = 0;
  for (let i = 0; i < n; i++) if (ow[i]) { ow0 = Math.min(ow0, i * 2); ow1 = Math.max(ow1, i * 2); }
  NIGHT_RT = {hw, ow, ow0, ow1};
  return NIGHT_RT;
}
const nightHw = u => { const R = NIGHT_RT || nightRouteInfo(); return R.hw[Math.floor((((u % ROUTE_LEN) + ROUTE_LEN) % ROUTE_LEN) / 2)] || 7.5; };
const nightOneWay = u => { const R = NIGHT_RT || nightRouteInfo(); return !!R.ow[Math.floor((((u % ROUTE_LEN) + ROUTE_LEN) % ROUTE_LEN) / 2)]; };
// only: just the side streets, for the road raster (the open world lays the blocks out later, round its county roads)
function nightData(only) {
  if (NIGHT) return NIGHT;
  const rnd = seeded(1977), L = ROUTE_LEN, buildings = [], lamps = [], signs = [], barrier = [], stubs = [], crossings = [], blinkers = [], rwalls = [], props = [];
  // The streets that carry on past the walls: straight on at every city corner, and side streets along the long straights
  const stub = (x, y, dx, dy, hw, wall) => {
    let len = 70;
    for (let s = 12; s <= 70; s += 6) if (nightClear(x + dx * (wall + s), y + dy * (wall + s)) < 3) { len = s - 8; break; }
    if (len < 16) return;
    stubs.push({x, y, dx, dy, hw, len, wall});
  };
  for (let i = 0; i < NIGHT_LEGS.length; i++) {
    const g = NIGHT_LEGS[i], next = NIGHT_LEGS[(i + 1) % NIGHT_LEGS.length];
    if (g.b.hard) { stub(g.bx, g.by, g.dx, g.dy, g.b.hw, g.b.hw + g.b.wall); stub(g.bx, g.by, -next.dx, -next.dy, g.b.hw, g.b.hw + g.b.wall); crossings.push({x: g.bx, y: g.by, dx: g.dx, dy: g.dy, hw: g.b.hw, back: g.b.hw + 3}, {x: g.bx, y: g.by, dx: next.dx, dy: next.dy, hw: g.b.hw, back: -g.b.hw - 3}); }
    if (g.a.z === 0 && g.b.z === 0 && g.a.wall > 3 && g.b.wall > 3 && g.a.hw === g.b.hw && g.len > 150) {
      for (let t = 90 + rnd() * 30; t < g.len - 70; t += 130 + rnd() * 70) {
        const x = g.ax + g.dx * t, y = g.ay + g.dy * t, e = legEdge(g, t);
        stub(x, y, -g.dy, g.dx, 6, e); stub(x, y, g.dy, -g.dx, 6, e);
        crossings.push({x, y, dx: g.dx, dy: g.dy, hw: g.a.hw, back: 9}, {x, y, dx: g.dx, dy: g.dy, hw: g.a.hw, back: -9});
      }
    }
  }
  if (only) return {stubs, crossings};
  const keepOut = (NIGHT_TUN ? [{x: NIGHT_TUN.ax, y: NIGHT_TUN.ay, dx: NIGHT_TUN.dx, dy: NIGHT_TUN.dy, hw: NIGHT_TUN.a.hw + NIGHT_TUN.a.wall + 3, len: NIGHT_TUN.len, wall: 0}] : []).concat(NIGHT_VIA.map(v => ({x: v.ax, y: v.ay, dx: v.dx, dy: v.dy, hw: v.w + 1.5, len: v.len, wall: 0})));
  const inKeep = (x, y) => keepOut.some(q => { const t = (x - q.x) * q.dx + (y - q.y) * q.dy; return t > -3 && t < q.len + 3 && Math.abs((x - q.x) * -q.dy + (y - q.y) * q.dx) < q.hw; });
  const inStub = (x, y, m) => stubs.some(q => { const t = (x - q.x) * q.dx + (y - q.y) * q.dy, o = (x - q.x) * -q.dy + (y - q.y) * q.dx; return t > 0 && t < q.wall + q.len + m && Math.abs(o) < q.hw + m; });
  // A block: its footprint must clear the walled road, the side streets and every other block
  const free = (x, y, hx, hy, w, d, far) => {
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0], [0, 0]]) {
      const qx = x + hx * a * w / 2 - hy * b * d / 2, qy = y + hy * a * w / 2 + hx * b * d / 2;
      if (nightClear(qx, qy) < (nightElev(qx, qy) > 0 || far ? 7 : 1.6) || inStub(qx, qy, 2.5) || inKeep(qx, qy) || (NIGHT_WORLD && !nightWorldFree(qx, qy))) return false;
    }
    const r = Math.hypot(w, d) / 2 * 0.85;
    return !buildings.some(o => Math.hypot(o.x - x, o.y - y) < r + o.r);
  };
  const blockAt = (x, y, hx, hy, s, w, d, h, reach, far) => {
    if (!free(x, y, hx, hy, w, d, far)) return null;
    const v = 22 + rnd() * 20, tintB = rnd() * 12;
    const b = {x, y, hx, hy, s, w, d, h, reach, r: Math.hypot(w, d) / 2 * 0.85, side: rgbS(v, v, v + 8 + tintB), top: rgbS(v * 0.6, v * 0.6, v * 0.7 + 4), end: rgbS(v * 0.8, v * 0.8, v * 0.9 + 6), decor: []};
    buildings.push(b);
    return b;
  };
  const place = (u, side, off, w, d, h, reach) => {
    const p = roadside(((u + w / 2) % L + L) % L, side * off);
    return blockAt(p.x, p.y, p.dx, p.dy, -side, w, d, h, reach);
  };
  const decorate = (b, front) => {
    const rx = -b.hy, ry = b.hx, faces = [
      {c: [rx * b.s * b.d / 2, ry * b.s * b.d / 2], ax: [b.hx * b.s, b.hy * b.s], n: [rx * b.s, ry * b.s], len: b.w, main: true},
      {c: [-rx * b.s * b.d / 2, -ry * b.s * b.d / 2], ax: [-b.hx * b.s, -b.hy * b.s], n: [-rx * b.s, -ry * b.s], len: b.w},
      {c: [b.hx * b.w / 2, b.hy * b.w / 2], ax: [rx, ry], n: [b.hx, b.hy], len: b.d},
      {c: [-b.hx * b.w / 2, -b.hy * b.w / 2], ax: [-rx, -ry], n: [-b.hx, -b.hy], len: b.d}];
    for (const f of faces) {
      // A point on this face: a meters to the viewer's right of its middle, at height z, standing t proud of the wall
      const P = (a, z, t) => [b.x + f.c[0] + f.ax[0] * a + f.n[0] * t, b.y + f.c[1] + f.ax[1] * a + f.n[1] * t, z];
      const add = (a0, a1, z0, z1, t, col, fine) => { const q = {pts: [P(a0, z0, t), P(a1, z0, t), P(a1, z1, t), P(a0, z1, t)], col, nx: f.n[0], ny: f.n[1], fine}; b.decor.push(q); return q; };
      const win = (q, k) => { q.win = k; q.wc = q.col; };   // (a lit window: 1 an office's, 2 a home's, 3 a shop's; drawn with a room behind it, 366-city-windows)
      const lit = f.main ? 0.4 : 0.24, half = f.len / 2 - 1;
      for (let z = (b.z0 || 0) + 6.4; z < b.h - 2; z += 3.6) {
        add(-half, half, z - 0.2, z + 1.9, 0.05, 'rgb(13,17,28)', true);   // a band of dark glass, then its lit windows
        for (let a = -half + 1.5; a < half - 1; a += 3.2) {
          if (rnd() > lit) continue;
          const q = rnd(), col = q < 0.6 ? 'rgb(255,212,138)' : q < 0.8 ? 'rgb(176,208,255)' : q < 0.9 ? 'rgb(120,226,214)' : 'rgb(150,120,80)';
          win(add(a - 1, a + 1, z, z + 1.7, 0.1, col, rnd() < 0.7), 1);
        }
      }
      if (!f.main || !front) continue;
      // The street: a lit shopfront, and most blocks have a neon sign over it
      add(-half, half, 0.3, 3.5, 0.08, 'rgb(62,52,44)');
      for (let a = -half + 1; a < half - 2; a += 5.5) win(add(a, a + 4.6, 0.7, 3.2, 0.12, rnd() < 0.7 ? 'rgb(255,226,170)' : 'rgb(190,226,255)'), 3);
      const n = NEON[Math.floor(rnd() * NEON.length)], ns = rgbS(...n), word = NIGHT_WORDS[Math.floor(rnd() * NIGHT_WORDS.length)];
      const vertical = b.h > 24 && rnd() < 0.4;
      if (rnd() > 0.72) continue;
      const letter = (ch, a0, z1, c, t) => {
        const g = NIGHT_FONT[ch];
        if (!g) return;
        for (let row = 0; row < 5; row++) for (let i = 0; i < 5; i++) {
          if (g[row * 5 + i] !== '#') continue;
          let e = i; while (e < 4 && g[row * 5 + e + 1] === '#') e++;
          add(a0 + i * c, a0 + (e + 1) * c, z1 - (row + 1) * c, z1 - row * c, t, ns);
          i = e;
        }
      };
      let sx, sz, sr;
      if (vertical) {
        const c = 0.5, a0 = -half + 1.5, top = Math.min(b.h - 3, 7.5 + word.length * 6 * c);
        add(a0 - c, a0 + 6 * c, top - word.length * 6 * c - c * 0.5, top + c, 0.18, 'rgb(12,12,20)');
        [...word].forEach((ch, k) => letter(ch, a0, top - k * 6 * c, c, 0.26));
        sx = a0 + 2.5 * c; sz = top - word.length * 3 * c; sr = 7;
      } else {
        const c = Math.min(0.46, (f.len * 0.8) / (word.length * 6)), wd = word.length * 6 * c, a0 = -wd / 2;
        add(a0 - c, a0 + wd + c * 0.4, 3.75, 3.75 + 7 * c, 0.18, 'rgb(12,12,20)');
        add(a0 - c, a0 + wd + c * 0.4, 3.75 + 7 * c, 3.75 + 7.25 * c, 0.24, ns);
        add(a0 - c, a0 + wd + c * 0.4, 3.75 - 0.25 * c, 3.75, 0.24, ns);
        [...word].forEach((ch, k) => letter(ch, a0 + k * 6 * c, 3.75 + 6 * c, c, 0.26));
        sx = 0; sz = 3.75 + 3 * c; sr = wd * 0.5 + 3;
      }
      const q = P(sx, sz, 1);
      signs.push({x: q[0], y: q[1], z: sz, col: n, r: sr, bx: b.x, by: b.y});
    }
  };
  // Letters on a flat face: P(a, z) is the point a meters to the viewer's right at height z; one quad per run of a row
  const lettering = (P, word, a0, z1, c, col, polys, nx, ny) => [...word].forEach((ch, k) => {
    const g = NIGHT_FONT[ch];
    if (!g) return;
    for (let row = 0; row < 5; row++) for (let i = 0; i < 5; i++) if (g[row * 5 + i] === '#') { let e = i; while (e < 4 && g[row * 5 + e + 1] === '#') e++; const x0 = a0 + k * 6 * c; polys.push({pts: [P(x0 + i * c, z1 - (row + 1) * c), P(x0 + (e + 1) * c, z1 - (row + 1) * c), P(x0 + (e + 1) * c, z1 - row * c), P(x0 + i * c, z1 - row * c)], col, nx, ny}); i = e; }
  });
  const halos = [];
  // The tunnel: a concrete box the road runs through, with dark tiled walls, a low roof and a row of dim sodium lights,
  // under office blocks standing on its roof, so the street dives under the buildings. In 10 m pieces, for the depth sort.
  if (NIGHT_TUN) {
    const T = NIGHT_TUN, E = T.a.hw + T.a.wall, roof = 6.5, slab = 9, nx = -T.dy, ny = T.dx, wallC = 'rgb(30,29,27)', wallT = 'rgb(38,37,35)', wallE = 'rgb(24,24,24)';
    for (let t = 0; t < T.len; t += 10) {
      const x = T.ax + T.dx * (t + 5), y = T.ay + T.dy * (t + 5), cp = (o) => ({x: x + nx * o, y: y + ny * o, hx: T.dx, hy: T.dy}), Q = (u, o, z) => [x + T.dx * u + nx * o, y + T.dy * u + ny * o, z];
      const polys = [{pts: [Q(-5, -E - 1, roof), Q(5, -E - 1, roof), Q(5, E + 1, roof), Q(-5, E + 1, roof)], col: 'rgb(17,17,19)'}];
      for (const sd of [-1, 1]) polys.push({pts: [Q(-5, sd * (E - 0.34), 0.95), Q(5, sd * (E - 0.34), 0.95), Q(5, sd * (E - 0.34), 1.2), Q(-5, sd * (E - 0.34), 1.2)], col: 'rgb(70,62,44)'});
      if (Math.floor(t / 10) % 2 === 0) for (const o of [-3.75, 3.75]) { polys.push({pts: [Q(-1.6, o - 0.22, roof - 0.04), Q(1.6, o - 0.22, roof - 0.04), Q(1.6, o + 0.22, roof - 0.04), Q(-1.6, o + 0.22, roof - 0.04)], col: 'rgb(255,190,110)'}); halos.push({x: x + nx * o, y: y + ny * o, z: roof - 0.1, r: 1.3, c: [255, 170, 90], a: 150, reach: 170}); }
      props.push({x, y, polys, boxes: [
        [cp(-E - 0.6), -5, 5, -0.6, 0.6, 0, slab, wallC, wallT, wallE], [cp(E + 0.6), -5, 5, -0.6, 0.6, 0, slab, wallC, wallT, wallE],
        [cp(0), -5, 5, -E - 1.2, E + 1.2, roof, slab, wallE, 'rgb(36,36,42)', wallE]]});
    }
    // The portals: a hazard lintel and the name in amber, at both ends, reading from outside
    for (const [t0, nd] of [[0, -1], [T.len, 1]]) {
      const cx = T.ax + T.dx * t0, cy = T.ay + T.dy * t0, ax = nx * nd * -1, ay = ny * nd * -1, polys = [], fx = T.dx * nd, fy = T.dy * nd;
      const P = (a, z) => [cx + ax * a + fx * 0.06, cy + ay * a + fy * 0.06, z];
      polys.push({pts: [P(-E - 1.2, 5.75), P(E + 1.2, 5.75), P(E + 1.2, 6.5), P(-E - 1.2, 6.5)], col: 'rgb(170,140,44)', nx: fx, ny: fy});
      for (let a = -E; a < E; a += 3) polys.push({pts: [P(a, 5.75), P(a + 1.4, 5.75), P(a + 1.4, 6.5), P(a, 6.5)].map(q => [q[0] + fx * 0.02, q[1] + fy * 0.02, q[2]]), col: 'rgb(20,20,20)', nx: fx, ny: fy});
      const c = 0.32, wd = 6 * 6 * c;
      const P2 = (a, z) => { const q = P(a, z); return [q[0] + fx * 0.04, q[1] + fy * 0.04, z]; };
      lettering(P2, 'TUNNEL', -wd / 2, 8.6, c, 'rgb(255,181,46)', polys, fx, fy);
      props.push({x: cx, y: cy, polys, boxes: [[{x: cx, y: cy, hx: T.dx, hy: T.dy}, -0.2, 0.2, -T.a.hw - 1.4, -T.a.hw - 1.0, 0, 6, 'rgb(170,140,44)', 'rgb(170,140,44)', 'rgb(170,140,44)'], [{x: cx, y: cy, hx: T.dx, hy: T.dy}, -0.2, 0.2, T.a.hw + 1.0, T.a.hw + 1.4, 0, 6, 'rgb(170,140,44)', 'rgb(170,140,44)', 'rgb(170,140,44)']]});
      halos.push({x: cx + fx * 0.5, y: cy + fy * 0.5, z: 7.8, r: 7, c: [255, 170, 60], a: 40, reach: 300});
    }
    for (const [t, w, h] of [[50, 90, 44], [145, 80, 72], [235, 70, 36]]) {
      const x = T.ax + T.dx * t, y = T.ay + T.dy * t, d = 2 * (E + 1.2), v = 26 + rnd() * 12;
      const b = {x, y, hx: T.dx, hy: T.dy, s: 1, w, d, h, z0: slab, reach: 800, r: Math.hypot(w, d) / 2 * 0.85, side: rgbS(v, v, v + 10), top: rgbS(v * 0.6, v * 0.6, v * 0.7 + 4), end: rgbS(v * 0.8, v * 0.8, v * 0.9 + 6), decor: []};
      buildings.push(b); decorate(b, false);
    }
  }
  // The overpasses: a deck on pairs of pillars, in 12 m pieces, with lamps along it. Where one crosses a street it gets
  // a row of work lights underneath.
  for (const v of NIGHT_VIA) {
    const nx = -v.dy, ny = v.dx, W = v.w;
    for (let t = 0, i = 0; t < v.len - 0.5; t += 12, i++) {
      const t1 = Math.min(v.len, t + 12), z0 = v.z0 + (v.z1 - v.z0) * t / v.len, z1 = v.z0 + (v.z1 - v.z0) * t1 / v.len, mx = v.ax + v.dx * (t + t1) / 2, my = v.ay + v.dy * (t + t1) / 2;
      const Q = (a, o, up) => [v.ax + v.dx * a + nx * o, v.ay + v.dy * a + ny * o, (a === t ? z0 : z1) + up];
      const face = (o, u0, u1, col) => ({pts: [Q(t, o, u0), Q(t1, o, u0), Q(t1, o, u1), Q(t, o, u1)], col});
      const polys = [
        {pts: [Q(t, -W, 0), Q(t1, -W, 0), Q(t1, W, 0), Q(t, W, 0)], col: 'rgb(25,25,29)'},
        face(-W, 0, 1.1, 'rgb(52,52,60)'), face(W, 0, 1.1, 'rgb(52,52,60)'),
        {pts: [Q(t, -W, 1.1), Q(t1, -W, 1.1), Q(t1, W, 1.1), Q(t, W, 1.1)], col: 'rgb(30,31,38)'},
        face(-W, 1.1, 2, 'rgb(62,62,68)'), face(W, 1.1, 2, 'rgb(62,62,68)')];
      const over = nightInside(mx, my, -1);
      if (over) { polys.push({pts: [Q(t + 1, -0.4, -0.04), Q(t1 - 1, -0.4, -0.04), Q(t1 - 1, 0.4, -0.04), Q(t + 1, 0.4, -0.04)].map((q, k) => [q[0], q[1], (z0 + z1) / 2 - 0.05]), col: 'rgb(255,214,150)'}); halos.push({x: mx, y: my, z: (z0 + z1) / 2 - 0.3, r: 1.8, c: [255, 196, 120], a: 150, reach: 240}); }
      const boxes = [];
      if (i % 3 === 0) for (const sd of [-1, 1]) { const px = mx + nx * sd * 6.5, py = my + ny * sd * 6.5; if (!nightInside(px, py, -1.2)) boxes.push([{x: px, y: py, hx: v.dx, hy: v.dy}, -0.7, 0.7, -0.7, 0.7, 0, (z0 + z1) / 2 + 0.05, 'rgb(46,46,52)', 'rgb(46,46,52)', 'rgb(36,36,42)']); }
      props.push({x: mx, y: my, polys, boxes});
      if (i % 4 === 0) { const sd = i % 8 === 0 ? 1 : -1; halos.push({x: mx + nx * sd * (W - 0.6), y: my + ny * sd * (W - 0.6), z: (z0 + z1) / 2 + 6.4, r: 1.5, c: [255, 206, 140], a: 180, reach: 399}); const lz = (z0 + z1) / 2 + 6.4, lx = mx + nx * sd * (W - 0.2), ly = my + ny * sd * (W - 0.2); polys.push({pts: [[lx - v.dx * 0.07, ly - v.dy * 0.07, (z0 + z1) / 2 + 1.1], [lx + v.dx * 0.07, ly + v.dy * 0.07, (z0 + z1) / 2 + 1.1], [lx + v.dx * 0.07, ly + v.dy * 0.07, lz], [lx - v.dx * 0.07, ly - v.dy * 0.07, lz]], col: 'rgb(44,46,52)'}); }
    }
  }
  if (NIGHT_WORLD) nightGarages(buildings, decorate);   // (the parking garages the overpasses end in)
  // The front rows along both sides of the road, then taller towers behind, and more filling the big block in the middle
  for (const side of [-1, 1]) {
    for (let u = 0; u < L;) {
      if (isFreewayMap() && rnd() < 0.7) { u += 30 + rnd() * 50; continue; }   // (the freeway's edges are mostly open, a block here and there)
      const w = 16 + rnd() * 30, d = 14 + rnd() * 18, h = 11 + Math.pow(rnd(), 1.7) * 72, hw = nightHw(u), high = nightOneWay(u), b = place(u, side, hw + (high ? 15 : 7.2) + d / 2, w, d, h, 399);
      if (b) decorate(b, !high);
      u += (b ? w + 0.8 : 7);
    }
    for (let u = 8; u < L;) {
      if (isFreewayMap() && rnd() < 0.8) { u += 40 + rnd() * 80; continue; }
      const w = 20 + rnd() * 24, d = 20 + rnd() * 22, b = place(u, side, nightHw(u) + 44 + d / 2 + rnd() * 40, w, d, 26 + Math.pow(rnd(), 1.3) * 110, 800);
      if (b) decorate(b, false);
      u += (b ? w + 12 : 9);
    }
  }
  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
  for (const g of NIGHT_LEGS) { bx0 = Math.min(bx0, g.ax); bx1 = Math.max(bx1, g.ax); by0 = Math.min(by0, g.ay); by1 = Math.max(by1, g.ay); }
  const fx = isFreewayMap() ? [bx0, bx1 - bx0] : [-280, 1300], fy = isFreewayMap() ? [by0, by1 - by0] : [-60, 860];   // (the city's fill box is fixed)
  for (let k = 0; k < (isFreewayMap() ? 1500 : 500) && buildings.length < (isFreewayMap() ? 900 : 460); k++) {
    const w = 22 + rnd() * 26, d = 22 + rnd() * 26, b = blockAt(fx[0] + rnd() * fx[1], fy[0] + rnd() * fy[1], 1, 0, rnd() < 0.5 ? 1 : -1, w, d, 24 + Math.pow(rnd(), 1.4) * 120, 800, true);
    if (b) decorate(b, false);
  }
  // The barriers: a straight line down each side of every leg, meeting the next leg's at the corner (square at a city
  // corner, across the street that carries on, in hazard yellow there). Up on the highway a sheer wall drops to the street.
  const legs = NIGHT_LEGS, nL = legs.length;
  const cross = (g, h, side) => {   // where this leg's barrier line meets the next leg's
    const ea = legEdge(g, g.len) * side, eb = legEdge(h, 0) * side, ax = g.bx - g.dy * ea, ay = g.by + g.dx * ea, bx = h.ax - h.dy * eb, by = h.ay + h.dx * eb, den = g.dx * h.dy - g.dy * h.dx;
    if (Math.abs(den) < 0.05) return [(ax + bx) / 2, (ay + by) / 2];
    const t = ((bx - ax) * h.dy - (by - ay) * h.dx) / den;
    return [ax + g.dx * t, ay + g.dy * t];
  };
  for (let i = 0; i < nL; i++) {
    const g = legs[i], prev = legs[(i - 1 + nL) % nL], next = legs[(i + 1) % nL];
    for (const side of [-1, 1]) {
      const a = cross(prev, g, side), b = cross(g, next, side), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.5) continue;
      const dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len, n = Math.max(1, Math.round(len / 9)), high = g.a.z > 0 || g.b.z > 0, nx = -g.dy * side, ny = g.dx * side;
      for (let k = 0; k < n; k++) {
        const f = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
        if (nightInside(x, y, 0.6)) continue;   // (inside another leg's road: a corner's inner end)
        const hazard = inStub(x - nx, y - ny, 1.5) || inStub(x + nx * 2, y + ny * 2, 1);
        if (hazard && NIGHT_WORLD) continue;   // (in the open world the side streets are open)
        barrier.push({x, y, hx: dx, hy: dy, half: len / n / 2 + 0.05, hazard, dark: nightCover(x, y) === 2});
        if (hazard && k % 2 === 0) blinkers.push({x, y, ph: rnd() * 2});
        if (high) {   // the retaining wall under the barrier, down to the street
          const hl = len / n / 2, wx = x + nx * 0.62, wy = y + ny * 0.62, x0 = wx - dx * hl, y0 = wy - dy * hl, x1 = wx + dx * hl, y1 = wy + dy * hl;
          rwalls.push({x, y, p: [[x0, y0, 0], [x1, y1, 0], [x1, y1, nightElev(x1 - nx, y1 - ny)], [x0, y0, nightElev(x0 - nx, y0 - ny)]]});
        }
      }
    }
  }
  // The street lamps stand behind the barriers, every 36 m, with an arm reaching over the road; none on a
  // corner's arc, and none in the mouth of a side street: it slides along the wall to the nearest clear spot
  for (let u0 = 6, k = 0; u0 < L; u0 += 36, k++) for (const du of [0, 4, -4, 8, -8, 12, -12]) {
    const u = u0 + du, side = k % 2 ? 1 : -1; if (u < 0 || u >= L) continue;
    const q = pointAt(u), hw = nightHw(u);
    let e = hw + 4.4;
    for (const g of legs) { const t = clamp((q.x - g.ax) * g.dx + (q.y - g.ay) * g.dy, 0, g.len); if (Math.hypot(g.ax + g.dx * t - q.x, g.ay + g.dy * t - q.y) < 1) e = legEdge(g, t); }
    const p = roadside(u, side * (e + 0.6));
    if (nightInside(p.x, p.y, 0) || nightCover(p.x, p.y)) break;
    if (inStub(p.x, p.y, 0.6)) continue;
    const reach = Math.min(3.6, hw * 0.55);
    lamps.push({x: p.x, y: p.y, hx: p.dx, hy: p.dy, side, reach, lx: p.x - p.rx * side * reach, ly: p.y - p.ry * side * reach, z: nightElev(p.x - p.rx * side, p.y - p.ry * side) + 9.0});
    break;
  }
  // Flashing amber signals over the closed-off corners
  for (const q of crossings) if (q.back > 0 && q.hw > 7) {
    const sx = q.x - q.dx * q.back - q.dy * (q.hw + 2.6), sy = q.y - q.dy * q.back + q.dx * (q.hw + 2.6);
    if (nightInside(sx, sy, 0)) props.push({x: sx, y: sy, boxes: [[{x: sx, y: sy, hx: q.dx, hy: q.dy}, -0.1, 0.1, -0.1, 0.1, 0, 5.2, 'rgb(36,38,44)', 'rgb(36,38,44)', 'rgb(28,30,36)'], [{x: sx, y: sy, hx: q.dx, hy: q.dy}, -0.2, 0.2, -0.22, 0.22, 4.4, 5.4, 'rgb(24,24,28)', 'rgb(30,30,34)', 'rgb(24,24,28)']], polys: []}), blinkers.push({x: sx - q.dx * 0.3, y: sy - q.dy * 0.3, z: 5, ph: rnd() * 2, big: true});
  }
  // Green signs on gantries over the road: the highway's way on, and the way off
  const gantry = (x, y, dx, dy, hw, words) => {
    const nx = -dy, ny = dx, base = nightElev(x, y), top = base + 6.6, polys = [], cp = {x, y, hx: dx, hy: dy};
    const boxes = [-1, 1].map(s => [{x: x + nx * s * (hw + 1.3), y: y + ny * s * (hw + 1.3), hx: dx, hy: dy}, -0.16, 0.16, -0.16, 0.16, 0, 7.8, 'rgb(62,64,70)', 'rgb(62,64,70)', 'rgb(48,50,56)']);
    boxes.push([cp, -0.14, 0.14, -hw - 1.3, hw + 1.3, 7, 7.3, 'rgb(62,64,70)', 'rgb(62,64,70)', 'rgb(48,50,56)']);
    for (const face of [-1, 1]) {
      // Viewed from either way along the road, with its letters reading left to right
      const rx = nx * -face, ry = ny * -face, P = (a, z) => [x + rx * a + dx * face * 0.18, y + ry * a + dy * face * 0.18, z];
      const add = (a0, a1, z0, z1, col) => polys.push({pts: [P(a0, z0), P(a1, z0), P(a1, z1), P(a0, z1)], col, nx: dx * face, ny: dy * face});
      const c = 0.27, wd = words.length * 6 * c;
      add(-wd / 2 - 0.5, wd / 2 + 0.3, top - 0.55, top + 2.25 - 0.55, 'rgb(14,84,52)');
      [...words].forEach((ch, k) => {
        const g = NIGHT_FONT[ch];
        if (!g) return;
        const a0 = -wd / 2 + k * 6 * c, z1 = top + 1.2;
        for (let row = 0; row < 5; row++) for (let i = 0; i < 5; i++) if (g[row * 5 + i] === '#') polys.push({pts: [[a0 + i * c, z1 - (row + 1) * c], [a0 + (i + 1) * c, z1 - (row + 1) * c], [a0 + (i + 1) * c, z1 - row * c], [a0 + i * c, z1 - row * c]].map(([a, z]) => { const q = P(a, z); return [q[0] + dx * face * 0.04, q[1] + dy * face * 0.04, q[2]]; }), col: 'rgb(226,236,226)', nx: dx * face, ny: dy * face});
      });
    }
    props.push({x, y, boxes, polys, abs: true});
  };
  const R = NIGHT_RT || nightRouteInfo();
  const signAt = (u, words) => { const q = pointAt(((u % L) + L) % L); gantry(q.x, q.y, q.dx, q.dy, nightHw(u), words); };
  if (isFreewayMap()) ['FREEWAY', 'EXIT 24', 'DOWNTOWN', 'AIRPORT', 'EXIT 49', 'HARBOR', 'FREEWAY 9', 'NEXT EXIT'].forEach((w, k) => signAt(400 + k * (L - 600) / 8, w));
  else { signAt(R.ow0 - 120, 'HIGHWAY 9'); signAt(R.ow0 - 30, 'ON RAMP'); signAt((R.ow0 + R.ow1) / 2, 'CITY 9'); signAt(R.ow1 - 240, 'EXIT AHEAD'); signAt(R.ow1 - 90, 'EXIT'); }
  // The ground's light: lamp and neon pools on a 2 m grid
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const g of SEGS) { x0 = Math.min(x0, g.ax); x1 = Math.max(x1, g.ax); y0 = Math.min(y0, g.ay); y1 = Math.max(y1, g.ay); }
  const G = {x0: x0 - 40, y0: y0 - 40, w: Math.ceil((x1 - x0 + 80) / 2), h: Math.ceil((y1 - y0 + 80) / 2)};
  G.d = new Float32Array(G.w * G.h * 3);
  const pool = (x, y, r, cr, cg, cb) => {
    const i0 = Math.max(0, Math.floor((x - r - G.x0) / 2)), i1 = Math.min(G.w - 1, Math.ceil((x + r - G.x0) / 2)), j0 = Math.max(0, Math.floor((y - r - G.y0) / 2)), j1 = Math.min(G.h - 1, Math.ceil((y + r - G.y0) / 2));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const q = 1 - Math.hypot(G.x0 + i * 2 - x, G.y0 + j * 2 - y) / r;
      if (q <= 0) continue;
      const f = q * q, o = (j * G.w + i) * 3;
      G.d[o] += cr * f; G.d[o + 1] += cg * f; G.d[o + 2] += cb * f;
    }
  };
  for (const l of lamps) pool(l.lx, l.ly, 17, 1.05, 0.74, 0.42);
  for (const s of signs) pool(s.x, s.y, 7 + s.r, s.col[0] / 255 * 0.7, s.col[1] / 255 * 0.7, s.col[2] / 255 * 0.7);
  NIGHT = {buildings, lamps, signs, barrier, G, stubs, crossings, blinkers, rwalls, props, halos};
  if (NIGHT_WORLD) nightDaylight(NIGHT);   // its daytime colors (185)
  return NIGHT;
}
// The light on the ground at a point, bilinear on the grid, into NL
const NL = [0, 0, 0];
function nightLight(x, y) {
  const G = nightData().G, fx = (x - G.x0) / 2, fy = (y - G.y0) / 2, i = Math.floor(fx), j = Math.floor(fy);
  if (i < 0 || j < 0 || i >= G.w - 1 || j >= G.h - 1) { NL[0] = NL[1] = NL[2] = 0; return NL; }
  const a = fx - i, b = fy - j, o = (j * G.w + i) * 3, d = G.d, W = G.w * 3;
  for (let c = 0; c < 3; c++) NL[c] = (d[o + c] * (1 - a) + d[o + 3 + c] * a) * (1 - b) + (d[o + W + c] * (1 - a) + d[o + W + 3 + c] * a) * b;
  return NL;
}
const NIGHT_PAL = {1: [31, 32, 40], 2: [50, 50, 58], 3: [120, 118, 110], 0: [50, 50, 58]};
// The ground's color at night: dim under the sky, bright under the lamps, and the road has a damp shine in the pools
function nightGround(x, y, sf) {
  const b = NIGHT_PAL[sf] || NIGHT_PAL[2], cover = nightCover(x, y);
  if (cover === 2) {   // the tunnel: nearly black between its dim sodium lights, and none of the street's light gets in
    const T = NIGHT_TUN, t = (x - T.ax) * T.dx + (y - T.ay) * T.dy, f = Math.pow(Math.max(0, 1 - Math.abs(((t % 20) + 20) % 20 - 5) / 7), 2), o = Math.abs((x - T.ax) * -T.dy + (y - T.ay) * T.dx), g = Math.max(0, 1 - Math.abs(o - 3.75) / 7);
    const k = 0.2 + 1.1 * f * g, sh = sf === 1 ? 14 * f * g : 0;
    return [b[0] * k * 1.1 + sh, b[1] * k * 0.92 + sh * 0.68, b[2] * k * 0.65 + sh * 0.36];
  }
  const shade = cover === 1 ? 0.45 : 1, l = nightLight(x, y), s = (sf === 1 ? 20 : 4);
  return [Math.min(255, (b[0] * (0.62 + l[0] * 1.5) + l[0] * s) * shade), Math.min(255, (b[1] * (0.62 + l[1] * 1.5) + l[1] * s) * shade), Math.min(255, (b[2] * (0.72 + l[2] * 1.5) + l[2] * s) * shade)];
}
// A part's color on a car at night, darkened (level 0-4: how much lamp light the car is standing in), a cool cast in the dark
const NIGHT_TINTS = new Map();
function nightTint(col, lvl) {
  const key = col + lvl;
  let v = NIGHT_TINTS.get(key);
  if (!v) {
    const c = glsCol(col), k = 0.34 + lvl * 0.13, warm = lvl * 0.012;
    v = rgbS(c[0] * (k + warm), c[1] * k, c[2] * (k + 0.05 - warm));
    NIGHT_TINTS.set(key, v);
  }
  return v;
}
function nightCarLevel(x, y) {
  const cover = nightCover(x, y);
  if (cover === 2) { const T = NIGHT_TUN, t = (x - T.ax) * T.dx + (y - T.ay) * T.dy, f = Math.max(0, 1 - Math.abs(((t % 20) + 20) % 20 - 5) / 7); return f > 0.55 ? 0 : -1; }
  const l = nightLight(x, y), lvl = Math.min(4, Math.floor((l[0] + l[1] + l[2]) * 1.6));
  return cover === 1 ? Math.max(-1, lvl - 2) : lvl;
}
// Soft round lights, made once per color and added onto the picture
const GLOW_SPRITES = new Map();
function glowSprite(r, g, b) {
  const key = r + ',' + g + ',' + b;
  let c = GLOW_SPRITES.get(key);
  if (!c) {
    c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${Math.min(255, r + 120)},${Math.min(255, g + 120)},${Math.min(255, b + 120)},1)`); gr.addColorStop(0.18, `rgba(${r},${g},${b},0.75)`); gr.addColorStop(0.5, `rgba(${r},${g},${b},0.16)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    GLOW_SPRITES.set(key, c);
  }
  return c;
}
function drawGlow(x, y, z, rad, r, g, b, alpha = 1) {
  if (GLC.rec) return glcHalo(x, y, elev(x, y) + z, rad, r, g, b, alpha);
  const p = proj(x, y, z);
  if (!p) return;
  const R = Math.max(1.5, rad * F / p[2]);
  ctx.globalAlpha = alpha; ctx.drawImage(glowSprite(r, g, b), p[0] - R, p[1] - R, R * 2, R * 2); ctx.globalAlpha = 1;
}
// Where a model's lamps are, from its parts list (cached per car): the headlamps (hl, hlt, pl parts at the front) and
// tail lamps (tl parts at the back), each at its own spot, with the old nose / tail / spread figures as a fallback
const LAMP_SPOTS = new Map();
function lampSpots(b) {
  let s = LAMP_SPOTS.get(b);
  if (s) return s;
  const C = CARS[b], sh = C.shape || C.sideShape || C.cab3d;
  if (C.noLights) { LAMP_SPOTS.set(b, s = {fr: 1, re: -1, v: 0, z: 0.9, fronts: [], rears: [], hv: 0.3}); return s; }   // (a race bike has none)
  let parts = sh && sh.parts ? sh.parts : [];
  if (b === 'celica') parts = parts.concat(CEL_POP_BOXES);   // (its lamps are in the raised pop-ups)
  let fr = 2.1, re = -2.1, wide = 0.85, z = 0.72;
  if (parts.length) {
    fr = Math.max(...parts.map(q => q[2])); re = Math.min(...parts.map(q => q[1]));
    const vs = parts.map(q => Math.max(Math.abs(q[3]), Math.abs(q[4]))).filter(Number.isFinite);
    if (vs.length && Math.max(...vs) > 0.3) wide = Math.max(...vs);
    const hl = parts.find(q => q[0] === 'pl') || parts.find(q => q[0] === 'hl' || q[0] === 'hlt');
    if (hl) z = (hl[5] + hl[6]) / 2;
  }
  const trike = sh && (sh.trike || sh.bike), v = trike ? 0.01 : wide * 0.72;
  // Each lamp: its front (or back) face, the middle of its width and height; a lamp across the whole car counts as two
  const spots = (kinds, front) => {
    const out = [];
    for (const q of parts) {
      if (!kinds.includes(q[0]) || (front ? q[2] <= 0.3 : q[1] >= -0.3)) continue;
      const u = front ? q[2] + 0.01 : q[1] - 0.01, zz = (q[5] + q[6]) / 2;
      const vv = q[3] < 0 && q[4] > 0 && !trike ? [q[3] * 0.8, q[4] * 0.8] : [(q[3] + q[4]) / 2];
      for (const w of vv) if (!out.some(o => Math.abs(o.v - w) < 0.18 && Math.abs(o.z - zz) < 0.2)) out.push({u, v: w, z: zz});
    }
    return out.slice(0, 4);
  };
  let fronts = spots(['pl'], true);
  if (!fronts.length) fronts = spots(['hl', 'hlt'], true);
  if (!fronts.length) fronts = (trike ? [0] : [-v, v]).map(w => ({u: fr, v: w, z}));
  let rears = spots(['tl'], false);
  if (!rears.length) rears = (trike ? [0] : [-v, v]).map(w => ({u: re, v: w, z}));
  const hv = Math.max(0.3, ...fronts.map(f => Math.abs(f.v)));
  s = {fr, re, v, z, fronts, rears, hv};
  LAMP_SPOTS.set(b, s);
  return s;
}
// The lamps of the car being drawn (posed in S): headlights toward you, tail lights from behind, brightening under braking.
// In Midnight City they are drawn in the world (depth tested on WebGL); elsewhere (post) they are queued and painted after
// the time of day's grade, which would otherwise dim them like everything else, with their size and strength set by how
// dark it is (small and soft by day).
const LAMP_Q = [], NIGHT_LAMPS = [];
function drawCarLights(b, post) {
  const s = lampSpots(b), c = Math.cos(S.h), sn = Math.sin(S.h), o = NIGHT_CAR || {}, dx = CAMX - S.x, dy = CAMY - S.y, d = Math.hypot(dx, dy) || 1, cs = (dx * c + dy * sn) / d;
  const chip = hlgInit(); post = post || chip;   // (chip: every lamp goes in the queue, which hides it behind what stands in front, 181)
  if (post && !DRAW_PLAYER && hiddenByTerrain(S.x, S.y)) return;
  const R = RIGID, cdz = (COSM_DRAW && COSM_DRAW.rideDz) || 0;   // (cdz: a cosmetic ride height moves the lamps with the body)
  const at = (L) => { if (!R) return [S.x + c * L.u - sn * L.v, S.y + sn * L.u + c * L.v, L.z + cdz]; const q = rigidPt(R, L.u, L.v, L.z + cdz); return [q[0], q[1], q[2] - elev(q[0], q[1])]; };
  const front = DRAW_PLAYER ? ownLightsLit() : otherLit(b === 'celica'), fl = DRAW_PLAYER ? flashOwn() : o.flash;   // (others' lamps from the evening; a Celica's only while its pop-ups are up)
  const tails = DRAW_PLAYER ? !!S.lightsOn : othersLit(), dark = fl ? 1 : isDark() ? 1 : isDusk() ? 0.6 : 0.3, face = Math.max(0, cs);
  const inCity = LOC && LOC.kind === 'night' && nightDark() > 0.02;   // (the open world's Midnight City after dark: with its other lights, hidden by whatever stands in front)
  const glow = (q, rad, r, g, bl, a, flare) => {
    if (inCity && !chip) { NIGHT_LAMPS.push(q[0], q[1], q[2] + elev(q[0], q[1]), rad, r, g, bl, a); return; }
    if (post || flare) LAMP_Q.push({x: q[0] + GOX, y: q[1] + GOY, z: q[2], rad: post ? rad : 0, r, g, b: bl, a, flare: flare || 0});
    if (!post) drawGlow(q[0], q[1], q[2], rad, r, g, bl, a);
  };
  const prev = ctx.globalCompositeOperation; if (!post) ctx.globalCompositeOperation = 'lighter';
  if (cs > -0.15 && front) for (const L of s.fronts) {
    if (DENT_ON && DENT_ON.lampF[s.fronts.indexOf(L)]) continue;   // (smashed)
    const q = at(L);
    glow(q, (0.22 + 1.05 * face) * (0.45 + 0.55 * dark), 255, 238, 200, (0.35 + 0.65 * face) * (0.4 + 0.6 * dark), face > 0.35 && dark > 0.5 ? face * dark : 0);
  }
  // (extra lamps on the nose, the roof or a pickup's bar: smaller than a headlamp and a little whiter)
  const AX = COSM_DRAW && COSM_DRAW.auxBeams; if (AX && cs > -0.15 && front) for (const B of AX) for (const L of B.at) {
    if (auxDead(L, DENT_ON)) continue;
    glow(at(L), (0.12 + 0.62 * face) * (0.45 + 0.55 * dark) * B.glow, 255, 246, 224, (0.35 + 0.6 * face) * (0.4 + 0.6 * dark), 0);
  }
  if (cs < 0.15 && (tails || o.brake)) for (const L of s.rears) {
    if (DENT_ON && DENT_ON.lampR[s.rears.indexOf(L)]) continue;
    const q = at(L), br = o.brake ? 1 : 0;
    glow(q, (tails ? 0.42 : 0) * (0.5 + 0.5 * dark) + br * 0.55, 255, 40, 30, Math.min(1, (tails ? 0.75 * (0.4 + 0.6 * dark) : 0) + br * 0.6));
  }
  if (o.blink && Math.floor(performance.now() / 330) % 2) for (const L of cs > 0 ? s.fronts : s.rears) if (Math.sign(L.v) === o.blink) { const q = at({u: L.u, v: L.v * 1.08, z: L.z}); glow(q, 0.6, 255, 170, 30, 1); }
  ctx.globalCompositeOperation = prev;
}
// Glow sprites for lamps: a white-hot core in the lamp's color, and a long thin flare for a headlight looking at you
const LAMP_SPRITES = new Map();
function lampSprite(r, g, b) {
  const key = r + ',' + g + ',' + b;
  let c = LAMP_SPRITES.get(key);
  if (!c) {
    c = document.createElement('canvas'); c.width = c.height = 96;
    const x = c.getContext('2d'), gr = x.createRadialGradient(48, 48, 0, 48, 48, 48);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.07, `rgba(${Math.min(255, r + 60)},${Math.min(255, g + 60)},${Math.min(255, b + 60)},0.95)`);
    gr.addColorStop(0.2, `rgba(${r},${g},${b},0.5)`); gr.addColorStop(0.45, `rgba(${r},${g},${b},0.14)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 96, 96);
    LAMP_SPRITES.set(key, c);
  }
  return c;
}
let FLARE_SPRITE = null;
function flareSprite() {
  if (FLARE_SPRITE) return FLARE_SPRITE;
  const c = document.createElement('canvas'); c.width = 256; c.height = 16;
  const x = c.getContext('2d'); x.scale(16, 1);
  const gr = x.createRadialGradient(8, 8, 0, 8, 8, 8);
  gr.addColorStop(0, 'rgba(255,250,235,0.9)'); gr.addColorStop(0.25, 'rgba(220,230,255,0.35)'); gr.addColorStop(1, 'rgba(200,215,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 16, 16);
  return (FLARE_SPRITE = c);
}
// Paint the queued lamps (after the grade, so they keep their own brightness)
function drawLampQueue() {
  if (hlgLamps()) { LAMP_Q.length = 0; return; }   // (on the graphics chip, hidden by what stands in front: 181-headlights. The rest is the Classic renderer's)
  if (!LAMP_Q.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const L of LAMP_Q) {
    const p = proj(L.x, L.y, L.z);
    if (!p || p[2] > 400) continue;
    if (L.rad) { const R = Math.max(1.5, L.rad * F / p[2]); ctx.globalAlpha = Math.min(1, L.a); ctx.drawImage(lampSprite(L.r, L.g, L.b), p[0] - R, p[1] - R, R * 2, R * 2); }
    if (L.flare) { const R = Math.max(4, 2.6 * F / p[2]); ctx.globalAlpha = 0.55 * L.flare; ctx.drawImage(flareSprite(), p[0] - R * 2, p[1] - R * 0.09, R * 4, R * 0.18); }
  }
  ctx.globalAlpha = 1; ctx.restore();
  LAMP_Q.length = 0;
}
// Headlight beams on the ground: a pool of light from the two lamps, brightest a few meters ahead, spreading wider and
// fading by about 50 m, reaching a little further on the right (the curb side of a low beam). It is painted in thin
// slices along its length, each with a soft profile across, so it has no steps. On the ground (before anything stands on
// it) it brightens what is there by color dodge, so pale paint lights up more than dark asphalt, the way light really
// falls on things; on Midnight City a faint warm fill is added. After the night grade (post) a faint warm fill again,
// since the moonlight's blue would otherwise tint the whole pool.
function drawBeam(x, y, h, front, hv, power, post, X) {   // (X: an extra lamp's, as in hlgBeam)
  if (hlgInit()) return hlgBeam(x, y, h, front, hv, power, post, X);   // (smooth, on the graphics chip: 181-headlights)
  const c = Math.cos(h), s = Math.sin(h), rx = -s, ry = c, N = LOWG() ? 16 : X ? 20 : 30, far = 58, kd = X ? X.d : 1, kw = X ? X.w : 1, dip = X ? 0 : 1; if (X) hv /= kw;
  const pts = [];
  for (let k = 0; k <= N; k++) {
    const d = 0.6 + far * (k / N) ** 1.5, w = hv + 0.6 + 9.5 * (1 - Math.exp(-d / 13)), wl = w * (1 - 0.3 * dip * smooth01(20, 45, d));
    const bx = x + c * (front + d * kd), by = y + s * (front + d * kd);
    const L = proj(bx - rx * wl * kw, by - ry * wl * kw, 0.02), Rr = proj(bx + rx * w * kw, by + ry * w * kw, 0.02);
    const I = smooth01(0, 4, d) / (1 + (d / 24) ** 2) * (1 - smooth01(38, far, d)), lk = 1 - 0.55 * dip * smooth01(24, 48, d);
    pts.push(L && Rr ? {L, R: Rr, I, lk} : null);
  }
  const night = isNightMap();
  ctx.save();
  const pass = (op, col, k) => {
    ctx.globalCompositeOperation = op;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (!a || !b) continue;
      const I = (a.I + b.I) / 2 * power * k, lk = (a.lk + b.lk) / 2;
      if (I < 0.004) continue;
      const mL = [(a.L[0] + b.L[0]) / 2, (a.L[1] + b.L[1]) / 2], mR = [(a.R[0] + b.R[0]) / 2, (a.R[1] + b.R[1]) / 2];
      const g = ctx.createLinearGradient(mL[0], mL[1], mR[0], mR[1]), A = v => `rgba(${col},${Math.min(1, v).toFixed(3)})`;
      g.addColorStop(0, A(0)); g.addColorStop(0.12, A(0.35 * I * lk)); g.addColorStop(0.3, A(0.85 * I * lk)); g.addColorStop(0.42, A(I * lk)); g.addColorStop(0.5, A(0.95 * I)); g.addColorStop(0.6, A(I)); g.addColorStop(0.78, A(0.8 * I)); g.addColorStop(0.9, A(0.38 * I)); g.addColorStop(1, A(0));
      polyFill([a.L, a.R, b.R, b.L], g);
    }
  };
  if (post) pass('lighter', '255,226,180', 0.07);
  else { pass('color-dodge', night ? '215,198,150' : '212,196,140', 1.15); if (night) pass('lighter', '255,230,186', 0.08); }
  ctx.restore();
}
// Every lit car's beams, once it is dark: yours (if switched on), Midnight City's traffic and the racers near the camera
function drawHeadBeams(post) {
  if (SHOWCASE || !isDark() || (post && isNightMap())) return;
  const tun = isNightMap() && nightCover(S.x, S.y);
  // (your own beams: thrown from the lamps still working, half as bright with one side smashed, none with both)
  const D = playerDentState(), out = D ? D.lampF.filter(Boolean).length / D.lampF.length : 0;
  if (ownLightsLit() && out < 1) { const L = lampSpots(CFG.body); drawBeam(S.x, S.y, S.h, L.fr, L.hv, (tun ? 1.35 : rwFloodlit() ? 0.3 : 1) * (1 - 0.6 * out), post); }
  if (ownLightsLit() && CFG.auxBeams) { const fr = lampSpots(CFG.body).fr; for (const B of CFG.auxBeams) { const on = B.at.filter(L => !auxDead(L, D)).length / B.at.length; if (on) drawBeam(S.x, S.y, S.h, fr, B.hv, B.p * on * (rwFloodlit() ? 0.3 : 1), post, B); } }   // (extra lamps, 405-cosmetics.js)
  const ntr = () => { for (const t of S.ntr || []) if (!t.wreck && t.d < 90 && t.x !== undefined) drawBeam(t.x, t.y, t.h, 2, 0.7, 0.7, post); };
  if (NIGHT_WORLD) { const R = S.ntr && nightRegion(); if (R) withRegion(R, ntr); } else ntr();   // (in the open world they are in the city's own frame)
  slampPools(post);   // (the open world's street lamps, 366)
  if (STUDIO) studioBeams(post);   // (photo mode's other cars)
  if (EVT !== null && RX && RX.ais) for (const ai of RX.ais) { const p = aiPose(ai); if (Math.hypot(p.x - CAMX, p.y - CAMY) < 90) drawBeam(p.x, p.y, p.h, 2, 0.7, 0.75, post); }
  // the open world's traffic, on the county roads and in the towns (365), the nearest few
  if (MAP_KIND === 'world' && typeof WL !== 'undefined') {
    let n = 0;
    for (const L of [WL.cars, TL.cars]) for (const t of L) {
      if (n >= (LOWG() ? 3 : 6) || t.li < 0 || t.wreck || t.x === undefined) continue;
      if (Math.abs(t.x - CAMX) > 90 || Math.abs(t.y - CAMY) > 90 || Math.hypot(t.x - CAMX, t.y - CAMY) > 90) continue;
      drawBeam(t.x, t.y, t.h, 2, 0.7, 0.7, post); n++;
    }
  }
  hlgBeams(post);
}
// Light thrown on the road: reflections of lamps and neon on the damp road, every car's headlight beams, racers' underglow
function drawNightGround() {
  const D = nightData(), c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), wetK = 1 + 0.5 * (S.rain || 0), far = LOWG() ? 70 : 130;
  const wd = NIGHT_WORLD, colY = wd ? 'rgb(222,176,58)' : 'rgb(150,118,40)', colW = wd ? 'rgb(226,224,216)' : 'rgb(112,112,118)', colX = wd ? 'rgb(228,226,220)' : 'rgb(118,118,122)';   // (paint in daylight)
  // The lanes, painted crisply near the camera: a double yellow line down the middle, white dashes between the lanes each way
  const reach = LOWG() ? 70 : 150, u0 = Math.floor(nearestArc(CAMX, CAMY) / 3) * 3, L = ROUTE_LEN, pt = (u, o) => { const q = roadside(((u % L) + L) % L, o); return camSp(q.x, q.y, 0.01); };
  for (let u = u0 - reach; u < u0 + reach; u += 3) {
    const q = roadside(((u % L) + L) % L, 0);
    if ((q.x - CAMX) * c + (q.y - CAMY) * s < -6) continue;
    const oneWay = nightOneWay(u), hw = nightHw(u);
    if (!oneWay) for (const o of [-0.2, 0.2]) clipFill([pt(u, o - 0.06), pt(u, o + 0.06), pt(u + 3.1, o + 0.06), pt(u + 3.1, o - 0.06)], colY);
    else if (hw > 6 && (((u % 12) + 12) % 12) === 0) clipFill([pt(u, -0.07), pt(u, 0.07), pt(u + 4, 0.07), pt(u + 4, -0.07)], colW);
    if ((((u % 12) + 12) % 12) === 0 && hw > 6) for (const o of [-3.75, 3.75]) clipFill([pt(u, o - 0.07), pt(u, o + 0.07), pt(u + 4, o + 0.07), pt(u + 4, o - 0.07)], colW);
  }
  // Crosswalks where the streets meet
  for (const q of D.crossings) {
    const mx = q.x - q.dx * q.back, my = q.y - q.dy * q.back;
    if (Math.hypot(mx - CAMX, my - CAMY) > 110 || (mx - CAMX) * c + (my - CAMY) * s < -8) continue;
    const rx = -q.dy, ry = q.dx, Z = (al, o) => camSp(mx + q.dx * al + rx * o, my + q.dy * al + ry * o, 0.015);
    for (let o = -q.hw + 0.6; o < q.hw - 0.8; o += 1.9) clipFill([Z(-1.5, o), Z(-1.5, o + 0.9), Z(1.5, o + 0.9), Z(1.5, o)], colX);
  }
  const inTunnel = nightCover(CAMX, CAMY) === 2, lit = wd ? nightDark() : 1;
  if (lit <= 0) return;   // (by day no light is thrown on the road)
  // (Classic can't clip a roof right over the camera: paint out the sky in the tunnel)
  if (inTunnel && SETTINGS.renderer === 'classic') { ctx.fillStyle = '#08080a'; ctx.fillRect(-VIEW_PAD, -VIEW_PAD, VW + 2 * VIEW_PAD, HOR + VIEW_PAD); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const streak = (x, y, h, rad, r, g, b, alpha) => {
    const dx = x - CAMX, dy = y - CAMY, f = dx * c + dy * s;
    if (f < 4 || f > far) return;
    const p = proj(x, y, 0);
    if (!p) return;
    const k = F / p[2], w = rad * k, len = CAMP ? h * 1.5 * k : Math.min(VH - p[1] + 8, h * 1.5 * k);
    if (p[0] < -w || p[0] > VW + w || len < 2) return;
    ctx.globalAlpha = Math.min(1, alpha * wetK * lit * Math.min(1, (far - f) / 30));
    if (!CAMP) { ctx.drawImage(glowSprite(r, g, b), p[0] - w, p[1] - len * 0.1, w * 2, len); return; }
    // (tilted, straight down is toward the point under your feet, not down the screen)
    const e = camPt(f, dy * c - dx * s, elev(x, y) - h * 1.5 - CAMZ, 0.5); if (!e) return;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.atan2(e[1] - p[1], e[0] - p[0]) - Math.PI / 2);
    const ln = Math.min(Math.hypot(e[0] - p[0], e[1] - p[1]), VH * 1.5); ctx.drawImage(glowSprite(r, g, b), -w, -ln * 0.1, w * 2, ln); ctx.restore();
  };
  if (inTunnel) { for (const h of D.halos) if (h.reach === 170) streak(h.x, h.y, 6, 1.1, 255, 170, 90, 0.3); }
  else {
    for (const l of D.lamps) streak(l.lx, l.ly, 9, 1.4, 255, 196, 120, 0.4);
    for (const q of D.signs) streak(q.x, q.y, 6, 2.6, q.col[0], q.col[1], q.col[2], 0.34);
  }
  ctx.globalAlpha = 1;
  if (!SHOWCASE && !wd) {
    if (EVT !== null && RX) for (const ai of RX.ais) {
      const p = aiPose(ai), d = Math.hypot(p.x - CAMX, p.y - CAMY);
      if (d > 140) continue;
      // The racers' underglow: a pool of color under the car
      const cc = Math.cos(p.h), sn = Math.sin(p.h), ring = k => Array.from({length: 12}, (_, i) => { const a = i / 12 * Math.PI * 2, u = Math.cos(a) * 3.1 * k, v = Math.sin(a) * 1.75 * k; return camSp(p.x + cc * u - sn * v, p.y + sn * u + cc * v, 0.03); });
      const [r, g, b] = ai.glow || [47, 230, 255];
      clipFill(ring(1.25), `rgba(${r},${g},${b},0.16)`); clipFill(ring(0.9), `rgba(${r},${g},${b},0.34)`);
    }
  }
  ctx.restore();
}
// The Classic renderer's night scenery, and the traffic on either renderer
function addNightItems(items, dist, glS) {
  const low = LOWG(), cf = Math.cos(CAMYAW), sf = Math.sin(CAMYAW), front = (x, y, m) => (x - CAMX) * cf + (y - CAMY) * sf > -m;
  for (const t of S.ntr || []) {
    if (t.x === undefined) continue;
    t.d = dist(t.x, t.y);
    if (t.d > (low ? 130 : 240) || !front(t.x, t.y, 8)) continue;
    glcItem(items, t.d, t.x, t.y, () => { NIGHT_CAR = {brake: t.v < t.vPrev - 0.01 || t.v < 2, blink: t.blinkT > 0 ? t.blink : 0, on: EVT === null ? wetLamps(t) : undefined}; DENT_CAR = t; drawOther(t.body, t.x, t.y, t.h, t.paint); NIGHT_CAR = null; });
  }
  if (NIGHT_WORLD && !SHOWCASE) nightViaCars(items, dist);   // (the cars up on the overpasses, by day too)
  if (glS) return;
  const D = nightData(), dk = NIGHT_WORLD ? nightDark() : 1, wk = NIGHT_WORLD ? -0.55 * dk : 0, lampsOn = dk > 0.05;   // (in the open world: walls sink into the dark as the windows come on, since Classic can't light them after the grade)
  for (const b of D.buildings) {
    if (!front(b.x, b.y, b.r + 4)) continue;
    const d = dist(b.x, b.y);
    if (d > 260) continue;
    items.push({d, fn: () => {
      queued(() => drawBox({x: b.x, y: b.y, hx: b.hx, hy: b.hy}, -b.w / 2, b.w / 2, -b.d / 2, b.d / 2, b.z0 || 0, b.h, wk ? ckT(b.side, wk) : b.side, wk ? ckT(b.top, wk) : b.top, wk ? ckT(b.end, wk) : b.end, null));
      if (d > 70) return;   // (windows and signs only close by: painting them all took half a second a frame)
      for (const q of b.decor) if ((CAMX - q.pts[0][0]) * q.nx + (CAMY - q.pts[0][1]) * q.ny > 0 && (!q.fine || q.band || d < 30)) polyFill(q.pts.map(p => proj(p[0], p[1], p[2])), NIGHT_WORLD && lampsOn ? (q.em && dk > 0.4 ? q.em : ckT(q.col, wk)) : q.col);
    }});
  }
  for (const q of D.barrier) {
    const d = dist(q.x, q.y);
    if (d < 90 && front(q.x, q.y, 6)) items.push({d, fn: () => nightBarrier(q)});
  }
  for (const l of D.lamps) {
    const d = dist(l.x, l.y);
    if (d < 190 && front(l.x, l.y, 6)) items.push({d, fn: () => { nightLamp(l, drawBox); if (!lampsOn) return; const p = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; drawGlow(l.lx, l.ly, 9.0 + l.z - 9 - elev(l.lx, l.ly), 2.4, 255, 206, 140); ctx.globalCompositeOperation = p; }});
  }
  for (const w of D.rwalls) {
    const d = dist(w.x, w.y);
    if (d < 200 && front(w.x, w.y, 8)) items.push({d: d + 2, fn: () => polyFill(w.p.map(p => projZ(p[0], p[1], p[2])), NIGHT_WORLD ? 'rgb(158,154,146)' : 'rgb(44,44,52)')});
  }
  for (const g of D.props) {
    const d = dist(g.x, g.y);
    if (d < 240 && front(g.x, g.y, 8)) items.push({d, fn: () => { for (const b of g.boxes) drawBox(...b, null); for (const q of g.polys) if (q.nx === undefined || (CAMX - q.pts[0][0]) * q.nx + (CAMY - q.pts[0][1]) * q.ny > 0) polyFill(q.pts.map(p => projZ(p[0], p[1], p[2])), q.col); }});
  }
  const lit = (x, y, z, r, c, a) => { const p = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; drawGlow(x, y, z - elev(x, y), r, c[0], c[1], c[2], a / 255); ctx.globalCompositeOperation = p; };
  if (!lampsOn) return;
  for (const h of D.halos) { const d = dist(h.x, h.y); if (d < Math.min(240, h.reach) && front(h.x, h.y, 4)) items.push({d: d - 0.5, fn: () => lit(h.x, h.y, h.z, h.r * 1.4, h.c, h.a)}); }
  nightViaLights((x, y, z, c) => { const d = dist(x, y); if (d < 300 && front(x, y, 4)) items.push({d: d - 0.5, fn: () => lit(x, y, z, 0.8, c, 255)}); });
  const flash = Math.floor(performance.now() / 500);
  for (const b of D.blinkers) if (dist(b.x, b.y) < 160 && front(b.x, b.y, 6) && (flash + Math.floor(b.ph)) % 2) items.push({d: dist(b.x, b.y) - 0.5, fn: () => { const p = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; drawGlow(b.x, b.y, b.z || 1.25, b.big ? 1.4 : 0.8, 255, 170, 30); ctx.globalCompositeOperation = p; }});
}
function nightBarrier(q, box = drawBox) {
  const cp = {x: q.x, y: q.y, hx: q.hx, hy: q.hy};
  if (NIGHT_WORLD) return box(cp, -q.half, q.half, -0.28, 0.28, 0, 1.05, q.dark ? 'rgb(74,72,68)' : 'rgb(176,172,164)', q.dark ? 'rgb(84,82,78)' : 'rgb(196,192,184)', q.dark ? 'rgb(60,58,55)' : 'rgb(150,146,138)', null);   // (concrete in daylight)
  box(cp, -q.half, q.half, -0.28, 0.28, 0, 1.05, q.dark ? 'rgb(26,26,27)' : q.hazard ? 'rgb(150,124,40)' : 'rgb(60,60,66)', q.dark ? 'rgb(33,33,34)' : q.hazard ? 'rgb(180,150,50)' : 'rgb(78,78,84)', q.dark ? 'rgb(20,20,21)' : 'rgb(44,44,50)', null);
}
function nightLamp(l, box = drawBox) {
  const cp = {x: l.x, y: l.y, hx: l.hx, hy: l.hy}, s = l.side, dz = l.z - 9 - elev(l.x, l.y), m = -s * l.reach, side = NIGHT_WORLD ? 'rgb(128,132,138)' : 'rgb(40,42,50)', end = NIGHT_WORLD ? 'rgb(108,112,118)' : 'rgb(30,32,40)', lens = NIGHT_WORLD ? 'rgb(226,222,206)' : 'rgb(255,226,170)';   // (the arm reaches back over the road; up on the highway the pole stands on the wall)
  box(cp, -0.1, 0.1, -0.1, 0.1, 0, 9.3 + dz, side, side, end, null);
  box(cp, -0.06, 0.06, Math.min(0, m * 1.08), Math.max(0, m * 1.08), 9.2 + dz, 9.32 + dz, side, side, end, null);
  box(cp, -0.3, 0.3, m - 0.2, m + 0.2, 9.02 + dz, 9.2 + dz, lens, side, lens, null);
}
// The cars up on the overpasses, seen as their lamps above the parapets: white coming toward you, red going away
function nightViaLights(cb) {
  const now = performance.now() / 1000;
  for (const v of NIGHT_VIA) for (const dir of [-1, 1]) for (let i = 0; i < 14; i++) {
    const t = (((now * 24 * dir + i * v.len / 14 + (dir > 0 ? 40 : 0)) % v.len) + v.len) % v.len, nx = -v.dy, ny = v.dx, o = dir * (2 + (i % 2) * 3.5);
    const x = v.ax + v.dx * t + nx * o, y = v.ay + v.dy * t + ny * o, z = v.z0 + (v.z1 - v.z0) * t / v.len + 2.0;
    const away = (x - CAMX) * v.dx * dir + (y - CAMY) * v.dy * dir > 0, col = away ? [255, 50, 40] : [255, 240, 205];
    for (const sd of [-0.65, 0.65]) cb(x + nx * sd, y + ny * sd, z, col);
  }
}
/* The traffic: dumb cars cruising both ways round the loop, keeping right. They do not look at anything but the bumper
   right in front of them: they change lanes when they feel like it (with a late blinker, none, or the wrong one), crawl
   for no reason, stop dead, speed up, wobble in their lane, and now and then wander over the center line. You and the
   racers have to get round them. Hit one and it spins off, and you lose the speed you shared with it. */
const NIGHT_TRAFFIC_CARS = ['metro90', 'caprice85', 'explorer91', 'explorer98', 'aviator04', 'odyssey10', 'lesabre98', 'crv97', 'crv03', 'rabbit83', 'forester11', 'beetle99', 'grandam93', 'grandam87', 'pickup', 'ram', 'justy90']
  .concat(carDefsWith('traffic'));   // (+ defineCar's traffic: true)
const NIGHT_LANES = [-5.6, -1.9, 1.9, 5.6];
function makeNightTraffic() {
  const n = LOWG() ? 40 : 64, L = ROUTE_LEN, bodies = NIGHT_TRAFFIC_CARS.filter(b => CARS[b]), cars = [];
  const paints = PAINTS.filter(p => p[1]).map(p => p[1]);
  for (let i = 0; i < n; i++) {
    const dir = isFreewayMap() || i % 2 ? 1 : -1, lane = dir * (Math.random() < 0.55 ? 1.9 : 5.6), body = bodies[Math.floor(Math.random() * bodies.length)];
    // (spread round the loop, but clear of the start line, and oncoming cars never on the one-way highway)
    let u = 90 + (L - 220) * (i + Math.random() * 0.8) / n;
    if (dir < 0 && nightOneWay(u)) { const R = NIGHT_RT; u = R.ow0 - 30 - Math.random() * 700; if (u < 90) u = R.ow1 + 30 + Math.random() * 100; }
    cars.push({u, dir, lat: lane, laneT: lane, home: lane, v: 9, vPrev: 9, cruise: 9 + Math.random() * 8 + (isFreewayMap() ? 9 : 0), vT: 12, body, paint: Math.random() < 0.45 ? CARS[body].paint || paints[0] : paints[Math.floor(Math.random() * paints.length)], ev: 1 + Math.random() * 10, modeT: 0, blink: 0, blinkT: 0, latV: 0, wob: Math.random() * 6, hit: 0, wreck: null, d: 999});
  }
  return cars;
}
const wrapGap = (a, L) => { const g = ((a % L) + L) % L; return g > L / 2 ? g - L : g; };
function trafficWhim(t) {
  if (NIGHT_WORLD) return nightCalmWhim(t);
  const r = Math.random(), other = t.dir * (Math.abs(t.laneT) < 3 ? 5.6 : 1.9), ow = nightOneWay(t.u);
  if (r < 0.42) {   // a lane change, with hardly any warning
    t.laneT = ow ? NIGHT_LANES[Math.floor(Math.random() * 4)] : Math.random() < 0.14 ? -t.dir * 1.9 : other;   // (in town, sometimes straight over the center line)
    t.home = !ow && Math.sign(t.laneT) === t.dir ? t.laneT : t.home;
    const wanted = Math.sign((t.laneT - t.lat) * t.dir) || 1, q = Math.random();
    t.blink = q < 0.45 ? wanted : q < 0.7 ? -wanted : 0; t.blinkT = 1.6;
    if (!ow && Math.sign(t.laneT) !== t.dir) t.modeT = 2.5 + Math.random() * 2;
  } else if (r < 0.6) { t.vT = 3 + Math.random() * 4; t.modeT = 3 + Math.random() * 3; }   // crawling, for no reason
  else if (r < 0.72) { t.vT = 0; t.modeT = 1.2 + Math.random() * 2; }                      // stops dead
  else if (r < 0.86) { t.vT = t.cruise + 7; t.modeT = 3 + Math.random() * 3; }              // suddenly in a hurry
  t.ev = 3 + Math.random() * 10;
}
function trafficWreck(t, vx, vy, spin) {
  t.wreck = {vx, vy, spin, t: 5.5}; t.hit = 2; t.blinkT = 0;
}
function trafficPose(t) {
  const p = routePose(((t.u % ROUTE_LEN) + ROUTE_LEN) % ROUTE_LEN, t.lat), h0 = Math.atan2(p.dy, p.dx);
  t.x = p.x; t.y = p.y; t.h = (t.dir < 0 ? h0 + Math.PI : h0) + t.dir * Math.atan2(t.latV, Math.max(t.v, 3));
  t.hx = p.dx; t.hy = p.dy;
}
function trafficStep(dt) {
  if (!S.ntr) S.ntr = makeNightTraffic();
  const L = ROUTE_LEN, held = EVT !== null && RX && (!RX.armed || RX.t < 0);   // the street is clear and still until the green light
  const pc = Math.cos(S.h), ps = Math.sin(S.h), pvx = S.v * pc - S.vy * ps, pvy = S.v * ps + S.vy * pc;
  const coast = EVT !== null && RX && RX.coast;   // (driving on after the finish, 404: it keeps behind you and nothing counts)
  const wet = EVT === null ? wetDrive().w : 0;   // (a free drive only: races and timed runs keep their traffic as it was)
  const cityMe = NIGHT_WORLD && (WK.on ? {x: WK.x - GOX, y: WK.y - GOY, v: 0, foot: true} : {x: S.x, y: S.y, v: S.v, foot: false});
  for (const t of S.ntr) {
    if (t.sr) continue;   // (a street racer drives by 409-street.js)
    t.vPrev = t.v;
    if (t.wreck) {   // spinning off, then gone; another driver takes its place far from you
      const w = t.wreck, k = Math.max(0, 1 - 1.6 * dt);
      if (nightInside(t.x + w.vx * dt, t.y + w.vy * dt, 1)) { t.x += w.vx * dt; t.y += w.vy * dt; } else { w.vx *= -0.3; w.vy *= -0.3; }   // (the barriers stop it)
      t.h += w.spin * dt; w.vx *= k; w.vy *= k; w.spin *= k; w.t -= dt;
      if (w.t <= 0) {
        t.wreck = null; t.dents = null; t.v = t.cruise; t.vT = t.cruise; t.modeT = 0; t.laneT = t.lat = t.home; t.latV = 0;
        t.u = (nearestArc(S.x, S.y) + L * (0.3 + Math.random() * 0.4)) % L;
        if (t.dir < 0 && nightOneWay(t.u)) t.u = (NIGHT_RT.ow0 - 40 + L) % L;
        trafficPose(t);
      }
      continue;
    }
    if (held) { if (t.x === undefined) trafficPose(t); continue; }
    t.hit = Math.max(0, t.hit - dt); t.blinkT = Math.max(0, t.blinkT - dt);
    t.ev -= dt; if (t.ev <= 0) trafficWhim(t);
    if (t.modeT > 0) { t.modeT -= dt; if (t.modeT <= 0) { t.vT = t.cruise; if (!nightOneWay(t.u) && Math.sign(t.laneT) !== t.dir) t.laneT = t.home; } } else t.vT = nightOneWay(t.u) ? t.cruise + 9 : t.cruise;
    // The one thing it does watch: the bumper right in front of it
    let want = t.vT;
    for (const o of S.ntr) {
      if (o === t || o.dir !== t.dir || o.wreck || Math.abs(o.lat - t.lat) > 2.2) continue;
      const g = wrapGap((o.u - t.u) * t.dir, L);
      if (g > 0 && g < 11 + wet * 1.3 * t.v) want = Math.min(want, o.v * (g < 7 + wet * 0.35 * t.v ? 0.5 : 1));   // (a longer gap in the wet: 093)
    }
    // The highway is one way: an oncoming car turns off at its end (held there until you are clear) and comes back on the
    // far side. Coming off it, a car goes back to the right-hand lanes; on a ramp they all squeeze in.
    const ow = nightOneWay(t.u), hwNow = Math.min(nightHw(t.u), nightHw(t.u + t.dir * 25));
    if (t.dir < 0 && nightOneWay(t.u - 6)) {
      want = 0;
      if (Math.hypot(t.x - S.x, t.y - S.y) > 110) { t.u = (NIGHT_RT.ow0 - 8 + L) % L; t.lat = t.laneT = t.home; t.v = t.cruise; trafficPose(t); continue; }
    }
    if (!ow && t.dir > 0 && t.laneT < 0 && t.modeT <= 0) t.laneT = t.home > 0 ? t.home : 1.9;
    if (coast) { const g = wrapGap((RX.prog - t.u) * t.dir, L); if (g > 0 && g < 14 && Math.abs(RX.lat - t.lat) < 2.4) want = Math.min(want, S.v * (g < 8 ? 0.6 : 1)); }
    if (cityMe) want = nightManners(t, want, cityMe, dt);   // (in the open world: slowing for corners, and for you)
    if (wet) want = Math.min(want, t.cruise * WD.slow);   // (easing off on a wet road, 093)
    t.v = approach(t.v, want, (want < t.v ? wet && want > t.v - 4 ? WD.brk : 7 : 2.6 - 0.8 * wet) * dt);
    t.wob += dt;
    const target = clamp(t.laneT, -hwNow + 1.6, hwNow - 1.6) + Math.sin(t.wob * 0.7) * 0.35, lv = clamp((target - t.lat) * 1.3, -2.8, 2.8);
    t.latV = approach(t.latV, t.v > 0.5 ? lv : 0, 7 * dt);
    t.lat += t.latV * dt;
    t.u = (t.u + t.dir * t.v * dt + L) % L;
    trafficPose(t);
    // You: a box test in the traffic car's frame. (A hop clears it.)
    const dx = S.x - t.x, dy = S.y - t.y;
    if (t.hit <= 0 && !coast && S.hz < 0.6 && dx * dx + dy * dy < 36) {
      const c = Math.cos(t.h), sn = Math.sin(t.h), al = dx * c + dy * sn, si = -dx * sn + dy * c;
      if (Math.abs(al) < 4 && Math.abs(si) < 1.9) {
        const tvx = c * t.v, tvy = sn * t.v, rel = Math.hypot(pvx - tvx, pvy - tvy), mp = CFG.mass, mt = 1450, share = mt / (mp + mt);
        dentFromBox(t.x, t.y, t.h, 2.2, 0.9);
        const hitN = Math.max(0, -((pvx - tvx) * DN_X + (pvy - tvy) * DN_Y));   // (the closing speed into its side, for the dent)
        // Momentum: your speed goes toward its speed by its share of the weight; a big truck hardly slows
        const along = tvx * pc + tvy * ps;
        S.v += (along - S.v) * Math.min(1, share * 1.15); S.v = Math.max(S.v, -3); S.ww = S.v;
        S.r += clamp((si > 0 ? 1 : -1) * rel * 0.035, -1.3, 1.3);
        S.vy += (si > 0 ? 1 : -1) * Math.min(5, rel * 0.1);
        S.x += (si > 0 ? -sn : sn) * 0.25; S.y += (si > 0 ? c : -c) * 0.25;
        damageBody(1.5 + rel * 0.28, DN_X, DN_Y, Math.max(hitN, rel * 0.25) * 0.75, 'car', DN_U); dentByYou(t, -DN_X, -DN_Y, Math.max(hitN, rel * 0.25) * 0.75, DN_U);
        sfx(rel > 14 ? 'boom' : 'clunk');
        log(rel > 14 ? 'Smashed into traffic!' : 'Clipped traffic.', 'bad');
        const push = (1 - share) * 1.2;
        trafficWreck(t, tvx + (pvx - tvx) * push, tvy + (pvy - tvy) * push, (si > 0 ? -1 : 1) * (1 + rel * 0.12));
        continue;
      }
    }
    // The racers
    if (EVT !== null && RX && RX.armed) for (const ai of RX.ais) {
      if (Math.abs(wrapGap(ai.u - t.u, L)) < 4.2 && Math.abs(ai.lat - t.lat) < 1.95) {
        const p = aiPose(ai), rel = Math.abs(ai.v - t.dir * t.v), way = ai.v > t.dir * t.v ? 1 : -1;
        dentOther(t, p.dx * way, p.dy * way, rel * 0.6, way * t.dir * -1.5); dentOther(ai, -p.dx * way, -p.dy * way, rel * 0.6, way * 1.5, p);   // (nose to tail, or head on)
        trafficWreck(t, p.dx * (t.dir * t.v + rel * 0.5), p.dy * (t.dir * t.v + rel * 0.5), (Math.random() < 0.5 ? -1 : 1) * (1 + rel * 0.1));
        ai.v = Math.max(2, ai.v - rel * 0.55); if (!(ai.wob > 0)) ai.wob = 1.3;
        if (Math.hypot(t.x - S.x, t.y - S.y) < 120) sfx('clunk');
        break;
      }
    }
  }
}
// A racer's driving: every tenth of a second it looks up the road (farther the faster it goes) at the traffic, the other
// racers and you, works out for each lane how many seconds it has before it hits something there, keeps its lane while
// that is plenty and otherwise swerves for the clearest. Traffic's sudden lane changes can still catch one out. With
// nowhere to go it stands on the brakes. Sets ai.panic for aiStep.
function nightAi(ai, v, dt) {
  ai.dT = (ai.dT || 0) - dt;
  const L = RX.L, roomy = Math.min(nightHw(ai.u), nightHw(ai.u + 12 + v)), lim = roomy - 1.2, own = !nightOneWay(ai.u);
  if (ai.dT <= 0) {
    ai.dT = 0.1;
    const look = 14 + v * (1.1 + (ai.skill || 0.8)), obs = [];
    for (const t of S.ntr || []) {
      if (t === ai) continue;
      const g = wrapGap(t.u - ai.u, L);
      if (g > -3 && g < look) obs.push(g, t.lat + (t.wreck ? 0 : t.latV * 0.35), t.wreck ? 0 : t.dir * t.v);
    }
    for (const o of RX.ais) if (o !== ai) { const g = wrapGap(o.u - ai.u, L); if (g > 0 && g < 26) obs.push(g, o.lat, o.v); }
    if (RX.done === null && !RX.coast) { const g = wrapGap(RX.prog - ai.u, L); if (g > -1 && g < 26) obs.push(g, RX.lat, S.v); }
    const ttcFor = cand => {
      let best = 9;
      for (let i = 0; i < obs.length; i += 3) {
        if (Math.abs(obs[i + 1] - cand) > 2.35) continue;
        const close = v - obs[i + 2], q = obs[i] < 5.5 ? (close > -1 ? 0.2 : 9) : close > 0.5 ? (obs[i] - 4.5) / close : 9;
        if (q < best) best = q;
      }
      return best;
    };
    const mine = ttcFor(ai.lat);
    if (mine > 3 && Math.abs(ai.latT - ai.lat) < 0.4 && Math.abs(ai.lat) <= lim) { ai.latT = ai.lat; ai.panic = false; }
    else {
      let top = -1e9, pick = ai.lat, ttc = mine;
      for (const c of NIGHT_LANES.concat([ai.lat])) {
        if (Math.abs(c) > lim) continue;   // (a ramp has room for two)
        const q = ttcFor(c), score = Math.min(q, 5) - Math.abs(c - ai.lat) * 0.07 - (c < 0 && own ? 0.25 : 0);   // (a little happier on its own side)
        if (score > top) { top = score; pick = c; ttc = q; }
      }
      ai.latT = pick; ai.panic = ttc < 0.9;
    }
  }
  const maxV = 3 + v * 0.2, want = clamp((ai.latT - ai.lat) * 2.6, -maxV, maxV);
  ai.latV = approach(ai.latV || 0, v > 1 ? want : 0, 11 * dt);
  ai.lat = approach(ai.lat + ai.latV * dt, clamp(ai.lat + ai.latV * dt, -lim, lim), 6 * dt);   // (squeezed in firmly but not instantly at a ramp)
  ai.wob = Math.max(0, (ai.wob || 0) - dt);
  // Nose into the swerve; a knock sets it wobbling for a moment
  ai.nose = (ai.nose || 0) + (Math.atan2(ai.latV, Math.max(v, 5)) - (ai.nose || 0)) * Math.min(1, dt * 12);
  ai.yaw = ai.wob > 0 ? Math.sin((1.3 - ai.wob) * 9) * 0.22 * ai.wob : 0;
}
// The racers stay in the fight: a racer far ahead of you eases off a little, one far behind finds a little more
function nightBand(ai) {
  const gap = ai.u - RX.prog;
  return gap > 40 ? Math.max(0.72, 1 - (gap - 40) / 420) : gap < -40 ? Math.min(1.3, 1 + (-gap - 40) / 320) : 1;
}
// The barriers along the road: like the speedway's walls, a car is put back, loses the speed going into them and scrapes
function nightWalls(dt) {
  if (S.hz > 1.2 && CFG.thrusters) return;
  // The walled road is the legs' strips joined up (a city corner is a square): put the car back if it is outside them all
  const half = 1.2;
  if (nightInside(S.x, S.y, half)) return;
  let best = Infinity, px = 0, py = 0;
  for (const g of NIGHT_LEGS) {
    const t = (S.x - g.ax) * g.dx + (S.y - g.ay) * g.dy, e = Math.max(0.5, legEdge(g, t) - half), te = clamp(t, -(g.a.hard ? e : 2), g.len + (g.b.hard ? e : 2));
    const o = clamp((S.x - g.ax) * -g.dy + (S.y - g.ay) * g.dx, -e, e), qx = g.ax + g.dx * te - g.dy * o - S.x, qy = g.ay + g.dy * te + g.dx * o - S.y, d2 = qx * qx + qy * qy;
    if (d2 < best) { best = d2; px = qx; py = qy; }
  }
  const d = Math.sqrt(best) || 1e-3, over = d;
  const nx = -px / d, ny = -py / d;   // the way into the barrier
  S.x -= nx * over; S.y -= ny * over;
  const c = Math.cos(S.h), sn = Math.sin(S.h);
  let vx = S.v * c - S.vy * sn, vy = S.v * sn + S.vy * c;
  const vn = vx * nx + vy * ny;
  if (vn > 0) {
    vx -= 1.25 * vn * nx; vy -= 1.25 * vn * ny;
    if (vn > 2) { sfx('clunk'); damageBody(vn * 0.3, -nx, -ny, vn, 'wall'); S.r *= 0.6; if (vn > 6) log('Into the barrier!', 'bad'); }
  }
  const k = 1 - Math.min(0.5, 0.9 * dt);
  vx *= k; vy *= k;
  S.v = vx * c + vy * sn; S.vy = -vx * sn + vy * c; S.ww = S.v;
}
// The same scenery on the graphics chip
function glsNight(B, low) {
  const D = nightData();
  for (const b of D.buildings) {
    B.obj(b.x, b.y, b.reach);
    B.box({x: b.x, y: b.y, hx: b.hx, hy: b.hy}, -b.w / 2, b.w / 2, -b.d / 2, b.d / 2, b.z0 || 0, b.h, b.side, b.top, b.end);
    for (const q of b.decor) if (!low || !q.fine) B.poly(q.pts, q.col);
  }
  for (const q of D.barrier) { B.obj(q.x, q.y, low ? 120 : 300); nightBarrier(q, B.box); }
  for (const l of D.lamps) { B.obj(l.x, l.y, 399); nightLamp(l, B.box); }
  for (const w of D.rwalls) { B.obj(w.x, w.y, 399); B.poly(w.p, 'rgb(44,44,52)'); }
  for (const g of D.props) { B.obj(g.x, g.y, 399); for (const b of g.boxes) B.box(...b); for (const q of g.polys) B.poly(q.pts, q.col); }
}
// Soft halos round the lamps and neon, turned to the camera each frame: a fan fading from the color to nothing
function glsNightGlows() {
  const D = nightData(), c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), rx = -s, ry = c;
  const out = GLS.glowD || (GLS.glowD = new ArrayBuffer(1024 * 1024)), f = new Float32Array(out), u = new Uint32Array(out), maxV = f.length / 7 - 60;
  let n = 0;
  const put = (x, y, z, col, ax, ay) => { const o = n * 7; f[o] = x + GOX; f[o + 1] = y + GOY; f[o + 2] = z; u[o + 3] = col; f[o + 4] = ax + GOX; f[o + 5] = ay + GOY; f[o + 6] = 399; n++; };
  const halo = (x, y, z, R, r, g, b, alpha, ax, ay) => {
    const mid = (alpha << 24 | b << 16 | g << 8 | r) >>> 0, rim = (b << 16 | g << 8 | r) >>> 0;
    for (let i = 0; i < 10; i++) {
      const a0 = i / 10 * Math.PI * 2, a1 = (i + 1) / 10 * Math.PI * 2;
      put(x, y, z, mid, ax, ay);
      put(x + rx * Math.cos(a0) * R - c * CPS * Math.sin(a0) * R, y + ry * Math.cos(a0) * R - s * CPS * Math.sin(a0) * R, z + CPC * Math.sin(a0) * R, rim, ax, ay);
      put(x + rx * Math.cos(a1) * R - c * CPS * Math.sin(a1) * R, y + ry * Math.cos(a1) * R - s * CPS * Math.sin(a1) * R, z + CPC * Math.sin(a1) * R, rim, ax, ay);
    }
  };
  for (const l of D.lamps) {
    const dx = l.x - CAMX, dy = l.y - CAMY, d = Math.hypot(dx, dy);
    if (d > 399 || dx * c + dy * s < -6 || n > maxV) continue;
    halo(l.lx, l.ly, l.z, 1.9 + d * 0.012, 255, 206, 140, 190, l.x, l.y);
  }
  for (const q of D.signs) {
    const dx = q.x - CAMX, dy = q.y - CAMY, d = Math.hypot(dx, dy);
    if (d > 300 || dx * c + dy * s < -12 || n > maxV) continue;
    halo(q.x, q.y, q.z, q.r, q.col[0], q.col[1], q.col[2], 70, q.bx, q.by);
  }
  for (const h of D.halos) {
    const dx = h.x - CAMX, dy = h.y - CAMY;
    if (dx * dx + dy * dy > h.reach * h.reach || dx * c + dy * s < -4 || n > maxV) continue;
    halo(h.x, h.y, h.z, h.r, h.c[0], h.c[1], h.c[2], h.a, h.x, h.y);
  }
  nightViaLights((x, y, z, col) => { const dx = x - CAMX, dy = y - CAMY; if (dx * dx + dy * dy < 122500 && dx * c + dy * s > -4 && n <= maxV) halo(x, y, z, 0.42 + Math.hypot(dx, dy) * 0.003, col[0], col[1], col[2], 235, x, y); });
  const flash = Math.floor(performance.now() / 500);
  for (const b of D.blinkers) {
    const dx = b.x - CAMX, dy = b.y - CAMY;
    if ((flash + Math.floor(b.ph)) % 2 === 0 || dx * dx + dy * dy > 160 * 160 || dx * c + dy * s < -6 || n > maxV) continue;
    halo(b.x, b.y, elev(b.x, b.y) + (b.z || 1.25), b.big ? 1.5 : 0.85, 255, 170, 30, 220, b.x, b.y);
  }
  // (in the open world: the lamps of the city's cars, a soft glow round a hot middle, a little toward you from the lens)
  for (let i = 0; i < NIGHT_LAMPS.length && n <= maxV; i += 8) {
    const x = NIGHT_LAMPS[i], y = NIGHT_LAMPS[i + 1], dx = CAMX - x, dy = CAMY - y, d = Math.hypot(dx, dy) || 1, k = Math.min(0.5, d / 4), R = Math.max(NIGHT_LAMPS[i + 3], d * 0.004), al = Math.round(NIGHT_LAMPS[i + 7] * 255), z = NIGHT_LAMPS[i + 2];
    halo(x + dx / d * k, y + dy / d * k, z, R, NIGHT_LAMPS[i + 4], NIGHT_LAMPS[i + 5], NIGHT_LAMPS[i + 6], Math.round(al * 0.6), x, y);
    halo(x + dx / d * k, y + dy / d * k, z, R * 0.3, 255, Math.min(255, NIGHT_LAMPS[i + 5] + 60), Math.min(255, NIGHT_LAMPS[i + 6] + 60), al, x, y);
  }
  GLS.glowN = n;
  const gl = GLT.gl;
  if (!GLS.glow) GLS.glow = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, GLS.glow); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out, 0, n * 7), gl.DYNAMIC_DRAW);
}

