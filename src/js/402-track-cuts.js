/* ---------- Leaving the course in a race: you pay for time gained, never for time lost ---------- */
// One rule on every race course (not the drag strip, a drift battle, Midnight City's streets or the speedway, whose apron
// is yours to use: the inner wall keeps you out of the infield). The car is off when all
// of it is past the edge. Nothing is charged while it is out there. Once it has been back on for a second, two questions:
//   1. Was it a short cut? The distance driven is measured against the racing line's between the same two places.
//      Running wide, spinning or driving straight off is a longer way round, so it is free, whatever the clock says.
//   2. Did it save time? courseTime() works out how long this car needs to do that stretch on the course from the speed it
//      left at. The speed it came back with counts too, for and against: rejoin slowly and that loss is taken off.
// The penalty is the time saved plus a tenth and 0.2 s, once, with the reason on the screen. The reference is the racing
// line's own speeds (410) made slower by how you have really been driving in this race (cut.pace), so a cut never pays
// for a slower driver either.
//   A checkpoint missed by the cut: nothing is worked out until you have been back for it, so its cost is counted in.
//   Went back and drove the part you skipped: the penalty is taken off again.
//   Knocked off by a racer beside or behind you: the first 3 s of any gain are forgiven.
// Racers never need this: their place is a distance along the road and aiLane holds them inside its edges, so they
// cannot cut a corner, pushed or not.
const CUT_EDGE = 0.3, CUT_BACK = 1, CUT_MIN = 0.1;
const cutsCount = () => RX && RX.kind !== 'strip' && !RX.db && !isNightMap() && !isOvalMap();
const penHud = () => RX.pen ? ` (+${RX.pen.toFixed(1)} s ${cutName()})` : '';
const penText = () => `${RX.pen.toFixed(1)} s for ${cutName()}`;
const cutName = () => MAP_KIND === 'airfield' ? 'cutting inside the cones' : isPlot() ? 'cutting across the lines' : 'cutting the course';
// What this car can do round here, worked out once on the grid: the racing line's limits, and a lap's speeds along it
function cutRef() {
  ensureRacingLine();
  const lim = racingLimits(); racingEnvelope(lim);
  const n = RL.n, R = {n, loop: RL.loop, ds: RL.ds, F: RL.envF, G: RL.G, K: RL.K, lim, V: new Float32Array(n)};
  let v = R.loop ? 15 : 1;
  for (let k = 0; k < (R.loop ? 2 : 1); k++) for (let i = 0; i < n; i++) { R.V[i] = v; v = cutStep(R, i, v); }
  return R;
}
// The speed at the next point of the line, flat out or as the bends allow
function cutStep(R, i, v) {
  const L = R.lim, use = Math.min(0.98, v * v * R.K[i] / (L.lat / 0.75)), q = Math.max(v, 3), j = i + 1 < R.n ? i + 1 : R.loop ? 0 : i;
  const a = Math.min(L.trac * Math.sqrt(1 - use * use), L.P / (L.m * q)) - (0.15 + 0.00035 * (CFG.dragMul || 1) * v * v);
  return Math.max(1, Math.min(R.F[j], L.vTop, Math.sqrt(Math.max(1, v * v + 2 * a * R.G[i]))));
}
// Seconds and meters along the line from u0 to u1 (progress, so it may run over the start line), starting at speed v
function courseTime(R, u0, u1, v) {
  let t = 0, m = 0;
  const i1 = Math.round(u1 / R.ds);
  for (let k = Math.round(u0 / R.ds); k < i1; k++) {
    const i = R.loop ? ((k % R.n) + R.n) % R.n : clamp(k, 0, R.n - 1);
    v = clamp(v, 1, Math.max(1, R.F[i])); const w = cutStep(R, i, v);
    t += R.G[i] * 2 / (v + w); m += R.G[i]; v = w;
  }
  return {t, m, v};
}
// Every step of a race, from eventTick. u: the nearest point of the road, p: pointAt(u)
function cutTick(dt, u, p) {
  if (!cutsCount() || RX.done !== null) return;
  const C = RX.cut || (RX.cut = {R: cutRef(), on: null, off: false, back: 0, path: 0, x: S.x, y: S.y, ot: 0, rt: 4, at: 4, last: null, knock: -9, said: 0});
  C.path += Math.hypot(S.x - C.x, S.y - C.y); C.x = S.x; C.y = S.y;
  if (RX.t <= 0) return;
  const rh = S.h - Math.atan2(p.dy, p.dx), c = Math.cos(rh), s = Math.sin(rh), f = wkFoot(CFG.body), d = Math.hypot(S.x - p.x, S.y - p.y);
  const U = (ROUTE_OPEN ? 0 : RX.lap * RX.L) + u, v = S.v * c - S.vy * s;   // how far round, not held back at a missed gate as RX.prog is; speed along the road
  const out = d - f.w * Math.abs(c) - (f.u1 - f.u0) / 2 * Math.abs(s) > CFG.RW + CUT_EDGE;
  const owed = RX.lap >= 0 && RX.cpNext < 3 && u > RX.cps[RX.cpNext] + 12;   // (past a gate not driven through)
  if (!C.off) {
    if (out) { C.off = true; C.back = 0; C.ot = 0; C.kn = RX.t - C.knock < 1.5; }
    else {
      C.on = {u: U, t: RX.t, v: Math.hypot(S.v, S.vy)}; C.path = 0;   // (the whole speed, whichever way it points: a car already turned in for the cut would have kept it on the road)
      // How you really go against the line's own speeds, on the course and moving
      const V = C.R.V[Math.min(C.R.n - 1, Math.floor(u / C.R.ds))];
      if (v > V * 0.25) { C.at += dt; C.rt += v * dt / V; }
      // Gone back to where the last cut began: it is given back
      if (C.last && U < C.last.u0 + 12) { RX.pen = Math.max(0, RX.pen - C.last.pen); raceNote('You went back: penalty removed', '#95c46e'); C.last = null; renderEventHud(); }
      else if (C.last && U > C.last.u1 + 400) C.last = null;
      return;
    }
  }
  if (out) C.ot += dt;
  C.back = d > CFG.RW || owed ? 0 : C.back + dt;
  if (C.back >= CUT_BACK) cutJudge(C, U, v);
}
// Back on the course (or over the finish line): what was the time off it worth?
function cutJudge(C, U, v) {
  const a = C.on; C.off = false;
  if (!a) return;
  // (said twice a race at most, and only after a real trip off)
  const T = RX.t - a.t, path = C.path, quiet = () => { if (C.ot > 1 && RX.prog < RX.target && ++C.said < 3) log('Off the course, no time gained: no penalty.'); };
  C.on = {u: U, t: RX.t, v}; C.path = 0;
  if (U <= a.u) return;
  const q = courseTime(C.R, a.u, U, a.v);
  if (q.m - path < 1.5) return quiet();   // (no shorter than the road)
  const pace = clamp(C.at / C.rt, 1, hasBlocks() ? 4 : 2.2);
  // From here on: this car at the speed it has now, and at the speed the road would have given it. Over 400 m, or to the flag
  const end = ROUTE_OPEN ? RX.uEnd : RX.target, on = Math.max(U, Math.min(end, U + 400)), rest = courseTime(C.R, U, on, q.v).t - courseTime(C.R, U, on, v).t;
  let gain = q.t * pace - T + rest;
  if (C.kn && gain < 3) return quiet();
  if (gain < CUT_MIN) return quiet();
  const pen = Math.ceil((gain * 1.1 + 0.2) * 10) / 10;
  RX.pen = (RX.pen || 0) + pen; C.last = {u0: a.u, u1: U, pen};
  const why = MAP_KIND === 'airfield' ? 'Cut inside the cones' : isPlot() ? 'Cut across the lines' : U - a.u > 300 ? 'Took a short cut' : 'Cut the corner';
  raceNote(`${why}: +${pen.toFixed(1)} s`, '#f0a030'); sfx('clunk'); renderEventHud();
}
// Over the finish line while off the course, or only just back
function cutFinish() { const C = RX.cut; if (C && C.off && C.on) cutJudge(C, ROUTE_OPEN ? RX.uEnd : RX.target, S.v); }
// A line across the screen for a few seconds
let RACE_NOTE = 0;
function raceNote(text, col) {
  let el = $('raceNote');
  if (!el) { el = document.createElement('div'); el.id = 'raceNote'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = text; el.style.color = col; el.hidden = false; clearTimeout(RACE_NOTE); RACE_NOTE = setTimeout(() => { el.hidden = true; }, 3500);
}
