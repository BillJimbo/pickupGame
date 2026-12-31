/* ---------- how the rivals put their power down ---------- */
// A rival pulls as hard as the same car does for you: its own torque curve through its own gears, converter and tires, read
// off the dyno's model of the driveline (406, which physics() agrees with). It loses time to gear changes and waits for
// its turbo too. (Rivals used to make 64% of peak power at every speed: too slow in anything quick, seconds too fast on
// small bikes, and blind to any change in the driveline.)
const RIVAL_DV = 0.25, RIVAL_PULL = new Map();
// Per car, worked out once: the hardest pull at each speed (N, with its gear and revs), and the launch the tires allow
function rivalPull(body) {
  let q = RIVAL_PULL.get(body);
  if (q) return q;
  const D = dynoData(body, {}, null).s, A = D.aero, C = CARS[body], K = A.gripK, h = (C.cgH ?? 0.8) / A.wb, g = 9.81;
  // (weight moves back as it pulls away: more grip for driven rear wheels, less for front ones)
  const grip = A.drv === 'awd' ? K * g : A.drv === 'front' ? K * g * A.b / A.wb / (1 + K * h) : K * g * A.a / A.wb / Math.max(0.3, 1 - K * h);
  // (a small Honda's centrifugal clutch slips until about 3,600 rpm, passing half as much at 3,000)
  const pull = C.autoClutch ? D.pull.map(e => Object.assign({}, e, {F: e.F * clamp((e.rpm - 2400) / 1200, 0.5, 1)})) : D.pull;
  // (a bike's engine has to spin itself up too: seen through low gears its flywheel weighs as much as the rider on a small
  // Honda. Half of physics' engJ, which is what times them like a good run by you: the clutch gives some of it back at each
  // change. Cars and dirt bikes are left out: they already match)
  const spin = isBike(body) && !C.dirtBike ? D.pull.map(e => e.g ? A.mT + (C.peakTq || 150) * 0.0005 / (C.revMul || 1) * (C.ratios[e.g] * C.fd / C.r) ** 2 : A.mT) : null;
  q = {pull, spin, kg: A.mT, grip: C.wheelieA ? Math.min(grip, C.wheelieA * 0.95) : grip,
    auto: D.kind !== 'manual', shift: D.kind === 'manual' ? (isBike(body) ? 0.12 : 0.3) : D.kind === 'auto' ? D.shiftT : D.kind === 'dct' ? 0.1 : 0, dip: D.kind === 'auto' ? AUTO_DIP : 0.85,
    turbo: C.stockTurbo ? {lo: C.spoolLo, hi: C.spoolHi, rate: C.spoolRate || 1.3, off: C.offBoost || 0.5} : null};
  RIVAL_PULL.set(body, q);
  return q;
}
// The most it can speed up at v (m/s/s, before drag and hills), over a step of dt. Skill (0 to 1) is in how close it gets to
// the car's best: the launch, the gear changes and the last of the power. grip: the road's share of dry grip.
function rivalPullNow(ai, v, dt) {
  const q = ai.q, e = q.pull[Math.min(q.pull.length - 1, Math.round(v / RIVAL_DV))], sk = ai.skill;
  let F = Math.max(0, e.F) * ai.power * (0.8 + 0.17 * sk) * (q.auto ? 0.96 : 1);   // (an automatic's cars lose a little more on the road than on the dyno)
  if (e.g > (ai.gear || 1)) { ai.shT = q.shift * (q.auto ? 1 : 1 + 2.5 * (1 - sk)); ai.gear = e.g; ai.vG = v; }   // (a slower hand on the lever)
  else if (v < (ai.vG || 0) * 0.9) { ai.gear = Math.max(1, e.g); ai.vG = v; }   // (down again only once it has really slowed, not for the speed lost in the change)
  if (ai.shT > 0) { ai.shT -= dt; F *= q.auto ? q.dip : 0; }
  if (q.turbo) {   // (the turbo's speed follows the revs, as turboStep; spinning up once it is off the line)
    const T = q.turbo, want = spoolAt(e.rpm, T.lo, T.hi); ai.spool = ai.spool || 0;
    ai.spool += (want - ai.spool) * Math.min(1, dt * (want > ai.spool ? T.rate : 0.7));
    F *= 1 - (1 - T.off) * clamp(want - ai.spool, 0, 1);
  }
  // Off the line the clutch (or converter) takes the load up over most of a second, a little longer in slower hands
  ai.go = (ai.go || 0) + dt;
  ai.spinK = v < 14 ? clamp(F / q.kg / Math.max(0.1, q.grip * ai.road) - 1, 0, 1) * clamp((14 - v) / 6, 0, 1) : 0;   // (more than the tires hold: they spin, and leave a mark, 363)
  return Math.min(F / (q.spin ? q.spin[Math.min(q.spin.length - 1, Math.round(v / RIVAL_DV))] : q.kg), q.grip * ai.road * (0.8 + 0.2 * sk)) * Math.min(1, 0.1 + ai.go / (0.9 + 1.2 * (1 - sk)));
}

