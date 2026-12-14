// Honda CR-V, the two generations sold with a stick: the 1997-2001 original with its picnic table in the cargo floor, and
// the 2002-2006 K24. Real Time 4WD: front drive, with the rear pitching in when the fronts slip (most drive up front).
// The first one (RD1) is a tall Civic-based wagon: 4.51 m long with the spare on the tailgate (4.38 without it), 1.75
// wide, 1.675 high, 2.62 m between the axles, 1.535 m track, on 205/70R15s. The look: wide rectangular headlamps either
// side of a slim black grille, charcoal bumpers with the turn lamps in them, charcoal arch moldings and lower cladding,
// a tall glasshouse with black B- and C-pillars, tall narrow tail lamps in the corners and the covered spare on the
// side-hinged tailgate.
CARS.crv97 = rosterCar('crv97', {
  short: 'CR-V', year: 1999, drive: 'awd', awdFront: 0.85, mass: 1360, r: 0.33, fd: 4.785, gears: [3.285, 1.88, 1.307, 0.966, 0.757], rev: 3.0,
  hp: 146, hpRpm: 6200, peakTq: 180, tqPeak: 4500, idle: 750, redline: 6500, gaugeMax: 8000, wb: 2.62, front: 0.6, cyl: 4, inertia: 4.5,
  grip: [0.88, 0.88], eyeH: 1.3, eyeHor: 0.46, paint: '#2c5a3c', cgH: 0.68, dragMul: 1.25, lowFrac: 0.62,
  dims: {len: 4.51, wid: 1.75, hgt: 1.675},
  engine: 'B20Z 2.0 twin cam: 146 hp at 6,200 rpm, 180 Nm at 4,500 rpm', note: 'A tall Civic with Real Time 4WD. The rear wheels help when the fronts slip',
  blurb: 'A 1999 CR-V: the original compact SUV, a spare wheel on the tailgate, a fold-out picnic table under the cargo floor and a five-speed.',
  // Its real size: 4.51 m long over the spare (0.86 m ahead of the front axle, 0.90 behind the rear to the tailgate),
  // 1.75 wide over the moldings, 1.675 high, axles 2.62 m apart, 1.535 m track, 205/70R15s
  shape: {track: 0.7675, tw: 0.105, axles: [-1.31, 1.31], hub: '#b8bab6', parts: parts(
    // The charcoal front bumper: a slot intake in its middle, the lip under it, amber turn lamps and small fog lamps
    full('k', 2.02, 2.17, 0.42, 0.52, 0.66), full('k', 2.02, 2.17, 0.42, 0.31, 0.38), full('k', 2.02, 2.13, 0.42, 0.38, 0.52),
    sym('k', 2.0, 2.14, 0.42, 0.85, 0.31, 0.66), sym('k', 1.76, 2.0, 0.8, 0.86, 0.32, 0.64), full('k', 1.95, 2.12, 0.74, 0.25, 0.31),
    sym('am', 2.14, 2.146, 0.56, 0.78, 0.52, 0.59), sym('hlt', 2.14, 2.148, 0.46, 0.55, 0.38, 0.45),
    // The nose: the panel carrying the wide rectangular headlamps and the slim black grille with a plain badge, amber
    // side markers round the corners
    nose(1.85, 2.08, 0.86, 0.64, 0.95, 0.42),
    sym('hl', 2.07, 2.095, 0.37, 0.8, 0.78, 0.93), sym('am', 1.97, 2.05, 0.855, 0.862, 0.8, 0.86),
    full('k', 2.07, 2.095, 0.36, 0.78, 0.93), full('c', 2.095, 2.104, 0.07, 0.83, 0.89),
    // The hood sloping to the nose, the fender tops beside it, the black cowl with the wipers
    full('p', 0.89, 1.85, 0.86, 0.86, 0.97), full('p', 0.95, 1.6, 0.84, 0.97, 1.0), full('p', 1.6, 2.04, 0.82, 0.95, 0.98),
    full('k', 0.84, 0.95, 0.8, 0.99, 1.03), full('k', 0.8, 0.84, 0.82, 1.03, 1.09),
    // The openings, stepped round each tire, the charcoal moldings round them and the black wheel wells
    full('p', 0.89, 1.01, 0.86, 0.56, 0.86), full('p', 1.01, 1.13, 0.86, 0.68, 0.86), full('p', 1.13, 1.49, 0.86, 0.79, 0.86),
    full('p', 1.49, 1.61, 0.86, 0.68, 0.86), full('p', 1.61, 1.85, 0.86, 0.56, 0.86), full('p', 1.73, 1.85, 0.86, 0.4, 0.56),
    sym('k', 0.89, 1.01, 0.855, 0.875, 0.52, 0.62), sym('k', 1.01, 1.13, 0.855, 0.875, 0.64, 0.73), sym('k', 1.13, 1.49, 0.855, 0.875, 0.75, 0.83),
    sym('k', 1.49, 1.61, 0.855, 0.875, 0.64, 0.73), sym('k', 1.61, 1.73, 0.855, 0.875, 0.52, 0.62),
    sym('k', 1.71, 1.75, 0.855, 0.875, 0.38, 0.56),
    full('k', 0.92, 1.7, 0.62, 0.42, 0.84),
    full('p', -1.73, -1.61, 0.86, 0.56, 0.9), full('p', -1.61, -1.49, 0.86, 0.68, 0.9), full('p', -1.49, -1.13, 0.86, 0.79, 0.9),
    full('p', -1.13, -1.01, 0.86, 0.68, 0.9), full('p', -1.01, -0.89, 0.86, 0.56, 0.9),
    sym('k', -1.73, -1.61, 0.855, 0.875, 0.52, 0.62), sym('k', -1.61, -1.49, 0.855, 0.875, 0.64, 0.73), sym('k', -1.49, -1.13, 0.855, 0.875, 0.75, 0.83),
    sym('k', -1.13, -1.01, 0.855, 0.875, 0.64, 0.73), sym('k', -1.01, -0.89, 0.855, 0.875, 0.52, 0.62),
    sym('k', -1.75, -1.71, 0.855, 0.875, 0.38, 0.56),
    full('k', -1.7, -0.92, 0.62, 0.42, 0.84),
    // The four-door body to the window line, the charcoal cladding along the sills, door handles and the mirrors
    full('p', -0.89, 0.89, 0.86, 0.42, 1.09), full('p', -1.73, -0.89, 0.86, 0.9, 1.09), full('p', -2.21, -1.73, 0.86, 0.6, 1.09),
    sym('k', -0.89, 0.89, 0.855, 0.868, 0.3, 0.48),
    sym('ks', 0.02, 0.15, 0.86, 0.867, 0.95, 0.98), sym('ks', -0.98, -0.85, 0.86, 0.867, 0.95, 0.98),
    sym('k', 0.62, 0.76, 0.86, 1.0, 1.11, 1.25), sym('k', 0.7, 0.78, 0.82, 0.86, 1.09, 1.14),
    // The back: the charcoal bumper with the plate in its middle, the tall tail lamps in the corners (a reversing lamp in
    // each) wrapping onto the sides, the tailgate with its rear window, and the covered spare wheel hung on it
    full('k', -2.25, -2.0, 0.42, 0.32, 0.6), sym('k', -2.24, -1.76, 0.42, 0.86, 0.32, 0.6), full('k', -2.08, -1.9, 0.8, 0.26, 0.32),
    full('k', -2.254, -2.25, 0.18, 0.39, 0.56), full('w', -2.258, -2.254, 0.16, 0.41, 0.54),
    sym('tl', -2.222, -2.205, 0.66, 0.86, 0.8, 1.08), sym('w', -2.222, -2.205, 0.66, 0.86, 0.73, 0.8), sym('tl', -2.222, -2.205, 0.66, 0.86, 0.6, 0.73),
    sym('tl', -2.2, -2.08, 0.86, 0.866, 0.64, 1.06),
    full('g', -2.218, -2.21, 0.62, 1.2, 1.58),
    full('k', -2.34, -2.215, 0.1, 0.545, 1.215), full('k', -2.34, -2.215, 0.2, 0.59, 1.17), full('k', -2.34, -2.215, 0.29, 0.66, 1.1),
    full('k', -2.335, -2.215, 0.33, 0.76, 1.0),
    [['c', -2.3, -2.1, -0.56, -0.48, 0.27, 0.33]],
    // The greenhouse: the raked windshield in steps over tall side glass, painted A-pillars beside it, black B- and
    // C-pillars, the painted D-pillars round the tail lamps, and the roof with its rain gutters
    full('g', -2.15, 0.85, 0.825, 1.09, 1.22), full('g', -2.15, 0.66, 0.81, 1.22, 1.36), full('g', -2.15, 0.47, 0.795, 1.36, 1.5), full('g', -2.15, 0.3, 0.78, 1.5, 1.615),
    sym('r', 0.78, 0.86, 0.81, 0.84, 1.09, 1.22), sym('r', 0.59, 0.67, 0.795, 0.825, 1.22, 1.36), sym('r', 0.4, 0.48, 0.78, 0.81, 1.36, 1.5), sym('r', 0.23, 0.31, 0.765, 0.795, 1.5, 1.615),
    sym('rk', -0.42, -0.34, 0.8, 0.83, 1.09, 1.615), sym('rk', -1.24, -1.16, 0.8, 0.83, 1.09, 1.615), sym('r', -2.21, -1.98, 0.79, 0.86, 1.09, 1.615),
    full('r', -2.21, 0.32, 0.78, 1.615, 1.66), full('r', -2.12, 0.2, 0.7, 1.66, 1.675),
    full('r', -2.218, -2.21, 0.64, 1.58, 1.615), sym('r', -2.218, -2.21, 0.62, 0.79, 1.09, 1.615))},
  ix: {dash: '#3a3b3d', trim: '#6c6b67', hoodY: 0.66, wheel: 4, cluster: 'box', upright: true},
  // The smooth body: a tall, softly rounded box; the charcoal moldings stepping out round both openings and along the
  // sills, the raked windshield, a long flat roof, the upright tailgate; lamps, grille, seams and handles as patches;
  // the charcoal bumpers, the spare on the tailgate, mirrors and the underbody as parts; five-spoke alloys
  smooth: {
    W: 0.875, nose: [1.9, 2.1, 3.6], tail: [-2.17, -2.215, 6], arch: [0.42, 0.36], track: 0.7675,
    wv: [[-2.215, 0.983], [-1.82, 0.983], [-1.76, 1], [-0.86, 1], [-0.8, 0.983], [0.8, 0.983], [0.86, 1], [1.76, 1], [1.82, 0.983], [2.1, 0.983]],
    fender: {z: 0.86, in: [[-1.82, 0], [-1.76, 0.015], [-0.86, 0.015], [-0.8, 0], [0.8, 0], [0.86, 0.015], [1.76, 0.015], [1.82, 0]]},
    zs: [[-2.215, 1.08], [-2.16, 1.09], [0.78, 1.09], [0.84, 1.07], [0.92, 1.0], [1.2, 0.995], [1.7, 0.98], [1.95, 0.96], [2.06, 0.93], [2.1, 0.89]],
    cr: [[-2.215, 0], [-2.1, 0.006], [0.8, 0.006], [0.95, 0.014], [1.85, 0.014], [2.1, 0]],
    zb: [[-2.215, 0.6], [-2.0, 0.6], [-1.8, 0.4], [-0.9, 0.3], [0.9, 0.3], [1.8, 0.4], [1.95, 0.62], [2.1, 0.64]],
    rt: [[-2.215, 0.05], [0.78, 0.05], [0.95, 0.08], [2.1, 0.08]], rb: 0.05, bulge: 0.02,
    gh: {
      zr: [[-2.2, 1.645], [-2.15, 1.666], [-1.6, 1.675], [0.0, 1.675], [0.18, 1.655], [0.3, 1.6], [0.5, 1.45], [0.7, 1.27], [0.86, 1.1]],
      Wb: 0.83, Wt: [[-2.2, 0.76], [0.0, 0.77], [0.4, 0.75], [0.86, 0.74]],
      ws: [0.24, 0.21], side: [0.8, -1.98, 0.03, 1.15], pillars: [[-0.42, -0.34, 'trim'], [-1.24, -1.16, 'trim']],
      back: {win: [1.2, 1.58], inset: 0.2}, belt: 0.7, edge: 1},
    decals: [
      // The face: the wide headlamps either side of the slim black grille, amber side markers round the corners
      ['nose', 0.37, 0.8, 0.78, 0.93, 'trim'], ['nose', 0.38, 0.79, 0.79, 0.92, 'lens', {lens: 1, off: 0.006}],
      ['nose', -0.36, 0.36, 0.78, 0.93, 'trim'], ['nose', -0.34, 0.34, 0.85, 0.86, 'seam', {off: 0.005}], ['nose', 0.9, 1.0, 0.8, 0.86, 'amber'],
      // The moldings round the openings
      ...[-1.31, 1.31].flatMap(ua => Array.from({length: 34}, (_, i) => { const z = 0.45 + i * 0.012, dz = z + 0.006 - 0.36, ri = Math.sqrt(Math.max(0, 0.42 ** 2 - dz * dz)), ro = Math.sqrt(Math.max(0, 0.48 ** 2 - dz * dz)); return !ro ? [] : ri ? [['side', ua + ri, ua + ro, z, z + 0.012, '#4d4f51', {off: 0.004}], ['side', ua - ro, ua - ri, z, z + 0.012, '#4d4f51', {off: 0.004}]] : [['side', ua - ro, ua + ro, z, z + 0.012, '#4d4f51', {off: 0.004}]]; }).flat()),
      // The cladding along the sills, door shut lines, handles; the hood's shut line and the black cowl
      ['side', -0.86, 0.86, 0.3, 0.48, '#4d4f51', {off: 0.004}],
      ['side', 0.83, 0.836, 0.48, 1.08, 'seam'], ['side', -0.36, -0.354, 0.48, 1.08, 'seam'], ['side', -0.4, -0.394, 0.48, 1.08, 'seam'],
      ['side', -1.2, -1.194, 0.9, 1.08, 'seam'], ['side', -0.89, -0.884, 0.48, 0.9, 'seam'],
      ['side', 0.02, 0.15, 0.95, 0.98, 'trim', {off: 0.004}], ['side', -0.98, -0.85, 0.95, 0.98, 'trim', {off: 0.004}],
      ['top', 0.95, 0.96, -0.8, 0.8, 'seam'], ['top', 0.82, 0.94, -0.78, 0.78, 'trim'],
      // The back: the tall tail lamps wrapping round the corners with their reversing lamps, the tailgate's edges
      ['tail', 0.64, 0.98, 0.8, 1.08, 'red'], ['tail', 0.64, 0.98, 0.73, 0.8, 'clear'], ['tail', 0.64, 0.98, 0.6, 0.73, 'red'],
      ['tail', 0.6, 0.612, 0.6, 1.6, 'seam']],
    parts: [
      // The charcoal bumpers: the front's slot intake, lip, turn and fog lamps; the rear's plate
      ['round', 1.95, 2.17, -0.85, 0.85, 0.31, 0.66, '#4d4f51', {rr: 0.06}], ['round', 1.76, 1.98, 0.8, 0.865, 0.32, 0.64, '#4d4f51', {rr: 0.03}],
      ['box', 2.165, 2.175, -0.4, 0.4, 0.39, 0.51, 'trim', {one: true}], ['round', 1.95, 2.12, -0.74, 0.74, 0.25, 0.32, 'trim', {rr: 0.02}],
      ['box', 2.13, 2.146, 0.56, 0.78, 0.52, 0.59, 'amber'], ['box', 2.135, 2.148, 0.46, 0.55, 0.38, 0.45, 'lens', {lens: 1}],
      ['round', -2.25, -1.95, -0.85, 0.85, 0.32, 0.6, '#4d4f51', {rr: 0.06}], ['round', -2.0, -1.76, 0.8, 0.865, 0.32, 0.6, '#4d4f51', {rr: 0.03}],
      ['box', -2.256, -2.248, -0.16, 0.16, 0.41, 0.54, 'plate', {one: true}],
      // The badge, the spare wheel in its cover on the tailgate, the tailgate handle
      ['box', 2.07, 2.1, -0.07, 0.07, 0.83, 0.89, 'chrome', {one: true}],
      ['cyl', -2.34, -2.22, -0.335, 0.335, 0.545, 1.215, 'trim', {axis: 'u', one: true}], ['cyl', -2.346, -2.33, -0.2, 0.2, 0.68, 1.08, '#4d4f51', {axis: 'u', one: true}],
      ['box', -2.23, -2.21, 0.42, 0.56, 1.12, 1.15, 'trim'],
      // Mirrors
      ['round', 0.62, 0.76, 0.86, 1.0, 1.11, 1.25, 'trim', {rr: 0.03}], ['box', 0.7, 0.78, 0.8, 0.87, 1.09, 1.14, 'trim'],
      // Underneath: the subframe, the rear differential and shafts, the fuel tank, the tailpipe, mud guards
      ['box', 1.05, 1.9, -0.5, 0.5, 0.24, 0.32, 'under', {one: true}], ['round', -1.42, -1.2, -0.2, 0.2, 0.24, 0.42, 'under', {rr: 0.06, one: true}],
      ['cyl', -1.36, -1.26, -0.62, 0.62, 0.3, 0.36, 'under', {axis: 'v', one: true}], ['box', -1.05, -0.45, -0.5, 0.5, 0.26, 0.4, 'under', {one: true}],
      ['cyl', -2.3, -2.1, -0.56, -0.48, 0.27, 0.33, 'chrome', {axis: 'u'}],
      ['box', 0.87, 0.885, 0.66, 0.85, 0.26, 0.5, 'rubber'], ['box', -1.75, -1.735, 0.66, 0.85, 0.26, 0.5, 'rubber']],
    wheel: {style: 'alloy', spokes: 5, hub: '#b8bab6'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.crv97.cab3d = {parts: CARS.crv97.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.15, 0.85, -0.825, 0.825, 1.09, 1.615]])};
