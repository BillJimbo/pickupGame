/* ---------- Story mode: customers' cars at Bill's ----------
   Bill has more work than hands, and passes some of it to you (2026-12-30). Take a car from the job board or from Bill, do
   the work in his bay with his tools (no bay fee), by hand in the same mini games as on your own cars (409-mechanic.js), and
   you are paid when it is done. One car at a time.
     Who pays for what: the customer pays for the parts, and Bill puts them on the shop's account. You are paid the labor.
     A part it turns out not to need comes out of your pay, so on a car that won't start, find the fault first: some
     customers have it wrong (real, below), and then they pay for the job it really is.
     Clean work gets a tip, and word gets round (CAREER.work.rep, 0 to 10): better cars, better pay. Rough work costs you.
   The car you are on is CAREER.work.shop: {id, k (what they asked for, JC_JOBS), real (what it is), found, tried, who, line,
   car, pay, until, order (the day its parts come: tomorrow means on their way, and due is the minute), cost (parts you wasted)}. Its car lives only here, never in CAREER.cars:
   no garage space, not yours to sell or race, no car.care (W.kit is false), and nothing for the Collection Book.
   Each job also takes hours off the day (min), so there is only so much of it in a day. */
// (pay trimmed 2026-12-31, the user: "bills shop pays too much, especially for rebuilds": small jobs by about a quarter, rebuilds by almost half)
const JC_JOBS = {
  oil: {name: 'Oil change', skill: 'basics', act: 'svc', kind: 'oil', pay: 140, min: 40, parts: 45, say: ['"It\'s due. It was due in Sprummer, too."', '"The little can on the dash lit up. Is that the oil or a genie?"']},
  tires: {name: 'New tires', skill: 'basics', act: 'svc', kind: 'tires', pay: 190, min: 60, parts: 320, say: ['"I can see air through one of them."', '"Four new ones, please. My brother-in-law says two. Four."']},
  brakes: {name: 'Front brakes', skill: 'basics', act: 'part', key: 'brakes:1', pay: 220, min: 90, parts: 140, say: ['"It grinds when I stop. It used to squeal. I miss the squeal."', '"I start braking a street early now."']},
  battery: {name: 'Battery', skill: 'basics', act: 'svc', kind: 'battery', pay: 150, min: 40, parts: 110, dead: true},
  starter: {name: 'Starter motor', skill: 'basics', act: 'svc', kind: 'starter', pay: 230, min: 90, parts: 150, dead: true},
  cooling: {name: 'Radiator and hoses', skill: 'bolt', act: 'part', key: 'cooling:1', pay: 270, min: 90, parts: 210, say: ['"It makes its own fog."', '"I keep a jug of water on the passenger seat. It has its own seat belt."']},
  exhaust: {name: 'Exhaust', skill: 'bolt', act: 'part', key: 'exhaust:1', pay: 290, min: 100, parts: 240, say: ['"My neighbors have asked me to ask you to fix it."', '"It fell off. I have it in the trunk."']},
  pump: {name: 'Fuel pump', skill: 'bolt', act: 'svc', kind: 'pump', pay: 280, min: 100, parts: 180, dead: true},
  shocks: {name: 'Shocks and springs', skill: 'chassis', act: 'part', key: 'suspension:1', pay: 350, min: 150, parts: 380, say: ['"It keeps bouncing after the bump is over."', '"The left side is lower. The dog sits there, but still."']},
  dents: {name: 'Bodywork', skill: 'body', act: 'svc', kind: 'body', pay: 420, min: 180, parts: 190, say: ['"A shopping cart. A fast one."', '"I\'d like it to look like nobody in my family drives it."']},
  rust: {name: 'Rust repair', skill: 'body', act: 'svc', kind: 'rust', pay: 400, min: 160, parts: 120, say: ['"I can see the road past my feet. It was fun at first."', '"It came from up north. It brought the salt with it."']},
  clutch: {name: 'Clutch', skill: 'drive', act: 'part', key: 'flywheel:1', pay: 520, min: 240, parts: 340, big: true, say: ['"It revs, and then it thinks about it, and then it goes."', '"I taught both my kids to drive in it. Both."']},
  trans: {name: 'Transmission rebuild', skill: 'drive', act: 'svc', kind: 'trans', pay: 620, min: 300, parts: 540, dead: true, big: true},
  engine: {name: 'Engine rebuild', skill: 'engine', act: 'svc', kind: 'engine', pay: 800, min: 420, parts: 900, dead: true, big: true}
};
const JC_THINK = {battery: '"It just needs a battery. I looked it up."', starter: '"It\'s the starter. It\'s always the starter."', pump: '"My cousin says fuel pump, and he had a boat."', trans: '"The transmission is gone. I can feel it."', engine: '"The engine\'s blown. Just tell me how bad."'};
const JC = {bay: null};   // (bay: 'mine' or 'cust', which car is on the lift, once you have said)
const jcOn = () => { const W = SM3.on && CAREER && CAREER.work; return W && W.shop || null; };
const jcMul = c => [1, 1.2, 1.45][rosterOf(c).tier - 1] || 1;
const jcHas = k => k === 'basics' ? s3HasSkill('basics') : s3HasSkill(k);
const jcPayFor = (k, car, rep) => jbRound(JC_JOBS[k].pay * jcMul(car) * (1 + 0.03 * rep));
// Something else was wrong: you are paid for that job, and a dearer one than they feared leaves them glad enough to add a little of the difference
const jcPayReal = A => { const p = jcPayFor(A.real, A.car, jcRep()); return jbRound(p + Math.max(0, A.pay - p) * 0.15); };
const jcParts = (k, car) => jbRound(JC_JOBS[k].parts * [1, 1.5, 2.2][rosterOf(car).tier - 1]);
const jcRep = () => (CAREER.work && CAREER.work.rep) || 0;
const jcRepText = r => r >= 9 ? 'They ask for you by name.' : r >= 6 ? 'People tell their friends about you.' : r >= 3 ? 'Bill\'s customers like your work.' : 'Bill\'s customers don\'t know you yet.';

