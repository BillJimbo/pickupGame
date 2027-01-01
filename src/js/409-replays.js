/* ---------- race replays: record every race, keep the ones you like, watch them again ---------- */
// While a race runs (anything with an EVT and an RX), rpTick notes 20 times a second where every car is and what yours is doing, in
// memory only. At the finish it adds Save replay and Watch replay to the results. Saved ones are listed in the Studio
// (rpListOpen). It is a recording, not the race run again: the physics and the rivals' dice may change from one version to
// the next, and an old replay must still show what happened.
//
// Timed runs also record a ghost (RX.rec, 370/400), whose file format is left alone: a ghost is one car's line to race
// against, a replay is the whole race with every car, the pedals, the revs and the dents.
//
//   recording   rpTick (from frameBody, 300) -> rpGrab -> RX.rp
//   packing     rpPack -> {head (plain facts), body (every column packed in a few bytes a sample)} -> rpUnpack
//   keeping     rpKeep / rpList / rpDelete: IndexedDB 'pickup-trial-replays', never localStorage, where the saves are
//   watching    rpWatch -> STUDIO = {kind: 'replay', race: ...}: 409-studio.js hands its frames to rpFrame
// During a replay S, RX, EVT and CAREER_CAR are stand-ins, and the real ones go back at the end, so nothing is paid, worn or saved.
const RP_V = 1, RP_DT = 0.05, RP_LONGEST = 30 * 60;   // (format number; seconds between samples; the longest race kept)
const RP_MAX = 30, RP_ROOM = 40 * 1048576;            // (how many replays are kept, and how much room they may take)

// ---- What is recorded ----
// Your car: [name, steps per unit, read it, 'step' if it jumps from one value to the next instead of gliding]
const RP_FLAGS = ['engineOn', 'spin', 'lockF', 'lockR', 'absAct', 'nos', 'hand', 'handPull', 'cut', 'lightsOn', 'popOn', 'hover', 'thrust', 'grinding'];
const rpTilt = () => CFG.trikeTips && S.sb && S.sb.tilt || 0;
const RP_ME = [
  ['x', 256, () => S.x], ['y', 256, () => S.y], ['h', 2000, () => S.h], ['v', 50, () => S.v], ['vy', 50, () => S.vy || 0], ['r', 200, () => S.r || 0],
  ['ww', 10, () => S.ww ?? S.v], ['rpm', 0.05, () => S.rpm], ['thr', 25, () => S.thr], ['brake', 25, () => S.brake], ['clutch', 20, () => S.clutch || 0], ['steer', 400, () => S.steer],
  ['pitch', 1000, () => S.pitch || 0], ['boost', 40, () => S.boost || 0], ['sc', 40, () => S.sc || 0], ['tireUse', 40, () => S.tireUse || 0], ['bRatio', 20, () => S.bRatio || 0],
  ['vsF', 20, () => S.vsF || 0], ['vsR', 20, () => S.vsR || 0], ['water', 50, () => S.water || 0], ['camK', 10, () => S.camK || 0],
  // (the height over the ground, as a ghost keeps it: in the air, or thrown about in a three-wheeler's rollover)
  ['hz', 100, () => S.aloft ? S.hz : rpTilt() ? S.sb.oz + S.sb.dz - elev(S.x, S.y) : 0], ['gu', 1000, () => S.aloft ? S.airGu || 0 : 0], ['tilt', 1000, rpTilt], ['tv', 500, () => rpTilt() ? S.sb.tv || 0 : 0], ['wh', 1000, () => S.wh || 0],
  ['gear', 1, () => S.gear, 'step'], ['agear', 1, () => S.agear || 0, 'step'], ['flags', 1, () => RP_FLAGS.reduce((a, k, i) => a | (S[k] ? 1 << i : 0), 0), 'step'],
  ['lap', 1, () => RX.lap, 'step'], ['cp', 1, () => RX.cpNext || 0, 'step'], ['pos', 1, () => RX.db ? 0 : playerPos(), 'step']
];
const RP_AI = [['x', 128], ['y', 128], ['h', 1000], ['v', 10], ['hz', 100], ['gu', 500]];   // each rival
const RP_TR = [['x', 64], ['y', 64], ['h', 500]];                                         // each car in Midnight City's traffic
const RP_STEP = RP_ME.map(c => c[3] === 'step'), RP_H = RP_ME.findIndex(c => c[0] === 'h'), RP_TILT = RP_ME.findIndex(c => c[0] === 'tilt');
const rpJump = (dx, dy) => dx * dx + dy * dy > 64;   // (over 8 m between two samples: it was put there, it did not drive)

