/* ---------- the Studio's cars and places ---------- */
// What a photo shoot is made of (2026-12-30): which cars, where and in what light. Cars come from two places: your own from
// the story save, shown exactly as they are (paint, parts, wheels, cosmetics, rust and dents), or any car in the game.
//
// THE STORY SAVE IS ONLY EVER READ. stOwn parses its own copy each time and hands out copies; nothing here writes a save,
// and a car driven off from a shoot is never CAREER_CAR (its looks hang on CFG.ownLook, which careerTick and the rest don't
// know), so no miles, wear, money or time can reach the story. A garage's room is built by the story's own code with a copy
// standing in for CAREER for a moment, marked photoCopy, which careerSave refuses to write.
//
// PIC, the shoot being set up: cars [{own: uid} or {id: body}] (the first is the one the drive is started in), map: a map's
// name, 'gar:<garage>' inside one of your garages, 'out:<place>' outside one of the story's places, 'v:<map>' a race venue.
const PIC = {cars: [], src: 'own', map: 'willow', tod: 'evening', wx: 'dry', q: '', n: 30, from: null, asked: false};
function stStory() {
  let D = null; try { D = JSON.parse(saveRead(S3_KEY)); } catch (e) {}
  if (!D || !D.story3d || !Array.isArray(D.cars)) return null;
  try { fix4x4Year(D); s3GarLoad(D); } catch (e) { return null; }
  return D;
}
const stWhere = c => c.at === 'tow' ? (c.spot ? "Still at the seller's" : 'On your trailer') : (S3_GARAGES[c.at] || S3_GARAGES.storage).name;
const stOwn = (D = stStory()) => D ? D.cars.filter(c => c && rosterOf(c) && CARS[rosterOf(c).body]) : [];
const stRust = c => rustPaint(paintOf(c), c.rust);
// A pick made into a car for the picture: {body, paint, own (the story car's copy, or null), opt (its cosmetics), name, pick}
function stCar(q, D) {
  if (q.own !== undefined) {
    const c = stOwn(D).find(x => x.uid === q.own); if (!c) return null;
    const b = rosterOf(c).body;
    return {body: b, paint: stRust(c), own: c, opt: carLook(b, c.parts || {}) || {}, name: carTitle(c), pick: q, du: 0, dv: 0, dh: 0};
  }
  if (!CARS[q.id]) return null;
  const m = ttMods(q.id);
  return {body: q.id, paint: /^#[0-9a-f]{6}$/i.test(m.paint) ? m.paint : cardPaintOf(q.id), own: null, opt: carLook(q.id, m) || {}, name: carLabel(q.id), pick: q, du: 0, dv: 0, dh: 0};
}
const stSame = (a, b) => a.own !== undefined ? a.own === b.own : b.own === undefined && a.id === b.id;

// ---- Places ----
const stMapName = m => MAP_NAMES[m] || {lot: 'Training lot', suburb: 'Maple Grove', city: 'Downtown', willow: 'Willow Bend', notch: 'Old Notch Road', coast: 'Coast Highway', world: 'Open World'}[m] || m;
const ST_OUT = {storage: 'Outside Cedar Self Storage', unit4: 'Outside Unit 22', bay: 'The alley behind Main St', house: 'The drive on Willow Bend', ware: 'Outside the warehouse', bills: "Bill's Garage", used: 'Beltway Auto Sales', new: 'County Motors'};
const ST_SCENIC = ['willow', 'suburb', 'city', 'notch', 'coast', 'night', 'pass', 'forest', 'trail', 'lakeside', 'mesa', 'world'];   // (first in the list; every other map comes after)
function stPlaces(D = stStory()) {
  const G = [], mine = D ? ['storage', ...Object.keys(D.garages || {})].filter((id, i, a) => S3_GARAGES[id] && a.indexOf(id) === i) : [], all = [...Object.keys(MAP_NAMES), 'lot', 'suburb', 'city', 'willow', 'notch', 'world'].filter((v, i, a) => a.indexOf(v) === i);
  if (mine.length) G.push(['Your garages', [...(GLT.ok !== false ? mine.map(id => 'gar:' + id) : []), ...mine.map(id => 'out:' + id)]]);
  G.push(['Good places', [...ST_SCENIC.filter(m => all.includes(m)), 'out:bills', 'out:used', 'out:new', 'v:dirt']]);
  G.push(['Tracks and stages', all.filter(m => !ST_SCENIC.includes(m))]);
  return G;
}
function stPlaceName(v) {
  const [k, id] = v.split(':');
  return k === 'gar' ? `Inside ${s3GarThe(id)}` : k === 'out' ? ST_OUT[id] || id : k === 'v' ? 'The Fairground' : stMapName(v);
}
const stPlaceOpts = cur => stPlaces().map(([l, L]) => `<optgroup label="${studioEsc(l)}">${L.map(v => `<option value="${v}"${v === cur ? ' selected' : ''}>${studioEsc(stPlaceName(v))}</option>`).join('')}</optgroup>`).join('');

// ---- Starting the shoot ---- (keep: a photo mode to carry on with somewhere else, its camera, looks and cast)
function studioShoot(P = PIC, keep = null) {
  const D = stStory(), cast = P.cars.map(q => stCar(q, D)).filter(Boolean);
  if (!cast.length) return stCarsPage('Pick at least one car.');
  if (!stPlaces(D).some(g => g[1].includes(P.map))) P.map = 'willow';
  const a = cast[0], map = P.map.startsWith('gar:') ? 'lot' : P.map.includes(':') ? 'world' : P.map;
  loadThen(loadDest(map, {name: stPlaceName(P.map), sub: 'Studio', car: a.body, carName: a.name, mods: a.own ? a.own.parts || {} : ttMods(a.body), paint: a.paint}), () => studioShootNow(P, cast, map, keep));
}
function studioShootNow(P, cast, map, keep) {
  const prev = [TT_MAP, TT_RAIN, TT_SNOW, TT_TIME], a = cast[0], room = P.map.startsWith('gar:');
  TT_MAP = map; TT_RAIN = !room && P.wx !== 'dry'; TT_SNOW = !room && P.wx === 'snow'; TT_TIME = P.tod;
  studioUseCar(a.body, a.own ? a.own.parts || {} : ttMods(a.body));
  [TT_MAP, TT_RAIN, TT_SNOW, TT_TIME] = prev;   // (the Test Track garage keeps its own choices)
  if (map === 'world') TT_MAP = 'world';
  if (a.own) stWear(a.own);
  if (map === 'world') {   // outside one of the story's places, nose to the road
    const p = P.map !== 'world' && s3PoseAt(P.map.startsWith('out:') ? P.map.slice(4) : P.map);
    if (p) { S.x = p.x; S.y = p.y; S.h = p.h; }
    WORLD.banner = null;
  }
  S.phStill = true;   // (set up by the Studio: Done goes back there, and the place can be changed)
  if (room || (a.own && a.own.nr)) Object.assign(S, {engineOn: false, rpm: 0});
  studioPhotoOn(true);
  const R = STUDIO; if (!R) return;
  R.place = P.map; R.lead = a; R.cars = cast.slice(1, PH_MAX() + 1);
  if (R.cars.length) { R.focus = -1; R.cam.dist = 9; }
  if (keep) { for (const k of ['cam', 'outCam', 'fx', 'form', 'gap', 'sel', 'focus', 'folk', 'cheer', 'empty', 'tab', 'brake']) R[k] = keep[k]; R.cars = keep.cars; S.lightsOn = keep.lit && !room; }
  else { R.cam.yaw = 0.62; R.cam.dist *= phTall(); }
  if (room) { stRoomOpen(); if (R.room && !(keep && keep.room)) { R.outCam = {...R.cam}; stRoomCam(R); } }
  else if (keep && keep.outCam) { R.cam = keep.outCam; if (R.fx.exp === 1.3) R.fx.exp = 1; }   // (out of a garage: the camera as it was before going in)
  photoPanel();
}
// The drive's car looks like this car of yours: rust, a tired body and its dents, all from a copy
function stWear(c) {
  applyCareerCar(c); CFG.ownLook = c; buildTach();
  S.dents = JSON.parse(JSON.stringify(c.dents || []));
}
// Somewhere else, or another first car, with the same picture set up
function stAgain() {
  const R = STUDIO; if (!R) return;
  const keep = {...R, lit: S.lightsOn}; stRoomFree(R.room); STUDIO = null; document.body.classList.remove('studio'); $('studioUi').hidden = true;
  PIC.cars = [R.lead.pick, ...R.cars.map(c => c.pick)]; studioShoot(PIC, keep);
}

// ---- Inside one of your garages ----
// The story's own room (407, 409-garages), with the picked cars in its spaces, drawn by gwDraw from photo mode's camera
const ST_ROOF = {storage: 3.1, unit4: 3.1, bay: 4.4, house: 2.9, ware: 6.4};
function stRoomOpen() {
  const R = STUDIO; stRoomFree(R.room); R.room = null;
  const id = R.place.slice(4), cars = [R.lead, ...R.cars]; let q = null;
  try { q = stRoomBuild(id, cars); } catch (e) { console.warn('Studio room:', e); }
  if (!q) { R.note = {bad: 'That garage could not be opened here. This is the parking lot.'}; R.place = 'lot'; PIC.map = 'lot'; return; }   // (stRoomCam: where the camera starts)
  R.room = q; R.smoke.kind = 'off'; R.smoke.ps.length = 0;
  if (!keepFocus(R)) R.focus = q.cars.length > 1 ? -1 : 0;
  if (q.cars.length < cars.length) R.note = {bad: `${q.cars.length} of your ${cars.length} fit in here. The others are back when you pick another place.`};
}
const keepFocus = R => R.focus === -1 ? R.room.cars.length > 1 : R.room.cars.some(e => e.car.phI === R.focus);
function stRoomBuild(id, cars) {
  if (GLT.ok === false || !gwInitGL()) return null;
  const D = stStory(); if (!D) return null;
  D.photoCopy = true; if (id !== 'storage') D.garages[id] = {day: D.day, owed: 0};
  D.clock = {morning: 8, day: 12, evening: 19.5, night: 23}[S.tod] * 60 || 720;
  D.cars = cars.map((c, i) => Object.assign(c.own ? {...c.own} : {id: ROSTER.find(r => r.body === c.body).id, uid: 90000 + i, engine: 100, body: 100, rust: 0, miles: 0, oil: 40, parts: ttMods(c.body)}, c.own ? {} : {paint: c.paint}, {at: id, phI: i, job: undefined}));
  D.current = D.cars[0].uid;
  const was = [CAREER, SM3.on, SM3.gar, SM3.out, GW.L]; let B, slots, L;
  try { CAREER = D; SM3.on = true; SM3.gar = id; SM3.out = null; const spec = s3GarSpec(id); slots = spec.layout(); B = spec.build(slots); L = GW.L; }
  finally { [CAREER, SM3.on, SM3.gar, SM3.out, GW.L] = was; }
  const es = slots.map(gwCarEntry).filter(Boolean).sort((a, b) => a.car.phI - b.car.phI);
  for (const e of es) { const [x0, x1, y0, y1] = e.bx, m = gwMesh(); gwBlob(B.S, x0 + 0.25, x1 - 0.25, y0 + 0.15, y1 - 0.15, 0.45, 0.5); gwCarBoxes(m, e); e.boxGpu = gwUpload(m); }
  return {gl: GLT.gl, id, x0: id === 'house' ? S3_HOUSE.in + 0.1 : 0, L, W: B.W || GW_WD, H: ST_ROOF[id] || 3, lights: B.lights, cars: es, obst: B.obst || [], room: gwUpload(B.M), shade: gwUpload(B.S), real: SETTINGS.models === 'real' && smInit()};
}
// A garage is tight: start in the corner with the most room that still sees the cars' noses, with a wide lens
function stRoomCam(R) {
  const q = R.room, T = stRoomTarget(R), B = q.cars.map(e => e.bx), g = clamp(T.len * 0.9, 2.2, 4.5); let best = null;
  const x0 = Math.max(q.x0 + 0.4, Math.min(...B.map(b => b[0])) - g), x1 = Math.min(q.L - 0.4, Math.max(...B.map(b => b[1])) + g), y0 = Math.max(0.4, Math.min(...B.map(b => b[2])) - g), y1 = Math.min(q.W - 0.4, Math.max(...B.map(b => b[3])) + g);
  for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
    const d = Math.hypot(x - T.x, y - T.y), a = Math.atan2(y - T.y, x - T.x) - T.h, yaw = Math.atan2(Math.sin(a), Math.cos(a)), k = d + Math.cos(yaw) * 2.5 - (q.cars.some(e => x > e.bx[0] - 0.3 && x < e.bx[1] + 0.3 && y > e.bx[2] - 0.3 && y < e.bx[3] + 0.3) ? 6 : 0) - (q.obst.some(o => x > o[0] - 0.2 && x < o[1] + 0.2 && y > o[2] - 0.2 && y < o[3] + 0.2) ? 8 : 0);   // (nor inside a tool chest)
    if (!best || k > best.k) best = {k, d, yaw};
  }
  Object.assign(R.cam, {yaw: best.yaw, dist: Math.max(2.2, best.d), z: Math.min(2.1, q.H - 0.5), aim: 0.55, pan: 0, roll: 0, lens: 0.62});
  if (R.fx.exp === 1) R.fx.exp = 1.3;   // (under a tube or two: a longer exposure)
}
function stRoomFree(q) { if (q && q.gl === GLT.gl && !q.gl.isContextLost()) for (const g of [q.room, q.shade, ...q.cars.map(c => c.boxGpu)]) if (g) q.gl.deleteBuffer(g.b); }
// What the room's camera looks at: one car, or the middle of them all
function stRoomTarget(R) {
  const mid = e => { const u = (e.E[0] + e.E[1]) / 2; return {x: e.ox + e.fx * u, y: e.oy + e.fy * u, h: Math.atan2(e.fy, e.fx), len: e.E[1] - e.E[0]}; }, L = R.room.cars;
  if (R.focus !== -1) return mid(L.find(e => e.car.phI === R.focus) || L[0]);
  const P = L.map(mid), x = P.reduce((a, p) => a + p.x, 0) / P.length, y = P.reduce((a, p) => a + p.y, 0) / P.length;
  return {x, y, h: P[0].h, len: P[0].len * 0.7 + 1.1 * Math.max(...P.map(p => Math.hypot(p.x - x, p.y - y)))};
}
function stRoomDraw(all) {
  const R = STUDIO; let q = R.room;
  if (q.gl !== GLT.gl || gwStale()) { stRoomOpen(); q = R.room; if (!q) { draw(0); return; } }
  if (q.real) for (const e of q.cars) if (!e.tried && smoothCapable(e.id)) { e.tried = true; e.smooth = smSafe(e.id + ':0', () => smBody(e.id, 0, true)) || null; if (!all) break; }   // (one a frame; all of them for a photo)
  const c = R.cam, T = stRoomTarget(R), a = T.h + c.yaw, dx = Math.cos(a), dy = Math.sin(a), m = 0.3;
  // (as far back as it asks, or to the wall; x0: where the garage part of the house begins)
  const wall = (o, d, L, l = 0) => d > 1e-4 ? (L - m - o) / d : d < -1e-4 ? (l + m - o) / d : 1e9, D = Math.max(1, Math.min(c.dist, wall(T.x, dx, q.L, q.x0), wall(T.y, dy, q.W)));
  const x = clamp(T.x + dx * D, q.x0 + m, q.L - m), y = clamp(T.y + dy * D, m, q.W - m), z = clamp(c.z, 0.2, q.H - 0.25);
  const lx = T.x + dy * c.pan, ly = T.y - dx * c.pan, w = Math.atan2(ly - y, lx - x), f = VH * 0.9 * c.lens;
  gwDraw({x, y, z, c: Math.cos(w), s: Math.sin(w), F: f, cx: VW / 2, cy: VH / 2 + (c.aim - z) / Math.max(0.5, Math.hypot(lx - x, ly - y)) * f, w: VW, h: VH}, q);
}
const studioDraw = (dt, all) => STUDIO.room ? stRoomDraw(all) : draw(dt);