/* ---------- Rivals on a wet or snowy track ---------- */
// Wet races only (ai.wet: 1 rain, 2 snow; makeField has already cut their grip to what road tires keep). A rival feeds the
// power in as a bend opens instead of using all the grip twice, and now and then gets it wrong: the tail steps out, or it
// brakes too late and runs wide. Either costs it up to a second. A field of five has a handful of these in a race in the rain,
// twice that in snow, the less skilled drivers more of them. a: what it means to do (m/s/s); gives back what it does
function aiWet(ai, a, v, dt) {
  const L = RX.L, k = RX.kappa[Math.floor(((ai.u % L) + L) % L / 2)] || 0, sn = ai.wet > 1, used = Math.min(1, v * v * k / ai.latG);
  if (a > 0) a = Math.min(a, ai.q.grip * ai.road * Math.sqrt(1 - 0.8 * used * used));
  const q = ai.slip;
  if (q) return q.late ? q.t < 0.4 ? Math.max(a, -0.25 * ai.brk) : Math.min(a, -1) : Math.min(a, -1.8);   // (brakes on late; or off the power while it gathers the car up)
  if (RX.t < 6 || RX.done !== null || ai.hz > 0) return a;
  const rate = (sn ? 0.005 : 0.0025) * (0.4 + 5 * Math.max(0, 1 - ai.skill));
  if (v > 14 && a < -0.6 * ai.brk) { if (Math.random() < rate * 1.5 * dt) aiSlip(ai, true); }
  else if (v > 7 && (used > 0.5 || (a > 1.5 && v < 22)) && Math.random() < rate * dt) aiSlip(ai, false);
  return a;
}
function aiSlip(ai, late) {
  const p = routePose(ai.u, 0), q = routePose(ai.u + (late ? 35 : 10), 0), b = p.dx * q.dy - p.dy * q.dx;   // (b > 0: the road bends right)
  ai.slip = {t: 0, T: late ? 1.5 : 1.1 + Math.random() * 0.5, late, side: Math.abs(b) > 0.02 ? Math.sign(b) : Math.random() < 0.5 ? 1 : -1, a: (late ? 0.05 : ai.wet > 1 ? 0.24 : 0.16) * (0.7 + Math.random() * 0.6)};
}
// Its nose into the bend and back past straight, while it slides toward the outside
function aiSlide(ai, dt) {
  const q = ai.slip, s = Math.min(1, (q.t += dt) / q.T), n = isNightMap();
  if (!n) ai.yaw = q.side * q.a * Math.sin(2 * Math.PI * s) * (1 - 0.5 * s) + (ai.hit > 0 ? ai.yaw || 0 : 0);
  if (s < 0.6) ai.lv = (ai.lv || 0) - q.side * (q.late ? 4 : 2.2) * dt;
  if (s >= 1) { ai.slip = null; if (!n) ai.yaw = 0; }
}
