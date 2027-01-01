/* ---------- Willow Bend: a winding subdivision ---------- */
// A newer suburb, laid out the way real subdivisions are: a loop road (Willow Bend Dr) with a street across the middle
// (Heron Way), a connector (Quail Run), cul-de-sacs off them each ending in a turning circle round a planted island, and an
// entrance (Willow Bend Entrance, between two stone walls) off a county road along the south edge (Old Mill Rd). The
// streets are smooth curves (Catmull-Rom through hand-placed points) cut into 4 m pieces for SEGS, like a town's network.
// Houses line both sides, set back the same distance from the curb and turned to face it, in six styles (ranch, colonial,
// cape cod with dormers, split-level, craftsman bungalow with a porch, modern flat-roofed boxes), each with its own
// colors, garage, door, windows and mailbox; some have a picket fence or a car in the driveway. Houses, fences, trees,
// parked cars and the walls are solid (willowStep); mailboxes get knocked flat. Built once, from a fixed seed.
const WB_RW = 4, WB_BULB = 13, WB_SET = 20, WB_WALK = 3;   // road half width, turning circle's outer radius, house center back from the road's center, the sidewalk's far edge from the road's edge
const WB_STREETS = [   // [name, control points, closed loop, turning circle at the end, no houses]
  ['Willow Bend Dr', [[80, 120], [250, 60], [450, 80], [620, 150], [690, 310], [630, 470], [460, 545], [270, 535], [110, 460], [45, 290]], true],
  ['Heron Way', [[45, 290], [180, 250], [320, 320], [470, 270], [580, 300], [690, 310]]],
  ['Quail Run', [[320, 320], [300, 410], [370, 470], [460, 545]]],
  ['Fox Hollow Ct', [[250, 60], [270, 130], [235, 185]], false, true],
  ['Aspen Ct', [[620, 150], [545, 175], [500, 215]], false, true],
  ['Birch Hollow Ct', [[110, 460], [170, 400], [215, 405]], false, true],
  ['Sparrow Ct', [[630, 470], [550, 420], [520, 370]], false, true],
  ['Lark Ct', [[450, 80], [470, 15], [430, -35]], false, true],
  ['Cedar Knoll Ct', [[45, 290], [-20, 330], [-60, 385]], false, true],
  ['Meadow Ct', [[690, 310], [760, 340], [790, 400]], false, true],
  ['Willow Bend Entrance', [[270, 535], [276, 590], [272, 640]], false, false, true],
  ['Old Mill Rd', [[-160, 660], [40, 648], [272, 640], [500, 650], [760, 668]], false, false, true],
  // Two more county roads out of the subdivision, closed at the far end (in the open world they lead on to the rally
  // stage and the airfield)
  ['Ridge Rd', [[250, 60], [256, -20], [262, -110]], false, false, true],
  ['Mill Pond Rd', [[620, 150], [720, 136], [810, 124], [880, 118]], false, false, true],
];
// The street center lines (every 4 m) and turning circles: cheap, built at load (the map picker's outline uses them)
const WB_LINES = (() => {
  const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t, f = k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3); return [f(0), f(1)]; };
  return WB_STREETS.map(([name, pts, closed, bulb, bare]) => {
    const n = pts.length, pl = [];
    const P = i => closed ? pts[(i + n) % n] : i < 0 ? [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]] : i >= n ? [2 * pts[n - 1][0] - pts[n - 2][0], 2 * pts[n - 1][1] - pts[n - 2][1]] : pts[i];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const b = P(i), c = P(i + 1), k = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 4));
      for (let j = 0; j < k; j++) pl.push(cr(P(i - 1), b, c, P(i + 2), j / k));
    }
    pl.push(closed ? pl[0] : pts[n - 1]);
    let ring = null;
    if (bulb) {   // the turning circle: a ring of road round an island, its center line passing through the street's end
      const p = pl[pl.length - 1], q = pl[pl.length - 3], dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy), R = WB_BULB - WB_RW;
      const cx = p[0] + dx / d * R, cy = p[1] + dy / d * R, a0 = Math.atan2(-dy, -dx);
      ring = {cx, cy, R, a0, dx: dx / d, dy: dy / d, pts: []};
      for (let k = 0; k <= 32; k++) { const a = a0 + k / 32 * Math.PI * 2; ring.pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
    }
    return {name, pl, closed: !!closed, ring, bare: !!bare};
  });
})();
const WB_SEGS = (() => {
  const out = [];
  for (const L of WB_LINES) {
    for (let i = 0; i + 1 < L.pl.length; i++) out.push([...L.pl[i], ...L.pl[i + 1]]);
    if (L.ring) for (let i = 0; i + 1 < L.ring.pts.length; i++) out.push([...L.ring.pts[i], ...L.ring.pts[i + 1]]);
  }
  return out;
})();
const isWillow = () => MAP_KIND === 'willow';
// Rolling ground, a little hillier than Maple Grove (grades up to about 5%)
const willowElev = (x, y) => 3.5 * Math.sin(x / 160 + 0.4) * Math.cos(y / 190) + 1.5 * Math.sin((x + y) / 85);
// Maps: 'circuit', 'circuitR' (the same circuit driven the other way round), 'short' and 'shortR' (the club circuit),
// 'lot', 'strip', 'suburb', 'plot'/'plotR' (the parking lot), 'dirt' (the dirt scramble course) and 'rally'/'rallyR'
const isPlot = () => MAP_KIND === 'plot' || MAP_KIND === 'plotR';
function setMap(kind) {
  if (MAP_KIND === kind) return;
  if (isWorld()) worldExit();
  if (kind === 'world') { worldEnter(); return; }
  MAP_KIND = kind;
  ROUTE_OPEN = OPEN_MAPS.includes(kind);
  CFG.RW = kind === 'coast' || kind === 'coastR' ? COAST_RW : kind === 'notch' || kind === 'notchR' ? 3.3 : kind === 'trail' ? 3.4 : isOffMap(kind) ? OFFROAD[kind].rw : isRaceway(kind) ? RACEWAYS[kind].rw : isMxMap(kind) ? MX_RW : kind === 'night' || kind === 'nightR' || kind === 'freeway' || kind === 'freewayR' ? 7.5 : kind === 'forest' || kind === 'forestR' ? 3.6 : kind === 'suburb' || kind === 'willow' || kind === 'rally' || kind === 'rallyR' || kind === 'pass' || kind === 'passR' ? 4 : isFlatMap(kind) ? 6 : 5;   // narrow streets and mountain roads, a wide speedway and airfield
  if (isNightCity()) useNightLayout(kind === 'freeway' || kind === 'freewayR');
  if (kind === 'suburb' || kind === 'city' || kind === 'willow') buildNetwork(kind === 'city' ? CITY_SEGS : kind === 'willow' ? WB_SEGS : SUBURB_SEGS);
  else buildRoute(kind === 'coast' ? COAST_ROUTE : kind === 'coastR' ? COAST_ROUTE.slice().reverse() : kind === 'notch' ? NOTCH_ROUTE : kind === 'notchR' ? NOTCH_ROUTE.slice().reverse() : kind === 'trail' ? TRAIL_ROUTE : isOffMap(kind) ? OFFROAD[kind].route : isRaceway(kind) ? RACEWAYS[kind].route : isMxMap(kind) ? MX_TRACKS[kind].route : kind === 'night' || kind === 'freeway' ? NIGHT_ROUTE : kind === 'nightR' || kind === 'freewayR' ? reversed(NIGHT_ROUTE) : kind === 'lot' ? LOT_ROUTE : kind === 'strip' ? STRIP_ROUTE
    : kind === 'circuitR' ? reversed(CIRCUIT_ROUTE) : kind === 'short' ? SHORT_ROUTE : kind === 'shortR' ? reversed(SHORT_ROUTE)
    : kind === 'plot' ? PLOT_ROUTE : kind === 'plotR' ? reversed(PLOT_ROUTE) : kind === 'dirt' ? DIRT_ROUTE : kind === 'rally' ? RALLY_ROUTE : kind === 'rallyR' ? reversed(RALLY_ROUTE) : kind === 'forest' ? FOREST_ROUTE : kind === 'forestR' ? reversed(FOREST_ROUTE) : kind === 'oval' ? OVAL_ROUTE : kind === 'ovalR' ? reversed(OVAL_ROUTE)
    : kind === 'airfield' ? AIRFIELD_ROUTE : kind === 'pass' ? PASS_ROUTE : kind === 'passR' ? reversed(PASS_ROUTE) : CIRCUIT_ROUTE);
  DIRT_BALES.length = 0; if (isDirtMap(kind) && kind !== 'forest' && kind !== 'forestR' && kind !== 'trail' && !isOffMap(kind)) placeBales();   // (the forest stage has a crowd instead)
  FANS = null; AIRF_CONES = null; NIGHT = null; NIGHT_RT = null; NIGHT_H = null; TRAIL_D = null; OFF_D = null; NOTCH_RAILS = null;
  RM.d = null;
}

