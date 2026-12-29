// The 1997 Acura Integra Type R (DC2): the hand-ported B18C5 1.8 VTEC four (195 hp at 8,000 rpm, 176 Nm / 130 lb-ft at
// 7,500, redline 8,400), a close five-speed (3.230 / 2.105 / 1.458 / 1.107 / 0.848, R 3.000) into a 4.400 final drive with a
// helical limited-slip differential, front drive, 195/55R15 tires, ABS, 1,184 kg after Honda thinned the glass and left
// out most of the sound deadening.
// Its real size: 4.38 m long, 1.71 wide, 1.32 high, 2.57 m between the axles, 1.48 / 1.47 m track.
// The look: a low three-door hatch with a very low nose, two round lamps a side set in the body with nothing around them
// (the American front), a thin slot of a grille, a deep black-lipped bumper, slim pillars, a long glass hatch, wide tail lamps
// and the tall wing on the hatch. Championship white, white five-lug wheels, red seats
{
const P = parts(
  // The bumper: the mouth with its bar, the corner pockets, the amber lamps, the lip
  full('p', 2.05, 2.2, 0.55, 0.21, 0.52), sym('p', 1.94, 2.14, 0.55, 0.72, 0.21, 0.52), sym('p', 1.66, 2.02, 0.72, 0.845, 0.21, 0.53),
  full('k', 2.196, 2.203, 0.42, 0.24, 0.36), full('p', 2.2, 2.206, 0.42, 0.3, 0.315), sym('am', 2.138, 2.145, 0.57, 0.7, 0.4, 0.45), sym('k', 2.138, 2.144, 0.58, 0.69, 0.26, 0.34), full('k', 1.95, 2.18, 0.7, 0.15, 0.21),
  // The nose: the thin slot, a plain badge, two round lamps a side let into the paint
  full('p', 1.95, 2.15, 0.32, 0.52, 0.63), full('k', 2.148, 2.155, 0.3, 0.53, 0.565), full('c', 2.15, 2.158, 0.035, 0.575, 0.615),
  sym('p', 1.9, 2.1, 0.32, 0.74, 0.5, 0.645), sym('p', 1.64, 1.98, 0.74, 0.835, 0.5, 0.65),
  sym('k', 2.09, 2.104, 0.35, 0.51, 0.515, 0.64), sym('k', 2.09, 2.104, 0.535, 0.715, 0.51, 0.642),   // (their dark surrounds)
  sym('hl', 2.09, 2.108, 0.37, 0.49, 0.535, 0.62), sym('hl', 2.09, 2.112, 0.385, 0.475, 0.525, 0.63), sym('hl', 2.09, 2.108, 0.55, 0.7, 0.53, 0.625), sym('hl', 2.09, 2.112, 0.57, 0.68, 0.52, 0.635),
  sym('am', 1.78, 1.86, 0.835, 0.85, 0.55, 0.59),
  // The low hood in steps, the cowl
  full('p', 1.7, 2.02, 0.74, 0.63, 0.695), full('p', 1.35, 1.72, 0.79, 0.65, 0.76), full('p', 1.0, 1.35, 0.81, 0.65, 0.815), full('p', 0.74, 1.0, 0.82, 0.65, 0.855),
  sym('p', 1.05, 1.95, 0.36, 0.39, 0.69, 0.702), full('k', 0.63, 0.77, 0.76, 0.84, 0.872),
  // The front fender over its arch, lips, well
  sym('p', 0.94, 1.7, 0.72, 0.855, 0.63, 0.745), sym('p', 1.56, 1.67, 0.8, 0.852, 0.4, 0.64), sym('p', 0.92, 1.0, 0.8, 0.852, 0.4, 0.64), full('k', 0.95, 1.62, 0.62, 0.22, 0.63),
  // The long doors, shut lines, handles, the black side molding, the sill
  full('p', -0.92, 0.94, 0.845, 0.2, 0.885), full('p', -0.92, 0.1, 0.84, 0.885, 0.905), sym('k', 0.7, 0.708, 0.845, 0.849, 0.26, 0.86), sym('k', -0.55, -0.542, 0.845, 0.849, 0.26, 0.9),
  sym('ks', -0.46, -0.32, 0.845, 0.852, 0.77, 0.8), sym('ks', -0.9, 0.9, 0.845, 0.852, 0.5, 0.53), sym('p', -0.92, 0.92, 0.82, 0.85, 0.16, 0.25),
  // The rear quarter over its arch, lips and well, the corner behind
  full('p', -1.64, -0.92, 0.852, 0.63, 0.93), sym('p', -1.0, -0.92, 0.8, 0.852, 0.4, 0.64), sym('p', -1.65, -1.57, 0.8, 0.852, 0.4, 0.64), full('k', -1.62, -0.95, 0.62, 0.22, 0.63), full('p', -2.03, -1.64, 0.845, 0.22, 0.94),
  // The tail: wide lamps with amber ends round the corners, the panel and badge
  full('p', -2.1, -2.0, 0.8, 0.52, 0.93), full('p', -2.07, -1.78, 0.74, 0.92, 0.955), sym('tl', -2.108, -2.1, 0.42, 0.68, 0.7, 0.86), sym('am', -2.108, -2.1, 0.68, 0.79, 0.7, 0.86), sym('tl', -2.06, -1.9, 0.8, 0.848, 0.71, 0.85), sym('w', -2.112, -2.106, 0.44, 0.54, 0.71, 0.76),
  full('c', -2.108, -2.1, 0.035, 0.76, 0.8), full('k', -2.104, -2.1, 0.4, 0.6, 0.615),
  // The bumper with the plate, the valance, the tailpipe on the right
  full('p', -2.17, -2.0, 0.66, 0.24, 0.53), sym('p', -2.13, -1.64, 0.66, 0.845, 0.23, 0.55), full('k', -2.174, -2.168, 0.2, 0.35, 0.51), full('w', -2.178, -2.173, 0.165, 0.365, 0.495), sym('tl', -2.174, -2.168, 0.5, 0.62, 0.3, 0.34),
  full('k', -2.14, -1.98, 0.7, 0.17, 0.24), [['c', -2.178, -2.0, 0.42, 0.52, 0.16, 0.26]],
  // The tall wing on its stands
  sym('s', -2.04, -1.9, 0.6, 0.65, 0.94, 1.12), full('s', -2.12, -1.88, 0.7, 1.12, 1.15), sym('s', -2.13, -1.87, 0.69, 0.715, 1.09, 1.175),
  // Mirrors
  sym('p', 0.46, 0.59, 0.845, 0.99, 0.9, 1.0), sym('k', 0.5, 0.61, 0.78, 0.845, 0.88, 0.94),
  // The slim greenhouse: the raked windshield in steps with its pillars, the door glass, the roof
  full('g', -0.55, 0.68, 0.765, 0.87, 0.98), full('g', -0.55, 0.46, 0.735, 0.98, 1.09), full('g', -0.55, 0.24, 0.695, 1.09, 1.2), full('g', -0.55, 0.04, 0.655, 1.2, 1.28), full('r', -0.92, 0.12, 0.64, 1.28, 1.32),
  sym('r', 0.6, 0.68, 0.745, 0.765, 0.87, 0.98), sym('r', 0.38, 0.46, 0.715, 0.735, 0.98, 1.09), sym('r', 0.16, 0.24, 0.675, 0.695, 1.09, 1.2), sym('r', -0.04, 0.04, 0.635, 0.655, 1.2, 1.28),
  // The black B-pillar, the quarter window running back to a point, the sail, the long hatch glass
  sym('rk', -0.6, -0.54, 0.76, 0.77, 0.9, 0.98), sym('rk', -0.6, -0.54, 0.73, 0.74, 0.98, 1.09), sym('rk', -0.6, -0.54, 0.69, 0.7, 1.09, 1.2), sym('rk', -0.6, -0.54, 0.65, 0.66, 1.2, 1.28),
  full('g', -1.42, -0.6, 0.76, 0.905, 0.98), full('g', -1.26, -0.6, 0.73, 0.98, 1.09), full('g', -1.08, -0.6, 0.69, 1.09, 1.2), full('g', -0.9, -0.6, 0.65, 1.2, 1.278),
  sym('r', -1.76, -1.42, 0.62, 0.76, 0.92, 0.98), sym('r', -1.6, -1.26, 0.62, 0.73, 0.98, 1.09), sym('r', -1.38, -1.08, 0.61, 0.69, 1.09, 1.2), sym('r', -1.12, -0.9, 0.61, 0.65, 1.2, 1.28),
  full('g', -1.82, -1.42, 0.62, 0.945, 1.02), full('g', -1.62, -1.2, 0.62, 1.02, 1.12), full('g', -1.4, -1.0, 0.61, 1.12, 1.21), full('g', -1.16, -0.92, 0.61, 1.21, 1.278));
defineCar('integra97', {
  car: {
    short: 'Integra Type R', year: 1997, drive: 'front', mass: 1184, r: 0.298, fd: 4.4, gears: [3.23, 2.105, 1.458, 1.107, 0.848], rev: 3.0,
    hp: 195, hpRpm: 8000, peakTq: 176, tqPeak: 7500, idle: 850, redline: 8400, gaugeMax: 10000, wb: 2.57, front: 0.62, cyl: 4, inertia: 4,
    curve: [[0, 0], [700, 100], [1500, 138], [2500, 158], [3500, 166], [4500, 168], [5500, 170], [6500, 174], [7500, 176], [8000, 173.6], [8400, 162], [9000, 95]],
    grip: [1.055, 1.055], eyeH: 1.04, paint: '#e6e3d8', cgH: 0.48, dragMul: 0.95,
    cam: {kind: 'vtec', rpm: 5700, low: 0.92},
    engine: 'B18C5 1.8 VTEC twin cam: 195 hp at 8,000 rpm, 176 Nm at 7,500 rpm', note: 'Front drive done right. Wait for 5,700, then hang on to 8,400',
    blurb: 'A 1997 Integra Type R: hand-finished ports, 195 hp from 1.8 liters, a limited-slip front axle, thinner glass and a wing. Many people\'s pick for the best front-driver ever built.',
    dims: {len: 4.38, wid: 1.71, hgt: 1.32},
    shape: {track: 0.7375, tw: 0.0975, hub: '#e8e6de', axles: [-1.285, 1.285], parts: P},
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.57).concat([['g', -0.55, 0.68, -0.765, 0.765, 0.87, 1.28]])},
    ix: {dash: '#1b1b1d', trim: '#2a2a2d', hoodY: 0.64, wheel: 3, cluster: 'pod'},
    // The smooth body: a low, softly rounded wedge under a slim glasshouse, the hatch glass running down to a short tail
    smooth: {
      W: 0.855, nose: [1.72, 2.2, 2.5], tail: [-1.88, -2.172, 3.2], arch: [0.345, 0.298], rt: [[-2.172, 0.07], [-0.9, 0.055], [0.7, 0.05], [1.3, 0.08], [2.2, 0.08]], rb: 0.05, bulge: 0.03,
      zs: [[-2.172, 0.53], [-2.155, 0.6], [-2.11, 0.9], [-2.05, 0.95], [-1.7, 0.945], [-1.1, 0.925], [-0.5, 0.905], [0.6, 0.88], [0.74, 0.865], [1.0, 0.825], [1.35, 0.77], [1.7, 0.71], [2.0, 0.65], [2.14, 0.58], [2.2, 0.48]],
      cr: [[-2.05, 0], [0.72, 0], [0.9, 0.015], [1.95, 0.015], [2.12, 0]],
      zb: [[-2.172, 0.34], [-2.12, 0.22], [-1.85, 0.17], [1.85, 0.17], [2.12, 0.18], [2.2, 0.27]],
      gh: {
        zr: [[-1.9, 0.945], [-1.75, 0.985], [-1.5, 1.08], [-1.25, 1.18], [-1.0, 1.262], [-0.75, 1.305], [-0.4, 1.32], [-0.1, 1.312], [0.12, 1.265], [0.32, 1.165], [0.52, 1.03], [0.68, 0.915], [0.76, 0.86]],
        Wb: [[-1.9, 0.62], [-1.4, 0.74], [0.45, 0.77], [0.76, 0.72]], Wt: [[-1.9, 0.54], [-1.1, 0.61], [-0.3, 0.645], [0.12, 0.63], [0.76, 0.56]],
        ws: [0.04, 0.01], rw: [-0.95, -0.98], side: [0.66, -1.5, 1.3, 0.92], lean: true, pillars: [[-0.6, -0.54, 'trim']]},
      decals: [
        ['nose', -0.44, 0.44, 0.24, 0.36, 'trim'], ['nose', -0.44, 0.44, 0.3, 0.315, 'paint', {off: 0.006}], ['nose', 0.58, 0.72, 0.4, 0.45, 'amber'], ['nose', 0.59, 0.71, 0.26, 0.34, 'trim'],
        ['nose', -0.3, 0.3, 0.53, 0.562, 'trim'], ['side', 1.72, 1.8, 0.55, 0.585, 'amber'], ['nose', -0.95, 0.95, 0.5, 0.506, 'seam'],
        ['side', 0.7, 0.708, 0.24, 0.86, 'seam'], ['side', -0.55, -0.542, 0.24, 0.9, 'seam'], ['side', -0.46, -0.32, 0.77, 0.8, 'trim', {off: 0.004}], ['side', -0.9, 0.9, 0.5, 0.53, 'trim', {off: 0.004}], ['side', -0.92, 0.92, 0.245, 0.251, 'seam'],
        ['tail', 0.42, 0.72, 0.7, 0.86, 'red'], ['tail', 0.72, 0.84, 0.7, 0.86, 'amber'], ['tail', 0.84, 1.02, 0.71, 0.85, 'red'], ['tail', 0.44, 0.54, 0.71, 0.76, 'clear', {off: 0.006}], ['tail', 0.5, 0.62, 0.3, 0.34, 'red'],
        ['tail', -0.2, 0.2, 0.35, 0.51, 'trim'], ['tail', -0.4, 0.4, 0.6, 0.612, 'trim'], ['tail', -0.98, 0.98, 0.545, 0.551, 'seam'],
        ['top', 0.63, 0.76, -0.75, 0.75, 'trim'], ['top', 0.78, 2.0, 0.7, 0.707, 'seam'], ['top', 1.0, 2.0, 0.36, 0.367, 'seam']],
      parts: [
        // the round lamps, short clear cylinders let into the nose
        ['cyl', 1.98, 2.122, 0.355, 0.505, 0.511, 0.649, 'trim', {axis: 'u'}], ['cyl', 1.9, 2.062, 0.545, 0.705, 0.506, 0.654, 'trim', {axis: 'u'}],
        ['cyl', 1.98, 2.128, 0.37, 0.49, 0.525, 0.635, 'lens', {axis: 'u', lens: 1}], ['cyl', 1.9, 2.068, 0.56, 0.69, 0.52, 0.64, 'lens', {axis: 'u', lens: 1}],
        ['box', 2.166, 2.178, -0.035, 0.035, 0.575, 0.615, 'chrome', {one: 1}], ['round', 1.95, 2.185, -0.48, 0.48, 0.14, 0.19, 'trim', {rr: 0.015}],
        ['box', -2.182, -2.17, -0.165, 0.165, 0.365, 0.495, 'plate', {one: 1}], ['box', -2.13, -2.112, -0.035, 0.035, 0.76, 0.8, 'chrome', {one: 1}],
        ['round', -2.15, -1.98, -0.64, 0.64, 0.16, 0.235, 'trim', {rr: 0.015}], ['cyl', -2.19, -2.0, 0.42, 0.52, 0.16, 0.26, 'chrome', {axis: 'u', one: 1}],
        ['round', -2.04, -1.9, 0.6, 0.64, 0.92, 1.13, 'paint', {rr: 0.012}], ['round', -2.12, -1.88, -0.7, 0.7, 1.12, 1.152, 'paint', {rr: 0.014}], ['round', -2.13, -1.87, 0.69, 0.715, 1.09, 1.175, 'paint', {rr: 0.01}],
        ['round', 0.46, 0.59, 0.8, 0.99, 0.9, 1.0, 'paint', {rr: 0.035}]],
      wheel: {style: 'alloy', spokes: 6, hub: '#e8e6de'}}
  },
  roster: {tier: 2, name: 'Acura Integra Type R', price: 21500, years: [1997, 2001]},
  family: 'Acura Integra', gen: 'DC2 Type R (1997-2001)',
  engine: ['Honda B18C5 1.8 VTEC', 135], maker: 'honda', engineCost: 4200,
  swaps: ['k20', 's2000'], swapInto: ['civic88', 'crv97'],
  sound: ['twincam', {pk1: [165, 4], pk2: [510, 8], rasp: 1.5, gain: 1.0}], esl: 'k20',
  autoBox: {gears: [2.72, 1.52, 1.08, 0.73]},
  safety: 'abs', traffic: true, parked: true,
  cabin: {seat: 'sport', seatCol: '#8f1d22', ins: '#1f1f21', pat: 'plain', rear: 'plus2', wheel: 'three', radio: 'cass', knob: 'alu', win: 'power', stitch: '#c4161c'}
});
}
