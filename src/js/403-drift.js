/* ---------- Drift scoring at the drift park ---------- */
// A free drive on the drift park (RACEWAYS.drift, 047) is scored: points for how far sideways the car is and how fast,
// while it is sliding. Holding a drift, or linking it into the next one within a moment, raises the multiplier. Letting it
// come straight banks the points; spinning, hitting something or leaving the pavement loses them. The painted yellow zones
// round the bends count double. Each lap has its own total, and the best lap and the best single drift are kept (pt-drift).
let DRIFT_BEST = {lap: 0, one: 0};
try { const o = JSON.parse(localStorage.getItem('pt-drift')); if (o && +o.lap >= 0 && +o.one >= 0) DRIFT_BEST = {lap: Math.round(+o.lap) || 0, one: Math.round(+o.one) || 0}; } catch (e) {}
const DRIFT_ON = 0.21, DRIFT_SPIN = 1.75, DRIFT_MIN = 6.5, DRIFT_GRACE = 1.1;   // radians of slide, m/s, seconds to link the next one
// The park in the open world, while you are on its grounds (null anywhere else)
const driftRegion = () => {
  if (MAP_KIND !== 'world' || !WORLD || !WORLD.regions) return null;
  return WORLD.driftR || (WORLD.driftR = WORLD.regions.find(R => R.kind === 'drift') || null);
};
const driftHere = () => { const R = driftRegion(); return R && boxDist(R, S.x, S.y) === 0 ? R : null; };
const driftOn = () => (MAP_KIND === 'drift' || !!driftHere()) && EVT === null && RACE === null && LESSON === null && !SHOWCASE && !STUDIO && !WK.on && !S.finished;
// The zones: the bends themselves, from the way in to the way out. `clip`: cones on the inside, on the tighter ones
function driftZones() {
  const B = rwBuild(RACEWAYS.drift);
  return B.zones || (B.zones = B.bends.filter(b => b.u1 - b.u0 > 24).map(b => ({u0: b.u0, u1: b.u1, side: b.side, clip: b.r < 50})));
}
const driftZoneAt = u => driftZones().some(Z => u >= Z.u0 && u <= Z.u1);
const driftSave = () => { try { localStorage.setItem('pt-drift', JSON.stringify(DRIFT_BEST)); } catch (e) {} };
function driftStep(dt) {
  if (!driftOn() || dt <= 0) { if (S.dr && MAP_KIND === 'world') S.dr = null; return; }   // (driven out of the park: the next visit starts afresh)
  const P = driftHere();
  const D = S.dr || (S.dr = {pts: 0, mult: 1, held: 0, grace: 0, lap: 0, gone: 0, u: null, msg: '', msgT: 0, v: 0});
  const L = P ? rwLook(S.x - P.ox, S.y - P.oy, RACEWAYS.drift) : rwLook(S.x, S.y), v = Math.hypot(S.v, S.vy), a = Math.abs(Math.atan2(S.vy, S.v)), air = S.hz > 0.05, hit = D.v - v > 2.5;
  D.v = v; D.msgT = Math.max(0, D.msgT - dt);
  const end = (msg, bad) => { D.pts = 0; D.mult = 1; D.held = 0; D.grace = 0; D.msg = msg; D.bad = bad; D.msgT = 1.8; };
  D.a = a; D.zone = false; D.on = false;
  if (D.pts > 0 && (hit || S.off || (a > DRIFT_SPIN && v > 2))) end(hit ? 'Contact! Drift lost' : S.off ? 'Off the pavement! Drift lost' : 'Spun! Drift lost', true);
  else if (!S.off && !air && v > DRIFT_MIN && a > DRIFT_ON && a < DRIFT_SPIN && S.v > 0) {
    D.on = true; D.zone = L.o < 90 && driftZoneAt(L.u);
    D.pts += Math.min(a, 1.05) * 57.3 * v * 0.35 * dt * (D.zone ? 2 : 1);
    D.held += dt; D.grace = DRIFT_GRACE; D.mult = Math.min(5, 1 + Math.floor(D.held / 2.5));
  } else if (D.pts > 0 && (D.grace -= dt) <= 0) {
    const got = Math.round(D.pts * D.mult);
    if (got >= 50) {
      D.lap += got; const best = got > DRIFT_BEST.one; if (best) { DRIFT_BEST.one = got; driftSave(); }
      end(`+${got.toLocaleString('en-US')}${best ? ' · your best drift' : got > 6000 ? ' · beautiful' : got > 2500 ? ' · nice' : ''}`, false);
    } else end('', false);
  }
  // Laps: the total starts afresh at the line, if you have driven round (so rolling back and forth over it does nothing)
  if (L.o < 90 && L.g) {
    if (D.u !== null) {
      const len = RACEWAYS.drift.B.len; let du = L.u - D.u; if (du > len / 2) du -= len; else if (du < -len / 2) du += len;
      D.gone += du;
      if (du > 0 && L.u < D.u && D.gone > len * 0.8) {
        // (a drift carried over the line counts in the lap it ends in)
        const best = D.lap > DRIFT_BEST.lap;
        if (D.lap > 0) { log(`Lap score: ${D.lap.toLocaleString('en-US')}${best ? '. Your best lap yet!' : '. Your best is ' + DRIFT_BEST.lap.toLocaleString('en-US') + '.'}`, 'ok'); if (best) { DRIFT_BEST.lap = D.lap; driftSave(); } }
        D.lap = 0; D.gone = 0;
      }
    }
    D.u = L.u;
  }
}
// The score, top center: the drift under way and its multiplier, then the lap's total and your best
function driftHud() {
  if (EVT !== null && RX && RX.db) return dbHud($('drift'));   // (a battle: the judges' marks instead)
  const el = $('drift'), on = driftOn() && !!S.dr && !PAUSED && $('overlay').hidden;
  if (el.hidden === on) el.hidden = !on;
  if (!on) return;
  const D = S.dr, big = D.pts >= 10 ? Math.round(D.pts).toLocaleString('en-US') : D.msgT > 0 ? D.msg : '', cls = 'dr-now' + (D.pts >= 10 ? D.zone ? ' zone' : '' : D.bad ? ' bad' : ' ok') + (D.pts < 10 ? ' msg' : '');
  const sub = D.pts >= 10 ? `<b>x${D.mult}</b> ${Math.round(Math.min(D.a, 1.57) * 57.3)}°${D.zone ? ' · zone, double points' : ''}` : '', foot = `Lap <b>${D.lap.toLocaleString('en-US')}</b> · best <b>${DRIFT_BEST.lap.toLocaleString('en-US')}</b>`;
  const html = `<div class="${cls}">${big}</div><div class="dr-sub">${sub}</div><div class="dr-lap">${foot}</div>`;
  if (D.html !== html) { D.html = html; el.innerHTML = html; }
}
// The zones' paint: a dashed yellow line along the outside of the bend, where the tail should be, and a bar at each end
function drawDriftMarks() {
  const W = CFG.RW, near = (x, y) => Math.hypot(x - CAMX, y - CAMY) < 130, col = '#e6b83a';
  for (const Z of driftZones()) {
    const o = -Z.side * (W - 1.3);
    for (let u = Z.u0; u < Z.u1 - 3; u += 5) { const a = roadside(u, o); if (!near(a.x, a.y)) continue; const b = roadside(u + 3, o); lotPaint(a.x, a.y, b.x, b.y, 0.35, col); }
    for (const u of [Z.u0, Z.u1]) { const a = roadside(u, o), b = roadside(u, -Z.side * (W - 4.6)); if (near(a.x, a.y)) lotPaint(a.x, a.y, b.x, b.y, 0.35, col); }
  }
}
