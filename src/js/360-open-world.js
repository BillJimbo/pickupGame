/* ---------- Open world ---------- */
// One county made of the game's own maps, laid out like a real place (mountains, farms, a town in a ring road, plains,
// badlands, a river with bridges) and joined by county roads. Each map is a region placed at an offset in the world and keeps everything it has on its own: its road,
// road raster, ground, trees, houses, rocks, rails, cones, collisions. Its code runs unchanged, in its own frame:
// withRegion(R, fn) swaps the region's road and raster into the globals (MAP_KIND, SEGS, ROUTE, RM, ...), moves the
// camera and the car into its frame, runs fn, and puts everything back. Things a region draws go into the world's frame
// on the way out (GOX, GOY in the glc emitters and the scenery builder). The ground between regions is a gentle rolling
// countryside (worldBase); each region's own ground blends into it over a margin round its box (blend, wide for the
// mountains); the land itself has zones (worldZones, worldLand) and a river carved through it (riverCarve). The connecting roads (WORLD.links) are laid on their own smoothed, grade-limited profile, cutting and
// filling the ground beside them, and painted by worldSurface. The car's physics run in the region it is in
// (worldPhysics), or in 'link' (the open road) while it is on a connecting road. Nothing here is a raster of the whole
// world: the connecting roads are found through 16 m and 32 m grids of their pieces, so the world costs a few megabytes.
const LINK_RW = 4, RING_RW = 7.5, LINK_RWMAX = 7.5;   // the two-lane county roads' half width; the four-lane Beltway's
// The county, laid out like a real place (x east, y south, meters): mountains along the north (the pass, the forest stage,
// the rally stage in the western foothills), Old Notch Road in the fall woods to the northeast, the town in the middle
// ringed by the Beltway (Maple Grove, Downtown, the driving school; Willow Bend just west across the river), farmland to
// the west (the country road circuit), the fairground by the river north of the Beltway, flat plains to the east (the airfield with the drag strip on its
// old runway, the mall, the motorsport park), and red badlands to the south (Boulder Canyon). c: where the middle of
// each region's box (its roads plus pad) sits.
const WORLD_SPECS = [
  {kind: 'willow', name: 'Willow Bend', c: [3300, 4900], pad: 60, blend: 150},
  {kind: 'suburb', name: 'Maple Grove', c: [5200, 5150], pad: 60, blend: 120},
  {kind: 'city', name: 'Downtown', c: [6300, 5250], pad: 60, blend: 120},
  {kind: 'lot', name: 'Driving school', c: [5250, 6050], pad: 60, blend: 100, bounds: () => [0, 0, 300, 140]},
  {kind: 'plot', name: 'Mall parking lot', c: [7950, 5200], pad: 60, blend: 120, bounds: () => [0, 0, PLOT.W, PLOT.H]},
  {kind: 'circuit', name: 'Country road circuit', c: [1600, 6300], pad: 60, blend: 200},
  {kind: 'dirt', name: 'Fairground', c: [4520, 4080], pad: 60, blend: 150},   // (by the river north of the Beltway, a short ride from the story's storage unit)
  {kind: 'mx', name: 'Quarry Hill motocross', c: [2700, 3860], pad: 40, blend: 140},   // (across the river from the Fairground)
  {kind: 'coyote', name: 'Coyote Hills bike park', c: [2600, 7850], pad: 40, blend: 160},   // (where the farms run out into the badlands)
  {kind: 'rally', name: 'Rally stage', c: [1500, 3000], pad: 60, blend: 220},
  {kind: 'pass', name: 'Mountain pass', c: [3000, 1600], pad: 60, blend: 450},
  {kind: 'forest', name: 'Forest stage', c: [5400, 2000], pad: 60, blend: 260},
  {kind: 'notch', name: 'Old Notch Road', c: [8400, 2600], pad: 60, blend: 300},
  {kind: 'airfield', name: 'Airfield', c: [10000, 4400], pad: 20, blend: 150, bounds: () => AIRF.bounds},
  {kind: 'strip', name: 'Drag strip', c: [10000, 5450], pad: 60, blend: 120},
  {kind: 'short', name: 'Motorsport park', c: [10600, 6550], pad: 60, blend: 150},
  {kind: 'oval', name: 'Speedway', c: [8800, 6500], pad: 20, blend: 160, bounds: () => [-250, -160, 650, 360]},   // (with its gate, OVAL_GATE)
  {kind: 'trail', name: 'Boulder Canyon', c: [7600, 9300], pad: 80, blend: 300},
  {kind: 'night', name: 'Midnight City', c: [12080, 5600], pad: 20, blend: 160, bounds: () => NIGHT_EDGE},   // (the big city out on the eastern plains, its sides open: 185)
  // The off-road trails (046): the forest in the far northwest, the snowbound ridge in the high mountains between the pass
  // and the forest stage, the swamp on the low ground west of the river, the dunes past the canyon in the southeast
  {kind: 'cedar', name: 'Cedar Hollow', c: [1300, 1400], pad: 40, blend: 200},
  {kind: 'frost', name: 'Frostbite Ridge', c: [4520, 650], pad: 45, blend: 240},
  {kind: 'bayou', name: 'Blackwater Bayou', c: [3420, 6480], pad: 40, blend: 150},
  {kind: 'dunes', name: 'Sidewinder Dunes', c: [10300, 9200], pad: 45, blend: 260},
  // The paved raceways and the drift park (047): the drift park on the plains between the mall and the airfield, Loon Lake
  // in the farmland, Kestrel Ridge where the mountains begin, Red Mesa in the badlands
  {kind: 'drift', name: 'Smokehouse Drift Park', c: [8700, 4740], pad: 60, blend: 120},
  {kind: 'lakeside', name: 'Loon Lake Raceway', c: [1500, 4640], pad: 60, blend: 160},
  {kind: 'kestrel', name: 'Kestrel Ridge Raceway', c: [6120, 3300], pad: 60, blend: 200},
  {kind: 'mesa', name: 'Red Mesa Raceway', c: [5100, 9100], pad: 60, blend: 220},
];
// The Beltway: a four-lane ring road round the town, a rounded rectangle with gentle wanders (ringPts)
const WORLD_RING = {x0: 4500, y0: 4500, x1: 7250, y1: 7350, r: 450};
// The river (Cedar River): down from the mountains between Willow Bend and the town, then east along the south of the
// Beltway and out past the motorsport park. w: half the water's width. Smoothed through these points (crSmooth).
const WORLD_RIVER = {w: 9, pts: [[4350, 2300], [4230, 3300], [4140, 4300], [4180, 5300], [4230, 6300], [4300, 7200], [4700, 7750], [5600, 7900],
  [6700, 8000], [7800, 7920], [8800, 7700], [9800, 7650], [10700, 7950], [11600, 8350], [12500, 8600], [13300, 8780]]};