function rpNew() {
  const ais = RX.ais, ntr = isNightMap() ? S.ntr || [] : [], W = RP_ME.length + ais.length * RP_AI.length + ntr.length * RP_TR.length, cc = CAREER_CAR;
  return {W, ais, ntr, S, n: 0, T: 0, t: RX.t, rows: new Float32Array(W * 1024), was: new Float64Array(W), now: new Float64Array(W), first: true, segs: [], ev: [], sig: [], over: false,
    head: {v: RP_V, dt: RP_DT, map: RX.ev.map, len: Math.round(ROUTE_LEN), car: TT_USED ? TT_USED.id : CFG.body, mods: JSON.parse(JSON.stringify(TT_USED && TT_USED.mods || {})), paint: CFG.paint || null,
      own: cc ? JSON.parse(JSON.stringify(cc)) : null, tod: S.tod || 'day', sea: SM3.on && CAREER ? {day: wxNowDay()[0], clock: Math.round(wxNowDay()[1]), from: WX_FROM} : null, rain: S.rain || 0, snow: !!S.snow, start: {fuel: S.fuel, temp: S.temp, tread: S.tread, health: S.health, soc: S.soc},
      rx: {kind: RX.kind, L: RX.L, laps: RX.laps, target: RX.target, cps: RX.cps, u0: RX.u0, uEnd: RX.uEnd},
      ais: ais.map(a => ({name: a.name, body: a.body, paint: a.paint || null, glow: a.glow || null})), ntr: ntr.map(t => ({body: t.body, paint: t.paint}))}};
}
// Everything as it is this frame, into Q.now (angles unwound from the last frame, so they never jump by a whole turn)
function rpGrab(Q) {
  const o = Q.now, w = Q.was; let i = 0;
  for (const c of RP_ME) o[i++] = c[2]();
  const turn = (k, a) => Q.first ? a : w[k] + wrapA(a - w[k]);
  o[RP_H] = turn(RP_H, o[RP_H]); o[RP_TILT] = turn(RP_TILT, o[RP_TILT]);
  for (const a of Q.ais) { const p = aiPose(a); o[i] = p.x; o[i + 1] = p.y; o[i + 2] = turn(i + 2, p.h); o[i + 3] = a.v || 0; o[i + 4] = Math.max(0, a.hz || 0); o[i + 5] = a.hz > 0 ? a.gu || 0 : 0; i += 6; }
  // (traffic too far off to see stays where it was last seen: nothing to store)
  for (const t of Q.ntr) { const near = Q.first || Math.abs(t.x - S.x) + Math.abs(t.y - S.y) < 420; if (t.x === undefined || !near) { o[i] = w[i]; o[i + 1] = w[i + 1]; o[i + 2] = w[i + 2]; } else { o[i] = t.x; o[i + 1] = t.y; o[i + 2] = turn(i + 2, t.h); } i += 3; }
}
// One row of samples, k of the way from the last frame to this one, so each is where the car was at that exact moment
function rpPush(Q, k) {
  if ((Q.n + 1) * Q.W > Q.rows.length) { const a = new Float32Array(Q.rows.length * 2); a.set(Q.rows); Q.rows = a; }
  const at = Q.n * Q.W, a = Q.was, b = Q.now, out = Q.rows, me = RP_ME.length;
  const run = (i, n) => { const j = rpJump(b[i] - a[i], b[i + 1] - a[i + 1]); for (let e = i + n; i < e; i++) out[at + i] = j || (i < me && RP_STEP[i]) ? b[i] : a[i] + (b[i] - a[i]) * k; };
  let i = 0; run(i, me); i = me;
  for (let n = Q.ais.length; n--; i += 6) run(i, 6);
  for (let n = Q.ntr.length; n--; i += 3) run(i, 3);
  Q.n++; rpDentWatch(Q); dirtRecord(Q);
}
// The samples that fell due in the d seconds since the last frame
function rpFill(Q, d) { const T0 = Q.T; Q.T += d; while (Q.n * RP_DT <= Q.T) rpPush(Q, d > 0 ? clamp((Q.n * RP_DT - T0) / d, 0, 1) : 1); }
// A new dent on anybody: the whole short list again, at the sample it was first there
const rpDentSum = L => L && L.length ? L.reduce((a, q) => a + q[5] * 97 + q[9] * 31 + q[0] + q[1] * 7 + (q[10] || 0), L.length * 13) : 0;
function rpDentWatch(Q) {
  const see = (k, L) => { const s = rpDentSum(L); if (s !== (Q.sig[k + 1] || 0)) { Q.sig[k + 1] = s; Q.ev.push([Q.n - 1, k, L ? L.map(d => d.slice()) : []]); } };
  see(-1, CAREER_CAR ? CAREER_CAR.dents : S.dents);
  for (let k = 0; k < Q.ais.length; k++) { const a = Q.ais[k]; if (a.dents && a.dentRun === S.dentRun) see(k, a.dents); }
}
// Every frame (300). Records while the race is on, and once it is over puts the buttons on the results
// (if it ever fails it stops for that race, and the race goes on)
function rpTick() {
  if (!RX || RX.rpOff) return;
  try { rpRecord(); } catch (e) { RX.rpOff = true; RX.rp = null; console.error('Replay not recorded:', e); }
}
function rpRecord() {
  if (RX.ev.mp || EVT === RP_EVT) return;   // (not online races: the others are only known roughly, and late)
  let Q = RX.rp;
  if (RX.done !== null) {
    if (!Q || Q.shown || Q.S !== S) return;
    if (!Q.end) {   // (the last sample is the moment the race ended, less than a full step after the one before)
      if (!Q.over) { rpGrab(Q); rpFill(Q, RX.t - Q.t > 0 && RX.t - Q.t < 1 ? RX.t - Q.t : 0); rpPush(Q, 1); }
      Q.end = Q.T;
    }
    if ($('overlay').hidden) return;
    Q.shown = true; rpButtons(Q);
    return;
  }
  if (!RX.armed || S.finished || PAUSED || SHOWCASE || rollFilm()) return;   // (a rolling start is recorded from the countdown)
  if (!Q) { if (isNightMap() && !(S.ntr && S.ntr.length && S.ntr[0].x !== undefined)) return; Q = RX.rp = rpNew(); }
  if (Q.over) return;
  const d = RX.t - Q.t; Q.t = RX.t;
  rpGrab(Q);
  if (Q.first || d < 0 || d > 1) {   // the start, or another run of the same event (a drift battle): on from the next sample
    Q.first = false; Q.T = Q.n * RP_DT; Q.segs.push([Q.n, RX.t]); rpPush(Q, 1);
  } else rpFill(Q, d);
  [Q.was, Q.now] = [Q.now, Q.was];
  if (Q.T > RP_LONGEST) { Q.over = true; Q.rows = null; }
}

