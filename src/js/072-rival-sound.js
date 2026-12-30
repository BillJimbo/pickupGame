/* ---------- the other cars' sound: rivals, traffic, police, ghosts and other players ---------- */
// Every engine you hear on another car is the game's own modeled engine (makeEngineDSP, 070), but not run live: each kind
// of engine is run once, off to the side, and kept as a "bank" of short loops, one every 22% of revs from idle to redline,
// each in two takes (on the gas, off it). Playing loops costs next to nothing, so a pack of cars is as cheap as one
// oscillator each, and they keep the real thing's firing order, pipes and roughness. A voice (rvVoice) plays the loop
// nearest the car's revs, bent to the exact revs, with the tires' roar under it, through one filter and a panner:
//   loop -> on / off the gas -> engine level \
//                              tire noise  -> distance filter -> distance gain -> pan -> RV.bus -> limiter -> AU.master
// The revs and gears are worked out from how the car moves (rvDrive): the game's other cars only have a speed.
// Only the nearest few get a voice (rvMax), and a voice exists only while its car is heard: rivalSound(), called from
// updateAudio every frame, builds and fades them. When nothing should sound, there is nothing running.
const RV = {v: [], mem: new WeakMap(), banks: new Map(), jobs: 0, bus: null, c: null, last: 0, lvx: 0, lvy: 0, px: 0, py: 0, info: new Map(), worker: undefined, slow: null, n: 0};
const RV_SR = 22050, RV_STEP = 1.22, RV_SOUND = 290;   // the loops' sample rate; the revs between loops; the speed of sound (a touch under the real 343, so a pass is plain to hear)
SETTINGS.rivalVol ??= 60;   // Settings > Sound > Other cars (older saves have none)
const rvLow = () => LOWG() || TOUCH_DEV;
function rvMax() { return rvLow() ? 3 : 5; }
const rvVol = () => Math.pow(clamp(SETTINGS.rivalVol, 0, 100) / 60, 1.3);
// The kinds of car: g how loud the engine is, tire the tires' share, far how far it carries (m), up where it changes up
// (share of the way from idle to redline; null: by how hard it is being driven), shift how long a change takes (s), ex the
// exhaust stage (ESL_EXHAUST)
const RV_KIND = {
  race:    {g: 1,    tire: 0.32, far: 260, up: 0.93, shift: 0.17, ex: 1},
  lap:     {g: 0.75, tire: 0.36, far: 240, up: 0.86, shift: 0.22, ex: 1},
  net:     {g: 0.95, tire: 0.36, far: 240, up: null, shift: 0.24, ex: 0},
  cop:     {g: 0.8,  tire: 0.45, far: 200, up: 0.8,  shift: 0.3,  ex: 0},
  ghost:   {g: 0.42, tire: 0.14, far: 150, up: null, shift: 0.22, ex: 0},
  traffic: {g: 0.4,  tire: 0.62, far: 130, up: 0.36, shift: 0.42, ex: 0}
};

