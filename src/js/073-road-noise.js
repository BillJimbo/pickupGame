/* ---------- Road noise: the tires on the road, from inside the car and from outside ---------- */
// 2026-12-29, the user: a stripped interior should "increase interior road noise if it does not already". There was none.
// The first try, bands of plain noise that got louder with speed, "just sounds like static". This one is built like
// recordings made inside real cars (a Toyota Yaris Hybrid at 50 and 90 km/h, four other cars, a bare cargo van, a gravel road):
//   - the sound is a stack of fixed resonances, the same at every speed: the body near 45, 80 and 110 Hz, the air inside the
//     tires at 224 and 250, panels and glass above. That is what makes it a roar and not static. roadBody makes that ring.
//   - almost nothing gets in above 1 kHz (static is mostly that). In a bare van, 500 to 2500 Hz is about 10 dB stronger.
//   - lows gain about 6 dB with each doubling of speed, the roar about twice that, so a car gets brighter as it speeds up
//   - around town the roar beats once for each turn of the wheels; on the highway that blurs away. No tread whine.
//   - now and then a crack or a joint thumps, front wheels and then rear
// The road itself is loops made by distance and not by time (roadLoop), played as fast as the car rolls.
//
// From outside (2026-12-30, the user: "tire noise should be heard from outside the vehicles too, like in passing cars") it is
// another sound, shaped like recordings of single cars going by at the roadside, dry and wet: a hump from 640 to 1,600 Hz
// that falls away on both sides, no body boom. Wet roads hiss (8 to 13 dB more from 4 kHz up). The sound off the ground
// arrives a moment after the straight one and cancels some of it, at pitches that sweep down as the car nears and back up as
// it leaves: the swoosh of a pass (roadGround). Your own car plays it in the other views (roadBody 2, a bike in all of
// them); the other cars' voices (072) play loops made from the same curve (roadSide).
//
// Studded tires (CFG.studs 2, ice racing studs 3) click on bare pavement. From recordings of Finnish cars at a crawl, in town
// and on the road: every stud makes the same tiny tick, from 1 to 6 kHz and gone in a millisecond or two, most of them faint
// and a few 24 dB louder. At a crawl you can count them, in town they run into a crackle, on the road into a harsh hiss. So
// each stud has its place on the tire (loop 'studs'), and its tick (roadTick) keeps its pitch whatever the speed.
const ROADN = {c: null};
const ROADN_V = 20, ROADN_SV = 3;   // the loops are recorded at 20 m/s, 24000 samples a second (the studs at 3, so a tick at a crawl is still sharp)
// What the body lets in, dB at these frequencies: with carpet, felt and seats, and bare
const ROADN_HZ = [25, 40, 63, 100, 160, 250, 400, 630, 1000, 1600, 2500, 4000, 8000];
// (the third row is outside: solved so the loops come out as ROADN_SIDE)
const ROADN_IN = [[-0.5, -6.5, -7, -5.5, -4.5, -5, -7, -12.5, -16, -28.5, -39, -46, -54.5], [2.5, -6, -6, -4, 3, -1, -1, -1.5, -5.5, -12, -22, -29, -37.5], [-42.5, -39, -23.5, -23.5, -21, -16.5, -19, -15.5, -10.5, -15.5, -25, -32, -46.5]];
// Heard from the roadside, dB in third-octaves: dry, wet, and a dirt road
const ROADN_SIDE = {hz: [63, 125, 250, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 6300, 8000],
  dry: [-21, -19, -14, -15, -14, -11, -8, -6, -7, -8.5, -12, -15, -19, -22, -30, -34], wet: [-24, -21, -17, -16, -15, -13, -9, -6, -7, -8.5, -12, -13, -13, -14, -19, -22],
  dirt: [-14, -10, -9, -9, -9, -9, -9, -9, -10, -12, -14, -16, -18, -21, -26, -29]};
