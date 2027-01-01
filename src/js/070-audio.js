/* ---------- audio: synthesized engine only (starts after first key press) ---------- */
let AU = null;
// ---------- Modeled engine sound (from the Engine Sound Lab, engine-lab/engine-lab.html) ----------
// The engine's voice built from physics: each cylinder's exhaust and intake pulses travel through modeled pipes (header
// runners, collectors, muffler, tailpipe, intake), with the block, valvetrain, diesel knock and turbo on top. It runs
// as an AudioWorklet (or a ScriptProcessor where that fails) in 'ext' mode: the game sends revs, load, boost and the
// limiter every frame (eslTick). makeEngineDSP and the tables below are copied from the lab: change them there first,
// then copy them here. Settings > Engine sound picks this (Modeled) or the old oscillator voice (Classic).
function makeEngineDSP() {
  // A delay line, read with linear interpolation (lengths change smoothly)
  class Delay {
    constructor(n) { let s = 8; while (s < n + 8) s <<= 1; this.b = new Float32Array(s); this.m = s - 1; this.w = 0; }
    push(x) { this.w = (this.w + 1) & this.m; this.b[this.w] = x; }
    // value pushed d samples ago (d >= 1)
    read(d) { const p = d - 1, i = p | 0, f = p - i, b = this.b, m = this.m; const a = b[(this.w - i) & m]; return a + (b[(this.w - i - 1) & m] - a) * f; }
  }

  // A pipe: end A and end B. sA is what end A sends toward B, sB what end B sends toward A.
  // atA / atB are the waves arriving at each end this sample.
  class Pipe {
    constructor(fs, maxLen) {
      this.fs = fs; this.n = Math.ceil(maxLen / 280 * fs) + 4;
      this.f = new Delay(this.n); this.r = new Delay(this.n);
      this.lA = 0; this.lB = 0; this.atA = 0; this.atB = 0; this.sA = 0; this.sB = 0;
      this.d = 1; this.g = 1; this.a = 1; this.area = 1;
    }
    // length m, speed of sound m/s, area (relative), loss per meter, damping corner Hz
    // cMul: this section's gas temperature as a share of the header's sound speed (the gas cools down the pipe)
    set(len, c, area, lossPerM, fc, cMul = 1) {
      this.len = len; this.cMul = cMul;
      this.d = Math.min(this.n, Math.max(1, len / (c * cMul) * this.fs)); this.dT = this.d;
      this.area = area; this.g = Math.exp(-lossPerM * len);
      this.a = 1 - Math.exp(-2 * Math.PI * Math.min(fc, this.fs * 0.45) / this.fs);
    }
    // a new sound speed: glide toward the new length sample by sample (stepping it once a block left faint ticks)
    retune(c) { this.dT = Math.min(this.n, Math.max(1, this.len / (c * this.cMul) * this.fs)); }
    arrive() {
      if (this.dT !== undefined) this.d += (this.dT - this.d) * 0.003;
      const xB = this.f.read(this.d), xA = this.r.read(this.d);
      this.lB += this.a * (xB - this.lB); this.lA += this.a * (xA - this.lA);
      this.atB = this.lB * this.g; this.atA = this.lA * this.g;
    }
    send() { this.f.push(this.sA); this.r.push(this.sB); }
  }

  // A junction of pipe ends (each {p, b}: b true for the pipe's B end). Waves split by area.
  function junction(ends) {
    let s = 0, sy = 0;
    for (let k = 0; k < ends.length; k++) { const e = ends[k], x = e.b ? e.p.atB : e.p.atA; s += e.p.area * x; sy += e.p.area; }
    const pj = 2 * s / sy;
    for (let k = 0; k < ends.length; k++) { const e = ends[k]; if (e.b) e.p.sB = pj - e.p.atB; else e.p.sA = pj - e.p.atA; }
  }

  // An open pipe end (B end): reflects the low end back inverted, lets the highs out. Returns the sound radiated.
  class OpenEnd {
    constructor(p, refl, fc, fs) { this.p = p; this.refl = refl; this.lp = 0; this.a = 1 - Math.exp(-2 * Math.PI * fc / fs); }
    step() {
      const at = this.p.atB; this.lp += this.a * (at - this.lp);
      const back = -this.refl * this.lp; this.p.sB = back;
      return at + back;
    }
  }

  // A ringing resonator, struck by impulses (rings at about `gain` for an impulse of 1)
  class Reso {
    constructor(fs, f, decay, gain) {
      const w = 2 * Math.PI * f / fs, r = Math.exp(-6.9078 / (decay * fs));
      this.c1 = 2 * r * Math.cos(w); this.c2 = -r * r; this.g = gain * Math.sin(w); this.y1 = 0; this.y2 = 0;
    }
    tick(x) { const y = this.g * x + this.c1 * this.y1 + this.c2 * this.y2; this.y2 = this.y1; this.y1 = y; return y; }
  }

  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  // a state-variable band-pass filter, its center movable every sample
  class SVF {
    constructor() { this.lo = 0; this.bp = 0; }
    tick(x, fc, q, fs) { const f = 2 * Math.sin(Math.PI * Math.min(fc, fs * 0.2) / fs); this.lo += f * this.bp; const hi = x - this.lo - q * this.bp; this.bp += f * hi; return this.bp; }
  }
  // how much of the low end the open tailpipe sends back in (the rest is heard), and the overall output level
  const OPEN_REFL = 0.6, OUT_GAIN = 30, RISE_MIN = 0.0009, KNOCK_PIPE = 1.6, KNOCK_BLOCK = 1.0;
  // One cylinder's compression torque against crank angle, x from -1 (180 degrees before its top dead center) to 1:
  // resisting as the piston rises, springing back after the top at 72% (the rest leaks past the rings and heats the walls)
  const compG = x => Math.sin(Math.PI * x) * Math.exp(-(x / 0.38) * (x / 0.38)) * (x > 0 ? 0.72 : 1) * 1.6;
  const CMP_K = 1.2;     // a compression's size against the engine's friction (comp 1, four cylinders)
  const ST_GAIN = 0.037, GR_GAIN = 1.3, SOL_K = 0.13;
  // The starter's layers: the gear growl from the driver's seat, outside and in the engine bay (GR_*), the motor's low hum
  // (HUM_K), the thump of each compression (THUMP_K), and how much dark noise rides on the growl (GR_NOISE)
  const GR_C = 1, GR_X = 1, GR_B = 1, HUM_K = 1, THUMP_K = 1, GR_NOISE = 0.28;

  return class EngineDSP {
    constructor(fs) {
      this.fs = fs; this.key = ''; this.p = null;
      this.rpm = 800; this.crank = 0; this.mode = 'free'; this.thr = 0; this.rpmT = 2500; this.loadT = 0.6;
      this.load = 0; this.thrEff = 0; this.boost = 0; this.cut = false; this.seed = 22987;
      // drivetrain (Free rev only): gear -1 reverse, 0 neutral, 1-6; clutch 1 = pedal down; car speed v in m/s; off = stalled
      this.gear = 0; this.clutch = 0; this.brake = 0; this.v = 0; this.off = false; this.start = false;
      this.post = null; this.statN = 0; this.rec = false; this.recL = null; this.recR = null; this.recI = 0;
      this.mic = 'exhaust'; this.dcxL = 0; this.dcyL = 0; this.dcxR = 0; this.dcyR = 0;
      this.cabL = [0, 0]; this.cabR = [0, 0]; this.wPh = 0; this.hissLp = 0; this.hissLp2 = 0; this.spoolLp = 0;
      this.pop = 0; this.popT = 0; this.popAmp = 0; this.popLp = 0; this.popMore = 0; this.liftT = 9; this.limG = 1;
      // engine block, diesel clatter and valvetrain tick
      // short, damped knocks: a cast-iron block thuds, it doesn't ring (long rings sounded like a rattle on a V8)
      this.block = [[110, 0.05, 0.5], [260, 0.035, 0.4], [600, 0.02, 0.22], [1400, 0.012, 0.1]].map(a => new Reso(fs, ...a));
      // diesel knock: a short burst of filtered noise per combustion (ringing resonators sounded like a bell)
      // diesel knock through the block: the iron rings briefly in a handful of damped modes, a dull metallic clack
      this.knockR = [[640, 0.012, 0.35], [1010, 0.01, 0.3], [1480, 0.008, 0.28], [2150, 0.006, 0.22], [2950, 0.005, 0.15], [3900, 0.004, 0.1]].map(a => new Reso(fs, ...a));
      this.kKnock = 0;
      this.tickR = [[3600, 0.006, 0.22], [5600, 0.004, 0.12]].map(a => new Reso(fs, ...a));   // short and soft: a louder, ringing tick read as a rattle
      this.kBlock = 0; this.kTick = 0;
      this.hold = 0; this.hangT = -1; this.heat = 0.3; this.wn = 0; this.cWob = 0; this.cWobT = 0; this.tn = 0;   // gas heat, idle hunt, a shimmer in the gas, pulse turbulence
      this.thrHi = 0; this.bovT = -1; this.bovP = 0; this.bovType = 'bov'; this.bovDur = 0;
      this.bovF = new SVF(); this.bovF2 = new SVF(); this.bovLp = 0; this.bovHp = 0; this.bovPh = 0; this.bovJ = 0.5; this.bovK = 1;
      // the starter (see crankStep): the key held (keyOn), the solenoid and pinion (engaged, pinIn), the motor's speed in
      // engine rpm (mRpm) and current (stCur), compressions since the key went on (compN), firings in a row (fires)
      this.keyOn = false; this.keyWas = false; this.engaged = false; this.pinIn = false; this.engT = 0; this.mRpm = 0; this.stCur = 0;
      this.compN = 0; this.fires = 0; this.flareT = -1; this.kickT = -9; this.chatAcc = -1; this.clashT = 0; this.unload = false; this.over = false;
      this.solS = -1; this.solA = 0; this.mHit = 0; this.mDec = 0.9; this.sHit = 0; this.stAmp = 0; this.stCurS = 0; this.hmS = 0; this.hmA = 0; this.hmPh = [0, 0, 0, 0]; this.hmJ = [1, 1, 1, 1]; this.rumF = new SVF(); this.rumF2 = new SVF(); this.subF = new SVF(); this.subF2 = new SVF(); this.rumF3 = new SVF(); this.ratLp = 0; this.stRes = [new SVF(), new SVF(), new SVF(), new SVF()]; this.stHp = 0; this.stLp = 0; this.brushF = new SVF(); this.phS = 0; this.phR = 0; this.phC = 0; this.phM = 0; this.brushF = new SVF();
      // the gear growl: which pinion tooth is in mesh and how hard it hits, the smoothed crank speed, how hard the engine is
      // fighting the starter (resist, 0 to 1), the gate that follows it, and the time since the pinion went in (pinT)
      this.tooth = 0; this.tAmp = 1; this.tJit = 0; this.grRpm = 0; this.grAvg = 0; this.resist = 0; this.gate = 0; this.pinT = 9; this.thump = 0; this.catchL = 0;
      this.grF = [new SVF(), new SVF(), new SVF(), new SVF()]; this.thF = [new SVF(), new SVF()]; this.grLp = 0; this.grLp2 = 0; this.grN = 0; this.grN2 = 0; this.grHp = 0; this.grDev = 0; this.tLen = 1; this.meshF = new SVF(); this.meshF2 = new SVF(); this.stL1 = 0; this.stL2 = 0; this.toothLp = 0;
    }

    rand() { let x = this.seed; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; this.seed = x | 0; return (x >>> 0) / 4294967296; }

    message(m) {
      if (m.type === 'params') this.setParams(m.p);
      else if (m.type === 'ctl') { for (const k in m) if (k !== 'type') this[k] = m[k]; }
      else if (m.type === 'rec') { this.rec = m.on; this.recI = 0; this.recL = new Float32Array(8192); this.recR = new Float32Array(8192); }
    }

    // Build the pipe network for a layout (only when the layout or exhaust routing changes)
    build(p) {
      const L = p.lay, N = L.cyl, fs = this.fs;
      this.N = N; this.cycle = L.cycle;
      this.runners = []; this.iruns = [];
      for (let i = 0; i < N; i++) { this.runners.push(new Pipe(fs, 3)); this.iruns.push(new Pipe(fs, 2)); }
      this.nb = L.banks;
      this.dual = L.banks === 2 && p.merge === 'dual';
      this.coll = [new Pipe(fs, 3), new Pipe(fs, 3)];
      this.mid = new Pipe(fs, 6);
      this.cham = [new Pipe(fs, 3), new Pipe(fs, 3)];
      this.reso = [new Pipe(fs, 3), new Pipe(fs, 3)];   // a second, shorter chamber (resonator), as on most road cars
      this.tail = [new Pipe(fs, 6), new Pipe(fs, 6)];
      this.plen = new Pipe(fs, 1); this.inlet = new Pipe(fs, 2);
      const J = [];
      // header collectors: each bank's runners into its collector pipe
      for (let b = 0; b < this.nb; b++) {
        const ends = [];
        for (let i = 0; i < N; i++) if (L.bank[i] === b) ends.push({ p: this.runners[i], b: true });
        ends.push({ p: this.coll[b], b: false });
        J.push(ends);
      }
      this.outs = [];
      const fsx = fs;
      if (this.nb === 2 && !this.dual) {
        // Y-pipe: both collectors into one mid pipe, then one muffler and tailpipe
        J.push([{ p: this.coll[0], b: true }, { p: this.coll[1], b: true }, { p: this.mid, b: false }]);
        J.push([{ p: this.mid, b: true }, { p: this.cham[0], b: false }]);
        J.push([{ p: this.cham[0], b: true }, { p: this.reso[0], b: false }]);
        J.push([{ p: this.reso[0], b: true }, { p: this.tail[0], b: false }]);
        this.outs.push(new OpenEnd(this.tail[0], OPEN_REFL, 1800, fsx));
      } else {
        for (let b = 0; b < this.nb; b++) {
          J.push([{ p: this.coll[b], b: true }, { p: this.cham[b], b: false }]);
          J.push([{ p: this.cham[b], b: true }, { p: this.reso[b], b: false }]);
          J.push([{ p: this.reso[b], b: true }, { p: this.tail[b], b: false }]);
          this.outs.push(new OpenEnd(this.tail[b], OPEN_REFL, 1800, fsx));
        }
      }
      // intake: runners into the plenum, then through the throttle into the inlet and out the airbox
      const ie = this.iruns.map(r => ({ p: r, b: true })); ie.push({ p: this.plen, b: false }); J.push(ie);
      J.push([{ p: this.plen, b: true }, { p: this.inlet, b: false }]);
      this.inOut = new OpenEnd(this.inlet, 0.85, 1200, fsx);
      this.J = J;
      this.pipes = [...this.runners, ...this.iruns, ...this.coll, this.mid, ...this.cham, ...this.reso, ...this.tail, this.plen, this.inlet];
      this.hot = [...this.runners, ...this.coll, this.mid, ...this.cham, ...this.reso, ...this.tail];   // pipes whose gas heats with load
      this.amp = new Float32Array(N); this.iamp = new Float32Array(N);
      this.jit = new Float32Array(N); this.plenK = new Float32Array(N).fill(1); this.kn = new Float32Array(N);   // this pulse's late start and its length
      this.prevE = new Float32Array(N).fill(1e9); this.prevI = new Float32Array(N).fill(1e9); this.prevC = new Float32Array(N).fill(1e9);
      this.evo = new Float32Array(N); this.ivo = new Float32Array(N); this.fire = new Float32Array(N);
      // each cylinder a little different, fixed for the engine
      this.cylVar = new Float32Array(N); this.var2 = new Float32Array(N);
      for (let i = 0; i < N; i++) { const h = ((i * 0.6180339 + 0.31) % 1) * 2 - 1; this.var2[i] = h; this.cylVar[i] = 1 + 0.07 * (((i * 0.4142 + 0.77) % 1) * 2 - 1); }
      this.burnt = new Uint8Array(N);   // this cylinder fired on its last compression while cranking
      this.crank = 0;
    }

    setParams(p) {
      const key = p.layout + '|' + p.merge;
      if (key !== this.key) { this.key = key; this.build(p); }
      this.p = p; this.update();
    }

    // Lengths, areas and losses (safe to change while running)
    update() {
      const p = this.p, L = p.lay, c = p.gasC, fcP = 9000 * p.bright;
      for (let i = 0; i < this.N; i++) {
        const len = p.runner * (L.runMul ? L.runMul[i] : 1) * (1 + p.spread * this.var2[i]);
        this.runners[i].set(Math.max(0.05, len), c, 1, 0.05, fcP, 1.1);
        this.iruns[i].set(p.intakeLen, 345, 1, 0.08, 7000 * p.bright);
      }
      for (let b = 0; b < 2; b++) {
        let n = 0; for (let i = 0; i < this.N; i++) if (L.bank[i] === b) n++;
        // the turbine sits at the collector: it soaks up pulses and dulls them
        this.coll[b].set(p.collector, c, 0.8 + 0.45 * Math.max(1, n), 0.05, fcP * (1 - 0.65 * p.turbo), 1.04);
        this.coll[b].g *= 1 - 0.45 * p.turbo;
        // muffler: an expansion chamber, wider and more absorbent as the muffler gets quieter
        this.cham[b].set(p.chamber, c, 1.3 + 8 * p.muffler, 0.1 + 3 * p.muffler, fcP * (1 - 0.85 * p.muffler), 0.9);
        this.reso[b].set(p.chamber * 0.62, c, 1 + 4.5 * p.muffler, 0.1 + 1.8 * p.muffler, fcP * (1 - 0.6 * p.muffler), 0.85);
        this.tail[b].set(p.tail, c, 1.6, 0.05, fcP, 0.8);
      }
      this.mid.set(p.mid, c, 2.2, 0.05, fcP, 0.96);
      this.plen.set(0.25, 345, 5, 0.3, 5000);
      this.inlet.set(0.5, 345, 1, 0.2, 4000);
      const ts = L.twoStroke;
      for (let i = 0; i < this.N; i++) {
        const f = L.fire[i] % this.cycle;
        this.fire[i] = f;
        this.evo[i] = (f + (ts ? 95 : 130)) % this.cycle;   // exhaust valve (or port) opens
        this.ivo[i] = (f + (ts ? 120 : 340)) % this.cycle;  // intake valve (or transfer port) opens
      }
      this.openDeg = ts ? 140 : 230; this.iopenDeg = ts ? 120 : 230;
      this.norm = Math.sqrt(4 / Math.max(2, this.N)) * (ts ? 0.75 : 1);
      this.mechK = Math.sqrt(4 / Math.max(2, this.N));   // more cylinders strike the block more often, each one softer
      // Starter. Each cylinder's compression stroke pushes back on the crank (compG: negative before top dead center,
      // positive after, where the squeezed air springs back, minus what leaked and heated away). Its size comes from the
      // engine (a share of its friction at cranking speed), bigger per cylinder on engines with fewer, larger cylinders.
      // The motor is a series-wound DC motor: torque falls in a straight line from stall (stS) to its free-running speed
      // (stF). Its stall torque is twice what the worst compression plus friction need from a standstill (or more, if
      // that's what holding crankRpm takes), and its free speed is then set so it cranks at crankRpm, warm, on a good battery.
      const cs = this.cycle === 360 ? 1 : 0.5;   // share of the cycle each cylinder's compression window takes
      let gm = 0; for (let k = 0; k < 400; k++) gm += compG(-1 + (k + 0.5) / 200); gm /= 400;   // mean over the window
      const fr = p.revDown * (0.25 + 0.75 * p.crankRpm / p.redline) * 2, fr0 = p.revDown * 0.25 * 2;
      this.cmpAbs = CMP_K * p.comp * Math.pow(4 / this.N, 0.6) * 2.2 * fr;    // rpm/s at compG 1
      let lo = 1e9, hi = 0;   // and the least and most the starter's growl hears (one bank's worth on a V10 or V12: all together they push so evenly it droned)
      let pk = 0;   // the biggest push back the compressions make together (they overlap on six cylinders and more)
      for (let a = 0; a < this.cycle; a += 2) {
        let sum = 0, gs = 0;
        for (let i = 0; i < this.N; i++) { let d = a - L.fire[i]; d = ((d % this.cycle) + this.cycle) % this.cycle; if (d > this.cycle / 2) d -= this.cycle; if (d > -180 && d < 180 && (this.N < 10 || L.bank[i] === 0)) gs += compG(d / 180); if (d > -180 && d < 180) sum += compG(d / 180); }
        pk = Math.max(pk, -sum); lo = Math.min(lo, -gs); hi = Math.max(hi, -gs);
      }
      this.resLo = lo; this.resHi = hi;
      const need = fr - gm * this.cmpAbs * this.N * cs;   // friction plus the compressions' net loss at crankRpm
      this.stS = Math.max(need / (1 - 1 / 2.2), 1.4 * (fr0 + pk * this.cmpAbs))   // (a starter has little in reserve: it slows hard on each compression);
      this.stF = p.crankRpm / Math.max(0.2, 1 - need / this.stS);
      this.stRatio = p.ringTeeth / 10 * (p.stType === 'reduction' ? 3.6 : 1);   // motor turns per engine turn
    }

    // rpm, load, limiter and turbo, once per audio block
    engine(dt) {
      const p = this.p;
      let te;
      if (this.mode === 'free') {
        const shape = x => 0.7 + 0.9 * x - 0.8 * x * x;
        // the throttle's push is rev-up plus rev-down, so rev-up is about the net climb flat out
        const push = p.revUp + p.revDown;
        const needAt = r => p.revDown * (0.25 + 0.75 * r / p.redline) / (push * shape(r / p.redline));
        // rev hang: after a lift, a stock emissions engine's dashpot / idle air valve catches the falling revs about a
        // quarter of the way up the range and lets them down to idle slowly (over about `hang` seconds), so the idle
        // controller aims for a raised idle that relaxes once the revs have come down to it
        // just caught: the revs flare up past idle and settle (over about a second); a cold engine idles fast
        let target = p.idle * (1 + 0.25 * p.cold);
        if (this.flareT >= 0) {
          this.flareT += dt;
          target *= 1 + (p.flare - 1) * Math.min(1, this.flareT / 0.15) * Math.exp(-Math.max(0, this.flareT - 0.15) / 0.7);
          if (this.flareT > 5) this.flareT = -1;
        }
        if (p.hang > 0) {
          const hangRpm = p.idle + 0.25 * (p.redline - p.idle);
          if (this.thr > 0.1) { this.hold = 0; this.hangT = -1; }                       // on the gas: nothing held
          else if (this.thr < 0.05) {
            if (this.hold === 0 && this.rpm > p.idle + 300) { this.hold = Math.min(this.rpm, hangRpm); this.hangT = -1; }   // a lift: catch the revs here
            if (this.hold > 0) {
              if (this.hangT < 0 && this.rpm <= this.hold + 60) this.hangT = 0;          // the revs have come down to it
              if (this.hangT >= 0) this.hangT += dt;
              target = this.hangT < 0 ? this.hold : p.idle + (this.hold - p.idle) * Math.exp(-this.hangT / p.hang);
              if (target < p.idle + 15) this.hold = -1;                                   // done until the next blip
            }
          }
        }
        const idleThr = clamp(needAt(target) + (target - this.rpm) * 0.0015, 0, 0.8);
        te = Math.max(this.thr, idleThr);
        if (p.limit === 'cut') {
          if (this.rpm > p.redline) this.cut = true; else if (this.rpm < p.redline - 180) this.cut = false;
        } else {
          this.cut = false;
          if (p.limit === 'governor') te = Math.min(te, clamp((p.redline - this.rpm) / 120, 0, 1));
          else te *= clamp(1 - (this.rpm - p.redline - 300) / 450, 0, 1);  // valve float (from redline + 300, as in the game): the power falls away
        }
        if (this.kill) { this.kill = false; this.off = true; this.flareT = -1; }   // key off
        const crankNet = this.crankStep(dt);                                   // the starter and the compressions
        if (this.off) te = 0;                                                  // stalled: no fuel, no idle control
        const tq = this.cut ? 0 : te * shape(this.rpm / p.redline);
        // stopped, the engine's friction is doubled (no combustion to carry it), and a cold engine's thick oil drags more
        const engNet = tq * push - p.revDown * (0.25 + 0.75 * this.rpm / p.redline) * (this.off ? 2 * (1 + 0.6 * p.cold) : 1) + crankNet;
        // A car behind a clutch and gearbox (about a 1,200 kg car, 0.3 m tires, 4.1 final drive).
        // The clutch carries at most its clamp force's torque; inside that it locks the engine to the wheels.
        // Everything is in the engine's units (rpm per second); f is the engine's inertia over the car's, seen
        // through the gearing, so first gear lets the car drag the revs around far more than fifth.
        const RAT = { '-1': -3.5, 1: 3.6, 2: 2.15, 3: 1.45, 4: 1.1, 5: 0.88, 6: 0.74 };
        const Gs = (RAT[this.gear] || 0) * 4.1;
        const K = Gs * 60 / (2 * Math.PI * 0.3);                              // engine rpm per m/s of road speed
        const f = 0.15 * Gs * Gs / (750 * 0.09);                               // 750 kg here stands in for a 1,200 kg car (the rev model's friction is generous)
        const dragA = Math.sign(this.v) * (0.15 + 0.00045 * this.v * this.v) + Math.sign(this.v) * this.brake * 7;  // rolling, air, brakes (m/s/s)
        const e = Gs ? Math.pow(clamp(1 - this.clutch, 0, 1), 1.5) : 0;
        let Tc = 0;
        if (e > 0.001) {
          const slip = this.rpm - this.v * K;
          Tc = clamp((slip / dt + engNet + dragA * K) / (1 + f), -e * 2.5 * push, e * 2.5 * push);
        }
        this.rpm += (engNet - Tc) * dt;
        const v0 = this.v, drive = Gs ? Tc * f / K : 0;
        this.v += (drive - dragA) * dt;
        if (v0 !== 0 && Math.sign(this.v) !== Math.sign(v0) && Math.abs(drive) < Math.abs(dragA)) this.v = 0;   // drag and brakes stop it, never push it back
        if (!this.off) {
          // a slight idle hunt: never quite steady
          this.wn = this.wn * 0.97 + (this.rand() * 2 - 1) * 0.25;
          this.rpm += this.wn * 140 * dt * clamp(1.8 - this.rpm / (p.idle * 1.5), 0, 1);
          if (e > 0.5 && this.rpm < 330) this.off = true;                     // lugged below 330 with the clutch out: stall
          else if (this.rpm < 250) this.rpm = 250;
        } else {
          if (this.rpm < 0) this.rpm = 0;
          if (e > 0.8 && this.rpm > 600) this.off = false;                    // bump start: rolling in gear, clutch out
        }
        const lt = this.cut ? 0 : te;
        this.load += (lt - this.load) * Math.min(1, dt / 0.04);
      } else if (this.mode === 'ext') {
        // driven from outside (the game): its revs, load, limiter and boost are used as they come
        this.cut = !!this.cutExt;
        te = this.cut ? 0 : this.loadT;
        // the starter runs every block, so it hears the key let go and its pinion drops out of the ring gear even once
        // the engine is running (skipping it then left the gear rattling at the engine's revs)
        const net = this.crankStep(dt);
        if (this.off) {
          // the game's engine is off: the voice turns the crank itself (the starter while keyOn, the compressions, and
          // running down after a switch-off), so the chug lines up with its own cylinders; the game decides the catch
          this.rpm = Math.max(0, this.rpm + (net - p.revDown * (0.25 + 0.75 * this.rpm / p.redline) * 2 * (1 + 0.6 * p.cold)) * dt);
          this.catchK = 1;
        } else {
          // just caught: the revs climb to the game's over a moment rather than in one jump
          if (this.catchK === 1) this.catchL = 1;   // it catches: a gulp of air and fuel, so it barks and then settles
          const tau = this.catchK > 0 ? 0.1 : 0.012;
          this.catchK = Math.max(0, (this.catchK || 0) - dt / 0.35);
          this.rpm += (this.rpmT - this.rpm) * Math.min(1, dt / tau);
        }
        this.catchL = this.off ? 0 : this.catchL * Math.exp(-dt / 0.55); if (!this.cut) te = Math.max(te, 0.6 * this.catchL * (p.diesel > 0 ? 0.6 : 1));
        this.load += (te - this.load) * Math.min(1, dt / 0.05);
      } else {
        this.cut = false;
        te = this.loadT;
        this.rpm += (this.rpmT - this.rpm) * Math.min(1, dt / 0.2);
        this.load += (te - this.load) * Math.min(1, dt / 0.08);
      }
      this.thrEff = te;
      this.liftT = this.mode === 'ext' ? (this.loadT > 0.05 ? 0 : this.liftT + dt) : this.thr > 0.05 || this.mode !== 'free' ? 0 : this.liftT + dt;
      // the exhaust gas heats with load and cools off it (sound speed, so every pipe note, follows), with a little shimmer
      this.heat += (clamp(this.load, 0, 1) - this.heat) * Math.min(1, dt / (this.load > this.heat ? 1.5 : 4));
      this.cWobT += (this.rand() * 2 - 1) * 0.0002; this.cWobT *= 0.998; this.cWob += (this.cWobT - this.cWob) * 0.02;   // a slow, smooth drift (a jumpy one roughened the sound)
      const cNow = p.gasC * (0.93 + 0.14 * this.heat) * (1 + this.cWob);
      for (let q = 0; q < this.hot.length; q++) this.hot[q].retune(cNow);
      // blow-off: lifting sharply with boost built
      this.thrHi = Math.max(this.thrHi - dt * 2, te);
      if (p.turbo > 0 && p.bov !== 'none' && te < this.thrHi - 0.45 && this.boost > 0.12) {
        this.bovType = p.bov; this.bovP = clamp(this.boost, 0, 1); this.bovT = 0;
        this.bovDur = (p.bov === 'flutter' ? 0.35 + 0.6 * this.bovP : 0.25 + 0.6 * this.bovP) * this.fs;
        this.boost *= p.bov === 'flutter' ? 0.6 : 0.3;   // the valve dumps the pressure; flutter bleeds it back through the compressor
        this.thrHi = te;
      }
      // turbo boost builds with load and revs, with lag (from outside, the game's own boost)
      const bt = this.mode === 'ext' ? clamp(this.boostExt || 0, 0, 1) : clamp(this.load * 1.25 - 0.25, 0, 1) * clamp((this.rpm - p.idle * 1.3) / (p.redline * 0.45), 0, 1);
      this.boost += (bt - this.boost) * Math.min(1, dt / (this.mode === 'ext' ? 0.05 : bt > this.boost ? 0.9 : 0.35));
      this.spool = (this.spool || 0) * Math.exp(-dt / 0.4) + Math.max(0, bt - this.boost) * (1 - Math.exp(-dt / 0.4));   // how hard it's spooling now
      // the throttle plate: the inlet is narrow when the throttle is shut
      this.inlet.area = 0.08 + 1.6 * clamp(te, 0, 1);
    }

    // The starter, once per audio block (Free rev only). Returns the starter's and the compressions' push on the crank
    // (rpm/s) while the engine is not running, and starts it running when it catches.
    crankStep(dt) {
      const p = this.p, N = this.N, cyc = this.cycle, kick = p.stType === 'kick';
      const bat = 0.35 + 0.65 * clamp(p.battery, 0, 1);   // the battery's voltage under load, from its charge
      // the key going on and off
      if (this.keyOn && !this.keyWas) {
        if (!this.off) this.clashT = 0.3;                                       // already running: the pinion clashes with the spinning ring gear
        else if (kick) { this.kickT = 0.22; this.kKnock += 0.08; this.solS = 0; this.solA = 0.35; }              // a kick (or a pull): the ratchet catches
        else if (p.battery < 0.22) this.chatAcc = 0;                                  // a flat battery: the solenoid only chatters
        else { this.engaged = true; this.pinIn = false; this.engT = 0.03; this.solS = 0; this.solA = 1; this.kBlock += 0.22; }   // the solenoid throws the pinion in
        if (this.off) { this.fires = 0; this.compN = 0; }   // counting from this turn of the key
      }
      if (!this.keyOn && this.keyWas) {
        if (this.engaged) { this.engaged = false; this.pinIn = false; this.solS = 0; this.solA = 0.45; this.kKnock += 0.05; this.kBlock += 0.25; }   // the pinion springs back out
        this.chatAcc = -1;
      }
      this.keyWas = this.keyOn;
      // a flat battery: the solenoid clicks on and drops out again about twelve times a second
      if (this.chatAcc >= 0 && this.keyOn) {
        this.chatAcc += dt;
        if (this.chatAcc > 0.08) { this.chatAcc -= 0.06 + 0.04 * this.rand(); this.solS = 0; this.solA = 0.6; this.kBlock += 0.3; }
      }
      // engaging the starter on a running engine: teeth grinding on teeth for a moment
      if (this.clashT > 0) { this.clashT -= dt; if (this.rand() < 0.6) this.kKnock += 0.04 + 0.08 * this.rand(); }
      // the pinion meets the ring gear about 30 ms after the solenoid clicks, then the motor's contacts close
      if (this.engaged && !this.pinIn) { this.engT -= dt; if (this.engT <= 0) { this.pinIn = true; this.pinT = 0; this.grAvg = 0; this.kKnock += 0.12; } }
      if (this.pinT < 9) this.pinT += dt;
      const driving = this.off && this.pinIn, F = this.stF * bat, S = this.stS * bat;
      // the motor: on the ring gear it turns with the engine (unless the engine outruns it: the one-way clutch lets go),
      // out of it it runs down
      if (this.pinIn) {
        this.over = this.rpm > F;
        this.mRpm = this.over ? this.mRpm + (F - this.mRpm) * Math.min(1, dt / 0.08) : this.rpm;
      } else this.mRpm *= Math.exp(-dt / 0.3);
      if (!this.off) { this.compN = 0; this.stCur += (0 - this.stCur) * Math.min(1, dt / 0.05); return 0; }
      // the crank through this block, in small steps: the starter's torque and each cylinder's compression
      const H = 4, h = dt / H, ts = cyc === 360 ? 180 : 360;   // degrees from a cylinder's compression TDC to its next
      let r = this.rpm, th = this.crank, cur = 0;
      for (let k = 0; k < H; k++) {
        let td = 0;
        if (driving) td = Math.max(0, S * (1 - r / F));
        if (kick && this.kickT > 0) td = Math.max(0, this.stS * 2.1 * (1 - r / (this.stF * 0.9)));   // a leg (or an arm) through the ratchet
        let cmp = 0, cmpG = 0;
        for (let i = 0; i < N; i++) {
          let d = th - this.fire[i]; d = ((d % cyc) + cyc) % cyc; if (d > cyc / 2) d -= cyc;   // degrees from TDC, -cyc/2..cyc/2
          const x = d / 180;
          if (x > -1 && x < 1) { const g = compG(x) * (0.85 + 0.3 * this.cylVar[i]); cmp += g; if (N < 10 || p.lay.bank[i] === 0) cmpG += g; }   // (no two cylinders seal quite alike)
          // passing top dead center: a compression done, and once primed it may fire
          const d1 = d + r * 6 * h;
          if (d < 0 && d1 >= 0 && r > 5) {
            this.compN++;
            if (driving) this.thump = 0.7 + 0.6 * this.rand() * this.cylVar[i];   // over the top: the engine rocks on its mounts
            const primed = this.compN - p.catchN;
            // fuel and spark: the key held, or just kicked; in the game (ext) only when it says so (fireOk), just before it catches
            const ext = this.mode === 'ext', may = ext ? !!this.fireOk : primed > 0;
            if ((this.keyOn || this.kickT > -0.8) && may && r > 50) {
              const q = (ext ? 0.55 : Math.min(0.95, 0.3 + 0.2 * primed)) * (1 - 0.35 * p.cold) * (p.diesel > 0 ? clamp(r / (0.8 * p.crankRpm), 0, 1) : 1);
              if (this.rand() < q) {
                this.burnt[i] = 1; this.fires++;
                r += p.idle * 0.28 * Math.pow(4 / N, 0.5) * (0.8 + 0.4 * this.rand());   // the first bang throws the crank on
              } else this.fires = Math.max(0, this.fires - 1);
            }
          }
        }
        if (k === 0) this.resist = clamp((-cmpG - this.resLo) / Math.max(0.05, this.resHi - this.resLo), 0, 1);   // how hard the engine is fighting back now
        cmp *= this.cmpAbs;
        if (this.crankLoad && driving) cmp -= this.crankLoad * 0.5 * this.stS;   // (in the game: in gear, the starter also drags the car)
        // backlash: when the springing-back air overtakes the motor, the pinion's teeth rattle across to the other side
        if (driving) { const un = cmp > td * 0.9 && td > 0; if (un && !this.unload) this.kKnock += 0.02 + 0.02 * this.rand(); this.unload = un; }
        r = Math.max(0, r + (td + cmp) * h);
        th += r * 6 * h;
        cur += td / Math.max(1, this.stS) / H;
      }
      this.stCur += (cur - this.stCur) * Math.min(1, dt / 0.01);
      if (this.kickT > -9) this.kickT -= dt;
      const net = (r - this.rpm) / dt;
      // caught: a couple of firings in a row and the revs on their way up (a single catches on its first)
      if (this.mode === 'free' && this.fires >= (N <= 2 ? 1 : 2) && r > Math.min(0.45 * p.idle, 2 * p.crankRpm)) {
        this.off = false; this.flareT = 0; this.fires = 0;
      }
      return net;
    }

    // a new exhaust pulse for cylinder i: how strong this one is
    exhaustEvent(i) {
      const p = this.p;
      // stopped or cranking: only air pumped through (a little more with more compression), unless it fired
      let a = (0.22 + 0.78 * this.load) * this.cylVar[i];
      if (this.off) a = this.burnt[i] ? (0.5 + 0.3 * this.rand()) * this.cylVar[i] : 0.004 * clamp(p.comp, 0, 2) * clamp(this.rpm / 150, 0, 1);   // (cranking pushes little air: real recordings have almost no low end until it fires)
      this.burnt[i] = 0;
      const idleK = clamp(1.6 - this.rpm / (p.idle * 2), 0.15, 1);
      a *= 1 + p.jitter * idleK * idleK * (this.rand() * 2 - 1) * 0.9;     // lumpy cam: uneven combustion at idle, fading out quickly above it
      a *= 1 + 0.05 * ((this.rand() + this.rand() + this.rand()) * 2 / 3 - 1) * 1.7;   // no two combustions are alike
      this.jit[i] = this.rand() * (0.4 + 5 * p.jitter * idleK * idleK);   // degrees late (more smears the upper harmonics into hiss)
      this.plenK[i] = 1 + 0.025 * (this.rand() * 2 - 1);
      this.kn[i] = p.diesel > 0 && p.knockType !== 'block' ? p.diesel * KNOCK_PIPE * (0.6 + 0.4 * (1 - this.load)) * (0.8 + 0.4 * this.rand()) : 0;
      let miss = p.misfire * 0.12 * idleK + (this.missExt || 0);   // (missExt: a worn or lugging engine in the game)
      if (p.limit === 'float') miss += clamp((this.rpm - p.redline - 300) / 500, 0, 0.9);
      if (this.rand() < miss) a *= 0.08;
      if (this.cut) a *= 0.25;                                    // fuel cut: only air pumping through
      // crackle on the overrun: a little unburned fuel going off in the hot exhaust. A few pops a second at most
      // (crackle 1: about 4), fading as the exhaust cools over a couple of seconds after the lift
      if (p.crackle > 0 && this.thrEff < 0.05 && this.rpm > p.idle + 500 && this.pop === 0 && this.popT === 0) {
        const perSec = this.rpm / 60 / (this.cycle / 360) * this.N;
        if (this.rand() < p.crackle * 4 * Math.exp(-this.liftT / 1.5) / perSec) {
          this.popT = Math.floor(this.rand() * 0.02 * this.fs) + 1; this.popAmp = 0.35 + 0.35 * this.rand();
          this.popMore = this.rand() < 0.3 ? 1 + (this.rand() < 0.4 ? 1 : 0) : 0;   // sometimes a quick double or triple bang
        }
      }
      this.amp[i] = a;
    }

    process(outL, outR, n) {
      const p = this.p;
      if (!p) { outL.fill(0); if (outR !== outL) outR.fill(0); return; }
      const fs = this.fs, N = this.N, cyc = this.cycle;
      this.engine(n / fs);
      const dps = this.rpm * 6 / fs;                  // crank degrees per sample
      const pulseDeg = this.off ? clamp(this.rpm * 6 * 0.018, 4, p.pulse) : p.pulse;   // cranking: a blowdown still lasts milliseconds
      // the pulse's rise: a share of its length, but never quicker than RISE_MIN seconds (the valve takes time to open
      // and the gas to get going); without that floor, high-rpm pulses grew razor sharp and buzzed
      const pulseSec = pulseDeg / (this.rpm * 6), rise = Math.min(0.45, Math.max(0.05 + 0.07 * (1 - p.diesel), RISE_MIN * (1 - 0.6 * p.diesel) / pulseSec));
      // turbulence riding on each pulse: dark and faint in a gas engine (more of it sounded like static), sharper in a diesel
      const nz = 0.04 + 0.1 * this.load * this.load + 0.04 * p.diesel;
      const tnA = 0.035 + 0.025 * p.diesel;
      const iampNow = (0.15 + 0.85 * clamp(this.thrEff, 0, 1)) * 0.5;
      const mic = this.mic, mixEx = p.mixEx, mixIn = p.mixIn, mixMe = p.mixMech;
      let gEx = 1, gIn = 0.12, gMe = 0.1;
      if (mic === 'bay') { gEx = 0.3; gIn = 0.9; gMe = 1.0; } else if (mic === 'cabin') { gEx = 0.55; gIn = 0.35; gMe = 0.45; }
      const cabA = 1 - Math.exp(-2 * Math.PI * 650 / fs);
      // whistle: the shaft speed follows boost and exhaust flow (revs), so it sits around 1-3 kHz under load instead of
      // racing to 8 kHz whenever boost is held (as it is in gear); loudest while spooling up, quieter once it's steady
      const wF = 700 + 2300 * this.boost * (0.45 + 0.55 * Math.min(1, this.rpm / p.redline));
      const wA = p.turbo * 0.06 * (0.45 * Math.pow(this.boost, 1.5) + Math.min(0.6, this.spool * 1.5));
      const hissA = 0.05 * Math.pow(clamp(this.thrEff, 0, 1), 2) * (0.3 + this.rpm / p.redline);   // air rushing past the throttle, only when it's well open
      const master = p.master * this.norm * OUT_GAIN;
      const bovMic = mic === 'bay' ? 1 : mic === 'cabin' ? 0.55 : 0.45;
      const J = this.J, pipes = this.pipes, outs = this.outs;
      // The starter's sound this block. Real starters (a Toyota 1G-FE, a 4A-FE from the driver's seat, V8s and fours cranking)
      // are not noise: they are the pinion's teeth meshing with the ring gear, a stack of harmonics on the tooth rate
      // (about 350-600 Hz). The pinion has ten teeth and no two hit alike, and that pattern, repeating every turn of it, puts
      // sidebands round every harmonic: a growl, not a whistle. Three things make it "roo, ta-ta-ta":
      //  - the motor winding up is one long, purer "roo" (about a quarter second, the pitch climbing, then sagging);
      //  - then the teeth only bear hard while the engine fights the starter. When a cylinder goes over the top it runs ahead,
      //    the teeth go slack and the growl cuts out, coming back with a sharp edge on the next one (12-15 dB on a four or
      //    a six; about 6 on a V8, whose cylinders overlap);
      //  - each growl slides down in pitch as the compression slows the motor.
      // (Bursts of noise for the teeth, however well they matched the recordings' spectrum, were heard as static.)
      const red = p.stType === 'reduction', stOn = this.mRpm > 3 || this.solS >= 0 || this.gate > 0.001;
      const motHz = this.mRpm * this.stRatio / 60, bdt = n / fs;
      const curK = clamp(this.stCur, 0, 1.3);
      this.stCurS += (curK - this.stCurS) * Math.min(1, bdt / 0.3);
      const crk = this.pinIn && this.off, roo = clamp(1 - (this.pinT - 0.2) / 0.06, 0, 1);   // 1 while the motor winds up, then gone
      const r01 = clamp((this.resist - 0.3) / 0.25, 0, 1);   // how firmly the teeth are bearing
      // the pitch: the crank's speed, climbing over a tenth of a second as the motor winds up
      if (crk) {
        this.grAvg += (this.rpm - this.grAvg) * Math.min(1, bdt / (this.pinT < 0.3 ? 0.06 : 0.35));
        // the slide: it sags while the engine fights back and springs up again as it lets go (recordings: 10-25% a beat)
        this.grDev += ((1 - 2 * r01) * (N <= 4 ? 0.17 : N <= 8 ? 0.15 : 0.1) - this.grDev) * Math.min(1, bdt / (r01 > 0.5 ? 0.06 : 0.025));
        const want = this.grAvg * (1 + this.grDev * (1 - 0.7 * roo)) * (1 - 0.6 * Math.exp(-this.pinT / 0.06));
        this.grRpm += (want - this.grRpm) * Math.min(1, bdt / 0.008);
      } else this.grRpm *= Math.exp(-bdt / 0.12);
      const toothHz = p.ringTeeth * this.grRpm / 60 * (red ? 1 : 0.84);   // (the old direct-drive ones growl lower)
      // the gate: open while the engine fights back (and all through the wind-up), nearly shut as it lets go
      const depth = N <= 6 ? 0.1 : N <= 8 ? 0.22 : 0.3;
      const open = Math.max(roo * 0.75, depth + (1 - depth) * r01 * r01 * (3 - 2 * r01));
      const gateT = crk ? open * Math.min(1, this.grRpm / (0.35 * p.crankRpm)) : 0;
      const gUp = 1 - Math.exp(-1 / (0.005 * fs)), gDn = 1 - Math.exp(-1 / (0.011 * fs));
      const pat = red ? [1, 0.35, 1.5, 0.7, 1.9, 0.3, 1.2, 0.25, 1.7, 0.6] : [1.4, 0.25, 1.9, 0.5, 1.1, 0.2, 2.0, 0.4, 0.85];
      const patK = 1 - 0.8 * roo;   // (the wind-up is purer: the teeth bear lightly and evenly)
      // the housing and flywheel the teeth ring: wide humps, so the sliding pitch moves through them like a vowel
      const grFc = red ? [520, 1060, 1750, 2700] : [430, 880, 1450, 2200], grW = [1.0, 0.75, 0.45, 0.22];
      const micK = mic === 'cabin' ? GR_C : mic === 'bay' ? GR_B : GR_X;
      const stG = ST_GAIN * p.stVol * (mic === 'bay' ? 0.09 : mic === 'cabin' ? 0.034 : 0.07);
      const grLpA = 1 - Math.exp(-2 * Math.PI * (mic === 'cabin' ? 2300 : 4000) / fs), nzA = 1 - Math.exp(-2 * Math.PI * 1800 / fs), hpB = 1 - Math.exp(-2 * Math.PI * 160 / fs);
      // the motor's hum under it (felt more than heard, strongest in the cabin): lines at fixed ratios of its speed
      this.hmS += (motHz * (crk ? this.grRpm / Math.max(1, this.rpm) : 1) - this.hmS) * Math.min(1, bdt / 0.03);
      const f0 = clamp(this.hmS * (red ? 0.39 : 1.5), 28, 110), humK = mic === 'cabin' ? 1 : mic === 'bay' ? 0.5 : 0.35;
      const hmF0 = f0, hmF1 = f0 * 1.64, hmF2 = f0 * 2.28, hmF3 = f0 * 2.75, big = Math.pow(4 / Math.max(2, N), 0.3);
      for (let k = 0; k < n; k++) {
        this.crank += dps; if (this.crank >= cyc) this.crank -= cyc;
        const cr = this.crank;
        for (let q = 0; q < pipes.length; q++) pipes[q].arrive();
        // cylinders: pulses in at the valves; a shut valve reflects
        for (let i = 0; i < N; i++) {
          let c = cr - this.evo[i]; if (c < 0) c += cyc;
          if (c < this.prevE[i] - 1) this.exhaustEvent(i);   // wrapped round (- 1: the stored angle is rounded, and at rest it must not count)
          this.prevE[i] = c;
          let inj = 0;
          const cj = c - this.jit[i], pd = pulseDeg * this.plenK[i];
          if (cj >= 0 && cj < pd) {
            const u = cj / pd;
            const env = u < rise ? 0.5 - 0.5 * Math.cos(u / rise * 3.1416) : Math.exp(-(u - rise) / (1 - rise) * 4.5);
            this.tn += tnA * ((this.rand() * 2 - 1) - this.tn);
            inj = this.amp[i] * env * (1 + nz * this.tn * 3);
            // diesel knock in the exhaust: the sudden combustion pressure rise gives the pulse a sharp front
            if (this.kn[i] > 0) inj += this.amp[i] * this.kn[i] * Math.exp(-cj / (this.rpm * 6) / 0.00035);
          }
          const R = this.runners[i];
          R.sA = (c < this.openDeg ? 0.25 : 0.92) * R.atA + inj;
          let ci = cr - this.ivo[i]; if (ci < 0) ci += cyc;
          if (ci < this.prevI[i] - 1) { this.iamp[i] = iampNow * this.cylVar[i] * (1 + 0.08 * (this.rand() * 2 - 1)); this.kTick += p.tick * (0.75 + 0.5 * this.rand()) * this.mechK; }
          this.prevI[i] = ci;
          let ij = 0;
          if (ci < 80) { const u = ci / 80; ij = -this.iamp[i] * Math.sin(u * Math.PI); }
          const I = this.iruns[i];
          I.sA = (ci < this.iopenDeg ? 0.3 : 0.92) * I.atA + ij;
          let cc = cr - this.fire[i]; if (cc < 0) cc += cyc;
          if (cc < this.prevC[i] - 1) {
            const hit = this.off ? (this.burnt[i] ? 0.9 : 0.01 * p.comp) : this.cut ? 0.15 : 0.25 + 0.75 * this.load;   // cranking: a dull thud per compression
            this.kBlock += hit * this.cylVar[i] * this.mechK;
            if (p.diesel > 0 && p.knockType !== 'pipe') {   // louder at idle and light load (longer ignition delay)
              const k = p.diesel * (0.55 + 0.45 * (1 - this.load)) * (0.75 + 0.5 * this.rand());
              this.kKnock += k * this.mechK; this.kBlock += k * 0.4 * this.mechK;
            }
            this.kTick += p.tick * 0.6 * (0.75 + 0.5 * this.rand()) * this.mechK;
          }
          this.prevC[i] = cc;
        }
        for (let j = 0; j < J.length; j++) junction(J[j]);
        // overrun crackle: a burst of noise into the collector
        if (this.popT > 0 && --this.popT === 0) this.pop = Math.floor(0.014 * fs);
        if (this.pop > 0) {
          // a "bap": a quick thump of pressure with some dark noise in it, not a burst of static
          const t = 0.014 - this.pop / fs, env = (t < 0.0007 ? t / 0.0007 : Math.exp(-(t - 0.0007) / 0.003));
          this.popLp += 0.2 * ((this.rand() * 2 - 1) - this.popLp);
          const e = this.popAmp * env * (0.7 + 1.4 * this.popLp);
          this.coll[0].sA += e; if (this.nb === 2) this.coll[1].sA += e * 0.7;
          if (--this.pop === 0 && this.popMore > 0) { this.popMore--; this.popT = Math.floor((0.025 + 0.03 * this.rand()) * fs); this.popAmp *= 0.6 + 0.5 * this.rand(); }
        }
        // intake hiss through the throttle
        this.hissLp += 0.05 * ((this.rand() * 2 - 1) - this.hissLp); this.hissLp2 += 0.05 * (this.hissLp - this.hissLp2);   // a dark induction whoosh (brighter sounded like static)
        this.inlet.sA += hissA * this.hissLp2 * 6;
        // what comes out
        const e0 = outs[0].step(), e1 = outs.length > 1 ? outs[1].step() : e0;
        const intake = this.inOut.step();
        for (let q = 0; q < pipes.length; q++) pipes[q].send();
        // engine block, diesel clatter, valvetrain
        let me = 0;
        const kb = this.kBlock, kt = this.kTick * (0.4 + 0.6 * this.rand());
        for (let q = 0; q < this.block.length; q++) me += this.block[q].tick(kb);
        if (this.kKnock > 0 || this.knockR[0].y1 !== 0) {
          // each mode struck a little differently every time, so no two clacks are the same tone
          const kk = this.kKnock;
          for (let q = 0; q < this.knockR.length; q++) me += this.knockR[q].tick(kk > 0 ? kk * (0.6 + 0.8 * this.rand()) : 0) * KNOCK_BLOCK;
          this.kKnock = 0;
        }
        for (let q = 0; q < this.tickR.length; q++) me += this.tickR[q].tick(kt) * Math.pow(this.rpm / 1000, 0.3) * 0.5;
        this.kBlock = this.kTick = 0;
        // turbo whistle and spool hiss
        let tw = 0;
        if (wA > 0) {
          this.wPh += wF / fs; if (this.wPh > 1) this.wPh -= 1;
          this.spoolLp += 0.08 * ((this.rand() * 2 - 1) - this.spoolLp);
          tw = wA * (Math.sin(this.wPh * 6.2832) + 0.6 * this.spoolLp * 3);
        }
        // blow-off valve or compressor flutter
        let bo = 0;
        if (this.bovT >= 0) {
          const t = this.bovT / fs, u = this.bovT / this.bovDur, P = this.bovP, wn = this.rand() * 2 - 1;
          if (this.bovType === 'bov') {
            // a puff of air: soft and dull at low boost, sharp and bright with a crack at high boost
            const env = (t < 0.004 ? t / 0.004 : 1) * Math.exp(-u * 3.2);
            bo = this.bovF.tick(wn, (600 + 3400 * P) * (1 - 0.4 * u), 0.9, fs) * env * (0.5 + 0.8 * P);
            this.bovHp += 0.5 * (wn - this.bovHp);
            if (P > 0.3 && t < 0.02) bo += (wn - this.bovHp) * (P - 0.3) * 1.6 * (1 - t / 0.02);
            this.bovLp += 0.02 * (wn - this.bovLp);
            if (t < 0.15) bo += this.bovLp * 5 * (1 - P) * (1 - t / 0.15) * env;   // the low whump of air
          } else {
            // compressor surge: air chugging back out through the compressor in puffs ("chu-chu-chu"), slowing as it dies.
            // Each puff swells and fades (never quite silent between them), is broad rushing air whose pitch drops
            // through the puff, with a low body under it. (Narrow spikes of narrow noise sounded like ticks.)
            this.bovPh += (9 + 13 * P) * (1 - 0.5 * u) * (0.92 + 0.16 * this.bovJ) / fs;
            if (this.bovPh >= 1) { this.bovPh -= 1; this.bovJ = this.rand(); this.bovK = 0.75 + 0.5 * this.rand(); }   // every puff a little different
            const ph = this.bovPh, sw = 0.5 - 0.5 * Math.cos(ph * 6.2832);
            const am = 0.18 + 0.82 * Math.pow(sw, 1.6) * this.bovK;
            const env = (t < 0.012 ? t / 0.012 : 1) * Math.exp(-u * 2.4);
            const air = this.bovF2.tick(wn, (900 + 1700 * P) * (1.25 - 0.45 * ph), 1.3, fs);   // broad: q 1.3
            this.bovHp += 0.35 * (wn - this.bovHp);
            this.bovLp += 0.03 * (wn - this.bovLp);
            bo = (air * 1.1 + (wn - this.bovHp) * 0.25 + this.bovLp * 3.5) * am * env * (0.6 + 0.7 * P) * 0.7;
          }
          bo *= p.bovVol * bovMic * 0.13;
          if (++this.bovT >= this.bovDur) this.bovT = -1;
        }
        // the starter motor
        let st = 0, stR = 0;
        if (stOn) {
          const wn = this.rand() * 2 - 1, TAU = 6.283185307;
          this.gate += (gateT > this.gate ? gUp : gDn) * (gateT - this.gate);
          // the teeth: each one a push that lets go, as hard as that tooth of the pinion always hits (with a little chance in it)
          this.phM += toothHz / fs * this.tLen;
          if (this.phM >= 1) {
            this.phM -= 1; this.tooth = (this.tooth + 1) % pat.length;
            this.tAmp = (1 + patK * (pat[this.tooth] - 1)) * (0.88 + 0.24 * this.rand());
            this.tLen = 1 + patK * (0.16 * (pat[(this.tooth + 3) % pat.length] - 0.95) + 0.03 * (this.rand() - 0.5));   // (nor are they evenly spaced)
          }
          const u = this.phM, push = this.tAmp * ((u < 0.12 ? u / 0.12 : Math.exp(-(u - 0.12) * 4.5)) - 0.27);
          this.grN += nzA * (wn - this.grN); this.grN2 += nzA * (this.grN - this.grN2);   // grease and brushes: dark, and only a little
          const x = push + this.grN2 * GR_NOISE * 6 * (0.35 + Math.max(0, push));
          let gr = 0.3 * Math.sin(TAU * u) * this.tAmp;
          for (let j = 0; j < 4; j++) gr += grW[j] * this.grF[j].tick(x, grFc[j], 0.75, fs) * 1.6;
          this.grLp += grLpA * (gr - this.grLp); this.grLp2 += grLpA * (this.grLp - this.grLp2);
          this.grHp += hpB * (this.grLp2 - this.grHp);
          stR = (this.grLp2 - this.grHp) * this.gate * micK;
          // the solenoid: a hard metallic click as the plunger slams in (and a lighter one as it drops out)
          if (this.solS >= 0) {
            const t = this.solS / fs;
            stR += (this.solA * 0.53 * wn * Math.exp(-t / 0.0012) + this.solA * 0.3 * Math.sin(t * TAU * 1900) * Math.exp(-t / 0.005)) * SOL_K;
            if (++this.solS > 0.04 * fs) this.solS = -1;
          }
          // the low end: the motor's hum, and a thump as each compression lets go
          const ph = this.hmPh;
          ph[0] += hmF0 / fs; ph[1] += hmF1 / fs; ph[2] += hmF2 / fs; ph[3] += hmF3 / fs;
          for (let j = 0; j < 4; j++) if (ph[j] >= 1) ph[j] -= 1;
          const hum = Math.sin(TAU * ph[0]) + 0.4 * Math.sin(TAU * ph[1]) + 0.5 * Math.sin(TAU * ph[2]) + 0.35 * Math.sin(TAU * ph[3]);
          const th = this.thump; this.thump = 0;
          st = (hum * this.gate * HUM_K + (this.thF[0].tick(th * 60, 62, 0.35, fs) + 0.35 * this.thF[1].tick(th * 60, 140, 0.4, fs)) * THUMP_K * big) * humK * stG * 0.9;
          stR *= stG * GR_GAIN;
          if (mic !== 'cabin') { st += stR; stR = 0; }   // (inside, the growl comes through the floor and firewall, so it skips the cabin's muffling below)
        }
        const ins = (intake + tw) * gIn * mixIn + bo + st, mech = me * 0.12 * gMe * mixMe;
        let l, r;
        if (outs.length > 1) { l = (e0 + 0.35 * e1) * 0.8; r = (e1 + 0.35 * e0) * 0.8; } else { l = r = e0; }
        l = l * gEx * mixEx + ins + mech + tw * 0.15;
        r = r * gEx * mixEx + ins + mech + tw * 0.15;
        if (mic === 'cabin') {
          // through the firewall and body: the highs are mostly gone
          const cl = this.cabL, crr = this.cabR;
          cl[0] += cabA * (l - cl[0]); cl[1] += cabA * (cl[0] - cl[1]); l = cl[1] * 2.2;
          crr[0] += cabA * (r - crr[0]); crr[1] += cabA * (crr[0] - crr[1]); r = crr[1] * 2.2;
          l += stR; r += stR;
        }
        // remove any DC, set the level, and soft-clip
        const yl = l - this.dcxL + 0.995 * this.dcyL; this.dcxL = l; this.dcyL = yl;
        const yr = r - this.dcxR + 0.995 * this.dcyR; this.dcxR = r; this.dcyR = yr;
        // a limiter: never let anything drive the output into clipping (it crackles on speakers)
        const xl = yl * master, xr = yr * master, pk = Math.max(Math.abs(xl), Math.abs(xr));
        if (pk * this.limG > 0.8) this.limG = 0.8 / pk; else this.limG += (1 - this.limG) * 1.5e-4;
        const ol = Math.tanh(xl * this.limG), or = Math.tanh(xr * this.limG);
        outL[k] = ol; if (outR !== outL) outR[k] = or;
        if (this.rec) {
          this.recL[this.recI] = ol; this.recR[this.recI] = or;
          if (++this.recI === this.recL.length) {
            if (this.post) this.post({ type: 'rec', L: this.recL, R: this.recR }, [this.recL.buffer, this.recR.buffer]);
            this.recL = new Float32Array(8192); this.recR = new Float32Array(8192); this.recI = 0;
          }
        }
      }
      this.statN += n;
      if (this.statN > fs / 30 && this.post) {
        this.statN = 0;
        this.post({ type: 'stat', rpm: this.rpm, load: this.load, thr: this.thrEff, boost: this.boost, cut: this.cut, v: this.v, off: this.off, gear: this.gear, crank: this.pinIn || this.kickT > 0, mRpm: this.mRpm });
      }
    }
  };
}

