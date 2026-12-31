// The 1991 GMC Syclone: a Sonoma pickup with a turbocharged, intercooled 4.3 V6 (280 hp at 4,400 rpm, 475 Nm / 350 lb-ft at
// 3,600, 14 psi), a four-speed automatic and full-time all-wheel drive, 35% to the front and 65% to the rear. 1,630 kg,
// 108 in between the axles, 4.585 m long, 1.73 wide, 1.52 high, 245/50R16 tires. Published: 4.3 to 4.6 s to 60, a
// 13.4 s quarter, 126 mph. The 3.42 axle is from memory. The look: all black, lowered, a deep air dam with round fog lamps,
// cladding along the sills, a soft cover over the bed, turbine wheels, red letters.
{
const T = truckKit({
  wb: 2.75, W: 0.865, track: 0.72, tw: 0.122, r: 0.326, nose: 2.07, tail: -2.35, nb: 0.4, tb: 0.36, sill: 0.3, belt: 0.95,
  PF: TK.flat(0.41, 0.71, 0.3, 0.38, 0.17), PR: TK.flat(0.41, 0.71, 0.3, 0.32, 0.17), flare: {m: 'paint', v: [0.84, 0.878], th: 0.03, zc: 0.34, out: 0.012, flat: 1},
  fz: [[0.78, 0.94], [1.4, 0.925], [2.07, 0.845]], hz: [[0.7, 0.965], [1.2, 0.96], [1.8, 0.905], [2.07, 0.85]], hw: 0.7,
  cab: {u0: -0.52, u1: 0.8, foot: 0.74, head: 0.2, top: 1.52, hb: 0.755, ht: 0.64, qr: -0.38, doors: [0.76, -0.36], handles: [[-0.29, -0.14]], hm: 'paint', hzz: 0.84, pillars: [], win: [1.04, 1.36, 0.56]},
  bed: {u1: -0.57, rail: 0.95, floor: 0.62, wall: 0.09, gate: 0.63}, front: 'ifs', dv: 0.15, tc: 0
});
const {box, add, dec} = T;
TK.sonoma(T, 2.07);
// ---- the sides: cladding along the sills, red letters, the bed's cover
add('paint', -0.94, 0.95, 0.8, 0.89, 0.27, 0.4, {t: 'round', rr: 0.02}); T.side('trim', 0.565, 0.59, {t: 0.008, u1: 1.98}); T.side('acc1', 0.6, 0.606, {flat: 1, k: 'tr', u1: 1.98});
add('acc1', 0.02, 0.42, 0.862, 0.87, 0.635, 0.685, {k: 'tr'}); add('red', -2.28, -2.2, 0.862, 0.872, 0.68, 0.73, {k: 'tr'});
add('cloth', -2.32, -0.6, -0.8, 0.8, 0.945, 0.97, {k: 'rk'}); for (const u of [-1.75, -1.2]) add('trim', u, u + 0.02, -0.79, 0.79, 0.965, 0.975, {k: 'ks'});
T.mirror('paint', 0.56, 0.97, {w: 0.17, h: 0.13, out: 0.06, d: 0.07}); T.wipers();
// ---- the tail
add('red', -2.365, -2.34, 0.66, 0.84, 0.66, 0.88); add('amber', -2.366, -2.342, 0.66, 0.84, 0.6, 0.655); add('clear', -2.366, -2.342, 0.66, 0.84, 0.54, 0.595); add('acc1', -2.36, -2.348, -0.4, 0.4, 0.74, 0.8, {k: 'tr'}); add('trim', -2.362, -2.346, -0.1, 0.1, 0.86, 0.9);
T.bumper('paint', -1, -2.43, 0.85, 0.32, 0.5, {d: 0.1, sw: 0.03}); T.plate(-2.43, 0.43); add('chrome', -2.4, -2.05, 0.5, 0.57, 0.24, 0.31, {t: 'cyl', one: 1});
defineCar('syclone91', {
  car: {
    short: 'Syclone', year: 1991, drive: 'awd', awdFront: 0.35, mass: 1630, r: 0.326, fd: 3.42, gears: [2.95, 1.94, 1.34, 1.0, 0.73], rev: 2.76,
    hp: 280, hpRpm: 4400, peakTq: 475, tqPeak: 3600, idle: 700, redline: 4900, gaugeMax: 6000, wb: 2.75, front: 0.62, cyl: 6, inertia: 2.8, stockTurbo: true, boostPsi: 14, spoolLo: 1400, spoolHi: 2600, offBoost: 0.75, stallRpm: 3000,
    grip: [0.87, 0.87], launchGrip: 1.3, eyeH: 1.2, eyeHor: 0.47, paint: '#131416', lowFrac: 0.72, idleTq: 0.3, cgH: 0.56, dragMul: 1.25, tank: 76, tow: 225, bodyRoll: 0.05,
    engine: '4.3 turbo V6, intercooled: 280 hp at 4,400 rpm, 475 Nm (350 lb-ft) at 3,600 rpm, 14 psi', note: 'All four wheels, all the time. Hold the brake, build the boost, let go. Every one was an automatic: the five-speed is a conversion',
    blurb: 'A 1991 GMC Syclone: a little black pickup that Car and Driver raced against a Ferrari, and the Ferrari lost. All-wheel drive, 14 pounds of boost, and a sticker telling you not to carry more than 500 pounds.',
    dims: {len: 4.585, wid: 1.73, hgt: 1.52}, shape: T.shape({hub: '#6a6c70'}), smooth: T.smooth({mats: {acc1: '#c8232b'}, wheel: {style: 'alloy', spokes: 12, hub: '#6a6c70'}}),
    ix: {dash: '#17181a', trim: '#202124', hoodY: 0.63, wheel: 4, cluster: 'box', long: true}
  },
  roster: {tier: 3, name: 'GMC Syclone', price: 42000, years: [1991, 1991]},
  family: 'GMC Syclone and Typhoon', gen: 'Syclone (1991)',
  engine: ['GMC 4.3 turbo V6', 205], maker: 'gm', engineCost: 6500,
  swaps: ['gn87', 'vette4', 'ls1', 'vette6'], swapInto: ['gn87'],
  sound: ['v6', {gain: 1.1, whistle: 1.7, pk1: [88, 9]}], esl: 'v6',
  autoBox: {gears: [3.06, 1.63, 1.0, 0.7], rev: 2.29, name: '4L60 four-speed automatic'}, factoryBox: 'auto', safety: 'abs', truck: true,
  badge: ['GMC', '<rect x="4" y="11" width="32" height="18" rx="3" fill="#1b1d20" stroke="#c9ccd0" stroke-width="1.5"/><path d="M14 16.500H8.500v7H14v-3.500h-2.500M17 24v-8l3 4.500 3-4.500v8M32 16.500h-5.500v7H32" fill="none" stroke="#d4262e" stroke-width="2.2"/>'],
  cabin: {dash: 'eighties', seat: 'bucket', seatCol: '#1b1c1f', ins: '#26272a', pat: 'plain', stitch: '#c8232b', rear: 'none', floor: 'carpet', doors: 2, cluster: 'box', wheel: 'four', win: 'power', hb: 'pedal', radio: 'cass', console: 'long', vents: 'rect', autoShift: 'console'}
});
T.cab3d('syclone91');
}
