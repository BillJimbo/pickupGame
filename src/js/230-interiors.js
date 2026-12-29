/* ---------- interiors ---------- */
// The cab view's foreground, drawn over the scene in screen space. The camera sits in the driver's (left) seat,
// so the middle of the car, its console and shifter, sit right of center. Each car has its own cabin.
function ipoly(pts, col) {
  ctx.fillStyle = col; ctx.beginPath();
  pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath(); ctx.fill();
}
function rrect(x, y, w, h, r, col) {
  // (a box given with a negative width or height, as a turned head can make one, is turned the right way round, and the
  // corner radius is held inside it: a negative radius makes arcTo throw, which used to stop the whole game)
  if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; }
  if (!(w > 0 && h > 0) || !isFinite(x + y + w + h)) return;
  r = clamp(r || 0, 0, Math.min(w, h) / 2);
  ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fill();
}
// A small dial with a needle: fuel or temperature
function miniGauge(cx, cy, r, frac, label) {
  ctx.fillStyle = '#0d0c0b'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a3630'; ctx.lineWidth = Math.max(1, r * 0.08); ctx.stroke();
  const a0 = -Math.PI * 0.75, a1 = -Math.PI * 0.25;
  ctx.strokeStyle = '#8c8170'; ctx.lineWidth = Math.max(1, r * 0.06);
  ctx.beginPath(); ctx.arc(cx, cy + r * 0.25, r * 0.75, a0, a1); ctx.stroke();
  if (label === 'TEMP') {
    // The red zone past the warning point, and C and H at the ends
    const ar = a0 + (a1 - a0) * (5 / 6);
    ctx.strokeStyle = '#c4161c'; ctx.lineWidth = Math.max(1.5, r * 0.12);
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.25, r * 0.75, ar, a1); ctx.stroke();
    ctx.fillStyle = '#8c8170'; ctx.font = `${Math.round(r * 0.28)}px "IBM Plex Mono", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('C', cx + Math.cos(a0) * r * 0.75, cy + r * 0.25 + Math.sin(a0) * r * 0.75 + r * 0.22);
    ctx.fillText('H', cx + Math.cos(a1) * r * 0.75, cy + r * 0.25 + Math.sin(a1) * r * 0.75 + r * 0.22);
  }
  const a = a0 + (a1 - a0) * frac;
  ctx.strokeStyle = '#e2552f'; ctx.lineWidth = Math.max(1.5, r * 0.08); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy + r * 0.25); ctx.lineTo(cx + Math.cos(a) * r * 0.75, cy + r * 0.25 + Math.sin(a) * r * 0.75); ctx.stroke();
  ctx.fillStyle = '#8c8170'; ctx.font = `${Math.round(r * 0.32)}px "IBM Plex Mono", monospace`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, cx, cy + r * 0.6);
}
// Tach and speedo, using the car's gauge range and the chosen speed units
// (st: the dial colors, for the 3D cabs' era-styled faces; none gives the usual ones)
function clusterGauges(tx, sx, y, r, st) {
  dashGauge(tx, y, r, S.rpm / CFG.gaugeMax, CFG.gaugeMax / 1000, k => String(k), 'RPM x1000', CFG.redZone / CFG.gaugeMax, st);
  if (UNITS === 'mph') dashGauge(sx, y, r, Math.abs(S.v) * 2.23694 / 125, 5, k => String(k * 25), 'MPH', undefined, st);
  else dashGauge(sx, y, r, Math.abs(S.v) * 3.6 / 200, 5, k => String(k * 40), 'KM/H', undefined, st);
}
// Digital clusters for the cars that had them, drawn in a dark panel centered on (cx, cy), w by h pixels.
// 'insight': the first Insight's blue display. A big digital speedometer under an arc of tach segments; on the left
// the IMA bars (green ASSIST up, amber CHRG down) and the battery level; on the right the fuel level and an instant
// fuel economy bar; an upshift arrow, AUTO STOP, the gear and the temperature light.
// 'ev1': the EV1's teal strip display. Big digital speed, the drive position, a state-of-charge bar and a power meter
// (use to the right, regen to the left). No tachometer.
function digitalCluster(kind, cx, cy, w, h) {
  const x0 = cx - w / 2, y0 = cy - h / 2, ink = kind === 'ev1' ? '#5fe0c8' : '#79c8ff', dim = kind === 'ev1' ? '#163a34' : '#18304a';
  rrect(x0, y0, w, h, h * 0.18, '#07090c');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const spd = Math.round(Math.abs(S.v) * (UNITS === 'mph' ? 2.23694 : 3.6)), unit = UNITS === 'mph' ? 'MPH' : 'km/h';
  const font = (px, wt = 700) => `${wt} ${Math.max(6, Math.round(px))}px "Barlow Condensed", Impact, sans-serif`;
  // A row of segments filled to frac, lit in col, the rest dim
  const bar = (x, y, bw, bh, n, frac, col, vertical) => {
    for (let i = 0; i < n; i++) {
      const on = i < Math.round(frac * n);
      ctx.fillStyle = on ? col : dim;
      if (vertical) ctx.fillRect(x, y + bh - (i + 1) * bh / n + 1, bw, bh / n - 2);
      else ctx.fillRect(x + i * bw / n + 1, y, bw / n - 2, bh);
    }
  };
  const gearTxt = S.gear === 0 ? 'N' : S.gear === -1 ? 'R' : kind === 'ev1' ? 'D' : CFG.cvt ? 'D' : CFG.auto ? 'D' + (S.agear || 1) : String(S.gear);
  if (kind === 'insight') {
    // The tach: an arc of segments over the speedometer, red near the redline
    const n = 24, ar = h * 0.62, acx = cx, acy = cy + h * 0.28, frac = clamp(S.rpm / CFG.gaugeMax, 0, 1);
    ctx.lineWidth = h * 0.09;
    for (let i = 0; i < n; i++) {
      const a0 = Math.PI * (1.12 + 0.76 * i / n), a1 = Math.PI * (1.12 + 0.76 * (i + 0.8) / n), red = (i + 1) / n > CFG.redZone / CFG.gaugeMax;
      ctx.strokeStyle = i < Math.round(frac * n) ? (red ? '#ff5a4a' : ink) : dim;
      ctx.beginPath(); ctx.arc(acx, acy, ar, a0, a1); ctx.stroke();
    }
    ctx.fillStyle = ink; ctx.font = font(h * 0.5); ctx.fillText(String(spd), cx, cy + h * 0.12);
    ctx.font = font(h * 0.13, 500); ctx.fillText(unit, cx, cy + h * 0.38);
    // Left pod: IMA assist (green, up) and charge (amber, down) from the middle line, and the battery level under it
    const lx = x0 + w * 0.06, lw = w * 0.07, mid = cy - h * 0.05, half = h * 0.32;
    ctx.fillStyle = '#9aa3ad'; ctx.font = font(h * 0.1, 500); ctx.fillText('ASSIST', lx + lw * 1.4, y0 + h * 0.09); ctx.fillText('CHRG', lx + lw * 1.4, cy + h * 0.33);
    bar(lx, mid - half, lw, half, 6, Math.max(0, S.ima || 0), '#5fc46a', true);
    ctx.save(); ctx.translate(0, 2 * mid + half); ctx.scale(1, -1); bar(lx, mid, lw, half, 6, Math.max(0, -(S.ima || 0)) * 1.6, '#e8a33a', true); ctx.restore();
    bar(lx + lw * 1.6, mid - half, lw, half * 2, 10, S.soc, ink, true);
    // Right pod: fuel, and instant fuel economy (0 to 150 mpg) from the engine's real fuel flow and road speed
    const rx = x0 + w * 0.8, gph = (S.fuelRate || 0) / 3.785, mph = Math.abs(S.v) * 2.23694;
    const mpg = gph < 1e-3 ? (mph > 1 ? 150 : 0) : mph / gph;   // fuel cut or auto stop on the move: off the top
    ctx.fillStyle = '#9aa3ad'; ctx.fillText('MPG', rx + lw * 0.5, y0 + h * 0.09); ctx.fillText('FUEL', rx + lw * 2.1, y0 + h * 0.09);
    bar(rx, mid - half, lw, half * 2, 10, clamp(mpg / 150, 0, 1), ink, true);
    bar(rx + lw * 1.6, mid - half, lw, half * 2, 10, fuelFrac(), ink, true);
    // The gear, the upshift arrow (light throttle and enough revs: time for the next gear), AUTO STOP and TEMP
    ctx.fillStyle = '#e8c84a'; ctx.font = font(h * 0.22); ctx.fillText(gearTxt, cx + w * 0.22, cy + h * 0.3);
    if (S.engineOn && !CFG.auto && S.gear > 0 && S.gear < 5 && S.rpm > 2800 && S.thr < 0.6) { ctx.fillStyle = '#5fc46a'; ctx.fillText('▲', cx - w * 0.22, cy + h * 0.3); }
    if (S.autoStop) { ctx.fillStyle = '#5fc46a'; ctx.font = font(h * 0.12); ctx.fillText('AUTO STOP', cx, y0 + h * 0.1); }
    if (S.hot && Math.floor(S.t * 2.5) % 2 === 0) { ctx.fillStyle = '#ff5a4a'; ctx.font = font(h * 0.12); ctx.fillText('TEMP', cx + w * 0.22, y0 + h * 0.1); }
  } else {
    // EV1: speed in the middle, the drive position to its right, the state of charge along the bottom and the power
    // meter along the top (regen fills to the left of the center mark, use to the right)
    ctx.fillStyle = ink; ctx.font = font(h * 0.52); ctx.fillText(String(spd), cx - w * 0.04, cy + h * 0.04);
    ctx.font = font(h * 0.13, 500); ctx.fillText(unit, cx + w * 0.13, cy + h * 0.14);
    ctx.font = font(h * 0.3); ctx.fillStyle = '#e8f4f0'; ctx.fillText(S.engineOn ? gearTxt : 'OFF', cx + w * 0.34, cy + h * 0.02);
    ctx.fillStyle = '#7fa8a0'; ctx.font = font(h * 0.1, 500);
    ctx.fillText('REGEN', x0 + w * 0.12, y0 + h * 0.1); ctx.fillText('POWER', x0 + w * 0.88, y0 + h * 0.1); ctx.fillText('CHARGE', x0 + w * 0.12, y0 + h * 0.9);
    const py = y0 + h * 0.16, ph = h * 0.1, pw = w * 0.34, ima = S.ima || 0;
    bar(cx, py, pw, ph, 12, Math.min(1, Math.max(0, ima)), ink, false);
    // Overclocked: power past the stock maximum runs off the end of the meter in red squares
    const over = Math.min(11, Math.round(Math.max(0, ima - 1) * 12)), sw = pw / 12;
    for (let i = 0; i < over; i++) { ctx.fillStyle = '#ff3b30'; ctx.fillRect(cx + pw + i * sw + 1, py, sw - 2, ph); }
    ctx.save(); ctx.translate(2 * cx, 0); ctx.scale(-1, 1); bar(cx, py, pw * 0.5, ph, 6, Math.max(0, -ima) * 2, '#4f9fdf', false); ctx.restore();
    bar(x0 + w * 0.22, y0 + h * 0.84, w * 0.62, h * 0.1, 16, S.soc, S.soc < 0.2 ? '#ff5a4a' : ink, false);
    if (S.engineOn) { ctx.fillStyle = '#5fc46a'; ctx.font = font(h * 0.12); ctx.fillText('READY', x0 + w * 0.12, cy); }
  }
}
// Gear letter in the cluster, small, between the dials
function clusterGear(x, y, size) {
  ctx.fillStyle = '#e8c84a'; ctx.font = `700 ${Math.round(size)}px "Barlow Condensed", Impact, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(S.gear === 0 ? 'N' : S.gear === -1 ? 'R' : CFG.electric ? 'D' : CFG.cvt ? 'D' : CFG.auto ? 'D' + (S.agear || 1) : String(S.gear), x, y);
  // The temperature warning light, blinking beside the gear letter when the engine runs hot
  if (S.hot && Math.floor(S.t * 2.5) % 2 === 0) {
    rrect(x + size * 0.75, y - size * 0.32, size * 1.5, size * 0.64, size * 0.12, '#c4161c');
    ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(size * 0.38)}px "IBM Plex Mono", monospace`;
    ctx.fillText('TEMP', x + size * 1.5, y + size * 0.02);
  }
  // The IMA readout under the gear letter: battery charge, a green bar while the motor assists and a blue one while it
  // charges, and AUTO STOP while the engine rests
  if (CFG.hybrid || CFG.electric || CFG.eAxle || CFG.rearAssist) {
    const w = size * 2.6, h = size * 0.2, bx = x - w / 2, by = y + size * 0.62;
    rrect(bx, by, w, h, h * 0.3, '#1a1d22');
    rrect(bx, by, Math.max(h, w * clamp(S.soc, 0, 1)), h, h * 0.3, S.soc < 0.2 ? '#c4161c' : '#d8d4c4');
    if (Math.abs(S.ima) > 0.02) { ctx.fillStyle = S.ima > 0 ? '#5fc46a' : '#4f9fdf'; ctx.fillRect(x, by + h * 1.4, (S.ima > 0 ? 1 : -1) * w / 2 * Math.min(1, Math.abs(S.ima)), h * 0.7); }
    if (S.autoStop) { ctx.fillStyle = '#5fc46a'; ctx.font = `700 ${Math.round(size * 0.34)}px "IBM Plex Mono", monospace`; ctx.fillText('AUTO STOP', x, by + h * 3.4); }
  }
  // The traction light (cars with ABS or traction control): the orange skidding-car symbol, lit while either works and for
  // 3 seconds after, under the gear letter's left side
  const lamp = (txt, col, row) => { rrect(x - size * 2.25, y + size * (0.42 + row * 0.7), size * 1.5, size * 0.58, size * 0.12, col);
    ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(size * 0.36)}px "IBM Plex Mono", monospace`; ctx.fillText(txt, x - size * 1.5, y + size * (0.71 + row * 0.7)); };
  const trac = tractionLit();
  if (trac) tractionIcon(x - size * 1.5, y + size * 0.6, size * 0.95);
  if (S.low) lamp('4LO', '#2f9e5a', trac ? 1 : 0);   // the transfer case in low range
  else if (S.fwd) lamp('4WD', '#2f9e5a', trac ? 1 : 0);   // a part-time transfer case in 4H
  if (S.regenMode) lamp('REGEN', S.regenOn ? '#2f9e5a' : '#25502f', trac ? 1 : 0);   // Greta's regen mode (bright while it is charging)
  if ((flashOwn() ?? S.lightsOn) && !CFG.horse) headlampIcon(x + size * 1.5, y + size * 0.72, size * 0.9);   // the green headlight symbol
  // VTEC light on the other side, lit while the engine is on the high cam
  if (S.vtec) {
    rrect(x - size * 2.25, y - size * 0.32, size * 1.5, size * 0.64, size * 0.12, '#3fa34d');
    ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(size * 0.38)}px "IBM Plex Mono", monospace`;
    ctx.fillText('VTEC', x - size * 1.5, y + size * 0.02);
  }
}
// The headlight symbol in green: a lens shape with four beams to its left, centered on (x, y), s across
function headlampIcon(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 24, s / 24);
  ctx.fillStyle = '#3fcf6a'; ctx.strokeStyle = '#3fcf6a'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(2, -7); ctx.bezierCurveTo(12, -7, 12, 7, 2, 7); ctx.closePath(); ctx.fill();
  for (const yy of [-6, -2, 2, 6]) { ctx.beginPath(); ctx.moveTo(-1, yy); ctx.lineTo(-10, yy + 2); ctx.stroke(); }
  ctx.restore();
}
// Whether the traction light is on: ABS or traction control working now, or within the last 3 seconds
const tractionLit = () => !!(CFG.abs || CFG.tcs || (CFG.electric && !CFG.horse)) && S.tracT !== undefined && S.t - S.tracT < 3;
// The traction light's symbol, in orange, centered on (x, y), s across: a car from behind with two wavy skid marks under it
function tractionIcon(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 24, s / 24);
  ctx.fillStyle = '#ff8a1a'; ctx.strokeStyle = '#ff8a1a'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-9, 1); ctx.lineTo(-7, -6); ctx.quadraticCurveTo(0, -9, 7, -6); ctx.lineTo(9, 1); ctx.lineTo(9, 5); ctx.lineTo(-9, 5); ctx.closePath(); ctx.fill();   // the body
  ctx.fillRect(-9, 5, 4, 3); ctx.fillRect(5, 5, 4, 3);                                                          // the tires
  ctx.fillStyle = '#1a1208'; ctx.fillRect(-5.5, -5, 11, 3.5);                                                   // the back window
  ctx.lineWidth = 1.8;
  for (const sx of [-6, 6]) { ctx.beginPath(); ctx.moveTo(sx - 2, 10); ctx.bezierCurveTo(sx + 2, 12, sx - 3, 14, sx + 1, 17); ctx.stroke(); }   // the skid marks
  ctx.restore();
}
// Shifter knob offset for the current gear, from the car's gate diagram (neutral sits in the middle)
function shiftOffset(sx, sy) {
  const g = S.grinding ? S.grindG : S.gear, slots = CFG.gate.slots;
  const [gx, gy] = slots[String(g)] || slots['0'];
  const half = S.grinding ? 0.5 : 1;   // a gear being floated sits in its column, half way along it
  const [nx, ny] = slots['0'];   // measured from this car's own neutral
  return [(gx - nx) / 35 * sx, (gy - ny) / 30 * sy * half];
}
// Steering wheel turn per radian of road-wheel angle: a real car's ~14:1 ratio, so full lock (0.5 rad) is about 400 degrees each way
const STEER_RATIO = 14;
// Steering wheel: rim, spokes at the given angles, and a center pad; turned by the steering input
function wheel(cx, cy, r, rimW, spokes, spokeW, padR, rimCol, padCol) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(S.swA || 0);
  ctx.strokeStyle = rimCol; ctx.lineCap = 'round';
  ctx.lineWidth = spokeW;
  for (const a of spokes) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); }
  ctx.lineWidth = rimW; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = padCol; ctx.beginPath(); ctx.ellipse(0, 0, padR * 1.25, padR, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// 1990 pickup: sitting high behind an upright windshield, a long flat hood ahead, a boxy dash and a long floor stick
function drawPickupInterior() {
  const W = VW, H = VH, m = Math.min(W, H), dashY = H * 0.71;
  // The hood: white, flat and long, centered right of the driver
  ipoly([[W * 0.16, dashY + 1], [W * 0.33, H * 0.625], [W * 0.83, H * 0.625], [W * 0.99, dashY + 1]], '#d8d3c6');
  ipoly([[W * 0.33, H * 0.625], [W * 0.83, H * 0.625], [W * 0.82, H * 0.632], [W * 0.34, H * 0.632]], '#c4beb0');
  // Roof edge, sun visor over the driver, and the mirror in the middle of the car
  ipoly([[0, 0], [W, 0], [W, H * 0.045], [0, H * 0.06]], '#2b2722');
  rrect(W * 0.1, H * 0.015, W * 0.26, H * 0.045, m * 0.01, '#8a7f6c');
  ctx.fillStyle = '#1b1815'; ctx.fillRect(W * 0.665, H * 0.04, W * 0.006, H * 0.03);
  rrect(W * 0.6, H * 0.065, W * 0.13, H * 0.045, m * 0.008, '#1b1815');
  rrect(W * 0.606, H * 0.071, W * 0.118, H * 0.033, m * 0.006, '#5e7083');
  // Upright A-pillars, both slim (the side glass shows past the near one), with a strip of door beyond the far one
  ipoly([[W * 0.03, 0], [W * 0.07, 0], [W * 0.11, dashY], [W * 0.065, dashY + H * 0.02]], '#1d1a17');
  ipoly([[W * 0.955, 0], [W * 0.985, 0], [W * 0.965, dashY], [W * 0.94, dashY]], '#1d1a17');
  ipoly([[W * 0.985, 0], [W, 0], [W, dashY], [W * 0.965, dashY]], '#26221e');
  if (CFG.turbo || CFG.sc) pillarBoost(W * 0.09, dashY - H * 0.075, m * 0.028);
  // Dash: a flat top and a square face in brown-gray vinyl
  ipoly([[0, dashY - H * 0.015], [W, dashY - H * 0.015], [W, H], [0, H]], '#2c2823');
  ipoly([[0, dashY - H * 0.015], [W, dashY - H * 0.015], [W, dashY + H * 0.012], [0, dashY + H * 0.012]], '#3a352e');
  // Passenger side: vents, a cassette radio in the middle and a glovebox
  for (const vx of [0.735, 0.86]) {
    rrect(W * vx, dashY + H * 0.04, W * 0.09, H * 0.05, m * 0.006, '#141210');
    ctx.fillStyle = '#2e2a25'; for (let k = 1; k < 4; k++) ctx.fillRect(W * vx, dashY + H * (0.04 + 0.0125 * k), W * 0.09, Math.max(1, H * 0.003));
  }
  rrect(W * 0.735, dashY + H * 0.11, W * 0.1, H * 0.06, m * 0.006, '#141210');
  rrect(W * 0.76, dashY + H * 0.125, W * 0.05, H * 0.018, 2, '#6b8f4e');
  for (const kx of [0.745, 0.825]) { ctx.fillStyle = '#3a352e'; ctx.beginPath(); ctx.arc(W * kx, dashY + H * 0.14, m * 0.012, 0, Math.PI * 2); ctx.fill(); }
  gatePlate(W * 0.85, dashY + H * 0.1, W * 0.135, H * 0.18, '#1a1714');
  dashPedals(W * 0.15, dashY + H * 0.03, W * 0.13, H * 0.18, '#1a1714');
  // Instrument binnacle: a square hood over speedo and tach in front of the driver
  rrect(W * 0.3, dashY - H * 0.06, W * 0.4, H * 0.24, m * 0.02, '#1c1916');
  rrect(W * 0.315, dashY - H * 0.035, W * 0.37, H * 0.2, m * 0.012, '#0e0c0a');
  const gr = m * 0.075, gy = dashY + H * 0.06;
  clusterGauges(W * 0.585, W * 0.415, gy, gr);
  clusterGear(W * 0.5, gy - gr * 0.62, gr * 0.5);
  miniGauge(W * 0.5, gy + gr * 0.55, gr * 0.32, fuelFrac(), 'FUEL');
  // Long floor shifter in the middle of the cab, its ball knob moving through the gate
  const [ox, oy] = shiftOffset(W * 0.035, H * 0.04);
  const bx = W * 0.75, by = H * 1.02, kx = W * 0.715 + ox, ky = H * 0.8 + oy;
  ctx.strokeStyle = '#141210'; ctx.lineWidth = Math.max(3, m * 0.012); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(kx, ky); ctx.stroke();
  ctx.fillStyle = '#0f0d0b'; ctx.beginPath(); ctx.arc(kx, ky, m * 0.026, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a352e'; ctx.beginPath(); ctx.arc(kx - m * 0.008, ky - m * 0.008, m * 0.008, 0, Math.PI * 2); ctx.fill();
  // A big, thin-rimmed four-spoke wheel
  wheel(W * 0.5, H * 0.955, m * 0.21, m * 0.026, [0, Math.PI, Math.PI * 0.62, Math.PI * 0.38], m * 0.022, m * 0.06, '#151310', '#24201c');
}

// 1991 Celica: sitting low under a raked windshield and a low roof, a curved pod over the dials, a center console
function drawCelicaInterior() {
  const W = VW, H = VH, m = Math.min(W, H), dashY = H * 0.665;
  // Only the far edge of the sloping hood shows, with the pop-up headlights standing at its corners
  ipoly([[W * 0.2, dashY + 1], [W * 0.36, H * 0.645], [W * 0.82, H * 0.645], [W * 0.97, dashY + 1]], '#2f6b6e');
  rrect(W * 0.385, H * 0.628, W * 0.075, H * 0.02, 2, '#1d2630');
  rrect(W * 0.745, H * 0.628, W * 0.075, H * 0.02, 2, '#1d2630');
  // Low roof and a heavily raked windshield: slim pillars leaning out toward the top corners
  ipoly([[0, 0], [W, 0], [W, H * 0.065], [W * 0.5, H * 0.085], [0, H * 0.075]], '#202022');
  ctx.fillStyle = '#18181a'; ctx.fillRect(W * 0.665, H * 0.07, W * 0.006, H * 0.025);
  rrect(W * 0.6, H * 0.092, W * 0.13, H * 0.042, m * 0.008, '#18181a');
  rrect(W * 0.606, H * 0.098, W * 0.118, H * 0.03, m * 0.006, '#5e7083');
  ipoly([[W * 0.035, H * 0.075], [W * 0.085, H * 0.075], [W * 0.125, dashY], [W * 0.075, dashY + H * 0.02]], '#18181a');
  ipoly([[W * 0.945, H * 0.068], [W * 0.975, H * 0.066], [W * 0.985, dashY], [W * 0.955, dashY]], '#18181a');
  if (CFG.turbo || CFG.sc) pillarBoost(W * 0.1, dashY - H * 0.06, m * 0.028);
  // Dash: a sweeping curved top in gray plastic, falling away to the passenger side
  ctx.fillStyle = '#222224'; ctx.beginPath();
  ctx.moveTo(0, dashY + H * 0.02); ctx.quadraticCurveTo(W * 0.5, dashY - H * 0.03, W, dashY + H * 0.04);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a3a3e'; ctx.lineWidth = Math.max(1.5, m * 0.004); ctx.beginPath();
  ctx.moveTo(0, dashY + H * 0.02); ctx.quadraticCurveTo(W * 0.5, dashY - H * 0.03, W, dashY + H * 0.04); ctx.stroke();
  // Center console: HVAC knobs and vents, then the short shifter in its boot
  ipoly([[W * 0.66, H], [W * 0.7, dashY + H * 0.05], [W * 0.86, dashY + H * 0.06], [W * 0.92, H]], '#1a1a1c');
  for (const vx of [0.71, 0.79]) {
    rrect(W * vx, dashY + H * 0.075, W * 0.065, H * 0.035, m * 0.006, '#101012');
    ctx.fillStyle = '#2c2c30'; for (let k = 1; k < 3; k++) ctx.fillRect(W * vx, dashY + H * (0.075 + 0.0117 * k), W * 0.065, Math.max(1, H * 0.003));
  }
  for (const kx of [0.725, 0.775, 0.825]) {
    ctx.fillStyle = '#0f0f11'; ctx.beginPath(); ctx.arc(W * kx, dashY + H * 0.15, m * 0.017, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2552f'; ctx.fillRect(W * kx - 1, dashY + H * 0.15 - m * 0.015, 2, m * 0.008);
  }
  const [ox, oy] = shiftOffset(W * 0.022, H * 0.03);
  const bx = W * 0.79, by = H * 0.95, kx = bx + ox, ky = H * 0.87 + oy;
  ipoly([[bx - W * 0.04, by + H * 0.05], [bx - W * 0.015, ky + H * 0.02], [bx + W * 0.015, ky + H * 0.02], [bx + W * 0.04, by + H * 0.05]], '#0d0d0f');
  ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = Math.max(3, m * 0.012); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(kx, ky); ctx.stroke();
  rrect(kx - m * 0.022, ky - m * 0.03, m * 0.044, m * 0.05, m * 0.016, '#0f0f11');
  gatePlate(W * 0.87, dashY + H * 0.12, W * 0.12, H * 0.17, '#141416');
  dashPedals(W * 0.16, dashY + H * 0.06, W * 0.11, H * 0.17, '#141416');
  // Instrument pod: a curved hood over a big tach and speedo, with fuel and temperature at the sides
  ctx.fillStyle = '#18181a'; ctx.beginPath();
  ctx.moveTo(W * 0.28, dashY + H * 0.2); ctx.lineTo(W * 0.28, dashY + H * 0.01);
  ctx.quadraticCurveTo(W * 0.5, dashY - H * 0.1, W * 0.72, dashY + H * 0.01); ctx.lineTo(W * 0.72, dashY + H * 0.2); ctx.closePath(); ctx.fill();
  rrect(W * 0.295, dashY + H * 0.005, W * 0.41, H * 0.18, m * 0.03, '#0b0b0c');
  const gr = m * 0.072, gy = dashY + H * 0.085;
  clusterGauges(W * 0.435, W * 0.565, gy, gr);
  clusterGear(W * 0.5, gy - gr * 0.55, gr * 0.42);
  miniGauge(W * 0.335, gy + gr * 0.15, gr * 0.42, fuelFrac(), 'FUEL');
  miniGauge(W * 0.665, gy + gr * 0.15, gr * 0.42, tempFrac(), 'TEMP');
  // A smaller, thick-rimmed three-spoke sport wheel
  wheel(W * 0.5, H * 0.965, m * 0.18, m * 0.034, [0, Math.PI, Math.PI / 2], m * 0.03, m * 0.05, '#121214', '#1f1f22');
}
// Pedal readout set into the dash: clutch (with its bite zone), brake and throttle, and the K/J hold levels
function dashPedals(x, y, w, h, bg) {
  rrect(x, y, w, h, Math.min(w, h) * 0.08, bg);
  const pad = w * 0.1, bw = (w - pad * 4) / 3, top = y + h * 0.1, bh = h * 0.66;
  const bars = [['C', S.clutch, CLU_HOLD], ['B', S.brake, null], ['T', S.thr, THR_HOLD]];
  bars.forEach(([lab, v, hold], i) => {
    const bx = x + pad + i * (bw + pad);
    ctx.fillStyle = '#100e0c'; ctx.fillRect(bx, top, bw, bh);
    if (lab === 'C') { ctx.fillStyle = 'rgba(149,196,110,.28)'; ctx.fillRect(bx, top + bh * 0.15, bw, bh * 0.3); }   // bite: 55% to 85% of travel
    ctx.fillStyle = lab === 'B' ? '#c8553d' : '#e3a24a';
    ctx.fillRect(bx, top + bh * (1 - v), bw, bh * v);
    if (hold !== null) { ctx.fillStyle = '#e8c84a'; ctx.fillRect(bx - 2, top + bh * (1 - hold) - 1, bw + 4, 2); }
    ctx.fillStyle = '#8c8170'; ctx.font = `${Math.round(h * 0.11)}px "IBM Plex Mono", monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab, bx + bw / 2, top + bh + h * 0.12);
  });
}
// Shift-pattern plate: the car's gate, gear labels, and a dot for the lever (half way while a gear is floated)
function gatePlate(x, y, w, h, bg) {
  rrect(x, y, w, h, Math.min(w, h) * 0.1, bg);
  const sc = Math.min(w / 150, h / 120) * 0.92, ox = x + (w - 150 * sc) / 2, oy = y + (h - 120 * sc) / 2;
  ctx.save(); ctx.translate(ox, oy); ctx.scale(sc, sc);
  ctx.strokeStyle = '#4a3f30'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke(new Path2D(CFG.gate.lines));
  ctx.fillStyle = '#8c8170'; ctx.font = '14px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const L = CFG.gate.labels;
  for (const [g, [gx, gy]] of Object.entries(CFG.gate.slots)) {
    if (g === '0') { if (L) ctx.fillText(L[0], gx + 22, gy); continue; }
    if (L) ctx.fillText(L[g], gx + 22, gy); else ctx.fillText(g === '-1' ? 'R' : g, gx, gy < 60 ? gy - 16 : gy + 16);
  }
  const neu = CFG.gate.slots[0], tgt = S.grinding ? CFG.gate.slots[S.grindG] : null;
  const p = tgt ? [(neu[0] + tgt[0]) / 2, (neu[1] + tgt[1]) / 2] : (CFG.gate.slots[S.gear] || neu);
  ctx.fillStyle = '#eae2cf'; ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// Aftermarket boost gauge in a pod on the driver's A-pillar, fitted with the turbo kit
function pillarBoost(x, y, r) {
  ctx.fillStyle = '#0d0c0b'; ctx.beginPath(); ctx.arc(x, y, r * 1.3, 0, Math.PI * 2); ctx.fill();
  miniGauge(x, y, r, clamp(boostNow(), 0, 1), 'BOOST');
}
// 2007 Ram 3500: sitting very high over a long red hood with a raised center, a big square dash in slate gray,
// a four-dial cluster, a four-spoke wheel with an airbag pad and the tall G56 stick in the middle
function drawRamInterior() {
  const W = VW, H = VH, m = Math.min(W, H), dashY = H * 0.72;
  // The hood fills the lower windshield, with a raised center section
  ipoly([[W * 0.12, dashY + 1], [W * 0.27, H * 0.6], [W * 0.88, H * 0.6], [W * 0.995, dashY + 1]], '#9e1b1f');
  ipoly([[W * 0.44, H * 0.6], [W * 0.71, H * 0.6], [W * 0.75, dashY + 1], [W * 0.4, dashY + 1]], '#b0262a');
  ipoly([[W * 0.27, H * 0.6], [W * 0.88, H * 0.6], [W * 0.875, H * 0.607], [W * 0.28, H * 0.607]], '#7d1518');
  // Roof edge, sun visor, overhead console and mirror
  ipoly([[0, 0], [W, 0], [W, H * 0.05], [0, H * 0.06]], '#3a3d42');
  rrect(W * 0.1, H * 0.015, W * 0.26, H * 0.045, m * 0.01, '#6f7177');
  rrect(W * 0.55, H * 0.0, W * 0.22, H * 0.06, m * 0.01, '#2e3135');
  ctx.fillStyle = '#1b1c1f'; ctx.fillRect(W * 0.665, H * 0.06, W * 0.006, H * 0.025);
  rrect(W * 0.595, H * 0.08, W * 0.145, H * 0.05, m * 0.008, '#1b1c1f');
  rrect(W * 0.602, H * 0.087, W * 0.131, H * 0.036, m * 0.006, '#5e7083');
  // A-pillars, fairly upright on a big truck
  ipoly([[W * 0.03, 0], [W * 0.07, 0], [W * 0.105, dashY], [W * 0.065, dashY + H * 0.02]], '#2a2c30');
  ipoly([[W * 0.95, 0], [W * 0.985, 0], [W * 0.975, dashY], [W * 0.945, dashY]], '#2a2c30');
  ipoly([[W * 0.985, 0], [W, 0], [W, dashY], [W * 0.975, dashY]], '#34373c');
  if (CFG.sc || CFG.boostPsi > 30) pillarBoost(W * 0.085, dashY - H * 0.08, m * 0.028);
  // Dash: a big square top and face in slate gray
  ipoly([[0, dashY - H * 0.02], [W, dashY - H * 0.02], [W, H], [0, H]], '#3b3e44');
  ipoly([[0, dashY - H * 0.02], [W, dashY - H * 0.02], [W, dashY + H * 0.015], [0, dashY + H * 0.015]], '#484c53');
  // Center stack: vents, radio, climate knobs; then the pedal readout and gate plate
  for (const vx of [0.72, 0.8]) {
    rrect(W * vx, dashY + H * 0.035, W * 0.065, H * 0.05, m * 0.006, '#1d1f22');
    ctx.fillStyle = '#3b3e44'; for (let k = 1; k < 4; k++) ctx.fillRect(W * vx, dashY + H * (0.035 + 0.0125 * k), W * 0.065, Math.max(1, H * 0.003));
  }
  rrect(W * 0.72, dashY + H * 0.1, W * 0.145, H * 0.06, m * 0.006, '#17181b');
  rrect(W * 0.75, dashY + H * 0.115, W * 0.085, H * 0.022, 2, '#4f8fbf');
  gatePlate(W * 0.875, dashY + H * 0.03, W * 0.115, H * 0.17, '#2c2f34');
  dashPedals(W * 0.135, dashY + H * 0.035, W * 0.12, H * 0.18, '#2c2f34');
  // Instrument cluster: a deep hood over tach and speedo, with fuel, temp, oil and volts at the corners
  rrect(W * 0.285, dashY - H * 0.07, W * 0.43, H * 0.25, m * 0.03, '#2a2c30');
  rrect(W * 0.3, dashY - H * 0.045, W * 0.4, H * 0.21, m * 0.02, '#0e0f10');
  const gr = m * 0.075, gy = dashY + H * 0.055;
  clusterGauges(W * 0.415, W * 0.585, gy, gr);
  clusterGear(W * 0.5, gy - gr * 0.62, gr * 0.5);
  miniGauge(W * 0.335, gy - gr * 0.45, gr * 0.36, fuelFrac(), 'FUEL');
  miniGauge(W * 0.665, gy - gr * 0.45, gr * 0.36, tempFrac(), 'TEMP');
  miniGauge(W * 0.335, gy + gr * 0.65, gr * 0.36, S.engineOn ? clamp(0.3 + S.rpm / 6000, 0, 1) : 0, 'OIL');
  miniGauge(W * 0.665, gy + gr * 0.65, gr * 0.36, S.engineOn ? 0.62 : 0.45, 'VOLTS');
  // The tall G56 stick
  const [ox, oy] = shiftOffset(W * 0.04, H * 0.045);
  const bx = W * 0.81, by = H * 1.02, kx = W * 0.79 + ox, ky = H * 0.84 + oy;   // right of the cluster, clear of the wheel
  ipoly([[bx - W * 0.04, H], [bx - W * 0.015, H * 0.94], [bx + W * 0.015, H * 0.94], [bx + W * 0.04, H]], '#1a1b1e');
  ctx.strokeStyle = '#16171a'; ctx.lineWidth = Math.max(3, m * 0.013); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(kx, ky); ctx.stroke();
  rrect(kx - m * 0.026, ky - m * 0.03, m * 0.052, m * 0.05, m * 0.02, '#111214');
  // A big four-spoke wheel with an airbag pad
  wheel(W * 0.5, H * 0.95, m * 0.22, m * 0.032, [0, Math.PI, Math.PI * 0.65, Math.PI * 0.35], m * 0.03, m * 0.085, '#1a1b1e', '#2a2c30');
}
// The roster cars share one cabin, set up per car (ix): how much hood shows and what is on it, an open top or a roof,
// upright or raked pillars, the dash colors, a curved pod or a square binnacle over the dials, and the wheel.
function drawSportInterior(ix) {
  const W = VW, H = VH, m = Math.min(W, H);
  const hoodY = H * ix.hoodY, dashY = hoodY + H * (ix.long ? 0.06 : ix.mid ? 0.008 : 0.025);
  const paint = CFG.paint || CARS[CFG.body].paint, hoodTop = tint(paint, 0.06), hoodEdge = tint(paint, -0.2);
  // The hood, centered right of the driver
  ipoly([[W * 0.18, dashY + 1], [W * 0.35, hoodY], [W * 0.83, hoodY], [W * 0.98, dashY + 1]], paint);
  ipoly([[W * 0.35, hoodY], [W * 0.83, hoodY], [W * 0.82, hoodY + H * 0.006], [W * 0.36, hoodY + H * 0.006]], hoodEdge);
  if (ix.bulge) ipoly([[W * 0.47, hoodY], [W * 0.71, hoodY], [W * 0.75, dashY + 1], [W * 0.43, dashY + 1]], hoodTop);
  if (ix.stripes) for (const o of [-0.035, 0.035]) ipoly([[W * (0.585 + o - 0.012), hoodY], [W * (0.585 + o + 0.012), hoodY],
    [W * (0.585 + o * 2.2 + 0.03), dashY + 1], [W * (0.585 + o * 2.2 - 0.03), dashY + 1]], '#e8e4da');
  if (ix.scoop) { ipoly([[W * 0.53, hoodY + H * 0.004], [W * 0.65, hoodY + H * 0.004], [W * 0.67, hoodY + H * 0.03], [W * 0.51, hoodY + H * 0.03]], hoodTop);
    rrect(W * 0.54, hoodY + H * 0.006, W * 0.1, H * 0.008, 1, '#141210'); }
  // Fender humps at the hood corners: the FD's rounded wings, the 911's frog eyes
  if (ix.humps) for (const [x0, x1] of [[0.29, 0.43], [0.75, 0.89]]) {
    ctx.fillStyle = paint; ctx.beginPath(); ctx.moveTo(W * x0, dashY);
    ctx.quadraticCurveTo(W * (x0 + x1) / 2, hoodY - H * 0.06, W * x1, dashY); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = hoodEdge; ctx.lineWidth = Math.max(1, m * 0.003); ctx.stroke();
  }
  if (ix.popups) { rrect(W * 0.38, hoodY - H * 0.017, W * 0.075, H * 0.02, 2, '#1d2630'); rrect(W * 0.74, hoodY - H * 0.017, W * 0.075, H * 0.02, 2, '#1d2630'); }
  if (ix.open) {
    // Roadster: no roof, just the windshield frame, thin pillars and the mirror on the glass
    ipoly([[W * 0.08, H * 0.2], [W * 0.98, H * 0.18], [W * 0.98, H * 0.205], [W * 0.08, H * 0.225]], ix.trim);
    ipoly([[W * 0.08, H * 0.2], [W * 0.105, H * 0.2], [W * 0.15, dashY], [W * 0.1, dashY]], ix.trim);
    ipoly([[W * 0.96, H * 0.18], [W * 0.98, H * 0.18], [W * 0.95, dashY], [W * 0.925, dashY]], ix.trim);
    rrect(W * 0.6, H * 0.205, W * 0.12, H * 0.035, m * 0.006, '#18181a'); rrect(W * 0.606, H * 0.21, W * 0.108, H * 0.025, m * 0.005, '#5e7083');
  } else if (ix.upright) {
    ipoly([[0, 0], [W, 0], [W, H * 0.05], [0, H * 0.065]], ix.trim);
    rrect(W * 0.6, H * 0.07, W * 0.13, H * 0.042, m * 0.008, '#18181a'); rrect(W * 0.606, H * 0.076, W * 0.118, H * 0.03, m * 0.006, '#5e7083');
    ipoly([[W * 0.03, 0], [W * 0.07, 0], [W * 0.11, dashY], [W * 0.065, dashY + H * 0.02]], ix.trim);
    ipoly([[W * 0.955, 0], [W * 0.985, 0], [W * 0.965, dashY], [W * 0.94, dashY]], ix.trim);
    ipoly([[W * 0.985, 0], [W, 0], [W, dashY], [W * 0.965, dashY]], ix.dash);
  } else {
    // Low roof and a raked windshield, as in the Celica
    ipoly([[0, 0], [W, 0], [W, H * 0.065], [W * 0.5, H * 0.085], [0, H * 0.075]], ix.trim);
    rrect(W * 0.6, H * 0.092, W * 0.13, H * 0.042, m * 0.008, '#18181a'); rrect(W * 0.606, H * 0.098, W * 0.118, H * 0.03, m * 0.006, '#5e7083');
    ipoly([[W * 0.035, H * 0.075], [W * 0.085, H * 0.075], [W * 0.125, dashY], [W * 0.075, dashY + H * 0.02]], ix.trim);
    ipoly([[W * 0.945, H * 0.068], [W * 0.975, H * 0.066], [W * 0.985, dashY], [W * 0.955, dashY]], ix.trim);
  }
  if (CFG.turbo || CFG.sc) pillarBoost(W * (ix.open ? 0.135 : ix.upright ? 0.09 : 0.1), dashY - H * 0.06, m * 0.028);
  // Dash: a sweeping top falling away to the passenger side
  ctx.fillStyle = ix.dash; ctx.beginPath();
  ctx.moveTo(0, dashY + H * 0.02); ctx.quadraticCurveTo(W * 0.5, dashY - H * 0.03, W, dashY + H * 0.04);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = tint(ix.dash, 0.15); ctx.lineWidth = Math.max(1.5, m * 0.004); ctx.beginPath();
  ctx.moveTo(0, dashY + H * 0.02); ctx.quadraticCurveTo(W * 0.5, dashY - H * 0.03, W, dashY + H * 0.04); ctx.stroke();
  // Center console, angled toward the driver in the cockpit-style cars
  const cw = ix.wrap ? 0.03 : 0;
  ipoly([[W * (0.66 - cw), H], [W * (0.7 - cw), dashY + H * 0.05], [W * 0.86, dashY + H * 0.06], [W * 0.92, H]], tint(ix.dash, -0.2));
  for (const vx of [0.71, 0.79]) {
    rrect(W * vx, dashY + H * 0.075, W * 0.065, H * 0.035, m * 0.006, '#101012');
    ctx.fillStyle = '#2c2c30'; for (let k = 1; k < 3; k++) ctx.fillRect(W * vx, dashY + H * (0.075 + 0.0117 * k), W * 0.065, Math.max(1, H * 0.003));
  }
  if (ix.screen) {
    // The R34's multifunction display on top of the dash: boost, read straight off the turbos
    rrect(W * 0.715, dashY - H * 0.005, W * 0.12, H * 0.055, m * 0.006, '#0b0d10');
    ctx.fillStyle = '#7fd4ff'; ctx.font = `${Math.round(H * 0.022)}px "IBM Plex Mono", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('BOOST ' + (boostNow() * CFG.boostPsi).toFixed(1), W * 0.775, dashY + H * 0.022);
  }
  for (const kx of [0.725, 0.775, 0.825]) {
    ctx.fillStyle = '#0f0f11'; ctx.beginPath(); ctx.arc(W * kx, dashY + H * 0.15, m * 0.017, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2552f'; ctx.fillRect(W * kx - 1, dashY + H * 0.15 - m * 0.015, 2, m * 0.008);
  }
  if (isColumnShift()) {
    // Three on the tree: a chrome lever from the column's right side, past the wheel's rim; it swings up and down for the
    // gear and comes toward you (bigger, lower on the screen) for R and 1
    const L = columnLeverPos(), px = W * 0.5 + m * 0.04, py = H * 0.9, ex = W * 0.5 + m * (0.3 - L.pull * 0.012), ey = H * 0.885 - L.up * m * 0.035 + L.pull * m * 0.008;
    ctx.lineCap = 'round'; ctx.strokeStyle = '#8f8f8a'; ctx.lineWidth = Math.max(3, m * 0.011);
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = '#d6d6d0'; ctx.lineWidth = Math.max(1, m * 0.004); ctx.beginPath(); ctx.moveTo(px, py - m * 0.003); ctx.lineTo(ex, ey - m * 0.003); ctx.stroke();
    ctx.fillStyle = '#0f0f11'; ctx.beginPath(); ctx.arc(ex, ey, m * (0.02 - L.pull * 0.002), 0, Math.PI * 2); ctx.fill();
  } else {
  const [ox, oy] = shiftOffset(W * 0.022, H * 0.03);
  const bx = W * 0.79, by = H * 0.95, kx = bx + ox, ky = H * 0.87 + oy;
  ipoly([[bx - W * 0.04, by + H * 0.05], [bx - W * 0.015, ky + H * 0.02], [bx + W * 0.015, ky + H * 0.02], [bx + W * 0.04, by + H * 0.05]], '#0d0d0f');
  ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = Math.max(3, m * 0.012); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(kx, ky); ctx.stroke();
  ctx.fillStyle = '#0f0f11'; ctx.beginPath(); ctx.arc(kx, ky, m * 0.024, 0, Math.PI * 2); ctx.fill();
  }
  gatePlate(W * 0.87, dashY + H * 0.12, W * 0.12, H * 0.17, tint(ix.dash, -0.1));
  dashPedals(W * 0.16, dashY + H * 0.06, W * 0.11, H * 0.17, tint(ix.dash, -0.1));
  const gr = m * 0.072;
  if (ix.cluster === 'box') {
    // A square binnacle over the dials
    rrect(W * 0.3, dashY - H * 0.05, W * 0.4, H * 0.23, m * 0.02, tint(ix.dash, -0.15));
    rrect(W * 0.315, dashY - H * 0.027, W * 0.37, H * 0.19, m * 0.012, '#0b0b0c');
    const gy = dashY + H * 0.065;
    clusterGauges(W * 0.43, W * 0.57, gy, gr);
    clusterGear(W * 0.5, gy - gr * 0.6, gr * 0.45);
    miniGauge(W * 0.345, gy, gr * 0.4, fuelFrac(), 'FUEL'); miniGauge(W * 0.655, gy, gr * 0.4, tempFrac(), 'TEMP');
  } else {
    // A curved pod over the dials
    ctx.fillStyle = tint(ix.dash, -0.15); ctx.beginPath();
    ctx.moveTo(W * 0.28, dashY + H * 0.2); ctx.lineTo(W * 0.28, dashY + H * 0.01);
    ctx.quadraticCurveTo(W * 0.5, dashY - H * 0.1, W * 0.72, dashY + H * 0.01); ctx.lineTo(W * 0.72, dashY + H * 0.2); ctx.closePath(); ctx.fill();
    rrect(W * 0.295, dashY + H * 0.005, W * 0.41, H * 0.18, m * 0.03, '#0b0b0c');
    const gy = dashY + H * 0.085;
    clusterGauges(W * 0.435, W * 0.565, gy, gr);
    clusterGear(W * 0.5, gy - gr * 0.55, gr * 0.42);
    miniGauge(W * 0.335, gy + gr * 0.15, gr * 0.42, fuelFrac(), 'FUEL'); miniGauge(W * 0.665, gy + gr * 0.15, gr * 0.42, tempFrac(), 'TEMP');
  }
  if (ix.wheel === 3) wheel(W * 0.5, H * 0.965, m * 0.18, m * 0.034, [0, Math.PI, Math.PI / 2], m * 0.03, m * 0.05, '#121214', '#1f1f22');
  else wheel(W * 0.5, H * 0.96, m * 0.19, m * 0.03, [0, Math.PI, Math.PI * 0.62, Math.PI * 0.38], m * 0.026, m * 0.07, '#141416', '#232326');
}
