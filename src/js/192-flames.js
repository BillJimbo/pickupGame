/* ---------- backfire flames ---------- */
// Unburned fuel reaching a hot, open exhaust goes off at the tailpipe: a short lick of flame, with a bang. Whether a car
// can do it is worked out from what it is (flameFit), when it does from how it is being driven (flameStep: lifting off at
// high revs, a gear change with the foot in, the rev limiter, anti-lag, letting off the nitrous), where from the model's own
// tailpipes (flamePipes). Every flame plays its own pop: yours through the modeled engine's pipes. The fine crackle inside
// the engine voice (070) is left as it was, without flames. Looks and sound only: nothing here is read by the physics.
// Never more than three in any second, so it cannot strobe.

// How readily a car flames as it left the factory (0 to 1), for the ones known for it: carbureted or lightly silenced
// exotics, homologation turbos, rotaries (their exhaust runs hottest and richest), and the solid-lifter big cams of the 60s
const FLAME_CARS = {
  countach85: 0.75, f40: 0.7, diablo91: 0.55, testarossa85: 0.3, f355: 0.3, fd93: 0.4, fc88: 0.25, rx8: 0.25, viper96: 0.25, hellcat15: 0.3,
  quattro83: 0.3, evo6: 0.2, integrale92: 0.15, r32: 0.2, r34: 0.2, wrx99: 0.15, supra4: 0.15, chevelle70: 0.3, camaro69: 0.3, cuda70: 0.3, vette2: 0.2, vette3: 0.2, duc916: 0.15
};
const FLAME_ROTARY = new Set(['fd93', 'fc88', 'rx8']), FLAME_BIGCAM = new Set(['camaro69', 'chevelle70', 'cuda70', 'vette2', 'vette3']);
// What a car can do: {k how readily (0: never), size (m of flame at its biggest), nos (after the nitrous), al anti-lag}.
// C: its figures with its engine in (effCar); key: the engine's own id; q: ex exhaust stage 0-3, ecu tune 0-3, turbo, more (a
// bigger turbo or blower than it came with), nos (the shot, hp)
function flameFit(id, C, key, q) {
  const none = {k: 0, size: 0, nos: 0, al: 0}, hp = parseFloat(C && C.hp) || 0;
  if (!C || !C.mass || C.electric || C.diesel || C.horse || C.hybrid || hp < 15) return none;
  if (eslPresetFor(key, {cyl: C.cyl, diesel: C.diesel, redline: C.redline, fuel: C.fuel, turbo: C.stockTurbo, body: id}) === 'cr250') return none;   // (a two-stroke's chamber keeps its fire in)
  const ex = clamp(q.ex || 0, 0, 3), turbo = !!(C.stockTurbo || q.turbo), hpT = hp / C.mass * 1000, sporty = clamp((hpT - 70) / 90, 0, 1), quick = hpT >= 138 && (C.cgH ?? 0.5) < 0.65;   // (quick: a performance car, not a strong truck)
  const open = [0, 0.12, 0.45, 0.85][ex];
  const rich = Math.min(1.15, 0.5 + (turbo ? 0.3 : 0) + (FLAME_ROTARY.has(key) ? 0.3 : 0) + (C.fuel === 'carb' ? 0.15 : 0) + (FLAME_BIGCAM.has(key) ? 0.2 : 0) + 0.07 * (q.ecu || 0));
  let k = ex === 1 ? (quick ? open * rich : 0) : open * rich * (0.4 + 0.6 * sporty);
  if (!ex && quick && ((q.ecu || 0) >= 2 || q.more)) k = 0.08;   // a strong tune on a quick car, through its own mufflers: now and then
  if (key === id) k = Math.max(k, (FLAME_CARS[id] || 0) * (1 + 0.2 * ex));
  if (C.antiLag) k = Math.max(k, 0.8);
  const size = clamp(0.32 + hp / 750, 0.3, 1.05) * (turbo ? 1.12 : 1) * (C.shape && C.shape.bike ? 0.6 : 1);
  return {k: k < 0.04 ? 0 : Math.min(1, k), size, nos: q.nos ? 0.35 + 0.6 * open : 0, al: C.antiLag || 0};
}
// Yours, from the live settings, worked out again only when something is changed
let FLAME_OWN = null, FLAME_SIG = '';
function flameOwn() {
  const ecu = CFG.limiter === false ? 0 : clamp(Math.round((CFG.redline - (CFG.redZone || CFG.redline)) / 300), 0, 3), sig = [CFG.body, CFG.engineKey, CFG.exhaust, ecu, CFG.turbo, CFG.sc, CFG.boostPsi, CFG.nosHp].join('|');
  if (sig === FLAME_SIG) return FLAME_OWN;
  const C = effCar(CFG.body, CFG.engineKey);
  FLAME_SIG = sig;
  return FLAME_OWN = flameFit(CFG.body, C, CFG.engineKey || CFG.body, {ex: Number(CFG.exhaust) || 0, ecu, turbo: CFG.turbo, more: (CFG.turbo || CFG.sc) && (CFG.boostPsi || 0) > ((C && C.boostPsi) || 0) + 1, nos: CFG.nosHp});
}
const FLAME_FITS = new Map();
function flameFitOf(body, eng, ex) {
  const key = body + '|' + (eng || '') + '|' + ex; let f = FLAME_FITS.get(key);
  if (!f) { const e = eng && ENGINES[eng] ? eng : body; FLAME_FITS.set(key, f = flameFit(body, effCar(body, eng), e, {ex})); }
  return f;
}
// Where the tailpipes end, [along, across, up], from the box model: a motorcycle's kit says (tips, 022); a car's are the
// small bright parts lowest at the very back, which leaves out bumper ends and lamp rings. None found: one under the tail
const FLAME_TIPS = {};
function flamePipes(b) {
  if (FLAME_TIPS[b]) return FLAME_TIPS[b];
  const sh = (CARS[b] && CARS[b].shape) || {}, P = sh.parts || [];
  if (sh.tips) return FLAME_TIPS[b] = sh.tips;
  const u0 = P.length ? Math.min(...P.map(q => q[1])) : -2.2, out = [];
  let c = P.filter(q => { const w = q[4] - q[3], h = q[6] - q[5]; return q[0] === 'c' && w <= 0.26 && w >= 0.03 && h <= 0.15 && h >= 0.03 && q[5] < 0.56 && q[1] < u0 + 0.4 && q[2] - q[1] >= 0.04 && q[2] - q[1] < 0.9; })
    .map(q => [q[1], (q[3] + q[4]) / 2, (q[5] + q[6]) / 2]);
  if (c.length) { const z = Math.min(...c.map(q => q[2])); c = c.filter(q => q[2] < z + 0.07); const u = Math.min(...c.map(q => q[0])); c = c.filter(q => q[0] < u + 0.15); }
  for (const q of c) if (out.length < 4 && !out.some(o => Math.abs(o[1] - q[1]) < 0.05)) out.push(q);
  return FLAME_TIPS[b] = out.length ? out : [[u0, sh.trike ? 0.12 : 0.5, 0.3]];
}

