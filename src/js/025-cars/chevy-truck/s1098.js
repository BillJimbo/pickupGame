// The 1998 Chevrolet S-10 LS (second generation, 1994-2004): the compact Chevrolet with the 4.3 Vortec V6 (180 hp at 4,400 rpm,
// 325 Nm / 240 lb-ft at 2,800), a five-speed, 3.42 axle, 1,520 kg. 108.3 in between the axles, 1.73 m wide. The gear ratios, axle,
// 4.83 m length and 1.60 height are from memory. The look: rounded corners, the painted bar with the gold badge across the
// grille, wide lamps over clear signals, a gray bumper, a smooth Fleetside bed.
{
const T = truckKit({
  wb: 2.75, W: 0.862, track: 0.71, tw: 0.112, r: 0.336, nose: 2.14, tail: -2.5, nb: 0.48, tb: 0.42, sill: 0.38, belt: 0.99,
  PF: TK.round(0.43, 0.345, 0.38), PR: TK.round(0.43, 0.345, 0.4), flare: {m: 'paint', v: [0.838, 0.872], th: 0.028, zc: 0.345, out: 0.01},
  fz: [[0.9, 0.98], [1.45, 0.97], [1.9, 0.92], [2.14, 0.85]], hz: [[0.82, 1.01], [1.25, 1.01], [1.85, 0.955], [2.06, 0.895], [2.14, 0.86]], hw: 0.69, hn: 7, fn: 7, rt: 0.07,
  cab: {u0: -0.52, u1: 0.88, foot: 0.9, head: 0.3, top: 1.6, hb: 0.755, ht: 0.65, qr: -0.36, doors: [0.83, -0.36], handles: [[-0.28, -0.12]], hm: 'trim', hzz: 0.88, pillars: [], win: [1.08, 1.43, 0.56]},
  bed: {u1: -0.57, rail: 0.99, floor: 0.66, wall: 0.09, gate: 0.6}, front: '2wd'
});
const {box, add, dec} = T;
// ---- the face
add('black', 2.12, 2.152, -0.44, 0.44, 0.66, 0.83, {t: 'round', rr: 0.02}); add('paint', 2.145, 2.17, -0.46, 0.46, 0.725, 0.768, {t: 'round', rr: 0.01}); add('acc1', 2.168, 2.18, -0.08, 0.08, 0.728, 0.765, {k: 'am'}); add('acc1', 2.168, 2.181, -0.032, 0.032, 0.714, 0.779, {k: 'am'}); T.grid('trim', 2.16, 0.43, 0.67, 0.72, 1, 0, 0.008);
add('lens', 2.09, 2.148, 0.46, 0.79, 0.735, 0.835, {t: 'round', rr: 0.02, lens: 1}); add('clear', 2.09, 2.145, 0.46, 0.79, 0.665, 0.725, {t: 'round', rr: 0.015}); add('amber', 2.0, 2.11, 0.79, 0.862, 0.67, 0.83, {t: 'round', rr: 0.02});
T.bumper('acc2', 1, 2.27, 0.86, 0.42, 0.63, {d: 0.14, sw: 0.05, rr: 0.035}); add('trim', 2.255, 2.276, -0.5, 0.5, 0.59, 0.635); add('black', 2.262, 2.274, 0.3, 0.52, 0.46, 0.53); T.plate(2.272, 0.51, 1); add('trim', 2.02, 2.22, -0.74, 0.74, 0.28, 0.43, {t: 'round', rr: 0.03});
// ---- the sides
T.side('trim', 0.58, 0.615, {t: 0.012, u1: 2.04}); add('chrome', -0.95, -0.62, 0.858, 0.867, 0.88, 0.92, {k: 'c'}); add('red', -2.42, -2.35, 0.856, 0.868, 0.66, 0.7, {k: 'tr'});
T.mirror('trim', 0.64, 1.0, {w: 0.16, h: 0.13, out: 0.06, d: 0.07}); T.wipers();
// ---- the tail
add('red', -2.52, -2.49, 0.65, 0.84, 0.7, 0.93, {t: 'round', rr: 0.015}); add('clear', -2.521, -2.492, 0.65, 0.84, 0.63, 0.695, {t: 'round', rr: 0.012}); add('trim', -2.514, -2.498, -0.1, 0.1, 0.9, 0.94); add('chrome', -2.512, -2.498, 0.28, 0.54, 0.68, 0.72, {k: 'c'});
T.bumper('acc2', -1, -2.6, 0.85, 0.42, 0.57, {d: 0.11, sw: 0.035, rr: 0.03}); T.plate(-2.6, 0.5); add('trim', -2.59, -2.51, -0.35, 0.35, 0.565, 0.576); add('under', -2.5, -2.1, 0.45, 0.51, 0.28, 0.34, {t: 'cyl', one: 1});
defineCar('s1098', {
  car: {
    short: 'S-10 LS', year: 1998, drive: 'rear', mass: 1520, r: 0.336, fd: 3.42, gears: [4.02, 2.32, 1.4, 1.0, 0.73], rev: 3.74,
    hp: 180, hpRpm: 4400, peakTq: 325, tqPeak: 2800, idle: 650, redline: 5300, gaugeMax: 6000, wb: 2.75, front: 0.58, cyl: 6, inertia: 3.0, stallRpm: 2000,
    grip: [0.8, 0.8], eyeH: 1.27, eyeHor: 0.47, paint: '#8f897b', lowFrac: 0.8, idleTq: 0.36, cgH: 0.58, dragMul: 1.2, tank: 72, tow: 2300, bodyRoll: 0.065,
    engine: '4.3 Vortec V6: 180 hp at 4,400 rpm, 325 Nm (240 lb-ft) at 2,800 rpm', note: 'Three quarters of a small-block V8 in half of a truck',
    blurb: 'A 1998 Chevrolet S-10: first truck, parts truck, project truck. The V6 is a 350 with two cylinders missing, which is why everybody who owns one ends up looking at the space beside it.',
    dims: {len: 4.83, wid: 1.73, hgt: 1.6}, shape: T.shape({hub: '#c3c6c9'}), smooth: T.smooth({mats: {acc1: '#c79a2e', acc2: '#6c6e70'}, wheel: {style: 'alloy', spokes: 5, hub: '#c3c6c9'}}), cols: {wd: '#6c6e70'},
    ix: {dash: '#3b3d41', trim: '#54565b', hoodY: 0.63, wheel: 4, cluster: 'pod', long: true}
  },
  roster: {tier: 1, name: 'Chevrolet S-10 LS', price: 5600, years: [1998, 2003]},
  family: 'Chevrolet S-10', gen: '2nd gen (1994-2004)',
  engine: ['Chevrolet 4.3 Vortec V6', 190], maker: 'gm', engineCost: 1300,
  swaps: ['syclone91', 'vette4', 'ls1', 'gn87', 'c1085'],
  sound: ['v6', {gain: 1.05, pk1: [92, 9], lope: 0.12}], esl: 'v6',
  autoBox: {gears: [3.06, 1.63, 1.0, 0.7], rev: 2.29, name: '4L60-E four-speed automatic'}, safety: 'abs', truck: true, traffic: true, parked: true,
  cabin: {dash: 'nineties', seat: 'bench', seatCol: '#55585e', ins: '#686b72', pat: 'plain', rear: 'none', floor: 'carpet', doors: 2, cluster: 'pod', wheel: 'bag', win: 'crank', hb: 'pedal', radio: 'cass', console: 'none', vents: 'round', autoShift: 'column'}
});
T.cab3d('s1098');
}
