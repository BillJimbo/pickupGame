// The 1969-72 Toyota Hi-Lux (N10), as sold in the US: the first Hilux, a little half-ton with a 6-foot bed on a 2.54 m
// wheelbase. The 8R-C 1.9 single-cam four on a two-barrel carburetor (97 hp at 5,200 rpm and 150 Nm at 3,600, SAE
// gross; the 2.0 18R-C took over late in the run), a four-speed on the floor, leaf springs and a live axle. 4.215 m
// long, 1.58 wide, 1.57 high, 1.29 m track, on 6.00-14 bias-ply tires and painted steel wheels with small chrome caps.
// The look: a flat face with round headlamps in chrome bezels at the ends of a full-width barred grille, small
// amber lamps under them, slab sides, a short flat hood, an upright cab with vent windows and a small back window,
// a smooth-sided bed with the tail lamps low in the corners, and thin chrome bumpers.
defineCar('hilux69', {
  car: {
    fuel: 'carb',   // carbureted: no rev limiter
    short: 'Hi-Lux', year: 1970, drive: 'rear', mass: 1120, r: 0.315, fd: 4.375, gears: [3.587, 2.022, 1.384, 1.0], rev: 3.484, gate: 'p4',
    hp: 97, hpRpm: 5200, peakTq: 150, tqPeak: 3600, idle: 700, redline: 5800, gaugeMax: 7000, wb: 2.54, front: 0.56, cyl: 4, inertia: 3,
    grip: [0.76, 0.76], eyeH: 1.4, eyeHor: 0.47, paint: '#8fb3c9', lowFrac: 0.7, idleTq: 0.3, cgH: 0.6, dragMul: 1.5,
    engine: '8R-C 1.9 single-cam four, two-barrel carb: 97 hp at 5,200 rpm, 150 Nm at 3,600 rpm (SAE gross)',
    note: 'The first Hilux. Light, narrow and willing; the bias-plies give up early, so brake before the corner',
    blurb: 'A 1970 Toyota Hi-Lux, the first one: the 8R-C 1.9 single-cam, a four-speed on the floor and a six-foot bed on a truck barely wider than a Corolla. The little import that started it all.',
    dims: {len: 4.215, wid: 1.58, hgt: 1.57},
    // Its real size: 4.215 m long, 1.58 wide, 1.57 high, the axles 2.54 m apart (0.78 m of front overhang, 0.895 at the
    // back), a 1.29 m track, 6.00-14 tires 63 cm tall
    shape: {track: 0.645, tw: 0.078, hub: '#d6d4cc', axles: [-1.27, 1.27], parts: parts(
      // The face: the thin chrome bumper (a middle and two wrapped ends) over the splash pan, the nose split three ways,
      // the black grille with its chrome frame and bars, round headlamps in chrome bezels, the amber lamps under them
      // and a plain badge bar on the hood lip
      full('c', 1.97, 2.05, 0.5, 0.43, 0.55), sym('c', 1.94, 2.04, 0.5, 0.79, 0.43, 0.55), full('k', 1.86, 1.97, 0.7, 0.31, 0.43),
      full('k', 1.78, 1.94, 0.45, 0.24, 0.31),                                                             // the front crossmember's pan
      nose(1.64, 1.97, 0.79, 0.5, 0.93, 0.47),
      full('k', 1.97, 1.978, 0.47, 0.6, 0.9),
      full('c', 1.978, 1.986, 0.47, 0.87, 0.9), full('c', 1.978, 1.986, 0.47, 0.6, 0.625), full('c', 1.978, 1.984, 0.03, 0.625, 0.87),
      full('c', 1.978, 1.983, 0.47, 0.67, 0.68), full('c', 1.978, 1.983, 0.47, 0.73, 0.74), full('c', 1.978, 1.983, 0.47, 0.79, 0.8),
      sym('c', 1.97, 1.985, 0.49, 0.75, 0.66, 0.9), sym('hl', 1.97, 1.997, 0.53, 0.71, 0.69, 0.87), sym('hl', 1.97, 1.993, 0.56, 0.68, 0.87, 0.885),
      sym('am', 1.97, 1.99, 0.56, 0.69, 0.575, 0.645), full('c', 1.97, 1.983, 0.1, 0.905, 0.925),
      sym('am', 1.84, 1.92, 0.785, 0.792, 0.8, 0.84),                                                     // the front side markers
      // The flat hood, flush with the fender tops, its shut lines; the black cowl and the wipers
      full('p', 0.9, 1.97, 0.79, 0.93, 0.955), sym('k', 0.92, 1.95, 0.762, 0.768, 0.955, 0.959),
      full('k', 0.84, 0.9, 0.75, 0.95, 0.985), sym('k', 0.855, 0.875, 0.08, 0.48, 0.985, 0.995),
      // The front fenders over open round arches (stepped at the corners), the black wheel wells
      full('p', 0.9, 1.64, 0.79, 0.72, 0.93), sym('p', 1.56, 1.64, 0.7, 0.79, 0.6, 0.72), sym('p', 0.9, 0.98, 0.7, 0.79, 0.6, 0.72),
      full('k', 0.92, 1.62, 0.56, 0.3, 0.72),
      // The cab: the doors up to the window line, the sills, the door shut lines, the chrome handles
      full('p', -0.3, 0.9, 0.79, 0.46, 1.03), sym('p', -0.3, 0.9, 0.7, 0.77, 0.34, 0.46),
      sym('k', 0.8, 0.806, 0.79, 0.794, 0.47, 1.02), sym('k', -0.17, -0.164, 0.79, 0.794, 0.47, 1.02), sym('k', -0.17, 0.8, 0.79, 0.794, 0.47, 0.476),
      sym('c', -0.12, -0.03, 0.79, 0.796, 0.9, 0.925),
      // The greenhouse, narrower toward the top: the windshield raked back in three steps, the door glass with its
      // vent window, the roof with its drip rails, the wide back corners and the small back window
      full('g', -0.12, 0.84, 0.745, 1.03, 1.19), full('g', -0.12, 0.76, 0.725, 1.19, 1.35), full('g', -0.12, 0.68, 0.705, 1.35, 1.5),
      full('r', -0.3, -0.27, 0.745, 1.03, 1.19), full('r', -0.3, -0.27, 0.725, 1.19, 1.35), full('r', -0.3, -0.27, 0.705, 1.35, 1.5),
      sym('r', -0.27, -0.12, 0.71, 0.745, 1.03, 1.19), sym('r', -0.27, -0.12, 0.69, 0.725, 1.19, 1.35), sym('r', -0.27, -0.12, 0.67, 0.705, 1.35, 1.5),
      full('r', -0.3, 0.66, 0.7, 1.5, 1.55), full('r', -0.26, 0.6, 0.62, 1.55, 1.57), sym('rk', -0.3, 0.66, 0.7, 0.712, 1.49, 1.53),
      sym('r', 0.78, 0.84, 0.705, 0.75, 1.03, 1.19), sym('r', 0.7, 0.76, 0.685, 0.73, 1.19, 1.35), sym('r', 0.62, 0.68, 0.665, 0.71, 1.35, 1.5),   // A-pillars
      sym('c', 0.5, 0.515, 0.735, 0.75, 1.03, 1.19), sym('c', 0.5, 0.515, 0.715, 0.73, 1.19, 1.35), sym('c', 0.5, 0.515, 0.695, 0.71, 1.35, 1.5),   // the vent window frames
      full('g', -0.306, -0.3, 0.52, 1.13, 1.42),
      // The chrome door mirrors on short stalks
      sym('c', 0.69, 0.71, 0.745, 0.8, 1.04, 1.09), sym('c', 0.66, 0.74, 0.8, 0.9, 1.06, 1.15),
      // The bed: the floor, the front wall, the sides round the rear arches (stepped at the corners) with their rail
      // tops, the tailgate over a lower panel, the rear wheel wells
      full('bf', -2.04, -0.42, 0.72, 0.66, 0.72), full('p', -0.42, -0.34, 0.72, 0.66, 1.0),
      sym('p', -0.9, -0.34, 0.72, 0.79, 0.46, 1.0), sym('p', -2.1, -1.64, 0.72, 0.79, 0.46, 1.0), sym('p', -1.64, -0.9, 0.72, 0.79, 0.72, 1.0),
      sym('p', -1.64, -1.56, 0.72, 0.79, 0.6, 0.72), sym('p', -0.98, -0.9, 0.72, 0.79, 0.6, 0.72),
      sym('p', -2.1, -0.34, 0.7, 0.79, 1.0, 1.015),
      full('k', -1.62, -0.92, 0.56, 0.3, 0.66),
      full('p', -2.1, -2.04, 0.72, 0.56, 1.0), full('p', -2.1, -2.04, 0.72, 0.44, 0.56), full('k', -2.104, -2.1, 0.71, 0.555, 0.561),
      full('c', -2.106, -2.1, 0.1, 0.9, 0.93),                                                                 // the tailgate latch handle
      sym('tr', -2.03, -1.95, 0.785, 0.792, 0.8, 0.84),                                                         // the rear side markers
      // The tail: the lamps low in the corners, the plate on the tailgate with its lamp, the thin chrome bumper, the
      // tailpipe out under the right corner
      sym('tl', -2.115, -2.1, 0.55, 0.77, 0.455, 0.55), full('w', -2.108, -2.1, 0.152, 0.58, 0.732), full('c', -2.112, -2.1, 0.05, 0.735, 0.75),
      full('c', -2.165, -2.1, 0.5, 0.36, 0.45), sym('c', -2.155, -2.09, 0.5, 0.78, 0.36, 0.45),
      [['c', -2.17, -1.88, 0.4, 0.46, 0.24, 0.3]],
      // Underneath: the frame rails, the spare under the bed, the rear axle and its differential
      sym('k', -2.02, 1.85, 0.36, 0.44, 0.31, 0.4), full('k', -1.97, -1.42, 0.28, 0.26, 0.4),
      full('k', -1.31, -1.23, 0.54, 0.27, 0.35), full('k', -1.36, -1.18, 0.14, 0.2, 0.42))},
    ix: {dash: '#2c2b29', trim: '#3a3733', hoodY: 0.62, wheel: 4, cluster: 'box', upright: true},
    // The smooth body: a slab-sided cab and bed on one loft (square nose and tail, a crisp shoulder), the flat hood a
    // step below the window line, an upright cab with the back window, an open bed; round arches over the wheels
    smooth: {
      W: 0.79, nose: [1.88, 1.975, 5], tail: [-2.04, -2.1, 8], arch: [0.37, 0.33], track: 0.645,
      zs: [[-2.1, 1.01], [-0.36, 1.01], [-0.32, 1.03], [0.88, 1.03], [0.93, 0.955], [1.9, 0.95], [1.975, 0.93]],
      zb: [[-2.1, 0.45], [-2.02, 0.44], [1.85, 0.44], [1.975, 0.5]],
      cr: [[0.95, 0], [1.1, 0.008], [1.85, 0.008], [1.975, 0]],
      rt: [[-2.1, 0.025], [-0.36, 0.025], [-0.3, 0.05], [0.9, 0.05], [1.0, 0.035], [1.975, 0.03]], rb: 0.04, bulge: 0.02,
      open: [{u: [-2.04, -0.42], floor: 0.72, wall: 0.07, mat: 'bed'}],
      gh: {zr: [[-0.3, 1.55], [-0.22, 1.57], [0.52, 1.57], [0.64, 1.53], [0.76, 1.3], [0.86, 1.06], [0.88, 1.035]],
        Wb: 0.75, Wt: 0.69, ws: [0.62, 0.6], side: [0.82, -0.14, 0, 1.06], pillars: [[0.5, 0.515, 'chrome']],
        back: {win: [1.13, 1.43], inset: 0.2}},
      decals: [
        ['nose', -0.47, 0.47, 0.6, 0.9, 'trim'], ['nose', -0.47, 0.47, 0.87, 0.9, 'chrome', {off: 0.004}], ['nose', -0.47, 0.47, 0.6, 0.625, 'chrome', {off: 0.004}],
        ['nose', -0.47, 0.47, 0.67, 0.68, 'chrome', {off: 0.004}], ['nose', -0.47, 0.47, 0.73, 0.74, 'chrome', {off: 0.004}], ['nose', -0.47, 0.47, 0.79, 0.8, 'chrome', {off: 0.004}],
        ['nose', 0.49, 0.75, 0.66, 0.9, 'chrome'], ['nose', 0.53, 0.71, 0.69, 0.87, 'lens', {lens: 1, off: 0.006}],   // bezels and headlamps
        ['nose', 0.56, 0.69, 0.575, 0.645, 'amber'],
        ['side', 1.84, 1.92, 0.8, 0.84, 'amber'], ['side', -2.03, -1.95, 0.8, 0.84, 'red'],                   // side markers
        ['side', 0.8, 0.806, 0.47, 1.02, 'seam'], ['side', -0.17, -0.164, 0.47, 1.02, 'seam'], ['side', -0.17, 0.8, 0.47, 0.476, 'seam'],
        ['side', -0.34, -0.31, 0.45, 1.02, 'seam'],                                                           // the gap between cab and bed
        ['side', -0.12, -0.03, 0.9, 0.925, 'chrome', {off: 0.004}],
        ['top', 0.92, 1.95, 0.762, 0.768, 'seam'], ['top', 0.84, 0.9, -0.74, 0.74, 'trim'],                   // hood shut lines, the cowl
        ['tail', 0.55, 0.77, 0.455, 0.55, 'red'], ['tail', 0.705, 0.712, 0.56, 1.0, 'seam']],
      parts: [
        ['round', 1.95, 2.05, -0.8, 0.8, 0.43, 0.55, 'chrome', {rr: 0.025}], ['box', 1.86, 1.96, -0.7, 0.7, 0.33, 0.43, 'under'],
        ['round', -2.165, -2.09, -0.78, 0.78, 0.36, 0.45, 'chrome', {rr: 0.02}],
        // On the flat face and tailgate, as thin plates (a decal there would stretch where the plan's blunt ends turn): the
        // badge bar, the plate and its lamp, the tailgate's latch handle and its shut line
        ['box', 1.972, 1.982, -0.1, 0.1, 0.905, 0.925, 'chrome'], ['box', -2.107, -2.097, -0.152, 0.152, 0.58, 0.732, 'plate'],
        ['box', -2.112, -2.097, -0.05, 0.05, 0.735, 0.75, 'chrome'], ['box', -2.106, -2.097, -0.1, 0.1, 0.9, 0.93, 'chrome'],
        ['box', -2.103, -2.097, -0.71, 0.71, 0.555, 0.561, 'seam'],
        ['round', 0.66, 0.74, 0.8, 0.9, 1.06, 1.15, 'chrome', {rr: 0.025}], ['box', 0.69, 0.71, 0.745, 0.8, 1.04, 1.09, 'chrome'],
        ['box', 0.855, 0.875, 0.08, 0.48, 1.035, 1.045, 'trim'],                                               // the wipers
        ['cyl', -2.17, -1.88, 0.4, 0.46, 0.24, 0.3, 'chrome', {axis: 'u', one: true}],                           // the tailpipe
        ['box', -2.02, 1.85, 0.36, 0.44, 0.31, 0.4, 'under'],                                                  // the frame rails
        ['cyl', -1.97, -1.42, -0.28, 0.28, 0.26, 0.4, 'tire', {axis: 'z'}],                                    // the spare under the bed
        ['box', -1.31, -1.23, -0.54, 0.54, 0.27, 0.35, 'under'], ['round', -1.36, -1.18, -0.14, 0.14, 0.2, 0.42, 'under', {rr: 0.05}]],
      wheel: {style: 'steel', hub: '#d6d4cc'}}
  },
  roster: {tier: 1, name: 'Toyota Hi-Lux', price: 3800, years: [1969, 1972]},
  family: 'Toyota Pickup', gen: 'N10 Hi-Lux (1969-72)',
  engine: ['Toyota 8R-C 1.9', 150], maker: 'toyota', engineCost: 800,
  swaps: ['hilux75', 'pickup', 'pickup4x4'],
  sound: ['pickup', {pk1: [100, 8], lope: 0.28, gain: 1.0}], esl: '22r',
  truck: true
});
// The cab's outline: the model's parts with one windshield pane in place of the stepped glass
CARS.hilux69.cab3d = {parts: CARS.hilux69.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.12, 0.84, -0.745, 0.745, 1.03, 1.5], ['g', -0.306, -0.3, -0.52, 0.52, 1.13, 1.42]])};
