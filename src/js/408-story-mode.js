/* ---------- Story mode (first person, open world) ---------- */
// The new story mode, started 2026-12-14: everything happens in first person or behind the wheel in the open world.
// Uncle Bill gives you his storage unit at Cedar Self Storage, a two-space unit, as your first garage. In it: his old
// ATC110, a desk with a computer and a cot. The computer has two sites: a used Marketplace (private sellers, as the
// career's market) and BidRun, an auction site for older cars in like-new condition. Out in the world, on the strip
// between the Beltway and the mall, are two dealers: Beltway Auto Sales (used) and County Motors (new). Drive there,
// stop in the yellow box and press T to walk in; look at a car and press E to buy it. Whatever you buy goes to your
// storage unit, so it needs a free space.
//
// How it runs: the story keeps its own save ('pt-story3d') in the career's format, and while it is on CAREER is that
// save (careerSave writes there, garageMax is the unit's spaces), so the career's car code (driving an owned car, its
// wear, fuel, value, photos) works unchanged. The rooms are the walk-around garage's (407) with their own specs. The
// places in the world are flat paved pads beside county roads (S3_PLACES, made by s3Pads when the world is built):
// the ground is leveled under them (worldElev), paved (worldSurface, and no grass drag in physics), kept clear of
// trees, and their buildings are boxes (baked on WebGL, items on Classic) the car bumps into (s3WorldStep).
const SM3 = {race: null, on: false, spawn: null, out: null, confirm: null, inZone: null, lastPad: null, pc: null};
const S3_KEY = 'pt-story3d', S3_START_MONEY = 3500;
// The places: on a county road (link index, how far along it, which side), how wide along the road and how deep
const S3_PLACES = [
  {id: 'storage', name: 'Cedar Self Storage', from: [3820, 4739], t: 0.76, side: 1, w: 74, d: 40},
  {id: 'used', name: 'Beltway Auto Sales', from: [7244, 5200], t: 0.3, side: 1, w: 56, d: 44},
  {id: 'bills', name: "Bill's Garage", from: [3820, 4739], t: 0.88, side: -1, w: 40, d: 30},
  {id: 'new', name: 'County Motors', from: [7244, 5200], t: 0.62, side: -1, w: 62, d: 48}
];
const S3_UNIT_U = 6;   // where along the storage building your unit's door is

// ---- The save
function s3New() {
  return {story3d: 1, money: S3_START_MONEY, day: 1, clock: S3_WAKE, current: 1, nextUid: 2, introSeen: false, story: {}, unit: {spaces: 2},
    market: null, auctions: [], dealers: {}, log: [],
    cars: [{uid: 1, id: 'atc110', year: 1981, engine: 72, body: 65, rust: 0, oil: 40, miles: 6400, paint: null, parts: {fi: 'none'}, partsSpent: 0}]};
}
function s3Load() {
  let D = null;
  try { D = JSON.parse(localStorage.getItem(S3_KEY)); } catch (e) {}
  if (!D || !D.story3d) D = s3New();
  D.unit = D.unit || {spaces: 2}; if (!(D.clock >= 0)) D.clock = S3_WAKE; D.auctions = D.auctions || []; D.dealers = D.dealers || {}; D.story = D.story || {};
  if (!D.market || D.market.day !== D.day) D.market = {day: D.day, list: makeMarket(D.day)};
  s3TopUpAuctions(D);
  return D;
}
const s3Spaces = () => (CAREER.unit && CAREER.unit.spaces) || 2;
const s3Free = () => s3Spaces() - CAREER.cars.length;
// Into the story (from the title), and out of it (to the title): CAREER goes back to the career's own save after
function s3Start() {
  LESSON = null; RACE = null; EVT = null; MP = false; CAREER_CAR = null;
  SM3.on = true; CAREER = s3Load();
  if (!CAREER.introSeen) playIntro(() => { CAREER.introSeen = true; careerSave(); s3EnterUnit(); }, S3_INTRO);
  else s3EnterUnit();
}
function s3Off() {
  if (!SM3.on) return;
  if (CAREER) careerSave();
  SP = null; SM3.on = false; SM3.out = null; SM3.foot = null; SM3.spawn = null; s3PcClose();
  if (S) { S.todMix = null; S.tod = 'day'; }   // (the clock's light goes with the story)
  CAREER = null; CAREER_CAR = null;
}
const S3_INTRO = [
  {scene: 'work', who: 'You', text: "Uncle Bill, Mom wants the driveway back. I've got nowhere to keep a car.", voice: {pitch: 1.3, rate: 1.05}},
  {scene: 'bill', who: 'Bill', text: "I rent a unit at Cedar Self Storage, just over the river from Willow Bend. Two spaces. It's yours now. My old ATC is in there.", voice: {pitch: 0.5, rate: 0.88}},
  {scene: 'bill', who: 'Bill', text: "There's a computer on the desk. The Marketplace has cheap stuff, and BidRun has the nice old ones, if you've got the money.", voice: {pitch: 0.5, rate: 0.88}},
  {scene: 'bill', who: 'Bill', text: "Dealers are out east of the Beltway, by the mall. Don't let them talk you into anything.", voice: {pitch: 0.5, rate: 0.88}},
  {scene: 'atc', who: '', text: 'Story: your first garage is a two-space storage unit. Money: $3,500.'}
];

