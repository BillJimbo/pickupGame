/* ---------- Story mode: the job board ----------
   A page on the computer with the paid work open today (2026-12-30; the user: "what jobs could we add, right now there is
   only ginos pizza"). Each entry says what it pays, where it is, about how long it takes and what you need, and if you can't
   take it, exactly why. The work itself is in files of its own: 409-z-job-customers.js (cars at Bill's) and
   409-z-job-tow.js (Ray's calls). Gino's jobs are listed here too, and still taken at his counter.

   To add another kind of job: jobKind({...}) with
     id, name, icon, order      a short id, the heading, what goes on its icon, and its place on the page (low first)
     intro()                    a line under the heading
     roll(day, was)             today's entries, from dice of its own (seeded by the day): kept in the save, so a reload
                                never changes them. was: yesterday's, or null. Leave it out if there is nothing to keep
     rows(list)                 the cards: [{id, title, said, pay, place, time, needs, why, btn, done}]. why: the reason
                                you can't take it now ('' if you can). btn: the button ('' for none)
     take(id)                   the button was pressed: returns what to say
     active()                   the card for the one you are on (same shape, plus html for its own buttons), or null
     day(notes)                 the day has turned over: deadlines (notes: what you read in the morning)
   Everything is saved in CAREER.work, inside the story's save:
     day, list: {tow: [...], shop: [...]}    the day the lists were made, and the lists
     tow, shop                               the job you are on, of each kind (one at a time)
     n: {tow, shop}, rep, reg                jobs finished; what Bill's customers think of you (0 to 10); the regulars */
const JOB_KINDS = [];
function jobKind(K) { JOB_KINDS.push(K); JOB_KINDS.sort((a, b) => a.order - b.order); }
const jbRound = (p, s = 10) => Math.round(p / s) * s;
// The save's part, with today's lists in it: made here the first time they are asked for (a new day, or an older save)
function jbWork() {
  if (!CAREER) return null;
  const W = CAREER.work || (CAREER.work = {day: 0, list: {}, n: {}, rep: 0, reg: {}});
  if (W.day !== CAREER.day) {
    const was = W.day === CAREER.day - 1 ? W.list : null; W.day = CAREER.day; W.list = {};
    for (const K of JOB_KINDS) if (K.roll) W.list[K.id] = K.roll(CAREER.day, was && was[K.id] || null);
  }
  return W;
}
// The day has turned over (from s3EndDay): deadlines first, then the new lists. What to say in the morning
function jbDay() {
  const notes = [], W = jbWork(); if (!W) return notes;
  for (const K of JOB_KINDS) if (K.day) K.day(notes);
  return notes;
}
const jbDeadline = until => { const d = until - CAREER.day; return d < 0 ? 'late' : d === 0 ? 'today' : d === 1 ? 'tomorrow night' : `in ${d} days`; };

// ---- What there is to pull a trailer with
const jbTrucks = () => CAREER.cars.filter(c => !c.job && !s3Dead(c) && hlCap(rosterOf(c).body) > HL_KG).sort((a, b) => hlCap(rosterOf(b).body) - hlCap(rosterOf(a).body));
// Two that would do it, the cheapest first: "a 1990 Ford F-150 ..."
function jbTruckFor(kg) {
  const L = ROSTER.filter(r => hlCap(r.body) >= kg && !r.special && r.price > 0).sort((a, b) => a.price - b.price), out = [];
  for (const r of L) { if (!out.some(q => q.body === r.body)) out.push(r); if (out.length > 1) break; }
  return out.map(r => r.name).join(' or a ');
}

