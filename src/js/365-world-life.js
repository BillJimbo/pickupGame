/* ---------- Open world life: traffic on the county roads and the Beltway ---------- */
// Everyday cars drive the open world's connecting roads (WORLD.links) and the Beltway, both ways, keeping right. They
// live only round you: a few dozen, put down 250-600 m away out of sight and taken away again past 800 m, so the whole
// 44 km of road seems busy. Each one follows its road's center line at a lane offset, slows for bends, follows the car
// ahead (and you), carries on at a junction onto the road it meets, and waits at a road's end (a town street) until you
// are gone. Hitting one trades momentum by weight like a racer (400's aiHitPlayer), and a hard hit spins it off.
const WL = {cars: [], s: null, ends: null, hornT: 0};
const WL_N = () => LOWG() ? 14 : 26;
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
// Where each open road's ends meet another road: {li, u} of the nearest point of any other road within 16 m
function wlEnds() {
  if (WL.ends && WL.ends.W === WORLD) return WL.ends;
  const L = WORLD.links, E = {W: WORLD, a: [], b: []};
  L.forEach((Lk, li) => {
    if (Lk.closed) return;
    for (const [side, p] of [['a', Lk.pts[0]], ['b', Lk.pts[Lk.pts.length - 1]]]) {
      let best = null;
      L.forEach((M, mi) => {
        if (mi === li) return;
        const c = wlCum(M);
        M.pts.forEach((q, k) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < 16 && (!best || d < best.d)) best = {d, li: mi, u: c[k]}; });
      });
      E[side][li] = best;
    }
  });
  return (WL.ends = E);
}
// A lane for a road: the Beltway has two each way (1.9 and 5.6 m right of the middle), the rest one
const wlLane = (Lk, fast) => Lk.ring ? (fast ? 1.9 : 5.6) : Math.min(1.9, Lk.rw * 0.47);
function wlPose(c) {
  const Lk = WORLD.links[c.li], p = wlAt(Lk, c.u), dx = p.dx * c.dir, dy = p.dy * c.dir;
  c.x = p.x - dy * c.lane; c.y = p.y + dx * c.lane; c.h = Math.atan2(dy, dx); c.fx = dx; c.fy = dy;
  // a turn under way (a U-turn, or onto another road): eased from where it was over the turn's time, so it swings round
  // instead of jumping
  const T = c.turn;
  if (T) {
    const k = Math.min(1, T.t / T.dur), e = k * k * (3 - 2 * k);
    c.x = T.x + (c.x - T.x) * e; c.y = T.y + (c.y - T.y) * e; c.h = T.h + wrapA(c.h - T.h) * e;
    c.fx = Math.cos(c.h); c.fy = Math.sin(c.h);
  }
}
// The start of a turn: where the car is now, eased away from over 1.6 s (a U-turn) or 1 s (onto another road)
const wlTurnFrom = c => ({x: c.x, y: c.y, h: c.h, t: 0, dur: 1.4});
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
    const body = c.body && Math.random() < 0.3 ? c.body : (B => B[Math.floor(Math.random() * B.length)])(NIGHT_TRAFFIC_CARS.filter(b => CARS[b]));
    const paints = PAINTS.filter(q => q[1]), R = ROSTER.find(r => r.body === body);
    Object.assign(c, {li: g.link, u: g.cu + t, dir: Math.random() < 0.5 ? 1 : -1, fast: Math.random() < 0.5, v: 0, wreck: null, wait: 0, hit: 0, turn: null,
      cruise: (Lk.ring ? 25 : 19) + Math.random() * 6 - (c.fast ? 0 : 2), body, paint: Math.random() < 0.5 && R ? R.paint : paints[Math.floor(Math.random() * paints.length)][1],
      kg: CARS[body].mass || 1400, w: wkFoot(body).w, Lh: (f => (f.u1 - f.u0) / 2)(wkFoot(body))});
    c.lane = wlLane(Lk, c.fast); c.v = c.cruise * 0.9;
    wlPose(c);
    return true;
  }
  c.li = -1; return false;
}
// How hard the road bends in the next 40 m (radians per meter)
function wlBend(c) {
  const Lk = WORLD.links[c.li], p = wlAt(Lk, c.u), a = Math.atan2(p.dy, p.dx), q = wlAt(Lk, c.u + c.dir * 35), b = Math.atan2(q.dy, q.dx);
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
  const me = wlMe(), N = WL_N();
  WL.hornT = Math.max(0, WL.hornT - dt);
  while (WL.cars.length < N) { const c = {}; wlSpawn(c, me); WL.cars.push(c); }
  WL.cars.length = N;
  const ends = wlEnds();
  for (const c of WL.cars) {
    if (c.li < 0) { wlSpawn(c, me); continue; }
    const dMe = Math.hypot(c.x - me.x, c.y - me.y);
    if (dMe > 800) { wlSpawn(c, me); continue; }
    c.hit = Math.max(0, c.hit - dt);
    if (c.wreck) {   // spun off: sliding to a stop, then another driver somewhere else once you are well away
      const w = c.wreck, k = Math.exp(-1.4 * dt);
      c.x += w.vx * dt; c.y += w.vy * dt; c.h += w.spin * dt; w.vx *= k; w.vy *= k; w.spin *= k; w.t -= dt;
      if (w.t <= 0 && dMe > 120) wlSpawn(c, me);
      continue;
    }
    const Lk = WORLD.links[c.li], len = wlCum(Lk)[wlCum(Lk).length - 1];
    // bends: no faster than about 0.3 g round them
    const k = wlBend(c);
    let want = k > 1e-4 ? Math.min(c.cruise, Math.sqrt(3 / k)) : c.cruise;
    // the car ahead in its lane, the Beltway's wrap included
    for (const o of WL.cars) {
      if (o === c || o.li !== c.li || o.wreck || o.dir !== c.dir || Math.abs(o.lane - c.lane) > 1.5) continue;
      let g = (o.u - c.u) * c.dir; if (Lk.closed) g = ((g % len) + len) % len;
      const gap = g - c.Lh - o.Lh;   // (bumper to bumper)
      if (g > 0 && gap < 36) want = Math.min(want, gap < 3 ? 0 : o.v + (gap - 7) * 0.5);
    }
    // you, ahead in its path (on foot too): it slows behind you, stops, and leans on the horn if you stay there
    const ex = me.x - c.x, ey = me.y - c.y, al = ex * c.fx + ey * c.fy, sd = -ex * c.fy + ey * c.fx;
    if (al > 0 && al < 45 && Math.abs(sd) < c.w + (me.foot ? 0.6 : 1.1)) {
      const myV = me.foot ? 0 : Math.max(0, me.v * Math.cos(S.h - c.h));
      want = Math.min(want, al < c.Lh + 4 ? 0 : myV + (al - c.Lh - 6) * 0.6);
      if (c.v < 1 && al < 14) { c.wait += dt; if (c.wait > 2) { wlHorn(c.x, c.y, 0.35 + Math.random() * 0.5); c.wait = -2 - Math.random() * 3; } }
    } else c.wait = 0;
    // a road's end: on to the road it meets, or (a town street) wait there until you are gone
    const atEnd = !Lk.closed && (c.dir > 0 ? c.u > len - 2 : c.u < 2);
    if (atEnd) {
      const e = (c.dir > 0 ? ends.b : ends.a)[c.li];
      if (e) {
        const M = WORLD.links[e.li], mlen = wlCum(M)[wlCum(M).length - 1];
        const dir = M.closed || (e.u > 2 && e.u < mlen - 2) ? (Math.random() < 0.5 ? 1 : -1) : e.u < 2 ? 1 : -1;
        // room to join: nobody in that lane within 14 m of where it comes on (else it waits at the junction)
        const busy = WL.cars.some(o => o !== c && o.li === e.li && o.dir === dir && !o.wreck && Math.abs(o.u - e.u) < 14);
        if (!busy) { c.li = e.li; c.u = e.u + dir * 3; c.dir = dir; c.lane = wlLane(M, c.fast); c.turn = wlTurnFrom(c); wlPose(c); continue; }
        want = 0;
      } else if (!c.turn) {   // a road ending at a town street: it turns round in the road and heads back
        c.turn = wlTurnFrom(c); c.dir = -c.dir; c.v = 3; wlPose(c); continue;
      }
    }
    if (!Lk.closed && (c.dir > 0 ? len - c.u : c.u) < 30) want = Math.min(want, 6);   // (easing up to the junction)
    if (c.turn) { c.turn.t += dt; want = Math.min(want, 5); if (c.turn.t >= c.turn.dur) c.turn = null; }
    c.v = approach(c.v, want, (want < c.v ? 6 : 2) * dt);
    c.u += c.v * c.dir * dt;
    wlPose(c);
    if (!me.foot && dMe < 8) wlHit(c);
  }
  if (me.foot) wlPushWalker();
}
// You and a traffic car, as 400's aiHitPlayer does for a racer: two circles each, pushed apart by weight, a momentum
// trade along the contact (a little bounce); a hard hit spins it off the road
function wlHit(c) {
  if (S.hz > 0.6) return;
  const fP = wkFoot(CFG.body), cP = Math.cos(S.h), sP = Math.sin(S.h), cA = c.fx, sA = c.fy;
  const rP = fP.w, rA = c.w, ucP = (fP.u0 + fP.u1) / 2, eP = Math.max(0, (fP.u1 - fP.u0) / 2 - rP), eA = Math.max(0, c.Lh - rA);
  let hit = null;
  for (const kp of [-1, 1]) for (const ka of [-1, 1]) {
    const px = S.x + cP * (ucP + kp * eP), py = S.y + sP * (ucP + kp * eP), ax = c.x + cA * ka * eA, ay = c.y + sA * ka * eA;
    const ex = px - ax, ey = py - ay, dd = Math.hypot(ex, ey), pen = rP + rA - dd;
    if (pen > 0 && (!hit || pen > hit.pen)) hit = {pen, nx: dd > 1e-4 ? ex / dd : -sA, ny: dd > 1e-4 ? ey / dd : cA, px, py};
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
    c.hit = 0.6; sfx('clunk'); damageBody(0.6 + closing * 0.4);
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
  if (WL.s !== S) return;
  for (const c of WL.cars) {
    if (c.li < 0) continue;
    const d = dist(c.x, c.y);
    if (d > 420) continue;
    glcItem(items, d, c.x, c.y, () => drawOther(c.body, c.x, c.y, c.h, c.paint));
  }
}
