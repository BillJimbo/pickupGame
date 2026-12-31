/* ---------- Gino's Pizza in the story (2026-12-20) ---------- */
// The career's delivery jobs, done in the open world. Gino has two shops in the story's county: one on Elm St in Maple
// Grove (the three Maple Grove jobs) and one on Main St downtown (the three downtown jobs, open once you have a medal on
// the Maple Grove Block Party). Drive up to either, stop in the yellow box out front and press T: Gino's order board.
// Take an order and the clock starts at once; the drops are real houses and buildings in the town, each with a yellow
// box on the street and an orange marker over its roof (and a dot on the maps). Stop in the box and hold still a second
// to hand the order over. The medals, the pizzas' wear, the pay and the tips are the career's (390, 320): jobTargets,
// timePlace, runPlace, pizzaCap, and a job pays once a story day. Gold on all six gives you Gino's Go.
// Parking the car in your unit (or Backspace, or a tow home) hands the order back.
S3_HOURS.ginos = [10, 23];   // (Gino's is open 10 am to 11 pm)
const S3_GINOS = [
  {id: 'gmg', kind: 'suburb', name: "Gino's Pizza, Maple Grove", short: 'Maple Grove', jobs: ['mg1', 'mg2', 'mg3']},
  {id: 'gdt', kind: 'city', name: "Gino's Pizza, Downtown", short: 'Downtown', jobs: ['dt1', 'dt2', 'dt3']}
];
let SP = null;   // the delivery run in the story: the job, the shop, the drops in world coordinates, the clock and the pizzas
const s3JobById = id => PIZZA_JOBS.find(j => j.id === id);
// A town's road frame, moved into the world by its region's offset
const s3RoadW = (rd, R) => ({cx: rd.cx + R.ox, cy: rd.cy + R.oy, dx: rd.dx, dy: rd.dy, rx: rd.rx, ry: rd.ry});
// The two shops in world coordinates (cached on WORLD): the shop itself, its street frame and the region's road width
function s3Ginos() {
  if (!WORLD) return null;
  if (WORLD.ginos) return WORLD.ginos;
  const out = [];
  for (const G of S3_GINOS) {
    const R = WORLD.regions.find(q => q.kind === G.kind), T = townFor(G.kind);
    if (!R || !T) continue;
    out.push(Object.assign({R, T, rw: R.rw, x: T.shop.x + R.ox, y: T.shop.y + R.oy, road: s3RoadW(T.shop.road, R)}, G));
  }
  return (WORLD.ginos = out);
}
// Where the car is against a road frame: along the street (du) and across it toward the house (lat)
function s3InBox(rd, rw) {
  const du = (S.x - rd.cx) * rd.dx + (S.y - rd.cy) * rd.dy, lat = (S.x - rd.cx) * rd.rx + (S.y - rd.cy) * rd.ry;
  return Math.abs(du) < 7 && lat > -1 && lat < rw + 3;
}
// In a shop's yellow box (in the car, out in the world)
function s3AtGinos() {
  if (!SM3.on || !CAREER_CAR || S.finished || WK.on || EVT !== null) return null;
  const GS = s3Ginos(); if (!GS) return null;
  for (const G of GS) if (Math.abs(S.x - G.road.cx) < 30 && Math.abs(S.y - G.road.cy) < 30 && s3InBox(G.road, G.rw)) return G;
  return null;
}
const s3JobDone = id => { const r = (CAREER.jobs || {})[id], j = s3JobById(id); return !!(r && j && jobPlace(j, r) > 0); };
const s3JobOpen = j => j.id === 'dt1' ? s3JobDone('mg3') : !j.req || s3JobDone(j.req);
const s3JobLock = j => j.id === 'dt1' ? 'a medal on the Maple Grove Block Party first' : `a medal on ${s3JobById(j.req).name} first`;