const ROADN_STUD = [0.55, 0.28, 0.07];   // the studs' level through each body (as ROADN_IN: they ring through the floor more than the curve lets in)
const ROADN_G = [1, 0.96, 1.1, 1.24], ROADN_TOP = [0, 0, 1.5, 3];   // by weight reduction stage: how loud, and more top (dB) through thin glass
// One loop of road, two channels (the left wheels and the right). Every kind has its own length, so they never repeat together.
//   road: the shape of the surface, which shakes the body    grit: the stones in the asphalt against the tread
//   hum: the big blocks of dirt tires on pavement            dirt: lumps, and loose stones thrown at the floor
//   studs, spikes: studded tires and ice racing ones, each stud hitting the road
function roadLoop(c, kind) {
  const sr = 24000, stud = kind === 'studs' || kind === 'spikes', meters = {road: 130, grit: 100, hum: 100, dirt: 118}[kind] || 24, n = Math.round(meters / (stud ? ROADN_SV : ROADN_V) * sr), m = n / meters;
  const rnd = (a, b) => a + Math.random() * (b - a), b = c.createBuffer(2, n, sr);
  // a bump of half-width w samples at p, wrapping round the loop's end
  const hit = (d, p, w, a) => { for (let i = Math.ceil(p - w); i <= p + w; i++) { const u = (i - p) / w; d[((i % n) + n) % n] += a * (1 - u * u) * (1 - u * u); } };
  // low-passes the loop in place, starting from its own end so the join is seamless
  const low = (d, hz) => { const k = 1 - Math.exp(-6.283 * hz / sr); let y = 0; for (let i = n - 4000; i < n; i++) y += k * (d[i] - y); for (let i = 0; i < n; i++) d[i] = y += k * (d[i] - y); return d; };
  const white = () => { const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return d; };
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch), wheels = ch ? [50, 52] : [51, 49];   // front and rear: turns in 100 m
    if (kind === 'road') { const a = low(white(), 45), e = low(low(white(), 130), 130); for (let i = 0; i < n; i++) d[i] = a[i] + e[i]; }
    else if (kind === 'grit') for (const turns of wheels) {
      // no tire is quite round or evenly worn: it presses harder at some spots, every turn (one of the four more than the others)
      const bad = turns === 51 ? 1.4 : 0.5, W = [[1, 0.24], [2, 0.12], [3, 0.09], [4, 0.06]].map(([k, a]) => [k * turns, a * bad, rnd(0, 6.283)]), x = white(), l = low(x.slice(), 120); let w = 1;
      for (let i = 0; i < n; i++) { if (!(i & 31)) { w = 1; for (const [k, a, p] of W) w += a * Math.sin(6.283185307 * k * i / n + p); } d[i] += (x[i] - l[i]) * w; }
    }
    else if (kind === 'hum') for (const turns of wheels) {   // 26 blocks round the tire, their lengths shuffled so it hums and does not whistle
      const L = Array.from({length: 26}, () => rnd(0.82, 1.2)), sum = L.reduce((p, q) => p + q, 0), t = n / turns; let at = 0;
      const B = L.map(l => { const p = at / sum; at += l; return [p, l, rnd(0.75, 1.25)]; });
      for (let r = 0; r < turns; r++) for (const [p, l, a] of B) hit(d, (r + p) * t + rnd(-0.003, 0.003) * m, 0.03 * m * l, a * rnd(0.8, 1.2));
    }
    else if (stud) for (const turns of ch ? [13, 12] : [12, 11]) {   // (turns in 24 m) some studs sit proud, some are worn down
      const k = kind === 'studs' ? 100 : 240, B = Array.from({length: k}, (_, i) => [(i + rnd(-0.4, 0.4)) / k, Math.exp(1.5 * (rnd(-1, 1) + rnd(-1, 1) + rnd(-1, 1)))]);
      for (let q = 0; q < turns; q++) for (const [p, a] of B) if (Math.random() < 0.85) hit(d, (q + p) * n / turns + rnd(-20, 20), 1.6, a * rnd(0, 1.5) ** 2 * (Math.random() < 0.5 ? -1 : 1));   // (the road under each is different every turn)
    }
    else {
      const a = low(white(), 60), e = white(); for (let i = 0; i < n; i++) d[i] = 0.6 * a[i] + 0.05 * e[i];
      for (let k = 0; k < 420; k++) hit(d, Math.random() * n, rnd(0.03, 0.2) * m, rnd(-0.2, 0.2));
      for (let k = 0; k < 2200; k++) hit(d, Math.random() * n, rnd(0.001, 0.003) * m, rnd(-1, 1) * Math.min(5, 0.3 / Math.pow(Math.random(), 0.65)));   // many small stones, a few big
    }
    let mean = 0, s = 0; for (const x of d) mean += x; mean /= n;
    for (let i = 0; i < n; i++) { d[i] -= mean; s += d[i] * d[i]; }
    s = 0.127 / Math.sqrt(s / n); for (let i = 0; i < n; i++) d[i] *= s;
  }
  const L = b.getChannelData(0), R = b.getChannelData(1);   // each ear hears the far wheels too, half as loud
  for (let i = 0; i < n; i++) { const l = L[i]; L[i] += 0.5 * R[i]; R[i] += 0.5 * l; }
  return b;
}
function roadFft(re, im) {
  const N = re.length;
  for (let i = 1, j = 0; i < N; i++) { let k = N >> 1; for (; j & k; k >>= 1) j ^= k; j ^= k; if (i < j) { let x = re[i]; re[i] = re[j]; re[j] = x; x = im[i]; im[i] = im[j]; im[j] = x; } }
  for (let l = 2; l <= N; l <<= 1) for (let h = l >> 1, k = 0; k < h; k++) { const cs = Math.cos(-6.283185307 * k / l), sn = Math.sin(-6.283185307 * k / l); for (let i = k; i < N; i += l) { const j = i + h, x = re[j] * cs - im[j] * sn, y = re[j] * sn + im[j] * cs; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } }
}
// Another car's tires from the roadside, as a 3 second loop: every pitch at its measured strength, each starting anywhere, so
// the end meets the beginning exactly. It beats a little with the wheels (38 turns, about 56 mph), as they are never quite
// round, and on dirt it comes in handfuls of stones.
function roadSide(c, kind) {
  if (ROADN.sideC !== c) { ROADN.sideC = c; ROADN.side = {}; }
  if (ROADN.side[kind]) return ROADN.side[kind];
  const sr = 22050, N = 65536, re = new Float64Array(N), im = new Float64Array(N), H = ROADN_SIDE.hz, T = ROADN_SIDE[kind] || ROADN_SIDE.dry;
  for (let i = 20, j = 0; i < N / 2; i++) {
    const f = i * sr / N; while (j < H.length - 2 && f > H[j + 1]) j++;
    const u = Math.log(f / H[j]) / Math.log(H[j + 1] / H[j]), a = Math.pow(10, (T[j] + (T[j + 1] - T[j]) * u) / 20) / Math.sqrt(f), p = Math.random() * 6.283;
    re[i] = re[N - i] = a * Math.cos(p); im[i] = a * Math.sin(p); im[N - i] = -im[i];
  }
  roadFft(re, im);
  const b = c.createBuffer(1, N, sr), d = b.getChannelData(0), W = [[38, 0.1], [39, 0.08], [76, 0.06], [115, 0.05]].concat(kind === 'dirt' ? [[7, 0.12], [17, 0.15], [29, 0.15], [61, 0.12]] : []).map(([k, a]) => [k, a, Math.random() * 6.283]);
  let s = 0, w = 1;
  for (let i = 0; i < N; i++) { if (!(i & 15)) { w = 1; for (const [k, a, p] of W) w += a * Math.sin(6.283185307 * k * i / N + p); } d[i] = re[i] * w; s += d[i] * d[i]; }
  if (kind === 'studs' || kind === 'spikes') {   // at 25 m/s: each tick laid in with its own strength
    const T = roadTick({sampleRate: sr, createBuffer: c.createBuffer.bind(c)}).getChannelData(0), amp = Math.sqrt(s / N) * (kind === 'studs' ? 1.1 : 1.8);
    for (let k = 0; k < 9000; k++) { const p = Math.random() * N | 0, a = amp * Math.exp(1.05 * (Math.random() * 6 - 3) * 0.6) * (Math.random() < 0.5 ? -1 : 1); for (let i = 0; i < T.length; i++) d[(p + i) % N] += a * T[i]; }
  }
  if (kind === 'dirt') for (let k = 0; k < 500; k++) { const p = Math.random() * N | 0, m = 6 + Math.random() * 30 | 0, a = Math.sqrt(s / N) * (Math.random() * 2 - 1) * Math.min(5, 0.8 / Math.sqrt(Math.random())); for (let i = 0; i < m; i++) d[(p + i) % N] += a * Math.sin(3.1416 * i / m) * (i % 7 < 4 ? 1 : -0.6); }
  s = 0.1 / Math.sqrt(s / N); for (let i = 0; i < N; i++) d[i] *= s;   // (s from before any ticks, so studs come on top of the tire)
  return ROADN.side[kind] = b;
}
// One stud's tick: a short ring, with a faint tail off the underside of the car
function roadTick(c) {
  const sr = c.sampleRate, n = sr * 0.014 | 0, b = c.createBuffer(2, n, sr), M = [[880, 0.5, 1.4], [1240, 1, 1.1], [1750, 0.9, 0.9], [2500, 0.55, 0.7], [3500, 0.36, 0.55], [4700, 0.26, 0.45], [6300, 0.15, 0.35], [8800, 0.08, 0.25]];
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch); let y = 0, e = 0;
    M.forEach(([f, a, ms], i) => { const w = 6.283 * f * (ch ? 1.03 : 1) / sr, k = Math.exp(-1000 / (ms * sr)); let g = a * (i & 1 ? -1 : 1); for (let j = 0; j < n; j++) { d[j] += g * Math.sin(w * j); g *= k; } });
    for (let j = 0; j < n; j++) { y += 0.35 * (Math.random() * 2 - 1 - y); d[j] += 0.5 * y * Math.exp(-j / (0.004 * sr)) * Math.min(1, (n - j) / (n * 0.3)); e += d[j] * d[j]; }
    e = 1 / Math.sqrt(e); for (let j = 0; j < n; j++) d[j] *= e;
  }
  return b;
}
// The straight sound and the one off the ground, a moment later: the nearer the car the later, and alongside it is lost in
// the four tires' own. set(d, t): how far off the car is, in meters
function roadGround(c) {
  const x = c.createGain(), dl = c.createDelay(0.01), g = c.createGain(), o = c.createGain();
  dl.delayTime.value = 0.001; g.gain.value = 0; o.gain.value = 0.9; x.connect(o); x.connect(dl); dl.connect(g); g.connect(o);
  return {x, o, set: (d, t, tau = 0.03) => { dl.delayTime.setTargetAtTime(0.0022 / (1 + d / 25), t, tau); g.gain.setTargetAtTime(0.6 * clamp((d - 3) / 14, 0, 1), t, tau); }};
}
// The car around you, as the sound of one knock on it. The curve is what gets in at each pitch (ROADN_IN) with the resonances
// standing on it, the same every time (its own dice); the knock is the shortest sound with exactly that curve, so every
// peak rings as long as it should. Bare metal has sharper, taller peaks than metal with felt on it. 2: no car around you, outside.
function roadBody(c, bare) {
  const sr = c.sampleRate, N = 16384, n = sr * 0.25 | 0, b = c.createBuffer(2, n, sr), T = ROADN_IN[bare];
  let seed = 77; const dice = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const P = bare === 2 ? [] : [[45, 5, 4], [80, 7, 3], [111, 10, 6], [224, 18, 7], [250, 20, 7], [412, 14, 5]].concat(bare ? [[96, 11, 4], [321, 20, 6], [507, 20, 5], [1013, 22, 5]] : []);
  for (let f = 30; f < 6000; f *= 1.06 + 0.05 * dice()) P.push([f, (f < 130 ? 7 : 16) * (bare ? 1.3 : 1), (f < 500 && bare < 2 ? 5 : 2.5) * dice() * (bare ? 1.3 : 1)]);
  for (let ch = 0; ch < 2; ch++) {
    const re = new Float64Array(N), im = new Float64Array(N), own = P.map(([, , d], i) => i < 6 && bare < 2 ? d : d * (0.7 + 0.6 * dice()));   // (each ear's own small differences)
    for (let i = 0, j = 0; i <= N / 2; i++) {
      const f = Math.max(8, i * sr / N); while (j < ROADN_HZ.length - 2 && f > ROADN_HZ[j + 1]) j++;
      let d = T[j] + (T[j + 1] - T[j]) * clamp(Math.log(f / ROADN_HZ[j]) / Math.log(ROADN_HZ[j + 1] / ROADN_HZ[j]), 0, 2) - Math.max(0, 24 * Math.log2(28 / f));
      for (let k = 0; k < P.length; k++) { const u = P[k][1] * (f / P[k][0] - P[k][0] / f); if (u < 9 && u > -9) d += own[k] / (1 + u * u); }
      re[i] = re[(N - i) % N] = d * 0.115129;   // (dB to natural log)
    }
    // log of the curve to its cepstrum, folded forward in time, and back: the shortest sound with that curve
    roadFft(re, im); for (let i = 0; i < N; i++) { const k = (i === 0 || i === N / 2 ? 1 : i < N / 2 ? 2 : 0) / N; re[i] *= k; im[i] = 0; }
    roadFft(re, im); for (let i = 0; i < N; i++) { const e = Math.exp(re[i]), a = im[i]; re[i] = e * Math.cos(a); im[i] = -e * Math.sin(a); }
    roadFft(re, im); const o = b.getChannelData(ch); for (let i = 0; i < n; i++) o[i] = re[i] / N * Math.min(1, (n - i) / (n * 0.2));
  }
  return b;
}
function roadChain(c, dest) {
  const N = {c, dest, src: {}, body: [], bare: -1, x: 0, next: 20, patch: 0, wired: false, t: c.currentTime};
  N.sum = c.createGain(); N.car = c.createConvolver(); N.car.normalize = false; N.top = c.createBiquadFilter(); N.out = c.createGain();
  N.top.type = 'highshelf'; N.top.frequency.value = 1100; N.out.gain.value = 0;
  N.gnd = roadGround(c); N.sum.connect(N.car); N.car.connect(N.top); N.top.connect(N.gnd.x); N.gnd.o.connect(N.out);
  // the push of a wheel dropping into a crack and climbing out, by distance like the loops; the body does the rest
  const n = 24000 * 0.4 / ROADN_V | 0, d = (N.crack = c.createBuffer(1, n, 24000)).getChannelData(0);
  for (let i = 0; i < n; i++) { const u = i / n; d[i] = Math.sin(6.283 * u) * Math.sin(3.1416 * u) * (u < 0.5 ? 1 : 1.3) + 0.12 * (Math.random() * 2 - 1) * Math.sin(3.1416 * u); }
  roadPart(N, 'road'); roadPart(N, 'grit');
  return N;
}
// The studs' ticks go into the car like the rest of the road, or straight out to you when you hear it from outside
function roadTicks(N, g) {
  if (!N.tick) {
    N.tick = N.c.createConvolver(); N.tick.normalize = false; N.tick.buffer = roadTick(N.c); N.tickIn = N.c.createGain(); N.tickOut = N.c.createGain();
    N.tickIn.gain.value = N.tickOut.gain.value = 0; N.tick.connect(N.tickIn); N.tickIn.connect(N.sum); N.tick.connect(N.tickOut); N.tickOut.connect(N.gnd.x);
  }
  g.connect(N.tick);
}
function roadPart(N, kind) {
  // played twice at once, one a hair faster, so what you hear never comes round again (100 m is only 2 seconds at 120 mph)
  const g = N.c.createGain(), b = roadLoop(N.c, kind); g.gain.value = 0; if (kind !== 'studs' && kind !== 'spikes') g.connect(N.sum);
  if (kind === 'studs' || kind === 'spikes') roadTicks(N, g);
  const s = [0, 1].map(() => { const x = N.c.createBufferSource(); x.buffer = b; x.loop = true; x.connect(g); x.start(0, Math.random() * b.duration); return x; });
  N.src[kind] = {s, g};
}
// One step: N the chain, q what the car is doing (out: heard from outside, at far meters, vol its loudness there, dop its Doppler)
function roadStep(N, t, q) {
  const v = q.v, b = q.out ? 2 : q.bare ? 1 : 0, bare = q.out ? 0 : q.bare, dt = clamp(t - N.t, 0, 0.1); N.t = t;
  let on = q.on;
  if (b !== N.bare) {   // another body: swap it while nothing is heard
    if (N.wired && N.out.gain.value > 0.002) on = false;
    else { N.car.buffer = N.body[b] = N.body[b] || roadBody(N.c, b); N.bare = b; }
  }
  if (on && !N.wired) { N.out.connect(N.dest); N.wired = true; }   // (unplugged while it is silent, so it costs nothing in the other views)
  else if (!on && N.wired && N.out.gain.value < 1e-5) { N.out.disconnect(); N.wired = false; }
  N.out.gain.setTargetAtTime(on ? (q.out ? q.vol : ROADN_G[bare]) : 0, t, on ? 0.08 : 0.04);
  if (!N.wired) return;
  N.gnd.set(q.out ? q.far : 0, t);
  if (q.dirt && !N.src.dirt) roadPart(N, 'dirt');
  if (q.tread && !q.dirt && !N.src.hum) roadPart(N, 'hum');
  const sk = q.studs > 2 ? 'spikes' : 'studs';
  if (q.studs > 1 && q.bite > 0 && !N.src[sk]) roadPart(N, sk);
  if (N.tick) { N.tickIn.gain.setTargetAtTime(q.out ? 0 : 1, t, 0.02); N.tickOut.gain.setTargetAtTime(q.out ? 1 : 0, t, 0.02); }
  N.patch += (Math.random() - 0.5) * Math.sqrt(v * dt) * 0.12 - N.patch * v * dt / 60;   // the road is a little smoother here, rougher there
  const r = v < 31 ? v / 31 : Math.min(bare ? 1.15 : 1.3, 1 + (v - 31) / 90), rough = Math.exp(clamp(N.patch, -0.5, 0.5));
  const G = {road: 0.35 * Math.pow(r, 1.2) * rough * (q.dirt ? 0.25 : 1), grit: q.dirt ? 0 : Math.pow(r, 2.3) * (1 + (rough - 1) * 0.4), hum: q.dirt || !q.tread ? 0 : [0, 0.12, 0.35, 0.25][q.tread] * Math.pow(r, 1.6), dirt: q.dirt ? 0.42 * Math.pow(r, 1.4) * rough : 0, studs: 0, spikes: 0};
  if (q.studs > 1) G[sk] = q.bite * ROADN_STUD[b] * (sk === 'spikes' ? 1.8 : 1) * Math.pow(r, 0.75);
  for (const k in N.src) { N.src[k].s.forEach((x, i) => x.playbackRate.setTargetAtTime(clamp(v / (k === 'studs' || k === 'spikes' ? ROADN_SV : ROADN_V) * (q.out ? q.dop : 1), 0.02, 20) * (1 + 0.043 * i), t, 0.06)); N.src[k].g.gain.setTargetAtTime(G[k], t, 0.1); }
  N.top.gain.setTargetAtTime(q.out ? (q.dirt ? 3 : 8 * (+q.wet || 0)) : ROADN_TOP[bare] + (q.dirt ? 6 : 5 * (+q.wet || 0)), t, 0.1);   // (wet: 0 to 1, so the hiss comes and goes with the water, 091)
  if (!on || v < 2 || (N.next -= v * dt) > 0) return;
  // a crack, a joint or a patch: the front wheels, then the rear ones a wheelbase later
  N.next = q.dirt ? 4 + Math.random() * 16 : 15 + Math.random() * Math.random() * 190;
  const a = (0.2 + 0.8 * Math.random() ** 2) * Math.pow(r, 0.9) * 0.27;
  for (const [late, k] of [[0, 1], [q.wb / v, 0.8]]) {
    const s = N.c.createBufferSource(), g = N.c.createGain(); s.buffer = N.crack; s.playbackRate.value = v / ROADN_V * (0.85 + Math.random() * 0.3); g.gain.value = a * k;
    s.connect(g); g.connect(N.sum); s.start(t + late); s.onended = () => g.disconnect();
  }
}
function roadNoise(t, dop = 1, dopv = 1) {
  const v = Math.abs(S.v), open = isBike(CFG.body) || !!CFG.trikeTips, out = VIEW !== 'cockpit' || open;   // (nothing between a rider and the road)
  const on = !SHOWCASE && !PAUSED && !S.finished && !WK.on && $('title').hidden && !(typeof GW !== 'undefined' && GW.on) && !CFG.horse && v > 0.5 && S.hz < 0.05;
  if (!ROADN.N || ROADN.c !== AU.c) { if (!on) return; ROADN.c = AU.c; ROADN.N = roadChain(AU.c, AU.master); }   // (made the first time it is needed)
  const dirt = onDirt() && !isPlot(), bare = clamp(CFG.bare || 0, 0, 3), cine = VIEW === 'cinema', far = VIEW === 'cockpit' ? 1.5 : VIEW === 'bumper' ? 2.5 : clamp(Math.hypot(S.x - CAMX, S.y - CAMY), 2.5, 300);
  // Outside: a bike has two thin tires; from the trackside it falls away with distance a little faster than the engine
  const vol = 1.7 * (open ? 0.6 : 1) * (CFG.mass > 6000 ? 1.4 : 1) * (wxFlakes() ? 1 - 0.5 * (S.rain || 0) : 1) * (cine ? dopv * 1.2 / (1 + far / 45) : VIEW === 'bumper' ? 1.25 : 1);
  roadStep(ROADN.N, t, {on, v, dirt, bare, out, far, vol, dop, tread: clamp(CFG.dirtTire || 0, 0, 3), wb: CFG.wb || 2.6, wet: wxFlakes() ? 0 : S.rain || 0,
    studs: CFG.studs || 0, bite: dirt ? (S.offK === 'ice' && isOffMap(MAP_KIND === 'world' ? (WORLD.ctx || {}).kind : MAP_KIND) ? 0.35 : 0.06) : wxFlakes() ? 1 - 0.88 * (S.rain || 0) : 1});   // (snow swallows the ticks, ice takes them softly)
  if (on && !out && dirt && bare && v > 5 && Math.random() < 0.05 * bare * clamp(v / 20, 0, 1))   // stones off the bare floor
    burst(0.008 + Math.random() * 0.012, 1800 + Math.random() * 2600, 7, 0.05 + 0.07 * Math.random());
}
