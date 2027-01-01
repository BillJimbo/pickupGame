/* ---------- The Professor's Economy Rally: a story race won on miles per gallon ---------- */
// On the side, once the Three-Wheeler Cup is won (2026-12-31, the user: "rivals drive the same route and post mpg scores.
// Best mpg inside the time limit wins the purse"). Two laps of the Country road circuit, alone on the road: the others
// have been round already (`econ: true`, RX.econ). It is the season's own machinery (409-season.js) with the career's
// Economy Run sums (ecoMpg, ecoLimit: 400), and a finish of its own, since the fuel decides and not the clock.
//
// The rivals' scores: erRate() is what a car does here driven carefully, worked out from its weight, drag, gears and
// engine. Scripted drivers in the real physics agree with it to a few percent for most cars (8% for an automatic). Each rival gets a share of that for
// how they drive (Lyle 88-94%, the rest 72-87%), new each time you line up and saved nowhere. Driven like any other trip
// a car does about 72-78%. The field brings cars about as thrifty as yours, so a Metro meets Metros and a Corolla meets
// Corollas, but never thirstier than ER_FLOOR: a V8 or a pickup has to beat small cars, and cannot.
//
// What counts: the meter charges idle fuel while the engine is off on the move (coasting in neutral is fair, switching
// off is not worth it), nitrous is shut off, and a short cut earns only the miles driven. Past the limit it is over.
const ER_FLOOR = 27, ER_V = 17;   // (mpg; the speed the estimate is made at, m/s: 38 mph)
const erPlugged = (body, eng) => { const C = effCar(body, eng), B = CARS[body]; return !!(C.electric || C.hybrid || B.hybrid || B.eAxle || B.rearAssist); };
S3_CLASS.econ = {rule: 'Gas and diesel cars up to 150 hp (no hybrids or electrics)', max: 150,
  ok: c => { const b = rosterOf(c).body; return !s3Dead(c) && s3Four(b) && !erPlugged(b, (c.parts || {}).engine) && carHp(c) <= 150; },
  why: c => { const b = rosterOf(c).body; return !s3Four(b) ? 'Four wheels and a roof, please' : erPlugged(b, (c.parts || {}).engine) ? 'No batteries: the meter only reads fuel' : `Yours makes ${carHp(c)} hp: the limit is 150`; }};
// A car's mpg round here, driven carefully. C: its row in CARS, or CFG. In the tallest gear it will pull, against its drag
// and the hills (0.2 m/s/s all round), with the engine's own friction on top, as fuelStep has it
function erRate(C) {
  const v = ER_V, at = g => v / C.r * C.ratios[g] * C.fd * 30 / Math.PI, lo = Math.max(C.idle * 1.5, C.redline * 0.2);
  let g = Object.keys(C.ratios).length - 1;
  while (g > 1 && at(g) < lo) g--;
  const rpm = C.cvt ? Math.max(lo, at(g)) : at(g), eff = DRIVE_EFF[C.cvt ? 'cvt' : C.dct ? 'dct' : C.auto ? 'auto' : 'manual'];
  const P = C.mass * (0.35 + 0.00035 * (C.dragMul || 1) * v * v) * v / eff + 0.1 * C.peakTq * (0.7 + 0.6 * rpm / C.redline) * rpm * Math.PI / 30 * (C.auto ? 1.1 : 1);
  const burn = C.eff || (C.diesel ? 0.36 : C.fuel === 'carb' ? 0.24 : 0.28);
  return ecoMpg(1, P / v * 1609.34 / (burn * (C.diesel ? 42.6e6 * 0.835 : 43e6 * 0.745)));
}
// Yours, as it left the factory (or with the engine you put in): tall gears and a lighter car are your own advantage
function erMine() {
  const c = CAREER_CAR, k = erRate(effCar(rosterOf(c).body, (c.parts || {}).engine));
  return Math.max(ER_FLOOR, CFG.auto || CFG.cvt || CFG.dct ? Math.min(k, erRate(CFG)) * 0.97 : k);
}
const ER_RACE = s3MakeRace({id: 'er1', side: true, econ: true, ecoMph: 37, name: "The Professor's Economy Rally", map: 'circuit', laps: 2, fee: 40, prize: 500, cls: 'econ', pool: 'rookie', skill: 0.8,
  need: 's3t3', needWin: true, cast: [s3Who('lyle', 'civic88'), s3Who('hank', 'caprice85')],
  blurb: 'Two laps of the country road, alone, in about six minutes or less. Nobody cares who was quickest. The best mileage wins.'});
