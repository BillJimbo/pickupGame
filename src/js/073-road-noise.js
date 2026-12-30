/* ---------- Road noise: the tires on the road, heard from inside the car ---------- */
// 2026-12-29, the user: a stripped interior should "increase interior road noise if it does not already". There was none,
// so every car has some now, only in the cockpit view: quiet with its carpet, seats and sound deadening in, loud without
// (CFG.bare, the weight reduction stage: 1 a stripped interior, 2 thin glass and panels as well, 3 a bare race shell).
// Three bands of one noise loop: the boom of the body (low), the roar of the tread (around 800 Hz) and the hiss of air and
// grit (high). Carpet and felt stop the high bands far better than the low one, so a stripped car is brighter as well as
// louder, and stones off a dirt road ping against its bare floor.
const ROADN = {c: null, walk: 0};
const RN_BARE = [[1, 1, 1], [1.5, 2.6, 3.6], [1.65, 3.1, 5], [1.9, 3.8, 6.5]];   // boom, roar and hiss by stage
const RN_DIRT = [1, 1.15, 1.5, 1.3];   // dirt tires by stage: the blocks hum on pavement
function roadNoiseInit() {
  const c = AU.c, n = c.sampleRate * 3, nb = c.createBuffer(1, n, c.sampleRate), d = nb.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(); src.buffer = nb; src.loop = true;
  const out = c.createGain(); out.gain.value = 0; out.connect(AU.master);
  const band = (type, f, q) => { const b = c.createBiquadFilter(), g = c.createGain(); b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; src.connect(b); b.connect(g); g.connect(out); return {b, g: g.gain}; };
  Object.assign(ROADN, {c, out, boom: band('lowpass', 130, 0.7), roar: band('bandpass', 700, 0.6), hiss: band('highpass', 2600, 0.5)});
  src.start();
}
function roadNoise(t) {
  const v = Math.abs(S.v), inside = VIEW === 'cockpit' && !SHOWCASE && !PAUSED && !S.finished && !WK.on && $('title').hidden && !(typeof GW !== 'undefined' && GW.on)
    && !CFG.horse && !CFG.trikeTips && !isBike(CFG.body);
  const on = inside && v > 0.5 && S.hz < 0.05;
  if (!on && ROADN.c !== AU.c) return;   // (made the first time it is needed)
  if (ROADN.c !== AU.c) roadNoiseInit();
  const B = RN_BARE[clamp(CFG.bare || 0, 0, 3)], dirt = onDirt() && !isPlot();
  // about 9 dB for each doubling of speed, as real tires do, and never quite steady
  ROADN.walk = clamp(ROADN.walk + (Math.random() - 0.5) * 0.12, -1, 1);
  const lvl = Math.pow(clamp(v / 30, 0, 1.7), 1.5) * (1 + 0.1 * ROADN.walk);
  ROADN.out.gain.setTargetAtTime(on ? lvl : 0, t, on ? 0.08 : 0.04);
  ROADN.boom.g.setTargetAtTime(0.55 * B[0] * (dirt ? 1.7 : 1), t, 0.1);
  ROADN.roar.g.setTargetAtTime(0.085 * B[1] * (dirt ? 0.8 : RN_DIRT[clamp(CFG.dirtTire || 0, 0, 3)]), t, 0.1);
  ROADN.hiss.g.setTargetAtTime(0.011 * B[2] * (S.rain && !snowing() ? 1.8 : 1), t, 0.1);
  ROADN.roar.b.frequency.setTargetAtTime((dirt ? 380 : 620) + 9 * v, t, 0.1);
  if (on && dirt && CFG.bare && v > 5 && Math.random() < 0.05 * CFG.bare * clamp(v / 20, 0, 1))
    burst(0.008 + Math.random() * 0.012, 1800 + Math.random() * 2600, 7, 0.05 + 0.07 * Math.random());
}
