// The 2001 VW Cabrio (Typ 1E, the Karmann-built Mk3 Golf convertible after its 1999.5 facelift, US market): the Mk3 body
// with a Mk4-style face (clear-lens headlamps with twin round reflectors, a slatted grille with a big badge, a rounder
// bumper with a wide lower intake and fog lamps), Mk4 mirrors in body color, the thick built-in roll bar behind the doors
// and the power top folded under its boot. The 2.0 eight valve (115 hp, 165 Nm) and the 020 five-speed. Its real size:
// 4.08 m long, 1.695 wide, 1.42 high with the top up (1.37 over the roll bar with it down, as modeled), 2.47 m between
// the axles, 1.47 m track, 195/60R14 tires (205/55R15 on the GLX's alloys)
CARS.cabrio01 = rosterCar('cabrio01', {
  short: 'Cabrio', year: 2001, drive: 'front', mass: 1265, r: 0.3, fd: 3.67, gears: [3.78, 2.12, 1.36, 1.03, 0.84], rev: 3.6,
  hp: 115, hpRpm: 5200, peakTq: 165, tqPeak: 2600, idle: 800, redline: 6300, gaugeMax: 7000, wb: 2.47, front: 0.61, cyl: 4, inertia: 3.5,
  grip: [0.945, 0.945], eyeH: 1.1, eyeHor: 0.45, paint: '#2f5d3a', gate: 'l5', frontDriveShare: 0.5, idleTq: 0.25,
  engine: '2.0 eight valve: 115 hp at 5,200 rpm, 165 Nm at 2,600 rpm', note: 'Heavy for a Golf, but torquey and easy to drive. Roof down, always',
  blurb: 'A 2001 VW Cabrio: the Mk3 convertible with the Mk4-style nose, a built-in roll bar and the lazy 2.0 eight-valve.',
  dims: {len: 4.08, wid: 1.695, hgt: 1.37},
  shape: {track: 0.735, tw: 0.1, hub: '#c4c6c3', axles: [-1.235, 1.235], parts: parts(
    // The rounded body-colored bumper wrapping back to the arches: a thin black strip, the wide black lower intake, round
    // fog lamps in its corners, amber side markers, the black lip under it
    [['p', 1.98, 2.095, -0.5, 0.5, 0.26, 0.535]], sym('p', 1.96, 2.075, 0.5, 0.76, 0.26, 0.535), sym('p', 1.6, 2.0, 0.76, 0.848, 0.26, 0.535),
    full('k', 2.095, 2.101, 0.5, 0.44, 0.47), full('k', 2.095, 2.101, 0.42, 0.29, 0.4),
    sym('k', 2.075, 2.081, 0.53, 0.7, 0.29, 0.39), sym('w', 2.081, 2.085, 0.55, 0.68, 0.305, 0.375),
    sym('am', 1.8, 1.9, 0.848, 0.852, 0.44, 0.48), full('k', 1.96, 2.07, 0.78, 0.22, 0.27),
    // The face: the Mk4-style clear headlamps (a big low beam outboard, a small high beam inboard, the turn signal
    // tucked under, the glass wrapping onto the fender), the slatted black grille and the badge
    nose(1.7, 2.04, 0.845, 0.535, 0.665, 0.36), full('p', 1.7, 2.0, 0.845, 0.665, 0.74),
    sym('c', 2.035, 2.042, 0.36, 0.78, 0.55, 0.71), sym('c', 1.93, 2.035, 0.78, 0.835, 0.565, 0.7),
    sym('hl', 2.042, 2.048, 0.56, 0.75, 0.565, 0.695), sym('hl', 2.042, 2.048, 0.4, 0.53, 0.585, 0.68), sym('am', 2.042, 2.046, 0.66, 0.77, 0.553, 0.565),
    full('k', 2.04, 2.047, 0.36, 0.565, 0.69), full('k', 2.047, 2.05, 0.36, 0.64, 0.648), full('k', 2.047, 2.05, 0.36, 0.6, 0.608),
    full('c', 2.05, 2.056, 0.055, 0.58, 0.68),
    // The hood falling to the nose in steps, the black cowl; the front fenders over the open arches with their lips
    full('p', 1.3, 1.7, 0.845, 0.66, 0.8), full('p', 0.92, 1.3, 0.845, 0.66, 0.848), full('k', 0.84, 0.92, 0.78, 0.848, 0.895),
    sym('p', 1.595, 1.7, 0.76, 0.845, 0.535, 0.66),
    sym('p', 0.875, 1.595, 0.835, 0.851, 0.63, 0.67), sym('p', 1.555, 1.6, 0.835, 0.851, 0.26, 0.63), sym('p', 0.875, 0.915, 0.835, 0.851, 0.25, 0.63),
    full('k', 0.89, 1.58, 0.62, 0.24, 0.66),                                                              // the wheel wells
    // The long doors, the sill extensions, the body molding, the shut lines and the pull handles
    full('p', -0.875, 0.875, 0.8475, 0.27, 0.92), sym('p', -0.875, 0.875, 0.8475, 0.853, 0.25, 0.35),
    sym('ks', -0.875, 0.875, 0.8475, 0.852, 0.5, 0.535),
    sym('ks', 0.835, 0.841, 0.8475, 0.851, 0.35, 0.91), sym('ks', -0.336, -0.33, 0.8475, 0.851, 0.35, 0.915),
    sym('ks', -0.3, -0.18, 0.8475, 0.855, 0.82, 0.85),
    // The Mk4 door mirrors in body color on black bases
    sym('p', 0.62, 0.76, 0.855, 0.99, 0.94, 1.05), sym('k', 0.66, 0.78, 0.78, 0.855, 0.91, 0.97),
    // The rear quarters over their arches, the rounded tail corners and the trunk lid
    full('p', -1.595, -0.875, 0.835, 0.66, 0.945),
    sym('p', -1.595, -0.875, 0.835, 0.851, 0.63, 0.67), sym('p', -0.915, -0.875, 0.835, 0.851, 0.25, 0.63), sym('p', -1.6, -1.555, 0.835, 0.851, 0.28, 0.63),
    full('k', -1.58, -0.89, 0.62, 0.24, 0.66),
    full('p', -1.935, -1.595, 0.78, 0.3, 0.95), sym('p', -1.9, -1.595, 0.78, 0.84, 0.3, 0.948), full('p', -1.93, -1.56, 0.74, 0.95, 0.965),
    // The tail: lamps wrapping round the corners with the reversing lamps inboard, the dark red band across the trunk
    // lid between them with the badge; the bumper with the plate in its recess, red side markers, the black valance and
    // the tailpipe on the right
    sym('tl', -1.943, -1.935, 0.42, 0.78, 0.66, 0.8), sym('tl', -1.9, -1.8, 0.84, 0.846, 0.665, 0.79), sym('w', -1.947, -1.943, 0.43, 0.52, 0.67, 0.73),
    full('tr', -1.94, -1.935, 0.42, 0.68, 0.78), full('c', -1.945, -1.94, 0.05, 0.69, 0.77),
    [['p', -1.985, -1.88, -0.55, 0.55, 0.28, 0.6]], sym('p', -1.975, -1.88, 0.55, 0.78, 0.28, 0.6), sym('p', -1.9, -1.6, 0.76, 0.848, 0.28, 0.6),
    full('k', -1.99, -1.985, 0.19, 0.38, 0.565), full('w', -1.994, -1.99, 0.153, 0.395, 0.548),
    sym('k', -1.99, -1.984, 0.2, 0.55, 0.44, 0.47), sym('tr', -1.84, -1.74, 0.848, 0.852, 0.44, 0.48),
    full('k', -1.96, -1.86, 0.76, 0.22, 0.28), [['c', -2.01, -1.9, 0.4, 0.48, 0.22, 0.29]],
    // The windshield in its body-colored frame, raked in steps, and the header rail
    full('g', 0.71, 0.88, 0.73, 0.92, 1.065), full('g', 0.54, 0.71, 0.73, 1.065, 1.205), full('g', 0.37, 0.54, 0.73, 1.205, 1.335),
    sym('r', 0.71, 0.88, 0.73, 0.79, 0.92, 1.065), sym('r', 0.54, 0.71, 0.73, 0.78, 1.065, 1.205), sym('r', 0.37, 0.54, 0.73, 0.77, 1.205, 1.335),
    full('r', 0.35, 0.48, 0.77, 1.335, 1.365),
    // The thick built-in roll bar: broad posts rising out of the body behind the doors, the bar across, padded inside
    sym('r', -0.6, -0.32, 0.66, 0.845, 0.92, 1.05), sym('r', -0.55, -0.35, 0.65, 0.8, 1.05, 1.3), full('r', -0.54, -0.37, 0.8, 1.3, 1.37),
    sym('rk', -0.54, -0.37, 0.64, 0.65, 1.05, 1.29), full('rk', -0.53, -0.38, 0.64, 1.29, 1.3),
    // The cockpit: the dash, the wheel on the left, the front seats with their headrests, the rear seat's back
    full('i', -1.0, 0.84, 0.74, 0.915, 0.928), full('i', 0.5, 0.74, 0.74, 0.928, 1.01), [['k', 0.26, 0.3, -0.52, -0.16, 0.94, 1.13]],
    sym('i', -0.36, -0.22, 0.12, 0.62, 0.928, 1.16), sym('i', -0.35, -0.26, 0.25, 0.49, 1.16, 1.27), full('i', -1.0, -0.9, 0.64, 0.928, 1.04),
    // The top folded under its black boot on the rear deck, lower than the Mk1's stack
    full('k', -1.56, -1.0, 0.74, 0.945, 1.065), full('k', -1.5, -1.06, 0.7, 1.065, 1.105))},
  ix: {dash: '#1c1c1e', trim: '#2a2a2c', hoodY: 0.655, open: true, wheel: 4, cluster: 'pod', style: 'vw'},
  // The smooth body: the Mk3's softer, rounder panels and fuller sides, the hood falling to a rounded nose, the tall
  // tail; the open cockpit with the windshield in its painted frame, the roll bar and the folded top as parts
  smooth: {
    W: 0.8475, nose: [1.72, 2.045, 2.6], tail: [-1.72, -1.935, 3.0], arch: [0.36, 0.3], bulge: 0.035,
    zs: [[-1.935, 0.88], [-1.91, 0.935], [-1.82, 0.958], [-1.56, 0.962], [-1.0, 0.945], [-0.4, 0.928], [0.8, 0.92], [0.88, 0.89],
      [1.0, 0.868], [1.3, 0.846], [1.7, 0.8], [1.95, 0.755], [2.02, 0.725], [2.045, 0.69]],
    cr: [[-1.935, 0], [-1.85, 0.012], [-1.6, 0.012], [-1.5, 0], [0.88, 0], [1.0, 0.018], [1.9, 0.012], [2.045, 0]],
    zb: [[-1.935, 0.33], [-1.8, 0.28], [-1.6, 0.26], [1.6, 0.255], [1.9, 0.28], [2.045, 0.33]],
    rt: [[-1.935, 0.06], [-1.5, 0.065], [0.88, 0.06], [2.045, 0.06]], rb: 0.05,
    open: [{u: [-1.0, 0.84], floor: 0.42, wall: 0.06, mat: 'cabin'}],
    wsFrame: {u: [0.88, 0.37], z: [0.91, 1.345], w: [0.77, 0.72], bow: 0.07, t: 0.035, mat: 'paint'},
    decals: [
      ['nose', -0.36, 0.36, 0.565, 0.69, 'trim'], ['nose', -0.36, 0.36, 0.64, 0.648, 'under', {off: 0.004}], ['nose', -0.36, 0.36, 0.6, 0.608, 'under', {off: 0.004}],
      ['nose', -0.05, 0.05, 0.58, 0.68, 'chrome', {off: 0.006}],                                                 // grille and badge
      ['nose', 0.36, 0.86, 0.55, 0.71, 'chrome'], ['nose', 0.4, 0.53, 0.585, 0.68, 'lens', {lens: 1, off: 0.005}],
      ['nose', 0.56, 0.76, 0.565, 0.695, 'lens', {lens: 1, off: 0.005}], ['nose', 0.66, 0.84, 0.553, 0.565, 'amber', {off: 0.005}],   // headlamps
      ['top', 0.92, 2.0, 0.78, 0.786, 'seam'], ['top', 0.84, 0.92, -0.78, 0.78, 'trim'],                           // hood shut lines, cowl
      ['side', 0.835, 0.841, 0.35, 0.91, 'seam'], ['side', -0.336, -0.33, 0.35, 0.915, 'seam'],
      ['side', -0.3, -0.18, 0.82, 0.85, 'trim', {off: 0.004}], ['side', -0.875, 0.875, 0.5, 0.535, 'trim', {off: 0.004}],
      ['top', -1.93, -1.56, 0.74, 0.746, 'seam'], ['top', -1.566, -1.56, -0.74, 0.74, 'seam'],                    // the trunk lid
      ['tail', 0.42, 0.88, 0.66, 0.8, 'red'], ['tail', 0.43, 0.52, 0.67, 0.73, 'clear', {off: 0.005}],
      ['tail', -0.42, 0.42, 0.68, 0.78, 'dred'], ['tail', -0.05, 0.05, 0.69, 0.77, 'chrome', {off: 0.005}]],
    parts: [
      ['round', 1.96, 2.095, -0.84, 0.84, 0.26, 0.535, 'paint', {rr: 0.07}], ['round', 1.6, 2.0, 0.74, 0.852, 0.26, 0.535, 'paint', {rr: 0.05}],
      ['round', 2.082, 2.102, -0.5, 0.5, 0.44, 0.47, 'trim', {rr: 0.008}], ['box', 2.085, 2.097, -0.42, 0.42, 0.29, 0.4, 'trim'],
      ['box', 2.07, 2.088, 0.53, 0.7, 0.29, 0.39, 'trim', {front: 'clear'}], ['box', 1.8, 1.9, 0.85, 0.856, 0.44, 0.48, 'amber'],
      ['round', 1.96, 2.07, -0.78, 0.78, 0.22, 0.27, 'trim', {rr: 0.02}],                                       // the front bumper
      ['round', -1.985, -1.86, -0.84, 0.84, 0.28, 0.6, 'paint', {rr: 0.06}], ['round', -1.92, -1.6, 0.74, 0.852, 0.28, 0.6, 'paint', {rr: 0.05}],
      ['box', -1.99, -1.98, -0.19, 0.19, 0.38, 0.565, 'trim'], ['box', -1.994, -1.99, -0.153, 0.153, 0.395, 0.548, 'plate'],
      ['box', -1.99, -1.982, 0.2, 0.55, 0.44, 0.47, 'trim'], ['box', -1.84, -1.74, 0.85, 0.856, 0.44, 0.48, 'dred'],
      ['round', -1.96, -1.86, -0.76, 0.76, 0.22, 0.29, 'trim', {rr: 0.02}],                                     // the rear bumper
      ['cyl', -2.01, -1.88, 0.4, 0.48, 0.22, 0.29, 'chrome', {axis: 'u', one: 1}],                               // the tailpipe
      ['round', 0.62, 0.76, 0.84, 0.99, 0.94, 1.05, 'paint', {rr: 0.035}], ['box', 0.66, 0.78, 0.78, 0.85, 0.91, 0.97, 'trim'],   // mirrors
      ['round', -0.6, -0.33, 0.65, 0.845, 0.84, 1.32, 'paint', {rr: 0.05}], ['round', -0.54, -0.37, -0.8, 0.8, 1.27, 1.37, 'paint', {rr: 0.045}],   // roll bar
      ['round', -1.56, -0.99, -0.74, 0.74, 0.9, 1.075, 'cloth', {rr: 0.06}], ['round', -1.5, -1.06, -0.69, 0.69, 1.0, 1.105, 'cloth', {rr: 0.04}],   // the top
      ['round', 0.5, 0.84, -0.74, 0.74, 0.66, 1.01, 'cabin', {rr: 0.05}], ['cyl', 0.26, 0.29, -0.52, -0.16, 0.94, 1.15, 'black', {axis: 'u', one: 1}],
      ['round', -0.38, -0.22, 0.12, 0.62, 0.45, 1.16, 'cabin', {rr: 0.05}], ['round', -0.35, -0.26, 0.25, 0.49, 1.14, 1.27, 'cabin', {rr: 0.035}],
      ['round', -1.02, -0.9, -0.66, 0.66, 0.45, 1.04, 'cabin', {rr: 0.04}]],                                   // dash, wheel, seats
    wheel: {style: 'alloy', spokes: 6, hub: '#c4c6c3'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.cabrio01.cab3d = {parts: CARS.cabrio01.shape.parts.filter(p => p[0] !== 'g').concat([['g', 0.37, 0.88, -0.73, 0.73, 0.92, 1.335]])};