S3_RACES.push(ER_RACE);

// ---- The field, when you line up
function erField(ev) {
  const lim = ecoLimit(ev), mine = erMine(), off = Math.max(0, ev.skill - (ev.series.skill ?? ev.skill)) * 0.8, rnd = (a, b) => a + Math.random() * (b - a);   // (off: a little easier after a few losses)
  // Everyday cars, the nearest to yours first: the eight or so they are drawn from
  const near = ROSTER.filter(r => r.tier === 1 && !r.special && !r.noAI && r.hp <= 150 && s3Four(r.body) && !erPlugged(r.body))
    .map(r => ({r, k: erRate(CARS[r.body])})).sort((a, b) => Math.abs(Math.log(a.k / mine)) - Math.abs(Math.log(b.k / mine)));
  const pool = near.filter((q, i) => i < 4 || (i < 10 && q.k > mine * 0.85 && q.k < mine * 1.08));
  RX.econ = {lim, off: 0, odo: 0, list: makeField(ev, CAREER_CAR).map(ai => {
    const hank = ai.cast === 'hank', q = hank ? {r: ai.r, k: erRate(CARS[ai.r.body])} : ai.cast ? pool[0] : pool[Math.floor(Math.random() * pool.length)];
    const how = ai.cast === 'lyle' ? rnd(0.88, 0.94) : hank ? rnd(0.66, 0.76) : rnd(0.72, 0.87), late = !ai.cast && Math.random() < 0.1;
    return {name: ai.name, cast: ai.cast, r: q.r, mpg: late ? 0 : q.k * (how - off), t: lim * (late ? rnd(1.01, 1.06) : rnd(0.89, 0.99))};
  }).sort((a, b) => b.mpg - a.mpg)};
}
// Fuel and mileage in the player's units
const erSay = mpg => !mpg ? 'no score' : mpg > 999 ? '999+ mpg' : UNITS === 'kph' ? (235.215 / mpg).toFixed(1) + ' L/100 km' : mpg.toFixed(1) + ' mpg';
const erFuel = L => UNITS === 'kph' ? L.toFixed(2) + ' L' : (L / 3.78541).toFixed(3) + ' gal';
const erClock = () => Math.max(0, RX.t) + RX.jump + (RX.pen || 0);
const erLiters = () => RX.fuel0 === undefined ? 0 : S.fuelUsed - RX.fuel0 + RX.econ.off;
// Miles that count: the route's, or your own if you drove clearly fewer (a tidy line round the bends is shorter by a percent or two)
const erMpg = () => ecoMpg(Math.min(Math.max(0, RX.prog), RX.econ.odo / 0.97) / 1609.34, erLiters());

