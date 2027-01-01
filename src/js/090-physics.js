/* ---------- physics ---------- */
// Lap counting: crossing the start line from the end of the circuit back to the beginning
// Timing, laps, penalties and the finish grade are switched off for now: Test Track is a free drive
const SCORING = false;
function checkLap(uT) {
  if (!SCORING || LESSON !== null) { S.lastU = uT; return; }   // no laps in free drive or the driving school
  const L = ROUTE_LEN;
  if (S.started && S.lastU > L * 0.9 && uT < L * 0.1) {
    const lt = S.elapsed - S.lapStart;
    S.lap++; S.lapStart = S.elapsed;
    if (S.best === null || lt < S.best) S.best = lt;
    log('Lap ' + S.lap + ': ' + lt.toFixed(1) + ' s', 'ok');
    if (S.lap >= CFG.laps) { S.finished = true; showFinish(); }
  }
  S.lastU = uT;
}

// Holds: K latches the throttle where it is, and holding K eases it off. J does the same for the clutch,
// where easing it off lets the clutch out. Brake cancels the throttle hold; Shift or C still press the clutch.
let THR_HOLD = null, CLU_HOLD = null;
const HOLD_WAS = {}, HOLD_T0 = {};
// The heat of the engine's work, in C at the balance with no air moving: HEAT_LOAD for the car's full stock power and
// HEAT_REVS for friction alone at the redline. The load is the power reaching the clutch (S.engT, the same torque the fuel
// use goes by) as a share of what the radiator was sized for (CFG.heatHp: the stock engine's own power), so a big V8
// cruising is barely working and a Metro flat out is working hard; boost, a tune or a hill add what they really add. It is
// averaged over about 2 s (S.heatL), so shifts and the limiter do not make it jump. Moving air carries most of it away,
// even at 20 mph, so a hard climb is hot, but sitting still with the wheels spinning is far hotter. Nitrous is left out:
// it has its own 14 C in engineWear.
const HEAT_LOAD = 40, HEAT_REVS = 16;
function heatWork(dt, rv) {
  // (a worn engine burns the same fuel for less power: what it lost is heat, so its load counts as if it were healthy)
  const lost = 0.55 + 0.45 * S.health / 100, v = Math.abs(S.v);
  const kW = Math.max(0, S.engT - (S.nos ? nosTorque() : 0)) / lost * S.rpm * Math.PI / 30000;
  // Wheels spinning on the spot (a burnout, donuts): the wheel model lets them turn on less torque than the tires really soak
  // up, so the power burned in the tires counts instead where it is more, up to 60% of the engine's own
  const spin = S.thr > 0.3 && S.ww - S.v > 4 ? Math.abs(S.ax) * CFG.mass * (S.ww - S.v) / 1000 : 0, full = CFG.heatHp * 0.7457;
  const L = clamp(Math.max(kW / full, Math.min(0.6, spin / full)), 0, 2.5);
  S.heatL = (S.heatL || 0) + (L - (S.heatL || 0)) * Math.min(1, dt / 2);
  return (HEAT_LOAD * S.heatL + HEAT_REVS * rv * rv) * (1 - 0.48 * v / (v + 2));
}
// Every physics step: over-revving, dropping the clutch the wrong way, and the engine's temperature
function engineWear(dt, ratio) {
  if (S.dead) return;
  if (CFG.electric) { S.temp += (40 + 15 * S.thr - S.temp) * Math.min(1, dt / 30); S.hot = false; S.heatMul = 1; return; }
  // Over-revving past the limit (or, with no limiter, well past where the valves float): from the engine itself or from
  // the wheels driving it through the clutch after a wrong downshift, a money shift. The further over, the faster
  // the valves and bearings go.
  // (The ATC110's little single shrugs off three times its redline: overRev scales the limit, and a big over-rev
  // once a drive leaves it running a bit sweeter, as owners swear they do)
  const limit = (CFG.limiter === false ? CFG.float + 300 : CFG.redline + 150) * (CFG.overRev || 1);
  if (CFG.overRev && !S.revBonus && Math.max(S.engineOn ? S.rpm : 0, S.gear > 0 ? rpmInGear(S.gear) : 0) > CFG.redline * 1.4) {
    S.revBonus = true; S.health = Math.min(100, S.health + 3); if (CAREER_CAR) CAREER_CAR.engine = S.health;
    log(`Screamed it to ${Math.round(Math.max(S.rpm, rpmInGear(S.gear)) / 100) * 100} rpm. It loved that. Runs sweeter now.`, 'ok');
  }
  const turned = !CFG.auto && !CFG.electric && S.gear !== 0 && S.clutch < 0.4 ? rpmInGear(S.gear) : 0;
  const peak = Math.max(S.engineOn ? S.rpm : 0, turned);
  if (peak > limit) {
    const over = peak / limit - 1;
    damageEngine((20 * over + 300 * over * over) * dt);
    if (over > 0.12 && S.overT === 0) { log('Money shift! The valves are kissing the pistons.', 'bad'); sfx('knock'); }
    S.overT += dt;
    if (AU && Math.random() < 0.35) burst(0.03, 1200 + Math.random() * 1500, 3, 0.4);
  } else S.overT = 0;
  // A gear that turns against the way the car is rolling, with the clutch biting (rolling back on a hill start, or after
  // a spin): the drivetrain fights the engine. The car is dragged toward a stop and the revs are dragged down, harder the
  // faster it rolls the wrong way and the further the clutch is out; enough throttle and clutch pulls it through, like a
  // real hill start. Only if the revs are dragged right down does it stall, with a crunch and a small knock (1%), once.
  const k = clamp((0.85 - S.clutch) / 0.3, 0, 1);
  // (A little roll back as the clutch takes up, under 0.8 m/s, is just a hill start: the normal clutch model handles it)
  if (ratio !== 0 && k > 0.2 && S.v * Math.sign(ratio) < -0.8 && (S.engineOn || Math.abs(S.v) > 2)) {
    S.wrongT += dt;
    S.v = approach(S.v, 0, 5 * k * dt); S.ww = S.v;
    if (S.engineOn && !CFG.auto && !CFG.electric) {
      S.rpm = Math.max(0, S.rpm - 500 * k * (Math.abs(S.v) - 0.5) * dt);
      if (S.rpm < 150) {
        sfx('grind'); sfx('knock'); damageEngine(1); stall();
        log(S.gear === -1 ? 'Rolling forward in reverse: the engine is dragged to a stop with a bang.' : 'Rolling back in gear: the engine is dragged to a stop with a bang.', 'bad');
      }
    }
  } else S.wrongT = 0;
  // Temperature: it settles toward a balance set by how hard the engine works (heatWork: the power it is really making),
  // its revs alone (friction, so a little even in neutral), how much air reaches the radiator (road speed), its age (older
  // engines run hotter) and its health. It heats up quickly and cools slowly. Over 110 C the warning light and beeper come
  // on; past 116 C it starts to cook itself, faster the hotter it gets, and it pings and loses power as the timing pulls
  // back. Past 118 C the coolant boils out from under the hood.
  const age = clamp((2008 - (CAREER_CAR ? carYear(CAREER_CAR) : (CFG.year || 1995))) / 30, 0, 1);
  const worn = 1 - S.health / 100, revs = S.engineOn ? S.rpm / CFG.redZone : 0;
  const rv = Math.min(revs, 1.05);   // floating past the redline (the 22R) heats it no faster than the redline
  const lite = CFG.trikeTips ? 0.35 : 1;   // a small air-cooled single in open air: the three-wheelers run far cooler under load
  const teq = S.engineOn ? 84 + (CFG.aircooled ? 0 : dentFx().heat) - (CFG.coolDrop || 0) - (S.trk ? S.trk.cool : 0) - (CFG.trikeTips ? 6 : 0) + 10 * age * lite + 24 * worn * (0.3 + 0.7 * rv) * lite
    + heatWork(dt, rv) * lite - 18 * clamp(Math.abs(S.v) / 25, 0, 1) + (S.nos ? 14 : 0) : 25;   // nitrous burns hotter
  S.temp += (teq - S.temp) * Math.min(1, dt / (!S.engineOn ? 150 : teq > S.temp ? 16 : 35 * (CFG.coolTau || 1)));
  const hot = S.temp > 110;
  if (hot && !S.hot) log('Engine overheating! Ease off and get some air through the radiator.', 'bad');
  if (S.temp > 118 && !S.boiling) log('Steam from under the hood! It is cooking itself.', 'bad');
  S.hot = hot; S.boiling = S.temp > 118;
  if (hot && S.t - S.beepAt > (S.boiling ? 0.5 : 1.2)) { S.beepAt = S.t; sfx('beep'); }
  if (S.temp > 116) damageEngine((S.temp - 116) * 0.12 * dt);
  // Power pulled back by the heat: down to two thirds at 130 C and beyond
  S.heatMul = 1 - clamp((S.temp - 110) / 20, 0, 1) * 0.35;
}
// Where the temperature needle points, like a real C-H gauge: it climbs from C while the engine warms up, sits in the
// middle at a normal 90 C, reaches the red past 110 C (the warning light) and pins at H by 120 C
const tempFrac = () => S.temp <= 90 ? clamp(0.5 * (S.temp - 40) / 50, 0, 0.5) : clamp(0.5 + 0.5 * (S.temp - 90) / 30, 0.5, 1);
// How lumpy this engine idles, from its voice: about 0.05 for a smooth twin cam, 0.3 to 0.45 for big cams and carbs
const idleLump = () => { const P = SOUND[CFG.engineKey] || SOUND[CFG.body] || SOUND.pickup; return P.lope || 0; };
// Off the road (grass and dirt; not the open driving-school lot or the parking lot) the tires keep only part of their
// grip (CFG.dirtGrip, better with dirt tires), for traction, cornering and braking alike
const surfGrip = () => (onDirt() ? (CFG.dirtGrip || 0.62) * (CFG.looseMul || 1) * (CFG.suspDirt || 1) : 1) * (MAP_KIND === 'frost' ? 1 / (CFG.dirtGrip || 0.62) : tireGrip()) * (S.water > 0.1 ? 0.8 : 1) * (isOffMap() ? offGrip() : 1);   // stiff suspension skips over rough ground
// What the tires have left: worn tread loses up to 10% of the grip in the dry. In the rain (S.rain) grip falls to the
// compound's wet figure (CFG.wetGrip), and worn tread clears much less water: a bald tire keeps 60% of that.
// Snow: the Test Track's and open world's Snow weather on any map (S.snow), or rain up on the mountain pass
const snowing = () => !!S.rain && !SHOWCASE && (S.wx ? S.wx.snow && S.rain > 0.5 : !!S.snow || MAP_KIND === 'pass' || MAP_KIND === 'passR' || MAP_KIND === 'frost');
const isSnowEv = ev => !!ev.rain && (!!ev.snow || ev.map === 'pass' || ev.map === 'passR' || ev.map === 'frost');
function tireGrip() {
  const t = clamp((S.tread ?? 100) / 100, 0, 1), dry = 0.9 + 0.1 * t, r = SEA.on && S.rain && wxFlakes() ? 1 - Math.pow(1 - Math.min(1, S.rain), 1.4) : S.rain || 0;   // (half-cleared snow costs more than half: some of every tire is always on it)
  let wetG = wxFlakes() ? CFG.snowGrip || 0.38 : CFG.wetGrip || 0.74;   // up on the mountain pass it falls as snow: each tire has its own snow figure
  if (SEA.on && r && wxFlakes()) wetG = Math.max(wetG, 0.37 * (1 - smooth01(2.5, 7, Math.abs(S.v))));   // the story's snow (092): at a crawl any tire finds something to bite, so slicks creep home up a 9% grade instead of leaving you stuck
  return r ? dry * (1 - r) + wetG * (0.6 + 0.4 * t) * r : dry;
}
// Three-wheelers roll, and tip: see rollStepPhys below. ROLL_WARN / ROLL_TIP are only the gauge's zones before a
// machine's own figures are known. Past the balance point it really rolls over (startTip, tipStep), engine off, and
// stands back up when you hold a steering key. The ATC also says so the first time it hits the dirt.
const ROLL_WARN = 4, ROLL_TIP = 35;
// Wheelies. S.wh is the body's angle up off its rear wheels (radians). Acceleration past the machine's CFG.wheelieA lifts the
// nose against gravity, whose pull shrinks the higher it gets and is gone at WH_BALANCE. So it never settles: held wide open
// it keeps climbing, and you hold a wheelie by feathering the throttle. Lifting off brings it down until near the balance
// point; past that only the brake can. Past WH_LOOP it has gone over backward: it falls as a rollover.
const WH_BALANCE = 1.05, WH_LOOP = 1.3;
function wheelieStep(dt) {
  if (!CFG.wheelieA) return;
  S.whV = S.whV || 0; S.wh = S.wh || 0;
  if (S.aloft) S.whV *= 1 - Math.min(1, dt * 0.5);
  else {
    const M = clamp(S.ax / CFG.wheelieA, -2, 2.5) - (S.brake || 0) * 1.5 - (CFG.whTrim ? Math.min(1, Math.abs(S.roll || 0) / 40) : 0), G = Math.cos(Math.min(S.wh, 2) * Math.PI / (2 * WH_BALANCE));
    if (S.wh > 0 || M > 1) S.whV += (8 * (M - G) - 3 * S.whV) * dt;
  }
  S.wh += S.whV * dt;
  if (CFG.whMax && S.wh > CFG.whMax) {   // a wheelie bar's casters on the ground: it rides on them, and can never go over
    if (S.whV > 0.6) { sfx('clunk'); if (!S.whBarTold) { S.whBarTold = true; log('The wheelie bar catches it.', 'ok'); } }
    S.wh = CFG.whMax; if (S.whV > 0) S.whV *= -0.15;
  }
  if (S.wh <= 0) {
    if (S.whV < -1.2 && !S.aloft) { sfx('clunk'); if (S.sb) S.sb.pv = (S.sb.pv || 0) + S.whV * 0.25; }   // the front wheel comes down
    S.wh = 0; S.whV = 0;
  }
  if (S.wh > 0.12 && !S.whTold && !(CFG.whMax && CFG.whMax < 0.3)) { S.whTold = true; log(CFG.whMax ? 'Wheelie! The bar will catch it.' : 'Wheelie! Feather the throttle: too much and it goes over backward.', CFG.whMax ? 'ok' : 'warn'); }
  // With Bill's training you may catch it just short of going over: weight forward, off the gas, a dab of rear brake
  if (S.wh < 0.5) S.whCaught = false;
  else if (!S.whCaught && S.whV > 0 && S.wh > WH_LOOP * 0.85) {
    S.whCaught = true;
    if (Math.random() < (CFG.whSave || 0)) { S.whCatchT = 0.5; log(CFG.body === 'atc110' ? 'Caught it! Weight forward, a dab of brake, just like Bill showed you.' : 'Caught it! Weight forward, a dab of rear brake.', 'ok'); }
  }
  if (S.whCatchT > 0) { S.whCatchT -= dt; S.whV = Math.min(S.whV, -0.7); }   // (for half a second the front comes down, whatever the throttle)
  if (S.sb) S.sb.wh = S.wh;
  if (S.wh > WH_LOOP && !S.aloft) {
    S.whV = 0; startTip(Math.random() < 0.5 ? -1 : 1);
    if (S.tip) { S.tip.w *= 2.5; log('Looped it!', 'bad'); }
  }
}
// (cars: carLiftStep, 097-car-wheelies.js)
// Three-wheelers roll as a rigid body (2026-12-20; it was a spring toward an angle set by the sideways force). The
// machine can only tip over the line through an outside rear tire's contact and the front tire's (a delta trike tips
// diagonally), so what pushes it over is the inertial force across that line: cornering, and braking too, since braking
// throws the weight forward toward the lone front wheel (accelerating does the opposite and steadies it). Against it,
// gravity on the weight (CFG.cgH up, d in from the line; the rider hangs off the inside by CFG.rollHang at full
// cornering, more with Bill's training). Until the inside wheel lifts, the balloon tires squash and carry the rest: their
// support falls off linearly to nothing at G.lift of lean, damped, so a flick swings it further than a steady turn. Past
// that it is an inverted pendulum on two wheels: it comes back if the force drops in time, and once the weight is past
// the line (tipShow) it goes over. S.rollP is the lean in radians (+ left: outward in a right turn), S.rollW its rate.
function trikeGeom() {
  const C = CARS[CFG.body], key = CFG.body + ':' + CFG.a + ':' + CFG.cgH;
  if (CFG._tg && CFG._tg.key === key) return CFG._tg;
  const sh = C.shape, ur = Math.min(...sh.axles), uf = Math.max(...sh.axles), T = sh.track + sh.tw * 0.5, du = uf - ur, L = Math.hypot(du, T);
  const uc = uf - (CFG.a || du * 0.6);   // the weight, along the machine
  const d0 = T * (uf - uc) / du * du / L;   // ...and its distance in from either tipping line, on the ground
  const lift = CFG.body === 'atc110' ? 0.065 : 0.045;   // (fat balloon tires at 2-3 psi squash a long way before a wheel leaves the ground)
  return (CFG._tg = {key, T, du, L, d0, h: CFG.cgH || 0.45, lift, tipShow: 0.6});
}
// Lean, signed by side: the pushes over the left and the right line, the side it is on, and one step of the body's roll
function rollStepPhys(dt) {
  const G = trikeGeom(), g = 9.81, h = G.h;
  const ax = S.aloft ? 0 : S.ax || 0, av = S.aloft ? 0 : S.v * S.r;   // (av: the cornering acceleration toward the right)
  // (braking in a straight line loads both diagonals alike, so it noses the machine down rather than picking a side:
  // its push across a line counts in full only once the turn has chosen which line, by about 0.3 g)
  const bk = -ax * G.T * clamp(Math.abs(av) / 3, 0, 1);
  const aL = (av > 0 ? bk : 0) + av * G.du / G.L, aR = (av < 0 ? bk : 0) - av * G.du / G.L;
  let phi = S.rollP || 0, w = S.rollW || 0;
  const n = 2, d = dt / n, J0 = 0.05;   // (J0: the body's own roll inertia over its mass, besides the weight's swing round the line)
  for (let i = 0; i < n; i++) {
    const side = Math.abs(phi) > 1e-5 ? Math.sign(phi) : aL >= aR ? 1 : -1, an = side > 0 ? aL : aR, pa = side * phi;
    const hang = (CFG.rollHang || 0.035) * clamp(an / g, 0, 1), dd = G.d0 + hang, R = Math.hypot(dd, h), beta = Math.atan2(dd, h), J = R * R + J0;
    const sup = g * R * Math.sin(beta) * Math.max(0, 1 - pa / G.lift);   // the inside tire's support, gone once it lifts
    const tq = R * an * Math.cos(beta - pa) - g * R * Math.sin(beta - pa) + sup;
    const k = g * R * (Math.sin(beta) / G.lift - Math.cos(beta)), c = pa < G.lift ? 2 * 0.32 * Math.sqrt(Math.max(1, k) * J) : 0.25;   // (on the tires: damped like a squashy tire; up on two wheels: hardly)
    w += (side * tq - c * w) / J * d;
    phi += w * d;
  }
  // the weight's own angle past the line at full cornering: where the gauge goes red
  const dF = G.d0 + (CFG.rollHang || 0.035); G.tipShow = Math.atan2(dF, h);
  S.rollP = phi; S.rollW = w; S.roll = phi * 180 / Math.PI;
  if (S.sb) {   // the lean pivots on the outside wheels
    const a = -phi, sh = CARS[CFG.body].shape, pv = Math.sign(a) * (sh.track + sh.tw);
    S.sb.tilt = a; S.sb.tv = pv * (1 - Math.cos(a)); S.sb.dz = pv * Math.sin(a);
  }
}
const BIKE_TURN = 0.93;   // how much of the tires' grip a held steering key leans a motorcycle to
const BIKE_LEAN = 0.65;   // share of the true lean angle a bike shows (the slide-off threshold scales with it)
function trikeStep(dt) {
  if (!CFG.trikeTips || S.tip) return;   // (tipStep has it during a rollover)
  wheelieStep(dt);
  if (S.tip) return;
  if (CARS[CFG.body].shape.bike) {   // two wheels: it leans INTO a turn by exactly what balances it, on its contact patches
    const ay = S.aloft ? 0 : S.v * S.r, lean = Math.atan(ay / 9.81) * 180 / Math.PI * BIKE_LEAN;   // BIKE_LEAN trims how far it shows leaning
    S.roll = (S.roll || 0) + (lean - (S.roll || 0)) * Math.min(1, dt * 7);
    if (S.sb) { S.sb.tilt = S.roll * Math.PI / 180; S.sb.tv = 0; S.sb.dz = 0; }
    // Past the tires' grip for a moment, leaned over, it goes down on the inside (dirt forgives a slide for longer)
    S.slideT = S.bikeOver && Math.abs(S.v) > (onDirt() ? 9 : 12) && Math.abs(S.roll) > (onDirt() ? 20 : 30) * BIKE_LEAN ? (S.slideT || 0) + dt : Math.max(0, (S.slideT || 0) - dt * 2);
    if (S.slideT > (onDirt() ? 1.5 : 0.7) && !S.aloft) { S.slideT = 0; startTip(Math.sign(S.roll)); }
    return;
  }
  const v = Math.abs(S.v);
  rollStepPhys(dt);
  const p = Math.abs(S.rollP), G = CFG._tg;
  if (p > G.lift + 0.05 && v > 4 && S.t - (S.tipWarnAt ?? -9) > 3) { S.tipWarnAt = S.t; log('Up on two wheels! Ease off and lean into the turn.', 'warn'); }
  if (p > G.tipShow + 0.05 && !S.aloft) startTip(-Math.sign(S.rollP));   // (past the balance point: it is going over)
  if (CFG.body !== 'atc110') return;
  if (onDirt() && v > 3 && !S.dirtTold) { S.dirtTold = true; log('Off the road: the balloon tires love it out here.', 'ok'); }
}
// The roll inclinometer, top center in either camera: a dial from 60 degrees left to 60 right with green, amber
// (past 20) and red (past 30, a rollover) zones, a rear view of the machine and its rider leaning with the body,
// a needle, and the angle in figures
// The nitrous bottle, a slim upright bar at the right edge of the screen: blue for what is left, glowing while it sprays
function drawNosGauge() {
  if (touchOn()) return;   // (a phone's button shows how much is left: 295)
  if (CFG.thrusters && !SHOWCASE) return drawAirGauge();
  if (!CFG.nosHp || SHOWCASE) return;
  const u = Math.min(VW, VH * 1.6) / 1000, w = 16 * u, h = 130 * u, x = VW - w - 18 * u, y = VH * 0.3;
  ctx.fillStyle = 'rgba(10,10,10,0.55)'; ctx.fillRect(x - 4 * u, y - 4 * u, w + 8 * u, h + 26 * u);
  ctx.fillStyle = '#1d2a33'; ctx.fillRect(x, y, w, h);
  const f = clamp(S.nosLeft, 0, 1);
  ctx.fillStyle = S.nos ? '#9fe0ff' : '#3c8fd0'; ctx.fillRect(x, y + h * (1 - f), w, h * f);
  if (S.nos) { ctx.strokeStyle = 'rgba(160,225,255,0.9)'; ctx.lineWidth = 2 * u; ctx.strokeRect(x - 1, y - 1, w + 2, h + 2); }
  ctx.fillStyle = S.nos ? '#9fe0ff' : '#c9c4b8'; ctx.font = `700 ${Math.round(11 * u)}px "IBM Plex Mono", monospace`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText('N2O', x + w / 2, y + h + 5 * u);
}
// The Roadster's air tank, where the nitrous bottle would be: pale while it refills, bright while the thrusters fire
function drawAirGauge() {
  const u = Math.min(VW, VH * 1.6) / 1000, w = 16 * u, h = 130 * u, x = VW - w - 18 * u, y = VH * 0.3, f = clamp(S.airTank, 0, 1);
  ctx.fillStyle = 'rgba(10,10,10,0.55)'; ctx.fillRect(x - 4 * u, y - 4 * u, w + 8 * u, h + 26 * u);
  ctx.fillStyle = '#26292d'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = S.thrust ? '#ffffff' : f < 0.15 ? '#c8553d' : '#c9d3dc'; ctx.fillRect(x, y + h * (1 - f), w, h * f);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x, y + h * 0.85, w, 1.5 * u);   // the line below which it cannot hop
  ctx.fillStyle = S.thrust ? '#ffffff' : '#c9c4b8'; ctx.font = `700 ${Math.round(11 * u)}px "IBM Plex Mono", monospace`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(S.infAir ? 'AIR ∞' : 'AIR', x + w / 2, y + h + 5 * u);
}
function drawRollGauge() {
  if (!CFG.trikeTips || SHOWCASE || (CARS[CFG.body].shape.bike && !S.tip)) return;   // (a bike only shows it while it is down)
  const r = VH * 0.075, cx = VW / 2, cy = VH * 0.035 + r, roll = S.roll || 0, deg = Math.PI / 180;
  ctx.save();
  ctx.fillStyle = 'rgba(12,12,12,0.8)'; ctx.beginPath(); ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a3630'; ctx.lineWidth = Math.max(1, r * 0.04); ctx.stroke();
  // The zones round the top of the dial (0 straight up)
  const arc = (a0, a1, col) => { ctx.strokeStyle = col; ctx.lineWidth = r * 0.14; ctx.beginPath(); ctx.arc(cx, cy, r * 0.95, (-90 + a0) * deg, (-90 + a1) * deg); ctx.stroke(); };
  const G = CFG._tg, WN = G ? G.lift * 180 / Math.PI : ROLL_WARN, TP = G ? G.tipShow * 180 / Math.PI : ROLL_TIP;   // (amber: up on two wheels; red: past the balance point)
  arc(-WN, WN, '#3f8f4a'); arc(WN, TP, '#d9a420'); arc(-TP, -WN, '#d9a420');
  arc(TP, 60, '#c4161c'); arc(-60, -TP, '#c4161c');
  ctx.strokeStyle = '#d8d4c8'; ctx.lineWidth = Math.max(1, r * 0.03);
  for (let a = -60; a <= 60; a += 10) {
    const t = (-90 + a) * deg, r0 = r * (a % 30 === 0 ? 0.74 : 0.8);
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(t) * r0, cy + Math.sin(t) * r0); ctx.lineTo(cx + Math.cos(t) * r * 0.86, cy + Math.sin(t) * r * 0.86); ctx.stroke();
  }
  // The machine from behind, rider and all, leaning with the body
  ctx.translate(cx, cy + r * 0.32); ctx.rotate(-roll * deg);
  const k = r / 100, paint = CFG.paint || CARS[CFG.body].paint, R = CFG.rider || {top: '#2c4a7a', hat: '#d8d4c8'};
  ctx.fillStyle = '#151413'; ctx.fillRect(-52 * k, -6 * k, 26 * k, 34 * k); ctx.fillRect(26 * k, -6 * k, 26 * k, 34 * k);   // rear wheels
  ctx.fillStyle = paint; ctx.fillRect(-56 * k, -12 * k, 112 * k, 10 * k);                                                // fenders
  ctx.fillStyle = '#2a2826'; ctx.fillRect(-12 * k, -14 * k, 24 * k, 26 * k);                                             // engine and seat
  ctx.fillStyle = R.top; ctx.fillRect(-16 * k, -50 * k, 32 * k, 38 * k);                                                 // rider's back
  ctx.fillStyle = R.hat; ctx.beginPath(); ctx.arc(0, -62 * k, 13 * k, 0, Math.PI * 2); ctx.fill();                      // helmet
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  // The needle, and the reading
  const t = (-90 - clamp(roll, -60, 60)) * deg, over = Math.abs(roll) > WN;
  ctx.strokeStyle = over ? '#ffb02e' : '#f2eee4'; ctx.lineWidth = Math.max(1.5, r * 0.05); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + Math.cos(t) * r * 0.55, cy + Math.sin(t) * r * 0.55); ctx.lineTo(cx + Math.cos(t) * r * 0.92, cy + Math.sin(t) * r * 0.92); ctx.stroke();
  ctx.fillStyle = over ? '#ffb02e' : '#d8d4c8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(r * 0.26)}px "Barlow Condensed", Impact, sans-serif`;
  ctx.fillText(`${Math.round(Math.abs(roll))}°${Math.abs(roll) >= 1 ? (roll > 0 ? ' L' : ' R') : ''}`, cx, cy + r * 0.82);
  ctx.font = `${Math.round(r * 0.14)}px "IBM Plex Mono", monospace`; ctx.fillStyle = '#8c8170'; ctx.fillText('ROLL', cx, cy - r * 0.42);
  if (S.tip && S.tip.phase === 'rise') {   // lying there: how to stand it up, and how far along it is
    const w = r * 2.6, y = cy + r * 1.3, h = r * 0.14;
    ctx.fillStyle = '#f2eee4'; ctx.font = `700 ${Math.round(r * 0.28)}px "Barlow Condensed", Impact, sans-serif`; ctx.fillText(`HOLD ${keyLabel('left')} OR ${keyLabel('right')} TO STAND IT UP`, cx, y);
    ctx.fillStyle = 'rgba(12,12,12,0.8)'; ctx.fillRect(cx - w / 2, y + r * 0.2, w, h);
    ctx.fillStyle = '#ffb02e'; ctx.fillRect(cx - w / 2, y + r * 0.2, w * S.tip.p, h);
  }
  ctx.restore();
}
// A real rollover: the machine seen end-on is a rigid outline (every part's corners and the wheels, rider included) with its
// weight at cg, and it flies, bounces and rolls on that outline under gravity. The tires let go, so as the heading keeps
// turning the machine slides sideways, and the ground's friction at the contact point is what spins it over, more of it the
// faster it was going; that friction also slows it down. Once still it stays down until you hold a steering key, which slowly stands it up (let go and it sinks back), turning on
// its outline so nothing sinks into the ground. S.tip holds the state; the body's frame reads S.sb.tilt, tv and dz (rigidPlane).
function tipHull() {
  const sh = CARS[CFG.body].shape, w = sh.track + sh.tw, d = (CFG.r || 0.3) * 2, pts = [[-w, 0], [w, 0], [-w, d], [w, d]];
  for (const q of sh.parts) for (const v of [q[3], q[4]]) for (const z of [q[5], q[6]]) pts.push([v, z]);
  return pts;
}
function startTip(dir) {
  if (S.tip || !S.sb) return;
  const B = S.sb, a = (B.tilt || 0) * dir > 0 ? B.tilt : 0, sp = Math.abs(S.v), cg = (CFG.cgH || 0.5) + 0.2;
  const rv = (a ? B.tv : 0) + cg * Math.sin(a), up = a ? B.dz : 0;   // (the weight's place is the machine's place from here on)
  S.x -= Math.sin(S.h) * rv; S.y += Math.cos(S.h) * rv;
  S.tip = {phase: 'tumble', a, w: dir * clamp(1.2 + sp * 0.12, 1.5, 9), h: up + cg * Math.cos(a), vz: 0, t: 0, still: 0, thump: 0, hull: tipHull(), cg};
  S.vy += dir * sp * 0.25;
  S.aloft = false; S.hz = 0; S.vz = 0; S.rollV = 0; S.rollW = 0;
  Object.assign(S, {engineOn: false, rpm: 0, gear: 0, ww: S.v}); S.crashes++; damageBody(6); sfx('knock');
  S.tipCam = VIEW === 'cockpit' || VIEW === 'bumper'; if (S.tipCam) { S.tipView = VIEW; VIEW = 'chase'; camS = null; }   // (watch it from outside; it goes back after)
  log('Rolled it!', 'bad');
}
// The height of the weight over the ground when the outline's lowest point touches it, at this angle
function tipRest(T) {
  const ca = Math.cos(T.a), sa = Math.sin(T.a); let m = 1e9;
  for (const p of T.hull) m = Math.min(m, -p[0] * sa + (p[1] - T.cg) * ca);
  return -m;
}
function tipStep(dt) {
  const T = S.tip, K2 = 0.2, MU = 0.65, gz = elev(S.x, S.y);   // (K2: the roll inertia over the mass)
  S.gzP = gz; S.vgS = 0;
  T.t += dt; T.thump -= dt;
  if (T.phase === 'tumble') {
    const n = Math.ceil(dt * 480), d = dt / n; let touch = false;
    for (let i = 0; i < n; i++) {
      T.vz -= 9.81 * d; T.h += T.vz * d; T.a += T.w * d;
      const ca = Math.cos(T.a), sa = Math.sin(T.a); let m = 1e9, cv = 0, cz = 0;
      for (const p of T.hull) { const z = -p[0] * sa + (p[1] - T.cg) * ca; if (z < m) { m = z; cz = z; cv = p[0] * ca + (p[1] - T.cg) * sa; } }
      if (T.h + m >= 0) continue;
      T.h = -m; touch = true; T.w *= 1 - 1.5 * d;
      const Vn = T.vz - T.w * cv, Vt = S.vy + T.w * cz;
      if (Vn >= 0) continue;
      const jn = -(1 + (Vn < -1.5 ? 0.25 : 0)) * Vn / (1 + cv * cv / K2);
      T.vz += jn; T.w -= jn * cv / K2;
      const jt = clamp(-Vt / (1 + cz * cz / K2), -MU * jn, MU * jn);
      S.vy += jt; T.w += jt * cz / K2;
      S.v -= Math.sign(S.v) * Math.min(Math.abs(S.v), MU * jn);   // scraping along
      if (Vn < -2.5 && T.thump <= 0) {
        T.thump = 0.12; damageBody((-Vn - 2.5) * 0.5); sfx('clunk');
        if (AU) burst(0.16, 95, 0.7, Math.min(1.1, -Vn * 0.15), 'lowpass');
        if (!SHOWCASE) for (let k = 0; k < 10; k++) { const q = Math.random() * 6.28; DUST.push({x: S.x + Math.cos(q) * 0.7, y: S.y + Math.sin(q) * 0.7, z: 0.15, vx: Math.cos(q) * (1 + Math.random() * 3), vy: Math.sin(q) * (1 + Math.random() * 3), vz: 0.5 + Math.random() * 1.5, life: 1}); }
      }
    }
    S.r *= 1 - Math.min(1, dt * (touch ? 3 : 0.5));
    if (touch && Math.abs(T.w) < 0.3 && Math.abs(T.vz) < 0.4 && Math.hypot(S.v, S.vy) < 1) T.still += dt; else T.still = 0;
    if (T.still > 0.3 || T.t > 7) { T.phase = 'rest'; T.t = 0; }
  } else {
    S.v = S.vy = S.r = 0;
    if (T.phase === 'rest' && T.t > 0.6) {
      T.phase = 'rise'; T.t = 0; T.p = 0; T.tell = 0; T.from = T.a; T.to = Math.round(T.a / (2 * Math.PI)) * 2 * Math.PI;
      T.dur = clamp(1.5 + Math.abs(T.to - T.from) / 0.4, 2.5, 7);
      if (Math.abs(T.to - T.from) < 0.35) { T.p = 1; T.a = T.to; T.landed = true; }   // it came to rest on its wheels (a full roll round, or it never got past its side): nothing to pick up
    }
    if (T.phase === 'rise' && !T.landed) {   // hold either steering key to heave it up; let go and it sinks back to where it lay
      const held = TOUCH.st || KEYS.KeyA || KEYS.KeyD || KEYS.ArrowLeft || KEYS.ArrowRight;
      T.p = clamp(T.p + (held ? dt / T.dur : -dt / (T.dur * 0.5)), 0, 1);
      T.tell -= dt; if (!held && T.p === 0 && T.tell <= 0) { T.tell = 6; log('Hold {k:left} or {k:right} to stand it back up.', 'bad'); }
      const k = T.p; T.a = T.from + (T.to - T.from) * k * k * (3 - 2 * k);
    }
    T.h = tipRest(T); T.vz = 0;
  }
  S.ww = S.v;
  rideStep(dt);
  const B = S.sb;
  S.wh = (S.wh || 0) * (1 - Math.min(1, dt * 2.5)); S.whV = 0; B.wh = S.wh;   // (out of a wheelie, the nose drops as it falls)
  B.tilt = T.a; B.tv = -T.cg * Math.sin(T.a); B.dz = gz + T.h - T.cg * Math.cos(T.a) - B.oz;
  S.roll = -wrapA(T.a) * 180 / Math.PI;   // (the inclinometer follows it round)
  if (T.phase === 'rise' && T.p >= 1) {
    S.tip = null; S.roll = 0; S.rollV = 0; S.rollP = 0; S.rollW = 0; B.tilt = 0; B.tv = 0; B.dz = 0; B.zv -= 0.5; sfx('clunk');
    if (S.tipCam) { VIEW = S.tipView || 'cockpit'; camS = null; }
    log(T.landed ? 'Rolled right over and landed on its wheels! It stalled: press {k:crank} to start it.' : 'Back on its wheels. It is in neutral: press {k:crank} to start it.', 'ok');
  }
}
// Air time and suspension. The ground is only a height under the car, so leaving it is a matter of looking ahead: if a tenth
// of a second from now the ground will be further below than gravity can pull the car (a lip, a crest), it is airborne,
// with most of the climb it had. In the air S.zc is its real height, S.hz how far that is over the ground (which can fall away
// faster than it falls), there is no grip, and the body keeps its own angle, the nose slowly dropping. Coming down, the
// springs take it. S.sb is the body riding those springs: its height, pitch and roll chasing the ground under the wheels,
// as a damped spring with bump stops, while the wheels stay on the ground within their travel (see rigidPlane, glcBox).
// The front and rear axle positions of a shape, [rear, front]. A horse has no wheels (an empty axle list, and Math.max of
// nothing is -Infinity, which turned its ride height into NaN and froze the game), so it stands on its legs instead
function axleSpan(sh) {
  const ax = sh && sh.axles;
  if (!ax || !ax.length) return sh && sh.noWheels ? [-0.7, 0.62] : [-1.3, 1.3];
  return [Math.min(...ax), Math.max(...ax)];
}
function groundPlane(b) {
  const C = CARS[b] || {}, sh = C.shape || C.sideShape, [uR, uF] = axleSpan(sh), tr = (sh && sh.track) || 0.8;
  const c = Math.cos(S.h), s = Math.sin(S.h), g = (u, v) => elev(S.x + c * u - s * v, S.y + s * u + c * v);
  const ef = g(uF, 0), er = g(uR, 0), gu = (ef - er) / (uF - uR);
  return {oz: er - uR * gu, gu, gv: (g(0, tr) - g(0, -tr)) / (2 * tr)};
}
function airStep(dt) {
  if (S.tip) return tipStep(dt);
  const c = Math.cos(S.h), sn = Math.sin(S.h), wx = S.v * c - S.vy * sn, wy = S.v * sn + S.vy * c, gz = elev(S.x, S.y);
  const vg = clamp((gz - (S.gzP ?? gz)) / dt, -30, 30);   // how fast the ground under the car is rising, smoothed over a few steps
  S.gzP = gz; S.vgS = (S.vgS ?? vg) + (vg - (S.vgS ?? vg)) * Math.min(1, dt * 40);
  const mxB = CFG.dirtBike;   // (a dirt bike is made to leave the ground: it keeps nearly all of a jump's kick, and its long legs take the landing)
  if (S.hz > 0 || S.vz > 0) {
    if (!S.aloft) { S.aloft = true; S.zc = gz + S.hz; S.airGu = S.sb ? S.sb.gu : 0; S.airRate = 0; }   // (a Roadster's hop)
    S.vz -= 9.81 * dt; S.zc += S.vz * dt; S.hz = S.zc - gz;
    // In the air on a dirt bike the back wheel is a gyro: gas brings the nose up, the brake drops it
    if (mxB) { const aim = (S.thr > 0.5 ? 0.22 : 0) - (S.brake > 0.3 ? 0.75 : 0) - 0.18; S.airRate += (aim - S.airRate) * Math.min(1, dt * 5); if (Math.abs(S.airGu) > 0.55 && S.airRate * S.airGu > 0) S.airRate = 0; }
    S.airGu += S.airRate * dt;
    if (S.hz <= 0) landed(clamp(S.vgS - S.vz, 0, 30));
  } else if (Math.hypot(wx, wy) > 6 && !S.hover) {
    const za = elev(S.x + wx * 0.1, S.y + wy * 0.1);
    if (za < gz + S.vgS * 0.1 - 0.049 - 0.06) {   // the ground drops away faster than gravity: off it goes
      // (the springs soak up part of the kick, and no lip throws it faster than 6 m/s)
      S.aloft = true; S.zc = gz + 0.001; S.hz = 0.001; S.vz = Math.min(mxB ? 8 : 6, S.vgS > 0 ? S.vgS * (mxB ? 0.95 : 0.75) : S.vgS); S.airGu = S.sb ? S.sb.gu : S.vgS / Math.max(6, Math.hypot(wx, wy));
      S.airRate = -clamp(1.8 / Math.hypot(wx, wy), 0.04, 0.45);   // the front wheels leave first, so the nose tips down, slower the faster you go
    }
  }
  rideStep(dt);
}
function landed(hit) {
  S.hz = 0; S.vz = 0; S.aloft = false; S.emptyTold = false;
  if (S.sb) S.sb.pv = (S.sb.pv || 0) - hit * 0.06;
  S.bzv = (S.bzv || 0) - hit * 0.05;
  S.pitchV -= hit * 0.03;
  if (hit > 2) { sfx('clunk'); if (AU) burst(0.16, 95, 0.7, Math.min(1.1, hit * 0.1), 'lowpass'); }
  if (hit > (CFG.dirtBike ? 12 : 9)) { damageBody((hit - 9) * 1.2); if (hit > 12) log('Hard landing!', 'bad'); }
  if (isTrailMap() && TRAIL_ZW - elev(S.x, S.y) > 0.05) { S.inWater = true; bigSplash(clamp(hit / 8, 0.35, 1), TRAIL_ZW - elev(S.x, S.y)); }   // down into a river
  else if (onDirt() && hit > 1.5 && !SHOWCASE) for (let k = 0; k < Math.min(24, hit * 3); k++) { const a = Math.random() * 6.28; DUST.push({col: isOffMap() ? OFFROAD[MAP_KIND].dust : undefined, x: S.x + Math.cos(a) * 1.4, y: S.y + Math.sin(a) * 1.4, z: 0.15, vx: Math.cos(a) * (1 + Math.random() * 3), vy: Math.sin(a) * (1 + Math.random() * 3), vz: 0.5 + Math.random() * 1.5, life: 1}); }
  if (CFG.trikeTips && (CFG.dirtBike ? hit > 12.5 || (hit > 8 && Math.abs(S.vy) > 2.5) : hit > 10 || (hit > 6 && Math.abs(S.vy) > 1.5))) startTip(S.vy < 0 ? -1 : 1);   // a three-wheeler lands badly
}
// The body on its springs: stiffer with sport suspension, softer and longer on a car with its own CFG.travel
// How far a vehicle's body leans in a corner, in radians per g of cornering: more the higher its center of gravity
// (0.02 + 0.08 x cgH: a low sports car about 3 degrees a g, a sedan 3.4, a tall truck or SUV 4.5-5), or its own
// bodyRoll (Bill's truck on its leaf springs, 0.1). None for the three-wheelers and bikes (they lean on their own,
// trikeStep) or the horse and buggy.
function bodyRollOf(C) {
  if (!C || C.trikeTips || C.horse || (C.shape && (C.shape.trike || C.shape.bike))) return 0;
  return C.bodyRoll ?? 0.02 + 0.08 * (C.cgH ?? 0.8);
}
function rideStep(dt) {
  const T = groundPlane(CFG.body), tr = CFG.travel || [0.14, 0.2], soft = CFG.travel ? 0.55 : 1, sp = 1 / (CFG.suspPitch || 1);
  if (!S.sb) S.sb = {oz: T.oz, zv: 0, gu: T.gu, pv: 0, gv: T.gv, rv: 0};
  const B = S.sb;
  if (S.aloft && S.hz > 0.02) {   // in the air it just flies, its wheels hanging
    B.oz = S.zc; B.zv = S.vz; B.gu = S.airGu; B.pv = S.airRate; B.rv *= 1 - Math.min(1, dt * 2); B.gv += B.rv * dt; B.T = T;
    return;
  }
  const k = 170 * soft * sp, d = 15.5 * Math.sqrt(soft * sp), kA = 210 * soft * sp, dA = 19 * Math.sqrt(soft * sp);
  // Leaf springs (Bill's truck): little damping in pitch, so the body keeps bouncing after a bump and the back end hops
  const dP = CFG.leafHop ? dA * 0.5 : dA;
  // Body roll in corners (CFG.bodyRoll, radians per g, from bodyRollOf): the body leans to the outside of the turn, on top
  // of the ground's slope; stiffer suspension parts hold it flatter (suspPitch 0.7 / 0.5 / 0.35)
  const rollT = T.gv + (CFG.bodyRoll || 0) * (CFG.suspPitch || 1) * clamp(S.v * S.r / 9.81, -1.2, 1.2);
  // (damped against how fast the ground itself is moving, or a long hill would leave the body riding high or low on it)
  const P = B.T || T, vz = clamp((T.oz - P.oz) / dt, -30, 30), vp = clamp((T.gu - P.gu) / dt, -8, 8), vr = clamp((T.gv - P.gv) / dt, -8, 8);
  B.T = T;
  B.zv += (k * (T.oz - B.oz) - d * (B.zv - vz)) * dt; B.oz += B.zv * dt;
  B.pv += (kA * (T.gu - B.gu) - dP * (B.pv - vp)) * dt; B.gu += B.pv * dt;
  B.rv += (kA * (rollT - B.gv) - dA * (B.rv - vr)) * dt; B.gv += B.rv * dt;
  // The bump stops: it can only sink or lift so far, and only lean so far from the ground
  if (B.oz < T.oz - tr[0]) { B.oz = T.oz - tr[0]; B.zv = Math.max(B.zv, 0); } else if (B.oz > T.oz + tr[1]) { B.oz = T.oz + tr[1]; B.zv = Math.min(B.zv, 0); }
  const lean = tr[1] * 0.8; B.gu = clamp(B.gu, T.gu - lean, T.gu + lean); B.gv = clamp(B.gv, T.gv - lean, T.gv + lean);
  // The rear axle on its leaves kicks the back of the body up over bumps (a sudden jump in how fast the ground under
  // the rear wheels is rising, or the random knocks of rough ground in physics), which the light pitch damping above
  // lets bounce. Only the jump counts: a steady climb rises at a steady rate (it used to count the rate itself, so
  // accelerating up a hill kicked every step and jacked the tail up against its stops)
  if (CFG.leafHop) {
    const rise = (T.oz - P.oz) / dt - (T.gu - P.gu) / dt * (CFG.b || 1.3), jump = rise - (B.riseP ?? rise);
    B.riseP = rise;
    if (jump > 0.6) B.pv -= Math.min(jump, 4) * 0.12;
  }
}
// The semi's trailer follows its kingpin like a towed wagon: the point midway between its tandem axles (S.trl) is pulled
// straight toward the kingpin, staying SEMI_TRAILER.L behind it, so it cuts inside on a turn and swings round when you back
// up. Past 85 degrees to the tractor it jackknifes against the cab and is held there.
const SEMI_TRAILER = {kg: 27000, L: 12.45, pinU: -3.15};
// The story's car trailer (409-trailer.js) uses the same code with its own numbers in S.trk; the semi leaves S.trk unset.
const trlOf = () => S.trk || SEMI_TRAILER;
function trailerHitch() { const u = trlOf().pinU; return {x: S.x + Math.cos(S.h) * u, y: S.y + Math.sin(S.h) * u}; }
function trailerStep(dt) {
  const H = trailerHitch(), L = trlOf().L;
  if (!S.trl) S.trl = {x: H.x - Math.cos(S.h) * L, y: H.y - Math.sin(S.h) * L};
  let dx = H.x - S.trl.x, dy = H.y - S.trl.y, d = Math.hypot(dx, dy) || 1;
  let th = Math.atan2(dy, dx);
  const rel = wrapA(S.h - th), lim = trlOf().lim || 85 * Math.PI / 180;
  if (Math.abs(rel) > lim) {
    th = S.h - Math.sign(rel) * lim;
    if (!S.jackT || S.t - S.jackT > 3) { S.jackT = S.t; log('Jackknifed! Pull forward to straighten the trailer out.', 'warn'); }
  }
  S.trl.x = H.x - Math.cos(th) * L; S.trl.y = H.y - Math.sin(th) * L; S.trlH = th;
  if (S.trk) hlPull(dt, th);
}   // rad of lock past the tires' grip limit at speed (see the steering in physics)
// A sliding tire's grip: 'over' is how far past its peak the slip is (1 at the peak); the grip eases down from 1 to
// 1 - SLIDE_DROP over the next 'span' times the peak's slip (dirt and snow tread lose less of it, slicks a little more:
// CFG.slideDrop)
const SLIDE_DROP = 0.08;
let SLIDE_NOW = SLIDE_DROP;
function slideK(over, span) {
  if (!(over > 1)) return 1;
  const k = Math.min(1, (over - 1) / span);
  return 1 - SLIDE_NOW * k * k * (3 - 2 * k);
}
// A tire grips about 10% harder along the car (pulling away, braking) than across it (cornering), as real tires do
const LONG_MU = 1.1;
// Launch bite (a car's launchGrip, 1 for most): how much harder still the driven tires pull at their best slip on dry
// pavement, going straight. Tall, soft tires under a big engine squat and dig in off the line far better than they corner,
// so a skidpad figure alone (which sets muR) leaves such a car short of traction. Never past a drag slick's grip, so
// stickier tires from the shop add less of it.
const LAUNCH_MU = 1.4;
// Drag slicks (CFG.dragMu): the same bite, up to what warm drag rubber really pulls in a straight line, whatever the car
const launchBite = () => CFG.dragMu ? Math.max(1, CFG.dragMu / (CFG.muR * LONG_MU)) : Math.min(CFG.launchGrip || 1, Math.max(1, LAUNCH_MU / CFG.muR));
// How hard a car brakes on its tires (m/s/s, full pedal, dry): 95% of its tires' grip, so stopping follows the tires,
// a little harder than the car corners as on real cars (from 60 mph, counting the pedal going down: the old pickup on
// its skinny tires about 180 ft, an AE86 160, a C8 120)
const brakeBase = () => 0.95 * 9.81 * (CFG.muF + CFG.muR) / 2;
const brakeEase = d => d - Math.min(0.43 * S.brake * S.brake, 0.19 * d);
// Steering speeds at the road wheels, radians a second: winding on (full lock, 0.5, in about 0.7 s) and unwinding
// Tire wear scale on the raw formula below. 0.16 makes a set last 2.5 times as long as 0.4 did (the user: "i want tires to last longer").
const TIRE_LIFE = 0.16;
const STEER_RATE = 0.72, STEER_UNWIND = 1.5, STEER_COUNTER = 2.4, DRIFT_EXTRA = 0.07;
function physics(dt) {
  if (isWorld() && !LOC) return worldPhysics(dt);   // the open world: run the step in the car's own region
  S.t += dt;
  draftStep(dt);   // the hole in the air behind another car (094)
  if (CFG.lowRange) lowRangeStep();
  if (isTrailMap() && !S.finished) trailStep(dt);
  if (isOffMap() && !S.finished) offStep(dt);   // the off-road trails' surfaces, water and obstacles (175)
  carLiftStep(dt);
  trikeStep(dt);
  // On the banked speedway: the slope across the car (tan of its angle, + when the ground rises to the right) pulls it down
  // the bank, and a car cornering on the banking is pressed into it, so its tires grip harder (N = g cos + a sin)
  let bankLat = 0, bankGrip = 1;
  if (isOvalMap() && S.hz <= 0.02) {
    const e = 0.5, gx = (elev(S.x + e, S.y) - elev(S.x - e, S.y)) / (2 * e), gy = (elev(S.x, S.y + e) - elev(S.x, S.y - e)) / (2 * e);
    const right = gx * -Math.sin(S.h) + gy * Math.cos(S.h), tn = Math.hypot(gx, gy), cs = 1 / Math.sqrt(1 + tn * tn);
    bankLat = -9.81 * right * cs;
    bankGrip = clamp(cs + Math.abs(S.v * S.r) / 9.81 * tn * cs, 0.8, 1.6);
  }
  if (isMxMap() && !(S.hz > 0.02)) bankGrip = 1 + 0.3 * mxBerm(S.x, S.y);   // up on a motocross berm the ground leans into the bend with you
  // Loose ground (dirt, gravel, grass): the grip wanders as the surface changes under the tires (S.gw, a smoothed random
  // swing of about 7% either way), ruts and stones nudge the car about (S.rut, a little yaw), and the body bounces
  const loose = onDirt() && S.hz <= 0.02 && Math.abs(S.v) > 1;
  SLIDE_NOW = (CFG.slideDrop ?? SLIDE_DROP) * (loose ? 0.5 : 1);   // (loose gravel builds and keeps its grip progressively)
  if (loose) {
    const sp = clamp(Math.abs(S.v) / 18, 0, 1.3), k = Math.min(1, dt * 7);
    S.gw = (S.gw || 0) + ((Math.random() * 2 - 1) * 0.12 - (S.gw || 0)) * k;
    S.rut = (S.rut || 0) + ((Math.random() * 2 - 1) - (S.rut || 0)) * Math.min(1, dt * 5);
    S.r += S.rut * 0.35 * sp * dt * (CFG.trikeTips ? 0.4 : 1);
    S.pitchV += (Math.random() - 0.5) * 0.9 * sp * dt * 60 * 0.02;
    // Individual bumps at random moments (stones, ruts, washboard patches): the gaps, sizes and sides all vary, mostly
    // small knocks with now and then a big one. Each kicks the body up (S.bz, a damped spring the cab's eye follows),
    // tips the nose, nudges the tail and shoves the eye sideways (S.bl).
    S.bumpT = (S.bumpT || 0) - dt * (0.5 + sp);
    if (S.bumpT <= 0) {
      S.bumpT = 0.04 + Math.random() ** 1.6 * 0.5;
      const m = Math.random() ** 3 * (Math.random() < 0.08 ? 1.8 : 1), side = Math.random() < 0.5 ? -1 : 1, tk = CFG.trikeTips ? 0.5 : 1;
      S.bzv = (S.bzv || 0) + (0.03 + m * 0.3) * sp * (0.6 + Math.random() * 0.8);
      S.blv = (S.blv || 0) + side * (0.01 + m * 0.2) * sp * Math.random();
      S.pitchV += (Math.random() - 0.45) * (0.15 + m * 1.2) * sp;
      S.rut = clamp((S.rut || 0) + side * m * 1.1 * tk, -1.5, 1.5);
      // Leaf springs: the bigger knocks throw the light back end up (nose down), and the body bounces on afterward
      if (CFG.leafHop && S.sb && m > 0.15) S.sb.pv -= (0.08 + m * 0.5) * sp;
    }
  } else S.gw = 0;
  S.bzv = ((S.bzv || 0) + (-(S.bz || 0) * 190 - (S.bzv || 0) * 15) * dt); S.bz = (S.bz || 0) + S.bzv * dt;   // the springs settle
  S.blv = ((S.blv || 0) + (-(S.bl || 0) * 140 - (S.blv || 0) * 13) * dt); S.bl = (S.bl || 0) + S.blv * dt;
  const air = S.hz > 0.02 || !!S.tip, SG = air ? 0 : surfGrip() * bankGrip * (1 + clamp(S.gw || 0, -0.07, 0.07));   // in the air the tires have nothing to grip
  // (and each axle's tires by their heat, 096: SGF and SGR, SGD for the driven wheels)
  tireHeatGrip();
  const SGF = SG * S.tkF, SGR = SG * S.tkR;
  camStep(dt);
  hybridStep(dt);
  if (CFG.horse) horseStride(dt);
  const K = KEYS;
  if (K.KeyK) {
    if (THR_HOLD === null) THR_HOLD = S.thr;
    THR_HOLD = Math.max(0, THR_HOLD - dt * 0.35);
  }
  if (K.KeyJ) {
    if (CLU_HOLD === null) CLU_HOLD = S.clutch;
    CLU_HOLD = Math.max(0, CLU_HOLD - dt * 0.25);
  }
  const brT = (K.KeyS || K.ArrowDown) ? 1 : TOUCH.brk;
  if (brT) THR_HOLD = null;
  const thrT = (K.KeyW || K.ArrowUp) ? 1 : (THR_HOLD !== null ? THR_HOLD : TOUCH.thr);   // (TOUCH: the on-screen pedals and steering, 295)
  const clT = (K.ShiftLeft || K.ShiftRight || K.KeyC) ? 1 : (CLU_HOLD !== null ? CLU_HOLD : TOUCH.clu);
  const stT = (TOUCH.st || (((K.KeyD || K.ArrowRight) ? 1 : 0) - ((K.KeyA || K.ArrowLeft) ? 1 : 0))) * (S.ball ? 0.5 : 1);   // (Boom's ball steers only half as well)

  // Pedals travel at fixed speed, so the clutch bite window takes real timing to hit
  const DS = k => (SETTINGS[k] || 100) / 100;   // driver settings: pedal and steering speeds, 100% as standard
  S.thr = approach(S.thr, thrT, dt * (thrT ? 3 : 5) * (PAD.live ? 2 : 1) * DS('thrRate'));
  S.brake = approach(S.brake, brT, dt * (brT ? 3 : 6) * (PAD.live ? 2 : 1) * DS('brakeRate'));
  // The clutch is slow and careful at pulling-away speeds, and quicker once you are moving: above 10 mph
  // (4.5 m/s) it travels about three times as fast, eased in over 2 mph so the change is not abrupt
  const cluRate = 1.2 + 2.4 * clamp((Math.abs(S.v) - 4.47) / 0.9, 0, 1);
  if (footOn()) footStep(dt); else S.clutch = approach(S.clutch, clT, dt * cluRate * DS('clutchRate'));
  boxStep(dt);
  if (S.grinding) {
    damageEngine(0.3 * dt);   // the teeth chew each other: a little wear on the drivetrain every second it grinds
    const want = S.grindG === -1 ? 'reverse' : 'gear ' + S.grindG;
    if (S.clutch >= 0.8) { S.gear = S.grindG; S.grinding = false; S.lurchG = S.grindG; sfx('clunk'); log('Clutch in. Into ' + want + '.'); }
    // Revs alone are not enough: the gear has to turn the same way the car is rolling. Reverse never meshes while the
    // car rolls forward (nor a forward gear while it rolls back), however well the revs match the road speed.
    else if (S.gear === 0 && Math.abs(S.rpm - rpmInGear(S.grindG)) < 150 && rollsWith(S.grindG)) { S.gear = S.grindG; S.grinding = false; S.lurchG = S.grindG; sfx('clunk'); log('Revs matched. Into ' + want + '.'); }
    else if (S.gear !== 0) S.grinding = false;
  }
  // Three-wheelers have a very short wheelbase, so the same bar angle turns them far harder than a car: at speed the bars
  // turn slower and less far (half by 22 mph), so a tap of the key is a nudge, not a lunge past the tires' grip
  const tk = CFG.trikeTips ? (S.wh > 0.06 ? 0.3 : 1) / (1 + Math.abs(S.v) / 10) : 1;   // (front wheel up: hardly any steering)
  // Cars: full lock at every speed, at the same rate (the lock used to shrink with speed and the wheel slow down, which
  // made turning at speed nearly impossible; removed 2026-12-10 at the user's request)
  const lockMax = 0.5;
  let rateK = 1;
  // Manual steering (Bill's truck): no power assist, so at a crawl the wheel takes real effort and turns slowly
  // (40% of the usual speed parked, back to normal by about 25 mph)
  if (CFG.heavySteer) rateK *= 0.4 + 0.6 * Math.min(1, Math.abs(S.v) / 11);
  // Steering at a human pace (cars): a hand on a real wheel winds it on at up to about 570 degrees a second, so full
  // lock takes about 0.7 s (STEER_RATE, at the road wheels). A key press starts gently and speeds up over the first 0.3 s
  // it is held (S.stHold), so a short tap is a small correction and a long press a full turn. Letting go, or steering
  // back across the center to catch a slide, the wheel unwinds quickly, helped by the tires' own self-centering.
  // Three-wheelers, bikes and animals keep their own quick bars and reins.
  // A motorcycle steers by leaning, and nobody leans it further than they think the tires will take: a key held down asks
  // for the hardest turn the grip allows at this speed (BIKE_TURN of it), eased in over about a third of a second, and
  // the bars go as far as that turn needs (the bike's own geometry, v squared over the corner, plus the tires' slip). So
  // steering alone never drops it; steering and a fistful of brake or throttle together still can.
  if (CFG.trikeTips && CARS[CFG.body].shape.bike) {
    const loose = onDirt(), ay = Math.max(2, 9.81 * CFG.muR * surfGrip() * Math.min(S.tkF, S.tkR) * bankGrip * (loose ? 0.97 : BIKE_TURN)), v2 = Math.max(1, S.v * S.v);
    const most = Math.min(lockMax, CFG.wb * ay / v2 + 0.034 * ay / 9.81) * (S.wh > 0.06 ? 0.3 : 1), tgt = stT * most, back = stT === 0 || tgt * S.steer < 0;
    S.steer = approach(S.steer, tgt, dt * Math.max(most, Math.abs(S.steer)) / (back ? 0.22 : 0.36) * DS('steerRate'));
  } else if (CFG.trikeTips || CFG.horse) S.steer = approach(S.steer, stT * lockMax * tk, dt * 1.4 * DS('steerRate') * tk * rateK);
  else {
    const dirK = Math.sign(stT);
    if (dirK !== 0 && dirK === S.stDir) S.stHold = (S.stHold || 0) + dt; else { S.stHold = 0; S.stDir = dirK; }
    const unwind = dirK === 0 || dirK * S.steer < -0.005 || (TOUCH.st !== 0 && Math.abs(stT) * lockMax < Math.abs(S.steer));   // (back toward the center)
    let rate = unwind ? STEER_UNWIND : STEER_RATE * (PAD.live && TOUCH.st ? 1 : 0.25 + 0.75 * Math.min(1, S.stHold / 0.3));
    // Drifting: while the tail is out (rear slip past about 4 degrees), a key steering toward where the front of the car
    // is going is a countersteer, and a driver's hands flick the wheel that way far quicker than they wind it into a
    // bend (STEER_COUNTER, at once, no slow start). A key is all or nothing, so holding it does not go to full lock,
    // which would throw the car into a slide the other way: the wheels aim where the front axle is travelling plus a few
    // degrees (DRIFT_EXTRA), and that aim follows the slide as it grows or dies away. (2026-12-20, from "make drifting
    // better": the countersteer used to start at a quarter of the steering speed and arrive after the car had spun)
    let tgt = dirK ? stT * lockMax : 0;
    if (dirK !== 0 && Math.abs(S.v) > 4 && !S.lockF) {
      const vx = Math.max(Math.abs(S.v), 1), aR = Math.atan2(S.vy - CFG.b * S.r, vx) * Math.sign(S.v), fT = Math.atan2(S.vy + CFG.a * S.r, vx) * Math.sign(S.v);
      if (Math.abs(aR) > 0.07 && dirK * fT > 0.02 && Math.sign(aR) === Math.sign(fT)) {
        const k = clamp((Math.abs(aR) - 0.07) / 0.08, 0, 1);
        rate = Math.max(rate, STEER_RATE + (STEER_COUNTER - STEER_RATE) * k);
        tgt = dirK * Math.min(lockMax, Math.abs(fT) + DRIFT_EXTRA) * (Math.abs(stT) || 1);
      }
    }
    // Hands off the wheel while the tail is sliding, the caster turns the front wheels toward where the front of the car
    // is actually going (the wheel spins into the slide by itself, as on a real car): a partial countersteer that grows as
    // the rear slides further past its grip (rear slip angle past about 3.5 degrees)
    let selfT = 0;
    if (dirK === 0 && Math.abs(S.v) > 5 && !S.lockF) {
      const vx = Math.max(Math.abs(S.v), 1), aR = Math.abs(Math.atan2(S.vy - CFG.b * S.r, vx));
      selfT = clamp(clamp((aR - 0.06) / 0.1, 0, 1) * Math.atan2(S.vy + CFG.a * S.r, vx) * Math.sign(S.v), -lockMax, lockMax);
    }
    S.steer = approach(S.steer, dirK ? tgt : selfT, dt * rate * DS('steerRate') * rateK);
  }
  // The wheel in the cab is geared straight to the front wheels (STEER_RATIO turns of the rim per turn of the wheels), so
  // it always shows exactly where they point (it used to chase them at a rate that slowed with speed and fell far behind)
  // (A bent front corner leaves the wheel sitting up to 13 degrees off center and trembling a little at speed; the car
  // itself still goes straight: dentState, 143)
  const FX = dentFx();
  S.swA = S.steer * STEER_RATIO + FX.bent * (0.23 + 0.02 * clamp(Math.abs(S.v) / 25, 0, 1) * Math.sin(S.t * 41));

  if (S.cranking > 0) {
    S.cranking -= dt;
    if (S.cranking <= 0) {
      S.cranking = 0;
      if (S.fuel <= 0 && !CFG.electric) log('It cranks and cranks. The tank is empty.', 'bad');
      else if (S.crankCatch) { S.engineOn = true; S.rpm = Math.max(CFG.idle * starterOf().flare, idleRpm() * 1.12); log('Engine running.', 'ok'); }
      else log('It turns over but does not catch.', 'warn');
      S.crankLimp = false;
    }
  }

  // Bump start: the clutch was pressed, then dropped in gear with the engine off while the wheels are turning it over
  if (S.clutch >= 0.8) S.bumpArm = true;
  if (!CFG.electric && !CFG.auto && !CFG.autoClutch && !S.engineOn && S.fuel > 0 && S.bumpArm && S.gear !== 0 && S.clutch < 0.4 && rpmInGear(S.gear) > 900) {
    S.bumpArm = false; S.cranking = 0; S.crankLimp = false;
    S.engineOn = true; S.rpm = CFG.idle; S.started = true; S.catchT = 0.4; S.v *= 0.92; S.ww = S.v;
    log('Bump start. The engine catches, and the truck bucks.', 'ok');
  }
  const ratio = gearRatio(), aR = Math.abs(ratio);
  // Clutch engagement. Right after a bump start the clutch slips for a moment, so the revs climb rather than snap
  // (An electric car has no clutch: the motor is always connected to the wheels while it is switched on)
  // A centrifugal clutch (the ATC) bites from about 2,400 rpm and is fully in by 3,600, lets go at idle, and opens for a
  // moment on each shift
  if (S.shiftT > 0 && CFG.autoClutch) S.shiftT -= dt;
  const e = CFG.autoClutch ? (S.engineOn ? clamp((S.rpm - 2400) / 1200, 0, 1) * (S.shiftT > 0 ? 0 : 1) : 0) : CFG.electric || CFG.auto ? (S.engineOn ? 1 : 0) : (S.engineOn ? clamp((0.85 - S.clutch) / 0.3, 0, 1) : 0) * (S.catchT > 0 ? 1 - 0.6 * S.catchT / 0.4 : 1);
  if (S.catchT > 0) S.catchT -= dt;
  // A gear that goes in while the revs are out of step with the road lurches the truck toward the matching speed
  if (S.lurchG && e > 0.25) { lurch(S.lurchG); S.lurchG = 0; }
  if (S.lurchRem > 0) { const st = Math.min(S.lurchRem, dt); S.v += S.lurchRate * st; S.ww = S.v; S.lurchRem -= st; }
  const wheelRPM = Math.abs(S.ww) / CFG.r * 60 / (2 * Math.PI) * aR;
  // Free-revving target (neutral or clutch out). Full throttle can climb past redline, so the limiter
  // also works out of gear. While fuel is cut the target falls back below the limit.
  const top = CFG.limiter === false ? CFG.float : CFG.redline;
  const freeT = S.cut ? CFG.redline - 500 : idleRpm() + S.thr * (top + (CFG.limiter === false ? 0 : 250) - idleRpm());

  // Turbo kit: boost builds with revs and throttle after a short lag, and the blow-off valve dumps it when you lift
  // Forced induction. A turbo builds boost with revs and throttle after a lag (quicker with twin turbos) and
  // the blow-off valve dumps it when you lift. A supercharger is belt-driven: boost comes with revs and throttle
  // straight away. A twincharger has both, the supercharger covering the low revs while the turbo spools.
  if ((CFG.turbo || CFG.sc) && S.engineOn) {
    if (CFG.turbo) turboStep(dt); else S.boost = 0;   // (082)
    S.sc = CFG.sc ? S.thr * clamp((S.rpm - 600) / (CFG.redline * 0.75 - 600), 0, 1) : 0;
  } else { S.boost = 0; S.shaft = 0; S.sc = 0; S.bovArm = false; }

  let Fd = 0, Fb = 0;
  S.engT = 0;   // torque the engine is delivering to the drivetrain this step (for its fuel use)
  if (S.engineOn && CFG.electric) {
    // The motor turns with the wheels (nothing in neutral), never stalls and never idles
    S.rpm = aR > 0 ? wheelRPM : 0; S.lugW = 0; S.cut = false; S.ima = 0;
  } else if (S.engineOn && CFG.auto) {
    // Automatic: the torque converter lets the engine run ahead of the transmission. Against a stopped or slow car it can
    // only climb toward its stall speed; once the car catches up the converter couples and the revs follow the wheels.
    if (CFG.cvt) cvtStep(dt); else autoShift(dt);
    // A dual-clutch slips its clutch to pull away (the revs held near 3,000), then locks solid. A torque converter never
    // quite locks: a few percent of slip even at a cruise, more under load, which is part of why it is slower.
    // A CVT's start clutch slips like the dual-clutch's, holding its launch revs, and never slips once it has locked
    const tr = aR > 0 ? wheelRPM * (CFG.dct || CFG.cvt ? 1 : 1 + (CONV_SLIP - 1) * S.thr) : 0;
    const free = idleRpm() + S.thr * ((aR > 0 ? (CFG.dct ? 3000 : CFG.cvt ? CFG.cvt.launch : CFG.stallRpm * converterRev(wheelRPM / Math.max(S.rpm, 1))) : CFG.redline + 250) - idleRpm());
    const target = Math.max(tr, free);
    S.rpm += (target - S.rpm) * Math.min(1, dt * (aR > 0 ? 6 : 2));
    S.rpm = clamp(S.rpm, 0, CFG.redline + 60); S.lugW = 0;
    S.cut = S.cut ? S.rpm > CFG.redline - 200 : S.rpm >= CFG.redline;
  } else if (S.engineOn) {
    // What the drivetrain would pull the engine down to on its own
    const drive = aR > 0 ? e * wheelRPM + (1 - e) * freeT : freeT;
    const target = drive;
    // Free revving is inertia-limited: slow to climb, quicker to fall back when the throttle lifts.
    // Under a load it cannot carry, the engine slows gradually as it labors (lugging) instead of dropping dead.
    const lugging = aR > 0 && e > 0.2 && drive < 480 && target < S.rpm;
    S.lugW = lugging ? clamp((1400 - S.rpm) / 700, 0, 1) : 0; // how hard the engine is laboring
    // A lightweight flywheel (revMul) lets the revs rise and fall faster
    const revRate = lugging ? 1.5 : (e > 0.2 ? (CFG.inertia || 10) : (target > S.rpm ? 1.6 : 2.5)) * (CFG.revMul || 1);
    S.rpm += (target - S.rpm) * Math.min(1, dt * revRate);
    // Free revving is held to the ceiling. In gear the wheels set the revs, so nothing holds them there.
    const ceil = (CFG.limiter === false && aR > 0) ? 12000 : (CFG.limiter === false ? CFG.float + 1000 : top + 60);
    S.rpm = clamp(S.rpm, 0, ceil);
    // Shaky revs: the crank speed wanders more at low revs, and much more while lugging
    const shake = clamp((1500 - S.rpm) / 900, 0, 1) * (lugging ? 320 : 10 + 60 * idleLump() + 200 * (1 - S.health / 100));
    S.rpm = clamp(S.rpm + (Math.random() * 2 - 1) * shake * Math.min(1, dt * 15), 0, ceil);
    // Rev limiter with hysteresis: cut at redline, release 350 rpm lower
    if (CFG.limiter !== false) {
      // Soft limiter: torque ramps down smoothly once revs reach redline and recovers as they fall,
      // so the revs settle on the limit instead of chattering on and off. S.cut marks the moment it bites.
      S.cut = S.cut ? S.rpm > CFG.redline - 200 : S.rpm >= CFG.redline;
    }
    if (aR > 0 && e > 0.25 && S.rpm < 100) stall();
  } else {
    S.rpm = Math.max(0, S.rpm - dt * 2500);
    if (S.cranking > 0 && eslOn() && ESL.stat) S.rpm = ESL.stat.rpm;   // cranking: the tach follows the modeled voice's crank
    S.cut = false;
    S.lugW = 0;
  }
  nosStep(dt);
  // Which way the driven wheels turn (eased through a standstill): the engine's drag works against them, not against the
  // car. In a burnout the car stands still, or creeps back a little, while its wheels spin forward: going by the car, the
  // drag was gone, or pushed the revs up, and an engine with no limiter ran away until it blew.
  const wDir = clamp(S.ww / 0.3, -1, 1);
  if (S.engineOn && aR > 0 && CFG.electric) {
    Fd = evTorque(dt) * 0.95 * ratio / CFG.r;
  } else if (S.engineOn && aR > 0 && CFG.auto) {
    const idleThr = (CFG.idleTq || 0.2) * clamp((idleRpm() + 200 - S.rpm) / 400, 0, 1), thrEff = Math.max(S.thr, idleThr);
    const T = engTorque(thrEff, 1);
    // The converter multiplies torque while it slips and the box loses drive for a moment mid-shift
    const sr = clamp(wheelRPM / Math.max(S.rpm, 1), 0, 1);
    // The converter multiplies torque while it slips (up to 1.9 times at stall, converterMul), passes 86% through its
    // gears (a manual 92%) and loses some of the drive mid-shift (082). The dual-clutch: no multiplication, 94% through, and a
    // shift so quick the drive barely dips.
    // A CVT: no multiplication and no shifts, but the belt and its pump cost more than gears (83% through), so like
    // every self-shifting box it ends up a little slower than the manual
    const mult = CFG.dct || CFG.cvt ? 1 : converterMul(sr), eff = DRIVE_EFF[CFG.dct ? 'dct' : CFG.cvt ? 'cvt' : 'auto'], dip = S.shiftT > 0 && !CFG.cvt ? (CFG.dct ? 0.85 : AUTO_DIP) : 1;
    Fd = (T + (CFG.cvt ? imaTorque(dt, 1) : 0)) * mult * dip * eff * ratio / CFG.r;   // the Insight's IMA motor helps through its CVT too
    // Coasting it drags only once the converter has coupled, and less than a manual
    const overrun = clamp((S.rpm - (idleRpm() + 100)) / 500, 0, 1);
    const dragT = sr * (S.cut ? 1.5 : 0.5 * (1 - thrEff) * overrun) * engDrag();
    Fb = -wDir * dragT * aR / CFG.r;
    S.engT = T - dragT;   // what it delivers past its own drag, for the fuel it burns
  } else if (S.engineOn && aR > 0) {
    // Lugging saps the engine: it makes much less torque while the revs are down and laboring
    // Past the float point the valves stop keeping up: no torque, so the revs fall back to a plateau there
    // (S.rpm trails the wheels by about a tenth of a second, too long for a light bike that spins up in less, so with the
    // clutch home whichever is higher counts)
    const fRpm = e > 0.9 ? Math.max(S.rpm, wheelRPM) : S.rpm, over = CFG.limiter === false ? clamp(1 - (fRpm - CFG.float) / 250, 0, 1) : 1;
    // Idle control: near idle the engine feeds itself a little fuel to hold its speed. Against a biting
    // clutch that is enough to creep the truck along with no gas, more so in the torquey pickup.
    const idleThr = (CFG.idleTq || 0.2) * clamp((idleRpm() + 200 - S.rpm) / 400, 0, 1);
    const thrEff = Math.max(S.thr, idleThr);
    const T = engTorque(thrEff, over) * (CFG.whTrim && S.wh > 0.1 ? 1 - CFG.whTrim * clamp((S.wh - 0.1) / 0.45 + (S.whV || 0) * 0.5, 0, 1.25) : 1);   // (whTrim: a motorcycle's rider eases the gas as the nose comes up)  // limiter or governor: no fuel at all by 50 rpm over redline, below the rev ceiling, so it cannot pull past it
    Fd = (T + imaTorque(dt, e)) * e * DRIVE_EFF.manual * (CFG.gearLoss || 1) * ratio / CFG.r;   // plus the hybrid's electric motor, if it has one

    // With fuel cut the engine drags hard, which is what pulls the revs back down
    // Engine braking only comes in once the wheels are turning the engine above idle (on the overrun)
    const overrun = clamp((S.rpm - (idleRpm() + 100)) / 500, 0, 1);
    const engBrake = S.cut ? 1.5 : (1 - thrEff) * overrun;
    Fb = -wDir * e * engBrake * engDrag() * aR / CFG.r;
    // What the engine delivers to the clutch past its own drag (the drag already stands for its friction and pumping):
    // the fuel it burns follows this
    S.engT = e * (T - engBrake * engDrag());
    // A 22R over its float point is pushed back by its own drag, so the revs hold near 5,800 rpm in gear
    // (never so stiff that one step turns the wheels back past it: a small bike's weigh very little)
    if (CFG.limiter === false && fRpm > CFG.float) {
      const g2 = (aR / CFG.r) ** 2 * 9.55, kF = Math.min(0.8, 0.4 * (CFG.mw + e * (CFG.peakTq || 150) * 0.001 / (CFG.revMul || 1) * g2 / 9.55) / (g2 * Math.max(dt, 1e-4)));
      Fb -= wDir * e * (fRpm - CFG.float) * kF * aR / CFG.r;
    }
  }

  // Rear wheels: the engine's force goes into the wheels, and the tires pass on only the grip they have.
  // Any excess spins the wheels up: the revs climb while the truck barely moves.
  // The driven axle is the rear on the pickup and the front on the Celica. Acceleration shifts weight off the front.
  // All-wheel drive sends a share of the drive (fS) to the front and grips with the whole car's weight
  const FWD = CFG.drive === 'front', AWD = CFG.drive === 'awd', fS = FWD ? 1 : AWD ? (CFG.awdFront ?? 0.35) : 0, SGD = fS * SGF + (1 - fS) * SGR;
  const cgH = CFG.cgH ?? 0.8;                // center of gravity height, meters: how far weight shifts as the car speeds up or brakes
  const cgB = cgH * (CFG.suspCg || 1);      // under braking, stiffer suspension holds the nose up: less weight leaves the rear
  // Aero downforce from cosmetic parts (405-cosmetics.js): N per (m/s)^2 on each axle (CFG.dfF, dfR), so it grows with the
  // square of the speed. It loads the tires (drive, braking, cornering) but not the car's mass. None in the air, none stock.
  const q2 = air ? 0 : S.v * S.v, DFf = (CFG.dfF || 0) * q2, DFr = (CFG.dfR || 0) * q2;
  // With the front wheels off the ground (097) the rears carry the whole car and no more, less what rests on a wheelie bar or
  // the tail (S.whN). Below that point, and on anything with two or three wheels, this changes nothing.
  const FzAll = CFG.mass * 9.81 + DFf + DFr - (S.whN || 0), FzTop = CFG.trikeTips || CFG.horse ? Infinity : FzAll, upK = CFG.trikeTips ? 1 : clamp(1 - (S.wh || 0) / 0.02, 0, 1);
  const FzDrive = FWD ? Math.max(0, CFG.mass * (9.81 * CFG.b - Math.max(0, S.ax) * cgH) / CFG.wb + DFf)
                : AWD ? CFG.mass * 9.81 + DFf + DFr
                      : Math.min(FzTop, CFG.mass * (9.81 * CFG.a + Math.max(0, S.ax) * cgH) / CFG.wb + DFr) + (S.trailerKg || 0) * 9.81 * (S.trk ? S.trk.nose : 0.5);   // (half a semi trailer's weight sits on the fifth wheel, over the drive axles)
  const tm = CFG.tractionMul || 1;           // drive grip multiplier: 1 is normal, 1000 is infinite
  // Combined slip (2026-12-20, "make drifting better"): a sliding tire's grip points against the way it slides over the
  // road. With the tail out the driven rear tires slide sideways (S.vsR, their sideways slip speed last step) as well as
  // spinning (S.ww - S.v), so only the spinning's share of their grip can drive the car: the rest holds it sideways. Hold
  // the throttle in a drift and the wheels spin up until the two balance, as a real drift runs on wheelspin. (Before
  // this the drive took the whole friction circle and left the rear tires no sideways grip at all on the throttle, so
  // any power in a slide spun the car.) Straight-line launches are untouched: there is no sideways slide to share with.
  let slipShare = 1;
  if (!FWD && !CFG.trikeTips && !CFG.horse) {
    const lat = (S.vsR || 0) * (AWD ? 0.5 : 1), sx = Math.abs(S.ww - S.v) + 0.4;
    slipShare = Math.max(0.12, sx / Math.hypot(sx, lat));
  }
  // Two wheels: leaned over, the back tire is busy cornering, and what is left of its grip is what the throttle gets
  // (never less than a third: open it wide and the tail comes round, up to the limit a rider can hold, below)
  const bike = !!(CFG.trikeTips && CARS[CFG.body].shape.bike);
  if (bike && !air) slipShare = Math.max(0.34, Math.sqrt(Math.max(0, 1 - Math.min(1, Math.abs(S.fyR || 0) / Math.max(1, CFG.muR * SGR * FzDrive)) ** 2))) * clamp((loose ? 1.2 : 1.35) - (S.bikeSl || 0), 0.06, 1);   // (S.bikeSl: how near the tail is to that limit; the rider's wrist eases off as it gets there, so a slide settles instead of growing)
  const tMax = CFG.muR * LONG_MU * SGD * tm * FzDrive * slipShare;
  // A semi's loaded trailer puts several times the weight on its drive tires: they grip stiffer, and the wheels and
  // driveline it turns weigh more (kept in step, so the wheel speed never overshoots in one step)
  const semiK = S.trailerKg && !S.trk ? 2.5 : 1, KsE = CFG.Ks * semiK, mwE = CFG.mw * semiK;
  // Starter in gear with the clutch out: the wheels turn a little, forwards or backwards with the gear
  if (S.cranking > 0 && S.crankLimp) Fd += Math.sign(gearRatio()) * 900 * (1 - 0.6 * creepLoad());
  // A three-wheeler's clutch slips under a hard overrun (a downshift at speed), so engine braking never takes more than
  // about 40% of the rear tires' grip and they keep enough to hold the line instead of stepping out
  // (not while the wheels are spinning faster than it rolls: there the drag is all that holds the revs)
  if (CFG.trikeTips && Fb * S.ww < 0 && Math.abs(S.ww) < Math.abs(S.v) + 0.5) Fb = clamp(Fb, -0.4 * tMax, 0.4 * tMax);
  // Traction control (cars that had it, CFG.tcs): the tires need a little slip to grip their hardest (tMax / Ks); once
  // the driven wheels spin well past that it trims the drive, then lets it back in; the SLIP light shows while it works
  if (CFG.tcs && !CFG.electric) {
    const over = S.ww - S.v > 1.5 * tMax / KsE + 1.0 && S.v > -0.5 && Fd > 0;
    S.tcsK = clamp((S.tcsK ?? 1) + (over ? -3 : 3) * dt, 0.12, 1);
    Fd *= S.tcsK; S.tcsAct = S.tcsK < 0.97;
  } else S.tcsAct = false;
  // (spinning well past the slip of their peak, the tires push a little less: the same 8% slide falloff as in cornering)
  let tPk = tMax * slideK(Math.abs(KsE * (S.ww - S.v)) / Math.max(1, tMax), 3), biteK = 1;
  // Launch bite (launchBite, above): only pulling forward, on dry pavement, with the wheels near their best slip. It is
  // gone once they spin well past it, so flooring it still lights the tires up and a clean launch is what pays, and it
  // fades as the driven tires take up cornering, so the skidpad, slides and power out of a bend are as they were
  const bite = S.wx ? 1 + (launchBite() - 1) * Math.max(0, 1 - 5 * S.rain) : launchBite();   // (changing weather, 091: gone by the time the road is properly damp)
  if (bite > 1 && S.ww > S.v && S.v > -0.5 && !onDirt() && (!S.rain || S.wx) && !air) {
    const lat = Math.abs((FWD ? S.fyF : S.fyR) || 0) / Math.max(1, CFG.muR * SGD * FzDrive), over = KsE * (S.ww - S.v) / Math.max(1, tMax * bite);
    biteK = 1 + (bite - 1) * clamp(1.2 - 4 * lat, 0, 1) * clamp(1 - (over - 1.15) / 1.15, 0, 1);
    tPk *= biteK;
  }
  const Ftyre = clamp(KsE * (S.ww - S.v), -tPk, tPk);
  // The engine's flywheel and crank turn with the driven wheels through the gears, so a wheel breaking loose has to spin
  // them up too: their inertia seen at the tire is Ie x (ratio / r)^2, several hundred kg-equivalent in first gear (a
  // flywheel of about 0.001 kg m^2 per Nm of peak torque, less with a lightweight one). It only resists the wheels
  // running ahead of (or behind) the car: while the tires grip, the wheels keep pace with the car as before, so grip-
  // limited acceleration is unchanged, but wheelspin now builds the revs at the rate the engine's momentum allows
  // instead of the wheels and revs flying up at once. A torque converter mostly decouples it (a quarter), and electric
  // motors are left as they were.
  const Ie = (CFG.peakTq || 150) * 0.001 / (CFG.revMul || 1);
  const engJ = S.engineOn && aR > 0 && !CFG.electric ? (CFG.auto && !CFG.dct ? 0.25 : e) * Ie * (ratio / CFG.r) ** 2 : 0;
  const aCar = Number.isFinite(S.ax) ? S.ax : 0;
  S.ww += (aCar + (Fd + Fb - Ftyre - mwE * aCar) / (mwE + engJ)) * dt;
  Fd = Ftyre; Fb = 0;   // from here on, only the tire force reaches the road
  if (CFG.eAxle) Fd += eAxleForce(dt) * upK;   // (its front motor has nothing to push on with the front wheels up)
  // Greta's rear motor pushes through the rear tires, so it is kept apart from the front drive in the friction circle
  const Fra = CFG.rearAssist ? rearAssistForce(dt, CFG.mass * (9.81 * CFG.a + Math.max(0, S.ax) * (CFG.cgH ?? 0.8)) / CFG.wb + DFr, SGR) : 0;
  Fd += Fra;
  if (S.ww - S.v > 4 && !S.spin && !air && !CFG.horse) { S.spin = true; if (MAP_KIND !== 'drift' && !driftHere()) log('Wheelspin. Ease off the throttle.', 'warn'); }   // (at the drift park it is the point)
  else if (S.ww - S.v < 1) S.spin = false;
  const rolling = S.ball ? 0.05 + 0.0004 * S.v * S.v + (onDirt() && !air ? 0.3 : 0) + (S.water && !air ? S.water * (2.4 + 0.05 * S.v * S.v) : 0)   // (Boom's ball rolls almost freely)
    : 0.15 + 0.00035 * (CFG.dragMul || 1) * FX.drag * (S.trailerKg ? CFG.mass * (S.trk ? S.trk.air : 1.35) / (CFG.mass + S.trailerKg) : 1) * S.v * S.v * (1 - (S.tow || 0)) + (onDirt() && !air ? Math.max(0.1, (CFG.dirtDrag ?? 1.2) + (isOffMap() ? offDrag() : 0)) * (S.trk ? (CFG.mass + S.trk.kg * 0.15) / (CFG.mass + S.trk.kg) : 1) : 0) + (S.water && !air ? S.water * (2.4 + 0.05 * S.v * S.v) : 0);   // (S.trk: a car trailer only rolls over the grass, so a small truck can still pull one off it; dragMul: slippery or brick-shaped; water drags hard, and harder the faster you push through it)
  // The brakes stop the car as hard as the tires let them (brakeBase: 88% of their grip), so grippier tires or stiffer
  // suspension stop it shorter and worse ones (dirt tread on pavement) longer
  // (studs grip ice and snow harder than they grip a road, so their brakes may work past the dry figure; every other tire stops at it)
  // (how much of it is there depends on how hot the brakes are: bkBite, 095. brakeEase: a pedal held hard gives up a little
  // over the stop, on any brakes; it keeps the stopping distances as they were matched to real figures)
  const bkBite = brakeBite(), brakeDec = bkBite * (CFG.brakes ? CFG.brakes.bite : 1) * brakeEase(S.brake * brakeBase() * (0.65 * S.tkF + 0.35 * S.tkR) * Math.max(CFG.studs ? SG : 0, Math.min(1, SG + 0.1)) * FX.brake * (CFG.horse ? 0.45 : 1) * (CFG.brakeMul || 1) * (S.trk ? S.trk.brake : S.trailerKg ? 0.85 : 1)
    * (1 + (DFf + DFr) / (CFG.mass * 9.81)));   // (reining a horse back is gentler than brakes; a big truck's air brakes stop it slower, and slower still loaded; downforce presses the tires on harder)
  // The e-brake holds a parked car; on the move it locks the rear wheels instead (in the tire section below)
  const handLock = S.hand && Math.abs(S.v) > 1.5 && !air && !CFG.horse, handDec = S.hand && !handLock ? 4.5 : 0;
  // A semi's trailer (S.trailerKg): its weight is pushed and pulled along with the tractor, so the drive and the engine
  // braking move it all; its air drag adds about a third to the tractor's, spread over the whole weight
  // (CFG.mRot: heavier cosmetic wheels and tires, as mass that has to be spun up as well as moved)
  const mTot = CFG.mass + (S.trailerKg || 0) + (CFG.mRot || 0), airK = S.trailerKg ? CFG.mass * (S.trk ? S.trk.air : 1.35) / mTot : 1;
  const net = (Fd + Fb + thrusterStep(dt)) / mTot - 9.81 * gradeAhead(S.x, S.y, S.h);
  const holdCap = brakeDec + (S.hand ? 4.5 : 0);
  const sv = Math.sign(S.v);
  const a = net - sv * (rolling + brakeDec + handDec) + S.vy * S.r;
  const vPrev = S.v;
  let vN = vPrev + a * dt;
  const stuck = Math.abs(net) <= holdCap;
  if ((Math.abs(vPrev) < 0.1 && stuck) || (vPrev * vN < 0 && stuck)) vN = 0;
  S.v = vN;

  // Tires: two-axle model. Each axle makes sideways force from its slip angle, up to a friction limit.
  // The front limit is lower, so it saturates first and the truck understeers (pushes wide).
  // Drive or braking on the rear uses up its grip, so the rear can step out: oversteer.
  const Vx = S.v, Yr = S.r;
  const dirS = Vx < -0.2 ? -1 : 1;                 // in reverse the wheel angle acts the other way round
  const vxs = Math.max(Math.abs(Vx), 1);
  // How fast the tires are actually moving over the road: forward, sideways and from the car turning on the spot.
  // Grip fades in only below walking pace, so a car sliding sideways or spinning still has its tires to stop it
  const spd = Math.hypot(Vx, S.vy) + Math.abs(Yr) * 0.5 * CFG.wb;
  const fade = clamp(spd / 0.6, 0, 1);
  const alphaF = Math.atan2(S.vy + CFG.a * Yr, vxs) - S.steer * dirS;
  const alphaR = Math.atan2(S.vy - CFG.b * Yr, vxs);
  const Bn = -sv * CFG.mass * (brakeDec + handDec); // braking force, along the truck's travel
  // Brake balance: up to 40% goes to the rear, but a proportioning valve holds the rear brakes to about 70% of what
  // the rear tires can carry once the weight has shifted forward (less any engine braking already on them), so the rear
  // keeps some sideways grip and the car does not swap ends under hard braking. The rest goes to the front.
  const bkR = CFG.brakes ? S.bkKR ?? 1 : 1, FzrBrake = CFG.mass * (9.81 * CFG.a + Math.min(0, S.ax) * cgB) / CFG.wb + DFr;
  const engRear = Math.max(0, -sv * (1 - fS) * (Fd + Fb));
  // (a rear-heavy car, engine in the back or the middle, has its brakes biased to suit: up to 80% of its rear weight share)
  const rearShare = CFG.trikeTips ? 0.4 : Math.max(0.4, 0.8 * CFG.a / CFG.wb);
  // ...and while the rear tires are busy cornering (their sideways force last step, S.fyR) the rear brakes back off in
  // proportion, the way brake-force distribution does, so braking in a turn cannot swing the tail out
  const latR = Math.min(1, Math.abs(S.fyR || 0) / Math.max(1, CFG.muR * SGR * FzrBrake)), latK = Math.sqrt(1 - latR * latR);
  // (each axle pulls by its own brakes' heat: rears faded less than the fronts do more of the work)
  const rearB = bkR * Math.min(rearShare * Math.abs(Bn) / bkBite, Math.max(0, (CFG.trikeTips ? 0.4 : CFG.rearEngine || CFG.mid ? 0.85 : 0.7) * CFG.muR * SGR * FzrBrake * latK - engRear));   // (rear-heavy cars stay straight under braking, so their rears may do more)   // three-wheelers: their light rear gets less
  let Br = -sv * rearB, Bf = Bn - Br;
  // Lockup and ABS. The brakes can ask the front tires for more than they can give, more so while they are also
  // cornering (their sideways force last step, S.fyF, uses up part of the grip) or on a slippery surface. Without ABS the
  // front wheels then lock: the tires slide, pulling only about 80% of their grip straight against the way the car is
  // sliding, so the car stops a little less hard and the steering does nothing until the brake comes off. With ABS
  // (CFG.abs) the brakes are held just short of locking, and kept lower while you steer, so there is grip to turn with.
  // The handbrake locks the rear wheels the same way, which swings the tail out.
  // The front tires' cornering grip (muF) is trimmed below the rears' on purpose, so cars understeer gently; that trim is
  // for cornering only, so braking is limited by the tire's full grip (capFL, the larger of the two): a friction
  // ellipse, longer along the car than across it
  const FzrE = Math.min(FzTop, CFG.mass * (9.81 * CFG.a + S.ax * (S.ax < 0 ? cgB : cgH)) / CFG.wb + DFr), FzfE = (FzAll - FzrE) * upK;   // (upK: nothing left on front wheels in the air, to steer or to brake)
  const muLF = Math.max(CFG.muF, CFG.muR) * LONG_MU, capF = CFG.muF * SGF * FzfE, capFL = muLF * SGF * FzfE, capR = CFG.muR * SGR * FzrE;
  const latUse = capF > 0 ? Math.min(1, Math.abs(S.fyF || 0) / capF) : 0;
  const availF = capFL * Math.sqrt(1 - latUse * latUse), demF = Math.abs(Bf), Bplan = Bf + Br;
  S.bRatio = capFL > 0 ? demF / capFL : 0;   // (how hard the brakes ask the front tires: about 0.8-0.95 in a straight stop)
  S.absAct = false;
  if (CFG.abs) {
    S.lockF = false;
    const lim = (Math.abs(S.steer) > 0.04 ? 0.85 : 0.97) * capFL;
    if (demF > 0 && Math.abs(Vx) > 1.5 && !air && demF > Math.min(lim, availF * 1.02)) { S.absAct = true; Bf = -sv * Math.min(demF, lim, Math.max(availF, 0.5 * capFL)); }
  } else if (!CFG.trikeTips && !CFG.horse) {   // (the three-wheelers keep their gentle brakes, and hooves do not lock: no lockup)
    if (!S.lockF && demF > 1.08 * availF && demF > 0.3 * capFL && Math.abs(Vx) > 2 && !air) S.lockF = true;
    else if (S.lockF && (demF < 0.75 * capFL || Math.abs(Vx) < 1 || air)) S.lockF = false;
  }
  const vFy = S.vy + CFG.a * Yr, sF = Math.max(0.5, Math.hypot(Vx, vFy));
  const vRy = S.vy - CFG.b * Yr, sR = Math.max(0.5, Math.hypot(Vx, vRy));
  if (S.lockF) Bf = -0.8 * capFL * Vx / sF;
  S.lockR = handLock;
  if (S.lockR) Br = -0.65 * capR * Vx / sR;
  // The speed was already worked out with the planned braking; put the difference right
  if (S.lockF || S.lockR || S.absAct) S.v += (Bf + Br - Bplan) / CFG.mass * dt;
  brakeHeat(dt, air ? 0 : (S.lockF ? 0.5 : 1) * Math.abs(Bf), S.lockR ? 0.35 * Math.abs(Br) : air ? 0 : Math.abs(Br));   // (095; a skidding front wheel keeps catching and slipping, so half of it still goes into the brakes, and the e-brake's shoes drag and slip before the wheels stop)
  const Fxf = fS * (Fd - Fra + Fb) + Bf, Fxr = (1 - fS) * (Fd - Fra + Fb) + Fra + Br;
  S.ax = (Fxf + Fxr) / CFG.mass;
  const Fzr = CFG.mass * (9.81 * CFG.a + S.ax * (S.ax < 0 ? cgB : cgH)) / CFG.wb + DFr, Fzf = CFG.mass * 9.81 + DFf + DFr - Fzr;
  // For cornering grip the weight shift lags (the body takes about a quarter of a second to pitch onto its springs), so a
  // stab of the brakes or a lift mid-corner moves grip from the rear to the front over a moment, not in one step
  S.axL = (S.axL ?? S.ax) + (S.ax - (S.axL ?? S.ax)) * Math.min(1, dt / 0.25);
  const FzrL = Math.min(FzTop, CFG.mass * (9.81 * CFG.a + S.axL * (S.axL < 0 ? cgB : cgH)) / CFG.wb + DFr), FzfL = FzAll - FzrL;
  // ...and a tire grips a little more per kilo when lightly loaded and a little less when heavily loaded (load
  // sensitivity), so the axle the weight leaves loses less than its share: grip goes with load to the power 0.8
  // (downforce counts as load here too, against the static loads below: so it adds grip a little less than in proportion)
  const Fzr0 = CFG.mass * 9.81 * CFG.a / CFG.wb, Fzf0 = CFG.mass * 9.81 - Fzr0;
  const FzfG = Fzf0 * Math.pow(Math.max(0.05, FzfL / Fzf0), 0.8) * upK, FzrG = Fzr0 * Math.pow(Math.max(0.05, FzrL / Fzr0), 0.8);
  // Friction circle: what sideways grip is left after longitudinal force
  // (a friction ellipse: the tires grip LONG_MU times harder along the car, so a force along it counts that much less)
  // (the whole of the front wheels' pull counts against their grip, as on a real tire: front-drive cars used to count only
  // half of it so they could steer under power, but now the pull itself turns with the wheels, below)
  const tmB = tm * biteK;   // (the extra pull of the launch bite does not use up sideways grip, or the tail would wander off the line)
  const FxfC = (fS * (Fd - Fra + Fb) / tmB + Bf) * CFG.muF / muLF, FxrC = ((1 - fS) * (Fd - Fra + Fb) / tmB + Fra + Br) / LONG_MU;
  // Load transfer in a corner: the weight moves onto the outside tires, and a tire grips a little less per kilo the more
  // it carries, so an axle loses some of its total grip; the front, stiffer in roll, loses more. So a car has its full
  // front grip in ordinary turning and only near the limit does the nose run a little wide (CFG.llt: the share of front
  // grip lost at 1 g), which is what keeps a real car from swapping ends when you lift or flick the wheel
  const latG = Math.min(1.2, Math.abs(Vx * Yr) / 9.81), tn = clamp(S.steer / 0.08, -1, 1),
    lltF = (1 - (CFG.llt ?? 0) * latG) * (1 - 0.03 * (FX.fL * (1 + tn) + FX.fR * (1 - tn)));   // (a bent front corner: the outside wheel counts most)
  const FyfMax = Math.sqrt(Math.max(0, (CFG.muF * lltF * SGF * FzfG) ** 2 - FxfC ** 2));
  // After a handbrake pull the rear tires are sliding, and a sliding tire grips a little less than one that is just
  // rolling, so for a moment (S.driftT) the rear holds about 10% less while it is still well out of line: the drift carries
  S.driftT = S.lockR ? 0.6 : Math.max(0, (S.driftT || 0) - dt);
  const driftMu = S.driftT > 0 && Math.abs(alphaR) > 0.08 ? 1 - 0.1 * Math.min(1, S.driftT / 0.4) : 1;
  let FyrMax = Math.sqrt(Math.max(0, (CFG.muR * driftMu * SGR * FzrG) ** 2 - (0.92 * FxrC) ** 2));   // spinning wheels still keep a little sideways grip, so a slide can be caught
  // A tire can only push back until it stops sliding. Without this limit, at low speed the stiff tire model overshoots
  // every step (most of all on light cars and stiff suspension) and the car wobbles itself slowly round. Each axle may
  // take away at most half of its own sideways slip velocity per step, so the two together never overshoot.
  const stF = S.steer * dirS;
  const vSideF = (S.vy + CFG.a * Yr) * Math.cos(stF) - Vx * Math.sin(stF), vSideR = S.vy - CFG.b * Yr;
  // (combined slip, see slipShare: sliding sideways the rear tires keep the sideways share of their grip whatever the
  // drive asks, measured by how fast they slide each way over the road; S.vsR is kept for the traction next step)
  // Only the sliding past the tire's peak counts (its peak slip angle, grip over cornering stiffness, with a fifth to
  // spare): in ordinary hard cornering the tires are not sliding and keep their whole grip for the drive out of the bend
  const aPk = CFG.muR * SGR * FzrG / Math.max(1, CFG.Cr * (loose ? 0.5 : 1)) * 1.2;
  S.vsR = Math.max(0, Math.abs(vSideR) - Math.abs(Vx) * Math.tan(Math.min(1.2, aPk)));
  S.vsF = Math.max(0, Math.abs(vSideF) - Math.abs(Vx) * Math.tan(Math.min(1.2, CFG.muF * SGF * FzfG / Math.max(1, CFG.Cf * (loose ? 0.5 : 1)) * 1.2)));   // (the front tires' the same way; only the skid marks read it, 363)
  if (!FWD && !S.lockR && !CFG.trikeTips && !CFG.horse && S.vsR > 0) {
    const sx = Math.abs(S.ww - Vx) + 0.4, lat = S.vsR;
    FyrMax = Math.max(FyrMax, CFG.muR * driftMu * SGR * FzrG * 0.95 * lat / Math.hypot(sx, lat));
  }
  const capFy = 0.5 * Math.abs(vSideF) / dt / (1 / CFG.mass + CFG.a * CFG.a / CFG.Iz), capRy = 0.5 * Math.abs(vSideR) / dt / (1 / CFG.mass + CFG.b * CFG.b / CFG.Iz);
  // A locked wheel ignores the steering: its sideways force is just the slide's friction against the way it moves
  // On loose ground the tires build their grip over a much bigger slip angle (the gravel rolls and shifts under them):
  // the car slides progressively, nose and tail moving about, instead of gripping crisply. Dirt tread bites sooner
  const stiffK = loose ? (CFG.trikeTips ? 0.85 : 0.5 + 0.4 * clamp(((CFG.dirtGrip || 0.62) - 0.62) / 0.26, 0, 1)) : 1;
  // Past the slip angle of its peak a tire slides, and a sliding tire grips less than one at its peak: the force falls
  // away smoothly to SLIDE_DROP (8%) less by about two and a half times the peak's slip angle, so a slide has to be
  // caught rather than simply held (slideK: 1 at or under the peak, down to 0.92 well past it)
  const FyfPk = FyfMax * slideK(CFG.Cf * stiffK * Math.abs(alphaF) / Math.max(1, FyfMax), 1.5), FyrPk = FyrMax * slideK(CFG.Cr * stiffK * Math.abs(alphaR) / Math.max(1, FyrMax), 1.5);
  const Fyf = S.lockF ? fade * clamp(-0.8 * capFL * vFy / sF, -capFy, capFy) : fade * clamp(-CFG.Cf * stiffK * alphaF, -Math.min(FyfPk, capFy), Math.min(FyfPk, capFy));
  const Fyr = S.lockR ? fade * clamp(-0.65 * capR * vRy / sR, -capRy, capRy) : fade * clamp(-CFG.Cr * stiffK * alphaR, -Math.min(FyrPk, capRy), Math.min(FyrPk, capRy));
  S.fyF = Fyf; S.fyR = Fyr;
  // What the sliding puts into the tires (096): sideways, the brakes' small slip (all of it, on a locked wheel) and wheelspin
  const spinQ = air ? 0 : Math.abs(Fd - Fra) * Math.abs(S.ww - S.v), slipQ = (B, cap) => 0.08 * Math.abs(Vx) * B * B / Math.max(1, cap);
  tireHeat(dt, air ? 0 : S.lockF ? Math.hypot(Bf, Fyf) * sF : Math.abs(Fyf * vSideF) + slipQ(Bf, capFL) + fS * spinQ, air ? 0 : S.lockR ? Math.hypot(Br, Fyr) * sR : Math.abs(Fyr * vSideR) + slipQ(Br, capR) + (1 - fS) * spinQ);
  if (S.absAct || S.tcsAct || (CFG.electric && S.tcs)) S.tracT = S.t;   // the traction light: when ABS or traction control last worked
  // Tire wear (% of tread a second): a little from rolling, much more the harder the tires work near their grip
  // (cornering, braking and traction together), and fastest while they spin; less on a cool wet road
  if (Math.abs(S.v) > 0.5 || Math.abs(S.ww - S.v) > 1) {
    const useF = Math.hypot(Fyf, FxfC) / Math.max(1, CFG.muF * SGF * Fzf), useR = Math.hypot(Fyr, FxrC) / Math.max(1, CFG.muR * SGR * Fzr);
    const use = Math.max(useF, useR), sp = Math.min(Math.abs(S.v), 40) / 20;
    S.tireUse = use;
    S.tread = Math.max(0, S.tread - TIRE_LIFE * (CFG.tireWear || 1) * (0.0045 * sp + 0.18 * Math.max(0, use - 0.55) ** 2 * sp + 0.06 * Math.min(Math.abs(S.ww - S.v), 15)) * dt * (1 - 0.4 * (S.rain || 0)));
  }
  // Driven front wheels push the way they point: turned into a bend, part of their pull is sideways and drags the nose
  // round (how a front- or all-wheel-drive car claws through a corner on the throttle), and a little less of it is
  // forward. Without it, flat out with the fronts spinning they only plowed straight on. The front's sideways total is
  // still held to what its tires can carry (it gives back the grip the pull took, it never adds to it).
  const FdrvF = !S.lockF && fS > 0 && Vx > 0.5 ? fade * fS * Math.max(0, Fd - Fra) : 0, FyCapF = CFG.muF * lltF * SGF * FzfG;
  const FyDrv = FdrvF ? clamp(Fyf + FdrvF * Math.sin(stF), -FyCapF, FyCapF) - clamp(Fyf, -FyCapF, FyCapF) : 0;
  if (FdrvF) S.v -= FdrvF * (1 - Math.cos(stF)) / CFG.mass * dt;
  S.r += ((CFG.a * (Fyf + FyDrv) - CFG.b * Fyr) / CFG.Iz) * dt;
  S.vy += ((Fyf + FyDrv + Fyr) / CFG.mass - Yr * Vx + bankLat) * dt;
  // A motorcycle does not swap ends like a car: its rider's weight, the gyros and the trailing steering hold the back
  // wheel near its line. So the tail steps out progressively up to a set angle (a few degrees on pavement, a proper
  // power slide on loose ground) and is held there, and it turns no faster than its tires can bend its path. Hanging on
  // that limit is what finally puts it down (S.bikeOver, read in trikeStep).
  if (bike && !air) {
    const v = Math.max(2, Math.abs(Vx)), lim = (loose ? 0.4 : 0.14) * v, sl = S.vy - CFG.b * S.r, over = Math.abs(sl) - lim;
    S.bikeOver = over > 0 && Math.abs(Vx) > 5; S.bikeSl = Math.abs(sl) / lim;
    if (over > 0) S.vy -= Math.sign(sl) * over * Math.min(1, dt * 12);
    const rMax = 1.05 * CFG.muR * SGR * 9.81 / v + 0.1;
    if (Math.abs(S.r) > rMax) S.r += (Math.sign(S.r) * rMax - S.r) * Math.min(1, dt * 20);
  }
  S.r = clamp(S.r, -3, 3);
  S.vy = clamp(S.vy, -30, 30);
  S.h += S.r * dt;
  // A hop's flight: up on the blast, back down under gravity; a hard landing thumps and pitches the nose. Holding H keeps
  // the jets under the car firing (S.hover): a little more than its weight, so it climbs gently (to 4 m/s, a 30 m
  // ceiling) while the air lasts (about six seconds a tank); A and D yaw it on the jets and its sideways drift is trimmed
  S.hover = !!CFG.thrusters && !!KEYS.KeyH && S.hz > 0.02 && S.airTank > 0 && S.engineOn && !S.finished;
  if (S.hover) {
    S.vz = Math.min(S.vz + 11.8 * dt, S.hz > 30 ? 0 : 4);
    S.airTank = Math.max(0, S.airTank - dt / (CFG.thrusters.hoverSecs || 6));
    if (S.airTank === 0 && !S.emptyTold) { S.emptyTold = true; log('Air tank empty: coming down!', 'warn'); }
    S.r += (S.steer * 1.6 - S.r) * Math.min(1, dt * 2.5);
    S.vy *= 1 - Math.min(1, dt * 1.5);
  }
  // World velocity: forward along the heading plus sideways (right of the heading is +y)
  S.x += (Vx * Math.cos(S.h) - S.vy * Math.sin(S.h)) * dt;
  S.y += (Vx * Math.sin(S.h) + S.vy * Math.cos(S.h)) * dt;
  if (S.trailerKg) trailerStep(dt);
  airStep(dt);   // leaving the ground, flight and landing, and the body on its springs

  if (isOvalMap()) ovalWalls(dt);
  if (isNotchMap()) notchRailStep(dt);   // Old Notch Road's guard rails
  if (isCoastMap()) coastStep(dt);   // the Coast Highway's rails, bridge and sea (048)
  if (isWillow()) willowStep(dt);   // Willow Bend's houses, fences, trees and parked cars
  if (MAP_KIND === 'suburb' || MAP_KIND === 'city' || MAP_KIND === 'coyote') solidStep(townSolids(MAP_KIND).grid);   // the towns' houses, buildings, trees and the pond (330)
  if (isRaceway()) racewayStep(dt);   // the raceways' walls, buildings, gravel and lake (177)
  if (isNightMap()) nightWalls(dt);
  else if (isNightCity()) solidStep(townSolids('night').grid);   // (in the open world its side streets are open and everything standing is solid, 185)
  // The lot is all pavement, so nothing on it is off the road. The circuit keeps its grass.
  const lotOpen = MAP_KIND === 'lot' || MAP_KIND === 'city' || isOvalMap() || isNightCity();   // (the speedway is walled in and paved; Downtown is paved to the walls)
  const d = lotOpen || (MAP_KIND === 'link' || MAP_KIND === 'world') && padAt(S.x + GOX, S.y + GOY) || MAP_KIND === 'coyote' && EVT === null && coyotePark(S.x, S.y) ? 0 : distToRoad(S.x, S.y);   // (the story's paved lots, 408; Coyote Hills' freeride ground, but not as a short cut in a race)
  S.off = !lotOpen && d > CFG.RW && !(MAP_KIND === 'airfield' && airfieldPaved(S.x, S.y)) && !(isRaceway() && rwPaved(S.x, S.y));   // the airfield's runway, taxiways and aprons are pavement
  if (S.off && S.started) S.offT += dt;

  // Traffic: move along the route, respawn cars that fall out of range, check for collisions
  const uT = nearestArc(S.x, S.y);
  for (const car of S.traffic) {
    car.hit = Math.max(0, car.hit - dt);
    // Cars see the truck in their path, brake, and pull toward the curb to let it past
    const ap = carPos(car);
    const ahead = (S.x - ap.x) * ap.hx + (S.y - ap.y) * ap.hy;
    const side = -(S.x - ap.x) * ap.hy + (S.y - ap.y) * ap.hx;
    const inPath = ahead > 0 && ahead < 26 && Math.abs(side) < 3.2;
    car.v = approach(car.v, inPath && ahead < 20 ? 0 : car.base, dt * 6);
    car.sw = approach(car.sw, inPath ? 1.6 : 0, dt * 1.2);
    car.u += car.dir * car.v * dt;
    if (car.u < 0 || car.u > ROUTE_LEN || Math.abs(car.u - uT) > 200) respawn(car, uT);
    const cp = carPos(car);
    // Box test in the car's frame: lanes are 5 m apart, so passing side by side is not a hit
    const ca = (S.x - cp.x) * cp.hx + (S.y - cp.y) * cp.hy, cs = -(S.x - cp.x) * cp.hy + (S.y - cp.y) * cp.hx;
    if (car.hit <= 0 && S.hz < 0.6 && Math.abs(ca) < 3.0 && Math.abs(cs) < 1.9) {
      car.hit = 1.5; S.crashes++; dentFromBox(cp.x, cp.y, Math.atan2(cp.hy, cp.hx), 2.1, 0.85); damageBody(3 + Math.abs(S.v) * 0.25, DN_X, DN_Y, Math.abs(S.v) * 0.7, 'car', DN_U); S.v *= 0.4;
      log('Collision with traffic. +5 s.', 'bad');
      BOOMS.push({x: cp.x, y: cp.y, age: 0, parts: Array.from({length: 45}, () => ({a: Math.random() * Math.PI * 2, s: 4 + Math.random() * 14, r: Math.random()}))});
      sfx('boom');
    }
  }

  checkLap(uT);
  for (const b of BOOMS) b.age += dt;
  while (BOOMS.length && BOOMS[0].age > 2.5) BOOMS.shift();

  fuelStep(dt);
  const tempWas = S.temp; engineWear(dt, ratio); coldStep(tempWas);
  // Body pitch: the nose lifts under acceleration and dips under braking, on a slightly springy suspension
  const pitchT = clamp(S.ax * 0.0045, -0.035, 0.035) * (CFG.suspPitch || 1) * (S.wh > 0 && S.whTop ? Math.max(0, 1 - S.wh / S.whTop) : 1) + (S.trk ? S.trk.sag : 0);   // stiffer suspension: a flatter body (sag: a trailer on the hitch sinks the tail)
  S.pitchV += ((pitchT - S.pitch) * 60 - S.pitchV * 10) * dt;
  S.pitch += S.pitchV * dt;
  if (S.started) S.elapsed += dt;
}