// Terrain: rolling hills across the circuit. Heights in meters.
// Smoothstep from 0 at a to 1 at b (for the lot's mound)
function smooth01(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
function elev(x, y) {
  if (LOC) return worldElev(x + GOX, y + GOY);   // a region's own code, in its own frame, on the world's ground
  if (MAP_KIND === 'world' || MAP_KIND === 'link') return worldElev(x, y);
  return elevKind(MAP_KIND, x, y);
}
// A map's own ground, by its kind (the open world asks each region's directly)
function elevKind(K, x, y) {
  if (K === 'oval' || K === 'ovalR') return ovalElev(x, y);   // the banked speedway
  if (RACEWAYS[K]) return rwElev(K, x, y);   // the paved raceways and the drift park (047)
  if (K === 'strip' || K === 'plot' || K === 'plotR' || isFlatMap(K)) return 0;
  if (K === 'forest' || K === 'forestR') return 1.6 * (9 * Math.sin(x / 170 + 0.6) * Math.cos(y / 150) + 5 * Math.sin(x / 70 - y / 90 + 1.7));   // the wooded hillside
  if (K === 'notch' || K === 'notchR') return notchElev(x, y);   // a valley road between wooded hillsides (see notchHeights)
  if (K === 'coast' || K === 'coastR') return coastElev(x, y);   // the cliffs and beaches (048)
  if (K === 'pass' || K === 'passR') return 2.6 * (9 * Math.sin(x / 170 + 0.6) * Math.cos(y / 150) + 5 * Math.sin(x / 70 - y / 90 + 1.7));   // the mountains
  if (K === 'trail') return trailElev(x, y);
  if (OFFROAD[K]) return offElev(x, y, K);   // the off-road trails (046)
  if (MX_TRACKS[K]) return mxElev(x, y, K);   // Quarry Hill's and Coyote Hills' jumps and berms (045)
  if (K === 'night' || K === 'nightR' || K === 'freeway' || K === 'freewayR') return nightElev(x, y);   // flat but for the raised highway
  if (K === 'city') return 0;   // downtown is flat
  if (K === 'willow') return willowElev(x, y);   // Willow Bend's rolling ground
  if (K === 'suburb') return 2.5 * Math.sin(x / 130 + 0.4) * Math.cos(y / 160) + 1.2 * Math.sin((x + y) / 70);   // gentle rises
  if (K === 'lot') {
    // A smooth 5 m mound on the hill lane (y = 75). It eases up from 175 m to 235 m, steepest (about 12%)
    // around 205 m where the lesson stops, has a short crest, then eases back down to the lot's east edge.
    // The sides roll off over 16 m, so there are no sharp edges for the terrain to stair-step on.
    if (x < 175 || Math.abs(y - 75) > 26) return 0;   // flat everywhere but the mound
    const h = 5 * smooth01(175, 235, x) * (1 - smooth01(262, 298, x));
    const side = 1 - smooth01(10, 26, Math.abs(y - 75));
    return h * side;
  }
  return (9 * Math.sin(x / 170 + 0.6) * Math.cos(y / 150) + 5 * Math.sin(x / 70 - y / 90 + 1.7));
}
// Slope along the truck's heading (rise over run)
function gradeAhead(x, y, h) {
  const c = Math.cos(h), s = Math.sin(h);
  return (elev(x + c, y + s) - elev(x - c, y - s)) / 2;
}
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L ? clamp(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0;
  return Math.hypot(ax + t * dx - px, ay + t * dy - py);
}
// Distance from a point to the nearest road centerline
function distToRoad(x, y) {
  if (MAP_KIND === 'world' || MAP_KIND === 'link') return worldDist(x, y);
  let best = Infinity;
  for (const sg of SEGS) best = Math.min(best, segDist(x, y, sg.ax, sg.ay, sg.bx, sg.by));
  return best;
}
// Position along the route (arc length) closest to a world point
function nearestArc(x, y) {
  let best = Infinity, u = 0;
  for (const sg of SEGS) {
    const t = clamp((x - sg.ax) * sg.dx + (y - sg.ay) * sg.dy, 0, sg.len);
    const d = Math.hypot(sg.ax + sg.dx * t - x, sg.ay + sg.dy * t - y);
    if (d < best) { best = d; u = sg.u0 + t; }
  }
  return u;
}
// World point and direction at arc length u
function pointAt(u) {
  u = clamp(u, 0, ROUTE_LEN);
  let lo = 0, hi = SEGS.length - 1;   // (a binary search: it runs a lot on the long routes)
  while (lo < hi) { const m = (lo + hi) >> 1; if (u <= SEGS[m].u0 + SEGS[m].len) hi = m; else lo = m + 1; }
  const sg = SEGS[lo], s = clamp(u - sg.u0, 0, sg.len);
  return {x: sg.ax + sg.dx * s, y: sg.ay + sg.dy * s, dx: sg.dx, dy: sg.dy};
}
// Traffic signals cycle: 5 s green, 5 s red, offset per signal so they don't all change together.
const greenAt = i => Math.floor((S.t + i * 1.3) / 5) % 2 === 0;

// Cars drive the route. dir +1 keeps to the right-hand lane going forward, dir -1 comes the other way.
function carPos(car) {
  const p = pointAt(car.u), o = car.dir * (CFG.RW / 2 + car.sw);
  return {x: p.x - p.dy * o, y: p.y + p.dx * o, hx: p.dx * car.dir, hy: p.dy * car.dir};
}
function respawn(car, uT) {
  const d = 60 + Math.random() * 150;
  car.u = uT + d <= ROUTE_LEN ? uT + d : Math.max(0, uT - d);
  car.base = car.dir > 0 ? 5 + Math.random() * 4 : 8 + Math.random() * 4;
  car.v = car.base;
  car.sw = 0;
  car.hit = 0;
}
const TRAFFIC_N = 0;  // no traffic on the circuit
function makeTraffic(uT) {
  const cars = [];
  for (let i = 0; i < TRAFFIC_N; i++) {
    const car = {u: 0, dir: i % 2 ? -1 : 1, v: 0, base: 0, sw: 0, hit: 0, col: ['#3d6e9c', '#8c3b3b', '#d9d4c8', '#4f6b3a'][i % 4]};
    respawn(car, uT);
    cars.push(car);
  }
  return cars;
}
// Buildings fill the blocks between streets, never on the road
// The forest stage's woods: about 1,300 trees, two thirds of them planted along the road (from just off its edge out to
// 45 m), the rest across the hills; a third are evergreen pines, the rest broadleaf trees in autumn colors
function makeWoods() {
  const out = [], rnd = Math.random, L = ROUTE_LEN;
  for (let tries = 0; tries < 14000 && out.length < 1300; tries++) {
    let cx, cy;
    if (rnd() < 0.68) { const q = roadside(rnd() * L, (rnd() < 0.5 ? -1 : 1) * (CFG.RW + 2.2 + Math.pow(rnd(), 1.6) * 42)); cx = q.x; cy = q.y; }
    else { cx = -260 + rnd() * 1300; cy = -560 + rnd() * 980; }
    const pine = rnd() < 0.33, r = pine ? 1.7 : 2.6;
    if (distToRoad(cx, cy) < CFG.RW + r + 0.8) continue;
    if (out.some(b => Math.abs(b.cx - cx) < r + 1 && Math.abs(b.cy - cy) < r + 1)) continue;
    out.push(makeTree(cx, cy, pine, rnd, {h: pine ? 11 + rnd() * 8 : 8 + rnd() * 6, autumn: true}));
  }
  return out;
}
// Old Notch Road's woods: a thick wall of fall color right at the shoulder, about 12,500 trees: a treeline every 3-5 m
// on both sides, undergrowth between, and most of the rest planted along the road (from just past the gravel out to 60 m up the banks, thickest near the road, canopies overlapping and reaching
// out over the shoulder), the rest across the hills; one in six a dark hemlock or pine, one in nine a white birch. Seeded, so the woods are the same every drive (you learn the road by its trees).
// Placed with two grids (the road in 40 m cells, the trees in 8 m cells) so it takes a few dozen milliseconds.
function makeNotchWoods() {
  const out = [], rnd = seeded(1620), L = ROUTE_LEN, G = 40, segs = new Map(), trees = new Map();
  for (const g of SEGS) {   // each road piece goes into the cells it passes through
    const i0 = Math.floor(Math.min(g.ax, g.bx) / G), i1 = Math.floor(Math.max(g.ax, g.bx) / G), j0 = Math.floor(Math.min(g.ay, g.by) / G), j1 = Math.floor(Math.max(g.ay, g.by) / G);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = i * 100003 + j; (segs.get(k) || segs.set(k, []).get(k)).push(g); }
  }
  let hit = null;   // (the road piece road() found nearest)
  const road = (x, y) => { let b = 1e9; const ci = Math.floor(x / G), cj = Math.floor(y / G);
    for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) for (const g of segs.get(i * 100003 + j) || []) { const d = segDist(x, y, g.ax, g.ay, g.bx, g.by); if (d < b) { b = d; hit = g; } }
    return b; };
  const ext = ROUTE.reduce((e, [x, y]) => [Math.min(e[0], x), Math.min(e[1], y), Math.max(e[2], x), Math.max(e[3], y)], [1e9, 1e9, -1e9, -1e9]);
  const put = t => { out.push(t); const k = Math.floor(t.cx / 8) * 100003 + Math.floor(t.cy / 8); (trees.get(k) || trees.set(k, []).get(k)).push(t); };
  // The treeline: a tall tree every 3-5 m on both sides just past the gravel, so the woods stand like a wall along the road
  for (const sg of [-1, 1]) for (let u = 4; u < L - 4; u += 3 + rnd() * 2) {
    const q = roadside(u, sg * (CFG.RW + 2.3 + rnd() * 2.2));
    if (road(q.x, q.y) < CFG.RW + 2.1) continue;   // (the inside of a tight bend)
    const pine = rnd() < 0.14;
    put(makeTree(q.x, q.y, pine, rnd, {h: pine ? 14 + rnd() * 8 : 13 + rnd() * 8, peak: true, birch: !pine && rnd() < 0.12}));
  }
  // Undergrowth between them: saplings and shrubs a few meters tall
  for (let k = 0; k < 2600; k++) {
    const q = roadside(rnd() * L, (rnd() < 0.5 ? -1 : 1) * (CFG.RW + 2 + rnd() * 9));
    if (road(q.x, q.y) < CFG.RW + 1.8) continue;
    out.push(makeTree(q.x, q.y, false, rnd, {h: 2.6 + rnd() * 2.6, peak: true}));
  }
  for (let tries = 0; tries < 60000 && out.length < 12500; tries++) {
    let cx, cy;
    if (rnd() < 0.85) { const q = roadside(rnd() * L, (rnd() < 0.5 ? -1 : 1) * (CFG.RW + 2.2 + Math.pow(rnd(), 1.5) * 58)); cx = q.x; cy = q.y; }
    else { cx = ext[0] - 160 + rnd() * (ext[2] - ext[0] + 320); cy = ext[1] - 160 + rnd() * (ext[3] - ext[1] + 320); }
    const pine = rnd() < 0.17, birch = !pine && rnd() < 0.12, r = pine ? 1.5 : 2.2;
    if (road(cx, cy) < CFG.RW + 2.1) continue;   // (trunks just past the gravel; the canopies reach out over the shoulder)
    const ti = Math.floor(cx / 8), tj = Math.floor(cy / 8);
    let clash = false;
    for (let i = ti - 1; i <= ti + 1 && !clash; i++) for (let j = tj - 1; j <= tj + 1 && !clash; j++) for (const b of trees.get(i * 100003 + j) || []) if (Math.abs(b.cx - cx) < r * 0.75 + 0.5 && Math.abs(b.cy - cy) < r * 0.75 + 0.5) { clash = true; break; }
    if (clash) continue;
    const t = makeTree(cx, cy, pine, rnd, {h: pine ? 13 + rnd() * 9 : 12 + rnd() * 8, peak: true, birch});
    put(t);
  }
  // Trimmed back from the guard rails: a tree whose boughs would reach one is bare to above the beam (it may stand lower,
  // down the slope), and a shrub keeps to its own side
  for (const t of out) if (t.trunk < 4) {
    const room = road(t.cx, t.cy) - CFG.RW - RAIL_GAP - 0.5;
    if (t.r <= room) continue;
    const need = elev((hit.ax + hit.bx) / 2, (hit.ay + hit.by) / 2) + 1 - elev(t.cx, t.cy);
    if (t.trunk >= need) continue;
    if (t.h > 6) t.trunk = Math.min(t.h * 0.45, need); else t.r = Math.max(0.5, room);
  }
  return out;
}
function makeCity() {
  const out = [];
  const pine = MAP_KIND === 'pass' || MAP_KIND === 'passR';   // the mountain pass: tall, narrow, dark conifers
  const woods = MAP_KIND === 'forest' || MAP_KIND === 'forestR';   // the forest stage: dense autumn woods right up to the road
  const pal = pine ? [['#2b4a3a', '#1e3a2c'], ['#30513e', '#22402f'], ['#28443a', '#1b3329']] : [['#3f6b34','#2f5227'],['#4c7d3c','#386030'],['#5a7f45','#466539']];
  // The trees fill a box around the circuit; the club circuit's box is drawn round its own, smaller loop
  const club = MAP_KIND === 'short' || MAP_KIND === 'shortR', lotMap = isPlot(), dirt = isDirt() || isRaceway() || isFlatMap(MAP_KIND) || MAP_KIND === 'pass' || MAP_KIND === 'passR';
  if (woods) return makeWoods();   // (dirt: placed round the map's own extent)
  if (isNotchMap()) return makeNotchWoods();
  if (isCoastMap()) return makeCoastWoods();   // (184)
  if (isOffMap()) return offWoods();   // (175)
  // the dirt maps: a box 200 m round the course's own extent
  const ext = dirt ? ROUTE.reduce((e, [x, y]) => [Math.min(e[0], x), Math.min(e[1], y), Math.max(e[2], x), Math.max(e[3], y)], [1e9, 1e9, -1e9, -1e9]) : null;
  const bx0 = dirt ? ext[0] - 200 : lotMap ? -220 : club ? -720 : -700, bw = dirt ? ext[2] - ext[0] + 400 : lotMap ? 800 : club ? 960 : 1400;
  const by0 = dirt ? ext[1] - 200 : lotMap ? -220 : club ? -400 : -500, bh = dirt ? ext[3] - ext[1] + 400 : lotMap ? 660 : club ? 800 : 1000;
  const rwQ = isRaceway() ? RACEWAYS[MAP_KIND] : null, most = rwQ ? rwQ.trees : 300;
  for (let tries = 0; tries < (rwQ ? 5000 : 3000) && out.length < most; tries++) {
    const w = pine ? 2 + Math.random() * 1.6 : 3 + Math.random() * 5, d = pine ? 2 + Math.random() * 1.6 : 3 + Math.random() * 5;
    const cx = bx0 + Math.random() * bw, cy = by0 + Math.random() * bh;
    if (pine && elev(cx, cy) > 10) continue;   // no trees up on the rock and snow
    if ((MAP_KIND === 'oval' || MAP_KIND === 'ovalR') && ovalO(cx, cy).o < 140) continue;
    if (MAP_KIND === 'airfield' && cx > AIRF.bounds[0] && cx < AIRF.bounds[2] && cy > AIRF.bounds[1] && cy < AIRF.bounds[3]) continue;   // the airfield is open   // the speedway: none inside the stadium or its parking
    if (distToRoad(cx, cy) < CFG.RW + Math.max(w, d) / 2 + 3) continue;
    if (isPlot() && cx > -15 && cx < PLOT.W + 15 && cy > -15 && cy < PLOT.H + 15) continue;   // nothing inside the parking lot
    if (MAP_KIND === 'coyote' && (out.length > 110 || coyotePark(cx, cy, 8) || cy < 10 && cy > -45 && cx > 30 && cx < 270)) continue;   // Coyote Hills: few trees, none on the freeride ground or in the pits
    if (rwQ && !rwTreeOk(cx, cy)) continue;   // the raceways: clear of the traps, walls, buildings and lake (177)
    if (isTrailMap() && elev(cx, cy) < TRAIL_ZW + 1) continue;   // nor in Boulder Canyon's rivers
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2;
    if (out.some(b => x0 < b.x1 + 2 && x1 > b.x0 - 2 && y0 < b.y1 + 2 && y1 > b.y0 - 2)) continue;
    const c = pal[Math.floor(Math.random() * pal.length)];
    // The mountain pass grows only pines; elsewhere about one tree in five is a pine among the broadleaf trees
    out.push(makeTree(cx, cy, pine || Math.random() < 0.2, Math.random, {x0, x1, y0, y1, h: pine ? 8 + Math.random() * 9 : 4 + Math.random() * 9, c1: c[0], c2: c[1]}));
  }
  return out;
}

