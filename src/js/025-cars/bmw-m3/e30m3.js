// The first BMW M3 (E30), here the 1988 US car: the S14 2.3 sixteen-valve four with individual throttles (192 hp at 6,750
// rpm, 230 Nm / 170 lb-ft at 4,750), the Getrag 260 five-speed with an overdrive fifth (3.83 / 2.20 / 1.40 / 1.00 / 0.81,
// R 3.71) into a 4.10 final drive, 205/55VR15 tires, 1,300 kg, 53% in front, ABS.
// 4.345 m long, 1.68 wide over the flares, 1.37 high, axles 2.565 m apart, a 1.41 / 1.43 m track.
// Only the hood is shared with the plain 3 Series: box flares over all four wheels, a deep front bumper, four round
// headlamps in a black grille round the twin upright kidneys, a wide flat rear pillar with the rear window laid back
// (raising the trunk lid), and the tall wing on the lid. A plain chrome disc where the emblem goes. Bright red.
{
const P = parts(
  // The deep front bumper: a middle and wrapping corners in body color, the black lip, the wide intake, the brake ducts,
  // the thin black rub strip, amber lamps in the bumper
  full('p', 1.92, 2.055, 0.52, 0.22, 0.5), sym('p', 1.9, 2.03, 0.52, 0.72, 0.22, 0.5), sym('p', 1.68, 1.95, 0.72, 0.825, 0.22, 0.5),
  full('k', 1.9, 2.06, 0.7, 0.155, 0.22), full('k', 2.055, 2.06, 0.42, 0.25, 0.36), sym('k', 2.03, 2.036, 0.54, 0.7, 0.26, 0.35),
  full('k', 2.055, 2.063, 0.52, 0.455, 0.475), sym('k', 2.03, 2.04, 0.52, 0.72, 0.455, 0.475),
  sym('am', 2.03, 2.037, 0.52, 0.7, 0.385, 0.44), sym('am', 1.74, 1.84, 0.825, 0.829, 0.4, 0.44),
  // The face: the panel, the full-width black grille, the kidneys standing in it with their chrome frames, four round
  // headlamps (built up round from three boxes)
  full('p', 1.82, 1.95, 0.78, 0.5, 0.725), full('k', 1.95, 1.965, 0.74, 0.525, 0.705),
  sym('c', 1.965, 1.985, 0.012, 0.115, 0.52, 0.71), sym('k', 1.985, 1.989, 0.026, 0.101, 0.535, 0.695), sym('c', 1.989, 1.992, 0.05, 0.055, 0.535, 0.695), sym('c', 1.989, 1.992, 0.073, 0.078, 0.535, 0.695),
  sym('hl', 1.965, 1.98, 0.27, 0.41, 0.575, 0.655), sym('hl', 1.965, 1.978, 0.3, 0.38, 0.545, 0.685),
  sym('hl', 1.965, 1.98, 0.545, 0.7, 0.572, 0.658), sym('hl', 1.965, 1.978, 0.58, 0.665, 0.538, 0.692),
  // The hood stepping up to the cowl, its shut line and the plain chrome disc on its lip, the cowl and wipers
  full('p', 1.62, 1.95, 0.77, 0.66, 0.735), full('p', 1.3, 1.68, 0.78, 0.68, 0.765), full('p', 0.98, 1.3, 0.785, 0.7, 0.8), full('p', 0.76, 0.98, 0.79, 0.7, 0.835),
  full('c', 1.88, 1.93, 0.035, 0.735, 0.742), full('k', 0.68, 0.78, 0.74, 0.83, 0.868), sym('k', 1.0, 1.93, 0.7, 0.706, 0.735, 0.738),
  // The front fender and its box flare: flat-topped, standing 4 cm proud, stepped round over the wheel; the black well
  sym('p', 1.62, 1.86, 0.6, 0.8, 0.5, 0.72), sym('p', 1.28 - 0.36, 1.28 + 0.36, 0.66, 0.84, 0.665, 0.74), sym('p', 0.76, 1.68, 0.7, 0.8, 0.72, 0.78),
  sym('p', 1.6, 1.68, 0.66, 0.84, 0.3, 0.68), sym('p', 0.885, 0.965, 0.66, 0.84, 0.3, 0.68), sym('p', 1.53, 1.6, 0.66, 0.84, 0.57, 0.68), sym('p', 0.965, 1.035, 0.66, 0.84, 0.57, 0.68),
  full('k', 0.93, 1.635, 0.6, 0.24, 0.665),
  // The long door with its shut lines and black handle, the sill skirt under it, the black rub strip along the side
  full('p', -0.92, 0.9, 0.8, 0.24, 0.87), sym('p', -0.9, 0.9, 0.76, 0.815, 0.17, 0.27), sym('k', 0.62, 0.627, 0.8, 0.804, 0.28, 0.87), sym('k', -0.44, -0.433, 0.8, 0.804, 0.28, 0.88),
  sym('ks', -0.4, -0.27, 0.8, 0.808, 0.745, 0.775), sym('ks', -0.9, 0.88, 0.8, 0.809, 0.455, 0.475), sym('p', 0.7, 0.97, 0.7, 0.8, 0.66, 0.86),
  // The rear quarter, its flare and well
  full('p', -1.72, -0.86, 0.8, 0.68, 0.9), sym('p', -1.64, -0.92, 0.66, 0.84, 0.665, 0.75),
  sym('p', -0.965, -0.885, 0.66, 0.84, 0.3, 0.68), sym('p', -1.68, -1.6, 0.66, 0.84, 0.3, 0.68), sym('p', -1.035, -0.965, 0.66, 0.84, 0.57, 0.68), sym('p', -1.6, -1.53, 0.66, 0.84, 0.57, 0.68),
  full('k', -1.635, -0.93, 0.6, 0.24, 0.665), sym('k', -1.72, -1.6, 0.8, 0.804, 0.8, 0.84),
  // The tail and the raised trunk lid, its shut lines
  full('p', -2.17, -1.66, 0.8, 0.3, 0.86), full('p', -2.17, -1.5, 0.74, 0.86, 0.945), sym('p', -2.15, -1.5, 0.74, 0.795, 0.86, 0.905),
  // The tail lamps in two rows either side of the plate panel, amber over the outer end, white inboard, black trim
  full('k', -2.176, -2.17, 0.79, 0.56, 0.775), sym('tl', -2.184, -2.176, 0.44, 0.78, 0.57, 0.67), sym('tl', -2.184, -2.176, 0.44, 0.6, 0.68, 0.765),
  sym('am', -2.184, -2.176, 0.605, 0.78, 0.68, 0.765), sym('w', -2.184, -2.176, 0.34, 0.435, 0.57, 0.64), full('p', -2.182, -2.17, 0.32, 0.56, 0.775),
  full('w', -2.188, -2.182, 0.155, 0.6, 0.735), full('c', -2.172, -2.168, 0.035, 0.85, 0.92),
  // The rear bumper with its strip, the black valance, the twin tailpipes on the left
  full('p', -2.285, -2.12, 0.66, 0.26, 0.52), sym('p', -2.24, -1.68, 0.66, 0.825, 0.26, 0.52), full('k', -2.29, -2.285, 0.66, 0.455, 0.475), sym('ks', -2.2, -1.68, 0.825, 0.831, 0.455, 0.475),
  full('k', -2.25, -2.1, 0.66, 0.19, 0.26), [['c', -2.3, -2.15, -0.56, -0.49, 0.2, 0.26]], [['c', -2.3, -2.15, -0.47, -0.4, 0.2, 0.26]],
  full('k', -1.7, 1.9, 0.6, 0.16, 0.24),
  // The wing: end stands and a middle one, the flat blade, the brake lamp's black block on the shelf
  sym('s', -2.16, -2.02, 0.66, 0.72, 0.94, 1.06), full('s', -2.2, -1.98, 0.74, 1.05, 1.085),
  // Mirrors in body color
  sym('p', 0.5, 0.63, 0.82, 0.95, 0.885, 0.985), sym('k', 0.54, 0.62, 0.76, 0.82, 0.87, 0.91),
  // The greenhouse: the upright E30 windshield in three steps, body-color pillars, the thin roof with its gutters
  full('g', -0.9, 0.72, 0.755, 0.87, 1.01), full('g', -0.9, 0.52, 0.72, 1.01, 1.16), full('g', -0.86, 0.32, 0.685, 1.16, 1.3),
  full('r', -0.84, 0.2, 0.655, 1.3, 1.37), sym('rk', -0.88, 0.24, 0.655, 0.69, 1.285, 1.305),
  sym('r', 0.62, 0.72, 0.735, 0.76, 0.87, 1.01), sym('r', 0.43, 0.52, 0.7, 0.725, 1.01, 1.16), sym('r', 0.24, 0.32, 0.665, 0.69, 1.16, 1.3),
  sym('rk', -0.5, -0.42, 0.75, 0.76, 0.87, 1.01), sym('rk', -0.5, -0.42, 0.715, 0.725, 1.01, 1.16), sym('rk', -0.5, -0.42, 0.68, 0.69, 1.16, 1.3),
  // The wide rear pillar and the laid-back rear window running down to the raised lid
  sym('r', -1.42, -0.9, 0.62, 0.765, 0.88, 1.01), sym('r', -1.24, -0.9, 0.63, 0.73, 1.01, 1.16), sym('r', -1.02, -0.86, 0.64, 0.695, 1.16, 1.3),
  full('g', -1.52, -1.3, 0.62, 0.93, 1.02), full('g', -1.32, -1.1, 0.625, 1.02, 1.13), full('g', -1.12, -0.94, 0.63, 1.13, 1.24), full('g', -0.96, -0.84, 0.635, 1.24, 1.3));
defineCar('e30m3', {
  car: {
    short: 'M3 (E30)', year: 1988, drive: 'rear', mass: 1300, r: 0.303, fd: 4.1, gears: [3.83, 2.2, 1.4, 1.0, 0.81], rev: 3.71, gate: 'l5',
    hp: 192, hpRpm: 6750, peakTq: 230, tqPeak: 4750, idle: 880, redline: 7250, gaugeMax: 8000, wb: 2.565, front: 0.53, cyl: 4, inertia: 3.5,
    grip: [0.96, 0.96], eyeH: 1.08, paint: '#b3201c', lowFrac: 0.66, cgH: 0.48, tank: 55, dragMul: 0.95,
    engine: 'S14 2.3 sixteen-valve four: 192 hp at 6,750 rpm, 230 Nm at 4,750 rpm',
    note: 'A race car that had to be sold to the public. Keep it above 4,500',
    blurb: 'A 1988 BMW M3: the touring-car special with box flares, a wing and a screaming four-cylinder. Light on its feet, and it only makes sense near the redline.',
    dims: {len: 4.345, wid: 1.68, hgt: 1.37},
    shape: {track: 0.711, tw: 0.1025, hub: '#b9bbb8', axles: [-1.2825, 1.2825], parts: P},
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.83).concat([['g', -0.9, 0.72, -0.755, 0.755, 0.87, 1.3]])},
    ix: {dash: '#1b1b1c', trim: '#2a2a2c', hoodY: 0.65, wheel: 3, cluster: 'box'},
    // The smooth body: crisp and upright, the flares as widenings of the plan over each wheel; the short hood barely
    // falling to a blunt nose, the raised trunk. Lamps, grille, strips and seams are patches; the bumpers, kidneys, round
    // headlamps, wing, mirrors and pipes are parts
    smooth: {
      W: 0.84, nose: [1.78, 1.96, 4], tail: [-2.02, -2.18, 4.5], arch: [0.355, 0.305], bulge: 0.018, rb: 0.04,
      wv: [[-2.18, 0.955], [-1.78, 0.955], [-1.66, 0.998], [-1.28, 1], [-0.9, 0.998], [-0.78, 0.955], [0.78, 0.955], [0.9, 0.998], [1.28, 1], [1.66, 0.998], [1.78, 0.955], [1.96, 0.95]],
      zs: [[-2.18, 0.9], [-2.14, 0.935], [-2.0, 0.945], [-1.5, 0.935], [-1.3, 0.905], [-0.9, 0.885], [0.0, 0.875], [0.7, 0.868], [0.8, 0.845], [1.0, 0.815], [1.4, 0.775], [1.8, 0.738], [1.93, 0.725], [1.96, 0.7]],
      cr: [[-2.18, 0], [0.7, 0], [0.85, 0.016], [1.85, 0.014], [1.96, 0]],
      zb: [[-2.18, 0.3], [-2.0, 0.24], [-1.7, 0.2], [1.7, 0.18], [1.9, 0.22], [1.96, 0.3]],
      rt: [[-2.18, 0.045], [-1.4, 0.045], [0.7, 0.04], [1.0, 0.05], [1.96, 0.045]],
      gh: {
        zr: [[-1.56, 0.93], [-1.5, 0.965], [-1.3, 1.06], [-1.1, 1.17], [-0.95, 1.255], [-0.82, 1.315], [-0.65, 1.355], [-0.3, 1.37], [0.05, 1.358], [0.17, 1.33], [0.3, 1.25], [0.5, 1.08], [0.66, 0.94], [0.74, 0.855]],
        Wb: [[-1.56, 0.7], [-1.1, 0.755], [0.5, 0.765], [0.74, 0.74]], Wt: [[-1.56, 0.61], [-0.95, 0.655], [0.1, 0.66], [0.74, 0.62]],
        ws: [0.19, 0.16], rw: [-0.86, -0.89], side: [0.68, -0.98, 0.42, 0.89], lean: true, pillars: [[-0.5, -0.42, 'trim']]},
      decals: [
        ['nose', -0.76, 0.76, 0.525, 0.705, 'trim'], ['side', 1.74, 1.84, 0.4, 0.44, 'amber'],
        ['side', 0.62, 0.627, 0.28, 0.86, 'seam'], ['side', -0.44, -0.433, 0.28, 0.87, 'seam'], ['side', -0.4, -0.27, 0.745, 0.775, 'trim', {off: 0.005}],
        ['side', -0.9, 0.88, 0.455, 0.475, 'trim', {off: 0.004}],
        ['top', 1.0, 1.94, 0.7, 0.706, 'seam'], ['top', 0.7, 0.8, -0.72, 0.72, 'trim'], ['top', 1.875, 1.925, -0.026, 0.026, 'chrome'],
        ['top', -2.15, -1.6, 0.73, 0.736, 'seam'],
        ['tail', 0.33, 0.8, 0.56, 0.775, 'trim'], ['tail', 0.44, 0.8, 0.57, 0.67, 'red', {off: 0.005}], ['tail', 0.44, 0.6, 0.68, 0.765, 'red', {off: 0.005}],
        ['tail', 0.605, 0.8, 0.68, 0.765, 'amber', {off: 0.005}], ['tail', 0.34, 0.435, 0.57, 0.64, 'clear', {off: 0.005}], ['tail', -0.32, -0.314, 0.56, 0.86, 'seam']],
      parts: [
        ['round', 1.86, 2.058, -0.76, 0.76, 0.22, 0.5, 'paint', {rr: 0.05}], ['round', 1.66, 1.95, 0.66, 0.825, 0.22, 0.5, 'paint', {rr: 0.04}],       // front bumper
        ['round', 1.88, 2.065, -0.72, 0.72, 0.155, 0.225, 'trim', {rr: 0.02}], ['box', 2.05, 2.062, -0.42, 0.42, 0.25, 0.36, 'trim'],
        ['box', 2.05, 2.062, 0.5, 0.68, 0.26, 0.35, 'trim'], ['box', 2.05, 2.064, -0.7, 0.7, 0.455, 0.475, 'trim'], ['box', 2.05, 2.062, 0.5, 0.69, 0.385, 0.44, 'amber'],
        ['round', 1.94, 1.985, 0.012, 0.115, 0.52, 0.71, 'chrome', {rr: 0.012}], ['box', 1.98, 1.988, 0.026, 0.101, 0.535, 0.695, 'liner'],              // the kidneys
        ['box', 1.986, 1.991, 0.05, 0.054, 0.535, 0.695, 'chrome'], ['box', 1.986, 1.991, 0.073, 0.077, 0.535, 0.695, 'chrome'],
        ['cyl', 1.94, 1.982, 0.27, 0.41, 0.545, 0.685, 'lens', {axis: 'u', lens: 1}], ['cyl', 1.93, 1.978, 0.545, 0.7, 0.538, 0.692, 'lens', {axis: 'u', lens: 1}],
        ['round', -2.285, -2.1, -0.76, 0.76, 0.26, 0.52, 'paint', {rr: 0.05}], ['round', -2.17, -1.68, 0.66, 0.825, 0.26, 0.52, 'paint', {rr: 0.04}],   // rear bumper
        ['box', -2.29, -2.28, -0.7, 0.7, 0.455, 0.475, 'trim'], ['round', -2.25, -2.1, -0.66, 0.66, 0.19, 0.27, 'trim', {rr: 0.02}],
        ['box', -2.188, -2.17, -0.155, 0.155, 0.6, 0.735, 'plate'],
        ['cyl', -2.3, -2.15, -0.56, -0.49, 0.195, 0.265, 'chrome', {axis: 'u'}], ['cyl', -2.3, -2.15, -0.47, -0.4, 0.195, 0.265, 'chrome', {axis: 'u'}],
        ['round', -2.2, -1.98, -0.74, 0.74, 1.05, 1.085, 'paint', {rr: 0.016}], ['round', -2.16, -2.02, 0.66, 0.72, 0.92, 1.06, 'paint', {rr: 0.015}],   // the wing
        ['round', 0.5, 0.63, 0.82, 0.95, 0.885, 0.985, 'paint', {rr: 0.03}], ['box', 0.54, 0.62, 0.74, 0.83, 0.87, 0.91, 'trim']],
      wheel: {style: 'alloy', spokes: 14, hub: '#b9bbb8'}}
  },
  roster: {tier: 3, name: 'BMW M3 (E30)', price: 39000, years: [1988, 1991]},
  family: 'BMW M3', gen: 'E30 (1988-91)',
  engine: ['BMW S14 2.3 16-valve', 106], maker: 'bmw', engineCost: 7500,
  swaps: ['ls1', 'supra4', 'k20'],
  sound: ['twincam', {rasp: 1.5, lope: 0.09, pk1: [135, 6], tick: 0.035, gain: 1.05}], esl: 'k20',
  safety: 'abs',
  cabin: {seat: 'sport', seatCol: '#232325', ins: '#34343a', pat: 'stripe', rear: 'bench', wheel: 'three', win: 'power', roof: 'sunroof', knob: 'sport', hb: 'lever', vents: 'rect'},
  // The make's badge: our own twin-kidney grille, not the roundel
  badge: ['BMW', '<rect x="4" y="8" width="32" height="24" rx="4" fill="#1a1c20"/><g fill="#2b2e34" stroke="#d8d8d8" stroke-width="2"><rect x="8" y="11" width="11" height="18" rx="4.5"/><rect x="21" y="11" width="11" height="18" rx="4.5"/></g><path d="M12 13v14M15.3 13v14M24.7 13v14M28 13v14" stroke="#9a9da2" stroke-width="1.2"/>']
});
}
