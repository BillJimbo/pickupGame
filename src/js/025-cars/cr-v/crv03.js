// The second CR-V (RD4, 2002-2006 here as a 2003 EX): built on the new Civic's platform, 4.54 m long with the spare on
// the tailgate, 1.78 wide, 1.68 high, still 2.62 m between the axles, 1.54 m track, on 205/70R15s. The look: big
// headlamps sweeping back into the fenders with the amber turn lamps in their outer ends, a black grille with a bright
// bar across it, body-colored bumpers over charcoal lower halves and charcoal cladding along the sills, the window line
// kicking up into the rear quarter glass, tall tail lamps climbing the D-pillars and the covered spare on the
// side-hinged tailgate.
CARS.crv03 = rosterCar('crv03', {
  short: 'CR-V', year: 2003, drive: 'awd', awdFront: 0.85, mass: 1490, r: 0.34, fd: 4.4, gears: [3.53, 1.95, 1.33, 1.03, 0.81], rev: 3.0,
  hp: 160, hpRpm: 6000, peakTq: 220, tqPeak: 3600, idle: 750, redline: 6500, gaugeMax: 8000, wb: 2.62, front: 0.6, cyl: 4, inertia: 4,
  grip: [0.905, 0.905], eyeH: 1.3, eyeHor: 0.46, paint: '#8c9097', cgH: 0.68, dragMul: 1.2, lowFrac: 0.68, cam: {kind: 'vvt', name: 'i-VTEC'},
  dims: {len: 4.54, wid: 1.78, hgt: 1.68},
  engine: 'K24A1 2.4 i-VTEC: 160 hp at 6,000 rpm, 220 Nm at 3,600 rpm', note: 'The K24 everyone swaps into everything. Here it hauls groceries',
  blurb: 'A 2003 CR-V: rounder, bigger, the 2.4 K-series with i-VTEC, still a spare on the tailgate and still a manual if you looked for one.',
  // Its real size: 4.54 m long over the spare (0.88 m ahead of the front axle, 0.92 behind the rear to the tailgate),
  // 1.78 wide, 1.68 high, axles 2.62 m apart, 1.54 m track, 205/70R15s
  shape: {track: 0.77, tw: 0.105, axles: [-1.31, 1.31], hub: '#c2c4c0', parts: parts(
    // The front bumper: painted above, charcoal below with the wide intake, the lip and round fog lamps at its corners
    full('p', 2.0, 2.19, 0.42, 0.48, 0.7), sym('p', 1.98, 2.16, 0.42, 0.86, 0.48, 0.7), sym('p', 1.78, 1.98, 0.8, 0.875, 0.46, 0.7),
    full('k', 2.02, 2.18, 0.42, 0.42, 0.48), full('k', 2.02, 2.18, 0.42, 0.3, 0.34), full('k', 2.02, 2.15, 0.42, 0.34, 0.42),
    sym('k', 2.0, 2.15, 0.42, 0.85, 0.3, 0.48), sym('k', 1.8, 2.0, 0.8, 0.87, 0.32, 0.48), full('k', 1.96, 2.14, 0.72, 0.25, 0.31),
    sym('hlt', 2.15, 2.158, 0.6, 0.74, 0.36, 0.43),
    // The nose: the big headlamps sweeping back round the corners with the amber turn lamps at their outer ends, the
    // black grille with its bright bar and a plain badge
    nose(1.86, 2.1, 0.875, 0.7, 0.98, 0.42),
    sym('hl', 2.08, 2.115, 0.42, 0.8, 0.8, 0.97), sym('am', 2.03, 2.09, 0.8, 0.866, 0.83, 0.95), sym('am', 1.92, 2.03, 0.866, 0.878, 0.86, 0.96),
    full('k', 2.09, 2.11, 0.4, 0.78, 0.96), full('c', 2.11, 2.116, 0.38, 0.86, 0.89), full('c', 2.116, 2.121, 0.07, 0.84, 0.91),
    // The domed hood, the fender tops beside it, the black cowl
    full('p', 0.92, 1.86, 0.875, 0.88, 1.0), full('p', 1.0, 1.6, 0.84, 1.0, 1.05), full('p', 1.6, 2.06, 0.8, 0.98, 1.02),
    full('k', 0.9, 1.0, 0.8, 1.04, 1.08),
    // The openings, stepped round each tire, the body-colored lips standing out round them and the black wheel wells
    full('p', 0.89, 1.01, 0.875, 0.57, 0.88), full('p', 1.01, 1.13, 0.875, 0.69, 0.88), full('p', 1.13, 1.49, 0.875, 0.81, 0.88),
    full('p', 1.49, 1.61, 0.875, 0.69, 0.88), full('p', 1.61, 1.86, 0.875, 0.57, 0.88), full('p', 1.73, 1.86, 0.875, 0.46, 0.57),
    sym('p', 1.01, 1.13, 0.87, 0.89, 0.69, 0.75), sym('p', 1.13, 1.49, 0.87, 0.89, 0.81, 0.87), sym('p', 1.49, 1.61, 0.87, 0.89, 0.69, 0.75),
    full('k', 0.92, 1.7, 0.62, 0.42, 0.86),
    full('p', -1.73, -1.61, 0.875, 0.57, 0.9), full('p', -1.61, -1.49, 0.875, 0.69, 0.9), full('p', -1.49, -1.13, 0.875, 0.81, 0.9),
    full('p', -1.13, -1.01, 0.875, 0.69, 0.9), full('p', -1.01, -0.89, 0.875, 0.57, 0.9),
    sym('p', -1.61, -1.49, 0.87, 0.89, 0.69, 0.75), sym('p', -1.49, -1.13, 0.87, 0.89, 0.81, 0.87), sym('p', -1.13, -1.01, 0.87, 0.89, 0.69, 0.75),
    full('k', -1.7, -0.92, 0.62, 0.42, 0.86),
    // The four-door body to the window line, the charcoal cladding along the sills, door handles and the mirrors
    full('p', -0.89, 0.89, 0.875, 0.44, 1.1), full('p', -1.73, -0.89, 0.875, 0.9, 1.12), full('p', -2.23, -1.73, 0.875, 0.62, 1.14),
    sym('k', -0.89, 0.89, 0.87, 0.883, 0.3, 0.49),
    sym('ks', 0.04, 0.17, 0.875, 0.882, 0.97, 1.0), sym('ks', -0.98, -0.85, 0.875, 0.882, 0.97, 1.0),
    sym('k', 0.66, 0.8, 0.875, 1.02, 1.13, 1.27), sym('k', 0.74, 0.82, 0.83, 0.875, 1.1, 1.15),
    // The back: the bumper, painted above and charcoal below, with the plate, the tall tail lamps climbing the
    // D-pillars (reversing lamps in them) and wrapping onto the sides, the tailgate's rear window, and the spare wheel
    // in its two-tone cover
    full('k', -2.27, -2.0, 0.42, 0.3, 0.45), sym('k', -2.26, -1.76, 0.42, 0.875, 0.3, 0.45), full('k', -2.1, -1.9, 0.8, 0.26, 0.3),
    full('p', -2.27, -2.0, 0.42, 0.45, 0.62), sym('p', -2.26, -1.76, 0.42, 0.875, 0.45, 0.62),
    full('w', -2.276, -2.27, 0.16, 0.46, 0.59),
    sym('tl', -2.245, -2.225, 0.64, 0.875, 0.92, 1.32), sym('w', -2.245, -2.225, 0.64, 0.875, 0.84, 0.92), sym('tl', -2.245, -2.225, 0.64, 0.875, 0.66, 0.84),
    sym('tl', -2.22, -2.08, 0.875, 0.881, 0.7, 1.3),
    full('k', -2.235, -2.23, 0.62, 1.14, 1.28), full('g', -2.238, -2.23, 0.6, 1.28, 1.6),
    full('k', -2.35, -2.235, 0.1, 0.595, 1.265), full('k', -2.35, -2.235, 0.2, 0.64, 1.22), full('k', -2.35, -2.235, 0.29, 0.71, 1.15),
    full('k', -2.345, -2.235, 0.33, 0.81, 1.05), full('p', -2.356, -2.35, 0.2, 0.75, 1.11),
    [['c', -2.32, -2.12, -0.6, -0.52, 0.27, 0.33]],
    // The greenhouse: the raked windshield in steps over the side glass, painted A-pillars beside it, black B- and
    // C-pillars, the window line kicking up into the rear quarter glass, the wide painted D-pillars and the roof
    full('g', -2.17, 0.92, 0.84, 1.1, 1.24), full('g', -2.17, 0.68, 0.825, 1.24, 1.38), full('g', -2.17, 0.45, 0.81, 1.38, 1.52), full('g', -2.17, 0.24, 0.795, 1.52, 1.625),
    sym('r', 0.85, 0.93, 0.825, 0.855, 1.1, 1.24), sym('r', 0.61, 0.69, 0.81, 0.84, 1.24, 1.38), sym('r', 0.38, 0.46, 0.795, 0.825, 1.38, 1.52), sym('r', 0.17, 0.25, 0.78, 0.81, 1.52, 1.625),
    sym('rk', -0.4, -0.32, 0.815, 0.845, 1.1, 1.625), sym('rk', -1.27, -1.19, 0.815, 0.845, 1.12, 1.625),
    sym('r', -1.95, -1.65, 0.8, 0.875, 1.12, 1.24), sym('r', -1.65, -1.45, 0.8, 0.875, 1.12, 1.17), sym('r', -2.23, -1.95, 0.8, 0.875, 1.12, 1.625),
    full('r', -2.23, 0.34, 0.795, 1.625, 1.665), full('r', -2.15, 0.14, 0.72, 1.665, 1.68),
    full('r', -2.238, -2.23, 0.62, 1.6, 1.625), sym('r', -2.238, -2.23, 0.6, 0.8, 1.14, 1.625))},
  ix: {dash: '#2e2f31', trim: '#77746d', hoodY: 0.66, wheel: 4, cluster: 'pod', upright: true},
  // The smooth body: rounder than the first, a domed hood, body-colored lips stepping out round the openings, the
  // raked windshield, the roof falling a little toward the back, the window line kicking up into the rear quarters,
  // the upright tailgate; lamps, grille, seams, cladding and handles as patches; the two-tone bumpers, the spare on
  // the tailgate, mirrors and the underbody as parts; five-spoke alloys
  smooth: {
    W: 0.89, nose: [1.92, 2.12, 3.2], tail: [-2.19, -2.235, 6], arch: [0.43, 0.38], track: 0.77,
    wv: [[-2.235, 0.983], [-1.82, 0.983], [-1.76, 1], [-0.86, 1], [-0.8, 0.983], [0.8, 0.983], [0.86, 1], [1.76, 1], [1.82, 0.983], [2.12, 0.983]],
    fender: {z: 0.87, in: [[-1.82, 0], [-1.76, 0.015], [-0.86, 0.015], [-0.8, 0], [0.8, 0], [0.86, 0.015], [1.76, 0.015], [1.82, 0]]},
    zs: [[-2.235, 1.24], [-2.18, 1.255], [-1.95, 1.255], [-1.65, 1.2], [-1.45, 1.13], [0.0, 1.11], [0.86, 1.1], [0.93, 1.07], [1.05, 1.05],
      [1.6, 1.035], [1.92, 1.0], [2.06, 0.97], [2.12, 0.92]],
    cr: [[-2.235, 0], [-2.1, 0.006], [0.85, 0.006], [1.0, 0.02], [1.85, 0.02], [2.12, 0]],
    zb: [[-2.235, 0.62], [-2.0, 0.62], [-1.8, 0.42], [-0.9, 0.3], [0.9, 0.3], [1.8, 0.44], [1.95, 0.7], [2.12, 0.7]],
    rt: [[-2.235, 0.05], [0.85, 0.05], [1.0, 0.1], [2.12, 0.1]], rb: 0.05, bulge: 0.025,
    gh: {
      zr: [[-2.22, 1.64], [-2.15, 1.658], [-1.0, 1.672], [-0.2, 1.68], [0.05, 1.67], [0.2, 1.63], [0.45, 1.45], [0.7, 1.27], [0.93, 1.06]],
      Wb: [[-2.22, 0.8], [-1.6, 0.83], [0.93, 0.83]], Wt: [[-2.22, 0.75], [0.0, 0.765], [0.4, 0.745], [0.93, 0.73]],
      ws: [0.21, 0.18], side: [0.87, -1.95, 0.0, 1.27], pillars: [[-0.4, -0.32, 'trim'], [-1.27, -1.19, 'trim']],
      back: {win: [1.28, 1.6], inset: 0.2}, belt: 0.7, edge: 1},
    decals: [
      // The face: the big headlamps sweeping round the corners with the amber turn lamps at their ends, the black
      // grille and its bright bar
      ['nose', 0.42, 0.9, 0.8, 0.975, 'trim'], ['nose', 0.43, 0.86, 0.81, 0.965, 'lens', {lens: 1, off: 0.006}], ['nose', 0.86, 1.08, 0.83, 0.96, 'amber', {off: 0.006}],
      ['nose', -0.4, 0.4, 0.78, 0.96, 'trim'], ['nose', -0.38, 0.38, 0.86, 0.89, 'chrome', {off: 0.005}],
      // The cladding along the sills, door shut lines, handles; the hood's shut line and the black cowl
      ['side', -0.88, 0.88, 0.3, 0.5, '#4d4f51', {off: 0.004}],
      ['side', 0.89, 0.896, 0.5, 1.09, 'seam'], ['side', -0.34, -0.334, 0.5, 1.1, 'seam'], ['side', -0.38, -0.374, 0.5, 1.1, 'seam'],
      ['side', -1.24, -1.234, 0.9, 1.12, 'seam'], ['side', -0.89, -0.884, 0.5, 0.9, 'seam'],
      ['side', 0.04, 0.17, 0.97, 1.0, 'trim', {off: 0.004}], ['side', -0.98, -0.85, 0.97, 1.0, 'trim', {off: 0.004}],
      ['top', 1.0, 1.01, -0.8, 0.8, 'seam'], ['top', 0.86, 0.99, -0.78, 0.78, 'trim'],
      // The back: the tall tail lamps climbing the D-pillars and wrapping round, their reversing lamps, the tailgate's edges
      ['tail', 0.64, 1.0, 0.92, 1.32, 'red'], ['tail', 0.64, 1.0, 0.84, 0.92, 'clear'], ['tail', 0.64, 1.0, 0.66, 0.84, 'red'],
      ['tail', 0.6, 0.612, 0.62, 1.6, 'seam']],
    parts: [
      // The bumpers: painted tops over charcoal lower halves, the intake, lip and fog lamps, the plate
      ['round', 1.96, 2.19, -0.86, 0.86, 0.47, 0.71, 'paint', {rr: 0.06}], ['round', 1.78, 1.98, 0.81, 0.878, 0.46, 0.7, 'paint', {rr: 0.03}],
      ['round', 1.98, 2.18, -0.85, 0.85, 0.3, 0.48, '#4d4f51', {rr: 0.05}], ['round', 1.8, 2.0, 0.8, 0.872, 0.32, 0.48, '#4d4f51', {rr: 0.03}],
      ['box', 2.175, 2.185, -0.4, 0.4, 0.34, 0.42, 'trim', {one: true}], ['round', 1.96, 2.14, -0.72, 0.72, 0.25, 0.31, 'trim', {rr: 0.02}],
      ['cyl', 2.14, 2.158, 0.6, 0.74, 0.36, 0.43, 'lens', {lens: 1}],
      ['round', -2.27, -1.96, -0.86, 0.86, 0.45, 0.62, 'paint', {rr: 0.05}], ['round', -2.0, -1.76, 0.81, 0.878, 0.45, 0.62, 'paint', {rr: 0.03}],
      ['round', -2.27, -1.96, -0.85, 0.85, 0.3, 0.45, '#4d4f51', {rr: 0.04}], ['round', -2.0, -1.76, 0.8, 0.872, 0.3, 0.45, '#4d4f51', {rr: 0.03}],
      ['box', -2.276, -2.268, -0.16, 0.16, 0.46, 0.59, 'plate', {one: true}],
      // The badge, the spare in its two-tone cover on the tailgate, the tailgate handle
      ['box', 2.09, 2.121, -0.07, 0.07, 0.84, 0.91, 'chrome', {one: true}],
      ['cyl', -2.35, -2.24, -0.335, 0.335, 0.595, 1.265, 'trim', {axis: 'u', one: true}], ['cyl', -2.356, -2.34, -0.22, 0.22, 0.71, 1.15, 'paint', {axis: 'u', one: true}],
      ['box', -2.25, -2.23, 0.42, 0.56, 1.18, 1.21, 'trim'],
      // Mirrors
      ['round', 0.66, 0.8, 0.875, 1.02, 1.13, 1.27, 'trim', {rr: 0.03}], ['box', 0.74, 0.82, 0.82, 0.88, 1.1, 1.15, 'trim'],
      // Underneath: the subframe, the rear differential and shafts, the fuel tank, the tailpipe, mud guards
      ['box', 1.05, 1.92, -0.5, 0.5, 0.24, 0.32, 'under', {one: true}], ['round', -1.42, -1.2, -0.2, 0.2, 0.24, 0.42, 'under', {rr: 0.06, one: true}],
      ['cyl', -1.36, -1.26, -0.62, 0.62, 0.3, 0.36, 'under', {axis: 'v', one: true}], ['box', -1.05, -0.45, -0.5, 0.5, 0.26, 0.4, 'under', {one: true}],
      ['cyl', -2.32, -2.12, -0.6, -0.52, 0.27, 0.33, 'chrome', {axis: 'u'}],
      ['box', 0.87, 0.885, 0.66, 0.86, 0.26, 0.5, 'rubber'], ['box', -1.75, -1.735, 0.66, 0.86, 0.26, 0.5, 'rubber']],
    wheel: {style: 'alloy', spokes: 5, hub: '#c2c4c0'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.crv03.cab3d = {parts: CARS.crv03.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.17, 0.92, -0.84, 0.84, 1.1, 1.625]])};
