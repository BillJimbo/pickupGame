// The pickup's physics are hand-written in CARS (010-core-and-base-cars.js); its outside model is here.
// The 1990 Toyota Pickup from outside (the N80, the fourth-generation Hilux), a two-wheel-drive regular cab long bed:
// 4.91 m long, 1.69 wide, 1.56 high, 2.85 m between the axles on the real truck (2.8 here, the physics' wheelbase, so
// the bed's overhang runs 5 cm long), about 1.42 m track, 195/75R14 tires on silver steel wheels. The square nose:
// a black grille with chrome bars between single rectangular sealed-beam headlamps in chrome bezels, amber corner lamps
// wrapping round the fenders, a chrome bumper with the turn lamps in it over a black air dam. A long flat hood, the
// upright cab with its raked windshield, thin body-color pillars, a flat roof with drip rails and a small back window;
// the bed with stake pockets in its rails, wheel tubs inside, tall tail lamps on its rear corners, the tailgate, and the
// chrome step bumper with the plate in it. Built like the roster cars (drawShapeModelRaw, and sideSvg for its garage card).
CARS.pickup.paint = '#e8e4da';
CARS.pickup.dims = {len: 4.905, wid: 1.69, hgt: 1.56};
CARS.pickup.shape = {track: 0.705, tw: 0.1, hub: '#a9aaa4', axles: [-1.4, 1.4], parts: parts(
  // The chrome bumper, a middle and two corners wrapping back, the amber turn lamps in it, and the black air dam
  full('c', 2.1, 2.24, 0.62, 0.38, 0.55), sym('c', 2.04, 2.2, 0.62, 0.84, 0.39, 0.55), sym('am', 2.236, 2.244, 0.4, 0.58, 0.43, 0.5),
  full('k', 2.0, 2.12, 0.72, 0.31, 0.39), full('k', 2.05, 2.16, 0.72, 0.27, 0.31),
  // The nose: the front of the fenders and the grille panel (a middle and two corners, so each lamp only has its own
  // corner behind it in the depth sort), the fender tops over the arches, the hood stepping up to the black cowl
  nose(1.82, 2.09, 0.845, 0.55, 0.93), full('p', 1.02, 1.82, 0.845, 0.77, 0.955),
  full('p', 1.55, 2.1, 0.8, 0.93, 0.958), full('p', 1.04, 1.55, 0.8, 0.955, 0.985), full('k', 0.94, 1.05, 0.8, 0.975, 0.995),
  // The grille: black, a chrome surround and three chrome bars, a plain badge in the middle
  full('k', 2.09, 2.102, 0.41, 0.6, 0.86), full('c', 2.09, 2.108, 0.42, 0.86, 0.875), full('c', 2.09, 2.108, 0.42, 0.585, 0.6),
  full('c', 2.102, 2.106, 0.4, 0.66, 0.672), full('c', 2.102, 2.106, 0.4, 0.725, 0.737), full('c', 2.102, 2.106, 0.4, 0.79, 0.802),
  full('c', 2.106, 2.112, 0.08, 0.705, 0.755),
  // Single rectangular headlamps in chrome bezels, the amber corner lamps wrapping round onto the fenders
  sym('c', 2.09, 2.104, 0.415, 0.66, 0.64, 0.825), sym('hl', 2.09, 2.11, 0.43, 0.645, 0.655, 0.81), sym('am', 2.05, 2.1, 0.66, 0.85, 0.655, 0.81),
  // The front wheel arches: a lip round each opening, the black wheel well behind
  sym('p', 0.98, 1.84, 0.845, 0.857, 0.77, 0.8), sym('p', 1.8, 1.84, 0.845, 0.857, 0.55, 0.77), sym('p', 0.98, 1.02, 0.845, 0.857, 0.44, 0.77),
  full('k', 1.02, 1.8, 0.58, 0.42, 0.77),
  // The cab up to the window line, the fender's back edge under the cowl, the rocker lip with the floor pan's seam
  // under it, the doors' shut lines and their black lift-up handles
  full('p', -0.24, 0.94, 0.845, 0.44, 1.06), full('p', 0.94, 1.02, 0.845, 0.44, 0.975),
  sym('p', -0.24, 0.98, 0.845, 0.853, 0.42, 0.48), sym('k', -0.24, 0.94, 0.79, 0.82, 0.34, 0.42), sym('ks', -0.105, -0.097, 0.845, 0.849, 0.48, 1.06), sym('ks', 0.935, 0.943, 0.845, 0.849, 0.48, 1.0),
  sym('ks', -0.07, 0.08, 0.845, 0.853, 0.95, 0.985),
  // The glasshouse, a little narrower than the body: the windshield raked back in four steps over the door glass, the
  // body-color A-pillars following them, the flat roof with its drip rails, the B-pillar at the back of the cab
  full('g', -0.2, 0.93, 0.8, 1.06, 1.18), full('g', -0.2, 0.79, 0.79, 1.18, 1.3), full('g', -0.2, 0.65, 0.78, 1.3, 1.41), full('g', -0.2, 0.51, 0.77, 1.41, 1.51),
  sym('r', 0.86, 0.93, 0.77, 0.802, 1.06, 1.18), sym('r', 0.72, 0.79, 0.76, 0.792, 1.18, 1.3), sym('r', 0.58, 0.65, 0.75, 0.782, 1.3, 1.41), sym('r', 0.44, 0.51, 0.74, 0.772, 1.41, 1.51),
  full('r', -0.24, 0.48, 0.77, 1.51, 1.56), sym('r', -0.24, 0.48, 0.77, 0.79, 1.5, 1.535),
  sym('r', -0.24, -0.1, 0.76, 0.805, 1.06, 1.51), full('r', -0.24, -0.2, 0.76, 1.06, 1.51), full('g', -0.248, -0.24, 0.55, 1.15, 1.43),
  // Mirrors on the doors' front corners
  sym('k', 0.78, 0.9, 0.86, 0.99, 1.1, 1.23), sym('k', 0.82, 0.88, 0.8, 0.86, 1.1, 1.14),
  // The bed: the floor (dark on top), the sides, wider at the rear corners, the front wall and the tailgate with its
  // pressed panel and handle; the wheel tubs inside, the arches with their lips and black wells, stake pockets
  full('bf', -2.5, -0.3, 0.765, 0.6, 0.68),
  sym('p', -2.56, -0.3, 0.765, 0.845, 0.78, 1.04), sym('p', -1.0, -0.3, 0.765, 0.845, 0.46, 0.78), sym('p', -2.56, -1.8, 0.765, 0.845, 0.46, 0.78),
  sym('p', -2.56, -2.47, 0.7, 0.845, 0.46, 1.04), full('p', -0.38, -0.3, 0.765, 0.68, 1.04),
  full('p', -2.56, -2.5, 0.7, 0.62, 1.025), full('p', -2.565, -2.56, 0.6, 0.7, 0.98), full('k', -2.569, -2.565, 0.1, 0.94, 0.975),
  sym('bf', -1.82, -0.98, 0.5, 0.765, 0.68, 0.84),
  sym('p', -1.84, -0.96, 0.845, 0.857, 0.78, 0.81), sym('p', -1.84, -1.8, 0.845, 0.857, 0.48, 0.78), sym('p', -1.0, -0.96, 0.845, 0.857, 0.48, 0.78),
  full('k', -1.8, -1.0, 0.58, 0.44, 0.68),
  sym('k', -0.5, -0.44, 0.785, 0.825, 1.04, 1.043), sym('k', -1.43, -1.37, 0.785, 0.825, 1.04, 1.043), sym('k', -2.4, -2.34, 0.785, 0.825, 1.04, 1.043),
  // Tall tail lamps on the bed's rear corners, red over the white reversing lamp
  sym('tl', -2.575, -2.56, 0.715, 0.835, 0.72, 0.98), sym('w', -2.575, -2.56, 0.715, 0.835, 0.64, 0.72),
  // The chrome step bumper, its ends wrapping round, a black step pad and the plate in the middle
  full('c', -2.665, -2.57, 0.8, 0.39, 0.56), sym('c', -2.64, -2.52, 0.8, 0.84, 0.4, 0.56), full('k', -2.66, -2.585, 0.3, 0.56, 0.565),
  full('w', -2.671, -2.665, 0.152, 0.41, 0.545),
  // Underneath: the frame rails, leaf springs, the rear axle and its differential, the spare slung under the bed, and
  // the tailpipe coming out under the right rear corner
  sym('k', -2.5, -0.24, 0.4, 0.48, 0.36, 0.6), sym('k', -2.1, -0.72, 0.43, 0.51, 0.34, 0.42),
  full('k', -1.46, -1.34, 0.56, 0.28, 0.37), full('k', -1.52, -1.28, 0.14, 0.2, 0.44), full('k', -2.48, -1.84, 0.32, 0.25, 0.42),
  [['c', -2.52, -2.3, 0.5, 0.56, 0.29, 0.34]])};
