/* ---------- repairing crash damage panel by panel ---------- */
// Bill's Shop (and the bench in the story) can put right one panel at a time instead of the whole body, or beat the lot
// roughly straight for less. A repaired panel gets its bit in every dent's mask (q[10], a bit for each of DENT_PANELS in
// 143): the dent no longer shows there and nothing it broke there stays broken, while the panels round it stay bent.
//   The money: a crash's cost in body condition is in car.dentLoss, and every damaged panel is a share of it, by its size
// (PANEL_JOBS k) and how bad it is. Putting it right gives that share of condition back, at 10% over Bill's Bodywork price:
// one door is far cheaper than Bodywork, but doing all of them one by one is not. Beating it roughly straight gives back 30%
// for 30% of the price, once for each dent: it is then 40% as deep, but the paint stays scraped, and smashed lamps, cracked
// glass and a lost bumper stay as they are (q[11] remembers how deep the dent was).
//   Career act 'panel', data-kind = a DENT_PANELS id or 'rough', through crApplyJob and s3Gate like any other job.
const PANEL_JOBS = {
  bumperF: {name: 'Front bumper', k: 0.9, min: 40, work: 'bolt', secs: 6}, bumperR: {name: 'Rear bumper', k: 0.9, min: 40, work: 'bolt', secs: 6},
  hood: {name: 'Hood', k: 1.1, min: 50, work: 'body', secs: 8}, trunk: {name: 'Trunk and tail', k: 1, min: 50, work: 'body', secs: 8},
  fenderL: {name: 'Left front fender', k: 0.8, min: 40, work: 'body', secs: 8}, fenderR: {name: 'Right front fender', k: 0.8, min: 40, work: 'body', secs: 8},
  doorL: {name: 'Left doors and sill', k: 1, min: 45, work: 'body', secs: 9}, doorR: {name: 'Right doors and sill', k: 1, min: 45, work: 'body', secs: 9},
  quarterL: {name: 'Left rear quarter', k: 1.2, min: 50, work: 'body', secs: 10}, quarterR: {name: 'Right rear quarter', k: 1.2, min: 50, work: 'body', secs: 10},
  lampsF: {name: 'Headlights', k: 0.5, min: 25, work: 'basics', secs: 4}, lampsR: {name: 'Tail lights', k: 0.35, min: 20, work: 'basics', secs: 4},
  glass: {name: 'Glass', k: 0.7, min: 45, work: 'bolt', secs: 7}
};
const ROUGH_DEPTH = 0.4, ROUGH_SHARE = 0.3;
// Whose panel a spot on the body is (the first ten of DENT_PANELS)
function panelAt(B, u, v, z) { let b = 0, bk = 2; for (let k = 0; k < 10; k++) { const n = dentKeep(B, 1 << k, u, v, z); if (n < bk) { bk = n; b = k; } } return b; }
// What a list of dents leaves to put right: [{id, bit, d (0-1, how bad)}]
function panelsOf(L, body) {
  const st = dentState(L, body);
  if (!st || !st.nd) return [];
  const P = st.panel, d = {};
  for (let k = 0; k < 10; k++) { const id = DENT_PANELS[k]; if (P[id] > 0.04) d[id] = P[id]; }
  if (st.bf) d.bumperF = Math.max(d.bumperF || 0, st.bf > 1 ? 0.85 : 0.45);
  if (st.br) d.bumperR = Math.max(d.bumperR || 0, st.br > 1 ? 0.85 : 0.45);
  for (let i = 0; i < st.nd; i++) {   // (a dent too small or too far off the measured spots to count still belongs to a panel)
    const k = panelAt(st.B, st.a[i * 4], st.a[i * 4 + 1], st.a[i * 4 + 2]), id = DENT_PANELS[k];
    if (!(st.m[i] >> k & 1) && !d[id]) d[id] = clamp(st.b[i * 4 + 3] / 0.24, 0.05, 1);
  }
  const C = CARS[body], ps = (C.shape || C.sideShape).parts, dead = l => l.filter(Boolean).length / Math.max(1, l.length);
  let f = dead(st.lampF), r = dead(st.lampR);
  for (const [i, m] of st.mods) if (m && m.broken) { if (ps[i][1] > 0) f = Math.max(f, 0.25); else r = Math.max(r, 0.25); }   // (a marker lamp)
  if (f) d.lampsF = f; if (r) d.lampsR = r;
  const g = Math.max(...st.glass); if (g > 0.02) d.glass = 0.3 + 0.7 * g;
  return DENT_PANELS.map((id, bit) => ({id, bit, d: d[id]})).filter(q => q.d);
}
const carDents = car => dentable(rosterOf(car).body) && Array.isArray(car.dents) && car.dents.length ? car.dents : null;
const dentMoney = car => car.id === 'atc110' ? 0 : (car.dentLoss || 0) * 9 * tierMul(rosterOf(car).tier);   // (what Bodywork asks for the crash's part)
// The panels to put right on a car, each with its share of the damage and its price
function panelList(car) {
  const L = carDents(car); if (!L) return [];
  const tm = tierMul(rosterOf(car).tier), list = panelsOf(L, rosterOf(car).body), all = list.reduce((a, q) => a + q.d * PANEL_JOBS[q.id].k, 0);
  for (const q of list) { q.share = q.d * PANEL_JOBS[q.id].k / all; q.cost = Math.round(Math.max(PANEL_JOBS[q.id].min * tm * (0.4 + 0.6 * q.d), dentMoney(car) * q.share * 1.1)); }
  return list;
}
// How much of the damage is still as the crash left it (0-1): what beating it straight can work on
const isFresh = q => !(q[11] && q[5] <= q[11] * (ROUGH_DEPTH + 0.05));
function freshShare(car) { const L = carDents(car); if (!L) return 0; let a = 0, b = 0; for (const q of L) { b += q[5]; if (isFresh(q)) a += q[5]; } return b ? a / b : 0; }
function panelCost(car, id) {
  if (id === 'rough') return Math.round(Math.max(20 * tierMul(rosterOf(car).tier), dentMoney(car) * ROUGH_SHARE * freshShare(car)));
  const q = panelList(car).find(p => p.id === id); return q ? q.cost : 0;
}
const giveBack = (car, x) => { x = Math.min(x, car.dentLoss || 0); car.body = Math.min(100, car.body + x); car.dentLoss = (car.dentLoss || 0) - x; };
// Do the job; false if there is nothing to do there, or it can't be paid for (pay: takes the price, crApplyJob)
function panelRepair(car, id, pay) {
  const L = carDents(car), body = rosterOf(car).body; if (!L) return false;
  const r3 = x => Math.round(x * 1000) / 1000;
  if (id === 'rough') {
    const s = freshShare(car); if (!s || !pay(panelCost(car, id))) return false;
    for (const q of L) if (isFresh(q)) { q[10] = q[10] || 0; q[11] = r3(Math.max(q[11] || 0, q[5])); q[5] = r3(q[11] * ROUGH_DEPTH); }
    giveBack(car, (car.dentLoss || 0) * ROUGH_SHARE * s);
  } else {
    const p = panelList(car).find(x => x.id === id); if (!p || !pay(p.cost)) return false;
    for (const q of L) { q[10] = (q[10] || 0) | 1 << p.bit; q[11] = Math.max(q[11] || 0, q[5]); }
    giveBack(car, (car.dentLoss || 0) * p.share);
    car.dents = L.filter(q => panelsOf([q], body).length);   // (nothing left of a dent: off the list)
    if (!panelsOf(car.dents, body).length) { car.dents = []; giveBack(car, car.dentLoss || 0); }
  }
  DENT_STATES.delete(L);   // (worked out again with the repair in it)
  return true;
}
// The story: what a panel job takes, and what the new panel costs on CrankCase. Beating it straight needs only a hammer.
const PANEL_TOOLS = {body: ['hand', 'air'], bolt: ['hand'], basics: ['hand']};
function s3PanelJob(id) {
  if (id === 'rough') return {skill: 'basics', tools: ['hand'], secs: 8, name: 'Beat it roughly straight', item: null};
  const J = PANEL_JOBS[id]; return J ? {skill: J.work, tools: PANEL_TOOLS[J.work], secs: J.secs, name: 'Replace: ' + J.name.toLowerCase(), item: 'panel:' + id} : null;
}
const s3PanelPrice = (car, id) => Math.max(Math.round(PANEL_JOBS[id].min * tierMul(rosterOf(car).tier) * 0.3), Math.round(panelCost(car, id) * 0.45));
function s3PanelRows(car, row) {   // (the parts site's rows for what is bent now)
  const l = panelList(car); if (!l.length) return '';
  return '<h4 class="bs-h" style="margin:10px 0 4px">Body panels</h4>' + l.map(q => row('panel:' + q.id, PANEL_JOBS[q.id].name, q.id === 'glass' ? 'Glass and seals.' : q.id.startsWith('lamps') ? 'Lamps, bulbs and trim.' : 'A straight one, painted to match.', s3PanelJob(q.id))).join('');
}
// The shop's section: the car from above with its bent panels colored in, the quick job, and a tile for each panel
const PANEL_MAP = {bumperF: [8, 2, 44, 6], hood: [18, 10, 24, 26], fenderL: [8, 10, 8, 26], fenderR: [44, 10, 8, 26], doorL: [8, 38, 8, 38], doorR: [44, 38, 8, 38],
  trunk: [18, 78, 24, 22], quarterL: [8, 78, 8, 22], quarterR: [44, 78, 8, 22], bumperR: [8, 102, 44, 6], glass: [18, 38, 24, 38], lampsF: [12, 8, 36, 2], lampsR: [12, 100, 36, 2]};
