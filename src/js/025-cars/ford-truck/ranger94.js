// The 1994 Ford Ranger Splash (1993-97 body): the compact Ford with the 4.0 V6 (160 hp at 4,200 rpm, 298 Nm / 220 lb-ft at 2,800),
// a five-speed (M5OD), 3.73 axle, 235/60R15 tires, 1,500 kg. 108 in between the axles, 4.67 m long, 1.76 wide, 1.68 high (the Splash
// sat an inch lower). The gear ratios, axle and weight are from memory. The look: one color from bumper to bumper, a Flareside
// bed with round fenders of its own, a small rounded nose, chrome wheels, loud lettering down the side.
{
const T = truckKit({
  wb: 2.743, W: 0.86, track: 0.715, tw: 0.116, r: 0.331, nose: 2.05, tail: -2.4, nb: 0.46, tb: 0.42, sill: 0.4, belt: 1.03,
  PF: TK.round(0.42, 0.35, 0.4), PR: TK.round(0.42, 0.35, 0.4), flare: {f: {m: 'paint', v: [0.835, 0.872], th: 0.03, zc: 0.35, out: 0.012}},
  fz: [[0.86, 1.015], [1.4, 1.0], [1.85, 0.94], [2.05, 0.87]], hz: [[0.78, 1.05], [1.2, 1.05], [1.8, 0.985], [1.98, 0.915], [2.05, 0.875]], hw: 0.68, hn: 7, fn: 7,
  cab: {u0: -0.52, u1: 0.86, foot: 0.84, head: 0.33, top: 1.68, hb: 0.75, ht: 0.655, qr: -0.35, W: 0.84, doors: [0.8, -0.35], handles: [[-0.28, -0.12]], hm: 'paint', hzz: 0.91, pillars: [], win: [1.12, 1.5, 0.56]},
  bed: {kind: 'step', u1: -0.57, rail: 1.03, floor: 0.68, hb: 0.68, gate: 0.6, fen: 0.68, ft: 0.92, fw: 0.875}, front: '2wd'
});
const {box, add, dec} = T;
// ---- the face: a slim grille in body color, flush lamps with amber ends, a painted bumper
add('black', 2.03, 2.062, -0.46, 0.46, 0.68, 0.83, {t: 'round', rr: 0.02}); T.grid('paint', 2.072, 0.46, 0.68, 0.83, 2, 0, 0.022); add('acc1', 2.07, 2.082, -0.08, 0.08, 0.73, 0.78, {t: 'round', rr: 0.02, k: 'tl'});
add('lens', 2.02, 2.058, 0.48, 0.7, 0.68, 0.83, {t: 'round', rr: 0.02, lens: 1}); add('amber', 1.93, 2.045, 0.705, 0.855, 0.68, 0.825, {t: 'round', rr: 0.02});
T.bumper('paint', 1, 2.17, 0.86, 0.42, 0.64, {d: 0.13, sw: 0.05, rr: 0.04}); add('black', 2.163, 2.174, -0.4, 0.4, 0.46, 0.54); T.plate(2.172, 0.59, 1); add('lens', 2.09, 2.128, 0.6, 0.74, 0.47, 0.55, {t: 'round', rr: 0.02});
// ---- the sides: the splash of lettering along the doors and the box
add('acc1', -0.1, 0.62, 0.84, 0.848, 0.66, 0.72, {k: 'tl'}); add('acc2', -0.2, 0.5, 0.84, 0.848, 0.62, 0.645, {k: 'dw'}); add('trim', -0.55, 0.85, 0.74, 0.845, 0.33, 0.41, {t: 'round', rr: 0.02});
T.mirror('paint', 0.62, 1.05, {w: 0.16, h: 0.13, out: 0.06, d: 0.07}); T.wipers();
// ---- the tail
add('red', -2.42, -2.39, 0.6, 0.69, 0.76, 0.99, {t: 'round', rr: 0.015}); add('clear', -2.421, -2.392, 0.6, 0.69, 0.68, 0.755, {t: 'round', rr: 0.012}); add('acc1', -2.41, -2.396, -0.36, 0.36, 0.8, 0.87, {k: 'tl'}); add('trim', -2.412, -2.396, -0.1, 0.1, 0.94, 0.98);
T.bumper('paint', -1, -2.5, 0.84, 0.42, 0.58, {d: 0.1, sw: 0.04, rr: 0.04}); T.plate(-2.5, 0.5); add('chrome', -2.42, -2.0, 0.45, 0.51, 0.3, 0.36, {t: 'cyl', one: 1});
defineCar('ranger94', {
  car: {
    short: 'Ranger Splash', year: 1994, drive: 'rear', mass: 1500, r: 0.331, fd: 3.73, gears: [3.4, 2.05, 1.31, 1.0, 0.79], rev: 3.4,
    hp: 160, hpRpm: 4200, peakTq: 298, tqPeak: 2800, idle: 750, redline: 5000, gaugeMax: 6000, wb: 2.743, front: 0.57, cyl: 6, inertia: 3.0, stallRpm: 2000,
    grip: [0.81, 0.81], eyeH: 1.35, eyeHor: 0.47, paint: '#e8bf1c', lowFrac: 0.8, idleTq: 0.36, cgH: 0.6, dragMul: 1.45, tank: 62, tow: 1000, bodyRoll: 0.065,
    engine: '4.0 V6: 160 hp at 4,200 rpm, 298 Nm (220 lb-ft) at 2,800 rpm', note: 'Light in the tail: it will step out in the wet, and politely',
    blurb: 'A 1994 Ford Ranger Splash: a small truck dressed for the beach. Yellow all over, a Flareside bed, lettering you could read from the pier. Every town had one, and everyone knew whose it was.',
    dims: {len: 4.67, wid: 1.76, hgt: 1.68}, shape: T.shape({hub: '#dcdee0'}), smooth: T.smooth({mats: {acc1: '#c2267c', acc2: '#1f9a9a'}, wheel: {style: 'alloy', spokes: 5, hub: '#dcdee0'}}), cols: {dw: '#1f9a9a'},
    ix: {dash: '#3a3c40', trim: '#4a4c51', hoodY: 0.63, wheel: 4, cluster: 'box', long: true}
  },
  roster: {tier: 1, name: 'Ford Ranger Splash', price: 7800, years: [1993, 1997]},
  family: 'Ford Ranger', gen: '2nd gen (1993-97)',
  engine: ['Ford 4.0 V6 (Ranger)', 175], maker: 'ford', engineCost: 1100,
  swaps: ['fox87', 'mustang03', 'ls1'], swapInto: ['explorer91'],
  sound: ['v6', {gain: 1.0, pk1: [104, 8]}], esl: 'v6',
  autoBox: {gears: [2.47, 1.47, 1.0, 0.75], rev: 2.1, name: 'A4LD four-speed automatic'}, truck: true, traffic: true, parked: true,
  cabin: {dash: 'nineties', seat: 'bench', seatCol: '#4b4e55', ins: '#5c6068', pat: 'stripe', rear: 'none', floor: 'carpet', doors: 2, cluster: 'box', wheel: 'bag', win: 'crank', hb: 'pedal', radio: 'cass', console: 'none', vents: 'rect', autoShift: 'column'}
});
T.cab3d('ranger94');
}
