/* ---------- Open world life: traffic on the county roads and the Beltway ---------- */
// Everyday cars drive the open world's connecting roads (WORLD.links) and the Beltway, both ways, keeping right. They
// live only round you: a few dozen, put down 250-600 m away out of sight and taken away again past 800 m, so the whole
// 44 km of road seems busy. Each one follows its road's center line at a lane offset, slows for bends, follows the car
// ahead (and you), and at a junction or a road's end carries on: onto another road, through a pass or a track, into a town
// or out of one (364 has the roads and the junctions, 093 how they all drive in the wet). Hitting one trades momentum by weight like a racer (400's aiHitPlayer), and a hard hit spins it off.
const WL = {cars: [], s: null, ends: null, hornT: 0};
const WL_N = () => LOWG() ? 14 : 26;
// Fewer out at night: the share of the day's traffic (and of the people on the sidewalks) by the time of day
const lifeBusy = () => { const t = todNow(); return t === 'night' ? 0.4 : t === 'evening' ? 0.75 : 1; };
const pedBusy = () => { const t = todNow(); return t === 'night' ? 0.25 : t === 'evening' ? 0.7 : 1; };
// Over the number wanted (night falling): only those far from you or gone are taken away, so none vanish in view
function lifeTrim(a, N, me, far) {
  if (a.length <= N) return a;
  return a.filter((c, i) => i < N || (c.li !== -1 && Math.hypot(c.x - me.x, c.y - me.y) < far));
}
// The road's polyline as cumulative distances, worked out once per link
function wlCum(Lk) {
  if (Lk.cum) return Lk.cum;
  const P = Lk.pts, c = new Float64Array(P.length + (Lk.closed ? 1 : 0));
  for (let k = 1; k < c.length; k++) { const a = P[k - 1], b = P[k % P.length]; c[k] = c[k - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]); }
  return (Lk.cum = c);
}
// The point u along a link and its direction (one shared object)
const WLP = {x: 0, y: 0, dx: 1, dy: 0};
function wlAt(Lk, u) {
  const c = wlCum(Lk), P = Lk.pts, L = c[c.length - 1];
  if (Lk.closed) u = ((u % L) + L) % L; else u = clamp(u, 0, L);
  let lo = 0, hi = c.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= u) lo = m; else hi = m; }
  const a = P[lo], b = P[hi % P.length], len = c[hi] - c[lo] || 0.01, f = (u - c[lo]) / len;
  WLP.dx = (b[0] - a[0]) / len; WLP.dy = (b[1] - a[1]) / len; WLP.x = a[0] + (b[0] - a[0]) * f; WLP.y = a[1] + (b[1] - a[1]) * f;
  return WLP;
}
// A lane for a road: the Beltway has two each way (1.9 and 5.6 m right of the middle), the rest one
const wlLane = (Lk, fast) => Lk.ring ? (fast ? 1.9 : 5.6) : Math.min(1.9, Lk.rw * 0.47);
function wlPose(c) {
  if (c.turn) { turnPose(c); wetPose(c); return; }   // (a turn under way: 145)
  const p = wlSmooth(TR.roads[c.li], c.u), dx = p.dx * c.dir, dy = p.dy * c.dir;
  c.x = p.x - dy * c.lane; c.y = p.y + dx * c.lane; c.h = Math.atan2(dy, dx); c.fx = dx; c.fy = dy;
  wetPose(c);
}
// Set off on a turn (145): T the curve, then the road, place and direction the car has at its end. Its old road is noted, so
// the car behind waits for its tail to clear
function wlTurn(c, T, li, u, dir, lane) {
  T.li = c.li; T.u = c.u; T.dir = c.dir;
  c.turn = T; c.li = li; c.u = u; c.dir = dir; c.lane = lane; c.next = null;
}
// The one you are: the car, or you on foot
const wlMe = () => WK.on ? {x: WK.x, y: WK.y, v: 0, foot: true} : {x: S.x, y: S.y, v: S.v, foot: false};
// A new car somewhere on the roads 250-600 m from you, preferably behind you or out of view
function wlSpawn(c, me) {
  const segs = WORLD.linkSegs, cf = Math.cos(CAMYAW), sf = Math.sin(CAMYAW);
  for (let tries = 0; tries < 40; tries++) {
    const g = segs[Math.floor(Math.random() * segs.length)], t = Math.random() * g.len, x = g.ax + g.dx * t, y = g.ay + g.dy * t;
    const d = Math.hypot(x - me.x, y - me.y);
    if (d < 250 || d > 600) continue;
    if (tries < 30 && ((x - me.x) * cf + (y - me.y) * sf) > 0 && d < 450) continue;   // (not popping up in front of you)
    const Lk = WORLD.links[g.link];
    if (WL.cars.some(o => o !== c && o.li >= 0 && Math.hypot(o.x - x, o.y - y) < 25)) continue;   // (nor on top of another car)
    const best = Math.max(TR.w[g.link][0], TR.w[g.link][1]), dir = trDir(g.link);   // (the way it goes: seldom to a dead end, 364)
    const go = (dir > 0 ? trLen(Lk) - g.cu - t : g.cu + t); if (!Lk.closed && go < 80) continue;   // (with room to slow for the road's end)
    if (best < 0.1 && WL.cars.filter(o => o !== c && o.li >= 0 && o.dead).length > 1) continue;   // (out where every way is a dead end, two cars at most)
    const body = c.body && Math.random() < 0.3 ? c.body : (B => B[Math.floor(Math.random() * B.length)])(NIGHT_TRAFFIC_CARS.filter(b => CARS[b]));
    const paints = PAINTS.filter(q => q[1]), R = ROSTER.find(r => r.body === body);
    Object.assign(c, {li: g.link, u: g.cu + t, dir, dead: best < 0.1, fast: Math.random() < 0.5, v: 0, wreck: null, dents: null, wait: 0, hit: 0, turn: null, next: null, out: null, at: null, from: null, wt: 0, slip: null, late: 0,
      cruise: (Lk.ring ? 25 : 19) + Math.random() * 6 - (c.fast ? 0 : 2), body, paint: Math.random() < 0.5 && R ? R.paint : paints[Math.floor(Math.random() * paints.length)][1],
      kg: CARS[body].mass || 1400, w: wkFoot(body).w, Lh: (f => (f.u1 - f.u0) / 2)(wkFoot(body))});
    c.lane = wlLane(Lk, c.fast); c.v = c.cruise * 0.9;
    wlPose(c);
    return true;
  }
  c.li = -1; c.idle = 0.5; return false;   // (nowhere just now: tried again in half a second)
}
// How hard the road bends in the next 40 m (radians per meter)
function wlBend(c) {
  const Lk = TR.roads[c.li], p = wlAt(Lk, c.u), a = Math.atan2(p.dy, p.dx), q = wlAt(Lk, c.u + c.dir * 35), b = Math.atan2(q.dy, q.dx);
  return Math.abs(wrapA(b - a)) / 35;
}
// A car horn from where a car is: two detuned square waves through a low-pass, quieter with distance
function wlHorn(x, y, len) {
  if (!AU || WL.hornT > 0) return;
  WL.hornT = 2.5;
  const d = Math.hypot(x - CAMX, y - CAMY), vol = clamp(6 / Math.max(d, 4), 0.03, 0.9) * 0.06, c = AU.c, t0 = c.currentTime, g = c.createGain(), lp = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 2200; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  g.gain.setValueAtTime(vol, t0 + len); g.gain.linearRampToValueAtTime(0, t0 + len + 0.05);
  for (const f of [415, 498]) { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = f * (0.99 + Math.random() * 0.02); o.connect(lp); o.start(t0); o.stop(t0 + len + 0.08); }
  lp.connect(g); g.connect(AU.master);
}
function worldLifeStep(dt) {
  if (MAP_KIND !== 'world' || !WORLD || !WORLD.linkSegs) return;
  if (WL.s !== S) { WL.s = S; WL.cars = []; }   // (a new drive: a fresh lot of traffic)
  trNet(); wetDrive();
  const me = wlMe(), N = Math.round(WL_N() * lifeBusy()), coming = trComing(TL.s === S ? TL.cars : [], 'county');
  WL.hornT = Math.max(0, WL.hornT - dt);
  while (WL.cars.length < N) { const c = {}; wlSpawn(c, me); WL.cars.push(c); }
  WL.cars = lifeTrim(WL.cars, N, me, 400);
  let moved = false;
  for (const c of WL.cars) {
    if (c.li < 0) { if (!((c.idle -= dt) > 0)) wlSpawn(c, me); continue; }
    const dMe = Math.hypot(c.x - me.x, c.y - me.y);
    if (dMe > 800) { wlSpawn(c, me); continue; }
    c.hit = Math.max(0, c.hit - dt);
    if (c.wreck) {   // spun off: sliding to a stop, then another driver somewhere else once you are well away
      const w = c.wreck, k = Math.exp(-1.4 * dt);
      c.x += w.vx * dt; c.y += w.vy * dt; c.h += w.spin * dt; w.vx *= k; w.vy *= k; w.spin *= k; w.t -= dt;
      if (w.t <= 0 && dMe > 120) wlSpawn(c, me);
      continue;
    }
    const Lk = TR.roads[c.li], len = trLen(Lk);
    // bends: no faster than about 0.3 g round them
    const k = wlBend(c), top = Lk.top ? Math.min(c.cruise, Lk.top) : c.cruise;
    wetSlip(c, k, dt);   // (093)
    let want = (k > 1e-4 ? Math.min(top, Math.sqrt(3 / k) * WD.bend) : top) * WD.slow;
    // the car ahead in its lane, the Beltway's wrap included
    for (const L of [WL.cars, coming]) for (const o of L) {
      if (o === c || o.wreck || c.out || Math.abs(o.x - c.x) > 130 || Math.abs(o.y - c.y) > 130) continue;   // (too far off to matter)
      let g = o.li !== c.li && TR.twin[c.li] ? trTwin(c, o) : leadGap(c, o); if (g === null || (o.li === c.li && !o.out && Math.abs(o.lane - c.lane) > 1.5)) continue;
      if (Lk.closed) g = ((g % len) + len) % len;
      const gap = g - c.Lh - o.Lh;   // (bumper to bumper)
      if (g > 0 && gap < 110) want = Math.min(want, wetFollow(c, gap, o.v, 3, 7));
    }
    if (Lk.venue) want = Math.min(want, lapsAhead(c, Lk, len));   // (someone lapping the track)
    // you, ahead in its path (on foot too): it slows behind you, stops, and leans on the horn if you stay there
    const ex = me.x - c.x, ey = me.y - c.y, al = ex * c.fx + ey * c.fy - hlTail(c), sd = -ex * c.fy + ey * c.fx;
    if (al > 0 && al < 45 + WD.far && Math.abs(sd) < c.w + (me.foot ? 0.6 : 1.1)) {
      const myV = me.foot ? 0 : Math.max(0, me.v * Math.cos(S.h - c.h));
      want = Math.min(want, al < c.Lh + 4 ? 0 : myV + (al - c.Lh - 6) * 0.6, WD.w ? wetFollow(c, al - c.Lh, myV, 4, 6) : 1e9);
      if (c.v < 1 && al < 14) { c.wait += dt; if (c.wait > 2) { wlHorn(c.x, c.y, 0.35 + Math.random() * 0.5); c.wait = -2 - Math.random() * 3; } }
    } else c.wait = 0;
    // the junctions and the road's end (364)
    const jn = trAhead(c, len, me, dMe, dt);
    if (jn < 0) continue;   // (taken away: another driver elsewhere)
    want = Math.min(want, jn);
    wetSpeed(c, want, dt);
    if (!c.turn) { c.u += c.v * c.dir * dt; if (Lk.closed) c.u = ((c.u % len) + len) % len; }
    else if ((c.turn.s += c.v * dt) >= c.turn.L) { if (c.out) { moved = c.gone = true; continue; } c.turn = null; }
    wlPose(c);
    if (!me.foot && dMe < 8) wlHit(c);
  }
  if (moved) { const go = WL.cars.filter(c => c.gone); WL.cars = WL.cars.filter(c => !c.gone); for (const c of go) { c.gone = false; trMove(c); } }   // (into a town or the city)
  if (me.foot) wlPushWalker();
  nightWorldStep(dt);   // and Midnight City's traffic (185)
  streetStep(dt);     // and its street racers (409-street)
  townLifeStep(dt);   // and the towns' own streets and sidewalks
  cowsStep(dt);       // and the cows in the fields
  lapsStep(dt);       // and drivers lapping the tracks
  slampStep();        // and the street lamps' poles (366)
  parkLifeStep(dt);   // and the people in the parks (366)
  fairCrowdStep(dt);  // and the Fairground's crowd (366)
  policeStep(dt);     // and the sheriff's deputies (367)
}
// You and a traffic car, as 400's aiHitPlayer does for a racer: two circles each, pushed apart by weight, a momentum
// trade along the contact (a little bounce); a hard hit spins it off the road
function wlHit(c) {
  if (S.hz > 0.6 || S.landed) return;   // (landed: just set down by fast travel, and not driven off yet, 361)
  const fP = wkFoot(CFG.body), cP = Math.cos(S.h), sP = Math.sin(S.h), cA = c.fx, sA = c.fy;
  const rP = fP.w, rA = c.w, ucP = (fP.u0 + fP.u1) / 2, eP = Math.max(0, (fP.u1 - fP.u0) / 2 - rP), eA = Math.max(0, c.Lh - rA);
  let hit = null;
  for (const kp of [-1, 1]) for (const ka of [-1, 1]) {
    const px = S.x + cP * (ucP + kp * eP), py = S.y + sP * (ucP + kp * eP), ax = c.x + cA * ka * eA, ay = c.y + sA * ka * eA;
    const ex = px - ax, ey = py - ay, dd = Math.hypot(ex, ey), pen = rP + rA - dd;
    if (pen > 0 && (!hit || pen > hit.pen)) hit = {pen, nx: dd > 1e-4 ? ex / dd : -sA, ny: dd > 1e-4 ? ey / dd : cA, px, py, u: ucP + kp * eP};
  }
  if (!hit) return;
  const mP = CFG.mass + (S.trailerKg || 0), mA = c.kg, kP = mA / (mP + mA), kA = mP / (mP + mA);
  S.x += hit.nx * hit.pen * kP; S.y += hit.ny * hit.pen * kP; c.x -= hit.nx * hit.pen * kA; c.y -= hit.ny * hit.pen * kA;
  const vPx = S.v * cP - S.vy * sP, vPy = S.v * sP + S.vy * cP, vAx = c.wreck ? c.wreck.vx : c.v * c.fx, vAy = c.wreck ? c.wreck.vy : c.v * c.fy;
  const vn = (vPx - vAx) * hit.nx + (vPy - vAy) * hit.ny;
  if (vn >= 0) return;
  const J = -(1 + 0.15) * vn / (1 / mP + 1 / mA), Fx = J * hit.nx, Fy = J * hit.ny;
  const nPx = vPx + Fx / mP, nPy = vPy + Fy / mP, nAx = vAx - Fx / mA, nAy = vAy - Fy / mA;
  S.v = nPx * cP + nPy * sP; S.vy = -nPx * sP + nPy * cP; S.ww = S.v;
  const armX = hit.px - hit.nx * rP - S.x, armY = hit.py - hit.ny * rP - S.y, tq = armX * Fy - armY * Fx;
  S.r = clamp(S.r + clamp(tq / (CFG.Iz || mP * 1.2) * 0.35, -0.9, 0.9), -3, 3);
  const closing = -vn;
  if (c.wreck || closing > 3) {   // knocked off its line: it slides and spins to a stop
    c.wreck = {vx: nAx, vy: nAy, spin: (c.wreck ? c.wreck.spin : 0) + clamp(-tq / (mA * 1.5) * 0.5, -2.5, 2.5) + (Math.random() - 0.5), t: 6};
  } else c.v = Math.max(0, nAx * c.fx + nAy * c.fy);
  if (closing > 0.8 && c.hit <= 0) {
    c.hit = 0.6; sfx('clunk'); damageBody(0.6 + closing * 0.4, hit.nx, hit.ny, closing * 0.75, 'car', hit.u); dentByYou(c, -hit.nx, -hit.ny, closing * 0.75, hit.u);
    if (closing > 3) { log('You hit another driver.', 'bad'); if (Math.random() < 0.7) setTimeout(() => wlHorn(c.x, c.y, 0.9), 600); }
  }
}
// On foot: the cars are solid (you are pushed out of their footprints)
function wlPushWalker() {
  for (const c of WL.cars) {
    if (c.li < 0 || Math.abs(c.x - WK.x) > 6 || Math.abs(c.y - WK.y) > 6) continue;
    const p = wkPushRect(WK.x, WK.y, c.x, c.y, Math.cos(c.h), Math.sin(c.h), -c.Lh, c.Lh, -c.w, c.w);
    if (p) [WK.x, WK.y] = p;
  }
}
// Drawing: each car through glcItem (WebGL) or the painter (Classic)
function worldLifeItems(items, dist) {
  townLifeItems(items, dist);
  cowsItems(items, dist);
  lapsItems(items, dist);
  slampItems(items, dist);
  parkLifeItems(items, dist);
  fairCrowdItems(items, dist);
  streetItems(items, dist);
  policeItems(items, dist);
  if (WL.s !== S) return;
  for (const c of WL.cars) {
    if (c.li < 0) continue;
    const d = dist(c.x, c.y);
    if (d > 420) continue;
    glcItem(items, d, c.x, c.y, () => { NIGHT_CAR = {brake: wlBraking(c), blink: trBlink(c), on: wetLamps(c)}; DENT_CAR = rustBeater(c); drawOther(c.body, c.x, c.y, c.h, c.paint); NIGHT_CAR = null; });
  }
}

