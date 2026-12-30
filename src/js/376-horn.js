/* ---------- the horn and the headlight flash ---------- */
// The horn (its key, HORN on a touch screen, L3 on a controller) sounds for as long as it is held, in every kind of drive.
// What it sounds like goes by the vehicle (hornOf): a small car's pair of notes, a big American car's lower pair, a truck's,
// a motorcycle's single one, the Peterbilt's air horns, a rubber bulb on the buggy (and on a race bike, which has no
// battery), and the horse answers for himself. Online the other players hear it from where your car is (381), and see
// your headlights flash (its key, or the headlights key held).
const HORN_KINDS = {   // f: the notes (Hz). top: where the sound rolls off. form: the horn's own resonances [Hz, dB, Q]. vol: loudness
  small: {f: [421, 503], top: 3600, form: [[980, 6, 1], [2150, 5, 1.4]], vol: 1},
  euro: {f: [402, 508], top: 3700, form: [[900, 6, 1], [2050, 5, 1.3]], vol: 1},
  big: {f: [349, 440], top: 3400, form: [[780, 7, 1], [1800, 5, 1.2]], vol: 1},
  truck: {f: [311, 392], top: 3200, form: [[700, 7, 1], [1650, 5, 1.2]], vol: 1.05},
  bike: {f: [438], top: 3500, form: [[1050, 6, 1], [2300, 4, 1.4]], vol: 1.3},
  air: {f: [148, 185, 223], top: 2500, form: [[430, 7, 0.9], [1150, 6, 1]], vol: 1.5, slow: 0.09}
};
function hornOf(body) {
  const C = CARS[body] || {}, sh = C.shape || {};
  if (C.horse) return C.ix && C.ix.horse && !C.ix.buggy && !C.horse.biped ? 'neigh' : 'bulb';
  if (C.noLights) return 'bulb';
  if (C.semi) return 'air';
  if (sh.trike || sh.bike) return 'bike';
  if ((C.mass || 1400) > 2300 || C.diesel) return 'truck';
  const land = nationOf(MAKE_OF(ROSTER.find(r => r.body === (C.topOf || body)) || {name: 'Bill'}));
  if (land === 'usa' || (C.mass || 1400) > 1750) return 'big';
  return land === 'japan' || (C.mass || 1400) < 1000 ? 'small' : 'euro';
}
// Two cars of a kind are never quite the same pitch
const hornTune = body => { let n = 7; for (const ch of String(body)) n = (n * 31 + ch.charCodeAt(0)) % 997; return 0.975 + n / 997 * 0.05; };
// One horn sounding, into out. Returns {end(t): let go, src: true once it has died away by itself}
const HORN_WAVE = new WeakMap();
function hornWave(c) {   // a diaphragm slapping its stop: every harmonic, falling away slowly, none of them lined up into a click
  if (HORN_WAVE.has(c)) return HORN_WAVE.get(c);
  const N = 26, re = new Float32Array(N), im = new Float32Array(N);
  for (let n = 1; n < N; n++) { const a = Math.pow(n, -0.85), ph = n * n * 0.71; re[n] = a * Math.cos(ph); im[n] = a * Math.sin(ph); }
  const w = c.createPeriodicWave(re, im); HORN_WAVE.set(c, w); return w;
}
function hornVoice(c, out, body, t0 = c.currentTime) {
  const kind = hornOf(body), tune = hornTune(body);
  if (kind === 'neigh') { SFX_OUT = out; try { sfx('neigh'); } finally { SFX_OUT = null; } return {kind, end() {}, until: t0 + 1.4}; }
  const g = c.createGain(); g.gain.setValueAtTime(0, t0);
  if (kind === 'bulb') {   // a rubber bulb and a brass reed: "a-hoonk", the pitch sagging as the air runs out
    const len = 0.42, o = c.createOscillator(), o2 = c.createOscillator(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), lp = c.createBiquadFilter(), m = c.createGain();
    o.setPeriodicWave(hornWave(c)); o2.setPeriodicWave(hornWave(c)); m.gain.value = 0.45;
    for (const [q, k] of [[o, 1], [o2, 1.006]]) {
      q.frequency.setValueAtTime(205 * tune * k, t0); q.frequency.linearRampToValueAtTime(262 * tune * k, t0 + 0.07); q.frequency.linearRampToValueAtTime(248 * tune * k, t0 + 0.26); q.frequency.linearRampToValueAtTime(196 * tune * k, t0 + len);
      q.start(t0); q.stop(t0 + len + 0.12);
    }
    f1.type = f2.type = 'peaking'; f1.frequency.value = 520; f1.Q.value = 1.4; f1.gain.value = 10; f2.frequency.value = 1250; f2.Q.value = 1.6; f2.gain.value = 7; lp.type = 'lowpass'; lp.frequency.value = 2600;
    o.connect(f1); o2.connect(m); m.connect(f1); f1.connect(f2); f2.connect(lp); lp.connect(g); g.connect(out);
    g.gain.linearRampToValueAtTime(0.15, t0 + 0.05); g.gain.setValueAtTime(0.15, t0 + 0.24); g.gain.linearRampToValueAtTime(0.0001, t0 + len + 0.08);
    return {kind, end() {}, until: t0 + len + 0.12};
  }
  const K = HORN_KINDS[kind], rise = K.slow || 0.022, lp = c.createBiquadFilter(), hp = c.createBiquadFilter(), os = [];
  lp.type = 'lowpass'; lp.frequency.value = K.top; lp.Q.value = 0.5; hp.type = 'highpass'; hp.frequency.value = K.f[0] * 0.6;
  let at = lp;
  for (const [f, db, q] of K.form) { const p = c.createBiquadFilter(); p.type = 'peaking'; p.frequency.value = f; p.Q.value = q; p.gain.value = db; p.connect(at); at = p; }
  lp.connect(hp); hp.connect(g); g.connect(out);
  // Its own echo off the ground and whatever stands near: without it the note sits inside your head
  const e = c.createGain(), el = c.createBiquadFilter(); e.gain.value = 0.22; el.type = 'lowpass'; el.frequency.value = 1500; hp.connect(el); el.connect(e);
  for (const s of [0.019, 0.043]) { const d = c.createDelay(0.1); d.delayTime.value = s; e.connect(d); d.connect(g); }
  K.f.forEach((f, i) => {
    for (const k of kind === 'air' ? [1, 1.0035] : [1]) {
      const o = c.createOscillator(), a = c.createGain(), hz = f * tune * k; o.setPeriodicWave(hornWave(c)); a.gain.value = (i ? 0.85 : 1) / (kind === 'air' ? 1.6 : 1);
      o.frequency.setValueAtTime(hz * 0.955, t0); o.frequency.setTargetAtTime(hz, t0, rise * 0.6);   // (the note settles as it starts)
      o.connect(a); a.connect(at); o.start(t0 + (kind === 'air' ? i * 0.025 : i * 0.004)); os.push([o, hz]);
    }
  });
  const v = 0.13 * K.vol;   // (measured against the engines: as loud, by ear weighting, as a car revving at 3500)
  g.gain.setTargetAtTime(v, t0, rise * 0.5);
  const V = {kind, until: Infinity, end(t = c.currentTime) {
    if (V.until < Infinity) return;
    t = Math.max(t, t0 + 0.11);   // (the shortest tap is still a horn)
    V.until = t + 0.3; g.gain.setTargetAtTime(0, t, kind === 'air' ? 0.06 : 0.028);
    for (const [o, hz] of os) { o.frequency.setTargetAtTime(hz * 0.97, t, 0.05); o.stop(t + 0.3); }
  }};
  return V;
}

