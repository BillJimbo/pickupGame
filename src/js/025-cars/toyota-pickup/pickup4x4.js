// A 1990 Toyota Pickup 4x4, fully built for the rough stuff around its 22R-E: the fuel-injected 2.4 with a cam, a header
// and a tune (116 hp stock). 33-inch mud tires, a long-travel lift, 4.88 axles behind the W56 five-speed, and a transfer
// case with a 2.28 low range on the special-ability key (CFG.lowRange). Tube bumpers, a winch, skid plate, rock sliders,
// snorkel, light bar, a bed cage and jerry cans. The tires squirm on pavement and keep nearly all their
// grip off it. Its engine can go in the stock pickup; nothing replaces it here (no SWAPS entry).
// Outside it is the stock pickup's long-bed body (see pickup.js: 4.91 m long, 1.69 wide, 1.56 high on the 2WD) on the
// 4x4's taller frame, lifted 36 cm in all over the two-wheel-drive truck (the 4x4 frame, a 3-inch suspension lift and a
// 3-inch body lift, and the bigger tires); the independent front suspension on a long-travel kit with red coilovers,
// the leaf-sprung rear axle, black cut-out flares over 33x12.5R15s on white spoke wheels (1.56 m track), so 1.93 m wide
// over the flares and 2.06 m high to the light bar.
CARS.pickup4x4 = rosterCar('pickup4x4', {
  short: 'Pickup 4x4 (built)', year: 1990, drive: 'awd', awdFront: 0.5, mass: 1720, r: 0.42, fd: 4.88, gears: [3.954, 2.141, 1.384, 1.0, 0.85], rev: 4.22, lowRange: 2.28,
  hp: 135, hpRpm: 4800, peakTq: 215, tqPeak: 3200, idle: 750, redline: 5200, gaugeMax: 7000, wb: 2.8, front: 0.54, cyl: 4, inertia: 3, lowFrac: 0.78, idleTq: 0.38,
  grip: [0.79, 0.79], eyeH: 1.66, eyeHor: 0.47, paint: '#a8362a', cgH: 0.95, dragMul: 1.75, offGrip: 0.86, offDrag: 0.3, snowBase: 0.52, wetGrip: 0.75, wade: 1.9, travel: [0.34, 0.42],
  engine: '22R-E 2.4 fuel-injected, built: 135 hp at 4,800 rpm, 215 Nm at 3,200 rpm (116 hp stock)', note: '33s, long travel, 4.88s and low range. Press {k:h} to shift the transfer case, stopped or with the clutch in',
  blurb: 'A 1990 Toyota Pickup 4x4 with the fuel-injected 22R-E and everything bolted to it: long-travel lift, 33s, a winch, a snorkel and a light bar. Press {k:h} for low range. Slow on the road and unstoppable off it.',
  dims: {len: 5.18, wid: 1.93, hgt: 2.06},
  shape: (() => {
    // The stock body's parts, lifted L meters over the two-wheel-drive pickup's
    const L = 0.36, F = (k, u0, u1, hw, z0, z1) => full(k, u0, u1, hw, z0 + L, z1 + L), Y = (k, u0, u1, a, b, z0, z1) => sym(k, u0, u1, a, b, z0 + L, z1 + L);
    return {track: 0.78, tw: 0.16, hub: '#dcdad2', axles: [-1.4, 1.4], parts: parts(
      // The front tube bumper on the frame, the winch on it, red shackles, a pair of lamps on its ends and a hoop over
      // the grille
      full('k', 2.12, 2.3, 0.86, 0.62, 0.79), full('k', 2.14, 2.3, 0.3, 0.79, 0.95),
      sym('mf', 2.3, 2.34, 0.62, 0.68, 0.64, 0.74), sym('hl', 2.2, 2.29, 0.6, 0.72, 0.79, 0.92),
      sym('k', 2.26, 2.31, 0.36, 0.42, 0.79, 1.24), full('k', 2.26, 2.31, 0.42, 1.2, 1.24),
      // The stock nose, fenders, hood and cowl
      F('p', 1.82, 2.09, 0.45, 0.55, 0.93), Y('p', 1.82, 2.09, 0.45, 0.845, 0.55, 0.93), F('p', 1.02, 1.82, 0.845, 0.77, 0.955),
      F('p', 1.55, 2.1, 0.8, 0.93, 0.958), F('p', 1.04, 1.55, 0.8, 0.955, 0.985), F('k', 0.94, 1.05, 0.8, 0.975, 0.995),
      // The grille, its chrome bars and badge, the headlamps in their bezels and the amber corner lamps
      F('k', 2.09, 2.102, 0.41, 0.6, 0.86), F('c', 2.09, 2.108, 0.42, 0.86, 0.875), F('c', 2.09, 2.108, 0.42, 0.585, 0.6),
      F('c', 2.102, 2.106, 0.4, 0.725, 0.737), F('c', 2.106, 2.112, 0.08, 0.705, 0.755),
      Y('c', 2.09, 2.104, 0.415, 0.66, 0.64, 0.825), Y('hl', 2.09, 2.11, 0.43, 0.645, 0.655, 0.81), Y('am', 2.05, 2.1, 0.66, 0.85, 0.655, 0.81),
      // Black cut-out flares round all four wheels, standing out over the 33s; the wheel wells behind them
      sym('k', 0.94, 1.86, 0.845, 0.965, 0.98, 1.17), sym('k', 1.76, 1.86, 0.845, 0.965, 0.86, 0.98), sym('k', 0.94, 1.04, 0.845, 0.965, 0.84, 0.98),
      sym('k', -1.86, -0.94, 0.845, 0.965, 0.98, 1.17), sym('k', -1.86, -1.76, 0.845, 0.965, 0.84, 0.98), sym('k', -1.04, -0.94, 0.845, 0.965, 0.84, 0.98),
      full('k', 1.02, 1.8, 0.44, 0.5, 1.13), full('k', -1.8, -1.0, 0.44, 0.5, 0.96),
      // The cab, the doors' back shut lines and handles, and the rock sliders under the doors
      F('p', -0.24, 0.94, 0.845, 0.44, 1.06), F('p', 0.94, 1.02, 0.845, 0.44, 0.975),
      Y('ks', -0.105, -0.097, 0.845, 0.849, 0.48, 1.06), Y('ks', -0.07, 0.08, 0.845, 0.853, 0.95, 0.985), sym('k', -0.24, 0.86, 0.78, 0.93, 0.7, 0.78),
      // The glasshouse: the roof first (the cockpit takes the first roof part it finds), the raked windshield in four
      // steps with its pillars, the B-pillar, the back wall and its window, the mirrors
      F('r', -0.24, 0.48, 0.77, 1.51, 1.56),
      F('g', -0.2, 0.93, 0.8, 1.06, 1.18), F('g', -0.2, 0.79, 0.79, 1.18, 1.3), F('g', -0.2, 0.65, 0.78, 1.3, 1.41), F('g', -0.2, 0.51, 0.77, 1.41, 1.51),
      Y('r', 0.86, 0.93, 0.77, 0.802, 1.06, 1.18), Y('r', 0.72, 0.79, 0.76, 0.792, 1.18, 1.3), Y('r', 0.58, 0.65, 0.75, 0.782, 1.3, 1.41), Y('r', 0.44, 0.51, 0.74, 0.772, 1.41, 1.51),
      Y('r', -0.24, -0.1, 0.76, 0.805, 1.06, 1.51), F('r', -0.24, -0.2, 0.76, 1.06, 1.51), F('g', -0.248, -0.24, 0.55, 1.15, 1.43),
      Y('k', 0.78, 0.9, 0.845, 0.99, 1.1, 1.23),
      // The snorkel, out of the right fender and up the windshield pillar in steps to its head over the roof line
      [['k', 0.88, 1.02, 0.79, 0.86, 1.3, 1.58], ['k', 0.72, 0.9, 0.79, 0.86, 1.56, 1.82], ['k', 0.56, 0.76, 0.78, 0.87, 1.8, 2.05]],
      // The bed as stock: floor, sides, front wall, tailgate, wheel tubs, tail lamps
      F('bf', -2.5, -0.3, 0.765, 0.6, 0.68),
      Y('p', -2.56, -0.3, 0.765, 0.845, 0.78, 1.04), Y('p', -1.0, -0.3, 0.765, 0.845, 0.46, 0.78), Y('p', -2.56, -1.8, 0.765, 0.845, 0.46, 0.78),
      Y('p', -2.56, -2.47, 0.7, 0.845, 0.46, 1.04), F('p', -0.38, -0.3, 0.765, 0.68, 1.04), F('p', -2.56, -2.5, 0.7, 0.62, 1.025),
      Y('bf', -1.82, -0.98, 0.5, 0.765, 0.68, 0.84),
      Y('tl', -2.575, -2.56, 0.715, 0.835, 0.72, 0.98), Y('w', -2.575, -2.56, 0.715, 0.835, 0.64, 0.72),
      // The bed cage: a hoop behind the cab and one over the tailgate standing on the bed rails, joined along the top,
      // and a jerry can strapped in each side at the back
      sym('k', -0.58, -0.5, 0.69, 0.765, 1.4, 1.98), full('k', -0.58, -0.5, 0.765, 1.92, 1.98),
      sym('k', -2.46, -2.38, 0.69, 0.765, 1.4, 1.98), full('k', -2.46, -2.38, 0.765, 1.92, 1.98),
      sym('k', -2.38, -0.58, 0.69, 0.765, 1.92, 1.98), sym('gn', -2.36, -2.18, 0.4, 0.56, 1.04, 1.5),
      // The rear tube bumper with the plate on it and a hitch receiver
      full('k', -2.74, -2.58, 0.86, 0.62, 0.79), full('w', -2.746, -2.74, 0.152, 0.635, 0.785), full('k', -2.84, -2.74, 0.05, 0.64, 0.71),
      // The roof rack, its light bar and lamps
      sym('k', -0.2, 0.4, 0.7, 0.74, 1.92, 1.98), full('k', 0.36, 0.44, 0.66, 1.94, 2.06), sym('w', 0.44, 0.446, 0.08, 0.6, 1.98, 2.04),
      // Underneath, in plain view under the lift: the frame and skid plate, the front differential, half shafts and red
      // coilovers of the long-travel kit, the driveshaft, the rear axle on its leaf packs with red shocks, and the
      // exhaust turned down ahead of the right rear tire
      sym('k', -2.65, 1.95, 0.4, 0.48, 0.64, 0.84), full('k', 1.0, 2.1, 0.42, 0.6, 0.66),
      full('k', 1.3, 1.5, 0.18, 0.36, 0.56), full('k', 1.37, 1.43, 0.6, 0.4, 0.44), sym('mf', 1.42, 1.5, 0.48, 0.56, 0.5, 1.0),
      full('k', -1.34, 1.3, 0.04, 0.48, 0.56),
      full('k', -1.46, -1.34, 0.6, 0.37, 0.47), sym('k', -2.1, -0.72, 0.43, 0.51, 0.5, 0.58), sym('mf', -1.3, -1.23, 0.5, 0.57, 0.46, 0.96),
      [['c', -0.95, -0.8, 0.46, 0.52, 0.6, 0.65]])};
  })(),
  // Its smooth body: the stock pickup's profile (see pickup.js) lifted 36 cm, the sides bulging out to the flares over
  // each wheel (the fender line: full width up to the flares' tops, the flat sides above), the bulges laid over in black
  // in strips that follow each arch; tube bumpers, winch, hoop, snorkel, cage, rack and light bar, the running gear and
  // the jerry cans as parts; white spoke wheels
  smooth: (() => {
    const L = 0.36, Z = k => k.map(([u, z]) => [u, z + L]);
    // The flares: a band 12 cm wide round each arch (the opening a radius 0.44 about a center 0.54 up, so its top is at
    // 0.98; the flare's outer edge a radius 0.56), cut off square at the door and the bumper. The fender line follows
    // the outer edge; the black is laid on in strips 1.5 cm long, each starting just over the opening or the body's
    // bottom (zb, linear here) and ending on the flare's rounded top, so none hangs into the opening
    const zbAt = u => u < -0.27 ? 0.83 : u < 0.98 ? 0.78 : u < 1.1 ? 0.78 + (u - 0.98) / 0.12 * 0.08 : Math.min(0.91, 0.86 + (u - 1.1) / 0.74 * 0.05);
    const top = (a, d) => Math.max(0.54 + Math.sqrt(0.3136 - Math.min(d * d, 0.2116)), zbAt(a + d) + 0.05);
    const fz = [];
    for (const a of [-1.4, 1.4]) for (const d of [-0.49, -0.46, -0.42, -0.36, -0.28, -0.18, 0, 0.18, 0.28, 0.36, 0.42, 0.46, 0.49]) fz.push([+(a + d).toFixed(3), +top(a, d).toFixed(3)]);
    const flare = a => {
      const out = [];
      for (let k = 0; k < 62; k++) {
        const d0 = -0.465 + k * 0.015, d1 = d0 + 0.015, m = d0 < 0 && d1 > 0 ? 0 : Math.min(Math.abs(d0), Math.abs(d1));
        const z0 = Math.max(m < 0.44 ? 0.54 + Math.sqrt(0.1936 - m * m) : 0, zbAt(a + d0), zbAt(a + d1)) + 0.012, z1 = Math.min(top(a, d0), top(a, d1)) + 0.04;
        out.push(['side', +(a + d0).toFixed(3), +(a + d1).toFixed(3), +z0.toFixed(3), +z1.toFixed(3), 'trim', {off: 0.012}]);
      }
      return out;
    };
    return {
      W: 0.965, nose: [1.98, 2.11, 5], tail: [-2.48, -2.565, 6], arch: [[0.44, 0.54], [0.44, 0.54]], bulge: 0, rb: 0.03,
      wv: [[-1.89, 0.876], [-1.85, 1], [-0.95, 1], [-0.91, 0.876], [0.91, 0.876], [0.95, 1], [1.85, 1], [1.89, 0.876]],
      fender: {z: fz, in: [[-1.89, 0], [-1.85, 0.12], [-0.95, 0.12], [-0.91, 0], [0.91, 0], [0.95, 0.12], [1.85, 0.12], [1.89, 0]]},
      zs: Z([[-2.565, 1.03], [-2.5, 1.04], [-0.31, 1.04], [-0.24, 1.06], [0.9, 1.06], [1.0, 0.985], [1.1, 0.975], [2.0, 0.955], [2.11, 0.93]]),
      zb: Z([[-2.565, 0.47], [-0.3, 0.47], [-0.24, 0.42], [0.98, 0.42], [1.1, 0.5], [1.84, 0.55], [2.11, 0.55]]),
      cr: [[-0.3, 0], [0.95, 0], [1.05, 0.012], [2.0, 0.008], [2.11, 0]],
      rt: [[-2.565, 0.03], [-0.31, 0.03], [-0.24, 0.05], [0.95, 0.05], [1.05, 0.04], [2.11, 0.04]],
      open: [{u: [-2.5, -0.38], floor: 0.68 + L, wall: 0.08, mat: 'bed'}],
      gh: {zr: Z([[-0.24, 1.555], [-0.2, 1.56], [0.42, 1.56], [0.5, 1.535], [0.6, 1.44], [0.75, 1.3], [0.9, 1.15], [0.97, 1.06], [0.99, 1.0]]),
        Wb: 0.8, Wt: 0.765, ws: [0.47, 0.44], side: [0.9, -0.1, 0, 1.06 + L], back: {win: [1.15 + L, 1.43 + L], inset: 0.2}},
      decals: [
        ['nose', 0.415, 0.66, 0.64 + L, 0.825 + L, 'chrome'], ['nose', 0.43, 0.645, 0.655 + L, 0.81 + L, 'lens', {lens: 1, off: 0.005}],
        ['nose', 0.66, 0.93, 0.655 + L, 0.81 + L, 'amber'],
        ['nose', -0.41, 0.41, 0.6 + L, 0.86 + L, 'trim'], ['nose', -0.42, 0.42, 0.86 + L, 0.875 + L, 'chrome'], ['nose', -0.42, 0.42, 0.585 + L, 0.6 + L, 'chrome'],
        ['nose', -0.4, 0.4, 0.66 + L, 0.672 + L, 'chrome', {off: 0.005}], ['nose', -0.4, 0.4, 0.725 + L, 0.737 + L, 'chrome', {off: 0.005}], ['nose', -0.4, 0.4, 0.79 + L, 0.802 + L, 'chrome', {off: 0.005}],
        ['nose', -0.08, 0.08, 0.705 + L, 0.755 + L, 'chrome', {off: 0.007}],
        ['top', 0.95, 1.04, -0.8, 0.8, 'trim'], ['top', 1.04, 2.1, 0.795, 0.803, 'seam'],
        ['side', 0.935, 0.943, 1.22, 1.36, 'seam'], ['side', -0.105, -0.097, 0.8, 1.42, 'seam'], ['side', -0.07, 0.08, 0.95 + L, 0.985 + L, 'trim'],
        ['side', -0.3, -0.24, 0.83, 1.42, 'trim', {off: 0.001}], ['top', -0.3, -0.24, -0.845, 0.845, 'trim'],
        ['side', -2.47, -2.4, 0.86 + L, 0.9 + L, 'red'],
        ['tail', 0.715, 0.835, 0.72 + L, 0.98 + L, 'red'], ['tail', 0.715, 0.835, 0.64 + L, 0.72 + L, 'clear'],
        ['tail', 0.695, 0.703, 0.62 + L, 1.03 + L, 'seam'], ['tail', -0.7, 0.7, 0.615 + L, 0.623 + L, 'seam'],
        ['tail', -0.6, 0.6, 0.974 + L, 0.98 + L, 'seam'], ['tail', -0.6, 0.6, 0.7 + L, 0.706 + L, 'seam'], ['tail', 0.594, 0.6, 0.7 + L, 0.98 + L, 'seam'],
        ['tail', -0.1, 0.1, 0.94 + L, 0.975 + L, 'trim']].concat(flare(1.4), flare(-1.4)),
      parts: [
        // The front tube bumper, the winch on it, red shackles, the lamps on its ends and the hoop over the grille
        ['box', 2.12, 2.3, -0.86, 0.86, 0.62, 0.79, 'trim'], ['cyl', 2.16, 2.3, -0.3, 0.3, 0.8, 0.94, 'trim', {axis: 'v'}],
        ['box', 2.3, 2.34, 0.62, 0.68, 0.64, 0.74, 'flag'], ['round', 2.2, 2.29, 0.6, 0.72, 0.79, 0.92, 'trim', {face: 'lens', lens: 1, rr: 0.04}],
        ['cyl', 2.26, 2.31, 0.36, 0.42, 0.79, 1.24, 'trim', {axis: 'z'}], ['cyl', 2.26, 2.31, -0.42, 0.42, 1.19, 1.24, 'trim', {axis: 'v'}],
        // The rock sliders, mirrors, and the snorkel up the right windshield pillar
        ['box', -0.24, 0.86, 0.78, 0.93, 0.7, 0.78, 'trim'], ['round', 0.78, 0.9, 0.86, 0.99, 1.46, 1.59, 'trim', {rr: 0.03}], ['box', 0.82, 0.88, 0.8, 0.86, 1.46, 1.5, 'trim'],
        ['round', 0.88, 1.02, 0.79, 0.86, 1.3, 1.6, 'trim', {one: 1, rr: 0.03}], ['round', 0.72, 0.92, 0.79, 0.86, 1.54, 1.84, 'trim', {one: 1, rr: 0.03, zf: 1.8}],
        ['round', 0.56, 0.78, 0.78, 0.87, 1.78, 2.05, 'trim', {one: 1, rr: 0.03}],
        // The bed's wheel tubs, the cage on the bed rails and the jerry cans
        ['box', -1.82, -0.98, 0.5, 0.765, 1.04, 1.2, 'bed'],
        ['cyl', -0.57, -0.51, 0.7, 0.76, 1.4, 1.98, 'trim', {axis: 'z'}], ['cyl', -0.57, -0.51, -0.76, 0.76, 1.92, 1.98, 'trim', {axis: 'v'}],
        ['cyl', -2.45, -2.39, 0.7, 0.76, 1.4, 1.98, 'trim', {axis: 'z'}], ['cyl', -2.45, -2.39, -0.76, 0.76, 1.92, 1.98, 'trim', {axis: 'v'}],
        ['cyl', -2.45, -0.51, 0.7, 0.76, 1.92, 1.98, 'trim'], ['round', -2.36, -2.18, 0.4, 0.56, 1.04, 1.5, 'green', {rr: 0.02}],
        // The rear tube bumper, the plate on it, the hitch receiver
        ['box', -2.74, -2.58, -0.86, 0.86, 0.62, 0.79, 'trim'], ['box', -2.747, -2.74, -0.152, 0.152, 0.635, 0.785, 'plate'], ['box', -2.84, -2.74, -0.05, 0.05, 0.64, 0.71, 'trim'],
        // The roof rack, the light bar and its lamps
        ['cyl', -0.2, 0.4, 0.7, 0.74, 1.93, 1.97, 'trim'], ['cyl', 0.0, 0.04, -0.7, 0.7, 1.93, 1.97, 'trim', {axis: 'v'}],
        ['box', 0.36, 0.44, -0.66, 0.66, 1.94, 2.06, 'trim', {front: 'clear'}],
        // Underneath: the frame, skid plate, front differential, half shafts and red coilovers, the driveshaft, the rear
        // axle and differential on leaf packs with red shocks, and the exhaust turned down ahead of the right rear tire
        ['box', -2.65, 1.95, 0.4, 0.48, 0.64, 0.84, 'under'], ['box', 1.0, 2.1, -0.42, 0.42, 0.6, 0.66, 'trim'],
        ['cyl', 1.3, 1.5, -0.18, 0.18, 0.36, 0.56, 'under', {axis: 'v'}], ['cyl', 1.37, 1.43, -0.6, 0.6, 0.4, 0.44, 'under', {axis: 'v'}],
        ['cyl', 1.42, 1.5, 0.48, 0.56, 0.5, 1.0, 'flag', {axis: 'z'}], ['cyl', -1.34, 1.3, -0.04, 0.04, 0.48, 0.56, 'under'],
        ['cyl', -1.46, -1.34, -0.6, 0.6, 0.37, 0.47, 'under', {axis: 'v'}], ['cyl', -1.52, -1.28, -0.16, 0.16, 0.28, 0.56, 'under', {axis: 'v'}],
        ['box', -2.1, -0.72, 0.43, 0.51, 0.5, 0.58, 'under'], ['cyl', -1.3, -1.23, 0.5, 0.57, 0.46, 0.96, 'flag', {axis: 'z'}],
        ['cyl', -0.95, -0.8, 0.46, 0.52, 0.6, 0.65, 'chrome', {one: 1}]],
      wheel: {style: 'truck', hub: '#dcdad2'}
    };
  })(),
  ix: {dash: '#232220', trim: '#34302c', hoodY: 0.64, wheel: 3, cluster: 'box'}
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.pickup4x4.cab3d = {parts: CARS.pickup4x4.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.2, 0.93, -0.8, 0.8, 1.42, 1.87]])};
