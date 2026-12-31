/* ---------- Story mode: cars that don't run ---------- */
// Two of each day's Marketplace listings are dead cars, sold cheap (2026-12-29). The ad only says what the car does when you
// turn the key; what is really wrong shows when you look under the hood at the meetup, or once you have found it on your own bench.
// So a car that "cranks but won't fire" may need a $140 fuel pump or a whole engine.
//
//   l.nr / car.nr   {k: which fault (DC_FAULTS), s: which symptom the ad gives (DC_SIGNS), known: 1 once you have seen it}
//   s3Dead(car)     it cannot be driven, raced or made current. Fixing the fault takes nr away (dcFixed, from s3FinishJob)
//   car.at 'tow'    bought but not in a garage yet: with car.spot it still stands at the seller's, without it is on your
//                   trailer (409-trailer.js). dcRay sends Ray Lomax's flatbed for it instead, for a fee by the distance.
// Saves from before have no nr on anything, so every car in them runs; their first dead cars come with the next day's ads.
const DC_FAULTS = {
  battery: {w: 18, name: 'Dead battery', kit: 'Battery', what: 'A new battery and clean terminals.', find: 'The battery is swollen and stone dead. Nothing else looks wrong.', skill: 'basics', tools: ['hand'], secs: 4, min: 95},
  starter: {w: 18, name: 'Burned-out starter', kit: 'Starter motor', what: 'A rebuilt starter motor and a solenoid.', find: 'One click and nothing. The starter motor is burned out.', skill: 'basics', tools: ['hand', 'jack'], secs: 8, min: 130},
  pump: {w: 22, name: 'Dead fuel pump', kit: 'Fuel pump', what: 'A pump, a filter and new hose.', find: 'No fuel is reaching the engine. The pump is dead.', skill: 'bolt', tools: ['hand', 'jack'], secs: 9, min: 160},
  trans: {w: 18, name: 'Failed transmission', kit: 'Transmission rebuild', what: 'Bearings, seals, synchros or clutch packs, and a lot of clean rags.', find: 'The oil from the transmission is full of glitter. It needs a rebuild.', skill: 'drive', tools: ['hand', 'jack'], secs: 16, min: 480},
  engine: {w: 24, name: 'Blown engine', kit: 'Engine rebuild', what: '', find: 'There is a hole in the block with a rod looking out of it. It needs an engine rebuild.'}
};
const DC_SIGNS = [
  {say: "Turn the key and nothing happens.", fits: ['battery', 'starter', 'engine']},
  {say: "Clicks once, won't turn over.", fits: ['battery', 'starter', 'engine']},
  {say: "Cranks fine, won't fire.", fits: ['pump', 'engine']},
  {say: "Quit on the highway and never started again.", fits: ['pump', 'engine', 'starter']},
  {say: "Ran when parked. That was a while ago.", fits: ['battery', 'starter', 'pump', 'engine', 'trans']},
  {say: "Starts, but it won't move under its own power.", fits: ['trans']},
  {say: "Made a bad noise and stopped. Haven't touched it since.", fits: ['engine', 'trans', 'starter']}
];
const DC_WAIT_MAX = 3;   // how many can stand waiting at sellers' places at once
// The small jobs join the bench and CrankCase's kits as services (the blown engine is the rebuild that was there already)
for (const k in DC_FAULTS) { const F = DC_FAULTS[k]; if (F.min) S3_SVC[k] = {skill: F.skill, tools: F.tools, secs: F.secs, name: F.kit, k: 0, min: F.min, fx: true, what: F.what}; }
const s3Dead = c => !!(c && c.nr), dcHides = c => !!(c && c.nr && !c.nr.known);   // (dcHides: you don't know what is wrong yet)
const dcSay = c => DC_SIGNS[c.nr.s].say;
const dcFind = c => DC_FAULTS[c.nr.k].find;

