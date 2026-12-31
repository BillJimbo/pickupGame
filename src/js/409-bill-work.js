/* ---------- Story mode: having Bill do the work ----------
   At Bill's, the bench has a "Have Bill do it" button: pick the repairs, see one quote (parts, labor, total), pay it, and
   it is done there and then (2026-12-31, the user: "make bill finish jobs instantly"; the car used to stay overnight).
   No skills, tools or CrankCase order: Bill gets the parts, and uses yours if you own the right one. No mini games, ever,
   and no hours on the clock. The car stays where it was: on the lift, or on your trailer. */
const BW_RATE = 8;    // the least Bill's labor comes to, a second of your own hold-E work, times the car's tier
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
const bwWhyNot = (total, n) => !n ? 'Tick what you want done' : total > CAREER.money ? `You need ${fmt$(total - CAREER.money)} more` : '';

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
  const J = bwJobs(car), P = bwPicked(car), sum = k => P.reduce((a, j) => a + j[k], 0), why = bwWhyNot(sum('total'), P.length), top = $('career').scrollTop;
  bwPanel('Have Bill do it', `<p class="cr-bill">"Stand back, I've got it. You pay for the parts and you pay for my back." ${CAREER.cupWon ? '(Half-price labor: it\'s your garage now.)' : ''}</p>
    <div class="cr-row" style="margin-bottom:6px"><b>${carTitle(car)}</b><button type="button" class="cr-btn ghost" data-bw="back">Back to the bench</button></div>
    ${J.length ? J.map(j => bwRow(j, j.need || SM3.bw.sel.has(j.id))).join('') : '<p class="sub">"Nothing wrong with it that I can see."</p>'}
    <div class="cr-card" style="margin-top:12px">
      <div class="cr-row"><span>Parts</span><span>${fmt$(sum('parts'))}</span></div>
      <div class="cr-row"><span>Labor</span><span>${fmt$(sum('labor'))}</span></div>
      <div class="cr-row"><b>Total, paid now</b><b class="cr-price">${fmt$(sum('total'))}</b></div>
      <div class="sub">Done while you wait, and she's yours again. You have ${fmt$(CAREER.money)}.</div>
      <div class="cr-row"><span class="sub">${why}</span><button type="button" class="cr-btn" data-bw="pay"${why ? ' disabled' : ''}>Pay ${fmt$(sum('total'))}</button></div></div>`, () => bwOpen(car));
  $('career').scrollTop = top;
}
// The work itself
function bwDo(car, items) {
  let runs = false;
  for (const it of items) { crApplyJob(car, it.act, it.ds, true); runs = dcFixed(car, it.act, it.ds.kind) || runs; }
  return runs;
}
function bwPay(car) {
  const P = bwPicked(car), total = P.reduce((a, j) => a + j.total, 0), back = P.reduce((a, j) => a + j.back, 0);
  if (bwWhyNot(total, P.length)) return false;
  for (const j of P) for (const it of j.own ? [].concat(j.own) : []) CAREER.inv.splice(CAREER.inv.indexOf(it), 1);
  CAREER.money += back - total;
  const runs = bwDo(car, P);
  SM3.bw = null; s3ShopClose(); sfx('ding');   // (closing the page saves, and builds the room again with the car as it is now)
  GW.msg = `Bill: "All done." ${P.map(j => j.name).join(', ')}.${runs ? ' It runs!' : ''}${back ? ` You got ${fmt$(back)} for the old tires.` : ''}`; GW.msgT = 6;
  return true;
}
// Saves from when a car stayed with Bill overnight (car.job): it is done, and waits in its garage, where its space was kept
function bwSettle() {
  for (const car of CAREER.cars) if (car.job) {
    const cur = CAREER.current;
    if (!car.job.done) bwDo(car, car.job.items);
    delete car.job; CAREER.current = cur || car.uid;
  }
}
const bwBenchHtml = car => s3Place() !== 'bills' ? '' : `<div class="cr-row" style="margin:6px 0 10px"><span class="sub">Rather not do it yourself? Bill will, for parts and labor. It's done while you wait.</span><button type="button" class="cr-btn" data-bw="open" data-uid="${car.uid}">Have Bill do it</button></div>`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-bw]'); if (!b || b.disabled || !SM3.on) return;
  const k = b.dataset.bw, uid = Number(b.dataset.uid) || (SM3.bw && SM3.bw.uid), car = CAREER.cars.find(c => c.uid === uid);
  if (!car) return;
  if (k === 'open') return bwOpen(car);
  if (k === 'back') { SM3.shop = null; return s3ShopOpen(car); }
  if (k === 'pay') return void bwPay(car);
  if (k === 'tick') {
    const id = b.dataset.id, S = SM3.bw.sel;
    if (S.has(id)) S.delete(id);
    else { for (const x of [...S]) if (bwClash(x, id) || bwClash(id, x)) S.delete(x); S.add(id); }
    bwOpen(car);
  }
});
