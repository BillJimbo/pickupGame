// The Mazda-Go DA (1931): Mazda's first vehicle, a three-wheeled truck that is a motorcycle at the front and a wooden
// cargo bed at the back, a 482cc single with a three-speed and reverse.
CARS.mazdago = rosterCar('mazdago', {tank: 9,
  fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
  short: 'Mazda-Go', year: 1931, drive: 'rear', mass: 520, r: 0.33, fd: 7.3, gears: [3.1, 1.75, 1.0], rev: 3.5, gate: 'h3',
  hp: 10, hpRpm: 3200, peakTq: 26, tqPeak: 2000, idle: 700, redline: 3800, gaugeMax: 5000, wb: 1.9, front: 0.3, cyl: 1, inertia: 2.5,
  grip: [0.48, 0.8], balance: 0.6, eyeH: 1.55, eyeHor: 0.42, paint: '#2a3550', lowFrac: 0.7, cgH: 0.5, dragMul: 3, idleTq: 0.35,
  offGrip: 0.85, offDrag: 0.6, trikeTips: true, tipAccel: 8.0, wheelieA: 2.2,
  engine: '482cc single, air-cooled: 10 hp at 3,200 rpm, 26 Nm at 2,000 rpm', note: 'The first Mazda. A motorcycle that carries 400 kg. Slow, loud and proud',
  blurb: 'A 1931 Mazda-Go DA: the three-wheeled truck Toyo Kogyo built before it ever made a car. Handlebars, a saddle, a wooden bed and a thumping single.',
  rider: {hat: '#4a3b2a', top: '#5a4a36', legs: '#2e2a26', hands: '#c9a27a'},
  // Mazda publishes no dimensions for the DA; these come from photographs of the surviving trucks, scaled by its
  // 26-inch wheels: about 2.9 m long and 1.2 m across the bed. Its frame keeps u = 0 ahead of mid-wheelbase, where the
  // hand-set eye (CAB3D.mazdago) and Gino's pizza box (ginogo.js: on the bed floor at z 0.66, inside the sides) expect it.
  dims: {len: 2.93, wid: 1.2},
  shape: {trike: true, track: 0.45, tw: 0.09, hub: '#9a9a92', axles: [-0.75, 1.15], parts: parts(
    // The front mudguard close over the spoked wheel, the girder fork in two raked steps with its spring and links
    full('p', 0.92, 1.38, 0.1, 0.7, 0.74), full('p', 1.38, 1.47, 0.09, 0.52, 0.7), full('p', 0.86, 0.93, 0.09, 0.56, 0.7),
    sym('k', 1.1, 1.19, 0.11, 0.14, 0.24, 0.62), sym('k', 0.98, 1.08, 0.11, 0.14, 0.62, 0.96), full('k', 0.84, 1.06, 0.14, 0.96, 1.0),
    full('c', 0.9, 0.95, 0.04, 0.86, 0.96), full('k', 0.74, 0.86, 0.05, 0.78, 1.04),
    // The big round headlamp on the fork, a small bulb horn beside it
    full('c', 1.0, 1.12, 0.1, 1.0, 1.16), full('hl', 1.12, 1.14, 0.08, 1.02, 1.14), [['c', 0.98, 1.1, 0.12, 0.17, 0.96, 1.01]],
    // High bars swept back to the rider, black grips
    full('c', 0.75, 0.79, 0.2, 1.04, 1.08), sym('c', 0.66, 0.78, 0.18, 0.28, 1.05, 1.08), sym('k', 0.585, 0.675, 0.285, 0.37, 1.04, 1.09),
    // The saddle tank between the top tubes, a cream pinstripe round it, its filler cap
    full('p', -0.04, 0.62, 0.15, 0.82, 1.0), sym('w', 0.0, 0.58, 0.15, 0.155, 0.88, 0.9), full('c', 0.36, 0.44, 0.04, 1.0, 1.02),
    // The 482cc single: aluminum cases, the black finned barrel, its head, and the down tube in front
    full('c', 0.04, 0.46, 0.13, 0.3, 0.55), full('k', 0.16, 0.42, 0.1, 0.55, 0.78), full('c', 0.14, 0.44, 0.11, 0.78, 0.82),
    full('k', 0.6, 0.76, 0.05, 0.36, 0.84),
    // The sprung leather saddle on its two springs
    full('wd', -0.44, -0.1, 0.15, 0.9, 0.97), sym('c', -0.4, -0.34, 0.06, 0.1, 0.78, 0.9), full('k', -0.36, -0.12, 0.05, 0.7, 0.8),
    // Footboards each side of the engine
    sym('k', -0.08, 0.3, 0.14, 0.32, 0.3, 0.33),
    // The chassis rails back under the bed, the shaft to the differential and the rear axle tube, and the leaf springs
    sym('k', -1.44, 0.0, 0.24, 0.29, 0.5, 0.6), full('k', -0.68, 0.06, 0.03, 0.32, 0.38), full('k', -0.86, -0.64, 0.12, 0.22, 0.44),
    full('k', -0.79, -0.71, 0.36, 0.29, 0.37), sym('k', -1.05, -0.45, 0.29, 0.34, 0.44, 0.5),
    // The exhaust down the right side to a long tubular silencer under the bed
    [['c', 0.42, 0.52, 0.12, 0.16, 0.44, 0.7], ['c', -0.3, 0.44, 0.13, 0.17, 0.4, 0.46], ['c', -0.72, -0.28, 0.13, 0.22, 0.38, 0.48]],
    // The wooden bed: its floor, its slatted sides with black rails and stakes, the headboard and the tailboard
    full('wd', -1.45, -0.5, 0.6, 0.6, 0.66), sym('wd', -1.45, -0.5, 0.56, 0.59, 0.66, 0.95), full('wd', -0.55, -0.5, 0.59, 0.66, 1.0),
    full('wd', -1.45, -1.4, 0.59, 0.66, 0.95), sym('k', -1.46, -0.49, 0.59, 0.6, 0.93, 0.96), sym('k', -1.46, -0.49, 0.59, 0.6, 0.79, 0.81),
    sym('k', -1.02, -0.97, 0.59, 0.605, 0.6, 0.95), sym('k', -1.46, -1.41, 0.59, 0.605, 0.6, 0.96), sym('k', -0.55, -0.5, 0.59, 0.605, 0.6, 1.0),
    full('k', -1.47, -1.42, 0.6, 0.55, 0.6),   // the bed's rear sill
    // The mudguards ahead of and behind the rear wheels, under the bed's edge
    sym('k', -0.43, -0.37, 0.34, 0.56, 0.44, 0.6), sym('k', -1.13, -1.07, 0.34, 0.56, 0.44, 0.6),
    // The plate and the little tail lamp on the tailboard
    full('w', -1.46, -1.45, 0.13, 0.7, 0.8), full('tl', -1.465, -1.45, 0.04, 0.84, 0.9),
    // The rider: shoes on the boards, legs, the work jacket, arms out to the bars, bare hands
    sym('rp', 0.0, 0.24, 0.18, 0.3, 0.33, 0.4), sym('rp', 0.02, 0.16, 0.18, 0.29, 0.4, 1.0), sym('rp', -0.4, 0.14, 0.1, 0.25, 0.92, 1.05),
    full('rp', -0.46, -0.14, 0.18, 0.95, 1.06), full('rj', -0.46, -0.16, 0.2, 1.06, 1.38), sym('rj', -0.34, -0.06, 0.19, 0.27, 1.14, 1.32),
    sym('rj', -0.08, 0.6, 0.23, 0.31, 1.05, 1.15), sym('rs', 0.58, 0.68, 0.28, 0.36, 1.03, 1.1),
    // His face, and the flat cap with its peak
    full('rs', -0.38, -0.14, 0.1, 1.38, 1.6), full('rh', -0.4, -0.14, 0.12, 1.58, 1.68), full('rh', -0.16, -0.06, 0.11, 1.6, 1.63))},
  ix: {bike: {eye: {u: -0.28, z: 1.58}, bar: {u: 0.63, z: 1.07, hw: 0.33}, pivot: 0.8, tank: [-0.04, 0.62, 0.15, 0.82, 1.0], front: {u: 1.15, r: 0.33, w: 0.09},
    fender: [0.86, 1.47, 0.1, 0.7, 0.74], fork: true, knees: {u: 0.14, v: 0.24, z: 1.02}}}
});
