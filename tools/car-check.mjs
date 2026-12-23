// Checks a car's model and draws previews of it, for authors who cannot open the game in a browser.
//   node tools/car-check.mjs <id> [<id> ...] [--out <dir>] [--no-smooth] [--no-png] [--paint #rrggbb] [--brief]
// Loads the game's scripts in node (tools/lib/game-data.mjs: no browser, tolerant of other files being mid-edit), then
// for each car prints PASS / WARN / FAIL / INFO lines: the required fields and tables, every box of shape.parts, left /
// right symmetry, the size against car.dims ({len, wid, hgt}, optional) and the wheelbase against wb, the wheels against
// the body, the lamps lampSpots needs, the cockpit cabGeom works out, the bumpers damagePlan finds, a detail score
// against the wrc99 reference, and the smooth body (its profile's inputs and the meshes it builds). Then it writes two
// contact sheets per car, <out>/<id>-box.png and <out>/<id>-smooth.png (side, front, rear, top and two 3/4 views, a 1 m
// scale and the figures). The default <out> is a 'previews' folder in the OS temp folder, printed at the end.
// Exits 1 when any FAIL-level check fails (or a requested car's file does not load).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { loadGame, jsFiles, carIdOf } from './lib/game-data.mjs';
import { encodePNG } from './lib/png.mjs';
import { boxScene, smoothScene, contactSheet } from './lib/car-views.mjs';

