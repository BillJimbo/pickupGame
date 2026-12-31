/* ---------- Downtown: office blocks, storefronts, landmarks, Union Square, the traffic lights; town helpers ---------- */
// Rebuilt 2026-12-20 ("make them more complex and lively than just a grid"). The streets are in 040 (CITY_LINES, with
// Commerce Ave on the diagonal). Buildings now front every street, not only the east-west ones, and come in kinds:
// glass towers with a setback crown, offices with window bands, brick walk-ups with a cornice (some with a water tank or
// a fire escape), two- and three-story shop rows with awnings and signs, and parking garages. Landmarks stand where the
// pizza jobs always sent you: City Hall on its plaza (Water St), the Grand Theater, Firehouse No. 3, Mercy Hospital,
// WKRP's studio and mast, the Hotel Royale. Each building carries a road frame like a Maple Grove house (see atRoad),
// so deliveries find its door.

// ---- Shared by the towns (Maple Grove's file uses these too)
// A point along a street line, by distance along it: {x, y, dx, dy}
function tlinePt(L, u) {
  const pl = L.pl;
  if (!L.cum) { L.cum = [0]; for (let i = 1; i < pl.length; i++) L.cum.push(L.cum[i - 1] + Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1])); L.len = L.cum[L.cum.length - 1]; }
  let i = 0; while (i < pl.length - 2 && L.cum[i + 1] < u) i++;
  const a = pl[i], b = pl[i + 1], l = L.cum[i + 1] - L.cum[i] || 1, t = clamp((u - L.cum[i]) / l, 0, 1);
  return {x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, dx: (b[0] - a[0]) / l, dy: (b[1] - a[1]) / l};
}
const tlineLen = L => (tlinePt(L, 0), L.len);
// The nearest street piece's distance from a point
function townClear(segs, x, y) { let d = 1e9; for (const s of segs) { const e = segDist(x, y, s[0], s[1], s[2], s[3]); if (e < d) d = e; } return d; }
// Do two footprints overlap (with a margin)? Each {x, y, dx, dy, hw (along d), hd (across)}: separating axes
function footHit(a, b, m) {
  const ax = [[a.dx, a.dy], [-a.dy, a.dx]], bx = [[b.dx, b.dy], [-b.dy, b.dx]], tx = b.x - a.x, ty = b.y - a.y;
  for (const [nx, ny] of ax.concat(bx)) {
    const ra = (a.hw + m) * Math.abs(nx * a.dx + ny * a.dy) + (a.hd + m) * Math.abs(-nx * a.dy + ny * a.dx);
    const rb = (b.hw + m) * Math.abs(nx * b.dx + ny * b.dy) + (b.hd + m) * Math.abs(-nx * b.dy + ny * b.dx);
    if (Math.abs(tx * nx + ty * ny) > ra + rb) return false;
  }
  return true;
}
// A footprint's corners and edge middles, for the clearance test against the streets
function footPts(f) {
  const out = [];
  for (const su of [-1, 0, 1]) for (const sv of [-1, 0, 1]) out.push([f.x + f.dx * su * f.hw - f.dy * sv * f.hd, f.y + f.dy * su * f.hw + f.dx * sv * f.hd]);
  return out;
}
const inRect = (r, x, y, m = 0) => x > r.x0 - m && x < r.x1 + m && y > r.y0 - m && y < r.y1 + m;
// Solid things in a town, in the town's own frame (houses, buildings, landmarks, tree trunks), filed in 16 m cells: for
// driving (`solidStep`, from physics), walking (409) and the trackside camera. Each is {x, y, hx, hy, rects, what} or a
// trunk {x, y, r, what: 'tree'}.
const TOWN_SOLID = {};
function townSolids(kind) {
  const key = RACEWAYS[kind] ? rwKey(kind) : kind;   // (a raceway's walls have openings in the open world)
  if (TOWN_SOLID[key]) return TOWN_SOLID[key];
  const list = [], grid = new Map();
  const put = o => {
    const R = o.r !== undefined ? o.r + 1 : Math.max(...o.rects.map(([u0, u1, v0, v1]) => Math.max(Math.hypot(u0, v0), Math.hypot(u1, v1), Math.hypot(u0, v1), Math.hypot(u1, v0)))) + 1;
    o.rad = R; list.push(o);
    for (let i = Math.floor((o.x - R) / 16); i <= Math.floor((o.x + R) / 16); i++) for (let j = Math.floor((o.y - R) / 16); j <= Math.floor((o.y + R) / 16); j++) {
      const k = i + ',' + j; let L = grid.get(k); if (!L) grid.set(k, L = []); L.push(o);
    }
  };
  if (kind === 'city') {
    for (const b of CITY.buildings) put({x: b.x, y: b.y, hx: b.dx, hy: b.dy, rects: [[-b.w / 2, b.w / 2, -b.d / 2 - 0.2, b.d / 2]], what: 'house'});
    for (const s of CITY.sites) if (s.rects) put({x: s.x, y: s.y, hx: s.dx, hy: s.dy, rects: s.rects, what: s.what || 'house'});
    for (const t of CITY_TREES) put({x: t[0], y: t[1], r: 0.3, what: 'tree'});
    const sh = CITY.shop; put({x: sh.x, y: sh.y, hx: sh.dx, hy: sh.dy, rects: [[-6, 6, -4.5, 4.5]], what: 'house'});
  } else if (kind === 'night') nightSolids(put);   // (Midnight City in the open world, 185)
  else if (RACEWAYS[kind]) rwSolids(kind, put);   // (the raceways' walls and buildings, 177)
  else if (kind === 'coyote') coyoteSolids(put);   // (the dirt bike park's trucks, stands and tower, 045)
  else {
    for (const h of SUBURB.houses) put({x: h.x, y: h.y, hx: h.dx, hy: h.dy, rects: houseRects(h), what: 'house'});
    for (const s of SUBURB.sites) if (s.rects) put({x: s.x, y: s.y, hx: s.dx, hy: s.dy, rects: s.rects, what: s.what || 'house'}); else if (s.r) put({x: s.x, y: s.y, r: s.r, what: s.what});
    for (const t of mgTreeSpots()) put({x: t[0], y: t[1], r: 0.3, what: 'tree'});
    const sh = SUBURB.shop; put({x: sh.x, y: sh.y, hx: sh.dx, hy: sh.dy, rects: [[-6, 6, -4.5, 4.5]], what: 'house'});
  }
  return (TOWN_SOLID[key] = {list, grid});
}
// Is a solid tree one that is drawn? A place's solid list has all its trees, but S.city leaves some out: in the open world those
// too near a county road, a paved lot, a race venue or a barn, and on Gino's runs those on the plots. Those would be trees you
// can hit and not see, so they are not solid either. Asked once a tree for each S.city.
const TREE_AT = {city: null, at: new Map()}, treeKey = (x, y) => Math.floor(x / 8) * 100003 + Math.floor(y / 8);
function treeDrawn(o) {
  if (!S.city) return true;
  if (o.city === S.city) return o.drawn;
  if (TREE_AT.city !== S.city) {
    TREE_AT.city = S.city; TREE_AT.at = new Map();
    for (const t of S.city) if (t.kind) { const k = treeKey(t.cx, t.cy), L = TREE_AT.at.get(k); if (L) L.push(t); else TREE_AT.at.set(k, [t]); }
  }
  const x = o.x + GOX, y = o.y + GOY;
  o.city = S.city; o.drawn = false;
  for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) for (const t of TREE_AT.at.get(treeKey(x + a, y + b)) || []) if (Math.abs(t.cx - x) < 0.4 && Math.abs(t.cy - y) < 0.4) o.drawn = true;
  return o.drawn;
}
// Your car against solid things in a cell grid (Willow Bend's and the towns'): two circles along the car, each pushed
// out of a trunk or the nearest side of a rectangle; the speed going in is taken away with a little bounce, a yaw kick,
// a clunk and body damage over 1.5 m/s
function solidStep(grid) {
  if ((S.hz || 0) > 1.2) return;   // (flying over)
  const c = Math.cos(S.h), s = Math.sin(S.h);
  for (const end of [1.55, -1.55]) {
    const px = S.x + c * end, py = S.y + s * end, list = grid.get(Math.floor(px / 16) + ',' + Math.floor(py / 16));
    if (!list) continue;
    for (const o of list) {
      if (LOC && o.what === 'barricade') continue;   // (in the open world the county roads go on)
      if (o.what === 'tree' && !treeDrawn(o)) continue;
      let nx, ny, over;
      if (o.r !== undefined) {   // a tree trunk
        const dx = px - o.x, dy = py - o.y, d = Math.hypot(dx, dy) || 0.01;
        over = o.r + 0.95 - d; if (over <= 0) continue;
        nx = dx / d; ny = dy / d;
      } else {   // rectangles: the nearest point of each, in the thing's own frame
        const ex = px - o.x, ey = py - o.y, u = ex * o.hx + ey * o.hy, v = -ex * o.hy + ey * o.hx;
        let bu = 0, bv = 0, bo = -1;
        for (const r of o.rects) {
          const u0 = r[0], u1 = r[1], v0 = r[2], v1 = r[3];
          if (u < u0 - 1 || u > u1 + 1 || v < v0 - 1 || v > v1 + 1) continue;
          const cu = clamp(u, u0, u1), cv = clamp(v, v0, v1);
          let lu, lv, ov;
          if (cu === u && cv === v) {   // the circle's center is inside: out by the nearest side
            const a = u - u0, b = u1 - u, e = v - v0, f = v1 - v, m = Math.min(a, b, e, f);
            lu = m === a ? -1 : m === b ? 1 : 0; lv = lu ? 0 : m === e ? -1 : 1; ov = m + 0.95;
          } else {
            const d = Math.hypot(u - cu, v - cv); ov = 0.95 - d; if (ov <= 0) continue;
            lu = (u - cu) / d; lv = (v - cv) / d;
          }
          if (ov > bo) { bu = lu; bv = lv; bo = ov; }
        }
        if (bo < 0) continue;
        nx = bu * o.hx - bv * o.hy; ny = bu * o.hy + bv * o.hx; over = bo;
      }
      S.x += nx * over; S.y += ny * over;
      let vx = S.v * c - S.vy * s, vy = S.v * s + S.vy * c;
      const vn = vx * nx + vy * ny;
      if (vn < 0) {
        vx -= 1.2 * vn * nx; vy -= 1.2 * vn * ny;
        S.r += clamp(end * (nx * s - ny * c) * vn * 0.12, -1.5, 1.5);
        if (vn < -1.5) { sfx('clunk'); damageBody(-vn * 0.5, nx, ny, -vn, o.what === 'tree' ? 'post' : o.what === 'car' ? 'car' : o.what === 'fence' ? 'rail' : 'wall', end); if (o.car) dentByYou(o.car, -nx, -ny, -vn, end); if (vn < -6) log(o.what === 'house' ? 'Into the house!' : o.what === 'building' ? 'Into the building!' : o.what === 'barrier' ? 'Into the barrier!' : o.what === 'tree' ? 'Into a tree!' : o.what === 'car' ? 'Into a parked car!' : o.what === 'fence' ? 'Into the fence!' : o.what === 'wall' ? 'Into the wall!' : o.what === 'pond' ? 'Up on the pond\'s stone rim!' : 'Crash!', 'bad'); }
      }
      S.v = vx * c + vy * s; S.vy = -vx * s + vy * c; S.ww = S.v;
    }
  }
}
// Is a spot inside any of a town's solid things (with a margin)? For the trackside camera
function townBlocked(kind, x, y, m) {
  const L = townSolids(kind).grid.get(Math.floor(x / 16) + ',' + Math.floor(y / 16));
  if (L) for (const o of L) {
    if (o.r !== undefined) { if (Math.hypot(x - o.x, y - o.y) < o.r + m) return true; continue; }
    const ex = x - o.x, ey = y - o.y, u = ex * o.hx + ey * o.hy, v = -ex * o.hy + ey * o.hx;
    for (const r of o.rects) if (u > r[0] - m && u < r[1] + m && v > r[2] - m && v < r[3] + m) return true;
  }
  return false;
}

