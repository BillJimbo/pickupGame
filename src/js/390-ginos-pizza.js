/* ---------- Gino's Pizza: delivery runs, the first paid work in the career ---------- */
// Bill's old friend Gino runs a pizza place on the winding country road (the circuit). Each job starts outside the shop with the engine off.
// Drive round the circuit to each house, stop in the yellow box out front, and hold still a moment to hand over the order.
// The clock runs from the first crank. Hard cornering, hard braking and the grass slide the pizzas around in their boxes,
// and the tips shrink with them. A job pays once a day; Next day on the home screen brings new orders.
// u is meters along the circuit from the start line; the shop sits at SHOP_U.
const SHOP_U = 25;
const PIZZA_JOBS = [
  // The country road: Gino's first shop sits on the winding valley road, and its orders go out to farms and the fairground
  {id: 'lunch', name: 'Farmhand Lunch', blurb: 'One large pepperoni out to the Henderson farm, down the winding valley road. Easy money, if you can find first gear.',
   drops: [{u: 650, who: 'the Henderson farm', col: '#c9b79a'}], base: 120, tip: 80, care: 1},
  {id: 'double', name: 'Barn Dance Supper', blurb: 'Two stops on one run: the Okafor dairy for supper, then the old feed store where the barn dance crew is setting up.',
   drops: [{u: 950, who: 'the Okafor dairy', col: '#9fb3c8'}, {u: 1750, who: 'the feed store', col: '#b88a6a'}], base: 220, tip: 160, care: 1},
  {id: 'party', name: 'County Fair Order', blurb: 'Seven pizzas for the county fair, split across three stops round the whole valley. Corner gently: it is all curves and cattle grids.',
   drops: [{u: 800, who: 'the Delgado orchard', col: '#d8c690'}, {u: 1600, who: "the Parks' hay barn", col: '#a9b98e'}, {u: 2500, who: 'the fairground gate', col: '#c99a9a'}],
   base: 400, tip: 300, care: 1.4, req: 'double'},
  // Gino's second shop, in Maple Grove. Drops are given as a spot on the map; the nearest house there gets the order.
  {id: 'mg1', map: 'suburb', name: 'Maple Grove Lunch',
   blurb: "Gino's opened a second shop out in Maple Grove. Two lunch orders across town. Watch the corners: it's all junctions out here.",
   drops: [{at: [330, 285], who: 'the Nguyens'}, {at: [115, 150], who: 'the Kowalskis'}], base: 260, tip: 160, care: 1},
  {id: 'mg2', map: 'suburb', name: 'School Night', req: 'mg1',
   blurb: 'Three families, one homework deadline, nobody wants to cook. The far corners of town.',
   drops: [{at: [470, 85], who: 'the Patels'}, {at: [515, 440], who: 'the Johnsons'}, {at: [50, 485], who: 'the Okonkwos'}], base: 380, tip: 240, care: 1.1},
  {id: 'mg3', map: 'suburb', name: 'Block Party', req: 'mg2',
   blurb: 'Twelve pizzas for the Maple Grove block party, spread over four houses on the edge of town. Stacked high, so drive smooth.',
   drops: [{at: [15, 30], who: 'the Garcias'}, {at: [270, -15], who: 'the Andersens'}, {at: [515, 250], who: 'the soccer team'}, {at: [330, 515], who: 'the Hoffmans'}],
   base: 520, tip: 360, care: 1.3},
  // (Downtown's landmark drops stand on the landmarks themselves, 330, so the order goes to their door.)
  // Gino's third shop, downtown, opened for you once you have gold on all six deliveries (needGold). Buildings take the
  // orders: the drop is the door of the one nearest the spot.
  {id: 'dt1', map: 'city', name: 'Office Lunch Rush', needGold: true,
   blurb: "Gino's new downtown shop, and the lunch rush is on. Two office towers, two receptionists who want it hot. The red lights are the least of your worries.",
   drops: [{at: [430, 125], who: 'Hartley & Sons, 9th floor'}, {at: [130, 365], who: 'the city newsroom'}], base: 450, tip: 300, care: 1.1},
  {id: 'dt2', map: 'city', name: 'Theater Night', req: 'dt1',
   blurb: 'Curtain at eight. Three stops: the box office, the cast at the stage door and the critics at the hotel bar. Nobody wants a cold slice at intermission.',
   drops: [{at: [530, 26], who: 'the Grand Theater box office'}, {at: [210, 485], who: 'the stage door'}, {at: [380, 263], who: 'the Hotel Royale'}], base: 650, tip: 420, care: 1.2},
  {id: 'dt3', map: 'city', name: 'City Hall Banquet', req: 'dt2',
   blurb: 'The mayor ordered forty pizzas for the city council, plus the firehouse, the hospital night shift and a very hungry radio station. Four stops, all across downtown.',
   drops: [{at: [60, 82], who: 'City Hall'}, {at: [548, 142], who: 'Firehouse No. 3'}, {at: [300, 569], who: 'Mercy Hospital'}, {at: [522, 381], who: 'WKRP radio'}], base: 900, tip: 600, care: 1.35}
];
PIZZA_JOBS[1].req = 'lunch';
// A Maple Grove drop's house: the one nearest the spot given in the job
const suburbHouse = at => townHouse(SUBURB, at);
// How far a job drives: along the circuit, or street by street (along the grid) through Maple Grove
function jobDistance(job) {
  const T = townFor(job.map);
  if (!T) return job.drops[job.drops.length - 1].u - SHOP_U;
  let D = 0, at = T.shop.road;
  for (const d of job.drops) { const r = townHouse(T, d.at).road; D += Math.abs(r.cx - at.cx) + Math.abs(r.cy - at.cy); at = r; }
  return D;
}
// Medal times grow with the distance and the number of stops. The bronze time is Gino's promise to the customer.
function jobTargets(job) {
  const D = jobDistance(job), n = job.drops.length;
  // Town driving is slower: every block ends in a junction
  if (townFor(job.map)) return {gold: Math.round(18 + D / 14 + 6 * n), silver: Math.round(22 + D / 11 + 7 * n), bronze: Math.round(30 + D / 8 + 8 * n)};
  return {gold: Math.round(12 + D / 22 + 4 * n), silver: Math.round(15 + D / 17 + 5 * n), bronze: Math.round(20 + D / 12 + 6 * n)};
}
const fmtClock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
let RACE = null;   // index into PIZZA_JOBS while a delivery run is on
let RS = null;     // the run: next drop, pizza condition, drop times, where the houses are
// Where a point along the circuit sits: the road there, its direction and the right-hand side
function roadside(u, off) {
  const p = pointAt(u), rx = -p.dy, ry = p.dx;
  return {x: p.x + rx * off, y: p.y + ry * off, dx: p.dx, dy: p.dy, rx, ry, cx: p.x, cy: p.y};
}
function startRace(i) {
  RACE = i;
  const job = PIZZA_JOBS[i], T = townFor(job.map), town = !!T;
  setMap(town ? job.map : 'circuit');
  S = newState();
  // Each drop is a house with a road frame (see atRoad): on the circuit placed along the road, in Maple Grove an
  // actual house in town. The shop likewise.
  const shop = town ? T.shop : Object.assign(roadside(SHOP_U, CFG.RW + 13), {road: roadside(SHOP_U, 0)});
  const spots = job.drops.map(d => {
    if (!town) return Object.assign({house: roadside(d.u, CFG.RW + 12), road: roadside(d.u, 0)}, d);
    const h = townHouse(T, d.at);
    return {house: h, road: h.road, who: h.addr.startsWith(d.who) ? h.addr : `${d.who}, ${h.addr}`, col: h.col};
  });
  // Parked on the right-hand side of the road outside the shop, facing along the road
  const sp = atRoad(shop.road, 0, town ? 2 : 2.5);
  S.x = sp.x; S.y = sp.y; S.h = Math.atan2(shop.road.dy, shop.road.dx);
  camS = null; THR_HOLD = null; CLU_HOLD = null;
  DUST.length = 0;
  $('log').innerHTML = '';
  RS = {drop: 0, hold: 0, pizza: 100, times: [], warnAt: -99, uiAt: -1, lat: 0, brk: 0, town, shop, spots};
  // Clear the trees off the plots, so nothing stands inside a house
  const plots = [RS.shop].concat(RS.spots.map(s => s.house));
  S.city = S.city.filter(b => plots.every(p => Math.hypot(b.cx - p.x, b.cy - p.y) > 16));
  $('checkT').textContent = "Gino's Pizza"; $('check').hidden = false; renderRaceChecks();
  const tg = jobTargets(job);
  $('overlay').querySelector('.lbl').textContent = "Gino's Pizza";
  showOverlay(job.name, `${fuelWarn(jobDistance(job) * 1.2)}<p>${job.blurb}</p>
    <p>${job.drops.length === 1 ? 'One stop' : job.drops.length + ' stops'}, ${town ? `around ${job.map === 'city' ? 'downtown' : 'Maple Grove'}. The minimap (top right) shows the next one` : 'all along the circuit ahead'}. Each house has a yellow box painted on the road out front and an orange marker over the roof. Stop in the box and hold still to hand the order over.</p>
    <p><b>Gold ${fmtClock(tg.gold)} · Silver ${fmtClock(tg.silver)} · Bronze ${fmtClock(tg.bronze)}</b>. The clock starts when you crank the engine. Later than bronze and the customer doesn't pay.</p>
    <p>Hard cornering, hard braking and the grass slide the pizzas around. Wrecked pizzas, no tips.</p>
    <p class="keys">Same controls as Test Track. Backspace goes back to the career, Esc or &#96; to the title.</p>`,
    'Start the run', () => { $('overlay').hidden = true; log('The order is on the seat. Crank it (I) and go.', 'warn'); });
}
function renderRaceChecks() {
  const job = PIZZA_JOBS[RACE], tg = jobTargets(job);
  const u = RS.town ? 0 : nearestArc(S.x, S.y);
  // In town: how far, and which way from where you are pointing
  const way = h => { const a = wrapA(Math.atan2(h.y - S.y, h.x - S.x) - S.h); return Math.abs(a) < 0.6 ? 'ahead' : Math.abs(a) > 2.5 ? 'behind' : a > 0 ? 'to the right' : 'to the left'; };
  $('checkList').innerHTML = RS.spots.map((s, i) => {
    const done = i < RS.drop, now = i === RS.drop;
    const info = done ? fmtClock(RS.times[i]) : !now ? '' : RS.town ? `${Math.round(Math.hypot(s.house.x - S.x, s.house.y - S.y))} m ${way(s.house)}` : Math.max(0, Math.round(s.u - u)) + ' m ahead';
    return `<li class="${done ? 'done' : now ? 'now' : ''}"><span class="m">${done ? '✓' : now ? '▸' : '·'}</span><span>${s.who}${info ? ' · ' + info : ''}</span></li>`;
  }).join('');
  const t = S.elapsed, next = t <= tg.gold ? ['Gold', tg.gold] : t <= tg.silver ? ['Silver', tg.silver] : t <= tg.bronze ? ['Bronze', tg.bronze] : null;
  const pz = Math.round(RS.pizza);
  $('checkX').innerHTML = `Clock <b>${fmtClock(t)}</b> · ${next ? next[0] + ' by ' + fmtClock(next[1]) : '<span style="color:var(--bad)">Late</span>'}<br>
    Pizza <b style="color:${condColor(pz)}">${pz}%</b>`;
}
// Checked every frame of a run: pizza wear, then whether the car is stopped in the next delivery box
function raceTick(dt) {
  if (!$('career').hidden) return;
  const job = PIZZA_JOBS[RACE];
  // Sideways load from cornering (speed times yaw rate), hard braking, the grass, and a transmission lurch all shift the boxes.
  // The loads are smoothed over about a third of a second: a box only slides under a sustained push, not a twitch.
  const k = Math.min(1, dt / 0.35);
  RS.lat += (Math.abs(S.v * S.r) - RS.lat) * k; RS.brk += (-S.ax - RS.brk) * k;
  // Thresholds and rates were eased (from 4.5 m/s/s at 6 a second and braking past 6 at 5): with keyboard pedals every
  // stop at a house is a full stop at about 7.5 m/s/s, and cars on gold pace corner past half a g, so gold-quality
  // pizza was nearly out of reach in anything but the ATC. Now a full stop on stock tires costs about 1% a second.
  let wear = 0;
  if (RS.lat > 5.5) wear += (RS.lat - 5.5) * 3.5;
  if (RS.brk > 7) wear += (RS.brk - 7) * 2.5;
  if (S.off && Math.abs(S.v) > 3) wear += 1;   // bumpy grass jostles the boxes a little (was 4: too harsh)
  if (S.lurchRem > 0) wear += 3;
  if (wear > 0) {
    RS.pizza = Math.max(0, RS.pizza - wear * job.care * (CFG.pizzaCare || 1) * dt);   // (Gino's Go: its padded box halves it)
    if (S.elapsed - RS.warnAt > 5) { RS.warnAt = S.elapsed; log(RS.pizza < 30 ? 'The pizzas are a mess in their boxes.' : 'The pizzas slid across the seat.', 'warn'); }
  }
  // In the box: within 7 m of the house along the road, on the right-hand side, and stopped for a moment
  const s = RS.spots[RS.drop], du = (S.x - s.road.cx) * s.road.dx + (S.y - s.road.cy) * s.road.dy;
  const lat = (S.x - s.road.cx) * s.road.rx + (S.y - s.road.cy) * s.road.ry;
  if (Math.abs(du) < 7 && lat > -1 && lat < CFG.RW + 3 && Math.abs(S.v) < 0.5) {
    RS.hold += dt;
    if (RS.hold > 1) {
      RS.hold = 0; RS.times.push(S.elapsed); RS.drop++;
      sfx('ding');
      if (RS.drop >= RS.spots.length) return finishRace();
      log(`Delivered to ${s.who}. Next: ${RS.spots[RS.drop].who}.`, 'ok');
    }
  } else RS.hold = 0;
  if (S.elapsed - RS.uiAt > 0.25) { RS.uiAt = S.elapsed; renderRaceChecks(); }
}
// The career day: every finished run (a delivery or a race) counts. After DAY_MIN you may move on to tomorrow from
// Home; the DAY_MAX-th run ends the day by itself. (With no car to drive, you can always move on.)
const DAY_MIN = 2, DAY_MAX = 4;
function advanceDay() { CAREER.day++; CAREER.runsToday = 0; CAREER.market = {day: CAREER.day, list: makeMarket(CAREER.day)}; }
const canAdvance = () => (CAREER.runsToday || 0) >= DAY_MIN || !CAREER.cars.find(c => c.uid === CAREER.current);
// Counts a finished run, and gives a line for its results: how the day stands, or that it is over
function countRun() {
  CAREER.runsToday = (CAREER.runsToday || 0) + 1;
  if (CAREER.runsToday >= DAY_MAX) { advanceDay(); return `<p style="color:var(--accent)">That's ${DAY_MAX} runs today: you call it a night. Day ${CAREER.day} begins, with a new lot at the market.</p>`; }
  return `<p class="sub">Runs today: ${CAREER.runsToday} of ${DAY_MAX}.${CAREER.runsToday >= DAY_MIN ? ' You can call it a day from Home.' : ''}</p>`;
}
function finishRace() {
  S.finished = true;
  renderRaceChecks();
  const job = PIZZA_JOBS[RACE], tg = jobTargets(job), t = S.elapsed;
  // The time sets the medal, and the pizzas' state can only lower it (see runPlace): a rough ride costs medals
  const tPlace = timePlace(job, t), place = runPlace(job, t, RS.pizza);
  const medal = place ? ['Gold', 'Silver', 'Bronze'][place - 1] : tPlace ? 'No medal' : 'Late';
  const capNote = tPlace && place !== tPlace ? `<p style="color:var(--bad)">Fast enough for ${['gold', 'silver', 'bronze'][tPlace - 1]}, but the pizzas arrived at ${Math.round(RS.pizza)}%: ${place ? `that only earns ${medal.toLowerCase()}` : 'no medal for that'}. (80% keeps any medal, 60% earns silver at best, 40% bronze.)</p>` : '';
  const factor = {Gold: 1, Silver: 0.6, Bronze: 0.3, 'No medal': 0, Late: 0}[medal], care = RS.pizza / 100;
  const tips = Math.round(job.tip * factor * care * care / 5) * 5, base = medal === 'Late' ? job.base / 2 : job.base;
  CAREER.jobs = CAREER.jobs || {};
  const rec = CAREER.jobs[job.id] || (CAREER.jobs[job.id] = {best: null, runs: 0, paidDay: 0});
  const paid = rec.paidDay !== CAREER.day, pay = paid ? base + tips : 0;
  rec.runs++; if (rec.best === null || t < rec.best) rec.best = t;
  const prevPlace = jobPlace(job, rec); rec.place = place && (!prevPlace || place < prevPlace) ? place : prevPlace;   // the best medal earned
  if (paid) { rec.paidDay = CAREER.day; CAREER.money += pay; }
  // Enough medals and Gino writes the letter that gets you into the beginner races (reputation level 1)
  const letter = !CAREER.recommended && earnsLetter(medalCounts());
  if (letter) CAREER.recommended = true;
  // Gold on all six of the first deliveries: Gino gives you the shop's Mazda-Go and opens the downtown shop's jobs
  let giftP = '';
  if (!CAREER.ginoGift && PIZZA_JOBS.filter(j => !townFor(j.map) || j.map === 'suburb').every(j => jobPlace(j, CAREER.jobs[j.id]) === 1)) {
    CAREER.ginoGift = true;
    CAREER.cars.push({uid: CAREER.nextUid++, id: 'ginogo', year: 1931, engine: 96, body: 95, rust: 0, oil: 100, miles: 1800, paint: null, parts: {fi: 'none'}, owned: {}, partsSpent: 0});
    giftP = `<p style="color:var(--ok)"><b>Gold on every delivery!</b> Gino wipes flour off his hands: "Six for six. Nobody does that. Take the shop's Go, she's yours, the pizza box keeps everything perfect. And I need you downtown: I'm opening a third shop on Main St." The Gino's Pizza Mazda-Go is in your garage, and three downtown deliveries are open.</p>`;
  }
  const fuelP = fuelBill(), dayP = countRun();
  careerSave();
  const letterP = letter ? `<p style="color:var(--ok)"><b>Gino's recommendation!</b> "My cousin runs the club track. I told him you drive like a maniac but you never drop a pizza. Take this letter." Reputation level 1: the Three-Wheeler Scramble is open. Win both rounds and the other Beginner races open up.</p>` : '';
  const line = medal === 'Late' ? '"Late! They want it free. I\'ll give you half, because I like Bill."'
    : RS.pizza < 40 ? '"Did you deliver these or play catch with them?"'
    : medal === 'Gold' ? '"Fast and the cheese is still on top. You\'re hired. Well, you were already hired."' : '"Not bad. Customers are happy, mostly."';
  $('overlay').querySelector('.lbl').textContent = "Gino's Pizza";
  showOverlay(`${job.name}: ${medal === 'Late' ? 'late' : medal === 'No medal' ? 'no medal' : medal}`,
    `<p>Time ${fmtClock(t)} (gold ${fmtClock(tg.gold)}, silver ${fmtClock(tg.silver)}, bronze ${fmtClock(tg.bronze)}) · Pizza ${Math.round(RS.pizza)}% · Stalls ${S.stalls} · Crunches ${S.grinds}</p>
     <p>${paid ? `Gino pays <b>${fmt$(base)}</b> for the run${tips ? ` and you keep <b>${fmt$(tips)}</b> in tips` : ', and nobody tipped'}. Total <b>${fmt$(pay)}</b>.` : 'You already did this job today, so this run was for practice. Gino has new orders tomorrow.'}</p>
     ${capNote}<p style="font-style:italic">Gino: ${line}</p>${letterP}${giftP}${fuelP}${dayP}`,
    'Back to the career', () => careerGo('races'));
}
// The engine let go mid-run: the order goes to another driver and the car goes to Bill
// Ground layer: driveways up to each house, and the yellow box on the road at the next drop
function drawRaceMarks() {
  const Y = '#e8c84a', drive = rd => { const a = atRoad(rd, 0, CFG.RW + 2.2), b = atRoad(rd, 0, CFG.RW + 8); lotPaint(a.x, a.y, b.x, b.y, 3, '#7d7a74'); };
  if (!RS.town) { for (const s of RS.spots) drive(s.road); drive(RS.shop.road); }   // in town every house already has one
  const s = RS.spots[RS.drop];
  if (!s || S.finished) return;
  const c = (du, off) => atRoad(s.road, du, off), A = c(-7, 0.3), B = c(7, 0.3), C = c(7, CFG.RW - 0.3), D = c(-7, CFG.RW - 0.3);
  for (const [p, q] of [[A, B], [B, C], [C, D], [D, A], [A, C], [B, D]]) lotPaint(p.x, p.y, q.x, q.y, 0.35, Y);
}
// A house set back from the road, facing it: walls, a stepped roof, a door, windows and a mailbox at the curb, and
// sometimes a garage on the side. Maple Grove's houses also have a style (h.st): 0 a ranch, 1 a two-story, 2 a ranch with
// a front porch, 3 a two-story with a porch; shutters by the windows in the house's own color (h.shut)
function drawHouse(h, col, roofCol = '#5a3d33', garage = false) {
  queued(() => {
    const cp = {x: h.x, y: h.y, hx: h.dx, hy: h.dy}, roof = roofCol, rt = tint(roofCol, 0.12), rb = tint(roofCol, -0.15);
    const st = h.st || 0, two = st === 1 || st === 3, top = two ? 5.8 : 3, dz = top - 3, trim = h.trim || '#e8e4da';
    if (garage) {
      drawBox(cp, 4, 7.6, -3, 3, 0, 2.6, col, tint(col, 0.1), tint(col, -0.15), null);
      drawBox(cp, 4.3, 7.3, -3.04, -3, 0, 2.2, '#d8d3c6', '#d8d3c6', '#d8d3c6', null);
      drawBox(cp, 3.9, 7.8, -3.2, 3.2, 2.6, 2.85, roof, rt, rb, null);
    }
    drawBox(cp, -4, 4, -3.5, 3.5, 0, top, col, tint(col, 0.1), tint(col, -0.15), null);
    drawBox(cp, -4.3, 4.3, -3.8, 3.8, 3 + dz, 3.4 + dz, roof, rt, rb, null);
    drawBox(cp, -4.3, 4.3, -2.4, 2.4, 3.4 + dz, 3.8 + dz, roof, rt, rb, null);
    drawBox(cp, -4.3, 4.3, -1, 1, 3.8 + dz, 4.2 + dz, roof, rt, rb, null);
    drawBox(cp, -0.5, 0.5, -3.56, -3.5, 0, 2.1, '#6b4a2e', '#6b4a2e', '#6b4a2e', null);
    const wins = two ? [[-2.6, 1.2], [2.6, 1.2], [-2.6, 4.0], [0, 4.0], [2.6, 4.0]] : [[-2.6, 1.2], [2.6, 1.2]];
    for (const [u, z] of wins) {
      drawBox(cp, u - 0.8, u + 0.8, -3.54, -3.5, z, z + 1.0, '#1c2630', '#1c2630', '#2a3440', null);
      if (h.shut) for (const s of [-1.15, 1.15]) drawBox(cp, u + s - 0.28, u + s + 0.28, -3.58, -3.5, z - 0.05, z + 1.05, h.shut, h.shut, tint(h.shut, -0.2), null);
    }
    if (st >= 2) {   // the front porch: a deck, four posts, a little roof
      drawBox(cp, -4.1, 4.1, -5.7, -3.5, 0, 0.35, '#b8b2a4', '#c8c2b4', '#a29c8e', null);
      for (const u of [-3.85, -1.3, 1.3, 3.85]) drawBox(cp, u - 0.09, u + 0.09, -5.55, -5.37, 0.35, 2.7, trim, trim, tint(trim, -0.15), null);
      drawBox(cp, -4.3, 4.3, -5.9, -3.5, 2.7, 2.95, roof, rt, rb, null);
    }
    drawBox(cp, -2.1, -1.95, -9.1, -8.95, 0, 1.0, '#4a4844', '#5a5853', '#3c3a36', null);
    drawBox(cp, -2.25, -1.8, -9.2, -8.85, 1.0, 1.3, '#e8e4da', '#f2eee4', '#d8d3c6', null);
  });
}
// Gino's: a white shop with a flat roof, a green, white and red awning, and a sign on a pole by the road
function drawShop(h) {
  queued(() => {
    const cp = {x: h.x, y: h.y, hx: h.dx, hy: h.dy};
    drawBox(cp, -6, 6, -4.5, 4.5, 0, 4, '#e8e4da', '#f2eee4', '#d0cbbd', null);
    drawBox(cp, -6.2, 6.2, -4.7, 4.7, 4, 4.3, '#3a3631', '#4a453f', '#2e2b27', null);
    [['#1f6a3a', -6], ['#eae6dc', -2], ['#b51f24', 2]].forEach(([c, u]) => drawBox(cp, u, u + 4, -5.6, -4.5, 2.6, 2.9, c, tint(c, 0.1), tint(c, -0.15), null));
    drawBox(cp, -1, 1, -4.56, -4.5, 0, 2.3, '#1c2630', '#1c2630', '#2a3440', null);
    for (const u of [-4, 4]) drawBox(cp, u - 1.4, u + 1.4, -4.54, -4.5, 0.8, 2.3, '#2a3440', '#2a3440', '#3a4a5a', null);
    drawBox(cp, 5.9, 6.1, -10.2, -10, 0, 4.5, '#4a4844', '#5a5853', '#3c3a36', null);
    drawBox(cp, 5.2, 6.8, -10.3, -9.9, 4.5, 5.6, '#b51f24', '#c8343a', '#eae6dc', null);
  });
}
// The standing pieces of a run: the shop, the houses, and a tall orange marker over the next drop
function addRaceItems(items, dist) {
  if (!RS) return;
  const sh = RS.shop, ds = dist(sh.x, sh.y);
  if (!RS.town && ds < 399 && !hiddenByTerrain(sh.x, sh.y)) glcItem(items, ds, sh.x, sh.y, () => drawShop(sh));
  RS.spots.forEach((s, i) => {
    const h = s.house, d = dist(h.x, h.y);
    if (!RS.town && d < 399 && !hiddenByTerrain(h.x, h.y)) glcItem(items, d, h.x, h.y, () => drawHouse(h, s.col));
    // The marker shows from anywhere, over hills too, so the next drop is always easy to find
    if (i === RS.drop && !S.finished && d > 6) items.push({d: d - 0.5, fn: () => {
      const cp = {x: h.x, y: h.y, hx: h.dx, hy: h.dy};
      const z0 = (h.h || 0) + 4.2;   // over the roof (a downtown building can be 50 m tall)
      drawBox(cp, -0.08, 0.08, -0.08, 0.08, z0, z0 + 4.8, '#d9d4c6', '#e8e4da', '#c4beb0', null);
      drawBox(cp, -0.7, 0.7, -0.7, 0.7, z0 + 4.8, z0 + 6.2, '#f0a93a', '#ffc25a', '#d88a1e', null);
    }});
  });
}
