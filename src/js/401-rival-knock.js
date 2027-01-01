/* ---------- A rival knocked loose ---------- */
// A racer normally runs along the road (ai.u) at a place across it (ai.lat). Hit it hard, or catch its tail, and for a few
// seconds it is a loose car instead (ai.kn, its real speed, heading and spin in the world): it slides on its tires, turns,
// may leave the road, and its driver has to gather it up. A small angle is caught with the wheel; past about 45 degrees it
// is a spin, and it has to stop and turn round before it drives on. aiHitPlayer (400) starts it, aiStep runs it in place
// of the driving, and so does srDrive for a street racer (409). The drag strip, motocross and drift battles (whose rival
// drives for real) keep the plain shove.
const KN_HARD = 2.2, KN_TWIST = 0.4;   // the closing speed (m/s) and the twist (rad/s) that break its tires loose
const knCan = ai => !ai.dc && !ai.rp && !(ai.hz > 0) && !(EVT !== null && (RX.kind === 'strip' || isMxMap()));
// The blow: the speed it leaves the rival with, and how fast it turns it
function knHit(ai, pose, vx, vy, dw, closing) {
  if (!ai.kn && (!knCan(ai) || closing < KN_HARD && Math.abs(dw) < KN_TWIST)) return false;
  const two = isBike(ai.body) || isAtc(ai.body), K = ai.kn || (ai.kn = {h: pose.h, w: 0, t: 0, spun: false, turn: null, two});
  if (K.turn !== null && closing > 1) { K.turn = null; K.spun = Math.abs(wrapA(K.h - Math.atan2(pose.dy, pose.dx))) > 0.75; }   // (hit again while turning round)
  K.vx = vx; K.vy = vy; K.w = clamp(K.w + dw * (two ? 0.25 : 1), -4, 4); ai.slip = null;
  return true;
}
// How far across the road a rival can be pushed, as [lowest, highest] ai.lat: to the speedway's walls, the city's walls, the
// rocks beside a trail, or its own width and a bit onto the grass
function knEdges(ai, x, y, dx, dy) {
  const w = aiDims(ai).w;
  if (isOvalMap()) {
    const o = ovalO(x, y).o, out = Math.max(0, OV_OUTER - w - 0.2 - o), inn = Math.max(0, o - OV_INNER - w - 0.2);
    return ovalO(x - dy, y + dx).o > o ? [ai.lat - inn, ai.lat + out] : [ai.lat - out, ai.lat + inn];
  }
  const e = isNightCity() ? nightHw(ai.u) - 1.2 : hasBlocks() ? CFG.RW - w + 1.1 : CFG.RW + 2.5;
  return [-e, e];
}
// One step. dx, dy: the way the road runs there. Gives back how far along the road it went
function knStep(ai, dt, x, y, dx, dy) {
  const K = ai.kn, lx = -dy, ly = dx, road = Math.atan2(dy, dx), yaw = wrapA(K.h - road), off = Math.abs(ai.lat) > CFG.RW && !isOvalMap() && !isNightCity();
  const G = clamp(ai.latG || 8, 2.5, 10) * (off ? 0.65 : 1), c = Math.cos(K.h), s = Math.sin(K.h), sp = Math.hypot(K.vx, K.vy);
  let vf = K.vx * c + K.vy * s, vs = -K.vx * s + K.vy * c, free = false;
  K.t += dt;
  if (K.turn === null) {
    if (Math.abs(yaw) > 0.75 && !K.two) K.spun = true;
    vs = approach(vs, 0, G * 0.6 * dt); vf = approach(vf, 0, (K.spun ? G * 0.5 : off ? 3 : 1.2) * dt);   // (sliding tires; off the throttle, or standing on the brakes)
    if (K.spun) { K.w *= Math.exp(-0.8 * dt); K.w = approach(K.w, 0, (sp < 4 ? 5 : 0.8) * dt); }
    else if (K.t < 0.2 + 0.5 * (1.1 - (ai.skill || 0.8))) K.w *= Math.exp(-0.5 * dt);   // (before the driver reacts)
    else K.w += (-yaw * 7 - K.w * 3.5) * clamp(sp / 8, 0.35, 1) * dt;   // (steering into it)
    K.h += K.w * dt; K.vx = vf * c - vs * s; K.vy = vf * s + vs * c;
    if (K.spun && sp < 1.2 && Math.abs(K.w) < 0.6 || K.t > 7) { K.turn = 0.5; K.w = 0; }
    free = !K.spun && K.t > 0.3 && Math.abs(yaw) < 0.14 && Math.abs(K.w) < 0.5 && Math.abs(vs) < 1.2;
  } else {   // stopped: a moment to find a gear, then round to face the right way
    K.turn -= dt;
    const go = K.turn <= 0; if (go) K.h -= clamp(yaw, -1.5 * dt, 1.5 * dt);
    K.vx = approach(K.vx, go ? dx * 2 : 0, 4 * dt); K.vy = approach(K.vy, go ? dy * 2 : 0, 4 * dt);
    free = go && Math.abs(yaw) < 0.1;
  }
  let vt = K.vx * dx + K.vy * dy, vl = K.vx * lx + K.vy * ly;
  const [lo, hi] = knEdges(ai, x, y, dx, dy), du = vt * dt, lat = ai.lat + vl * dt;
  if (lat < lo && vl < 0 || lat > hi && vl > 0) {   // into the wall, or as far as the bank lets it go
    if (Math.abs(vl) > 3) K.w = clamp(K.w * 0.6 - Math.sign(vl) * Math.sin(yaw) * 0.8, -4, 4);
    vl *= -0.2; vt *= 0.97; K.vx = vt * dx + vl * lx; K.vy = vt * dy + vl * ly;
  } else ai.lat = lat;
  ai.v = Math.max(0, vt); ai.lv = vl; ai.latV = 0; ai.nose = 0; ai.yaw = wrapA(K.h - road); ai.latT = ai.lat; if (!ai.sr) ai.laneT = 0.3; ai.wob = 0;
  if (free) ai.kn = null;
  return du;
}
// Back on its wheels but still on the grass: it can't race there, and it drives back on
const knGrass = (ai, a) => Math.abs(ai.lat) > CFG.RW + 0.3 && !isOvalMap() && !isNightCity() && !hasBlocks() ? Math.min(a, ai.v > 16 ? -3 : 1.5) : a;
