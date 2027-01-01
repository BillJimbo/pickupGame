/* ---------- Brake heat ---------- */
// The user (2026-12-31): "add brake heat and brake mods/upgrades", and how much it should matter: "Realistic: normal driving
// never fades them. Hard laps, mountain descents and towing do, sooner in old drum-brake cars than in modern ones."
// Each axle's brakes have a temperature (S.bkF, S.bkR, in C). The braking they really do (force x speed, so weight, speed,
// a trailer and a hill all count) goes in as heat; the air takes it out, faster with road speed. Engine braking and
// regeneration put nothing in, and a skidding front wheel half. Past `on` the axle loses bite, down to `low` of it at `full`.
//   c     heat capacity of the axle's brakes, J per C per kg of car (they are sized to the car), before the axle's share
//   cool  how well they shed heat, 1 for a vented disc
//   rear  the share of c a rear axle gets, its brakes being smaller
const BRAKE_KINDS = {
  drum: {name: 'drums', c: 4.3, rear: 0.8, cool: 0.7, on: 205, full: 450, low: 0.45},
  disc: {name: 'solid discs', c: 3.7, rear: 0.75, cool: 0.9, on: 330, full: 640, low: 0.47},
  vented: {name: 'vented discs', c: 4.7, rear: 0.7, cool: 1, on: 430, full: 740, low: 0.5},
  big: {name: 'big vented discs', c: 6.4, rear: 0.75, cool: 1.25, on: 560, full: 880, low: 0.55},
  ceramic: {name: 'carbon-ceramic discs', c: 5.8, rear: 0.75, cool: 1.35, on: 820, full: 1150, low: 0.6}
};
// Cars whose brakes the rule below (brakeKindOf) would get wrong: [front, rear]
const BRAKES = {
  vette2: ['vented', 'vented'], vette3: ['vented', 'vented'], gtv1750: ['disc', 'disc'], camaro69: ['disc', 'drum'], mustang67: ['disc', 'drum'],
  challenger70: ['drum', 'drum'], cuda70: ['drum', 'drum'], hilux69: ['drum', 'drum'], bronco72: ['drum', 'drum'],
  dmc81: ['disc', 'disc'], quattro83: ['vented', 'disc'], volvo242t: ['disc', 'disc'], ae86: ['vented', 'disc'], defender90: ['disc', 'disc'],
  testarossa85: ['vented', 'vented'], countach85: ['vented', 'vented'], supra3: ['vented', 'vented'], p944t: ['vented', 'vented'], diablo91: ['vented', 'vented'],
  f40: ['big', 'big'], f355: ['big', 'big'], nsx91: ['vented', 'vented'], viper96: ['big', 'vented'], wrc99: ['big', 'big'], evo6: ['big', 'vented'], roadster26: ['ceramic', 'ceramic'],
  miata90: ['vented', 'disc'], mr291: ['vented', 'disc'], corolla90: ['vented', 'disc'], s13: ['vented', 'disc'], celica: ['vented', 'drum'], caprice85: ['disc', 'drum'],
  caprice94: ['vented', 'disc'], metro90: ['disc', 'drum'], justy90: ['disc', 'drum'], insight00: ['disc', 'drum'], ev1: ['disc', 'drum'],
  crv97: ['vented', 'drum'], explorer91: ['vented', 'drum'], syclone91: ['vented', 'drum'], typhoon92: ['vented', 'drum'], corolla16: ['vented', 'disc'],
  lc80: ['vented', 'disc'], lc100: ['vented', 'disc'], raptor11: ['vented', 'vented'], trx21: ['big', 'big'], ramsrt10: ['big', 'big'], lightning01: ['vented', 'vented'], vette5: ['vented', 'vented'],
  // the work machines of the two-wheeled world keep their drums to this day
  ct110: ['drum', 'drum'], ct125: ['drum', 'drum'], ct185: ['drum', 'drum'], ct200ag: ['drum', 'drum'], ctx200: ['drum', 'drum'], ct250: ['drum', 'drum'], motra: ['drum', 'drum'], crf50: ['drum', 'drum'], elsinore: ['drum', 'drum'],
  cb750: ['disc', 'drum'], duc916: ['big', 'disc'], r1250gs: ['big', 'disc'], atc110: ['drum', 'drum'], semi379: ['drum', 'drum']
};
// Trucks and cheap cars that kept drums behind long after sports cars had given them up
const DRUM_REAR = new Set(['hilux86', 't100', 'tacoma98', 'tacoma09', 'tacoma18', 'tundra03', 's1098', 'ranger94', 'dakotart98', 'f25096', 'f35097', 'cherokee93', 'ss454', 'ram91', 'runner92', 'runner99', 'escape04',
  'lesabre98', 'grandam93', 'grandam01', 'corolla95', 'corolla00', 'corolla05', 'corolla10', 'pickup', 'billtruck', 'gn87', 'fox87', 'camaro86', 'civic88']);
