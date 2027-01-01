/* ---------- Car wheelies and wheelie bars ---------- */
// The user (2026-12-31): "make wheelie code look at aero, and make wheelie code more realistic". A rear-drive car's front
// wheels leave the ground when nothing is left pressing them down, and not before. About the rear tires' contact patch:
//   lifting    mass x the tires' pull x the height of the weight (S.ax counts only the tires, so a hill or the wind is in it)
//   holding    mass x gravity x how far the weight sits ahead of the rear axle, and any front downforce x the wheelbase
// A rear wing hangs behind the axle, so it levers the nose up: cosmTotals (405) already takes that off CFG.dfF. So a C3 has to
// pull about 2.4 g, which only warm drag slicks and a great deal of power and gearing can do; rear-heavy and tall cars need
// less. Once up, the same balance swings the car about its rear wheels: the weight rises and moves back, so it takes less to
// keep the nose there than it took to lift it, and as the pull fades with speed, or you lift, it comes down.
// Something always stops it going over: the wheelie bar's casters or, with no bar, the tail on the road. Either one then
// carries part of the weight (S.whN, in N), which comes off the rear tires, so they lose some drive.
// All-wheel drive stays down: as the front unloads, the front tires stop pulling.
const LIFT_SQUAT = 0.025;   // m the weight rises on stock springs as the nose comes up, by the time the front is light (less on stiff ones)
const CAR_TAILS = new Map();
// The tail: the angle at which the body's lowest rear corner meets the road, how far behind the axle that is, and its height
function carTail(id, dz = 0) {
  const key = id + ':' + dz.toFixed(3);
  let T = CAR_TAILS.get(key);
  if (!T) {
    const sh = CARS[id].shape || CARS[id].sideShape, uR = axleSpan(sh)[0];
    T = {ang: 0.45, L: 1, z: 0.4, u: uR - 1};
    for (const p of (sh && sh.parts) || []) {
      const d = uR - p[1], z = p[5] + dz;
      if (p[0] === 'wc' || d < 0.45 || z < 0.02) continue;   // (wheels, and what hangs right by the axle)
      const a = Math.atan2(z, d);
      if (a < T.ang) T = {ang: a, L: d, z, u: p[1]};
    }
    T.ang = Math.max(0.1, T.ang);
    CAR_TAILS.set(key, T);
  }
  return T;
}
// A bar for a car (PART_TIERS.wheelie, 410): any rear-drive car that can take bolt-on parts. Its casters sit out past the tail,
// at the height that puts them on the road at the stage's angle. A car whose own tail would touch sooner has every stage set lower
const barFits = id => !!(CARS[id] && CARS[id].drive === 'rear' && cosmCapable(id));
const barTier = (id, m) => { const n = tierOf(m && m.wheelie); return n > 0 && n < PART_TIERS.wheelie.tiers.length && barFits(id) ? n : 0; };
function barGeom(id, n, dz = 0) {
  const t = PART_TIERS.wheelie.tiers[n], T = carTail(id, dz), G = cosmGeom(id), rb = 0.05, L = G.uR - G.uMin + t.out, ang = t.ang * Math.min(1, T.ang * 0.8 / PART_TIERS.wheelie.tiers[1].ang);
  return {ang, L, rb, u: G.uR - L, z: (rb + L * Math.sin(ang)) / Math.cos(ang)};
}
// The cards, with this car's own angles
const barTiers = id => (barTiers.M || (barTiers.M = {}))[id] || (barTiers.M[id] = Object.assign({}, PART_TIERS.wheelie, {tiers: PART_TIERS.wheelie.tiers.map((t, n) => n ? Object.assign({}, t, {stat: `Stops wheelies at ${Math.round(barGeom(id, n).ang * 180 / Math.PI)} degrees`}) : t)}));
// Its boxes, in the car's own frame (the drawing code lifts them by dz with the body): two tubes from the axle, under the
// tail and out to a cross tube with a caster at each end; the longer bars have a brace up to the body as well
function barParts(id, n, dz) {
  const B = barGeom(id, n, dz), G = cosmGeom(id), P = [], zE = B.z - dz, v0 = Math.min(0.34, G.track - G.tw - 0.12), v1 = 0.2;
  const low = CARS[id].shape.parts.filter(p => p[0] !== 'wc' && p[1] < G.uMin + 0.35).reduce((z, p) => Math.min(z, p[5]), 0.6);
  const uT = G.uMin + 0.04, zT = Math.max(0.09 - dz, low - 0.03), zA = Math.max(zT, G.r * 0.75);
  const tube = (ua, za, va, ub, zb, vb, k, e) => {   // (a slanting tube as a run of short boxes)
    const N = Math.max(3, Math.ceil(Math.max(Math.abs(ua - ub), Math.abs(za - zb)) / 0.07));
    for (let i = 0; i < N; i++) {
      const f0 = i / N, f1 = (i + 1) / N, u0 = ua + (ub - ua) * f0, u1 = ua + (ub - ua) * f1, z0 = za + (zb - za) * f0, z1 = za + (zb - za) * f1, v = va + (vb - va) * (f0 + f1) / 2;
      for (const s of [-1, 1]) P.push([k, Math.min(u0, u1) - 0.006, Math.max(u0, u1) + 0.006, s * v - e, s * v + e, Math.min(z0, z1) - e, Math.max(z0, z1) + e]);
    }
  };
  const vT = v0 + (v1 - v0) * 0.6;
  tube(G.uR - 0.12, zA, v0, uT, zT, vT, 'c', 0.016);
  tube(uT, zT, vT, B.u, zE, v1, 'c', 0.016);
  if (n > 1) {   // the brace, from the tail panel down to the casters, and a tie between the two sides
    const zB = zT + 0.26, um = (uT + B.u) / 2;
    tube(G.uMin + 0.03, zB, vT, B.u + 0.05, zE + 0.02, v1, 'c', 0.012);
    P.push(['c', um - 0.012, um + 0.012, -(vT + v1) / 2, (vT + v1) / 2, (zT + zE) / 2 - 0.012, (zT + zE) / 2 + 0.012]);
  }
  P.push(['c', B.u - 0.016, B.u + 0.016, -v1 - 0.02, v1 + 0.02, zE - 0.016, zE + 0.016]);
  for (const s of [-1, 1]) P.push(['k', B.u - B.rb, B.u + B.rb, s * (v1 + 0.04) - 0.02, s * (v1 + 0.04) + 0.02, zE - B.rb, zE + B.rb]);
  return P;
}
// One step. S.wh: how far the nose is up (radians), S.whV: how fast it is rising, S.whN: the weight on the bar or the tail
function carLiftStep(dt) {
  if (CFG.trikeTips || CFG.horse || !S.sb) { S.whTop = 0; return; }
  if (CFG.drive !== 'rear' || S.trailerKg) { S.whN = 0; return; }   // (a trailer's tongue and its drag are not in the sums, and it holds the tail anyway)
  const m = CFG.mass, b = CFG.b, h0 = CFG.cgH ?? 0.8, r = CFG.r, W = S.wh || 0, was = S.whN || 0;
  let rest = 0;
  if (S.aloft) {   // off a crest: nothing to push against, so it just settles
    if (W) { S.whV = (S.whV || 0) - (6 * W + 4 * (S.whV || 0)) * dt; S.wh = Math.max(0, W + S.whV * dt); }
  } else {
    const h = h0 + LIFT_SQUAT * (CFG.suspPitch || 1) * clamp(S.ax * h0 / (9.81 * b), 0, 1), ca = Math.cos(W), sa = Math.sin(W);
    const z = r + (h - r) * ca + b * sa, x = b * ca - (h - r) * sa;   // (the weight's height, and how far ahead of the axle it is)
    const M = m * (S.ax * z - 9.81 * x) - (CFG.dfF || 0) * S.v * S.v * CFG.wb * ca;
    if (!W && M <= 0) { S.whV = 0; if (was) S.whN = was * Math.max(0, 1 - dt / 0.05); return; }
    S.whV = (S.whV || 0) + (M / (CFG.Iz + m * (b * b + h * h)) - 0.4 * (S.whV || 0)) * dt;   // (Iz: a car resists pitching about as much as it does turning)
    S.wh = W + S.whV * dt;
    const bar = CFG.barAng || 0, T = bar ? null : carTail(CFG.body, CFG.rideDz || 0), stop = bar || T.ang;
    S.whTop = stop;   // (the squat under power, S.pitch, goes as the nose comes up to this, or the bar would be drawn sunk in the road)
    if (S.wh >= stop) {
      if (S.whV > 0.2) { sfx('clunk'); if (!S.whBarTold) { S.whBarTold = true; log(bar ? 'The wheelie bar catches it.' : 'The tail is dragging! A wheelie bar would hold it off the road.', bar ? 'ok' : 'warn'); } }
      S.wh = stop; if (S.whV > 0) S.whV *= -0.15;
      rest = Math.max(0, M) / (bar ? CFG.barL : T.L);
    }
  }
  S.whN = was + (rest - was) * Math.min(1, dt / 0.05);   // (eased: the less the tires pull, the less rests on it)
  if (S.wh <= 0) {
    if (S.whV < -0.4 && !S.aloft) { sfx('clunk'); S.sb.pv = (S.sb.pv || 0) + S.whV * 0.25; }   // the front wheels come down
    S.wh = 0; S.whV = 0;
  }
  if (S.wh > 0.03 && !S.whTold) { S.whTold = true; log('Front wheels up! They cannot steer or brake until they are down.', 'ok'); }
  S.sb.wh = S.wh;
}
