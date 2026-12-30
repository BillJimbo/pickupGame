/* ---------- the save guard ---------- */
// Everything the game saves (career, story, settings, mods...) goes through saveWrite. When the browser is out of
// room its storage refuses the write; the old copy stays on disk, and the new one must not be lost either. So it is
// kept here (SAVE_WAIT) and everything that reads a save asks saveRead, which looks here first: the game goes on as if it had
// been written. Room is asked for (the photo gallery gives back a block it holds for exactly this, galleryGiveRoom in
// 409-studio-extras.js; it never throws a photo away by itself), the write is tried again every few seconds and after every
// photo deleted, and a strip along the top says what is wrong with a button to take the save out as a file.
const SAVE_WAIT = {};
const saveFull = e => !!e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014);
// SAVE_STALE: another save has just been put in place (an online one, 299), so what this page still holds in memory must not be
// written over it. SAVE_SEEN(key): told after every save, for the online profile.
let SAVE_STALE = false, SAVE_SEEN = null;
let SAVE_FULL = false, SAVE_TIMER = null;   // SAVE_FULL: storage is out of room (and not just switched off, as in some embedded pages)
function saveWrite(key, text) {
  if (SAVE_STALE) return false;
  if (SAVE_SEEN) SAVE_SEEN(key);
  try { localStorage.setItem(key, text); delete SAVE_WAIT[key]; if (SAVE_FULL && !Object.keys(SAVE_WAIT).length) saveSettled(); return true; }
  catch (e) {
    SAVE_WAIT[key] = text;
    if (saveFull(e) && !SAVE_FULL) {
      SAVE_FULL = true;
      galleryGiveRoom().then(saveRetry, saveRetry).then(() => { if (SAVE_FULL) saveStrip(); });
      SAVE_TIMER = setInterval(saveRetry, 8000);
    }
    return false;
  }
}
function saveRead(key) {
  if (key in SAVE_WAIT) return SAVE_WAIT[key];
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function saveDrop(key) { if (SAVE_STALE) return; if (SAVE_SEEN) SAVE_SEEN(key); delete SAVE_WAIT[key]; try { localStorage.removeItem(key); } catch (e) {} }
// Try again to write what is waiting. True when nothing is left waiting
function saveRetry() {
  for (const k of Object.keys(SAVE_WAIT)) { try { localStorage.setItem(k, SAVE_WAIT[k]); delete SAVE_WAIT[k]; } catch (e) {} }
  if (Object.keys(SAVE_WAIT).length) return false;
  if (SAVE_FULL) saveSettled();
  return true;
}
function saveSettled() {
  SAVE_FULL = false; clearInterval(SAVE_TIMER); SAVE_TIMER = null;
  const el = document.getElementById('saveStrip'); if (el) el.remove();
}
function saveStrip() {
  if (document.getElementById('saveStrip')) return;
  const el = document.createElement('div'); el.id = 'saveStrip'; el.setAttribute('role', 'alert');
  el.innerHTML = '<span>Your browser is out of storage, so your progress is only safe until you close this tab. Free some space (photos in the Studio\'s gallery, or other sites\' data), or save it as a file.</span><button type="button">Export save</button>';
  el.querySelector('button').addEventListener('click', e => exportSave(e.target));
  document.body.appendChild(el);
}
// Replace several saves at once (loading a save file): all of them, or none. If one does not fit, the old ones go back
function saveReplace(drop, keys) {
  const old = {};
  for (const k of new Set([...drop, ...Object.keys(keys)])) old[k] = localStorage.getItem(k);
  try { for (const k of drop) localStorage.removeItem(k); for (const [k, v] of Object.entries(keys)) localStorage.setItem(k, v); for (const k in old) delete SAVE_WAIT[k]; }
  catch (e) {
    for (const k in old) localStorage.removeItem(k);
    for (const [k, v] of Object.entries(old)) if (v !== null) localStorage.setItem(k, v);   // (they fitted before, so they fit again)
    throw e;
  }
}
// Leaving with something still unwritten: one last try, and if that fails the browser asks before it closes the tab
addEventListener('beforeunload', e => { if (SAVE_FULL && !saveRetry()) { e.preventDefault(); e.returnValue = ''; } });