function newState() {
  return {
    vy: 0, r: 0, ax: 0, ww: 0, tow: 0, spin: false, x: 0, y: 0, h: Math.atan2(ROUTE[1][1] - ROUTE[0][1], ROUTE[1][0] - ROUTE[0][0]), v: 0, steer: 0,
    rpm: 0, thr: 0, brake: 0, clutch: 0,
    // Engine health (100 new, 0 finished; a career car brings its own), temperature in C, and the body's pitch
    health: CAREER_CAR ? CAREER_CAR.engine : 100, soc: CFG.electric ? 0.95 : CFG.eAxle || CFG.rearAssist ? 0.8 : 0.6, ima: 0, autoStop: false, hz: 0, vz: 0, airTank: 1, thrust: false, fuel: CAREER_CAR && CAREER_CAR.fuel !== undefined ? Math.min(CAREER_CAR.fuel, CFG.tank || 50) : CFG.tank || 50, fuelUsed: 0, fuelRate: 0,
    tread: CAREER_CAR && CAREER_CAR.tread !== undefined ? CAREER_CAR.tread : 100, rain: 0, temp: 72, hot: false, beepAt: 0, dead: false, overT: 0, wrongT: 0, pitch: 0, pitchV: 0,
    gear: 0, engineOn: false, cranking: 0, hand: false, t: 0, cut: false, nos: false, nosLeft: 1,
    started: false, finished: false, off: false,
    elapsed: 0, lap: 0, lapStart: 0, best: null, lastU: 0, reds: 0, corners: 0, crashes: 0, stalls: 0, grinds: 0, offT: 0, grinding: false, grindT: 0,
    cornerDone: ROUTE.map(() => false),
    traffic: makeTraffic(0),
    city: MAP_KIND === 'lot' || isNightMap() ? [] : MAP_KIND === 'city' ? cityTrees() : MAP_KIND === 'world' ? worldTrees() : MAP_KIND === 'suburb' ? suburbTrees() : MAP_KIND === 'willow' ? willowTrees() : makeCity()
  };
}
let S = newState();
const KEYS = {};
const BOOMS = [];
const penalty = () => S.elapsed + S.reds * 10 + S.corners * 3 + S.crashes * 5 + S.stalls * 5 + S.grinds * 1.5 + S.offT;

