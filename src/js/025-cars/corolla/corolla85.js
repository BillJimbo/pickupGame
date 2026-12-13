// The 1985 Toyota Corolla DX sedan (AE82, the E80 generation's front-drive sedan, US market 1984-87): the first
// front-drive Corolla, a crisp wedge-shaped four-door. The 4A-C 1.6 single cam (12 valves, a feedback carburetor:
// 70 hp at 4,800 rpm, 115 Nm at 2,800 rpm), the C50-family five-speed (3.545, 1.904, 1.31, 0.969, 0.815, reverse 3.25)
// with a 3.722 final drive; 955 kg. US size: 4.19 m long over the 5 mph bumpers, 1.635 m wide, 1.365 m high, 2.43 m
// between the axles, a 1.42 m track, 175/70SR13 tires under full wheel covers. Rectangular sealed-beam headlamps
// beside a slatted grille, amber corner lamps wrapping round, black bumpers with a bright strip, black window frames.
defineCar('corolla85', {
  car: {
    fuel: 'carb',
    short: 'Corolla DX', year: 1985, drive: 'front', mass: 955, r: 0.288, fd: 3.722, gears: [3.545, 1.904, 1.31, 0.969, 0.815], rev: 3.25,
    hp: 70, hpRpm: 4800, peakTq: 115, tqPeak: 2800, idle: 750, redline: 6000, gaugeMax: 8000, wb: 2.43, front: 0.62, cyl: 4,
    grip: [0.86, 0.86], eyeH: 1.1, paint: '#7d93ad', lowFrac: 0.68, cgH: 0.52, dragMul: 1.0,
    engine: '4A-C 1.6 single cam, carbureted: 70 hp at 4,800 rpm, 115 Nm at 2,800 rpm', note: 'Light, honest and slow. It will outlive you',
    blurb: 'A 1985 Corolla DX sedan: the first front-drive Corolla, a carbureted 1.6 single cam and a five-speed in a crisp little four-door wedge. The car everybody\'s aunt had, and it is still running.',
    dims: {len: 4.19, wid: 1.635, hgt: 1.365},
    // Its real size: 4.19 m long, 1.635 wide, 1.365 high, axles 2.43 m apart, a 1.42 m track, 175/70SR13 tires
    shape: {track: 0.71, tw: 0.085, hub: '#a6a8a6', axles: [-1.215, 1.215], parts: parts(
      // The 5 mph bumper in black (a middle, two corners and the ends wrapping back), a bright strip along its face, the
      // black lip under it
      [['k', 2.0, 2.12, -0.45, 0.45, 0.3, 0.48]], sym('k', 2.0, 2.1, 0.45, 0.78, 0.3, 0.48), sym('k', 1.9, 2.04, 0.78, 0.816, 0.3, 0.48),
      full('c', 2.12, 2.135, 0.62, 0.38, 0.405), full('k', 1.92, 2.0, 0.68, 0.22, 0.3),
      // The face: the slatted grille with the badge, a rectangular sealed-beam headlamp each side in a black bezel, the
      // amber corner lamps wrapping round the fenders; the panel and fender fronts behind them
      nose(1.9, 2.0, 0.815, 0.3, 0.725, 0.36),
      full('k', 2.0, 2.012, 0.36, 0.53, 0.69), full('c', 2.012, 2.016, 0.36, 0.58, 0.59), full('c', 2.012, 2.016, 0.36, 0.63, 0.64),
      full('c', 2.016, 2.024, 0.055, 0.59, 0.65),                                                          // the badge
      sym('k', 1.996, 2.006, 0.36, 0.64, 0.54, 0.71), sym('hl', 2.0, 2.012, 0.38, 0.62, 0.56, 0.69),
      sym('am', 1.97, 2.0, 0.64, 0.79, 0.56, 0.69), sym('am', 1.86, 1.97, 0.8, 0.818, 0.56, 0.69),
      nose(1.57, 1.9, 0.815, 0.27, 0.745),
      // The hood sloping down to the nose in steps, the black cowl; the arches left open over the wheels
      full('p', 1.22, 1.57, 0.815, 0.6, 0.772), full('p', 0.86, 1.22, 0.815, 0.6, 0.8), full('p', 1.2, 1.9, 0.62, 0.745, 0.76),
      full('k', 0.78, 0.88, 0.76, 0.8, 0.842),
      full('k', 0.9, 1.53, 0.62, 0.2, 0.6),                                                                // the wheel wells
      // The four doors, the belt rising a little toward the back, the black sills; the rear quarters and the tall trunk
      full('p', 0.0, 0.86, 0.815, 0.24, 0.85), full('p', -0.86, 0.0, 0.815, 0.24, 0.865), sym('k', -0.86, 0.86, 0.8, 0.818, 0.22, 0.29),
      full('p', -1.57, -0.86, 0.815, 0.6, 0.885), full('k', -1.53, -0.9, 0.62, 0.2, 0.6),
      [['p', -1.98, -1.57, -0.3, 0.3, 0.27, 0.905]], sym('p', -1.98, -1.57, 0.3, 0.81, 0.27, 0.9),
      full('p', -1.98, -1.42, 0.75, 0.9, 0.92),                                                            // the trunk lid
      // The broad black side molding (fender, doors, quarter) and the door handles
      sym('ks', 1.57, 1.86, 0.815, 0.822, 0.5, 0.55), sym('ks', -0.86, 0.86, 0.815, 0.822, 0.5, 0.55), sym('ks', -1.95, -1.57, 0.815, 0.822, 0.5, 0.55),
      sym('ks', -0.06, 0.04, 0.815, 0.822, 0.76, 0.785), sym('ks', -0.94, -0.84, 0.815, 0.822, 0.77, 0.795),
      // Mirrors on the doors, black
      sym('k', 0.62, 0.74, 0.815, 0.94, 0.88, 0.98), sym('k', 0.66, 0.72, 0.76, 0.815, 0.85, 0.89),
      // The greenhouse, narrower than the body: the windshield raked in steps, the side glass in black frames and the
      // flat roof; the black B-pillar and the rear door's fixed-glass division bar; the rear window sloping to the trunk
      // between the C-pillars
      full('g', -0.98, 0.8, 0.76, 0.86, 1.0), full('g', -0.98, 0.55, 0.74, 1.0, 1.15), full('g', -0.98, 0.3, 0.72, 1.15, 1.315),
      full('r', -1.0, 0.3, 0.7, 1.315, 1.365), sym('rk', -1.0, 0.3, 0.7, 0.712, 1.295, 1.317),
      sym('rk', -0.16, -0.1, 0.755, 0.765, 0.86, 1.0), sym('rk', -0.16, -0.1, 0.735, 0.745, 1.0, 1.15), sym('rk', -0.16, -0.1, 0.715, 0.725, 1.15, 1.315),
      sym('rk', -0.8, -0.78, 0.755, 0.765, 0.86, 1.0), sym('rk', -0.8, -0.78, 0.735, 0.745, 1.0, 1.15), sym('rk', -0.8, -0.78, 0.715, 0.725, 1.15, 1.3),
      full('g', -1.15, -0.98, 0.68, 0.9, 1.26), full('g', -1.3, -1.15, 0.66, 0.9, 1.12), full('g', -1.42, -1.3, 0.64, 0.9, 0.99),
      sym('r', -1.15, -0.98, 0.68, 0.76, 0.885, 1.26), sym('r', -1.3, -1.15, 0.66, 0.78, 0.885, 1.12), sym('r', -1.42, -1.3, 0.64, 0.8, 0.885, 0.99),
      // The tail: wide lamps wrapping round the corners, white reversing lamps inboard, a dark red garnish between them,
      // the plate in its black recess, the black bumper with its bright strip, the tailpipe on the left
      sym('tl', -1.995, -1.98, 0.46, 0.8, 0.62, 0.8), sym('tl', -1.97, -1.88, 0.81, 0.816, 0.62, 0.8), sym('w', -1.997, -1.98, 0.36, 0.46, 0.65, 0.76),
      full('tr', -1.99, -1.98, 0.36, 0.65, 0.78),
      full('k', -1.986, -1.98, 0.17, 0.46, 0.635), full('w', -1.99, -1.986, 0.152, 0.47, 0.62),
      [['k', -2.04, -1.96, -0.45, 0.45, 0.3, 0.46]], sym('k', -2.03, -1.96, 0.45, 0.78, 0.3, 0.46), sym('k', -2.0, -1.86, 0.78, 0.816, 0.3, 0.46),
      full('c', -2.055, -2.04, 0.62, 0.37, 0.395), full('k', -1.99, -1.9, 0.62, 0.22, 0.3),
      [['c', -2.03, -1.9, -0.55, -0.47, 0.2, 0.26]])},
    ix: {dash: '#1f2024', trim: '#3a3c44', hoodY: 0.645, wheel: 4, cluster: 'box'},
    // The smooth body: crisp, flat-sided early-eighties panels with tight radii, a hood sloping down to a squared-off
    // nose, a tall short trunk. The greenhouse: a well-raked windshield, a flat roof, the rear window running down to the
    // trunk, four doors' glass in black frames with a black B-pillar and the rear door's division bar. Lamps, grille,
    // garnish and moldings are patches; the black bumpers with their bright strips, the mirrors and the tailpipe are parts.
    smooth: {
      W: 0.815, nose: [1.82, 2.0, 3.2], tail: [-1.84, -1.98, 3.6], arch: [0.345, 0.29], bulge: 0.025,
      zs: [[-1.98, 0.86], [-1.94, 0.905], [-1.8, 0.92], [-1.42, 0.915], [-1.3, 0.9], [-0.9, 0.882], [0.0, 0.862], [0.8, 0.85], [0.86, 0.83],
        [0.95, 0.8], [1.3, 0.775], [1.7, 0.752], [1.95, 0.735], [2.0, 0.7]],
      cr: [[-1.98, 0], [-1.85, 0.01], [-1.5, 0.01], [-1.4, 0], [0.86, 0], [0.97, 0.015], [1.85, 0.012], [2.0, 0]],
      zb: [[-1.98, 0.31], [-1.92, 0.27], [-1.5, 0.245], [1.5, 0.235], [1.95, 0.24], [2.0, 0.29]],
      rt: [[-1.98, 0.04], [-1.4, 0.035], [0.86, 0.035], [1.1, 0.045], [2.0, 0.045]], rb: 0.04,
      gh: {
        zr: [[-1.45, 0.915], [-1.4, 0.95], [-1.3, 1.05], [-1.15, 1.19], [-1.02, 1.29], [-0.9, 1.33], [-0.6, 1.358], [-0.1, 1.365], [0.2, 1.355],
          [0.32, 1.32], [0.5, 1.2], [0.65, 1.07], [0.78, 0.94], [0.845, 0.845]],
        Wb: [[-1.45, 0.72], [-1.1, 0.77], [0.6, 0.775], [0.845, 0.74]],
        Wt: [[-1.45, 0.62], [-1.0, 0.68], [0.2, 0.69], [0.845, 0.64]],
        ws: [0.3, 0.27], rw: [-0.98, -1.01], side: [0.82, -1.04, 0.3, 0.885], pillars: [[-0.16, -0.1, 'trim'], [-0.8, -0.78, 'trim']], seal: 0.03},
      decals: [
        ['nose', -0.36, 0.36, 0.53, 0.69, 'trim'], ['nose', -0.36, 0.36, 0.58, 0.59, 'chrome', {off: 0.004}],
        ['nose', -0.36, 0.36, 0.63, 0.64, 'chrome', {off: 0.004}], ['nose', -0.055, 0.055, 0.59, 0.65, 'chrome', {off: 0.005}],   // grille, slats, badge
        ['nose', 0.36, 0.64, 0.54, 0.71, 'trim'], ['nose', 0.38, 0.62, 0.56, 0.69, 'lens', {lens: 1, off: 0.005}],             // the headlamps
        ['nose', 0.64, 0.95, 0.56, 0.69, 'amber'],                                                                            // corner lamps
        ['side', 1.57, 1.95, 0.5, 0.55, 'trim', {off: 0.004}], ['side', -0.86, 0.86, 0.5, 0.55, 'trim', {off: 0.004}],
        ['side', -1.95, -1.57, 0.5, 0.55, 'trim', {off: 0.004}],                                                             // the side molding
        ['side', 0.838, 0.846, 0.27, 0.85, 'seam'], ['side', -0.134, -0.126, 0.27, 0.86, 'seam'], ['side', -1.0, -0.992, 0.6, 0.88, 'seam'],
        ['side', -0.06, 0.04, 0.76, 0.785, 'trim', {off: 0.004}], ['side', -0.94, -0.84, 0.77, 0.795, 'trim', {off: 0.004}],  // door handles
        ['top', 0.95, 1.98, 0.74, 0.747, 'seam'], ['top', 0.84, 0.94, -0.75, 0.75, 'trim'],                                 // hood shut lines, cowl
        ['top', -1.96, -1.46, 0.75, 0.757, 'seam'], ['top', -1.46, -1.452, -0.75, 0.75, 'seam'],                            // the trunk lid
        ['tail', 0.46, 0.92, 0.62, 0.8, 'red'], ['tail', 0.36, 0.46, 0.65, 0.76, 'clear'], ['tail', -0.36, 0.36, 0.65, 0.78, 'dred'],
        ['tail', -0.17, 0.17, 0.46, 0.635, 'trim'], ['tail', -0.152, 0.152, 0.47, 0.62, 'plate', {off: 0.005}]],
      parts: [
        ['round', 1.99, 2.12, -0.79, 0.79, 0.3, 0.48, 'trim', {rr: 0.035}], ['round', 2.105, 2.135, -0.62, 0.62, 0.38, 0.405, 'chrome', {rr: 0.008}],
        ['round', 1.9, 2.04, 0.76, 0.818, 0.3, 0.48, 'trim', {rr: 0.025}], ['round', 1.92, 2.0, -0.68, 0.68, 0.22, 0.31, 'trim', {rr: 0.02}],
        ['round', -2.04, -1.96, -0.79, 0.79, 0.3, 0.46, 'trim', {rr: 0.03}], ['round', -2.055, -2.03, -0.62, 0.62, 0.37, 0.395, 'chrome', {rr: 0.008}],
        ['round', -2.0, -1.86, 0.76, 0.818, 0.3, 0.46, 'trim', {rr: 0.025}],                                                  // the bumpers
        ['round', 0.62, 0.74, 0.8, 0.94, 0.88, 0.98, 'trim', {rr: 0.03}],                                                      // the mirrors
        ['box', -2.03, -1.9, -0.55, -0.47, 0.2, 0.26, 'chrome', {back: 'liner'}]],                                             // the tailpipe
      wheel: {style: 'cover', hub: '#a6a8a6'}
    }
  },
  roster: {tier: 1, name: 'Toyota Corolla DX Sedan', price: 1300, years: [1984, 1987]},
  family: 'Toyota Corolla', gen: 'E80 FWD sedan (1984-87)',
  engine: ['Toyota 4A-C 1.6', 112], maker: 'toyota', engineCost: 500,
  swaps: ['corolla90', 'celica', 'ae86', 'mr291'],
  sound: ['sohc', {rasp: 0.35}],
  autoBox: {gears: [2.81, 1.549, 1.0], rev: 2.296},
  traffic: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.corolla85.cab3d = {parts: CARS.corolla85.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.98, 0.8, -0.76, 0.76, 0.86, 1.315]])};
