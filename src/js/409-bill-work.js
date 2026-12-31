/* ---------- Story mode: having Bill do the work ----------
   At Bill's, the bench has a "Have Bill do it" button: pick the repairs, see one quote (parts, labor, total), pay it, and
   leave the car. No skills, tools or CrankCase order: Bill gets the parts, and uses yours if you own the right one. It is
   ready when you next sleep, and waits at Bill's until you drive it out. No mini games, ever.
     car.job = {day: ready from this day, done, items: [{act, ds, name}], total}    (no job: it is not at Bill's)
   A car at Bill's is in no room and can't be driven, raced, sold or worked on, but it keeps its garage space (car.at,
   counted by s3GarFree), so it always has somewhere to go. Never stranded: if you drove the car you leave, Bill runs you
   home, and when it is ready he picks you up free (the garage door, or the computer's Garages page). */
const BW_RATE = 8;    // the least Bill's labor comes to, a second of your own hold-E work, times the car's tier
const BW_RIDE = 20;   // minutes a lift with Bill takes
const BW_COL = '#9fd08a';
const bwAway = c => !!(c && c.job);
const bwJobCars = () => CAREER && CAREER.cars ? CAREER.cars.filter(bwAway) : [];
const bwReady = () => bwJobCars().filter(c => c.job.done);
// Labor: what Bill's price for the whole job (the career's) leaves over the part, at least half the part again, and at
// least a day's-work minimum by the size of the job. Half price once the garage is yours: he only charges for his time.
function bwLabor(car, parts, career, secs) {
  const L = Math.max(career - parts, secs * BW_RATE * tierMul(rosterOf(car).tier), parts * 0.5);
  return Math.ceil(L * (CAREER.cupWon ? 0.5 : 1) / 5) * 5;
}
// Everything Bill can do to this car now: [{id, act, ds, key (the part), name, sub, price, parts, own, labor, total, need}]
function bwJobs(car) {
  const out = [], dead = car.nr && car.nr.k;
  const add = (id, act, ds, name, sub, key, career, secs) => {
    const n = key === 'svc:rust' ? rustPatches(car) : 1, mine = n > 1 ? CAREER.inv.filter(it => it.key === key).slice(0, n) : [];   // (rust takes several patches: yours first)
    // (tires: he takes what the old set has left off the price, or gives it back if the kit is yours)
    const price = key === 'svc:tires' ? s3TireKit(car) : key ? s3ItemPrice(car, key) * n : 0, own = mine.length ? mine : key ? s3FindItem(car, key) || s3FindItem(car, key, true) : null;
    const parts = mine.length ? price / n * (n - mine.length) : own ? s3KitMore(car, key || '', own) : price, labor = bwLabor(car, price, career, secs);
    const back = key === 'svc:tires' ? s3TireBack(car, own) : 0;
    out.push({id, act, ds, key, name, sub: back ? `${sub} · ${fmt$(back)} back for the old set` : sub, back, price, parts, own, labor, total: parts + labor, need: act === 'svc' && ds.kind === dead});
  };
  const svc = (kind, name, sub) => add(kind, 'svc', {kind}, name, sub, 'svc:' + kind, repairCost(car, kind), S3_SVC[kind].secs);
  if (dead && S3_SVC[dead].fx) svc(dead, DC_FAULTS[dead].kit, `It doesn't run: ${DC_FAULTS[dead].name.toLowerCase()}`);
  if (dead === 'engine' || car.engine < 99.5) svc('engine', 'Engine rebuild', dead === 'engine' ? "It doesn't run: blown engine" : `Engine ${Math.round(car.engine)}% to 100%`);
  if (car.oil < 98) svc('oil', 'Oil change', `Oil ${Math.round(car.oil)}%`);
  if (!patchWhyNot(car)) svc('patch', 'Patch the tires', `Tires ${Math.round(treadOf(car))}% to ${Math.round(Math.min(PATCH.upTo, treadOf(car) + PATCH.gain))}%, ${patchesLeft(car)} of ${PATCH.max} patches left`);
  if (treadOf(car) < 99) svc('tires', 'New tires', `Tires ${Math.round(treadOf(car))}%`);
  if (car.rust > 0.5) svc('rust', 'Rust repair', `Rust ${Math.round(car.rust)}%`);
  if (car.body < 99.5 || carDents(car)) svc('body', 'All the bodywork', `Body ${Math.round(car.body)}%, every dent`);
  const L = panelList(car);
  if (freshShare(car) > 0) add('rough', 'panel', {kind: 'rough'}, 'Beat the dents roughly straight', 'Scrapes, lamps and glass stay', null, panelCost(car, 'rough'), 8);
  for (const q of L) add('panel:' + q.id, 'panel', {kind: q.id}, PANEL_JOBS[q.id].name, `${Math.round(q.d * 100)}% damaged`, 'panel:' + q.id, q.cost, PANEL_JOBS[q.id].secs);
  return out;
}
// Bodywork, one rough beating and single panels don't go together, nor patches and new tires
const bwClash = (a, b) => (a === 'patch' && b === 'tires') || (a === 'body' && (b === 'rough' || b.startsWith('panel:'))) || (a === 'rough' && b.startsWith('panel:'));
const bwPicked = car => bwJobs(car).filter(j => j.need || SM3.bw.sel.has(j.id));
// Where a car off the trailer can go once it is done: home if there is room, else any garage of yours that has it
function bwRoomFor(car) {
  const bike = s3IsBike(car), ids = [s3HomeId()].concat(Object.keys(S3_GARAGES).filter(s3HasGar));
  return ids.find(id => s3GarFree(id, bike) > 0) || null;
}
const bwWhyNot = (car, total, n) => !n ? 'Tick what you want done' : car.at === 'tow' && !bwRoomFor(car) ? 'Make room in a garage first: it has to have somewhere to go'
  : total > CAREER.money ? `You need ${fmt$(total - CAREER.money)} more` : '';