/* ---------- Town life: cars in the towns' own streets, and people on the sidewalks ---------- */
// Maple Grove, Downtown and Willow Bend get their own traffic and pedestrians while you are near them. Each town's streets
// become polylines in world coordinates (`TL.lines`: Maple Grove's and Downtown's straight grid streets, Willow Bend's
// curving ones), with junctions where two lines cross or one ends on another (`nodes`). A car passing a junction turns
// onto the other street now and then (always at a T, since its own street ends there), turns round at a dead end or a
// cul-de-sac, gives way when another car is already in the junction, and otherwise drives like the county traffic. People
// walk the sidewalks at a stroll, stop now and then, turn back at the ends, and step out of the way of a car.
const TL = {W: null, lines: [], towns: [], cars: [], peds: [], s: null};
function townLines() {
  if (TL.W === WORLD) return TL;
  TL.W = WORLD; TL.lines = []; TL.towns = []; TL.cars = []; TL.peds = [];
  for (const R of WORLD.regions) {
    if (R.kind === 'night') {   // Midnight City: people on its sidewalks only (its cars are its own, 185)
      const first = TL.lines.length;
      for (const pl of nightWalks()) TL.lines.push({pts: pl.map(([x, y]) => [x + R.ox, y + R.oy]), closed: false, rw: 7.5, walk: 9.6, town: TL.towns.length, nodes: []});
      TL.towns.push({R, box: R.box, lines: TL.lines.slice(first)});
      continue;
    }
    if (R.kind !== 'suburb' && R.kind !== 'city' && R.kind !== 'willow') continue;
    const first = TL.lines.length, side = R.kind === 'suburb' ? R.rw + 1.6 : R.kind === 'city' ? R.rw + 2 : R.rw + 2.2;
    const polys = R.kind === 'willow' ? WB_LINES.filter(L => !L.bare) : R.kind === 'city' ? CITY_LINES : MG_LINES;   // (the streets' own polylines, curves included; a turning circle is kept apart, for turning round in)
    for (const {pl, ring, closed} of polys) {
      const pts = pl.map(([x, y]) => [x + R.ox, y + R.oy]);
      TL.lines.push({pts, closed: !!closed, loop: !!closed, ring: ring && {cx: ring.cx + R.ox, cy: ring.cy + R.oy, R: ring.R}, rw: R.rw, walk: side, town: TL.towns.length, nodes: []});
    }
    const T = {R, box: R.box, lines: TL.lines.slice(first)};
    // Willow Bend's county roads: cars only (no houses or sidewalks, so nobody walks there and no street lamps)
    if (R.kind === 'willow') for (const {pl} of WB_LINES.filter(L => L.bare)) TL.lines.push({pts: pl.map(([x, y]) => [x + R.ox, y + R.oy]), closed: false, loop: false, ring: null, rw: R.rw, walk: side, town: TL.towns.length, nodes: []});
    T.drive = TL.lines.slice(first); TL.towns.push(T);
  }
  // the junctions: line pieces that cross, and a line's end lying on another line
  const L = TL.lines;
  L.forEach(a => wlCum(a));
  const near = (P, b) => {   // the nearest point of line b to P: {d, u}
    let best = {d: 1e9, u: 0}; const c = b.cum;
    for (let k = 0; k + 1 < b.pts.length; k++) {
      const [ax, ay] = b.pts[k], [bx, by] = b.pts[k + 1], len = c[k + 1] - c[k] || 0.01, dx = (bx - ax) / len, dy = (by - ay) / len;
      const t = clamp((P[0] - ax) * dx + (P[1] - ay) * dy, 0, len), d = Math.hypot(ax + dx * t - P[0], ay + dy * t - P[1]);
      if (d < best.d) best = {d, u: c[k] + t};
    }
    return best;
  };
  for (let i = 0; i < L.length; i++) for (let j = 0; j < L.length; j++) {
    if (i === j || L[i].town !== L[j].town) continue;
    const a = L[i], b = L[j];
    // ends of a on b (a T, or a grid street's end at the corner)
    for (const [P, u] of [[a.pts[0], 0], [a.pts[a.pts.length - 1], a.cum[a.cum.length - 1]]]) {
      const n = near(P, b); if (n.d < 7) a.nodes.push({u, li: j, u2: n.u, x: P[0], y: P[1]});
    }
    // crossings in the middle (straight grid streets): every piece of a against every piece of b
    if (i < j) for (let k = 0; k + 1 < a.pts.length; k++) for (let m = 0; m + 1 < b.pts.length; m++) {
      const [p, q] = [a.pts[k], a.pts[k + 1]], [r, s] = [b.pts[m], b.pts[m + 1]];
      const d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]); if (Math.abs(d) < 1e-6) continue;
      const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d, w = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d;
      if (t < 0.001 || t > 0.999 || w < 0.001 || w > 0.999) continue;
      const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, ua = a.cum[k] + (a.cum[k + 1] - a.cum[k]) * t, ub = b.cum[m] + (b.cum[m + 1] - b.cum[m]) * w;
      a.nodes.push({u: ua, li: j, u2: ub, x, y}); b.nodes.push({u: ub, li: i, u2: ua, x, y});
    }
  }
  for (const a of L) a.nodes.sort((p, q) => p.u - q.u);
  // For the cars, a street ending on another is a junction on that one too, so they can turn off it as well as onto it
  // (kept apart from `nodes`, which the street lamps and parked cars are laid out by)
  for (const a of L) a.drive = a.nodes.slice();
  L.forEach((a, i) => { for (const n of a.nodes) { const b = L[n.li]; if (!b.drive.some(q => q.li === i && Math.abs(q.u - n.u2) < 3)) b.drive.push({u: n.u2, li: i, u2: n.u, x: n.x, y: n.y, thru: n.u2 > 2 && n.u2 < b.cum[b.cum.length - 1] - 2}); } });
  for (const a of L) a.drive.sort((p, q) => p.u - q.u);
  // Downtown's traffic lights (330): each junction that has one carries it
  for (const T of TL.towns) if (T.R.kind === 'city') for (const a of T.lines) for (const n of a.drive)
    n.sig = CITY_SIGNALS.find(q => Math.abs(q.x + T.R.ox - n.x) < 2 && Math.abs(q.y + T.R.oy - n.y) < 2) || null;
  return TL;
}
const TL_LEN = a => a.cum[a.cum.length - 1];
function tlPose(c) {
  if (c.turn) { turnPose(c); wetPose(c); return; }
  const p = wlSmooth(TL.lines[c.li], c.u), dx = p.dx * c.dir, dy = p.dy * c.dir;
  c.x = p.x - dy * c.lane; c.y = p.y + dx * c.lane; c.h = Math.atan2(dy, dx); c.fx = dx; c.fy = dy;
  wetPose(c);
}
const PED_SHIRTS = ['#c4302b', '#2f6fd0', '#e8e4da', '#3a7a3c', '#e0a43a', '#6b3fa0', '#1b1b1b', '#d86a9a', '#7a8a96', '#b85a2a'];
const PED_PANTS = ['#2a3550', '#1b1b1b', '#5a4a3a', '#7a7468', '#3a4a5a', '#c8b89a'];
const PED_SKIN = ['#f0c8a0', '#d9a77a', '#b07a50', '#7a4f30', '#5a3820', '#e8b890'];
const PED_HAIR = ['#2a1d14', '#5a3a1e', '#c8a060', '#1b1b1b', '#8a8a8a', '#7a3018'];
const tlPick = A => A[Math.floor(Math.random() * A.length)];
// A town to fill: the nearest within 700 m of you (its box), or null
function tlTown(me) { let best = null, bd = 700; for (const T of TL.towns) { const d = boxDist(T.R, me.x, me.y); if (d < bd) { bd = d; best = T; } } return best; }
function tlSpawnCar(c, T, me) {
  for (let tries = 0; tries < 30; tries++) {
    const a = T.drive[Math.floor(Math.random() * T.drive.length)], li = TL.lines.indexOf(a), u = Math.min(14, TL_LEN(a) / 2) + Math.random() * Math.max(0, TL_LEN(a) - 28), p = wlAt(a, u);
    const d = Math.hypot(p.x - me.x, p.y - me.y);
    if (d < 70 && tries < 25) continue;
    if (TL.cars.some(o => o !== c && o.li >= 0 && Math.hypot(o.x - p.x, o.y - p.y) < 16)) continue;   // (not on top of another car)
    const body = tlPick(NIGHT_TRAFFIC_CARS.filter(b => CARS[b])), R = ROSTER.find(r => r.body === body), paints = PAINTS.filter(q => q[1]);
    Object.assign(c, {li, u, dir: Math.random() < 0.5 ? 1 : -1, lane: Math.min(1.9, a.rw * 0.47), v: 8, cruise: 10 + Math.random() * 3.5, wreck: null, dents: null, wait: 0, hit: 0, turn: null, plan: null, nodeAt: null, stopAt: null, town: T, out: null, gate: null, gp: null, wt: 0, slip: null, late: 0,
      body, paint: Math.random() < 0.5 && R ? R.paint : tlPick(paints)[1], kg: CARS[body].mass || 1400, w: wkFoot(body).w, Lh: (f => (f.u1 - f.u0) / 2)(wkFoot(body))});
    tlPose(c); return;
  }
  c.li = -1;
}
function tlSpawnPed(p, T, me, first) {
  // somewhere on a street 40-180 m from you (anywhere in that ring on the first fill, else out of view where it can),
  // so the sidewalks round you stay busy however big the town is
  let a = null, u = 0;
  for (let k = 0; k < 40; k++) {
    const b = T.lines[Math.floor(Math.random() * T.lines.length)], w = Math.random() * TL_LEN(b), q = wlAt(b, w), d = Math.hypot(q.x - me.x, q.y - me.y);
    if (d < 40 || d > 180) continue;
    if (!first && k < 30 && ((q.x - me.x) * Math.cos(S.h) + (q.y - me.y) * Math.sin(S.h)) / d > 0.5 && d < 120) continue;   // (not popping up right in view)
    a = b; u = w; break;
  }
  if (!a) { a = T.lines[Math.floor(Math.random() * T.lines.length)]; u = Math.random() * TL_LEN(a); }
  Object.assign(p, {li: TL.lines.indexOf(a), u, dir: Math.random() < 0.5 ? 1 : -1, side: Math.random() < 0.5 ? 1 : -1, off: 0,
    v: 1.05 + Math.random() * 0.55, ph: Math.random() * 6.28, stop: 0, town: T, tall: 1.6 + Math.random() * 0.25,
    shirt: tlPick(PED_SHIRTS), pants: tlPick(PED_PANTS), skin: tlPick(PED_SKIN), hair: tlPick(PED_HAIR), hat: Math.random() < 0.2 ? tlPick(['#c4302b', '#2a3550', '#e8e4da', '#1b1b1b']) : null});
  p.walk = TL.lines[p.li].walk; p.x = undefined;
}
function townLifeStep(dt) {
  if (MAP_KIND !== 'world' || !WORLD || !WORLD.regions) return;
  townLines();
  if (TL.s !== S) { TL.s = S; TL.cars = []; TL.peds = []; }
  const me = wlMe(), T = TL.now = tlTown(me);
  if (!T) { TL.cars.length = 0; TL.peds.length = 0; return; }
  if (T.R.kind === 'city' || T.R.kind === 'suburb') { if (me.foot) tlParkedWalker(); else tlParkedStep(); }
  const big = T.R.kind === 'night', city = T.R.kind === 'city' || big, NC = big ? 0 : Math.round((LOWG() ? 5 : city ? 12 : 10) * lifeBusy()), NP = Math.round((LOWG() ? (city ? 16 : 10) : city ? 36 : 22) * (big ? Math.max(0.7, pedBusy()) : pedBusy()));   // (downtown is busier; fewer at night)
  const was = TL.cars[0] || TL.peds[0];
  if (was && was.town !== T) { TL.cars = []; TL.peds = []; }   // (another town: start over)
  while (TL.cars.length < NC) { const c = {}; tlSpawnCar(c, T, me); TL.cars.push(c); }
  while (TL.peds.length < NP) { const p = {}; tlSpawnPed(p, T, me, true); TL.peds.push(p); }
  const coming = trComing(WL.cars, 'town'); let moved = false;
  TL.full = TL.cars.length > NC + 2;   // (more came in than went out: the surplus goes as soon as it is out of sight, and fewer set off this way, 364)
  TL.cars = lifeTrim(TL.cars, NC, me, 250);
  if (TL.full) TL.cars = TL.cars.filter((c, i) => i < NC || c.out || trSeen(c) || Math.hypot(c.x - me.x, c.y - me.y) < 90); TL.peds = lifeTrim(TL.peds, NP, me, 110);
  for (const c of TL.cars) {
    if (c.li < 0) { tlSpawnCar(c, T, me); continue; }
    const dMe = Math.hypot(c.x - me.x, c.y - me.y);
    c.hit = Math.max(0, c.hit - dt);
    if (c.wreck) { const w = c.wreck, k = Math.exp(-1.4 * dt); c.x += w.vx * dt; c.y += w.vy * dt; c.h += w.spin * dt; w.vx *= k; w.vy *= k; w.spin *= k; w.t -= dt; if (w.t <= 0 && dMe > 80) tlSpawnCar(c, T, me); continue; }
    const a = TL.lines[c.li], len = TL_LEN(a);
    const k = wlBendT(c);
    wetSlip(c, k, dt);   // (093)
    let want = (k > 1e-4 ? Math.min(c.cruise, Math.sqrt(2.5 / k) * WD.bend) : c.cruise) * WD.slow;
    for (const L of [TL.cars, coming]) for (const o of L) {   // the car ahead in its lane
      if (o === c || o.wreck || c.out) continue;
      let du = leadGap(c, o); if (du === null) continue;
      if (a.loop) { du = ((du % len) + len) % len; if (du > len / 2) du -= len; }
      const gap = du - c.Lh - o.Lh;
      if (du > 0 && gap < 30 + WD.far) want = Math.min(want, wetFollow(c, gap, o.v, 2.5, 6));
    }
    const ex = me.x - c.x, ey = me.y - c.y, al = ex * c.fx + ey * c.fy - hlTail(c), sd = -ex * c.fy + ey * c.fx;
    if (al > 0 && al < 35 + WD.far && Math.abs(sd) < c.w + (me.foot ? 0.6 : 1.1)) {
      const myV = me.foot ? 0 : Math.max(0, me.v * Math.cos(S.h - c.h));
      want = Math.min(want, al < c.Lh + 3.5 ? 0 : myV + (al - c.Lh - 5) * 0.6, WD.w ? wetFollow(c, al - c.Lh, myV, 3.5, 5) : 1e9);
      if (c.v < 1 && al < 12) { c.wait += dt; if (c.wait > 2) { wlHorn(c.x, c.y, 0.3 + Math.random() * 0.4); c.wait = -3 - Math.random() * 3; } }
    } else c.wait = 0;
    // pedestrians crossing in front: it waits for them
    for (const p of TL.peds) { const px = p.x - c.x, py = p.y - c.y, pa = px * c.fx + py * c.fy; if (pa > 0 && pa < (c.turn ? c.Lh + 2.5 : 9) && Math.abs(-px * c.fy + py * c.fx) < c.w + 0.5) want = 0; }
    // the next junction ahead: slow for it, give way to a car already in it, and maybe turn there
    const out = tlGate(c, a, len, dt);   // (or out of town by a county road: 364)
    if (out !== false) want = Math.min(want, out);
    let nx = null;
    if (!c.turn) for (const n of a.drive) { const g = (n.u - c.u) * c.dir; if (g > -0.01 && (!nx || g < (nx.u - c.u) * c.dir)) nx = n; }
    if (nx && c.gp && (nx.u - c.gp.at) * c.dir > -1) nx = null;
    if (nx) {
      const g = (nx.u - c.u) * c.dir;
      if (g < 25 && !nx.sig && !nx.thru) want = Math.min(want, (4 + g * 0.35) * WD.bend);
      if (T.R.kind === 'suburb' && c.stopAt !== nx) {   // Maple Grove's all-way stops: a full stop at the line, a breath, then on
        const left = g - (a.rw + 1.3 + c.Lh);
        if (left < -1.5) c.stopAt = nx;   // (put down past the line: carry on)
        else {
          want = Math.min(want, left < 0.4 ? 0 : Math.sqrt(1.2 * WD.ease * left));
          if (c.v < 0.4 && left < 1.2) { c.stopT = (c.stopT || 0) + dt; if (c.stopT > 0.9 + Math.random() * 0.02) { c.stopAt = nx; c.stopT = 0; } }
        }
      }
      if (nx.sig) {   // a traffic light: through on green at speed; on red, or yellow with room to stop, it stops at the stop bar
        const st = sigState(nx.sig, Math.abs(c.fx) > Math.abs(c.fy)), stop = CFG_TOWN_RW_CITY + 5.4 + c.Lh, left = g - stop;
        if (g < 25 && st !== 'g') want = Math.min(want, 4 + g * 0.35);
        if (left > -0.5 && (st === 'r' || (st === 'y' && left > c.v * c.v / 8))) want = Math.min(want, left < 0.3 ? 0 : Math.sqrt(1.4 * WD.ease * left));
      }
      if (g < 14 && g > 3 && !(nx.sig && sigState(nx.sig, Math.abs(c.fx) > Math.abs(c.fy)) === 'g') && TL.cars.some(o => o !== c && o.li !== c.li && !o.wreck && Math.hypot(o.x - nx.x, o.y - nx.y) < 8 && o.v > 0.5)) want = 0;
      const atEnd = !a.loop && (c.dir > 0 ? nx.u > len - 1 : nx.u < 1);
      if (g < 40 && (!c.plan || c.plan.nx !== nx)) {   // decide the turn 40 m out, so the blinker can say so
        const b = TL.lines[nx.li], blen = TL_LEN(b), dir = nx.u2 < 1 ? 1 : nx.u2 > blen - 1 ? -1 : Math.random() < 0.5 ? 1 : -1;
        const go = atEnd || Math.random() < (nx.thru ? 0.25 : 0.35);
        const lane = Math.min(1.9, b.rw * 0.47), n = wlAt(a, nx.u), d1 = {dx: n.dx * c.dir, dy: n.dy * c.dir}, A = {x: n.x, y: n.y}, N = wlAt(b, nx.u2);
        c.plan = Object.assign(turnSpan(A, d1, c.lane, {x: N.x, y: N.y}, {dx: N.dx * dir, dy: N.dy * dir}, lane, a.rw - lane, a.rw + 4), {nx, dir, go, lane});
        c.plan.blink = go ? c.plan.side : 0;
      }
      const P = c.plan;
      if (P && P.nx === nx && P.go && c.nodeAt !== nx) {   // turning here: slowing for it, then round once there is room
        const left = g - P.g, b = TL.lines[nx.li], u2 = clamp(nx.u2 + P.dir * P.e, 0, TL_LEN(b));
        want = Math.min(want, Math.sqrt(P.v * P.v + WD.ease * Math.max(0, left)));
        if (left < 6) {
          // room to turn in: nobody in the lane it is turning into, nor halfway through a turn here (a car waiting at the
          // corner does not count, or two of them would wait for each other for good)
          const busy = TL.cars.some(o => o !== c && !o.wreck && ((o.li === nx.li && o.dir === P.dir && !o.turn && trGap(o, trTo(o, u2, TL_LEN(b), b.loop), c.wt || 0, c)) || (P.blink < 0 && o.li === nx.li && o.dir !== P.dir && !o.turn && o.v > 0.5 && trGap(o, trTo(o, nx.u2, TL_LEN(b), b.loop), c.wt || 0, c)) || (P.blink < 0 && o.li === c.li && o.dir !== c.dir && !o.turn && o.v > 0.5 && trGap(o, trTo(o, nx.u, len, a.loop), 0, c)) || (o.turn && Math.hypot(o.x - nx.x, o.y - nx.y) < 9)));
          if (busy && c.v < 0.5) c.wt = (c.wt || 0) + dt; else if (!busy) c.wt = 0;
          if (busy && atEnd) want = Math.min(want, left < 0.4 ? 0 : Math.sqrt(6 * left));   // (a T: it waits for a gap)
          else if (left <= 0) {
            c.nodeAt = nx;   // (no room at a crossroads: straight on)
            if (!busy) {
              const T = makeTurn([{x: c.x, y: c.y, h: c.h}, lanePose(b, u2, P.dir, P.lane)], P.v);
              T.blink = P.blink; c.nodeAt = null; c.plan = null;
              wlTurn(c, T, nx.li, u2, P.dir, P.lane);
            }
          }
        }
      }
    }
    const end = c.dir > 0 ? len : 0, ge = (end - c.u) * c.dir;
    if (!c.turn && !c.gp && ge < 40 && (a.loop || !a.drive.some(n => Math.abs(n.u - end) < 1))) {   // no road on from here
      if (a.loop) { if (ge <= 0) { c.u = len - end; c.nodeAt = c.plan = c.stopAt = null; } }   // (a loop: round again)
      else {   // a dead end or cul-de-sac: round and back
        const span = uturnSpan(a.ring && c.dir > 0);
        want = Math.min(want, Math.sqrt(9 + WD.ease * Math.max(0, ge - span)));
        if (ge <= span) { const T = uturn(a, c, end, c.dir > 0 && a.ring); c.nodeAt = c.plan = null; wlTurn(c, T, c.li, end - c.dir * span, -c.dir, c.lane); }
      }
    }
    if (c.turn) want = Math.min(want, c.turn.v);
    wetSpeed(c, want, dt);
    if (!c.turn) c.u += c.v * c.dir * dt;
    else if ((c.turn.s += c.v * dt) >= c.turn.L) { if (c.out) { moved = c.gone = true; continue; } c.turn = null; }
    tlPose(c);
    if (!me.foot && dMe < 8) wlHit(c);
  }
  if (moved) { const go = TL.cars.filter(c => c.gone); TL.cars = TL.cars.filter(c => !c.gone); for (const c of go) { c.gone = false; trMove(c); } }   // (out of town)
  // People: strolling, stopping now and then, round at the ends, out of the way of a moving car
  for (const p of TL.peds) {
    const a = TL.lines[p.li], len = TL_LEN(a);
    // Downtown: at a corner with a traffic light, wait at the curb unless the traffic going their way has the green
    let hold = false;
    for (const n of a.nodes) { if (!n.sig) continue; const g = (n.u - p.u) * p.dir; if (g > CFG_TOWN_RW_CITY + 0.2 && g < CFG_TOWN_RW_CITY + 1.4 && sigState(n.sig, Math.abs(wlAt(a, p.u).dx) > 0.7) !== 'g') hold = true; }
    if (p.stop > 0) p.stop -= dt;
    else if (!hold) {
      p.u += p.v * p.dir * dt; p.ph += p.v * dt * 3.4;
      if (p.u < 0.5 || p.u > len - 0.5) { p.dir = -p.dir; p.u = clamp(p.u, 0.5, len - 0.5); }
      if (Math.random() < dt / 25) p.stop = 2 + Math.random() * 6;   // (a pause: looking at a house, a phone, a chat)
    }
    const q = wlAt(a, p.u), dx = q.dx * p.dir, dy = q.dy * p.dir, o = p.side * p.dir * (p.walk + p.off);
    p.x = q.x - dy * o; p.y = q.y + dx * o; p.h = Math.atan2(dy, dx);
    // a car (yours or another) coming close: step back off the curb
    let away = 0;
    const cars = me.foot ? TL.cars : TL.cars.concat([{x: S.x, y: S.y, v: S.v}]);
    for (const c of cars) if (Math.abs(c.v) > 1.5 && Math.hypot(c.x - p.x, c.y - p.y) < 5) away = 1.6;
    p.off = approach(p.off, away, 3 * dt);
    if (me.foot) { const ex = p.x - WK.x, ey = p.y - WK.y, d = Math.hypot(ex, ey); if (d < 0.6 && d > 1e-3) { WK.x = p.x - ex / d * 0.6; WK.y = p.y - ey / d * 0.6; } }
    if (Math.hypot(p.x - me.x, p.y - me.y) > 230) tlSpawnPed(p, T, me);
  }
  if (me.foot) for (const c of TL.cars) { if (c.li < 0 || Math.abs(c.x - WK.x) > 6 || Math.abs(c.y - WK.y) > 6) continue; const q = wkPushRect(WK.x, WK.y, c.x, c.y, Math.cos(c.h), Math.sin(c.h), -c.Lh, c.Lh, -c.w, c.w); if (q) [WK.x, WK.y] = q; }
}
function wlBendT(c) {
  const a = TL.lines[c.li], p = wlAt(a, c.u), h0 = Math.atan2(p.dy, p.dx), q = wlAt(a, c.u + c.dir * 25), h1 = Math.atan2(q.dy, q.dx);
  return Math.abs(wrapA(h1 - h0)) / 25;
}
// A person: legs and arms swinging with the stride, a shirt, a head, hair or a cap
function drawPed(p) {
  const cp = {x: p.x, y: p.y, hx: Math.cos(p.h), hy: Math.sin(p.h)}, H = p.tall / 1.75, sw = p.stop > 0 ? 0 : Math.sin(p.ph) * 0.22;
  if (p.lod) {   // far off (past 45 m): three boxes, legs, body and head, which is all that shows at that size
    queued(() => {
      drawBox(cp, -0.08, 0.08, -0.17, 0.17, 0, 0.86 * H, p.pants, p.pants, tint(p.pants, -0.15), null);
      drawBox(cp, -0.12, 0.12, -0.24, 0.24, 0.84 * H, 1.42 * H, p.shirt, tint(p.shirt, 0.1), tint(p.shirt, -0.15), null);
      drawBox(cp, -0.1, 0.11, -0.09, 0.09, 1.42 * H, 1.76 * H, p.skin, p.hat || p.hair, tint(p.skin, -0.12), null);
    });
    return;
  }
  queued(() => {
    const leg = (v, s) => drawBox(cp, -0.07 + s, 0.07 + s, v - 0.07, v + 0.07, 0, 0.86 * H, p.pants, p.pants, tint(p.pants, -0.15), null);
    leg(-0.1, sw); leg(0.1, -sw);
    drawBox(cp, -0.12, 0.12, -0.21, 0.21, 0.84 * H, 1.42 * H, p.shirt, tint(p.shirt, 0.1), tint(p.shirt, -0.15), null);
    const arm = (v, s) => drawBox(cp, -0.05 + s, 0.05 + s, v - 0.05, v + 0.05, 0.9 * H, 1.4 * H, p.shirt, p.shirt, tint(p.shirt, -0.2), null);
    if (p.cheer > 0) for (const v of [-0.27, 0.27]) drawBox(cp, -0.05, 0.05, v - 0.05, v + 0.05, (1.36 + p.cheer * 0.02) * H, (1.92 + p.cheer * 0.05) * H, p.shirt, p.shirt, tint(p.shirt, -0.2), null);   // (arms up: cheering)
    else { arm(-0.27, -sw * 0.8); arm(0.27, sw * 0.8); }
    drawBox(cp, -0.03, 0.03, -0.05, 0.05, 1.42 * H, 1.5 * H, p.skin, p.skin, tint(p.skin, -0.15), null);
    drawBox(cp, -0.1, 0.11, -0.09, 0.09, 1.5 * H, 1.74 * H, p.skin, p.skin, tint(p.skin, -0.12), null);
    if (p.hat) { drawBox(cp, -0.11, 0.12, -0.1, 0.1, 1.68 * H, 1.78 * H, p.hat, p.hat, tint(p.hat, -0.2), null); drawBox(cp, 0.1, 0.22, -0.09, 0.09, 1.68 * H, 1.7 * H, p.hat, p.hat, p.hat, null); }
    else drawBox(cp, -0.12, 0.08, -0.1, 0.1, 1.62 * H, 1.77 * H, p.hair, p.hair, tint(p.hair, -0.15), null);
  });
}
function townLifeItems(items, dist) {
  if (TL.s !== S) return;
  tlParkedItems(items, dist);
  for (const c of TL.cars) { if (c.li < 0) continue; const d = dist(c.x, c.y); if (d < 400) glcItem(items, d, c.x, c.y, () => { NIGHT_CAR = {brake: wlBraking(c), blink: tlBlink(c), on: wetLamps(c)}; DENT_CAR = rustBeater(c); drawOther(c.body, c.x, c.y, c.h, c.paint); NIGHT_CAR = null; }); }
  const far = LOWG() ? 70 : 130;
  for (const p of TL.peds) { if (p.x === undefined) continue; const d = dist(p.x, p.y); if (d < far) { p.lod = d > 45; glcItem(items, d, p.x, p.y, () => drawPed(p)); } }
}

