/* ---------- dyno and charts ---------- */
// The Dyno panel: what a car's engine, aero and gearing do with its build (every performance and cosmetic part) against
// the same car stock. Test Track: a "Dyno and charts" panel on each card (carCardHtml puts dynoCardHtml after the
// cosmetic mods), drawn the first time it opens and again whenever a part on that card changes. Career: Bill's Shop, for
// the car on the lift (crBill ends with dynoShopHtml), with that car's engine condition, oil, body and rust counted.
// Four tabs, each drawn on a 2D canvas sized to its box at the screen's pixel density:
//   Dyno      crank power and torque against rpm, idle to the limiter, nitrous (or the Insight's motor) dashed on top
//   Aero      downforce on each axle and the drag force against speed, and the share of the load on the front axle
//   Gearing   engine rpm against road speed in each gear (the sawtooth of flat-out shifts), the top speed in each gear
//             and the drag-limited top speed
//   Advanced  a flat-out run from a standstill (speed against time or distance), and the force at the driven wheels in
//             each gear against the drag and rolling resistance and the tires' grip
// Every figure comes from the game's own functions with the build loaded into CFG for a moment (applyCarDefaults,
// applyMods, applyCareerCar, then CFG put back, as carStats does): torqueCurve, camMul, turboMul (with S.boost, S.sc and
// S.camK set to where physics() lets them settle flat out, and put back after), nosArm, the ratios and final drive after
// gearSet and applyBox, the tire radius after the cosmetic wheels, CFG.dfF / dfR, dragMul and mRot. Nothing a drive
// uses is left changed. Not charted: the semi's trailer, Greta's rear motor (it runs on the X button), lag (boost is
// shown where it settles), heat and the horses (no engine).
const DYNO_UI = {tab: 'dyno', ax: 'time'};   // the tab last picked and the run chart's axis, for every panel while the page is open
const DYNO_TABS = [['dyno', 'Dyno'], ['aero', 'Aero'], ['gears', 'Gearing'], ['adv', 'Advanced']];
const DYC = {pw: '#f0a93a', tq: '#6cc0d8', ex: '#e2552f', lim: '#e2552f', front: '#6cc0d8', rear: '#f0a93a', drag: '#e2552f', share: '#95c46e',
  grip: '#95c46e', ink: '#eae2cf', dim: '#8c8170', grid: 'rgba(234,226,207,.07)', axis: 'rgba(234,226,207,.25)', bg: 'rgba(15,13,10,.92)'};
const dynoCanShow = id => !!CARS[id] && !CARS[id].horse && id !== 'trailer53' && id !== 'hauler18';