// ---- The places in the world
// Each pad has a frame: its origin on the road's center line, u along the road, v away from it (drawBox's frame, so
// hx, hy is the u axis and (-hy, hx) the v axis). Paved from the road's edge (v0) to the back (v1), leveled to the road's
// height at each end, linear between.
// Which county road a place stands on: the one starting nearest its 'from' point (by position, so adding or removing
// a road in WORLD_LINKS never moves a place onto another road)
function s3LinkFrom(W, [x, y]) {
  let best = 0, bd = 1e18;
  W.links.forEach((L, i) => { if (!i) return; const d = Math.hypot(L.pts[0][0] - x, L.pts[0][1] - y); if (d < bd) { bd = d; best = i; } });
  return best;
}
function s3Pads(W) {
  return S3_PLACES.map(P => {
    const link = s3LinkFrom(W, P.from), L = W.links[link];
    P = Object.assign({}, P, {link});
    const pts = L.pts, k = Math.round(P.t * (pts.length - 1)), a = pts[Math.max(0, k - 2)], b = pts[Math.min(pts.length - 1, k + 2)];
    const dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, hx = P.side * (b[0] - a[0]) / dl, hy = P.side * (b[1] - a[1]) / dl;
    const px = pts[k][0], py = pts[k][1], v0 = L.rw, v1 = L.rw + 1.2 + P.d;
    const zAt = u => { const c = linkNear(px + hx * u, py + hy * u, 30); return c ? c.z : worldNatural(px + hx * u, py + hy * u); };
    const Q = Object.assign({}, P, {px, py, hx, hy, v0, v1, z0: zAt(-P.w / 2), z1: zAt(P.w / 2), rw: L.rw});
    const cs = [[-P.w / 2, v0], [P.w / 2, v0], [P.w / 2, v1], [-P.w / 2, v1]].map(([u, v]) => s3World(Q, u, v));
    Q.bb = [Math.min(...cs.map(c => c[0])), Math.min(...cs.map(c => c[1])), Math.max(...cs.map(c => c[0])), Math.max(...cs.map(c => c[1]))];
    Q.cx = (Q.bb[0] + Q.bb[2]) / 2; Q.cy = (Q.bb[1] + Q.bb[3]) / 2;
    Q.cp = {x: px, y: py, hx, hy};
    Q.blds = s3Buildings(Q);
    return Q;
  });
}
const s3World = (P, u, v) => [P.px + P.hx * u - P.hy * v, P.py + P.hy * u + P.hx * v];
// A point in a pad's frame: S3L.u, S3L.v (one shared object: read it before the next call)
const S3L = {u: 0, v: 0};
function s3Local(P, x, y) { const dx = x - P.px, dy = y - P.py; S3L.u = dx * P.hx + dy * P.hy; S3L.v = -dx * P.hy + dy * P.hx; return S3L; }
const s3PadsOf = () => (WORLD && WORLD.pads) || null;
// The pad a point is on (from the road's edge back), or null
function padAt(x, y) {
  const PS = s3PadsOf(); if (!PS) return null;
  for (const P of PS) {
    if (x < P.bb[0] || x > P.bb[2] || y < P.bb[1] || y > P.bb[3]) continue;
    const q = s3Local(P, x, y);
    if (Math.abs(q.u) <= P.w / 2 && q.v >= P.v0 - 0.3 && q.v <= P.v1) return P;
  }
  return null;
}
// Within m of a pad (trees kept off)
function padNear(x, y, m) {
  const PS = s3PadsOf(); if (!PS) return false;
  for (const P of PS) {
    if (x < P.bb[0] - m || x > P.bb[2] + m || y < P.bb[1] - m || y > P.bb[3] + m) continue;
    const q = s3Local(P, x, y);
    if (Math.abs(q.u) <= P.w / 2 + m && q.v >= P.v0 - m && q.v <= P.v1 + m) return true;
  }
  return false;
}
// The land leveled under each pad, easing back into it over 26 m
function padElev(x, y, n) {
  const PS = s3PadsOf(); if (!PS) return n;
  for (const P of PS) {
    if (x < P.bb[0] - 28 || x > P.bb[2] + 28 || y < P.bb[1] - 28 || y > P.bb[3] + 28) continue;
    const q = s3Local(P, x, y), du = Math.max(0, Math.abs(q.u) - P.w / 2), dv = q.v < P.v0 ? P.v0 - q.v : q.v > P.v1 ? q.v - P.v1 : 0, d = Math.hypot(du, dv);
    if (d >= 26) continue;
    const z = P.z0 + (P.z1 - P.z0) * clamp(q.u / P.w + 0.5, 0, 1), w = 1 - smooth01(1, 26, d);
    n += (z - n) * w;
  }
  return n;
}
// The pads' paint: asphalt, concrete walks along the buildings, white parking lines (TERRAIN_PAL 1, 2, 3)
function padSurface(x, y) {
  const P = padAt(x, y);
  if (!P) return 0;
  const q = s3Local(P, x, y), u = q.u, v = q.v;
  for (const b of P.blds) if (u > b[0] - 1.6 && u < b[1] + 1.6 && v > b[2] - 1.6 && v < b[3] + 0.2 && b[7] !== 'pole') return 2;
  // parking stalls: a row along the road edge (painted lines every 2.8 m, 5.5 m long), on the dealers' lots
  if (P.id !== 'storage') {
    const r0 = P.v0 + 3, r1 = r0 + 5.5;
    if (v > r0 && v < r1 && Math.abs(u) < P.w / 2 - 3) { const m = ((u % 2.8) + 2.8) % 2.8; if (m < 0.12) return 3; }
    if (v > r1 - 0.06 && v < r1 + 0.06 && Math.abs(u) < P.w / 2 - 3) return 3;
  }
  return 1;
}
// The buildings, as boxes in the pad's frame: [u0, u1, v0, v1, z1, color, roof color, kind]. Solid for the car.
function s3Buildings(P) {
  const B = [], v1 = P.v1;
  if (P.id === 'storage') {
    B.push([-30, 32, v1 - 12, v1 - 2, 3.2, '#d9d3c3', '#8c8f93', 'units']);
    B.push([-35, -27, P.v0 + 6, P.v0 + 13, 3.4, '#c9b48e', '#6b4f3a', 'office']);
  } else if (P.id === 'bills') {   // a block garage with one big door, and a lean-to
    B.push([-8, 8, v1 - 14, v1 - 2, 5.0, '#c9c3b6', '#5a5048', 'garage']);
    B.push([10, 16, v1 - 10, v1 - 2, 3.0, '#9c8f7a', '#4a4038', 'shop']);
  } else if (P.id === 'used') {
    B.push([-13, 13, v1 - 16, v1 - 2, 5.2, '#e8e4da', '#555a60', 'showroom']);
    B.push([20, 26, v1 - 12, v1 - 2, 4.2, '#bdb7aa', '#5a5f64', 'shop']);
  } else {
    B.push([-17, 17, v1 - 20, v1 - 2, 7.0, '#e9ecef', '#3b4148', 'showroom']);
    B.push([-27, -24.6, P.v0 + 4, P.v0 + 5.2, 9.5, '#1f4fa0', '#1f4fa0', 'pole']);   // the sign pylon by the road
  }
  return B;
}
// Where your unit's door and the showrooms' doors are, and the yellow box you stop in to go inside
function s3Zone(P) {
  const b = P.blds[0], v = b[2];
  if (P.id === 'storage') return {u0: S3_UNIT_U - 3.2, u1: S3_UNIT_U + 3.2, v0: v - 7.5, v1: v - 0.6};
  if (P.id === 'bills') return {u0: -2.6, u1: 2.6, v0: v - 7.5, v1: v - 0.6};
  return {u0: -3.6, u1: 3.6, v0: v - 7.6, v1: v - 1.6};
}
// Drawing a place: its buildings, doors, windows and signs as drawBox boxes in the pad's frame (the same code bakes
// them on WebGL and paints them on Classic)
function s3DrawPlace(P) {
  const cp = P.cp, box = (u0, u1, v0, v1, z0, z1, side, top, end) => drawBox(cp, u0, u1, v0, v1, z0, z1, side, top || side, end || side);
  for (const b of P.blds) {
    const [u0, u1, v0, v1, h, col, roof, kind] = b;
    if (kind === 'pole') {   // a tall sign: a blue panel on two legs
      box(u0 + 0.2, u0 + 0.5, v0 + 0.4, v0 + 0.8, 0, h - 3, '#7c8288'); box(u1 - 0.5, u1 - 0.2, v0 + 0.4, v0 + 0.8, 0, h - 3, '#7c8288');
      box(u0, u1, v0, v1, h - 3.2, h, '#1f4fa0', '#173c7c', '#1f4fa0'); box(u0 + 0.2, u1 - 0.2, v0 - 0.03, v1 + 0.03, h - 2.0, h - 1.2, '#f2f2ee');
      continue;
    }
    box(u0, u1, v0, v1, 0, h, col, roof, col);
    box(u0 - 0.2, u1 + 0.2, v0 - 0.2, v1 + 0.2, h, h + 0.35, roof, roof, roof);   // the parapet / roof edge
    if (kind === 'units') {   // a row of roll-up doors, orange, yours wider (two spaces) with a number board over it
      for (let u = u0 + 2.2; u < u1 - 2; u += 4) {
        const mine = Math.abs(u - S3_UNIT_U) < 2;
        if (mine) continue;
        if (Math.abs(u - S3_UNIT_U) < 4.6) continue;
        box(u - 1.5, u + 1.5, v0 - 0.06, v0, 0, 2.5, '#d8692a', '#d8692a', '#b9561f');
      }
      box(S3_UNIT_U - 2.7, S3_UNIT_U + 2.7, v0 - 0.08, v0, 0, 2.6, '#d8692a', '#d8692a', '#b9561f');
      box(S3_UNIT_U - 0.5, S3_UNIT_U + 0.5, v0 - 0.1, v0, 2.7, 3.05, '#f4f1e8');
      box(u0, u1, v0 - 0.12, v0, 2.75, 2.85, '#8c8f93');
    } else if (kind === 'office') {
      box(u0 + 1, u1 - 1, v0 - 0.06, v0, 0.9, 2.3, '#2c3c4c'); box(u0 + 3, u0 + 4.2, v0 - 0.08, v0, 0, 2.2, '#5a3d2b');
    } else if (kind === 'showroom') {   // a glass front, a band over it with the dealer's color, a door
      const band = P.id === 'new' ? '#1f4fa0' : '#b3261e';
      box(u0 + 0.6, u1 - 0.6, v0 - 0.06, v0, 0.15, h - 1.4, '#2b4252', '#2b4252', '#2b4252');
      for (let u = u0 + 0.6; u <= u1 - 0.5; u += 3) box(u - 0.08, u + 0.08, v0 - 0.1, v0, 0, h - 1.4, '#9aa0a6');
      box(u0, u1, v0 - 0.12, v0, h - 1.3, h - 0.2, band, band, band);
      box(-1.4, 1.4, v0 - 0.14, v0, 0, 2.4, '#1c2a34');
      box(-1.6, 1.6, v0 - 1.6, v0, 2.5, 2.7, '#cfd2d4');   // a canopy over the door
    } else if (kind === 'garage') {   // Bill's: a big off-white roll-up door, a red sign band with BILL'S in white blocks, a lamp over the door
      box(-2.5, 2.5, v0 - 0.08, v0, 0, 3.2, '#d9d6cc', '#d9d6cc', '#bdbab0');
      box(-2.7, 2.7, v0 - 0.12, v0, 3.2, 3.35, '#8f9296');
      box(-6, 6, v0 - 0.14, v0, 3.7, 4.7, '#b3261e');
      const L5 = [   // (each letter's rows count down from its top)
        [[0, 0, 1, 5], [1, 0, 2, 1], [1, 2, 2, 3], [1, 4, 2, 5], [2, 1, 2.6, 2], [2, 3, 2.6, 4]], [[0, 0, 1, 5]], [[0, 0, 1, 5], [1, 4, 2.4, 5]], [[0, 0, 1, 5], [1, 4, 2.4, 5]], [[0, 0, 0.8, 1.4]], [[0, 0, 2.6, 1], [0, 1, 1, 2.5], [0, 2, 2.6, 3], [1.6, 3, 2.6, 4], [0, 4, 2.6, 5]]];   // B I L L ' S, on a 5-high grid
      const ws = [2.6, 1, 2.4, 2.4, 0.8, 2.6], k = 0.16, tot = ws.reduce((a, w) => a + w + 0.9, -0.9) * k;
      let u = -tot / 2;
      L5.forEach((rs, i) => { for (const [a, b, c, d] of rs) box(-(u + c * k), -(u + a * k), v0 - 0.18, v0 - 0.14, 4.6 - d * k, 4.6 - b * k, '#f4f1e8'); u += (ws[i] + 0.9) * k; });   // (u runs the other way seen from the road)
      box(-0.3, 0.3, v0 - 0.5, v0, 3.45, 3.55, '#2a2a2a'); box(-0.2, 0.2, v0 - 0.48, v0 - 0.4, 3.35, 3.45, '#fff3cf');
      box(4, 6, v0 - 0.06, v0, 1.0, 2.2, '#2c3c4c'); box(-6.2, -5.2, v0 - 0.08, v0, 0, 2.2, '#5a3d2b');
    } else if (kind === 'shop') {
      box(u0 + 0.8, u1 - 0.8, v0 - 0.06, v0, 0, 3.2, '#9fa3a6', '#9fa3a6', '#8a8e91');
    }
  }
  // the yellow box at the door
  const Z = s3Zone(P), y = '#e8c21e', t = 0.15;
  box(Z.u0, Z.u1, Z.v0, Z.v0 + t, 0, 0.03, y); box(Z.u0, Z.u1, Z.v1 - t, Z.v1, 0, 0.03, y);
  box(Z.u0, Z.u0 + t, Z.v0, Z.v1, 0, 0.03, y); box(Z.u1 - t, Z.u1, Z.v0, Z.v1, 0, 0.03, y);
  // pennants on the dealers' lots: poles at the corners with strings of colored flags along the road
  if (P.id === 'used' || P.id === 'new') {
    const cols = ['#d22b2b', '#2b6fd2', '#f2f2ee', '#e0b72a'], vv = P.v0 + 1.2;
    for (const u of [-P.w / 2 + 1, P.w / 2 - 1]) box(u - 0.06, u + 0.06, vv - 0.06, vv + 0.06, 0, 5, '#9aa0a6');
    box(-P.w / 2 + 1, P.w / 2 - 1, vv - 0.008, vv + 0.008, 4.83, 4.85, '#3a3a3a');
    for (let u = -P.w / 2 + 2, i = 0; u < P.w / 2 - 1.5; u += 0.9, i++) box(u, u + 0.3, vv - 0.01, vv + 0.01, 4.5, 4.83, cols[i % 4]);
  }
}
// Each place's customer cars parked outside (only to look at), seeded per place
function s3LotCars(P) {
  if (P.lot) return P.lot;
  const rnd = seeded(P.link * 131 + 7), pool = ROSTER.filter(r => !r.special && CARS[r.body] && CARS[r.body].shape && !CARS[r.body].horse && !(CARS[r.body].shape || {}).trike && !(CARS[r.body].shape || {}).bike);
  if (P.id === 'bills') {   // Bill's own white pickup by the lean-to, and a project car waiting
    const pk = s3World(P, 13, P.v0 + 8), pr = s3World(P, -12, P.v0 + 9);
    return (P.lot = [{body: 'pickup', x: pk[0], y: pk[1], h: Math.atan2(-P.hx, P.hy) + Math.PI, paint: '#f2f2ee'}, {body: 'gti84', x: pr[0], y: pr[1], h: Math.atan2(-P.hx, P.hy) + Math.PI, paint: '#6b4226'}]);
  }
  const out = [], n = P.id === 'storage' ? 2 : 4;
  for (let i = 0; i < n; i++) {
    const r = pool[Math.floor(rnd() * pool.length)], u = P.id === 'storage' ? -20 + i * 13 : -P.w / 2 + 6 + i * 2.8 * 3 + (rnd() < 0.5 ? 0 : 2.8);
    const v = P.id === 'storage' ? P.v1 - 17 : P.v0 + 5.75, [x, y] = s3World(P, u, v);
    out.push({body: r.body, x, y, h: Math.atan2(-P.hx, P.hy) + (P.id === 'storage' ? Math.PI / 2 : 0), paint: r.paint || CARS[r.body].paint});
  }
  return (P.lot = out);
}
// On the graphics chip (baked with the world's scenery) and on Classic (items in the depth sort)
function s3Bake(B) {
  const PS = s3PadsOf(); if (!PS) return;
  for (const P of PS) { B.obj(P.cx, P.cy, 399); s3DrawPlace(P); }
  s3FairBake(B);
}
function s3WorldItems(items, dist, glS) {
  const PS = s3PadsOf(); if (!PS) return;
  s3FairItems(items, dist, glS); s3PizzaItems(items, dist);
  for (const P of PS) {
    const d = dist(P.cx, P.cy);
    if (d > 420) continue;
    if (!glS) items.push({d: d + 10, fn: () => s3DrawPlace(P)});
    if (d < 220) for (const c of s3LotCars(P)) glcItem(items, dist(c.x, c.y), c.x, c.y, () => { PARKED_CAR = true; drawOther(c.body, c.x, c.y, c.h, c.paint); PARKED_CAR = false; });
  }
}
// The car against the buildings: two circles along it (as in Boulder Canyon), pushed out of each box in its frame
function s3WorldStep(dt) {
  s3PizzaStep(dt);   // a Gino's delivery run (409-pizza.js)
  const PS = s3PadsOf(); if (!PS || S.hz > 1) return;
  for (const P of PS) {
    if (S.x < P.bb[0] - 10 || S.x > P.bb[2] + 10 || S.y < P.bb[1] - 10 || S.y > P.bb[3] + 10) continue;
    const fx = Math.cos(S.h), fy = Math.sin(S.h);
    for (const off of [1.5, -1.5]) {
      const cx = S.x + fx * off, cy = S.y + fy * off, q = s3Local(P, cx, cy), u = q.u, v = q.v, R = 0.95;
      for (const b of P.blds) {
        const pu = clamp(u, b[0], b[1]), pv = clamp(v, b[2], b[3]), du = u - pu, dv = v - pv, dd = Math.hypot(du, dv);
        if (dd >= R) continue;
        let nu, nv, push;
        if (dd > 1e-4) { nu = du / dd; nv = dv / dd; push = R - dd; }
        else { const l = u - b[0], r = b[1] - u, f = v - b[2], k = b[3] - v, m = Math.min(l, r, f, k); nu = m === l ? -1 : m === r ? 1 : 0; nv = m === f ? -1 : m === k ? 1 : 0; push = R + m; }
        const wx = P.hx * nu - P.hy * nv, wy = P.hy * nu + P.hx * nv;   // the push, into the world
        S.x += wx * push; S.y += wy * push;
        const into = -(S.v * (fx * wx + fy * wy));   // speed going into the wall
        if (into > 0) {
          S.v *= Math.max(0, 1 - 1.2 * Math.abs(fx * wx + fy * wy));
          if (into > 1.5) { sfx('knock'); if (into > 3) damageBody(1 + into * 0.6); }
          if (into > 6) log('Crunch. That was a building.', 'bad');
        }
      }
    }
  }
  // your arrival: the place's name, once each time you come in
  const P = padAt(S.x, S.y);
  if (P !== SM3.lastPad) { SM3.lastPad = P; if (P && WORLD) WORLD.banner = {text: P.name, t: 0}; }
}
// Inside the yellow box, nearly stopped: the place you can go into
function s3ZoneHere() {
  if (!SM3.on || S.finished) return null;
  const P = padAt(S.x, S.y);
  if (!P) return null;
  const q = s3Local(P, S.x, S.y), Z = s3Zone(P);
  return q.u > Z.u0 && q.u < Z.u1 && q.v > Z.v0 && q.v < Z.v1 ? P : null;
}
// The minimap and the big map: a mark at each place (yours, the storage, in gold)
function s3MiniMarks(x0, y0, size, k) {
  const PS = s3PadsOf(); if (!PS || !SM3.on) return;
  if (WK.on && WK.car) wkCarMark(clamp(x0 + size / 2 + (WK.car.x - S.x) * k, x0 + 5, x0 + size - 5), clamp(y0 + size / 2 + (WK.car.y - S.y) * k, y0 + 5, y0 + size - 5));   // (on foot: where the car is)
  const F = s3Fair(); if (F) s3Flag(clamp(x0 + size / 2 + (F.x - S.x) * k, x0 + 5, x0 + size - 5), clamp(y0 + size / 2 + (F.y - S.y) * k, y0 + 5, y0 + size - 5), 6);
  s3PizzaMini(x0, y0, size, k);   // Gino's shops and the next delivery
  for (const P of PS) {
    const nx = clamp(x0 + size / 2 + (P.cx - S.x) * k, x0 + 5, x0 + size - 5), ny = clamp(y0 + size / 2 + (P.cy - S.y) * k, y0 + 5, y0 + size - 5);
    s3Mark(nx, ny, P, 5);
  }
}
function s3BigMarks(Pf) {
  const PS = s3PadsOf(); if (!PS || !SM3.on) return;
  ctx.font = '600 12px system-ui, sans-serif'; ctx.textAlign = 'left';
  const F = s3Fair(); if (F) { const [x, y] = Pf(F.x, F.y); s3Flag(x, y, 8); if (s3Signed()) { ctx.fillStyle = '#9fe09a'; ctx.fillText('Your race today', x + 10, y + 18); } }
  for (const P of PS) { const [x, y] = Pf(P.cx, P.cy); s3Mark(x, y, P, 7); ctx.fillStyle = '#fff4d8'; ctx.fillText(P.name, x + 10, y + 4); }
  s3PizzaBig(Pf);
  ctx.textAlign = 'center';
}
// The fairground on the maps: a checkered flag on a pole (green ring while a race is on today)
function s3Flag(x, y, r) {
  if (s3Signed()) { ctx.strokeStyle = '#6fd06a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = '#111'; ctx.fillRect(x - r, y - r, 1.5, r * 2);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = (i + j) % 2 ? '#111' : '#fff'; ctx.fillRect(x - r + 1.5 + j * r / 2, y - r + i * r / 2, r / 2, r / 2); }
}
function s3Mark(x, y, P, r) {
  ctx.fillStyle = P.id === 'storage' ? '#e0b72a' : P.id === 'new' ? '#4f8fe0' : P.id === 'bills' ? '#f2f2ee' : '#e05a4a'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.rect(x - r, y - r, r * 2, r * 2); ctx.fill(); ctx.stroke();
}
// The prompt while driving: in a yellow box, or the way home
function s3Hud() {
  if (!SM3.on) return;
  const P = s3ZoneHere(), F = s3AtFair(), sig = F && s3Signed(), G = !F && s3AtGinos();
  const t = WK.on ? wkPrompt() : G ? (Math.abs(S.v) < 1.5 ? kt("{k:enter}: Gino's order board") : "Stop in the box for Gino's orders") : F ? (Math.abs(S.v) < 1.5 ? kt('{k:enter}: race entries') : 'Stop at the tent to enter a race') : P ? (Math.abs(S.v) < 1.5 ? kt(`{k:enter}: ${P.id === 'storage' ? 'park in your unit' : 'go inside ' + P.name}`) : 'Stop in the box to go inside') : null;
  ctx.save(); ctx.textAlign = 'center'; ctx.font = '600 20px "Barlow Condensed", system-ui, sans-serif';
  if (t) { const w = ctx.measureText(t).width + 36; ctx.fillStyle = 'rgba(12,14,16,0.72)'; ctx.fillRect(VW / 2 - w / 2, VH * 0.24 - 18, w, 36); ctx.fillStyle = '#ffe48a'; ctx.fillText(t, VW / 2, VH * 0.24 + 7); }
  // money, day and the way home, under the minimap
  const size = Math.min(200, VW * 0.22), s = `${fmt$(CAREER.money)}  ·  day ${CAREER.day}  ·  ${s3TimeText()}`, h = 'Backspace: back to your unit';
  ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(12,14,16,0.6)'; ctx.fillRect(VW - size - 12, 12 + size, size, 34);
  ctx.fillStyle = '#e0b72a'; ctx.fillText(s, VW - 18, 12 + size + 15); ctx.fillStyle = 'rgba(232,230,224,0.75)'; ctx.fillText(h, VW - 18, 12 + size + 29);
  ctx.restore();
  s3PizzaHud(VW - 12, 12 + size + 42);   // a delivery run's stops, clock and pizzas
}

// ---- Driving out into the world, and coming back
// Where a drive starts at a place: out in front of the door, facing the road
function s3PoseAt(id) {
  if (id === 'fair') { const F = s3Fair(); return F && F.spawn; }
  const P = (s3PadsOf() || []).find(Q => Q.id === id);
  if (!P) return null;
  const Z = s3Zone(P), u = (Z.u0 + Z.u1) / 2, v = Z.v0 - 5, [x, y] = s3World(P, u, v);   // (out past the yellow box, so the chase camera is clear of the building)
  return {x, y, h: Math.atan2(-P.hx, P.hy)};   // (along -v: toward the road)
}
function s3Drive(car, at = 'storage') {
  gwExit('none'); s3PcClose();
  SM3.spawn = at; SM3.out = null; SM3.lastPad = null;
  CAREER.current = car.uid; careerSave();
  CAREER_CAR = car; LESSON = null; RACE = null; EVT = null; MP = false; TT_MAP = 'world';
  SHOWCASE = false; document.body.classList.remove('on-title');   // (from the title's showcase)
  chooseCar(rosterOf(car).body);
}
// worldSpawn's story branch (after it has put you at Willow Bend): at the place, a clear dry day
function s3Spawn() {
  if (!SM3.on || !SM3.spawn) return;
  const p = s3PoseAt(SM3.spawn);
  if (!p) return;
  S.x = p.x; S.y = p.y; S.h = p.h; wkSpawnCar(); S.rain = 0;   // (walked in: the car is still where you parked it)
  S.snow = false; s3TodApply(); lightsInit();   // (the clock's time of day: lights on if it is dark)
  WORLD.banner = null; SM3.lastPad = padAt(S.x, S.y);
}
// The drive's start in the story: no overlay, a line of help
function s3IntroLog() {
  $('overlay').hidden = true;
  if (wkSpawnDone()) return;
  if (SM3.spawn === 'fair') return;
  log(SM3.spawn === 'storage' ? 'Out of the unit. Press {k:crank} to start. The map ({k:map}) shows the dealers by the mall, east of the Beltway.' : 'Back in the car. Press {k:crank} to start.');
}
// T in a yellow box
function s3TryEnter() {
  const P = s3ZoneHere();
  if (!P) return false;
  if (Math.abs(S.v) > 1.5) { log('Stop in the box first.'); return true; }
  const shut = s3Closed(P.id); if (shut) { log(shut); return true; }
  careerSave();
  if (P.id === 'storage') s3EnterUnit('You park it in your unit.');
  else if (P.id === 'bills') { SM3.out = {car: CAREER_CAR, at: P.id}; s3EnterBills(); }
  else { SM3.out = {car: CAREER_CAR, at: P.id}; s3EnterDealer(P.id); }
  return true;
}
// Backspace while driving: towed home (the car and you, back to the unit)
function s3Home(msg = 'Back at your unit.') { careerSave(); s3EnterUnit(msg); }

// ---- The rooms
// The storage unit: 7.2 m wide, 10 m deep, corrugated steel, a wide roll-up door at the front (y 0); two spaces, the
// cars nose to the back wall; a desk with the computer and a cot in the front corners
function s3EnterUnit(msg) {
  s3PizzaAbandon('The pizzas went back to Gino: he sent someone else.');   // (a delivery run ends with the drive)
  endDrive(); CAREER_CAR = null; SM3.out = null; SM3.foot = null;
  for (const id of ['overlay', 'title', 'garage', 'lessons', 'check', 'career']) $(id).hidden = true;
  const ok = gwEnter(S3_UNIT_SPEC);
  if (ok && msg) { GW.msg = msg; GW.msgT = 4; }
  if (!ok) { s3Off(); showTitle(); }
}
const S3_UNIT_W = 7.2, S3_UNIT_D = 10, S3_UNIT_H = 3.1;
const S3_UNIT_SPEC = {
  kind: 'unit',
  help: '<b>WASD</b> walk · <b>click</b>, then the mouse or arrows to look · <b>E</b> drive / use · <b>R</b> work on a car · <b>C</b> make current · <b>X</b> sell · <b>Esc</b> save and quit',
  title: () => 'STORAGE UNIT 14  ·  CEDAR SELF STORAGE',
  status: () => `Day ${CAREER.day}  ·  ${s3TimeText()}  ·  ${fmt$(CAREER.money)}  ·  ${CAREER.cars.length}/${s3Spaces()} spaces`,
  layout() {
    const xs = [S3_UNIT_W * 0.25 + 0.05, S3_UNIT_W * 0.75 - 0.05];
    return CAREER.cars.slice(0, 2).map((car, i) => {
      const b = rosterOf(car).body, E = CARS[b] ? gwExtent(b) : [-2.2, 2.2], len = E[1] - E[0];
      return {car, x: xs[i], y: Math.max(4.4 + len / 2, S3_UNIT_D - 0.45 - len / 2), h: Math.PI / 2};
    });
  },
  build: s3BuildUnit,
  lines(T) {
    if (T.spot) {
      const k = T.spot.kind;
      if (k === 'pc') return [['Computer', '#e8e6e0', 18], ['E: cars, auctions, races and parts', '#9fd08a', 14]];
      if (k === 'cot') return [['Cot', '#e8e6e0', 18], [`E: sleep until 7 am (end day ${CAREER.day})`, '#9fd08a', 14]];
      if (k === 'door') return [['Roll-up door', '#e8e6e0', 18], ['Pick a car and press E to drive it out.  Esc: save and quit', '#b8b4aa', 14]];
    }
    if (!T.car) return [];
    const car = T.car.car, cur = car.uid === CAREER.current;
    return [[carTitle(car), cur ? '#e0b72a' : '#e8e6e0', 18],
      [`Engine ${Math.round(car.engine)}%  ·  Body ${Math.round(car.body)}%  ·  Rust ${Math.round(car.rust || 0)}%  ·  ${Math.round(car.miles).toLocaleString('en-US')} mi  ·  worth about ${fmt$(carValue(car))}`, '#b8b4aa', 14],
      GW.work && GW.work.car === car ? ['Hold E: ' + GW.work.name, '#e0b72a', 14] : ['E: drive it out   R: work on it' + (cur ? '' : '   C: make it the current car'), '#9fd08a', 14],
      SM3.confirm === car.uid ? [`Press X again to sell it to a dealer for ${fmt$(s3SellPrice(car))}`, '#e2774f', 14] : [`X: sell it (about ${fmt$(s3SellPrice(car))})`, '#b8b4aa', 13]];
  },
  use(T, key) {
    if (!T) return;
    if (T.spot) {
      if (key !== 'E') return;
      if (T.spot.kind === 'pc') return s3PcOpen();
      if (T.spot.kind === 'cot') return s3Sleep();
      return;
    }
    const car = T.car && T.car.car;
    if (!car) return;
    if (key === 'C' && car.uid !== CAREER.current) { CAREER.current = car.uid; careerSave(); GW.msg = carTitle(car) + ' is your current car now'; GW.msgT = 3; }
    if (key === 'R') return s3ShopOpen(car);
    if (GW.work && GW.work.car === car) return;   // (E is held to do the job)
    if (key === 'E') s3Drive(car, 'storage');
    if (key === 'X') {   // selling, to a dealer who sends a truck: press twice
      if (SM3.confirm !== car.uid) { SM3.confirm = car.uid; return; }
      SM3.confirm = null;
      const p = s3SellPrice(car);
      CAREER.money += p; CAREER.cars = CAREER.cars.filter(c => c !== car);
      if (CAREER.current === car.uid) CAREER.current = CAREER.cars[0]?.uid || null;
      careerSave(); gwEnter(S3_UNIT_SPEC);
      GW.msg = `Sold the ${carTitle(car)} for ${fmt$(p)}. A truck took it away.`; GW.msgT = 5;
    }
  },
  keyFirst: e => s3PcKey(e),
  leave() { s3Off(); gwExit('none'); showTitle(); }
};
function s3BuildUnit(slots) {
  const M = gwMesh(), Sh = gwMesh(), L = S3_UNIT_W, W = S3_UNIT_D, H = S3_UNIT_H, obst = [], lights = [], spots = [];
  const solid = (x0, x1, y0, y1) => obst.push([x0, x1, y0, y1]);
  GW.L = L;
  const wallC = '#b9bdc0', steel = '#5b6066';
  gwQuad(M, [0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0], [0, 0, 1], gwRgb('#8a8781'), 1);
  gwQuad(M, [0, 0, H], [0, W, H], [L, W, H], [L, 0, H], [0, 0, -1], gwRgb('#9a9ea2'), 13);
  // the walls: corrugated steel partitions (15: ribs along x, 16: along y)
  gwQuad(M, [L, W, 0], [0, W, 0], [0, W, H], [L, W, H], [0, -1, 0], gwRgb(wallC), 15);
  gwQuad(M, [0, W, 0], [0, 0, 0], [0, 0, H], [0, W, H], [1, 0, 0], gwRgb(wallC), 16);
  gwQuad(M, [L, 0, 0], [L, W, 0], [L, W, H], [L, 0, H], [-1, 0, 0], gwRgb(wallC), 16);
  // the front: steel either side of a wide roll-up door, closed, with daylight under it
  const d0 = 0.8, d1 = L - 0.8, dh = 2.6;
  gwQuad(M, [0, 0, 0], [d0, 0, 0], [d0, 0, H], [0, 0, H], [0, 1, 0], gwRgb(wallC), 15);
  gwQuad(M, [d1, 0, 0], [L, 0, 0], [L, 0, H], [d1, 0, H], [0, 1, 0], gwRgb(wallC), 15);
  gwQuad(M, [d0, 0, dh], [d1, 0, dh], [d1, 0, H], [d0, 0, H], [0, 1, 0], gwRgb(wallC), 15);
  gwQuad(M, [d0, 0.05, 0.03], [d1, 0.05, 0.03], [d1, 0.05, dh], [d0, 0.05, dh], [0, 1, 0], gwRgb('#d8692a'), 7);
  gwQuad(M, [d0, 0.06, 0], [d1, 0.06, 0], [d1, 0.06, 0.03], [d0, 0.06, 0.03], [0, 1, 0], gwRgb(s3Glass('#fff4d6', '#3a3326')), 10);   // daylight under the door (lamplight at night)
  gwBox(M, d0, d1, 0.05, 0.1, 0.02, 0.06, '#2a2a2a', 0);
  gwBox(M, d0 - 0.1, d0, 0, 0.12, 0, dh + 0.1, steel, 9); gwBox(M, d1, d1 + 0.1, 0, 0.12, 0, dh + 0.1, steel, 9);
  gwBox(M, d0 - 0.1, d1 + 0.1, 0, 0.4, dh + 0.05, dh + 0.42, '#8f9296', 9, 'y');
  gwBox(M, L / 2 - 0.25, L / 2 + 0.25, 0.06, 0.12, 0.25, 0.32, '#2a2a2a', 9);   // the pull handle
  lights.push([L / 2, 0.5, 0.4, s3Glass(0.45, 0.12), [1.0, 0.92, 0.75]]);
  spots.push({x: L / 2, y: 0.3, z: 1.3, r: 2.6, ang: 0.6, kind: 'door'});
  // the light: one fluorescent fixture and a bare bulb over the desk
  gwBox(M, L / 2 - 1.2, L / 2 + 1.2, W / 2 - 0.15, W / 2 + 0.15, H - 0.08, H, '#e9e8e2', 9);
  gwBox(M, L / 2 - 1.15, L / 2 + 1.15, W / 2 - 0.1, W / 2 + 0.1, H - 0.11, H - 0.08, '#ffffff', 6);
  lights.push([L / 2, W / 2, H - 0.4, 1.25, [1.0, 0.98, 0.93]], [L / 2, W - 2.2, H - 0.4, 0.55, [1.0, 0.98, 0.93]]);
  gwCyl(M, 'z', 1.0, 2.0, 0, 0.004, H - 0.5, H, '#222', '#222', 0, 6); gwCyl(M, 'z', 1.0, 2.0, 0, 0.05, H - 0.62, H - 0.5, '#fff3cf', '#fff3cf', 6, 10);
  lights.push([1.0, 2.0, H - 0.6, 0.6, [1.0, 0.86, 0.62]]);
  // the desk, against the left wall: a folding table, the computer (a tower, a monitor lit blue, a keyboard), a chair
  gwBox(M, 0.05, 0.8, 1.0, 2.7, 0.72, 0.76, {side: '#6e5a42', top: '#8a7558'}, 8, 'x');
  for (const [lx, ly] of [[0.1, 1.05], [0.72, 1.05], [0.1, 2.62], [0.72, 2.62]]) gwBox(M, lx, lx + 0.03, ly, ly + 0.03, 0, 0.72, steel, 9);
  gwBox(M, 0.12, 0.2, 1.55, 2.05, 0.76, 1.16, '#2b2d30', 9);   // the monitor's back
  gwBox(M, 0.2, 0.21, 1.58, 2.02, 0.79, 1.13, '#4fa3e0', 18);  // its screen, facing the room
  gwBox(M, 0.12, 0.3, 1.74, 1.86, 0.76, 0.79, '#2b2d30', 9);
  gwBox(M, 0.34, 0.5, 1.5, 2.1, 0.76, 0.78, '#1d1f22', 9);     // the keyboard
  gwBox(M, 0.12, 0.5, 2.25, 2.45, 0.76, 1.2, '#1f2124', 9);   // the tower
  gwBox(M, 0.3, 0.32, 1.1, 1.3, 0.76, 0.98, '#d8d3c2', 0);     // a letter from Bill, propped up
  gwBox(M, 0.95, 1.4, 1.6, 2.05, 0.42, 0.46, '#2a3a5a', 9); gwBox(M, 1.36, 1.4, 1.6, 2.05, 0.46, 0.9, '#2a3a5a', 9);   // a folding chair
  for (const [cx, cy] of [[0.98, 1.63], [0.98, 2.02], [1.37, 1.63], [1.37, 2.02]]) gwBox(M, cx - 0.015, cx + 0.015, cy - 0.015, cy + 0.015, 0, 0.42, steel, 9);
  solid(0, 0.82, 1.0, 2.7);
  lights.push([0.6, 1.8, 0.95, 0.12, [0.4, 0.65, 1.0]]);
  spots.push({x: 0.4, y: 1.8, z: 0.95, r: 2.4, ang: 0.55, kind: 'pc'});
  // the cot along the right wall, a sleeping bag on it, a cooler and a lamp
  gwBox(M, L - 0.85, L - 0.1, 0.8, 2.75, 0.38, 0.44, '#4a5a3a', 0);
  gwBox(M, L - 0.8, L - 0.15, 0.95, 2.6, 0.44, 0.52, '#2f5d8f', 8);
  gwBox(M, L - 0.75, L - 0.2, 2.25, 2.6, 0.52, 0.6, '#e8e4da', 8);   // a pillow
  for (const [cx, cy] of [[L - 0.82, 0.83], [L - 0.13, 0.83], [L - 0.82, 2.72], [L - 0.13, 2.72]]) gwBox(M, cx - 0.02, cx + 0.02, cy - 0.02, cy + 0.02, 0, 0.38, steel, 9);
  gwBox(M, L - 0.7, L - 0.15, 3.0, 3.45, 0, 0.42, {side: '#c8201f', top: '#f2f2ee'}, 9);
  solid(L - 0.88, L - 0.08, 0.78, 3.5);
  spots.push({x: L - 0.45, y: 1.8, z: 0.5, r: 2.2, ang: 0.55, kind: 'cot'});
  // Bill's leftovers on a shelf by the back wall: boxes, oil, a gas can, a spare tire leaning on the wall
  gwBox(M, 0.05, 0.5, W - 2.4, W - 0.05, 1.6, 1.63, '#8a8c8e', 9);
  for (const sy of [W - 2.35, W - 0.15]) { gwBox(M, 0.06, 0.1, sy, sy + 0.04, 0, 1.6, '#3a5a8a', 9); gwBox(M, 0.46, 0.5, sy, sy + 0.04, 0, 1.6, '#3a5a8a', 9); }
  gwBox(M, 0.05, 0.5, W - 2.4, W - 0.05, 0.55, 0.58, '#8a8c8e', 9);
  for (let i = 0; i < 4; i++) gwBox(M, 0.08, 0.45, W - 2.3 + i * 0.55, W - 1.88 + i * 0.55, 1.63, 1.85 + (i % 2) * 0.1, '#a8865a', 8);
  gwBox(M, 0.12, 0.42, W - 2.2, W - 1.9, 0, 0.35, '#c42222', 9);
  gwCyl(M, 'y', 0.35, W - 0.35, 0.32, 0.32, W - 0.5, W - 0.25, '#1d1c1b', '#2a2928', 11, 16);
  // two painted space lines on the floor
  for (const x of [0.25, L / 2, L - 0.25]) gwQuad(M, [x - 0.05, 3.9, 0.002], [x + 0.05, 3.9, 0.002], [x + 0.05, W - 0.1, 0.002], [x - 0.05, W - 0.1, 0.002], [0, 0, 1], gwRgb('#e0b72a'), 1);
  // shadows
  gwBlob(Sh, 0.05, 0.8, 1.0, 2.7, 0.3, 0.3); gwBlob(Sh, L - 0.85, L - 0.1, 0.8, 2.75, 0.3, 0.3);
  gwBlob(Sh, 0.1, L - 0.1, W - 0.12, W - 0.1, 0.45, 0.22); gwBlob(Sh, 0.1, 0.12, 0.1, W - 0.1, 0.45, 0.22); gwBlob(Sh, L - 0.12, L - 0.1, 0.1, W - 0.1, 0.45, 0.22);
  const n = CAREER.cars.length, msg = n ? '' : 'Empty. The computer on the desk has cars for sale.';
  return {M, S: Sh, obst, lights, spots, W, door: null, spawn: {x: L / 2, y: 1.6, yaw: Math.PI / 2, pitch: -0.06}, msg};
}
// The end of a day: a new lot on the Marketplace, auctions closing, dealers restocking every three days
function s3EndDay() {
  CAREER.day++;
  CAREER.market = {day: CAREER.day, list: makeMarket(CAREER.day)};
  const notes = s3SettleAuctions(CAREER);
  CAREER.signup = null;   // (from older saves: sign-ups are gone)
  notes.push(...s3Deliver());   // (parts and tools ordered yesterday)
  s3TopUpAuctions(CAREER);
  return notes;
}
function s3Sleep() {
  const notes = s3EndDay();
  CAREER.clock = S3_WAKE;   // (up at 7 the next morning, whenever you lay down)
  careerSave();
  gwEnter(S3_UNIT_SPEC);   // (rebuilt: an auction won overnight is parked in it)
  GW.x = S3_UNIT_W - 1.4; GW.y = 1.8; GW.yaw = Math.PI * 0.6;   // (up off the cot)
  GW.msg = `Day ${CAREER.day}, ${s3TimeText()}. ` + (notes.length ? notes.join(' ') : 'New listings on the computer.'); GW.msgT = 7;
}

// ---- Buying: a car into the unit
function s3AddCar(l, how) {
  const r = rosterOf(l);
  const c = {uid: CAREER.nextUid++, id: l.id, year: l.year || r.year, engine: l.engine, body: l.body, rust: l.rust, oil: l.oil, miles: l.miles, paint: null, parts: {fi: 'none'}, partsSpent: 0};
  if (l.feLabel) c.label = l.feLabel;
  if (l.fe) { c.parts.engine = l.fe; c.factoryEngine = l.fe; c.owned = {engine: [l.fe]}; }
  if (l.fb) { c.parts.box = l.fb; c.factoryBox = l.fb; }
  if (l.paint) c.paint = l.paint;
  if (l.tread !== undefined) c.tread = l.tread;
  if (l.fuelPct !== undefined) c.fuel = +(tankFor(r.body) * l.fuelPct / 100).toFixed(1);
  c.from = how;
  CAREER.cars.push(c); CAREER.bought = true;
  if (!CAREER.current) CAREER.current = c.uid;
  return c;
}
// What a dealer gives you for a car: a bit under what it is worth
const s3SellPrice = car => Math.round(carValue(car) * 0.8 / 50) * 50;
const s3Pool = () => ROSTER.filter(r => !r.special && CARS[r.body] && (CARS[r.body].shape || CARS[r.body].sideShape) && !CARS[r.body].horse && r.body !== 'boom' && r.body !== 'buggy');

// ---- BidRun: older cars in like-new condition, bid on over a few days. Each auction has a hidden collector who will go
// up to rivalMax; bid past that and you lead. It closes at the end of its last day: the leader pays and takes it home.
function s3TopUpAuctions(D) {
  D.auctions = D.auctions || [];
  const pool = s3Pool().filter(r => (r.years || [r.year])[0] <= 2005);
  for (let k = 0; D.auctions.length < 6 && k < 40; k++) {
    const rnd = seeded(D.day * 7919 + k * 104729 + 5), r = pool[Math.floor(rnd() * pool.length)], yrs = r.years || [r.year, r.year];
    if (D.auctions.some(a => a.id === r.id)) continue;
    const year = yrs[0] + Math.floor(rnd() * (yrs[1] - yrs[0] + 1)), worth = r.price * (1.7 + rnd() * 1.1);   // like new: worth well over a used one
    const start = Math.max(300, Math.round(worth * (0.35 + rnd() * 0.2) / 50) * 50);
    D.auctions.push({key: `${D.day}-${k}`, id: r.id, year, engine: Math.round(95 + rnd() * 5), body: Math.round(94 + rnd() * 6), rust: 0, oil: Math.round(85 + rnd() * 15),
      miles: Math.round((2 + rnd() * 40) * 1000), paint: null, tread: Math.round(85 + rnd() * 15), fuelPct: Math.round(40 + rnd() * 50),
      note: S3_AUCTION_NOTES[Math.floor(rnd() * S3_AUCTION_NOTES.length)],
      bid: start, lead: null, rivalMax: Math.round(worth * (0.8 + rnd() * 0.45) / 50) * 50, endDay: D.day + 1 + Math.floor(rnd() * 3), bids: Math.floor(rnd() * 6)});
  }
}
const S3_AUCTION_NOTES = ['Garage kept since new. Original paint, books and keys.', 'One owner, a retired teacher. Sunday drives only.', 'Barn find, but a dry barn: it was under a cover for 25 years.',
  'Fully restored, receipts in a binder.', 'Estate sale. Never seen rain.', 'Collector downsizing. Every service on time.', 'Time capsule. The window sticker is still in the glovebox.'];
const s3Inc = a => Math.max(50, Math.round(a.bid * 0.06 / 50) * 50);
// Bidding: one step over the current bid, or a jump (to). The collector answers at once if he will go that high.
const s3Jump = a => Math.round(a.bid * 1.25 / 50) * 50;
function s3Bid(a, to) {
  const mine = to || a.bid + (a.lead === 'you' ? 0 : s3Inc(a));
  if (a.lead === 'you') return 'You are already the high bidder.';
  if (CAREER.money < mine) return `You need ${fmt$(mine)} to bid.`;
  const pending = CAREER.auctions.filter(q => q.lead === 'you').length;
  if (s3Free() - pending <= 0) return 'No space left in your unit for another car (count the auctions you are winning).';
  a.bids++;
  if (a.rivalMax >= mine) { a.bid = Math.min(a.rivalMax, mine + s3Inc(a)); a.lead = 'rival'; a.bids++; return `Outbid: another bidder went to ${fmt$(a.bid)} at once.`; }
  a.bid = mine; a.lead = 'you';
  return `You lead at ${fmt$(a.bid)}. It closes at the end of day ${a.endDay}.`;
}
function s3SettleAuctions(D) {
  const notes = [];
  D.auctions = D.auctions.filter(a => {
    if (D.day <= a.endDay) return true;
    if (a.lead === 'you') {
      const r = rosterOf(a);
      if (D.money >= a.bid && D.cars.length < s3Spaces()) { D.money -= a.bid; s3AddCar(a, 'auction'); notes.push(`You won the ${a.year} ${r.name} on BidRun for ${fmt$(a.bid)}: it is in your unit.`); }
      else notes.push(`The ${a.year} ${r.name} auction fell through: no ${D.money < a.bid ? 'money' : 'space'} for it.`);
    }
    return false;
  });
  return notes;
}

// ---- The computer: a desktop with two sites, as a page over the room
function s3PcOpen(app = 'home') {
  SM3.pc = app; GW.keys = {};
  if (document.pointerLockElement) document.exitPointerLock();
  $('s3pc').hidden = false; document.body.classList.add('s3pc');
  s3PcRender();
}
function s3PcClose() { SM3.pc = null; const el = $('s3pc'); if (el) el.hidden = true; document.body.classList.remove('s3pc'); }
function s3PcKey(e) {
  if (!SM3.pc) return false;
  if (e.type === 'keydown' && (e.code === 'Escape' || e.code === 'Backquote')) { e.preventDefault(); if (SM3.pc === 'home') s3PcClose(); else { SM3.pc = 'home'; s3PcRender(); } }
  return true;
}
function s3PcRender(note = '') {
  const el = $('s3pc'), app = SM3.pc;
  const bar = `<div class="pc-bar"><b>${app === 'market' ? 'Marketplace' : app === 'auction' ? 'BidRun Auctions' : app === 'races' ? 'RaceDay' : app === 'parts' ? 'CrankCase Parts' : 'Desktop'}</b><span>${fmt$(CAREER.money)} · ${CAREER.cars.length}/${s3Spaces()} spaces · day ${CAREER.day}</span>
    ${app !== 'home' ? '<button data-pc="home">Back</button>' : ''}<button data-pc="close">Close (Esc)</button></div>`;
  let body = '';
  if (app === 'home') {
    body = `<div class="pc-icons"><button data-pc="market"><i style="background:#2f7ad8">M</i><b>Marketplace</b><span>Used cars from private sellers. A new lot every day.</span></button>
      <button data-pc="auction"><i style="background:#d8692a">B</i><b>BidRun Auctions</b><span>Older cars in like-new condition. Bid over a few days.</span></button>
      <button data-pc="races"><i style="background:#3a9a4a">R</i><b>RaceDay</b><span>What's racing at the Fairground. Enter at the tent.</span></button>
      <button data-pc="parts"><i style="background:#b8322a">C</i><b>CrankCase Parts</b><span>Parts, repair kits and tools for your cars. Delivered to your unit the next morning.</span></button></div>
      <p class="pc-tip">Bill's note on the desk: "Sleep on the cot to end the day. New listings come in each morning. Dealers are east of the Beltway, by the mall. My garage is just across the road from you: come over and I'll teach you to wrench. Order parts and tools on CrankCase, and use my bay for the big jobs."</p>`;
  } else if (app === 'market') {
    const full = s3Free() <= 0;
    body = `<p class="pc-tip">Private sellers. Buy one and the seller drops it off at your unit.${full ? ' <b style="color:#e2552f">Your unit is full.</b>' : ''}</p><div class="cr-list">` +
      CAREER.market.list.map((l, i) => {
        const r = rosterOf(l), short = l.price - CAREER.money, can = !l.sold && short <= 0 && !full;
        return `<div class="cr-card">${marketPhoto(l, r)}<h3>${l.year || r.year} ${r.name}${l.feLabel ? ' ' + l.feLabel : ''}</h3>
          <div class="sub">${l.miles.toLocaleString('en-US')} miles · ${l.fe ? ENGINES[l.fe].hp : r.hp} hp · ${r.drive}${l.fb === 'auto' ? ' · automatic' : ''}</div>${condBars(l)}
          <div class="note">Seller: "${l.note}"</div><div class="cr-row"><span class="cr-price">${fmt$(l.price)}</span>
          <button class="cr-btn" data-pc="buy" data-i="${i}"${can ? '' : ' disabled'}>${l.sold ? 'Sold' : full ? 'Unit full' : short > 0 ? `Need ${fmt$(short)} more` : 'Buy'}</button></div></div>`;
      }).join('') + '</div>';
  } else if (app === 'auction') {
    body = `<p class="pc-tip">Cars like new, bid on over a few days. Each auction closes at the end of its last day; if you lead then, it is yours (you need the money and a free space then).</p><div class="cr-list">` +
      CAREER.auctions.map((a, i) => {
        const r = rosterOf(a), left = a.endDay - CAREER.day, inc = s3Inc(a);
        return `<div class="cr-card">${marketPhoto(a, r)}<h3>${a.year} ${r.name}</h3>
          <div class="sub">${a.miles.toLocaleString('en-US')} miles · ${r.hp} hp · ${r.drive} · ${a.bids} bids</div>${condBars(a)}
          <div class="note">"${a.note}"</div>
          <div class="cr-row"><span class="cr-price">${fmt$(a.bid)}</span><span class="sub">${left <= 0 ? 'Closes tonight' : `Closes in ${left + 1} days`}${a.lead === 'you' ? ' · <b style="color:#9fd08a">YOU LEAD</b>' : a.lead ? ' · outbid' : ''}</span>
          <button class="cr-btn" data-pc="bid" data-i="${i}"${a.lead === 'you' ? ' disabled' : ''}>${a.lead === 'you' ? 'Leading' : 'Bid ' + fmt$(a.bid + inc)}</button></div>
          ${a.lead === 'you' ? '' : `<div class="cr-row"><span class="sub">Or jump ahead:</span><button class="cr-btn" data-pc="bidjump" data-i="${i}">Bid ${fmt$(s3Jump(a))}</button></div>`}</div>`;
      }).join('') + '</div>';
  }
  else if (app === 'races') body = s3RacesPage();
  else if (app === 'parts') body = s3PartsPage();
  el.innerHTML = `<div class="pc-win">${bar}${note ? `<div class="pc-note">${note}</div>` : ''}<div class="pc-body">${body}</div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('#s3pc [data-pc]');
  if (!b || b.disabled) return;
  const k = b.dataset.pc;
  if (k === 'close') { s3PcClose(); return; }
  if (k === 'home' || k === 'market' || k === 'auction' || k === 'races' || k === 'parts') { SM3.pc = k; s3PcRender(); return; }
  if (k === 'buy') {
    const l = CAREER.market.list[Number(b.dataset.i)];
    if (l.sold || CAREER.money < l.price || s3Free() <= 0) return;
    CAREER.money -= l.price; l.sold = true;
    const c = s3AddCar(l, 'marketplace'); careerSave();
    gwEnter(S3_UNIT_SPEC); s3PcOpen('market');   // (rebuilt with the new car parked)
    s3PcRender(`Bought: ${carTitle(c)}. The seller dropped it off at your unit.`);
    return;
  }
  if (k === 'bid' || k === 'bidjump') { const a = CAREER.auctions[Number(b.dataset.i)]; const msg = s3Bid(a, k === 'bidjump' ? s3Jump(a) : 0); careerSave(); s3PcRender(msg); }
});

// ---- The dealers: a showroom you walk round. Used stock changes every three days, new stock is this year's models.
function s3DealerStock(kind) {
  const D = CAREER.dealers, key = kind === 'new' ? 'new' : Math.floor((CAREER.day - 1) / 3);
  if (D[kind] && D[kind].key === key) return D[kind].list;
  const pool = s3Pool(), list = [];
  if (kind === 'new') {
    const rnd = seeded(4242), fresh = pool.filter(r => (r.years || [r.year])[1] >= 2025).slice(0, 8);
    for (const r of fresh) list.push({id: r.id, year: Math.min(2026, (r.years || [r.year])[1]), engine: 100, body: 100, rust: 0, oil: 100, miles: Math.round(5 + rnd() * 20), tread: 100, fuelPct: 50,
      price: Math.round(r.price * 1.08 / 100) * 100, sold: false, isNew: true});
  } else {
    const rnd = seeded(key * 31 + 3);
    for (let k = 0; list.length < 7 && k < 60; k++) {
      const r = pool[Math.floor(rnd() * pool.length)], yrs = r.years || [r.year, r.year];
      if (r.tier > 2 || list.some(l => l.id === r.id) || (CARS[r.body].shape || {}).trike || (CARS[r.body].shape || {}).bike) continue;
      const year = yrs[0] + Math.floor(rnd() * (yrs[1] - yrs[0] + 1)), engine = Math.round(78 + rnd() * 18), body = Math.round(80 + rnd() * 17), rust = Math.round(rnd() * 10);
      const cond = (engine + body + 100 - rust) / 300;
      list.push({id: r.id, year, engine, body, rust, oil: Math.round(70 + rnd() * 30), miles: Math.round((35 + rnd() * 110) * 1000), tread: Math.round(60 + rnd() * 35), fuelPct: Math.round(25 + rnd() * 35),
        price: Math.round(r.price * (1 + 0.03 * (year - yrs[0])) * (0.45 + 0.75 * cond) * 1.3 / 50) * 50, sold: false});
    }
  }
  D[kind] = {key, list};
  return list;
}
function s3EnterDealer(kind) {
  endDrive();
  for (const id of ['overlay', 'title', 'garage', 'lessons', 'check', 'career']) $(id).hidden = true;
  SM3.confirm = null;
  if (!gwEnter(s3DealerSpec(kind))) { s3Off(); showTitle(); }
}
function s3DealerSpec(kind) {
  const nw = kind === 'new', name = nw ? 'COUNTY MOTORS' : 'BELTWAY AUTO SALES';
  return {
    kind: 'dealer',
    help: '<b>WASD</b> walk · <b>click</b>, then the mouse or arrows to look · <b>E</b> buy (press twice) · <b>E</b> at the doors or <b>Esc</b> back to your car',
    title: () => name + (nw ? '  ·  NEW CARS' : '  ·  QUALITY USED CARS'),
    status: () => `${s3TimeText()}  ·  closes ${s3HourText(S3_HOURS[kind][1])}  ·  ${fmt$(CAREER.money)}  ·  your unit ${CAREER.cars.length}/${s3Spaces()} spaces`,
    layout() {
      const stock = s3DealerStock(kind), out = [];
      const L = nw ? 28 : 24, xs = nw ? [3.8, 9.3, 18.7, 24.2] : [3.5, 8.8, 15.2, 20.5], rows = nw ? [5.4, 11.6] : [5.0, 10.4];   // (an aisle down the middle from the doors)
      stock.forEach((l, i) => {
        if (l.sold) return;
        const n = out.length, row = Math.floor(n / xs.length);
        if (row >= rows.length) return;
        out.push({car: Object.assign({uid: -1 - i, parts: {}, label: ''}, l), x: xs[n % xs.length], y: rows[row], h: n % 2 ? Math.PI : 0, li: i});
      });
      GW.L = L;
      return out;
    },
    build: slots => s3BuildShowroom(slots, nw),
    lines(T) {
      if (T.spot) return T.spot.kind === 'exit' ? [['Front doors', '#e8e6e0', 18], ['E: back to your car', '#9fd08a', 14]] : [['Sales desk', '#e8e6e0', 18], [nw ? 'Every car here is brand new, with a full warranty.' : 'All our cars are inspected. Mostly.', '#b8b4aa', 14]];
      if (!T.car) return [];
      const l = T.car.car, r = rosterOf(l), conf = SM3.confirm === l.uid;
      const why = CAREER.money < l.price ? `You need ${fmt$(l.price - CAREER.money)} more` : s3Free() <= 0 ? 'Your storage unit is full' : null;
      return [[`${l.year} ${r.name}${nw ? '  ·  NEW' : ''}`, '#e8e6e0', 18],
        [nw ? `${r.hp} hp  ·  ${r.drive}  ·  ${l.miles} miles` : `Engine ${l.engine}%  ·  Body ${l.body}%  ·  Rust ${l.rust}%  ·  ${l.miles.toLocaleString('en-US')} mi  ·  ${r.hp} hp`, '#b8b4aa', 14],
        [fmt$(l.price), '#e0b72a', 20],
        [why || (conf ? 'Press E again to buy it. It goes to your storage unit.' : 'E: buy it'), why ? '#e2774f' : '#9fd08a', 14]];
    },
    use(T, key) {
      if (!T || key !== 'E') return;
      if (T.spot) { if (T.spot.kind === 'exit') s3LeaveDealer(); return; }
      const l = T.car.car;
      if (CAREER.money < l.price || s3Free() <= 0) return;
      if (SM3.confirm !== l.uid) { SM3.confirm = l.uid; return; }
      SM3.confirm = null;
      const stock = s3DealerStock(kind), src = stock[-1 - l.uid];
      CAREER.money -= src.price; src.sold = true;
      const c = s3AddCar(src, kind === 'new' ? 'new dealer' : 'used dealer'); careerSave();
      gwEnter(s3DealerSpec(kind));
      GW.msg = `Sold! The ${carTitle(c)} goes to your storage unit.`; GW.msgT = 5;
    },
    leave: () => s3LeaveDealer()
  };
}
function s3LeaveDealer() {
  const o = SM3.out;
  if (o && o.car && CAREER.cars.includes(o.car)) s3Drive(o.car, o.at);
  else s3EnterUnit('Back at your unit.');
}
// A showroom: tile floor, glass along the front (y 0) with the doors in the middle, ceiling lights in a grid, a sales
// desk in the back corner. New: bright, white and blue; used: smaller, beige, a bit tired.
function s3BuildShowroom(slots, nw) {
  const M = gwMesh(), Sh = gwMesh(), L = GW.L, W = nw ? 17 : 15, H = nw ? 5.5 : 4.2, obst = [], lights = [], spots = [];
  const wallC = nw ? '#eef0f2' : '#dcd3bf', band = nw ? '#1f4fa0' : '#b3261e', steel = '#8c9196';
  gwQuad(M, [0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0], [0, 0, 1], gwRgb(nw ? '#d9dcdf' : '#b9ad96'), 17);
  gwQuad(M, [0, 0, H], [0, W, H], [L, W, H], [L, 0, H], [0, 0, -1], gwRgb('#e6e6e2'), 13);
  // back and end walls, painted, with a colored band and a lit sign
  gwQuad(M, [L, W, 0], [0, W, 0], [0, W, H], [L, W, H], [0, -1, 0], gwRgb(wallC), 0);
  gwQuad(M, [0, W, 0], [0, 0, 0], [0, 0, H], [0, W, H], [1, 0, 0], gwRgb(wallC), 0);
  gwQuad(M, [L, 0, 0], [L, W, 0], [L, W, H], [L, 0, H], [-1, 0, 0], gwRgb(wallC), 0);
  gwBox(M, 0, L, W - 0.06, W, H - 1.3, H - 0.9, band, 9, 'Y');
  gwBox(M, L / 2 - 4, L / 2 + 4, W - 0.12, W - 0.06, H - 2.6, H - 1.6, {side: band, yn: nw ? '#3d7fe0' : '#e04a3a'}, {side: 9, yn: 18});
  gwBox(M, L / 2 - 3.6, L / 2 + 3.6, W - 0.13, W - 0.12, H - 2.25, H - 1.95, '#ffffff', 18);
  // the glass front: daylight panes between mullions, the doors in the middle
  for (let x = 0; x < L - 0.01; x += 2) {
    const x1 = Math.min(L, x + 2), door = Math.abs((x + x1) / 2 - L / 2) < 1.1;
    gwQuad(M, [x, 0.04, 0], [x1, 0.04, 0], [x1, 0.04, H - 0.6], [x, 0.04, H - 0.6], [0, 1, 0], gwRgb(s3Glass(door ? '#a9c2d8' : '#c8dcf0', door ? '#1c2434' : '#18202e')), 10);
    gwBox(M, x - 0.05, x + 0.05, 0, 0.1, 0, H, steel, 9);
  }
  gwBox(M, 0, L, 0, 0.1, H - 0.6, H, band, 9);
  gwBox(M, L / 2 - 0.05, L / 2 + 0.05, 0.05, 0.12, 0.9, 1.4, '#c9c9c4', 9);   // the door handles
  spots.push({x: L / 2, y: 0.3, z: 1.3, r: 3, ang: 0.6, kind: 'exit'});
  if (!s3Night()) for (let x = 1.5; x < L; x += 4) lights.push([x, 0.8, 2.2, 0.85, [0.85, 0.92, 1.0]]);   // daylight through the glass (none after dark)
  // ceiling lights in a grid: square panels
  for (let x = 3; x < L - 1; x += 5) for (let y = 3; y < W - 1; y += 5) {
    gwBox(M, x - 0.6, x + 0.6, y - 0.6, y + 0.6, H - 0.06, H, '#ffffff', 6);
    lights.push([x, y, H - 0.5, nw ? 1.15 : 0.9, nw ? [1.0, 1.0, 1.0] : [1.0, 0.95, 0.85]]);
  }
  // the sales desk in the back right corner, two chairs, a plant
  const dx0 = L - 5.2, dx1 = L - 1.2, dy0 = W - 3.0, dy1 = W - 2.2;
  gwBox(M, dx0, dx1, dy0, dy1, 0, 1.0, {side: nw ? '#2b3a4c' : '#6e4a2c', top: nw ? '#f2f2ee' : '#a77a4e'}, {side: 9, top: 8});
  gwBox(M, dx0 + 0.6, dx0 + 1.2, dy0 + 0.1, dy0 + 0.2, 1.0, 1.4, '#1f2124', 9); gwBox(M, dx0 + 0.62, dx0 + 1.18, dy0 + 0.09, dy0 + 0.1, 1.04, 1.36, '#4fa3e0', 18);
  for (const cx of [dx0 + 0.8, dx0 + 2.6]) { gwBox(M, cx - 0.25, cx + 0.25, dy0 - 0.85, dy0 - 0.35, 0.42, 0.48, '#2a2a2a', 9); gwBox(M, cx - 0.25, cx + 0.25, dy0 - 0.9, dy0 - 0.85, 0.48, 0.95, '#2a2a2a', 9); }
  gwCyl(M, 'z', L - 0.6, W - 0.6, 0, 0.25, 0, 0.5, '#7a5a3a', '#3a2a1a', 9, 12); gwCyl(M, 'z', L - 0.6, W - 0.6, 0, 0.45, 0.5, 1.6, '#2f6a2f', '#3f7f3a', 9, 10);
  obst.push([dx0, dx1, dy0, dy1], [L - 1.1, L - 0.1, W - 1.1, W - 0.1]);
  spots.push({x: (dx0 + dx1) / 2, y: dy0, z: 1.0, r: 2.6, ang: 0.6, kind: 'desk'});
  // each car on a low turntable ring and a price card on a stand by its nose
  for (const s of slots) {
    gwCyl(M, 'z', s.x, s.y, 0, 3.0, 0, 0.012, nw ? '#c9ced3' : '#a99f8c', nw ? '#c9ced3' : '#a99f8c', 1, 32);
  }
  gwBlob(Sh, 0.1, L - 0.1, W - 0.12, W - 0.1, 0.45, 0.16); gwBlob(Sh, 0.1, 0.12, 0.1, W - 0.1, 0.45, 0.16); gwBlob(Sh, L - 0.12, L - 0.1, 0.1, W - 0.1, 0.45, 0.16);
  gwBlob(Sh, dx0, dx1, dy0, dy1, 0.3, 0.3);
  const n = slots.length;
  return {M, S: Sh, obst, lights, spots, W, door: null, spawn: {x: L / 2, y: 1.3, yaw: Math.PI / 2, pitch: -0.05},
    msg: n ? (nw ? 'Welcome to County Motors. Every car here is new.' : 'Welcome to Beltway Auto Sales!') : 'Sold out. Come back in a few days.'};
}

// ---- Bill's Garage: drive in, walk round your car on the lift, and work on it with Bill (the career's Bill's Shop pages)
// The shop: 11 m wide (x), 9.5 m deep (y), block walls, a roll-up door in the front wall (y 0), your car nose in on a
// two-post lift in the middle, the bench and pegboard down the left wall, Bill standing by it, shelves and tires on the right
const S3_BILLS_L = 11, S3_BILLS_W = 9.5, S3_BILLS_H = 4.3;
function s3EnterBills() {
  endDrive();
  for (const id of ['overlay', 'title', 'garage', 'lessons', 'check', 'career']) $(id).hidden = true;
  SM3.confirm = null;
  if (!gwEnter(S3_BILLS_SPEC)) { s3Off(); showTitle(); }
}
function s3LeaveBills() { s3ShopClose(); s3LeaveDealer(); }
const S3_BILL_SAYS = ['"Pull it up on the lift and let\'s have a look."', '"Rust never sleeps, kid. Neither did I, at your age."', '"Change the oil. Then change it again."',
  '"Every part on that bench has a story. Most of them end badly."', '"You want fast, you pay. You want cheap, you wait. You want both, you learn to weld."',
  '"That noise? That\'s money leaving. Bring it here before it leaves for good."', '"Tires first. Power is nothing if it all goes up in smoke."'];
const S3_BILLS_SPEC = {
  kind: 'bills',
  help: '<b>WASD</b> walk · <b>click</b>, then the mouse to look · <b>E</b> work on the car / lessons with Bill · <b>Esc</b> back to your car',
  title: () => "BILL'S GARAGE",
  status: () => `Day ${CAREER.day}  ·  ${s3TimeText()}  ·  closes ${s3HourText(S3_HOURS.bills[1])}  ·  ${fmt$(CAREER.money)}`,
  layout() {
    const car = SM3.out && SM3.out.car;
    return car ? [{car, x: S3_BILLS_L / 2 + 0.6, y: 5.0, h: Math.PI / 2, lift: true}] : [];
  },
  build: s3BuildBills,
  lines(T) {
    if (T.spot) {
      if (T.spot.kind === 'door') return [['Roll-up door', '#e8e6e0', 18], ['E: back out to your car', '#9fd08a', 14]];
      if (T.spot.kind === 'bill') return [['Uncle Bill', '#e8e6e0', 18], ['E: lessons (he teaches you to do the work)', '#9fd08a', 14]];
    }
    if (!T.car) return [];
    const car = T.car.car;
    return [[carTitle(car), '#e0b72a', 18],
      [`Engine ${Math.round(car.engine)}%  ·  Oil ${Math.round(car.oil)}%  ·  Body ${Math.round(car.body)}%  ·  Rust ${Math.round(car.rust || 0)}%  ·  Tires ${Math.round(treadOf(car))}%  ·  Fuel ${Math.round(tankLeft(car) / tankFor(rosterOf(car).body) * 100)}%`, '#b8b4aa', 14],
      GW.work && GW.work.car === car ? ['Hold E: ' + GW.work.name, '#e0b72a', 14] : [`E: work on it in Bill's bay (${fmt$(S3_BAY_FEE)} a job, his tools)`, '#9fd08a', 14]];
  },
  use(T, key) {
    if (!T || key !== 'E') return;
    if (T.spot) {
      if (T.spot.kind === 'door') return s3LeaveBills();
      if (T.spot.kind === 'bill') { SM3.billI = ((SM3.billI ?? Math.floor(Math.random() * 7)) + 1) % S3_BILL_SAYS.length; SM3.billSay = S3_BILL_SAYS[SM3.billI]; return s3LessonsOpen(); }
      return;
    }
    if (T.car && GW.work && GW.work.car === T.car.car) return;   // (E is held to do the job)
    if (T.car) s3ShopOpen(T.car.car);
  },
  keyFirst: e => s3ShopKey(e),
  leave() { s3LeaveBills(); }
};
// The shop pages: the career's Bill's Shop for this one car, over the room. Changes show on the car on the lift when closed.
function s3ShopOpen(car) {
  CR_BILL_CAR = car.uid; GW.keys = {}; GW.work = null;   // (opening the bench puts down any job you were holding E for)
  if (document.pointerLockElement) document.exitPointerLock();
  SM3.shop = car; document.body.classList.add('s3shop');
  const lbl = document.querySelector('#career .cr-top .lbl'); if (lbl) lbl.textContent = s3Place() === 'bills' ? "Bill's Garage" : 'Your unit';
  $('career').hidden = false; renderCareer('bill'); $('crTitle').textContent = 'Workbench'; $('career').scrollTop = 0;
}
function s3ShopClose() {
  if (!SM3.shop) return;
  SM3.shop = null; document.body.classList.remove('s3shop'); $('career').hidden = true;
  const lbl = document.querySelector('#career .cr-top .lbl'); if (lbl) lbl.textContent = 'Career';
  careerSave();
  if (GW.on && (GW.spec === S3_BILLS_SPEC || GW.spec === S3_UNIT_SPEC)) { const sp = GW.spec, p = {x: GW.x, y: GW.y, yaw: GW.yaw, pitch: GW.pitch}; gwEnter(sp); Object.assign(GW, p); if (!GW.work) { GW.msg = sp === S3_BILLS_SPEC ? 'Bill wipes his hands on a rag.' : ''; GW.msgT = 3; } }   // (rebuilt: new paint, parts and ride height on the lift)
}
function s3ShopKey(e) {
  if (!SM3.shop) return false;
  if (e.type === 'keydown' && (e.code === 'Escape' || e.code === 'Backquote')) { e.preventDefault(); s3ShopClose(); }
  return true;   // (everything else goes to the page: the gear sliders and selects)
}
document.addEventListener('click', e => { if (e.target.closest('#s3ShopDone')) s3ShopClose(); });
function s3BuildBills(slots) {
  const M = gwMesh(), Sh = gwMesh(), L = S3_BILLS_L, W = S3_BILLS_W, H = S3_BILLS_H, obst = [], lights = [], spots = [];
  const solid = (x0, x1, y0, y1) => obst.push([x0, x1, y0, y1]);
  GW.L = L;
  const block = '#c9c3b6', steel = '#5b6066', cx = L / 2 + 0.6;
  gwQuad(M, [0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0], [0, 0, 1], gwRgb('#7f7b74'), 1);
  gwQuad(M, [0, 0, H], [0, W, H], [L, W, H], [L, 0, H], [0, 0, -1], gwRgb('#8e9296'), 13);
  // block walls (2: courses along x, 3: along y), a painted band at waist height
  gwQuad(M, [L, W, 0], [0, W, 0], [0, W, H], [L, W, H], [0, -1, 0], gwRgb(block), 2);
  gwQuad(M, [0, W, 0], [0, 0, 0], [0, 0, H], [0, W, H], [1, 0, 0], gwRgb(block), 3);
  gwQuad(M, [L, 0, 0], [L, W, 0], [L, W, H], [L, 0, H], [-1, 0, 0], gwRgb(block), 3);
  gwBox(M, 0.0, L, W - 0.02, W, 1.0, 1.15, '#8e2a22', 9); gwBox(M, L - 0.02, L, 0, W, 1.0, 1.15, '#8e2a22', 9);
  // the front: a wide roll-up door before the lift, a small window to its right
  const d0 = cx - 1.9, d1 = cx + 1.9, dh = 3.0;
  gwQuad(M, [0, 0, 0], [d0, 0, 0], [d0, 0, H], [0, 0, H], [0, 1, 0], gwRgb(block), 2);
  gwQuad(M, [d1, 0, 0], [L, 0, 0], [L, 0, H], [d1, 0, H], [0, 1, 0], gwRgb(block), 2);
  gwQuad(M, [d0, 0, dh], [d1, 0, dh], [d1, 0, H], [d0, 0, H], [0, 1, 0], gwRgb(block), 2);
  gwQuad(M, [d0, 0.05, 0.03], [d1, 0.05, 0.03], [d1, 0.05, dh], [d0, 0.05, dh], [0, 1, 0], gwRgb('#d9d6cc'), 7);
  gwQuad(M, [d0, 0.06, 0], [d1, 0.06, 0], [d1, 0.06, 0.03], [d0, 0.06, 0.03], [0, 1, 0], gwRgb(s3Glass('#fff4d6', '#3a3326')), 10);
  gwBox(M, d0 - 0.12, d0, 0, 0.14, 0, dh + 0.1, steel, 9); gwBox(M, d1, d1 + 0.12, 0, 0.14, 0, dh + 0.1, steel, 9);
  gwBox(M, d0 - 0.12, d1 + 0.12, 0, 0.45, dh + 0.05, dh + 0.45, '#8f9296', 9, 'y');
  gwQuad(M, [d1 + 1.2, 0.02, 1.2], [d1 + 2.6, 0.02, 1.2], [d1 + 2.6, 0.02, 2.2], [d1 + 1.2, 0.02, 2.2], [0, 1, 0], gwRgb(s3Glass('#dfe9f2', '#1a2130')), 10);
  gwBox(M, d1 + 1.15, d1 + 2.65, 0, 0.08, 1.15, 1.2, '#ddd', 9);
  lights.push([cx, 0.5, 0.4, s3Glass(0.45, 0.12), [1.0, 0.92, 0.75]], [d1 + 1.9, 0.6, 1.7, s3Glass(0.6, 0.05), [0.9, 0.95, 1.0]]);
  spots.push({x: cx, y: 0.3, z: 1.4, r: 3, ang: 0.6, kind: 'door'});
  // the lights: two long fixtures over the lift, a work light on a stand
  for (const fy of [3.4, 6.6]) { gwBox(M, cx - 1.6, cx + 1.6, fy - 0.15, fy + 0.15, H - 0.08, H, '#e9e8e2', 9); gwBox(M, cx - 1.55, cx + 1.55, fy - 0.1, fy + 0.1, H - 0.11, H - 0.08, '#ffffff', 6); lights.push([cx, fy, H - 0.4, 1.3, [1.0, 0.98, 0.93]]); }
  lights.push([2.2, 5, H - 0.5, 0.8, [1.0, 0.96, 0.88]]);
  gwBox(M, 2.2 - 1.2, 2.2 + 1.2, 4.85, 5.15, H - 0.08, H, '#e9e8e2', 9); gwBox(M, 2.2 - 1.15, 2.2 + 1.15, 4.9, 5.1, H - 0.11, H - 0.08, '#ffffff', 6);
  // the two-post lift, its posts either side of the car, the beam overhead
  for (const px of [cx - 1.75, cx + 1.75]) {
    gwBox(M, px - 0.22, px + 0.22, 4.7, 5.3, 0, 0.02, '#4c4f52', 9);
    gwBox(M, px - 0.16, px + 0.16, 4.82, 5.18, 0, 3.6, {side: '#c8201f', top: '#a51a19'}, 9);
    gwBox(M, px + (px < cx ? 0.16 : -0.2), px + (px < cx ? 0.2 : -0.16), 4.88, 5.12, 0.3, 3.3, '#9a9da1', 9);
    gwBox(M, px - 0.1, px + 0.1, 5.18, 5.38, 0.2, 0.7, '#202224', 9);
    solid(px - 0.22, px + 0.22, 4.7, 5.3);
    gwBox(M, px + (px < cx ? 0.02 : -0.1), px + (px < cx ? 0.1 : -0.02), 3.5, 4.85, 0.08, 0.14, '#d8b62a', 9);
    gwBox(M, px + (px < cx ? 0.02 : -0.1), px + (px < cx ? 0.1 : -0.02), 5.15, 6.5, 0.08, 0.14, '#d8b62a', 9);
  }
  gwBox(M, cx - 1.91, cx + 1.91, 4.82, 5.18, 3.6, 3.75, '#c8201f', 9);
  // the bench and pegboard down the left wall
  gwBox(M, 0.02, 0.78, 3.2, 8.4, 0.88, 0.94, {side: '#6e4a2c', top: '#a77a4e'}, 8, 'y');
  for (const ly of [3.25, 5.8, 8.3]) for (const lx of [0.06, 0.68]) gwBox(M, lx, lx + 0.05, ly - 0.025, ly + 0.025, 0, 0.88, steel, 9);
  gwBox(M, 0.05, 0.75, 3.25, 8.35, 0.15, 0.18, '#7a5434', 8);
  solid(0, 0.8, 3.2, 8.4);
  gwBox(M, 0.5, 0.72, 7.7, 7.95, 0.94, 1.02, '#25507a', 9); gwBox(M, 0.42, 0.62, 7.75, 7.9, 1.02, 1.14, '#25507a', 9);   // a vise
  gwBox(M, 0.12, 0.34, 3.6, 3.95, 0.94, 1.12, {side: '#2b2b2b', xp: '#3d3d3d'}, 9);   // the radio
  gwBox(M, 0.3, 0.55, 5.6, 6.0, 0.945, 1.1, {side: '#5b5f63', top: '#7a7f84'}, 9);   // a cylinder head on a rag
  gwCyl(M, 'z', 0.4, 4.6, 0, 0.06, 0.94, 1.1, '#e8e4da', '#5a3a1a', 9, 10);   // Bill's coffee
  gwBox(M, 0.0, 0.03, 3.3, 8.3, 1.15, 2.4, {side: '#b08a5a', xp: '#b9925f'}, {side: 8, xp: 5}, 'x');
  const tool = (y, z0, len, w, c) => gwBox(M, 0.03, 0.06, y - w / 2, y + w / 2, z0 - len, z0, c, 9);
  for (let i = 0; i < 10; i++) tool(3.6 + i * 0.1, 2.1, 0.14 + i * 0.025, 0.025, '#b9bcbf');
  for (let i = 0; i < 6; i++) { tool(4.8 + i * 0.16, 2.15, 0.22, 0.03, '#d22b2b'); tool(4.8 + i * 0.16, 1.91, 0.06, 0.05, '#e7e4dc'); }
  tool(6.0, 2.25, 0.32, 0.05, '#6a4a2a'); tool(6.3, 2.25, 0.3, 0.04, '#2b2b2b'); tool(6.55, 2.2, 0.26, 0.05, '#2b6fd2');
  gwBox(M, 0.03, 0.08, 7.4, 7.9, 1.45, 1.9, '#c4c4bc', 9); gwBox(M, 0.08, 0.081, 7.45, 7.85, 1.65, 1.85, '#b8312a', 0);   // a calendar
  gwBox(M, 0.03, 0.09, 8.6, 9.3, 1.6, 2.5, '#2a2a2a', 9); gwBox(M, 0.09, 0.1, 8.65, 9.25, 1.65, 2.45, '#e0b72a', 0);   // the 1978 hillclimb photo
  // the red tool chest and Bill's stool
  gwBox(M, 0.05, 0.75, 1.6, 2.8, 0.1, 1.05, {side: '#b31b1b', xp: '#c42222', top: '#2a2a2a'}, 9, 'y');
  gwBox(M, 0.05, 0.7, 1.65, 2.75, 1.05, 1.55, {side: '#b31b1b', xp: '#c42222', top: '#9a1616'}, 9, 'y');
  for (const dz of [0.25, 0.45, 0.62, 0.77, 0.9, 1.15, 1.3, 1.43]) gwBox(M, dz > 1 ? 0.7 : 0.75, (dz > 1 ? 0.7 : 0.75) + 0.02, 1.75, 2.65, dz, dz + 0.02, '#d8dadc', 9);
  solid(0.05, 0.75, 1.6, 2.8);
  gwCyl(M, 'z', 1.35, 7.0, 0, 0.18, 0.6, 0.65, '#2a2a2a', '#3a3a3a', 9, 12); gwCyl(M, 'z', 1.35, 7.0, 0, 0.03, 0, 0.6, steel, steel, 9, 8);
  // Bill: boots, overalls, a gray work shirt, his red B cap, a gray mustache, a rag in his back pocket; by the bench, facing the lift
  const bx = 1.55, by = 5.6, skin = '#d9a88a', ov = '#2f4a6e';
  gwBox(M, bx - 0.14, bx + 0.12, by - 0.2, by - 0.04, 0, 0.1, '#3a2a1e', 9); gwBox(M, bx - 0.14, bx + 0.12, by + 0.04, by + 0.2, 0, 0.1, '#3a2a1e', 9);
  gwBox(M, bx - 0.1, bx + 0.08, by - 0.19, by - 0.03, 0.1, 0.88, ov, 8); gwBox(M, bx - 0.1, bx + 0.08, by + 0.03, by + 0.19, 0.1, 0.88, ov, 8);
  gwBox(M, bx - 0.13, bx + 0.12, by - 0.22, by + 0.22, 0.86, 1.45, '#7d8288', 8);   // the shirt
  gwBox(M, bx + 0.12, bx + 0.135, by - 0.17, by + 0.17, 0.86, 1.3, ov, 8);   // the bib
  gwBox(M, bx + 0.135, bx + 0.14, by - 0.12, by - 0.02, 1.15, 1.22, '#f2f2ee', 0);   // his name patch
  gwBox(M, bx - 0.15, bx + 0.12, by - 0.23, by + 0.23, 0.86, 1.02, ov, 8);
  gwBox(M, bx - 0.17, bx - 0.13, by + 0.05, by + 0.17, 0.75, 0.95, '#c43a2a', 0);   // the rag
  for (const s of [-1, 1]) { gwBox(M, bx - 0.06, bx + 0.08, by + s * 0.22 - 0.06, by + s * 0.22 + 0.06, 0.92, 1.42, '#7d8288', 8); gwBox(M, bx - 0.04, bx + 0.07, by + s * 0.22 - 0.05, by + s * 0.22 + 0.05, 0.82, 0.92, skin, 0); }
  gwBox(M, bx - 0.05, bx + 0.05, by - 0.05, by + 0.05, 1.45, 1.52, skin, 0);
  gwBox(M, bx - 0.11, bx + 0.11, by - 0.1, by + 0.1, 1.52, 1.76, skin, 0);   // the head
  gwBox(M, bx + 0.11, bx + 0.125, by - 0.07, by + 0.07, 1.57, 1.6, '#c9c6c0', 0);   // the mustache
  gwBox(M, bx + 0.11, bx + 0.115, by - 0.06, by - 0.03, 1.66, 1.68, '#222', 0); gwBox(M, bx + 0.11, bx + 0.115, by + 0.03, by + 0.06, 1.66, 1.68, '#222', 0);
  gwBox(M, bx - 0.12, bx + 0.12, by - 0.115, by + 0.115, 1.74, 1.84, '#c4161c', 9); gwBox(M, bx + 0.08, bx + 0.26, by - 0.1, by + 0.1, 1.74, 1.76, '#a31216', 9);   // the cap
  gwBox(M, bx + 0.12, bx + 0.125, by - 0.04, by + 0.04, 1.77, 1.82, '#f2f2ee', 0);   // its B, as a white patch
  solid(bx - 0.25, bx + 0.25, by - 0.3, by + 0.3);
  spots.push({x: bx, y: by, z: 1.4, r: 3.6, ang: 0.4, kind: 'bill'});
  // shelves and tires along the right wall, an air compressor in the back corner, a drain pan under the lift
  const sx0 = L - 0.6;
  for (const sy of [2.0, 5.5]) for (const xx of [sx0, L - 0.08]) gwBox(M, xx, xx + 0.04, sy, sy + 0.05, 0, 2.2, '#3a5a8a', 9);
  for (const sz of [0.15, 0.8, 1.45, 2.1]) {
    gwBox(M, sx0, L - 0.04, 2.0, 5.55, sz, sz + 0.03, '#8a8c8e', 9);
    for (let y = 2.1, i = 0; y < 5.2; y += 0.6, i++) {
      if (i % 3 === 1) for (let j = 0; j < 3; j++) gwBox(M, sx0 + 0.15, sx0 + 0.27, y + j * 0.13, y + j * 0.13 + 0.1, sz + 0.03, sz + 0.3, ['#e3b51f', '#1d4f9c', '#c62b23'][j], 9);
      else gwBox(M, sx0 + 0.05, L - 0.1, y, y + 0.45, sz + 0.03, sz + 0.2 + (i % 2) * 0.15, i % 2 ? '#a8865a' : '#9a7a4e', 8);
    }
  }
  solid(sx0, L, 2.0, 5.55);
  for (const [ty, n] of [[6.6, 4], [7.5, 3]]) for (let i = 0; i < n; i++) gwCyl(M, 'z', L - 0.5, ty, 0, 0.34, 0.02 + i * 0.22, 0.22 + i * 0.22, '#1d1c1b', '#2a2928', 11, 18);
  solid(L - 0.9, L, 6.2, 7.9);
  gwCyl(M, 'z', L - 0.5, W - 0.5, 0, 0.3, 0.1, 1.5, '#b21e1e', '#a01a1a', 9, 18); solid(L - 0.85, L, W - 0.85, W);
  gwCyl(M, 'z', cx, 5, 0, 0.35, 0, 0.06, '#1a1a1a', '#111', 9, 16);
  gwQuad(M, [cx - 2.4, 1.2, 0.003], [cx + 2.4, 1.2, 0.003], [cx + 2.4, 1.3, 0.003], [cx - 2.4, 1.3, 0.003], [0, 0, 1], gwRgb('#e0b72a'), 1);
  return {M, S: Sh, obst, lights, spots, W, door: null, spawn: {x: cx - 2.6, y: 1.6, yaw: Math.PI * 0.35, pitch: -0.08},
    msg: slots.length ? 'Bill looks up from the bench. "What have you brought me?"' : 'Bill\'s Garage.'};
}

