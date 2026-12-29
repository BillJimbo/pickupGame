/* ---------- the home menu ---------- */
// The opening screen (#title, 2026-12-29, "Big tiles", picked by the user from three designs): the Story on the left, your
// story car driving at sunset in it, then the Test Track (with the open world as its first track), Multiplayer, the
// Driving School and the Studio, and the options in a line. The tiles are plain buttons with their old ids, so each mode's
// own file still listens to its button.
//
// The Story tile's picture is the title's own 3D scene (SHOWCASE; showcaseCam, 100, frames SHOW.car for the tile's shape):
// homeFrame copies the middle of the game's canvas into the tile after each frame. The page over the canvas is solid.
const HOME = {land: null, paths: null, w: 0, h: 0};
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
  let opt = null; try { opt = cosmBuild(r.body, car.parts || {}); } catch (e) {}
  SHOW.car = {b: r.body, paint: mixHex(paintOf(car), '#6b4226', (car.rust || 0) / 100 * 0.6), opt, E: gwExtent((opt && opt.topId) || r.body)};
  if (!HOME.paths) homeArt();
  homeSize();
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
// After each frame of the title's scene (300): its middle, in the tile's shape, into the Story tile
function homeFrame() {
  if (!HOME.w || !HOME.h) return;
  const c = $('hmLive'), sw = Math.round(Math.min(cv.width, cv.height / SHOW.ar)), sh = Math.round(sw * SHOW.ar);
  if (c.width !== sw || c.height !== sh) { c.width = sw; c.height = sh; }
  c.getContext('2d').drawImage(cv, Math.round((cv.width - sw) / 2), Math.round((cv.height - sh) / 2), sw, sh, 0, 0, sw, sh);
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