function erBriefing(ev) {
  const E = RX.econ, best = E.list[0], lyle = s3Pick(['A teaspoon of fuel moves your car three hundred feet. Spend it wisely.', 'The brake pedal turns gasoline into warm brakes. I do not recommend it.', 'I have a graph for this. I have several.']);
  return `${fuelWarn(RX.target)}<p>${s3VenueName(ev.venue)}, ${s3LapText(ev)}, ${UNITS === 'kph' ? (RX.target / 1000).toFixed(1) + ' km' : (RX.target / 1609.34).toFixed(1) + ' miles'}, and you have the road to yourself. The others have been round.</p>
    <p style="margin:4px 0"><b>Professor Lyle</b>: <i>"${lyle}"</i></p><p style="margin:4px 0"><b>Hank Boggs</b>: <i>"I was told there'd be coffee."</i></p>
    <p>Finish inside <b>${fmtClock(E.lim)}</b>, and the best mileage wins. Over the limit, no score. <b>To beat: ${erSay(best.mpg)}</b> (${best.name}, ${best.r.year} ${best.r.name}).</p>
    <p><b>How:</b> ease it up to about ${UNITS === 'kph' ? '65 km/h' : '42 mph'}, get into top gear early and keep the revs low. Lift well before the bends instead of braking.</p>
    <p class="sub">Switched off on the move, the meter charges you for idling. Nitrous is shut off. A short cut earns no miles, and costs time.</p>
    <p>${s3PrizeText(ev)}.</p>
    <p class="keys">The engine's running: go on green, gently. Moving early costs 3 seconds. Esc or Backspace pauses.</p>`;
}
function erHud() {
  const E = RX.econ, L = erLiters(), m = erMpg(), left = E.lim - erClock(), going = RX.prog > 80 && L > 0, best = E.list[0], up = going && m > best.mpg;
  return [`<li class="now"><span class="m">▸</span><span><b${going ? ` style="color:var(--${up ? 'ok' : 'bad'})"` : ''}>${going ? erSay(m) : '--'}</b> · ${erFuel(L)} used</span></li>`,
    `<li><span class="m">·</span><span>To beat: <b>${erSay(best.mpg)}</b>, ${best.name}</span></li>`,
    `<li${left < 30 ? ' class="now"' : ''}><span class="m">·</span><span>Time left <b${left < 30 ? ' style="color:var(--bad)"' : ''}>${fmtClock(Math.max(0, left))}</b> of ${fmtClock(E.lim)}${penHud()}</span></li>`,
    `<li><span class="m">·</span><span>Lap ${Math.min(RX.laps, Math.max(1, RX.lap + 1))} / ${RX.laps} · checkpoint ${RX.lap < 0 ? 0 : RX.cpNext} / 3</span></li>`].join('');
}
// Every step of it, from eventTick
function erTick(dt) {
  const E = RX.econ;
  if (RX.t <= 0 || RX.done !== null) return;
  const v = Math.abs(S.v); E.odo += v * dt;
  if (!S.engineOn && v > 0.5) {
    const w = CFG.idle * Math.PI / 30, burn = CFG.eff || (CFG.diesel ? 0.36 : CFG.fuel === 'carb' ? 0.24 : 0.28);
    E.off += 0.1 * CFG.peakTq * (0.7 + 0.6 * CFG.idle / CFG.redline) * w / (burn * (CFG.diesel ? 42.6e6 * 0.835 : 43e6 * 0.745)) * dt;
    if (!E.told) { E.told = true; log('Engine off: the meter charges you for idling.', 'warn'); }
  }
  if (erClock() > E.lim) return erFinish('late');
  if (v < 0.3 && (S.fuel <= 0 || S.dead)) return erFinish(S.fuel <= 0 ? 'dry' : 'broke');
}
// ---- The result. why: '' over the line in time, or 'late', 'dry' (out of fuel), 'broke'
function erFinish(why = '') {
  if (!why && erClock() > RX.econ.lim) why = 'late';
  S.nos = false; S.finished = true; RX.done = erClock(); bigMsg('');
  const ev = RX.ev, L = erLiters(), mpg = why ? 0 : Math.min(9999, erMpg()), wasOpen = S3_RACES.filter(s3RaceOpen), purse = s3Purse(ev);
  const rows = RX.econ.list.map(q => ({name: q.name, car: q.r.name, cast: q.cast, mpg: q.mpg, t: q.t})).concat([{name: 'You', car: carTitle(CAREER_CAR), mpg, t: RX.done, me: true, why}]).sort((a, b) => b.mpg - a.mpg || (a.me ? 1 : b.me ? -1 : 0));
  const pos = rows.findIndex(r => r.me) + 1;
  CAREER.events = CAREER.events || {};
  const rec = CAREER.events[ev.id] || (CAREER.events[ev.id] = {best: null, wins: 0, runs: 0});
  rec.runs++; if (pos === 1) rec.wins++;
  if (mpg) { if (rec.best === null || pos < rec.best) rec.best = pos; if (!(rec.mpg >= mpg)) rec.mpg = +mpg.toFixed(2); }
  rec.miss = mpg && pos <= 3 ? 0 : (rec.miss || 0) + 1;
  CAREER.rivals = CAREER.rivals || {};
  for (const r of rows) if (r.cast) { const v = CAREER.rivals[r.cast] || (CAREER.rivals[r.cast] = {beat: 0, lost: 0}); if (mpg > r.mpg) v.beat++; else v.lost++; }
  const prize = mpg ? Math.round(([1, 0.5, 0.3][pos - 1] || 0) * purse) : 0;
  CAREER.money += prize;
  const fuelP = fuelBill(); S3G.t = -1; careerSave();
  const opened = S3_RACES.filter(e => s3RaceOpen(e) && !wasOpen.includes(e) && !e.cup);
  const head = {late: 'out of time', dry: 'out of fuel', broke: 'engine gone'}[why] || (pos === 1 ? 'you win!' : ordinal(pos));
  const lyle = why === 'late' ? 'Frugal to the last. But I did say six minutes.' : why === 'dry' ? 'Zero consumption. In a sense, perfect. In another sense, parked.' : why ? 'I heard that from here. So did my barometer.'
    : pos === 1 ? 'I have checked your figure twice. It is real. I am going to need a new graph.' : RX.econ.list.find(q => q.cast === 'lyle').mpg > mpg ? 'You drove very nicely. The fuel was merely somewhere else by the end.' : 'You have beaten me and not won. Statistics is a cruel subject.';
  const table = rows.map((r, k) => `<tr${r.me ? ' style="color:var(--accent)"' : ''}><td>${r.mpg ? ordinal(k + 1) : '--'}</td><td>${r.name}</td><td>${r.car}</td><td style="text-align:right;white-space:nowrap">${r.mpg ? erSay(r.mpg) : r.why === 'dry' ? 'out of fuel' : r.why === 'broke' ? 'broke down' : 'over time'}</td><td style="text-align:right">${fmtClock(r.t)}</td></tr>`).join('');
  const again = s3RaceOpen(ev) && CAREER.money >= ev.fee && S3_CLASS[ev.cls].ok(CAREER_CAR);
  $('overlay').querySelector('.lbl').textContent = ev.series.name;
  if (pos === 1 && rec.wins === 1) sfx('ding');
  showOverlay(`Economy Rally: ${head}`,
    `<table class="cr-table" style="margin-bottom:10px"><tr><th></th><th style="text-align:left">Driver</th><th style="text-align:left">Car</th><th style="text-align:right">${UNITS === 'kph' ? 'Fuel' : 'Mileage'}</th><th style="text-align:right">Time</th></tr>${table}</table>
     <p>${why ? `You burned ${erFuel(L)} and did not finish inside ${fmtClock(RX.econ.lim)}: no score.` : `You burned ${erFuel(L)}. Your best here: <b>${erSay(rec.mpg)}</b>.`} ${prize ? `Prize money <b>${fmt$(prize)}</b>.` : 'No prize money this time.'}</p>
     ${RX.jump || RX.pen ? `<p>${RX.jump ? 'Your time includes 3 seconds for the jump start. ' : ''}${RX.pen ? `It includes ${penText()}.` : ''}</p>` : ''}
     <p><b>Professor Lyle</b>: <i>"${lyle}"</i></p>${opened.length ? `<p style="color:var(--ok)">Open now: ${opened.map(e => `<b>${e.name}</b> (${s3VenueName(e.venue)})`).join(', ')}.</p>` : ''}${fuelP}
     <div class="cr-row" style="gap:8px;margin-top:8px">${again ? `<button class="cr-btn" type="button" data-s3after="again">Go again · ${fmt$(ev.fee)}</button>` : '<span></span>'}<button class="cr-btn ghost" type="button" data-s3after="home">Tow it home</button></div>`,
    'Back to the track', () => s3AfterRace());
}