// ---- Packing ----
// Each column becomes whole numbers (value x its steps per unit). What is stored is how far each is from what the ones before
// it suggest (order 0: from nothing, 1: from the last, 2: from a straight line through the last two), whichever comes out
// smallest; small numbers take one byte, and a run of zeros takes two however long it is
function rpPackCol(q, n) {
  let best = null;
  for (let order = 0; order < 3; order++) {
    const out = []; let zeros = 0;
    const num = u => { while (u > 127) { out.push(u % 128 + 128); u = Math.floor(u / 128); } out.push(u); };
    const flush = () => { if (zeros) { out.push(0); num(zeros - 1); zeros = 0; } };
    for (let i = 0; i < n; i++) {
      const p = !order || !i ? 0 : order === 1 || i < 2 ? q[i - 1] : 2 * q[i - 1] - q[i - 2], e = q[i] - p;
      if (!e) { zeros++; continue; }
      flush(); num(e > 0 ? e * 2 : -e * 2 - 1);
      if (best && out.length >= best.length) break;
    }
    flush();
    if (!best || out.length + 1 < best.length) best = [order, ...out];
  }
  return best;
}
function rpUnpackCol(b, o, end, n, scale) {
  const out = new Float32Array(n), order = b[o++]; let i = 0, p1 = 0, p2 = 0;
  const bad = () => { throw new Error('This replay is damaged and can\'t be played.'); };
  const num = () => { let u = 0, k = 1; for (;;) { if (o >= end) bad(); const c = b[o++]; u += (c & 127) * k; if (c < 128) return u; k *= 128; } };
  const put = e => { const v = e + (!order || !i ? 0 : order === 1 || i < 2 ? p1 : 2 * p1 - p2); p2 = p1; p1 = v; out[i++] = v / scale; };
  if (order > 2) bad();
  while (i < n) { const u = num(); if (u) put(u % 2 ? -(u + 1) / 2 : u / 2); else { let z = num() + 1; if (z > n - i) bad(); while (z--) put(0); } }
  if (o !== end) bad();
  return out;
}
const RP_GH = [['x', 256], ['y', 256], ['h', 2000], ['z', 100], ['a', 1000], ['l', 1000], ['t', 500], ['w', 1000]];   // (the ghost raced against)
function rpPack(Q) {
  const h = Q.head, n = Q.n, parts = [], ends = []; let len = 0;
  const col = (get, scale, m = n) => { const q = new Float64Array(m); for (let i = 0; i < m; i++) q[i] = Math.round(get(i) * scale) || 0; const b = rpPackCol(q, m); parts.push(b); ends.push(len += b.length); };
  let c = 0; const cols = L => { for (const a of L) { const k = c++; col(i => Q.rows[i * Q.W + k], a[1]); } };
  cols(RP_ME); for (let i = 0; i < Q.ais.length; i++) cols(RP_AI); for (let i = 0; i < Q.ntr.length; i++) cols(RP_TR);
  const g = Q.ghost; let gh = null;
  if (g) {   // (a ghost race: the ghost too, up to the end of the race. An angle may wrap in a ghost file: unwound here, or it would take up room)
    const m = Math.min(g.x.length, Math.ceil(Q.end / g.dt) + 2), un = a => { const o = []; for (let i = 0; i < m; i++) o.push(i ? o[i - 1] + wrapA(a[i] - a[i - 1]) : a[0]); return o; };
    gh = {n: m, dt: g.dt, car: g.car, mods: g.mods, paint: g.paint, time: g.time, driver: g.driver || '', has: RP_GH.filter(a => g[a[0]]).map(a => a[0])};
    for (const [k, sc] of RP_GH) if (g[k]) { const a = k === 'h' || k === 'l' ? un(g[k]) : g[k]; col(i => a[i], sc, m); }
  }
  const body = new Uint8Array(len); let o = 0; for (const p of parts) { body.set(p, o); o += p.length; }
  return {head: Object.assign({}, h, {n, end: +Q.end.toFixed(4), segs: Q.segs, ev: Q.ev, ends, ghost: gh, crc: crc32(body)}, Q.info), body};
}
// Back into numbers, checked: what can't be played says why, in words for the player
function rpUnpack(rec) {
  const h = rec && rec.head, b = rec && rec.body && new Uint8Array(rec.body), bad = t => { throw new Error(t); };
  if (!h || !b || !(h.v > 0)) bad('This replay is damaged and can\'t be played.');
  if (h.v > RP_V) bad('This replay was saved by a newer version of the game. Reload the page to get the latest one.');
  if (!CARS[h.car] || h.ais.some(a => !CARS[a.body])) bad('This replay has a car this version of the game no longer has.');
  if (!rpMapOk(h.map)) bad('This replay is on a track this version of the game no longer has.');
  if (!(h.n > 1) || h.n > RP_LONGEST / RP_DT + 60 || !(h.end > 0) || crc32(b) !== h.crc) bad('This replay is damaged and can\'t be played.');
  let c = 0, o = 0; const col = (scale, n = h.n) => { const e = h.ends[c++], a = rpUnpackCol(b, o, e, n, scale); o = e; return a; };
  const set = L => { const r = {}; for (const a of L) r[a[0]] = col(a[1]); return r; };
  const P = {h, me: set(RP_ME), ais: h.ais.map(() => set(RP_AI)), ntr: h.ntr.map(t => CARS[t.body] ? set(RP_TR) : (set(RP_TR), null))};
  if (h.ghost && CARS[h.ghost.car]) { const g = P.ghost = Object.assign({}, h.ghost); for (const [k, sc] of RP_GH) if (h.ghost.has.includes(k)) g[k] = col(sc, g.n); }
  return P;
}
const rpMapOk = m => typeof m === 'string' && (m === 'strip' || (b => LOOP_MAPS.includes(b) || Object.prototype.hasOwnProperty.call(MAP_NAMES, b))(m.replace(/R$/, '')) || LOOP_MAPS.includes(m));