// ---- The order board (T in the box)
function s3GinoBoard(G) {
  if (Math.abs(S.v) > 1.5) { log('Stop in the box first.'); return; }
  if (copsSayNo()) return;   // (a chase: 367)
  { const shut = s3Closed('ginos'); if (shut) { log(shut); return; } }
  CAREER.jobs = CAREER.jobs || {};
  const gift = s3GinoGiftDue();
  const first = !CAREER.ginoMet; CAREER.ginoMet = true; careerSave();
  const intro = first ? `<p style="font-style:italic">A short man in a flour-white apron leans over the counter. "You're the kid Bill called about? Said you can drive and you're broke. Perfect: I need a driver. Take an order, get it there hot, don't flip the boxes."</p>` : '';
  const out = SP ? `<div class="cr-card" style="margin:6px 0;text-align:left"><h3>Out for delivery: ${SP.job.name}</h3>
    <div class="sub">${SP.drop} of ${SP.spots.length} stops done · clock ${fmtClock(SP.t)} · pizza ${Math.round(SP.pizza)}%</div>
    <div class="cr-row"><span class="sub">Can't make it? Gino can send someone else.</span><button class="cr-btn" data-s3pizza="cancel">Give the order back</button></div></div>` : '';
  const cards = G.jobs.map(id => {
    const j = s3JobById(id), rec = CAREER.jobs[id], open = s3JobOpen(j), tg = s3PizzaTimes(j, s3PizzaSlack()), best = jobPlace(j, rec);
    const paid = rec && rec.paidDay === CAREER.day, ok = open && !SP;
    const why = !open ? `Locked: ${s3JobLock(j)}` : SP ? 'One order at a time' : '';
    return `<div class="cr-card" style="margin:6px 0;text-align:left"><h3>${best ? medalIcon(best) : ''}${j.name}</h3>
      <div class="note">${j.blurb}</div>
      <div class="sub">${j.drops.length === 1 ? 'One stop' : j.drops.length + ' stops'} · gold ${fmtClock(tg.gold)}, silver ${fmtClock(tg.silver)}, bronze ${fmtClock(tg.bronze)}${rec && rec.best !== null ? ` · best ${fmtClock(rec.best)}` : ''}</div>
      <div class="cr-row"><span class="cr-price">${paid ? 'Paid today: practice only' : `Pays ${fmt$(j.base)} + up to ${fmt$(j.tip)} in tips`}</span><button class="cr-btn" data-s3pizza="${id}"${ok ? '' : ' disabled'}>${why || 'Take the order'}</button></div></div>`;
  }).join('');
  $('overlay').querySelector('.lbl').textContent = "Gino's Pizza";
  showOverlay(G.name, `${intro}${gift}<p>The clock starts as soon as you take an order. Each stop has a yellow box on the street and an orange marker over the roof; stop in the box and hold still to hand it over. Corner and brake gently: the boxes slide. Each job pays once a day.${s3PizzaSlack() > 1.03 ? ' <b>There is snow on the streets, so Gino has told everybody to expect a longer wait.</b>' : ''} You have ${fmt$(CAREER.money)}.</p>${out}${cards}`,
    'Not now', () => { $('overlay').hidden = true; });
  SM3.board = {at: 'ginos', again: () => s3GinoBoard(G), shut: '"We\'re closing up. One last order, if you want it."'};
}
$('ovB').addEventListener('click', ev => {
  const b = ev.target.closest('[data-s3pizza]');
  if (!b || b.disabled || !SM3.on) return;
  const G = s3AtGinos();
  if (b.dataset.s3pizza === 'cancel') { s3PizzaAbandon('You hand the order back. Gino sighs and calls his cousin.'); $('overlay').hidden = true; return; }
  const j = s3JobById(b.dataset.s3pizza);
  if (!G || !j || SP || !s3JobOpen(j) || !G.jobs.includes(j.id)) return;
  $('overlay').hidden = true;
  s3PizzaStart(G, j);
});
// Taking an order: each drop is the house (Maple Grove) or the building (downtown) nearest the job's spot, as in the career
function s3PizzaStart(G, job) {
  const R = G.R, T = G.T;
  const spots = job.drops.map(d => {
    const h = townHouse(T, d.at);
    return {house: {x: h.x + R.ox, y: h.y + R.oy, dx: h.dx, dy: h.dy, h: h.h || 0}, road: s3RoadW(h.road, R), who: h.addr.startsWith(d.who) ? h.addr : `${d.who}, ${h.addr}`};   // (a landmark's address already starts with its name)
  });
  SP = {job, G, spots, drop: 0, hold: 0, pizza: 100, t: 0, times: [], lat: 0, brk: 0, warnAt: -99, rw: G.rw};
  sfx('ding');
  log(`${job.name}: ${spots.length === 1 ? 'one stop' : spots.length + ' stops'}. First: ${spots[0].who}. The orange dot on the map shows the way.`, 'ok');
}
function s3PizzaAbandon(msg) {
  if (!SP) return;
  SP = null;
  if (msg) log(msg, 'warn');
}

