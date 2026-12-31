/* ---------- the radio ---------- */
// The car radio (2026-12-23): six stations of original music, composed for the game and played by its own synthesized
// band, so it needs no internet and no audio files. The band is 373 (instruments, song compiler, RadioPlayer) and the
// stations and songs are 374 (R_STATIONS); both are copies of radio-lab/src, so change them there first.
// A tap of B (action 'radio') tunes to the next station, past the last one is off, and holding it switches the radio
// off. A station is always on the air: the clock says which song it is on and where in it, so tuning in lands you part
// way through one, and coming back to it later finds it further along. Between songs comes the station's jingle, with a
// line from its host (the browser's own voice; Settings > Radio > Hosts). The station you were on is remembered
// (SETTINGS.radioSt, -1 off) and comes back on at the next drive.
delete SETTINGS.radioList;   // (the list of internet stations the first version of the radio kept)
const RADIO = {ac: null, p: null, vol: null, st: -1, song: null, holdT: 0, held: false, preview: -1, dj: null};
const radioVol = () => (SETTINGS.radioVol ?? 50) / 100;
const radioName = s => `${s.name} ${s.freq}`;
const radioSt = () => R_STATIONS[SETTINGS.radioSt] ? SETTINGS.radioSt : -1;
// What a station is playing right now, and how far into it: its songs in turn, each after a jingle, round and round
const radioShow = s => s.show || (s.show = s.songs.flatMap(x => [s.ident, x]));
function radioOnAir(s) {
  const L = radioShow(s), total = L.reduce((a, x) => a + rCompile(x).len, 0);
  let t = (Date.now() / 1000 + s.freq * 37) % total;
  for (let i = 0; i < L.length; i++) { const n = rCompile(L[i]).len; if (t < n) return {i, song: L[i], t}; t -= n; }
  return {i: 0, song: L[0], t: 0};
}
// Its own audio context, made at the first listen and suspended whenever the radio is not heard
function radioInit() {
  if (RADIO.ac) return true;
  const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return false;
  const c = RADIO.ac = new Ctx(), lim = c.createDynamicsCompressor();
  lim.threshold.value = -3; lim.ratio.value = 20; lim.attack.value = 0.002;
  RADIO.vol = c.createGain(); RADIO.vol.gain.value = 0;
  RADIO.vol.connect(lim); lim.connect(c.destination);
  RADIO.p = new RadioPlayer(c, RADIO.vol);
  return true;
}
// The B key during a drive
function radioTune(step) {
  let i = radioSt();
  i = i < 0 ? (step > 0 ? 0 : R_STATIONS.length - 1) : i + step;
  if (i >= R_STATIONS.length || i < 0) i = -1;   // past the last station: off
  SETTINGS.radioSt = i; saveSettings();
  sfx('switch');
  if (i < 0) log('Radio off.');
  else {
    const s = R_STATIONS[i], a = radioOnAir(s);
    log(`Radio: ${radioName(s)} (${s.genre})${a.song === s.ident ? '' : `, playing "${a.song.title}" by ${a.song.by}`}. Tap {k:radio} for the next, hold it to switch off.`, 'ok');
  }
  radioStep();
}
function radioOff() { if (radioSt() < 0) return; SETTINGS.radioSt = -1; saveSettings(); sfx('switch'); log('Radio off.'); radioStep(); }
function radioKeyDown() {
  RADIO.held = true; RADIO.holdUsed = false;
  clearTimeout(RADIO.holdT);
  RADIO.holdT = setTimeout(() => { if (RADIO.held) { RADIO.holdUsed = true; radioOff(); } }, 500);
}
function radioKeyUp() {
  if (!RADIO.held) return;
  RADIO.held = false; clearTimeout(RADIO.holdT);
  if (!RADIO.holdUsed) radioTune(1);
}
// Is the car's radio heard right now, and how loud: full in the cockpit, a little less from the cameras outside, faint
// on foot beside the parked car, nothing in menus, rooms, the Studio or the title
function radioLevel() {
  if (document.hidden) return 0;
  const menus = !$('title').hidden || !$('garage').hidden || !$('lessons').hidden || !$('career').hidden;
  if (menus || SHOWCASE || STUDIO || (typeof GW !== 'undefined' && GW.on)) return 0;
  const intro = $('intro'); if (intro && !intro.hidden) return 0;
  if (S.finished) return 0.5;
  if (PAUSED) return 0.3;
  if (WK.on) return 0.2;
  return VIEW === 'cockpit' ? 1 : 0.7;
}
// The host's line over the jingle. Cutscenes speak through the same browser voice, so never cut one of those off
function radioSpeak(s, lv) {
  if (SETTINGS.radioDj === 'off' || !window.speechSynthesis || INTRO || speechSynthesis.speaking || !voxReady()) return;
  try {
    const u = new SpeechSynthesisUtterance(s.lines[Math.floor(Math.random() * s.lines.length)]);
    const v = voxFor('dj:' + s.id); if (v) u.voice = v;
    u.pitch = s.dj.pitch; u.rate = s.dj.rate; u.volume = clamp(1.6 * radioVol() * SETTINGS.volume / 100 * lv, 0, 1);
    u.onend = u.onerror = () => { if (RADIO.dj === u) RADIO.dj = null; };
    RADIO.dj = u; speechSynthesis.speak(u);
  } catch (e) { RADIO.dj = null; }
}
function radioHush() { if (RADIO.dj && !INTRO) speechSynthesis.cancel(); RADIO.dj = null; }
// Run ten times a second on its own clock (the frame loop stops in menus): start, stop, feed and level the music
function radioStep() {
  let st = -1, lv = 0;
  if (RADIO.preview >= 0 && !$('settings').hidden) { st = RADIO.preview; lv = 1; }
  else { RADIO.preview = -1; lv = radioLevel(); if (lv > 0) st = radioSt(); }
  if (st < 0) {
    if (RADIO.st < 0) return;
    RADIO.st = -1; RADIO.song = null; radioHush();
    RADIO.p.stop(0.08);
    clearTimeout(RADIO.sleepT); RADIO.sleepT = setTimeout(() => { if (RADIO.st < 0) RADIO.ac.suspend(); }, 400);
    return;
  }
  if (!radioInit()) return;
  const c = RADIO.ac, p = RADIO.p, s = R_STATIONS[st];
  if (c.state !== 'running') { c.resume().catch(() => {}); if (RADIO.st === st) return; }
  if (st !== RADIO.st) { RADIO.st = st; RADIO.song = null; radioHush(); p.stop(); }
  if (c.state !== 'running') return;
  // the songs run about 0.11-0.17 RMS; at the default volumes this puts them at about 0.06, under the engine
  RADIO.vol.gain.setTargetAtTime(radioVol() * (SETTINGS.volume / 100) * lv, c.currentTime, 0.05);
  if (RADIO.song && p.pos <= p.comp.len) { p.tick(); return; }
  // Something new to play: what is on the air, or after a song that just ended the next thing in the show
  let a = radioOnAir(s);
  if (RADIO.song) {
    const L = radioShow(s), next = (RADIO.at + 1) % L.length;
    if (a.i !== next || a.t < 3) a = {i: next, song: L[next], t: 0};
  }
  if (!p.ready(a.song, a.t)) return;   // (its first sounds are rendered on another thread; a moment of silence, no dropped frames)
  RADIO.at = a.i; RADIO.song = a.song;
  p.play(a.song, a.t);
  if (a.song === s.ident && a.t < 2) radioSpeak(s, lv);
}
setInterval(radioStep, 100);

// Settings > Radio (its tab in 290 draws the volume and hosts rows, then this): the stations, each with a Listen button
function radioGroups() {
  const on = radioSt();
  return setGroup('Stations', `<p class="set-note">${kt('{k:radio} steps through them in this order, then off. The one your car is tuned to is marked.')}</p><div class="rad-list">` +
    R_STATIONS.map((s, i) => `<div class="rad-st${i === on ? ' on' : ''}"><b>${s.freq}</b><div><span>${s.name}</span><small>${s.genre}. ${s.tag}. Your host: ${s.dj.name}.</small></div>` +
      setButton(`data-rad="${i}"`, RADIO.preview === i ? 'Stop' : 'Listen', RADIO.preview === i ? ' on' : '') + '</div>').join('') + '</div>');
}
$('settings').addEventListener('click', e => {
  const b = e.target.closest('[data-rad]'); if (!b) return;
  const i = Number(b.dataset.rad);
  RADIO.preview = RADIO.preview === i ? -1 : i;
  radioStep();
  const y = $('setRows').scrollTop; renderSettings(); $('setRows').scrollTop = y;
});
