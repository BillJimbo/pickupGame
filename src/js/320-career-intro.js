/* ---------- the career intro ---------- */
// A short cutscene the first time a career starts: Bill's garage, three hand-drawn scenes that fade through black, lines
// typed out at the bottom of the screen with the speaker's name, and spoken by the browser's speech synthesizer (a
// younger voice for you, a low, slow one for Bill). Click, Space or Enter moves on (finishing the typing first); Esc
// skips the lot.
const INTRO_STEPS = [
  {scene: 'work', who: 'You', text: 'Hey uncle Bill, Mom kicked me out. Do you know how I could make a few extra bucks to afford rent?', voice: {pitch: 1.3, rate: 1.05}},
  {scene: 'bill', who: 'Bill', text: "Well, my buddy Gino is looking for a driver. Here's an old rig. Good luck.", voice: {pitch: 0.5, rate: 0.86}},
  {scene: 'atc', who: '', text: 'Your first ride: a 1981 Honda ATC110. Money: $0. Gino\'s Pizza is waiting in the Races tab.'}
];
let INTRO = null;
function playIntro(done, steps = INTRO_STEPS) {
  stopTitleMusic(); endDrive();
  for (const id of ['overlay', 'title', 'garage', 'lessons', 'check', 'career']) $(id).hidden = true;
  $('intro').hidden = false;
  INTRO = {steps, step: -1, t: 0, chars: 0, fade: 1, fadeDir: 0, scene: steps[0].scene, spoke: false, speechDone: true, endAt: 0, done, last: performance.now()};
  introNext();
  requestAnimationFrame(introFrame);
}
// ---- Voices ----
// The browser fills its voice list late: empty at first, then (Chrome) only a few network voices, one of them "Google UK
// English Female", and the computer's own voices half a second later. So the list is asked for as the page loads, the
// first line waits for it (VOX_WAIT ms at most, once), and each speaker keeps the voice picked for them.
const VOX = {pick: {}, t0: performance.now()}, VOX_WAIT = 2500;
const voxList = () => { try { return speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); } catch (e) { return []; } };
const voxLocal = () => voxList().some(v => v.localService);
const voxReady = (since = VOX.t0) => VOX.late || voxLocal() || performance.now() - since > VOX_WAIT;
if (window.speechSynthesis) { voxList(); try { speechSynthesis.addEventListener('voiceschanged', voxList); } catch (e) {} }
function voxFor(who) {
  const vs = voxList(), kept = vs.find(v => v.voiceURI === VOX.pick[who]);
  if (kept) return kept;
  // Bill gets a man's voice (\b, so "female" does not count as "male"), the computer's own before a network one
  const men = who === 'Bill' ? vs.filter(v => /\b(male|daniel|fred|alex|george|david)\b/i.test(v.name)) : [];
  const v = men.find(x => x.localService) || men[0] || vs.find(x => x.default) || vs.find(x => x.localService) || vs[0];
  if (v) VOX.pick[who] = v.voiceURI;
  return v || null;
}
function introSay(st) {
  const I = INTRO, step = I.step;
  const asked = performance.now();
  I.speechDone = true;
  if (!st.voice || !window.speechSynthesis) return;
  const done = () => { if (INTRO === I && I.step === step) I.speechDone = true; };
  const go = () => {
    if (INTRO !== I || I.step !== step || I.hush === step) return;   // (moved on, or skipped, while waiting for the voices)
    if (!voxReady(asked)) { setTimeout(go, 100); return; }
    if (!voxLocal()) VOX.late = true;   // (waited long enough: no line waits again)
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(st.text), v = voxFor(st.who);
      if (v) u.voice = v;
      u.pitch = st.voice.pitch; u.rate = st.voice.rate; u.volume = SETTINGS.volume / 100;
      u.onend = u.onerror = done;
      speechSynthesis.speak(u);
    } catch (e) { done(); }
  };
  I.speechDone = false; go();
}
// Next line: fade through black when the scene changes, then type the line out
function introNext() {
  const I = INTRO;
  I.step++;
  if (I.step >= I.steps.length) { I.fadeDir = 1; I.ending = true; return; }
  const st = I.steps[I.step], group = sc => sc.replace(/(Think|Mad|2)$/, '');   // (bill / billThink, dex / dexMad, trophy / trophy2 are one shot)
  // A new place fades through black; Bill changing pose in the same shot just cuts
  if (group(st.scene) !== group(I.scene) || I.step === 0) { I.fadeDir = 1; I.nextScene = st.scene; }
  else { I.scene = st.scene; I.chars = 0; I.spoke = false; }
}
function introAdvance() {
  const I = INTRO; if (!I || I.fadeDir) return;
  const st = I.steps[I.step];
  // The first press puts the whole line up and cuts its voice off, and leaves it there long enough to read
  if (st && I.chars < st.text.length) {
    I.chars = st.text.length; I.hush = I.step; I.speechDone = true; I.endAt = performance.now() + 1400 + st.text.length * 45;
    if (window.speechSynthesis) speechSynthesis.cancel();
    return;
  }
  if (window.speechSynthesis) speechSynthesis.cancel();
  introNext();
}
function introEnd() {
  const I = INTRO; if (!I) return;
  if (window.speechSynthesis) speechSynthesis.cancel();
  INTRO = null; $('intro').hidden = true; I.done();
}
$('intro').addEventListener('click', introAdvance);
addEventListener('keydown', e => {
  if (!INTRO) return;
  e.stopImmediatePropagation();   // (or the key that skips the scene also reaches the game behind it)
  if (e.code === 'Escape' || e.code === 'Backquote') { e.preventDefault(); introEnd(); }
  else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); introAdvance(); }
}, true);
function introFrame(now) {
  const I = INTRO; if (!I) return;
  const dt = Math.min(0.1, (now - I.last) / 1000); I.last = now;
  const cv = $('introCv'), W = cv.width = innerWidth * DPR, H = cv.height = innerHeight * DPR, g = cv.getContext('2d');
  // Fading: out to black (fadeDir 1), swap the scene, back in (fadeDir -1)
  if (I.fadeDir === 1) { I.fade = Math.min(1, I.fade + dt / 0.7); if (I.fade >= 1) {
    if (I.ending) { introEnd(); return; }
    if (I.nextScene) { I.scene = I.nextScene; I.nextScene = null; } I.fadeDir = -1; I.chars = 0; I.spoke = false; } }
  else if (I.fadeDir === -1) { I.fade = Math.max(0, I.fade - dt / 0.7); if (I.fade <= 0) I.fadeDir = 0; }
  const st = I.steps[I.step];
  if (!I.fadeDir && st) {
    if (!I.spoke) { I.spoke = true; introSay(st); I.endAt = 0; }
    I.chars = Math.min(st.text.length, I.chars + dt * (st.hold ? 1.5 : 38));   // a pause ('...') types out slowly
    // Moves on by itself once the line is typed and spoken, after a moment to read it
    if (I.chars >= st.text.length && I.speechDone) { I.endAt = I.endAt || now + (st.hold || (st.voice ? 1400 : 3200)); if (now > I.endAt) introNext(); }
  }
  drawIntroScene(g, W, H, I.scene, now / 1000);
  // The subtitle band
  if (st && !I.fadeDir) {
    const u = H / 720, bh = 130 * u, y0 = H - bh - 24 * u, pad = 40 * u;
    g.fillStyle = 'rgba(0,0,0,0.72)'; g.fillRect(pad, y0, W - pad * 2, bh);
    g.textAlign = 'left'; g.textBaseline = 'top';
    if (st.who) { g.fillStyle = '#e8c84a'; g.font = `700 ${Math.round(24 * u)}px "Barlow Condensed", Impact, sans-serif`; g.fillText(st.who.toUpperCase(), pad + 22 * u, y0 + 14 * u); }
    g.fillStyle = '#f2eee4'; g.font = `500 ${Math.round(24 * u)}px "IBM Plex Mono", monospace`;
    introWrap(g, st.text.slice(0, Math.floor(I.chars)), pad + 22 * u, y0 + (st.who ? 48 : 30) * u, W - pad * 2 - 44 * u, 31 * u);
    g.fillStyle = 'rgba(242,238,228,0.45)'; g.font = `${Math.round(14 * u)}px "IBM Plex Mono", monospace`; g.textAlign = 'right';
    g.fillText(PAD.live ? `${padName(0)} to continue · ${padName(9)} to skip` : touchOn() ? 'tap to continue' : 'click or Space to continue · Esc to skip', W - pad - 16 * u, y0 + bh - 24 * u);
  }
  if (I.fade > 0) { g.fillStyle = `rgba(0,0,0,${I.fade})`; g.fillRect(0, 0, W, H); }
  requestAnimationFrame(introFrame);
}
function introWrap(g, text, x, y, maxW, lh) {
  let line = '', yy = y;
  for (const w of text.split(' ')) {
    const t = line ? line + ' ' + w : w;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; } else line = t;
  }
  if (line) g.fillText(line, x, yy);
}
// The three scenes, drawn flat in the style of the garage cards: 'work' (Bill bent into the pickup's engine bay),
// 'bill' (Bill standing, wiping his hands) and 'atc' (the ATC110 under a work light)
function drawIntroScene(g, W, H, scene, t) {
  if (S3_SCENES[scene]) return S3_SCENES[scene](g, W, H, t);   // the story mode's own scenes (409-season.js)
  if (STORY_SCENES[scene]) return STORY_SCENES[scene](g, W, H, t);   // the story's own scenes (Gino's shop, Dex, the phone call...)
  const u = H / 720, cx = W / 2, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const rr = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const circle = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const floorY = H * 0.7;
  // The garage: a block wall, a pegboard of tools, a fluorescent tube, a bench and a red tool chest, a stained floor
  const wall = g.createLinearGradient(0, 0, 0, floorY); wall.addColorStop(0, '#2c3036'); wall.addColorStop(1, '#41454c');
  R(0, 0, W, floorY, wall);
  for (let y = 40 * u; y < floorY; y += 46 * u) for (let x = ((y / (46 * u)) % 2) * 50 * u - 50 * u; x < W; x += 100 * u) g.strokeStyle = 'rgba(0,0,0,0.18)', g.lineWidth = 2 * u, g.strokeRect(x, y, 100 * u, 46 * u);
  rr(W * 0.06, H * 0.12, W * 0.22, H * 0.3, 4 * u, '#7a6646');
  for (let x = W * 0.07; x < W * 0.27; x += 14 * u) for (let y = H * 0.13; y < H * 0.41; y += 14 * u) circle(x, y, 1.6 * u, '#55462f');
  g.save(); g.translate(W * 0.1, H * 0.2); g.rotate(0.5); R(0, 0, 70 * u, 9 * u, '#9aa0a6'); R(64 * u, -6 * u, 12 * u, 21 * u, '#9aa0a6'); g.restore();
  g.save(); g.translate(W * 0.17, H * 0.16); R(0, 0, 8 * u, 80 * u, '#8a5a32'); R(-12 * u, 0, 32 * u, 14 * u, '#5a5d61'); g.restore();
  g.save(); g.translate(W * 0.22, H * 0.25); g.rotate(-0.3); R(0, 0, 60 * u, 8 * u, '#b8bcc0'); circle(0, 4 * u, 9 * u, '#b8bcc0'); g.restore();
  const glow = g.createRadialGradient(cx, H * 0.05, 10 * u, cx, H * 0.05, H * 0.6); glow.addColorStop(0, 'rgba(255,250,225,0.35)'); glow.addColorStop(1, 'rgba(255,250,225,0)');
  R(0, 0, W, H, glow); rr(cx - 160 * u, H * 0.03, 320 * u, 14 * u, 6 * u, '#f8f6e8');
  rr(W * 0.03, floorY - 120 * u, W * 0.24, 16 * u, 3 * u, '#5a4026'); R(W * 0.04, floorY - 104 * u, 10 * u, 104 * u, '#3a2a1a'); R(W * 0.25, floorY - 104 * u, 10 * u, 104 * u, '#3a2a1a');
  rr(W * 0.82, floorY - 200 * u, W * 0.13, 200 * u, 6 * u, '#b8231f');
  for (let i = 0; i < 6; i++) { R(W * 0.83, floorY - 190 * u + i * 31 * u, W * 0.11, 24 * u, '#a01c19'); R(W * 0.865, floorY - 180 * u + i * 31 * u, W * 0.04, 4 * u, '#d8d8d4'); }
  const fl = g.createLinearGradient(0, floorY, 0, H); fl.addColorStop(0, '#6a6760'); fl.addColorStop(1, '#3e3c38');
  R(0, floorY, W, H - floorY, fl);
  g.fillStyle = 'rgba(20,18,16,0.5)'; g.beginPath(); g.ellipse(cx + 120 * u, H * 0.86, 140 * u, 26 * u, 0, 0, Math.PI * 2); g.fill();
  // Bill, from his description: big, gray mustache, a red cap, gray-blue overalls with his name on them
  const overall = '#3e5872', overallD = '#30455c', skin = '#e2b48e', skinD = '#c9966f', capC = '#b8231f';
  const pickup = (x0, y0, sc, hoodUp) => {
    // The white 1990 pickup head on, hood up, a work light hanging in the bay
    const w = 360 * sc, h = 150 * sc;
    circle(x0 - w * 0.36, y0 + h * 0.95, 46 * sc, '#151413'); circle(x0 + w * 0.36, y0 + h * 0.95, 46 * sc, '#151413');
    rr(x0 - w / 2, y0, w, h, 14 * sc, '#e8e4da'); R(x0 - w / 2, y0 + h * 0.62, w, h * 0.16, '#cfcabd');
    rr(x0 - w * 0.3, y0 + h * 0.2, w * 0.6, h * 0.34, 6 * sc, '#2a2a2c');
    for (let i = 0; i < 5; i++) R(x0 - w * 0.28, y0 + h * 0.24 + i * h * 0.06, w * 0.56, 3 * sc, '#4a4a4e');
    rr(x0 - w * 0.47, y0 + h * 0.22, w * 0.15, h * 0.28, 4 * sc, '#fff6d6'); rr(x0 + w * 0.32, y0 + h * 0.22, w * 0.15, h * 0.28, 4 * sc, '#fff6d6');
    rr(x0 - w * 0.52, y0 + h * 0.8, w * 1.04, h * 0.16, 5 * sc, '#c9c9c4');
    if (hoodUp) {
      poly([[x0 - w * 0.46, y0], [x0 + w * 0.46, y0], [x0 + w * 0.4, y0 - h * 1.15], [x0 - w * 0.4, y0 - h * 1.15]], '#d8d3c6');
      poly([[x0 - w * 0.42, y0 - h * 0.02], [x0 + w * 0.42, y0 - h * 0.02], [x0 + w * 0.36, y0 - h * 1.05], [x0 - w * 0.36, y0 - h * 1.05]], '#b9b4a6');
      R(x0 - w * 0.44, y0 - h * 0.12, w * 0.88, h * 0.14, '#1a1918');
      const lamp = g.createRadialGradient(x0 + w * 0.15, y0 - h * 0.05, 2 * sc, x0 + w * 0.15, y0 - h * 0.05, 120 * sc);
      lamp.addColorStop(0, 'rgba(255,220,140,0.6)'); lamp.addColorStop(1, 'rgba(255,220,140,0)'); R(x0 - w, y0 - h, w * 2, h * 2, lamp);
      circle(x0 + w * 0.15, y0 - h * 0.05, 7 * sc, '#ffe6a0');
    }
  };
  if (scene === 'work') {
    pickup(cx, H * 0.42, 1.25 * u, true);
    // Bill bent over the fender, head and arms in the bay: legs, seat of the overalls, back, one arm reaching in, a rag
    const bx = cx - 30 * u, by = H * 0.42;
    rr(bx - 52 * u, by + 60 * u, 44 * u, floorY - by - 40 * u, 10 * u, overall); rr(bx + 8 * u, by + 60 * u, 44 * u, floorY - by - 40 * u, 10 * u, overallD);
    rr(bx - 62 * u, floorY + 6 * u, 60 * u, 26 * u, 8 * u, '#2a1e14'); rr(bx + 4 * u, floorY + 6 * u, 60 * u, 26 * u, 8 * u, '#2a1e14');
    g.fillStyle = overall; g.beginPath(); g.ellipse(bx, by + 40 * u, 78 * u, 62 * u, 0, 0, Math.PI * 2); g.fill();
    rr(bx - 70 * u, by - 40 * u, 140 * u, 90 * u, 30 * u, overall);
    rr(bx + 30 * u, by - 10 * u, 26 * u, 40 * u, 4 * u, capC); rr(bx + 34 * u, by + 26 * u, 18 * u, 30 * u, 4 * u, '#9a1d1a');
    rr(bx - 92 * u, by - 34 * u, 30 * u, 60 * u, 12 * u, '#e9e6de');
    R(cx - 220 * u, by - 22 * u, 440 * u, 26 * u, '#1a1918');   // the fender line he leans over
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(bx - 70 * u, by - 40 * u, 140 * u, 20 * u);
  } else if (scene === 'bill' || scene === 'billThink') {
    const think = scene === 'billThink';
    g.save(); g.globalAlpha = 0.55; pickup(cx + 230 * u, H * 0.45, 0.9 * u, true); g.restore();
    const bx = cx - 70 * u, top = H * 0.16;
    // Body and arms (the right hand wiping on a red rag), the head on top
    rr(bx - 150 * u, top + 200 * u, 300 * u, H - top - 200 * u + 20 * u, 70 * u, overall);
    rr(bx - 150 * u, top + 200 * u, 300 * u, 60 * u, 30 * u, '#e9e6de');
    rr(bx - 100 * u, top + 230 * u, 200 * u, H, 20 * u, overallD);
    rr(bx - 70 * u, top + 300 * u, 70 * u, 40 * u, 18 * u, '#f2eee4'); g.fillStyle = '#b8231f'; g.font = `italic 700 ${Math.round(24 * u)}px Georgia, serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Bill', bx - 35 * u, top + 321 * u);
    rr(bx - 205 * u, top + 220 * u, 70 * u, 230 * u, 32 * u, overall); circle(bx - 170 * u, top + 460 * u, 34 * u, skin);
    if (!think) {
      rr(bx + 135 * u, top + 220 * u, 70 * u, 200 * u, 32 * u, overall); circle(bx + 170 * u, top + 430 * u, 34 * u, skin);
      poly([[bx + 130 * u, top + 400 * u], [bx + 220 * u, top + 395 * u], [bx + 215 * u, top + 470 * u], [bx + 140 * u, top + 480 * u]], '#c4161c');
    }
    R(bx - 40 * u, top + 160 * u, 80 * u, 60 * u, skinD);
    circle(bx, top + 95 * u, 92 * u, skin);
    circle(bx - 92 * u, top + 100 * u, 18 * u, skinD); circle(bx + 92 * u, top + 100 * u, 18 * u, skinD);
    g.fillStyle = '#b9b6b0'; g.beginPath(); g.ellipse(bx - 80 * u, top + 70 * u, 16 * u, 34 * u, 0, 0, Math.PI * 2); g.ellipse(bx + 80 * u, top + 70 * u, 16 * u, 34 * u, 0, 0, Math.PI * 2); g.fill();
    // The cap, with a stitched B, and its peak
    g.fillStyle = capC; g.beginPath(); g.ellipse(bx, top + 40 * u, 96 * u, 70 * u, 0, Math.PI, 0); g.fill(); R(bx - 96 * u, top + 38 * u, 192 * u, 10 * u, '#9a1d1a');
    g.fillStyle = '#7e1715'; g.beginPath(); g.ellipse(bx, top + 48 * u, 110 * u, 18 * u, 0, 0, Math.PI); g.fill();
    g.fillStyle = '#f2eee4'; g.font = `700 ${Math.round(34 * u)}px "Barlow Condensed", Impact, sans-serif`; g.fillText('B', bx, top + 8 * u);
    // Eyes under bushy brows (looking up and away while he thinks), a big gray mustache, a smudge of grease
    const ey = think ? -6 * u : 0, ex = think ? -5 * u : 0;
    circle(bx - 34 * u + ex, top + 92 * u + ey, 8 * u, '#2a2420'); circle(bx + 34 * u + ex, top + 92 * u + ey, 8 * u, '#2a2420');
    rr(bx - 54 * u, top + 70 * u, 40 * u, 10 * u, 5 * u, '#9e9a94'); rr(bx + 14 * u, top + 70 * u, 40 * u, 10 * u, 5 * u, '#9e9a94');
    rr(bx - 8 * u, top + 96 * u, 16 * u, 34 * u, 8 * u, skinD);
    g.fillStyle = '#c8c4bd'; g.beginPath(); g.ellipse(bx - 30 * u, top + 140 * u, 38 * u, 16 * u, -0.25, 0, Math.PI * 2); g.ellipse(bx + 30 * u, top + 140 * u, 38 * u, 16 * u, 0.25, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#7a3a2a'; g.lineWidth = 4 * u; g.beginPath();
    if (think) { g.moveTo(bx - 16 * u, top + 162 * u); g.lineTo(bx + 16 * u, top + 160 * u); } else g.arc(bx, top + 150 * u, 22 * u, 0.2 * Math.PI, 0.8 * Math.PI);
    g.stroke();
    g.fillStyle = 'rgba(30,26,22,0.35)'; g.beginPath(); g.ellipse(bx + 50 * u, top + 125 * u, 14 * u, 8 * u, 0.4, 0, Math.PI * 2); g.fill();
    if (think) {
      // His right hand up at his chin, and three thought dots drifting up beside his cap
      g.strokeStyle = overall; g.lineWidth = 64 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx + 165 * u, top + 300 * u); g.lineTo(bx + 60 * u, top + 200 * u); g.stroke();
      circle(bx + 40 * u, top + 180 * u, 32 * u, skin); rr(bx + 14 * u, top + 160 * u, 40 * u, 16 * u, 8 * u, skinD);
      for (let i = 0; i < 3; i++) circle(bx + (130 + i * 34) * u, top - (i * 26 - 10) * u, (8 + i * 4) * u, `rgba(242,238,228,${0.35 + 0.5 * ((Math.floor(t * 2) + i) % 3 === 0)})`);
    }
  } else if (scene === 'celica') {
    // The Celica under the work light, aquamarine pearl, pop-ups up
    R(0, 0, W, H, 'rgba(0,0,0,0.55)');
    const spot = g.createRadialGradient(cx, H * 0.78, 20 * u, cx, H * 0.78, 460 * u); spot.addColorStop(0, 'rgba(255,240,200,0.5)'); spot.addColorStop(1, 'rgba(255,240,200,0)');
    R(0, 0, W, H, spot);
    const gy = H * 0.8, k = 1.2 * u, aq = '#2f6b6e', aqL = '#4a8d90', aqD = '#1f4a4c';
    poly([[cx - 300 * k, gy - 60 * k], [cx + 300 * k, gy - 60 * k], [cx + 310 * k, gy - 100 * k], [cx + 230 * k, gy - 125 * k], [cx - 290 * k, gy - 135 * k]], aq);   // body
    poly([[cx - 290 * k, gy - 135 * k], [cx + 230 * k, gy - 125 * k], [cx + 230 * k, gy - 118 * k], [cx - 290 * k, gy - 128 * k]], aqL);                         // shoulder line
    poly([[cx - 200 * k, gy - 133 * k], [cx + 60 * k, gy - 128 * k], [cx - 10 * k, gy - 205 * k], [cx - 150 * k, gy - 208 * k]], '#16222a');                   // glass
    poly([[cx - 150 * k, gy - 208 * k], [cx - 10 * k, gy - 205 * k], [cx - 20 * k, gy - 212 * k], [cx - 145 * k, gy - 214 * k]], aqD);                           // roof
    R(cx - 92 * k, gy - 205 * k, 6 * k, 76 * k, aqD);                                                                                                             // B-pillar
    rr(cx + 175 * k, gy - 140 * k, 52 * k, 18 * k, 3 * k, '#1d2630'); rr(cx + 178 * k, gy - 138 * k, 46 * k, 10 * k, 2 * k, '#fff6d6');                        // pop-up, up
    R(cx - 300 * k, gy - 72 * k, 600 * k, 12 * k, '#1a1a1c'); rr(cx - 304 * k, gy - 118 * k, 14 * k, 22 * k, 3 * k, '#c23a2a');                              // trim, tail lamp
    for (const x of [cx - 190 * k, cx + 190 * k]) { circle(x, gy - 46 * k, 46 * k, '#141413'); circle(x, gy - 46 * k, 28 * k, '#a8adb3'); circle(x, gy - 46 * k, 8 * k, '#5a5f66'); }
    g.fillStyle = '#f2eee4'; g.font = `700 ${Math.round(56 * u)}px "Barlow Condensed", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top';
    g.fillText('1991 TOYOTA CELICA ST', cx, H * 0.08);
    g.fillStyle = '#e8c84a'; g.font = `500 ${Math.round(22 * u)}px "IBM Plex Mono", monospace`; g.fillText('A gift from Uncle Bill', cx, H * 0.08 + 66 * u);
  } else if (scene === 'atc') {
    // Lights down, one work light on the ATC
    R(0, 0, W, H, 'rgba(0,0,0,0.55)');
    const spot = g.createRadialGradient(cx, H * 0.78, 20 * u, cx, H * 0.78, 380 * u); spot.addColorStop(0, 'rgba(255,240,200,0.5)'); spot.addColorStop(1, 'rgba(255,240,200,0)');
    R(0, 0, W, H, spot); poly([[cx - 40 * u, 0], [cx + 40 * u, 0], [cx + 360 * u, H * 0.85], [cx - 360 * u, H * 0.85]], 'rgba(255,240,200,0.07)');
    const gy = H * 0.8, k = 1.15 * u;
    const balloon = (x, r) => { circle(x, gy - r, r, '#151413'); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + t * 0; R(x + Math.cos(a) * r * 0.9 - 4 * k, gy - r + Math.sin(a) * r * 0.9 - 4 * k, 8 * k, 8 * k, '#262422'); } circle(x, gy - r, r * 0.42, '#3a3836'); circle(x, gy - r, r * 0.16, '#c9c9c4'); };
    // The exhaust runs back from the engine, behind the rear wheel
    g.strokeStyle = '#8a8a86'; g.lineWidth = 10 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 40 * k, gy - 120 * k); g.lineTo(cx - 230 * k, gy - 150 * k); g.stroke();
    balloon(cx - 150 * k, 92 * k); balloon(cx + 170 * k, 92 * k);
    poly([[cx - 250 * k, gy - 150 * k], [cx - 40 * k, gy - 150 * k], [cx - 30 * k, gy - 175 * k], [cx - 230 * k, gy - 195 * k]], '#c4161c');   // rear fender
    poly([[cx + 90 * k, gy - 170 * k], [cx + 260 * k, gy - 150 * k], [cx + 255 * k, gy - 168 * k], [cx + 110 * k, gy - 200 * k]], '#c4161c');  // front fender
    rr(cx - 70 * k, gy - 150 * k, 130 * k, 80 * k, 10 * k, '#1d1c1b');                                                   // engine
    rr(cx - 10 * k, gy - 235 * k, 120 * k, 50 * k, 18 * k, '#c4161c');                                                   // tank
    rr(cx - 170 * k, gy - 220 * k, 170 * k, 28 * k, 12 * k, '#141313');                                                  // seat
    g.strokeStyle = '#c9c9c4'; g.lineWidth = 9 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + 120 * k, gy - 190 * k); g.lineTo(cx + 95 * k, gy - 300 * k); g.lineTo(cx + 55 * k, gy - 310 * k); g.stroke();
    rr(cx + 105 * k, gy - 275 * k, 46 * k, 34 * k, 10 * k, '#1d1c1b'); circle(cx + 150 * k, gy - 258 * k, 13 * k, '#fff6d6');
    g.fillStyle = '#f2eee4'; g.font = `700 ${Math.round(56 * u)}px "Barlow Condensed", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top';
    g.fillText('1981 HONDA ATC110', cx, H * 0.08);
    g.fillStyle = '#e8c84a'; g.font = `500 ${Math.round(22 * u)}px "IBM Plex Mono", monospace`; g.fillText('Your first ride', cx, H * 0.08 + 66 * u);
  }
}
function showCareer(tab = 'home') {
  if (document.pointerLockElement) document.exitPointerLock();   // (a menu: the mouse is needed)
  endDrive();
  if (!CAREER) careerLoad();
  SHOWCASE = false; document.body.classList.remove('on-title'); setMusic('menu');
  // Leaving a delivery run part way abandons it
  if (RACE !== null) { RACE = null; S.finished = true; }
  if (EVT !== null) { EVT = null; S.finished = true; }
  bigMsg('');
  for (const id of ['overlay', 'title', 'garage', 'lessons', 'check']) $(id).hidden = true;
  $('career').hidden = false;
  renderCareer(tab);
}
let CR_TAB = 'home', CR_BILL_CAR = null, CR_SELL_ASK = null;   // CR_SELL_ASK: the car whose Sell button is asking "are you sure?"
function renderCareer(tab = CR_TAB) {
  requestAnimationFrame(() => { const c = tab === 'bill' && CAREER.cars.find(x => x.uid === CR_BILL_CAR); if (c && $('crBody').querySelector('[data-gb]')) gearReadouts(rosterOf(c).body, c.parts || {}, $('crBody')); });
  CR_TAB = tab;
  crDayPut();
  $('crRep').textContent = repLevel();
  $('crMoney').textContent = fmt$(CAREER.money);
  document.querySelectorAll('#crNav button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  const titles = {home: 'My Home', market: 'Used Car Market', bill: 'Bill\'s Shop', garage: 'My Garage', races: 'Races'};
  $('crTitle').textContent = titles[tab];
  $('crBody').innerHTML = ({home: crHome, market: crMarket, bill: crBill, garage: crGarage, races: crRaces})[tab]();
  if (tab === 'bill') requestAnimationFrame(layoutRig);   // the tuning rig's arrows, once the tiles are laid out
}
function crHome() {
  const cur = CAREER.cars.find(c => c.uid === CAREER.current);
  return `<button class="cr-walk" data-act="walk3d"><b>Walk into your garage</b><span>New: your place in 3D. Walk round your cars, check them over and take one out.</span></button>
  <div class="cr-tiles">
    <button class="cr-tile" data-go="market"><b>Used Car Market</b><span>${CAREER.market.list.filter(l => !l.sold).length} cars on the lot today. Mostly rust, some potential.</span></button>
    <button class="cr-tile" data-go="bill"><b>Bill's Shop</b><span>Repairs, oil changes, paint and parts. Bill has opinions.</span></button>
    <button class="cr-tile" data-go="garage"><b>My Garage</b><span>${CAREER.cars.length ? CAREER.cars.length + (CAREER.cars.length === 1 ? ' car' : ' cars') : 'Empty. Go and buy something cheap.'}</span></button>
    <button class="cr-tile" data-go="races"><b>Races</b><span>Gino's Pizza pays cash for deliveries, and ${SERIES.length} race series run from the Three-Wheeler Scramble to the Clubman Championship.</span></button>
  </div>
  ${Object.keys(CAREER.jobs || {}).length ? '' : `<p class="cr-bill" style="margin-top:14px">You've got ${fmt$(CAREER.money)}${cur ? ' and ' + (cur.id === 'atc110' ? "Uncle Bill's old ATC110" : 'a ' + carTitle(cur)) : ' and a driving license'}. Bill's buddy Gino runs a pizza place out on the country road and is always short of drivers. "Go and earn some money with it," Bill says. "Then come back and we'll find you something with four wheels."</p>`}
  <div class="cr-row" style="margin-top:14px">
    <span class="sub" style="color:var(--ink)">${cur ? 'Current car: <b>' + carTitle(cur) + '</b>' : 'No current car yet.'}</span>
    <span class="sub">Runs today: <b style="color:var(--ink)">${CAREER.runsToday || 0} / ${DAY_MAX}</b>${canAdvance() ? '' : ` · ${DAY_MIN - (CAREER.runsToday || 0)} more before you can call it a day`}</span>
    <button class="cr-btn ghost" data-act="nextday"${canAdvance() ? '' : ' disabled'}>Next day: a new lot at the market</button>
  </div>
  ${storyCard()}