// ---- The day's dead cars, added to makeMarket's list from dice of their own, so the rest of the day's ads stay as they were
const dcCan = r => { const C = CARS[r.body], sh = C && C.shape; if (r.special || !sh || sh.bike || sh.trike || sh.anim || C.horse || C.electric || C.trikeTips || C.semi || !C.mass) return false; const f = wkFoot(r.body); return f.u1 - f.u0 < 5.55 && f.w < 1.15 && C.mass < 2200; };
function dcListings(day) {
  const rnd = seeded(day * 7019 + 431), pick = a => a[Math.floor(rnd() * a.length)], pool = ROSTER.filter(dcCan), out = [];
  for (const [lo, hi] of [[0, 5000], [2500, 12000]]) {
    const r = pick(pool.filter(q => q.price > lo && q.price <= hi && !out.some(l => l.id === q.id))); if (!r) continue;
    let w = rnd() * Object.values(DC_FAULTS).reduce((a, F) => a + F.w, 0), k = 'battery';
    for (const id in DC_FAULTS) { w -= DC_FAULTS[id].w; if (w <= 0) { k = id; break; } }
    const signs = DC_SIGNS.map((q, i) => i).filter(i => DC_SIGNS[i].fits.includes(k)), s = pick(signs);
    const was = Math.round(35 + rnd() * 50), body = Math.round(20 + rnd() * 55), rust = Math.round(15 + rnd() * 60);   // (was: the engine before anything broke; the price goes by that, so it gives nothing away)
    const yrs = r.years || [r.year, r.year], year = yrs[0] + Math.floor(rnd() * (yrs[1] - yrs[0] + 1)), cond = (was + body + 100 - rust) / 300;
    out.push({id: r.id, year, engine: k === 'engine' ? 2 : was, body, rust, oil: Math.round(3 + rnd() * 30), miles: Math.round((90 + rnd() * 150) * 1000), note: DC_SIGNS[s].say,
      price: Math.max(150, Math.round(r.price * (1 + 0.03 * (year - yrs[0])) * (0.45 + 0.75 * cond) * (0.3 + rnd() * 0.2) / 25) * 25), sold: false, fe: null, feLabel: '', fb: null,
      paint: rnd() < 0.35 ? pick(PAINTS.filter(q => q[1] && q[1] !== r.paint))[1] : null, tread: Math.round(5 + rnd() * 45), fuelPct: Math.round(rnd() * 12), nr: {k, s}});
  }
  return out;
}

// ---- Bought, and still at the seller's
const dcWaiting = () => CAREER && CAREER.cars ? CAREER.cars.filter(c => c.at === 'tow' && c.spot) : [];
// Roughly where everything is (world meters), for Ray's price: the computer can ask before the world has been built
const DC_XY = {'mfarm': [2550, 5700], 'mbody': [3250, 4150], 'mstand': [5500, 3900], 'mcabin': [3850, 7100], 'mtow': [9200, 4850], 'mall1': [7850, 5150], 'mall2': [7950, 5250], 'mg:143 Maple St': [5000, 4900], 'mg:513 Maple St': [5350, 4900], 'mg:581 Oak St': [5400, 5000], 'mg:117 Elm St': [5000, 5100], 'mg:144 Birch St': [5000, 5200], 'mg:133 Pine St': [5000, 5400], 'mg:541 Pine St': [5350, 5400], 'mg:163 4th Ave': [5250, 4950], 'wb:119 Willow Bend Dr': [3050, 4750], 'wb:766 Willow Bend Dr': [3600, 4850], 'wb:269 Heron Way': [3150, 4900], 'wb:615 Heron Way': [3450, 4900], 'wb:907 Aspen Ct': [3400, 4850], 'wb:219 Cedar Knoll Ct': [2900, 5000], 'storage': [4350, 4800], 'unit4': [4350, 4800], 'bay': [6100, 5150], 'house': [3150, 5150], 'ware': [11150, 4800]};
function dcRayFee(spot) {
  const a = DC_XY[spot], b = DC_XY[s3HomeId()], d = a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 4000;
  return Math.round((350 + 250 * clamp(d / 8000, 0, 1)) / 10) * 10;
}
function dcOwn(l) {   // the listing becomes your car, standing where it stood
  const c = s3AddCar(l, 'marketplace'); c.nr = Object.assign({}, l.nr); c.at = 'tow'; c.spot = l.ad.spot;
  if (CAREER.current === c.uid) CAREER.current = null;   // (never the car you drive)
  return c;
}
// ray: he brings it home in the same deal; otherwise it waits for you
const dcBuyWhy = (l, ray) => { const p = s3AskPrice(l) + (ray ? dcRayFee(l.ad.spot) : 0); return CAREER.money < p ? `Need ${fmt$(p - CAREER.money)} more` : ray && s3Free(l.id) <= 0 ? 'No space at home' : !ray && dcWaiting().length >= DC_WAIT_MAX ? 'Too many cars waiting' : ''; };
function dcBuy(l, ray) {
  if (!l || l.sold || !l.nr || !l.ad || !CAREER.market.list.includes(l) || dcBuyWhy(l, ray)) return null;
  CAREER.money -= s3AskPrice(l); l.sold = true; if (l.meet) s3MeetEnd(l);
  const c = dcOwn(l); if (ray) dcRay(c); careerSave(); S3G.t = -1;
  return c;
}
function dcRay(c) {
  const fee = c && c.spot ? dcRayFee(c.spot) : 0;
  if (!fee || CAREER.money < fee || s3Free(c.id) <= 0) return false;
  CAREER.money -= fee; delete c.spot; c.at = s3HomeId(); careerSave(); S3G.t = -1;
  return true;
}
const dcRayWhy = c => CAREER.money < dcRayFee(c.spot) ? `Need ${fmt$(dcRayFee(c.spot) - CAREER.money)} more` : s3Free(c.id) <= 0 ? 'No space at home' : '';