const eslOrder = (o, cycle = 720) => { const a = []; o.forEach((c, k) => a[c - 1] = k * cycle / o.length); return a; };
const ESL_LAYOUTS = {
  single:   { name: 'Single, four-stroke', cyl: 1, fire: [0], bank: [0] },
  single2:  { name: 'Single, two-stroke', cyl: 1, cycle: 360, fire: [0], bank: [0], twoStroke: true },
  vtwin45:  { name: 'V-twin 45°, single crankpin (fires 405° / 315°)', cyl: 2, fire: [0, 405], bank: [0, 0] },
  ptwin360: { name: 'Parallel twin, 360° crank (British)', cyl: 2, fire: [0, 360], bank: [0, 0] },
  ptwin180: { name: 'Parallel twin, 180° crank', cyl: 2, fire: [0, 180], bank: [0, 0] },
  ptwin270: { name: 'Parallel twin, 270° crank', cyl: 2, fire: [0, 270], bank: [0, 0] },
  vtwin90:  { name: 'V-twin 90° (fires 270° / 450°)', cyl: 2, fire: [0, 270], bank: [0, 1], banks: 2 },
  boxer2:   { name: 'Boxer twin (fires every 360°)', cyl: 2, fire: [0, 360], bank: [0, 1], banks: 2 },
  i3:       { name: 'Inline-3, 3-into-1', cyl: 3, fire: eslOrder([1, 2, 3]), bank: [0, 0, 0] },
  i4_41:    { name: 'Inline-4, 4-into-1 header', cyl: 4, fire: eslOrder([1, 3, 4, 2]), bank: [0, 0, 0, 0], order: '1-3-4-2' },
  i4_421:   { name: 'Inline-4, 4-2-1 header', cyl: 4, fire: eslOrder([1, 3, 4, 2]), bank: [0, 1, 1, 0], banks: 2, order: '1-3-4-2' },
  boxer4:   { name: 'Flat-4, unequal-length headers', cyl: 4, fire: eslOrder([1, 3, 2, 4]), bank: [0, 1, 0, 1], banks: 2, runMul: [1.5, 1.4, 0.65, 0.6], order: '1-3-2-4' },
  i5:       { name: 'Inline-5, 5-into-1', cyl: 5, fire: eslOrder([1, 2, 4, 5, 3]), bank: [0, 0, 0, 0, 0], order: '1-2-4-5-3' },
  i6_61:    { name: 'Inline-6, 6-into-1 manifold', cyl: 6, fire: eslOrder([1, 5, 3, 6, 2, 4]), bank: [0, 0, 0, 0, 0, 0], order: '1-5-3-6-2-4' },
  i6_621:   { name: 'Inline-6, 6-2-1 header (front three, rear three)', cyl: 6, fire: eslOrder([1, 5, 3, 6, 2, 4]), bank: [0, 0, 0, 1, 1, 1], banks: 2, order: '1-5-3-6-2-4' },
  v6_60:    { name: 'V6 60°, even fire', cyl: 6, fire: eslOrder([1, 2, 3, 4, 5, 6]), bank: [0, 1, 0, 1, 0, 1], banks: 2, order: '1-2-3-4-5-6' },
  v8_cross: { name: 'V8 cross-plane (American)', cyl: 8, fire: eslOrder([1, 8, 4, 3, 6, 5, 7, 2]), bank: [0, 1, 0, 1, 0, 1, 0, 1], banks: 2, order: '1-8-4-3-6-5-7-2' },
  v8_flat:  { name: 'V8 flat-plane (exotic)', cyl: 8, fire: eslOrder([1, 5, 3, 7, 4, 8, 2, 6]), bank: [0, 0, 0, 0, 1, 1, 1, 1], banks: 2, order: '1-5-3-7-4-8-2-6' },
  v10:      { name: 'V10 even fire', cyl: 10, fire: eslOrder([1, 6, 5, 10, 2, 7, 3, 8, 4, 9]), bank: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1], banks: 2, order: '1-6-5-10-2-7-3-8-4-9' },
  v12:      { name: 'V12 60°', cyl: 12, fire: eslOrder([1, 7, 5, 11, 3, 9, 6, 12, 2, 8, 4, 10]), bank: [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1], banks: 2, order: '1-7-5-11-3-9-6-12-2-8-4-10' },
};
for (const k in ESL_LAYOUTS) { const L = ESL_LAYOUTS[k]; L.cycle = L.cycle || 720; L.banks = L.banks || 1; }