`;
}
// The seller's photo for a listing: the car side-on (its garage-card drawing) in the listing's color, on one of a few
// backdrops (a used-car lot with pennants, a front yard with a fence, a gravel lot at dusk), with a FOR SALE sign. The
// photo shows the condition: the paint fades as the body gets worse, rust bubbles along the sills and round the wheel
// arches, a rough body has a gray primer fender and a dent, and grime creeps up from the bottom.
// opt.garage: one of your own cars, photographed at home (a block wall, a pegboard of tools, an oil-stained floor), no
// FOR SALE sign; opt.seed keeps its rust spots in place as the miles go up
function marketPhoto(l, r, opt = {}) {
  const C = CARS[r.body];
  if (!C || !(C.shape || C.sideShape)) return '';
  const rnd = seeded(opt.seed ?? [...(l.id + l.miles)].reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, 7)), sh = C.shape || C.sideShape;
  const base = l.paint || r.paint || sh.paint || '#9a9fa6';
  const paint = mixHex(rustPaint(base, l.rust), '#a8a49c', (100 - l.body) / 100 * 0.35);   // rust tints it as it does on the road
  // Condition marks, drawn in the side view's own coordinates (u along the car, z up, the ground at y 92)
  const X = u => 120 + u * 46, Y = z => 92 - z * 46, rr = C.r, ax = sh.axles.length ? sh.axles : [-0.7, 0.62], marks = [];   // (a horse: its legs)
  const front = Math.max(...ax), back = Math.min(...ax);
  const nRust = Math.round(l.rust / 9);
  // On a lifted truck the body stands well above its tires: the marks go up with it (0 on anything of an ordinary height)
  const sills = sh.parts.filter(q => q[0] === 'p' && q[4] > 0.6 && q[1] < (front + back) / 2 && q[2] > (front + back) / 2).map(q => q[5]);
  const lift = sills.length && !sh.noWheels && Math.min(...sills) - rr * 1.15 > 0.25 ? Math.min(...sills) - rr * 1.15 : 0, grow = lift ? 0.1 : 0;
  // Rust round the arches sits just outside the tire (an angle over the wheel, a little beyond its radius); along the
  // sills it stays between the wheels, clear of both
  const clear = (u, z) => ax.every(a => Math.hypot(u - a, z - rr) > rr + 5.5 / 46);   // a spot is at most 4 px across its middle
  for (let k = 0, tries = 0; k < nRust && tries < 60; tries++) {
    const arch = rnd() < 0.5, a = ax[Math.floor(rnd() * ax.length)], th = Math.PI * (0.12 + rnd() * 0.76), R = rr + (6 + rnd() * 4) / 46;
    const u = arch ? a + Math.cos(th) * R : back + rnd() * (front - back), z = arch ? rr + lift * 0.45 + Math.sin(th) * R : rr * (0.9 + rnd() * 0.5) + lift;
    if (!clear(u, z)) continue;
    k++;
    marks.push(`<ellipse cx="${X(u).toFixed(1)}" cy="${Y(z).toFixed(1)}" rx="${(1.6 + rnd() * 2.4).toFixed(1)}" ry="${(1.2 + rnd() * 1.6).toFixed(1)}" fill="${rnd() < 0.5 ? '#6e3f1c' : '#94592a'}" opacity="${(0.55 + rnd() * 0.35).toFixed(2)}"/>`);
  }
  if (l.body < 55 && !sh.noWheels) {   // a fender in gray primer, and a dent in the door (not on a horse)
    marks.push(`<rect x="${X(front - rr * 1.1).toFixed(1)}" y="${Y(rr * 2.1 + lift + grow).toFixed(1)}" width="${(rr * 2.1 * 46).toFixed(1)}" height="${(rr * (lift ? 0.6 : 0.85) * 46).toFixed(1)}" fill="#8f8e88" opacity="0.8"/>`);
    marks.push(`<ellipse cx="${X((front + back) / 2 + (rnd() - 0.5) * 0.6).toFixed(1)}" cy="${Y(rr * 1.6 + lift).toFixed(1)}" rx="7" ry="3.5" fill="#000" opacity="0.18"/>`);
  }
  if (l.body < 75 && !sh.noWheels) marks.push(`<rect x="${X(back - rr * 1.6).toFixed(1)}" y="${Y(rr * 1.25 + lift + grow).toFixed(1)}" width="${((front - back + rr * 3.2) * 46).toFixed(1)}" height="${(rr * 0.6 * 46).toFixed(1)}" fill="#5a4630" opacity="${((75 - l.body) / 75 * 0.35).toFixed(2)}"/>`);
  let car = sideSvg(Object.assign({}, C, {paint, noRider: true}));   // parked: nobody on the three-wheelers
  // Framed like a photo: cropped to the vehicle and scaled to fill the space left of the sign (a small three-wheeler
  // is shot close up), never taller than the frame allows
  const parts = sh.parts.filter(q => q[4] > 0 && !riderPart(q, sh));
  const vx0 = X(Math.min(...parts.map(q => q[1]))) - 6, vx1 = X(Math.max(...parts.map(q => q[2]))) + 6, vy0 = Y(Math.max(...parts.map(q => q[6]))) - 6, vy1 = 96;
  const room = opt.garage ? 220 : 192, k = Math.min(room / (vx1 - vx0), 82 / (vy1 - vy0), 2.4), W = (vx1 - vx0) * k, H = (vy1 - vy0) * k, gy = 116, cx = (opt.garage ? 10 : 8) + (room - W) / 2;
  // With Car models: Realistic, the smooth body's side view goes over the box drawing (396-card-shots.js), framed to the
  // same box, so the marks land on it as before; until it is rendered the box drawing shows under it
  const smTop = car.parts && r.body && cosmCapable(r.body) ? cosmBuild(r.body, car.parts) : null, smTag = mktShotTag((smTop && smTop.topId) || r.body, paint, vx0, vy0, vx1 - vx0, vy1 - vy0), smReady = / href="/.test(smTag);
  if (smTag) car = car.replace(/(<svg[^>]*>)([\s\S]*)<\/svg>$/, (_, open, body) => smReady ? open + '</svg>' : `${open}<g class="sm-box">${body}</g></svg>`);
  car = car.replace(/viewBox="[^"]*"/, `viewBox="${vx0.toFixed(1)} ${vy0.toFixed(1)} ${(vx1 - vx0).toFixed(1)} ${(vy1 - vy0).toFixed(1)}"`)
    .replace('<svg ', `<svg x="${cx.toFixed(1)}" y="${(gy - (92 - vy0) * k).toFixed(1)}" width="${W.toFixed(1)}" height="${H.toFixed(1)}" `).replace(/<\/svg>$/, smTag + marks.join('') + '</svg>');
  // The backdrop
  const kind = opt.garage ? (rnd(), 3) : Math.floor(rnd() * 3), id = 'mp' + Math.floor(rnd() * 1e9);
  let back2 = '';
  if (kind === 0) {   // a used-car lot: pale sky, pennants on a line, asphalt with a painted stall line
    back2 = `<rect width="240" height="84" fill="url(#${id}s)"/><rect y="84" width="240" height="46" fill="#4a4a4c"/><rect x="6" y="122" width="228" height="2" fill="#d8d4c8" opacity="0.6"/>`
      + `<path d="M0 10 Q120 30 240 10" fill="none" stroke="#333" stroke-width="0.8"/>`
      + Array.from({length: 12}, (_, k) => { const x = 6 + k * 20, y = 10 + 20 * (1 - ((x - 120) / 120) ** 2) * 0.5; return `<path d="M${x} ${y.toFixed(1)} l8 0 l-4 9 z" fill="${['#c4302b', '#e8c84a', '#2f6fb3'][k % 3]}"/>`; }).join('')
      + `<rect x="0" y="62" width="240" height="22" fill="#b9b4a8" opacity="0.5"/>`;
  } else if (kind === 1) {   // a front yard: sky, a board fence, grass and a bit of driveway
    back2 = `<rect width="240" height="84" fill="url(#${id}s)"/>` + Array.from({length: 30}, (_, k) => `<rect x="${k * 8}" y="52" width="7" height="34" fill="${k % 2 ? '#9a7b55' : '#a8885f'}"/>`).join('')
      + `<rect y="84" width="240" height="46" fill="#5d7a3a"/><path d="M0 106 L240 100 L240 130 L0 130 Z" fill="#8c877d"/>`;
  } else if (kind === 3) {   // at home: a block wall under a shop light, a pegboard of tools, a concrete floor with an oil stain
    back2 = `<rect width="240" height="86" fill="#a39b8d"/>` + Array.from({length: 11}, (_, k) => `<path d="M0 ${k * 8 + 4}h240" stroke="#8d8577" stroke-width="0.6"/>`
      + Array.from({length: 13}, (_, j) => `<path d="M${j * 20 + (k % 2) * 10} ${k * 8 - 4}v8" stroke="#8d8577" stroke-width="0.6"/>`).join('')).join('')
      + `<rect x="14" y="14" width="96" height="44" fill="#b38a58" stroke="#7d5f3a"/>` + Array.from({length: 40}, (_, k) => `<circle cx="${18 + (k % 10) * 9.5}" cy="${18 + Math.floor(k / 10) * 10}" r="0.7" fill="#6d5230"/>`).join('')
      + `<g fill="#55595e"><rect x="22" y="22" width="2.4" height="22" rx="1"/><circle cx="23.2" cy="21" r="3"/><rect x="34" y="20" width="2" height="26"/><rect x="31" y="18" width="8" height="4"/>`
      + `<rect x="48" y="24" width="18" height="3" rx="1"/><rect x="72" y="22" width="2.2" height="24"/><path d="M84 24h14l-3 10h-8z"/></g><rect x="160" y="10" width="44" height="40" fill="#5a5e63"/><rect x="163" y="13" width="38" height="16" fill="#7a7f85"/>`
      + `<rect y="84" width="240" height="46" fill="#8a867e"/><ellipse cx="120" cy="120" rx="34" ry="5" fill="#3e3a34" opacity="0.45"/>`
      + `<ellipse cx="120" cy="0" rx="130" ry="70" fill="#fff8e0" opacity="0.18"/>`;
  } else {   // a gravel lot at dusk behind a chain-link fence
    back2 = `<rect width="240" height="84" fill="url(#${id}d)"/><rect y="84" width="240" height="46" fill="#8a8072"/>`
      + Array.from({length: 40}, () => `<circle cx="${(rnd() * 240).toFixed(0)}" cy="${(88 + rnd() * 40).toFixed(0)}" r="0.9" fill="#6a6155"/>`).join('')
      + `<g stroke="#6d6a64" stroke-width="0.5" opacity="0.8">${Array.from({length: 25}, (_, k) => `<path d="M${k * 10} 50 l12 34 M${k * 10 + 12} 50 l-12 34"/>`).join('')}</g><rect y="49" width="240" height="1.5" fill="#5a5750"/>`;
  }
  // The FOR SALE sign on a stake in front of the car
  const sign = `<g transform="translate(219 92)"><rect x="-1" y="0" width="2" height="26" fill="#6b4a2a"/><rect x="-17" y="-4" width="34" height="17" rx="1" fill="#f4f0e4" stroke="#9a948a" stroke-width="0.6"/>`
    + `<text x="0" y="5" font-size="6.2" font-weight="700" text-anchor="middle" fill="#c4302b" font-family="Arial,sans-serif">FOR SALE</text>`
    + `<text x="0" y="10.6" font-size="4.2" text-anchor="middle" fill="#333" font-family="Arial,sans-serif">${fmt$(l.price)}</text></g>`;
  return `<svg class="mkt-photo" viewBox="0 0 240 130" role="img" aria-label="Seller's photo of the ${r.name}">
    <defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb6d8"/><stop offset="1" stop-color="#dfe8ee"/></linearGradient>
    <linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b4a6e"/><stop offset="0.7" stop-color="#e09a5c"/><stop offset="1" stop-color="#f2c27e"/></linearGradient>
    <radialGradient id="${id}v" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></radialGradient></defs>
    ${back2}<ellipse cx="${cx + W / 2}" cy="${gy + 1}" rx="${(W * 0.44).toFixed(0)}" ry="4" fill="#000" opacity="0.28"/>${car}${opt.garage ? '' : sign}<rect width="240" height="130" fill="url(#${id}v)"/></svg>`;
}
// The garage holds at most this many cars; the market says so (and why a Buy button is off) instead of just graying it
// It starts with room for 10 and can be extended in My Garage, five spaces at a time, up to 30 (CAREER.garageSize)
const GARAGE_BASE = 10, GARAGE_TOP = 30;
const garageMax = () => SM3.on ? s3Spaces() + S3_BIKES : CAREER.garageSize || GARAGE_BASE;   // (the story: the storage unit's spaces)
const garageNextPrice = () => { const n = (garageMax() - GARAGE_BASE) / 5; return garageMax() >= GARAGE_TOP ? 0 : [5000, 12000, 25000, 45000][n] || 45000; };
function crMarket() {
  const full = CAREER.cars.length >= garageMax();
  const cards = CAREER.market.list.map((l, i) => {
    const r = ROSTER.find(x => x.id === l.id);
    const short = l.price - CAREER.money;
    const can = !l.sold && short <= 0 && !full;
    const label = l.sold ? 'Sold' : full ? 'Garage full' : short > 0 ? `Need ${fmt$(short)} more` : 'Buy';
    return `<div class="cr-card">
      ${marketPhoto(l, r)}
      <div class="cr-row"><span class="tier">TIER ${r.tier}</span><span class="sub">${l.miles.toLocaleString('en-US')} miles</span></div>
      <h3>${l.year || r.year} ${r.name}${l.feLabel ? ' ' + l.feLabel : ''}</h3>
      <div class="sub">${l.fe ? ENGINES[l.fe].hp : r.hp} hp · ${r.kg.toLocaleString('en-US')} kg · ${r.drive}${r.factory ? ' · ' + ENGINES[l.fe || r.body].name : ''}${l.fb === 'auto' ? ' · automatic' : ''}</div>
      <div class="sub" style="font-style:italic">${kt((CARS[r.body] || {}).blurb || '').replace(/^An? \d{4} /, `A ${l.year || r.year} `)}</div>
      ${condBars(l)}
      <div class="note">Seller: "${l.note}"</div>
      <div class="cr-row"><span class="cr-price">${fmt$(l.price)}</span>
        <button class="cr-btn" data-act="buy" data-i="${i}"${can ? '' : ' disabled'}>${label}</button></div>
    </div>`;
  }).join('');
  const fullNote = full ? `<p class="cr-bill" style="color:#e2552f">Your garage is full (${garageMax()} cars). Sell one, or extend the garage, in My Garage before buying another.</p>` : '';
  return `<p class="cr-bill">A fresh lot comes in each day. Condition is what you see; the rest is a gamble.</p>${fullNote}<div class="cr-list">${cards}</div>`;
}
// My Garage: a photo of each car at home, a star to mark favorites (car.fav; favorites always come first), and the
// order picked in the sort row (CAREER.garageSort: newest first, name, year, power, value or condition), with a
// favorites-only filter (CAREER.garageFav)
const GARAGE_SORTS = [['recent', 'Newest'], ['name', 'Name'], ['year', 'Year'], ['hp', 'Power'], ['value', 'Value'], ['cond', 'Condition']];
const condOf = car => (car.engine + car.body + (100 - car.rust)) / 3;
// My Garage's header: how full it is and the next extension
function garageRoom() {
  const max = garageMax(), price = garageNextPrice(), n = CAREER.cars.length;
  const ext = price ? `<button class="cr-btn" data-act="garageext"${CAREER.money >= price ? '' : ' disabled'}>Extend by 5 spaces · ${fmt$(price)}</button>`
    : '<span class="sub">Fully extended</span>';
  return `<div class="cr-row" style="margin:0 0 12px;gap:12px;flex-wrap:wrap"><span class="sub">Spaces: <b>${n} / ${max}</b>${n >= max ? ' · <span style="color:#e2552f">full</span>' : ''}</span>${ext}</div>`;
}
function crGarage() {
  if (!CAREER.cars.length) return garageRoom() + `<p class="cr-empty">No cars yet. The Used Car Market has plenty of cheap ones.</p>`;
  const by = CAREER.garageSort || 'recent', favOnly = !!CAREER.garageFav, hp = {};
  if (by === 'hp') for (const c of CAREER.cars) hp[c.uid] = carStats(c).hp;
  const key = {recent: c => -c.uid, name: c => carTitle(c).replace(/^\d+ /, ''), year: c => c.year || rosterOf(c).year, hp: c => -hp[c.uid], value: c => -carValue(c), cond: c => -condOf(c)}[by];
  const list = CAREER.cars.filter(c => !favOnly || c.fav).sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
  const bar = `<div class="cr-sort"><span class="lbl">Sort</span>${GARAGE_SORTS.map(([k, n]) => `<button type="button" data-act="gsort" data-sort="${k}" class="${k === by ? 'on' : ''}">${n}</button>`).join('')}
    <button type="button" data-act="gfav" class="fav${favOnly ? ' on' : ''}" style="display:inline-flex;align-items:center;gap:6px"><span style="display:inline-flex;width:14px;height:14px;color:#f0c040">${starIcon(true)}</span>Favorites only</button><span class="sub" style="margin-left:auto">${CAREER.cars.length} of 10 spaces</span></div>`;
  if (!list.length) return garageRoom() + bar + `<p class="cr-empty">No favorites yet. Tap the star on a car to make it one.</p>`;
  return garageRoom() + bar + `<div class="cr-list">${list.map(car => {
    const r = rosterOf(car), cur = CAREER.current === car.uid;
    const parts = partsList(car);
    return `<div class="cr-card"${cur ? ' style="border-color:var(--accent)"' : ''}>
      <div class="cr-photo">${marketPhoto({id: car.id, miles: 0, body: car.body, rust: car.rust, paint: car.paint || null, price: 0}, r, {garage: true, seed: car.uid * 101 + 7})}
        <button type="button" class="cr-fav${car.fav ? ' on' : ''}" data-act="fav" data-uid="${car.uid}" title="${car.fav ? 'Remove from favorites' : 'Add to favorites'}" aria-pressed="${!!car.fav}">${starIcon(car.fav)}</button></div>
      <div class="cr-row"><span class="tier">TIER ${r.tier}</span>${cur ? '<span class="tier" style="color:var(--accent);border-color:var(--accent)">IN USE</span>' : ''}<span class="sub"><span class="swatch" style="background:${paintOf(car)}"></span> ${Math.round(car.miles).toLocaleString('en-US')} miles</span></div>
      <h3>${carTitle(car)}</h3>
      <div class="sub">${r.hp} hp stock · ${r.drive} · ${Math.round(carStats(car).kg).toLocaleString('en-US')} kg${parts.length ? ' · ' + parts.join(', ') : ''}</div>
      ${condBars(car)}
      <div class="cr-row"><span class="sub">Worth about ${fmt$(carValue(car))}</span></div>
      <div class="cr-row">
        ${r.body ? `<button class="cr-btn" data-act="drive" data-uid="${car.uid}">Drive</button>` : `<button class="cr-btn" disabled>Not drivable yet</button>`}
        <button class="cr-btn ghost" data-act="bill" data-uid="${car.uid}">Take to Bill's</button>
        ${cur ? '' : `<button class="cr-btn ghost" data-act="current" data-uid="${car.uid}">Make current</button>`}
        ${CR_SELL_ASK === car.uid ? '' : `<button class="cr-btn ghost" data-act="sellask" data-uid="${car.uid}">Sell</button>`}
      </div>
      ${CR_SELL_ASK === car.uid ? `<div class="cr-row" style="flex-wrap:wrap;gap:8px"><span class="sub" style="color:#e2552f">Sell the ${carTitle(car)} for ${fmt$(carValue(car))}? It's gone for good, with its parts.</span>
        <button class="cr-btn" data-act="sell" data-uid="${car.uid}" style="background:#b8231f;color:#fff">Yes, sell it</button><button class="cr-btn ghost" data-act="sellno" data-uid="${car.uid}">Keep it</button></div>` : ''}
    </div>`;
  }).join('')}</div>`;
}
function partsList(car) {
  const p = car.parts || {}, out = [];
  const body = rosterOf(car).body, fiName = p.fi && p.fi !== 'none' ? fiListFor(body, p.engine).find(o => o[0] === p.fi) : null;
  if (p.engine && p.engine !== body && p.engine !== car.factoryEngine && ENGINES[p.engine]) out.push(ENGINES[p.engine].name + ' swap');
  if (p.box && p.box !== (car.factoryBox || factoryBox(body))) out.push(boxName(body, p.box) + ' swap');   // (factoryBox: the box this car left the factory with)
  if (fiName) out.push(fiName[1]);
  out.push(...tierNames(p, body), ...cosmNames(body, p));   // (and the cosmetic parts, 405-cosmetics.js)
  return out;
}
// Parts a car owns, so a tier bought once can be fitted again for free (in older saves, whatever is fitted counts as owned)
// Parts a car owns, so anything bought once can be fitted again for free (in older saves, whatever is fitted counts as
// owned). Forced induction is kept per kind of engine, so a turbo kit for a gas engine never turns into a diesel one.
function ownedKey(car, cat) { return cat === 'fi' ? 'fi:' + fiKindFor(rosterOf(car).body, car.parts && car.parts.engine) : cat; }
function ownedOf(car, cat) {
  car.owned = car.owned || {};
  const key = ownedKey(car, cat), p = car.parts || {};
  if (!car.owned[key]) {
    const cur = cat === 'fi' ? (p.fi || 'none') : cat === 'engine' ? p.engine : cat === 'box' ? p.box : tierOf(p[cat]);
    car.owned[key] = cur && cur !== 'none' ? [cur] : [];
  }
  return car.owned[key];
}
// Forced induction cards: an icon, a level for the color, and the gain in a few words
const FI_ICON = {none: 'intake', turbo: 'turbo', twin: 'twin', sc: 'blower', twincharge: 'twincharge'};
function fiStat(body, eng, key) {
  const t = {diesel: {none: 'Factory', turbo: '+30% torque', twin: '+45% torque', twincharge: '+20% torque'},
    factory: {none: 'Factory', turbo: '+25% power', twin: '+60% power', twincharge: '+30% power'},
    blown: {none: 'Factory', sc: '+15% power'}, dieselNA: {none: 'Factory', turbo: '+40% torque'}, electric: {none: 'Electric'},
    petrol: {none: 'Factory', turbo: '+40% power', twin: '+50% power', sc: '+30% power', twincharge: '+50% power'}}[fiKindFor(body, eng)];
  return t[key];
}
// Gearing sliders, shared by Bill's Shop and the Test Track garage. Any transmission part (stage 1 up) makes the final
// drive adjustable; the racing transmission (stage 3) makes every gear adjustable too. Each gear shows its top speed at the
// redline. resetAttr is the attribute the Reset button carries (Bill's Shop and Test Track handle it differently).
function gearPanel(body, m, resetAttr) {
  const gs = gearSet(body, m), C = CARS[body], B = baseRatios(body, boxOf(body, m)), all = PART_TIERS.transmission.tiers[tierOf(m.transmission)].custom;
  const slider = (key, val, lo, hi) => `<input type="range" data-gear="${key}" min="${lo.toFixed(2)}" max="${hi.toFixed(2)}" step="0.01" value="${val}">`;
  let rows = `<div class="gr-row"><span>Final drive</span>${slider('fd', gs.fd, C.fd * 0.6, C.fd * 1.6)}<b data-gv="fd">${gs.fd.toFixed(2)}</b><div class="gr-bar" style="visibility:hidden"></div><span></span></div>`;
  for (let g = 1; g <= gs.n; g++) rows += `<div class="gr-row"><span>Gear ${g}</span>${all ? slider(g, gs.ratios[g], B[g] * 0.7, B[g] * 1.35) : '<span></span>'}
    <b data-gv="${g}">${gs.ratios[g].toFixed(2)}</b><div class="gr-bar"><i data-gb="${g}"></i></div><span data-gs="${g}"></span></div>`;
  return `<div class="bs-gears"><div class="cr-row"><b>Gearing</b><button type="button" class="cr-btn ghost" ${resetAttr}>Reset</button></div>
    <div class="sub">${all ? 'Every gear and the final drive are yours to set.' : 'The final drive is yours to set. The racing transmission (stage 3) opens up every gear.'}
    A bigger number pulls harder and runs out of revs sooner. Speeds are at the redline.</div>${rows}</div>`;
}
// Fills in the top speed in each gear and its bar, inside root, after the panel is drawn and as a slider moves
function gearReadouts(body, m, root) {
  const gs = gearSet(body, m), E = effCar(body, m.engine), r = (cosmBuild(body, m) || {}).r1 || CARS[body].r;   // (r: on its cosmetic wheels' rolling radius, 405-cosmetics.js)
  const mph = g => E.redline * 2 * Math.PI / 60 * r / (gs.ratios[g] * gs.fd) * 2.23694;
  const top = Math.max(...Array.from({length: gs.n}, (_, i) => mph(i + 1)));
  for (let g = 1; g <= gs.n; g++) {
    const bar = root.querySelector(`[data-gb="${g}"]`), sp = root.querySelector(`[data-gs="${g}"]`);
    if (bar) bar.style.width = (mph(g) / top * 100).toFixed(1) + '%';
    if (sp) sp.textContent = Math.round(mph(g)) + ' mph';
  }
}
// A slider moved: store the value in the car's tune (m.gearTune) and refresh the readouts, without redrawing
function gearInput(e, body, m, root) {
  const key = e.target.dataset.gear, gs = gearSet(body, m);
  // Only what was moved is stored: a final drive set at stage 1 leaves the gears to whichever transmission is fitted later
  const tune = m.gearTune || (m.gearTune = {fd: gs.fd});
  if (key === 'fd') tune.fd = Number(e.target.value);
  else { if (!tune.r || Object.keys(tune.r).length !== gs.n) tune.r = Object.assign({}, gs.ratios); tune.r[key] = Number(e.target.value); }
  root.querySelector(`[data-gv="${key}"]`).textContent = Number(e.target.value).toFixed(2);
  gearReadouts(body, m, root);
}
let CR_PART_CAT = 'fi';
// The tuning rig in Bill's Shop: the car side-on, on the lift, with each tuning category in a column beside it and an
// arrow to where that part goes. rigCar gives the car's picture (its garage drawing, in its own paint) and where
// each part sits on it, in the picture's 240 x 110 frame: worked out from the wheels (circles in the drawing), the
// wheel radius for scale, and whether the engine is in the front, the middle or the back.
function rigCar(car) {
  const r = rosterOf(car), C0 = CARS[r.body];
  // (a car with a model is drawn with its cosmetic parts on, 405-cosmetics.js: its body raised or lowered, its wheels)
  const C = C0.shape ? cosmView(r.body, car.parts, car.paint || r.paint) : Object.assign({}, C0, {paint: car.paint || r.paint});
  const SH = C.shape || C.sideShape;
  let svg = SH ? sideSvg(C)
    : (document.querySelector(`[data-car="${r.body}"]`) || {closest: () => null}).closest('.car-card')?.querySelector(':scope > svg')?.outerHTML || sideSvg(C0);
  // A model's picture is cropped to the vehicle itself (sideSvg's frame fits a big car), so a little ATC fills the rig too
  if (SH) {
    const ps = SH.parts.filter(q => q[4] > 0), ends = SH.axles.length ? [Math.min(...SH.axles) - C.r, Math.max(...SH.axles) + C.r] : [];   // (a horse has no wheels)
    const u0 = Math.min(...ps.map(q => q[1]), ...ends), u1 = Math.max(...ps.map(q => q[2]), ...ends);
    const z1 = Math.max(...ps.map(q => q[6])), x0 = 120 + u0 * 46 - 10, y0 = 92 - z1 * 46 - 8;
    svg = svg.replace(/viewBox="[^"]*"/, `viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${((u1 - u0) * 46 + 20).toFixed(1)} ${(100 - y0).toFixed(1)}"`);
  }
  // The parts are placed from the wheels in the picture; a horse has none, so its hind and front legs stand in for them
  const wheels = SH && SH.noWheels ? [-0.7, 0.62].map(u => [120 + u * 46, 92 - C.r * 46, C.r * 46])
    : [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)].map(m => m.slice(1).map(Number)).sort((a, b) => a[0] - b[0]);
  const ra = wheels[0] || [60, 80, 14], fa = wheels[wheels.length - 1] || [190, 80, 14];
  const k = ra[2] / (C.r || 0.3), gy = ra[1] + ra[2];            // pixels per meter, and the ground
  const P = (x, z) => [x, gy - z * k], M = m => m * k;           // a point z meters up; m meters along the car
  const trike = C.shape && C.shape.trike, lay = trike ? 'trike' : C.mid ? 'mid' : C.rearEngine ? 'rear' : 'front';
  const engX = {front: fa[0] - M(0.4), mid: ra[0] + M(0.8), rear: ra[0] - M(0.35), trike: (ra[0] + fa[0]) / 2}[lay];
  const boxX = {front: C.drive === 'front' ? engX - M(0.25) : engX - M(1.0), mid: ra[0] + M(0.1), rear: ra[0] + M(0.25), trike: engX - M(0.2)}[lay];
  const lowZ = trike ? 0.35 : 0.45;
  return {svg, a: {
    engine: P(engX, trike ? 0.4 : 0.62), fi: P(engX + M(lay === 'front' ? -0.15 : 0.15), trike ? 0.55 : 0.9),
    ecu: P(trike ? engX + M(0.15) : lay === 'front' ? fa[0] - M(1.25) : fa[0] - M(0.9), trike ? 0.28 : 0.82),
    cooling: C.aircooled ? P(engX + M(0.25), 0.5) : P(fa[0] + M(trike ? 0.15 : 0.6), trike ? 0.6 : 0.5),
    nitrous: lay === 'front' ? P(ra[0] - M(0.35), 0.78) : P(fa[0] + M(0.3), 0.72),
    flywheel: P((engX + boxX) / 2, lowZ), box: P(boxX, lowZ - 0.12), transmission: P(boxX - M(0.12), lowZ - 0.05),
    exhaust: P(ra[0] - M(trike ? 0.45 : 0.95), 0.28), tow: P(ra[0] - M(1.1), 0.5), tires: P(fa[0], fa[2] / k),
    brakes: P(ra[0], ra[2] / k), suspension: P(fa[0], 2 * fa[2] / k + 0.08), weight: P((ra[0] + fa[0]) / 2, trike ? 0.5 : 0.75), stability: P((ra[0] + fa[0]) / 2 - M(0.1), 1.1), wheelie: P(ra[0] - M(0.6), 0.45)}};
}
// Draws the rig's arrows once the page is laid out (and again when the window changes size): from the side of each
// category tile that faces the car to its part, the chosen category's in the accent color
function layoutRig() { document.querySelectorAll('#career .bs-rig').forEach(layoutRigOne); }   // (the tuning rig and the cosmetic one)
function layoutRigOne(rig) {
  const svgOut = rig.querySelector('svg.arrows'), car = rig.querySelector('.car svg'), R = rig.getBoundingClientRect(), cr = car.getBoundingClientRect();
  const vb = car.viewBox.baseVal, sc = Math.min(cr.width / vb.width, cr.height / vb.height);
  const ox = cr.left - R.left + (cr.width - vb.width * sc) / 2 - vb.x * sc, oy = cr.top - R.top + (cr.height - vb.height * sc) / 2 - vb.y * sc;
  let paths = '';
  rig.querySelectorAll('[data-anchor]').forEach(t => {
    const [ax, ay] = t.dataset.anchor.split(',').map(Number), tr = t.getBoundingClientRect(), left = t.closest('.col').classList.contains('l');
    const x0 = (left ? tr.right : tr.left) - R.left, y0 = tr.top + tr.height / 2 - R.top, x1 = ox + ax * sc, y1 = oy + ay * sc;
    const on = t.classList.contains('on'), col = on ? 'var(--accent)' : 'rgba(225,214,190,.38)';
    paths += `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} h${left ? 12 : -12} L${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${on ? 2.2 : 1.2}" marker-end="url(#${on ? 'bsArrOn' : 'bsArr'})"/>`;
  });
  svgOut.innerHTML = `<defs><marker id="bsArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="rgba(225,214,190,.55)"/></marker>
    <marker id="bsArrOn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--accent)"/></marker></defs>` + paths;
}
addEventListener('resize', () => requestAnimationFrame(layoutRig));
// Rough figures for a career car as Bill has it set up: power (its parts and condition), cornering grip, 0-60 and the
// stop from 60. The car's real figures are loaded into CFG for a moment (then put back): 0-60 is a quick point-mass run
// through the gears on its torque curve, held to what the driven tires can put down, with a pause for each shift;
// the stop uses the same braking as the game (7.5 m/s/s on stock tires, scaled by grip).
function carStats(car) {
  const r = rosterOf(car), p = car.parts || {}, snap = Object.assign({}, CFG), keepNext = $('next').textContent;
  try {
    applyCarDefaults(r.body, p.engine); applyMods(r.body, p); applyCareerCar(car);
    const base = effCar(r.body, p.engine), cond = 0.55 + 0.45 * car.engine / 100, oil = 0.85 + 0.15 * Math.min(1, car.oil / 40);
    const hp = (CFG.hpEst || base.hp) * cond * oil, tqK = hp / base.hp;   // the torque curve scaled to the power it makes now
    const n = Object.keys(CFG.ratios).length - 1, m = CFG.mass, wb = CFG.wb, cgH = CFG.cgH ?? 0.8;
    const share = CFG.drive === 'awd' ? 1 : CFG.drive === 'front' ? CFG.b / wb : CFG.a / wb;
    const shiftT = CFG.cvt ? 0 : CFG.dct ? 0.1 : CFG.auto ? autoShiftTime() * (1 - AUTO_DIP) : 0.3, eff = DRIVE_EFF[CFG.cvt ? 'cvt' : CFG.dct ? 'dct' : CFG.auto ? 'auto' : 'manual'] * (CFG.cvt || CFG.dct || CFG.auto ? 1 : CFG.gearLoss || 1);
    // (cosmetic parts, 405-cosmetics.js: downforce on the driven wheels grows with speed, heavier wheels take more to spin up)
    const dfD = CFG.drive === 'awd' ? (CFG.dfF || 0) + (CFG.dfR || 0) : CFG.drive === 'front' ? CFG.dfF || 0 : CFG.dfR || 0, mEff = m + (CFG.mRot || 0);
    // The run carries on past 60 to the top speed: where the drag (or the rev limit in top gear) stops it
    let v = 0, t = 0, g = 1, pause = 0, acc = 0, t60 = null;
    for (let i = 0; i < 12000; i++) {
      const dt = 0.01, ratio = CFG.ratios[g] * CFG.fd, wheel = v / CFG.r * ratio * 30 / Math.PI;
      const rpm = CFG.electric ? Math.max(wheel, 1) : Math.max(wheel, Math.min(CFG.tqPeak || 3500, CFG.redline * 0.6));   // the clutch slips off the line
      const T = CFG.electric ? CFG.peakTq * (CFG.tqMul || 1) * cond * Math.min(1, (CFG.tqPeak || 7000) / rpm) : CFG.peakTq * torqueCurve(rpm) * tqK;
      const Fz = (CFG.drive === 'awd' ? m * 9.81 : m * clamp(9.81 * share + (CFG.drive === 'front' ? -1 : 1) * Math.max(0, acc) * cgH / wb, 0, 9.81)) + dfD * v * v;   // (never more than the whole car: 097)
      const F = pause > 0 ? 0 : Math.min(T * ratio * eff / CFG.r, CFG.muR * Fz * (CFG.tractionMul || 1) * launchBite(), CFG.wheelieA && isBike(CFG.body) ? CFG.mass * CFG.wheelieA * 1.05 : 1e9);   // (a bike: only as hard as keeps the front wheel near the ground)
      acc = F / mEff - (0.15 + 0.00035 * (CFG.dragMul || 1) * v * v);
      v = Math.max(0, v + acc * dt); t += dt; pause -= dt;
      if (v >= 26.82 && t60 === null) t60 = t;
      if (!CFG.electric && wheel > CFG.redline - 150 && g < n) { g++; pause = shiftT; }
      if (g === n && wheel > CFG.redline - 150 && acc < 0.05) break;   // tops out on the rev limit
      if (acc <= 0.01 && v > 3 && g === n && F > 0) break;   // flat out in top gear (not mid-shift)
    }
    const top = Math.min(v, CFG.redline * Math.PI / 30 * CFG.r / (CFG.ratios[n] * CFG.fd));   // (never past the gearing's top speed at redline)
    // (lat: what the car holds on a skidpad, about 0.93 of its tires, a little less if it pushes wide; lat100, the same
    // at 100 mph with any downforce, each axle's grip going with its load to the power 0.8 as in the game, the weaker
    // axle setting the limit)
    const lat = Math.min(CFG.muF, CFG.muR) * 0.93 * (1 - (CFG.llt || 0) * 0.25), V2 = 44.704 ** 2;
    const lat100 = lat * Math.min(Math.max(0.05, 1 + (CFG.dfF || 0) * V2 / (m * 9.81 * CFG.b / wb)) ** 0.8, Math.max(0.05, 1 + (CFG.dfR || 0) * V2 / (m * 9.81 * CFG.a / wb)) ** 0.8);
    // (the stop: the brakes work harder as downforce adds load, b(v) = brake x (1 + c v^2), so the distance from 60 is
    // ln(1 + c V^2) / (2 brake c))
    const brake = brakeBase() * (CFG.brakes ? CFG.brakes.bite : 1), c = ((CFG.dfF || 0) + (CFG.dfR || 0)) / (m * 9.81), stop = c > 1e-7 ? Math.log(1 + c * 26.82 ** 2) / (2 * brake * c) : 26.82 * 26.82 / (2 * brake);
    return {hp: Math.round(hp), nos: CFG.nosHp || 0, lat, lat100, t60, top, stop, kg: CFG.mass, kg0: CARS[r.body].mass};
  } finally {
    for (const k of Object.keys(CFG)) if (!(k in snap)) delete CFG[k];
    Object.assign(CFG, snap); $('next').textContent = keepNext;
  }
}
function statsStrip(car) {
  const st = carStats(car), kph = UNITS === 'kph';
  const tile = (lv, val, sub) => `<div class="bs-stat"><span class="lv">${lv}</span><b>${val}</b><span class="sub">${sub}</span></div>`;
  return `<div class="bs-stats">
    ${tile('POWER', st.hp + ' hp', st.nos ? `+${st.nos} hp on nitrous` : 'with its parts and condition')}
    ${tile('HANDLING', st.lat.toFixed(2) + ' g', Math.abs(st.lat100 - st.lat) > 0.004 ? `cornering grip, ${st.lat100.toFixed(2)} g at ${kph ? '160 km/h' : '100 mph'}` : 'cornering grip')}
    ${tile(kph ? '0-100 KM/H' : '0-60 MPH', st.t60 ? st.t60.toFixed(1) + ' s' : '—', `${st.t60 ? 'top speed' : 'tops out at'} ${Math.round(st.top * (kph ? 3.6 : 2.237))} ${kph ? 'km/h' : 'mph'}`)}
    ${tile(kph ? '100-0 KM/H' : '60-0 MPH', kph ? Math.round(st.stop) + ' m' : Math.round(st.stop * 3.281) + ' ft', 'braking distance')}
    ${tile('WEIGHT', Math.round(st.kg).toLocaleString('en-US') + ' kg', Math.round(st.kg * 2.20462).toLocaleString('en-US') + ' lb' + (Math.abs(st.kg - st.kg0) > 1 ? ` (${st.kg < st.kg0 ? '' : '+'}${Math.round(st.kg - st.kg0)} kg from stock)` : ''))}
  </div>`;
}
function crBill() {
  if (!CAREER.cars.length) return `<p class="cr-bill">"No car, no work. Go and buy something."</p>`;
  if (!CAREER.cars.find(c => c.uid === CR_BILL_CAR)) CR_BILL_CAR = CAREER.current || CAREER.cars[0].uid;
  const car = CAREER.cars.find(c => c.uid === CR_BILL_CAR), r = rosterOf(car), tm = tierMul(r.tier), p = car.parts || {};
  const line = BILL_LINES[(CAREER.day + car.uid) % BILL_LINES.length];
  const ic = (name, cls = '') => `<svg class="ic ${cls}"><use href="#ic-${name}"/></svg>`;
  // Workshop services: one tile each, with its condition bar
  const svc = (kind, icon, label, note, val, invert, done) => {
    const cost = repairCost(car, kind), good = invert ? 100 - val : val, g = SM3.on ? s3Gate(car, 'svc', kind) : null;   // (the story: you do it yourself)
    return `<div class="bs-tile"><div class="top">${ic(icon)}<div><b>${label}</b><div class="sub">${note}</div></div></div>
      <div class="cr-bars"><span></span><div class="cr-bar"><i style="width:${val}%;background:${condColor(good)}"></i></div><span>${Math.round(val)}%</span></div>
      <div class="cr-row"><span></span>${done ? `<span class="sub">${done === true ? 'Nothing to do' : done}</span>` : g ? s3GateHtml(g, `data-act="svc" data-kind="${kind}"`) :
        `<button class="cr-btn" data-act="svc" data-kind="${kind}"${CAREER.money >= cost ? '' : ' disabled'}>${cost ? fmt$(cost) : 'Free'}</button>`}</div></div>`;
  };
  const gp = SM3.on ? s3Gate(car, 'paint') : null;
  const paints = PAINTS.map(([name, col]) => `<button title="${name}" data-act="paint" data-col="${col || ''}" style="background:${col || r.paint}"${(car.paint || null) === col ? ' class="on"' : ''}${gp && !gp.ok ? ' disabled' : ''}></button>`).join('');
  // Tuning: each category as a tile showing what is fitted, then the chosen category's options side by side
  const eng = p.engine && p.engine !== r.body ? p.engine : r.body, engines = swapsFor(r.body);
  const fiOpts = fiListFor(r.body, p.engine), fiPrices = fiPricesFor(r.body, p.engine), fiCur = fiOpts.find(o => o[0] === p.fi) ? p.fi : 'none';
  const boxes = boxesFor(r.body), boxCur = boxOf(r.body, p);
  const cats = [{id: 'engine', name: 'Engine', icon: 'engine', level: eng === r.body ? 0 : 3, max: 0, fitted: ENGINES[eng].name}]
    .concat(boxes.length > 1 ? [{id: 'box', name: 'Transmission', icon: 'gearbox', level: boxCur === boxes[0] ? 0 : 3, max: 0, fitted: boxName(r.body, boxCur)}] : [])
    .concat([
                {id: 'fi', name: 'Forced induction', icon: fiCur === 'none' ? 'turbo' : FI_ICON[fiCur], level: fiOpts.findIndex(o => o[0] === fiCur), max: fiOpts.length - 1,
                 fitted: fiOpts.find(o => o[0] === fiCur)[1]}])
    .concat(partCatsFor(r.body, p.engine).flatMap(c => {
      if (TIRE_CATS.includes(c)) {   // one Tires tile for every kind, showing the set that is on
        const kinds = tireCatsFor(r.body, p.engine), on = tireSetsFor(r.body, p.engine).find(q => q.key === tireSetKey(p));
        return c === kinds[0] && on ? [{id: 'tires', name: kinds.length > 1 ? 'Tires' : partTiersFor(c, r.body, p.engine).name, icon: on.icon, level: on.n, max: partTiersFor(on.cat, r.body, p.engine).tiers.length - 1, fitted: on.t.name}] : [];
      }
      const T = partTiersFor(c, r.body, p.engine); return [{id: c, name: T.name, icon: T.icon, level: tierOf(p[c]), max: 3, fitted: T.tiers[tierOf(p[c])].name}]; }));
  if (!cats.find(c => c.id === CR_PART_CAT)) CR_PART_CAT = 'fi';
  const pips = (lv, max) => `<span class="pips t${lv}">${Array.from({length: max}, (_, i) => `<i class="${i < lv ? 'f' : ''}"></i>`).join('')}</span>`;
  // The rig: tiles for parts at the back of the car on the left, the front on the right, each column top to bottom
  const rig = rigCar(car), anc = id => rig.a[id] || [120, 60];
  const tile = c => `<button type="button" class="bs-cat t${c.level}${c.id === CR_PART_CAT ? ' on' : ''}" data-act="cat" data-cat="${c.id}" data-anchor="${anc(c.id).map(v => v.toFixed(1)).join(',')}">
      ${ic(c.icon)}<span class="txt"><b>${c.name}</b><span class="sub">${c.fitted}</span>${c.max ? pips(c.level, c.max) : ''}</span></button>`;
  const side = cats.map(c => ({c, x: anc(c.id)[0], y: anc(c.id)[1]})).sort((a, b) => a.x - b.x), half = Math.ceil(side.length / 2);
  const colL = side.slice(0, half).sort((a, b) => a.y - b.y), colR = side.slice(half).sort((a, b) => a.y - b.y);
  const catTiles = `<div class="bs-rig" id="bsRig"><div class="col l">${colL.map(o => tile(o.c)).join('')}</div>
    <div class="car">${rig.svg}<div class="lift"></div></div><div class="col r">${colR.map(o => tile(o.c)).join('')}</div><svg class="arrows"></svg></div>`;
  const tires = CR_PART_CAT === 'tires' ? tireFigures(r.body, p) : null;
  const kgDiff = k => { const d = ENGINES[k].kg - ENGINES[r.body].kg; return d ? ` · ${d > 0 ? '+' : ''}${d} kg` : ''; };
  const opts = CR_PART_CAT === 'engine'
    ? engines.map((k, n) => ({key: k, n: n ? Math.min(4, n) : 0, name: ENGINES[k].name + (n ? '' : ' (original)'),
        stat: `${ENGINES[k].hp} hp${ENGINES[k].diesel ? ', diesel' : ''}${kgDiff(k)}`, icon: 'engine', price: n ? swapPrice(r.body, k).total : 0,
        note: ENGINES[k].spec + '.' + (n ? ` Engine ${fmt$(swapPrice(r.body, k).engine)}, fitting ${fmt$(swapPrice(r.body, k).labor)}.` : ''), fitted: eng === k, label: n ? 'SWAP' : 'ORIGINAL'}))
    : CR_PART_CAT === 'box'
    ? boxes.map((k, n) => ({key: k, n: n ? 3 : 0, name: boxName(r.body, k) + (n ? '' : ' (factory)'), icon: 'gearbox', price: n ? boxPrice(r.body, k) * tm : 0,
        stat: k === 'dct' ? 'Shifts itself, quicker than you' : k === 'auto' ? 'Shifts itself, a little slower' : k === 'alt' ? `You shift: six gears, ${ALT_MANUAL[r.body].gears.filter(g => g < 0.95).length > 1 ? 'two overdrives' : 'one overdrive'}` : 'You shift: quicker, more fun',
        note: k === 'alt' ? ALT_MANUAL[r.body].note : k === 'manual' ? (n ? 'An aftermarket manual conversion: a clutch pedal, a shifter and a lot of fabrication.' : 'Three pedals, as it left the factory.')
          : k === 'auto' ? (n ? 'The factory automatic option: no clutch, R, N and D, and a torque converter that blunts the pull a little.' : 'As it left the factory: no clutch, R, N and D.')
          : 'The factory dual-clutch: shifts in a tenth of a second.', fitted: boxCur === k, label: n ? 'SWAP' : 'FACTORY'}))
    : CR_PART_CAT === 'fi'
    ? fiOpts.map(([v, name, note], n) => ({key: v, n, name, note, stat: fiStat(r.body, p.engine, v), icon: FI_ICON[v], price: v === 'none' ? 0 : fiPrices[v] * tm, fitted: fiCur === v}))
    : tires
    ? tires.sets.map(q => ({cat: q.cat, key: q.n, n: q.n, set: q.key, fig: q, name: q.t.name, note: q.t.note, stat: q.t.stat, icon: q.icon, price: (q.t.price || 0) * tm, fitted: tireSetKey(p) === q.key}))
    : partTiersFor(CR_PART_CAT, r.body, p.engine).tiers.map((t, n) => ({key: n, n, name: t.name, note: t.note, stat: t.stat, icon: partTiersFor(CR_PART_CAT, r.body, p.engine).icon, price: (t.price || 0) * tm, fitted: tierOf(p[CR_PART_CAT]) === n}));
  const tierCards = opts.map(o => {
    const cat = o.cat || CR_PART_CAT, have = o.n === 0 || ownedOf(car, cat).includes(o.key);
    const g = SM3.on && !o.fitted ? s3Gate(car, 'part', cat, o.key) : null;   // (the story: you fit it yourself)
    const action = o.fitted ? '<span class="bs-fitted">Fitted</span>'
      : g && !(g.lesson && g.ok) ? s3GateHtml(g, `data-act="part" data-key="${cat}:${o.key}"`)
      : have ? `<button class="cr-btn ghost" data-act="part" data-key="${cat}:${o.key}">${o.n === 0 ? 'Refit stock' : 'Fit (owned)'}</button>`
      : `<button class="cr-btn" data-act="part" data-key="${cat}:${o.key}"${CAREER.money >= o.price ? '' : ' disabled'}>${fmt$(o.price)}</button>`;
    const label = o.label || (o.n === 0 ? 'STOCK' : CR_PART_CAT === 'fi' ? 'OPTION ' + o.n : 'STAGE ' + o.n);
    // (tires) how much is left of each set you own, and what each set grips on
    const wear = o.fig && have ? `<span class="sub">${Math.round(setTread(car, o.set))}% left</span>` : '';
    const top = o.fig ? `<div class="name">${ic(o.icon)}<b>${o.name}</b></div>` : `${ic(o.icon, 'big')}<b>${o.name}</b>`;
    return `<div class="bs-tier t${o.n}${o.fitted ? ' fit' : ''}">
      <div class="cr-row"><span class="lv">${label}</span>${o.n && CR_PART_CAT !== 'engine' ? pips(o.n, CR_PART_CAT === 'fi' ? fiOpts.length - 1 : 3) : ''}</div>
      ${top}<span class="stat">${o.stat}</span>${o.fig ? tireBars(o.fig, tires.best) : ''}<span class="sub">${kt(o.note)}</span>
      <div class="cr-row" style="margin-top:auto">${action}${wear}</div></div>`;
  });
  // Tires: a key to the bars beside the stock set, then the sets under Road, Dirt and Winter (the ATC has one kind)
  const kinds = tires ? tireCatsFor(r.body, p.engine) : [];
  const tierHtml = kinds.length > 1
    ? `<div class="bs-tiers tires">${tierCards[0]}<p class="bs-tirekey">One set is on at a time: pick any of them to swap it straight on. The bars show each set's grip next to the best set on that surface for this car (100 is the best). Each set you own keeps its own tread.</p>`
      + kinds.map(c => `<h5 class="bs-grp">${TIRE_GROUPS[c]}</h5>` + tierCards.filter((h, i) => opts[i].cat === c && opts[i].n).join('')).join('') + '</div>'
    : `<div class="bs-tiers">${tierCards.join('')}</div>`;
  const gears = CR_PART_CAT === 'transmission' && tierOf(p.transmission) ? gearPanel(r.body, p, 'data-act="gearreset"') : '';
  const head = `<p class="cr-bill">${SM3.on ? s3BenchLine(car) : line}</p>
  <div class="cr-row" style="margin-bottom:6px">${SM3.on ? `<span class="sub" style="color:var(--ink)">${s3Place() === 'bills' ? 'On the lift' : 'Working on'}: <b>${carTitle(car)}</b></span><button class="cr-btn" id="s3ShopDone" type="button">Done (Esc)</button>` : `<label class="sub" style="color:var(--ink)">Car on the lift:
    <select id="crBillCar" style="margin-left:6px;font:inherit;background:var(--panel);color:inherit;border:1px solid var(--line);padding:4px">
      ${CAREER.cars.map(c => `<option value="${c.uid}"${c.uid === car.uid ? ' selected' : ''}>${carTitle(c)}</option>`).join('')}</select></label>`}
    <span class="sub">${partsList(car).length ? 'Fitted: ' + partsList(car).join(', ') : 'Bone stock'}</span></div>${SM3.on ? cartBenchLine() : ''}`;
  if (SM3.on && dcHides(car)) return head + bwBenchHtml(car) + dcBenchHtml(car);   // (it doesn't run and you don't know why: find that out first, 409-nonrunners.js)
  return head + `
  ${statsStrip(car)}
  ${SM3.on ? bwBenchHtml(car) + dcBenchHtml(car) : ''}<h4 class="bs-h">${ic('wrench')}Workshop</h4>
  <div class="bs-svc">
    ${svc('oil', 'oil', 'Oil change', 'Old oil costs power and wears the engine.', car.oil, false, car.oil >= 98)}
    ${CARS[r.body].electric ? '' : svc('fuel', 'fuel', 'Fill the tank', `Gas at ${fmt$(FUEL_PRICE)} a liter. ${Math.round(tankLeft(car))} of ${tankFor(r.body)} liters in it now.`, tankLeft(car) / tankFor(r.body) * 100, false, tankLeft(car) >= tankFor(r.body) - 0.5)}
    ${svc('patch', 'tyre', 'Patch the tires', `Plugs and patches: ${PATCH.gain}% back, up to ${PATCH.upTo}%. A set takes ${PATCH.max}; this one has ${patchesLeft(car)} left.`, treadOf(car), false, patchWhyNot(car))}
    ${svc('tires', 'tyre', 'New tires', 'A fresh set of what is fitted. Worn tires slide sooner, and in the rain much sooner.', treadOf(car), false, treadOf(car) >= 99)}
    ${svc('engine', 'engine', 'Engine rebuild', 'Back to full compression and full power.', car.engine, false, car.engine >= 100)}
    ${svc('rust', 'rust', 'Rust repair', 'Cut out the rot and weld in new metal. Stops the creaks.', car.rust, true, car.rust <= 0)}
    ${svc('body', 'body', 'Bodywork', 'Dents, cracked panels and loose trim. Stops the rattles, and puts right what a crash did to its cooling, cornering and top speed.', car.body, false, car.body >= 100)}
    <div class="bs-tile"><div class="top">${ic('paint')}<div><b>Paint</b><div class="sub">${gp ? (gp.ok ? 'Pick a color to spray it.' : `<span class="s3why">${gp.why}</span>`) : `A full respray, ${fmt$(repairCost(car, 'paint'))}.`} Rust shows through until it is repaired.</div></div></div>
      <div class="cr-paints">${paints}</div>${gp ? `<div class="cr-row"><span></span>${cartGateBtns(gp)}</div>` : ''}</div>
  </div>
  ${panelShopHtml(car)}
  <h4 class="bs-h">${ic('turbo')}Tuning parts</h4>
  ${catTiles}
  ${tierHtml}${gears}
  ${cosmShopHtml(car)}
  ${dynoShopHtml(car)}`;   // (the cosmetic mods rig, 405-cosmetics.js; the dyno and charts, 406-dyno.js)
}
// The Races tab: your reputation on top, then a sub-menu: Gino's Pizza (the deliveries) and one page per race
// category (Beginner, Amateur, Professional), each showing how many medals you hold there. The page you picked is
// remembered while the career is open.
let CR_RACE_SUB = null;
// A delivery's medal by your best time: 1 gold, 2 silver, 3 bronze, 0 none yet (or too slow)
// A delivery's medal: the time earns gold, silver or bronze, but the pizzas have to arrive in a state to match: 80% or
// better keeps any medal, 60% caps it at silver, 40% at bronze, and under 40% there is no medal at all, however fast.
// rec.place keeps the best medal earned (older saves only have a best time, judged by time alone).
const PIZZA_CAP = [[80, 1], [60, 2], [40, 3]];
const timePlace = (job, t) => (tg => t <= tg.gold ? 1 : t <= tg.silver ? 2 : t <= tg.bronze ? 3 : 0)(jobTargets(job));
const pizzaCap = pct => (PIZZA_CAP.find(([min]) => pct >= min) || [0, 0])[1];   // the best medal a run can earn with its pizzas in this state
function runPlace(job, t, pct) { const tp = timePlace(job, t), cap = pizzaCap(pct); return tp && cap ? Math.max(tp, cap) : 0; }
const jobPlace = (job, rec) => !rec ? 0 : rec.place !== undefined ? rec.place : rec.best === null || rec.best === undefined ? 0 : timePlace(job, rec.best);
function crRaces() {
  const cur = CAREER.cars.find(c => c.uid === CAREER.current), jobs = CAREER.jobs || {}, recs = CAREER.events || {}, lv = repLevel();
  if (!CAREER.recommended && earnsLetter(medalCounts())) { CAREER.recommended = true; careerSave(); }   // saves from before the letter existed
  if (!CR_RACE_SUB) CR_RACE_SUB = CAREER.recommended ? 'beginner' : 'pizza';
  const jobGot = PIZZA_JOBS.filter(job => jobPlace(job, jobs[job.id])).length;
  const subs = [{id: 'pizza', name: "Gino's Pizza", sub: `${jobGot} / ${PIZZA_JOBS.length} medals`, open: true}].concat(CATS.map(cat => {
    const evs = EVENTS.filter(e => e.series.cat === cat.id), got = evs.filter(e => recs[e.id] && recs[e.id].best && recs[e.id].best <= 3).length;
    return {id: cat.id, name: cat.name, sub: lv >= cat.level ? `${got} / ${evs.length} medals` : `Reputation level ${cat.level}`, open: lv >= cat.level};
  }));
  const nav = `<div class="cr-subnav">${subs.map(t => `<button type="button" data-act="racesub" data-sub="${t.id}" class="${t.id === CR_RACE_SUB ? 'on' : ''}${t.open ? '' : ' locked'}"><b>${t.name}</b><small>${t.sub}</small></button>`).join('')}</div>`;
  const cat = CATS.find(c => c.id === CR_RACE_SUB);
  return `<div class="cr-list" style="margin-bottom:12px">${repCard()}</div>${nav}${cat ? categoryPage(cat, cur, recs) : pizzaPage(cur, jobs)}`;
}
// Gino's deliveries, grouped by where they run: the country road, then Maple Grove
function pizzaPage(cur, jobs) {
  const card = (job, i) => {
    const rec = jobs[job.id], tg = jobTargets(job), prev = job.req ? PIZZA_JOBS.find(j => j.id === job.req) : null;
    const goldLock = job.needGold && !CAREER.ginoGift;   // downtown opens with Gino's gift
    const locked = goldLock || (prev && !(jobs[prev.id] && jobs[prev.id].runs)), today = rec && rec.paidDay === CAREER.day, place = jobPlace(job, rec);
    const km = (jobDistance(job) / 1000).toFixed(1);
    const status = goldLock ? 'Gino opens this shop for drivers with gold on all six deliveries.' : locked ? `Finish ${prev.name} first.` : !cur ? 'Buy a car first.' : today ? 'Done for today. More orders tomorrow.' : `In your ${carTitle(cur)}.`;
    return `<div class="cr-card"${locked ? ' style="opacity:0.6"' : ''}>
      <div class="cr-row"><h3>${medalIcon(place)}${job.name}</h3><span class="tier">${job.drops.length} ${job.drops.length === 1 ? 'STOP' : 'STOPS'} · ${km} KM</span></div>
      <div class="note">${job.blurb}</div>
      <div class="sub">Pays ${fmt$(job.base)} plus up to ${fmt$(job.tip)} in tips.${rec && rec.best !== null && rec.best !== undefined ? ` Your best: <b style="color:var(--ink)">${fmtClock(rec.best)}</b>.` : ''}</div>
      <div class="cr-times">${[tg.gold, tg.silver, tg.bronze].map((t, k) => `<span>${medalIcon(k + 1)}${fmtClock(t)}</span>`).join('')}</div>
      <div class="cr-row"><span class="sub">${status}</span>
        <button class="cr-btn" data-act="job" data-i="${i}"${locked || !cur || today ? ' disabled' : ''}>Take the job</button></div>
    </div>`;
  };
  const group = (title, map) => `<h4 class="bs-h" style="margin-top:4px">${title}</h4>
    <div class="cr-list" style="margin-bottom:14px">${PIZZA_JOBS.map((job, i) => (job.map || 'circuit') === map ? card(job, i) : '').join('')}</div>`;
  return `<p class="cr-bill">Gino's Pizza is short of drivers. Gino, an old friend of Bill's, pays cash for every run, and he doesn't care how rough your ride is. Beat the medal times for bigger tips, and for his recommendation. The pizzas count too: below 80% the best you can earn is silver, below 60% bronze, and below 40% no medal at all.</p>
    ${group('The country road', 'circuit')}${group('Maple Grove', 'suburb')}${group('Downtown', 'city')}`;
}
// One race category: what it is, whether it is open, and its series
function categoryPage(cat, cur, recs) {
  const open = repLevel() >= cat.level;
  const scramble = cat.id === 'beginner' && open && !atcWon() ? `<div class="cr-card" style="border-color:var(--accent);margin-bottom:12px"><div class="sub" style="color:var(--ink)"><b style="color:var(--accent)">Start with the Three-Wheeler Scramble.</b> Win both of its rounds on Uncle Bill's ATC110 and the rest of the Beginner races open up. Until then they stay locked.</div></div>` : '';
  return `<p class="cr-bill">${cat.blurb}${open ? '' : ` <b style="color:var(--bad)">Reputation level ${cat.level} needed.</b>`}</p>${scramble}
    <div class="cr-list"${open ? '' : ' style="opacity:0.55"'}>${SERIES.filter(se => se.cat === cat.id).map(se => seriesCard(se, cur, recs, seriesOpen(se))).join('')}</div>`;
}
// A job on a car in Bill's Shop: a service, a respray, or fitting a part (stock and owned parts go on free). Paid for
// unless free (the story's do-it-yourself work, where the part was bought on its own); false if it can't be afforded.
function crApplyJob(c, act, ds, free = false) {
    const r = rosterOf(c), tm = tierMul(r.tier), b = {dataset: ds};
    const pay = cost => { if (free) return true; if (CAREER.money < cost) return false; CAREER.money -= cost; return true; };
    if (act === 'svc') {
      const kind = b.dataset.kind, cost = repairCost(c, kind);
      if (kind === 'patch' && patchWhyNot(c)) return false;
      if (!pay(cost)) return false;
      if (kind === 'oil') c.oil = 100; else if (kind === 'engine') c.engine = 100; else if (kind === 'body') { c.body = 100; c.dents = []; c.dentLoss = 0; }   // (beaten out straight)
      else if (kind === 'rust') c.rust = ds.pts ? Math.max(0, c.rust - ds.pts) : 0;   // (pts: as far as the patches went, 409-diy.js)
      else if (kind === 'fuel') c.fuel = tankFor(r.body); else if (kind === 'tires') { c.tread = 100; c.patched = 0; }
      else if (kind === 'patch') { c.tread = Math.min(PATCH.upTo, treadOf(c) + PATCH.gain); c.patched = (c.patched || 0) + 1; }
    } else if (act === 'panel') return panelRepair(c, ds.kind, pay);   // (one bent panel, or all of it roughly: 321-panel-repairs.js)
    else if (act === 'paint') {
      const cost = repairCost(c, 'paint'), col = b.dataset.col || null;
      if ((c.paint || null) === col || !pay(cost)) return false;
      c.paint = col;
    } else {
      // Stock and parts already owned go on for free; anything else is bought, kept, and fitted
      const [cat, raw] = b.dataset.key.split(':'), val = cat === 'fi' || cat === 'engine' || cat === 'box' ? raw : Number(raw);
      c.parts = c.parts || {};
      // Tires: whatever is on counts as owned before it comes off (older saves list a set only once it is asked for)
      const tire = TIRE_CATS.includes(cat);
      if (tire) for (const k of TIRE_CATS) { const L = ownedOf(c, k), on = tierOf(c.parts[k]); if (on && !L.includes(on)) L.push(on); }
      const owned = ownedOf(c, cat), stock = val === 'none' || val === 0 || val === r.body || (cat === 'box' && val === factoryBox(r.body));
      const wasOn = tireSetKey(c.parts), bought = !stock && !owned.includes(val);
      if (!stock && !owned.includes(val)) {
        const price = cat === 'engine' ? swapPrice(r.body, val).total : cat === 'box' ? boxPrice(r.body, val) * tm : (cat === 'fi' ? fiPricesFor(r.body, c.parts.engine)[val] : partTiersFor(cat, r.body, c.parts.engine).tiers[val].price) * tm;
        if (!pay(price)) return false;
        if (!free) c.partsSpent = (c.partsSpent || 0) + price;
        owned.push(val);
      }
      if (cat === 'engine') {
        // A different kind of engine (diesel, factory turbo, plain gas) takes different forced induction
        const before = fiKindFor(r.body, c.parts.engine);
        if (val === r.body) delete c.parts.engine; else c.parts.engine = val;
        if (fiKindFor(r.body, c.parts.engine) !== before) c.parts.fi = 'none';
      } else if (cat === 'box') { if (val === factoryBox(r.body)) delete c.parts.box; else c.parts.box = val; }
      else if (tire) fitTires(c.parts, cat, val);
      else c.parts[cat] = val;
      const nowOn = tireSetKey(c.parts);
      if (nowOn !== wasOn) {   // a different set of tires: it goes on as worn as it came off (new only if just bought)
        const kept = c.treads || (c.treads = {});
        kept[wasOn] = treadOf(c); c.tread = bought ? 100 : kept[nowOn] ?? 100; delete kept[nowOn];
        const pat = c.patches || (c.patches = {});   // (and as many times patched)
        pat[wasOn] = c.patched || 0; c.patched = bought ? 0 : pat[nowOn] || 0; delete pat[nowOn];
      }
    }
    return true;
}
// One click handler for everything on the career screens
$('career').addEventListener('click', e => {
  const tabBtn = e.target.closest('[data-tab]'), go = e.target.closest('[data-go]');
  if (tabBtn) return renderCareer(tabBtn.dataset.tab);
  if (go) return renderCareer(go.dataset.go);
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  if (b.dataset.act === 'walk3d') return gwEnter();
  const act = b.dataset.act, uid = Number(b.dataset.uid), car = CAREER.cars.find(c => c.uid === uid);
  // Selling asks first: Sell shows the question on that car's card; anything else clicked puts it away
  if (act === 'sellask') { CR_SELL_ASK = uid; return renderCareer('garage'); }
  if (act === 'sellno') { CR_SELL_ASK = null; return renderCareer('garage'); }
  if (act !== 'sell') CR_SELL_ASK = null;
  if (act === 'story') return replayStory(b.dataset.story);
  if (act === 'racesub') { CR_RACE_SUB = b.dataset.sub; return renderCareer('races'); }
  if (act === 'nextday') { if (!canAdvance()) return; advanceDay(); }
  else if (act === 'buy') {
    const l = CAREER.market.list[Number(b.dataset.i)];
    if (l.sold || CAREER.money < l.price || CAREER.cars.length >= garageMax()) return;
    CAREER.money -= l.price; l.sold = true;
    const c = {uid: CAREER.nextUid++, id: l.id, year: l.year || rosterOf(l).year, engine: l.engine, body: l.body, rust: l.rust, oil: l.oil, miles: l.miles, paint: null, parts: {fi: 'none'}, partsSpent: 0};
    if (l.feLabel) c.label = l.feLabel;
    if (l.fe) { c.parts.engine = l.fe; c.factoryEngine = l.fe; c.owned = {engine: [l.fe]}; }   // it came with this engine, so it is owned
    if (l.fb) { c.parts.box = l.fb; c.factoryBox = l.fb; }   // and with this transmission (the V6 Grand Am's automatic)
    if (l.paint) c.paint = l.paint;   // the color in the listing photo
    if (l.tread !== undefined) c.tread = l.tread;
    if (l.fuelPct !== undefined) c.fuel = +(tankFor(rosterOf(l).body) * l.fuelPct / 100).toFixed(1);
    CAREER.cars.push(c); CAREER.bought = true;
    if (!CAREER.current) CAREER.current = c.uid;
    careerSave(); return careerGo('garage');   // (the first purchase has a word from Bill)
  }
  else if (act === 'sell' && car && CR_SELL_ASK === uid) { CR_SELL_ASK = null; CAREER.money += carValue(car); CAREER.cars = CAREER.cars.filter(c => c !== car); if (CAREER.current === uid) CAREER.current = CAREER.cars[0]?.uid || null; }
  else if (act === 'current' && car) CAREER.current = uid;
  else if (act === 'fav' && car) car.fav = !car.fav;
  else if (act === 'gsort') CAREER.garageSort = b.dataset.sort;
  else if (act === 'gfav') CAREER.garageFav = !CAREER.garageFav;
  else if (act === 'garageext') { const p = garageNextPrice(); if (p && CAREER.money >= p) { CAREER.money -= p; CAREER.garageSize = garageMax() + 5; } }
  else if (act === 'bill' && car) { CR_BILL_CAR = uid; careerSave(); return renderCareer('bill'); }
  else if (act === 'drive' && car) { careerSave(); return careerDrive(car); }
  else if (act === 'job') { careerSave(); return careerRace(Number(b.dataset.i)); }
  else if (act === 'event') { careerSave(); return careerEvent(Number(b.dataset.i)); }
  else if (act === 'cat') { CR_PART_CAT = b.dataset.cat; return renderCareer('bill'); }
  else if (act === 'gearreset') { const c = CAREER.cars.find(x => x.uid === CR_BILL_CAR); if (c.parts) delete c.parts.gearTune; }
  else if (act === 'svc' || act === 'part' || act === 'paint' || act === 'panel') { if (crApplyJob(CAREER.cars.find(x => x.uid === CR_BILL_CAR), act, b.dataset) === false) return; }
  careerSave(); renderCareer();
});
$('career').addEventListener('change', e => {
  if (e.target.id === 'crBillCar') { CR_BILL_CAR = Number(e.target.value); renderCareer('bill'); }
  if (e.target.dataset.gear) careerSave();
});
// Gear sliders: store the new ratio and update the readouts as the slider moves, without redrawing the page
$('career').addEventListener('input', e => {
  if (!e.target.dataset.gear) return;
  const car = CAREER.cars.find(c => c.uid === CR_BILL_CAR);
  car.parts = car.parts || {};
  gearInput(e, rosterOf(car).body, car.parts, $('crBody'));
});
// (The career's own button left the home menu on 2026-12-29, the story being the focus: its screens stay, since the story
// uses the same shop, market and cars. Its save, pt-career, is kept and still exported.)