const argv = process.argv.slice(2), ids = [], opt = { out: join(tmpdir(), 'previews'), smooth: true, png: true, paint: null, brief: false };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--out') opt.out = resolve(argv[++i]);
  else if (a === '--no-smooth') opt.smooth = false;
  else if (a === '--no-png') opt.png = false;
  else if (a === '--paint') opt.paint = argv[++i];
  else if (a === '--brief') opt.brief = true;
  else if (a === '-h' || a === '--help') { usage(); process.exit(0); }
  else if (a.startsWith('-')) { console.error('unknown option ' + a); usage(); process.exit(2); }
  else ids.push(a);
}
function usage() {
  console.log('usage: node tools/car-check.mjs <id> [<id> ...] [--out <dir>] [--no-smooth] [--no-png] [--paint #rrggbb] [--brief]\n' +
    '  --out <dir>   where the PNG contact sheets go (default: <OS temp>/previews)\n  --no-smooth   skip the smooth body (checks and sheet)\n' +
    '  --no-png      checks only\n  --paint #hex  draw in this paint instead of the car\'s\n  --brief       print only FAIL and WARN lines');
}
if (!ids.length) { usage(); process.exit(2); }
if (opt.paint && !/^#[0-9a-f]{6}$/i.test(opt.paint)) { console.error('--paint needs #rrggbb'); process.exit(2); }

const t0 = performance.now();
let G = loadGame({ need: ids });
// (a car added after the cards, such as trailer53, is defined in the boot file: load it too when a car is not found)
if (ids.some(id => !G.fatal.some(f => f.id === id) && !G.run(`!!CARS[${JSON.stringify(id)}]`))) G = loadGame({ need: ids, boot: true });
for (const w of G.warnings) console.log('load: ' + w);
const fileOf = {};
for (const f of jsFiles()) { const id = carIdOf(f); if (id) fileOf[id] = 'src/js/' + f; }
const get = name => G.get(name);
// A check that needs a file which did not load (another agent may be part-way through editing it) is skipped with a WARN
const lost = (...files) => files.filter(f => G.skipped.has(f)).map(f => 'src/js/' + f).join(', ');
const CARS = get('CARS') || {};
let anyFail = false;
const written = [];

for (const id of ids) {
  const fat = G.fatal.find(f => f.id === id);
  console.log(`\n== ${id}${fileOf[id] ? '  ' + fileOf[id] : ''}`);
  if (fat) {
    console.log(`  FAIL  load      ${fat.at || fat.file}: ${fat.msg}`);
    anyFail = true;
    continue;
  }
  if (!CARS[id]) {
    const near = Object.keys(CARS).filter(k => k.includes(id.slice(0, 3))).slice(0, 8);
    console.log(`  FAIL  load      no car '${id}' in CARS${near.length ? ' (similar: ' + near.join(', ') + ')' : ''}`);
    anyFail = true;
    continue;
  }
  const t1 = performance.now(), R = checkCar(id);
  const nF = R.list.filter(r => r[0] === 'FAIL').length, nW = R.list.filter(r => r[0] === 'WARN').length, nP = R.list.filter(r => r[0] === 'PASS').length;
  for (const [lv, grp, msg] of R.list) if (!opt.brief || lv === 'FAIL' || lv === 'WARN') console.log(`  ${lv.padEnd(5)} ${grp.padEnd(9)} ${msg}`);
  if (opt.png) {
    try {
      mkdirSync(opt.out, { recursive: true });
      for (const sheet of drawSheets(id, R)) { const f = join(opt.out, sheet.name); writeFileSync(f, encodePNG(sheet.img)); written.push(f); console.log(`  sheet ${f}`); }
    } catch (e) { console.log(`  WARN  preview   could not draw: ${e.stack || e.message}`); }
  }
  if (nF) anyFail = true;
  console.log(`RESULT ${id}: ${nF ? 'FAIL' : 'PASS'} (${nF} fail, ${nW} warn, ${nP} pass) in ${((performance.now() - t1) / 1000).toFixed(1)} s`);
}
if (written.length) console.log(`\npreviews in ${opt.out}`);
console.log(`done in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
process.exit(anyFail ? 1 : 0);

// ---------------------------------------------------------------------------------------------------------------

function checkCar(id) {
  const list = [], out = (lv, grp, msg) => list.push([lv, grp, msg]);
  const car = CARS[id], defs = get('CAR_DEFS') || {}, isDef = !!defs[id], HAND = ['pickup', 'celica', 'ram'].includes(id);
  const R = { list, car, id };
  const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3);
  const show = p => `[${p.map(x => typeof x === 'number' ? +x.toFixed(3) : JSON.stringify(x)).join(', ')}]`;
  const box = (i, p) => `#${i} ${show(p)}`;

  // ---- identity, required fields and the shared tables
  const row = (get('ROSTER') || []).find(r => r.body === id);
  out('INFO', 'car', `${car.name || car.short || id} (${car.year || '?'}), ${isDef ? 'defineCar' : HAND ? 'hand-built in 010' : 'rosterCar'}${car.standIn ? ' STAND-IN (its file did not load)' : ''}`);
  const REQ = ['short', 'year', 'drive', 'mass', 'r', 'fd', 'gears', 'hp', 'hpRpm', 'peakTq', 'tqPeak', 'idle', 'redline', 'gaugeMax', 'wb', 'front', 'cyl', 'grip', 'eyeH', 'paint', 'engine', 'note', 'blurb', 'shape', 'ix'];
  const raw = isDef ? defs[id].car : car;
  const missing = REQ.filter(k => raw[k] === undefined);
  if (!missing.length) out('PASS', 'fields', `all ${REQ.length} required fields`);
  else out(HAND ? 'INFO' : 'FAIL', 'fields', `missing ${missing.join(', ')}${HAND ? ' (hand-built car: its physics are written out in 010)' : ''}`);
  const num = (k, lo, hi) => { const v = car[k]; if (v === undefined) return; if (typeof v !== 'number' || !Number.isFinite(v)) out('FAIL', 'fields', `${k} is not a number (${JSON.stringify(v)})`); else if (v < lo || v > hi) out('WARN', 'fields', `${k} = ${v} looks wrong (expected ${lo} to ${hi})`); };
  num('mass', 40, 40000); num('r', 0.15, 0.75); num('wb', 0.8, 12); num('hp', 1, 2000); num('redline', 1000, 26000); num('front', 0.05, 0.95); num('eyeH', 0.5, 3.5); num('year', 1880, 2035);
  if (car.drive !== undefined && !['front', 'rear', 'awd'].includes(car.drive)) out('FAIL', 'fields', `drive '${car.drive}' is not front, rear or awd`);
  if (car.paint !== undefined && !/^#[0-9a-f]{6}$/i.test(car.paint)) out('FAIL', 'fields', `paint '${car.paint}' is not #rrggbb`);
  if (Array.isArray(car.gears) && car.gears.some((g, i) => i && g >= car.gears[i - 1])) out('WARN', 'fields', `gears do not fall: ${car.gears.join(', ')}`);
  if (car.hpRpm > car.redline) out('WARN', 'fields', `hpRpm ${car.hpRpm} is above the redline ${car.redline}`);
  if (car.gaugeMax < car.redline) out('WARN', 'fields', `gaugeMax ${car.gaugeMax} is below the redline ${car.redline}`);
  if (car.tqPeak > car.redline || car.idle > car.tqPeak) out('WARN', 'fields', `rpm figures out of order: idle ${car.idle}, tqPeak ${car.tqPeak}, redline ${car.redline}`);
  if (row) out('PASS', 'tables', `ROSTER row '${row.id}': ${row.name}, tier ${row.tier}, $${row.price}`);
  else if (get('ROSTER')) out('FAIL', 'tables', 'no ROSTER row with body === id (the car-browser cards come from ROSTER; the page breaks without one)');
  for (const t of ['ENGINE_INFO', 'ENGINE_COST', 'MAKER']) { const T = get(t); if (T && T[id] === undefined) out('FAIL', 'tables', `no ${t} entry`); }
  const fam = get('familyOf'), famT = get('CAR_FAMILY') || {};
  if (typeof fam === 'function') { try { const f = fam(id); out(isDef || famT[id] ? 'INFO' : 'WARN', 'family', `${f.family} / ${f.gen}${isDef || famT[id] ? '' : ' (fallback: not in CAR_FAMILY and not a defineCar car)'}`); } catch (e) { out('WARN', 'family', 'familyOf threw: ' + e.message); } }

  // ---- the box model
  const sh = car.shape || car.sideShape || null;
  R.sh = sh;
  if (!car.shape) out(car.sideShape ? 'INFO' : 'FAIL', 'boxes', car.sideShape ? 'no shape: using sideShape (this car is drawn by hand-written code)' : 'no shape and no sideShape: nothing to draw');
  const parts = sh && Array.isArray(sh.parts) ? sh.parts : [];
  R.parts = parts;
  if (sh && !Array.isArray(sh.parts)) out('FAIL', 'boxes', 'shape.parts is not an array');
  if (sh && sh.anim) out('INFO', 'boxes', 'shape.anim: the driven car rebuilds its parts every frame; checking the static parts');
  const look = boxKinds();
  const bad = [], tiny = [], below = [], seen = new Map(), dup = [];
  parts.forEach((p, i) => {
    if (!Array.isArray(p) || p.length < 7) return bad.push(`#${i} is not [kind, u0, u1, v0, v1, z0, z1]: ${JSON.stringify(p)}`);
    const [k, u0, u1, v0, v1, z0, z1] = p;
    if (typeof k !== 'string' || !look.has(k)) bad.push(`${box(i, p)} unknown kind '${k}' (it would draw as paint)`);
    if (![u0, u1, v0, v1, z0, z1].every(x => typeof x === 'number' && Number.isFinite(x))) return bad.push(`${box(i, p)} has a value that is not a finite number`);
    if (!(u0 < u1) || !(v0 < v1) || !(z0 < z1)) return bad.push(`${box(i, p)} needs u0 < u1, v0 < v1, z0 < z1`);
    if (Math.min(u1 - u0, v1 - v0, z1 - z0) < 0.002) tiny.push(box(i, p));
    if (z0 < -0.005) below.push(box(i, p));
    const key = p.slice(0, 7).join(',');
    if (seen.has(key)) dup.push(`#${i} repeats #${seen.get(key)}`); else seen.set(key, i);
  });
  if (!bad.length && parts.length) out('PASS', 'boxes', `${parts.length} boxes well-formed`);
  for (const b of bad.slice(0, 12)) out('FAIL', 'boxes', b);
  if (bad.length > 12) out('FAIL', 'boxes', `... and ${bad.length - 12} more`);
  if (tiny.length) out('WARN', 'boxes', `${tiny.length} box(es) under 2 mm thick (they flicker against the body): ${tiny.slice(0, 4).join(' ')}`);
  if (below.length) out('WARN', 'boxes', `${below.length} box(es) below the ground: ${below.slice(0, 4).join(' ')}`);
  if (dup.length) out('WARN', 'boxes', `duplicate boxes: ${dup.slice(0, 6).join(', ')}`);
  const good = parts.filter(p => Array.isArray(p) && p.length >= 7 && p.slice(1, 7).every(Number.isFinite) && p[1] < p[2] && p[3] < p[4] && p[5] < p[6]);
  const kinds = {};
  for (const p of good) kinds[p[0]] = (kinds[p[0]] || 0) + 1;
  R.kinds = kinds;
  out('INFO', 'boxes', 'by kind: ' + Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', '));

  // ---- symmetry
  const asym = [];
  good.forEach(p => {
    const [k, u0, u1, v0, v1, z0, z1] = p, e = 0.0015;
    if (Math.abs(v0 + v1) < e) return;
    if (!good.some(q => q !== p && q[0] === k && Math.abs(q[1] - u0) < e && Math.abs(q[2] - u1) < e && Math.abs(q[5] - z0) < e && Math.abs(q[6] - z1) < e && Math.abs(q[3] + v1) < e && Math.abs(q[4] + v0) < e)) asym.push(box(parts.indexOf(p), p));
  });
  out('INFO', 'symmetry', asym.length ? `${asym.length} box(es) without a mirror twin (fine for tailpipes, numbers, a fuel filler): ${asym.slice(0, 6).join(' ')}${asym.length > 6 ? ' ...' : ''}` : 'every box has its mirror twin');

  // ---- size
  if (!good.length) return R;
  const minU = Math.min(...good.map(p => p[1])), maxU = Math.max(...good.map(p => p[2])), maxZ = Math.max(...good.map(p => p[6])), minZ = Math.min(...good.map(p => p[5]));
  const minV = Math.min(...good.map(p => p[3])), maxV = Math.max(...good.map(p => p[4]));
  // mirrors: short boxes standing out from the body above the belt; the body's width is taken without them
  const isMirror = p => p[2] - p[1] < 0.35 && p[5] > 0.65 && p[6] - p[5] < 0.3 && !['g', 'r', 'rk', 'rg', 's', 'sk'].includes(p[0]) && Math.max(Math.abs(p[3]), Math.abs(p[4])) > 0.5;
  const body = good.filter(p => !isMirror(p) && !/^d[wyrkn]$|^db$|^rd$|^rn$/.test(p[0]));
  let bodyHW = Math.max(...body.map(p => Math.max(Math.abs(p[3]), Math.abs(p[4]))));
  const mirrors = good.filter(p => isMirror(p) && Math.max(Math.abs(p[3]), Math.abs(p[4])) > bodyHW + 0.01);
  if (!mirrors.length) bodyHW = Math.max(...good.map(p => Math.max(Math.abs(p[3]), Math.abs(p[4]))));
  const r = car.r || 0.3, axles = sh && sh.axles || [], track = sh && sh.track || 0, tw = sh && sh.tw || 0.1, special = !!(sh && (sh.noWheels || sh.bike || sh.trike || sh.anim || sh.wheelCol));
  const wheelHW = axles.length && !special ? track + tw : 0;
  // A kit motorcycle's tires reach past its boxes, and its rider's elbows past its bars: measure the machine
  const kit = sh && sh.rF, bars = kit ? Math.max(...good.filter(p => !['rh', 'rj', 'rp', 'rs', 'rb', 'rv'].includes(p[0])).map(p => Math.max(Math.abs(p[3]), Math.abs(p[4])))) : 0;
  const L = kit ? Math.max(maxU, axles[1] + sh.rF) - Math.min(minU, axles[0] - r) : maxU - minU, Wd = kit ? 2 * bars : 2 * Math.max(bodyHW, wheelHW), Hh = maxZ;
  R.dims = { L, W: Wd, H: Hh, Wm: maxV - minV, minU, maxU, bodyHW };
  R.bb = [minU, maxU, Math.min(minV, -wheelHW), Math.max(maxV, wheelHW), Math.min(0, minZ), Math.max(maxZ, axles.length ? 2 * r : 0)];
  out('INFO', 'size', `boxes: length ${f2(L)} (u ${f2(minU)} to ${f2(maxU)}), width ${f2(Wd)}${mirrors.length ? ` (${f2(maxV - minV)} over the mirrors)` : ''}, height ${f2(Hh)}${wheelHW > bodyHW + 0.005 ? ' (width set by the tires)' : ''}`);
  if (car.dims) {
    const D = car.dims;
    for (const [k, want, got, what] of [['len', D.len, L, 'length'], ['wid', D.wid, Wd, 'width (no mirrors)'], ['hgt', D.hgt, Hh, 'height']]) {
      if (want === undefined) continue;
      if (typeof want !== 'number') { out('FAIL', 'size', `dims.${k} is not a number`); continue; }
      const d = got - want, tol = Math.max(0.03, 0.015 * want);
      out(Math.abs(d) > Math.max(0.1, 0.06 * want) ? 'FAIL' : Math.abs(d) > tol ? 'WARN' : 'PASS', 'size', `${what} ${f2(got)} vs dims.${k} ${f2(want)} (${d >= 0 ? '+' : ''}${f2(d)})`);
    }
  } else out('INFO', 'size', 'no car.dims {len, wid, hgt} to compare with (optional: the real car\'s figures in meters)');

  // ---- wheels
  if (!sh || sh.noWheels) out('INFO', 'wheels', 'no wheels (noWheels)');
  else if (!Array.isArray(axles) || !axles.length || !axles.every(Number.isFinite)) out('FAIL', 'wheels', 'shape.axles must be an array of u positions');
  else {
    // (a tandem's wheelbase runs to the middle of the axles behind the front one)
    const front = Math.max(...axles), rest = axles.filter(a => a !== front), rear = Math.min(...axles), wbm = front - (rest.length > 1 ? rest.reduce((a, b) => a + b, 0) / rest.length : rear);
    if (car.wb !== undefined) {
      const d = wbm - car.wb;
      out(special && Math.abs(d) > 0.01 ? 'INFO' : Math.abs(d) > 0.05 ? 'FAIL' : Math.abs(d) > 0.01 ? 'WARN' : 'PASS', 'wheels', `axles ${axles.map(f2).join(', ')}: wheelbase ${f3(wbm)} vs wb ${car.wb}${Math.abs(d) > 0.01 ? ` (${d > 0 ? '+' : ''}${f3(d)})` : ''}`);
    }
    R.wbm = wbm;
    const mid = (front + rear) / 2;
    if (Math.abs(mid) > 0.05 && !sh.shadowU && axles.length === 2 && !special) out('WARN', 'wheels', `u = 0 is ${f2(-mid)} m from mid-wheelbase (the smooth body, physics and cockpit expect u = 0 there)`);
    out('INFO', 'wheels', `overhangs: front ${f2(maxU - front)}, rear ${f2(rear - minU)}; track ${f2(2 * track)} (half ${f3(track)}), tire radius ${f3(r)}, half width ${f3(tw)}`);
    if (r < 0.15 || r > 0.75) out('WARN', 'wheels', `tire radius ${r} looks wrong`);
    if (tw < 0.03 || tw > 0.3) out('WARN', 'wheels', `tire half width ${tw} looks wrong`);
    if (!special && maxU - front < r * 0.8) out('WARN', 'wheels', `the front wheels reach past the nose (overhang ${f2(maxU - front)} < radius)`);
    if (!special && rear - minU < r * 0.8 && !sh.shadowU) out('WARN', 'wheels', `the rear wheels reach past the tail (overhang ${f2(rear - minU)} < radius)`);
    if (!special && track > 0) for (const a of [...new Set(axles)].sort((x, y) => y - x)) {
      const name = a === front ? 'front' : a === rear ? 'rear' : `axle ${f2(a)}`, dual = sh.duals && (a !== front || sh.allDuals);
      const wv0 = dual ? track - 2 * tw - 0.015 : track - tw, wv1 = dual ? track + 2 * tw + 0.015 : track + tw;
      const near = body.filter(p => p[4] > wv0 + 0.005 && p[3] < wv1 - 0.005 && !['mf'].includes(p[0]));
      // boxes in the tire's lower half (below the axle) inside its circle hide the part of the tire that should show
      const cut = near.filter(p => p[5] < r - 0.02 && rectHitsCircle(p[1], p[2], p[5], p[6], a, r, r - 0.01));
      if (cut.length) out('WARN', 'wheels', `${name}: ${cut.length} box(es) cut into the tire below the axle: ${cut.slice(0, 3).map(p => box(parts.indexOf(p), p)).join(' ')}`);
      const over = near.filter(p => p[1] <= a + 0.02 && p[2] >= a - 0.02 && p[5] >= r * 0.75);
      if (!over.length) out('INFO', 'wheels', `${name}: nothing over the tire (open wheel)`);
      else {
        const edge = Math.min(...over.map(p => p[5])), gap = edge - 2 * r;
        const lv = gap < -0.12 || gap > (car.truck || /4x4|lift/i.test(id) ? 0.3 : 0.15) ? 'WARN' : 'PASS';
        out(lv, 'wheels', `${name}: arch edge ${f2(edge)} over the tire top ${f2(2 * r)}: ${gap >= 0 ? `${f2(gap)} clear` : `tire tucked ${f2(-gap)} into the body`}${lv === 'WARN' ? (gap < 0 ? ' (the arch hides too much of the tire: lift the arch boxes or open an arch)' : ' (a big gap: is r right?)') : ''}`);
      }
      const side = near.filter(p => p[2] > a - r && p[1] < a + r && p[6] > r);
      const hw = side.length ? Math.max(...side.map(p => Math.max(Math.abs(p[3]), Math.abs(p[4])))) : 0;
      if (hw) {
        const o = wv1 - hw;
        out(o > 0.02 ? 'WARN' : o < -0.12 ? 'WARN' : 'PASS', 'wheels', `${name}: tire outer face at ${f3(wv1)}, body ${f3(hw)} over it${o > 0.02 ? ` (the tire stands ${f2(o)} outside the body)` : o < -0.12 ? ` (the tire sits ${f2(-o)} inboard: narrow track?)` : ''}`);
      }
    }
  }

  // ---- lamps
  const lampParts = id === 'celica' && get('CEL_POP_BOXES') ? good.concat(get('CEL_POP_BOXES')) : good;
  const count = (kinds, front) => {
    const outS = [];
    for (const q of lampParts) {
      if (!kinds.includes(q[0]) || (front ? q[2] <= 0.3 : q[1] >= -0.3)) continue;
      const zz = (q[5] + q[6]) / 2, vv = q[3] < 0 && q[4] > 0 ? [q[3] * 0.8, q[4] * 0.8] : [(q[3] + q[4]) / 2];
      for (const w of vv) if (!outS.some(o => Math.abs(o.v - w) < 0.18 && Math.abs(o.z - zz) < 0.2)) outS.push({v: w, z: zz});
    }
    return outS;
  };
  const fr = count(['pl'], true).length ? count(['pl'], true) : count(['hl', 'hlt'], true), re = count(['tl'], false);
  const pods = good.filter(q => q[0] === 'pu' && q[2] > 0.3).length, lampLv = special || car.horse ? 'WARN' : 'FAIL';
  if (fr.length < 2 && pods) out('WARN', 'lamps', `${fr.length} headlamp spot(s), only pop-up pods (pu): lampSpots falls back to the nose's corners. Add the lenses as hl parts (or pl for raised pop-ups)`);
  else out(fr.length >= 2 ? 'PASS' : lampLv, 'lamps', `${fr.length} headlamp spot(s) from hl/hlt/pl parts with u1 > 0.3 (need 2)${fr.length ? ': ' + fr.map(s => `v ${f2(s.v)} z ${f2(s.z)}`).join(', ') : ''}`);
  out(re.length >= 2 ? 'PASS' : lampLv, 'lamps', `${re.length} tail-lamp spot(s) from tl parts with u0 < -0.3 (need 2)${re.length ? ': ' + re.map(s => `v ${f2(s.v)} z ${f2(s.z)}`).join(', ') : ''}`);
  // a lamp whose lit face is buried behind another box (it lights up where nobody can see it)
  const buried = [];
  good.forEach((q, i) => {
    const front = ['hl', 'pl'].includes(q[0]) && q[2] > 0.3, back = q[0] === 'tl' && q[1] < -0.3;
    if (!front && !back) return;
    const cv = (q[3] + q[4]) / 2, cz = (q[5] + q[6]) / 2;
    const hid = good.find(o => o !== q && !['hl', 'hlt', 'pl', 'tl', 'g', 'am', 'tr', 'w'].includes(o[0]) && o[3] < cv && o[4] > cv && o[5] < cz && o[6] > cz
      && (front ? o[2] > q[2] + 0.002 && o[1] < q[2] + 0.3 : o[1] < q[1] - 0.002 && o[2] > q[1] - 0.3));
    if (hid) buried.push(`${box(parts.indexOf(q), q)} behind ${box(parts.indexOf(hid), hid)}`);
  });
  if (buried.length) out('WARN', 'lamps', `${buried.length} lamp face(s) covered by another box: ${buried.slice(0, 2).join('; ')}`);
  const fl = good.filter(q => ['hl', 'hlt', 'pl'].includes(q[0]) && q[2] > 0.3);
  if (fl.length && maxU - Math.max(...fl.map(q => q[2])) > 0.35) out('WARN', 'lamps', `the headlamps end ${f2(maxU - Math.max(...fl.map(q => q[2])))} behind the nose (their glow sits inside the body)`);

  // ---- cockpit
  const cab3d = get('CAB3D') || {}, cabGeom = get('cabGeom');
  const hand = cab3d[id];
  let cg = null;
  if (!hand && lost('240-3d-cabs.js')) { out('WARN', 'cockpit', `not checked: ${lost('240-3d-cabs.js')} did not load (run again later)`); cg = undefined; }
  else if (!hand) try { cg = typeof cabGeom === 'function' ? cabGeom(id) : undefined; } catch (e) { out('FAIL', 'cockpit', `cabGeom('${id}') threw: ${e.message}`); }
  if (hand) { out('INFO', 'cockpit', `hand-set eye CAB3D.${id}: u ${f2(hand.eye.u)} v ${f2(hand.eye.v)} z ${f2(hand.eye.z)} (cabGeom is not used)`); cg = null; }
  else if (cg === undefined) { if (!lost('240-3d-cabs.js')) out('WARN', 'cockpit', 'not checked: cabGeom is not loaded'); }
  else if (!cg && !hand) out(special ? 'INFO' : 'FAIL', 'cockpit', 'cabGeom found no cockpit: the shape (or cab3d) needs a \'g\' glass part, and the car an ix');
  if (cg) {
    const E = cg.eye, src = car.cab3d ? 'cab3d' : 'shape', cparts = (car.cab3d || car.shape).parts;
    out('INFO', 'cockpit', `from ${src}: windshield at u ${f2(cg.ws)}, belt ${f2(cg.belt)}, roof ${f2(cg.top)}, half width ${f2(cg.hw)}${cg.open ? ', open top' : `, header rail at u ${f2(cg.roofFront)}`}; eye u ${f2(E.u)} v ${f2(E.v)} z ${f2(E.z)} (eyeH ${car.eyeH})`);
    const probs = [];
    if (!(E.u < cg.ws)) probs.push(`the eye is not behind the windshield (u ${f2(E.u)} >= ${f2(cg.ws)})`);
    if (E.z <= cg.belt) probs.push(`the eye is below the belt (${f2(E.z)} <= ${f2(cg.belt)})`);
    if (E.z >= cg.top && !cg.open) probs.push(`the eye is above the roof (${f2(E.z)} >= ${f2(cg.top)})`);
    if (Math.abs(E.v) >= cg.hw) probs.push(`the eye is outside the glass (|v| ${f2(Math.abs(E.v))} >= ${f2(cg.hw)})`);
    out(probs.length ? 'FAIL' : 'PASS', 'cockpit', probs.length ? probs.join('; ') : 'the eye is inside the glasshouse');
    if (!cg.ix.open && cg.open) out('WARN', 'cockpit', `cabGeom finds no roof (an r or rk part reaching ${f2(cg.top - 0.02)} high and forward of u ${f2(cg.ws - 0.6)}): the cockpit is drawn open-topped`);
    if (!cg.open && E.z > cg.top - 0.06) out('WARN', 'cockpit', `only ${f2(cg.top - E.z)} m between the eye and the roof`);
    const inside = cparts.filter(p => Array.isArray(p) && !['g', 'rg', 'i', 'rh', 'rj', 'rp', 'rs', 'rb', 'rv'].includes(p[0]) && E.u > p[1] && E.u < p[2] && E.v > p[3] && E.v < p[4] && E.z > p[5] && E.z < p[6]);
    if (inside.length) out('WARN', 'cockpit', `the eye is inside ${inside.length} box(es) (the view will be blocked): ${inside.slice(0, 2).map(p => show(p)).join(' ')}`);
    const ahead = cparts.filter(p => p[0] === 'g' && p[2] > cg.ws + 0.05);
    if (ahead.length) out('WARN', 'cockpit', `cabGeom took the tallest glass (front edge u ${f2(cg.ws)}) but ${ahead.length} 'g' part(s) reach further forward (stepped glass?): give the car cab3d with one windshield pane (see impreza/wrc99.js)`);
  }

  // ---- bumpers (damagePlan's rule) and the damage plan itself
  if (car.shape) {
    const isB = (q, front) => ['c', 'k'].includes(q[0]) && q[6] < 0.8 && q[2] - q[1] < 0.7 && q[4] - q[3] > 0.5 && (front ? q[2] > maxU - 0.3 : q[1] < minU + 0.3);
    const fb = good.filter(q => isB(q, true)), rb = good.filter(q => isB(q, false));
    out(fb.length ? 'PASS' : special ? 'INFO' : 'WARN', 'bumpers', fb.length ? `front bumper: ${fb.length} box(es), first ${box(parts.indexOf(fb[0]), fb[0])}` : 'no front bumper damagePlan can sag (a c or k box within 0.3 m of the nose, under 0.7 m long, over 0.5 m wide, top below 0.8 m)');
    out(rb.length ? 'PASS' : special ? 'INFO' : 'WARN', 'bumpers', rb.length ? `rear bumper: ${rb.length} box(es), first ${box(parts.indexOf(rb[0]), rb[0])}` : 'no rear bumper damagePlan can drop (a c or k box within 0.3 m of the tail, under 0.7 m long, over 0.5 m wide, top below 0.8 m)');
    if (!good.some(q => ['p', 's'].includes(q[0]))) out('FAIL', 'bumpers', 'no p or s box: damagePlan needs a painted body box (it throws without one)');
    else if (lost('140-trees.js', '090-physics.js', '310-career.js')) out('WARN', 'bumpers', `damagePlan not run: ${lost('140-trees.js', '090-physics.js', '310-career.js')} did not load`);
    else if (typeof get('damagePlan') === 'function' && !sh.anim) {
      try { G.run('DMG_CACHE = null'); const plan = get('damagePlan')(car, 1, 20, car.paint || '#888888'); G.run('DMG_CACHE = null'); out('PASS', 'bumpers', `damagePlan at 20% body: ${plan.patches.length} patches, ${plan.mods.size} part changes`); }
      catch (e) { out('FAIL', 'bumpers', `damagePlan threw: ${e.message}`); }
    }
  }

  // ---- detail against the wrc99 reference
  if (!special && car.shape) {
    const det = detail(lampParts, { minU, maxU, bodyHW, axles, r, track, tw, cg });
    R.detail = det;
    const n = good.length;
    out('INFO', 'detail', `score ${det.found.length}/${det.items} (wrc99 ${det.items}/${det.items})${det.missing.length ? '; missing: ' + det.missing.join(', ') : ''}${det.extra.length ? '; also has: ' + det.extra.join(', ') : ''}`);
    out(n >= 60 ? 'PASS' : 'WARN', 'detail', `${n} boxes (the target for a re-authored car is 80-120, as wrc99's 120)`);
  }

  // ---- the smooth body
  if (opt.smooth) checkSmooth(id, R, out);
  return R;
}

function rectHitsCircle(u0, u1, z0, z1, cu, cz, rad) {
  const du = Math.max(u0 - cu, 0, cu - u1), dz = Math.max(z0 - cz, 0, cz - z1);
  return du * du + dz * dz < rad * rad;
}

// Every kind drawShapeModelRaw knows (look, the rider's, the decals and Boom's)
function boxKinds() {
  const k = new Set(['p', 's', 'r', 'k', 'sk', 'rk', 'i', 'c', 'g', 'rg', 'hl', 'hlt', 'tl', 'pu', 'w', 'rw', 'wd', 'gn', 'bf', 'hc', 'pp', 'pl', 'am', 'tr', 'ks', 'wc', 'rh', 'rj', 'rp', 'rs', 'xa', 'xb', 'xc', 'rb', 'rv']);
  for (const t of ['DECAL_LOOK', 'BOOM_LOOK']) for (const x of Object.keys(get(t) || {})) k.add(x);
  return k;
}

// The wrc99 checklist (model-format.md section 9): what a detailed box model has, found by where boxes sit
function detail(P, o) {
  const { minU, maxU, bodyHW, axles, r, track, tw, cg } = o, front = Math.max(...axles), rear = Math.min(...axles);
  const ws = cg ? cg.ws : maxU - 1.4, belt = cg ? cg.belt : 0.9, roofZ = cg ? cg.top : Math.max(...P.map(p => p[6]));
  const W = p => p[4] - p[3], Lu = p => p[2] - p[1], H = p => p[6] - p[5], out = p => Math.max(Math.abs(p[3]), Math.abs(p[4])), mid = p => p[3] < 0 && p[4] > 0;
  const atFront = (p, d) => p[2] > maxU - d, atRear = (p, d) => p[1] < minU + d, K = (p, ...k) => k.includes(p[0]);
  const lamps = P.filter(p => K(p, 'hl', 'hlt', 'pl', 'pu') && p[2] > 0.3);
  const items = [
    ['front bumper', P.some(p => K(p, 'c', 'k', 'p') && atFront(p, 0.15) && p[6] < 0.85 && W(p) > 0.5 && Lu(p) < 0.7)],
    ['splitter/lip', P.some(p => K(p, 'k', 'c') && atFront(p, 0.2) && p[6] < 0.32 && H(p) < 0.12 && W(p) > 0.8)],
    ['grille', P.some(p => K(p, 'k', 'c') && atFront(p, 0.35) && mid(p) && W(p) > 0.25 && W(p) < 1.6 && p[5] > 0.2 && Lu(p) < 0.2 && H(p) < 0.5)],
    ['headlamps', lamps.length >= 1],
    ['fog/corner lamps', P.some(p => K(p, 'am') && p[2] > 0.3) || new Set(lamps.map(p => p[0])).size > 1 || new Set(lamps.map(p => Math.round((p[5] + p[6]) * 5))).size > 1],
    ['badge', P.some(p => K(p, 'c') && atFront(p, 0.4) && W(p) < 0.3 && H(p) < 0.15)],
    ['hood/cowl detail', new Set(P.filter(p => K(p, 'p', 'k') && p[1] > ws - 0.3 && p[6] > 0.5 && p[6] <= belt + 0.15).map(p => Math.round(p[6] * 50))).size >= 2],
    ['arches/flares', axles.every(a => P.some(p => K(p, 'p', 'k', 's') && p[1] > a - r - 0.3 && p[2] < a + r + 0.3 && out(p) >= bodyHW - 0.03 && p[6] > r))],
    ['wheel wells', axles.every(a => P.some(p => K(p, 'k', 'i') && p[1] < a && p[2] > a && out(p) <= track - tw + 0.06 && p[5] < r + 0.1))],
    ['sills', P.some(p => p[1] > rear - 0.1 && p[2] < front + 0.1 && Lu(p) > 0.8 && p[5] < 0.35 && H(p) < 0.2 && out(p) >= bodyHW - 0.06)],
    ['mirrors', P.some(p => Lu(p) < 0.35 && p[5] > 0.65 && H(p) < 0.3 && out(p) > bodyHW - 0.02 && p[1] > ws - 0.9 && p[2] < ws + 0.5 && !K(p, 'g', 'r', 'rk'))],
    ['door handles', P.some(p => K(p, 'ks') || (K(p, 'k', 'c') && Lu(p) < 0.25 && H(p) < 0.07 && out(p) >= bodyHW - 0.01 && p[5] > 0.5 && p[1] > rear && p[2] < front))],
    ['pillars', P.some(p => K(p, 'rk', 'k', 'r') && p[5] >= belt - 0.06 && p[6] <= roofZ + 0.03 && Lu(p) < 0.3 && out(p) > 0.45)],
    ['stepped glass', P.filter(p => K(p, 'g')).length >= 3],
    ['rear window/sail', P.some(p => K(p, 'g') && p[2] < ws - 1.2 && p[1] < (cg && cg.roofFront ? cg.roofFront - 0.8 : 0))],
    ['roof', P.some(p => K(p, 'r', 'rk', 'rg') && p[6] >= roofZ - 0.08)],
    ['tail lamps', P.filter(p => K(p, 'tl') && p[1] < -0.3).length >= 2],
    ['tail panel/extra lamps', P.some(p => (K(p, 'tr', 'am') && p[1] < -0.3) || (K(p, 'w') && atRear(p, 0.3) && W(p) < 0.4 && H(p) < 0.12 && p[5] > 0.5))],
    ['rear bumper', P.some(p => K(p, 'c', 'k', 'p') && atRear(p, 0.15) && p[6] < 0.85 && W(p) > 0.5 && Lu(p) < 0.7)],
    ['plate', P.some(p => K(p, 'w') && (atRear(p, 0.3) || atFront(p, 0.3)) && W(p) > 0.2 && W(p) < 0.65 && H(p) < 0.25)],
    ['exhaust', P.some(p => K(p, 'c', 'k') && atRear(p, 0.25) && p[6] < 0.5 && W(p) < 0.25 && H(p) < 0.2)]
  ];
  const extras = [['spoiler', P.some(p => K(p, 's', 'sk'))], ['mud flaps', P.some(p => K(p, 'mf'))], ['livery', P.some(p => /^d[wyrkn]$|^db$|^rd$|^rn$/.test(p[0]))]];
  return { items: items.length, found: items.filter(x => x[1]).map(x => x[0]), missing: items.filter(x => !x[1]).map(x => x[0]), extra: extras.filter(x => x[1]).map(x => x[0]) };
}

// The smooth body: whether the car takes one, its profile's inputs, the meshes at both levels of detail
function checkSmooth(id, R, out) {
  const car = R.car, cap = get('smoothCapable'), meshFor = get('smoothMeshFor');
  const gone = lost('200-smooth-bodies.js', '202-smooth-fallback.js');
  if (gone || typeof cap !== 'function' || typeof meshFor !== 'function') return out('WARN', 'smooth', `not checked: ${gone || 'the smooth-body code'} did not load (run again later)`);
  if (!cap(id)) return out('INFO', 'smooth', 'not smooth-capable (no wheels, animated, bike or trike, trailer, horse or no shape): drawn as boxes on Realistic too');
  const own = !!car.smooth;
  let sp;
  try { sp = get('smoothSpec')(id); } catch (e) { return out('FAIL', 'smooth', `smoothSpec threw: ${e.message}`); }
  out('INFO', 'smooth', own ? 'own profile (car.smooth)' : 'no car.smooth: profile worked out from the boxes (smoothFromShape); give the car its own car.smooth for a realistic body');
  const raw = own ? car.smooth : sp, W = own ? 'WARN' : 'INFO';   // (a worked-out profile's quirks are not the author's to fix)
  const req = ['W', 'nose', 'tail', 'zs', 'zb'].filter(k => raw[k] === undefined);
  if (req.length) out('FAIL', 'smooth', `car.smooth is missing ${req.join(', ')}`);
  if (raw.gh) { const g = ['zr', 'Wb', 'Wt'].filter(k => raw.gh[k] === undefined); if (g.length) out('FAIL', 'smooth', `car.smooth.gh is missing ${g.join(', ')}`); }
  // knots must rise in u: [[u, value], ...]
  const knotProbs = [];
  const knots = (name, k) => {
    if (k == null || typeof k === 'number') return;
    if (!Array.isArray(k) || !k.length || !k.every(p => Array.isArray(p) && p.length >= 2 && p.every(Number.isFinite))) return knotProbs.push(`${name} is not a number or [[u, value], ...]`);
    for (let i = 1; i < k.length; i++) if (!(k[i][0] > k[i - 1][0])) { knotProbs.push(`${name}: u does not rise at knot ${i} (${k[i - 1][0]} then ${k[i][0]})`); break; }
  };
  for (const n of ['zs', 'zb', 'cr', 'rt', 'rb', 'wv']) knots(n, raw[n]);
  if (raw.fender) { knots('fender.z', raw.fender.z); knots('fender.in', raw.fender.in); }
  if (raw.gh) for (const n of ['zr', 'Wb', 'Wt']) knots('gh.' + n, raw.gh[n]);
  for (const p of knotProbs) out(W, 'smooth', p);
  if (raw.nose && !(raw.nose[0] < raw.nose[1])) out('FAIL', 'smooth', `nose [uN0, uN, m]: uN0 ${raw.nose[0]} must be below uN ${raw.nose[1]}`);
  if (raw.tail && !(raw.tail[0] > raw.tail[1])) out('FAIL', 'smooth', `tail [uT0, uT, m]: uT0 ${raw.tail[0]} must be above uT ${raw.tail[1]}`);
  if (car.shape && raw.axles && car.shape.axles && (raw.axles.length !== car.shape.axles.length || raw.axles.some((a, i) => Math.abs(a - car.shape.axles[i]) > 0.01)))
    out('WARN', 'smooth', `car.smooth.axles ${JSON.stringify(raw.axles)} differ from shape.axles ${JSON.stringify(car.shape.axles)}: the arches will not sit over the wheels`);
  // the loft itself: greenhouse against the body, the arches against the tires
  let C = null;
  try { C = G.run('smoothLoft')(sp); } catch (e) { out('WARN', 'smooth', `smoothLoft threw: ${e.message}`); }
  if (C && !req.length) {
    const tip = [];
    if (sp.gh && Array.isArray(sp.gh.zr)) {
      const mk = k => typeof k === 'number' ? () => k : get('monoCurve')(k), Wb = mk(sp.gh.Wb), Wt = mk(sp.gh.Wt), g0 = sp.gh.zr[0][0], g1 = sp.gh.zr[sp.gh.zr.length - 1][0], zr = mk(sp.gh.zr);
      let worst = null;
      for (let u = g0; u <= g1; u += 0.02) {
        if (zr(u) - C.zs(u) < 0.012) continue;   // (buried)
        const d = Wb(u) - (C.W(u) - 0.005);
        if (d > 0 && (!worst || d > worst[1])) worst = [u, d, Wb(u), C.W(u)];
        if (Wt(u) > Wb(u) + 0.005) tip.push(u);
      }
      if (worst) out(W, 'smooth', `the greenhouse is wider at the belt than the body at u ${worst[0].toFixed(2)} (Wb ${worst[2].toFixed(3)} > W ${worst[3].toFixed(3)}): it will stick out of the sides`);
      if (tip.length) out(W, 'smooth', `the greenhouse is wider at the top than at the belt near u ${tip[0].toFixed(2)} (Wt > Wb)`);
      if (g0 < C.uT - 0.01 || g1 > C.uN + 0.01) out(W, 'smooth', `the greenhouse (u ${g0} to ${g1}) runs past the body's ends (${C.uT} to ${C.uN})`);
    }
    for (const [a, RA, AZ] of C.arch) {
      if (a - RA < C.uT || a + RA > C.uN) { out('INFO', 'smooth', `axle ${a}: beyond the body's ends, no arch`); continue; }
      if (RA < sp.r + 0.015) out(W, 'smooth', `axle ${a}: arch radius ${RA} is not bigger than the tire (${sp.r}): the tire will show through the body`);
      if (AZ + RA < 2 * sp.r + 0.01) out(W, 'smooth', `axle ${a}: the arch's top ${(AZ + RA).toFixed(3)} is below the tire's top ${(2 * sp.r).toFixed(3)}`);
      const Wa = C.W(a), wo = sp.track + sp.tw;
      if (wo > Wa + 0.02) out(W, 'smooth', `axle ${a}: the tire's outer face ${wo.toFixed(3)} stands outside the body (W ${Wa.toFixed(3)})`);
    }
    const known = new Set(Object.keys(get('SMOOTH_MATS') || {}));
    const matOk = m => m == null || typeof m === 'number' || known.has(m) || /^#[0-9a-f]{6}$/i.test(m) || /^rgb/.test(m);
    const badM = new Set();
    for (const d of raw.decals || []) { if (!['side', 'nose', 'tail', 'top'].includes(d[0])) out('WARN', 'smooth', `decal place '${d[0]}' is not side, nose, tail or top`); if (!matOk(d[5])) badM.add(d[5]); }
    for (const p of raw.parts || []) { if (!['round', 'box', 'cyl'].includes(p[0])) out('WARN', 'smooth', `part type '${p[0]}' is not round, box or cyl (drawn as round)`); if (!matOk(p[7])) badM.add(p[7]); for (const k of ['face', 'top', 'side', 'front', 'back']) if (p[8] && !matOk(p[8][k])) badM.add(p[8][k]); }
    if (raw.gh) for (const p of raw.gh.pillars || []) if (!matOk(p[2])) badM.add(p[2]);
    if (badM.size) out('WARN', 'smooth', `unknown material name(s) ${[...badM].join(', ')} (drawn as trim)`);
  }
  // the meshes
  R.mesh = [];
  for (const lod of [0, 1]) {
    const t = performance.now();
    let m;
    try { G.run(`SM_MESH.delete(${JSON.stringify(id + ':' + lod)})`); m = meshFor(id, lod); }
    catch (e) { out('FAIL', 'smooth', `LOD${lod} mesh build threw: ${e.message}`); continue; }
    const ms = performance.now() - t, P = m.positions, N = m.normals, I = m.indices;
    let nan = 0, badIdx = 0, degen = 0, zeroN = 0;
    for (let i = 0; i < P.length; i++) if (!Number.isFinite(P[i])) nan++;
    for (let i = 0; i < N.length; i += 3) { if (![N[i], N[i + 1], N[i + 2]].every(Number.isFinite)) nan++; else if (Math.hypot(N[i], N[i + 1], N[i + 2]) < 0.5) zeroN++; }
    for (let t3 = 0; t3 < I.length; t3 += 3) {
      const a = I[t3], b = I[t3 + 1], c = I[t3 + 2];
      if (a >= m.nVerts || b >= m.nVerts || c >= m.nVerts) { badIdx++; continue; }
      const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
      if (Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2 < 1e-9) degen++;
    }
    const lv = nan || badIdx ? 'FAIL' : degen || zeroN ? 'WARN' : 'PASS';
    out(lv, 'smooth', `LOD${lod}: ${m.nVerts} vertices, ${m.nTris} triangles, built in ${ms.toFixed(0)} ms${nan ? `, ${nan} NaN values` : ''}${badIdx ? `, ${badIdx} bad indices` : ''}${degen ? `, ${degen} degenerate triangles` : ''}${zeroN ? `, ${zeroN} zero normals` : ''}`);
    R.mesh[lod] = m;
  }
  const m = R.mesh[0];
  if (m && R.bb) {
    const bb = m.bbox, names = ['rear', 'front', 'left', 'right', 'bottom', 'top'];
    const ref = [R.dims.minU, R.dims.maxU, -R.dims.bodyHW, R.dims.bodyHW, null, R.dims.H], mw = R.dims.Wm / 2;
    const diffs = [];
    for (let k = 0; k < 6; k++) if (ref[k] != null) {
      let d = bb[k] - ref[k];
      if (k === 2 || k === 3) { const a = Math.abs(bb[k]); d = a < R.dims.bodyHW ? a - R.dims.bodyHW : a > mw ? a - mw : 0; }   // (anywhere from the body's side out to the mirrors)
      if (Math.abs(d) > 0.05) diffs.push(`${names[k]} ${d > 0 ? '+' : ''}${d.toFixed(2)}`);
    }
    out(diffs.length ? 'WARN' : 'PASS', 'smooth', `body box u ${bb[0].toFixed(2)} to ${bb[1].toFixed(2)}, v ${bb[2].toFixed(2)} to ${bb[3].toFixed(2)}, z ${bb[4].toFixed(2)} to ${bb[5].toFixed(2)}${diffs.length ? ' differs from the box model by more than 5 cm: ' + diffs.join(', ') : ', within 5 cm of the box model'}`);
  }
}

// ---------------------------------------------------------------------------------------------------------------

function drawSheets(id, R) {
  const car = R.car, sheets = [], gl = { tint: get('tint'), DECAL_LOOK: get('DECAL_LOOK'), BOOM_LOOK: get('BOOM_LOOK') };
  if (!R.parts || !R.parts.length || !R.bb) return sheets;
  const paint = opt.paint || car.paint || '#888888', pc = Object.assign(Object.create(car), { previewPaint: paint });
  const counts = R.list.reduce((a, x) => (a[x[0]] = (a[x[0]] || 0) + 1, a), {});
  const D = R.dims, sh = R.sh, axles = sh && !sh.noWheels ? sh.axles : null;
  const sub = `L ${D.L.toFixed(2)}  W ${D.W.toFixed(2)}${D.Wm > D.W + 0.01 ? ` (${D.Wm.toFixed(2)} MIRRORS)` : ''}  H ${D.H.toFixed(2)} M  |  WB ${R.wbm != null ? R.wbm.toFixed(2) : '-'} (CAR ${car.wb ?? '-'})  TRACK ${sh && sh.track ? (2 * sh.track).toFixed(2) : '-'}  TIRE R ${car.r ?? '-'}` +
    (car.dims ? `  |  DIMS ${car.dims.len ?? '-'} x ${car.dims.wid ?? '-'} x ${car.dims.hgt ?? '-'}` : '');
  const sub2 = `CHECKS: ${counts.FAIL || 0} FAIL, ${counts.WARN || 0} WARN, ${counts.PASS || 0} PASS  |  PAINT ${paint}  |  ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`, name = `${car.name || id} ${car.year || ''}`.trim();
  const issues = R.list.filter(x => x[0] === 'FAIL' || x[0] === 'WARN').map(x => [`${x[0]} ${x[1]}: ${x[2]}`, x[0] === 'FAIL' ? [190, 30, 20] : [150, 100, 0]]);
  // box sheet
  const boxNotes = [[`${R.parts.length} BOXES: ` + Object.entries(R.kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(' ')]];
  if (R.detail) boxNotes.push([`DETAIL ${R.detail.found.length}/${R.detail.items}. MISSING: ${R.detail.missing.join(', ') || 'nothing'}`, R.detail.missing.length ? [120, 60, 0] : [30, 110, 40]]);
  boxNotes.push([''], ...issues.filter(x => !/ smooth: /.test(x[0])));
  const bsc = boxScene(pc, R.parts, sh, gl);
  sheets.push({ name: `${id}-box.png`, img: contactSheet(bsc, R.bb, { title: `${id.toUpperCase()} - BOX MODEL - ${name}`, sub, sub2, notes: boxNotes, axles, r: car.r }, true) });
  // smooth sheet
  const m = R.mesh && R.mesh[0];
  if (opt.smooth && m) {
    const tab = get('smoothMatTable')(m.spec, { paint }), wm = get('smoothWheelMesh')(m.wheel.style, m.wheel.spokes, 0);
    const ssc = smoothScene(m, wm, car.r || 0.3, tab);
    const sn = [[`SMOOTH: ${car.smooth ? 'OWN PROFILE (car.smooth)' : 'WORKED OUT FROM THE BOXES (smoothFromShape)'}`], [`LOD0 ${m.nVerts} VERTS ${m.nTris} TRIS` + (R.mesh[1] ? `  |  LOD1 ${R.mesh[1].nVerts} VERTS ${R.mesh[1].nTris} TRIS` : '')],
      [`WHEELS: ${m.wheel.style.toUpperCase()}${m.wheel.style === 'alloy' ? ' ' + m.wheel.spokes + ' SPOKES' : ''}, HUB ${m.wheel.hub}`], [''], ...issues.filter(x => / smooth: /.test(x[0]))];
    sheets.push({ name: `${id}-smooth.png`, img: contactSheet(ssc, R.bb, { title: `${id.toUpperCase()} - SMOOTH MODEL - ${name}`, sub, sub2, notes: sn, axles, r: car.r }, false) });
  }
  return sheets;
}
