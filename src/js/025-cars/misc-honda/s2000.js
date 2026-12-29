// The 2000 Honda S2000 (AP1): the F20C 2.0 VTEC four (240 hp at 8,300 rpm, 207 Nm / 153 lb-ft at 7,500, a 9,000 rpm
// redline and the most power per liter of any car engine without a turbo in its day), a six-speed (3.133 / 2.045 / 1.481 /
// 1.161 / 0.970 / 0.810 behind a 1.16 reduction, R 2.800) into a 4.100 limited-slip axle, so 4.756 in all; 205/55R16 and
// 225/50R16 tires, ABS, 1,274 kg split exactly in half.
// Its real size: 4.135 m long, 1.75 wide, 1.285 high with the top up (about 1.18 to the top of the windshield frame with it
// down, as drawn here), 2.40 m between the axles, 1.47 / 1.51 m track.
// The look: a long, flat, sharp-edged hood with the engine wholly behind the front axle, slim swept-back headlamps, a plain
// wide smile of an intake, a crisp line down each side, short tail with round-in-a-wedge lamps, two tailpipes and a
// pair of roll hoops behind the seats. White was the other color; this one is silver over red seats
{
const P = parts(
  // The nose in layers to its low point: the wide intake, the side pockets, the black lip, a plain badge
  full('p', 1.86, 1.995, 0.55, 0.2, 0.53), sym('p', 1.76, 1.94, 0.55, 0.72, 0.2, 0.55), sym('p', 1.56, 1.84, 0.72, 0.865, 0.2, 0.55),
  full('k', 1.99, 2.0, 0.4, 0.24, 0.4), full('p', 1.997, 2.003, 0.4, 0.31, 0.325), sym('k', 1.937, 1.944, 0.58, 0.7, 0.25, 0.36), full('k', 1.78, 1.97, 0.66, 0.16, 0.2),
  full('p', 1.74, 1.965, 0.36, 0.53, 0.6), full('c', 1.963, 1.971, 0.035, 0.545, 0.59),
  // The slim headlamps sweeping back up the fenders, body-color caps over them, amber at the corners
  sym('hl', 1.84, 1.95, 0.36, 0.56, 0.55, 0.615), sym('hl', 1.7, 1.86, 0.56, 0.72, 0.56, 0.645), sym('hl', 1.52, 1.72, 0.7, 0.81, 0.59, 0.675),
  sym('p', 1.74, 1.93, 0.36, 0.56, 0.615, 0.627), sym('p', 1.6, 1.84, 0.56, 0.72, 0.645, 0.657), sym('p', 1.48, 1.7, 0.7, 0.82, 0.675, 0.69),
  sym('am', 1.7, 1.78, 0.72, 0.8, 0.555, 0.59), sym('am', 1.53, 1.61, 0.865, 0.869, 0.44, 0.475),
  // The long hood in steps, its two raised edges, the black cowl
  full('p', 1.5, 1.76, 0.56, 0.6, 0.665), full('p', 1.15, 1.52, 0.78, 0.62, 0.72), full('p', 0.8, 1.15, 0.8, 0.62, 0.765), full('p', 0.5, 0.8, 0.82, 0.62, 0.8),
  sym('p', 0.6, 1.5, 0.42, 0.46, 0.7, 0.732), sym('p', 0.55, 1.1, 0.44, 0.48, 0.76, 0.812), full('k', 0.4, 0.53, 0.72, 0.785, 0.815),
  // The front fender over its arch, the lips, the black well, the panel behind the wheel
  sym('p', 0.85, 1.55, 0.74, 0.875, 0.655, 0.73), sym('p', 1.48, 1.56, 0.8, 0.872, 0.42, 0.66), sym('p', 0.83, 0.91, 0.8, 0.872, 0.42, 0.66), full('k', 0.87, 1.53, 0.62, 0.22, 0.655),
  full('p', 0.42, 0.86, 0.865, 0.2, 0.79),
  // The doors: low under the open cockpit, the side walls up to the belt, the shut lines, handles, the crease and the sill
  full('p', -0.7, 0.42, 0.865, 0.2, 0.5), sym('p', -0.7, 0.42, 0.7, 0.865, 0.5, 0.83), sym('p', -0.84, 0.84, 0.83, 0.87, 0.16, 0.24),
  sym('k', 0.4, 0.408, 0.865, 0.869, 0.24, 0.81), sym('k', -0.7, -0.692, 0.865, 0.869, 0.24, 0.83), sym('ks', -0.62, -0.5, 0.865, 0.871, 0.73, 0.76), sym('ks', -0.78, 0.82, 0.865, 0.869, 0.655, 0.662),
  // The cockpit: floor, dash, wheel, the high tunnel, two red seats, the roll hoops, the folded top
  full('i', -0.98, 0.38, 0.7, 0.46, 0.5), full('i', 0.1, 0.38, 0.7, 0.52, 0.85), [['i', -0.06, -0.03, -0.54, -0.2, 0.66, 0.98]], full('i', -0.72, 0.1, 0.11, 0.5, 0.71),
  sym('xb', -0.8, -0.36, 0.15, 0.58, 0.5, 0.62), sym('xb', -0.9, -0.76, 0.15, 0.58, 0.6, 1.06),
  sym('k', -0.99, -0.94, 0.18, 0.22, 0.82, 1.11), sym('k', -0.99, -0.94, 0.5, 0.54, 0.82, 1.11), sym('k', -0.99, -0.94, 0.18, 0.54, 1.07, 1.115), full('k', -1.2, -1.0, 0.68, 0.76, 0.89),
  // The rear fenders, the arches and wells, the deck and the short tail
  full('p', -1.56, -1.18, 0.875, 0.655, 0.86), sym('p', -1.18, -0.7, 0.7, 0.875, 0.655, 0.85), full('i', -0.98, -0.7, 0.7, 0.46, 0.5), full('p', -0.86, -0.7, 0.865, 0.2, 0.46), sym('p', -0.86, -0.7, 0.7, 0.865, 0.46, 0.66),
  sym('p', -0.91, -0.83, 0.8, 0.872, 0.42, 0.66), sym('p', -1.57, -1.49, 0.8, 0.872, 0.42, 0.66), full('k', -1.54, -0.86, 0.62, 0.22, 0.655),
  full('p', -2.0, -1.55, 0.865, 0.22, 0.86), full('p', -2.05, -1.24, 0.76, 0.86, 0.885), full('k', -1.36, -1.35, 0.7, 0.885, 0.888),
  // The tail panel: the wedge lamps with their clear and amber rounds, the lamp up in the trunk's lip, the badge
  full('p', -2.06, -2.0, 0.8, 0.5, 0.87), sym('tl', -2.068, -2.06, 0.46, 0.78, 0.62, 0.79), sym('tl', -2.03, -1.87, 0.8, 0.868, 0.64, 0.78), sym('w', -2.072, -2.066, 0.5, 0.59, 0.66, 0.75), sym('am', -2.072, -2.066, 0.64, 0.72, 0.66, 0.75),
  full('tl', -2.056, -2.049, 0.18, 0.868, 0.882), full('c', -2.068, -2.06, 0.035, 0.71, 0.755),
  // The bumper with the plate in its recess, the valance and a tailpipe at each side
  full('p', -2.13, -2.0, 0.66, 0.24, 0.53), sym('p', -2.09, -1.6, 0.66, 0.862, 0.23, 0.55), full('k', -2.133, -2.128, 0.2, 0.34, 0.5), full('w', -2.136, -2.132, 0.165, 0.355, 0.485),
  full('k', -2.1, -1.94, 0.68, 0.17, 0.24), sym('c', -2.138, -1.98, 0.48, 0.57, 0.17, 0.25),
  // Body-color mirrors
  sym('p', 0.22, 0.35, 0.865, 1.0, 0.87, 0.96), sym('k', 0.25, 0.37, 0.76, 0.865, 0.82, 0.88),
  // The raked windshield in steps in its black frame
  full('g', 0.24, 0.42, 0.74, 0.81, 0.93), full('g', 0.1, 0.27, 0.71, 0.93, 1.05), full('g', -0.02, 0.13, 0.68, 1.05, 1.155),
  sym('rk', 0.24, 0.42, 0.74, 0.77, 0.81, 0.93), sym('rk', 0.1, 0.27, 0.71, 0.74, 0.93, 1.05), sym('rk', -0.02, 0.13, 0.68, 0.71, 1.05, 1.155), full('rk', -0.05, 0.08, 0.71, 1.155, 1.18));
defineCar('s2000', {
  car: {
    short: 'S2000', year: 2000, drive: 'rear', mass: 1274, r: 0.31, fd: 4.756, gears: [3.133, 2.045, 1.481, 1.161, 0.97, 0.81], rev: 2.8, gate: 'l6',
    hp: 240, hpRpm: 8300, peakTq: 207, tqPeak: 7500, idle: 850, redline: 9000, gaugeMax: 10000, wb: 2.4, front: 0.5, cyl: 4, inertia: 4,
    curve: [[0, 0], [700, 120], [1500, 165], [2500, 190], [3500, 196], [4500, 199], [5500, 201], [6500, 205], [7500, 207], [8300, 205.9], [9000, 188], [9600, 110]],
    grip: [1.07, 1.07], eyeH: 1.0, paint: '#8d9298', cgH: 0.46, dragMul: 1.0,
    cam: {kind: 'vtec', rpm: 6000, low: 0.93},
    engine: 'F20C 2.0 VTEC twin cam: 240 hp at 8,300 rpm, 207 Nm at 7,500 rpm', note: 'Nothing much below six thousand, then nine thousand of everything',
    blurb: 'A 2000 S2000: 240 hp from two liters with no turbo, a 9,000 rpm redline, perfect balance and one of the best six-speeds ever made. Keep it above 6,000 or it is just a pretty Honda.',
    dims: {len: 4.135, wid: 1.75, hgt: 1.18},
    shape: {track: 0.745, tw: 0.1075, hub: '#a6aaae', axles: [-1.2, 1.2], parts: P},
    cab3d: {parts: P.filter(p => p[0] !== 'g').concat([['g', -0.02, 0.42, -0.74, 0.74, 0.81, 1.155]])},
    cols: {xb: '#8a1c20'},   // (the red leather)
    ix: {dash: '#1a1a1c', trim: '#26262a', hoodY: 0.655, open: true, wheel: 3, cluster: 'pod'},
    // The smooth body: a crisp low wedge with an open cockpit in it, the windshield in its black frame; the seats, hoops,
    // folded top, dash, mirrors, lips and tailpipes are parts
    smooth: {
      W: 0.875, nose: [1.5, 2.0, 2.3], tail: [-1.86, -2.135, 3.0], arch: [0.36, 0.31], rt: [[-2.135, 0.06], [0.5, 0.05], [1.2, 0.07], [2.0, 0.07]], rb: 0.05, bulge: 0.025,
      zs: [[-2.135, 0.5], [-2.12, 0.6], [-2.08, 0.84], [-2.02, 0.875], [-1.5, 0.87], [-1.0, 0.855], [-0.5, 0.835], [0.42, 0.815], [0.6, 0.795], [0.9, 0.76], [1.2, 0.735], [1.5, 0.7], [1.75, 0.64], [1.92, 0.57], [2.0, 0.46]],
      cr: [[-2.02, 0], [-1.8, 0.012], [-1.3, 0.012], [-1.2, 0], [0.45, 0], [0.65, 0.015], [1.75, 0.015], [1.94, 0]],
      zb: [[-2.135, 0.34], [-2.09, 0.22], [-1.8, 0.17], [1.6, 0.17], [1.92, 0.18], [2.0, 0.28]],
      open: [{u: [-1.2, 0.4], floor: 0.5, wall: 0.06, mat: 'cabin'}],
      wsFrame: {u: [0.42, 0.0], z: [0.81, 1.17], w: [0.74, 0.67], bow: 0.07, t: 0.022, mat: 'trim'},
      decals: [
        ['nose', -0.42, 0.42, 0.24, 0.4, 'trim'], ['nose', -0.42, 0.42, 0.31, 0.325, 'paint', {off: 0.006}], ['nose', 0.58, 0.74, 0.25, 0.36, 'trim'],
        ['nose', 0.38, 0.6, 0.53, 0.59, 'lens', {lens: 1}], ['nose', 0.58, 0.82, 0.55, 0.62, 'lens', {lens: 1}], ['nose', 0.8, 0.96, 0.58, 0.635, 'lens', {lens: 1}], ['nose', 0.76, 0.9, 0.515, 0.545, 'amber'],
        ['side', 1.52, 1.6, 0.44, 0.475, 'amber'], ['nose', -1.0, 1.0, 0.505, 0.511, 'seam'],
        ['tail', 0.46, 0.9, 0.62, 0.79, 'red'], ['tail', 0.51, 0.59, 0.66, 0.75, 'clear', {off: 0.006}], ['tail', 0.65, 0.73, 0.66, 0.75, 'amber', {off: 0.006}], ['tail', -0.2, 0.2, 0.34, 0.5, 'trim'], ['tail', -1.0, 1.0, 0.545, 0.551, 'seam'],
        ['side', 0.4, 0.408, 0.22, 0.81, 'seam'], ['side', -0.7, -0.692, 0.22, 0.83, 'seam'], ['side', -0.62, -0.5, 0.73, 0.76, 'trim', {off: 0.004}], ['side', -1.8, 1.45, 0.655, 0.661, 'seam'], ['side', -0.82, 0.82, 0.235, 0.241, 'seam'],
        ['top', 0.41, 0.51, -0.72, 0.72, 'trim'], ['top', 0.52, 1.75, 0.72, 0.727, 'seam'], ['top', 0.55, 1.75, 0.43, 0.437, 'seam'], ['top', -2.03, -1.35, 0.72, 0.727, 'seam'], ['top', -1.355, -1.347, -0.72, 0.72, 'seam']],
      parts: [
        ['round', 0.1, 0.4, -0.7, 0.7, 0.6, 0.86, 'cabin', {rr: 0.04}], ['cyl', -0.06, -0.03, -0.54, -0.2, 0.66, 0.98, 'black', {axis: 'u', one: true}], ['round', -0.72, 0.1, -0.11, 0.11, 0.48, 0.71, 'cabin', {rr: 0.03}],
        ['round', -0.8, -0.36, 0.15, 0.58, 0.48, 0.62, '#8a1c20', {rr: 0.04}], ['round', -0.92, -0.77, 0.15, 0.58, 0.56, 1.06, '#8a1c20', {rr: 0.05}],
        ['round', -0.99, -0.94, 0.18, 0.225, 0.75, 1.1, 'trim', {rr: 0.018}], ['round', -0.99, -0.94, 0.495, 0.54, 0.75, 1.1, 'trim', {rr: 0.018}], ['round', -0.99, -0.94, 0.18, 0.54, 1.07, 1.118, 'trim', {rr: 0.02}],
        ['round', -1.23, -1.0, -0.68, 0.68, 0.66, 0.9, 'cloth', {rr: 0.05}],
        ['box', 1.965, 1.977, -0.035, 0.035, 0.52, 0.565, 'chrome', {one: 1}], ['round', 1.76, 1.98, -0.42, 0.42, 0.15, 0.19, 'trim', {rr: 0.015}],
        ['box', -2.143, -2.13, -0.165, 0.165, 0.355, 0.485, 'plate', {one: 1}], ['box', -2.09, -2.076, -0.18, 0.18, 0.845, 0.862, 'red', {one: 1}],
        ['round', -2.1, -1.94, -0.62, 0.62, 0.16, 0.235, 'trim', {rr: 0.015}], ['cyl', -2.15, -1.98, 0.48, 0.57, 0.17, 0.25, 'chrome', {axis: 'u'}],
        ['round', 0.22, 0.35, 0.8, 1.0, 0.86, 0.96, 'paint', {rr: 0.03}]],
      wheel: {style: 'alloy', spokes: 5, hub: '#a6aaae'}}
  },
  roster: {tier: 2, name: 'Honda S2000', price: 19000, years: [2000, 2003]},
  family: 'Honda S2000', gen: 'AP1 (2000-03)',
  engine: ['Honda F20C 2.0 VTEC', 148], maker: 'honda', engineCost: 4800,
  swaps: ['k20', 'nsx91', 'supra4', 'ls1'], swapInto: ['civic88', 'miata90', 'ae86'],
  sound: ['twincam', {pk1: [170, 4], pk2: [520, 8], rasp: 1.6, gain: 1.0}],
  safety: 'abs', traffic: true, parked: true,
  cabin: {seat: 'sport', seatCol: '#8a1c20', ins: '#6e1518', pat: 'plain', rear: 'none', cluster: 'tft', wheel: 'three', radio: 'cass', console: 'high', knob: 'alu', win: 'power'}
});
}
