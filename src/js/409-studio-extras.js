/* ---------- Studio extras: the photo gallery, film music, more camera shots, and things to set up in a photo ---------- */
// The Studio itself is 409-studio.js; it calls into this file. (This one loads first: '-' sorts before '.'.)

// ---- The photo gallery ----
// Snapped photos are kept in the browser's IndexedDB, never in localStorage, which is small and holds the saves. Two
// stores: 'shots' has a small record for each photo (when, which car, where, its size and a thumbnail), 'pics' the
// picture itself, so the gallery opens without reading every photo. The gallery keeps to its own share of the browser's
// room (GAL.max, and never the last GAL.spare bytes), because some browsers count both kinds of storage together: a photo
// that does not fit is refused and offered as a file instead. Nothing is ever deleted except by the player. A third store holds a
// 'reserve', a block of nothing given up to the saves if they ever run out of room (galleryGiveRoom, 012-save-guard.js).
const GAL = {db: null, list: null, max: 250 * 1048576, spare: 30 * 1048576, reserve: 2 * 1048576, urls: [], page: 'grid', at: 0, ask: null, note: ''};
const galReq = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const galDone = tx => new Promise((ok, no) => { tx.oncomplete = () => ok(); tx.onabort = tx.onerror = () => no(tx.error || new Error('The photo could not be stored.')); });
function galOpen() {
  if (GAL.db) return GAL.db;
  const p = new Promise((ok, no) => {
    const r = indexedDB.open('pickup-trial-studio', 1);   // (throws, or fails, where a page is allowed no storage)
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('shots', {keyPath: 'id', autoIncrement: true}); d.createObjectStore('pics'); d.createObjectStore('misc'); };
    r.onsuccess = () => { const d = r.result; d.onversionchange = () => { d.close(); GAL.db = null; }; d.onclose = () => { GAL.db = null; }; ok(d); };
    r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked'));
  });
  GAL.db = p; p.catch(() => { if (GAL.db === p) GAL.db = null; });
  return p;
}
async function galLoad() { const d = await galOpen(); GAL.list = (await galReq(d.transaction('shots').objectStore('shots').getAll())).reverse(); return GAL.list; }
const galBytes = () => (GAL.list || []).reduce((a, p) => a + p.size, 0);
// Is there room for n more bytes, leaving the saves plenty?
async function galRoom(n) {
  if (galBytes() + n > GAL.max) return false;
  try { const e = await navigator.storage.estimate(); if (e.quota && (e.usage + n > e.quota - GAL.spare || galBytes() + n > e.quota * 0.5)) return false; } catch (e) {}
  return !SAVE_FULL;   // (while a save is waiting for room, no photo may take it)
}
// Keep a photo. Returns its record, or throws with .full set when there is no room
async function galAdd(blob, info, thumb) {
  const full = () => Object.assign(new Error('The gallery is full.'), {full: true});
  await galLoad();
  if (!await galRoom(blob.size)) throw full();
  const d = await galOpen(), buf = await blob.arrayBuffer(), rec = Object.assign({}, info, {t: Date.now(), size: blob.size, type: blob.type, thumb});
  try {
    if (!await galReq(d.transaction('misc').objectStore('misc').count('reserve'))) {   // the first photo (or the reserve was used): hold it, and ask the browser not to clear the game's storage by itself
      const tx = d.transaction('misc', 'readwrite'); tx.objectStore('misc').put(new Uint8Array(GAL.reserve).map(() => Math.random() * 256).buffer, 'reserve'); await galDone(tx);
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    }
    const tx = d.transaction(['shots', 'pics'], 'readwrite'), done = galDone(tx); done.catch(() => {});   // (both or neither)
    try { rec.id = await galReq(tx.objectStore('shots').add(rec)); tx.objectStore('pics').put(buf, rec.id); }
    catch (e) { try { tx.abort(); } catch (x) {} throw e; }
    await done;
  } catch (e) { throw saveFull(e) ? full() : e; }
  GAL.list.unshift(rec);
  return rec;
}
async function galGet(p) { const d = await galOpen(), buf = await galReq(d.transaction('pics').objectStore('pics').get(p.id)); if (!buf) throw new Error('That photo is missing.'); return new Blob([buf], {type: p.type}); }
async function galDelete(ids) {
  const d = await galOpen(), tx = d.transaction(['shots', 'pics'], 'readwrite');
  for (const id of ids) { tx.objectStore('shots').delete(id); tx.objectStore('pics').delete(id); }
  await galDone(tx);
  GAL.list = GAL.list.filter(p => !ids.includes(p.id));
  saveRetry();   // (a save may have been waiting for this room)
}
// Asked for by the save guard when a save does not fit: the reserve goes, and no photo is touched
async function galleryGiveRoom() {
  if (typeof indexedDB === 'undefined') return;
  const d = await galOpen(), tx = d.transaction('misc', 'readwrite'); tx.objectStore('misc').delete('reserve'); await galDone(tx);
}
const galDay = (t, n) => new Date(t - new Date(t).getTimezoneOffset() * 6e4).toISOString().slice(0, n).replace(/[:T]/g, '-');   // (the player's own time)
const galName = p => `@GAME_FILE@-${p.car}-${galDay(p.t, 19)}-${p.id}.jpg`;
// All of them as one ZIP file (stored as they are: JPEGs do not get smaller)
let CRC_T = null;
function crc32(a) {
  if (!CRC_T) { CRC_T = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1; CRC_T[i] = c; } }
  let c = -1; for (let i = 0; i < a.length; i++) c = CRC_T[(c ^ a[i]) & 255] ^ c >>> 8;
  return (c ^ -1) >>> 0;
}
function zipStore(files) {   // [{name, data: Uint8Array, t}]
  const out = [], dir = []; let at = 0, dirLen = 0;
  for (const f of files) {
    const n = new TextEncoder().encode(f.name), D = new Date(f.t), crc = crc32(f.data);
    const tm = D.getHours() << 11 | D.getMinutes() << 5 | D.getSeconds() >> 1, dt = Math.max(0, D.getFullYear() - 1980) << 9 | D.getMonth() + 1 << 5 | D.getDate();
    const head = central => {
      const h = new Uint8Array((central ? 46 : 30) + n.length), v = new DataView(h.buffer), o = central ? 2 : 0;
      v.setUint32(0, central ? 0x02014b50 : 0x04034b50, true); if (central) v.setUint16(4, 20, true);
      v.setUint16(4 + o, 20, true); v.setUint16(6 + o, 0x800, true); v.setUint16(10 + o, tm, true); v.setUint16(12 + o, dt, true);
      v.setUint32(14 + o, crc, true); v.setUint32(18 + o, f.data.length, true); v.setUint32(22 + o, f.data.length, true); v.setUint16(26 + o, n.length, true);
      if (central) v.setUint32(42, at, true);
      h.set(n, central ? 46 : 30); return h;
    };
    const c = head(true), l = head(false);
    dir.push(c); dirLen += c.length; out.push(l, f.data); at += l.length + f.data.length;
  }
  const e = new Uint8Array(22), v = new DataView(e.buffer);
  v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, dirLen, true); v.setUint32(16, at, true);
  return new Blob([...out, ...dir, e], {type: 'application/zip'});
}

