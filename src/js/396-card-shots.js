/* ---------- smooth-body card pictures ---------- */
// With Car models: Realistic (and the WebGL renderer), the Test Track's car cards and family cards show each car's
// smooth body instead of its box-model side view: a still from a front three-quarter angle, rendered once per car,
// paint and cosmetic set with the smooth bodies' own shader (203-smooth-gl.js) on the ground's WebGL canvas, copied out
// and kept as an image (SHOT.cache). The box picture (the card's direct child <svg>, which paintCard and famRefresh
// redraw) stays in the page, hidden while the image covers it, so everything that reads or replaces it keeps working.
// A MutationObserver on #garage notices new cards, redrawn pictures, opened families and the garage being shown, and
// the pictures are rendered one at a time on a timer so opening a big family never stalls.
const SHOT = {cache: new Map(), queue: [], timer: 0, obs: null, scanT: 0};
const shotOn = () => SETTINGS.models === 'real' && SETTINGS.renderer !== 'classic';
// Render a car's smooth body into a w x h picture; null if WebGL or the mesh is not available
function smShot(id, paint, w, h, X) {
  if (GLT.ok === null) GLT.ok = glInit();
  if (!GLT.ok || !GLT.gl || !smInit()) return null;
  const g = smSafe(id + ':shot', () => smBody(id, 0, true));
  if (!g) return null;
  const gl = GLT.gl, cv = GLT.cv, L = CELG.loc, m = g.m, sp = m.spec, car = CARS[id];
  if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
  const ws = (X && X.wheelStyle) || null, W = sp.wheel, tr = (ws && ws.r) || car.r || 0.3, dz = (X && X.rideDz) || 0;
  // The body's box (with the wheels and the ground), and a camera off the right-hand side toward the front, so the
  // front is on the right as on the box pictures, a little above the roof line
  const [u0, u1, , , , z1] = m.bbox;
  const vMax = Math.max(Math.abs(m.bbox[2]), Math.abs(m.bbox[3]), ...m.wheels.map(q => Math.abs(q.v) + 0.15));
  const uc = (u0 + u1) / 2, len = Math.max(1, u1 - u0), D = len * 2.3, a = 0.5;
  const cx = uc + D * Math.sin(a), cy = D * Math.cos(a), cz = z1 * 0.5 + D * 0.2;
  const yaw = Math.atan2(-cy, uc - cx), c = Math.cos(yaw), s = Math.sin(yaw);
  // Fit: project the box's corners with F = 1, then scale and center them in the picture
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const pu of [u0, u1]) for (const pv of [-vMax, vMax]) for (const pz of [0, z1 + dz]) {
    const dx = pu - cx, dy = pv - cy, f = dx * c + dy * s, r = dy * c - dx * s, sx = r / f, sy = -(pz - cz) / f;
    x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
  }
  const Fp = Math.min(w * 0.9 / (x1 - x0), h * 0.84 / (y1 - y0)), ctrX = w / 2 - Fp * (x0 + x1) / 2, ctrY = h * 0.52 - Fp * (y0 + y1) / 2;
  // GL state this borrows, put back after
  const keep = {vp: gl.getParameter(gl.VIEWPORT), prog: gl.getParameter(gl.CURRENT_PROGRAM), blend: gl.isEnabled(gl.BLEND), depth: gl.isEnabled(gl.DEPTH_TEST),
    cull: gl.isEnabled(gl.CULL_FACE), scis: gl.isEnabled(gl.SCISSOR_TEST), cc: gl.getParameter(gl.COLOR_CLEAR_VALUE)};
  const top = cv.height - h;   // (GL counts rows from the bottom: the picture goes in the canvas's top-left corner)
  gl.viewport(0, top, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, top, w, h);
  gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true);
  gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(CELG.prog);
  gl.uniform3f(L.uCam, cx, cy, cz); gl.uniform2f(L.uCS, c, s); gl.uniform1f(L.uF, Fp); gl.uniform2f(L.uCtr, ctrX, ctrY); gl.uniform2f(L.uSize, w, h);
  gl.uniform2f(L.uRoll, 1, 0); gl.uniform2f(L.uNF, 0.1, 400); gl.uniform3f(L.uClip, 0, 0, 0); gl.uniform1f(L.uSunK, 1); gl.uniform2f(L.uAmb, 0.5, 0.16);
  const sun = [0.45, 0.55, 0.7], sl = Math.hypot(...sun); gl.uniform3f(L.uSun, sun[0] / sl, sun[1] / sl, sun[2] / sl);   // (from the camera's side, up and toward the front)
  gl.uniform3f(L.uNight, 1, 1, 1); gl.uniform1f(L.uAlpha, 1); gl.uniform1f(L.uPt, 0); gl.uniform1f(L.uTr, tr);
  gl.uniform3f(L.uFx, 1, 0, 0); gl.uniform3f(L.uRx, 0, 1, 0); gl.uniform3f(L.uUx, 0, 0, 1);
  const mt = smMatFor(sp, m, paint, false, false, null, null, ws && ws.hub, X && X.glass);
  gl.uniform4fv(L.uMc, mt.mc); gl.uniform4fv(L.uMp, mt.mp);
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
  const bind = b => { gl.bindBuffer(gl.ARRAY_BUFFER, b.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24); };
  const range = (b, grp) => { if (grp && grp[1]) gl.drawElements(gl.TRIANGLES, grp[1], b.type, grp[0] * b.sz); };
  gl.uniform1f(L.uWheel, 0); gl.uniform3f(L.uO, 0, 0, dz);
  bind(g); range(g, g.m.groups.body);
  const xg = X && X.cosmParts && X.cosmParts.length ? smExtraGpu(X.cosmParts, X.cosmKey) : null;
  if (xg) { bind(xg); range(xg, xg.m.groups.body); }
  const wg = smWheelGpu((ws && ws.style) || W.style, (ws && ws.spokes) || W.spokes, 0);
  if (wg) {
    const k = ((ws && ws.w) || W.w) / 0.095, dv = (ws && ws.track) || 0;
    gl.uniform1f(L.uWheel, 1); gl.uniform3f(L.uO, 0, 0, 0); gl.uniform1f(L.uWdz, 0); bind(wg);
    for (const q of m.wheels) { gl.uniform4f(L.uW, q.u, q.v + q.side * dv, 0, 0); gl.uniform1f(L.uSide, q.side * k); range(wg, wg.m.groups.wheel); }
    gl.uniform1f(L.uWheel, 0);
  }
  // Copy it out (in the same task, before the canvas is next cleared), then put the state back
  const out = document.createElement('canvas'); out.width = w; out.height = h;
  out.getContext('2d').drawImage(cv, 0, 0, w, h, 0, 0, w, h);
  gl.disable(gl.SCISSOR_TEST); if (keep.scis) gl.enable(gl.SCISSOR_TEST);
  if (keep.blend) gl.enable(gl.BLEND); if (keep.cull) gl.enable(gl.CULL_FACE); if (!keep.depth) gl.disable(gl.DEPTH_TEST);
  gl.viewport(keep.vp[0], keep.vp[1], keep.vp[2], keep.vp[3]); gl.clearColor(keep.cc[0], keep.cc[1], keep.cc[2], keep.cc[3]); gl.useProgram(keep.prog);
  return out.toDataURL();
}
// Every picture in the garage that could take a still: cards and family faces, with their car, paint and box picture
function shotTargets() {
  const T = [];
  for (const el of document.querySelectorAll('#garage .car-card[data-tt]')) T.push({host: el, svg: el.querySelector(':scope > svg'), id: el.dataset.tt, locked: el.classList.contains('locked')});
  for (const el of document.querySelectorAll('#garage .fam-pic')) { const fam = el.closest('.car-fam'); T.push({host: el, svg: el.querySelector(':scope > svg'), id: el.dataset.face, locked: !!fam && fam.classList.contains('locked')}); }
  return T;
}
function shotKey(id) {
  const m = ttMods(id), paint = paintable(id) ? (MODS[id] || {}).paint || cardPaint(id) : CARS[id].paint;
  return {paint, m, key: id + '|' + paint + '|' + cosmSig(id, m)};
}
function shotApply(t, url, key) {
  let img = t.host.querySelector(':scope > img.sm-shot');
  if (!img) { img = document.createElement('img'); img.className = 'sm-shot'; img.alt = ''; t.svg.after(img); }
  if (img.dataset.key !== key) { img.src = url; img.dataset.key = key; }
  t.svg.classList.add('sm-hid');
}
function shotClear(t) {
  const img = t.host.querySelector(':scope > img.sm-shot');
  if (img) img.remove();
  if (t.svg) t.svg.classList.remove('sm-hid');
}
// Bring every picture up to date: stills where they are wanted and ready, the box picture elsewhere; visible ones
// still missing go in the queue
function shotScan() {
  const on = shotOn(), garage = document.getElementById('garage');
  const shown = garage && !garage.hidden;
  for (const t of shotTargets()) {
    if (!t.svg) continue;
    if (!on || t.locked || !t.id || !CARS[t.id] || !smoothCapable(t.id)) { shotClear(t); continue; }
    const {key} = shotKey(t.id), url = SHOT.cache.get(key);
    if (url) shotApply(t, url, key);
    else { shotClear(t); if (shown && t.host.offsetParent && !SHOT.queue.includes(t.id)) SHOT.queue.push(t.id); }
  }
  if (SHOT.queue.length && !SHOT.timer) SHOT.timer = setTimeout(shotWork, 30);
}
// Render the next queued car (one per tick), then show it wherever it appears
function shotWork() {
  SHOT.timer = 0;
  const id = SHOT.queue.shift();
  if (id === undefined || !shotOn()) { SHOT.queue.length = 0; return; }
  const {paint, m, key} = shotKey(id);
  if (!SHOT.cache.has(key)) {
    const t = shotTargets().find(q => q.id === id && q.svg), vb = t && t.svg.viewBox && t.svg.viewBox.baseVal;
    const w = Math.round(((vb && vb.width) || 240) * 2), h = Math.round(((vb && vb.height) || 110) * 2);
    let url = null;
    try { url = smShot(id, paint, w, h, cosmBuild(id, m)); } catch (e) { console.warn('Card picture for ' + id + ' failed:', e && e.message); }
    if (!url) { SHOT.queue.length = 0; return; }   // (no WebGL: the box pictures stay)
    if (SHOT.cache.size > 300) SHOT.cache.clear();
    SHOT.cache.set(key, url);
  }
  shotScan();
}
function shotSoon() { clearTimeout(SHOT.scanT); SHOT.scanT = setTimeout(shotScan, 40); }
(function shotWatch() {
  const g = document.getElementById('garage');
  if (!g || typeof MutationObserver === 'undefined') return;   // (none in the build's node load run)
  SHOT.obs = new MutationObserver(shotSoon);
  SHOT.obs.observe(g, {subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class', 'data-face']});
})();