// ---- The pages over the room (the bench's panel, so keys, mouse, touch and a controller work as they do there)
function bwPanel(title, html, again = null) {   // (again: draws this page afresh, if a new day comes while it is up)
  GW.keys = {}; GW.work = null; SM3.page = again;
  if (document.pointerLockElement) document.exitPointerLock();
  if (!SM3.shop || SM3.shop === 'lessons' || SM3.shop.uid !== undefined) SM3.shop = 'billwork';
  document.body.classList.add('s3shop');
  const lbl = document.querySelector('#career .cr-top .lbl'); if (lbl) lbl.textContent = "Bill's Garage";
  $('career').hidden = false; $('crTitle').textContent = title; $('crBody').innerHTML = html; crDayPut(); $('crMoney').textContent = fmt$(CAREER.money);
}
const bwRow = (j, on) => `<div class="cr-row" style="border-bottom:1px solid var(--line);padding:8px 0;flex-wrap:nowrap">
  <button type="button" class="cr-btn${on ? '' : ' ghost'}" data-bw="tick" data-id="${j.id}" aria-pressed="${on}"${j.need ? ' disabled' : ''} style="min-width:92px">${j.need ? 'Needed' : on ? '✓ Added' : 'Add'}</button>
  <span style="flex:1;min-width:0"><b>${j.name}</b><span class="sub" style="display:block">${j.sub}</span><span class="sub" style="display:block;opacity:0.75">${j.own && !j.parts ? 'your part' : j.own && !Array.isArray(j.own) ? `your part, and ${fmt$(j.parts)} more in parts` : j.parts ? 'parts ' + fmt$(j.parts) : 'no parts'} · labor ${fmt$(j.labor)}</span></span>
  <b class="cr-price">${fmt$(j.total)}</b></div>`;
