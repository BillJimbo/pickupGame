/* ---------- online profiles ---------- */
// A player on the game's own page (GitHub Pages) can sign in with Google, and the saves then follow them from device to
// device (notes/online-profiles.md). The device always saves first, exactly as without a profile; copies go up in the
// background, gathered together, and also when the page is hidden. Nothing is asked of any server until somebody signs in.
//
// No library: signing in is a trip to Google's own page and back (a plain redirect, asking only for "openid", which is an
// account number: no email address, no name), and Firebase is spoken to with fetch: its sign-in service turns Google's
// answer into a session, and Firestore holds the saves.
//
//   players/{uid}               the head: {name, v, and for each part 'its SHA-256.how many pieces.when it was saved'}
//   players/{uid}/saves/{p-n}   the parts' text, in pieces of at most ON_PIECE characters
//
// A push writes the head and the changed pieces in one commit, on condition that the head is still the one last seen, so
// two devices can never overwrite each other unseen. What the two sides last agreed on is remembered here part by part
// (ON.me.base), which tells who has changed since: one side, and the other follows; both, and the player is asked.
// The three values below are public identifiers, made to stand in a page. The rules in tools/firestore.rules are what
// protects the saves.
const ONLINE_CFG = {key: 'AIzaSyD6-TbHlNcB_4GvQrjl-U9j14ji7eLvcF4', project: 'money-shift-bfead', client: '804483664198-1ve8ibq26iu2uvhl33j4tn6p1k8a1feh.apps.googleusercontent.com'};
const ONLINE_V = 1;        // raise this when a save changes so that an older game could not read it: older games then leave the profile alone
const ON_KEY = 'pt-online', ON_TIMES = 'pt-online-t';   // kept on this device only: not in SAVE_KEYS, so never in an exported save
const ON_PIECE = 300000, ON_PIECES = 8, ON_EVERY = 180e3;   // (a piece is at most 900 KB as bytes; Firestore's limit is 1 MiB)
const ON_PARTS = {story: 'pt-story3d', career: 'pt-career', lessons: 'pt-lessons', mods: 'pt-mods', favs: 'pt-ttfav', drift: 'pt-drift', world: 'pt-world', settings: 'pt-settings', book: 'pt-book'};
const ON_BOOK_WAIT = 3600e3;   // the online rules refused the Collection Book (not published yet): leave it on the device this long
const ON_ASK = ['story', 'career'];   // when both sides changed one of these, the player chooses; the small ones are joined (onMerge)
// The settings that follow the player. The rest suit the device: graphics, sound volumes, touch, the camera, pedals, gears
const ON_SETTINGS = ['units', 'line', 'police', 'wayLine', 'tips', 'onlineSig', 'radioDj', 'engineSound', 'binds'];
const ON_HERE = (() => {   // '' where profiles cannot work (a downloaded copy, a frame in another page), else the address Google returns to
  try {
    if (!ONLINE_CFG.key || window.top !== window || !/^https?:$/.test(location.protocol)) return '';
    if (location.href.startsWith(PLAY_URL)) return PLAY_URL;
    return location.hostname === 'localhost' ? location.origin + '/' : '';
  } catch (e) { return ''; }
})();
// me: what is kept in ON_KEY. {uid, name, rt (the session's refresh token), base: {part: hash}, pend: {part: hash} (sent, no
// answer yet), upd (the head's time when last seen), at (last in step), was (the account this device's saves belong to), epoch}
const ON = {me: {}, tok: null, state: '', note: '', view: '', dirty: false, busy: null, checking: false, nextT: 0, fails: 0, ask: null, texts: {}, hashes: {}, sentT: 0, hidT: 0, baks: null, bak: null, backTo: null};

const onLoadMe = () => { try { const o = JSON.parse(localStorage.getItem(ON_KEY)); if (o && typeof o === 'object') return o; } catch (e) {} return {}; };
function onKeepMe() { try { localStorage.setItem(ON_KEY, JSON.stringify(ON.me)); return true; } catch (e) { return false; } }
const onEsc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const onName = s => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
const onAtTitle = () => !$('title').hidden;
async function onHash(text) {
  const b = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return [...b].map(x => x.toString(16).padStart(2, '0')).join('');
}

// ---- The parts of a save
const onJson = t => { try { return JSON.parse(t); } catch (e) { return null; } };
// Only settings on the list, and only values the game offers
function onPickSettings(o) {
  const out = {};
  for (const k of ON_SETTINGS) {
    const v = o && o[k];
    if (k === 'binds') {
      if (!v || typeof v !== 'object') continue;
      const b = {}; for (const [a] of ACTIONS) if (typeof v[a] === 'string' && /^[A-Za-z0-9]{1,24}$/.test(v[a])) b[a] = v[a];
      out.binds = b;
    } else if (typeof v === 'boolean' ? k === 'tips' : SET_ROW[k].opts.some(q => q[0] === v)) out[k] = v;
  }
  return out;
}
function onPart(p) {
  const t = saveRead(ON_PARTS[p]);
  if (t === null) return '';
  if (p === 'settings') return JSON.stringify(onPickSettings(onJson(t)));
  if (p === 'book' && !bookAny(t)) return '';   // (an empty book is no book)
  if (p === 'story' && !ON.me.base?.story) { const D = onJson(t); if (!D || !D.introSeen) return ''; }   // (a story nobody has begun is no story)
  return t;
}
// Every part's text and hash now; a hash is worked out only for text that has changed
async function onSnap() {
  const text = {}, hash = {};
  for (const p in ON_PARTS) text[p] = onPart(p);
  for (const p in text) {
    if (ON.texts[p] !== text[p] || !(p in ON.hashes)) { ON.hashes[p] = text[p] ? await onHash(text[p]) : ''; ON.texts[p] = text[p]; }
    hash[p] = ON.hashes[p];
  }
  return {text, hash};
}
// Small things changed on both sides are joined: nothing passed, starred, visited or set up is lost, and this device has the last word
function onMerge(p, here, there) {
  const a = onJson(here), b = onJson(there);
  if (p === 'book') return bookJoin(here, there);
  if (p === 'lessons') return String(Math.max(+a || 0, +b || 0));
  if (p === 'favs') return Array.isArray(a) && Array.isArray(b) ? JSON.stringify([...new Set([...b, ...a])]) : here;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return here;
  if (p === 'drift') return JSON.stringify({lap: Math.max(+a.lap || 0, +b.lap || 0), one: Math.max(+a.one || 0, +b.one || 0)});
  if (p === 'world') return JSON.stringify({seen: {...b.seen, ...a.seen}, off: {...a.off}, tip: !!(a.tip || b.tip)});
  return JSON.stringify({...b, ...a});   // mods (car by car), settings
}
// What goes into this device's storage for a part's text
function onStored(p, text) {
  if (p !== 'settings') return text;
  return JSON.stringify({...SETTINGS, ...onPickSettings(onJson(text))});
}