// ---- Races: listed on the computer (RaceDay), entered at the Fairground's sign-in tent, where they start at once.
// So far only three-wheeler races. Ride there, stop at the sign-in tent by the start line and press T: the race runs on
// the fairground's dirt course (its own map, EVT -2), and afterwards you are back on the course in the world.
const s3Trike = body => !!(CARS[body] && CARS[body].shape && CARS[body].shape.trike && !CARS[body].shape.bike);   // (not the CR250R: three wheels)
const S3_SERIES = {id: 's3trike', name: 'Fairground Racing', rule: 'Three-wheelers only', skill: 0.7, pool: r => s3Trike(r.body), events: []};
const S3_RACES = [
  {id: 's3t1', name: 'Fairground Sprint', laps: 2, fee: 40, prize: 250, skill: 0.66, blurb: 'Two laps of the fairground dirt course. A gentle field: a good first race.'},
  {id: 's3t2', name: 'Saturday Trike Heat', laps: 3, fee: 80, prize: 500, skill: 0.73, need: 's3t1', blurb: 'Three laps against riders who know the course. Opens after a podium in the Sprint.'},
  {id: 's3t3', name: 'Three-Wheeler Cup', laps: 5, fee: 150, prize: 1100, skill: 0.8, need: 's3t2', blurb: 'Five laps, the quickest locals. Opens after a podium in the Heat.'},
].map(e => Object.assign(e, {map: 'dirt', s3: true, series: Object.assign({}, S3_SERIES, {skill: e.skill, name: e.name})}));
const s3RaceById = id => S3_RACES.find(e => e.id === id);
const s3RaceRec = id => (CAREER.events || {})[id] || null;
const s3RaceOpen = e => !e.need || ((r => r && r.best && r.best <= 3)(s3RaceRec(e.need)));
const s3Signed = () => null;   // (sign-ups are gone: entries are bought at the tent; kept so older callers stay quiet)
// The sign-in tent: beside the dirt course, 25 m before its start line (where the race's grid is)
function s3Fair() {
  if (!WORLD) return null;
  if (WORLD.fair) return WORLD.fair;
  const R = WORLD.regions.find(q => q.kind === 'dirt');
  if (!R) return null;
  return (WORLD.fair = withRegion(R, () => {
    const a = roadside(ROUTE_LEN - 25, 0), b = roadside(ROUTE_LEN - 55, 1.6);
    const hx = a.dx, hy = a.dy, rw = CFG.RW;
    return {x: a.x + R.ox, y: a.y + R.oy, hx, hy, rw, cp: {x: a.x + R.ox, y: a.y + R.oy, hx, hy},
      spawn: {x: b.x + R.ox, y: b.y + R.oy, h: Math.atan2(b.dy, b.dx)}};
  }));
}
const s3AtFair = () => { const F = s3Fair(); return F && Math.hypot(S.x - F.x, S.y - F.y) < 9 ? F : null; };
// The tent: a white canopy on four poles, a table, a red and yellow banner, and flags on the start line
function s3DrawFair(F) {
  const cp = F.cp, box = (u0, u1, v0, v1, z0, z1, side, top) => drawBox(cp, u0, u1, v0, v1, z0, z1, side, top || side, side);
  const v = F.rw + 2.5;
  for (const [u, w] of [[-2, v], [2, v], [-2, v + 3.5], [2, v + 3.5]]) box(u - 0.04, u + 0.04, w - 0.04, w + 0.04, 0, 2.4, '#c9ccd0');
  box(-2.2, 2.2, v - 0.2, v + 3.7, 2.4, 2.55, '#f2f2ee', '#f6f6f2');
  box(-2.2, 2.2, v - 0.22, v - 0.18, 1.95, 2.4, '#c6262e');
  box(-1.2, 1.2, v + 1.2, v + 1.9, 0.72, 0.78, '#8a5a32'); box(-1.1, 1.1, v + 1.25, v + 1.85, 0, 0.72, '#6a4428');
  box(-3, -0.4, v - 0.3, v - 0.25, 0.5, 1.3, '#e8c21e'); box(-2.8, -0.6, v - 0.32, v - 0.26, 0.75, 1.05, '#c6262e');   // the REGISTRATION board (in colors)
  for (const s of [-1, 1]) { const w = s * (F.rw + 0.8); box(24.9, 25.1, w - 0.1, w + 0.1, 0, 3.2, '#9aa0a6'); box(25.1, 25.15, w - 0.6, w + 0.6, 2.4, 3.2, s > 0 ? '#111' : '#f2f2ee'); }
}
function s3FairItems(items, dist, glS) { const F = s3Fair(); if (!F || glS) return; const d = dist(F.x, F.y); if (d < 420) items.push({d: d + 6, fn: () => s3DrawFair(F)}); }
function s3FairBake(B) { const F = s3Fair(); if (F) { B.obj(F.x, F.y, 399); s3DrawFair(F); } }
// RaceDay: the computer's race listings (only to find them: you enter at the Fairground's tent)
function s3RacesPage() {
  const trikes = CAREER.cars.filter(c => s3Trike(rosterOf(c).body));
  return `<p class="pc-tip">Races at the <b>Fairground</b>, by the river just north of the Beltway (the checkered flag on the map). Ride there, stop at the sign-in tent by the start line, pay the entry and you are on the grid. Three-wheelers only for now${trikes.length ? '' : ': <b style="color:#e2552f">you have no three-wheeler</b>'}.</p><div class="cr-list">` +
    S3_RACES.map(e => {
      const rec = s3RaceRec(e.id), open = s3RaceOpen(e), need = e.need && s3RaceById(e.need);
      return `<div class="cr-card"><h3>${rec && rec.best ? medalIcon(rec.best) : ''}${e.name}</h3>
        <div class="sub">Fairground dirt course · ${e.laps} laps · ${e.series.rule}</div>
        <div class="note">${e.blurb}</div>
        <div class="sub">Prize ${fmt$(e.prize)} for the win, ${fmt$(Math.round(e.prize * 0.5))} for second, ${fmt$(Math.round(e.prize * 0.3))} for third.${rec ? ` Best: ${ordinal(rec.best)} (${rec.runs} ${rec.runs === 1 ? 'race' : 'races'}).` : ''}</div>
        <div class="cr-row"><span class="cr-price">Entry ${fmt$(e.fee)} at the tent</span><span class="sub">${open ? 'Open' : `Locked: a podium in the ${need.name} first`}</span></div></div>`;
    }).join('') + '</div>';
}
// T at the tent: the entry board. Pay for a race and it starts at once (on its own map)
function s3TryRace() {
  if (SP) { log('Deliver the pizzas first.'); return; }
  if (Math.abs(S.v) > 1.5) { log('Stop at the tent first.'); return; }
  { const shut = s3Closed('fair'); if (shut) { log(shut); return; } }
  const trike = s3Trike(CFG.body);
  const cards = S3_RACES.map(e => {
    const rec = s3RaceRec(e.id), open = s3RaceOpen(e), need = e.need && s3RaceById(e.need), ok = open && trike && CAREER.money >= e.fee;
    const why = !open ? `Locked: a podium in the ${need.name} first` : !trike ? 'Three-wheelers only' : CAREER.money < e.fee ? 'Not enough money' : '';
    return `<div class="cr-card" style="margin:6px 0;text-align:left"><h3>${rec && rec.best ? medalIcon(rec.best) : ''}${e.name}</h3>
      <div class="sub">${e.laps} laps · prize ${fmt$(e.prize)} / ${fmt$(Math.round(e.prize * 0.5))} / ${fmt$(Math.round(e.prize * 0.3))}${rec ? ` · best ${ordinal(rec.best)}` : ''}</div>
      <div class="cr-row"><span class="cr-price">Entry ${fmt$(e.fee)}</span><button class="cr-btn" data-s3race="${e.id}"${ok ? '' : ' disabled'}>${why || 'Pay and race'}</button></div></div>`;
  }).join('');
  $('overlay').querySelector('.lbl').textContent = 'Fairground Racing';
  showOverlay('Sign-in tent', `<p>${trike ? 'Pick a race. You pay the entry here and line up on the grid straight away.' : `Today's races are for three-wheelers only. Bring one and come back.`} You have ${fmt$(CAREER.money)}.</p>${cards}`,
    'Not now', () => { $('overlay').hidden = true; });
}
$('ovB').addEventListener('click', ev => {
  const b = ev.target.closest('[data-s3race]');
  if (!b || b.disabled || !SM3.on) return;
  const e = s3RaceById(b.dataset.s3race);
  if (!e || !s3RaceOpen(e) || CAREER.money < e.fee || !s3Trike(CFG.body)) return;
  CAREER.money -= e.fee; careerSave();
  $('overlay').hidden = true;
  const car = CAREER_CAR;
  SM3.race = e; e.tod = s3TodKey(); EVT = -2; TT_MAP = 'dirt';   // (raced at the clock's time of day)
  chooseCar(rosterOf(car).body);
});
// The results, the prize, and back out onto the course in the world
function s3FinishRace() {
  S.nos = false; S.finished = true; RX.done = RX.t + RX.jump + (RX.pen || 0); bigMsg('');
  const ev = RX.ev, target = RX.target;
  const rows = RX.ais.map(ai => ({name: `${ai.name} (${ai.r.name})`, t: ai.fin !== null ? ai.fin : RX.t + (target - ai.u) / Math.max(ai.v, 8), me: false}))
    .concat([{name: 'You (' + carTitle(CAREER_CAR) + ')', t: RX.done, me: true}]).sort((a, b) => a.t - b.t);
  const pos = rows.findIndex(r => r.me) + 1;
  CAREER.events = CAREER.events || {};
  const rec = CAREER.events[ev.id] || (CAREER.events[ev.id] = {best: null, wins: 0, runs: 0});
  rec.runs++; if (pos === 1) rec.wins++; if (rec.best === null || pos < rec.best) rec.best = pos;
  const prize = Math.round([1, 0.5, 0.3][pos - 1] * ev.prize || 0);
  CAREER.money += prize; CAREER.signup = null;
  const fuelP = fuelBill(); careerSave();
  const next = S3_RACES.find(e => e.need === ev.id), opened = next && pos <= 3 && rec.best === pos && s3RaceOpen(next);
  const table = rows.map((r, k) => `<tr${r.me ? ' style="color:var(--accent)"' : ''}><td>${ordinal(k + 1)}</td><td>${r.name}</td><td style="text-align:right">${k === 0 ? fmtClock(r.t) : '+' + (r.t - rows[0].t).toFixed(1) + ' s'}</td></tr>`).join('');
  $('overlay').querySelector('.lbl').textContent = 'Fairground Racing';
  showOverlay(pos === 1 ? `${ev.name}: you win!` : `${ev.name}: ${ordinal(pos)}`,
    `<table class="cr-table" style="margin-bottom:10px">${table}</table>
     <p>${prize ? `Prize money: <b>${fmt$(prize)}</b>.` : 'No prize money this time.'}${RX.jump ? ' Includes 3 seconds for the jump start.' : ''}${RX.pen ? ` Includes ${RX.pen.toFixed(1)} s off the course.` : ''}</p>
     ${opened ? `<p style="color:var(--ok)"><b>${next.name}</b> is open now: enter it at the tent.</p>` : ''}${fuelP}`,
    'Ride back out', () => s3AfterRace());
}
function s3AfterRace() { const car = CAREER_CAR; SM3.race = null; s3Drive(car, 'fair'); }
// Quitting the race (Backspace or Esc): retired, the sign-up spent
function s3RaceQuit(dest) {
  CAREER.signup = null; careerSave();
  if (dest === 'title') { EVT = null; SM3.race = null; return; }
  s3AfterRace(); log('You retired. The entry fee is spent.', 'bad');
}

