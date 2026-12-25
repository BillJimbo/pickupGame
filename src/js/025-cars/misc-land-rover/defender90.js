// The 1995 Land Rover Defender 90 station wagon, as sold in North America (1994, 1995 and 1997): the short-wheelbase
// aluminum box that began in 1948, with the 3.9 fuel-injected V8 (182 hp at 4,750 rpm, 315 Nm / 232 lb-ft at 3,100), the
// R380 five-speed and full-time four-wheel drive: the LT230 transfer case geared 1.22 in high and 3.32 in low, so its low
// range is another 2.72 (the axles are 3.54; the final drive here is 3.54 x 1.22). Coils and beam axles at both ends.
// 1,615 kg. Its real size: 4.08 m long with the spare, 1.79 wide, 2.04 high, 2.36 m between the axles, 1.486 m track. A
// flat face with small round lamps in the wing fronts, a flat hood, near-vertical glass, exposed hinges and rivets, black
// arch lips, narrow skylights along the edges of a white ribbed roof, the spare on the side-hinged rear door.
{
const F = 1.18, AX = [-F, F], K = offKit(), {box, add, dec} = K, W = 0.83;
const PF = [[-0.49, 0.6], [-0.44, 0.76], [-0.3, 0.875], [0.28, 0.875], [0.42, 0.78], [0.46, 0.7]], PR = [[-0.48, 0.62], [-0.42, 0.78], [-0.28, 0.87], [0.28, 0.87], [0.42, 0.78], [0.48, 0.6]];
const FL = {m: 'trim', v: [W - 0.03, 0.895], th: 0.055, zc: 0.4, out: 0.02, flat: 1};
// ---- the body: flat wings, doors and rear quarters under one straight line, the flat hood set into the wings
K.arch(F, PF, {v: [0.7, W], zt: 1.0, flare: FL}); K.arch(-F, PR, {v: [0.7, W], zt: 1.0, flare: FL});
for (const a of AX) for (const d of [-0.44, -0.15, 0.14]) box('k', a + d, a + d + 0.3, -0.6, 0.6, 0.5, 0.87);
box('p', 0.62, 1.66, 0.6, W, 1.0, 1.17); box('p', F + 0.45, 1.66, 0.6, W, 0.72, 1.0); box('p', 0.62, 1.6, -0.62, 0.62, 1.0, 1.175); box('p', 0.6, 0.7, -W, W, 0.56, 1.0);
box('p', -0.71, 0.62, -W, W, 0.56, 1.21); box('p', -1.93, -0.71, -W, W, 1.0, 1.21); box('p', -1.93, -F - 0.47, -W, W, 0.62, 1.0);
box('p', 0.66, 1.62, -0.6, 0.6, 1.175, 1.205); box('p', 0.95, 1.55, -0.4, 0.4, 1.205, 1.215); box('p', 0.52, 0.62, -0.78, 0.78, 1.21, 1.265); box('k', 0.6, 0.64, -0.6, 0.6, 1.2, 1.225);
K.sparts.push(['box', 0.66, 1.62, -0.6, 0.6, 1.15, 1.205, 'paint', {}], ['box', 0.95, 1.55, -0.4, 0.4, 1.2, 1.215, 'paint', {}], ['box', 0.52, 0.64, -0.78, 0.78, 1.19, 1.265, 'paint', {}]);
box('ks', -1.92, 0.6, W, W + 0.005, 1.148, 1.156); dec('side', -1.92, 0.6, 1.148, 1.157, 'seam'); box('ks', -1.92, 0.6, W, W + 0.005, 0.69, 0.695); dec('side', -0.7, 0.6, 0.69, 0.696, 'seam');
add('trim', 0.85, 1.05, W - 0.01, W + 0.012, 1.02, 1.1);                                                                                              // the wing's side vent
// ---- the face: a black slatted grille set back between the wings; round lamps, signals and side lamps in their fronts
add('trim', 1.58, 1.625, -0.56, 0.56, 0.78, 1.16); for (let i = 0; i < 6; i++) add('black', 1.62, 1.64, -0.42, 0.42, 0.83 + i * 0.05, 0.85 + i * 0.05, {k: 'sk', only: 'b'}), add('under', 1.62, 1.645, -0.44, 0.44, 0.83 + i * 0.05, 0.85 + i * 0.05, {only: 's'});
add('trim', 1.65, 1.668, 0.565, 0.82, 0.79, 1.13, {t: 'round', rr: 0.006}); K.lamp(1.69, 0.665, 1.0, 0.088, {ring: 'black'}); add('amber', 1.66, 1.69, 0.755, 0.815, 0.86, 0.92, {t: 'cyl', k: 'am'}); add('clear', 1.66, 1.69, 0.755, 0.815, 1.06, 1.12, {t: 'cyl'});
add('trim', 1.7, 1.82, -0.8, 0.8, 0.56, 0.7, {t: 'round', rr: 0.012}); add('trim', 1.8, 1.835, 0.42, 0.46, 0.54, 0.74); add('under', 1.55, 1.72, 0.36, 0.44, 0.52, 0.64); add('plate', 1.82, 1.826, -0.15, 0.15, 0.57, 0.69);
add('trim', 1.6, 1.68, -0.6, 0.6, 0.7, 0.79);
// ---- the upright flat windshield, doors with sliding-post frames, hinges, square mirrors, side steps
K.glass({n: 5, u0: 0.6, uT: 0.47, z0: 1.28, z1: 1.76, hw0: 0.755, hw1: 0.73, uR: -1.9, pk: 'p', pw: 0.05});
K.tube('paint', [[0.475, 1.8], [0.615, 1.24]], 0.725, 0.785, 0.05, {only: 's', flat: 1}); add('paint', 0.42, 0.5, -0.75, 0.75, 1.76, 1.82, {only: 's'}); box('p', 0.42, 0.49, -0.745, 0.745, 1.755, 1.82);
add('trim', 0.63, 0.65, -0.55, -0.05, 1.27, 1.285); add('trim', 0.63, 0.65, 0.05, 0.55, 1.27, 1.285, {one: 1});
box('p', -0.5, 0.56, 0.745, 0.79, 1.21, 1.27); for (const u of [0.5, -0.5]) { box('ks', u, u + 0.007, W, W + 0.006, 0.6, 1.21); dec('side', u, u + 0.007, 0.6, 1.2, 'seam'); }
for (const z of [0.78, 1.06]) add('trim', 0.46, 0.56, W - 0.01, W + 0.014, z, z + 0.045); add('trim', -0.42, -0.28, W - 0.01, W + 0.02, 1.08, 1.115);
add('trim', 0.44, 0.48, 0.77, 0.9, 1.28, 1.31); add('trim', 0.42, 0.47, 0.85, 1.0, 1.27, 1.45, {t: 'round', rr: 0.015}); add('trim', -0.52, 0.5, 0.74, 0.9, 0.42, 0.455);
for (const u of [-0.4, 0.38]) add('under', u, u + 0.04, 0.6, 0.76, 0.44, 0.56);
// ---- the upper body: painted sides round the sliding quarter glass, the white roof with its skylights and ribs
box('p', -0.6, -0.5, 0.74, 0.79, 1.21, 1.83); box('p', -1.93, -0.6, 0.75, 0.795, 1.21, 1.29); box('p', -1.93, -1.72, 0.74, 0.79, 1.29, 1.83); box('p', -1.92, 0.44, 0.735, 0.775, 1.72, 1.83); box('k', -1.18, -1.15, 0.752, 0.785, 1.29, 1.72); box('k', -1.93, 0.55, -0.75, 0.75, 1.25, 1.285);
box('r', -1.93, 0.47, -0.77, 0.77, 1.76, 1.83); box('rw', -1.93, 0.47, -0.765, 0.765, 1.83, 1.93); box('rw', -1.92, 0.44, -0.7, 0.7, 1.93, 1.985); box('rw', -1.88, 0.38, -0.6, 0.6, 1.985, 2.015);
box('rk', -1.62, -0.72, 0.756, 0.772, 1.855, 1.915); add('glass', -1.62, -0.72, 0.728, 0.778, 1.85, 1.915, {only: 's'});                             // the skylights
for (const v of [0, 0.22, 0.44]) add('white', -1.8, 0.28, v - 0.018, v + 0.018, 2.0, 2.028, {one: v ? 0 : 1, k: 'rw', t: 'round', rr: 0.006});
add('trim', -1.93, 0.47, 0.755, 0.782, 1.815, 1.84);                                                                                                   // the roof gutter
// ---- the tail: the side-hinged door with the spare, small round lamps down the corners, bumperettes
box('p', -1.97, -1.93, -W, W, 0.62, 1.21); box('p', -1.96, -1.92, 0.42, 0.79, 1.21, 1.83); box('p', -1.96, -1.92, -0.42, 0.42, 1.21, 1.3); box('p', -1.96, -1.92, -0.79, 0.79, 1.74, 1.83); box('g', -1.955, -1.9, -0.42, 0.42, 1.3, 1.74); box('g', -1.963, -1.955, 0.53, 0.72, 1.34, 1.7);
box('ks', -1.976, -1.97, 0.45, 0.457, 0.66, 1.21); add('seam', -1.976, -1.965, 0.45, 0.457, 0.66, 1.2, {only: 's'});
add('red', -2.0, -1.965, 0.7, 0.775, 0.94, 1.015, {t: 'cyl'}); add('amber', -2.0, -1.965, 0.7, 0.775, 1.05, 1.125, {t: 'cyl', k: 'am'}); add('clear', -2.0, -1.965, 0.7, 0.775, 0.83, 0.905, {t: 'cyl'}); add('red', -2.005, -1.965, 0.58, 0.655, 0.94, 1.015, {t: 'cyl'});
add('trim', -2.0, -1.96, -0.52, -0.46, 1.0, 1.06); add('plate', -1.985, -1.97, -0.79, -0.49, 0.72, 0.87);
add('trim', -2.05, -1.93, 0.5, 0.82, 0.5, 0.62, {t: 'round', rr: 0.012}); add('under', -2.02, -1.92, -0.6, 0.6, 0.5, 0.6); add('under', -2.1, -2.0, -0.05, 0.05, 0.46, 0.53);
K.spare(-2.24, -1.99, 0.08, 1.06, 0.39, {hub: 'white'});
// ---- underneath: coils and beam axles
K.frame(-1.95, 1.72, 0.36, 0.44, 0.46, 0.58, {tc: -0.15, ax: AX, dv: 0.2, z: 0.37, tank: [-1.85, -1.5, -0.4, 0.4, 0.42, 0.6]}); K.axle(F, 0.2, {coil: 1, w: 0.6, z: 0.39, sv: 0.46}); K.axle(-F, 0.16, {coil: 1, w: 0.6, z: 0.39, sv: 0.46});
add('chrome', -2.0, -1.6, -0.6, -0.54, 0.42, 0.48, {t: 'cyl', one: 1});
defineCar('defender90', {
  car: {
    short: 'Land Rover Defender 90', year: 1995, drive: 'awd', awdFront: 0.5, lowRange: 2.717, mass: 1615, r: 0.39, fd: 4.326,
    gears: [3.32, 2.13, 1.4, 1.0, 0.77], rev: 3.42,
    hp: 182, hpRpm: 4750, peakTq: 315, tqPeak: 3100, idle: 700, redline: 5300, gaugeMax: 6000, wb: 2.36, front: 0.53, cyl: 8, inertia: 2.6, stallRpm: 2100,
    // The rated curve x 0.86: a boxy truck with two driven axles loses more on the way to the road than the 8% the game
    // takes, and on the full rating this one was well ahead of its road tests (hp and engine text keep the rated figures)
    curve: [[0, 0], [600, 217], [1850, 259], [3100, 271], [4750, 235], [5300, 197], [6100, 119]],
    grip: [0.745, 0.745], eyeH: 1.62, eyeHor: 0.47, paint: '#d9a41e', lowFrac: 0.8, cgH: 0.84, dragMul: 1.95,
    travel: [0.22, 0.28], bodyRoll: 0.12, offGrip: 0.85, offDrag: 0.35, snowBase: 0.5, wade: 0.75,
    engine: 'Rover 3.9 V8, fuel injected: 182 hp at 4,750 rpm, 315 Nm (232 lb-ft) at 3,100 rpm',
    note: 'Four-wheel drive all the time; press {k:h} for low range, stopped or with the clutch in. Tall, narrow and slab-sided: it leans, and the wind stops it at 85',
    blurb: 'A 1995 Land Rover Defender 90: an aluminum farm tool with an old V8, coil springs, full-time four-wheel drive and skylights in the roof. Drafty, leaky, slow and adored. America got it for three model years. Press {k:h} for low range.',
    dims: {len: 4.08, wid: 1.79, hgt: 2.03},
    shape: {track: 0.743, tw: 0.128, axles: AX, hub: '#e6e4dc', parts: K.parts},
    ix: {dash: '#1f2021', trim: '#2b2c2e', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true},
    smooth: {
      W, nose: [1.61, 1.66, 9], tail: [-1.93, -1.972, 10], bulge: 0, rb: 0.02, archProf: [PR, PF],
      zs: [[-1.972, 1.21], [0.58, 1.21], [0.66, 1.175], [1.66, 1.16]], zb: [[-1.972, 0.62], [-1.7, 0.6], [0.5, 0.56], [1.5, 0.66], [1.66, 0.72]], cr: 0, rt: [[-1.97, 0.02], [0.6, 0.02], [0.7, 0.045], [1.66, 0.045]],
      gh: {zr: [[-1.965, 1.98], [-1.93, 1.995], [-1.8, 2.012], [0.2, 2.012], [0.36, 1.985], [0.44, 1.93], [0.475, 1.8], [0.62, 1.22]], Wb: 0.79, Wt: 0.755, ws: [0.462, 0.43], side: [0.57, -1.72, 0, 1.28],
        pillars: [[-0.6, -0.5, 'paint'], [-1.18, -1.15, 'trim']], mat: 'white', sealMat: 'white', mats: [[0.42, 0.7, 'paint']], belt: 0.68, seal: 0.05, back: {win: [1.32, 1.72], inset: 0.4}},
      decals: K.decals, parts: K.sparts.concat([
        // the painted bands round the side glass, and the back wall's panels with their little corner windows
        ['box', -1.94, 0.45, 0.735, 0.782, 1.72, 1.82, 'paint', {}], ['box', -0.72, 0.43, 0.72, 0.774, 1.83, 1.925, 'white', {}], ['box', -1.955, -1.62, 0.72, 0.774, 1.83, 1.925, 'white', {}], ['box', -1.62, -0.72, 0.72, 0.774, 1.83, 1.85, 'white', {}], ['box', -1.62, -0.72, 0.72, 0.774, 1.915, 1.93, 'white', {}], ['box', -1.94, -1.7, 0.75, 0.794, 1.2, 1.82, 'paint', {}],
        ['box', -1.972, -1.95, -0.77, 0.77, 1.74, 1.83, 'paint', {}], ['box', -1.972, -1.95, -0.44, 0.44, 1.2, 1.31, 'paint', {}], ['box', -1.972, -1.95, 0.4, 0.785, 1.2, 1.83, 'paint', {}], ['box', -1.976, -1.96, 0.53, 0.72, 1.34, 1.7, 'glass', {}]]),
      wheel: {style: 'steel', hub: '#e6e4dc'}}
  },
  roster: {tier: 3, name: 'Land Rover Defender 90', price: 62000, years: [1994, 1997]},
  family: 'Land Rover Defender', gen: '90 (1983-2016)',
  engine: ['Rover 3.9 V8', 170], maker: 'rover', engineCost: 2600,
  swaps: ['tdi', 'vette5', 'ls1', 'billtruck'],
  sound: ['v8', {lope: 0.18, pk1: [84, 9], rasp: 0.3, gain: 1.0}], esl: 'sbcY',
  autoBox: {gears: [2.48, 1.48, 1.0, 0.73], rev: 2.09, name: 'ZF four-speed automatic'},
  suv: true,
  cabin: {dash: 'truck', seat: 'bucket', seatCol: '#3a3c3e', ins: '#4c4e50', pat: 'plain', rear: 'side', floor: 'rubber', doors: 2, cluster: 'box', wheel: 'four', win: 'crank', tcase: true, grab: true, hb: 'lever', knob: 'ball', radio: 'cass', console: 'short', liner: '#b9b7ae'},
  // Our own drawing: a square-shouldered truck seen head on, on a green field (no oval, no lettering)
  badge: ['Land Rover', '<rect x="6" y="6" width="28" height="28" rx="6" fill="#1f5a38" stroke="#d8d8d8" stroke-width="1.5"/><path d="M12 13h16v7h2v8H10v-8h2z" fill="#e8e4da"/><path d="M14 15h12v4H14z" fill="#26323a"/><circle cx="13.5" cy="24" r="1.7" fill="#d9a41e"/><circle cx="26.5" cy="24" r="1.7" fill="#d9a41e"/><path d="M17 23h6M17 25.5h6" stroke="#26323a" stroke-width="1.3"/>']
});
K.finish('defender90', [-1.9, 0.6, -0.755, 0.755, 1.28, 1.76]);
}