// ---- Backups: whatever a sync replaces is first kept on this device, in IndexedDB (the last 10), listed in Settings, Save data
function onDb() {
  return new Promise((ok, no) => {
    const r = indexedDB.open('pickup-trial-backups', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('b', {keyPath: 'id', autoIncrement: true});
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked'));
  });
}
async function onDbDo(mode, fn) {
  const db = await onDb();
  try { return await new Promise((ok, no) => { const t = db.transaction('b', mode), r = fn(t.objectStore('b')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error || new Error('no room')); }); }
  finally { db.close(); }
}
const onBackups = () => onDbDo('readonly', s => s.getAll());
async function onBackup(why, keys) {
  if (!Object.keys(keys).length) return;
  await onDbDo('readwrite', s => s.add({at: Date.now(), why, keys}));
  const all = await onBackups();
  if (all.length > 10) await onDbDo('readwrite', s => { for (const b of all.slice(0, all.length - 10)) s.delete(b.id); });
}
const onKeysNow = parts => { const o = {}; for (const p of parts) { const v = saveRead(ON_PARTS[p]); if (v !== null) o[ON_PARTS[p]] = v; } return o; };
// Put saves in place of this device's and start again from them. Nothing this page still holds is written after that
function onReplace(drop, keys, note) {
  saveReplace(drop, keys);
  SAVE_STALE = true;
  ON.me.epoch = Date.now(); onKeepMe();
  try { sessionStorage.setItem('pt-online-note', note); } catch (e) {}
  location.reload();
}

// ---- Talking to the servers
class OnError extends Error { constructor(code, status) { super(code); this.code = code; this.status = status; } }
// (keepalive: a request made as the page is closed still goes; the browser allows 64 KB of them, and a big story is about 16)
async function onFetch(url, opt = {}) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
  let r, body;
  try { r = await fetch(url, {...opt, signal: c.signal, keepalive: document.hidden && (opt.body || '').length < 20000, credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin'}); body = await r.text(); }
  catch (e) { throw new OnError('offline', 0); }
  finally { clearTimeout(t); }
  let o = null; try { o = body ? JSON.parse(body) : {}; } catch (e) {}
  if (r.ok && o) return o;
  const er = o && (Array.isArray(o) ? o[0] : o).error;
  throw new OnError(String(er && (er.status && !/^(INVALID_ARGUMENT|UNKNOWN)$/.test(er.status) ? er.status : er.message) || 'HTTP ' + r.status).split(/[ :]/)[0] || 'error', r.status);
}
const onPost = (url, o) => onFetch(url, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(o)});
const onIdUrl = what => `https://identitytoolkit.googleapis.com/v1/accounts:${what}?key=${encodeURIComponent(ONLINE_CFG.key)}`;
// The pass for each request lasts an hour, and a new one is asked for with the refresh token
async function onToken() {
  if (ON.tok && ON.tok.uid === ON.me.uid && ON.tok.till > Date.now() + 120e3) return ON.tok.id;
  const uid = ON.me.uid;
  const o = await onFetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(ONLINE_CFG.key)}`, {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(ON.me.rt)}`});
  if (!o.id_token || o.user_id !== uid) throw new OnError('INVALID_REFRESH_TOKEN', 400);
  if (o.refresh_token && o.refresh_token !== ON.me.rt) { ON.me.rt = o.refresh_token; onKeepMe(); }
  ON.tok = {id: o.id_token, uid, till: Date.now() + (+o.expires_in || 3600) * 1000};
  return ON.tok.id;
}
const onRoot = () => `projects/${ONLINE_CFG.project}/databases/(default)/documents`;
const onDoc = (piece = '') => `${onRoot()}/players/${ON.me.uid}${piece ? '/saves/' + piece : ''}`;
async function onStore(what, o) {
  const id = await onToken();
  return onFetch(`https://firestore.googleapis.com/v1/${what}`, {method: o ? 'POST' : 'GET', headers: {Authorization: 'Bearer ' + id, ...(o ? {'Content-Type': 'application/json'} : {})}, body: o ? JSON.stringify(o) : undefined});
}
// The head as {name, v, upd, parts: {part: {h, n, t}}}, or null when there is none
async function onHead() {
  let d; try { d = await onStore(onDoc()); } catch (e) { if (e.status === 404) return null; throw e; }
  const f = d.fields || {}, H = {name: onName(f.name && f.name.stringValue), v: +(f.v && f.v.integerValue) || 0, upd: d.updateTime, parts: {}};
  for (const p in ON_PARTS) {
    const m = /^([0-9a-f]{64})\.([1-9])\.(\d{1,15})$/.exec(f[p] && f[p].stringValue || '');
    if (m && +m[2] <= ON_PIECES) H.parts[p] = {h: m[1], n: +m[2], t: +m[3]};
  }
  return H;
}
// The text of some parts, checked against the head's hashes and then as a save file is (saveCheck)
async function onDown(H, parts) {
  const names = [], out = {};
  for (const p of parts) if (H.parts[p]) for (let i = 0; i < H.parts[p].n; i++) names.push(onDoc(`${p}-${i}`));
  if (!names.length) return out;
  const got = {}, L = await onStore(onRoot() + ':batchGet', {documents: names});
  for (const r of Array.isArray(L) ? L : []) if (r.found) got[r.found.name] = r.found.fields && r.found.fields.d && r.found.fields.d.stringValue;
  for (const p of parts) if (H.parts[p]) {
    let t = ''; for (let i = 0; i < H.parts[p].n; i++) t += got[onDoc(`${p}-${i}`)] || '';
    if (await onHash(t) !== H.parts[p].h) throw new OnError('torn', 0);   // (another device wrote in between: try again)
    try {
      saveCheck({[ON_PARTS[p]]: t});
      const o = onJson(t);
      if (p !== 'lessons' && (!o || typeof o !== 'object') || (p === 'favs') !== Array.isArray(o)) throw 0;
    } catch (e) { throw new OnError('damaged', 0); }
    out[p] = t;
  }
  return out;
}
// Text in pieces, never cutting a character that takes two units in half
function onCut(t) {
  const L = [];
  for (let i = 0; i < t.length;) {
    let j = Math.min(t.length, i + ON_PIECE); const c = t.charCodeAt(j - 1);
    if (j < t.length && c >= 0xd800 && c < 0xdc00) j--;
    L.push(t.slice(i, j)); i = j;
  }
  return L;
}
// Send parts up (text '' takes the part away), if the head is still H. Rules published before the Collection Book (in
// tools/firestore.rules) refuse the whole commit for it, so the rest is then sent without it
async function onUp(H, send, hash) {
  try { return await onCommit(H, send, hash); }
  catch (e) {
    if (e.code !== 'PERMISSION_DENIED' || !('book' in send)) throw e;
    const rest = {...send}; delete rest.book;
    if (Object.keys(rest).length || !H) await onCommit(H, rest, hash);
    else { ON.me.upd = H.upd; delete ON.me.pend; }
    ON.me.noBook = Date.now(); onKeepMe();
  }
}
const onBookHeld = () => Date.now() - (ON.me.noBook || 0) < ON_BOOK_WAIT;
async function onCommit(H, send, hash) {
  const F = {name: {stringValue: ON.me.name || 'Driver'}, v: {integerValue: String(ONLINE_V)}}, writes = [], times = onTimes();
  for (const p in H ? H.parts : {}) if (!(p in send)) F[p] = {stringValue: `${H.parts[p].h}.${H.parts[p].n}.${H.parts[p].t}`};
  for (const p in send) {
    const L = onCut(send[p]), was = H && H.parts[p] ? H.parts[p].n : 0;
    if (L.length > ON_PIECES) throw new OnError('toobig', 0);
    if (L.length) F[p] = {stringValue: `${hash[p]}.${L.length}.${times[p] || Date.now()}`};
    L.forEach((d, i) => writes.push({update: {name: onDoc(`${p}-${i}`), fields: {d: {stringValue: d}}}}));
    for (let i = L.length; i < was; i++) writes.push({delete: onDoc(`${p}-${i}`)});
  }
  writes.unshift({update: {name: onDoc(), fields: F}, currentDocument: H ? {updateTime: H.upd} : {exists: false}});
  ON.me.pend = {}; for (const p in send) ON.me.pend[p] = hash[p]; onKeepMe();   // (if the answer is lost, the next look knows its own work)
  ON.sentT = Date.now();
  const r = await onStore(onRoot() + ':commit', {writes});
  const upd = r.writeResults && r.writeResults[0] && r.writeResults[0].updateTime || r.commitTime;
  const parts = {...(H ? H.parts : {})};
  for (const p in send) { if (send[p]) parts[p] = {h: hash[p], n: onCut(send[p]).length, t: times[p] || Date.now()}; else delete parts[p]; }
  ON.head = {name: ON.me.name, v: ONLINE_V, upd, parts};
  for (const p in send) ON.me.base[p] = hash[p];
  ON.me.upd = upd; delete ON.me.pend; onKeepMe();
}

