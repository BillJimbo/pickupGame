/* ---------- overlay and flow ---------- */
let OV_RAW = null;   // what it was written from, so its hints can follow a change of controls (padHintsRefresh, 296)
function showOverlay(title, html, btn, onBtn) {
  if (document.pointerLockElement) document.exitPointerLock();   // (a menu: the mouse is needed)
  SM3.board = null;   // (a desk or an order board says so itself, after this: the story's clock runs on under those, 409-z-menu-clock.js)
  $('ovT').textContent = kt(title);
  $('ovB').innerHTML = kt(html); OV_RAW = {title, html, drawn: $('ovB').innerHTML};
  $('ovBtn').textContent = btn;
  $('ovBtn').onclick = onBtn;
  $('overlay').hidden = false;
}
// Which map Test Track opens: picked in the garage
let TT_MAP = 'circuit', TT_PICK = 'world';   // (TT_PICK: the track last picked by hand, the open world to begin with; a story or a race sets TT_MAP to its own)
$('mapPick').addEventListener('click', e => {
  const b = e.target.closest('[data-map]');
  if (!b || b.classList.contains('off')) return;
  TT_MAP = TT_PICK = b.dataset.map;
  document.querySelectorAll('#mapPick button').forEach(x => x.classList.toggle('on', x === b));
  if (typeof updateTTSetup === 'function') updateTTSetup();
});
// Each map button carries a little outline of its map, drawn from the map's own data (north up): the circuit and the
// club circuit as their loops, the parking lot's course inside the lot's edge, the training lot's edge with its lesson
// lanes and parking bays, and Maple Grove's street grid. Faint lines are the surroundings; the bold line is what you drive.
function mapIcon(kind) {
  const W = 64, H = 40, pad = 4, paths = [];
  const add = (pts, closed, faint) => paths.push({pts, closed, faint});
  const rect = (x0, y0, x1, y1, faint) => add([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true, faint);
  if (kind === 'circuit') add(CIRCUIT_ROUTE, true);
  else if (kind === 'short') add(SHORT_ROUTE, true);
  else if (kind === 'dirt') add(DIRT_ROUTE, true);
  else if (kind === 'mx') add(MX_ROUTE, true);
  else if (kind === 'coyote') { add(COYOTE_ROUTE, true); for (const R of MX_TRACKS.coyote.rows) add([[R.J[0].x - 20, R.y], [R.J[R.J.length - 1].x + 20, R.y]], false, true); }
  else if (kind === 'rally') add(RALLY_ROUTE, true);
  else if (kind === 'forest') add(FOREST_ROUTE, true);
  else if (kind === 'notch') add(NOTCH_ROUTE, false);
  else if (kind === 'coast') { const R = COAST_ROUTE; add(R, false); add(R.filter((p, i) => i % 24 === 0).map(([x, y], i) => [x - 330 - 90 * Math.sin(i * 1.7), y]), false, true); }
  else if (kind === 'night') add(NIGHT_CITY.route, true);
  else if (kind === 'freeway') add(NIGHT_FREE.route, true);
  else if (kind === 'trail') { add(TRAIL_ROUTE, true); for (const R of TRAIL_RIVERS) add(R.pts, false, true); }
  else if (OFFROAD[kind]) { const Q = OFFROAD[kind], p = Q.pool; add(Q.route, true); if (Q.creek) add(Q.creek.pts, false, true); if (p) add(Array.from({length: 20}, (_, i) => [p[0] + p[2] * Math.cos(i * 0.314), p[1] + p[3] * Math.sin(i * 0.314)]), true, true); }
  else if (RACEWAYS[kind]) { const Q = RACEWAYS[kind], k = Q.lake; add(Q.route, true); if (k) add(Array.from({length: 20}, (_, i) => [k.x + k.rx * Math.cos(i * 0.314), k.y + k.ry * Math.sin(i * 0.314)]), true, true); }
  else if (kind === 'oval') add(OVAL_ROUTE, true);
  else if (kind === 'airfield') add(AIRFIELD_ROUTE, true);
  else if (kind === 'pass') add(PASS_ROUTE, true);
  else if (kind === 'world') {   // the county: the Beltway, the river, and each place as a little box (y flipped, so north up)
    const f = ([x, y]) => [x, -y], Rg = WORLD_RING;
    add([[Rg.x0, Rg.y0], [Rg.x1, Rg.y0], [Rg.x1, Rg.y1], [Rg.x0, Rg.y1]].map(f), true);
    add(WORLD_RIVER.pts.map(f), false, true);
    const cOf = e => e.r === 'ring' ? null : WORLD_SPECS.find(R => R.kind === e.r).c;
    for (const [a, b] of WORLD_LINKS) {
      if (b.link) continue;   // (a short road to another one)
      // the county roads, straight from place to place (or to the Beltway's edge)
      let p = cOf(a), q = cOf(b);
      if (!p) p = [clamp(q[0], Rg.x0, Rg.x1), clamp(q[1], Rg.y0, Rg.y1)];
      if (!q) q = [clamp(p[0], Rg.x0, Rg.x1), clamp(p[1], Rg.y0, Rg.y1)];
      add([p, q].map(f), false, true);
    }
    for (const R of WORLD_SPECS) { const [cx, cy] = R.c; add([[cx - 300, cy - 300], [cx + 300, cy - 300], [cx + 300, cy + 300], [cx - 300, cy + 300]].map(f), true); }
  }
  else if (kind === 'plot') {
    rect(0, 0, PLOT.W, PLOT.H, true);
    for (const y0 of PLOT.rows) rect(PLOT.rowX[0], y0, PLOT.rowX[1], y0 + PLOT.rowD, true);
    add(PLOT_ROUTE, true);
  } else if (kind === 'lot') {
    rect(0, 0, 300, 140, true); rect(120, 20, 210, 54, true);
    add([[0, 8], [300, 8]]); add([[140, 75], [300, 75]]); add([[0, 110], [100, 110]]);
  } else if (kind === 'suburb') for (const [ax, ay, bx, by] of SUBURB_SEGS) add([[ax, ay], [bx, by]]);
  else if (kind === 'city') for (const [ax, ay, bx, by] of CITY_SEGS) add([[ax, ay], [bx, by]]);
  else if (kind === 'willow') for (const L of WB_LINES) { add(L.pl.filter((q, i) => i % 4 === 0 || i === L.pl.length - 1), L.closed, L.bare && L.name !== 'Willow Bend Entrance'); if (L.ring) add(L.ring.pts.filter((q, i) => i % 4 === 0), true); }
  const all = paths.flatMap(q => q.pts), xs = all.map(q => q[0]), ys = all.map(q => q[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 || 1, h = Math.max(...ys) - y0 || 1;
  const k = Math.min((W - pad * 2) / w, (H - pad * 2) / h), ox = (W - w * k) / 2, oy = (H - h * k) / 2;
  const P = ([x, y]) => `${(ox + (x - x0) * k).toFixed(1)},${(H - oy - (y - y0) * k).toFixed(1)}`;
  return `<svg class="mapic" viewBox="0 0 ${W} ${H}" aria-hidden="true">` + paths.map(q =>
    `<path d="M${q.pts.map(P).join('L')}${q.closed ? 'Z' : ''}" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="${q.faint ? 0.8 : 2}" opacity="${q.faint ? 0.4 : 1}"/>`).join('') + '</svg>';
}
document.querySelectorAll('#mapPick [data-map]:not([data-map=world])').forEach(b => b.insertAdjacentHTML('afterbegin', mapIcon(b.dataset.map)));   // (the open world's is a little map of the county: 399)
function showIntro() {
  if (SM3.on) return s3IntroLog();   // (the story mode: no overlay)
  const mapName = TT_MAP === 'world' ? 'the open world (Willow Bend first: follow the country roads out)' : TT_MAP === 'willow' ? 'Willow Bend, a winding subdivision' : TT_MAP === 'mx' ? 'Quarry Hill, the motocross track' : TT_MAP === 'coyote' ? 'Coyote Hills, the dirt bike park' : TT_MAP === 'trail' ? 'Boulder Canyon, a rock trail with river fords' : OFFROAD[TT_MAP] ? OFFROAD[TT_MAP].on : RACEWAYS[TT_MAP] ? RACEWAYS[TT_MAP].on : TT_MAP === 'night' ? 'Midnight City, with traffic' : TT_MAP === 'freeway' ? 'the freeway, with traffic' : TT_MAP === 'lot' ? 'the training lot' : TT_MAP === 'suburb' ? 'Maple Grove' : TT_MAP === 'city' ? 'downtown' : TT_MAP === 'short' ? 'the club circuit' : TT_MAP === 'plot' ? 'the parking lot' : TT_MAP === 'dirt' ? 'the dirt course' : TT_MAP === 'rally' ? 'the rally stage' : TT_MAP === 'forest' ? 'the forest stage' : TT_MAP === 'notch' ? 'Old Notch Road, a New England back road in the fall' : TT_MAP === 'coast' ? 'the Coast Highway, two lanes along the cliffs above the ocean' : TT_MAP === 'oval' ? 'the speedway' : TT_MAP === 'airfield' ? 'the airfield' : TT_MAP === 'pass' ? 'the mountain pass' : 'the circuit';
  $('overlay').querySelector('.lbl').textContent = MP ? 'Multiplayer' : TT_MAP === 'world' ? 'Open World' : 'Test Track';
  showOverlay(CFG.name + ' on ' + mapName,
    `<p>${TT_MAP === 'drift' ? 'Free drive, with your drifts scored: sideways and fast earns points, holding or linking slides multiplies them, and the yellow zones count double. Spin, hit something or leave the pavement and that drift is lost. Pull {k:ebrake} in the way into a bend to swing the tail out, then steer into the slide and hold it on the throttle.' : 'Free drive: no clock, no laps and no penalties. Take it wherever you like.'}${S.rain ? (snowing() ? ' <b>It is snowing.</b>' : ' <b>It is raining.</b>') : ''}</p>${CFG.modNames.length ? '<p>Mods fitted: ' + CFG.modNames.join(', ') + '.</p>' : ''}
     <p class="keys k-pad">${padKeysLine()}</p><p class="keys k-key">{k:throttle} / ↑ throttle · {k:brake} / ↓ brake · {k:left} {k:right} / ← → steer · {k:clutch} or C hold clutch · {k:holdThr} tap to hold the throttle, tap again to release, hold to ease off · {k:holdClu} same for the clutch · ${gearKeys(Object.keys(CFG.ratios).length - 1)} gears, {k:down} {k:up} shift down / up, {k:rev} reverse, {k:neutral} neutral · {k:ebrake} e-brake · {k:crank} or Enter crank${CFG.nosHp ? ' · {k:x} nitrous' : ''}${CFG.thrusters ? ' · {k:x} air thrusters · {k:h} hop (hold to fly)' : ''}${CFG.rearAssist ? ' · {k:x} rear motor · {k:h} regen mode' : ''}${TT_MAP === 'world' ? ' · {k:map} world map' : ''} · Esc or Backspace pause · {k:fs} full screen · {k:view} tap to change camera (cockpit, bumper, chase), hold to switch the trackside camera on or off</p>`,
    'Begin', () => { $('overlay').hidden = true; log(CFG.horse && CFG.horse.biped ? 'Press {k:crank} to get Boom ready, then D ({k:g1}) and {k:throttle} to run.' : CFG.horse ? 'Press {k:crank} to gather the reins, then D ({k:g1}) and {k:throttle} to go.' : CFG.electric ? 'Press {k:crank} to switch it on, then D ({k:g1}) and go.' : footOn() ? `{k:crank} to start it, then ${boxOn() ? '{k:throttle} to go' : '{k:up} for first gear and {k:throttle} to go'}.` : 'Clutch in, then {k:crank} to crank.', 'warn'); if (CFG.thrusters) log('Compressed air: hold {k:x} for the thrusters, tap {k:h} to hop, hold {k:h} to fly ({k:left} and {k:right} steer). The AIR gauge refills by itself.', 'ok'); if (CFG.nosHp) log(`Nitrous fitted: hold {k:x} at full throttle above ${Math.round(nosArm() / 100) * 100} rpm.`, 'ok'); });
}
function showFinish() {
  const p = penalty();
  const letter = p < 60 ? 'A' : p < 80 ? 'B' : p < 100 ? 'C' : p < 130 ? 'D' : 'E';
  showOverlay('Finish. Grade ' + letter,
    `<p>Clock ${S.elapsed.toFixed(1)} s · Best lap ${S.best === null ? '—' : S.best.toFixed(1) + ' s'} · Stalls ${S.stalls} · Crunches ${S.grinds} · Off the road ${S.offT.toFixed(1)} s</p>
     <p><b>Total penalty ${p.toFixed(1)}</b></p>`,
    'Run again', reset);
}