/* ---------- Parked cars: along Downtown's curbs, and in Maple Grove's driveways ---------- */
// Laid out once per world (seeded, so the same cars stand in the same places every drive): Downtown, a parking lane on
// both sides of every street (a spot every 6.5 m, 30% taken, none within 14 m of a junction), facing the way that
// side's traffic goes; Maple Grove, a car in about 40% of the driveways, nose to the house. They are solid: your car is
// pushed out of them like out of Willow Bend's (a clunk and body damage over 1.5 m/s), and on foot you walk round them.
function tlParked() {
  const T = townLines();
  if (T.parked) return T.parked;
  const rnd = seeded(7171), list = [], grid = new Map();
  const bodies = NIGHT_TRAFFIC_CARS.filter(b => CARS[b]), paints = PAINTS.filter(q => q[1]);
  const put = (x, y, h) => {
    const body = bodies[Math.floor(rnd() * bodies.length)], R = ROSTER.find(r => r.body === body), f = wkFoot(body);
    const o = {x, y, h, hx: Math.cos(h), hy: Math.sin(h), body, paint: rnd() < 0.5 && R ? R.paint : paints[Math.floor(rnd() * paints.length)][1],
      u0: f.u0, u1: f.u1, w: f.w};
    list.push(o);
    const k = Math.floor(x / 16) + ',' + Math.floor(y / 16); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(o);
  };
  for (const Tn of T.towns) {
    const R = Tn.R;
    if (R.kind === 'city') for (const a of Tn.lines) {
      const len = TL_LEN(a), off = a.rw - 1.05;
      for (let u = 8; u < len - 8; u += 6.5) {
        if (a.nodes.some(n => Math.abs(n.u - u) < 14)) continue;
        for (const side of [1, -1]) {
          if (rnd() > 0.3) continue;
          const p = wlAt(a, u), dx = p.dx * side, dy = p.dy * side;
          put(p.x - dy * off, p.y + dx * off, Math.atan2(dy, dx) + (rnd() - 0.5) * 0.04);
        }
      }
    }
    if (R.kind === 'suburb') for (const h of SUBURB.houses) {
      if (rnd() > 0.4) continue;
      const rd = h.road, m = 8.9 + rnd() * 0.6, du = h.du || 0, x = R.ox + rd.cx + rd.dx * du + rd.rx * m, y = R.oy + rd.cy + rd.dy * du + rd.ry * m;
      put(x, y, Math.atan2(rd.ry, rd.rx) + (rnd() < 0.3 ? Math.PI : 0) + (rnd() - 0.5) * 0.05);   // (most nose in, some backed in)
    }
  }
  T.parked = {list, grid};
  return T.parked;
}
// Your car against the parked cars near it: two circles along your car, each pushed out of any parked car's box
function tlParkedStep() {
  if ((S.hz || 0) > 1.2) return;
  const P = tlParked(), c = Math.cos(S.h), s = Math.sin(S.h);
  for (const end of [1.55, -1.55]) {
    const px = S.x + c * end, py = S.y + s * end, list = P.grid.get(Math.floor(px / 16) + ',' + Math.floor(py / 16));
    if (!list) continue;
    for (const o of list) tlPushOut(o, px, py, end);
  }
}
// One end of your car (px, py) against a parked one {x, y, hx, hy, u0, u1, w}: pushed out of it, with the bump (keep: it is
// a car for sale, 409-meetups, that stays as its seller describes it)
function tlPushOut(o, px, py, end, keep) {
  const c = Math.cos(S.h), s = Math.sin(S.h);
  const ex = px - o.x, ey = py - o.y, u = ex * o.hx + ey * o.hy, v = -ex * o.hy + ey * o.hx, R0 = 0.95;
  if (u < o.u0 - R0 || u > o.u1 + R0 || v < -o.w - R0 || v > o.w + R0) return;
  const cu = clamp(u, o.u0, o.u1), cv = clamp(v, -o.w, o.w);
  let lu, lv, ov;
  if (cu === u && cv === v) {   // (inside: out by the nearest side)
    const a = u - o.u0, b = o.u1 - u, d = v + o.w, e = o.w - v, m = Math.min(a, b, d, e);
    [lu, lv] = m === a ? [-1, 0] : m === b ? [1, 0] : m === d ? [0, -1] : [0, 1]; ov = m + R0;
  } else { const d = Math.hypot(u - cu, v - cv); ov = R0 - d; if (ov <= 0) return; lu = (u - cu) / d; lv = (v - cv) / d; }
  const nx = lu * o.hx - lv * o.hy, ny = lu * o.hy + lv * o.hx;
  S.x += nx * ov; S.y += ny * ov;
  let vx = S.v * c - S.vy * s, vy = S.v * s + S.vy * c;
  const vn = vx * nx + vy * ny;
  if (vn < 0) {
    vx -= 1.2 * vn * nx; vy -= 1.2 * vn * ny;
    S.r += clamp(end * (nx * s - ny * c) * vn * 0.12, -1.5, 1.5);
    if (vn < -1.5) { sfx('clunk'); damageBody(-vn * 0.5, nx, ny, -vn, 'car', end); if (!keep) dentByYou(o, -nx, -ny, -vn, end); if (vn < -6) log('Into a parked car!', 'bad'); if (vn < -3) wlHorn(o.x, o.y, 0.5); }
  }
  S.v = vx * c + vy * s; S.vy = -vx * s + vy * c; S.ww = S.v;
}
function tlParkedWalker() {
  const P = tlParked();
  for (let gx = -1; gx <= 1; gx++) for (let gy = -1; gy <= 1; gy++) {
    const list = P.grid.get((Math.floor(WK.x / 16) + gx) + ',' + (Math.floor(WK.y / 16) + gy)); if (!list) continue;
    for (const o of list) { const q = wkPushRect(WK.x, WK.y, o.x, o.y, o.hx, o.hy, o.u0, o.u1, -o.w, o.w); if (q) [WK.x, WK.y] = q; }
  }
}
const TL_NEAR = [];
function tlParkedItems(items, dist) {
  const P = TL.parked; if (!P) return;
  // only the nearest few are drawn (a parked car is about a hundred boxes, and Downtown has hundreds of them)
  const far = LOWG() ? 120 : 200, N = LOWG() ? 14 : 36, near = TL_NEAR;
  near.length = 0;
  for (const o of P.list) {
    if (Math.abs(o.x - CAMX) > far || Math.abs(o.y - CAMY) > far) continue;
    const d = dist(o.x, o.y); if (d > far) continue;
    o.d = d; near.push(o);
  }
  if (near.length > N) { near.sort((a, b) => a.d - b.d); near.length = N; }
  for (const o of near) glcItem(items, o.d, o.x, o.y, () => { PARKED_CAR = true; DENT_CAR = rustBeater(o); drawOther(o.body, o.x, o.y, o.h, o.paint); PARKED_CAR = false; });
}