// ---- Keeping in step
// One look at both sides. pick ('device' or 'cloud') is the player's answer to ON.ask. Only one tab at a time does this
function onSync(o = {}) {
  if (!ON_HERE || SAVE_STALE) return Promise.resolve();
  if (ON.busy) return ON.busy.then(() => o.pick || o.look ? onSync(o) : undefined);
  const run = () => onSyncDo(o).catch(onFail);
  const p = navigator.locks ? navigator.locks.request('pt-online', run) : run();
  return ON.busy = p.catch(() => {}).then(() => { ON.busy = null; ON.checking = false; onShow(); });
}
async function onSyncDo({pick, look, again} = {}) {
  ON.me = onLoadMe(); const M = ON.me;
  if (!M.uid) return;
  M.base = M.base || {};
  if (ON.ask && !pick && !look) return;   // waiting for an answer
  ON.state = 'busy'; onShow();
  ON.dirty = false;
  const S1 = await onSnap(), L = S1.hash, other = M.was && M.was !== M.uid;
  // The usual case: this page has the head as it was left, so just send what changed
  if (!look && !pick && !other && M.upd && ON.head && ON.head.upd === M.upd && M.name) {
    const send = {}; for (const p in L) if (L[p] !== (M.base[p] || '') && !(p === 'book' && onBookHeld())) send[p] = S1.text[p];
    if (!Object.keys(send).length) return onDone();
    try { await onUp(ON.head, send, L); return onDone(); }
    catch (e) { if (!/^(FAILED_PRECONDITION|ALREADY_EXISTS|NOT_FOUND|ABORTED)$/.test(e.code)) throw e; }   // (another device was here: look)
  }
  const H = ON.head = await onHead();
  if (!H && M.upd) { onForget('Your online profile was deleted. The save on this device is untouched.'); return; }
  if (H && H.v > ONLINE_V) { ON.state = 'old'; return; }
  if (H && !M.name) { M.name = H.name || 'Driver'; onKeepMe(); }
  if (!M.name) { ON.state = 'name'; ON.view = 'name'; onOpen(); return; }

  const C = {}; for (const p in ON_PARTS) C[p] = H && H.parts[p] ? H.parts[p].h : '';
  const up = [], down = [], both = [];
  for (const p in ON_PARTS) {
    if (p === 'book' && !C[p] && onBookHeld()) continue;
    let B = M.base[p]; if (M.pend && M.pend[p] !== undefined && M.pend[p] === C[p]) B = M.base[p] = C[p];
    if (L[p] === C[p]) M.base[p] = C[p];
    else if (other) both.push(p);
    // The Collection Book only grows: it is never taken away, and two different copies are always joined
    else if (p === 'book') (!C[p] || B !== undefined && C[p] === B ? up : !L[p] ? down : both).push(p);
    else if (B !== undefined && L[p] === B) down.push(p);
    else if (B !== undefined && C[p] === B) up.push(p);
    else if (B === undefined && !L[p]) down.push(p);
    else if (B === undefined && !C[p]) up.push(p);
    else both.push(p);
  }
  // Another account's saves on this device: all or nothing (settings are only settings, and stay)
  const asks = other ? both.some(p => p !== 'settings' && L[p]) : both.some(p => ON_ASK.includes(p));
  if ((down.length || both.length) && !onAtTitle()) {   // never in the middle of a drive
    ON.state = asks ? 'ask' : 'wait'; ON.me.name = M.name; onKeepMe(); return;
  }
  const texts = await onDown(H || {parts: {}}, [...down, ...both]).catch(e => { if (e.code === 'torn' && !again) return null; throw e; });
  if (!texts) return onSyncDo({look: true, again: true});
  if (asks && !(pick && ON.ask && ON.ask.upd === (H && H.upd) && ON.ask.sign === JSON.stringify(L))) {
    const parts = both.filter(p => other || ON_ASK.includes(p));
    ON.ask = {upd: H && H.upd, sign: JSON.stringify(L), other, parts, here: onAbout(p => S1.text[p], p => onTimes()[p]), there: onAbout(p => parts.includes(p) ? texts[p] || '' : C[p] === L[p] ? S1.text[p] : '', p => H && H.parts[p] && H.parts[p].t),
      show: ON_ASK.filter(p => parts.includes(p) && (L[p] || C[p]))};
    ON.state = 'ask'; ON.view = 'ask'; onOpen(); return;
  }
  // Decide each part's text, keep what is about to go, send, then put in place here
  const send = {}, put = {}, oldHere = [], oldThere = {};
  for (const p of up) send[p] = S1.text[p];
  for (const p of down) { put[p] = texts[p] || ''; if (L[p]) oldHere.push(p); }
  for (const p of both) {
    const joined = !other && !ON_ASK.includes(p), t = p === 'settings' && other ? S1.text[p] : joined ? (S1.text[p] && texts[p] ? onMerge(p, S1.text[p], texts[p]) : S1.text[p] || texts[p]) : pick === 'cloud' ? texts[p] || '' : S1.text[p];
    if (t !== S1.text[p]) { put[p] = t; if (L[p]) oldHere.push(p); }
    if (t !== (texts[p] || '')) { send[p] = t; if (texts[p]) oldThere[ON_PARTS[p]] = p === 'settings' ? onStored(p, texts[p]) : texts[p]; }
  }
  try { await onBackup('device', onKeysNow(oldHere)); await onBackup('online', oldThere); }
  catch (e) { throw new OnError('nobackup', 0); }
  const hash = {}; for (const p in send) hash[p] = send[p] ? await onHash(send[p]) : '';
  if (Object.keys(send).length || !H) await onUp(H, send, hash);
  else M.upd = H.upd;
  ON.ask = null;
  if (Object.keys(put).length) {
    // (saved here in the meantime, or a drive begun: leave it, and look again later)
    if (!onAtTitle() || Object.keys(put).some(p => onPart(p) !== S1.text[p])) { ON.dirty = true; ON.state = 'wait'; onKeepMe(); return; }
    const keys = {}; for (const p in put) if (put[p]) keys[ON_PARTS[p]] = onStored(p, put[p]);
    for (const p in put) M.base[p] = put[p] ? await onHash(put[p]) : '';
    M.was = M.uid; M.at = Date.now();
    onReplace(Object.keys(put).filter(p => p !== 'settings' || put[p]).map(p => ON_PARTS[p]), keys, put.story !== undefined || put.career !== undefined ? 'Your online save is loaded.' : '');
    return;
  }
  M.was = M.uid;
  onDone();
}
function onDone() {
  ON.me.at = Date.now(); ON.me.was = ON.me.uid; delete ON.me.pend; onKeepMe();
  ON.state = 'ok'; ON.note = ''; ON.fails = 0; ON.nextT = 0;
}
const ON_SAY = {toobig: 'This save is too big to keep online. It is safe on this device, and Export save still works.', damaged: 'The online copy could not be read, so nothing here was changed.', torn: 'Another device is saving right now. Trying again soon.',
  nobackup: 'This browser would not store a backup, so nothing was replaced.', RESOURCE_EXHAUSTED: 'The free online storage is used up for today. Your progress is safe on this device and goes up later.', PERMISSION_DENIED: 'The online database refused this. Your progress is safe on this device.'};