/* ---------- the banks: each kind of engine run once and kept as loops ---------- */
// A generator (so the page can do it a little at a time if it has no worker), with everything it needs inside it: it is
// copied into the worker as text. job: {p (the engine's parameters), sr, rpms, ev}. Returns {sr, pts: [{rpm, on, off}], gain}.
function* rvRender(DSP, job) {
  const sr = job.sr, pts = [], Q = 64;
  let d = null, L = null, R = null, steps = 0;
  const run = function* (n, out) {   // n samples of the engine, kept in out if given
    for (let i = 0; i < n; i += Q) {
      const m = Math.min(Q, n - i); d.process(L, R, m);
      if (out) for (let j = 0; j < m; j++) out[i + j] = (L[j] + R[j]) * 0.5;
      if (++steps % 24 === 0) yield;
    }
  };
  if (!job.ev) {
    d = new DSP(sr); d.post = () => {}; L = new Float32Array(Q); R = new Float32Array(Q);
    d.message({type: 'params', p: job.p});
  }
  for (const want of job.rpms) {
    // a whole number of engine cycles (two turns), and a whole number of samples, so the loop's end meets its start
    const cyc = Math.max(4, Math.ceil((want < 1500 ? 1.7 : 1.15) * want / 120)), n = Math.round(cyc * 120 / want * sr), rpm = cyc * 120 * sr / n, xf = Math.round(0.045 * sr);
    const P = {rpm};
    for (const load of [0.85, 0.07]) {
      const rec = new Float32Array(n + xf);
      if (job.ev) {
        // An electric motor: the reduction gears' mesh and the inverter's note, each wavering in level on its own, with a
        // little breath of noise round them so it is never a bare tone
        const w = rpm / 60 * 2 * Math.PI / sr, amp = load > 0.5 ? 1 : 0.45, H = [[5, 0.05], [7.5, 0.028], [12, 0.012], [1, 0.03]];
        for (const [h, a] of H) {
          const k = [0, 1, 2].map(j => [Math.PI * 2 * (j + 1) / n, Math.random() * 6.28]), ph = Math.random() * 6.28; let nz = 0;
          for (let i = 0; i < n + xf; i++) {
            nz += 0.02 * (Math.random() * 2 - 1 - nz);
            rec[i] += amp * a * Math.sin(w * h * i + ph + nz * 2) * (1 + 0.16 * (Math.sin(k[0][0] * i + k[0][1]) + Math.sin(k[1][0] * i + k[1][1]) + Math.sin(k[2][0] * i + k[2][1])) + nz * 2);
          }
        }
        yield;
      } else {
        d.message({type: 'ctl', mode: 'ext', rpmT: rpm, loadT: load, cutExt: false, boostExt: job.p.turbo ? (load > 0.5 ? 0.8 : 0) : 0, off: false, missExt: 0, keyOn: false, fireOk: false, crankLoad: 0, mic: 'exhaust'});
        yield* run(Math.round((pts.length || P.on ? 0.4 : 1.4) * sr), null);
        const cy = job.p.lay.cycle || 720, at = ((d.crank % cy) + cy) % cy, turn = cy / 360 * 60 / rpm * sr;   // on to the start of a cycle, so both takes and every loop start at the same place in it
        yield* run(Math.round((1 - at / cy) * turn), null);
        yield* run(n + xf, rec);
      }
      const o = rec.slice(0, n);
      for (let i = 0; i < xf; i++) { const k = i / xf; o[i] = rec[i] * k + rec[n + i] * (1 - k); }
      let dc = 0; for (let i = 0; i < n; i++) dc += o[i]; dc /= n; for (let i = 0; i < n; i++) o[i] -= dc;
      P[load > 0.5 ? 'on' : 'off'] = o;
    }
    pts.push(P);
  }
  // Every kind of engine about as loud as the next: its loops on the gas, half by plain level and half as the ear hears it
  // (which discounts the bass)
  const lv = pts.map(q => {
    const a1 = Math.exp(-2 * Math.PI * 108 / sr), a2 = Math.exp(-2 * Math.PI * 738 / sr); let x1 = 0, y1 = 0, y2 = 0, s = 0, z = 0;
    for (const x of q.on) { const h1 = a1 * (y1 + x - x1); const h2 = a2 * (y2 + h1 - y1); x1 = x; y1 = h1; y2 = h2; s += x * x; z += h2 * h2; }
    return Math.sqrt(Math.sqrt(s / q.on.length) * Math.sqrt(z / q.on.length) * 1.26);
  }).sort((a, b) => a - b), mid = lv[lv.length >> 1] || 1;
  return {sr, pts, gain: job.ev ? 1 : Math.min(2.6, Math.max(0.4, 0.085 / mid))};
}
function rvBankWorker() {   // the worker, or null where the page may not have one
  if (RV.worker !== undefined) return RV.worker;
  try {
    const src = `${makeEngineDSP.toString()}
const DSP = makeEngineDSP();
${rvRender.toString()}
onmessage = e => { const it = rvRender(DSP, e.data.job); let r; do r = it.next(); while (!r.done); const b = []; for (const q of r.value.pts) b.push(q.on.buffer, q.off.buffer); postMessage({key: e.data.key, out: r.value}, b); };`;
    const w = new Worker(URL.createObjectURL(new Blob([src], {type: 'application/javascript'})));
    w.onmessage = e => rvBankIn(e.data.key, e.data.out);
    w.onerror = () => { RV.worker = null; RV.jobs = 0; for (const [k, B] of RV.banks) if (!B.pts) RV.banks.delete(k); };   // (asked for again, and made on the page)
    RV.worker = w;
  } catch (e) { RV.worker = null; }
  return RV.worker;
}
function rvBankIn(key, out) {
  RV.jobs = Math.max(0, RV.jobs - 1);
  const B = RV.banks.get(key); if (!B || !AU) return;
  B.gain = out.gain;
  B.pts = out.pts.map(q => { const b = AU.c.createBuffer(2, q.on.length, out.sr); b.copyToChannel(q.on, 0); b.copyToChannel(q.off, 1); return {rpm: q.rpm, buf: b}; });
}
// The bank for an engine: null until it is ready (asked for the first time it is wanted, two at a time at most)
function rvBank(I) {
  let B = RV.banks.get(I.key);
  if (B) { B.used = RV.n; return B.pts ? B : null; }
  if (RV.jobs >= (rvBankWorker() ? 2 : 1)) return null;
  const max = rvLow() ? 7 : 14;
  if (RV.banks.size >= max) {   // the one unheard for longest makes room
    let old = null; for (const [k, b] of RV.banks) if (b.pts && !RV.v.some(V => V.bank === b) && (!old || b.used < old[1].used)) old = [k, b];
    if (old) RV.banks.delete(old[0]);
  }
  const rpms = []; for (let r = I.lo; r < I.hi * RV_STEP ** 0.4; r *= RV_STEP) rpms.push(r);
  const job = {p: I.p, sr: RV_SR, rpms, ev: I.ev};
  B = {pts: null, gain: 1, used: RV.n}; RV.banks.set(I.key, B); RV.jobs++;
  if (RV.worker) RV.worker.postMessage({key: I.key, job}); else RV.slow = {key: I.key, it: rvRender(RV.dsp || (RV.dsp = makeEngineDSP()), job)};
  return null;
}
function rvSlowStep() {   // no worker: a few milliseconds of it each frame
  const J = RV.slow; if (!J) return;
  const t0 = performance.now(); let r;
  do r = J.it.next(); while (!r.done && performance.now() - t0 < 3);
  if (r.done) { RV.slow = null; rvBankIn(J.key, r.value); }
}
// What a car's sound needs, from its own data (with a swapped engine if it has one), worked out once per car
function rvInfo(body, eng, ex) {
  const id = body + '|' + (eng || '') + '|' + ex; let I = RV.info.get(id);
  if (I !== undefined) return I;
  const C = effCar(body, eng);
  if (!C || !C.ratios) { RV.info.set(id, null); return null; }
  const gears = Object.keys(C.ratios).map(Number).filter(g => g > 0).sort((a, b) => a - b).map(g => C.ratios[g]);
  I = {C, gears, k: 60 / (2 * Math.PI) * C.fd / (C.r || 0.3), idle: C.idle || 800, red: C.redline || 6000, kg: C.mass || 1300, P: (C.hp || 100) * 745.7 * 0.64, ev: !!C.electric, horse: C.horse || null,
    bike: !!(C.shape && C.shape.bike), quick: C.dct ? 0.08 : C.auto ? 0.32 : 0, cvt: !!C.cvt, lvl: 1};
  if (I.horse) { RV.info.set(id, I); return I; }
  if (I.ev) { I.key = 'ev'; I.lo = 700; I.hi = 16000; I.p = null; I.lvl = 0.75; }
  else {
    const key = eng && ENGINES[eng] ? eng : body, pk = eslPresetFor(key, {cyl: C.cyl, diesel: C.diesel, redline: C.redline, fuel: C.fuel, turbo: C.stockTurbo, body}), pr = ESL_PRESETS[pk], X = ESL_EXHAUST[clamp(ex, 0, 3)];
    const flat = pk === 'v6' && (SOUND[key] || SOUND[body] || {}).pk1 === VOICE.flat6.pk1;
    const p = Object.assign({}, ESL_DEF, pr, flat ? {runner: 0.38, tail: 0.9, muffler: 0.42, bright: 1.25, pulse: 80, tick: 0.55, mixMech: 0.9} : {}); p.lay = ESL_LAYOUTS[p.layout];
    p.turbo = C.stockTurbo ? Math.max(pr.turbo || 0, 0.4) * 0.5 : 0; p.bov = 'none'; p.crackle = 0;   // (half the whistle: a loop of it would nag; no pops, which would repeat)
    p.muffler = Math.max(X.mufMin, p.muffler * X.muf); p.chamber *= X.cham; p.bright *= X.bright; p.pulse *= X.pulse; p.tail *= X.tail; p.mixEx = (p.mixEx ?? 1) * X.mixEx;
    I.lo = Math.max(450, Math.min(I.idle, p.idle) * 0.98); I.hi = Math.ceil(I.red / 1000) * 1000; p.redline = Math.max(p.redline, I.red);
    I.p = p; I.key = [pk + (flat ? 'F' : ''), clamp(ex, 0, 3), p.turbo.toFixed(2), Math.round(I.lo / 100), I.hi].join('|');
    I.lvl = C.diesel ? (I.kg > 6000 ? 1.3 : 1.1) : (C.cyl || 4) >= 8 ? 1.15 : (C.cyl || 4) <= 3 && !I.bike ? 0.85 : 1;
  }
  RV.info.set(id, I); return I;
}

