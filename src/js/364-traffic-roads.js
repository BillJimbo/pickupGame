/* ---------- Where the county's traffic goes at the end of a road ---------- */
// Nearly every county road ends at a place (a town, a pass, a track), not at another county road, so traffic that knew
// only WORLD.links turned round at three ends in four and queued behind whoever was turning. Here every end leads on:
//   trNet()   the roads traffic can use: WORLD.links (same numbers), then the roads through the places in between
//             (TR_THRU: the pass, Old Notch Road, the gravel stages, the tracks; the mall's lot; the ways into Midnight
//             City), where each end leads (`ends`), and which county roads leave each road along the way (`exits`)
//   trAhead(c, ...)   one car's junctions: choosing a way, slowing for it, waiting for a gap and setting off on the curve
//   tlGate(c, ...)    the same for a town's car that leaves town by a county road
//   trMove(c)         a car whose curve took it into or out of a town, or Midnight City, joins the traffic there
// A track with drivers lapping it is one way, theirs, and few cars go by it (`venue`). The ways that lead only to an
// off-road trail, the bike parks, the Fairground or the speedway's gate are `dead`: a car is hardly ever sent there, one at
// a time, and is taken away as soon as nobody is looking; only one that arrives in plain view turns round.
const TR = {W: null};
const TR_THRU = {
  pass: {top: 16}, notch: {top: 15, closed: false}, rally: {top: 11}, forest: {top: 11}, strip: {top: 20, closed: false, venue: true},
  lot: {top: 7, one: 1}, circuit: {top: 18, one: 1, venue: true}, short: {top: 18, one: 1, venue: true}, airfield: {top: 18, one: 1, venue: true}, drift: {top: 14, one: 1, venue: true},
  lakeside: {top: 18, one: 1, venue: true}, kestrel: {top: 18, one: 1, venue: true}, mesa: {top: 18, one: 1, venue: true},
};
const TR_TOWN = {willow: 1, suburb: 1, city: 1};
// A polyline with its corners rounded, r meters before and after each
function trRound(P, r) {
  const out = [P[0]];
  for (let i = 1; i + 1 < P.length; i++) {
    const [a, b, c] = [P[i - 1], P[i], P[i + 1]], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const p = [b[0] + (a[0] - b[0]) / la * r, b[1] + (a[1] - b[1]) / la * r], q = [b[0] + (c[0] - b[0]) / lc * r, b[1] + (c[1] - b[1]) / lc * r];
    for (let k = 0; k <= 6; k++) { const t = k / 6, s = 1 - t; out.push([s * s * p[0] + 2 * s * t * b[0] + t * t * q[0], s * s * p[1] + 2 * s * t * b[1] + t * t * q[1]]); }
  }
  out.push(P[P.length - 1]);
  return out;
}
const trLen = Lk => { const c = wlCum(Lk); return c[c.length - 1]; };
// The nearest point of a road to a spot: {d, u}
function trNear(Lk, x, y) {
  const c = wlCum(Lk), P = Lk.pts; let d = 1e9, u = 0;
  for (let k = 0; k + 1 < c.length; k++) {
    const a = P[k], b = P[(k + 1) % P.length], len = c[k + 1] - c[k] || 0.01, dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len;
    const t = clamp((x - a[0]) * dx + (y - a[1]) * dy, 0, len), q = Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y);
    if (q < d) { d = q; u = c[k] + t; }
  }
  return {d, u};
}
function trNet() {
  if (TR.W === WORLD) return TR;
  TR.W = WORLD;
  const L = WORLD.links, roads = TR.roads = L.slice(), region = k => WORLD.regions.find(R => R.kind === k), T = townLines();
  const add = (k, pts, o) => { const R = region(k); if (R && pts) roads.push({pts: pts.map(([x, y]) => [x + R.ox, y + R.oy]), closed: true, rw: R.rw, kind: k, one: 0, ...o}); };
  for (const k in TR_THRU) add(k, region(k) && region(k).route, TR_THRU[k]);
  // the mall's parking lot: in from town and across it to the airfield road, and round its west side from north to south
  add('plot', trRound([[0, 110], [44, 110], [44, 84], [346, 84], [346, 110], [360, 110]], 9), {closed: false, top: 7});
  add('plot', trRound([[180, 0], [180, 22], [20, 22], [20, 202], [180, 202], [180, 220]], 9), {closed: false, top: 7});
  // Midnight City's two ways in, as far as the city corner each comes to (cor), and how far round it the city's lane is
  add('night', [[-131, 0], [-68, 0]], {closed: false, top: 11, rw: 5, city: {cor: [-50, 0], on: [-18, 0]}});
  add('night', [[750, -81], [750, -20]], {closed: false, top: 11, rw: 5, city: {cor: [750, 0], on: [750, 32]}});
  const n = roads.length, ends = TR.ends = roads.map(() => [null, null]), exits = TR.exits = roads.map(() => []);
  T.lines.forEach(a => { a.gates = []; });
  for (let li = 0; li < n; li++) {
    const Lk = roads[li]; if (Lk.closed) continue;
    for (const s of [0, 1]) {
      const p = s ? Lk.pts[Lk.pts.length - 1] : Lk.pts[0], e = li < L.length ? s ? Lk.b : Lk.a : null, E = ends[li][s] = {k: 'dead', x: p[0], y: p[1], li, s};
      if (Lk.city && s) { E.k = 'night'; continue; }
      if (e && TR_TOWN[e.r]) { trTownGate(E, T.towns.find(t => t.R.kind === e.r)); continue; }
      let best = null;
      const to = e && !e.link && roads.findIndex(q => q.kind === e.r);   // (to the road through that place, where there is one)
      for (let j = to > 0 ? to : 0; j < (to > 0 ? to + (e.r === 'plot' ? 2 : 1) : n); j++) if (j !== li) { const q = trNear(roads[j], p[0], p[1]); if (q.d < 16 && (!best || q.d < best.d - 0.01)) best = {d: q.d, li: j, u: q.u}; }
      if (!best) continue;
      const M = roads[best.li], ml = trLen(M), open = !M.closed, end = open && best.u < 2 ? 0 : open && best.u > ml - 2 ? 1 : -1;
      Object.assign(E, {k: 'road', to: best.li, u: end === 0 ? 0 : end === 1 ? ml : best.u, end});
      if (end < 0) exits[best.li].push({li, s, u: best.u, x: p[0], y: p[1]});
    }
  }
  // Two roads that share their last stretch (to the driving school): cars on one look out for those on the other there
  TR.twin = roads.map(() => null);
  for (let i = 0; i < L.length; i++) for (let j = 0; j < L.length; j++) for (const s of [0, 1]) for (const z of [0, 1]) {
    const E = ends[i][s], F = ends[j][z]; if (i === j || !E || !F || Math.hypot(E.x - F.x, E.y - F.y) > 1) continue;
    const at = d => { const p = trPt(wlAt(L[i], s ? trLen(L[i]) - d : d)), q = wlAt(L[j], z ? trLen(L[j]) - d : d); return Math.hypot(p.x - q.x, p.y - q.y); };
    let d = 0; while (d < 300 && at(d + 5) < 4.6) d += 5;
    if (d > 5) TR.twin[i] = {li: j, s, z, d};
  }
  // Where each way along each road leads in the end: live once it gets to a town, the Beltway or through to one
  const live = TR.live = roads.map(() => [false, false]), loop = (li, but) => !!roads[li].ring || exits[li].some(q => q.li !== but && live[q.li][1 - q.s]);
  const end = (li, s) => { const E = ends[li][s]; if (!E || E.k === 'dead') return false; if (E.k !== 'road') return true; return roads[E.to].closed ? loop(E.to, li) : E.end >= 0 ? live[E.to][1 - E.end] : live[E.to][0] || live[E.to][1]; };
  for (let again = true; again;) { again = false; for (let li = 0; li < n; li++) for (const s of [0, 1]) if (!roads[li].closed && !live[li][s] && end(li, s)) live[li][s] = again = true; }
  TR.w = roads.map((Lk, li) => Lk.closed ? [1, 1] : [0, 1].map(s => { const E = ends[li][s]; return !live[li][s] ? 0.04 : E.k === 'road' && roads[E.to].venue ? 0.35 : 1; }));
  TR.loopLive = roads.map((Lk, li) => Lk.closed && loop(li, -1));
  // Where the lot's two ways cross: the second gives way to the first
  TR.cross = [];
  const [A, B] = roads.map((q, i) => i).filter(i => roads[i].kind === 'plot');
  if (B) for (let u = 0; u < trLen(roads[A]); u++) { const p = wlAt(roads[A], u), q = trNear(roads[B], p.x, p.y); if (q.d < 0.6 && !TR.cross.some(o => Math.abs(o.ua - u) < 20)) TR.cross.push({a: A, ua: u, b: B, ub: q.u}); }
  return TR;
}
// A county road's end at a town: straight on into a street, out onto the middle of one, or in at a turning circle
function trTownGate(E, T) {
  if (!T) return;
  let best = null;
  for (const a of T.drive) { const q = trNear(a, E.x, E.y); if (q.d < 3 && (!best || q.d < best.d)) best = {d: q.d, a, u: q.u}; }
  if (best) { const len = TL_LEN(best.a); E.how = best.u < 2 || best.u > len - 2 ? 'end' : 'mid'; E.u = best.u < 2 ? 0 : best.u > len - 2 ? len : best.u; }
  else for (const a of T.drive) if (a.ring && Math.abs(Math.hypot(E.x - a.ring.cx, E.y - a.ring.cy) - a.ring.R) < 3) { best = {a}; E.how = 'circle'; E.u = TL_LEN(a); }
  if (!best) return;
  E.k = 'town'; E.town = T; E.a = best.a; E.tl = TL.lines.indexOf(best.a);
  best.a.gates.push(E);
}
// How far ahead o is of c where their two roads share the pavement, or null
function trTwin(c, o) {
  const Q = TR.twin[c.li]; if (o.li !== Q.li || o.turn || c.turn) return leadGap(c, o);
  const a = Q.s ? trLen(TR.roads[c.li]) - c.u : c.u, b = Q.z ? trLen(TR.roads[o.li]) - o.u : o.u, to = (c.dir > 0) === !!Q.s;
  if (to !== ((o.dir > 0) === !!Q.z) || b > Q.d + 4 || a > Q.d + 25) return null;
  return (to ? a - b : b - a) || (o.li > c.li ? 0.01 : null);
}
// Is a car where it can be seen: near, or ahead of the camera and not too far off
function trSeen(c) {
  const ex = c.x - CAMX, ey = c.y - CAMY, d = Math.hypot(ex, ey);
  return d < 60 || (d < 260 && ex * Math.cos(CAMYAW) + ey * Math.sin(CAMYAW) > d * 0.45);
}
// How readily a car sets off along road li the way dir: nobody follows another to a dead end
function trWeight(li, dir) {
  const s = dir > 0 ? 1 : 0, E = TR.ends[li][s], w = TR.w[li][s] * (TL.full && E && E.k === 'town' && E.town === TL.now ? 0.3 : 1);
  return w > 0.1 ? w : WL.cars.some(o => o.li === li && o.dir === dir) ? 0 : w;
}
const trDir = (li, one) => { if (one) return 1; const a = trWeight(li, 1), b = trWeight(li, -1); return a + b > 0 ? (Math.random() * (a + b) < a ? 1 : -1) : TR.w[li][1] >= TR.w[li][0] ? 1 : -1; };
const trPt = q => ({x: q.x, y: q.y, dx: q.dx, dy: q.dy});
// A plan to turn: from u = at on road A (driven the way dir) onto road B at ub, the way d2. Where it begins (g before at) and
// ends (tu), the lane, the speed, the side, and whether it is a left turn (across the other lane)
function trPlan(A, at, dir, lane, B, ub, d2, l2, bl) {
  const a = trPt(wlAt(A, at)), b = trPt(wlAt(B, ub)), d1 = {dx: a.dx * dir, dy: a.dy * dir}, e2 = {dx: b.dx * d2, dy: b.dy * d2};
  const q = turnSpan(a, d1, lane, b, e2, l2, Math.max(1.6, Math.min(A.rw - lane, B.rw - l2)), 10), sin = d1.dx * e2.dy - d1.dy * e2.dx, on = d1.dx * e2.dx + d1.dy * e2.dy > 0.85;
  if (on) q.v = 12;   // (straight on)
  return Object.assign(q, {at, dir: d2, lane: l2, tu: B.closed ? ub + d2 * q.e : clamp(ub + d2 * q.e, 0, bl), u: ub, left: !on && sin < 0, on, x: b.x, y: b.y});
}
// Meters o still has to go to u (behind it: positive), the short way round a loop
function trTo(o, u, len, closed) { let s = (u - o.u) * o.dir; if (closed) { s = ((s % len) + len) % len; if (s > len * 0.7) s -= len; } return s; }
// Room to turn: nobody coming in the lane it joins, none in the one it crosses, nobody else turning there, and not you.
// The longer it has waited (c.wt), the smaller the gap it takes
function trGap(o, s, wt, c) {
  const fast = Math.max(0, o.v - 12) * 0.07;   // (from standing into fast traffic takes more room)
  return s > -(o.Lh + c.Lh + 2) && s < Math.max(o.Lh + c.Lh + 4 + o.v * (1.4 + fast * 0.7), o.v * (2.6 + fast + WD.gap * 0.5) + 6 - wt * 2);
}
// The one before it still on its way in or out of town
const trLast = (c, own) => own.some(o => o !== c && o.out && o.turn && o.turn.li === c.li && o.turn.dir === c.dir);
function trBusy(c, J, cars, own, li, B) {
  const wt = c.wt || 0, bl = trLen(B);
  if (trLast(c, own)) return true;
  for (const o of cars) {
    if (o === c || o.li < 0 || o.wreck) continue;
    if (o.turn && Math.hypot(o.x - J.x, o.y - J.y) < 16) return true;
    if (o.li !== li || o.out) continue;
    if (o.dir === J.dir ? Math.abs(o.lane - J.lane) < 1.5 && trGap(o, trTo(o, J.tu, bl, B.closed), wt, c) : J.left && !J.exit && trGap(o, trTo(o, J.u, bl, B.closed), wt, c)) return true;
  }
  if (J.exit && J.left) for (const o of own) if (o !== c && o.li === c.li && o.dir !== c.dir && !o.wreck && !o.turn && !o.out && trGap(o, trTo(o, J.at, J.al, J.ac), wt, c)) return true;
  const me = wlMe(), ex = J.x - me.x, ey = J.y - me.y, d = Math.hypot(ex, ey);   // you, on your way to the same spot (and not behind it in the queue)
  if (!me.foot && wt < 6 && me.v > 3 && d < me.v * 2.5 + 6 && (ex * Math.cos(S.h) + ey * Math.sin(S.h)) > d * 0.8 && (me.x - c.x) * c.fx + (me.y - c.y) * c.fy > -2) return true;
  return false;
}
// Up to a turn: slowing for it, stopping short of it while there is no room. True once it may set off
function trApproach(c, J, g, dt, busy) {
  const left = g - J.g, v = J.v * WD.bend, line = Math.min(left, g - (J.hold || 0));   // (line: how far to where it stops to wait, its nose clear of the road it is joining)
  let want = Math.sqrt(v * v + WD.ease * Math.max(0, left)), go = false;
  if (line < 14 + WD.far * 0.3) {
    if (!(J.set && line < 0.2) && busy()) { want = Math.min(want, line < 0.4 ? 0 : Math.sqrt(WD.ease * 1.2 * line)); if (c.v < 0.5) c.wt = (c.wt || 0) + dt; }
    else { J.set = line < 0.3; go = left <= 0; }   // (set: past the line with room, so it goes)
  }
  J.want = want;
  return go;
}
// Right round a turning circle from one way in to another (angles from its middle), the way traffic goes round it
function trCircle(r, a0, a1) {
  const at = [], from = a0 - 0.8, span = (((from - (a1 + 0.8)) % 6.2832) + 6.2832) % 6.2832, n = Math.max(1, Math.round(span / 0.7));
  for (let k = 0; k <= n; k++) { const a = from - span * k / n; at.push({x: r.cx + Math.cos(a) * r.R, y: r.cy + Math.sin(a) * r.R, h: a - Math.PI / 2}); }
  return at;
}
const trAngle = (r, p) => Math.atan2(p.y - r.cy, p.x - r.cx);
// The junction ahead of a county car: how fast it may go for it. -1 when the car has been taken away and put down elsewhere
function trAhead(c, len, me, dMe, dt) {
  const N = TR, Lk = N.roads[c.li];
  if (c.turn) return c.turn.v;
  let J = c.next;
  if (!J && !((c.scan = (c.scan || 0) - Math.max(0.5, c.v) * dt) > 0)) {
    c.scan = 4;   // (it looks every few meters)
    let near = null, ng = Lk.ring ? 140 : 75;   // the next county road off this one: taken or not, decided once on the way up to it
    for (const q of N.exits[c.li]) { let g = (q.u - c.u) * c.dir; if (Lk.closed) g = ((g % len) + len) % len; if (g > 30 && g < ng) { near = q; ng = g; } }
    if (!near) c.at = null;
    else if (c.at !== near) {
      c.at = near;
      const E = N.roads[near.li], s = near.s, d2 = s ? -1 : 1, el = trLen(E), P = trPlan(Lk, near.u, c.dir, c.lane, E, s ? el : 0, d2, wlLane(E, c.fast), el);
      let p = near.li === c.from ? 0 : trWeight(near.li, d2) * (Lk.ring ? 0.22 : Lk.closed ? 0.7 : 0.35);
      if (Lk.ring && P.left !== c.fast) p = 0;   // (off the Beltway from the lane on that side)
      if (Lk.closed && !Lk.ring && !N.loopLive[c.li]) p = 0.5;
      if (Math.random() < p) J = c.next = Object.assign(P, {exit: true, li: near.li, al: len, ac: !!Lk.closed});
    }
  }
  if (J && J.exit) {
    let g = (J.at - c.u) * c.dir; if (Lk.closed) { g = ((g % len) + len) % len; if (g > len - 40) g -= len; }
    if (trApproach(c, J, g, dt, () => trBusy(c, J, WL.cars, WL.cars, J.li, N.roads[J.li]) || (J.left && lapsNear(Lk, J.at, c)))) trGo(c, J);
    else if (c.wt > 9) { c.wt = 0; c.next = null; }   // (no gap in all that time: on along the road instead)
    return J.want;
  }
  if (Lk.closed) return 1e9;
  const s = c.dir > 0 ? 1 : 0, end = s ? len : 0, g = (end - c.u) * c.dir, E = N.ends[c.li][s];
  let cross = 1e9;
  for (const q of N.cross) if (q.b === c.li) {   // the parking lot's crossing: after anyone on the other way
    const d = (q.ub - c.u) * c.dir - c.Lh - 3; if (d < -2 || d > 25) continue;
    if (!(c.wt > 6) && WL.cars.some(o => o.li === q.a && !o.wreck && !o.out && Math.abs(o.u - q.ua) < 14)) { cross = d < 0.4 ? 0 : Math.sqrt(4 * d); if (c.v < 0.5) c.wt = (c.wt || 0) + dt; } else if (d < 0) c.wt = 0;
  }
  if (g > 50 + WD.far) return cross;
  if (E.k === 'road') {
    if (!J) {
      const M = N.roads[E.to], ml = trLen(M), d2 = E.end >= 0 ? (E.end ? -1 : 1) : M.closed ? (M.one || Math.random() < 0.5 ? 1 : -1) : trDir(E.to);
      J = trPlan(Lk, end, c.dir, c.lane, M, E.u, d2, wlLane(M, c.fast), ml);
      if (M.ring && c.fast !== J.left) { c.fast = J.left; J = trPlan(Lk, end, c.dir, c.lane, M, E.u, d2, wlLane(M, c.fast), ml); }   // (onto the Beltway in the nearer lane)
      c.next = Object.assign(J, {li: E.to, hold: J.on ? 0 : c.Lh + M.rw - Math.hypot(J.x - E.x, J.y - E.y) + 0.4});
    }
    if (trApproach(c, J, g, dt, () => trBusy(c, J, WL.cars, WL.cars, J.li, N.roads[J.li]) || lapsNear(N.roads[J.li], J.tu))) trGo(c, J);
    else if (c.wt > 7 && c.v < 0.5 && !J.on) { c.next = null; c.wt = 4; }   // (the other way, perhaps)
    return Math.min(cross, J.want);
  }
  // Away as soon as nobody can see, if there is nothing to drive on into; else round and back
  const away = () => { if (g < 150 && (!trSeen(c) || dMe > 260)) { wlSpawn(c, me); return true; } return false; };
  const back = () => { const sp = uturnSpan(); if (g <= sp) { c.next = null; wlTurn(c, uturn(Lk, c, end), c.li, end - c.dir * sp, -c.dir, c.lane); } return Math.sqrt(9 + WD.ease * Math.max(0, g - sp)); };
  if (E.k === 'town' && TL.s === S && TL.now === E.town) {
    const a = E.a, al = TL_LEN(a), lane = Math.min(1.9, a.rw * 0.47);
    if (!J) {
      const d2 = E.how === 'mid' ? (Math.random() < 0.5 ? 1 : -1) : E.u < 2 ? 1 : -1;
      J = c.next = E.how === 'circle' ? {g: 5, v: 4, at: end, dir: -1, lane, u: al, tu: al - 7, x: E.x, y: E.y} : trPlan(Lk, end, c.dir, c.lane, a, E.u, d2, lane, al);
    }
    if (trApproach(c, J, g, dt, () => trBusy(c, J, TL.cars, WL.cars, E.tl, a))) {
      const at = E.how === 'circle' ? trCircle(a.ring, trAngle(a.ring, E), trAngle(a.ring, wlAt(a, al))) : [];
      trOut(c, makeTurn([{x: c.x, y: c.y, h: c.h}, ...at, lanePose(a, J.tu, J.dir, lane)], J.v), {k: 'town', E, li: E.tl, u: J.tu, dir: J.dir, lane, v: 0, Lh: c.Lh, w: c.w});
    }
    return J.want;
  }
  if (E.k === 'night' && S.ntr && !c.cop) {
    if (!J) J = c.next = {g: 1, v: 9, x: E.x, y: E.y};
    if (trApproach(c, J, g, dt, () => nightGateBusy(c, Lk))) {
      const q = nightGatePose(Lk);
      trOut(c, makeTurn([{x: c.x, y: c.y, h: c.h}, q], J.v), {k: 'night', u: q.u, li: -9});
    }
    return J.want;
  }
  return away() ? -1 : back();
}
// Off onto another county road
function trGo(c, J) {
  const N = TR, M = N.roads[J.li], from = N.roads[c.li];
  c.from = c.li; c.wt = 0; c.at = null;
  if (!!M.ring !== !!from.ring) c.cruise += M.ring ? 6 : -6;
  wlTurn(c, makeTurn([{x: c.x, y: c.y, h: c.h}, lanePose(M, J.tu, J.dir, J.lane)], J.v * WD.bend), J.li, J.tu, J.dir, J.lane);
  if (M.closed) { const l = trLen(M); c.u = ((c.u % l) + l) % l; }
}
// Off this lot of traffic onto another's road: it keeps its place in line here until the curve is done (`out`: where it ends)
function trOut(c, T, out) { T.li = c.li; T.u = c.u; T.dir = c.dir; c.turn = T; c.out = out; c.next = null; c.wt = 0; }
// The cars on their way in, for those already there to slow down for: {li, u, dir, lane, v, Lh, w}
function trComing(cars, k) { const L = []; for (const c of cars) if (c.out && c.out.k === k) { c.out.v = c.v; L.push(c.out); } return L; }
function trMove(c) {
  const o = c.out; c.out = c.turn = c.next = null; c.wt = 0; c.at = c.from = null;
  if (o.k === 'county') { Object.assign(c, {li: o.li, u: o.u, dir: o.dir, lane: o.lane, fast: Math.random() < 0.5, cruise: 17 + Math.random() * 6, from: null}); WL.cars.push(c); return; }
  if (o.k === 'town') { Object.assign(c, {li: o.li, u: o.u, dir: o.dir, lane: o.lane, cruise: 10 + Math.random() * 3.5, town: o.E.town, plan: null, nodeAt: null, stopAt: null, stopT: 0, gate: null, gp: null}); TL.cars.push(c); return; }
  nightTake(c, o.u);
}
// A town's car and the county roads out of town: false, or how fast it may go for the one it is taking (tlGate decides
// 45 m out; one that ends where the road leaves town always goes)
function tlGate(c, a, len, dt) {
  if (!a.gates || !a.gates.length || c.turn) return false;
  if (!c.gp) {
    let near = null, ng = 45 + WD.far;
    for (const E of a.gates) { const g = (E.u - c.u) * c.dir; if (g > (E.how === 'mid' ? 16 : 4) && g < ng) { near = E; ng = g; } }
    if (!near) { c.gate = null; return false; }
    if (c.gate === near) return false;
    c.gate = near;
    const Lk = TR.roads[near.li], ll = trLen(Lk), d2 = near.s ? -1 : 1, w = TR.w[near.li][1 - near.s];
    if (near.how !== 'end' && Math.random() > (near.how === 'circle' ? 0.7 : 0.35) * w) return false;
    const lane = wlLane(Lk, c.fast), u0 = near.s ? ll : 0;
    c.gp = Object.assign(near.how === 'circle' ? {g: 7, v: 4, at: near.u, dir: d2, lane, u: u0, tu: u0 + d2 * 9, x: near.x, y: near.y} : trPlan(a, near.u, c.dir, c.lane, Lk, u0, d2, lane, ll), {E: near, exit: near.how === 'mid', al: len, ac: false});
  }
  const J = c.gp, E = J.E, Lk = TR.roads[E.li], g = (J.at - c.u) * c.dir;
  if (trApproach(c, J, g, dt, () => trBusy(c, J, WL.cars, TL.cars, E.li, Lk))) {
    const r = a.ring, at = E.how === 'circle' ? trCircle(r, trAngle(r, wlAt(a, len)), trAngle(r, E)) : [];
    c.gp = null; c.plan = c.nodeAt = null;
    trOut(c, makeTurn([{x: c.x, y: c.y, h: c.h}, ...at, lanePose(Lk, J.tu, J.dir, J.lane)], J.v), {k: 'county', li: E.li, u: J.tu, dir: J.dir, lane: J.lane, v: 0, Lh: c.Lh, w: c.w});
  }
  return J.want;
}

