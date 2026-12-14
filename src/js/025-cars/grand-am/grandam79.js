// The second Grand Am, the downsized A-body (1978-80), here a 1979 coupe: the 301 V8 with the four-speed, about
// 1,500 kg. 5.12 m long, 1.84 wide, 1.36 high, 2.746 m (108.1 in) between the axles, 1.48 m track, 205/70R15 radials on
// Rally II wheels. A crisp notchback: the soft body-color Endura nose with a split grille of fine vertical bars, two
// rectangular headlamps a side, the parking lamps in the bumper; straight fender lines, framed door glass with a
// small fixed quarter window behind the black pillar, a broad C-pillar round a fairly upright rear window, a long
// deck; two-tone paint with the lower body in charcoal, wide tail lamps and a chrome rear bumper with a rubber strip
(() => {
  // Its real size: 5.12 m long, 1.84 wide, 1.36 high; front overhang 1.04 m, rear 1.34
  const P = parts(
    // The Endura bumper, body color, with its black rubber strip, the amber parking lamps, the plate and the dark
    // apron under it
    nose(2.22, 2.4, 0.88, 0.26, 0.48, 0.44), sym('p', 2.12, 2.36, 0.88, 0.915, 0.26, 0.48),
    full('k', 2.4, 2.41, 0.86, 0.36, 0.41), sym('am', 2.4, 2.406, 0.5, 0.72, 0.28, 0.345), full('w', 2.41, 2.414, 0.15, 0.25, 0.355),
    full('k', 2.1, 2.34, 0.8, 0.18, 0.26),
    // The face: the body-color divider with the badge, the split grille's black openings with fine bright bars and
    // surrounds, two rectangular headlamps a side in bright bezels
    nose(2.2, 2.33, 0.9, 0.48, 0.8, 0.44), full('p', 2.33, 2.39, 0.04, 0.48, 0.79), full('c', 2.39, 2.395, 0.025, 0.62, 0.7),
    full('k', 2.32, 2.33, 0.38, 0.5, 0.75), sym('k', 2.33, 2.37, 0.04, 0.37, 0.51, 0.74), sym('c', 2.33, 2.375, 0.04, 0.38, 0.74, 0.752), sym('c', 2.33, 2.375, 0.04, 0.38, 0.498, 0.51),
    sym('c', 2.364, 2.372, 0.11, 0.12, 0.51, 0.74), sym('c', 2.364, 2.372, 0.19, 0.2, 0.51, 0.74), sym('c', 2.364, 2.372, 0.27, 0.28, 0.51, 0.74),
    sym('c', 2.33, 2.362, 0.39, 0.81, 0.565, 0.715), sym('hl', 2.362, 2.372, 0.405, 0.585, 0.58, 0.7), sym('hl', 2.357, 2.367, 0.605, 0.795, 0.58, 0.7),
    // The fronts of the fenders, the hood over the open arches stepping up to the black cowl and the wipers, the
    // wells and rounded arch corners, the amber side markers
    full('p', 1.8, 2.2, 0.915, 0.26, 0.8), full('p', 1.37, 1.8, 0.92, 0.78, 0.825), full('p', 0.86, 1.37, 0.92, 0.78, 0.855),
    full('k', 0.78, 0.86, 0.84, 0.84, 0.865), sym('k', 0.82, 0.84, 0.05, 0.45, 0.865, 0.875),
    full('k', 0.98, 1.76, 0.62, 0.3, 0.78), sym('p', 0.92, 0.99, 0.85, 0.92, 0.6, 0.78), sym('p', 1.75, 1.82, 0.85, 0.915, 0.6, 0.78),
    sym('am', 1.95, 2.08, 0.915, 0.92, 0.5, 0.56),
    // The doors with the black rockers, the pinstripe over the two-tone line, the shut lines and the handles
    full('p', -0.4, 0.97, 0.92, 0.25, 0.86), sym('k', -0.96, 0.96, 0.89, 0.92, 0.22, 0.27), sym('ks', -2.6, -1.785, 0.92, 0.923, 0.495, 0.505), sym('ks', -0.955, 0.955, 0.92, 0.923, 0.495, 0.505), sym('ks', 1.785, 2.3, 0.92, 0.923, 0.495, 0.505),
    sym('ks', 0.9, 0.906, 0.92, 0.923, 0.28, 0.85), sym('ks', -0.4, -0.394, 0.92, 0.923, 0.28, 0.86), sym('c', -0.34, -0.22, 0.92, 0.927, 0.76, 0.785),
    // The rear quarters over the arches, the wells and arch corners, the long deck, the red side markers
    full('p', -0.96, -0.4, 0.92, 0.25, 0.87), full('p', -1.78, -0.96, 0.92, 0.78, 0.88), full('p', -2.58, -1.78, 0.915, 0.26, 0.88),
    full('k', -1.76, -0.98, 0.62, 0.3, 0.78), sym('p', -0.99, -0.92, 0.85, 0.92, 0.6, 0.78), sym('p', -1.82, -1.75, 0.85, 0.915, 0.6, 0.78),
    full('p', -2.58, -1.3, 0.88, 0.88, 0.905), sym('tl', -2.5, -2.38, 0.915, 0.92, 0.55, 0.6),
    // The tail: wide lamps with a dark middle panel and the reversing lamps, the chrome bumper wrapping round the
    // corners with its rubber strip and the plate, the tailpipe
    full('p', -2.62, -2.58, 0.9, 0.48, 0.87), sym('tl', -2.63, -2.62, 0.3, 0.86, 0.58, 0.76), full('tr', -2.625, -2.62, 0.3, 0.58, 0.76),
    sym('w', -2.632, -2.62, 0.18, 0.28, 0.6, 0.7), full('c', -2.636, -2.625, 0.03, 0.66, 0.7), sym('c', -2.626, -2.62, 0.3, 0.86, 0.766, 0.774),
    full('c', -2.705, -2.6, 0.86, 0.28, 0.48), sym('c', -2.66, -2.5, 0.86, 0.92, 0.28, 0.48), sym('k', -2.71, -2.705, 0.18, 0.7, 0.36, 0.41),
    full('w', -2.709, -2.705, 0.155, 0.3, 0.45), full('k', -2.6, -2.4, 0.8, 0.2, 0.28), [['c', -2.71, -2.6, -0.62, -0.54, 0.2, 0.26]],
    // Body-color sport mirrors on black stalks
    sym('k', 0.62, 0.68, 0.92, 0.95, 0.86, 0.89), sym('p', 0.58, 0.72, 0.94, 1.01, 0.89, 0.96),
    // The greenhouse, narrower than the body: the windshield raked in steps, the roof with its drip moldings, the
    // A-pillars, the black pillar behind the framed door glass, the small quarter window, then the rear window
    // between the broad C-pillars down to the deck
    full('g', -1.0, 0.86, 0.86, 0.86, 1.0), full('g', -0.92, 0.68, 0.82, 1.0, 1.15), full('g', -0.86, 0.48, 0.76, 1.15, 1.3),
    full('r', -0.85, 0.4, 0.72, 1.3, 1.36), sym('c', -0.85, 0.4, 0.72, 0.726, 1.29, 1.31),
    sym('r', 0.76, 0.86, 0.85, 0.865, 0.86, 1.0), sym('r', 0.58, 0.68, 0.81, 0.825, 1.0, 1.15), sym('r', 0.4, 0.48, 0.75, 0.765, 1.15, 1.3),
    sym('rk', -0.4, -0.34, 0.855, 0.865, 0.86, 1.0), sym('rk', -0.4, -0.34, 0.815, 0.825, 1.0, 1.15), sym('rk', -0.4, -0.34, 0.755, 0.765, 1.15, 1.3),
    full('g', -1.32, -1.0, 0.64, 0.88, 1.02), full('g', -1.16, -0.92, 0.62, 1.02, 1.16), full('g', -1.0, -0.86, 0.6, 1.16, 1.3),
    sym('r', -1.32, -1.0, 0.64, 0.865, 0.86, 1.02), sym('r', -1.16, -0.92, 0.62, 0.825, 1.02, 1.16), sym('r', -1.0, -0.86, 0.6, 0.765, 1.16, 1.3));
  CARS.grandam79 = rosterCar('grandam79', {
    fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
    short: 'Grand Am 301', year: 1979, drive: 'rear', mass: 1500, r: 0.34, fd: 3.08, gears: [3.11, 2.2, 1.47, 1.0], rev: 3.11, gate: 'p4',
    hp: 140, hpRpm: 3600, peakTq: 319, tqPeak: 2000, idle: 650, redline: 4800, gaugeMax: 6000, wb: 2.74, front: 0.56, cyl: 8, inertia: 3,
    grip: [0.83, 0.83], eyeH: 1.08, eyeHor: 0.45, paint: '#5e6a73', lowFrac: 0.78, idleTq: 0.4,
    engine: 'Pontiac 301 V8: 140 hp at 3,600 rpm, 319 Nm at 2,000 rpm', note: 'Malaise era. All the torque is down low and it is gone by 4,000',
    blurb: 'A 1979 Grand Am coupe: downsized, two-tone, a soft nose and the thrifty 301 V8 with a four-speed.',
    dims: {len: 5.12, wid: 1.84, hgt: 1.36},
    shape: {track: 0.74, tw: 0.105, hub: '#9fa19c', axles: [-1.37, 1.37], parts: P},
    // Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.5).concat([['g', -1.0, 0.86, -0.86, 0.86, 0.86, 1.3]])},
    ix: {dash: '#1d1d20', trim: '#2a2a2e', hoodY: 0.61, long: true, wheel: 4, cluster: 'box'},
    // The smooth body: a square-cut notchback, the plan nearly flat across the soft nose and the tail with rounded
    // corners, a straight shoulder; the greenhouse with a raked windshield, a flat roof and a fairly upright rear
    // window between broad C-pillars, the small quarter window. The lower body is the charcoal second color under a
    // pinstripe; split grille, rectangular headlamps, wide tail lamps and a chrome rear bumper
    smooth: {
      W: 0.92, nose: [2.25, 2.41, 2.1], tail: [-2.47, -2.63, 2.2], arch: [0.41, 0.37], rt: 0.05, rb: 0.04, bulge: 0.025,
      zs: [[-2.63, 0.84], [-2.56, 0.875], [-2.2, 0.888], [-1.3, 0.882], [-0.4, 0.866], [0.86, 0.852], [1.3, 0.83], [1.9, 0.808], [2.3, 0.798],
        [2.38, 0.785], [2.41, 0.76]],
      zb: [[-2.63, 0.48], [-2.58, 0.28], [-2.3, 0.25], [1.9, 0.24], [2.3, 0.26], [2.41, 0.3]],
      cr: [[-2.63, 0], [-2.5, 0.01], [-1.4, 0.01], [-1.3, 0], [0.86, 0], [0.95, 0.018], [2.25, 0.015], [2.4, 0]],
      gh: {
        zr: [[-1.36, 0.885], [-1.3, 0.92], [-1.15, 1.04], [-1.0, 1.17], [-0.9, 1.26], [-0.8, 1.32], [-0.6, 1.352], [-0.2, 1.36], [0.2, 1.355],
          [0.35, 1.32], [0.5, 1.24], [0.65, 1.12], [0.78, 0.99], [0.86, 0.9], [0.9, 0.853]],
        Wb: [[-1.36, 0.83], [-1.0, 0.86], [0.7, 0.86], [0.9, 0.82]], Wt: [[-1.36, 0.69], [-0.9, 0.735], [0.3, 0.745], [0.9, 0.7]],
        ws: [0.3, 0.27], rw: [-0.84, -0.87], side: [0.86, -1.0, 0.33, 0.885], pillars: [[-0.4, -0.34, 'trim']], belt: 0.68},
      mats: {paint2: '#3b3f44'},
      decals: [
        ['side', -2.6, -1.785, 0.25, 0.5, 'paint2'], ['side', -0.955, 0.955, 0.25, 0.5, 'paint2'], ['side', 1.785, 2.3, 0.25, 0.5, 'paint2'],
        ['side', -2.6, -1.785, 0.495, 0.505, 'chrome', {off: 0.004}], ['side', -0.955, 0.955, 0.495, 0.505, 'chrome', {off: 0.004}], ['side', 1.785, 2.3, 0.495, 0.505, 'chrome', {off: 0.004}],                                           // the charcoal lower body and its pinstripe
        ['nose', 0.04, 0.37, 0.51, 0.74, 'trim'], ['nose', 0.04, 0.38, 0.74, 0.752, 'chrome', {off: 0.004}], ['nose', 0.04, 0.38, 0.498, 0.51, 'chrome', {off: 0.004}],
        ['nose', 0.11, 0.12, 0.51, 0.74, 'chrome', {off: 0.005}], ['nose', 0.19, 0.2, 0.51, 0.74, 'chrome', {off: 0.005}],
        ['nose', 0.27, 0.28, 0.51, 0.74, 'chrome', {off: 0.005}],                                         // the split grille
        ['nose', 0.39, 0.82, 0.565, 0.715, 'chrome'], ['nose', 0.405, 0.585, 0.58, 0.7, 'lens', {lens: 1, off: 0.005}],
        ['nose', 0.605, 0.795, 0.58, 0.7, 'lens', {lens: 1, off: 0.005}],                                      // the headlamps in their bezels
        ['nose', 0.5, 0.72, 0.28, 0.345, 'amber'], ['nose', -0.15, 0.15, 0.25, 0.355, 'plate', {off: 0.006}], ['nose', -0.9, 0.9, 0.48, 0.486, 'seam'],
        ['nose', -0.88, 0.88, 0.36, 0.41, 'rubber', {off: 0.008}],                                            // bumper strip, parking lamps, plate
        ['side', 1.95, 2.08, 0.5, 0.56, 'amber'], ['side', -2.5, -2.38, 0.55, 0.6, 'red'],                   // side markers
        ['side', -0.96, 0.96, 0.22, 0.27, 'trim'], ['side', 0.9, 0.907, 0.28, 0.85, 'seam'], ['side', -0.401, -0.394, 0.28, 0.86, 'seam'],
        ['side', -0.34, -0.22, 0.76, 0.785, 'chrome', {off: 0.006}],                                          // rockers, door shuts, handles
        ['tail', 0.3, 0.86, 0.58, 0.76, 'red'], ['tail', 0.3, 0.86, 0.666, 0.674, 'dred', {off: 0.004}], ['tail', -0.3, 0.3, 0.58, 0.76, 'dred'],
        ['tail', 0.18, 0.28, 0.6, 0.7, 'clear', {off: 0.005}], ['tail', 0.3, 0.86, 0.766, 0.774, 'chrome'], ['tail', -0.03, 0.03, 0.66, 0.7, 'chrome', {off: 0.006}],
        ['top', 0.95, 2.3, 0.42, 0.428, 'seam'], ['top', -2.55, -1.36, 0.82, 0.828, 'seam'], ['top', 0.78, 0.86, -0.84, 0.84, 'trim']],
      parts: [
        ['round', -2.705, -2.58, -0.86, 0.86, 0.28, 0.48, 'chrome', {rr: 0.04}], ['round', -2.66, -2.48, 0.8, 0.92, 0.28, 0.48, 'chrome', {rr: 0.04}],
        ['box', -2.712, -2.7, 0.18, 0.7, 0.36, 0.41, 'rubber'], ['box', -2.712, -2.7, -0.155, 0.155, 0.3, 0.45, 'plate'],   // the rear bumper
        ['round', 2.37, 2.425, -0.04, 0.04, 0.48, 0.785, 'paint', {rr: 0.015}], ['box', 2.425, 2.43, -0.025, 0.025, 0.62, 0.7, 'chrome'],   // the grille's divider and badge
        ['round', 0.58, 0.72, 0.94, 1.01, 0.89, 0.96, 'paint', {rr: 0.03}], ['box', 0.62, 0.68, 0.89, 0.95, 0.86, 0.89, 'trim'],   // mirrors
        ['box', 0.82, 0.84, 0.05, 0.45, 0.865, 0.875, 'trim'],                                                // wipers
        ['cyl', -2.71, -2.58, -0.62, -0.54, 0.2, 0.26, 'chrome', {axis: 'u'}]],                              // the tailpipe
      wheel: {style: 'alloy', spokes: 5, hub: '#9fa19c'}}
  });
})();
