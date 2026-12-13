// The 2025 Toyota 4Runner TRD Off-Road (the sixth generation, N500, 2025-): body-on-frame still, now on the TNGA-F
// ladder frame it shares with the Tacoma and the Land Cruiser 250, with the T24A-FTS 2.4 turbo four (the i-FORCE: 278
// hp at 6,000 rpm, 430 Nm from 1,700 to 3,600 rpm), the eight-speed automatic (4.413 first to 0.651 eighth, 3.583
// axles) and part-time four-wheel drive: rear drive in 2H, the front axle locked in for 4H and 4L (a 2.57 low range),
// with a locking rear differential. The gears below are the 2024 Tacoma's six-speed manual (and its 4.30 axles), which
// Bill can graft in. 4.95 m long (194.9 in), 1.981 wide (78.0 in), 1.869 high (73.6 in), axles 2.85 m apart, 1.676 m
// track, 265/70R17 all-terrain tires, about 2,155 kg. The look: a big black grille between slim headlamps with C-shaped
// running lamps, a black lower bumper and skid plate, black squared arch moldings, flat slab sides, the upswept rear
// quarter windows in a black kink, three-bar tail lamps in the corners, and the rear window that still rolls down.
defineCar('runner25', {
  car: {
    short: '4Runner 2.4T', year: 2025, drive: 'rear', partTime: true, mass: 2155, r: 0.4015, fd: 4.3, gears: [4.784, 2.423, 1.443, 1.0, 0.777, 0.643], rev: 4.066, gate: 'l6', lowRange: 2.57,
    hp: 278, hpRpm: 6000, peakTq: 430, tqPeak: 1700, idle: 700, redline: 6200, gaugeMax: 8000, wb: 2.85, front: 0.53, cyl: 4, inertia: 2.8,
    // Its torque is flat from 1,700 to 3,600 rpm on boost, then eases off toward the power peak
    curve: [[0, 0], [600, 230], [1200, 340], [1700, 430], [3600, 430], [4800, 400], [6000, 330], [6200, 318], [7000, 190]],
    stockTurbo: true, boostPsi: 18, spoolLo: 1300, spoolHi: 1700, offBoost: 0.55,
    grip: [0.85, 0.85], eyeH: 1.52, eyeHor: 0.47, paint: '#e4e5e1', cgH: 0.83, dragMul: 1.38, idleTq: 0.36, stallRpm: 2200,
    travel: [0.2, 0.25], offGrip: 0.8, offDrag: 0.7, cam: {kind: 'vvt', name: 'VVT-iW'},
    engine: 'T24A-FTS 2.4 turbo four (i-FORCE): 278 hp at 6,000 rpm, 430 Nm from 1,700 to 3,600 rpm', note: 'No clutch: R, N, D and it shifts itself through eight gears. Part-time four-wheel drive: {k:h} goes 2H, 4H, 4L (low range only stopped in neutral). Bill can graft in a Tacoma six-speed',
    blurb: 'A 2025 Toyota 4Runner TRD Off-Road: the first new 4Runner in fifteen years, still on a ladder frame, with a 2.4 turbo four out-pulling the old V6 down low, an eight-speed automatic, part-time four-wheel drive with a low range and a locker, and the roll-down rear window kept.',
    dims: {len: 4.95, wid: 1.981, hgt: 1.869},
    shape: {track: 0.838, tw: 0.133, hub: '#3c3e40', axles: [-1.425, 1.425], parts: parts(
      // The front bumper in black: a middle and two corners, the sides wrapping back to the wheels, the intake, the
      // fog lamps in the corners and the skid plate under it
      full('k', 2.2, 2.385, 0.5, 0.42, 0.66), sym('k', 2.12, 2.36, 0.5, 0.95, 0.42, 0.66), sym('k', 1.88, 2.12, 0.85, 0.97, 0.46, 0.66),
      full('i', 2.385, 2.39, 0.45, 0.46, 0.6), sym('hl', 2.36, 2.366, 0.66, 0.82, 0.5, 0.56),
      full('k', 1.8, 2.25, 0.6, 0.36, 0.44),
      // The face: the nose in paint, the big square black grille with a plain badge, the slim headlamps at its top
      // corners with the C-shaped running lamps turning down their outer ends, amber turn signals and side markers
      nose(2.12, 2.3, 0.96, 0.66, 1.22, 0.58),
      full('k', 2.3, 2.32, 0.58, 0.7, 1.16), full('i', 2.32, 2.324, 0.54, 0.9, 0.93), full('c', 2.32, 2.33, 0.08, 0.95, 1.03),
      sym('hl', 2.27, 2.31, 0.58, 0.92, 1.08, 1.17), sym('hlt', 2.3, 2.313, 0.84, 0.92, 0.97, 1.08), sym('am', 2.31, 2.314, 0.6, 0.7, 1.1, 1.15),
      sym('am', 2.14, 2.22, 0.96, 0.965, 1.04, 1.1),
      // The fenders and the long flat hood, stepping up to the cowl
      full('p', 0.97, 2.12, 0.96, 0.92, 1.2), full('p', 1.88, 2.12, 0.96, 0.66, 0.92),
      full('p', 1.6, 2.28, 0.92, 1.2, 1.23), full('p', 0.86, 1.6, 0.92, 1.2, 1.26),
      full('p', 0.82, 0.97, 0.96, 0.52, 1.26), full('k', 0.8, 0.9, 0.9, 1.26, 1.29),                          // behind the wheel, the cowl
      // The black squared arch moldings round the front wheel, standing out to 1.98 m, and the well
      sym('k', 0.97, 1.88, 0.96, 0.9905, 0.86, 0.94), sym('k', 1.8, 1.88, 0.96, 0.9905, 0.56, 0.86), sym('k', 0.97, 1.05, 0.96, 0.9905, 0.56, 0.86),
      sym('k', 1.68, 1.88, 0.96, 0.9905, 0.76, 0.86), sym('k', 0.97, 1.17, 0.96, 0.9905, 0.76, 0.86),
      full('k', 0.99, 1.86, 0.7, 0.48, 0.88),
      // The four flat-sided doors over black sills, the belt molding, door handles and black mirrors
      full('p', -0.97, 0.82, 0.96, 0.52, 1.26), sym('k', -0.97, 0.97, 0.96, 0.98, 0.46, 0.6),
      sym('ks', -2.36, 0.82, 0.96, 0.965, 1.252, 1.265),
      sym('ks', 0.26, 0.4, 0.96, 0.967, 1.12, 1.155), sym('ks', -0.68, -0.54, 0.96, 0.967, 1.12, 1.155),
      sym('k', 0.6, 0.8, 0.9, 1.08, 1.26, 1.42),
      // The rear quarters over the rear wheels with their moldings and well, the black lower edge behind, the fuel door
      full('p', -1.88, -0.97, 0.96, 0.92, 1.26), full('p', -2.53, -1.88, 0.96, 0.54, 1.26),
      sym('k', -1.88, -0.97, 0.96, 0.9905, 0.86, 0.94), sym('k', -1.88, -1.8, 0.96, 0.9905, 0.56, 0.86), sym('k', -1.05, -0.97, 0.96, 0.9905, 0.56, 0.86),
      sym('k', -1.88, -1.68, 0.96, 0.9905, 0.76, 0.86), sym('k', -1.17, -0.97, 0.96, 0.9905, 0.76, 0.86),
      full('k', -1.86, -0.99, 0.7, 0.48, 0.88), sym('k', -2.45, -1.88, 0.96, 0.98, 0.52, 0.6),
      [['p', -1.74, -1.56, -0.966, -0.96, 1.04, 1.18]],
      // The tail: three-bar tail lamps in dark housings in the corners, wrapping onto the sides, with clear reversing
      // lenses; the hatch's edges, a black bar across it, the plate and badge, the bumper (body color over black) with
      // its step pad and reflectors, the hitch receiver and the tailpipe on the left
      sym('tr', -2.535, -2.53, 0.66, 0.96, 1.0, 1.26), sym('tl', -2.54, -2.535, 0.66, 0.96, 1.2, 1.24), sym('tl', -2.54, -2.535, 0.66, 0.96, 1.12, 1.16),
      sym('tl', -2.54, -2.535, 0.66, 0.96, 1.04, 1.08), sym('tl', -2.53, -2.36, 0.96, 0.966, 1.04, 1.24), sym('c', -2.54, -2.535, 0.7, 0.8, 1.003, 1.035),
      sym('k', -2.535, -2.53, 0.62, 0.64, 0.8, 1.26),
      full('k', -2.536, -2.53, 0.58, 1.12, 1.18), full('c', -2.54, -2.536, 0.07, 1.13, 1.17),
      full('k', -2.534, -2.53, 0.22, 0.88, 1.07), full('w', -2.538, -2.534, 0.16, 0.9, 1.05),
      full('p', -2.565, -2.46, 0.93, 0.58, 0.8), full('k', -2.555, -2.44, 0.9, 0.48, 0.58), full('i', -2.56, -2.48, 0.62, 0.8, 0.806),
      sym('tr', -2.568, -2.565, 0.7, 0.88, 0.66, 0.7),
      full('k', -2.555, -2.44, 0.05, 0.41, 0.48), [['c', -2.56, -2.42, -0.7, -0.62, 0.41, 0.47]],
      // Underneath: the frame and floor, and the rear axle's differential hanging lowest
      full('k', -2.4, 1.8, 0.68, 0.36, 0.5), full('k', -1.52, -1.33, 0.15, 0.232, 0.42),
      // The greenhouse, narrowing as it rises: the more upright windshield in steps, the side glass, the flat roof, the
      // hatch's glass between body-color D-pillars, and the quarter windows' lower edge sweeping up in a black kink
      full('g', -2.36, 0.86, 0.91, 1.26, 1.44), full('g', -2.36, 0.62, 0.88, 1.44, 1.62), full('g', -2.36, 0.38, 0.85, 1.62, 1.8),
      full('r', -2.52, 0.32, 0.84, 1.8, 1.83),
      full('g', -2.52, -2.36, 0.72, 1.3, 1.76), sym('r', -2.52, -2.36, 0.72, 0.92, 1.26, 1.8),
      sym('rk', -2.36, -2.14, 0.895, 0.915, 1.26, 1.56), sym('rk', -2.14, -1.92, 0.895, 0.915, 1.26, 1.45), sym('rk', -1.92, -1.7, 0.895, 0.915, 1.26, 1.35),
      // The black B- and C-pillars, following the glass's steps
      sym('rk', -0.28, -0.2, 0.905, 0.916, 1.26, 1.44), sym('rk', -0.28, -0.2, 0.875, 0.886, 1.44, 1.62), sym('rk', -0.28, -0.2, 0.845, 0.856, 1.62, 1.8),
      sym('rk', -1.24, -1.14, 0.905, 0.916, 1.26, 1.44), sym('rk', -1.24, -1.14, 0.875, 0.886, 1.44, 1.62), sym('rk', -1.24, -1.14, 0.845, 0.856, 1.62, 1.8),
      // The spoiler over the hatch with its high brake lamp, and the low roof rails
      full('s', -2.56, -2.44, 0.76, 1.77, 1.82), full('tr', -2.563, -2.56, 0.15, 1.78, 1.8),
      sym('rk', -2.25, 0.0, 0.64, 0.7, 1.83, 1.869), full('rk', -1.0, -0.95, 0.64, 1.84, 1.86), full('rk', -2.0, -1.95, 0.64, 1.84, 1.86))},
    ix: {dash: '#1c1d1f', trim: '#2a2b2e', hoodY: 0.64, wheel: 4, cluster: 'pod', upright: true, long: true, screen: true},
    // The realistic body: flat slab sides on a lower band that steps out at the black arch moldings, a long flat hood
    // and a blunt square face; the greenhouse with a more upright windshield, a flat roof, an upright hatch under a
    // spoiler, black B- and C-pillars and the black kink of the upswept quarter windows
    smooth: {
      W: 0.9905, nose: [2.16, 2.32, 6], tail: [-2.48, -2.535, 8], arch: [0.46, 0.41],
      wv: [[-2.535, 0.98], [-2.35, 1], [2.0, 1], [2.32, 0.97]],
      zs: [[-2.535, 1.22], [-2.5, 1.26], [0.82, 1.26], [0.9, 1.23], [1.6, 1.215], [2.2, 1.2], [2.28, 1.18], [2.32, 1.14]],
      cr: [[-2.535, 0], [0.9, 0], [1.05, 0.012], [2.2, 0.012], [2.32, 0]],
      zb: [[-2.535, 0.8], [-2.48, 0.56], [-2.25, 0.5], [1.9, 0.5], [2.12, 0.66], [2.32, 0.68]],
      rt: [[-2.535, 0.04], [0.82, 0.04], [0.95, 0.05], [2.32, 0.05]], rb: 0.05, bulge: 0.01,
      fender: {z: [[-2.535, 0.6], [-1.98, 0.6], [-1.88, 0.94], [-0.97, 0.94], [-0.87, 0.6], [0.87, 0.6], [0.97, 0.94], [1.88, 0.94], [1.98, 0.66], [2.32, 0.66]],
        in: [[-2.535, 0.02], [-1.98, 0.02], [-1.88, 0.03], [-0.97, 0.03], [-0.87, 0.02], [0.87, 0.02], [0.97, 0.03], [1.88, 0.03], [1.98, 0.02], [2.32, 0.02]]},
      gh: {
        zr: [[-2.52, 1.79], [-2.46, 1.805], [-0.5, 1.815], [0.1, 1.812], [0.25, 1.76], [0.45, 1.63], [0.65, 1.48], [0.8, 1.36], [0.9, 1.25]],
        Wb: [[-2.52, 0.9], [-2.35, 0.915], [0.7, 0.915], [0.9, 0.89]], Wt: [[-2.52, 0.8], [-2.35, 0.845], [0.1, 0.85], [0.45, 0.83], [0.9, 0.8]],
        ws: [0.2, 0.17], side: [0.82, -2.34, 0.04, 1.3], pillars: [[-0.28, -0.2, 'trim'], [-1.24, -1.14, 'trim']],
        back: {win: [1.32, 1.74], inset: 0.17}},
      decals: [
        ['nose', 0.58, 0.95, 1.08, 1.17, 'lens', {lens: 1}], ['nose', 0.84, 0.92, 0.97, 1.08, 'lens'], ['nose', 0.6, 0.7, 1.1, 1.15, 'amber'],   // headlamps and their C
        ['nose', -0.58, 0.58, 0.7, 1.16, 'trim'], ['nose', -0.54, 0.54, 0.9, 0.93, 'black'],     // grille, bar
        ['side', 2.14, 2.22, 1.04, 1.1, 'amber'],                                                              // side markers
        ['side', 0.97, 1.88, 0.6, 0.94, 'trim'], ['side', -1.88, -0.97, 0.6, 0.94, 'trim'],                    // the black arch moldings
        ['side', -0.97, 0.97, 0.5, 0.6, 'trim'], ['side', -2.45, -1.88, 0.52, 0.6, 'trim'], ['side', 1.88, 2.32, 0.5, 0.66, 'trim'],   // sills, bumper sides
        ['side', 0.82, 0.83, 0.6, 1.25, 'seam'], ['side', -0.25, -0.24, 0.6, 1.25, 'seam'], ['side', -1.19, -1.18, 0.94, 1.25, 'seam'],   // door shut lines
        ['side', 0.26, 0.4, 1.12, 1.155, 'trim'], ['side', -0.68, -0.54, 1.12, 1.155, 'trim'],               // door handles
        ['side', -2.36, 0.82, 1.252, 1.265, 'trim'],                                                           // the belt molding
        ['side', -2.36, -2.14, 1.26, 1.56, 'trim', {off: 0.03}], ['side', -2.14, -1.92, 1.26, 1.45, 'trim', {off: 0.03}],
        ['side', -1.92, -1.7, 1.26, 1.35, 'trim', {off: 0.03}],                                               // the quarter windows' black kink
        ['side', -1.74, -1.56, 1.04, 1.18, 'seam', {s: -1}],                                                   // the fuel door, left
        ['tail', 0.66, 1.08, 1.0, 1.26, 'dred'], ['tail', 0.66, 1.08, 1.2, 1.24, 'red'], ['tail', 0.66, 1.08, 1.12, 1.16, 'red'],
        ['tail', 0.66, 1.08, 1.04, 1.08, 'red'],                                                               // the three-bar tail lamps
        ['tail', -0.58, 0.58, 1.12, 1.18, 'trim'], ['tail', -0.64, -0.62, 0.8, 1.26, 'seam'], ['tail', 0.62, 0.64, 0.8, 1.26, 'seam'],
        ['top', 0.8, 0.9, -0.9, 0.9, 'trim'], ['top', 2.2, 2.21, -0.92, 0.92, 'seam']],                      // the cowl, the hood's front edge
      parts: [
        ['round', 2.12, 2.385, -0.95, 0.95, 0.42, 0.66, 'trim', {rr: 0.04}], ['box', 2.384, 2.392, -0.45, 0.45, 0.46, 0.6, 'liner'],   // front bumper, intake
        ['round', 2.355, 2.37, 0.66, 0.82, 0.5, 0.56, 'lens', {rr: 0.01}],                                    // fog lamps
        ['box', 1.8, 2.25, -0.6, 0.6, 0.36, 0.44, 'under'],                                                   // skid plate
        ['round', -2.565, -2.44, -0.93, 0.93, 0.52, 0.8, 'paint', {rr: 0.04}], ['box', -2.555, -2.44, -0.9, 0.9, 0.48, 0.58, 'trim'],   // rear bumper
        ['box', -2.56, -2.48, -0.62, 0.62, 0.8, 0.806, 'rubber'],                                             // its step pad
        ['box', -2.555, -2.44, -0.05, 0.05, 0.41, 0.48, 'trim'], ['cyl', -2.56, -2.42, -0.7, -0.62, 0.41, 0.47, 'chrome', {one: 1}],   // hitch, tailpipe
        ['box', -2.4, 1.8, -0.68, 0.68, 0.36, 0.5, 'under'], ['box', -1.52, -1.33, -0.15, 0.15, 0.232, 0.42, 'under'],              // frame, rear differential
        ['round', 0.6, 0.8, 0.9, 1.08, 1.26, 1.42, 'trim', {rr: 0.03}],                                       // mirrors
        ['round', -2.56, -2.42, -0.76, 0.76, 1.77, 1.82, 'paint', {rr: 0.02}], ['box', -2.563, -2.55, -0.15, 0.15, 1.78, 1.8, 'red'],   // spoiler, high brake lamp
        ['round', -2.25, 0.0, 0.64, 0.7, 1.8, 1.869, 'trim', {rr: 0.015}],                                    // roof rails and crossbars
        ['box', 2.318, 2.324, -0.08, 0.08, 0.95, 1.03, 'chrome'], ['box', -2.539, -2.531, -0.16, 0.16, 0.9, 1.05, 'plate'],   // badge and plate (parts: a decal across the center line stretches)
        ['box', -1.0, -0.95, -0.64, 0.64, 1.84, 1.86, 'trim'], ['box', -2.0, -1.95, -0.64, 0.64, 1.84, 1.86, 'trim']],
      wheel: {style: 'alloy', spokes: 6, hub: '#3c3e40'}}
  },
  roster: {tier: 3, name: 'Toyota 4Runner TRD Off-Road (6th generation)', price: 50000, drive: 'AWD', years: [2025, 2026]},
  family: 'Toyota 4Runner', gen: '6th gen N500 (2025-)',
  engine: ['Toyota T24A-FTS 2.4 turbo four', 160], maker: 'toyota', engineCost: 6500,
  swaps: ['runner14', 'runner06', 'ls1'],
  sound: ['twincam', {pk1: [130, 5], lp: [300, 0.34, 500], tw: [1500, 3600], whistle: 1.1, rasp: 0.6, gain: 1.0}],
  starter: {hz: 80, chug: 8, depth: 0.2, whine: 3100, whineLv: 0.1, time: 0.5, flare: 1.45},
  autoBox: {gears: [4.413, 2.808, 1.95, 1.511, 1.274, 1.0, 0.793, 0.651], fd: 3.583, rev: 3.645, name: 'eight-speed automatic'},
  factoryBox: 'auto', safety: 'abs tcs', suv: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.runner25.cab3d = {parts: CARS.runner25.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.36, 0.86, -0.91, 0.91, 1.26, 1.8]])};
