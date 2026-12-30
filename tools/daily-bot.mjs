// The scripted driver behind the daily challenge's medal times (371-daily.js; the days are laid out by daily-bake.mjs).
//   node tools/daily-bot.mjs <car>:<map>[:laps[:tod[:wx[:kit]]]] ...     times those runs and says how each went
// It drives the real physics with the real pedals and wheel, along the game's own racing line at the speeds that line is
// colored for (racingEnvelope: about 70% of the grip in a bend, 80% of the braking), with the auto clutch and automatic
// shifting on. That is a tidy lap rather than a perfect one, which is what a medal should be measured against.
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
// (BOT, below, can also be pasted into the page: botDrive drives the run that is on)
import vm from 'node:vm';
import { ROOT, stubGlobals } from './lib/game-data.mjs';

export const BOT = `
function botSeed(n) { let s = n; Math.random = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
// One run. pace: how much of the line's speed it uses. Gives {t, laps, off (seconds off the road), pen, ideal} or {fail}
function botRun(d, pace) {
  botSeed(7);
  for (const k in KEYS) KEYS[k] = false;
  TOUCH.thr = TOUCH.brk = TOUCH.clu = TOUCH.st = 0; THR_HOLD = CLU_HOLD = null;
  LESSON = null; CAREER_CAR = null; RACE = null; MP = false; MP_RACE = null; GHOST_RACE = false; SHOWCASE = false; EVT = -1;
  DAILY = Object.assign({day: '2000-01-01', tod: 'day', wx: 'dry', kit: '-', sec: 0, ghost: null}, d); DAILY.mods = DAILY_KITS[DAILY.kit];
  chooseCar(d.car);
  RX.armed = true; RX.t = -1.5;
  return botDrive(d, pace);
}
function botDrive(d, pace) {
  const DT = 1 / 120, R = cutRef(), at = i => R.loop ? ((i % R.n) + R.n) % R.n : clamp(i, 0, R.n - 1);
  const u0 = ROUTE_OPEN ? RX.u0 : -9, u1 = ROUTE_OPEN ? RX.uEnd : RX.target, ideal = courseTime(R, u0, u1, 1).t;
  const limit = ideal * 1.3 + 10;   // (no medal time comes from a run gone wrong: given up at once)
   let off = 0, still = 0, tips = 0;
  const wb = CFG.wb;
  while (RX.done === null && RX.t < limit) {
    const v = Math.max(0, S.v), u = nearestArc(S.x, S.y), i0 = Math.round(u / R.ds);
    const Ld = clamp((CFG.trikeTips ? 5 : 4) + v * 0.42, 5, 40), k = at(i0 + Math.round(Ld / R.ds));
    const dx = RL.X[k] - S.x, dy = RL.Y[k] - S.y, dist = Math.hypot(dx, dy), al = wrapA(Math.atan2(dy, dx) - S.h - Math.atan2(S.vy, Math.max(3, v)));
    // the wheel: the arc that meets the line there, plus what the tires slip
    const kap = 2 * Math.sin(al) / Math.max(3, dist), ay = kap * v * v, slide = Math.atan2(S.vy - CFG.b * S.r, Math.max(3, v));
    // (and into a slide: the wheels go where the car is going, and against a turn that is faster than the one asked for)
    const want = Math.atan(wb * kap) + ay * 0.004 + (CFG.trikeTips ? 0 : Math.sign(slide) * Math.max(0, Math.abs(slide) - 0.05) * 1.1 + clamp((kap * v - S.r) * 0.12, -0.12, 0.12));
    if (CARS[d.car].shape && CARS[d.car].shape.bike) { const most = Math.min(0.5, wb * (9.81 * CFG.muR * surfGrip()) / Math.max(1, v * v) + 0.034 * CFG.muR); TOUCH.st = clamp(want / most, -1, 1); }
    else if (CFG.trikeTips) TOUCH.st = clamp(want / (0.5 / (1 + v / 10)), -1, 1);
    else TOUCH.st = clamp(want / 0.5, -1, 1);
    if (Math.abs(TOUCH.st) < 0.004) TOUCH.st = 0;
    // the pedals: the slowest the line asks for between here and a third of a second on
    let e = 99; for (let j = 0; j <= Math.ceil(v * 0.3 / R.ds) + 1; j++) e = Math.min(e, R.F[at(i0 + j)]);
    e *= pace; const err = Math.abs(al) > 0.9 ? 4 - v : e - v;
    const slip = Math.abs(S.ww - S.v), use = Math.min(1, Math.abs(S.v * S.r) / (R.lim.lat / 0.68));
    TOUCH.thr = err > 0 ? clamp(err * 0.7, 0, 1) * clamp(1.6 - slip / 2.2, 0.12, 1) * (use > 0.75 ? clamp(1 - (use - 0.75) * 2.2, 0.25, 1) : 1) : err > -0.4 ? 0.25 : 0;
    if (Math.abs(slide) > 0.09) TOUCH.thr = Math.min(TOUCH.thr, 0.25);
    if (CFG.wheelieA) TOUCH.thr *= clamp(1 - (S.wh || 0) * 2.5, 0, 1);
    TOUCH.brk = err < -0.6 ? clamp(-err * 0.35, 0, 0.85) : 0;
    if (RX.t < 0) { TOUCH.thr = CFG.auto || CFG.electric || CFG.autoClutch ? 0 : 0.4; TOUCH.brk = 0; }
    else if (S.gear === 0) shift(1);
    physics(DT); eventTick(DT);
    if (!Number.isFinite(S.v)) return {fail: 'nan'};
    if (S.off && (off += DT) > 3) return {fail: 'off the road ' + Math.round(RX.prog / RX.target * 100) + '%', ideal, off};
    if (S.tip || S.dead) tips += DT;
    still = RX.t > 5 && Math.hypot(S.v, S.vy) < 0.6 ? still + DT : 0;
    if (still > 3) return {fail: 'stuck ' + Math.round(RX.prog / RX.target * 100) + '%', ideal, off};
  }
  if (RX.done === null) return {fail: 'slow ' + Math.round(RX.prog / RX.target * 100) + '%', ideal, off};
  return {t: RX.done, off, pen: RX.pen || 0, tips, ideal};
}
// A driver who has had a few goes at it: a little quicker than the line if that stays on the road, else as fast as does
function botBest(d) {
  let best = null, why = '';
  for (const p of [1.05, 1, 0.94]) {
    const r = botRun(d, p);
    if (r.fail) { why = r.fail; continue; }
    if (!best || r.t < best.t) best = Object.assign(r, {p});
    if (r.off < 0.5 && !r.pen && !r.tips) break;
  }
  return best || {fail: why};
}`;
export function loadBot() {
  // (the built page's one script, so build first)
  // It runs in this process's own global scope: in a context of its own every use of Math is several times slower.
  const ctx = globalThis, g = stubGlobals(), html = readFileSync(ROOT + '/index.html', 'utf8'), a = html.indexOf('>', html.indexOf('<script id="game"')) + 1;
  const G = { ctx, run: code => new vm.Script(code, { filename: 'game' }).runInThisContext() };
  for (const k of Object.keys(g)) if (!['window', 'self', 'globalThis', 'console', 'performance', 'structuredClone', 'atob', 'btoa', 'TextEncoder', 'TextDecoder', 'queueMicrotask'].includes(k)) Object.defineProperty(ctx, k, { value: g[k], writable: true, configurable: true });
  ctx.window = ctx.self = ctx;
  G.run(html.slice(a, html.indexOf('</script>', a)));
  globalThis.report = (...a) => console.log(...a);
  G.run("SETTINGS.gears = 'auto';" + BOT);
  return G;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const G = loadBot();
  for (const a of process.argv.slice(2)) {
    const [car, map, laps = 1, tod = 'day', wx = 'dry', kit = '-'] = a.split(':'), t0 = Date.now();
    const r = JSON.parse(G.run(`JSON.stringify(botBest(${JSON.stringify({ car, map, laps: +laps, tod, wx, kit })}))`));
    console.log(a.padEnd(34), r.fail ? 'FAILED: ' + r.fail : `${r.t.toFixed(1)} s, line ${r.ideal.toFixed(1)}, off ${r.off.toFixed(1)}, cuts ${r.pen.toFixed(1)}, tipped ${r.tips.toFixed(1)}, pace ${r.p}`, ` (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  }
}
