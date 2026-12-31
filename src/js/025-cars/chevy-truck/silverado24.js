// The 2024 Chevrolet Silverado 1500 RST crew cab 4x4 (4th generation): the 6.2 V8 (420 hp at 5,600 rpm, 624 Nm / 460 lb-ft at
// 4,100), a ten-speed automatic, 3.23 axles, 2,460 kg. 147.5 in between the axles, 5.89 m long, 2.06 wide, 1.92 high. Published
// 0-60: 5.4 s. The ratios are the ten-speed it shares with Ford. The look: a low wide face on two floors, thin running lamps
// over the grille's ends with the headlamps beneath them, one color all over, sharp creases over the wheels, a short bed.
{
const T = truckKit({
  wb: 3.747, W: 1.01, track: 0.855, tw: 0.137, r: 0.415, nose: 2.7, tail: -2.96, nb: 0.68, tb: 0.6, sill: 0.52, belt: 1.25,
  PF: TK.flat(0.52, 0.96, 0.52, 0.66, 0.2), PR: TK.flat(0.52, 0.96, 0.52, 0.6, 0.2), flare: {m: 'paint', v: [0.985, 1.032], th: 0.045, zc: 0.5, out: 0.014, flat: 1},
  fz: [[1.4, 1.235], [2.1, 1.225], [2.55, 1.17], [2.7, 1.1]], hz: [[1.46, 1.275], [2.0, 1.285], [2.45, 1.24], [2.63, 1.17], [2.7, 1.12]], hw: 0.8, hn: 7, fn: 7,
  cab: {u0: -1.12, u1: 1.4, foot: 1.48, head: 0.87, top: 1.92, hb: 0.885, ht: 0.755, qr: -0.92, doors: [1.34, 0.16, -0.92], handles: [[0.24, 0.42], [-0.82, -0.64]], hm: 'paint', hzz: 1.1, pillars: [[0.08, 0.21, 'trim']], win: [1.36, 1.72, 0.66]},
  bed: {u1: -1.17, rail: 1.29, floor: 0.9, wall: 0.1, gate: 0.77, cap: 1}, front: 'ifs', dv: 0.2, tc: 0.2
});
const {box, add, dec} = T;
// ---- the face
add('trim', 2.67, 2.735, -0.72, 0.72, 0.72, 1.09, {t: 'round', rr: 0.03}); add('black', 2.732, 2.742, -0.68, 0.68, 0.74, 1.0, {t: 'round', rr: 0.02}); T.grid('trim', 2.75, 0.67, 0.75, 0.99, 4, 9, 0.011); add('paint', 2.73, 2.76, -0.72, 0.72, 1.0, 1.03, {t: 'round', rr: 0.01}); add('trim', 2.752, 2.772, -0.12, 0.12, 0.955, 1.0, {}); add('trim', 2.752, 2.774, -0.045, 0.045, 0.935, 1.02, {});
add('clear', 2.6, 2.725, 0.6, 0.97, 1.04, 1.075, {t: 'round', rr: 0.01}); add('trim', 2.56, 2.71, 0.7, 0.99, 0.72, 1.035, {t: 'round', rr: 0.03}); add('lens', 2.6, 2.726, 0.745, 0.94, 0.9, 0.985, {t: 'round', rr: 0.015, lens: 1}); add('lens', 2.6, 2.724, 0.745, 0.94, 0.8, 0.88, {t: 'round', rr: 0.015}); add('amber', 2.5, 2.64, 0.975, 1.014, 0.78, 1.02, {t: 'round', rr: 0.015});
T.bumper('paint', 1, 2.82, 1.005, 0.47, 0.71, {d: 0.15, sw: 0.07, rr: 0.035}); add('black', 2.812, 2.826, -0.56, 0.56, 0.5, 0.6); T.plate(2.828, 0.655, 1); add('trim', 2.45, 2.79, -0.9, 0.9, 0.35, 0.49, {t: 'round', rr: 0.03}); add('trim', 2.72, 2.84, 0.32, 0.38, 0.4, 0.48, {t: 'cyl'});
// ---- the sides: the sharp shoulder over each wheel, badges
T.side('trim', 0.53, 0.59, {t: 0.02, u1: 2.55}); add('trim', 1.5, 1.84, 1.008, 1.018, 1.05, 1.09, {k: 'k'}); for (const u of [T.F, T.R]) add('paint', u - 0.66, u + 0.62, 0.99, 1.026, 1.07, 1.1, {t: 'round', rr: 0.012}); add('trim', -1.08, 1.36, 0.94, 1.07, 0.43, 0.49, {t: 'round', rr: 0.02});
T.mirror('paint', 1.14, 1.29, {w: 0.18, h: 0.2, out: 0.07, d: 0.1, rr: 0.03}); T.wipers();
// ---- the tail
add('red', -2.982, -2.95, 0.8, 0.99, 0.88, 1.24, {t: 'round', rr: 0.02}); add('clear', -2.986, -2.96, 0.83, 0.96, 1.0, 1.08, {t: 'round', rr: 0.012}); add('trim', -2.98, -2.958, -0.12, 0.12, 1.12, 1.165); add('trim', -2.976, -2.958, -0.44, 0.44, 0.92, 0.98);
T.bumper('paint', -1, -3.07, 0.99, 0.51, 0.72, {d: 0.12, rr: 0.03}); T.plate(-3.07, 0.61); add('trim', -3.06, -2.97, -0.4, 0.4, 0.715, 0.727); add('chrome', -3.04, -2.6, 0.62, 0.74, 0.4, 0.48, {t: 'round', rr: 0.02});
defineCar('silverado24', {
  car: {
    short: 'Silverado RST', year: 2024, drive: 'rear', partTime: true, lowRange: 2.72, mass: 2460, r: 0.415, fd: 3.23, gears: [4.17, 2.34, 1.52, 1.14, 0.87, 0.69], rev: 3.4,
    hp: 420, hpRpm: 5600, peakTq: 624, tqPeak: 4100, idle: 600, redline: 6000, gaugeMax: 7000, wb: 3.747, front: 0.58, cyl: 8, inertia: 3.0, stallRpm: 2200,
    grip: [0.83, 0.83], launchGrip: 1.4, eyeH: 1.64, eyeHor: 0.47, paint: '#7d161d', lowFrac: 0.8, idleTq: 0.35, cgH: 0.74, dragMul: 1.55, tank: 91, tow: 5000, bodyRoll: 0.06, offGrip: 0.83, offDrag: 0.3, wade: 0.65,
    engine: '6.2 V8 (L87): 420 hp at 5,600 rpm, 624 Nm (460 lb-ft) at 4,100 rpm', note: 'Every one is a ten-speed automatic: the six-speed is a conversion. Press {k:h} for 2H, 4H and 4L',
    blurb: 'A 2024 Chevrolet Silverado RST: the last big V8 that starts at a stoplight without anyone looking up. Four doors, ten gears, and a hood you could land a small aircraft on.',
    dims: {len: 5.89, wid: 2.063, hgt: 1.92}, shape: T.shape({hub: '#2c2e31'}), smooth: T.smooth({wheel: {style: 'alloy', spokes: 6, hub: '#3a3c40'}}),
    ix: {dash: '#1f2124', trim: '#2f3135', hoodY: 0.63, wheel: 4, cluster: 'pod', upright: true, long: true}
  },
  roster: {tier: 3, name: 'Chevrolet Silverado RST', price: 48000, years: [2022, 2024]},
  family: 'Chevrolet C/K and Silverado', gen: '4th gen Silverado 1500 (2019-)',
  engine: ['Chevrolet 6.2 V8 (L87)', 210], maker: 'gm', engineCost: 9000,
  swaps: ['ls1', 'vette6', 'duramax06'], swapInto: ['s1098', 'c1085', 'ss454', 'c1072'],
  sound: ['v8', {lope: 0.14, pk1: [76, 10], gain: 1.1, sub: 0.25}], esl: 'sbcY',
  autoBox: {gears: [4.7, 2.99, 2.15, 1.8, 1.52, 1.28, 1.0, 0.85, 0.69, 0.64], rev: 4.87, name: 'ten-speed automatic'}, factoryBox: 'auto', safety: 'abs tcs', truck: true, traffic: true, parked: true,
  cabin: {dash: 'truck', seat: 'bucket', seatCol: '#1f2023', ins: '#303237', pat: 'perf', stitch: '#b3242b', rear: 'crew', floor: 'carpet', doors: 4, cluster: 'pod', wheel: 'modern', win: 'power', hb: 'button', radio: 'nav', console: 'high', overhead: true, autoShift: 'column'}
});
T.cab3d('silverado24');
}