function onFail(e) {
  ON.dirty = true;
  if (/^(TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN|INVALID_GRANT|UNAUTHENTICATED)/.test(e.code || '')) {
    if (e.code === 'UNAUTHENTICATED' && ON.tok) ON.tok = null;   // (a pass that ran out early: ask for a new one next time)
    else { onForget('Please sign in again. Your progress is safe on this device.', true); return; }
  }
  ON.fails++; ON.nextT = Date.now() + (e.code === 'RESOURCE_EXHAUSTED' ? 3600e3 : Math.min(600e3, 30e3 * 2 ** Math.min(ON.fails, 5)));
  ON.state = e.code === 'offline' ? 'offline' : 'bad';
  ON.note = e.code === 'offline' ? '' : ON_SAY[e.code] || 'Saving online did not work just now. Your progress is safe on this device.';
}
// Signed out here. What was agreed on stays (was, base), so signing in again carries on from there
function onForget(note, keep) {
  const {was, base, epoch, name, upd} = ON.me;
  ON.me = keep ? {was, base, epoch, name, upd} : {epoch};
  ON.tok = ON.head = ON.ask = null; ON.state = ''; ON.note = note || ''; ON.checking = false; onKeepMe();
  if (!$('online').hidden) { ON.view = ''; onRender(); }
}

