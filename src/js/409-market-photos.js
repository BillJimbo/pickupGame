/* ---------- the Marketplace: taking a seller's photos ---------- */
// Renders one photo of a car for sale, from any angle, off screen. What to photograph, and how badly, is decided in
// 409-market-ads.js; the page that shows them is 409-market-page.js. (The user, 2026-12-30: "having the sellers showing
// various images of the vehicles... not all sellers show the same angles, some listings really suck".)
//
// How: the walk-around garage's renderer (gwPaint, 407) in a corner of the graphics canvas, with a little piece of the
// seller's place built round the car (mkPlace): the farm, the driveway, the mall. So a photo shows the real car: its
// paint, rust, dents, worn panels and wheels, as a smooth body or as boxes (Car models), and every kind of vehicle works.
// Then the picture is spoiled in 2D as its seller spoils it: blur, a thumb, the flash, a date stamp.
//   mkPhoto(l, i)     the photo's picture (a data URL) if it is ready, or null
//   mkSoon()          renders the ones the page is showing (img[data-mk]) one at a time, the ones in sight first
//   mkRender(l, t)    renders one now. t is a "take" from 409-market-ads.js:
//     {v: view, a: angle, near, far, low, high, fx: {...}, prop, tarp, lite}
// Nothing is saved: a photo comes from the listing's own numbers and dice, and is made again whenever it is needed.
// Nothing of the drive is touched: the canvas is cleared for the room's next frame anyway, and mkAs puts CFG and S back.
const MK_W = 640, MK_H = 480, MK_MAX = 90, MK_O = 1000;   // (MK_O: where the car stands in its scene, far from the "room's" walls)
const MK = {pics: new Map(), timer: 0, scene: null, ms: [], bad: 0};
const mkLKey = l => `${l.id}:${l.year}:${l.miles}`;
const mkSeed = (l, salt) => [...(mkLKey(l) + ':' + salt)].reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, 11);
const mkPicKey = (l, i) => `${mkLKey(l)}#${i}#${SETTINGS.models}${LOWG() ? 'L' : ''}`;
const mkPhoto = (l, i) => { const u = MK.pics.get(mkPicKey(l, i)); return u && u !== 'x' ? u : null; };

// ---- Small tools for building things: a mesh turned and set down somewhere, and a flat many-sided patch
function mkPut(M, src, x, y, a = 0, z = 0, k = 1) {
  const c = Math.cos(a), s = Math.sin(a), v = src.v;
  for (let i = 0; i < v.length; i += 11) M.v.push(x + k * (v[i] * c - v[i + 1] * s), y + k * (v[i] * s + v[i + 1] * c), z + k * v[i + 2], v[i + 3] * c - v[i + 4] * s, v[i + 3] * s + v[i + 4] * c, v[i + 5], v[i + 6], v[i + 7], v[i + 8], v[i + 9], v[i + 10]);
}
const mkFlat = (M, x0, x1, y0, y1, z, col, k) => gwQuad(M, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1], gwRgb(col), k);
// A gabled roof over a box, its ridge along y (or x)
function mkRoof(M, x0, x1, y0, y1, z, up, col, along = 'y', over = 0.35) {
  x0 -= over; x1 += over; y0 -= over; y1 += over; const c = gwRgb(col), e = gwRgb('#d8d2c4');
  if (along === 'y') { const m = (x0 + x1) / 2, n = Math.hypot(up, m - x0);
    gwQuad(M, [x0, y0, z], [x0, y1, z], [m, y1, z + up], [m, y0, z + up], [-up / n, 0, (m - x0) / n], c, 22); gwQuad(M, [x1, y0, z], [x1, y1, z], [m, y1, z + up], [m, y0, z + up], [up / n, 0, (m - x0) / n], c, 22);
    for (const [y, s] of [[y0 + over, -1], [y1 - over, 1]]) gwTri(M, [x0 + over, y, z], [x1 - over, y, z], [m, y, z + up], [0, s, 0], e, 22);
  } else { const m = (y0 + y1) / 2, n = Math.hypot(up, m - y0);
    gwQuad(M, [x0, y0, z], [x1, y0, z], [x1, m, z + up], [x0, m, z + up], [0, -up / n, (m - y0) / n], c, 22); gwQuad(M, [x0, y1, z], [x1, y1, z], [x1, m, z + up], [x0, m, z + up], [0, up / n, (m - y0) / n], c, 22);
    for (const [x, s] of [[x0 + over, -1], [x1 - over, 1]]) gwTri(M, [x, y0 + over, z], [x, y1 - over, z], [x, m, z + up], [s, 0, 0], e, 22);
  }
}
function mkTree(M, x, y, r, h, col = '#4f7d38') {
  gwCyl(M, 'z', x, y, 0, r * 0.13, 0, h * 0.45, '#5a4632', '#5a4632', 0, 8);
  for (const [dx, dy, z, k] of [[0, 0, 0.62, 1], [0.35, 0.2, 0.5, 0.75], [-0.35, -0.15, 0.55, 0.8], [0.05, -0.3, 0.8, 0.65]]) mkBall(M, x + dx * r, y + dy * r, z * h, r * k * 0.72, tint(col, (z - 0.6) * 0.3), 0.8);
}
function mkBall(M, x, y, z, r, col, sq = 1, k = 0) {
  const c = gwRgb(col), n = 10, m = 6, P = (i, j) => { const t = i / n * Math.PI * 2, p = j / m * Math.PI - Math.PI / 2; return [x + Math.cos(t) * Math.cos(p) * r, y + Math.sin(t) * Math.cos(p) * r, z + Math.sin(p) * r * sq]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const t = (i + 0.5) / n * Math.PI * 2, p = (j + 0.5) / m * Math.PI - Math.PI / 2; gwQuad(M, P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), [Math.cos(t) * Math.cos(p), Math.sin(t) * Math.cos(p), Math.sin(p)], c, k); }
}