// ---- The day's cars: something easy, something at your level, and one a step up (so you know what the next lesson is worth)
function jcRoll(day) {
  const rnd = seeded(day * 6151 + 19), pick = a => a[Math.floor(rnd() * a.length)], W = CAREER.work, rep = jcRep(), out = [], K = Object.keys(JC_JOBS), lv = S3_SKILLS.map(s => s.id), have = lv.filter(s => (CAREER.skills || []).includes(s)), top = have.length ? have[have.length - 1] : 'basics', next = lv.find(s => !have.includes(s) && s !== 'basics');
  const pool = ROSTER.filter(r => dcCan(r) && r.id !== 'billtruck' && r.price <= 9000 + rep * 9000), folk = JT_FOLK.map((_, i) => i);
  const add = skill => {
    const ks = K.filter(k => JC_JOBS[k].skill === skill && !out.some(j => j.k === k)); if (!ks.length) return;
    const k = pick(ks), D = JC_JOBS[k], fine = rep >= 5 && out.length > 0 && rnd() < 0.6, cars = pool.filter(r => (!fine || r.price > 15000) && !out.some(j => j.car.id === r.id)), r = jtPick(cars.length ? cars : pool, rnd), yrs = r.years || [r.year, r.year];
    const car = {uid: 'cust', at: 'bills', id: r.id, year: yrs[0] + Math.floor(rnd() * (yrs[1] - yrs[0] + 1)), engine: Math.round(55 + rnd() * 30), body: k === 'dents' ? Math.round(30 + rnd() * 20) : Math.round(80 + rnd() * 15), rust: k === 'rust' ? Math.round(45 + rnd() * 25) : Math.round(rnd() * 20), oil: k === 'oil' ? 4 : 60,
      miles: Math.round((50 + rnd() * 130) * 1000), tread: k === 'tires' ? 6 : 60, paint: rnd() < 0.35 ? pick(PAINTS.filter(q => q[1]))[1] : null, parts: {fi: 'none'}, partsSpent: 0, wear: Math.floor(rnd() * 90000)};
    if (k === 'dents') inspectDents(car, rnd);
    const J = {id: `d${day}c${out.length}`, k, real: k, who: folk.splice(Math.floor(rnd() * folk.length), 1)[0], line: Math.floor(rnd() * 2), car, pay: jcPayFor(k, car, rep), late: D.big ? 2 : 1};
    if (D.dead) {   // it won't start, and the customer has a theory. Four in ten are wrong, always in a way the same skills can fix
      const signs = q => DC_SIGNS.map((s, i) => i).filter(i => DC_SIGNS[i].fits.includes(k) && DC_SIGNS[i].fits.includes(q));
      const other = K.filter(q => JC_JOBS[q].dead && q !== k && lv.indexOf(JC_JOBS[q].skill) <= lv.indexOf(D.skill) && signs(q).length);
      if (other.length && rnd() < 0.4) J.real = pick(other);
      car.nr = {k: J.real, s: pick(signs(J.real))};
    }
    out.push(J);
  };
  add('basics'); add(top); add(next && rnd() < 0.6 ? next : have.length ? pick(have) : 'basics');
  if (out.length < 3) add('basics');
  if (rep >= 5) add(top);
  return out;
}
const jcWhy = J => {
  const s = s3Skill(JC_JOBS[J.k].skill), miss = s.need.filter(n => !jcHas(n));
  return jcOn() ? 'One customer at a time.' : jcHas(s.id) ? '' : `Learn ${s.id === 'basics' ? 'the basics' : s.name.toLowerCase()} from Bill first (${s.price ? fmt$(s.price) : 'free, ask him at the garage'}${miss.length ? `, after ${miss.map(n => s3Skill(n).name.toLowerCase()).join(' and ')}` : ''}).`;
};
const jcSay = J => JC_JOBS[J.k].dead ? `"${dcSay(J.car)}" ${JC_THINK[J.k]}` : JC_JOBS[J.k].say[J.line || 0];
const jcHrs = m => m < 60 ? `${m} minutes` : `${+(m / 60).toFixed(1)} hour${m === 60 ? '' : 's'}`.replace('.0', '');
const jcRow = J => ({id: J.id, title: `${JC_JOBS[J.k].name}: ${carTitle(J.car)}`, said: `${JT_FOLK[J.who].name}: ${jcSay(J)}`, pay: fmt$(J.pay), place: `Bill's Garage, ${s3HourText(S3_HOURS.bills[0])} to ${s3HourText(S3_HOURS.bills[1])}`,
  time: `${jcHrs(JC_JOBS[J.k].min)} of the day${JC_JOBS[J.k].big ? `, and ${PP_MIN} minutes for the parts to come` : ''}`, needs: `${JC_JOBS[J.k].skill === 'basics' ? 'the basics' : s3Skill(JC_JOBS[J.k].skill).name.toLowerCase() + ', from Bill'}. His bay and tools are free for this${JC_JOBS[J.k].dead ? '. If something else turns out to be wrong, you are paid for that job instead' : ''}`, parts: `about ${fmt$(jcParts(J.k, J.car))}, on the customer`, why: jcWhy(J), btn: 'Take the car'});