/* ---------- the revs, worked out from how the car moves ---------- */
// m: what is remembered about one car: v its speed, a how hard it is speeding up, gear, rpm, load (0 to 1), eff (how hard
// it has been driven lately), sh (time left in a gear change). grid: held at the start line, waiting for green.
function rvDrive(m, I, K, v, dt, grid) {
  const a0 = clamp((v - m.v) / dt, -14, 14); m.v = v; m.a += (a0 - m.a) * (1 - Math.exp(-dt / 0.2));
  const most = Math.max(0.6, Math.min(I.P / (I.kg * Math.max(v, 3)), 7));
  let load = m.a < -0.5 ? 0 : clamp((m.a + 0.14 + 0.0004 * v * v) / most, 0, 1);
  if (K.up > 0.8 && v > 3 && (m.a > 0.25 || v > 25 && m.a > -0.15)) load = Math.max(load, 0.75);   // (a racer is flat out or on the brakes)
  m.eff += (load - m.eff) * (1 - Math.exp(-dt / 1.4));
  const span = I.red - I.idle, up = I.idle + span * (K.up ?? 0.45 + 0.48 * m.eff) * (I.C.diesel && K.up !== null && K.up < 0.5 ? 1.25 : 1), at = g => v * I.k * I.gears[g];
  const top = I.gears.length - 1;
  if (m.gear < 0) { m.gear = 0; while (m.gear < top && at(m.gear) > up * 0.8) m.gear++; m.rpm = Math.max(I.idle, at(m.gear)); }   // (first heard: whatever gear suits its speed)
  m.sh = Math.max(0, m.sh - dt); m.since += dt;
  if (m.sh <= 0 && m.since > (K.up > 0.8 ? 0.35 : 0.9)) {
    const r = at(m.gear), low = m.gear > 0 ? at(m.gear - 1) : 1e9;
    if (r > up && m.gear < top) { m.gear++; m.sh = I.quick || (I.bike ? 0.1 : K.shift); m.since = 0; }
    else if (low < up * 0.78 && (r < I.idle * 1.45 || (K.up === null || K.up > 0.5) && (m.a < -1.5 || r < up * 0.52))) { m.gear--; m.sh = (I.quick || K.shift) * 0.7; m.since = 0; }
  }
  if (m.sh > 0) load = 0;
  let tgt = Math.max(I.idle, at(m.gear));
  if (I.ev) tgt = at(m.gear);
  else if (I.cvt && v > 2) tgt = clamp(I.idle + span * (0.12 + 0.7 * load), Math.min(at(top), I.red), Math.max(at(0), I.idle * 1.3));
  else if (at(m.gear) < I.idle * 1.8 && load > 0.1 && m.gear === 0) tgt = Math.max(tgt, I.idle + span * load * (K.up > 0.8 ? 0.55 : 0.22));   // pulling away: the clutch slipping
  if (grid && !I.ev) {   // on the grid: idling, with a stab of the gas now and then
    m.bt = (m.bt ?? Math.random()) - dt;
    if (m.bt < 0) { m.bt = 0.45 + Math.random() * 1.5; m.bl = 0.12 + Math.random() * 0.2; m.bk = 0.2 + Math.random() * 0.4; }
    if ((m.bl = (m.bl || 0) - dt) > 0) { load = 0.8; tgt = I.idle + span * m.bk; } else { load = 0; tgt = I.idle; }
  }
  const tau = grid ? (tgt > m.rpm ? 0.13 : 0.3) : m.sh > 0 || m.since < 0.3 ? (I.quick > 0.2 ? 0.13 : 0.07) : 0.05;
  m.rpm += (Math.min(tgt, I.red * 1.01) - m.rpm) * (1 - Math.exp(-dt / tau));
  m.load += (load - m.load) * (1 - Math.exp(-dt / 0.06));
}