// Snow in the streets: everybody waits a little longer, up to a third (the times on the board, and the medals by them)
const s3PizzaSlack = () => 1 + 0.35 * Math.max(SEA.town, SEA.main);
const s3PizzaTimes = (job, k) => { const g = jobTargets(job); return {gold: g.gold * k, silver: g.silver * k, bronze: g.bronze * k}; };

// ---- Every physics step of a run (from s3WorldStep): the clock, the pizzas' wear, and the next drop's box
function s3PizzaStep(dt) {
  if (!SP || !SM3.on || S.finished || !$('overlay').hidden || !$('career').hidden) return;
  SP.t += dt; SP.slack = Math.max(SP.slack || 1, s3PizzaSlack());
  // the same loads as the career's raceTick (390): sustained cornering, hard braking, rough ground, a transmission lurch
  const k = Math.min(1, dt / 0.35);
  SP.lat += (Math.abs(S.v * S.r) - SP.lat) * k; SP.brk += (-S.ax - SP.brk) * k;
  let wear = 0;
  if (SP.lat > 5.5) wear += (SP.lat - 5.5) * 3.5;
  if (SP.brk > 7) wear += (SP.brk - 7) * 2.5;
  if (S.off && Math.abs(S.v) > 3) wear += 1;
  if (S.lurchRem > 0) wear += 3;
  if (wear > 0) {
    SP.pizza = Math.max(0, SP.pizza - wear * SP.job.care * (CFG.pizzaCare || 1) * dt);
    if (SP.t - SP.warnAt > 5) { SP.warnAt = SP.t; log(SP.pizza < 30 ? 'The pizzas are a mess in their boxes.' : 'The pizzas slid across the seat.', 'warn'); }
  }
  const s = SP.spots[SP.drop];
  if (s3InBox(s.road, SP.rw) && Math.abs(S.v) < 0.5) {
    SP.hold += dt;
    if (SP.hold > 1) {
      SP.hold = 0; SP.times.push(SP.t); SP.drop++;
      sfx('ding');
      if (SP.drop >= SP.spots.length) return s3PizzaFinish();
      log(`Delivered to ${s.who}. Next: ${SP.spots[SP.drop].who}.`, 'ok');
    }
  } else SP.hold = 0;
}
// The last drop: the medal, the pay and Gino's word, then back to driving
function s3PizzaFinish() {
  const job = SP.job, t = SP.t, pct = SP.pizza, sk = SP.slack || 1, tg = s3PizzaTimes(job, sk);
  const tPlace = timePlace(job, t / sk), place = runPlace(job, t / sk, pct);
  const medal = place ? ['Gold', 'Silver', 'Bronze'][place - 1] : tPlace ? 'No medal' : 'Late';
  const capNote = tPlace && place !== tPlace ? `<p style="color:var(--bad)">Fast enough for ${['gold', 'silver', 'bronze'][tPlace - 1]}, but the pizzas arrived at ${Math.round(pct)}%: ${place ? `that only earns ${medal.toLowerCase()}` : 'no medal for that'}. (80% keeps any medal, 60% earns silver at best, 40% bronze.)</p>` : '';
  const factor = {Gold: 1, Silver: 0.6, Bronze: 0.3, 'No medal': 0, Late: 0}[medal], care = pct / 100;
  const tips = Math.round(job.tip * factor * care * care / 5) * 5, base = medal === 'Late' ? job.base / 2 : job.base;
  CAREER.jobs = CAREER.jobs || {};
  const rec = CAREER.jobs[job.id] || (CAREER.jobs[job.id] = {best: null, runs: 0, paidDay: 0});
  const paid = rec.paidDay !== CAREER.day, pay = paid ? base + tips : 0;
  rec.runs++; if (rec.best === null || t < rec.best) rec.best = t;
  const prev = jobPlace(job, rec); rec.place = place && (!prev || place < prev) ? place : prev;
  if (paid) { rec.paidDay = CAREER.day; CAREER.money += pay; }
  SP = null;
  // newly opened: the next job, or downtown
  const next = PIZZA_JOBS.find(j => (j.req === job.id || (j.id === 'dt1' && job.id === 'mg3')) && s3JobOpen(j) && !(CAREER.jobs[j.id] && CAREER.jobs[j.id].runs));
  const openP = next ? `<p style="color:var(--ok)"><b>${next.name}</b> is open now${next.id === 'dt1' ? ": Gino's downtown shop on Main St has orders for you" : ''}.</p>` : '';
  // gold on all six: Gino's Go
  let giftP = '';
  if (!CAREER.ginoGift && S3_GINOS.every(G => G.jobs.every(id => jobPlace(s3JobById(id), CAREER.jobs[id]) === 1))) {
    CAREER.ginoGift = true; CAREER.ginoGoDue = true;
    giftP = `<p style="color:var(--ok)"><b>Gold on every delivery!</b> Gino wipes flour off his hands: "Six for six. Nobody does that. Take the shop's Go, she's yours, the pizza box keeps everything perfect."</p>` + s3GinoGiftDue(true);
  }
  careerSave();
  const line = medal === 'Late' ? '"Late! They want it free. I\'ll give you half, because I like Bill."'
    : pct < 40 ? '"Did you deliver these or play catch with them?"'
    : medal === 'Gold' ? '"Fast and the cheese is still on top. That\'s my driver."' : '"Not bad. Customers are happy, mostly."';
  $('overlay').querySelector('.lbl').textContent = "Gino's Pizza";
  showOverlay(`${job.name}: ${medal === 'Late' ? 'late' : medal === 'No medal' ? 'no medal' : medal}`,
    `<p>Time ${fmtClock(t)} (gold ${fmtClock(tg.gold)}, silver ${fmtClock(tg.silver)}, bronze ${fmtClock(tg.bronze)}) · Pizza ${Math.round(pct)}%</p>
     <p>${paid ? `Gino pays <b>${fmt$(base)}</b> for the run${tips ? ` and you keep <b>${fmt$(tips)}</b> in tips` : ', and nobody tipped'}. Total <b>${fmt$(pay)}</b>.` : 'You already did this job today, so this run was for practice. Gino has new orders tomorrow.'}</p>
     ${capNote}<p style="font-style:italic">Gino: ${line}</p>${openP}${giftP}`,
    'Back to driving', () => { $('overlay').hidden = true; });
}
// Gino's Go goes to your unit when it has room; until then he keeps it at the shop (said on the board, or with the gift)
function s3GinoGiftDue(now) {
  if (!CAREER.ginoGoDue) return '';
  if (s3Free('ginogo') > 0) {
    CAREER.ginoGoDue = false;
    CAREER.cars.push({uid: CAREER.nextUid++, id: 'ginogo', year: 1931, engine: 96, body: 95, rust: 0, oil: 100, miles: 1800, paint: null, parts: {fi: 'none'}, owned: {}, partsSpent: 0, from: 'gift'});
    careerSave();
    return `<p style="color:var(--ok)">Gino's nephew rides the Gino's Pizza Mazda-Go over to your unit. It's parked there now.</p>`;
  }
  return `<p style="color:var(--warn,#e0b72a)">${now ? '' : 'Gino: '}"Your unit's full? I'll keep the Go here until you have a space."</p>`;
}