// ---- Downtown
// The traffic lights: every four-way junction of the grid (not where Commerce Ave crosses). East-west and north-south
// take turns: green 14 s, yellow 3 s, all red 1 s, offset junction by junction so a car keeping the speed limit meets a
// green wave down the long streets. SIG.t runs in frameBody.
const SIG = {t: 0}, CFG_TOWN_RW_CITY = 5;   // (Downtown's street half width, CFG.RW there)
const CITY_SIGNALS = (() => {
  const out = [];
  for (let i = 1; i <= 4; i++) for (let j = 1; j <= 4; j++) { if (i === 1 && j === 4) continue; out.push({x: i * CITY_GAP, y: j * CITY_GAP, off: (i * 4.5 + j * 4.5) % 36}); }
  return out;
})();
// 'g', 'y' or 'r' for a junction's east-west (ew true) or north-south traffic
function sigState(q, ew) {
  const t = ((SIG.t + q.off) % 36 + 36) % 36, p = ew ? t : (t + 18) % 36;
  return p < 14 ? 'g' : p < 17 ? 'y' : 'r';
}
const CITY_WALLS = ['#8a8f96', '#b9b4a8', '#6e7782', '#a89a86', '#c9c4b8', '#7a6a5a', '#9fa9b4', '#5e6670', '#b0a48e', '#d8d3c6'];
const CITY_BRICK = ['#8a4a36', '#9b5a3f', '#7a3e2e', '#a8664a', '#6e4a3a', '#b07a5a', '#8c6a52', '#c9b79a', '#a89a86'];
const CITY_AWN = ['#2f6b4a', '#a3302a', '#2c4f7a', '#c08a2a', '#6a3a6a', '#3a7a7a', '#7a2a2a', '#2a2a2a'];
const CITY = (() => {
  const rnd = seeded(9191), segs = CITY_SEGS, FRONT = 9, buildings = [], sites = [];
  const shopC = {x: 300, y: 2 * CITY_GAP};
  const shop = {x: shopC.x, y: shopC.y + 17.5, dx: 1, dy: 0, road: {cx: shopC.x, cy: shopC.y, dx: 1, dy: 0, rx: 0, ry: 1}};
  const taken = [{x: shop.x, y: shop.y, dx: 1, dy: 0, hw: 14, hd: 9}];   // Gino's lot
  const keepOut = [CITY_PLAZA, CITY_PARK];
  // Window rows: bands 1.4 m tall every 3.5 m on glass buildings, every 3.2 m on the brick ones, above the street floor
  const rows = (z0, dz, h) => { const r = []; for (let z = z0; z < h - 1.5; z += dz) r.push(z); return r; };
  const add = (b, road, name, u, side) => {
    b.road = road; b.addr = b.addr || `${Math.round(u / 2) * 2 + (side > 0 ? 1 : 0) + 100} ${name}`;
    if (!b.rows) b.rows = b.type === 'brick' || b.type === 'shops' ? rows(b.type === 'shops' ? 5.4 : 4.8, 3.2, b.h) : b.type === 'garage' ? [] : rows(5.5, 3.5, b.h);
    if (b.bays === undefined) b.bays = Math.max(1, Math.round(b.w / 2.6));
    buildings.push(b); taken.push({x: b.x, y: b.y, dx: b.dx, dy: b.dy, hw: b.w / 2, hd: b.d / 2});
  };
  const frame = (cx, cy, dx, dy) => ({cx, cy, dx, dy, rx: -dy, ry: dx});
  // The landmarks, placed first (x, y the building's center, d its u axis along the street, the street on its -v side)
  const mark = (type, x, y, dx, dy, w, d, h, col, extra) => {
    const b = Object.assign({type, x, y, dx, dy, w, d, h, col, land: true}, extra);
    const rx = -dy, ry = dx, off = d / 2 + FRONT;
    add(b, frame(x - rx * off, y - ry * off, dx, dy), '', 0, 1);
  };
  mark('hall', 60, 82, 1, 0, 64, 38, 16, '#d9d3c3', {addr: 'City Hall, 1 Water St', rows: [4.6, 9.4], bays: 18, pane: 0.55, shopLit: false});
  mark('theater', 530, 26, 1, 0, 50, 34, 19, '#a8584a', {addr: 'The Grand Theater, 520 Water St', rows: [8, 12, 15.5], bays: 12, pane: 0.5});
  mark('firehouse', 548, 142, 1, 0, 32, 26, 11, '#8e3a2e', {addr: 'Firehouse No. 3, 548 Market St', rows: [6.6], bays: 8, pane: 0.55, shopLit: false});
  mark('hospital', 300, 569, -1, 0, 84, 44, 30, '#e6e3da', {addr: 'Mercy Hospital, 300 King St'});
  mark('radio', 522, 381, 1, 0, 30, 24, 14, '#c9c4b8', {addr: 'WKRP, 522 Union St'});
  mark('hotel', 380, 263, 1, 0, 34, 28, 42, '#b9a27e', {addr: 'The Hotel Royale, 380 Main St'});
  // Union Square: a lawn with paths, a monument in the middle, benches round it (its trees are in CITY_TREES)
  sites.push({kind: 'square', x: 420, y: 420, dx: 1, dy: 0, rects: [[-3, 3, -3, 3]], what: 'wall'});
  // City Hall's plaza: a fountain and two flagpoles out front (the fountain's basin is solid)
  sites.push({kind: 'fountain', x: 60, y: 36, dx: 1, dy: 0, rects: [[-5, 5, -5, 5]], what: 'wall'});
  // The rest: down every street, both sides, buildings of the kind the neighborhood calls for (towers in the middle of
  // town, brick and shop rows toward the edges), each as wide as the lot allows, never into a cross street
  const kindAt = (x, y) => {
    const c = Math.hypot(x - 300, y - 300) / 300, r = rnd();
    if (c < 0.45) return r < 0.4 ? 'tower' : r < 0.85 ? 'office' : r < 0.93 ? 'brick' : 'garage';
    if (c < 0.75) return r < 0.12 ? 'tower' : r < 0.45 ? 'office' : r < 0.72 ? 'brick' : r < 0.94 ? 'shops' : 'garage';
    return r < 0.12 ? 'office' : r < 0.6 ? 'brick' : 'shops';
  };
  const sizes = {tower: [26, 42, 22, 32], office: [20, 38, 20, 30], brick: [14, 26, 16, 26], shops: [12, 22, 14, 20], garage: [30, 40, 24, 30]};
  const fits = f => {
    for (const p of footPts(f)) { if (townClear(segs, p[0], p[1]) < FRONT - 0.4) return false; for (const r of keepOut) if (inRect(r, p[0], p[1], 2)) return false; }
    for (const t of taken) if (Math.abs(t.x - f.x) < 80 && Math.abs(t.y - f.y) < 80 && footHit(t, f, 0.3)) return false;
    return true;
  };
  const order = CITY_LINES.map((L, i) => i).sort((a, b) => (CITY_LINES[a].pl[0][1] === CITY_LINES[a].pl[1][1] ? 0 : 1) - (CITY_LINES[b].pl[0][1] === CITY_LINES[b].pl[1][1] ? 0 : 1));
  for (const li of order) {
    const L = CITY_LINES[li], len = tlineLen(L);
    for (const side of [1, -1]) {
      let u = 2;
      while (u < len - 8) {
        const p0 = tlinePt(L, u), type = kindAt(p0.x, p0.y), [w0, w1, d0, d1] = sizes[type];
        let w = w0 + rnd() * (w1 - w0), d = d0 + rnd() * (d1 - d0), ok = false;
        for (let k = 0; k < 4 && w >= 10; k++, w *= 0.72) {
          const p = tlinePt(L, u + w / 2), dx = p.dx * side, dy = p.dy * side, rx = -dy, ry = dx, off = FRONT + d / 2;
          const f = {x: p.x + rx * off, y: p.y + ry * off, dx, dy, hw: w / 2, hd: d / 2};
          if (!fits(f)) continue;
          const h = type === 'tower' ? 48 + Math.floor(rnd() * 12) * 3.5 : type === 'office' ? 17 + Math.floor(rnd() * 9) * 3.5
            : type === 'brick' ? 11 + Math.floor(rnd() * 5) * 3.2 : type === 'shops' ? (rnd() < 0.5 ? 7.6 : 10.8) : 12;
          const col = type === 'brick' || type === 'shops' ? CITY_BRICK[Math.floor(rnd() * CITY_BRICK.length)] : CITY_WALLS[Math.floor(rnd() * CITY_WALLS.length)];
          const b = {type, x: f.x, y: f.y, dx, dy, w, d, h, col,
            crown: type === 'tower' ? 5 + rnd() * 8 : 0, ant: type === 'tower' && rnd() < 0.35 ? 8 + rnd() * 14 : 0,
            tank: type === 'brick' && rnd() < 0.4, fire: type === 'brick' && rnd() < 0.35, sign: CITY_AWN[Math.floor(rnd() * CITY_AWN.length)],
            awn: [CITY_AWN[Math.floor(rnd() * CITY_AWN.length)], CITY_AWN[Math.floor(rnd() * CITY_AWN.length)]], pane: type === 'brick' || type === 'shops' ? 0.55 : 0};
          add(b, frame(p.x, p.y, dx, dy), L.name, u + w / 2, side);
          u += w + 0.4 + rnd() * 1.2; ok = true; break;
        }
        if (!ok) u += 3;
      }
    }
  }
  return {buildings, shop, sites, n: CITY_N, gap: CITY_GAP, bounds: [-40, -40, 640, 640]};
})();
// Downtown's trees: round City Hall's plaza, in rings and rows round Union Square, and in pits along Main St and Grand St
const CITY_TREES = (() => {
  const out = [], rnd = seeded(5353), P = CITY_PARK;
  for (const x of [18, 102]) for (let y = 16; y <= 56; y += 13) out.push([x, y]);
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2 + 0.2; out.push([420 + Math.cos(a) * 38, 420 + Math.sin(a) * 38]); }
  for (let t = 14; t <= 106; t += 15) for (const [x, y] of [[P.x0 + t, P.y0 + 12], [P.x0 + t, P.y1 - 12], [P.x0 + 12, P.y0 + t], [P.x1 - 12, P.y0 + t]])
    if (!out.some(q => Math.hypot(q[0] - x, q[1] - y) < 9)) out.push([x, y]);
  for (const y of [240, 480]) for (const side of [1, -1]) for (let x = 14; x < 600; x += 17 + rnd() * 4) {
    const px = x, py = y + side * (CFG_TOWN_RW_CITY + 3.2);
    if (Math.abs(((px + 60) % 120) - 60) < 16) continue;   // (clear of the junctions)
    if (CITY_SIGNALS.some(q => Math.hypot(q.x - px, q.y - py) < 18)) continue;
    if (Math.hypot(px - 300, py - 240) < 16 || Math.hypot(px - 380, py - 245) < 10) continue;   // (Gino's door, the hotel's canopy)
    if (townClear(CITY_SEGS, px, py) < CFG_TOWN_RW_CITY + 2.4) continue;   // (not where Commerce Ave crosses)
    out.push([px, py]);
  }
  return out;
})();
// The towns' trees for the map's tree list (S.city): Downtown's are broadleaf, kept small
function cityTrees() {
  const rnd = seeded(818), out = [];
  for (const [x, y] of CITY_TREES) {
    const w = 3 + rnd() * 1.5, g = ['#3f6b34', '#4c7d3c', '#2f5a2a'][Math.floor(rnd() * 3)];
    out.push(makeTree(x, y, false, rnd, {x0: x - w / 2, x1: x + w / 2, y0: y - w / 2, y1: y + w / 2, h: 6 + rnd() * 3, c1: g, c2: tint(g, -0.15)}));
  }
  return out;
}
// A building, by its kind. Boxes in its frame (u along the street, v back from it, the front at v = -d/2), on the graphics
// chip through drawBox. Window rows and bays match what the lit windows (366) light at night.
function drawOffice(b) {
  queued(() => {
    const cp = {x: b.x, y: b.y, hx: b.dx, hy: b.dy}, hw = b.w / 2, hd = b.d / 2, h = b.h, col = b.col;
    const B = (u0, u1, v0, v1, z0, z1, c) => drawBox(cp, u0, u1, v0, v1, z0, z1, c, tint(c, 0.12), tint(c, -0.12), null);
    const glass = (u0, u1, v0, v1, z0, z1) => drawBox(cp, u0, u1, v0, v1, z0, z1, '#1c2630', '#1c2630', '#2a3440', null);
    const fr = -hd - 0.2;
    // window rows: bands across the front, and on brick and shop buildings piers of wall between the panes
    const windows = (z1max) => {
      for (const z of b.rows) if (z < z1max) glass(-hw, hw, fr, -hd, z, z + 1.4);
      if (b.pane && b.rows.length) {
        const n = b.bays, bw = b.w / n, top = Math.min(z1max, b.rows[b.rows.length - 1] + 1.6);
        for (let i = 0; i <= n; i++) {
          const um = -hw + i * bw, a = i === 0 ? -hw - 0.05 : um - (bw / 2 - b.pane), c = i === n ? hw + 0.05 : um + (bw / 2 - b.pane);
          drawBox(cp, a, c, fr - 0.1, -hd, b.rows[0] - 0.2, top, col, tint(col, 0.12), tint(col, -0.1), null);
        }
      }
    };
    switch (b.type) {
      case 'hall': {   // City Hall: a podium, steps, a portico of eight columns under a pediment, a clock tower and a copper dome
        const st = col, lt = tint(col, 0.1);
        B(-hw - 1, hw + 1, -hd - 1, hd + 1, 0, 1.2, tint(st, -0.08));
        for (let k = 0; k < 3; k++) B(-13, 13, -hd - 6 + k * 1.5, -hd - 1, k * 0.4, k * 0.4 + 0.4, tint(st, -0.05));
        B(-hw, hw, -hd, hd, 1.2, h, st);
        windows(h - 1);
        for (let k = 0; k < 8; k++) { const u = -11.2 + k * 3.2; B(u - 0.55, u + 0.55, -hd - 3.4, -hd - 2.3, 1.2, 12.4, '#efeadc'); }
        B(-13, 13, -hd - 3.9, -hd, 12.4, 13.9, lt);
        B(-13, 13, -hd - 3.9, -hd, 13.9, 14.9, st); B(-9, 9, -hd - 3.9, -hd, 14.9, 15.9, st); B(-5, 5, -hd - 3.9, -hd, 15.9, 16.8, st);
        drawBox(cp, -1.4, 1.4, -hd - 0.25, -hd, 1.2, 4.4, '#4a3424', '#4a3424', '#3a2a1c', null);   // the doors
        B(-hw - 0.5, hw + 0.5, -hd - 0.5, hd + 0.5, h - 0.6, h + 0.2, lt);
        B(-6, 6, -6, 6, h, h + 8, st);
        for (const [a, c] of [[-6.08, -6], [6, 6.08]]) drawBox(cp, -2, 2, a, c, h + 3.4, h + 6.6, '#f2ecd8', '#f2ecd8', '#e2dcc8', null);   // clock faces
        B(-5, 5, -5, 5, h + 8, h + 10, tint(st, -0.12));
        B(-4, 4, -4, 4, h + 10, h + 12, '#5f8a7a'); B(-3, 3, -3, 3, h + 12, h + 13.5, '#6a9886'); B(-1.6, 1.6, -1.6, 1.6, h + 13.5, h + 15, '#76a690');
        B(-0.2, 0.2, -0.2, 0.2, h + 15, h + 19, '#3a3a3a');
        // two flagpoles on the plaza
        for (const u of [-14, 14]) {
          B(u - 0.1, u + 0.1, -hd - 14.1, -hd - 13.9, 0, 12, '#d8d8d8');
          drawBox(cp, u + 0.1, u + 2.9, -hd - 14.03, -hd - 13.97, 10.4, 12, '#b8202a', '#b8202a', '#9a1a22', null);
          drawBox(cp, u + 0.1, u + 1.3, -hd - 14.05, -hd - 13.95, 11.2, 12, '#24386a', '#24386a', '#1a2a50', null);
        }
        return;
      }
      case 'theater': {   // the Grand Theater: terracotta, a marquee over the sidewalk ringed with bulbs, a tall blade sign
        B(-hw, hw, -hd, hd, 0, h, col);
        glass(-12, 12, fr, -hd, 0.2, 3.6);
        windows(h - 1);
        drawBox(cp, -14, 14, -hd - 4.6, -hd, 4.0, 6.4, '#1d1a18', '#2a2622', '#141210', null);
        drawBox(cp, -13.4, 13.4, -hd - 4.7, -hd - 4.6, 4.5, 5.9, '#f4ecd2', '#f4ecd2', '#f4ecd2', null);
        for (const z of [4.1, 6.2]) drawBox(cp, -14.05, 14.05, -hd - 4.75, -hd - 4.55, z, z + 0.16, '#ffe39a', '#ffe39a', '#ffe39a', null);
        drawBox(cp, -1.1, 1.1, -hd - 2.6, -hd, 7, h + 4, '#b8242a', '#c8343a', '#8a1a20', null);
        for (const v of [-hd - 2.65, -hd - 0.05]) drawBox(cp, -1.15, 1.15, v - 0.06, v + 0.06, 7, h + 4, '#ffe39a', '#ffe39a', '#ffe39a', null);
        B(-hw - 0.4, hw + 0.4, -hd - 0.5, hd + 0.4, h - 0.8, h, tint(col, -0.25));
        return;
      }
      case 'firehouse': {   // three red doors, a row of windows, a plaque with the company's number
        B(-hw, hw, -hd, hd, 0, h, col);
        for (const u of [-10, 0, 10]) {
          drawBox(cp, u - 3.8, u + 3.8, fr, -hd, 0, 4.8, '#b52a22', '#c8343a', '#8a1a14', null);
          drawBox(cp, u - 3.6, u + 3.6, fr - 0.04, fr, 3.4, 4.0, '#2a3440', '#2a3440', '#2a3440', null);
        }
        windows(h - 1);
        drawBox(cp, -1.3, 1.3, fr - 0.1, fr, 8.7, 10.2, '#efe6c8', '#efe6c8', '#d8cfb0', null);
        B(-hw - 0.4, hw + 0.4, -hd - 0.5, hd + 0.4, h - 0.7, h, tint(col, -0.25));
        return;
      }
      case 'hospital': {   // white, glass bands, a blue entrance canopy on posts, a red cross high on the front, a taller wing
        B(-hw, hw, -hd, hd, 0, h, col);
        glass(-hw, hw, fr, -hd, 0.2, 3.6);
        windows(h - 1);
        drawBox(cp, -11, 11, -hd - 7, -hd, 3.8, 4.3, '#2c5a8a', '#3a6a9a', '#1e4470', null);
        for (const u of [-10.5, 10.5]) B(u - 0.15, u + 0.15, -hd - 6.8, -hd - 6.5, 0, 3.8, '#d8d8d8');
        B(-hw * 0.45, hw * 0.45, -hd * 0.1, hd, h, h + 14, col);
        for (let z = h + 2; z < h + 13; z += 3.5) glass(-hw * 0.45, hw * 0.45, -hd * 0.1 - 0.2, -hd * 0.1, z, z + 1.4);
        drawBox(cp, -0.9, 0.9, -hd * 0.1 - 0.35, -hd * 0.1 - 0.2, h + 7, h + 12, '#d0202a', '#d0202a', '#a01820', null);
        drawBox(cp, -2.5, 2.5, -hd * 0.1 - 0.35, -hd * 0.1 - 0.2, h + 8.6, h + 10.4, '#d0202a', '#d0202a', '#a01820', null);
        B(-hw - 0.3, hw + 0.3, -hd - 0.3, hd + 0.3, h - 0.5, h, tint(col, -0.15));
        return;
      }
      case 'radio': {   // a low studio with a red and white lattice mast on the roof, a red lamp at the top
        B(-hw, hw, -hd, hd, 0, h, col);
        glass(-hw, hw, fr, -hd, 0.2, 3.6);
        windows(h - 1);
        drawBox(cp, -6, 6, fr - 0.1, fr, 4.2, 5.4, '#c8202a', '#c8202a', '#a01820', null);
        for (let k = 0; k < 8; k++) { const z = h + k * 5, s = 1.1 - k * 0.12; B(-s, s, 4 - s, 4 + s, z, z + 5, k & 1 ? '#e8e4da' : '#c8302a'); }
        B(-0.25, 0.25, 3.75, 4.25, h + 40, h + 41, '#ff3a2a');
        return;
      }
      case 'hotel': {   // a tall hotel: glass bands, a maroon canopy on brass posts, a vertical sign trimmed in gold
        B(-hw, hw, -hd, hd, 0, h, col);
        glass(-hw, hw, fr, -hd, 0.2, 3.6);
        windows(h - 1);
        drawBox(cp, -6, 6, -hd - 6, -hd, 3.8, 4.3, '#5a1a22', '#6a2430', '#40121a', null);
        for (const u of [-5.7, 5.7]) B(u - 0.12, u + 0.12, -hd - 5.8, -hd - 5.5, 0, 3.8, '#c8a050');
        drawBox(cp, hw - 4.4, hw - 2.6, -hd - 2.8, -hd, 9, 32, '#5a1a22', '#6a2430', '#40121a', null);
        for (const v of [-hd - 2.85, -hd - 0.05]) drawBox(cp, hw - 4.45, hw - 2.55, v - 0.05, v + 0.05, 9, 32, '#e8c060', '#e8c060', '#e8c060', null);
        B(-hw - 0.4, hw + 0.4, -hd - 0.4, hd + 0.4, h - 0.7, h, tint(col, -0.22));
        B(-hw * 0.3, hw * 0.3, -hd * 0.3, hd * 0.3, h, h + 4, tint(col, -0.1));
        return;
      }
      case 'garage': {   // a parking garage: open decks on dark bays, a blue P sign
        B(-hw, hw, -hd, hd, 0, h, '#2c2c2e');
        for (let z = 0; z <= h; z += 3) drawBox(cp, -hw - 0.15, hw + 0.15, -hd - 0.2, hd + 0.15, z, z + 0.55, '#b8b4aa', '#c8c4ba', '#a29e94', null);
        for (let u = -hw; u <= hw + 0.01; u += b.w / 4) B(u - 0.3, u + 0.3, -hd - 0.15, -hd + 0.4, 0, h, '#b0aca2');
        drawBox(cp, hw - 3, hw - 1, fr - 0.1, fr, h - 3.6, h - 0.8, '#2a5aa8', '#2a5aa8', '#1e4a90', null);
        drawBox(cp, hw - 2.4, hw - 1.6, fr - 0.14, fr - 0.1, h - 3.2, h - 1.2, '#f2f2f2', '#f2f2f2', '#f2f2f2', null);
        return;
      }
      case 'shops': {   // a row of one or two shops: glass fronts, an awning and a sign over each, flats above
        B(-hw, hw, -hd, hd, 0, h, col);
        const two = b.w > 16, cuts = two ? [-hw, 0, hw] : [-hw, hw];
        for (let k = 0; k + 1 < cuts.length; k++) {
          const a = cuts[k], c = cuts[k + 1], aw = b.awn[k];
          glass(a + 0.5, c - 0.5, fr, -hd, 0.2, 3.1);
          drawBox(cp, a + 0.3, c - 0.3, -hd - 1.7, -hd, 3.3, 3.6, aw, tint(aw, 0.15), tint(aw, -0.2), null);
          drawBox(cp, a + 0.3, c - 0.3, -hd - 1.0, -hd, 3.6, 3.9, aw, tint(aw, 0.15), tint(aw, -0.2), null);
          drawBox(cp, a + 0.3, c - 0.3, -hd - 1.75, -hd - 1.6, 2.9, 3.6, tint(aw, -0.1), tint(aw, 0.1), tint(aw, -0.25), null);
          drawBox(cp, a + 1, c - 1, fr - 0.06, fr, 4.1, 4.9, k ? b.sign : tint(b.sign, 0.2), '#ddd', '#888', null);
        }
        windows(h - 0.8);
        B(-hw - 0.3, hw + 0.3, -hd - 0.4, hd + 0.3, h - 0.6, h, tint(col, -0.25));
        return;
      }
      case 'brick': {   // a brick walk-up: shopfront and sign band, windows between piers, a cornice, maybe a fire escape or a water tank
        B(-hw, hw, -hd, hd, 0, h, col);
        glass(-hw + 0.4, hw - 0.4, fr, -hd, 0.2, 3.4);
        drawBox(cp, -hw + 0.4, hw - 0.4, fr - 0.1, fr, 3.5, 4.3, b.sign, tint(b.sign, 0.15), tint(b.sign, -0.2), null);
        windows(h - 1);
        B(-hw - 0.35, hw + 0.35, -hd - 0.55, hd + 0.3, h - 0.7, h, tint(col, -0.28));
        if (b.fire && b.rows.length > 1) {   // landings and rails on the front, across three bays at one end
          const u0 = hw - Math.min(b.w - 1, 3 * b.w / b.bays) - 0.2, u1 = hw - 0.4;
          for (const z of b.rows.slice(1)) {
            drawBox(cp, u0, u1, -hd - 1.3, fr, z - 0.25, z - 0.1, '#262626', '#303030', '#1c1c1c', null);
            drawBox(cp, u0, u1, -hd - 1.34, -hd - 1.26, z + 0.7, z + 0.82, '#262626', '#303030', '#1c1c1c', null);
          }
        }
        if (b.tank) {   // a wooden water tank on steel legs, at the back of the roof
          const tu = -hw * 0.4, tv = hd * 0.45;
          for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B(tu + a * 1.1 - 0.1, tu + a * 1.1 + 0.1, tv + c * 1.1 - 0.1, tv + c * 1.1 + 0.1, h, h + 2.4, '#2a2a2a');
          B(tu - 1.5, tu + 1.5, tv - 1.5, tv + 1.5, h + 2.4, h + 5.2, '#6b5440');
          B(tu - 1.1, tu + 1.1, tv - 1.1, tv + 1.1, h + 5.2, h + 5.9, '#3e3e44'); B(tu - 0.5, tu + 0.5, tv - 0.5, tv + 0.5, h + 5.9, h + 6.4, '#3e3e44');
        }
        return;
      }
      default: {   // 'office' and 'tower': the shopfront and the window bands stand 20 cm proud, so they sort in front of the wall
        B(-hw, hw, -hd, hd, 0, h, col);
        glass(-hw, hw, fr, -hd, 0.2, 3.6);
        windows(h);
        drawBox(cp, -hw - 0.2, hw + 0.2, -hd - 0.2, hd + 0.2, h, h + 0.6, tint(col, -0.25), tint(col, -0.15), tint(col, -0.3), null);   // the parapet
        if (b.type === 'tower') {   // a setback crown and sometimes an antenna
          const c2 = tint(col, -0.12), t = h + 0.6;
          B(-hw + 3, hw - 3, -hd + 3, hd - 3, t, t + b.crown, c2);
          for (let z = t + 1.2; z < t + b.crown - 1; z += 3.5) glass(-hw + 3, hw - 3, -hd + 2.8, -hd + 3, z, z + 1.4);
          B(-hw + 5, hw - 5, -hd + 5, hd - 5, t + b.crown, t + b.crown + 1.6, tint(col, -0.2));
          if (b.ant) B(-0.25, 0.25, -0.25, 0.25, t + b.crown + 1.6, t + b.crown + 1.6 + b.ant, '#4a4a4a');
        } else B(-hw * 0.4, hw * 0.15, hd * 0.1, hd * 0.7, h + 0.6, h + 2.6, '#8d8f90');   // the air handler on the roof
      }
    }
  });
}
// Union Square's monument and benches, and City Hall's fountain
function drawCitySite(s) {
  queued(() => {
    const cp = {x: s.x, y: s.y, hx: s.dx, hy: s.dy};
    const B = (u0, u1, v0, v1, z0, z1, c) => drawBox(cp, u0, u1, v0, v1, z0, z1, c, tint(c, 0.12), tint(c, -0.12), null);
    if (s.kind === 'square') {
      B(-3, 3, -3, 3, 0, 1.3, '#9a968c'); B(-1.6, 1.6, -1.6, 1.6, 1.3, 5, '#b8b4aa');
      B(-0.7, 0.7, -0.5, 0.5, 5, 6.2, '#5f7a6a'); B(-0.45, 0.45, -0.35, 0.35, 6.2, 7.6, '#5f7a6a'); B(-0.25, 0.25, -0.25, 0.25, 7.6, 8.1, '#5f7a6a');
      for (let k = 0; k < 8; k++) {   // benches round the monument, facing it
        const a = k / 8 * Math.PI * 2 + Math.PI / 8, r = 13, c = Math.cos(a), sn = Math.sin(a);
        const bp = {x: s.x + c * r, y: s.y + sn * r, hx: -sn, hy: c};
        drawBox(bp, -1, 1, -0.25, 0.25, 0.42, 0.5, '#6b4a2e', '#7a5636', '#5a3c24', null);
        drawBox(bp, -1, 1, 0.2, 0.28, 0.5, 0.95, '#6b4a2e', '#7a5636', '#5a3c24', null);
        for (const u of [-0.85, 0.85]) drawBox(bp, u - 0.05, u + 0.05, -0.22, 0.22, 0, 0.42, '#2a2a2a', '#333', '#222', null);
      }
    } else if (s.kind === 'fountain') {
      for (const [a, c, e, f] of [[-5, 5, -5, -4.5], [-5, 5, 4.5, 5], [-5, -4.5, -4.5, 4.5], [4.5, 5, -4.5, 4.5]]) B(a, c, e, f, 0, 0.7, '#c8c2b2');
      drawBox(cp, -4.5, 4.5, -4.5, 4.5, 0, 0.5, '#4a7a92', '#5e92aa', '#3a6a82', null);
      B(-1.2, 1.2, -1.2, 1.2, 0, 1.8, '#c8c2b2'); B(-2.2, 2.2, -2.2, 2.2, 1.8, 2.1, '#c8c2b2'); B(-0.4, 0.4, -0.4, 0.4, 2.1, 3.0, '#c8c2b2');
      drawBox(cp, -0.25, 0.25, -0.25, 0.25, 3.0, 4.2, '#cfe4ee', '#e4f2f8', '#b8d4e0', null);   // the jet
    }
  });
}
// Everything standing in Downtown, for the graphics chip's baked scenery (220 for the map, 360 for the open world) or the
// Classic painter's item list
function cityBake(B, low) {
  for (const b of CITY.buildings) { B.obj(b.x, b.y, low ? 200 : 399); drawOffice(b); }
  for (const s of CITY.sites) { B.obj(s.x, s.y, 250); drawCitySite(s); }
  B.obj(CITY.shop.x, CITY.shop.y, 399); drawShop(CITY.shop);
}
function addCityItems(items, dist) {
  for (const b of CITY.buildings) { const d = dist(b.x, b.y); if (d < 260) items.push({d, fn: () => drawOffice(b)}); }
  for (const s of CITY.sites) { const d = dist(s.x, s.y); if (d < 200) items.push({d, fn: () => drawCitySite(s)}); }
  const sh = CITY.shop, ds = dist(sh.x, sh.y);
  if (ds < 300) items.push({d: ds, fn: () => drawShop(sh)});
}
// The traffic lights: a pole at the near right-hand corner of each approach, a mast arm out over the lane coming in and
// a head facing that traffic, its lamp lit by sigState; drawn each frame (they change), within 160 m. In the pole's frame
// u runs across the street from the curb toward the middle and -v faces the traffic coming in.
const SIG_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function sigPole(q, k, ox, oy) {
  const W = CFG_TOWN_RW_CITY, [dx, dy] = SIG_DIRS[k];   // (dx, dy) points out along the approach; its traffic heads (-dx, -dy)
  return {x: q.x + ox + dx * (W + 1.4) + dy * (W + 1.2), y: q.y + oy + dy * (W + 1.4) - dx * (W + 1.2), hx: -dy, hy: dx, dx, dy};
}
function drawSignal(q, k, ox, oy) {
  const P = sigPole(q, k, ox, oy), cp = {x: P.x, y: P.y, hx: P.hx, hy: P.hy}, hv = CFG_TOWN_RW_CITY * 0.55, st = sigState(q, P.dx !== 0);
  queued(() => {
    drawBox(cp, -0.09, 0.09, -0.09, 0.09, 0, 5.6, '#3a3c3e', '#44474a', '#2a2c2e', null);
    drawBox(cp, -0.06, hv + 0.3, -0.06, 0.06, 5.3, 5.45, '#3a3c3e', '#44474a', '#2a2c2e', null);
    drawBox(cp, hv - 0.2, hv + 0.2, -0.18, 0.18, 4.0, 5.3, '#1e1f20', '#2a2b2c', '#141516', null);
    for (let i = 0; i < 3; i++) {
      const s = 'ryg'[i], z = 4.95 - i * 0.3, c = st === s ? ['#ff3a2a', '#ffc02a', '#3aff8a'][i] : ['#4a1410', '#4a3a10', '#10402a'][i];
      drawBox(cp, hv - 0.12, hv + 0.12, -0.23, -0.18, z - 0.12, z + 0.12, c, c, c, null);
    }
  });
}
function citySignalItems(items, dist, ox = 0, oy = 0) {
  const far = LOWG() ? 110 : 160;
  for (const q of CITY_SIGNALS) {
    if (dist(q.x + ox, q.y + oy) > far) continue;
    for (let k = 0; k < 4; k++) { const P = sigPole(q, k, ox, oy); glcItem(items, dist(P.x, P.y), P.x, P.y, () => drawSignal(q, k, ox, oy)); }
  }
}
// The lit lamps' glow in the evening and at night (from drawTodGrade, onto the lamp queue): only seen from in front
function citySignalGlows(ox = 0, oy = 0) {
  const far = LOWG() ? 90 : 140, hv = CFG_TOWN_RW_CITY * 0.55, a = isDark() ? 0.9 : 0.5;
  for (const q of CITY_SIGNALS) {
    if (Math.abs(q.x + ox - CAMX) > far || Math.abs(q.y + oy - CAMY) > far) continue;
    for (let k = 0; k < 4; k++) {
      const P = sigPole(q, k, ox, oy), st = sigState(q, P.dx !== 0), i = 'ryg'.indexOf(st);
      const x = P.x + P.hx * hv + P.dx * 0.25, y = P.y + P.hy * hv + P.dy * 0.25;
      if ((CAMX - x) * P.dx + (CAMY - y) * P.dy < 1) continue;
      LAMP_Q.push({x, y, z: 4.95 - i * 0.3, rad: 0.9, r: [255, 255, 70][i], g: [70, 190, 255][i], b: [50, 50, 140][i], a});
    }
  }
}
// The traffic lights' glows on Downtown's own map, or in the open world when the camera is near Downtown
function townSignalGlows() {
  const tod = todNow();
  if (SHOWCASE || !(tod === 'evening' || tod === 'night') || isNightMap()) return;
  if (MAP_KIND === 'city') return citySignalGlows();
  if (MAP_KIND !== 'world' || !WORLD || !WORLD.regions) return;
  const R = WORLD.regions.find(r => r.kind === 'city');
  if (R && boxDist(R, CAMX, CAMY) < 200) citySignalGlows(R.ox, R.oy);
}