// When each part was last saved here, for the player to compare. Written at most twice a minute
let ON_T = null;
const onTimes = () => ON_T || (ON_T = onJson((() => { try { return localStorage.getItem(ON_TIMES); } catch (e) { return null; } })()) || {});
let ON_TW = 0;
function onSaved(key) {
  const p = Object.keys(ON_PARTS).find(p => ON_PARTS[p] === key); if (!p) return;
  const now = Date.now(); onTimes()[p] = now; ON.dirty = true;
  if (now - ON_TW > 30e3) { ON_TW = now; try { localStorage.setItem(ON_TIMES, JSON.stringify(ON_T)); } catch (e) {} }
}
// A save in a few words, from text nobody has vouched for: numbers are made numbers and names come from our own tables
function onAbout(text, time) {
  const out = {};
  for (const p of ON_ASK) {
    const D = onJson(text(p) || ''); if (!D || typeof D !== 'object') { out[p] = null; continue; }
    const cars = Array.isArray(D.cars) ? D.cars.filter(c => c && typeof c === 'object') : [], c = cars.find(c => c.uid === D.current) || cars[0];
    let r = null; try { r = c && rosterOf(c); } catch (e) {}
    out[p] = {day: Math.round(+D.day) || 1, money: Math.round(+D.money) || 0, n: cars.length, car: r ? `${+c.year || r.year} ${r.name}` : '', t: +time(p) || 0};
  }
  return out;
}

