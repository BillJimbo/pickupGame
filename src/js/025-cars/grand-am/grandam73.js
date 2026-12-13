// Pontiac Grand Am, five generations: the 1973 colonnade coupe, the downsized 1978-80, the N-body 2.0 turbo,
// the 1992-98 Quad 4 and the 1999-2005 last of the line
// The first, a 1973 Grand Am colonnade coupe (A-body, 1973-75): the 400 four-barrel (230 hp net at 4,400 rpm, 441 Nm at
// 3,200) and the four-speed, radial-tuned suspension, about 1,750 kg. 5.30 m long, 1.97 wide, 1.34 high, 2.845 m
// (112 in) between the axles, 1.56 m track, GR70-15 radials on Rally II wheels. The face is the soft Endura nose: a
// pointed body-colored beak, a vertical-barred grille either side of it and two round headlamps a side swept back
// along the V; a long hood with a raised middle, hidden wipers, the colonnade roof (frameless door glass, a fixed
// pillar, a small quarter window and wide sail panels round a sloping rear window), the hop-up over the rear wheels,
// wide tail lamps over a big chrome five-mph bumper
(() => {
  // Its real size: 5.30 m long, 1.97 wide, 1.34 high; front overhang 1.08 m (the Endura beak), rear 1.38 m
  const P = parts(
    // The Endura bumper under the face, following the V of the nose: body color with a black rubber strip, the amber
    // parking lamps, the plate, the dark apron under it
    full('p', 2.36, 2.48, 0.44, 0.26, 0.5), sym('p', 2.2, 2.42, 0.44, 0.93, 0.26, 0.5),
    full('k', 2.48, 2.49, 0.4, 0.4, 0.44), sym('k', 2.42, 2.43, 0.44, 0.84, 0.4, 0.44),
    sym('am', 2.42, 2.428, 0.5, 0.74, 0.3, 0.37), full('w', 2.48, 2.484, 0.15, 0.27, 0.385),
    full('k', 2.2, 2.42, 0.82, 0.18, 0.26),
    // The beak with its badge, the black grilles either side with vertical bright bars and a bright top edge
    full('p', 2.42, 2.5, 0.11, 0.5, 0.785), full('c', 2.5, 2.505, 0.035, 0.62, 0.7),
    sym('k', 2.4, 2.44, 0.11, 0.42, 0.52, 0.745), sym('c', 2.4, 2.446, 0.11, 0.42, 0.735, 0.748),
    sym('c', 2.436, 2.444, 0.185, 0.195, 0.53, 0.735), sym('c', 2.436, 2.444, 0.265, 0.275, 0.53, 0.735), sym('c', 2.436, 2.444, 0.345, 0.355, 0.53, 0.735),
    // Two round headlamps a side in bright bezels, the outer pair set back along the V
    sym('p', 2.26, 2.38, 0.42, 0.61, 0.5, 0.79), sym('p', 2.22, 2.32, 0.61, 0.8, 0.5, 0.79),
    sym('c', 2.375, 2.385, 0.43, 0.61, 0.55, 0.73), sym('hl', 2.38, 2.395, 0.445, 0.595, 0.565, 0.715),
    sym('c', 2.315, 2.325, 0.615, 0.785, 0.55, 0.73), sym('hl', 2.32, 2.335, 0.63, 0.775, 0.565, 0.715),
    // The fronts of the fenders, the long hood over the open arches stepping up to the windshield with its raised
    // middle, the black wells and rounded arch corners, the amber side markers
    full('p', 1.85, 2.22, 0.975, 0.26, 0.8), full('p', 1.42, 1.85, 0.98, 0.8, 0.845), full('p', 0.9, 1.42, 0.98, 0.8, 0.88),
    full('p', 1.85, 2.4, 0.28, 0.79, 0.805), full('p', 1.42, 1.85, 0.28, 0.845, 0.86), full('p', 0.92, 1.42, 0.28, 0.88, 0.895),
    full('k', 1.01, 1.83, 0.66, 0.3, 0.8), sym('p', 0.95, 1.03, 0.9, 0.98, 0.6, 0.8), sym('p', 1.81, 1.87, 0.9, 0.975, 0.62, 0.8),
    sym('am', 2.0, 2.14, 0.975, 0.98, 0.42, 0.5),
    // The long doors and the bright rocker molding under them, the shut lines and the chrome pull handles
    full('p', -0.45, 0.99, 0.985, 0.25, 0.88), sym('c', -0.99, 0.99, 0.985, 0.99, 0.265, 0.3), sym('k', -0.99, 0.99, 0.94, 0.985, 0.22, 0.25),
    sym('ks', 0.92, 0.926, 0.985, 0.988, 0.3, 0.86), sym('ks', -0.45, -0.444, 0.985, 0.988, 0.3, 0.88), sym('c', -0.38, -0.25, 0.985, 0.993, 0.8, 0.825),
    // The rear quarters rising into the hop-up over the arches, the wells and arch corners, the trunk lid
    full('p', -0.99, -0.45, 0.985, 0.25, 0.9), full('p', -1.85, -0.99, 0.985, 0.8, 0.935), full('p', -2.62, -1.85, 0.975, 0.26, 0.93),
    full('k', -1.83, -1.01, 0.66, 0.3, 0.8), sym('p', -1.03, -0.95, 0.9, 0.985, 0.6, 0.8), sym('p', -1.87, -1.81, 0.9, 0.98, 0.62, 0.8),
    full('p', -2.62, -1.72, 0.9, 0.93, 0.945), sym('tl', -2.56, -2.44, 0.975, 0.98, 0.5, 0.57),
    // The tail: wide lamps either side in bright surrounds, a dark middle panel with the badge, the big chrome
    // bumper wrapping round the corners with its rubber strip and the plate, the dual tailpipes
    full('p', -2.7, -2.62, 0.95, 0.5, 0.92), sym('c', -2.705, -2.7, 0.4, 0.92, 0.59, 0.75), sym('tl', -2.71, -2.7, 0.42, 0.9, 0.605, 0.735),
    full('tr', -2.706, -2.7, 0.4, 0.61, 0.73), full('c', -2.712, -2.706, 0.05, 0.64, 0.7),
    full('c', -2.8, -2.7, 0.86, 0.3, 0.5), sym('c', -2.76, -2.6, 0.86, 0.965, 0.3, 0.5), full('k', -2.805, -2.8, 0.7, 0.32, 0.36),
    full('w', -2.806, -2.8, 0.16, 0.375, 0.49), full('k', -2.7, -2.5, 0.8, 0.2, 0.3), sym('c', -2.81, -2.7, 0.4, 0.5, 0.2, 0.26),
    // Body-color sport mirrors on black stalks
    sym('k', 0.66, 0.72, 0.985, 1.02, 0.885, 0.92), sym('p', 0.62, 0.76, 1.0, 1.07, 0.92, 0.99),
    // The greenhouse, narrower than the body: the windshield raked in steps, the roof with its drip rails, the
    // A-pillars, the fixed black pillar behind the frameless door glass, the quarter window narrowing toward the top,
    // the sloping rear window between the wide sail panels down to the trunk
    full('g', -1.3, 0.92, 0.9, 0.88, 1.03), full('g', -1.0, 0.7, 0.86, 1.03, 1.18), full('g', -0.92, 0.48, 0.8, 1.18, 1.31),
    full('r', -0.98, 0.4, 0.76, 1.31, 1.34), sym('c', -0.98, 0.4, 0.76, 0.766, 1.3, 1.32),
    sym('r', 0.8, 0.92, 0.89, 0.905, 0.88, 1.03), sym('r', 0.58, 0.7, 0.85, 0.865, 1.03, 1.18), sym('r', 0.38, 0.48, 0.79, 0.805, 1.18, 1.31),
    sym('rk', -0.42, -0.36, 0.895, 0.905, 0.88, 1.03), sym('rk', -0.42, -0.36, 0.855, 0.865, 1.03, 1.18), sym('rk', -0.42, -0.36, 0.795, 0.805, 1.18, 1.31),
    full('g', -1.74, -1.3, 0.66, 0.93, 1.05), full('g', -1.45, -1.0, 0.63, 1.05, 1.18), full('g', -1.15, -0.92, 0.6, 1.18, 1.31),
    sym('r', -1.74, -1.3, 0.66, 0.905, 0.93, 1.05), sym('r', -1.45, -1.0, 0.63, 0.865, 1.05, 1.18), sym('r', -1.15, -0.92, 0.6, 0.805, 1.18, 1.31));
  CARS.grandam73 = rosterCar('grandam73', {
    fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
    short: 'Grand Am 400', year: 1973, drive: 'rear', mass: 1750, r: 0.35, fd: 3.42, gears: [2.52, 1.88, 1.46, 1.0], rev: 2.59, gate: 'p4',
    hp: 230, hpRpm: 4400, peakTq: 441, tqPeak: 3200, idle: 650, redline: 5200, gaugeMax: 6000, wb: 2.84, front: 0.57, cyl: 8, inertia: 3,
    grip: [0.82, 0.82], eyeH: 1.1, eyeHor: 0.45, paint: '#b8862a', lowFrac: 0.72, idleTq: 0.35, dragMul: 1.1,
    engine: 'Pontiac 400 V8: 230 hp at 4,400 rpm, 441 Nm at 3,200 rpm', note: 'Pontiac\'s answer to the BMW 2002, if the 2002 weighed 1,750 kg',
    blurb: 'A 1973 Grand Am: the colonnade coupe with the rubber Endura nose, a Pontiac 400 and a four-speed. Grand American, apparently.',
    dims: {len: 5.3, wid: 1.97, hgt: 1.34},
    shape: {track: 0.78, tw: 0.11, hub: '#9fa19c', axles: [-1.42, 1.42], parts: P},
    // Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.5).concat([['g', -1.3, 0.92, -0.9, 0.9, 0.88, 1.31]])},
    ix: {dash: '#1d1a17', trim: '#2c2620', hoodY: 0.6, long: true, bulge: true, wheel: 3, cluster: 'box'},
    // The smooth body: long and wide, the plan drawn to a V at the Endura nose, the shoulder low at the front and
    // rising into the hop-up over the rear wheels; the greenhouse narrow on the wide body, the windshield well raked,
    // the roof falling in a long line to the rear window between the sail panels, the quarter window's rear edge
    // leaning forward with them. Round headlamps, the grilles, wide tail lamps and the big chrome rear bumper
    smooth: {
      W: 0.985, nose: [2.13, 2.48, 1.8], tail: [-2.56, -2.71, 2.2], arch: [0.43, 0.37], rt: 0.07, rb: 0.05, bulge: 0.03,
      wv: [[-2.71, 0.97], [-2.3, 0.99], [-1.42, 1.0], [1.4, 0.995], [2.2, 0.985]],
      zs: [[-2.71, 0.86], [-2.62, 0.92], [-2.3, 0.932], [-1.42, 0.94], [-0.8, 0.905], [0.0, 0.885], [0.9, 0.878], [1.4, 0.85], [1.85, 0.81],
        [2.25, 0.795], [2.42, 0.78], [2.5, 0.74]],
      zb: [[-2.71, 0.5], [-2.66, 0.3], [-2.3, 0.26], [1.9, 0.25], [2.3, 0.26], [2.5, 0.32]],
      cr: [[-2.71, 0], [-2.55, 0.012], [-1.85, 0.012], [-1.72, 0], [0.9, 0], [1.0, 0.025], [2.25, 0.02], [2.45, 0]],
      gh: {
        zr: [[-1.8, 0.936], [-1.72, 0.96], [-1.5, 1.05], [-1.25, 1.15], [-1.05, 1.24], [-0.9, 1.3], [-0.7, 1.33], [-0.4, 1.34], [0.0, 1.338],
          [0.2, 1.322], [0.35, 1.27], [0.5, 1.18], [0.7, 1.06], [0.85, 0.96], [0.95, 0.89], [0.98, 0.878]],
        Wb: [[-1.8, 0.86], [-1.3, 0.89], [0.6, 0.9], [0.98, 0.86]], Wt: [[-1.8, 0.66], [-1.1, 0.72], [-0.4, 0.76], [0.2, 0.75], [0.98, 0.7]],
        ws: [0.27, 0.24], rw: [-0.9, -0.93], side: [0.9, -1.36, 1.2, 0.93], pillars: [[-0.42, -0.36, 'trim']]},
      decals: [
        ['nose', 0.12, 0.43, 0.52, 0.745, 'trim'],
        ['nose', 0.12, 0.43, 0.735, 0.748, 'chrome', {off: 0.004}],
        ['nose', 0.185, 0.195, 0.53, 0.735, 'chrome', {off: 0.005}], ['nose', 0.265, 0.275, 0.53, 0.735, 'chrome', {off: 0.005}],
        ['nose', 0.345, 0.355, 0.53, 0.735, 'chrome', {off: 0.005}],                                          // the grilles and their bars
        ['nose', 0.44, 0.84, 0.545, 0.735, 'chrome'],                                                        // the lamp bezels
        ['nose', -0.88, 0.88, 0.4, 0.44, 'rubber', {off: 0.006}], ['nose', 0.52, 0.78, 0.3, 0.37, 'amber'],
        ['nose', -0.15, 0.15, 0.27, 0.385, 'plate', {off: 0.008}], ['nose', -0.9, 0.9, 0.5, 0.506, 'seam'],   // bumper strip, parking lamps, plate
        ['side', 2.0, 2.14, 0.42, 0.5, 'amber'], ['side', -2.56, -2.44, 0.5, 0.57, 'red'],                   // side markers
        ['side', -0.99, 0.99, 0.265, 0.3, 'chrome'], ['side', 0.92, 0.927, 0.3, 0.86, 'seam'], ['side', -0.451, -0.444, 0.3, 0.88, 'seam'],
        ['side', -0.38, -0.25, 0.8, 0.825, 'chrome', {off: 0.006}],                                           // rocker molding, door shuts, handles
        ['tail', 0.42, 0.92, 0.605, 0.735, 'red'], ['tail', 0.4, 0.95, 0.59, 0.75, 'chrome', {off: 0.002}],
        ['tail', -0.4, 0.4, 0.61, 0.73, 'dred'], ['tail', -0.05, 0.05, 0.64, 0.7, 'chrome', {off: 0.005}],    // tail lamps, middle panel, badge
        ['top', 0.98, 2.3, 0.4, 0.408, 'seam'], ['top', -2.6, -1.74, 0.86, 0.868, 'seam'], ['top', 0.9, 0.98, -0.8, 0.8, 'seam']],
      parts: [
        ['round', 2.37, 2.5, -0.11, 0.11, 0.5, 0.785, 'paint', {rr: 0.03, zf: 0.77}], ['box', 2.5, 2.505, -0.035, 0.035, 0.62, 0.7, 'chrome'],   // the beak and its badge
        ['cyl', 2.33, 2.43, 0.445, 0.595, 0.565, 0.715, 'lens', {axis: 'u', lens: 1}], ['cyl', 2.27, 2.37, 0.63, 0.775, 0.565, 0.715, 'lens', {axis: 'u', lens: 1}],
        ['round', -2.8, -2.68, -0.86, 0.86, 0.3, 0.5, 'chrome', {rr: 0.04}], ['round', -2.76, -2.58, 0.8, 0.965, 0.3, 0.5, 'chrome', {rr: 0.04}],
        ['box', -2.805, -2.79, -0.7, 0.7, 0.32, 0.36, 'rubber'], ['box', -2.808, -2.798, -0.16, 0.16, 0.375, 0.49, 'plate'],   // the rear bumper
        ['round', 0.62, 0.76, 1.0, 1.07, 0.92, 0.99, 'paint', {rr: 0.03}], ['box', 0.66, 0.72, 0.95, 1.02, 0.885, 0.92, 'trim'],   // mirrors
        ['cyl', -2.81, -2.66, 0.4, 0.5, 0.2, 0.26, 'chrome', {axis: 'u'}]],                                  // the tailpipes
      wheel: {style: 'alloy', spokes: 5, hub: '#9fa19c'}}
  });
})();
