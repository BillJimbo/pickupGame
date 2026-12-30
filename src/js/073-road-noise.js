/* ---------- Road noise: the tires on the road, heard from inside the car ---------- */
// 2026-12-29, the user: a stripped interior should "increase interior road noise if it does not already". There was none.
// The first try was bands of plain noise that only got louder with speed, and it "just sounds like static". So this one is
// made the way the real thing is, by distance and not by time: two rolling recordings of a stretch of road (roadLoops),
// played faster the faster you go, so every part of the sound rises and falls in pitch with the car:
//   tread: every block of all four tires hitting the road, their lengths shuffled as on a real tire, each tire worn a bit
//          unevenly and a hair different in size, so the hum turns with the wheels and the four drift in and out of step
//   grit:  the stones in the asphalt, in patches of smoother and rougher road (dirt has its own: lumps and loose gravel)
// They go through the car (ROADN.chain), which does not change with speed: the body booms at 45 and 90 Hz, the air inside
// the tires rings near 215 Hz, and carpet and felt soak up what is above. A stripped car (CFG.bare, the weight reduction
// stage) loses the felt: more gets in, higher up, and the bare floor drums. Cracks in the road thump, front wheels then rear.
const ROADN = {c: null, d: 0, t: 0, next: 20};
const ROADN_V = 20, ROADN_LEN = 100;   // the loops: m/s at normal speed, meters of road
// By stage: how loud, where the felt cuts off (Hz), how much the bare floor drums (dB)
const ROADN_BARE = [{g: 1, cut: 380, drum: 0}, {g: 1.9, cut: 900, drum: 7}, {g: 2.1, cut: 1200, drum: 8}, {g: 2.4, cut: 1600, drum: 9}];
const ROADN_TREAD = [1, 1.6, 2.6, 2];   // dirt tires by stage: big blocks sing on pavement
let ROADN_BUF = null;
function roadLoops(c) {   // [tread, grit, dirt], each a stereo loop: the left wheels in the left ear, the right in the right
  const sr = 24000, n = Math.round(ROADN_LEN / ROADN_V * sr), m = n / ROADN_LEN;   // samples to a meter
  const rnd = (a, b) => a + Math.random() * (b - a), out = [];
  const make = fill => { const b = c.createBuffer(2, n, sr); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); fill(d, ch); let mean = 0, s = 0; for (const x of d) mean += x; mean /= n; for (let i = 0; i < n; i++) { d[i] -= mean; s += d[i] * d[i]; } s = 0.25 / Math.sqrt(s / n); for (let i = 0; i < n; i++) d[i] *= s; } out.push(b); };
  // a bump of half-width w samples at p, wrapping round the loop's end
  const hit = (d, p, w, a) => { for (let i = Math.ceil(p - w); i <= p + w; i++) { const u = (i - p) / w; d[((i % n) + n) % n] += a * (1 - u * u) * (1 - u * u); } };
  // a slow wander along the road, whole over the loop: how rough this patch is
  const patch = k => { const H = Array.from({length: k}, (_, j) => [j + 1, rnd(0, 6.283), 1 / Math.sqrt(j + 1)]); return i => { let s = 0; for (const [f, p, a] of H) s += a * Math.sin(6.283 * f * i / n + p); return s; }; };
  make((d, ch) => {
    for (const turns of ch ? [50, 52] : [51, 49]) {   // (front and rear: turns in the loop, so about 2 m round)
      const round = n / turns, L = Array.from({length: 62}, () => [0.8, 1, 1, 1.25][Math.random() * 4 | 0]), sum = L.reduce((a, b) => a + b, 0), w1 = rnd(0, 6.283), w2 = rnd(0, 6.283);
      let at = 0; const B = L.map((l, i) => { const p = at / sum; at += l; return [p, l, rnd(0.8, 1.2) * (1 + 0.35 * Math.sin(6.283 * p + w1) + 0.2 * Math.sin(12.566 * p + w2))]; });
      for (let r = 0; r < turns; r++) for (const [p, l, a] of B) hit(d, (r + p) * round + rnd(-0.0015, 0.0015) * m, 0.011 * m * l, a * rnd(0.85, 1.15));
    }
  });
  const texture = (d, stones, wLo, wHi, lumps, lw) => {
    const P = patch(9);
    for (let k = 0; k < stones; k++) { const p = Math.random() * n, q = clamp(1 + 0.45 * P(p), 0.25, 2); hit(d, p, rnd(wLo, wHi) * m, (Math.random() < 0.5 ? -1 : 1) * q * Math.pow(Math.random(), 1.5)); }
    for (let k = 0; k < lumps; k++) hit(d, Math.random() * n, rnd(lw * 0.5, lw * 1.6) * m, rnd(-1, 1) * 1.2);
  };
  make(d => texture(d, 9000, 0.008, 0.035, 1500, 0.1));
  make(d => { texture(d, 5000, 0.012, 0.06, 900, 0.25); for (let k = 0; k < 500; k++) hit(d, Math.random() * n, 0.005 * m, rnd(-1, 1) * 2.2); });
  return out;
}
function roadChain(c, dest) {
  ROADN_BUF = ROADN_BUF || roadLoops(c);
  const N = {}, eq = (type, f, q, g = 0) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = g; return b; };
  const sum = c.createGain(); N.out = c.createGain(); N.out.gain.value = 0;
  N.src = ROADN_BUF.map(b => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(sum); s.start(0, Math.random() * b.duration); return {s, g}; });
  N.drum = eq('peaking', 330, 1.6); N.drum2 = eq('peaking', 560, 2.2); N.cut = eq('lowpass', 380, 0.5); N.cut2 = eq('lowpass', 1200, 0.5);
  const line = [sum, eq('highpass', 28, 0.7), eq('peaking', 45, 1.6, 7), eq('peaking', 92, 2.2, 6), eq('peaking', 215, 7, 9), N.drum, N.drum2, N.cut, N.cut2, N.out];
  for (let i = 1; i < line.length; i++) line[i - 1].connect(line[i]);
  N.sum = sum; N.out.connect(dest);
  // one thump: the wheel drops into the crack and climbs out, which the suspension and the body answer
  const sr = 24000, tb = c.createBuffer(1, sr * 0.22 | 0, sr), d = tb.getChannelData(0);
  for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = Math.min(1, t / 0.004) * (Math.exp(-t / 0.045) * Math.sin(6.283 * 52 * t) + 0.6 * Math.exp(-t / 0.022) * Math.sin(6.283 * 118 * t + 0.6) + 0.45 * Math.exp(-t / 0.012) * Math.sin(6.283 * 240 * t)); }
  N.thump = tb;
  return N;
}
// One step: R the chain (and how far it has rolled), q what the car is doing
function roadStep(c, R, t, q) {
  const B = ROADN_BARE[q.bare], v = q.v, tau = 0.06;
  const rate = clamp(v / ROADN_V, 0.02, 4), lvl = Math.pow(clamp(v / 30, 0, 1.8), 1.1) * B.g;   // (the pitch and the cut let more in as it speeds up: about 9 dB a doubling in all)
  R.out.gain.setTargetAtTime(q.on ? lvl : 0, t, q.on ? 0.08 : 0.04);
  for (const x of R.src) x.s.playbackRate.setTargetAtTime(rate, t, tau);
  const G = [q.dirt ? 0 : 0.3 * ROADN_TREAD[q.tread], q.dirt ? 0 : 0.8, q.dirt ? 1.5 : 0];
  R.src.forEach((x, i) => x.g.gain.setTargetAtTime(G[i], t, 0.12));
  R.cut.frequency.setTargetAtTime(B.cut, t, 0.1); R.cut2.frequency.setTargetAtTime(B.cut * 3, t, 0.1);
  R.drum.gain.setTargetAtTime(B.drum, t, 0.1); R.drum2.gain.setTargetAtTime(B.drum * 0.7, t, 0.1);
  const dt = clamp(t - R.t, 0, 0.1); R.t = t;
  if (!q.on || v < 2 || (R.next -= v * dt) > 0) return;
  // a crack, a patch or a manhole: the front wheels, then the rear ones a wheelbase later
  R.next = q.dirt ? 3 + Math.random() * 14 : 12 + Math.random() * Math.random() * 150;
  const a = (0.25 + 0.75 * Math.random() ** 2) * (q.dirt ? 0.9 : 1), p = 0.9 + Math.random() * 0.25;
  for (const [late, k] of [[0, 1], [q.wb / v, 0.75]]) {
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = R.thump; s.playbackRate.value = p * (late ? 0.94 : 1); g.gain.value = 1.6 * a * k;
    s.connect(g); g.connect(R.sum); s.start(t + late); s.onended = () => g.disconnect();
  }
}
function roadNoise(t) {
  const on = VIEW === 'cockpit' && !SHOWCASE && !PAUSED && !S.finished && !WK.on && $('title').hidden && !(typeof GW !== 'undefined' && GW.on)
    && !CFG.horse && !CFG.trikeTips && !isBike(CFG.body) && Math.abs(S.v) > 0.5 && S.hz < 0.05;
  if (ROADN.c !== AU.c) { if (!on) return; Object.assign(ROADN, {c: AU.c, t}, roadChain(AU.c, AU.master)); }   // (made the first time it is needed)
  const dirt = onDirt() && !isPlot(), bare = clamp(CFG.bare || 0, 0, 3), v = Math.abs(S.v);
  roadStep(AU.c, ROADN, t, {on, v, dirt, bare, tread: clamp(CFG.dirtTire || 0, 0, 3), wb: CFG.wb || 2.6});
  if (on && dirt && bare && v > 5 && Math.random() < 0.05 * bare * clamp(v / 20, 0, 1))   // stones off the bare floor
    burst(0.008 + Math.random() * 0.012, 1800 + Math.random() * 2600, 7, 0.05 + 0.07 * Math.random());
}