/* ---------- the voices ---------- */
// The tires' roar, the same loop for every car: noise shaped like a tire on asphalt heard from the roadside (most of it
// from 300 to 1,200 Hz, little hiss), swelling and ebbing a little
function rvTireBuffer(c) {
  if (RV.tire && RV.tireC === c) return RV.tire;
  const sr = RV_SR, n = sr * 3, xf = 4000, x = new Float32Array(n + xf), b = c.createBuffer(1, n, sr), o = b.getChannelData(0), f = q => 1 - Math.exp(-2 * Math.PI * q / sr), a1 = f(950), a2 = f(2600), a3 = f(170);
  let y1 = 0, y2 = 0, y3 = 0, s = 0;
  for (let i = 0; i < n + xf; i++) { const w = Math.random() * 2 - 1; y1 += a1 * (w - y1); y2 += a2 * (y1 - y2); y3 += a3 * (y2 - y3); x[i] = (y2 - y3) * (1 + 0.12 * Math.sin(i / sr * 6.9 * 2) + 0.1 * Math.sin(i / sr * 17.1)); }
  for (let i = 0; i < n; i++) { const k = i / xf; o[i] = i < xf ? x[i] * Math.sqrt(k) + x[n + i] * Math.sqrt(1 - k) : x[i]; s += o[i] * o[i]; }
  s = 0.1 / Math.sqrt(s / n); for (let i = 0; i < n; i++) o[i] *= s;
  RV.tireC = c; return RV.tire = b;
}
// A hoof coming down (three takes each on pavement and dirt), or Boom's light foot: a thud, with a clack on the pavement
function rvHoof(c, paved, biped) {
  if (!RV.hoof || RV.hoofC !== c) { RV.hoof = {}; RV.hoofC = c; }
  const k = (paved ? 'p' : 'd') + (biped ? 'b' : '') + Math.floor(Math.random() * 3);
  if (RV.hoof[k]) return RV.hoof[k];
  const sr = c.sampleRate, n = Math.floor(sr * 0.13), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), f0 = (biped ? 280 : 165) * (0.9 + Math.random() * 0.2), fc = (biped ? 2600 : 1500) * (0.85 + Math.random() * 0.3), w = 2 * Math.PI * fc / sr, r = Math.exp(-Math.PI * fc / 3.2 / sr);
  let ph = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr; ph += 2 * Math.PI * f0 * (0.42 + 0.58 * Math.exp(-t / 0.03)) / sr;
    const x = (Math.random() * 2 - 1) * Math.exp(-t / 0.005) * 0.3, y = x + 2 * r * Math.cos(w) * y1 - r * r * y2; y2 = y1; y1 = y;
    d[i] = Math.min(1, t / 0.0015) * (Math.sin(ph) * 0.5 * Math.exp(-t / 0.028) + y * (paved ? 0.32 : 0.05) * (biped ? 0.5 : 1)) * Math.min(1, (n - i) / 200);
  }
  return RV.hoof[k] = b;
}
function rvBus(c) {
  if (RV.bus && RV.c === c) return RV.bus;
  // Everyone together through a gentle limiter, so a pack at close quarters never shouts over your own engine
  const g = c.createGain(), k = c.createDynamicsCompressor(); g.gain.value = rvVol() * 0.62;
  k.threshold.value = -21; k.knee.value = 10; k.ratio.value = 5; k.attack.value = 0.008; k.release.value = 0.2;
  const mk = c.createGain(); mk.gain.value = 0.4;   // (the browser's compressor makes itself louder by this much: undone)
  g.connect(k); k.connect(mk); mk.connect(AU.master);
  RV.c = c; RV.v = []; return RV.bus = g;
}
function rvVoice(o, m, I) {
  const c = AU.c, V = {o, m, I, bank: null, pt: -1, lay: null, swapT: 0, die: 0, amp: 1, bend: 0};
  V.lp = c.createBiquadFilter(); V.lp.type = 'lowpass'; V.lp.Q.value = 0.5; V.lp.frequency.value = 2000;
  V.eg = c.createGain(); V.eg.gain.value = 0; V.g = c.createGain(); V.g.gain.value = 0;
  V.pan = c.createStereoPanner ? c.createStereoPanner() : null;
  V.eg.connect(V.lp); V.lp.connect(V.g);
  if (V.pan) { V.g.connect(V.pan); V.pan.connect(RV.bus); } else V.g.connect(RV.bus);
  V.ts = c.createBufferSource(); V.ts.buffer = rvTireBuffer(c); V.ts.loop = true; V.tg = c.createGain(); V.tg.gain.value = 0;
  V.ts.connect(V.tg); V.tg.connect(V.lp); V.ts.start(c.currentTime, Math.random() * 2.5);
  V.born = true; return V;
}
function rvLayerOff(y, t, tau) { y.g.gain.setTargetAtTime(0, t, tau); try { y.s.stop(t + tau * 8); } catch (e) {} }
function rvLayer(V, k, rate, t) {   // over to loop k: the old one fades as the new one comes up
  const c = AU.c, q = V.bank.pts[k], y = {k, s: c.createBufferSource(), sp: c.createChannelSplitter(2), on: c.createGain(), off: c.createGain(), g: c.createGain()};
  y.s.buffer = q.buf; y.s.loop = true; y.s.playbackRate.value = rate; y.g.gain.value = 0; y.on.gain.value = V.m.load; y.off.gain.value = 1 - V.m.load;
  y.s.connect(y.sp); y.sp.connect(y.on, 0); y.sp.connect(y.off, 1); y.on.connect(y.g); y.off.connect(y.g); y.g.connect(V.eg);
  y.s.onended = () => { y.g.disconnect(); y.sp.disconnect(); };
  y.s.start(t, Math.random() * q.buf.duration * 0.95);
  y.g.gain.setTargetAtTime(1, t, 0.03);
  if (V.lay) rvLayerOff(V.lay, t, 0.03);
  V.lay = y; V.pt = k; V.swapT = t;
}
function rvFree(V, t) {   // fade out, then take it apart (V.die: when it is silent)
  if (V.die) return;
  V.die = t + 0.3; V.g.gain.cancelScheduledValues(t); V.g.gain.setTargetAtTime(0, t, 0.04);
  try { V.ts.stop(V.die); } catch (e) {}
  if (V.lay) try { V.lay.s.stop(V.die); } catch (e) {}
}
function rvReap(t) { for (let i = RV.v.length - 1; i >= 0; i--) { const V = RV.v[i]; if (V.die && t >= V.die) { (V.pan || V.g).disconnect(); V.g.disconnect(); V.lp.disconnect(); V.eg.disconnect(); V.tg.disconnect(); RV.v.splice(i, 1); } } }

