/* ---------- Story mode: doing a job by hand (the mechanic mini games) ---------- */
// Picking a job at the bench opens a close-up of the work, and you do it by hand, every time (the user's choice: no holding E
// past it, and no setting for it). Every job has one, the quick ones too (409-mechanic-quick.js).
// This file has what every game shares (opening and closing, one way to aim and one button, the grade and what it changes)
// and the first game: torquing bolts. The rest are in 409-mechanic-body.js (dent, spray, weld), 409-mechanic-dents.js (fill,
// pull), 409-mechanic-drive.js (line, meter) and 409-mechanic-engine.js (an engine rebuild's own stages). Everything is drawn on the 2D canvas over the garage.
//
//   MG              the game being played: {on, W (GW.work), kind, stages, si, x, y (the aim, screen px), press, ...}
//   mgFor(W)        the job's stages, each with its game (none said: bolts)
//   mgNextStage(q)  a game's stage is over, with its scores 0-1
//   mgOpen(W)       starts it; mgClose() puts the garage back; mgFrame(dt) from gwFrame (407)
//   Aim: the mouse, the arrow keys or WASD, a finger on the picture, the left stick. Work: click, Space, the button, a trigger or A.
//   W.grade         'clean', 'ok' or 'rough', and W.waste, dollars of spoiled hardware: used by mgResult (from s3FinishJob)
// Saved: CAREER.mech = {bolts: 3, dent: 1, ...}, how many times each game was done clean (from the first on, the short version) and bw, body jobs finished (409-mechanic-dents), car.care = clean jobs on a car
// (each is worth 1% of its price, up to 5: carValue in 310).
const MG = {on: false}, MG_CARE_MAX = 5, MG_ROUGH_ENGINE = 92, MG_WASTE_MAX = 24;
const MG_GAMES = Object.assign({bolts: {aim: 'pick a bolt', work: 'tighten, let go at the click', btn: 'Hold to pull', key: 0.95, good: 'Every bolt to spec.', fair: 'It will hold.', bad: 'Uneven'}}, MG_BODY, MG_DENTS, MG_DRIVE, MG_QUICK, MG_ENGINE);
const mgGame = () => MG_GAMES[MG.D.game || 'bolts'], mgShort = k => !!(CAREER.mech && CAREER.mech[k]);
const mgOn = () => MG.on && GW.on && GW.work === MG.W;

// ---- Which jobs have which game
// at: bolts as [x, y] in the drawing's units (1 = MG.R pixels). ring: go across, never to a neighbor. rows: from the middle out
const mgRing = (n, r, a0 = -Math.PI / 2) => Array.from({length: n}, (_, i) => [Math.cos(a0 + i * 2 * Math.PI / n) * r, Math.sin(a0 + i * 2 * Math.PI / n) * r]);
function mgFor(W) {
  if (!W) return null;
  if (W.stages) return W.stages;   // (a customer's brakes: 409-z-job-customers)
  const r = rosterOf(W.car), C = CARS[r.body], sh = C.shape || C.sideShape || {}, cat = W.act === 'part' || W.act === 'cosm' ? W.ds.key.split(':')[0] : W.ds.kind;
  if (C.horse) return mqStages(W, cat, C);   // (nobody torques a horse)
  const bike = !!(sh.bike || sh.trike || sh.anim), short = mgShort('bolts');
  if (W.act === 'diag') return [{game: 'meter', title: 'Under the hood'}];
  const wheel = () => {
    if (bike) return [{draw: 'sprocket', title: 'Rear sprocket', spec: 30, at: mgRing(5, 0.4)}];
    const n = C.mass > 3500 ? 8 : C.mass > 2250 ? 6 : C.mass > 1020 ? 5 : 4, s = t => ({draw: 'wheel', title: t, spec: n > 5 ? 130 : n > 4 ? 100 : 80, at: mgRing(n, n > 6 ? 0.46 : 0.4)});
    return short ? [s('Last wheel')] : [s('Left front wheel'), s('Right front wheel')];
  };
  const head = () => {
    if (C.electric) return [{draw: 'plate', title: 'Motor end cover', spec: 25, at: mgRing(8, 0.6)}];
    const E = ENGINES[(W.car.parts || {}).engine || r.body] || C, cyl = E.cyl || C.cyl || 4, cols = cyl < 3 ? 2 : cyl === 6 ? 4 : cyl === 3 ? 4 : 5, at = [];
    for (let c = 0; c < cols; c++) for (const y of [-0.36, 0.36]) at.push([(c - (cols - 1) / 2) * (cols > 4 ? 0.52 : 0.6), y]);
    const s = (t, spec) => ({draw: 'head', title: t, spec, at, cols, rows: true});
    return short ? [s('Cylinder head, final pass', 65)] : [s('Cylinder head, first pass', 30), s('Cylinder head, final pass', 65)];
  };
  const at4 = [[-0.5, -0.36], [0.5, -0.36], [0.5, 0.36], [-0.5, 0.36]], bracket = title => [{draw: 'bracket', title, spec: title === 'Bumper bracket' ? 40 : 18, at: at4}];
  const dent = rough => rough ? [{game: 'dent', title: 'The dent', rough}] : mgBodyStages(W.car);   // (beaten straight: only a hammer. All the bodywork: two games, by the damage, 409-mechanic-dents)
  const weld = (look, a, b) => mgShort('weld') || !b ? [{game: 'weld', title: a, look}] : [{game: 'weld', title: a, look}, {game: 'weld', title: b, look}];
  const line = what => bike ? bracket('Engine mounts') : [{game: 'line', title: what === 'engine' ? 'Engine to transmission' : 'Transmission to engine', what}];
  const spray = () => { const from = W.car.paint || r.paint || '#7a7d82', to = W.ds.col || r.paint || '#7a7d82', gray = '#8a8d8f'; return mgShort('spray') ? [{game: 'spray', title: 'Color coat', from: gray, to}] : [{game: 'spray', title: 'Primer', from, to: gray, flat: true}, {game: 'spray', title: 'Color coat', from: gray, to}]; };
  const panel = {bumperF: 'Bumper bracket', bumperR: 'Bumper bracket', hood: 'Hood hinge', trunk: 'Trunk hinge', fenderL: 'Fender mount', fenderR: 'Fender mount', doorL: 'Door hinge', doorR: 'Door hinge'};
  if (W.act === 'paint') return spray();
  const stages = W.act === 'svc' ? (cat === 'tires' ? wheel() : cat === 'engine' ? meStages(W, head) : cat === 'body' ? dent() : cat === 'rust' ? weld('rust', 'Patch, top seam', 'Patch, second seam') : cat === 'trans' ? line('box') : null)
    : W.act === 'panel' ? (cat === 'rough' ? dent(true) : /^quarter/.test(cat) ? weld('panel', 'Quarter panel seam') : panel[cat] ? bracket(panel[cat]) : null)
    : W.act !== 'part' ? null
    : TIRE_CATS.includes(cat) || cat === 'suspension' ? wheel()
    : cat === 'flywheel' ? [{draw: 'flywheel', title: 'Flywheel', spec: 75, at: mgRing(6, 0.34)}].concat(bike ? [] : line('box'))
    : cat === 'engine' ? line('engine') : cat === 'box' ? line('box') : cat === 'transmission' ? (bike ? wheel() : line('box'))
    : cat === 'exhaust' ? weld('pipe', 'Exhaust pipe', 'Tailpipe')
    : cat === 'fi' && !C.electric ? [{draw: 'flange', title: 'Turbine flange', spec: 35, at: [[-0.46, -0.46], [0.46, -0.46], [0.46, 0.46], [-0.46, 0.46]]}]
    : null;
  if (!stages) return mqStages(W, cat, C, wheel, bracket);
  if (cat === 'fi' && !/turbo|twin/.test(W.ds.key)) stages[0].title = 'Supercharger flange';
  return stages;
}
// ---- Opening, closing, and what the work was worth
function mgOpen(W) {
  const stages = mgFor(W); if (!stages) return false;
  Object.assign(MG, {on: true, W, stages, si: 0, x: VW / 2, y: VH / 2, mouse: false, was: true, waste: 0, end: null, say: '', sayT: 0, t: 0, qs: [], min: workMinOf(W)});
  GW.keys = {}; document.body.classList.add('mg');
  mgStage(0);
  return true;
}
function mgClose() {
  if (!MG.on) return;
  if (MG.g && MG.g.free) MG.g.free();
  MG.on = false; MG.mouse = false; MG.pic = null; MG.g = null; GW.keys = {}; mgHush(); document.body.classList.remove('mg');
}
function mgSay(t, bad) { MG.say = t; MG.sayT = 3.2; MG.sayBad = !!bad; }
function mgGrade() {   // over every bolt of the job
  if (MG.stages[0].reb) return meGrade();   // (a rebuild: by its stages)
  const q = MG.qs.flat(), a = q.reduce((s, x) => s + x, 0) / Math.max(1, q.length);
  return a >= 0.9 && !q.some(x => x < 0.5) ? 'clean' : a < 0.62 ? 'rough' : 'ok';
}
// What rough work leaves behind on these jobs: [words, the car after]. Any other costs a few dollars of material
const MG_ROUGH = {
  engine: [`The engine will come out at ${MG_ROUGH_ENGINE}%, not 100%.`, car => { car.engine = Math.min(car.engine, MG_ROUGH_ENGINE); }],
  body: ['The body will come out at 94%, not 100%.', car => { car.body = Math.min(car.body, 94); }],
  rust: ['Some of the rust is still in there: 8%.', car => { car.rust = Math.max(car.rust, 8); }]
};
const mgRough = W => W.act === 'svc' && !CARS[rosterOf(W.car).body].horse ? MG_ROUGH[W.ds.kind] : null;
const mgLight = W => W.act === 'cosm' || W.act === 'svc' && W.ds.kind === 'fuel';   // (nothing a buyer pays more for)
// Clean work is worth something on the car only when a kit or a new part went in: not a free job or a refit, which could be done over and over
// (finding a fault is no job on the car, so it has no kit: asking for one stopped every right first guess from counting)
const mgAdds = W => W.kit ??= W.act !== 'diag' && !mgLight(W) && !!(s3Job(W.car, W.act, ...(W.act === 'part' ? W.ds.key.split(':') : [W.ds.kind])) || {}).item;
const mgWaste = (g, W) => Math.min(MG_WASTE_MAX, MG.waste + (g === 'rough' && !mgRough(W) && W.act !== 'diag' ? 10 : 0));
function mgDone() {   // the last stage is over
  const g = mgGrade(), W = MG.W, G = mgGame(), cost = mgWaste(g, W), R = mgRough(W), money = cost ? ` ${fmt$(cost)} of wasted material.` : ''; MG.end = {g, t: 0}; mgHush();
  MG.end.text = g === 'clean' ? ['Clean work', G.good + (!mgAdds(W) ? '' : ' It adds a little to what the car is worth.')] : g === 'ok' ? ['Good enough', G.fair + money] : ['Rough work', G.bad + '.' + (R ? ' ' + R[0] : '') + money];
}
function mgNextStage(q) {
  MG.qs[MG.si] = q; mgHush(); let n = MG.si + 1;
  while (n < MG.stages.length && (MG.stages[n].game || MG.stages[n].reb) && MG.qs[n] && MG.qs[n].length && MG.qs[n].every(v => v >= 1)) n++;   // (doing it over: a stage that came out clean stays as it is)
  if (n < MG.stages.length) mgStage(n); else mgDone();
}
function mgFinish() {
  const W = MG.W, g = MG.end.g;
  W.grade = g; W.waste = mgWaste(g, W); W.games = [...new Set(MG.stages.map(D => D.game || 'bolts'))];
  if (MG.stages[0].bw) { CAREER.mech = CAREER.mech || {}; CAREER.mech.bw = (CAREER.mech.bw || 0) + 1; }
  mgClose(); if (W.cust) jcDone(W); else if (W.act === 'diag') dcFound(W); else s3FinishJob(W);
}
// From s3FinishJob, once the part is on: returns a few words for the message
function mgResult(W, car) {
  if (!W.grade) return '';
  const pay = Math.min(W.waste || 0, Math.max(0, CAREER.money)), R = mgRough(W); CAREER.money -= pay;
  if (W.grade === 'rough' && R) R[1](car);
  if (W.grade === 'clean') { CAREER.mech = CAREER.mech || {}; for (const k of W.games) CAREER.mech[k] = (CAREER.mech[k] || 0) + 1; if (mgAdds(W)) car.care = Math.min(MG_CARE_MAX, (car.care || 0) + 1); }
  return (W.grade === 'clean' ? ' Clean work.' : '') + (pay ? ` ${fmt$(pay)} of wasted material.` : '');
}

