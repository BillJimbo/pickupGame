// Three-wheelers, ridden astride with handlebars (bike: see drawBikeView), with a rider on board (the r* parts).
// mass includes the rider. shape.trike puts a single wheel at the front axle.
// The lone front wheel grips well below the rear pair and the rider sits low (cgH), so lifting, braking or a
// downshift in a turn never swaps ends: it pushes wide at the front instead (which also keeps the lean down).
// The Honda ATC110: Honda's All Terrain Cycle, a 105cc single on huge low-pressure balloon tires, a four-speed foot
// shifter worked through an automatic centrifugal clutch (autoClutch: no clutch lever, it bites as the revs rise and
// lets go at idle, so it cannot stall), shifted one gear at a time (sequential), no reverse, and a pull-start.
CARS.atc110 = rosterCar('atc110', {tank: 5,
  fuel: 'carb',   // a carbureted single: no rev limiter, it revs until the valves float (its own carb parts stay in ATC_PARTS)
  short: 'ATC110', year: 1981, drive: 'rear', mass: 177, r: 0.27, fd: 14.6, gears: [3.18, 1.88, 1.35, 1.09], rev: 3.18, gate: 'seq4',
  hp: 7, hpRpm: 7500, peakTq: 7.6, tqPeak: 5500, idle: 1600, redline: 9000, gaugeMax: 10000, wb: 1.02, front: 0.35, cyl: 1, inertia: 8,
  grip: [0.55, 0.85], balance: 0.65, eyeH: 1.35, eyeHor: 0.42, paint: '#c4161c', lowFrac: 0.6, cgH: 0.4, dragMul: 6, idleTq: 0,
  autoClutch: true, sequential: true, noReverse: true, offGrip: 0.95, offDrag: 0.3, overRev: 3, trikeTips: true, tipAccel: 9.2, wheelieA: 3.2,
  engine: '105cc single, air-cooled: 7 hp at 7,500 rpm, 7.6 Nm at 5,500 rpm', note: 'Auto clutch, foot shifter, no reverse. Floats over grass and dirt; tips over if you look at it wrong',
  blurb: 'A 1981 Honda ATC110: the three-wheeler every farm kid wanted. Balloon tires, a pull-start and a foot shift with no clutch lever.',
  rider: {hat: '#d8d4c8', top: '#2c4a7a', legs: '#3a4f6e', hands: '#1a1a1a'},
  // 1979-85 figures: 1,600 mm long, 950 mm wide (over the rear tires), a 1,016 mm (40 in) wheelbase, 25.6 in seat,
  // 22x11-8 balloon tires all round (a 0.28 m radius, squashed to 0.27 at 2-3 psi). The height without the rider is
  // about 1.0 m to the bars; the boxes carry the rider, so dims leaves it out.
  dims: {len: 1.6, wid: 0.95},
  shape: {trike: true, track: 0.335, tw: 0.14, hub: '#b9b8b0', axles: [-0.51, 0.51], parts: parts(
    // The front fender: a wide red plastic hood close over the balloon tire, dropping at both ends
    full('p', 0.26, 0.72, 0.2, 0.57, 0.61), full('p', 0.72, 0.8, 0.19, 0.46, 0.6), full('p', 0.2, 0.27, 0.19, 0.5, 0.6),
    // The rigid fork (the tires are the suspension), raked in two steps, its crown, the head tube and the nacelle
    sym('k', 0.47, 0.55, 0.15, 0.18, 0.22, 0.5), sym('k', 0.41, 0.49, 0.15, 0.18, 0.5, 0.8), full('k', 0.36, 0.48, 0.18, 0.8, 0.85),
    full('k', 0.33, 0.41, 0.05, 0.6, 0.86), full('p', 0.37, 0.48, 0.09, 0.85, 0.97), full('hl', 0.48, 0.5, 0.065, 0.87, 0.95),
    // Wide chrome bars on two risers, and black grips
    sym('c', 0.33, 0.37, 0.05, 0.08, 0.96, 1.0), full('c', 0.31, 0.35, 0.3, 0.99, 1.02), sym('c', 0.29, 0.33, 0.29, 0.35, 1.0, 1.03),
    sym('k', 0.275, 0.32, 0.31, 0.385, 0.995, 1.035),
    // The tank under its red cover, a filler cap, a white pinstripe on each flank
    full('p', -0.02, 0.32, 0.14, 0.62, 0.79), full('c', 0.14, 0.2, 0.035, 0.79, 0.81), sym('w', 0.0, 0.3, 0.14, 0.145, 0.7, 0.72),
    // The long flat black seat, and red side covers over the air box below it
    full('k', -0.6, 0.06, 0.15, 0.6, 0.67), sym('p', -0.42, -0.04, 0.12, 0.15, 0.44, 0.6),
    // The rear fender: one wide red piece over both tires, skirts down their outsides, a lip ahead of them
    full('p', -0.8, -0.18, 0.475, 0.56, 0.6), sym('p', -0.78, -0.26, 0.44, 0.475, 0.48, 0.56), sym('p', -0.24, -0.16, 0.18, 0.475, 0.46, 0.56),
    full('p', -0.8, -0.74, 0.44, 0.48, 0.56),
    // The black tube carrier on the fender behind the seat, and the small tail lamp under its rear bar
    sym('k', -0.79, -0.56, 0.27, 0.3, 0.6, 0.63), full('k', -0.8, -0.77, 0.3, 0.6, 0.64), full('k', -0.7, -0.67, 0.27, 0.6, 0.63),
    full('tl', -0.81, -0.8, 0.045, 0.5, 0.55),
    // The 105cc single: silver cases, the black finned cylinder laid forward under the tank, a skid plate under it all
    full('c', -0.26, 0.1, 0.13, 0.15, 0.46), full('k', 0.08, 0.32, 0.08, 0.3, 0.46), full('c', 0.3, 0.35, 0.08, 0.3, 0.46),
    full('k', -0.24, 0.3, 0.12, 0.11, 0.14),
    // The frame: a backbone under the tank and the down tube
    full('k', -0.05, 0.36, 0.04, 0.78, 0.82), full('k', 0.3, 0.36, 0.05, 0.3, 0.6),
    // The solid rear axle in its tube, the chain case on the left, foot pegs, the brake pedal (right) and shifter (left)
    full('k', -0.56, -0.46, 0.195, 0.22, 0.32), [['k', -0.52, -0.06, -0.17, -0.13, 0.2, 0.32]],
    sym('k', -0.1, 0.04, 0.17, 0.32, 0.2, 0.24), sym('c', 0.02, 0.16, 0.15, 0.18, 0.21, 0.24),
    // The exhaust: the header out of the cylinder head, down the right side to the muffler beside the rear fender
    [['c', 0.12, 0.34, 0.08, 0.12, 0.22, 0.28], ['c', -0.38, 0.14, 0.12, 0.16, 0.24, 0.3],
      ['k', -0.76, -0.34, 0.12, 0.19, 0.3, 0.5], ['c', -0.82, -0.76, 0.14, 0.17, 0.42, 0.46]],
    // The rider: boots on the pegs, shins and thighs, the jacket leaning a little to the bars, gloves on the grips
    sym('rs', -0.06, 0.16, 0.19, 0.3, 0.22, 0.32), sym('rp', 0.0, 0.14, 0.18, 0.29, 0.32, 0.84), sym('rp', -0.34, 0.14, 0.1, 0.24, 0.67, 0.84),
    full('rp', -0.4, -0.1, 0.17, 0.67, 0.76), full('rj', -0.38, -0.1, 0.19, 0.76, 1.0), full('rj', -0.33, -0.06, 0.2, 1.0, 1.24),
    sym('rj', -0.26, 0.0, 0.2, 0.28, 1.04, 1.2), sym('rj', -0.02, 0.28, 0.25, 0.33, 0.98, 1.08), sym('rs', 0.27, 0.36, 0.3, 0.38, 0.97, 1.05),
    // His open-face helmet and goggles
    full('rh', -0.33, -0.06, 0.14, 1.23, 1.56), full('rh', -0.08, -0.02, 0.12, 1.48, 1.52),
    full('g', -0.065, -0.04, 0.11, 1.33, 1.42))},
  ix: {bike: {eye: {u: -0.18, z: 1.35}, bar: {u: 0.31, z: 1.0, hw: 0.34}, pivot: 0.38, tank: [-0.02, 0.32, 0.14, 0.62, 0.79], front: {u: 0.51, r: 0.27, w: 0.14},
    fender: [0.2, 0.8, 0.2, 0.57, 0.61], nacelle: true, knees: {u: 0.12, v: 0.22, z: 0.84}}}
});