// ---- The seller's place, round a car standing at (MK_O, MK_O) with its nose to +x: the building is behind its tail, a road
// ahead of it, a fence or hedge either side. hx, hy: how far the car reaches; back: where the building begins
const MK_SIDING = ['#d8d2c0', '#a9b8c2', '#c9b58c', '#9aa88a', '#c4a08a', '#e4e0d6', '#8f9aa6'];
function mkPlace(l, hx, room) {
  const spot = mkSpotOf(l), own = BR_PLACES[spot]; if (own) { const Q = gwMesh(); own(Q, hx, room); return Q; }   // (BidRun's own places: 409-market-z-bidrun.js)
  const M = gwMesh(), o = MK_O, back = o - room, rnd = seeded([...spot].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 5)), pick = a => a[Math.floor(rnd() * a.length)];
  const box = (x0, x1, y0, y1, z0, z1, c, k) => gwBox(M, o + x0, o + x1, o + y0, o + y1, z0, z1, c, k), B = -room, flat = (x0, x1, y0, y1, z, c, k) => mkFlat(M, o + x0, o + x1, o + y0, o + y1, z, c, k);
  const rail = (y, c, z1 = 1.15) => { for (let x = -22; x <= 14; x += 2.4) box(x - 0.06, x + 0.06, y - 0.06, y + 0.06, 0, z1, c, 8); for (const z of [0.42, 0.85]) box(-22, 14, y - 0.03, y + 0.03, z, z + 0.13, c, 8); };
  const hedge = (y, h, x0 = -20, x1 = 9) => { for (let x = x0; x < x1; x += 1.1) mkBall(M, o + x, o + y + (rnd() - 0.5) * 0.2, h * 0.5, 0.95, tint('#40662e', (rnd() - 0.5) * 0.12), h * 0.62); };
  const win = (y, z0, z1, w = 0.6) => { box(B, B + 0.05, y - w - 0.08, y + w + 0.08, z0 - 0.08, z1 + 0.08, '#eeeae0', 0); box(B + 0.05, B + 0.07, y - w, y + w, z0, z1, '#31414f', 9); };
  const door = (y, c, h = 2.1, w = 0.48) => box(B, B + 0.06, y - w, y + w, 0, h, c, 8);
  const shut = (y, w, h, c) => { box(B, B + 0.07, y - w, y + w, 0, h, c, 7); box(B, B + 0.09, y - w - 0.1, y + w + 0.1, h, h + 0.12, '#eeeae0', 0); };
  const road = (c = '#55565a') => flat(hx + 6.5, hx + 14, -70, 70, 0.012, c, 21), far = hx + 17;
  const trees = (n, x0, x1, y0, y1) => { for (let i = 0; i < n; i++) mkTree(M, o + x0 + rnd() * (x1 - x0), o + y0 + rnd() * (y1 - y0), 1.9 + rnd() * 1.2, 5 + rnd() * 3, pick(['#4f7d38', '#5d8a3e', '#446e36', '#6d8a3a'])); };
  const tires = (x, y, n) => { for (let i = 0; i < n; i++) gwCyl(M, 'z', o + x, o + y, 0, 0.33, i * 0.22, i * 0.22 + 0.2, '#1d1c1b', '#2a2928', 11, 16); };
  if (S3_MEETS[spot] && S3_MEETS[spot].lot) {   // the mall: a big gray lot, painted stalls, the mall across it
    flat(-70, 70, -70, 70, 0, '#717275', 21); for (let k = -7; k <= 7; k++) flat(-hx - 1, hx + 0.6, k * 3 - 1.55, k * 3 - 1.45, 0.01, '#e4e2da', 0); flat(-hx - 1.05, -hx - 0.95, -22, 20, 0.01, '#e4e2da', 0);
    box(-52, -40, -48, 48, 0, 8, {side: '#c9bfa8', xp: '#d3c9b2'}, 0); box(-40, -39.7, -48, 48, 0, 3, '#4b5a66', 9); box(-40, -39.4, -48, 48, 3, 3.7, '#8a3a2c', 0); box(-40, -39.5, -9, 9, 4.4, 6.8, '#2f5d8f', 0); box(-39.5, -39.4, -7, 7, 5, 6.2, '#f4f1e8', 0);
    for (const [x, y] of [[-14, 13], [-14, -14], [20, 14], [20, -13]]) { box(x - 0.4, x + 0.4, y - 0.4, y + 0.4, 0, 0.7, '#b9b4a8', 0); box(x - 0.08, x + 0.08, y - 0.08, y + 0.08, 0.7, 9, '#6d737b', 9); box(x - 0.9, x + 0.9, y - 0.2, y + 0.2, 9, 9.2, '#d9d6cc', 9); }
    for (const [x, y, c] of [[-24, 6, '#8e9399'], [-24, -9, '#7d2a24'], [-24, 9.2, '#2c4a6a'], [26, 9, '#d8d4c8']]) { box(x - 2.1, x + 2.1, y - 0.85, y + 0.85, 0.3, 0.85, c, 9); box(x - 1.1, x + 0.8, y - 0.75, y + 0.75, 0.85, 1.4, '#232c35', 9); for (const u of [-1.3, 1.3]) gwCyl(M, 'y', o + x + u, o + y, 0.31, 0.31, o + y - 0.88, o + y + 0.88, '#1d1c1b', '#8c9196', 11, 12); }
    box(-10, -9.2, 7.2, 7.9, 0.35, 1, '#b9bec2', 14); box(-9.3, -9.2, 7.2, 7.9, 1, 1.05, '#c4302b', 0);   // (a shopping cart nobody put back)
    trees(8, 34, 44, -40, 40);
  } else if (spot === 'mfarm') {
    flat(-70, 70, -70, 70, 0, '#6f8f45', 19); flat(-room - 1, hx + 7, -4.6, 5, 0.01, '#a89a80', 20); road();
    box(B - 9, B, -9, 2.5, 0, 4.8, {side: '#8f2f26'}, 8); mkRoof(M, o + B - 9, o + B, o - 9, o + 2.5, 4.8, 2.9, '#4a4038', 'x'); box(B, B + 0.06, -5.2, -1.4, 0, 3.4, '#e8e4da', 0); for (const y of [-4.3, -2.3]) box(B + 0.06, B + 0.12, y - 0.85, y + 0.85, 0.15, 3.25, '#7a251e', 8);
    gwCyl(M, 'z', o + B - 3, o + 8.5, 0, 1.9, 0, 9, '#b9bec2', '#8c9196', 15, 20); mkBall(M, o + B - 3, o + 8.5, 9, 1.9, '#a9aeb2', 0.6, 9);
    for (const [x, y, z] of [[B + 1.4, 4.2, 0], [B + 1.4, 5.7, 0], [B + 1.4, 4.9, 0.8]]) box(x - 0.5, x + 0.5, y - 0.65, y + 0.65, z, z + 0.78, {side: '#c9a94e', top: '#d8b95e'}, 8);
    rail(8.6, '#e8e4da'); rail(-10.4, '#e8e4da'); trees(5, -26, 0, 15, 26); trees(5, -20, 5, -28, -16);
  } else if (spot === 'mbody' || spot === 'mtow') {
    const tow = spot === 'mtow'; flat(-70, 70, -70, 70, 0, tow ? '#6a675f' : '#77787a', tow ? 20 : 21); road();
    if (tow) { box(B - 4, B, -8, 2, 0.4, 3, '#d8d3c6', 22); box(B, B + 0.05, -8, 2, 2.5, 2.95, '#e0a43a', 0); door(-3.2, '#5a3d2b', 2.4); win(-6, 1.3, 2.2); win(0, 1.3, 2.2); }
    else { box(B - 9, B, -9, 7, 0, 4.4, {side: '#c9c3b6', top: '#5a5048'}, 0); for (const y of [-5.8, -1.4]) shut(y, 1.8, 3.2, '#d9d6cc'); door(3.4, '#2f5d8f'); win(5.4, 1, 2); box(B, B + 0.14, -7.4, 1.6, 3.5, 4.25, '#2f5d8f', 0); box(B + 0.14, B + 0.17, -6, 0.2, 3.72, 4.02, '#f4f1e8', 0); }
    for (const y of [9.4, -11]) { for (let x = -22; x <= 12; x += 2.6) box(x - 0.035, x + 0.035, y - 0.035, y + 0.035, 0, 2.3, '#8c9196', 9); for (let z = 0.12; z < 2.3; z += 0.22) box(-22, 12, y - 0.008, y + 0.008, z, z + 0.022, '#9aa0a5', 9); for (let x = -22; x < 12; x += 0.3) box(x, x + 0.02, y - 0.008, y + 0.008, 0.1, 2.3, '#9aa0a5', 9); }
    tires(-3.4, 8.3, 4); tires(-2.6, 8.4, 3); tires(-4.6, -9.6, 5); gwCyl(M, 'z', o + 1, o + 8.4, 0, 0.29, 0, 0.88, '#2a5d8f', '#1a1a1a', 9, 16); box(-8, -4.4, 10, 12, 0, 1.3, '#7a4a30', 9); trees(6, -20, 6, 16, 26); trees(5, -16, 6, -26, -17);
  } else if (spot === 'mstand' || spot === 'mcabin') {
    const st = spot === 'mstand'; flat(-70, 70, -70, 70, 0, st ? '#7a9248' : '#6a7d45', 19); flat(-room - 1, hx + 7, -5, 5, 0.01, st ? '#b0a284' : '#8f7a5a', 20); road();
    if (st) { box(B - 6, B, -6, 6, 0, 3.4, '#e8e4da', 22); mkRoof(M, o + B - 6, o + B, o - 6, o + 6, 3.4, 1.9, '#5a3d33'); door(-1.4, '#3a7a3c'); win(-4, 1, 2.2); win(3, 1, 2.2);
      for (let i = 0, y = 5.6; y < 10.4; y += 0.6, i++) box(-5.4, -2.6, y, y + 0.6, 2.4, 2.5, i % 2 ? '#f2eee4' : '#3a7a3c', 0); for (const x of [-5.3, -2.7]) for (const y of [5.7, 10.2]) box(x - 0.05, x + 0.05, y - 0.05, y + 0.05, 0, 2.4, '#8a5a32', 8);
      box(-5, -3, 6.2, 9.8, 0, 0.9, '#a8743f', 8); ['#c4302b', '#e0a43a', '#3a7a3c', '#d8701f', '#c4302b'].forEach((c, i) => box(-4.8, -3.2, 6.3 + i * 0.7, 6.9 + i * 0.7, 0.9, 1.08, c, 0));
    } else { box(B - 6, B, -6, 4, 0, 3, {side: '#7a5232'}, 22); mkRoof(M, o + B - 6, o + B, o - 6, o + 4, 3, 2.1, '#3e3e44'); door(-1.2, '#2d4a2f'); win(-4, 1, 2); win(2, 1, 2); box(B, B + 1.8, -6, 4, 0, 0.12, '#8a6a48', 8); box(B - 0.2, B + 2, -6.2, 4.2, 2.6, 2.74, '#3e3e44', 0); for (const y of [-5.8, -2.6, 0.4, 3.8]) box(B + 1.6, B + 1.75, y - 0.08, y + 0.08, 0.12, 2.6, '#6e4a2c', 8);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 7 - i; j++) gwCyl(M, 'x', 0, o + 7.4 + j * 0.3 + i * 0.15, 0.15 + i * 0.27, 0.15, o - 5, o - 4.1, '#7a5230', '#c9a06a', 8, 8); }
    rail(st ? 11.4 : 12, st ? '#8a7558' : '#6e5238'); trees(st ? 5 : 11, -26, 2, 14, 27); trees(st ? 5 : 10, -22, 6, -27, -11);
  } else {   // a house in town: its garage door, the lawn, a hedge, the neighbors across
    const c = pick(MK_SIDING), wb = spot.startsWith('wb:'), brick = rnd() < 0.3;
    flat(-70, 70, -70, 70, 0, '#6c9442', 19); flat(-room, hx + 6.5, -2.9, 2.9, 0.01, '#b4b0a6', 1); flat(hx + 4.4, hx + 5.8, -70, 70, 0.012, '#c4c0b6', 1); road(); flat(far + 1, far + 40, -70, 70, 0.012, '#739b48', 19);
    box(B - 8, B, -3.6, 11, 0, 3, brick ? '#9a5a44' : c, brick ? 3 : 22); mkRoof(M, o + B - 8, o + B, o - 3.6, o + 11, 3, 2.3, pick(['#4a4648', '#5e4a3c', '#3f4a52']), 'y'); shut(-0.2, 2.45, 2.3, '#ece8de'); door(4.4, pick(['#8a2a24', '#2d4a2f', '#24486e'])); win(6.6, 1, 2.2); win(9.2, 1, 2.2);
    if (wb) mkTree(M, o - 4, o + 9.5, 2.1, 6); else hedge(7.6, 1.3); hedge(-6.2, 1.5);
    gwCyl(M, 'z', o + B + 0.6, o - 3.3, 0, 0.28, 0, 0.95, '#3a5a3c', '#2c4630', 9, 14); box(hx + 4, hx + 4.1, 3.4, 3.5, 0, 1.05, '#6e4a2c', 8); box(hx + 3.8, hx + 4.3, 3.25, 3.65, 1.05, 1.32, '#e4e2da', 9);
    for (const [y, cc] of [[-19, pick(MK_SIDING)], [1, pick(MK_SIDING)], [21, pick(MK_SIDING)]]) { box(far + 7, far + 15, y - 6, y + 6, 0, 3, cc, 22); mkRoof(M, o + far + 7, o + far + 15, o + y - 6, o + y + 6, 3, 2.2, '#54504e'); box(far + 6.94, far + 7, y - 4.6, y - 0.6, 0, 2.2, '#e4e0d6', 7); box(far + 6.94, far + 7, y + 2, y + 4, 1, 2.1, '#31414f', 9); }
    trees(4, -24, -8, 15, 24); trees(5, -24, 0, -22, -10); trees(3, far + 2, far + 4, -30, 30);
  }
  if (l.nr) {   // it has not moved for a while: grass grown up round it
    for (let i = 0; i < 260; i++) { const a = rnd() * Math.PI * 2, q = 0.96 + rnd() * 0.3, x = o + Math.cos(a) * hx * q, y = o + Math.sin(a) * 1.15 * q * (0.9 + rnd() * 0.3), h = 0.1 + rnd() * 0.32, w = 0.03 + rnd() * 0.03, t = rnd() * 3; gwTri(M, [x - Math.cos(t) * w, y - Math.sin(t) * w, 0], [x + Math.cos(t) * w, y + Math.sin(t) * w, 0], [x + (rnd() - 0.5) * 0.14, y + (rnd() - 0.5) * 0.14, h], [0.3, 0.2, 0.9], gwRgb(pick(['#6d8a3a', '#8a9448', '#5a7a30', '#a89a58'])), 0); }
  }
  return M;
}