// ---- Keeping them ----
// A store of its own in the browser's IndexedDB, like the photo gallery's: 'list' has the short facts for the list, 'data' the
// recording. Room is asked for first, and never the last of it, because browsers count this and the saves together
const RP = {db: null, list: null, ask: null, note: '', open: false};
function rpOpen() {
  if (RP.db) return RP.db;
  const p = new Promise((ok, no) => {
    const r = indexedDB.open('pickup-trial-replays', 1);   // (throws, or fails, where a page is allowed no storage)
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('list', {keyPath: 'id', autoIncrement: true}); d.createObjectStore('data'); };
    r.onsuccess = () => { const d = r.result; d.onversionchange = () => { d.close(); RP.db = null; }; d.onclose = () => { RP.db = null; }; ok(d); };
    r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked')); setTimeout(() => no(new Error('The browser\'s storage did not answer.')), 6000);
  });
  RP.db = p; p.catch(() => { if (RP.db === p) RP.db = null; });
  return p;
}
async function rpList() { const d = await rpOpen(); return (RP.list = (await galReq(d.transaction('list').objectStore('list').getAll())).reverse()); }
const rpFull = why => Object.assign(new Error('full'), {full: why});
async function rpKeep(rec) {
  const L = await rpList(), size = rec.body.length + JSON.stringify(rec.head).length;
  if (L.length >= RP_MAX || L.reduce((a, r) => a + r.size, 0) + size > RP_ROOM) throw rpFull('many');
  if (SAVE_FULL) throw rpFull('room');
  try { const e = await navigator.storage.estimate(); if (e.quota && e.usage + size > e.quota - GAL.spare) throw rpFull('room'); } catch (e) { if (e.full) throw e; }
  const d = await rpOpen(), h = rec.head, tx = d.transaction(['list', 'data'], 'readwrite'), done = galDone(tx); done.catch(() => {});   // (both or neither)
  const row = {v: h.v, t: h.date, title: h.title, place: h.place, carName: h.carName, car: h.car, map: h.map, time: h.end, size};
  try { row.id = await galReq(tx.objectStore('list').add(row)); tx.objectStore('data').put({head: h, body: rec.body.buffer}, row.id); await done; }
  catch (e) { try { tx.abort(); } catch (x) {} throw saveFull(e) ? rpFull('room') : e; }
  return row;
}
async function rpGet(id) { const d = await rpOpen(), r = await galReq(d.transaction('data').objectStore('data').get(id)); if (!r) throw new Error('That replay is missing.'); return r; }
async function rpDelete(id) { const d = await rpOpen(), tx = d.transaction(['list', 'data'], 'readwrite'); tx.objectStore('list').delete(id); tx.objectStore('data').delete(id); await galDone(tx); saveRetry(); }

// ---- On the results screen ----
const rpPlace = ev => ROUTE_OPEN ? mapLabel(ev).replace(/, \d+ laps?$/, '') : mapLabel(ev);
function rpButtons(Q) {
  const row = document.createElement('div'); row.className = 'rp-row'; row.id = 'rpRow';
  row.innerHTML = Q.over ? `<p class="st-dim">No replay of this one: it ran over ${RP_LONGEST / 60} minutes.</p>` : `<button type="button" class="cr-btn ghost" data-rp="save">Save replay</button><button type="button" class="cr-btn ghost" data-rp="watch">Watch replay</button><p id="rpMsg" role="status"></p>`;
  $('ovB').appendChild(row);
  Q.ghost = RX.ghost || null;
  Q.info = {title: $('ovT').textContent.slice(0, 90), place: rpPlace(RX.ev), carName: CAREER_CAR ? carTitle(CAREER_CAR) : carLabel(TT_USED.id), date: Date.now(), time: +RX.done.toFixed(3), noPos: !RX.ais.length || !!RX.db};
}
// The race on the results screen, packed the first time it is asked for
const rpPacked = Q => Q.rec || (Q.rec = rpPack(Q), Q.rows = null, Q.rec);
async function rpSaveNow(old) {
  const Q = RX && RX.rp, row = $('rpRow'); if (!Q || !row || Q.saved || Q.busy) return;
  const b = row.querySelector('[data-rp=save]'), msg = $('rpMsg'), say = (t, bad) => { msg.innerHTML = t; msg.className = bad ? 'rp-bad' : 'rp-ok'; };
  Q.busy = true; b.disabled = true; b.textContent = 'Saving...'; say('');
  try {
    if (old) await rpDelete(old);
    const r = await rpKeep(rpPacked(Q));
    Q.saved = r.id; b.textContent = 'Replay saved'; say('Find it in the Studio, on the title screen, under Race replays.');
  } catch (e) {
    b.disabled = false; b.textContent = 'Save replay';
    const last = RP.list && RP.list[RP.list.length - 1];
    if (e.full && last) say(`${e.full === 'many' ? `Not saved: you have ${RP.list.length} replays, all there is room for.` : 'Not saved: this browser is out of storage.'} Delete the oldest (${studioEsc(last.title)}, ${galWhen(last.t)}) and save this one? <button type="button" class="cr-btn ghost" data-rp="swap:${last.id}">Yes, replace it</button>`, true);
    else if (e.full) say('Not saved: this browser is out of storage. Your progress is not affected.', true);
    else { console.warn('Replay:', e); say('Not saved: this browser, or the page the game is on, does not let it keep replays. You can still watch this one now.', true); }
  }
  Q.busy = false;
}

