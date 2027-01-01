/* ---------- Test Track timed runs and ghosts ---------- */
// Pick a number of laps in the Test Track garage and the drive becomes a timed run on that map: a standing start with
// the race lights, the laps counted through the checkpoints like a race (EVT is -1 and RX.ev is made by ttRunEvent),
// and your line recorded 20 times a second from green (RX.rec: x, y, heading and race progress). At the finish it can be
// saved as a ghost file: the car, its exact parts and setup (the mods the drive used), its paint, the map, the laps,
// the times and the recording. Loading one in the garage (GHOST) offers a ghost race: the same car with the same parts
// on the same map, against a see-through copy of that run, with the gap shown live. Timed runs need a loop map.
const wxNow = () => wxChanging() ? 'change' : !TT_RAIN ? 'dry' : TT_SNOW ? 'snow' : 'rain';
let TT_LAPS = 1, TT_MODE = 'free', TT_RAIN = false, TT_SNOW = false, TT_TIME = 'day', GHOST = null, GHOST_RACE = false, TT_USED = null, LAST_RUN = null;
const GHOST_DT = 0.05;
const LOOP_MAPS = ['circuit', 'short', 'plot', 'dirt', 'mx', 'coyote', 'rally', 'forest', 'notch', 'coast', 'oval', 'airfield', 'pass', 'night', 'trail', ...Object.keys(RACEWAYS), ...Object.keys(OFFROAD)];   // tracks for timed runs (Old Notch Road is point to point)
const RACE_MAPS = LOOP_MAPS.filter(m => !OPEN_MAPS.includes(m));   // races with other cars need a loop
const MAP_NAMES = {circuit: 'Circuit', short: 'Club circuit', plot: 'Parking lot', dirt: 'Dirt course', mx: 'Motocross track', coyote: 'Coyote Hills bike park', rally: 'Rally stage', forest: 'Forest stage', oval: 'Speedway', airfield: 'Airfield', pass: 'Mountain pass', night: 'Midnight City', freeway: 'Freeway', trail: 'Boulder Canyon', coast: 'Coast Highway'};
for (const k in OFFROAD) MAP_NAMES[k] = OFFROAD[k].name;
for (const k in RACEWAYS) MAP_NAMES[k] = RACEWAYS[k].name;
const ttRunOn = () => TT_MODE === 'street' || TT_MODE === 'battle' || (TT_MODE === 'timed' && LOOP_MAPS.includes(TT_MAP));
function ttRunEvent() {
  if (DAILY) return dailyEvent();   // (the daily challenge: 372-daily.js)
  if (MP_RACE) return {id: 'mprace', mp: true, map: MP_RACE.map, laps: MP_RACE.laps, prize: 0, rain: MP_RACE.rain, tod: MP_RACE.tod, name: 'Online race', series: {name: 'Multiplayer', solo: true}};
  if (TT_MODE === 'battle' && !GHOST_RACE) return dbTestEvent();   // (403-drift-battles.js)
  if (TT_MODE === 'street' && !GHOST_RACE) return {id: 'ttstreet', ttStreet: true, map: TT_MAP, laps: TT_LAPS, prize: 0, rain: TT_RAIN ? 1 : 0, snow: TT_SNOW, tod: TT_TIME, name: 'Race',
    series: {name: 'Test Track', skill: 0.82, bikes: isBike(TT_USED && TT_USED.id), pool: (r, me) => isBike(TT_USED && TT_USED.id) ? isBike(r.body) && !!CARS[r.body].dirtBike === !!CARS[TT_USED.id].dirtBike && (h => r.hp > h * 0.6 && r.hp < h * 1.7)(ROSTER.find(q => q.body === TT_USED.id).hp) : OFFROAD[TT_MAP] || TT_MAP === 'trail' ? Math.abs(r.tier - me.tier) < 2 && (isTrucky(r) || CARS[r.body].drive === 'awd') && !CARS[r.body].trikeTips : r.tier === me.tier && !CARS[r.body].trikeTips}};   // (the off-road trails: trucks, SUVs and anything with four driven wheels)   // (on a motorcycle you race motorcycles of its size)
  const map = GHOST_RACE && GHOST ? GHOST.map : TT_MAP, laps = OPEN_MAPS.includes(map) ? 1 : GHOST_RACE && GHOST ? GHOST.laps : TT_LAPS;   // (a point-to-point road is one run, end to end)
  return {id: 'ttrun', ghostRun: true, map, laps, prize: 0, rain: GHOST_RACE && GHOST ? GHOST.rain || 0 : TT_RAIN ? 1 : 0, snow: GHOST_RACE && GHOST ? !!GHOST.snow : TT_SNOW, tod: GHOST_RACE && GHOST ? GHOST.tod || 'day' : TT_TIME, name: GHOST_RACE ? 'Ghost race' : OPEN_MAPS.includes(map) ? 'Timed run: end to end' : `Timed run: ${laps} ${laps === 1 ? 'lap' : 'laps'}`,
    series: {name: 'Test Track', solo: true}};
}
const carLabel = id => { const r = ROSTER.find(x => x.body === id); return r ? `${r.year} ${r.name}` : CARS[id].name; };
// What is fitted, in words, for the ghost panel and the briefing
function modsText(id, m) {
  const out = [];
  if (m.engine && m.engine !== id && ENGINES[m.engine]) out.push(ENGINE_INFO[m.engine] ? ENGINE_INFO[m.engine][0] + ' swap' : m.engine + ' swap');
  if (m.box && m.box !== factoryBox(id)) out.push(boxName(id, m.box));
  if (fiOf(m) && fiOf(m) !== 'none') out.push(fiOf(m).replace(/^\w/, c => c.toUpperCase()));
  for (const c of partCatsFor(id, m.engine)) { const t = tierOf(m[c]); if (t) out.push(partTiersFor(c, id, m.engine).tiers[t].name); }
  out.push(...cosmNames(id, m));   // (the cosmetic parts, 405-cosmetics.js)
  return out.length ? out.join(', ') : 'Stock';
}
// Where the ghost was at time t, between its samples
function ghostPose(g, t) {
  const n = g.x.length - 1, f = Math.min(n, t / g.dt), i = Math.min(n - 1, Math.floor(f)), k = f - i;
  if (n < 1) return {x: g.x[0], y: g.y[0], h: g.h[0], hz: 0, gu: 0};
  // (both ends in the air, so a ghost does not smear its way up from the ground)
  const air = g.z && g.a && g.z[i] > 0.02 ? {hz: g.z[i] + (g.z[i + 1] - g.z[i]) * k, gu: g.a[i] + (g.a[i + 1] - g.a[i]) * (g.z[i + 1] > 0 ? k : 0)} : {hz: 0, gu: 0};
  if (g.w && (g.w[i] || g.w[i + 1])) air.wh = g.w[i] + (g.w[i + 1] - g.w[i]) * k;
  if (g.l && g.t && g.z && (g.l[i] || g.l[i + 1])) Object.assign(air, {hz: g.z[i] + (g.z[i + 1] - g.z[i]) * k, gu: 0, tilt: g.l[i] + wrapA(g.l[i + 1] - g.l[i]) * k || 1e-6, tv: g.t[i] + (g.t[i + 1] - g.t[i]) * k});
  return Object.assign({x: g.x[i] + (g.x[i + 1] - g.x[i]) * k, y: g.y[i] + (g.y[i + 1] - g.y[i]) * k, h: g.h[i] + wrapA(g.h[i + 1] - g.h[i]) * k}, air);
}
// How far behind the ghost you are (seconds, negative ahead): when did the ghost reach the point you are at now?
function ghostGap() {
  const g = RX.ghost, p = RX.prog;
  if (p <= 0) return null;
  if (p >= g.p[g.p.length - 1]) return RX.t + (RX.pen || 0) - g.time;
  let lo = 0, hi = g.p.length - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (g.p[mid] < p) lo = mid + 1; else hi = mid; }
  const a = Math.max(0, lo - 1), f = g.p[lo] > g.p[a] ? (p - g.p[a]) / (g.p[lo] - g.p[a]) : 0;
  return RX.t + (RX.pen || 0) - (a + f * (lo - a)) * g.dt;
}
function ghostBriefing(ev) {
  if (ev.daily) return dailyBriefing(ev);
  const g = RX.ghost;
  return `<p>${mapLabel(ev)}, on your own against the clock. Standing start on green: moving off early costs 3 seconds.${ev.rain ? (isSnowEv(ev) ? ' <b>It is snowing.</b>' : ' <b>It is raining.</b>') : ''}</p>
    ${g ? `<p><b>The ghost:</b> ${g.driver ? g.driver + ', ' : ''}${fmtRun(g.time)} in the ${carLabel(g.car)} (${modsText(g.car, g.mods)}). It is the see-through car; the white ring on the map. Same car, same parts.</p>`
        : '<p>Your line is recorded. At the finish you can save it as a ghost file and send it to someone to race.</p>'}
    <p>Pass the three checkpoints each lap. Cutting the course costs the time it saves and a little more; running off and losing time costs nothing extra. Esc or Backspace pauses.</p>`;
}
const fmtRun = t => `${fmtClock(t)}.${String(Math.floor(t * 100 % 100)).padStart(2, '0')}`;
function finishTimedRun() {
  S.nos = false; S.finished = true; RX.done = RX.t + RX.jump + (RX.pen || 0); bigMsg('');
  const ev = RX.ev, laps = RX.lapTimes.map((t, k) => t - (k ? RX.lapTimes[k - 1] : 0)), g = RX.ghost;
  LAST_RUN = {format: 'pickup-trial-ghost', v: 1, date: new Date().toISOString().slice(0, 10), driver: (SETTINGS.driverName || '').slice(0, 24),
    car: TT_USED.id, mods: TT_USED.mods, paint: CFG.paint, map: ev.map, laps: ev.laps, rain: ev.rain || 0, snow: !!(ev.rain && ev.snow), tod: ev.tod || 'day', time: +RX.done.toFixed(3), lapTimes: laps.map(t => +t.toFixed(3)),
    jump: RX.jump, pen: +(RX.pen || 0).toFixed(2), dt: GHOST_DT, x: RX.rec.x, y: RX.rec.y, h: RX.rec.h, p: RX.rec.p, z: RX.rec.z, a: RX.rec.a, l: RX.rec.l.length ? RX.rec.l : undefined, t: RX.rec.t.length ? RX.rec.t : undefined, w: RX.rec.w.length ? RX.rec.w : undefined};
  if (ev.daily) return dailyFinish(LAST_RUN);
  const gl = g ? g.lapTimes : null;
  const rows = laps.map((t, k) => `<tr><td>${OPEN_MAPS.includes(ev.map) ? 'Start to finish' : 'Lap ' + (k + 1)}</td><td style="text-align:right">${fmtRun(t)}</td>${gl ? `<td style="text-align:right;color:var(--dim)">${gl[k] !== undefined ? fmtRun(gl[k]) : ''}</td><td style="text-align:right;color:${gl[k] !== undefined && t <= gl[k] ? 'var(--ok)' : 'var(--bad)'}">${gl[k] !== undefined ? (t <= gl[k] ? '−' : '+') + Math.abs(t - gl[k]).toFixed(2) : ''}</td>` : ''}</tr>`).join('');
  const verdict = g ? (RX.done < g.time ? `<p style="color:var(--ok)"><b>You beat the ghost by ${(g.time - RX.done).toFixed(2)} s!</b></p>` : `<p style="color:var(--bad)"><b>The ghost wins by ${(RX.done - g.time).toFixed(2)} s.</b></p>`) : '';
  $('overlay').querySelector('.lbl').textContent = 'Test Track';
  showOverlay(`${ev.name}: ${fmtRun(RX.done)}`,
    `${verdict}<table class="cr-table" style="margin-bottom:10px">${gl ? '<tr><td></td><td style="text-align:right">You</td><td style="text-align:right;color:var(--dim)">Ghost</td><td></td></tr>' : ''}${rows}</table>
     ${g && g.car !== TT_USED.id ? `<p style="color:var(--dim)">The ghost drove a ${carLabel(g.car)} · ${modsText(g.car, g.mods)}</p>` : ''}
     <p>${carLabel(TT_USED.id)} · ${modsText(TT_USED.id, TT_USED.mods)}${RX.jump ? ' · includes 3 s for the jump start' : ''}${RX.pen ? ` · includes ${penText()}` : ''}</p>
     <p>Save this run as a ghost file and send it to a friend: they load it in the Test Track garage and race it, in your car with your parts or in any car they like.</p>
     <p style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" id="ghSave">Save ghost file</button><button type="button" id="ghRace" style="background:transparent;color:inherit;border:1px solid var(--line)">Race this ghost</button><button type="button" id="ghGarage" style="background:transparent;color:inherit;border:1px solid var(--line)">Back to the garage</button></p>`,
    'Run again', () => reset());
  $('ghSave').onclick = () => saveGhost(LAST_RUN, $('ghSave'));
  $('ghRace').onclick = () => { GHOST = LAST_RUN; GHOST_RACE = true; EVT = -1; ttDrive(GHOST.car); };
  $('ghGarage').onclick = () => { GHOST = GHOST || LAST_RUN; showGarage(); };
}
// A ghost file is plain JSON, downloaded with a name that says what it is
// On the hosted page (a claude.ai artifact) a page cannot download files itself: the viewer's own "downloads" prompt saves
// it (they confirm the name). Opened as a plain file, it downloads as usual. btn (optional) says how it went
async function saveGhost(run, btn) {
  const name = `ghost-${run.car}-${run.map}-${run.laps}lap-${fmtRun(run.time).replace(/[:.]/g, '-')}.json`;
  if (window.claude && typeof window.claude.use === 'function') {
    const dl = await window.claude.use('downloads').catch(() => null);
    if (dl) {
      try { await dl.save({filename: name, data: JSON.stringify(run)}); if (btn) btn.textContent = 'Ghost file saved'; }
      catch (e) { if (btn) btn.textContent = e && e.code === 'declined' ? 'Not saved' : 'Saving is not available here'; }
      return;
    }
  }
  const url = URL.createObjectURL(new Blob([JSON.stringify(run)], {type: 'application/json'}));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
// Reading a ghost file: it has to be one of ours, for a car and a loop map this game has, with a sane recording.
// The mods are copied field by field, keeping only plain values, so a file can never carry anything else.
function readGhost(text) {
  const o = JSON.parse(text), num = a => Array.isArray(a) && a.length > 1 && a.length < 200000 && a.every(v => typeof v === 'number' && isFinite(v));
  if (!o || o.format !== 'pickup-trial-ghost') throw new Error('That is not a @GAME@ ghost file.');
  if (!CARS[o.car] || !LOOP_MAPS.includes(o.map)) throw new Error('This ghost is for a car or map this version of the game does not have.');
  if (!(o.laps >= 1 && o.laps <= 20) || !(o.time > 0) || !num(o.x) || !num(o.y) || !num(o.h) || !num(o.p) || o.x.length !== o.y.length) throw new Error('This ghost file is damaged.');
  const mods = {};
  for (const [k, v] of Object.entries(o.mods || {})) {
    if (['string', 'number', 'boolean'].includes(typeof v)) mods[k] = v;
    else if (v && typeof v === 'object') mods[k] = JSON.parse(JSON.stringify(v));
  }
  if (mods.engine && !swapsFor(o.car).includes(mods.engine)) delete mods.engine;
  return {format: o.format, rain: o.rain ? 1 : 0, snow: !!(o.rain && o.snow), tod: ['morning', 'day', 'evening', 'night'].includes(o.tod) ? o.tod : 'day', car: o.car, mods, paint: /^#[0-9a-f]{6}$/i.test(o.paint) ? o.paint : null, map: o.map, laps: Math.round(o.laps), time: +o.time,
    lapTimes: (o.lapTimes || []).filter(t => typeof t === 'number'), driver: typeof o.driver === 'string' ? o.driver.slice(0, 24) : '', date: typeof o.date === 'string' ? o.date.slice(0, 10) : '',
    dt: o.dt > 0.01 && o.dt < 1 ? o.dt : GHOST_DT, x: o.x, y: o.y, h: o.h, p: o.p,
    z: num(o.z) && o.z.length === o.x.length ? o.z : null, a: num(o.a) && o.a.length === o.x.length ? o.a : null,
    l: num(o.l) && o.l.length === o.x.length ? o.l : null, t: num(o.t) && o.t.length === o.x.length ? o.t : null, w: num(o.w) && o.w.length === o.x.length ? o.w : null};   // (older ghosts have no air time: they stay on the ground)
}
// A run of the mountain pass from before its start line moved (2027-01-01): it can still be watched, but not raced
const ghostOldStart = g => g.map === 'pass' && Math.hypot(g.x[0] - PASS_ROUTE[0][0], g.y[0] - PASS_ROUTE[0][1]) > 100;
function renderGhostInfo(err) {
  const box = $('ghostInfo');
  if (err) { updateTTSetup(); box.innerHTML = `<div class="row"><span style="color:var(--bad)">${err}</span><button type="button" data-gh="clear">OK</button></div>`; return; }
  updateTTSetup();
  if (!GHOST) { box.innerHTML = ''; return; }
  const g = GHOST;
  box.innerHTML = `<div class="row"><span><b>Ghost loaded:</b> ${g.driver ? g.driver + ' · ' : ''}${fmtRun(g.time)} · ${MAP_NAMES[g.map]}, ${g.laps} ${g.laps === 1 ? 'lap' : 'laps'}${g.rain ? (g.snow || g.map === 'pass' ? ', snow' : ', rain') : ''}<br>
    <small style="color:var(--dim)">${carLabel(g.car)} · ${modsText(g.car, g.mods)}${g.date ? ' · ' + g.date : ''}</small></span>
    <span style="display:flex;gap:8px"><button type="button" class="go" data-gh="race">Race the ghost</button><button type="button" data-gh="clear">Clear</button></span></div>
    <small style="color:var(--dim)">Race the ghost uses its own car and parts. To race it in something else, pick a car below.</small>`;
}
$('runPick').addEventListener('click', e => {
  const b = e.target.closest('[data-laps]');
  if (b) { TT_LAPS = Number(b.dataset.laps); document.querySelectorAll('#runPick [data-laps]').forEach(x => x.classList.toggle('on', Number(x.dataset.laps) === TT_LAPS)); document.querySelectorAll('#streetPick [data-laps]').forEach(x => x.classList.toggle('on', Number(x.dataset.laps) === TT_LAPS)); }
});
$('streetPick').addEventListener('click', e => { const b = e.target.closest('[data-laps]'); if (b) { TT_LAPS = Number(b.dataset.laps); document.querySelectorAll('#runPick [data-laps], #streetPick [data-laps]').forEach(x => x.classList.toggle('on', Number(x.dataset.laps) === TT_LAPS)); } });
// The garage's steps: the mode shows only its own options (a ghost race hides the car list, since the ghost picks the
// car), a timed run grays out the tracks that are not loops, and the hints say what the choices mean
function updateTTSetup() {
  document.querySelectorAll('#modePick [data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === TT_MODE));
  document.querySelectorAll('.tt-mode').forEach(d => { d.hidden = d.dataset.for !== TT_MODE; });
  document.querySelectorAll('#wxPick [data-wx]').forEach(b => b.classList.toggle('on', b.dataset.wx === wxNow()));
  const timed = TT_MODE === 'timed', street = TT_MODE === 'street' || (TT_MODE === 'online' && MP_ROOM && MP_ROOM.kind === 'race');
  // ghost: the ghost picks the track, weather and time; joined to someone else's online room, the host does
  const joined = TT_MODE === 'online' && NET && NET.status === 'on' && !NET.host, ghost = TT_MODE === 'ghost' || joined;
  const battle = TT_MODE === 'battle', okMaps = battle ? ['drift'] : street ? RACE_MAPS : LOOP_MAPS;
  if (battle && TT_MAP !== 'drift') { TT_MAP = 'drift'; document.querySelectorAll('#mapPick button').forEach(x => x.classList.toggle('on', x.dataset.map === TT_MAP)); }
  if ((timed || street) && !okMaps.includes(TT_MAP)) { TT_MAP = 'circuit'; document.querySelectorAll('#mapPick button').forEach(x => x.classList.toggle('on', x.dataset.map === TT_MAP)); }
  document.querySelectorAll('#mapPick [data-map]').forEach(b => { const off = ((timed || street || battle) && !okMaps.includes(b.dataset.map)) || ghost; b.classList.toggle('off', off); b.title = off ? (ghost ? 'The ghost picks the track' : street ? 'Races need a loop track' : 'Timed runs need a loop track') : ''; });
  document.querySelectorAll('#wxPick button').forEach(b => { b.classList.toggle('off', ghost || b.dataset.wx === 'change' && !wxCanChange()); });   // (changing weather: free drives by yourself only, 091)
  // Time of day: the ghost picks it too; Midnight City is always night
  const fixedTime = ghost || TT_MAP === 'night' || TT_MAP === 'nightR' || TT_MAP === 'freeway';
  document.querySelectorAll('#todPick [data-tod]').forEach(b => { b.classList.toggle('on', b.dataset.tod === TT_TIME && !fixedTime); b.classList.toggle('off', fixedTime); });
  $('todHint').textContent = joined ? 'The host picks the time of day.' : ghost ? 'The ghost picks the time of day.' : fixedTime ? 'Midnight City and the freeway are always night.' : TOD[TT_TIME].hint;
  $('mapHint').textContent = joined ? 'The host picks the track.' : ghost ? 'The ghost picks the track.' : battle ? 'Drift battles are held at the drift park.' : street ? 'Races need a loop track: the towns are free drive only, and Old Notch Road and the Coast Highway are for timed runs.' : timed ? 'Timed runs and ghosts need a loop track, or Old Notch Road or the Coast Highway (one run, end to end): the training lot and the towns are free drive only.' : TT_MAP === 'world' ? 'The whole county: towns, mountains and every track, joined by country roads. Free drive only.' : '';
  $('mapHint').hidden = !$('mapHint').textContent;
  const pass = TT_MAP === 'pass';
  $('wxHint').textContent = joined ? 'The host picks the weather.' : ghost ? 'The ghost picks the weather.' : wxChanging() ? WX_HINT : TT_RAIN && (TT_SNOW || pass) ? (TT_SNOW ? 'Snow everywhere: roughly a third of the grip on road tires. Winter tires bite best, studs better still; sport tires and slicks slide.' : 'Snow on the mountain pass: about half the grip on road tires. Winter tires bite best, studs better still; sport tires and slicks slide.') : TT_RAIN ? 'About a quarter less grip and longer stops. Slicks are treacherous.' : (pass ? 'Rain falls as snow up on the mountain pass.' : 'Clear skies.');
  // In a ghost race the car list stays: by default you race in the ghost's own car (the Race the ghost button), but any
  // car below can race it instead, with your own Test Track setup. Hidden until a ghost is loaded.
  const noCars = TT_MODE === 'ghost' && !GHOST;
  netRoomSend();   // hosting online: tell the room about a new track, weather or time
  for (const id of ['carHead', 'carBar']) $(id).hidden = noCars;
  document.querySelector('#garage .cars').hidden = noCars;
}
$('modePick').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) { TT_MODE = b.dataset.mode; updateTTSetup(); } });
$('wxPick').addEventListener('click', e => { const b = e.target.closest('[data-wx]'); if (b && !b.classList.contains('off')) { TT_WXC = b.dataset.wx === 'change'; TT_RAIN = b.dataset.wx !== 'dry' && !TT_WXC; TT_SNOW = b.dataset.wx === 'snow'; updateTTSetup(); } });
$('todPick').addEventListener('click', e => { const b = e.target.closest('[data-tod]'); if (b && !b.classList.contains('off')) { TT_TIME = b.dataset.tod; updateTTSetup(); } });
$('ghostLoadBtn').addEventListener('click', () => $('ghostFile').click());
$('drvName').value = SETTINGS.driverName || '';
$('drvName').addEventListener('input', e => { SETTINGS.driverName = e.target.value.trim().slice(0, 24); saveSettings(); $('netName').value = SETTINGS.driverName; });
$('ghostFile').addEventListener('change', e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  if (f.size > 8e6) return renderGhostInfo('That file is too big to be a ghost.');
  f.text().then(t => { const g = readGhost(t); if (ghostOldStart(g)) throw new Error('This ghost starts from the mountain pass\'s old start line, so it can\'t be raced. The Studio can still play it.'); GHOST = g; renderGhostInfo(); }).catch(err => { GHOST = null; renderGhostInfo(err instanceof SyntaxError ? 'That file could not be read as a ghost.' : err.message); });
});
$('ghostInfo').addEventListener('click', e => {
  const b = e.target.closest('[data-gh]');
  if (!b) return;
  if (b.dataset.gh === 'clear') { GHOST = null; renderGhostInfo(); }
  else if (b.dataset.gh === 'race' && GHOST) { GHOST_RACE = true; EVT = -1; ttDrive(GHOST.car); }
});
