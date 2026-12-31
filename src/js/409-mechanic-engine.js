/* ---------- Mechanic games: rebuilding an engine ---------- */
// The user: "make engine rebuild minigame have more stages", and of the choices: "About 6 stages". Five games, made as those in
// 409-mechanic-body.js are (its head says how), with the head bolts (409-mechanic.js) and the oil jug (409-mechanic-quick.js)
// in between:
//   strip     buzz the bolts out, then pull each part off and let go over the bench
//   hone      a drill with stones on it, stroked up and down the bore till the crosshatch is even
//   pistons   squeeze the rings, then keep the piston level and knock it down a bit at a time
//   cams      turn each sprocket to its mark, then hang the belt (or the chain, or the gear between them) on
//   fire      the first start, in the car's own voice. How it runs is how the rest went
// meStages (asked by mgFor, 409-mechanic) picks them by the engine: meInfo works out what kind it is from the car's data.
// Each stage carries reb: the job is graded by its stages, not by every bolt in it (mgGrade), and only what went wrong is redone.
const ME_PUSH = ('vette1 vette2 vette3 vette4 vette5 vette6 vette7 vette8 fox87 camaro86 gn87 viper96 caprice66 caprice85 caprice94 grandam73 grandam79 explorer91 ranger94 lesabre98 f15077 galaxie63 c1072 c1085 duramax06 s1098 silverado24 ss454 ' +
  'corolla68 corolla72 corolla77 corolla81 dakotart98 lilred78 powerwagon50 ram ram91 ramsrt10 trx21 f10056 f25096 f35097 g8 g8gxp g6 gto04 gto64 gto67 gto69 gto73 gto74 cherokee93 jeepcj7 lc25 lc40 lc55 lc60 camaro69 chevelle70 k5blazer72 challenger70 charger69 hellcat15 ' +
  'bronco72 syclone91 typhoon92 defender90 olds442 cuda70 transam77 mustang67 mustang78 ls1 fe427 la1 beetle67 brat85 fiat500 sportster bonnie69 ct200 cub50 semi379 billtruck').split(' ');
const ME_GEARS = 'ram ram91 semi379 billtruck duramax06 f25096 f35097 beetle67 brat85 sportster bonnie69 lc25 lc40 lc55 lc60 cub50 ct200'.split(' ');
const ME_BELT = ('celica ae86 civic88 miata90 gti84 cabrio90 cabrio01 greta mr291 supra3 z3290 r32 r34 supra4 nsx91 rabbit83 rabbitpu tdi crv97 beetle99 odyssey10 alltrac91 justy90 wrx99 wrc99 svx92 forester11 metro90 runner06 runner92 runner99 tacoma98 t100 tundra03 lc100 ' +
  'jzx100 corolla85 corolla90 corolla95 integra97 evo6 quattro83 f355 f40 testarossa85 duc916 integrale92 p944t volvo242t grandam87').split(' ');
const ME_ONECAM = 'civic88 s13 gti84 cabrio90 cabrio01 greta rabbit83 rabbitpu tdi pickup pickup4x4 runner86 hilux69 hilux75 hilux81 hilux86 corolla85 metro90 justy90 insight00 quattro83 p944t volvo242t grandam87 cb750 crf450 ktm450'.split(' ');
// The engine in the car, as these games need it: form inline, v, flat, rotary or ev; n cylinders (or rotors), a one side's lean,
// push (one cam, down in the block), cams how many sprockets to set, last what ties them to the crank
function meInfo(car) {
  const r = rosterOf(car), key = (car.parts || {}).engine || r.body, C = CARS[r.body], E = ENGINES[key] || C, sh = C.shape || C.sideShape || {}, name = E.name || '';
  const bike = !!(sh.bike || sh.trike || sh.anim), year = (CARS[key] || C).year || 2000, v = name.match(/\bV(6|8|10|12)\b/), I = {key, E, bike, year, name, ev: !!E.electric};
  if (I.ev) return Object.assign(I, {form: 'ev', n: 1});
  I.rotary = /rotary/i.test(name); I.two = /two-stroke/i.test(name); I.n = I.rotary ? 2 : v ? +v[1] : E.cyl || 4;
  I.form = I.rotary ? 'rotary' : /flat (four|six|twelve)|boxer/i.test(name) ? 'flat' : v || /V-twin/i.test(name) || I.n >= 8 ? 'v' : 'inline';
  I.a = I.form === 'flat' ? 90 : I.form === 'v' ? (I.n === 2 ? (/45|Harley|Shadow/.test(name) ? 24 : 45) : I.n === 6 || I.n === 12 ? 32 : 45) : 0;
  I.carb = E.fuel === 'carb'; I.diesel = !!E.diesel; I.air = !!E.aircooled || I.n < 3 && I.form !== 'rotary' && !/ninja|mt07|duc916|crf450|ktm450|kx250|rmz450|cr500|cr250|yz250/.test(key) || key === 'cb750';
  I.push = ME_PUSH.includes(key) || /pushrod|OHV/i.test(name) || I.form === 'v' && I.n > 6 && year < 1985 && !/1[02]/.test(I.n);
  const single = I.push || I.n === 1 && !/rmz450|kx250|klr650|drz400/.test(key) || ME_ONECAM.includes(key) || I.form === 'inline' && year < 1985 && key !== 'gtv1750';
  I.cams = I.rotary || I.two ? 0 : I.form === 'inline' ? (single ? 1 : 2) : I.push ? 1 : 2;
  I.last = !I.cams ? 'cover' : ME_GEARS.includes(key) ? 'gear' : ME_BELT.includes(key) ? 'belt' : 'chain';
  I.kick = I.bike && !!(ESL_PRESETS[eslPresetFor(key, Object.assign({body: r.body}, E))] || {}).stType && ESL_PRESETS[eslPresetFor(key, Object.assign({body: r.body}, E))].stType === 'kick';
  I.pull = I.kick && !!sh.trike;   // (a trike's motor has a cord)
  return I;
}
// The stages of a rebuild. head: the head bolts as mgFor makes them. Once you have done one clean: no teardown, less of each, no oil jug
function meStages(W, head) {
  const I = meInfo(W.car), short = mgShort('strip'), L = [], S = (game, title, more) => L.push(Object.assign({game, title, I}, more)), oil = () => { if (!short) S('pour', 'Fresh oil', {look: 'oil'}); };
  if (I.ev) {
    if (!short) S('strip', 'Take the motor apart');
    S('link', 'Phase cables', {look: 'wire', leads: [['#d23a30', 'U'], ['#e0b72a', 'V'], ['#4a7fc0', 'W']].map(([c, s]) => ({c, n: s + ' cable', s, t: s}))});
    L.push(...head()); if (!short) S('pour', 'Fresh coolant', {look: 'coolant'}); S('fire', 'First spin');
  } else {
    if (!short) S('strip', 'Take it apart');
    if (!I.rotary) S('hone', I.n > 1 ? 'Hone the cylinders' : 'Hone the cylinder', {n: short || I.n < 2 ? 1 : 2});
    S('pistons', I.rotary ? 'Fit the rotors' : I.n > 1 ? 'Fit the pistons' : 'Fit the piston', {n: Math.min(I.n, short ? 2 : 3)});
    L.push(...(I.rotary ? [{draw: 'rotorEnd', title: 'Through bolts', spec: 30, at: mgRing(8, 0.68)}] : head()));
    S('cams', I.cams > 1 ? 'Time the cams' : I.cams ? 'Time the cam' : 'Time the spark'); oil(); S('fire', 'First start');
  }
  for (const D of L) D.reb = 1;
  return L;
}
const meMean = q => q && q.length ? q.reduce((s, x) => s + x, 0) / q.length : 1;
// How a rebuild went: by its stages, so twenty good bolts do not hide a cam that is a tooth off. Two bad stages are rough work
function meGrade() {
  const M = MG.qs.map(meMean), a = meMean(M), bad = M.filter(m => m < 0.6).length;
  return bad > 1 || a < 0.68 ? 'rough' : a >= 0.9 && !MG.qs.flat().some(x => x < 0.5) ? 'clean' : 'ok';
}
function meWorst() { let b = 0; MG.qs.forEach((q, i) => { if (meMean(q) < meMean(MG.qs[b])) b = i; }); return MG.stages[b]; }
const ME_WHY = {strip: 'Parts got dropped on the way out', hone: 'The cylinders are scored', pistons: 'There are broken rings in it', cams: 'The cam timing is off', pour: 'The oil is not at the line', link: 'The cables got crossed', fire: 'The starter took a beating', bolts: 'The head bolts are uneven'};

// ---- Sounds of its own: an impact gun, stones in a bore, an electric motor
const ME_LOOPS = {
  zip: (d, sr) => { let lp = 0, e = 0; const T = Math.floor(sr / 34); for (let i = 0; i < d.length; i++) { if (i % T === 0) e = 0.8 + Math.random() * 0.4; e *= 0.9975; lp += ((Math.random() * 2 - 1) - lp) * 0.4; const t = i / sr; d[i] = e * (lp * 0.8 + 0.4 * Math.sin(6.2832 * 910 * t) + 0.3 * Math.sin(6.2832 * 1730 * t)) + 0.1 * lp; } },
  hone: (d, sr) => { let a = 0, b = 0, c = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; a += ((Math.random() * 2 - 1) - a) * 0.42; b += (a - b) * 0.12; c = 0.62 + 0.38 * Math.sin(6.2832 * 10 * t) ** 2; d[i] = (a - b) * c + 0.05 * Math.sin(6.2832 * 340 * t) * c; } },
  whir: (d, sr) => { let a = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; a += ((Math.random() * 2 - 1) - a) * 0.1; d[i] = 0.5 * Math.sin(6.2832 * 620 * t) + 0.25 * Math.sin(6.2832 * 930 * t + 0.6) + 0.2 * Math.sin(6.2832 * 155 * t) + a * 0.35; } }
};
function meRate(id, k) { const L = MG.loops && MG.loops[id]; if (L) L.s.playbackRate.setTargetAtTime(k, AU.c.currentTime, 0.04); }

