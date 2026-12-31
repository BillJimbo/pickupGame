// The 1990 Chevrolet 454 SS: the C1500 regular cab short bed with the 7.4 big block out of the one-ton trucks (230 hp at 3,600
// rpm, 522 Nm / 385 lb-ft at 1,600), a Turbo 400 three-speed automatic, 3.73 axle, 275/60R15 tires. 117.5 in between the
// axles; 2,060 kg, length (4.93 m), width (1.95) and height (1.76) from memory. All of the 1990s were Onyx Black with a
// garnet red interior. The look: smooth 1988 sheet metal, a blacked-out grille, chrome rally wheels, red letters on the box.
{
const T = truckKit({
  wb: 2.985, W: 0.975, track: 0.8, tw: 0.137, r: 0.356, nose: 2.25, tail: -2.46, nb: 0.5, tb: 0.44, sill: 0.38, belt: 1.07,
  PF: TK.flat(0.45, 0.79, 0.38, 0.46, 0.16), PR: TK.flat(0.45, 0.79, 0.38, 0.42, 0.16), flare: {m: 'paint', v: [0.95, 0.984], th: 0.028, zc: 0.38, out: 0.01, flat: 1},
  fz: [[0.94, 1.06], [1.5, 1.045], [2.25, 0.96]], hz: [[0.86, 1.085], [1.3, 1.08], [2.0, 1.015], [2.25, 0.965]], hw: 0.8,
  cab: {u0: -0.5, u1: 0.95, foot: 0.96, head: 0.38, top: 1.76, hb: 0.865, ht: 0.765, qr: -0.32, doors: [0.9, -0.32], handles: [[-0.25, -0.09]], hm: 'trim', hzz: 0.94, pillars: [], win: [1.17, 1.57, 0.7]},
  bed: {u1: -0.55, rail: 1.07, floor: 0.7, wall: 0.1, gate: 0.7}, front: '2wd'
});
const {box, add, dec} = T;
// ---- the face: everything black but the lamps; a wide bar across with the badge on it
add('black', 2.23, 2.262, -0.93, 0.93, 0.62, 0.9, {t: 'round', rr: 0.015}); T.grid('trim', 2.274, 0.56, 0.63, 0.89, 6, 0, 0.012); add('paint', 2.262, 2.282, -0.57, 0.57, 0.745, 0.775, {}); add('acc1', 2.28, 2.288, -0.075, 0.075, 0.73, 0.79, {k: 'tl'});
add('lens', 2.255, 2.275, 0.6, 0.86, 0.755, 0.885, {t: 'round', rr: 0.015, lens: 1}); add('amber', 2.255, 2.27, 0.6, 0.86, 0.64, 0.735); add('amber', 2.14, 2.255, 0.868, 0.968, 0.64, 0.885);
T.bumper('trim', 1, 2.37, 0.965, 0.4, 0.59, {d: 0.11, sw: 0.05}); T.plate(2.37, 0.49, 1); add('under', 2.1, 2.33, -0.86, 0.86, 0.27, 0.41, {t: 'round', rr: 0.03}); add('lens', 2.33, 2.352, 0.5, 0.64, 0.3, 0.38, {t: 'round', rr: 0.01}); add('trim', 2.25, 2.34, 0.48, 0.66, 0.28, 0.4);
// ---- the sides: a black rub strip, the red letters on the box
T.side('trim', 0.6, 0.635, {t: 0.01, u1: 2.14}); add('acc1', -0.98, -0.62, 0.972, 0.981, 0.86, 0.945, {k: 'tl'}); add('acc1', -0.92, -0.68, 0.972, 0.982, 0.82, 0.845, {k: 'tl'});
T.mirror('trim', 0.66, 1.08, {w: 0.18, h: 0.16, out: 0.06, d: 0.07}); T.wipers();
// ---- the tail
add('red', -2.475, -2.45, 0.78, 0.955, 0.72, 0.99); add('clear', -2.476, -2.452, 0.78, 0.955, 0.655, 0.715); add('red', -2.476, -2.452, 0.78, 0.955, 0.58, 0.65); add('trim', -2.473, -2.456, -0.1, 0.1, 0.97, 1.01); add('acc1', -2.47, -2.456, -0.34, 0.34, 0.76, 0.81, {k: 'tl'});
T.bumper('trim', -1, -2.56, 0.955, 0.4, 0.57, {d: 0.11}); T.plate(-2.56, 0.49); add('chrome', -2.5, -2.0, 0.55, 0.61, 0.28, 0.34, {t: 'cyl'});
defineCar('ss454', {
  car: {
    short: '454 SS', year: 1990, drive: 'rear', mass: 2060, r: 0.356, fd: 3.73, gears: [5.61, 3.04, 1.67, 1.0, 0.73], rev: 5.04,
    hp: 230, hpRpm: 3600, peakTq: 522, tqPeak: 1600, idle: 600, redline: 4300, gaugeMax: 5000, wb: 2.985, front: 0.59, cyl: 8, inertia: 3.6, stallRpm: 1900,
    grip: [0.84, 0.84], eyeH: 1.43, eyeHor: 0.47, paint: '#121315', lowFrac: 0.9, idleTq: 0.42, cgH: 0.65, dragMul: 1.4, tank: 95, tow: 2270, bodyRoll: 0.06,
    engine: '454 (7.4) big-block V8, fuel injected: 230 hp at 3,600 rpm, 522 Nm (385 lb-ft) at 1,600 rpm', note: 'It is out of breath by 4,000 rpm and does not need any more. Every one was an automatic: the five-speed is a conversion',
    blurb: 'A 1990 Chevrolet 454 SS: they took the engine out of the truck that pulls the fifth-wheel and put it in the one that goes to the drag strip. Black, low and very easy to hear coming.',
    dims: {len: 4.93, wid: 1.95, hgt: 1.76}, shape: T.shape({hub: '#d3d5d7'}), smooth: T.smooth({mats: {acc1: '#c8232b'}, wheel: {style: 'alloy', spokes: 5, hub: '#d3d5d7'}}),
    ix: {dash: '#4b1d22', trim: '#5b262b', hoodY: 0.63, wheel: 4, cluster: 'box', upright: true, long: true}
  },
  roster: {tier: 2, name: 'Chevrolet 454 SS', price: 21000, years: [1990, 1993]},
  family: 'Chevrolet C/K and Silverado', gen: 'C1500 454 SS (1990-93)',
  engine: ['Chevrolet 454 big-block V8', 340], maker: 'gm', engineCost: 4200,
  swaps: ['vette4', 'ls1', 'vette6'], swapInto: ['c1072', 'c1085', 'k5blazer72', 'chevelle70'],
  sound: ['v8', {lope: 0.3, pk1: [56, 13], gain: 1.2, sub: 0.45}], esl: 'lumpy',
  autoBox: {gears: [2.48, 1.48, 1.0], rev: 2.08, name: 'Turbo Hydra-Matic 400 three-speed'}, factoryBox: 'auto', truck: true, parked: true,
  cabin: {dash: 'truck', seat: 'sport', seatCol: '#6a2329', ins: '#7c2d33', pat: 'plain', rear: 'none', floor: 'carpet', doors: 2, cluster: 'five', wheel: 'four', win: 'power', hb: 'pedal', radio: 'cass', console: 'long', vents: 'rect', autoShift: 'column'}
});
T.cab3d('ss454');
}