function panelShopHtml(car) {
  const list = panelList(car); if (!list.length) return '';
  const story = SM3.on, left = freshShare(car), bad = id => { const q = list.find(p => p.id === id); return q ? q.d : 0; };
  const btn = (id, cost) => { const g = story ? s3Gate(car, 'panel', id) : null, at = `data-act="panel" data-kind="${id}"`; return g ? s3GateHtml(g, at) : `<button class="cr-btn" ${at}${CAREER.money >= cost ? '' : ' disabled'}>${cost ? fmt$(cost) : 'Free'}</button>`; };
  const map = `<svg viewBox="0 0 60 110" width="60" height="110" style="flex:none" aria-hidden="true">${Object.entries(PANEL_MAP).map(([id, [x, y, w, h]]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${bad(id) ? dmgCol(0.15 + bad(id) * 0.85) : id === 'glass' ? '#26323c' : dmgCol(0)}"/>`).join('')}</svg>`;
  const rough = panelCost(car, 'rough');
  return `<h4 class="bs-h"><svg class="ic"><use href="#ic-body"/></svg>Crash damage</h4>
  <div class="bs-svc">
    <div class="bs-tile" style="grid-column:1/-1"><div class="top">${map}<div><b>Beat it roughly straight</b><div class="sub">Hammer the dents most of the way out. The scraped paint, smashed lamps, cracked glass and lost bumpers stay.</div></div></div>
      <div class="cr-row" style="margin-top:auto"><span></span>${left > 0 ? btn('rough', rough) : '<span class="sub">As straight as a hammer gets it</span>'}</div></div>
    ${list.map(q => `<div class="bs-tile"><b>${PANEL_JOBS[q.id].name}</b>
      <div class="cr-bars"><span>Damage</span><div class="cr-bar"><i style="width:${Math.round(q.d * 100)}%;background:${dmgCol(0.15 + q.d * 0.85)}"></i></div><span>${Math.round(q.d * 100)}%</span></div>
      <div class="cr-row" style="margin-top:auto"><span></span>${btn(q.id, q.cost)}</div></div>`).join('')}
  </div>`;
}