function brakeKindOf(id) {
  const C = CARS[id] || {};
  if (BRAKES[id]) return BRAKES[id];
  const y = C.year || (ROSTER.find(r => r.body === id) || {}).year || 1990, grip = C.grip ? C.grip[1] : 0.95, hp = parseFloat(C.hp) || 100, trucky = (C.cgH ?? 0.5) >= 0.65 || C.mass > 2100;
  if (isBike(id)) return y < 1976 ? ['drum', 'drum'] : hp > 110 ? ['big', 'disc'] : ['disc', 'disc'];
  if (y < 1970) return ['drum', 'drum'];
  if (y < 1985) return ['disc', 'drum'];
  if (DRUM_REAR.has(id)) return ['vented', 'drum'];
  if (!trucky && y >= 1990 && (grip >= 1.1 || hp >= 400)) return ['big', 'big'];
  if (y >= 2000 || grip >= 0.96 || hp / C.mass > 0.12) return ['vented', y >= 2005 && (hp >= 300 || grip >= 1.02) ? 'vented' : 'disc'];
  return ['vented', 'drum'];
}
// The stages (PART_TIERS.brakes, 410): what each adds to the brakes the car came with. on: C later; least: and no sooner
// than this; c and cool: times the heat they hold and shed; bite: a cold stop, hardly changed, since the tires set it
// (conv: more, for drums swapped for discs); raw: the bite of race pads below 50 C, back to full by 110
const BRAKE_STAGE = [{}, {on: 65, c: 1.05, cool: 1.1, bite: 1.01}, {on: 90, least: 500, c: 1.35, cool: 1.35, bite: 1.02, conv: 1.05}, {on: 190, least: 680, c: 1.65, cool: 2, bite: 1.035, conv: 1.06, raw: 0.955}];
const BRAKE_AIR = 20;
// A car's brakes with a stage fitted: {f, r: {c (J/C), cool, on, full, low, kind}, bite, raw}
function brakeSpec(id, stage = 0) {
  const C = CARS[id], M = brakeSpec.M || (brakeSpec.M = new Map()), key = id + stage; let B = M.get(key); if (B) return B;
  const T = BRAKE_STAGE[stage] || {}, was = brakeKindOf(id), m = C.mass || 1400;
  // (a big old sedan got the same brakes as a small one and a light car has some to spare: they grow slower than the weight.
  // A big rig has drums on every axle, half a meter across)
  const size = m * (C.semi ? 1.5 : clamp(Math.pow(1500 / m, 0.25), 0.88, 1.3));
  const axle = (kind, rear) => {
    const K = BRAKE_KINDS[stage >= 2 && kind === 'drum' ? (rear ? 'disc' : 'vented') : kind], on = Math.max(K.on + (T.on || 0), (T.least || 0) - (rear ? 60 : 0));
    return {kind: K, c: size * K.c * (rear ? K.rear : 1) * (T.c || 1), cool: K.cool * (T.cool || 1), on, full: on + (K.full - K.on) * (stage ? 1.1 : 1), low: K.low + 0.03 * stage, drum: K === BRAKE_KINDS.drum};
  };
  B = {f: axle(was[0], false), r: axle(was[1], true), bite: was[0] === 'drum' && T.conv || (was[1] === 'drum' && T.conv ? (T.conv + T.bite) / 2 : T.bite || 1), raw: T.raw || 1, stage};
  M.set(key, B); return B;
}
const brakeBiteAt = (A, T) => { if (T <= A.on) return 1; const t = Math.min(1, (T - A.on) / (A.full - A.on)); return 1 - (1 - A.low) * t * t * (3 - 2 * t); };
// What an axle loses to the air in a second, in C: still air takes little. Glowing discs radiate a good deal besides
// (fan: what turbofan wheels add, the share at 80 mph and up, growing with the speed: 405-cosmetics.js)
const brakeCool = (A, T, v, fan = 0) => (T - BRAKE_AIR) * A.cool * (0.002 + 0.0012 * Math.pow(v, 0.6)) * (1 + fan * Math.min(1, v / 36)) + (A.drum || T < 250 ? 0 : 1.6e-12 * Math.pow(T + 273, 4));