// ---- The engine as the teardown and the first start show it. A part sits on a line out from the crank: a the line's angle in
// degrees (0 up), x along the part, d how far out its foot is, w by h its size. Layers come off in order
const ME_C = [0, 0.3];   // (the crank, in U from the middle)
function meParts(I) {
  const P = (n, style, a, x, d, w, h, bolts) => ({n, style, a: a * Math.PI / 180, x, d, w, h, bolts}), V = I.form === 'v' || I.form === 'flat';
  if (I.ev) return [[P('inverter', 'box', 0, 0.16, 0.44, 1.1, 0.26, 3)], [P('end cover', 'end', -90, 0, 0.66, 0.94, 0.16, 3)], [P('rotor', 'rotor', -90, 0, -0.3, 0.46, 1.06, 0)]];
  if (I.rotary) return [[P('intake', 'intake', 0, 0.12, 0.46, 0.9, 0.28, 3)], [P('front cover', 'end', -90, 0, 0.66, 0.9, 0.14, 3)], [P('rotor housing', 'house', -90, 0, 0.36, 0.96, 0.3, 2)]];
  if (V) {
    const s = I.n < 3 ? 0.8 : 1, two = f => [-I.a, I.a].map(f), flat = I.form === 'flat';
    return [[P(I.carb ? 'carburetor' : 'intake', I.carb ? 'carb' : 'intake', 0, 0, flat ? 0.3 : I.n < 3 ? 0.62 : 0.58, I.n < 3 ? 0.42 : 0.66, 0.32, 2)],
      two(a => P(I.push ? 'valve cover' : 'cam cover', 'cover', a, 0, 0.86, 0.5 * s, I.push ? 0.16 : 0.21, 2)), two(a => P('head', 'head', a, 0, 0.6, 0.54 * s, 0.26, 2))];
  }
  const w = clamp(0.5 + I.n * 0.28, 0.6, 2.1), up = I.two ? 0 : 0.2;
  const L = [[P(I.carb ? 'carburetor' : I.diesel ? 'injectors' : 'intake', I.carb ? 'carb' : I.diesel ? 'rail' : 'intake', 0, I.n < 3 ? 0.44 : 0, 0.55, I.n < 3 ? 0.4 : w * 0.7, 0.34, 2)]];
  if (up) L.push([P(I.push ? 'valve cover' : 'cam cover', 'cover', 0, 0, 0.82, w * 0.97, up, I.n > 2 ? 4 : 2)]);
  L.push([P('head', 'head', 0, 0, 0.56, w, 0.27, I.n > 2 ? 4 : 2)]);
  if (I.n < 3) L.push([P('cylinder', 'barrel', 0, 0, 0.16, w * 0.9, 0.42, 0)]);
  return L;
}
// One part in its own frame: its foot on y 0, reaching up to -h
function mePart(g, K, p, I) {
  const {rr, disc, ring, lin} = K, {w, h, style} = p, x0 = -w / 2, alu = lin(-w / 2, -h, w / 2, 0, '#d3d6d9', '#83878d'), iron = lin(-w / 2, -h, w / 2, 0, '#8a8e93', '#4b4e53');
  const col = I.push && !I.bike ? ['#c4551f', '#2d5c9e', '#a32a24', '#2e6f58'][I.key.length % 4] : I.bike ? '#aeb2b7' : ['#33363b', '#9b2f28', '#8d9298'][I.key.length % 3], n = Math.max(1, Math.round(I.form === 'inline' ? I.n : 1));
  if (!/carb|intake|rail/.test(style)) rr(x0 + 0.015, -h + 0.025, w, h, 0.03, 'rgba(0,0,0,0.4)');
  if (style === 'cover') {
    rr(x0, -h, w, h, Math.min(0.09, h * 0.45), lin(0, -h, 0, 0, '#ffffff', col)); rr(x0, -h + 0.012, w, h - 0.012, Math.min(0.09, h * 0.45), col); rr(x0 + 0.04, -h + 0.03, w - 0.08, 0.03, 0.015, 'rgba(255,255,255,0.35)'); rr(x0 - 0.02, -0.045, w + 0.04, 0.045, 0.01, 'rgba(0,0,0,0.35)'); rr(x0 - 0.02, -0.04, w + 0.04, 0.03, 0.01, col);
    for (let i = 0; i < 3; i++) rr(x0 + w * 0.16, -h * 0.62 + i * h * 0.15, w * 0.68, h * 0.05, 0.005, 'rgba(0,0,0,0.22)'); rr(x0 + w * 0.12, -h - 0.045, 0.12, 0.055, 0.015, '#17181a');
  } else if (style === 'head') {
    rr(x0, -h, w, h, 0.03, I.push && !I.bike ? iron : alu); rr(x0, -0.03, w, 0.03, 0, '#3a2f28');
    if (I.air) for (let i = 0; i < 4; i++) rr(x0 - 0.05, -h + 0.02 + i * h * 0.24, w + 0.1, 0.026, 0.01, i % 2 ? '#9a9ea4' : '#c1c4c8');
    else for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w / n; disc(x, -h * 0.5, Math.min(0.075, w / n * 0.26), '#1a1412'); ring(x, -h * 0.5, Math.min(0.085, w / n * 0.3), 0.014, 'rgba(255,255,255,0.35)'); rr(x + w / n * 0.33, -h * 0.72, 0.03, 0.08, 0.01, '#efeadb'); }
  } else if (style === 'barrel') { rr(x0 + 0.04, -h, w - 0.08, h, 0.02, '#5d6166'); if (I.air) for (let i = 0; i < 8; i++) rr(x0 - 0.04, -h + 0.015 + i * h / 8, w + 0.08, h / 17, 0.008, i % 2 ? '#8d9197' : '#b9bdc1'); else rr(x0, -h, w, h, 0.03, alu); rr(x0 + 0.02, -h, w - 0.04, 0.02, 0, '#d9dbde'); }
  else if (style === 'carb') { rr(-w * 0.32, -h * 0.55, w * 0.64, h * 0.55, 0.03, '#9a8f74'); rr(-w * 0.2, -h * 0.4, 0.05, 0.05, 0.01, '#c9b36a'); rr(x0, -h, w, h * 0.42, 0.06, lin(0, -h, 0, -h * 0.58, '#eceef0', '#7d8187')); rr(x0 + 0.02, -h * 0.86, w - 0.04, h * 0.18, 0.01, '#2a2c2f'); disc(0, -h, 0.028, '#c9ccd0'); }
  else if (style === 'rail') { rr(x0, -h * 0.9, w, 0.06, 0.03, lin(0, -h * 0.9, 0, -h * 0.75, '#e4e6e8', '#6d7177')); for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w / n; rr(x - 0.012, -h * 0.8, 0.024, h * 0.6, 0.01, '#c9ccd0'); rr(x - 0.035, -h * 0.3, 0.07, h * 0.3, 0.01, '#3b3e43'); } }
  else if (style === 'intake') { const m = I.form === 'inline' ? n : 3; for (let i = 0; i < m; i++) { const x = x0 + (i + 0.5) * w / m; rr(x - w / m * 0.27, -h * 0.72, w / m * 0.54, h * 0.72, 0.03, lin(x - 0.08, 0, x + 0.08, 0, '#c1c5c9', '#74787e')); } rr(x0, -h, w, h * 0.46, 0.07, lin(0, -h, 0, -h * 0.5, '#dfe2e4', '#7b7f85')); rr(x0 + w * 0.07, -h * 0.94, w * 0.86, 0.02, 0.01, 'rgba(255,255,255,0.6)'); rr(x0 - 0.05, -h * 0.88, 0.07, h * 0.24, 0.02, '#33363a'); }
  else if (style === 'box') { rr(x0, -h, w, h, 0.05, lin(0, -h, 0, 0, '#c3c7cb', '#6d7177')); for (let i = 0; i < 9; i++) rr(x0 + 0.08 + i * (w - 0.16) / 9, -h + 0.03, 0.03, h - 0.1, 0.01, 'rgba(0,0,0,0.16)'); rr(x0 + w * 0.3, -h * 0.55, w * 0.4, h * 0.3, 0.02, '#e0a02a'); }
  else if (style === 'end') { rr(x0, -h, w, h, 0.05, alu); rr(-0.16, -h - 0.06, 0.32, 0.08, 0.02, '#6d7177'); for (let i = -3; i < 4; i++) if (i) rr(i * w * 0.125 - 0.01, -h + 0.02, 0.02, h - 0.04, 0.005, 'rgba(0,0,0,0.2)'); }
  else if (style === 'house') { rr(x0, -h, w, h, 0.04, iron); rr(x0, -h * 0.62, w, h * 0.24, 0, alu); for (const x of [-0.36, 0.36]) disc(x * w, -h * 0.5, 0.035, '#1a1412'); }
  else { rr(-0.045, -h - 0.16, 0.09, h + 0.2, 0.02, lin(-0.045, 0, 0.045, 0, '#e4e6e8', '#74787e')); rr(x0, -h, w, h * 0.86, 0.03, '#8a5a34'); for (let i = 0; i < 12; i++) rr(x0, -h + i * h * 0.072, w, 0.016, 0, 'rgba(255,220,180,0.3)'); rr(x0, -h, w, 0.05, 0.01, '#b9bdc1'); rr(x0, -h * 0.19, w, 0.05, 0.01, '#b9bdc1'); }
}
const mePlace = (p, x, y) => [ME_C[0] + Math.cos(p.a) * (p.x + x) - Math.sin(p.a) * (-p.d + y), ME_C[1] + Math.sin(p.a) * (p.x + x) + Math.cos(p.a) * (-p.d + y)];
function meAt(g, K, p, I, ox = 0, oy = 0) { const [x, y] = mePlace(p, 0, 0), U = MG.U; g.save(); g.translate((x + ox) * U, (y + oy) * U); g.rotate(p.a); mePart(g, K, p, I); g.restore(); }
// The block they come off
function meBlock(g, K, I) {
  const {rr, disc, ring, lin, poly} = K, [cx, cy] = ME_C, U = MG.U, iron = lin(-0.6, -0.4, 0.6, 0.8, '#7b7f84', '#3a3d41');
  if (I.ev) { rr(-0.66, cy - 0.46, 1.5, 0.92, 0.1, lin(0, cy - 0.46, 0, cy + 0.46, '#c3c7cb', '#5d6166')); for (let i = 0; i < 11; i++) rr(-0.54 + i * 0.125, cy - 0.44, 0.03, 0.88, 0.01, 'rgba(0,0,0,0.18)'); rr(-0.68, cy - 0.4, 0.07, 0.8, 0.02, '#26282b'); return; }
  if (I.rotary) { rr(-0.36, cy - 0.48, 1.2, 0.96, 0.05, iron); rr(-0.1, cy - 0.48, 0.3, 0.96, 0, lin(0, -0.2, 0, 0.8, '#c3c7cb', '#7b7f85')); rr(0.5, cy - 0.48, 0.16, 0.96, 0, 'rgba(0,0,0,0.25)'); rr(-0.44, cy - 0.06, 0.12, 0.12, 0.02, '#d3d6d9'); return; }
  if (I.form === 'inline') {
    const w = clamp(0.5 + I.n * 0.28, 0.6, 2.1); if (I.n < 3) { rr(-0.55, cy - 0.17, 1.1, 0.62, 0.2, lin(-0.5, cy - 0.17, 0.5, cy + 0.4, '#b9bdc2', '#5d6166')); disc(-0.2, cy + 0.14, 0.2, '#8d9197'); ring(-0.2, cy + 0.14, 0.2, 0.015, 'rgba(0,0,0,0.35)'); disc(0.3, cy + 0.12, 0.12, '#74787e'); for (let i = 0; i < I.n; i++) { const x = (i - (I.n - 1) / 2) * 0.32; rr(x - 0.02, cy - 0.32, 0.04, 0.18, 0.01, '#b9bdc1'); rr(x - 0.11, cy - 0.44, 0.22, 0.17, 0.02, lin(x - 0.11, 0, x + 0.11, 0, '#dcdee1', '#83878d')); } return; }
    rr(-w / 2, cy - 0.56, w, 0.74, 0.03, iron); rr(-w / 2 + 0.05, cy + 0.17, w - 0.1, 0.32, 0.05, '#26282b'); rr(-w / 2, cy + 0.14, w, 0.05, 0.01, '#54575c'); for (let i = 0; i < I.n; i++) { const x = -w / 2 + (i + 0.5) * w / I.n; rr(x - w / I.n * 0.3, cy - 0.44, w / I.n * 0.6, 0.42, 0.05, 'rgba(0,0,0,0.18)'); disc(x, cy - 0.02, 0.035, '#9a8a5a'); rr(x - w / I.n * 0.36, cy - 0.575, w / I.n * 0.72, 0.03, 0.005, '#c9ccd0'); }
    disc(-w / 2 - 0.05, cy + 0.02, 0.05, '#17181a'); rr(-w / 2 - 0.1, cy - 0.16, 0.07, 0.36, 0.02, '#17181a'); return;
  }
  for (const s of [-1, 1]) { g.save(); g.translate(cx * U, cy * U); g.rotate(s * I.a * Math.PI / 180); const w = I.n < 3 ? 0.4 : 0.52; rr(-w / 2, -0.6, w, 0.6, 0.02, iron); if (I.air) for (let i = 0; i < 5; i++) rr(-w / 2 - 0.05, -0.58 + i * 0.075, w + 0.1, 0.035, 0.01, '#a3a7ac'); rr(-w / 2, -0.605, w, 0.03, 0, '#c9ccd0'); rr(-w * 0.3, -0.61, w * 0.6, 0.03, 0.005, '#4b4e53'); g.restore(); }
  poly([[-0.36, cy - 0.16], [0.36, cy - 0.16], [0.42, cy + 0.2], [0.3, cy + 0.46], [-0.3, cy + 0.46], [-0.42, cy + 0.2]], iron); poly([[-0.4, cy + 0.2], [0.4, cy + 0.2], [0.29, cy + 0.48], [-0.29, cy + 0.48]], '#26282b'); disc(cx, cy, 0.2, '#17181a'); disc(cx, cy, 0.17, mgSheen(g, U * 0.17, '#9a9ea4', '#45484d')); disc(cx, cy, 0.05, '#d3d6d9');
}
function meEngine(g, K, I, L) { meBlock(g, K, I); for (let i = L.length - 1; i >= 0; i--) for (const p of L[i]) meAt(g, K, p, I); }
// Which cylinders are done, from above: k are, the one being worked on is next
function meDeck(g, K, I, k, x = 1.18, y = 0.66) {
  const {rr, disc, ring} = K, two = I.form === 'v' || I.form === 'flat', m = two ? Math.ceil(I.n / 2) : I.n, p = Math.min(0.19, 0.72 / Math.max(1, m)), r = p * 0.4, w = m * p + 0.06, h = (two ? 2 : 1) * p + 0.06; rr(x - w / 2, y - h / 2, w, h, 0.03, 'rgba(12,14,16,0.8)');
  for (let i = 0; i < I.n; i++) { const cx = x + ((two ? i >> 1 : i) - (m - 1) / 2) * p, cy = y + (two ? (i % 2 - 0.5) * p : 0); disc(cx, cy, r, i < k ? '#c3c7cb' : '#2a2c30'); ring(cx, cy, r, 0.012, i < k ? '#9fd08a' : i === Math.floor(k) ? '#e0b72a' : '#5d6166'); }
}
// The rest of the cylinders, done the same way one after another once yours are: true when the last is in
function meRest(G, dt, n, snd) { G.rest = (G.rest || 0) - dt; if (G.rest > 0) return false; if (G.k >= n) return true; G.k++; G.rest = Math.min(0.13, 0.7 / n); mgPlay(snd, 0.2, 0, 0.9 + 0.02 * G.k); return false; }