// Crank torque (Nm) at rpm, flat out and warm, for the build in CFG: the curve (torqueCurve), the cams (camMul, VTEC on
// its big cam above the switch point as it is under load), boost where it settles at full throttle (a turbo's share of
// full boost from its spool range, a supercharger's from the revs: what physics() drives S.boost and S.sc toward), the
// tune (tqMul), valve float on an engine with no limiter, and the engine's condition (health 0..1, as engTorque). An
// electric motor: full torque to its base speed, then constant power, and the governor at the top.
function dynoTq(rpm, health = 1) {
  const cond = 0.55 + 0.45 * health;
  if (CFG.electric) { const base = CFG.tqPeak || 7000; return CFG.peakTq * (CFG.tqMul || 1) * cond * (rpm <= base ? 1 : base / rpm) * (1 - clamp((rpm - (CFG.redline - 250)) / 250, 0, 1)); }
  S.boost = CFG.turbo ? clamp((rpm - CFG.spoolLo) / Math.max(1, CFG.spoolHi - CFG.spoolLo), 0, 1) : 0;
  S.sc = CFG.sc ? clamp((rpm - 600) / (CFG.redline * 0.75 - 600), 0, 1) : 0;
  S.camK = CFG.cam && CFG.cam.kind === 'vtec' && rpm > CFG.cam.rpm ? 1 : 0;
  const over = CFG.limiter === false ? clamp(1 - (rpm - CFG.float) / 250, 0, 1) : 1;
  return CFG.peakTq * (CFG.tqMul || 1) * cond * turboMul(1, rpm) * torqueCurve(rpm) * camMul(rpm) * over;
}
// What goes on top while you ask for it: the nitrous shot above its arming revs (nosTorque), and a hybrid's motor
// (imaTorque's full assist)
function dynoExtra(rpm) {
  let x = CFG.nosHp && rpm > nosArm() ? CFG.nosHp * 7121 / rpm : 0;
  const hy = CFG.hybrid;
  if (hy && rpm > 1000 && rpm < CFG.redline - 300) x += Math.min(hy.motorNm, hy.kW * 1000 / (Math.max(rpm, 800) * Math.PI / 30));
  return x;
}
// One build's figures, with it loaded into CFG (the caller puts CFG back). m: the mod set ({} is stock); car: a career
// car, for its condition
function dynoSetup(id, m, car) {
  applyCarDefaults(id, m.engine); applyMods(id, m);
  if (car) applyCareerCar(car);
  const EV = !!CFG.electric, h = car ? clamp((car.engine ?? 100) / 100, 0, 1) : 1, red = CFG.redline, idle = EV ? 0 : CFG.idle || 800;
  // The engine on the dyno, every 25 rpm plus the curve's own points (so the peaks land where they are)
  const at = new Set([idle, red]);
  for (let r = Math.ceil(idle / 25) * 25; r < red; r += 25) at.add(r);
  for (const r of [CFG.tqPeak, CFG.hpRpm, CFG.spoolLo, CFG.spoolHi, CFG.cam && CFG.cam.rpm, CFG.cam && CFG.cam.rpm + 1, CFG.nosHp ? nosArm() + 1 : 0, ...(CFG.curve || []).map(p => p[0])])
    if (r > idle && r < red) at.add(r);
  const eng = [...at].sort((a, b) => a - b).map(r => { const T = dynoTq(r, h); return [r, T, T * r * Math.PI / 30, dynoExtra(r)]; });
  const peak = i => eng.reduce((b, e) => e[i] > b[i] + 1e-9 ? e : b, eng[0]);
  // The driveline as physics() runs it: the ratios, how each kind of box couples and what it loses
  const kind = EV ? 'ev' : CFG.cvt ? 'cvt' : CFG.dct ? 'dct' : CFG.auto ? 'auto' : 'manual', C = CFG.cvt;
  const n = kind === 'ev' || kind === 'cvt' ? 1 : Object.keys(CFG.ratios).filter(k => +k > 0).length, r = CFG.r, fd = CFG.fd;
  const R = g => (kind === 'cvt' ? C.hi : CFG.ratios[g]) * fd;   // overall ratio in a gear (a CVT: its tallest)
  const kpm = ratio => ratio / r * 30 / Math.PI;                  // engine rpm per m/s of road speed through it
  const eff = kind === 'ev' ? 0.95 : DRIVE_EFF[kind] * (kind === 'manual' ? CFG.gearLoss || 1 : 1);
  const up = kind === 'auto' ? autoUpAt() : kind === 'dct' ? red - 250 : red;   // where it changes up flat out (autoShift); a manual at the redline
  const launch = CFG.autoClutch ? Math.min(3000, red * 0.6) : Math.min(CFG.tqPeak || 3500, red * 0.6), cvtPeak = C ? Math.min(CFG.hpRpm || red * 0.85, red - 450) : 0;
  const limK = rpm => EV ? 1 : 1 - clamp((rpm - (red - 150)) / 200, 0, 1);   // the soft limiter (engTorque)
  const hy = CFG.hybrid, assist = rpm => hy && (kind === 'manual' || kind === 'cvt') && rpm > 1000 && rpm < red - 300 ? Math.min(hy.motorNm, hy.kW * 1000 / (Math.max(rpm, 800) * Math.PI / 30)) : 0;
  // The force at the driven wheels flat out in gear g at v m/s, and the revs. slip: a manual's clutch slipping at its
  // launch revs below them (otherwise nothing below idle). Null past the limit.
  const wheel = (g, v, slip) => {
    let rpm, ratio = R(g), mult = 1;
    const w = v * kpm(ratio);
    if (kind === 'cvt') { const sh = v * kpm(fd), cr = sh > 1 ? clamp(cvtPeak / sh, C.hi, C.lo) : C.lo; ratio = cr * fd; rpm = Math.max(sh * cr, C.launch); }   // (cvtStep)
    else if (kind === 'auto') { const st = CFG.stallRpm || 2300; rpm = Math.max(w * CONV_SLIP, st * converterRev(w / st)); mult = converterMul(w / rpm); }   // the converter slips and multiplies
    else if (kind === 'dct') rpm = Math.max(w, 3000);   // its clutch slips at 3,000 pulling away
    else if (kind === 'ev') rpm = w;
    else { if (w < idle && !slip) return null; rpm = slip ? Math.max(w, launch) : w; }
    if ((kind === 'cvt' ? rpm : w) > red + 50) return null;
    return [(dynoTq(rpm, h) + assist(rpm)) * limK(rpm) * mult * eff * ratio / r, rpm];
  };
  const M = CFG.mass, mT = M + (CFG.mRot || 0), dm = CFG.dragMul || 1, dfF = CFG.dfF || 0, dfR = CFG.dfR || 0, wb = CFG.wb, cgH = CFG.cgH ?? 0.8;
  // (drag and rolling as physics() takes them off: a deceleration, so a force of that times the mass it moves)
  const res = v => mT * (0.15 + 0.00035 * dm * v * v);
  const eAx = v => CFG.eAxle ? Math.min(CFG.eAxle.wheelNm / r, CFG.eAxle.kW * 1000 / Math.max(v, 2), CFG.muF * M * 9.81 * CFG.b / wb) : 0;   // the ZR1X's front motor
  const best = (v, slip) => { let F = -1, g0 = 0, rpm = 0; for (let g = 1; g <= n; g++) { const f = wheel(g, v, slip); if (f && f[0] > F) { F = f[0]; g0 = g; rpm = f[1]; } } return {F: F + eAx(v), g: g0, rpm}; };
  // Top speed: where the most any gear can push falls below the drag and rolling, or the limiter in top gear
  let vTop = 0, gTop = 1, rpmTop = 0;
  const topScan = (v0, v1, dv) => { for (let v = v0; v < v1; v += dv) { const b = best(v, true); if (!b.g || b.F < res(v)) return; vTop = v; gTop = b.g; rpmTop = b.rpm; } };
  topScan(0.25, 200, 0.25); topScan(vTop + 0.02, vTop + 0.25, 0.02);   // (coarse, then the last step finely)
  // The tires' drive grip (the physics' traction cap), with weight moving back as it accelerates and any downforce
  const gripK = CFG.muR * LONG_MU * (CFG.tractionMul || 1) * launchBite(), drv = CFG.drive;
  const grip = (v, acc) => gripK * (drv === 'awd' ? M * 9.81 + (dfF + dfR) * v * v
    : drv === 'front' ? Math.max(0, M * (9.81 * CFG.b - Math.max(0, acc) * cgH) / wb) + dfF * v * v : M * Math.min(9.81, (9.81 * CFG.a + Math.max(0, acc) * cgH) / wb) + dfR * v * v);
  // A flat-out run from a standstill, as carStats runs one but on the curve above: shifts take their time (a manual's
  // drive gone, an automatic's dipped), each gear changed where the box changes it flat out
  const shiftT = kind === 'manual' ? CFG.shiftTime || 0.3 : kind === 'auto' ? autoShiftTime() : kind === 'dct' ? 0.1 : 0, dip = kind === 'auto' ? AUTO_DIP : kind === 'dct' ? 0.85 : 0;
  const run = [[0, 0, 0]];
  let v = 0, x = 0, t = 0, g = 1, sh = 0, acc = 0;
  for (let i = 1; i <= 6000; i++) {
    const dt = 0.01, f = wheel(g, v, true), shifting = sh > 0;
    const F = Math.min((f ? f[0] : 0) * (shifting ? dip : 1), grip(v, acc)) + eAx(v);
    acc = F / mT - (0.15 + 0.00035 * dm * v * v);
    v = Math.max(0, v + acc * dt); x += v * dt; t += dt; sh -= dt;
    if (g < n && sh <= 0 && v * kpm(R(g)) > (kind === 'manual' ? red - 150 : up)) { g++; sh = shiftT; }
    if (i % 5 === 0) run.push([t, v, x]);
    if (t > 5 && acc < 0.01 && !shifting && sh <= 0) break;   // topped out (not just mid-shift)
  }
  // The pull in each gear against speed (a manual from idle, the others from a standstill)
  const tract = [];
  for (let gg = 1; gg <= n; gg++) {
    const k = kpm(R(gg)), v0 = kind === 'manual' ? idle / k : 0, v1 = (red + 50) / k, pts = [];
    for (let j = 0; j <= 80; j++) { const vv = v0 + (v1 - v0) * j / 80, f = wheel(gg, vv, false); if (f) pts.push([vv, f[0] + eAx(vv)]); }
    tract.push(pts);
  }
  const lat = Math.min(CFG.muF, CFG.muR) * 0.93 * (1 - (CFG.llt || 0) * 0.25);   // carStats' skidpad figure
  return {
    EV, kind, idle, red, h, limiter: CFG.limiter !== false, eng, pT: peak(1), pP: peak(2), extra: eng.some(e => e[3] > 0),
    nosHp: CFG.nosHp || 0, nosArm: nosArm(), hybrid: !!hy, turbo: !!CFG.turbo, sc: !!CFG.sc, stockTurbo: !!CFG.stockTurbo, spoolHi: CFG.spoolHi, boostPsi: CFG.boostPsi || 0,
    engName: (ENGINES[CFG.engineKey] || {}).name || '', boxName: boxName(id, CFG.box), eff,
    n, ratios: Array.from({length: n}, (_, i) => R(i + 1)), fd, r, up, stall: CFG.stallRpm || 2300, cvt: C ? {lo: C.lo * fd, hi: C.hi * fd, launch: C.launch, peak: cvtPeak} : null,
    vGear: Array.from({length: n}, (_, i) => red / kpm(R(i + 1))), vTop, gTop, onLimit: rpmTop > red - (EV ? 260 : 160),
    aero: {dfF, dfR, M, mT, dm, a: CFG.a, b: CFG.b, wb, lat, gripK, drv}, run, tract,
    pull: Array.from({length: 481}, (_, i) => best(i * 0.25, true)), shiftT   // (the hardest pull every 0.25 m/s, for the rivals: 401)
  };
}
// Both builds' figures (cached: the same build gives the same charts), with CFG, the speedometer text and the three
// boost and cam fields of S put back exactly as they were
const DYNO_CACHE = new Map();
function dynoData(id, m, car) {
  const key = id + '|' + JSON.stringify(m || {}) + '|' + (car ? [car.engine, car.oil, car.body, car.rust].join() : '');
  if (DYNO_CACHE.has(key)) return DYNO_CACHE.get(key);
  const snap = Object.assign({}, CFG), keepNext = $('next').textContent, keepS = ['boost', 'sc', 'camK'].map(k => [k, k in S, S[k]]);
  let D;
  try { D = {s: DYNO_CACHE.get(id + '|stock') || dynoSetup(id, {}, null), c: dynoSetup(id, m || {}, car)}; }
  finally {
    for (const k of Object.keys(CFG)) if (!(k in snap)) delete CFG[k];
    Object.assign(CFG, snap); $('next').textContent = keepNext;
    for (const [k, had, val] of keepS) if (had) S[k] = val; else delete S[k];
  }
  if (DYNO_CACHE.size > 80) DYNO_CACHE.clear();
  DYNO_CACHE.set(id + '|stock', D.s); DYNO_CACHE.set(key, D);
  return D;
}

