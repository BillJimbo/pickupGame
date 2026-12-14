// The 1990 VW Cabriolet (Typ 155, the Karmann-built Mk1 Golf convertible, US market): the 1988 facelift with
// body-colored wraparound bumpers, arch flares and side skirts, the US cars' rectangular sealed-beam headlamps beside a
// black grille, the basket-handle roll bar behind the doors and the soft top folded in a tall stack on the rear deck.
// The 2H 1.8 eight valve (94 hp, 136 Nm) and the 020 five-speed. Its real size: 3.965 m long, 1.64 wide over the
// flares, 1.395 high with the top up (1.345 over the roll bar with it down, as modeled), 2.40 m between the axles,
// 1.40 m track, 185/60HR14 tires on alloys
CARS.cabrio90 = rosterCar('cabrio90', {
  short: 'Cabriolet', year: 1990, drive: 'front', mass: 1020, r: 0.28, fd: 3.67, gears: [3.45, 2.12, 1.44, 1.13, 0.89], rev: 3.17,
  hp: 94, hpRpm: 5800, peakTq: 136, tqPeak: 3000, idle: 850, redline: 6300, gaugeMax: 7000, wb: 2.4, front: 0.62, cyl: 4, inertia: 4.5,
  grip: [0.91, 0.91], eyeH: 1.1, eyeHor: 0.45, paint: '#a8322d', gate: 'l5', frontDriveShare: 0.5,
  engine: '1.8 eight valve: 94 hp at 5,800 rpm, 136 Nm at 3,000 rpm', note: 'Roof down, roll bar up. A Golf with a tan',
  blurb: 'A 1990 VW Cabriolet: a Mk1 Golf with the roof cut off, a basket-handle roll bar and a soft top folded on the back.',
  dims: {len: 3.965, wid: 1.64, hgt: 1.345},
  shape: {track: 0.695, tw: 0.093, hub: '#b9bbb8', axles: [-1.2, 1.2], parts: parts(
    // The facelift's body-colored bumper wrapping back to the arches, a black rub strip round it, the amber turn
    // signals and side markers under the strip, the black air dam below
    nose(1.86, 1.955, 0.8, 0.29, 0.47, 0.45), sym('p', 1.62, 1.86, 0.7, 0.81, 0.29, 0.47),
    full('k', 1.955, 1.968, 0.76, 0.385, 0.42), sym('k', 1.62, 1.9, 0.81, 0.818, 0.385, 0.42),
    sym('am', 1.955, 1.964, 0.56, 0.7, 0.32, 0.365), sym('am', 1.7, 1.78, 0.81, 0.816, 0.32, 0.365),
    full('k', 1.84, 1.93, 0.74, 0.22, 0.29),
    // The upright face: the black grille with the round badge, a rectangular sealed beam each side in a black bezel
    nose(1.62, 1.905, 0.8, 0.47, 0.745, 0.4),
    full('k', 1.905, 1.913, 0.39, 0.52, 0.7), full('k', 1.913, 1.916, 0.39, 0.6, 0.612), full('k', 1.913, 1.916, 0.39, 0.56, 0.572),
    full('c', 1.916, 1.922, 0.045, 0.575, 0.665),
    sym('k', 1.9, 1.91, 0.39, 0.66, 0.53, 0.72), sym('hl', 1.905, 1.915, 0.42, 0.63, 0.555, 0.7),
    // The short flat hood stepping up to the black cowl; the front fenders over open arches with the facelift's flares
    full('p', 1.3, 1.62, 0.79, 0.62, 0.768), full('p', 0.87, 1.3, 0.79, 0.62, 0.8), full('k', 0.8, 0.87, 0.74, 0.8, 0.835),
    sym('p', 1.54, 1.62, 0.7, 0.8, 0.29, 0.62),
    sym('p', 0.87, 1.535, 0.79, 0.82, 0.585, 0.635), sym('p', 1.5, 1.545, 0.8, 0.82, 0.29, 0.585), sym('p', 0.865, 0.9, 0.8, 0.82, 0.25, 0.585),
    full('k', 0.88, 1.52, 0.6, 0.24, 0.62),                                                               // the wheel wells
    // The long doors and the side skirts, the rub strip carried along them, the shut lines and the push-button handles
    full('p', -0.87, 0.87, 0.805, 0.25, 0.88), sym('p', -0.87, 0.87, 0.805, 0.822, 0.24, 0.34),
    sym('ks', -0.87, 0.87, 0.805, 0.811, 0.395, 0.425),
    sym('ks', 0.795, 0.801, 0.805, 0.809, 0.34, 0.87), sym('ks', -0.306, -0.3, 0.805, 0.809, 0.34, 0.875),
    sym('ks', -0.27, -0.17, 0.805, 0.813, 0.79, 0.815),
    // The black door mirrors at the windshield's foot
    sym('k', 0.62, 0.74, 0.81, 0.93, 0.9, 0.99), sym('k', 0.66, 0.72, 0.75, 0.81, 0.875, 0.92),
    // The rear quarters over their arches and flares, the tail and the trunk lid
    full('p', -1.535, -0.87, 0.79, 0.62, 0.89),
    sym('p', -1.535, -0.87, 0.79, 0.82, 0.585, 0.635), sym('p', -0.905, -0.865, 0.8, 0.82, 0.25, 0.585), sym('p', -1.545, -1.5, 0.8, 0.82, 0.29, 0.585),
    full('k', -1.52, -0.88, 0.6, 0.24, 0.62),
    full('p', -1.95, -1.535, 0.8, 0.3, 0.89), full('p', -1.95, -1.58, 0.74, 0.89, 0.912),
    sym('ks', -1.535, -0.87, 0.79, 0.796, 0.395, 0.425), sym('tr', -1.86, -1.78, 0.81, 0.816, 0.32, 0.365),
    // The tail: big lamps in the corners with amber and white inboard, the plate between them in its recess, the
    // body-colored bumper with its rub strip, the black valance and the tailpipe on the right
    sym('tl', -1.958, -1.95, 0.4, 0.78, 0.53, 0.72), sym('am', -1.962, -1.958, 0.41, 0.5, 0.635, 0.71), sym('w', -1.962, -1.958, 0.41, 0.5, 0.54, 0.625),
    full('k', -1.954, -1.95, 0.19, 0.53, 0.725), full('w', -1.958, -1.954, 0.153, 0.55, 0.7),
    [['p', -2.0, -1.9, -0.45, 0.45, 0.29, 0.48]], sym('p', -1.99, -1.9, 0.45, 0.8, 0.29, 0.48), sym('p', -1.9, -1.56, 0.7, 0.81, 0.29, 0.48),
    full('k', -2.008, -1.995, 0.76, 0.385, 0.42), sym('k', -1.94, -1.58, 0.81, 0.818, 0.385, 0.42),
    full('k', -1.98, -1.88, 0.72, 0.22, 0.29), [['c', -2.03, -1.92, 0.4, 0.48, 0.21, 0.27]],
    // The windshield in its body-colored frame, raked in steps, and the header rail the top latches to
    full('g', 0.7, 0.84, 0.7, 0.88, 1.02), full('g', 0.56, 0.7, 0.7, 1.02, 1.16), full('g', 0.42, 0.56, 0.7, 1.16, 1.29),
    sym('r', 0.7, 0.84, 0.7, 0.76, 0.88, 1.02), sym('r', 0.56, 0.7, 0.7, 0.75, 1.02, 1.16), sym('r', 0.42, 0.56, 0.7, 0.74, 1.16, 1.29),
    full('r', 0.4, 0.53, 0.74, 1.29, 1.32),
    // The basket-handle roll bar: posts flaring into the body behind the doors, the bar over the top, padded inside
    sym('r', -0.46, -0.24, 0.64, 0.8, 0.88, 1.0), sym('r', -0.44, -0.27, 0.63, 0.77, 1.0, 1.27), full('r', -0.43, -0.28, 0.77, 1.27, 1.345),
    sym('rk', -0.43, -0.28, 0.62, 0.63, 1.0, 1.255), full('rk', -0.42, -0.29, 0.62, 1.255, 1.27),
    // The cockpit: the dash, the wheel on the left, the front seats with their headrests, the rear bench's back
    full('i', -1.02, 0.8, 0.7, 0.875, 0.888), full('i', 0.46, 0.7, 0.7, 0.888, 0.97), [['k', 0.24, 0.28, -0.48, -0.16, 0.9, 1.08]],
    sym('i', -0.3, -0.18, 0.12, 0.6, 0.888, 1.1), sym('i', -0.29, -0.21, 0.24, 0.48, 1.1, 1.21), full('i', -1.02, -0.92, 0.62, 0.888, 1.0),
    // The soft top folded down in its black boot, stacked high on the rear deck as on every Mk1 Cabriolet
    full('k', -1.62, -1.0, 0.72, 0.89, 1.06), full('k', -1.56, -1.06, 0.68, 1.06, 1.12))},
  ix: {dash: '#1a1a1a', trim: '#2a2a2a', hoodY: 0.655, open: true, wheel: 4, cluster: 'box'},
  // The smooth body: crisp, flat-sided Giugiaro panels with tight radii, the upright face and tail, flares round the
  // arches; the open cockpit with the windshield in its painted frame, the roll bar and the stacked top as parts
  smooth: {
    W: 0.82, nose: [1.7, 1.915, 4], tail: [-1.82, -1.955, 4], arch: [0.335, 0.28], bulge: 0.02,
    wv: [[-1.955, 0.975], [-1.6, 0.982], [-1.52, 1.0], [-0.88, 1.0], [-0.8, 0.982], [0.8, 0.982], [0.88, 1.0], [1.52, 1.0], [1.6, 0.982], [1.915, 0.975]],
    zs: [[-1.955, 0.86], [-1.935, 0.9], [-1.85, 0.912], [-1.58, 0.91], [-1.1, 0.892], [-0.4, 0.88], [0.78, 0.875], [0.86, 0.84],
      [0.95, 0.815], [1.3, 0.795], [1.62, 0.77], [1.87, 0.75], [1.915, 0.72]],
    cr: [[-1.955, 0], [-1.85, 0.008], [-1.6, 0.008], [-1.5, 0], [0.86, 0], [0.95, 0.012], [1.8, 0.01], [1.915, 0]],
    zb: [[-1.955, 0.3], [-1.85, 0.26], [-1.5, 0.245], [1.5, 0.245], [1.85, 0.26], [1.915, 0.3]],
    rt: [[-1.955, 0.035], [-1.5, 0.035], [0.86, 0.035], [1.915, 0.04]], rb: 0.035,
    open: [{u: [-1.0, 0.8], floor: 0.42, wall: 0.06, mat: 'cabin'}],
    wsFrame: {u: [0.84, 0.42], z: [0.87, 1.3], w: [0.73, 0.7], bow: 0.05, t: 0.035, mat: 'paint'},
    decals: [
      ['nose', -0.39, 0.39, 0.52, 0.7, 'trim'], ['nose', -0.39, 0.39, 0.6, 0.612, 'under', {off: 0.004}], ['nose', -0.39, 0.39, 0.56, 0.572, 'under', {off: 0.004}],   // the grille
      ['nose', 0.39, 0.66, 0.53, 0.72, 'trim'], ['nose', 0.42, 0.63, 0.555, 0.7, 'lens', {lens: 1, off: 0.005}],   // the headlamps
      ['top', 0.87, 1.9, 0.765, 0.771, 'seam'], ['top', 0.8, 0.87, -0.74, 0.74, 'trim'],                          // hood shut lines, cowl
      ['side', 0.795, 0.801, 0.34, 0.86, 'seam'], ['side', -0.306, -0.3, 0.34, 0.875, 'seam'],
      ['side', -0.27, -0.17, 0.79, 0.815, 'trim', {off: 0.004}],                                                 // doors, handles
      ['side', -0.86, 0.86, 0.395, 0.425, 'trim', {off: 0.004}], ['side', -1.86, -1.56, 0.395, 0.425, 'trim', {off: 0.004}],
      ['side', -1.86, -1.78, 0.32, 0.365, 'dred', {off: 0.004}],
      ['top', -1.95, -1.58, 0.735, 0.741, 'seam'], ['top', -1.586, -1.58, -0.74, 0.74, 'seam'],                  // the trunk lid
      ['tail', 0.4, 0.78, 0.53, 0.72, 'red'], ['tail', 0.41, 0.5, 0.635, 0.71, 'amber', {off: 0.005}], ['tail', 0.41, 0.5, 0.54, 0.625, 'clear', {off: 0.005}]],
    parts: [
      ['round', 1.84, 1.965, -0.8, 0.8, 0.28, 0.47, 'paint', {rr: 0.05}], ['round', 1.56, 1.9, 0.7, 0.815, 0.28, 0.47, 'paint', {rr: 0.04}],
      ['round', 1.945, 1.972, -0.76, 0.76, 0.385, 0.42, 'trim', {rr: 0.008}], ['round', 1.62, 1.9, 0.805, 0.822, 0.385, 0.42, 'trim', {rr: 0.008}],
      ['box', 1.955, 1.966, 0.56, 0.7, 0.32, 0.365, 'amber'], ['box', 1.7, 1.78, 0.812, 0.819, 0.32, 0.365, 'amber'],
      ['round', 1.82, 1.93, -0.74, 0.74, 0.22, 0.3, 'trim', {rr: 0.02}],                                      // the front bumper
      ['round', -2.005, -1.88, -0.8, 0.8, 0.28, 0.48, 'paint', {rr: 0.05}], ['round', -1.92, -1.56, 0.7, 0.815, 0.28, 0.48, 'paint', {rr: 0.04}],
      ['round', -2.012, -1.98, -0.76, 0.76, 0.385, 0.42, 'trim', {rr: 0.008}], ['round', -1.94, -1.58, 0.805, 0.822, 0.385, 0.42, 'trim', {rr: 0.008}],
      ['round', -1.98, -1.88, -0.72, 0.72, 0.22, 0.29, 'trim', {rr: 0.02}],                                   // the rear bumper
      ['cyl', -2.03, -1.9, 0.4, 0.48, 0.21, 0.27, 'chrome', {axis: 'u', one: 1}],                              // the tailpipe
      ['box', 1.905, 1.922, -0.045, 0.045, 0.575, 0.665, 'chrome'],                                            // the badge
      ['box', -1.962, -1.95, -0.19, 0.19, 0.53, 0.725, 'trim'], ['box', -1.966, -1.962, -0.153, 0.153, 0.55, 0.7, 'plate'],   // the plate
      ['round', 0.62, 0.74, 0.8, 0.93, 0.9, 0.99, 'trim', {rr: 0.03}], ['box', 0.66, 0.72, 0.75, 0.81, 0.875, 0.92, 'trim'],   // mirrors
      ['round', -0.46, -0.25, 0.63, 0.8, 0.8, 1.3, 'paint', {rr: 0.04}], ['round', -0.43, -0.28, -0.78, 0.78, 1.25, 1.345, 'paint', {rr: 0.04}],   // roll bar
      ['round', -1.62, -1.0, -0.72, 0.72, 0.84, 1.07, 'cloth', {rr: 0.07}], ['round', -1.57, -1.06, -0.67, 0.67, 1.0, 1.12, 'cloth', {rr: 0.05}],   // the top
      ['round', 0.46, 0.8, -0.7, 0.7, 0.62, 0.97, 'cabin', {rr: 0.04}], ['cyl', 0.24, 0.27, -0.48, -0.16, 0.88, 1.1, 'black', {axis: 'u', one: 1}],
      ['round', -0.32, -0.18, 0.12, 0.6, 0.45, 1.1, 'cabin', {rr: 0.04}], ['round', -0.3, -0.21, 0.24, 0.48, 1.08, 1.21, 'cabin', {rr: 0.03}],
      ['round', -1.04, -0.92, -0.64, 0.64, 0.45, 1.0, 'cabin', {rr: 0.04}]],                                // dash, wheel, seats
    wheel: {style: 'alloy', spokes: 8, hub: '#b9bbb8'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.cabrio90.cab3d = {parts: CARS.cabrio90.shape.parts.filter(p => p[0] !== 'g').concat([['g', 0.42, 0.84, -0.7, 0.7, 0.88, 1.29]])};
