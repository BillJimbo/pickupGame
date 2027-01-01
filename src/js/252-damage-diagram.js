/* ---------- the damage diagram ---------- */
// Top left while you drive (#stats, where the trial sheet used to be): your car from above, nose up, its panels going from
// gray through yellow and orange to red as they are pushed in, the outline itself bent where the body is; lamps (dark red
// once smashed), tires by their tread, the engine by its health. Beside it the figures that go with it. Redrawn only when
// something in it changes (dmgHud, from hud()).
const DMG_HUD = {sig: '', n: 0, st: null};
const DMG_OK = [74, 84, 76], DMG_RAMP = [[0, DMG_OK], [0.08, [150, 146, 70]], [0.3, [226, 178, 58]], [0.6, [226, 112, 40]], [1, [206, 44, 32]]];
function dmgCol(t) {
  for (let i = 1; i < DMG_RAMP.length; i++) if (t <= DMG_RAMP[i][0]) { const [a, A] = DMG_RAMP[i - 1], [b, B] = DMG_RAMP[i], k = (t - a) / (b - a); return `rgb(${A.map((x, j) => Math.round(x + (B[j] - x) * k)).join(',')})`; }
  return 'rgb(206,44,32)';
}
const bodyNow = () => CAREER_CAR ? CAREER_CAR.body : S.shell ?? 100;
function dmgHud() {
  if (DMG_HUD.n++ % 8 && DMG_HUD.sig) return;   // (a few times a second is plenty)
  const st = playerDentState(), body = bodyNow(), blink = S.hot ? Math.floor(performance.now() / 350) % 2 : 0;
  const figs = [['Body', Math.ceil(body) + '%', body < 40 ? 2 : body < 75 ? 1 : 0]];
  if (CFG.horse) figs.push(['Health', Math.round(S.health) + '%', S.health < 40 ? 2 : S.health < 70 ? 1 : 0], [CFG.horse.biped ? 'Breath' : 'Wind', Math.round(S.soc * 100) + '%', S.soc < 0.2 ? 2 : 0]);
  else {
    figs.push([CFG.electric ? 'Motor' : 'Engine', S.hot ? 'HOT' : Math.round(S.health) + '%', S.hot || S.health < 40 ? 2 : S.health < 70 ? 1 : 0], ['Tires', Math.round(S.tread) + '%', S.tread < 30 ? 2 : S.tread < 60 ? 1 : 0]);
    const bk = brakeTemp(); if (bk && bk.lv) figs.push(['Brakes', bk.lv > 1 ? 'FADING' : 'HOT', bk.lv]);   // (only when there is something to say: 095)
    const tr = tireTemp(); if (tr && tr.lv) figs.push(['Grip', tr.lv > 1 ? 'GREASY' : tr.lv < 0 ? 'COLD' : 'HOT', tr.lv < 0 ? 4 : tr.lv]);   // (the same: 096)
    if (!CFG.electric) { const f = clamp((S.fuel || 0) / (CFG.tank || 50), 0, 1); figs.push(['Fuel', Math.round(f * 100) + '%', f < 0.12 ? 2 : f < 0.25 ? 1 : 0]); }
    if (CFG.electric || CFG.rearAssist || CFG.eAxle || CFG.hybrid) figs.push(['Battery', Math.round(S.soc * 100) + '%', S.soc < 0.2 ? 2 : (S.ima || 0) > 0.02 ? 3 : (S.ima || 0) < -0.02 || S.regenOn ? 4 : 0]);   // (green while it drives, blue while it charges)
    if (CFG.nosHp) figs.push(['Nitrous', Math.round(S.nosLeft * 100) + '%', S.nos ? 4 : 0]);
  }
  const sig = CFG.body + '|' + figs.join() + '|' + blink + (S.lightsOn ? 'L' : '') + '|' + VW + (st ? '|' + st.n : '');
  if (sig === DMG_HUD.sig && st === DMG_HUD.st) return;
  if (st && st !== DMG_HUD.st && DMG_HUD.sig.startsWith(CFG.body + '|')) { const p = $('stats'); p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit'); }   // (a flash on a new hit)
  DMG_HUD.sig = sig; DMG_HUD.st = st;
  $('dmgFigs').innerHTML = figs.map(([k, v, c]) => `<div><span>${k}</span><b class="f${c}">${v}</b></div>`).join('');
  dmgDraw($('dmgCar'), st, blink);
}
function dmgDraw(cv, st, blink) {
  const W = 104, H = 196, dpr = Math.min(2, window.devicePixelRatio || 1);
  if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
  const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.lineJoin = 'round';
  const id = CFG.body, C = CARS[id], sh = C.shape || C.sideShape || {}, tire = S.tread < 60 ? dmgCol(1 - S.tread / 70) : '#23211e';
  if (!dentable(id)) return dmgSmall(x, W, H, sh, tire);
  const B = dentShape(id), k = Math.min((H - 12) / (B.u1 - B.u0), (W - 14) / (2 * B.w)), mid = (B.u0 + B.u1) / 2, zs = B.zn * 0.72, P = st ? st.panel : null;
  const X = v => W / 2 + v * k, Y = u => H / 2 - (u - mid) * k;
  // The outline from above: a little narrower at the ends, the corners rounded
  const half = u => { const a = (B.u1 - u), b = (u - B.u0), n = Math.min(a, b), e = clamp(n / 0.5, 0, 1); return B.w * (0.9 + 0.1 * clamp(n / 1.1, 0, 1)) * (0.8 + 0.2 * Math.sqrt(1 - (1 - e) * (1 - e))); };
  const at = (u, v) => { if (st) { dentAt(st, u, v, zs); return [X(DT_V), Y(DT_U)]; } return [X(v), Y(u)]; };
  // a panel between two places along the car and two shares of its half width, its edges in short steps so they can bend
  const panel = (ua, ub, fa, fb, col, line) => {
    x.beginPath(); const n = 8; let first = true;
    const to = (u, f) => { const q = at(u, half(u) * f); if (first) x.moveTo(q[0], q[1]); else x.lineTo(q[0], q[1]); first = false; };
    for (let i = 0; i <= n; i++) to(ua, fa + (fb - fa) * i / n);
    for (let i = 1; i <= n; i++) to(ua + (ub - ua) * i / n, fb);
    for (let i = 1; i <= n; i++) to(ub, fb + (fa - fb) * i / n);
    for (let i = 1; i < n; i++) to(ub + (ua - ub) * i / n, fa);
    x.closePath(); x.fillStyle = col; x.fill(); x.strokeStyle = line || '#15120e'; x.lineWidth = 1.2; x.stroke();
  };
  // Tires first, showing past the body; the front pair turned with the wheel
  const r = (CFG.r || 0.31) * k, tw = Math.max(3, (sh.tw || 0.1) * 1.9 * k), tr = sh.track || B.w - 0.12;
  for (const u of sh.axles || [B.ra, B.fa]) for (const s of [-1, 1]) { x.fillStyle = tire; x.beginPath(); x.roundRect(X(s * (tr + 0.07)) - tw / 2, Y(u) - r, tw, 2 * r, 2); x.fill(); x.strokeStyle = '#6b6455'; x.lineWidth = 0.8; x.stroke(); }
  const c = n => dmgCol(P ? P[n] : 0), bf = B.u1 - 0.2, br = B.u0 + 0.2, ws = Math.min(B.ws, bf - 0.25), rg = Math.max(B.rg, br + 0.1), cab = ws - rg, a1 = ws - Math.min(0.55, cab * 0.28), a2 = rg + Math.min(0.45, cab * 0.22);
  for (const [n, s] of [['L', -1], ['R', 1]]) { panel(ws, bf, 0.66 * s, s, c('fender' + n)); panel(rg + cab * 0.12, ws, 0.72 * s, s, c('door' + n)); panel(br, rg + cab * 0.12, 0.66 * s, s, c('quarter' + n)); }
  panel(ws, bf, -0.66, 0.66, c('hood')); if (rg - br > 0.15) panel(br, rg, -0.66, 0.66, c('trunk'));
  panel(rg, ws, -0.72, 0.72, '#4a544c');
  const glass = t => t > 0.03 ? dmgCol(0.25 + t * 0.75) : '#26323c';
  panel(a1, ws - 0.03, -0.64, 0.64, glass(P ? P.glassF : 0)); panel(rg + 0.03, a2, -0.62, 0.62, glass(P ? P.glassR : 0));
  // Bumpers: an empty outline once they are gone
  for (const [n, a, b, gone] of [['bumperF', bf, B.u1, st && st.bf > 1], ['bumperR', B.u0, br, st && st.br > 1]]) { if (gone) x.setLineDash([3, 3]); panel(a, b, -1, 1, gone ? 'rgba(206,44,32,0.18)' : c(n), gone ? '#ce2c20' : null); x.setLineDash([]); }
  // Lamps
  const L = lampSpots(id), lamp = (q, dead, on, off) => { const p = at(clamp(q.u, B.u0 + 0.1, B.u1 - 0.1), clamp(q.v, -B.w * 0.82, B.w * 0.82)); x.fillStyle = dead ? '#5a120c' : S.lightsOn ? on : off; x.fillRect(p[0] - 5, p[1] - 2.2, 10, 4.4);
    if (dead) { x.strokeStyle = '#ff6a50'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(p[0] - 4, p[1] - 3); x.lineTo(p[0] + 4, p[1] + 3); x.moveTo(p[0] + 4, p[1] - 3); x.lineTo(p[0] - 4, p[1] + 3); x.stroke(); } };
  L.fronts.slice(0, 2).forEach((q, i) => lamp(q, st && st.lampF[i], '#fff2c0', '#b9b49f')); L.rears.slice(0, 2).forEach((q, i) => lamp(q, st && st.lampR[i], '#ff5a3c', '#8a2a20'));
  // The engine where it sits: green, amber or red by its health, blinking when it runs hot
  const e = CFG.mid ? (rg + B.ra) / 2 : CFG.rearEngine ? (br + rg) / 2 : (ws + bf) / 2, p = at(e, 0), hp = S.health;
  x.save(); x.translate(p[0], p[1]); x.strokeStyle = blink ? '#15120e' : S.hot || hp < 40 ? '#ff7a5c' : hp < 70 ? '#f0b13a' : '#a8c89a'; x.lineWidth = 1.5;
  x.strokeRect(-6, -4.5, 12, 9); x.beginPath(); x.moveTo(-9, -2); x.lineTo(-9, 2.5); x.moveTo(-9, 0); x.lineTo(-6, 0); x.moveTo(6, 0); x.lineTo(9, 0); x.moveTo(9, -2.5); x.lineTo(9, 2.5); x.moveTo(-3, -7); x.lineTo(3, -7); x.moveTo(0, -7); x.lineTo(0, -4.5); x.stroke(); x.restore();
}
// Bikes, three-wheelers and anything on legs: the wheels and one body, colored by its condition
function dmgSmall(x, W, H, sh, tire) {
  const ax = sh.axles || [], span = ax.length ? Math.max(...ax) - Math.min(...ax) : 1.2, k = Math.min(62, 120 / Math.max(0.8, span)), col = dmgCol(1 - bodyNow() / 100);
  const Y = u => H / 2 - (u - (ax.length ? (Math.max(...ax) + Math.min(...ax)) / 2 : 0)) * k, r = Math.min(26, (CFG.r || 0.3) * k);
  if (!sh.noWheels) for (const u of ax) for (const v of sh.bike || (sh.trike && u === Math.max(...ax)) ? [0] : [-1, 1]) { x.fillStyle = tire; x.beginPath(); x.roundRect(W / 2 + v * (sh.track || 0.4) * k - 4.5, Y(u) - r, 9, 2 * r, 4); x.fill(); x.strokeStyle = '#6b6455'; x.lineWidth = 0.8; x.stroke(); }
  x.fillStyle = col; x.strokeStyle = '#15120e'; x.lineWidth = 1.2;
  x.beginPath(); x.ellipse(W / 2, H / 2 + 4, 11, span * k * 0.42, 0, 0, Math.PI * 2); x.fill(); x.stroke();
  x.beginPath(); x.roundRect(W / 2 - 24, H / 2 - span * k * 0.3, 48, 5, 2.5); x.fill(); x.stroke();   // (handlebars, or shoulders)
}