// ---- Your horn, and everyone else's
const HORN = {on: false, me: null, list: {}};   // list: the other players' voices, by player id
const hornAllowed = () => !SHOWCASE && !S.finished && !PAUSED && !GW.on && !STUDIO && !WK.on && $('garage').hidden && $('career').hidden && $('title').hidden && $('lessons').hidden;
function hornKey(down) {
  if (down === HORN.on || (down && !hornAllowed())) return;
  HORN.on = down;
  if (down) {
    HORN.t0 = netNow();
    if (AU) { if (HORN.me && HORN.me.V.until === Infinity) HORN.me.V.end(); const N = hornOut(); HORN.me = {N, V: hornVoice(AU.c, N.g, CFG.body)}; hornPlace(N, 0, 0, true); }
  } else if (HORN.me) HORN.me.V.end();
  if (down) streetCall();   // (a street racer beside you: 409-street.js)
  if (typeof ogSignal === 'function') ogSignal(down ? 'horn' : 'hush');
}
// Its place in the world: level, muffling with distance, and which side it comes from
function hornOut() {
  const c = AU.c, g = c.createGain(), f = c.createBiquadFilter(), p = c.createStereoPanner ? c.createStereoPanner() : null;
  f.type = 'lowpass'; f.frequency.value = 9000; g.gain.value = 0; g.connect(f); if (p) { f.connect(p); p.connect(AU.master); } else f.connect(AU.master);
  return {g, f, p};
}
function hornPlace(N, x, y, own) {
  const t = AU.c.currentTime, inside = VIEW === 'cockpit' ? 0.72 : 1;
  if (own) { N.g.gain.setValueAtTime(inside, t); N.f.frequency.setValueAtTime(VIEW === 'cockpit' ? 2900 : 9000, t); return; }
  const dx = x - CAMX, dy = y - CAMY, d = Math.hypot(dx, dy), side = (-Math.sin(S.h) * dx + Math.cos(S.h) * dy) / Math.max(d, 1);
  N.g.gain.setTargetAtTime(d > 420 ? 0 : clamp(12 / Math.max(d, 9), 0.03, 1) * inside * Math.min(rvVol(), 1.5), t, 0.04);   // (Settings, Other cars: 072)
  N.f.frequency.setTargetAtTime(clamp(8000 - d * 28, 900, 8000) * (VIEW === 'cockpit' ? 0.55 : 1), t, 0.05);
  if (N.p) N.p.pan.setTargetAtTime(clamp(side, -1, 1) * 0.6 * clamp(d / 12, 0, 1), t, 0.05);
}
// Another player's horn (from 381, already checked): on or off
function hornOther(id, on, body) {
  const H = HORN.list[id];
  if (!on) { if (H) H.V.end(); return; }
  if (!AU || PAUSED || GW.on || STUDIO || !$('garage').hidden) return;
  if (H && H.V.until === Infinity) H.V.end();
  const N = hornOut(); HORN.list[id] = {N, V: hornVoice(AU.c, N.g, body), t0: netNow(), fresh: true};
}
// Every frame, from updateAudio: horns follow the cars they are on, and none can stick on
function hornSound() {
  const t = AU.c.currentTime, now = netNow();
  if (HORN.on && (!hornAllowed() || now - HORN.t0 > 8)) hornKey(false);
  for (const id in HORN.list) {
    const H = HORN.list[id], P = NET && NET.peers && NET.peers[id], q = P && P.map === MAP_KIND ? netPoseAt(P) : null;
    if ((!q || now - H.t0 > 8.5) && H.V.until === Infinity) H.V.end();
    if (q) { if (H.fresh) { H.fresh = false; H.N.g.gain.setValueAtTime(0, t); } hornPlace(H.N, q.x, q.y, false); }
    if (t > H.V.until + 0.2) { H.N.f.disconnect(); delete HORN.list[id]; }
  }
}

