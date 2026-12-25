// The 1993 Jeep Cherokee Sport 4x4 (XJ, 1984-2001), the four-door: the first of the unibody sport-utilities, with the
// 4.0 High Output inline six (190 hp at 4,750 rpm, 305 Nm / 225 lb-ft at 4,000), the AX-15 five-speed, the Command-Trac
// part-time transfer case (2.72 low), 3.07 axles with the manual, a solid front axle on coils and a solid rear one on
// leaves. 1,440 kg. Its real size: 4.29 m long, 1.72 wide over the flares, 1.62 high, 2.576 m between the axles, 1.473 m
// track, 225/75R15s on silver ten-hole wheels. Plain and square: a black slotted grille between big single rectangular
// lamps with amber signals under them, black bumpers with end caps, black trapezoid flares joined by low cladding, a
// thin C-pillar with a quarter window behind it, black roof rails, tall tail lamps.
{
const F = 1.288, AX = [-F, F], K = offKit(), {box, add, dec} = K;
const P = [[-0.45, 0.42], [-0.4, 0.62], [-0.27, 0.755], [0.27, 0.755], [0.4, 0.62], [0.45, 0.42]], W = 0.82;
const FL = {m: 'trim', v: [0.78, 0.86], th: 0.06, zc: 0.35, out: 0.02, flat: 1, z0: 0.5};
// ---- the body: hood and fenders, doors, the rear quarters
for (const a of AX) { K.arch(a, P, {v: [0.7, W], zt: 0.8, flare: FL}); for (const d of [-0.42, -0.14, 0.14]) box('k', a + d, a + d + 0.28, -0.62, 0.62, 0.36, 0.76); }
box('p', 0.72, 1.98, -W, W, 0.8, 0.93); box('p', F + 0.44, 1.98, -W, W, 0.5, 0.8); box('p', 0.72, 0.86, -W, W, 0.42, 0.8);
box('p', 0.72, 1.97, -0.79, 0.79, 0.93, 0.95); box('p', 0.72, 1.9, -0.6, 0.6, 0.95, 0.972); box('k', 0.66, 0.74, -0.76, 0.76, 0.95, 0.99);
box('p', -0.85, 0.72, -W, W, 0.4, 0.97); box('p', -2.08, -0.85, -W, W, 0.8, 0.97); box('p', -2.08, -F - 0.44, -W, W, 0.5, 0.8);
// the crease along the shoulder, the side molding, the low black cladding between the flares
box('ks', -2.05, 1.95, W, W + 0.004, 0.86, 0.865); dec('side', -2.05, 1.92, 0.86, 0.866, 'seam');
add('trim', -0.82, 0.8, W - 0.02, W + 0.018, 0.38, 0.5); add('trim', -0.8, 0.78, W - 0.02, W + 0.014, 0.62, 0.66); add('trim', F + 0.44, 1.98, W - 0.02, W + 0.012, 0.6, 0.65); add('trim', -2.06, -F - 0.44, W - 0.02, W + 0.012, 0.6, 0.65);
// ---- the face: black grille with body-color bars between chrome-rimmed rectangular lamps, signals beneath, side markers
add('paint', 1.97, 2.0, -0.8, 0.8, 0.52, 0.93, {t: 'round', rr: 0.02}); add('black', 1.998, 2.006, -0.42, 0.42, 0.67, 0.89);
for (let i = 0; i <= 9; i++) add('trim', 2.004, 2.014, -0.4 + i * 0.0889 - 0.012, -0.4 + i * 0.0889 + 0.012, 0.68, 0.88, {one: 1, k: 'sk'});
add('chrome', 1.998, 2.008, 0.45, 0.77, 0.7, 0.9); add('lens', 2.006, 2.02, 0.465, 0.755, 0.715, 0.885, {t: 'round', rr: 0.006, lens: 1}); add('amber', 1.998, 2.012, 0.46, 0.77, 0.625, 0.685);
add('amber', 1.86, 1.95, W - 0.01, W + 0.006, 0.72, 0.78);
add('trim', 2.0, 2.1, -0.72, 0.72, 0.42, 0.555, {t: 'round', rr: 0.02}); add('trim', 1.8, 2.07, 0.7, 0.86, 0.42, 0.555, {t: 'round', rr: 0.03}); add('trim', 1.9, 2.04, -0.66, 0.66, 0.31, 0.41);
add('plate', 2.1, 2.106, -0.15, 0.15, 0.43, 0.54); 
// ---- the greenhouse: a raked flat windshield, a long flat roof, black window frames, painted D-pillars
K.glass({n: 7, u0: 0.72, uT: 0.22, z0: 0.99, z1: 1.53, hw0: 0.755, hw1: 0.67, uR: -1.99, pk: 'r', pw: 0.06});
box('r', -2.0, 0.24, -0.68, 0.68, 1.53, 1.575); box('r', -1.92, 0.12, -0.6, 0.6, 1.575, 1.59);
const lean = (k, u0, u1, z0 = 0.97, z1 = 1.54, n = 4) => { for (let i = 0; i < n; i++) { const a = i / n, vo = 0.785 - 0.098 * (a + 0.02); box(k, u0, u1, vo - 0.05, vo, z0 + (z1 - z0) * a, z0 + (z1 - z0) * (i + 1) / n); } };
lean('rk', -0.32, -0.24); lean('rk', -1.02, -0.94); lean('r', -1.6, -1.52); lean('r', -2.02, -1.86); lean('r', -2.02, 0.66, 0.965, 1.0, 1); box('rk', -1.98, 0.3, 0.665, 0.7, 1.5, 1.54);
// ---- doors: shut lines and handles; mirrors; roof rails
for (const u of [0.6, -0.285, -1.02]) { const z0 = u < -1 ? 0.72 : 0.5; box('ks', u, u + 0.007, W, W + 0.005, z0, 0.97); dec('side', u, u + 0.007, z0, 0.965, 'seam'); }
for (const u of [-0.2, -0.93]) add('trim', u, u + 0.15, W - 0.01, W + 0.014, 0.8, 0.84);
add('trim', 0.42, 0.56, 0.79, 0.98, 1.0, 1.13, {t: 'round', rr: 0.03});
add('trim', -1.75, -0.1, 0.55, 0.585, 1.6, 1.625, {t: 'round', rr: 0.01}); for (const u of [-1.72, -0.95, -0.16]) add('trim', u - 0.03, u + 0.03, 0.55, 0.585, 1.575, 1.605); for (const u of [-1.5, -0.4]) add('trim', u, u + 0.04, -0.56, 0.56, 1.605, 1.622);
add('trim', 0.74, 0.765, -0.55, -0.05, 0.985, 1.0); add('trim', 0.74, 0.765, 0.05, 0.55, 0.985, 1.0, {one: 1}); add('trim', 1.5, 1.51, 0.72, 0.73, 0.93, 1.55, {one: 1});
// ---- the tail: the liftgate with its window, tall lamps, the plate in the gate, black bumper
box('p', -2.1, -2.08, -0.79, 0.79, 0.52, 0.97); box('g', -2.035, -1.99, -0.6, 0.6, 1.06, 1.47); box('r', -2.03, -1.99, -0.69, 0.69, 1.47, 1.56); box('r', -2.05, -1.99, -0.76, 0.76, 0.97, 1.06);
add('red', -2.125, -2.09, 0.64, 0.8, 0.72, 0.93); add('clear', -2.125, -2.09, 0.64, 0.8, 0.66, 0.715); add('amber', -2.127, -2.1, 0.64, 0.8, 0.845, 0.86, {only: 'b'});
add('trim', -2.112, -2.095, -0.26, 0.26, 0.68, 0.87); add('plate', -2.118, -2.108, -0.153, 0.153, 0.7, 0.85); add('trim', -2.12, -2.1, 0.32, 0.46, 0.82, 0.86, {one: 1});
box('ks', -2.106, -2.1, 0.61, 0.617, 0.56, 0.97); add('trim', -2.06, -2.045, -0.3, 0.25, 1.04, 1.055);
add('trim', -2.19, -2.09, -0.72, 0.72, 0.43, 0.565, {t: 'round', rr: 0.02}); add('trim', -2.17, -1.9, 0.7, 0.86, 0.43, 0.565, {t: 'round', rr: 0.03}); add('under', -2.12, -1.8, -0.6, 0.6, 0.36, 0.43);
// ---- underneath
K.frame(-2.05, 1.9, 0.38, 0.48, 0.36, 0.44, {tc: -0.1, ax: AX, dv: 0.2, z: 0.31, tank: [-1.95, -1.6, -0.35, 0.4, 0.32, 0.46]}); K.axle(F, 0.2, {coil: 1, w: 0.62, z: 0.35, sv: 0.42}); K.axle(-F, 0, {w: 0.62, z: 0.35, sv: 0.5});
add('chrome', -2.16, -1.8, 0.5, 0.55, 0.33, 0.38, {t: 'cyl', one: 1});
defineCar('cherokee93', {
  car: {
    short: 'Jeep Cherokee Sport', year: 1993, drive: 'rear', partTime: true, lowRange: 2.72, mass: 1440, r: 0.35, fd: 3.07,
    gears: [3.83, 2.33, 1.44, 1.0, 0.79], rev: 4.22,
    hp: 190, hpRpm: 4750, peakTq: 305, tqPeak: 4000, idle: 700, redline: 5200, gaugeMax: 7000, wb: 2.576, front: 0.55, cyl: 6, inertia: 2.8, stallRpm: 2100,
    // The High Output six: a long flat torque curve, 90% of it from 2,000 rpm
    curve: [[0, 0], [600, 190], [1200, 250], [2000, 277], [3000, 296], [4000, 305], [4750, 285], [5200, 250], [5600, 150]],
    grip: [0.85, 0.85], eyeH: 1.35, eyeHor: 0.46, paint: '#8a1f26', lowFrac: 0.8, cgH: 0.66, dragMul: 1.3,
    travel: [0.17, 0.22], bodyRoll: 0.08, offGrip: 0.76, offDrag: 0.6, wade: 0.55,
    engine: '4.0 High Output inline six: 190 hp at 4,750 rpm, 305 Nm (225 lb-ft) at 4,000 rpm',
    note: 'Press {k:h} for 2H, 4H and 4L. Light for a 4x4 and torquey from idle: quicker than it looks',
    blurb: 'A 1993 Jeep Cherokee Sport: the square one. A 4.0 six that never dies, a five-speed, solid axles and a body light enough to be quick. It invented the family sport-utility, then outlived most of them. Press {k:h} for four-wheel drive and again for low range.',
    dims: {len: 4.29, wid: 1.72, hgt: 1.62},
    shape: {track: 0.7365, tw: 0.11, axles: AX, hub: '#bfc1bf', parts: K.parts},
    ix: {dash: '#2a2b2e', trim: '#46474b', hoodY: 0.64, wheel: 3, cluster: 'box', upright: true},
    smooth: {
      W, nose: [1.9, 1.99, 6], tail: [-2.03, -2.1, 7], bulge: 0.012, rb: 0.03, archProf: [P, P],
      zs: [[-2.1, 0.97], [0.66, 0.97], [0.8, 0.95], [1.99, 0.925]], zb: [[-2.1, 0.5], [-1.7, 0.44], [-0.8, 0.4], [0.85, 0.4], [1.7, 0.46], [1.99, 0.5]],
      cr: [[0.6, 0], [0.8, 0.025], [1.85, 0.02], [1.99, 0]], rt: [[-2.1, 0.035], [0.7, 0.035], [0.9, 0.045], [1.99, 0.045]],
      gh: {zr: [[-2.08, 0.97], [-2.035, 1.3], [-2.0, 1.5], [-1.96, 1.56], [-1.85, 1.59], [0.0, 1.59], [0.15, 1.57], [0.24, 1.52], [0.72, 0.98]], Wb: [[-2.08, 0.775], [0.72, 0.775]], Wt: [[-2.08, 0.67], [0.72, 0.67]], ws: [0.215, 0.19], rw: [-1.965, -1.985],
        side: [0.63, -1.87, 0.02, 1.0], lean: true, pillars: [[-0.32, -0.24, 'trim'], [-1.02, -0.94, 'trim'], [-1.6, -1.52, 'paint']], belt: 0.72, seal: 0.03, edge: 2},
      decals: K.decals.concat([['tail', 0.61, 0.617, 0.56, 0.96, 'seam'], ['top', 0.7, 1.95, 0.755, 0.762, 'seam'], ['top', 0.68, 0.78, -0.72, 0.72, 'trim']]),
      parts: K.sparts, wheel: {style: 'alloy', spokes: 10, hub: '#c9cbc9'}}
  },
  roster: {tier: 1, name: 'Jeep Cherokee Sport', price: 4800, years: [1991, 1996]},
  family: 'Jeep Cherokee', gen: 'XJ (1984-2001)',
  engine: ['Jeep 4.0 High Output six', 235], maker: 'jeep', engineCost: 1500,
  swaps: ['jeepcj7', 'fox87', 'ls1'], swapInto: ['jeepcj7'],
  sound: ['i6', {pk1: [104, 8], lope: 0.09, tick: 0.045, rasp: 0.28, gain: 1.02, whistle: 0}], esl: 'i6na',
  autoBox: {gears: [2.8, 1.53, 1.0, 0.75], rev: 2.39, fd: 3.55, name: 'four-speed automatic'},
  suv: true, traffic: true, parked: true,
  cabin: {seatCol: '#4c4e54', ins: '#6a4448', pat: 'stripe', rear: 'cargo', doors: 4, tcase: true, dash: 'eighties', cluster: 'box', wheel: 'three', vents: 'rect', win: 'crank', hb: 'lever', radio: 'cass', console: 'short', liner: '#8c8c8e'}
});
K.finish('cherokee93', [-1.99, 0.72, -0.755, 0.755, 0.99, 1.53]);
}
