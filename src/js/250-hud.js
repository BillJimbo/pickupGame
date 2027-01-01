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
  dmgHud();   // the damage diagram, top left (252)
  xsStep();   // and the extended stats under it (253)
  driftHud();   // the drift park's score (403)
  draftHud();   // the slipstream sign (094)
  $('spd').textContent = fmtSpeed();
  $('rpm').textContent = Math.round(S.rpm) + ' rpm';
  $('gear').textContent = S.gear === 0 ? 'N' : S.gear === -1 ? 'R' : CFG.cvt ? 'D' : CFG.auto ? 'D' + (S.agear || 1) : S.gear;
  $('loLamp').hidden = !S.low && !S.fwd; $('loLamp').textContent = S.low ? '4LO' : '4WD';
  $('tracLamp').style.display = tractionLit() ? '' : 'none';
  $('hlLamp').style.display = (flashOwn() ?? S.lightsOn) && !CFG.horse ? '' : 'none';   // (an SVG ignores the hidden property, so its display is set)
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

