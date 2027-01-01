/* ---------- waiting: passing the time in the story ---------- */
// "We need a wait button" (2026-12-29). A story day is 24 real minutes long, and shops, races, sellers and Gino's all keep hours, so
// you can let the clock run on instead of standing about: Wait on the pause screen (292), in the phone's menu (295) and on the
// garage computer (408). An hour, three hours, until the morning's opening, or until dark. It is the same clock as ever (408's):
// going past 6 am ends the day just as staying up all night does (new listings, deliveries, rent, auctions). The car stands
// with its engine off meanwhile, so no gas goes and it cools. Not on offer in a race, a chase or with pizzas aboard.
const S3_WAIT = {open: 8 * 60, camp: 7 * 60, dark: 20 * 60, turn: (24 + 6) * 60};   // shops and races open; night; when a day turns over without you
const s3WaitOn = () => SM3.on && !!CAREER && EVT === null && RACE === null && LESSON === null && !MP && MAP_KIND === 'world';
// Why you can't wait now, or null
function s3WaitWhy() {
  if (SP) return 'You have pizzas to deliver first.';
  for (const fn of addTravelBlock.list || []) { if (fn.travel) continue; const t = fn();   // (travel: only fast travel minds)
    if (t) return t; }
  if (SM3.talk) return "Not with someone waiting on you.";
  if (!GW.on && !WK.on && Math.hypot(S.v, S.vy || 0) > 1) return 'Stop first.';
  return null;
}
// What is on offer: [the clock it runs to (minutes, past 1440 after midnight), its name]
function s3WaitList() {
  const m = s3Clock(), L = [[m + 60, 'Wait 1 hour'], [m + 180, 'Wait 3 hours']];
  L.push([m < S3_WAIT.open ? S3_WAIT.open : 1440 + S3_WAIT.open, 'Until the shops open']);
  // (a roof tent on the car you are in: 405-cosmetics.js)
  if (!GW.on && !WK.on && CAREER_CAR && cosmTier(rosterOf(CAREER_CAR).body, CAREER_CAR.parts, 'rack') === 4) L.push([m < S3_WAIT.camp ? S3_WAIT.camp : 1440 + S3_WAIT.camp, 'Sleep in the roof tent']);
  const dark = Math.round(seaClockOf(S3_WAIT.dark / 60) * 12) * 5;   // (sooner in winter, later in summer: 092)
  if (m < dark - 5) L.push([dark, 'Until dark']);
  return L.sort((a, b) => a[0] - b[0]);
}
const s3WaitTo = to => s3TimeText(to) + (to >= 1440 && s3Clock() < 1440 ? `, ${s3Date(CAREER.day + 1)}` : '');
const s3WaitButtons = cls => s3WaitList().map(([to, n]) => `<button type="button"${cls ? ` class="${cls}"` : ''} data-wait="${to}">${n} <small>${s3WaitTo(to)}</small></button>`).join('');
const s3WaitNote = () => `It's ${s3TimeText()} on ${s3Today()}. Waiting past 6 am starts the next day: new listings and any rent due. ${wxTodaySay()}`;
// The clock runs on. Returns what to tell you
function s3WaitRun(min) {
  let notes = [];
  CAREER.clock = s3Clock() + min;
  if (CAREER.clock >= S3_WAIT.turn) { notes = s3EndDay(); CAREER.clock -= 1440; }
  notes.push(...s3DeliverDue());
  if (!GW.on) {
    if (S.engineOn || S.cranking > 0) { S.engineOn = false; S.rpm = 0; S.cranking = 0; }
    S.v = 0; S.vy = 0; S.r = 0;
    S.temp = Math.min(S.temp, parkedTemp()); S.warm = false; if (S.bkF !== undefined) brakeStart(); if (S.trF !== undefined) tireStart();
    s3TodApply(); WM.fade = 1;   // (up from black, as fast travel arrives)
  }
  careerSave(); sfx('ding');
  return `It's ${s3TimeText()}${notes.length || min >= 600 ? ` on ${s3Today()}` : ''}. ` + notes.join(' ');
}
// On the pause screen: its own page of it, with Esc going back
function s3WaitShow() {
  pauseHold(); PAUSE.ask = 'wait'; PAUSE.t0 = performance.now();
  const why = s3WaitWhy();
  $('pause').innerHTML = `<div class="pz-card pz-ask" role="dialog" aria-label="Wait"><div class="lbl">${netEsc(pauseMode())}</div><h2>Wait</h2>
    <p>${why ? netEsc(why) : s3WaitNote()}</p><div class="pz-menu">${why ? '' : s3WaitButtons()}<button type="button" data-pz="go">${why ? 'OK' : 'Never mind'}</button></div></div>`;
  $('pause').hidden = false; $('pause').querySelector('button').focus({preventScroll: true});
}
document.addEventListener('click', e => {
  const b = e.target.closest('#pause [data-wait], #s3pc [data-wait]'); if (!b || !SM3.on || s3WaitWhy()) return;
  const say = s3WaitRun(Math.max(0, Number(b.dataset.wait) - s3Clock()));
  if (!GW.on) { resumeRace(); log(say, 'ok'); return; }
  // At the computer: up from the desk, into the room as it looks at the new hour
  s3PcClose();
  if (s3StoryDue()) return s3EnterUnit(say);   // (a phone call, a visitor)
  const p = {x: GW.x, y: GW.y, yaw: GW.yaw, pitch: GW.pitch};
  s3GarAgain(); Object.assign(GW, p); GW.msg = say; GW.msgT = 7;
});
// The computer's page
const s3WaitPage = () => { const why = s3WaitWhy(); return `<p class="pc-tip">${why ? netEsc(why) : s3WaitNote() + ' The cot takes you straight to the next morning.'}</p>${why ? '' : `<div class="pc-wait">${s3WaitButtons('cr-btn')}</div>`}`; };
