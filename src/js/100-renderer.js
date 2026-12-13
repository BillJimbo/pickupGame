/* ---------- driver's-eye renderer ---------- */
// Camera sits in the cab at the truck's position and heading. Projection is a plain pinhole model.
let VW = innerWidth, VH = innerHeight, DPR = Math.min(window.devicePixelRatio || 1, 2);
let F = 0, HOR = 0;
// Camera: 'cockpit' sits in the cab, 'chase' sits 9 m behind the truck and 3.2 m up, 'cinema' stands trackside ahead of it and cuts to a new spot after each pass. V cycles them.
let VIEW = 'cockpit';
let CAMX = 0, CAMY = 0, CAMZ = 0, CAMYAW = 0;
let camS = null;   // smoothed chase camera: position and heading follow the truck with a short lag
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
// Title music: a synthesized 2000s-style rock loop, chugging power chords over a driving kick and snare
let MUS = null, MUS_TIMER = null, MUS_BUS = null;
function musChug(t, f, g) {
  const o = MUS.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
  const e = MUS.createGain();
  e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + 0.006); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
  o.connect(e); e.connect(MUS_BUS.gtr); o.start(t); o.stop(t + 0.12);
}
function musKick(t) {
  const o = MUS.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  const e = MUS.createGain(); e.gain.setValueAtTime(0.9, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(e); e.connect(MUS_BUS.m); o.start(t); o.stop(t + 0.32);
}
function musNoise(t, dur, type, freq, q, g) {
  const s = MUS.createBufferSource(); s.buffer = MUS_BUS.nb;
  const flt = MUS.createBiquadFilter(); flt.type = type; flt.frequency.value = freq; flt.Q.value = q;
  const e = MUS.createGain(); e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(flt); flt.connect(e); e.connect(MUS_BUS.m); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
// Lead riff: one melody line per chord, sixteenth-note steps within each bar
const MUS_LEAD = [
  [[329.6, 0], [392, 4], [440, 6], [493.9, 8], [440, 12]],   // over E
  [[293.7, 0], [370, 4], [440, 6], [587.3, 8], [554.4, 12]], // over D
  [[261.6, 0], [329.6, 4], [392, 6], [523.3, 8], [493.9, 12]], // over C
  [[392, 0], [493.9, 4], [587.3, 6], [392, 8], [587.3, 12]]  // over G
];
function musLead(t, f, dur) {
  const e = MUS.createGain();
  e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.13, t + 0.01); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  for (const d of [1, 1.004]) {
    const o = MUS.createOscillator(); o.type = 'square'; o.frequency.value = f * d;
    o.connect(e); o.start(t); o.stop(t + dur + 0.02);
  }
  e.connect(MUS_BUS.gtr);
}
function musBass(t, f) {
  const o = MUS.createOscillator(); o.type = 'sine'; o.frequency.value = f;
  const e = MUS.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.3, t + 0.01); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  o.connect(e); e.connect(MUS_BUS.m); o.start(t); o.stop(t + 0.24);
}
function musPad(t, f, dur) {
  const o = MUS.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
  const lp = MUS.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
  const e = MUS.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.035, t + 0.4); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(lp); lp.connect(e); e.connect(MUS_BUS.m); o.start(t); o.stop(t + dur + 0.05);
}
function musStep(s, t) {
  const roots = [82.41, 73.42, 65.41, 98.0];   // E, D, C, G: the riff's chords
  const b = Math.floor(s / 16) % 4, root = roots[b];
  const k = s % 16;
  // The beat
  if (k % 2 === 0) musChug(t, root, k % 8 === 0 ? 0.5 : 0.35);
  if (k % 8 === 0) musChug(t, root * 1.5, 0.2);
  if (k === 0 || k === 8 || k === 10) musKick(t);
  if (k === 4 || k === 12) musNoise(t, 0.16, 'bandpass', 1900, 0.9, 0.45);
  if (k % 2 === 0) musNoise(t, 0.04, 'highpass', 7000, 0.7, 0.12);
  // Layers on top
  for (const [f, kk] of MUS_LEAD[b]) if (kk === k) musLead(t, f, 0.3);
  if (k % 8 === 0 || k % 8 === 6) musBass(t, root);
  if (k % 4 === 2) musChug(t, root * 2, 0.12);               // second guitar, an octave up
  if (k === 0) musPad(t, root * 2, 1.7);
  if (s % 64 === 0) musNoise(t, 1.5, 'highpass', 5000, 0.5, 0.25);   // crash at the top of each four-bar cycle
}
// Menu music: a laid-back lounge groove in the spirit of Gran Turismo's menus, 96 bpm with a light swing. A Rhodes-style
// electric piano comps jazzy chords (Fmaj9, Em7, Dm9, G13, then Am9, Dm9, Bbmaj7, C9 sus) through a soft echo, a round
// bass walks under it, brushed drums keep time, and a mellow lead plays a short phrase over the second half.
const MENU_CHORDS = [
  [87.31, [174.6, 220, 261.6, 329.6, 392]], [82.41, [164.8, 196, 246.9, 293.7]], [73.42, [174.6, 220, 261.6, 329.6]], [98.0, [174.6, 246.9, 329.6, 349.2]],
  [110.0, [196, 261.6, 329.6, 493.9]], [73.42, [174.6, 220, 261.6, 329.6]], [116.5, [174.6, 233.1, 293.7, 440]], [65.41, [174.6, 233.1, 293.7, 349.2]]];
// The lead's phrase over bars 5-8: [bar, sixteenth, frequency, length in sixteenths]
const MENU_LEAD = [[4, 0, 659.3, 3], [4, 4, 587.3, 2], [4, 6, 523.3, 4], [4, 12, 493.9, 4], [5, 2, 440, 2], [5, 4, 523.3, 6], [5, 12, 587.3, 4],
  [6, 0, 587.3, 3], [6, 4, 523.3, 2], [6, 6, 440, 6], [6, 14, 392, 2], [7, 0, 440, 8], [7, 10, 392, 2], [7, 12, 349.2, 4]];