const ESL_DEF = { idle: 800, redline: 6500, limit: 'cut', revUp: 5000, revDown: 3500, hang: 0, pulse: 90, jitter: 0.1, misfire: 0, diesel: 0, knockType: 'pipe', crackle: 0,
  merge: 'y', runner: 0.5, spread: 0.1, collector: 0.4, mid: 1.2, muffler: 0.6, chamber: 0.5, tail: 1.5, gasC: 480, bright: 1,
  turbo: 0, bov: 'bov', bovVol: 0.8, intakeLen: 0.35, mixEx: 1, mixIn: 0.6, mixMech: 0.6, tick: 0.3, master: 0.8,
  stType: 'reduction', crankRpm: 220, comp: 1, ringTeeth: 130, catchN: 4, flare: 1.35, battery: 1, cold: 0, stVol: 1 };

/* Presets: the kinds of engines in the game, and a few classics to compare */
const ESL_PRESETS = {
  '22r':     { name: 'Toyota 22R 2.4 four (the pickup)', stType: 'reduction', crankRpm: 200, comp: 1.0, ringTeeth: 110, catchN: 5, flare: 1.3, layout: 'i4_41', idle: 800, redline: 5500, limit: 'float', revUp: 3200, revDown: 2400, runner: 0.3, spread: 0.05, collector: 0.6, mid: 1.4, muffler: 0.7, chamber: 0.55, tail: 1.8, jitter: 0.15, pulse: 100, mixMech: 0.7, tick: 0.5, bright: 0.8 },
  // the 1991 Celica ST's 1.6 twin-cam 16-valve: a smooth, eager economy four, 103 hp at 6,000, a cast 4-2-1 manifold,
  // catalytic converter, resonator and muffler; quiet shim-over-bucket valvetrain; ECU limiter at 6,500
  '4afe':    { name: 'Toyota 4A-FE 1.6 twin-cam four (the Celica)', stType: 'reduction', crankRpm: 260, comp: 0.9, ringTeeth: 110, catchN: 3, flare: 1.5, layout: 'i4_421', master: 1.0, idle: 800, redline: 6500, limit: 'cut', revUp: 5200, revDown: 3800, hang: 1.2, runner: 0.32, spread: 0.06, collector: 0.45, mid: 1.6, muffler: 0.82, chamber: 0.55, tail: 1.4, gasC: 480, pulse: 105, jitter: 0.04, bright: 0.7, mixIn: 0.75, mixMech: 0.55, tick: 0.2 },
  'k20':     { name: 'Honda K20 2.0 four, 4-2-1', stType: 'reduction', crankRpm: 280, comp: 1.0, ringTeeth: 120, catchN: 2, flare: 1.5, layout: 'i4_421', idle: 850, redline: 8600, revUp: 6500, revDown: 4500, runner: 0.42, collector: 0.4, mid: 1.0, muffler: 0.5, chamber: 0.45, tail: 1.1, jitter: 0.03, bright: 1.2, mixIn: 0.9 },
  'metro':   { name: 'Geo Metro 1.0 three', stType: 'reduction', crankRpm: 250, comp: 0.9, ringTeeth: 100, catchN: 3, flare: 1.4, layout: 'i3', idle: 850, redline: 5800, revUp: 4500, revDown: 3200, runner: 0.3, muffler: 0.7, tail: 1.6, mixMech: 0.7 },
  'boxer':   { name: 'Subaru flat-4 turbo, unequal headers', stType: 'reduction', crankRpm: 230, comp: 1.0, ringTeeth: 120, catchN: 3, flare: 1.4, layout: 'boxer4', bov: 'flutter', idle: 800, redline: 7000, revUp: 5500, revDown: 4000, turbo: 0.45, runner: 0.6, muffler: 0.5, tail: 1.6 },
  'audi5':   { name: 'Inline-5 turbo (rally style)', stType: 'reduction', crankRpm: 230, comp: 1.0, ringTeeth: 130, catchN: 3, flare: 1.4, layout: 'i5', idle: 850, redline: 7000, turbo: 0.4, runner: 0.55, muffler: 0.45, tail: 1.5 },
  '2jz':     { name: 'Inline-6, 6-2-1 header, turbo (2JZ style)', stType: 'reduction', crankRpm: 220, comp: 1.0, ringTeeth: 130, catchN: 3, flare: 1.35, layout: 'i6_621', idle: 750, redline: 7000, revUp: 5000, turbo: 0.5, runner: 0.5, muffler: 0.5, tail: 1.6 },
  'i6na':    { name: 'Inline-6 NA, 6-into-1', stType: 'reduction', crankRpm: 220, comp: 1.0, ringTeeth: 130, catchN: 3, flare: 1.4, layout: 'i6_61', idle: 750, redline: 7500, revUp: 5500, runner: 0.7, muffler: 0.45, bright: 1.1 },
  'v6':      { name: 'V6 60°, Y-pipe', stType: 'reduction', crankRpm: 220, comp: 1.0, ringTeeth: 130, catchN: 3, flare: 1.4, layout: 'v6_60', idle: 750, redline: 6500, runner: 0.5, muffler: 0.55 },
  'sbc':     { name: 'Small-block V8, cross-plane, dual exhaust', stType: 'direct', crankRpm: 170, comp: 1.2, ringTeeth: 153, catchN: 4, flare: 1.6, layout: 'v8_cross', merge: 'dual', idle: 700, redline: 6000, revUp: 4200, revDown: 3000, runner: 0.8, spread: 0.15, collector: 0.5, muffler: 0.5, chamber: 0.6, tail: 2.5, gasC: 450, jitter: 0.35, pulse: 130, bright: 0.6, tick: 0.15 },
  'sbcY':    { name: 'Cross-plane V8, single exhaust (Y-pipe)', stType: 'direct', crankRpm: 170, comp: 1.2, ringTeeth: 153, catchN: 4, flare: 1.6, layout: 'v8_cross', merge: 'y', idle: 700, redline: 6000, revUp: 4200, revDown: 3000, runner: 0.8, spread: 0.15, collector: 0.5, muffler: 0.55, chamber: 0.6, tail: 2.5, gasC: 450, jitter: 0.35, pulse: 130, bright: 0.6, tick: 0.15 },
  'lumpy':   { name: 'Big-cam V8, lumpy idle, open pipes', stType: 'direct', crankRpm: 160, comp: 1.4, ringTeeth: 168, catchN: 5, flare: 1.7, layout: 'v8_cross', merge: 'dual', idle: 950, redline: 6800, revUp: 5000, revDown: 3500, runner: 0.8, spread: 0.2, collector: 0.5, muffler: 0.25, chamber: 0.45, tail: 1.8, gasC: 460, jitter: 0.9, misfire: 0.15, crackle: 0.3, pulse: 125, bright: 0.7, tick: 0.15 },
  'flat8':   { name: 'Flat-plane V8 (exotic)', stType: 'reduction', crankRpm: 260, comp: 1.0, ringTeeth: 140, catchN: 2, flare: 1.6, layout: 'v8_flat', merge: 'dual', idle: 1000, redline: 8500, revUp: 8000, revDown: 6000, runner: 0.4, muffler: 0.25, chamber: 0.4, tail: 0.9, bright: 1.3, pulse: 80 },
  'v10':     { name: 'V10 even fire (race)', layout: 'v10', merge: 'dual', idle: 1100, redline: 9500, revUp: 11000, revDown: 8000, runner: 0.45, muffler: 0.15, chamber: 0.3, tail: 0.7, bright: 1.3, pulse: 80 },
  'v12':     { name: 'V12 60°', layout: 'v12', merge: 'dual', idle: 900, redline: 8500, revUp: 7000, revDown: 5000, runner: 0.5, muffler: 0.3, tail: 1.2, bright: 1.2, pulse: 85 },
  // the Mk3 Golf / Jetta 1.9 TDI (1Z / AHU): direct-injection turbodiesel four, 90 hp at 3,750, 210 Nm at 1,900, a small
  // Garrett turbo off a cast 4-into-1 manifold, cat and muffler; the classic TDI clatter at idle; governed at 4,500
  'tdi':     { name: 'VW 1.9 TDI four (Mk3 Golf / Jetta)', stType: 'reduction', crankRpm: 220, comp: 1.6, ringTeeth: 130, catchN: 6, flare: 1.2, layout: 'i4_41', bov: 'none', idle: 850, redline: 4500, limit: 'governor', revUp: 2600, revDown: 2000, diesel: 0.4, turbo: 0.55, runner: 0.25, spread: 0.05, collector: 0.35, mid: 1.6, muffler: 0.6, chamber: 0.5, tail: 1.6, gasC: 420, pulse: 75, jitter: 0.08, bright: 0.75, mixIn: 0.6, mixMech: 0.85, tick: 0.25 },
  'cummins': { name: 'Cummins 6.7 turbodiesel six (the Ram)', stType: 'reduction', crankRpm: 180, comp: 1.8, ringTeeth: 159, catchN: 6, flare: 1.15, layout: 'i6_61', bov: 'none', idle: 750, redline: 3200, limit: 'governor', revUp: 1800, revDown: 1300, diesel: 0.4, turbo: 0.75, runner: 0.25, collector: 0.3, muffler: 0.6, chamber: 0.6, tail: 2.6, gasC: 420, pulse: 70, mixMech: 0.9, tick: 0.2, bright: 0.7 },
  'semi':    { name: 'Cat 3406E 14.6 big-rig diesel, stacks', stType: 'reduction', crankRpm: 150, comp: 1.9, ringTeeth: 172, catchN: 7, flare: 1.1, layout: 'i6_61', bov: 'none', idle: 650, redline: 2100, limit: 'governor', revUp: 900, revDown: 650, diesel: 0.4, turbo: 0.6, runner: 0.35, collector: 0.5, muffler: 0.2, chamber: 0.7, tail: 3.6, gasC: 420, pulse: 75, mixMech: 0.8, bright: 0.7 },
  // the pickups' diesels: the first Cummins (12 valves, a mechanical pump: the loudest clatter of them), the International
  // 7.3 V8 behind Ford's Power Stroke (oil-fired injectors, an uneven V8 beat under the rattle), and the Duramax (common
  // rail and pilot injection: quiet at idle, mostly turbo when it pulls)
  'cummins12': { name: 'Cummins 5.9 12-valve six (first-generation Ram)', stType: 'reduction', crankRpm: 170, comp: 1.8, ringTeeth: 159, catchN: 5, flare: 1.15, layout: 'i6_61', bov: 'none', idle: 780, redline: 2700, limit: 'governor', revUp: 1500, revDown: 1100, diesel: 0.55, turbo: 0.55, runner: 0.25, collector: 0.35, muffler: 0.48, chamber: 0.55, tail: 2.9, gasC: 420, pulse: 66, jitter: 0.14, mixMech: 1.1, tick: 0.32, bright: 0.8 },
  'psd73':   { name: 'Power Stroke 7.3 turbodiesel V8', stType: 'reduction', crankRpm: 180, comp: 1.7, ringTeeth: 159, catchN: 6, flare: 1.2, layout: 'v8_cross', merge: 'y', bov: 'none', idle: 680, redline: 3300, limit: 'governor', revUp: 1900, revDown: 1400, diesel: 0.52, turbo: 0.7, runner: 0.3, spread: 0.12, collector: 0.4, muffler: 0.55, chamber: 0.6, tail: 2.8, gasC: 420, pulse: 70, jitter: 0.12, mixMech: 1.2, tick: 0.34, bright: 0.85 },
  'dmax66':  { name: 'Duramax 6.6 turbodiesel V8', stType: 'reduction', crankRpm: 200, comp: 1.6, ringTeeth: 153, catchN: 4, flare: 1.2, layout: 'v8_cross', merge: 'y', bov: 'none', idle: 680, redline: 3400, limit: 'governor', revUp: 2300, revDown: 1700, diesel: 0.3, turbo: 0.9, runner: 0.25, spread: 0.08, collector: 0.35, muffler: 0.55, chamber: 0.65, tail: 2.4, gasC: 430, pulse: 76, jitter: 0.06, mixMech: 0.75, tick: 0.14, bright: 0.75 },
  'shadow':  { name: 'Honda V-twin 45° (VT1100)', stType: 'reduction', crankRpm: 350, comp: 1.3, ringTeeth: 90, catchN: 3, flare: 1.4, master: 0.4, layout: 'vtwin45', idle: 1000, redline: 5500, revUp: 5000, revDown: 3500, runner: 0.55, collector: 0.3, muffler: 0.5, chamber: 0.4, tail: 0.8, jitter: 0.2 },
  'atc':     { name: 'Honda 110 single (ATC110)', stType: 'kick', crankRpm: 400, comp: 1.4, ringTeeth: 90, catchN: 0, flare: 1.3, master: 0.4, layout: 'single', limit: 'float', idle: 1600, redline: 9000, revUp: 9000, revDown: 6000, runner: 0.4, collector: 0.25, muffler: 0.8, chamber: 0.5, tail: 0.45, gasC: 450, pulse: 120, bright: 0.55, mixMech: 0.6, tick: 0.12 },
  'cr250':   { name: 'Two-stroke single, expansion chamber (CR250)', stType: 'kick', crankRpm: 450, comp: 1.2, ringTeeth: 90, catchN: 0, flare: 1.2, master: 0.4, layout: 'single2', idle: 1600, redline: 10000, revUp: 15000, revDown: 9000, runner: 0.3, collector: 0.4, muffler: 0.35, chamber: 0.7, tail: 0.25, pulse: 60, bright: 1.3, mixMech: 0.4, tick: 0 },
  // the motorcycles: a small quiet step-through single, big four-stroke singles (a motocrosser and a road-legal thumper),
  // the twins by their cranks, and the fours and the flat six
  'cub':     { name: 'Honda step-through single (Trail 90, Super Cub)', stType: 'kick', crankRpm: 380, comp: 1.2, ringTeeth: 90, catchN: 0, flare: 1.3, master: 0.4, layout: 'single', limit: 'float', idle: 1400, redline: 9000, revUp: 8000, revDown: 5500, runner: 0.35, collector: 0.3, muffler: 0.88, chamber: 0.55, tail: 0.5, gasC: 420, pulse: 130, bright: 0.5, mixMech: 0.5, tick: 0.12 },
  'mx4':     { name: 'Motocross 450 four-stroke single', stType: 'reduction', crankRpm: 380, comp: 1.5, ringTeeth: 90, catchN: 2, flare: 1.4, master: 0.4, layout: 'single', idle: 1900, redline: 11000, revUp: 14000, revDown: 10000, runner: 0.55, collector: 0.35, muffler: 0.42, chamber: 0.45, tail: 0.4, pulse: 90, crackle: 0.3, bright: 0.95, mixMech: 0.4, tick: 0.08 },
  'thumper': { name: 'Dual-sport big single (KLR, DR-Z)', stType: 'reduction', crankRpm: 330, comp: 1.4, ringTeeth: 90, catchN: 3, flare: 1.35, master: 0.4, layout: 'single', idle: 1350, redline: 8000, revUp: 8000, revDown: 5500, runner: 0.5, collector: 0.5, muffler: 0.72, chamber: 0.6, tail: 0.6, pulse: 115, bright: 0.7, mixMech: 0.5, tick: 0.12 },
  'bonnie':  { name: 'British 650 parallel twin (Bonneville)', stType: 'kick', crankRpm: 350, comp: 1.3, ringTeeth: 90, catchN: 0, flare: 1.4, master: 0.4, layout: 'ptwin360', limit: 'float', idle: 1000, redline: 7000, revUp: 6000, revDown: 4200, runner: 0.6, collector: 0.4, muffler: 0.55, chamber: 0.5, tail: 0.9, jitter: 0.2, pulse: 105, bright: 0.85, mixMech: 0.7, tick: 0.3 },
  'twin180': { name: 'Sport twin, 180° crank (Ninja 400)', stType: 'reduction', crankRpm: 330, comp: 1.0, ringTeeth: 90, catchN: 2, flare: 1.45, master: 0.4, layout: 'ptwin180', idle: 1300, redline: 12000, revUp: 11000, revDown: 8000, runner: 0.45, collector: 0.4, muffler: 0.68, chamber: 0.5, tail: 0.5, pulse: 95, bright: 0.8, mixMech: 0.45, tick: 0.1 },
  'cp2':     { name: 'Crossplane twin, 270° crank (MT-07)', stType: 'reduction', crankRpm: 320, comp: 1.1, ringTeeth: 90, catchN: 2, flare: 1.4, master: 0.4, layout: 'ptwin270', idle: 1300, redline: 10000, revUp: 9500, revDown: 7000, runner: 0.48, collector: 0.4, muffler: 0.6, chamber: 0.45, tail: 0.45, pulse: 100, bright: 0.85, mixMech: 0.45, tick: 0.1 },
  'lducati': { name: 'Italian 90° V-twin, twin mufflers (916)', stType: 'reduction', crankRpm: 300, comp: 1.3, ringTeeth: 90, catchN: 3, flare: 1.4, master: 0.4, layout: 'vtwin90', merge: 'y', idle: 1100, redline: 10000, revUp: 9000, revDown: 6500, runner: 0.7, spread: 0.12, collector: 0.5, muffler: 0.42, chamber: 0.4, tail: 0.8, jitter: 0.15, pulse: 95, crackle: 0.2, bright: 0.95, mixMech: 0.8, tick: 0.35 },
  'bmwbox':  { name: 'Boxer twin (R 1250 GS)', stType: 'reduction', crankRpm: 280, comp: 1.2, ringTeeth: 100, catchN: 3, flare: 1.35, master: 0.4, layout: 'boxer2', merge: 'y', idle: 1050, redline: 9000, revUp: 8000, revDown: 5500, runner: 0.6, collector: 0.5, muffler: 0.6, chamber: 0.55, tail: 0.7, pulse: 105, bright: 0.75, mixMech: 0.6, tick: 0.2 },
  'sporty':  { name: 'American 45° V-twin (Sportster)', stType: 'reduction', crankRpm: 300, comp: 1.4, ringTeeth: 100, catchN: 4, flare: 1.4, master: 0.4, layout: 'vtwin45', idle: 950, redline: 6000, revUp: 5200, revDown: 3600, runner: 0.6, collector: 0.3, muffler: 0.45, chamber: 0.4, tail: 0.9, jitter: 0.28, pulse: 110, bright: 0.8, mixMech: 0.75, tick: 0.3 },
  'cb750':   { name: 'Air-cooled inline four, four pipes (CB750)', stType: 'reduction', crankRpm: 280, comp: 1.0, ringTeeth: 90, catchN: 3, flare: 1.4, master: 0.5, layout: 'i4_421', idle: 1050, redline: 8500, revUp: 7500, revDown: 5000, runner: 0.7, spread: 0.02, collector: 0.4, muffler: 0.62, chamber: 0.5, tail: 0.8, pulse: 100, bright: 0.85, mixMech: 0.55, tick: 0.25 },
  'sport4':  { name: 'Superbike inline four, 4-into-1', stType: 'reduction', crankRpm: 300, comp: 1.0, ringTeeth: 90, catchN: 2, flare: 1.5, master: 0.5, layout: 'i4_41', idle: 1200, redline: 12500, revUp: 14000, revDown: 10000, runner: 0.4, spread: 0.02, collector: 0.5, muffler: 0.5, chamber: 0.4, tail: 0.5, jitter: 0.03, pulse: 85, bright: 1.1, mixIn: 0.9, mixMech: 0.35, tick: 0.08 },
  'wing6':   { name: 'Flat six tourer (Gold Wing)', stType: 'reduction', crankRpm: 250, comp: 0.9, ringTeeth: 110, catchN: 3, flare: 1.3, master: 0.5, layout: 'v6_60', idle: 750, redline: 6000, revUp: 5500, revDown: 3800, runner: 0.45, muffler: 0.75, chamber: 0.6, tail: 1.0, pulse: 110, bright: 0.7, mixMech: 0.4, tick: 0.1 },
};
// The modeled voice's runtime: started with the rest of the sound in initAudio, then fed by eslTick from updateAudio.
let ESL = null;
function eslStart(c, master) {
  const g = c.createGain(); g.gain.value = 0; g.connect(master);
  ESL = {g, ready: false, node: null, dsp: null, sig: ''};
  ESL.post = m => { if (ESL.node) ESL.node.port.postMessage(m); else if (ESL.dsp) ESL.dsp.message(m); };
  const fallback = () => {   // no AudioWorklet: run the same voice on the page
    if (ESL.ready) return;
    const D = makeEngineDSP(); ESL.dsp = new D(c.sampleRate); ESL.dsp.post = m => { if (m.type === 'stat') ESL.stat = m; };
    const sp = c.createScriptProcessor(1024, 0, 2);
    sp.onaudioprocess = ev => { const b = ev.outputBuffer; ESL.dsp.process(b.getChannelData(0), b.getChannelData(1), b.length); };
    sp.connect(g); ESL.sp = sp; ESL.ready = true;
  };
  try {
    if (!c.audioWorklet) throw new Error('no worklet');
    const src = `${makeEngineDSP.toString()}
const EngineDSP = makeEngineDSP();
class PTEngine extends AudioWorkletProcessor {
  constructor() { super(); this.d = new EngineDSP(sampleRate); this.d.post = m => { if (m.type === 'stat') this.port.postMessage(m); }; this.port.onmessage = e => this.d.message(e.data); }
  process(ins, outs) { const o = outs[0]; this.d.process(o[0], o[1] || o[0], o[0].length); return true; }
}
registerProcessor('pt-engine', PTEngine);`;
    c.audioWorklet.addModule(URL.createObjectURL(new Blob([src], {type: 'application/javascript'}))).then(() => {
      ESL.node = new AudioWorkletNode(c, 'pt-engine', {numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2]});
      ESL.node.port.onmessage = e => { ESL.stat = e.data; };   // its revs (the tach follows them while cranking)
      ESL.node.connect(g); ESL.ready = true;
    }).catch(fallback);
  } catch (e) { fallback(); }
}
// (C: the car's figures; your own car's unless given)
// Which lab preset an engine sounds like: a few by name, the rest by cylinders, fuel, revs and the old voice it used
const ESL_BY_KEY = {pickup: '22r', pickup4x4: '22r', celica: '4afe', ram: 'cummins', semi379: 'semi', tdi: 'tdi', atc110: 'atc', mazdago: 'atc',
  ginogo: 'atc', cr250: 'cr250', fe427: 'lumpy', vtwin: 'shadow', lt7: 'flat8', k20: 'k20', metro90: 'metro', justy90: 'metro', insight00: 'metro',
  beetle67: 'boxer', nsx91: 'v6', explorer91: 'v6', fc88: 'k20', fd93: 'k20'};   // (the rotaries: a high-revving four is the nearest)