/* ---------- when ---------- */
// One car's state, kept by the game's own object for it (yours by S, so a new drive starts clean): on (the foot was in), ld how
// hard it was just pulling, hot the exhaust, pend flames on their way [seconds to go, strength], past when the last ones were
const FLAMES = new WeakMap(), FLAME_LIT = new Set();
let FLAME_T = 0, FLAME_CAR = null, FLAME_COUNT = 0, FLAME_AMP = 0;   // (FLAME_CAR: whose car drawOther is drawing, where DENT_CAR does not say; the count and strength of your own, sent online)
function flameState(o) { let f = FLAMES.get(o); if (!f) FLAMES.set(o, f = {on: false, ld: 0, hot: 0, gear: null, cut: false, nos: false, pend: [], past: [], burn: null}); return f; }
// Light one, unless there have been three in the last second. a: its strength, 0 to 1
function flameLight(o, f, fit, a, d) {
  f.past = f.past.filter(t => FLAME_T - t < 1 && t <= FLAME_T);
  if (f.past.length >= 3 || (f.past.length && FLAME_T - f.past[f.past.length - 1] < 0.09)) return false;
  f.past.push(FLAME_T);
  a = clamp(a, 0.12, 1);
  f.burn = {t: 0, life: 0.07 + 0.07 * a + 0.05 * Math.random(), a, len: fit.size * (0.3 + 0.7 * a) * (0.8 + 0.4 * Math.random()), seed: Math.random() * 100,
    each: [0, 1, 2, 3].map(() => Math.random() < 0.22 ? 0.25 : 0.65 + 0.35 * Math.random())};   // (the pipes never quite match)
  FLAME_LIT.add(f);
  if (o === S) { FLAME_COUNT++; FLAME_AMP = a; flamePop(a, 0, 0); } else flamePop(a, d.d, d.side);
  return true;
}
// A few flames after a lift: the first at once, perhaps another or two dying away
function flameQueue(f, a, kick) {
  f.pend.push([0.02 + Math.random() * 0.1, a]);
  if (Math.random() < kick) f.pend.push([0.16 + Math.random() * 0.25, a * (0.5 + 0.3 * Math.random())]);
  if (Math.random() < kick * 0.5) f.pend.push([0.45 + Math.random() * 0.4, a * (0.3 + 0.3 * Math.random())]);
}
// dt seconds of one engine. e: rpm, x (0 idle to 1 redline), thr, gear, cut, nos, spool (anti-lag's turbo is turning)
function flameEngine(o, f, fit, e, dt, d) {
  const pull = e.thr * clamp((e.x - 0.3) / 0.5, 0, 1), roll = Math.random;
  f.ld += (pull - f.ld) * (1 - Math.exp(-dt / (pull > f.ld ? 0.3 : 0.45)));
  f.hot = clamp(f.hot + (pull > 0.4 ? dt / 2.5 : -dt / 9), 0, 1);
  const ready = f.ld * (0.35 + 0.65 * f.hot), amp = () => (0.3 + 0.7 * fit.k) * (0.45 + 0.55 * ready) * (0.55 + 0.6 * roll());
  if (e.thr > 0.5) f.on = true;
  if (fit.k) {
    if (f.on && e.thr < 0.15) { f.on = false; if (e.x > 0.5 && ready > 0.25 && roll() < fit.k * ready * 1.7) flameQueue(f, amp(), fit.k); }   // the lift
    else if (f.gear !== null && e.gear !== f.gear && e.gear && e.thr > 0.5 && e.x > 0.55 && roll() < fit.k * ready * 0.9) f.pend.push([0.02 + 0.06 * roll(), amp() * 0.8]);   // a shift with the foot in
    if (e.cut && e.thr > 0.5 && roll() < (f.cut ? fit.k * 2.4 * dt : fit.k * 0.7) * (0.4 + 0.6 * f.hot)) f.pend.push([0.03 * roll(), amp()]);   // on the limiter
    if (fit.al && e.spool && e.thr < 0.15 && f.hot > 0.15 && !f.pend.length && roll() < 3.2 * fit.al * dt) f.pend.push([0, (0.35 + 0.65 * roll()) * (0.5 + 0.5 * f.hot)]);   // anti-lag, burning its fuel in the pipe
  }
  if (fit.nos && f.nos && !e.nos && e.x > 0.35) flameQueue(f, fit.nos * (0.7 + 0.5 * roll()), 0.4);   // off the nitrous
  if (e.thr < 0.5 || e.gear !== f.gear) f.on = f.on && e.thr >= 0.15;
  f.gear = e.gear || f.gear; f.cut = e.cut; f.nos = e.nos;
  for (let i = f.pend.length - 1; i >= 0; i--) {
    const p = f.pend[i]; if ((p[0] -= dt) > 0) continue;
    f.pend.splice(i, 1); if (e.x > 0.28) flameLight(o, f, fit, p[1], d);
  }
}
function flameStep(dt) {   // every drawn frame, from updateExhaust
  if (dt <= 0 || (STUDIO && STUDIO.kind === 'photo')) return;   // (photo mode: one that is burning stays, for the picture)
  FLAME_T += dt;
  for (const f of FLAME_LIT) if (!f.burn || (f.burn.t += dt) >= f.burn.life) { f.burn = null; FLAME_LIT.delete(f); }
  if (SHOWCASE || PAUSED) return;
  // Yours: only a warm engine (a replay's always is)
  const fit = flameOwn();
  if (fit.k || fit.nos) {
    const f = flameState(S);
    if (S.engineOn && (S.temp >= WARM_AT || STUDIO)) flameEngine(S, f, fit, {x: (S.rpm - CFG.idle) / (CFG.redline - CFG.idle), thr: S.thr, gear: CFG.auto && S.gear === 1 ? S.agear : S.gear, cut: !!S.cut, nos: !!S.nos, spool: CFG.turbo && S.rpm > CFG.spoolLo}, dt);
    else { f.pend.length = 0; f.on = false; f.ld = 0; }
  }
  // The others in a race, a rival in a drift battle, the ghost, and the cars lapping a track: from the revs worked out for
  // their sound (072), so a car too far off to hear never flames. Traffic and the police drive gently, in cars that would not
  if (EVT !== null && RX) {
    for (const ai of RX.ais) flameOther(ai, ai.body, null, RX.db ? 2 : 1, dt);
    const G = RX.ghost; if (G && RX.t < G.time) flameOther(G, G.car, G.mods && G.mods.engine, G.mods ? Number(G.mods.exhaust) || 0 : 0, dt);
  }
  if (MAP_KIND === 'world' && LAPS.s === S) for (const T of LAPS.tracks.values()) for (const c of T.cars) if (!c.wreck) flameOther(c, c.body, null, 1, dt);
  if (typeof netOn === 'function' && netOn()) for (const P of Object.values(NET.peers)) flameNet(P, dt);
}
function flameFrom(x, y) { const dx = x - CAMX, dy = y - CAMY, d = Math.hypot(dx, dy); return {d, side: d ? (dy * Math.cos(CAMYAW) - dx * Math.sin(CAMYAW)) / d : 0}; }
function flameOther(o, body, eng, ex, dt) {
  const fit = flameFitOf(body, eng, ex), m = fit.k && RV.mem.get(o);
  if (!m || RV.n - m.n > 2 || !(m.rpm > 0)) return;
  const at = flameFrom(m.x, m.y); if (at.d > 90) return;
  const C = effCar(body, eng);
  flameEngine(o, flameState(o), fit, {x: (m.rpm - C.idle) / (C.redline - C.idle), thr: m.load, gear: m.gear + 1, cut: false, nos: false, spool: m.rpm > (C.spoolLo || 0)}, dt, at);
}
// Another player: their own game says when (fn, how many so far; fa, how strong), so theirs come when theirs do. It is
// held back as long as their car is (NET_DELAY)
function flameNet(P, dt) {
  const f = flameState(P);
  if (P.fn !== undefined && P.fn !== f.fn) { if (f.fn !== undefined && P.fn > f.fn) f.pend.push([NET_DELAY, P.fa]); f.fn = P.fn; }
  for (let i = f.pend.length - 1; i >= 0; i--) {
    const p = f.pend[i]; if ((p[0] -= dt) > 0) continue;
    f.pend.splice(i, 1);
    const C = CARS[P.car], q = P.map === MAP_KIND && C && !C.electric && !C.horse && netPoseAt(P); if (!q) continue;
    const at = flameFrom(q.x, q.y), hp = parseFloat(C.hp) || 100;
    if (at.d < 90) flameLight(P, f, {size: clamp(0.32 + hp / 750, 0.3, 1.05) * (C.shape && C.shape.bike ? 0.6 : 1)}, p[1], at);
  }
}