// The gallery's pages, in the Studio's own panel (from its menu, or over photo mode)
const galMB = n => (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + ' MB';
const galWhen = t => new Date(t).toLocaleString('en-US', {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'});
function galFree() { for (const u of GAL.urls) URL.revokeObjectURL(u); GAL.urls = []; }
async function galleryOpen(note) {
  GAL.page = 'grid'; GAL.ask = null; GAL.note = note || ''; $('title').hidden = true;
  stShow('gal', stTop('Gallery', '', '<button type="button" data-gal="back">Back</button>') + '<p class="st-dim">Opening...</p>'); $('studioUi').hidden = true;
  try { await galLoad(); } catch (e) { GAL.list = null; }
  galleryDraw();
}
function galleryDraw() {
  const L = GAL.list, inPhoto = STUDIO && STUDIO.kind === 'photo', head = stTop('Gallery', '', `<button type="button" data-gal="back"${inPhoto ? ' title="Back to photo mode"' : ''}>Back</button>`);
  galFree();
  if (!L) {
    stShow('gal', `${head}<p>This browser (or the page the game is embedded in) does not allow the game to keep photos. Snapped photos are saved as files instead.</p>`);
    return;
  }
  const ask = GAL.ask === 'all';
  stShow('gal', `${head}
    ${GAL.note ? `<p class="st-msg">${studioEsc(GAL.note)}</p>` : ''}
    <p class="st-dim">${L.length ? `${L.length} ${L.length === 1 ? 'photo' : 'photos'}, ${galMB(galBytes())} of ${galMB(GAL.max)}. They are kept in this browser only: export the ones you want to be sure of.` : kt('No photos yet. Press {k:photo} in any drive for photo mode, and snap one.')}</p>
    <div class="gal-grid">${L.map((p, i) => `<button type="button" class="gal-pic" data-gal="open:${i}"><img src="${p.thumb}" alt=""><span>${studioEsc(p.label)}</span><small>${studioEsc(p.place)} · ${galWhen(p.t)}</small></button>`).join('')}</div>
    <p class="st-row">${L.length ? `<button type="button" data-gal="zip">Export all (ZIP)</button>${ask ? `<span class="gal-ask">Delete all ${L.length}? They are gone for good.</span><button type="button" class="gal-bad" data-gal="delall">Yes, delete all</button><button type="button" data-gal="no">Keep them</button>` : '<button type="button" data-gal="askall">Delete all</button>'}` : ''}</p>`);
}
async function galleryShow(i) {
  const p = GAL.list[i]; if (!p) return galleryDraw();
  GAL.page = 'one'; GAL.at = i; galFree();
  const ask = GAL.ask === 'one', n = GAL.list.length;
  stShow('gal', `${stTop(`Photo ${i + 1} of ${n}`, '', '<button type="button" data-gal="grid">All photos</button>')}<div class="gal-one"><img src="${p.thumb}" alt="${studioEsc(p.label)}"></div>
    <p><b>${studioEsc(p.label)}</b> <span class="st-dim">${studioEsc(p.place)} · ${galWhen(p.t)} · ${p.w} x ${p.h} · ${galMB(p.size)}</span></p>
    <p class="st-row"><button type="button" data-gal="open:${i - 1}"${i ? '' : ' disabled'}>Newer</button><button type="button" data-gal="open:${i + 1}"${i < n - 1 ? '' : ' disabled'}>Older</button>
    <button type="button" class="go" data-gal="save">Export</button>${ask ? '<span class="gal-ask">Delete this photo for good?</span><button type="button" class="gal-bad" data-gal="del">Yes, delete it</button><button type="button" data-gal="no">Keep it</button>' : '<button type="button" data-gal="ask">Delete</button>'}</p>`);
  try {
    const b = await galGet(p); if (GAL.page !== 'one' || GAL.list[GAL.at] !== p) return;
    const u = URL.createObjectURL(b); GAL.urls.push(u); const im = $('studio').querySelector('.gal-one img'); if (im) im.src = u;
  } catch (e) { const im = $('studio').querySelector('.gal-one'); if (im) im.insertAdjacentHTML('afterend', '<p style="color:var(--bad)">The full picture could not be read; this is its thumbnail.</p>'); }
}
function galleryBack() {
  galFree();
  if (STUDIO && STUDIO.kind === 'photo') { $('studio').hidden = true; photoPanel(); } else studioOpen();
}
$('studio').addEventListener('click', async e => {
  const b = e.target.closest('[data-gal]'); if (!b) return;
  const [k, v] = b.dataset.gal.split(':');
  const again = () => GAL.page === 'one' ? galleryShow(GAL.at) : galleryDraw();
  GAL.note = '';
  try {
    if (k === 'enter') return void galleryOpen();
    if (k === 'back') return galleryBack();
    if (k === 'grid') { GAL.page = 'grid'; GAL.ask = null; return galleryDraw(); }
    if (k === 'open') { GAL.ask = null; return void galleryShow(+v); }
    if (k === 'ask') { GAL.ask = 'one'; return void again(); }
    if (k === 'askall') { GAL.ask = 'all'; return void again(); }
    if (k === 'no') { GAL.ask = null; return void again(); }
    if (k === 'save') { const p = GAL.list[GAL.at]; return void await offerBlob(galName(p), await galGet(p), b, 'Exported'); }
    if (k === 'zip') {
      b.disabled = true; b.textContent = 'Packing...';
      const files = [];
      for (const p of GAL.list) { try { files.push({name: galName(p), data: new Uint8Array(await (await galGet(p)).arrayBuffer()), t: p.t}); } catch (err) {} }
      await offerBlob(`@GAME_FILE@-photos-${galDay(Date.now(), 10)}.zip`, zipStore(files), b, `${files.length} exported`); b.disabled = false; return;
    }
    if (k === 'del') { GAL.ask = null; await galDelete([GAL.list[GAL.at].id]); GAL.at = Math.min(GAL.at, GAL.list.length - 1); if (!GAL.list.length) GAL.page = 'grid'; return void again(); }
    if (k === 'delall') { GAL.ask = null; await galDelete(GAL.list.map(p => p.id)); GAL.note = 'All photos deleted.'; return galleryDraw(); }
  } catch (err) { console.warn('Gallery:', err); GAL.page = 'grid'; GAL.note = 'That did not work: ' + (err && err.message || err); galleryDraw(); }
});

// ---- Snapping a photo ----
// The shapes a photo can be cut to (width over height; 0 is the whole window)
const PH_FRAMES = [['full', 'Full', 0], ['wide', 'Film', 2.39], ['hd', '16:9', 16 / 9], ['square', 'Square', 1], ['tall', 'Portrait', 4 / 5]];
function photoFrame(W, H) {
  const f = PH_FRAMES.find(q => q[0] === STUDIO.fx.frame), a = f && f[2]; if (!a) return {x: 0, y: 0, w: W, h: H};
  const w = Math.min(W, Math.round(H * a)), h = Math.min(H, Math.round(W / a)); return {x: (W - w) >> 1, y: (H - h) >> 1, w, h};
}
const toBlobP = (c, type, q) => new Promise(ok => c.toBlob(ok, type, q));
let PH_LAST = null;   // the last photo snapped: {blob, name}, for its Export button
async function photoSnap() {
  const R = STUDIO; if (!R || R.busy) return;
  R.busy = true; R.flash = 1;
  try {
    studioDraw(0, true); if (PIXEL()) pixelPass(); R.clean = true; studioPost(); R.clean = false;
    // (copied at once: the next frame paints over the picture while the JPEG is being made)
    const q = photoFrame(cv.width, cv.height), up = PIXEL() ? Math.max(1, Math.floor(1344 / cv.height)) : 1, c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = q.w * up; c.height = q.h * up; x.imageSmoothingEnabled = up === 1; x.drawImage(cv, q.x, q.y, q.w, q.h, 0, 0, c.width, c.height);
    sfx('switch');
    const t = document.createElement('canvas'); t.width = 320; t.height = Math.round(320 * q.h / q.w); const tx = t.getContext('2d'); tx.imageSmoothingQuality = 'high'; tx.drawImage(c, 0, 0, t.width, t.height);
    const blob = await toBlobP(c, 'image/jpeg', 0.95); if (!blob) throw new Error('This browser could not make the picture.');
    const info = {car: CFG.body, label: photoLabel(), place: photoPlace(), w: c.width, h: c.height};
    PH_LAST = {blob, name: galName({car: CFG.body, t: Date.now(), id: Date.now().toString(36)})};
    let note;
    try { await galAdd(blob, info, t.toDataURL('image/jpeg', 0.8)); note = {ok: `In your gallery (${GAL.list.length} ${GAL.list.length === 1 ? 'photo' : 'photos'}).`}; }
    catch (e) {   // no room, or no storage at all: the photo goes out as a file, so it is never lost
      note = {bad: e.full ? 'The gallery is full, so this one was saved as a file. Export or delete some photos to make room.' : 'Photos can\'t be kept in this browser, so this one was saved as a file.'};
      await offerBlob(PH_LAST.name, blob, null);
    }
    R.note = note;
  } catch (e) { console.warn('Photo:', e); R.note = {bad: 'The photo could not be made.'}; }
  R.busy = false;
  if (STUDIO === R && $('studio').hidden) photoPanel();
}
const photoLabel = () => (CFG.ownLook ? carTitle(CFG.ownLook) : carLabel(CFG.body)) + ((n => n ? ` and ${n} more` : '')(STUDIO.room ? STUDIO.room.cars.length - 1 : STUDIO.cars.length));
function photoPlace() {
  if (STUDIO && STUDIO.place && STUDIO.fromMenu) return stPlaceName(STUDIO.place);
  if (MAP_KIND === 'world') return 'Open World';
  const k = MAP_KIND.replace(/R$/, ''); return MAP_NAMES[MAP_KIND] || MAP_NAMES[k] || studioPlaces[k] || MAP_KIND;
}
const studioPlaces = {lot: 'Training lot', suburb: 'Maple Grove', city: 'Downtown', willow: 'Willow Bend', notch: 'Old Notch Road', coast: 'Coast Highway', world: 'Open World'};

// ---- The photo's cast: more cars, people, wheel smoke ----
// Other cars stand round yours in a formation (PH_FORMS: car n of N to its place: forward and right of you, turned by
// h), a gap apart that goes by their own sizes, and each can then be nudged. R.cars: [{body, paint, du, dv, dh}]
const PH_MAX = () => LOWG() ? 4 : 8;
const PH_FORMS = {
  side: ['Side by side', (k, N, w, l) => ({u: 0, v: (k % 2 ? 1 : -1) * Math.ceil(k / 2) * w, h: 0})],
  line: ['Nose to tail', (k, N, w, l) => ({u: -k * l, v: 0, h: 0})],
  arrow: ['Arrowhead', (k, N, w, l) => ({u: -Math.ceil(k / 2) * l * 0.62, v: (k % 2 ? 1 : -1) * Math.ceil(k / 2) * w, h: 0})],
  fan: ['Fan', (k, N, w, l) => { const s = (k % 2 ? 1 : -1) * Math.ceil(k / 2), a = s * 0.3; return {u: -(1 - Math.cos(a)) * 7 - Math.abs(s) * 0.4, v: s * w * 1.18, h: a}; }],
  face: ['Face to face', (k, N, w, l) => k % 2 ? {u: l * 1.08, v: (k >> 1) * w, h: Math.PI} : {u: 0, v: (k >> 1) * w, h: 0}],
  pack: ['Racing pack', (k, N, w, l) => ({u: -k * l * 0.72, v: (k % 2 ? 1 : -0.15) * w * 0.95, h: (k % 2 ? -1 : 1) * 0.035})]
};
function photoCarPose(R, k) {
  const c = R.cars[k], all = [{body: CFG.body}, ...R.cars], F0 = all.map(q => wkFoot(q.body));
  const w = Math.max(...F0.map(f => f.w)) * 2 + 0.35 + R.gap, l = Math.max(...F0.map(f => f.u1 - f.u0)) + 0.4 + R.gap;
  const p = PH_FORMS[R.form][1](k + 1, all.length, w, l), u = p.u + c.du, v = p.v + c.dv, cs = Math.cos(S.h), sn = Math.sin(S.h);
  return {x: S.x + cs * u - sn * v, y: S.y + sn * u + cs * v, h: S.h + p.h + c.dh};
}
// People to stand by the cars: a driver, or a small crew
const PH_FOLK = [['#2f6fb0', '#2b2f3a', '#e0b08c', '#3a2618', '#c4161c'], ['#c9a227', '#39414d', '#8a5a3c', '#1c1512', null], ['#8c2f39', '#6d6552', '#f0c8a4', '#7a5a34', null], ['#3f6b4a', '#23262e', '#a9744f', '#191310', '#e8e4da'], ['#e8e4da', '#33507a', '#d9a27c', '#54341f', null]];
function photoFolk(R) {
  const f = wkFoot(CFG.body), out = [];
  for (let i = 0; i < R.folk; i++) {
    // by the driver's door, or in front of the left corner when another car may stand there
    const crowd = R.cars.length > 0, u = crowd ? f.u1 + 0.75 + (i % 2) * 0.3 : f.u1 * 0.45 - i * 0.85, v = crowd ? -f.w * 0.75 - i * 0.75 : -(f.w + 0.55 + (i % 2) * 0.35), c = Math.cos(S.h), s = Math.sin(S.h), q = PH_FOLK[i];
    out.push({x: S.x + c * u - s * v, y: S.y + s * u + c * v, h: S.h - (crowd ? 0.3 : Math.PI / 2) + (i - R.folk / 2) * 0.18, tall: 1.66 + (i * 37 % 5) * 0.05, stop: 1, ph: 0, shirt: q[0], pants: q[1], skin: q[2], hair: q[3], hat: q[4], cheer: R.cheer ? 1 + i % 3 : 0});
  }
  return out;
}
// Called from draw() with the frame's standing things: the cast and the smoke
function studioItems(items, dist) {
  const R = STUDIO; if (R.kind !== 'photo') return;
  R.cars.forEach((c, k) => {
    const p = photoCarPose(R, k);
    glcItem(items, dist(p.x, p.y), p.x, p.y, () => {
      PARKED_CAR = R.empty ? 'empty' : !S.lightsOn; NIGHT_CAR = {brake: R.brake && !PARKED_CAR};
      if (c.own) { WEAR_CAR = c.own; DENT_CAR = {body: c.body, x: p.x, y: p.y, h: p.h, dents: c.own.dents, dentRun: S.dentRun, fine: true}; }   // (a story car, with its own wear and dents)
      try { drawOther(c.body, p.x, p.y, p.h, c.paint, c.opt || {}); } finally { PARKED_CAR = false; NIGHT_CAR = null; WEAR_CAR = null; }
    });
  });
  for (const p of photoFolk(R)) glcItem(items, dist(p.x, p.y), p.x, p.y, () => drawPed(p));
  photoSmokeItems(items, dist);
}
// The other cars' headlight beams at night
function studioBeams(post) {
  const R = STUDIO; if (R.kind !== 'photo' || !S.lightsOn || R.empty) return;
  R.cars.forEach((c, k) => { if (noLamps(c.body) || CARS[c.body].horse) return; const p = photoCarPose(R, k); drawBeam(p.x, p.y, p.h, 2, 0.7, 0.7, post); });
}
// Wheel smoke: soft balls rolling off the driven tires, growing and thinning. Burnout pours it back from a car on its
// brakes, a drift sweeps it out to one side, a launch keeps it low and long. R.smoke: {kind, k (how much), col, all, hold, ps}
const PH_SMOKES = [['off', 'Off'], ['burn', 'Burnout'], ['drift', 'Drift'], ['launch', 'Launch']];
const PH_SMOKE_COLS = [['White', '232,230,226'], ['Gray', '150,150,152'], ['Red', '206,74,66'], ['Orange', '226,142,62'], ['Blue', '86,130,208'], ['Pink', '222,120,176'], ['Green', '104,176,104']];
function photoSmokeSpots(body) {
  const C = CARS[body], sh = C.shape || C.sideShape || {}, ax = sh.axles && sh.axles.length ? sh.axles : null; if (!ax || C.horse) return [];
  const dr = body === CFG.body ? CFG.drive || 'rear' : C.drive || 'rear', out = [];
  for (const front of dr === 'awd' ? [true, false] : [dr === 'front']) {
    const u = front ? Math.max(...ax) : Math.min(...ax), v = sh.bike || (front && sh.trike) ? 0 : (sh.track || 0.8);
    if (v) out.push([u, -v], [u, v]); else out.push([u, 0]);
  }
  return out;
}
function photoSmokeStep(dt) {
  const M = STUDIO.smoke, L = M.ps, max = LOWG() ? 160 : 420;
  if (M.hold || dt <= 0) return;
  if (M.kind !== 'off') {
    const src = [[CFG.body, S.x, S.y, S.h]];
    if (M.all) STUDIO.cars.forEach((c, k) => { const p = photoCarPose(STUDIO, k); src.push([c.body, p.x, p.y, p.h]); });
    // (the room is shared, so a crowd of cars smokes less each and nobody's cloud is cut short)
    const spots = src.flatMap(([b, x, y, h]) => photoSmokeSpots(b).map(q => [x, y, h, q[0], q[1]])), life = M.kind === 'launch' ? 2.4 : 3.6;
    const rate = Math.min(26 * M.k, max / life / Math.max(1, spots.length)), rn = () => Math.random() - 0.5;
    for (const [x, y, h, u, v] of spots) {
      M.due = (M.due || 0) + rate * dt;
      while (M.due > 1) {
        M.due--;
        const c = Math.cos(h), s = Math.sin(h), back = M.kind === 'burn' ? 1.5 + Math.random() * 1.8 : M.kind === 'drift' ? 1.6 + Math.random() * 1.6 : 3.5 + Math.random() * 3.5, side = M.kind === 'drift' ? 2.2 + Math.random() * 2 : rn() * (M.kind === 'burn' ? 1.8 : 0.9);
        L.push({x: x + c * (u - 0.2) - s * v + rn() * 0.2, y: y + s * (u - 0.2) + c * v + rn() * 0.2, z: 0.12 + Math.random() * 0.15, vx: -c * back - s * side, vy: -s * back + c * side, vz: (M.kind === 'launch' ? 0.12 : 0.35) + Math.random() * 0.5,
          age: 0, life: life * (0.7 + Math.random() * 0.6), r: 0.16 + Math.random() * 0.12, g: (M.kind === 'launch' ? 0.75 : 1.15) * (0.8 + Math.random() * 0.5)});
      }
    }
  }
  for (let i = L.length - 1; i >= 0; i--) {
    const p = L[i]; p.age += dt; if (p.age > p.life) { L.splice(i, 1); continue; }
    const k = Math.exp(-dt * 1.1); p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
  }
}
const PH_SPRITES = {};
function smokeSprite(col) {
  if (PH_SPRITES[col]) return PH_SPRITES[col];
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(0.5, `rgba(${col},0.5)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return (PH_SPRITES[col] = c);
}
function photoSmokeItems(items, dist) {
  const M = STUDIO.smoke; if (!M.ps.length) return;
  // (Midnight City has no night color laid over it, so the smoke is darkened here)
  const dim = isNightMap() ? 0.42 : 1, rgb = M.col.split(',').map(v => Math.round(v * dim)), col = rgb.join(','), look = p => { const t = p.age / p.life; return {R: p.r + p.g * Math.sqrt(p.age), a: 0.27 * Math.min(1, p.age * 6) * (1 - t) ** 1.4 * (0.6 + 0.4 * M.k)}; };
  if (GLC.on) {   // on the graphics chip, far ones first, so the near ones lie over them
    GLC.rec = true;
    for (const p of M.ps.map(p => [dist(p.x, p.y), p]).sort((a, b) => b[0] - a[0])) { if (p[0] < 0.8) continue; const q = p[1], l = look(q); glcDisc(q.x, q.y, elev(q.x, q.y) + Math.max(q.z, l.R * 0.7), l.R, rgb[0], rgb[1], rgb[2], l.a * clamp((p[0] - 0.8) / 4, 0, 1), 0); }
    GLC.rec = false; return;
  }
  for (const p of M.ps) items.push({d: dist(p.x, p.y), fn: () => {
    const l = look(p), q = proj(p.x, p.y, Math.max(p.z, l.R * 0.7)); if (!q) return;
    const r = l.R * F / q[2]; ctx.globalAlpha = l.a * clamp((q[2] - 0.8) / 4, 0, 1); ctx.drawImage(smokeSprite(col), q[0] - r, q[1] - r, r * 2, r * 2); ctx.globalAlpha = 1;
  }});
}
// While your tires are smoking the driven wheels turn and the engine is held up in its revs
function photoBurn(dt) {
  const M = STUDIO.smoke; if (M.kind === 'off' || M.hold) return;
  const dr = CFG.drive || 'rear', a = 38 * dt; if (dr !== 'front') S.waR = ((S.waR || 0) + a) % 6283.2; if (dr !== 'rear') S.waF = ((S.waF || 0) + a) % 6283.2;
  if (S.engineOn && !CFG.electric) { S.rpm = CFG.redline * (0.72 + 0.05 * Math.sin(S.t * 5.1) + 0.03 * Math.sin(S.t * 13)); S.thr = 0.8; }
}

// ---- The photo camera's presets, and what it looks at ----
// [name, round the car (0 is dead ahead, pi behind), how far (car lengths), height, lens, aim height]
const PH_SHOTS = [['Front', 0.62, 1.5, 0.95, 1.15, 0.62], ['Side', Math.PI / 2, 1.75, 0.8, 1.35, 0.62], ['Rear', 2.55, 1.5, 1.05, 1.15, 0.65], ['Low nose', 0.3, 1.0, 0.28, 0.85, 0.6], ['Wheel', 0.95, 0.72, 0.4, 1.1, 0.42], ['Long lens', 0.42, 5.2, 1.0, 3, 0.65], ['From above', 0.75, 2.2, 6.5, 1.15, 0.4], ['Hero wide', 2.75, 0.95, 0.42, 0.62, 0.75]];
const phTall = () => clamp(VH / VW * 0.85, 1, 1.8);   // (on an upright phone: further back, or the car is wider than the picture)
function photoShot(i) {
  const q = PH_SHOTS[i], c = STUDIO.cam, T = photoTarget(), L = Math.max(2, T.len);
  Object.assign(c, {yaw: q[1], dist: Math.max(2.2, q[2] * L * phTall()), z: q[3] * (0.6 + 0.4 * L / 4.4), lens: STUDIO.room ? Math.max(0.6, q[4] * 0.65) : q[4], aim: q[5], pan: 0, roll: 0});
}
// The middle of what the camera looks at: your car, one of the others, or the whole group
function photoTarget() {
  if (STUDIO.room) return {...stRoomTarget(STUDIO), z: 0};
  const R = STUDIO, size = b => { const f = wkFoot(b); return f.u1 - f.u0; };
  if (R.focus > 0 && R.cars[R.focus - 1]) { const p = photoCarPose(R, R.focus - 1); return {x: p.x, y: p.y, z: elev(p.x, p.y), h: p.h, len: size(R.cars[R.focus - 1].body)}; }
  const me = {x: S.x, y: S.y, z: S.sb ? S.sb.oz : elev(S.x, S.y), h: S.h, len: size(CFG.body)};
  if (R.focus !== -1 || !R.cars.length) return me;
  const all = [me, ...R.cars.map((c, k) => photoCarPose(R, k))], x = all.reduce((a, p) => a + p.x, 0) / all.length, y = all.reduce((a, p) => a + p.y, 0) / all.length;
  return {x, y, z: elev(x, y), h: S.h, len: me.len * 0.7 + 1.1 * Math.max(...all.map(p => Math.hypot(p.x - x, p.y - y)))};
}

// ---- The photo panel ---- (four tabs: Camera, Cars, Scene, Look)
const PH_TABS = [['cam', 'Camera'], ['cars', 'Cars'], ['scene', 'Scene'], ['look', 'Look']];
let PH_PICK = null;   // the car chosen in "Add a car"
function photoNew() {   // the extra fields of a fresh photo mode
  return {tab: 'cam', cars: [], form: 'side', gap: 0.6, sel: 0, focus: 0, folk: 0, cheer: false, empty: false, smoke: {kind: 'off', k: 0.7, col: PH_SMOKE_COLS[0][1], all: false, hold: false, ps: []}, note: null, flash: 0, busy: false};
}
function photoPanel() {
  const R = STUDIO, fx = R.fx, c = R.cam, M = R.smoke, room = R.room, b = (id, on, label, dis) => `<button type="button" data-ph="${id}" class="${on ? 'on' : ''}"${dis ? ' disabled' : ''}>${label}</button>`;
  const row = (k, body) => `<div class="ph-row"><span>${k}</span><div>${body}</div></div>`, slide = (k, id, lo, hi, st, v) => row(k, `<input type="range" data-ph="${id}" min="${lo}" max="${hi}" step="${st}" value="${v}" aria-label="${k}">`);
  const opt = (v, cur, l) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${studioEsc(l)}</option>`, me = R.lead ? R.lead.name : CFG.ownLook ? carTitle(CFG.ownLook) : 'Your car', named = x => x.name || carLabel(x.body);
  const looks = [['none', 'Natural'], ['vivid', 'Vivid'], ['warm', 'Warm'], ['cool', 'Cool'], ['film', 'Faded film'], ['sepia', 'Sepia'], ['bw', 'Black and white'], ['noir', 'Noir']];
  const seen = R.cars.map((q, i) => [i + 1, named(q)]).filter(([i]) => !room || room.cars.some(e => e.car.phI === i));
  const focus = seen.length ? row('Look at', `<select data-ph="focus">${opt(0, R.focus, me)}${opt(-1, R.focus, 'Everyone')}${seen.map(([i, n]) => opt(i, R.focus, n)).join('')}</select>`) : '';
  let h = '';
  if (R.tab === 'cam') h = row('Shots', PH_SHOTS.map((q, i) => b('shot-' + i, false, q[0])).join('')) + focus
    + slide('Lens', 'lens', 0.5, 4, 0.05, c.lens) + slide('Distance', 'dist', 0, 1, 0.005, Math.log(c.dist / 2.2) / Math.log(60 / 2.2)) + slide('Height', 'z', 0, 1, 0.005, Math.sqrt((c.z - 0.15) / 29.85))
    + slide('Aim up', 'aim', -0.6, 3, 0.05, c.aim) + slide('Aim side', 'pan', -5, 5, 0.1, c.pan) + (room ? '' : slide('Tilt', 'roll', -20, 20, 1, Math.round(c.roll * 180 / Math.PI)));
  if (R.tab === 'cars') {
    const cars = studioCars(), own = stOwn(), q = R.cars[R.sel], nr = CFG.ownLook && CFG.ownLook.nr;
    if (!PH_PICK || !(PH_PICK.startsWith('own:') ? own.some(x => 'own:' + x.uid === PH_PICK) : cars.includes(PH_PICK))) PH_PICK = own.length ? 'own:' + (own.find(x => ![R.lead, ...R.cars].some(y => y && y.own && y.own.uid === x.uid)) || own[0]).uid : cars.includes('ae86') ? 'ae86' : cars[0];
    const add = row('Add a car', `<select data-ph="pick">${own.length ? `<optgroup label="My story cars">${own.map(x => opt('own:' + x.uid, PH_PICK, carTitle(x))).join('')}</optgroup>` : ''}<optgroup label="Any car">${cars.map(id => opt(id, PH_PICK, carLabel(id))).join('')}</optgroup></select>` + b('add', false, 'Add', R.cars.length >= PH_MAX()));
    const change = R.cars.length ? row('Change', `<select data-ph="sel">${R.cars.map((x, i) => opt(i, R.sel, `${i + 1}. ${named(x)}`)).join('')}</select>` + b('drop', false, 'Remove')) : '';
    h = room ? add + change : row(studioEsc(me), b('steerL', R.steer < 0, 'Wheels left') + b('steer0', !R.steer, 'Straight') + b('steerR', R.steer > 0, 'Right')) + row('Lights and engine', b('lights', S.lightsOn, 'Headlights') + b('engine', S.engineOn, nr ? "Doesn't run" : 'Engine running', nr) + b('brake', R.brake, 'Brake lights'))
      + add + change
      + (R.cars.length ? (q && !q.own ? row('Paint', `<span class="ph-sw">${PAINTS.map(([name, col]) => `<button type="button" data-ph="paint" data-col="${col || ''}" title="${name}" aria-label="${name}" class="${(col || cardPaintOf(q.body)) === q.paint ? 'on' : ''}" style="background:${col || cardPaintOf(q.body)}"></button>`).join('')}</span>`) : '')
          + (q ? row('Move it', b('mv-u+', false, 'Forward') + b('mv-u-', false, 'Back') + b('mv-v-', false, 'Left') + b('mv-v+', false, 'Right') + b('mv-h-', false, 'Turn &#8634;') + b('mv-h+', false, 'Turn &#8635;')) : '')
          + row('Lined up', `<select data-ph="form">${Object.entries(PH_FORMS).map(([k, f]) => opt(k, R.form, f[0])).join('')}</select>`) + slide('Gap', 'gap', 0, 6, 0.1, R.gap) : '')
      + row('People', b('folk-0', !R.folk, 'None') + b('folk-1', R.folk === 1, 'Driver') + b('folk-4', R.folk === 4, 'Crew') + b('cheer', R.cheer, 'Arms up', !R.folk) + ([{body: CFG.body}, ...R.cars].some(x => isBike(x.body) || isAtc(x.body)) ? b('empty', R.empty, 'Bikes parked') : ''));
  }
  if (R.tab === 'scene') h = (R.fromMenu ? row('Place', `<select data-ph="place">${stPlaceOpts(R.place)}</select>${room || (CFG.ownLook && CFG.ownLook.nr) ? '' : b('drive', false, 'Drive to a spot')}`) : '')
    + row('Time', ['morning', 'day', 'evening', 'night'].map(t => b('tod-' + t, S.tod === t, t[0].toUpperCase() + t.slice(1))).join('')) + (room ? '' : row('Weather', b('wx-dry', !S.rain, 'Dry') + b('wx-rain', S.rain && !S.snow, 'Rain') + b('wx-snow', S.rain && S.snow, 'Snow'))
    + row('Smoke', PH_SMOKES.map(([v, l]) => b('smoke-' + v, M.kind === v, l)).join(''))
    + (M.kind !== 'off' || M.ps.length ? slide('Amount', 'smk', 0.15, 1.6, 0.05, M.k) + row('Smoke color', `<select data-ph="smcol">${PH_SMOKE_COLS.map(([l, v]) => opt(v, M.col, l)).join('')}</select>` + b('smhold', M.hold, 'Freeze it') + (R.cars.length ? b('small', M.all, 'All cars') : '')) : ''));
  if (R.tab === 'look') h = row('Look', looks.map(([v, l]) => b('look-' + v, fx.look === v, l)).join('')) + slide('Light', 'exp', 0.6, 1.6, 0.02, fx.exp) + row('Shape', PH_FRAMES.map(([v, l]) => b('frame-' + v, fx.frame === v, l)).join('')) + row('Effects', b('vig', fx.vig, 'Vignette') + b('grain', fx.grain, 'Grain') + b('tilt', fx.tilt, 'Tilt-shift'));
  const n = R.note, ui = $('studioUi'), was = ui.querySelector('.ph-strip'), x = was && ui.dataset.tab === R.tab ? was.scrollLeft : 0;
  ui.innerHTML = `<div class="ph-top">${b('hide', false, 'Hide')}${b('gallery', false, 'Gallery')}${b('done', false, 'Done')}</div>
    ${n ? `<p class="ph-note${n.bad ? ' bad' : ''}">${n.ok || n.bad} ${n.ok ? b('export', false, 'Export') : ''}</p>` : ''}
    <div class="ph-head"><div class="ph-tabs">${PH_TABS.map(([k, l]) => b('tab-' + k, R.tab === k, l)).join('')}</div><p class="ph-help">${PAD.live ? '' : touchOn() ? 'Drag to move round, pinch to come closer' : 'Drag or A / D to move round, wheel or W / S closer, R / F height, Enter snaps, H hides this'}</p>${b('snap', false, R.busy ? 'Saving...' : 'Snap photo')}</div>
    <div class="ph-strip">${h}</div>`;
  ui.dataset.tab = R.tab; ui.hidden = false; ui.querySelector('.ph-strip').scrollLeft = x; photoMore();
}
// The strip fades out at its right edge while there is more that way
function photoMore() { const s = document.querySelector('#studioUi .ph-strip'); if (s) s.classList.toggle('more', s.scrollLeft + s.clientWidth < s.scrollWidth - 8); }
$('studioUi').addEventListener('scroll', photoMore, {capture: true, passive: true}); addEventListener('resize', photoMore);
// The mouse wheel runs the strip sideways
$('studioUi').addEventListener('wheel', e => { const s = e.target.closest('.ph-strip'); if (s && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { s.scrollLeft += e.deltaY; e.preventDefault(); } }, {passive: false});
const cardPaintOf = id => CARS[id].paint || (ROSTER.find(r => r.body === id) || {}).paint || '#8a8f96';
// The cars that can be picked in the Studio, by name
const studioCars = () => ROSTER.filter(r => CARS[r.body] && !r.special && carUnlocked(r.body)).map(r => r.body).filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => carLabel(a).localeCompare(carLabel(b)));
$('studioUi').addEventListener('click', e => {
  const b = e.target.closest('button[data-ph]'), R = STUDIO; if (!b || !R || R.kind !== 'photo') return;
  const k = b.dataset.ph, M = R.smoke, [a, v] = k.split(/-(.*)/s);
  if (k === 'snap') return void photoSnap();
  if (k === 'done') return studioPhotoOff();
  if (k === 'drive') return studioPhotoOff(true);
  if (k === 'hide') { $('studioUi').hidden = true; return; }
  if (k === 'gallery') { for (const q in KEYS) KEYS[q] = false; return void galleryOpen(); }
  if (k === 'export') { if (PH_LAST) offerBlob(PH_LAST.name, PH_LAST.blob, b, 'Exported'); return; }
  R.note = null;
  if (a === 'tab') R.tab = v;
  if (a === 'shot') photoShot(+v);
  if (k === 'lights') { S.lightsOn = !S.lightsOn; if (CFG.body === 'celica') S.popOn = S.lightsOn; sfx('switch'); }
  if (k === 'engine') { if (S.engineOn) Object.assign(S, {engineOn: false, rpm: 0}); else if (!CFG.horse) Object.assign(S, {engineOn: true, rpm: CFG.idle || 800, gear: 0, hand: true}); }
  if (k === 'brake') R.brake = !R.brake;
  if (k.startsWith('steer')) { R.steer = k === 'steerL' ? -1 : k === 'steerR' ? 1 : 0; R.steerSet = true; }
  if (a === 'tod') { S.tod = v; S.todMix = null; if (R.fromMenu) PIC.tod = v; if (R.room) { const was = R.focus; R.note = null; stRoomOpen(); if (!R.room) return stAgain(); R.focus = was; } }
  if (a === 'look') R.fx.look = v;
  if (a === 'wx') { if (S.wx) { S.wxWas = S.wx; S.wx = null; } S.rain = v === 'dry' ? 0 : 1; S.snow = v === 'snow'; if (R.fromMenu) PIC.wx = v; }
  if (['vig', 'grain', 'tilt'].includes(k)) R.fx[k] = !R.fx[k];
  if (a === 'frame') R.fx.frame = v;
  if (k === 'add' && R.cars.length < PH_MAX()) {
    const c = stCar(PH_PICK.startsWith('own:') ? {own: +PH_PICK.slice(4)} : {id: PH_PICK}); if (!c) return;
    R.cars.push(c); R.sel = R.cars.length - 1; if (R.cars.length === 1) { R.focus = -1; R.cam.dist = Math.max(R.cam.dist, 9); }
    if (R.room) { stRoomOpen(); if (!R.room) return stAgain(); }
    PH_PICK = null;
  }
  if (k === 'drop') { R.cars.splice(R.sel, 1); R.sel = Math.max(0, Math.min(R.sel, R.cars.length - 1)); if (R.focus > R.cars.length || !R.cars.length) R.focus = 0; if (R.room) stRoomOpen(); }
  if (k === 'paint' && R.cars[R.sel]) R.cars[R.sel].paint = b.dataset.col || cardPaintOf(R.cars[R.sel].body);
  if (a === 'mv' && R.cars[R.sel]) { const c = R.cars[R.sel], s = v[1] === '+' ? 1 : -1; if (v[0] === 'h') c.dh += s * Math.PI / 12; else c['d' + v[0]] += s * 0.4; }
  if (a === 'folk') R.folk = +v;
  if (k === 'cheer') R.cheer = !R.cheer; if (k === 'empty') R.empty = !R.empty;
  if (a === 'smoke') { M.kind = v; M.hold = false; if (v === 'off') M.ps.length = 0; }
  if (k === 'smhold') M.hold = !M.hold; if (k === 'small') M.all = !M.all;
  photoPanel();
});
$('studioUi').addEventListener('input', e => {
  const R = STUDIO, k = e.target.dataset.ph; if (!R || R.kind !== 'photo' || !k) return;
  const v = e.target.value, n = Number(v), c = R.cam;
  if (k === 'place') { PIC.map = v; return stAgain(); }
  if (k === 'exp') R.fx.exp = n;
  if (k === 'lens') c.lens = n; if (k === 'dist') c.dist = 2.2 * Math.pow(60 / 2.2, n); if (k === 'z') c.z = 0.15 + 29.85 * n * n;
  if (k === 'aim') c.aim = n; if (k === 'pan') c.pan = n; if (k === 'roll') c.roll = n * Math.PI / 180;
  if (k === 'gap') R.gap = n; if (k === 'smk') R.smoke.k = n; if (k === 'smcol') R.smoke.col = v;
  if (k === 'pick') PH_PICK = v; if (k === 'form') R.form = v;
  if (k === 'focus') { R.focus = +v; } if (k === 'sel') { R.sel = +v; photoPanel(); }
});

// ---- Fingers and the mouse on the picture ----
function photoDown(e) { const R = STUDIO; (R.fingers = R.fingers || new Map()).set(e.pointerId, {x: e.clientX, y: e.clientY}); if (R.fingers.size === 1) R.moved = 0; }
function photoMove(e) {
  const R = STUDIO, f = R.fingers && R.fingers.get(e.pointerId), c = R.cam; if (!f) return;
  const dx = e.clientX - f.x, dy = e.clientY - f.y; R.moved += Math.abs(dx) + Math.abs(dy);
  if (R.fingers.size === 1) { c.yaw -= dx * 0.008; c.z = clamp(c.z + dy * 0.02, 0.15, 30); }
  else { const o = [...R.fingers.entries()].find(q => q[0] !== e.pointerId)[1], a = Math.hypot(f.x - o.x, f.y - o.y), b = Math.hypot(e.clientX - o.x, e.clientY - o.y); if (a > 5 && b > 5) c.dist = clamp(c.dist * a / b, 2.2, 60); }
  f.x = e.clientX; f.y = e.clientY;
}
function photoUp(e) { const R = STUDIO; if (!R.fingers || !R.fingers.delete(e.pointerId)) return; if (!R.fingers.size && R.moved < 8 && $('studioUi').hidden && $('studio').hidden) photoPanel(); }

// ---- More shots for the replay's director ----
// Each is a camera worked out from the car and how long the shot has run (a). Standing ones (bridge, long) are put on the
// piece of road the recording says the car is about to drive, and only where they have a clear view of it.
const SHOT_KINDS = {
  mix: () => isNightMap() ? ['track', 'track', 'chase', 'front', 'side', 'wheel', 'nose', 'long'] : ['track', 'track', 'chase', 'heli', 'front', 'side', 'track', 'drone', 'crane', 'wheel', 'nose', 'bridge', 'long', 'orbit'],
  track: () => ['track'], chase: () => ['chase'],
  air: () => isNightMap() ? ['track', 'long'] : ['heli', 'drone', 'crane', 'bridge'],
  board: () => ['nose', 'wheel', 'side', 'front']
};
const SHOT_SECS = {track: [7, 5], drone: [5, 3], crane: [4.5, 1.5], wheel: [3, 2], nose: [3.5, 2], bridge: [6, 1], long: [6, 2], orbit: [4, 2]};   // the least, and up to this much more
// Can a camera at x, y, z see the car's place p? (hills between them, and in the towns buildings)
function shotSees(x, y, z, p) {
  const pz = elev(p.x, p.y) + 0.9, d = Math.hypot(p.x - x, p.y - y), n = Math.max(6, Math.ceil(d / 5));
  for (let i = 1; i < n; i++) { const t = i / n, a = x + (p.x - x) * t, b = y + (p.y - y) * t; if (elev(a, b) > z + (pz - z) * t - 0.25 || (isNightMap() && nightClear(a, b) > 0)) return false; }   // (Midnight City: nor past the barriers, where the blocks stand)
  return true;
}
// A place for a standing shot, or null: over the road (bridge) or beside it (long), s seconds of the run ahead
function shotPlace(kind) {
  const R = STUDIO, g = R.g;
  for (let i = 0; i < 8; i++) {
    const s = kind === 'bridge' ? 3.5 + Math.random() * 2 : 5 + Math.random() * 4, t = R.t + s; if (t > g.time - 1) return null;
    const p = ghostPose(g, t), sd = i & 1 ? -1 : 1, off = kind === 'bridge' ? sd * 2 : sd * (CFG.RW + 1.6 + Math.random() * 1.5);
    const x = p.x - Math.sin(p.h) * off, y = p.y + Math.cos(p.h) * off, z = elev(x, y) + (kind === 'bridge' ? 5.5 : 1.1 + Math.random() * 0.8), d = Math.hypot(x - R.prev.x, y - R.prev.y);
    if (d < (kind === 'bridge' ? 30 : 60) || d > 260) continue;
    if (isOvalMap() && ovalO(x, y).o > 5.5) continue;   // (inside the speedway's wall)
    if (kind === 'long' && !camSpotFree(x, y, elev(p.x, p.y))) continue;
    if (isNightMap() && NIGHT && nightCover(x, y)) continue;
    if (shotSees(x, y, z, R.prev) && shotSees(x, y, z, ghostPose(g, R.t + s * 0.5))) return {x, y, z};
  }
  return null;
}
// The camera of one of these shots: {x, y, z, lens, k (how closely it follows: seconds), yaw and pitch if it does not look at the car}; or null to cut away
function studioShot(R, a, gz) {
  const c = Math.cos(S.h), s = Math.sin(S.h), at = (u, v, z, more) => Object.assign({x: S.x + c * u - s * v, y: S.y + s * u + c * v, z: gz + z, lens: 1, k: 0.1}, more), f = wkFoot(CFG.body);
  if (R.shot === 'drone') return at(-9 - Math.sin(a * 0.5) * 2, R.side * Math.sin(a * 0.45) * 6, 4.6 + Math.sin(a * 0.7) * 0.8, {k: 0.35, lens: 0.95});
  if (R.shot === 'crane') { const t = smooth01(0, 4.5, a); return at(8 - t * 13, R.side * (4.5 + t * 2), 0.5 + t * 7.5, {k: 0.18, lens: 1}); }
  if (R.shot === 'orbit') { const q = R.orb + a * 0.75 * R.side; return {x: S.x + Math.cos(q) * 7.5, y: S.y + Math.sin(q) * 7.5, z: gz + 1.3, lens: 1, k: 0.1}; }
  if (R.shot === 'wheel') return at(f.u0 - 0.35, R.side * (f.w + 0.75), 0.6, {k: 0.02, lens: 0.7, yaw: S.h - R.side * 0.2, pitch: -0.05});   // bolted on behind the back wheel, looking along the car's side
  const P = R.place, d = P ? Math.hypot(S.x - P.x, S.y - P.y) : 0;   // the standing ones
  if (!P || (R.shot === 'bridge' ? d < 13 : d < 9) || (a > 1 && d > (R.lastD || 1e9) + 0.5)) return null;
  R.lastD = d;
  return {x: P.x, y: P.y, z: P.z, k: 0, lens: R.shot === 'long' ? clamp(d / 15, 1, 5) : clamp(d / 22, 0.9, 2.4)};
}
// Seconds this shot has run (a standing count kept on the director's record)
function shotAge(R, dt) { if (R.ageOf !== R.shotN + R.shot) { R.ageOf = R.shotN + R.shot; R.age = 0; } return (R.age += dt); }
// The end of the film: once over the line the camera circles the car, and the music fades with the last second
function studioClosing(R) {
  if (R.t > R.g.time && !R.closing) { R.closing = true; if (STUDIO_OPT.shots === 'mix') { R.shot = 'orbit'; R.shotN++; R.shotT = 99; R.cam = null; camS = null; R.side = 1; R.orb = S.h + 0.5; } }
  if (R.end - R.t < 1.2 * R.spd && !R.hush && MUS) { R.hush = true; MUS_BUS.m.gain.setTargetAtTime(0, MUS.currentTime, 0.35); }
}
const SHOT_OWN = ['drone', 'crane', 'orbit', 'wheel', 'bridge', 'long'];

// ---- Film music ----
// Four pieces written for replays, in the radio's notation and played by its band (373). A film's length is known before it starts
// (filmSecs), so each piece is cut to it: 'film' lists the parts in the order they may be repeated, filmCut strings
// together as many as fit between the opening and the ending, then moves the tempo a little so the last chord lands as the film ends.
const FILM_SONGS = [
{id: 'film-redline', title: 'Redline Weather', kind: 'Electronic', by: 'Exit Ramp', bpm: 128, key: 'Em', pump: 0.5, rev: 0.45, hum: 0.001, tail: 2.5, fill: 'k:x...x...x...x... s:x...x...x.x.xxXX t:....x.....x..... m:......x.......x.',
 ch: {drums: {i: 'synth', k: 'drums', g: 0.92, r: 0.12}, bass: {i: 'sbass', k: 'bass', lo: 28, g: 0.85, pu: 1}, gtr: {i: 'crunch', k: 'pow', lo: 40, g: 0.42, p: -0.3, r: 0.12}, pad: {i: 'pad', k: 'pad', lo: 55, g: 0.7, r: 0.35, pu: 1}, arp: {i: 'pluck', k: 'arp', lo: 64, g: 0.45, p: 0.35, r: 0.15, d: 0.3, pu: 1}, lead: {i: 'lead', k: 'mel', g: 0.72, r: 0.3, d: 0.25}, harm: {i: 'lead', k: 'harm', g: 0.34, p: 0.3, r: 0.3}},
 pat: {d1: 'k:x...x...x...x... h:..x...x...x...x.', d2: 'k:x...x...x...x... s:....x.......x... o:..x...x...x...x. z:xxxxxxxxxxxxxxxx', d3: 'k:x.....x.....x... s:........X....... z:x.x.x.x.x.x.x.x.', b: 'rrr8rrr8rrr8rr8r', b2: 'r.rr.rr.r.rr.r8.', g1: 'x-----x-----x---', g2: 'x.oox.oox.oox.xo', a: '0123210401232104',
  v: '-:2 E5:2 G5:2 A5:2 B5:6 -:2|/A5:4 G5:4 E5:6 -:2|-:2 E5:2 G5:2 A5:2 B5:4 D6:4|/B5:8 A5:4 F#5:4|-:2 E5:2 G5:2 A5:2 B5:6 -:2|/C6:4 B5:4 G5:6 -:2|A5:4 G5:4 F#5:4 D5:4|/E5:12 -:4',
  c: '/G5:6 A5:2 B5:8|/D6:6 B5:2 A5:8|/F#5:6 A5:2 D6:4 A5:4|/B5:12 -:4|/G5:6 A5:2 B5:4 D6:4|/E6:6 D6:2 B5:8|/A5:4 B5:4 D6:4 F#5:4|/E5:12 -:4'},
 sec: {I: {ch: 'Em|C', on: {arp: 'a', bass: 'r---------------', drums: 'd1'}, fill: false}, A: {ch: 'Em|Em|C|D|Em|C|D|Em', on: {drums: 'd2', bass: 'b', arp: 'a', gtr: 'g1', lead: 'v'}}, B: {ch: 'C|G|D|Em|C|Em|D|Em', on: {drums: 'd2', bass: 'b2', pad: '1', gtr: 'g2', lead: 'c', harm: 'lead'}}, D: {ch: 'Am|C|Em|D', on: {drums: 'd3', bass: 'r---------------', pad: '1', arp: 'a'}}, S: {ch: 'Em|D', on: {drums: 'd2', bass: 'b', gtr: 'g2', arp: 'a'}, fill: false}, O: {ch: 'C|D|Em', on: {drums: 'k:x...x...x...x... s:....x.......x...|'.replace('|', ''), bass: 'b2', pad: '1', lead: '/G5:8 B5:8|/A5:8 F#5:8|/E5:16'}, fill: false}},
 film: {start: 'I', loop: 'A B S D B A', end: 'O', small: 'S'}},
{id: 'film-longway', title: 'The Long Way Round', kind: 'Desert guitar', by: 'The Mill Pond Ramblers', bpm: 116, key: 'Am', rev: 0.7, tail: 3.5, fill: 'k:x...x...x...x... f:x.x.....x.x..... m:....x.x.......... t:............x.xx',
 ch: {drums: {i: 'brush', k: 'drums', g: 0.95, r: 0.2}, bass: {i: 'upright', k: 'bass', g: 1.05}, ac: {i: 'ac', k: 'strum', g: 0.42, p: -0.35, r: 0.15}, surf: {i: 'surf', k: 'mel', g: 0.95, r: 0.5, d: 0.2}, steel: {i: 'steel', k: 'mel', g: 0.7, p: 0.2, r: 0.5}, tpt: {i: 'trumpet', k: 'mel', g: 0.62, p: -0.1, r: 0.55}, th: {i: 'trumpet', k: 'harm', g: 0.4, p: 0.25, r: 0.55, under: 1}, str: {i: 'strings', k: 'pad', lo: 57, g: 0.55, r: 0.5}},
 pat: {d: 'k:x.......x.x..... s:..xx..xx..xx..xx x:....x.......x...', d2: 'k:x...x...x...x... s:o.xxo.xxo.xxo.xx x:....x.......x...', b: 'r-----r-5-----a-', b2: 'r-r-..r-5-5-..a-', st: 'D-----DUD---DUDU', gl: 'D---DUDUD---DUDU',
  m: '/A4:6 C5:2 E5:8|/D5:4 C5:4 A4:8|/G4:6 A4:2 C5:4 D5:4|/E5:12 -:4|/A5:6 G5:2 E5:8|/F5:4 E5:4 C5:8|/B4:6 C5:2 D5:4 B4:4|/A4:12 -:4',
  t: 'E5:3 E5:1 A5:4 C6:8|/B5:6 A5:2 G5:8|A5:3 A5:1 C6:4 E6:8|/D6:12 -:4|/C6:6 B5:2 A5:4 E5:4|/F5:6 A5:2 C6:8|/B5:6 C6:2 B5:4 G#5:4|/A5:12 -:4', s: '/E5:8 A5:8|/G5:12 E5:4|/F5:8 A5:8|/E5:16'},
 sec: {I: {ch: 'Am|Am', on: {ac: 'st', surf: '/A4:4 E4:4 A4:8|/C5:4 B4:4 A4:8'}}, A: {ch: 'Am|Dm|C|E|Am|F|G|Am', on: {drums: 'd', bass: 'b', ac: 'st', surf: 'm'}}, B: {ch: 'Am|G|F|G|Am|F|E|Am', on: {drums: 'd2', bass: 'b2', ac: 'gl', tpt: 't', th: 'tpt', str: '1'}}, D: {ch: 'Am|C|F|E', on: {drums: 'd', bass: 'b', str: '1', steel: 's'}}, S: {ch: 'Am|G', on: {drums: 'd2', bass: 'b2', ac: 'gl'}, fill: false}, O: {ch: 'F|E|Am', on: {drums: 'd', bass: 'b', ac: 'st', str: '1', surf: '/C5:8 A4:8|/B4:8 G#4:8|/A4:16'}, fill: false}},
 film: {start: 'I', loop: 'A B S D B A', end: 'O', small: 'S'}},
{id: 'film-getaway', title: 'Two Doors, Four Cousins', kind: 'Chase funk', by: 'Sal and the Slices', bpm: 108, key: 'Dm', rev: 0.35, sw: [16, 0.1], tail: 2.5, fill: 'k:x..x..x...x..... s:....X..x.xx.XXXX t:..........xx....',
 ch: {drums: {i: 'rock', k: 'drums', g: 0.9, r: 0.08}, cong: {i: 'rock', k: 'drums', g: 0.75, p: 0.3, r: 0.12}, bass: {i: 'bass', k: 'bass', g: 1.05}, wah: {i: 'clean', k: 'comp', lo: 57, rl: 1, g: 0.42, p: -0.4, r: 0.08}, org: {i: 'organ', k: 'pad', lo: 55, rl: 1, g: 0.4, p: 0.3, r: 0.2}, brs: {i: 'brass', k: 'mel', g: 0.75, r: 0.2}, bh: {i: 'brass', k: 'harm', g: 0.5, p: 0.2, r: 0.2}, flt: {i: 'flute', k: 'mel', g: 0.72, p: 0.1, r: 0.3, d: 0.15}},
 pat: {d: 'k:x..x..x...x..... s:....x..o.o..x..o h:xxx.xxxxxxx.xxx.', d2: 'k:x..x..x.x..x.... s:....X..o.o..X... o:..x...x...x...x. h:xx.xxx.xxx.xxx.x', cg: 'w:..x...xx..x...x. y:x...x.......x...', b: 'r..r..8.r..5..7.', b2: 'r.r8..r.5..r7.8.', w: '..x.x..x..x.xx..', w2: 'x..x..x.x..x..xx',
  h: 'D5:1 -:1 F5:2 -:2 G5:2 A5:4 -:4|-:16|D5:1 -:1 F5:2 -:2 G5:2 C6:4 A5:4|-:16|D5:1 -:1 F5:2 -:2 G5:2 A5:4 -:4|-:8 C6:2 A5:2 G5:2 F5:2|/G5:4 A5:4 Bb5:4 C6:4|/D6:6 -:10',
  f: '-:4 A5:2 C6:2 D6:6 C6:2|/A5:6 G5:2 F5:4 D5:4|-:4 F5:2 G5:2 A5:4 C6:4|/G5:12 -:4|-:4 A5:2 C6:2 D6:4 F6:4|/E6:6 C6:2 A5:8|/Bb5:4 A5:4 G5:4 E5:4|/D5:12 -:4'},
 sec: {I: {ch: 'Dm7|Dm7', on: {cong: 'cg', wah: 'w', drums: 'h:xxx.xxxxxxx.xxx.'}, fill: false}, A: {ch: 'Dm7|Dm7|Dm7|G7|Dm7|Dm7|Bbmaj7|A7', on: {drums: 'd', cong: 'cg', bass: 'b', wah: 'w', brs: 'h', bh: 'brs'}}, B: {ch: 'Dm7|Gm7|Dm7|C9|Dm7|Am7|Gm7|Dm7', on: {drums: 'd', cong: 'cg', bass: 'b2', wah: 'w2', org: '1', flt: 'f'}}, D: {ch: 'Bb7|Bb7|A7|A7', on: {drums: 'd2', cong: 'cg', bass: 'b', org: '1', brs: '/D5:14 -:2|/F5:14 -:2|/E5:14 -:2|/G5:8 A5:8'}}, S: {ch: 'Dm7|Dm7', on: {drums: 'd2', cong: 'cg', bass: 'b2', wah: 'w'}, fill: false}, O: {ch: 'Bb7|A7|Dm9', on: {drums: 'd', bass: 'b', org: '1', brs: '/D5:8 F5:8|/E5:8 G5:8|A5:2 -:2 A5:2 -:2 /D6:8', bh: 'brs'}, fill: false}},
 film: {start: 'I', loop: 'A B S D A B', end: 'O', small: 'S'}},
{id: 'film-lastlight', title: 'Last Light on the Ridge', kind: 'Piano and strings', by: 'Vera Quill', bpm: 76, key: 'D', rev: 0.95, hum: 0.01, tail: 4.5, fill: 'f:x.......x...x.x. c:............o...',
 ch: {pno: {i: 'piano', k: 'arp', lo: 57, g: 0.62, p: -0.15, r: 0.4, rel: 0.4}, mel: {i: 'piano', k: 'mel', g: 0.85, p: 0.1, r: 0.45, rel: 0.4}, str: {i: 'strings', k: 'pad', lo: 57, g: 0.8, r: 0.6}, vio: {i: 'fiddle', k: 'mel', g: 0.55, p: 0.2, r: 0.7}, bass: {i: 'upright', k: 'bass', g: 0.9, r: 0.2}, warm: {i: 'warm', k: 'pad', lo: 50, g: 0.6, r: 0.5}, drums: {i: 'rock', k: 'drums', g: 0.6, r: 0.5}},
 pat: {a: '0-1-2-3-4-3-2-1-', a2: '0123432101234321', b: 'r---------------', b2: 'r-------5-------', d: 'f:x.....x.x....... k:x.......x.......', m: '-:4 F#5:4 A5:8|/B5:6 A5:2 F#5:8|-:4 D5:4 F#5:8|/E5:12 -:4|-:4 F#5:4 A5:8|/D6:6 C#6:2 B5:8|/A5:4 G5:4 F#5:4 E5:4|/D5:12 -:4',
  v: '/D6:8 C#6:4 B5:4|/A5:12 F#5:4|/G5:8 B5:8|/A5:16|/D6:8 E6:4 F#6:4|/E6:8 C#6:4 A5:4|/B5:8 G5:4 E5:4|/D5:16'},
 sec: {I: {ch: 'D|G', on: {pno: 'a'}, fill: false}, A: {ch: 'D|G|Bm|A|D|Bm|G A|D', on: {pno: 'a', warm: '1', bass: 'b', mel: 'm'}}, B: {ch: 'Bm|D|G|A|Bm|A|G|D', on: {pno: 'a2', str: '1', bass: 'b2', vio: 'v', drums: 'd'}}, D: {ch: 'G|A|Bm|A', on: {pno: 'a', str: '1', bass: 'b'}}, S: {ch: 'G|A', on: {pno: 'a2', str: '1', bass: 'b2'}, fill: false}, O: {ch: 'G|A|D', on: {pno: 'a', str: '1', bass: 'b', mel: '/B5:8 G5:8|/A5:8 E5:8|/D5:16'}, fill: false}},
 film: {start: 'I', loop: 'A B S D B A', end: 'O', small: 'S'}}];
const FILM_LEVEL = {'film-redline': 1, 'film-longway': 1.12, 'film-getaway': 1.22, 'film-lastlight': 1.15};   // (each one's level, from offline measurements: about 0.15 RMS before the gain)
const FILM = {p: null, song: null, t0: 0, timer: null, secs: 0, kind: null};
const filmSong = id => FILM_SONGS.find(s => s.id === id) || R_STATIONS.flatMap(s => s.songs).find(s => 'radio:' + s.id === id) || null;
// A film song strung together to last secs seconds: opening, parts, ending. Every arrangement of whole parts with or without one small
// link is tried, and the tempo moved to close what is left (9% at most either way)
function filmCut(song, secs) {
  if (!song.film || !secs) return song;
  const f = song.film, bars = n => song.sec[n].ch.split('|').length, bar = 240 / song.bpm, loop = f.loop.split(' '), tail = song.tail ?? 2.2;
  const want = Math.max(4, (secs - tail * 0.6) / bar), ends = bars(f.start) + bars(f.end); let best = null;
  for (let n = 0; n < 80; n++) {
    const mid = Array.from({length: n}, (_, i) => loop[i % loop.length]), len = ends + mid.reduce((a, x) => a + bars(x), 0);
    for (const add of [0, 1]) { const L = len + add * bars(f.small), off = Math.abs(Math.log(L / want)); if (!best || off < best.off) best = {off, L, form: [f.start, ...(add ? [f.small] : []), ...mid, f.end].join(' ')}; }
    if (len > want * 1.3) break;
  }
  return {...song, form: best.form, bpm: song.bpm * clamp(best.L / want, 0.91, 1.09), _c: undefined};
}
// How long a film will run on the wall clock: the same slow motion and jumps as studioReplayStep, stepped through quickly
function filmSecs(R) {
  const half = STUDIO_OPT.slow === 'half' ? 0.5 : 1, dt = 1 / 30; let t = -2.5, spd = half, clip = 0, n = 0;
  while (n < 2e5) {
    n++;
    const aim = R.moments.some(m => t > m - 1.4 && t < m + 1.0) ? 0.3 : half; spd += (aim - spd) * Math.min(1, dt * (aim < spd ? 5 : 2.5)); t += dt * spd;
    if (R.clips && R.clips[clip] && t > R.clips[clip][1]) { clip++; if (!R.clips[clip]) break; t = R.clips[clip][0]; }
    if (t > R.end) break;
  }
  return n * dt;
}
// The music player (setMusic, 100) calls a track's step sixteen times a bar; for these it only has to start the band and notice when another track, or none, takes over
function filmStart(id) {
  filmStop();
  const s0 = filmSong(id); if (!s0) return;
  if (!FILM.p) FILM.p = new RadioPlayer(MUS, MUS_BUS.m);
  FILM.kind = MUS_KIND; FILM.song = filmCut(s0, FILM.secs); FILM.t0 = MUS.currentTime; FILM.on = false;
  FILM.timer = setInterval(filmTick, 60); filmTick();
}
function filmTick() {
  if (MUS_KIND !== FILM.kind) return filmStop(0.4);
  const from = Math.max(0, MUS.currentTime - FILM.t0), P = FILM.p, len = rCompile(FILM.song).len;
  if (!FILM.on) { if (P.ready(FILM.song, from)) { P.play(FILM.song, from); FILM.on = true; } return; }   // (its sounds are rendered on another thread first; it comes in where it would have been)
  P.tick();
  if (from > len + 0.5) { FILM.t0 = MUS.currentTime; FILM.on = false; }   // (over: from the top, in the menu or in a film that outlasts a radio song)
}
function filmStop(fade = 0.05) { clearInterval(FILM.timer); FILM.timer = null; if (FILM.p) FILM.p.stop(fade); FILM.on = false; }
// (louder in a film than in the menu, to hold its own against the engine)
const filmTrack = id => ({bpm: 60, get gain() { return 1.15 * (FILM_LEVEL[id] || 1) * (FILM.secs ? 1.7 : 1); }, step: s => { if (s === 0) filmStart(id); }});
for (const s of FILM_SONGS) { s.form = `${s.film.start} ${s.film.loop} ${s.film.end}`; MUS_TRACKS[s.id] = filmTrack(s.id); }
for (const s of R_STATIONS.flatMap(q => q.songs)) MUS_TRACKS['radio:' + s.id] = filmTrack('radio:' + s.id);
// The Studio menu's music picker, and hearing a piece before using it
function musicPicker() {
  const cur = STUDIO_OPT.music, opt = (v, l) => `<option value="${v}"${v === cur ? ' selected' : ''}>${studioEsc(l)}</option>`;
  return `<select id="stMusic" aria-label="Music"><optgroup label="Film music, cut to the length of the film">${FILM_SONGS.map(s => opt(s.id, `${s.title} (${s.kind.toLowerCase()})`)).join('')}</optgroup>
    <optgroup label="From the menus">${opt('title', 'Title screen rock')}${opt('menu', 'Garage lounge')}</optgroup>${R_STATIONS.map(q => `<optgroup label="${studioEsc(q.name)}">${q.songs.map(s => opt('radio:' + s.id, s.title)).join('')}</optgroup>`).join('')}${opt('off', 'No music')}</select><button type="button" id="stHear"${SETTINGS.music ? '' : ' disabled'}>${musicHeard() ? 'Stop' : 'Listen'}</button>${SETTINGS.music ? '' : '<span class="st-dim">Music is off in Settings</span>'}`;
}
const musicHeard = () => STUDIO_OPT.music !== 'off' && STUDIO_OPT.music !== 'title' && MUS_KIND === STUDIO_OPT.music;
function musicHear(on = !musicHeard()) {
  FILM.secs = 0; setMusic(on && STUDIO_OPT.music !== 'off' ? STUDIO_OPT.music : 'title');
  const b = $('stHear'); if (b) b.textContent = musicHeard() ? 'Stop' : 'Listen';
}
function musicPick(v) { const on = musicHeard(); STUDIO_OPT.music = v; musicHear(on); }