// ---- The Marketplace page: a dead car's buttons, and the ones waiting for a tow on top
function dcCardRows(l, i) {
  if (l.sold) return '<div class="cr-row"><span></span><button class="cr-btn ghost" disabled>Sold</button></div>';
  const b = (ray, t) => { const why = dcBuyWhy(l, ray); return `<button class="cr-btn ghost" data-pc="dc-buy" data-ray="${ray ? 1 : ''}" data-i="${i}"${why ? ' disabled' : ''}>${why || t}</button>`; };
  return `<div class="cr-row"><span class="sub">Ray hauls it home: ${fmt$(dcRayFee(l.ad.spot))}</span>${b(true, 'Buy it, send Ray')}</div><div class="cr-row"><span class="sub">Or fetch it with a trailer</span>${b(false, 'Buy it, leave it there')}</div>`;
}
function dcWaitHtml() {
  const L = dcWaiting(); if (!L.length) return '';
  return '<h4 class="bs-h">Waiting for a tow</h4>' + L.map(c => { const why = dcRayWhy(c); return `<div class="pp-row"><div><b>${carTitle(c)}</b><div class="sub">At ${S3_MEETS[c.spot].at}. Fetch it with a trailer, or Ray Lomax brings it on his flatbed.</div></div><span class="cr-price">${fmt$(dcRayFee(c.spot))}</span>
    <button class="cr-btn" data-pc="dc-send" data-uid="${c.uid}"${why ? ' disabled' : ''}>${why || 'Send Ray'}</button></div>`; }).join('');
}
document.addEventListener('click', e => {
  const b = e.target.closest('#s3pc [data-pc^="dc-"]'); if (!b || b.disabled || !SM3.on) return;
  let c, home;
  if (b.dataset.pc === 'dc-buy') { home = !!b.dataset.ray; c = dcBuy(CAREER.market.list[Number(b.dataset.i)], home); }
  else { home = true; c = dcWaiting().find(q => q.uid === Number(b.dataset.uid)); if (c && !dcRay(c)) c = null; }
  if (!c) return;
  sfx('ding'); if (home) s3GarAgain();   // (rebuilt with the car parked)
  s3PcOpen('market');
  s3PcRender(home ? `Ray dropped off the ${carTitle(c)} at your unit. It doesn't run: press R on it to find out why.` : `Bought: ${carTitle(c)}. It stays at ${S3_MEETS[c.spot].at} until you fetch it. It is on your map.`);
});

