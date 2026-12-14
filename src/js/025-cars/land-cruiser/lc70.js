// The Toyota Land Cruiser 70 series (1984-) as the LC79 single cab ute, a 2017 GXL on the Australian pattern: the
// 1VD-FTV 4.5 V8 turbodiesel (one variable-nozzle turbo and a top-mounted intercooler under the offset hood scoop:
// 202 hp / 151 kW at 3,400 rpm, 430 Nm from 1,200 to 3,200), the H151F five-speed manual (4.529 down to an 0.881
// overdrive) on 4.30 axles, part-time four-wheel drive with manual locking hubs and a 2.488 low range, a coil-sprung
// live axle in front and leaf springs behind, 265/70R16 tires on alloys, about 2,400 kg with its steel tray. 5.22 m
// long, 1.87 wide over the front flares, 1.955 high, 3.18 m between the axles, a 1.555 m track. ABS, stability control
// and active traction control came with the 2016 update. The look: the upright square cab, a long flat hood with the
// intercooler scoop, rectangular headlamps with amber corners beside a barred grille, a plain steel bumper, big black
// flares round the front wheels, the factory snorkel up the right-hand pillar and a black drop-side steel tray with a
// window guard, its lamps hung under the back of the deck.
defineCar('lc70', {
  car: {
    short: 'Land Cruiser 79', year: 2017, drive: 'rear', partTime: true, mass: 2400, r: 0.388, fd: 4.3, gears: [4.529, 2.464, 1.49, 1.0, 0.881], rev: 4.313, gate: 'r5', lowRange: 2.488,
    hp: 202, hpRpm: 3400, peakTq: 430, tqPeak: 1200, idle: 650, redline: 4000, gaugeMax: 5000, wb: 3.18, front: 0.58, cyl: 8, inertia: 3, diesel: true, idleTq: 0.5,
    // 430 Nm flat from 1,200 to 3,200 rpm, 151 kW at 3,400, then the governor
    curve: [[0, 0], [600, 190], [800, 260], [1000, 350], [1200, 430], [2000, 430], [2800, 430], [3200, 430], [3400, 424], [3800, 360], [4000, 300], [4400, 110]],
    stockTurbo: true, boostPsi: 17, spoolLo: 1100, spoolHi: 1700, offBoost: 0.55,
    grip: [0.83, 0.83], eyeH: 1.74, eyeHor: 0.47, paint: '#ecebe4', cgH: 0.9, dragMul: 1.85, travel: [0.21, 0.26], offGrip: 0.84, offDrag: 0.5, wade: 0.9, leafHop: true, bodyRoll: 0.1, tank: 130,
    engine: '1VD-FTV 4.5 V8 turbodiesel: 202 hp (151 kW) at 3,400 rpm, 430 Nm from 1,200 to 3,200 rpm',
    note: 'Part-time four-wheel drive: {k:h} goes 2H, 4H, 4L (low range only stopped or with the clutch in). Long first gear, short gearing, a V8 that pulls from idle',
    blurb: 'A 2017 Toyota Land Cruiser 79 single cab: the 4.5 V8 turbodiesel, a five-speed manual, locking hubs and a low range, a snorkel, a steel tray and a cab designed in 1984. The outback\'s work truck.',
    dims: {len: 5.22, wid: 1.87, hgt: 1.955},
    // Its real size: 5.22 m long, 1.87 wide over the front flares (1.79 at the cab), 1.955 high, the axles 3.18 m apart
    // (0.9 m of front overhang, 1.14 behind to the end of the tray), a 1.555 m track, 265/70R16 tires 78 cm tall
    shape: {track: 0.7775, tw: 0.1325, hub: '#b9bbb7', axles: [-1.59, 1.59], parts: parts(
      // The face: the plain steel bumper (a middle and two ends) with the round fog lamps, the front plate and the skid
      // plate under it; the nose split three ways; the dark grille with three bright bars and a plain badge, the
      // rectangular headlamps with the amber turn signals at their outer ends wrapping onto the fenders
      full('k', 2.41, 2.48, 0.62, 0.46, 0.72), sym('k', 2.33, 2.47, 0.62, 0.92, 0.46, 0.72), full('k', 2.3, 2.47, 0.84, 0.42, 0.46),
      sym('hl', 2.47, 2.484, 0.66, 0.8, 0.55, 0.63), full('w', 2.48, 2.486, 0.19, 0.52, 0.64),
      full('k', 1.9, 2.4, 0.55, 0.31, 0.42), full('k', 2.05, 2.36, 0.5, 0.27, 0.31),
      nose(2.24, 2.4, 0.895, 0.72, 1.2, 0.36),
      full('k', 2.4, 2.408, 0.36, 0.8, 1.13),
      full('c', 2.408, 2.414, 0.355, 0.88, 0.905), full('c', 2.408, 2.414, 0.355, 0.97, 0.995), full('c', 2.408, 2.414, 0.355, 1.06, 1.085),
      full('c', 2.408, 2.416, 0.37, 1.11, 1.13), full('c', 2.414, 2.42, 0.1, 0.95, 1.01),
      sym('hl', 2.39, 2.415, 0.38, 0.7, 0.88, 1.08), sym('am', 2.39, 2.414, 0.7, 0.86, 0.88, 1.06), sym('am', 2.28, 2.39, 0.895, 0.902, 0.9, 1.04),
      // The long flat hood with its shut lines and the intercooler scoop on the left, its black mouth facing forward;
      // the black cowl at the windshield's foot
      full('p', 1.04, 2.39, 0.86, 1.2, 1.235), sym('k', 1.04, 2.39, 0.86, 0.866, 1.2, 1.236),
      [['p', 1.5, 2.0, -0.45, -0.06, 1.235, 1.31], ['k', 2.0, 2.008, -0.43, -0.08, 1.245, 1.3]],
      full('k', 0.98, 1.04, 0.84, 1.24, 1.3),
      // The front fenders: over the wheel, ahead of it and behind it; the big black flares round the opening, standing
      // out to 1.87 m, and the black wheel well
      full('p', 0.98, 2.24, 0.895, 0.9, 1.2), full('p', 2.09, 2.24, 0.895, 0.72, 0.9), full('p', 0.98, 1.1, 0.895, 0.58, 0.9),
      sym('k', 1.04, 2.14, 0.895, 0.935, 0.88, 0.94), sym('k', 2.06, 2.17, 0.895, 0.935, 0.66, 0.88), sym('k', 1.0, 1.12, 0.895, 0.935, 0.6, 0.88),
      full('k', 1.12, 2.06, 0.64, 0.42, 0.9),
      // The cab: the long door up to the belt, the sills and the side steps on their brackets, the shut lines, the black handle and belt molding, the big black
      // mirrors on their arms
      full('p', -0.42, 0.98, 0.895, 0.58, 1.3), sym('k', -0.42, 0.98, 0.82, 0.89, 0.5, 0.58), sym('k', -0.35, 0.92, 0.84, 0.93, 0.33, 0.4), sym('k', -0.1, 0.0, 0.6, 0.84, 0.36, 0.5), sym('k', 0.7, 0.8, 0.6, 0.84, 0.36, 0.5),
      sym('k', 0.96, 0.966, 0.895, 0.899, 0.6, 1.29), sym('k', -0.27, -0.264, 0.895, 0.899, 0.6, 1.29),
      sym('ks', -0.12, 0.02, 0.895, 0.902, 1.17, 1.2), sym('k', -0.3, 0.96, 0.895, 0.9, 1.29, 1.305),
      sym('k', 0.8, 0.88, 0.895, 0.93, 1.32, 1.37), sym('k', 0.76, 0.88, 0.93, 1.06, 1.3, 1.52),
      // The greenhouse: the near-upright windshield in three steps, the door glass, the A-pillars following the steps,
      // the cab's back corners and the small back window, the roof with its gutters and crown
      full('g', -0.32, 0.98, 0.865, 1.3, 1.49), full('g', -0.32, 0.89, 0.858, 1.49, 1.68), full('g', -0.32, 0.8, 0.85, 1.68, 1.86),
      sym('r', 0.92, 0.98, 0.815, 0.87, 1.3, 1.49), sym('r', 0.83, 0.89, 0.805, 0.863, 1.49, 1.68), sym('r', 0.74, 0.8, 0.795, 0.855, 1.68, 1.86),
      sym('r', -0.42, -0.28, 0.55, 0.87, 1.3, 1.86),
      full('g', -0.425, -0.32, 0.55, 1.42, 1.72), full('r', -0.42, -0.32, 0.55, 1.3, 1.42), full('r', -0.42, -0.32, 0.55, 1.72, 1.86),
      full('r', -0.42, 0.76, 0.855, 1.86, 1.93), full('r', -0.38, 0.7, 0.75, 1.93, 1.955), sym('r', -0.42, 0.78, 0.855, 0.867, 1.85, 1.88),
      // The snorkel: out of the right front fender, along it and up the windshield pillar to the head at the roof
      [['k', 1.05, 1.2, 0.895, 0.93, 1.0, 1.3], ['k', 0.93, 1.05, 0.87, 0.93, 1.26, 1.5], ['k', 0.85, 0.97, 0.865, 0.93, 1.5, 1.72],
       ['k', 0.79, 0.99, 0.855, 0.93, 1.72, 1.86]],
      // The chassis under the tray: frame rails, the fuel tank, the rear springs, both differentials
      sym('k', -2.68, 2.3, 0.38, 0.46, 0.55, 0.78), [['k', -1.08, -0.5, -0.8, -0.46, 0.5, 0.76]], sym('k', -2.25, -0.95, 0.46, 0.54, 0.5, 0.58),
      full('k', 1.5, 1.68, 0.16, 0.22, 0.48), full('k', -1.68, -1.5, 0.16, 0.22, 0.48),
      // The black drop-side steel tray: its bearers on the frame, the deck, the sides and tailgate, the
      // headboard and its window guard, the spare wheel standing behind it; the mudguards over the rear wheels
      sym('k', -2.7, -0.5, 0.36, 0.46, 0.78, 0.98),
      full('k', -2.73, -0.47, 0.92, 0.98, 1.04),
      sym('k', -2.73, -0.47, 0.89, 0.92, 1.04, 1.34), full('k', -2.73, -2.7, 0.89, 1.04, 1.34), full('k', -0.5, -0.47, 0.89, 1.04, 1.34),
      sym('k', -0.52, -0.47, 0.8, 0.86, 1.34, 1.85), full('k', -0.52, -0.47, 0.86, 1.8, 1.85), full('k', -0.51, -0.49, 0.8, 1.58, 1.6),
      full('k', -0.8, -0.535, 0.39, 1.04, 1.82), full('c', -0.81, -0.8, 0.13, 1.3, 1.56),
      sym('k', -2.03, -1.15, 0.62, 0.92, 0.87, 0.9), sym('k', -2.09, -2.03, 0.62, 0.92, 0.42, 0.9), sym('k', -1.15, -1.09, 0.62, 0.92, 0.62, 0.9),
      // The back: the light bar under the deck with the combination lamps (red, amber, clear) in its corners, the plate
      // between them and the step bar under it; the tailpipe out under the left
      full('k', -2.73, -2.67, 0.9, 0.8, 0.98), sym('tl', -2.735, -2.73, 0.68, 0.88, 0.83, 0.95), sym('am', -2.735, -2.73, 0.6, 0.68, 0.83, 0.95),
      sym('w', -2.735, -2.73, 0.53, 0.6, 0.83, 0.95), full('w', -2.735, -2.73, 0.18, 0.82, 0.96), full('k', -2.73, -2.6, 0.5, 0.58, 0.68),
      [['c', -2.49, -2.05, -0.62, -0.56, 0.43, 0.49]])},
    ix: {dash: '#2a2a2b', trim: '#3c3b38', hoodY: 0.66, wheel: 4, cluster: 'box', upright: true},
    // The smooth body: the cab and its long hood on one slab-sided loft (a blunt square nose, a crisp shoulder, the hood
    // crowned a little above the fender tops), the black flares standing out round the front wheels (the fender step,
    // there only), the tall upright cab with the small back window. Behind it, solid parts: the chassis, the black steel
    // tray with its sides, headboard, window guard and the spare, the mudguards and the light bar under the deck
    smooth: {
      W: 0.935, nose: [2.28, 2.4, 6], tail: [-0.38, -0.42, 9], arch: [0.48, 0.42],
      zs: [[-0.42, 1.28], [-0.39, 1.3], [0.98, 1.3], [1.02, 1.24], [1.06, 1.205], [2.36, 1.2], [2.4, 1.16]],
      cr: [[-0.42, 0], [1.0, 0], [1.08, 0.03], [2.3, 0.03], [2.4, 0]],
      zb: [[-0.42, 0.52], [0.94, 0.5], [1.0, 0.58], [2.1, 0.66], [2.2, 0.72], [2.4, 0.74]],
      rt: [[-0.42, 0.04], [0.98, 0.04], [1.06, 0.035], [2.4, 0.035]], rb: 0.03, bulge: 0.01,
      fender: {z: [[-0.42, 0.5], [0.95, 0.5], [1.01, 0.94], [2.15, 0.94], [2.2, 0.74], [2.4, 0.74]], in: 0.04},
      gh: {
        zr: [[-0.41, 1.88], [-0.38, 1.94], [-0.3, 1.955], [0.66, 1.955], [0.74, 1.93], [0.79, 1.86], [0.88, 1.6], [0.98, 1.305]],
        Wb: [[-0.41, 0.85], [-0.32, 0.87], [0.92, 0.87], [0.98, 0.86]], Wt: [[-0.41, 0.82], [-0.32, 0.84], [0.7, 0.84], [0.98, 0.82]], belt: 0.85,
        ws: [0.76, 0.73], side: [0.92, -0.3, 0, 1.3],
        back: {win: [1.42, 1.72], inset: 0.32}},
      decals: [
        // The face: the dark grille with its bright bars, the rectangular headlamps and the amber turn signals wrapping
        // round onto the fenders
        ['nose', -0.36, 0.36, 0.8, 1.13, 'trim'], ['nose', -0.355, 0.355, 0.88, 0.905, 'chrome', {off: 0.005}], ['nose', -0.355, 0.355, 0.97, 0.995, 'chrome', {off: 0.005}],
        ['nose', -0.355, 0.355, 1.06, 1.085, 'chrome', {off: 0.005}], ['nose', -0.37, 0.37, 1.11, 1.13, 'chrome', {off: 0.005}],
        ['nose', 0.38, 0.7, 0.88, 1.08, 'lens', {lens: 1, off: 0.006}], ['nose', 0.7, 1.0, 0.9, 1.06, 'amber'],
        // The sides: the flares, the door's shut lines, the black handle and belt molding
        ['side', 1.0, 2.17, 0.6, 0.94, 'trim'],
        ['side', 0.96, 0.966, 0.6, 1.29, 'seam'], ['side', -0.27, -0.264, 0.6, 1.29, 'seam'],
        ['side', -0.12, 0.02, 1.17, 1.2, 'trim', {off: 0.006}], ['side', -0.3, 0.96, 1.29, 1.305, 'trim', {off: 0.004}],
        // On top: the cowl, the hood's shut lines
        ['top', 0.98, 1.04, -0.84, 0.84, 'trim'], ['top', 1.04, 2.39, 0.86, 0.866, 'seam']],
      parts: [
        // The steel bumper with its fog lamps, the plate and the skid plate under it; the badge on the grille
        ['round', 2.33, 2.48, -0.92, 0.92, 0.46, 0.72, 'black', {rr: 0.02}], ['box', 2.3, 2.47, -0.84, 0.84, 0.42, 0.46, 'under'],
        ['cyl', 2.47, 2.484, 0.66, 0.8, 0.55, 0.63, 'lens', {axis: 'u', lens: 1}], ['box', 2.478, 2.486, -0.19, 0.19, 0.52, 0.64, 'plate'],
        ['box', 1.9, 2.4, -0.55, 0.55, 0.31, 0.42, 'under'], ['box', 2.05, 2.36, -0.5, 0.5, 0.27, 0.31, 'under'],
        ['box', 2.395, 2.418, -0.1, 0.1, 0.95, 1.01, 'chrome'],
        // The intercooler scoop on the hood's left, its black mouth facing forward
        ['round', 1.5, 2.0, -0.45, -0.06, 1.2, 1.29, 'paint', {rr: 0.025, zf: 1.31, one: true}], ['box', 1.99, 2.006, -0.43, -0.08, 1.245, 1.295, 'trim', {one: true}],
        // The big black mirrors, the gutters, the wipers, the side steps
        ['round', 0.76, 0.88, 0.93, 1.06, 1.3, 1.52, 'trim', {rr: 0.025}], ['box', 0.8, 0.88, 0.87, 0.93, 1.32, 1.37, 'trim'],
        ['round', -0.42, 0.74, 0.855, 0.867, 1.85, 1.88, 'paint', {rr: 0.005}],
        ['box', 0.96, 0.98, 0.08, 0.5, 1.31, 1.32, 'trim'],
        ['round', -0.35, 0.92, 0.84, 0.93, 0.33, 0.4, 'trim', {rr: 0.015}], ['box', -0.1, 0.0, 0.6, 0.84, 0.36, 0.5, 'under'], ['box', 0.7, 0.8, 0.6, 0.84, 0.36, 0.5, 'under'],
        // The snorkel, out of the right front fender and up the windshield pillar to its head at the roof
        ['round', 1.05, 1.2, 0.895, 0.93, 1.0, 1.3, 'trim', {rr: 0.015}], ['round', 0.93, 1.05, 0.87, 0.93, 1.26, 1.5, 'trim', {rr: 0.015}],
        ['round', 0.85, 0.97, 0.865, 0.93, 1.5, 1.72, 'trim', {rr: 0.015}], ['round', 0.79, 0.99, 0.855, 0.93, 1.72, 1.86, 'trim', {rr: 0.02}],
        // The chassis: frame rails, the fuel tank on the left, the rear springs, both differentials
        ['box', -2.68, 2.3, 0.38, 0.46, 0.55, 0.78, 'under'], ['box', -1.08, -0.5, -0.8, -0.46, 0.5, 0.76, 'under'], ['box', -2.25, -0.95, 0.46, 0.54, 0.5, 0.58, 'under'],
        ['round', 1.5, 1.68, -0.16, 0.16, 0.22, 0.48, 'under', {rr: 0.05}], ['round', -1.68, -1.5, -0.16, 0.16, 0.22, 0.48, 'under', {rr: 0.05}],
        // The black drop-side steel tray: its bearers, the deck, the sides, tailgate and headboard, the window guard, the
        // spare wheel standing behind the headboard
        ['box', -2.7, -0.5, 0.36, 0.46, 0.78, 0.98, 'black'],
        ['box', -2.73, -0.47, -0.92, 0.92, 0.98, 1.04, 'black', {top: 'bed'}],
        ['box', -2.73, -0.47, 0.89, 0.92, 1.04, 1.34, 'black'], ['box', -2.73, -2.7, -0.89, 0.89, 1.04, 1.34, 'black'], ['box', -0.5, -0.47, -0.89, 0.89, 1.04, 1.34, 'black'],
        ['box', -0.52, -0.47, 0.8, 0.86, 1.34, 1.85, 'black'], ['box', -0.52, -0.47, -0.86, 0.86, 1.8, 1.85, 'black'], ['box', -0.51, -0.49, -0.8, 0.8, 1.58, 1.6, 'black'],
        ['box', -0.505, -0.495, -0.8, 0.8, 1.34, 1.8, 'liner', {one: true}],
        ['cyl', -0.8, -0.535, -0.39, 0.39, 1.04, 1.82, 'tire', {axis: 'u'}], ['cyl', -0.81, -0.79, -0.2, 0.2, 1.23, 1.63, 'rim', {axis: 'u'}],
        // The mudguards over the rear wheels, with their flaps
        ['box', -2.03, -1.15, 0.62, 0.92, 0.87, 0.9, 'black'], ['box', -2.09, -2.03, 0.62, 0.92, 0.42, 0.9, 'rubber'], ['box', -1.15, -1.09, 0.62, 0.92, 0.62, 0.9, 'black'],
        // The back: the light bar under the deck with the combination lamps, the plate, the step bar, the tailpipe
        ['box', -2.73, -2.67, -0.9, 0.9, 0.8, 0.98, 'black'],
        ['box', -2.735, -2.725, 0.68, 0.88, 0.83, 0.95, 'red'], ['box', -2.735, -2.725, 0.6, 0.68, 0.83, 0.95, 'amber'], ['box', -2.735, -2.725, 0.53, 0.6, 0.83, 0.95, 'clear'],
        ['box', -2.735, -2.725, -0.18, 0.18, 0.82, 0.96, 'plate'], ['box', -2.73, -2.6, -0.5, 0.5, 0.58, 0.68, 'black'],
        ['cyl', -2.49, -2.05, -0.62, -0.56, 0.43, 0.49, 'chrome', {axis: 'u'}]],
      wheel: {style: 'alloy', spokes: 6, hub: '#b9bbb7'}}
  },
  roster: {tier: 3, name: 'Toyota Land Cruiser 79 GXL Single Cab', price: 42000, years: [2007, 2024], drive: 'AWD'},
  family: 'Toyota Land Cruiser', gen: '70 series LC79 pickup (1984-)',
  engine: ['Toyota 1VD-FTV 4.5 V8 turbodiesel', 330], maker: 'toyota', engineCost: 9000,
  swaps: ['lc60', 'ram', 'ls1'],
  sound: ['ram', {pk1: [70, 11], pk2: [165, 8], lope: 0.22, sub: 0.35, tick: 0.14, gain: 1.12}], esl: 'cummins',
  starter: {hz: 44, chug: 12.5, depth: 0.4, whine: 1900, whineLv: 0.07, time: 1.2, flare: 1.3},
  safety: 'abs tcs', truck: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the back window is shorter)
CARS.lc70.cab3d = {parts: CARS.lc70.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.32, 0.98, -0.865, 0.865, 1.3, 1.86], ['g', -0.425, -0.32, -0.55, 0.55, 1.42, 1.72]])};
// The other Land Cruiser generations, each in its own file, join its swap list once every car has loaded (their engines
// bolt into the same family of ladder frames)
afterCars(() => { for (const id in CAR_DEFS) if (id !== 'lc70' && CAR_DEFS[id].family === 'Toyota Land Cruiser' && !CAR_DEFS.lc70.swaps.includes(id)) CAR_DEFS.lc70.swaps.push(id); });
