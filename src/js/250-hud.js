/* ---------- HUD ---------- */
function buildTach() {
  let s = '';
  const MAX = CFG.gaugeMax;
  for (let r = 0; r <= MAX; r += 500) {
    const a = (-135 + r / MAX * 270) * Math.PI / 180;
    const big = r % 1000 === 0;
    const r1 = 78, r2 = big ? 62 : 68;
    const col = r >= CFG.redZone ? '#e2552f' : '#8c8170';
    s += `<line x1="${100 + Math.sin(a) * r1}" y1="${100 - Math.cos(a) * r1}" x2="${100 + Math.sin(a) * r2}" y2="${100 - Math.cos(a) * r2}" stroke="${col}" stroke-width="2"/>`;
    if (big) s += `<text x="${100 + Math.sin(a) * 50}" y="${100 - Math.cos(a) * 50 + 4}" fill="#8c8170" font-size="12" text-anchor="middle" font-family="IBM Plex Mono,monospace">${r / 1000}</text>`;
  }
  $('ticks').innerHTML = s;
}

function hud() {
  $('dash').style.display = VIEW === 'cockpit' || VIEW === 'walk' ? 'none' : 'flex';
  $('pedals').style.display = VIEW === 'cockpit' || VIEW === 'walk' ? 'none' : 'flex';   // in the cab the pedals and gate are on the dash
  $('boostRow').style.display = (CFG.turbo || CFG.sc) ? '' : 'none';
  if (CFG.turbo || CFG.sc) $('boost').textContent = (boostNow() * CFG.boostPsi).toFixed(1) + ' psi';
  $('t').textContent = S.elapsed.toFixed(1) + ' s';
  $('pen').textContent = penalty().toFixed(1);
  $('reds').textContent = S.lap + ' / ' + CFG.laps;
  $('corn').textContent = S.best === null ? '—' : S.best.toFixed(1) + ' s';
  $('crash').textContent = (S.started ? S.elapsed - S.lapStart : 0).toFixed(1) + ' s';
  $('stalls').textContent = S.stalls;
  $('grinds').textContent = S.grinds;
  $('off').textContent = S.offT.toFixed(1) + ' s';
  $('eng').textContent = S.dead ? 'FINISHED' : S.engineOn ? (S.cut ? 'LIMITER' : 'RUNNING') : S.cranking > 0 ? 'CRANKING' : 'OFF';
  $('tempV').textContent = UNITS === 'mph' ? Math.round(S.temp * 9 / 5 + 32) + ' °F' : Math.round(S.temp) + ' °C';
  $('tempV').style.color = S.hot ? 'var(--bad)' : '';
  // Battery: any car with one (Greta's rear motor, the Insight's IMA, the ZR1X's e-axle, the EV1 and the Tesla), as a share
  // and in kWh left, and what it is doing (green while it drives, blue while it charges)
  const batK = CFG.horse ? 0 : CFG.rearAssist ? CFG.rearAssist.kWh : CFG.eAxle ? CFG.eAxle.kWh : CFG.hybrid ? CFG.hybrid.cap / 3.6e6 : CFG.battery ? CFG.battery.kWh : 0;
  $('batRow').style.display = batK ? '' : 'none';
  if (batK) {
    const doing = S.regenOn ? ' · regen' : S.assist ? ' · assist' : (S.ima || 0) > 0.02 ? ' · driving' : (S.ima || 0) < -0.02 ? ' · charging' : '';
    const kwh = x => batK < 2 ? x.toFixed(2) : batK < 50 ? x.toFixed(1).replace(/\.0$/, '') : String(Math.round(x));
    $('batV').textContent = `${Math.round(S.soc * 100)}% · ${kwh(S.soc * batK)} of ${kwh(batK)} kWh${doing}`;
    $('batV').style.color = S.soc < 0.2 ? '#ff6a5a' : (S.ima || 0) > 0.02 ? '#7fd88a' : (S.ima || 0) < -0.02 || S.regenOn ? '#7fc4ff' : '';
  }
  $('nosRow').style.display = CFG.nosHp ? '' : 'none';
  if (CFG.nosHp) { $('nosV').textContent = Math.round(S.nosLeft * 100) + '%'; $('nosV').style.color = S.nos ? '#7fd0ff' : ''; }
  // Fuel this drive, and the average economy over the distance driven
  $('fuelRow').style.display = CFG.electric ? 'none' : '';
  if (!CFG.electric) {
    const L = S.fuelUsed || 0, km = (S.odo || 0) / 1000, avg = km > 0.2 && L > 0.001 ? (UNITS === 'mph' ? ` · ${Math.round(km / 1.609 / (L / 3.785))} mpg` : ` · ${(L / km * 100).toFixed(1)} L/100km`) : '';
    $('fuelV').textContent = (UNITS === 'mph' ? (L / 3.785).toFixed(2) + ' gal' : L.toFixed(2) + ' L') + avg;
  }
  $('treadV').textContent = Math.round(S.tread) + '%';
  $('treadV').style.color = S.tread < 30 ? 'var(--bad)' : S.tread < 60 ? 'var(--accent)' : '';
  $('healthV').textContent = Math.round(S.health) + '%';
  $('healthV').style.color = S.health < 40 ? 'var(--bad)' : S.health < 70 ? 'var(--accent)' : '';
  $('hb').textContent = S.hand ? 'ON' : 'OFF';
  $('spd').textContent = fmtSpeed();
  $('rpm').textContent = Math.round(S.rpm) + ' rpm';
  $('gear').textContent = S.gear === 0 ? 'N' : S.gear === -1 ? 'R' : CFG.cvt ? 'D' : CFG.auto ? 'D' + (S.agear || 1) : S.gear;
  $('loLamp').hidden = !S.low && !S.fwd; $('loLamp').textContent = S.low ? '4LO' : '4WD';
  $('tracLamp').style.display = tractionLit() ? '' : 'none';
  $('hlLamp').style.display = S.lightsOn && !CFG.horse ? '' : 'none';   // (an SVG ignores the hidden property, so its display is set)
  $('needle').setAttribute('transform', `rotate(${-135 + clamp(S.rpm / CFG.gaugeMax, 0, 1) * 270} 100 100)`);
  $('pc').style.height = (S.clutch * 100) + '%';
  $('pt').style.height = (S.thr * 100) + '%';
  $('pb').style.height = (S.brake * 100) + '%';
  // While a shift is grinding, the dot sits halfway from neutral toward the gear being attempted
  const neu = CFG.gate.slots[0];
  const tgt = S.grinding ? CFG.gate.slots[S.grindG] : null;
  const p = tgt ? [(neu[0] + tgt[0]) / 2, (neu[1] + tgt[1]) / 2] : (CFG.gate.slots[S.gear] || neu);
  $('knobG').style.transform = `translate(${p[0] - 60}px,${p[1] - 60}px)`;
}

// Speed readout: km/h or mph, with one decimal place under 10
let UNITS = SETTINGS.units;   // mph by default; M switches to km/h (and the Settings menu)
function fmtSpeed() {
  const kph = Math.abs(S.v) * 3.6;
  if (UNITS === 'mph') { const mph = kph / 1.609344; return (mph < 10 ? mph.toFixed(1) : Math.round(mph)) + ' mph'; }
  return (kph < 10 ? kph.toFixed(1) : Math.round(kph)) + ' km/h';
}
// mph or km/h: only in Settings now (M is the open world's map)
function toggleUnits() {
  UNITS = UNITS === 'kph' ? 'mph' : 'kph';
  SETTINGS.units = UNITS; saveSettings();
}