// ---- What gets left in front of the car, or walks into the picture (each about the origin, facing +x)
const MK_PROPS = {
  bins(M) { for (const [y, c] of [[-0.42, '#3a5a3c'], [0.34, '#2f4a72']]) { gwBox(M, -0.3, 0.3, y - 0.28, y + 0.28, 0.08, 1.0, c, 9); gwBox(M, -0.34, 0.34, y - 0.32, y + 0.32, 1.0, 1.08, tint(c, 0.1), 9); gwCyl(M, 'y', -0.24, y, 0.1, 0.1, y - 0.3, y + 0.3, '#1b1b1b', '#333', 11, 10); } mkBall(M, 0.5, 0.2, 0.26, 0.3, '#1d1d20', 0.85, 9); },
  mower(M) { gwBox(M, -0.4, 0.4, -0.28, 0.28, 0.12, 0.34, '#c4302b', 9); gwCyl(M, 'z', 0, 0, 0, 0.16, 0.34, 0.56, '#2a2a2c', '#4a4a4c', 9, 12); for (const x of [-0.32, 0.32]) for (const y of [-0.31, 0.31]) gwCyl(M, 'y', x, y, 0.12, 0.12, y - 0.04, y + 0.04, '#1b1b1b', '#8c9196', 11, 12); for (const y of [-0.22, 0.22]) { for (let i = 0; i < 8; i++) gwBox(M, -0.45 - i * 0.09, -0.35 - i * 0.09, y - 0.012, y + 0.012, 0.3 + i * 0.09, 0.4 + i * 0.09, '#3a3a3c', 9); } gwBox(M, -1.12, -1.06, -0.24, 0.24, 1.0, 1.05, '#1b1b1b', 9); },
  dog(M) { const c = '#b9854a', d = '#8a5a2c'; gwBox(M, -0.34, 0.1, -0.12, 0.12, 0.16, 0.42, c, 0); gwBox(M, -0.02, 0.2, -0.11, 0.11, 0.24, 0.62, c, 0); gwBox(M, 0.1, 0.18, -0.09, -0.03, 0, 0.3, c, 0); gwBox(M, 0.1, 0.18, 0.03, 0.09, 0, 0.3, c, 0); gwBox(M, -0.34, -0.06, -0.15, -0.07, 0, 0.18, d, 0); gwBox(M, -0.34, -0.06, 0.07, 0.15, 0, 0.18, d, 0);
    gwBox(M, 0.04, 0.27, -0.1, 0.1, 0.58, 0.78, c, 0); gwBox(M, 0.27, 0.4, -0.055, 0.055, 0.6, 0.69, '#d8b483', 0); gwBox(M, 0.4, 0.42, -0.025, 0.025, 0.65, 0.69, '#1b1b1b', 0); gwBox(M, 0.34, 0.39, -0.03, 0.03, 0.54, 0.6, '#d86a7a', 0); for (const y of [-0.06, 0.06]) gwBox(M, 0.268, 0.278, y - 0.015, y + 0.015, 0.7, 0.735, '#1b1410', 0); for (const y of [-0.13, 0.1]) gwBox(M, 0.06, 0.16, y, y + 0.03, 0.58, 0.76, d, 0); gwBox(M, -0.02, 0.21, -0.12, 0.12, 0.54, 0.58, '#c4302b', 0); gwBox(M, -0.62, -0.32, -0.03, 0.03, 0.2, 0.27, d, 0); },
  bike(M) { for (const x of [-0.5, 0.5]) { for (let i = 0; i < 18; i++) { const t = i / 18 * Math.PI * 2; gwBox(M, x + Math.cos(t) * 0.3 - 0.035, x + Math.cos(t) * 0.3 + 0.035, -0.02, 0.02, 0.32 + Math.sin(t) * 0.3 - 0.035, 0.32 + Math.sin(t) * 0.3 + 0.035, '#1b1b1b', 11); } gwBox(M, x - 0.28, x + 0.28, -0.004, 0.004, 0.31, 0.33, '#c9cbcd', 9); gwBox(M, x - 0.01, x + 0.01, -0.004, 0.004, 0.04, 0.6, '#c9cbcd', 9); }
    const t = (a, b) => { for (let i = 0; i < 9; i++) { const k = i / 8, x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k; gwBox(M, x - 0.035, x + 0.035, -0.02, 0.02, z - 0.035, z + 0.035, '#d86a9a', 9); } }; t([-0.5, 0.32], [-0.15, 0.7]); t([-0.15, 0.7], [0.38, 0.72]); t([-0.5, 0.32], [0, 0.3]); t([0, 0.3], [0.38, 0.72]); t([0, 0.3], [-0.15, 0.7]); t([0.5, 0.32], [0.36, 0.86]); gwBox(M, -0.3, -0.04, -0.06, 0.06, 0.76, 0.82, '#f4f1e8', 0); gwBox(M, 0.32, 0.4, -0.26, 0.26, 0.86, 0.9, '#c9cbcd', 9); },
  pool(M) { for (const [z, c] of [[0.1, '#3a8ad0'], [0.27, '#f0d040'], [0.44, '#3a8ad0']]) for (let i = 0; i < 22; i++) { const t = i / 22 * Math.PI * 2; mkBall(M, Math.cos(t) * 1.05, Math.sin(t) * 1.05, z, 0.16, c, 0.65, 9); } gwCyl(M, 'z', 0, 0, 0, 1, 0.02, 0.34, '#8fd0ea', '#8fd0ea', 9, 20); mkBall(M, 0.3, -0.3, 0.42, 0.11, '#f0c020'); mkBall(M, 0.36, -0.3, 0.55, 0.07, '#f0c020'); },
  grill(M) { gwBox(M, -0.24, 0.24, -0.36, 0.36, 0.1, 0.72, '#2a2a2c', 9); gwCyl(M, 'y', 0, 0, 0.78, 0.27, -0.38, 0.38, '#1b1b1d', '#2a2a2c', 9, 14); gwBox(M, 0.25, 0.3, -0.22, 0.22, 0.82, 0.86, '#c9cbcd', 9); gwBox(M, -0.2, 0.2, 0.38, 0.78, 0.7, 0.74, '#a8743f', 8); },
  wash(M) { for (const y of [-2.3, 2.3]) gwBox(M, -0.04, 0.04, y - 0.04, y + 0.04, 0, 2.05, '#b9bec2', 9); gwBox(M, -0.008, 0.008, -2.3, 2.3, 2.0, 2.016, '#e4e2da', 0);
    [[-2.05, 1.05, 1.0, '#e8e4da'], [-0.85, 0.5, 0.72, '#7a8a96'], [-0.2, 0.42, 0.5, '#c4302b'], [0.35, 1.2, 1.12, '#d9c8e0'], [1.7, 0.36, 0.7, '#2a3550']].forEach(([y, w, h, c]) => { for (let i = 0; i < 6; i++) { const a = y + w * i / 6, b = y + w * (i + 1) / 6, x = Math.sin(i * 1.9) * 0.03; gwBox(M, x - 0.008, x + 0.008, a, b, 2.0 - h, 2.0, tint(c, i % 2 ? -0.05 : 0.03), 0); } }); }
};
// A tarp thrown over it: the car's own heights on a grid, spread outward and let hang (blue, of course)
function mkTarp(e) {
  const M = gwMesh(), C = CARS[e.id], P = (C.shape || C.sideShape).parts.filter(p => !riderPart(p, C.shape || C.sideShape)), E = e.E, st = 0.16, pad = 0.42, nu = Math.ceil((E[1] - E[0] + pad * 2) / st), nv = Math.ceil((E[3] - E[2] + pad * 2) / st), U = i => E[0] - pad + i * st, V = j => E[2] - pad + j * st, W = nv + 1;
  let H = new Float32Array((nu + 1) * W); const rnd = seeded(77);
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { let z = 0; for (const p of P) if (p[1] - 0.1 < U(i) && p[2] + 0.1 > U(i) && p[3] - 0.1 < V(j) && p[4] + 0.1 > V(j)) z = Math.max(z, p[6] + 0.07); H[i * W + j] = z; }
  const T = H.slice(); for (let n = 0; n < 5; n++) { const G = H.slice(); for (let i = 1; i < nu; i++) for (let j = 1; j < nv; j++) { const k = i * W + j, m = (H[k - 1] + H[k + 1] + H[k - W] + H[k + W]) / 4; G[k] = Math.max(H[k], m * 0.985); } H = G; }
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const k = i * W + j; H[k] = Math.max(0.16 + rnd() * 0.05, H[k] + (T[k] ? rnd() * 0.03 : (rnd() - 0.5) * 0.04)); }
  const X = (i, j) => [e.ox + U(i), e.oy + V(j), H[i * W + j]], c = '#2f6fc0';
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    if (Math.max(H[i * W + j], H[(i + 1) * W + j], H[i * W + j + 1], H[(i + 1) * W + j + 1]) < 0.24) continue;
    const a = X(i, j), b = X(i + 1, j), d = X(i, j + 1), n = [-(b[2] - a[2]) / st, -(d[2] - a[2]) / st, 1], q = Math.hypot(...n); gwQuad(M, a, b, X(i + 1, j + 1), d, n.map(x => x / q), gwRgb(tint(c, (rnd() - 0.5) * 0.05)), 9);
  }
  return M;
}