mergeCarDefs(ESL_BY_KEY, (d, id) => {   // the cars added with defineCar (see 020-roster-cars.js)
  if (d.esl && !ESL_PRESETS[d.esl]) throw new Error(`defineCar('${id}'): esl '${d.esl}' is not one of the ESL_PRESETS: ${Object.keys(ESL_PRESETS).join(' ')}`);
  return d.esl;
});
function eslVoiceOf(P) { for (const k in VOICE) if (VOICE[k] && P && P.pk1 === VOICE[k].pk1) return k; return ''; }   // voices share their arrays with the VOICE they copy
function eslPresetFor(key, C = CFG) {
  if (ESL_BY_KEY[key]) return ESL_BY_KEY[key];
  const n = C.cyl || 4, v = eslVoiceOf(SOUND[key] || SOUND[C.body]);
  if (C.diesel) return n >= 6 ? 'cummins' : 'tdi';
  if (n <= 1) return 'atc';
  if (n === 2) return 'shadow';
  if (n === 3) return 'metro';
  if (n === 4) return v === 'boxer' ? 'boxer' : v === 'vtec' || C.redline > 7500 ? 'k20' : C.fuel === 'carb' ? '22r' : '4afe';
  if (n === 5) return 'audi5';
  if (n === 6) return v === 'v6' || v === 'boxer' || v === 'flat6' ? 'v6' : C.turbo ? '2jz' : 'i6na';   // (a flat six fires evenly into two banks, like the V6)
  if (n === 8) return C.redline > 7500 ? 'flat8' : 'sbc';
  return n >= 12 ? 'v12' : 'v10';
}
// The parameters for the car being driven: its preset, with the game's own idle, redline, turbo and exhaust on top.
// The game plays its own blow-off (sfx('bov')), so the voice's is off.
// What each exhaust stage does to the modeled pipes (0 stock, 1 sport, 2 racing, 3 straight pipe):
//   muf / mufMin: the muffler's absorbency (a share of the stock muffler's, never below mufMin); cham: the muffler box's
//   size (a straight pipe has none); bright: how much high end survives the pipes (no catalytic converter from stage 2);
//   pulse: the length of each exhaust pulse in crank degrees (freer flow, a sharper crack); runner / spread / coll:
//   long-tube equal-length headers from stage 2 (longer, matched runners into a bigger collector); tail: a shorter
//   tailpipe on the straight pipe; mixEx: the exhaust's share against intake and engine noise; crackle: pops on the
//   overrun; gain: extra loudness, applied after the voice's limiter (eslTick) so it is not flattened away.
const ESL_EXHAUST = [
  {muf: 1, mufMin: 0.05, cham: 1, bright: 1, pulse: 1, runner: 1, spread: 1, coll: 1, tail: 1, mixEx: 1, crackle: 0, gain: 1},
  {muf: 0.8, mufMin: 0.05, cham: 0.9, bright: 1.12, pulse: 0.96, runner: 1, spread: 1, coll: 1, tail: 0.95, mixEx: 1.15, crackle: 0.2, gain: 1.05},
  {muf: 0.68, mufMin: 0.05, cham: 0.75, bright: 1.28, pulse: 0.92, runner: 1.3, spread: 0.4, coll: 1.25, tail: 0.9, mixEx: 1.3, crackle: 0.45, gain: 1.12},
  {muf: 0.5, mufMin: 0.05, cham: 0.4, bright: 1.5, pulse: 0.88, runner: 1.3, spread: 0.4, coll: 1.25, tail: 0.6, mixEx: 1.45, crackle: 0.8, gain: 1.2}];