// ---- Keys, mouse, finger, controller
// (from the garage's own key handler, 407, before it does anything with the key)
function mgKey(e) {
  if (!mgOn()) return false;
  if (mgGame().onKey && mgGame().onKey(e)) return true;   // (the wash's own: 409-wash)
  if (e.code === 'Escape' || e.code === 'Backquote' || e.code === 'Backspace') { e.preventDefault(); mgClose(); GW.work = null; GW.msg = 'You put the tools down. Pick the job at the bench again to start over.'; GW.msgT = 3; return true; }
  if (/^Arrow|^Space$|^Enter$/.test(e.code)) e.preventDefault();
  if (e.code === 'KeyR' && !e.repeat && MG.end && MG.W.act !== 'diag') mgRedo();
  GW.keys[e.code] = true;
  return true;
}
function mgMouse(e) {   // (locked: the aim moves by what the mouse does; free: it is where the pointer is)
  if (document.pointerLockElement === cv) { MG.x = clamp(MG.x + e.movementX, 0, VW); MG.y = clamp(MG.y + e.movementY, 0, VH); }
  else { MG.x = e.clientX; MG.y = e.clientY; }
}
cv.addEventListener('mousedown', e => { if (mgOn() && e.button === 0) { mgMouse(e); MG.mouse = true; } });
addEventListener('mouseup', () => { MG.mouse = false; });
addEventListener('blur', () => { MG.mouse = false; mgHush(); });
for (const t of ['pointerdown', 'pointermove']) cv.addEventListener(t, e => { if (mgOn() && e.pointerType !== 'mouse') { MG.x = e.clientX; MG.y = e.clientY; if (t === 'pointerdown' && mgGame().tap) MG.mouse = true; } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (e.pointerType !== 'mouse' && e.target === cv) MG.mouse = false; });   // (the short games: one finger on the picture does it)
// The controller (from padWalkStep, 296): the stick moves the aim, a trigger or A works, X does it over, B or Menu leaves
function mgPad(v, ax, down, dt) {
  const [a, b] = padStick(ax[0], ax[1]), k = MG.U * 2.7 * mgGame().key * dt;
  MG.x = clamp(MG.x + a * k, 0, VW); MG.y = clamp(MG.y + b * k, 0, VH);
  if (mgGame().pad) mgGame().pad(ax);
  for (const q of down) {
    if (q === 0 || q === 7) padHold(q, '=Space');
    else if (mgGame().pad && (q === 4 || q === 5)) padHold(q, q === 4 ? '=KeyQ' : '=KeyE');
    else if (q === 2) padTap('=KeyR');
    else if (q === 1 || q === 9) { padTap('=Escape'); return; }
  }
}
const mgTouchActs = () => mgGame().acts ? mgGame().acts() : MG.end ? MG.end.g === 'clean' || MG.W.act === 'diag' ? [['=Space', 'Finish']] : [['=Space', 'Finish'], ['=KeyR', 'Do it over']] : [['=Space', mgGame().btn]];
const mgBtn = () => PAD.live ? padName(7) : touchOn() ? 'the button' : 'the mouse button or Space';

