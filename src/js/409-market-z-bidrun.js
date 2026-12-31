/* ---------- BidRun Auctions: its photos, its catalog and its pages ---------- */
// The auction site on the garage computer. It takes its photos with the Marketplace's camera (409-market-photos.js) and
// shares its gallery (409-market-page.js), but it is a different kind of place (the user, 2026-12-31: "same thing with
// bidrun, but those will generally be better listings"): BidRun sends a photographer, who walks all the way round the car
// in a studio, a showroom or somewhere pretty, and writes it up properly. About one lot in seven comes with its owner's
// own photos: fewer, in a plain garage, a little crooked, but never useless.
//   brShoot(a)   a lot's photo set and write-up, in mkShoot's form. From the lot's own numbers and dice of its own, so
//                nothing is saved and auctions already open in older saves have it too. The bidding is in 408-story-mode.js
// Every lot is like new, so there is nothing to hide; what the photos leave out is still printed.
const mkIsLot = l => l.endDay !== undefined;
const mkSpotOf = l => mkIsLot(l) ? brHow(l).spot : l.ad.spot;

// ---- Where BidRun photographs: each builds its place round the car, like mkPlace. W: the wall all the way round, out of the camera's way
Object.assign(MK_LIGHT, {
  studio: {sun: [0.35, -0.3, 1], a: 0.89, sky: 1, tone: [1.08, 1.08, 1.09], k: 0.95, amb: [0.7, 0.36], c: [1, 0.99, 0.97], top: '#b9bdc2', low: '#e4e6e8', back: 1},
  show: {sun: [0.45, 0.4, 1], a: 1.4, sky: 0.62, tone: [1.05, 1.0, 0.93], k: 1.05, amb: [0.42, 0.18], c: [1, 0.94, 0.84], top: '#1c1a20', low: '#38323a', back: 1},
  soft: {sun: [0.7, -0.5, 0.55], a: 1.3, sky: 0.66, tone: [1.05, 1.0, 0.93], k: 1, amb: [0.52, 0.2], c: [1, 0.93, 0.8], top: '#6aa4d8', low: '#f4e6cc'},
  bay: {sun: [0.2, 0.2, 1], a: 0.8, sky: 0.6, tone: [0.92, 0.93, 0.9], k: 0.6, amb: [0.55, 0.22], c: [0.96, 1, 0.94], top: '#6f7270', low: '#8c8f8c', back: 1}
});
// The sweep of a photo studio: floor running up into a wall in one curve, right round. fold: hung cloth instead
function brSweep(M, R, floor, wall, fold = 0) {
  const o = MK_O, n = 96, r = fold ? 0.2 : 2.2, f = gwRgb(floor), w = gwRgb(wall), prof = [[0, 0, 0, 1], [R - r, 0, 0, 1]]; for (let i = 1; i <= 7; i++) { const t = i / 7 * Math.PI / 2; prof.push([R - r + Math.sin(t) * r, r - Math.cos(t) * r, -Math.sin(t), Math.cos(t)]); } prof.push([R, 14, -1, 0]);
  const P = (i, p) => { const t = i / n * Math.PI * 2, q = fold && p[1] > 0.1 ? Math.sin(i * Math.PI / 2) * fold : 0; return [[o + Math.cos(t) * (p[0] + q), o + Math.sin(t) * (p[0] + q), p[1]], [Math.cos(t) * p[2] - Math.sin(t) * q * 2.5, Math.sin(t) * p[2] + Math.cos(t) * q * 2.5, p[3]]]; };
  const V = ([p, m], h) => { const k = clamp(h / r, 0, 1); M.v.push(...p, ...m, f[0] + (w[0] - f[0]) * k, f[1] + (w[1] - f[1]) * k, f[2] + (w[2] - f[2]) * k, 1, 0); };
  for (let i = 0; i < n; i++) for (let j = 1; j < prof.length; j++) { const A = prof[j - 1], B = prof[j], a = P(i, A), b = P(i + 1, A), c = P(i + 1, B), d = P(i, B); V(a, A[1]); V(b, A[1]); V(c, B[1]); V(a, A[1]); V(c, B[1]); V(d, B[1]); }
}
const BR_PLACES = {
  studio(M, hx, room) { brSweep(M, room + 1.2, '#c9ccd0', '#d6d9dc'); },
  show(M, hx, room) {   // a dark showroom: a low round stage, curtains, brass posts and a rope at the back
    const o = MK_O, R = hx + 1.1, n = 64; brSweep(M, room + 1.2, '#3a3538', '#6e2430', 0.14);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, p = (t, z, k = R) => [o + Math.cos(t) * k, o + Math.sin(t) * k, z]; gwTri(M, [o, o, 0.004], p(a, 0.004), p(b, 0.004), [0, 0, 1], gwRgb('#8a8486'), 0); gwQuad(M, p(a, 0.006), p(b, 0.006), p(b, 0.006, R + 0.09), p(a, 0.006, R + 0.09), [0, 0, 1], gwRgb('#c9a24a'), 9); }
    for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2 + 0.22, q = room + 0.2, x = o + Math.cos(t) * q, y = o + Math.sin(t) * q, u = t + Math.PI / 7; gwCyl(M, 'z', x, y, 0, 0.16, 0, 0.03, '#a8842e', '#d9b45a', 9, 14); gwCyl(M, 'z', x, y, 0, 0.025, 0.03, 0.95, '#d9b45a', '#d9b45a', 9, 8); mkBall(M, x, y, 0.98, 0.05, '#e8c870', 1, 9); for (let k = 1; k < 16; k++) { const m = k / 16; mkBall(M, x + (o + Math.cos(u) * q - x) * m, y + (o + Math.sin(u) * q - y) * m, 0.86 - Math.sin(m * Math.PI) * 0.22, 0.024, '#8a1f2c', 1, 9); } }
  },
  estate(M, hx, room) {   // a gravel court before a big stone house, everything clipped
    const o = MK_O, B = -room - 1, box = (x0, x1, y0, y1, z0, z1, c, k) => gwBox(M, o + x0, o + x1, o + y0, o + y1, z0, z1, c, k), flat = (x0, x1, y0, y1, z, c, k) => mkFlat(M, o + x0, o + x1, o + y0, o + y1, z, c, k), win = (y, z) => { box(B, B + 0.06, y - 0.62, y + 0.62, z, z + 1.7, '#f0ece2', 0); box(B + 0.06, B + 0.08, y - 0.5, y + 0.5, z + 0.1, z + 1.6, '#34424e', 9); box(B + 0.08, B + 0.09, y - 0.03, y + 0.03, z + 0.1, z + 1.6, '#f0ece2', 0); };
    flat(-70, 70, -70, 70, 0, '#5f9440', 19); flat(-room - 1, hx + 9, -7.5, 7.5, 0.01, '#c9bda2', 20); flat(hx + 9, 70, -2.6, 2.6, 0.01, '#c9bda2', 20);
    box(B - 10, B, -13, 13, 0, 6.6, '#cfc4ae', 3); mkRoof(M, o + B - 10, o + B, o - 13, o + 13, 6.6, 3, '#4a4e56', 'y'); for (const y of [-10.5, -7.5, -4.5, 4.5, 7.5, 10.5]) { win(y, 0.9); win(y, 3.9); } win(-1.6, 3.9); win(1.6, 3.9); box(B, B + 0.1, -0.75, 0.75, 0.3, 2.7, '#1f3a2c', 8); box(B, B + 1.8, -2, 2, 0, 0.3, '#d9d2c2', 0); for (const y of [-1.7, 1.7]) gwCyl(M, 'z', o + B + 1.5, o + y, 0, 0.17, 0.3, 3, '#ece6d8', '#ece6d8', 0, 14); box(B, B + 1.9, -2.1, 2.1, 3, 3.35, '#ece6d8', 0);
    for (const s of [-1, 1]) { box(-room + 1, hx + 8, s > 0 ? 8.6 : -9.6, s > 0 ? 9.6 : -8.6, 0, 1.05, {side: '#3f6a30', top: '#4f7d3a'}, 19); for (let x = -room + 2.4; x < hx + 9; x += 4.6) { gwCyl(M, 'z', o + x, o + s * 12, 0, 0.6, 0, 1.2, '#3a6430', '#3a6430', 0, 12); for (let k = 0; k < 6; k++) gwCyl(M, 'z', o + x, o + s * 12, 0, 0.72 * (1 - k / 7), 0.6 + k * 0.62, 1.4 + k * 0.62, tint('#3f6a34', k * 0.02), '#4a7a3c', 0, 12); } }
    for (const y of [-5.5, 5.5]) { box(B + 0.6, B + 1.5, y - 0.45, y + 0.45, 0, 0.7, '#d9d2c2', 0); mkBall(M, o + B + 1.05, o + y, 1.15, 0.55, '#44723a'); }
    for (const [x, y] of [[hx + 24, 16], [hx + 28, -15], [hx + 36, 8], [hx + 34, -30], [hx + 30, 32], [-8, 24], [-20, 26], [-6, -25], [-18, -27]]) mkTree(M, o + x, o + y, 3, 8, '#4a7a38');
  },
  overlook(M, hx, room) {   // a paved lookout: a low stone wall, and the hills past it
    const o = MK_O; mkFlat(M, o - 70, o + 70, o - 70, o + 70, -0.02, '#6d9048', 19); mkFlat(M, o - room - 1, o + 60, o - 9, o + 9, 0, '#66686c', 21); for (const y of [-8.6, 8.6]) mkFlat(M, o - room, o + 60, o + y - 0.06, o + y + 0.06, 0.008, '#e8e4d8', 0);
    const wall = (x0, x1, y0, y1) => { gwBox(M, o + x0, o + x1, o + y0, o + y1, 0, 0.72, '#a39c8e', 3); gwBox(M, o + x0 - 0.05, o + x1 + 0.05, o + y0 - 0.05, o + y1 + 0.05, 0.72, 0.84, '#c4bdae', 0); }; wall(-room - 1.6, -room - 1.1, -10.2, 10.2); wall(-room - 1.1, 40, 9.7, 10.2); wall(-room - 1.1, 40, -10.2, -9.7);
    for (const [x, y, r, h, c] of [[-34, 6, 16, 11, '#7f9a74'], [-46, -26, 22, 15, '#8ba488'], [-44, 34, 20, 13, '#93aa94'], [-14, 46, 20, 9, '#7f9a74'], [22, 52, 24, 12, '#8ba488'], [-10, -48, 20, 10, '#86a07e'], [28, -50, 24, 13, '#93aa94']]) mkBall(M, o + x, o + y, -1, r, c, h / r);
    for (const [x, y] of [[-room - 5, 7], [-room - 7, 11], [8, 14], [-4, 15], [2, -14], [-9, -15.5]]) mkTree(M, o + x, o + y, 1.8, 5.4, '#4f7d44');
  },
  bay(M, hx, room) {   // its owner's own garage: clean, plain, a bench along the wall
    const o = MK_O, B = -room - 1, F = room + 1, S = 7.6 + Math.max(0, hx - 2.4) * 1.4, box = (x0, x1, y0, y1, z0, z1, c, k) => gwBox(M, o + x0, o + x1, o + y0, o + y1, z0, z1, c, k); mkFlat(M, o + B, o + F, o - room - 1, o + room + 1, 0, '#a5a6a4', 1);
    for (const [a, b, c, d] of [[B - 0.2, B, -room - 1, room + 1], [F, F + 0.2, -room - 1, room + 1], [B, F, room + 1, room + 1.2], [B, F, -room - 1.2, -room - 1]]) box(a, b, c, d, 0, 11, '#c4c6c0', 0);
    box(F - 0.08, F, -2.6, 2.6, 0, 2.8, '#e4e2da', 7); box(B, B + 0.7, -5, -0.6, 0.82, 0.9, '#a8743f', 8); for (const y of [-4.9, -0.75]) box(B, B + 0.6, y, y + 0.12, 0, 0.82, '#8a5f34', 8); box(B, B + 0.04, -4.8, -0.8, 1.2, 2.2, '#8a6a48', 8); box(B, B + 0.6, 1.4, 2.6, 0, 1.5, '#b32a22', 9); for (let i = 1; i < 6; i++) box(B + 0.6, B + 0.62, 1.45, 2.55, i * 0.25, i * 0.25 + 0.02, '#d9dcdf', 9);
    for (let i = 0; i < 4; i++) gwCyl(M, 'z', o + B + 0.7, o + 4, 0, 0.32, i * 0.22, i * 0.22 + 0.2, '#1d1c1b', '#2a2928', 11, 16);
  }
};
// How a lot was photographed: q (0 to 1), where, by whom
const brHow = a => { const rnd = seeded(mkSeed(a, 'bidrun')), own = rnd() < 0.15, k = rnd(), q = own ? 0.45 + rnd() * 0.15 : 0.82 + rnd() * 0.18; return {q, own, spot: own ? 'bay' : /barn/i.test(a.note) ? 'mfarm' : k < 0.45 ? 'studio' : k < 0.68 ? 'show' : k < 0.86 ? 'estate' : 'overlook'}; };
const BR_LIGHT = {studio: 'studio', show: 'show', estate: 'soft', overlook: 'soft', mfarm: 'soft', bay: 'bay'};
const brLot = a => 'Lot ' + String(a.key || mkSeed(a, 'lot') % 900 + 100).replace(/^(\d+)-(\d+)$/, (m, d, k) => +d * 100 + +k);

