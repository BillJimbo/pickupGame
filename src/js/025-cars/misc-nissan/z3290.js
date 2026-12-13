// The 1990 300ZX Twin Turbo (the Z32, 1989-2000; the US Twin Turbo came only as the two-seater): the VG30DETT 3.0 V6
// with two turbos and NVCS cam timing (300 hp at 6,400 rpm, 383 Nm at 3,600 rpm), a five-speed and a 3.692 final drive,
// about 1,600 kg. Its size: 4.305 m long, 1.80 m wide, 1.25 m high, 2.45 m between the axles, a 1.495 m front and
// 1.535 m rear track, 225/50R16 tires in front and 245/45R16 behind. A wide, low wedge: the headlamps lie raked back in
// the tops of the front fenders under clear covers, a long hood with a low bulge, no grille (a slot and the fog lamps in
// the bumper), a steep windshield under T-tops, the side glass running to a point, a big sloping hatch, the Twin
// Turbo's low wing on the deck and a full-width band of tail lamps over the bumper.
CARS.z3290 = rosterCar('z3290', {
  short: '300ZX Twin Turbo', year: 1990, drive: 'rear', mass: 1600, r: 0.32, fd: 3.692, gears: [3.321, 1.902, 1.308, 1.0, 0.759], rev: 3.382,
  hp: 300, hpRpm: 6400, peakTq: 383, tqPeak: 3600, idle: 700, redline: 7000, gaugeMax: 8000, wb: 2.45, front: 0.56, cyl: 6, inertia: 4,
  grip: [1.045, 1.045], eyeH: 1.03, paint: '#b51f24', lowFrac: 0.7, cam: {kind: 'vvt', name: 'NVCS'},
  stockTurbo: true, twinTurbo: true, boostPsi: 10, spoolLo: 2200, spoolHi: 3400, offBoost: 0.62, bovStock: true,
  engine: 'VG30DETT 3.0 twin turbo V6: 300 hp at 6,400 rpm, 383 Nm at 3,600 rpm', note: 'Wide, planted, and twin turbos for a quick spool',
  blurb: 'A 1990 300ZX Twin Turbo: wide, low, T-tops and 300 hp. The engine bay is famously cramped. Bill will charge for that.',
  dims: {len: 4.305, wid: 1.8, hgt: 1.25},
  shape: {track: 0.755, tw: 0.12, hub: '#b9bbb8', axles: [-1.225, 1.225], parts: parts(
    // The bumper (a middle, two rounded corners and the ends wrapping back to the wheels) with the black lip under it,
    // the center intake with a bar across it, the fog lamps in the outer intakes, the turn lamps along its top edge
    [['p', 2.08, 2.2, -0.42, 0.42, 0.21, 0.5]], sym('p', 2.03, 2.18, 0.42, 0.72, 0.21, 0.5), sym('p', 1.605, 2.07, 0.72, 0.885, 0.21, 0.5),
    full('k', 1.98, 2.16, 0.76, 0.16, 0.21),
    full('k', 2.2, 2.205, 0.4, 0.26, 0.42), full('p', 2.204, 2.21, 0.4, 0.325, 0.345),
    sym('k', 2.18, 2.185, 0.48, 0.68, 0.26, 0.37), sym('hlt', 2.18, 2.19, 0.52, 0.64, 0.285, 0.34),
    sym('am', 2.17, 2.205, 0.45, 0.66, 0.44, 0.48), sym('am', 2.02, 2.1, 0.72, 0.8, 0.44, 0.48), sym('am', 1.72, 1.84, 0.885, 0.891, 0.4, 0.45),
    // The low nose over the bumper with its badge; the headlamps lying raked back in the fender tops either side of it
    [['p', 1.95, 2.14, -0.5, 0.5, 0.5, 0.6]], sym('p', 1.9, 2.1, 0.5, 0.86, 0.5, 0.56), full('c', 2.14, 2.146, 0.05, 0.53, 0.57),
    sym('hlt', 1.9, 2.1, 0.5, 0.82, 0.56, 0.6), sym('hlt', 1.7, 1.9, 0.52, 0.84, 0.6, 0.65), sym('k', 1.68, 1.7, 0.52, 0.84, 0.6, 0.66),
    // The front fenders and the long hood stepping up to the black cowl, its low bulge down the middle; the arches left
    // open with a lip round each, and the black wheel wells
    full('p', 1.605, 1.9, 0.885, 0.5, 0.6), full('p', 1.6, 1.95, 0.5, 0.6, 0.655),
    full('p', 1.25, 1.605, 0.885, 0.68, 0.72), full('p', 0.845, 1.25, 0.885, 0.68, 0.77), full('k', 0.8, 0.9, 0.76, 0.77, 0.81),
    full('p', 1.25, 1.6, 0.3, 0.72, 0.732), full('p', 0.9, 1.25, 0.3, 0.77, 0.782),
    sym('p', 0.845, 1.605, 0.87, 0.895, 0.665, 0.69), sym('p', 1.57, 1.605, 0.87, 0.895, 0.24, 0.665), sym('p', 0.845, 0.88, 0.87, 0.895, 0.24, 0.665),
    full('k', 0.87, 1.58, 0.62, 0.2, 0.68),
    // The long doors and the sills, the handles; the body-color mirrors on black stalks
    full('p', 0.2, 0.845, 0.885, 0.24, 0.845), full('p', -0.845, 0.2, 0.885, 0.24, 0.86), sym('p', -0.845, 0.845, 0.84, 0.88, 0.17, 0.24),
    sym('ks', -0.42, -0.3, 0.885, 0.891, 0.76, 0.79),
    sym('p', 0.58, 0.72, 0.84, 0.98, 0.88, 0.96), sym('k', 0.62, 0.68, 0.76, 0.84, 0.86, 0.9),
    // The wide rear quarters over the back wheels, their arches and wells
    full('p', -1.605, -0.845, 0.89, 0.68, 0.9), full('k', -1.58, -0.87, 0.62, 0.2, 0.68),
    sym('p', -1.605, -0.845, 0.875, 0.9, 0.665, 0.69), sym('p', -0.88, -0.845, 0.875, 0.9, 0.24, 0.665), sym('p', -1.605, -1.57, 0.875, 0.9, 0.24, 0.665),
    // The tail and the deck under the hatch; the full-width band of tail lamps (red at the ends, smoked between) wrapping
    // round the corners, the bumper with the plate set in it, the black valance, a tailpipe each side, the side markers
    full('p', -2.07, -1.605, 0.885, 0.24, 0.9), full('p', -2.07, -1.8, 0.84, 0.9, 0.93),
    sym('tl', -2.082, -2.07, 0.44, 0.86, 0.66, 0.86), full('tr', -2.078, -2.07, 0.44, 0.68, 0.84), sym('tl', -2.04, -1.92, 0.885, 0.891, 0.68, 0.84),
    [['p', -2.105, -2.0, -0.5, 0.5, 0.22, 0.62]], sym('p', -2.095, -1.98, 0.5, 0.8, 0.22, 0.62), sym('p', -1.98, -1.605, 0.8, 0.89, 0.22, 0.62),
    full('w', -2.11, -2.105, 0.16, 0.36, 0.5), full('k', -2.09, -1.95, 0.78, 0.16, 0.22),
    sym('c', -2.11, -1.98, 0.56, 0.68, 0.18, 0.24), sym('tl', -1.96, -1.86, 0.89, 0.896, 0.44, 0.48),
    // The Twin Turbo's low wing across the deck on two stands
    full('s', -2.08, -1.86, 0.76, 0.99, 1.02), sym('s', -2.0, -1.92, 0.5, 0.58, 0.93, 0.99),
    // The greenhouse, narrower than the body: the steep windshield in steps, the side glass running back to a point, the
    // roof with its two T-top glass panels either side of the bar, the black B-pillar between door and quarter glass
    full('g', -1.15, 0.85, 0.77, 0.85, 0.96), full('g', -1.0, 0.63, 0.73, 0.96, 1.07), full('g', -0.9, 0.4, 0.69, 1.07, 1.16), full('g', -0.8, 0.22, 0.65, 1.16, 1.22),
    full('r', -0.8, 0.14, 0.62, 1.22, 1.25), sym('rg', -0.66, 0.04, 0.1, 0.54, 1.25, 1.252),
    sym('rk', -0.66, -0.6, 0.765, 0.775, 0.85, 0.96), sym('rk', -0.66, -0.6, 0.725, 0.735, 0.96, 1.07), sym('rk', -0.66, -0.6, 0.685, 0.695, 1.07, 1.16),
    // The big hatch glass sloping down to the deck between the body-color sail panels
    full('g', -1.08, -0.8, 0.64, 0.92, 1.21), full('g', -1.34, -1.08, 0.66, 0.92, 1.13), full('g', -1.6, -1.34, 0.68, 0.9, 1.05), full('g', -1.84, -1.6, 0.7, 0.9, 0.97),
    sym('r', -1.08, -0.82, 0.64, 0.75, 0.96, 1.19), sym('r', -1.34, -1.08, 0.66, 0.78, 0.9, 1.11), sym('r', -1.6, -1.34, 0.68, 0.81, 0.9, 1.03))},
  ix: {dash: '#1c1c20', trim: '#29292d', hoodY: 0.65, wheel: 4, cluster: 'pod'},
  // The smooth body: a low wedge, wide at the rear quarters, the long hood falling to a rounded nose, the belt nearly
  // level back to a deck under the wing. The greenhouse: the steep windshield, the roof with its T-top glass, side
  // glass running back to a point, and the big hatch sloping down to the deck. The headlamps are lenses lying in the
  // fender tops; the intakes, fog and turn lamps, the band of tail lamps and the shut lines are patches; the lip,
  // mirrors, wing, valance and tailpipes are parts; seven-spoke alloys.
  smooth: {
    W: 0.895, nose: [1.8, 2.2, 2.5], tail: [-1.8, -2.105, 3.2], arch: [0.37, 0.3], bulge: 0.03,
    zs: [[-2.105, 0.84], [-2.07, 0.9], [-1.95, 0.928], [-1.8, 0.935], [-1.5, 0.915], [-1.1, 0.9], [-0.8, 0.885], [0.0, 0.86], [0.5, 0.85],
      [0.85, 0.8], [1.25, 0.74], [1.6, 0.685], [1.85, 0.64], [2.05, 0.585], [2.15, 0.54], [2.2, 0.48]],
    cr: [[-2.1, 0], [-1.95, 0.008], [-1.82, 0], [0.85, 0], [1.0, 0.02], [1.8, 0.015], [2.1, 0]],
    zb: [[-2.105, 0.3], [-2.07, 0.22], [-1.95, 0.17], [1.95, 0.17], [2.15, 0.2], [2.2, 0.27]],
    rt: [[-2.105, 0.06], [-1.6, 0.07], [-1.1, 0.05], [0.8, 0.05], [1.2, 0.08], [2.2, 0.08]], rb: 0.05,
    gh: {
      zr: [[-1.86, 0.92], [-1.7, 0.975], [-1.45, 1.05], [-1.2, 1.13], [-0.95, 1.2], [-0.75, 1.238], [-0.4, 1.25], [-0.05, 1.245], [0.14, 1.222],
        [0.35, 1.13], [0.55, 1.03], [0.72, 0.93], [0.86, 0.84], [0.92, 0.78]],
      Wb: [[-1.86, 0.74], [-1.2, 0.78], [0.3, 0.78], [0.92, 0.74]],
      Wt: [[-1.86, 0.66], [-1.0, 0.64], [0.0, 0.63], [0.92, 0.6]],
      ws: [0.14, 0.11], rw: [-0.78, -0.81], side: [0.82, -1.15, 1.0, 0.88], pillars: [[-0.66, -0.6, 'trim']], roofGlass: [-0.66, 0.04, 0.1]},
    decals: [
      ['top', 1.68, 1.97, 0.5, 0.8, 'lens', {lens: 1}], ['nose', 0.5, 0.8, 0.555, 0.6, 'lens', {lens: 1}],                                                       // the headlamps
      ['nose', -0.4, 0.4, 0.26, 0.42, 'trim'], ['nose', -0.4, 0.4, 0.325, 0.345, 'paint', {off: 0.005}],      // the intake and its bar
      ['nose', 0.48, 0.68, 0.26, 0.37, 'trim'], ['nose', 0.52, 0.64, 0.285, 0.34, 'lens', {lens: 1, off: 0.005}],   // fog lamps
      ['nose', 0.45, 0.92, 0.44, 0.48, 'amber'], ['nose', -0.05, 0.05, 0.53, 0.57, 'chrome'],                  // turn lamps, badge
      ['nose', -1.0, 1.0, 0.5, 0.506, 'seam'],                                                                 // the bumper's top edge
      ['side', 1.72, 1.84, 0.4, 0.45, 'amber'], ['side', -1.96, -1.86, 0.44, 0.48, 'red'],                    // side markers
      ['side', 0.84, 0.848, 0.24, 0.84, 'seam'], ['side', -0.85, -0.842, 0.24, 0.86, 'seam'],                  // the door
      ['side', -0.42, -0.3, 0.76, 0.79, 'trim', {off: 0.004}],                                                 // door handles
      ['top', 0.8, 0.9, -0.74, 0.74, 'trim'], ['top', 0.9, 1.68, 0.5, 0.507, 'seam'],                          // the cowl, hood shut lines
      ['tail', 0.44, 0.98, 0.66, 0.86, 'red'], ['tail', -0.44, 0.44, 0.68, 0.84, 'dred'],                      // the band of tail lamps
      ['tail', -1.0, 1.0, 0.654, 0.66, 'seam'], ['tail', -1.0, 1.0, 0.86, 0.866, 'seam'], ['tail', 0.44, 0.98, 0.76, 0.768, 'trim', {off: 0.004}],
      ['tail', -0.16, 0.16, 0.36, 0.5, 'plate', {off: 0.005}], ['tail', -1.0, 1.0, 0.62, 0.627, 'seam']],
    parts: [
      ['round', 1.98, 2.16, -0.76, 0.76, 0.16, 0.21, 'trim', {rr: 0.02}],                                     // the lip
      ['round', 0.58, 0.72, 0.84, 0.98, 0.88, 0.96, 'paint', {rr: 0.03}], ['box', 0.62, 0.68, 0.76, 0.84, 0.86, 0.9, 'trim'],   // the mirrors
      ['round', -2.08, -1.86, -0.76, 0.76, 0.99, 1.02, 'paint', {rr: 0.012}], ['round', -2.0, -1.92, 0.5, 0.58, 0.92, 1.0, 'paint', {rr: 0.015}],   // the wing
      ['round', -2.09, -1.95, -0.78, 0.78, 0.16, 0.22, 'trim', {rr: 0.015}],                                  // the rear valance
      ['cyl', -2.11, -1.98, 0.56, 0.68, 0.18, 0.24, 'chrome', {axis: 'u'}]],                                  // a tailpipe each side
    wheel: {style: 'alloy', spokes: 7, hub: '#b9bbb8'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and the roof carried forward to the
// glass's top edge
CARS.z3290.cab3d = {parts: CARS.z3290.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.8, 0.85, -0.77, 0.77, 0.85, 1.22], ['r', -0.8, 0.3, -0.62, 0.62, 1.22, 1.25]])};