// ---- Midnight City's two ways in. A county car goes straight on at the city corner into the right-hand lane and takes the
// place of one of the city's own cars far from you; one of the city's cars coming the other way sometimes drives out
const nightReg = () => WORLD.regions.find(R => R.kind === 'night');
const nightIn = fn => { const R = nightReg(); let q; withRegion(R, () => { q = fn(R); }); return q; };
// In the city's lane at the end of the way in (world coordinates), and how far round the loop that is
function nightGatePose(Lk) {
  const G = Lk.city;
  return G.pose || (G.pose = nightIn(R => { const u = nearestArc(G.on[0], G.on[1]), p = routePose(u, 1.9); G.uc = nearestArc(G.cor[0], G.cor[1]); return {x: p.x + R.ox, y: p.y + R.oy, h: Math.atan2(p.dy, p.dx), u}; }));
}
function nightGateBusy(c, Lk) {
  if (trLast(c, WL.cars)) return true;
  const q = nightGatePose(Lk), G = Lk.city, L = nightReg().routeLen, R = nightReg(), wt = c.wt || 0;
  for (const t of S.ntr) {
    if (t.x === undefined || t.wreck) continue;
    const ex = t.x - G.cor[0], ey = t.y - G.cor[1];
    if (ex * ex + ey * ey < 196 && (t.v > 0.5 || wt < 3)) return true;   // (someone in the junction)
    const s = wrapGap((q.u - t.u) * t.dir, L), k = wrapGap((G.uc - t.u) * t.dir, L);
    if (t.dir > 0 && t.lat < 3.8 && s > -8 && s < t.v * 2.5 + 14 - wt * 2) return true;
    if (t.dir < 0 && k > 0 && k < Math.max(8, t.v * 2 + 8 - wt * 2)) return true;
  }
  const me = wlMe(), d = Math.hypot(me.x - R.ox - G.cor[0], me.y - R.oy - G.cor[1]);
  return !me.foot && wt < 6 && d < me.v * 2.5 + 8 && me.v > 2;
}
// The city's car that is farthest from you and out of sight, to be someone else
function nightSpare(me, R) {
  let far = null, fd = 0;
  for (const t of S.ntr) { if (t.sr || t.wreck || t.x === undefined) continue; const d = Math.hypot(t.x + R.ox - me.x, t.y + R.oy - me.y); if (d > fd) { fd = d; far = t; } }
  return far;
}
function nightTake(c, u) {
  const R = nightReg(), t = S.ntr && nightSpare(wlMe(), R);
  if (t) nightIn(() => { Object.assign(t, {u, dir: 1, lat: 1.9, laneT: 1.9, home: 1.9, v: c.v, vPrev: c.v, cruise: 9 + Math.random() * 8, body: c.body, paint: c.paint, dents: c.dents, ev: 5 + Math.random() * 6, modeT: 0, blink: 0, blinkT: 0, latV: 0, hit: 0, wait: 0}); t.vT = t.cruise; trafficPose(t); });
}
// The other way: once a car reaches the corner, now and then straight on out of the city
function nightGates(me) {
  if (!S.ntr) return;
  const N = trNet(), R = nightReg(), L = R.routeLen;
  for (let li = WORLD.links.length; li < N.roads.length; li++) {
    const Lk = N.roads[li], G = Lk.city; if (!G) continue;
    const q = nightGatePose(Lk);
    for (const t of S.ntr) {
      if (t.dir > 0 || t.sr || t.wreck || t.x === undefined) continue;
      const s = wrapGap(q.u - t.u, L); if (s < 0 || s > 6) { if (t.gate === li) t.gate = 0; continue; }
      if (t.gate === li) continue;
      t.gate = li;
      if (Math.random() > 0.35 || Math.abs(t.lat + 1.9) > 0.9) continue;
      const len = trLen(Lk), lane = wlLane(Lk), u = len - 14, f = wkFoot(t.body);
      if (WL.cars.some(o => o.li === li && o.dir < 0 && Math.abs(o.u - u) < 16)) continue;
      const c = {li, u, dir: -1, fast: Math.random() < 0.5, lane, v: t.v, cruise: 17 + Math.random() * 6, body: t.body, paint: t.paint, kg: CARS[t.body].mass || 1400, w: f.w, Lh: (f.u1 - f.u0) / 2,
        wreck: null, dents: t.dents, wait: 0, hit: 0, next: null, turn: makeTurn([{x: t.x + R.ox, y: t.y + R.oy, h: t.h}, lanePose(Lk, u, -1, lane)], 9)};
      c.turn.li = -9; wlPose(c); WL.cars.push(c);
      t.u = (nearestArc(me.x - R.ox, me.y - R.oy) + L * (0.3 + Math.random() * 0.4)) % L; if (nightOneWay(t.u)) t.u = (NIGHT_RT.ow0 - 40 + L) % L;
      t.lat = t.laneT = t.home; t.latV = 0; t.dents = null; trafficPose(t);
    }
  }
}
// A driver lapping the track, about to pass where a car means to come on
function lapsNear(M, u, c) {   // (c: a car on the track itself, turning off across the racing line; someone queued behind it does not count)
  if (!M.one) return false;
  for (const T of LAPS.tracks.values()) if (T.R.kind === M.kind) for (const o of T.cars) { if (c && Math.abs(o.off - c.lane) < c.w + o.w + 0.3) continue; let s = u - o.u; s = ((s % T.L) + T.L) % T.L; if (!o.wreck && (s < o.v * (3 + o.v * 0.05) + 10 || s > T.L - 10)) return true; }
  return false;
}