/* ---------- the pop ---------- */
// Yours goes off inside the modeled engine's own pipes (the voice's pop, 070, bigger than its crackle), so it sounds like
// that car's exhaust and is muffled in the cab. Classic engine sound and other cars: a thump with a crack on top
function flamePop(a, d, side) {
  if (!AU || PAUSED || SETTINGS.volume <= 0) return;
  if (!d && eslOn()) { ESL.post({type: 'ctl', popT: 1, popAmp: 0.6 + 1.1 * a, popMore: Math.random() < 0.35 ? 1 : 0}); return; }
  const c = AU.c, t = c.currentTime, n = Math.floor(c.sampleRate * 0.12), s = c.createBufferSource(), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0), g = c.createGain(), lp = c.createBiquadFilter();
  const w = 2 * Math.PI * (75 + 45 * Math.random()) / c.sampleRate; let l = 0;
  for (let i = 0; i < n; i++) { const q = i / c.sampleRate; l += 0.35 * (Math.random() * 2 - 1 - l); x[i] = Math.min(1, q / 0.0007) * (1.6 * l * Math.exp(-q / 0.011) + 0.8 * Math.sin(w * i) * Math.exp(-q / 0.028)) * Math.min(1, (n - i) / 300); }
  s.buffer = b; lp.type = 'lowpass'; lp.frequency.value = (VIEW === 'cockpit' && !WK.on ? 1100 : 3800) / (1 + (d || 0) / 60);
  g.gain.value = (0.25 + 0.55 * a) * (d ? 7 / Math.max(d, 6) * rvVol() : 1);
  s.connect(lp); lp.connect(g); let out = g;
  if (d && c.createStereoPanner) { out = c.createStereoPanner(); out.pan.value = clamp(side * 0.7, -0.7, 0.7); g.connect(out); }
  out.connect(d && RV.bus && RV.c === c ? RV.bus : AU.master); s.onended = () => out.disconnect(); s.start(t);
}