// Your own, each physics step: how much of the braking is there. Sets S.bkKF, S.bkKR (each axle's share of its bite) and
// returns the whole car's. The front did S.bkSh of the work last step.
function brakeBite() {
  const B = CFG.brakes;
  if (!B || CFG.horse) return 1;
  if (S.bkF === undefined) brakeStart();
  let raw = 1;
  if (B.raw < 1 && S.bkF < 110) {
    raw = B.raw + (1 - B.raw) * clamp((S.bkF - 50) / 60, 0, 1);
    if (!S.bkRaw && raw < 0.975 && S.brake > 0.8 && Math.abs(S.v) > 18 && !SHOWCASE) { S.bkRaw = true; log('Race pads are weak when cold. A few hard stops wake them up.', 'warn'); }
  }
  S.bkKF = brakeBiteAt(B.f, S.bkF) * raw; S.bkKR = brakeBiteAt(B.r, S.bkR) * raw;
  const sh = S.bkSh ?? 0.7;
  return S.bkKF * sh + S.bkKR * (1 - sh);
}
// The heat of this step. Ff, Fr: what the front and rear brakes really pulled, N (nothing on an axle whose wheels are locked)
function brakeHeat(dt, Ff, Fr) {
  const B = CFG.brakes;
  if (!B || CFG.horse || S.bkF === undefined) return;
  const v = Math.abs(S.v), all = Ff + Fr;
  // (behind a trailer the truck's own brakes do their full share while the whole rig slows less: S.trk.brake, 409-trailer)
  // (the big rig's tractor has three of the five axles, so three fifths of the whole load's braking)
  let k = S.trk ? 1 / S.trk.brake : S.trailerKg ? 0.6 * (CFG.mass + S.trailerKg) / CFG.mass : 1;
  // (a hybrid's motor takes some of the slowing off the pads)
  if (all > 1 && S.brake > 0.1 && v > 3) { const regen = CFG.rearAssist ? Math.min(1500, CFG.rearAssist.kW * 500 / v) * S.brake : CFG.hybrid && S.soc < 0.8 ? 0.7 * CFG.hybrid.kW * 1000 * S.brake / v : 0; k *= Math.max(0.2, 1 - regen / all); }
  if (S.brake > 0.05 && all > 1) S.bkSh = (S.bkSh ?? 0.7) + (Ff / all - (S.bkSh ?? 0.7)) * Math.min(1, dt * 8);
  S.bkF = clamp(S.bkF + (Ff * k * v / B.f.c - brakeCool(B.f, S.bkF, v, CFG.brakeFan)) * dt, BRAKE_AIR, 1200);
  S.bkR = clamp(S.bkR + (Fr * k * v / B.r.c - brakeCool(B.r, S.bkR, v, CFG.brakeFan)) * dt, BRAKE_AIR, 1200);
  if (SHOWCASE || !S.started) return;
  const w = WARMTH[warmKey()]; if (w) { w.bk = [S.bkF, S.bkR]; }   // (kept for when you get back in: 080)
  // Words for it, once each time they get hot
  const bite = brakeBiteAt(B.f, S.bkF) * (S.bkSh ?? 0.7) + brakeBiteAt(B.r, S.bkR) * (1 - (S.bkSh ?? 0.7));
  if (S.brake > 0.3 && v > 4) {
    if (!S.bkTold && bite < 0.93) { S.bkTold = 1; log(CFG.electric ? 'The brakes are fading: they are too hot. Brake earlier and give them a rest.' : 'The brakes are fading: they are too hot. Brake earlier, use lower gears and let them cool.', 'warn'); }
    else if (S.bkTold === 1 && bite < 0.7) { S.bkTold = 2; log('The brakes are smoking hot and nearly gone! Slow down and let them cool.', 'bad'); }
  }
  if (S.bkTold && S.bkF < B.f.on - 50 && S.bkR < B.r.on - 50) { S.bkTold = 0; log('The brakes have cooled down.', 'ok'); }
}
// How warm they start: as you left them a moment ago, or as the drive here left them. On a grid, a lap's worth
function brakeStart() {
  const w = EVT === null && RACE === null ? WARMTH[warmKey()] : null, k = w && w.bk ? Math.exp(-Math.max(0, (performance.now() - w.at) / 1000, storyMin() - w.min) * 0.006) : 0;
  S.bkF = k ? BRAKE_AIR + (w.bk[0] - BRAKE_AIR) * k : 50; S.bkR = k ? BRAKE_AIR + (w.bk[1] - BRAKE_AIR) * k : 45;
}
// What is left of them, in tenths and rounded down, for the racing line's braking points (racingPlan, 410)
function brakeLine() {
  const B = CFG.brakes; if (!B || S.bkF === undefined) return 1;
  const k = brakeBiteAt(B.f, S.bkF) * 0.68 + brakeBiteAt(B.r, S.bkR) * 0.32, was = S.bkLine || 1;
  return S.bkLine = k > 0.985 ? 1 : k < was || k > was + 0.15 ? Math.max(0.3, Math.floor(k * 10) / 10) : was;
}
// The worst of the two axles for the readout: {t (C), lv: 0 fine, 1 getting hot, 2 fading}
function brakeTemp() {
  const B = CFG.brakes;
  if (!B || CFG.horse || S.bkF === undefined) return null;
  const a = (S.bkF - BRAKE_AIR) / (B.f.on - BRAKE_AIR), b = (S.bkR - BRAKE_AIR) / (B.r.on - BRAKE_AIR), m = Math.max(a, b);
  return {t: a >= b ? S.bkF : S.bkR, lv: m >= 1.08 ? 2 : m >= 0.8 ? 1 : 0};
}
// A rival's, in the car as it left the factory: simpler, only the fronts get hot, and a little less than yours would at their
// pace (they never lift early to save them). dec: what its brakes are taking off, m/s/s
const rivalBite = (B, T) => 0.32 + 0.68 * brakeBiteAt(B.f, T);
function rivalBrakes(ai, dec, v, dt) {
  const B = brakeSpec(ai.body, 0), A = B.f; if (CARS[ai.body].horse) return;
  if (ai.brk0 === undefined) { ai.brk0 = ai.brk; ai.bk = 50; }
  ai.bk = Math.max(BRAKE_AIR, ai.bk + (Math.max(0, dec) * ai.kg * 0.5 * v / A.c - brakeCool(A, ai.bk, v)) * dt);
  ai.brk = ai.brk0 * rivalBite(B, ai.bk);   // (it knows its brakes: it plans its braking by this, so it brakes earlier)
}