// Driving an owned car: its parts, its tired engine, old oil and its paint (with rust showing through) all come along
function careerDrive(car) {
  CAREER_CAR = car; LESSON = null; RACE = null; EVT = null; TT_MAP = 'circuit';
  chooseCar(rosterOf(car).body);
}
function applyCareerCar(car) {
  const r = rosterOf(car);
  // A worn engine and old oil both cost power
  CFG.tqMul *= 0.85 + 0.15 * Math.min(1, car.oil / 40);   // old oil costs power (engine condition is applied live)
  // Paint, with rust showing through in proportion to how bad it is
  CFG.paint = rustPaint(paintOf(car), car.rust);
  // A battered body rattles and a rusty one creaks: nothing until about 90% body, then more and more
  CFG.rattle = clamp((Math.max(0, 90 - car.body) * 0.9 + car.rust * 0.6) / 100, 0, 1);
  CFG.rust = car.rust / 100;
  CFG.oilBurn = car.engine < 60 ? (60 - car.engine) / 60 : 0;   // a tired engine burns oil
  // A tired body flexes and a rusty one more so: the car turns in a little lazier (up to 12% at 0% body, 8% at full
  // rust) and grips a touch less (up to 3% and 4%), which shows in its braking too
  const bodyLoss = clamp((90 - car.body) / 90, 0, 1), rustLoss = clamp(car.rust / 100, 0, 1);
  const flex = 1 - 0.12 * bodyLoss - 0.08 * rustLoss, hold = 1 - 0.03 * bodyLoss - 0.04 * rustLoss;
  CFG.Cf *= flex; CFG.Cr *= flex; CFG.muF *= hold; CFG.muR *= hold;
  CFG.power = `about ${Math.round((CFG.hpEst || r.hp) * (0.55 + 0.45 * car.engine / 100) * (0.85 + 0.15 * Math.min(1, car.oil / 40)))} hp`;
  CFG.modNames = partsList(car);
}
// Miles add up while you drive a career car; oil wears out with them, and old oil wears the engine
function careerTick(dt) {
  if (!CAREER_CAR || S.finished || $('career').hidden === false) return;
  // The tank and the tires carry over from drive to drive
  if (!CFG.electric) CAREER_CAR.fuel = +S.fuel.toFixed(3);
  CAREER_CAR.tread = +S.tread.toFixed(2);
  const mi = Math.abs(S.v) * dt / 1609.34;
  if (mi <= 0) return;
  CAREER_CAR.miles += mi;
  CAREER_CAR.oil = Math.max(0, CAREER_CAR.oil - mi * 2.5);        // about 40 miles of oil life in game terms
  if (CAREER_CAR.oil < 25) damageEngine(mi * 0.6 * (1 - CAREER_CAR.oil / 25));
  CAREER_CAR._unsaved = (CAREER_CAR._unsaved || 0) + mi;
  if (CAREER_CAR._unsaved > 0.2) { CAREER_CAR._unsaved = 0; careerSave(); }
}
function mixHex(a, b, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

