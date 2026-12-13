/* ---------- Willow Bend's houses, trees and collisions (its streets are defined with the other maps) ---------- */
// The houses, trees, fences, parked cars and mailboxes, built the first time the map is used
let WILLOW = null;
const WB_STYLES = ['ranch', 'colonial', 'cape', 'split', 'bungalow', 'modern'];
const WB_PARKED = ['lesabre98', 'odyssey10', 'crv03', 'crv97', 'explorer98', 'aviator04', 'forester11', 'civic88', 'grandam01', 'cabrio01', 'beetle99', 'wrx16', 'caprice85', 'insight00', 'pickup', 'f15077', 'miata90', 'vette5', 'camaro86']
  .concat(carDefsWith('parked'));   // (+ defineCar's parked: true)
function willowData() {
  if (WILLOW) return WILLOW;
  const rnd = seeded(5150), pick = a => a[Math.floor(rnd() * a.length)];
  const segs = WB_SEGS.map(([ax, ay, bx, by]) => [ax, ay, bx, by]);
  // Distance to the nearest road edge's center line, through a 20 m hash of the street pieces (built once, used thousands of times)
  const SG = new Map(), key = (i, j) => i + ',' + j;
  for (const s of segs) for (let i = Math.floor((Math.min(s[0], s[2]) - 30) / 20); i <= Math.floor((Math.max(s[0], s[2]) + 30) / 20); i++)
    for (let j = Math.floor((Math.min(s[1], s[3]) - 30) / 20); j <= Math.floor((Math.max(s[1], s[3]) + 30) / 20); j++) { const k = key(i, j); if (!SG.has(k)) SG.set(k, []); SG.get(k).push(s); }
  const near = (x, y) => { const l = SG.get(key(Math.floor(x / 20), Math.floor(y / 20))); let b = 40; if (l) for (const s of l) b = Math.min(b, segDist(x, y, s[0], s[1], s[2], s[3])); return b; };
  const walls = {
    ranch:    ['#d8cdb4', '#c9b79a', '#e8e4da', '#b9c4cc', '#a9b98e', '#cdb79e'],
    colonial: ['#e8e4da', '#f0ece2', '#9fb3c8', '#c99a9a', '#d8cdb4', '#b5a27e', '#8a3b32'],
    cape:     ['#e8e4da', '#b9c4cc', '#9fb3c8', '#c9d3c0', '#e3d7b5'],
    split:    ['#c9b79a', '#a9b98e', '#d6b8a8', '#bfae88', '#cfc3a0', '#9a8e7a'],
    bungalow: ['#6f7f5c', '#8a6b4a', '#5e7286', '#a3873e', '#7d5a4f', '#c2b28a'],
    modern:   ['#e9e7e2', '#3a3d42', '#d8d6d0', '#5d6066', '#cfc8bb']};
  const roofs = ['#5a3d33', '#3e3e44', '#6b5440', '#4a3a2e', '#36383c', '#55402f', '#2f3a44', '#6a4b3a'];
  const doors = ['#7a1f1f', '#1f3d5a', '#2d4a2f', '#e8e4da', '#3a2a1e', '#b3862a', '#1b1b1b', '#5a2f5f'];
  const trims = ['#f2eee4', '#e8e4da', '#3a3631', '#f6f3ea', '#d8d3c6'];
  const shutters = ['#1f2e3d', '#2d4a2f', '#5a1f1f', '#1b1b1b', '#3c4f5e'];
  const houses = [], trees = [], extras = [], mail = [], cars = [];
  // Footprints (house frame: u along the street, v back from it, the front at v = -d) by style; m mirrors left and right
  const plan = (st, m, gar) => {
    const U = (a, b) => m > 0 ? [a, b] : [-b, -a];
    const r = [];
    if (st === 'ranch') { r.push([...U(-7, 5), -4, 4]); if (gar) r.push([...U(5, 11), -4.5, 3.5]); }
    else if (st === 'colonial') { r.push([...U(-5, 5), -4, 4]); r.push([...U(-1.3, 1.3), -5.8, -4]); if (gar) r.push([...U(5, 10.5), -3.5, 4]); }
    else if (st === 'cape') { r.push([...U(-5, 5), -3.8, 3.8]); if (gar) r.push([...U(6.5, 12), -3, 3.5]); }
    else if (st === 'split') { r.push([...U(-6, 0.4), -4, 4]); r.push([...U(0, 6), -4.4, 4]); }
    else if (st === 'bungalow') { r.push([...U(-5, 5), -4, 5]); r.push([...U(-5, 3), -6.5, -4]); if (gar) r.push([...U(7, 12.5), 2, 8]); }
    else { r.push([...U(-6, 2), -4, 4]); r.push([...U(-1, 6), -2, 5.5]); }
    return r;
  };
  const radiusOf = rects => Math.max(...rects.map(([u0, u1, v0, v1]) => Math.max(Math.hypot(u0, v0), Math.hypot(u1, v0), Math.hypot(u0, v1), Math.hypot(u1, v1))));
  const clearOfRoad = (x, y, dx, dy, rects, pad) => {
    const rx = -dy, ry = dx;
    for (const [u0, u1, v0, v1] of rects) for (let u = u0; u <= u1 + 0.01; u += Math.max(0.5, (u1 - u0) / 4)) for (let v = v0; v <= v1 + 0.01; v += Math.max(0.5, (v1 - v0) / 4))
      if (near(x + dx * u + rx * v, y + dy * u + ry * v) < WB_RW + WB_WALK + pad) return false;
    return true;
  };
  const tryHouse = (L, num, x, y, dx, dy, cx, cy) => {
    const st = pick(WB_STYLES), m = rnd() < 0.5 ? 1 : -1, gar = st === 'split' || st === 'modern' || rnd() < 0.75;
    const rects = plan(st, m, gar), rad = radiusOf(rects);
    for (const h of houses) if (Math.hypot(h.x - x, h.y - y) < h.rad + rad + 1.5) return;
    if (!clearOfRoad(x, y, dx, dy, rects, 4)) return;
    const rx = -dy, ry = dx;
    // Where the garage door and the front door are, along the street (u)
    const gu = st === 'ranch' ? 8 * m : st === 'colonial' ? (gar ? 7.75 * m : 0) : st === 'cape' ? (gar ? 9.25 * m : 0) : st === 'split' ? -3 * m : st === 'bungalow' ? (gar ? 9.75 * m : 0) : -3.5 * m;
    const du = st === 'ranch' ? -2 * m : st === 'colonial' ? 0 : st === 'cape' ? 0 : st === 'split' ? 3 * m : st === 'bungalow' ? -1 * m : 2.5 * m;
    const hasGarageDoor = gar && st !== 'bungalow';
    const h = {x, y, dx, dy, style: st, m, gar, gu, du, rects, rad, addr: `${num} ${L.name}`,
      col: pick(walls[st]), roof: pick(roofs), door: pick(doors), trim: st === 'modern' ? '#2a2a2a' : pick(trims), shut: pick(shutters),
      stories: st === 'colonial' ? 2 : 1, chimney: st !== 'modern' && rnd() < 0.45, road: {cx, cy, dx, dy, rx, ry}, fence: null, garageDoor: hasGarageDoor};
    if (st === 'modern') { h.roof = '#2a2a2a'; h.wood = pick(['#8a5a3a', '#a06a40', '#6e4a32']); }
    houses.push(h);
    // Sometimes a car on the driveway, nose to the garage
    if (rnd() < 0.38 && Math.abs(gu) > 0.1 || rnd() < 0.15) {
      const cu = Math.abs(gu) > 0.1 ? gu : (m > 0 ? 7.5 : -7.5), front = st === 'bungalow' ? -4 : Math.min(...rects.map(r => r[2]));
      const cv = front - 3.4, bx = x + dx * cu + rx * cv, by = y + dy * cu + ry * cv;
      if (near(bx, by) > WB_RW + WB_WALK + 2.6) cars.push({x: bx, y: by, h: Math.atan2(ry, rx), body: pick(WB_PARKED), paint: pick(['#b8232b', '#e8e4da', '#3b4a5e', '#8a8f96', '#2f6b6e', '#d8c690', '#151517', '#1f4e8c', '#5a5f3a', '#7a2f2f']), u: cu, hu: rx, hv: ry});
      h.driveU = cu;
    }
    if (h.driveU === undefined) h.driveU = Math.abs(gu) > 0.1 ? gu : (m > 0 ? 7.5 : -7.5);
    // A mailbox at the curb beside the driveway
    const mu = h.driveU + (h.driveU >= 0 ? -2.6 : 2.6), mv = -(WB_SET - WB_RW - 0.6);
    mail.push({x: x + dx * mu + rx * mv, y: y + dy * mu + ry * mv, hx: dx, hy: dy, down: false, a: 0, col: pick(['#1b1b1b', '#1b1b1b', '#e8e4da', '#2d4a2f', '#7a1f1f'])});
    // A white picket fence along the front of the yard on a third of them, with gaps for the driveway and the walk
    if (rnd() < 0.33) {
      const fv = -(WB_SET - WB_RW - WB_WALK - 0.8), pieces = [], gaps = [[h.driveU - 2.2, h.driveU + 2.2], [du - 0.9, du + 0.9]];
      let a = -11;
      for (const [g0, g1] of gaps.sort((p, q) => p[0] - q[0])) { if (g0 > a + 1) pieces.push([a, g0]); a = Math.max(a, g1); }
      if (a < 10) pieces.push([a, 11]);
      const ok = pieces.every(([u0, u1]) => { for (let u = u0; u <= u1; u += 1) if (near(x + dx * u + rx * fv, y + dy * u + ry * fv) < WB_RW + WB_WALK + 0.3) return false; return true; });
      if (ok && pieces.length) h.fence = {v: fv, pieces};
    }
    // Trees in the yard: one or two behind the house, sometimes one in front
    for (let k = 0, nt = 1 + Math.floor(rnd() * 2); k < nt; k++) trees.push({x: x + dx * (rnd() - 0.5) * 16 + rx * (7 + rnd() * 8), y: y + dy * (rnd() - 0.5) * 16 + ry * (7 + rnd() * 8), yard: true});
    if (rnd() < 0.45) { const tu = (h.driveU > 0 ? -1 : 1) * (5 + rnd() * 4), tv = -(WB_SET - WB_RW - WB_WALK - 3); trees.push({x: x + dx * tu + rx * tv, y: y + dy * tu + ry * tv, yard: true, front: true}); }
  };
  // Along each street, both sides; house numbers count up along it, odd on one side, even on the other
  for (const L of WB_LINES) {
    if (L.bare) continue;
    const pl = L.pl, cum = [0];
    for (let i = 1; i < pl.length; i++) cum.push(cum[i - 1] + Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]));
    const total = cum[cum.length - 1];
    for (let s = 18; s < total - (L.ring ? 4 : 18); s += 22 + rnd() * 6) {
      let i = 1; while (i < pl.length - 1 && cum[i] < s) i++;
      const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1]), px = pl[i - 1][0] + (pl[i][0] - pl[i - 1][0]) * t, py = pl[i - 1][1] + (pl[i][1] - pl[i - 1][1]) * t;
      const tx = (pl[i][0] - pl[i - 1][0]) / (cum[i] - cum[i - 1]), ty = (pl[i][1] - pl[i - 1][1]) / (cum[i] - cum[i - 1]);
      const num = 100 + Math.round(s / 2) * 2;
      for (const side of [1, -1]) {   // the house's frame: u along the street, the front facing the road (rx, ry points from the road to the house)
        const dx = tx * side, dy = ty * side;
        tryHouse(L, num + (side > 0 ? 1 : 0), px - dy * WB_SET, py + dx * WB_SET, dx, dy, px, py);
      }
    }
    if (L.ring) {   // round the turning circle, facing its center
      const R = L.ring;
      for (let k = -2; k <= 2; k++) {
        const a = Math.atan2(R.dy, R.dx) + k * 0.92, ox = Math.cos(a), oy = Math.sin(a), r = WB_BULB + WB_SET - WB_RW;
        tryHouse(L, 900 + (k + 2) * 2 + 1, R.cx + ox * r, R.cy + oy * r, oy, -ox, R.cx + ox * R.R, R.cy + oy * R.R);
      }
      trees.push({x: R.cx, y: R.cy, island: true});   // a tree on the island
    }
  }
  // Street trees in the grass strip along Willow Bend Dr (the street the place is named for), clear of the junctions,
  // driveways and mailboxes
  {
    const pl = WB_LINES[0].pl;
    let acc = 0;
    for (let i = 1; i < pl.length; i++) {
      const sx = pl[i][0] - pl[i - 1][0], sy = pl[i][1] - pl[i - 1][1], len = Math.hypot(sx, sy);
      acc += len; if (acc < 24) continue; acc = rnd() * 5;
      for (const side of [1, -1]) {
        const o = side * (WB_RW + 1.0), x = pl[i][0] - sy / len * o, y = pl[i][1] + sx / len * o;
        if (near(x, y) < WB_RW + 0.7) continue;   // (another street's asphalt is closer: a junction)
        if (mail.some(q => Math.hypot(q.x - x, q.y - y) < 2)) continue;
        if (houses.some(h => { if (Math.hypot(h.x - x, h.y - y) > 40) return false;
          const rx = -h.dy, ry = h.dx, a = [h.x + h.dx * h.driveU - rx * (WB_SET - WB_RW), h.y + h.dy * h.driveU - ry * (WB_SET - WB_RW)], b = [h.x + h.dx * h.driveU - rx * 4, h.y + h.dy * h.driveU - ry * 4];
          return segDist(x, y, a[0], a[1], b[0], b[1]) < 3.4; })) continue;
        trees.push({x, y, street: true});
      }
    }
  }
  // The entrance: a low stone wall either side of the street where it leaves Old Mill Rd, a lamp on each
  {
    const E = WB_LINES.find(L => L.name === 'Willow Bend Entrance').pl, p = E[E.length - 4], q = E[E.length - 6];
    const dx = (q[0] - p[0]) / Math.hypot(q[0] - p[0], q[1] - p[1]), dy = (q[1] - p[1]) / Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (const side of [-1, 1]) {
      const o = side * (WB_RW + WB_WALK + 3.4), x = p[0] - dy * o, y = p[1] + dx * o;
      extras.push({kind: 'gate', x, y, dx, dy, side, rects: [[-0.4, 0.4, -3, 3]]});
    }
  }
  // The county roads' ends: road closed (both ends of Old Mill Rd, the far ends of Ridge Rd and Mill Pond Rd)
  {
    const O = WB_LINES.find(L => L.name === 'Old Mill Rd').pl, Rr = WB_LINES.find(L => L.name === 'Ridge Rd').pl, M = WB_LINES.find(L => L.name === 'Mill Pond Rd').pl;
    for (const [a, b] of [[O[1], O[0]], [O[O.length - 2], O[O.length - 1]], [Rr[Rr.length - 2], Rr[Rr.length - 1]], [M[M.length - 2], M[M.length - 1]]]) {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / d, dy = (b[1] - a[1]) / d;
      extras.push({kind: 'closed', x: b[0] - dx * 3, y: b[1] - dy * 3, dx, dy, rects: [[-0.15, 0.15, -WB_RW - 0.6, WB_RW + 0.6]]});
    }
  }
  // Woods round the outside and between the backs of the lots, kept off the roads and out of the houses
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of segs) { x0 = Math.min(x0, s[0], s[2]); x1 = Math.max(x1, s[0], s[2]); y0 = Math.min(y0, s[1], s[3]); y1 = Math.max(y1, s[1], s[3]); }
  for (let k = 0; k < 2600; k++) {
    const x = x0 - 160 + rnd() * (x1 - x0 + 320), y = y0 - 160 + rnd() * (y1 - y0 + 320), dr = near(x, y);
    if (dr < 30 || (dr < 40 && rnd() < 0.6)) continue;
    trees.push({x, y, woods: true});
  }
  // Drop any tree too close to a road, a house or another tree
  const TG = new Map(), kept = [];
  for (const t of trees) {
    if (!t.island && !t.street && near(t.x, t.y) < WB_RW + WB_WALK + (t.front ? 1.2 : 2)) continue;
    if (houses.some(h => Math.hypot(h.x - t.x, h.y - t.y) < h.rad + 1.5 && insideRects(h, t.x, t.y, 2))) continue;
    const i = Math.floor(t.x / 6), j = Math.floor(t.y / 6); let clash = false;
    for (let a = -1; a <= 1 && !clash; a++) for (let b = -1; b <= 1 && !clash; b++) for (const o of TG.get(key(i + a, j + b)) || []) if (Math.hypot(o.x - t.x, o.y - t.y) < (t.woods ? 4.5 : 3.5)) { clash = true; break; }
    if (clash) continue;
    if (!TG.has(key(i, j))) TG.set(key(i, j), []); TG.get(key(i, j)).push(t); kept.push(t);
  }
  // The solid things, in a 16 m hash: houses, fences, gates and barricades as rectangles in their own frames; trees as trunks
  const grid = new Map();
  const put = (o, r) => { for (let i = Math.floor((o.x - r) / 16); i <= Math.floor((o.x + r) / 16); i++) for (let j = Math.floor((o.y - r) / 16); j <= Math.floor((o.y + r) / 16); j++) { const k = key(i, j); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(o); } };
  for (const h of houses) {
    put({x: h.x, y: h.y, hx: h.dx, hy: h.dy, rects: h.rects, what: 'house'}, h.rad + 1);
    if (h.fence) put({x: h.x, y: h.y, hx: h.dx, hy: h.dy, rects: h.fence.pieces.map(([u0, u1]) => [u0, u1, h.fence.v - 0.08, h.fence.v + 0.08]), what: 'fence'}, 16);
  }
  for (const e of extras) put({x: e.x, y: e.y, hx: e.dx, hy: e.dy, rects: e.rects, what: e.kind === 'gate' ? 'wall' : 'barricade'}, 6);
  for (const c of cars) put({x: c.x, y: c.y, hx: Math.cos(c.h), hy: Math.sin(c.h), rects: [[-2.25, 2.25, -0.88, 0.88]], what: 'car'}, 3);
  for (const t of kept) put({x: t.x, y: t.y, r: 0.32, what: 'tree'}, 1.5);
  const mgrid = new Map();
  for (const q of mail) { const k = key(Math.floor(q.x / 16), Math.floor(q.y / 16)); if (!mgrid.has(k)) mgrid.set(k, []); mgrid.get(k).push(q); }
  WILLOW = {houses, trees: kept, extras, mail, cars, grid, mgrid, bounds: [x0 - 20, y0 - 20, x1 + 20, y1 + 20]};
  return WILLOW;
}
// Is a point inside one of a house's footprint rectangles (grown by pad)?
function insideRects(h, x, y, pad) {
  const ex = x - h.x, ey = y - h.y, u = ex * h.dx + ey * h.dy, v = -ex * h.dy + ey * h.dx;
  return h.rects.some(([u0, u1, v0, v1]) => u > u0 - pad && u < u1 + pad && v > v0 - pad && v < v1 + pad);
}
// The trees as the game's tree models (S.city): the yards' broadleaf trees, a few pines and birches, woods round the outside
function willowTrees() {
  const rnd = seeded(91), out = [];
  for (const t of willowData().trees) {
    const pine = t.street || t.island ? false : t.woods ? rnd() < 0.35 : rnd() < 0.15, w = t.island ? 3.2 : t.street ? 4 + rnd() * 1.5 : 3 + rnd() * (t.woods ? 3.5 : 2.5);
    const g = pick3(rnd, ['#3f6b34', '#4c7d3c', '#2f5a2a', '#5a7f3a']);
    out.push(makeTree(t.x, t.y, pine, rnd, {x0: t.x - w / 2, x1: t.x + w / 2, y0: t.y - w / 2, y1: t.y + w / 2, h: (t.island ? 5 : t.woods ? 8 : 6) + rnd() * (t.woods ? 9 : 6), c1: g, c2: tint(g, -0.15)}));
  }
  return out;
}
const pick3 = (rnd, a) => a[Math.floor(rnd() * a.length)];
// The car against the solid things: two circles (nose and tail), like the boulders in Boulder Canyon. A hit takes away the
// speed going in, turns the car a little, thumps and dents a career car; the mailboxes just fall over.
function willowStep(dt) {
  if ((S.hz || 0) > 1.2) return;   // (flying over)
  const D = willowData(), c = Math.cos(S.h), s = Math.sin(S.h);
  const ml = D.mgrid.get(Math.floor(S.x / 16) + ',' + Math.floor(S.y / 16));
  if (ml) for (const q of ml) if (!q.down && Math.abs(S.v) > 1.5 && Math.hypot(q.x - S.x, q.y - S.y) < 1.5) {
    q.down = true; q.a = S.h + (Math.random() - 0.5) * 1.2; const fl = Math.min(5, Math.abs(S.v) * 0.15);
    q.x += Math.cos(S.h) * fl; q.y += Math.sin(S.h) * fl; sfx('knock');
    if (!S.mailTold) { S.mailTold = true; log('Took out a mailbox!'); }
  }
  for (const end of [1.55, -1.55]) {
    const px = S.x + c * end, py = S.y + s * end, list = D.grid.get(Math.floor(px / 16) + ',' + Math.floor(py / 16));
    if (!list) continue;
    for (const o of list) {
      if (LOC && o.what === 'barricade') continue;   // (in the open world the county roads go on)
      let nx, ny, over;
      if (o.r !== undefined) {   // a tree trunk
        const dx = px - o.x, dy = py - o.y, d = Math.hypot(dx, dy) || 0.01;
        over = o.r + 0.95 - d; if (over <= 0) continue;
        nx = dx / d; ny = dy / d;
      } else {   // rectangles: the nearest point of each, in the thing's own frame
        const ex = px - o.x, ey = py - o.y, u = ex * o.hx + ey * o.hy, v = -ex * o.hy + ey * o.hx;
        let best = null;
        for (const [u0, u1, v0, v1] of o.rects) {
          if (u < u0 - 1 || u > u1 + 1 || v < v0 - 1 || v > v1 + 1) continue;
          const cu = clamp(u, u0, u1), cv = clamp(v, v0, v1);
          let lu, lv, ov;
          if (cu === u && cv === v) {   // the circle's center is inside: out by the nearest side
            const sides = [[u - u0, -1, 0], [u1 - u, 1, 0], [v - v0, 0, -1], [v1 - v, 0, 1]].sort((p, q) => p[0] - q[0])[0];
            lu = sides[1]; lv = sides[2]; ov = sides[0] + 0.95;
          } else {
            const d = Math.hypot(u - cu, v - cv); ov = 0.95 - d; if (ov <= 0) continue;
            lu = (u - cu) / d; lv = (v - cv) / d;
          }
          if (!best || ov > best[2]) best = [lu, lv, ov];
        }
        if (!best) continue;
        nx = best[0] * o.hx - best[1] * o.hy; ny = best[0] * o.hy + best[1] * o.hx; over = best[2];
      }
      S.x += nx * over; S.y += ny * over;
      let vx = S.v * c - S.vy * s, vy = S.v * s + S.vy * c;
      const vn = vx * nx + vy * ny;
      if (vn < 0) {
        vx -= 1.2 * vn * nx; vy -= 1.2 * vn * ny;
        S.r += clamp(end * (nx * s - ny * c) * vn * 0.12, -1.5, 1.5);
        if (vn < -1.5) { sfx('clunk'); damageBody(-vn * 0.5); if (vn < -6) log(o.what === 'house' ? 'Into the house!' : o.what === 'tree' ? 'Into a tree!' : o.what === 'car' ? 'Into a parked car!' : o.what === 'fence' ? 'Into the fence!' : 'Into the wall!', 'bad'); }
      }
      S.v = vx * c + vy * s; S.vy = -vx * s + vy * c; S.ww = S.v;
    }
  }
}
// A house, by its style. Boxes in the house's frame (u along the street, v back from it, the front at v = -d), so they go
// on the graphics chip through drawBox like Maple Grove's. Roofs are stepped boxes; windows and doors stand 4 cm proud.
function drawWillowHouse(h) {
  queued(() => {
    const cp = {x: h.x, y: h.y, hx: h.dx, hy: h.dy}, m = h.m, col = h.col, wl = tint(col, 0.1), wd = tint(col, -0.15);
    const roof = h.roof, rt = tint(roof, 0.12), rb = tint(roof, -0.15), trim = h.trim, glass = '#1c2630', glassT = '#2a3440';
    const U = (a, b) => m > 0 ? [a, b] : [-b, -a];
    const box = (u0, u1, v0, v1, z0, z1, s, t, e) => { const [a, b] = U(u0, u1); drawBox(cp, a, b, v0, v1, z0, z1, s, t, e, null); };
    const wall = (u0, u1, v0, v1, z0, z1) => box(u0, u1, v0, v1, z0, z1, col, wl, wd);
    // A gable roof with its ridge along u: layers stepping in toward the ridge (a hip roof steps in at the ends too)
    const gable = (u0, u1, v0, v1, z, rise, hip = 0, n = 4) => {
      const vc = (v0 + v1) / 2, hv = (v1 - v0) / 2 + 0.35;
      for (let k = 0; k < n; k++) { const f = 1 - k / n, hu = hip * k / n; box(u0 - 0.35 + hu, u1 + 0.35 - hu, vc - hv * f, vc + hv * f, z + rise * k / n, z + rise * (k + 1) / n, roof, rt, rb); }
    };
    const win = (u, v, z0, z1, w = 1.6, sh = false) => {   // a window on the front (v), with a trim frame and maybe shutters
      box(u - w / 2 - 0.1, u + w / 2 + 0.1, v - 0.03, v, z0 - 0.1, z1 + 0.1, trim, trim, trim);
      box(u - w / 2, u + w / 2, v - 0.05, v - 0.03, z0, z1, glass, glass, glassT);
      if (sh) for (const su of [u - w / 2 - 0.55, u + w / 2 + 0.1]) box(su, su + 0.45, v - 0.06, v, z0, z1, h.shut, h.shut, h.shut);
    };
    const door = (u, v, w = 1) => { box(u - w / 2 - 0.12, u + w / 2 + 0.12, v - 0.03, v, 0, 2.25, trim, trim, trim); box(u - w / 2, u + w / 2, v - 0.06, v - 0.03, 0, 2.1, h.door, h.door, tint(h.door, -0.2)); };
    const garageDoor = (u, v, w = 4.6) => { box(u - w / 2, u + w / 2, v - 0.04, v, 0, 2.2, '#e4e0d6', '#e4e0d6', '#cfcabd'); for (const z of [0.55, 1.1, 1.65]) box(u - w / 2, u + w / 2, v - 0.06, v - 0.04, z - 0.03, z, '#c4bfb2', '#c4bfb2', '#c4bfb2'); };
    const chimney = (u, v, top) => box(u - 0.5, u + 0.5, v - 0.5, v + 0.5, 0, top, '#8a4a3a', '#9a5a4a', '#7a3d30');
    const st = h.style;
    if (st === 'ranch') {
      wall(-7, 5, -4, 4, 0, 2.7); gable(-7, 5, -4, 4, 2.7, 1.6, 1.4);
      win(-5, -4, 1, 2.1, 1.8, true); win(1.6, -4, 0.9, 2.1, 2.8); door(-2, -4);
      if (h.gar) { wall(5, 11, -4.5, 3.5, 0, 2.6); gable(5, 11, -4.5, 3.5, 2.6, 1.3, 1.2); garageDoor(8, -4.5, 4.6); }
      if (h.chimney) chimney(-6, 1.5, 4.6);
    } else if (st === 'colonial') {
      wall(-5, 5, -4, 4, 0, 5.6); gable(-5, 5, -4, 4, 5.6, 2.1);
      for (const u of [-3, 3]) { win(u, -4, 0.9, 2.1, 1.3, true); win(u, -4, 3.7, 4.9, 1.3, true); }
      win(0, -4, 3.7, 4.9, 1.1, true); door(0, -4, 1.1);
      box(-1.2, 1.2, -5.6, -4, 2.6, 2.8, trim, trim, trim);   // the portico: a little roof on two columns over the door
      for (const pu of [-1.05, 0.85]) box(pu, pu + 0.2, -5.5, -5.3, 0, 2.6, trim, trim, trim);
      box(-1.3, 1.3, -5.8, -4, 0, 0.18, '#b9b4a8', '#cfcabd', '#a19c90');   // the step
      if (h.gar) { wall(5, 10.5, -3.5, 4, 0, 2.8); gable(5, 10.5, -3.5, 4, 2.8, 1.2); garageDoor(7.75, -3.5, 4.2); }
      if (h.chimney) chimney(-5.3, 0, 8.3);
    } else if (st === 'cape') {
      wall(-5, 5, -3.8, 3.8, 0, 2.8); gable(-5, 5, -3.8, 3.8, 2.8, 3.4, 0, 6);
      for (const u of [-2.4, 2.4]) {   // dormers on the front slope
        box(u - 0.9, u + 0.9, -2.6, -0.6, 2.8, 4.6, col, wl, wd); box(u - 1.05, u + 1.05, -2.75, -0.4, 4.6, 4.85, roof, rt, rb); box(u - 1.05, u + 1.05, -2.3, -0.4, 4.85, 5.1, roof, rt, rb);
        box(u - 0.5, u + 0.5, -2.65, -2.6, 3.2, 4.3, glass, glass, glassT);
      }
      for (const u of [-3, 3]) win(u, -3.8, 0.9, 2.1, 1.3, true); door(0, -3.8);
      if (h.gar) { wall(6.5, 12, -3, 3.5, 0, 2.6); gable(6.5, 12, -3, 3.5, 2.6, 1.4); garageDoor(9.25, -3, 4.2); box(5, 6.5, -2, 2, 0, 2.5, col, wl, wd); }
      if (h.chimney) chimney(5.2, 0, 7);
    } else if (st === 'split') {
      wall(-6, 0.4, -4, 4, 0, 2.7); gable(-6, 0.4, -4, 4, 2.7, 1.3, 1);   // the low side, with the garage
      garageDoor(-3, -4, 4.4);
      wall(0, 6, -4.4, 4, 0, 4.4); box(0, 6, -4.45, 4.05, 1.25, 1.35, trim, trim, trim);   // the high side: two levels, half a floor up
      gable(0, 6, -4.4, 4, 4.4, 1.5, 1.2);
      win(3, -4.4, 2.3, 3.7, 2.6); win(1.6, -4.4, 0.25, 1.05, 1.4); door(4.6, -4.4, 0.95);
      if (h.chimney) chimney(5.6, 1, 6.6);
    } else if (st === 'bungalow') {
      wall(-5, 5, -4, 5, 0, 3); gable(-5, 5, -4, 5, 3, 1.5, 0, 3);
      box(-5.3, 3.3, -6.8, -4, 2.7, 3, roof, rt, rb); box(-5.1, 3.1, -6.6, -4.3, 3, 3.25, roof, rt, rb);   // the porch roof
      for (const pu of [-4.9, -1.1, 2.6]) { box(pu, pu + 0.4, -6.5, -6.1, 0.5, 2.7, trim, trim, trim); box(pu - 0.1, pu + 0.5, -6.6, -6, 0, 0.5, '#8a7a66', '#9a8a76', '#7a6a56'); }   // tapered columns on stone piers
      box(-5, 3, -6.5, -4, 0, 0.4, '#9a9488', '#b3ad9f', '#8a8478');   // the porch floor
      win(-3.2, -4, 1, 2.2, 1.8); win(1.4, -4, 1, 2.2, 1.8); door(-1, -4);
      if (h.gar) { wall(7, 12.5, 2, 8, 0, 2.7); gable(7, 12.5, 2, 8, 2.7, 1.2); box(7.3, 12.2, 1.96, 2, 0, 2.2, '#d8d3c6', '#d8d3c6', '#c4bfb2'); }
      if (h.chimney) chimney(-5.3, 2, 5.6);
    } else {   // modern: two flat-roofed boxes, one on top of the other at a slant, big glass, a wood panel
      wall(-6, 2, -4, 4, 0, 3.2); box(-6.1, 2.1, -4.1, 4.1, 3.2, 3.45, '#2a2a2a', '#3a3a3a', '#222');
      wall(-1, 6, -2, 5.5, 0, 6.2); box(-1.1, 6.1, -2.1, 5.6, 6.2, 6.45, '#2a2a2a', '#3a3a3a', '#222');
      box(-1, 1.6, -2.06, -2, 3.4, 6, h.wood, h.wood, tint(h.wood, -0.2));   // the wood panel
      box(2, 5.6, -2.07, -2, 3.6, 5.8, glass, glass, glassT); box(2.4, 5.6, -2.07, -2, 0.1, 2.9, glass, glass, glassT);   // floor-to-ceiling glass
      win(-0.2, -4, 1.2, 2.6, 2.2); garageDoor(-3.5, -4, 4.4); door(1.2, -4, 1.0);
      box(-6, -1, -4.06, -4, 2.6, 2.75, h.wood, h.wood, h.wood);
    }
    if (h.fence) for (const [u0, u1] of h.fence.pieces) {   // a picket fence: a white panel with posts every 2.4 m
      const a = u0, b = u1, v = h.fence.v;   // (the pieces are already in the house's own u, mirrored or not)
      drawBox(cp, a, b, v - 0.03, v + 0.03, 0.12, 0.95, '#f2eee4', '#f6f3ea', '#dedad0', null);
      for (let u = a; u <= b + 0.01; u += Math.max(1, (b - a) / Math.max(1, Math.round((b - a) / 2.4)))) drawBox(cp, u - 0.06, u + 0.06, v - 0.06, v + 0.06, 0, 1.08, '#f2eee4', '#f6f3ea', '#dedad0', null);
    }
  });
}
// The entrance walls and the county road's barricades
function drawWillowExtra(e) {
  queued(() => {
    const cp = {x: e.x, y: e.y, hx: e.dx, hy: e.dy};
    if (e.kind === 'gate') {
      drawBox(cp, -0.4, 0.4, -3, 3, 0, 1.3, '#9a8e7a', '#ada18c', '#8a7e6a', null);   // fieldstone
      drawBox(cp, -0.5, 0.5, -3.1, 3.1, 1.3, 1.45, '#c9c2b2', '#d8d1c1', '#b9b2a2', null);   // the cap
      drawBox(cp, -0.46, 0.46, -1.5, 1.5, 0.45, 1.1, '#2d3a2b', '#2d3a2b', '#3a4a38', null);   // the name plaque
      const pv = e.side > 0 ? -3.2 : 3.2;   // (at the street's end of the wall)
      drawBox(cp, -0.45, 0.45, pv - 0.45, pv + 0.45, 0, 1.9, '#9a8e7a', '#ada18c', '#8a7e6a', null);   // the pier with its lamp
      drawBox(cp, -0.2, 0.2, pv - 0.2, pv + 0.2, 1.9, 2.4, '#f2e2b0', '#fff1c8', '#e8d49a', null);
      drawBox(cp, -0.25, 0.25, pv - 0.25, pv + 0.25, 2.4, 2.5, '#1b1b1b', '#2a2a2a', '#1b1b1b', null);
      // A bed of shrubs in front
      for (const v of [-2.2, 0, 2.2]) drawBox(cp, -1.5, -0.45, v - 0.8, v + 0.8, 0, 0.7, '#3f6b34', '#4c7d3c', '#2f5a2a', null);
    } else {
      const W = WB_RW + 0.6;
      for (const v of [-W + 0.4, W - 0.4]) drawBox(cp, -0.06, 0.06, v - 0.06, v + 0.06, 0, 1.2, '#d8d4cc', '#e6e2da', '#c4c0b8', null);
      for (let k = 0; k < 8; k++) { const v0 = -W + k * W / 4; drawBox(cp, -0.08, 0.08, v0, v0 + W / 4, 0.8, 1.15, k % 2 ? '#e8e4da' : '#d24a1c', k % 2 ? '#f2eee4' : '#e05a2a', '#c43c12', null); }
    }
  });
}
// A mailbox on its post (or lying knocked over)
function drawMailbox(q) {
  const cp = {x: q.x, y: q.y, hx: q.down ? Math.cos(q.a) : q.hx, hy: q.down ? Math.sin(q.a) : q.hy};
  queued(() => {
    if (q.down) { drawBox(cp, -0.6, 0.6, -0.05, 0.05, 0, 0.1, '#6b5440', '#7b6450', '#5b4430', null); drawBox(cp, 0.6, 1.05, -0.12, 0.12, 0, 0.24, q.col, tint(q.col, 0.15), tint(q.col, -0.2), null); return; }
    drawBox(cp, -0.05, 0.05, -0.05, 0.05, 0, 1.0, '#6b5440', '#7b6450', '#5b4430', null);
    drawBox(cp, -0.12, 0.12, -0.24, 0.22, 1.0, 1.24, q.col, tint(q.col, 0.15), tint(q.col, -0.2), null);
    drawBox(cp, 0.12, 0.13, -0.05, 0.1, 1.1, 1.3, '#c4302b', '#c4302b', '#c4302b', null);   // the flag
  });
}
// Ground: a driveway from the curb to every nearby garage, and a walk to the front door
function drawWillowMarks() {
  for (const h of willowData().houses) {
    if (Math.abs(h.x - CAMX) > 120 || Math.abs(h.y - CAMY) > 120) continue;
    const rx = -h.dy, ry = h.dx, at = (u, v) => [h.x + h.dx * u + rx * v, h.y + h.dy * u + ry * v];
    const toGarage = h.gar && Math.abs(h.driveU - h.gu) < 0.1, front = Math.min(...h.rects.map(r => r[2]));
    const a = at(h.driveU, -(WB_SET - WB_RW) + 0.1), b = at(h.driveU, toGarage ? (h.style === 'bungalow' ? 2 : front) : front - 1.5);   // (the bungalow's garage stands out back)
    lotPaint(a[0], a[1], b[0], b[1], toGarage ? 4.4 : 3, '#8d8a83');
    const fr = Math.min(...h.rects.map(r => r[2])), c = at(h.du, -(WB_SET - WB_RW - WB_WALK)), d = at(h.du, fr);
    lotPaint(c[0], c[1], d[0], d[1], 1.2, '#a9a59c');
  }
}
// Mailboxes and parked cars (both renderers: they move or are cars), and on Classic the houses and walls too
function addWillowItems(items, dist, glS) {
  const D = willowData(), cfx = Math.cos(CAMYAW), cfy = Math.sin(CAMYAW), low = LOWG();
  const ahead = (x, y, r) => (x - CAMX) * cfx + (y - CAMY) * cfy > -r;
  for (const q of D.mail) { if (!ahead(q.x, q.y, 3)) continue; const d = dist(q.x, q.y); if (d < (low ? 70 : 110)) glcItem(items, d, q.x, q.y, () => drawMailbox(q)); }
  for (const c of D.cars) { if (!ahead(c.x, c.y, 5)) continue; const d = dist(c.x, c.y); if (d < (low ? 80 : 140) && (glS || !hiddenByTerrain(c.x, c.y))) glcItem(items, d, c.x, c.y, () => { PARKED_CAR = true; drawOther(c.body, c.x, c.y, c.h, c.paint); PARKED_CAR = false; }); }
  if (glS) return;
  for (const h of D.houses) { if (!ahead(h.x, h.y, 16)) continue; const d = dist(h.x, h.y); if (d < 150 && !hiddenByTerrain(h.x, h.y)) items.push({d, fn: () => drawWillowHouse(h)}); }
  for (const e of D.extras) { if (LOC && e.kind === 'closed') continue; const d = dist(e.x, e.y); if (d < 200) items.push({d, fn: () => drawWillowExtra(e)}); }
}
