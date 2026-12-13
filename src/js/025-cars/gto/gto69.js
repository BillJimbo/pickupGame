// The third GTO (1968-72) on the shorter two-door A-body, here a 1969 hardtop with The Judge package: the 400 Ram Air III
// (fresh air through the hood scoops, 366 hp gross at 5,100 rpm, 603 Nm at 3,600), the Muncie four-speed with a Hurst
// shifter, a 3.55 axle, about 1,640 kg with fluids, G70-14 belted tires on Rally II wheels without trim rings. 5.11 m long,
// 1.925 wide, 1.328 high, 2.845 m between the axles, 1.524 m track. The body-color Endura nose with its pointed beak, the
// headlamps side by side in the blacked-out grille openings, the long hood with twin scoops on its center bulge, the
// hips kicking up over the rear wheels, a semi-fastback hardtop with no vent windows, the tail lamps in the chrome rear
// bumper, the wing across the deck lid and a side stripe and fender block of our own design.
(() => {
  // Its real size: 5.11 m long, 1.925 wide, 1.328 high; front overhang 1.02 m, rear 1.245 m
  const P = parts(
    // The Endura face: the black lip and the body-color valance with the parking lamps and plate, the soft bumper band,
    // the two grille openings (headlamps side by side in chrome rings outboard, the blacked-out grille inboard), the
    // band over them and the pointed beak between, its badge
    full('k', 2.26, 2.36, 0.8, 0.2, 0.24), full('p', 2.26, 2.37, 0.85, 0.22, 0.36), sym('am', 2.37, 2.376, 0.46, 0.72, 0.28, 0.34),
    full('w', 2.37, 2.376, 0.15, 0.22, 0.35),
    nose(1.85, 2.34, 0.9625, 0.22, 0.8, 0.55),
    sym('p', 2.34, 2.41, 0.07, 0.45, 0.36, 0.44), sym('p', 2.34, 2.385, 0.45, 0.93, 0.36, 0.44),
    sym('p', 2.34, 2.41, 0.07, 0.45, 0.72, 0.8), sym('p', 2.34, 2.385, 0.45, 0.93, 0.72, 0.8), sym('p', 2.3, 2.37, 0.9, 0.9625, 0.36, 0.8),
    sym('k', 2.34, 2.35, 0.07, 0.9, 0.44, 0.72), full('c', 2.35, 2.356, 0.75, 0.705, 0.712), full('c', 2.35, 2.356, 0.75, 0.448, 0.455),
    sym('c', 2.35, 2.356, 0.53, 0.89, 0.49, 0.67), sym('hl', 2.356, 2.363, 0.725, 0.875, 0.505, 0.655), sym('hl', 2.356, 2.363, 0.545, 0.695, 0.505, 0.655),
    full('p', 2.34, 2.4425, 0.07, 0.36, 0.8), full('c', 2.4425, 2.447, 0.025, 0.58, 0.66),
    [['c', 2.353, 2.358, -0.44, -0.28, 0.67, 0.69]],                                                          // the GTO badge on the left grille
    // The long hood: the fender crests a little above it, the center bulge with the two Ram Air scoops near its front, the
    // cowl; the fenders over the open front arches, the black wells and rounded arch corners, the side markers
    full('p', 0.6, 1.85, 0.9625, 0.74, 0.81), full('p', 0.62, 2.34, 0.82, 0.81, 0.82), sym('p', 0.6, 2.32, 0.82, 0.96, 0.81, 0.826),
    full('p', 0.62, 2.28, 0.4, 0.82, 0.838), sym('p', 1.55, 1.95, 0.1, 0.32, 0.838, 0.872), sym('k', 1.95, 1.956, 0.12, 0.3, 0.842, 0.868),
    full('k', 0.54, 0.62, 0.8, 0.81, 0.83),                                                                // the cowl
    full('p', 0.6, 1.05, 0.9625, 0.22, 0.74), full('k', 1.06, 1.79, 0.64, 0.22, 0.74),
    sym('p', 1.05, 1.12, 0.9, 0.9625, 0.62, 0.74), sym('p', 1.73, 1.8, 0.9, 0.9625, 0.62, 0.74),
    sym('am', 2.12, 2.22, 0.9625, 0.966, 0.52, 0.56),
    // The doors, the rocker molding, the shut lines and handles; the stripe of our own
    // along the belt from the fender to the door's end, kicking up there, and a plain block on each front fender
    full('p', -1.05, 0.6, 0.9625, 0.22, 0.83), sym('c', -1.05, 1.05, 0.955, 0.96, 0.23, 0.26),
    sym('ks', 0.58, 0.586, 0.9625, 0.9645, 0.28, 0.81), sym('ks', -0.68, -0.674, 0.9625, 0.9645, 0.28, 0.81),
    sym('c', -0.62, -0.5, 0.9625, 0.97, 0.76, 0.78),
    sym('dy', -0.6, 2.25, 0.963, 0.968, 0.775, 0.79), sym('dr', -0.6, 2.25, 0.963, 0.968, 0.757, 0.767), sym('dy', -0.75, -0.6, 0.963, 0.968, 0.79, 0.82),
    sym('dk', 1.88, 2.14, 0.963, 0.968, 0.6, 0.67), sym('dw', 1.92, 2.1, 0.968, 0.971, 0.625, 0.645),
    // The hips: behind the doors the quarter tops kick up over the rear wheels, the deck lid lower between them; the rear
    // wells, arch corners and side markers
    sym('p', -1.0, -0.7, 0.84, 0.9625, 0.83, 0.848), sym('p', -2.55, -1.0, 0.84, 0.9625, 0.83, 0.866),
    full('p', -1.8, -1.05, 0.9625, 0.73, 0.83), full('k', -1.78, -1.07, 0.64, 0.22, 0.73),
    sym('p', -1.12, -1.05, 0.9, 0.9625, 0.61, 0.73), sym('p', -1.8, -1.73, 0.9, 0.9625, 0.61, 0.73),
    full('p', -2.6, -1.8, 0.9625, 0.3, 0.83), full('p', -2.58, -1.8, 0.84, 0.83, 0.855), sym('tl', -2.48, -2.38, 0.9625, 0.966, 0.6, 0.64),
    // The tail: the chrome bumper wrapping the corners with the tail lamps set across it, the reversing lamps and the plate
    // between them, the rear wing on its two stands, the twin tailpipes under the valance
    full('c', -2.6675, -2.6, 0.9, 0.34, 0.58), sym('c', -2.6, -2.4, 0.9, 0.958, 0.35, 0.57),
    sym('tl', -2.672, -2.6675, 0.26, 0.86, 0.47, 0.55), sym('w', -2.672, -2.6675, 0.11, 0.24, 0.505, 0.55), full('w', -2.672, -2.6675, 0.15, 0.36, 0.49),
    full('c', -2.606, -2.6, 0.12, 0.69, 0.72),
    sym('s', -2.48, -2.4, 0.55, 0.62, 0.855, 0.93), full('s', -2.6, -2.34, 0.76, 0.93, 0.96), sym('s', -2.6, -2.36, 0.74, 0.76, 0.9, 0.97),
    sym('c', -2.665, -2.54, 0.5, 0.57, 0.2, 0.25),
    // The driver's body-color sport mirror on the left door
    [['p', 0.42, 0.53, -1.02, -0.955, 0.86, 0.92], ['p', 0.45, 0.5, -0.97, -0.945, 0.83, 0.86]],
    // The greenhouse, narrower than the body: the windshield raked in steps with its pillars, the pillarless side glass
    // without vent windows, the roof, then
    // the long semi-fastback rear window between the sail panels
    full('g', -1.2, 0.6, 0.79, 0.83, 0.98), full('g', -1.05, 0.4, 0.76, 0.98, 1.13), full('g', -0.95, 0.2, 0.725, 1.13, 1.28),
    full('r', -1.0, 0.05, 0.7, 1.28, 1.328),
    sym('r', 0.48, 0.6, 0.785, 0.796, 0.83, 0.98), sym('r', 0.28, 0.4, 0.755, 0.766, 0.98, 1.13), sym('r', 0.08, 0.2, 0.72, 0.731, 1.13, 1.28),
    full('g', -1.82, -1.2, 0.64, 0.855, 0.98), full('g', -1.55, -1.05, 0.62, 0.98, 1.13), full('g', -1.25, -0.95, 0.6, 1.13, 1.27),
    sym('r', -1.82, -1.2, 0.64, 0.79, 0.84, 0.98), sym('r', -1.55, -1.05, 0.62, 0.76, 0.98, 1.13), sym('r', -1.25, -0.95, 0.6, 0.725, 1.13, 1.28));
  defineCar('gto69', {
    car: {
      fuel: 'carb',   // a Quadrajet four-barrel breathing through the hood scoops, no ECU
      short: 'GTO Judge', year: 1969, drive: 'rear', mass: 1640, r: 0.33, fd: 3.55, gears: [2.52, 1.88, 1.46, 1.0], rev: 2.59, gate: 'p4',
      hp: 366, hpRpm: 5100, peakTq: 603, tqPeak: 3600, idle: 750, redline: 5600, gaugeMax: 8000, wb: 2.845, front: 0.56, cyl: 8, inertia: 3,
      grip: [0.82, 0.82], eyeH: 1.08, eyeHor: 0.45, paint: '#e05a1e', lowFrac: 0.7, idleTq: 0.35, cgH: 0.54, dragMul: 1.05,
      engine: '400 V8 Ram Air III, a Quadrajet fed through the hood scoops: 366 hp at 5,100 rpm, 603 Nm at 3,600 rpm (gross)', note: 'Here comes the Judge. A lumpy cam, fresh air through the hood and a wing that is mostly for show',
      blurb: 'A 1969 Pontiac GTO hardtop with The Judge package: the Endura nose, the 400 Ram Air III, a Hurst-shifted four-speed, a rear wing, Rally II wheels without trim rings and loud orange paint.',
      dims: {len: 5.11, wid: 1.925, hgt: 1.328},
      shape: {track: 0.762, tw: 0.11, hub: '#8c8e8a', axles: [-1.4225, 1.4225], parts: P},
      // Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
      cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.5).concat([['g', -1.2, 0.6, -0.79, 0.79, 0.83, 1.28]])},
      ix: {dash: '#1c1a19', trim: '#2a2725', hoodY: 0.6, long: true, wheel: 3, cluster: 'pod'},
      // The smooth body: a long hood and short deck, the Endura nose rounding to its beak, crisp shoulders with the hips
      // kicking up behind the doors; the pillarless semi-fastback greenhouse with a long sloping rear window. The
      // headlamps in their rings in the blacked-out grille openings, the hood bulge and twin scoops, the chrome rear
      // bumper with the lamps in it, the wing on its stands, the stripe and fender blocks, one sport mirror
      smooth: {
        W: 0.9625, nose: [1.95, 2.37, 4], tail: [-2.38, -2.6, 6], arch: [[0.39, 0.35], [0.38, 0.35]], rt: 0.045, rb: 0.05, bulge: 0.025,
        wv: [[-2.6, 0.99], [-2.3, 1], [-1.25, 1], [-0.75, 0.985], [0.5, 0.985], [1.2, 1], [2.37, 0.97]],
        zs: [[-2.6, 0.82], [-2.52, 0.85], [-1.6, 0.866], [-1.15, 0.862], [-0.95, 0.848], [-0.72, 0.832], [0.55, 0.83], [0.66, 0.815], [2.2, 0.8], [2.37, 0.77]],
        zb: [[-2.6, 0.34], [-2.5, 0.28], [-2.2, 0.23], [2.0, 0.23], [2.25, 0.24], [2.37, 0.3]],
        cr: [[-2.6, 0], [-2.52, -0.01], [-1.9, -0.01], [-1.84, 0], [0.62, 0], [0.75, 0.012], [2.25, 0.012], [2.37, 0]],
        gh: {
          zr: [[-1.86, 0.86], [-1.75, 0.92], [-1.55, 1.03], [-1.3, 1.16], [-1.1, 1.25], [-0.92, 1.305], [-0.55, 1.328], [-0.15, 1.326], [0.02, 1.3],
            [0.18, 1.22], [0.36, 1.08], [0.52, 0.94], [0.62, 0.83]],
          Wb: [[-1.86, 0.74], [-1.3, 0.79], [0.4, 0.79], [0.62, 0.76]], Wt: [[-1.86, 0.62], [-0.9, 0.7], [0.0, 0.7], [0.62, 0.64]],
          ws: [0.0, -0.03], rw: [-0.96, -0.99], side: [0.58, -1.2, 0.55, 0.83], pillars: [[-0.66, -0.645, 'chrome']]},
        decals: [
          ['nose', 0.07, 0.9, 0.44, 0.72, 'trim'], ['nose', 0.09, 0.5, 0.5, 0.505, 'black'], ['nose', 0.09, 0.5, 0.58, 0.585, 'black'], ['nose', 0.09, 0.5, 0.66, 0.665, 'black'],
          ['nose', 0.07, 0.75, 0.705, 0.712, 'chrome'], ['nose', 0.07, 0.75, 0.448, 0.455, 'chrome'], ['nose', 0.46, 0.72, 0.31, 0.36, 'amber'],
          ['nose', -0.44, -0.28, 0.67, 0.69, 'chrome', {off: 0.005}],                                          // grille openings, bars, trim, parking lamps, badge
          ['side', 2.12, 2.22, 0.52, 0.56, 'amber'], ['side', -2.48, -2.38, 0.6, 0.64, 'red'],                  // side markers
          ['side', -0.6, 2.25, 0.775, 0.79, 'yellow'], ['side', -0.6, 2.25, 0.757, 0.767, 'flag'], ['side', -0.75, -0.6, 0.79, 0.82, 'yellow'],   // the stripe
          ['side', 1.88, 2.14, 0.6, 0.67, 'black'], ['side', 1.92, 2.1, 0.625, 0.645, 'white', {off: 0.005}],   // the fender blocks
          ['side', -1.05, 1.05, 0.23, 0.26, 'chrome'], ['side', 0.58, 0.586, 0.28, 0.81, 'seam'], ['side', -0.68, -0.674, 0.28, 0.81, 'seam'],
          ['side', -0.62, -0.5, 0.76, 0.78, 'chrome', {off: 0.006}],
          ['tail', -0.12, 0.12, 0.69, 0.72, 'chrome'],
          ['top', 0.62, 2.28, 0.4, 0.406, 'seam'], ['top', 0.54, 0.62, -0.78, 0.78, 'trim'], ['top', -2.56, -1.84, 0.82, 0.826, 'seam'], ['top', -1.88, -1.84, -0.82, 0.82, 'seam']],
        parts: [
          ['round', 2.22, 2.4425, -0.07, 0.07, 0.36, 0.8, 'paint', {rr: 0.03, one: true}], ['box', 2.44, 2.448, -0.025, 0.025, 0.58, 0.66, 'chrome', {one: true}],   // the beak
          ['round', 2.22, 2.41, 0.07, 0.45, 0.36, 0.44, 'paint', {rr: 0.03}], ['round', 2.22, 2.41, 0.07, 0.45, 0.72, 0.8, 'paint', {rr: 0.03}],   // the Endura loops
          ['box', 2.36, 2.376, -0.15, 0.15, 0.22, 0.35, 'plate', {one: true}],
          ['cyl', 2.27, 2.335, 0.72, 0.88, 0.5, 0.66, 'chrome', {axis: 'u'}], ['cyl', 2.28, 2.342, 0.73, 0.87, 0.51, 0.65, 'lens', {axis: 'u', lens: 1}],
          ['cyl', 2.31, 2.37, 0.54, 0.7, 0.5, 0.66, 'chrome', {axis: 'u'}], ['cyl', 2.32, 2.377, 0.55, 0.69, 0.51, 0.65, 'lens', {axis: 'u', lens: 1}],   // headlamps
          ['round', 0.62, 2.28, -0.4, 0.4, 0.8, 0.838, 'paint', {rr: 0.03, one: true}],                      // the hood bulge
          ['round', 1.55, 1.96, 0.1, 0.32, 0.81, 0.872, 'paint', {rr: 0.02, face: 'trim'}],                   // the Ram Air scoops
          ['box', 0.6, 0.64, 0.05, 0.4, 0.83, 0.84, 'trim'],                                                   // wipers
          ['round', -2.6675, -2.56, -0.9, 0.9, 0.34, 0.58, 'chrome', {rr: 0.03}], ['round', -2.62, -2.4, 0.84, 0.958, 0.35, 0.57, 'chrome', {rr: 0.035}],   // rear bumper
          ['box', -2.674, -2.664, 0.26, 0.86, 0.47, 0.55, 'red'], ['box', -2.674, -2.664, 0.11, 0.24, 0.505, 0.55, 'clear'],
          ['box', -2.674, -2.664, -0.15, 0.15, 0.36, 0.49, 'plate', {one: true}],
          ['round', -2.48, -2.4, 0.55, 0.62, 0.83, 0.935, 'paint', {rr: 0.015}], ['round', -2.6, -2.34, -0.76, 0.76, 0.925, 0.962, 'paint', {rr: 0.015, zf: 0.948}],   // the wing
          ['round', -2.6, -2.36, 0.74, 0.765, 0.9, 0.972, 'paint', {rr: 0.01}],
          ['round', 0.42, 0.53, -1.02, -0.955, 0.86, 0.92, 'paint', {rr: 0.025}], ['box', 0.45, 0.5, -0.97, -0.94, 0.83, 0.86, 'paint'],   // the mirror
          ['cyl', -2.665, -2.54, 0.5, 0.57, 0.2, 0.26, 'chrome', {axis: 'u'}]],                                // twin tailpipes
        wheel: {style: 'alloy', spokes: 5, hub: '#8c8e8a'}}
    },
    roster: {tier: 3, name: 'Pontiac GTO The Judge', price: 90000, years: [1969, 1971]},
    family: 'Pontiac GTO', gen: '1968-72 The Judge',
    engine: ['Pontiac 400 Ram Air III V8', 290], maker: 'gm', engineCost: 10000,
    swaps: ['gto64', 'gto67', 'grandam73', 'ls1'], swapInto: ['grandam73', 'grandam79'],
    sound: ['v8', {lope: 0.42, gain: 1.25, pk1: [66, 12], rasp: 0.15}],
    autoBox: {gears: [2.48, 1.48, 1.0], name: 'Turbo-Hydramatic three-speed automatic'}
  });
})();
