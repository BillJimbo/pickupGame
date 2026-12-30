/* ---------- Road noise: the tires on the road, heard from inside the car ---------- */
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
const ROADN = {c: null};
const ROADN_V = 20;   // the loops are recorded at 20 m/s, 24000 samples a second
// What the body lets in, dB at these frequencies: with carpet, felt and seats, and bare
const ROADN_HZ = [25, 40, 63, 100, 160, 250, 400, 630, 1000, 1600, 2500, 4000, 8000];
const ROADN_IN = [[-0.5, -6.5, -7, -5.5, -4.5, -5, -7, -12.5, -16, -28.5, -39, -46, -54.5], [2.5, -6, -6, -4, 3, -1, -1, -1.5, -5.5, -12, -22, -29, -37.5]];
const ROADN_G = [1, 0.96, 1.1, 1.24], ROADN_TOP = [0, 0, 1.5, 3];   // by weight reduction stage: how loud, and more top (dB) through thin glass
// One loop of road, two channels (the left wheels and the right). Every kind has its own length, so they never repeat together.
//   road: the shape of the surface, which shakes the body    grit: the stones in the asphalt against the tread
//   hum: the big blocks of dirt tires on pavement            dirt: lumps, and loose stones thrown at the floor
function roadLoop(c, kind) {
  const sr = 24000, meters = {road: 130, grit: 100, hum: 100, dirt: 118}[kind], n = Math.round(meters / ROADN_V * sr), m = n / meters;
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
// The car around you, as the sound of one knock on it. The curve is what gets in at each pitch (ROADN_IN) with the resonances
// standing on it, the same every time (its own dice); the knock is the shortest sound with exactly that curve, so every
// peak rings as long as it should. Bare metal has sharper, taller peaks than metal with felt on it.
function roadBody(c, bare) {
  const sr = c.sampleRate, N = 16384, n = sr * 0.25 | 0, b = c.createBuffer(2, n, sr), T = ROADN_IN[bare];
  let seed = 77; const dice = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const P = [[45, 5, 4], [80, 7, 3], [111, 10, 6], [224, 18, 7], [250, 20, 7], [412, 14, 5]].concat(bare ? [[96, 11, 4], [321, 20, 6], [507, 20, 5], [1013, 22, 5]] : []);
  for (let f = 30; f < 6000; f *= 1.06 + 0.05 * dice()) P.push([f, (f < 130 ? 7 : 16) * (bare ? 1.3 : 1), (f < 500 ? 5 : 2.5) * dice() * (bare ? 1.3 : 1)]);
  const fft = (re, im) => {
    for (let i = 1, j = 0; i < N; i++) { let k = N >> 1; for (; j & k; k >>= 1) j ^= k; j ^= k; if (i < j) { let x = re[i]; re[i] = re[j]; re[j] = x; x = im[i]; im[i] = im[j]; im[j] = x; } }
    for (let l = 2; l <= N; l <<= 1) for (let h = l >> 1, k = 0; k < h; k++) { const cs = Math.cos(-6.283185307 * k / l), sn = Math.sin(-6.283185307 * k / l); for (let i = k; i < N; i += l) { const j = i + h, x = re[j] * cs - im[j] * sn, y = re[j] * sn + im[j] * cs; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } }
  };
  for (let ch = 0; ch < 2; ch++) {
    const re = new Float64Array(N), im = new Float64Array(N), own = P.map(([, , d], i) => i < 6 ? d : d * (0.7 + 0.6 * dice()));   // (each ear's own small differences)
    for (let i = 0, j = 0; i <= N / 2; i++) {
      const f = Math.max(8, i * sr / N); while (j < ROADN_HZ.length - 2 && f > ROADN_HZ[j + 1]) j++;
      let d = T[j] + (T[j + 1] - T[j]) * clamp(Math.log(f / ROADN_HZ[j]) / Math.log(ROADN_HZ[j + 1] / ROADN_HZ[j]), 0, 2) - Math.max(0, 24 * Math.log2(28 / f));
      for (let k = 0; k < P.length; k++) { const u = P[k][1] * (f / P[k][0] - P[k][0] / f); if (u < 9 && u > -9) d += own[k] / (1 + u * u); }
      re[i] = re[(N - i) % N] = d * 0.115129;   // (dB to natural log)
    }
    // log of the curve to its cepstrum, folded forward in time, and back: the shortest sound with that curve
    fft(re, im); for (let i = 0; i < N; i++) { const k = (i === 0 || i === N / 2 ? 1 : i < N / 2 ? 2 : 0) / N; re[i] *= k; im[i] = 0; }
    fft(re, im); for (let i = 0; i < N; i++) { const e = Math.exp(re[i]), a = im[i]; re[i] = e * Math.cos(a); im[i] = -e * Math.sin(a); }
    fft(re, im); const o = b.getChannelData(ch); for (let i = 0; i < n; i++) o[i] = re[i] / N * Math.min(1, (n - i) / (n * 0.2));
  }
  return b;
}
function roadChain(c, dest) {
  const N = {c, dest, src: {}, body: [], bare: -1, x: 0, next: 20, patch: 0, wired: false, t: c.currentTime};
  N.sum = c.createGain(); N.car = c.createConvolver(); N.car.normalize = false; N.top = c.createBiquadFilter(); N.out = c.createGain();
  N.top.type = 'highshelf'; N.top.frequency.value = 1100; N.out.gain.value = 0;
  N.sum.connect(N.car); N.car.connect(N.top); N.top.connect(N.out);
  // the push of a wheel dropping into a crack and climbing out, by distance like the loops; the body does the rest
  const n = 24000 * 0.4 / ROADN_V | 0, d = (N.crack = c.createBuffer(1, n, 24000)).getChannelData(0);
  for (let i = 0; i < n; i++) { const u = i / n; d[i] = Math.sin(6.283 * u) * Math.sin(3.1416 * u) * (u < 0.5 ? 1 : 1.3) + 0.12 * (Math.random() * 2 - 1) * Math.sin(3.1416 * u); }
  roadPart(N, 'road'); roadPart(N, 'grit');
  return N;
}
function roadPart(N, kind) {
  // played twice at once, one a hair faster, so what you hear never comes round again (100 m is only 2 seconds at 120 mph)
  const g = N.c.createGain(), b = roadLoop(N.c, kind); g.gain.value = 0; g.connect(N.sum);
  const s = [0, 1].map(() => { const x = N.c.createBufferSource(); x.buffer = b; x.loop = true; x.connect(g); x.start(0, Math.random() * b.duration); return x; });
  N.src[kind] = {s, g};
}
// One step: N the chain, q what the car is doing
function roadStep(N, t, q) {
  const v = q.v, b = q.bare ? 1 : 0, dt = clamp(t - N.t, 0, 0.1); N.t = t;
  let on = q.on;
  if (b !== N.bare) {   // another body: swap it while nothing is heard
    if (N.wired && N.out.gain.value > 0.002) on = false;
    else { N.car.buffer = N.body[b] = N.body[b] || roadBody(N.c, b); N.bare = b; }
  }
  if (on && !N.wired) { N.out.connect(N.dest); N.wired = true; }   // (unplugged while it is silent, so it costs nothing in the other views)
  else if (!on && N.wired && N.out.gain.value < 1e-5) { N.out.disconnect(); N.wired = false; }
  N.out.gain.setTargetAtTime(on ? ROADN_G[q.bare] : 0, t, on ? 0.08 : 0.04);
  if (!N.wired) return;
  if (q.dirt && !N.src.dirt) roadPart(N, 'dirt');
  if (q.tread && !q.dirt && !N.src.hum) roadPart(N, 'hum');
  N.patch += (Math.random() - 0.5) * Math.sqrt(v * dt) * 0.12 - N.patch * v * dt / 60;   // the road is a little smoother here, rougher there
  const r = v < 31 ? v / 31 : Math.min(q.bare ? 1.15 : 1.3, 1 + (v - 31) / 90), rough = Math.exp(clamp(N.patch, -0.5, 0.5));
  const G = {road: 0.35 * Math.pow(r, 1.2) * rough * (q.dirt ? 0.25 : 1), grit: q.dirt ? 0 : Math.pow(r, 2.3) * (1 + (rough - 1) * 0.4), hum: q.dirt || !q.tread ? 0 : [0, 0.12, 0.35, 0.25][q.tread] * Math.pow(r, 1.6), dirt: q.dirt ? 0.42 * Math.pow(r, 1.4) * rough : 0};
  for (const k in N.src) { N.src[k].s.forEach((x, i) => x.playbackRate.setTargetAtTime(clamp(v / ROADN_V, 0.02, 4) * (1 + 0.043 * i), t, 0.06)); N.src[k].g.gain.setTargetAtTime(G[k], t, 0.1); }
  N.top.gain.setTargetAtTime(ROADN_TOP[q.bare] + (q.dirt ? 6 : q.wet ? 5 : 0), t, 0.1);
  if (!on || v < 2 || (N.next -= v * dt) > 0) return;
  // a crack, a joint or a patch: the front wheels, then the rear ones a wheelbase later
  N.next = q.dirt ? 4 + Math.random() * 16 : 15 + Math.random() * Math.random() * 190;
  const a = (0.2 + 0.8 * Math.random() ** 2) * Math.pow(r, 0.9) * 0.27;
  for (const [late, k] of [[0, 1], [q.wb / v, 0.8]]) {
    const s = N.c.createBufferSource(), g = N.c.createGain(); s.buffer = N.crack; s.playbackRate.value = v / ROADN_V * (0.85 + Math.random() * 0.3); g.gain.value = a * k;
    s.connect(g); g.connect(N.sum); s.start(t + late); s.onended = () => g.disconnect();
  }
}
function roadNoise(t) {
  const v = Math.abs(S.v), on = VIEW === 'cockpit' && !SHOWCASE && !PAUSED && !S.finished && !WK.on && $('title').hidden && !(typeof GW !== 'undefined' && GW.on)
    && !CFG.horse && !CFG.trikeTips && !isBike(CFG.body) && v > 0.5 && S.hz < 0.05;
  if (!ROADN.N || ROADN.c !== AU.c) { if (!on) return; ROADN.c = AU.c; ROADN.N = roadChain(AU.c, AU.master); }   // (made the first time it is needed)
  const dirt = onDirt() && !isPlot(), bare = clamp(CFG.bare || 0, 0, 3);
  roadStep(ROADN.N, t, {on, v, dirt, bare, tread: clamp(CFG.dirtTire || 0, 0, 3), wb: CFG.wb || 2.6, wet: S.rain && !snowing()});
  if (on && dirt && bare && v > 5 && Math.random() < 0.05 * bare * clamp(v / 20, 0, 1))   // stones off the bare floor
    burst(0.008 + Math.random() * 0.012, 1800 + Math.random() * 2600, 7, 0.05 + 0.07 * Math.random());
}
