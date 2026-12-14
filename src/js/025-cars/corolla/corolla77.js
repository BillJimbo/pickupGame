// The third Corolla, the E30 (1974-79), here a 1977 Corolla SR5 Liftback (TE51) as sold in America: the 2T-C 1.6
// pushrod four, emissions-era (75 hp at 5,800 rpm, 113 Nm at 3,800), the SR5's five-speed with an overdrive top gear,
// a live axle on leaf springs, 1,040 kg. 4.225 m long over the five-mph bumpers, 1.59 wide, 1.315 high, 2.37 m between
// the axles, 1.30 m track, 175/70 SR13 radials on silver sport wheels. A long, low fastback hatch: round headlamps in
// square bezels beside a barred grille, big chrome impact bumpers with black rubber strips standing out on their
// absorbers, a long quarter window sweeping back to the hatch, black SR5 trim and mirrors, wide wraparound tail lamps.
(() => {
  // Its real size: 4.225 m long over the bumpers, 1.59 wide over them (1.58 at the doors), 1.315 high; front overhang
  // 0.83 m and rear 1.025 m, a good part of each the bumpers
  const P = parts(
    // The face: the impact bumper standing out on its absorbers, its black rubber strip and the amber parking lamps,
    // the dark apron under it; the front panel with the round headlamps in square chrome bezels, the barred grille in
    // its surround and the badge; the plate on the bumper
    full('c', 1.93, 2.005, 0.74, 0.3, 0.44), sym('c', 1.74, 1.93, 0.74, 0.795, 0.3, 0.44), full('k', 2.005, 2.015, 0.5, 0.345, 0.395),
    sym('am', 2.005, 2.012, 0.54, 0.7, 0.35, 0.41), sym('k', 1.89, 1.93, 0.42, 0.54, 0.33, 0.41), full('k', 1.84, 1.89, 0.66, 0.2, 0.3),
    nose(1.72, 1.89, 0.79, 0.22, 0.785, 0.44),
    sym('c', 1.89, 1.896, 0.51, 0.74, 0.52, 0.75), sym('hl', 1.896, 1.902, 0.535, 0.715, 0.545, 0.725),
    full('k', 1.89, 1.896, 0.5, 0.53, 0.73), full('c', 1.896, 1.9, 0.5, 0.595, 0.605), full('c', 1.896, 1.9, 0.5, 0.655, 0.665),
    full('c', 1.89, 1.898, 0.51, 0.73, 0.745), full('c', 1.89, 1.898, 0.51, 0.515, 0.53), full('c', 1.9, 1.906, 0.06, 0.6, 0.66),
    full('w', 2.015, 2.018, 0.15, 0.4, 0.55),
    // The fronts of the fenders, the hood over the open arches stepping up to the cowl, the black wells and rounded
    // arch corners, the wraparound side markers
    full('p', 1.555, 1.72, 0.79, 0.22, 0.78), full('p', 1.25, 1.555, 0.79, 0.62, 0.795), full('p', 0.815, 1.25, 0.79, 0.62, 0.82),
    sym('p', 0.815, 1.86, 0.7, 0.79, 0.795, 0.825), full('p', 0.62, 0.815, 0.79, 0.22, 0.84), full('k', 0.52, 0.62, 0.72, 0.84, 0.86),
    full('k', 0.835, 1.535, 0.56, 0.22, 0.62), sym('p', 0.815, 0.875, 0.73, 0.79, 0.52, 0.62), sym('p', 1.495, 1.555, 0.73, 0.79, 0.52, 0.62),
    sym('am', 1.76, 1.86, 0.79, 0.794, 0.58, 0.64),
    // The long doors with black SR5 rockers, the belt molding, the shut lines and handles, the crease along the side
    full('p', -0.815, 0.62, 0.79, 0.22, 0.865), sym('k', -0.815, 0.815, 0.79, 0.796, 0.22, 0.3),
    sym('c', -0.815, 0.53, 0.79, 0.793, 0.855, 0.865), sym('ks', 0.585, 0.59, 0.79, 0.792, 0.3, 0.85), sym('ks', -0.6, -0.595, 0.79, 0.792, 0.3, 0.85),
    sym('k', -0.52, -0.4, 0.79, 0.799, 0.75, 0.77), sym('ks', -2.06, 1.86, 0.79, 0.792, 0.61, 0.62),
    // The rear quarters over the arches, the black wells and arch corners, the tail behind them under the hatch's
    // lower edge; side markers and the fuel filler
    full('p', -1.555, -0.815, 0.79, 0.62, 0.885), full('k', -1.535, -0.835, 0.56, 0.22, 0.62),
    sym('p', -0.875, -0.815, 0.73, 0.79, 0.52, 0.62), sym('p', -1.555, -1.495, 0.73, 0.79, 0.52, 0.62),
    full('p', -2.08, -1.555, 0.79, 0.24, 0.9), full('p', -2.06, -1.85, 0.7, 0.9, 0.925),
    sym('tl', -2.0, -1.92, 0.79, 0.794, 0.62, 0.66), [['c', -1.84, -1.76, 0.79, 0.794, 0.74, 0.81]],
    // The tail: wide lamps at the corners wrapping round the sides, the black garnish between them with the plate and
    // the reversing lamps, the big bumper on its absorbers with the rubber strip, the tailpipe
    sym('tl', -2.085, -2.08, 0.37, 0.79, 0.6, 0.74), sym('tl', -2.07, -1.98, 0.79, 0.795, 0.6, 0.74),
    full('k', -2.083, -2.08, 0.37, 0.58, 0.76), sym('w', -2.086, -2.08, 0.2, 0.34, 0.62, 0.7), full('w', -2.088, -2.08, 0.15, 0.6, 0.75),
    full('c', -2.2, -2.12, 0.74, 0.3, 0.44), sym('c', -2.12, -1.92, 0.74, 0.795, 0.3, 0.44), full('k', -2.21, -2.2, 0.5, 0.345, 0.395),
    sym('k', -2.12, -2.08, 0.42, 0.54, 0.33, 0.41), [['c', -2.2, -2.06, -0.55, -0.49, 0.2, 0.25]],
    // Black SR5 sport mirrors on the doors, the wipers at the cowl
    sym('k', 0.42, 0.5, 0.79, 0.84, 0.87, 0.9), sym('k', 0.38, 0.52, 0.81, 0.89, 0.9, 0.98),
    sym('k', 0.52, 0.56, 0.06, 0.44, 0.86, 0.87),
    // The greenhouse, narrower than the body: the windshield raked in steps, the roof, the A-pillars and the black
    // B-pillar, the long quarter glass narrowing to a point as the roof falls away, then the long sloping hatch glass
    // between the sail panels down to the tail
    full('g', -1.5, 0.55, 0.745, 0.865, 1.0), full('g', -1.18, 0.4, 0.725, 1.0, 1.14), full('g', -0.84, 0.22, 0.7, 1.14, 1.27),
    full('r', -0.82, 0.12, 0.685, 1.27, 1.315),
    sym('r', 0.45, 0.55, 0.735, 0.75, 0.865, 1.0), sym('r', 0.3, 0.4, 0.715, 0.73, 1.0, 1.14), sym('r', 0.12, 0.22, 0.69, 0.705, 1.14, 1.27),
    sym('rk', -0.52, -0.44, 0.74, 0.75, 0.865, 1.0), sym('rk', -0.52, -0.44, 0.72, 0.73, 1.0, 1.14), sym('rk', -0.52, -0.44, 0.695, 0.705, 1.14, 1.27),
    full('g', -1.88, -1.5, 0.7, 0.9, 1.0), full('g', -1.6, -1.18, 0.685, 1.0, 1.14), full('g', -1.2, -0.84, 0.67, 1.14, 1.27),
    sym('r', -1.88, -1.5, 0.64, 0.755, 0.885, 1.0), sym('r', -1.6, -1.18, 0.63, 0.735, 1.0, 1.14), sym('r', -1.2, -0.82, 0.62, 0.71, 1.14, 1.27));
  defineCar('corolla77', {
    car: {
      fuel: 'carb',   // one two-barrel carburetor, no ECU
      short: 'Corolla SR5', year: 1977, drive: 'rear', mass: 1040, r: 0.285, fd: 3.909, gears: [3.587, 2.022, 1.384, 1.0, 0.861], rev: 3.484,
      hp: 75, hpRpm: 5800, peakTq: 113, tqPeak: 3800, idle: 800, redline: 6200, gaugeMax: 8000, wb: 2.37, front: 0.55, cyl: 4, inertia: 3.5,
      grip: [0.85, 0.85], balance: 0.78, eyeH: 1.03, paint: '#a5321f', lowFrac: 0.7, cgH: 0.5, dragMul: 1.45,
      engine: '2T-C 1.6 pushrod four, hemispherical chambers, one two-barrel, smog-era: 75 hp at 5,800 rpm, 113 Nm at 3,800 rpm',
      note: 'Soft, willing and easy to slide on its live axle. The five-speed keeps the little 1.6 in its sweet spot',
      blurb: 'A 1977 Corolla SR5 Liftback: the long fastback hatch, the 2T-C 1.6, a five-speed with overdrive, black SR5 trim, big chrome five-mph bumpers and rear drive on 13-inch radials.',
      dims: {len: 4.225, wid: 1.59, hgt: 1.315},
      shape: {track: 0.65, tw: 0.087, hub: '#b0b2ae', axles: [-1.185, 1.185], parts: P},
      // Its cab: the model's parts with one windshield pane in place of the stepped glass (the hatch glass kept)
      cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < 0).concat([['g', -1.5, 0.55, -0.745, 0.745, 0.865, 1.27]])},
      ix: {dash: '#1b1b1d', trim: '#2a2a2c', hoodY: 0.64, long: true, wheel: 3, cluster: 'pod'},
      // The smooth body: long and low, the plan rounded off at the corners, the shoulder rising a little toward the
      // tail; the greenhouse with a raked windshield, the roof peaking over the front seats and falling in one long line
      // down the hatch glass to the short tail, the quarter glass's rear edge sweeping back along it, a black B-pillar.
      // The impact bumpers stand off the body on their absorbers; black SR5 rockers and mirrors
      smooth: {
        W: 0.79, nose: [1.72, 1.89, 4], tail: [-1.9, -2.08, 3.5], arch: [0.34, 0.28], rt: 0.055, rb: 0.04, bulge: 0.03,
        zs: [[-2.08, 0.88], [-2.0, 0.9], [-1.88, 0.905], [-1.55, 0.895], [-0.82, 0.875], [0.6, 0.862], [0.8, 0.836], [1.3, 0.812], [1.8, 0.792], [1.89, 0.775]],
        zb: [[-2.08, 0.32], [-2.0, 0.25], [1.8, 0.22], [1.89, 0.26]],
        cr: [[-2.08, 0], [-2.0, 0.01], [-1.92, 0], [0.6, 0], [0.7, 0.015], [1.8, 0.015], [1.89, 0]],
        gh: {
          zr: [[-1.95, 0.912], [-1.88, 0.93], [-1.6, 1.0], [-1.2, 1.13], [-0.95, 1.22], [-0.8, 1.265], [-0.6, 1.302], [-0.3, 1.315], [0.0, 1.31],
            [0.12, 1.28], [0.25, 1.2], [0.4, 1.08], [0.52, 0.95], [0.58, 0.866]],
          Wb: 0.75, Wt: 0.665, ws: [0.08, 0.05], rw: [-0.78, -0.81], side: [0.53, -1.55, 2.2, 0.885], pillars: [[-0.52, -0.44, 'trim']]},
        decals: [
          ['nose', -0.5, 0.5, 0.53, 0.73, 'trim'], ['nose', -0.5, 0.5, 0.595, 0.605, 'chrome', {off: 0.004}], ['nose', -0.5, 0.5, 0.655, 0.665, 'chrome', {off: 0.004}],
          ['nose', -0.51, 0.51, 0.73, 0.745, 'chrome'], ['nose', -0.51, 0.51, 0.515, 0.53, 'chrome'], ['nose', 0.51, 0.75, 0.52, 0.75, 'chrome'],
          ['nose', -0.03, 0.03, 0.6, 0.66, 'chrome', {off: 0.006}],                                          // grille, bars, surround, lamp bezels, badge
          ['side', 1.76, 1.86, 0.58, 0.64, 'amber'], ['side', -2.0, -1.92, 0.62, 0.66, 'red'],                // side markers
          ['side', -0.815, 0.815, 0.22, 0.3, 'trim'], ['side', -0.815, 0.53, 0.855, 0.863, 'chrome'], ['side', -2.06, 1.86, 0.61, 0.617, 'seam'],
          ['side', 0.585, 0.592, 0.3, 0.85, 'seam'], ['side', -0.6, -0.593, 0.3, 0.85, 'seam'], ['side', -0.52, -0.4, 0.75, 0.77, 'trim', {off: 0.006}],
          ['side', -1.84, -1.76, 0.74, 0.81, 'chrome', {s: 1}],                                              // the fuel filler
          ['tail', 0.37, 0.9, 0.6, 0.74, 'red'], ['tail', -0.37, 0.37, 0.58, 0.76, 'trim'], ['tail', 0.2, 0.34, 0.62, 0.7, 'clear', {off: 0.005}],
          ['tail', -0.15, 0.15, 0.6, 0.75, 'plate', {off: 0.006}], ['tail', -0.75, 0.75, 0.86, 0.868, 'seam'],
          ['top', 0.62, 1.84, 0.695, 0.702, 'seam'], ['top', 0.52, 0.62, -0.72, 0.72, 'trim']],
        parts: [
          ['round', 1.92, 2.005, -0.74, 0.74, 0.3, 0.44, 'chrome', {rr: 0.04}], ['round', 1.74, 1.95, 0.7, 0.795, 0.3, 0.44, 'chrome', {rr: 0.03}],
          ['box', 2.0, 2.015, -0.5, 0.5, 0.345, 0.395, 'rubber'], ['box', 1.86, 1.93, 0.42, 0.54, 0.33, 0.41, 'trim'],
          ['box', 2.0, 2.012, 0.54, 0.7, 0.35, 0.41, 'amber'], ['box', 2.013, 2.018, -0.15, 0.15, 0.4, 0.55, 'plate'],   // front bumper, strip, absorbers, lamps, plate
          ['round', -2.2, -2.11, -0.74, 0.74, 0.3, 0.44, 'chrome', {rr: 0.04}], ['round', -2.14, -1.92, 0.7, 0.795, 0.3, 0.44, 'chrome', {rr: 0.03}],
          ['box', -2.21, -2.195, -0.5, 0.5, 0.345, 0.395, 'rubber'], ['box', -2.12, -2.06, 0.42, 0.54, 0.33, 0.41, 'trim'],   // rear bumper
          ['cyl', 1.82, 1.902, 0.535, 0.715, 0.545, 0.725, 'lens', {axis: 'u', lens: 1}],                     // round headlamps
          ['round', 0.38, 0.52, 0.81, 0.89, 0.9, 0.98, 'trim', {rr: 0.03}], ['box', 0.42, 0.5, 0.76, 0.84, 0.865, 0.9, 'trim'],   // mirrors
          ['box', 0.52, 0.56, 0.06, 0.44, 0.86, 0.87, 'trim'],                                                 // wipers
          ['cyl', -2.2, -2.06, -0.55, -0.49, 0.2, 0.25, 'chrome', {axis: 'u'}]],                              // the tailpipe
        wheel: {style: 'steel', hub: '#b0b2ae'}}
    },
    roster: {tier: 1, name: 'Toyota Corolla SR5 Liftback (E30)', price: 3800, years: [1976, 1979]},
    family: 'Toyota Corolla', gen: 'E30 (1974-79)',
    engine: ['Toyota 2T-C 1.6 pushrod four (smog)', 115], maker: 'toyota', engineCost: 700,
    swaps: ['corolla72', 'ae86', 'celica'], swapInto: ['corolla68'],
    sound: ['sohc', {pk1: [118, 7], lope: 0.12, rasp: 0.4}],
    autoBox: {gears: [2.45, 1.45, 1.0], name: 'A40 three-speed automatic'}
  });
})();