// ---- Rust that shows: blisters along the sills and round the arches, most of them down one side, by the rust it really has.
// [{u, z, s: the side, r}], the same every time for a car. Laid on the skin itself (mkRustMesh)
function mkRust(l) {
  const id = rosterOf(l).body, C = CARS[id], sh = C.shape || C.sideShape; if (!dentable(id) || !(l.rust > 12)) return [];
  const rnd = seeded(mkSeed(l, 'rust')), ax = sh.axles, f = Math.max(...ax), b = Math.min(...ax), r = C.r || 0.3, worst = rnd() < 0.5 ? -1 : 1, out = [], n = Math.min(26, Math.round(l.rust / 3.4)), P = mkPanels(sh);
  for (let k = 0; k < n; k++) {
    const s = rnd() < 0.72 ? worst : -worst, arch = rnd() < 0.5, a = rnd() < 0.65 ? b : f, t = Math.PI * (0.06 + rnd() * 0.88), g = rnd(), up = rnd() * 0.12, size = rnd() * (0.5 + l.rust / 100);
    const u = arch ? a + Math.cos(t) * (r * 1.28 + g * 0.05) : b + r * 1.4 + g * Math.max(0.2, f - b - r * 2.8), here = P.filter(p => p[1] <= u && p[2] >= u); if (!here.length) continue;
    let z = arch ? r + Math.sin(t) * (r * 1.24 + g * 0.05) : Math.min(...here.map(p => p[5])) + 0.05 + up;   // (a sill is wherever this body ends: high on a truck)
    if (!here.some(p => p[5] <= z && p[6] >= z)) { const top = here.map(p => p[5]).filter(q => q > z).sort((x, y) => x - y)[0]; if (top === undefined || top - z > 0.35) continue; z = top + 0.04; }   // (over a tall truck's tire: up to the metal)
    out.push({u, z, s, r: (arch ? 0.035 : 0.03) + size * 0.065});
  }
  return out;
}
// The painted boxes that make up its sides (nothing narrow: bumper guards, mirrors, the dash)
const mkPanels = sh => { const L = sh.parts.filter(q => q[0] === 'p' || q[0] === 's'), W = Math.max(...L.map(q => q[4])); return L.filter(q => q[4] > W * 0.72 && q[3] < 0.1); };
function mkRustMesh(l, e) {
  const L = mkRust(l); if (!L.length) return null;
  const M = gwMesh(), rnd = seeded(mkSeed(l, 'blister')), C = CARS[e.id], sh = C.shape || C.sideShape, dz = (e.X && e.X.rideDz) || 0; let skin = null;
  if (e.smooth) { const Q = smoothLoft(smoothSpec(e.id)); skin = (u, z, s) => { const lo = Q.z0(u) + 0.015, hi = Q.zs(u); return z < lo - 0.09 || z > hi ? null : Math.abs(Q.side(u, Math.max(z, lo), s)[1]); }; }
  else { const P = mkPanels(sh); skin = (u, z) => { let v = 0; for (const p of P) if (p[1] <= u && p[2] >= u && p[5] <= z + 0.02 && p[6] >= z) v = Math.max(v, Math.abs(p[4])); return v || null; }; }
  for (const q of L) {
    const col = gwRgb(['#6e3f1c', '#8a4f22', '#5a3216'][Math.floor(rnd() * 3)]), n = 9, off = rnd() * 6, mid = skin(q.u, q.z, q.s); if (!mid) continue;
    const ring = k => Array.from({length: n}, (_, i) => { const t = i / n * Math.PI * 2, r = q.r * k * (0.72 + 0.4 * Math.abs(Math.sin(i * 2.3 + off))), u = q.u + Math.cos(t) * r * 1.35, z = q.z + Math.sin(t) * r, v = skin(u, z, q.s); return v && Math.abs(v - mid) < 0.12 && [e.ox + u, e.oy + q.s * (v + 0.007), z + dz]; });
    const c0 = [e.ox + q.u, e.oy + q.s * (mid + 0.008), q.z + dz], A = ring(0.62), B = ring(1.25), nrm = [0, q.s, 0], V = (p, a) => M.v.push(...p, ...nrm, col[0], col[1], col[2], a, 0);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (!A[i] || !A[j]) continue; V(c0, 0.97); V(A[i], 0.92); V(A[j], 0.92); if (!B[i] || !B[j]) continue; V(A[i], 0.92); V(B[i], 0); V(B[j], 0); V(A[i], 0.92); V(B[j], 0); V(A[j], 0.92); }
  }
  return M;
}