// ---- Units and numbers ----
function dynoUnits() {
  return UNITS === 'kph'
    ? {P: w => w / 1000, Pu: 'kW', T: n => n, Tu: 'Nm', V: v => v * 3.6, Vu: 'km/h', F: f => f, Fu: 'N', X: x => x, Xu: 'm', L: m => m * 1000, Lu: 'mm',
       v60: 100 / 3.6, v60n: '0-100 km/h', v100: 160 / 3.6, v100n: '0-160 km/h', ref: 160 / 3.6, refn: '160 km/h'}
    : {P: w => w / 745.7, Pu: 'hp', T: n => n * 0.737562, Tu: 'lb-ft', V: v => v * 2.23694, Vu: 'mph', F: f => f * 0.224809, Fu: 'lbf', X: x => x * 3.28084, Xu: 'ft', L: m => m / 0.0254, Lu: 'in',
       v60: 26.8224, v60n: '0-60 mph', v100: 44.704, v100n: '0-100 mph', ref: 44.704, refn: '100 mph'};
}
const dyN = (v, d = 0) => Number.isFinite(v) ? (+v).toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d}) : '—';
const dyOrd = g => g + (g % 100 >= 11 && g % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][g % 10] || 'th');
// When a run first reaches speed v (by time, or by distance): interpolated between its samples, null if it never does
function dyCross(run, v, col = 0) {
  for (let i = 1; i < run.length; i++) if (run[i][1] >= v) { const a = run[i - 1], b = run[i], k = (v - a[1]) / Math.max(1e-9, b[1] - a[1]); return a[col] + (b[col] - a[col]) * k; }
  return null;
}
// The run's time and speed at a distance
function dyAtX(run, x) {
  for (let i = 1; i < run.length; i++) if (run[i][2] >= x) { const a = run[i - 1], b = run[i], k = (x - a[2]) / Math.max(1e-9, b[2] - a[2]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  return null;
}
// A tidy step (1, 2, 2.5 or 5 times a power of ten) at least raw
function dyStep(raw) { const mag = 10 ** Math.floor(Math.log10(raw)), f = raw / mag; return (f <= 1.0001 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag; }
// An axis from lo to hi on whole steps, about n divisions; or exactly k divisions (a right-hand axis on the left one's grid)
function dyAxis(lo, hi, n, k) {
  if (!(hi > lo)) hi = lo + 1;
  if (k) {
    let s = dyStep((hi - lo) / k), mn = Math.floor(lo / s) * s;
    for (let i = 0; i < 8 && mn + s * k < hi - 1e-9; i++) { s = dyStep(s * 1.01); mn = Math.floor(lo / s) * s; }
    return {min: mn, max: mn + s * k, step: s};
  }
  const s = dyStep((hi - lo) / n);
  return {min: Math.floor(lo / s + 1e-9) * s, max: Math.ceil(hi / s - 1e-9) * s, step: s};
}
// An x axis over exactly lo..hi, ticks on tidy steps inside it
const dyXAxis = (lo, hi, n) => ({min: lo, max: hi > lo ? hi : lo + 1, step: dyStep((hi - lo || 1) / n)});
const dyTicks = a => { const out = []; for (let v = Math.ceil(a.min / a.step - 1e-9) * a.step; v <= a.max + a.step * 1e-6; v += a.step) out.push(+v.toFixed(9)); return out; };
const dyFmt = (v, step) => Math.abs(v) >= 10000 && step >= 1000 ? dyN(v / 1000, step % 1000 ? 1 : 0) + 'k' : dyN(v, step < 0.1 ? 2 : step < 1 ? 1 : 0);
// A line's value at x (its points in rising x), null outside it
function dyAt(pts, x) {
  if (!pts.length || x < pts[0][0] || x > pts[pts.length - 1][0]) return null;
  for (let i = 1; i < pts.length; i++) if (pts[i][0] >= x) { const a = pts[i - 1], b = pts[i]; return b[0] - a[0] < 1e-9 ? b[1] : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
  return pts[pts.length - 1][1];
}

// ---- The charts: a spec (axes, lines, marks) drawn on a canvas at the screen's pixel density ----
// P: {x, y, y2?: axes {min, max, step, unit}; series: [{pts, col, w, dash, a, y2, label, hov(v) for the readout}];
// vl / hl: lines across ({x or y, col, dash, label, row}); bands: [{x0, x1, col}]; marks: [{x, y, y2, col, label, dot}];
// xf(x): the readout's x}. cv._hx: where the pointer (or the arrow keys) put the readout, in x units.
function dyPlot(cv) {
  const P = cv._P, W = cv.clientWidth, H = cv.clientHeight;
  if (!P || W < 60 || H < 60) return;
  const dpr = Math.min(3, window.devicePixelRatio || 1), bw = Math.round(W * dpr), bh = Math.round(H * dpr);
  if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  g.font = '10px "IBM Plex Mono", ui-monospace, Menlo, monospace'; g.lineJoin = 'round'; g.lineCap = 'round';
  const yT = dyTicks(P.y), y2T = P.y2 ? dyTicks(P.y2) : [], xT = dyTicks(P.x), tw = s => g.measureText(s).width;
  const L = Math.ceil(8 + Math.max(tw(P.x.unit) - 4, ...yT.map(v => tw(dyFmt(v, P.y.step))))), Rm = P.y2 ? Math.ceil(8 + Math.max(...y2T.map(v => tw(dyFmt(v, P.y2.step))))) : 10;
  const T = 18, B = 20, pw = W - L - Rm, ph = H - T - B;
  if (pw < 40 || ph < 30) return;
  const X = x => L + (x - P.x.min) / (P.x.max - P.x.min) * pw;
  const Y = (y, a) => T + ph - (y - a.min) / (a.max - a.min) * ph;
  cv._lay = {L, pw};
  const outline = (s, x, y, col) => { g.lineWidth = 3; g.strokeStyle = DYC.bg; g.setLineDash([]); g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };
  // Bands, the grid, the axes and their figures
  for (const b of P.bands || []) { g.fillStyle = b.col; g.fillRect(X(Math.max(b.x0, P.x.min)), T, X(Math.min(b.x1, P.x.max)) - X(Math.max(b.x0, P.x.min)), ph); }
  g.strokeStyle = DYC.grid; g.lineWidth = 1; g.setLineDash([]); g.beginPath();
  for (const v of yT) { const y = Math.round(Y(v, P.y)) + 0.5; g.moveTo(L, y); g.lineTo(L + pw, y); }
  for (const v of xT) { const x = Math.round(X(v)) + 0.5; g.moveTo(x, T); g.lineTo(x, T + ph); }
  g.stroke();
  g.strokeStyle = DYC.axis; g.beginPath(); g.moveTo(L + 0.5, T); g.lineTo(L + 0.5, T + ph + 0.5); g.lineTo(L + pw, T + ph + 0.5);
  if (P.y2) { g.moveTo(L + pw + 0.5, T); g.lineTo(L + pw + 0.5, T + ph + 0.5); }
  g.stroke();
  g.fillStyle = DYC.dim; g.textBaseline = 'middle'; g.textAlign = 'right';
  for (const v of yT) g.fillText(dyFmt(v, P.y.step), L - 4, Y(v, P.y));
  if (P.y2) { g.textAlign = 'left'; for (const v of y2T) g.fillText(dyFmt(v, P.y2.step), L + pw + 4, Y(v, P.y2)); }
  g.textAlign = 'center'; g.textBaseline = 'top';
  let lastR = L - 2;
  for (const v of xT) { const s = dyFmt(v, P.x.step), x = clamp(X(v), L + tw(s) / 2, L + pw - tw(s) / 2); if (x - tw(s) / 2 < lastR + 6) continue; g.fillText(s, x, T + ph + 5); lastR = x + tw(s) / 2; }
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left'; g.fillStyle = P.y.col || DYC.dim; g.fillText(P.y.unit, 4, 11);
  if (P.y2) { g.textAlign = 'right'; g.fillStyle = P.y2.col || DYC.dim; g.fillText(P.y2.unit, W - 4, 11); }
  g.textAlign = 'right'; g.textBaseline = 'top'; g.fillStyle = DYC.dim; g.fillText(P.x.unit, L - 4, T + ph + 5);
  // Lines across, then the data, kept inside the plot
  g.save(); g.beginPath(); g.rect(L, T, pw, ph); g.clip();
  for (const l of P.vl || []) { const x = Math.round(X(l.x)) + 0.5; g.strokeStyle = l.col; g.lineWidth = l.w || 1.2; g.setLineDash(l.dash || []); g.beginPath(); g.moveTo(x, T); g.lineTo(x, T + ph); g.stroke(); }
  for (const l of P.hl || []) { const y = Math.round(Y(l.y, l.y2 ? P.y2 : P.y)) + 0.5; g.strokeStyle = l.col; g.lineWidth = l.w || 1.2; g.setLineDash(l.dash || []); g.beginPath(); g.moveTo(L, y); g.lineTo(L + pw, y); g.stroke(); }
  for (const s of P.series) {
    const a = s.y2 ? P.y2 : P.y;
    g.globalAlpha = s.a ?? 1; g.strokeStyle = s.col; g.lineWidth = s.w || 2; g.setLineDash(s.dash || []); g.beginPath();
    let pen = false;
    for (const p of s.pts) { if (!p) { pen = false; continue; } const x = X(p[0]), y = Y(p[1], a); if (pen) g.lineTo(x, y); else g.moveTo(x, y); pen = true; }
    g.stroke();
  }
  g.globalAlpha = 1; g.restore(); g.setLineDash([]);
  // The lines' labels, the marks (peaks, gear numbers) and their labels
  g.textBaseline = 'alphabetic';
  for (const l of P.vl || []) if (l.label && l.x >= P.x.min && l.x <= P.x.max) {
    const x = X(l.x), w = tw(l.label), right = x + 4 + w < L + pw;
    g.textAlign = right ? 'left' : 'right'; outline(l.label, right ? x + 4 : x - 4, T + 11 + 12 * (l.row || 0), l.col);
  }
  for (const l of P.hl || []) if (l.label) { const y = Y(l.y, l.y2 ? P.y2 : P.y); g.textAlign = 'left'; outline(l.label, L + 4, y > T + 14 ? y - 4 : y + 12, l.col); }   // (at the left: the right end is where the top speed's label goes)
  for (const k of P.marks || []) {
    const x = X(k.x), y = Y(k.y, k.y2 ? P.y2 : P.y);
    if (x < L - 1 || x > L + pw + 1) continue;
    if (k.dot !== false) { g.fillStyle = k.col; g.strokeStyle = DYC.bg; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill(); g.stroke(); }
    if (!k.label) continue;
    const w = tw(k.label), lx = clamp(x - w / 2, L + 2, L + pw - 2 - w), ly = k.below || y - 7 < T + 9 ? y + 15 : y - 7;
    g.textAlign = 'left'; outline(k.label, lx, Math.min(ly, T + ph - 3), k.col);
  }
  // The readout: a line at the pointer and every labelled line's value there
  if (cv._hx != null) {
    const hx = clamp(cv._hx, P.x.min, P.x.max), x = Math.round(X(hx)) + 0.5, rows = [[P.xf ? P.xf(hx) : dyN(hx), DYC.ink]];
    g.strokeStyle = 'rgba(234,226,207,.45)'; g.lineWidth = 1; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x, T); g.lineTo(x, T + ph); g.stroke(); g.setLineDash([]);
    for (const s of P.series) {
      if (!s.hov) continue;
      const v = dyAt(s.pts, hx);
      if (v == null) continue;
      rows.push([s.label + ' ' + s.hov(v), s.col]);
      g.fillStyle = s.col; g.beginPath(); g.arc(x, Y(v, s.y2 ? P.y2 : P.y), 2.6, 0, Math.PI * 2); g.fill();
    }
    const bw2 = Math.max(...rows.map(r => tw(r[0]))) + 12, bh2 = rows.length * 13 + 6, bx = x + 8 + bw2 < L + pw ? x + 8 : Math.max(L + 2, x - 8 - bw2);
    g.fillStyle = DYC.bg; g.strokeStyle = DYC.axis; g.fillRect(bx, T + 4, bw2, bh2); g.strokeRect(bx + 0.5, T + 4.5, bw2 - 1, bh2 - 1);
    g.textAlign = 'left'; g.textBaseline = 'top';
    rows.forEach(([s, col], i) => { g.fillStyle = col; g.fillText(s, bx + 6, T + 8 + i * 13); });
  }
}
// A legend entry: a short line drawn like the series
const dyLeg = (col, label, dash, a = 1) => `<span><i style="border-top:2px ${dash ? (dash[0] <= 2 ? 'dotted' : 'dashed') : 'solid'} ${col};opacity:${a}"></i>${label}</span>`;
// A figure row: label, stock, yours, yours green when better and red when worse (more is better unless lowerBetter)
function dyRow(label, s, c, fmt, lowerBetter) {
  const d = Number.isFinite(s) && Number.isFinite(c) ? c - s : NaN, same = !Number.isFinite(d) || Math.abs(d) < Math.max(1e-6, Math.abs(s) * 0.002);
  const cls = same || lowerBetter === null ? '' : (d > 0) !== !!lowerBetter ? 'up' : 'dn';   // (null: neither way is better)
  return `<tr><td>${label}</td><td>${fmt(s)}</td><td class="${cls}">${fmt(c)}</td></tr>`;
}
const dyTable = rows => `<table class="dy-tab"><tr><th></th><th>STOCK</th><th>YOURS</th></tr>${rows.join('')}</table>`;
const dySame = (D) => Math.abs(D.s.pP[2] - D.c.pP[2]) < 1 && Math.abs(D.s.pT[1] - D.c.pT[1]) < 0.1 && D.s.red === D.c.red && !D.c.extra;

// ---- The four tabs: each gives its charts and its figures ----
const DYNO_VIEWS = {
  // Power and torque at the crank against rpm, both builds; the peaks, the limiter and its soft cut
  dyno(D, U, st) {
    const s = D.s, c = D.c, pw = e => U.P(e[2]), tq = e => U.T(e[1]), same = dySame(D);
    const pwX = e => U.P((e[1] + e[3]) * e[0] * Math.PI / 30), tqX = e => U.T(e[1] + e[3]);
    const maxP = Math.max(...[s, c].flatMap(d => d.eng.map(pwX))), maxT = Math.max(...[s, c].flatMap(d => d.eng.map(tqX)));
    const y = dyAxis(0, maxP * 1.12, 5), y2 = dyAxis(0, maxT * 1.12, 0, Math.round((y.max - y.min) / y.step));
    const x = dyXAxis(Math.min(s.idle, c.idle), Math.max(s.red, c.red) * 1.03 + 100, 6);
    const line = (d, f) => d.eng.map(e => [e[0], f(e)]), fP = v => dyN(v) + ' ' + U.Pu, fT = v => dyN(v) + ' ' + U.Tu;
    const exName = c.nosHp && c.hybrid ? 'With nitrous and motor' : c.nosHp ? 'With nitrous' : 'With the motor';
    const xs = c.eng.filter(e => e[3] > 0);
    const series = (same ? [] : [
      {pts: line(s, pw), col: DYC.pw, w: 1.4, dash: [6, 4], a: 0.55, label: 'Stock', hov: fP},
      {pts: line(s, tq), col: DYC.tq, w: 1.4, dash: [6, 4], a: 0.55, y2: true, label: 'Stock', hov: fT}]).concat(
      c.extra ? [{pts: xs.map(e => [e[0], pwX(e)]), col: DYC.ex, w: 1.6, dash: [2, 4], label: exName, hov: fP},
                 {pts: xs.map(e => [e[0], tqX(e)]), col: DYC.ex, w: 1.2, dash: [2, 4], a: 0.7, y2: true}] : [],
      [{pts: line(c, pw), col: DYC.pw, w: 2.2, label: 'Power', hov: fP}, {pts: line(c, tq), col: DYC.tq, w: 2.2, y2: true, label: 'Torque', hov: fT}]);
    const cut = c.EV ? [c.red - 250, c.red] : [c.red - 150, c.red];
    const P = {x: Object.assign(x, {unit: 'rpm'}), y: Object.assign(y, {unit: U.Pu, col: DYC.pw}), y2: Object.assign(y2, {unit: U.Tu, col: DYC.tq}), series,
      bands: [{x0: cut[0], x1: cut[1], col: 'rgba(226,85,47,.12)'}],
      vl: [{x: c.red, col: DYC.lim, label: c.EV ? 'governor' : c.limiter ? 'limiter' : 'redline'}].concat(s.red !== c.red ? [{x: s.red, col: DYC.dim, dash: [3, 3], label: 'stock', row: 1}] : []),
      marks: [{x: c.pP[0], y: pw(c.pP), col: DYC.pw, label: `${dyN(pw(c.pP))} ${U.Pu} @ ${dyN(c.pP[0])}`},
              {x: c.pT[0], y: tq(c.pT), y2: true, col: DYC.tq, label: `${dyN(tq(c.pT))} ${U.Tu} @ ${dyN(c.pT[0])}`, below: true}],
      xf: v => dyN(v) + ' rpm'};
    const leg = dyLeg(DYC.pw, 'Power') + dyLeg(DYC.tq, 'Torque') + (same ? '' : dyLeg(DYC.dim, 'Stock (dashed)', [6, 4])) + (c.extra ? dyLeg(DYC.ex, exName, [2, 4]) : '') + dyLeg(DYC.lim, c.EV ? 'Governor' : 'Limiter');
    const pk = (d, v, u) => `${dyN(v)} ${u} @ ${dyN(d)}`;
    const notes = [];
    if (c.turbo) notes.push(c.stockTurbo ? `Factory turbo${c.sc ? ' with a supercharger below it' : ''}: full boost from ${dyN(c.spoolHi)} rpm, shown where it settles flat out (the lag is not).` : `Turbo${c.sc ? ' and supercharger' : ''}: full boost from ${dyN(c.spoolHi)} rpm, shown where it settles flat out (the lag is not).`);
    else if (c.sc) notes.push('Supercharger: boost climbs with the revs, no lag.');
    if (c.nosHp) notes.push(`Nitrous: a ${c.nosHp} hp shot above ${dyN(c.nosArm)} rpm, dashed.`);
    if (c.hybrid) notes.push('The hybrid motor fills in under full throttle, dashed.');
    if (tierOf(st.m.flywheel)) notes.push('A lighter flywheel makes it rev quicker; it does not change the curve.');
    if (st.car) notes.push(`Yours with its engine at ${Math.round(st.car.engine)}% and its oil as it is; stock is a new one.`);
    return {charts: [{P, leg, title: 'Crank power and torque', alt: `Dyno chart: ${pk(c.pP[0], pw(c.pP), U.Pu)} and ${pk(c.pT[0], tq(c.pT), U.Tu)}${same ? '' : `, stock ${pk(s.pP[0], pw(s.pP), U.Pu)}`}`}],
      html: dyTable([
        dyRow('Peak power', pw(s.pP), pw(c.pP), v => dyN(v) + ' ' + U.Pu),
        `<tr><td>at</td><td>${dyN(s.pP[0])} rpm</td><td>${dyN(c.pP[0])} rpm</td></tr>`,
        dyRow('Peak torque', tq(s.pT), tq(c.pT), v => dyN(v) + ' ' + U.Tu),
        `<tr><td>at</td><td>${dyN(s.pT[0])} rpm</td><td>${dyN(c.pT[0])} rpm</td></tr>`,
        dyRow('At the wheels', pw(s.pP) * s.eff, pw(c.pP) * c.eff, v => dyN(v) + ' ' + U.Pu),
        dyRow(c.EV ? 'Governor' : 'Limiter', s.red, c.red, v => dyN(v) + ' rpm')]) +
        `<p class="dy-note">${[c.engName, c.boxName + ` (${Math.round(c.eff * 100)}% to the wheels)`].filter(Boolean).join(' · ')}${notes.length ? '<br>' + notes.join(' ') : ''}</p>`};
  },
  // Downforce on each axle and the drag against speed; the front axle's share of the load on the right
  aero(D, U, st) {
    const s = D.s, c = D.c, vmax = Math.max(s.vTop, c.vTop, 20) * 1.05, N = 60, vs = Array.from({length: N + 1}, (_, i) => vmax * i / N);
    const fF = A => v => A.dfF * v * v, fR = A => v => A.dfR * v * v, fD = A => v => A.mT * 0.00035 * A.dm * v * v;
    const share = A => v => (A.M * 9.81 * A.b / A.wb + A.dfF * v * v) / (A.M * 9.81 + (A.dfF + A.dfR) * v * v) * 100;
    const ln = f => vs.map(v => [U.V(v), f(v)]), lnF = f => vs.map(v => [U.V(v), U.F(f(v))]);
    const sA = s.aero, cA = c.aero, dfS = Math.abs(sA.dfF) + Math.abs(sA.dfR) > 1e-6, dfC = Math.abs(cA.dfF) + Math.abs(cA.dfR) > 1e-6;
    const vals = [...lnF(fD(cA)), ...lnF(fD(sA)), ...lnF(fF(cA)), ...lnF(fR(cA)), ...lnF(fF(sA)), ...lnF(fR(sA))].map(p => p[1]);
    const y = dyAxis(Math.min(0, ...vals), Math.max(...vals) * 1.1, 5), k = Math.round((y.max - y.min) / y.step);
    const sh = [...ln(share(cA)), ...ln(share(sA))].map(p => p[1]), y2 = dyAxis(Math.min(...sh) - 3, Math.max(...sh) + 3, 0, k);
    const fN = v => dyN(v) + ' ' + U.Fu, fPc = v => dyN(v, 1) + '%';
    const series = [
      {pts: lnF(fD(sA)), col: DYC.drag, w: 1.4, dash: [6, 4], a: 0.55, label: 'Stock drag', hov: fN},
      {pts: ln(share(sA)), col: DYC.share, w: 1.2, dash: [6, 4], a: 0.5, y2: true}]
      .concat(dfS ? [{pts: lnF(fF(sA)), col: DYC.front, w: 1.4, dash: [6, 4], a: 0.55}, {pts: lnF(fR(sA)), col: DYC.rear, w: 1.4, dash: [6, 4], a: 0.55}] : [],
        [{pts: lnF(fD(cA)), col: DYC.drag, w: 2.2, label: 'Drag', hov: fN}, {pts: ln(share(cA)), col: DYC.share, w: 1.6, y2: true, label: 'Front load', hov: fPc}],
        dfC ? [{pts: lnF(fF(cA)), col: DYC.front, w: 2.2, label: 'Front downforce', hov: fN}, {pts: lnF(fR(cA)), col: DYC.rear, w: 2.2, label: 'Rear downforce', hov: fN}] : []);
    const P = {x: Object.assign(dyXAxis(0, U.V(vmax), 6), {unit: U.Vu}), y: Object.assign(y, {unit: U.Fu}), y2: Object.assign(y2, {unit: 'front %', col: DYC.share}), series,
      hl: y.min < 0 ? [{y: 0, col: DYC.axis}] : [],
      vl: [{x: U.V(c.vTop), col: DYC.pw, dash: [4, 3], label: 'top ' + dyN(U.V(c.vTop))}].concat(Math.abs(s.vTop - c.vTop) > 0.3 ? [{x: U.V(s.vTop), col: DYC.dim, dash: [3, 3], label: 'stock', row: 1}] : []),
      xf: v => dyN(v) + ' ' + U.Vu};
    const V = U.ref, lat = (A) => A.lat * Math.min(Math.max(0.05, 1 + A.dfF * V * V / (A.M * 9.81 * A.b / A.wb)) ** 0.8, Math.max(0.05, 1 + A.dfR * V * V / (A.M * 9.81 * A.a / A.wb)) ** 0.8);
    const tot = A => (A.dfF + A.dfR) * V * V, bal = dfC && Math.abs(cA.dfF + cA.dfR) > 1e-6 ? cA.dfF / (cA.dfF + cA.dfR) * 100 : null;
    const leg = (dfC ? dyLeg(DYC.front, 'Front downforce') + dyLeg(DYC.rear, 'Rear downforce') : '') + dyLeg(DYC.drag, 'Drag') + dyLeg(DYC.share, 'Front axle share of the load') + dyLeg(DYC.dim, 'Stock (dashed)', [6, 4]);
    return {charts: [{P, leg, title: 'Downforce and drag', alt: `Aero chart: at ${U.refn} ${dyN(U.F(cA.dfF * V * V))} ${U.Fu} front and ${dyN(U.F(cA.dfR * V * V))} ${U.Fu} rear downforce, ${dyN(U.F(fD(cA)(V)))} ${U.Fu} drag`}],
      html: dyTable([
        dyRow(`Downforce, front, ${U.refn}`, U.F(sA.dfF * V * V), U.F(cA.dfF * V * V), fN),
        dyRow(`Downforce, rear`, U.F(sA.dfR * V * V), U.F(cA.dfR * V * V), fN),
        dyRow(`Drag, ${U.refn}`, U.F(fD(sA)(V)), U.F(fD(cA)(V)), fN, true),
        dyRow('Front axle load, standing', share(sA)(0), share(cA)(0), fPc, null),
        dyRow(`Front axle load, ${U.refn}`, share(sA)(V), share(cA)(V), fPc, null),
        dyRow(`Cornering grip, ${U.refn}`, lat(sA), lat(cA), v => v.toFixed(2) + ' g'),
        dyRow('Top speed', U.V(s.vTop), U.V(c.vTop), v => dyN(v) + ' ' + U.Vu)]) +
        `<p class="dy-note">${dfC ? `Aero balance: ${bal == null ? 'no net downforce' : dyN(bal) + '% of the downforce on the front'}, ${dyN(U.F(tot(cA)))} ${U.Fu} in all at ${U.refn}. ` : ''}` +
        `${dfC && cA.dfF < 0 ? 'The front is lifted: the rear aero levers load off the nose, and the front tires grip less at speed. ' : ''}` +
        'Stock bodies have no lift or downforce in the game; their drag is the shape of the car.</p>'};
  },
  // Engine rpm against road speed: the sawtooth of flat-out shifts, every gear to its redline
  gears(D, U, st) {
    const s = D.s, c = D.c;
    const vEnd = d => Math.max(d.cvt ? d.red / (d.cvt.hi / d.r * 30 / Math.PI) : d.vGear[d.n - 1], d.vTop);
    // (to the last gear's redline speed, but not far past the top speed: tall overdrives run off the side)
    const vmax = Math.min(Math.max(vEnd(s), vEnd(c)) * 1.04, Math.max(s.vTop, c.vTop) * 1.3), kpm = (d, ratio) => ratio / d.r * 30 / Math.PI;
    // rpm at v in gear g as the box drives it flat out (an automatic's converter and a dual-clutch's launch, a CVT's belt)
    const rpmAt = (d, g, v) => {
      if (d.cvt) { const w = v / d.r * 30 / Math.PI; return Math.max(clamp(d.cvt.peak, w * d.cvt.hi, w * d.cvt.lo), d.cvt.launch); }   // (its ratios already carry the final drive)
      const w = v * kpm(d, d.ratios[g - 1]);
      return d.kind === 'auto' ? Math.max(w * 1.05, d.stall) : d.kind === 'dct' ? Math.max(w, 3000) : w;
    };
    // (it changes up when the wheels turn the gear's input at the shift revs, as autoShift; the top gear runs to the redline)
    const sv = (d, g) => g < d.n ? d.up / kpm(d, d.ratios[g - 1]) : d.red / kpm(d, d.ratios[g - 1]) / (d.kind === 'auto' ? 1.05 : 1);
    const saw = d => {
      const pts = [];
      if (d.cvt) { const v1 = d.red / kpm(d, d.cvt.hi); for (let i = 0; i <= 60; i++) { const v = v1 * i / 60; pts.push([U.V(v), Math.min(rpmAt(d, 1, v), d.red)]); } return pts; }
      for (let g = 1; g <= d.n; g++) {
        const v0 = g === 1 ? 0 : sv(d, g - 1), v1 = sv(d, g);
        for (let i = 0; i <= 24; i++) { const v = v0 + (v1 - v0) * i / 24; pts.push([U.V(v), rpmAt(d, g, v)]); }
      }
      return pts;
    };
    const rays = d => d.cvt || d.n < 2 ? [] : d.ratios.map(ratio => ({pts: [[0, 0], [U.V(d.red / kpm(d, ratio)), d.red]], col: DYC.pw, w: 1, a: 0.22}));
    const y = dyAxis(0, Math.max(s.red, c.red) * 1.06, 5);
    const series = [{pts: saw(s), col: DYC.dim, w: 1.4, dash: [6, 4], a: 0.8}].concat(rays(c), [{pts: saw(c), col: DYC.pw, w: 2.2}]);
    const marks = c.cvt || c.n < 2 ? [] : c.ratios.map((_, i) => { const v = sv(c, i + 1); return {x: U.V(v), y: Math.min(c.red, rpmAt(c, i + 1, v)), col: DYC.ink, label: String(i + 1), dot: false}; });
    const P = {x: Object.assign(dyXAxis(0, U.V(vmax), 6), {unit: U.Vu}), y: Object.assign(y, {unit: 'rpm'}), series, marks,
      hl: [{y: c.red, col: DYC.lim, label: c.EV ? 'governor' : 'redline'}].concat(s.red !== c.red ? [{y: s.red, col: DYC.dim, dash: [3, 3]}] : []),
      vl: [{x: U.V(c.vTop), col: DYC.pw, dash: [4, 3], label: 'top ' + dyN(U.V(c.vTop))}].concat(Math.abs(s.vTop - c.vTop) > 0.3 ? [{x: U.V(s.vTop), col: DYC.dim, dash: [3, 3], label: 'stock', row: 1}] : []),
      xf: v => dyN(v) + ' ' + U.Vu};
    const leg = dyLeg(DYC.pw, 'Yours, flat out') + dyLeg(DYC.dim, 'Stock', [6, 4], 0.8) + dyLeg(DYC.lim, c.EV ? 'Governor' : 'Redline') + dyLeg(DYC.pw, 'Top speed', [4, 3]);
    // The table: each gear's top speed at the redline, stock and yours, its ratio, and where the revs drop to
    const rows = [], nn = Math.max(s.n, c.n), sp = v => v == null ? '—' : dyN(U.V(v));
    for (let g = 1; g <= nn; g++) {
      const drop = g < c.n && !c.cvt ? `→ ${dyN(rpmAt(c, g + 1, sv(c, g)))}` : '';
      rows.push(`<tr><td>${(c.cvt || c.EV) && g === 1 ? (c.cvt ? 'Belt' : 'Single speed') : dyOrd(g)}</td><td>${sp(s.cvt ? (g === 1 ? s.red / kpm(s, s.cvt.hi) : null) : s.vGear[g - 1])}</td><td>${sp(c.cvt ? (g === 1 ? c.red / kpm(c, c.cvt.hi) : null) : c.vGear[g - 1])}</td>` +
        `<td>${c.cvt || g > c.n ? '' : (c.ratios[g - 1] / c.fd).toFixed(2)}</td><td>${drop}</td></tr>`);   // (the gear's own ratio, before the final drive)
    }
    const why = d => d.onLimit ? `on the ${d.EV ? 'governor' : 'limiter'} in ${d.n > 1 ? dyOrd(d.gTop) : 'top'}` : `drag-limited${d.n > 1 ? ' in ' + dyOrd(d.gTop) : ''}`;
    const dia = d => U.L(d.r * 2);
    const html = `<table class="dy-tab"><tr><th>GEAR</th><th>STOCK ${U.Vu.toUpperCase()}</th><th>YOURS</th><th>RATIO</th><th>SHIFT DROP</th></tr>${rows.join('')}</table>` +
      dyTable([dyRow('Final drive', s.fd, c.fd, v => v.toFixed(2), null), dyRow('Tire diameter', dia(s), dia(c), v => dyN(v, U.Lu === 'in' ? 1 : 0) + ' ' + U.Lu, null),
        dyRow('Top speed', U.V(s.vTop), U.V(c.vTop), v => dyN(v) + ' ' + U.Vu)]) +
      `<p class="dy-note">Top speed: ${why(c)}${Math.abs(s.vTop - c.vTop) > 0.3 ? ` (stock ${why(s)})` : ''}. ` +
      (c.kind === 'auto' ? `The automatic changes up at ${dyN(c.up)} rpm flat out, and its converter lets the engine run to ${dyN(c.stall)} rpm pulling away. `
        : c.kind === 'dct' ? `The dual-clutch changes up at ${dyN(c.up)} rpm flat out. ` : c.cvt ? `The CVT holds ${dyN(c.cvt.peak)} rpm flat out while the belt runs from ${c.cvt.lo.toFixed(2)} to ${c.cvt.hi.toFixed(2)}. ` : c.EV ? '' : 'Shifts at the redline; the arrows give the revs it drops to. ') +
      'Speeds are true: Bill recalibrates the speedometer for the tire size.</p>';
    return {charts: [{P, leg, title: 'Road speed in each gear', alt: `Gearing chart: top speed ${dyN(U.V(c.vTop))} ${U.Vu}, ${why(c)}`}], html};
  },
  // A flat-out run from a standstill, and the pull at the wheels in each gear against the drag and rolling
  adv(D, U, st) {
    const s = D.s, c = D.c, dist = DYNO_UI.ax === 'dist', QM = 402.336;
    const end = d => { const t9 = dyCross(d.run, d.vTop * 0.92); return t9 == null ? d.run[d.run.length - 1][0] : t9; };
    const tEnd = Math.min(45, Math.max(end(s), end(c), 6)), xAt = d => d.run.find(p => p[0] >= tEnd) || d.run[d.run.length - 1];
    const xEnd = dist ? Math.max(QM * 1.08, xAt(s)[2], xAt(c)[2]) : tEnd;
    const runPts = d => d.run.filter(p => (dist ? p[2] : p[0]) <= xEnd * 1.001).map(p => [dist ? U.X(p[2]) : p[0], U.V(p[1])]);
    const fV = v => dyN(v) + ' ' + U.Vu, vTopMax = Math.max(...[s, c].flatMap(d => runPts(d).map(p => p[1])));
    const P1 = {x: Object.assign(dist ? dyXAxis(0, U.X(xEnd), 5) : dyXAxis(0, tEnd, 6), {unit: dist ? U.Xu : 's'}), y: Object.assign(dyAxis(0, vTopMax * 1.08, 5), {unit: U.Vu}),
      series: [{pts: runPts(s), col: DYC.dim, w: 1.4, dash: [6, 4], a: 0.85, label: 'Stock', hov: fV}, {pts: runPts(c), col: DYC.pw, w: 2.2, label: 'Yours', hov: fV}],
      hl: [{y: U.V(U.v60), col: DYC.axis, dash: [3, 3], label: U.v60n.slice(2)}], vl: dist ? [{x: U.X(QM), col: DYC.axis, dash: [3, 3], label: '1/4 mile'}] : [],
      xf: v => dist ? dyN(v) + ' ' + U.Xu : v.toFixed(1) + ' s'};
    // The pull at the wheels: each gear's curve, the drag and rolling it works against, and what the tires can grip
    const vmax = Math.max(s.vTop, c.vTop, ...[s, c].flatMap(d => d.tract.map(p => p.length ? p[p.length - 1][0] : 0))) * 1.02, N = 60;
    const vs = Array.from({length: N + 1}, (_, i) => vmax * i / N), resF = A => v => A.mT * (0.15 + 0.00035 * A.dm * v * v);
    const gripF = A => v => A.gripK * (A.drv === 'awd' ? A.M * 9.81 + (A.dfF + A.dfR) * v * v : A.drv === 'front' ? A.M * 9.81 * A.b / A.wb + A.dfF * v * v : A.M * 9.81 * A.a / A.wb + A.dfR * v * v);
    const gl = (d, o) => d.tract.map((pts, i) => Object.assign({pts: pts.map(p => [U.V(p[0]), U.F(p[1])])}, o, i ? {label: undefined, hov: undefined} : {}));
    const fN = v => dyN(v) + ' ' + U.Fu, maxF = Math.max(...[s, c].flatMap(d => d.tract.flatMap(p => p.map(q => U.F(q[1])))), 1);
    const resC = vs.map(v => [U.V(v), U.F(resF(c.aero)(v))]), gripC = vs.map(v => [U.V(v), U.F(gripF(c.aero)(v))]);
    const P2 = {x: Object.assign(dyXAxis(0, U.V(vmax), 6), {unit: U.Vu}), y: Object.assign(dyAxis(0, maxF * 1.08, 5), {unit: U.Fu}),
      series: gl(s, {col: DYC.dim, w: 1.2, dash: [6, 4], a: 0.7}).concat(gl(c, {col: DYC.pw, w: 2})),
      vl: [{x: U.V(c.vTop), col: DYC.pw, dash: [4, 3], label: 'top ' + dyN(U.V(c.vTop))}], xf: v => dyN(v) + ' ' + U.Vu};
    P2.series.push({pts: vs.map(v => [U.V(v), U.F(resF(s.aero)(v))]), col: DYC.drag, w: 1.2, dash: [6, 4], a: 0.5},
      {pts: resC, col: DYC.drag, w: 1.8, label: 'Drag + rolling', hov: fN}, {pts: gripC, col: DYC.grip, w: 1.6, dash: [1.5, 4], label: 'Grip', hov: fN});
    // (the pull in the gear that pulls hardest there, for the readout)
    const env = d => vs.map(v => { let F = null; for (const p of d.tract) { const f = dyAt(p, v); if (f != null && (F == null || f > F)) F = f; } return F == null ? null : [U.V(v), U.F(F)]; }).filter(Boolean);
    P2.series.push({pts: env(c), col: DYC.pw, w: 0, a: 0, label: 'Pull', hov: fN});
    P2.marks = c.tract.length > 1 ? c.tract.map((pts, i) => { const p = pts.reduce((b, q) => q[1] > b[1] ? q : b, pts[0] || [0, 0]); return {x: U.V(p[0]), y: U.F(p[1]), col: DYC.ink, label: String(i + 1), dot: false}; }) : [];
    // Wheelspin: the speed up to which first gear pulls harder than the tires grip
    const spin = d => { const g1 = d.tract[0] || []; let v = 0; for (const p of g1) if (p[1] > gripF(d.aero)(p[0])) v = p[0]; return v; };
    const tq = d => { const r = dyAtX(d.run, QM); return r ? r : [null, null]; };
    const [qs, qsv] = tq(s), [qc, qcv] = tq(c), sec = v => v == null ? '—' : v.toFixed(1) + ' s';
    const tools = `<span class="dy-ax" role="group" aria-label="Plot speed against"><button type="button" data-dyax="time" aria-pressed="${!dist}">Time</button><button type="button" data-dyax="dist" aria-pressed="${dist}">Distance</button></span>`;
    return {charts: [
      {P: P1, leg: dyLeg(DYC.pw, 'Yours') + dyLeg(DYC.dim, 'Stock', [6, 4], 0.85), title: 'Flat-out run', tools, alt: `Acceleration chart: ${U.v60n} in ${sec(dyCross(c.run, U.v60))}, stock ${sec(dyCross(s.run, U.v60))}`},
      {P: P2, leg: dyLeg(DYC.pw, 'Yours, each gear') + dyLeg(DYC.dim, 'Stock', [6, 4], 0.7) + dyLeg(DYC.drag, 'Drag + rolling') + dyLeg(DYC.grip, 'Tire grip', [1.5, 4]), title: 'Pull at the wheels', alt: `Tractive force chart: ${c.n} gears against the drag and rolling resistance`}],
      html: dyTable([
        dyRow(U.v60n, dyCross(s.run, U.v60), dyCross(c.run, U.v60), sec, true),
        dyRow(U.v100n, dyCross(s.run, U.v100), dyCross(c.run, U.v100), sec, true),
        dyRow('1/4 mile', qs, qc, sec, true),
        dyRow('at the trap', qsv == null ? NaN : U.V(qsv), qcv == null ? NaN : U.V(qcv), v => Number.isFinite(v) ? dyN(v) + ' ' + U.Vu : '—'),
        dyRow('Wheelspin in 1st to', U.V(spin(s)), U.V(spin(c)), v => v > 0.5 ? dyN(v) + ' ' + U.Vu : 'none', null)]) +
        '<p class="dy-note">A simulated run on the curves above, flat out on dry pavement, with the game\'s grip, shifts and drag (its own quick figures in the shop can differ a little). Where a gear\'s pull is over the grip line the tires spin; where it crosses the drag line is as fast as that gear goes.</p>'};
  }
};

// ---- The panel ----
// The Test Track card's panel (carCardHtml), drawn when it is opened
function dynoCardHtml(id) {
  if (!dynoCanShow(id)) return '';
  return `<details class="tt-dyno"><summary class="tt-modbtn"><svg class="ic"><use href="#ic-dyno"/></svg><span>Dyno and charts</span><span class="tt-modn">stock vs yours</span></summary><div class="dyno" data-dyno="${id}"></div></details>`;
}
// Bill's Shop's panel for the car on the lift (crBill), drawn when the page is (the observer below)
function dynoShopHtml(car) {
  const id = rosterOf(car).body;
  if (!dynoCanShow(id)) return '';
  return `<h4 class="bs-h"><svg class="ic"><use href="#ic-dyno"/></svg>Dyno</h4><div class="dyno dyno-shop" data-dyno="${id}" data-dynouid="${car.uid}"></div>`;
}
// Which build a panel shows: a Test Track card's mods (as it would drive), or a career car's parts and condition
function dynoBuildOf(el) {
  const id = el.dataset.dyno, uid = el.dataset.dynouid;
  if (!CARS[id]) return null;
  if (uid) { const car = CAREER && CAREER.cars.find(c => c.uid === Number(uid)); return car ? {id, m: car.parts || {}, car} : null; }
  return {id, m: ttMods(id), car: null};
}
let DYNO_N = 0;
const DYNO_LIVE = new Set();
function dynoMount(el) {
  if (!el || el.dataset.on) return;
  const k = 'dy' + (++DYNO_N), tab = DYNO_UI.tab;
  el.dataset.on = '1'; el.dataset.dyview = tab;
  el.innerHTML = '<div class="dy-tabs" role="tablist" aria-label="Charts">' + DYNO_TABS.map(([t, name]) =>
    `<button type="button" role="tab" id="${k}-${t}" data-dytab="${t}" aria-controls="${k}-p" aria-selected="${t === tab}" tabindex="${t === tab ? 0 : -1}">${name}</button>`).join('') +
    `</div><div class="dy-body" role="tabpanel" id="${k}-p" aria-labelledby="${k}-${tab}" tabindex="-1"></div>`;
  if (window.ResizeObserver) { el._ro = new ResizeObserver(() => dynoPaint(el)); el._ro.observe(el); }   // drawn again, crisp, whenever its box changes size
  DYNO_LIVE.add(el);
  dynoRender(el);
}
// Works out the figures and writes the tab's charts, legends and table; the canvases are then painted
function dynoRender(el) {
  if (!el || !el.isConnected) return;
  const b = dynoBuildOf(el), body = el.querySelector('.dy-body');
  if (!b || !body) return;
  let view;
  try { view = DYNO_VIEWS[el.dataset.dyview](dynoData(b.id, b.m, b.car), dynoUnits(), b); }
  catch (e) { console.warn('dyno:', b.id, e); body.innerHTML = '<p class="dy-note">No dyno figures for this one.</p>'; return; }
  body.innerHTML = `<div class="dy-grid">${view.charts.map(ch => `<figure class="dy-fig"><figcaption><span>${ch.title}</span>${ch.tools || ''}</figcaption>` +
    `<canvas class="dy-cv" tabindex="0" role="img" aria-label="${cbEsc(ch.alt)}. Arrow keys move the readout."></canvas><div class="dy-leg">${ch.leg}</div></figure>`).join('')}</div>${view.html}`;
  body.querySelectorAll('canvas.dy-cv').forEach((cv, i) => { cv._P = view.charts[i].P; });
  dynoPaint(el);
}
function dynoPaint(el) { if (el.isConnected) el.querySelectorAll('canvas.dy-cv').forEach(dyPlot); }
function dynoTab(btn) {
  const el = btn.closest('.dyno'), t = btn.dataset.dytab;
  el.dataset.dyview = DYNO_UI.tab = t;
  el.querySelectorAll('[data-dytab]').forEach(x => { const on = x === btn; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
  el.querySelector('.dy-body').setAttribute('aria-labelledby', btn.id);
  dynoRender(el);
}
// A part changed: the open panels showing that car are drawn again once the change is in (the mods panels' own handlers
// run after these in the same event), once for a burst of slider moves
const DYNO_DIRTY = new Set();
function dynoRefresh(sel) {
  if (!DYNO_DIRTY.size) setTimeout(() => { const all = [...DYNO_DIRTY]; DYNO_DIRTY.clear(); all.forEach(q => document.querySelectorAll(q).forEach(dynoRender)); });
  DYNO_DIRTY.add(sel);
}
const dynoCarSel = id => `#garage .dyno[data-on][data-dyno="${id}"]`;
// (opened again: drawn again, for anything changed while it was shut, such as the units)
document.addEventListener('toggle', e => { const d = e.target, el = d.classList && d.classList.contains('tt-dyno') && d.open && d.querySelector('.dyno'); if (el) { if (el.dataset.on) dynoRender(el); else dynoMount(el); } }, true);
document.addEventListener('click', e => {
  const t = e.target.closest('[data-dytab]');
  if (t) { dynoTab(t); return; }
  const a = e.target.closest('[data-dyax]');
  if (a) { DYNO_UI.ax = a.dataset.dyax; const el = a.closest('.dyno'); dynoRender(el); const nb = el.querySelector(`[data-dyax="${DYNO_UI.ax}"]`); if (nb) nb.focus(); return; }
  const b = e.target.closest('[data-tier], [data-ctier], [data-gearreset]'), box = b && b.closest('#garage [data-modcar], #garage [data-cosmcar]');
  if (box) dynoRefresh(dynoCarSel(box.dataset.modcar || box.dataset.cosmcar));
});
document.addEventListener('change', e => { const box = e.target.closest && e.target.closest('#garage [data-modcar]'); if (box) dynoRefresh(dynoCarSel(box.dataset.modcar)); });
document.addEventListener('input', e => {
  if (!e.target.dataset || !e.target.dataset.gear) return;
  const box = e.target.closest('#garage [data-modcar]');
  if (box) dynoRefresh(dynoCarSel(box.dataset.modcar));
  else if (e.target.closest('#career')) dynoRefresh('#crBody .dyno[data-on]');   // (Bill's Shop's sliders store the ratio without redrawing the page)
});
// Keyboard: the arrow keys (Home, End) move between the tabs; on a chart they move its readout along
document.addEventListener('keydown', e => {
  const t = e.target.closest && e.target.closest('[data-dytab]');
  if (t && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
    const all = [...t.parentElement.querySelectorAll('[data-dytab]')], i = all.indexOf(t);
    const nx = all[e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length];
    e.preventDefault(); e.stopPropagation(); dynoTab(nx); nx.focus(); return;
  }
  const cv = e.target.classList && e.target.classList.contains('dy-cv') && e.target._P ? e.target : null;
  if (cv && ['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Escape'].includes(e.key)) {
    const x = cv._P.x, step = (x.max - x.min) / 60;
    if (e.key === 'Escape') cv._hx = null;
    else cv._hx = e.key === 'Home' ? x.min : e.key === 'End' ? x.max : clamp((cv._hx ?? (x.min + x.max) / 2) + (e.key === 'ArrowRight' ? step : -step), x.min, x.max);
    e.preventDefault(); e.stopPropagation(); dyPlot(cv);
  }
});
// The readout follows the pointer over a chart
document.addEventListener('pointermove', e => {
  const cv = e.target.classList && e.target.classList.contains('dy-cv') ? e.target : null;
  if (!cv || !cv._P || !cv._lay) return;
  const r = cv.getBoundingClientRect(), x = cv._P.x, f = (e.clientX - r.left - cv._lay.L) / cv._lay.pw;
  cv._hx = f < -0.02 || f > 1.02 ? null : x.min + clamp(f, 0, 1) * (x.max - x.min);
  dyPlot(cv);
});
document.addEventListener('pointerout', e => { if (e.target.classList && e.target.classList.contains('dy-cv') && document.activeElement !== e.target) { e.target._hx = null; dyPlot(e.target); } });
document.addEventListener('focusout', e => { if (e.target.classList && e.target.classList.contains('dy-cv')) { e.target._hx = null; dyPlot(e.target); } });
// Bill's Shop: the page is written whole on every change, so its panel is drawn whenever it is (and old panels let go)
if (typeof MutationObserver !== 'undefined') new MutationObserver(() => {   // (none in the build check's stand-in for the browser)
  for (const el of DYNO_LIVE) if (!el.isConnected) { if (el._ro) el._ro.disconnect(); DYNO_LIVE.delete(el); }
  $('crBody').querySelectorAll('.dyno:not([data-on])').forEach(dynoMount);
}).observe($('crBody'), {childList: true});