/* ---------- which cars can be heard ---------- */
// Every other car that is really there now, near enough to matter: {o (the game's own object for it), body, x, y, kind, v (null:
// worked out from its movement), eng, ex, slide (0 to 1: sideways), grid}
function rvCars() {
  const out = [], add = (o, body, x, y, kind, v, more) => { if (body && CARS[body] && x !== undefined && Math.abs(x - CAMX) < 280 && Math.abs(y - CAMY) < 280) out.push(Object.assign({o, body, x, y, kind, v}, more)); };
  if (typeof netVisible === 'function') for (const [P, q] of netVisible()) add(P, P.car, q.x, q.y, 'net', null);
  if (S.finished && !WK.on) return out;
  if (MAP_KIND === 'world') {
    for (const [L, s] of [[WL.cars, WL.s], [TL.cars, TL.s]]) if (s === S) for (const c of L) if (c.li >= 0 && !c.wreck) add(c, c.body, c.x, c.y, 'traffic', c.v);
    if (LAPS.s === S) for (const T of LAPS.tracks.values()) for (const c of T.cars) if (!c.wreck) add(c, c.body, c.x, c.y, 'lap', c.v);
    if (COP.s === S) for (const u of COP.units) if (!u.wreck) add(u, u.body, u.x, u.y, 'cop', u.v);
  }
  if (isNightMap() || MAP_KIND === 'world') for (const t of S.ntr || []) if (!t.wreck && t.x !== undefined) add(t, t.body, t.x, t.y, 'traffic', t.v);
  if (EVT !== null && RX) {
    for (const ai of RX.ais) { const p = aiPose(ai), c = ai.dc; add(ai, ai.body, p.x, p.y, 'race', c ? Math.hypot(c.v, c.vy) : ai.v, {slide: c ? clamp((Math.abs(Math.atan2(c.vy, Math.max(Math.abs(c.v), 1))) - 0.12) / 0.4, 0, 1) * clamp(c.v / 8, 0, 1) : 0, grid: RX.armed && RX.t < 0}); }
    const G = RX.ghost;
    if (G && RX.t < G.time + 1) { const p = ghostPose(G, Math.max(0, RX.t)); add(G, G.car, p.x, p.y, 'ghost', null, {eng: G.mods && G.mods.engine, ex: G.mods && Number(G.mods.exhaust) || 0}); }
  }
  return out;
}
const rvOpen = () => { const C = CARS[CFG.body]; return !!(CFG.horse || C && (C.trikeTips || C.shape && C.shape.bike)); };   // nothing between you and the road
// Should anything be heard at all? Not on the title, in menus, rooms, the Studio, while paused or with the sound off
function rvLive() { return !SHOWCASE && !PAUSED && !GW.on && (!STUDIO || STUDIO.race) && rvVol() > 0 && SETTINGS.volume > 0 && !document.hidden && $('garage').hidden && $('career').hidden && $('title').hidden && $('lessons').hidden; }