// ---- Signing in: off to Google and back
const onRandom = () => [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join('');
async function onSignIn(finish) {
  const state = onRandom(), nonce = onRandom();
  try { sessionStorage.setItem('pt-online-go', JSON.stringify({state, nonce, finish: finish || ''})); }
  catch (e) { ON.note = 'This browser blocks storage here, so signing in cannot work.'; onRender(); return; }
  const q = {client_id: ONLINE_CFG.client, redirect_uri: ON_HERE, response_type: 'id_token', scope: 'openid', state, nonce: await onHash(nonce), prompt: 'select_account'};
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams(q));
}
// Google's answer comes in the address after the #. It is read once and taken out of the address before anything else runs
const ON_BACK = (() => {
  if (!ON_HERE || !/(^#|&)(id_token|error)=/.test(location.hash) || !/(^#|&)state=/.test(location.hash)) return null;
  const q = new URLSearchParams(location.hash.slice(1));
  history.replaceState(null, '', location.pathname + location.search);
  let go = null; try { go = JSON.parse(sessionStorage.getItem('pt-online-go')); sessionStorage.removeItem('pt-online-go'); } catch (e) {}
  return {token: q.get('id_token'), error: q.get('error'), state: q.get('state'), go};
})();
async function onArrive(B) {
  ON.view = ''; ON.state = 'busy'; onOpen();
  try {
    if (B.error === 'access_denied') { ON.state = ''; ON.note = 'You were not signed in.'; return; }
    if (B.error || !B.token || !B.go || B.go.state !== B.state) throw new OnError('signin', 0);
    const claims = JSON.parse(atob(B.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (claims.nonce !== await onHash(B.go.nonce) || claims.aud !== ONLINE_CFG.client) throw new OnError('signin', 0);
    // (the answer may hold more about the account; only its number and the session are kept)
    const r = await onPost(onIdUrl('signInWithIdp'), {postBody: new URLSearchParams({id_token: B.token, providerId: 'google.com', nonce: B.go.nonce}).toString(), requestUri: ON_HERE, returnSecureToken: true, returnIdpCredential: false});
    if (!r.localId || !r.refreshToken || !r.idToken || !/^[\w-]{6,128}$/.test(r.localId)) throw new OnError('signin', 0);
    if (B.go.finish) {   // (only here to finish deleting the account)
      if (B.go.finish !== r.localId) { ON.state = ''; ON.view = 'finish'; ON.note = 'That was a different Google account.'; return; }
      await onPost(onIdUrl('delete'), {idToken: r.idToken});
      ON.me = {epoch: ON.me.epoch}; onKeepMe(); ON.state = ''; ON.view = ''; ON.note = 'Your online profile is deleted. The save on this device is untouched.'; return;
    }
    const same = ON.me.was === r.localId;
    ON.me = {uid: r.localId, rt: r.refreshToken, was: ON.me.was, base: same && ON.me.base || {}, name: same && ON.me.name || '', epoch: ON.me.epoch};   // (no upd: a profile that is not there yet is a new one)
    ON.tok = {id: r.idToken, uid: r.localId, till: Date.now() + (+r.expiresIn || 3600) * 1000};
    if (!onKeepMe()) { ON.me = {}; throw new OnError('store', 0); }
    ON.note = ''; await onSync({look: true});
  } catch (e) {
    ON.state = '';
    ON.note = e.code === 'offline' ? 'No connection just now, so you are not signed in. Try again.' : e.code === 'store' ? 'This browser has no room to remember the sign-in.' : `Signing in did not work${e.code && e.code !== 'signin' ? ' (' + e.code + ')' : ''}. Try again.`;
  } finally { onRender(); onShow(); }
}
async function onSignOut() {
  if (!ON.ask) await onSync();   // (one last push)
  const left = ON.state !== 'ok';
  onForget(left ? 'Signed out. The latest changes are only on this device until you sign in again.' : 'Signed out. Your save is still on this device.', true);
  onShow();
}
// Delete the profile: its documents, then the account. Google may want to see you again before the account itself goes
async function onDelete() {
  ON.view = ''; ON.state = 'busy'; onRender();
  try {
    if (ON.busy) await ON.busy;
    const uid = ON.me.uid, names = [onDoc()];
    let page = '';
    do { const r = await onStore(`${onDoc()}/saves?pageSize=100&mask.fieldPaths=x${page && '&pageToken=' + encodeURIComponent(page)}`); for (const d of r.documents || []) names.push(d.name); page = r.nextPageToken; } while (page);
    await onStore(onRoot() + ':commit', {writes: names.map(n => ({delete: n}))});
    const id = ON.tok.id;
    ON.tok = ON.head = ON.ask = null; ON.me = {epoch: ON.me.epoch, gone: uid}; onKeepMe(); ON.state = '';
    try { await onPost(onIdUrl('delete'), {idToken: id}); } catch (e) { if (e.code !== 'USER_NOT_FOUND') { ON.view = 'finish'; return; } }
    ON.me = {epoch: ON.me.epoch}; onKeepMe();
    ON.note = 'Your online profile is deleted. The save on this device is untouched.';
  } catch (e) { ON.state = 'bad'; ON.note = 'Deleting did not work' + (e.code === 'offline' ? ': no connection' : '') + '. Nothing was changed; try again.'; }
  finally { onRender(); onShow(); }
}

// ---- What the player sees: a button on the home menu, a panel (#online), and rows in Settings, Save data
function onAgo(t) {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? 'just now' : m === 1 ? '1 minute ago' : m < 60 ? m + ' minutes ago' : m < 90 ? '1 hour ago' : m < 1440 ? Math.round(m / 60) + ' hours ago' : 'on ' + new Date(t).toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
}
const onWhen = t => t ? new Date(t).toLocaleString('en-US', {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'}) : 'date not known';
function onStatus() {
  const last = ON.me.at ? 'Saved online ' + onAgo(ON.me.at) : 'Not saved online yet';
  return !ON.me.uid ? 'Not signed in' : ON.state === 'busy' ? 'Saving online…' : ON.state === 'offline' ? `No connection. ${last}; the rest goes up when you are back online.` : ON.state === 'ask' ? 'Both this device and your online profile have changed. Choose which save to keep.'
    : ON.state === 'wait' ? 'A newer save is online. It loads when you are on the home menu.' : ON.state === 'old' ? 'This profile was saved by a newer version of the game. Reload the page to get it.' : ON.state === 'name' ? 'Pick a name to finish.' : ON.state === 'bad' ? ON.note : last;
}
let ON_SHOWN = '';
function onShow() {
  if (!ON_HERE) return;
  const b = $('onBtn'), s = ON.me.uid ? ON.state : '', t = !ON.me.uid ? 'Sign in' : ON.checking ? 'Checking your save…' : s === 'ask' ? 'Choose a save' : ON.me.name || 'Profile';
  const sign = t + s + onStatus() + ON.checking; if (sign === ON_SHOWN) return; ON_SHOWN = sign;
  b.hidden = false; b.textContent = t; b.className = 'on-b' + (ON.me.uid ? /^(offline|ask|wait|old|bad|name)$/.test(s) ? ' warn' : ' ok' : ''); b.title = onStatus();
  if (!$('online').hidden && ON.view === '') onRender();
  if (!$('settings').hidden && SET_TAB === 'data') { const e = document.querySelector('#setRows .on-stat'); if (e) e.textContent = onStatus(); }
}
const onAct = (act, label, cls = '') => `<button type="button" class="set-btn${cls}" data-on="${act}">${label}</button>`;
const ON_STORED = 'Stored online: an account number from Google, the name you pick here, and your saves. Not your email address or your Google name.';
function onSide(title, A) {
  const rows = ON.ask.show.map(p => { const a = A[p]; return `<div><small>${p === 'story' ? 'Story' : 'Career'}</small>` + (a ? `<b>${p === 'story' ? s3Date(a.day) : 'Day ' + a.day} · ${fmt$(a.money)}</b><span>${a.n} ${a.n === 1 ? 'vehicle' : 'vehicles'}${a.car ? ', driving the ' + onEsc(a.car) : ''}</span><span>Saved: ${onWhen(a.t)}</span>` : '<b>Nothing saved</b>') + '</div>'; }).join('');
  return `<section class="on-side"><h2>${title}</h2>${rows || '<div><b>No story or career</b></div>'}`;
}
function onRender() {
  const el = $('online'); if (el.hidden) return;
  const was = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.on, typed = $('onName') && $('onName').value;
  let h = 'Online profile', b = '';
  const note = ON.note && ON.state !== 'bad' ? `<p class="on-note" role="status">${onEsc(ON.note)}</p>` : '', V = ON.view;
  if (V === 'ask' && ON.ask) {
    h = 'Which save do you want?';
    b = `<p>${ON.ask.other ? 'The save on this device belongs to a different profile. Nothing is mixed: pick the one this profile goes on with.' : 'This device and your online profile have both changed since they last matched.'} The other one is kept as a backup on this device (Settings, Save data).</p>
      <div class="on-two">${onSide('On this device', ON.ask.here)}${onAct('device', 'Keep this one')}</section>${onSide('Online', ON.ask.there)}${onAct('cloud', ON.ask.other && !ON.ask.upd ? 'Start fresh' : 'Keep this one')}</section></div>
      <div class="on-acts">${onAct('close', 'Decide later')}</div>`;
  } else if (V === 'name') {
    h = ON.state === 'name' ? 'Pick a name' : 'Change your name';
    b = `<p>This is what the game calls you. It does not need to be your real name.</p><input type="text" id="onName" maxlength="20" autocomplete="off" aria-label="Your name in the game" value="${onEsc(typed ?? ON.me.name ?? '')}" placeholder="Driver">
      <div class="on-acts">${onAct('name', 'Save name')}${ON.state === 'name' ? onAct('out', 'Sign out') : onAct('main', 'Cancel')}</div>`;
  } else if (V === 'delete') {
    h = 'Delete your online profile?';
    b = `<p>Your name and every save stored online are deleted for good, for all your devices. The save on this device stays.</p><div class="on-acts">${onAct('main', 'Cancel')}${onAct('delete', 'Yes, delete it', ' danger')}</div>`;
  } else if (V === 'finish') {
    h = 'One more step';
    b = `${note}<p>Your name and saves are deleted from the database. To remove the account number too, Google has to see that it is you.</p><div class="on-acts">${onAct('finish', 'Continue with Google')}${onAct('close', 'Not now')}</div>`;
  } else if (ON.me.uid) {
    h = ON.me.name || 'Online profile';
    const choose = ON.state === 'ask' || ON.state === 'wait';
    b = `${note}<p role="status" class="on-stat">${onEsc(onStatus())}</p><div class="on-acts">${choose ? onAct('choose', ON.state === 'ask' ? 'Choose a save' : 'Load it now') : onAct('now', ON.state === 'old' ? 'Reload' : 'Save online now')}${onAct('rename', 'Change name')}${onAct('out', 'Sign out')}</div>
      <p class="set-note">${ON_STORED} Graphics, sound, touch and pedal settings stay on each device, and so do photos and replays.</p><div class="on-acts">${onAct('askdelete', 'Delete my online profile…')}${onAct('close', 'Close')}</div>`;
  } else {
    const busy = ON.state === 'busy';
    b = `${note}<p>${busy ? 'Signing in…' : 'Sign in and your progress follows you to every device you play on. The game plays the same without it.'}</p>
      ${onAtTitle() ? '' : '<p class="on-note">Go to the home menu to sign in, so your drive is not cut off.</p>'}
      <div class="on-acts">${onAct('in', 'Sign in with Google').replace('<button', '<button' + (busy || !onAtTitle() ? ' disabled' : ''))}${onAct('close', 'Close')}</div><p class="set-note">${ON_STORED}</p>`;
  }
  $('onH').textContent = h; $('onBody').innerHTML = b;
  const f = was && $('onBody').querySelector(`[data-on="${was}"]:not(:disabled)`) || $('onName') || $('onBody').querySelector('button:not(:disabled)');
  if (f) f.focus({preventScroll: true});
}
function onOpen() { const el = $('online'); if (el.hidden) { ON.backTo = document.activeElement; el.hidden = false; } onRender(); }
function onClose() {
  $('online').hidden = true; if (ON.view !== 'finish') ON.view = ''; ON.note = ON.state === 'bad' ? ON.note : '';
  if (!$('settings').hidden) renderSettings();
  const b = ON.backTo && ON.backTo.isConnected ? ON.backTo : $('settings').hidden && onAtTitle() ? $('onBtn') : null; if (b) b.focus({preventScroll: true});
}
function onDo(act) {
  if (act === 'close') onClose();
  else if (act === 'in') onSignIn();
  else if (act === 'finish') onSignIn(ON.me.gone);
  else if (act === 'device' || act === 'cloud') { ON.view = ''; const p = onSync({pick: act}); onRender(); p.then(onRender); }
  else if (act === 'choose') { if (ON.ask) { ON.view = 'ask'; onRender(); } else if (onAtTitle()) onSync({look: true}).then(onRender); else { ON.note = 'Go to the home menu first, so your drive is not cut off.'; onRender(); } }
  else if (act === 'now') { if (ON.state === 'old') location.reload(); else { onSync({look: true}); onRender(); } }
  else if (act === 'out') onSignOut();
  else if (act === 'rename') { ON.view = 'name'; onRender(); }
  else if (act === 'askdelete') { ON.view = 'delete'; onRender(); }
  else if (act === 'main') { ON.view = ''; onRender(); }
  else if (act === 'delete') onDelete();
  else if (act === 'name') {
    const n = onName($('onName').value) || 'Driver', first = ON.state === 'name';
    ON.view = ''; ON.me.name = n; onKeepMe();
    (first ? onSync({look: true}) : onRename()).then(onRender); onRender();
  }
}
// A new name goes into the head alone
async function onRename() {
  if (ON.busy) await ON.busy;
  try { ON.state = 'busy'; const H = await onHead(); if (H && H.v <= ONLINE_V) { const was = ON.me.upd; await onUp(H, {}, {}); if (was !== H.upd) ON.head = null; } ON.state = 'ok'; if (!ON.head) await onSync({look: true}); }   // (another device had been here too: look at what it did)
  catch (e) { onFail(e); }
  onShow();
}
$('online').addEventListener('click', e => { const b = e.target.closest('[data-on]'); if (b) onDo(b.dataset.on); });
$('onBtn').addEventListener('click', () => { ON.view = ON.ask ? 'ask' : ON.me.gone ? 'finish' : ON.state === 'name' ? 'name' : ''; onOpen(); });
// While the panel is up it has the keys: Esc closes it, Enter in the name box saves it, and nothing reaches the game
addEventListener('keydown', e => {
  if ($('online').hidden) return;
  e.stopImmediatePropagation();
  if (e.code === 'Escape' || e.code === 'Backquote' && e.target.id !== 'onName') { e.preventDefault(); if (ON.view === 'delete' || ON.view === 'name' && ON.state !== 'name') onDo('main'); else onClose(); }
  else if (e.code === 'Enter' && e.target.id === 'onName') { e.preventDefault(); onDo('name'); }
  else if (/^Arrow/.test(e.code) && e.target.id !== 'onName') {
    e.preventDefault(); const L = padItems($('online')), at = document.activeElement, d = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.code];
    const to = L.includes(at) ? padNext(at, L, d[0], d[1]) : L[0]; if (to) to.focus({focusVisible: true});
  } else if (e.code === 'Tab') {
    const L = padItems($('online')), i = L.indexOf(document.activeElement); if (L.length) { e.preventDefault(); L[(i + (e.shiftKey ? -1 : 1) + L.length) % L.length].focus(); }
  }
}, true);

// Settings, Save data: the profile's row, and the backups
function onlineRows() {
  if (!ON_HERE) {
    let page = false; try { page = !!ONLINE_CFG.key && /^https?:$/.test(location.protocol); } catch (e) {}
    return page ? setGroup('Online profile', setRow('Play on every device', `Signing in works on the game's own page: ${PLAY_URL.replace('https://', '')}`, `<a class="set-btn" href="${PLAY_URL}" target="_blank" rel="noopener">Open it</a>`)) : '';
  }
  if (!ON.baks) onBackups().then(L => { ON.baks = L; if (L.length && !$('settings').hidden && SET_TAB === 'data') renderSettings(); }, () => { ON.baks = []; });
  const L = (ON.baks || []).slice().reverse().map(b => {
    const st = onAbout(p => (b.keys || {})[ON_PARTS[p]], () => 0), a = st.story || st.career, what = (b.why === 'online' ? 'From online' : b.why === 'restore' ? 'Before a backup was loaded' : 'From this device') + (a ? `: ${a === st.story ? s3Date(a.day) : 'day ' + a.day}, ${fmt$(a.money)}, ${a.n} ${a.n === 1 ? 'vehicle' : 'vehicles'}` : ': setups, favorites or settings');
    return ON.bak === b.id ? setRow('Load this backup?', 'It replaces the save here, which becomes a backup itself, and the game restarts.', setButton('data-onbak="no"', 'Cancel') + setButton(`data-onbak="yes-${b.id}"`, 'Yes, load it', ' danger'), ' ask')
      : setRow('Backup of ' + onWhen(b.at), what, setButton(`data-onbak="${b.id}"`, 'Load…'));
  }).join('');
  return setGroup('Online profile', setRow(ON.me.uid ? onEsc(ON.me.name || 'Signed in') : 'Play on every device', `<span class="on-stat">${onEsc(onStatus())}</span>`, setButton('data-onbak="open"', ON.me.uid ? 'Profile…' : 'Sign in…')) + L);
}
$('settings').addEventListener('click', async e => {
  const b = e.target.closest('[data-onbak]'); if (!b) return;
  const v = b.dataset.onbak;
  if (v === 'open') { $('onBtn').click(); return; }
  if (v.startsWith('yes-')) {
    const B = ON.baks.find(x => x.id === +v.slice(4));
    try {
      const keys = saveCheck(B.keys), parts = Object.keys(ON_PARTS).filter(p => ON_PARTS[p] in keys);
      if (SM3.on || CAREER) { showTitle(); CAREER = null; }   // (a story under way is saved first, then backed up)
      await onBackup('restore', onKeysNow(parts));
      ON.me = onLoadMe(); onReplace(Object.keys(keys), keys, 'The backup is loaded.'); return;
    } catch (err) { b.textContent = 'Did not work'; return; }
  }
  ON.bak = v === 'no' ? null : +v; renderSettings();
});

// ---- When
if (ON_HERE) {
  ON.me = onLoadMe(); SAVE_SEEN = onSaved;
  try { ON.note = sessionStorage.getItem('pt-online-note') || ''; sessionStorage.removeItem('pt-online-note'); } catch (e) {}
  if (ON_BACK) setTimeout(() => onArrive(ON_BACK), 0);
  else if (ON.me.uid) { ON.checking = true; setTimeout(() => { onShow(); if (ON.note) onOpen(); onSync({look: true}); }, 0); }
  else setTimeout(onShow, 0);
  // A mode picked on the home menu while the first look is still going waits for it, up to 4 seconds, so nobody plays on from an old save
  $('title').addEventListener('click', e => {
    const b = e.target.closest('.hm-t'); if (!b || !ON.checking || !ON.busy) return;
    e.stopPropagation(); e.preventDefault();
    if (ON.wait) return;
    ON.wait = true; onShow();
    Promise.race([ON.busy, new Promise(r => setTimeout(r, 4000))]).then(() => { ON.wait = ON.checking = false; if (!SAVE_STALE && $('online').hidden && onAtTitle()) b.click(); });
  }, true);
  setInterval(() => {
    if (!ON.me.uid || ON.busy) return;
    onShow();
    const now = Date.now(); if (document.hidden || now < ON.nextT || ON.state === 'name' || ON.state === 'old') return;
    if (ON.state === 'wait' || ON.state === 'ask' && !ON.ask) { if (onAtTitle()) onSync({look: true}); }
    else if (ON.fails || ON.dirty && now - ON.sentT > ON_EVERY) onSync();
  }, 15000);
  addEventListener('online', () => { if (ON.me.uid) { ON.nextT = 0; onSync({look: true}); } });
  document.addEventListener('visibilitychange', () => {
    if (!ON.me.uid || ON.state === 'name' || ON.state === 'old') return;
    if (document.hidden) { ON.hidT = Date.now(); if (ON.dirty && !ON.ask) onSync(); }
    else if (Date.now() - ON.hidT > 60e3 && Date.now() > ON.nextT) onSync({look: true});   // (perhaps played on another device since)
  });
  // Another tab: put a different save in place (then this page's copy is out of date and must not be written), or signed in or out
  addEventListener('storage', e => {
    if (e.key !== ON_KEY || SAVE_STALE) return;
    const o = onJson(e.newValue) || {};
    if (o.epoch && o.epoch !== ON.me.epoch) {
      SAVE_STALE = true;
      $('online').hidden = false; $('onH').textContent = 'Your save changed in another tab';
      $('onBody').innerHTML = '<p>Another tab loaded a different save. Reload this one to go on with it.</p><div class="on-acts"><button type="button" class="set-btn" id="onReload">Reload</button></div>';
      $('onReload').addEventListener('click', () => location.reload()); $('onReload').focus();
    } else if (!ON.busy) { if (o.upd !== ON.me.upd) ON.head = null; ON.me = o; if (!o.uid) { ON.tok = null; ON.state = ''; } onShow(); }
  });
}