// ---- Under the hood, and the seats: built round the origin already turned, since the camera itself cannot look down
// (it only shifts the picture, so a steep look would smear). th: how far down it looks
function mkTurned(M, th, d) { const c = Math.cos(th), s = Math.sin(th), O = gwMesh(), v = M.v; for (let i = 0; i < v.length; i += 11) { const f = (x, z) => [x * c - z * s, x * s + z * c], [x, z] = f(v[i], v[i + 2]), [nx, nz] = f(v[i + 3], v[i + 5]); O.v.push(x + d, v[i + 1], z, nx, v[i + 4], nz, v[i + 6], v[i + 7], v[i + 8], v[i + 9], v[i + 10]); } return O; }
function mkEngineMesh(l) {   // (x: toward the windshield, as you stand at the bumper; its looks from the engine's own health and oil)
  const M = gwMesh(), r = rosterOf(l), C = CARS[r.body], E = l.fe ? ENGINES[l.fe] || C : C, rnd = seeded(mkSeed(l, 'engine')), y = l.year || r.year || 1990, paint = mixHex(paintOf(l), '#6b4226', l.rust / 100 * 0.6), n = E.cyl || C.cyl || 4, bad = clamp((90 - (l.nr ? 45 : l.engine)) / 80, 0, 1);
  const g = (c, k = 1) => mixHex(c, '#3a2e22', bad * 0.62 * k), box = (x0, x1, y0, y1, z0, z1, c, k = 9) => gwBox(M, x0, x1, y0, y1, z0, z1, c, k), tube = (pts, rr, c) => { for (let i = 1; i < pts.length; i++) { const N = Math.ceil(Math.hypot(...pts[i].map((q, a) => q - pts[i - 1][a])) / rr / 1.1); for (let j = 0; j < N; j++) { const k = j / N, p = pts[i - 1].map((q, a) => q + (pts[i][a] - q) * k); mkBall(M, ...p, rr, c, 1, 11); } } };
  box(-0.75, 0.75, -0.72, 0.72, -0.5, -0.45, '#17181a', 0); for (const s of [-1, 1]) { box(-0.8, 0.8, s > 0 ? 0.72 : -1.05, s > 0 ? 1.05 : -0.72, -0.5, 0.2, paint); mkCap(s); }
  function mkCap(s) { gwCyl(M, 'z', 0.35, s * 0.62, 0, 0.13, -0.3, 0.08, g('#4a4d52'), g('#6d7177'), 9, 16); gwCyl(M, 'z', 0.35, s * 0.62, 0, 0.035, 0.08, 0.11, g('#b9bec2'), g('#b9bec2'), 9, 8); }
  box(0.72, 0.8, -0.8, 0.8, -0.5, 0.14, g(paint, 0.6)); box(-0.82, -0.7, -0.6, 0.6, -0.5, 0.02, '#1b1c1e', 14); box(-0.88, -0.8, -0.9, 0.9, -0.1, 0.08, g(paint, 0.5));
  if (C.electric) { box(-0.45, 0.45, -0.42, 0.42, -0.4, -0.05, '#c9cdd1'); box(-0.3, 0.3, -0.3, 0.3, -0.05, 0.02, '#2a2c30'); tube([[-0.5, 0.5, 0], [-0.1, 0.56, 0.05], [0.4, 0.3, 0.05]], 0.035, '#e8701a'); tube([[-0.5, 0.4, 0], [-0.1, 0.46, 0.05], [0.4, 0.2, 0.05]], 0.035, '#e8701a'); }
  else {
    const vee = n >= 8 || n === 6 && !C.straight && C.drive !== 'RWD' || E.v6, flat = /boxer|flat/.test(String(E.voice || C.voice || '')), cross = C.drive === 'front' && !vee, old = y < 1987, L = Math.min(1.05, 0.2 + (vee ? n / 2 : n) * 0.135), alu = g('#a9adb2'), iron = g('#5a4a42'), valve = g(old ? ['#2f5d8f', '#d8701f', '#3a7a3c', '#c9cbcd'][Math.floor(rnd() * 4)] : '#8d9298');
    const at = (a0, a1, b0, b1, z0, z1, c, k) => cross ? box(b0, b1, a0, a1, z0, z1, c, k) : box(a0, a1, b0, b1, z0, z1, c, k);
    at(-L / 2, L / 2, -0.2, 0.2, -0.48, vee ? -0.16 : -0.1, iron);
    if (vee || flat) for (const s of [-1, 1]) { at(-L / 2, L / 2, s > 0 ? 0.18 : -0.36, s > 0 ? 0.36 : -0.18, flat ? -0.42 : -0.3, flat ? -0.22 : -0.08, valve); for (let i = 0; i < Math.ceil(n / 2); i++) { const a = -L / 2 + (i + 0.5) * L / Math.ceil(n / 2); at(a - 0.05, a + 0.05, s > 0 ? 0.36 : -0.44, s > 0 ? 0.44 : -0.36, -0.36, -0.28, g('#7a5236'), 9); tube(cross ? [[s * 0.3, a, -0.06], [s * 0.18, a * 0.8, 0], [0, 0.3, 0]] : [[a, s * 0.3, -0.06], [a * 0.8, s * 0.18, 0], [0.42, 0, 0]], 0.013, '#1b1b1d'); } }
    else { at(-L / 2, L / 2, -0.09, 0.09, -0.1, 0.02, valve); at(-L / 2 + 0.05, L / 2 - 0.05, -0.02, 0.02, 0.02, 0.035, tint(ckHexOf(valve), 0.15)); for (let i = 0; i < n; i++) { const a = -L / 2 + (i + 0.5) * L / n; at(a - 0.04, a + 0.04, 0.1, 0.32, -0.2, -0.12, alu); at(a - 0.04, a + 0.04, -0.3, -0.1, -0.3, -0.2, g('#7a5236')); tube(cross ? [[0, a, 0.03], [-0.07, a, 0.07], [-0.12, 0.45, 0]] : [[a, 0, 0.03], [a, -0.09, 0.06], [0.4, -0.2, 0]], 0.012, '#1b1b1d'); } }
    if (old) { gwCyl(M, 'z', 0, 0, 0, 0.23, 0.05, 0.14, g(vee ? '#c9cbcd' : '#2a2c30'), g(vee ? '#c9cbcd' : '#3a3d42'), 9, 24); gwCyl(M, 'z', 0, 0, 0, 0.025, 0.14, 0.17, '#c9cbcd', '#c9cbcd', 9, 8); } else if (y > 2003) { at(-L / 2, L / 2, -0.24, 0.24, 0.03, 0.09, '#232529', 0); at(-L / 4, L / 4, -0.05, 0.05, 0.09, 0.095, '#b9bec2', 9); } else at(-L / 3, L / 3, vee ? -0.13 : 0.2, vee ? 0.13 : 0.4, -0.08, 0.06, alu);
    box(-0.55, -0.2, 0.42, 0.68, -0.2, 0.02, g('#232529')); tube([[-0.4, 0.45, -0.06], [-0.2, 0.3, 0.02], [0, 0.1, 0.02]], 0.06, '#1f2023'); gwCyl(M, 'x', 0, 0, -0.22, 0.12, -0.68, -0.6, g('#8d9298'), '#2a2c30', 9, 16); tube([[-0.72, -0.35, -0.02], [-0.5, -0.3, 0.04], [-0.25, -0.1, 0]], 0.035, '#1c1d1f'); tube([[-0.62, 0.05, -0.12], [-0.6, 0.22, -0.3], [-0.6, -0.12, -0.34], [-0.62, 0.05, -0.12]], 0.018, '#141415');
    for (let i = 0; i < Math.round(bad * 26); i++) mkFlat(M, ...(q => [q[0], q[0] + 0.05 + rnd() * 0.12, q[1], q[1] + 0.05 + rnd() * 0.12])([-0.5 + rnd(), -0.6 + rnd() * 1.1]), -0.075 + rnd() * 0.004, rnd() < 0.5 ? '#1a120a' : '#3a2410', 9);   // (oil where it should not be)
  }
  const bx = -0.32; box(bx - 0.13, bx + 0.13, -0.66, -0.44, -0.26, -0.02, '#17181a', 0); box(bx - 0.125, bx + 0.125, -0.655, -0.445, -0.02, 0, C.electric ? '#2f6fd0' : '#c4302b', 0); for (const [q, c] of [[-0.08, '#c4302b'], [0.08, '#1b1b1d']]) gwCyl(M, 'z', bx + q, -0.55, 0, 0.022, 0, 0.035, c, '#b9bec2', 9, 8); tube([[bx - 0.08, -0.55, 0.03], [0.05, -0.62, -0.02], [0.3, -0.3, -0.2]], 0.014, '#c4302b');
  gwBox(M, 0.42, 0.62, -0.42, -0.2, -0.1, 0.06, '#e8e4cf', 9); gwCyl(M, 'z', 0.52, -0.31, 0, 0.04, 0.06, 0.09, '#1b1b1d', '#2a2a2c', 9, 10); gwBox(M, 0.45, 0.66, 0.2, 0.36, -0.08, 0.05, '#dfe6e8', 9); gwCyl(M, 'z', 0.55, 0.28, 0, 0.035, 0.05, 0.075, '#2f6fd0', '#2f6fd0', 9, 10);
  return M;
}
// The car's own cabin (cabinKit, 241), seen from the passenger's door: its flat faces, shaded already, with a wheel and dash
function mkCabinMesh(l) {
  const body = rosterOf(l).body, K = cabinKit(body); if (!K || !K.G) return null;
  const M = gwMesh(), G = K.G, ix = CARS[body].ix || {}, {ws, belt, hw} = G, E = G.eye, D = G.D || belt, dash = K.dashCol || ix.dash || '#1c1c1e', S = K.S, col = c => { const q = glsCol(c); return [q[0] / 255, q[1] / 255, q[2] / 255]; };
  for (const L of [K.shell, K.rear, K.dash, K.mid]) for (const f of L) { if (f.col.startsWith('rgba')) continue; const c = col(f.col), n = f.n || [0, 0, 1]; for (let i = 2; i < f.p.length; i++) gwTri(M, f.p[0], f.p[i - 1], f.p[i], n, c, 18); }
  gwBox(M, G.tail, ws + 0.1, -hw - 0.04, hw + 0.04, G.fz - 0.12, G.fz - 0.02, '#141416', 18);   // (under the carpet, or daylight shows along its edge)
  const box = (u0, u1, v0, v1, z0, z1, c) => { const h = ckHexOf(c); gwBox(M, u0, u1, v0, v1, z0, z1, {top: tint(h, 0.1), side: tint(h, -0.04), xn: h}, 18); };
  box(ws - 0.42, ws + 0.02, -hw, hw, belt - 0.42, belt + 0.03, dash); box(ws - 0.52, ws - 0.42, -hw, hw, belt - 0.75, belt - 0.42, ckT(dash, -0.2)); box(ws - 0.5, ws - 0.3, E.v - 0.24, E.v + 0.24, belt - 0.16, belt + 0.1, ckT(dash, -0.12));
  const wc = [ws - 0.62, E.v, belt - 0.08], a = 0.42, R = 0.19, P = (t, r) => [wc[0] + Math.sin(a) * Math.sin(t) * r, wc[1] + Math.cos(t) * r, wc[2] + Math.cos(a) * Math.sin(t) * r], w = ckHexOf(S.wheelCol || '#151517');
  for (let i = 0; i < 40; i++) mkBall(M, ...P(i / 40 * Math.PI * 2, R), 0.0165, tint(w, 0.05 + 0.08 * Math.sin(i / 40 * Math.PI * 2)), 1, 18);
  for (const t of S.wheel === 'three' ? [0, Math.PI, -Math.PI / 2] : [0.25, Math.PI - 0.25, -0.7, Math.PI + 0.7]) for (let k = 1; k < 9; k++) mkBall(M, ...P(t, R * k / 9), 0.014, tint(w, 0.03), 1, 18);
  mkBall(M, ...wc, 0.055, tint(w, 0.1), 0.8, 18); ckTubeTo(M, wc, [ws - 0.42, E.v, belt - 0.14], 0.03, w);
  return {M, G, wc};
}
function ckTubeTo(M, a, b, r, c) { for (let i = 0; i < 10; i++) mkBall(M, ...a.map((q, k) => q + (b[k] - q) * i / 9), r, c, 1, 18); }

// ---- The light: [sun direction, how strong, sky light, smooth bodies' light, the sky's two colors]
const MK_LIGHT = {
  day: {sun: [0.5, -0.55, 0.75], a: 1.45, sky: 0.62, tone: [1, 1, 1], k: 1, amb: [0.5, 0.16], c: [1, 0.97, 0.9], top: '#4f94d4', low: '#cfe4ef'},
  noon: {sun: [0.2, 0.35, 1], a: 1.6, sky: 0.6, tone: [1.04, 1.03, 1], k: 1.05, amb: [0.5, 0.18], c: [1, 0.98, 0.94], top: '#3f8ad8', low: '#d6e8f0'},
  gray: {sun: [0.1, 0.2, 1], a: 0.75, sky: 0.85, tone: [0.86, 0.88, 0.9], k: 0.55, amb: [0.6, 0.25], c: [0.9, 0.95, 1], top: '#a4adb5', low: '#d4d8da'},
  dusk: {sun: [0.85, -0.45, 0.24], a: 1.15, sky: 0.52, tone: [0.98, 0.82, 0.68], k: 0.95, amb: [0.5, 0.2], c: [1, 0.7, 0.42], top: '#5a5f92', low: '#f2a860'},
  dark: {sun: [0.3, 0.4, 1], a: 0.22, sky: 0.14, tone: [0.34, 0.36, 0.46], k: 0.4, amb: [0.5, 0.2], c: [0.6, 0.7, 1], top: '#141a2c', low: '#2c3346'},
  flash: {sun: null, a: 0, sky: 0, tone: [1, 0.99, 0.95], k: 1.15, amb: [0.16, 0.06], c: [1, 0.98, 0.93], top: '#04060a', low: '#0a0d14'}
};
// Where each view stands: the angle round the car from its nose, + to its right (the passenger's side)
const MK_VIEW = {frontR: 0.62, frontL: -0.62, front: 0, right: Math.PI / 2, left: -Math.PI / 2, rearR: Math.PI - 0.62, rearL: 0.62 - Math.PI, rear: Math.PI};

