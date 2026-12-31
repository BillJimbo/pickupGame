/* ---------- How the other drivers take a wet or snowy road ---------- */
// Everyone who shares the road with you in a free drive (the county's traffic, the towns' and Midnight City's, the
// drivers lapping the tracks, the sheriff's patrols) goes by one table, WD, worked out once a step by wetDrive() from
// how wet the road is and how hard it is coming down. All of it runs smoothly from the dry figures (w = 0) to the full
// ones, so drivers ease off as the rain rolls in and pick up again as the road dries.
//   w     how bad it is, 0 to 1            snow  whether it is snow
//   slow  cruising speed, as a share       bend  a further share off in bends and at junctions
//   gap   extra seconds left to the car ahead
//   ease  twice the slowing they plan for (m/s/s): lower means braking earlier and more gently
//   brk, hard, acc   ordinary braking, all the tires have, and pulling away (m/s/s)
//   far   how much farther up the road they start to react (m)
// Races, timed runs, the daily challenge and ghosts never come through here: trafficWet() is 0 there.
const WD = {w: 0, snow: false, slow: 1, bend: 1, gap: 0, ease: 5, brk: 6, hard: 6, acc: 2, far: 0};
const trafficWet = () => SHOWCASE || !S || EVT !== null ? 0 : clamp(Math.max(S.rain || 0, 0.4 * wxFall()), 0, 1);
function wetDrive() {
  const w = WD.w = trafficWet(), sn = WD.snow = w > 0 && wxFlakes(), hold = wxHold();
  WD.slow = Math.sqrt(hold) * (1 - 0.04 * w); WD.bend = 1 - (sn ? 0.12 : 0.08) * w;
  WD.gap = (sn ? 1.5 : 0.8) * w; WD.far = (sn ? 70 : 40) * w;
  WD.ease = 5 * (1 - (sn ? 0.6 : 0.4) * w); WD.brk = 6 * (1 - (sn ? 0.6 : 0.4) * w); WD.hard = 6 * Math.min(1, hold * 1.15); WD.acc = 2 * (1 - (sn ? 0.5 : 0.3) * w);
  return WD;
}
// The speed to keep behind something ov fast and gap meters ahead (bumper to bumper): stopping stop meters short of it,
// and base meters back once rolling, plus the wet road's extra seconds. A driver caught out (c.late) forgets the extra
function wetFollow(c, gap, ov, stop, base) {
  const late = c.late > 0, room = base + (late ? 0 : WD.gap * c.v), dv = c.v - ov;
  if (dv > 0 && gap - stop < dv * dv / (2 * WD.brk)) c.hard = true;   // (gentle braking will not do it)
  if (gap < stop) return 0;
  const plan = Math.sqrt(ov * ov + WD.ease * 1.4 * Math.max(0, gap - stop - 2));   // (seen from far off: braking to its speed by the time it is there)
  return gap < 36 + WD.far ? Math.min(plan, Math.max(0, ov + (gap - room) * 0.5 * (late ? 1 : 1 - 0.3 * WD.w))) : plan;
}
// Now and then, on a properly wet road, a car slips: its tail steps out a few degrees and it slides a hand's width or two
// toward the outside before the driver gathers it up; or a driver is caught too close and brakes late and hard. About
// one car in five does either in ten minutes of heavy rain, a few times that in snow. k: how hard the road bends
function wetSlip(c, k, dt) {
  c.hard = false;
  if (c.late > 0) c.late -= dt;
  const q = c.slip;
  if (q) {
    q.t += dt; const s = q.t / q.T;
    if (s >= 1) { c.slip = null; c.sy = c.sh = 0; return; }
    const e = Math.sin(Math.PI * s) ** 2; c.sy = q.side * q.y * e; c.sh = -q.side * q.a * Math.sin(2 * Math.PI * s) * (1 - 0.5 * s);
    return;
  }
  if (WD.w < 0.4 || c.wreck) return;
  const sn = WD.snow, busy = Math.abs(k) > 0.006 || c.turn || c.slowing;
  if (c.v > (sn ? 4 : 8) && Math.random() < WD.w * WD.w * (sn ? 0.002 : 0.0005) * (busy ? 3 : 0.4) * dt) wetSlide(c, 1);
  if (c.v > 9 && !(c.late > 0) && Math.random() < WD.w * WD.w * (sn ? 0.0012 : 0.0004) * dt) c.late = 5;
}
function wetSlide(c, much) {
  const sn = WD.snow, side = Math.random() < 0.5 ? -1 : 1;
  c.slip = {t: 0, T: (sn ? 1.9 : 1.3) + Math.random() * 0.6, side, y: (c.turn ? 0.15 : sn ? 0.45 : 0.3) * much, a: (sn ? 0.15 : 0.09) * much * (0.7 + Math.random() * 0.6)};
}
// Its speed at the end of the step, with the brakes the road allows. Standing on them in the wet wiggles the car
function wetSpeed(c, want, dt) {
  const down = want < c.v, hard = down && c.hard;
  if (hard && WD.w > 0.4 && !c.slip && c.v > 5 && c.v - want > 3 && c.late > 0) { wetSlide(c, 0.7); c.late = 0; }
  c.slowing = down && c.v - want > 0.5;
  c.v = approach(c.v, Math.max(0, want), (down ? hard ? WD.hard : WD.brk : WD.acc) * dt);
}
// The slide on top of its place on the road (fx, fy stay the road's way)
function wetPose(c) { if (!c.slip) return; c.x -= c.fy * c.sy; c.y += c.fx * c.sy; c.h += c.sh; }
// Lamps in the rain: each driver switches them on at their own moment as it comes down, and off as it clears
function wetLamps(c) {
  if (c.lampAt === undefined) c.lampAt = 0.05 + Math.random() * 0.25;
  const f = EVT !== null || SHOWCASE ? 0 : Math.max(wxFall(), 0.3 * (S.rain || 0));
  return (c.lampOn = f > (c.lampOn ? 0.5 : 1) * c.lampAt);
}
// Whether the car being drawn (not yours) has its lamps lit: from the evening, or in the rain
const othersLit = () => isDusk() || (!SHOWCASE && (NIGHT_CAR && NIGHT_CAR.on !== undefined ? NIGHT_CAR.on : EVT !== null && wxFall() > 0.3));
// Spray behind the other cars near the camera, the six nearest (yours and a race's field have theirs in drawDust)
function wetSpray() {
  if (WD.w < 0.15 || EVT !== null || MAP_KIND !== 'world') return;
  let n = 0;
  for (const L of [WL.s === S ? WL.cars : [], TL.s === S ? TL.cars : []]) for (const c of L) {
    if (n >= 6 || c.li < 0 || c.wreck || c.v < 6 || Math.abs(c.x - CAMX) > 60 || Math.abs(c.y - CAMY) > 60) continue;
    n++; spray(c.x, c.y, c.h, c.v);
  }
}