function brShoot(a) {
  const how = brHow(a), rnd = seeded(mkSeed(a, 'brshoot')), is = mkIs(a), id = rosterOf(a).body, sh = is.C.shape || is.C.sideShape, E = gwExtent(id), r = is.C.r || 0.3, shots = [], light = BR_LIGHT[how.spot], lot = brLot(a), s = rnd() < 0.5 ? 1 : -1, half = Math.max(Math.abs(E[2]), E[3]) * 0.93;
  const add = (v, cap, o = {}) => { const t = {v, a: 0, dist: 1, z: 1.12 + rnd() * 0.1, lens: 1.25, cap, j: rnd() - 0.5, ...o, fx: {light, jpg: 0.88, mark: how.own ? '' : 'BIDRUN  ' + lot.toUpperCase(), ...(o.fx || {})}}; if (how.own) { t.lens = 1.02; t.z = 1.45; t.a = v in MK_VIEW ? (rnd() - 0.5) * 0.2 : 0; if (rnd() < 0.5) t.fx.tilt = (rnd() - 0.5) * 0.12; } shots.push(t); };
  const spot = (what, cap, p, n, o) => add('spot', cap, {p, n, what, ...o}), side = q => mkSideName(a, q), ax = sh.axles, F = q => q > 0 ? 'R' : 'L', cap = (t, plain) => how.own ? plain : t;
  add('front' + F(s), cap(`Front three-quarter, ${side(s)}`, 'The front'));
  if (how.own) { add('rear' + F(-s), 'The back'); add(s > 0 ? 'right' : 'left', 'The side'); if (rnd() < 0.6) add('front', 'Head on'); }
  else for (const [v, t] of [[s > 0 ? 'right' : 'left', `Profile, ${side(s)}`], ['rear' + F(s), `Rear three-quarter, ${side(s)}`], ['rear', 'Rear'], ['rear' + F(-s), `Rear three-quarter, ${side(-s)}`], [s > 0 ? 'left' : 'right', `Profile, ${side(-s)}`], ['front' + F(-s), `Front three-quarter, ${side(-s)}`], ['front', 'Front']]) if (how.q > 0.88 || !/^Rear three.*/.test(t) || v.endsWith(F(-s))) add(v, t);
  if (is.bike) spot('motor', cap('Engine', 'Engine'), [(ax[0] + ax[1]) / 2, s * 0.12, 0.42], [0, s], {near: 1.25, slant: 0.25, up: 0.2}); else { add('engine', cap(is.elec ? 'Under the hood' : 'Engine bay', 'Under the hood')); if (mkHasCabin(id)) add('seats', cap('Interior', 'Inside')); }
  add('gauges', cap(`Instruments, showing ${a.miles.toLocaleString('en-US')} miles`, 'The miles'));
  if (!how.own) {
    // details: a wheel, a headlight, a taillight, the tires, the oil, the papers its note speaks of
    spot('wheel', 'Front wheel', [Math.max(...ax), is.bike ? 0 : s * half, r], [0, s], {near: 1.25, slant: -s * 0.3, up: 0.12});
    const lamp = (kinds, end) => sh.parts.filter(p => kinds.includes(p[0]) && Math.sign((p[1] + p[2]) / 2) === end).sort((x, y) => s * (y[3] + y[4]) - s * (x[3] + x[4]))[0], hl = lamp(['hl', 'pl'], 1), tl = lamp(['tl'], -1);
    if (hl) spot('lamp', 'Headlight', [hl[2], (hl[3] + hl[4]) / 2, (hl[5] + hl[6]) / 2], [1, 0], {near: 1.05, slant: s * 0.55, up: 0.18}); if (tl && how.q > 0.86) spot('lamp', 'Taillight', [tl[1], (tl[3] + tl[4]) / 2, (tl[5] + tl[6]) / 2], [-1, 0], {near: 1.05, slant: -s * 0.55, up: 0.18});
    add('tread', `Tire tread, about ${treadOf(a)}% left`); if (!is.elec && how.q > 0.9) add('dipstick', 'Engine oil'); if (brPaper(a)) add('papers', brPaper(a)[1]);
  }
  const title = mkName(a), S = {q: how.q, own: how.own, shots, miss: mkMissing(a, shots, is), title, lot}; brWords(a, S, how, is); return S;
}
const brPaper = a => /sticker/i.test(a.note) ? ['sticker', 'The window sticker, still in the glovebox'] : /binder|service/i.test(a.note) ? ['binder', 'The service records'] : /books and keys/i.test(a.note) ? ['books', 'Owner\'s manual and keys'] : null;