// ---- At the seller's: bought, and now what? (from s3MeetBuy and s3MeetSoldTalk; again at the car on foot, 409-trailer)
function dcSoldTalk(c, l) {
  const why = dcRayWhy(c), fee = dcRayFee(c.spot);
  s3MeetOpen(l ? s3Seller(l).name : carTitle(c), `${l ? `<p style="font-style:italic">${S3_SELLER_SAYS.sold[l.ad.t]}</p>` : ''}<p><b>The ${carTitle(c)} is yours,</b> but it isn't going anywhere by itself.</p>
    <p>Fetch it with a car trailer: they rent for ${fmt$(HL_RENT)} a day at Lomax Towing and Cedar Self Storage. It can stand here until you do. Or Ray Lomax hauls it to ${s3GarPark(s3HomeId())} for ${fmt$(fee)}.</p>
    <div class="cr-row" style="justify-content:flex-start"><button type="button" class="cr-btn" data-s3mt="dc-ray" data-uid="${c.uid}"${why ? ' disabled' : ''}>${why || `Call Ray · ${fmt$(fee)}`}</button></div>`,
    "I'll fetch it", s3MeetClose);
}
function dcMeetBuy(l) {
  const c = dcBuy(l, false); if (!c) return s3MeetTalk('"Come back when you can take it."');
  SM3.sold = {l, uid: c.uid, nr: true}; sfx('ding');
  dcSoldTalk(c, l);
}
$('ovB').addEventListener('click', ev => {
  const b = ev.target.closest('[data-s3mt="dc-ray"]'); if (!b || b.disabled || !SM3.on || !SM3.talk) return;
  const c = dcWaiting().find(q => q.uid === Number(b.dataset.uid)); s3MeetClose();
  if (c && !copsSayNo() && dcRay(c)) { sfx('ding'); log(`Ray winches the ${rosterOf(c).name} onto his flatbed. It will be in ${s3GarPark(c.at)}.`, 'ok'); }
});

// ---- The bench: finding out what is wrong, and then the job that fixes it
const DC_ASK = 25;   // what Bill takes to tell you
const dcAskWhy = () => CAREER.money < DC_ASK ? `Need ${fmt$(DC_ASK)}` : '';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-dcb]'), car = SM3.shop; if (!b || b.disabled || !SM3.on || !car || !car.nr || car.nr.known) return;
  if (b.dataset.dcb === 'ask') { if (dcAskWhy()) return; CAREER.money -= DC_ASK; car.nr.known = 1; careerSave(); sfx('ding'); renderCareer('bill'); $('crTitle').textContent = 'Workbench'; return; }
  GW.work = {car, act: 'diag', ds: {}, name: 'Find the fault', secs: 0, t: 0, spec: GW.spec, tick: 0}; s3ShopClose(); mgOpen(GW.work);
});
function dcFound(W) {   // (from mgFinish)
  GW.work = null; if (!W.car.nr) return;
  const how = mgResult(W, W.car); W.car.nr.known = 1; const say = `${DC_FAULTS[W.car.nr.k].name}.${how} The bench has the job that fixes it.`, C = workClock(WORK_MIN.diag); careerSave(); workShown(say, C);
}
function dcBenchHtml(car) {
  if (!car.nr) return '';
  if (!car.nr.known) {   // you find out with a meter (409-mechanic-drive.js), or Bill tells you for a few dollars
    const s = dcAskWhy();
    return `<div class="cr-card" style="border-color:var(--bad);margin-bottom:12px"><h3>It doesn't run</h3><div class="sub">"${dcSay(car)}" Find out what is wrong before you buy any parts.</div>
      <div class="cr-row" style="justify-content:flex-start"><button type="button" class="cr-btn" data-dcb="find">Find the fault · ${workText(WORK_MIN.diag)}</button><button type="button" class="cr-btn ghost" data-dcb="ask"${s ? ' disabled' : ''}>${s || `Ask Bill · ${fmt$(DC_ASK)}`}</button></div></div>`;
  }
  const F = DC_FAULTS[car.nr.k], J = S3_SVC[car.nr.k], g = s3Gate(car, 'svc', car.nr.k);
  return `<div class="cr-card" style="border-color:var(--bad);margin-bottom:12px"><h3>It doesn't run: ${F.name.toLowerCase()}</h3><div class="sub">${F.find} ${J.fx ? J.what : ''}</div>
    <div class="cr-row"><span class="sub">It can't be driven until this is fixed.${car.nr.k === 'engine' ? ' Another engine would do it too.' : car.nr.k === 'trans' ? ' Another transmission would do it too.' : ''}</span>${s3GateHtml(g, `data-act="svc" data-kind="${car.nr.k}"`)}</div></div>`;
}
// A job is done (s3FinishJob): did it put the car back on the road?
function dcFixed(car, act, cat) {
  if (!car.nr) return false;
  const k = car.nr.k;
  if (!(act === 'svc' && cat === k || act === 'part' && (k === 'engine' && cat === 'engine' || k === 'trans' && cat === 'box'))) return false;
  delete car.nr; if (car.find) bfRuns(car);   // (a barn find: 409-z-barn-finds)
  if (k === 'engine') car.engine = Math.max(car.engine, 85);   // (another engine put in, not a rebuild: a good used one)
  if (!CAREER.current) CAREER.current = car.uid;
  return true;
}