// ---- One photo. Returns a canvas, or null if the graphics chip cannot
function mkRender(l, t) {
  if (t.v in MK_CLOSE) return mkSpoil(MK_CLOSE[t.v](l, t), l, t);   // (drawn flat: the gauges, a tire, the dipstick)
  if (!gwInitGL()) return null;
  const real = SETTINGS.models === 'real' && smInit(), gl = GLT.gl, ss = LOWG() ? 1 : 1.75, w = Math.round(MK_W * ss), h = Math.round(MK_H * ss), junk = [];
  const up = M => { const g = M && gwUpload(M); if (g) junk.push(g); return g; };
  const Q = Object.assign({}, MK_LIGHT[t.fx.light] || MK_LIGHT.day), pitch = {dy: 0};
  let cam, R, sky = true;
  const look = (x, y, z, tx, ty, tz, lens) => { const d = Math.hypot(tx - x, ty - y) || 1e-3, F = w * lens; return {x, y, z, c: (tx - x) / d, s: (ty - y) / d, F, cx: w / 2 - (t.fx.panX || 0) * w, cy: h / 2 + (tz - z) / d * F - (t.fx.panY || 0) * h, w, h}; };
  try {
    if (t.v === 'engine' || t.v === 'seats') {
      sky = false; const eng = t.v === 'engine'; let M, lens = 0.95;
      if (eng) M = mkTurned(mkEngineMesh(l), 0.98, 1.62);
      else {
        const q = mkAs(l, () => mkCabinMesh(l)); if (!q) return null; sky = true;
        // from outside the open passenger's door, across its seat at the wheel and the dash
        const E = q.G.eye, W = [-0.2 + (t.j || 0) * 0.12, 0.25, -0.1], x = E.u + W[0], y = q.G.hw + W[1], z = q.G.top + W[2], T = [q.wc[0] + 0.1, q.wc[1] * 0.4, q.wc[2] - 0.12]; lens = 0.6;
        M = q.M; cam = look(x, y, z, ...T, lens);
      }
      cam = cam || look(0, 0, 0, 1, 0, 0, lens);
      R = {room: up(M), shade: null, cars: [], L: 0, W: 0, lights: [[cam.x, cam.y, cam.z + 0.6, 1.5, [1, 0.98, 0.94]], [cam.x + 0.9, cam.y - 1.1, cam.z + 1.4, 1.1, [1, 0.97, 0.9]]]};
      R.L = R.W = 1e4;
    } else {
      const S = mkScene(l, real), e = S.e, E = e.E, o = MK_O, hx = (E[1] - E[0]) / 2, uc = (E[0] + E[1]) / 2;
      const P = [E[0], E[1]].flatMap(u => [E[2], E[3]].flatMap(v => [0, E[4]].map(z => [e.ox + u, e.oy + v, z])));
      if (t.v === 'spot') {   // close up on a place on the car: t.p [u, v, z], t.n which way it faces
        const [u, v, z0] = t.p, z = z0 + ((e.X && e.X.rideDz) || 0), sl = t.slant === undefined ? 0.5 : t.slant, a = Math.atan2(t.n[1], t.n[0]) + sl, d = t.near || 1.5; cam = look(e.ox + u + Math.cos(a) * d, e.oy + v + Math.sin(a) * d, Math.max(0.3, z + (t.up === undefined ? 0.35 : t.up)), e.ox + u, e.oy + v, z, 0.95);
      } else {
        const a = (MK_VIEW[t.v] || 0) + (t.a || 0), z = t.z || Math.max(1.35, Math.min(1.62, E[4] + 0.35)), tz = E[4] * 0.45, lens = t.lens || 1.02; let d = 2;
        for (; d < S.room - 0.9; d += 0.2) { const c = look(o + Math.cos(a) * d, o + Math.sin(a) * d, z, o, o, tz, lens); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, ok = true;
          for (const p of P) { const dx = p[0] - c.x, dy = p[1] - c.y, f = dx * c.c + dy * c.s; if (f < 0.4) { ok = false; break; } const px = c.cx + c.F * (dy * c.c - dx * c.s) / f, py = c.cy - c.F * (p[2] - c.z) / f; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
          if (ok && x1 - x0 < w * 0.86 && y1 - y0 < h * 0.74) break; }
        if (CARS[e.b].shape && CARS[e.b].shape.bike) d *= 0.8;   // (a bike is thin inside the box measured round it)
        d *= t.dist || 1; cam = look(o + Math.cos(a) * d, o + Math.sin(a) * d, z, o, o, tz, lens); cam.d = d; cam.a = a;
      }
      const sun = Q.sun || [cam.x - o, cam.y - o, 0.35 * Math.hypot(cam.x - o, cam.y - o)], sl = Math.hypot(...sun), n = sun.map(q => q / sl), K = 3601, far = (d, a, c) => [o + d[0] * 200, o + d[1] * 200, d[2] * 200, a * K, c];
      const lights = Q.sun ? [far(n, Q.a, Q.c), far([0, 0, 1], Q.sky, [0.8, 0.9, 1]), far([-cam.c, -cam.s, 0.25], Q.sky * 0.95, [0.95, 0.97, 1])] : [[cam.x, cam.y, cam.z + 0.08, 1.5 + 0.075 * Math.min(12, cam.d || 1.5) ** 2 + 0.35 * (cam.d || 1.5), Q.c]];
      const cars = [], sh = gwMesh(); gwBlob(sh, e.bx[0] + 0.25, e.bx[1] - 0.25, e.bx[2] + 0.12, e.bx[3] - 0.12, 0.4, Q.sun ? 0.52 : 0.6, 0.02);
      if (Q.sun && Q.a > 0.9) { const k = Math.min(1.1, E[4] * 0.55 / n[2]); gwBlob(sh, e.bx[0] + 0.2 - Math.max(0, n[0]) * k, e.bx[1] - 0.2 - Math.min(0, n[0]) * k, e.bx[2] + 0.1 - Math.max(0, n[1]) * k, e.bx[3] - 0.1 - Math.min(0, n[1]) * k, 0.3, 0.3, 0.018); }
      if (t.tarp) cars.push({boxGpu: up(mkTarp(e))}); cars.push(e);
      if (t.prop && cam.d) { const m = gwMesh(), q = gwMesh(), k = {dog: 0.52, wash: 0.42, mower: 0.55, bike: 0.52}[t.prop] || 0.4, d = Math.max(1.7, cam.d * k), off = t.prop === 'wash' ? 0 : (t.off || 0) * d * 0.3, a = cam.a; MK_PROPS[t.prop](q); mkPut(m, q, cam.x - Math.cos(a) * d - Math.sin(a) * off, cam.y - Math.sin(a) * d + Math.cos(a) * off, t.prop === 'bike' || t.prop === 'mower' ? a + 1.2 : a + (t.off || 0) * 0.3); cars.push({boxGpu: up(m)}); }
      R = {room: S.room3d, shade: up(sh), cars, marks: t.tarp ? null : S.marks, lights, L: 2 * o, W: 2 * o, sun: {dir: n, k: Q.k, amb: Q.amb, tone: Q.tone}};
    }
    // Into the top left corner of the canvas (made larger if it must be; the room's next frame sizes it again)
    const cv = GLT.cv; if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
    gl.viewport(0, cv.height - h, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, cv.height - h, w, h); gl.colorMask(true, true, true, true); gl.depthMask(true);
    if (sky) gl.clearColor(0, 0, 0, 0); else gl.clearColor(0.04, 0.045, 0.05, 1); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gwPaint(cam, R);
    gl.disable(gl.SCISSOR_TEST);
    const out = document.createElement('canvas'), g = out.getContext('2d'), k = 1 / ss; out.width = MK_W; out.height = MK_H;
    if (sky) mkSky(g, Q, cam.cy * k, t);
    g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, w, h, 0, 0, MK_W, MK_H);
    return mkSpoil(out, l, t);
  } finally { if (!gl.isContextLost()) for (const q of junk) gl.deleteBuffer(q.b); }
}
// The car and its surroundings, kept while the photos of one listing are taken
function mkScene(l, real) {
  const key = mkLKey(l) + SETTINGS.models, S = MK.scene; if (S && S.key === key && S.gl === GLT.gl) return S;
  mkSceneFree();
  const e = gwCarEntry({car: l, x: MK_O, y: MK_O, h: 0}), hx = (e.E[1] - e.E[0]) / 2, room = hx + Math.max(8.5, hx * 2.1 + 3.4), up = M => M && M.v.length ? gwUpload(M) : null;
  if (real && smoothCapable(e.id)) e.smooth = smSafe(e.id + ':0', () => smBody(e.id, 0, true)) || null;
  if (!e.smooth) { const m = gwMesh(); gwCarBoxes(m, e); e.boxGpu = up(m); }
  let marks = null; try { marks = mkRustMesh(l, e); } catch (x) { console.warn('Rust on ' + e.id + ':', x && x.message); }
  return (MK.scene = {key, gl: GLT.gl, e, room, room3d: up(mkPlace(l, hx, room)), marks: up(marks)});
}
function mkSceneFree() { const S = MK.scene; MK.scene = null; if (S && S.gl === GLT.gl && !S.gl.isContextLost()) for (const g of [S.room3d, S.marks, S.e.boxGpu]) if (g) S.gl.deleteBuffer(g.b); }
// Do something with the game set up as if this car were being driven, then put everything back
function mkAs(l, fn) {
  const cfg = {...CFG}, was = [S, CAREER_CAR, ctx, SHOWCASE, GC.build, GC.pics], r = rosterOf(l), tank = tankFor(r.body);
  try {
    applyCarDefaults(r.body, l.fe || undefined);
    const box = l.fb || (CARS[r.body].box ?? FACTORY_BOX[r.body]); CFG.paint = mixHex(paintOf(l), '#6b4226', l.rust / 100 * 0.6); CFG.tank = tank;
    if (box && !l.fe) { CFG.auto = !isManualBox(box); CFG.dct = box === 'dct'; }
    CAREER_CAR = l; SHOWCASE = true; GC.build = {}; GC.pics = [];   // (SHOWCASE: always by daylight; the car's miles come from CAREER_CAR)
    S = {v: 0, rpm: 0, t: 1, gear: 0, agear: 1, fuel: tank * (l.fuelPct ?? 50) / 100, soc: (l.fuelPct ?? 50) / 100, temp: 40, engineOn: false, health: l.engine, odo: 0, steer: 0, ima: 0, boost: 0};
    return fn();
  } finally {
    [S, CAREER_CAR, ctx, SHOWCASE, GC.build, GC.pics] = was;
    for (const k in CFG) if (!(k in cfg)) delete CFG[k]; Object.assign(CFG, cfg);
  }
}

