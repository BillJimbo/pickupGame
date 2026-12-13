// The 1973 Pontiac GTO: by now an option package on the LeMans colonnade coupe, the new A-body with its fixed roof
// pillars, frameless door glass and small quarter windows, here with the standard 400 four-barrel (230 hp net at
// 4,400 rpm, 441 Nm at 3,200) and the optional Muncie wide-ratio four-speed (2.52, 1.88, 1.46, 1.00) to a 3.42
// axle, 1,720 kg. 5.268 m long over the five-mile-an-hour bumpers, 1.974 wide, 1.34 high, 2.845 m between the axles,
// 1.56 m track, G70-14 tires on Rally II wheels. The face: a big chrome bumper, a body-colored beak splitting the two
// grilles, a single round headlamp each side in a square bezel; the GTO's twin NACA ducts on the long hood; the
// colonnade roof with its sloping rear window and wide sails, the hips over the rear wheels, the tail lamps set into
// the rear bumper. Only 4,806 were built.
(() => {
  // Its real size: 5.268 m long, 1.974 wide over the hips (1.95 at the doors), 1.34 high; front overhang 1.06 m,
  // rear 1.363
  const P = parts(
    // The face: the chrome bumper wrapping round the corners with its rubber-faced guards, the black stone shield and
    // the parking lamps under it; the front panel with the beak between the two grilles (their chrome surrounds and
    // bars), the badge on the beak, a round headlamp in a square chrome bezel each side
    full('c', 2.4, 2.4825, 0.9, 0.31, 0.53), sym('c', 2.2, 2.4, 0.9, 0.975, 0.31, 0.53), sym('k', 2.4825, 2.495, 0.28, 0.36, 0.33, 0.51),
    full('k', 2.22, 2.4, 0.85, 0.22, 0.31), sym('am', 2.4, 2.406, 0.44, 0.66, 0.24, 0.29),
    nose(2.2, 2.36, 0.95, 0.53, 0.83, 0.55),
    full('k', 2.36, 2.368, 0.53, 0.57, 0.785), sym('c', 2.368, 2.372, 0.1, 0.54, 0.565, 0.575), sym('c', 2.368, 2.372, 0.1, 0.54, 0.78, 0.79),
    sym('c', 2.368, 2.372, 0.53, 0.54, 0.565, 0.79), sym('c', 2.368, 2.374, 0.12, 0.52, 0.67, 0.68),
    full('p', 2.36, 2.43, 0.1, 0.53, 0.8), full('p', 2.3, 2.43, 0.07, 0.8, 0.84), full('c', 2.43, 2.436, 0.04, 0.66, 0.73),
    sym('c', 2.36, 2.368, 0.57, 0.85, 0.56, 0.8), sym('hl', 2.368, 2.378, 0.62, 0.8, 0.59, 0.77),
    // The fronts of the fenders, the long hood over the open arches stepping up to the cowl, the raised spine down the
    // middle of the hood, the two NACA ducts; the black wheel wells
    full('p', 1.82, 2.2, 0.97, 0.3, 0.845), full('p', 1.0, 1.82, 0.97, 0.74, 0.85), full('p', 0.62, 1.0, 0.975, 0.2, 0.875),
    full('p', 0.62, 1.82, 0.92, 0.85, 0.875), full('p', 0.7, 2.3, 0.07, 0.875, 0.89), full('k', 0.56, 0.66, 0.84, 0.875, 0.905),
    sym('k', 1.2, 1.45, 0.2, 0.36, 0.875, 0.879), sym('k', 1.45, 1.66, 0.24, 0.32, 0.875, 0.879),
    full('k', 1.04, 1.8, 0.66, 0.22, 0.74),
    sym('am', 2.06, 2.16, 0.97, 0.974, 0.56, 0.61), sym('c', 1.86, 2.04, 0.97, 0.975, 0.66, 0.7),           // side markers, badges
    // The long doors with their shut lines and chrome handles, the chrome rocker moldings, the rear quarters swelling
    // into the hips over the rear arches, the black wells
    full('p', -0.62, 0.62, 0.975, 0.2, 0.88), full('p', -1.0, -0.62, 0.975, 0.2, 0.9),
    sym('ks', 0.6, 0.606, 0.975, 0.978, 0.26, 0.87), sym('ks', -0.6, -0.594, 0.975, 0.978, 0.26, 0.88),
    sym('c', -0.5, -0.36, 0.975, 0.985, 0.78, 0.81),
    sym('c', -1.0, 1.0, 0.975, 0.982, 0.2, 0.27), sym('c', -2.25, -1.85, 0.975, 0.982, 0.33, 0.38),
    full('p', -1.85, -1.0, 0.987, 0.74, 0.93), sym('p', -1.85, -1.81, 0.975, 0.987, 0.33, 0.74), sym('p', -1.04, -1.0, 0.975, 0.987, 0.2, 0.74),
    full('k', -1.81, -1.04, 0.66, 0.22, 0.74),
    // The tail: the rear quarters and the long trunk lid, the plate in the tail panel, the chrome trim along the lid's
    // edge, the rear bumper with the tail lamps and reversing lamps set into it, the side markers and twin tailpipes
    full('p', -2.7, -1.85, 0.975, 0.33, 0.91), full('p', -2.69, -1.88, 0.93, 0.91, 0.94),
    full('w', -2.705, -2.7, 0.16, 0.6, 0.76), full('c', -2.704, -2.7, 0.92, 0.86, 0.87),
    full('c', -2.7855, -2.7, 0.92, 0.33, 0.56), sym('c', -2.7, -2.4, 0.92, 0.975, 0.33, 0.56),
    sym('tl', -2.79, -2.7855, 0.5, 0.86, 0.44, 0.53), sym('w', -2.79, -2.7855, 0.3, 0.44, 0.44, 0.53), full('tr', -2.79, -2.7855, 0.3, 0.45, 0.52),
    full('k', -2.7, -2.55, 0.85, 0.27, 0.33), sym('tl', -2.62, -2.52, 0.975, 0.979, 0.6, 0.65),
    sym('c', -2.79, -2.66, 0.42, 0.52, 0.22, 0.28),
    // Body-colored sport mirrors on the doors, the wipers parked at the cowl
    sym('p', 0.42, 0.56, 0.975, 1.07, 0.9, 0.98), sym('k', 0.46, 0.52, 0.93, 0.975, 0.89, 0.93),
    sym('k', 0.6, 0.64, 0.06, 0.46, 0.905, 0.915),
    // The greenhouse, narrower than the body: the windshield raked in steps carried back as the frameless door glass,
    // the bright A-pillars, the roof, the wide body-colored pillar behind the door, the small quarter windows, the
    // sloping rear window between the long sails
    full('g', -0.55, 0.62, 0.8, 0.905, 1.04), full('g', -0.55, 0.34, 0.76, 1.04, 1.17), full('g', -0.55, 0.06, 0.72, 1.17, 1.3),
    full('r', -1.1, -0.15, 0.68, 1.3, 1.34),
    sym('c', 0.52, 0.62, 0.79, 0.81, 0.905, 1.04), sym('c', 0.24, 0.34, 0.75, 0.77, 1.04, 1.17), sym('c', -0.04, 0.06, 0.71, 0.73, 1.17, 1.3),
    sym('r', -0.8, -0.55, 0.79, 0.81, 0.905, 1.04), sym('r', -0.8, -0.55, 0.75, 0.77, 1.04, 1.17), sym('r', -0.9, -0.55, 0.71, 0.73, 1.17, 1.3),
    sym('g', -1.15, -0.8, 0.77, 0.8, 0.935, 1.05), sym('g', -1.0, -0.8, 0.73, 0.76, 1.05, 1.17),
    sym('r', -1.5, -1.15, 0.8, 0.86, 0.93, 1.06), sym('r', -1.3, -1.0, 0.76, 0.8, 1.06, 1.17), sym('r', -1.15, -0.9, 0.72, 0.76, 1.17, 1.3),
    full('g', -1.4, -1.1, 0.72, 0.93, 1.28), full('g', -1.7, -1.4, 0.7, 0.93, 1.14), full('g', -1.95, -1.7, 0.68, 0.93, 1.0),
    sym('r', -1.7, -1.5, 0.7, 0.8, 0.93, 1.14), sym('r', -1.95, -1.7, 0.68, 0.82, 0.93, 1.0),
    sym('c', -1.95, -1.1, 0.7, 0.72, 0.925, 0.935));
  defineCar('gto73', {
    car: {
      fuel: 'carb',   // one Rochester Quadrajet four-barrel, no ECU
      short: 'GTO', year: 1973, drive: 'rear', mass: 1720, r: 0.331, fd: 3.42, gears: [2.52, 1.88, 1.46, 1.0], rev: 2.59, gate: 'p4',
      hp: 230, hpRpm: 4400, peakTq: 441, tqPeak: 3200, idle: 650, redline: 5200, gaugeMax: 6000, wb: 2.845, front: 0.56, cyl: 8, inertia: 3,
      grip: [0.84, 0.84], eyeH: 1.1, eyeHor: 0.45, paint: '#9b1d1b', lowFrac: 0.72, idleTq: 0.35, cgH: 0.54, dragMul: 1.05,
      engine: 'Pontiac 400 V8, one four-barrel: 230 hp at 4,400 rpm, 441 Nm at 3,200 rpm', note: 'The Judge is gone, the compression is down and the bumpers weigh what a Beetle engine does. Still a 400 with a four-speed',
      blurb: 'A 1973 Pontiac GTO: the LeMans colonnade coupe with the 400, a Muncie four-speed, twin NACA ducts in the hood and a beak between the grilles. The GTO at its quietest, and nearly its last.',
      dims: {len: 5.268, wid: 1.974, hgt: 1.34},
      shape: {track: 0.778, tw: 0.11, hub: '#9a9c9a', axles: [-1.4225, 1.4225], parts: P},
      // Its cab: the model's parts with one windshield pane in place of the stepped glass (the quarter windows and rear
      // window kept), the headliner carried forward to the top of the pane
      cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < 0).concat([['g', -0.55, 0.62, -0.8, 0.8, 0.905, 1.3], ['r', -0.4, 0.04, -0.68, 0.68, 1.3, 1.33]])},
      ix: {dash: '#1c1a18', trim: '#2a2622', hoodY: 0.6, long: true, wheel: 3, cluster: 'box'},
      // The smooth body: a long flat hood and long deck, the plan square at the ends, the hips swelling over the rear
      // wheels; the colonnade greenhouse with a raked windshield, the roof, the wide body-colored pillar behind the
      // frameless door glass, the small quarter window and the sloping rear window. Chrome bumpers with the tail lamps
      // in the rear one, the beak and grilles, round headlamps in square bezels, the NACA ducts
      smooth: {
        W: 0.987, nose: [2.0, 2.36, 4.5], tail: [-2.42, -2.7, 4], arch: [0.4, 0.33], rt: 0.06, rb: 0.05, bulge: 0.03,
        wv: [[-2.7, 0.985], [-2.0, 0.99], [-1.45, 1.0], [-1.0, 0.99], [-0.6, 0.988], [1.0, 0.985], [2.36, 0.98]],
        zs: [[-2.7, 0.89], [-2.6, 0.905], [-2.1, 0.92], [-1.5, 0.93], [-1.0, 0.905], [-0.6, 0.885], [0.62, 0.875], [1.0, 0.86], [2.0, 0.85], [2.36, 0.83]],
        zb: [[-2.7, 0.34], [-2.55, 0.28], [-1.9, 0.24], [-1.0, 0.2], [1.0, 0.2], [1.85, 0.27], [2.25, 0.3], [2.36, 0.32]],
        cr: [[-2.7, 0], [-2.5, 0.012], [-2.0, 0.012], [-1.9, 0], [0.58, 0], [0.7, 0.012], [2.2, 0.012], [2.36, 0]],
        gh: {
          zr: [[-1.95, 0.932], [-1.8, 0.99], [-1.55, 1.1], [-1.3, 1.22], [-1.12, 1.3], [-0.9, 1.335], [-0.5, 1.34], [-0.25, 1.332], [-0.1, 1.3],
            [0.15, 1.17], [0.42, 1.02], [0.62, 0.885]],
          Wb: [[-1.95, 0.76], [-1.4, 0.8], [0.4, 0.8], [0.62, 0.77]], Wt: [[-1.5, 0.66], [-0.8, 0.68], [-0.1, 0.68], [0.4, 0.64]],
          ws: [-0.12, -0.15], rw: [-1.1, -1.13], side: [0.6, -1.2, 0.85, 0.93], pillars: [[-0.8, -0.55, 'paint']]},
        decals: [
          ['nose', -0.54, 0.54, 0.565, 0.79, 'chrome'], ['nose', -0.52, 0.52, 0.575, 0.78, 'trim', {off: 0.005}],             // the grille openings
          ['nose', 0.12, 0.52, 0.67, 0.68, 'chrome', {off: 0.007}], ['nose', 0.57, 0.85, 0.56, 0.8, 'chrome', {off: 0.004}],  // bars, lamp bezels
          ['nose', 0.44, 0.66, 0.24, 0.29, 'amber'], ['nose', -0.85, 0.85, 0.24, 0.31, 'trim'],                              // parking lamps, stone shield
          ['side', 2.06, 2.16, 0.56, 0.61, 'amber'], ['side', -2.62, -2.52, 0.6, 0.65, 'red'], ['side', 1.86, 2.04, 0.66, 0.7, 'chrome'],
          ['side', 0.6, 0.607, 0.26, 0.87, 'seam'], ['side', -0.6, -0.593, 0.26, 0.88, 'seam'], ['side', -0.5, -0.36, 0.78, 0.81, 'chrome', {off: 0.006}],
          ['side', -1.0, 1.0, 0.2, 0.27, 'chrome'], ['side', -2.25, -1.85, 0.33, 0.38, 'chrome'], ['side', -1.95, 0.6, 0.875, 0.882, 'chrome'],
          ['tail', -0.16, 0.16, 0.6, 0.76, 'plate'], ['tail', -0.92, 0.92, 0.86, 0.87, 'chrome'],
          ['top', 1.2, 1.45, 0.2, 0.36, 'trim'], ['top', 1.45, 1.66, 0.24, 0.32, 'trim'],                                    // the NACA ducts
          ['top', 0.7, 2.3, 0.9, 0.907, 'seam'], ['top', 0.56, 0.66, -0.84, 0.84, 'trim'], ['top', -2.66, -1.92, 0.88, 0.887, 'seam'], ['top', -1.93, -1.922, -0.9, 0.9, 'seam']],
        parts: [
          ['round', 2.38, 2.4825, -0.9, 0.9, 0.31, 0.53, 'chrome', {rr: 0.05}], ['round', 2.2, 2.42, 0.86, 0.975, 0.31, 0.53, 'chrome', {rr: 0.04}],   // front bumper
          ['box', 2.47, 2.495, 0.28, 0.36, 0.33, 0.51, 'rubber'],                                                         // its guards
          ['round', 2.3, 2.43, -0.1, 0.1, 0.53, 0.84, 'paint', {rr: 0.04}], ['box', 2.43, 2.436, -0.04, 0.04, 0.66, 0.73, 'chrome'],   // the beak, the badge
          ['cyl', 2.3, 2.378, 0.62, 0.8, 0.59, 0.77, 'lens', {axis: 'u', lens: 1}],                                       // round headlamps
          ['round', 0.7, 2.3, -0.07, 0.07, 0.85, 0.89, 'paint', {rr: 0.02}],                                               // the hood spine
          ['round', 0.42, 0.56, 0.975, 1.07, 0.9, 0.98, 'paint', {rr: 0.03}], ['box', 0.46, 0.52, 0.93, 0.975, 0.89, 0.93, 'trim'],   // mirrors
          ['box', 0.6, 0.64, 0.06, 0.46, 0.895, 0.91, 'trim'],                                                             // wipers
          ['round', -2.7855, -2.68, -0.92, 0.92, 0.33, 0.56, 'chrome', {rr: 0.05}], ['round', -2.72, -2.4, 0.88, 0.975, 0.33, 0.56, 'chrome', {rr: 0.04}],   // rear bumper
          ['box', -2.79, -2.78, 0.5, 0.86, 0.44, 0.53, 'red', {lens: 1}], ['box', -2.79, -2.78, 0.3, 0.44, 0.44, 0.53, 'clear'],   // tail and reversing lamps in it
          ['cyl', -2.79, -2.66, 0.42, 0.52, 0.22, 0.28, 'chrome', {axis: 'u'}]],                                            // twin tailpipes
        wheel: {style: 'alloy', spokes: 5, hub: '#9a9c9a'}}
    },
    roster: {tier: 2, name: 'Pontiac GTO', price: 9500, years: [1973, 1973]},
    family: 'Pontiac GTO', gen: '1973 Colonnade',
    engine: ['Pontiac 400 V8', 290], maker: 'gm', engineCost: 3000,
    swaps: ['gto74', 'gto04', 'grandam73', 'vette3', 'ls1'],
    sound: ['v8', {lope: 0.36, gain: 1.15, pk1: [66, 11]}],
    starter: {hz: 46, chug: 12, depth: 0.36, whine: 1600, whineLv: 0.06, time: 0.9, flare: 1.8},
    autoBox: {gears: [2.48, 1.48, 1.0], name: 'Turbo-Hydramatic three-speed automatic'}
  });
})();
