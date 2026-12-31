/* ---------- Midnight City in the open world ---------- */
// On its own maps Midnight City is always at midnight: its night colors are built into every block, sign and patch of road
// (180). In the open world (NIGHT_WORLD) the same city stands out on the eastern plains and follows the clock. nightDaylight
// repaints what nightData lays out in daylight colors, and marks what glows after dark (q.em): the lit windows, the neon,
// the shopfronts, the lamps. By day only the painted city is drawn. From the evening on, once the time of day's grade has
// darkened the whole picture, nightEmissive draws the glowing parts over it on the graphics chip, against the depth the
// world left behind, so a car or a tower in front hides them; their strength follows the clock (nightDark).
// The city is also open: the barriers across its side streets are gone, a county road comes in from the west and one from
// the north, and its blocks, barriers, pillars, lamps and trees are solid from every side (nightSolids, through 330's
// solidStep) in place of the wall round the course. Its own traffic runs while you are near, better behaved than on a race
// night, and people walk its sidewalks (365).
const NIGHT_EDGE = [-395, -95, 1095, 875];   // the ground it stands on, in its own frame
// How far outside the city's paved ground a point is (negative inside): its streets' extent with rounded corners
const nightApron = (x, y) => Math.hypot(Math.max(-300 - x, 0, x - 1000), Math.max(-y, 0, y - 780)) - 95;
const nightRegion = () => WORLD && WORLD.nightR || null;
let NIGHT_TUNNEL = false;   // you are in its tunnel, by day (the cab and the cars in there darken)
// How much of the city's own light shows now: none by day, all of it at night, fading through dawn and dusk
const NIGHT_LIT = {day: 0, morning: 0.12, evening: 0.7, night: 1};
function nightDark() {
  const M = todMixNow();
  return M ? NIGHT_LIT[M.k1] + (NIGHT_LIT[M.k2] - NIGHT_LIT[M.k1]) * M.w : NIGHT_LIT[todNow()] || 0;
}
// In the tunnel by day? (x, y in the frame of whatever is being drawn)
function nightTunnelAt(x, y) {
  const R = nightRegion(), T = NIGHT_TUN;
  if (!R || !T) return false;
  const dx = x + GOX - R.ox - T.ax, dy = y + GOY - R.oy - T.ay, t = dx * T.dx + dy * T.dy;
  return t > 3 && t < T.len - 3 && Math.abs(-dx * T.dy + dy * T.dx) < T.a.hw + T.a.wall && nightDark() < 0.4;
}
// Entering the world: the city's layout back in place, laid out the first time and kept
function nightWorldEnter() {
  const W = WORLD, R = W.nightR = W.regions.find(Q => Q.kind === 'night');
  if (!R) return;
  useNightLayout(false);
  if (W.nightD) { NIGHT = W.nightD; NIGHT_RT = W.nightRT; NIGHT_H = W.nightH; return; }
  withRegion(R, () => { nightRouteInfo(); nightData(); });
  W.nightD = NIGHT; W.nightRT = NIGHT_RT; W.nightH = NIGHT_H;
}
// May a block stand here? On the city's own ground, clear of its two ways in and of the county roads
function nightWorldFree(x, y) {
  if (nightApron(x, y) > -5 || (Math.abs(y) < 15 && x < -55) || (Math.abs(x - 750) < 15 && y < -10)) return false;
  const R = nightRegion();
  return !(R && WORLD.linkSegs && nearLink(x + R.ox, y + R.oy, 9));
}
// Where each overpass ends: a parking garage its deck runs into, open floors with dark gaps between them
function nightGarages(buildings) {
  for (const [x, y, w, d] of [[450, -68, 36, 24], [1062, 110, 24, 34]]) {
    const b = {x, y, hx: 1, hy: 0, s: 1, w, d, h: 16.5, reach: 800, r: Math.hypot(w, d) / 2 * 0.85, side: 'rgb(168,164,156)', top: 'rgb(118,116,112)', end: 'rgb(148,144,136)', decor: [], raw: true};
    for (const [nx, ny, len, off] of [[0, 1, w, d / 2], [0, -1, w, d / 2], [1, 0, d, w / 2], [-1, 0, d, w / 2]]) {
      const ax = -ny, ay = nx, P = (a, z) => [x + nx * (off + 0.06) + ax * a, y + ny * (off + 0.06) + ay * a, z];
      for (let z = 1.1; z < 15; z += 3.1) for (let a = -len / 2 + 0.8; a < len / 2 - 3; a += 5.6) {
        const a1 = Math.min(len / 2 - 0.8, a + 5);
        b.decor.push({pts: [P(a, z), P(a1, z), P(a1, z + 1.7), P(a, z + 1.7)], col: 'rgb(52,52,54)', nx, ny, em: 'rgb(92,82,58)'});
      }
    }
    buildings.push(b);
  }
}
// Daylight: every color nightData used, as it looks in the sun. The buildings get facades of stone, brick, concrete and
// glass; what shone keeps its light as em
const NIGHT_FACADES = [[198, 187, 164], [170, 130, 102], [146, 88, 70], [164, 161, 154], [212, 207, 196], [92, 104, 118], [112, 138, 158], [134, 112, 92], [186, 160, 126]];
const NIGHT_GLASS = [[62, 82, 102], [76, 94, 108], [56, 68, 82], [70, 92, 98]];
const NIGHT_SHOPS = ['rgb(92,62,48)', 'rgb(58,74,66)', 'rgb(70,70,80)', 'rgb(124,94,62)', 'rgb(44,52,72)', 'rgb(150,142,126)'];
const NIGHT_AWNS = ['rgb(154,48,40)', 'rgb(46,92,66)', 'rgb(44,70,116)', 'rgb(190,146,60)', 'rgb(206,200,184)', 'rgb(84,50,86)'];
function nightDaylight(D) {
  const rnd = seeded(4407), k3 = (c, k) => rgbS(Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k));
  // concrete and steel by their brightness, paint a little brighter, black stays dark
  const memo = new Map(), day = s => {
    let v = memo.get(s);
    if (!v) { const c = glsCol(s), mx = Math.max(...c), mn = Math.min(...c); v = mx - mn > 50 ? k3(c, 1.25) : mx <= 20 ? 'rgb(42,42,44)' : rgbS(...c.map((q, i) => Math.min(224, ((c[0] + c[1] + c[2]) / 3 * 0.8 + q * 0.2) * 1.9 + 60 - i * 3))); memo.set(s, v); }
    return v;
  };
  for (const b of D.buildings) {
    const deck = b.raw;
    if (!deck) {
      const f = NIGHT_FACADES[Math.floor(rnd() * NIGHT_FACADES.length)], k = 0.92 + rnd() * 0.14, g = NIGHT_GLASS[Math.floor(rnd() * NIGHT_GLASS.length)], shop = NIGHT_SHOPS[Math.floor(rnd() * NIGHT_SHOPS.length)];
      b.side = k3(f, k); b.end = k3(f, k * 0.85); b.top = k3([150, 146, 138], k);
      const band = k3(g, 1), panes = [k3(g, 1.22), k3(g, 1.36), k3(g, 1.5), k3(g, 1.1)];
      for (const q of b.decor) {
        const c = q.col;
        if (c === 'rgb(13,17,28)') { q.col = band; q.band = true; }
        else if (c === 'rgb(62,52,44)') { q.col = shop; b.shop = true; }
        else if (c === 'rgb(12,12,20)') q.col = 'rgb(40,40,48)';
        else if (c === 'rgb(255,226,170)' || c === 'rgb(190,226,255)') { q.em = c === 'rgb(255,226,170)' ? 'rgb(196,166,116)' : 'rgb(128,156,176)'; q.col = 'rgb(128,152,162)'; }   // the shop windows
        else if (c === 'rgb(255,212,138)' || c === 'rgb(176,208,255)' || c === 'rgb(120,226,214)' || c === 'rgb(150,120,80)') { q.em = k3(glsCol(c), 0.55 + rnd() * 0.35); q.col = panes[Math.floor(rnd() * 4)]; }
        else { q.em = c; q.col = k3(glsCol(c), 0.88); }   // neon, unlit: the colored tubes
      }
      if (b.shop && rnd() < 0.65) b.awn = NIGHT_AWNS[Math.floor(rnd() * NIGHT_AWNS.length)];
    }
    // things on the roof: air conditioning, a stair head
    b.roof = [];
    for (let k = 0, n = deck ? 0 : 1 + Math.floor(rnd() * 3); k < n; k++) { const w = 1.6 + rnd() * 3, d = 1.6 + rnd() * 2.6; b.roof.push([(rnd() - 0.5) * (b.w - w - 2), (rnd() - 0.5) * (b.d - d - 2), w / 2, d / 2, 1.2 + rnd() * 2]); }
  }
  const T = NIGHT_TUN;
  for (const g of D.props) {
    g.boxes = g.boxes.map(b => b.map((v, i) => i >= 7 && typeof v === 'string' ? day(v) : v));
    const roof = g.polys.find(q => q.col === 'rgb(17,17,19)');
    for (const q of g.polys) {
      const c = q.col;
      if (c === 'rgb(255,190,110)' || c === 'rgb(255,214,150)' || c === 'rgb(255,181,46)') { q.em = c; q.col = c === 'rgb(255,181,46)' ? 'rgb(226,164,56)' : 'rgb(244,226,190)'; }
      else if (c === 'rgb(226,236,226)') { q.em = 'rgb(150,160,150)'; q.col = 'rgb(240,244,240)'; }   // the gantry signs shine back your headlights
      else if (c === 'rgb(14,84,52)') { q.em = 'rgb(6,54,32)'; q.col = 'rgb(20,108,66)'; }
      else q.col = q === roof ? 'rgb(50,49,47)' : day(c);
    }
    if (roof) {   // the tunnel's inside is dim even at noon: a dark lining on both walls
      const E = T.a.hw + T.a.wall - 0.03, nx = -T.dy, ny = T.dx, Q = (u, o, z) => [g.x + T.dx * u + nx * o, g.y + T.dy * u + ny * o, z];
      for (const sd of [-1, 1]) g.polys.push({pts: [Q(-5, sd * E, 0), Q(5, sd * E, 0), Q(5, sd * E, 6.5), Q(-5, sd * E, 6.5)], col: 'rgb(74,72,67)'});
    }
  }
  // Street trees along the sidewalks between the lamps, and a few in the grass between the blocks
  D.trees = [];
  const open = (x, y, m) => !D.stubs.some(q => { const t = (x - q.x) * q.dx + (y - q.y) * q.dy, o = (x - q.x) * -q.dy + (y - q.y) * q.dx; return t > 0 && t < q.wall + q.len + m && Math.abs(o) < q.hw + m; });
  const inBlock = (x, y, m) => D.buildings.some(b => { const dx = x - b.x, dy = y - b.y; return Math.abs(dx * b.hx + dy * b.hy) < b.w / 2 + m && Math.abs(-dx * b.hy + dy * b.hx) < b.d / 2 + m; });
  for (const pl of nightWalks()) {
    const [a, c] = pl, L = Math.hypot(c[0] - a[0], c[1] - a[1]), dx = (c[0] - a[0]) / L, dy = (c[1] - a[1]) / L;
    for (let u = 4; u < L; u += 17) for (const sd of [-1, 1]) {
      const x = a[0] + dx * u - dy * sd * 11.1, y = a[1] + dy * u + dx * sd * 11.1;
      if (rnd() < 0.2 || !open(x, y, 3) || nightCover(x, y) || D.lamps.some(l => Math.hypot(l.x - x, l.y - y) < 4)) continue;
      D.trees.push([x, y]);
    }
  }
  for (let k = 0; k < 900 && D.trees.length < 420; k++) {
    const x = -380 + rnd() * 1460, y = -80 + rnd() * 940;
    if (nightApron(x, y) < -4 && nightLawn(x, y) && nightClear(x, y) > 9 && !inBlock(x, y, 2.5) && open(x, y, 2) && !nightCover(x, y) && nightWorldFree(x, y)) D.trees.push([x, y]);
  }
}
// The people's sidewalks: the straight streets in town, short of the corners, and not through the tunnel (as [from, to])
const nightWalks = () => NIGHT_CITY.legs.filter(g => g.a.z === 0 && g.b.z === 0 && g.a.wall > 3 && g.b.wall > 3 && g.len > 40).map(g => { const e = 14; return [[g.ax + g.dx * e, g.ay + g.dy * e], [g.bx - g.dx * e, g.by - g.dy * e]]; });
function nightTrees() {
  const rnd = seeded(662), out = [];
  for (const [x, y] of NIGHT.trees) {
    const w = 2.6 + rnd() * 1.2, g = ['#3f6b34', '#4c7d3c', '#2f5a2a'][Math.floor(rnd() * 3)];
    out.push(makeTree(x, y, false, rnd, {x0: x - w / 2, x1: x + w / 2, y0: y - w / 2, y1: y + w / 2, h: 5.5 + rnd() * 2.5, c1: g, c2: tint(g, -0.15)}));
  }
  return out;
}
// The ground by day: asphalt and white lines from the raster, pale sidewalks, paving with patches of lawn between the
// blocks, and the tunnel dim but for its row of lights
const nightLawn = (x, y) => Math.sin(x / 34 + 1.2) * Math.cos(y / 29 - 0.6) + 0.45 * Math.sin((x + 1.4 * y) / 23) > 0.62;
function nightDayGround(x, y, sf) {
  if (sf === 0) return TERRAIN_PAL[0];
  if (nightCover(x, y) === 2) {
    const T = NIGHT_TUN, t = (x - T.ax) * T.dx + (y - T.ay) * T.dy, f = Math.pow(Math.max(0, 1 - Math.abs(((t % 20) + 20) % 20 - 5) / 9), 2), b = sf === 1 ? [40, 39, 38] : sf === 3 ? [150, 146, 134] : [66, 64, 60];
    return [b[0] * (1 + 0.7 * f), b[1] * (1 + 0.55 * f), b[2] * (1 + 0.3 * f)];
  }
  if (sf !== 2) return TERRAIN_PAL[sf] || TERRAIN_PAL[1];
  if (nightLawn(x, y) && nightClear(x, y) > 5) return TERRAIN_PAL[0];
  return [148, 144, 136];
}
// Everything standing in the city is solid, from either side
function nightSolids(put) {
  const D = NIGHT;
  for (const b of D.buildings) if (!b.z0) put({x: b.x, y: b.y, hx: b.hx, hy: b.hy, rects: [[-b.w / 2, b.w / 2, -b.d / 2, b.d / 2]], what: 'building'});
  for (const q of D.barrier) put({x: q.x, y: q.y, hx: q.hx, hy: q.hy, rects: [[-q.half, q.half, -0.28, 0.28]], what: 'barrier'});
  for (const l of D.lamps) put({x: l.x, y: l.y, r: 0.12, what: 'pole'});
  for (const t of D.trees) put({x: t[0], y: t[1], r: 0.3, what: 'tree'});
  for (const g of D.props) for (const [cp, u0, u1, v0, v1, z0, z1] of g.boxes) if (z0 < 1 && z1 > 1) put({x: cp.x, y: cp.y, hx: cp.hx, hy: cp.hy, rects: [[u0, u1, v0, v1]], what: 'barrier'});   // (the tunnel's walls, the overpasses' pillars, sign and signal posts)
}
/* The drawing. The city has some 90,000 windows and signs, too many to bake in one frame, so it is cut into the scenery's
   128 m cells, each baked as you come near (nightCellsStep, a few milliseconds a frame) into a chunk of the ordinary
   scenery and, beside it, a mesh of what glows. From farther off only a hazy skyline of plain boxes is drawn, set a little
   inside the real walls so the detailed city covers it. */
