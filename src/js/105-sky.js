// ---------- The sky (reworked 2026-12-13) ----------
// The sky is laid out the way the lens sees it, so nothing in it stretches when the view tilts or the lens changes.
// Every layer spans a full turn of azimuth across its width, and its rows run evenly in the tangent of the elevation
// (t = tan(el)). A point at azimuth a and elevation t lands on the screen at x = VW/2 + (a - CAMYAW) F, y = HOR - F t,
// the same projection as the ground, so the sun is always the same size and the clouds keep their shape.
// Layers, back to front:
//   - the sky itself (SKYS bg): a small picture worked out per pixel, from the zenith to the horizon, warmer and brighter
//     toward the sun, drawn smoothed (it has no edges);
//   - stars and the moon or sun, drawn crisp every frame at their real places;
//   - clouds (SKYS cl): a cloud deck at a real height seen in perspective (small and packed toward the horizon, large
//     overhead), lit from the sun's side with darker bases, fading into the haze low down; it drifts slowly across the
//     sky. Baked a few rows a frame, so no frame stalls, and faded in once ready;
//   - the far horizon (SKYS rg): layered hills, peaks, woods, mesas or a city skyline, hazier and paler the farther the
//     layer, at about one pixel per screen pixel so the edges stay crisp.
// One description per kind of sky in SKY_KINDS; skyKindNow picks it as the old panoramas were picked.
const SKY_T0 = -0.1, SKY_T1 = 1.5;   // the tangents of elevation the sky picture covers (below the horizon for tilts)
const SKY_CT = 1.1;                  // the cloud picture runs from the horizon to this tangent (48 degrees)
const SKY_RT = 0.24;                 // the horizon picture runs from SKY_T0 to this tangent
const SKYS = {kinds: {}, alpha: {}};
// A tileable value noise (256 x 256), smooth between its points, and fractal sums of it
const SKY_NZ = (() => { const r = seeded(9091), a = new Float32Array(65536); for (let i = 0; i < 65536; i++) a[i] = r(); return a; })();
function skyN(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const x0 = xi & 255, x1 = (xi + 1) & 255, y0 = (yi & 255) << 8, y1 = ((yi + 1) & 255) << 8;
  const a = SKY_NZ[y0 + x0], b = SKY_NZ[y0 + x1], c = SKY_NZ[y1 + x0], d = SKY_NZ[y1 + x1];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// foot is the size of one pixel in noise units: an octave finer than the pixel fades to its average, so the far
// clouds go soft instead of to grain
function skyFbm(x, y, oct, foot) {
  let s = 0, w = 0.5, f = 1, n = 0;
  for (let k = 0; k < oct; k++) {
    const fade = clamp(1.6 - foot * f * 2.2, 0, 1);
    s += w * (fade > 0 ? 0.5 + (skyN(x * f + k * 31.7, y * f - k * 17.3) - 0.5) * fade : 0.5);
    n += w; w *= 0.5; f *= 2.03;
  }
  return s / n;
}
// A profile round the horizon, periodic in the azimuth a (noise sampled on a circle of radius R)
const skyRing = (a, R, seed, oct) => { let s = 0, w = 0.5, f = 1, n = 0; for (let k = 0; k < oct; k++) { s += w * skyN(Math.cos(a) * R * f + seed + k * 13.1, Math.sin(a) * R * f - seed * 0.7); n += w; w *= 0.5; f *= 2.1; } return s / n; };
const skyMix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const skyCss = (c, al = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${al})`;

// The horizon shapes: each returns the tangent of elevation of the skyline at azimuth a
const SKY_SHAPES = {
  hills: (o) => a => o.base + o.amp * (skyRing(a, o.R || 3, o.seed, 4) - 0.35) + (o.trees ? o.trees * Math.pow(skyN(Math.cos(a) * 140 + o.seed, Math.sin(a) * 140), 2) : 0),   // (trees: a fine ragged edge)
  // ridged noise under a broad envelope, so some stretches rise into big peaks and others sag into passes
  peaks: (o) => a => { let s = 0, w = 1, f = 1; for (let k = 0; k < 5; k++) { const n = skyN(Math.cos(a) * o.R * f + o.seed + k * 7, Math.sin(a) * o.R * f); s += w * Math.pow(1 - Math.abs(2 * n - 1), 1.6); w *= 0.5; f *= 2.3; } const env = clamp((skyRing(a, 1.3, o.seed + 5, 2) - 0.3) * 2.2, 0.15, 1); return o.base + o.amp * env * (s / 1.6); },
  mesas: (o) => a => { const n = skyRing(a, o.R, o.seed, 3), step = clamp((n - o.cut) / 0.025, 0, 1); return o.base + step * o.amp * (0.65 + 0.35 * skyN(Math.floor(a * 40) + o.seed, 1.5)); }
};
// Sky descriptions. Colors are [r, g, b]. sunT: the sun's (or moon's) elevation as a tangent; glow: how strongly the sky
// brightens toward it; cloud: cover (0-1), height (m), size of a cloud (m), lit and shaded colors, opacity; ranges: the
// horizon layers far to near, each a shape and a color (the far ones close to the horizon color).
const SKY_DAY_RANGES = [
  {shape: 'hills', base: 0.055, amp: 0.1, R: 2.2, seed: 11, col: [146, 168, 188]},
  {shape: 'hills', base: 0.025, amp: 0.045, R: 3.5, seed: 29, col: [104, 128, 130], trees: 0.003}
];
const SKY_KINDS = {
  day: {zen: [40, 104, 196], mid: [110, 166, 222], hor: [214, 230, 240], sunT: 0.62, sun: [255, 253, 236], sunR: 0.012, glow: [255, 246, 220], glowK: 0.55,
    cloud: {cover: 0.44, h: 1600, size: 1300, lit: [255, 255, 255], shade: [150, 166, 188], alpha: 0.96, seed: 1}, ranges: SKY_DAY_RANGES},
  morning: {zen: [62, 112, 186], mid: [150, 180, 214], hor: [246, 214, 176], sunT: 0.1, sunAz: -2.7, sun: [255, 240, 200], sunR: 0.014, glow: [255, 200, 140], glowK: 0.9,
    cloud: {cover: 0.32, h: 2000, size: 1500, lit: [255, 226, 196], shade: [150, 150, 176], alpha: 0.9, seed: 2},
    ranges: [{shape: 'hills', base: 0.05, amp: 0.07, R: 2.2, seed: 11, col: [196, 190, 196]}, {shape: 'hills', base: 0.025, amp: 0.045, R: 3.5, seed: 29, col: [120, 124, 130], trees: 0.003}]},
  sunset: {zen: [40, 36, 84], mid: [146, 88, 126], hor: [250, 168, 108], sunT: 0.085, sun: [255, 222, 160], sunR: 0.017, glow: [255, 140, 70], glowK: 1.25,
    cloud: {cover: 0.46, h: 2400, size: 1700, lit: [255, 160, 112], shade: [104, 66, 104], alpha: 0.95, seed: 3},
    ranges: [{shape: 'hills', base: 0.06, amp: 0.11, R: 2.2, seed: 11, col: [146, 92, 120]}, {shape: 'hills', base: 0.03, amp: 0.05, R: 3.5, seed: 29, col: [80, 54, 84], trees: 0.003}]},
  night: {zen: [4, 7, 22], mid: [12, 20, 46], hor: [38, 48, 78], sunT: 0.33, moon: true, sun: [240, 242, 250], sunR: 0.014, glow: [150, 170, 230], glowK: 0.25, stars: 1400, milky: true,
    cloud: {cover: 0.2, h: 2400, size: 1500, lit: [70, 78, 104], shade: [20, 24, 40], alpha: 0.7, seed: 4},
    ranges: [{shape: 'hills', base: 0.05, amp: 0.07, R: 2.2, seed: 11, col: [22, 28, 46]}, {shape: 'hills', base: 0.025, amp: 0.045, R: 3.5, seed: 29, col: [10, 13, 24], trees: 0.003}]},
  alpine: {zen: [26, 86, 182], mid: [96, 154, 214], hor: [208, 226, 238], sunT: 0.66, sun: [255, 254, 244], sunR: 0.012, glow: [255, 250, 230], glowK: 0.5,
    cloud: {cover: 0.3, h: 2600, size: 1100, lit: [255, 255, 255], shade: [160, 176, 198], alpha: 0.9, seed: 5},
    ranges: [{shape: 'peaks', base: 0.035, amp: 0.15, R: 2.6, seed: 41, col: [128, 146, 170], snow: 0.105, shadeSide: true},
      {shape: 'peaks', base: 0.02, amp: 0.1, R: 4, seed: 57, col: [92, 106, 124], snow: 0.085, shadeSide: true},
      {shape: 'hills', base: 0.02, amp: 0.04, R: 3.5, seed: 29, col: [52, 72, 62], trees: 0.004}]},
  autumn: {zen: [70, 116, 176], mid: [160, 184, 206], hor: [242, 214, 166], sunT: 0.16, sun: [255, 240, 206], sunR: 0.014, glow: [255, 200, 130], glowK: 0.95,
    cloud: {cover: 0.36, h: 2200, size: 1400, lit: [255, 238, 214], shade: [150, 140, 150], alpha: 0.9, seed: 6},
    ranges: [{shape: 'hills', base: 0.06, amp: 0.07, R: 2.2, seed: 11, col: [176, 160, 144], trees: 0.002},
      {shape: 'hills', base: 0.035, amp: 0.05, R: 3.5, seed: 29, col: [150, 96, 58], trees: 0.004}]},
  canyon: {zen: [44, 104, 192], mid: [122, 172, 222], hor: [224, 228, 226], sunT: 0.62, sun: [255, 252, 236], sunR: 0.012, glow: [255, 244, 214], glowK: 0.55,
    cloud: {cover: 0.2, h: 2600, size: 1600, lit: [255, 255, 255], shade: [170, 176, 190], alpha: 0.85, seed: 7},
    ranges: [{shape: 'mesas', base: 0.012, amp: 0.085, R: 3, cut: 0.52, seed: 61, col: [196, 150, 126], bands: true},
      {shape: 'mesas', base: 0.006, amp: 0.06, R: 5, cut: 0.55, seed: 73, col: [150, 88, 62], bands: true}]},
  // The story's winter and fall by day (092): a low white sun in a thin blue sky over bare hills; a softer blue over gold ones
  winter: {zen: [74, 118, 176], mid: [152, 184, 212], hor: [226, 230, 232], sunT: 0.4, sun: [255, 250, 232], sunR: 0.013, glow: [255, 240, 214], glowK: 0.6,
    cloud: {cover: 0.5, h: 2100, size: 1700, lit: [246, 247, 250], shade: [158, 168, 184], alpha: 0.85, seed: 21},
    ranges: [{shape: 'hills', base: 0.055, amp: 0.1, R: 2.2, seed: 11, col: [178, 188, 200]}, {shape: 'hills', base: 0.025, amp: 0.045, R: 3.5, seed: 29, col: [138, 136, 134], trees: 0.004}]},
  fallday: {zen: [52, 106, 186], mid: [130, 172, 212], hor: [230, 226, 212], sunT: 0.5, sun: [255, 248, 224], sunR: 0.012, glow: [255, 232, 190], glowK: 0.65,
    cloud: {cover: 0.42, h: 1900, size: 1450, lit: [255, 250, 240], shade: [152, 158, 174], alpha: 0.92, seed: 22},
    ranges: [{shape: 'hills', base: 0.055, amp: 0.1, R: 2.2, seed: 11, col: [160, 164, 170]}, {shape: 'hills', base: 0.025, amp: 0.045, R: 3.5, seed: 29, col: [142, 112, 78], trees: 0.003}]},
  // The off-road trails: a pale morning over fir ridges, a hot white-blue desert sky over far dunes, a hazy swamp
  snowfield: {zen: [30, 90, 184], mid: [104, 160, 216], hor: [218, 230, 240], sunT: 0.6, sun: [255, 254, 246], sunR: 0.012, glow: [255, 250, 232], glowK: 0.55,
    cloud: {cover: 0.34, h: 2300, size: 1200, lit: [255, 255, 255], shade: [166, 182, 204], alpha: 0.9, seed: 14},
    ranges: [{shape: 'peaks', base: 0.06, amp: 0.2, R: 2.2, seed: 43, col: [132, 150, 176], snow: 0.09, shadeSide: true}, {shape: 'peaks', base: 0.035, amp: 0.13, R: 3.4, seed: 59, col: [104, 120, 144], snow: 0.06, shadeSide: true},
      {shape: 'hills', base: 0.02, amp: 0.05, R: 4.6, seed: 61, col: [196, 208, 224], trees: 0.006}]},
  evergreen: {zen: [84, 128, 176], mid: [158, 186, 206], hor: [214, 224, 218], sunT: 0.5, sun: [255, 250, 230], sunR: 0.012, glow: [255, 244, 214], glowK: 0.5,
    cloud: {cover: 0.5, h: 1500, size: 1500, lit: [250, 250, 246], shade: [156, 168, 176], alpha: 0.9, seed: 9},
    ranges: [{shape: 'hills', base: 0.07, amp: 0.12, R: 2.4, seed: 17, col: [142, 162, 166], trees: 0.004}, {shape: 'hills', base: 0.045, amp: 0.07, R: 3.4, seed: 37, col: [88, 114, 104], trees: 0.008}, {shape: 'hills', base: 0.02, amp: 0.045, R: 4.4, seed: 53, col: [54, 78, 58], trees: 0.012}]},
  desert: {zen: [52, 112, 190], mid: [142, 184, 218], hor: [242, 226, 196], sunT: 0.72, sun: [255, 253, 240], sunR: 0.013, glow: [255, 244, 210], glowK: 0.75,
    cloud: {cover: 0.07, h: 3600, size: 1900, lit: [255, 253, 246], shade: [206, 198, 190], alpha: 0.6, seed: 10},
    ranges: [{shape: 'peaks', base: 0.012, amp: 0.05, R: 2.2, seed: 83, col: [186, 166, 158]}, {shape: 'hills', base: 0.012, amp: 0.05, R: 3, seed: 67, col: [228, 194, 144]}, {shape: 'hills', base: 0.004, amp: 0.035, R: 5, seed: 71, col: [212, 174, 122]}]},
  humid: {zen: [104, 138, 160], mid: [170, 184, 180], hor: [222, 216, 184], sunT: 0.4, sun: [255, 246, 212], sunR: 0.014, glow: [255, 236, 186], glowK: 0.8,
    cloud: {cover: 0.55, h: 1300, size: 1700, lit: [246, 242, 224], shade: [158, 162, 156], alpha: 0.85, seed: 12},
    ranges: [{shape: 'hills', base: 0.022, amp: 0.02, R: 5, seed: 91, col: [142, 154, 134], trees: 0.012}, {shape: 'hills', base: 0.012, amp: 0.025, R: 7, seed: 97, col: [88, 102, 74], trees: 0.02}]},
  city: {zen: [4, 6, 15], mid: [14, 18, 42], hor: [110, 62, 66], sunT: 0.22, moonAz: -0.55, moon: true, sun: [228, 231, 238], sunR: 0.014, glow: [150, 170, 230], glowK: 0.2, stars: 500,
    cloud: {cover: 0.3, h: 1800, size: 1300, lit: [96, 64, 76], shade: [22, 20, 36], alpha: 0.65, seed: 8}, skyline: true, ranges: []}
};
function skyKindNow() {
  if (SHOWCASE) return SHOW.sky;
  if (isNightMap()) return 'city';
  const tod = todNow();
  if (isCoastMap()) return coastSky(tod);   // (184)
  if ((isTrailMap() || MAP_KIND === 'coyote') && tod === 'day') return 'canyon';
  if (isRaceway() && tod === 'day') return RACEWAYS[MAP_KIND].sky;
  if (tod !== 'day') return TOD[tod].sky;
  if (isOffMap()) return OFFROAD[MAP_KIND].sky;
  return isPassMap() ? 'alpine' : seaSky(isForestMap() ? 'autumn' : 'day');
}
const skySunAz = K => SUN_AZ + (K.moonAz || K.sunAz || 0);   // (the morning sun rises across the sky from where it sets)
// The sky's color looking at elevation t, at an angle th from the sun
function skyColor(K, t, th) {
  const f = Math.pow(clamp(t / 0.95, 0, 1), 0.55);
  const c = f < 0.3 ? skyMix(K.hor, K.mid, f / 0.3) : skyMix(K.mid, K.zen, (f - 0.3) / 0.7);
  const g = K.glowK * (0.75 * Math.exp(-th / 0.045) + 0.42 * Math.exp(-th / 0.3) + 0.16 * Math.exp(-th / 1.1)) * (0.55 + 0.45 * Math.exp(-Math.max(0, t) / 0.25));
  return [Math.min(255, c[0] + K.glow[0] * g * 0.55), Math.min(255, c[1] + K.glow[1] * g * 0.55), Math.min(255, c[2] + K.glow[2] * g * 0.55)];
}
// The angle between a view direction (azimuth a, tangent t) and the sun
// (sa, st: the sun's azimuth and tangent when it is not the kind's own: the story clock's sun, SUN in 225)
function skyAngle(K, a, t, sa, st) {
  const el = Math.atan(t), es = Math.atan(st === undefined ? K.sunT : st), da = a - (sa === undefined ? skySunAz(K) : sa);
  return Math.acos(clamp(Math.cos(el) * Math.cos(es) * Math.cos(da) + Math.sin(el) * Math.sin(es), -1, 1));
}
function skyCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
// The sky picture: small, since it is smooth (512 columns a turn, about 0.7 degrees a pixel)
function skyBuildBg(K, sa, st, J) {
  const W = 512, H = 136, c = J ? J.c : skyCanvas(W, H), g = c.getContext('2d'), im = J ? J.im : g.createImageData(W, H), d = im.data;
  const y0 = J ? J.y : 0, y1 = J ? Math.min(H, y0 + J.rows) : H;   // (J: a job baking a few rows a frame, skyBgStep)
  for (let y = y0; y < y1; y++) {
    const t = SKY_T1 - (y + 0.5) / H * (SKY_T1 - SKY_T0);
    for (let x = 0; x < W; x++) {
      const a = (x + 0.5) / W * Math.PI * 2, col = skyColor(K, Math.max(t, 0), skyAngle(K, a, Math.max(t, 0), sa, st)), i = (y * W + x) * 4;
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
    }
    if (K.milky) {   // a faint band of the Milky Way across the night sky (row by row, so a job can bake it in pieces too)
      for (let x = 0; x < W; x++) {
        const a = x / W * Math.PI * 2, t = SKY_T1 - y / H * (SKY_T1 - SKY_T0), band = Math.exp(-Math.pow((t - 0.55 - 0.35 * Math.sin(a + 0.8)) / 0.12, 2));
        const k = band * (0.5 + skyFbm(x / 18, y / 18, 3, 0)) * 26 * clamp(t / 0.15, 0, 1), i = (y * W + x) * 4;
        d[i] += k * 0.8; d[i + 1] += k * 0.85; d[i + 2] += k;
      }
    }
  }
  if (J) { J.y = y1; if (y1 < H) return null; }
  g.putImageData(im, 0, 0);
  return c;
}
// The horizon picture: about 650 columns a radian, so a pixel or so on screen and crisp
function skyBuildRanges(K) {
  const W = 4096, H = Math.round((SKY_RT - SKY_T0) * W / (Math.PI * 2)), c = skyCanvas(W, H), g = c.getContext('2d');
  const yOf = t => (SKY_RT - t) / (SKY_RT - SKY_T0) * H, sAz = skySunAz(K);
  for (const L of K.ranges) {
    const f = SKY_SHAPES[L.shape](L), pts = [];
    for (let x = 0; x <= W; x += 2) pts.push(f(x / W * Math.PI * 2));
    const nP = pts.length, sm = pts.map((_, i) => { let s = 0; for (let k = -6; k <= 6; k++) s += pts[(i + k + nP) % nP]; return s / 13; });   // (the shading follows the broad slope, not every crag)
    const path = () => { g.beginPath(); g.moveTo(0, H); for (let i = 0; i < pts.length; i++) g.lineTo(i * 2, yOf(pts[i])); g.lineTo(W, H); g.closePath(); };
    // The base color, darkening a little toward the foot of the layer (the haze is thinnest low and near)
    path();
    const top = yOf(L.base + (L.amp || 0) * 0.8), gr = g.createLinearGradient(0, top, 0, yOf(0));
    gr.addColorStop(0, skyCss(L.col)); gr.addColorStop(1, skyCss(skyMix(L.col, [0, 0, 0], 0.12)));
    g.fillStyle = gr; g.fill();
    g.save(); path(); g.clip();
    for (let i = 0; i < pts.length - 1; i++) {
      const x = i * 2, a = x / W * Math.PI * 2, s = (sm[Math.min(nP - 1, i + 4)] - sm[Math.max(0, i - 4)]) / 8;
      // The faces turned from the sun are in shade, the ones toward it catch the light
      const toward = -s * Math.sin(sAz - a);
      if (L.shadeSide) { const k = clamp(Math.abs(s) / 6e-4, 0, 1); g.fillStyle = toward > 0 ? `rgba(255,250,235,${0.1 * k})` : `rgba(20,26,44,${0.28 * k})`; const y0 = yOf(pts[i]); g.fillRect(x, y0, 2, yOf(pts[i] - 0.7 * Math.max(0, pts[i] - L.base)) - y0); }   // (only the face under the crest)
      if (L.snow && pts[i] > L.snow) {   // snow above the snow line, shaded on the far side
        g.fillStyle = toward > 0 ? '#f2f6fa' : '#c4d0de'; g.fillRect(x, yOf(pts[i]) - 1, 2, yOf(L.snow - 0.004 * skyN(a * 120, 3)) - yOf(pts[i]) + 1);
      }
      if (L.bands) {   // the layered rock of the mesas
        for (let k = 1; k < 6; k++) { const tb = pts[i] - k * 0.009; if (tb > 0.003) { g.fillStyle = k & 1 ? 'rgba(90,40,24,0.14)' : 'rgba(255,220,190,0.08)'; g.fillRect(x, yOf(tb), 2, 2); } }
      }
    }
    g.restore();
  }
  if (K.skyline) skyBuildSkyline(g, W, H, yOf);
  return c;
}
// Midnight City's far skyline: two rows of towers, the farther bluer, their windows lit at random
function skyBuildSkyline(g, W, H, yOf) {
  const rnd = seeded(404);
  for (const [col, lo, hi, lit] of [['#151530', 0.012, 0.07, 0.22], ['#0a0a16', 0.005, 0.05, 0.32]]) {
    for (let x = 0; x < W;) {
      const w = 14 + rnd() * 40, t = lo + rnd() * rnd() * hi, y = yOf(t);
      g.fillStyle = col; g.fillRect(x, y, w + 1, H - y);
      if (rnd() < 0.2) { g.fillRect(x + w * 0.4, y - 10, 2, 10); if (rnd() < 0.6) { g.fillStyle = '#ff3b30'; g.fillRect(x + w * 0.4 - 1, y - 12, 4, 3); } }   // a mast, often with a red lamp
      for (let wy = y + 3; wy < yOf(0) - 2; wy += 5) for (let wx = x + 3; wx < x + w - 3; wx += 4) {
        if (rnd() > lit) continue;
        g.fillStyle = rnd() < 0.7 ? 'rgba(255,208,130,0.85)' : 'rgba(170,205,255,0.75)'; g.fillRect(wx, wy, 2, 2);
      }
      x += w + rnd() * 5;
    }
  }
}
// The cloud deck, baked a band of rows at a time (skyCloudStep) so no frame stalls. 1536 columns a turn.
function skyCloudJob(K) {
  const W = 1536, H = Math.round(SKY_CT * W / (Math.PI * 2)), c = skyCanvas(W, H);
  return {c, W, H, y: 0, im: c.getContext('2d').createImageData(W, H), done: false};
}
function skyCloudStep(K, J, budget) {
  const C = K.cloud, d = J.im.data, t0 = performance.now(), dtRow = SKY_CT / J.H, sAz = skySunAz(K);
  const sc = 1 / C.size, c0 = 1 - C.cover, lx = Math.cos(sAz) * 0.16, ly = Math.sin(sAz) * 0.16;
  const cosT = new Float32Array(J.W), sinT = new Float32Array(J.W), sunG = new Float32Array(J.W);
  for (let x = 0; x < J.W; x++) { const a = (x + 0.5) / J.W * Math.PI * 2; cosT[x] = Math.cos(a); sinT[x] = Math.sin(a); }
  while (J.y < J.H && performance.now() - t0 < budget) {
    const y = J.y++, t = SKY_CT - (y + 0.5) * dtRow;
    if (t < 0.006) continue;
    const dist = C.h / t, foot = Math.max(C.h / (t * t) * dtRow, dist * Math.PI * 2 / J.W) * sc;
    const fadeLow = clamp((t - 0.006) / 0.05, 0, 1), haze = 1 - clamp((t - 0.02) / 0.3, 0, 1);
    const hc = skyColor(K, t, 1.2);
    for (let x = 0; x < J.W; x++) sunG[x] = clamp(K.glowK * 0.55 * Math.exp(-skyAngle(K, (x + 0.5) / J.W * Math.PI * 2, t) / 0.35), 0, 0.8);
    for (let x = 0; x < J.W; x++) {
      const wx = dist * cosT[x] * sc, wy = dist * sinT[x] * sc;
      const n = skyFbm(wx, wy, 5, foot);
      if (n <= c0) continue;
      const dens = clamp((n - c0) / 0.2, 0, 1);
      const n2 = skyFbm(wx + lx, wy + ly, 3, foot);
      const lit = clamp(1.1 - 0.3 * dens - 0.55 * clamp((n2 - c0) / 0.25, 0, 1), 0, 1);
      let col = skyMix(C.shade, C.lit, lit);
      const sunK = sunG[x];   // toward the sun the cloud edges glow
      if (sunK > 0.01) col = skyMix(col, K.glow, sunK * (1.15 - dens));
      col = skyMix(col, hc, haze * 0.65);
      const i = (y * J.W + x) * 4, al = dens * C.alpha * fadeLow * (1 - haze * 0.3);
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = al * 255;
    }
  }
  if (J.y >= J.H) { J.c.getContext('2d').putImageData(J.im, 0, 0); J.im = null; J.done = true; }
}
function skyBuildStars(K) {
  const rnd = seeded(505), s = [];
  for (let i = 0; i < K.stars; i++) {
    const t = Math.tan(Math.asin(Math.pow(rnd(), 1.4)) * 0.95) + 0.02, b = rnd();   // (fewer near the horizon, where the haze hides them)
    s.push({a: rnd() * Math.PI * 2, t, sz: b > 0.9 ? 2 : 1, al: 0.45 + 0.55 * b,   // (bright enough to read under the night grade)
      tw: rnd() * 6, c: rnd() < 0.15 ? '#ffd8b0' : rnd() < 0.3 ? '#c8d8ff' : '#ffffff'});
  }
  return s;
}
function skyKind(name) {
  let S2 = SKYS.kinds[name];
  if (!S2) {
    const K = SKY_KINDS[name];
    S2 = SKYS.kinds[name] = {K, bg: skyBuildBg(K), rg: K.ranges.length || K.skyline ? skyBuildRanges(K) : null, cl: K.cloud ? skyCloudJob(K) : null, stars: K.stars ? skyBuildStars(K) : null, fade: 0};
  }
  if (S2.cl && !S2.cl.done) skyCloudStep(S2.K, S2.cl, LOWG() ? 2 : 4);
  skyBgStep(S2);
  return S2;
}
// Draw a full-turn picture spanning tangents t1 (top) to t0 (bottom), turned so azimuth az sits at the screen's center
function skyLayer(g, img, az, t1, t0, W2) {
  const turn = Math.PI * 2 * F, sw = W2 / turn * img.width, sc = W2 / sw;
  let src = (az / (Math.PI * 2) * img.width - sw / 2) % img.width;
  if (src < 0) src += img.width;
  const y = HOR - F * t1, h = F * (t1 - t0), first = Math.min(sw, img.width - src);
  g.drawImage(img, src, 0, first, img.height, 0, y, first * sc, h);
  if (first < sw) g.drawImage(img, 0, 0, sw - first, img.height, first * sc - 0.5, y, (sw - first) * sc + 0.5, h);
}
const skyWrap = a => a - Math.round(a / (Math.PI * 2)) * Math.PI * 2;
// One kind of sky, onto context g (already moved left by the padding)
function drawSkyKind(g, name, W2, P, sun) {
  const Q = skyKind(name), K = Q.K;
  // The sky, and its zenith color above the picture's top
  const yTop = HOR - F * SKY_T1;
  if (yTop > -P) { g.fillStyle = skyCss(skyColor(K, SKY_T1, 1.5)); g.fillRect(0, -P, W2, yTop + P + 1); }
  skyLayer(g, Q.bg, CAMYAW, SKY_T1, SKY_T0, W2);
  const cx = W2 / 2, now = performance.now() / 1000;
  // Stars, twinkling a little
  if (Q.stars) {
    for (const s of Q.stars) {
      const dx = skyWrap(s.a - CAMYAW) * F;
      if (dx < -cx || dx > cx) continue;
      const y = HOR - F * s.t;
      if (y < -P || y > HOR) continue;
      g.globalAlpha = s.al * (0.8 + 0.2 * Math.sin(now * 2.3 + s.tw)) * clamp(s.t / 0.12, 0, 1);
      g.fillStyle = s.c; g.fillRect(cx + dx, y, s.sz, s.sz);
    }
    g.globalAlpha = 1;
  }
  // The sun or the moon: a crisp disc with a glow round it (only the leading sky's, while two are blended)
  if (sun) { const dx = skyWrap(skySunAzNow(K) - CAMYAW) * F, r = K.sunR * F;
    if (Math.abs(dx) < cx + r * 12) {
      const x = cx + dx, y = HOR - F * skySunTNow(K), gl = g.createRadialGradient(x, y, r * 0.6, x, y, r * (K.moon ? 6 : 11));
      gl.addColorStop(0, skyCss(K.sun, K.moon ? 0.3 : 0.75)); gl.addColorStop(0.35, skyCss(K.glow, K.moon ? 0.08 : 0.22)); gl.addColorStop(1, skyCss(K.glow, 0));
      g.fillStyle = gl; g.fillRect(x - r * 12, y - r * 12, r * 24, r * 24);
      g.fillStyle = skyCss(K.sun); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      if (K.moon) {   // the moon's seas
        g.fillStyle = 'rgba(150,158,178,0.45)';
        g.beginPath(); g.arc(x - r * 0.3, y - r * 0.2, r * 0.28, 0, 7); g.arc(x + r * 0.28, y + r * 0.25, r * 0.22, 0, 7); g.arc(x + r * 0.1, y - r * 0.45, r * 0.14, 0, 7); g.fill();
      }
    } }
  // The clouds, drifting slowly round (a turn in about 40 minutes), faded in once baked
  if (Q.cl && Q.cl.done) {
    Q.fade = Math.min(1, Q.fade + 0.03);
    g.globalAlpha = Q.fade;
    skyLayer(g, Q.cl.c, skyWrap(CAMYAW - now * 0.0026), SKY_CT, 0, W2);
    g.globalAlpha = 1;
  }
  if (Q.rg) skyLayer(g, Q.rg, CAMYAW, SKY_RT, SKY_T0, W2);
}
// In the open world the sky follows the country round the car: the pass's peaks in the mountains, autumn over the fall
// woods and the forest stage, the canyon's mesas in the badlands, the plain day sky elsewhere (by day; mornings, evenings
// and nights keep their own). The two strongest are blended by their weights (the land's zone weights, which ease over
// hundreds of meters, and nearness to the forest stage), so the sky changes gradually as you drive.
// Each sky's share where the camera is: the country's, and an off-road trail's own as you come up to it
function skyZones() {
  const Z = worldZones(CAMX, CAMY), F0 = WORLD_SPECS.find(r => r.kind === 'forest').c;
  const fl = Math.max(Z.fl, smooth01(1500, 800, Math.hypot(CAMX - F0[0], CAMY - F0[1])));
  let near = 0, sky = null;
  if (WORLD) for (const R of WORLD.regions) if (OFFROAD[R.kind]) { const k = smooth01(700, 60, boxDist(R, CAMX, CAMY)); if (k > near) { near = k; sky = OFFROAD[R.kind].sky; } }
  const w = [[seaSky('autumn'), fl], ['alpine', Z.m * (1 - fl)], ['canyon', Z.b]];
  w.push([seaSky('day'), Math.max(0, 1 - w[0][1] - w[1][1] - w[2][1])]);
  if (near > 0) { for (const e of w) e[1] *= 1 - near; w.push([sky, near]); }
  return w;
}
function skyBlendNow() {
  // The story's clock between two times of day: the two skies mixed (each with its own sun or moon, so one fades out
  // as the other fades in); the day's share uses the sky the country round you would have by day
  const M = todMixNow();
  if (M) {
    const sk = t => t === 'day' ? skyDayHere() : TOD[t].sky;
    return [sk(M.k1), sk(M.k2), M.w, true];
  }
  const k = skyKindNow();
  if (MAP_KIND !== 'world' || SHOWCASE || todNow() !== 'day') return [k, null, 0];
  const w = skyZones();
  if (w[0][0] === w[3][0]) { w[3][1] += w[0][1]; w[0][1] = 0; }   // (out of the fall, the woods share the country's sky: 092)
  w.sort((a, b) => b[1] - a[1]);
  const s = w[0][1] + w[1][1];
  return s > 0 ? [w[0][0], w[1][0], w[1][1] / s] : ['day', null, 0];
}
// The leading day sky here (for the clock's mixes): the country's strongest by day, or the map's own
function skyDayHere() {
  if (MAP_KIND !== 'world') return isTrailMap() || MAP_KIND === 'coyote' ? 'canyon' : isOffMap() ? OFFROAD[MAP_KIND].sky : isRaceway() ? RACEWAYS[MAP_KIND].sky : isPassMap() ? 'alpine' : seaSky(isForestMap() ? 'autumn' : 'day');
  const w = skyZones();
  if (w[0][0] === w[3][0]) { w[3][1] += w[0][1]; w[0][1] = 0; }
  return w.reduce((a, b) => b[1] > a[1] ? b : a)[0];
}
let SKY_OFF = null;   // the second sky while two are blended (screen sized, made when first needed)
// The sun or the moon where the story's clock puts it (SUN, 225), else the kind's own place
const skySunAzNow = K => SUN.live ? (K.moon ? SUN.maz : SUN.az) : skySunAz(K);
const skySunTNow = K => SUN.live ? (K.moon ? SUN.mt : SUN.t) : K.sunT;
// The sky picture's glow follows the sun: when the sun has moved on, the picture is baked again for its new place, 24
// rows a frame into a second canvas (about 1.5 ms), then swapped in. The kind's own place when the clock is not running.
function skyBgStep(Q) {
  const K = Q.K, sa = skySunAzNow(K), st = skySunTNow(K);
  const key = SUN.live ? Math.round(sa / 0.012) + ':' + Math.round(st / 0.008) : '';
  if (!Q.job && key === (Q.bgKey || '')) return;
  if (!Q.job || Q.job.key !== key && Q.job.y === 0) {
    if (!key) { Q.bg = skyBuildBg(K); Q.bgKey = ''; Q.job = null; return; }   // (back to the fixed sun: at once)
    Q.job = {key, sa, st, y: 0, rows: LOWG() ? 12 : 24, c: skyCanvas(512, 136)};
    Q.job.im = Q.job.c.getContext('2d').createImageData(512, 136);
  }
  const J = Q.job, c = skyBuildBg(K, J.sa, J.st, J);
  if (c) { Q.bg = c; Q.bgKey = J.key; Q.job = null; }
}
function drawSky() {
  sunUpdate();   // (where the sun is this frame: 225)
  if (skyTilt()) return;   // (on the graphics chip, for a camera that tilts: 106)
  const [k1, k2, w2, sun2] = skyBlendNow();
  const P = VIEW_PAD, W2 = VW + 2 * P;   // wider than the screen while the cockpit view is rolled, so no corner is left bare
  if (P) ctx.translate(-P, 0);
  drawSkyKind(ctx, k1, W2, P, true);
  if (k2 && w2 > 0.01) {
    if (!SKY_OFF) SKY_OFF = document.createElement('canvas');
    if (SKY_OFF.width !== cv.width || SKY_OFF.height !== cv.height) { SKY_OFF.width = cv.width; SKY_OFF.height = cv.height; }
    const g = SKY_OFF.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, SKY_OFF.width, SKY_OFF.height);
    g.setTransform(ctx.getTransform());   // (the same scale, roll and padding as the picture)
    drawSkyKind(g, k2, W2, P, !!sun2);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = w2; ctx.drawImage(SKY_OFF, 0, 0); ctx.restore();
  }
  if (P) ctx.translate(P, 0);
  { const g = groundFillRgb(); ctx.fillStyle = `rgb(${g[0]},${g[1]},${g[2]})`; } ctx.fillRect(-P, HOR, W2, VH - HOR + P);   // (the far WebGL ground fades into this)
  const deck = SHOWCASE ? 0 : wxCloud();
  if (deck) {   // overcast: a gray deck, darker overhead and paler at the horizon (pale with snow)
    const c = isNightMap() ? [[8, 9, 16], [24, 24, 34], 0.75] : wxFlakes() ? [[176, 182, 192], [214, 218, 224], 0.88] : [[84, 92, 104], [140, 146, 154], 0.86];
    const gr = ctx.createLinearGradient(0, HOR - F * 0.8, 0, HOR);
    gr.addColorStop(0, skyCss(c[0], c[2] * deck)); gr.addColorStop(1, skyCss(c[1], c[2] * deck));
    ctx.fillStyle = gr; ctx.fillRect(-P, -P, W2, HOR + 2 + P);
  }
}
