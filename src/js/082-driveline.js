/* ---------- driveline: the torque converter, automatic shifts and turbo lag ---------- */
// One set of figures for the physics, the dyno charts (406) and the shop's stats strip (320), so all three agree.
// Share of the torque that gets through the gears, shafts and tires. An automatic's planetary gears and oil pump cost a
// little more than a manual's gears; the converter's own loss is its slip, worked out as it turns (converterMul), so it is
// not taken off again here. (The automatic used to pass 78% on top of its slip, which counted that loss twice.)
const DRIVE_EFF = {manual: 0.92, dct: 0.94, auto: 0.88, cvt: 0.83};
// A torque converter multiplies torque by CONV_STALL with the car held still, falling evenly to nothing extra once the
// output turns at CONV_COUPLE of the engine's speed. The engine is held near its stall speed, and climbs a little as the
// output catches up (converterRev).
const CONV_STALL = 1.9, CONV_COUPLE = 0.87;
const converterMul = sr => 1 + (CONV_STALL - 1) * Math.max(0, 1 - sr / CONV_COUPLE);
const converterRev = sr => 1 + 0.15 * Math.min(1, sr / CONV_COUPLE) ** 2;
// How long an automatic's shift takes and the drive left during it. One clutch takes over from another with the engine
// still pulling, so the drive sags instead of stopping. More gears means a newer, quicker box.
const AUTO_DIP = 0.7;
const autoShiftTime = () => { const n = Object.keys(CFG.ratios).length - 1; return n >= 6 ? 0.2 : n === 5 ? 0.3 : 0.4; };
// Flat out it changes up at 94% of the redline at the crank, whatever the engine's range (it used to be 650 rpm short,
// which on a diesel governed at 3,200 threw away the whole top of its power). In revs of the gears, past the slip.
const CONV_SLIP = 1.05;
const autoUpAt = () => CFG.redline * 0.94 / CONV_SLIP;

// Boost a turbo settles at flat out, as a share of full, for a spool range
const spoolAt = (rpm, lo, hi) => clamp((rpm - lo) / Math.max(1, hi - lo), 0, 1);
// A factory turbo engine's published torque is measured with its turbo already spun up at each speed, so the curve has the
// steady boost in it. What is lost is only the boost it is short of that right now (lag), down to offBoost with none.
// (It used to be marked down whenever the revs were under full spool, lag or not, so a Grand National never made its
// 2,000 rpm torque.) A bigger turbo fitted to it spools later than the curve allows for, and is short until it does.
function stockTurboMul(thr, rpm, b) {
  const off = CFG.offBoost || 0.5, s = CFG.spool0;
  return 1 - (1 - off) * clamp(thr * spoolAt(rpm, s[0], s[1]) - b, 0, 1);
}
// The turbo itself (S.shaft, how fast it is turning as a share of full) and the boost it is making (S.boost). The exhaust
// spins it up over most of a second. Lifting for a shift dumps the boost but the wheel keeps turning, so the boost is
// back a moment after the throttle; only a longer lift lets it run down.
// Anti-lag (CFG.antiLag, a rally engine's): off the throttle the ignition is retarded and fuel and air keep burning in
// the exhaust, so the turbo stays spun up and the boost is there the moment you are back on it
function turboStep(dt) {
  const load = CFG.antiLag && S.rpm > CFG.spoolLo ? Math.max(S.thr, CFG.antiLag) : S.thr;
  const want = load * spoolAt(S.rpm, CFG.spoolLo, CFG.spoolHi);
  S.shaft = S.shaft || 0; S.boost = S.boost || 0;
  S.shaft += (want - S.shaft) * Math.min(1, dt * (want > S.shaft ? CFG.spoolRate || 1.3 : 0.7));
  const b = Math.min(want, S.shaft);
  S.boost += (b - S.boost) * Math.min(1, dt * (b > S.boost ? 8 : 4));
  if (S.boost > 0.35 && S.thr > 0.5) S.bovArm = true;
  if (S.bovArm && S.thr < 0.25 && !CFG.antiLag) {
    S.bovArm = false; if (CFG.bov) sfx('bov', S.boost);
    S.boost *= CFG.bov ? 0.3 : 0.7; S.shaft *= CFG.bov ? 0.92 : 0.8;   // (with no valve the trapped air pushes back on the wheel)
  }
}