const NCITY = {cells: null, far: null};
const NIGHT_NEAR = () => LOWG() ? 520 : 950;
function nightCellList() {
  const D = NIGHT, R = nightRegion(), M = new Map(), low = LOWG(), rooms = wglInit();   // (rooms: the lit windows go in a mesh of their own, 366-city-windows; without it they are plain panes)
  const add = (x, y, fn) => {
    const i = Math.floor((x + R.ox) / GLS_CHUNK), j = Math.floor((y + R.oy) / GLS_CHUNK), k = i + ',' + j;
    let c = M.get(k); if (!c) M.set(k, c = {x: (i + 0.5) * GLS_CHUNK, y: (j + 0.5) * GLS_CHUNK, d: 0, fns: [], ch: null, em: null, wn: null});
    c.fns.push(fn);
  };
  for (const b of D.buildings) add(b.x, b.y, (B, E, v) => {
    const cp = {x: b.x, y: b.y, hx: b.hx, hy: b.hy}, z0 = b.z0 || 0;
    B.obj(b.x, b.y, NIGHT_NEAR() + 60);
    B.box(cp, -b.w / 2, b.w / 2, -b.d / 2, b.d / 2, z0, b.h, b.side, b.top, b.end);
    if (!low) for (const q of b.decor) if (q.band) B.poly(q.pts, q.col);   // (the bands of glass, seen as far as the block)
    B.obj(b.x, b.y, low ? 250 : 600);
    for (const [u, v, w, d, h] of b.roof) B.box(cp, u - w, u + w, v - d, v + d, b.h, b.h + h, 'rgb(150,150,148)', 'rgb(172,172,168)', 'rgb(128,128,126)');
    if (b.awn) { const v0 = b.s * b.d / 2, v1 = b.s * (b.d / 2 + 1.15); B.box(cp, -b.w / 2 + 1, b.w / 2 - 1, Math.min(v0, v1), Math.max(v0, v1), 3.3, 3.55, b.awn, b.awn, b.awn); }
    for (const q of b.decor) if (!q.fine) B.poly(q.pts, q.col);
    E.obj(b.x, b.y, low ? 300 : NIGHT_NEAR() + 60);
    for (const q of b.decor) if (q.em && !q.fine) { if (rooms && q.win) wglNight(v, q, low ? 300 : NIGHT_NEAR() + 60); else E.poly(q.pts, q.em); }
    if (low) return;
    B.obj(b.x, b.y, 340); E.obj(b.x, b.y, 399);
    for (const q of b.decor) if (q.fine) { if (!q.band) B.poly(q.pts, q.col); if (q.em) { if (rooms && q.win) wglNight(v, q, 399); else E.poly(q.pts, q.em); } }
  });
  for (const q of D.barrier) add(q.x, q.y, B => { B.obj(q.x, q.y, low ? 120 : 330); nightBarrier(q, B.box); });
  for (const w of D.rwalls) add(w.x, w.y, B => { B.obj(w.x, w.y, 600); B.poly(w.p, 'rgb(158,154,146)'); });
  for (const l of D.lamps) add(l.x, l.y, (B, E) => {
    B.obj(l.x, l.y, low ? 200 : 399); nightLamp(l, B.box);
    E.obj(l.x, l.y, 330); E.pool(l.lx, l.ly, 16, [255, 190, 112], 130);
  });
  for (const s of D.signs) add(s.x, s.y, (B, E) => { E.obj(s.x, s.y, 260); E.pool(s.x, s.y, 6 + s.r * 0.7, s.col, 70); });
  for (const g of D.props) add(g.x, g.y, (B, E) => {
    B.obj(g.x, g.y, 399);
    for (const b of g.boxes) B.box(...b);
    for (const q of g.polys) B.poly(q.pts, q.col);
    if (g.polys.some(q => q.em)) { E.obj(g.x, g.y, 399); for (const q of g.polys) if (q.em) E.poly(q.pts, q.em); }
  });
  return [...M.values()];
}
function nightCellBake(c) {
  const B = glsBuilder(), E = glsBuilder(), v = [];
  GLS_REC = null;
  withRegion(nightRegion(), () => { for (const f of c.fns) f(B, E, v); });
  if (v.length) c.wn = wglUpload(c.x, c.y, v, NIGHT_NEAR() + 60);
  for (const ch of B.chunks.values()) { glsUpload(ch); GLS.chunks.push(ch); c.ch = ch; }
  for (const ch of E.chunks.values()) { glsUpload(ch); c.em = ch; }
  c.done = true;
}
function nightFreeEm(ch) { if (ch && GLT.gl) for (const p of ch.parts) { GLT.gl.deleteBuffer(p.vb); GLT.gl.deleteBuffer(p.ib); } }
function nightCellsStep(low) {
  const R = nightRegion(), C = NCITY.cells;
  if (!R || !C) return;
  const box = boxDist(R, CAMX, CAMY);
  if (box > NIGHT_NEAR() + 700) {   // well away: let it all go again
    if (C.some(c => c.done)) for (const c of C) {
      if (!c.done) continue;
      const i = GLS.chunks.indexOf(c.ch); if (i >= 0) GLS.chunks.splice(i, 1);
      nightFreeEm(c.ch); nightFreeEm(c.em); wglFree(c.wn); c.ch = c.em = c.wn = null; c.done = false;
    }
    return;
  }
  if (box > NIGHT_NEAR() + 200) return;
  // nearest first, within a few milliseconds a frame; what stands right in front of you at once
  const t0 = performance.now(), budget = low ? 1.5 : 3, cx = Math.cos(CAMYAW), sy = Math.sin(CAMYAW);
  for (;;) {
    let best = null, bd = NIGHT_NEAR() + 150;
    for (const c of C) if (!c.done) { const dx = c.x - CAMX, dy = c.y - CAMY, d = Math.hypot(dx, dy) - (dx * cx + dy * sy > -60 ? 100 : 0); if (d < bd) { bd = d; best = c; } }
    if (!best || (bd > 90 && performance.now() - t0 > budget)) return;
    nightCellBake(best);
  }
}
// The skyline from afar: each block as a hazy box, and a scatter of lit windows on it for the night. Called while the
// world's scenery is baked (360), which also throws the old cells away
function nightBakeFar(B) {
  if (NCITY.cells) for (const c of NCITY.cells) { nightFreeEm(c.em); wglFree(c.wn); }
  nightFreeEm(NCITY.far);
  NCITY.cells = nightCellList(); NCITY.far = null;
  const E = glsBuilder(), rnd = seeded(99), hz = [176, 190, 206], mix = c => { const q = glsCol(c); return rgbS(...q.map((v, i) => v + (hz[i] - v) * 0.5)); };
  for (const b of NIGHT.buildings) {
    if (b.h < 14) continue;
    const cp = {x: b.x, y: b.y, hx: b.hx, hy: b.hy}, w = b.w / 2 - 1.5, d = b.d / 2 - 1.5, rx = -b.hy, ry = b.hx;
    B.obj(b.x, b.y, 1900);
    B.box(cp, -w, w, -d, d, b.z0 || 0, b.h - 1, mix(b.side), mix(b.top), mix(b.end));
    E.obj(b.x, b.y, 1900);
    for (const [ux, uy, vx, vy, off, half] of [[rx, ry, b.hx, b.hy, d, w], [-rx, -ry, b.hx, b.hy, d, w], [b.hx, b.hy, rx, ry, w, d], [-b.hx, -b.hy, rx, ry, w, d]]) for (let z = 8; z < b.h - 5; z += 7.2) {
      const P = (s, h, o = 1) => [b.x + ux * (off + o) + vx * s, b.y + uy * (off + o) + vy * s, h];
      if (!b.raw) B.poly([P(-half, z, 0.7), P(half, z, 0.7), P(half, z + 3.4, 0.7), P(-half, z + 3.4, 0.7)], mix('rgb(92,108,124)'));   // (every other floor's glass: all that shows from there)
      for (let a = -half + 1; a < half - 2.4; a += 4.6) if (rnd() < 0.28) E.poly([P(a, z + 0.5), P(a + 2.4, z + 0.5), P(a + 2.4, z + 2.7), P(a, z + 2.7)], rnd() < 0.7 ? 'rgb(255,212,138)' : 'rgb(176,208,255)');
    }
  }
  // (its chunks are drawn as one list; they carry their own reach)
  const parts = []; for (const ch of E.chunks.values()) { glsUpload(ch); parts.push(...ch.parts); }
  NCITY.far = {parts};
}
// What glows after dark, over the graded picture: into the cleared canvas against the world's depth, added on top
function nightEmissive() {
  const k = nightDark(), R = nightRegion();
  if (k <= 0.02 || !R || boxDist(R, CAMX, CAMY) >= 450) NIGHT_LAMPS.length = 0;
  if (k <= 0.02 || SHOWCASE || !R || !NCITY.cells || !glsOn() || boxDist(R, CAMX, CAMY) > 1900) return;
  const gl = GLT.gl, L = GLS.loc, c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), near = boxDist(R, CAMX, CAMY) < 450;
  if (near) withRegion(R, glsNightGlows);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(GLS.prog);
  tiltGL(gl, GLS.prog); gl.uniform3f(L.cam, CAMX, CAMY, CAMZ); gl.uniform2f(L.cs, c, s); gl.uniform1f(L.F, F); gl.uniform2f(L.ctr, VW / 2, HOR); gl.uniform2f(L.size, VW, VH);
  gl.uniform2f(L.roll, Math.cos(VIEW_ROLL), Math.sin(VIEW_ROLL)); gl.uniform2f(L.slice, 0, 1e9);
  if (L.sh) gl.uniform1f(L.sh.uShK, 0);
  gl.enableVertexAttribArray(L.pos); gl.enableVertexAttribArray(L.col); gl.enableVertexAttribArray(L.c);
  const attribs = () => { gl.vertexAttribPointer(L.pos, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(L.col, 4, gl.UNSIGNED_BYTE, true, 28, 12); gl.vertexAttribPointer(L.c, 3, gl.FLOAT, false, 28, 16); };
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.disable(gl.CULL_FACE);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -6);
  const draw = p => {
    gl.bindBuffer(gl.ARRAY_BUFFER, p.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.ib); attribs();
    if (p.nO + p.nT) gl.drawElements(gl.TRIANGLES, p.nO + p.nT, gl.UNSIGNED_SHORT, 0);
  };
  if (NCITY.far) for (const p of NCITY.far.parts) draw(p);
  for (const q of NCITY.cells) {
    if (!q.em) continue;
    const dx = q.x - CAMX, dy = q.y - CAMY;
    if (dx * c + dy * s < -91 || Math.hypot(dx, dy) > q.em.reach + 91) continue;
    for (const p of q.em.parts) draw(p);
  }
  gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.blendFunc(gl.ONE, gl.ONE);
  if (near && GLS.glowN) { gl.bindBuffer(gl.ARRAY_BUFFER, GLS.glow); attribs(); gl.drawArrays(gl.TRIANGLES, 0, GLS.glowN); }
  GLS.glowN = 0; NIGHT_LAMPS.length = 0;
  gl.depthMask(true);
  gl.disableVertexAttribArray(L.pos); gl.disableVertexAttribArray(L.col); gl.disableVertexAttribArray(L.c);
  gl.disable(gl.BLEND);
  wglDraw(NCITY.cells.map(q => q.wn));   // the lit windows, a room behind each
  wglAdd(k);
}
// The cars up on the overpasses: simple shapes above the parapets (their lamps come from nightViaLights after dark)
const NIGHT_VIA_PAINT = ['#b8b4aa', '#8a2f2a', '#2f4a6e', '#d8d4ca', '#3a3d42', '#5a6b52', '#7a8a96'];
function nightViaCars(items, dist) {
  const now = performance.now() / 1000;
  for (const v of NIGHT_VIA) for (const dir of [-1, 1]) for (let i = 0; i < 14; i++) {
    const t = (((now * 24 * dir + i * v.len / 14 + (dir > 0 ? 40 : 0)) % v.len) + v.len) % v.len, o = dir * (2 + (i % 2) * 3.5);
    if (t < 4 || t > v.len - 4) continue;
    const x = v.ax + v.dx * t - v.dy * o, y = v.ay + v.dy * t + v.dx * o, d = dist(x, y);
    if (d > (LOWG() ? 160 : 320)) continue;
    const z = v.z0 + (v.z1 - v.z0) * t / v.len + 1.1 - elev(x, y), col = NIGHT_VIA_PAINT[(i * 3 + (dir > 0 ? 1 : 0)) % 7], cp = {x, y, hx: v.dx * dir, hy: v.dy * dir};
    glcItem(items, d, x, y, () => queued(() => {
      drawBox(cp, -2.2, 2.2, -0.85, 0.85, z + 0.35, z + 0.95, col, tint(col, 0.1), tint(col, -0.15), null);
      drawBox(cp, -1.2, 0.8, -0.72, 0.72, z + 0.95, z + 1.45, '#26303a', col, '#1e262e', null);
    }));
  }
}
// ---- The city's traffic in the open world (180's trafficStep, run in the city's frame while you are near)
function nightWorldStep(dt) {
  const R = nightRegion();
  NIGHT_TUNNEL = false;
  if (!R) return;
  const me = wlMe();
  if (boxDist(R, me.x, me.y) > 450) { S.ntr = null; return; }
  NIGHT_TUNNEL = nightTunnelAt(me.x, me.y);
  withRegion(R, () => { trafficStep(dt); nightGates(me); });   // (and in and out by the county roads: 364)
}
// On an ordinary day they signal the way they mean to go, stay on their own side and now and then ease off
function nightCalmWhim(t) {
  const r = Math.random(), ow = nightOneWay(t.u);
  if (r < 0.4) {
    t.laneT = ow ? NIGHT_LANES[Math.floor(Math.random() * 4)] : t.dir * (Math.abs(t.laneT) < 3 ? 5.6 : 1.9);
    if (!ow) t.home = t.laneT;
    t.blink = Math.sign((t.laneT - t.lat) * t.dir); t.blinkT = t.blink ? 2.4 : 0;
  } else if (r < 0.52) { t.vT = t.cruise * 0.7; t.modeT = 3 + Math.random() * 3; }
  t.ev = 6 + Math.random() * 12;
}
// How fast a car wants to go with you about: slowing for the corner ahead (about 0.45 g), and behind you, stopping if you
// stand in its lane (a horn if you stay there)
function nightManners(t, want, me, dt) {
  const L = ROUTE_LEN, ah = 6 + t.v * 1.3, p = pointAt((((t.u + t.dir * ah) % L) + L) % L), ang = Math.abs(wrapA(Math.atan2(p.dy, p.dx) - Math.atan2(t.hy || 0, t.hx || 1)));
  if (ang > 0.05 && t.hx !== undefined) want = Math.min(want, Math.max(5, Math.sqrt(4.5 * ah / ang)) * WD.bend * WD.slow);
  if (t.x === undefined) return want;
  if (t.dir > 0) for (const o of WL.cars) if (o.out && o.out.k === 'night') { const g = wrapGap(o.out.u - o.turn.L + o.turn.s - t.u, L); if (g > 0 && g < 12 + t.v && t.lat < 3.8) want = Math.min(want, g < 9 ? 0 : o.v); }   // (a county car on its way in ahead: 364)
  const ex = me.x - t.x, ey = me.y - t.y, c = Math.cos(t.h), s = Math.sin(t.h), al = ex * c + ey * s, sd = -ex * s + ey * c;
  if (al > 0 && al < 45 && Math.abs(sd) < (me.foot ? 1.5 : 1.9)) {
    const v = me.foot ? 0 : Math.max(0, me.v * Math.cos(S.h - t.h));
    want = Math.min(want, al < 7.5 ? 0 : v + (al - 9) * 0.6);
    if (t.v < 1 && al < 13) { t.wait = (t.wait || 0) + dt; if (t.wait > 2) { wlHorn(t.x + GOX, t.y + GOY, 0.3 + Math.random() * 0.4); t.wait = -3 - Math.random() * 3; } }
  } else t.wait = 0;
  return want;
}
