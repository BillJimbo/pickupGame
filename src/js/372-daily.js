/* ---------- the daily challenge ---------- */
// One car, one track and three times to beat, the same for everyone on the same date. No server: the days are written out
// ahead in DAILY_LIST (371, made by tools/daily-bake.mjs), each with the time the scripted driver took, and the medals are
// shares of that. A day belongs to the player's own calendar and ends at their midnight, so nobody's changes mid-evening.
// The run is a timed run (370: EVT -1, RX.ev.ghostRun) with this day's own car, parts, track and weather: DAILY holds them,
// ttRunEvent and chooseCar ask it first, and endDrive clears it. Nothing of the garage's (TT_*, MODS, GHOST) is touched.
// The card is a second page of the Driving School's screen (#lessons), so Esc, a controller, the music and the sounds
// already treat it as a menu.
let DAILY = null;   // the challenge being driven: {day, car, map, laps, tod, wx, kit, mods, sec, ghost}
// The parts a day can have: winter tires for snow, all-terrain or rally tires for dirt, a mild tune
const DAILY_KITS = {'-': {}, w: {winter: 1}, d: {dirt: 1}, g: {dirt: 3}, s: {exhaust: 1, ecu: 1, tyres: 1, suspension: 1}};
const DAILY_MEDALS = [['Gold', 1.04, '🥇'], ['Silver', 1.12, '🥈'], ['Bronze', 1.25, '🥉']];
const DAILY_KEY = 'pt-daily', DAILY_GHOST = 'pt-daily-ghost';   // (the ghost stays on this device and out of save files: it is only good for a day)