// ---- The scenes: the Professor, his blackboard, and a teaspoon
S3_VOICE.Lyle = {pitch: 0.8, rate: 0.9};
S3_BEATS.push(
  {id: 'lyleEco', title: 'A teaspoon', due: () => s3Run('rk1') && !s3Run('er1') && !s3Run('hl1'), steps: [
    s3Line('erLyle', 'Lyle', 'You there. You braked eleven times a lap. Do you know where that energy went?'), s3Line('erLyle', 'You', 'Into the brakes?'),
    s3Line('erLyle', 'Lyle', 'Into the sky. Professor Lyle. Physics, forty years. I run a rally on the country road circuit. Same road for everyone, a fair time limit, and whoever burns the least fuel wins.'),
    s3Line('erLyle', 'You', 'So you win by going slowly.'), s3Line('erLyle', 'Lyle', 'You win by not wasting anything. It is much harder. Hank has entered nine times.'),
    s3Card('erCard', "The Professor's Economy Rally is open at the Country road circuit: gas and diesel cars up to 150 hp. It is on RaceDay, on the side.")]},
  {id: 'lyleEcoWon', title: 'The new graph', due: () => s3Won('er1'), steps: [
    s3Line('erLyle', 'Lyle', 'I have brought you something. It is the teaspoon.'), s3Line('erLyle', 'You', 'Is it a trophy?'),
    s3Line('erLyle', 'Lyle', 'It is a teaspoon. That is how much you had left over me. I measured.'), s3Line('erLyle', 'You', 'What did Hank get?'),
    s3Line('erLyle', 'Lyle', 'Hank got coffee.')]}
);
function erBoard(K, g, W, H, t) {
  const {u, cx, R, poly} = K; R(0, 0, W, H, '#5a4a3a'); R(cx - 560 * u, 50 * u, 1120 * u, 470 * u, '#8a6038'); R(cx - 544 * u, 66 * u, 1088 * u, 438 * u, '#26423a');
  const x0 = cx + 90 * u, y0 = 440 * u; g.strokeStyle = '#e8e6da'; g.lineWidth = 4 * u; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x0, 130 * u); g.lineTo(x0, y0); g.lineTo(x0 + 400 * u, y0); g.stroke();   // the graph: mileage against speed, and the sweet spot
  const f = a => y0 - (40 + 235 * Math.exp(-Math.pow((a - 0.42) / 0.3, 2))) * u;
  g.strokeStyle = '#ffd86a'; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40; g[i ? 'lineTo' : 'moveTo'](x0 + 380 * a * u, f(a)); } g.stroke();
  const a = 0.42 + 0.3 * Math.sin(t * 0.8); K.circle(x0 + 380 * a * u, f(a), 10 * u, '#f2eee4');
  K.text('MILES PER GALLON', x0 + 200 * u, 104 * u, 26, '#e8e6da'); K.text('SPEED', x0 + 200 * u, 472 * u, 22, '#e8e6da');
  R(0, 600 * u, W, H - 600 * u, '#4a3626'); R(0, 600 * u, W, 8 * u, '#6a4e36');
}
Object.assign(S3_SCENES, {
  erCard(g, W, H, t) { erBoard(sceneKit(g, W, H), g, W, H, t); },
  // Lyle at his blackboard: a wine-red jacket and a tie, white hair, round glasses, a teaspoon held up
  erLyle(g, W, H, t) {
    const K = sceneKit(g, W, H), {u, cx, rr, ell, circle} = K, x = cx - 220 * u, top = H * 0.2; erBoard(K, g, W, H, t);
    for (const s of [-1, 1]) circle(x + s * 54 * u, top + 42 * u, 28 * u, '#dcd8d0'); ell(x, top + 26 * u, 62 * u, 34 * u, 0, '#dcd8d0');
    s3Portrait(K, x, top, {coat: '#7a2a30', shirt: '#f2efe6', tie: '#2a3a5a', lapel: '#651f26', skin: '#e6bd9c', skinD: '#c99a78', hair: '#dcd8d0', brow: -4});
    g.strokeStyle = '#3a3a40'; g.lineWidth = 4 * u; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 24 * u, top + 78 * u, 18 * u, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(x - 6 * u, top + 76 * u); g.lineTo(x + 6 * u, top + 76 * u); g.stroke();
    s3Smile(K, g, x, top + 118 * u, 18, 8);
    const y = top + (430 + 4 * Math.sin(t * 2)) * u; rr(x + 121 * u, y - 86 * u, 8 * u, 84 * u, 4 * u, '#c9ccd0'); ell(x + 125 * u, y - 104 * u, 15 * u, 23 * u, 0, '#dfe2e6');
  }
});