// ---- Keys while driving in the story: T (the 'enter' action) in a yellow box
addEventListener('keydown', e => {
  if (!SM3.on || GW.on || e.repeat) return;
  if (!$('overlay').hidden || PAUSED) return;
  if (keyMap(e.code) === 'KeyT' && CAREER_CAR && !S.finished && EVT === null) { if (s3AtFair() && Math.abs(S.v) < 3) s3TryRace(); else if (s3AtGinos() && Math.abs(S.v) < 3) s3GinoBoard(s3AtGinos()); else if (!s3TryEnter()) wkStart(); }   // (anywhere else: get out and walk, 409-walk.js)
});
$('modeStory').addEventListener('click', () => s3Start());

// ---- The clock (2026-12-20): the story's day runs from 7 am, a game minute every real second (24 minutes a day), and
// the world's light follows it (todFromHour in 100: dawn, day, dusk and night fading into each other). It stops while a
// page or menu covers the game. Places keep hours; the storage unit never closes. Past midnight it is still the same
// day until you sleep on the cot (up at 7 am); stay up until 6 am and the day turns over without you.
const S3_WAKE = 7 * 60;            // minutes after midnight a story day starts
const S3_MIN_PER_SEC = 1;          // game minutes a real second
const S3_HOURS = {used: [8, 20], new: [8, 20], bills: [7, 19], fair: [9, 21]};   // opening hours
const s3Clock = () => CAREER && CAREER.clock >= 0 ? CAREER.clock : S3_WAKE;
const s3Hour = () => (s3Clock() / 60) % 24;
const s3HourText = h => `${(h + 11) % 12 + 1} ${h % 24 < 12 ? 'am' : 'pm'}`;
function s3TimeText(m = s3Clock()) {
  const h = Math.floor(m / 60) % 24, mm = Math.floor(m % 60);
  return `${(h + 11) % 12 + 1}:${mm < 10 ? '0' : ''}${mm} ${h < 12 ? 'am' : 'pm'}`;
}
// Dark enough for the room windows to go black and lamps to show (the rooms are built when you walk in)
const s3Night = () => { const h = s3Hour(); return h < 6 || h >= 19.25; };
const s3Glass = (day, night) => SM3.on && s3Night() ? night : day;
// Why a place won't let you in now (null: open)
function s3Closed(id) {
  const o = S3_HOURS[id]; if (!o) return null;
  const m = s3Clock(); if (m >= o[0] * 60 && m < o[1] * 60) return null;
  const hrs = `${s3HourText(o[0])} to ${s3HourText(o[1])}`;
  if (id === 'bills') return `Bill's gone home for the night. The garage opens at ${s3HourText(o[0])}.`;
  if (id === 'fair') return `The sign-in tent is shut. Races run from ${hrs}.`;
  const P = S3_PLACES.find(q => q.id === id);
  return `${P ? P.name : 'It'} is closed. Open ${hrs}.`;
}
// The time of day the clock gives, onto the drive's state (S.todMix for the mixes, S.tod for whichever leads)
function s3TodApply() {
  const M = todFromHour(s3Hour());
  S.todMix = M; S.tod = M.w < 0.5 ? M.k1 : M.k2;
}
const s3TodKey = () => { const M = todFromHour(s3Hour()); return M.w < 0.5 ? M.k1 : M.k2; };
// Each frame (from frameBody): the clock moves on while you are out in the world, in a race or walking round a room
function s3ClockTick(dt) {
  if (!SM3.on || !CAREER) return;
  const covered = PAUSED || !$('overlay').hidden || !$('career').hidden || SM3.pc || !$('intro').hidden;
  const busy = GW.on || WK.on || (S && !S.finished);
  if (!covered && busy && dt > 0) {
    const m0 = s3Clock(), m1 = m0 + dt * S3_MIN_PER_SEC;
    CAREER.clock = m1;
    if (Math.floor(m1 / 60) !== Math.floor(m0 / 60)) careerSave();   // (kept every game hour)
    // a place closing while you are in it: told, not thrown out
    const at = GW.on && SM3.out && S3_HOURS[SM3.out.at];
    if (at && m0 < at[1] * 60 && m1 >= at[1] * 60) { GW.msg = SM3.out.at === 'bills' ? 'Bill: "I\'m locking up after this one, kid."' : '"We\'re closing up. Take your time, but we\'re done for the day."'; GW.msgT = 5; }
    if (m1 >= 1440 + 6 * 60) {   // up all night: the day turns over anyway
      const notes = s3EndDay(); CAREER.clock -= 1440; careerSave();
      const t = `You stayed up all night. Day ${CAREER.day}. ` + notes.join(' ');
      if (GW.on) { GW.msg = t; GW.msgT = 7; } else log(t);
    }
  }
  if (!S || GW.on) return;
  s3TodApply();
  // nightfall with the lamps off: a reminder, once an evening
  if (!WK.on && !S.finished && EVT === null && isDusk() && !S.lightsOn && !CFG.horse) {
    if (!SM3.duskTold) { SM3.duskTold = true; log("It's getting dark. {k:lights} turns on your headlights."); }
  } else if (!isDusk()) SM3.duskTold = false;
}
