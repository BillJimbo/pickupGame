// Times cars with a scripted driver, without a browser: 0-30, 0-60, the quarter mile, the skidpad and a 60-0 stop.
//   node tools/drag-bench.mjs [<id>[:box] ...] [--root <folder>] [--json <file>] [--no-pad] [--trace] [--shard 1/4]
// With no ids it runs every car on its factory transmission, and again on each other transmission its maker offered (a
// torque-converter automatic, dual-clutch or CVT). --shard runs one part of the list, so several can run side by side. --root times another copy of the game (to compare before and after).
// The driver works the real pedals through physics(): a manual is launched off the clutch at whichever of a few launch
// revs is quickest, with the throttle eased to keep the driven tires near their best slip, and shifted flat out with a lift
// and the clutch; an automatic is held on the brake against its converter for a second and a half, then let go.
// Times are given twice: from the first movement, and with a one-foot rollout, which is how American magazines and drag
// strips time a car (the clock starts once it has rolled a foot, about 0.3 s later), so published figures need the second.
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';

const args = process.argv.slice(2), ids = [];
let root = join(dirname(fileURLToPath(import.meta.url)), '..'), json = null, pad = true, trace = false, shard = [1, 1];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--root') root = resolve(args[++i]);
  else if (args[i] === '--json') json = resolve(args[++i]);
  else if (args[i] === '--shard') shard = args[++i].split('/').map(Number);
  else if (args[i] === '--no-pad') pad = false;
  else if (args[i] === '--trace') trace = true;
  else ids.push(args[i]);
}
const { loadGame } = await import(pathToFileURL(join(root, 'tools/lib/game-data.mjs')).href);
const G = loadGame({ boot: true });
G.ctx.report = (...a) => console.log(...a);
G.run(`TT_MAP = 'strip'; LESSON = null;
const DT = 1 / 120;
// The same random numbers every time (the idle shake, clutch and road), so two runs can be compared
function seed(n) { let s = n; Math.random = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
function benchCar(id, box) {
  seed(7);
  for (const k of Object.keys(KEYS)) KEYS[k] = false;
  TOUCH.thr = TOUCH.brk = TOUCH.clu = TOUCH.st = 0;
  MODS[id] = {}; SETTINGS.gears = 'manual';
  if (box) MODS[id].box = box;
  if (id === 'semi379') MODS[id].trailer = false;   // bobtail
  chooseCar(id);
  // (one long flat straight with no edges)
  CFG.RW = 1e9; CFG.offMax = 1e9; S.traffic = [];
  S.engineOn = true; S.started = true; S.rpm = CFG.idle; S.temp = 90; S.x = -190; S.y = 0; S.h = 0;
}
// The revs a gear is held to: where the next one pulls as hard, or just short of the redline, where engTorque starts to fade out
function upAt(g) {
  const n = topGear(), top = CFG.redline - 100;
  if (g >= n) return 1e9;
  const drop = CFG.ratios[g + 1] / CFG.ratios[g];
  for (let r = CFG.redline * 0.5; r < top; r += 25) if (torqueCurve(r) * camAt(r) < torqueCurve(r * drop) * camAt(r * drop) * drop) return r;
  return top;
}
const camAt = r => { if (!CFG.cam) return 1; const k = S.camK; S.camK = CFG.cam.kind === 'vtec' && r > CFG.cam.rpm ? 1 : 0; const m = camMul(r); S.camK = k; return m; };
// The slip the driven tires grip hardest at, m/s
function bestSlip() {
  const w = CFG.wb, sh = CFG.drive === 'awd' ? 1 : CFG.drive === 'front' ? (CFG.b - 0.3 * (CFG.cgH ?? 0.8)) / w : (CFG.a + 0.5 * (CFG.cgH ?? 0.8)) / w;
  return CFG.muR * LONG_MU * (CFG.tractionMul || 1) * (typeof launchBite === 'function' ? launchBite() : 1) * CFG.mass * 9.81 * Math.max(0.1, sh) / CFG.Ks;
}
// (limit: the quickest quarter so far, a run past it is given up)
function dragRun(id, box, launch, tr, limit = 60) {
  benchCar(id, box);
  const man = !CFG.auto && !CFG.electric && !CFG.autoClutch, slip0 = bestSlip(), r = {}, bikeUp = CFG.wheelieA;
  const gate = () => { const over = S.ww - S.v - slip0 * 1.25; let k = clamp(1 - over / Math.max(0.6, slip0), 0.05, 1); if (bikeUp) k *= clamp(1 - (S.wh || 0) * 2.2 - Math.max(0, S.whV || 0) * 0.35, 0, 1); return k; };
  let idleN = 0, up = 0, lim = CFG.limiter === false ? CFG.float : CFG.redline;
  if (man) {
    S.gear = 1; S.clutch = 1; TOUCH.clu = 1;
    for (let i = 0; i < 360; i++) { TOUCH.thr = clamp((launch - S.rpm) / 400 + (launch - CFG.idle) / (lim - CFG.idle), 0, 1); physics(DT); }
    up = upAt(1);
  } else if (CFG.electric) { S.gear = 1; TOUCH.brk = 1; for (let i = 0; i < 60; i++) physics(DT); }
  else { shift(1); TOUCH.brk = 1; for (let i = 0; i < 180; i++) { TOUCH.thr = CFG.autoClutch ? 0 : S.ww - S.v > slip0 ? 0 : 1; physics(DT); } }
  TOUCH.brk = 0; S.brake = 0;
  const x0 = S.x; let t = 0, ph = 0, tRoll = null, shifts = 0, moved = false;
  while (t < limit) {
    if (man) {
      if (ph === 0) {
        // Off the line: the clutch fed out to hold the launch revs until the wheels catch up with the engine
        const wheel = Math.max(0, S.ww) / CFG.r * gearRatio() * 30 / Math.PI;
        const e = wheel > Math.min(launch, S.rpm) * 0.93 ? 1 : clamp(0.55 + (S.rpm - launch) / 700, 0.12, 1);
        TOUCH.clu = e >= 1 ? 0 : 0.85 - 0.3 * e; TOUCH.thr = gate();
        if (S.rpm >= up && S.gear < topGear() && S.clutch < 0.3 && S.ww - S.v < Math.max(3, slip0 * 2)) ph = 1;
      }
      if (ph === 1) { TOUCH.clu = 1; TOUCH.thr = S.clutch > 0.45 ? 0 : 1; if (S.clutch >= 0.8) { shift(S.gear + 1); S.lurchG = 0; shifts++; ph = 2; } }
      else if (ph === 2) { TOUCH.clu = 0; TOUCH.thr = S.clutch < 0.8 ? gate() : 0; if (S.clutch < 0.2) { ph = 0; up = upAt(S.gear); } }
    } else {
      TOUCH.thr = gate();
      if (CFG.autoClutch && S.rpm > upAt(S.gear) && S.gear < topGear() && !(S.shiftT > 0)) shift(S.gear + 1);
    }
    physics(DT);
    if (moved || (moved = S.v > 0.05)) t += DT;   // (the clock starts when the car first moves)
    else if (++idleN > 1200) break;
    const d = S.x - x0;
    if (tr && Math.round(t * 120) % 12 === 0) report([t.toFixed(1), 'v ' + (S.v * 2.23694).toFixed(1), 'g ' + (CFG.auto ? S.agear : S.gear), 'rpm ' + Math.round(S.rpm), 'thr ' + S.thr.toFixed(2), 'clu ' + S.clutch.toFixed(2), 'boost ' + (S.boost || 0).toFixed(2), 'slip ' + (S.ww - S.v).toFixed(1), 'ax ' + S.ax.toFixed(2)].join('  '));
    if (tRoll === null && d >= 0.3048) tRoll = t;
    if (!r.t30 && S.v >= 13.411) r.t30 = t;
    if (!r.t60 && S.v >= 26.822) { r.t60 = t; r.r60 = t - tRoll; }
    if (!r.q && d >= 402.336) { r.q = t; }
    if (d >= 402.336 + 0.3048) { r.rq = t - tRoll; r.trap = S.v * 2.23694; if (r.t60 || t > 24) break; }
    if (S.dead) { r.dead = true; break; }
  }
  r.launch = launch; r.shifts = shifts;
  return r;
}
function bestDrag(id, box) {
  benchCar(id, box);
  if (CFG.auto || CFG.electric || CFG.autoClutch) return dragRun(id, box, 0);
  const top = CFG.redline, idle = CFG.idle; let best = null;
  for (const k of [0.3, 0.42, 0.54, 0.66, 0.78, 0.9]) { const r = dragRun(id, box, idle + (top - idle) * k, false, best ? best.q + 0.35 : 60); if (r.q && (!best || r.q < best.q)) best = r; }
  return best || {};
}
// A 61 m circle, the speed raised slowly: the highest cornering force held steadily with the tail in line
function skidpad(id, box) {
  benchCar(id, box);
  const R = 61, man = !CFG.auto && !CFG.electric && !CFG.autoClutch; S.x = 0; S.y = 0;
  let v0 = 0.8 * Math.sqrt(0.7 * CFG.muR * 9.81 * R), best = 0, avg = 0;   // (starting well inside the limit)
  S.v = S.ww = v0; S.gear = 1;
  if (man || CFG.autoClutch) for (let g = 1; g <= topGear(); g++) { S.gear = g; if (rpmInGear(g) * 23 / v0 < CFG.redline * 0.85) break; }
  S.rpm = clamp(rpmInGear(CFG.auto ? 1 : S.gear), CFG.idle, CFG.redline);
  let hold = 0.3, st = 0;
  for (let i = 0; i < 120 * 75; i++) {
    const want = Math.min(v0 + i / 120 * 0.2, 60), dx = S.x, dy = S.y - R, rad = Math.hypot(dx, dy), head = Math.atan2(dy, dx) + Math.PI / 2;
    let he = head - S.h - Math.atan2(S.vy, Math.max(1, S.v)); he = Math.atan2(Math.sin(he), Math.cos(he));
    st = clamp(CFG.wb / R + 1.6 * he + 0.06 * (rad - R) + S.steerI, -0.5, 0.5);
    S.steerI = clamp((S.steerI || 0) + (0.05 * (rad - R) + 0.3 * he) * DT, -0.3, 0.3);
    if (!Number.isFinite(st)) st = CFG.wb / R;
    TOUCH.st = clamp(st / 0.5, -1, 1);
    hold = clamp(hold + (want - S.v) * 0.8 * DT, 0, 1); TOUCH.thr = clamp(hold + (want - S.v) * 0.5, 0, 1);
    physics(DT);
    avg += (Math.abs(S.v * S.r) / 9.81 - avg) * DT / 0.8;
    const beta = Math.abs(Math.atan2(S.vy - CFG.b * S.r, Math.max(1, S.v)));
    if (i > 240 && beta < 0.122 && Math.abs(rad - R) < 2) best = Math.max(best, avg);
    if (Math.abs(rad - R) > 12) break;
  }
  return best;
}
function stop60(id, box) {
  benchCar(id, box);
  S.v = S.ww = 26.822; S.gear = 0; const x0 = S.x; TOUCH.brk = 1; let t = 0;
  while (S.v > 0.05 && t < 20) { physics(DT); t += DT; }
  return (S.x - x0) * 3.28084;
}
function benchBoxes(id) { return boxesFor(id).filter(b => b === factoryBox(id) || b === 'auto' || b === 'dct' || b === 'cvt'); }`);
const noDrag = ['horse', 'buggy', 'boom', 'trailer53'];
const all = G.run(`Object.keys(CARS).filter(k => ROSTER.some(r => r.body === k))`);
const jobs = [];
for (const s of ids.length ? ids : [...all]) {
  const [id, b] = s.split(':');
  if (noDrag.includes(id)) continue;
  for (const box of b ? [b] : [...G.run(`benchBoxes(${JSON.stringify(id)})`)]) jobs.push([id, box]);
}
const out = {}, f = (x, n = 2) => x == null ? '-' : x.toFixed(n);
console.log('car'.padEnd(14) + 'box'.padEnd(8) + '0-30   0-60   1/4 mi   |rollout 0-60   1/4 mi @ mph    skidpad  60-0 ft');
for (const [n, [id, box]] of jobs.entries()) {
  if (n % shard[1] !== shard[0] - 1) continue;
  const a = JSON.stringify(id) + ',' + JSON.stringify(box), r = G.run(`bestDrag(${a})`);
  if (trace) G.run(`dragRun(${a}, ${r.launch || 0}, true)`);
  const g = pad ? G.run(`skidpad(${a})`) : null, st = pad ? G.run(`stop60(${a})`) : null;
  out[id + ':' + box] = { t30: r.t30, t60: r.t60, q: r.q, r60: r.r60, rq: r.rq, trap: r.trap, launch: r.launch, dead: r.dead, pad: g, stop: st };
  console.log(id.padEnd(14) + box.padEnd(8) + [f(r.t30), f(r.t60), f(r.q)].map(s => s.padEnd(7)).join('') + '  |' + f(r.r60).padEnd(15) + (f(r.rq) + ' @ ' + f(r.trap, 0)).padEnd(17) + f(g, 3).padEnd(9) + f(st, 1) + (r.dead ? '  ENGINE DIED' : ''));
}
if (json) writeFileSync(json, JSON.stringify(out, null, 1));
