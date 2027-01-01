/* ---------- Driving on after the finish ---------- */
// While the results are up, the race goes on behind them: your car drives itself round at an easy pace, the rivals finish
// their race and then slow down too, and the cameras take turns. Nothing here runs the physics, so nothing wears, burns
// fuel, gets hit or counts: your car is on rails like a rival (RX.coast.me has a rival's fields), and the results were
// settled at the line. It all stops when the page is left (coastOn), and a replay never sees it: that ends at the line.
// The drag strip and a point-to-point road brake to a stop; a dead engine or a dry tank rolls to the side; a car that
// finished sideways or on the grass gathers itself up first (knStep, as a rival that has been hit).
const COAST_VOL = 0.35;   // how loud the game is behind the results
const coastOn = () => EVT !== null && !!RX && !!RX.armed && !!S && S.finished && !S.tip && !STUDIO && !PAUSED && !SHOWCASE && !GW.on && !WK.on
  && !$('overlay').hidden && $('career').hidden && $('garage').hidden && $('title').hidden && !(SM3.on && !$('s3pc').hidden);
const raceDu = d => RX.coast && RX.kind !== 'strip' && !ROUTE_OPEN ? wrapGap(d, RX.L) : d;   // (the gap along the road, whatever lap each car is on)
function coastStart() {
  const ev = RX.ev, L = RX.L, K = MAP_KIND, loose = isDirtMap(K), wet = S.snow ? 0.45 : S.rain ? 0.75 : 1, C = RX.coast = {S, t: 0, shotT: 0, shot: -1, side: 1};
  C.cap = Math.min(CFG.horse ? 6 : rollTop() * 0.6, isMxMap() ? 8 : hasBlocks() ? 5 : K === 'plot' || K === 'plotR' ? 9 : isNightMap() ? 15 : loose ? 14 : isOvalMap() ? 32 : 22);
  C.g = (loose ? 2.6 : 3.8) * wet; C.brk = (loose ? 3 : 4.5) * wet;
  C.dead = !!S.dead || !S.engineOn || (!CFG.electric && S.fuel <= 0);
  C.stop = C.dead ? 1.1 : 0;
  if (RX.kind === 'strip') C.stop = 4.2;
  if (RX.db) { C.free = true; return; }   // (a drift battle: both just roll to a stop where they are)
  let u = S.x, lat = S.y;
  if (RX.kind !== 'strip') {
    const a = nearestArc(S.x, S.y), p = routePose(a, 0);
    u = ROUTE_OPEN ? a : a + Math.round((RX.prog - a) / L) * L; lat = (S.x - p.x) * -p.dy + (S.y - p.y) * p.dx;
  }
  if (ROUTE_OPEN) C.stop = Math.max(C.stop, Math.min(45, S.v * S.v / (2 * Math.max(3, L - 9 - u))));   // (the road is closed just past the finish)
  // (rails run as far as the edge of the grass: from further out it drives back on gently, and from far out it just stops)
  if (RX.kind !== 'strip') { const e = isOvalMap() || isNightMap() ? 99 : CFG.RW + 2; if (Math.abs(lat) > e + 22) { C.free = true; return; } lat = clamp(lat, -e, e); }
  const me = C.me = {me: true, body: CFG.body, name: 'You', u, lat, v: Math.max(0, S.v), lane: lat, latT: lat, skill: 0.8, latG: 8, hit: 0, fin: 0, react: 0, outT: 1e9};
  const P = aiPose(me), yaw = wrapA(S.h - P.h), cs = Math.cos(S.h), sn = Math.sin(S.h);
  if (RX.kind !== 'strip' && !ROUTE_OPEN && !isMxMap() && !isNightMap() && (Math.abs(yaw) > 0.25 || Math.abs(S.vy) > 2.5)) me.kn = {h: S.h, w: S.r, t: 0, spun: false, turn: null, two: isBike(CFG.body) || isAtc(CFG.body), vx: S.v * cs - S.vy * sn, vy: S.v * sn + S.vy * cs};
  else C.dh = yaw;
  const Q = aiPose(me); C.dx = S.x - Q.x; C.dy = S.y - Q.y; C.h = S.h;
  if (ev.mp) me.edge = CFG.RW - 1.6;   // (online: over to the side, out of the way of the others still racing)
  if (C.dead) me.edge = CFG.RW - 1.3;
}
// One step of an easy drive, for you or a rival that is done: no faster than the cap and the bends ahead allow, in a lane
// with room, and never into the back of anyone
function coolStep(c, dt) {
  const C = RX.coast, p = aiPose(c), strip = RX.kind === 'strip', night = isNightMap();
  if (c.kn) { c.u += knStep(c, dt, p.x, p.y, p.dx, p.dy); if (ROUTE_OPEN) c.u = Math.min(c.u, RX.L - 2); return; }   // (never past the end of a road that has one)
  c.slip = null; c.hit = 0;
  let a = clamp((C.cap - c.v) * 0.8, -3, 1.4);
  if (strip) a = -4.2;
  else if (RX.kappa) {
    let most = 99;
    for (let d = 0; d <= 120; d += 5) { const k = RX.kappa[Math.floor((((c.u + d) % RX.L) + RX.L) % RX.L / 2)] || 0; if (k > 1e-4) most = Math.min(most, Math.sqrt(C.g / k + 2 * C.brk * d)); }
    if (hasBlocks()) most = Math.min(most, aiTrail(c));
    if (c.v > most) a = Math.min(a, -Math.min(9, (c.v - most) * 2 + 0.5)); else if (c.v > most - 0.5) a = Math.min(a, 0);
  }
  if (c.me && C.stop) a = -C.stop;
  if (night) { nightAi(c, c.v, dt); if (c.panic) a = -7; }
  else if (!strip) { if (c.edge !== undefined) { c.laneT = 1; c.latT = c.edge; } aiLane(c, dt); }
  c.lat += (c.lv || 0) * dt; c.lv = (c.lv || 0) * Math.exp(-3 * dt); if (!night) c.yaw = (c.yaw || 0) * Math.exp(-3 * dt);
  if (!strip && !isMxMap() && !(c.me && C.stop)) a = knGrass(c, a);
  if (c.hz > 0) a = Math.min(a, aiAir(c, p, a, dt)); else if (isMxMap()) c.gzP = undefined;
  c.v = Math.max(0, c.v + a * dt);
  const ah = aiAhead(c);
  if (ah) { const room = ah.gap - 1.5 - c.v * 0.3; if (room < 0) c.v = Math.min(c.v, Math.max(0, ah.v + room * 2)); }
  c.u += c.v * dt;
  if (ROUTE_OPEN) c.u = Math.min(c.u, RX.L - 2);
}
// Every frame behind the results (300)
function coastFrame(dt) {
  if (!RX.coast || RX.coast.S !== S) coastStart();
  const C = RX.coast, h0 = S.h, v0 = S.v;
  if (CINE.view === null || CINE.kind !== 'coast') cineOn('coast');
  C.t += dt; S.t += dt;
  const ease = Math.exp(-dt * 1.6);
  if (S.aloft) {   // finished in the air: it comes down first
    S.vz -= 9.81 * dt; S.zc += S.vz * dt; S.hz = S.zc - elev(S.x, S.y); S.airGu = (S.airGu || 0) * ease;
    if (S.hz <= 0) { S.aloft = false; S.hz = 0; S.vz = 0; }
  }
  if (!RX.ev.mp) RX.t += dt;
  if (C.free) {
    const roll = (o, k) => { const c = Math.cos(o.h), s = Math.sin(o.h), sp = Math.hypot(o.v, o.vy), q = sp > 0.01 ? Math.max(0, sp - k * dt) / sp : 0; o.x += (o.v * c - o.vy * s) * dt; o.y += (o.v * s + o.vy * c) * dt; o.h += o.r * dt; o.v *= q; o.vy *= q * ease; o.r *= q * ease; };
    roll(S, 5.5); if (RX.db && RX.db.ai && RX.db.ai.dc) roll(RX.db.ai.dc, 5);
  } else {
    const me = C.me;
    coolStep(me, dt);
    RX.prog = me.u; RX.lat = me.lat;
  }
  if (!RX.db) {
    for (const ai of RX.ais) if (ai.fin === null) aiStep(ai, dt); else coolStep(ai, dt);
    if (isNightMap()) trafficStep(dt);
    else if (RX.kind !== 'strip') aiHitEachOther();
  }
  if (!C.free) {
    const me = C.me;
    const p = aiPose(me); C.dh = (C.dh || 0) * ease;
    const o = Math.hypot(C.dx, C.dy), back = Math.min(o, Math.min(o * 1.6, 0.4 + 0.25 * me.v) * dt), side = C.dx * -p.dy + C.dy * p.dx; if (o > 1e-4) { C.dx -= C.dx / o * back; C.dy -= C.dy / o * back; }
    S.x = p.x + C.dx; S.y = p.y + C.dy; S.h = me.kn ? me.kn.h : p.h + C.dh - (o > 0.3 && dt > 0 ? Math.atan2(side / o * back / dt, Math.max(me.v, 3)) : 0); S.v = me.kn ? me.kn.vx * Math.cos(S.h) + me.kn.vy * Math.sin(S.h) : me.v; S.vy = 0;
    S.r += ((dt > 0 ? clamp(wrapA(S.h - h0) / dt, -3, 3) : 0) - S.r) * Math.min(1, dt * 8);
  }
  const acc = dt > 0 ? (S.v - v0) / dt : 0;
  S.ww = S.v; S.ax = 0; S.hand = S.handPull = S.lockF = S.lockR = S.spin = S.cut = S.nos = S.grinding = false;
  S.steer = approach(S.steer, Math.abs(S.v) > 1 ? clamp(Math.atan(CFG.wb * S.r / Math.max(Math.abs(S.v), 4)), -0.4, 0.4) : 0, dt * 0.9);
  S.brake = approach(S.brake, acc < -1.2 || Math.abs(S.v) < 0.3 ? 0.3 : 0, dt * 2); S.thr = approach(S.thr, C.dead || acc < -0.6 || Math.abs(S.v) < 0.3 ? 0 : 0.2, dt * 1.5);
  coastGear(dt, C);
  if (CARS[CFG.body].shape.bike) S.roll = (S.roll || 0) + (Math.atan(S.v * S.r / 9.81) * 180 / Math.PI * BIKE_LEAN - (S.roll || 0)) * Math.min(1, dt * 7);
  else if (CFG.trikeTips) { S.rollP = (S.rollP || 0) * ease; S.rollW = 0; S.roll = S.rollP * 180 / Math.PI; }
  S.wh = Math.max(0, (S.wh || 0) - dt * 0.8); S.whV = 0; S.pitchV = 0; S.pitch = (S.pitch || 0) * ease;
  rideStep(dt); wheelStep(dt); if (S.trailerKg) trailerStep(dt);
  if (CFG.trikeTips && S.sb) { S.sb.tilt = (CARS[CFG.body].shape.bike ? 1 : -1) * S.roll * Math.PI / 180; S.sb.tv = 0; S.sb.dz = 0; }
}
// The engine behind it: up and down the box at low revs, or idling once it has stopped
function coastGear(dt, C) {
  if (C.dead) { if (S.rpm > 0) S.rpm = Math.max(0, S.rpm - 900 * dt); if (!CFG.electric) S.engineOn = false; return; }
  const v = Math.abs(S.v), rest = v < 1.5;
  let want = CFG.electric ? 0 : CFG.idle;
  if (!CFG.horse) {
    if (CFG.auto || CFG.electric) { S.gear = 1; if (CFG.cvt) cvtStep(dt); else if (CFG.auto) autoShift(dt); }
    else {
      const at = g => v / CFG.r * CFG.ratios[g] * CFG.fd * 60 / (2 * Math.PI), span = CFG.redline - CFG.idle; C.gearT = (C.gearT || 0) - dt;
      if (S.gear < 1) S.gear = 1;
      if (C.gearT <= 0) { const g = S.gear; if (g < topGear() && at(g) > CFG.idle + span * 0.42) S.gear++; else if (g > 1 && at(g) < CFG.idle + span * 0.12) S.gear--; if (S.gear !== g) C.gearT = 0.6; }
    }
    S.clutch = CFG.auto || CFG.electric ? 0 : rest ? 1 : 0;
    if (!rest || CFG.electric) want = Math.max(want, Math.min(CFG.redline, Math.abs(v / CFG.r * gearRatio()) * 60 / (2 * Math.PI)));
  }
  S.rpm += (want - S.rpm) * Math.min(1, dt * 5);
}
// The cameras: from the air, trackside, from behind and alongside, in turn. On a wide screen the car is kept beside the page,
// on a phone held upright below it
const COAST_SHOTS = ['air', 'track', 'rear', 'track', 'side'];
function coastCam(dt) {
  const C = RX && RX.coast; if (!C) return false;
  const gz = S.sb ? S.sb.oz : elev(S.x, S.y), still = Math.abs(S.v) < 0.6, ch = Math.cos(S.h), sh = Math.sin(S.h);
  C.shotT -= dt;
  const cut = () => { C.shot++; C.side = -C.side; C.shotT = 9; C.orb = S.h + Math.PI + C.side * 0.7; C.cam = C.spot = null; };
  if (C.shotT <= 0) cut();
  let shot = still ? 'rear' : C.free || !C.me || C.me.kn ? 'air' : COAST_SHOTS[C.shot % COAST_SHOTS.length], lens = 1;
  if (shot === 'air' && isFallMap()) shot = 'rear';   // (under the trees there)
  // (nobody drives through the camera: up in the air for as long as a rival is close behind or beside you)
  if ((shot === 'rear' || shot === 'side') && !still) { for (const ai of RX.ais) { const p = aiPose(ai); if (Math.hypot(p.x - S.x, p.y - S.y) < 17) C.high = 1.5; } C.high = (C.high || 0) - dt; if (C.high > 0) shot = 'air'; }
  if (shot === 'track' && RX.kind === 'strip') shot = 'side';
  if (shot === 'track') {   // at the edge of the road a little way on: the car comes, passes and goes, and then it cuts
    if (!C.spot) {
      const u = C.me.u + Math.max(18, S.v * 2.6), w = isNightMap() ? nightHw(u) : CFG.RW;
      for (const [k, off] of [[1, 2.4], [-1, 2.4], [1, 1], [-1, 1], [1, -0.6], [-1, -0.6]]) { const q = routePose(((u % RX.L) + RX.L) % RX.L, k * C.side * (w + off)); C.spot = {x: q.x, y: q.y, u, by: false}; if (camSpotFree(q.x, q.y, elev(q.x, q.y))) break; }
      C.shotT = 20;
    }
    const q = C.spot, past = C.me.u - q.u, far = Math.hypot(S.x - q.x, S.y - q.y); lens = clamp(far / 26, 0.8, 1.8);
    if (past > Math.max(30, S.v * 2)) C.shotT = 0;
    cineLook(q.x, q.y, elev(q.x, q.y) + 1.3, S.x, S.y, gz + 0.7, lens);
  } else {
    let w;
    if (shot === 'air') { C.orb += dt * 0.07; w = {x: S.x + Math.cos(C.orb) * 21, y: S.y + Math.sin(C.orb) * 21, z: gz + 8}; }
    else if (shot === 'rear') { const a = S.h + Math.PI + C.side * (0.32 + 0.12 * Math.sin(C.t * 0.25)), r = still ? 9 : 11; w = {x: S.x + Math.cos(a) * r, y: S.y + Math.sin(a) * r, z: gz + 2.1}; }
    else w = {x: S.x + ch * 6 - sh * C.side * 5, y: S.y + sh * 6 + ch * C.side * 5, z: gz + 1.3};
    const k = !C.cam || dt <= 0 ? 1 : 1 - Math.exp(-dt / 0.25), c = C.cam = C.cam || {x: w.x - S.x, y: w.y - S.y, z: w.z};
    c.x += (w.x - S.x - c.x) * k; c.y += (w.y - S.y - c.y) * k; c.z += (w.z - c.z) * k;   // (eased round the car, so its speed never leaves the camera behind)
    cineLook(S.x + c.x, S.y + c.y, c.z, S.x, S.y, gz + 0.7, 1);
  }
  if (VW > 700) CAMYAW += C.side * Math.atan(VW * 0.33 / F); else if (VH > VW) HOR += VH * 0.4;
  return true;
}
