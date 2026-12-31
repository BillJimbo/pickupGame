// The 1992 GMC Typhoon: the Syclone's turbo V6 and all-wheel drive in the two-door Jimmy (1992-93, 4,697 built). 280 hp,
// 475 Nm, 1,734 kg, 100.5 in between the axles, 4.326 m long, 1.732 wide, 1.524 high. Published 0-60: 5.3 s. The look: the
// Syclone's nose, a short tall wagon back with long side windows, gray cladding below, turbine wheels.
{
const T = truckKit({
  wb: 2.553, W: 0.866, track: 0.72, tw: 0.122, r: 0.326, nose: 1.965, tail: -2.12, nb: 0.4, tb: 0.36, sill: 0.3, belt: 0.95,
  PF: TK.flat(0.41, 0.71, 0.3, 0.38, 0.17), PR: TK.flat(0.41, 0.71, 0.3, 0.32, 0.17), flare: {m: 'acc2', v: [0.84, 0.879], th: 0.03, zc: 0.34, out: 0.012, flat: 1},
  fz: [[0.68, 0.94], [1.3, 0.925], [1.965, 0.845]], hz: [[0.6, 0.965], [1.1, 0.96], [1.7, 0.905], [1.965, 0.85]], hw: 0.7,
  cab: {u0: -0.8, u1: 0.7, foot: 0.64, head: 0.1, top: 1.52, hb: 0.755, ht: 0.655, qr: -1.92, doors: [0.66, -0.5], handles: [[-0.43, -0.28]], hm: 'paint', hzz: 0.84, pillars: [[-0.58, -0.47, 'paint']], win: [1.0, 1.38, 0.62]},
  bed: null, front: 'ifs', dv: 0.15, tc: -0.1
});
const {box, add, dec} = T;
TK.sonoma(T, 1.965);
// ---- the sides: gray cladding from the sills to the rub strip
add('acc2', -0.84, 0.84, 0.8, 0.89, 0.27, 0.4, {t: 'round', rr: 0.02, k: 'dw'}); T.side('acc2', 0.4, 0.565, {flat: 1, k: 'dw', u1: 1.9}); T.side('trim', 0.565, 0.59, {t: 0.008, u1: 1.88});
add('acc1', -0.08, 0.36, 0.866, 0.873, 0.635, 0.685, {k: 'tr'}); add('red', -2.06, -1.98, 0.862, 0.873, 0.68, 0.73, {k: 'tr'}); add('trim', -1.75, -0.2, 0.52, 0.545, 1.525, 1.555); for (const u of [-1.7, -0.95, -0.25]) add('trim', u, u + 0.05, 0.52, 0.545, 1.5, 1.53);
T.mirror('paint', 0.46, 0.97, {w: 0.17, h: 0.13, out: 0.06, d: 0.07}); T.wipers();
// ---- the tail: lamps beside the drop gate, the plate in the bumper
add('red', -2.135, -2.11, 0.7, 0.85, 0.62, 0.86); add('amber', -2.136, -2.112, 0.7, 0.85, 0.555, 0.615); dec('tail', 0.66, 0.667, 0.52, 0.94, 'seam'); add('acc1', -2.13, -2.118, -0.36, 0.36, 0.72, 0.775, {k: 'tr'}); add('trim', -2.133, -2.117, -0.1, 0.1, 0.84, 0.875);
T.bumper('acc2', -1, -2.2, 0.85, 0.32, 0.5, {d: 0.1, sw: 0.03}); T.plate(-2.2, 0.43); add('chrome', -2.17, -1.85, 0.5, 0.57, 0.24, 0.31, {t: 'cyl', one: 1});
defineCar('typhoon92', {
  car: {
    cols: {dw: '#5d6165', wd: '#5d6165'}, short: 'Typhoon', year: 1992, drive: 'awd', awdFront: 0.35, mass: 1734, r: 0.326, fd: 3.42, gears: [2.95, 1.94, 1.34, 1.0, 0.73], rev: 2.76,
    hp: 280, hpRpm: 4400, peakTq: 475, tqPeak: 3600, idle: 700, redline: 4900, gaugeMax: 6000, wb: 2.553, front: 0.58, cyl: 6, inertia: 2.8, stockTurbo: true, boostPsi: 14, spoolLo: 1400, spoolHi: 2600, offBoost: 0.75, stallRpm: 3000,
    grip: [0.86, 0.86], launchGrip: 1.15, eyeH: 1.2, eyeHor: 0.47, paint: '#17646c', lowFrac: 0.72, idleTq: 0.3, cgH: 0.6, dragMul: 1.25, tank: 76, tow: 900, bodyRoll: 0.055,
    engine: '4.3 turbo V6, intercooled: 280 hp at 4,400 rpm, 475 Nm (350 lb-ft) at 3,600 rpm, 14 psi', note: 'All-wheel drive and short: it turns quicker than the Syclone. Every one was an automatic: the five-speed is a conversion',
    blurb: 'A 1992 GMC Typhoon: everything that made the Syclone famous, plus a back seat. The groceries get home in the same 5.3 seconds to 60 as you do.',
    dims: {len: 4.326, wid: 1.732, hgt: 1.55}, shape: T.shape({hub: '#8d9094'}), smooth: T.smooth({mats: {acc1: '#c8232b', acc2: '#5d6165'}, wheel: {style: 'alloy', spokes: 12, hub: '#8d9094'}}),
    ix: {dash: '#17181a', trim: '#202124', hoodY: 0.63, wheel: 4, cluster: 'box', long: true}
  },
  roster: {tier: 3, name: 'GMC Typhoon', price: 36000, years: [1992, 1993]},
  family: 'GMC Syclone and Typhoon', gen: 'Typhoon (1992-93)',
  engine: ['GMC 4.3 turbo V6 (Typhoon)', 205], maker: 'gm', engineCost: 6500,
  swaps: ['gn87', 'vette4', 'ls1', 'vette6'],
  sound: ['v6', {gain: 1.1, whistle: 1.7, pk1: [88, 9]}], esl: 'v6',
  autoBox: {gears: [3.06, 1.63, 1.0, 0.7], rev: 2.29, name: '4L60 four-speed automatic'}, factoryBox: 'auto', safety: 'abs', suv: true,
  cabin: {dash: 'eighties', seat: 'bucket', seatCol: '#1b1c1f', ins: '#26272a', pat: 'plain', stitch: '#c8232b', rear: 'bench', floor: 'carpet', doors: 2, cluster: 'box', wheel: 'four', win: 'power', hb: 'pedal', radio: 'cass', console: 'long', vents: 'rect', autoShift: 'console'}
});
T.cab3d('typhoon92');
}
