/* ---------- the radio ---------- */
// Internet radio in the car (2026-12-23). A tap of B (action 'radio') tunes to the next station, holding it switches
// the radio off. The stations are live streams played by one <audio> element; nothing goes through the game's own
// Web Audio graph, since most stations do not allow that (CORS), so the level is set on the element itself, from the
// radio's volume and the game's sound volume, quieter outside the car. The list is SETTINGS.radioList (unset: the
// presets below); Settings > Radio adds stations found in the Radio Browser directory (radio-browser.info, a free,
// open list of the world's stations) and removes them. The station you were on is remembered (SETTINGS.radioSt, -1
// off) and comes back on at the next drive. A live stream is dropped while it is not heard (src cleared), so coming
// back to it is live again, not minutes behind.
// (each one checked to play over https on 2026-12-23; SomaFM's streams refused the test network, so they were left out)
const RADIO_PRESETS = [
  {n: 'Radio Paradise', g: 'Eclectic: rock, world, electronic', u: 'https://stream.radioparadise.com/mp3-128'},
  {n: 'Radio Paradise Rock', g: 'Rock old and new', u: 'https://stream.radioparadise.com/rock-128'},
  {n: 'RdMix Classic Rock', g: 'Classic rock from the 70s to the 90s', u: 'https://cast1.torontocast.com:4610/stream'},
  {n: 'Heart 80s', g: '80s hits', u: 'https://media-ssl.musicradio.com/Heart80sMP3'},
  {n: '100 Greatest Heavy Metal', g: 'Metal', u: 'https://cast1.torontocast.com:4660/stream'},
  {n: 'KEXP Seattle', g: 'Indie and alternative', u: 'https://kexp.streamguys1.com/kexp160.aac'},
  {n: 'West Coast', g: '90s G-funk and hip-hop', u: 'https://r.bgp.rodeo/listen/west_coast/radio.mp3'},
  {n: 'WWOZ New Orleans', g: 'Jazz, blues and funk', u: 'https://wwoz-sc.streamguys1.com/wwoz-hi.mp3'},
  {n: 'Classic Vinyl HD', g: 'Standards and swing from the 30s to the 50s', u: 'https://icecast.walmradio.com:8443/classic'},
  {n: 'Smooth Chill', g: 'Chill-out', u: 'https://media-ssl.musicradio.com/ChillMP3'},
  {n: 'Radio Paradise Mellow', g: 'Easy listening', u: 'https://stream.radioparadise.com/mellow-128'}
];
const RADIO_HOSTS = ['de1.api.radio-browser.info', 'nl1.api.radio-browser.info', 'at1.api.radio-browser.info'];
const RADIO = {el: null, url: null, want: null, warned: null, holdT: 0, held: false, q: '', results: null, busy: false, err: '', preview: null};
const radioList = () => Array.isArray(SETTINGS.radioList) ? SETTINGS.radioList : RADIO_PRESETS;
const radioVol = () => (SETTINGS.radioVol ?? 50) / 100;
// On an https page only https streams can play (a browser blocks the rest as mixed content)
const radioUrlOk = u => typeof u === 'string' && (/^https:\/\//.test(u) || (location.protocol !== 'https:' && /^http:\/\//.test(u)));
function radioEl() {
  if (RADIO.el) return RADIO.el;
  const a = RADIO.el = new Audio();
  a.preload = 'none';
  a.addEventListener('playing', () => { RADIO.warned = null; });
  a.addEventListener('error', () => {
    if (!RADIO.url || RADIO.warned === RADIO.url) return;
    RADIO.warned = RADIO.url;
    const st = radioList().find(s => s.u === RADIO.url);
    if (window.claude && typeof window.claude.use === 'function') log(`The radio can't reach the internet on this page. Play at ${PLAY_URL} to listen.`, 'bad');
    else log(`No signal from ${st ? st.n : 'that station'}. Tap {k:radio} for the next one.`, 'bad');
  });
  return a;
}
// Tuning: from the B key during a drive
function radioTune(step) {
  const L = radioList();
  if (!L.length) { log('No stations: add some in Settings, Radio.'); return; }
  let i = SETTINGS.radioSt ?? -1;
  i = i < 0 ? (step > 0 ? 0 : L.length - 1) : i + step;
  if (i >= L.length || i < 0) i = -1;   // past the last station: off
  SETTINGS.radioSt = i; saveSettings();
  sfx('switch');
  radioAnnounce();
  radioStep();
}
function radioOff() { if ((SETTINGS.radioSt ?? -1) < 0) return; SETTINGS.radioSt = -1; saveSettings(); sfx('switch'); log('Radio off.'); radioStep(); }
function radioAnnounce() {
  const L = radioList(), i = SETTINGS.radioSt ?? -1;
  if (i < 0 || !L[i]) { log('Radio off.'); return; }
  log(`Radio ${i + 1}/${L.length}: ${L[i].n}${L[i].g ? ' (' + L[i].g + ')' : ''}. Tap {k:radio} for the next, hold it to switch off.`, 'ok');
}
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
// Run four times a second on its own clock (the frame loop stops in menus): start, stop and level the stream
function radioStep() {
  let url = null, lv = 0;
  if (RADIO.preview && !$('settings').hidden) { url = RADIO.preview; lv = 1; }
  else {
    RADIO.preview = null;
    const L = radioList(), i = SETTINGS.radioSt ?? -1;
    lv = radioLevel();
    if (i >= 0 && L[i] && lv > 0) url = L[i].u;
  }
  if (url && !radioUrlOk(url)) url = null;
  const a = url || RADIO.el ? radioEl() : null;
  if (!a) return;
  if (url !== RADIO.url) {
    RADIO.url = url;
    if (url) { a.src = url; a.play().catch(() => {}); }
    else { a.pause(); a.removeAttribute('src'); a.load(); }
  } else if (url && a.paused && !a.error) a.play().catch(() => {});
  // a stream sits around 0.2-0.3 RMS at full volume, far louder than the game: 0.55 of it puts the music under the engine
  a.volume = clamp(0.55 * radioVol() * (SETTINGS.volume / 100) * lv, 0, 1);
}
setInterval(radioStep, 250);

// Settings > Radio (its tab in 290 draws the volume row, then these): the station list (listen, move up, remove) and a
// search of the Radio Browser directory
const radEsc = s => String(s || '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
function radioGroups() {
  const L = radioList(), on = SETTINGS.radioSt ?? -1;
  const st = (s, i, btns) => `<div class="rad-st${i === on ? ' on' : ''}"><b>${i < 0 ? '' : i + 1}</b><div><span>${radEsc(s.n)}</span><small>${radEsc(s.g)}</small></div>${btns}</div>`;
  const hear = (u, i, act) => setButton(`data-rad="${act}:${i}"`, RADIO.preview === u ? 'Stop' : 'Listen', RADIO.preview === u ? ' on' : '');
  const art = window.claude && typeof window.claude.use === 'function';
  return (art ? `<p class="set-note" style="color:var(--bad)">The radio needs the internet, which this page blocks. Play at <a href="${PLAY_URL}" target="_blank" rel="noopener">${PLAY_URL}</a> to listen.</p>` : '') +
    setGroup('Your stations', `<p class="set-note">${kt('{k:radio} steps through them in this order, then off. The one playing is marked.')}</p><div class="rad-list">` +
      (L.map((s, i) => st(s, i, hear(s.u, i, 'listen') + setButton(`data-rad="up:${i}"${i ? '' : ' disabled'}`, 'Up') + setButton(`data-rad="del:${i}"`, 'Remove'))).join('') || '<p class="set-note">No stations yet: find some below.</p>') + '</div>',
      setButton('data-rad="reset"', 'Reset')) +
    setGroup('Find a station', '<p class="set-note">Thousands of stations from around the world, by name, genre or place (from radio-browser.info, a free directory). Listen before you add one: not every station plays.</p>' +
      `<form class="rad-find" id="radFind"><input type="text" id="radQ" placeholder="jazz, country, Tokyo, BBC…" value="${radEsc(RADIO.q)}" maxlength="60" autocomplete="off"><button type="submit" class="set-btn">${RADIO.busy ? 'Searching…' : 'Search'}</button></form>` +
      (RADIO.err ? `<p class="set-note" style="color:var(--bad)">${radEsc(RADIO.err)}</p>` : '') +
      (RADIO.results ? '<div class="rad-list">' + (RADIO.results.map((s, i) => { const have = L.some(x => x.u === s.u);
        return st(s, -1, hear(s.u, i, 'hear') + setButton(`data-rad="add:${i}"${have ? ' disabled' : ''}`, have ? 'Added' : 'Add')); }).join('') || '<p class="set-note">Nothing found that plays here.</p>') + '</div>' : ''));
}
function radioRenderSettings() { if (!$('settings').hidden && SET_TAB === 'radio') { const y = $('setRows').scrollTop; renderSettings(); $('setRows').scrollTop = y; } }
// A change to the list: make it the player's own copy first, and keep the station that is on the same one
function radioEdit(fn) {
  const L = radioList().map(s => Object.assign({}, s)), cur = L[SETTINGS.radioSt ?? -1];
  fn(L);
  SETTINGS.radioList = L;
  SETTINGS.radioSt = cur ? L.indexOf(cur) : -1;
  saveSettings(); radioRenderSettings();
}
async function radioSearch(q) {
  q = q.trim(); RADIO.q = q; if (!q) return;
  RADIO.busy = true; RADIO.err = ''; radioRenderSettings();
  const qs = 'limit=40&hidebroken=true&order=clickcount&reverse=true';
  let found = null;
  for (const host of RADIO_HOSTS) {
    try {
      // by name and by tag (genre), together
      const get = p => fetch(`https://${host}/json/stations/search?${p}=${encodeURIComponent(q)}&${qs}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
      const [a, b] = await Promise.all([get('name'), get('tag')]);
      found = [...a, ...b]; break;
    } catch (e) {}
  }
  RADIO.busy = false;
  if (!found) { RADIO.err = "Couldn't reach the station directory. Check your connection and try again."; RADIO.results = null; radioRenderSettings(); return; }
  const seen = new Set();
  RADIO.results = found.filter(s => {
    const u = s.url_resolved || s.url;
    if (!radioUrlOk(u) || /\.m3u8|\.pls|\.m3u(\?|$)/i.test(u) || !/^(MP3|AAC|AAC\+|OGG)$/i.test(s.codec || '') || seen.has(u)) return false;
    seen.add(u); return true;
  }).sort((x, y) => (y.clickcount || 0) - (x.clickcount || 0)).slice(0, 25).map(s => ({
    n: String(s.name || 'Station').trim().slice(0, 60),
    g: [s.country, String(s.tags || '').split(',').slice(0, 3).join(', '), s.bitrate ? s.bitrate + ' kbps' : ''].filter(Boolean).join(' · ').slice(0, 90),
    u: s.url_resolved || s.url
  }));
  radioRenderSettings();
}
$('settings').addEventListener('click', e => {
  const b = e.target.closest('[data-rad]'); if (!b) return;
  const [act, n] = b.dataset.rad.split(':'), i = Number(n), L = radioList();
  const listen = u => { initAudio(); RADIO.preview = RADIO.preview === u ? null : u; radioStep(); radioRenderSettings(); };
  if (act === 'listen' && L[i]) listen(L[i].u);
  else if (act === 'hear' && RADIO.results && RADIO.results[i]) listen(RADIO.results[i].u);
  else if (act === 'add' && RADIO.results && RADIO.results[i]) radioEdit(L2 => L2.push(Object.assign({}, RADIO.results[i])));
  else if (act === 'del') radioEdit(L2 => L2.splice(i, 1));
  else if (act === 'up' && i > 0) radioEdit(L2 => L2.splice(i - 1, 0, L2.splice(i, 1)[0]));
  else if (act === 'reset') { const cur = L[SETTINGS.radioSt ?? -1]; delete SETTINGS.radioList; const j = cur ? RADIO_PRESETS.findIndex(s => s.u === cur.u) : -1; SETTINGS.radioSt = j; saveSettings(); radioRenderSettings(); }
});
$('settings').addEventListener('submit', e => { if (e.target.id !== 'radFind') return; e.preventDefault(); radioSearch($('radQ').value); });
$('settings').addEventListener('input', e => { if (e.target.id === 'radQ') RADIO.q = e.target.value; });
