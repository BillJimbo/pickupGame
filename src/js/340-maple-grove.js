/* ---------- Maple Grove: the suburb's houses, park, school, church, trees and minimap ---------- */
// Rebuilt 2026-12-20 (the streets are in 040, MG_LINES). Houses line both sides of every street, curving ones and the
// cul-de-sacs' turning circles too, 15 m back from the middle of the road, each facing it with a driveway and a mailbox,
// spaced by their footprint and kept clear of the cross streets. Four styles (`st`): a ranch, a two-story colonial, a
// ranch with a front porch, a two-story with a porch; half have a garage. A house carries its own road frame (center
// point, along-street and toward-house directions) so deliveries find the box out front. Gino's second shop takes three
// lots on Elm St. Maple Grove Park (the pond, paths, playground, ball field, a gazebo), Maple Grove Elementary with its
// soccer field and school bus, and Grove Community Church with its lot.
const MG_WALLS = ['#d8cdb4', '#b9c4cc', '#c9b79a', '#a9b98e', '#d6b8a8', '#e8e4da', '#9fb3c8', '#c99a9a', '#bfae88', '#cfc3a0', '#f0ece0', '#8fa6a0'];
const MG_ROOFS = ['#5a3d33', '#3e3e44', '#6b5440', '#4a3a2e', '#55402f', '#36383c', '#2e3a4a', '#5a4a3a'];
// The footprint pieces of a house in its own frame (u along the street, v back from it), as drawHouse builds it
const houseRects = h => {
  const r = [[-4.3, 4.3, -3.8, 3.8]];
  if (h.garage) r.push([3.9, 7.8, -3.2, 3.2]);
  if (h.st === 2 || h.st === 3) r.push([-4.1, 4.1, -5.7, -3.8]);
  return r;
};
const SUBURB = (() => {
  const rnd = seeded(4242), segs = SUBURB_SEGS, SET = 15, houses = [], sites = [];
  const shopC = {x: 250, y: 200};
  const shop = {x: shopC.x, y: shopC.y + 16.5, dx: 1, dy: 0, road: {cx: shopC.x, cy: shopC.y, dx: 1, dy: 0, rx: 0, ry: 1}};
  const taken = [{x: shop.x, y: shop.y, dx: 1, dy: 0, hw: 16, hd: 8}];
  // the church, facing Oak St, and the school, facing Birch St at the head of 2nd Ave
  sites.push({kind: 'church', x: 345, y: 124, dx: 1, dy: 0, rects: [[-7.2, 7.2, -17.5, 15]]});
  sites.push({kind: 'school', x: 100, y: 325, dx: 1, dy: 0, rects: [[-42, 42, -12, 12], [-8, 8, -15.5, -12]]});
  sites.push({kind: 'park', x: 400, y: 400, dx: 1, dy: 0, rects: [[-53.2, -46.8, 51.8, 58.2], [52, 64, -34.5, -30.5]]});   // (the gazebo, the backstop)
  sites.push({kind: 'pond', x: MG_POND.x, y: MG_POND.y, r: MG_POND.r - 0.5, what: 'pond'});
  for (const S of sites) if (S.rects) taken.push({x: S.x, y: S.y, dx: S.dx, dy: S.dy, hw: S.kind === 'school' ? 44 : 9, hd: S.kind === 'school' ? 16 : 18});
  const keepOut = [MG_PARK, MG_SCHOOL, MG_CHURCH_LOT];
  const fits = f => {
    for (const p of footPts(f)) { if (townClear(segs, p[0], p[1]) < 8.6) return false; for (const r of keepOut) if (inRect(r, p[0], p[1], 1.5)) return false; }
    for (const t of taken) if (Math.abs(t.x - f.x) < 60 && Math.abs(t.y - f.y) < 60 && footHit(t, f, 0.8)) return false;
    return true;
  };
  const house = (x, y, dx, dy, road, addr) => {
    const st = rnd() < 0.42 ? 0 : rnd() < 0.5 ? 1 : rnd() < 0.6 ? 2 : 3, garage = rnd() < 0.55;
    const f = {x: x + dx * 1.7, y: y + dy * 1.7, dx, dy, hw: 6.4, hd: 5};   // (the garage side makes it off-center)
    if (!fits(f)) return false;
    houses.push({x, y, dx, dy, addr, st, garage, du: 5.8, col: MG_WALLS[Math.floor(rnd() * MG_WALLS.length)], roof: MG_ROOFS[Math.floor(rnd() * MG_ROOFS.length)],
      trim: rnd() < 0.5 ? '#f2eee4' : '#ffffff', shut: ['#2e3a4a', '#3a4a32', '#5a2a2a', '#2a2a2a', '#4a3a2a'][Math.floor(rnd() * 5)], road});
    taken.push(f);
    return true;
  };
  for (const L of MG_LINES) {
    const len = tlineLen(L);
    for (const side of [1, -1]) {
      let u = 9, n = 0;
      while (u < len - 9) {
        const p = tlinePt(L, u), dx = p.dx * side, dy = p.dy * side, rx = -dy, ry = dx;
        const num = Math.round((u * 1.1 + 100) / 2) * 2 + (side > 0 ? 1 : 0);
        if (house(p.x + rx * SET, p.y + ry * SET, dx, dy, {cx: p.x, cy: p.y, dx, dy, rx, ry}, `${num} ${L.name}`)) { u += 19 + rnd() * 5; n++; } else u += 2.5;
      }
    }
    if (L.ring) {   // round the turning circle, each facing its middle
      const Rg = L.ring; let n = 1;
      for (let a = 0; a < Math.PI * 2; a += 0.42) {
        const cx = Math.cos(a), cy = Math.sin(a), dx = cy, dy = -cx;   // (the house's v axis, (-dy, dx), points out from the middle)
        const road = {cx: Rg.cx + cx * Rg.R, cy: Rg.cy + cy * Rg.R, dx, dy, rx: cx, ry: cy};
        if (house(Rg.cx + cx * (Rg.R + SET), Rg.cy + cy * (Rg.R + SET), dx, dy, road, `${n * 2 + 1} ${L.name}`)) n++;
      }
    }
  }
  return {houses, shop, sites, n: SUBURB_N, gap: SUBURB_GAP, bounds: [-90, -90, 590, 590]};
})();
// The town a map or a delivery belongs to (Maple Grove or Downtown), and the house or building nearest a spot in it
const townFor = map => map === 'city' ? CITY : map === 'suburb' ? SUBURB : null;
const townHouse = (T, at) => (T.houses || T.buildings).reduce((b, h) => Math.hypot(h.x - at[0], h.y - at[1]) < Math.hypot(b.x - at[0], b.y - at[1]) ? h : b);
// Tree spots: one or two in most yards (behind the house, sometimes one out front), the park's, a row round the school's
// field, and a scatter round the edge of town. [x, y, pine]
let MG_TREES = null;
function mgTreeSpots() {
  if (MG_TREES) return MG_TREES;
  const rnd = seeded(77), out = [], segs = SUBURB_SEGS;
  const ok = (x, y, m) => {
    if (townClear(segs, x, y) < 7.5) return false;
    if (Math.hypot(x - MG_POND.x, y - MG_POND.y) < MG_POND.r + 9) return false;
    for (const [a, b] of MG_PATHS) if (segDist(x, y, a[0], a[1], b[0], b[1]) < 3.5) return false;
    if (Math.hypot(x - MG_PLAY.x, y - MG_PLAY.y) < MG_PLAY.r + 5 || Math.hypot(x - MG_DIAMOND.x, y - MG_DIAMOND.y) < 26) return false;
    if (inRect(MG_FIELD, x, y, 3) || inRect(MG_CHURCH_LOT, x, y, 2) || inRect({x0: 52, y0: 305, x1: 148, y1: 345}, x, y)) return false;
    for (const h of SUBURB.houses) if (Math.abs(h.x - x) < 12 && Math.abs(h.y - y) < 12) { const ex = x - h.x, ey = y - h.y, u = ex * h.dx + ey * h.dy, v = -ex * h.dy + ey * h.dx; if (u > -5.5 && u < 9 && v > -7 && v < 5) return false; }
    for (const s of SUBURB.sites) if (s.rects && Math.hypot(s.x - x, s.y - y) < 60) { const ex = x - s.x, ey = y - s.y, u = ex * s.dx + ey * s.dy, v = -ex * s.dy + ey * s.dx; for (const r of s.rects) if (u > r[0] - 3 && u < r[1] + 3 && v > r[2] - 3 && v < r[3] + 3) return false; }
    if (Math.hypot(x - SUBURB.shop.x, y - SUBURB.shop.y) < 14) return false;
    for (const t of out) if (Math.abs(t[0] - x) < m && Math.abs(t[1] - y) < m) return false;
    return true;
  };
  const put = (x, y, m = 5, pine = rnd() < 0.22) => { if (ok(x, y, m)) out.push([x, y, pine]); };
  for (const h of SUBURB.houses) {
    const at = (u, v) => [h.x + h.dx * u - h.dy * v, h.y + h.dy * u + h.dx * v];
    if (rnd() < 0.85) put(...at(-6 + rnd() * 12, 10 + rnd() * 4));
    if (rnd() < 0.4) put(...at(-4 + rnd() * 8, 13 + rnd() * 3));
    if (rnd() < 0.35) put(...at(-7, -6.5));
  }
  for (let k = 0; k < 140; k++) put(MG_PARK.x0 + 6 + rnd() * 188, MG_PARK.y0 + 6 + rnd() * 188, 9);
  for (let x = 30; x <= 170; x += 12) put(x, 399 - rnd() * 1.5, 6, false);
  for (let k = 0; k < 90; k++) { const a = rnd() * Math.PI * 2, r = 330 + rnd() * 120; put(250 + Math.cos(a) * r, 250 + Math.sin(a) * r, 6); }
  return (MG_TREES = out);
}
function suburbTrees() {
  const rnd = seeded(91);
  return mgTreeSpots().map(([x, y, pine]) => {
    const w = 3 + rnd() * 2.5, g = ['#3f6b34', '#4c7d3c', '#2f5a2a', '#58823a'][Math.floor(rnd() * 4)];
    return makeTree(x, y, pine, rnd, {x0: x - w / 2, x1: x + w / 2, y0: y - w / 2, y1: y + w / 2, h: 6 + rnd() * 6, c1: g, c2: tint(g, -0.15)});
  });
}
// A point in a road frame: du along the street, off toward the house side
const atRoad = (rd, du, off) => ({x: rd.cx + rd.dx * du + rd.rx * off, y: rd.cy + rd.dy * du + rd.ry * off});
// Ground layer: a driveway up to every nearby house (beside it, to the garage), and to Gino's
function drawSuburbMarks() {
  for (const h of SUBURB.houses.concat([SUBURB.shop])) {
    if (Math.hypot(h.x - CAMX, h.y - CAMY) > 110) continue;
    const du = h.du || 0, a = atRoad(h.road, du, CFG.RW + 2.2), b = atRoad(h.road, du, Math.hypot(h.x - h.road.cx, h.y - h.road.cy) - 3.2);
    lotPaint(a.x, a.y, b.x, b.y, 3, '#7d7a74');
  }
}
// The park, the school and the church: boxes in each one's frame, like the houses
function drawMGSite(s) {
  queued(() => {
    const cp = {x: s.x, y: s.y, hx: s.dx, hy: s.dy};
    const B = (u0, u1, v0, v1, z0, z1, c) => drawBox(cp, u0, u1, v0, v1, z0, z1, c, tint(c, 0.12), tint(c, -0.12), null);
    const G = (u0, u1, v0, v1, z0, z1) => drawBox(cp, u0, u1, v0, v1, z0, z1, '#1c2630', '#1c2630', '#2a3440', null);
    if (s.kind === 'church') {   // a white clapboard church: the nave under a stepped roof, tall windows, the tower and its spire
      const w = '#ece6d8', rf = '#3e3e44';
      B(-6.5, 6.5, -11, 15, 0, 7, w);
      for (let k = 0; k < 4; k++) B(-6.9 + k * 1.6, 6.9 - k * 1.6, -11.3, 15.3, 7 + k * 0.9, 7.9 + k * 0.9, rf);
      for (const v of [-6, -1, 4, 9]) for (const u of [-6.56, 6.5]) drawBox(cp, u, u + 0.06, v - 0.6, v + 0.6, 2, 5.4, '#3a4a6a', '#3a4a6a', '#2a3a5a', null);
      B(-2.6, 2.6, -16.8, -11, 0, 12.5, w);
      drawBox(cp, -1.1, 1.1, -16.86, -16.8, 0, 3.2, '#6b3a24', '#6b3a24', '#5a2e1c', null);
      drawBox(cp, -0.7, 0.7, -16.86, -16.8, 8.6, 10.4, '#2a2a2a', '#2a2a2a', '#2a2a2a', null);   // the belfry's opening
      B(-2.9, 2.9, -17.1, -10.7, 12.5, 13.1, rf);
      for (let k = 0; k < 5; k++) { const s2 = 2.2 - k * 0.45; B(-s2, s2, -13.9 - s2, -13.9 + s2, 13.1 + k * 2.2, 15.3 + k * 2.2, rf); }
      B(-0.06, 0.06, -13.96, -13.84, 24, 25.8, '#d8c070'); B(-0.5, 0.5, -13.96, -13.84, 25, 25.14, '#d8c070');   // the cross
    } else if (s.kind === 'school') {   // a long one-story brick school with window bands, an entrance canopy, the flagpole, a bus
      const br = '#9b5a3f';
      B(-42, 42, -12, 12, 0, 6, br);
      for (const [a, b] of [[-40, -9], [9, 40]]) G(a, b, -12.2, -12, 2.2, 4.4);
      B(-42.3, 42.3, -12.3, 12.3, 6, 6.8, '#d8d3c6');
      B(-8, 8, -12, 12, 0, 8.4, tint(br, -0.06)); B(-8.3, 8.3, -12.3, 12.3, 8.4, 9.2, '#d8d3c6');
      G(-2.4, 2.4, -12.2, -12, 0, 2.8);
      drawBox(cp, -5, 5, -15.5, -12, 3.0, 3.35, '#2c4f7a', '#3a5f8a', '#1e3a60', null);
      for (const u of [-4.7, 4.7]) B(u - 0.1, u + 0.1, -15.4, -15.2, 0, 3.0, '#d8d8d8');
      drawBox(cp, -6, 6, -12.3, -12.2, 6.9, 8.1, '#2c4f7a', '#2c4f7a', '#1e3a60', null);   // the name board
      B(-14.1, -13.9, -20.1, -19.9, 0, 10, '#d8d8d8');
      drawBox(cp, -13.9, -11.3, -20.03, -19.97, 8.4, 10, '#b8202a', '#b8202a', '#9a1a22', null);
      drawBox(cp, -13.9, -12.7, -20.05, -19.95, 9.2, 10, '#24386a', '#24386a', '#1a2a50', null);
      // the school bus, parked beside the building
      const bu = 50, bv = -4;
      drawBox(cp, bu - 5.6, bu + 5.6, bv - 1.25, bv + 1.25, 0.5, 3.1, '#f2b81c', '#f8c838', '#d89c10', null);
      G(bu - 4.8, bu + 3.6, bv - 1.3, bv + 1.3, 1.9, 2.7);
      drawBox(cp, bu - 5.6, bu + 5.6, bv - 1.3, bv + 1.3, 1.3, 1.45, '#1a1a1a', '#1a1a1a', '#1a1a1a', null);
      for (const u of [bu - 3.8, bu + 3.6]) for (const v of [bv - 1.15, bv + 1.15]) B(u - 0.5, u + 0.5, v - 0.15, v + 0.15, 0, 0.95, '#1e1e1e');
      // soccer goals at the field's ends, and swings by the building
      for (const gu of [-66, 66]) {
        const gx = gu > 0 ? 0.6 : -0.6;
        for (const v of [43 - 3.6, 43 + 3.6]) B(gu - 0.06, gu + 0.06, v - 0.06, v + 0.06, 0, 2.4, '#f4f4f4');
        B(gu - 0.06, gu + 0.06, 43 - 3.6, 43 + 3.6, 2.34, 2.46, '#f4f4f4');
        B(Math.min(gu, gu + gx * 2), Math.max(gu, gu + gx * 2), 43 - 3.6, 43 + 3.6, 0, 0.06, '#e8e8e8');
      }
      for (const v of [22, 26]) B(-30.1, -29.9, v - 0.1, v + 0.1, 0, 2.6, '#c84a2a');
      B(-30.1, -29.9, 22, 26, 2.5, 2.65, '#c84a2a');
      for (const v of [23.2, 24.8]) B(-30.3, -29.7, v - 0.25, v + 0.25, 0.5, 0.58, '#2a2a2a');
    } else if (s.kind === 'park') {   // the playground, the ball field's backstop and benches, a white gazebo by the pond
      const pu = MG_PLAY.x - s.x, pv = MG_PLAY.y - s.y;
      for (const u of [pu - 4.5, pu - 1]) B(u - 0.08, u + 0.08, pv - 0.08, pv + 0.08, 0, 2.6, '#c84a2a');   // swings
      B(pu - 4.6, pu - 0.9, pv - 0.08, pv + 0.08, 2.5, 2.66, '#c84a2a');
      for (const u of [pu - 3.6, pu - 1.9]) B(u - 0.25, u + 0.25, pv - 0.15, pv + 0.15, 0.5, 0.58, '#2a2a2a');
      B(pu + 1.5, pu + 4.5, pv - 1.5, pv + 1.5, 0, 0.12, '#8a5a2a');   // the climbing frame and the slide
      for (const [a, c] of [[1.5, -1.5], [4.5, -1.5], [1.5, 1.5], [4.5, 1.5]]) B(pu + a - 0.08, pu + a + 0.08, pv + c - 0.08, pv + c + 0.08, 0, 2.2, '#2c5a9a');
      B(pu + 1.4, pu + 4.6, pv - 1.6, pv + 1.6, 1.4, 1.55, '#d8b040'); B(pu + 1.4, pu + 4.6, pv - 1.6, pv + 1.6, 2.2, 2.4, '#c84a2a');
      for (let k = 0; k < 5; k++) B(pu + 1.8, pu + 2.6, pv + 1.6 + k * 0.7, pv + 2.3 + k * 0.7, 1.4 - k * 0.3, 1.55 - k * 0.3, '#e8c040');
      const du = MG_DIAMOND.x - s.x, dv = MG_DIAMOND.y - s.y + 18;   // the backstop behind home plate
      for (let k = -2; k <= 2; k++) B(du + k * 2.4 - 0.06, du + k * 2.4 + 0.06, dv - 0.06 + Math.abs(k) * -0.8, dv + 0.06 + Math.abs(k) * -0.8, 0, 3.6, '#7a7a7a');
      for (let k = -2; k < 2; k++) drawBox(cp, du + k * 2.4, du + k * 2.4 + 2.4, dv - 0.04 - Math.abs(k + 0.5) * 0.8, dv + 0.04 - Math.abs(k + 0.5) * 0.8, 0.3, 3.5, '#9a9a9a', '#9a9a9a', '#8a8a8a', null);
      // the gazebo: a white octagon on a deck, posts, a roof in steps
      const gu = -50, gv = 55;
      B(gu - 3.2, gu + 3.2, gv - 3.2, gv + 3.2, 0, 0.45, '#e8e4da');
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, x = gu + Math.cos(a) * 2.9, y = gv + Math.sin(a) * 2.9; B(x - 0.09, x + 0.09, y - 0.09, y + 0.09, 0.45, 3, '#f4f2ec'); }
      for (let k = 0; k < 4; k++) { const r = 3.6 - k * 0.85; B(gu - r, gu + r, gv - r, gv + r, 3 + k * 0.45, 3.45 + k * 0.45, k ? '#4a5a4a' : '#f4f2ec'); }
      // benches along the paths, facing the pond
      for (const [x, y] of [[384, 397], [407, 360], [380, 456], [470, 410], [455, 478], [398, 476]]) {
        const a = Math.atan2(MG_POND.y - y, MG_POND.x - x), bp = {x, y, hx: Math.sin(a), hy: -Math.cos(a)};
        drawBox(bp, -1, 1, -0.25, 0.25, 0.42, 0.5, '#6b4a2e', '#7a5636', '#5a3c24', null);
        drawBox(bp, -1, 1, 0.2, 0.28, 0.5, 0.95, '#6b4a2e', '#7a5636', '#5a3c24', null);
        for (const u of [-0.85, 0.85]) drawBox(bp, u - 0.05, u + 0.05, -0.22, 0.22, 0, 0.42, '#2a2a2a', '#333', '#222', null);
      }
    }
  });
}
// Everything standing in Maple Grove, for the graphics chip's baked scenery or the Classic painter
function suburbBake(B, low) {
  for (const h of SUBURB.houses) { B.obj(h.x, h.y, low ? 140 : 300); drawHouse(h, h.col, h.roof, h.garage); }
  for (const s of SUBURB.sites) if (s.kind !== 'pond') { B.obj(s.x, s.y, s.kind === 'church' ? 399 : 300); drawMGSite(s); }
  B.obj(SUBURB.shop.x, SUBURB.shop.y, 399); drawShop(SUBURB.shop);
  for (const A of mgStops().arms) { B.obj(A.sx, A.sy, low ? 90 : 160); drawStopSign(A); }
}
function addSuburbItems(items, dist) {
  for (const h of SUBURB.houses) {
    const d = dist(h.x, h.y);
    if (d < 140 && !hiddenByTerrain(h.x, h.y)) items.push({d, fn: () => drawHouse(h, h.col, h.roof, h.garage)});
  }
  for (const s of SUBURB.sites) { if (s.kind === 'pond') continue; const d = dist(s.x, s.y); if (d < 220) items.push({d, fn: () => drawMGSite(s)}); }
  for (const A of mgStops().arms) { const d = dist(A.sx, A.sy); if (d < 120) items.push({d, fn: () => drawStopSign(A)}); }
  const sh = SUBURB.shop, ds = dist(sh.x, sh.y);
  if (ds < 300) items.push({d: ds, fn: () => drawShop(sh)});
}
// The minimap, top right under the delivery panel: the streets, Gino's, the next drop and you (an arrow, north up)
function drawMinimap() {
  const {size, x0, y0} = mapBox(170, 0.2);
  const T = isWillow() ? willowData() : townFor(MAP_KIND) || SUBURB, pad = 14;
  const [bx0, by0, bx1, by1] = T.bounds || [0, 0, (T.n - 1) * T.gap, (T.n - 1) * T.gap], k = (size - pad * 2) / Math.max(bx1 - bx0, by1 - by0);
  const ox = x0 + pad + ((size - pad * 2) - (bx1 - bx0) * k) / 2, oy = y0 + pad + ((size - pad * 2) - (by1 - by0) * k) / 2;
  const P = (x, y) => [ox + (x - bx0) * k, oy + (y - by0) * k];
  ctx.fillStyle = 'rgba(22,19,15,.88)'; ctx.strokeStyle = '#3d3528'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.rect(x0, y0, size, size); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#6a6256'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const g of SEGS) { const a = P(g.ax, g.ay), b = P(g.bx, g.by); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  const dot = (x, y, r, col) => { const p = P(x, y); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill(); };
  if (T.shop) dot(T.shop.x, T.shop.y, 4, '#95c46e');
  if (RACE !== null && RS && !S.finished && RS.spots[RS.drop]) {
    const h = RS.spots[RS.drop].house, pulse = 4 + 2 * Math.sin(performance.now() / 180);
    dot(h.x, h.y, pulse, '#f0a93a');
  }
  for (const [N, q] of netVisible()) { dot(q.x, q.y, 5, '#111'); dot(q.x, q.y, 4, ogDot(N) || '#e8e4da'); }   // online: the other players
  const p = P(S.x, S.y), c = Math.cos(S.h), sn = Math.sin(S.h);
  ctx.fillStyle = '#eae2cf'; ctx.beginPath();
  ctx.moveTo(p[0] + c * 7, p[1] + sn * 7); ctx.lineTo(p[0] - c * 4 - sn * 4, p[1] - sn * 4 + c * 4); ctx.lineTo(p[0] - c * 4 + sn * 4, p[1] - sn * 4 - c * 4);
  ctx.closePath(); ctx.fill();
}
// Maple Grove's junctions and a stop sign on every street coming into each (all-way stops, as in most American
// suburbs). Worked out once from MG_LINES: crossings, and a street's end on another; then for each street through a
// junction, an arm each way it carries on for 12 m or more. Each arm: the junction (x, y), its direction away from the
// junction (dx, dy, taken 6 m out so curves aim right), and the sign at the right-hand curb of the traffic coming in.
let MG_STOPS = null;
function mgStops() {
  if (MG_STOPS) return MG_STOPS;
  const nodes = [], W = 4;
  const add = (x, y) => { if (!nodes.some(n => Math.hypot(n.x - x, n.y - y) < 6)) nodes.push({x, y}); };
  const near = (L, x, y) => {   // the nearest point of a street to (x, y): distance and distance along
    let best = {d: 1e9, u: 0}, cu = 0;
    for (let i = 0; i + 1 < L.pl.length; i++) {
      const [ax, ay] = L.pl[i], [bx, by] = L.pl[i + 1], l = Math.hypot(bx - ax, by - ay) || 0.01, dx = (bx - ax) / l, dy = (by - ay) / l;
      const t = clamp((x - ax) * dx + (y - ay) * dy, 0, l), d = Math.hypot(ax + dx * t - x, ay + dy * t - y);
      if (d < best.d) best = {d, u: cu + t};
      cu += l;
    }
    return best;
  };
  MG_LINES.forEach((A, i) => MG_LINES.forEach((B, j) => {
    if (i === j) return;
    for (const P of [A.pl[0], A.pl[A.pl.length - 1]]) if (near(B, P[0], P[1]).d < 3) add(P[0], P[1]);
    if (i < j) for (let k = 0; k + 1 < A.pl.length; k++) for (let m = 0; m + 1 < B.pl.length; m++) {
      const p = A.pl[k], q = A.pl[k + 1], r = B.pl[m], s = B.pl[m + 1];
      const d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]); if (Math.abs(d) < 1e-6) continue;
      const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d, w = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d;
      if (t >= 0 && t <= 1 && w >= 0 && w <= 1) add(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t);
    }
  }));
  const arms = [];
  for (const n of nodes) for (const L of MG_LINES) {
    const q = near(L, n.x, n.y), len = tlineLen(L);
    if (q.d > 3) continue;
    for (const sg of [1, -1]) {
      if (sg > 0 ? len - q.u < 12 : q.u < 12) continue;
      const p = tlinePt(L, q.u + sg * 6), dx = (p.x - n.x) / 6, dy = (p.y - n.y) / 6, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
      // (the traffic coming in heads (-ux, -uy); its right-hand curb is +(uy, -ux))
      arms.push({x: n.x, y: n.y, dx: ux, dy: uy, sx: n.x + ux * (W + 2.2) + uy * (W + 1.1), sy: n.y + uy * (W + 2.2) - ux * (W + 1.1)});
    }
  }
  return (MG_STOPS = {nodes, arms});
}
// A stop sign: a gray post and a red sign with a white band, facing the traffic coming in
function drawStopSign(A, ox = 0, oy = 0) {
  queued(() => {
    const cp = {x: A.sx + ox, y: A.sy + oy, hx: -A.dy, hy: A.dx};   // (its -v side faces along +d, toward the cars coming in)
    drawBox(cp, -0.035, 0.035, -0.035, 0.035, 0, 2.15, '#9a9ea2', '#aeb2b6', '#7e8286', null);
    drawBox(cp, -0.3, 0.3, -0.09, -0.065, 1.75, 2.35, '#c41e24', '#d42a30', '#9a161a', null);
    drawBox(cp, -0.3, 0.3, -0.065, -0.04, 1.75, 2.35, '#8e9296', '#8e9296', '#7a7e82', null);   // (its gray back)
    drawBox(cp, -0.2, 0.2, -0.1, -0.09, 1.99, 2.11, '#f4f2ec', '#f4f2ec', '#f4f2ec', null);
  });
}
