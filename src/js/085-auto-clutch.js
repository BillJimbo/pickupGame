/* ---------- auto clutch and automatic shifting ---------- */
// A driving aid for any car with a clutch pedal (Settings > Driving > Clutch and gears; phones start with the auto clutch).
// It is a foot on the real pedal, not a different gearbox: S.clutch still moves, so the engine, the tires, the sound and
// the pedals on screen all work as they do for a driver. Pulling away it slips the clutch by the revs, dips it for every
// shift while the revs are matched, and pushes it in before the engine can stall.
//   'manual' (the default on a computer): the clutch and the gears are yours
//   'clutch': you pick the gears, the foot works the clutch
//   'auto': it picks the gears too (forward ones: reverse and neutral stay yours)
// The driving school always teaches the real thing.
const gearAid = () => LESSON !== null || SHOWCASE ? 'manual' : SETTINGS.gears || 'manual';
const footOn = () => gearAid() !== 'manual' && !CFG.electric && !CFG.auto && !CFG.autoClutch;
const boxOn = () => gearAid() === 'auto';
// On a race grid before the green light
const onGrid = () => EVT !== null && !!RX && RX.t < 0;

// Choosing a gear with the foot on the clutch (from shift)
function footShift(g) {
  if (g > 0 && !CFG.ratios[g]) return;
  if (g !== 0 && !rollsWith(g)) { log(g === -1 ? 'Stop first for reverse.' : 'Stop first: it is rolling back.', 'warn'); return; }
  // It will not make a money shift: a gear that would over-rev the engine is refused
  if (g > 0 && g < S.gear && rpmInGear(g) > CFG.redline * 1.03) { log(`Too fast for gear ${g}.`, 'warn'); return; }
  S.gear = g; S.grinding = false; S.lurchG = 0; S.clutch = 1; S.footT = g ? 0.2 : 0; sfx('clunk');
}
// How far the clutch is let out (0 in, 1 fully out), from the revs and the road speed
function footEngage(dt) {
  const dir = Math.sign(CFG.ratios[S.gear === -1 ? 'R' : S.gear] || 1) * (S.gear === -1 ? -1 : 1);
  const w = Math.max(0, S.ww * dir) / CFG.r * Math.abs(gearRatio()) * 60 / (2 * Math.PI);   // the engine speed the wheels would give
  // Rolling fast enough to turn the engine over by itself: all the way out, and in again before it lugs down to a stall
  const lock = clamp((w - CFG.idle * 0.85) / (CFG.idle * 0.45), 0, 1);
  // Pulling away: it bites as the revs rise, over a band sized to the engine and the gas, so more gas means a harder
  // launch and a little gas still pulls away (at higher revs than it can hold, it would sit there slipping)
  // (with a car trailer on, 409-trailer.js: held at higher revs, or a loaded one on a hill would hang there at idle)
  const held = S.trk ? 1100 * S.thr : 0;
  const pull = S.thr > 0.02 ? clamp((S.rpm - held - idleRpm() * 1.08) / ((CFG.redline - idleRpm()) * (0.03 + 0.42 * S.thr * S.thr)), 0, 1) : 0;
  // And it keeps easing out for as long as the revs hold up, so it never sits there slipping on a little gas
  S.footB = S.thr > 0.02 && lock < 1 ? clamp((S.footB || 0) + dt * (S.rpm > held + idleRpm() * 1.1 ? 0.35 : -1.5), 0, 0.9) : 0;
  return Math.max(lock, Math.min(1, pull + S.footB));
}
// Every physics step, in place of the clutch key
function footStep(dt) {
  if (!S.engineOn) { S.clutch = 1; S.footT = 0; return; }   // (in, so it always cranks and never bump starts by surprise)
  if (onGrid()) { if (S.gear === 0) S.gear = 1; S.clutch = 1; S.footT = 0; return; }   // held in first until the green
  if (S.gear === 0) { S.clutch = approach(S.clutch, 0, dt * 4); return; }
  if (S.footT > 0) {   // mid shift: the revs brought to what the new gear wants
    S.footT -= dt; S.clutch = 1;
    const want = rpmInGear(S.gear);
    if (want > CFG.idle) S.rpm += (Math.min(want, CFG.redline) - S.rpm) * Math.min(1, dt * 16);
    return;
  }
  // Braked to a stop in a higher gear: back to first, ready to go
  if (S.gear > 1 && S.brake > 0.3 && Math.abs(S.v) < 0.5) { footShift(1); return; }
  const e = footEngage(dt), want = e <= 0 ? 1 : e >= 1 ? 0 : 0.85 - 0.3 * e;
  S.clutch = approach(S.clutch, want, dt * (want > S.clutch ? 12 : 8));
}
// Automatic shifting: up later and down sooner the more gas you give it. The two are far enough apart that it never hunts
function boxStep(dt) {
  if (!boxOn() || !S.engineOn || S.finished || S.tip) return;
  S.boxT = (S.boxT || 0) - dt;
  if (S.gear === 0) { if (S.thr > 0.12 && S.v > -0.8 && !S.grinding) { if (CFG.electric || CFG.auto || CFG.autoClutch || !footOn()) { if (!onGrid()) shift(1); } else footShift(1); } return; }
  if (S.gear < 0 || CFG.electric || CFG.auto || S.boxT > 0 || S.aloft) return;
  const span = CFG.redline - CFG.idle, up = CFG.idle + span * (0.35 + 0.58 * S.thr), down = CFG.idle + span * (0.2 + 0.42 * S.thr), now = rpmInGear(S.gear);
  // Spinning its wheels against the limiter for a while, it goes up too
  S.boxLim = S.rpm > CFG.redline - 150 ? (S.boxLim || 0) + dt : 0;
  const go = g => { S.boxT = 0.55; S.boxLim = 0; if (CFG.autoClutch) shift(g); else footShift(g); };
  if (S.gear < topGear() && S.thr > 0.05 && (now > up || S.boxLim > 0.7 && rpmInGear(S.gear + 1) > CFG.idle * 1.2)) go(S.gear + 1);
  else if (S.gear > 1 && rpmInGear(S.gear - 1) < down) go(S.gear - 1);
}
