// The 1987 Buick Grand National, the turbocharged Regal coupe on GM's G-body: the sequential-injection, intercooled 3.8
// turbo V6 (245 hp at 4,400 rpm, 481 Nm at 2,000), all black. Its size: 5.10 m long, 1.82 m wide, 1.39 m high,
// 2.746 m between the axles, a 1.49 m track in front and 1.47 at the back, 215/65R15 tires on 15-inch alloys. A long,
// square formal coupe: the blacked-out vertical-bar grille between four rectangular headlamps, the bumper with its rub
// strip and the parking lamps, the long hood with the turbo bulge, a short roof over the door glass and a small quarter
// window before the broad C-pillar, the upright rear window, the long flat trunk with its lip spoiler, wide tail lamps
// either side of the plate and twin tailpipes
CARS.gn87 = rosterCar('gn87', {
  short: 'Grand National', year: 1987, drive: 'rear', mass: 1600, r: 0.32, fd: 3.42, gears: [2.95, 1.94, 1.34, 1.0, 0.73], rev: 2.76,
  hp: 245, hpRpm: 4400, peakTq: 481, tqPeak: 2000, idle: 650, redline: 5000, gaugeMax: 6000, wb: 2.75, front: 0.57, cyl: 6, inertia: 3,
  grip: [0.89, 0.89], launchGrip: 1.2, eyeH: 1.15, eyeHor: 0.46, paint: '#111113', lowFrac: 0.7, idleTq: 0.3,
  stockTurbo: true, boostPsi: 15, spoolLo: 1800, spoolHi: 3000, offBoost: 0.55, bovStock: true,
  engine: '3.8 turbo V6: 245 hp at 4,400 rpm, 481 Nm at 2,000 rpm', note: 'Every one left the factory with the 200-4R automatic. Bill can put a five-speed in it',
  blurb: 'A 1987 Buick Grand National: all black, turbocharged, and somebody bolted a manual transmission into it. Expect wheelspin.',
  dims: {len: 5.095, wid: 1.82, hgt: 1.387},
  // Its real size: 5.10 m long, 1.82 wide, 1.39 high, axles 2.746 m apart (2.75 here, as its physics), track 1.49 / 1.47 m,
  // 215 mm tires on 15s
  shape: {track: 0.74, tw: 0.108, hub: '#b4b6b2', axles: [-1.375, 1.375], parts: parts(
    // The bumper: its middle and wrapped corners, the black rub strip across it, the parking lamps, the small air dam
    [['p', 2.3, 2.445, -0.85, 0.85, 0.25, 0.5]], sym('p', 2.0, 2.4, 0.85, 0.905, 0.25, 0.5), full('k', 2.445, 2.455, 0.86, 0.38, 0.44),
    sym('k', 2.2, 2.4, 0.905, 0.911, 0.38, 0.44), sym('am', 2.445, 2.45, 0.48, 0.72, 0.29, 0.35), full('k', 2.25, 2.42, 0.82, 0.2, 0.26),
    // Above it the blacked-out vertical-bar grille and its badge (a plain shape here), the four rectangular headlamps
    // in their black bezels, the header panel over them
    [['p', 2.3, 2.42, -0.3, 0.3, 0.5, 0.76]], sym('p', 2.25, 2.39, 0.3, 0.9, 0.5, 0.76),
    full('k', 2.42, 2.426, 0.27, 0.53, 0.73), full('p', 2.426, 2.43, 0.012, 0.54, 0.72), sym('p', 2.426, 2.43, 0.09, 0.104, 0.54, 0.72),
    sym('p', 2.426, 2.43, 0.18, 0.194, 0.54, 0.72), full('c', 2.43, 2.434, 0.045, 0.6, 0.66),
    sym('k', 2.39, 2.394, 0.33, 0.83, 0.55, 0.69), sym('hl', 2.394, 2.4, 0.355, 0.565, 0.565, 0.675), sym('hl', 2.394, 2.4, 0.6, 0.81, 0.565, 0.675),
    // The long hood, nearly flat, over the front fenders, the turbo bulge up its middle, the black cowl at the windshield
    full('p', 1.755, 2.25, 0.905, 0.22, 0.79), full('p', 2.0, 2.39, 0.88, 0.76, 0.8), full('p', 1.5, 2.0, 0.905, 0.69, 0.83),
    full('p', 1.0, 1.5, 0.905, 0.69, 0.86), full('p', 0.72, 1.0, 0.905, 0.69, 0.9), full('k', 0.62, 0.76, 0.82, 0.9, 0.93),
    full('p', 1.0, 1.7, 0.3, 0.86, 0.885), full('p', 0.78, 1.0, 0.3, 0.9, 0.925), full('k', 1.7, 1.72, 0.26, 0.835, 0.88),
    // The front arches with their lips, open round the tire, and the black wheel wells
    full('k', 1.015, 1.735, 0.62, 0.2, 0.69),
    sym('p', 0.995, 1.755, 0.89, 0.91, 0.66, 0.72), sym('p', 1.715, 1.755, 0.88, 0.91, 0.3, 0.66), sym('p', 0.995, 1.035, 0.88, 0.91, 0.3, 0.66),
    // The long doors over the black rocker moldings, the rear quarters over their arches, the long tail behind them
    full('p', -0.995, 0.995, 0.905, 0.22, 0.69), full('p', -0.995, 0.72, 0.905, 0.69, 0.92),
    sym('k', -0.995, 0.995, 0.88, 0.91, 0.19, 0.28),
    full('p', -1.755, -0.995, 0.905, 0.69, 0.94), full('k', -1.735, -1.015, 0.62, 0.2, 0.69),
    sym('p', -1.755, -0.995, 0.89, 0.91, 0.66, 0.72), sym('p', -1.035, -0.995, 0.88, 0.91, 0.3, 0.66), sym('p', -1.755, -1.715, 0.88, 0.91, 0.3, 0.66),
    full('p', -2.6, -1.755, 0.905, 0.22, 0.95),
    // The black side molding round the body, the door handles, the side markers, black sport mirrors
    sym('ks', 1.755, 2.25, 0.905, 0.911, 0.55, 0.58), sym('ks', -0.995, 0.995, 0.905, 0.911, 0.55, 0.58), sym('ks', -2.6, -1.755, 0.905, 0.911, 0.55, 0.58),
    sym('ks', -0.44, -0.32, 0.905, 0.911, 0.82, 0.845), sym('am', 2.1, 2.22, 0.905, 0.911, 0.44, 0.5), sym('tr', -2.5, -2.38, 0.905, 0.911, 0.62, 0.68),
    sym('k', 0.48, 0.62, 0.88, 1.01, 0.96, 1.04), sym('k', 0.52, 0.58, 0.8, 0.88, 0.95, 0.98),
    // The greenhouse: the windshield raked back in steps, the door glass, the black B-pillar, the formal roof
    full('g', -0.5, 0.72, 0.82, 0.93, 1.035), full('g', -0.5, 0.56, 0.79, 1.035, 1.14), full('g', -0.5, 0.4, 0.76, 1.14, 1.245),
    full('g', -0.5, 0.24, 0.72, 1.245, 1.35),
    full('r', -1.08, 0.16, 0.7, 1.35, 1.387),
    sym('rk', -0.5, -0.42, 0.815, 0.825, 0.93, 1.035), sym('rk', -0.5, -0.42, 0.785, 0.795, 1.035, 1.14), sym('rk', -0.5, -0.42, 0.755, 0.765, 1.14, 1.245),
    sym('rk', -0.5, -0.42, 0.715, 0.725, 1.245, 1.35),
    // The small quarter windows, the broad C-pillars and the upright rear window between them, the long flat trunk with
    // its lip spoiler
    full('g', -1.52, -0.5, 0.82, 0.93, 1.035), full('g', -1.38, -0.5, 0.79, 1.035, 1.14), full('g', -1.24, -0.5, 0.76, 1.14, 1.245),
    full('g', -1.1, -0.5, 0.72, 1.245, 1.35),
    sym('r', -1.52, -1.02, 0.56, 0.835, 0.93, 1.035), sym('r', -1.38, -0.99, 0.54, 0.805, 1.035, 1.14), sym('r', -1.24, -0.96, 0.52, 0.775, 1.14, 1.245),
    sym('r', -1.1, -0.93, 0.5, 0.735, 1.245, 1.35),
    full('p', -2.62, -1.52, 0.88, 0.95, 0.975), full('k', -1.56, -1.52, 0.8, 0.93, 0.95),
    full('s', -2.64, -2.46, 0.84, 0.975, 1.0), sym('s', -2.64, -2.46, 0.84, 0.88, 0.95, 1.0),
    // The tail: the wide tail lamps either side of the plate, a dark band over the plate, the bumper with its rub strip,
    // the black valance and the twin tailpipes
    sym('tl', -2.608, -2.6, 0.3, 0.87, 0.66, 0.84), sym('tr', -2.611, -2.608, 0.3, 0.87, 0.745, 0.755), full('tr', -2.604, -2.6, 0.3, 0.77, 0.84),
    full('w', -2.606, -2.6, 0.155, 0.6, 0.75),
    full('p', -2.655, -2.45, 0.9, 0.25, 0.55), full('k', -2.665, -2.655, 0.88, 0.38, 0.44), sym('k', -2.5, -2.35, 0.905, 0.911, 0.38, 0.44),
    full('k', -2.55, -2.3, 0.8, 0.2, 0.26), sym('c', -2.69, -2.55, 0.48, 0.56, 0.2, 0.26))},
  ix: {dash: '#141416', trim: '#1e1e20', hoodY: 0.63, wheel: 4, cluster: 'box', bulge: true, long: true},
  // The smooth body: a long, square-cut formal coupe, the nose and tail blunt in plan with tight corners, the hood nearly
  // flat with the turbo bulge up its middle, round open arches, flat sides with a crisp shoulder. The greenhouse stands
  // on it: the raked windshield, a short flat roof, the black B-pillar, the small quarter windows before the broad
  // C-pillars and the upright rear window over a long flat trunk. Lamps, seams, moldings and rub strips are patches;
  // the grille, plate, bulge, air dam, mirrors, lip spoiler and tailpipes are parts; silver alloys.
  smooth: {
    W: 0.905, nose: [2.15, 2.42, 5], tail: [-2.4, -2.62, 5], arch: [0.38, 0.31], bulge: 0.025, track: 0.74,
    zs: [[-2.62, 0.9], [-2.59, 0.955], [-2.5, 0.975], [-1.6, 0.975], [-1.2, 0.955], [-0.5, 0.925], [0.6, 0.92], [0.75, 0.9], [1.0, 0.87],
      [1.5, 0.84], [2.0, 0.815], [2.3, 0.8], [2.39, 0.79], [2.42, 0.765]],
    cr: [[-2.62, 0], [-2.5, 0.008], [-1.65, 0.008], [-1.55, 0], [0.72, 0], [0.85, 0.01], [2.3, 0.01], [2.42, 0]],
    zb: [[-2.62, 0.34], [-2.5, 0.3], [-2.35, 0.2], [2.2, 0.2], [2.35, 0.29], [2.42, 0.34]],
    rt: 0.04, rb: 0.05,
    gh: {
      zr: [[-1.56, 0.975], [-1.5, 1.04], [-1.36, 1.17], [-1.2, 1.29], [-1.06, 1.36], [-0.9, 1.382], [-0.4, 1.387], [0.0, 1.383], [0.12, 1.37],
        [0.2, 1.33], [0.4, 1.2], [0.6, 1.05], [0.72, 0.93]],
      Wb: [[-1.56, 0.8], [-1.0, 0.83], [0.4, 0.83], [0.72, 0.8]],
      Wt: [[-1.56, 0.66], [-1.0, 0.7], [0.0, 0.71], [0.72, 0.66]],
      ws: [0.12, 0.09], rw: [-1.02, -1.05], side: [0.7, -1.02, 0.25, 0.93], pillars: [[-0.5, -0.42, 'trim']], seal: 0.03},
    decals: [
      ['nose', 0.33, 0.83, 0.55, 0.69, 'trim', {off: 0.002}],                                                  // headlamp bezels
      ['nose', 0.355, 0.565, 0.565, 0.675, 'lens', {lens: 1, off: 0.004}], ['nose', 0.6, 0.81, 0.565, 0.675, 'lens', {lens: 1, off: 0.004}],
      ['top', 0.62, 0.76, -0.82, 0.82, 'trim'], ['top', 0.8, 2.38, 0.86, 0.866, 'seam'],                      // cowl, hood shut lines
      ['top', -2.6, -1.56, 0.84, 0.846, 'seam'], ['top', -1.56, -1.52, -0.8, 0.8, 'trim'],                     // trunk shut lines, rear window's foot
      ['side', -2.6, 2.25, 0.55, 0.58, 'trim', {off: 0.004}],                                                  // the side molding
      ['side', -2.45, 2.27, 0.38, 0.44, 'trim'],                                                               // the rub strip along the sides
      ['side', -0.995, 0.995, 0.19, 0.28, 'trim'],                                                             // the rocker moldings
      ['side', 0.72, 0.728, 0.22, 0.91, 'seam'], ['side', -0.48, -0.472, 0.22, 0.92, 'seam'],                  // door shut lines
      ['side', -0.44, -0.32, 0.82, 0.845, 'trim', {off: 0.004}],                                               // door handles
      ['side', 2.1, 2.22, 0.44, 0.5, 'amber'], ['side', -2.5, -2.38, 0.62, 0.68, 'red'],                       // side markers
      ['tail', 0.3, 0.87, 0.66, 0.84, 'red'], ['tail', 0.3, 0.87, 0.745, 0.755, 'dred', {off: 0.005}]],        // tail lamps and their bar
    parts: [
      // The bumpers standing proud of the nose and tail, square-cut, wrapped round the corners, a black rub strip round
      // each; the parking lamps in the front one
      ['round', 2.27, 2.455, -0.885, 0.885, 0.24, 0.5, 'paint', {rr: 0.04}], ['round', 2.26, 2.465, -0.892, 0.892, 0.38, 0.44, 'trim', {rr: 0.03}],
      ['box', 2.454, 2.46, 0.48, 0.72, 0.29, 0.35, 'amber'],
      ['round', -2.665, -2.47, -0.885, 0.885, 0.25, 0.55, 'paint', {rr: 0.04}], ['round', -2.675, -2.46, -0.892, 0.892, 0.38, 0.44, 'trim', {rr: 0.03}],
      ['box', 2.41, 2.428, -0.27, 0.27, 0.53, 0.74, 'trim'], ['box', 2.428, 2.432, -0.045, 0.045, 0.6, 0.66, 'chrome'],   // the grille, its badge
      ['round', 2.25, 2.42, -0.82, 0.82, 0.2, 0.26, 'trim', {rr: 0.015}],                                      // the air dam
      ['round', 1.0, 1.72, -0.3, 0.3, 0.82, 0.92, 'paint', {rr: 0.03, zf: 0.86}],                              // the turbo bulge
      ['round', 0.48, 0.62, 0.86, 1.01, 0.96, 1.04, 'trim', {rr: 0.03}], ['box', 0.52, 0.58, 0.8, 0.88, 0.95, 0.98, 'trim'],   // mirrors
      ['round', -2.64, -2.46, -0.84, 0.84, 0.965, 1.0, 'paint', {rr: 0.012}],                                  // the lip spoiler
      ['box', -2.627, -2.612, -0.3, 0.3, 0.77, 0.84, 'dred'], ['box', -2.629, -2.612, -0.155, 0.155, 0.6, 0.75, 'plate'],   // the plate and the band over it
      ['round', -2.55, -2.3, -0.8, 0.8, 0.2, 0.26, 'trim', {rr: 0.015}],                                       // the valance
      ['cyl', -2.69, -2.55, 0.48, 0.56, 0.2, 0.26, 'chrome']],                                                 // twin tailpipes
    wheel: {style: 'alloy', spokes: 8, hub: '#b4b6b2'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.gn87.cab3d = {parts: CARS.gn87.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.5, 0.72, -0.82, 0.82, 0.93, 1.35]])};
