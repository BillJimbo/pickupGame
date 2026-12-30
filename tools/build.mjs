// Compiles the working sources in src/ into the single-file game (index.html, the page GitHub Pages serves).
//   node tools/build.mjs            build index.html
//   node tools/build.mjs out.html   build into another file instead
//   node tools/build.mjs --check    build, syntax-check the joined script, then run it once in node (see runCheck)
// src/index.html holds the page; the line "/* @build:css */" is replaced by every file in src/css and
// "/* @build:js */" by every file in src/js, subfolders included. Each set is joined in the order of the files' paths
// relative to their folder, written with '/' and compared as plain strings, so src/js/025-cars/corvette/vette1.js
// loads after 020-roster-cars.js and before 030-engines-and-swaps.js. All the JS shares ONE script scope (top-level
// const/let/function), so path order is load order.
import { readFileSync, writeFileSync, readdirSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, process.argv.find(a => a.endsWith('.html')) || 'index.html');
// Every file under src/<dir> with the extension, as paths relative to it ('025-cars/corvette/vette1.js'), in load order
const list = (dir, ext) => readdirSync(join(root, 'src', dir), { recursive: true }).map(f => String(f).replace(/\\/g, '/'))
  .filter(f => f.endsWith(ext)).sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
// (line endings made LF: a Windows checkout with core.autocrlf gives CRLF files, and the markers below end in '\n')
const lf = s => s.replace(/\r\n/g, '\n');
// The game's name, in this one place: the sources write @GAME@, @GAME_CAPS@ and (in the names of saved files) @GAME_FILE@.
// The 'pickup-trial' and 'pt-' names of saves, ghosts, replays and online rooms are not the name: never change those.
const GAME = 'Money Shift';
const named = s => s.replaceAll('@GAME@', GAME).replaceAll('@GAME_CAPS@', GAME.toUpperCase()).replaceAll('@GAME_FILE@', GAME.toLowerCase().replace(/\W+/g, '-'));
const read = (dir, f) => named(lf(readFileSync(join(root, 'src', dir, f), 'utf8')));
const jsFiles = list('js', '.js'), jsTexts = jsFiles.map(f => read('js', f));
const js = jsTexts.join(''), css = list('css', '.css').map(f => read('css', f)).join('');
let html = named(lf(readFileSync(join(root, 'src', 'index.html'), 'utf8')));
for (const [mark, text] of [['/* @build:css */\n', css], ['/* @build:js */\n', js]]) {
  const i = html.indexOf(mark);
  if (i < 0) throw new Error('src/index.html is missing ' + mark.trim());
  html = html.slice(0, i) + text + html.slice(i + mark.length);
}
writeFileSync(out, html);
console.log(`built ${out} (${(html.length / 1024).toFixed(0)} KB, ${js.split('\n').length} script lines)`);
if (process.argv.includes('--check')) {
  const f = join(mkdtempSync(join(tmpdir(), 'pg-')), 'game.js');
  writeFileSync(f, js);
  const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (r.status) { console.error(r.stderr); process.exit(1); }
  console.log('script syntax OK');
  runCheck();
  runCheck(true);
}

// Runs the whole joined script once in node, with a do-nothing stand-in for everything the browser provides (the
// document, canvas, audio, storage), to the end of the boot code. Every top-level statement runs, so a car file that
// breaks defineCar's rules, a table entry naming an unknown car, or any other error at load time fails the check here
// with the file and line it came from. It proves the page loads, not that it plays: still open it in a browser.
// The second run is a phone with a save: touch controls on and Realistic cars, whose startup takes other paths.
function runCheck(phone) {
  const stub = new Proxy(function () {}, {
    get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : stub,
    apply: () => stub, construct: () => stub, set: () => true
  });
  const nop = () => {}, quiet = { log: nop, info: nop, warn: nop, error: nop };
  const g = { console: quiet, document: stub, navigator: stub, location: stub, history: stub, screen: stub, crypto: stub,
    localStorage: { getItem: () => null, setItem: nop, removeItem: nop }, performance: { now: () => 0 },
    requestAnimationFrame: nop, cancelAnimationFrame: nop, setTimeout: nop, clearTimeout: nop, setInterval: nop, clearInterval: nop,
    addEventListener: nop, removeEventListener: nop, alert: nop, confirm: nop, prompt: nop, queueMicrotask: nop,
    devicePixelRatio: 1, innerWidth: 1280, innerHeight: 720, TextEncoder, TextDecoder, structuredClone, atob, btoa };
  for (const k of ['Image', 'AudioContext', 'webkitAudioContext', 'URL', 'Blob', 'fetch', 'matchMedia', 'getComputedStyle', 'WebSocket',
    'RTCPeerConnection', 'OffscreenCanvas', 'ImageData', 'Path2D', 'DOMParser', 'XMLSerializer', 'FileReader', 'ResizeObserver']) g[k] = stub;
  if (phone) { g.matchMedia = () => ({ matches: true }); g.localStorage = { ...g.localStorage, getItem: k => k === 'pt-settings' ? '{"models":"real"}' : null }; }
  g.window = g.self = g.globalThis = g;
  // The first line of each file in the joined script, to name the file an error came from
  const starts = []; let line = 1;
  for (let i = 0; i < jsFiles.length; i++) { starts.push(line); line += jsTexts[i].split('\n').length - 1; }
  const where = n => { let i = starts.length - 1; while (i > 0 && starts[i] > n) i--; return `src/js/${jsFiles[i]}:${n - starts[i] + 1}`; };
  try {
    const n = runInNewContext(js + '\n;({cars: Object.keys(CARS).length, defs: typeof CAR_DEFS === "object" ? Object.keys(CAR_DEFS).length : 0})', g,
      { filename: 'game.js' });
    console.log(`load run OK${phone ? ' as a phone' : ''} (${n.cars} cars, ${n.defs} added with defineCar)`);
  } catch (e) {
    const frames = String(e && e.stack || '').split('\n').filter(s => /^\s+at .*game\.js:/.test(s)).slice(0, 8).join('\n');
    console.error((`load run${phone ? ' as a phone' : ''} failed: ` + (e && e.message || e) + '\n' + frames).replace(/game\.js:(\d+)/g, (s, n) => where(+n)));
    process.exit(1);
  }
}
