// A 1985 Toyota Pickup SR5 4x4 (the N60 Hilux, regular cab and short bed), fully built for the rough stuff. 1985 was the
// first year of the fuel-injected 22R-E and the last of the solid front axle on leaf springs. This one has a cam, a
// header and a tune (135 hp; 116 stock), 33-inch mud tires on white spoke wheels, long leaf packs, 4.88 axles behind the
// W56 five-speed, and a transfer case with a 2.28 low range on the special-ability key (CFG.lowRange). It wears what a
// well-loved one wore in 1985: a chrome roll bar with four covered lamps, a tube bumper with a winch, black fender
// flares, a snorkel, sunset stripes, and the spare in the bed. The tires squirm on pavement and keep nearly all their
// grip off it. Its engine can go in the stock pickup; nothing replaces it here (no SWAPS entry).
// Stock it is 4.435 m long on a 2.62 m wheelbase and 1.69 m wide; here it stands 18 cm higher than a stock 4x4 on 31s,
// 1.84 m wide over the flares, 4.69 m long over the tube bumpers and 2.2 m high to the lamps on the roll bar.
CARS.pickup4x4 = rosterCar('pickup4x4', {
  short: 'Pickup 4x4 (built)', year: 1985, drive: 'awd', awdFront: 0.5, mass: 1680, r: 0.42, fd: 4.88, gears: [3.954, 2.141, 1.384, 1.0, 0.85], rev: 4.091, lowRange: 2.28,
  hp: 135, hpRpm: 4800, peakTq: 215, tqPeak: 3200, idle: 750, redline: 5200, gaugeMax: 7000, wb: 2.62, front: 0.55, cyl: 4, inertia: 3, lowFrac: 0.78, idleTq: 0.38,
  grip: [0.79, 0.79], eyeH: 1.66, eyeHor: 0.47, paint: '#b5281e', cgH: 0.95, dragMul: 1.75, offGrip: 0.86, offDrag: 0.3, snowBase: 0.52, wetGrip: 0.75, wade: 1.9, travel: [0.34, 0.42],
  engine: '22R-E 2.4 fuel-injected, built: 135 hp at 4,800 rpm, 215 Nm at 3,200 rpm (116 hp stock)', note: 'Solid axles, 33s, 4.88s and low range. Press {k:h} to shift the transfer case, stopped or with the clutch in',
  blurb: 'A 1985 Toyota SR5 4x4: the first year of fuel injection and the last of the solid front axle, on 33s with a winch, a snorkel and four lamps on a chrome roll bar. Press {k:h} for low range. Slow on the road and unstoppable off it.',
  dims: {len: 4.69, wid: 1.84, hgt: 2.2}, cols: {xa: '#f0c21e', xb: '#e8e6df', xc: '#8d9094', dr: '#e2641c'},   // (xa: the yellow lamp covers and shocks, xb: the spare's wheel, xc: the slats and skid plate, dr: the orange stripe)
  shape: (() => {
    const AX = [-1.31, 1.31];
    // Each wheel opening is a round arch, radius 0.5 about a center 0.54 up, stepped in columns (their edges as distances
    // from the axle): the painted panel from the opening up to zt, and the black flare standing out round it
    const D = [0.16, 0.27, 0.36, 0.43, 0.5], rise = (R, d) => 0.54 + Math.sqrt(Math.max(0, R * R - d * d));
    const arch = (a, zt) => {
      const out = [];
      const col = (d0, d1, far) => {
        const zo = +rise(0.5, d0).toFixed(3), zf = +rise(0.585, d0).toFixed(3);
        for (const s of far ? [-1, 1] : [1]) {
          const u0 = far ? a + (s < 0 ? -d1 : d0) : a - d1, u1 = far ? a + (s < 0 ? -d0 : d1) : a + d1;
          out.push(...sym('p', +u0.toFixed(3), +u1.toFixed(3), 0.72, 0.8, zo, zt), ...sym('k', +u0.toFixed(3), +u1.toFixed(3), 0.8, 0.92, zo, zf));
        }
      };
      col(0, D[0], false);
      for (let k = 1; k < D.length; k++) col(D[k - 1], D[k], true);
      for (const s of [-1, 1]) out.push(...sym('k', +(a + (s < 0 ? -0.565 : 0.5)).toFixed(3), +(a + (s < 0 ? -0.5 : 0.565)).toFixed(3), 0.8, 0.91, 0.8, 0.84));
      return out;
    };
    // Something round facing along the truck, or lying flat (the spare), from three boxes: an octagon
    const O = [[1, 0.42], [0.76, 0.76], [0.42, 1]];
    const disc = (k, u0, u1, v, z, r) => O.map(([a, b]) => [k, u0, u1, +(v - r * a).toFixed(3), +(v + r * a).toFixed(3), +(z - r * b).toFixed(3), +(z + r * b).toFixed(3)]);
    const flat = (k, u, v, r, z0, z1) => O.map(([a, b]) => [k, +(u - r * a).toFixed(3), +(u + r * a).toFixed(3), +(v - r * b).toFixed(3), +(v + r * b).toFixed(3), z0, z1]);
    // A solid axle: the tube, the differential (off center in front), and a leaf pack each side bowed down to it
    const axle = (a, dv) => parts(full('k', a - 0.06, a + 0.06, 0.59, 0.36, 0.48), [['k', a - 0.13, a + 0.13, dv - 0.16, dv + 0.16, 0.27, 0.57]],
      sym('k', a - 0.24, a + 0.24, 0.44, 0.51, 0.48, 0.56), sym('k', a - 0.44, a - 0.24, 0.44, 0.51, 0.52, 0.59), sym('k', a + 0.24, a + 0.44, 0.44, 0.51, 0.52, 0.59),
      sym('k', a - 0.62, a - 0.44, 0.44, 0.51, 0.56, 0.64), sym('k', a + 0.44, a + 0.62, 0.44, 0.51, 0.56, 0.64), sym('xa', a - 0.14, a - 0.08, 0.53, 0.59, 0.46, 0.96));
    // The raked windshield in seven thin steps, the pillar beside each
    const N = 7, zb = 1.38, zr = 1.875, rake = k => +(0.8 - 0.36 * (k + 0.35) / N).toFixed(3), zk = k => +(zb + (zr - zb) * k / N).toFixed(3);
    const glass = [], pillars = [], snork = [], kick = [];
    for (let k = 0; k < N; k++) {
      const hw = 0.775 - 0.02 * k / N;
      glass.push(...full('g', -0.33, rake(k), +hw.toFixed(3), zk(k), zk(k + 1)));
      pillars.push(...sym('r', rake(k) - 0.055, rake(k) + 0.004, +(hw - 0.03).toFixed(3), +(hw + 0.006).toFixed(3), zk(k), zk(k + 1)));
      snork.push(['k', +(rake(k) - 0.01).toFixed(3), +(rake(k) + 0.065).toFixed(3), 0.785, 0.85, zk(k) - 0.02, zk(k + 1) + 0.03]);   // up the right-hand pillar
    }
    // The roll bar's braces, from the top of the hoop back down to the bed rails
    for (let k = 0; k < 10; k++) kick.push(...sym('c', +(-0.76 - k * 0.09).toFixed(3), +(-0.65 - k * 0.09).toFixed(3), 0.625, 0.685, +(1.9 - k * 0.056).toFixed(3), +(1.99 - k * 0.056).toFixed(3)));
    return {track: 0.75, tw: 0.15, hub: '#ebe9e2', bedBar: true, axles: AX, parts: parts(
      // The front bumper: a bent tube, a middle and two corners sweeping back to the flares; the winch on it with its drum,
      // fairlead and red hook, red shackles, the hoop over the grille and two covered driving lamps
      full('k', 2.07, 2.2, 0.46, 0.66, 0.795), sym('k', 2.03, 2.16, 0.46, 0.74, 0.66, 0.795), sym('k', 1.92, 2.09, 0.74, 0.88, 0.67, 0.785),
      full('k', 2.07, 2.21, 0.27, 0.795, 0.93), full('c', 2.195, 2.214, 0.15, 0.825, 0.91), full('c', 2.2, 2.212, 0.17, 0.695, 0.76), [['mf', 2.21, 2.25, -0.03, 0.03, 0.7, 0.8]],
      sym('mf', 2.2, 2.245, 0.34, 0.39, 0.66, 0.76),
      sym('k', 2.1, 2.15, 0.385, 0.435, 0.795, 1.33), full('k', 2.1, 2.15, 0.385, 1.285, 1.335),
      disc('k', 2.08, 2.13, 0.58, 0.925, 0.1), disc('k', 2.08, 2.13, -0.58, 0.925, 0.1), disc('xa', 2.13, 2.145, 0.58, 0.925, 0.085), disc('xa', 2.13, 2.145, -0.58, 0.925, 0.085),
      // The face: a middle and two corners; one wide chrome-framed panel with the slatted grille between two big square
      // headlamps in bright bezels, a plain badge, and amber lamps wrapping round the corners
      nose(1.81, 1.99, 0.8, 0.84, 1.345, 0.46),
      full('k', 1.99, 2.0, 0.78, 0.98, 1.29), full('c', 1.99, 2.012, 0.785, 1.283, 1.302), full('c', 1.99, 2.012, 0.785, 0.965, 0.983), sym('c', 1.99, 2.01, 0.455, 0.47, 0.98, 1.29),
      full('xc', 2.0, 2.006, 0.45, 1.02, 1.03), full('xc', 2.0, 2.006, 0.45, 1.07, 1.08), full('xc', 2.0, 2.006, 0.45, 1.185, 1.195), full('xc', 2.0, 2.006, 0.45, 1.235, 1.245), full('c', 2.0, 2.014, 0.1, 1.105, 1.16),
      sym('c', 1.99, 2.008, 0.478, 0.752, 1.005, 1.262), sym('hl', 2.0, 2.018, 0.495, 0.735, 1.022, 1.245),
      sym('am', 1.94, 2.006, 0.757, 0.806, 1.022, 1.245), sym('am', 1.87, 1.94, 0.8, 0.806, 1.022, 1.245),
      // The hood with its raised middle and shut lines between the fender tops, the cowl vent and wipers
      full('p', 0.81, 1.99, 0.72, 1.28, 1.345), full('p', 0.84, 1.96, 0.755, 1.345, 1.365), full('p', 0.95, 1.9, 0.4, 1.365, 1.385), sym('p', 1.05, 1.86, 0.4, 0.47, 1.365, 1.374),
      full('k', 0.74, 0.84, 0.755, 1.36, 1.392), [['k', 0.76, 0.785, -0.62, -0.04, 1.392, 1.402], ['k', 0.76, 0.785, 0.02, 0.6, 1.392, 1.402]],
      [['k', 0.92, 0.932, -0.785, -0.773, 1.34, 2.0]],                                                      // the radio antenna
      // The round arches with their flares; the wheel wells and their inner panels
      arch(AX[1], 1.345), arch(AX[0], 1.37), full('k', 0.83, 1.79, 0.56, 0.62, 1.28), full('k', -1.79, -0.83, 0.52, 0.62, 1.05),
      // The cab: the long doors with their shut lines and handles, a black rocker, and round step bars under them
      full('p', -0.38, 0.81, 0.8, 0.8, 1.38), sym('ks', 0.7, 0.708, 0.8, 0.806, 0.84, 1.375), sym('ks', -0.3, -0.292, 0.8, 0.806, 0.84, 1.375),
      sym('ks', -0.25, -0.13, 0.8, 0.812, 1.3, 1.327), sym('k', -0.38, 0.8, 0.78, 0.806, 0.79, 0.835),
      sym('k', -0.62, 0.62, 0.85, 0.92, 0.69, 0.76), sym('k', -0.4, -0.34, 0.44, 0.86, 0.7, 0.75), sym('k', 0.36, 0.42, 0.44, 0.86, 0.7, 0.75),
      // The greenhouse: the roof first (the cockpit takes the first roof part it finds) with its crown and bright drip
      // rails, the windshield, the back pillars and wall round the sliding rear window
      full('r', -0.38, 0.46, 0.755, 1.875, 1.925), full('r', -0.32, 0.38, 0.68, 1.925, 1.94), sym('c', -0.38, 0.45, 0.755, 0.768, 1.865, 1.88),
      glass, pillars,
      sym('r', -0.38, -0.22, 0.745, 0.785, 1.38, 1.875), sym('r', -0.38, -0.33, 0.52, 0.75, 1.38, 1.875), full('r', -0.38, -0.33, 0.52, 1.81, 1.875), full('p', -0.38, -0.33, 0.52, 1.38, 1.47),
      full('g', -0.385, -0.33, 0.52, 1.47, 1.81), sym('k', -0.39, -0.385, 0.16, 0.175, 1.47, 1.81),
      sym('k', 0.36, 0.375, 0.76, 0.782, 1.38, 1.82),                                                       // the vent windows' posts
      // Black mirrors on their arms, and the snorkel: out of the right fender and up the pillar to its head at the roof
      sym('k', 0.6, 0.66, 0.78, 0.86, 1.42, 1.45), sym('k', 0.58, 0.67, 0.85, 0.965, 1.43, 1.6), sym('c', 0.572, 0.58, 0.86, 0.955, 1.445, 1.585),
      [['k', 0.76, 0.96, 0.8, 0.85, 1.22, 1.36]], snork, [['k', 0.42, 0.56, 0.775, 0.865, 1.88, 2.04], ['k', 0.56, 0.575, 0.785, 0.855, 1.92, 2.03]],
      // The bed: the gap behind the cab, the dark floor, the sides either side of the arch, the front wall, the wheel tubs,
      // black rail caps, the tailgate with its pressed panel and handle, the fuel door
      full('k', -0.42, -0.38, 0.72, 0.8, 1.36), full('bf', -2.14, -0.48, 0.72, 0.98, 1.05),
      sym('p', -0.81, -0.42, 0.72, 0.8, 0.8, 1.37), sym('p', -2.2, -1.81, 0.72, 0.8, 0.8, 1.37), full('p', -0.48, -0.42, 0.72, 1.05, 1.37), sym('p', -1.79, -0.83, 0.54, 0.72, 1.05, 1.18),
      sym('k', -2.2, -0.42, 0.7, 0.806, 1.37, 1.385), full('p', -2.2, -2.14, 0.67, 0.84, 1.36), sym('p', -2.2, -2.14, 0.67, 0.72, 0.84, 1.37),
      full('p', -2.208, -2.2, 0.52, 0.93, 1.24), full('k', -2.214, -2.2, 0.09, 1.27, 1.315), [['k', -0.7, -0.57, -0.806, -0.8, 1.23, 1.33]],
      // Tall tail lamps, red over amber over white, wrapping round the corners
      sym('k', -2.206, -2.2, 0.665, 0.8, 0.91, 1.3), sym('tl', -2.216, -2.2, 0.675, 0.8, 1.06, 1.29), sym('am', -2.216, -2.2, 0.675, 0.8, 0.99, 1.055), sym('w', -2.216, -2.2, 0.675, 0.8, 0.92, 0.985),
      sym('tl', -2.2, -2.12, 0.8, 0.806, 1.06, 1.29),
      // In the bed: the chrome roll bar with its cross tube, braces and four lamps under yellow covers, a red jack across
      // it, two jerry cans, and the spare lying at the back
      sym('c', -0.68, -0.61, 0.62, 0.69, 1.385, 2.03), full('c', -0.68, -0.61, 0.62, 1.96, 2.03), full('c', -0.67, -0.62, 0.62, 1.58, 1.63), kick,
      ...[-0.52, -0.175, 0.175, 0.52].map(v => parts(disc('k', -0.67, -0.6, v, 2.11, 0.09), disc('xa', -0.6, -0.585, v, 2.11, 0.078))),
      full('mf', -0.73, -0.68, 0.5, 1.66, 1.71), [['mf', -0.74, -0.68, 0.24, 0.36, 1.6, 1.8]],
      sym('gn', -0.98, -0.82, 0.14, 0.46, 1.05, 1.5), sym('k', -0.96, -0.84, 0.24, 0.36, 1.5, 1.53),
      flat('k', -1.56, 0, 0.42, 1.05, 1.31), flat('xb', -1.56, 0, 0.22, 1.31, 1.32), flat('k', -1.56, 0, 0.07, 1.32, 1.335),
      // The rear tube bumper bent round the corners, the plate, the hitch and red shackles; the tailpipe; mud flaps
      full('k', -2.4, -2.27, 0.6, 0.66, 0.795), sym('k', -2.36, -2.23, 0.6, 0.8, 0.66, 0.795), sym('k', -2.28, -1.94, 0.8, 0.88, 0.67, 0.785),
      full('w', -2.407, -2.4, 0.152, 0.65, 0.8), full('k', -2.44, -2.4, 0.045, 0.6, 0.67), sym('mf', -2.44, -2.4, 0.34, 0.39, 0.67, 0.77),
      [['c', -2.26, -2.0, 0.5, 0.56, 0.58, 0.64]], sym('k', -1.88, -1.86, 0.62, 0.9, 0.36, 0.8), sym('k', 0.74, 0.76, 0.62, 0.9, 0.4, 0.8),
      // Underneath, in plain view: the frame, both solid axles on their leaf packs with yellow shocks, the transfer case,
      // the driveshafts, the fuel tank and the skid plate
      sym('k', -2.25, 2.07, 0.36, 0.44, 0.66, 0.79), axle(AX[1], 0.2), axle(AX[0], 0),
      full('k', -0.2, 0.32, 0.2, 0.5, 0.74), full('k', -1.18, -0.2, 0.035, 0.46, 0.55), [['k', 0.32, 1.18, 0.165, 0.235, 0.46, 0.55]],
      [['k', -0.95, -0.25, -0.36, -0.1, 0.56, 0.78]], full('xc', 1.62, 2.06, 0.34, 0.6, 0.64), full('xc', 1.5, 1.62, 0.34, 0.57, 0.61),
      // The sunset stripes down the whole side: yellow, orange and white
      sym('dy', -2.2, 1.87, 0.806, 0.812, 1.258, 1.286), sym('dr', -2.2, 1.87, 0.806, 0.812, 1.225, 1.253), sym('dw', -2.2, 1.87, 0.806, 0.812, 1.202, 1.22))};
  })(),
  // Its smooth body: the square mid-80s nose and flat hood with a raised middle, the open short bed, the upright cab; the
  // sides bulge out to the flares over each wheel (the fender line follows the flares' tops), with a black
  // rubber flare round each arch. Everything bolted on is a solid part
  smooth: (() => {
    const R0 = 0.5, R1 = 0.585, AZ = 0.54, zbAt = u => u > 1.85 ? 0.84 : 0.8;
    const top = (a, d) => Math.max(AZ + Math.sqrt(R1 * R1 - Math.min(d * d, 0.28)), zbAt(a + d) + 0.05);
    const fz = [];
    for (const a of [-1.31, 1.31]) for (const d of [-0.56, -0.53, -0.48, -0.42, -0.32, -0.2, 0, 0.2, 0.32, 0.42, 0.48, 0.53, 0.56]) fz.push([+(a + d).toFixed(3), +top(a, d).toFixed(3)]);
    // One arch's flare: an oval tube in short lengths, each slanted to follow the arch (deeper where it is steep, so it
    // looks the same thickness all the way round)
    const flare = a => Array.from({length: 18}, (_, k) => {
      const t = i => Math.PI - 0.5 - (Math.PI - 1) * i / 18, at = i => [a + 0.545 * Math.cos(t(i)), AZ + 0.545 * Math.sin(t(i))];
      const [u0, z0] = at(k), [u1, z1] = at(k + 1), h = 0.045 * Math.hypot(1, (z1 - z0) / (u1 - u0));
      return ['cyl', +(u0 - 0.002).toFixed(4), +(u1 + 0.002).toFixed(4), 0.8, 0.93, +(z0 - h).toFixed(4), +(z0 + h).toFixed(4), 'trim', {rise: +(z1 - z0).toFixed(4)}];
    });
    const stripe = (z0, z1, mat) => [[-2.18, -0.425], [-0.375, 1.9]].map(([a, b]) => ['side', a, b, z0, z1, mat, {off: 0.004}]);
    const lamps = [];
    for (const v of [0.175, 0.52]) lamps.push(['cyl', -0.67, -0.6, v - 0.092, v + 0.092, 2.018, 2.202, 'trim'], ['cyl', -0.605, -0.585, v - 0.08, v + 0.08, 2.03, 2.19, 'yellow']);
    return {
      W: 0.92, nose: [1.88, 2.0, 5], tail: [-2.13, -2.205, 6], arch: [[R0, AZ], [R0, AZ]], bulge: 0, rb: 0.03,
      wv: [[-1.92, 0.87], [-1.85, 1], [-0.77, 1], [-0.7, 0.87], [0.7, 0.87], [0.77, 1], [1.84, 1], [1.89, 0.87]],
      fender: {z: fz, in: [[-1.92, 0], [-1.85, 0.12], [-0.77, 0.12], [-0.7, 0], [0.7, 0], [0.77, 0.12], [1.84, 0.12], [1.89, 0]]},
      zs: [[-2.205, 1.37], [-0.45, 1.37], [-0.38, 1.38], [0.74, 1.38], [0.85, 1.365], [1.9, 1.35], [2.0, 1.33]],
      zb: [[-2.205, 0.84], [-2.12, 0.8], [1.85, 0.8], [1.9, 0.84], [2.0, 0.84]],
      cr: [[0.8, 0], [0.92, 0.02], [1.82, 0.02], [1.96, 0]],
      rt: [[-2.205, 0.03], [-0.45, 0.03], [-0.38, 0.05], [0.8, 0.05], [2.0, 0.05]],
      open: [{u: [-2.14, -0.48], floor: 1.05, wall: 0.08, mat: 'bed'}],
      gh: {zr: [[-0.38, 1.925], [-0.33, 1.938], [0.36, 1.938], [0.45, 1.895], [0.79, 1.41], [0.83, 1.37]], Wb: 0.785, Wt: 0.755, ws: [0.42, 0.39],
        side: [0.74, -0.24, 0, 1.38], pillars: [[0.355, 0.375, 'trim']], back: {win: [1.47, 1.81], inset: 0.24}, belt: 0.84},
      decals: [
        ['nose', -0.76, 0.76, 0.98, 1.29, 'trim'], ['nose', 0.478, 0.752, 1.005, 1.262, 'chrome', {off: 0.005}], ['nose', 0.495, 0.735, 1.022, 1.245, 'lens', {lens: 1, off: 0.009}],
        ['nose', 0.765, 0.93, 1.022, 1.245, 'amber', {off: 0.005}],
        ['nose', -0.79, 0.79, 1.283, 1.302, 'chrome', {off: 0.006}], ['nose', -0.79, 0.79, 0.965, 0.983, 'chrome', {off: 0.006}], ['nose', 0.455, 0.47, 0.98, 1.29, 'chrome', {off: 0.006}],
        ...[1.02, 1.07, 1.185, 1.235].map(z => ['nose', -0.45, 0.45, z, z + 0.01, 'cover', {off: 0.006}]),
        ['top', 0.75, 0.85, -0.75, 0.75, 'trim'], ['top', 0.86, 1.95, 0.748, 0.755, 'seam'], ['top', -2.19, -0.43, 0.715, 0.8, 'trim'],
        ['side', 0.7, 0.708, 1.17, 1.375, 'seam'], ['side', -0.3, -0.292, 0.84, 1.375, 'seam'], ['side', -0.25, -0.13, 1.3, 1.327, 'trim', {off: 0.006}],
        ['side', -0.41, -0.39, 0.82, 1.37, 'trim', {off: 0.005}], ['side', -0.7, -0.57, 1.25, 1.34, 'trim', {s: -1}], ['side', -0.37, 0.72, 0.805, 0.835, 'trim'],
        ['tail', -0.52, 0.52, 1.232, 1.24, 'seam'], ['tail', -0.52, 0.52, 0.93, 0.938, 'seam'], ['tail', 0.512, 0.52, 0.93, 1.24, 'seam'], ['tail', 0.655, 0.663, 0.86, 1.36, 'seam'], ['tail', -0.65, 0.65, 0.862, 0.87, 'seam'], ['tail', -0.09, 0.09, 1.27, 1.315, 'trim'],
        ['tail', 0.672, 0.9, 0.912, 1.3, 'trim'], ['tail', 0.68, 0.89, 1.06, 1.29, 'red', {off: 0.006}], ['tail', 0.68, 0.79, 0.99, 1.055, 'amber', {off: 0.006}], ['tail', 0.68, 0.79, 0.92, 0.985, 'clear', {off: 0.006}]]
        .concat(stripe(1.258, 1.286, 'yellow'), stripe(1.225, 1.253, 'acc1'), stripe(1.202, 1.22, 'white')),
      mats: {acc1: '#e2641c', acc2: '#ebe9e2'},
      parts: [...flare(1.31), ...flare(-1.31),
        // The front: the tube bumper swept back to the flares, the winch, its fairlead and hook, the hoop, the driving lamps
        ['cyl', 2.06, 2.2, -0.76, 0.76, 0.66, 0.8, 'trim', {axis: 'v'}], ['round', 1.92, 2.16, 0.7, 0.88, 0.67, 0.79, 'trim', {rr: 0.06}],
        ['cyl', 2.08, 2.2, -0.29, 0.29, 0.8, 0.92, 'trim', {axis: 'v'}], ['cyl', 2.075, 2.205, -0.15, 0.15, 0.795, 0.925, 'chrome', {axis: 'v'}], ['box', 2.198, 2.21, -0.17, 0.17, 0.695, 0.76, 'chrome'], ['round', 2.21, 2.25, -0.03, 0.03, 0.7, 0.8, 'flag', {rr: 0.012}],
        ['round', 2.19, 2.245, 0.34, 0.39, 0.66, 0.76, 'flag', {rr: 0.015}],
        ['cyl', 2.1, 2.15, 0.385, 0.435, 0.77, 1.33, 'trim', {axis: 'z'}], ['cyl', 2.1, 2.15, -0.435, 0.435, 1.285, 1.335, 'trim', {axis: 'v'}],
        ['cyl', 2.07, 2.13, 0.48, 0.68, 0.825, 1.025, 'trim'], ['cyl', 2.12, 2.145, 0.495, 0.665, 0.84, 1.01, 'yellow'], ['round', 1.99, 2.014, -0.1, 0.1, 1.105, 1.16, 'chrome', {rr: 0.008}],
        // Step bars, mirrors, wipers, the antenna, the drip rails, and the snorkel up the right-hand pillar
        ['cyl', -0.62, 0.62, 0.85, 0.92, 0.69, 0.76, 'trim'], ['box', -0.4, -0.34, 0.44, 0.88, 0.7, 0.75, 'trim'], ['box', 0.36, 0.42, 0.44, 0.88, 0.7, 0.75, 'trim'],
        ['round', 0.58, 0.67, 0.85, 0.965, 1.43, 1.6, 'trim', {rr: 0.02}], ['box', 0.6, 0.66, 0.77, 0.87, 1.42, 1.45, 'trim'], ['box', 0.574, 0.581, 0.862, 0.953, 1.447, 1.583, 'chrome'],
        ['cyl', 0.92, 0.93, -0.785, -0.775, 1.34, 2.0, 'chrome', {axis: 'z'}], ['cyl', -0.36, 0.4, 0.748, 0.768, 1.862, 1.882, 'chrome'],
        ['round', 0.76, 0.98, 0.79, 0.85, 1.22, 1.38, 'trim', {one: 1, rr: 0.025}], ['cyl', 0.48, 0.87, 0.785, 0.85, 1.87, 1.94, 'trim', {one: 1, rise: -0.54}],
        ['round', 0.42, 0.57, 0.775, 0.865, 1.88, 2.04, 'trim', {one: 1, rr: 0.03}], ['box', 0.568, 0.576, 0.79, 0.85, 1.92, 2.02, 'black', {one: 1}],
        // In the bed: the tubs, the chrome roll bar with its braces, lamps and jack, the jerry cans and the spare
        ['box', -1.79, -0.83, 0.54, 0.73, 1.05, 1.18, 'bed'],
        ['cyl', -0.68, -0.61, 0.62, 0.69, 1.38, 2.0, 'chrome', {axis: 'z'}], ['cyl', -0.68, -0.61, -0.67, 0.67, 1.955, 2.025, 'chrome', {axis: 'v'}], ['cyl', -0.67, -0.62, -0.64, 0.64, 1.58, 1.63, 'chrome', {axis: 'v'}],
        ['cyl', -1.56, -0.645, 0.63, 0.685, 1.39, 1.45, 'chrome', {rise: 0.53}],
        ...lamps, ['box', -0.73, -0.69, -0.5, 0.5, 1.665, 1.705, 'flag'], ['round', -0.75, -0.68, 0.24, 0.36, 1.6, 1.8, 'flag', {one: 1, rr: 0.015}],
        ['round', -0.98, -0.82, 0.14, 0.46, 1.05, 1.5, 'green', {rr: 0.025}], ['cyl', -0.93, -0.87, 0.26, 0.32, 1.5, 1.54, 'trim', {axis: 'z'}],
        ['cyl', -1.98, -1.14, -0.42, 0.42, 1.05, 1.31, 'tire', {axis: 'z'}], ['cyl', -1.78, -1.34, -0.22, 0.22, 1.2, 1.318, 'acc2', {axis: 'z'}], ['cyl', -1.63, -1.49, -0.07, 0.07, 1.25, 1.335, 'trim', {axis: 'z'}],
        // The back: the tube bumper, the plate, the hitch, red shackles, the tailpipe, mud flaps
        ['cyl', -2.4, -2.26, -0.78, 0.78, 0.66, 0.8, 'trim', {axis: 'v'}], ['round', -2.36, -1.94, 0.74, 0.88, 0.67, 0.79, 'trim', {rr: 0.055}],
        ['box', -2.408, -2.398, -0.152, 0.152, 0.65, 0.8, 'plate'], ['box', -2.44, -2.34, -0.045, 0.045, 0.6, 0.68, 'trim'], ['round', -2.44, -2.39, 0.34, 0.39, 0.67, 0.77, 'flag', {rr: 0.015}],
        ['cyl', -2.26, -2.0, 0.5, 0.56, 0.58, 0.64, 'chrome', {one: 1}], ['box', -1.88, -1.865, 0.62, 0.9, 0.36, 0.8, 'rubber'], ['box', 0.745, 0.76, 0.62, 0.9, 0.4, 0.8, 'rubber'],
        // Underneath: the frame, the two solid axles on their leaf packs, yellow shocks, transfer case, shafts, tank, skid plate
        ['box', -2.25, 2.07, 0.36, 0.44, 0.66, 0.79, 'under'], ['box', -0.2, 0.32, -0.2, 0.2, 0.5, 0.74, 'under'], ['cyl', -1.2, -0.2, -0.04, 0.04, 0.46, 0.54, 'under'], ['cyl', 0.32, 1.2, 0.16, 0.24, 0.46, 0.54, 'under', {one: 1}],
        ['box', -0.95, -0.25, -0.36, -0.1, 0.56, 0.78, 'under'], ['box', 1.5, 2.06, -0.34, 0.34, 0.59, 0.63, 'cover'],
        ...[[1.31, 0.2], [-1.31, 0]].flatMap(([a, v]) => [
          ['cyl', a - 0.06, a + 0.06, -0.62, 0.62, 0.36, 0.48, 'under', {axis: 'v'}], ['round', a - 0.15, a + 0.15, v - 0.16, v + 0.16, 0.27, 0.57, 'under', {rr: 0.09, one: 1}],
          ['box', a - 0.26, a + 0.26, 0.44, 0.51, 0.48, 0.55, 'under'], ['box', a - 0.46, a - 0.24, 0.44, 0.51, 0.52, 0.585, 'under'], ['box', a + 0.24, a + 0.46, 0.44, 0.51, 0.52, 0.585, 'under'],
          ['box', a - 0.63, a - 0.44, 0.44, 0.51, 0.56, 0.64, 'under'], ['box', a + 0.44, a + 0.63, 0.44, 0.51, 0.56, 0.64, 'under'], ['cyl', a - 0.14, a - 0.08, 0.53, 0.59, 0.46, 0.96, 'yellow', {axis: 'z'}]])],
      wheel: {style: 'truck', hub: '#ebe9e2'}
    };
  })(),
  ix: {dash: '#2a2b2e', trim: '#383a3e', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true}
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
CARS.pickup4x4.cab3d = {parts: CARS.pickup4x4.shape.parts.filter(p => p[0] !== 'g' || p[1] < -0.38).concat([['g', -0.33, 0.8, -0.775, 0.775, 1.38, 1.875]])};