// ---- The sounds: struck steel, each a handful of ringing modes and the short noise of the contact, made once
let MG_SND = null;
function mgSounds() {
  if (MG_SND || !AU) return MG_SND;
  const c = AU.c, sr = c.sampleRate;
  // modes: [Hz, seconds to die away, level]; hit: [level, seconds, how dull 0-1] the contact noise
  const make = (len, modes, hit, second) => {
    const b = c.createBuffer(1, Math.ceil(sr * len), sr), d = b.getChannelData(0), ph = modes.map(() => Math.random() * 0.6);
    const strike = (t0, k) => {
      let lp = 0; const n0 = Math.floor(t0 * sr);
      for (let i = n0; i < d.length; i++) {
        const t = (i - n0) / sr; let y = 0;
        for (let m = 0; m < modes.length; m++) { const M = modes[m]; if (t < M[1] * 7) y += Math.sin(6.2832 * M[0] * t + ph[m]) * Math.exp(-t / M[1]) * M[2]; }
        if (t < hit[1] * 7) { lp += ((Math.random() * 2 - 1) - lp) * (1 - hit[2]); y += lp * hit[0] * Math.exp(-t / hit[1]); }
        d[i] += y * k * Math.min(1, t * sr / 6);
      }
    };
    strike(0, 1); if (second) strike(second[0], second[1]);
    let p = 0; for (const x of d) p = Math.max(p, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] = d[i] / p * Math.min(1, (d.length - i) / (sr * 0.004));
    return b;
  };
  const wob = f => f * (0.97 + Math.random() * 0.06);
  MG_SND = {
    // a pawl dropping off one tooth of the ratchet onto the next: tiny, high, over in a hundredth of a second
    pawl: [0, 1, 2, 3].map(() => make(0.04, [[wob(2650), 0.004, 0.5], [wob(4300), 0.003, 0.7], [wob(7100), 0.002, 0.5]], [0.9, 0.0012, 0.25])),
    // the socket pushed over the nut
    seat: [0, 1].map(() => make(0.09, [[wob(820), 0.008, 0.6], [wob(2150), 0.007, 0.5], [wob(3900), 0.005, 0.35]], [0.8, 0.003, 0.5], [0.022, 0.4])),
    // the click: the wrench's block tips over and its tube is struck from inside, then once more as it stops
    click: [0, 1].map(() => make(0.16, [[wob(540), 0.013, 0.7], [wob(1370), 0.016, 1], [wob(2980), 0.012, 0.6], [wob(5200), 0.007, 0.4]], [1, 0.0016, 0.3], [0.019, 0.45])),
    // threads and washers sticking and slipping: one slip, played many times a second
    slip: [0, 1, 2].map(() => make(0.03, [[wob(610), 0.005, 1], [wob(1420), 0.004, 0.6], [wob(2500), 0.002, 0.25]], [0.5, 0.002, 0.7])),
    // a nut breaking loose, or a stud giving up: a dull crack through the whole hub
    // a body hammer on a sheet of steel: a flat, damped note; and on a high spot, with the dolly behind it, a harder ring
    panel: [0, 1, 2].map(() => make(0.22, [[wob(205), 0.03, 0.8], [wob(365), 0.034, 1], [wob(590), 0.022, 0.8], [wob(1040), 0.014, 0.6], [wob(1870), 0.008, 0.4], [wob(3100), 0.004, 0.25]], [0.9, 0.0025, 0.45])),
    dolly: [0, 1].map(() => make(0.16, [[wob(420), 0.012, 0.5], [wob(1210), 0.018, 0.8], [wob(2460), 0.014, 0.8], [wob(4380), 0.007, 0.4]], [0.9, 0.0015, 0.3])),
    // two castings meeting face to face: heavy, and dead at once
    home: [0, 1].map(() => make(0.26, [[wob(92), 0.035, 1], [wob(176), 0.03, 0.9], [wob(410), 0.016, 0.7], [wob(980), 0.008, 0.45], [wob(2200), 0.004, 0.25]], [1.1, 0.004, 0.5], [0.028, 0.35])),
    crack: [0, 1].map(() => make(0.2, [[wob(190), 0.028, 1], [wob(470), 0.018, 0.8], [wob(1150), 0.01, 0.6], [wob(2700), 0.005, 0.4]], [1.2, 0.004, 0.45]))
  };
  Object.assign(MG_SND, mbSounds(make, wob, c));
  return MG_SND;
}
function mgPlay(id, gain, when = 0, rate = 1) {
  const L = mgSounds(); if (!L) return;
  const c = AU.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = L[id][Math.floor(Math.random() * L[id].length)];
  s.playbackRate.value = rate * (0.97 + Math.random() * 0.06); g.gain.value = gain * (0.85 + Math.random() * 0.3);
  s.connect(g); g.connect(AU.master); s.start(c.currentTime + when);
}
// Noises that go on while you work, each a loop of a second or two: air through a spray gun, and an arc. A MIG arc is a wire
// touching the puddle and blowing clear about a hundred times a second, each a small snap: even is a sizzle, ragged is a pop
const MG_LOOPS = {
  air: (d, sr) => { let a = 0, b = 0, w = 0; for (let i = 0; i < d.length; i++) { const x = Math.random() * 2 - 1; a += (x - a) * 0.62; b += (a - b) * 0.16; w += ((Math.random() * 2 - 1) - w) * 0.0009; d[i] = (a - b) * (0.75 + 6 * w); } },
  arc: (d, sr) => mgSnaps(d, sr, 105, 0.25, 0.0021, 0.5, 0.16), pop: (d, sr) => mgSnaps(d, sr, 26, 0.95, 0.0034, 0.34, 0.05),
  burn: (d, sr) => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { a += ((Math.random() * 2 - 1) - a) * 0.12; b += (a - b) * 0.02; d[i] = a - b; } },
  ...MB_LOOPS, ...ME_LOOPS
};
function mgSnaps(d, sr, rate, ragged, len, dull, hiss) {
  let t = 0, lp = 0, h = 0; const e = new Float32Array(d.length);
  while (t < d.length) { const k = 0.35 + Math.random() * 0.65, n = Math.floor(sr * len * 5); for (let i = 0; i < n && (t | 0) + i < d.length; i++) e[(t | 0) + i] += k * Math.exp(-i / (sr * len)); t += sr / rate * (1 - ragged + ragged * -Math.log(1 - Math.random() * 0.98)); }
  for (let i = 0; i < d.length; i++) { const x = Math.random() * 2 - 1; lp += (x - lp) * dull; h += (lp - h) * 0.05; d[i] = (lp - h) * (e[i] + hiss); }
}
function mgLoop(id, level) {
  if (!AU) return; const c = AU.c; MG.loops = MG.loops || {}; let L = MG.loops[id];
  if (!L) {
    if (!level) return; const n = Math.floor(c.sampleRate * 1.7), f = Math.floor(c.sampleRate * 0.05), t = new Float32Array(n + f), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); MG_LOOPS[id](t, c.sampleRate);
    let p = 0; for (let i = 0; i < n; i++) { d[i] = i < f ? t[i] * i / f + t[n + i] * (1 - i / f) : t[i]; p = Math.max(p, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] /= p;   // (its end faded into its start, so the loop has no seam)
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(AU.master); s.start(); L = MG.loops[id] = {s, g, level: 0};
  }
  if (Math.abs(L.level - level) > 0.004 || !level && L.level) { L.level = level; L.g.gain.setTargetAtTime(level, c.currentTime, level ? 0.018 : 0.012); }
}
function mgHush() { for (const id in MG.loops || {}) mgLoop(id, 0); }
// Swinging the handle back over the ratchet's teeth, faster and then slower, n teeth from t0
function mgRatchet(t0, n) { let t = t0; for (let i = 0; i < n; i++) { mgPlay('pawl', 0.2, t); t += (0.013 + 0.016 * Math.pow(Math.abs(i / (n - 1) * 2 - 1), 2)) * (0.9 + Math.random() * 0.2); } }
function mgCreak(k) { const n = 4 + Math.floor(Math.random() * 5); let t = 0; for (let i = 0; i < n; i++) { mgPlay('slip', (0.05 + 0.13 * k) * (0.5 + 0.5 * i / n), t, 0.85 + 0.3 * k); t += 0.009 + Math.random() * 0.008; } }

