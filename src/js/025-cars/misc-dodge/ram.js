// The Ram's physics are hand-written in CARS (010-core-and-base-cars.js); its outside model, its smooth body and its
// cab are here. The 2007 Ram 3500 Quad Cab dually (the third generation, 2003-09, after its 2006 freshening) with the
// long bed: 6.32 m long, 2.44 wide over the dual rear fenders (2.0 at the cab), 1.97 high to the roof's clearance lamps,
// 4.08 m (160.5 in) between the axles (the physics' 4.10 is kept), LT235/80R17 tires, duals behind. The look: the
// big chrome crosshair grille between tall headlamps with their amber corners, the domed hood standing above the
// fender tops, a chrome bumper with fog lamps over a black air dam, four doors, towing mirrors, five amber clearance
// lamps on the roof, an eight-foot bed between bulging dually fenders, tall tail lamps and a chrome step bumper.
// (drawRamModelRaw in 140 is the old hand-built model; drawModelOf draws this shape list instead.)
CARS.ram.paint = '#9e1b1f';
CARS.ram.dims = {len: 6.32, wid: 2.44, hgt: 1.97};
// The box model: u 0 at mid-wheelbase, the axles 4.10 m apart, the bumper 0.98 m ahead of the front axle and the
// step bumper 1.24 m behind the rear one. Cab 2.0 wide, the dually fenders 2.44; hood 1.36-1.41, belt 1.40, roof 1.95,
// bed rails 1.42; the arches open to 0.95
CARS.ram.shape = (() => {
  const F = 2.05, R = -2.05;
  return {track: 0.885, tw: 0.12, duals: true, axles: [R, F], hub: '#b9b9b4', paint: '#9e1b1f', parts: parts(
    // Underneath: the frame rails, the rear axle with its big diff, the front crossmember
    sym('k', -3.1, 2.7, 0.42, 0.52, 0.5, 0.68), full('k', -2.11, -1.99, 0.62, 0.34, 0.46), full('k', -2.18, -1.92, 0.17, 0.24, 0.5),
    full('k', 1.9, 2.2, 0.42, 0.36, 0.5),
    // The face: the chrome bumper (a middle and two swept corners) with the fog lamps and the front plate, the black air
    // dam under it with its rubber lip; above it the front clip, the big crosshair grille in its chrome surround with a
    // plain badge where the bars cross, the tall headlamps with their amber corners and the side markers
    full('c', 2.86, 3.03, 0.62, 0.5, 0.79), sym('c', 2.8, 2.98, 0.62, 1.0, 0.5, 0.79),
    sym('hl', 3.0, 3.035, 0.66, 0.84, 0.56, 0.66), full('w', 3.03, 3.035, 0.16, 0.55, 0.7),
    full('k', 2.78, 2.97, 0.86, 0.31, 0.5), full('k', 2.8, 2.95, 0.8, 0.28, 0.31),
    nose(2.62, 2.88, 1.0, 0.78, 1.34, 0.5), full('p', 2.62, 2.88, 0.5, 1.34, 1.38),
    full('k', 2.88, 2.9, 0.47, 0.82, 1.32),
    full('c', 2.89, 2.93, 0.5, 1.32, 1.38), full('c', 2.89, 2.93, 0.5, 0.78, 0.83), sym('c', 2.89, 2.93, 0.46, 0.5, 0.83, 1.32),
    full('c', 2.9, 2.925, 0.05, 0.83, 1.32), full('c', 2.9, 2.925, 0.46, 1.04, 1.11), full('c', 2.925, 2.94, 0.07, 1.01, 1.14),
    sym('hl', 2.86, 2.905, 0.52, 0.95, 1.08, 1.32), sym('am', 2.85, 2.9, 0.62, 0.97, 1.0, 1.08), sym('am', 2.6, 2.74, 1.0, 1.005, 1.04, 1.1),
    // The front fenders over open arches (dark wells inside), their tops a step below the domed hood, the cowl
    full('p', 2.55, 2.62, 1.0, 0.5, 1.32), full('p', 2.55, 2.86, 1.0, 0.5, 0.78),
    full('p', 1.42, 2.62, 1.0, 0.95, 1.32), full('p', 1.42, 1.55, 1.0, 0.55, 0.95),
    sym('p', 1.55, 1.65, 0.9, 1.0, 0.75, 0.95), sym('p', 1.65, 1.75, 0.9, 1.0, 0.89, 0.95),
    sym('p', 2.35, 2.45, 0.9, 1.0, 0.89, 0.95), sym('p', 2.45, 2.55, 0.9, 1.0, 0.75, 0.95),
    full('k', 1.57, 2.53, 0.76, 0.45, 0.95),
    full('p', 1.46, 2.62, 0.96, 1.32, 1.36), full('p', 1.46, 2.62, 0.56, 1.36, 1.41), full('k', 1.36, 1.46, 0.92, 1.38, 1.43),
    // The cab to the belt line: four doors (their shut lines), the handles, black tube steps under them, the towing
    // mirrors on their arms
    full('p', -0.55, 1.42, 1.0, 0.55, 1.4),
    sym('ks', 1.392, 1.4, 1.0, 1.004, 0.6, 1.38), sym('ks', 0.416, 0.424, 1.0, 1.004, 0.58, 1.38), sym('ks', -0.424, -0.416, 1.0, 1.004, 0.58, 1.38),
    sym('ks', 0.55, 0.72, 1.0, 1.008, 1.22, 1.27), sym('ks', -0.3, -0.16, 1.0, 1.008, 1.22, 1.27),
    sym('k', -0.45, 1.35, 1.0, 1.15, 0.4, 0.45), sym('k', 0.3, 0.4, 0.95, 1.0, 0.4, 0.56), sym('k', -0.4, -0.3, 0.95, 1.0, 0.4, 0.56),
    sym('k', 1.22, 1.3, 0.93, 1.06, 1.42, 1.48), sym('k', 1.2, 1.32, 1.06, 1.32, 1.46, 1.74),
    // The greenhouse, a little narrower each step up: the raked windshield in four steps with the painted A-pillars
    // following it, the roof with five amber clearance lamps along its front edge, the black B-pillar between the
    // doors' glass, the cab back with its wide rear window and the third brake lamp over it
    full('g', -0.45, 1.4, 0.93, 1.4, 1.53), full('g', -0.45, 1.2, 0.91, 1.53, 1.66), full('g', -0.45, 1.0, 0.88, 1.66, 1.79), full('g', -0.45, 0.8, 0.85, 1.79, 1.91),
    sym('p', 1.34, 1.4, 0.92, 0.935, 1.4, 1.53), sym('p', 1.14, 1.2, 0.9, 0.915, 1.53, 1.66), sym('p', 0.94, 1.0, 0.87, 0.885, 1.66, 1.79), sym('p', 0.74, 0.8, 0.84, 0.855, 1.79, 1.91),
    full('r', -0.55, 0.78, 0.84, 1.91, 1.95),
    full('am', 0.66, 0.72, 0.04, 1.95, 1.97), sym('am', 0.66, 0.72, 0.2, 0.28, 1.95, 1.97), sym('am', 0.62, 0.68, 0.68, 0.76, 1.95, 1.97),
    sym('rk', 0.38, 0.46, 0.925, 0.935, 1.4, 1.53), sym('rk', 0.38, 0.46, 0.905, 0.915, 1.53, 1.66), sym('rk', 0.38, 0.46, 0.875, 0.885, 1.66, 1.79), sym('rk', 0.38, 0.46, 0.845, 0.855, 1.79, 1.91),
    full('p', -0.55, -0.45, 0.93, 1.4, 1.53), full('p', -0.55, -0.45, 0.91, 1.53, 1.66), full('p', -0.55, -0.45, 0.88, 1.66, 1.79), full('p', -0.55, -0.45, 0.85, 1.79, 1.91),
    full('g', -0.556, -0.55, 0.62, 1.47, 1.84), full('tl', -0.562, -0.556, 0.18, 1.86, 1.9),
    // The bed: the gap behind the cab, the floor, the sides round the dually fenders, the front wall and the tailgate
    // with its chrome handle, the big wheel tubs inside
    full('k', -0.62, -0.55, 0.95, 0.6, 1.38),
    full('bf', -3.13, -0.68, 0.92, 0.86, 0.95),
    sym('p', -1.4, -0.62, 0.92, 1.0, 0.6, 1.42), sym('p', -3.19, -2.7, 0.92, 1.0, 0.64, 1.42), sym('p', -2.7, -1.4, 0.92, 1.0, 0.95, 1.42),
    full('p', -0.68, -0.62, 0.92, 0.95, 1.42), full('p', -3.19, -3.13, 0.92, 0.68, 1.4), full('c', -3.196, -3.19, 0.12, 1.28, 1.33),
    sym('k', -2.62, -1.48, 0.5, 0.92, 0.95, 1.16),
    // The dually fenders bulging out to 2.44 m round the rear wheels, an amber marker on the front of each and a red one
    // on the back, the dark wheel wells inside
    sym('p', -2.5, -1.6, 1.0, 1.22, 0.95, 1.14), sym('p', -2.62, -2.5, 1.0, 1.2, 0.82, 1.1), sym('p', -1.6, -1.48, 1.0, 1.2, 0.82, 1.1),
    sym('p', -2.7, -2.62, 1.0, 1.16, 0.64, 1.04), sym('p', -1.48, -1.4, 1.0, 1.16, 0.62, 1.04),
    sym('am', -1.6, -1.5, 1.2, 1.206, 0.95, 1.01), sym('tr', -2.6, -2.5, 1.2, 1.206, 0.95, 1.01),
    full('k', -2.55, -1.55, 0.62, 0.45, 0.95),
    // The tail: tall lamps on the bed's corners with the reversing lamps in them, the chrome step bumper with its pad,
    // the plate in it, and the tailpipe turned out behind the right duals
    sym('tl', -3.215, -3.19, 0.8, 1.0, 0.98, 1.38), sym('w', -3.22, -3.215, 0.84, 0.96, 1.1, 1.18),
    full('c', -3.29, -3.14, 1.0, 0.52, 0.74), full('k', -3.3, -3.16, 0.3, 0.74, 0.755), full('w', -3.296, -3.29, 0.16, 0.55, 0.7),
    [['c', -3.18, -2.85, 0.55, 0.63, 0.4, 0.48]])};
})();
// The card's side view and the old hand-built damage read sideShape: the same boxes
CARS.ram.sideShape = CARS.ram.shape;
// Inside: a dark gray dash with the big box cluster, a four-spoke wheel, the long hood standing up ahead
CARS.ram.ix = {dash: '#3b3e44', trim: '#2a2c30', hoodY: 0.62, wheel: 4, cluster: 'box', upright: true, long: true};
// Its cab: the model's parts with one windshield pane in place of the stepped glass, the roof carried to its header
CARS.ram.cab3d = {parts: CARS.ram.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.45, 1.4, -0.93, 0.93, 1.4, 1.91], ['r', -0.55, 0.85, -0.84, 0.84, 1.91, 1.95]])};
// The "Realistic" body. The lower body is one loft from the tailgate to the grille: a blunt front and tail, the cab 2.0
// wide, the plan widening to 2.44 over the dually fenders (where the side steps back in above them to the bed walls), the
// fender tops a step below the domed hood, the belt at 1.40 and the bed rails at 1.42, the bed open from its front wall
// to the tailgate. The cab's greenhouse stands on it: the raked windshield, a flat roof, the side glass with the black
// B-pillar, the upright back with its wide window. Lamps, grille, seams and markers are patches; bumpers, the air dam,
// the fog lamps, mirrors, clearance lamps, tubes, tubs and the running gear are parts; dually steel wheels.
CARS.ram.smooth = {
  W: 1.22, nose: [2.72, 2.93, 5], tail: [-3.12, -3.2, 7], arch: [[0.56, 0.41], [0.5, 0.45]], bulge: 0.02,
  wv: [[-3.2, 0.82], [-2.78, 0.82], [-2.66, 1], [-1.44, 1], [-1.32, 0.82], [2.93, 0.82]],
  fender: {z: [[-2.7, 0.9], [-2.55, 1.12], [-1.55, 1.12], [-1.4, 0.9], [1.4, 1.2], [1.5, 1.3], [2.9, 1.3]],
    in: [[-2.78, 0], [-2.66, 0.22], [-1.44, 0.22], [-1.32, 0], [1.42, 0], [1.5, 0.035], [2.7, 0.035], [2.8, 0]]},
  zs: [[-3.2, 1.4], [-3.15, 1.42], [-0.62, 1.42], [-0.56, 1.4], [1.4, 1.4], [1.46, 1.37], [2.5, 1.36], [2.8, 1.35], [2.93, 1.33]],
  zb: [[-3.2, 0.68], [-3.1, 0.64], [-0.66, 0.6], [-0.56, 0.55], [1.42, 0.55], [1.55, 0.58], [2.6, 0.6], [2.93, 0.78]],
  cr: [[-0.56, 0], [1.42, 0], [1.5, 0.04], [2.6, 0.035], [2.93, 0.01]],
  rt: [[-3.2, 0.03], [-0.62, 0.03], [-0.55, 0.06], [2.93, 0.06]], rb: 0.05,
  open: [{u: [-3.13, -0.68], floor: 0.95, wall: 0.06}],
  gh: {
    zr: [[-0.55, 1.945], [0.3, 1.95], [0.6, 1.94], [0.76, 1.91], [1.0, 1.73], [1.2, 1.57], [1.4, 1.42], [1.42, 1.405]],
    Wb: [[-0.55, 0.95], [1.3, 0.95], [1.42, 0.93]], Wt: [[-0.55, 0.84], [0.6, 0.845], [1.42, 0.85]], belt: 0.72,
    ws: [0.74, 0.7], side: [1.33, -0.44, 0, 1.4], pillars: [[0.38, 0.46, 'trim']], back: {win: [1.47, 1.84], inset: 0.3}},
  decals: [
    // the face: the grille's chrome surround and dark mesh, the crosshair bars and the plain badge where they cross; the
    // tall headlamps, their amber corners and the side markers on the fenders
    ['nose', -0.5, 0.5, 0.78, 1.38, 'chrome'], ['nose', -0.46, 0.46, 0.83, 1.32, 'trim', {off: 0.005}],
    ['nose', -0.05, 0.05, 0.83, 1.32, 'chrome', {off: 0.008}], ['nose', -0.46, 0.46, 1.04, 1.11, 'chrome', {off: 0.008}],
    ['nose', -0.07, 0.07, 1.01, 1.14, 'chrome', {off: 0.011}],
    ['nose', 0.52, 0.95, 1.08, 1.32, 'lens', {lens: 1}], ['nose', 0.62, 1.0, 1.0, 1.08, 'amber'], ['side', 2.6, 2.74, 1.04, 1.1, 'amber'],
    // the tail: the tall lamps with their reversing lamps, the tailgate's chrome handle and its shut line
    ['tail', 0.8, 1.02, 0.98, 1.38, 'red'], ['tail', 0.84, 0.96, 1.1, 1.18, 'clear', {off: 0.005}],
    ['tail', -0.12, 0.12, 1.28, 1.33, 'chrome'], ['tail', -0.85, 0.85, 0.695, 0.705, 'seam'],
    // the sides: the four doors' shut lines and their handles, the gap between cab and bed, the dually fenders' markers
    ['side', 1.392, 1.4, 0.58, 1.4, 'seam'], ['side', 0.416, 0.424, 0.58, 1.4, 'seam'], ['side', -0.424, -0.416, 0.58, 1.4, 'seam'],
    ['side', 0.55, 0.72, 1.22, 1.27, 'trim', {off: 0.004}], ['side', -0.3, -0.16, 1.22, 1.27, 'trim', {off: 0.004}],
    ['side', -0.62, -0.55, 0.6, 1.41, 'trim'], ['side', -1.6, -1.5, 0.95, 1.01, 'amber'], ['side', -2.6, -2.5, 0.95, 1.01, 'red'],
    // the top: the cowl, the hood's shut lines beside the dome, the cab back's top edge
    ['top', 1.36, 1.46, -0.92, 0.92, 'trim'], ['top', 1.46, 2.62, 0.955, 0.963, 'seam'], ['top', -0.62, -0.55, -0.92, 0.92, 'trim']],
  parts: [
    // front: the chrome bumper, the fog lamps, the air dam and its lip, the plate
    ['round', 2.8, 3.03, -1.0, 1.0, 0.5, 0.79, 'chrome', {rr: 0.04}], ['cyl', 3.0, 3.04, 0.66, 0.84, 0.56, 0.66, 'clear', {axis: 'u'}],
    ['round', 2.78, 2.97, -0.86, 0.86, 0.31, 0.51, 'trim', {rr: 0.03}], ['box', 2.8, 2.95, -0.8, 0.8, 0.28, 0.31, 'trim'],
    ['box', 3.025, 3.035, -0.16, 0.16, 0.55, 0.7, 'plate', {one: true}],
    // the towing mirrors on their arms, the tube steps under the doors
    ['box', 1.22, 1.3, 0.93, 1.06, 1.42, 1.48, 'trim'], ['round', 1.2, 1.32, 1.06, 1.32, 1.46, 1.74, 'trim', {rr: 0.03}],
    ['cyl', -0.45, 1.35, 1.03, 1.13, 0.39, 0.46, 'trim'], ['box', 0.3, 0.4, 0.95, 1.05, 0.42, 0.56, 'trim'], ['box', -0.4, -0.3, 0.95, 1.05, 0.42, 0.56, 'trim'],
    // the roof: five amber clearance lamps, the third brake lamp
    ['box', 0.66, 0.72, -0.04, 0.04, 1.94, 1.97, 'amber', {one: true}], ['box', 0.66, 0.72, 0.2, 0.28, 1.94, 1.97, 'amber'], ['box', 0.62, 0.68, 0.68, 0.76, 1.935, 1.965, 'amber'],
    ['box', -0.565, -0.55, -0.18, 0.18, 1.86, 1.9, 'red', {one: true}],
    // the bed's wheel tubs inside
    ['round', -2.62, -1.48, 0.5, 0.93, 0.9, 1.16, 'trim', {rr: 0.08}],
    // the tail: the chrome step bumper, its pad, the plate and the tailpipe
    ['round', -3.29, -3.14, -1.0, 1.0, 0.52, 0.74, 'chrome', {rr: 0.03}], ['box', -3.3, -3.16, -0.3, 0.3, 0.74, 0.755, 'trim'],
    ['box', -3.297, -3.289, -0.16, 0.16, 0.55, 0.7, 'plate', {one: true}], ['cyl', -3.18, -2.85, 0.55, 0.63, 0.4, 0.48, 'chrome', {one: true}],
    // underneath: the frame rails, the rear axle and its diff, the front crossmember and the spare under the bed
    ['box', -3.1, 2.7, 0.42, 0.52, 0.5, 0.68, 'trim'], ['cyl', -2.11, -1.99, -0.62, 0.62, 0.34, 0.46, 'trim', {axis: 'v'}],
    ['round', -2.18, -1.92, -0.17, 0.17, 0.24, 0.5, 'trim', {rr: 0.07}], ['box', 1.9, 2.2, -0.42, 0.42, 0.36, 0.5, 'trim'],
    ['cyl', -3.08, -2.28, -0.4, 0.4, 0.42, 0.62, 'tire', {axis: 'z', one: true}]],
  wheel: {style: 'truck', hub: '#b9b9b4'}
};