// ---- The list, a page of the Studio ----
const rpMins = s => fmtClock(Math.round(s));
async function rpListOpen(note, bad, film) {
  RP.ask = null; RP.note = note ? {t: note, bad} : null; if (ST_PAGE !== 'films' || $('studio').hidden) stShow('films', stTop('Replays and films') + '<p class="st-dim">Opening...</p>');
  try { await rpList(); } catch (e) { RP.list = null; }
  if (!$('studio').hidden && !STUDIO && ST_PAGE === 'films') { rpListDraw(); if (film) $('swFilm').scrollIntoView(); }
}
function rpListDraw() {
  const L = RP.list, note = RP.note ? `<p class="${RP.note.bad ? 'rp-bad' : 'st-msg'}">${studioEsc(RP.note.t)}</p>` : '', V = studioVideoType(), at = $('studio').scrollTop;
  stShow('films', `${stTop('Replays and films')}${note}<div class="sw-films"><section><h3>Race replays</h3>${!L ? '<p>This browser (or the page the game is embedded in) does not let the game keep replays. You can still watch a race right after it, from its results.</p>'
    : !L.length ? '<p class="st-dim">None yet. Press Save replay on the results screen at the end of a race.</p>'
    : `<p class="st-dim">${L.length} of ${RP_MAX}, kept in this browser only.${V ? ` Save video plays the race through and records it as ${V.ext.toUpperCase()}: change cameras as it goes.` : ''}</p><div class="rp-list">${L.map(r => `<div class="rp-item"><span class="rp-pic">${CARS[r.car] ? stSide(r.car) : ''}</span><span class="rp-txt"><b>${studioEsc(r.title)}</b><small>${studioEsc(r.place)} · ${studioEsc(r.carName)}</small><small>${galWhen(r.t)} · ${rpMins(r.time)} long</small></span>
      <span class="rp-act">${RP.ask === r.id ? `<button type="button" class="gal-bad" data-rp="del:${r.id}">Yes, delete it</button><button type="button" data-rp="no">Keep it</button>` : `<button type="button" class="go" data-rp="play:${r.id}">Watch</button>${V ? `<button type="button" data-rp="rec:${r.id}">Save video</button>` : ''}<button type="button" data-rp="ask:${r.id}">Delete</button>`}</span></div>`).join('')}</div>`}</section>${stFilmHtml()}</div>`);
  $('studio').scrollTop = at;
}
async function rpClick(e) {
  const b = e.target.closest('[data-rp]'); if (!b || b.disabled) return;
  const [k, v] = b.dataset.rp.split(':');
  if (k === 'save') return rpSaveNow();
  if (k === 'swap') return rpSaveNow(+v);
  if (k === 'watch') { const Q = RX && RX.rp; if (!Q || Q.busy) return; try { rpWatch(rpUnpack(rpPacked(Q)), true); } catch (err) { console.warn('Replay:', err); $('rpMsg').textContent = err.message; $('rpMsg').className = 'rp-bad'; } return; }
  if (k === 'list') return rpListOpen();
  if (k === 'film') return rpListOpen(null, false, true);
  if (k === 'back') return studioOpen();
  if (k === 'ask') { RP.ask = +v; RP.note = null; return rpListDraw(); }
  if (k === 'no') { RP.ask = null; return rpListDraw(); }
  if (k === 'del') { try { await rpDelete(+v); return rpListOpen('Replay deleted.'); } catch (err) { return rpListOpen('That replay could not be deleted. Try again.', true); } }
  if (k === 'play' || k === 'rec') {
    b.disabled = true;
    let P; try { P = rpUnpack(await rpGet(+v)); }
    catch (err) { console.warn('Replay:', err); return rpListOpen(/replay/i.test(err.message) ? err.message : 'That replay could not be read.', true); }
    if ($('studio').hidden || STUDIO) return;
    const h = P.h; loadThen(loadDest(h.map, {sub: 'Replay', car: h.car, carName: h.carName, mods: h.mods, paint: h.paint}), () => { rpWatch(P, false); if (k === 'rec') { setMusic(null); studioRecStart(); rpBar(); } });
  }
}
$('ovB').addEventListener('click', rpClick); $('studio').addEventListener('click', rpClick);