/* ---------- Drivers out practicing on the tracks ---------- */
// While you are within 700 m of the country road circuit, the Motorsport park, the speedway, the airfield or a raceway, two or three
// cars lap it (out of view when they appear). Each follows the track's own route at its own line across the road, at
// the speed a speed table allows: the corner limit from the curvature over 20 m at 0.85 g (x 1.45 on the speedway's
// banking), braking at 7 m/s/s into the bends and pulling out of them at 3.5, times the driver's own pace (82-97%), never
// over its car's top speed. They queue behind a slower car on a similar line, lift for you when you are on the track in
// front of them, and can be hit like the traffic (`wlHit`): knocked off, a car slides and spins to a stop and is
// replaced once you are 150 m away.
const LAPS = {tracks: new Map(), s: null};
const LAP_KINDS = {circuit: 1, short: 1, oval: 1.45, airfield: 1, lakeside: 1, kestrel: 1, mesa: 1};
function lapTrack(R) {
  let T = LAPS.tracks.get(R);
  if (T) return T;
  const pts = R.route.map(p => [p[0] + R.ox, p[1] + R.oy]), Lk = {pts, closed: true};
  const L = wlCum(Lk)[wlCum(Lk).length - 1], n = Math.ceil(L / 5), v = new Float32Array(n), bank = LAP_KINDS[R.kind];
  for (let i = 0; i < n; i++) {   // the corner limit
    const a = wlAt(Lk, i * 5 - 10), h0 = Math.atan2(a.dy, a.dx), b = wlAt(Lk, i * 5 + 10), h1 = Math.atan2(b.dy, b.dx), k = Math.abs(wrapA(h1 - h0)) / 20;
    v[i] = Math.min(70, Math.sqrt(0.85 * 9.81 * bank / Math.max(k, 1e-4)));
  }
  for (let pass = 0; pass < 2; pass++) {   // braking into the bends (backward), pulling out of them (forward), round the loop twice
    for (let i = n - 1; i >= 0; i--) { const j = (i + 1) % n; v[i] = Math.min(v[i], Math.sqrt(v[j] * v[j] + 2 * 7 * 5)); }
    for (let i = 0; i < n; i++) { const j = (i + n - 1) % n; v[i] = Math.min(v[i], Math.sqrt(v[j] * v[j] + 2 * 3.5 * 5)); }
  }
  T = {R, Lk, L, v, n, rw: R.rw, cars: []};
  LAPS.tracks.set(R, T);
  return T;
}
const LAP_BODIES = () => LAP_BODIES.list || (LAP_BODIES.list = ROSTER.filter(r => r.tier >= 2 && !r.noAI && !r.special && CARS[r.body] && CARS[r.body].shape && !CARS[r.body].trikeTips && !CARS[r.body].horse && !CARS[r.body].electric && CARS[r.body].mass < 2000 && !isTrucky(r)).map(r => r.body));   // (sports cars and sedans: no trucks or SUVs)
function lapSpawn(T, c, me) {
  const list = LAP_BODIES(), body = list[Math.floor(Math.random() * list.length)], R = ROSTER.find(r => r.body === body), f = wkFoot(body);
  let u = Math.random() * T.L;
  for (let k = 0; k < 12; k++) { const p = wlAt(T.Lk, u); if (Math.hypot(p.x - me.x, p.y - me.y) > 160 && !T.cars.some(o => o !== c && Math.abs(o.u - u) < 40)) break; u = Math.random() * T.L; }
  Object.assign(c, {u, off: (Math.random() - 0.5) * Math.min(3, T.rw), pace: 0.82 + Math.random() * 0.15, v: 15, body, paint: R ? R.paint : '#c0c0c0',
    kg: CARS[body].mass || 1300, w: f.w, Lh: (f.u1 - f.u0) / 2, top: Math.min(75, (CARS[body].hp || 200) * 0.12 + 30), wreck: null, dents: null, hit: 0, fx: 1, fy: 0, li: 0});
  c.home = c.off;
  lapPose(T, c);
}
function lapPose(T, c) {
  const p = wlSmooth(T.Lk, c.u);
  c.x = p.x - p.dy * c.off; c.y = p.y + p.dx * c.off; c.h = Math.atan2(p.dy, p.dx); c.fx = p.dx; c.fy = p.dy;
}
function lapsStep(dt) {
  if (MAP_KIND !== 'world' || !WORLD || !WORLD.regions) return;
  if (LAPS.s !== S) { LAPS.s = S; for (const T of LAPS.tracks.values()) T.cars.length = 0; }
  const me = wlMe(), N = LOWG() ? 2 : 3;
  for (const R of WORLD.regions) {
    if (!LAP_KINDS[R.kind] || !R.route || R.route.length < 3) continue;
    const near = boxDist(R, me.x, me.y) < 700;
    let T = LAPS.tracks.get(R);
    if (!near) { if (T) T.cars.length = 0; continue; }
    T = lapTrack(R);
    while (T.cars.length < N) { const c = {}; lapSpawn(T, c, me); T.cars.push(c); }
    for (const c of T.cars) {
      c.hit = Math.max(0, c.hit - dt);
      const dMe = Math.hypot(c.x - me.x, c.y - me.y);
      if (c.wreck) { const w = c.wreck, k = Math.exp(-1.4 * dt); c.x += w.vx * dt; c.y += w.vy * dt; c.h += w.spin * dt; c.fx = Math.cos(c.h); c.fy = Math.sin(c.h); w.vx *= k; w.vy *= k; w.spin *= k; w.t -= dt; if (w.t <= 0 && dMe > 150) lapSpawn(T, c, me); continue; }
      const i = Math.floor((((c.u % T.L) + T.L) % T.L) / 5) % T.n;
      let want = Math.min(c.top, T.v[i] * c.pace) * WD.slow;
      const slow = lapPass(T, c, dt); if (slow !== null) want = Math.min(want, slow);   // (everyday traffic on its way through)
      for (const o of T.cars) {   // queue behind a slower car on a similar line
        if (o === c || o.wreck || Math.abs(o.off - c.off) > 2.2) continue;
        let g = o.u - c.u; g = ((g % T.L) + T.L) % T.L;
        const gap = g - c.Lh - o.Lh;
        if (gap < 25 + WD.far) want = Math.min(want, gap < 3 ? o.v * 0.8 : o.v + (gap - 8 - WD.gap * c.v) * 0.4);
      }
      // you, on the track ahead of it: it lifts (and stops if you are stopped in its way)
      const ex = me.x - c.x, ey = me.y - c.y, al = ex * c.fx + ey * c.fy - hlTail(c), sd = -ex * c.fy + ey * c.fx;
      if (al > 0 && al < 45 && Math.abs(sd) < c.w + 1.4) { const myV = me.foot ? 0 : Math.max(0, me.v * Math.cos(S.h - c.h)); want = Math.min(want, al < c.Lh + 4 ? 0 : myV + (al - c.Lh - 6) * 0.5); }
      c.v = approach(c.v, want, (want < c.v ? 7 * wxHold() : 3.5 * WD.slow) * dt);
      c.u = (c.u + c.v * dt) % T.L;
      lapPose(T, c);
      if (!me.foot && dMe < 8) wlHit(c);
      else if (me.foot) { const q = wkPushRect(WK.x, WK.y, c.x, c.y, c.fx, c.fy, -c.Lh, c.Lh, -c.w, c.w); if (q) [WK.x, WK.y] = q; }
    }
  }
}
// A driver lapping the track comes up on everyday traffic (one way, the same way, in the right-hand lane): out to the left
// of it and past, back to their own line after. Null, or the speed to keep while there is no room to
function lapPass(T, c, dt) {
  if (c.home === undefined) c.home = c.off;
  let line = c.home, slow = null;
  for (const o of WL.cars) {
    const off = o.turn && o.turn.li >= 0 && TR.roads[o.turn.li].kind === T.R.kind && o.turn.li !== o.li && o.turn.s < Math.max(o.Lh * 2 + 6, o.turn.L * 0.7);   // (turning off it: its tail still here)
    if (o.li < WORLD.links.length && !off || o.wreck || !off && TR.roads[o.li].kind !== T.R.kind) continue;
    let g = (off ? o.turn.u + o.turn.s : o.turn && o.turn.li !== o.li ? o.u - 0.7 * (o.turn.L - o.turn.s) : o.u) - c.u; g = ((g % T.L) + T.L) % T.L; if (g > T.L - 14) g -= T.L;
    if (g > 20 + c.v * (2 + c.v * 0.08)) continue;
    line = Math.min(line, o.lane - 3.6);
    const gap = g - c.Lh - o.Lh;
    if (g > 0 && Math.abs(o.lane - c.off) < c.w + o.w + 0.3) slow = Math.min(slow === null ? 1e9 : slow, gap < 3 ? o.v * 0.8 : Math.min(o.v + (gap - 6) * 0.5, Math.sqrt(o.v * o.v + 9 * wxHold() * Math.max(0, gap - 5))));
  }
  c.off = approach(c.off, line, Math.min(1.6, c.v * 0.12) * dt);
  return slow;
}
// And the other way about: a lapping driver ahead in everyday traffic's lane
function lapsAhead(c, Lk, len) {
  let want = 1e9;
  for (const T of LAPS.tracks.values()) if (T.R.kind === Lk.kind) for (const o of T.cars) {
    if (o.wreck || Math.abs(o.off - c.lane) > c.w + o.w + 0.2) continue;
    const g = (((o.u - c.u) % len) + len) % len, gap = g - c.Lh - o.Lh;
    if (gap < 36 + WD.far) want = Math.min(want, wetFollow(c, gap, o.v, 3, 7));
  }
  return want;
}
function lapsItems(items, dist) {
  if (LAPS.s !== S) return;
  for (const T of LAPS.tracks.values()) for (const c of T.cars) {
    if (c.x === undefined) continue;
    const d = dist(c.x, c.y); if (d < 450) glcItem(items, d, c.x, c.y, () => { NIGHT_CAR = {brake: wlBraking(c), on: wetLamps(c)}; DENT_CAR = rustBeater(c); drawOther(c.body, c.x, c.y, c.h, c.paint); NIGHT_CAR = null; });
  }
}

// Brake lights for the world's cars (county traffic, town cars, the drivers lapping the tracks): lit while a car slows
// harder than coasting (about 0.9 m/s/s, judged from its speed frame to frame) or stands waiting, held 0.35 s so they
// never flicker; a wrecked car's are out. NIGHT_CAR carries it to the lamp code, as Midnight City's traffic does.
function wlBraking(c) {
  if (c.wreck) return false;
  const now = performance.now();
  if (c.bv !== undefined && (c.v < c.bv - 0.015 || Math.abs(c.v) < 0.3)) c.bkT = now;
  c.bv = c.v;
  return now - (c.bkT || -1e9) < 350;
}

// A county car's: on from 40 m before the turn it means to take until it is round it
function trBlink(c) { const J = c.next; return c.turn ? c.turn.blink || 0 : J && !J.on && J.side && (c.v < 1 || Math.abs(J.at - c.u) < 45) ? J.side : 0; }
// A town car's blinker: on from its plan to turn at the next junction (made 40 m out) until it is round the corner
function tlBlink(c) {
  return c.turn ? c.turn.blink || 0 : c.plan && c.plan.go && c.nodeAt !== c.plan.nx ? c.plan.blink : 0;
}
