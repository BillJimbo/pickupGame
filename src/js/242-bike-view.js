/* ---------- the view from a motorcycle ---------- */
// The rider's view on a kit motorcycle (022-bike-kit.js): the bike's own model seen from the saddle. Its fixed parts and
// the parts that turn with the bars (ix.bike.B and T) are drawn far to near from the rider's eye, then the instruments it
// really had (one dial, two, a digital panel, a screen), the rider's hands on the grips, and the knees. The older
// machines (the ATC, the Mazda-Go, the CR250R) keep drawBikeView.
const BIKE_VIEW = {body: '', key: '', list: null, pt: [0, 0, 0]};
function bikeViewList(bk, E) {   // the boxes worth drawing, far to near from the seat, kept until the bike changes
  const all = [];
  for (const [src, turned] of [[bk.B, false], [bk.T, true]]) for (const q of src) {
    if (q[2] < E.u - 0.9) continue;
    const du = Math.max(q[1] - E.u, 0, E.u - q[2]), dv = Math.max(q[3] - E.v, 0, E.v - q[4]), dz = Math.max(q[5] - E.z, 0, E.z - q[6]);
    all.push({q, turned, d: Math.hypot(du, dv, dz)});
  }
  const f = bk.front;   // the front tire, as three blocks
  for (const [a, b] of [[0.98, 0.42], [0.76, 0.78], [0.42, 0.98]]) all.push({q: ['tire', f.u - f.r * a, f.u + f.r * a, -f.w, f.w, f.r - f.r * b, f.r + f.r * b], turned: true, d: 9 - b});
  return all.sort((x, y) => y.d - x.d);
}
function drawKitBikeView() {
  const bk = CFG.ix.bike, car = CARS[CFG.body], E = eyePos(), H0 = VH * CAB3D[CFG.body].hor, R = CFG.rider || car.rider, paint = CFG.paint || car.paint;
  if (BIKE_VIEW.body !== CFG.body) { BIKE_VIEW.body = CFG.body; BIKE_VIEW.list = bikeViewList(bk, CAB3D[CFG.body].eye); }
  const look = shapeLook(car, paint, null, false, false), st = S.steer * 0.95, cs = Math.cos(st), sn = Math.sin(st), piv = bk.pivot;
  const T = (u, v, z) => [piv + (u - piv) * cs - v * sn, (u - piv) * sn + v * cs, z];
  // The eye in the bars' own frame, to tell which faces of a turned part face it
  const eu = piv + (E.u - piv) * cs + E.v * sn, ev = -(E.u - piv) * sn + E.v * cs, TIRE = ['#141210', '#1f1d1b', '#1a1816'];
  for (const it of BIKE_VIEW.list) {
    const [k, u0, u1, v0, v1, z0, z1] = it.q, c = k === 'tire' ? TIRE : look[k] || look.p, xu = it.turned ? eu : E.u, xv = it.turned ? ev : E.v, P = it.turned ? T : (u, v, z) => [u, v, z];
    if (k === 'g') ctx.globalAlpha = 0.28;   // (a windshield you look through)
    if (xu < u0) cabPoly(E, H0, [P(u0, v0, z0), P(u0, v1, z0), P(u0, v1, z1), P(u0, v0, z1)], c[2]);
    if (xu > u1) cabPoly(E, H0, [P(u1, v0, z0), P(u1, v1, z0), P(u1, v1, z1), P(u1, v0, z1)], c[2]);
    if (xv < v0) cabPoly(E, H0, [P(u0, v0, z0), P(u1, v0, z0), P(u1, v0, z1), P(u0, v0, z1)], c[0]);
    if (xv > v1) cabPoly(E, H0, [P(u0, v1, z0), P(u1, v1, z0), P(u1, v1, z1), P(u0, v1, z1)], c[0]);
    if (E.z > z1) cabPoly(E, H0, [P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], c[1]);
    if (k === 'g') ctx.globalAlpha = 1;
  }
  const G = bk.gauge, gp = G.fixed ? cabPoint(E, H0, G.u, 0, G.z) : cabPoint(E, H0, ...T(G.u, 0, G.z));
  if (gp && Math.abs(LOOK.on ? LOOK.yaw : 0) < 1.1) bikeDash(bk.dash, gp.x, gp.y, gp.k);
  // The knees and thighs either side of the tank
  const kn = bk.knees, L = R.legs;
  for (const s of [-1, 1]) cabBox(E, H0, Math.min(E.u + 0.05, kn.u - 0.15), kn.u + 0.06, s * kn.v - 0.07, s * kn.v + 0.07, kn.z - 0.14, kn.z, {top: tint(L, 0.08), side: tint(L, -0.12), back: L});
  // The rider's arms, reaching out to the grips
  const bu = bk.bar.u, bz = bk.bar.z, hw = bk.bar.hw - 0.06;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const sleeve = cabShade(R.top), hand = cabShade(R.hands);
  for (const s of [-1, 1]) {
    const grip = cabPoint(E, H0, ...T(bu - 0.01, s * hw, bz + 0.01)), el = cabPoint(E, H0, (E.u + bu) / 2 + 0.02, s * (hw + 0.13), bz + 0.03), sh = cabPoint(E, H0, E.u + 0.08, s * 0.24, E.z - 0.3);
    if (!grip) continue;
    if (sh && el) { ctx.strokeStyle = sleeve; ctx.lineWidth = 0.08 * el.k; ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(el.x, el.y); ctx.lineTo(grip.x, grip.y); ctx.stroke(); }
    ctx.fillStyle = hand; ctx.beginPath(); ctx.ellipse(grip.x, grip.y, 0.05 * grip.k, 0.038 * grip.k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = Math.max(1, 0.004 * grip.k);   // the fingers
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(grip.x + i * 0.02 * grip.k, grip.y - 0.034 * grip.k); ctx.lineTo(grip.x + i * 0.02 * grip.k, grip.y); ctx.stroke(); }
  }
  const u = Math.min(VW, VH * 1.6) / 1000;
  dashPedals(14 * u, VH - 150 * u, 120 * u, 120 * u, 'rgba(10,10,10,0.6)');   // (there is no dash to put it on)
}
// The instruments, k pixels to the meter. kind: 'none' (a motocrosser: a strip of tape with the gear and speed, since you
// need them), 'one' speedometer, 'two' dials, 'lcd', 'sport' (a big tach and a digital speed) or 'tft'
function bikeDash(kind, x, y, k) {
  const mph = UNITS === 'mph', spd = Math.abs(S.v) * (mph ? 2.23694 : 3.6), num = String(Math.round(spd)), g = S.gear === 0 ? 'N' : S.gear === -1 ? 'R' : String(S.gear) + (S.low ? 'L' : '');
  const top = CFG._bkTop && CFG._bkTop.b === CFG.body + UNITS ? CFG._bkTop.v : (CFG._bkTop = {b: CFG.body + UNITS, v: bikeDialTop(mph)}).v, rev = S.rpm / CFG.gaugeMax, red = CFG.redZone / CFG.gaugeMax, hot = S.hot && Math.floor(S.t * 2.5) % 2 === 0;
  const txt = (s, px, py, h, col, f = '"Barlow Condensed", Impact, sans-serif', w = 700) => { ctx.fillStyle = col; ctx.font = `${w} ${Math.max(6, Math.round(h * k))}px ${f}`; ctx.fillText(s, px, py); };
  const gearCol = S.gear === 0 ? '#5fc46a' : '#e8c84a', WH = {face: '#121212', ring: '#8c8d8a', tick: '#d8d6cc', ink: '#e8e6da', needle: '#e8542f', sub: '#a8a598'};
  const dial = (px, r, what) => {
    if (what === 's') dashGauge(px, y, r * k, spd / top, top / 20 > 9 ? top / 40 : top / 20, i => String(i * (top / 20 > 9 ? 40 : 20)), mph ? 'mph' : 'km/h', undefined, WH);
    else { const n = CFG.gaugeMax / 1000; dashGauge(px, y, r * k, rev, n > 10 ? n / 2 : n, i => String(i * (n > 10 ? 2 : 1)), 'x1000', red, WH); }
  };
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (kind === 'none') {
    rrect(x - 0.055 * k, y - 0.026 * k, 0.11 * k, 0.05 * k, 0.006 * k, '#dcd9cc');
    txt(g, x - 0.03 * k, y, 0.04, S.gear === 0 ? '#1f7a34' : '#1a1a1a'); txt(num, x + 0.022 * k, y, 0.034, '#1a1a1a');
  } else if (kind === 'one') { dial(x, 0.052, 's'); txt(g, x, y + 0.03 * k, 0.026, gearCol); }
  else if (kind === 'two') { dial(x - 0.056 * k, 0.05, 's'); dial(x + 0.056 * k, 0.05, 't'); txt(g, x, y - 0.045 * k, 0.026, gearCol); }
  else if (kind === 'sport') {
    rrect(x - 0.115 * k, y - 0.055 * k, 0.23 * k, 0.11 * k, 0.02 * k, '#17181a'); dial(x - 0.045 * k, 0.05, 't');
    rrect(x + 0.018 * k, y - 0.035 * k, 0.085 * k, 0.065 * k, 0.006 * k, '#a9b3a0'); txt(num, x + 0.07 * k, y - 0.004 * k, 0.045, '#15170f'); txt(g, x + 0.033 * k, y - 0.004 * k, 0.034, '#15170f');
  } else {   // 'lcd' or 'tft': a bar of revs over the speed and the gear
    const T2 = kind === 'tft', bg = T2 ? '#0b0d10' : '#a9b3a0', ink = T2 ? '#e8eaec' : '#15170f', w = T2 ? 0.17 : 0.13, h = T2 ? 0.1 : 0.075;
    rrect(x - (w / 2 + 0.012) * k, y - (h / 2 + 0.012) * k, (w + 0.024) * k, (h + 0.024) * k, 0.014 * k, '#17181a'); rrect(x - w / 2 * k, y - h / 2 * k, w * k, h * k, 0.004 * k, bg);
    const N = 22; for (let i = 0; i < N; i++) { const f = (i + 0.5) / N; ctx.fillStyle = f < rev ? (f > red ? '#c4281c' : T2 ? '#3f9fe0' : ink) : T2 ? '#20262c' : '#98a28f'; ctx.fillRect(x + (-w / 2 + 0.006 + f * (w - 0.016)) * k, y - (h / 2 - 0.006) * k, (w - 0.016) / N * 0.75 * k, h * 0.2 * k); }
    txt(num, x + 0.022 * k, y + 0.012 * k, h * 0.62, ink); txt(g, x - w * 0.32 * k, y + 0.012 * k, h * 0.5, T2 ? gearCol : ink); txt(mph ? 'mph' : 'km/h', x + w * 0.38 * k, y + 0.024 * k, 0.013, ink, '"IBM Plex Mono", monospace', 600);
  }
  if (hot) txt('HOT', x, y - 0.08 * k, 0.03, '#ff5a4a');
  if (ownLightsLit()) headlampIcon(x + 0.1 * k, y - 0.075 * k, 0.014 * k);
}
// The speedometer's top figure: the bike's fastest gear at the redline, rounded up to a multiple of 40 (or 20 when slow)
function bikeDialTop(mph) {
  const n = Object.keys(CFG.ratios).filter(q => +q > 0).length, v = CFG.redline * Math.PI / 30 / (CFG.ratios[n] * CFG.fd) * CFG.r * (mph ? 2.23694 : 3.6), s = v > 90 ? 40 : 20;
  return Math.ceil(v * 0.95 / s) * s;
}