// ---- The page
function jbCard(K, r) {
  const line = (a, b) => b ? `<div><dt>${a}</dt><dd>${b}</dd></div>` : '';
  return `<div class="cr-card jb-card${r.on ? ' on' : ''}${r.why || r.done ? ' no' : ''}"><div class="jb-top"><h3>${r.title}</h3>${r.pay ? `<span class="cr-price">${r.pay}</span>` : ''}</div>
    ${r.said ? `<div class="note">${r.said}</div>` : ''}<dl class="jb-dl">${line('Where', r.place)}${line('Time', r.time)}${line('You need', r.needs)}${line('Parts', r.parts)}${line('Now', r.state)}</dl>
    ${r.html || (r.btn || r.why ? `<div class="cr-row"><span class="jb-why">${r.why || ''}</span>${r.btn ? `<button class="cr-btn" data-pc="jb-take" data-kind="${K.id}" data-id="${r.id}"${r.why ? ' disabled' : ''}>${r.btn}</button>` : ''}</div>` : '')}</div>`;
}
function jbPage() {
  const W = jbWork(), wx = wxPlan(CAREER.day).kind, trucks = jbTrucks().length, on = [];
  // (no truck: what you can do now comes first)
  const Ks = JOB_KINDS.slice().sort((a, b) => trucks ? 0 : (a.truck ? 1 : 0) - (b.truck ? 1 : 0));
  for (const K of Ks) { const a = K.active && K.active(); if (a) on.push(jbCard(K, Object.assign({on: true}, a))); }
  const tip = !trucks ? 'New work goes up every morning. You have no truck yet, so start with the cars at Bill\'s and with Gino: Ray\'s towing pays more, but it takes a truck and a trailer.'
    : wx === 'snow' ? 'It is snowing, so Ray\'s phone won\'t stop. New work goes up every morning.' : wx === 'rain' ? 'Rain today, and cars in ditches. New work goes up every morning.' : 'New work goes up every morning.';
  return `<p class="pc-tip">${tip}</p>${on.length ? `<h4 class="bs-h jb-h">You are on</h4><div class="cr-list">${on.join('')}</div>` : ''}` + Ks.map(K => {
    const rows = K.rows(W.list[K.id] || []);
    return `<h4 class="bs-h jb-h"><i>${K.icon}</i>${K.name}</h4><p class="pc-tip">${K.intro()}</p>${rows.length ? `<div class="cr-list">${rows.map(r => jbCard(K, r)).join('')}</div>` : '<p class="sub">Nothing left today. More in the morning.</p>'}`;
  }).join('');
}
document.addEventListener('click', e => {
  const b = e.target.closest('#s3pc [data-pc^="jb-"]'); if (!b || b.disabled || !SM3.on) return;
  const K = JOB_KINDS.find(q => q.id === b.dataset.kind); if (!K) return;
  const top = $('s3pc').querySelector('.pc-body').scrollTop, k = b.dataset.pc.slice(3);
  const say = k === 'take' ? K.take(b.dataset.id) : K.press && K.press(k, b);
  careerSave(); if (say) sfx('ding'); s3PcRender(say || '');
  if (k !== 'take') $('s3pc').querySelector('.pc-body').scrollTop = top;
});

// ---- Gino's: the same board as on his counter, to see what is open before you drive over
jobKind({
  id: 'pizza', name: "Gino's Pizza", icon: 'G', order: 30,
  intro: () => `Two shops, one in Maple Grove and one downtown, open ${s3HourText(S3_HOURS.ginos[0])} to ${s3HourText(S3_HOURS.ginos[1])}. Any car will do. Take the order at the counter: the clock starts right away.`,
  rows() {
    const out = []; let lock = false;
    for (const G of S3_GINOS) for (const id of G.jobs) {
      const j = s3JobById(id), rec = (CAREER.jobs || {})[id], open = s3JobOpen(j), paid = rec && rec.paidDay === CAREER.day, t = s3PizzaTimes(j, s3PizzaSlack());
      if (!open) { if (lock) continue; lock = true; }   // (only the next locked one)
      out.push({id, title: j.name, pay: `${fmt$(j.base)} + ${fmt$(j.tip)} tips`, place: G.name, time: `gold ${fmtClock(t.gold)}, bronze ${fmtClock(t.bronze)}`, done: paid, state: paid ? 'Paid today. Back tomorrow.' : '',
        why: !open ? `Needs ${s3JobLock(j)}.` : ''});
    }
    return out;
  }
});
