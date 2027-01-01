/* ---------- Tire heat ---------- */
// The user (2026-12-31): "add tire heat too", as realistic as the brakes: an ordinary tire never asks you to think about it,
// a slick is weak until it is warm, and any tire goes greasy when it is overheated.
// Each axle's tires have a temperature (S.trF, S.trR, in C). Rubber sliding over the road heats them (force x the speed it
// slides at: cornering, braking, wheelspin, a locked wheel), rolling adds a little, and so do hot brakes. Air, speed and a
// wet road cool them. S.tkF and S.tkR are what is left of each axle's grip: always 1 or less, so every figure tuned to a
// real test (skidpad, 0-60, stops) is the tire at its best, and a stock tire is at its best from cold.
//   cold  the temperature where it is at its weakest (raw: the share of its grip it has there)
//   warm  full grip from here
//   hot   greasy from here, down to `low` of its grip 50 C on
const TIRE_KINDS = {
  street: {cold: 0, warm: 0, raw: 1, hot: 108, low: 0.88},
  sport: {cold: 5, warm: 40, raw: 0.96, hot: 112, low: 0.88},
  semi: {cold: 10, warm: 60, raw: 0.92, hot: 116, low: 0.87},
  slick: {cold: 10, warm: 68, raw: 0.84, hot: 122, low: 0.86},
  drag: {cold: 10, warm: 72, raw: 0.74, hot: 135, low: 0.85},   // (drag slicks: a burnout first, or they spin)
  terrain: {cold: 0, warm: 0, raw: 1, hot: 100, low: 0.87},
  mud: {cold: 0, warm: 0, raw: 1, hot: 90, low: 0.85},
  rally: {cold: 0, warm: 0, raw: 1, hot: 100, low: 0.87},
  winter: {cold: 0, warm: 0, raw: 1, hot: 66, low: 0.85},
  balloon: {cold: 0, warm: 0, raw: 1, hot: 95, low: 0.88},
  truck: {cold: 0, warm: 0, raw: 1, hot: 118, low: 0.9}
};
const TIRE_GREASE = 50;
// Once a tire is up to temperature, sliding heats it more slowly (2026-12-31, the user: "tires get greasy too fast i think": one
// hard corner held for 9 s did it): the heat soaks into the whole tire. k: the share that still tells; most: the fastest it
// can climb, C/s, however hard the wheels spin. Below that temperature nothing changed, so a burnout still wakes slicks up
const TIRE_SOAK = {k: 0.42, most: 9};
// The set a car is on: {k: its kind, c: the heat an axle's tires hold, J/C}. A heavy car's tires are bigger, but not by as much
// as it weighs, and a grippy car's are wider, so an old muscle car cooks its tires long before a modern
// sports car does. A bike's are small for its weight
function tireSpec(id, m = {}) {
  const C = CARS[id]; if (C.horse) return null;
  const dt = tierOf(m.dirt), wt = tierOf(m.winter), ty = tierOf(m.tyres), mu = C.grip ? C.grip[1] : 0.95;
  const k = isAtc(id) ? 'balloon' : dt ? ['', 'terrain', 'mud', 'rally'][dt] : wt ? 'winter' : ty ? ['', 'sport', 'semi', 'slick', 'drag'][ty] : C.semi ? 'truck' : 'street';
  return {k: TIRE_KINDS[k], name: k, c: (isBike(id) ? 2000 : 3000) * Math.pow((C.mass || 1300) / 1300, 0.7) * Math.pow(clamp(mu, 0.7, 1.4) / 0.95, 1.5)};
}
const tireGripAt = (K, T) => {
  if (T < K.warm) { const u = Math.min(1.2, (K.warm - T) / (K.warm - K.cold)); return 1 - (1 - K.raw) * u; }
  if (T <= K.hot) return 1;
  const u = Math.min(1, (T - K.hot) / TIRE_GREASE); return 1 - (1 - K.low) * u * u * (3 - 2 * u);
};
const tireAir = () => (SEA.on ? seaAir() : S.snow ? -5 : 20) - 4 * (S.rain || 0);
// Before the forces of a step: how much of each axle's grip its heat leaves. On loose ground and in the wet the surface decides
// more than the rubber does, so it counts for less there
function tireHeatGrip() {
  const W = CFG.tire;
  if (!W || S.ball || MAP_KIND === 'frost') { S.tkF = S.tkR = 1; return; }
  if (S.trF === undefined || EVT !== null && RX && RX.armed === false) tireStart();   // (they stay in their blankets until you line up)
  const less = (onDirt() ? 0.25 : 1) * (1 - 0.8 * Math.min(1, S.rain || 0));
  S.tkF = 1 - (1 - tireGripAt(W.k, S.trF)) * less; S.tkR = 1 - (1 - tireGripAt(W.k, S.trR)) * less;
}
// The heat of a step. qF, qR: each axle's sliding, in watts (N x m/s)
function tireHeat(dt, qF, qR) {
  const W = CFG.tire; if (!W || S.trF === undefined) return;
  const v = Math.abs(S.v), A = tireAir(), loose = onDirt(), share = loose ? 0.15 : 0.5 * (1 - 0.4 * (S.rain || 0));
  const roll = CFG.mass * 9.81 * 0.004 * v, cool = 0.006 + 0.0016 * Math.pow(v, 0.7) * (1 + 1.5 * (S.rain || 0)) + (loose ? 0.004 : 0);
  const step = (T, q, bk) => { const over = Math.max(0, T - W.k.hot); let h = q * share / W.c; if (T > W.k.warm) { h *= TIRE_SOAK.k; h /= 1 + h / TIRE_SOAK.most; }
    return clamp(T + (h + roll / W.c - (T - A) * cool - 0.002 * over * over + Math.max(0, (bk || 0) - 80) * 0.0004) * dt, -30, 260); };
  S.trF = step(S.trF, qF, S.bkF); S.trR = step(S.trR, qR, S.bkR);
  if (SHOWCASE || !S.started) return;
  const w = WARMTH[warmKey()]; if (w) w.tr = [S.trF, S.trR];   // (kept for when you get back in: 080)
  const k = Math.min(S.tkF, S.tkR), drift = MAP_KIND === 'drift' || driftHere();
  if (!S.trTold && k < 0.96 && Math.max(S.trF, S.trR) > W.k.hot) { S.trTold = true; if (!drift) log('Your tires are too hot and going greasy. Ease off for a bit and the grip comes back.', 'warn'); }
  if (!S.trCold && k < 0.95 && Math.max(S.trF, S.trR) < W.k.warm && (S.tireUse || 0) > 0.8 && v > 9 && !loose) { S.trCold = true; log(W.name === 'drag' ? 'Cold drag slicks: spin them up in a burnout before you launch.' : W.name === 'slick' ? 'Cold slicks: they wake up after a few corners. Easy until then.' : 'These tires grip best warm. Give them a few corners.', 'warn'); }
}
// How warm they start: as you left them, or as cold as the day, so a burnout before a run is worth doing on soft tires. A race,
// timed run or online game starts with them ready: nobody is held on a grid on cold slicks
function tireStart() {
  const K = CFG.tire.k, A = tireAir(), race = EVT !== null || RACE !== null || ogOn();
  if (race) { S.trF = S.trR = Math.max(A, 40, K.warm + 5); return; }
  const w = WARMTH[warmKey()], k = w && w.tr ? Math.exp(-Math.max(0, (performance.now() - w.at) / 1000, storyMin() - w.min) * 0.006) : 0;
  S.trF = k ? A + (w.tr[0] - A) * k : A; S.trR = k ? A + (w.tr[1] - A) * k : A;
}
// What the racing line counts on, in steps of a fiftieth rounded down, so it is not worked out again every frame (410)
function tireLine() {
  if (!CFG.tire || S.tkF === undefined) return 1;
  const k = Math.min(S.tkF, S.tkR), was = S.tkLine || 1;
  return S.tkLine = k > 0.995 ? 1 : k < was || k > was + 0.03 ? Math.floor(k * 50) / 50 : was;
}
// For the readout: the axle that is furthest from its best, or else the hotter. lv: -1 cold, 0 good, 1 getting hot, 2 greasy
function tireTemp() {
  const W = CFG.tire; if (!W || S.trF === undefined || S.ball) return null;
  const T = tireGripAt(W.k, S.trF) < tireGripAt(W.k, S.trR) ? S.trF : tireGripAt(W.k, S.trF) > tireGripAt(W.k, S.trR) ? S.trR : Math.max(S.trF, S.trR), K = W.k;
  return {t: T, lv: tireGripAt(K, T) < 0.985 ? (T < K.warm ? -1 : 2) : T > K.hot - 12 ? 1 : 0};
}
