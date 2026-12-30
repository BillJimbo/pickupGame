/* ---------- driving school ---------- */
// Five lessons on the lot, each starting at its own spot (see the lot layout above drawLotMarks).
// d is meters driven straight ahead from the lesson's spawn, along the spawn heading.
// Lessons never fail: mistakes get a coaching tip in the log and you carry on until you pass.
const LESSONS = [
  {id: 'start', name: 'Start the engine', goal: 'You are parked in a bay. Start the engine from cold, get into first gear and roll out of the bay.',
   spawn: {x: 130.5, y: 26, h: -Math.PI / 2},
   checks: [['Lever in neutral (N)', c => S.gear === 0], ['Crank the engine with {k:crank}', c => S.engineOn],
            ['Clutch in: hold {k:clutch}', c => S.clutch > 0.8], ['First gear: press {k:g1}', c => S.gear === 1],
            ['Ease {k:clutch} out with a little {k:throttle}', c => c.d > 0.5], ['Roll 5 m out of the bay', c => c.d >= 5]],
   fails: ["Rolling back more than 2 m into the bay behind you.", "Swinging out of your bay sideways before you are clear of it."],
   steps: ['Check the lever is in neutral (N). Press {k:crank} to crank, and hold it until the engine catches and settles at idle.',
           'Push the clutch in with {k:clutch} and press {k:g1} for first gear.',
           'Keep the clutch in, then let {k:clutch} out slowly while giving a little {k:throttle}, until the truck moves off.',
           'Roll 5 m out of the bay and you have passed.']},
  {id: 'pull', name: 'Pull away', goal: 'On the open pad: pull away from the yellow line and cross the white line 30 m ahead.',
   spawn: {x: 20, y: 30, h: 0},
   checks: [['Engine running (I)', c => S.engineOn], ['Clutch in, first gear', c => S.gear === 1 && S.clutch > 0.8],
            ['Find the bite and pull away', c => c.d > 1], ['Cross the white line (30 m)', c => c.d >= 30]],
   fails: ["Rolling back more than 2 m behind the yellow line.", "Driving off the side of the pad."],
   steps: ['Start the engine and pull away in first with the same steps as the first lesson.', 'Keep the revs up with a little W as the clutch bites.']},
  {id: 'shift', name: 'Shift up', goal: 'Use the long lane along the south edge to get into third gear with no crunches.',
   spawn: {x: 10, y: 8, h: 0},
   checks: [['Engine running (I)', c => S.engineOn], ['Pull away in first', c => S.gear === 1 && c.d > 1],
            ['Clutch in, shift to 2', c => S.gear === 2 && S.clutch < 0.5], ['Clutch in, shift to 3', c => S.gear >= 3]],
   fails: ["Leaving the lane.", "Crunching three gears."],
   steps: ['Pull away in first, as in the first lesson.', 'Push the clutch in ({k:clutch}) before each shift. Lift off {k:throttle} while you change gear.',
           'Press {k:g2}, let the clutch out smoothly, then repeat for {k:g3}. The lane runs nearly 300 m, so there is plenty of room.']},
  {id: 'mark', name: 'Stop on the mark', goal: 'In the stop-box lane: stop inside the painted box, 20 m to 40 m ahead, with the engine still running.',
   spawn: {x: 20, y: 110, h: 0},
   checks: [['Engine running (I)', c => S.engineOn], ['Pull away', c => c.d > 1],
            ['Slow down before the box', c => c.d > 12 && Math.abs(S.v) < 5],
            ['Stop inside the box, engine on', c => c.d >= 20 && c.d <= 40 && c.stopped && S.engineOn]],
   fails: ["Going more than 5 m past the end of the box.", "Leaving the lane."],
   steps: ['Pull away and build a little speed.', 'The box is marked with a cross. Aim to be stopped inside it.',
           'Ease off {k:throttle} and press {k:brake} gently to slow down. Hold {k:clutch} if the revs drop too low.']},
  {id: 'hill', name: 'Hill start', goal: 'In the hill lane: drive onto the ramp, stop between the two lines on the slope, then pull away without rolling back.',
   spawn: {x: 140, y: 75, h: 0},
   checks: [['Engine running (I)', c => S.engineOn], ['Drive onto the slope', c => c.d >= 45],
            ['Stop between the lines', c => L.stage >= 1], ['Hold it: brake or e-brake', c => L.stage >= 1 && (S.brake > 0.5 || S.hand)],
            ['Pull away 15 m, no roll-back', c => false]],
   fails: ["Rolling back off the bottom of the ramp after you have stopped on it.", "Driving over the top of the ramp before you have stopped on the slope.", "Leaving the lane."],
   steps: ['Drive toward the ramp. It starts 40 m ahead and climbs 5 m.',
           'Stop between the two lines on the slope (50 m to 70 m from the start): ease off {k:throttle} and press {k:brake} until the truck is still.',
           'Hold it there with the clutch in and the brake on. Press {k:ebrake} for the e-brake if it creeps.',
           'Let {k:clutch} out slowly with a little {k:throttle}, release the brake and e-brake, and pull away 15 m past where you stopped.']}
];
let LESSON = null;                 // index into LESSONS, or null for Test Track
let L = {stage: 0, stopAt: 0, lastStalls: 0, lastGrinds: 0, coachAt: -99};
function loadProgress() {
  try { return Math.min(LESSONS.length, Number(saveRead('pt-lessons')) || 0); } catch (e) { return 0; }
}
function saveProgress(n) {
  saveWrite('pt-lessons', String(n));
}
function showLessons() {
  endDrive();
  $('check').hidden = true; $('career').hidden = true; CAREER_CAR = null; RACE = null; EVT = null;
  SHOWCASE = false; document.body.classList.remove('on-title'); setMusic('menu');
  $('overlay').hidden = true; $('title').hidden = true; $('garage').hidden = true;
  const passed = loadProgress();
  $('lessonList').innerHTML = LESSONS.map((les, i) => {
    const open = i <= passed, done = i < passed;
    return `<button class="mode" data-les="${i}" type="button"${open ? '' : ' disabled'}><b>${i + 1}. ${les.name}${done ? ' ✓' : ''}</b><span>${open ? les.goal : 'Pass the earlier lessons to unlock.'}</span></button>`;
  }).join('');
  $('dailyCard').hidden = true; $('schoolCard').hidden = false;   // (the daily challenge's card shares this screen: 372-daily.js)
  $('lessons').hidden = false;
}
$('lessonList').addEventListener('click', e => {
  const b = e.target.closest('[data-les]');
  if (!b || b.disabled) return;
  LESSON = Number(b.dataset.les);
  $('lessons').hidden = true;
  chooseCar('pickup');   // lessons always run in the pickup
});
$('modeDrive').addEventListener('click', showLessons);
function startLesson(i) {
  LESSON = i;
  const les = LESSONS[i];
  setMap('lot');
  S = newState();
  // Put the truck at this lesson's spawn, and let the camera start behind it rather than swing in
  S.x = les.spawn.x; S.y = les.spawn.y; S.h = les.spawn.h;
  camS = null;
  THR_HOLD = null; CLU_HOLD = null;
  DUST.length = 0;
  $('log').innerHTML = '';
  L = {stage: 0, stopAt: 0, lastStalls: 0, lastGrinds: 0, coachAt: -99, ck: 0, ckShown: -1};
  $('checkT').textContent = 'Checklist'; $('checkX').innerHTML = '';
  renderChecks(); $('check').hidden = false;
  $('overlay').querySelector('.lbl').textContent = 'Driving School';
  const steps = les.steps.map(s => `<li>${s}</li>`).join('');
  showOverlay(les.name, `<p>${les.goal}</p><p><b>How to do it</b></p><ol style="text-align:left;padding-left:20px;margin:0 0 10px">${steps}</ol><p><b>You fail if</b></p><ul style="text-align:left;padding-left:20px;margin:0 0 10px">${les.fails.map(s => `<li>${s}</li>`).join("")}</ul><p class="keys">Same controls as Test Track. Esc or Backspace pauses.</p>`,
    'Begin', () => { $('overlay').hidden = true; log(i === 0 ? 'Press {k:crank} to crank the engine.' : 'Ready when you are.', 'warn'); });
}
// Draws the lesson checklist: ticked steps, the step you are on, and the ones still to come
function renderChecks() {
  const les = LESSONS[LESSON];
  $('checkList').innerHTML = les.checks.map(([text], i) => {
    const cls = i < L.ck ? 'done' : i === L.ck ? 'now' : '', mark = i < L.ck ? '✓' : i === L.ck ? '▸' : '·';
    return `<li class="${cls}"><span class="m">${mark}</span><span>${kt(text)}</span></li>`;
  }).join('');
  L.ckShown = L.ck;
}
function lessonEnd(msg) {
  S.finished = true;
  L.ck = LESSONS[LESSON].checks.length; renderChecks();
  saveProgress(Math.max(loadProgress(), LESSON + 1));
  const next = LESSON + 1 < LESSONS.length ? LESSON + 1 : null;
  showOverlay('Passed: ' + LESSONS[LESSON].name, `<p>${msg}</p>`,
    next === null ? 'Back to lessons' : 'Next lesson',
    () => { if (next === null) showLessons(); else startLesson(next); });
}
// A coaching tip in the log, at most one every few seconds so it never floods the screen
function coach(msg) {
  if (S.elapsed - L.coachAt < 6) return;
  L.coachAt = S.elapsed; log(msg, 'warn');
}
// Meters driven straight ahead from the lesson's spawn (negative if the truck has rolled back past it)
function lessonDist() {
  const sp = LESSONS[LESSON].spawn;
  return (S.x - sp.x) * Math.cos(sp.h) + (S.y - sp.y) * Math.sin(sp.h);
}
// Meters to the side of the spawn line (positive to the left of the spawn heading)
function lessonLat() {
  const sp = LESSONS[LESSON].spawn;
  return -(S.x - sp.x) * Math.sin(sp.h) + (S.y - sp.y) * Math.cos(sp.h);
}
function lessonFail(msg) {
  S.finished = true;
  showOverlay("Lesson failed: " + LESSONS[LESSON].name, `<p>${msg}</p>`, "Try again", () => startLesson(LESSON));
}
// Checked every frame while a lesson runs. Breaking a rule fails the lesson; smaller mistakes only prompt a tip.
function lessonTick() {
  const d = lessonDist(), lat = lessonLat();
  const id = LESSONS[LESSON].id, stopped = Math.abs(S.v) < 0.5;

  // Tick off checklist steps in order
  const checks = LESSONS[LESSON].checks, c = {d, lat, stopped};
  while (L.ck < checks.length && checks[L.ck][1](c)) L.ck++;
  if (L.ck !== L.ckShown) renderChecks();

  // Fail conditions, listed on each lesson intro
  if (id === "start") {
    if (d < -2) return lessonFail("The truck rolled back into the bay behind. Keep the clutch in and the brake on until you are ready.");
    if (d < 4 && Math.abs(lat) > 0.8) return lessonFail("You clipped the car in the next bay. Drive straight out until you are clear.");
  } else if (id === "pull") {
    if (d < -2) return lessonFail("The truck rolled back over the start line. Hold it on the brake until the clutch bites.");
    if (Math.abs(lat) > 7) return lessonFail("You drove off the side of the pad. Keep it straight while you pull away.");
  } else if (id === "shift") {
    if (Math.abs(lat) > 5) return lessonFail("You left the lane. Keep the truck between the lines.");
    if (S.grinds >= 3) return lessonFail("Three crunches. Push the clutch all the way in before every shift.");
  } else if (id === "mark") {
    if (Math.abs(lat) > 5) return lessonFail("You left the lane. Keep the truck between the lines.");
    if (d > 45) return lessonFail("You went more than 5 m past the box. Brake earlier and more firmly.");
  } else if (id === "hill") {
    if (Math.abs(lat) > 6) return lessonFail("You left the lane. Keep the truck between the lines on the ramp.");
    if (L.stage === 0 && d > 90) return lessonFail("You drove over the top of the ramp without stopping on the slope.");
    if (L.stage === 1 && d < 40) return lessonFail("The truck rolled back off the bottom of the ramp. Use the e-brake ({k:ebrake}) to hold it while you find the bite.");
  }
  if (S.stalls > L.lastStalls) { L.lastStalls = S.stalls; coach('Stalled. Press {k:crank} to restart. Let the clutch out slower, with a little {k:throttle} as it bites.'); }
  if (S.grinds > L.lastGrinds) { L.lastGrinds = S.grinds; coach('Crunch. Push the clutch all the way in ({k:clutch}) before you change gear.'); }

  if (id === 'start') {
    if (L.stage === 0) {
      if (S.engineOn) { L.stage = 1; log('Engine running. Push the clutch in with {k:clutch} and press {k:g1} for first gear.', 'ok'); }
      else if (S.elapsed > 3) coach('Press {k:crank} to crank the engine, and hold it until it catches.');
    } else if (L.stage === 1) {
      if (S.gear === 1 && S.clutch > 0.8) { L.stage = 2; log('In first with the clutch in. Let {k:clutch} out slowly and give a little {k:throttle}.', 'ok'); }
    } else if (d >= 5) return lessonEnd('Engine started, in first gear, and out of the bay.');
  } else if (id === 'pull') {
    if (d >= 30) return lessonEnd('Good, the truck pulled away and crossed the 30 m line.');
  } else if (id === 'shift') {
    if (S.gear >= 3) return lessonEnd('Third gear, and smoothly done.');
  } else if (id === 'mark') {
    if (d > 40 && !stopped) coach('You are past the box. Brake now, or reverse with {k:rev} to get back in.');
    if (d >= 20 && d <= 40 && stopped && S.engineOn) return lessonEnd('Stopped inside the box with the engine running.');
  } else if (id === 'hill') {
    if (L.stage === 0) {
      if (d >= 50 && d <= 70 && stopped && S.engineOn) {
        L.stage = 1; L.stopAt = d;
        log('Held on the slope. Now pull away, and do not let it roll back.', 'ok');
      } else if (d > 70 && stopped) coach('Stopped past the lines. Stop between the two lines on the slope.');
    } else {
      if (d < L.stopAt - 1.5) coach('Rolling back. Hold it with the brake ({k:brake}) or the e-brake ({k:ebrake}), then try again.');
      if (d >= L.stopAt + 15 && S.engineOn) return lessonEnd('Clean hill start. You pulled away without rolling back.');
    }
  }
}
function reset() {
  if (LESSON !== null) { startLesson(LESSON); return; }
  if (RACE !== null) { startRace(RACE); return; }
  if (EVT !== null) { startEvent(EVT); return; }
  setMap(TT_MAP);
  S = newState();
  if (CFG.ownLook && !CAREER_CAR) S.dents = JSON.parse(JSON.stringify(CFG.ownLook.dents || []));   // (a story car from a Studio shoot keeps its dents)
  S.infAir = !CAREER_CAR && !!CFG.thrusters && !!(TT_USED && TT_USED.mods && TT_USED.mods.infAir);   // the Roadster's Test Track free-drive option
  S.trailerKg = !CAREER_CAR && CFG.semi && !(TT_USED && TT_USED.mods && TT_USED.mods.trailer === false) ? SEMI_TRAILER.kg : 0;   // the semi's trailer: hitched unless its box is unticked
  S.rain = TT_RAIN ? 1 : 0;   // the garage's weather
  S.snow = TT_RAIN && TT_SNOW;   // (snow: falling snow and snow grip on any map)
  S.temp = ogOn() ? 72 : parkedTemp();   // cold, unless this car was just running (080; an online game starts with it running)
  S.tod = TT_TIME;            // and its time of day
  lightsInit();               // (headlights on if it is getting dark)
  if (ROUTE && ROUTE[0]) { S.x = ROUTE[0][0]; S.y = ROUTE[0][1]; }   // on the start line (the speedway's is mid-straight)
  if (ROUTE_OPEN) { const q = roadside(14, 1.6); S.x = q.x; S.y = q.y; S.h = Math.atan2(q.dy, q.dx); }   // Old Notch Road: in the right-hand lane, past the barricade
  if (TT_MAP === 'lot') { S.x = 12; S.y = 8; S.h = 0; }   // free drive on the lot starts on the long south lane
  if (TT_MAP === 'suburb') { S.x = 262; S.y = 202; S.h = 0; }   // Maple Grove: outside Gino's on Elm St
  if (TT_MAP === 'willow') {   // Willow Bend: on the entrance, just in from Old Mill Rd, heading in; the mailboxes stood back up
    const E = WB_LINES.find(L => L.name === 'Willow Bend Entrance').pl, a = E[E.length - 5], b = E[E.length - 7], h = Math.atan2(b[1] - a[1], b[0] - a[0]);
    S.h = h; S.x = a[0] - Math.sin(h) * 1.8; S.y = a[1] + Math.cos(h) * 1.8;
    for (const q of willowData().mail) { if (q.x0 === undefined) { q.x0 = q.x; q.y0 = q.y; } q.x = q.x0; q.y = q.y0; q.down = false; }
  }
  if (TT_MAP === 'world') worldSpawn();   // the open world: at Willow Bend
  wxBegin();   // changing weather, if it was picked, and the story's (091)
  if (TT_MAP === 'city') { S.x = 312; S.y = 2 * CITY_GAP + 2; S.h = 0; }   // downtown: outside Gino's on Main St
  if (netOn() && NET.me && (ogOn() || NET.me !== 'h')) {   // online: each joiner starts a few car lengths behind the host, staggered
    const k = ogOn() ? OGME.slot : Number(NET.me.slice(1)) || 1, back = 8 * k, side = k % 2 ? -2 : k ? 2 : 0;   // (in a game, by your place in it: 381)
    S.x -= Math.cos(S.h) * back + Math.sin(S.h) * side; S.y -= Math.sin(S.h) * back - Math.cos(S.h) * side;
  }
  camS = null;
  $('check').hidden = true;
  THR_HOLD = null; CLU_HOLD = null;
  DUST.length = 0;
  $('log').innerHTML = '';
  showIntro();
}