// ---- The write-up: facts only, from its own numbers, in the same order for every lot
function brWords(a, S, how, is) {
  const r = rosterOf(a), n = x => x.toLocaleString('en-US'), few = a.miles < 15000 ? 'Only ' : '';
  S.high = [`${few}${n(a.miles)} miles`, `${r.hp} hp, ${r.drive}`, a.body >= 97 ? 'Body as good as they come' : 'Straight, clean body'].concat(is.elec ? [] : a.rust ? [] : ['No rust']);
  const cond = `The engine rates ${a.engine} out of 100 and the body ${a.body}. ${a.rust ? `Rust: ${a.rust}%.` : 'No rust was found.'}`;
  S.text = how.own ? [['About this lot', a.note], ['Photos', 'Supplied by the owner. Our photographer could not get there in time for this one.'], ['Condition', cond]]
    : [['About this lot', `${a.note} This ${mkName(a)} shows ${n(a.miles)} miles and comes with its original ${r.hp} hp ${is.elec ? 'motor' : 'engine'}.`], ['Condition', `${cond} The tires have about ${treadOf(a)}% of their tread${is.elec ? '' : a.oil >= 90 ? ', and the oil is fresh' : ', and the oil is clean'}. Nothing needs doing before you drive it.`], ['Delivery', 'BidRun delivers it to the winner the night the auction closes.']];
}