jobKind({
  id: 'shop', name: "Customers' cars at Bill's", icon: 'B', order: 20,
  intro: () => `You do the work in Bill's bay and get paid the labor when it is done. The customer pays for the parts, but a part the car didn't need comes out of your pay. ${jcRepText(jcRep())}`,
  roll: jcRoll,
  rows: L => L.filter(J => !J.gone).map(jcRow),
  take(id) {
    const J = (jbWork().list.shop || []).find(q => q.id === id); if (!J || J.gone || jcWhy(J)) return '';
    J.gone = 1; const A = CAREER.work.shop = Object.assign({}, J, {until: CAREER.day + J.late, cost: 0, tried: {}, found: !JC_JOBS[J.k].dead}); delete A.gone; JC.bay = 'cust';
    return `Bill: "It's in the bay. Keys are on the hook." ${JT_FOLK[J.who].name.split(' ')[0]} wants it back by ${jbDeadline(A.until)}.`;
  },
  active() {
    const A = jcOn(); if (!A) return null;
    return {id: A.id, title: `${jcTitle(A)}: ${carTitle(A.car)}`, said: `${JT_FOLK[A.who].name}: ${jcSay(A)}`, pay: fmt$(jcDue(A)), place: `Bill's Garage, ${s3HourText(S3_HOURS.bills[0])} to ${s3HourText(S3_HOURS.bills[1])}`, time: `by ${jbDeadline(A.until)}`, state: jcState(A),
      html: '<div class="cr-row"><span class="jb-why">Go over to Bill\'s, just across the road, and press E at the car.</span><button class="cr-btn ghost" data-pc="jb-drop" data-kind="shop">Give it back</button></div>'};
  },
  press(k) { return k === 'drop' ? jcDrop() : ''; },
  day(notes) {
    const A = jcOn(); if (!A) return;
    if (CAREER.day > A.until) { CAREER.work.shop = null; jcRepAdd(-2); notes.push(`${JT_FOLK[A.who].name} got tired of waiting and took the ${rosterOf(A.car).name} back. No pay, and word gets round.`); }
    else if (A.order === CAREER.day) { delete A.due; notes.push(jcPartsSay(A)); }
  }
});
const jcRepAdd = d => { CAREER.work.rep = clamp(+(jcRep() + d).toFixed(1), 0, 10); };
const jcTitle = A => A.found ? JC_JOBS[A.real].name : `"${JC_JOBS[A.k].name}"`;   // (in their words until you have found out)
// The parts Bill orders for a big job come as CrankCase's do, PP_MIN minutes after (2026-12-31, the user: "make parts for bills
// shop jobs come in 10 minutes too"; it was the next morning). An older save's order gets its minute when first asked about
const jcPartsSay = A => `The parts for ${JT_FOLK[A.who].name.split(' ')[0]}'s ${rosterOf(A.car).name} are at Bill's.`;
function jcPartsDue(now) {   // (from s3DeliverDue, 409-diy)
  const A = jcOn(); if (!A || !(A.order > CAREER.day)) return [];
  if (A.due === undefined) A.due = now + PP_MIN;
  if (A.due > now) return [];
  A.order = CAREER.day; delete A.due; return [jcPartsSay(A)];
}
const jcState = A => !A.found ? 'not looked at yet: find the fault' : A.order > CAREER.day ? 'parts on the way, ' + s3DueHtml(A, true) : 'ready for you to do';
const jcDue = A => Math.max(0, A.pay - A.cost);
function jcDrop() {
  const A = jcOn(); if (!A) return ''; CAREER.work.shop = null; jcRepAdd(-1);
  return `Bill: "I'll finish it myself. Tell ${JT_FOLK[A.who].name.split(' ')[0]} I said hello. No, I'll tell them."`;
}