// ---- The sky behind it all, and what is far away
function mkSky(g, Q, y, t) {
  if (Q.back) { const s = g.createLinearGradient(0, 0, 0, MK_H); s.addColorStop(0, Q.top); s.addColorStop(1, Q.low); g.fillStyle = s; g.fillRect(0, 0, MK_W, MK_H); return; }   // (indoors)
  const rnd = seeded(((t.a || 0) * 1e4 | 0) + t.v.length * 77 + 5), s = g.createLinearGradient(0, Math.min(0, y - 380), 0, y); s.addColorStop(0, Q.top); s.addColorStop(1, Q.low); g.fillStyle = s; g.fillRect(0, 0, MK_W, MK_H);
  if (Q.a > 0.3) for (let i = 0; i < 5; i++) { const x = rnd() * MK_W, cy = y - 90 - rnd() * 190, k = 26 + rnd() * 50; g.fillStyle = `rgba(255,255,255,${(Q.a > 1 ? 0.2 : 0.1).toFixed(2)})`; for (let j = 0; j < 6; j++) { g.beginPath(); g.ellipse(x + (j - 2.5) * k * 0.6, cy - Math.sin(j) * k * 0.15, k * 0.62, k * 0.26, 0, 0, 7); g.fill(); } }
  g.fillStyle = mixHex(Q.low, '#4a6a3a', Q.a > 0.3 ? 0.75 : 0.35); g.fillRect(0, y - 1, MK_W, MK_H);   // (fields, out to the horizon)
  g.fillStyle = mixHex(Q.low, '#2f4a34', 0.62); g.beginPath(); g.moveTo(0, y + 2); let q = 12 + rnd() * 10; for (let x = 0; x <= MK_W; x += 16) { q = clamp(q + (rnd() - 0.5) * 9, 9, 34); g.quadraticCurveTo(x - 8, y - q - 5, x, y - q); } g.lineTo(MK_W, y + 2); g.fill();
}