// How many full stops in a row, from 100 mph (or near a slower machine's top speed) ten seconds apart, before a tenth of
// the bite is gone: the figure on the shop's cards
function brakeStops(id, stage) {
  const M = brakeStops.M || (brakeStops.M = new Map()), key = id + stage; if (M.has(key)) return M.get(key);
  const C = CARS[id], B = brakeSpec(id, stage), g = C.grip ? C.grip[1] : 0.95, top = C.redline * Math.PI / 30 * C.r / (Math.min(...Object.values(C.ratios)) * C.fd), v0 = Math.min(44.7, top * 0.8, 44.7 * Math.pow(parseFloat(C.hp) / C.mass / 0.05, 1 / 3));
  const dec = 0.9 * 9.81 * g * (C.brakeMul || 1), E = 0.5 * C.mass * v0 * v0, rest = 10;
  let f = 50, r = 45, n = 0;
  while (n < 40) {
    const k = brakeBiteAt(B.f, f) * 0.68 + brakeBiteAt(B.r, r) * 0.32; if (k < 0.9) break;
    f += E * 0.68 / B.f.c; r += E * 0.32 / B.r.c; n++;
    for (const [dt, v] of [[v0 / dec, v0 / 2], [rest, v0 * 0.65]]) { f -= brakeCool(B.f, f, v) * dt; r -= brakeCool(B.r, r, v) * dt; }
  }
  const o = {n, mph: Math.round(v0 * 2.23694 / 5) * 5}; M.set(key, o); return o;
}