function eslParams(key) {
  const pk = eslPresetFor(key), pr = ESL_PRESETS[pk], ex = Number(CFG.exhaust) || 0;
  const p = Object.assign({}, ESL_DEF, pr);
  p.lay = ESL_LAYOUTS[p.layout];
  p.idle = CFG.idle || p.idle; p.redline = CFG.redline || p.redline;
  p.turbo = CFG.turbo ? Math.max(pr.turbo || 0, CFG.twin ? 0.35 : 0.45) : 0;
  p.bov = 'none';
  // the exhaust parts change the pipes the sound travels through (ESL_EXHAUST), not just the volume
  const X = ESL_EXHAUST[clamp(ex, 0, 3)];
  p.muffler = Math.max(X.mufMin, p.muffler * X.muf); p.chamber *= X.cham; p.bright *= X.bright; p.pulse *= X.pulse;
  p.runner *= X.runner; p.spread *= X.spread; p.collector *= X.coll; p.tail *= X.tail; p.mixEx = (p.mixEx ?? 1) * X.mixEx;
  p.crackle = (p.crackle || 0) + X.crackle + 1.2 * (CFG.antiLag || 0);
  if (CFG.fuel === 'carb') p.jitter = Math.max(p.jitter || 0, 0.12);   // carburetors idle a little unevenly
  Object.assign(p, eslStarter());
  return p;
}
// The voice's starter for this engine, from its STARTERS entry: a kick or pull for the singles with no motor whine, a
// gear-reduction motor for a high whine (most from the 80s on) or a direct-drive one; the cranking speed from the chug
// (compressions a second: half the cylinders each turn; real starters turn 150-300 rpm), how hard each compression fights from depth, a bigger flywheel
// ring gear on bigger engines. The Insight's motor spins it up fast and nearly silently.
function eslStarter() {
  const st = starterOf(), n = CFG.cyl || 4;
  if (CFG.hybrid) return {stType: 'reduction', crankRpm: 600, comp: 0.5, ringTeeth: 110, stVol: 0.12};
  const kick = !st.whine || st.whineLv < 0.03;
  return {stType: kick ? 'kick' : st.whine >= 2200 ? 'reduction' : 'direct',
    crankRpm: kick ? 300 : clamp(Math.round(st.chug * 120 / n), 160, 320), comp: clamp(st.depth * 4, 0.4, 2),
    ringTeeth: n <= 2 ? 90 : n === 3 ? 100 : n === 4 ? 115 : n <= 6 ? 132 : n === 8 ? 153 : 162, stVol: 1, battery: 1, cold: 0};
}
// Is the modeled voice playing now? (Settings, and only for combustion engines)
function eslOn() { return SETTINGS.engineSound !== 'classic' && ESL && ESL.ready && !CFG.electric && !CFG.horse; }
function eslTick(rpm, load, worn, lug, dop, dopv) {
  if (!ESL || !ESL.ready) return;
  if (ESL.mg) { if (mgOn() && MG.g === ESL.mg) return; ESL.mg = null; ESL.post({type: 'ctl', off: true, keyOn: false}); }   // (lent to the first start of a rebuilt engine: 409-mechanic-engine)
  const on = eslOn(), t = AU.c.currentTime;
  ESL.g.gain.setTargetAtTime(on ? 1.2 * dopv * Math.min(1.25, ESL_EXHAUST[clamp(Number(CFG.exhaust) || 0, 0, 3)].gain * dentFx().loud) : 0, t, 0.05);   // (louder exhausts get their extra level here, after the limiter)   // about as loud as the old voice under load (quieter at idle, as a real one is)
  if (!on) { if (ESL.sig) { ESL.post({type: 'ctl', off: true}); ESL.sig = ''; } return; }
  const key = CFG.engineKey || CFG.body;
  const sig = [key, CFG.exhaust, CFG.turbo, CFG.twin, CFG.idle, CFG.redline, CFG.cyl].join('|');
  if (sig !== ESL.sig) { ESL.sig = sig; ESL.post({type: 'params', p: eslParams(key)}); }
  ESL.post({type: 'ctl', mode: 'ext', rpmT: Math.max(0, rpm) * dop, loadT: S.cut || !S.engineOn ? 0 : clamp(load, 0, 1), cutExt: !!S.cut,
    boostExt: CFG.turbo ? clamp(S.boost || 0, 0, 1) : 0, off: !S.engineOn, missExt: worn * worn * 0.12 + lug * 0.04,
    // the starter: the key held while cranking; a few sputters in the last moments before a catch; the car dragging on it in gear
    keyOn: S.cranking > 0, fireOk: S.cranking > 0 && S.cranking < 0.25 && !!S.crankCatch && S.fuel > 0,
    crankLoad: S.cranking > 0 && S.crankLimp ? clamp(creepLoad(), 0, 1) : 0,
    mic: VIEW === 'cockpit' ? 'cabin' : 'exhaust'});
}
function initAudio() {
  if (AU) { if (AU.c.state === 'suspended') AU.c.resume(); return; }
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const c = new C();
    const master = c.createGain(); master.gain.value = 0.8 * SETTINGS.volume / 100;
    master.connect(c.destination);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.1;
    const eng = c.createGain(); eng.gain.value = 0;
    // Exhaust body resonance: two peaking filters around the typical exhaust-pipe modes
    const pk1 = c.createBiquadFilter(); pk1.type = 'peaking'; pk1.frequency.value = 110; pk1.Q.value = 1.5; pk1.gain.value = 7;
    const pk2 = c.createBiquadFilter(); pk2.type = 'peaking'; pk2.frequency.value = 280; pk2.Q.value = 2; pk2.gain.value = 5;
    lp.connect(pk1); pk1.connect(pk2); pk2.connect(eng); eng.connect(master);
    // Growl: part of the engine is driven into soft clipping and mixed back in, for grit
    const drive = c.createGain(); drive.gain.value = 1;
    const shaper = c.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; curve[i] = Math.tanh(3 * x) / Math.tanh(3); }
    shaper.curve = curve; shaper.oversample = '2x';
    const wet = c.createGain(); wet.gain.value = 0;
    pk2.connect(drive); drive.connect(shaper); shaper.connect(wet); wet.connect(eng);
    // Sub: a low pulse at half the firing rate, the deep rumble under a big diesel
    const sub = c.createOscillator(); sub.type = 'sawtooth'; sub.frequency.value = 20;
    const subG = c.createGain(); subG.gain.value = 0; sub.connect(subG); subG.connect(lp); sub.start();
    // Four-cylinder firing: two pulses per crank revolution. Sawtooth for bite, square for thump.
    const saw = c.createOscillator(); saw.type = 'sawtooth';
    const sq = c.createOscillator(); sq.type = 'square';
    const sawG = c.createGain(); sawG.gain.value = 0.35;
    const sqG = c.createGain(); sqG.gain.value = 0.5;
    saw.connect(sawG); sawG.connect(lp);
    sq.connect(sqG); sqG.connect(lp);
    // The firing pulses (see makeFiring): the heart of the engine sound, with the two oscillators above underneath
    const firing = makeFiring(c); firing.node.connect(lp);
    // Intake and exhaust roar: band-passed noise
    const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const noise = c.createBufferSource(); noise.buffer = nb; noise.loop = true;
    const nbp = c.createBiquadFilter(); nbp.type = 'bandpass'; nbp.Q.value = 0.7;
    const nG = c.createGain(); nG.gain.value = 0.15;
    noise.connect(nbp); nbp.connect(nG); nG.connect(lp);
    // Intake noise pulses at the firing rate
    const lfo = c.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 27;
    const lfoG = c.createGain(); lfoG.gain.value = 0.05;
    lfo.connect(lfoG); lfoG.connect(nG.gain); lfo.start();
    // Starter: a slow, rattling motor. A low buzzing drone chugs with the pinion, and a gear whine sits on top.
    const st = c.createOscillator(); st.type = 'sawtooth'; st.frequency.value = 58;
    const stLP = c.createBiquadFilter(); stLP.type = 'lowpass'; stLP.frequency.value = 700;
    const stG = c.createGain(); stG.gain.value = 0;
    const stDepth = c.createGain(); stDepth.gain.value = 0;   // how hard the chug pulses the drone
    const stChug = c.createOscillator(); stChug.type = 'square'; stChug.frequency.value = 9;
    stChug.connect(stDepth); stDepth.connect(stG.gain);
    st.connect(stLP); stLP.connect(stG); stG.connect(master);
    const stW = c.createBiquadFilter(); stW.type = 'bandpass'; stW.frequency.value = 2400; stW.Q.value = 4;
    const stWG = c.createGain(); stWG.gain.value = 0;
    noise.connect(stW); stW.connect(stWG); stWG.connect(master);
    // Gear grind: built one tooth hit at a time (see makeGrinder)
    const grind = makeGrinder(c); grind.node.connect(master);
    // Lope: an uneven pulse at crank speed, so a lumpy idle sounds lumpy. It modulates the engine level.
    const lope = c.createOscillator(); lope.type = 'sine'; lope.frequency.value = 13;
    const lopeG = c.createGain(); lopeG.gain.value = 0;
    lope.connect(lopeG); lopeG.connect(eng.gain);
    // Valvetrain: a dry tick of high noise, gated at the firing rate (the 22R timing chain rattles louder)
    const tickHP = c.createBiquadFilter(); tickHP.type = 'bandpass'; tickHP.frequency.value = 3200; tickHP.Q.value = 1.4;
    const tickG = c.createGain(); tickG.gain.value = 0;
    const tickGate = c.createOscillator(); tickGate.type = 'square'; tickGate.frequency.value = 27;
    const tickDepth = c.createGain(); tickDepth.gain.value = 0;
    noise.connect(tickHP); tickHP.connect(tickG); tickG.connect(master);
    tickGate.connect(tickDepth); tickDepth.connect(tickG.gain);
    // Turbo: a whistle that climbs with boost, and a hiss of spooling air
    const tw = c.createOscillator(); tw.type = 'sine'; tw.frequency.value = 2400;
    const twG = c.createGain(); twG.gain.value = 0; tw.connect(twG); twG.connect(master);
    const twN = c.createBiquadFilter(); twN.type = 'bandpass'; twN.frequency.value = 5200; twN.Q.value = 2;
    const twNG = c.createGain(); twNG.gain.value = 0; noise.connect(twN); twN.connect(twNG); twNG.connect(master);
    const tw2 = c.createOscillator(); tw2.type = 'sine'; tw2.frequency.value = 2600;
    const tw2G = c.createGain(); tw2G.gain.value = 0; tw2.connect(tw2G); tw2G.connect(master);
    // Supercharger whine: the rotors' tone, tied to the revs. A bright sawtooth through a resonant band gives the
    // gear-like edge, a quieter octave above sharpens it, and a band of rushing air comes up with the boost.
    const scO = c.createOscillator(); scO.type = 'sawtooth'; scO.frequency.value = 1200;
    const scO2 = c.createOscillator(); scO2.type = 'sine'; scO2.frequency.value = 2400;
    const scBP = c.createBiquadFilter(); scBP.type = 'bandpass'; scBP.Q.value = 5;
    const scHP = c.createBiquadFilter(); scHP.type = 'highpass'; scHP.frequency.value = 900;
    const scO2G = c.createGain(); scO2G.gain.value = 0.35;
    const scG = c.createGain(); scG.gain.value = 0;
    scO.connect(scBP); scBP.connect(scHP); scHP.connect(scG); scO2.connect(scO2G); scO2G.connect(scG); scG.connect(master);
    // Nitrous: a hard, bright hiss from the solenoids and the nozzle while it sprays
    const nosHP = c.createBiquadFilter(); nosHP.type = 'highpass'; nosHP.frequency.value = 2800;
    const nosPk = c.createBiquadFilter(); nosPk.type = 'peaking'; nosPk.frequency.value = 6500; nosPk.Q.value = 1.2; nosPk.gain.value = 8;
    const nosG = c.createGain(); nosG.gain.value = 0;
    noise.connect(nosHP); nosHP.connect(nosPk); nosPk.connect(nosG); nosG.connect(master);
    // Rain on the roof and the road: soft, broad hiss
    const rainHP = c.createBiquadFilter(); rainHP.type = 'highpass'; rainHP.frequency.value = 900;
    const rainLP = c.createBiquadFilter(); rainLP.type = 'lowpass'; rainLP.frequency.value = 7000;
    const rainG = c.createGain(); rainG.gain.value = 0;
    noise.connect(rainHP); rainHP.connect(rainLP); rainLP.connect(rainG); rainG.connect(master);
    // Tires: a squeal (a wavering tone over a scrubbing hiss) when they slide on pavement, locked or at the edge of their
    // grip; and on loose ground the crunch and patter of gravel under them (a low, lumpy noise that follows the speed)
    const skid = makeSkid(c); skid.node.connect(master);
    const gravBP = c.createBiquadFilter(); gravBP.type = 'bandpass'; gravBP.frequency.value = 520; gravBP.Q.value = 0.7;
    const gravHP = c.createBiquadFilter(); gravHP.type = 'highpass'; gravHP.frequency.value = 160;
    const gravG = c.createGain(); gravG.gain.value = 0; noise.connect(gravBP); gravBP.connect(gravHP); gravHP.connect(gravG); gravG.connect(master);
    const scN = c.createBiquadFilter(); scN.type = 'bandpass'; scN.Q.value = 3;
    const scNG = c.createGain(); scNG.gain.value = 0; noise.connect(scN); scN.connect(scNG); scNG.connect(master);
    scO2.start();
    // The IMA motor: a faint electric whine while it assists or charges
    const imaO = c.createOscillator(); imaO.type = 'sine'; imaO.frequency.value = 400;
    const imaG = c.createGain(); imaG.gain.value = 0; imaO.connect(imaG); imaG.connect(master); imaO.start();
    // Rattles: a loose panel buzzing, a narrow band of noise pulsed by the engine's firing, for tired and rusty bodies
    const rtBP = c.createBiquadFilter(); rtBP.type = 'bandpass'; rtBP.frequency.value = 1700; rtBP.Q.value = 4;
    const rtG = c.createGain(); rtG.gain.value = 0;
    const rtGate = c.createOscillator(); rtGate.type = 'square'; rtGate.frequency.value = 27;
    const rtDepth = c.createGain(); rtDepth.gain.value = 0;
    noise.connect(rtBP); rtBP.connect(rtG); rtG.connect(master); rtGate.connect(rtDepth); rtDepth.connect(rtG.gain); rtGate.start();
    [saw, sq, noise, st, stChug, lope, tickGate, tw, tw2, scO].forEach(n => n.start());
    // Driving through water: a slosh (low and wandering, what the wheels and body shove aside) and a hiss of spray on top
    const washBP = c.createBiquadFilter(); washBP.type = 'bandpass'; washBP.frequency.value = 520; washBP.Q.value = 0.8;
    const washG = c.createGain(); washG.gain.value = 0; noise.connect(washBP); washBP.connect(washG); washG.connect(master);
    const sprayHP = c.createBiquadFilter(); sprayHP.type = 'highpass'; sprayHP.frequency.value = 3200;
    const sprayG = c.createGain(); sprayG.gain.value = 0; noise.connect(sprayHP); sprayHP.connect(sprayG); sprayG.connect(master);
    eslStart(c, master);
    AU = {washBP, washG, sprayG, c, master, lp, eng, saw, sq, sawG, sqG, pk1, pk2, nbp, nG, st, stG, stDepth, stW, stWG, stChug, lfo, lope, lopeG, tickG, tickGate, tickDepth, tickHP, tw, twG, twNG, tw2, tw2G, grind, scO, scO2, scBP, scG, scN, scNG, drive, wet, sub, subG, rtBP, rtG, rtGate, rtDepth, imaO, imaG, firing, nosG, rainG, skid, gravBP, gravG, cutPrev: false, lastPop: -1, lastGrade: 0};
  } catch (err) { AU = null; }
}
// Engine voices. The 22R is a big, slow 2.4: a low gruff exhaust, a lumpy carbureted idle and a rattly timing chain,
// and it sounds strained high up. The 4A-FE is a small twin-cam 1.6: smoother and quieter at idle, higher pitched,
// with an intake rasp that opens up toward 6,000 rpm.
//   pk1/pk2: exhaust resonances [Hz, dB]; lp: filter [base Hz, Hz per rpm, Hz at full load]; saw/sq: harmonic mix;
//   nbp: roar band [base Hz, Hz per rpm]; noise: roar level [base, at full load]; lope: idle lumpiness; tick: valvetrain
const SOUND = {
  pickup: {pk1: [92, 9], pk2: [215, 6], lp: [160, 0.15, 260], saw: 0.24, sq: 0.66, nbp: [240, 0.16], noise: [0.07, 0.2], lope: 0.35, tick: 0.05, gain: 1.05, rasp: 0},
  celica: {pk1: [150, 4], pk2: [460, 7], lp: [330, 0.36, 520], saw: 0.5, sq: 0.3, nbp: [520, 0.34], noise: [0.04, 0.24], lope: 0.06, tick: 0.025, gain: 0.9, rasp: 1},
  // The 6.7 Cummins: a deep, slow six with a hard diesel clatter at idle and a loud turbo whistle
  ram: {pk1: [62, 12], pk2: [140, 8], lp: [150, 0.14, 420], saw: 0.6, sq: 0.5, nbp: [180, 0.12], noise: [0.08, 0.24], lope: 0.14, tick: 0.17, tickHz: 2200, gain: 1.15, rasp: 0, tw: [1800, 4200], whistle: 1.8,
        sub: 0.55, drive: 7, wet: 0.5}
};
// Voices for the roster cars, by engine type
const VOICE = {
  // Small twin cams: bright, revvy, an intake rasp up top
  twincam: {pk1: [160, 4], pk2: [480, 7], lp: [340, 0.38, 540], saw: 0.52, sq: 0.28, nbp: [540, 0.35], noise: [0.04, 0.25], lope: 0.05, tick: 0.025, gain: 0.9, rasp: 1.1},
  // Plain single cams and the old eight-valve: flatter and buzzier
  sohc: {pk1: [130, 6], pk2: [360, 6], lp: [260, 0.26, 420], saw: 0.4, sq: 0.45, nbp: [400, 0.25], noise: [0.05, 0.22], lope: 0.12, tick: 0.04, gain: 0.95, rasp: 0.4},
  // Pushrod V8: a deep burble and a lumpy idle
  v8: {pk1: [72, 10], pk2: [190, 7], lp: [150, 0.13, 380], saw: 0.5, sq: 0.62, nbp: [200, 0.13], noise: [0.07, 0.24], lope: 0.32, tick: 0.02, gain: 1.1, rasp: 0, sub: 0.25, drive: 3, wet: 0.3},
  // Rotary: buzzy and high, a brappy idle, no valvetrain at all
  rotary: {pk1: [190, 5], pk2: [540, 8], lp: [420, 0.42, 700], saw: 0.72, sq: 0.2, nbp: [600, 0.4], noise: [0.05, 0.26], lope: 0.28, tick: 0, gain: 0.95, rasp: 1.2, drive: 4, wet: 0.35, tw: [2600, 5400]},
  // Straight six: smooth, silky, a turbo whistle on top
  i6: {pk1: [125, 6], pk2: [350, 7], lp: [270, 0.3, 520], saw: 0.56, sq: 0.26, nbp: [380, 0.28], noise: [0.04, 0.22], lope: 0.04, tick: 0.02, gain: 1.0, rasp: 0.6, tw: [2200, 4800], whistle: 1.3},
  // V6: a bit gruffer than the six
  v6: {pk1: [100, 7], pk2: [300, 6], lp: [230, 0.24, 470], saw: 0.48, sq: 0.4, nbp: [320, 0.22], noise: [0.05, 0.23], lope: 0.1, tick: 0.025, gain: 1.0, rasp: 0.5, drive: 2, wet: 0.15},
  // VTEC V6: screams when it comes on cam
  vtec: {pk1: [140, 5], pk2: [440, 8], lp: [320, 0.36, 560], saw: 0.58, sq: 0.25, nbp: [480, 0.33], noise: [0.04, 0.26], lope: 0.04, tick: 0.02, gain: 0.95, rasp: 1.5},
  // V10: a low, uneven bark, heavy on grit
  v10: {pk1: [62, 11], pk2: [160, 8], lp: [160, 0.15, 460], saw: 0.6, sq: 0.55, nbp: [210, 0.15], noise: [0.08, 0.26], lope: 0.14, tick: 0.02, gain: 1.15, rasp: 0.2, sub: 0.3, drive: 5, wet: 0.45},
  // Air-cooled flat six: a dry rasp with fan whirr and valvetrain clatter
  flat6: {pk1: [115, 8], pk2: [310, 6], lp: [250, 0.28, 520], saw: 0.5, sq: 0.45, nbp: [420, 0.3], noise: [0.06, 0.24], lope: 0.08, tick: 0.06, tickHz: 2800, gain: 1.0, rasp: 0.7}
};
// The flat fours: a boxer's offset firing through its headers gives the throb (rumble weights each cylinder's pulse),
// and the WRX adds its turbo whistle. The threes: a buzzy, off-beat thrum.
VOICE.boxer = {pk1: [95, 8], pk2: [260, 6], lp: [220, 0.24, 460], saw: 0.48, sq: 0.5, nbp: [300, 0.22], noise: [0.06, 0.24], lope: 0.16, tick: 0.03, gain: 1.0, rasp: 0.5, drive: 2, wet: 0.2, rumble: [1, 0.68, 0.92, 0.72]};
VOICE.three = {pk1: [140, 6], pk2: [400, 6], lp: [280, 0.3, 480], saw: 0.48, sq: 0.42, nbp: [440, 0.28], noise: [0.05, 0.23], lope: 0.12, tick: 0.035, gain: 0.85, rasp: 0.5};
// The Peterbilt's Cat: a huge slow-turning turbodiesel six, deep and loud, with the turbo's whistle
SOUND.semi379 = Object.assign({}, SOUND.ram, {pk1: [46, 12], pk2: [120, 8], lp: [130, 0.14, 380], sub: 0.75, gain: 1.25, whistle: 1.5, tick: 0.2, tickHz: 1900});
// Bill's truck: a big naturally aspirated diesel six, deep and clattery, no turbo whistle
SOUND.billtruck = {pk1: [58, 11], pk2: [150, 8], lp: [160, 0.15, 400], saw: 0.6, sq: 0.52, nbp: [200, 0.14], noise: [0.08, 0.22], lope: 0.16, tick: 0.19, tickHz: 2300,
  gain: 1.1, rasp: 0, sub: 0.35, drive: 5, wet: 0.45};
