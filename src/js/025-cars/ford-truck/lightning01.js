// The 2001 Ford SVT F-150 Lightning (the second Lightning, 1999-2004): the 5.4 V8 with an Eaton supercharger at 8 psi (380 hp
// at 4,750 rpm, 610 Nm / 450 lb-ft at 3,250), a 4R100 four-speed automatic, 3.73 axle, 295/45R18 tires, 2,120 kg. 119.7 in
// between the axles. Published 0-60: 5.2 to 5.8 s. Length (5.27 m), width (2.01), height (1.80) and weight are from memory.
// The look: the rounded 1997 F-150 dropped on its wheels, the Flareside bed's round fenders, a honeycomb grille, a deep nose
// with round fog lamps, two pipes out ahead of the right rear tire.
{
const T = truckKit({
  wb: 3.043, W: 1.0, track: 0.82, tw: 0.147, r: 0.361, nose: 2.33, tail: -2.68, nb: 0.46, tb: 0.44, sill: 0.36, belt: 1.09,
  PF: TK.round(0.455, 0.385, 0.36), PR: TK.round(0.455, 0.385, 0.38), flare: {f: {m: 'paint', v: [0.975, 1.008], th: 0.03, zc: 0.385, out: 0.012}},
  fz: [[0.98, 1.075], [1.6, 1.045], [2.1, 0.95], [2.33, 0.86]], hz: [[0.9, 1.115], [1.4, 1.115], [2.0, 1.03], [2.25, 0.92], [2.33, 0.87]], hw: 0.8, hn: 8, fn: 9, rt: 0.08,
  cab: {u0: -0.56, u1: 0.98, foot: 1.0, head: 0.44, top: 1.8, hb: 0.87, ht: 0.745, qr: -0.38, W: 0.97, doors: [0.92, -0.38], handles: [[-0.3, -0.13]], hm: 'paint', hzz: 0.96, pillars: [], win: [1.19, 1.59, 0.66]},
  bed: {kind: 'step', u1: -0.6, rail: 1.1, floor: 0.72, hb: 0.82, gate: 0.74, fen: 0.82, ft: 1.0, fw: 1.005}, front: '2wd'
});
const {box, add, dec} = T;
// ---- the face: the oval-cornered honeycomb grille, wide lamps wrapping the corners, the deep painted bumper
add('paint', 2.3, 2.365, -0.56, 0.56, 0.64, 0.85, {t: 'round', rr: 0.03}); add('black', 2.362, 2.372, -0.5, 0.5, 0.675, 0.82, {t: 'round', rr: 0.03}); T.grid('trim', 2.38, 0.49, 0.68, 0.815, 4, 13, 0.01); add('acc1', 2.372, 2.386, -0.1, 0.1, 0.715, 0.78, {t: 'round', rr: 0.02, k: 'tl'});
add('trim', 2.24, 2.345, 0.57, 0.955, 0.65, 0.83, {t: 'round', rr: 0.03}); add('lens', 2.26, 2.355, 0.59, 0.84, 0.665, 0.815, {t: 'round', rr: 0.03, lens: 1}); add('amber', 2.2, 2.33, 0.845, 0.975, 0.665, 0.81, {t: 'round', rr: 0.02});
T.bumper('paint', 1, 2.47, 0.99, 0.34, 0.625, {d: 0.17, sw: 0.07, rr: 0.05}); add('black', 2.462, 2.475, -0.55, 0.55, 0.39, 0.5); T.grid('trim', 2.482, 0.54, 0.39, 0.5, 2, 9, 0.009); add('trim', 2.38, 2.42, 0.66, 0.82, 0.375, 0.535, {t: 'cyl'}); add('lens', 2.4, 2.43, 0.675, 0.805, 0.39, 0.52, {t: 'cyl'}); T.plate(2.478, 0.565, 1);
add('paint', 2.1, 2.38, -0.9, 0.9, 0.25, 0.36, {t: 'round', rr: 0.03});
// ---- the sides
add('paint', -0.95, 0.98, 0.86, 0.985, 0.28, 0.39, {t: 'round', rr: 0.03}); add('chrome', -1.02, -0.78, 0.86, 1.0, 0.24, 0.3, {t: 'round', rr: 0.02}); add('acc1', 0.1, 0.62, 0.968, 0.976, 0.62, 0.66, {k: 'tl'});
T.mirror('paint', 0.68, 1.1, {w: 0.19, h: 0.17, out: 0.05, d: 0.09, rr: 0.04}); T.wipers();
// ---- the tail: upright rounded lamps on the narrow bed, the painted bumper
add('red', -2.7, -2.67, 0.735, 0.83, 0.8, 1.05, {t: 'round', rr: 0.02}); add('clear', -2.701, -2.672, 0.735, 0.83, 0.71, 0.795, {t: 'round', rr: 0.02}); add('acc1', -2.69, -2.676, -0.3, 0.3, 0.79, 0.84, {k: 'tl'}); add('trim', -2.692, -2.676, -0.1, 0.1, 1.0, 1.04);
T.bumper('paint', -1, -2.8, 0.98, 0.36, 0.58, {d: 0.14, sw: 0.05, rr: 0.05}); T.plate(-2.8, 0.49); add('paint', -2.72, -2.66, -0.76, 0.76, 1.09, 1.125, {t: 'round', rr: 0.012});
defineCar('lightning01', {
  car: {
    short: 'SVT Lightning', year: 2001, drive: 'rear', mass: 2120, r: 0.361, fd: 3.73, gears: [3.38, 2.0, 1.32, 1.0, 0.68], rev: 3.15,
    hp: 380, hpRpm: 4750, peakTq: 610, tqPeak: 3250, idle: 700, redline: 5250, gaugeMax: 6000, wb: 3.043, front: 0.58, cyl: 8, inertia: 3.2, stockSC: true, boostPsi: 8, stallRpm: 2400,
    curve: [[0, 0], [600, 330], [1200, 470], [2000, 575], [2600, 600], [3250, 610], [4000, 598], [4750, 570], [5250, 500], [5800, 320]],
    grip: [0.87, 0.87], launchGrip: 1.25, eyeH: 1.45, eyeHor: 0.47, paint: '#b9bdc2', lowFrac: 0.8, idleTq: 0.35, cgH: 0.64, dragMul: 1.25, tank: 95, tow: 2270, bodyRoll: 0.05,
    engine: 'Supercharged 5.4 V8: 380 hp at 4,750 rpm, 610 Nm (450 lb-ft) at 3,250 rpm, 8 psi', note: 'All of the torque, all of the time, and nothing over the back axle. Every one was an automatic: the five-speed is a conversion',
    blurb: 'A 2001 Ford SVT F-150 Lightning: a supercharger, 18-inch wheels and side pipes on a work truck. For five years it was the quickest thing you could tow a boat with, and the boat did not enjoy it.',
    dims: {len: 5.27, wid: 2.01, hgt: 1.8}, shape: T.shape({hub: '#cdd0d3'}), smooth: T.smooth({mats: {acc1: '#b3242b'}, wheel: {style: 'alloy', spokes: 5, hub: '#cdd0d3'}}),
    ix: {dash: '#242529', trim: '#33353a', hoodY: 0.63, wheel: 4, cluster: 'pod', upright: true, long: true}
  },
  roster: {tier: 3, name: 'Ford SVT F-150 Lightning', price: 26000, years: [1999, 2004]},
  family: 'Ford F-150', gen: '10th gen SVT Lightning (1999-2004)',
  engine: ['Ford supercharged 5.4 V8', 295], maker: 'ford', engineCost: 7500,
  swaps: ['mustang03', 'mustang18', 'fe427', 'ls1', 'raptor11'], swapInto: ['f15077', 'mustang03', 'raptor11', 'f10056'],
  sound: ['v8', {lope: 0.16, pk1: [70, 12], gain: 1.2, sub: 0.3, rasp: 0.12}], esl: 'sbcY',
  autoBox: {gears: [2.71, 1.54, 1.0, 0.71], rev: 2.18, name: '4R100 four-speed automatic'}, factoryBox: 'auto', safety: 'abs', truck: true, parked: true,
  cabin: {dash: 'truck', seat: 'sport', seatCol: '#2a2b2f', ins: '#4a4d54', pat: 'plain', rear: 'none', floor: 'carpet', doors: 2, cluster: 'pod', wheel: 'bag', win: 'power', hb: 'pedal', radio: 'cd', console: 'long', autoShift: 'column', gauge: {face: '#e6e6e0', ring: '#9a9da2', tick: '#1a1a1a', ink: '#1a1a1a', needle: '#e8331f', hub: '#2a2a2a', sub: '#3a3a3a'}}
});
T.cab3d('lightning01');
}
