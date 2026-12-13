// A long-hood 1995 Peterbilt 379 tractor with a sleeper: the Caterpillar 3406E (14.6 L six, turbodiesel, 475 hp at 1,800
// rpm, 1,650 lb-ft / 2,237 Nm at 1,200, governed at 2,100), an eight-speed Eaton Fuller (8.08 down to 1.00, approximate),
// 3.55 rear ends, 11R22.5 tires (duals on the tandem drive axles, shape.duals), 8,600 kg bobtail. On the Test Track a
// checkbox on its card hitches up a loaded 53-foot van trailer (27,000 kg, SEMI_TRAILER, trailerStep): it pivots on the
// fifth wheel and follows behind, and its weight drags on every start, climb and stop.
CARS.semi379 = rosterCar('semi379', {
  short: 'Peterbilt 379', year: 1995, drive: 'rear', mass: 8600, r: 0.52, fd: 3.55, gears: [8.08, 5.97, 4.46, 3.32, 2.41, 1.81, 1.35, 1.0], rev: 7.6, gate: 'l8',
  hp: 475, hpRpm: 1800, peakTq: 2237, tqPeak: 1200, idle: 650, redline: 2100, gaugeMax: 2500, wb: 6.1, front: 0.55, cyl: 6, inertia: 3, diesel: true, idleTq: 0.6,
  curve: [[0, 0], [500, 1100], [800, 1700], [1000, 2050], [1200, 2237], [1400, 2200], [1600, 2080], [1800, 1880], [2000, 1650], [2100, 1500], [2300, 500]],
  stockTurbo: true, boostPsi: 30, spoolLo: 900, spoolHi: 1400, offBoost: 0.6,
  grip: [0.625, 0.625], tractionMul: 1.3, eyeH: 2.65, eyeHor: 0.5, paint: '#8e1b1b', cgH: 1.2, dragMul: 2.6, brakeMul: 0.75, travel: [0.12, 0.16], tank: 600, semi: true, Ks: 50000, mw: 500,   // (eight big drive tires: the slip stiffness grows with the load on them, and the heavy wheels keep the step stable)
  engine: 'Caterpillar 3406E 14.6 turbodiesel six: 475 hp at 1,800 rpm, 2,237 Nm (1,650 lb-ft) at 1,200 rpm, governed at 2,100',
  note: 'Eight-speed Fuller, air brakes, duals on the tandems. Tick the trailer box to haul a loaded 53-foot van',
  blurb: 'A 1995 Peterbilt 379: the long hood, a sleeper, twin chrome stacks and a Cat under the hood. Tick the box to hitch up a loaded 53-foot trailer and feel every one of its 60,000 pounds.',
  dims: {len: 8.35, wid: 2.59, hgt: 4.11},
  // The box model: the axles where the old model had them (the steer axle 6.10 m, 240 in, ahead of the middle of the
  // tandems; u 0 is 0.30 m ahead of mid-wheelbase, a three-axle truck the check does not center), the bumper 0.83 m ahead of the steer axle, the frame ending 0.77 m behind the last axle, the fifth wheel's pin at -3.15
  // (SEMI_TRAILER.pinU). 3.25 m (128 in) from the bumper to the back of the cab: the 127-inch extended hood. Cab and
  // sleeper 2.0 wide, the steer tires 2.28 over their faces, the duals 2.59; hood 2.06-2.14, the window line 2.20, cab
  // roof 2.95, the 63-inch sleeper's raised roof 3.36, the stacks to 4.11 (13 ft 6 in)
  shape: (() => {
    const F = 2.745;
    return {track: 1.0, tw: 0.14, duals: true, axles: [-4.0, -2.7, F], hub: '#c9c9c4', parts: parts(
      // Underneath: the frame rails to the end, the steer axle's I-beam, the drive axles with their diffs,
      // the air-ride beams and the engine's sump between the rails
      sym('k', -4.72, 3.4, 0.36, 0.47, 0.72, 0.98), full('k', 2.69, 2.8, 0.84, 0.48, 0.6),
      full('k', -4.06, -3.94, 0.68, 0.44, 0.6), full('k', -4.13, -3.87, 0.26, 0.3, 0.74),
      full('k', -2.76, -2.64, 0.68, 0.44, 0.6), full('k', -2.83, -2.57, 0.26, 0.3, 0.74), sym('k', -4.45, -2.25, 0.4, 0.56, 0.58, 0.74),
      full('k', 1.4, 2.9, 0.34, 0.55, 1.1),
      // The face: the big chrome bumper (a middle and two corners) with the plate; the tall chrome grille
      // shell, its dark core behind vertical bars and a plain badge on its crown; the dual square headlamps in
      // chrome pods on the fender fronts with amber turn lamps under them; the fender-top marker lamps
      full('c', 3.4, 3.58, 0.78, 0.45, 0.79), sym('c', 3.36, 3.55, 0.78, 1.2, 0.45, 0.79),
      full('w', 3.58, 3.585, 0.16, 0.53, 0.7),
      full('c', 3.38, 3.44, 0.53, 0.79, 2.12), full('k', 3.44, 3.445, 0.45, 0.88, 2.02),
      full('c', 3.445, 3.455, 0.02, 0.88, 2.02), sym('c', 3.445, 3.455, 0.13, 0.15, 0.88, 2.02), sym('c', 3.445, 3.455, 0.27, 0.29, 0.88, 2.02),
      sym('c', 3.445, 3.455, 0.41, 0.43, 0.88, 2.02), full('c', 3.44, 3.46, 0.45, 2.02, 2.05),
      full('c', 3.455, 3.47, 0.11, 2.06, 2.11),
      sym('c', 3.38, 3.43, 0.64, 1.12, 1.16, 1.4), sym('hl', 3.43, 3.45, 0.68, 0.87, 1.2, 1.36), sym('hl', 3.43, 3.45, 0.91, 1.08, 1.2, 1.36),
      sym('am', 3.38, 3.42, 0.74, 1.02, 1.02, 1.1), sym('am', 3.18, 3.26, 1.02, 1.1, 1.47, 1.51),
      // The long hood, narrowing a little toward the grille, and the cowl; under it the hood sides run down
      // to the frame between the fenders
      full('p', 2.9, 3.38, 0.53, 1.1, 2.08), full('p', 2.2, 2.9, 0.565, 1.1, 2.11), full('p', 1.62, 2.2, 0.6, 1.1, 2.14),
      full('k', 1.56, 1.66, 0.62, 2.14, 2.2),
      // The big front fenders: curved down to the bumper ahead of the wheel and to the step behind it, open round the tire
      // over a black well
      sym('p', 3.27, 3.4, 0.53, 1.18, 0.79, 1.44), sym('p', 3.12, 3.27, 0.53, 1.2, 1.06, 1.49), sym('p', 2.37, 3.12, 0.53, 1.2, 1.17, 1.52),
      sym('p', 2.22, 2.37, 0.53, 1.2, 1.06, 1.47), sym('p', 2.02, 2.22, 0.56, 1.16, 0.92, 1.38),
      full('k', 2.27, 3.22, 0.86, 0.62, 1.17),
      // The air cleaners standing beside the cowl with their caps and pipes, the convex mirrors on the fenders
      sym('c', 1.72, 2.06, 0.64, 1.0, 1.4, 2.3), sym('k', 1.75, 2.03, 0.67, 0.97, 2.3, 2.36), sym('c', 1.82, 1.96, 0.6, 0.64, 1.95, 2.08),
      sym('c', 2.98, 3.06, 1.18, 1.27, 1.62, 1.76),
      // The cab to the window line: the door's shut lines, its handle and the chrome grab handle, the steps and battery box
      // under it, the chrome fuel tanks under the cab and sleeper with their black straps
      full('p', 0.33, 1.62, 1.0, 1.1, 2.2),
      sym('ks', 1.5, 1.508, 1.0, 1.004, 1.16, 2.18), sym('ks', 0.6, 0.608, 1.0, 1.004, 1.16, 2.18), sym('ks', 0.68, 0.84, 1.0, 1.008, 1.98, 2.02),
      sym('c', 1.54, 1.57, 1.0, 1.03, 1.35, 2.05),
      sym('c', 1.0, 1.95, 0.6, 1.04, 0.62, 1.08), sym('k', 1.05, 1.9, 1.04, 1.1, 0.82, 0.86),
      sym('c', -0.95, 0.95, 0.5, 1.12, 0.48, 1.06), sym('k', -0.62, -0.56, 0.5, 1.13, 0.46, 1.08), sym('k', 0.56, 0.62, 0.5, 1.13, 0.46, 1.08),
      // The west coast mirrors on their arms
      sym('k', 1.52, 1.58, 1.0, 1.32, 2.28, 2.32), sym('k', 1.52, 1.58, 1.0, 1.32, 1.72, 1.76), sym('c', 1.5, 1.6, 1.3, 1.38, 1.7, 1.98), sym('c', 1.5, 1.6, 1.3, 1.38, 1.98, 2.26),
      // The greenhouse: the flat two-piece windshield leaning back in three steps, its center post and the painted
      // A-pillars, the door glass, the solid back corner of the cab, the roof, the sun visor with five amber lamps
      full('g', 0.4, 1.62, 0.96, 2.2, 2.42), full('g', 0.4, 1.55, 0.955, 2.42, 2.64), full('g', 0.4, 1.48, 0.95, 2.64, 2.86),
      full('k', 1.6, 1.625, 0.02, 2.2, 2.42), full('k', 1.53, 1.555, 0.02, 2.42, 2.64), full('k', 1.46, 1.485, 0.02, 2.64, 2.86),
      sym('p', 1.56, 1.62, 0.95, 0.97, 2.2, 2.42), sym('p', 1.49, 1.55, 0.945, 0.965, 2.42, 2.64), sym('p', 1.42, 1.48, 0.94, 0.96, 2.64, 2.86),
      sym('p', 0.33, 0.6, 0.95, 0.975, 2.2, 2.86), sym('rk', 0.6, 0.64, 0.95, 0.972, 2.2, 2.86), full('r', 0.33, 1.47, 0.97, 2.86, 2.95),
      full('p', 1.44, 1.74, 0.94, 2.86, 2.92), full('am', 1.72, 1.76, 0.04, 2.86, 2.9), sym('am', 1.72, 1.76, 0.24, 0.32, 2.86, 2.9), sym('am', 1.72, 1.76, 0.5, 0.58, 2.86, 2.9),
      // The sleeper: its raised roof, the small side window, the luggage door's handle, amber markers
      full('p', -1.27, 0.33, 1.0, 1.1, 3.3), full('r', -1.24, 0.3, 0.97, 3.3, 3.36),
      sym('g', -0.75, -0.3, 1.0, 1.006, 2.42, 2.74),
      sym('ks', -0.6, -0.45, 1.0, 1.008, 1.6, 1.64), sym('am', -1.2, -1.1, 1.0, 1.006, 3.18, 3.24),
      // The twin chrome stacks at the sleeper's back corners with their heat shields, the deck plate behind, the fifth
      // wheel and its mounts over the tandems
      sym('c', -1.42, -1.28, 0.86, 1.0, 1.15, 4.11), sym('c', -1.45, -1.25, 0.83, 1.03, 1.8, 2.7),
      full('c', -2.2, -1.3, 0.5, 0.98, 1.0), full('k', -3.55, -2.75, 0.46, 1.03, 1.1), sym('k', -3.4, -2.9, 0.36, 0.47, 0.98, 1.03),
      // The drive tandems: stainless quarter fenders over the back axle, mud flaps behind them, the chrome light bar across
      // the frame's end with the tail and marker lamps and the plate
      sym('c', -4.5, -3.95, 0.7, 1.3, 1.1, 1.14), sym('c', -4.58, -4.5, 0.7, 1.3, 0.9, 1.12),
      sym('k', -4.6, -4.57, 0.7, 1.28, 0.3, 0.9),
      full('c', -4.77, -4.62, 1.25, 0.62, 0.78), sym('tl', -4.78, -4.77, 0.88, 1.12, 0.64, 0.76), sym('tr', -4.78, -4.77, 0.6, 0.7, 0.66, 0.74),
      full('w', -4.776, -4.77, 0.16, 0.63, 0.77))};
  })(),
  ix: {dash: '#2a2622', trim: '#3c362e', hoodY: 0.6, wheel: 4, cluster: 'box', upright: true, long: true},
  // The "Realistic" body: one loft from the sleeper's back to the grille. The sleeper and cab 2.0 wide on the frame at
  // 1.10, the sleeper's roof at 3.30, the cab's window line at 2.20; ahead of the cab only the hood (1.2 wide) down to
  // the frame, then the big fenders bulging out to 2.4 under it (the fender shoulder, stepping in to the hood), dropping
  // to the bumper ahead of the wheel and open round it. The cab's greenhouse stands on it: the flat two-piece windshield,
  // the flat roof, the door glass back to the solid corner. Grille, lamps, seams and markers are patches; the bumper, air
  // cleaners, mirrors, visor, tanks, steps, stacks, the fifth wheel, the fenders and flaps behind and the running gear
  // are parts; polished truck wheels.
  smooth: {
    W: 1.2, nose: [3.34, 3.44, 6], tail: [-1.2, -1.27, 6], arch: [[0.64, 0.53], [0.64, 0.53], [0.64, 0.53]], bulge: 0,
    wv: [[-1.27, 0.833], [1.64, 0.833], [1.7, 0.5], [1.98, 0.5], [2.04, 0.97], [2.3, 1], [3.2, 1], [3.44, 0.98]],
    fender: {z: [[1.98, 1.12], [2.04, 1.38], [2.3, 1.47], [2.7, 1.53], [3.1, 1.5], [3.44, 1.44]],
      in: [[1.98, 0], [2.04, 0.565], [2.9, 0.635], [3.44, 0.646]]},
    zs: [[-1.27, 3.3], [0.3, 3.3], [0.36, 2.2], [1.6, 2.2], [1.68, 2.15], [2.2, 2.13], [3.3, 2.09], [3.44, 2.1]],
    zb: [[-1.27, 1.1], [1.98, 1.1], [2.04, 0.92], [3.2, 0.86], [3.36, 0.79], [3.44, 0.79]],
    cr: [[-1.27, 0.03], [0.3, 0.03], [0.36, 0], [1.66, 0], [1.75, 0.03], [3.44, 0.025]],
    rt: [[-1.27, 0.12], [0.3, 0.12], [0.36, 0.03], [1.6, 0.03], [1.7, 0.13], [3.44, 0.11]], rb: 0.03,
    gh: {
      zr: [[0.28, 2.95], [1.4, 2.95], [1.47, 2.88], [1.62, 2.21], [1.64, 2.2]],
      Wb: 0.985, Wt: 0.955, belt: 0.75,
      ws: [1.465, 1.44], side: [1.47, 0.6, 0, 2.2], pillars: [[0.6, 0.64, 'trim']]},
    decals: [
      // the face: the amber turn lamps on the fender fronts (the grille and headlamps stand proud of it: parts)
      ['nose', 0.74, 1.02, 1.02, 1.1, 'amber'],
      // the sides: the door's shut lines and handle, the sleeper's window, its luggage door and handle, its markers
      ['side', 1.5, 1.508, 1.16, 2.18, 'seam'], ['side', 0.6, 0.608, 1.16, 2.18, 'seam'], ['side', 0.68, 0.84, 1.98, 2.02, 'chrome'],
      ['side', -0.75, -0.3, 2.42, 2.74, 'glass'], ['side', -0.95, -0.1, 1.2, 1.92, 'seam'], ['side', -0.944, -0.106, 1.206, 1.914, 'paint', {off: 0.004}],
      ['side', -0.6, -0.45, 1.6, 1.64, 'chrome', {off: 0.006}], ['side', -1.2, -1.1, 3.18, 3.24, 'amber'],
      // the top: the cowl
      ['top', 1.56, 1.66, -0.6, 0.6, 'trim']],
    parts: [
      // front: the tall chrome grille shell, its dark core and vertical bars and the plain badge on its crown; the dual
      // headlamps in their chrome pods; the chrome bumper, its plate, the fender-top marker lamps, the fenders' convex mirrors
      ['box', 3.38, 3.46, -0.53, 0.53, 0.79, 2.12, 'chrome', {one: true}], ['box', 3.46, 3.464, -0.45, 0.45, 0.88, 2.02, 'trim', {one: true}],
      ['box', 3.464, 3.472, -0.01, 0.01, 0.88, 2.02, 'chrome', {one: true}], ['box', 3.464, 3.472, 0.13, 0.15, 0.88, 2.02, 'chrome'],
      ['box', 3.464, 3.472, 0.27, 0.29, 0.88, 2.02, 'chrome'], ['box', 3.464, 3.472, 0.41, 0.43, 0.88, 2.02, 'chrome'],
      ['round', 3.46, 3.475, -0.11, 0.11, 2.04, 2.11, 'chrome', {one: true, rr: 0.006}], ['box', 3.475, 3.478, -0.07, 0.07, 2.055, 2.095, 'red', {one: true}],
      ['round', 3.37, 3.43, 0.64, 1.12, 1.16, 1.4, 'chrome', {rr: 0.015}],
      ['box', 3.43, 3.438, 0.68, 0.87, 1.2, 1.36, 'lens', {lens: 1}], ['box', 3.43, 3.438, 0.91, 1.08, 1.2, 1.36, 'lens', {lens: 1}],
      ['round', 3.36, 3.58, -1.2, 1.2, 0.45, 0.79, 'chrome', {rr: 0.04}], ['box', 3.58, 3.586, -0.16, 0.16, 0.53, 0.7, 'plate', {one: true}],
      ['box', 3.18, 3.26, 1.02, 1.1, 1.46, 1.52, 'amber'], ['round', 2.98, 3.06, 1.18, 1.27, 1.62, 1.76, 'chrome', {rr: 0.03}],
      // the air cleaners by the cowl with their caps and pipes, the windshield's center post, the visor and its lamps
      ['cyl', 1.72, 2.06, 0.64, 1.0, 1.4, 2.3, 'chrome', {axis: 'z'}], ['cyl', 1.75, 2.03, 0.67, 0.97, 2.3, 2.36, 'trim', {axis: 'z'}],
      ['cyl', 1.82, 1.96, 0.56, 0.66, 1.95, 2.08, 'chrome', {axis: 'v'}],
      ['round', 1.45, 1.635, -0.018, 0.018, 2.18, 2.89, 'trim', {one: true, zf: 2.22, rr: 0.005}],
      ['round', 1.42, 1.76, -0.95, 0.95, 2.86, 2.92, 'paint', {rr: 0.02}], ['box', 1.72, 1.765, -0.04, 0.04, 2.86, 2.9, 'amber', {one: true}],
      ['box', 1.72, 1.765, 0.24, 0.32, 2.86, 2.9, 'amber'], ['box', 1.72, 1.765, 0.5, 0.58, 2.86, 2.9, 'amber'],
      // the west coast mirrors on their arms, the grab handles, the step box, the fuel tanks and their straps
      ['box', 1.52, 1.58, 1.0, 1.32, 2.28, 2.32, 'chrome'], ['box', 1.52, 1.58, 1.0, 1.32, 1.72, 1.76, 'chrome'],
      ['round', 1.5, 1.6, 1.3, 1.38, 1.7, 2.26, 'chrome', {rr: 0.02}], ['cyl', 1.54, 1.57, 1.0, 1.03, 1.35, 2.05, 'chrome', {axis: 'z'}],
      ['round', 1.0, 1.95, 0.6, 1.04, 0.62, 1.08, 'chrome', {rr: 0.03}], ['box', 1.05, 1.9, 1.04, 1.08, 0.82, 0.86, 'trim'],
      ['cyl', -0.95, 0.95, 0.5, 1.12, 0.47, 1.07, 'chrome', {axis: 'u'}],
      ['cyl', -0.62, -0.56, 0.49, 1.13, 0.46, 1.08, 'trim', {axis: 'u'}], ['cyl', 0.56, 0.62, 0.49, 1.13, 0.46, 1.08, 'trim', {axis: 'u'}],
      // the stacks and their heat shields, the deck plate, the fifth wheel and its mounts
      ['cyl', -1.42, -1.28, 0.86, 1.0, 1.15, 4.11, 'chrome', {axis: 'z'}], ['cyl', -1.45, -1.25, 0.83, 1.03, 1.8, 2.7, 'chrome', {axis: 'z'}],
      ['box', -2.2, -1.27, -0.5, 0.5, 0.98, 1.0, 'chrome'], ['round', -3.55, -2.75, -0.46, 0.46, 1.03, 1.1, 'trim', {rr: 0.02}],
      ['box', -3.4, -2.9, 0.36, 0.47, 0.98, 1.03, 'trim'],
      // behind: the stainless quarter fenders, the mud flaps, the light bar with its tail and marker lamps and the plate
      ['round', -4.5, -3.95, 0.7, 1.3, 1.1, 1.14, 'chrome', {rr: 0.015}], ['box', -4.58, -4.5, 0.7, 1.3, 0.9, 1.12, 'chrome'],
      ['box', -4.6, -4.57, 0.7, 1.28, 0.3, 0.9, 'rubber'],
      ['round', -4.77, -4.62, -1.25, 1.25, 0.62, 0.78, 'chrome', {rr: 0.02}], ['box', -4.78, -4.77, 0.88, 1.12, 0.64, 0.76, 'red'],
      ['box', -4.78, -4.77, 0.6, 0.7, 0.66, 0.74, 'red'], ['box', -4.776, -4.77, -0.16, 0.16, 0.63, 0.77, 'plate', {one: true}],
      // underneath: the frame rails, the engine's sump, the steer axle, the drive axles and their diffs, the air-ride beams
      ['box', -4.72, 3.4, 0.36, 0.47, 0.72, 0.98, 'trim'], ['box', 1.4, 2.9, -0.34, 0.34, 0.55, 1.1, 'trim'],
      ['box', 2.69, 2.8, -0.84, 0.84, 0.48, 0.6, 'trim'],
      ['cyl', -4.06, -3.94, -0.68, 0.68, 0.44, 0.6, 'trim', {axis: 'v'}], ['round', -4.13, -3.87, -0.26, 0.26, 0.3, 0.74, 'trim', {rr: 0.08}],
      ['cyl', -2.76, -2.64, -0.68, 0.68, 0.44, 0.6, 'trim', {axis: 'v'}], ['round', -2.83, -2.57, -0.26, 0.26, 0.3, 0.74, 'trim', {rr: 0.08}],
      ['box', -4.45, -2.25, 0.4, 0.56, 0.58, 0.74, 'trim']],
    wheel: {style: 'truck', hub: '#c9c9c4'}
  }
});
// Its cab, the same way as the WRC99's: the model's parts with one windshield pane in place of the stepped glass (the
// sleeper's side windows and the windshield's stepped center post left out: seen from inside it would be a stub)
CARS.semi379.cab3d = {parts: CARS.semi379.shape.parts.filter(p => p[0] !== 'g' && !(p[0] === 'k' && p[4] - p[3] < 0.05 && p[5] >= 2.2))
  .concat([['g', 0.4, 1.62, -0.96, 0.96, 2.2, 2.86]])};