const RIVER_REACH = 60;   // how far from the river's middle its banks can cut into the land
// The roads between them, each from one place's road to another's. An end is a road's own end that carries straight on
// (end 0 or 1: the drag strip, Old Notch Road, Willow Bend's county roads by street name), a point on the parking lot's
// edge, the Beltway ({r: 'ring'}: its nearest point, leaving square to it), or (no more than the region) the point of
// the region's road nearest the other end, leaving square to it. Or a spot on a loop ({r, u, side}: u meters round it,
// leaving square to the right, 1, or the left, -1), or the nearest point of another county road ({link: [a, b]}: the one
// between those two places, which must come earlier in the list). bow: how far to the side a long road bends, as a share
// of its length (else drawn from the seed).
const WORLD_LINKS = [
  [{r: 'willow', street: 'Ridge Rd', end: 1}, {r: 'pass'}],   // north over the mountains
  [{r: 'pass'}, {r: 'rally'}],
  [{r: 'rally'}, {r: 'circuit'}],   // down the western foothills to the farms
  [{r: 'willow', street: 'Old Mill Rd', end: 0}, {r: 'circuit'}],
  [{r: 'dirt'}, {r: 'ring'}],   // the fairground, just off the Beltway's northwest corner
  [{r: 'willow', street: 'Mill Pond Rd', end: 1}, {r: 'ring'}],   // across the river into town
  [{r: 'willow', street: 'Old Mill Rd', end: 1}, {r: 'ring'}],
  [{r: 'ring'}, {r: 'suburb'}],
  [{r: 'ring'}, {r: 'city'}],
  [{r: 'suburb'}, {r: 'city'}],
  [{r: 'suburb'}, {r: 'lot'}],
  [{r: 'ring'}, {r: 'lot'}],
  [{r: 'ring'}, {r: 'plot', at: [0, 110], dir: [-1, 0]}],   // out east to the mall
  [{r: 'plot', at: [360, 110], dir: [1, 0]}, {r: 'airfield'}],
  [{r: 'plot', at: [180, 220], dir: [0, 1]}, {r: 'strip', end: 0}],
  [{r: 'strip', end: 1}, {r: 'short'}],
  [{r: 'airfield'}, {r: 'notch', end: 1}],   // up into the fall woods
  [{r: 'notch', end: 0}, {r: 'forest'}],
  [{r: 'forest'}, {r: 'pass'}],   // the mountain road
  [{r: 'ring'}, {r: 'forest'}],   // up the valley from town
  [{r: 'ring'}, {r: 'trail'}],   // south over the river to the canyon
  [{r: 'short'}, {r: 'trail'}],
  [{r: 'dirt'}, {r: 'mx'}],   // west over the river from the Fairground
  [{r: 'mx'}, {r: 'rally'}],
  [{r: 'ring'}, {r: 'oval', at: [OVG.x, 330], dir: [0, 1]}],   // east to the speedway's gate (its road comes out through the back-straight stands)
  [{r: 'circuit'}, {r: 'coyote', at: [30, -4.4], dir: [0, -1]}],   // south from the farms to the bike park
  [{r: 'coyote', at: [442.4, 211], dir: [1, 0]}, {r: 'trail'}],   // and on through the badlands to the canyon
  [{r: 'ring'}, {r: 'coyote', at: [342, -4.4], dir: [0, -1]}],   // or over the river from the Beltway's southwest corner
  [{r: 'short'}, {r: 'night', at: [-131, 0], dir: [-1, 0]}],   // east from the motorsport park into Midnight City
  [{r: 'airfield'}, {r: 'night', at: [750, -81], dir: [0, -1]}],   // and from the airfield, in from the north
  // (new roads go at the end: the ones above draw their bends from one seed in order)
  [{r: 'rally'}, {r: 'cedar'}],   // on north from the rally stage into the big trees
  [{r: 'cedar'}, {r: 'pass'}],
  [{r: 'pass'}, {r: 'frost'}],   // up into the snow
  [{r: 'frost'}, {r: 'forest'}],
  [{r: 'ring'}, {r: 'bayou'}],   // west over the river from the Beltway into the swamp
  [{r: 'bayou'}, {r: 'circuit'}],
  [{r: 'trail'}, {r: 'dunes'}],   // out of the canyon into the sand
  [{r: 'short'}, {r: 'dunes'}],
  // The raceways and the drift park: each a short road to the nearest county road, and another on to somewhere else
  [{r: 'drift', u: 150, side: -1}, {link: ['plot', 'airfield']}],
  [{r: 'drift', u: 1068, side: -1}, {r: 'plot', at: [180, 0], dir: [0, -1]}, {bow: 0.07}],   // to the mall's north side
  [{r: 'lakeside', u: 870, side: -1}, {link: ['rally', 'circuit']}],
  [{r: 'lakeside', u: 1012, side: -1}, {r: 'circuit'}, {bow: 0.09}],
  [{r: 'kestrel', u: 2070, side: -1}, {link: ['ring', 'forest']}],
  [{r: 'kestrel', u: 720, side: -1}, {link: ['airfield', 'notch']}, {bow: 0.07}],   // east to the edge of the fall woods
  [{r: 'mesa', u: 756, side: -1}, {link: ['coyote', 'trail']}],
  [{r: 'mesa', u: 1746, side: -1}, {r: 'trail'}, {bow: 0.07}],   // on through the badlands to the canyon
];
{ const b = document.querySelector('#mapPick [data-map=world]'); if (b) b.insertAdjacentHTML('afterbegin', mapIcon('world')); }   // (Multiplayer's track button)
// The land between the places: which kind of country is where (0-1 each), and its height
const ZN = {m: 0, b: 0, f: 0, p: 0, fl: 0};
function worldZones(x, y) {
  ZN.m = smooth01(3900, 2000, y) * (1 - 0.6 * smooth01(6800, 8000, x));   // the mountains (lower to the east)
  ZN.b = smooth01(8100, 8900, y);   // the badlands
  ZN.f = smooth01(3000, 2400, x) * smooth01(4300, 5200, y) * (1 - ZN.b);   // the farmland
  ZN.p = smooth01(8600, 9300, x) * (1 - smooth01(3900, 3300, y)) * (1 - ZN.b);   // the plains
  ZN.fl = smooth01(6500, 7300, x) * (1 - smooth01(3700, 4300, y));   // the fall woods
  return ZN;
}
const worldBase = (x, y) => 4 * Math.sin(x / 310 + 1) * Math.cos(y / 270) + 2 * Math.sin((x - y) / 150 + 0.5);
function worldLand(x, y) {
  const Z = worldZones(x, y);
  let h = worldBase(x, y) * (1 - 0.7 * Z.f - 0.7 * Z.p);
  if (Z.m > 0) {
    const r1 = 1 - Math.abs(Math.sin(x / 430 + 0.7 * Math.sin(y / 510))), r2 = 0.5 + 0.5 * Math.cos(x / 690 - y / 380);
    h += Z.m * (26 + 30 * r1 * r2 + 6 * Math.sin(x / 170) * Math.cos(y / 190));   // ridges and peaks
  }
  if (Z.fl > 0) h += Z.fl * (6 + 8 * Math.sin(x / 210 + 2) * Math.cos(y / 190));
  if (Z.b > 0) {
    const n = Math.sin(x / 240 + 1) * Math.cos(y / 210 - 0.5) + 0.6 * Math.sin((x + 1.3 * y) / 140);
    h += Z.b * (3 + 10 * smooth01(0.3, 0.42, n) + Math.sin(x / 37 + y / 53));   // flat-topped mesas with steep sides
  }
  return h;
}
// How much a region's own ground counts here: 1 in its box, easing to 0 across its blend margin
function regionW(R, x, y) {
  const b = R.box, dx = x < b[0] ? b[0] - x : x > b[2] ? x - b[2] : 0, dy = y < b[1] ? b[1] - y : y > b[3] ? y - b[3] : 0;
  if (dx === 0 && dy === 0) return 1;
  if (dx > R.blend || dy > R.blend) return 0;
  const d = Math.hypot(dx, dy);
  return d >= R.blend ? 0 : 1 - smooth01(0, R.blend, d);
}
const boxDist = (R, x, y) => { const b = R.box; return Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3])); };
// The ground with no connecting roads: the regions' own ground blended over the land, with the river cut into it
function worldNatural(x, y) {
  let sw = 0, sh = 0;
  for (const R of WORLD.regions) { const w = regionW(R, x, y); if (w > 0) { sw += w; sh += w * elevKind(R.kind, x - R.ox, y - R.oy); } }
  const h = sw >= 1 ? sh / sw : sw === 0 ? worldLand(x, y) : worldLand(x, y) * (1 - sw) + sh;
  return WORLD.rg ? riverCarve(x, y, h) : h;
}
// The river near a point: its distance from the middle and the water's level there (one shared object), or null. Each
// 32 m cell lists the river's pieces within RIVER_REACH of it, so a point far from the river costs one lookup.
const RN = {d: 0, z: 0};
function riverNear(x, y) {
  const G = WORLD.rg;
  if (!G) return null;
  const i = Math.floor((x - G.x0) / 32), j = Math.floor((y - G.y0) / 32);
  if (i < 0 || j < 0 || i >= G.nx || j >= G.ny) return null;
  const L = G.c[j * G.nx + i];
  if (!L) return null;
  let best = 1e9, bz = 0;
  for (const g of L) {
    const t = clamp((x - g.ax) * g.dx + (y - g.ay) * g.dy, 0, g.len), ex = g.ax + g.dx * t - x, ey = g.ay + g.dy * t - y, d = ex * ex + ey * ey;
    if (d < best) { best = d; bz = g.z0 + (g.z1 - g.z0) * t / g.len; }
  }
  RN.d = Math.sqrt(best); RN.z = bz;
  return RN.d < RIVER_REACH ? RN : null;
}
// The river's channel: a bed about 1.9 m under the water, banks climbing at about 1 in 3, and nothing cut past its reach
function riverCarve(x, y, h) {
  const r = riverNear(x, y);
  if (!r) return h;
  const w = WORLD.river.w, d = r.d;
  const c = (d < w ? r.z - 1.9 * (1 - (d / w) * (d / w)) : r.z + 0.35 * (d - w)) + Math.max(0, d - (RIVER_REACH - 15)) * 4;
  return Math.min(h, c);
}
// The ground: the connecting roads level their own strip and blend back into the land up to 20 m out (less near their
// ends, so they never flatten the road they join)
function worldElev(x, y) {
  const n = s3TentElev(x, y, padElev(x, y, worldNatural(x, y))), c = linkNear(x, y, LINK_RWMAX + 22);
  if (!c || c.s <= 0) return n;
  const f = c.s * (1 - smooth01(c.rw + 1.5, c.rw + 1.5 + c.b, c.d));
  return n + (c.z - n) * f;
}
// The nearest piece of connecting road within maxD (its distance, how far along its road, the road's height, how
// strongly it levels the ground there, and its half width), or null. One shared object, so read it before the next call.
const LN = {d: 0, u: 0, z: 0, s: 0, b: 0, rw: 4, seg: null};
function linkNear(x, y, maxD) {
  const G = WORLD.lg, C = 16;
  const i0 = Math.max(0, Math.floor((x - maxD - G.x0) / C)), i1 = Math.min(G.nx - 1, Math.floor((x + maxD - G.x0) / C));
  const j0 = Math.max(0, Math.floor((y - maxD - G.y0) / C)), j1 = Math.min(G.ny - 1, Math.floor((y + maxD - G.y0) / C));
  let best = maxD, bs = null, bt = 0;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const L = G.c[j * G.nx + i];
    if (L) for (const g of L) {
      const t = clamp((x - g.ax) * g.dx + (y - g.ay) * g.dy, 0, g.len), ex = g.ax + g.dx * t - x, ey = g.ay + g.dy * t - y, d = Math.sqrt(ex * ex + ey * ey);
      if (d < best) { best = d; bs = g; bt = t; }
    }
  }
  if (!bs) return null;
  const f = bt / bs.len;
  LN.d = best; LN.u = bs.cu + bt; LN.z = bs.z0 + (bs.z1 - bs.z0) * f; LN.s = bs.s0 + (bs.s1 - bs.s0) * f; LN.b = bs.b0 + (bs.b1 - bs.b0) * f; LN.rw = bs.rw; LN.seg = bs;
  return LN;
}
// Is a point within m of a connecting road's edge?
const nearLink = (x, y, m) => { const c = linkNear(x, y, LINK_RWMAX + m); return !!c && c.d < c.rw + m; };
// The distance to the nearest road of any kind (regions' and connecting), and in WORLD.dn the nearest for each region
// (and the connecting roads last), from the 32 m grid of every piece of road in the world
// The nearest road within maxD only (quick: a 16 m grid, the few cells in reach), each region's in WORLD.dn (99 beyond
// reach), the connecting roads last; returns the nearest of all
function roadNear(x, y, maxD) {
  const W = WORLD, G = W.ag16, C = 16, dn = W.dn;
  dn.fill(99);
  const i0 = Math.max(0, Math.floor((x - maxD - G.x0) / C)), i1 = Math.min(G.nx - 1, Math.floor((x + maxD - G.x0) / C));
  const j0 = Math.max(0, Math.floor((y - maxD - G.y0) / C)), j1 = Math.min(G.ny - 1, Math.floor((y + maxD - G.y0) / C));
  let b = 99;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const L = G.c[j * G.nx + i];
    if (L) for (const g of L) { const d = segDist(x, y, g.ax, g.ay, g.bx, g.by); if (d < dn[g.r]) { dn[g.r] = d; if (d < b) b = d; } }
  }
  return b;
}
function worldNearest(x, y) {
  const W = WORLD, G = W.ag, C = 32, dn = W.dn;
  dn.fill(99);
  const ci = Math.floor((x - G.x0) / C), cj = Math.floor((y - G.y0) / C);
  for (let j = Math.max(0, cj - 1); j <= Math.min(G.ny - 1, cj + 1); j++) for (let i = Math.max(0, ci - 1); i <= Math.min(G.nx - 1, ci + 1); i++) {
    const L = G.c[j * G.nx + i];
    if (L) for (const g of L) { const d = segDist(x, y, g.ax, g.ay, g.bx, g.by); if (d < dn[g.r]) dn[g.r] = d; }
  }
  let b = 99; for (let k = 0; k < dn.length; k++) b = Math.min(b, dn[k]);
  return b;
}
const worldDist = (x, y) => worldNearest(x, y);
// Run fn with a region's own road, raster and frame in place (see the top of this block). Also used with WORLD.link,
// the connecting roads (offset 0)
function ctxApply(C) {
  MAP_KIND = C.kind; SEGS = C.segs; ROUTE = C.route; ROUTE_LEN = C.routeLen; ROUTE_OPEN = C.open; CFG.RW = C.rw; CFG.offMax = 1e9;   // (no bogging down far from a road: it is an open world)
  RM.ox = C.rm.ox; RM.oy = C.rm.oy; RM.w = C.rm.w; RM.h = C.rm.h; RM.d = C.rm.d; RM.R = C.rm.R; DIRT_BALES = C.bales;
}
function withRegion(R, fn) {
  const sv = [MAP_KIND, SEGS, ROUTE, ROUTE_LEN, ROUTE_OPEN, CFG.RW, CFG.offMax, RM.ox, RM.oy, RM.w, RM.h, RM.d, RM.R, DIRT_BALES, LOC, GOX, GOY];
  const ox = R.ox - GOX, oy = R.oy - GOY;   // (from wherever we are now)
  ctxApply(R); LOC = R; GOX = R.ox; GOY = R.oy;
  CAMX -= ox; CAMY -= oy; S.x -= ox; S.y -= oy; if (S.trl) { S.trl.x -= ox; S.trl.y -= oy; }
  try { return fn(); } finally {
    CAMX += ox; CAMY += oy; S.x += ox; S.y += oy; if (S.trl) { S.trl.x += ox; S.trl.y += oy; }
    [MAP_KIND, SEGS, ROUTE, ROUTE_LEN, ROUTE_OPEN, CFG.RW, CFG.offMax, RM.ox, RM.oy, RM.w, RM.h, RM.d, RM.R, DIRT_BALES, LOC, GOX, GOY] = sv;
  }
}
// A light version for ground colors: just the region's kind and raster, nothing moved (fn gets local coordinates)
function regionCall(R, fn) {
  const sv = [MAP_KIND, RM.ox, RM.oy, RM.w, RM.h, RM.d, RM.R, CFG.RW, LOC, GOX, GOY];
  MAP_KIND = R.kind; RM.ox = R.rm.ox; RM.oy = R.rm.oy; RM.w = R.rm.w; RM.h = R.rm.h; RM.d = R.rm.d; RM.R = R.rm.R; CFG.RW = R.rw; LOC = null; GOX = GOY = 0;
  try { return fn(); } finally { [MAP_KIND, RM.ox, RM.oy, RM.w, RM.h, RM.d, RM.R, CFG.RW, LOC, GOX, GOY] = sv; }
}
// A connecting road's paint at a point: the nearest road's own (a center line, lane lines on the Beltway, edge lines,
// gravel shoulders), except that plain asphalt of another road wins over lines, so junctions are open
function linkPaintOf(g, d, u) {
  const rw = g.rw;
  if (g.ring) return d < 0.3 ? 18 : Math.abs(d - 3.75) < 0.25 && u % 12 < 4.5 ? 3 : d < rw - 0.8 ? 1 : d < rw - 0.15 ? 3 : d < rw ? 1 : 19;
  return d < 0.25 && u % 12 < 5 ? 18 : d < rw - 0.8 ? 1 : d < rw - 0.15 ? 3 : d < rw ? 1 : 19;   // (a dashed yellow center line, white edge lines, gravel)
}
const LP_OPEN = [];
function linkPaint(x, y) {
  const G = WORLD.lg, C = 16, maxD = LINK_RWMAX + 1.2;
  const i0 = Math.max(0, Math.floor((x - maxD - G.x0) / C)), i1 = Math.min(G.nx - 1, Math.floor((x + maxD - G.x0) / C));
  const j0 = Math.max(0, Math.floor((y - maxD - G.y0) / C)), j1 = Math.min(G.ny - 1, Math.floor((y + maxD - G.y0) / C));
  let best = 1e9, bs = null, bt = 0;
  const opens = LP_OPEN; opens.length = 0;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const L = G.c[j * G.nx + i];
    if (L) for (const g of L) {
      const t = clamp((x - g.ax) * g.dx + (y - g.ay) * g.dy, 0, g.len), ex = g.ax + g.dx * t - x, ey = g.ay + g.dy * t - y, d = Math.sqrt(ex * ex + ey * ey);
      if (d > g.rw + 1.2) continue;
      if (d < best) { best = d; bs = g; bt = t; }
      if (d > 0.5 && d < g.rw - 0.8 && !(g.ring && Math.abs(d - 3.75) < 0.3)) { if (!opens.includes(g.link)) opens.push(g.link); }
    }
  }
  if (!bs) return 0;
  const c = linkPaintOf(bs, best, bs.cu + bt);
  return c !== 1 && opens.some(l => l !== bs.link) ? 1 : c;
}
// What is on the ground here: a connecting road's asphalt, lines and gravel shoulders, or the region's own surface. The
// strongest region and its own surface are kept in WS for worldGroundRgb, which is asked right after.
const WS = {x: NaN, y: NaN, R: null, w: 0, sf: 0, conn: false};
function worldSurface(x, y) {
  const W = WORLD;
  WS.x = x; WS.y = y; WS.R = null; WS.w = 0; WS.sf = 0; WS.conn = false;
  const ps = padSurface(x, y);   // (the story's places: paved lots, 408)
  if (ps) { WS.conn = true; return ps; }
  const csf = linkPaint(x, y);
  for (const R of W.regions) { const w = regionW(R, x, y); if (w > WS.w) { WS.w = w; WS.R = R; } }
  if (WS.R) {
    const R = WS.R, mode = GLT_CRISP[R.kind];
    if (mode && mode !== 6) {
      // On their own these roads are painted by the ground shader from the distance to the center line (their raster is
      // only a rough fill, with wide ragged lines), so here they are painted the same way from that distance
      roadNear(x, y, R.rw + 2.5);
      const d = W.dn[W.regions.indexOf(R)], rw = R.rw;
      WS.sf = mode === 2 ? (d < rw - 0.8 ? 6 : d < rw + 1.2 ? 7 : 0)
        : mode === 3 ? (d < 0.2 ? 18 : d < rw - 0.65 ? 1 : d < rw - 0.15 ? 3 : d < rw ? 1 : d < rw + 1.1 ? 19 : 0)
        : (d < rw - 0.5 ? 1 : d < rw ? 3 : d < rw + 2.2 ? 2 : 0);   // (lines at least half a meter wide: a texel)
    } else WS.sf = regionCall(R, () => surfaceAt(x - R.ox, y - R.oy));
  }
  if (csf === 1 || csf === 18) { WS.conn = true; return csf; }
  if (WS.sf) return WS.sf;   // the region's own road (and its lines) win over a connecting road's lines and shoulders
  if (csf) { WS.conn = true; return csf; }
  return 0;
}
// The land's colors: farm fields in patchwork with hedges and crop rows, dry grass on the plains, a leafy floor in the
// fall woods, rock and snow high in the mountains, red earth in the badlands, and the river's bed and gravel banks
const FIELD_RGB = [[196, 176, 98], [104, 142, 62], [124, 96, 64], [172, 164, 104], [132, 156, 72], [150, 120, 80]];
const mixRgb = (a, b, t) => t <= 0 ? a : t >= 1 ? b : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function fieldRgb(x, y) {
  const a = 0.21, u = x * Math.cos(a) + y * Math.sin(a), v = -x * Math.sin(a) + y * Math.cos(a);
  const fx = Math.floor(u / 170), fy = Math.floor(v / 115), eu = u - fx * 170, ev = v - fy * 115;
  if (eu < 3 || ev < 3) return [82, 108, 56];   // the hedges and tracks between fields
  const hs = Math.abs((fx * 73856093) ^ (fy * 19349663)), c = FIELD_RGB[hs % 6];
  const row = (hs >> 4) & 1 ? eu : ev, k = row % 3 < 1.4 ? 0.92 : 1;   // crop rows one way or the other
  return [c[0] * k, c[1] * k, c[2] * k];
}
function worldCountryRgb(x, y) {
  const r = riverNear(x, y), w = WORLD.river.w;
  if (r && r.d < w + 2.5) return r.d < w ? [70, 78, 64] : [150, 140, 116];
  const h = worldLand(x, y), Z = ZN;   // (worldLand leaves the zones in ZN)
  let c = TERRAIN_PAL[0];
  if (Z.f > 0.02) c = mixRgb(c, fieldRgb(x, y), smooth01(0.2, 0.7, Z.f));
  if (Z.p > 0.02) c = mixRgb(c, [158, 160, 96], Z.p * 0.85);
  if (Z.fl > 0.02) c = mixRgb(c, [128, 110, 70], Z.fl * 0.55);
  if (Z.m > 0.02) { c = mixRgb(c, [146, 138, 122], smooth01(30, 48, h) * Z.m); c = mixRgb(c, [234, 238, 240], smooth01(52, 60, h)); }
  if (Z.b > 0.02) c = mixRgb(c, mixRgb([190, 130, 88], [162, 102, 70], smooth01(6, 12, h - 3)), Z.b);
  return c;
}
// The ground's color: a region's own (the pass's alpine slopes, the forest floor, the canyon), fading into the land
// across its blend margin, or the connecting roads' paint
function worldGroundRgb(x, y, sf) {
  if (WS.x !== x || WS.y !== y) sf = worldSurface(x, y);
  const R = WS.R;
  if (snowing()) {   // snow: white ground, the roads plowed (dark asphalt, white and yellow lines, snowy shoulders), the river open
    const s0 = R && !WS.conn ? WS.sf : sf;   // (a county road's paint, or the region's own surface)
    if (s0 === 1 || s0 === 3 || s0 === 4) return SNOW_PAL[s0];
    if (s0 === 18) return SNOW_PAL[4];
    if (s0 === 19) return [204, 206, 210];
    if (R && RACEWAYS[R.kind] && !WS.conn && WS.sf) return regionCall(R, () => rwGround(x - R.ox, y - R.oy, WS.sf, true));   // (a raceway's gravel, run-off, pit lane and curbs)
    const r = WORLD.rg && riverNear(x, y);
    if (r && r.d < WORLD.river.w) return [64, 72, 70];
    if (R && (R.kind === 'trail' || isOffMap(R.kind) || R.kind === 'city' || R.kind === 'night')) return regionCall(R, () => groundRgb(x - R.ox, y - R.oy, R.flags, WS.sf)).map(v => v + (236 - v) * 0.55);
    return SNOW_PAL[0];
  }
  if (WS.conn) return TERRAIN_PAL[sf] || TERRAIN_PAL[0];
  if (R && R.kind === 'night' && WS.sf === 0) return worldCountryRgb(x, y);   // (past the edge of the city: the plains)
  if (!R) return sf ? TERRAIN_PAL[sf] || TERRAIN_PAL[0] : worldCountryRgb(x, y);
  const c = regionCall(R, () => groundRgb(x - R.ox, y - R.oy, R.flags, WS.sf));
  if (WS.sf === 0 && WS.w < 1) return mixRgb(worldCountryRgb(x, y), c, WS.w);
  return c;
}
// A grid of road pieces (cell size C) over the world's bounds
function worldGrid(segs, C, B) {
  const G = {x0: B[0], y0: B[1], nx: Math.ceil((B[2] - B[0]) / C) + 1, ny: Math.ceil((B[3] - B[1]) / C) + 1, c: null};
  G.c = new Array(G.nx * G.ny);
  for (const g of segs) {
    const i0 = Math.max(0, Math.floor((Math.min(g.ax, g.bx) - G.x0) / C)), i1 = Math.min(G.nx - 1, Math.floor((Math.max(g.ax, g.bx) - G.x0) / C));
    const j0 = Math.max(0, Math.floor((Math.min(g.ay, g.by) - G.y0) / C)), j1 = Math.min(G.ny - 1, Math.floor((Math.max(g.ay, g.by) - G.y0) / C));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * G.nx + i; (G.c[k] || (G.c[k] = [])).push(g); }
  }
  return G;
}
// ---- Sharp road lines in the open world (2026-12-20). The ground's color texture is half a meter a texel, so lines
// painted into it came out as soft blobs. Instead each tile's aux texture (160) carries, near a county road, the Beltway
// or one of the crisp tracks (GLT_CRISP: the circuit, club circuit, pass, dirt course, rally and forest stages, Old Notch
// Road), the signed offset from that road's center line (R), and in B either where the spot is in the dash pattern
// (county roads 0-63, the Beltway 64-127: the signed distance to the nearest dash end, so the dash ends are sharp too) or,
// on a track, its mode and half width; G marks the texels the shader paints (mode 4 in 160). Junctions, town streets
// and the story's paved lots are left to the color texture, as before.
const GWR = {near: false, r: 128, b: 0, o: 0, paint: -1, own: false, rwy: false, curb: 0};   // (own: the paint is the region's own surface code; rwy, curb: a raceway and its curbs' stripes)
// The road pieces within reach of a tile (null: none), split into 4 m blocks of texels (16 x 16 a tile)
function glWorldBlocks(x0, y0, T) {
  const W = WORLD; if (!W || !W.ag16) return null;
  const G = W.ag16, C = 16, M = 12;
  const i0 = Math.max(0, Math.floor((x0 - M - G.x0) / C)), i1 = Math.min(G.nx - 1, Math.floor((x0 + T + M - G.x0) / C));
  const j0 = Math.max(0, Math.floor((y0 - M - G.y0) / C)), j1 = Math.min(G.ny - 1, Math.floor((y0 + T + M - G.y0) / C));
  const set = new Set();
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const L = G.c[j * G.nx + i]; if (L) for (const g of L) set.add(g); }
  if (!set.size) return null;
  const all = [...set], B = 16, bs = T / B, out = new Array(B * B);
  for (let bj = 0; bj < B; bj++) for (let bi = 0; bi < B; bi++) {
    const cx = x0 + (bi + 0.5) * bs, cy = y0 + (bj + 0.5) * bs, reach = M + bs * 0.75;
    out[bj * B + bi] = all.filter(g => segDist(cx, cy, g.ax, g.ay, g.bx, g.by) < reach);
  }
  return out;
}
// The road at a spot for the shader (GWR), or null if no road is within reach
function glWorldRoadAt(x, y, list) {
  const W = WORLD, NR = W.regions.length;
  let be = 1e9, bg = null, bd = 0, bt = 0;
  for (let k = 0; k < list.length; k++) {
    const g = list[k], t = clamp((x - g.ax) * g.dx + (y - g.ay) * g.dy, 0, g.len), ex = g.ax + g.dx * t - x, ey = g.ay + g.dy * t - y, d = Math.sqrt(ex * ex + ey * ey);
    const rw = g.r < NR ? W.regions[g.r].rw : g.rw;
    if (d - rw < be) { be = d - rw; bg = g; bd = d; bt = t; }
  }
  if (!bg || be > 4) return null;   // (out past the painted part, so its neighbors always have a true offset)
  const R = bg.r < NR ? W.regions[bg.r] : null, mode = R ? GLT_CRISP[R.kind] || 0 : bg.ring ? 5 : 4;
  const rw = R ? R.rw : bg.rw, key = R ? -1 - bg.r : bg.link;
  const side = (x - bg.ax) * -bg.dy + (y - bg.ay) * bg.dx >= 0 ? 1 : -1;
  // what the shader paints out to (the end of the shoulder), and whether another road is close: a junction, left as it was
  const outer = mode === 1 ? rw + 2.2 : mode === 3 ? rw + 1.1 : mode === 6 ? rw + 1 : rw + 1.2;
  let near = mode > 0 && bd < outer + 0.6, junc = false, town = false;
  if (near) for (let k = 0; k < list.length; k++) {
    const g = list[k], gk = g.r < NR ? -1 - g.r : g.link;
    if (gk === key) continue;
    const rw2 = g.r < NR ? W.regions[g.r].rw : g.rw;
    if (segDist(x, y, g.ax, g.ay, g.bx, g.by) < rw2 + 3.2) { near = false; junc = true; if (g.r < NR && !GLT_CRISP[W.regions[g.r].kind]) town = true; }
  }
  // (the story's paved lots, and a town's own surface: WS is this spot's, worked out just before by surfaceAt)
  if ((near || junc) && (padSurface(x, y) || (WS.x === x && WS.y === y && WS.R && !GLT_CRISP[WS.R.kind] && WS.sf))) { near = false; town = true; }
  // What the color texture holds here: under a road the shader paints, and at a junction of two such roads, the road's
  // plain surface with no lines (so nothing blurry shows, and the two meet asphalt to asphalt); -1 keeps the old paint
  // (a town's streets, a story lot)
  GWR.paint = -1; GWR.own = false; GWR.rwy = mode === 6; GWR.curb = 0;
  if (mode > 0 && (near || junc) && !town) {
    const sh = outer - rw - 0.4;
    GWR.paint = mode === 2 ? (be < -0.8 ? 6 : be < sh ? 7 : 0) : be < 0 ? 1 : mode === 6 ? 0 : be < sh ? (mode === 1 ? 2 : 19) : 0;
    // (beside a raceway: its gravel, run-off or pit lane, or its grass, and under its own road's edge too, so no dark
    // fringe shows past the white line)
    const Q = WS.R && RACEWAYS[WS.R.kind] ? WS.R : null;
    if (Q && (GWR.paint === 0 || (mode === 6 && near && be > -0.7))) { GWR.paint = regionCall(Q, () => rwUnder(x - Q.ox, y - Q.oy)); GWR.own = true; }
  }
  let step = 0.05;
  if (mode === 4 || mode === 5) {   // where along the dash pattern: county center line dashes 5 m in 12, the Beltway's lane lines 4.5
    const u = bg.cu + bt, L = mode === 5 ? 4.5 : 5, p = ((u % 12) + 12) % 12;
    const f = clamp(p < L ? Math.min(p, L - p) : -Math.min(p - L, 12 - p), -1.55, 1.55);
    GWR.b = Math.round((mode === 5 ? 96 : 32) + f / 0.05);
    if (mode === 5) step = 0.075;
  } else if (mode === 6) {   // (a raceway: its width alone here, its curbs in the second texture)
    GWR.b = 128 + Math.round(rw * 8);
    const L = rwLook(x - R.ox, y - R.oy, RACEWAYS[R.kind]); if (L.g) GWR.curb = rwCurbCode(L, RACEWAYS[R.kind].B);
  } else if (mode) {
    GWR.b = 128 + (mode - 1) * 42 + Math.round(rw * 8);
    step = (rw + 2.6) / 127;
  } else GWR.b = 0;
  GWR.r = Math.max(1, Math.min(255, Math.round(128 + side * bd / step)));
  GWR.o = side * bd;   // (the exact signed offset, sent as 16 bits in the tile's second aux texture)
  GWR.near = near;
  return GWR;
}
const segBounds = segs => segs.reduce((e, g) => [Math.min(e[0], g.ax, g.bx), Math.min(e[1], g.ay, g.by), Math.max(e[2], g.ax, g.bx), Math.max(e[3], g.ay, g.by)], [1e9, 1e9, -1e9, -1e9]);
// The shortest path from one place and heading to another made of arcs of radius r and straights (a Dubins path: the
// six ways of turning left or right, going straight, and turning again), as points about every 4 m pushed onto out
const WORLD_R = 90;   // the connecting roads' tightest bends
function dubinsPts(x0, y0, h0, x1, y1, h1, r, out) {
  const M = v => ((v % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) / r, th = Math.atan2(dy, dx), a = M(h0 - th), b = M(h1 - th);
  const sa = Math.sin(a), sb = Math.sin(b), ca = Math.cos(a), cb = Math.cos(b), cab = Math.cos(a - b), best = {len: 1e18};
  const tryW = (w, t, p, q) => { if (![t, p, q].every(Number.isFinite)) return; const L = t + p + q; if (L < best.len) Object.assign(best, {len: L, w, t, p, q}); };
  let p2 = 2 + d * d - 2 * cab + 2 * d * (sa - sb);
  if (p2 >= 0) { const tmp = Math.atan2(cb - ca, d + sa - sb); tryW('LSL', M(-a + tmp), Math.sqrt(p2), M(b - tmp)); }
  p2 = 2 + d * d - 2 * cab + 2 * d * (sb - sa);
  if (p2 >= 0) { const tmp = Math.atan2(ca - cb, d - sa + sb); tryW('RSR', M(a - tmp), Math.sqrt(p2), M(-b + tmp)); }
  p2 = -2 + d * d + 2 * cab + 2 * d * (sa + sb);
  if (p2 >= 0) { const p = Math.sqrt(p2), tmp = Math.atan2(-ca - cb, d + sa + sb) - Math.atan2(-2, p); tryW('LSR', M(-a + tmp), p, M(-M(b) + tmp)); }
  p2 = -2 + d * d + 2 * cab - 2 * d * (sa + sb);
  if (p2 >= 0) { const p = Math.sqrt(p2), tmp = Math.atan2(ca + cb, d - sa - sb) - Math.atan2(2, p); tryW('RSL', M(a - tmp), p, M(b - tmp)); }
  let c = (6 - d * d + 2 * cab + 2 * d * (sa - sb)) / 8;
  if (Math.abs(c) <= 1) { const p = M(2 * Math.PI - Math.acos(c)), t = M(a - Math.atan2(ca - cb, d - sa + sb) + p / 2); tryW('RLR', t, p, M(a - b - t + p)); }
  c = (6 - d * d + 2 * cab + 2 * d * (sb - sa)) / 8;
  if (Math.abs(c) <= 1) { const p = M(2 * Math.PI - Math.acos(c)), t = M(-a - Math.atan2(ca - cb, d + sa - sb) + p / 2); tryW('LRL', t, p, M(b - a - t + p)); }
  let x = x0, y = y0, h = h0;
  [[best.w[0], best.t], [best.w[1], best.p], [best.w[2], best.q]].forEach(([kind, len]) => {
    const L = len * r, n = Math.max(1, Math.ceil(L / 4)), ds = L / n, k = kind === 'L' ? 1 / r : kind === 'R' ? -1 / r : 0;
    for (let i = 0; i < n; i++) {
      if (k) { const dh = k * ds; x += (Math.sin(h + dh) - Math.sin(h)) / k; y += (Math.cos(h) - Math.cos(h + dh)) / k; h += dh; }
      else { x += Math.cos(h) * ds; y += Math.sin(h) * ds; }
      out.push([x, y]);
    }
  });
  out[out.length - 1] = [x1, y1];   // (exactly on the end)
  return out;
}
// A smooth line through points (Catmull-Rom), about every step meters
function crSmooth(P, step) {
  const out = [], n = P.length, at = i => P[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), m = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < m; k++) {
      const t = k / m, t2 = t * t, t3 = t2 * t, f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(P[n - 1].slice());
  return out;
}
// The Beltway's points every 4 m, clockwise from the top: a rounded rectangle, pushed in and out a little as it goes
function ringPts() {
  const R = WORLD_RING, out = [], cx = (R.x0 + R.x1) / 2, cy = (R.y0 + R.y1) / 2;
  const cs = [[R.x1 - R.r, R.y0 + R.r, -Math.PI / 2], [R.x1 - R.r, R.y1 - R.r, 0], [R.x0 + R.r, R.y1 - R.r, Math.PI / 2], [R.x0 + R.r, R.y0 + R.r, Math.PI]];
  for (let k = 0; k < 4; k++) {
    const [ax, ay, a0] = cs[k], na = Math.ceil(R.r * Math.PI / 2 / 4);
    for (let i = 0; i < na; i++) { const a = a0 + (i / na) * Math.PI / 2; out.push([ax + Math.cos(a) * R.r, ay + Math.sin(a) * R.r]); }
    const [bx, by, b0] = cs[(k + 1) % 4], ex = ax + Math.cos(a0 + Math.PI / 2) * R.r, ey = ay + Math.sin(a0 + Math.PI / 2) * R.r;
    const sx = bx + Math.cos(b0) * R.r, sy = by + Math.sin(b0) * R.r, n = Math.ceil(Math.hypot(sx - ex, sy - ey) / 4);
    for (let i = 0; i < n; i++) out.push([ex + (sx - ex) * i / n, ey + (sy - ey) * i / n]);
  }
  return out.map(([x, y]) => { const a = Math.atan2(y - cy, x - cx), d = Math.hypot(x - cx, y - cy), o = 40 * Math.sin(3 * a + 1) + 15 * Math.sin(7 * a); return [x + (x - cx) / d * o, y + (y - cy) / d * o]; });
}
// Build the world once: each region exactly as setMap leaves it for the Test Track, then the river, the Beltway and the
// connecting roads
function worldBuild() {
  NIGHT_WORLD = true;   // (Midnight City follows the clock here)
  OVAL_GATE = true;   // (the speedway's gate, cut while the world is built and up)
  const t0 = performance.now(), W = {regions: [], dirt: false, ctx: null, trees: null, links: [], banner: null, rg: null};
  WORLD = W;
  MAP_KIND = '';   // (so setMap builds every map afresh)
  for (const sp of WORLD_SPECS) {
    setMap(sp.kind);
    if (!RM.d) buildRoadMap();
    const b = sp.bounds ? sp.bounds() : segBounds(SEGS), box = [b[0] - sp.pad, b[1] - sp.pad, b[2] + sp.pad, b[3] + sp.pad];
    const rd = MX_TRACKS[sp.kind] || RACEWAYS[sp.kind] ? v => 2 * Math.round(v / 2) : Math.round, ox = rd(sp.c[0] - (box[0] + box[2]) / 2), oy = rd(sp.c[1] - (box[1] + box[3]) / 2);   // (a motocross track's or raceway's 2 m height grid stays on the ground mesh's)
    W.regions.push(Object.assign({}, sp, {ox, oy, box: [box[0] + ox, box[1] + oy, box[2] + ox, box[3] + oy], idx: W.regions.length,
      segs: SEGS, route: ROUTE, routeLen: ROUTE_LEN, open: ROUTE_OPEN, rw: CFG.RW, rm: {ox: RM.ox, oy: RM.oy, w: RM.w, h: RM.h, d: RM.d, R: RM.R}, bales: DIRT_BALES,
      flags: {snow: false, pass: sp.kind === 'pass', forest: sp.kind === 'forest' || sp.kind === 'notch', crisp: false, shade: true}}));
    SEGS = []; DIRT_BALES = [];   // (fresh arrays for the next map, so setMap never empties this region's)
  }
  const byKind = k => W.regions.find(R => R.kind === k);
  // The world's bounds (the regions' blend reaches past their boxes; the river runs out past the east edge)
  const WB = W.regions.reduce((e, R) => [Math.min(e[0], R.box[0] - R.blend), Math.min(e[1], R.box[1] - R.blend), Math.max(e[2], R.box[2] + R.blend), Math.max(e[3], R.box[3] + R.blend)], [1e9, 1e9, -1e9, -1e9]);
  for (const [x, y] of WORLD_RIVER.pts) { WB[0] = Math.min(WB[0], x); WB[1] = Math.min(WB[1], y); WB[2] = Math.max(WB[2], x); WB[3] = Math.max(WB[3], y); }
  W.bounds = [WB[0] - 300, WB[1] - 300, WB[2] + 300, WB[3] + 300];
  W.lg = {x0: W.bounds[0], y0: W.bounds[1], nx: 1, ny: 1, c: [null]};   // (no roads while the land is measured)
  // The river: its water level follows the land along it, smoothed and only ever falling downstream, 1.3 m under the banks
  const rp = crSmooth(WORLD_RIVER.pts, 10), nr = rp.length, land = rp.map(([x, y]) => worldNatural(x, y)), zw = new Float64Array(nr);
  for (let k = 0; k < nr; k++) { let a = 0, c = 0; for (let j = Math.max(0, k - 10); j <= Math.min(nr - 1, k + 10); j++) { a += land[j]; c++; } zw[k] = a / c - 1.3; }
  for (let k = 1; k < nr; k++) zw[k] = Math.min(zw[k], zw[k - 1]);
  const rsegs = [];
  for (let k = 0; k < nr - 1; k++) { const [ax, ay] = rp[k], [bx, by] = rp[k + 1], len = Math.hypot(bx - ax, by - ay) || 0.01; rsegs.push({ax, ay, bx, by, len, dx: (bx - ax) / len, dy: (by - ay) / len, z0: zw[k], z1: zw[k + 1]}); }
  W.river = {w: WORLD_RIVER.w, pts: rp, z: zw, segs: rsegs};
  { // each 32 m cell lists the river's pieces within reach of it
    const G = {x0: W.bounds[0], y0: W.bounds[1], nx: Math.ceil((W.bounds[2] - W.bounds[0]) / 32) + 1, ny: Math.ceil((W.bounds[3] - W.bounds[1]) / 32) + 1, c: null}, m = RIVER_REACH + 4;
    G.c = new Array(G.nx * G.ny);
    for (const g of rsegs) {
      const i0 = Math.max(0, Math.floor((Math.min(g.ax, g.bx) - m - G.x0) / 32)), i1 = Math.min(G.nx - 1, Math.floor((Math.max(g.ax, g.bx) + m - G.x0) / 32));
      const j0 = Math.max(0, Math.floor((Math.min(g.ay, g.by) - m - G.y0) / 32)), j1 = Math.min(G.ny - 1, Math.floor((Math.max(g.ay, g.by) + m - G.y0) / 32));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * G.nx + i; (G.c[k] || (G.c[k] = [])).push(g); }
    }
    W.rg = G;
  }
  // The Beltway first (the roads that join it are pinned to its height), then the connecting roads
  const ring = {ring: true, closed: true, pts: ringPts(), rw: RING_RW, ra: RING_RW, rb: RING_RW, name: 'The Beltway'};
  W.links.push(ring);
  const RC = [(WORLD_RING.x0 + WORLD_RING.x1) / 2, (WORLD_RING.y0 + WORLD_RING.y1) / 2];
  const center = e => e.r === 'ring' ? RC : (R => [(R.box[0] + R.box[2]) / 2, (R.box[1] + R.box[3]) / 2])(byKind(e.r));
  // Where each end of a connecting road starts, in world coordinates, and the way out
  const endOf = (e, toward) => {
    if (e.r === 'ring') {   // the Beltway's nearest point, starting at its edge on the side the road goes
      const P = ring.pts; let best = 1e18, k = 0;
      for (let i = 0; i < P.length; i++) { const d = (P[i][0] - toward[0]) ** 2 + (P[i][1] - toward[1]) ** 2; if (d < best) { best = d; k = i; } }
      const a = P[(k + P.length - 1) % P.length], b = P[(k + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
      const sg = (toward[0] - P[k][0]) * -ty + (toward[1] - P[k][1]) * tx > 0 ? 1 : -1, nx = -ty * sg, ny = tx * sg;
      return {x: P[k][0] + nx * (RING_RW - 0.3), y: P[k][1] + ny * (RING_RW - 0.3), dx: nx, dy: ny, ringK: k};
    }
    const R = byKind(e.r);
    if (e.link) {   // another county road's nearest point, from its edge on the side this one goes
      const li = W.links.findIndex(L => L.a && L.a.r === e.link[0] && L.b.r === e.link[1]), P = W.links[li].pts; let best = 1e18, k = 0;
      for (let i = 3; i < P.length - 3; i++) { const d = (P[i][0] - toward[0]) ** 2 + (P[i][1] - toward[1]) ** 2; if (d < best) { best = d; k = i; } }
      const a = P[k - 1], b = P[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
      const sg = (toward[0] - P[k][0]) * -ty + (toward[1] - P[k][1]) * tx > 0 ? 1 : -1;
      return {x: P[k][0] - ty * sg * (LINK_RW - 0.3), y: P[k][1] + tx * sg * (LINK_RW - 0.3), dx: -ty * sg, dy: tx * sg, pin: [li, k]};
    }
    if (e.u !== undefined) { const q = rwBuild(RACEWAYS[e.r]).at(e.u), o = e.side * (R.rw - 0.3); return {x: q.x - q.dy * o + R.ox, y: q.y + q.dx * o + R.oy, dx: -q.dy * e.side, dy: q.dx * e.side}; }
    if (e.street) { const pl = WB_LINES.find(L => L.name === e.street).pl, a = e.end ? pl[pl.length - 1] : pl[0], b = e.end ? pl[pl.length - 2] : pl[1], d = Math.hypot(a[0] - b[0], a[1] - b[1]); return {x: a[0] + R.ox, y: a[1] + R.oy, dx: (a[0] - b[0]) / d, dy: (a[1] - b[1]) / d}; }
    if (e.at) return {x: e.at[0] + R.ox, y: e.at[1] + R.oy, dx: e.dir[0], dy: e.dir[1]};
    if (e.end !== undefined) { const P = R.route, a = e.end ? P[P.length - 1] : P[0], b = e.end ? P[P.length - 2] : P[1], d = Math.hypot(a[0] - b[0], a[1] - b[1]); return {x: a[0] + R.ox, y: a[1] + R.oy, dx: (a[0] - b[0]) / d, dy: (a[1] - b[1]) / d}; }
    let best = 1e18, q = null;   // the nearest point of the region's road to the target, leaving square to the road
    for (const g of R.segs) {
      const tx = toward[0] - R.ox, ty = toward[1] - R.oy, t = clamp((tx - g.ax) * g.dx + (ty - g.ay) * g.dy, 0, g.len), px = g.ax + g.dx * t, py = g.ay + g.dy * t, d = (px - tx) ** 2 + (py - ty) ** 2;
      if (d < best) { best = d; const sgn = (tx - px) * -g.dy + (ty - py) * g.dx > 0 ? 1 : -1; q = {x: px + R.ox, y: py + R.oy, dx: -g.dy * sgn, dy: g.dx * sgn}; }
    }
    return q;
  };
  const rnd = seeded(31337), fixed = e => e.street || e.at || e.end !== undefined || e.u !== undefined;
  for (const [ea, eb, opt] of WORLD_LINKS) {
    let A, B;
    if (fixed(ea)) { A = endOf(ea); B = endOf(eb, [A.x, A.y]); }
    else if (fixed(eb)) { B = endOf(eb); A = endOf(ea, [B.x, B.y]); }
    else { A = endOf(ea, center(eb)); B = endOf(eb, [A.x, A.y]); A = endOf(ea, [B.x, B.y]); B = endOf(eb, [A.x, A.y]); }
    // Out of A along its way out and into B against B's, in arcs of at least WORLD_R joined by straights (the shortest
    // such path); a long road also bends through a point beside its middle, so it is not one long straight
    const hA = Math.atan2(A.dy, A.dx), hB = Math.atan2(-B.dy, -B.dx), D = Math.hypot(B.x - A.x, B.y - A.y), pts = [[A.x, A.y]];
    if (D > 500) {
      const th = Math.atan2(B.y - A.y, B.x - A.x), bow = (opt ? opt.bow : (rnd() < 0.5 ? -1 : 1) * (0.06 + rnd() * 0.07)) * D;
      const M = [(A.x + B.x) / 2 - Math.sin(th) * bow, (A.y + B.y) / 2 + Math.cos(th) * bow], hM = th + (opt ? 0 : (rnd() - 0.5) * 0.5);
      dubinsPts(A.x, A.y, hA, M[0], M[1], hM, WORLD_R, pts); dubinsPts(M[0], M[1], hM, B.x, B.y, hB, WORLD_R, pts);
    } else dubinsPts(A.x, A.y, hA, B.x, B.y, hB, WORLD_R, pts);
    const wide = e => e.link ? LINK_RW : e.r === 'ring' ? RING_RW : byKind(e.r).rw;
    W.links.push({a: ea, b: eb, pts, rw: LINK_RW, ra: wide(ea), rb: wide(eb), ka: A.ringK, kb: B.ringK, pinB: B.pin});
  }
  // Each road's profile: the land's height along it, smoothed over 60 m either way and held to 9% grades, pinned at
  // both ends to the land (or to the Beltway's height where it joins it), and lifted at least 1.8 m over the river
  // where it crosses it (a bridge, with 9% ramps up to it). It levels the ground fully except near the ends.
  const linkSegs = [], w = WORLD_RIVER.w;
  W.bridges = [];
  let uAll = 0;
  W.links.forEach((Lk, li) => {
    const P = Lk.pts, closed = !!Lk.closed, n = P.length, nat = P.map(([x, y]) => worldNatural(x, y)), z = new Float64Array(n), cu = [0];
    const nb = k => closed ? (k + n) % n : Math.max(0, Math.min(n - 1, k));
    for (let k = 1; k < n; k++) cu.push(cu[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]));
    for (let k = 0; k < n; k++) { const m = closed ? 15 : Math.min(15, k, n - 1 - k); let a = 0; for (let j = k - m; j <= k + m; j++) a += nat[nb(j)]; z[k] = a / (2 * m + 1); }
    if (!closed) {   // (pinned, and eased from the pin into the smoothed land over the first and last 40 m)
      const pa = Lk.ka !== undefined ? ring.z[Lk.ka] : nat[0], pb = Lk.pinB ? W.links[Lk.pinB[0]].z[Lk.pinB[1]] : Lk.kb !== undefined ? ring.z[Lk.kb] : nat[n - 1], L0 = cu[n - 1];
      for (let k = 0; k < n; k++) { const ea = smooth01(0, 40, cu[k]), eb = smooth01(0, 40, L0 - cu[k]); z[k] = pa + (z[k] - pa) * ea; z[k] = pb + (z[k] - pb) * eb; }
      z[0] = pa; z[n - 1] = pb;
    }
    const step = (k, j) => 0.09 * Math.hypot(P[k][0] - P[j][0], P[k][1] - P[j][1]);
    const k0 = closed ? 0 : 1, k1 = closed ? n - 1 : n - 2;
    for (let pass = 0; pass < 8; pass++) {
      for (let k = k0; k <= k1; k++) { const j = nb(k - 1), g = step(k, j); z[k] = clamp(z[k], z[j] - g, z[j] + g); }
      for (let k = k1; k >= k0; k--) { const j = nb(k + 1), g = step(k, j); z[k] = clamp(z[k], z[j] - g, z[j] + g); }
    }
    // the bridges: never under the water, and the ramps up to them no steeper than 9%
    const need = new Float64Array(n).fill(-1e9), wet = [];
    for (let k = 0; k < n; k++) { const r = riverNear(P[k][0], P[k][1]); if (r && r.d < w + 12) need[k] = r.z + 1.8; wet.push(!!r && r.d < w + 3);
      for (const R of W.regions) if (OFFROAD[R.kind] && !OFFROAD[R.kind].ice && regionW(R, P[k][0], P[k][1]) > 0.02) need[k] = Math.max(need[k], OFFROAD[R.kind].zw + 0.7); }   // (a causeway across the swamp, never down into its pools)
    if (need.some(v => v > -1e9)) for (let pass = 0; pass < 60; pass++) {
      let moved = false;
      for (let k = k0; k <= k1; k++) { const a = nb(k - 1), b = nb(k + 1), v = Math.max(need[k], z[a] - step(k, a), z[b] - step(k, b)); if (v > z[k] + 1e-6) { z[k] = v; moved = true; } }
      if (!moved) break;
    }
    for (let k = 0; k < n; k++) if (wet[k] && (k === 0 || !wet[k - 1])) { let e = k; while (e + 1 < n && wet[e + 1]) e++; W.bridges.push({li, k0: Math.max(0, k - 2), k1: Math.min(n - 1, e + 2)}); }
    // (eased in from halfway across the road it joins to 6 m past its edge, so a side-sloped road is met by a ramp, not a
    // step, and the road it joins is hardly changed; a narrow cut near the ends)
    const L = cu[n - 1] + (closed ? Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]) : 0);
    const str = closed ? () => 1 : u => Math.min(smooth01(Lk.ra * 0.5, Lk.ra + 6, u), Lk.pinB ? 1 : smooth01(Lk.rb * 0.5, Lk.rb + 6, L - u));   // (at another county road: level with it all the way)
    const band = closed ? () => 20 : u => 3 + 17 * smooth01(0, 60, Math.min(u, L - u));
    Lk.len = L; Lk.z = z;
    for (let k = 0; k < (closed ? n : n - 1); k++) {
      const k2 = (k + 1) % n, [ax, ay] = P[k], [bx, by] = P[k2], len = Math.hypot(bx - ax, by - ay) || 0.01, c2 = k2 ? cu[k2] : L;
      linkSegs.push({ax, ay, bx, by, len, dx: (bx - ax) / len, dy: (by - ay) / len, u0: uAll + cu[k], cu: cu[k], z0: z[k], z1: z[k2], s0: str(cu[k]), s1: str(c2), b0: band(cu[k]), b1: band(c2),
        link: li, r: W.regions.length, rw: Lk.rw, ring: !!Lk.ring});
    }
    uAll += L;
  });
  W.linkSegs = linkSegs;
  W.lg = worldGrid(linkSegs, 16, W.bounds);
  // Every piece of road in the world, in world coordinates, for distances and for knowing which region the car is in
  const all = linkSegs.slice();
  for (const R of W.regions) for (const g of R.segs) all.push({ax: g.ax + R.ox, ay: g.ay + R.oy, bx: g.bx + R.ox, by: g.by + R.oy, len: g.len, dx: g.dx, dy: g.dy, u0: 0, r: R.idx});
  W.ag = worldGrid(all, 32, W.bounds); W.ag16 = worldGrid(all, 16, W.bounds);
  W.dn = new Float64Array(W.regions.length + 1);
  const dummy = {ox: 0, oy: 0, w: 1, h: 1, d: new Uint8Array(1), R: 0.5};
  const L0 = W.links[1].pts;
  W.link = {kind: 'link', name: '', ox: 0, oy: 0, segs: linkSegs, route: [L0[0], L0[1]], routeLen: uAll, open: true, rw: LINK_RW, rm: dummy, bales: []};
  W.top = {kind: 'world', ox: 0, oy: 0, segs: linkSegs, route: [L0[0], L0[1]], routeLen: uAll, open: true, rw: LINK_RW, rm: dummy, bales: []};
  if (DEV) {   // (a check while laying out: regions whose ground would overlap)
    for (const a of W.regions) for (const b of W.regions) if (a.idx < b.idx) {
      const dx = Math.max(a.box[0] - b.box[2], b.box[0] - a.box[2], 0), dy = Math.max(a.box[1] - b.box[3], b.box[1] - a.box[3], 0), d = Math.hypot(dx, dy);
      if (d < a.blend + b.blend) console.warn(`world: ${a.kind} and ${b.kind} are ${d.toFixed(0)} m apart, blends need ${a.blend + b.blend}`);
    }
    console.log(`world built in ${(performance.now() - t0).toFixed(0)} ms: ${W.links.length} roads, ${(uAll / 1000).toFixed(1)} km, ${W.bridges.length} bridges`);
  }
  W.pads = s3Pads(W);   // the story's places beside the county roads (408): leveled, paved, built on
  return W;
}
// Entering the world (setMap('world')): build it the first time, then make the things the Test Track's maps clear
// (setMap empties them) again in their regions: the canyon's boulders (none on the connecting roads), the rails, the cones
function worldEnter() {
  OVAL_GATE = true; NIGHT_WORLD = true;
  if (!WORLD) worldBuild();
  ctxApply(WORLD.top);
  const T = WORLD.regions.find(R => R.kind === 'trail');
  withRegion(T, () => {
    TRAIL_D = null; const D = trailData(), gone = new Set();
    for (const R of D.rocks) if (nearLink(R.x + T.ox, R.y + T.oy, R.r + 3)) gone.add(R);
    D.rocks = D.rocks.filter(R => !gone.has(R));
    for (const [k, L] of D.grid) D.grid.set(k, L.filter(R => !gone.has(R)));
  });
  // The off-road trails: nothing standing on a county road or outside the trail's own ground
  for (const R of WORLD.regions) if (OFFROAD[R.kind] && !R.offD) withRegion(R, () => {
    const D = offData(), ok = (x, y, r) => regionW(R, x + R.ox, y + R.oy) > 0.999 && !nearLink(x + R.ox, y + R.oy, r + 2.5) && !s3VenueNear(x + R.ox, y + R.oy, r + 6);   // (nor on a sign-in tent: 409-trails.js)
    D.objs = D.objs.filter(o => ok(o.x, o.y, Math.min(o.R, 6))); D.stakes = D.stakes.filter(q => ok(q.x, q.y, 0));
    for (const [k, L] of D.grid) D.grid.set(k, L.filter(o => ok(o.x, o.y, o.r)));
    D.road = D.road.filter(b => { const p = roadside(b.u, b.lat); return ok(p.x, p.y, b.w); });
  });
  NOTCH_RAILS = null; AIRF_CONES = null; FANS = null;
  nightWorldEnter();   // (Midnight City's blocks, kept from the last visit: 185)
}
// Leaving it (setMap to any other map): fresh arrays, so the next map's setup never empties a region's own
function worldExit() { OVAL_GATE = false; NIGHT_WORLD = false; SEGS = []; DIRT_BALES = []; RM.d = null; LOC = null; GOX = GOY = 0; }
// The world's trees: each region's own (made in its own frame, moved into the world, kept to its own ground and off the
// connecting roads), then the land's: dense fall woods to the northeast, pines climbing the mountains (none on the bare
// rock), hedgerow trees between the farm fields, a few on the dry plains, almost none in the badlands, and a line of them
// along the river's banks
function worldTrees() {
  const W = WORLD;
  if (W.trees) return W.trees;
  const out = [], mv = (t, ox, oy) => Object.assign({}, t, {cx: t.cx + ox, cy: t.cy + oy, x0: t.x0 + ox, x1: t.x1 + ox, y0: t.y0 + oy, y1: t.y1 + oy});
  for (const R of W.regions) {
    const k = R.kind;
    if (k === 'lot') continue;
    const list = withRegion(R, () => k === 'willow' ? willowTrees() : k === 'suburb' ? suburbTrees() : k === 'city' ? cityTrees() : k === 'night' ? nightTrees() : makeCity());
    for (const t of list) {
      const wx = t.cx + R.ox, wy = t.cy + R.oy, w = regionW(R, wx, wy);
      if (w < 0.3 || W.regions.some(Q => Q !== R && regionW(Q, wx, wy) > w)) continue;
      if (nearLink(wx, wy, 2.5 + (t.r || 2)) || padNear(wx, wy, 4) || s3VenueNear(wx, wy, 7)) continue;
      out.push(mv(t, R.ox, R.oy));
    }
  }
  const rnd = seeded(2718), B = W.bounds, rw = W.river.w, patch = (x, y) => 0.5 + 0.3 * Math.sin(x / 210 + 1.3) * Math.cos(y / 170 - 0.4) + 0.2 * Math.sin((x + 2 * y) / 97);
  for (let k = 0, n = 0; k < 400000 && n < 28000; k++) {
    const x = B[0] + rnd() * (B[2] - B[0]), y = B[1] + rnd() * (B[3] - B[1]);
    if (W.regions.some(R => regionW(R, x, y) > 0.15)) continue;
    const h = worldLand(x, y), Z = ZN, r = riverNear(x, y);
    if (r && r.d < rw + 4) continue;
    let p = Math.pow(patch(x, y), 4) * 0.9 + 0.02;   // woods in patches, a few lone trees between
    p *= 1 - 0.85 * Z.p; p *= 1 - 0.97 * Z.b;
    if (Z.f > 0.3) {   // the farms: trees only along the hedges
      const a = 0.21, u = x * Math.cos(a) + y * Math.sin(a), v = -x * Math.sin(a) + y * Math.cos(a), eu = ((u % 170) + 170) % 170, ev = ((v % 115) + 115) % 115;
      p = eu < 3 || ev < 3 ? 0.5 : 0.01;
    }
    if (Z.m > 0.1) p = Math.max(p, Z.m * 0.55) * (1 - smooth01(36, 46, h));   // the mountain pines stop at the rock
    if (Z.fl > 0.1) p = Math.max(p, Z.fl * 0.8);
    if (r && r.d < rw + 22) p = Math.max(p, 0.35);   // the riverbank
    if (rnd() > p) continue;
    if (nearLink(x, y, 5) || padNear(x, y, 6) || s3VenueNear(x, y, 7)) continue;
    const pine = rnd() < (Z.m > 0.3 ? 0.85 : Z.fl > 0.3 ? 0.12 : 0.22);
    out.push(makeTree(x, y, pine, rnd, {h: pine ? 9 + rnd() * 8 : 6 + rnd() * 8, peak: Z.fl > 0.4})); n++;
  }
  return (W.trees = out);
}
// The step, in the region the car is in, or on the open road
function worldCtxAt(x, y) {
  const W = WORLD;
  worldNearest(x, y);
  const dl = W.dn[W.regions.length];
  for (const R of W.regions) {
    const b = R.box;
    if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
    return dl < LINK_RW + 2 && dl < W.dn[R.idx] && !(RACEWAYS[R.kind] && (W.dn[R.idx] < R.rw || dl > LINK_RW)) ? W.link : R;   // (on a connecting road where it joins the region's)
  }
  return W.link;
}
function worldPhysics(dt) {
  const W = WORLD, C = worldCtxAt(S.x, S.y);
  if (C !== W.ctx) {
    if (W.ctx && (W.ctx.kind === 'trail' || isOffMap(W.ctx.kind))) { S.water = 0; S.offFeel = null; S.offK = ''; }   // (the canyon's rivers stay in the canyon)
    W.ctx = C;
    if (C.name && C !== W.lastRegion) { W.lastRegion = C; W.banner = {text: C.name, t: 0}; }
  }
  // On the open road: the road's own width (the Beltway is four lanes), and its name as you join it
  if (C === W.link) {
    const c = linkNear(S.x, S.y, LINK_RWMAX + 40), onRing = !!c && c.seg.ring && c.d < c.rw + 3;
    W.link.rw = c ? c.rw : LINK_RW;
    if (onRing && !W.onRing && W.lastRegion !== 'ring') { W.lastRegion = 'ring'; W.banner = {text: 'The Beltway', t: 0}; }
    W.onRing = onRing;
  }
  const n = [DUST.length, TYRE_SMOKE.length, EXHAUST.length, BOOMS.length];
  withRegion(C, () => { physics(dt); W.dirt = isDirt() || (S.off && !isPlot()); });
  // dust, smoke and sparks made during the step were placed in the region's frame
  if (C.ox || C.oy) [DUST, TYRE_SMOKE, EXHAUST, BOOMS].forEach((A, k) => { for (let i = n[k]; i < A.length; i++) { A[i].x += C.ox; A[i].y += C.oy; } });
  // The river: deep enough to drown most engines (the canyon, the trails and Loon Lake have their own water)
  if (C.kind !== 'trail' && !isOffMap(C.kind) && !(RACEWAYS[C.kind] && RACEWAYS[C.kind].lake) && !S.finished) {
    const r = riverNear(S.x, S.y), depth = r ? Math.max(0, r.z - worldElev(S.x, S.y)) : 0;
    S.water = S.hz > depth ? 0 : depth;
    waterStep(dt, depth, 'Into the river! It is deep: back out before the water reaches the intake.');
  }
  s3WorldStep(dt);   // the places' buildings are solid
  worldLifeStep(dt);   // the traffic (365)
}
// Run fn in each region within reach of the camera (their ground marks, items, ripples)
function worldEach(reach, fn) { for (const R of WORLD.regions) if (boxDist(R, CAMX, CAMY) < reach) withRegion(R, () => fn(R)); }
// The river's water, in flat see-through strips along it, and the bridges' parapets: low concrete walls along both edges
// of a road where it crosses the river (drawBox, so the same code bakes them on the graphics chip and paints them on
// Classic)
function worldWater(each) {
  const W = WORLD, w = W.river.w + 0.6;
  for (const g of W.river.segs) {
    const nx = -g.dy, ny = g.dx, Q = (t, o) => [g.ax + g.dx * t + nx * o, g.ay + g.dy * t + ny * o, g.z0 + (g.z1 - g.z0) * t / g.len];
    each(g.ax + g.dx * g.len / 2, g.ay + g.dy * g.len / 2, [Q(0, -w), Q(g.len + 0.5, -w), Q(g.len + 0.5, w), Q(0, w)]);
  }
}
function drawBridgePiece(Lk, k, side) {
  const P = Lk.pts, a = P[k], b = P[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.01, hx = (b[0] - a[0]) / L, hy = (b[1] - a[1]) / L, o = side * (Lk.rw + 0.25);
  const cp = {x: (a[0] + b[0]) / 2 - hy * o, y: (a[1] + b[1]) / 2 + hx * o, hx, hy};
  drawBox(cp, -L / 2 - 0.05, L / 2 + 0.05, -0.18, 0.18, 0, 0.8, '#c9c5bb', '#b2aea4', '#9c988e', null);
}
function worldBridges(each) {
  const W = WORLD;
  for (const br of W.bridges) { const Lk = W.links[br.li]; for (let k = br.k0; k < br.k1; k++) for (const sd of [-1, 1]) each(Lk.pts[k][0], Lk.pts[k][1], () => drawBridgePiece(Lk, k, sd)); }
}
// Each nearby region's own things (cones, rails, mailboxes, parked cars, rocks, bales, the lot's islands). On Classic,
// items painted later are wrapped so they paint in their region's frame.
function worldItems(items, dist, glS) {
  worldLifeItems(items, dist);   // the traffic (365)
  s3WorldItems(items, dist, glS);   // the story's places: buildings (Classic), customer cars
  for (const R of WORLD.regions) {
    if (boxDist(R, CAMX, CAMY) > (R.kind === 'airfield' || R.kind === 'trail' ? 900 : isRaceway(R.kind) ? 600 : 400)) continue;
    const n0 = items.length;
    withRegion(R, () => {
      const k = R.kind;
      if (k === 'plot') addPlotItems(items, dist);
      if (k === 'lot') addLotItems(items, dist);
      if (k === 'dirt' || k === 'rally' || isMxMap(k)) addDirtItems(items, dist);
      if (isMxMap(k)) addMxItems(items, dist);
      if (k === 'notch') addNotchItems(items, dist);
      if (k === 'oval' && !glS) addOvalItems(items, dist);
      if (k === 'airfield') addAirfieldItems(items, dist);
      if (k === 'willow') addWillowItems(items, dist, glS);
      if (k === 'trail') addTrailItems(items, dist, glS);
      if (isOffMap(k)) addOffItems(items, dist, glS);
      if (isRaceway(k)) addRacewayItems(items, dist, glS);
      if (k === 'suburb' && !glS) addSuburbItems(items, dist);
      if (k === 'city' && !glS) addCityItems(items, dist);
      if (k === 'city') citySignalItems(items, dist);
      if (k === 'night') addNightItems(items, dist, glS);
    });
    for (let i = n0; i < items.length; i++) { const f = items[i].fn; items[i].fn = () => withRegion(R, f); }
  }
  if (glS) return;   // (baked on the graphics chip)
  const cf = Math.cos(CAMYAW), sf = Math.sin(CAMYAW), front = (x, y, m) => (x - CAMX) * cf + (y - CAMY) * sf > -m;
  worldWater((x, y, pts) => { const d = dist(x, y); if (d < 160 && front(x, y, 16)) items.push({d: d + 8, fn: () => polyFill(pts.map(p => projZ(p[0], p[1], p[2])), 'rgba(56,104,120,0.6)')}); });
  worldBridges((x, y, fn) => { const d = dist(x, y); if (d < 200 && front(x, y, 6)) items.push({d, fn}); });
}
// The baked scenery each region adds on the graphics chip (houses, offices, walls, the canyon's rocks), and the river
// and its bridges
function worldBake(B, low) {
  for (const R of WORLD.regions) withRegion(R, () => {
    if (R.kind === 'oval') glsStadium(B, low);
    if (R.kind === 'willow') {
      const D = willowData();
      for (const h of D.houses) { B.obj(h.x, h.y, low ? 150 : 320); drawWillowHouse(h); }
      for (const e of D.extras) { if (e.kind === 'closed') continue; B.obj(e.x, e.y, 300); drawWillowExtra(e); }
    }
    if (R.kind === 'suburb') suburbBake(B, low);
    if (R.kind === 'city') cityBake(B, low);
    if (R.kind === 'trail') glsTrail(B);
    if (isOffMap(R.kind)) glsOff(B);
    if (isRaceway(R.kind)) glsRaceway(B);
    if (R.kind === 'night') nightBakeFar(B);   // (its skyline from afar; the city itself is baked near you, nightCellsStep)
  });
  s3Bake(B);
  worldWater((x, y, pts) => { B.obj(x, y, 399); B.poly(pts, [58, 108, 124], 165); });
  worldBridges((x, y, fn) => { B.obj(x, y, 300); fn(); });
}
// The start: on Willow Bend's entrance, as on the Test Track, with the mailboxes stood back up
function worldSpawn() {
  const W = WORLD, R = W.regions.find(Q => Q.kind === 'willow');
  W.big = false;   // (the big map closed)
  const E = WB_LINES.find(L => L.name === 'Willow Bend Entrance').pl, a = E[E.length - 5], b = E[E.length - 7], h = Math.atan2(b[1] - a[1], b[0] - a[0]);
  S.h = h; S.x = a[0] - Math.sin(h) * 1.8 + R.ox; S.y = a[1] + Math.cos(h) * 1.8 + R.oy;
  for (const q of willowData().mail) { if (q.x0 === undefined) { q.x0 = q.x; q.y0 = q.y; } q.x = q.x0; q.y = q.y0; q.down = false; }
  W.ctx = null; W.lastRegion = R; W.banner = {text: 'Willow Bend', t: 0};
  s3Spawn();   // (the story mode starts you at a place instead, 408)
}
// The map in the corner: every road within about a kilometer, north up and centered on you, each region named; the
// region's name fades in big at the top as you arrive
function worldMapCanvas() {
  const W = WORLD;
  if (W.mapCv) return W.mapCv;
  const K = 0.25, B = W.bounds, cv = document.createElement('canvas'), g = cv.getContext('2d');   // (4 m a pixel)
  cv.width = Math.ceil((B[2] - B[0]) * K); cv.height = Math.ceil((B[3] - B[1]) * K);
  // The land underneath, darkened so the roads stand out: sampled every 16 m and stretched smooth
  const S16 = 16, lw = Math.ceil((B[2] - B[0]) / S16), lh = Math.ceil((B[3] - B[1]) / S16), lc = document.createElement('canvas');
  lc.width = lw; lc.height = lh;
  const lg = lc.getContext('2d'), im = lg.createImageData(lw, lh);
  for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) {
    const x = B[0] + (i + 0.5) * S16, y = B[1] + (j + 0.5) * S16;
    let c = worldCountryRgb(x, y);
    for (const R of W.regions) { const w = regionW(R, x, y); if (w > 0.5) { c = mixRgb(c, R.kind === 'trail' || R.kind === 'mesa' ? [176, 112, 76] : OFFROAD[R.kind] ? OFFROAD[R.kind].fill : R.kind === 'city' || R.kind === 'night' || R.kind === 'lot' || R.kind === 'plot' ? [150, 148, 140] : R.kind === 'pass' ? [150, 150, 136] : c, 0.8); break; } }
    const o = (j * lw + i) * 4;
    im.data[o] = c[0] * 0.5; im.data[o + 1] = c[1] * 0.5; im.data[o + 2] = c[2] * 0.5; im.data[o + 3] = 255;
  }
  lg.putImageData(im, 0, 0);
  g.imageSmoothingEnabled = true; g.drawImage(lc, 0, 0, cv.width, cv.height);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const P = (x, y) => [(x - B[0]) * K, (y - B[1]) * K];
  // the river
  g.strokeStyle = '#4f8fc0'; g.lineWidth = 4; g.beginPath(); W.river.pts.forEach(([x, y], k) => { const [a, b] = P(x, y); if (k) g.lineTo(a, b); else g.moveTo(a, b); }); g.stroke();
  for (const R of W.regions) { const k = (RACEWAYS[R.kind] || {}).lake; if (k) { const [a, b] = P(k.x + R.ox, k.y + R.oy); g.fillStyle = '#4f8fc0'; g.beginPath(); g.ellipse(a, b, k.rx * K, k.ry * K, 0, 0, 7); g.fill(); } }
  const line = (segs, ox, oy, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (const s of segs) { g.moveTo((s.ax + ox - B[0]) * K, (s.ay + oy - B[1]) * K); g.lineTo((s.bx + ox - B[0]) * K, (s.by + oy - B[1]) * K); } g.stroke(); };
  line(W.linkSegs.filter(s => !s.ring), 0, 0, '#e3d9b2', 2.4);
  line(W.linkSegs.filter(s => s.ring), 0, 0, '#f0b04a', 4);
  for (const R of W.regions) line(R.segs, R.ox, R.oy, '#f2efe6', R.kind === 'willow' || R.kind === 'suburb' || R.kind === 'city' ? 1.4 : 2);
  return (W.mapCv = cv);
}
// The whole world's map over the screen (M): every road, the region names, you, and the key to close it
function drawWorldBigMap() {
  const W = WORLD, cv = worldMapCanvas(), B = W.bounds, K = 0.25;
  const tc = touchOn(), sc = Math.min((VW - (tc ? 16 : 80)) / cv.width, (VH - (tc ? 44 : 110)) / cv.height), w = cv.width * sc, h = cv.height * sc, x0 = (VW - w) / 2, y0 = (VH - h) / 2 + (tc ? 0 : 10);   // (a phone's: as big as it goes, with smaller names)
  const P = (x, y) => [x0 + (x - B[0]) * K * sc, y0 + (y - B[1]) * K * sc];
  ctx.save();
  ctx.fillStyle = 'rgba(10,12,14,0.86)'; ctx.fillRect(0, 0, VW, VH);
  ctx.fillStyle = 'rgba(40,52,38,0.55)'; ctx.fillRect(x0, y0, w, h);
  ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, x0, y0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x0 + 0.5, y0 + 0.5, w - 1, h - 1);
  ctx.textAlign = 'center'; ctx.font = `600 ${tc ? 9 : 13}px system-ui, sans-serif`;
  for (const R of W.regions) {
    const [cx, cy] = P((R.box[0] + R.box[2]) / 2, (R.box[1] + R.box[3]) / 2), here = W.ctx === R;
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; const tw = ctx.measureText(R.name).width;
    if (tc) ctx.fillRect(cx - tw / 2 - 2, cy - 7, tw + 4, 11); else ctx.fillRect(cx - tw / 2 - 5, cy - 11, tw + 10, 17);
    ctx.fillStyle = here ? '#ffc94a' : 'rgba(255,236,170,0.95)'; ctx.fillText(R.name, cx, cy + 2);
  }
  for (const [N, q] of netVisible()) {   // online: the other players, a dot in their paint with their name
    const [nx, ny] = P(q.x, q.y);
    ctx.fillStyle = N.paint || '#e8e4da'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(nx, ny, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f4efe4'; ctx.font = '500 11px system-ui, sans-serif'; ctx.fillText(N.name, nx, ny - 9);
  }
  s3BigMarks(P);
  // you: a bigger arrow with a ring, so it is easy to find
  const [px, py] = P(S.x, S.y);
  ctx.strokeStyle = 'rgba(255,154,46,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 12 + 3 * Math.sin(performance.now() / 200), 0, Math.PI * 2); ctx.stroke();
  ctx.save(); ctx.translate(px, py); ctx.rotate(S.h);
  ctx.fillStyle = '#ff9a2e'; ctx.strokeStyle = '#1a1206'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-7, -6.5); ctx.lineTo(-4, 0); ctx.lineTo(-7, 6.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff4d8'; ctx.font = '700 20px system-ui, sans-serif';
  if (!tc) ctx.fillText('World map', VW / 2, y0 - 14);
  ctx.font = '500 13px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,244,216,0.75)';
  ctx.fillText(tc ? 'Tap to close' : kt('{k:map} to close'), VW / 2, y0 + h + (tc ? 16 : 22));
  ctx.restore();
}
function drawWorldHud(dt) {
  if (WORLD.big) return drawWorldBigMap();
  const W = WORLD, cv = worldMapCanvas(), K = 0.25, {size, x0, y0} = mapBox(200, 0.22), span = 1100, k = size / span;
  ctx.save();
  ctx.fillStyle = 'rgba(12,14,16,0.72)'; ctx.fillRect(x0, y0, size, size);
  ctx.beginPath(); ctx.rect(x0, y0, size, size); ctx.clip();
  const B = W.bounds, sx = (S.x - B[0]) * K - span * K / 2, sy = (S.y - B[1]) * K - span * K / 2;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(cv, sx, sy, span * K, span * K, x0, y0, size, size);
  ctx.font = '600 10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,236,170,0.9)';
  // each region's name over the nearest part of it in view (held 40 px in from the sides), skipping any that would
  // overlap one already written, nearest region first
  const lab = W.regions.map(R => {
    const nx = clamp(S.x, R.box[0], R.box[2]), ny = clamp(S.y, R.box[1], R.box[3]);
    const cx = x0 + ((nx + (R.box[0] + R.box[2]) / 2) / 2 - S.x) * k + size / 2, cy = y0 + ((ny + (R.box[1] + R.box[3]) / 2) / 2 - S.y) * k + size / 2;
    return {R, d: Math.hypot(nx - S.x, ny - S.y), x: clamp(cx, x0 + 40, x0 + size - 40), y: clamp(cy, y0 + 12, y0 + size - 6)};
  }).sort((a, b) => a.d - b.d), done = [];
  for (const L of lab) {
    const w = ctx.measureText(L.R.name).width / 2 + 3;
    if (done.some(o => Math.abs(o.x - L.x) < w + o.w && Math.abs(o.y - L.y) < 12)) continue;
    done.push({x: L.x, y: L.y, w}); ctx.fillText(L.R.name, L.x, L.y);
  }
  for (const [N, q] of netVisible()) {   // online: the other players (held to the edge when out of range)
    const nx = clamp(x0 + size / 2 + (q.x - S.x) * k, x0 + 4, x0 + size - 4), ny = clamp(y0 + size / 2 + (q.y - S.y) * k, y0 + 4, y0 + size - 4);
    ctx.fillStyle = N.paint || '#e8e4da'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(nx, ny, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  s3MiniMarks(x0, y0, size, k);   // the story's places
  policeMini(x0, y0, size, k);   // patrol cars (367)
  // you: an arrow, pointing your way
  ctx.translate(x0 + size / 2, y0 + size / 2); ctx.rotate(S.h);
  ctx.fillStyle = '#ff9a2e'; ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-5, -4.5); ctx.lineTo(-3, 0); ctx.lineTo(-5, 4.5); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x0 + 0.5, y0 + 0.5, size - 1, size - 1);
  s3Hud();   // the story's prompt and money
  policeHud(dt);   // a chase's panel (367)
  if (W.banner) {   // the region's name as you arrive
    const b = W.banner; b.t += dt;
    const a = b.t < 0.5 ? b.t / 0.5 : b.t > 2.6 ? Math.max(0, 1 - (b.t - 2.6) / 0.8) : 1;
    if (a <= 0) W.banner = null;
    else { ctx.save(); ctx.globalAlpha = a; ctx.font = '700 30px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff4d8'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 8; ctx.fillText(b.text, VW / 2, VH * 0.16); ctx.restore(); }
  }
}
// The race map: the course in outline in the top right corner (under the race panel), the start line, every
// opponent as a dot in its own paint, and you as the bright arrow. Same frame and scale rule as the town map.
// free: a Test Track free drive, with no race: just the course, the start line and you
function drawRaceMap(free) {
  if (!free && (!RX || RX.kind === 'strip')) return;
  const {size, x0, y0} = mapBox(170, 0.2), pad = 12;
  let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
  for (const [x, y] of ROUTE) { ax = Math.min(ax, x); bx = Math.max(bx, x); ay = Math.min(ay, y); by = Math.max(by, y); }
  const k = (size - pad * 2) / Math.max(bx - ax, by - ay, 1), ox = x0 + (size - (bx - ax) * k) / 2, oy = y0 + (size - (by - ay) * k) / 2;
  const P = (x, y) => [ox + (x - ax) * k, oy + (y - ay) * k];
  ctx.fillStyle = 'rgba(22,19,15,.88)'; ctx.strokeStyle = '#3d3528'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.rect(x0, y0, size, size); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#6a6256'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath();
  ROUTE.forEach(([x, y], i) => { const q = P(x, y); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); if (!ROUTE_OPEN) ctx.closePath(); ctx.stroke();
  const s0 = roadside(0.5, -CFG.RW), s1 = roadside(0.5, CFG.RW), a = P(s0.x, s0.y), b = P(s1.x, s1.y);   // the start line
  ctx.strokeStyle = '#e8e4da'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  if (!free) RX.cps.forEach((cu, k) => {   // the checkpoints: the next one yellow
    const g = pointAt(cu), d = P(g.x, g.y), next = RX.lap >= 0 && k === RX.cpNext;
    ctx.fillStyle = next ? '#f0c040' : 'rgba(240,192,64,0.35)'; ctx.fillRect(d[0] - 3, d[1] - 3, 6, 6);
  });
  if (!free && RX.ghost) {   // the ghost: a hollow white dot
    const g = ghostPose(RX.ghost, Math.max(0, RX.t)), d = P(g.x, g.y);
    ctx.strokeStyle = '#e8e4da'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(d[0], d[1], 4, 0, Math.PI * 2); ctx.stroke();
  }
  if (!free) for (const ai of RX.ais) {
    const q = aiPose(ai), d = P(q.x, q.y);
    ctx.fillStyle = ai.paint || '#c9c4b8'; ctx.strokeStyle = '#0e0c0a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(d[0], d[1], 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  for (const [N, o] of netVisible()) {   // online players: a dot in their paint, ringed white
    const d = P(o.x, o.y);
    ctx.fillStyle = N.paint || '#c9c4b8'; ctx.strokeStyle = '#f4efe4'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(d[0], d[1], 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  const q = P(S.x, S.y), c = Math.cos(S.h), sn = Math.sin(S.h);
  ctx.fillStyle = '#f0a93a'; ctx.strokeStyle = '#0e0c0a'; ctx.lineWidth = 1.5; ctx.beginPath();
  ctx.moveTo(q[0] + c * 8, q[1] + sn * 8); ctx.lineTo(q[0] - c * 5 - sn * 5, q[1] - sn * 5 + c * 5); ctx.lineTo(q[0] - c * 5 + sn * 5, q[1] - sn * 5 - c * 5);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}
