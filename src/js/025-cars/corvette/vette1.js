// Every generation of Corvette, each in its best-known manual form
// The 1962 Corvette roadster, the last C1 and the last solid-axle car: the 327 V8 (300 hp gross at 5,000 rpm, 488 Nm at
// 3,200) and the Borg-Warner T-10 four-speed. 4.49 m long, 1.85 wide, 2.59 m between the axles, 1.45 m front and 1.50 m
// rear track, 6.70-15 bias-ply tires on steel wheels under full chrome covers. The 1958-62 face (quad headlamps in chrome
// bezels on the fender fronts, the fine black mesh grille between split bumperettes with vertical guards), the side cove
// behind the front wheel (1962: no chrome outline, a ribbed insert), the wraparound windshield, the 1961-62 duck tail
// with its four round tail lamps; the top folded away under its lid behind the seats.
CARS.vette1 = rosterCar('vette1', {
  fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
  short: 'Corvette (C1)', year: 1962, drive: 'rear', mass: 1430, r: 0.33, fd: 3.7, gears: [2.54, 1.89, 1.51, 1.0], rev: 2.61, gate: 'p4',
  hp: 300, hpRpm: 5000, peakTq: 488, tqPeak: 3200, idle: 700, redline: 5600, gaugeMax: 7000, wb: 2.59, front: 0.53, cyl: 8, inertia: 3,
  grip: [0.79, 0.79], eyeH: 1.05, eyeHor: 0.44, paint: '#a51c1c', lowFrac: 0.72, idleTq: 0.35,
  engine: '327 V8: 300 hp at 5,000 rpm, 488 Nm at 3,200 rpm (gross)', note: 'Skinny bias-ply tires and a big V8. Respect it',
  blurb: 'A 1962 Corvette roadster: the last of the solid-axle cars, quad headlamps, chrome bumperettes, the side coves and a 327 V8.',
  dims: {len: 4.49, wid: 1.85, hgt: 1.25},
  // Its real size: 4.49 m long over the bumpers, 1.85 wide, 1.25 m to the top of the windshield frame (1.31 m with the
  // soft top up); front overhang 0.86 m, rear 1.06 m
  shape: {track: 0.74, tw: 0.088, hub: '#c9c9c4', axles: [-1.295, 1.295], parts: parts(
    // The face: split chrome bumperettes wrapping round the corners with vertical guards at their inner ends, the low
    // apron behind them, the wide grille mouth with its chrome surround, black mesh and round parking lamps at its ends,
    // the nose above it with the flags emblem; the fender fronts carry the quad headlamps in their chrome bezels
    sym('c', 2.02, 2.13, 0.34, 0.86, 0.37, 0.47), sym('c', 1.84, 2.02, 0.89, 0.925, 0.37, 0.47), sym('c', 2.1, 2.15, 0.36, 0.42, 0.3, 0.53),
    nose(1.88, 2.04, 0.9, 0.25, 0.47, 0.46),
    full('k', 2.03, 2.06, 0.42, 0.3, 0.53), full('c', 2.05, 2.085, 0.46, 0.53, 0.56), full('c', 2.04, 2.09, 0.46, 0.27, 0.3),
    sym('c', 2.04, 2.08, 0.42, 0.46, 0.27, 0.56), sym('am', 2.06, 2.07, 0.3, 0.4, 0.36, 0.46),
    full('p', 1.9, 2.07, 0.46, 0.53, 0.68), full('c', 2.07, 2.085, 0.06, 0.58, 0.65),
    sym('p', 1.88, 2.05, 0.46, 0.9, 0.47, 0.79), sym('c', 2.05, 2.06, 0.47, 0.88, 0.585, 0.785),
    sym('hl', 2.06, 2.075, 0.49, 0.65, 0.61, 0.765), sym('hl', 2.06, 2.075, 0.71, 0.87, 0.61, 0.765),
    // The hood, low between the fenders and rising to the cowl, the fender crowns standing above it over the open
    // arches, the skins ahead of and behind the arches with rounded corners, the black wheel wells
    full('p', 1.3, 1.9, 0.46, 0.5, 0.72), full('p', 0.68, 1.3, 0.46, 0.5, 0.79), full('p', 0.58, 0.68, 0.46, 0.7, 0.83),
    sym('p', 1.4, 1.88, 0.46, 0.91, 0.7, 0.8), sym('p', 0.58, 1.4, 0.46, 0.925, 0.7, 0.83),
    sym('p', 1.69, 1.88, 0.8, 0.91, 0.25, 0.7), sym('p', 1.62, 1.69, 0.83, 0.91, 0.56, 0.7), sym('p', 0.895, 0.97, 0.83, 0.925, 0.56, 0.7),
    full('k', 0.92, 1.67, 0.64, 0.25, 0.7),
    // The flanks: the body at the cove's depth, the lip under the cove (the sill) and the band over it, the door's back
    // and the cove's rounded end; the cove's ribbed insert, the door handles and shut lines
    full('p', 0.58, 0.895, 0.905, 0.22, 0.7), full('p', -0.9, 0.58, 0.905, 0.22, 0.7),
    sym('p', -0.9, 0.895, 0.905, 0.925, 0.22, 0.34), sym('p', -0.9, 0.58, 0.905, 0.925, 0.72, 0.86), sym('p', -0.9, 0.58, 0.78, 0.905, 0.7, 0.86),
    sym('p', -0.9, -0.36, 0.905, 0.925, 0.34, 0.72), sym('p', -0.36, -0.26, 0.905, 0.925, 0.4, 0.66),
    sym('c', 0.42, 0.86, 0.905, 0.911, 0.46, 0.475), sym('c', 0.42, 0.86, 0.905, 0.911, 0.51, 0.525), sym('c', 0.42, 0.86, 0.905, 0.911, 0.56, 0.575),
    sym('c', -0.66, -0.54, 0.925, 0.932, 0.78, 0.8),
    sym('ks', 0.55, 0.555, 0.905, 0.927, 0.36, 0.855), sym('ks', -0.785, -0.78, 0.905, 0.927, 0.36, 0.855),
    // The open cockpit: the tub, the twin-cowl dash, the bucket seats in red, the console with the shifter and the
    // steering wheel; the cowl and the wipers
    full('i', -0.84, 0.45, 0.78, 0.45, 0.84), sym('k', 0.3, 0.45, 0.2, 0.62, 0.8, 0.89),
    sym('tr', -0.66, -0.24, 0.12, 0.6, 0.45, 0.6), sym('tr', -0.74, -0.64, 0.12, 0.6, 0.45, 0.98),
    full('k', -0.62, 0.3, 0.1, 0.45, 0.62), [['c', -0.06, -0.03, -0.02, 0.02, 0.62, 0.8], ['k', 0.06, 0.1, -0.56, -0.16, 0.78, 0.98]],
    sym('k', 0.6, 0.63, 0.1, 0.44, 0.83, 0.84),
    // The wraparound windshield, raked in steps, in its chrome frame: the base strip, the upright posts and the header
    full('g', 0.48, 0.58, 0.76, 0.86, 0.99), full('g', 0.4, 0.5, 0.75, 0.99, 1.12), full('g', 0.32, 0.42, 0.74, 1.12, 1.23),
    full('c', 0.56, 0.6, 0.78, 0.83, 0.86), sym('c', 0.3, 0.36, 0.76, 0.8, 0.86, 1.23), full('c', 0.28, 0.36, 0.8, 1.23, 1.25),
    [['k', 0.3, 0.33, -0.08, 0.08, 1.16, 1.22]],                                                         // the mirror on the frame
    [['c', 0.4, 0.48, -0.99, -0.92, 0.9, 0.97], ['c', 0.43, 0.45, -0.93, -0.905, 0.86, 0.9]],               // the driver's door mirror
    // The rear fenders over the open arches, the deck between them with the lid over the folded top, the black wells,
    // the rounded arch corners, the quarters behind the arches and the fuel door
    sym('p', -1.9, -0.9, 0.62, 0.925, 0.72, 0.87), full('p', -1.9, -0.84, 0.62, 0.4, 0.86),
    full('k', -0.86, -0.84, 0.62, 0.84, 0.865), full('k', -1.27, -1.26, 0.6, 0.86, 0.864),
    sym('p', -0.97, -0.895, 0.83, 0.925, 0.58, 0.72), sym('p', -1.695, -1.62, 0.83, 0.925, 0.58, 0.72),
    full('k', -1.67, -0.92, 0.64, 0.25, 0.72),
    full('p', -2.3, -1.695, 0.91, 0.27, 0.72), [['c', -1.98, -1.86, -0.917, -0.91, 0.6, 0.68]],
    // The duck tail: the deck falling to a lip that overhangs the tail panel, the four round tail lamps in chrome bezels,
    // the flags emblem, the plate and its lamp between the split bumperettes, the tailpipes under the valance
    full('p', -2.12, -1.9, 0.9, 0.72, 0.85), full('p', -2.3, -2.12, 0.88, 0.72, 0.81), full('p', -2.315, -2.25, 0.86, 0.76, 0.8),
    sym('c', -2.307, -2.3, 0.24, 0.42, 0.56, 0.72), sym('c', -2.307, -2.3, 0.48, 0.66, 0.56, 0.72),
    sym('tl', -2.315, -2.307, 0.26, 0.4, 0.575, 0.705), sym('tl', -2.315, -2.307, 0.5, 0.64, 0.575, 0.705),
    full('c', -2.32, -2.3, 0.05, 0.62, 0.7), full('w', -2.305, -2.3, 0.16, 0.4, 0.54), full('w', -2.306, -2.3, 0.05, 0.545, 0.555),
    sym('c', -2.34, -2.25, 0.26, 0.8, 0.37, 0.47), sym('c', -2.25, -2.02, 0.9, 0.925, 0.37, 0.47),
    sym('c', -2.3, -2.16, 0.4, 0.48, 0.19, 0.25))},
  ix: {dash: '#3a1414', trim: '#5a1c1c', hoodY: 0.63, open: true, long: true, humps: true, wheel: 3, cluster: 'pod'},
  // The smooth body: round-shouldered, the fenders standing above the hood and rounding into the headlamp pods, a low
  // apron under the split bumperettes, the cove's edges and ribs as patches on the flanks, the open tub with its seats,
  // the wraparound windshield in its chrome frame, the deck rising over the rear wheels and falling to the duck tail
  smooth: {
    W: 0.925, nose: [1.78, 2.07, 2.6], tail: [-1.95, -2.31, 2.8], arch: [0.4, 0.31], rt: [[-2.31, 0.08], [-1.0, 0.08], [-0.84, 0.05], [0.45, 0.05], [0.7, 0.08], [2.07, 0.08]],
    rb: 0.05, bulge: 0.03, wv: [[-2.31, 0.96], [-1.95, 0.99], [-1.6, 1], [1.6, 1], [1.9, 0.98], [2.07, 0.97]],
    zs: [[-2.31, 0.78], [-2.2, 0.81], [-2.0, 0.845], [-1.6, 0.87], [-1.2, 0.868], [-0.84, 0.862], [0.45, 0.86], [0.6, 0.84], [1.0, 0.83],
      [1.4, 0.815], [1.8, 0.8], [1.95, 0.785], [2.07, 0.72]],
    cr: [[-2.31, 0], [-2.1, 0.015], [-1.35, 0.015], [-0.9, 0], [0.45, 0], [0.62, -0.02], [1.0, -0.045], [1.7, -0.06], [1.95, -0.1], [2.07, -0.1]],
    zb: [[-2.31, 0.33], [-2.22, 0.27], [-1.9, 0.235], [1.85, 0.235], [2.0, 0.26], [2.07, 0.32]],
    open: [{u: [-0.84, 0.45], floor: 0.45, wall: 0.06, mat: 'cabin'}],
    wsFrame: {u: [0.58, 0.32], z: [0.855, 1.24], w: [0.78, 0.76], bow: 0.18, t: 0.018, mat: 'chrome'},
    decals: [
      ['nose', -0.42, 0.42, 0.29, 0.54, 'trim'], ['nose', -0.46, 0.46, 0.53, 0.56, 'chrome'], ['nose', -0.46, 0.46, 0.27, 0.3, 'chrome'],   // grille mouth and surround
      ['nose', -0.42, 0.42, 0.41, 0.415, 'black', {off: 0.004, fine: 1}], ['nose', -0.04, 0.04, 0.58, 0.65, 'chrome', {off: 0.004}],     // mesh line, flags emblem
      ['side', 0.42, 0.86, 0.46, 0.475, 'chrome'], ['side', 0.42, 0.86, 0.51, 0.525, 'chrome'], ['side', 0.42, 0.86, 0.56, 0.575, 'chrome'],   // the cove's ribs
      ['side', -0.3, 0.9, 0.715, 0.722, 'seam'], ['side', -0.3, 0.9, 0.34, 0.347, 'seam'], ['side', -0.307, -0.3, 0.38, 0.68, 'seam'],    // the cove's edges
      ['side', 0.55, 0.556, 0.36, 0.85, 'seam'], ['side', -0.786, -0.78, 0.36, 0.85, 'seam'], ['side', -0.66, -0.54, 0.78, 0.8, 'chrome', {off: 0.005}],
      ['side', -1.98, -1.86, 0.6, 0.68, 'chrome', {s: -1}],                                               // the fuel door
      ['top', 0.6, 0.63, 0.1, 0.44, 'trim'], ['top', -0.86, -0.84, -0.62, 0.62, 'trim'], ['top', -1.27, -1.26, -0.6, 0.6, 'seam'],     // wipers, the top lid's edges
      ['top', -2.2, -1.3, 0.6, 0.607, 'seam'], ['top', 0.7, 1.95, 0.45, 0.457, 'seam'],                     // trunk and hood shut lines
      ['tail', -0.16, 0.16, 0.4, 0.54, 'plate'], ['tail', -0.05, 0.05, 0.545, 0.555, 'clear'], ['tail', -0.05, 0.05, 0.62, 0.7, 'chrome', {off: 0.005}]],
    parts: [
      ['round', 2.02, 2.13, 0.34, 0.86, 0.37, 0.47, 'chrome', {rr: 0.04}], ['round', 1.84, 2.04, 0.84, 0.925, 0.37, 0.47, 'chrome', {rr: 0.035}],
      ['round', 2.1, 2.15, 0.36, 0.42, 0.3, 0.53, 'chrome', {rr: 0.02}],                                 // the front bumperettes and their guards
      ['cyl', 1.99, 2.045, 0.49, 0.65, 0.61, 0.77, 'chrome', {axis: 'u'}], ['cyl', 2.0, 2.055, 0.505, 0.635, 0.625, 0.755, 'lens', {axis: 'u', lens: 1}],
      ['cyl', 1.93, 1.99, 0.71, 0.87, 0.61, 0.77, 'chrome', {axis: 'u'}], ['cyl', 1.94, 2.0, 0.725, 0.855, 0.625, 0.755, 'lens', {axis: 'u', lens: 1}],
      ['cyl', 2.02, 2.07, 0.3, 0.4, 0.36, 0.46, 'amber', {axis: 'u'}],                                    // the parking lamps in the grille's ends
      ['round', -2.34, -2.25, 0.26, 0.8, 0.37, 0.47, 'chrome', {rr: 0.04}], ['round', -2.27, -2.02, 0.84, 0.925, 0.37, 0.47, 'chrome', {rr: 0.035}],
      ['cyl', -2.32, -2.27, 0.24, 0.42, 0.56, 0.74, 'chrome', {axis: 'u'}], ['cyl', -2.33, -2.28, 0.26, 0.4, 0.58, 0.72, 'red', {axis: 'u'}],
      ['cyl', -2.29, -2.24, 0.48, 0.66, 0.56, 0.74, 'chrome', {axis: 'u'}], ['cyl', -2.3, -2.25, 0.5, 0.64, 0.58, 0.72, 'red', {axis: 'u'}],
      ['cyl', -2.32, -2.14, 0.4, 0.48, 0.19, 0.25, 'chrome', {axis: 'u'}],                                // the tailpipes
      ['round', -0.66, -0.24, 0.12, 0.6, 0.45, 0.6, '#6a1c1c', {rr: 0.04}], ['round', -0.76, -0.64, 0.12, 0.6, 0.45, 0.98, '#6a1c1c', {rr: 0.04}],   // the seats
      ['round', 0.3, 0.45, 0.2, 0.62, 0.78, 0.89, 'trim', {rr: 0.04}], ['box', -0.62, 0.3, -0.1, 0.1, 0.45, 0.62, 'trim', {one: 1}],
      ['cyl', 0.06, 0.1, -0.56, -0.16, 0.78, 0.98, 'trim', {axis: 'u', one: 1}],                         // dash, console, steering wheel
      ['round', 0.4, 0.48, -0.99, -0.92, 0.9, 0.97, 'chrome', {rr: 0.03, one: 1}], ['box', 0.43, 0.45, -0.93, -0.9, 0.86, 0.9, 'chrome', {one: 1}]],   // the door mirror
    wheel: {style: 'cover', hub: '#c9c9c4'}}
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.vette1.cab3d = {parts: CARS.vette1.shape.parts.filter(p => p[0] !== 'g').concat([['g', 0.32, 0.58, -0.76, 0.76, 0.86, 1.23]])};