// ---- The lift, and the page at the car (from S3_BILLS_SPEC, 408)
const jcLift = () => { const A = jcOn(); return A && JC.bay !== 'mine' ? A.car : null; };
const jcIs = car => { const A = jcOn(); return !!A && A.car === car; };
const jcMine = () => (SM3.out && hlOnTrailer(SM3.out.car)) || null;   // (what would be on the lift otherwise)
function jcLines(car) {
  const A = jcOn(), own = jcMine();
  return [[carTitle(car), '#e0b72a', 18], [`${JT_FOLK[A.who].name}'s car  ·  ${jcTitle(A)}  ·  ${fmt$(jcDue(A))}  ·  by ${jbDeadline(A.until)}`, '#b8b4aa', 14], [`E: ${A.found ? 'do the work' : 'find out what is wrong'}`, '#9fd08a', 14], ...(own ? [[`C: put your ${rosterOf(own).name} on the lift instead`, '#b8b4aa', 13]] : [])];
}
function jcSwap(to) {
  JC.bay = to; const sp = GW.spec, p = {x: GW.x, y: GW.y, yaw: GW.yaw, pitch: GW.pitch}; s3ShopClose(); gwEnter(sp); Object.assign(GW, p); sfx('clunk');
  GW.msg = to === 'cust' ? "The customer's car goes on the lift." : 'Your own car goes on the lift. The other one can wait outside.'; GW.msgT = 4;
}
const jcRowHtml = (a, b, c = '') => `<div class="cr-row"><span${c}>${a}</span><span${c}>${b}</span></div>`;
// On Bill's own page (s3LessonsOpen): the car you are on, or what he has for you
function jcBillHtml() {
  const W = jbWork(), A = jcOn(), L = (W.list.shop || []).filter(J => !J.gone);
  const inner = A ? `<div class="cr-row"><span><b>${jcTitle(A)}: ${carTitle(A.car)}</b> <span class="sub">by ${jbDeadline(A.until)}, ${fmt$(jcDue(A))}</span></span><button type="button" class="cr-btn" data-jc="open">${JC.bay === 'mine' ? 'Put it on the lift' : 'Work on it'}</button></div>`
    : L.length ? `<div class="cr-row"><span class="sub">${L.length === 1 ? 'One car needs' : L.length + ' cars need'} work today. You do it here with my tools, and you get the labor.</span><button type="button" class="cr-btn" data-jc="list">See the cars</button></div>` : '<div class="sub">Nothing left today. More in the morning.</div>';
  return `<div class="cr-card" style="margin-bottom:12px;border-color:#2f8a7a"><h3>Customers' cars</h3>${inner}</div>`;
}
function jcListOpen() {
  const L = (jbWork().list.shop || []).filter(J => !J.gone);
  bwPanel("Customers' cars", `<p class="cr-bill">"I've got two hands and nine cars. Do it right and they pay you. Do it wrong and they pay me to do it again."</p>
    <div class="cr-row" style="margin-bottom:8px"><span class="sub">The customer pays for the parts. A part the car didn't need comes out of your pay. ${jcRepText(jcRep())}</span><button class="cr-btn ghost" id="s3ShopDone" type="button">Done (Esc)</button></div>
    <div class="cr-list">${L.map(J => { const r = jcRow(J); return jbCard({id: 'shop'}, Object.assign(r, {html: `<div class="cr-row"><span class="jb-why">${r.why}</span><button type="button" class="cr-btn" data-jc="take" data-id="${J.id}"${r.why ? ' disabled' : ''}>${r.btn}</button></div>`})); }).join('')}</div>`, jcListOpen);
  $('career').scrollTop = 0;
}
function jcOpen(note = '') {
  const A = jcOn(); if (!A) return jcListOpen();
  const D = JC_JOBS[A.k], shut = s3Closed('bills') ? 'Bill has locked up for the night' : '', btn = (k, t, why, ghost) => `<button type="button" class="cr-btn${ghost ? ' ghost' : ''}" data-jc="${k}"${why ? ' disabled' : ''}>${why || t}</button>`;
  const job = (k, sub) => { const q = JC_JOBS[k], wait = q.big && A.order === undefined, soon = A.order > CAREER.day;
    return `<div class="cr-row" style="border-top:1px solid var(--line);padding-top:10px"><span style="flex:1;min-width:0"><b>${q.name}</b><span class="sub" style="display:block">${sub} Parts ${fmt$(jcParts(k, A.car))}, ${jcHrs(q.min)}.</span></span>${wait ? btn('order', 'Order the parts', shut) : btn('do:' + k, 'Do it', shut || (soon ? 'Parts ' + s3DueHtml(A, true) : ''))}</div>`; };
  const work = !A.found ? `<div class="cr-row" style="border-top:1px solid var(--line);padding-top:10px"><span style="flex:1;min-width:0"><b>Find the fault</b><span class="sub" style="display:block">Test it before you buy parts: the customer is only guessing. ${jcHrs(30)}.</span></span>${btn('find', 'Find the fault', shut)}</div>${A.tried[A.k] ? '' : job(A.k, 'What they asked for. If that isn\'t it, the part comes out of your pay.')}`
    : job(A.real, A.real === A.k ? '' : 'Not what they thought, and they said yes to it.');
  bwPanel(`${JT_FOLK[A.who].name.split(' ')[0]}'s ${rosterOf(A.car).name}`, `<p class="cr-bill">${note || (A.found ? '"Take your time. It costs less than doing it twice."' : '"They tell you what\'s wrong. Then you find out what\'s wrong."')}</p>
    <div class="cr-row" style="margin-bottom:8px"><b>${carTitle(A.car)}</b><button class="cr-btn ghost" id="s3ShopDone" type="button">Done (Esc)</button></div>
    <div class="cr-card"><div class="note">${JT_FOLK[A.who].name}: ${jcSay(A)}</div>${work}</div>
    <div class="cr-card" style="margin-top:12px">${jcRowHtml('Labor, paid to you when it is done', fmt$(A.pay))}${A.cost ? jcRowHtml('Parts it didn\'t need, and waste', '−' + fmt$(A.cost)) : ''}${jcRowHtml('Clean work', 'up to ' + fmt$(jbRound(A.pay * 0.2)) + ' tip')}${jcRowHtml('Wanted back', jbDeadline(A.until))}
      <div class="cr-row"><span class="sub">The parts it needs are on the customer.</span>${btn('drop', 'Give it back', '', true)}</div></div>`, () => jcOpen());
  $('career').scrollTop = 0;
}
document.addEventListener('click', e => {
  const b = e.target.closest('#career [data-jc]'); if (!b || b.disabled || !SM3.on || s3Place() !== 'bills') return;
  const [k, id] = b.dataset.jc.split(':'), A = jcOn();
  if (k === 'list') return jcListOpen();
  if (k === 'take') { const say = JOB_KINDS.find(q => q.id === 'shop').take(b.dataset.id); if (!say) return; careerSave(); sfx('ding'); jcSwap('cust'); return jcOpen(say.replace(/^Bill: /, '')); }
  if (!A) return;
  if (k === 'open') { if (JC.bay === 'mine') jcSwap('cust'); return jcOpen(); }
  if (k === 'drop') { const say = jcDrop(); careerSave(); jcSwap(null); GW.msg = say; GW.msgT = 6; return; }
  if (s3Closed('bills')) return;
  if (k === 'order') { A.order = CAREER.day + 1; A.due = s3NowMin() + PP_MIN; careerSave(); sfx('ding'); return jcOpen('"Ordered. Ten minutes. The parts guy drives like he stole it."'); }
  if (k === 'find' && !A.found) return jcWork(A, {act: 'diag', ds: {}, name: 'Find the fault'});
  if (k === 'do' && JC_JOBS[id] && (id === A.real && A.found || id === A.k && !A.found && !A.tried[id]) && !(JC_JOBS[id].big && !(A.order <= CAREER.day))) return jcWork(A, {act: JC_JOBS[id].act, ds: JC_JOBS[id].key ? {key: JC_JOBS[id].key} : {kind: JC_JOBS[id].kind}, name: JC_JOBS[id].name, jk: id});
});
// Straight to the work: a mini game, as on your own car (GW.work, 409-diy). cust: it is a customer's (mgFinish asks)
function jcWork(A, W) {
  JC.bay = 'cust';
  GW.work = Object.assign({car: A.car, secs: 0, t: 0, spec: GW.spec, tick: 0, cust: true, kit: false}, W);
  if (W.jk === 'brakes') GW.work.stages = [{draw: 'bracket', title: 'Caliper bracket', spec: 75, at: [[-0.5, -0.36], [0.5, -0.36], [0.5, 0.36], [-0.5, 0.36]]}].concat(mgFor({car: A.car, act: 'svc', ds: {kind: 'tires'}}).slice(-1));
  s3ShopClose(); mgOpen(GW.work);
}
// The work is over (from mgFinish), with W.grade and W.waste: found something, fixed it, or put in a part it didn't need
function jcDone(W) {
  GW.work = null; const A = jcOn(); if (!A || W.car !== A.car) return;
  const D = JC_JOBS[W.jk], min = workMinOf(W);
  CAREER.clock = Math.max(s3Clock(), Math.min(s3Clock() + min, 22 * 60));
  if (W.grade === 'clean') { CAREER.mech = CAREER.mech || {}; for (const g of W.games) CAREER.mech[g] = (CAREER.mech[g] || 0) + 1; }   // (practice counts wherever you get it)
  A.cost += Math.round(W.waste || 0);
  if (W.act === 'diag') {
    A.found = true; A.car.nr.known = 1; const other = A.real !== A.k;
    const was = A.pay; if (other) A.pay = jcPayReal(A);
    careerSave(); s3WorkShown(''); return jcOpen(`"${DC_FAULTS[A.real].find}${other ? ` Not the ${JC_JOBS[A.k].name.toLowerCase()} at all. I called ${JT_FOLK[A.who].name.split(' ')[0]}: go ahead, ${fmt$(A.pay)} for the labor.${A.pay < was ? ' That\'s less than the big job, and a lot of it is relief.' : ''}` : ' They had it right, for once.'}"`);
  }
  if (W.jk !== A.real) {   // not it
    A.tried[W.jk] = 1; A.cost += jcParts(W.jk, A.car); delete A.order; delete A.due; careerSave(); s3WorkShown('');
    return jcOpen(`"New ${D.name.toLowerCase()}, and it still won't run. That part's on you, kid. Now find out what it really is."`);
  }
  const clean = W.grade === 'clean', rough = W.grade === 'rough', tip = clean ? jbRound(A.pay * 0.2) : 0, less = rough ? jbRound(A.pay * 0.35) : 0, got = Math.max(0, A.pay + tip - less - A.cost);
  CAREER.money += got; CAREER.work.shop = null; CAREER.work.n.shop = (CAREER.work.n.shop || 0) + 1; jcRepAdd(clean ? 1 : rough ? -2 : 0.3); JC.bay = null; careerSave();
  s3WorkShown(''); sfx('ding'); const who = JT_FOLK[A.who].name, more = (jbWork().list.shop || []).some(J => !J.gone);
  bwPanel('Done', `<p class="cr-bill">${clean ? '"Now that\'s how it\'s done. I\'d put my name on that."' : rough ? '"I had to go over it again after you. They noticed. I noticed."' : '"It\'ll do. It\'ll do fine."'}</p>
    <div class="cr-card"><h3>${D.name}: ${carTitle(A.car)}</h3><div class="sub">${who} drives it home. ${jcRepText(jcRep())}</div>${jcRowHtml('Labor', fmt$(A.pay))}${tip ? jcRowHtml('Tip for clean work', '+' + fmt$(tip)) : ''}${less ? jcRowHtml('Rough work', '−' + fmt$(less)) : ''}${A.cost ? jcRowHtml('Parts it didn\'t need, and waste', '−' + fmt$(A.cost)) : ''}
      <div class="cr-row"><b>Paid to you</b><b class="cr-price">${fmt$(got)}</b></div><div class="cr-row"><span class="sub">It is ${s3TimeText()}. You have ${fmt$(CAREER.money)}.</span><span>${more ? '<button type="button" class="cr-btn ghost" data-jc="list">Another car</button> ' : ''}<button class="cr-btn" id="s3ShopDone" type="button">Done (Esc)</button></span></div></div>`);
  $('career').scrollTop = 0;
}
