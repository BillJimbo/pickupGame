/* ---------- extended stats ---------- */
// The second part of the top left panel (#stats, under the damage diagram, 252): figures from the old trial sheet that
// nothing else on screen shows: economy now and for this drive, fuel or energy used, distance, temperature, power, boost,
// stalls and gear crunches. Closed unless opened (SETTINGS.xstats 'off' / 'on', also a row in Settings, which is how a
// controller reaches it). Nothing is worked out while it is closed. Open, it samples the car's own counters every quarter
// second of driving time, so "now" is what the last second really came to, and writes a row only when its text changes.
const XS = {want: null, st: null, body: '', win: [], at: 0, keys: '', els: {}, max: null};
const XS_MPG_TOP = 150, XS_L100_TOP = 99, XS_MIKWH_TOP = 15, XS_KWH100_TOP = 99;   // what coasting or crawling is held to
// The power the engine or motor is putting out this moment, in kW: what reaches the drivetrain (S.engT, which is what the
// fuel burned follows) and what any electric motor adds (S.ima, its share of that motor's full power)
function xsPowerKw() {
  const ima = Math.max(0, S.ima || 0), w = S.rpm * Math.PI / 30;
  if (CFG.electric) return Math.abs(S.v) < 0.3 ? 0 : ima * CFG.peakTq * (CFG.tqPeak || 7000) * Math.PI / 30 / 1000;
  const eng = S.engineOn ? Math.max(0, S.engT || 0) * w / 1000 : 0;
  const motor = CFG.hybrid ? CFG.hybrid.motorNm * w / 1000 : CFG.eAxle ? CFG.eAxle.kW : CFG.rearAssist ? CFG.rearAssist.kW : 0;
  return eng + ima * motor;
}
// A sample of the counters. A new drive, car or restart starts the window afresh, and so does a counter running backward
function xsSample() {
  const W = XS.win, last = W[W.length - 1], m = S.odo || 0, L = S.fuelUsed || 0;
  if (XS.st !== S || XS.body !== CFG.body || (last && (S.t < last.t || m < last.m || L < last.L))) { XS.st = S; XS.body = CFG.body; W.length = 0; }
  else if (last && S.t - last.t < 0.24) return;   // (paused or on foot, driving time stands still and the figures hold)
  W.push({t: S.t, m, L, kwh: S.kwhUsed || 0, kw: xsPowerKw()});
  if (W.length > 5) W.shift();
}
// Economy from meters covered and fuel (liters) or energy (kWh) spent. Miles go with mpg and mi/kWh, kilometers with the
// per-100 forms; coasting on a shut-off fuel supply, and crawling, are held to a top figure
function xsEconomy(m, used, electric) {
  const metric = UNITS === 'kph', top = (v, max, d) => v >= max ? max + '+' : v.toFixed(d);
  if (electric) {
    if (used < 0) return 'regen';
    if (metric) return top(used / (m / 1000) * 100, XS_KWH100_TOP, 1) + ' kWh/100';
    return (used > 1e-7 ? top(m / 1609.34 / used, XS_MIKWH_TOP, 1) : XS_MIKWH_TOP + '+') + ' mi/kWh';
  }
  if (metric) return top(used / (m / 1000) * 100, XS_L100_TOP, 1) + ' L/100';
  const mpg = ecoMpg(m / 1609.34, used);   // (400)
  return top(mpg, XS_MPG_TOP, mpg < 10 ? 1 : 0) + ' mpg';
}
// Economy over the last second. Coming to it as rates per hour keeps ecoMpg's "no fuel at all" floor out of the way of
// a small engine sipping at idle
function xsNow() {
  const W = XS.win, a = W[0], b = W[W.length - 1];
  if (W.length < 2 || !(b.t > a.t)) return '--';
  const hr = (b.t - a.t) / 3600, m = (b.m - a.m) / hr, used = (CFG.electric ? b.kwh - a.kwh : b.L - a.L) / hr;   // per hour
  const off = !S.engineOn && !S.autoStop && !S.assist;
  if (off) return '--';
  if (m < 1600) return CFG.electric || UNITS === 'kph' ? '--' : '0 mpg';   // (standing, or all but)
  return xsEconomy(m, used, CFG.electric);
}
function xsAverage() {
  const m = S.odo || 0, used = CFG.electric ? S.kwhUsed || 0 : S.fuelUsed || 0;
  if (m < 160) return '--';   // (a tenth of a mile before it means anything)
  return xsEconomy(m, used, CFG.electric);
}
// The rows this car has: [key, label, text, color]. A horse or a buggy burns nothing and has no gears to crunch
function xsRows() {
  const metric = UNITS === 'kph', m = S.odo || 0, d = metric ? m / 1000 : m / 1609.34;
  const dist = ['dist', 'Distance', d.toFixed(d < 10 ? 2 : 1) + (metric ? ' km' : ' mi')];
  if (CFG.horse) return [dist];
  const ev = CFG.electric, rows = [['now', ev ? 'Efficiency' : metric ? 'Fuel use' : 'Mileage', xsNow()], ['avg', 'This drive', xsAverage()]];
  if (ev) rows.push(['used', 'Energy used', (S.kwhUsed || 0).toFixed(2) + ' kWh']);
  else { const v = (S.fuelUsed || 0) / (metric ? 1 : 3.78541); rows.push(['used', 'Fuel used', v.toFixed(v < 10 ? 2 : 1) + (metric ? ' L' : ' gal')]); }
  rows.push(dist);
  const W = XS.win, kw = W.length ? W.reduce((a, s) => a + s.kw, 0) / W.length : 0, p = metric ? kw : kw * 1.34102;
  rows.push(['power', 'Power now', (p < 10 ? p.toFixed(1) : Math.round(p)) + (metric ? ' kW' : ' hp')]);
  rows.push(['temp', ev ? 'Motor temp' : 'Engine temp', metric ? Math.round(S.temp) + ' °C' : Math.round(S.temp * 9 / 5 + 32) + ' °F', S.hot ? 'var(--bad)' : '']);
  const bk = brakeTemp(); if (bk) rows.push(['brakes', 'Brake temp', metric ? Math.round(bk.t) + ' °C' : Math.round(bk.t * 9 / 5 + 32) + ' °F', ['', 'var(--accent)', 'var(--bad)'][bk.lv]]);   // (the hotter axle: 095)
  const tr = tireTemp(); if (tr) rows.push(['tires', 'Tire temp', metric ? Math.round(tr.t) + ' °C' : Math.round(tr.t * 9 / 5 + 32) + ' °F', {'-1': '#7db4e8', 0: '', 1: 'var(--accent)', 2: 'var(--bad)'}[tr.lv]]);   // (blue: too cold to grip its best. 096)
  if (CFG.turbo || CFG.sc) { const psi = boostNow() * CFG.boostPsi; rows.push(['boost', 'Boost', metric ? (psi * 0.0689476).toFixed(2) + ' bar' : psi.toFixed(1) + ' psi']); }
  if (!ev && !CFG.auto) rows.push(['stalls', 'Stalls', String(S.stalls || 0)], ['grinds', 'Gear crunches', String(S.grinds || 0)]);
  return rows;
}
// Both parts open are taller than a small window: the panel ends above the gauges (or the steering, on a touch screen)
// and scrolls inside
function xsFit(open) {
  let max = '';
  if (open) {
    const below = [$('dash'), $('tcL')].map(e => e && e.getClientRects().length ? e.getBoundingClientRect() : null).filter(r => r && r.height);
    const floor = below.length ? Math.min(...below.map(r => r.top)) : innerHeight;
    max = Math.max(140, Math.round(floor - $('stats').getBoundingClientRect().top - 8)) + 'px';
  }
  if (max !== XS.max) $('stats').style.maxHeight = XS.max = max;
}
function xsStep() {
  const d = $('xstats');
  if (XS.want !== SETTINGS.xstats) { XS.want = SETTINGS.xstats; d.open = XS.want === 'on'; XS.at = 0; }   // (a saved or changed setting)
  if (!d.open) { if (XS.max) xsFit(false); XS.win.length = 0; return; }
  xsSample();
  const now = performance.now();
  if (now - XS.at < 250) return;
  XS.at = now;
  const rows = xsRows(), keys = rows.map(r => r[0] + r[1]).join();
  if (keys !== XS.keys) {
    XS.keys = keys; XS.els = {};
    $('xsRows').innerHTML = rows.map(([k, label]) => `<div><span>${label}</span><b data-xs="${k}"></b></div>`).join('');
    for (const b of $('xsRows').querySelectorAll('b')) XS.els[b.dataset.xs] = b;
  }
  for (const [k, , text, color] of rows) {
    const b = XS.els[k];
    if (b.textContent !== text) b.textContent = text;
    if ((color || '') !== b.style.color) b.style.color = color || '';
  }
  xsFit(true);
}
$('xstats').addEventListener('toggle', () => {
  const v = $('xstats').open ? 'on' : 'off';
  if (v !== SETTINGS.xstats) { SETTINGS.xstats = v; saveSettings(); }
  XS.want = v; XS.at = 0;
});
// A click on either heading must not leave it holding the keyboard: Space is the e-brake and Enter starts the engine
$('stats').addEventListener('mousedown', e => { if (e.target.closest('summary')) e.preventDefault(); });
