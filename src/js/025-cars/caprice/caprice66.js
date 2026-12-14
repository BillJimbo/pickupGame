// Chevrolet Caprice, three generations: the 1966 big-block, the 1977-90 box, and the 1994-96 LT1 police car
// The 1966 Caprice Custom Coupe: the two-door hardtop with the formal roof, on the 1965-70 full-size Chevrolet. 5.415 m
// long, 2.02 wide, 1.38 high, 3.02 m (119 in) between the axles, 1.59 m track, 8.25-14 tires on full wheel covers. The
// 1966 face: quad round headlamps side by side at the ends of a full-width grille of fine horizontal bars, the fender
// tips standing a little proud of it, a straight chrome bumper with the parking lamps in it; a long flat hood, slab
// sides with a sharp shoulder crease running stem to stern over a slight hip at the rear wheel, bright rocker and
// wheel-lip moldings, the pillarless door and quarter glass, the formal roof's broad vinyl-covered C-pillars round a
// small, near-upright rear window, a long deck and three-section tail lamps across the rear panel
CARS.caprice66 = rosterCar('caprice66', {
  fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
  short: 'Caprice', year: 1966, drive: 'rear', mass: 1800, r: 0.36, fd: 3.31, gears: [2.52, 1.88, 1.46, 1.0], rev: 2.59, gate: 'p4',
  hp: 325, hpRpm: 4800, peakTq: 556, tqPeak: 3200, idle: 650, redline: 5200, gaugeMax: 6000, wb: 3.02, front: 0.56, cyl: 8, inertia: 3,
  grip: [0.77, 0.77], eyeH: 1.14, eyeHor: 0.45, paint: '#2a4f6e', lowFrac: 0.72, idleTq: 0.35, dragMul: 1.15,
  engine: '396 V8 (L35): 325 hp at 4,800 rpm, 556 Nm at 3,200 rpm (gross)', note: 'Two tons of sofa with a big-block and a four-speed. Brake early',
  blurb: 'A 1966 Caprice: the top Chevy of its day, a formal roof, acres of chrome and a 396 big-block with a rare floor four-speed.',
  dims: {len: 5.415, wid: 2.022, hgt: 1.384},
  // Its real size: 5.415 m long, 2.022 wide, 1.384 high, axles 3.02 m apart (0.99 m overhang in front, 1.40 behind),
  // 1.59 m track, 8.25-14 tires (the rolling radius is kept at 0.36)
  shape: {track: 0.794, tw: 0.105, hub: '#c4c5c0', axles: [-1.51, 1.51], parts: parts(
    // The straight chrome bumper (a middle and two corners wrapping back to the wheels) with the parking lamps set in
    // it, the dark pan under it
    full('c', 2.42, 2.505, 0.62, 0.31, 0.52), sym('c', 2.34, 2.47, 0.62, 0.97, 0.31, 0.52), sym('c', 2.1, 2.34, 0.95, 1.0, 0.32, 0.5),
    sym('am', 2.47, 2.476, 0.66, 0.86, 0.38, 0.45), full('k', 2.3, 2.44, 0.85, 0.24, 0.31),
    // The face: the full-width grille of fine bars between chrome moldings, the quad headlamps in their bezels at its
    // ends, the badge in the middle and the fender tips standing a little proud
    nose(1.95, 2.4, 1.0, 0.52, 0.8), full('k', 2.4, 2.41, 0.56, 0.54, 0.78),
    full('c', 2.41, 2.414, 0.56, 0.6, 0.607), full('c', 2.41, 2.414, 0.56, 0.645, 0.665), full('c', 2.41, 2.414, 0.56, 0.705, 0.712),
    full('c', 2.4, 2.425, 0.97, 0.78, 0.8), full('c', 2.4, 2.42, 0.97, 0.52, 0.54), full('c', 2.414, 2.42, 0.07, 0.625, 0.685),
    sym('c', 2.4, 2.412, 0.56, 0.96, 0.57, 0.76),
    sym('hl', 2.412, 2.42, 0.59, 0.735, 0.595, 0.74), sym('hl', 2.412, 2.42, 0.8, 0.945, 0.595, 0.74),
    sym('p', 2.4, 2.44, 0.965, 1.0, 0.54, 0.8),
    // The long flat hood over the front wheels to the cowl, the fenders' sharp shoulder over the open arches with
    // their bright lip moldings, the black wheel wells
    full('p', 1.95, 2.4, 1.0, 0.8, 0.84), full('p', 1.95, 2.34, 1.0, 0.27, 0.52),
    full('p', 1.07, 1.95, 1.005, 0.78, 0.865), full('p', 0.5, 1.07, 1.005, 0.27, 0.885), full('p', 0.5, 1.95, 0.9, 0.865, 0.885),
    full('k', 0.44, 0.56, 0.86, 0.885, 0.9),
    sym('p', 1.85, 1.95, 0.96, 1.005, 0.62, 0.78), sym('p', 1.07, 1.17, 0.96, 1.005, 0.62, 0.78),
    sym('c', 1.17, 1.85, 1.0, 1.008, 0.775, 0.785), sym('c', 1.07, 1.08, 1.0, 1.008, 0.32, 0.62), sym('c', 1.94, 1.95, 1.0, 1.008, 0.32, 0.62),
    full('k', 1.09, 1.93, 0.68, 0.3, 0.78),
    // The long hardtop door to the belt, its seams and chrome handle, the bright rocker molding, the 396 badge
    full('p', -1.07, 0.5, 1.005, 0.27, 0.9),
    sym('k', 0.47, 0.476, 1.005, 1.008, 0.34, 0.885), sym('k', -0.956, -0.95, 1.005, 1.008, 0.34, 0.9),
    sym('c', -0.9, -0.76, 1.005, 1.012, 0.8, 0.83),
    sym('c', -1.07, 1.07, 1.005, 1.011, 0.27, 0.35), sym('c', 0.62, 0.84, 1.005, 1.01, 0.6, 0.64),
    // The rear quarters over the open arches, the shoulder kicking up a little over the wheel, the wells, the deck
    full('p', -1.95, -1.07, 1.005, 0.76, 0.93), full('k', -1.93, -1.09, 0.68, 0.3, 0.76),
    sym('p', -1.17, -1.07, 0.96, 1.005, 0.62, 0.76), sym('p', -1.95, -1.85, 0.96, 1.005, 0.62, 0.76),
    sym('c', -1.85, -1.17, 1.0, 1.008, 0.755, 0.765), sym('c', -1.08, -1.07, 1.0, 1.008, 0.32, 0.62), sym('c', -1.95, -1.94, 1.0, 1.008, 0.32, 0.62),
    full('p', -2.84, -1.95, 1.005, 0.27, 0.92), full('p', -2.8, -1.66, 0.94, 0.92, 0.94),
    sym('c', -2.7, -2.0, 1.005, 1.01, 0.33, 0.36),
    // The rear panel: the chrome cove holding three-section tail lamps on each side, the inner ones with the
    // reversing lamps, the outer ones wrapping round onto the quarters
    full('c', -2.845, -2.84, 0.99, 0.62, 0.8),
    sym('tl', -2.85, -2.845, 0.42, 0.56, 0.65, 0.77), sym('tl', -2.85, -2.845, 0.6, 0.76, 0.65, 0.77), sym('tl', -2.85, -2.845, 0.8, 0.97, 0.65, 0.77),
    sym('w', -2.852, -2.845, 0.3, 0.4, 0.66, 0.76), sym('tl', -2.84, -2.74, 1.005, 1.01, 0.66, 0.76),
    full('tr', -2.848, -2.845, 0.28, 0.65, 0.77),
    // The heavy rear bumper with the plate in its middle, the pan under it and the twin tailpipes of the big-block
    full('c', -2.915, -2.84, 0.7, 0.3, 0.54), sym('c', -2.89, -2.76, 0.7, 0.98, 0.3, 0.54), sym('c', -2.78, -2.5, 0.96, 1.0, 0.32, 0.52),
    full('w', -2.92, -2.915, 0.155, 0.34, 0.49), full('k', -2.86, -2.7, 0.85, 0.24, 0.3),
    sym('c', -2.9, -2.72, 0.45, 0.53, 0.21, 0.27),
    // The driver's chrome mirror on the door
    [['c', 0.3, 0.42, -1.1, -1.005, 0.93, 1.0], ['c', 0.34, 0.38, -1.03, -0.93, 0.88, 0.93]],
    // The greenhouse, much narrower than the body: the windshield raked back in steps with paint A-pillars, the
    // pillarless door and quarter glass, the vinyl roof reaching forward to the header
    full('g', -1.0, 0.52, 0.88, 0.9, 1.04), full('g', -1.0, 0.3, 0.84, 1.04, 1.18), full('g', -1.0, 0.08, 0.79, 1.18, 1.32),
    full('rk', -1.42, 0.12, 0.75, 1.32, 1.384),
    sym('r', 0.44, 0.52, 0.86, 0.885, 0.9, 1.04), sym('r', 0.22, 0.3, 0.82, 0.845, 1.04, 1.18), sym('r', 0.0, 0.08, 0.77, 0.795, 1.18, 1.32),
    full('g', -1.34, -1.0, 0.86, 0.9, 1.1), full('g', -1.24, -1.0, 0.82, 1.1, 1.26),
    sym('c', -1.68, 0.5, 0.88, 0.895, 0.895, 0.905),
    // The formal roof's broad C-pillars in vinyl, stepping in toward the top, round the small near-upright rear window
    full('g', -1.66, -1.52, 0.64, 0.93, 1.1), full('g', -1.56, -1.4, 0.62, 1.1, 1.26), full('g', -1.48, -1.38, 0.6, 1.26, 1.32),
    sym('rk', -1.7, -1.34, 0.64, 0.87, 0.92, 1.1), sym('rk', -1.58, -1.24, 0.62, 0.83, 1.1, 1.26), sym('rk', -1.48, -1.0, 0.6, 0.78, 1.26, 1.32),
    sym('c', -1.71, -1.69, 0.64, 0.875, 0.92, 0.935))},
  // The long, flat-topped dash of the day with a strip speedometer in a square hood, a thin two-spoke wheel (drawn as
  // the four-spoke) and the long hood ahead
  ix: {dash: '#1c2430', trim: '#2a3340', hoodY: 0.6, long: true, wheel: 4, cluster: 'box'},
  // The smooth body: long and low, slab-sided, the sharp shoulder running straight from the fender tips to the tail with
  // a slight hip over the rear wheel, a flat hood and a long flat deck, the narrow greenhouse with the formal roof and
  // its near-upright rear window. Grille, quad lamps, tail lamps, moldings and seams are patches; the chrome bumpers,
  // the mirror and tailpipes are parts; full chrome wheel covers
  smooth: {
    W: 1.011, nose: [2.2, 2.44, 4.5], tail: [-2.6, -2.85, 5], arch: [0.43, 0.36], track: 0.794, bulge: 0.02,
    zs: [[-2.85, 0.9], [-2.8, 0.925], [-2.3, 0.93], [-1.6, 0.935], [-1.4, 0.93], [-1.0, 0.905], [0.5, 0.895], [0.6, 0.875], [1.2, 0.86],
      [2.0, 0.84], [2.35, 0.83], [2.44, 0.8]],                                                             // the shoulder: deck, belt, fender tops
    cr: [[-2.85, 0], [-2.7, 0.012], [-1.75, 0.012], [-1.66, 0], [0.5, 0], [0.62, 0.012], [2.3, 0.012], [2.44, 0]],   // crown of the deck and hood
    zb: [[-2.85, 0.3], [-2.78, 0.27], [-2.0, 0.26], [2.0, 0.26], [2.34, 0.27], [2.44, 0.5]],
    rt: [[-2.85, 0.05], [-1.7, 0.035], [0.5, 0.035], [2.44, 0.04]], rb: 0.05,
    gh: {
      zr: [[-1.72, 0.935], [-1.68, 0.96], [-1.6, 1.1], [-1.5, 1.26], [-1.42, 1.33], [-1.2, 1.375], [-0.6, 1.384], [-0.1, 1.38],
        [0.1, 1.35], [0.25, 1.22], [0.4, 1.06], [0.52, 0.91]],                                             // the greenhouse's top line
      Wb: [[-1.72, 0.82], [-1.3, 0.87], [0.3, 0.88], [0.52, 0.86]], Wt: [[-1.72, 0.62], [-1.3, 0.72], [-0.4, 0.75], [0.1, 0.74], [0.52, 0.7]],
      ws: [0.16, 0.13], rw: [-1.36, -1.39], side: [0.46, -1.34, 0.3, 0.92], pillars: [[-1.01, -0.99, 'chrome']], mat: 'cloth', edge: 3},
    decals: [
      ['side', -2.84, 2.42, 0.858, 0.866, 'chrome', {off: 0.004}],                                         // the shoulder crease's bright edge
      ['side', -1.07, 1.07, 0.27, 0.35, 'chrome'], ['side', -2.7, -2.0, 0.33, 0.36, 'chrome'],             // rocker moldings
      ['side', 0.468, 0.476, 0.34, 0.885, 'seam'], ['side', -0.956, -0.948, 0.34, 0.9, 'seam'],             // door shut lines
      ['side', -0.9, -0.76, 0.8, 0.83, 'chrome', {off: 0.005}], ['side', 0.62, 0.84, 0.6, 0.64, 'chrome'],   // door handle, 396 badge
      ['side', -2.84, -2.74, 0.66, 0.76, 'red'],                                                            // the tail lamps wrapping round
      ['nose', -0.56, 0.56, 0.54, 0.78, 'trim'], ['nose', 0.56, 0.97, 0.57, 0.76, 'chrome'], ['nose', -0.56, 0.56, 0.6, 0.607, 'chrome'], ['nose', -0.56, 0.56, 0.645, 0.665, 'chrome'],
      ['nose', -0.56, 0.56, 0.705, 0.712, 'chrome'], ['nose', -0.98, 0.98, 0.78, 0.8, 'chrome'],            // the grille and its moldings
      ['nose', 0.59, 0.735, 0.595, 0.74, 'lens', {lens: 1, off: 0.006}], ['nose', 0.8, 0.945, 0.595, 0.74, 'lens', {lens: 1, off: 0.006}],   // quad headlamps
      ['nose', -0.07, 0.07, 0.625, 0.685, 'chrome', {off: 0.005}],                                          // the badge
      ['tail', -0.99, 0.99, 0.62, 0.8, 'chrome'], ['tail', 0.42, 0.56, 0.65, 0.77, 'red', {off: 0.004}],
      ['tail', 0.6, 0.76, 0.65, 0.77, 'red', {off: 0.004}], ['tail', 0.8, 0.98, 0.65, 0.77, 'red', {off: 0.004}],
      ['tail', 0.3, 0.4, 0.66, 0.76, 'clear', {off: 0.004}], ['tail', -0.28, 0.28, 0.65, 0.77, 'dred', {off: 0.004}],   // the tail-lamp cove
      ['top', 0.5, 2.3, 0.9, 0.906, 'seam'], ['top', 0.44, 0.56, -0.86, 0.86, 'trim'],                     // hood shut lines, the cowl
      ['top', -2.78, -1.74, 0.9, 0.906, 'seam'], ['top', -1.745, -1.737, -0.9, 0.9, 'seam']],               // the deck lid
    parts: [
      ['round', 2.42, 2.505, -0.62, 0.62, 0.31, 0.52, 'chrome', {rr: 0.03}], ['round', 2.34, 2.47, 0.62, 0.98, 0.31, 0.52, 'chrome', {rr: 0.03}],
      ['round', 2.1, 2.36, 0.95, 1.01, 0.32, 0.5, 'chrome', {rr: 0.02}], ['box', 2.47, 2.476, 0.66, 0.86, 0.38, 0.45, 'amber'],   // front bumper, parking lamps
      ['round', -2.915, -2.82, -0.7, 0.7, 0.3, 0.54, 'chrome', {rr: 0.03}], ['round', -2.89, -2.76, 0.7, 0.98, 0.3, 0.54, 'chrome', {rr: 0.03}],
      ['round', -2.78, -2.5, 0.95, 1.01, 0.32, 0.52, 'chrome', {rr: 0.02}], ['box', -2.922, -2.915, -0.155, 0.155, 0.34, 0.49, 'plate'],   // rear bumper, plate
      ['round', 0.3, 0.42, -1.1, -1.0, 0.93, 1.0, 'chrome', {rr: 0.03, one: 1}], ['box', 0.34, 0.38, -1.03, -0.9, 0.87, 0.93, 'chrome', {one: 1}],   // the driver's mirror and its stem
      ['cyl', -2.9, -2.72, 0.45, 0.53, 0.21, 0.27, 'chrome', {axis: 'u'}]],                                // twin tailpipes
    wheel: {style: 'cover', hub: '#c4c5c0'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.caprice66.cab3d = {parts: CARS.caprice66.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.0, 0.52, -0.88, 0.88, 0.9, 1.32]])};
