// The second GTO (1966-67), a model of its own now on the restyled A-body with the Coke-bottle hips. Here a 1967 hardtop
// coupe: the new 400 (6.6 l) on a Rochester Quadrajet four-barrel (335 hp gross at 5,000 rpm, 598 Nm at 3,400), the Muncie
// four-speed, a 3.55 axle, about 1,610 kg with fluids, red-line bias-plies on the new Rally II wheels. 5.248 m long,
// 1.890 wide, 1.36 high, 2.921 m between the axles, 1.473 m front and 1.499 rear track. The stacked headlamps in the
// pointed fender tips, the chrome mesh grille split by a body-color beak, a single hood scoop, the rear quarters kicking
// up over the wheels, the pillarless hardtop with its tunnel back: the rear window stands upright and recessed between
// long sail panels that run down onto the deck. Thin tail lamps in chrome housings, chrome bumpers and rocker moldings.
(() => {
  // Its real size: 5.248 m long over the bumpers, 1.890 wide (over the rear quarters), 1.36 high; front overhang 0.99 m,
  // rear 1.337 m
  const P = parts(
    // The face: the chrome bumper (a middle and wrapped corners) with its lower lip, the plate; above it the nose, the
    // fender tips standing forward with the stacked headlamps in chrome bezels, the recessed grille halves (a chrome
    // mesh of bars, the parking lamps at their outer ends, the badge), the body-color beak between them
    full('c', 2.39, 2.45, 0.72, 0.3, 0.46), sym('c', 2.3, 2.43, 0.72, 0.87, 0.3, 0.46), sym('c', 2.14, 2.32, 0.87, 0.938, 0.31, 0.45),
    full('c', 2.36, 2.44, 0.82, 0.285, 0.3), full('w', 2.45, 2.455, 0.15, 0.32, 0.45),
    nose(1.84, 2.37, 0.935, 0.3, 0.84, 0.6),
    sym('p', 2.37, 2.42, 0.62, 0.935, 0.46, 0.84), sym('c', 2.42, 2.428, 0.645, 0.885, 0.49, 0.82),
    sym('hl', 2.428, 2.435, 0.67, 0.86, 0.665, 0.805), sym('hl', 2.428, 2.435, 0.67, 0.86, 0.505, 0.645),
    full('k', 2.37, 2.377, 0.62, 0.5, 0.78), full('c', 2.377, 2.383, 0.62, 0.57, 0.578), full('c', 2.377, 2.383, 0.62, 0.635, 0.643),
    full('c', 2.377, 2.383, 0.62, 0.7, 0.708), sym('c', 2.377, 2.383, 0.32, 0.33, 0.5, 0.78),
    full('c', 2.37, 2.386, 0.62, 0.78, 0.795), full('c', 2.37, 2.386, 0.62, 0.485, 0.5), sym('am', 2.383, 2.39, 0.47, 0.6, 0.6, 0.66),
    full('p', 2.37, 2.44, 0.06, 0.48, 0.82), full('c', 2.44, 2.445, 0.03, 0.66, 0.74),
    [['c', 2.383, 2.389, -0.36, -0.2, 0.52, 0.56]],                                                          // the GTO badge on the left grille
    // The hood with its raised center and the scoop near its front, then the cowl; the fenders over the open front
    // arches, the black wells and rounded arch corners, the badge behind the wheel
    full('p', 0.74, 1.84, 0.935, 0.76, 0.845), full('p', 0.78, 2.36, 0.62, 0.845, 0.858),
    full('p', 1.3, 1.78, 0.3, 0.858, 0.895), full('k', 1.78, 1.786, 0.27, 0.862, 0.89), full('c', 1.786, 1.792, 0.27, 0.874, 0.879),
    full('k', 0.72, 0.84, 0.78, 0.845, 0.862), sym('k', 0.78, 0.82, 0.05, 0.4, 0.862, 0.87),                // cowl and wipers
    full('p', 0.74, 1.08, 0.935, 0.22, 0.76), full('k', 1.1, 1.82, 0.63, 0.24, 0.76),
    sym('p', 1.08, 1.15, 0.87, 0.935, 0.63, 0.76), sym('p', 1.77, 1.84, 0.87, 0.935, 0.63, 0.76),
    sym('c', 0.84, 1.02, 0.935, 0.94, 0.44, 0.48),
    // The doors pinched in a little at the Coke-bottle waist, the chrome rocker molding, the shut lines and handles
    full('p', -0.6, 0.74, 0.925, 0.22, 0.86), full('p', -1.08, -0.6, 0.935, 0.22, 0.86), sym('c', -1.08, 1.08, 0.93, 0.938, 0.235, 0.27),
    sym('ks', 0.72, 0.726, 0.925, 0.927, 0.3, 0.84), sym('ks', -0.58, -0.574, 0.925, 0.927, 0.3, 0.84),
    sym('c', -0.52, -0.39, 0.925, 0.935, 0.79, 0.812),
    // The hips: behind the doors the quarter tops kick up in steps over the rear wheels and run level to the tail, the
    // deck lid lower between them; the rear wells, arch corners and the quarter badges
    sym('p', -0.9, -0.6, 0.84, 0.935, 0.86, 0.875), sym('p', -1.2, -0.9, 0.84, 0.94, 0.86, 0.9), sym('p', -2.73, -1.2, 0.84, 0.945, 0.86, 0.922),
    full('p', -1.84, -1.08, 0.945, 0.75, 0.86), full('k', -1.82, -1.1, 0.63, 0.24, 0.75),
    sym('p', -1.15, -1.08, 0.88, 0.945, 0.63, 0.75), sym('p', -1.84, -1.77, 0.88, 0.945, 0.63, 0.75),
    full('p', -2.73, -1.84, 0.945, 0.32, 0.86), full('p', -2.71, -1.95, 0.84, 0.86, 0.9), full('p', -1.95, -1.36, 0.6, 0.86, 0.895),
    sym('c', -2.45, -2.25, 0.945, 0.95, 0.6, 0.64),
    // The tail: each side four thin lamps across a chrome housing, a plain panel between them with the lock, the
    // bumper with the plate in its middle, the twin tailpipes under it
    sym('c', -2.736, -2.73, 0.2, 0.88, 0.6, 0.76), sym('tr', -2.74, -2.736, 0.22, 0.86, 0.615, 0.745),
    sym('tl', -2.744, -2.74, 0.22, 0.86, 0.615, 0.64), sym('tl', -2.744, -2.74, 0.22, 0.86, 0.65, 0.675),
    sym('tl', -2.744, -2.74, 0.22, 0.86, 0.685, 0.71), sym('tl', -2.744, -2.74, 0.22, 0.86, 0.72, 0.745),
    full('c', -2.736, -2.73, 0.03, 0.66, 0.71),
    full('c', -2.7975, -2.73, 0.87, 0.32, 0.5), sym('c', -2.73, -2.52, 0.87, 0.938, 0.33, 0.49), full('w', -2.803, -2.7975, 0.15, 0.34, 0.48),
    sym('c', -2.79, -2.66, 0.52, 0.58, 0.2, 0.25),
    // The driver's chrome mirror on the left door
    [['c', 0.48, 0.57, -0.99, -0.925, 0.89, 0.95], ['c', 0.5, 0.55, -0.94, -0.92, 0.86, 0.89]],
    // The greenhouse, narrower than the body: the windshield raked in steps with its pillars, the pillarless side glass
    // the roof with its drip moldings; then the tunnel back:
    // the upright rear window recessed between the sail panels, which run on down to the deck
    full('g', -1.15, 0.72, 0.8, 0.86, 1.01), full('g', -1.0, 0.52, 0.77, 1.01, 1.16), full('g', -0.92, 0.32, 0.735, 1.16, 1.31),
    full('r', -1.0, 0.18, 0.71, 1.31, 1.36), sym('c', -1.0, 0.18, 0.71, 0.718, 1.3, 1.316),
    sym('r', 0.6, 0.72, 0.795, 0.806, 0.86, 1.01), sym('r', 0.4, 0.52, 0.765, 0.776, 1.01, 1.16), sym('r', 0.2, 0.32, 0.73, 0.741, 1.16, 1.31),
    full('g', -1.36, -1.15, 0.58, 0.86, 1.01), full('g', -1.22, -1.0, 0.58, 1.01, 1.16), full('g', -1.08, -0.92, 0.58, 1.16, 1.3),
    sym('r', -1.95, -1.6, 0.62, 0.8, 0.86, 0.93), sym('r', -1.6, -1.15, 0.6, 0.8, 0.86, 1.01), sym('r', -1.62, -1.0, 0.6, 0.77, 1.01, 1.16),
    sym('r', -1.3, -0.92, 0.6, 0.735, 1.16, 1.31));
  defineCar('gto67', {
    car: {
      fuel: 'carb',   // a Quadrajet four-barrel, no ECU
      short: 'GTO 400', year: 1967, drive: 'rear', mass: 1610, r: 0.345, fd: 3.55, gears: [2.52, 1.88, 1.46, 1.0], rev: 2.59, gate: 'p4',
      hp: 335, hpRpm: 5000, peakTq: 598, tqPeak: 3400, idle: 700, redline: 5400, gaugeMax: 7000, wb: 2.921, front: 0.56, cyl: 8, inertia: 3,
      grip: [0.79, 0.79], eyeH: 1.1, eyeHor: 0.45, paint: '#4a7894', lowFrac: 0.72, idleTq: 0.35, cgH: 0.55, dragMul: 1.08,
      engine: '400 V8 on a Quadrajet four-barrel: 335 hp at 5,000 rpm, 598 Nm at 3,400 rpm (gross)', note: 'Bigger engine, one carburetor, same attitude. Torque everywhere and tires that give up first',
      blurb: 'A 1967 Pontiac GTO hardtop: Coke-bottle hips, the tunnel-back roof, stacked headlamps, the new 400 and a Muncie four-speed on Rally II wheels. The Goat at its prettiest.',
      dims: {len: 5.248, wid: 1.89, hgt: 1.36},
      shape: {track: 0.743, tw: 0.1, hub: '#a9aba7', axles: [-1.4605, 1.4605], parts: P},
      // Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
      cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.5).concat([['g', -1.15, 0.72, -0.8, 0.8, 0.86, 1.31]])},
      ix: {dash: '#1e1c1b', trim: '#2b2826', hoodY: 0.6, long: true, wheel: 4, cluster: 'box'},
      // The smooth body: a long slab, a little narrower at the doors than over the hips, crisp shoulders, the quarters
      // kicking up behind the doors with the deck lower between them; the pillarless greenhouse with the upright,
      // recessed rear window, and the sail panels as long wedges running down to the deck. Stacked headlamps in the
      // fender tips, the mesh grille and beak, the hood scoop, chrome bumpers, rocker moldings and the thin tail lamps
      smooth: {
        W: 0.945, nose: [2.0, 2.4, 6], tail: [-2.45, -2.73, 8], arch: [[0.4, 0.36], [0.39, 0.36]], rt: 0.04, rb: 0.05, bulge: 0.02,
        wv: [[-2.73, 0.99], [-2.4, 1], [-1.3, 1], [-0.7, 0.98], [0.4, 0.98], [1.4, 0.99], [2.4, 0.985]],   // the Coke-bottle waist
        zs: [[-2.73, 0.89], [-2.66, 0.918], [-1.25, 0.922], [-0.95, 0.895], [-0.65, 0.866], [0.7, 0.86], [0.82, 0.846], [2.2, 0.84], [2.4, 0.815]],
        zb: [[-2.73, 0.33], [-2.62, 0.29], [-2.3, 0.24], [2.05, 0.24], [2.3, 0.29], [2.4, 0.31]],
        cr: [[-2.73, 0], [-2.64, -0.02], [-1.42, -0.02], [-1.36, 0], [0.74, 0], [0.86, 0.012], [2.3, 0.012], [2.4, 0]],
        gh: {
          zr: [[-1.4, 0.88], [-1.36, 0.93], [-1.25, 1.06], [-1.12, 1.2], [-1.0, 1.3], [-0.85, 1.348], [-0.5, 1.36], [0.0, 1.36], [0.12, 1.34],
            [0.24, 1.27], [0.4, 1.15], [0.58, 1.01], [0.7, 0.9], [0.74, 0.865]],
          Wb: [[-1.4, 0.6], [-1.15, 0.78], [-0.9, 0.8], [0.5, 0.8], [0.74, 0.77]], Wt: [[-1.4, 0.56], [-1.0, 0.68], [0.2, 0.7], [0.74, 0.66]],
          ws: [0.14, 0.11], rw: [-0.93, -0.96], side: [0.7, -1.15, 0.45, 0.86], pillars: [[-0.5, -0.485, 'chrome']]},
        decals: [
          ['nose', -0.62, 0.62, 0.5, 0.78, 'trim'], ['nose', -0.62, 0.62, 0.57, 0.578, 'chrome', {off: 0.004}], ['nose', -0.62, 0.62, 0.635, 0.643, 'chrome', {off: 0.004}],
          ['nose', -0.62, 0.62, 0.7, 0.708, 'chrome', {off: 0.004}], ['nose', 0.32, 0.33, 0.5, 0.78, 'chrome', {off: 0.004}],
          ['nose', -0.62, 0.62, 0.78, 0.795, 'chrome'], ['nose', -0.62, 0.62, 0.485, 0.5, 'chrome'], ['nose', 0.47, 0.6, 0.6, 0.66, 'amber', {off: 0.005}],
          ['nose', -0.36, -0.2, 0.52, 0.56, 'chrome', {off: 0.006}],                                            // grille, mesh bars, surround, parking lamps, badge
          ['side', 0.84, 1.02, 0.44, 0.48, 'chrome'], ['side', -2.45, -2.25, 0.6, 0.64, 'chrome'],               // badges
          ['side', -1.08, 1.08, 0.235, 0.27, 'chrome'], ['side', 0.72, 0.726, 0.3, 0.84, 'seam'], ['side', -0.58, -0.574, 0.3, 0.84, 'seam'],
          ['side', -0.52, -0.39, 0.79, 0.812, 'chrome', {off: 0.006}],
          ['tail', 0.2, 0.88, 0.6, 0.76, 'chrome'], ['tail', 0.22, 0.86, 0.615, 0.745, 'dred', {off: 0.004}],
          ['tail', 0.22, 0.86, 0.615, 0.64, 'red', {off: 0.006}], ['tail', 0.22, 0.86, 0.65, 0.675, 'red', {off: 0.006}],
          ['tail', 0.22, 0.86, 0.685, 0.71, 'red', {off: 0.006}], ['tail', 0.22, 0.86, 0.72, 0.745, 'red', {off: 0.006}], ['tail', -0.03, 0.03, 0.66, 0.71, 'chrome'],
          ['top', 0.78, 2.36, 0.62, 0.626, 'seam'], ['top', 0.72, 0.84, -0.78, 0.78, 'trim'], ['top', -2.68, -1.95, 0.82, 0.826, 'seam'], ['top', -1.99, -1.95, -0.82, 0.82, 'seam']],
        parts: [
          ['round', 2.37, 2.45, -0.74, 0.74, 0.3, 0.46, 'chrome', {rr: 0.03}], ['round', 2.14, 2.43, 0.7, 0.938, 0.3, 0.46, 'chrome', {rr: 0.035}],   // front bumper
          ['box', 2.448, 2.455, -0.15, 0.15, 0.32, 0.45, 'plate'],
          ['round', 2.28, 2.425, 0.62, 0.935, 0.46, 0.84, 'paint', {rr: 0.025}], ['box', 2.4, 2.428, 0.645, 0.885, 0.49, 0.82, 'chrome'],   // fender tips, lamp bezels
          ['cyl', 2.4, 2.437, 0.69, 0.84, 0.66, 0.81, 'lens', {axis: 'u', lens: 1}], ['cyl', 2.4, 2.437, 0.69, 0.84, 0.5, 0.65, 'lens', {axis: 'u', lens: 1}],
          ['round', 2.3, 2.44, -0.06, 0.06, 0.48, 0.82, 'paint', {rr: 0.025, one: true}], ['box', 2.438, 2.446, -0.03, 0.03, 0.66, 0.74, 'chrome', {one: true}],   // the beak
          ['round', 1.3, 1.79, -0.3, 0.3, 0.83, 0.895, 'paint', {rr: 0.02, face: 'trim'}],                     // the hood scoop
          ['box', 0.78, 0.82, 0.05, 0.4, 0.856, 0.866, 'trim'],                                                // wipers
          ['round', -1.96, -1.1, 0.6, 0.8, 0.84, 0.905, 'paint', {zf: 1.25, rr: 0.03}],                       // the sail panels, down to the deck
          ['round', -2.8, -2.71, -0.86, 0.86, 0.32, 0.5, 'chrome', {rr: 0.03}], ['round', -2.75, -2.52, 0.8, 0.938, 0.33, 0.49, 'chrome', {rr: 0.035}],   // rear bumper
          ['box', -2.809, -2.8, -0.15, 0.15, 0.34, 0.48, 'plate'],
          ['round', 0.48, 0.57, -0.99, -0.925, 0.89, 0.95, 'chrome', {rr: 0.025}], ['box', 0.5, 0.55, -0.94, -0.91, 0.86, 0.89, 'chrome'],   // the mirror
          ['cyl', -2.79, -2.66, 0.52, 0.58, 0.2, 0.26, 'chrome', {axis: 'u'}]],                                // twin tailpipes
        wheel: {style: 'alloy', spokes: 5, hub: '#a9aba7'}}
    },
    roster: {tier: 3, name: 'Pontiac GTO', price: 45000, years: [1966, 1967]},
    family: 'Pontiac GTO', gen: '1966-67 (Coke-bottle)',
    engine: ['Pontiac 400 V8 (GTO)', 290], maker: 'gm', engineCost: 6000,
    swaps: ['gto64', 'gto69', 'grandam73', 'ls1'],
    sound: ['v8', {lope: 0.32, gain: 1.15, pk1: [66, 11]}],
    autoBox: {gears: [2.48, 1.48, 1.0], name: 'Turbo-Hydramatic three-speed automatic'}
  });
})();