function bwOpen(car) {
  if (car.nr) car.nr.known = 1;
  if (!SM3.bw || SM3.bw.uid !== car.uid) SM3.bw = {uid: car.uid, sel: new Set()};
  const J = bwJobs(car), P = bwPicked(car), sum = k => P.reduce((a, j) => a + j[k], 0), why = bwWhyNot(car, sum('total'), P.length), top = $('career').scrollTop;
  const drove = SM3.out && SM3.out.car === car;
  const after = drove ? `You leave it here and Bill runs you home. When it's ready he'll pick you up, free: use the garage door or the computer's Garages page.`
    : `It stays on Bill's side until you drive it out. It keeps its space at ${s3GarThe(car.at === 'tow' ? bwRoomFor(car) || s3HomeId() : s3CarAt(car))}.`;
  bwPanel('Have Bill do it', `<p class="cr-bill">"Leave her with me. You pay for the parts and you pay for my back." ${CAREER.cupWon ? '(Half-price labor: it\'s your garage now.)' : ''}</p>
    <div class="cr-row" style="margin-bottom:6px"><b>${carTitle(car)}</b><button type="button" class="cr-btn ghost" data-bw="back">Back to the bench</button></div>
    ${J.length ? J.map(j => bwRow(j, j.need || SM3.bw.sel.has(j.id))).join('') : '<p class="sub">"Nothing wrong with it that I can see."</p>'}
    <div class="cr-card" style="margin-top:12px">
      <div class="cr-row"><span>Parts</span><span>${fmt$(sum('parts'))}</span></div>
      <div class="cr-row"><span>Labor</span><span>${fmt$(sum('labor'))}</span></div>
      <div class="cr-row"><b>Total, paid now</b><b class="cr-price">${fmt$(sum('total'))}</b></div>
      <div class="sub">Ready in the morning, ${s3Date(CAREER.day + 1)}, once you've slept. ${after} You have ${fmt$(CAREER.money)}.</div>
      <div class="cr-row"><span class="sub">${why}</span><button type="button" class="cr-btn" data-bw="pay"${why ? ' disabled' : ''}>Pay ${fmt$(sum('total'))} and leave it</button></div></div>`, () => bwOpen(car));
  $('career').scrollTop = top;
}
function bwLeave(car) {
  const P = bwPicked(car), total = P.reduce((a, j) => a + j.total, 0);
  if (car.job || bwWhyNot(car, total, P.length) || copsSayNo()) return false;
  const T = hlT(), at = car.at === 'tow' ? bwRoomFor(car) : s3CarAt(car), drove = !!(SM3.out && SM3.out.car === car);
  if (T && T.load === car.uid) { T.load = null; T.flip = false; }
  jtStay(null);   // (with a customer's car on it, it stands right here: 409-z-job-tow)
  if (T && T.on === car.uid) { T.on = null; T.at = at; }   // (your trailer doesn't stay hitched to a car on the lift)
  car.at = at; delete car.spot;
  for (const j of P) for (const it of j.own ? [].concat(j.own) : []) CAREER.inv.splice(CAREER.inv.indexOf(it), 1);
  const back = P.reduce((a, j) => a + j.back, 0);
  CAREER.money += back - total;
  car.job = {day: CAREER.day + 1, done: false, items: P.map(j => ({act: j.act, ds: j.ds, name: j.name})), total};
  if (CAREER.current === car.uid) CAREER.current = (CAREER.cars.find(c => !c.job && !s3Dead(c) && c.at !== 'tow') || {}).uid || null;
  SM3.bw = null; sfx('ding');
  const say = `Bill has the ${rosterOf(car).name}. It's ready tomorrow.${back ? ` You got ${fmt$(back)} for the old tires.` : ''}`;
  if (drove) {   // he runs you home
    s3ShopClose(); SM3.out = null; SM3.foot = null; CAREER.clock = s3Clock() + BW_RIDE; careerSave();
    s3EnterUnit(`${say} He runs you home.`, s3HomeId());
  } else { careerSave(); s3ShopClose(); GW.msg = say; GW.msgT = 5; }
  return true;
}
// The night's work (from s3EndDay)
function bwNight() {
  const notes = [];
  for (const car of bwJobCars()) {
    const J = car.job; if (J.done || CAREER.day < J.day) continue;
    const cur = CAREER.current;
    for (const it of J.items) { crApplyJob(car, it.act, it.ds, true); dcFixed(car, it.act, it.ds.kind); }
    CAREER.current = cur;   // (dcFixed would make it current while it is still at Bill's)
    J.done = true;
    notes.push(`Bill called: your ${rosterOf(car).name} is ready.`);
  }
  return notes;
}
// Drive it out. The car you came in (if any) goes back to its garage, where its space is
function bwPickup(car) {
  if (!car || !car.job || !car.job.done || copsSayNo()) return;
  delete car.job; careerSave();
  s3ShopClose(); SM3.foot = null;
  s3Drive(car, 'bills');   // (last: it may run later, behind the loading screen)
}
// What you are told about them: in the lessons page, on the computer, at the door
const bwState = c => c.job.done ? 'ready to drive out' : 'ready tomorrow';
const bwLines = car => [[carTitle(car), '#e0b72a', 18], [`At Bill's: ${car.job.items.map(i => i.name.toLowerCase()).join(', ')}`, '#b8b4aa', 14],
  [car.job.done ? 'E: drive it out' : 'He is not done with it: ready tomorrow', car.job.done ? BW_COL : '#e2774f', 14]];
