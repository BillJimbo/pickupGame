// The seventh Mustang (S650, 2024-), here a 2024 GT: the fourth-generation 5.0 Coyote V8 with two throttle bodies
// (480 hp at 7,150 rpm, 563 Nm / 415 lb-ft at 4,900, redline 7,500), the Getrag MT82 six-speed with new ratios
// (3.237 / 2.104 / 1.422 / 1.000 / 0.814 / 0.622, R 3.24) into a 3.55 axle, or the ten-speed automatic, 255/40R19
// tires, 1,740 kg, ABS and traction control.
// 4.811 m (189.4 in) long, 1.917 wide, 1.400 high, axles 2.718 m (107 in) apart.
// The look: the S550's shape made sharper and more upright at the nose; a bigger squared grille with a plain chrome
// emblem of our own; each headlamp three short vertical light bars over a slim lamp; corner intakes standing proud of
// the fascia; a hood with two vents; three vertical tail lamp bars a side in a body-color tail; quad tailpipes.
// Grabber blue.
{
const P = parts(
  // The fascia with its wide lower intake and black splitter, the black corner intakes
  full('p', 2.16, 2.319, 0.66, 0.2, 0.47), sym('p', 2.0, 2.27, 0.66, 0.96, 0.2, 0.47), full('k', 2.314, 2.321, 0.6, 0.23, 0.38),
  sym('k', 2.27, 2.29, 0.7, 0.86, 0.24, 0.42), sym('p', 2.24, 2.27, 0.68, 0.9, 0.2, 0.45), full('k', 2.04, 2.31, 0.86, 0.13, 0.2),
  // The upper nose: the trapezoid grille and emblem, the slim swept headlamps with their three bars, amber markers
  full('p', 2.14, 2.3, 0.46, 0.47, 0.72), full('k', 2.3, 2.312, 0.46, 0.45, 0.68), full('c', 2.312, 2.318, 0.08, 0.55, 0.61),
  sym('p', 2.0, 2.26, 0.46, 0.96, 0.47, 0.58), sym('hl', 2.14, 2.26, 0.46, 0.76, 0.58, 0.62), sym('hl', 1.98, 2.14, 0.76, 0.93, 0.6, 0.69),
  sym('k', 2.2, 2.26, 0.46, 0.76, 0.62, 0.7), sym('hl', 2.26, 2.266, 0.5, 0.53, 0.62, 0.69), sym('hl', 2.26, 2.266, 0.58, 0.61, 0.62, 0.69),
  sym('hl', 2.26, 2.266, 0.66, 0.69, 0.62, 0.69),
  sym('p', 2.0, 2.2, 0.46, 0.96, 0.66, 0.72), sym('p', 1.98, 2.0, 0.76, 0.96, 0.58, 0.72), sym('am', 1.88, 1.98, 0.955, 0.962, 0.55, 0.6),
  // The long hood falling to the nose, the two heat extractor vents, the black cowl
  full('p', 1.7, 2.3, 0.92, 0.72, 0.78), full('p', 1.15, 1.7, 0.92, 0.77, 0.83), full('p', 0.7, 1.15, 0.92, 0.83, 0.87),
  sym('k', 1.3, 1.6, 0.36, 0.52, 0.83, 0.836), sym('k', 1.3, 1.6, 0.38, 0.5, 0.836, 0.84), full('k', 0.58, 0.7, 0.88, 0.86, 0.9),
  // The fender over the front wheel, the arch lips and the black well
  full('p', 1.78, 2.0, 0.96, 0.22, 0.7), full('p', 0.94, 1.78, 0.96, 0.76, 0.86), full('k', 0.98, 1.74, 0.66, 0.24, 0.76),
  sym('p', 0.94, 1.0, 0.93, 0.96, 0.38, 0.76), sym('p', 1.72, 1.78, 0.93, 0.96, 0.38, 0.76),
  // The door with its seams and handle, the black sill, the crease
  full('p', -0.55, 0.94, 0.96, 0.18, 0.9), sym('k', 0.66, 0.666, 0.96, 0.964, 0.26, 0.88), sym('k', -0.55, -0.544, 0.96, 0.964, 0.26, 0.9),
  sym('ks', -0.46, -0.33, 0.96, 0.967, 0.79, 0.81), sym('k', -0.9, 0.9, 0.94, 0.955, 0.15, 0.19), sym('k', -0.9, 0.6, 0.96, 0.963, 0.52, 0.527),
  // The rear quarter: the shoulder over the rear wheel, the lips and well, the tail, the short deck
  full('p', -0.94, -0.55, 0.96, 0.18, 0.92), full('p', -1.78, -0.94, 0.96, 0.76, 0.96), full('k', -1.74, -0.98, 0.66, 0.24, 0.76),
  sym('p', -1.0, -0.94, 0.93, 0.96, 0.38, 0.76), sym('p', -1.78, -1.72, 0.93, 0.96, 0.38, 0.76),
  full('p', -2.42, -1.78, 0.96, 0.22, 0.97), full('p', -2.44, -1.6, 0.9, 0.97, 1.0), full('p', -1.7, -1.0, 0.66, 0.92, 1.0),
  // The black tail panel with three vertical tail lamp bars a side, the emblem between them
  full('p', -2.45, -2.42, 0.94, 0.55, 0.97), full('k', -2.456, -2.45, 0.32, 0.74, 0.78),
  sym('tl', -2.462, -2.456, 0.4, 0.5, 0.72, 0.88), sym('tl', -2.462, -2.456, 0.55, 0.65, 0.72, 0.88), sym('tl', -2.462, -2.456, 0.7, 0.8, 0.72, 0.88),
  full('c', -2.462, -2.456, 0.07, 0.77, 0.83),
  // The rear bumper with the plate in its recess, the black diffuser and the four tailpipes, the pan
  full('p', -2.478, -2.38, 0.66, 0.24, 0.55), sym('p', -2.45, -2.25, 0.66, 0.96, 0.24, 0.55),
  full('k', -2.481, -2.478, 0.19, 0.36, 0.52), full('w', -2.484, -2.481, 0.155, 0.38, 0.5),
  full('k', -2.45, -2.25, 0.86, 0.15, 0.24), sym('c', -2.49, -2.36, 0.46, 0.54, 0.17, 0.24), sym('c', -2.49, -2.36, 0.6, 0.68, 0.17, 0.24),
  full('k', -2.25, 2.04, 0.66, 0.13, 0.19),
  // The small spoiler on the deck; body-color mirrors
  full('s', -2.44, -2.34, 0.78, 0.99, 1.02), sym('p', 0.48, 0.64, 0.96, 1.07, 0.92, 1.01),
  // The greenhouse: the windshield in steps with body-color A-pillars, the frameless door glass, the roof
  full('g', -0.62, 0.66, 0.84, 0.9, 1.02), full('g', -0.62, 0.45, 0.81, 1.02, 1.14), full('g', -0.62, 0.22, 0.77, 1.14, 1.25),
  full('g', -0.62, 0.0, 0.73, 1.25, 1.33), full('r', -0.85, 0.1, 0.72, 1.33, 1.4),
  sym('r', 0.58, 0.66, 0.82, 0.84, 0.9, 1.02), sym('r', 0.37, 0.45, 0.79, 0.81, 1.02, 1.14), sym('r', 0.14, 0.22, 0.75, 0.77, 1.14, 1.25),
  sym('r', -0.08, 0.0, 0.71, 0.73, 1.25, 1.33),
  // The small quarter window behind a black frame, the sail panels, the long sloping rear glass
  full('g', -1.05, -0.66, 0.84, 0.92, 1.02), full('g', -0.9, -0.66, 0.81, 1.02, 1.14),
  sym('rk', -0.66, -0.62, 0.835, 0.845, 0.92, 1.02), sym('rk', -0.66, -0.62, 0.805, 0.815, 1.02, 1.14), sym('rk', -0.66, -0.62, 0.765, 0.775, 1.14, 1.25),
  sym('r', -1.75, -1.05, 0.66, 0.84, 0.92, 1.02), sym('r', -1.45, -0.9, 0.68, 0.81, 1.02, 1.14), sym('r', -1.1, -0.62, 0.7, 0.77, 1.14, 1.25),
  sym('r', -0.9, -0.62, 0.72, 0.73, 1.25, 1.33),
  full('g', -1.72, -1.35, 0.66, 0.98, 1.06), full('g', -1.4, -1.05, 0.68, 1.06, 1.17), full('g', -1.1, -0.85, 0.7, 1.17, 1.26), full('g', -0.9, -0.8, 0.72, 1.26, 1.33));
defineCar('mustang24', {
  car: {
    short: 'Mustang GT', year: 2024, drive: 'rear', mass: 1740, r: 0.343, fd: 3.55, gears: [3.237, 2.104, 1.422, 1.0, 0.814, 0.622], rev: 3.24, gate: 'l6',
    hp: 480, hpRpm: 7150, peakTq: 563, tqPeak: 4900, idle: 650, redline: 7500, gaugeMax: 8000, wb: 2.718, front: 0.53, cyl: 8, inertia: 3,
    curve: [[0, 0], [600, 330], [1500, 440], [2500, 490], [3500, 535], [4900, 563], [5800, 550], [6500, 520], [7150, 477], [7500, 440], [8300, 250]],
    grip: [1.118, 1.118], eyeH: 1.12, eyeHor: 0.45, paint: '#1f78c8', lowFrac: 0.7, idleTq: 0.3, cgH: 0.5, dragMul: 0.98,
    engine: '5.0 Coyote V8 (Gen 4), twin throttle bodies: 480 hp at 7,150 rpm, 563 Nm at 4,900 rpm',
    note: 'The last of the big atmospheric V8s with a clutch pedal. Wring it out',
    blurb: 'A 2024 Mustang GT: the S650, sharper-nosed, with the 480 hp fourth-generation Coyote and still a six-speed manual.',
    dims: {len: 4.811, wid: 1.917, hgt: 1.4},
    shape: {track: 0.81, tw: 0.1275, hub: '#3a3b3f', axles: [-1.359, 1.359], parts: P},
    // Its cab: one windshield pane in place of the stepped glass (the quarter and rear glass kept)
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.63).concat([['g', -0.62, 0.66, -0.84, 0.84, 0.9, 1.33]])},
    ix: {dash: '#18181a', trim: '#2a2a2e', hoodY: 0.62, long: true, wheel: 3, cluster: 'pod'},
    // The smooth body: low and wide, the hood falling to the grille, a fastback roof onto a short deck; lamps, grille,
    // vents, crease and seams are patches; the splitter, spoiler, mirrors, emblem and tailpipes are parts
    smooth: {
      W: 0.96, nose: [1.98, 2.319, 3.5], tail: [-2.3, -2.478, 4], arch: [0.415, 0.34], rt: 0.08, rb: 0.05, bulge: 0.03,
      zs: [[-2.478, 0.88], [-2.44, 0.95], [-2.34, 0.99], [-1.7, 0.98], [-1.0, 0.94], [-0.5, 0.91], [0.6, 0.9], [0.72, 0.87], [1.15, 0.84],
        [1.7, 0.78], [2.2, 0.74], [2.319, 0.7]],
      cr: [[-2.478, 0], [0.66, 0], [0.75, 0.012], [2.1, 0.01], [2.319, 0]],
      zb: [[-2.478, 0.24], [-2.3, 0.16], [2.15, 0.14], [2.319, 0.21]],
      gh: {
        zr: [[-1.74, 0.98], [-1.45, 1.05], [-1.15, 1.16], [-0.88, 1.27], [-0.65, 1.355], [-0.35, 1.395], [-0.05, 1.398], [0.08, 1.35], [0.22, 1.26],
          [0.42, 1.12], [0.62, 0.93], [0.66, 0.9]],
        Wb: [[-1.74, 0.68], [-1.2, 0.84], [-0.5, 0.86], [0.66, 0.84]], Wt: [[-1.74, 0.58], [-1.0, 0.71], [-0.2, 0.73], [0.66, 0.7]],
        ws: [0.06, 0.03], rw: [-0.78, -0.81], side: [0.62, -1.05, 1.0, 0.94], pillars: [[-0.66, -0.62, 'trim']]},
      decals: [
        ['nose', -0.46, 0.46, 0.45, 0.68, 'trim'], ['nose', -0.6, 0.6, 0.23, 0.38, 'trim'], ['nose', 0.7, 0.86, 0.24, 0.42, 'trim'],   // grille, intakes
        ['nose', 0.46, 0.76, 0.58, 0.62, 'lens', {lens: 1}], ['nose', 0.5, 0.53, 0.62, 0.69, 'lens', {lens: 1}],
        ['nose', 0.58, 0.61, 0.62, 0.69, 'lens', {lens: 1}], ['nose', 0.66, 0.69, 0.62, 0.69, 'lens', {lens: 1}], ['nose', 0.76, 0.93, 0.6, 0.69, 'lens', {lens: 1}],                          // headlamps
        ['side', 1.88, 1.98, 0.55, 0.6, 'amber'], ['side', -0.9, 0.9, 0.15, 0.19, 'trim'], ['side', -0.9, 0.6, 0.52, 0.527, 'seam'],
        ['side', 0.66, 0.666, 0.26, 0.88, 'seam'], ['side', -0.55, -0.544, 0.26, 0.9, 'seam'], ['side', -0.46, -0.33, 0.79, 0.81, 'trim'],
        ['tail', -0.32, 0.32, 0.74, 0.78, 'trim'], ['tail', 0.4, 0.5, 0.72, 0.88, 'red', {off: 0.005}], ['tail', 0.55, 0.65, 0.72, 0.88, 'red', {off: 0.005}],
        ['tail', 0.7, 0.8, 0.72, 0.88, 'red', {off: 0.005}], ['tail', -0.4, -0.5, 0.72, 0.88, 'red', {off: 0.005}],
        ['tail', -0.55, -0.65, 0.72, 0.88, 'red', {off: 0.005}], ['tail', -0.7, -0.8, 0.72, 0.88, 'red', {off: 0.005}],
        ['tail', -0.86, 0.86, 0.15, 0.24, 'trim'],
        ['top', 1.3, 1.6, 0.36, 0.52, 'trim'], ['top', 1.3, 1.6, -0.52, -0.36, 'trim'], ['top', 0.58, 0.7, -0.88, 0.88, 'trim'],
        ['top', 0.74, 2.25, 0.76, 0.766, 'seam'], ['top', -2.4, -1.74, 0.82, 0.826, 'seam']],
      parts: [
        ['round', 2.04, 2.31, -0.86, 0.86, 0.13, 0.2, 'trim', {rr: 0.015}], ['box', 2.31, 2.32, -0.08, 0.08, 0.55, 0.61, 'chrome', {one: 1}],
        ['box', -2.48, -2.474, -0.07, 0.07, 0.77, 0.83, 'chrome', {one: 1}],
        ['box', -2.484, -2.478, -0.155, 0.155, 0.38, 0.5, 'plate', {one: 1}],
        ['round', -2.44, -2.34, -0.78, 0.78, 0.98, 1.02, 'paint', {rr: 0.012}],
        ['round', 0.48, 0.64, 0.96, 1.07, 0.92, 1.01, 'paint', {rr: 0.03}],
        ['cyl', -2.49, -2.36, 0.46, 0.54, 0.17, 0.24, 'chrome', {axis: 'u'}], ['cyl', -2.49, -2.36, 0.6, 0.68, 0.17, 0.24, 'chrome', {axis: 'u'}]],
      wheel: {style: 'alloy', spokes: 10, hub: '#3a3b3f'}}
  },
  roster: {tier: 3, name: 'Ford Mustang GT', price: 46000, years: [2024, 2026]},
  family: 'Ford Mustang', gen: '7th gen S650 (2024-)',
  engine: ['Ford 5.0 Coyote V8 (Gen 4)', 200], maker: 'ford', engineCost: 9000,
  swaps: ['ls1'],
  sound: ['v8', {lope: 0.1, gain: 1.18, sub: 0.22}],
  autoBox: {gears: [4.7, 2.99, 2.15, 1.8, 1.52, 1.28, 1.0, 0.85, 0.69, 0.64], rev: 4.87, fd: 3.15, name: 'ten-speed automatic'},
  safety: 'abs tcs', traffic: true
});
}