// ---- Bolts: the wrench is run down, then pulled till it clicks. T is the torque, 1 where it clicks
const MG_GOOD = 1.2, MG_OVER = 1.36, MG_SNAP = 1.55, MG_RUN = 0.3;
function mgStage(i) {
  const D = MG.stages[i];
  MG.si = i; MG.D = D; MG.was = true; MG.act = null; MG.B = null; MG.pic = null; MG.slide = 1; MG.guide = !mgShort(D.game || 'bolts'); MG.sayBad = false; MG.qs[i] = []; mgScale();
  if (D.game) { MG.x = VW / 2; MG.y = VH / 2; mgGame().start(D); return; }
  MG.B = D.at.map(([x, y]) => ({x, y, st: 0, T: 0, run: 0, q: 0, turn: Math.random() * 1.05})); MG.last = -1; MG.act = null; MG.rest = 0; MG.tilt = [0, 0, 0];
  mgSay(D.say || (D.rows ? 'Start in the middle and work outward. Stop at the click.' : i ? 'Next one. Same again.' : D.at.length === 4 ? 'Corner to corner. Stop at the click.' : 'Go across, not around. Stop at the click.'));
}
function mgRedo() {   // loosened off, back to the first stage that was not right
  if (!MG.D.game) for (let i = 0; i < 3; i++) mgPlay('crack', 0.2, i * 0.13);
  const i = Math.max(0, MG.qs.findIndex(L => L.some(q => q < 1))), last = MG.stages.length - 1; if (MG.g && MG.g.free) MG.g.free();
  if (MG.D.reb) MG.qs[last] = []; else MG.qs.length = i;   // (a rebuild: only what went wrong, and then the first start again)
  MG.end = null; mgStage(i); MG.guide = true;
}
// The bolts that may come next: across a ring (as far from the last as any that is left), from the middle out in rows
function mgNext() {
  const B = MG.B, left = B.map((b, i) => i).filter(i => !B[i].st); if (!left.length) return left;
  let f;
  if (MG.D.rows) f = i => -Math.round(Math.abs(B[i].x) * 100);
  else { if (MG.last < 0) return left; const n = B.length; f = i => { const d = Math.abs(i - MG.last); return Math.min(d, n - d); }; }
  const m = Math.max(...left.map(f)); return left.filter(i => f(i) === m);
}
function mgTight(i, broke) {   // the pull is over: what it is worth
  const b = MG.B[i], A = MG.act, ok = b.st || mgNext().includes(i);
  let q = broke || A.T > MG_OVER ? 0.3 : A.T > MG_GOOD ? 0.75 : 1;
  if (q === 0.3) { MG.waste = Math.min(MG_WASTE_MAX, MG.waste + 4); b.over = 1; mgSay(broke ? 'Too far: that one stretched.' : 'Over-tightened.', true); }
  if (!ok) { q -= 0.3; MG.guide = true; MG.tilt = [b.x, b.y, 1]; mgSay(MG.D.rows ? 'From the middle out, or the head warps.' : 'Go across, not around: it is pulling on crooked.', true); }
  b.st = 1; b.q = q; MG.last = i; MG.act = null; MG.rest = 0.12;
  if (q === 1 && MG.sayBad) MG.sayT = 0;
  if (MG.B.every(x => x.st)) MG.rest = 0.55;
}
function mgBolts(dt, press, fresh) {
  const B = MG.B, A = MG.act;
  MG.rest = Math.max(0, MG.rest - dt);
  if (!A) {
    // the nearest bolt to the aim that still needs doing
    let bi = -1, bd = 1e9; B.forEach((b, i) => { if (b.st) return; const p = mgAt(b), d = Math.hypot(p[0] - MG.x, p[1] - MG.y); if (d < bd) { bd = d; bi = i; } });
    MG.hot = bi;
    if (bi < 0) { if (!MG.rest) mgNextStage(B.map(x => x.q)); return; }
    if (press && fresh && !MG.rest) {
      const b = B[bi]; MG.act = {i: bi, t: 0, T: b.T, click: false, creak: 0.2, rate: 1.2 + Math.random() * 0.45};
      mgPlay('seat', 0.3); if (!b.run) { mgRatchet(0.04, 7); mgRatchet(0.19, 7); }
    }
    return;
  }
  const b = B[A.i]; A.t += dt;
  if (!b.run) {   // spinning it down with the ratchet
    b.turn += dt * 7; if (A.t >= MG_RUN) { b.run = 1; A.t = 0; }
    else if (!press) MG.act = null;
    return;
  }
  if (!press) {
    if (A.click) mgTight(A.i); else { b.T = A.T * 0.92; MG.act = null; if (A.T > 0.3) mgSay('Not there yet: pull until it clicks.'); }
    return;
  }
  const dT = A.rate * (1.35 - 0.85 * Math.min(1, A.T)) * dt; A.T += dT; b.turn += dT * 0.5;
  A.creak -= dt * (0.4 + A.T); if (A.creak < 0 && A.T > 0.35) { mgCreak(clamp(A.T - 0.3, 0, 1)); A.creak = 0.16 + Math.random() * 0.3; }
  if (!A.click && A.T >= 1) { A.click = true; A.kick = 1; mgPlay('click', 0.62); padBuzz(0.5, 0.9, 45); }
  if (A.kick) A.kick = Math.max(0, A.kick - dt * 9);
  if (A.T >= MG_SNAP) { mgPlay('crack', 0.5); padBuzz(1, 0.4, 130); mgTight(A.i, true); }
}

// ---- Every frame (from gwFrame, 407)
function mgFrame(dt) {
  MG.t += dt; MG.sayT = Math.max(0, MG.sayT - dt); MG.slide = Math.max(0, (MG.slide || 0) - dt * 3.5);
  const K = GW.keys, G = mgGame(), k = MG.U * 2.27 * G.key * dt, press = MG.mouse || !!K.Space || !!K.Enter, fresh = press && !MG.was;
  if (!MG.act) { MG.x = clamp(MG.x + ((K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0)) * k, 0, VW); MG.y = clamp(MG.y + ((K.ArrowDown || K.KeyS ? 1 : 0) - (K.ArrowUp || K.KeyW ? 1 : 0)) * k, 0, VH); }
  MG.was = press;
  mgScale();
  if (MG.end) { MG.end.t += dt; if (MG.end.t > 0.35 && fresh || MG.end.g === 'clean' && MG.end.t > 1.8) return mgFinish(); }
  else if (MG.D.game) G.step(dt, press, fresh); else mgBolts(dt, press, fresh);
  if (MG.on) mgDraw();
}
const mgScale = () => { MG.R = Math.min(VH * 0.52, VW * 0.36); MG.U = Math.min(VW * 0.3, VH * 0.44); MG.cx = VW / 2; MG.cy = VH * 0.5; };
const mgAt = b => [MG.cx + b.x * MG.R, MG.cy + b.y * MG.R];