/* ---------- every frame ---------- */
function rivalSound() {
  const t = AU.c.currentTime, real = clamp((last - RV.last) / 1000, 0.001, 0.4), dt = Math.min(real, 0.05); RV.last = last; RV.n++;
  // (dt: the game's own step, which runs slow under 20 frames a second; other players' cars move in real time)
  rvReap(t); rvSlowStep();
  const cars = rvLive() ? rvCars() : [];
  if (!cars.length) { for (const V of RV.v) rvFree(V, t); return; }
  rvBus(AU.c).gain.setTargetAtTime(rvVol() * 0.62, t, 0.05);
  // You, the listener: how fast you are moving (a trackside camera stands still, and jumps from place to place)
  let vx = 0, vy = 0;
  if (VIEW === 'cinema' || WK.on) { vx = (CAMX - RV.px) / dt; vy = (CAMY - RV.py) / dt; if (Math.hypot(vx, vy) > 90) { vx = RV.lvx; vy = RV.lvy; } }
  else { const c = Math.cos(S.h), s = Math.sin(S.h); vx = S.v * c - (S.vy || 0) * s; vy = S.v * s + (S.vy || 0) * c; }
  RV.px = CAMX; RV.py = CAMY; const ls = 1 - Math.exp(-dt / 0.08); RV.lvx += (vx - RV.lvx) * ls; RV.lvy += (vy - RV.lvy) * ls;
  // Everyone's movement is followed, voice or not, so a car has its revs right the moment it is heard
  const held = new Map(); for (const V of RV.v) if (!V.die) held.set(V.o, V);
  for (const q of cars) {
    const K = q.K = RV_KIND[q.kind], dx = q.x - CAMX, dy = q.y - CAMY; q.d = Math.hypot(dx, dy); q.s = 0;
    if (q.d > K.far * 1.1) continue;
    const I = q.I = rvInfo(q.body, q.eng, q.ex ?? K.ex); if (!I) continue;
    let m = RV.mem.get(q.o);
    if (!m || m.body !== q.body || RV.n - m.n > 30) { m = {body: q.body, x: q.x, y: q.y, vx: null, vy: 0, v: q.v === null ? 0 : Math.abs(q.v || 0), a: 0, gear: -1, rpm: 0, load: 0.2, eff: 0.4, sh: 0, since: 1, ph: Math.random(), hue: 0.988 + Math.random() * 0.024, n: RV.n}; RV.mem.set(q.o, m); }
    q.m = m;
    if (m.n !== RV.n) {
      const sec = q.kind === 'net' ? real : dt, ux = (q.x - m.x) / sec, uy = (q.y - m.y) / sec, k = 1 - Math.exp(-dt / 0.08);
      if (Math.hypot(ux, uy) < 130) { if (m.vx === null) { m.vx = ux; m.vy = uy; if (q.v === null) m.v = Math.hypot(ux, uy); } else { m.vx += (ux - m.vx) * k; m.vy += (uy - m.vy) * k; } }   // (faster than that: put down somewhere else)
      m.x = q.x; m.y = q.y; m.n = RV.n;
      const v = q.v === null || q.v === undefined ? Math.hypot(m.vx || 0, m.vy) : Math.abs(q.v);
      if (I.horse) m.v = v; else rvDrive(m, I, K, v, dt, q.grid && v < 0.5);
      if (q.slide) m.load = Math.max(m.load, 0.55 * q.slide);
    }
    q.s = (K.g + 0.012 * m.v) / Math.max(q.d, 5) * clamp((K.far * 1.05 - q.d) / 40, 0, 1) * (held.has(q.o) ? 1.35 : 1);   // (one already heard keeps its voice unless another is clearly nearer)
  }
  const pick = cars.filter(q => q.s > 0).sort((a, b) => b.s - a.s), max = rvMax(), best = pick.slice(0, max), keep = new Set(best.map(q => q.o));
  for (const V of RV.v) if (!keep.has(V.o)) rvFree(V, t);
  const cab = VIEW === 'cockpit' && !WK.on && !rvOpen(), cs = Math.cos(CAMYAW), sn = Math.sin(CAMYAW);
  for (const q of best) {
    let V = held.get(q.o); const m = q.m, I = q.I, K = q.K;
    if (V && (V.die || V.I !== I)) { rvFree(V, t); continue; }   // (another car in its place: a new voice once this one has gone)
    if (!V) { if (RV.v.length >= max) continue; V = rvVoice(q.o, m, I); RV.v.push(V); }
    const tau = V.born ? 0.004 : 0.03, d = Math.max(q.d, 0.5), ux = (q.x - CAMX) / d, uy = (q.y - CAMY) / d, fwd = ux * cs + uy * sn, side = -ux * sn + uy * cs;
    // Doppler: how fast the gap opens (+) or closes
    const vr = clamp(((m.vx || 0) - RV.lvx) * ux + (m.vy - RV.lvy) * uy, -110, 110), dop = clamp(RV_SOUND / (RV_SOUND + vr), 0.66, 1.55), rel = Math.hypot((m.vx || 0) - RV.lvx, m.vy - RV.lvy);
    // Level: falls with distance, gone by K.far. Its tail toward you is a little louder than its nose. (No cut inside a closed
    // cab, where your own engine is louder too: the duller tone below is what says you are indoors.)
    const tail = m.v > 1 ? ((m.vx || 0) * ux + m.vy * uy) / Math.max(m.v, 1) : 0;
    const near = 6 / Math.max(d, 4.5) * clamp((K.far - d) / (K.far * 0.45), 0, 1);
    V.g.gain.setTargetAtTime(near * (1 + 0.12 * clamp(tail, -1, 1)), t, V.born ? 0.09 : 0.04);
    // Tone: far off and behind you the top end goes first; inside a closed cab the glass and trim take some more
    V.lp.frequency.setTargetAtTime(clamp(9500 / (1 + d / 42) * (fwd < 0 ? 1 + 0.3 * fwd : 1) * (cab ? 0.42 : 1) * (q.kind === 'ghost' ? 0.7 : 1), 1100, cab ? 3000 : 9000), t, tau);
    if (V.pan) V.pan.pan.setTargetAtTime(clamp(side * 0.7 * clamp(d / 5, 0.3, 1), -0.7, 0.7), t, tau);
    // Tires and the air it pushes, with a rush of it as something goes by close and fast
    const roll = Math.pow(m.v / 25, 1.35), rush = Math.pow(clamp(1 - d / 16, 0, 1), 2) * clamp(rel / 40, 0, 1.5);
    V.tg.gain.setTargetAtTime((K.tire * roll * (S.rain ? 1.35 : 1) + K.tire * 0.9 * rush + 0.5 * (q.slide || 0)) * (I.horse ? 0.4 : 1), t, 0.05);
    V.ts.playbackRate.setTargetAtTime(clamp(0.62 + m.v / 60 + 0.25 * (q.slide || 0), 0.5, 1.5) * dop, t, tau);
    if (I.horse) rvStride(V, m, I, dop, dt, t);
    else {
      if (!V.bank) V.bank = rvBank(I);
      if (V.bank) {
        V.bank.used = RV.n;
        // never quite steady: the revs and the level wander a little, as a foot on the pedal and the wind do
        V.bend += (Math.random() - 0.5) * 0.0024 - V.bend * dt * 2; V.amp += (Math.random() - 0.5) * 0.05 - (V.amp - 1) * dt * 3;
        const rpm = Math.max(m.rpm, V.bank.pts[0].rpm * 0.9) * (1 + clamp(V.bend, -0.012, 0.012)) * (I.ev ? 1 : m.hue), P = V.bank.pts, now = V.pt >= 0 ? rpm / P[V.pt].rpm : 0;
        if (V.pt < 0 || (now > 1.15 || now < 0.87) && t - V.swapT > 0.09) {
          const k = clamp(Math.round(Math.log(rpm / P[0].rpm) / Math.log(RV_STEP)), 0, P.length - 1);
          if (k !== V.pt) rvLayer(V, k, rpm / P[k].rpm * dop, t);
        }
        V.lay.s.playbackRate.setTargetAtTime(rpm / P[V.pt].rpm * dop, t, 0.02);
        V.lay.on.gain.setTargetAtTime(m.load, t, 0.025); V.lay.off.gain.setTargetAtTime(1 - m.load, t, 0.025);
        const soft = I.ev ? clamp(m.rpm / 1500, 0, 1) : m.sh > 0 ? 0.7 : 1;
        V.eg.gain.setTargetAtTime(K.g * I.lvl * V.bank.gain * clamp(V.amp, 0.85, 1.15) * soft, t, 0.03);
      }
    }
    V.born = false;
  }
  for (const q of pick.slice(max, max * 2)) if (!q.I.horse) rvBank(q.I);   // the next few cars' engines are made ready before they are needed
}
// The horse and buggy: each hoof as it comes down, in the gait's own rhythm (as hoofbeats() does for yours)
function rvStride(V, m, I, dop, dt, t) {
  const biped = I.horse.biped, g = biped ? (m.v > 0.2 ? {offs: [0, 0.5], f: Math.min(5.4, 0.9 + 0.24 * m.v)} : null) : GAITS[gaitOf(m.v)];
  if (!g) return;
  const was = m.ph; m.ph = (m.ph + dt * g.f * (biped ? 1 : 0.85 + 0.25 * clamp(m.v / 13, 0, 1))) % 1;
  V.eg.gain.setTargetAtTime(1, t, 0.02);
  for (const o of g.offs) {
    if (!(was <= m.ph ? was < o && o <= m.ph : o > was || o <= m.ph)) continue;
    const s = AU.c.createBufferSource(), a = AU.c.createGain(); s.buffer = rvHoof(AU.c, !onDirt(), biped); s.playbackRate.value = dop * (0.93 + Math.random() * 0.14); a.gain.value = 0.2 + Math.random() * 0.1;
    s.connect(a); a.connect(V.eg); s.onended = () => a.disconnect(); s.start(t);
  }
}
document.addEventListener('visibilitychange', () => { if (document.hidden && AU) for (const V of RV.v) rvFree(V, AU.c.currentTime); });   // (no frames in a hidden tab: nothing would tell them to stop)