// ---- Smoke off them, and discs that glow
const bkReplay = () => !!STUDIO && STUDIO.kind === 'replay';   // (a replay moves the cars without physics: the heat it was left with is not that moment's)
function brakeSmoke(dt) {   // every drawn frame, from updateExhaust (150)
  const B = CFG.brakes; if (!B || S.bkF === undefined || SHOWCASE || PAUSED || bkReplay()) return;
  for (const [A, T, front] of [[B.f, S.bkF, true], [B.r, S.bkR, false]]) {
    const x = (T - A.on) / (A.full - A.on); if (x < 0.55) continue;
    for (const [u, v] of smokeWheels(front)) if (Math.random() < Math.min(1, (x - 0.4) * 1.3) * 9 * dt) puff(1, [200, 198, 192], 0.2 + 0.16 * Math.min(1, x), 0.42, 0.4, [u, v, CFG.r || 0.3]);
  }
}
// Iron starts to show a dull red near 500 C, orange by 800. Each disc is a soft ring in the plane of its wheel, seen through the
// spokes; bright in the dark, faint by day. Drums keep theirs to themselves.
const BRAKE_RAMP = [[500, 120, 12, 4], [620, 205, 34, 8], [760, 255, 92, 20], [900, 255, 158, 52]];
function brakeGlow(b) {
  const B = CFG.brakes, R = RIGID;
  if (!DRAW_PLAYER || SHOWCASE || bkReplay() || PARKED_CAR || GLS_REC || !B || !R || b !== CFG.body && !(CFG.topId === b) || Math.max(B.f.drum ? 0 : S.bkF || 0, B.r.drum ? 0 : S.bkR || 0) < 500) return;
  const C = CARS[b], sh = C.shape || C.sideShape || {}, ex = CAMX - R.ox, ey = CAMY - R.oy, ez = CAMZ - R.oz, dist = Math.hypot(ex, ey); if (dist > 70) return;
  const side = ex * R.rx + ey * R.ry + ez * R.rz, dark = isNightMap() || isDark() ? 1 : isDusk() ? 0.75 : 0.38, N = LOWG() ? 10 : 16, tw = sh.tw || 0.12;
  for (const [A, T, front] of [[B.f, S.bkF, true], [B.r, S.bkR, false]]) {
    if (A.drum || T < 500) continue;
    let i = 1; while (i < BRAKE_RAMP.length - 1 && T > BRAKE_RAMP[i][0]) i++;
    const p = BRAKE_RAMP[i - 1], q = BRAKE_RAMP[i], k = clamp((T - p[0]) / (q[0] - p[0]), 0, 1), c = [1, 2, 3].map(j => Math.round(p[j] + (q[j] - p[j]) * k)), a = clamp((T - 490) / 260, 0, 1) * dark * 0.9;
    const r = front && sh.rF || CFG.r || 0.31, rd = r * (sh.bike ? 0.62 : 1), st = front ? clamp(S.steer || 0, -0.6, 0.6) : 0, cs = Math.cos(st), sn = Math.sin(st);
    for (const [u, v] of smokeWheels(front)) for (const sd of v ? [Math.sign(v)] : [-1, 1]) {
      if (side * sd < Math.abs(v)) continue;   // (the far side's are behind the car)
      const out = sd * (front && sh.twF || tw) + sd * 0.016, at = (rr, an) => { const du = Math.cos(an) * rr, z = r + Math.sin(an) * rr; return rigidPt(R, u + du * cs - out * sn, v + du * sn + out * cs, z, 0); };
      brakeRing(at, rd, N, c, a);
      if (dark > 0.5) {   // (and its light, queued as a lamp: those are drawn after the picture is darkened for the night. ring: how narrow the disc looks from here)
        const q0 = at(0, 0), e = at(r, 0), vx = q0[0] - CAMX, vy = q0[1] - CAMY;
        LAMP_Q.push({x: q0[0] + GOX, y: q0[1] + GOY, z: q0[2] - elev(q0[0], q0[1]), rad: rd * 0.74, r: c[0], g: c[1], b: c[2], a: a * 0.62, ring: clamp(Math.abs((e[0] - q0[0]) * vy - (e[1] - q0[1]) * vx) / (r * Math.hypot(vx, vy) || 1), 0.08, 1)});
      }
    }
  }
}
function brakeRing(at, r, N, c, a) {
  const rings = [[0.2, 0], [0.3, 0.75], [0.52, 1], [0.63, 0]];
  if (GLC.rec) {
    const L = GLC.g, f = L.f, u = L.u; if (GLC.nG > GLC_V - N * 18) return;
    const m = at(0, 0), col = k => (Math.round(a * k * 255) << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
    const put = (p, k) => { const o = GLC.nG * 7; f[o] = p[0] + GOX; f[o + 1] = p[1] + GOY; f[o + 2] = p[2]; u[o + 3] = col(k); f[o + 4] = m[0] + GOX; f[o + 5] = m[1] + GOY; f[o + 6] = 399; GLC.nG++; };
    for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) {
      const a0 = i / N * 6.2832, a1 = (i + 1) / N * 6.2832, [r0, k0] = rings[j], [r1, k1] = rings[j + 1], A = at(r0 * r, a0), B = at(r0 * r, a1), C = at(r1 * r, a0), D = at(r1 * r, a1);
      put(A, k0); put(C, k1); put(D, k1); put(A, k0); put(D, k1); put(B, k0);
    }
    return;
  }
  const ring = rr => Array.from({length: N}, (_, i) => at(rr * r, i / N * 6.2832)).map(p => projZ(p[0], p[1], p[2])), o = ring(0.58), n = ring(0.25);
  if (o.concat(n).some(p => !p || p[2] < 1)) return;
  ctx.fillStyle = `rgba(${c.join()},${(a * 0.8).toFixed(3)})`; ctx.beginPath();
  for (const P of [o, n.reverse()]) { P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
  ctx.fill();
}
