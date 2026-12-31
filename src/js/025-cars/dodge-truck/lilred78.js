// The 1978 Dodge Li'l Red Express: a D150 Utiline short bed with the police 360 V8 (225 hp at 3,800 rpm, 400 Nm / 295 lb-ft at
// 3,200), a LoadFlite three-speed automatic, 3.55 axle, 1,700 kg. 115 in between the axles. Trucks escaped the catalyst rule
// that year, and Car and Driver found it the quickest American vehicle to 100 mph. Published: about 7.6 s to 60, a 15.7 s
// quarter at 87. The look: Medium Canyon Red, two chrome exhaust stacks behind the cab, oak on the box, gold letters.
{
const T = truckKit({
  wb: 2.921, W: 0.995, track: 0.81, tw: 0.128, r: 0.35, nose: 2.26, tail: -2.42, nb: 0.56, tb: 0.5, sill: 0.44, belt: 1.12,
  PF: TK.round(0.45, 0.385, 0.44), PR: TK.round(0.45, 0.385, 0.46), flare: {f: {m: 'paint', v: [0.965, 1.006], th: 0.03, zc: 0.385, out: 0.012}},
  fz: [[0.9, 1.1], [1.5, 1.09], [2.26, 1.03]], hz: [[0.82, 1.13], [1.2, 1.13], [1.95, 1.085], [2.26, 1.04]], hw: 0.8,
  cab: {u0: -0.45, u1: 0.92, foot: 0.87, head: 0.42, top: 1.76, hb: 0.88, ht: 0.79, qr: -0.27, doors: [0.86, -0.27], handles: [[-0.2, -0.04]], hm: 'chrome', hzz: 0.98, pillars: [[0.46, 0.48, 'chrome']], win: [1.21, 1.58, 0.68]},
  bed: {kind: 'step', u1: -0.66, rail: 1.12, floor: 0.76, hb: 0.74, gate: 0.66, fen: 0.62, ft: 0.99, fw: 0.99}, front: '2wd'
});
const {box, add, dec} = T;
// ---- the face: the chrome grille of slim bars with a cross through it, single round lamps in square bezels
add('chrome', 2.25, 2.282, -0.95, 0.95, 0.66, 0.985, {t: 'round', rr: 0.012}); add('black', 2.281, 2.288, -0.58, 0.58, 0.69, 0.955); T.grid('chrome', 2.298, 0.58, 0.69, 0.955, 6, 0, 0.012); add('chrome', 2.29, 2.306, -0.022, 0.022, 0.69, 0.955, {one: 1}); for (const v of [0.29]) add('chrome', 2.29, 2.302, v - 0.008, v + 0.008, 0.69, 0.955);
add('black', 2.281, 2.287, 0.62, 0.92, 0.69, 0.955); T.lamp(2.306, 0.77, 0.845, 0.088); add('amber', 2.285, 2.296, 0.64, 0.9, 0.7, 0.738);
T.bumper('chrome', 1, 2.38, 0.985, 0.45, 0.61, {d: 0.1}); T.plate(2.38, 0.52, 1); add('under', 2.05, 2.31, 0.42, 0.5, 0.44, 0.57);
// ---- the sides: gold letters on the doors, a gold line, the oak rails on the box, the step plates
add('acc1', -0.08, 0.6, 0.982, 0.99, 0.8, 0.86, {k: 'am'}); add('acc1', 0.04, 0.48, 0.982, 0.99, 0.72, 0.765, {k: 'am'}); add('acc1', 0.96, 2.16, 0.994, 1.0, 0.985, 0.995, {k: 'am'}); add('amber', 2.06, 2.14, 0.985, 1.003, 0.87, 0.91);
for (const [a, b] of [[-2.27, -1.6], [-1.48, -0.82]]) add('acc2', a, b, 0.738, 0.756, 1.02, 1.09, {k: 'wd'}); add('acc2', -2.38, -0.7, 0.68, 0.755, 1.12, 1.15, {k: 'wd'});
// ---- the stacks: chrome pipes in slotted shields, straight up behind the cab
add('chrome', -0.615, -0.525, 0.83, 0.92, 0.5, 1.95, {t: 'cyl', axis: 'z'}); add('chrome', -0.64, -0.5, 0.805, 0.945, 0.86, 1.62, {t: 'cyl', axis: 'z', k: 's'}); for (let i = 0; i < 6; i++) add('trim', -0.61, -0.53, 0.94, 0.95, 0.94 + i * 0.105, 0.985 + i * 0.105, {});
add('under', -0.6, 0.6, 0.6, 0.7, 0.36, 0.46, {t: 'cyl'});
T.mirror('chrome', 0.64, 1.15, {w: 0.15, h: 0.17, out: 0.09}); T.wipers();
// ---- the tail: oak in a chrome frame across the gate, round-cornered lamps on the box, the chrome bumper
add('acc2', -2.434, -2.415, -0.6, 0.6, 0.76, 1.04, {k: 'wd'}); for (const z of [0.75, 1.03]) add('chrome', -2.44, -2.418, -0.61, 0.61, z, z + 0.018); for (const v of [0.6]) add('chrome', -2.44, -2.418, v - 0.012, v + 0.012, 0.76, 1.04); add('acc1', -2.442, -2.43, -0.46, 0.46, 0.87, 0.94, {k: 'am'});
add('chrome', -2.43, -2.33, 0.745, 0.85, 0.7, 0.93, {t: 'round', rr: 0.015}); add('red', -2.442, -2.42, 0.755, 0.84, 0.78, 0.92); add('clear', -2.442, -2.42, 0.755, 0.84, 0.71, 0.772);
T.bumper('chrome', -1, -2.55, 0.94, 0.45, 0.59, {d: 0.09}); T.plate(-2.55, 0.52); add('under', -2.48, -2.36, 0.4, 0.48, 0.46, 0.56);
defineCar('lilred78', {
  car: {
    fuel: 'carb', short: "Li'l Red Express", year: 1978, drive: 'rear', mass: 1700, r: 0.35, fd: 3.55, gears: [3.09, 1.67, 1.0, 0.73], rev: 3.0, gate: 'p4',
    hp: 225, hpRpm: 3800, peakTq: 400, tqPeak: 3200, idle: 700, redline: 4800, gaugeMax: 6000, wb: 2.921, front: 0.58, cyl: 8, inertia: 3.0, stallRpm: 2200,
    grip: [0.79, 0.79], eyeH: 1.46, eyeHor: 0.47, paint: '#a3191d', lowFrac: 0.82, idleTq: 0.36, cgH: 0.67, dragMul: 1.5, tank: 76, tow: 1360, bodyRoll: 0.075,
    engine: '360 V8, police four-barrel: 225 hp at 3,800 rpm, 400 Nm (295 lb-ft) at 3,200 rpm', note: 'Every one was an automatic: the four-speed is a conversion. The pipes are right by your ear',
    blurb: "A 1978 Dodge Li'l Red Express: a police V8, no catalytic converters, two chrome stacks and real oak. The rules for trucks had a hole in them, and Dodge drove a red one straight through it.",
    dims: {len: 4.95, wid: 2.0, hgt: 1.95}, shape: T.shape({hub: '#d9dadb'}), smooth: T.smooth({mats: {acc1: '#d3a53a', acc2: '#a9743c'}, wheel: {style: 'alloy', spokes: 8, hub: '#d9dadb'}}),
    ix: {dash: '#1f1a18', trim: '#2b2422', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true, long: true}
  },
  roster: {tier: 2, name: "Dodge Li'l Red Express", price: 24000, years: [1978, 1979]},
  family: 'Dodge D-Series and Ram', gen: "D150 Li'l Red Express (1978-79)",
  engine: ['Dodge 360 police V8', 260], maker: 'chrysler', engineCost: 2600,
  swaps: ['charger69', 'challenger70', 'viper96', 'hellcat15'], swapInto: ['powerwagon50', 'ram'],
  sound: ['v8', {lope: 0.32, pk1: [66, 13], gain: 1.3, rasp: 0.24, sub: 0.3}], esl: 'lumpy',
  autoBox: {gears: [2.45, 1.45, 1.0], rev: 2.22, name: 'LoadFlite three-speed automatic'}, factoryBox: 'auto', truck: true,
  cabin: {dash: 'truck', seat: 'bench', seatCol: '#1d1b1b', ins: '#2a2523', pat: 'pleat', rear: 'none', floor: 'carpet', doors: 2, cluster: 'five', wheel: 'three', win: 'crank', wing: true, hb: 'pedal', knob: 'tall', radio: '8trk', console: 'none', vents: 'rect', autoShift: 'column', accent: '#8a5f33'}
});
T.cab3d('lilred78');
}