// ---- Drawing: the yellow boxes (the shops', and the next drop's) on the ground, the marker over the next drop
function s3BoxPaint(rd, rw) {
  const c = (du, off) => atRoad(rd, du, off), A = c(-7, 0.3), B = c(7, 0.3), C = c(7, rw - 0.3), D = c(-7, rw - 0.3);
  for (const [p, q] of [[A, B], [B, C], [C, D], [D, A], [A, C], [B, D]]) lotPaint(p.x, p.y, q.x, q.y, 0.35, '#e8c84a');
}
function s3PizzaMarks() {
  if (!SM3.on) return;
  const GS = s3Ginos(); if (!GS) return;
  for (const G of GS) if (Math.hypot(G.road.cx - CAMX, G.road.cy - CAMY) < 220) s3BoxPaint(G.road, G.rw);
  const s = SP && SP.spots[SP.drop];
  if (s && Math.hypot(s.road.cx - CAMX, s.road.cy - CAMY) < 220) s3BoxPaint(s.road, SP.rw);
}
// The marker shows from anywhere, over hills and buildings, so the next drop is always easy to find (2D, as the career's)
function s3PizzaItems(items, dist) {
  const s = SP && SP.spots[SP.drop];
  if (!s) return;
  const h = s.house, d = dist(h.x, h.y);
  if (d > 6 && d < 900) items.push({d: d - 0.5, fn: () => {
    const cp = {x: h.x, y: h.y, hx: h.dx, hy: h.dy}, z0 = h.h + 4.2;
    drawBox(cp, -0.08, 0.08, -0.08, 0.08, z0, z0 + 4.8, '#d9d4c6', '#e8e4da', '#c4beb0', null);
    drawBox(cp, -0.7, 0.7, -0.7, 0.7, z0 + 4.8, z0 + 6.2, '#f0a93a', '#ffc25a', '#d88a1e', null);
  }});
}
// The maps: Gino's two shops (a red, white and green square) and the next drop (an orange dot, held to the edge)
function s3GinoMark(x, y, r) {
  ctx.fillStyle = '#b51f24'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.rect(x - r, y - r, r * 2, r * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1f6a3a'; ctx.fillRect(x - r + 1, y - r + 1, r * 0.66, r * 2 - 2);
  ctx.fillStyle = '#eae6dc'; ctx.fillRect(x - r / 3, y - r + 1, r * 0.66, r * 2 - 2);
}
function s3DropDot(x, y, r) {
  const p = 1 + 0.25 * Math.sin(performance.now() / 180);
  ctx.fillStyle = '#ff9a2e'; ctx.strokeStyle = '#1a1206'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, r * p, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}
function s3PizzaMini(x0, y0, size, k) {
  const GS = s3Ginos(); if (!GS) return;
  const at = (x, y) => [clamp(x0 + size / 2 + (x - S.x) * k, x0 + 5, x0 + size - 5), clamp(y0 + size / 2 + (y - S.y) * k, y0 + 5, y0 + size - 5)];
  for (const G of GS) { const [x, y] = at(G.x, G.y); s3GinoMark(x, y, 4.5); }
  const s = SP && SP.spots[SP.drop];
  if (s) { const [x, y] = at(s.house.x, s.house.y); s3DropDot(x, y, 4); }
}
// The run's card under the money line: the stops, the clock against the next medal, the pizzas
function s3PizzaHud(x1, y) {
  if (!SP) return;
  const job = SP.job, tg = s3PizzaTimes(job, SP.slack || 1), t = SP.t;
  const next = t <= tg.gold ? ['Gold', tg.gold] : t <= tg.silver ? ['Silver', tg.silver] : t <= tg.bronze ? ['Bronze', tg.bronze] : null;
  const way = h => { const a = wrapA(Math.atan2(h.y - S.y, h.x - S.x) - S.h); return Math.abs(a) < 0.6 ? 'ahead' : Math.abs(a) > 2.5 ? 'behind' : a > 0 ? 'right' : 'left'; };
  const rows = SP.spots.map((s, i) => {
    const done = i < SP.drop, now = i === SP.drop, name = s.who.length > 30 ? s.who.slice(0, 29) + '…' : s.who;
    return [(done ? '✓ ' : now ? '▸ ' : '· ') + name + (now ? `  ${Math.round(Math.hypot(s.house.x - S.x, s.house.y - S.y))} m ${way(s.house)}` : ''), done ? '#8fd08a' : now ? '#fff4d8' : 'rgba(232,230,224,0.6)'];
  });
  const hgt = 26 + rows.length * 16 + 36;
  ctx.save();
  ctx.font = '500 11.5px system-ui, sans-serif';
  const w = Math.max(200, 16 + Math.max(...rows.map(r => ctx.measureText(r[0]).width)));   // (as wide as the longest line)
  ctx.fillStyle = 'rgba(12,14,16,0.72)'; ctx.fillRect(x1 - w, y, w, hgt);
  ctx.textAlign = 'left'; ctx.font = '700 13px system-ui, sans-serif'; ctx.fillStyle = '#ffc25a';
  ctx.fillText("Gino's · " + job.name, x1 - w + 8, y + 17);
  ctx.font = '500 11.5px system-ui, sans-serif';
  rows.forEach(([s, c], i) => { ctx.fillStyle = c; ctx.fillText(s, x1 - w + 8, y + 36 + i * 16); });
  const yb = y + 36 + rows.length * 16 + 4;
  ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.fillStyle = '#e8e6e0';
  ctx.fillText(`Clock ${fmtClock(t)}  ` + (next ? `${next[0]} by ${fmtClock(next[1])}` : ''), x1 - w + 8, yb);
  if (!next) { ctx.fillStyle = '#e2552f'; ctx.fillText('Late', x1 - 44, yb); }
  const pz = Math.round(SP.pizza);
  ctx.fillStyle = '#e8e6e0'; ctx.fillText('Pizza ', x1 - w + 8, yb + 16);
  ctx.fillStyle = condColor(pz); ctx.fillText(pz + '%', x1 - w + 8 + ctx.measureText('Pizza ').width, yb + 16);
  ctx.restore();
}
