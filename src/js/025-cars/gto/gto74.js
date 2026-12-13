// The 1974 Pontiac GTO: the last of the original line, now an option on the compact Ventura (the X-body Nova with a
// Pontiac face), here the coupe with the Pontiac 350 four-barrel (200 hp net at 4,400 rpm, 400 Nm at 2,800), the
// four-speed (2.52, 1.88, 1.46, 1.00) to a 3.08 axle and the shaker scoop standing up through the hood, its mouth
// facing back toward the windshield. 1,560 kg, 5.065 m long, 1.839 wide, 1.326 high, 2.819 m between the axles,
// 1.52 m track, E70-14 tires on Rally II wheels. The face: a chrome five-mile-an-hour bumper, the beak between two
// grilles and a round headlamp each side in a square bezel; flat sides, a coupe roof with the quarter windows in wide
// sails, a short deck, the tail lamps in the corners above the bumper. 7,058 were built.
(() => {
  // Its real size: 5.065 m long, 1.839 wide, 1.326 high; front overhang 0.97 m, rear 1.276
  const P = parts(
    // The face: the chrome bumper wrapping round the corners with its guards, the stone shield and parking lamps under
    // it; the front panel with the beak between the two grilles (their chrome surrounds and bars), the badge, a round
    // headlamp in a square chrome bezel each side
    full('c', 2.3, 2.3795, 0.86, 0.3, 0.5), sym('c', 2.1, 2.3, 0.86, 0.915, 0.3, 0.5), sym('k', 2.3795, 2.392, 0.26, 0.34, 0.32, 0.48),
    full('k', 2.14, 2.3, 0.8, 0.21, 0.3), sym('am', 2.3, 2.306, 0.4, 0.62, 0.23, 0.28),
    nose(2.1, 2.27, 0.9, 0.5, 0.8, 0.52),
    full('k', 2.27, 2.278, 0.5, 0.55, 0.76), sym('c', 2.278, 2.282, 0.1, 0.51, 0.545, 0.555), sym('c', 2.278, 2.282, 0.1, 0.51, 0.755, 0.765),
    sym('c', 2.278, 2.282, 0.5, 0.51, 0.545, 0.765), sym('c', 2.278, 2.284, 0.12, 0.49, 0.62, 0.63),
    full('p', 2.27, 2.33, 0.1, 0.5, 0.78), full('p', 2.2, 2.33, 0.07, 0.78, 0.81), full('c', 2.33, 2.336, 0.04, 0.63, 0.7),
    sym('c', 2.27, 2.278, 0.54, 0.82, 0.54, 0.78), sym('hl', 2.278, 2.288, 0.59, 0.77, 0.57, 0.75),
    // The fronts of the fenders, the long hood over the open arches stepping up to the cowl, the shaker scoop standing
    // through its black ring in the hood with the mouth at the back; the black wheel wells
    full('p', 1.74, 2.1, 0.91, 0.3, 0.815), full('p', 0.98, 1.74, 0.91, 0.71, 0.83), full('p', 0.6, 0.98, 0.915, 0.2, 0.85),
    full('p', 0.6, 1.74, 0.86, 0.83, 0.85), full('k', 0.54, 0.64, 0.78, 0.85, 0.88),
    full('k', 0.98, 1.42, 0.25, 0.85, 0.858), full('p', 1.02, 1.4, 0.21, 0.858, 0.95), full('p', 1.08, 1.4, 0.19, 0.95, 0.975),
    full('k', 1.012, 1.02, 0.18, 0.87, 0.95),
    full('k', 1.0, 1.72, 0.64, 0.22, 0.71),
    sym('am', 1.96, 2.06, 0.91, 0.914, 0.52, 0.57), sym('c', 1.8, 1.96, 0.91, 0.915, 0.62, 0.66),         // side markers, badges
    // The doors with their shut lines and chrome handles, the chrome rocker moldings, the
    // rear quarters over the rear arches, the black wells
    full('p', -0.6, 0.6, 0.915, 0.2, 0.86), full('p', -0.98, -0.6, 0.915, 0.2, 0.88),
    sym('ks', 0.58, 0.586, 0.915, 0.918, 0.26, 0.85), sym('ks', -0.58, -0.574, 0.915, 0.918, 0.26, 0.86),
    sym('c', -0.48, -0.34, 0.915, 0.925, 0.76, 0.79),
    sym('c', -0.98, 0.98, 0.915, 0.922, 0.2, 0.26),
    full('p', -1.82, -0.98, 0.92, 0.71, 0.9), sym('p', -1.82, -1.78, 0.905, 0.92, 0.3, 0.71), sym('p', -1.02, -0.98, 0.905, 0.92, 0.2, 0.71),
    full('k', -1.8, -1.0, 0.64, 0.22, 0.71),
    // The tail: the rear quarters and the trunk lid, the tail lamps in the corners above the bumper wrapping onto the
    // sides, the reversing lamps beside the plate, the rear bumper with its guards, the side markers and tailpipes
    full('p', -2.6, -1.82, 0.915, 0.3, 0.9), full('p', -2.58, -1.58, 0.86, 0.9, 0.925),
    sym('tl', -2.605, -2.6, 0.42, 0.88, 0.62, 0.76), sym('c', -2.603, -2.6, 0.4, 0.9, 0.6, 0.78), sym('tl', -2.58, -2.46, 0.915, 0.92, 0.63, 0.75),
    sym('w', -2.607, -2.603, 0.22, 0.34, 0.64, 0.74), full('w', -2.608, -2.603, 0.16, 0.6, 0.75),
    full('c', -2.6855, -2.6, 0.88, 0.32, 0.53), sym('c', -2.6, -2.35, 0.88, 0.915, 0.32, 0.53), sym('k', -2.698, -2.6855, 0.26, 0.34, 0.34, 0.51),
    full('k', -2.6, -2.48, 0.82, 0.26, 0.32), sym('tl', -2.3, -2.2, 0.915, 0.919, 0.56, 0.61),
    sym('c', -2.69, -2.56, 0.4, 0.5, 0.21, 0.27),
    // Body-colored sport mirrors on the doors, the wipers parked at the cowl
    sym('p', 0.42, 0.56, 0.915, 1.01, 0.88, 0.96), sym('k', 0.46, 0.52, 0.87, 0.915, 0.87, 0.91),
    sym('k', 0.58, 0.62, 0.06, 0.44, 0.88, 0.89),
    // The greenhouse, narrower than the body: the windshield raked in steps carried back as the door glass, the bright
    // A-pillars, the roof, a thin black pillar where the door glass meets the quarter window, the wide sails and the
    // rear window
    full('g', -0.55, 0.6, 0.76, 0.88, 1.02), full('g', -0.55, 0.33, 0.72, 1.02, 1.16), full('g', -0.55, 0.06, 0.68, 1.16, 1.29),
    full('r', -1.02, -0.12, 0.64, 1.29, 1.326),
    sym('c', 0.5, 0.6, 0.75, 0.77, 0.88, 1.02), sym('c', 0.23, 0.33, 0.71, 0.73, 1.02, 1.16), sym('c', -0.04, 0.06, 0.67, 0.69, 1.16, 1.29),
    sym('rk', -0.6, -0.55, 0.745, 0.765, 0.88, 1.02), sym('rk', -0.6, -0.55, 0.705, 0.725, 1.02, 1.16), sym('rk', -0.6, -0.55, 0.665, 0.685, 1.16, 1.29),
    sym('g', -1.0, -0.6, 0.735, 0.765, 0.9, 1.02), sym('g', -0.92, -0.6, 0.695, 0.725, 1.02, 1.16), sym('g', -0.84, -0.6, 0.655, 0.685, 1.16, 1.27),
    sym('r', -1.3, -1.0, 0.76, 0.82, 0.9, 1.02), sym('r', -1.14, -0.92, 0.72, 0.76, 1.02, 1.16), sym('r', -1.04, -0.84, 0.68, 0.72, 1.16, 1.29),
    full('g', -1.24, -1.02, 0.68, 0.9, 1.26), full('g', -1.42, -1.24, 0.66, 0.9, 1.12), full('g', -1.58, -1.42, 0.64, 0.9, 0.99),
    sym('r', -1.42, -1.3, 0.66, 0.78, 0.9, 1.12), sym('r', -1.58, -1.42, 0.64, 0.8, 0.9, 0.99),
    full('k', -1.6, -1.56, 0.62, 0.9, 0.905));
  defineCar('gto74', {
    car: {
      fuel: 'carb',   // one Rochester Quadrajet four-barrel, no ECU
      short: 'GTO', year: 1974, drive: 'rear', mass: 1560, r: 0.32, fd: 3.08, gears: [2.52, 1.88, 1.46, 1.0], rev: 2.59, gate: 'p4',
      hp: 200, hpRpm: 4400, peakTq: 400, tqPeak: 2800, idle: 650, redline: 5000, gaugeMax: 6000, wb: 2.819, front: 0.56, cyl: 8, inertia: 3,
      grip: [0.82, 0.82], eyeH: 1.08, eyeHor: 0.45, paint: '#3f6a44', lowFrac: 0.74, idleTq: 0.35, cgH: 0.53, dragMul: 1.0,
      engine: 'Pontiac 350 V8, one four-barrel: 200 hp at 4,400 rpm, 400 Nm at 2,800 rpm', note: 'A compact with a shaker scoop and the famous three letters. Lighter than the big GTOs, and it feels it',
      blurb: 'A 1974 Pontiac GTO: the last one, on the Ventura compact, with a 350, a four-speed and a shaker scoop through the hood. The goat\'s farewell lap, and a better car than its reputation.',
      dims: {len: 5.065, wid: 1.839, hgt: 1.326},
      shape: {track: 0.755, tw: 0.095, hub: '#9a9c9a', axles: [-1.4095, 1.4095], parts: P},
      // Its cab: the model's parts with one windshield pane in place of the stepped glass (the quarter windows and rear
      // window kept), the headliner carried forward to the top of the pane
      cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < 0).concat([['g', -0.55, 0.6, -0.76, 0.76, 0.88, 1.29], ['r', -0.4, 0.04, -0.64, 0.64, 1.29, 1.32]])},
      ix: {dash: '#1c1a18', trim: '#2a2622', hoodY: 0.61, long: true, scoop: true, wheel: 3, cluster: 'box'},
      // The smooth body: a long hood and a short deck on plain flat sides, the plan square at the ends; the coupe
      // greenhouse with a raked windshield, the roof, frameless door glass meeting the quarter window at a black seal,
      // wide sails and a short rear window. Chrome bumpers, the beak and grilles, round headlamps in square bezels, the
      // tail lamps at the corners, and the shaker scoop
      smooth: {
        W: 0.92, nose: [1.95, 2.27, 4.5], tail: [-2.38, -2.6, 4.5], arch: [0.39, 0.32], rt: 0.055, rb: 0.05, bulge: 0.025,
        wv: [[-2.6, 0.99], [-1.8, 1.0], [-1.0, 0.995], [1.0, 0.99], [2.27, 0.985]],
        zs: [[-2.6, 0.885], [-2.5, 0.9], [-1.8, 0.905], [-1.0, 0.885], [-0.6, 0.865], [0.6, 0.855], [0.98, 0.835], [1.8, 0.82], [2.27, 0.8]],
        zb: [[-2.6, 0.32], [-2.45, 0.27], [-1.9, 0.24], [-1.0, 0.2], [1.0, 0.2], [1.8, 0.26], [2.1, 0.3], [2.27, 0.32]],
        cr: [[-2.6, 0], [-2.45, 0.012], [-1.7, 0.012], [-1.6, 0], [0.56, 0], [0.68, 0.014], [2.1, 0.014], [2.27, 0]],
        gh: {
          zr: [[-1.6, 0.908], [-1.48, 0.97], [-1.3, 1.08], [-1.14, 1.2], [-1.0, 1.29], [-0.8, 1.322], [-0.4, 1.326], [-0.15, 1.315], [0.0, 1.28],
            [0.2, 1.17], [0.42, 1.02], [0.6, 0.86]],
          Wb: [[-1.6, 0.74], [-1.2, 0.77], [0.4, 0.77], [0.6, 0.74]], Wt: [[-1.3, 0.62], [-0.8, 0.645], [-0.1, 0.645], [0.4, 0.61]],
          ws: [-0.05, -0.08], rw: [-1.0, -1.03], side: [0.58, -1.06, 0.7, 0.9], pillars: [[-0.6, -0.55, 'trim']]},
        decals: [
          ['nose', -0.51, 0.51, 0.545, 0.765, 'chrome'], ['nose', -0.5, 0.5, 0.555, 0.755, 'trim', {off: 0.005}],             // the grille openings
          ['nose', 0.12, 0.49, 0.62, 0.63, 'chrome', {off: 0.007}],
          ['nose', 0.54, 0.82, 0.54, 0.78, 'chrome', {off: 0.004}],                                                         // lamp bezels
          ['nose', 0.4, 0.62, 0.23, 0.28, 'amber'], ['nose', -0.8, 0.8, 0.22, 0.3, 'trim'],                                 // parking lamps, stone shield
          ['side', 1.96, 2.06, 0.52, 0.57, 'amber'], ['side', -2.3, -2.2, 0.56, 0.61, 'red'], ['side', 1.8, 1.96, 0.62, 0.66, 'chrome'],
          ['side', 0.58, 0.587, 0.26, 0.85, 'seam'], ['side', -0.58, -0.573, 0.26, 0.86, 'seam'], ['side', -0.48, -0.34, 0.76, 0.79, 'chrome', {off: 0.006}],
          ['side', -0.98, 0.98, 0.2, 0.26, 'chrome'], ['side', -2.58, -2.46, 0.63, 0.75, 'red'], ['side', -1.6, 0.58, 0.855, 0.862, 'chrome'],
          ['tail', 0.4, 0.9, 0.6, 0.78, 'chrome'], ['tail', 0.42, 0.88, 0.62, 0.76, 'red', {off: 0.005}],
          ['tail', 0.22, 0.34, 0.64, 0.74, 'clear', {off: 0.005}], ['tail', -0.16, 0.16, 0.6, 0.75, 'plate', {off: 0.006}],
          ['top', 0.98, 1.42, -0.25, 0.25, 'trim'],                                                                         // the ring round the shaker
          ['top', 0.68, 2.1, 0.86, 0.867, 'seam'], ['top', 0.54, 0.64, -0.78, 0.78, 'trim'], ['top', -2.56, -1.62, 0.84, 0.847, 'seam'], ['top', -1.63, -1.622, -0.86, 0.86, 'seam']],
        parts: [
          ['round', 2.28, 2.3795, -0.86, 0.86, 0.3, 0.5, 'chrome', {rr: 0.05}], ['round', 2.1, 2.32, 0.82, 0.915, 0.3, 0.5, 'chrome', {rr: 0.04}],   // front bumper
          ['box', 2.37, 2.392, 0.26, 0.34, 0.32, 0.48, 'rubber'],                                                        // its guards
          ['round', 2.2, 2.33, -0.1, 0.1, 0.5, 0.81, 'paint', {rr: 0.04}], ['box', 2.33, 2.336, -0.04, 0.04, 0.63, 0.7, 'chrome'],   // the beak, the badge
          ['cyl', 2.2, 2.288, 0.59, 0.77, 0.57, 0.75, 'lens', {axis: 'u', lens: 1}],                                     // round headlamps
          ['round', 1.02, 1.4, -0.21, 0.21, 0.84, 0.975, 'paint', {rr: 0.04, zf: 0.95, back: 'trim'}],                   // the shaker scoop, open at the back
          ['round', 0.42, 0.56, 0.915, 1.01, 0.88, 0.96, 'paint', {rr: 0.03}], ['box', 0.46, 0.52, 0.87, 0.915, 0.87, 0.91, 'trim'],   // mirrors
          ['box', 0.58, 0.62, 0.06, 0.44, 0.87, 0.885, 'trim'],                                                           // wipers
          ['round', -2.6855, -2.58, -0.88, 0.88, 0.32, 0.53, 'chrome', {rr: 0.05}], ['round', -2.62, -2.35, 0.84, 0.915, 0.32, 0.53, 'chrome', {rr: 0.04}],   // rear bumper
          ['box', -2.698, -2.68, 0.26, 0.34, 0.34, 0.51, 'rubber'],
          ['cyl', -2.69, -2.56, 0.4, 0.5, 0.21, 0.27, 'chrome', {axis: 'u'}]],                                            // twin tailpipes
        wheel: {style: 'alloy', spokes: 5, hub: '#9a9c9a'}}
    },
    roster: {tier: 2, name: 'Pontiac GTO', price: 7500, years: [1974, 1974]},
    family: 'Pontiac GTO', gen: '1974 (Ventura-based)',
    engine: ['Pontiac 350 V8', 270], maker: 'gm', engineCost: 2200,
    swaps: ['gto73', 'gto04', 'grandam73', 'grandam79', 'ls1'],
    sound: ['v8', {lope: 0.3, gain: 1.05, pk1: [68, 10]}],
    starter: {hz: 47, chug: 12, depth: 0.35, whine: 1650, whineLv: 0.06, time: 0.9, flare: 1.75},
    autoBox: {gears: [2.52, 1.52, 1.0], name: 'Turbo-Hydramatic 350 three-speed automatic'}
  });
})();