// ---- Watching ----
const RP_EVT = -9;   // (what EVT says during a replay: not null, so the course is dressed for a race, and no event of the game's)
const RP_CAMS = [['mix', 'TV cameras'], ['chase', 'Chase'], ['track', 'Trackside'], ['cab', "Driver's seat"], ['bump', 'Bumper'], ['air', 'Aerial']];
const RP_SPEEDS = [0.25, 0.5, 1, 2, 4];
let RP_CAM = 'mix', RP_HUD = true;   // (kept from one replay to the next)
// here: from the results, with the car and the track still as they were in the race. Otherwise from the list: the car is built and the track laid out first
function rpWatch(P, here) {
  const h = P.h, keep = here ? {S, RX, EVT, CAREER_CAR, VIEW} : null;
  if (!here) {
    const m = Object.assign({}, h.mods); if (m.engine && m.engine !== h.car && !ENGINES[m.engine]) delete m.engine;
    const was = [TT_MAP, TT_RAIN, TT_SNOW, TT_TIME];
    TT_MAP = h.map; TT_RAIN = !!h.rain; TT_SNOW = !!h.snow; TT_TIME = h.tod;
    try { studioUseCar(h.car, m); } finally { [TT_MAP, TT_RAIN, TT_SNOW, TT_TIME] = was; }
    if (h.own && rosterOf(h.own)) { CAREER_CAR = h.own; applyCareerCar(CAREER_CAR); buildTach(); }
    if (h.paint) CFG.paint = h.paint;
  } else if (CAREER_CAR) CAREER_CAR = h.own;   // (a copy as it was at the start: the dents come back one by one, and the real car is not touched)
  // The stand-ins: a state of its own, and a race with nobody to pay
  S = Object.assign({}, S, h.start, {tod: h.tod, rain: h.rain, snow: h.snow, finished: false, started: true, dead: false, sb: null, tip: null, trailerKg: 0, debris: [], dents: [], dentRun: undefined, camG: undefined, camRoll: 0, overT: 0, cranking: 0, stallT: 0, roll: 0, crash: null, ntr: null});
  RX = Object.assign({ev: {map: h.map, laps: h.rx.laps, rain: h.rain, snow: h.snow, series: {name: 'Replay'}}, t: 0, armed: true, jump: 0, done: null, lap: -1, cpNext: 0, prog: 0, lat: 0, ghost: P.ghost || null, ais: h.ais.map(a => Object.assign({r: {name: ''}, u: 0, v: 0, hz: 0, gu: 0, fin: null, rp: {x: 0, y: 0, h: 0, dx: 1, dy: 0}}, a))}, h.rx);
  if (!RX.cps) RX.cps = null;
  EVT = RP_EVT; SEA.hold = h.sea || null; seaUpdate();   // (a story race: that day's season, 092)
  if (h.ntr.length) S.ntr = h.ntr.map((t, k) => P.ntr[k] && {body: t.body, paint: t.paint, x: 0, y: 0, h: 0, v: 9, vPrev: 9, blinkT: 0, d: 0, c: P.ntr[k]}).filter(Boolean);
  // (g: your line in a ghost's shape, for the Studio's cameras, which look ahead along it)
  STUDIO = {kind: 'replay', race: {P, here, keep, evAt: -1, i: -1, gear: 0, uiT: 4, len: Math.round(ROUTE_LEN) !== h.len}, g: {x: P.me.x, y: P.me.y, h: P.me.h, dt: h.dt, time: h.end, car: h.car, map: h.map, laps: h.rx.laps}, t: 0, end: h.end, prev: {x: P.me.x[0], y: P.me.y[0], h: P.me.h[0]},
    shot: null, shotT: 0, shotN: 0, spd: 1, moments: [], inMoment: -1, fade: 0, shots: 'mix'};
  camS = null; LOOK.yaw = LOOK.pitch = 0; PAUSED = false;
  $('overlay').hidden = true; bigMsg('');
  if (document.activeElement) document.activeElement.blur();
  document.body.classList.add('studio');
  rpSetCam(RP_CAM); rpClean(true); rpPose(0, 0, true); rpBar(); rpWake();
  if (STUDIO.race.len) STUDIO.race.note = 'This track has changed since: the cars may not quite follow it.';
}
function rpExit() {
  const R = STUDIO; if (!R || !R.race) return;
  const rec = R.rec && R.rec.state !== 'inactive' ? R.rec : null;
  STUDIO = null; PAUSED = false; SEA.hold = null; document.body.classList.remove('studio', 'rp-calm'); $('replayUi').hidden = true;
  rpClean(true); camS = null;
  const K = R.race.keep;
  if (K) { S = K.S; RX = K.RX; EVT = K.EVT; CAREER_CAR = K.CAREER_CAR; VIEW = K.VIEW; $('overlay').hidden = false; return; }   // (the results again, just as they were)
  EVT = null; RX = null; CAREER_CAR = null;
  if (rec) rec.stop();   // (it opens the wall with the finished video: studioRecStart)
  endDrive(); showTitle(); if (rec) studioOpen('Finishing the video...'); else rpListOpen();
}
function rpClean(marks) { DUST.length = 0; TYRE_SMOKE.length = 0; EXHAUST.length = 0; if (marks) skidClear(); else for (const w of SKID.wheels) w.id = -1; }
// Which two samples the moment t falls between: [the first, how far to the next]
function rpAt(h, t) {
  const n = h.n, last = (n - 2) * h.dt; if (t >= last) return [n - 2, clamp((t - last) / Math.max(1e-3, h.end - last), 0, 1)];
  const i = Math.max(0, Math.floor(t / h.dt)); return [i, clamp(t / h.dt - i, 0, 1)];
}
const rpRaceT = (h, t) => { let g = h.segs[0]; for (const s of h.segs) if (s[0] * h.dt <= t + 1e-6) g = s; return g[1] + t - g[0] * h.dt; };
// Everybody put where they were at time t; dt: how much of the race passed since the last frame; cut: it jumped there
function rpPose(t, dt, cut) {
  const R = STUDIO, Q = R.race, h = Q.P.h, m = Q.P.me, [i, k] = rpAt(h, t), L = c => c[i] + (c[i + 1] - c[i]) * k;
  const xy = (o, c) => { const j = rpJump(c.x[i + 1] - c.x[i], c.y[i + 1] - c.y[i]), e = j ? k < 0.5 ? i : i + 1 : -1; o.x = j ? c.x[e] : L(c.x); o.y = j ? c.y[e] : L(c.y); o.h = j ? c.h[e] : L(c.h); return j; };
  const o = {}, near = k < 0.5 ? i : i + 1;
  if (xy(o, m)) cut = cut || Q.i !== i;
  R.prev = o;
  const v0 = S.v;
  Object.assign(S, o);
  for (const c of RP_ME) if (!'xyh'.includes(c[0]) && !['tilt', 'tv', 'hz', 'gu', 'lap', 'cp', 'pos', 'flags'].includes(c[0])) S[c[0]] = c[3] ? m[c[0]][near] : L(m[c[0]]);
  const f = m.flags[near]; RP_FLAGS.forEach((q, b) => { S[q] = !!(f >> b & 1); });
  S.ax = dt > 0 && !cut ? S.ax + ((S.v - v0) / dt - S.ax) * Math.min(1, dt * 8) : 0; S.ay = S.v * S.r; S.swA = S.steer * STEER_RATIO; S.t += dt; S.lurchG = S.gear;
  if (R.spd < 1) S.rpm *= 0.45 + 0.55 * R.spd;   // (slowed down, the engine drops to a growl, as in the Studio's films)
  if (!cut && S.gear !== Q.gear && dt > 0) sfx('clunk'); Q.gear = S.gear;
  dirtReplay(h, i + k);   // (mud, dust and snow: 193)
  // Dents and knocks, up to this moment
  let at = -1; for (let e = 0; e < h.ev.length && h.ev[e][0] <= near; e++) at = e;
  if (at !== Q.evAt) {
    const on = {}; for (let e = 0; e <= at; e++) on[h.ev[e][1]] = h.ev[e][2];
    const own = on[-1] || [];
    if (CAREER_CAR) CAREER_CAR.dents = own; S.dents = own;
    dentRun(); RX.ais.forEach((a, n) => { a.dents = on[n] || null; a.dentRun = S.dentRun; });
    if (at > Q.evAt && !cut && dt > 0) sfx('clunk');
    Q.evAt = at;
  }
  RX.t = rpRaceT(h, t); RX.lap = m.lap[near]; RX.cpNext = m.cp[near]; Q.pos = m.pos[near];
  RX.ais.forEach((a, n) => { const c = Q.P.ais[n]; xy(a.rp, c); a.rp.dx = Math.cos(a.rp.h); a.rp.dy = Math.sin(a.rp.h); a.v = L(c.v); a.hz = L(c.hz); a.gu = L(c.gu); });
  if (S.ntr) for (const c of S.ntr) { const x = c.x, y = c.y, j = xy(c, c.c); c.vPrev = c.v; if (dt > 0 && !cut && !j) c.v = Math.min(60, Math.hypot(c.x - x, c.y - y) / dt); }
  // The body on its springs: in the air, and a three-wheeler's or a motorcycle's lean, from the recording
  const hz = L(m.hz); S.aloft = hz > 0.02; S.hz = Math.max(0, hz); S.zc = elev(S.x, S.y) + S.hz; S.airGu = L(m.gu); S.airRate = 0; S.vz = 0;
  if (cut) { S.sb = null; S.camG = undefined; for (let n = 0; n < 40; n++) rideStep(1 / 60); S.sb.zv = S.sb.pv = S.sb.rv = 0; }
  else for (let left = Math.min(dt, 0.25); left > 1e-5; left -= 1 / 60) rideStep(Math.min(left, 1 / 60));
  if (CFG.trikeTips && S.sb) { S.sb.tilt = L(m.tilt); S.sb.tv = L(m.tv); S.sb.dz = 0; S.roll = S.sb.tilt * 180 / Math.PI; }
  if (S.sb) S.sb.wh = S.wh;
  if (dt > 0 && !cut) { wheelStep(dt); skidStep(dt); }
  Q.i = i;
}
function rpSeek(t) { const R = STUDIO, back = t < R.t; R.t = clamp(t, 0, R.end); if (R.t >= R.end) PAUSED = true; rpClean(back); R.shot = null; R.shotT = 0; R.cam = null; camS = null; rpPose(R.t, 0, true); rpBar(); rpWake(); }
function rpPlay(on) { const R = STUDIO; if (on && R.t >= R.end - 1e-3) { rpSeek(0); } PAUSED = !on; rpRecHold(); rpBar(); rpWake(); }
// (a pause is left out of the video being recorded)
function rpRecHold() { const r = STUDIO && STUDIO.rec; if (r) try { if (PAUSED && r.state === 'recording') r.pause(); else if (!PAUSED && r.state === 'paused') r.resume(); } catch (e) {} }
function rpSpeed(d) { const R = STUDIO, i = RP_SPEEDS.indexOf(R.spd), n = d ? clamp(i + d, 0, RP_SPEEDS.length - 1) : (i + 1) % RP_SPEEDS.length; R.spd = RP_SPEEDS[n]; rpBar(); rpWake(); }
function rpSetCam(c) { const R = STUDIO; RP_CAM = RP_CAMS.some(q => q[0] === c) ? c : 'mix'; R.shots = RP_CAM === 'track' || RP_CAM === 'air' ? RP_CAM : 'mix'; R.shot = null; R.shotT = 0; R.cam = null; camS = null; LOOK.yaw = LOOK.pitch = 0; }
const rpNextCam = d => { const i = RP_CAMS.findIndex(q => q[0] === RP_CAM); rpSetCam(RP_CAMS[(i + (d || 1) + RP_CAMS.length) % RP_CAMS.length][0]); rpBar(); rpWake(); };
// From studioCam: the game's own cameras for these three (null: the Studio's director has it)
const rpView = () => ({chase: 'chase', cab: 'cockpit', bump: 'bumper'})[RP_CAM] || null;
const rpInCar = () => !!(STUDIO && STUDIO.race && RP_CAM === 'cab');
// One frame (from studioFrame)
function rpFrame(dt) {
  const R = STUDIO, Q = R.race, gt = PAUSED ? 0 : Math.min(dt * R.spd, R.end - R.t);
  if (gt > 0) { R.t += gt; rpPose(R.t, gt, false); if (R.t >= R.end - 1e-4) { R.t = R.end; PAUSED = true; rpBar(); rpWake(); if (R.rec) { rpExit(); return; } } }
  draw(PAUSED ? 0 : gt); if (PIXEL()) pixelPass(); rpHud();
  updateAudio(); rpBarStep(dt);
}
// Over the picture: where you were lying, the lap, the clock, the map, and the lights at the start
function rpHud() {
  const R = STUDIO, Q = R.race, h = Q.P.h, t = RX.t;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.save();
  if (RP_HUD) {
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.shadowColor = 'rgba(0,0,0,.75)'; ctx.shadowBlur = 5;
    const x = 18 + (touchOn() ? TC.sr || 0 : 0), k = clamp(VH / 620, 0.72, 1.15), line = (s, y, size, col, mono) => { ctx.font = `${mono ? 500 : 700} ${Math.round(size * k)}px ${mono ? '"IBM Plex Mono", monospace' : '"Barlow Condensed", Impact, sans-serif'}`; ctx.fillStyle = col; ctx.fillText(s, x, y * k); };
    line('REPLAY', 26, 15, '#d9a420', true);
    line(h.noPos ? fmtRun(clamp(t, 0, h.time)) : `${ordinal(Math.max(1, Q.pos))} of ${h.ais.length + 1}`, 60, 36, '#f4efe2');
    const lap = h.rx.kind !== 'strip' && h.rx.laps > 1 ? `Lap ${clamp(RX.lap + 1, 1, h.rx.laps)} of ${h.rx.laps}  ` : '', sp = Math.abs(S.v);
    line(`${lap}${h.noPos ? '' : fmtRun(Math.max(0, t)) + '  '}${UNITS === 'kmh' ? Math.round(sp * 3.6) + ' km/h' : Math.round(sp * 2.23694) + ' mph'}`, 84, 15, '#f4efe2', true);
    ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    drawRaceMap();
  }
  if (t < 1 && t > -3) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `700 ${Math.round(VH * 0.16)}px "Barlow Condensed", Impact, sans-serif`; ctx.fillStyle = t < 0 ? '#e2552f' : '#95c46e'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8;
    ctx.fillText(t < 0 ? String(Math.ceil(-t)) : 'GO!', VW / 2, VH * 0.3);
  }
  ctx.restore();
}
// ---- The bar along the bottom: it slides away while the race plays, and comes back for a moved mouse, a touch, a key or a controller
function rpBar() {
  const R = STUDIO, h = R.race.P.h; let el = $('replayUi');
  if (!el.dataset.made) {
    el.dataset.made = '1';
    el.innerHTML = `<div class="rp-top"><b id="rpName"></b><span id="rpNote"></span></div>
      <div class="rp-line"><span id="rpNow">0:00</span><input type="range" id="rpPos" min="0" max="1000" step="1" aria-label="Place in the race"><span id="rpLen"></span></div>
      <div class="rp-btns"><button type="button" data-rpb="start" aria-label="Back to the start">|◀</button><button type="button" data-rpb="back" aria-label="Back 5 seconds">−5 s</button><button type="button" data-rpb="play" data-pad-first></button><button type="button" data-rpb="fwd" aria-label="Forward 5 seconds">+5 s</button>
      <button type="button" data-rpb="spd"></button><button type="button" data-rpb="cam"></button><button type="button" data-rpb="hud"></button><button type="button" data-rpb="exit">Exit</button></div>`;
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-rpb]'); if (!b || !STUDIO || !STUDIO.race) return; const k = b.dataset.rpb;
      if (!PAD.clicking) b.blur();   // (or the space bar would press it again)
      if (k === 'start') rpSeek(0); else if (k === 'back') rpSeek(STUDIO.t - 5); else if (k === 'fwd') rpSeek(STUDIO.t + 5); else if (k === 'play') rpPlay(PAUSED);
      else if (k === 'spd') rpSpeed(0); else if (k === 'cam') rpNextCam(1); else if (k === 'hud') { RP_HUD = !RP_HUD; rpBar(); rpWake(); } else if (k === 'exit') rpExit();
    });
    $('rpPos').addEventListener('input', e => { if (STUDIO && STUDIO.race) rpSeek(+e.target.value / 1000 * STUDIO.end); });
  }
  const q = k => el.querySelector(`[data-rpb=${k}]`), set = (n, t) => { if (n.textContent !== t) n.textContent = t; };
  const word = (n, a, b) => { if (n.textContent !== a + b) n.innerHTML = `<span>${a}</span>${b}`; };   // (a small phone leaves the first word out)
  set($('rpName'), h.title); set($('rpNote'), R.rec ? 'Recording. Exit stops and keeps what you have' : R.race.note || `${h.place} · ${h.carName}`);
  set(q('play'), !PAUSED ? 'Pause' : R.t >= R.end - 1e-3 ? 'Play again' : 'Play'); word(q('spd'), 'Speed ', R.spd + 'x'); word(q('cam'), 'Camera: ', RP_CAMS.find(c => c[0] === RP_CAM)[1]); set(q('hud'), RP_HUD ? 'Hide info' : 'Show info');
  set($('rpLen'), rpMins(R.end));
}
function rpWake() { const R = STUDIO; if (!R || !R.race) return; R.race.uiT = PAUSED ? 1e9 : 3.5; const el = $('replayUi'); if (el.hidden) { el.hidden = false; } document.body.classList.remove('rp-calm'); }
function rpBarStep(dt) {
  const R = STUDIO; if (!R) return; const Q = R.race, el = $('replayUi');
  if (!PAUSED && (Q.uiT -= dt) < 0 && !el.hidden && !el.matches(':hover')) { if (el.contains(document.activeElement)) document.activeElement.blur(); el.hidden = true; document.body.classList.add('rp-calm'); }
  if (el.hidden) return;
  const s = rpMins(Math.floor(R.t)); if ($('rpNow').textContent !== s) $('rpNow').textContent = s;
  const p = String(Math.round(R.t / R.end * 1000)); if ($('rpPos').value !== p) $('rpPos').value = p;
}
addEventListener('pointermove', e => { if (STUDIO && STUDIO.race && e.pointerType === 'mouse' && (e.movementX || e.movementY)) rpWake(); });
cv.addEventListener('pointerdown', () => { if (!STUDIO || !STUDIO.race) return; if ($('replayUi').hidden) rpWake(); else if (!PAUSED) { STUDIO.race.uiT = 0; } });
// (this file comes before 409-studio.js, so these keys are looked at before the Studio's own, which would swallow them)
addEventListener('keydown', e => {
  if (!STUDIO || !STUDIO.race) return;
  const k = e.code, nav = k === 'Tab' || ((k === 'Enter' || k === 'NumpadEnter') && $('replayUi').contains(document.activeElement));
  e.stopImmediatePropagation(); if (nav) { rpWake(); return; }
  if (!/^F\d+$/.test(k) && !e.metaKey && !e.ctrlKey) e.preventDefault(); else return;
  if (k === 'Escape' || k === 'Backquote' || k === 'Backspace') return rpExit();
  if (k === 'ArrowLeft') return rpSeek(STUDIO.t - 5);
  if (k === 'ArrowRight') return rpSeek(STUDIO.t + 5);
  if (e.repeat) return;
  if (k === 'Space') rpPlay(PAUSED); else if (k === 'ArrowUp') rpSpeed(1); else if (k === 'ArrowDown') rpSpeed(-1); else if (k === 'Home') rpSeek(0);
  else if (k === bindOf('view')) rpNextCam(e.shiftKey ? -1 : 1); else if (k === bindOf('fs')) toggleFullscreen(); else rpWake();
}, true);