// Electric piano: a sine with a quick FM bite that fades, so each chord has the Rhodes bark and then rings
function menuEP(t, f, g, dur) {
  const o = MUS.createOscillator(), mo = MUS.createOscillator(), mg = MUS.createGain(), e = MUS.createGain();
  o.type = 'sine'; o.frequency.value = f; mo.type = 'sine'; mo.frequency.value = f;
  mg.gain.setValueAtTime(f * 1.4, t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.35);
  mo.connect(mg); mg.connect(o.frequency);
  e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + 0.008); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(e); e.connect(MUS_BUS.ep); o.start(t); mo.start(t); o.stop(t + dur + 0.05); mo.stop(t + dur + 0.05);
}
function menuBass(t, f, dur) {
  const o = MUS.createOscillator(), o2 = MUS.createOscillator(), lp = MUS.createBiquadFilter(), e = MUS.createGain();
  o.type = 'sine'; o.frequency.value = f; o2.type = 'triangle'; o2.frequency.value = f * 2;
  lp.type = 'lowpass'; lp.frequency.value = 700;
  e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.32, t + 0.012); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const g2 = MUS.createGain(); g2.gain.value = 0.18;
  o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(e); e.connect(MUS_BUS.m);
  o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
}
function menuLead(t, f, dur) {
  const o = MUS.createOscillator(), vib = MUS.createOscillator(), vg = MUS.createGain(), lp = MUS.createBiquadFilter(), e = MUS.createGain();
  o.type = 'triangle'; o.frequency.value = f; vib.frequency.value = 5.2; vg.gain.value = f * 0.006;
  vib.connect(vg); vg.connect(o.frequency); lp.type = 'lowpass'; lp.frequency.value = 2400;
  e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.09, t + 0.05); e.gain.setValueAtTime(0.09, t + dur * 0.7); e.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.15);
  o.connect(lp); lp.connect(e); e.connect(MUS_BUS.ep); o.start(t); vib.start(t); o.stop(t + dur + 0.2); vib.stop(t + dur + 0.2);
}
function menuKick(t, g) {
  const o = MUS.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
  const e = MUS.createGain(); e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
  o.connect(e); e.connect(MUS_BUS.m); o.start(t); o.stop(t + 0.3);
}
function menuStep(s, t) {
  const k = s % 16, bar = Math.floor(s / 16) % 8, [root, chord] = MENU_CHORDS[bar], next = MENU_CHORDS[(bar + 1) % 8][0];
  const beat = 60 / 96, sw = k % 4 === 2 ? beat * 0.08 : 0, T = t + sw;   // swing: the off-beat eighths land late
  // Piano: a chord on the one, a push on the and of two, a softer stab on the and of three in every other bar
  if (k === 0) chord.forEach((f, i) => menuEP(T + i * 0.012, f, 0.07, 1.6));
  if (k === 6) chord.forEach((f, i) => menuEP(T + i * 0.01, f, 0.055, 1.0));
  if (k === 10 && bar % 2) chord.slice(1).forEach(f => menuEP(T, f * 2, 0.025, 0.5));
  // Bass: root, fifth, octave, then a step leading into the next bar's root
  if (k === 0) menuBass(T, root, 0.5);
  if (k === 6) menuBass(T, root * 1.5, 0.3);
  if (k === 8) menuBass(T, root * 2, 0.35);
  if (k === 14) menuBass(T, next * (next > root ? 0.944 : 1.059), 0.18);
  // Brushed drums: soft kick on one and the and of two, a rim and brush on two and four, swung hats
  if (k === 0) menuKick(T, 0.55); if (k === 6 && bar % 4 === 3) menuKick(T, 0.35); if (k === 8) menuKick(T, 0.4);
  if (k === 4 || k === 12) { musNoise(T, 0.05, 'bandpass', 2600, 2, 0.16); musNoise(T, 0.22, 'bandpass', 4200, 0.6, 0.06); }
  if (k % 2 === 0) musNoise(T, k % 4 === 2 ? 0.05 : 0.03, 'highpass', 8000, 0.7, k % 4 === 2 ? 0.06 : 0.04);
  if (k === 14 && bar % 2) musNoise(T, 0.25, 'highpass', 6500, 0.7, 0.05);
  if (s % 128 === 0) musNoise(t, 2.2, 'highpass', 5500, 0.5, 0.08);   // a soft cymbal swell at the top of the loop
  // The lead, over the second half of the loop
  for (const [b, kk, f, len] of MENU_LEAD) if (b === bar && kk === k) menuLead(T, f, len * beat / 4);
}
// The music player: one track at a time ('title', 'menu', or null for silence while driving), switched by setMusic.
// The same track keeps playing (without restarting) as you move between its screens.
// gain: each track's level, measured offline so the gentler menu groove sits just under the title rock (RMS 0.019 vs 0.027)
const MUS_TRACKS = {title: {bpm: 140, gain: 1, step: (s, t) => musStep(s, t)}, menu: {bpm: 96, gain: 1.6, step: (s, t) => menuStep(s, t)}};
let MUS_KIND = null;
function setMusic(kind) {
  if (kind && !SETTINGS.music) kind = null;
  if (kind === MUS_KIND && (MUS_TIMER || !kind)) return;
  if (MUS_TIMER) { clearInterval(MUS_TIMER); MUS_TIMER = null; }
  MUS_KIND = kind;
  if (!kind) return;
  try {
    musInit();
    if (MUS.state === 'suspended') MUS.resume();
    const tr = MUS_TRACKS[kind], stepSec = 60 / tr.bpm / 4;   // sixteenth notes
    MUS_BUS.m.gain.setTargetAtTime(0.22 * SETTINGS.volume / 100 * tr.gain, MUS.currentTime, 0.05);
    let step = 0, next = MUS.currentTime + 0.1;
    MUS_TIMER = setInterval(() => {
      while (next < MUS.currentTime + 0.12) { tr.step(step, next); step++; next += stepSec; }
    }, 25);
  } catch (e) { MUS_KIND = null; /* no audio: the menus still work */ }
}
// Which music belongs on the screen showing now
const musicHere = () => !$('title').hidden ? 'title' : (!$('garage').hidden || !$('lessons').hidden || !$('career').hidden) ? 'menu' : null;
function musInit() {
  if (MUS) return;
  {
    {
      MUS = new (window.AudioContext || window.webkitAudioContext)();
      const m = MUS.createGain(); m.gain.value = 0.22 * SETTINGS.volume / 100; m.connect(MUS.destination);
      const dist = MUS.createWaveShaper(), curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) curve[i] = Math.tanh(3.5 * (i / 127.5 - 1));
      dist.curve = curve; dist.oversample = '2x';
      const lp = MUS.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500;
      const gtr = MUS.createGain(); gtr.gain.value = 0.5;
      gtr.connect(dist); dist.connect(lp); lp.connect(m);
      const nb = MUS.createBuffer(1, MUS.sampleRate, MUS.sampleRate), nd = nb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      // The menu track's piano and lead: clean, with a soft echo
      const ep = MUS.createGain(); ep.gain.value = 1; ep.connect(m);
      const dl = MUS.createDelay(1), fb = MUS.createGain(), dlp = MUS.createBiquadFilter(), wet = MUS.createGain();
      dl.delayTime.value = 0.47; fb.gain.value = 0.28; dlp.type = 'lowpass'; dlp.frequency.value = 2200; wet.gain.value = 0.3;
      ep.connect(dl); dl.connect(dlp); dlp.connect(fb); fb.connect(dl); dlp.connect(wet); wet.connect(m);
      MUS_BUS = {m, gtr, nb, ep};
    }
  }
}
const startTitleMusic = () => setMusic('title');
const stopTitleMusic = () => setMusic(null);
// Browsers only allow sound after a press: the first press on the title or a menu starts its music
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if (!MUS_TIMER && musicHere()) setMusic(musicHere()); }));