// ---- Which day it is, and what is on
const dailyDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dailyNum = day => Math.round((Date.parse(day) - Date.parse(DAILY_FROM)) / 864e5);
const dailyBack = (day, n) => new Date(Date.parse(day) - n * 864e5).toISOString().slice(0, 10);
const dailyWhen = (day, o = {month: 'short', day: 'numeric'}) => new Date(day + 'T12:00:00').toLocaleDateString('en-US', o);
function dailyFor(day) {
  const n = DAILY_LIST.length;
  for (let k = 0; k < n; k++) {   // (a car or track the game no longer had would be passed over)
    const [car, map, laps, tod, wx, kit, sec] = DAILY_LIST[(((dailyNum(day) + k) % n) + n) % n].split(' ');
    if (CARS[car] && LOOP_MAPS.includes(map)) return {day, car, map, laps: +laps, tod, wx, kit, mods: DAILY_KITS[kit] || {}, sec: +sec, ghost: null};
  }
  return null;
}
const dailyTimes = D => DAILY_MEDALS.map(m => Math.ceil(D.sec * m[1] * 10) / 10 + 1e-6);   // (a hair over, so 81.6 is never shown as 81.59)
// 3 gold, 2 silver, 1 bronze, 0 none. A time counts as it is shown, to the hundredth
const dailyMedal = (D, t) => { const i = dailyTimes(D).findIndex(m => Math.floor(t * 100) <= Math.round(m * 100)); return i < 0 ? 0 : 3 - i; };
const dailyLeft = () => { const n = new Date(), m = Math.max(1, Math.ceil((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 6e4)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
const dailyWx = D => D.wx === 'dry' ? '' : isSnowEv({rain: 1, snow: D.wx === 'snow', map: D.map}) ? 'snow' : 'rain';
const dailyPlace = D => [MAP_NAMES[D.map], `${D.laps} ${D.laps === 1 ? 'lap' : 'laps'}`, dailyWx(D) || 'dry', D.tod === 'day' ? 'midday' : D.tod].join(', ');

// ---- What you have done: {v: 1, d: {day: [best time, runs finished]}}
function dailySave() {
  let o = null; try { o = JSON.parse(saveRead(DAILY_KEY)); } catch (e) {}
  const d = {}, was = o && typeof o.d === 'object' && o.d || {};
  for (const k of Object.keys(was)) if (/^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(was[k]) && was[k][0] > 0 && isFinite(was[k][0])) d[k] = [+was[k][0], Math.max(1, +was[k][1] || 1)];
  return {v: 1, d};
}
// Days in a row with a finished run, up to today (or yesterday, while today's is still to do)
function dailyStreak(d, today) {
  let n = 0, k = d[today] ? 0 : 1;
  while (d[dailyBack(today, k)]) { n++; k++; }
  return n;
}
function dailyGhost(D) {
  try { const o = JSON.parse(localStorage.getItem(DAILY_GHOST)); if (o && o.day === D.day && o.run.car === D.car && o.run.map === D.map && o.run.laps === D.laps) { const g = readGhost(JSON.stringify(o.run)); return ghostOldStart(g) ? null : g; } } catch (e) {}
  return null;
}

// ---- The home menu's line and the card
function dailyHomeBtn() {
  const D = dailyFor(dailyDay()); if (!D) { $('dailyBtn').hidden = true; return; }
  const q = dailySave().d[D.day], m = q ? dailyMedal(D, q[0]) : 0;
  $('hmDaily').textContent = `${MAP_NAMES[D.map]}${dailyWx(D) ? ` in the ${dailyWx(D)}` : ''} · ${carLabel(D.car)}`;
  $('hmDailyGot').textContent = q ? `${m ? DAILY_MEDALS[3 - m][2] + ' ' : ''}${fmtRun(q[0])}` : 'Not driven yet';
}
let DAILY_SHOWN = '';
function dailyOpen() {
  endDrive();
  $('check').hidden = true; $('career').hidden = true; CAREER_CAR = null; RACE = null; EVT = null; LESSON = null;
  SHOWCASE = false; document.body.classList.remove('on-title'); setMusic('menu'); bigMsg('');
  $('overlay').hidden = true; $('title').hidden = true; $('garage').hidden = true;
  $('schoolCard').hidden = true; $('dailyCard').hidden = false; $('lessons').hidden = false; $('lessons').scrollTop = 0;
  dailyCard();
}
function dailyCard() {
  const D = dailyFor(dailyDay()), d = dailySave().d, q = d[D.day], got = q ? dailyMedal(D, q[0]) : 0, T = dailyTimes(D), n = dailyStreak(d, D.day);
  DAILY_SHOWN = D.day;
  const week = Array.from({length: 7}, (_, i) => dailyBack(D.day, 6 - i)).map(day => {
    const r = d[day], m = r ? dailyMedal(dailyFor(day), r[0]) : 0;
    return `<li><small>${dailyWhen(day, {weekday: 'short'})}</small>${r ? `<b class="dy-${m}">${fmtRun(r[0])}</b>${m ? DAILY_MEDALS[3 - m][0] : 'Finished'}` : `<b>-</b>${day === D.day ? 'Today' : ''}`}</li>`; }).join('');
  $('dailyCard').innerHTML = `<div class="lbl">Daily challenge · ${dailyWhen(D.day, {weekday: 'long', month: 'long', day: 'numeric'})}</div>
    <h1>${carLabel(D.car)}</h1>
    <p class="dy-sub">${dailyPlace(D)}. ${D.kit === '-' ? 'Stock car.' : `Fitted with: ${modsText(D.car, D.mods)}.`}</p>
    <div class="dy-pics"><div>${sideSvg(CARS[D.car])}</div><div>${mapIcon(D.map)}</div></div>
    <div class="dy-times">${DAILY_MEDALS.map((m, i) => `<div class="dy-${3 - i}${got === 3 - i ? ' won' : ''}"><small>${m[0]}</small><b>${fmtRun(T[i])}</b></div>`).join('')}
      <div class="dy-${got}"><small>${q ? `Your best of ${q[1]}` : 'Your best'}</small><b>${q ? fmtRun(q[0]) : '-'}</b></div></div>
    <div class="dy-act"><button type="button" id="dyGo" data-pad-first>${q ? 'Drive again' : 'Drive'}</button>${q ? '<button type="button" id="dyShare">Copy result</button>' : ''}<button type="button" id="dyBack">Back</button></div>
    <h3 class="dy-h">${n ? `${n} ${n === 1 ? 'day' : 'days'} in a row` : 'The last seven days'}</h3><ul class="dy-week">${week}</ul>
    <p class="dy-note">Everyone gets the same car, track and times on the same date, and as many tries as they like. ${q ? 'You race the ghost of your best run. ' : ''}The next one is at midnight, your time: <span id="dyLeft">${dailyLeft()}</span> left.</p>`;
  $('dyGo').onclick = dailyDrive;
  $('dyBack').onclick = () => showTitle();
  if (q) $('dyShare').onclick = e => dailyShare(D, q[0], e.target);
}
$('dailyBtn').addEventListener('click', dailyOpen);
// The time left, and a new day's challenge if midnight passes with the card open
setInterval(() => {
  if ($('lessons').hidden || $('dailyCard').hidden) { if (!$('title').hidden) dailyHomeBtn(); return; }
  if (dailyDay() !== DAILY_SHOWN) dailyCard(); else if ($('dyLeft')) $('dyLeft').textContent = dailyLeft();
}, 15000);

// ---- The run
function dailyDrive() {
  const D = dailyFor(dailyDay());
  D.ghost = dailyGhost(D);
  LESSON = null; CAREER_CAR = null; RACE = null; GHOST_RACE = false; MP = false; MP_RACE = null;
  loadThen(loadDest(D.map, {sub: 'Daily challenge', car: D.car, mods: D.mods, paint: CARS[D.car].paint}), () => {
    DAILY = D; EVT = -1; $('lessons').hidden = true;
    chooseCar(D.car);
  });
}
// (asked at the start of every try, so a run belongs to the day it was started on)
function dailyEvent() {
  const D = DAILY;
  return {id: 'daily', daily: D, live: dailyDay() === D.day, ghostRun: true, map: D.map, laps: D.laps, prize: 0, rain: D.wx === 'dry' ? 0 : 1, snow: D.wx === 'snow', tod: D.tod,
    ghost: D.ghost, name: 'Daily challenge', series: {name: 'Daily challenge', solo: true}};
}
const dailyRow = D => dailyTimes(D).map((t, i) => `<b class="dy-${3 - i}">${DAILY_MEDALS[i][0]} ${fmtRun(t)}</b>`).join(' · ');
function dailyBriefing(ev) {
  const D = ev.daily, w = dailyWx(D);
  return `<p>${carLabel(D.car)}. ${dailyPlace(D)}. ${D.kit === '-' ? 'Stock.' : modsText(D.car, D.mods) + '.'}</p><p>${dailyRow(D)}</p>
    <p>${D.ghost ? `The see-through car is your best run today, ${fmtRun(D.ghost.time)}. ` : ''}Standing start on green: moving off early costs 3 seconds.${w ? ` <b>${w === 'snow' ? 'It is snowing' : 'It is raining'}</b>, so brake early.` : ''}</p>
    <p>Pass the three checkpoints each lap. Cutting the course costs the time it saves and a little more. Esc or Backspace pauses.</p>`;
}
function dailyFinish(run) {
  const D = RX.ev.daily, S1 = dailySave(), was = S1.d[D.day], best = !was || run.time < was[0], m = dailyMedal(D, run.time), T = dailyTimes(D), next = T[2 - m], live = RX.ev.live;
  if (live) {
    S1.d[D.day] = [best ? run.time : was[0], (was ? was[1] : 0) + 1];
    for (const k of Object.keys(S1.d).sort().slice(0, -400)) delete S1.d[k];
    saveWrite(DAILY_KEY, JSON.stringify(S1));
    if (best) {
      D.ghost = readGhost(JSON.stringify(run));
      try { localStorage.setItem(DAILY_GHOST, JSON.stringify({day: D.day, run})); } catch (e) { try { localStorage.removeItem(DAILY_GHOST); } catch (e2) {} }   // (a ghost is not worth a warning about storage)
    }
  }
  const over = dailyDay() !== D.day, laps = run.lapTimes.length > 1 ? `<p>${run.lapTimes.map((t, i) => `Lap ${i + 1} ${fmtRun(t)}`).join(' · ')}</p>` : '';
  $('overlay').querySelector('.lbl').textContent = 'Daily challenge';
  showOverlay(`${m ? DAILY_MEDALS[3 - m][0] + ': ' : ''}${fmtRun(run.time)}`,
    `<p><b class="dy-${m}">${m === 3 ? 'The best medal there is.' : `${(run.time - next).toFixed(2)} s from ${DAILY_MEDALS[2 - m][0].toLowerCase()}.`}</b> ${!live ? `This was the challenge for ${dailyWhen(D.day)}, so it is not kept.` : was ? best ? `Your best today, by ${(was[0] - run.time).toFixed(2)} s.` : `Your best today is ${fmtRun(was[0])}.` : 'Your first time today.'}</p>
     ${laps}<p>${dailyRow(D)}</p>${run.jump || run.pen ? `<p>${[run.jump && 'Includes 3 s for the jump start', run.pen && `${run.jump ? 'and' : 'Includes'} ${penText()}`].filter(Boolean).join(' ')}.</p>` : ''}
     <p class="dy-res"><button type="button" id="dyRes">Copy result</button><button type="button" id="dySave">Save ghost file</button><button type="button" id="dyCard">Back to the challenge</button></p>`,
    over ? "Today's challenge" : 'Run again', () => over ? dailyDrive() : reset());
  $('dyRes').onclick = e => dailyShare(D, run.time, e.target);
  $('dySave').onclick = e => saveGhost(run, e.target);   // (a friend loads it in the Test Track garage and races it)
  $('dyCard').onclick = () => dailyOpen();
}

// ---- Telling a friend: a few lines of text. Where the page may not copy, the text is shown to copy by hand
async function dailyShare(D, t, btn) {
  const m = dailyMedal(D, t), n = dailyStreak(dailySave().d, dailyDay());
  const text = `@GAME@ daily challenge, ${dailyWhen(D.day)}\n${carLabel(D.car)}, ${dailyPlace(D)}\n${m ? DAILY_MEDALS[3 - m][2] + ' ' : ''}${fmtRun(t)}${n > 1 ? ` · ${n} days in a row` : ''}\nBeat it: ${PLAY_URL}`;
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; }
  catch (e) {
    let a = $('dyText'); if (a) a.remove();
    a = document.createElement('textarea'); a.id = 'dyText'; a.readOnly = true; a.rows = 4; a.value = text; a.setAttribute('aria-label', 'Your result');
    btn.parentElement.after(a); a.focus(); a.select();
    btn.textContent = document.execCommand && document.execCommand('copy') ? 'Copied' : 'Copy this text';
  }
}
