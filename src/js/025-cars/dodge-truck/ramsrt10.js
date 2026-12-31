// The 2004 Dodge Ram SRT-10 regular cab: the Viper's 8.3 V10 (500 hp at 5,600 rpm, 712 Nm / 525 lb-ft at 4,200) and its Tremec
// six-speed in a half-ton pickup. 2,330 kg, 120.5 in between the axles, 2.03 m wide, 1.89 high, 305/40R22 tires. Published:
// 4.9 s to 60, a 13.6 s quarter at 106, 154 mph (a record for a pickup). The 4.10 axle and the 5.16 m length are from memory.
// The look: the big rig hood standing above its fenders, a crosshair grille, a hood scoop, a deep nose, a wing on the gate.
{
const T = truckKit({
  wb: 3.061, W: 1.01, track: 0.85, tw: 0.152, r: 0.401, nose: 2.36, tail: -2.58, nb: 0.5, tb: 0.46, sill: 0.4, belt: 1.17,
  PF: TK.round(0.485, 0.43, 0.4), PR: TK.round(0.485, 0.43, 0.42), flare: {m: 'paint', v: [0.98, 1.02], th: 0.034, zc: 0.43, out: 0.014},
  fz: [[1.0, 1.13], [1.6, 1.12], [2.1, 1.05], [2.36, 0.95]], hz: [[0.92, 1.2], [1.4, 1.215], [2.05, 1.18], [2.3, 1.11], [2.36, 1.08]], hw: 0.8, step: 0.045, stepN: 0.06, hn: 8, fn: 9,
  cab: {u0: -0.58, u1: 1.0, foot: 1.04, head: 0.46, top: 1.885, hb: 0.885, ht: 0.77, qr: -0.4, doors: [0.94, -0.4], handles: [[-0.32, -0.14]], hm: 'paint', hzz: 1.03, pillars: [], win: [1.28, 1.68, 0.68]},
  bed: {u1: -0.63, rail: 1.19, floor: 0.8, wall: 0.1, gate: 0.74}, front: '2wd'
});
const {box, add, dec} = T;
// ---- the face: the tall painted crosshair grille leading the lamps, a deep nose with a wide mouth
add('paint', 2.3, 2.42, -0.5, 0.5, 0.68, 1.09, {t: 'round', rr: 0.05}); add('black', 2.412, 2.428, -0.42, 0.42, 0.735, 1.03, {t: 'round', rr: 0.02}); T.grid('trim', 2.434, 0.41, 0.74, 1.025, 5, 9, 0.008); add('paint', 2.424, 2.446, -0.43, 0.43, 0.865, 0.905); add('paint', 2.424, 2.446, -0.024, 0.024, 0.73, 1.035, {one: 1}); add('chrome', 2.444, 2.454, -0.05, 0.05, 0.85, 0.92, {t: 'cyl', one: 1});
add('trim', 2.24, 2.375, 0.53, 0.93, 0.71, 0.92, {t: 'round', rr: 0.03}); add('lens', 2.26, 2.387, 0.555, 0.82, 0.73, 0.905, {t: 'round', rr: 0.03, lens: 1}); add('amber', 2.22, 2.37, 0.83, 0.955, 0.73, 0.89, {t: 'round', rr: 0.02});
T.bumper('paint', 1, 2.48, 1.0, 0.36, 0.68, {d: 0.18, sw: 0.08, rr: 0.05}); add('black', 2.473, 2.486, -0.5, 0.5, 0.42, 0.58); T.grid('trim', 2.492, 0.49, 0.42, 0.58, 3, 0, 0.009); add('trim', 2.38, 2.415, 0.68, 0.84, 0.44, 0.6, {t: 'cyl'}); add('lens', 2.4, 2.424, 0.695, 0.825, 0.455, 0.585, {t: 'cyl'}); T.plate(2.487, 0.63, 1);
add('trim', 2.1, 2.46, -0.92, 0.92, 0.27, 0.37, {t: 'round', rr: 0.03});
// the scoop
add('paint', 1.35, 1.98, -0.3, 0.3, 1.18, 1.265, {t: 'round', rr: 0.03, zf: 1.255}); add('black', 1.97, 1.986, -0.25, 0.25, 1.195, 1.245);
// ---- the sides: skirts, letters
add('paint', -0.98, 0.98, 0.9, 1.005, 0.3, 0.43, {t: 'round', rr: 0.03}); add('chrome', 0.2, 0.55, 1.0, 1.007, 0.7, 0.75, {k: 'c'});
T.mirror('paint', 0.72, 1.2, {w: 0.2, h: 0.19, out: 0.05, d: 0.09, rr: 0.04}); T.wipers();
// ---- the tail: tall lamps, the wing along the gate, two pipes
add('red', -2.6, -2.57, 0.8, 0.985, 0.86, 1.13, {t: 'round', rr: 0.02}); add('clear', -2.601, -2.572, 0.8, 0.985, 0.77, 0.855, {t: 'round', rr: 0.02}); add('chrome', -2.592, -2.576, -0.3, 0.3, 0.82, 0.88, {k: 'c'}); add('trim', -2.592, -2.576, -0.1, 0.1, 1.06, 1.1);
add('paint', -2.68, -2.5, -0.97, 0.97, 1.2, 1.24, {t: 'round', rr: 0.018}); add('paint', -2.58, -2.52, 0.84, 0.96, 1.18, 1.21);
T.bumper('paint', -1, -2.68, 0.99, 0.38, 0.62, {d: 0.13, sw: 0.05, rr: 0.05}); T.plate(-2.68, 0.52); add('chrome', -2.66, -2.3, 0.58, 0.69, 0.26, 0.37, {t: 'cyl'});
defineCar('ramsrt10', {
  car: {
    short: 'Ram SRT-10', year: 2004, drive: 'rear', mass: 2330, r: 0.401, fd: 4.1, gears: [2.66, 1.78, 1.3, 1.0, 0.74, 0.5], rev: 2.9, gate: 'l6',
    hp: 500, hpRpm: 5600, peakTq: 712, tqPeak: 4200, idle: 750, redline: 6000, gaugeMax: 7000, wb: 3.061, front: 0.58, cyl: 10, inertia: 3.2, stallRpm: 2300,
    grip: [0.92, 0.92], launchGrip: 1.15, eyeH: 1.52, eyeHor: 0.47, paint: '#b01f24', lowFrac: 0.8, idleTq: 0.36, cgH: 0.68, dragMul: 1.55, tank: 98, tow: 680, bodyRoll: 0.05,
    engine: '8.3 V10 from the Viper: 500 hp at 5,600 rpm, 712 Nm (525 lb-ft) at 4,200 rpm', note: 'A Viper with a tailgate. First gear and full gas is a long black line',
    blurb: 'A 2004 Dodge Ram SRT-10: somebody at Dodge had a Viper engine left over and a pickup with nothing in it. 154 mph, a record for a pickup truck, with the drag of a small barn.',
    dims: {len: 5.16, wid: 2.029, hgt: 1.89}, shape: T.shape({hub: '#c3c6ca'}), smooth: T.smooth({wheel: {style: 'alloy', spokes: 5, hub: '#c3c6ca'}}),
    ix: {dash: '#1f2023', trim: '#2c2d31', hoodY: 0.63, wheel: 4, cluster: 'pod', upright: true, long: true}
  },
  roster: {tier: 3, name: 'Dodge Ram SRT-10', price: 31000, years: [2004, 2006]},
  family: 'Dodge D-Series and Ram', gen: '3rd gen Ram SRT-10 (2004-06)',
  engine: ['Dodge 8.3 V10', 320], maker: 'chrysler', engineCost: 14000,
  swaps: ['hellcat15', 'viper96', 'ram'], swapInto: ['viper96', 'ram', 'lilred78'],
  sound: ['v10', {gain: 1.2, sub: 0.36}], esl: 'v10',
  autoBox: {gears: [2.45, 1.45, 1.0, 0.69], fd: 4.56, rev: 2.21, name: 'four-speed automatic (from the Quad Cab)'}, safety: 'abs', truck: true, parked: true,
  cabin: {dash: 'truck', seat: 'sport', seatCol: '#1d1e21', ins: '#34363b', pat: 'plain', stitch: '#b01f24', rear: 'none', floor: 'carpet', doors: 2, cluster: 'pod', wheel: 'bag3', win: 'power', hb: 'pedal', radio: 'cd', console: 'long', accent: '#a7abb0'}
});
T.cab3d('ramsrt10');
}
