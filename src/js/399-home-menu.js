/* ---------- the home menu ---------- */
// The opening screen (#title, 2026-12-29, "Big tiles", picked by the user from three designs): the Story on the left, your
// story car driving at sunset in it, then the Test Track (with the open world as its first track), Multiplayer, the
// Driving School and the Studio, and the options in a line. The tiles are plain buttons with their old ids, so each mode's
// own file still listens to its button.
//
// The Story tile's picture is a round of scenes that fade into each other (homeShow, HOME_SCENES; 2026-12-29, the user's
// idea): your car on the road in the title's own 3D scene (SHOWCASE; showcaseCam, 100, frames SHOW.car for the tile's
// shape), and parked in a garage (homeRoom) with others of yours. homeFrame copies the middle of the game's canvas into
// the tile after each. The page over the canvas is solid.
const HOME = {land: null, paths: null, w: 0, h: 0, at: 0, t: 0, cars: [], room: null, turn: 0};
// The scenes in order. A road scene has its hour and the bearing the car is seen from (off its nose, radians), a garage one
// the bearing its camera swings about. A garage always comes between two hours: the sky is painted afresh for each, and
// both scenes of a fade are drawn in every frame of it.
const HOME_SCENES = [{sky: 'sunset', side: 0.62}, {room: 0.8}, {sky: 'day', side: 2.45}, {room: 2.35}];
const HOME_HOLD = 10, HOME_FADE = 1.8;   // seconds from the start of one scene to the start of the next, and how much of that is the fade
// What the story has come to: its chapter, worked out by the story's own code with the save in place for a moment
function homeChapter(D) {
  const keep = CAREER; let n = -1;
  try { CAREER = D; n = s3ChapterNow(); } catch (e) {} finally { CAREER = keep; }
  return S3_CHAPTERS[n] ? `Chapter ${n + 1}: ${S3_CHAPTERS[n].title}` : n >= S3_CHAPTERS.length ? 'The County Cup is yours' : '';
}
// Fill in the page from the saves (each time the title opens, and after Settings)
function homeRender() {
  let D = null; try { D = JSON.parse(saveRead(S3_KEY)); } catch (e) {}
  const on = !!(D && D.story3d && D.introSeen);
  let car = on && Array.isArray(D.cars) && (D.cars.find(c => c.uid === D.current) || D.cars[0]);
  if (!car || !rosterOf(car) || !CARS[rosterOf(car).body]) car = {id: 'atc110', year: 1981, rust: 0, parts: {}, paint: null};   // (Uncle Bill's three-wheeler)
  const r = rosterOf(car);
  $('hmCar').textContent = `${car.year || r.year} ${r.name}`;
  $('hmLine').textContent = on ? homeChapter(D) : "Save Uncle Bill's garage";
  $('hmStat').textContent = on ? `Day ${D.day || 1} · ${fmt$(D.money || 0)}` : '';
  $('hmGo').textContent = on ? 'Continue story' : 'Start the story';
  const n = loadProgress();
  $('hmSchool').textContent = n >= LESSONS.length ? 'Every lesson passed' : n ? `${n} of ${LESSONS.length} lessons passed` : 'Learn to drive stick';
  const opt = homeLook(r.body, car.parts || {});
  SHOW.car = {b: r.body, paint: mixHex(paintOf(car), '#6b4226', (car.rust || 0) / 100 * 0.6), opt, own: car, E: homeExtent(r.body, opt)};
  // the garage's cars: this one in the middle and two more of yours behind it (built again only if they change)
  const rest = on && Array.isArray(D.cars) ? D.cars.filter(c => c !== car && rosterOf(c) && CARS[rosterOf(c).body]).slice(0, 2) : [], sign = JSON.stringify([car, rest, SETTINGS.models]);
  if (sign !== HOME.sign) { HOME.sign = sign; HOME.cars = [car, ...rest]; HOME.at = HOME.t = 0; homeRoomFree(); }   // (from the first scene: the road shows the car as it is now at once, while the garage is made)
  if (!HOME.paths) homeArt();
  homeSize();
}
// A car's added parts as the drawing code takes them: its cosmetics, or a three-wheeler's wheelie bar (as applyMods, 410)
function homeLook(b, m) {
  let X = null; try { X = cosmBuild(b, m); } catch (e) {}
  const n = !X && isAtc(b) ? tierOf(m.wheelie) : 0, t = n && ATC_PARTS.wheelie.tiers[n];
  return t && t.parts ? {cosmParts: t.parts, cosmKey: 'whbar' + n} : X;
}
// Its extent for the camera, with what is bolted on (a roof tent, a tall lift)
function homeExtent(b, X) {
  const E = gwExtent((X && X.topId) || b), dz = (X && X.rideDz) || 0;
  E[4] += dz;
  for (const p of (X && X.cosmParts) || []) { E[0] = Math.min(E[0], p[1]); E[1] = Math.max(E[1], p[2]); E[4] = Math.max(E[4], p[6] + dz); }
  return E;
}
// The pictures that never change: Multiplayer's two cars, and the county's roads as paths
function homeArt() {
  const car = (id, paint) => sideSvg(Object.assign({}, CARS[id], {paint}));
  $('hmCars').innerHTML = car('supra4', '#b51f24') + car('pickup', '#1f4e8c');
  if (typeof Path2D === 'undefined' || typeof Image === 'undefined') return;   // (the build's load run)
  const P = HOME.paths = {}, line = (p, a) => { for (let i = 0; i < a.length; i += 2) i ? p.lineTo(a[i], a[i + 1]) : p.moveTo(a[0], a[1]); };
  for (const k in HOME_COUNTY.r) { P[k] = new Path2D(); for (const a of HOME_COUNTY.r[k]) line(P[k], a); }
  P.river = new Path2D(); line(P.river, HOME_COUNTY.river);
  const im = new Image(); im.onload = () => { HOME.land = im; homeCounty(); }; im.src = HOME_COUNTY.land;
}
// Draw the county on a canvas: its middle at (x, y) in the world, across meters wide
function homeMap(c, x, y, across, w, h, d) {
  c.width = Math.round(w * d); c.height = Math.round(h * d);
  const g = c.getContext('2d'), k = w / across, B = HOME_COUNTY.b, P = HOME.paths;
  g.fillStyle = '#2f3a24'; g.fillRect(0, 0, c.width, c.height);
  g.setTransform(d * k, 0, 0, d * k, d * (w / 2 - x * k), d * (h / 2 - y * k));
  g.imageSmoothingQuality = 'high'; g.drawImage(HOME.land, B[0], B[1], B[2] - B[0], B[3] - B[1]);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45; g.drawImage(HOME.land, B[0], B[1], B[2] - B[0], B[3] - B[1]);   // (the land is stored dark, for the big map)
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.lineCap = g.lineJoin = 'round';
  const ln = (p, col, least) => { g.strokeStyle = col; g.lineWidth = least / k; g.stroke(p); }, s = Math.min(1, w / 300);
  ln(P.river, '#4b84a8', 2.2 * s); ln(P.dirt, '#a98a5c', s);
  if (w > 200) { ln(P.track, '#d8d0bd', 1.3); ln(P.town, '#b9b19d', 0.7); }
  ln(P.link, '#cbbf98', 1.4 * s); ln(P.ring, '#f0a93a', 2.8 * s + 0.4);
}
function homeCounty() {
  if (!HOME.land) return;
  const c = $('hmCounty'), w = c.clientWidth, h = c.clientHeight;
  if (w && h) homeMap(c, 6600, 5400, Math.max(8200, w * 17), w, h, Math.min(devicePixelRatio || 1, 2));
  if (!HOME.icon) { HOME.icon = true; homeMap($('ttCounty'), 6100, 5500, 10500, 78, 50, 2); }   // the Test Track's Open World button
}
// The tiles' sizes, kept so that no frame has to ask the page for them
function homeSize() {
  if ($('title').hidden) return;
  const c = $('hmLive'); HOME.w = c.clientWidth; HOME.h = c.clientHeight;
  if (HOME.w && HOME.h) { SHOW.ar = HOME.h / HOME.w; SHOW.free = clamp(($('hmCar').offsetTop + $('hmCar').offsetParent.offsetTop) / HOME.h, 0.3, 1); }
  homeCounty();
}
if (typeof ResizeObserver === 'function') new ResizeObserver(homeSize).observe($('modeStory')); else addEventListener('resize', homeSize);   // (the tile, not the window: a controller's line of buttons takes room too)
// Each frame of the title (300): this scene, and over it the next one coming in at the end. With reduced motion there is only
// the first, standing still; without WebGL there is no garage, so only the first again.
function homeShow(dt) {
  const one = CALM && CALM.matches || HOME.noRoom, n = HOME_SCENES.length;
  if (one) HOME.at = HOME.t = 0; else HOME.t += dt;
  if (HOME.t >= HOME_HOLD) { HOME.at = (HOME.at + 1) % n; HOME.t = HOME_FADE; }   // (it has been up since the fade began)
  const left = HOME_HOLD - HOME.t, next = HOME_SCENES[(HOME.at + 1) % n];
  if (!one && next.room && homeRoom()) homeRoomSmooth();   // (built as the menu opens, so there is no hitch in the middle of the drive)
  homeScene(HOME_SCENES[HOME.at], dt); homeFrame(1);
  if (!one && left < HOME_FADE && !HOME.noRoom) { homeScene(next, dt); homeFrame(smooth01(0, 1, 1 - left / HOME_FADE)); }
}
function homeScene(q, dt) {
  if (q.room && homeRoom()) homeRoomDraw(q.room, dt);
  else { SHOW.sky = q.sky || 'sunset'; SHOW.side = q.side || 0.62; draw(dt); }
  if (PIXEL()) pixelPass();
}
// The middle of the canvas, in the tile's shape, into the Story tile (a: how solid, over what is there)
function homeFrame(a) {
  if (!HOME.w || !HOME.h) return;
  const c = $('hmLive'), sw = Math.round(Math.min(cv.width, cv.height / SHOW.ar)), sh = Math.round(sw * SHOW.ar);
  if (c.width !== sw || c.height !== sh) { c.width = sw; c.height = sh; }
  const g = c.getContext('2d'); g.globalAlpha = a;
  g.drawImage(cv, Math.round((cv.width - sw) / 2), Math.round((cv.height - sh) / 2), sw, sh, 0, 0, sw, sh);
}
// ---- The garage scene: a room of its own, drawn by the walk-around garage's code (407)
function homeRoomFree() {
  const q = HOME.room; HOME.room = null; HOME.noRoom = false;
  if (q && q.gl === GLT.gl) for (const g of [q.room, q.shade, ...q.cars.map(c => c.boxGpu)]) if (g) q.gl.deleteBuffer(g.b);
}
// Build it for HOME.cars, once. False where there is no WebGL
function homeRoom() {
  if (HOME.room && HOME.room.gl === GLT.gl && GLT.ok) return true;
  if (HOME.noRoom || GLT.ok === false || !gwInitGL()) { HOME.noRoom = true; return false; }
  const m = gwMesh(), s = gwMesh(), lights = [], L = 16, W = 14, HT = 4.4;
  const slots = HOME.cars.map((car, i) => i ? {car, x: i > 1 ? 13.2 : 2.7, y: i > 1 ? 2.9 : 3.2, h: Math.PI / 2} : {car, x: 8, y: 7, h: 0});
  gwQuad(m, [0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0], [0, 0, 1], gwRgb('#7d776c'), 1);
  gwQuad(m, [0, 0, HT], [0, W, HT], [L, W, HT], [L, 0, HT], [0, 0, -1], gwRgb('#3a3732'), 13);
  const up = '#8d8574', low = '#4a4238', band = '#c9862a';
  for (const [z0, z1, c] of [[0, 1.05, low], [1.05, 1.17, band], [1.17, HT, up]]) {
    const q = gwRgb(c);
    gwQuad(m, [0, 0, z0], [L, 0, z0], [L, 0, z1], [0, 0, z1], [0, 1, 0], q, 2); gwQuad(m, [0, W, z0], [L, W, z0], [L, W, z1], [0, W, z1], [0, -1, 0], q, 2);
    gwQuad(m, [0, 0, z0], [0, W, z0], [0, W, z1], [0, 0, z1], [1, 0, 0], q, 3); gwQuad(m, [L, 0, z0], [L, W, z0], [L, W, z1], [L, 0, z1], [-1, 0, 0], q, 3);
  }
  for (const [x, y] of [[4.6, 0], [9.6, 0], [4.6, W], [9.6, W]]) {   // roll-up doors
    const a = y ? W - 0.1 : 0.02, b = y ? W - 0.02 : 0.1, f = y ? a - 0.005 : b + 0.005, n = [0, y ? -1 : 1, 0];
    gwBox(m, x - 1.75, x + 1.75, a, b, 0, 3.05, '#2d2a26', 9); gwQuad(m, [x - 1.6, f, 0], [x + 1.6, f, 0], [x + 1.6, f, 2.9], [x - 1.6, f, 2.9], n, gwRgb('#b9b3a4'), 7);
    for (let i = 0; i < 4; i++) { const w = x - 1.4 + i * 0.72; gwQuad(m, [w, f + n[1] * 0.004, 1.75], [w + 0.6, f + n[1] * 0.004, 1.75], [w + 0.6, f + n[1] * 0.004, 2.05], [w, f + n[1] * 0.004, 2.05], n, gwRgb('#d98a4e'), 10); }
    lights.push([x, y ? W - 0.9 : 0.9, 1.9, 0.35, [1, 0.62, 0.36]]);
  }
  // workbench, pegboard and tools, a red tool chest, shelves with boxes, tires
  gwBox(m, 0.05, 0.75, 5.4, 9.4, 0.84, 0.92, '#8a6238', 8); for (const y of [5.45, 9.25]) gwBox(m, 0.1, 0.7, y, y + 0.1, 0, 0.84, '#4b4f54', 9);
  gwQuad(m, [0.02, 5.4, 1.3], [0.02, 9.4, 1.3], [0.02, 9.4, 2.5], [0.02, 5.4, 2.5], [1, 0, 0], gwRgb('#a5875a'), 5);
  for (let i = 0; i < 11; i++) gwBox(m, 0.03, 0.06, 5.7 + i * 0.32, 5.76 + i * 0.32, 2.3 - 0.25 - (i * 7 % 5) * 0.09, 2.3, ['#c9cbcd', '#c62b23', '#c9cbcd', '#e0b72a'][i % 4], 9);
  gwBox(m, 0.05, 0.7, 10, 11.3, 0.1, 1.35, {side: '#a81c1c', top: '#2a2a2a'}, 9); for (const z of [0.4, 0.65, 0.9, 1.1]) gwBox(m, 0.7, 0.72, 10.1, 11.2, z, z + 0.025, '#d8dadc', 9);
  for (const [y, n] of [[12.2, 4], [13, 3]]) for (let i = 0; i < n; i++) gwCyl(m, 'z', 0.55, y, 0, 0.34, 0.02 + i * 0.22, 0.22 + i * 0.22, '#1d1c1b', '#2a2928', 11, 18);
  for (const z of [0.3, 1, 1.7]) { gwBox(m, L - 0.6, L - 0.05, 5, 9, z, z + 0.04, '#5b6066', 9); for (let i = 0; i < 5; i++) gwBox(m, L - 0.5, L - 0.12, 5.1 + i * 0.78, 5.1 + i * 0.78 + 0.45, z + 0.04, z + 0.28 + (i * 3 % 4) * 0.06, ['#a8865a', '#8f2a22', '#a8865a', '#3a5a8a'][i % 4], 8); }
  // painted bay lines, tubes over the car
  for (const y of [5.3, 8.6]) gwQuad(m, [4.6, y, 0.003], [11.4, y, 0.003], [11.4, y + 0.1, 0.003], [4.6, y + 0.1, 0.003], [0, 0, 1], gwRgb('#c9862a'), 0);
  for (const y of [4.6, 7, 9.4]) for (const x of [5.6, 10.4]) { gwBox(m, x - 1.3, x + 1.3, y - 0.09, y + 0.09, 3.7, 3.78, '#2b2b2b', 9); gwBox(m, x - 1.25, x + 1.25, y - 0.05, y + 0.05, 3.66, 3.7, '#fff3dc', 6); lights.push([x, y, 3.5, y === 7 ? 1.05 : 0.6, [1, 0.94, 0.82]]); }
  for (const [x, y] of [[13, 12], [3.4, 12], [13, 2.4], [3.4, 2.4]]) lights.push([x, y, 1.9, 1.15, [1, 0.9, 0.76]]);   // (soft light on the car's sides)
  const cars = slots.map(gwCarEntry).filter(Boolean);
  // (DENT_CELL set: the tiles no dent touches are drawn as one, 143, so a bent car costs the menu little)
  for (const e of cars) { e.X = e.X || homeLook(e.b, e.car.parts || {}); const [x0, x1, y0, y1] = e.bx, c = gwMesh(); gwBlob(s, x0 + 0.25, x1 - 0.25, y0 + 0.15, y1 - 0.15, 0.45, 0.55); DENT_CELL = 0.16; gwCarBoxes(c, e, true); DENT_CELL = 0; e.boxGpu = gwUpload(c); }
  HOME.room = {gl: GLT.gl, L, W, lights, cars, room: gwUpload(m), shade: gwUpload(s), real: SETTINGS.models === 'real' && smInit()};
  return true;
}
// Car models: Realistic: their smooth bodies, one a frame
function homeRoomSmooth() {
  const e = HOME.room.real && HOME.room.cars.find(e => !e.tried && smoothCapable(e.id));
  if (e) { e.tried = true; e.smooth = smSafe(e.id + ':0', () => smBody(e.id, 0, true)) || null; }
}
// The camera swings slowly about the bearing th, far enough off to show the whole car, or with a wider view where the walls stop it
function homeRoomDraw(th, dt) {
  HOME.turn += dt;
  const q = HOME.room, E = SHOW.car.E, w = Math.min(VW, VH / SHOW.ar), h = w * SHOW.ar, F0 = VH * 0.9, a = th + 0.35 * Math.sin(HOME.turn / 7);
  const far = Math.max(F0 * ((E[1] - E[0]) * 0.8 + 1.2) / (0.8 * w), F0 * E[4] / (0.58 * SHOW.free * h), 3), D = Math.min(far, 5.8), f = F0 * D / far, z = 1.5;
  gwDraw({x: 8 + Math.cos(a) * D, y: 7 + Math.sin(a) * D, z, c: -Math.cos(a), s: -Math.sin(a), F: f, cx: VW / 2, cy: VH / 2 - h * (0.5 - 0.55 * SHOW.free) + f * (E[4] / 2 - z) / D, w: VW, h: VH}, q);
}
// The arrow keys move between the tiles, from the Story (as a controller does: padNext, 297); Enter picks
window.addEventListener('keydown', e => {
  const v = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.code];
  if (!v || $('title').hidden || e.metaKey || e.ctrlKey || e.altKey || padRoot() !== $('title')) return;
  e.preventDefault();
  const L = padItems($('title')), at = document.activeElement;
  const to = L.includes(at) ? padNext(at, L, v[0], v[1]) : $('modeStory');
  if (to) { to.focus({focusVisible: true}); to.scrollIntoView({block: 'nearest'}); }
});