/* ---------- the look ---------- */
// Drawn with the car (drawModelOf, 150), in its own frame, so it leans, pitches and leaves the ground with it. A string of
// soft blobs from the pipe back: blue at the lip, near white, yellow, then orange as it cools and lets go. On WebGL they
// are hidden by whatever stands in front; Classic paints them before the car when you see its nose, after it otherwise.
const FLAME_RAMP = [[0, 70, 120, 255, 0.75], [0.14, 150, 185, 255, 0.85], [0.28, 255, 240, 190, 1], [0.55, 255, 190, 70, 1], [0.8, 255, 118, 30, 0.9], [1, 235, 70, 18, 0.5]];
const FLAME_LAMP = [[150, 180, 255], [255, 214, 130], [255, 120, 36]];   // (their glow after dark: only three colors, since each keeps a sprite, 180)
function flameColor(t) {
  let i = 0; while (i < FLAME_RAMP.length - 2 && t > FLAME_RAMP[i + 1][0]) i++;
  const a = FLAME_RAMP[i], b = FLAME_RAMP[i + 1], k = clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
  return [1, 2, 3].map(j => Math.round(a[j] + (b[j] - a[j]) * k)).concat(a[4] + (b[4] - a[4]) * k);
}
function flameDraw(b, before) {
  const o = DRAW_PLAYER ? S : FLAME_CAR || DENT_CAR, f = o && FLAMES.get(o), B = f && f.burn, R = RIGID;
  if (!B || !R || GLS_REC || SHOWCASE || PARKED_CAR) return;
  const ex = CAMX - R.ox, ey = CAMY - R.oy, dist = Math.hypot(ex, ey), back = -(ex * R.fx + ey * R.fy) / (dist || 1);   // (back: 1 looking at its tail)
  if (dist > 110 || (GLC.rec ? before : before !== back < -0.05)) return;
  const low = LOWG() || TOUCH_DEV, N = low ? 6 : 11, dark = isDusk() || isNightMap(), T = B.t / B.life, e = Math.min(1, T / 0.18) * Math.pow(1 - T, 0.7), dz = (COSM_DRAW && COSM_DRAW.rideDz) || 0, pt = DRAW_PLAYER ? BODY_PITCH : 0, see = ctx.globalAlpha;
  const pipes = flamePipes(b), glow = dark && back > -0.05 && (DRAW_PLAYER || !hiddenByTerrain(R.ox, R.oy));
  const gz = elev(R.ox, R.oy);
  const blob = (q, r, c, a) => {
    if (GLC.rec) glcDisc(q[0], q[1], q[2], r, c[0], c[1], c[2], clamp(a, 0, 1), 0);
    else {
      const p = projZ(q[0], q[1], q[2]); if (!p || p[2] < 1) return;
      const px = Math.max(1, r * F / p[2]), g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], px), s = `${c[0]},${c[1]},${c[2]}`;
      g.addColorStop(0, `rgba(${s},${clamp(a, 0, 1)})`); g.addColorStop(1, `rgba(${s},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], px, 0, Math.PI * 2); ctx.fill();
    }
    if (glow) { const l = FLAME_LAMP[c[2] > 200 ? 0 : c[1] > 170 ? 1 : 2]; LAMP_Q.push({x: q[0] + GOX, y: q[1] + GOY, z: q[2] - gz, rad: r * 1.5, r: l[0], g: l[1], b: l[2], a: a * 0.32, flare: 0}); }
  };
  ctx.globalAlpha = 1;
  pipes.forEach((P, n) => {
    const k = B.each[n] * (pipes.length > 2 ? 0.8 : 1), L = B.len * k * (0.55 + 0.45 * Math.min(1, T * 3)), off = T * T * 0.45 * L, r0 = 0.04 + 0.085 * L;
    for (let i = N - 1; i >= 0; i--) {   // (the far end first: the hot root lies over it)
      const t = i / (N - 1), w = Math.sin(B.seed + n * 7 + i * 2.3 + B.t * 60) * 0.09 * L * t, c = flameColor(clamp(t + T * 0.25, 0, 1));
      const q = rigidPt(R, P[0] - 0.02 - off - L * t, P[1] + w, P[2] + dz + 0.1 * L * t * t + Math.cos(B.seed * 3 + n + i * 1.9) * 0.05 * L * t, pt);
      blob(q, r0 * (0.6 + 1.2 * Math.sin(Math.PI * (0.1 + 0.8 * t))) * (0.85 + 0.3 * Math.abs(Math.sin(B.seed * 5 + i * 3.1 + n))), c, c[3] * e * see);
      if (!low && t > 0.08 && t < 0.66) blob(q, r0 * (0.95 - 0.5 * t), [255, 247, 214], e * see);
    }
  });
  // At night, a soft light on the road and the bumper
  if (dark && !low) {
    const u = Math.min(...pipes.map(P => P[0])), v = pipes.reduce((s, P) => s + P[1], 0) / pipes.length, q = rigidPt(R, u - 0.35 * B.len, v, 0.3, pt), a = 0.3 * B.a * e * see;
    if (glow) LAMP_Q.push({x: q[0] + GOX, y: q[1] + GOY, z: q[2] - elev(q[0], q[1]), rad: 0.9 + 1.1 * B.len, r: 255, g: 140, b: 50, a: a * 1.1, flare: 0});
    if (GLC.rec) flamePool(q[0], q[1], 1.1 + 1.4 * B.len, a);
  }
  ctx.globalAlpha = see;
}
// The pool of light: a fan laid on the ground
function flamePool(x, y, r, a) {
  const L = GLC.g, f = L.f, u = L.u; if (GLC.nG > GLC_V - 36) return;
  const mid = (Math.round(clamp(a, 0, 1) * 255) << 24 | 60 << 16 | 150 << 8 | 255) >>> 0, rim = (60 << 16 | 150 << 8 | 255) >>> 0;
  const put = (X, Y, c) => { const o = GLC.nG * 7; f[o] = X + GOX; f[o + 1] = Y + GOY; f[o + 2] = elev(X, Y) + 0.04; u[o + 3] = c; f[o + 4] = x + GOX; f[o + 5] = y + GOY; f[o + 6] = 399; GLC.nG++; };
  for (let i = 0; i < 10; i++) { const a0 = i / 10 * 6.2832, a1 = (i + 1) / 10 * 6.2832; put(x, y, mid); put(x + Math.cos(a0) * r, y + Math.sin(a0) * r, rim); put(x + Math.cos(a1) * r, y + Math.sin(a1) * r, rim); }
}