// Title screen: the real 3D renderer shows the pickup and the Celica side by side on the track
let SHOWCASE = false;
// The two cars drive round the circuit together, side by side, with the Celica a few meters behind.
// SHOW.u is how far along the circuit they are; the camera rides alongside, just ahead of them.
const SHOW = {u: 0};
const SHOW_SPEED = 15;   // m/s, about 34 mph
const SHOW_POSE = () => {
  const L = ROUTE_LEN, at = u => pointAt(((u % L) + L) % L);
  // Place a car on the circuit at arc length u, offset sideways by off, facing along the road
  const car = (u, off) => {
    const a = at(u - 6), b = at(u + 6), m = at(u);
    const h = Math.atan2(b.y - a.y, b.x - a.x), rx = -Math.sin(h), ry = Math.cos(h);
    return {x: m.x + rx * off, y: m.y + ry * off, h, mx: m.x, my: m.y, fx: Math.cos(h), fy: Math.sin(h), rx, ry};
  };
  const pk = car(SHOW.u, -2.4), ce = car(SHOW.u - 3, 2.4);   // the Celica runs just behind, on the camera side
  return {
    pickup: {x: pk.x, y: pk.y, h: pk.h},
    celica: {x: ce.x, y: ce.y, h: ce.h},
    mid: {x: pk.mx, y: pk.my, h: pk.h},
    cam: {x: pk.mx + pk.fx * 11 + pk.rx * 8, y: pk.my + pk.fy * 11 + pk.ry * 8}
  };
};
function showcaseCam(dt = 0) {
  SHOW.u = (SHOW.u + dt * SHOW_SPEED) % ROUTE_LEN;
  const P = SHOW_POSE(), c = P.cam, m = P.mid;
  CAMX = c.x; CAMY = c.y; CAMYAW = Math.atan2(m.y - c.y, m.x - c.x); CAMZ = elev(c.x, c.y) + 3.2;
  HOR = VH * 0.22 + Math.atan(gradeAhead(m.x, m.y, m.h)) * F;   // frames the cars above the title panel
}
// Draw a model at a set position without moving the real truck
function drawPosed(fn, x, y, h) { const sx = S.x, sy = S.y, sh = S.h; S.x = x; S.y = y; S.h = h; fn(); S.x = sx; S.y = sy; S.h = sh; }
// Is this a place a trackside camera may stand: off the road and not inside a building, house or tree?
function camSpotFree(x, y, refZ) {
  if (isNightMap()) {
    // Midnight City and the freeway: the road is walled in (and raised on the highway), so the camera stands inside the walls
    // on the road's own level, never down below a raised road or out behind a barrier
    if (nightClear(x, y) > -1.2 || Math.abs(elev(x, y) - refZ) > 1.5) return false;
  } else if (distToRoad(x, y) <= CFG.RW + 1) return false;
  if (MAP_KIND === 'city') {
    for (const b of CITY.buildings) if (Math.abs(x - b.x) < b.w / 2 + 2 && Math.abs(y - b.y) < b.d / 2 + 2) return false;
    if (Math.hypot(x - CITY.shop.x, y - CITY.shop.y) < 24) return false;
  } else if (MAP_KIND === 'suburb') {
    for (const h of SUBURB.houses) if (Math.hypot(x - h.x, y - h.y) < 11) return false;
    if (Math.hypot(x - SUBURB.shop.x, y - SUBURB.shop.y) < 22) return false;
  } else if (MAP_KIND === 'willow') {
    for (const h of willowData().houses) if (Math.hypot(x - h.x, y - h.y) < h.rad + 2) return false;
  } else if (isNightMap() && NIGHT) {
    for (const b of NIGHT.buildings) {   // each block is a box: w along its heading, d across it
      const dx = x - b.x, dy = y - b.y;
      if (Math.abs(dx * b.hx + dy * b.hy) < b.w / 2 + 2 && Math.abs(-dx * b.hy + dy * b.hx) < b.d / 2 + 2) return false;
    }
  }
  if (S.city) for (const t of S.city) if (t.cx !== undefined && Math.hypot(x - t.cx, y - t.cy) < 3) return false;   // (trees)
  return true;
}
// Where the bumper camera sits on a car: just ahead of the front of its model, at about the height of the top of its
// bumper and nose (from the parts within 25 cm of the front and below 1.2 m), so a low coupe looks out from near the road
// and a truck from higher up. Worked out once per car.
const BUMPER_CACHE = {};
function bumperSpot(body) {
  if (BUMPER_CACHE[body]) return BUMPER_CACHE[body];
  const C = CARS[body] || {}, sh = C.shape || C.sideShape, ps = sh && sh.parts ? sh.parts.filter(p => p[5] < 1.2) : [];
  let out = {u: 2.1, z: 0.55};
  if (ps.length) {
    const uF = Math.max(...ps.map(p => p[2])), front = ps.filter(p => p[2] > uF - 0.25);
    const lo = Math.min(...front.map(p => p[5])), hi = Math.max(...front.map(p => p[6]));
    out = {u: uF + 0.05, z: clamp(lo + (hi - lo) * 0.7, 0.35, 1.4)};
  }
  return (BUMPER_CACHE[body] = out);
}
const CAM_TILT = 1.4;   // how much more the view pitches than the slope itself: a hill is felt, not just seen
function setCam(dt = 0) {
  F = VH * 0.9;
  if (SHOWCASE) { showcaseCam(dt); return; }
  // The view tilts with the slope (CAM_TILT times it, and the chase camera sinks on a climb and rises on a drop): the grade over the length of the car, eased and limited, so the whole
  // picture does not leap up and down at every ledge and bump. (Tilting is only a shift of the picture, which starts to
  // look warped at big angles.) The cockpit follows sooner than the chase camera.
  const cg = Math.cos(S.h), sg = Math.sin(S.h), gRaw = (elev(S.x + cg * 4, S.y + sg * 4) - elev(S.x - cg * 4, S.y - sg * 4)) / 8;
  const gAim = VIEW !== 'chase' && S.sb ? clamp(S.sb.gu, -0.4, 0.4) : clamp(gRaw, -0.3, 0.3), kg = dt > 0 ? 1 - Math.exp(-dt / (VIEW === 'chase' ? 0.32 : 0.2)) : 1;
  S.camG = S.camG === undefined ? gAim : S.camG + (gAim - S.camG) * kg;
  const g = S.camG;
  if (VIEW === 'cinema') {
    // Trackside camera: stands still ahead of the car on the side of the road, turns to follow it past, and when the car
    // has gone by cuts to a new spot further along its path. Zooms in the farther away the car is.
    if (!camS || !camS.cin) camS = {cin: true, x: S.x, y: S.y, z: 0, yaw: S.h, t: 0, fresh: true, tz: 0};
    const cs = camS, ch = Math.cos(S.h), sh = Math.sin(S.h), mv = S.v >= -0.5 ? 1 : -1;
    const ahead = ((cs.x - S.x) * ch + (cs.y - S.y) * sh) * mv, far = Math.hypot(cs.x - S.x, cs.y - S.y);
    cs.t += dt;
    if (cs.fresh || (ahead < -(cs.stay || 14) && cs.t > 1) || far > 150 || (Math.abs(S.v) < 2 && cs.t > 8)) {
      cs.fresh = false; cs.t = 0;
      cs.close = Math.random() < 0.4; cs.stay = cs.close ? 30 + Math.random() * 30 : 55 + Math.random() * 45;   // how far past the camera the car gets before the cut: it is followed away   // an aggressive shot: low, wide and right at the curb, so the car whips past
      const sp = Math.max(Math.abs(S.v), 3), D = cs.close ? clamp(sp * (1.2 + Math.random() * 0.9), 16, 60) : clamp(sp * (2.4 + Math.random() * 1.4), 28, 110);
      // Where the car will be in a few seconds: follow its heading and yaw rate along an arc (not past a turn and a half)
      const turn = clamp((S.r || 0) * (mv < 0 ? -1 : 1), -0.6, 0.6) / sp, n = 14, sd0 = Math.random() < 0.5 ? 1 : -1;
      let cx = S.x, cy = S.y, found = false;
      // Nothing free that far on (a walled road bends away, a turn ends the road): try again nearer the car
      for (const sc of [1, 0.6, 0.35, 0.15]) {
        if (found) break;
        let px = S.x, py = S.y, hh = S.h + (mv < 0 ? Math.PI : 0);
        for (let i = 0; i < n; i++) { hh += clamp(turn * D * sc / n, -0.11, 0.11); px += Math.cos(hh) * D * sc / n; py += Math.sin(hh) * D * sc / n; }
        for (let i = 0; i < 20 && !found; i++) {   // beside its path, beyond the road's edge, a little nearer or farther along; in a town the sidewalk's curb is tried last, since the buildings begin just past it
          const curb = cs.close ? i < 12 : i >= 12, lat = isNightMap() ? (i < 16 ? 3.6 + Math.random() * (i < 10 ? 3 : 5.5) : 1.6 + Math.random() * 1.8) : curb ? CFG.RW + (cs.close ? 0.9 + Math.random() * 1.6 : 1.6 + Math.random() * 1.2) : 7 + (i >> 1) * 3 + Math.random() * 4, side = (i & 1 ? -1 : 1) * sd0, al = (Math.random() - 0.5) * (curb ? (cs.close ? 12 : 30) : 16) * sc;
          cx = px - Math.sin(hh) * side * lat + Math.cos(hh) * al; cy = py + Math.cos(hh) * side * lat + Math.sin(hh) * al;
          found = camSpotFree(cx, cy, elev(px, py));
        }
      }
      cs.x = cx; cs.y = cy; cs.tz = cs.close ? 0.35 + Math.random() * 0.7 : 1.2 + Math.random() * 1.4; cs.z = elev(cx, cy) + cs.tz; cs.yaw = Math.atan2(S.y - cy, S.x - cx); cs.snap = true;
    }
    const tgx = S.x, tgy = S.y, want = Math.atan2(tgy - cs.y, tgx - cs.x), ky = cs.snap || dt <= 0 ? 1 : 1 - Math.exp(-dt / (cs.close ? 0.04 : 0.07));
    cs.snap = false; cs.yaw += wrapA(want - cs.yaw) * ky;
    const dist0 = Math.max(Math.hypot(tgx - cs.x, tgy - cs.y), 4);
    cs.z = elev(cs.x, cs.y) + cs.tz;
    CAMX = cs.x; CAMY = cs.y; CAMYAW = cs.yaw; CAMZ = cs.z;
    F = VH * 0.9 * (cs.close ? clamp(dist0 / 24, 0.8, 1.2) : clamp(dist0 / 24, 1, 2.6));   // a longer lens for a car far away
    HOR = VH * 0.46 + Math.atan(((S.sb ? S.sb.oz : elev(S.x, S.y)) + 0.7 - cs.z) / dist0) * F;
  } else if (VIEW === 'chase') {
    if (!camS) camS = {x: S.x, y: S.y, yaw: S.h};
    const ky = dt > 0 ? 1 - Math.exp(-dt / 0.2) : 1;     // heading catches up over about 0.2 s
    // A semi with its trailer: the camera follows the rig as a whole, along the average of the tractor's and the trailer's
    // headings, from behind the hitch (so it stays behind the trailer through a turn), 6 m out to the driver's side and
    // high, looking at the tractor: a trailer is taller than the cab and hides it from straight behind
    const rig = CFG.semi && S.trailerKg && S.trlH !== undefined;
    camS.yaw += wrapA((rig ? S.trlH + wrapA(S.h - S.trlH) * 0.5 : S.h) - camS.yaw) * ky;
    const kp = dt > 0 ? 1 - Math.exp(-dt / 0.12) : 1;    // position trails over about 0.12 s
    // (a bobtail semi sits further back and higher than a car)
    // (it leans to the side the rig is turning toward, where the cab swings out from behind the trailer, and a little to
    // the driver's side going straight; + side is to the left)
    let side = 0;
    if (rig) { const want = 7 * clamp(1 - wrapA(S.h - S.trlH) / 0.25, -1, 1), kSide = dt > 0 ? 1 - Math.exp(-dt / 0.6) : 1; camS.side = camS.side === undefined ? want : camS.side + (want - camS.side) * kSide; side = camS.side; }
    const boomCam = CFG.horse && CFG.horse.biped, back = rig ? 24 : CFG.semi ? 13 : boomCam ? 5.5 : 9, up = rig ? 9 : CFG.semi ? 4.8 : boomCam ? 2 : 3.2;   // (Boom is small: closer and lower)
    const ax = rig ? trailerHitch().x : S.x, ay = rig ? trailerHitch().y : S.y;
    const tx = ax - Math.cos(camS.yaw) * back + Math.sin(camS.yaw) * side, ty = ay - Math.sin(camS.yaw) * back - Math.cos(camS.yaw) * side;
    camS.x += (tx - camS.x) * kp; camS.y += (ty - camS.y) * kp;
    const rough = onDirt() && !S.hz ? clamp(Math.abs(S.v) / 16, 0, 1.3) : 0;   // a little bounce over rough ground
    const kz = dt > 0 ? 1 - Math.exp(-dt / 0.14) : 1, gz = S.sb ? S.sb.oz : elev(S.x, S.y);   // (its height eases too, over a ledge, and rises with a jump)
    camS.z = camS.z === undefined ? gz : camS.z + (gz - camS.z) * kz;
    CAMX = camS.x; CAMY = camS.y; CAMYAW = rig ? Math.atan2(S.y - camS.y, S.x - camS.x) : camS.yaw; CAMZ = camS.z + up - g * 4 + rough * (0.03 * Math.sin(S.t * 2 * Math.PI * 5.3) + 0.02 * (Math.random() - 0.5));
    HOR = VH * (rig ? 0.3 : 0.36) + Math.atan(g * CAM_TILT) * F;   // (looking down over a semi's trailer to the cab)
  } else if (VIEW === 'bumper') {
    // The bumper camera (as in Gran Turismo): low on the nose, just ahead of the front bumper and fixed to the body, so it
    // dips under braking, squats and rolls with the car on its springs; the car itself is not drawn. A slightly wide lens.
    camS = null; F = VH * 0.8;
    const b = bumperSpot(CFG.body);
    RIDE = S.sb || null; DRAW_PLAYER = true; const R = rigidPlane(CFG.body); RIDE = null; DRAW_PLAYER = false;
    const p = rigidPt(R, b.u, 0, b.z + (CFG.rideDz || 0), S.pitch || 0);   // (rideDz: a cosmetic ride height, 405-cosmetics.js)
    CAMX = p[0]; CAMY = p[1]; CAMZ = p[2] + (S.sb ? 0 : S.hz || 0); CAMYAW = S.h;
    HOR = VH * 0.42 + Math.atan(g * CAM_TILT) * F + S.pitch * F + (S.wh > 0 ? Math.tan(Math.min(S.wh, 0.8)) * F : 0);
  } else {
    camS = null;
    if (has3dCab()) {
      // The 3D cab: the eye sits in the driver's seat (EYE, in the car's own frame) and moves with the body. Cornering
      // pushes the head sideways, braking tips it forward, a rough idle shakes it; the world and the cab share the eye,
      // so they shift against each other the way they do from a real seat. A slightly wider lens fits the cab in.
      F = VH * 0.72;
      const k = dt > 0 ? 1 - Math.exp(-dt / 0.25) : 1, latA = S.v * S.r;
      // Idle shake: a smooth engine (small fours and threes, modern V8s: lope under about 0.16) does not shake at all; a
      // lumpy one (an old cammy V8, an old carb engine) or a diesel rocks the cab on its mounts, and any engine shakes
      // once it is worn below 75% health. It is a slow, uneven rock (about 3 and 5 times a second), not the firing
      // rate: at 60 frames a second that only showed as a violent buzz.
      // (Big engines shake hardest: V8s and up fully, sixes half, fours and threes a quarter, singles and twins thump)
      const cyl = CFG.cyl || 4, cylMul = cyl >= 8 ? 1 : cyl >= 5 ? 0.5 : cyl >= 3 ? 0.25 : 0.8;
      const lumpy = clamp((idleLump() - 0.16) / 0.26, 0, 1) * cylMul, worn = clamp((75 - S.health) / 75, 0, 1);
      const amp = CFG.electric ? 0 : 0.0022 * lumpy + (CFG.diesel ? 0.0008 : 0) + 0.0025 * worn;
      const rock = 0.6 * Math.sin(S.t * 2 * Math.PI * 3.1) + 0.4 * Math.sin(S.t * 2 * Math.PI * 4.7 + 1);
      const shake = S.engineOn ? clamp((1100 - S.rpm) / 400, 0, 1) * amp * rock : 0;
      const on = SETTINGS.sway ? 1 : 0;
      SWAY.v += (on * clamp(-latA * 0.0045, -0.05, 0.05) - SWAY.v) * k;
      SWAY.u += (on * clamp(-S.ax * 0.006, -0.05, 0.06) - SWAY.u) * k;
      // Rough ground shakes the cab, more the faster you go (a mix of quick jolts and slower heaves)
      const rough = onDirt() && !S.hz ? clamp(Math.abs(S.v) / 16, 0, 1.3) : 0;
      const jolt = rough ? 0.008 * (Math.random() - 0.5) * rough + (S.bz || 0) : 0;   // fine buzz plus the bumps' spring
      SWAY.z = on * shake + jolt;
      SWAY.vb = on && rough ? (S.bl || 0) : 0;   // (kept apart from SWAY.v, which eases toward its own target)
      const e = eyePos(), c = Math.cos(S.h), sn = Math.sin(S.h);
      CAMX = S.x + c * e.u - sn * e.v; CAMY = S.y + sn * e.u + c * e.v; CAMYAW = S.h;
      CAMZ = (S.sb ? S.sb.oz : elev(S.x, S.y) + (S.hz || 0)) + e.z + (CFG.rideDz || 0);   // (the eye rides in the body, raised or lowered with it by a cosmetic ride height; the cab is drawn from the eye)
      HOR = VH * cabSpec(CFG.body).hor + Math.atan(g * CAM_TILT) * F + S.pitch * F;
      if (S.wh > 0) {   // a wheelie: the eye swings up and back about the rear wheels, and the view looks at the sky
        const W = S.wh, sh0 = CARS[CFG.body].shape || CARS[CFG.body].sideShape, du = e.u - axleSpan(sh0)[0], back = du * (1 - Math.cos(W)) + e.z * Math.sin(W);
        CAMX -= c * back; CAMY -= sn * back; CAMZ += du * Math.sin(W) + e.z * (Math.cos(W) - 1);
        HOR += Math.tan(Math.min(W, 0.8)) * F;
      }
      return;
    }
    // The driver sits 0.38 m left of the center line
    CAMX = S.x + Math.sin(S.h) * 0.38; CAMY = S.y - Math.cos(S.h) * 0.38; CAMYAW = S.h;
    CAMZ = (S.sb ? S.sb.oz : elev(S.x, S.y) + (S.hz || 0)) + (CFG.eyeH || CAM_H);
    HOR = VH * (CFG.eyeHor || 0.46) + Math.atan(g * CAM_TILT) * F + S.pitch * F + (S.wh > 0 ? Math.tan(Math.min(S.wh, 0.8)) * F : 0);
  }
}
// Graphics: Full or Low (SETTINGS.gfx; Settings and the title screen's Graphics button, setGraphics). Low draws at 80%
// of a screen point a canvas pixel (on a high-density screen under a sixth of the pixels), with no smoothed edges,
// fewer slices of scenery, a shorter view, simpler trees and crowds, fewer smooth bodies and closer parked cars, and
// less rain, snow and falling leaves. (It used to be the Low step of SETTINGS.terrain, now only the Classic ground's
// column width: a save from then carries over.)
if (SETTINGS.gfx !== 'full' && SETTINGS.gfx !== 'low') { SETTINGS.gfx = SETTINGS.terrain === 'low' ? 'low' : 'full'; if (SETTINGS.terrain === 'low') SETTINGS.terrain = 'normal'; }
const LOWG = () => SETTINGS.gfx === 'low';
const LOW_DPR = 0.8;
// The SNES pixel filter (Settings > Pixel filter): the whole game is drawn at the console's 224 lines (as wide as the
// window's shape needs), blown up with hard square pixels, and its colors cut to the console's 15 bits (32 levels a
// channel) with a little ordered dithering, so gradients band and shimmer like a 16-bit game
const PIXEL = () => SETTINGS.pixel === 'snes';
const SNES_LINES = 224;
function resize() {
  VW = innerWidth; VH = innerHeight; DPR = PIXEL() ? SNES_LINES / VH : LOWG() ? LOW_DPR : Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR);
  document.body.classList.toggle('snes', PIXEL());
  setCam();
}
// The color pass: the finished frame goes to a little WebGL canvas as a texture (graphics chip to graphics chip, no
// read-back), each pixel is rounded to 15-bit color through a 4 x 4 ordered dither, and the result is copied back
const PIX = {gl: null, fail: false};
function pixelPass() {
  if (PIX.fail) return;
  if (!PIX.gl) {
    try {
      const c = document.createElement('canvas'), gl = c.getContext('webgl', {alpha: true, antialias: false, depth: false, premultipliedAlpha: true, preserveDrawingBuffer: true});
      if (!gl) { PIX.fail = true; return; }
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 aP; varying vec2 vT; void main() { vT = aP * 0.5 + 0.5; vT.y = 1.0 - vT.y; gl_Position = vec4(aP, 0.0, 1.0); }'));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision mediump float;
        uniform sampler2D uT; varying vec2 vT;
        // 4 x 4 Bayer matrix, picked by the pixel's place on screen
        float bayer(vec2 f) {
          vec2 q = mod(floor(f), 4.0); float x = q.x, y = q.y;
          float a = mod(x, 2.0), b = mod(y, 2.0), c = floor(x / 2.0), d = floor(y / 2.0);
          float m2 = 2.0 * a * (1.0 - b) + 3.0 * a * b + 1.0 * (1.0 - a) * b;      // 0 2 / 3 1 (2 x 2)
          float m2b = 2.0 * c * (1.0 - d) + 3.0 * c * d + 1.0 * (1.0 - c) * d;
          return (4.0 * m2 + m2b + 0.5) / 16.0 - 0.5;
        }
        void main() {
          vec4 s = texture2D(uT, vT);
          vec3 c = s.a > 0.0 ? s.rgb / s.a : vec3(0.0);
          c = clamp((c - 0.5) * 1.06 + 0.5, 0.0, 1.0);                 // a touch more contrast, like a CRT-era picture
          c = floor(c * 31.0 + 0.5 + bayer(gl_FragCoord.xy) * 0.9) / 31.0;   // 5 bits a channel
          gl_FragColor = vec4(clamp(c, 0.0, 1.0) * s.a, s.a);
        }`));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      gl.useProgram(p);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(p, 'aP'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      PIX.gl = gl; PIX.c = c;
    } catch (e) { PIX.fail = true; console.warn('Pixel filter off:', e); return; }
  }
  const gl = PIX.gl, c = PIX.c;
  if (gl.isContextLost()) return;
  if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; }
  gl.viewport(0, 0, c.width, c.height);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'copy'; ctx.drawImage(c, 0, 0); ctx.restore();
}
addEventListener('resize', resize); resize();

// World point (wx, wy, height wz) to screen: [x, y, forward distance], or null when behind the lens
function proj(wx, wy, wz = 0) {
  const dx = wx - CAMX, dy = wy - CAMY, c = Math.cos(CAMYAW), s = Math.sin(CAMYAW);
  const fwd = dx * c + dy * s;
  if (fwd < 1) return null;
  const lat = dy * c - dx * s;           // positive = right of the truck
  const ground = elev(wx, wy) + wz;
  return [VW / 2 + lat * F / fwd, HOR + (CAMZ - ground) * F / fwd, fwd];
}
function polyFill(pts, col) {
  if (pts.length < 3 || pts.some(p => !p)) return;
  ctx.fillStyle = col; ctx.beginPath();
  pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.closePath(); ctx.fill();
}
function fillStrip(a, b, col) { if (a.length >= 2 && b.length >= 2) polyFill(a.concat(b.slice().reverse()), col); }
function strokeLine(a, col, w) {
  if (a.length < 2) return;
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
  a.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.stroke();
}

// Skybox: a 360-degree panorama drawn once. The view slides across it as the heading changes,
// so the sun swings past the windshield when you turn.
const SKY_W = 2048, SKY_H = 512, SUN_AZ = 1.1;   // the texture spans a full turn; SUN_AZ is the sun's bearing
const SKY = (() => {
  const c = document.createElement('canvas');
  c.width = SKY_W; c.height = SKY_H;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, SKY_H);
  // Sunset: deep violet overhead, mauve and orange toward a warm horizon
  grad.addColorStop(0, '#3b2f63'); grad.addColorStop(0.45, '#9a5a7a'); grad.addColorStop(0.75, '#e1795a'); grad.addColorStop(1, '#f6b77a');
  g.fillStyle = grad; g.fillRect(0, 0, SKY_W, SKY_H);
  // Draw each element three times so it wraps cleanly across the seam
  const wrap = (x, fn) => [-SKY_W, 0, SKY_W].forEach(o => fn(x + o));
  const sx = SUN_AZ / (Math.PI * 2) * SKY_W, sy = SKY_H * 0.74;   // low sun, sitting on the ridge line
  wrap(sx, x => {
    const glow = g.createRadialGradient(x, sy, 4, x, sy, 230);
    glow.addColorStop(0, 'rgba(255,200,120,0.95)'); glow.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = glow; g.fillRect(x - 230, sy - 230, 460, 460);
    g.fillStyle = '#ffd9a0'; g.beginPath(); g.arc(x, sy, 28, 0, Math.PI * 2); g.fill();
  });
  for (let i = 0; i < 46; i++) {
    const cx = Math.random() * SKY_W, cy = 50 + Math.random() * SKY_H * 0.5;
    const rx = 60 + Math.random() * 120, ry = 12 + Math.random() * 16;
    wrap(cx, x => { g.fillStyle = 'rgba(255,190,150,0.3)'; g.beginPath(); g.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2); g.fill(); });
  }
  // Distant mountains: harmonics of a full turn, so the ridge line repeats seamlessly
  g.fillStyle = '#4a3450'; g.beginPath(); g.moveTo(0, SKY_H);
  for (let x = 0; x <= SKY_W; x += 4) {
    const u = 2 * Math.PI * x / SKY_W;
    g.lineTo(x, SKY_H - (70 + 34 * Math.sin(3 * u) + 20 * Math.sin(7 * u + 1.3) + 10 * Math.sin(13 * u)));
  }
  g.lineTo(SKY_W, SKY_H); g.closePath(); g.fill();
  return c;
})();
// Midday sky for the game modes: blue overhead, pale at the horizon, the sun high
const SKY_DAY = (() => {
  const c = document.createElement('canvas');
  c.width = SKY_W; c.height = SKY_H;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, SKY_H);
  grad.addColorStop(0, '#3d7fc8'); grad.addColorStop(0.6, '#9ccbeb'); grad.addColorStop(1, '#dcecf5');
  g.fillStyle = grad; g.fillRect(0, 0, SKY_W, SKY_H);
  const wrap = (x, fn) => [-SKY_W, 0, SKY_W].forEach(o => fn(x + o));
  const sx = SUN_AZ / (Math.PI * 2) * SKY_W, sy = SKY_H * 0.18;
  wrap(sx, x => {
    const glow = g.createRadialGradient(x, sy, 4, x, sy, 200);
    glow.addColorStop(0, 'rgba(255,255,240,0.9)'); glow.addColorStop(1, 'rgba(255,255,240,0)');
    g.fillStyle = glow; g.fillRect(x - 200, sy - 200, 400, 400);
    g.fillStyle = '#fffdf0'; g.beginPath(); g.arc(x, sy, 24, 0, Math.PI * 2); g.fill();
  });
  for (let i = 0; i < 46; i++) {
    const cx = Math.random() * SKY_W, cy = 50 + Math.random() * SKY_H * 0.5;
    const rx = 60 + Math.random() * 120, ry = 12 + Math.random() * 16;
    wrap(cx, x => { g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2); g.fill(); });
  }
  g.fillStyle = '#6f8497'; g.beginPath(); g.moveTo(0, SKY_H);
  for (let x = 0; x <= SKY_W; x += 4) {
    const u = 2 * Math.PI * x / SKY_W;
    g.lineTo(x, SKY_H - (70 + 34 * Math.sin(3 * u) + 20 * Math.sin(7 * u + 1.3) + 10 * Math.sin(13 * u)));
  }
  g.lineTo(SKY_W, SKY_H); g.closePath(); g.fill();
  return c;
})();
// The mountain pass's sky: a deeper, clearer blue over a range of jagged, snow-capped peaks, with a nearer dark ridge
// of pine forest in front of them. Like the others, every shape repeats seamlessly across the panorama's seam.
const SKY_ALPINE = (() => {
  const c = document.createElement('canvas');
  c.width = SKY_W; c.height = SKY_H;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, SKY_H);
  grad.addColorStop(0, '#2a62b0'); grad.addColorStop(0.55, '#86b6df'); grad.addColorStop(1, '#d4e4ee');
  g.fillStyle = grad; g.fillRect(0, 0, SKY_W, SKY_H);
  const wrap = (x, fn) => [-SKY_W, 0, SKY_W].forEach(o => fn(x + o));
  const sx = SUN_AZ / (Math.PI * 2) * SKY_W, sy = SKY_H * 0.16;
  wrap(sx, x => {
    const glow = g.createRadialGradient(x, sy, 4, x, sy, 220);
    glow.addColorStop(0, 'rgba(255,255,245,0.95)'); glow.addColorStop(1, 'rgba(255,255,245,0)');
    g.fillStyle = glow; g.fillRect(x - 220, sy - 220, 440, 440);
    g.fillStyle = '#fffef6'; g.beginPath(); g.arc(x, sy, 24, 0, Math.PI * 2); g.fill();
  });
  for (let i = 0; i < 18; i++) {   // a few high wisps
    const cx = Math.random() * SKY_W, cy = 40 + Math.random() * SKY_H * 0.35, rx = 80 + Math.random() * 140, ry = 6 + Math.random() * 8;
    wrap(cx, x => { g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2); g.fill(); });
  }
  const tri = x => 2 / Math.PI * Math.asin(Math.sin(x));   // a sharp-cornered wave: ridges and peaks
  const peaks = x => { const u = 2 * Math.PI * x / SKY_W; return 185 + 75 * tri(4 * u + 0.4) + 38 * tri(9 * u + 1.1) + 18 * tri(19 * u + 2.3) + 7 * Math.sin(41 * u); };
  const range = () => { g.beginPath(); g.moveTo(0, SKY_H); for (let x = 0; x <= SKY_W; x += 3) g.lineTo(x, SKY_H - peaks(x)); g.lineTo(SKY_W, SKY_H); g.closePath(); };
  // The far range in hazy blue-gray, its shaded faces darker, and snow on everything above the snow line
  range(); g.fillStyle = '#7f90a6'; g.fill();
  g.save(); range(); g.clip();
  for (let x = 0; x < SKY_W; x += 3) { const d = peaks(x + 3) - peaks(x); if (d < 0) { g.fillStyle = 'rgba(40,52,70,0.28)'; g.fillRect(x, SKY_H - peaks(x), 3, peaks(x)); } }
  g.fillStyle = '#eef3f7'; g.fillRect(0, 0, SKY_W, SKY_H - 200);
  g.fillStyle = 'rgba(190,205,222,0.6)'; for (let x = 0; x < SKY_W; x += 3) { const d = peaks(x + 3) - peaks(x); if (d < 0) g.fillRect(x, 0, 3, SKY_H - 200); }   // shaded snow
  g.restore();
  // A nearer forested ridge, dark green-gray, softly rounded
  g.fillStyle = '#3c5046'; g.beginPath(); g.moveTo(0, SKY_H);
  for (let x = 0; x <= SKY_W; x += 4) { const u = 2 * Math.PI * x / SKY_W; g.lineTo(x, SKY_H - (58 + 20 * Math.sin(3 * u + 0.7) + 12 * Math.sin(8 * u + 2.1) + 5 * Math.sin(23 * u))); }
  g.lineTo(SKY_W, SKY_H); g.closePath(); g.fill();
  return c;
})();
const isPassMap = () => MAP_KIND === 'pass' || MAP_KIND === 'passR';
// A starry night for the country maps: the night sky without the city's towers, a moon over the hills
const SKY_STARS = (() => {
  const c = document.createElement('canvas');
  c.width = SKY_W; c.height = SKY_H;
  const g = c.getContext('2d'), rnd = seeded(505);
  const grad = g.createLinearGradient(0, 0, 0, SKY_H);
  grad.addColorStop(0, '#05081a'); grad.addColorStop(0.6, '#0e1634'); grad.addColorStop(1, '#27304f');
  g.fillStyle = grad; g.fillRect(0, 0, SKY_W, SKY_H);
  for (let i = 0; i < 520; i++) {
    g.fillStyle = `rgba(${220 + rnd() * 35 | 0},${220 + rnd() * 35 | 0},255,${0.3 + rnd() * 0.7})`;
    g.fillRect(rnd() * SKY_W, rnd() * SKY_H * 0.8, rnd() < 0.1 ? 2 : 1, rnd() < 0.1 ? 2 : 1);
  }
  const mx = SUN_AZ / (Math.PI * 2) * SKY_W, my = SKY_H * 0.2, mr = SKY_H * 0.05, halo = g.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 5);
  halo.addColorStop(0, 'rgba(200,215,255,0.35)'); halo.addColorStop(1, 'rgba(200,215,255,0)');
  g.fillStyle = halo; g.fillRect(mx - mr * 5, my - mr * 5, mr * 10, mr * 10);
  g.fillStyle = '#f2f4fa'; g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#0c1020'; g.beginPath(); g.moveTo(0, SKY_H);   // the far hills, a dark ridge
  for (let x = 0; x <= SKY_W; x += 4) { const u = 2 * Math.PI * x / SKY_W; g.lineTo(x, SKY_H - (60 + 30 * Math.sin(3 * u) + 18 * Math.sin(7 * u + 1.3) + 9 * Math.sin(13 * u))); }
  g.lineTo(SKY_W, SKY_H); g.closePath(); g.fill();
  return c;
})();
// Time of day in a Test Track drive (S.tod): which sky, a color the whole picture is multiplied by, and at night the
// car's headlight beams. The sunset sky is the title screen's; morning is the midday sky under a warm, pale wash.
const TOD = {
  morning: {sky: () => SKY_DAY, mul: [255, 234, 205], hint: 'Low, warm light.'},
  day: {sky: () => SKY_DAY, mul: null, hint: 'Midday sun.'},
  evening: {sky: () => SKY, mul: [255, 170, 125], hint: 'A low orange sun and long shadows of color.'},
  night: {sky: () => SKY_STARS, mul: [78, 92, 150], lights: true, hint: 'Moonlit, with your headlights on.'}
};
// The drive's time of day (the showcase and Midnight City keep their own light)
const todNow = () => SHOWCASE || isNightMap() ? 'day' : S.tod || 'day';
function drawTodGrade() {
  const t = TOD[todNow()];
  if (!t.mul) { drawLampQueue(); return; }
  const P = VIEW_PAD + 2;
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = `rgb(${t.mul})`; ctx.fillRect(-P, -P, VW + 2 * P, VH + 2 * P);
  ctx.restore();
  if (t.lights) drawHeadBeams(true);   // a warm fill in the beams
  drawLampQueue();   // the lamps themselves glow over the grade
}
function drawSky() {
  // The view spans VW / F radians of the panorama, which is a full turn across SKY_W pixels
  // The title keeps the sunset; the game modes use the midday sky
  const TEX = SHOWCASE ? SKY : isNightMap() ? SKY_NIGHT : isTrailMap() && todNow() === 'day' ? SKY_CANYON : todNow() !== 'day' ? TOD[todNow()].sky() : isPassMap() ? SKY_ALPINE : isForestMap() ? SKY_AUTUMN : SKY_DAY;   // (Old Notch Road: a clear blue October sky)
  const P = VIEW_PAD, W2 = VW + 2 * P;   // wider than the screen while the cockpit view is rolled, so no corner is left bare
  if (P) ctx.translate(-P, 0);
  const sw = (W2 / F) / (Math.PI * 2) * SKY_W;
  const yaw = CAMYAW;   // the camera's heading, so in the chase view the sky stays put while the car swings round
  let src = ((yaw / (Math.PI * 2)) * SKY_W - sw / 2) % SKY_W;
  if (src < 0) src += SKY_W;
  const first = Math.min(sw, SKY_W - src), scale = W2 / sw;
  // The panorama keeps one size, sitting on the horizon: it used to be stretched to fill the space above it, so its
  // mountains and clouds swelled and shrank as the view tilted. Above its top, its top row carries on.
  const skyH = VH * 0.42, sTop = HOR + 2 - skyH;
  ctx.drawImage(TEX, src, 0, first, SKY_H, 0, sTop, first * scale, skyH);
  if (first < sw) ctx.drawImage(TEX, 0, 0, sw - first, SKY_H, first * scale, sTop, (sw - first) * scale, skyH);
  if (sTop > -P) { ctx.drawImage(TEX, src, 0, first, 1, 0, -P, first * scale, sTop + P + 1); if (first < sw) ctx.drawImage(TEX, 0, 0, sw - first, 1, first * scale, -P, (sw - first) * scale, sTop + P + 1); }
  if (P) ctx.translate(P, 0);
  { const g = groundFillRgb(); ctx.fillStyle = `rgb(${g[0]},${g[1]},${g[2]})`; } ctx.fillRect(-P, HOR, W2, VH - HOR + P);   // (the far WebGL ground fades into this)
  if (S.rain && !SHOWCASE) { ctx.fillStyle = isNightMap() ? `rgba(12,13,22,${0.7 * S.rain})` : snowing() ? `rgba(198,204,212,${0.86 * S.rain})` : `rgba(104,112,122,${0.82 * S.rain})`; ctx.fillRect(-P, -P, W2, HOR + 2 + P); }   // overcast (pale with snow)
}

// One straight piece of road: sidewalks, asphalt, curb lines, center dashes and a stop bar at the next signal.
// Drawn first, so every building, car and signal sits on top of it.
function drawSegment(sg, idx) {
  const L = sg.len, n = Math.max(2, Math.ceil(L / 3)), rx = -sg.dy, ry = sg.dx;
  const W = CFG.RW, SW = W + 2.2;
  const at = (s, o) => proj(sg.ax + sg.dx * s + rx * o, sg.ay + sg.dy * s + ry * o, 0);
  // Split into runs of samples that are all in front of the lens, so no polygon bridges a gap
  const runs = []; let cur = null;
  for (let k = 0; k <= n; k++) {
    const s = L * k / n;
    const a = at(s, -SW), b = at(s, SW), c = at(s, -W), d = at(s, W);
    if (a && b && c && d) {
      if (!cur) { cur = {sl: [], sr: [], rl: [], rr: []}; runs.push(cur); }
      cur.sl.push(a); cur.sr.push(b); cur.rl.push(c); cur.rr.push(d);
    } else cur = null;
  }
  for (const r of runs) fillStrip(r.sl, r.sr, '#4a6a30');
  for (const r of runs) fillStrip(r.rl, r.rr, '#34322e');
  for (const r of runs) { strokeLine(r.rl, '#e9e4d6', 1.6); strokeLine(r.rr, '#e9e4d6', 1.6); }
  if (CFG.lights.includes(idx + 1)) polyFill([at(L - 8, -W), at(L - 8, W), at(L - 7.2, W), at(L - 7.2, -W)], '#eae2cf');
}

// Buildings: the faces that point at the lens, plus lit windows on the near ones
function windows(b, a, c) {
  const n = Math.max(1, Math.floor(Math.hypot(c[0] - a[0], c[1] - a[1]) / 3));
  for (let z = 3; z < b.h - 2; z += 4) for (let i = 0; i < n; i++) {
    const t0 = (i + 0.25) / n, t1 = (i + 0.7) / n;
    const pt = (t, zz) => proj(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, zz);
    const lit = (i * 7 + Math.floor(z)) % 6 === 0;
    polyFill([pt(t0, z), pt(t1, z), pt(t1, z + 2), pt(t0, z + 2)], lit ? '#d9a95a' : '#24333d');
  }
}