function bwBillList() {   // (under Lessons with Bill)
  const L = bwJobCars(); if (!L.length) return '';
  const back = SM3.out && SM3.out.car;
  return `<div class="cr-card" style="margin-bottom:12px"><h3>Cars you left with me</h3>${L.map(c => `<div class="cr-row"><span><b>${carTitle(c)}</b> <span class="sub">${bwState(c)}</span></span>
    ${c.job.done ? `<button type="button" class="cr-btn" data-bw="take" data-uid="${c.uid}">Drive it out</button>` : ''}</div>`).join('')}
    ${back && L.some(c => c.job.done) ? `<div class="sub">The ${rosterOf(back).name} you came in goes back to ${s3GarPark(s3CarAt(back))}.</div>` : ''}</div>`;
}
const bwBenchHtml = car => s3Place() !== 'bills' ? '' : `<div class="cr-row" style="margin:6px 0 10px"><span class="sub">Rather not do it yourself? Bill will, for parts and labor. The car stays with him overnight.</span><button type="button" class="cr-btn" data-bw="open" data-uid="${car.uid}">Have Bill do it</button></div>`;
const bwGarHtml = () => !bwJobCars().length ? '' : `<div class="pp-row"><div><b>At Bill's</b><div class="sub">${bwJobCars().map(c => `${carTitle(c)}: ${bwState(c)}`).join('<br>')}</div></div><span></span>
  ${bwReady().length ? '<button type="button" class="cr-btn" data-bw="ride">Get a ride to Bill\'s · free</button>' : '<span></span>'}</div>`;
const bwEmptySay = () => { const c = bwReady()[0] || bwJobCars()[0]; return !c ? '' : `Your ${rosterOf(c).name} is at Bill's, ${bwState(c)}.${c.job.done ? ' The door: a ride over.' : ''}`; };
// Bill comes to get you (free: you may have nothing else to drive)
function bwRide() {
  if (!bwReady().length || copsSayNo()) return;
  const t = Math.max(s3Clock() + BW_RIDE, S3_HOURS.bills[0] * 60);
  if (t >= S3_HOURS.bills[1] * 60) { const say = "Bill's gone home for the night. He'll pick you up in the morning."; if (!$('s3pc') || $('s3pc').hidden) { GW.msg = say; GW.msgT = 5; } else s3PcRender(say); return; }
  CAREER.clock = t; s3PcClose(); careerSave(); SM3.out = null; SM3.foot = null;
  s3EnterBills();
  GW.msg = 'Bill picks you up in his old truck. Your car is ready.'; GW.msgT = 5;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-bw]'); if (!b || b.disabled || !SM3.on) return;
  const k = b.dataset.bw, uid = Number(b.dataset.uid) || (SM3.bw && SM3.bw.uid), car = CAREER.cars.find(c => c.uid === uid);
  if (k === 'ride') return bwRide();
  if (!car) return;
  if (k === 'open') return bwOpen(car);
  if (k === 'take') return bwPickup(car);
  if (k === 'back') { SM3.shop = null; return s3ShopOpen(car); }
  if (k === 'pay') return void bwLeave(car);
  if (k === 'tick') {
    const id = b.dataset.id, S = SM3.bw.sel;
    if (S.has(id)) S.delete(id);
    else { for (const x of [...S]) if (bwClash(x, id) || bwClash(id, x)) S.delete(x); S.add(id); }
    bwOpen(car);
  }
});