// The papers a lot comes with, on a green baize table
MK_CLOSE.papers = l => {
  const c = mkPaper(), g = c.getContext('2d'), W = MK_W, H = MK_H, k = (brPaper(l) || ['books'])[0], r = rosterOf(l), col = ckHexOf(paintOf(l)), rnd = seeded(mkSeed(l, 'papers')), q = g.createRadialGradient(W * 0.4, H * 0.3, 40, W / 2, H / 2, W * 0.75); q.addColorStop(0, '#3a6a50'); q.addColorStop(1, '#17352a'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  const sheet = (x, y, w, h, a, fill, fn) => { g.save(); g.translate(x, y); g.rotate(a); g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.fillStyle = fill; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = 'transparent'; g.translate(-w / 2, -h / 2); fn(w, h); g.restore(); }, fit = (t, x, y, w, px, f = 'Arial') => { do g.font = `700 ${px}px ${f}`; while (g.measureText(t).width > w && --px > 9); g.fillText(t, x, y); }, lines = (x, y, w, n, dy, c2) => { g.fillStyle = c2; for (let i = 0; i < n; i++) g.fillRect(x, y + i * dy, w * (0.55 + rnd() * 0.45), 3); };
  const keys = (x, y) => { g.save(); g.translate(x, y); g.lineWidth = 5; g.strokeStyle = '#c9ccd0'; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.stroke(); for (const a of [0.5, 1.15]) { g.save(); g.rotate(a); g.fillStyle = a < 1 ? '#c9ccd0' : '#b9a05a'; g.beginPath(); g.arc(42, 0, 19, 0, 7); g.fill(); g.fillRect(56, -6, 62, 12); for (let i = 0; i < 5; i++) g.fillRect(74 + i * 9, 5, 5, 4 + (i * 7) % 5); g.fillStyle = '#17352a'; g.beginPath(); g.arc(34, 0, 5, 0, 7); g.fill(); g.restore(); } g.restore(); };
  g.textBaseline = 'alphabetic'; g.textAlign = 'left'; const name = mkName(l);
  if (k === 'sticker') sheet(W * 0.5, H * 0.52, 400, 420, -0.05, '#f7f5ee', (w, h) => { g.fillStyle = '#1f3f7a'; g.fillRect(0, 0, w, 62); g.fillStyle = '#fff'; fit(name, 18, 40, w - 36, 25); g.fillStyle = '#1b1b1d'; fit('STANDARD EQUIPMENT', 18, 94, 300, 15); lines(18, 108, w * 0.62, 9, 15, '#9a9a9a'); g.fillStyle = '#1b1b1d'; fit(`${r.hp} HP   ${r.drive}`, 18, 272, 300, 20); lines(18, 290, w * 0.5, 4, 15, '#9a9a9a'); g.strokeStyle = '#1b1b1d'; g.lineWidth = 2; g.strokeRect(w - 128, 100, 110, 84); g.fillStyle = col; g.fillRect(w - 118, 128, 90, 46); g.fillStyle = '#1b1b1d'; fit('COLOR', w - 118, 120, 90, 12); if (l.year > 1980) for (let i = 0; i < 38; i++) g.fillRect(w - 150 + i * 3.4, h - 60, 1 + rnd() * 2, 40); });
  else if (k === 'binder') { sheet(W * 0.44, H * 0.52, 420, 370, -0.04, '#7a2430', (w, h) => { g.fillStyle = '#5a1822'; g.fillRect(0, 0, 40, h); sheet(w * 0.55, h * 0.5, w - 74, h - 36, 0, '#f7f5ee', (a, b) => { g.fillStyle = '#1b1b1d'; fit('SERVICE RECORD', 34, 42, a - 60, 23, 'Georgia,serif'); fit(name, 34, 66, a - 60, 14); for (let i = 0; i < 8; i++) { g.fillStyle = '#9a9a9a'; g.fillRect(34, 92 + i * 28, a - 60, 1.5); g.fillStyle = '#2a4a9a'; g.font = 'italic 14px Georgia,serif'; g.fillText((CARS[r.body].electric ? ['Battery test', 'Brakes checked, fine', 'Coolant changed', 'Battery test', 'Tires rotated', 'Wiper blades', 'Battery test', 'Brakes checked, fine'] : ['Oil and filter', 'Oil and filter, plugs', 'Brakes checked, fine', 'Oil and filter', 'Coolant changed', 'New belts', 'Oil and filter', 'Tires rotated'])[i], 40, 110 + i * 28); g.fillText('✓', a - 48, 110 + i * 28); } }); for (const y of [0.22, 0.5, 0.78]) { g.strokeStyle = '#d9dcdf'; g.lineWidth = 6; g.beginPath(); g.arc(58, h * y, 13, 0, 7); g.stroke(); } }); keys(W * 0.83, H * 0.72); }
  else { sheet(W * 0.36, H * 0.5, 280, 370, -0.09, ckHexOf(tint(col, -0.1)), (w, h) => { g.fillStyle = '#f4f1e8'; fit(rosterOf(l).name, 24, 70, w - 48, 27, 'Georgia,serif'); fit("Owner's Manual", 24, 102, w - 48, 19, 'Georgia,serif'); fit(String(l.year), 24, h - 30, w - 48, 32, 'Georgia,serif'); g.fillRect(24, 122, w - 48, 3); }); sheet(W * 0.71, H * 0.33, 230, 150, 0.12, '#f7f5ee', (w, h) => { g.fillStyle = '#1b1b1d'; fit('WARRANTY AND SERVICE', 16, 32, w - 32, 15); lines(16, 50, w - 32, 6, 14, '#9a9a9a'); }); keys(W * 0.68, H * 0.72); }
  return c;
};

// ---- The pages: a catalog of lots, one under another, and a page for each
const brLeft = a => { const n = a.endDay - CAREER.day; return n <= 0 ? 'Closes tonight' : n === 1 ? 'Closes tomorrow night' : `Closes in ${n + 1} days`; };
const brStand = a => a.lead === 'you' ? '<b class="br-you">You lead</b>' : a.lead ? '<b class="br-out">Outbid</b>' : '';
const brTop = () => `<div class="br-top"><b>Bid<i>Run</i></b><span>Auctions since 1999</span><em>You lead ${CAREER.auctions.filter(a => a.lead === 'you').length} of ${CAREER.auctions.length}</em></div>`;
function s3AuctionPage() {
  const i = mkOpenIx(); mkSoon();
  if (i >= 0) return brLotPage(CAREER.auctions[i], i);
  MKP.open = null;
  return `${brTop()}<p class="pc-tip">Older cars like new, looked over by BidRun and, for most, photographed by us too. Each auction closes at the end of its last day; if you lead then, it is yours (you need the money and a free space then).</p><div class="br-list">` +
    CAREER.auctions.map((a, i) => { const S = mkShoot(a), r = rosterOf(a); return `<button type="button" class="br-row${a.lead === 'you' ? ' lead' : ''}" data-mkp="open" data-i="${i}"><span class="mk-pic">${mkImg(a, i, 0, false, S.title)}</span>
      <span class="br-mid"><small>${S.lot}${S.own ? ' · owner\'s photos' : ''}</small><b>${mkEsc(S.title)}</b><span>${a.miles.toLocaleString('en-US')} miles · ${r.hp} hp · ${r.drive}</span><q>${mkEsc(a.note)}</q><small>${S.shots.length} photos</small></span>
      <span class="br-bid"><small>Current bid</small><b>${fmt$(a.bid)}</b><small>${a.bids} bid${a.bids === 1 ? '' : 's'}</small><small class="br-end">${brLeft(a)}</small>${brStand(a)}</span></button>`; }).join('') + '</div>';
}
function brLotPage(a, i) {
  const S = mkShoot(a), r = rosterOf(a), you = a.lead === 'you', next = a.bid + s3Inc(a);
  return `<div class="mk-back"><button type="button" class="cr-btn ghost" data-mkp="back">‹ All lots (Esc)</button></div>
    <div class="br-head"><span>${S.lot}</span><h3>${mkEsc(S.title)}</h3><em>${brLeft(a)}</em></div>
    <div class="br-lot"><div class="mk-l br-l">${mkGallery(a, i)}</div>
    <div class="br-r"><div class="br-box"><small>Current bid</small><b>${fmt$(a.bid)}</b><span>${a.bids} bid${a.bids === 1 ? '' : 's'} · ${brLeft(a).replace('C', 'c')}</span>${brStand(a)}
        <button class="cr-btn" data-pc="bid" data-i="${i}"${you ? ' disabled' : ''}>${you ? 'Leading' : 'Bid ' + fmt$(next)}</button>${you ? '' : `<button class="cr-btn ghost" data-pc="bidjump" data-i="${i}">Jump ahead: bid ${fmt$(s3Jump(a))}</button>`}<p>You pay only if you lead when it closes. You need the money and a free space then.</p></div>
      <ul class="br-high">${S.high.map(h => `<li>${h}</li>`).join('')}</ul><h4>Condition report</h4>${condBars(a)}</div>
    <div class="br-words">${S.text.map(([h, t]) => `<section><h4>${h}</h4><p>${mkEsc(t)}</p></section>`).join('')}<p class="mk-miss">${S.miss.length ? `<b>Not pictured:</b> ${S.miss.join(', ')}.` : '<b>Everything is pictured.</b>'}</p></div></div>`;
}
