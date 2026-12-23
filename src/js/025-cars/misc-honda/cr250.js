// A two-wheeler: the 2002 Honda CR250R motocross bike, a 249cc two-stroke. It shares the three-wheelers' handling and
// handlebar view, but shape.bike gives it one wheel per axle and it leans into a turn (see trikeStep). It has a real clutch.
CARS.cr250 = rosterCar('cr250', {tank: 8,
  fuel: 'carb',   // a carbureted two-stroke
  short: 'CR250R', year: 2002, drive: 'rear', mass: 172, r: 0.33, fd: 9.7, gears: [1.93, 1.56, 1.29, 1.09, 0.92], rev: 3, gate: 'seq5',
  hp: 46, hpRpm: 8000, peakTq: 41, tqPeak: 7000, idle: 1500, redline: 9000, gaugeMax: 11000, wb: 1.46, front: 0.42, cyl: 1, inertia: 8,
  grip: [0.6, 0.95], balance: 0.72, eyeH: 1.6, eyeHor: 0.42, paint: '#d3121a', lowFrac: 0.35, cgH: 0.55, dragMul: 3, idleTq: 0,
  sequential: true, noReverse: true, offGrip: 0.98, offDrag: 0.25, trikeTips: true, tipAccel: 28, wheelieA: 5.5, whTrim: 0.62, whSave: 0.5, dirtBike: true, noLights: true,
  engine: '249cc two-stroke single, liquid-cooled: 46 hp at 8,000 rpm, 41 Nm at 7,000 rpm', note: 'Nothing, nothing, then all of it at once. A real clutch and a foot shifter, one click at a time. Leans into turns; ask too much of the tires and you are on the ground',
  blurb: 'A 2002 Honda CR250R: an aluminum-framed motocross bike with a ring-ding two-stroke, no lights and no manners.',
  rider: {hat: '#f0efe8', top: '#d3121a', legs: '#23262c', hands: '#161616'},
  // 2002 figures: 2,190 mm long, 823 mm over the bars, 1,269 mm tall to the bars, a 1,483 mm wheelbase, a 942 mm seat,
  // 345 mm of ground clearance, 96.6 kg dry; an 80/100-21 front and a 110/90-19 rear. dims leaves the height out
  // (the boxes carry the rider).
  dims: {len: 2.19, wid: 0.823},
  shape: {trike: true, bike: true, track: 0, tw: 0.05, hub: '#c9c9c4', axles: [-0.72, 0.74], parts: parts(
    // The high front fender off the lower clamp, its tip dipping, and the white front number plate
    full('p', 0.44, 0.92, 0.075, 0.86, 0.9), full('p', 0.88, 1.0, 0.07, 0.77, 0.86), full('p', 0.98, 1.1, 0.065, 0.66, 0.78), full('w', 0.5, 0.54, 0.13, 0.9, 1.12),
    // The inverted fork, raked in three steps (black outer tubes up top, chrome sliders, black guards), and its clamps
    sym('k', 0.43, 0.51, 0.06, 0.095, 0.82, 1.04), sym('c', 0.54, 0.62, 0.06, 0.09, 0.56, 0.82), sym('k', 0.64, 0.74, 0.06, 0.095, 0.27, 0.58),
    full('c', 0.42, 0.53, 0.11, 0.86, 0.9), full('c', 0.38, 0.5, 0.11, 1.04, 1.08), [['c', 0.63, 0.85, -0.065, -0.055, 0.22, 0.44]],
    // Tapered aluminum bars with a crossbar pad, black grips, levers
    full('c', 0.39, 0.45, 0.06, 1.08, 1.15), full('c', 0.36, 0.4, 0.33, 1.15, 1.18), full('k', 0.37, 0.43, 0.12, 1.18, 1.23),
    sym('k', 0.35, 0.405, 0.33, 0.415, 1.14, 1.19), sym('c', 0.41, 0.44, 0.18, 0.32, 1.15, 1.165),
    // The red radiator shrouds flaring out beside the tank, the radiators behind them, and the tank between
    sym('p', 0.08, 0.44, 0.1, 0.2, 0.74, 0.98), sym('k', 0.14, 0.38, 0.07, 0.16, 0.56, 0.86), full('p', -0.12, 0.34, 0.1, 0.86, 1.0),
    // The long flat seat running up onto the tank, the white side number plates, and the red rear fender's sweep up
    full('k', -0.74, 0.14, 0.12, 0.9, 0.95), full('k', 0.12, 0.26, 0.105, 0.93, 1.015), sym('w', -0.76, -0.3, 0.11, 0.15, 0.66, 0.88),
    full('p', -0.92, -0.6, 0.12, 0.86, 0.91), full('p', -1.09, -0.9, 0.1, 0.9, 0.95),
    // The aluminum twin-spar frame, down past the swingarm pivot, and the subframe under the seat
    sym('c', -0.1, 0.42, 0.08, 0.11, 0.66, 0.88), sym('c', -0.22, -0.06, 0.08, 0.11, 0.38, 0.7), sym('c', -0.76, -0.2, 0.08, 0.1, 0.76, 0.84),
    // The 249cc two-stroke: magnesium cases, the black finned cylinder, the kick start (right), the skid plate under it
    full('c', -0.16, 0.24, 0.1, 0.32, 0.56), full('k', 0.04, 0.28, 0.08, 0.56, 0.8), full('k', -0.16, 0.26, 0.09, 0.3, 0.32),
    [['c', -0.08, 0.0, 0.11, 0.14, 0.42, 0.66]],
    // The aluminum swingarm in two steps to the rear axle, the shock and its spring, the chain on the left, the rear disc on the right
    sym('c', -0.78, -0.42, 0.06, 0.09, 0.29, 0.38), sym('c', -0.44, -0.12, 0.06, 0.09, 0.34, 0.46), full('k', -0.26, -0.16, 0.035, 0.46, 0.84),
    [['k', -0.72, -0.06, -0.1, -0.085, 0.3, 0.42], ['c', -0.82, -0.62, 0.055, 0.065, 0.24, 0.42]],
    // Foot pegs and the boots on them
    sym('c', -0.1, 0.0, 0.12, 0.22, 0.38, 0.41),
    // The expansion chamber: out of the cylinder's front, down and back under the frame on the right, then the silencer
    [['k', 0.24, 0.42, 0.0, 0.11, 0.42, 0.64], ['k', -0.12, 0.26, 0.07, 0.16, 0.4, 0.56], ['k', -0.38, -0.1, 0.1, 0.16, 0.54, 0.7],
      ['c', -0.96, -0.36, 0.11, 0.2, 0.7, 0.83], ['k', -1.0, -0.96, 0.13, 0.18, 0.73, 0.8]],
    // The rider: tall boots, legs, the jersey leaning to the bars, elbows up, gloves on the grips
    sym('rs', -0.12, 0.1, 0.13, 0.24, 0.38, 0.66), sym('rp', -0.06, 0.12, 0.13, 0.24, 0.66, 1.04), sym('rp', -0.32, 0.12, 0.1, 0.22, 0.94, 1.08),
    full('rp', -0.42, -0.12, 0.17, 0.95, 1.06), full('rj', -0.4, -0.12, 0.19, 1.06, 1.3), full('rj', -0.32, -0.04, 0.2, 1.3, 1.5),
    sym('rj', -0.16, 0.1, 0.19, 0.28, 1.3, 1.44), sym('rj', 0.08, 0.36, 0.26, 0.34, 1.16, 1.3), sym('rs', 0.33, 0.41, 0.3, 0.38, 1.13, 1.21),
    // The motocross helmet with its peak and chin bar, and the goggles
    full('rh', -0.32, -0.06, 0.14, 1.5, 1.8), full('rh', -0.1, 0.06, 0.12, 1.74, 1.78), full('rh', -0.08, 0.01, 0.08, 1.5, 1.58),
    full('g', -0.065, -0.04, 0.12, 1.59, 1.68))},
  ix: {bike: {eye: {u: -0.2, z: 1.62}, bar: {u: 0.38, z: 1.17, hw: 0.38}, pivot: 0.47, tank: [-0.12, 0.34, 0.1, 0.86, 1.0], front: {u: 0.74, r: 0.33, w: 0.045},
    fender: [0.44, 1.1, 0.075, 0.84, 0.9], nacelle: false, knees: {u: 0.12, v: 0.2, z: 1.06}}}
});