// ---- Drawing. The part itself is a still picture (MG.pic), drawn once for each stage and window size; the bolts and the wrench move
function mgDraw() {
  if (MG.D.game) { const g = ctx; g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; mgGame().draw(g); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.textBaseline = 'top'; g.globalAlpha = 1; g.setLineDash([]); mgHud(g); g.restore(); return; }
  const D = MG.D, R = MG.R, g = ctx, key = MG.si + '|' + VW + '|' + VH + '|' + DPR;
  if (!MG.pic || MG.picKey !== key) {
    const c = MG.pic || document.createElement('canvas'); c.width = Math.round(VW * DPR); c.height = Math.round(VH * DPR);
    const q = c.getContext('2d'); q.setTransform(DPR, 0, 0, DPR, 0, 0); mgBack(q); q.save(); q.translate(MG.cx, MG.cy); (MG_DRAW[D.draw] || MQ_DRAW[D.draw] || ME_DRAW[D.draw])(q, R, D); q.restore(); mgGrain(q); MG.pic = c; MG.picKey = key;
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // (pulled on crooked: the whole part sits a hair off, toward the bolt that went in out of turn)
  MG.tilt[2] = Math.max(MG.tilt[2] - 0.012, MG.tilt[2] ? 0.35 : 0);
  const tx = MG.tilt[0] * MG.tilt[2] * R * 0.022, ty = MG.tilt[1] * MG.tilt[2] * R * 0.022, sl = MG.slide * MG.slide * VW * 0.12 * (MG.si ? 1 : 0);
  g.fillStyle = '#0c0d0f'; g.fillRect(0, 0, cv.width, cv.height);
  g.drawImage(MG.pic, Math.round((tx + sl) * DPR), Math.round(ty * DPR));
  g.setTransform(DPR, 0, 0, DPR, (tx + sl) * DPR, ty * DPR); g.textBaseline = 'top';
  const nr = R * (D.rows ? 0.072 : 0.075), A = MG.act, next = MG.guide && !MG.end ? mgNext() : [];
  MG.B.forEach((b, i) => {
    const [x, y] = mgAt(b); mgNut(g, x, y, nr * (b.run || b.st ? 1 : 1.06), b.turn, b);
    if (next.includes(i) && !(A && A.i === i)) { g.strokeStyle = `rgba(224,183,42,${0.55 + 0.3 * Math.sin(MG.t * 5)})`; g.lineWidth = Math.max(2, R * 0.008); g.setLineDash([R * 0.03, R * 0.025]); g.beginPath(); g.arc(x, y, nr * 1.7, 0, 7); g.stroke(); g.setLineDash([]); }
    if (b.st) { g.fillStyle = b.over ? '#e2552f' : '#e9e4d2'; g.save(); g.translate(x, y); g.rotate(b.turn); g.fillRect(nr * 0.35, -nr * 0.07, nr * 0.95, nr * 0.14); g.restore(); }   // (a paint-pen stripe: this one is done)
  });
  const at = A ? A.i : MG.hot;
  if (!MG.end && at >= 0 && MG.B[at]) mgWrench(g, MG.B[at], nr, A);
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  mgHud(g);
  g.restore();
}
function mgNut(g, x, y, r, a, b) {
  const lift = b.run || b.st ? 0.1 : 0.32;   // (not run down yet: it stands proud, and its shadow falls farther off)
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(0,0,0,0.42)'; g.beginPath(); g.arc(r * lift * 1.3, r * lift * 1.8, r * 1.22, 0, 7); g.fill();
  let q = g.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.2, 0, 0, r * 1.3); q.addColorStop(0, '#c9ccd0'); q.addColorStop(0.75, '#7d8187'); q.addColorStop(1, '#4b4e53');
  g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * 1.22, 0, 7); g.fill();   // the washer face
  g.rotate(a);
  for (let i = 0; i < 6; i++) {   // the six flats' tops, each catching the light by where it faces
    const a0 = i * Math.PI / 3, a1 = a0 + Math.PI / 3, l = 0.5 + 0.5 * Math.cos(a0 + Math.PI / 6 + a + 2.2), v = Math.round(105 + 105 * l);
    g.fillStyle = `rgb(${v},${v + 2},${v + 7})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a0) * r, Math.sin(a0) * r); g.lineTo(Math.cos(a1) * r, Math.sin(a1) * r); g.fill();
  }
  g.strokeStyle = 'rgba(25,27,30,0.8)'; g.lineWidth = Math.max(1, r * 0.06); g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * Math.PI / 3) * r, Math.sin(i * Math.PI / 3) * r); g.closePath(); g.stroke();
  q = g.createRadialGradient(-r * 0.2, -r * 0.2, 0, 0, 0, r * 0.72); q.addColorStop(0, '#d9dbde'); q.addColorStop(1, '#8b8f95');
  g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * 0.74, 0, 7); g.fill();
  g.rotate(-a); g.fillStyle = '#54575c'; g.beginPath(); g.arc(0, 0, r * 0.42, 0, 7); g.fill();   // the stud's end
  g.strokeStyle = '#8f9399'; g.lineWidth = Math.max(1, r * 0.05); for (const k of [0.32, 0.2]) { g.beginPath(); g.arc(0, 0, r * k, 0, 7); g.stroke(); }
  g.restore();
}
// The torque wrench: a socket over the nut, the head, a long tube with a knurled grip. It swings as you pull, and bends a little
function mgWrench(g, b, nr, A) {
  const [x, y] = mgAt(b), R = MG.R, L = R * 1.45, T = A ? (b.run ? A.T : 0) : b.T, on = !!A;
  const rest = b.x > 0.2 ? 0.42 : b.x < -0.2 ? Math.PI - 0.95 : 0.55;   // (out to the nearer side, so the handle stays in the picture)
  let a = rest;
  if (on && !b.run) a += 0.2 * Math.sin(A.t / MG_RUN * Math.PI * 4 - 1.2); else a += T * 0.34 + (A && A.click ? 0.05 : 0) + (A && A.kick ? 0.05 * A.kick : 0);
  const bend = on && b.run ? Math.min(T, 1.3) * 0.045 : 0, up = on ? 0 : R * 0.035;
  const w = nr * 0.62, tube = (c, k) => { g.strokeStyle = c; g.lineWidth = w * k; };
  const path = (u0, u1) => { g.beginPath(); for (let i = 0; i <= 10; i++) { const u = u0 + (u1 - u0) * i / 10, v = -bend * u * u * L; g.lineTo(u * L, v); } };
  g.save(); g.globalAlpha = on ? 1 : 0.93; g.lineCap = 'round';
  // its shadow on the part
  g.save(); g.translate(x + R * 0.03 + up, y + R * 0.05 + up * 1.6); g.rotate(a); g.strokeStyle = 'rgba(0,0,0,0.33)'; g.lineWidth = w * 1.3; path(0, 1); g.stroke(); g.restore();
  g.translate(x - up * 0.6, y - up); g.rotate(a);
  g.lineCap = 'butt';
  tube('#3d4045', 1.12); path(0.05, 0.72); g.stroke(); tube('#a9adb3', 0.92); path(0.05, 0.72); g.stroke();
  g.save(); g.translate(0, -w * 0.2); tube('rgba(255,255,255,0.75)', 0.16); path(0.06, 0.71); g.stroke(); g.restore();
  g.save(); g.translate(0, w * 0.27); tube('rgba(40,43,48,0.45)', 0.3); path(0.06, 0.71); g.stroke(); g.restore();
  // the scale and the grip
  tube('#d5d8db', 1.05); path(0.6, 0.7); g.stroke(); g.fillStyle = '#26282b'; for (let i = 0; i < 9; i++) { const u = 0.605 + i * 0.011; g.fillRect(u * L, -bend * u * u * L - w * 0.48, 1.4, w * (i % 2 ? 0.35 : 0.6)); }
  g.lineCap = 'round'; tube('#17181a', 1.5); path(0.74, 0.98); g.stroke(); tube('#2c2e32', 1.2); path(0.74, 0.98); g.stroke(); g.lineCap = 'butt';
  g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 1; for (let i = 0; i < 26; i++) { const u = 0.735 + i * 0.0095, v = -bend * u * u * L; g.beginPath(); g.moveTo(u * L, v - w * 0.6); g.lineTo(u * L + w * 0.25, v + w * 0.6); g.stroke(); }
  tube('#b3292b', 1.52); path(0.715, 0.728); g.stroke();
  // the head and the socket
  const hr = nr * 1.42; let q = g.createRadialGradient(-hr * 0.35, -hr * 0.4, hr * 0.1, 0, 0, hr); q.addColorStop(0, '#f2f3f4'); q.addColorStop(0.55, '#a4a8ae'); q.addColorStop(1, '#4c5056');
  g.fillStyle = q; g.beginPath(); g.moveTo(hr * 1.9, -w * 0.5); g.quadraticCurveTo(hr * 1.1, -w * 0.6, hr * 0.7, -hr * 0.71); g.arc(0, 0, hr, -0.79, 0.79, true); g.quadraticCurveTo(hr * 1.1, w * 0.6, hr * 1.9, w * 0.5); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(20,22,25,0.6)'; g.lineWidth = 1.2; g.stroke();
  g.fillStyle = '#5b5f65'; g.beginPath(); g.arc(0, 0, hr * 0.6, 0, 7); g.fill(); g.fillStyle = '#8f949a'; g.beginPath(); g.arc(0, 0, hr * 0.5, 0, 7); g.fill();
  g.fillStyle = '#3b3e43'; g.save(); g.rotate(-0.6); g.fillRect(-hr * 0.42, -hr * 0.1, hr * 0.84, hr * 0.2); g.restore();   // the direction lever
  g.restore();
  // how hard you are pulling: a thin arc round the head, with a notch where it will click
  if (on && b.run) {
    const r = nr * 2.15, a0 = -Math.PI * 0.75, sp = Math.PI * 1.5 / MG_SNAP, k = Math.min(T, MG_SNAP);
    g.lineWidth = Math.max(4, R * 0.018); g.strokeStyle = 'rgba(10,12,14,0.72)'; g.beginPath(); g.arc(x, y, r, a0 - 0.04, a0 + MG_SNAP * sp + 0.04); g.stroke();
    g.strokeStyle = 'rgba(159,208,138,0.55)'; g.beginPath(); g.arc(x, y, r, a0 + sp, a0 + MG_GOOD * sp); g.stroke();
    g.strokeStyle = T > MG_OVER ? '#e2552f' : T > MG_GOOD ? '#e0a02a' : T >= 1 ? '#9fd08a' : '#e8e6e0'; g.beginPath(); g.arc(x, y, r, a0, a0 + k * sp); g.stroke();
    if (A.kick) { g.strokeStyle = `rgba(255,255,255,${A.kick * 0.8})`; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r * (1.12 + 0.25 * (1 - A.kick)), 0, 7); g.stroke(); }
  }
}
function mgHud(g) {
  if (mgGame().hud) return mgGame().hud(g);
  const F = (n, w = 600) => { g.font = `${w} ${n}px "Barlow Condensed", system-ui, sans-serif`; }, D = MG.D, info = D.game ? MG.g ? mgGame().info() : '' : `${D.spec} lb-ft  ·  ${MG.B.filter(b => b.st).length} of ${MG.B.length}`;
  // top left, clear of a phone's buttons: the job, and how far along
  F(21); const t1 = `${MG.W.name}  ·  ${workText(MG.min)}`, t2 = `${D.reb ? `${MG.si + 1} of ${MG.stages.length}  ·  ` : ''}${D.title}  ·  ${info}`; const w1 = g.measureText(t1).width; F(16, 500); const w = Math.max(w1, g.measureText(t2).width) + 28, x0 = 14, y0 = touchOn() && !PAD.live ? 62 : 14;
  if (D.game !== 'meter' || VH > 520) { g.textAlign = 'left'; g.fillStyle = 'rgba(12,14,16,0.78)'; g.fillRect(x0, y0, w, 58); g.fillStyle = '#e0b72a'; F(21); g.fillText(t1, x0 + 14, y0 + 8); g.fillStyle = '#d8d5ce'; F(16, 500); g.fillText(t2, x0 + 14, y0 + 33); }   // (on a phone it would cover the battery)
  g.textAlign = 'center';
  const box = (t, y, size, col) => { F(size); size = Math.min(size, size * (VW - 44) / g.measureText(t).width); F(size); const bw = g.measureText(t).width + 30; g.fillStyle = 'rgba(12,14,16,0.8)'; g.fillRect(VW / 2 - bw / 2, y, bw, size + 14); g.fillStyle = col; g.fillText(t, VW / 2, y + 7); };
  if (MG.end) {
    const E = MG.end, k = Math.min(1, E.t * 5), h = 118; g.globalAlpha = k;
    F(19, 500); const bw = Math.min(VW - 20, Math.max(360, g.measureText(E.text[1]).width + 48)), y = VH / 2 - h / 2;
    g.fillStyle = 'rgba(12,14,16,0.9)'; g.fillRect(VW / 2 - bw / 2, y, bw, h); g.fillStyle = E.g === 'clean' ? '#9fd08a' : E.g === 'ok' ? '#e0b72a' : '#e2774f'; g.fillRect(VW / 2 - bw / 2, y, bw, 3);
    F(30); g.fillText(E.text[0], VW / 2, y + 14); g.fillStyle = '#e8e6e0'; F(19, 500); g.fillText(E.text[1], VW / 2, y + 52, bw - 24);
    if (!touchOn() || PAD.live) { g.fillStyle = '#b8b4aa'; F(16, 500); g.fillText(E.g === 'clean' || MG.W.act === 'diag' ? (PAD.live ? padName(0) : 'Space') + ': finish' : `${PAD.live ? padName(0) : 'Space'}: finish      ${PAD.live ? padName(2) : 'R'}: do it over`, VW / 2, y + 86); }
    g.globalAlpha = 1; return;
  }
  if (MG.sayT > 0) { g.globalAlpha = Math.min(1, MG.sayT * 2); box(MG.say, 14 + (VW < 760 ? y0 + 56 : 0), 20, MG.sayBad ? '#f0906a' : '#e8e6e0'); g.globalAlpha = 1; }
  if (!touchOn() || PAD.live) box(`${PAD.live ? 'Left stick' : 'Mouse or arrow keys'}: ${mgGame().aim}    `.repeat(mgGame().aim ? 1 : 0) + `${mgGame().verb || 'Hold'} ${mgBtn()}: ${mgGame().work}    ${PAD.live ? padName(1) : 'Esc'}: put it down`, VH - 44, 16, '#b8b4aa');
}

// ---- The parts, drawn head on, in units of R from the middle
function mgBack(g) {   // the garage behind, out of focus: a dim wall, the floor, a work light up on the left
  let q = g.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, '#24272b'); q.addColorStop(0.72, '#1a1c1f'); q.addColorStop(0.74, '#2b2a28'); q.addColorStop(1, '#3a3834'); g.fillStyle = q; g.fillRect(0, 0, VW, VH);
  q = g.createRadialGradient(VW * 0.2, -VH * 0.1, 0, VW * 0.2, -VH * 0.1, VH * 1.3); q.addColorStop(0, 'rgba(255,236,200,0.28)'); q.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = q; g.fillRect(0, 0, VW, VH);
}
// A little grain and darker corners, so flat color reads as metal
function mgGrain(g) {
  const n = Math.round(VW * VH / 260), r = seeded(77);
  for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)'; g.fillRect(r() * VW, r() * VH, 1 + r() * 1.6, 1 + r() * 1.2); }
  const q = g.createRadialGradient(VW / 2, VH / 2, VH * 0.45, VW / 2, VH / 2, Math.hypot(VW, VH) * 0.56); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = q; g.fillRect(0, 0, VW, VH);
}
const mgDisc = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const mgEdge = (g, x, y, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
// Turned metal: light in two opposite wedges, as on a lathe-cut face
function mgLathe(g, r, dark, lite, a0 = -0.9) {
  if (!g.createConicGradient) return lite;
  const q = g.createConicGradient(a0, 0, 0); for (const [t, c] of [[0, lite], [0.13, dark], [0.36, dark], [0.5, lite], [0.63, dark], [0.86, dark], [1, lite]]) q.addColorStop(t, c); return q;
}
const mgSheen = (g, r, a, b) => { const q = g.createLinearGradient(-r, -r, r, r); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
function mgTeeth(g, r, n, h, f) { g.fillStyle = f; g.beginPath(); for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, s = Math.PI / n; g.lineTo(Math.cos(a - s * 0.55) * r, Math.sin(a - s * 0.55) * r); g.lineTo(Math.cos(a - s * 0.3) * (r + h), Math.sin(a - s * 0.3) * (r + h)); g.lineTo(Math.cos(a + s * 0.3) * (r + h), Math.sin(a + s * 0.3) * (r + h)); g.lineTo(Math.cos(a + s * 0.55) * r, Math.sin(a + s * 0.55) * r); } g.fill(); }
const MG_DRAW = {
  // The wheel on its hub under the fender, in the car's own color
  wheel(g, R, D) {
    const col = MG.W.car.paint || rosterOf(MG.W.car).paint || '#7a7d82', n = D.at.length, S = 1.28;
    g.fillStyle = col; g.fillRect(-VW, -VH, VW * 2, VH * 1.18); let q = g.createLinearGradient(0, -VH * 0.6, 0, VH * 0.2); q.addColorStop(0, 'rgba(255,255,255,0.22)'); q.addColorStop(0.45, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = q; g.fillRect(-VW, -VH, VW * 2, VH * 1.18);
    mgDisc(g, 0, -R * 0.05, R * 1.95, '#08090a'); mgEdge(g, 0, -R * 0.05, R * 1.95, R * 0.03, 'rgba(255,255,255,0.13)');
    q = g.createRadialGradient(0, 0, R * S, 0, 0, R * 1.78); q.addColorStop(0, '#0e0f10'); q.addColorStop(0.2, '#2a2b2d'); q.addColorStop(0.75, '#1f2022'); q.addColorStop(1, '#0b0c0d'); mgDisc(g, 0, 0, R * 1.78, q);   // the tire
    for (const k of [1.42, 1.46, 1.68]) mgEdge(g, 0, 0, R * k, 1.5, 'rgba(255,255,255,0.07)');
    mgDisc(g, 0, 0, R * S, mgLathe(g, R * S, '#6f7379', '#dfe2e5')); mgDisc(g, 0, 0, R * (S - 0.06), '#3a3c40'); mgDisc(g, 0, 0, R * (S - 0.1), '#0d0e10');   // the lip, the barrel behind
    mgDisc(g, 0, 0, R * 1.0, mgLathe(g, R, '#44474b', '#8d9196', 0.4)); for (let k = 0.72; k < 1; k += 0.035) mgEdge(g, 0, 0, R * k, 1, 'rgba(0,0,0,0.18)');   // the brake disc
    // the spokes, one between each pair of lugs
    const m = n < 5 ? n * 2 : n;
    for (let i = 0; i < m; i++) {
      g.save(); g.rotate(-Math.PI / 2 + (i + 0.5) * 2 * Math.PI / m);
      const w0 = R * (n < 5 ? 0.13 : 0.2), w1 = R * (n < 5 ? 0.1 : 0.15), sp = (o, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(R * 0.4, -w0 + o); g.quadraticCurveTo(R * 0.8, -w1 * 0.8 + o, R * (S - 0.045), -w1 * 1.35 + o); g.lineTo(R * (S - 0.045), w1 * 1.35 + o); g.quadraticCurveTo(R * 0.8, w1 * 0.8 + o, R * 0.4, w0 + o); g.fill(); };
      sp(R * 0.03, 'rgba(0,0,0,0.5)'); q = g.createLinearGradient(0, -w0, 0, w0); const up = Math.sin(-Math.PI / 2 + (i + 0.5) * 2 * Math.PI / m) * 0.5 + 0.5; q.addColorStop(0, up > 0.5 ? '#9da1a7' : '#e4e6e9'); q.addColorStop(0.5, '#c2c5ca'); q.addColorStop(1, up > 0.5 ? '#dcdfe2' : '#83878d'); sp(0, q);
      g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(R * 0.55, 0); g.lineTo(R * 1.15, 0); g.stroke(); g.restore();
    }
    q = g.createRadialGradient(-R * 0.25, -R * 0.3, R * 0.05, 0, 0, R * 0.68); q.addColorStop(0, '#e9ebed'); q.addColorStop(0.7, '#b4b8bd'); q.addColorStop(1, '#8a8e94'); mgDisc(g, 0, 0, R * 0.62, q); mgEdge(g, 0, 0, R * 0.62, 1.5, 'rgba(255,255,255,0.3)');
    for (const [x, y] of D.at) { mgDisc(g, x * R, y * R, R * 0.128, 'rgba(20,22,25,0.55)'); mgDisc(g, x * R + 1, y * R + 2, R * 0.118, '#75797f'); }   // the lug wells
    mgDisc(g, 0, 0, R * 0.17, '#2a2c2f'); mgDisc(g, 0, 0, R * 0.15, mgSheen(g, R * 0.15, '#5e6166', '#26282b')); mgEdge(g, 0, 0, R * 0.1, 1.5, 'rgba(255,255,255,0.18)');
  },
  // A cylinder head on its block, from above: valve springs down the middle, a plug well for each cylinder
  head(g, R, D) {
    const c = D.cols, p = c > 4 ? 0.52 : 0.6, W = (c - 1) * p / 2 + 0.28, rr = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x * R, y * R, w * R, h * R, r * R); g.fill(); };
    rr(-W - 0.16, -0.86, W * 2 + 0.32, 1.76, 0.06, '#2c2e30'); rr(-W - 0.12, -0.82, W * 2 + 0.24, 1.66, 0.05, mgSheen(g, R, '#55585c', '#34363a'));   // the block
    rr(-W + 0.02, -0.56, W * 2, 1.2, 0.09, 'rgba(0,0,0,0.5)'); rr(-W, -0.6, W * 2, 1.2, 0.09, mgSheen(g, R, '#cfd2d5', '#8d9196')); rr(-W + 0.06, -0.54, W * 2 - 0.12, 1.08, 0.06, mgSheen(g, R, '#a9adb1', '#7f8388'));
    rr(-W + 0.06, -0.2, W * 2 - 0.12, 0.4, 0.05, '#5d6165');
    for (let i = 0; i < c - 1; i++) {
      const x = (i - (c - 2) / 2) * p * R;
      for (const s of [-1, 1]) {   // intake and exhaust: the spring's coils, the retainer, the valve's tip
        const vx = x + s * R * p * 0.24, r = R * 0.1; mgDisc(g, vx + 3, 5, r * 1.1, 'rgba(0,0,0,0.5)');
        for (let k = 0; k < 4; k++) mgEdge(g, vx, 0, r * (1 - k * 0.12), r * 0.075, k % 2 ? '#6d5a35' : '#d2b15f');
        mgDisc(g, vx, 0, r * 0.56, '#b9bdc2'); mgEdge(g, vx, 0, r * 0.4, 1.5, '#5a5d62'); mgDisc(g, vx - 1, -1, r * 0.2, '#eceef0');
      }
      mgDisc(g, x, R * 0.36, R * 0.085, '#6a6e73'); mgDisc(g, x, R * 0.36, R * 0.065, '#141517'); mgDisc(g, x, R * 0.36, R * 0.03, '#e8e4d8'); mgDisc(g, x, R * 0.36, R * 0.013, '#8b8f94');   // the plug in its well
      mgDisc(g, x, -R * 0.36, R * 0.045, '#3b3e42'); mgDisc(g, x + 1, -R * 0.355, R * 0.03, '#1b1c1e');   // an oil return
    }
    for (const [x, y] of D.at) { mgDisc(g, x * R + 2, y * R + 4, R * 0.125, 'rgba(0,0,0,0.3)'); mgDisc(g, x * R, y * R, R * 0.12, mgLathe(g, R, '#a6aaaf', '#dfe1e4')); }
  },
  // The flywheel on the end of the crank: ring gear, the turned face the clutch bites on
  flywheel(g, R, D) {
    mgDisc(g, 0, 0, R * 1.55, '#191a1c'); mgEdge(g, 0, 0, R * 1.55, R * 0.05, '#3f4246'); for (const p of mgRing(9, 1.45, 0.2)) { mgDisc(g, p[0] * R, p[1] * R, R * 0.06, '#5a5e63'); mgDisc(g, p[0] * R, p[1] * R, R * 0.03, '#101113'); }   // the bellhousing's flange
    mgTeeth(g, R * 1.12, 96, R * 0.05, '#8f9398'); mgDisc(g, 0, 0, R * 1.125, '#585c61'); mgDisc(g, 0, 0, R * 1.07, mgSheen(g, R, '#8c9095', '#54575c'));
    mgDisc(g, 0, 0, R * 1.0, mgLathe(g, R, '#7b7f85', '#e3e5e8')); for (let k = 0.62; k < 1; k += 0.013) mgEdge(g, 0, 0, R * k, 0.8, 'rgba(0,0,0,0.13)');
    for (const p of mgRing(6, 1.035, 0.5)) { mgDisc(g, p[0] * R, p[1] * R, R * 0.028, '#202124'); }
    mgDisc(g, 0, 0, R * 0.6, '#3d4044'); mgDisc(g, 0, 0, R * 0.57, mgSheen(g, R * 0.6, '#7d8186', '#4a4d52')); mgDisc(g, 0, 0, R * 0.475, mgLathe(g, R, '#90949a', '#c8cbcf', 0.3));
    mgDisc(g, 0, 0, R * 0.17, '#4c4f54'); mgDisc(g, 0, 0, R * 0.14, '#b08d4a'); mgDisc(g, 0, 0, R * 0.095, '#0f1012');   // the pilot bearing
  },
  // The turbine (or blower) flange on the manifold: rough cast iron, the pipe coming out at you
  flange(g, R, D) {
    const rr = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x * R, y * R, w * R, h * R, r * R); g.fill(); };
    for (let i = 0; i < 4; i++) { const x = -1.35 + i * 0.9; rr(x - 0.2, -1.3, 0.4, 1.6, 0.15, mgSheen(g, R, '#6d5546', '#33271f')); g.fillStyle = 'rgba(255,220,180,0.10)'; g.fillRect((x - 0.12) * R, -1.3 * R, 0.07 * R, 1.5 * R); }   // the manifold's runners
    rr(-1.75, -0.22, 3.5, 0.5, 0.2, mgSheen(g, R, '#735a49', '#3a2c23'));
    let q = g.createRadialGradient(R * 0.7, R * 0.3, R * 0.1, R * 0.9, R * 0.5, R * 1.1); q.addColorStop(0, '#d8dbde'); q.addColorStop(0.6, '#8e9298'); q.addColorStop(1, '#44474c'); mgDisc(g, R * 1.05, R * 0.55, R * 0.8, q); mgDisc(g, R * 1.05, R * 0.55, R * 0.4, '#1b1c1f'); mgEdge(g, R * 1.05, R * 0.55, R * 0.42, R * 0.03, '#c6c9cd');   // the compressor beside it
    for (let i = 0; i < 11; i++) { g.save(); g.translate(R * 1.05, R * 0.55); g.rotate(i * Math.PI * 2 / 11); g.strokeStyle = '#a4a8ad'; g.lineWidth = R * 0.022; g.beginPath(); g.moveTo(R * 0.07, 0); g.quadraticCurveTo(R * 0.24, R * 0.03, R * 0.36, R * 0.14); g.stroke(); g.restore(); } mgDisc(g, R * 1.05, R * 0.55, R * 0.08, '#dcdee0');
    rr(-0.665, -0.625, 1.37, 1.37, 0.17, 'rgba(0,0,0,0.5)'); rr(-0.68, -0.68, 1.36, 1.36, 0.17, '#33271f'); rr(-0.67, -0.67, 1.34, 1.34, 0.16, mgSheen(g, R, '#8b7060', '#4a382d'));
    const r = seeded(5); for (let i = 0; i < 700; i++) { const x = (r() * 1.3 - 0.65) * R, y = (r() * 1.3 - 0.65) * R; g.fillStyle = r() < 0.5 ? 'rgba(176,98,52,0.16)' : 'rgba(20,12,8,0.18)'; g.fillRect(x, y, 1 + r() * R * 0.012, 1 + r() * R * 0.012); }
    q = g.createRadialGradient(-R * 0.12, -R * 0.14, R * 0.05, 0, 0, R * 0.42); q.addColorStop(0, '#a98b78'); q.addColorStop(0.6, '#705646'); q.addColorStop(1, '#2d211a'); mgDisc(g, R * 0.02, R * 0.03, R * 0.42, 'rgba(0,0,0,0.4)'); mgDisc(g, 0, 0, R * 0.4, q); mgDisc(g, 0, 0, R * 0.28, '#1a1310'); mgDisc(g, R * 0.02, R * 0.03, R * 0.24, '#0a0807');
    for (const [x, y] of D.at) mgDisc(g, x * R, y * R, R * 0.125, '#7d6352');
  },
  // The bumper's bracket on the end of the frame rail
  bracket(g, R) {
    const col = MG.W.car.paint || rosterOf(MG.W.car).paint || '#7a7d82', rr = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x * R, y * R, w * R, h * R, r * R); g.fill(); };
    g.fillStyle = col; g.fillRect(-VW, -VH, VW * 2, VH - R * 0.95); let q = g.createLinearGradient(0, -R * 1.6, 0, -R * 0.95); q.addColorStop(0, 'rgba(255,255,255,0.12)'); q.addColorStop(1, 'rgba(0,0,0,0.6)'); g.fillStyle = q; g.fillRect(-VW, -VH, VW * 2, VH - R * 0.95);
    q = g.createLinearGradient(0, -R * 0.62, 0, R * 0.62); q.addColorStop(0, '#6a6e73'); q.addColorStop(0.12, '#94989e'); q.addColorStop(0.5, '#5b5f64'); q.addColorStop(1, '#26282b'); g.fillStyle = q; g.fillRect(-VW, -R * 0.62, VW * 2, R * 1.24);   // the beam
    for (let x = -5; x < 6; x++) if (Math.abs(x) > 1) { g.fillStyle = '#121315'; g.beginPath(); g.roundRect((x * 0.62 - 0.16) * R, -R * 0.13, R * 0.32, R * 0.26, R * 0.13); g.fill(); }
    rr(-0.77, -0.6, 1.6, 1.26, 0.09, 'rgba(0,0,0,0.5)'); rr(-0.8, -0.64, 1.6, 1.28, 0.09, '#202225'); rr(-0.785, -0.625, 1.57, 1.25, 0.08, mgSheen(g, R, '#54585d', '#2b2d31'));
    rr(-0.2, -0.3, 0.4, 0.6, 0.06, '#0d0e0f'); g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(-0.2 * R, -0.3 * R, 0.4 * R, 0.6 * R, 0.06 * R); g.stroke();
    for (const x of [-0.5, 0.5]) for (const y of [-0.36, 0.36]) { g.fillStyle = '#17181a'; g.beginPath(); g.roundRect((x - 0.17) * R, (y - 0.1) * R, 0.34 * R, 0.2 * R, 0.1 * R); g.fill(); mgDisc(g, x * R, y * R, R * 0.13, '#9a9ea3'); }
  },
  // A motorcycle's (or trike's) rear sprocket with its chain
  sprocket(g, R) {
    mgDisc(g, 0, 0, R * 1.75, '#121315'); mgEdge(g, 0, 0, R * 1.6, R * 0.16, '#6e7277');
    for (let i = 0; i < 18; i++) { g.save(); g.rotate(i * Math.PI / 9 + 0.1); g.strokeStyle = '#a5a9ae'; g.lineWidth = R * 0.014; g.beginPath(); g.moveTo(R * 0.3, (i % 2 ? 1 : -1) * R * 0.12); g.lineTo(R * 1.55, 0); g.stroke(); g.restore(); }
    mgTeeth(g, R * 0.92, 40, R * 0.07, '#b9bdc2'); mgDisc(g, 0, 0, R * 0.925, mgLathe(g, R, '#85898e', '#dcdee1'));
    g.save(); for (let i = 0; i < 40; i++) { const a = (i + 0.5) * Math.PI / 20; if (Math.cos(a) > 0.35) continue; const r = R * 0.965; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a + Math.PI / 2); g.fillStyle = i % 2 ? '#3a3c40' : '#575a5f'; g.beginPath(); g.roundRect(-R * 0.088, -R * 0.045, R * 0.176, R * 0.09, R * 0.045); g.fill(); mgDisc(g, -R * 0.05, 0, R * 0.02, '#8d9196'); mgDisc(g, R * 0.05, 0, R * 0.02, '#8d9196'); g.restore(); } g.restore();
    for (const p of mgRing(5, 0.67, -Math.PI / 2 + Math.PI / 5)) mgDisc(g, p[0] * R, p[1] * R, R * 0.15, '#17181a');
    mgDisc(g, 0, 0, R * 0.24, '#33363a'); mgDisc(g, 0, 0, R * 0.2, mgSheen(g, R * 0.2, '#b2b6bb', '#5a5d62')); mgDisc(g, 0, 0, R * 0.08, '#1d1f21');
  },
  // An electric motor's end cover: cast aluminum with cooling ribs
  plate(g, R) {
    mgDisc(g, 0, 0, R * 1.3, '#1c1d20'); mgTeeth(g, R * 0.95, 36, R * 0.12, '#5d6166'); mgDisc(g, 0, 0, R * 0.96, mgSheen(g, R, '#a5a9ae', '#6a6e73')); mgDisc(g, 0, 0, R * 0.8, mgSheen(g, R, '#c6c9cd', '#8a8e93'));
    for (let i = 0; i < 16; i++) { g.save(); g.rotate((i + 0.5) * Math.PI / 8); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(R * 0.24, R * 0.012, R * 0.22, R * 0.02); g.fillStyle = '#dcdee1'; g.fillRect(R * 0.24, -R * 0.014, R * 0.22, R * 0.028); g.restore(); }
    mgDisc(g, 0, 0, R * 0.2, '#54575c'); mgDisc(g, 0, 0, R * 0.16, mgLathe(g, R, '#8c9095', '#e5e7e9')); mgDisc(g, 0, 0, R * 0.07, '#232528');
  }
};