const MG_ENGINE = {
  // ---- Taking it apart
  strip: {
    tap: true, key: 0.8, OFF: 0.36, REACH: 0.13,
    get aim() { return MG.g && MG.g.ph === 'lift' ? 'drag it clear' : 'sweep over the bolts'; }, get work() { return MG.g && MG.g.ph === 'lift' ? 'hold on to the part' : 'buzz them out'; }, get btn() { return MG.g && MG.g.ph === 'lift' ? 'Hold to lift' : 'Hold to buzz'; },
    good: 'All apart.', fair: 'All apart.', bad: 'Parts got dropped',
    start(D) {
      const L = meParts(D.I); for (const p of L.flat()) p.B = Array.from({length: p.bolts}, (_, i) => ({x: (i - (p.bolts - 1) / 2) * p.w * 0.8 / Math.max(1, p.bolts - 1), y: p.bolts > 3 && i % 2 ? -p.h * 0.75 : -0.06, t: 0}));
      MG.g = {D, L, all: L.flat(), li: 0, ph: 'bolts', off: [], drops: 0, h: null, zip: 0}; if (!L[0].some(p => p.bolts)) MG.g.ph = 'lift';
      mgSay('Hold, and sweep over the bolts.');
    },
    step(dt, press, fresh) {
      const G = MG.g, [x, y] = mgToU(), L = G.L[G.li]; for (const p of G.off) p.t = Math.min(1, p.t + dt * 3.2);
      if (G.done) return mqEnd(G, dt, [G.drops ? G.drops > 2 ? 0.5 : 0.8 : 1]);
      G.on = press; G.zip = 0;
      if (G.ph === 'bolts') {
        const left = L.flatMap(p => p.B.filter(b => b.t < 1).map(b => ({b, at: mePlace(p, b.x, b.y)})));
        if (press) for (const {b, at} of left) if (Math.hypot(at[0] - x, at[1] - y) < this.REACH) { b.t = Math.min(1, b.t + dt / 0.15); G.zip = 1; if (b.t >= 1) { mgPlay('pawl', 0.4, 0, 0.7); padBuzz(0.2, 0.6, 40); } }
        mgLoop('zip', press ? (G.zip ? 0.2 : 0.05) : 0); meRate('zip', G.zip ? 0.92 : 1.12);
        if (!left.length) { G.ph = 'lift'; mgLoop('zip', 0); mgSay(L.length > 1 ? 'Now pull them off, one at a time.' : `Now pull the ${L[0].n} off.`); }
        return;
      }
      if (!G.h) {
        let bd = 0.42; G.hot = null; for (const p of L) if (!p.off) { const [px, py] = mePlace(p, 0, -p.h / 2), c = Math.cos(p.a), s = Math.sin(p.a), u = (x - px) * c + (y - py) * s, v = (y - py) * c - (x - px) * s, d = Math.hypot(Math.max(0, Math.abs(u) - p.w / 2), Math.max(0, Math.abs(v) - p.h / 2)); if (d < bd) { bd = d; G.hot = p; } }
        if (press && fresh && G.hot) { G.h = G.hot; Object.assign(G.h, {gx: x, gy: y, ox: 0, oy: 0, free: false}); mgPlay('seat', 0.25); }
        return;
      }
      const p = G.h, dx = x - p.gx, dy = y - p.gy, d = Math.hypot(dx, dy);
      if (!press) {
        G.h = null; if (!p.free) { p.ox = p.oy = 0; return; }
        if (d < this.OFF * 0.75) { p.ox = p.oy = 0; G.drops++; mgPlay('home', 0.5); padBuzz(0.7, 0.3, 90); return mgSay('Dropped it. Carry it clear before you let go.', true); }
        return this.off(p);
      }
      if (!p.free) { p.ox = dx * 0.14; p.oy = dy * 0.14; G.tick = (G.tick || 0) - dt; if (d > 0.05 && G.tick < 0) { mgCreak(0.5); G.tick = 0.16; } if (d > 0.17) { p.free = true; mgPlay('crack', 0.45); padBuzz(0.6, 0.4, 60); } return; }   // (the gasket lets go)
      const k = 1 - Math.exp(-dt * (p.style === 'head' || p.style === 'rotor' ? 12 : 20)); p.ox += (dx - p.ox) * k; p.oy += (dy - p.oy) * k;
      const edge = MG.x <= 1 || MG.y <= 1 || MG.x >= VW - 1 || MG.y >= VH - 1;   // (grabbed near its top, the screen can end before it is clear)
      if (Math.hypot(p.ox, p.oy) > this.OFF || edge) this.off(p);
    },
    off(p) {
      const G = MG.g, L = G.L[G.li]; G.h = null; p.off = true; p.t = 0; const at = mePlace(p, 0, 0); p.from = [at[0] + p.ox, at[1] + p.oy]; G.off.push(p); mgPlay('home', 0.3, 0.22); MG.sayBad = false;
      if (L.some(q => !q.off)) return; G.li++;
      if (G.li >= G.L.length) { G.done = 0.7; return mgSay(G.D.I.ev ? 'That is the motor in pieces.' : 'Down to the bare block.'); }
      G.ph = G.L[G.li].some(q => q.bolts) ? 'bolts' : 'lift'; mgSay(G.ph === 'bolts' ? `Next, the ${G.L[G.li][0].n}${G.L[G.li].length > 1 ? 's' : ''}.` : `The ${G.L[G.li][0].n} just pulls off.`);
    },
    info() { const G = MG.g; return `${G.off.length} of ${G.all.length} parts off`; },
    draw(g) {
      const G = MG.g, K = mqKit(g), {rr, disc, ring, lin, U} = K, I = G.D.I, [x, y] = mgToU();
      rr(-1.75, 0.79, 3.5, 0.5, 0.02, lin(0, 0.79, 0, 1.2, '#6b4a2c', '#33220f')); rr(-1.75, 0.79, 3.5, 0.012, 0, 'rgba(255,230,190,0.35)');   // the bench
      meBlock(g, K, I); for (let i = G.L.length - 1; i >= G.li; i--) for (const p of G.L[i]) if (!p.off && p !== G.h) meAt(g, K, p, I);
      if (G.h) meAt(g, K, G.h, I, G.h.ox, G.h.oy);
      G.off.forEach((p, i) => {   // laid out on the bench, small, in the order they came off
        const n = G.all.length, k = p.t * p.t * (3 - 2 * p.t), tx = (i - (n - 1) / 2) * Math.min(0.62, 2.9 / n), s = 1 - k * (1 - 0.4 / Math.max(0.8, p.w)); g.save(); g.translate((p.from[0] + (tx - p.from[0]) * k) * U, (p.from[1] + (0.93 - p.from[1]) * k) * U); g.rotate(p.a * (1 - k)); g.scale(s, s); mePart(g, K, p, I); g.restore();
      });
      if (G.done) return;
      const L = G.L[G.li] || [];
      for (const p of L) for (const b of p.B) if (b.t < 1) { const [bx, by] = mePlace(p, b.x, b.y), o = b.t * 0.05; disc(bx + 0.006, by + 0.012 + o, 0.042, 'rgba(0,0,0,0.5)'); mgNut(g, bx * U, (by - o) * U, 0.03 * U, b.t * 9, {st: 1}); if (G.ph === 'bolts') ring(bx, by, 0.068, 0.012, `rgba(224,183,42,${0.6 + 0.3 * Math.sin(MG.t * 5)})`); }
      if (G.ph === 'bolts') {   // the impact gun, its socket where you aim
        const j = G.zip ? Math.sin(MG.t * 170) * 0.008 : 0; g.save(); g.translate((x + j) * U, y * U); g.rotate(0.7); rr(-0.022, -0.02, 0.044, 0.14, 0.01, '#b9bdc1'); rr(-0.08, 0.1, 0.16, 0.34, 0.05, lin(-0.08, 0, 0.08, 0, '#d8452f', '#7c1812')); rr(-0.06, 0.36, 0.12, 0.05, 0.02, '#17181a'); rr(0.05, 0.22, 0.3, 0.11, 0.04, '#26282b'); g.restore(); ring(x, y, 0.035, 0.01, '#ffffff');
      } else {
        const p = G.h || G.hot; if (p && !G.h) { g.save(); const [px, py] = mePlace(p, 0, 0); g.translate(px * U, py * U); g.rotate(p.a); g.strokeStyle = '#ffffff'; g.lineWidth = 0.014 * U; g.beginPath(); g.roundRect((-p.w / 2 - 0.03) * U, (-p.h - 0.03) * U, (p.w + 0.06) * U, (p.h + 0.06) * U, 0.05 * U); g.stroke(); g.restore(); }
        for (const q of L) if (!q.off && q !== G.h) { const [ax, ay] = mePlace(q, 0, -q.h - 0.1 - 0.03 * Math.sin(MG.t * 5)); g.save(); g.translate(ax * U, ay * U); g.rotate(q.a); K.poly([[0, -0.1], [0.07, 0], [0.025, 0], [0.025, 0.07], [-0.025, 0.07], [-0.025, 0], [-0.07, 0]], '#e0b72a'); g.restore(); }
        disc(x, y, 0.022, '#ffffff'); ring(x, y, 0.04, 0.01, 'rgba(0,0,0,0.6)');
      }
    }
  },

  // ---- The bore, cut open: w is how much the stones have taken at each height. 1 has its crosshatch; BAD is a hollow worn in it
  hone: {
    tap: true, aim: 'up and down the cylinder', work: 'run the hone', btn: 'Hold to hone', key: 0.62, N: 44, TOP: -0.66, BOT: 0.62, HALF: 0.16, OK: 2.35, BAD: 3.1,
    good: 'An even crosshatch.', fair: 'It will hold oil.', bad: 'The cylinder is scored',
    start(D) { MG.g = {D, w: new Float32Array(this.N), n: 0, k: 0, y: this.TOP, v: 0, q: [], spin: 0, wait: 0}; mgSay('Hold, and stroke all the way up and down. Never stand still.'); },
    step(dt, press) {
      const G = MG.g, H = this.BOT - this.TOP, y = clamp(mgToU()[1], this.TOP - 0.1, this.BOT + 0.06), py = G.y; G.on = press;
      if (G.done) { if (meRest(G, dt, G.D.I.n, 'slip')) mqEnd(G, dt, G.q); return; }
      if (G.wait) { G.wait -= dt; mgLoop('hone', 0); if (G.wait <= 0) { G.wait = 0; G.w.fill(0); G.told = 0; mgSay('Next cylinder. Same again.'); } return; }
      G.y += (y - G.y) * (1 - Math.exp(-dt * 18)); const v = Math.abs(G.y - py) / Math.max(dt, 0.004); G.v += (v - G.v) * (1 - Math.exp(-dt * 8));
      mgLoop('hone', press ? 0.07 + 0.1 * Math.min(1, G.v) : 0); meRate('hone', 0.75 + 0.35 * Math.min(1.6, G.v));
      if (!press) return;
      G.spin += dt * 9; let lo = 9, hi = 0, at = 0;
      for (let i = 0; i < this.N; i++) { const c = this.TOP + (i + 0.5) / this.N * H, d = Math.abs(c - G.y) / this.HALF; if (d < 1) G.w[i] += dt * 1.55 * (1 - d * d * 0.55); if (G.w[i] < lo) { lo = G.w[i]; } if (G.w[i] > hi) { hi = G.w[i]; at = c; } }
      if (hi > this.OK && !G.told) { G.told = 1; mgSay(at < -0.4 || at > 0.36 ? 'Too long at the end: turn round quicker.' : 'Keep moving: it is wearing a hollow there.', true); }
      if (hi > this.BAD + 0.6 || lo >= 1) {
        G.q.push(hi <= this.OK ? 1 : hi <= this.BAD ? 0.75 : 0.35); if (hi > this.BAD) { MG.waste = Math.min(MG_WASTE_MAX, MG.waste + 4); mgPlay('crack', 0.3); mgSay('Scored. That one needed a new sleeve.', true); } else { mgPlay('click', 0.35); MG.sayBad = false; }
        padBuzz(0.3, 0.6, 50); mgLoop('hone', 0); G.n++; G.k++; if (G.n < G.D.n) G.wait = 0.65; else { G.done = 0.35; G.rest = 0.35; if (hi <= this.BAD) mgSay(G.D.I.n > G.D.n ? 'That is the pattern. The rest go the same way.' : 'That is the pattern.'); }
      }
    },
    info() { const G = MG.g, c = Math.min(G.n + 1, G.D.n); let k = 0; for (const v of G.w) k += Math.min(1, v); return `${G.D.n > 1 ? `cylinder ${c} of ${G.D.n}, ` : ''}${Math.round(k / this.N * 100)}%`; },
    // the wall before and after: dull glaze, and the crosshatch
    wall(G, W, H) {
      const mk = f => { const c = document.createElement('canvas'); c.width = W; c.height = H; f(c.getContext('2d')); const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, W, 0); for (const [t, a] of [[0, 0.72], [0.18, 0.28], [0.42, 0], [0.62, 0.05], [0.85, 0.35], [1, 0.75]]) q.addColorStop(t, `rgba(0,0,0,${a})`); g.fillStyle = q; g.fillRect(0, 0, W, H); return c; }, r = seeded(9);
      G.old = mk(g => { g.fillStyle = '#6e6a64'; g.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,240,220,0.06)' : 'rgba(30,18,8,0.12)'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 20 + r() * 120); } });
      G.new = mk(g => { g.fillStyle = '#c0c4c8'; g.fillRect(0, 0, W, H); g.lineWidth = Math.max(1, W / 420); for (const s of [-1, 1]) for (let i = -60; i < 190; i++) { const y = (i + r() * 0.7) * H / 120; g.strokeStyle = r() < 0.5 ? 'rgba(60,66,74,0.36)' : 'rgba(255,255,255,0.5)'; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + s * W * 0.5); g.stroke(); } });
      G.size = W + 'x' + H;
    },
    draw(g) {
      const G = MG.g, K = mqKit(g), {rr, disc, lin, text, U} = K, X = 0.52, T = this.TOP, B = this.BOT, H = B - T, W = Math.round(X * 2 * U * DPR), HH = Math.round(H * U * DPR); if (G.size !== W + 'x' + HH) this.wall(G, W, HH);
      rr(-1.02, T - 0.02, 2.04, H + 0.22, 0.04, lin(-1, T, 1, B, '#6d7177', '#33363a')); for (const s of [-1, 1]) { rr(s * 0.79 - 0.11, T + 0.12, 0.22, H - 0.1, 0.09, '#1d1f22'); rr(s * 0.79 - 0.11, T + 0.12, 0.03, H - 0.1, 0.015, 'rgba(255,255,255,0.08)'); } rr(-1.02, T - 0.04, 2.04, 0.04, 0.01, '#d3d6d9');   // the block, its water jacket, its deck
      rr(-X, B, X * 2, 0.24, 0, '#0b0c0d'); g.drawImage(G.old, -X * U, T * U, X * 2 * U, H * U);
      const n = this.N, sh = H / n; for (let i = 0; i < n; i++) { const v = G.w[i]; if (v < 0.03) continue; const y0 = Math.floor(i * HH / n), y1 = Math.floor((i + 1) * HH / n); g.globalAlpha = Math.min(1, v); g.drawImage(G.new, 0, y0, W, y1 - y0, -X * U, (T + i * sh) * U, X * 2 * U, sh * U + 0.6); g.globalAlpha = 1; if (v > 1.9) rr(-X, T + i * sh, X * 2, sh + 0.002, 0, `rgba(150,62,20,${clamp((v - 1.9) / 1.6, 0, 0.75)})`); }
      // how far along each height is: gray, then green, then too far
      rr(1.14, T - 0.03, 0.16, H + 0.06, 0.04, 'rgba(10,12,14,0.85)'); for (let i = 0; i < n; i++) { const v = G.w[i], w = 0.1 * clamp(v / 1, 0.05, 1); rr(1.17, T + i * sh, w, sh * 0.8, 0, v > this.OK ? '#e2552f' : v > 1.9 ? '#e0a02a' : v >= 1 ? '#9fd08a' : '#d8d5ce'); }
      if (G.wait || G.done) { meDeck(g, K, G.D.I, G.k, 1.22, 0.84); return; }
      const y = G.y, s = G.spin; rr(-0.035, -1.2, 0.07, y + 1.2 - this.HALF, 0.02, lin(-0.035, 0, 0.035, 0, '#e4e6e8', '#5d6166'));   // the shaft, the arms, three stones going round
      rr(-0.09, y - this.HALF - 0.1, 0.18, 0.1, 0.03, '#26282b');
      for (const p of [0, 2.094, 4.189].map(o => G.on ? s + o : o + 0.5).map(a => [Math.sin(a), Math.cos(a)]).sort((a, b) => a[1] - b[1])) { const x = p[0] * 0.44, k = 0.6 + 0.4 * (p[1] + 1) / 2; g.strokeStyle = '#3b3e43'; g.lineWidth = 0.035 * U; for (const e of [-0.09, 0.09]) { g.beginPath(); g.moveTo(0, (y - this.HALF) * U); g.lineTo(x * U, (y + e) * U); g.stroke(); } rr(x - 0.055, y - this.HALF, 0.11, this.HALF * 2, 0.015, `rgb(${[196, 120, 74].map(v => v * k | 0)})`); rr(x - 0.045, y - this.HALF + 0.01, 0.025, this.HALF * 2 - 0.02, 0.01, 'rgba(255,235,210,0.25)'); }
      if (G.on) { const r = seeded(Math.floor(MG.t * 20)); for (let i = 0; i < 9; i++) disc((r() - 0.5) * 0.95, y + this.HALF + r() * 0.14, 0.008 + r() * 0.008, 'rgba(220,170,80,0.7)'); }
      if (MG.guide) for (const e of [T + 0.02, B - 0.02]) { rr(-X - 0.09, e - 0.006, 0.07, 0.012, 0, '#e0b72a'); rr(X + 0.02, e - 0.006, 0.07, 0.012, 0, '#e0b72a'); }
      meDeck(g, K, G.D.I, G.k, 1.22, 0.84);
    }
  },

  // ---- A piston at the top of its bore. lean is how far off level it is (your aim against where level is now, which moves with
  // every knock); z how far in it is. A knock while it leans catches a ring; another one breaks it. The knock lands as you let go
  pistons: {
    tap: true, key: 0.42, LEVEL: 0.17, KNOCKS: 5,
    get aim() { return 'level it'; }, get work() { return MG.g && MG.g.ph === 'squeeze' ? 'squeeze the rings' : 'let go to knock it in'; }, get btn() { return MG.g && MG.g.ph === 'squeeze' ? 'Hold to squeeze' : 'Let go to knock'; },
    good: 'Every ring in one piece.', fair: 'All in.', bad: 'Broken rings',
    start(D) { MG.g = {D, n: 0, k: 0, q: []}; this.next(); mgSay(D.I.rotary ? 'Hold to squeeze the seals in.' : 'Hold to squeeze the rings in.'); },
    next() { const G = MG.g; Object.assign(G, {ph: 'squeeze', sq: 0, z: 0, at: clamp(mgToU()[0], -0.6, 0.6), lean: 0, caught: false, bad: 0, broke: 0, hit: 0, arm: false, t: Math.random() * 9}); },
    move() { const G = MG.g, x = clamp(mgToU()[0], -0.8, 0.8); G.at = clamp(x + (x > 0 ? -1 : 1) * (0.32 + Math.random() * 0.4), -0.75, 0.75); },
    step(dt, press, fresh) {
      const G = MG.g; G.t += dt; G.hit = Math.max(0, G.hit - dt * 7); G.zz = (G.zz || 0) + (G.z - (G.zz || 0)) * (1 - Math.exp(-dt * 22));
      if (G.done) { if (meRest(G, dt, G.D.I.n, 'home')) mqEnd(G, dt, G.q); return; }
      if (G.wait) { G.wait -= dt; if (G.wait <= 0) { G.wait = 0; this.next(); G.zz = 0; } return; }
      if (G.ph === 'squeeze') {
        if (press) { G.sq = Math.min(1, G.sq + dt / 0.55); G.tick = (G.tick || 0) - dt; if (G.tick < 0) { mgPlay('pawl', 0.3); G.tick = 0.075; } if (G.sq >= 1) { G.ph = 'knock'; mgPlay('click', 0.4); this.move(); if (!G.n && !G.told) { G.told = 1; mgSay('Bubble in the middle, then knock it down.'); } } }
        return;
      }
      const lean = clamp((clamp(mgToU()[0], -1.2, 1.2) - G.at - 0.05 * Math.sin(G.t * 1.6)) * 1.15, -1, 1); G.lean += (lean - G.lean) * (1 - Math.exp(-dt * 12)); const ok = Math.abs(G.lean) < this.LEVEL; G.ok = ok;
      if (press) { if (fresh) G.arm = true; return; }
      if (!G.arm) return; G.arm = false; G.hit = 1;
      if (ok) { G.caught = false; G.z += 1 / this.KNOCKS; mgPlay('dolly', 0.34, 0, 0.55); mgPlay('slip', 0.25, 0.03, 0.8); padBuzz(0.5, 0.4, 50); if (MG.sayBad) MG.sayT = 0; if (G.z < 0.99) this.move(); else this.in(); }
      else if (!G.caught) { G.caught = true; G.bad++; mgPlay('panel', 0.35, 0, 1.6); padBuzz(0.6, 0.6, 80); mgSay(`${this.ring()} caught. Level it before you knock again.`, true); }
      else { G.caught = false; G.broke++; mgPlay('crack', 0.6); padBuzz(1, 0.5, 140); MG.waste = Math.min(MG_WASTE_MAX, MG.waste + 4); mgSay(`Snap. You broke ${G.D.I.rotary ? 'a seal' : 'a ring'}. New one in.`, true); this.move(); }
    },
    ring: () => MG.g.D.I.rotary ? 'A seal' : 'A ring',
    in() { const G = MG.g; G.q.push(G.broke ? 0.35 : G.bad > 1 ? 0.7 : G.bad ? 0.9 : 1); mgPlay('home', 0.4, 0.05); G.n++; G.k++; if (G.n < G.D.n) G.wait = 0.45; else { G.done = 0.3; G.rest = 0.4; if (!G.broke) { MG.sayBad = false; mgSay(G.D.I.n > G.D.n ? 'That one is home. The rest go the same way.' : 'All home.'); } } },
    info() { const G = MG.g; return `${G.D.I.rotary ? 'rotor' : 'piston'} ${Math.min(G.n + 1, G.D.n)} of ${G.D.n}`; },
    draw(g) {
      const G = MG.g, K = mqKit(g), {rr, disc, ring, lin, poly, U} = K, rot = G.D.I.rotary, X = 0.5, Y = 0.02, z = G.zz || 0, sq = G.ph === 'squeeze' ? G.sq : 1, dy = -0.36 + z * 0.62, knock = G.ph === 'knock' && !G.wait && !G.done;
      rr(-1.45, Y, 2.9, 1.1, 0.03, lin(-1.4, Y, 1.4, 1, '#6d7177', '#303337')); for (const s of [-1, 1]) rr(s * 0.86 - 0.13, Y + 0.13, 0.26, 0.9, 0.1, '#1d1f22'); rr(-X, Y, X * 2, 1.1, 0, lin(-X, 0, X, 0, '#4b4e53', '#b9bdc1', '#d9dbde', '#a3a7ac', '#3a3d41'));   // the block and the honed bore
      g.save(); g.beginPath(); g.rect(-X * U, Y * U, X * 2 * U, 1.1 * U); g.clip(); g.lineWidth = 1; for (const s of [-1, 1]) for (let i = -8; i < 30; i++) { g.strokeStyle = 'rgba(50,55,62,0.2)'; g.beginPath(); g.moveTo(-X * U, (Y + i * 0.055) * U); g.lineTo(X * U, (Y + i * 0.055 + s * 0.45) * U); g.stroke(); } g.restore();
      g.save(); g.translate(0, (Y + 0.02) * U); g.rotate(G.lean * 0.15 * (1 - z * 0.5)); g.translate(0, (dy + 0.02 * G.hit) * U);
      if (rot) { poly([[-0.48, -0.16], [0.48, -0.16], [0.44, 0.24], [0, 0.42], [-0.44, 0.24]], lin(-0.5, 0, 0.5, 0, '#5d6166', '#c9ccd0', '#54575c')); disc(0, 0.06, 0.13, '#1b1c1e'); ring(0, 0.06, 0.13, 0.03, '#a8893f'); }
      else { rr(-0.05, 0.14, 0.1, 0.7, 0.02, lin(-0.05, 0, 0.05, 0, '#a3a7ac', '#5d6166')); rr(-0.47, -0.17, 0.94, 0.44, 0.03, lin(-0.47, 0, 0.47, 0, '#6d7177', '#dfe2e4', '#eceef0', '#8d9197', '#54575c')); disc(0, 0.15, 0.065, '#4b4e53'); ring(0, 0.15, 0.065, 0.014, '#dfe2e4'); }
      const big = (1 - sq) * 0.055; for (let i = 0; i < (rot ? 2 : 3); i++) { const y = -0.13 + i * 0.062; rr(-0.475 - big, y, 0.95 + big * 2, 0.032, 0.008, G.caught && i === 2 ? '#e2552f' : lin(-0.5, 0, 0.5, 0, '#26282b', '#8d9197', '#1b1c1e')); }
      rr(-0.45, -0.185, 0.9, 0.025, 0.01, '#f2f3f4'); g.restore();
      // the squeezer: a steel band sitting on the deck, tight once its ratchet has clicked round
      g.save(); g.translate(0, Y * U); g.rotate(G.lean * 0.15 * (1 - z * 0.5)); const b = 0.5 + (1 - sq) * 0.07; rr(-b, -0.27, b * 2, 0.26, 0.02, lin(-b, 0, b, 0, 'rgba(48,52,58,0.94)', 'rgba(170,176,184,0.9)', 'rgba(120,126,134,0.88)', 'rgba(36,39,44,0.95)')); for (const y of [-0.235, -0.07]) rr(-b - 0.01, y, b * 2 + 0.02, 0.035, 0.01, '#2b2e33'); rr(b - 0.02, -0.2, 0.15, 0.12, 0.02, '#b3292b'); disc(b + 0.06, -0.14, 0.035, '#d3d6d9');
      g.restore();
      if (knock) {   // the hammer, handle first, and the bubble on its end
        const hy = Y + dy - 0.2 - (MG.was ? 0.16 : 0.09) * (1 - G.hit); g.save(); g.translate(G.lean * 0.05 * U, hy * U); g.rotate(G.lean * 0.13); rr(-0.05, -0.62, 0.1, 0.62, 0.03, lin(-0.05, 0, 0.05, 0, '#8a5a2c', '#dcae72', '#7a4a20')); rr(-0.17, -0.72, 0.34, 0.12, 0.03, '#3b3e43'); g.restore();
        const w = 0.5, vy = -0.8, c = G.caught && !G.ok ? '#e2552f' : G.ok ? '#9fd08a' : '#e0b72a'; rr(-w - 0.05, vy - 0.085, w * 2 + 0.1, 0.17, 0.05, '#1b1c1e'); rr(-w, vy - 0.055, w * 2, 0.11, 0.055, lin(0, vy - 0.05, 0, vy + 0.05, '#d9ec7a', '#8fae2c')); disc(-G.lean * 0.42, vy, 0.046, 'rgba(255,255,255,0.85)'); ring(-G.lean * 0.42, vy, 0.046, 0.01, 'rgba(60,80,10,0.6)'); for (const s of [-1, 1]) rr(s * (this.LEVEL * 0.42 + 0.052) - 0.005, vy - 0.055, 0.01, 0.11, 0, '#22280c'); ring(0, vy, 0.001, 0, c); rr(-w - 0.05, vy + 0.09, w * 2 + 0.1, 0.016, 0.008, c);
      }
      if (G.n || G.done || G.D.I.n > 1) meDeck(g, K, G.D.I, G.k);
    }
  },

  // ---- The timing marks. Each wheel has T teeth and is off teeth away from its mark; it turns under your hand a tooth at a time.
  // The belt can go on at any time: what is not on its mark then is what it will be out by
  cams: {
    tap: true, key: 0.6, T: 24,
    get aim() { return MG.g && MG.g.h === 'last' ? 'carry it over' : 'pick a wheel, turn it'; }, work: 'hold on to it', btn: 'Hold to turn',
    good: 'Every mark lined up.', fair: 'Close enough to run.', bad: 'A tooth off',
    start(D) {
      const I = D.I, W = [], up = -Math.PI / 2, far = () => (Math.random() < 0.5 ? -1 : 1) * (2 + Math.floor(Math.random() * 3)), add = (n, x, y, r, m) => W.push({n, x, y, r, m, off: far(), a: 0, acc: 0});
      add(I.cams ? 'crank' : 'flywheel', 0, I.cams ? 0.5 : -0.02, I.cams ? 0.2 : 0.56, up);
      if (I.push) add('cam', 0, I.last === 'gear' ? -0.42 : -0.3, 0.36, Math.PI / 2);   // (dot to dot: the cam's mark points down at the crank's)
      else if (I.cams === 1) add('cam', 0, -0.36, 0.31, up);   // (its mark clear of the hint line on a phone)
      else if (I.cams === 2) { const x = I.form === 'inline' ? 0.42 : I.form === 'flat' ? 0.95 : 0.62, y = I.form === 'flat' ? 0.0 : -0.36, r = I.form === 'inline' ? 0.32 : 0.3; add('left cam', -x, y, r, I.form === 'inline' ? 0 : up); add('right cam', x, y, r, I.form === 'inline' ? Math.PI : up); }
      if (I.push && I.last === 'gear') { W[1].y = -0.36; W[1].r = 0.36; W[0].y = 0.56; W[0].r = 0.2; }
      MG.g = {D, W, h: null, hot: null, on: [], ph: 'set', turn: 0, last: I.last, home: I.last === 'gear' ? [1.05, 0.5] : I.last === 'cover' ? [1.2, 0.3] : [0.42, 0.62]}; MG.g.at = MG.g.home.slice(); for (const w of W) w.a = w.off;
      mgSay(I.cams ? `Turn each wheel to its mark. Then the ${this.word()} goes on.` : 'Turn it until the marks meet. Then the cover goes on.');
    },
    word: () => ({belt: 'belt', chain: 'chain', gear: 'middle gear', cover: 'cover'})[MG.g ? MG.g.last : 'belt'],
    goal() { const G = MG.g; return G.last === 'gear' ? [0, 0.17] : G.last === 'cover' ? [0, -0.02] : null; },
    step(dt, press, fresh) {
      const G = MG.g, [x, y] = mgToU(), p = G.p || [x, y]; G.p = [x, y];
      for (const w of G.W) w.a += (w.off - w.a) * (1 - Math.exp(-dt * 26));
      if (G.ph === 'turn') return this.over(dt);
      if (!press) {
        if (G.h === 'last') { G.at = G.home.slice(); G.on = []; mgPlay('seat', 0.2); }
        G.h = null; let bd = 0.16; G.hot = null; for (const w of G.W) { const d = Math.hypot(w.x - x, w.y - y) - w.r; if (d < bd) { bd = d; G.hot = w; } } if (Math.hypot(G.at[0] - x, G.at[1] - y) < 0.2) G.hot = 'last'; return;
      }
      if (fresh) {
        G.h = null; let bd = 0.16; for (const w of G.W) { const d = Math.hypot(w.x - x, w.y - y) - w.r; if (d < bd) { bd = d; G.h = w; } } if (Math.hypot(G.at[0] - x, G.at[1] - y) < 0.2) G.h = 'last';
        if (G.h) mgPlay('seat', 0.25); if (G.h && G.h !== 'last') G.h.acc = 0; return;
      }
      const w = G.h; if (!w) return;
      if (w === 'last') {
        G.at[0] = x; G.at[1] = y; const to = this.goal();
        if (to) { if (Math.hypot(to[0] - x, to[1] - y) < 0.13) this.fit(); return; }
        for (const c of G.W.slice(1)) if (!G.on.includes(c) && Math.hypot(c.x - x, c.y - y) < c.r + 0.1) { G.on.push(c); mgPlay('dolly', 0.25); mgPlay('pawl', 0.3, 0.03); padBuzz(0.3, 0.5, 40); }
        if (G.on.length === G.W.length - 1) this.fit(); return;
      }
      const dx = x - w.x, dy = y - w.y, r = Math.max(Math.hypot(dx, dy), w.r * 0.6), mx = x - p[0], my = y - p[1]; w.acc += (dx * my - dy * mx) / (r * r) / (Math.PI * 2 / this.T);
      while (Math.abs(w.acc) >= 1) { const s = Math.sign(w.acc); w.acc -= s; w.off += s; mgPlay('pawl', 0.3, 0, w.r > 0.3 ? 0.8 : 1); padBuzz(0.1, 0.4, 20); if (w.off % this.T === 0) { mgPlay('click', 0.35); w.off = 0; w.a = -s; w.lit = 1; } }
    },
    fit() {   // it is on: whatever the marks say now is how it stays
      const G = MG.g; G.ph = 'turn'; G.h = null; G.turn = 0; G.on = G.W.slice(1); const c = G.W[0].off; G.err = G.W.map((w, i) => Math.abs(i ? w.off : c)); G.worst = Math.max(...G.err);
      mgPlay('home', 0.35); mgPlay('click', 0.4, 0.06); mgSay(G.last === 'cover' ? 'Locked in.' : 'On. Two turns by hand, to check it.');
    },
    over(dt) {
      const G = MG.g; if (G.done) return mqEnd(G, dt, [G.worst === 0 ? 1 : G.worst === 1 ? 0.55 : 0.3]);
      const was = G.turn; G.turn = Math.min(1, G.turn + dt / (G.last === 'cover' ? 0.5 : 1.3)); if (Math.floor(was * 16) !== Math.floor(G.turn * 16)) mgPlay('pawl', 0.16, 0, 0.8);
      if (G.worst && was < 0.55 && G.turn >= 0.55) { mgPlay('panel', 0.5, 0, 1.9); mgPlay('crack', 0.3, 0.02); padBuzz(0.8, 0.5, 120); }
      if (G.turn >= 1) { G.done = G.worst ? 1.1 : 0.6; if (G.worst) mgSay(`${G.worst === 1 ? 'One tooth' : G.worst + ' teeth'} off: it will run rough.`, true); else { MG.sayBad = false; mgPlay('click', 0.4); mgSay('Marks back where they were. That is right.'); } }
    },
    info() { const G = MG.g, n = G.W.filter(w => !w.off).length; return MG.guide || G.ph === 'turn' ? `${n} of ${G.W.length} on the mark` : G.D.I.cams ? 'line up the marks' : 'line up the mark'; },
    // the loop round every wheel it is on, and your hand while it is being hung
    loop(W, more) { const P = []; for (const [x, y, r] of W.map(w => [w.x, w.y, w.r + 0.02]).concat(more)) for (let i = 0; i < 40; i++) P.push([x + Math.cos(i * Math.PI / 20) * r, y + Math.sin(i * Math.PI / 20) * r]); P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = L => { const h = []; for (const p of L) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return half(P).concat(half(P.reverse())); },
    draw(g) {
      const G = MG.g, K = mqKit(g), {rr, disc, ring, lin, U} = K, I = G.D.I, [x, y] = mgToU(), run = G.ph === 'turn' ? G.turn * Math.PI * 4 : 0, end = G.last === 'cover';
      if (I.cams) { const flat = I.form === 'flat', w = I.cams > 1 ? (flat ? 1.38 : 1.06) : 0.6; rr(-w, flat ? -0.42 : -0.9, w * 2, flat ? 0.84 : 0.98, 0.08, lin(-w, -0.9, w, 0.1, '#a3a7ac', '#5d6166')); rr(-0.62, -0.1, 1.24, 0.96, 0.06, lin(-0.6, 0, 0.6, 0.9, '#7b7f85', '#3b3e43')); for (const [a, b] of [[-w + 0.07, flat ? -0.35 : -0.83], [w - 0.07, flat ? -0.35 : -0.83], [-0.54, 0.78], [0.54, 0.78]]) mgNut(g, a * U, b * U, 0.028 * U, 0.4, {st: 1}); }
      else { disc(0, -0.02, 0.82, '#26282b'); disc(0, -0.02, 0.79, mgSheen(g, U * 0.8, '#a3a7ac', '#54575c')); disc(0, -0.02, 0.64, '#17181a'); }
      for (const [i, w] of G.W.entries()) {
        const t = 2 * Math.PI / this.T, spin = w.m + w.a * t + run * (i ? 0.5 : 1) * (G.last === 'gear' ? 1 : 1), hot = G.h === w || !G.h && G.hot === w, X = w.x * U, Y = w.y * U, R = w.r * U, ok = !w.off;
        disc(w.x + 0.015, w.y + 0.03, w.r * 1.06, 'rgba(0,0,0,0.4)'); g.save(); g.translate(X, Y); g.rotate(spin);
        mgTeeth(g, R * 0.97, i ? this.T : Math.max(14, Math.round(this.T * (I.cams ? 0.5 : 1.6))), R * 0.09, '#8d9197'); mgDisc(g, 0, 0, R * 0.97, mgLathe(g, R, '#7d8187', '#d3d6d9', 0.3)); const n = i || end ? 5 : 0; for (let k = 0; k < n; k++) { const a = (k + 0.5) * 2 * Math.PI / n; mgDisc(g, Math.cos(a) * R * 0.56, Math.sin(a) * R * 0.56, R * 0.17, '#1d1f22'); } mgDisc(g, 0, 0, R * 0.26, '#4b4e53'); mgDisc(g, 0, 0, R * 0.17, '#c3c7cb');
        g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(R * 0.9, 0); g.lineTo(R * 0.5, -R * 0.13 - 3); g.lineTo(R * 0.5, R * 0.13 + 3); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 1.5; g.stroke(); g.restore();   // its mark: a white arrow
        // the fixed mark on the engine beside it
        const q = w.m, e = w.r * 1.09; g.save(); g.translate(X, Y); g.rotate(q); g.fillStyle = MG.guide && ok || G.ph === 'turn' && ok ? '#9fd08a' : G.ph === 'turn' ? '#e2552f' : '#e0b72a'; g.beginPath(); g.moveTo(e * U, 0); g.lineTo((e + 0.1) * U, -0.055 * U); g.lineTo((e + 0.1) * U, 0.055 * U); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 1.5; g.stroke(); g.restore();
        if (hot && G.ph === 'set') ring(w.x, w.y, w.r * 1.13, 0.014, '#ffffff');
      }
      if (!end && G.last !== 'gear') {
        const drag = G.h === 'last', W = G.ph === 'turn' ? G.W : [G.W[0], ...G.on], P = this.loop(W, G.ph === 'turn' ? [] : [[G.at[0], G.at[1], 0.05]]), belt = G.last === 'belt', path = () => { g.beginPath(); for (const [a, b] of P) g.lineTo(a * U, b * U); g.closePath(); };
        g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 0.08 * U; g.save(); g.translate(0.01 * U, 0.02 * U); path(); g.stroke(); g.restore(); g.strokeStyle = belt ? '#1b1c1e' : '#54575c'; g.lineWidth = 0.062 * U; path(); g.stroke(); g.strokeStyle = belt ? '#4b4e53' : '#d3d6d9'; g.lineWidth = (belt ? 0.02 : 0.04) * U; g.setLineDash(belt ? [0.02 * U, 0.02 * U] : [0.034 * U, 0.026 * U]); g.lineDashOffset = -run * G.W[0].r * U; path(); g.stroke(); g.setLineDash([]);
        if (G.ph === 'set') { const a = drag || G.hot === 'last'; disc(G.at[0], G.at[1], 0.06, a ? '#ffffff' : '#e0b72a'); disc(G.at[0], G.at[1], 0.035, '#1b1c1e'); if (!drag) K.text(this.word(), G.at[0] + 0.1, G.at[1], 0.1, '#e8e6e0', 'left'); }
      } else if (G.last === 'gear') { const [a, b] = G.ph === 'turn' ? this.goal() : G.at; if (G.ph === 'set') { const [c, d] = this.goal(); g.setLineDash([0.04 * U, 0.03 * U]); ring(c, d, 0.17, 0.014, '#e0b72a'); g.setLineDash([]); } disc(a + 0.015, b + 0.03, 0.18, 'rgba(0,0,0,0.4)'); g.save(); g.translate(a * U, b * U); g.rotate(-run * 1.2); mgTeeth(g, 0.165 * U, 14, 0.022 * U, '#b08d4a'); mgDisc(g, 0, 0, 0.166 * U, mgLathe(g, 0.17 * U, '#8f7134', '#e6cc8a')); mgDisc(g, 0, 0, 0.05 * U, '#2a2c2f'); g.restore(); if (G.ph === 'set') { ring(a, b, 0.21, 0.012, G.h === 'last' || G.hot === 'last' ? '#ffffff' : '#e0b72a'); K.text(this.word(), a, b + 0.28, 0.1, '#e8e6e0'); } }
      else { const [a, b] = G.ph === 'turn' ? [0, -0.02] : G.at, R = G.ph === 'turn' ? 0.7 : 0.26; g.globalAlpha = G.ph === 'turn' ? clamp(G.turn * 2, 0, 1) : 1; disc(a + 0.015, b + 0.03, R, 'rgba(0,0,0,0.45)'); disc(a, b, R, mgSheen(g, R * U, '#c3c7cb', '#5d6166')); ring(a, b, R * 0.8, R * 0.05, 'rgba(0,0,0,0.25)'); for (const q of mgRing(3, R * 0.88)) mgNut(g, (a + q[0]) * U, (b + q[1]) * U, 0.026 * U, 0.3, {st: 1}); g.globalAlpha = 1; if (G.ph === 'set') { ring(a, b, R * 1.08, 0.012, G.h === 'last' || G.hot === 'last' ? '#ffffff' : '#e0b72a'); K.text('cover', a, b + 0.36, 0.1, '#e8e6e0'); } }
      if (G.ph === 'set' && G.h !== 'last') { disc(x, y, 0.022, '#ffffff'); ring(x, y, 0.04, 0.01, 'rgba(0,0,0,0.6)'); }
    }
  },

  // ---- The first start. The engine's own voice (070) runs it: hold the key till it catches, let go, and then the same button is the gas
  fire: {
    tap: true, key: 0.5, aim: '', get verb() { return MG.g && MG.g.kick && MG.g.ph === 'off' ? 'Tap' : 'Hold'; }, get work() { const G = MG.g; return !G || G.ph !== 'run' ? G && G.ev ? 'power it up' : G && G.kick ? G.D.I.pull ? 'pull the cord' : 'kick it over' : 'turn the key, let go when it starts' : G.ev ? 'spin it' : 'give it some gas'; }, get btn() { const G = MG.g; return !G || G.ph !== 'run' ? G && G.ev ? 'Hold to power up' : G && G.kick ? G.D.I.pull ? 'Pull' : 'Kick' : 'Hold the key' : G.ev ? 'Spin it' : 'Gas'; },
    get good() { return MG.g && MG.g.ev ? 'It spins up without a whisper.' : 'It fired right up, and it idles like new.'; }, fair: 'It runs well. Not quite like new.', get bad() { const D = meWorst(); return ME_WHY[D.game || 'bolts'] || 'It shakes'; },
    start(D) {
      const I = D.I, M = MG.qs.slice(0, MG.si).map(meMean), low = M.filter(m => m < 0.6).length, C = CARS[rosterOf(MG.W.car).body];
      MG.g = {D, ev: I.ev, kick: I.kick, ph: 'off', t: 0, c: 0, need: 1.0 + Math.random() * 0.8, kicks: 0, want: 2 + (Math.random() < 0.5 ? 1 : 0), rpm: 0, load: 0, over: 0, oil: 0, L: meParts(I), shake: low ? 0.35 + 0.3 * low : 0, idle: I.E.idle || C.idle || 800, red: I.E.redline || C.redline || 6000, free: () => this.quiet()};
      mgSay(I.ev ? 'Everything is in. Hold to power it up.' : I.kick ? `Everything is in. ${I.pull ? 'Pull the cord' : 'Kick it over'}.` : 'Everything is in. Hold the key.');
    },
    // the voice is borrowed from the drive while this is on (eslTick, 070, leaves it alone while ESL.mg is this game's)
    voice() {
      const G = MG.g; if (!G || G.ev || !AU || !ESL || !ESL.ready || document.hidden) return;
      if (!G.vo) {
        const W = MG.W, r = rosterOf(W.car), pr = W.car.parts || {}, X = rvInfo(r.body, pr.engine, Number(pr.exhaust) || 0); if (!X || !X.p) return;
        G.vo = 1; ESL.sig = 'mg'; ESL.post({type: 'params', p: Object.assign({}, X.p, {idle: G.idle, redline: G.red, battery: 1, cold: 0})}); G.lvl = X.lvl || 1;
      }
      ESL.mg = G; ESL.g.gain.setTargetAtTime(0.85 * G.lvl, AU.c.currentTime, 0.05);
      ESL.post({type: 'ctl', mode: 'ext', rpmT: G.rpmT || 0, loadT: G.load, cutExt: false, boostExt: 0, off: G.ph !== 'run', missExt: G.shake * 0.5, keyOn: !!G.key, fireOk: !!G.hint, crankLoad: 0, mic: 'exhaust'});
    },
    quiet() { if (ESL && ESL.mg) { ESL.mg = null; ESL.post({type: 'ctl', off: true, keyOn: false, fireOk: false, missExt: 0}); } mgLoop('whir', 0); },
    step(dt, press, fresh) {
      const G = MG.g; G.t += dt; if (G.done) return mqEnd(G, dt, [G.over > 0.9 ? 0.7 : 1]);
      if (G.ev) {
        const top = G.ph === 'run' ? 1 : 0.62; G.rpm += ((press ? top : G.ph === 'run' ? 0.25 : 0) - G.rpm) * (1 - Math.exp(-dt * (press ? 1.5 : 2))); mgLoop('whir', G.rpm > 0.02 ? 0.03 + 0.09 * G.rpm : 0); meRate('whir', 0.2 + 1.9 * G.rpm);
        if (G.ph === 'off' && G.rpm > 0.5) { G.ph = 'run'; G.rt = 0; mgPlay('click', 0.3); mgSay(G.shake ? 'It turns, but it shakes.' : 'Smooth. Give it a spin.', !!G.shake); }
        if (G.ph === 'run') { G.rt += dt; if (G.rt > 3 && !press || G.rt > 6) G.done = 0.4; } return;
      }
      if (G.ph !== 'run') {
        let go = false; G.key = press; G.load = 0;
        if (G.kick) { if (G.since !== undefined) G.since += dt; if (press && fresh && !(G.since < 0.45)) { G.kicks++; G.since = 0; G.leg = 1; mgPlay('home', 0.3, 0, 0.8); padBuzz(0.6, 0.2, 90); } G.leg = Math.max(0, (G.leg || 0) - dt * 3); G.hint = G.kicks >= G.want; go = G.hint && G.since > 0.2; G.rpm += ((G.leg > 0.3 ? 420 : 0) - G.rpm) * (1 - Math.exp(-dt * 9)); if (!go && G.kicks && G.since > 0.6 && !G.told) { G.told = 1; mgSay('Nearly. Again.'); } }
        else { if (press) G.c += dt; else if (G.c && !G.told && G.rpm > 90) { G.told = 1; mgSay('Not yet: hold it until it catches.'); } G.rpm += ((press ? 210 + 40 * Math.sin(G.t * 24) : 0) - G.rpm) * (1 - Math.exp(-dt * 9)); G.hint = G.c > G.need - 0.25; go = G.c > G.need && press; if (press) { G.tick = (G.tick || 0) - dt; if (G.tick < 0) { padBuzz(0.35, 0.1, 60); G.tick = 0.14; } } }
        G.oil += ((G.rpm > 100 ? 0.35 : 0) - G.oil) * (1 - Math.exp(-dt * 1.5));
        if (go) { G.ph = 'run'; G.rt = 0; G.rpm = Math.max(G.rpm, 380); G.rpmT = G.idle * 1.5; padBuzz(0.8, 0.5, 160); mgSay(G.shake ? 'It runs, but it shakes.' : 'It runs! Let go, then give it some gas.', !!G.shake); }
        return;
      }
      G.rt += dt; if (!press) G.free1 = true; G.key = !G.free1 && !G.kick;
      if (!G.free1 && !G.kick) { G.over += dt; if (G.over > 0.9 && !G.ground) { G.ground = 1; mgPlay('crack', 0.5); mgPlay('panel', 0.4, 0.05, 1.8); padBuzz(1, 1, 200); mgSay('Let go of the key: it is already running.', true); } }
      if (press && fresh) G.free1 = true; const gas = press && G.free1 && G.rt > 0.3; G.load += ((gas ? 0.9 : 0) - G.load) * (1 - Math.exp(-dt * 14));
      const lump = G.shake ? G.idle * 0.16 * G.shake * (Math.sin(G.t * 9) + Math.sin(G.t * 23.7)) : 0, want = gas ? G.idle + (G.red - G.idle) * (0.72 - 0.25 * Math.min(1, G.shake)) : G.idle * (1 + 0.4 * Math.exp(-G.rt * 2.2)) + lump; G.rpmT = G.rpmT + (want - G.rpmT) * (1 - Math.exp(-dt * (gas ? 3.4 : 3))); G.rpm = G.rpmT; G.oil += (0.72 + 0.12 * Math.min(1, G.load) - G.oil) * (1 - Math.exp(-dt * 3));
      if (G.rt > 3.2 && !press || G.rt > 7) { G.load = 0; G.rpmT = G.idle; G.done = 0.35; }
    },
    info() { const G = MG.g; return G.ph !== 'run' ? G.kick && G.kicks ? `${G.D.I.pull ? 'pull' : 'kick'} ${G.kicks}` : 'not running yet' : 'running'; },
    draw(g) {
      const G = MG.g, K = mqKit(g), {rr, disc, ring, lin, poly, text, U} = K, I = G.D.I, run = G.ph === 'run'; if (MG.end) { G.load = 0; G.rpmT = G.idle; G.t += 1 / 60; if (G.ev) mgLoop('whir', 0.045); } this.voice();
      const amp = run && !G.ev ? 0.004 + 0.022 * G.shake + 0.004 * G.load : G.rpm > 60 && !G.ev ? 0.007 : G.ev ? 0.012 * G.shake * G.rpm : 0, f = run ? 38 : 22, ex = -0.52;
      g.save(); g.translate((ex + Math.sin(MG.t * f) * amp) * U, (Math.sin(MG.t * f * 1.3 + 1) * amp - 0.04) * U); g.rotate(Math.sin(MG.t * f * 0.5) * amp * 0.6); { const s = I.form === 'flat' ? 0.78 : 0.9; g.scale(s, s); } meEngine(g, K, I, G.L); g.restore();
      if (run && !G.ev) { const n = 7; for (let i = 0; i < n; i++) { const t = (MG.t * (0.8 + G.load) + i / n) % 1; g.globalAlpha = (1 - t) * (G.shake ? 0.34 : 0.13); disc(-1.5 - 0.12 * Math.sin(i * 3 + MG.t), 0.55 - t * 0.9, 0.05 + t * 0.14, G.shake ? '#4b4e53' : '#c9ccd0'); } g.globalAlpha = 1; }
      // the gauges, on a stand beside it: revs, oil pressure (or the motor's temperature), and the key
      const x = 1.02, y = -0.22, R = 0.44, k = G.ev ? G.rpm : clamp(G.rpm / (G.red * 1.12), 0, 1), A = v => Math.PI * (0.75 + 1.5 * v); rr(x - 0.55, y - 0.54, 1.1, 1.36, 0.08, 'rgba(12,14,16,0.88)'); disc(x, y, R, '#0b0c0d'); ring(x, y, R, 0.03, '#8d9197');
      g.lineWidth = 0.035 * U; if (!G.ev) { g.strokeStyle = '#b3452f'; g.beginPath(); g.arc(x * U, y * U, (R - 0.06) * U, A(1 / 1.12), A(1)); g.stroke(); } for (let i = 0; i <= 8; i++) { const a = A(i / 8); g.strokeStyle = '#d8d5ce'; g.lineWidth = 2; g.beginPath(); g.moveTo((x + Math.cos(a) * (R - 0.05)) * U, (y + Math.sin(a) * (R - 0.05)) * U); g.lineTo((x + Math.cos(a) * (R - 0.12)) * U, (y + Math.sin(a) * (R - 0.12)) * U); g.stroke(); }
      const a = A(k); g.strokeStyle = '#e2552f'; g.lineWidth = 0.022 * U; g.beginPath(); g.moveTo(x * U, y * U); g.lineTo((x + Math.cos(a) * (R - 0.09)) * U, (y + Math.sin(a) * (R - 0.09)) * U); g.stroke(); disc(x, y, 0.045, '#3b3e43'); text(G.ev ? 'motor' : `${Math.round(G.rpm / 50) * 50} rpm`, x, y + 0.27, 0.1, '#d8d5ce');
      if (!G.ev) { text('oil', x - 0.44, y + 0.6, 0.09, '#b8b4aa', 'left'); rr(x - 0.27, y + 0.57, 0.36, 0.06, 0.03, '#26282b'); rr(x - 0.27, y + 0.57, 0.36 * clamp(G.oil, 0.03, 1), 0.06, 0.03, G.oil > 0.25 ? '#9fd08a' : '#e2552f'); }
      const kx = x + (G.ev ? 0 : 0.33), ky = y + 0.62; if (G.kick) { g.save(); g.translate(kx * U, (ky - 0.08) * U); g.rotate(1.1 * (G.leg || 0)); rr(-0.02, 0, 0.04, 0.24, 0.02, '#c3c7cb'); rr(-0.02, 0.2, 0.15, 0.05, 0.02, '#17181a'); g.restore(); disc(kx, ky - 0.08, 0.04, '#8d9197'); }
      else { disc(kx, ky, 0.12, '#c3c7cb'); disc(kx, ky, 0.1, '#54575c'); g.save(); g.translate(kx * U, ky * U); g.rotate(run ? 0.8 : MG.was ? 1.4 : 0); rr(-0.016, -0.09, 0.032, 0.18, 0.01, '#17181a'); rr(-0.05, -0.03, 0.1, 0.06, 0.02, '#e0b72a'); g.restore(); }
    }
  }
};
// One more part for the bolts game: a rotary's end housing, with its long bolts all the way round
const ME_DRAW = {
  rotorEnd(g, R) {
    const shape = (k, f) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < 90; i++) { const a = i * Math.PI / 45, r = R * k * (1 + 0.1 * Math.cos(2 * a)); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); };
    shape(0.92, 'rgba(0,0,0,0.5)'); shape(0.88, mgSheen(g, R, '#aeb2b7', '#5d6166')); shape(0.52, '#3a3d41'); shape(0.5, mgSheen(g, R * 0.6, '#8d9197', '#4b4e53'));
    for (const p of mgRing(12, 0.39, 0.13)) mgDisc(g, p[0] * R, p[1] * R, R * 0.04, '#26282b'); mgDisc(g, 0, 0, R * 0.26, '#2a2c2f'); mgDisc(g, 0, 0, R * 0.21, mgLathe(g, R * 0.2, '#8d9197', '#e4e6e8')); mgDisc(g, 0, 0, R * 0.07, '#17181a');
    for (const p of mgRing(8, 0.68)) mgDisc(g, p[0] * R, p[1] * R, R * 0.125, '#7b7f85');
  }
};