// ---- The ways to spoil a photo (t.fx), in the order a camera would: aim, shake and focus, light, then what is on the lens
function mkSpoil(src, l, t) {
  if (!src) return null;
  const f = t.fx, W = MK_W, H = MK_H, rnd = seeded(mkSeed(l, 'fx' + t.v + (t.a || 0))), mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  let c = src;
  const step = fn => { const n = mk(), g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; fn(g); c = n; };
  if (f.tilt) step(g => { const k = 1 + Math.abs(Math.sin(f.tilt)) * 1.15; g.translate(W / 2, H / 2); g.rotate(f.tilt); g.scale(k, k); g.drawImage(c, -W / 2, -H / 2); });
  if (f.shake) step(g => { const n = 9; for (let i = 0; i < n; i++) { g.globalAlpha = 1 / (i + 1); const q = i / (n - 1) - 0.5; g.drawImage(c, q * f.shake * 60, Math.sin(q * 2.4) * f.shake * 16); } });
  if (f.blur) for (let n = 0; n < 2; n++) { const k = f.blur * (n ? 0.7 : 1), s = document.createElement('canvas'), q = s.getContext('2d'); s.width = Math.max(24, W / k); s.height = Math.max(18, H / k); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, s.width, s.height); step(g => g.drawImage(s, 0, 0, W, H)); }
  if (c === src) c = src;
  const g = c.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const wash = (op, fill) => { g.globalCompositeOperation = op; g.fillStyle = fill; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; };
  if (f.light === 'flash') { const q = g.createRadialGradient(W / 2, H * 0.52, W * 0.12, W / 2, H * 0.5, W * 0.66); q.addColorStop(0, 'rgba(255,250,235,0.14)'); q.addColorStop(0.5, 'rgba(0,0,0,0.05)'); q.addColorStop(1, 'rgba(0,0,8,0.8)'); g.fillStyle = q; g.fillRect(0, 0, W, H); const s = g.createRadialGradient(f.hot ? f.hot * W : W * 0.46, H * 0.5, 2, f.hot ? f.hot * W : W * 0.46, H * 0.5, 60); s.addColorStop(0, 'rgba(255,255,250,0.95)'); s.addColorStop(0.25, 'rgba(255,255,240,0.4)'); s.addColorStop(1, 'rgba(255,255,240,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = s; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  if (f.under) wash('multiply', `rgb(${[1, 1, 1.06].map(q => Math.round(255 * Math.min(1, (1 - f.under) * q))).join(',')})`);
  if (f.sun) {   // shot into the sun: everything washed out, rings across the frame
    const x = W * (0.2 + rnd() * 0.6), y = H * 0.1, q = g.createRadialGradient(x, y, 6, x, y, W * 0.95); q.addColorStop(0, 'rgba(255,255,245,1)'); q.addColorStop(0.1, 'rgba(255,250,225,0.92)'); q.addColorStop(0.5, 'rgba(255,240,200,0.4)'); q.addColorStop(1, 'rgba(255,235,190,0.2)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter'; for (const [k, r, col] of [[0.5, 34, '90,140,60'], [0.85, 20, '150,90,60'], [1.25, 54, '50,90,140'], [1.6, 26, '140,120,40']]) { g.fillStyle = `rgba(${col},0.4)`; g.beginPath(); g.arc(x + (W / 2 - x) * k, y + (H / 2 - y) * k, r, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over';
  }
  if (f.over) wash('screen', `rgba(255,252,240,${f.over})`);
  if (f.cast) wash('multiply', f.cast);
  if (f.window) {   // taken from indoors, through the window: the frame, the curtain and the room in the glass
    g.globalCompositeOperation = 'screen'; const q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, 'rgba(120,130,140,0.5)'); q.addColorStop(0.45, 'rgba(60,66,74,0.2)'); q.addColorStop(1, 'rgba(110,104,92,0.42)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,226,160,0.5)'; g.beginPath(); g.moveTo(W * 0.66, H * 0.2); g.lineTo(W * 0.82, H * 0.2); g.lineTo(W * 0.87, H * 0.36); g.lineTo(W * 0.61, H * 0.36); g.fill(); g.fillStyle = 'rgba(210,190,150,0.3)'; g.fillRect(W * 0.735, H * 0.36, 7, H * 0.4); g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#e9e5da'; g.fillRect(0, 0, W, 26); g.fillRect(0, 0, 30, H); g.fillRect(W * 0.47, 0, 22, H); g.fillStyle = '#c9c4b6'; g.fillRect(W * 0.47 + 18, 0, 4, H); g.fillRect(26, 0, 4, H); g.fillRect(0, 22, W, 4);
    for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#a5503e' : '#b8604c'; const x = W - 20 - i * 17; g.beginPath(); g.moveTo(x + 20, 0); g.lineTo(x, 0); g.quadraticCurveTo(x - 10 + i * 2, H * 0.6, x + 12 - i, H); g.lineTo(x + 32, H); g.fill(); }
  }
  if (f.smear) { g.globalCompositeOperation = 'screen'; for (let i = 0; i < 3; i++) { const x = W * (0.25 + rnd() * 0.5), y = H * (0.3 + rnd() * 0.4), q = g.createRadialGradient(x, y, 8, x, y, 130 + rnd() * 70); q.addColorStop(0, 'rgba(225,225,215,0.55)'); q.addColorStop(1, 'rgba(225,225,215,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); } g.globalCompositeOperation = 'source-over'; }
  if (f.thumb) {   // whoever is holding the camera is in the picture
    const skin = ckHexOf(s3Seller(l).skin || '#e8b890'), lit = f.light === 'flash' || f.light === 'day' || f.light === 'noon' ? 0 : -0.15, left = f.thumb < 0, k = Math.abs(f.thumb), x = left ? W * 0.02 : W * 0.98, y = H * (left ? 0.95 : 0.06), rr = W * 0.3 * k;
    g.save(); g.translate(x, y); g.rotate(left ? -0.75 : 2.35); g.scale(1.55, 1); const q = g.createRadialGradient(rr * 0.12, 0, rr * 0.25, 0, 0, rr); q.addColorStop(0, tint(skin, 0.06 + lit)); q.addColorStop(0.62, tint(skin, -0.06 + lit)); q.addColorStop(0.84, tint(skin, -0.24 + lit)); q.addColorStop(1, ckHexOf(tint(skin, -0.3 + lit)) + '00'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, rr, 0, 7); g.fill(); g.restore();
  }
  if (f.grain) { const n = 2600 * f.grain; for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.1)'; const q = 1 + rnd() * 2.5; g.fillRect(rnd() * W, rnd() * H, q, q); } }
  if (f.stamp) { g.font = '700 21px "Courier New",monospace'; g.textAlign = 'right'; g.shadowColor = '#ff5a00'; g.shadowBlur = 7; g.fillStyle = '#ffb04a'; g.fillText(f.stamp, W - 18, H - 18); }
  if (f.mark) { g.font = '700 15px Arial'; g.textAlign = 'right'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 3; g.fillStyle = 'rgba(255,255,255,0.72)'; g.fillText(f.mark, W - 14, H - 13); }   // (BidRun's name on its photos)
  g.restore(); return c;
}

// ---- Close-ups drawn flat, from the car's real figures: the gauges, a tire with a penny in it, the dipstick
const mkPaper = () => { const c = document.createElement('canvas'); c.width = MK_W; c.height = MK_H; return c; };
const MK_CLOSE = {
  gauges(l) {   // its own cluster (232), key off, with its real miles and what is in the tank
    const c = mkPaper(), g = c.getContext('2d'), bike = isBike(rosterOf(l).body), W = MK_W, H = MK_H, q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#3a3b3e'); q.addColorStop(0.24, '#232427'); q.addColorStop(1, '#0e0e10'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    return mkAs(l, () => {
      ctx = g;
      if (bike) { const G = GC_BIKES[CFG.body] || {}, one = !G.tach && !(CFG.gaugeMax > 9500); g.fillStyle = mkIsLot(l) ? '#aeb2b6' : '#5d8a4a'; g.fillRect(0, 0, W, H * 0.2); g.strokeStyle = '#1b1b1d'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, H * 0.5); g.quadraticCurveTo(W / 2, H * 0.98, W + 20, H * 0.5); g.stroke();
        gcSolo('speed', one ? W / 2 : W * 0.31, H * 0.46, one ? 180 : 138, {st: G.st || 'us10', max: G.mph || bikeDialTop()}); if (!one) gcSolo('tach', W * 0.69, H * 0.46, 138, {st: G.st || 'us10'});
        g.textAlign = 'center'; g.textBaseline = 'middle'; gcOdoDraw(one ? W / 2 : W * 0.31, H * 0.46 + (one ? 112 : 86), 24, {}, GC.pics[0].C); return c; }
      const bars = CARS[CFG.body].trikeTips; if ((CARS[CFG.body].ix || {}).digital) { digitalCluster(CARS[CFG.body].ix.digital, W / 2, H * 0.44, W * 0.94, W * 0.3); g.font = '700 19px "Courier New",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#9fd8c8'; g.fillText('ODO ' + l.miles.toLocaleString('en-US'), W / 2, H * 0.44 + W * 0.15 + 26); } else gcDraw(W / 2, H * 0.44, W * 0.94 / (gcBuild(CFG.body).line.l === 'semi' ? 3.6 : 3));
      if (bars) { g.strokeStyle = '#8c9196'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, H * 0.7); g.quadraticCurveTo(W / 2, H * 1.08, W + 20, H * 0.7); g.stroke(); return c; }   // (handlebars)
      g.strokeStyle = '#17181a'; g.lineWidth = 46; g.beginPath(); g.arc(W * 0.5, H * 1.72, W * 0.66, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.09)'; g.lineWidth = 7; g.beginPath(); g.arc(W * 0.5, H * 1.72, W * 0.675, Math.PI * 1.1, Math.PI * 1.9); g.stroke();   // (the top of the steering wheel)
      return c;
    });
  },
  tread(l) {   // the penny test: the less tread, the more of Lincoln you see
    const c = mkPaper(), g = c.getContext('2d'), v = treadOf(l) / 100, W = MK_W, H = MK_H, rnd = seeded(mkSeed(l, 'tread')); g.fillStyle = '#26262a'; g.fillRect(0, 0, W, H);
    const deep = 0.12 + v * 0.88, gap = 10 + 20 * deep, dark = mixHex('#2f2f33', '#050506', deep), xs = [0.19, 0.4, 0.6, 0.81];
    g.fillStyle = '#3a3a3f'; g.fillRect(W * 0.05, 0, W * 0.9, H);
    for (let y = -60; y < H + 40; y += 58) for (let i = 0; i < 5; i++) { const x0 = i ? W * xs[i - 1] : W * 0.05, x1 = i < 4 ? W * xs[i] : W * 0.95, q = (i % 2 ? 24 : -10); g.strokeStyle = dark; g.lineWidth = Math.max(1.5, gap * 0.42); g.beginPath(); g.moveTo(x0, y + q); g.lineTo(x1, y + q + (i % 2 ? 22 : -22)); g.stroke(); }
    for (const x of xs) { g.fillStyle = dark; g.fillRect(W * x - gap / 2, 0, gap, H); if (v < 0.45) { g.fillStyle = '#38383c'; g.fillRect(W * x - gap / 2, H * 0.24, gap, 16); g.fillRect(W * x - gap / 2, H * 0.86, gap, 16); } }   // (the wear bars, level with the rest once it is bald)
    if (v < 0.2) for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(160,160,150,0.5)'; g.lineWidth = 1.2; g.beginPath(); const x = W * (0.6 + rnd() * 0.32), y = rnd() * H; g.moveTo(x, y); g.lineTo(x + 14 + rnd() * 20, y + (rnd() - 0.5) * 18); g.stroke(); }
    const s = g.createLinearGradient(0, 0, W, 0); s.addColorStop(0, 'rgba(0,0,0,0.75)'); s.addColorStop(0.25, 'rgba(0,0,0,0)'); s.addColorStop(0.75, 'rgba(255,255,255,0.05)'); s.addColorStop(1, 'rgba(0,0,0,0.7)'); g.fillStyle = s; g.fillRect(0, 0, W, H);
    const px = W * xs[1], r = 92, base = H * 0.66, cy = base - r + 14 + deep * 78; g.save(); g.beginPath(); g.rect(0, 0, W, base); g.clip(); g.translate(px, cy); g.rotate(Math.PI);   // (head first into the groove, as it is done)
    g.fillStyle = '#7a4522'; g.beginPath(); g.arc(-3, -3, r, 0, 7); g.fill(); const q = g.createRadialGradient(30, 34, 8, 0, 0, r); q.addColorStop(0, '#e8a870'); q.addColorStop(1, '#a8622e'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r - 2, 0, 7); g.fill(); g.strokeStyle = '#8a4f24'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r - 8, 0, 7); g.stroke();
    g.fillStyle = '#8a4f24'; g.beginPath(); g.moveTo(-30, -46); g.quadraticCurveTo(-4, -72, 26, -52); g.lineTo(33, -30); g.lineTo(43, -8); g.lineTo(32, -4); g.lineTo(33, 8); g.lineTo(27, 12); g.quadraticCurveTo(28, 38, 6, 34); g.lineTo(2, 44); g.quadraticCurveTo(34, 56, 42, 74); g.quadraticCurveTo(0, 96, -52, 66); g.quadraticCurveTo(-34, 44, -30, 20); g.quadraticCurveTo(-46, -16, -30, -46); g.fill();
    g.font = '700 11px Georgia,serif'; g.textAlign = 'center'; g.fillText('LIBERTY', -56, 4); g.fillText('1996', 60, 40); g.restore();
    g.fillStyle = dark; g.fillRect(px - gap / 2, base, gap, 30);
    return c;
  },
  dipstick(l) {
    const c = mkPaper(), g = c.getContext('2d'), v = clamp(l.oil / 60, 0, 1), W = MK_W, H = MK_H, rnd = seeded(mkSeed(l, 'dip')), oil = v > 0.5 ? mixHex('#7a4a14', '#d89a2c', (v - 0.5) * 2) : mixHex('#0c0907', '#7a4a14', v * 2);
    g.fillStyle = '#4a4640'; g.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '20,18,16' : '120,116,108'},0.16)`; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 40 + rnd() * 120, 20 + rnd() * 60, rnd() * 3, 0, 7); g.fill(); }
    g.save(); g.translate(W * 0.5, H * 0.54); g.rotate(-0.12);   // a rag, and what came off the stick
    for (const [k, col] of [[1, '#b9b2a2'], [0.93, '#d9d3c4']]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 26; i++) { const t = i / 26 * Math.PI * 2, q = 1 + 0.07 * Math.sin(i * 2.7) + 0.05 * Math.sin(i * 5.1); g.lineTo(Math.sign(Math.cos(t)) * Math.pow(Math.abs(Math.cos(t)), 0.55) * 270 * q * k, Math.sign(Math.sin(t)) * Math.pow(Math.abs(Math.sin(t)), 0.55) * 160 * q * k); } g.fill(); }
    g.strokeStyle = 'rgba(120,110,95,0.4)'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-230 + i * 70, -130); g.quadraticCurveTo(-200 + i * 66, 0, -240 + i * 80, 130); g.stroke(); }
    for (let i = 0; i < 5; i++) { const x = -150 + rnd() * 300, y = 40 + rnd() * 70, q = g.createRadialGradient(x, y, 4, x, y, 34 + rnd() * 34); q.addColorStop(0, oil + 'dd'); q.addColorStop(0.7, oil + '88'); q.addColorStop(1, oil + '00'); g.fillStyle = q; g.fillRect(-280, -170, 560, 340); }
    g.fillStyle = '#2a2826'; g.fillRect(-W, -24, W * 1.62, 22); g.fillStyle = '#b9bec2'; g.fillRect(-W, -30, W * 1.62, 22); g.fillStyle = '#e4e8ea'; g.fillRect(-W, -30, W * 1.62, 5); g.fillStyle = oil; g.fillRect(20, -31, W * 0.62 - 20, 24); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(24, -28, W * 0.62 - 40, 4);
    g.fillStyle = '#3a3d40'; for (const x of [70, 232]) { g.beginPath(); g.arc(x, -19, 4.5, 0, 7); g.fill(); } g.font = '700 14px Arial'; g.fillText('L', 50, -14); g.fillText('F', 244, -14); if (v < 0.35) { g.fillStyle = oil; g.beginPath(); g.ellipse(200, 2, 13, 20, 0, 0, 7); g.ellipse(300, -2, 9, 12, 0, 0, 7); g.fill(); }
    g.restore(); return c;
  }
};

// ---- Taking them: one at a time on a timer, whichever the page needs that is in sight first
function mkSoon() { if (!MK.timer) MK.timer = setTimeout(mkWork, 20); }
function mkWork() {
  MK.timer = 0;
  const L = SM3.pc && CAREER && [...document.querySelectorAll('#s3pc img[data-mk]:not([src])')]; if (!L || !L.length) { mkSceneFree(); return; }
  const body = document.querySelector('#s3pc .pc-body').getBoundingClientRect(), seen = L.map(im => { const r = im.getBoundingClientRect(); return [im, (r.bottom > body.top && r.top < body.bottom ? 0 : 1000 + r.top) + (im.dataset.big ? -500 : 0)]; }).sort((a, b) => a[1] - b[1]);
  const im = seen[0][0], [i, k] = im.dataset.mk.split('.').map(Number), l = mkLots()[i];
  let url = l && MK.pics.get(mkPicKey(l, k));
  if (l && !url) {
    const t0 = performance.now(), key = mkPicKey(l, k); let c = null;
    try { c = mkRender(l, mkShoot(l).shots[k]); } catch (e) { console.warn('Photo of ' + l.id + ' failed:', e && e.message); }
    const q = c && (mkShoot(l).shots[k].fx.jpg || 0.82); url = c ? c.toDataURL('image/jpeg', q) : 'x';   // ('x': it could not be taken)
    MK.pics.set(key, url); while (MK.pics.size > MK_MAX) MK.pics.delete(MK.pics.keys().next().value);   // (the oldest go first)
    MK.ms.push(performance.now() - t0); if (MK.ms.length > 60) MK.ms.shift(); if (!c) MK.bad++;
  }
  for (const e of L) if (e.dataset.mk === im.dataset.mk) { if (url && url !== 'x') e.src = url; else mkFail(e, l); }
  mkSoon();
}
// No photo could be made (no WebGL): the old drawing, seen from the side, as the career's market has it
function mkFail(im, l) { const d = document.createElement('div'); d.className = 'mk-drawn'; if (l) d.innerHTML = marketPhoto(l, rosterOf(l)); im.replaceWith(d); }
