// Loads the game's script files into a node vm context without a browser, so tools can read CARS, the shared tables and
// call the pure functions (the smooth-body mesh builder, cabGeom, damagePlan, lampSpots). Every file of src/js runs as
// its own script in one context (top-level const/let/function are shared between scripts there, as in the page), in the
// build's path order, against a do-nothing stand-in for the document, canvas, audio and storage (the same stub as
// tools/build.mjs --check). The boot file (410-story-and-boot.js: the car-browser cards, showTitle and the frame loop)
// is left out unless asked for. Loading is tolerant: a file that fails to parse or throws is skipped with a warning
// (another agent may be part-way through editing it), and a skipped original car is replaced by a stand-in so the
// shared tables that name it still load.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(ROOT, 'src', 'js');
const BOOT = '410-story-and-boot.js';

export function jsFiles() {
  return readdirSync(SRC, { recursive: true }).map(f => String(f).replace(/\\/g, '/')).filter(f => f.endsWith('.js'))
    .sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
}

export function stubGlobals() {
  const stub = new Proxy(function () {}, {
    get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : stub,
    apply: () => stub, construct: () => stub, set: () => true
  });
  const nop = () => {}, quiet = { log: nop, info: nop, warn: nop, error: nop };
  const g = { console: quiet, document: stub, navigator: stub, location: stub, history: stub, screen: stub, crypto: stub,
    localStorage: { getItem: () => null, setItem: nop, removeItem: nop }, performance: { now: () => performance.now() },
    requestAnimationFrame: nop, cancelAnimationFrame: nop, setTimeout: nop, clearTimeout: nop, setInterval: nop, clearInterval: nop,
    addEventListener: nop, removeEventListener: nop, alert: nop, confirm: nop, prompt: nop, queueMicrotask: nop,
    devicePixelRatio: 1, innerWidth: 1280, innerHeight: 720, TextEncoder, TextDecoder, structuredClone, atob, btoa };
  for (const k of ['Image', 'AudioContext', 'webkitAudioContext', 'URL', 'Blob', 'fetch', 'matchMedia', 'getComputedStyle', 'WebSocket',
    'RTCPeerConnection', 'OffscreenCanvas', 'ImageData', 'Path2D', 'DOMParser', 'XMLSerializer', 'FileReader', 'ResizeObserver']) g[k] = stub;
  g.window = g.self = g.globalThis = g;
  return g;
}

// In the page every file is one script, so a function declared in a later file can be called by an earlier file's
// top-level code (020 calls tint from 150). Separate scripts lose that hoisting, so the top-level function declarations
// of every file are lifted out first (a line starting 'function name(' at column 0, to its closing '}' at column 0 or
// the same line) and run ahead of the files. A chunk that does not compile on its own is left to its file.
function hoisted(text) {
  const lines = text.split('\n'), out = [];
  for (let i = 0; i < lines.length; i++) {
    if (!/^(async\s+)?function\s*\*?\s*[A-Za-z_$][\w$]*\s*\(/.test(lines[i])) continue;
    const open = (lines[i].match(/\{/g) || []).length, close = (lines[i].match(/\}/g) || []).length;
    let j = i;
    if (!(open && open === close)) { j = i + 1; while (j < lines.length && !/^\}/.test(lines[j])) j++; }
    if (j >= lines.length) continue;
    const chunk = lines.slice(i, j + 1).join('\n');
    try { new vm.Script(chunk); out.push(chunk); } catch { /* left to its file */ }
    i = j;
  }
  return out.join('\n');
}

// The car id a file under 025-cars defines (its file name), or null for other files
export const carIdOf = f => { const m = /^025-cars\/(?!zz-)[^/]+\/([a-z][a-z0-9]*)\.js$/.exec(f); return m ? m[1] : null; };

// An error's message and the first source position in it ('src/js/<file>:<line>')
// (prefer: a file whose frame to name first, such as the car's own file when the throw came from defineCar)
export function errWhere(e, prefer = '') {
  const s = String(e && e.stack || e), all = [...s.matchAll(/src[\\/]js[\\/][^\s:()]+:\d+(:\d+)?/g)].map(m => m[0].replace(/\\/g, '/'));
  const at = (prefer && all.find(a => a.startsWith('src/js/' + prefer + ':'))) || all[0] || '';
  return { msg: e && e.message || String(e), at: at && all[0] && at !== all[0] ? `${at} (thrown at ${all[0]})` : at };
}

// opts.need: car ids whose own file must load (their failures are returned as fatal); opts.boot: also run the boot file.
// Returns {ctx, get(name), run(code), warnings: [...], fatal: [{id, file, msg, at}], files, skipped: Set}
export function loadGame(opts = {}) {
  const need = new Set(opts.need || []), g = stubGlobals(), ctx = vm.createContext(g);
  const warnings = [], fatal = [], skipped = new Set(), loaded = [];
  const files = jsFiles().filter(f => opts.boot || f !== BOOT);
  const run = (code, filename = 'car-check.js') => new vm.Script(code, { filename }).runInContext(ctx);
  let stood = false;
  const texts = new Map(files.map(f => { try { return [f, readFileSync(join(SRC, f), 'utf8')]; } catch { return [f, '']; } }));
  for (const f of files) { const h = hoisted(texts.get(f)); if (h) try { run(h, join(SRC, f) + ' (hoisted)'); } catch { /* left to its file */ } }
  for (const f of files) {
    // Before the family table and the ordering run, stand in for any original car whose file failed
    if (!stood && f.startsWith('025-cars/zz-')) { stood = true; standIns(); }
    const path = join(SRC, f), id = carIdOf(f);
    try {
      run(texts.get(f), path);
      loaded.push(f);
    } catch (e) {
      const w = errWhere(e, f);
      skipped.add(f);
      if (id && need.has(id)) fatal.push({ id, file: 'src/js/' + f, msg: w.msg, at: w.at });
      else warnings.push(`skipped src/js/${f}: ${w.msg}${w.at ? ' (' + w.at + ')' : ''}`);
    }
  }
  function standIns() {
    for (const f of skipped) {
      const id = carIdOf(f);
      if (!id) continue;
      const text = readFileSync(join(SRC, f), 'utf8');
      if (!new RegExp(`CARS\\.${id}\\s*=\\s*rosterCar`).test(text)) continue;   // (a defineCar car: nothing names it, leave it out)
      try {
        run(`(() => { const ids = Object.keys(CARS).filter(k => CARS[k].shape && CARS[k].ix); const src = CARS[ids[0]];
          if (!CARS[${JSON.stringify(id)}]) CARS[${JSON.stringify(id)}] = Object.assign({}, src, {body: ${JSON.stringify(id)}, name: ${JSON.stringify(id)}, label: ${JSON.stringify(id)}, standIn: true}); })()`);
        warnings.push(`  (stood in for '${id}' with a copy of another car so the shared tables load)`);
      } catch (e) { warnings.push(`  could not stand in for '${id}': ${e.message}`); }
    }
  }
  const get = name => { try { return run(name); } catch { return undefined; } };
  return { ctx, get, run, warnings, fatal, files, loaded, skipped };
}