// Its smooth body (the "Realistic" models; the schema is at the top of 200-smooth-bodies.js): flat, nearly upright
// sides with tight shoulders, the blunt square nose and tail, the hood a step below the belt line, the open bed between
// its front wall and the tailgate, the cab's greenhouse on the belt with its raked windshield, flat roof, upright back
// and small back window. Lamps, grille, seams and the gap between cab and bed are patches; bumpers, air dam, mirrors,
// the wheel tubs in the bed and what hangs under it are solid parts; silver steel wheels.
CARS.pickup.smooth = {
  W: 0.845, nose: [1.98, 2.11, 5], tail: [-2.48, -2.565, 6], arch: [[0.44, 0.33], [0.45, 0.33]], bulge: 0.02, rb: 0.03,
  zs: [[-2.565, 1.03], [-2.5, 1.04], [-0.31, 1.04], [-0.24, 1.06], [0.9, 1.06], [1.0, 0.985], [1.1, 0.975], [2.0, 0.955], [2.11, 0.93]],
  zb: [[-2.565, 0.47], [-0.3, 0.47], [-0.24, 0.42], [0.98, 0.42], [1.1, 0.5], [1.84, 0.55], [2.11, 0.55]],
  cr: [[-0.3, 0], [0.95, 0], [1.05, 0.012], [2.0, 0.008], [2.11, 0]],
  rt: [[-2.565, 0.03], [-0.31, 0.03], [-0.24, 0.05], [0.95, 0.05], [1.05, 0.04], [2.11, 0.04]],
  open: [{u: [-2.5, -0.38], floor: 0.68, wall: 0.08, mat: 'bed'}],
  gh: {zr: [[-0.24, 1.555], [-0.2, 1.56], [0.42, 1.56], [0.5, 1.535], [0.6, 1.44], [0.75, 1.3], [0.9, 1.15], [0.97, 1.06], [0.99, 1.0]],
    Wb: 0.8, Wt: 0.765, ws: [0.47, 0.44], side: [0.9, -0.1, 0, 1.06], back: {win: [1.15, 1.43], inset: 0.2}},
  decals: [
    ['nose', 0.415, 0.66, 0.64, 0.825, 'chrome'], ['nose', 0.43, 0.645, 0.655, 0.81, 'lens', {lens: 1, off: 0.005}],   // headlamps in their bezels
    ['nose', 0.66, 0.93, 0.655, 0.81, 'amber'],                                                          // corner lamps, round onto the fenders
    ['nose', -0.41, 0.41, 0.6, 0.86, 'trim'], ['nose', -0.42, 0.42, 0.86, 0.875, 'chrome'], ['nose', -0.42, 0.42, 0.585, 0.6, 'chrome'],
    ['nose', -0.4, 0.4, 0.66, 0.672, 'chrome', {off: 0.005}], ['nose', -0.4, 0.4, 0.725, 0.737, 'chrome', {off: 0.005}], ['nose', -0.4, 0.4, 0.79, 0.802, 'chrome', {off: 0.005}],
    ['nose', -0.08, 0.08, 0.705, 0.755, 'chrome', {off: 0.007}],                                         // the grille, its bars and the badge
    ['top', 0.95, 1.04, -0.8, 0.8, 'trim'], ['top', 1.04, 2.1, 0.795, 0.803, 'seam'],                    // the cowl, the hood's shut lines
    ['side', 0.935, 0.943, 0.46, 1.0, 'seam'], ['side', -0.105, -0.097, 0.44, 1.06, 'seam'], ['side', -0.07, 0.08, 0.95, 0.985, 'trim'],   // doors and handles
    ['side', -0.3, -0.24, 0.47, 1.06, 'trim', {off: 0.001}], ['top', -0.3, -0.24, -0.845, 0.845, 'trim'],   // the gap between cab and bed
    ['top', -0.5, -0.44, 0.785, 0.825, 'trim'], ['top', -1.43, -1.37, 0.785, 0.825, 'trim'], ['top', -2.4, -2.34, 0.785, 0.825, 'trim'],   // stake pockets
    ['side', -2.47, -2.4, 0.86, 0.9, 'red'],                                                             // rear side markers
    ['tail', 0.715, 0.835, 0.72, 0.98, 'red'], ['tail', 0.715, 0.835, 0.64, 0.72, 'clear'],             // tail and reversing lamps
    ['tail', 0.695, 0.703, 0.62, 1.03, 'seam'], ['tail', -0.7, 0.7, 0.615, 0.623, 'seam'], ['tail', -0.6, 0.6, 0.974, 0.98, 'seam'], ['tail', -0.6, 0.6, 0.7, 0.706, 'seam'], ['tail', 0.594, 0.6, 0.7, 0.98, 'seam'],
    ['tail', -0.1, 0.1, 0.94, 0.975, 'trim']],                                                           // the tailgate: its edges, pressed panel and handle
  parts: [
    ['round', 2.08, 2.24, -0.84, 0.84, 0.38, 0.55, 'chrome', {rr: 0.03}], ['box', 2.236, 2.246, 0.4, 0.58, 0.43, 0.5, 'amber'],   // bumper, turn lamps
    ['box', 2.02, 2.14, -0.72, 0.72, 0.28, 0.39, 'trim'],                                                 // the air dam
    ['round', -2.665, -2.56, -0.84, 0.84, 0.39, 0.56, 'chrome', {rr: 0.025}], ['box', -2.66, -2.585, -0.3, 0.3, 0.56, 0.566, 'rubber'],
    ['box', -2.672, -2.664, -0.152, 0.152, 0.41, 0.545, 'plate'],                                         // the step bumper, its pad, the plate
    ['round', 0.78, 0.9, 0.86, 0.99, 1.1, 1.23, 'trim', {rr: 0.03}], ['box', 0.82, 0.88, 0.8, 0.86, 1.1, 1.14, 'trim'],   // mirrors
    ['box', -1.82, -0.98, 0.5, 0.765, 0.68, 0.84, 'bed'],                                                 // the wheel tubs in the bed
    ['box', -2.5, -0.24, 0.4, 0.48, 0.36, 0.47, 'under'], ['box', -2.1, -0.72, 0.43, 0.51, 0.34, 0.42, 'under'],   // frame rails, leaf springs
    ['cyl', -1.46, -1.34, -0.56, 0.56, 0.28, 0.37, 'under', {axis: 'v'}], ['cyl', -1.52, -1.28, -0.14, 0.14, 0.2, 0.44, 'under', {axis: 'v'}],
    ['cyl', -2.48, -1.84, -0.32, 0.32, 0.25, 0.42, 'tire', {axis: 'z'}],                                  // the rear axle, its differential, the spare
    ['cyl', -2.52, -2.3, 0.5, 0.56, 0.29, 0.34, 'chrome', {one: 1}]],                                     // the tailpipe
  wheel: {style: 'steel', hub: '#a9aaa4'}
};