Object.assign(SOUND, {
  alltrac91: Object.assign({}, VOICE.twincam, {tw: [2400, 5000], whistle: 1.3}), brat85: VOICE.boxer, justy90: VOICE.three,
  wrx99: Object.assign({}, VOICE.boxer, {tw: [2300, 5000], whistle: 1.4, rasp: 0.8, gain: 1.05}),
  wrc99: Object.assign({}, VOICE.boxer, {tw: [2600, 5200], whistle: 1.5, rasp: 0.95, gain: 1.08}),   // the unequal-length burble, a harder edge
  wrx16: Object.assign({}, VOICE.boxer, {rumble: [1, 0.9, 0.96, 0.88], lope: 0.07, tw: [1800, 4200], whistle: 1.1, rasp: 0.6, gain: 1.0}),   // equal-length headers: smoother
  metro90: VOICE.three,
  svx92: Object.assign({}, VOICE.flat6, {tick: 0.02, lope: 0.06, gain: 1.05}), f15077: Object.assign({}, VOICE.v8, {lope: 0.36, pk1: [66, 11], gain: 1.15}), dmc81: Object.assign({}, VOICE.v6, {lope: 0.12, gain: 0.95}), forester11: Object.assign({}, VOICE.boxer, {lope: 0.12}),
  ae86: VOICE.twincam, civic88: VOICE.sohc, miata90: VOICE.twincam, s13: VOICE.sohc, fox87: VOICE.v8, camaro86: VOICE.v8,
  gti84: VOICE.sohc, fc88: VOICE.rotary, mr291: VOICE.twincam, supra3: VOICE.i6, gn87: Object.assign({}, VOICE.v6, {whistle: 1.5}),
  z3290: VOICE.v6, r32: VOICE.i6, fd93: VOICE.rotary, supra4: VOICE.i6, nsx91: VOICE.vtec, r34: VOICE.i6, viper96: VOICE.v10, c964: VOICE.flat6,
  // Corvettes: the old ones lumpy and loud on solid lifters, the LS and LT ones smoother and deeper
  vette1: Object.assign({}, VOICE.v8, {lope: 0.42, gain: 1.15}), vette2: Object.assign({}, VOICE.v8, {lope: 0.4, gain: 1.15}),
  vette3: Object.assign({}, VOICE.v8, {lope: 0.45, gain: 1.2, rasp: 0.3}), vette4: VOICE.v8,
  vette5: Object.assign({}, VOICE.v8, {lope: 0.2, gain: 1.15}), vette6: Object.assign({}, VOICE.v8, {lope: 0.18, gain: 1.2, sub: 0.3}),
  vette7: Object.assign({}, VOICE.v8, {lope: 0.16, gain: 1.2, sub: 0.32, rasp: 0.3}), vette8: Object.assign({}, VOICE.v8, {lope: 0.14, gain: 1.2, sub: 0.3, rasp: 0.5}),
  cabrio90: VOICE.sohc, cabrio01: Object.assign({}, VOICE.sohc, {pk1: [120, 7], lope: 0.08}), greta: Object.assign({}, VOICE.sohc, {pk1: [115, 7], lope: 0.09, gain: 1.1, rasp: 0.7}), ls1: Object.assign({}, VOICE.v8, {lope: 0.2, gain: 1.15}), k20: Object.assign({}, VOICE.twincam, {rasp: 1.6}),
  lt7: Object.assign({}, VOICE.v8, {lope: 0.04, pk1: [110, 8], pk2: [380, 9], saw: 0.62, sq: 0.35, rasp: 1.0, gain: 1.25, sub: 0.2, tw: [2600, 5200], whistle: 1.4}),
  // The TDI: a four-cylinder diesel clatter with a turbo whistle on top
  tdi: {pk1: [85, 9], pk2: [220, 7], lp: [200, 0.2, 420], saw: 0.55, sq: 0.5, nbp: [260, 0.18], noise: [0.07, 0.22], lope: 0.18, tick: 0.15, tickHz: 2600,
        gain: 1.0, rasp: 0, tw: [2000, 4200], whistle: 1.2, drive: 4, wet: 0.3},
  rabbit83: Object.assign({}, VOICE.sohc, {pk1: [125, 6], lope: 0.14}),
  // The old 1.6 diesel: more clatter than the TDI, and no turbo
  rabbitpu: {pk1: [80, 9], pk2: [210, 7], lp: [180, 0.18, 380], saw: 0.55, sq: 0.55, nbp: [240, 0.16], noise: [0.07, 0.2], lope: 0.22, tick: 0.2, tickHz: 2500,
        gain: 1.0, rasp: 0, drive: 4, wet: 0.35},
  caprice66: Object.assign({}, VOICE.v8, {lope: 0.32, gain: 1.15, pk1: [64, 11]}),
  galaxie63: Object.assign({}, VOICE.v8, {lope: 0.28, gain: 1.15, pk1: [62, 11]}), fe427: Object.assign({}, VOICE.v8, {lope: 0.42, gain: 1.25, pk1: [66, 12], sub: 0.3}),   // the 390, and the 427's solid-lifter cam
  caprice85: Object.assign({}, VOICE.v8, {lope: 0.18, gain: 0.95}),
  caprice94: Object.assign({}, VOICE.v8, {lope: 0.18, gain: 1.1, sub: 0.28}),
  grandam73: Object.assign({}, VOICE.v8, {lope: 0.36, gain: 1.15, pk1: [66, 11]}), grandam79: Object.assign({}, VOICE.v8, {lope: 0.22, gain: 0.95}),
  grandam87: Object.assign({}, VOICE.sohc, {tw: [2400, 5000], whistle: 1.3, rasp: 0.6}), grandam93: Object.assign({}, VOICE.twincam, {rasp: 1.3, tick: 0.04}),
  grandam01: Object.assign({}, VOICE.twincam, {rasp: 0.9}),
  la1: Object.assign({}, VOICE.v6, {lope: 0.12, pk1: [95, 8], gain: 1.0}),   // the 3400 V6: a gruff pushrod growl
  // A three-cylinder: an off-beat thrum low down, a hard little rasp up top
  crv97: Object.assign({}, VOICE.twincam, {rasp: 0.7, gain: 0.85}), crv03: Object.assign({}, VOICE.twincam, {rasp: 0.9, pk1: [140, 5]}), odyssey10: Object.assign({}, VOICE.v6, {rasp: 0.35, lope: 0.05, gain: 0.95, tick: 0.015}), lesabre98: Object.assign({}, VOICE.v6, {rasp: 0.2, lope: 0.06, gain: 0.9, tick: 0.02}), crv07: Object.assign({}, VOICE.twincam, {rasp: 0.7, pk1: [140, 5], gain: 0.85}),
  // The air-cooled flat four: a hollow, rattly thrum with fan whirr and clattering valves
  // Singles: one big thump per two turns. The little ATC putters and buzzes, the Mazda-Go thuds
  cr250: {fire: [0, 0.5], pk1: [170, 6], pk2: [640, 8], lp: [420, 0.5, 900], saw: 0.6, sq: 0.5, nbp: [760, 0.4], noise: [0.07, 0.3], lope: 0.2, tick: 0.05, tickHz: 3400, gain: 0.72, rasp: 1},   // ring-ding: a two-stroke fires every turn
  atc110: {pk1: [120, 7], pk2: [420, 7], lp: [260, 0.3, 520], saw: 0.5, sq: 0.5, nbp: [420, 0.32], noise: [0.06, 0.26], lope: 0.25, tick: 0.07, tickHz: 3000, gain: 0.75, rasp: 0.8},
  // The V-twin swap: deep, loose and lumpy, its two pulses bunched together (fire: where in the 720-degree cycle each
  // cylinder fires, 0 and 405 degrees for a 45-degree twin), the potato-potato
  vtwin: {pk1: [70, 10], pk2: [200, 7], lp: [150, 0.14, 380], saw: 0.45, sq: 0.65, nbp: [220, 0.15], noise: [0.07, 0.25], lope: 0.5, tick: 0.04, tickHz: 2600, gain: 1.05, rasp: 0.1, sub: 0.2, drive: 3, wet: 0.3, fire: [0, 0.5625]},
  ginogo: {pk1: [80, 9], pk2: [250, 6], lp: [200, 0.28, 400], saw: 0.45, sq: 0.6, nbp: [300, 0.25], noise: [0.06, 0.24], lope: 0.4, tick: 0.08, tickHz: 2400, gain: 0.85, rasp: 0.3},
  mazdago: {pk1: [80, 9], pk2: [250, 6], lp: [200, 0.28, 400], saw: 0.45, sq: 0.6, nbp: [300, 0.25], noise: [0.06, 0.24], lope: 0.4, tick: 0.08, tickHz: 2400, gain: 0.85, rasp: 0.3},
  beetle67: Object.assign({}, VOICE.flat6, {pk1: [95, 9], pk2: [260, 7], lope: 0.18, tick: 0.09, tickHz: 2600, gain: 0.9, rasp: 0.4}),
  beetle99: Object.assign({}, VOICE.twincam, {rasp: 0.7, tw: [2300, 4800], whistle: 1.1}), beetle13: Object.assign({}, VOICE.twincam, {rasp: 0.9, tw: [2400, 5000], whistle: 1.2, gain: 0.95}),
  explorer91: Object.assign({}, VOICE.v6, {lope: 0.16, pk1: [90, 8], gain: 1.0}), explorer98: Object.assign({}, VOICE.v6, {lope: 0.1, gain: 1.0}),
  aviator04: Object.assign({}, VOICE.v8, {lope: 0.1, gain: 1.05, sub: 0.22}),   // the smooth four-cam 4.6
  ev1: {pk1: [150, 1], pk2: [400, 1], lp: [300, 0, 0], saw: 0, sq: 0, nbp: [400, 0], noise: [0, 0], lope: 0, tick: 0, gain: 0, rasp: 0},
  horse: {pk1: [150, 1], pk2: [400, 1], lp: [300, 0, 0], saw: 0, sq: 0, nbp: [400, 0], noise: [0, 0], lope: 0, tick: 0, gain: 0, rasp: 0},
  boom: {pk1: [150, 1], pk2: [400, 1], lp: [300, 0, 0], saw: 0, sq: 0, nbp: [400, 0], noise: [0, 0], lope: 0, tick: 0, gain: 0, rasp: 0},
  buggy: {pk1: [150, 1], pk2: [400, 1], lp: [300, 0, 0], saw: 0, sq: 0, nbp: [400, 0], noise: [0, 0], lope: 0, tick: 0, gain: 0, rasp: 0},
  roadster26: {pk1: [150, 1], pk2: [400, 1], lp: [300, 0, 0], saw: 0, sq: 0, nbp: [400, 0], noise: [0, 0], lope: 0, tick: 0, gain: 0, rasp: 0},
  insight00: {pk1: [150, 5], pk2: [430, 7], lp: [300, 0.32, 500], saw: 0.5, sq: 0.36, nbp: [470, 0.3], noise: [0.04, 0.22], lope: 0.1, tick: 0.03, gain: 0.85, rasp: 0.7}
});
// The built 22R-E: the same big four, cleaner on injection, a little louder through its header
SOUND.pickup4x4 = Object.assign({}, SOUND.pickup, {lope: 0.2, tick: 0.035, gain: 1.15});
// The cars added with defineCar: a voice by name (a VOICE, or another engine's SOUND), a name with overrides, or a
// whole voice. With none given, one is picked from the engine: electric, diesel, then by cylinders and fuel.
mergeCarDefs(SOUND, (d, id) => {
  const c = d.car, s = d.sound, n = c.cyl || 4;
  const named = k => VOICE[k] || SOUND[k] || (() => { throw new Error(`defineCar('${id}'): sound '${k}' is not a VOICE or SOUND name`); })();
  if (typeof s === 'string') return named(s);
  if (Array.isArray(s)) return Object.assign({}, named(s[0]), s[1]);
  if (s) return s;
  if (c.electric || c.horse) return SOUND.ev1;
  if (c.diesel) return n >= 6 ? (c.stockTurbo ? SOUND.ram : SOUND.billtruck) : c.stockTurbo ? SOUND.tdi : SOUND.rabbitpu;
  if (n === 2 && d.esl && ESL_PRESETS[d.esl]) return Object.assign({}, SOUND.vtwin, {fire: ESL_LAYOUTS[ESL_PRESETS[d.esl].layout].fire.map(x => x / 720), lope: c.redline > 9000 ? 0.12 : 0.3, gain: 1});   // (a motorcycle twin fires where its crank says)
  return n <= 2 ? SOUND.atc110 : n === 3 ? VOICE.three : n <= 5 ? (c.fuel === 'carb' ? VOICE.sohc : VOICE.twincam) : n === 6 ? VOICE.v6 : n === 8 ? VOICE.v8 : VOICE.v10;
});
// Doppler shift for the trackside camera: the engine's pitch rises as the car comes toward the camera and drops as it goes
// away, by the car's speed along the line between them (an exaggerated 140 m/s stands in for the speed of sound, so it is
// plain to hear at road speeds), and it gets louder as it nears. Other views hear it unshifted. Returns [pitch, loudness].
function dopplerOf() {
  const on = VIEW === 'cinema' && !SHOWCASE && camS && camS.cin;
  if (!on) { if (AU) AU.dop = 1; return [1, 1]; }
  const dx = S.x - CAMX, dy = S.y - CAMY, d = Math.max(Math.hypot(dx, dy), 1), c = Math.cos(S.h), sn = Math.sin(S.h);
  const wx = S.v * c - (S.vy || 0) * sn, wy = S.v * sn + (S.vy || 0) * c;
  const away = (wx * dx + wy * dy) / d;   // + moving away from the camera
  // Coming toward the camera it is high and climbs a little as the car nears (more than a real pass: that is the cue),
  // then it sweeps down through the pass over about half a second and stays low while the car leaves
  const prox = away < 0 ? clamp(1 - d / 90, 0, 1) : 0;
  const tgt = clamp(140 / (140 + away) * (1 + 0.12 * prox), 0.65, 1.7);
  if (AU) {
    const now = AU.c.currentTime, dt = clamp(now - (AU.dopT || now), 0, 0.1); AU.dopT = now;
    const cur = AU.dop || 1;
    if (camS.t < 0.06) AU.dop = tgt;   // a new shot starts at its own pitch, not sliding from the last one
    else AU.dop = cur + (tgt - cur) * (1 - Math.exp(-dt / (tgt < cur ? 0.18 : 0.05)));
  }
  return [AU ? AU.dop : tgt, clamp(14 / d, 0.3, 1.3)];
}
function updateAudio() {
  if (!AU) return;
  // Paused: the engine and everything else fade out, and come back with the game (the radio plays on quietly, 375)
  const hush = PAUSED ? 'off' : coastOn() ? 'low' : 'on';   // (low: driving on behind the results, 404)
  if (AU.hush !== hush) { const t = hush === 'low' ? 0.9 : 0.06; AU.hush = hush; AU.master.gain.cancelScheduledValues(AU.c.currentTime); AU.master.gain.setTargetAtTime(hush === 'off' ? 0 : 0.8 * SETTINGS.volume / 100 * (hush === 'low' ? COAST_VOL : 1), AU.c.currentTime, t); }
  copSound();   // the sirens (367)
  hornSound();   // horns (376)
  const [DOP, DOPV] = dopplerOf();
  const P = SOUND[CFG.engineKey] || SOUND[CFG.body] || SOUND.pickup;
  const t = AU.c.currentTime, rpm = Math.max(0, S.rpm), load = S.thr;
  const fire = Math.max(10, rpm / 60 * (CFG.cyl || 4) / 2) * DOP;   // firing pulses: half the cylinders each turn
  // Lugging: low revs with the clutch engaged in gear. The engine labors, sputters and gets rougher
  // the lower the revs fall, until the stall check cuts it.
  const eng = S.engineOn ? clamp((0.85 - S.clutch) / 0.3, 0, 1) : 0;
  // Only under load: with the throttle open, or with the engine being dragged down toward a stall
  const lug = (!CFG.auto && gearRatio() !== 0 && eng > 0.3 && !S.cut) ? clamp((1400 - rpm) / 700, 0, 1) * clamp(S.thr * 2.5 + (S.lugW || 0) * 2, 0, 1) : 0;
  // A worn engine (low health) runs rough: an uneven beat, misfires that drop out a firing, and knocks
  const worn = 1 - S.health / 100;
  // At idle the pitch wobbles a little: barely on a smooth small four, a lot on a lumpy V8 or an old carb engine
  const rough = (rpm < 1100 ? 1 + (0.008 + 0.09 * P.lope) * Math.sin(t * 11) : 1) * (1 + lug * (0.12 * Math.sin(t * 13) + 0.06 * (Math.random() * 2 - 1)))
    * (1 + worn * 0.07 * (Math.random() * 2 - 1));
  if (S.engineOn && Math.random() < worn * worn * 0.3) AU.missT = t + 0.03 + Math.random() * 0.06;
  if (S.engineOn && worn > 0.4 && Math.random() < (worn - 0.4) * 0.2) burst(0.04, 450 + Math.random() * 400, 2, 0.3 * worn, 'lowpass');
  // Overheated under load: detonation, a dry metallic pinging
  if (S.engineOn && S.temp > 112 && load > 0.4 && Math.random() < clamp((S.temp - 112) / 12, 0, 1) * 0.35) burst(0.012, 2600 + Math.random() * 1800, 6, 0.18, 'bandpass');
  AU.saw.frequency.setTargetAtTime(fire * 2 * rough, t, 0.02);
  AU.sq.frequency.setTargetAtTime(fire * rough, t, 0.02);
  // The firing pulses: cross-plane burble for the V8s (not the flat-plane LT7), sharper and more clattery for diesels,
  // rougher at idle with a lumpy cam, and skipped firings on a worn engine
  const esl = eslOn();   // the modeled voice replaces the old engine voice (firing pulses, oscillators, roar, tick, whistle)
  const FP = AU.firing.p, key = CFG.engineKey || CFG.body, cross = (CFG.cyl || 4) === 8 && key !== 'lt7';
  if (FP.key !== key) { FP.key = key; FP.pattern = firingPattern(key, CFG.cyl || 4, cross); if (P.rumble) FP.pattern = FP.pattern.map((x, i) => x * P.rumble[i % P.rumble.length]); }   // a boxer's throb
  const idleish = clamp((2200 - rpm) / 1400, 0, 1);
  Object.assign(FP, {on: S.engineOn && !CFG.electric && !esl, rpm: rpm * rough * DOP, cyl: CFG.cyl || 4, load: S.cut ? 0 : load,
    jit: 0.03 + idleish * (0.04 + 0.5 * P.lope) + worn * 0.25 + lug * 0.2, miss: worn * worn * 0.12 + lug * 0.04,
    sharp: CFG.diesel ? 0.55 : 1, crack: CFG.diesel ? 0.9 : 0.35, fire: P.fire || null,
    lvl: Math.hypot(0.577 * P.saw, P.sq) / 0.45});   // as loud as the voice's old oscillators were (measured offline)
  const stutter = 1 - lug * 0.35 * (0.5 + 0.5 * Math.sin(t * 9));
  const ex = Number(CFG.exhaust) || 0;   // exhaust tier 0 to 3: louder and brighter with each step
  // VTEC: on the high cam the intake opens up into a hard, metallic howl: louder, much brighter, and the
  // resonances jump up in pitch. It follows S.camK, so the change over is sudden but not a click.
  const vt = S.camK || 0;
  const level = S.engineOn ? (0.05 + 0.16 * load + 0.03 * (rpm / 5000)) * (S.cut ? 0.35 : 1) * stutter * P.gain * (1 + 0.25 * ex) * (1 + 0.3 * vt) * (t < (AU.missT || 0) ? 0.6 : 1) * DOPV * (esl ? 0 : 1) : 0;
  AU.eng.gain.setTargetAtTime(level, t, 0.03);
  // The 4A-FE opens up high in the revs: the filter climbs faster above 4,000 rpm, giving it its rasp
  const rasp = P.rasp * clamp((rpm - 4000) / 2000, 0, 1) * 900;
  AU.lp.frequency.setTargetAtTime((P.lp[0] + rpm * P.lp[1] + load * P.lp[2] + rasp + 250 * ex + 1600 * vt) * (1 - 0.45 * lug), t, 0.03);
  // Sport exhaust pops on the overrun: off the throttle at higher revs
  if (ex && S.engineOn && S.thr < 0.1 && rpm > 3000 && Math.random() < 0.035 * ex) burst(0.03, 500 + Math.random() * 400, 1.2, 0.35);
  // Turbo whistle and spool hiss, both following the boost
  const bst = CFG.turbo ? (S.boost || 0) : 0;
  const tw = P.tw || [2400, 5200];
  AU.tw.frequency.setTargetAtTime((tw[0] + tw[1] * bst) * DOP, t, 0.05);
  AU.twG.gain.setTargetAtTime((esl ? 0 : 0.025) * (P.whistle || 1) * bst * (0.4 + 0.6 * load), t, 0.05);
  AU.tickHP.frequency.setTargetAtTime(P.tickHz || 3200, t, 0.1);
  AU.twNG.gain.setTargetAtTime(esl ? 0 : 0.07 * bst, t, 0.05);
  // Twin turbos: a second whistle a little higher, so the two beat against each other
  AU.tw2.frequency.setTargetAtTime((tw[0] + tw[1] * bst) * 1.08 * DOP, t, 0.05);
  AU.tw2G.gain.setTargetAtTime(CFG.twin && !esl ? 0.02 * (P.whistle || 1) * bst * (0.4 + 0.6 * load) : 0, t, 0.05);
  // Supercharger whine: pitch follows the revs (about 1.9 kHz at 3,000 rpm), loudness follows how hard the
  // blower is working, so it is faint off the throttle and screams under boost
  const scOn = CFG.sc && S.engineOn, scF = Math.max(200, rpm / 60 * 38) * DOP, scLoad = scOn ? (S.sc || 0) : 0;
  AU.scO.frequency.setTargetAtTime(scF, t, 0.03);
  AU.scO2.frequency.setTargetAtTime(scF * 2, t, 0.03);
  AU.scBP.frequency.setTargetAtTime(scF * 1.6, t, 0.03);
  AU.scN.frequency.setTargetAtTime(scF * 2.2, t, 0.03);
  AU.scG.gain.setTargetAtTime(scOn ? 0.045 * (0.15 + 0.85 * scLoad) * clamp(rpm / 2000, 0.3, 1) : 0, t, 0.04);
  AU.scNG.gain.setTargetAtTime(0.05 * scLoad, t, 0.05);
  const hiss = (S.nos || S.thrust || S.hover) && !S.finished && !PAUSED;   // physics stops at the finish and on pause, so the flag alone could stick; the Roadster's thrusters hiss too
  AU.nosG.gain.setTargetAtTime(hiss ? 0.07 : 0, t, hiss ? 0.02 : 0.06);   // nitrous hiss
  {   // The water: louder with depth and speed, the slosh wandering in pitch and surging so it never settles into a steady hiss
    const on = !SHOWCASE && !PAUSED && !S.finished && (S.water || 0) > 0.06 && S.hz < 0.05, w = on ? clamp(S.water / 0.45, 0, 1.3) * clamp(Math.abs(S.v) / 9, 0, 1.3) : 0;
    AU.washWalk = clamp((AU.washWalk || 0) + (Math.random() - 0.5) * 0.25, -1, 1); AU.washSurge = clamp((AU.washSurge || 0) + (Math.random() - 0.5) * 0.2, 0.55, 1.15) || 0.8;
    AU.washBP.frequency.setTargetAtTime(420 + 260 * AU.washWalk + 200 * clamp(Math.abs(S.v) / 15, 0, 1), t, 0.06);
    AU.washG.gain.setTargetAtTime(0.3 * w * AU.washSurge, t, 0.05);
    AU.sprayG.gain.setTargetAtTime(0.045 * w * clamp(Math.abs(S.v) / 14, 0.2, 1.2), t, 0.08);
  }
  AU.rainG.gain.setTargetAtTime(SHOWCASE || PAUSED ? 0 : GW.on ? 0.035 * wxRoof() : bfUnder() ? 0.014 * wxFall() : S.finished ? 0 : (wxFlakes() ? 0.008 : 0.035) * wxFall(), t, 0.3);   // rain (snow: just a hush)
  ambStep(t);   // birdsong, crickets, the city's hum, the wind
  {
    // (a horse and a buggy have no tires to squeal, and no gravel crunch under them: their hooves make the sound)
    const live = !SHOWCASE && !PAUSED && !S.finished && S.hz < 0.05 && !CFG.horse, sp = Math.abs(S.v), dirt = onDirt() && !isPlot();
    const lock = S.lockF || S.lockR, edge = clamp(((S.tireUse || 0) - 0.93) / 0.1, 0, 1) * clamp((sp - 6) / 6, 0, 1);
    const sq = live && !dirt ? (lock ? 0.95 : S.absAct ? 0.4 : edge * 0.7) * clamp(sp / 6, 0, 1) * (1 - 0.7 * (S.rain || 0)) : 0;
    // cornering on the limit: a high, tonal squeal; locked: lower and mostly scrub; ABS: chopped as it releases and grabs
    AU.skid.level = sq * (S.absAct ? (Math.sin(t * 2 * Math.PI * 12) > 0 ? 1 : 0.25) : 1);
    AU.skid.pitch = lock ? 560 + sp * 4 : 820 + 260 * edge + sp * 3;
    AU.skid.scrub = lock ? 0.65 : S.absAct ? 0.4 : 0.15;
    // Gravel: louder with speed and much louder while sliding or spinning, with a random patter of stones
    const slide = lock || S.spin || (S.tireUse || 0) > 0.9 ? 1 : 0;
    const gv = live && dirt && !CFG.horse ? (0.025 * clamp(sp / 14, 0, 1.4) + 0.04 * slide * clamp(sp / 5, 0, 1)) * (0.6 + 0.8 * Math.random()) : 0;
    AU.gravG.gain.setTargetAtTime(gv, t, 0.03);
    AU.gravBP.frequency.setTargetAtTime(380 + sp * 12 + Math.random() * 200, t, 0.05);
  }
  if (CFG.horse) { AU.imaG.gain.setTargetAtTime(0, t, 0.05); hoofbeats(); }
  else if (CFG.electric) {
    // The EV1: a rising electric whine from the motor and reduction gears, louder under load, and a faint hum ready
    // Pitch follows the motor up to the stock governor; past it (overclocked) it only creeps higher, so it never shrieks
    const mr = Math.min(rpm, CFG.redZone) + 0.25 * Math.max(0, rpm - CFG.redZone);
    AU.imaO.frequency.setTargetAtTime(Math.max(50, 50 + mr / 60 * 5) * DOP, t, 0.03);
    AU.imaG.gain.setTargetAtTime(S.engineOn ? 0.006 + 0.03 * Math.min(1, Math.abs(S.ima || 0)) * clamp(rpm / 1500, 0.2, 1) : 0, t, 0.05);
  } else {
    AU.imaO.frequency.setTargetAtTime((CFG.rearAssist ? 140 + Math.abs(S.v) * 48 : Math.max(80, rpm / 60 * 18)) * DOP, t, 0.03);   // (Greta's rear motor whines with road speed)
    AU.imaG.gain.setTargetAtTime(0.03 * Math.min(1, Math.abs(S.ima || 0)), t, 0.05);
  }
  AU.nbp.frequency.setTargetAtTime((P.nbp[0] + rpm * P.nbp[1]) * (1 + 0.6 * vt), t, 0.03);
  AU.nG.gain.setTargetAtTime(P.noise[0] + P.noise[1] * load + 0.15 * lug + 0.12 * vt * load, t, 0.03);
  const camT = CFG.cam ? 0.03 : 0.1;   // a cam change has to be heard straight away
  AU.pk1.frequency.setTargetAtTime(P.pk1[0] * (1 + 0.15 * vt), t, camT); AU.pk1.gain.setTargetAtTime(P.pk1[1], t, 0.1);
  AU.pk2.frequency.setTargetAtTime(P.pk2[0] * (1 + 0.35 * vt), t, camT); AU.pk2.gain.setTargetAtTime(P.pk2[1] + 4 * vt, t, camT);
  AU.sawG.gain.setTargetAtTime(0.35 * P.saw * (1 + 0.4 * vt), t, camT); AU.sqG.gain.setTargetAtTime(0.35 * P.sq * (1 - 0.4 * vt), t, camT);
  // Growl and sub rumble (only the profiles that ask for them); the grit comes up with load
  AU.drive.gain.setTargetAtTime((P.drive || 1) * (0.7 + 0.6 * load), t, 0.05);
  AU.wet.gain.setTargetAtTime(P.wet || 0, t, 0.1);
  AU.sub.frequency.setTargetAtTime(Math.max(6, fire / 2) * rough, t, 0.02);
  AU.subG.gain.setTargetAtTime(S.engineOn && !esl ? (P.sub || 0) * (0.7 + 0.5 * load) : 0, t, 0.05);
  // Lumpy idle: a wobble at crank speed, strongest at idle and gone by about 2,200 rpm
  AU.lope.frequency.setTargetAtTime(Math.max(4, rpm / 60) * (1 + 0.04 * Math.sin(t * 3)), t, 0.03);
  AU.lopeG.gain.setTargetAtTime(level * P.lope * clamp((2200 - rpm) / 1400, 0, 1), t, 0.05);
  // Valvetrain tick, gated on and off at the firing rate (a square gate around a base level, so it pulses)
  const tick = S.engineOn && !esl ? P.tick * (0.6 + rpm / 6000) : 0;
  AU.tickGate.frequency.setTargetAtTime(Math.max(4, fire), t, 0.02);
  AU.tickG.gain.setTargetAtTime(tick * 0.5, t, 0.03);
  AU.tickDepth.gain.setTargetAtTime(tick * 0.5, t, 0.03);
  if (lug > 0.4 && Math.random() < 0.08 * lug) burst(0.04, 180 + Math.random() * 120, 1.5, 0.3 * lug, 'lowpass'); // laboring knock
  // (the old starter's drone, chug and whine, only when the modeled voice is off: it has its own starter)
  const oldSt = S.cranking > 0 && !esl;
  AU.stG.gain.setTargetAtTime(oldSt ? 0.3 : 0, t, 0.02);
  const ST = starterOf();
  AU.stDepth.gain.setTargetAtTime(oldSt ? ST.depth : 0, t, 0.02);
  AU.stWG.gain.setTargetAtTime(oldSt ? ST.whineLv : 0, t, 0.02);
  AU.stW.frequency.setTargetAtTime(ST.whine, t, 0.05);
  const sl = creepLoad();   // a laboring starter drops in pitch and chugs more slowly
  AU.st.frequency.setTargetAtTime(ST.hz * (1 - 0.35 * sl), t, 0.1);
  AU.stChug.frequency.setTargetAtTime(ST.chug * (1 - 0.5 * sl), t, 0.1);
  // Grinding follows the engine: the teeth clash faster and harder as the revs climb (about 100 hits a second at idle,
  // over 350 near redline), with a little extra bite the further the revs are from matching the gear
  const off = S.grinding ? clamp(Math.abs(S.rpm - rpmInGear(S.grindG)) / 2000, 0, 1) : 0;
  const grRate = clamp(0.4 + rpm / 3000, 0.4, 2.6) * (1 + 0.15 * off);
  AU.grind.rate = grRate * 150;
  AU.grind.level = S.grinding && S.clutch < 0.8 ? (0.45 + 0.55 * clamp(rpm / 5000, 0, 1)) * (0.85 + 0.3 * off) : 0;
  AU.lfo.frequency.setTargetAtTime(Math.max(5, rpm / 30), t, 0.02);
  // Limiter: a thump when fuel is cut, then a crackle of unburnt-fuel pops while it stays cut
  if (S.cut && !CFG.diesel && !AU.cutPrev && S.t - (AU.lastClick ?? -9) > 1.5) { AU.lastClick = S.t; burst(0.08, 220, 0.8, 0.6, 'lowpass'); }
  if (S.cut && !CFG.diesel && S.t - AU.lastPop > 0.9) { AU.lastPop = S.t; burst(0.02, 350 + Math.random() * 250, 1.2, 0.35); }
  AU.cutPrev = S.cut;
  // Anti-lag off the throttle: a ragged string of bangs from the exhaust while the revs are up
  if (CFG.antiLag && S.engineOn && CFG.turbo && S.thr < 0.15 && S.rpm > CFG.spoolLo && S.t - (AU.lastAL ?? -9) > (AU.alGap ?? 0.1)) {
    AU.lastAL = S.t; AU.alGap = 0.05 + Math.random() * 0.22;
    burst(0.025 + Math.random() * 0.02, 220 + Math.random() * 380, 0.9, 0.3 + Math.random() * 0.35, 'lowpass');
  }
  eslTick(rpm, load, worn, lug, DOP, DOPV);
  updateRattles(rpm, load, fire, t);
  rivalSound();   // and everybody else's cars (072)
  roadNoise(t, DOP, DOPV);   // the road under you, from inside and out (073)
  draftSound(t);   // the air of a car close ahead (094)
}
// Rattles and creaks from a worn body (CFG.rattle) and rust (CFG.rust), 0 to 1, set when a career car is driven.
// A loose panel buzzes when the engine shakes at the body's resonance (worst around 2,000 rpm and at a rough idle);
// trim and loose bits clatter over bumps, on the grass and through hard corners; rusty metal creaks when the body flexes.
function updateRattles(rpm, load, fire, t) {
  const rat = Math.max(CFG.rattle || 0, dentFx().rattle), rust = CFG.rust || 0;
  const res = Math.exp(-(((rpm - 2000) / 450) ** 2)), idle = S.engineOn ? clamp((1100 - rpm) / 300, 0, 1) : 0;
  const shake = S.engineOn ? rat * (res * (0.4 + 0.6 * load) + 0.5 * idle + 0.6 * (S.lugW || 0)) : 0;
  AU.rtGate.frequency.setTargetAtTime(Math.max(4, fire), t, 0.03);
  AU.rtBP.frequency.setTargetAtTime(1500 + 600 * rat, t, 0.2);
  AU.rtG.gain.setTargetAtTime(0.03 * shake, t, 0.05);
  AU.rtDepth.gain.setTargetAtTime(0.03 * shake, t, 0.05);
  if (!rat && !rust) return;
  const v = Math.abs(S.v), g = gradeAhead(S.x, S.y, S.h), dg = Math.abs(g - AU.lastGrade);
  AU.lastGrade = g;
  // Bumpiness: speed, a change of slope, the grass, cornering load and a transmission lurch
  const bump = clamp(v / 30, 0, 1) * 0.3 + dg * 40 + (onDirt() && v > 2 ? 0.8 : 0) + Math.abs(S.v * S.r) / 12 + (S.lurchRem > 0 ? 0.6 : 0);
  if (v > 1 && Math.random() < rat * bump * 0.25)
    burst(0.012 + Math.random() * 0.03, 1400 + Math.random() * 3200, 3 + Math.random() * 5, 0.06 + 0.16 * rat);
  if (rust > 0.15 && Math.abs(S.v * S.r) > 3 && Math.random() < 0.03 * rust)
    burst(0.1 + Math.random() * 0.12, 320 + Math.random() * 260, 10, 0.12 + 0.2 * rust);
}
// Gear grind, made sample by sample. When a shift misses, the dog teeth on the gear hammer against the teeth on the
// synchro collar hundreds of times a second. Each hit is a tiny, very bright click of metal that rings for a few
// milliseconds high up, with a short knock of the gear under it, and the synchro cones scrape between hits.
// Every hit lands a little early or late, a little harder or softer, and rings at a slightly different pitch, so the
// train of hits rasps like a ratchet instead of humming. It stays dry and bright: no heavy filtering, no distortion.
// g.rate (hits a second) and g.level (0 to 1) come from the engine in updateAudio; g.kick (seconds) is the first crunch.
// The engine's firing, pulse by pulse. Each cylinder's exhaust pulse is a sharp pressure rise that dies away, so the
// raw sound is a train of decaying spikes, one per firing, rather than a perfectly regular oscillator. What makes it
// sound like an engine is how the pulses differ: each cylinder is a little stronger or weaker than the next (fixed for
// that engine), every combustion varies a bit (more at idle, with a lumpy cam, or when worn, and a worn one sometimes
// skips a firing), a cross-plane V8 alternates its pulses between two exhaust banks in its uneven 1-8-4-3-6-5-7-2 pattern
// (the burble), and under load each pulse is sharper and carries a crack of noise as the exhaust valve opens. The rest
// of the chain (filters, resonances, growl) shapes the tone. Parameters arrive in f.p each frame from updateAudio.
function makeFiring(c) {
  const sr = c.sampleRate, node = c.createScriptProcessor(1024, 0, 1);
  const f = {node, p: {rpm: 0, cyl: 4, load: 0, jit: 0.04, miss: 0, sharp: 1, crack: 0.3, pattern: [1, 1, 1, 1], on: false}};
  let phase = 0, env = 0, crack = 0, next = 0, hpX = 0, hpY = 0, rpm = 0, gain = 0, fIdx = 0, fCyc = 0;
  const hpA = Math.exp(-2 * Math.PI * 25 / sr);   // DC blocker: the spikes all push one way
  node.onaudioprocess = e => {
    const out = e.outputBuffer.getChannelData(0), P = f.p, n = Math.max(1, P.cyl | 0);
    const tgtRpm = P.on ? P.rpm : 0, tgtGain = P.on ? 1 : 0;
    const interval = 60 / Math.max(rpm, 60) * 2 / n;   // seconds between firings
    // Pulse length: about a third of the gap, shorter (sharper, brighter) under load and in a diesel
    const tau = clamp(interval * (0.42 - 0.24 * P.load) * P.sharp, 0.0006, 0.025), decay = Math.exp(-1 / (tau * sr));
    const crackDecay = Math.exp(-1 / (0.0007 * sr));
    for (let i = 0; i < out.length; i++) {
      rpm += (tgtRpm - rpm) * 0.002; gain += (tgtGain - gain) * 0.002;
      phase += rpm / 60 / sr;                          // crank revolutions
      const cyc = phase * n / 2;                       // firings so far
      // An uneven engine (P.fire: where each cylinder fires in the two-turn cycle, 0 to 1) fires at those points;
      // otherwise the firings are evenly spaced
      let k = -1;
      if (P.fire) {
        const pos = phase / 2;
        if (pos - (fCyc + P.fire[fIdx]) > 1) { fCyc = Math.floor(pos); fIdx = 0; }   // resync after a long gap
        if (pos >= fCyc + P.fire[fIdx]) { k = fIdx; if (++fIdx >= P.fire.length) { fIdx = 0; fCyc++; } }
      } else if (cyc >= next) { k = Math.floor(next) % n; next = Math.floor(cyc) + 1; }
      if (k >= 0) {
        if (Math.random() >= P.miss) {
          const amp = (P.pattern[k % P.pattern.length] || 1) * (1 + P.jit * (Math.random() * 2 - 1));
          env += amp; crack += amp * P.crack * (0.3 + 0.7 * P.load);
        }
      }
      env *= decay; crack *= crackDecay;
      const x = env + crack * (Math.random() * 2 - 1);
      hpY = hpA * (hpY + x - hpX); hpX = x;            // one-pole high-pass: removes the DC the spikes carry
      out[i] = hpY * 1.7 * gain * (P.lvl || 1);
    }
    if (phase > 1e6) { phase -= 1e6; next -= 1e6 * n / 2; fCyc -= 5e5; }
  };
  return f;
}
// Each cylinder's strength, fixed per engine: a few percent either way, from a hash of the engine's name. A cross-plane
// V8 also weights its pulses by exhaust bank in firing order (left, right, right, left, right, left, left, right).
function firingPattern(key, cyl, cross) {
  let h = 2166136261; for (const ch of String(key)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
  const banks = [1, 0.78, 0.78, 1, 0.78, 1, 1, 0.78];
  return Array.from({length: Math.max(1, cyl)}, (_, i) => (1 + 0.1 * (rnd() - 0.5)) * (cross ? banks[i % 8] : 1));
}
function makeGrinder(c) {
  const sr = c.sampleRate, node = c.createScriptProcessor(1024, 1, 1);
  const g = {node, rate: 150, level: 0, kick: 0};
  let phase = 0, lvl = 0, rate = 150, env = 0, scrape = 0, hpPrev = 0, hp = 0;
  const kTarget = 1 - Math.exp(-1 / (0.008 * sr)), kRate = 1 - Math.exp(-1 / (0.03 * sr));
  const clickDecay = Math.exp(-1 / (0.0003 * sr)), scrapeDecay = Math.exp(-1 / (0.005 * sr));
  const hpA = Math.exp(-2 * Math.PI * 2500 / sr);
  // Ringing modes: two high metallic ones and the low knock. Each is a two-pole resonator rung by the click,
  // scaled so a louder or longer ring does not swamp the others.
  const modes = [{f: 3300, tau: 0.0025, gain: 0.55}, {f: 5300, tau: 0.0018, gain: 0.4}, {f: 560, tau: 0.004, gain: 0.5}]
    .map(m => Object.assign(m, {y1: 0, y2: 0, a1: 0, a2: 0, b0: 0}));
  const tune = (m, f) => { const r = Math.exp(-1 / (m.tau * sr)); m.a1 = 2 * r * Math.cos(2 * Math.PI * f / sr); m.a2 = -r * r; m.b0 = (1 - r) * 4; };
  modes.forEach(m => tune(m, m.f));
  node.onaudioprocess = e => {
    const out = e.outputBuffer.getChannelData(0), n = out.length;
    const target = g.kick > 0 ? Math.max(g.level, 0.9) : g.level;
    if (g.kick > 0) g.kick -= n / sr;
    if (target === 0 && lvl < 1e-4) { out.fill(0); lvl = 0; return; }
    for (let i = 0; i < n; i++) {
      lvl += (target - lvl) * kTarget;
      rate += (g.rate - rate) * kRate;
      phase += rate / sr;
      if (phase >= 1) {
        phase -= 1 + (Math.random() - 0.5) * 0.35;           // this hit lands a little early or late
        env = 0.5 + Math.random() * 0.5;                       // and a little harder or softer
        scrape = Math.max(scrape, env);
        for (const m of modes) tune(m, m.f * (0.88 + Math.random() * 0.24));   // and rings at a slightly different pitch
      }
      const click = env * (Math.random() * 2 - 1); env *= clickDecay;
      let ring = 0;
      for (const m of modes) { const y = m.b0 * click + m.a1 * m.y1 + m.a2 * m.y2; m.y2 = m.y1; m.y1 = y; ring += y * m.gain; }
      const w = Math.random() * 2 - 1; hp = hpA * (hp + w - hpPrev); hpPrev = w;
      scrape *= scrapeDecay;
      out[i] = Math.tanh((0.8 * click + ring + hp * (0.08 + 0.3 * scrape)) * lvl * 0.9);
    }
  };
  return g;
}
// Tire squeal, from how rubber actually makes it: stick-slip. The tread grabs the road and lets go hundreds of times a
// second; each release is a sharp pulse, and the pulses come at a rate that wanders (a slow drift and a quick flutter)
// with every one a little early or late and a little harder or softer. They ring the tire's own resonances (a band
// near 1 kHz and brighter ones above), which gives the screech its pitch, and the rubber scrubbing over the surface adds
// hiss. pitch: the release rate (a car cornering on the limit squeals high and tonal; a locked wheel lower); scrub:
// how much of it is hiss (a locked, sliding tire is mostly scrub); level 0 to 1
function makeSkid(c) {
  const sr = c.sampleRate, node = c.createScriptProcessor(1024, 1, 1);
  const g = {node, level: 0, pitch: 900, scrub: 0.2};
  let phase = 0, lvl = 0, f = 900, drift = 0, flut = 0, pulse = 0, hp = 0, hpPrev = 0, scr = 0.2, cha = 1, chaT = 1;
  const kLvl = 1 - Math.exp(-1 / (0.04 * sr)), kF = 1 - Math.exp(-1 / (0.06 * sr)), kDrift = 1 - Math.exp(-1 / (0.18 * sr)), kFlut = 1 - Math.exp(-1 / (0.012 * sr));
  const hpA = Math.exp(-2 * Math.PI * 900 / sr);
  const modes = [{f: 1050, q: 0.0035, gain: 0.9}, {f: 2150, q: 0.0022, gain: 0.55}, {f: 3500, q: 0.0015, gain: 0.35}]
    .map(m => { const r = Math.exp(-1 / (m.q * sr)); return Object.assign(m, {y1: 0, y2: 0, a1: 2 * r * Math.cos(2 * Math.PI * m.f / sr), a2: -r * r, b0: (1 - r) * 3}); });
  let driftT = 0, flutT = 0;
  node.onaudioprocess = e => {
    const out = e.outputBuffer.getChannelData(0), n = out.length;
    if (g.level === 0 && lvl < 1e-4) { out.fill(0); lvl = 0; return; }
    for (let i = 0; i < n; i++) {
      lvl += (g.level - lvl) * kLvl; f += (g.pitch - f) * kF; scr += (g.scrub - scr) * kF;
      // the release rate wanders: a slow drift (new target every ~0.15 s) and a quick flutter
      if (Math.random() < 6 / sr) driftT = (Math.random() - 0.5) * 0.22;
      if (Math.random() < 40 / sr) flutT = (Math.random() - 0.5) * 0.08;
      drift += (driftT - drift) * kDrift; flut += (flutT - flut) * kFlut;
      // and the whole thing chatters: the grip comes and goes a few dozen times a second
      if (Math.random() < 25 / sr) chaT = 0.45 + Math.random() * 0.55;
      cha += (chaT - cha) * 0.002;
      phase += f * (1 + drift + flut) / sr;
      if (phase >= 1) { phase -= 1 + (Math.random() - 0.5) * 0.06; pulse = 0.6 + Math.random() * 0.4; }
      const x = pulse * (1 - scr * 0.7); pulse *= 0.55;   // a sharp release, gone within a few samples
      let ring = 0;
      for (const m of modes) { const y = m.b0 * x + m.a1 * m.y1 + m.a2 * m.y2; m.y2 = m.y1; m.y1 = y; ring += y * m.gain; }
      const w = Math.random() * 2 - 1; hp = hpA * (hp + w - hpPrev); hpPrev = w;   // scrub: high-passed noise
      out[i] = Math.tanh((ring * 1.4 + x * 0.25 + hp * (0.12 + 0.9 * scr)) * cha) * lvl * 0.14;   // (levels matched offline: about 0.05 RMS cornering, 0.04 locked)
    }
  };
  return g;
}
// Starter motors, one per engine. hz: the motor's drone; chug: compression pulses a second at cranking speed (more
// cylinders, faster chug); depth: how hard each pulse drags the motor; whine: the pinion gear's whine and whineLv its
// level (the 90s Japanese gear-reduction starters whine high, old Detroit direct-drive ones growl low); time: seconds of
// cranking before it catches (carbs and big diesels take longer); flare: how high the revs bark on catching, times idle.
const STARTERS = {
  pickup4x4: {hz: 62, chug: 7, depth: 0.22, whine: 2500, whineLv: 0.08, time: 0.75, flare: 1.35},
  pickup: {hz: 58, chug: 7, depth: 0.25, whine: 2400, whineLv: 0.08, time: 0.9, flare: 1.3},
  celica: {hz: 78, chug: 8, depth: 0.2, whine: 3100, whineLv: 0.1, time: 0.55, flare: 1.5},
  ram: {hz: 40, chug: 6, depth: 0.42, whine: 1500, whineLv: 0.06, time: 1.4, flare: 1.15},
  ae86: {hz: 74, chug: 8, depth: 0.22, whine: 2900, whineLv: 0.09, time: 0.6, flare: 1.7},
  civic88: {hz: 82, chug: 9, depth: 0.18, whine: 3300, whineLv: 0.11, time: 0.5, flare: 1.5},
  miata90: {hz: 80, chug: 8.5, depth: 0.2, whine: 3400, whineLv: 0.12, time: 0.5, flare: 1.6},
  s13: {hz: 66, chug: 7, depth: 0.28, whine: 2700, whineLv: 0.09, time: 0.6, flare: 1.4},
  fox87: {hz: 50, chug: 13, depth: 0.32, whine: 1900, whineLv: 0.05, time: 0.8, flare: 1.8},
  camaro86: {hz: 47, chug: 12, depth: 0.35, whine: 1700, whineLv: 0.05, time: 0.9, flare: 1.6},
  gti84: {hz: 72, chug: 8, depth: 0.25, whine: 2600, whineLv: 0.08, time: 0.7, flare: 1.4},
  cabrio90: {hz: 70, chug: 8, depth: 0.26, whine: 2500, whineLv: 0.08, time: 0.75, flare: 1.35},
  cabrio01: {hz: 74, chug: 8, depth: 0.22, whine: 2800, whineLv: 0.09, time: 0.6, flare: 1.4},
  greta: {hz: 74, chug: 8, depth: 0.22, whine: 2800, whineLv: 0.09, time: 0.6, flare: 1.5},
  rabbit83: {hz: 70, chug: 8, depth: 0.26, whine: 2500, whineLv: 0.08, time: 0.75, flare: 1.35},
  rabbitpu: {hz: 52, chug: 6.5, depth: 0.42, whine: 2200, whineLv: 0.07, time: 1.6, flare: 1.15},   // the glow plugs take their time
  // Big GM V8s: a slow, heavy chug and a deep catch
  caprice66: {hz: 46, chug: 12, depth: 0.36, whine: 1600, whineLv: 0.06, time: 0.9, flare: 1.8},
  galaxie63: {hz: 46, chug: 12, depth: 0.36, whine: 1600, whineLv: 0.06, time: 0.9, flare: 1.8}, fe427: {hz: 44, chug: 13, depth: 0.4, whine: 1500, whineLv: 0.06, time: 1.0, flare: 2.1},
  caprice85: {hz: 56, chug: 12, depth: 0.3, whine: 2200, whineLv: 0.08, time: 0.8, flare: 1.5},
  caprice94: {hz: 66, chug: 13, depth: 0.24, whine: 2800, whineLv: 0.1, time: 0.55, flare: 1.9},
  grandam73: {hz: 46, chug: 12, depth: 0.36, whine: 1600, whineLv: 0.06, time: 0.9, flare: 1.8},
  grandam79: {hz: 52, chug: 12, depth: 0.32, whine: 2000, whineLv: 0.07, time: 0.8, flare: 1.5},
  grandam87: {hz: 74, chug: 8, depth: 0.22, whine: 2900, whineLv: 0.1, time: 0.6, flare: 1.4},
  grandam93: {hz: 80, chug: 8, depth: 0.2, whine: 3200, whineLv: 0.11, time: 0.5, flare: 1.6},
  grandam01: {hz: 80, chug: 8, depth: 0.18, whine: 3200, whineLv: 0.11, time: 0.45, flare: 1.4},
  // The Insight has no separate starter: the IMA motor spins the engine up almost silently and very quickly
  crv97: {hz: 80, chug: 8, depth: 0.2, whine: 3000, whineLv: 0.1, time: 0.5, flare: 1.4},
  // Pull-start and kick-start singles: a quick yank and a cough, no starter motor whine
  cr250: {hz: 170, chug: 12, depth: 0.7, whine: 0, whineLv: 0, time: 0.3, flare: 2},   // a kick
  atc110: {hz: 140, chug: 16, depth: 0.55, whine: 900, whineLv: 0.02, time: 0.35, flare: 1.6},
  ginogo: {hz: 90, chug: 9, depth: 0.6, whine: 700, whineLv: 0.01, time: 0.5, flare: 1.5},
  mazdago: {hz: 90, chug: 9, depth: 0.6, whine: 700, whineLv: 0.01, time: 0.5, flare: 1.5},
  beetle67: {hz: 58, chug: 8, depth: 0.34, whine: 1900, whineLv: 0.07, time: 0.85, flare: 1.3},
  beetle99: {hz: 80, chug: 8, depth: 0.2, whine: 3000, whineLv: 0.1, time: 0.5, flare: 1.4},
  beetle13: {hz: 86, chug: 8, depth: 0.16, whine: 3300, whineLv: 0.1, time: 0.4, flare: 1.4},
  crv07: {hz: 86, chug: 8, depth: 0.16, whine: 3300, whineLv: 0.1, time: 0.4, flare: 1.35},
  crv03: {hz: 84, chug: 8, depth: 0.18, whine: 3200, whineLv: 0.1, time: 0.45, flare: 1.4},
  odyssey10: {hz: 78, chug: 7, depth: 0.14, whine: 3000, whineLv: 0.08, time: 0.45, flare: 1.3},
  lesabre98: {hz: 74, chug: 7, depth: 0.16, whine: 2800, whineLv: 0.09, time: 0.5, flare: 1.3},
  explorer91: {hz: 60, chug: 10, depth: 0.3, whine: 2300, whineLv: 0.09, time: 0.7, flare: 1.6},
  explorer98: {hz: 64, chug: 10, depth: 0.26, whine: 2500, whineLv: 0.09, time: 0.6, flare: 1.6},
  aviator04: {hz: 66, chug: 13, depth: 0.22, whine: 2700, whineLv: 0.09, time: 0.55, flare: 1.7},
  ev1: {hz: 0, chug: 0, depth: 0, whine: 0, whineLv: 0, time: 0.01, flare: 0},
  horse: {hz: 0, chug: 0, depth: 0, whine: 0, whineLv: 0, time: 0.01, flare: 0}, boom: {hz: 0, chug: 0, depth: 0, whine: 0, whineLv: 0, time: 0.01, flare: 0}, buggy: {hz: 0, chug: 0, depth: 0, whine: 0, whineLv: 0, time: 0.01, flare: 0},
  roadster26: {hz: 0, chug: 0, depth: 0, whine: 0, whineLv: 0, time: 0.01, flare: 0},
  insight00: {hz: 120, chug: 3, depth: 0.06, whine: 700, whineLv: 0.02, time: 0.25, flare: 1.15},
  // The old Corvettes have big direct-drive GM starters; the modern ones a quick gear-reduction whirr and a loud flare
  vette1: {hz: 44, chug: 12, depth: 0.38, whine: 1500, whineLv: 0.05, time: 1.0, flare: 1.7},
  vette2: {hz: 45, chug: 12, depth: 0.36, whine: 1600, whineLv: 0.05, time: 0.9, flare: 1.8},
  vette3: {hz: 46, chug: 12, depth: 0.36, whine: 1600, whineLv: 0.05, time: 0.9, flare: 1.8},
  vette4: {hz: 54, chug: 13, depth: 0.3, whine: 2100, whineLv: 0.07, time: 0.7, flare: 1.7},
  vette5: {hz: 62, chug: 13, depth: 0.25, whine: 2600, whineLv: 0.09, time: 0.6, flare: 1.9},
  vette6: {hz: 64, chug: 13, depth: 0.24, whine: 2700, whineLv: 0.09, time: 0.55, flare: 2.0},
  vette7: {hz: 68, chug: 13, depth: 0.22, whine: 2900, whineLv: 0.1, time: 0.5, flare: 2.1},
  vette8: {hz: 70, chug: 13, depth: 0.2, whine: 3000, whineLv: 0.1, time: 0.5, flare: 2.2},
  fc88: {hz: 95, chug: 5, depth: 0.06, whine: 3600, whineLv: 0.12, time: 0.8, flare: 1.9},
  mr291: {hz: 84, chug: 8.5, depth: 0.18, whine: 3500, whineLv: 0.12, time: 0.5, flare: 1.5},
  supra3: {hz: 70, chug: 10, depth: 0.2, whine: 3000, whineLv: 0.1, time: 0.6, flare: 1.5},
  gn87: {hz: 46, chug: 10, depth: 0.33, whine: 1600, whineLv: 0.05, time: 0.8, flare: 1.7},
  z3290: {hz: 76, chug: 10, depth: 0.2, whine: 3200, whineLv: 0.11, time: 0.55, flare: 1.6},
  r32: {hz: 74, chug: 10, depth: 0.18, whine: 3300, whineLv: 0.12, time: 0.6, flare: 1.7},
  fd93: {hz: 100, chug: 5, depth: 0.05, whine: 3800, whineLv: 0.13, time: 0.9, flare: 2.0},
  supra4: {hz: 72, chug: 10, depth: 0.18, whine: 3100, whineLv: 0.11, time: 0.55, flare: 1.6},
  nsx91: {hz: 88, chug: 10, depth: 0.15, whine: 3700, whineLv: 0.12, time: 0.5, flare: 1.8},
  r34: {hz: 76, chug: 10, depth: 0.17, whine: 3400, whineLv: 0.12, time: 0.55, flare: 1.7},
  viper96: {hz: 44, chug: 16, depth: 0.38, whine: 1800, whineLv: 0.06, time: 1.0, flare: 1.9},
  c964: {hz: 68, chug: 10, depth: 0.25, whine: 2500, whineLv: 0.1, time: 0.7, flare: 1.5},
  ls1: {hz: 62, chug: 13, depth: 0.25, whine: 2600, whineLv: 0.09, time: 0.6, flare: 1.9},
  tdi: {hz: 52, chug: 6.5, depth: 0.4, whine: 2200, whineLv: 0.07, time: 1.2, flare: 1.2},
  alltrac91: {hz: 78, chug: 8, depth: 0.2, whine: 3100, whineLv: 0.1, time: 0.55, flare: 1.5}, brat85: {hz: 70, chug: 8, depth: 0.28, whine: 2600, whineLv: 0.08, time: 0.7, flare: 1.4},
  justy90: {hz: 95, chug: 6, depth: 0.22, whine: 3400, whineLv: 0.1, time: 0.45, flare: 1.4}, wrx99: {hz: 80, chug: 8, depth: 0.25, whine: 3000, whineLv: 0.1, time: 0.5, flare: 1.6},
  wrc99: {hz: 80, chug: 8, depth: 0.25, whine: 3000, whineLv: 0.1, time: 0.5, flare: 1.7},
  wrx16: {hz: 90, chug: 7, depth: 0.2, whine: 3300, whineLv: 0.08, time: 0.4, flare: 1.5},
  semi379: {hz: 34, chug: 5, depth: 0.5, whine: 1300, whineLv: 0.06, time: 1.6, flare: 1.1},   // a big starter turning 14.6 liters
  billtruck: {hz: 44, chug: 6, depth: 0.45, whine: 1700, whineLv: 0.06, time: 1.5, flare: 1.15},   // glow plugs, a slow heavy crank
  f15077: {hz: 46, chug: 10, depth: 0.36, whine: 1500, whineLv: 0.05, time: 1.0, flare: 1.6}, dmc81: {hz: 70, chug: 9, depth: 0.22, whine: 2600, whineLv: 0.08, time: 0.6, flare: 1.45},
  svx92: {hz: 72, chug: 9, depth: 0.18, whine: 2800, whineLv: 0.09, time: 0.6, flare: 1.4}, forester11: {hz: 82, chug: 8, depth: 0.2, whine: 3000, whineLv: 0.09, time: 0.55, flare: 1.4},
  metro90: {hz: 100, chug: 6, depth: 0.25, whine: 3600, whineLv: 0.1, time: 0.45, flare: 1.35},
  vtwin: {hz: 62, chug: 5, depth: 0.45, whine: 2000, whineLv: 0.07, time: 0.8, flare: 1.4},
  k20: {hz: 86, chug: 9, depth: 0.16, whine: 3600, whineLv: 0.12, time: 0.45, flare: 1.7},
  lt7: {hz: 72, chug: 13, depth: 0.2, whine: 3100, whineLv: 0.1, time: 0.5, flare: 2.4}
};
mergeCarDefs(STARTERS, d => d.starter);   // the cars added with defineCar (their own, or defaultStarter's)
const starterOf = () => STARTERS[CFG.engineKey] || STARTERS[CFG.body] || STARTERS.pickup;
// Seconds of cranking before it catches. A kick or a pull catches while it is still turning the engine (later, it had stopped
// and gone silent). A starter motor depends on what the engine needs to fire (a warm one with fuel injection is running after
// a couple of beats; a carburetor has to draw its fuel up first), on how cold it is, and on how worn: low compression and a
// tired carb on a cold morning can take four or five seconds. The car's own figure (time) only shades it, and no two are alike.
// (the car's year, for how old its fuel system is)
const engineYear = () => { const r = CAREER_CAR ? {year: carYear(CAREER_CAR)} : ROSTER.find(q => q.body === (TT_USED ? TT_USED.id : CFG.body)); return (r && r.year) || 1995; };
function crankTime() {
  const st = starterOf();
  if (CFG.hybrid) return st.time;
  if (!st.whine || st.whineLv < 0.03) return Math.min(0.24, st.time);
  const cold = engineCold(), weak = 1 - S.health / 100, fuel = CFG.diesel ? 'diesel' : CFG.fuel;
  //            warm, more when cold, more when worn, more when both; the usual figure of its kind
  const [t0, tc, tw, tcw, ref] = {diesel: [0.8, 0.9, 0.5, 1.6, 1.4], carb: [0.75, 1.1, 0.7, 2.6, 0.9], mech: [0.65, 0.7, 0.5, 1.6, 0.7]}[fuel] || [0.45, 0.35, 0.3, 1, 0.55];
  const old = fuel === 'carb' ? clamp((1980 - engineYear()) / 15, 0, 1) * 0.5 * cold : 0;   // (no electric choke)
  return clamp((t0 + tc * cold + old + weak * (tw + tcw * cold)) * clamp(st.time / ref, 0.85, 1.2) * (0.88 + 0.27 * Math.random()), 0.42, 5.5);
}
// Short noise bursts for mechanical events
function burst(dur, freq, q, gain, type = 'bandpass', when = 0) {
  const c = AU.c, n = Math.floor(c.sampleRate * dur);
  const b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
  const s = c.createBufferSource(); s.buffer = b;
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain(); g.gain.value = gain;
  s.connect(f); f.connect(g); g.connect(AU.master); s.start(c.currentTime + when);
}
// Hoofbeats, in each gait's rhythm (walk four even beats, trot two, canter three and a pause, gallop a fast four), from
// the stride phase: a beat sounds as each hoof comes down. Pavement rings, dirt and grass thud
function hoofbeats() {
  const biped = CFG.horse && CFG.horse.biped, ph = S.gaitPh || 0;
  const g = biped ? (Math.abs(S.v) > 0.2 && !S.ball && S.hz <= 0.02 ? {offs: [0, 0.5]} : null) : GAITS[gaitOf(Math.abs(S.v))];   // (Boom: two feet, quick light steps)
  if (!g || S.finished || PAUSED) { S.hoofPrev = ph; return; }
  const prev = S.hoofPrev ?? ph;
  for (const o of g.offs) {
    const land = (o + 0.75) % 1;   // a hoof lands as its leg swings back past the middle
    const crossed = prev <= ph ? (prev < land && land <= ph) : (land > prev || land <= ph);
    if (crossed) sfx(biped ? 'paw' : 'hoof', onDirt() ? 0 : 1);
  }
  S.hoofPrev = ph;
}
// The Celica's pop-up headlamps (L): S.popOn is the switch, S.pop how far the motors have swung them (0 down, 1 up,
// 0.55 s either way). celPop() is how far up the lamps of the Celica being drawn are, eased: your own follow the switch,
// any other Celica has them up at night. While they are down there is no headlight glow and no beams on the road.
const POPUP_TIME = 0.55;
// Headlights on every car (L, the 'lights' action): S.lightsOn is the switch. A drive starts with them on in the evening
// and at night (lightsInit), off by day. On the Celica the pop-ups follow the switch (S.popOn) and the lamps shine once
// they are up. Other cars have theirs on from the evening (isDusk). The horse and Boom have none.
const isDark = () => !SHOWCASE && (isNightMap() || todNow() === 'night');
const isDusk = () => !SHOWCASE && (isDark() || todNow() === 'evening');
function lightsInit() { S.lightsOn = isDusk() && !CFG.horse; S.popOn = S.lightsOn; S.pop = S.lightsOn ? 1 : 0; }
const noLamps = b => !!(CARS[b] && CARS[b].noLights);   // (a motocross bike)
const ownLightsLit = () => (flashOwn() ?? (S.lightsOn ? 1 : 0)) === 1 && !noLamps(CFG.body) && !CFG.horse && (CFG.body !== 'celica' || (S.pop || 0) > 0.85);   // (the pop-ups must be up)
// Another car's headlamps: on from the evening, and by a flash (NIGHT_CAR.flash 1 or 0, a player online: 381)
const otherLit = pop => NIGHT_CAR && NIGHT_CAR.flash !== undefined && NIGHT_CAR.flash !== null ? !!NIGHT_CAR.flash : othersLit() && (!pop || celPop() > 0.85);
function lightsKey() {
  if (SHOWCASE || !S) return;
  if (noLamps(CFG.body)) { log('No lights on a race bike.'); return; }
  if (CFG.horse) { log(CFG.horse.biped ? 'Boom has no headlights.' : 'No headlights on a horse.'); return; }
  S.lightsOn = !S.lightsOn;
  if (CFG.body === 'celica') { S.popOn = S.lightsOn; sfx('popup'); } else sfx('switch');
  log(S.lightsOn ? (CFG.body === 'celica' ? 'Headlights up.' : 'Headlights on.') : CFG.body === 'celica' ? 'Headlights down.' : 'Headlights off.');
}
function popupStep(dt) { S.pop = clamp((S.pop || 0) + (S.popOn ? 1 : -1) * dt / POPUP_TIME, 0, 1); }
const popEase = t => t * t * t * (t * (t * 6 - 15) + 10);   // smootherstep: the motor eases them off the stops and back on
function celPop() {
  if (DRAW_PLAYER && !SHOWCASE) return popEase(S.pop || 0);
  return isDusk() ? 1 : 0;
}
let SFX_OUT = null;   // (where a horse's whinny goes, if not straight out: a horn's place in the world, 376)
function sfx(type, amount) {
  if (!AU) return;
  if (type === 'splash') {   // a body hitting water: a deep whump, a slap of water thrown up, and then the drops falling back, each its own
    const a = clamp(amount || 0.5, 0.1, 1), c = AU.c, t0 = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(95 + Math.random() * 30, t0); o.frequency.exponentialRampToValueAtTime(42, t0 + 0.28);
    g.gain.setValueAtTime(0.2 * a, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
    o.connect(g); g.connect(AU.master); o.start(t0); o.stop(t0 + 0.34);
    burst(0.28 + 0.2 * a, 340 + Math.random() * 160, 0.6, 0.55 * a, 'lowpass');
    burst(0.22 + 0.25 * a, 900 + Math.random() * 700, 0.5, 0.48 * a);
    burst(0.35 + 0.35 * a, 4200 + Math.random() * 1800, 0.5, 0.18 * a, 'highpass', 0.03);
    const drops = Math.round(6 + a * 22);
    for (let k = 0; k < drops; k++) burst(0.018 + Math.random() * 0.04, 1800 + Math.random() * 4800, 3 + Math.random() * 6, (0.16 + Math.random() * 0.36) * a, 'bandpass', 0.12 + Math.pow(Math.random(), 0.7) * (0.45 + 0.6 * a));
    return;
  }
  // Boom the Porcupine: a footstep (a quick light thud, and a scuff on pavement), and his quills rattling (on the start
  // and whenever he curls up or uncurls): a quick run of dry clicks
  if (type === 'paw') {
    const c = AU.c, t0 = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(260 + Math.random() * 60, t0); o.frequency.exponentialRampToValueAtTime(110, t0 + 0.05);
    g.gain.setValueAtTime(0.14, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07); o.connect(g); g.connect(AU.master); o.start(t0); o.stop(t0 + 0.08);
    if (amount) burst(0.03, 3000 + Math.random() * 1500, 1.2, 0.12, 'bandpass');
    return;
  }
  if (type === 'quill') {
    for (let k = 0; k < 10; k++) burst(0.012 + Math.random() * 0.01, 2600 + Math.random() * 3600, 3 + Math.random() * 3, 0.22 + Math.random() * 0.2, 'bandpass', k * 0.022 + Math.random() * 0.012);
    return;
  }
  if (type === 'hoof' || type === 'neigh') {
    const c = AU.c, t0 = c.currentTime, out = c.createGain(); out.connect(SFX_OUT || AU.master);
    if (type === 'hoof') {
      // a knock: a short low thud, and on pavement a bright clack on top
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(170 + Math.random() * 40, t0); o.frequency.exponentialRampToValueAtTime(70, t0 + 0.08);
      g.gain.setValueAtTime(0.25, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.1); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.12);
      if (amount) { const n = c.createBufferSource(), bp = c.createBiquadFilter(), ng = c.createGain(), len = Math.floor(c.sampleRate * 0.04), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.18));
        n.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 2200 + Math.random() * 600; bp.Q.value = 4; ng.gain.value = 0.5; n.connect(bp); bp.connect(ng); ng.connect(out); n.start(t0); }
      out.gain.value = 0.5;
    } else {
      // a whinny: a buzzy voice through two formants, rising, wavering fast, then falling away
      const o = c.createOscillator(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain();
      o.type = 'sawtooth'; f1.type = 'bandpass'; f1.frequency.value = 900; f1.Q.value = 5; f2.type = 'bandpass'; f2.frequency.value = 2300; f2.Q.value = 6;
      o.frequency.setValueAtTime(420, t0); o.frequency.linearRampToValueAtTime(980, t0 + 0.25); o.frequency.linearRampToValueAtTime(760, t0 + 0.9); o.frequency.linearRampToValueAtTime(380, t0 + 1.3);
      lfo.frequency.value = 17; lg.gain.value = 45; lfo.connect(lg); lg.connect(o.frequency);
      o.connect(f1); o.connect(f2); f1.connect(out); f2.connect(out);
      out.gain.setValueAtTime(0.0001, t0); out.gain.exponentialRampToValueAtTime(0.18, t0 + 0.08); out.gain.setValueAtTime(0.18, t0 + 0.9); out.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.35);
      o.start(t0); lfo.start(t0); o.stop(t0 + 1.4); lfo.stop(t0 + 1.4);
    }
    return;
  }
  // Blow-off valve: a sharp burst of air that fades, louder the more boost it dumps
  if (type === 'bov') {
    // All air, shaped by how much pressure is let go (amount: the boost built, 0 to 1, times the turbo's psi). A little
    // pressure is a soft, dull "pffft": lower-pitched air, one puff that dies away. A lot is a sharp, bright "ch" crack
    // and then a quick "tutututu" flutter, faster and higher the more there was, slowing as it empties, with a whistle
    // sliding down as the turbo spins down. In between, a blend of the two.
    const psi = (amount || 0.5) * (CFG.boostPsi || 10), p = clamp((psi - 2) / 20, 0, 1);
    const vary = () => 0.9 + Math.random() * 0.2;   // no two lifts sound quite the same
    const g = (0.3 + 0.6 * clamp(psi / 16, 0, 1)) * (1 - 0.3 * p), c = AU.c, t0 = c.currentTime, dur = 1.2;   // (the bright end is trimmed so it never clips)
    const n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 350 + 2300 * p; hp.Q.value = 0.5;
    const pk = c.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 1100 + 3600 * p; pk.Q.value = 0.9; pk.gain.value = 4 + 4 * p;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1700 + 8300 * p;
    const env = c.createGain(); env.gain.setValueAtTime(0.0001, t0);
    // Two paths from the same air: a resonant band that whistles (sharper and higher with more pressure, sliding down
    // as the turbo spins down) and a broad hiss underneath
    const wh0 = 800 + 4600 * p, wh = c.createBiquadFilter(); wh.type = 'bandpass'; wh.Q.value = 5 + 11 * p;
    wh.frequency.setValueAtTime(wh0, t0); wh.frequency.exponentialRampToValueAtTime(wh0 * 0.6, t0 + 0.9);
    const whG = c.createGain(); whG.gain.value = 1.4 + 2 * p;
    const hissG = c.createGain(); hissG.gain.value = 0.55 - 0.15 * p;
    src.connect(wh); wh.connect(whG); whG.connect(env);
    src.connect(hp); hp.connect(pk); pk.connect(lp); lp.connect(hissG); hissG.connect(env);
    env.connect(AU.master);
    // The "ch": a very short, very bright crack at the start, only with real pressure behind it
    if (p > 0.3) {
      const ch = c.createBufferSource(); ch.buffer = buf;
      const chHP = c.createBiquadFilter(); chHP.type = 'highpass'; chHP.frequency.value = 4500;
      const chG = c.createGain(); chG.gain.setValueAtTime(0.0001, t0); chG.gain.linearRampToValueAtTime(g * 1.1 * (p - 0.3) / 0.7, t0 + 0.004); chG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.04);
      ch.connect(chHP); chHP.connect(chG); chG.connect(AU.master); ch.start(t0, 0.3); ch.stop(t0 + 0.05);
    }
    // A soft "whump" of air under the release, most noticeable at low pressure
    { const wb = c.createBufferSource(); wb.buffer = buf; const wl = c.createBiquadFilter(); wl.type = 'lowpass'; wl.frequency.value = 260;
      const wg = c.createGain(); wg.gain.setValueAtTime(0.0001, t0); wg.gain.linearRampToValueAtTime(g * (1.6 - 0.8 * p), t0 + 0.01); wg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
      wb.connect(wl); wl.connect(wg); wg.connect(AU.master); wb.start(t0, 0.6); wb.stop(t0 + 0.15); }
    // The turbo spinning down: a pitched whistle gliding down from where the boost had it, a little wavering
    { const f0 = (2600 + 5200 * p) * vary(), o = c.createOscillator(), o2 = c.createOscillator(), og = c.createGain(), o2g = c.createGain(), lfo = c.createOscillator(), lfoG = c.createGain();
      o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f0 * 0.32, t0 + 1.1 + 0.3 * p);
      o2.frequency.setValueAtTime(f0 * 1.5, t0); o2.frequency.exponentialRampToValueAtTime(f0 * 0.48, t0 + 1.1 + 0.3 * p);
      lfo.frequency.value = 7 + 5 * Math.random(); lfoG.gain.value = f0 * 0.012; lfo.connect(lfoG); lfoG.connect(o.frequency);
      const lv = g * (0.06 + 0.12 * p);
      og.gain.setValueAtTime(0.0001, t0); og.gain.linearRampToValueAtTime(lv, t0 + 0.05); og.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2 + 0.3 * p);
      o2g.gain.value = 0.25; o.connect(og); o2.connect(o2g); o2g.connect(og); og.connect(AU.master);
      for (const x of [o, o2, lfo]) { x.start(t0); x.stop(t0 + 1.6); } }
    // The opening burst: snappier with more pressure
    const open = 0.11 - 0.08 * p;
    env.gain.linearRampToValueAtTime(g * 0.9, t0 + 0.006 + 0.01 * (1 - p));
    let at;
    const flutters = Math.round(p < 0.2 ? 0 : (3 + 15 * p) * vary());
    // Each flutter pulse is a pitched chirp as well as a puff of air: a resonant band that drops in pitch, so it
    // chatters "chu-tu-tu-tu" instead of being chopped hiss
    const chirp = c.createBiquadFilter(); chirp.type = 'bandpass'; chirp.Q.value = 9 + 10 * p;
    const chG = c.createGain(); chG.gain.setValueAtTime(0.0001, t0);
    src.connect(chirp); chirp.connect(chG); chG.connect(AU.master);
    if (!flutters) {
      // A soft "pffft": one puff of air that dies away, a little longer the more there was
      at = 0.22 + 0.25 * p / 0.2;
      env.gain.exponentialRampToValueAtTime(g * 0.25, t0 + at * 0.55);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + at);
    } else {
      env.gain.linearRampToValueAtTime(g * 0.35, t0 + open);
      // The flutter: about 34 a second at full pressure (22 at the low end), slowing as it empties
      at = open;
      const p0 = (0.045 - 0.016 * p) * vary(), fc = (1500 + 2600 * p) * vary();
      for (let k = 0; k < flutters; k++) {
        const fade = Math.pow(1 - k / flutters, 1.1), period = p0 + k * (0.0035 - 0.0015 * p), ts = t0 + at;
        env.gain.linearRampToValueAtTime(g * 0.8 * fade, ts + period * 0.18);                    // tu
        env.gain.linearRampToValueAtTime(Math.max(0.0001, g * 0.1 * fade), ts + period * 0.75);   // back down to a thin hiss
        const fk = fc * (1 - 0.025 * k) * (0.94 + Math.random() * 0.12);                            // the chirp, a little lower each time
        chirp.frequency.setValueAtTime(fk, ts); chirp.frequency.exponentialRampToValueAtTime(fk * 0.72, ts + period * 0.6);
        chG.gain.setValueAtTime(0.0001, ts); chG.gain.linearRampToValueAtTime(g * (1.3 + 1.1 * p) * fade, ts + 0.004);
        chG.gain.exponentialRampToValueAtTime(0.0001, ts + period * 0.7);
        at += period;
      }
      env.gain.linearRampToValueAtTime(0.0001, t0 + at + 0.05);
    }
    src.start(t0); src.stop(t0 + Math.min(dur, at + 0.1));
    return;
  }
  if (type === 'popup') {   // the headlamp motors: a small electric whir rising and settling, then the clunk of the stops
    const c = AU.c, t0 = c.currentTime, o = c.createOscillator(), o2 = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(95, t0); o.frequency.linearRampToValueAtTime(165, t0 + 0.2); o.frequency.linearRampToValueAtTime(140, t0 + 0.5);
    o2.type = 'square'; o2.frequency.setValueAtTime(380, t0); o2.frequency.linearRampToValueAtTime(620, t0 + 0.2); o2.frequency.linearRampToValueAtTime(540, t0 + 0.5);
    fl.type = 'bandpass'; fl.frequency.value = 1100; fl.Q.value = 1.1;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.045, t0 + 0.05); g.gain.setValueAtTime(0.045, t0 + 0.44); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.56);
    o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(AU.master); o.start(t0); o2.start(t0); o.stop(t0 + 0.6); o2.stop(t0 + 0.6);
    burst(0.05, 1500, 1.2, 0.3, 'bandpass', 0.54); burst(0.09, 150, 0.7, 0.45, 'lowpass', 0.54);
    return;
  }
  if (type === 'switch') { burst(0.012, 3400, 2.5, 0.5); burst(0.03, 1100, 1.6, 0.3, 'bandpass', 0.008); return; }   // the light switch: a small plastic click
  if (type === 'hop') { burst(0.28, 900, 0.8, 1.0); burst(0.06, 4000, 1.5, 0.7); burst(0.18, 90, 0.7, 1.2, 'lowpass'); return; }   // a pneumatic blast: whoosh, crack and a thump
  if (type === 'clunk') { burst(0.07, 1800, 1.2, 0.6); burst(0.14, 120, 0.7, 0.9, 'lowpass'); }
  // The first crunch: a metal clank that rings, with a thud through the transmission
  else if (type === 'grind') { AU.grind.kick = 0.22; burst(0.12, 160, 1, 0.8, 'lowpass'); }
  else if (type === 'stall') { burst(0.7, 320, 0.7, 1.0, 'lowpass'); burst(0.2, 1200, 1, 0.4); }
  else if (type === 'knock') { burst(0.1, 900, 2, 0.6); }
  else if (type === 'starter') { burst(0.03, 2500, 1.5, 0.7); burst(0.12, 260, 0.8, 0.9, 'lowpass'); } // solenoid thunk
  else if (type === 'beep') {
    // The overheat warning: a short, flat electronic beep
    const c = AU.c, t0 = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'square'; o.frequency.value = 2100;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.01);
    g.gain.setValueAtTime(0.06, t0 + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.15);
    o.connect(g); g.connect(AU.master); o.start(t0); o.stop(t0 + 0.2);
  }
  else if (type === 'ding') {
    // A doorbell: two soft chimes, a delivery made
    const c = AU.c, t0 = c.currentTime;
    for (const [f, d] of [[1320, 0], [1047, 0.18]]) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(0.25, t0 + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.7);
      o.connect(g); g.connect(AU.master); o.start(t0 + d); o.stop(t0 + d + 0.75);
    }
  }
  else if (type === 'boom') { burst(1.4, 110, 0.7, 1.3, 'lowpass'); burst(0.8, 1400, 0.8, 0.9); burst(0.3, 3000, 1, 0.6); }
}