// ---- Flashing the headlights: two quick flashes. t0 is when they began (0: not flashing)
const FLASH = {t0: 0, hold: 0, len: 0.62};
const flashAt = t0 => { const t = netNow() - t0; return t0 && t < FLASH.len ? (t < 0.2 || t > 0.34 && t < 0.56 ? 1 : 0) : null; };   // 1 lit, 0 between flashes, null not flashing
function flashKey() {
  if (!hornAllowed() || flashAt(FLASH.t0) !== null || netNow() < FLASH.t0) return;
  if (noLamps(CFG.body) || CFG.horse) { log(CFG.horse ? 'Nothing to flash on a horse.' : 'No lights on a race bike.'); return; }
  const up = CFG.body === 'celica' && !S.lightsOn;   // (the Celica's have to come up first)
  if (up) { S.popOn = true; sfx('popup'); const s = S; setTimeout(() => { if (S === s) S.popOn = S.lightsOn; }, (POPUP_TIME + FLASH.len) * 1000); }
  else sfx('switch');
  FLASH.t0 = netNow() + (up ? POPUP_TIME : 0);
  streetCall();
  if (typeof ogSignal === 'function') ogSignal('flash');
}
const flashOwn = () => netNow() < FLASH.t0 ? null : flashAt(FLASH.t0);
// The headlights key held down flashes them instead of switching them (so a controller's button does both)
function lightsHold(down) {
  clearTimeout(FLASH.hold); FLASH.hold = 0;
  if (!down || CFG.horse || noLamps(CFG.body)) return;
  FLASH.hold = setTimeout(() => { if (KEYS.KeyL && hornAllowed()) { S.lightsOn = !S.lightsOn; S.popOn = S.lightsOn; if ($('log').firstChild) $('log').firstChild.remove(); flashKey(); } }, 380);
}
