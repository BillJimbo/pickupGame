// The Toyota Land Cruiser 300 series (FJA300, from 2021), here a 2022 ZX: the V35A-FTS twin-turbo V6 (3,444 cc, sold
// as a 3.5; 409 hp at 5,200 rpm, 650 Nm from 2,000 to 3,600), the Direct Shift ten-speed automatic (4.923 down to
// 0.598, reverse 4.093; played as eight of its ratios), a 3.31 axle, full-time four-wheel drive through a Torsen center differential (40/60) with a
// two-speed transfer case (low range 2.618), on the new TNGA-F frame some 200 kg lighter than the 200 series: 2,560 kg
// on 265/55R20s. Its real size: 4.985 m long, 1.98 wide, 1.925 high on its roof rails, the axles 2.85 m apart, a 1.665 m
// track, 0.95 m of overhang in front and 1.185 behind. The look: a towering grille of horizontal bars between slim
// headlamps with an LED strip along their tops, the turn signals and fog lamps standing upright in the bumper's corners,
// a tall hood with a raised middle, squared-off arches with flares, a character line from the lamps to the tail, the
// belt kicking up under the last side window, a single liftgate between wide tail lamps joined by a chrome bar. Never
// sold in America (the Lexus LX 600 was its American cousin); it was never offered with a manual, so the gears below
// are the H151F five-speed from the older Land Cruisers, which Bill can graft in
defineCar('lc300', {
  car: {
    short: 'Land Cruiser ZX', year: 2022, drive: 'awd', awdFront: 0.4, mass: 2560, r: 0.4, fd: 3.31, gears: [4.081, 2.294, 1.49, 1.0, 0.881], rev: 4.313,
    lowRange: 2.618, tank: 80, wade: 0.7,
    hp: 409, hpRpm: 5200, peakTq: 650, tqPeak: 2000, idle: 600, redline: 6000, gaugeMax: 8000, wb: 2.85, front: 0.53, cyl: 6, inertia: 3.0,
    grip: [0.9, 0.9], eyeH: 1.62, eyeHor: 0.47, paint: '#3d4044', cgH: 0.78, dragMul: 1.45, lowFrac: 0.62, idleTq: 0.36, stallRpm: 2200,
    offGrip: 0.7, offDrag: 0.8, travel: [0.22, 0.26], cam: {kind: 'vvt', name: 'Dual VVT-i'},
    stockTurbo: true, twinTurbo: true, boostPsi: 14, spoolLo: 1500, spoolHi: 2100,
    engine: 'V35A-FTS 3.4 twin-turbo V6: 409 hp at 5,200 rpm, 650 Nm from 2,000 to 3,600 rpm',
    note: 'No clutch: R, N, D and a ten-speed that shifts itself. Twin turbos, full-time four-wheel drive; press {k:h} for low range, stopped. Bill can graft in an H151F five-speed',
    blurb: 'A 2022 Toyota Land Cruiser ZX: the 300 series, a twin-turbo V6 in place of the V8, a ten-speed automatic, full-time four-wheel drive with low range, 200 kg lighter than the old one and quicker everywhere.',
    dims: {len: 4.985, wid: 1.98, hgt: 1.925},
    // u = 0 at mid-wheelbase: the bumper at +2.375 and -2.61. 265/55R20s, 80 cm tall
    shape: {track: 0.8325, tw: 0.1325, hub: '#3b3d40', axles: [-1.425, 1.425], parts: parts(
      // The bumper: a middle and two rounded corners wrapping back to the arches, the black lower intake, the silver skid
      // plate, and in each corner a tall black pocket with the fog lamp low and the amber turn signal standing up beside it
      full('p', 2.25, 2.375, 0.8, 0.45, 0.8), sym('p', 2.25, 2.35, 0.8, 0.95, 0.46, 0.8), full('p', 1.895, 2.25, 0.965, 0.47, 0.9),
      full('k', 2.375, 2.383, 0.56, 0.48, 0.64), full('c', 2.2, 2.37, 0.5, 0.4, 0.47),
      sym('k', 2.345, 2.356, 0.66, 0.9, 0.5, 0.8), sym('hlt', 2.356, 2.364, 0.7, 0.8, 0.52, 0.6), sym('am', 2.356, 2.362, 0.82, 0.88, 0.56, 0.78),
      // The upright nose and its towering grille: a chrome frame, the black mesh behind horizontal bars, a plain badge;
      // the slim headlamps either side running back round the corners, the LED strip along their tops
      nose(2.1, 2.31, 0.965, 0.8, 1.18, 0.56),
      full('k', 2.31, 2.322, 0.56, 0.78, 1.14), full('c', 2.31, 2.335, 0.58, 1.14, 1.18), sym('c', 2.31, 2.335, 0.56, 0.59, 0.78, 1.14),
      full('c', 2.322, 2.332, 0.56, 0.84, 0.86), full('c', 2.322, 2.332, 0.56, 0.92, 0.94), full('c', 2.322, 2.332, 0.56, 1.0, 1.02), full('c', 2.322, 2.332, 0.56, 1.08, 1.1),
      full('c', 2.332, 2.342, 0.08, 1.04, 1.1),
      sym('hl', 2.28, 2.318, 0.59, 0.94, 1.02, 1.12), sym('hl', 2.12, 2.28, 0.965, 0.972, 1.03, 1.11), sym('w', 2.3, 2.322, 0.6, 0.93, 1.11, 1.125),
      // The tall hood with its raised middle, stepping up to the black cowl
      full('p', 1.95, 2.31, 0.94, 1.14, 1.19), full('p', 1.22, 1.95, 0.955, 1.16, 1.24), full('p', 1.3, 2.25, 0.5, 1.2, 1.275),
      full('k', 1.12, 1.22, 0.9, 1.24, 1.3),
      // The front fenders and the squared-off arch: the flare's lip standing out to 1.98 m and its corners, the black well
      full('p', 0.955, 2.1, 0.965, 0.9, 1.18), full('p', 0.955, 1.22, 0.965, 1.18, 1.3),
      sym('p', 0.99, 1.86, 0.965, 0.99, 0.88, 0.95), sym('p', 1.78, 1.93, 0.9, 0.99, 0.68, 0.92), sym('p', 0.92, 1.07, 0.9, 0.99, 0.68, 0.92),
      full('k', 0.97, 1.88, 0.66, 0.42, 0.9),
      // The doors up to the belt, their shut lines, chrome handles and the chrome strip low on the doors, the side steps
      full('p', -0.955, 0.955, 0.965, 0.47, 1.3),
      sym('k', 0.94, 0.95, 0.965, 0.969, 0.52, 1.29), sym('k', -0.03, -0.02, 0.965, 0.969, 0.52, 1.29), sym('k', -0.96, -0.95, 0.965, 0.969, 0.92, 1.29),
      sym('c', 0.28, 0.43, 0.965, 0.975, 1.12, 1.16), sym('c', -0.68, -0.53, 0.965, 0.975, 1.12, 1.16),
      sym('c', -0.955, 0.955, 0.965, 0.972, 0.55, 0.575), sym('k', -0.93, 0.93, 0.84, 0.99, 0.42, 0.46),
      // The rear arch the same way, the quarter panels, the belt kicking up under the last side window
      full('p', -1.895, -0.955, 0.965, 0.9, 1.3), full('p', -2.535, -1.895, 0.965, 0.78, 1.3), full('p', -2.48, -1.895, 0.965, 0.47, 0.78),
      sym('p', -1.86, -0.99, 0.965, 0.99, 0.88, 0.95), sym('p', -1.93, -1.78, 0.9, 0.99, 0.68, 0.92), sym('p', -1.07, -0.92, 0.9, 0.99, 0.68, 0.92),
      full('k', -1.88, -0.97, 0.66, 0.42, 0.9),
      full('p', -2.535, -1.95, 0.9, 1.3, 1.38),
      // The single liftgate: wide tail lamps on the corners wrapping onto the quarters, their thin inner parts on the gate
      // joined by a chrome bar, the plate in its recess under it
      full('p', -2.545, -2.535, 0.86, 0.78, 1.3),
      sym('tl', -2.55, -2.535, 0.56, 0.965, 1.08, 1.25), sym('tl', -2.535, -2.36, 0.965, 0.972, 1.1, 1.24), sym('tl', -2.552, -2.545, 0.36, 0.56, 1.15, 1.21),
      full('c', -2.555, -2.545, 0.36, 1.16, 1.2), full('k', -2.55, -2.545, 0.2, 0.93, 1.12), full('w', -2.554, -2.55, 0.165, 0.95, 1.08),
      // The rear bumper with its step pad, upright reflectors in the corners, the black valance and the tailpipe
      full('p', -2.61, -2.48, 0.85, 0.47, 0.78), sym('p', -2.585, -2.48, 0.85, 0.95, 0.47, 0.78), full('k', -2.61, -2.5, 0.62, 0.78, 0.792),
      sym('tr', -2.592, -2.585, 0.86, 0.93, 0.52, 0.7), full('k', -2.59, -2.3, 0.8, 0.42, 0.47), [['c', -2.62, -2.4, 0.5, 0.58, 0.41, 0.47]],
      // Body-colored mirrors on black bases
      sym('p', 0.86, 1.04, 0.95, 1.13, 1.34, 1.49), sym('k', 0.94, 1.08, 0.88, 0.97, 1.3, 1.38),
      // The greenhouse: the windshield raked in steps, the side glass behind black B- and C-pillars (the last window
      // starting higher, over the kick), the body-colored D-pillars, the roof with its rails, the liftgate glass under a
      // spoiler with the high stop lamp
      full('g', -1.95, 1.22, 0.885, 1.3, 1.38), full('g', -2.3, 1.12, 0.865, 1.38, 1.52), full('g', -2.33, 0.94, 0.835, 1.52, 1.68), full('g', -2.36, 0.76, 0.8, 1.68, 1.82),
      full('r', -2.5, 0.84, 0.78, 1.82, 1.86),
      sym('rk', -0.07, 0.04, 0.875, 0.89, 1.3, 1.52), sym('rk', -0.07, 0.04, 0.83, 0.845, 1.52, 1.82),
      sym('rk', -1.03, -0.94, 0.875, 0.89, 1.3, 1.52), sym('rk', -1.03, -0.94, 0.83, 0.845, 1.52, 1.82),
      sym('r', -2.535, -2.24, 0.7, 0.88, 1.38, 1.52), sym('r', -2.52, -2.27, 0.7, 0.85, 1.52, 1.68), sym('r', -2.5, -2.3, 0.7, 0.81, 1.68, 1.82),
      full('g', -2.55, -2.52, 0.7, 1.36, 1.78),
      sym('k', -2.2, 0.4, 0.6, 0.65, 1.86, 1.925),
      full('s', -2.57, -2.4, 0.74, 1.8, 1.845), full('tr', -2.574, -2.57, 0.16, 1.805, 1.825),
      // Underneath: the spare hung under the back, the rear axle and its differential
      full('k', -2.45, -2.0, 0.38, 0.32, 0.46), full('k', -1.48, -1.37, 0.66, 0.34, 0.44), full('k', -1.56, -1.3, 0.16, 0.23, 0.5),
      // The fuel door on the left rear quarter
      [['ks', -1.62, -1.46, -0.971, -0.965, 1.08, 1.2]])},
    ix: {dash: '#1b1b1c', trim: '#4a3a2e', hoodY: 0.61, wheel: 4, cluster: 'box', upright: true, screen: true},
    // The Realistic body: the same tall box as the 200 but squarer: slab sides at 1.93 m with squared flares out to 1.98
    // round the arches up to the flare line, a blunt nose and a square tail, the shoulder level along the belt and
    // kicking up behind the last door, the tall hood falling only a little to the grille. The greenhouse: the raked
    // windshield, a flat roof, the side glass behind black B- and C-pillars, the body-colored D-pillar and the upright
    // back with the liftgate glass. Grille, lamps, seams and chrome strips are patches; bumpers, the corner lamp pockets,
    // mirrors, steps, rails and the spoiler are parts; the ZX's dark twenty-inch alloys
    smooth: {
      W: 0.99, nose: [2.06, 2.33, 4.5], tail: [-2.43, -2.545, 6], arch: [0.47, 0.42], bulge: 0.01, rb: 0.04,
      wv: [[-2.545, 0.975], [-1.97, 0.975], [-1.92, 1], [-0.93, 1], [-0.88, 0.975], [0.88, 0.975], [0.93, 1], [1.92, 1], [1.97, 0.975], [2.33, 0.975]],
      fender: {z: 0.95, in: [[-1.97, 0], [-1.92, 0.025], [-0.93, 0.025], [-0.88, 0], [0.88, 0], [0.93, 0.025], [1.92, 0.025], [1.97, 0]]},
      zs: [[-2.545, 1.36], [-2.5, 1.38], [-2.0, 1.38], [-1.9, 1.31], [-1.7, 1.3], [0.95, 1.3], [1.1, 1.275], [1.22, 1.24], [1.6, 1.225], [2.0, 1.205], [2.25, 1.19], [2.33, 1.15]],
      cr: [[1.15, 0], [1.3, 0.03], [2.2, 0.03], [2.33, 0]],
      zb: [[-2.545, 0.5], [-2.4, 0.47], [2.2, 0.47], [2.33, 0.5]],
      rt: [[-2.545, 0.045], [1.0, 0.045], [1.2, 0.06], [2.33, 0.06]],
      gh: {
        zr: [[-2.5, 1.79], [-2.45, 1.83], [-2.3, 1.85], [0.4, 1.86], [0.62, 1.84], [0.8, 1.76], [1.0, 1.56], [1.22, 1.31]],
        Wb: [[-2.5, 0.86], [-1.95, 0.885], [1.0, 0.89], [1.22, 0.88]], Wt: [[-2.5, 0.77], [-2.3, 0.79], [0.6, 0.8], [1.22, 0.8]],
        ws: [0.7, 0.66], side: [1.15, -2.26, 0.15, 1.38], pillars: [[-0.07, 0.04, 'trim'], [-1.03, -0.94, 'trim']],
        back: {win: [1.42, 1.76], inset: 0.12}},
      decals: [
        ['nose', -0.58, 0.58, 0.78, 1.18, 'chrome'], ['nose', -0.55, 0.55, 0.8, 1.14, 'trim', {off: 0.004}],                    // the grille in its frame
        ['nose', -0.55, 0.55, 0.84, 0.86, 'chrome', {off: 0.006}], ['nose', -0.55, 0.55, 0.92, 0.94, 'chrome', {off: 0.006}],    // its bars
        ['nose', -0.55, 0.55, 1.0, 1.02, 'chrome', {off: 0.006}], ['nose', -0.55, 0.55, 1.08, 1.1, 'chrome', {off: 0.006}],
        ['nose', 0.59, 1.06, 1.02, 1.11, 'lens', {lens: 1}], ['nose', 0.6, 1.06, 1.11, 1.125, 'white', {off: 0.004}],            // slim headlamps, LED strips
        ['side', 0.94, 0.95, 0.52, 1.29, 'seam'], ['side', -0.03, -0.02, 0.52, 1.29, 'seam'], ['side', -0.96, -0.95, 0.92, 1.29, 'seam'],   // door shut lines
        ['side', 0.28, 0.43, 1.12, 1.16, 'chrome', {off: 0.004}], ['side', -0.68, -0.53, 1.12, 1.16, 'chrome', {off: 0.004}],   // door handles
        ['side', -0.955, 0.955, 0.55, 0.575, 'chrome', {off: 0.004}], ['side', -2.45, 2.05, 1.07, 1.078, 'seam'],               // the lower strip, the character line
        ['side', -1.62, -1.46, 1.08, 1.2, 'seam', {s: -1}],                                                                      // the fuel door
        ['tail', 0.56, 1.1, 1.08, 1.25, 'red'], ['tail', 0.6, 0.8, 1.1, 1.14, 'clear', {off: 0.004}],                            // the wide tail lamps
        ['tail', -0.86, 0.86, 1.3, 1.307, 'seam'], ['tail', -0.86, 0.86, 0.8, 0.807, 'seam'],                                    // the liftgate's edges
        ['top', 1.22, 2.28, 0.93, 0.937, 'seam'], ['top', 1.3, 2.25, 0.5, 0.506, 'seam'], ['top', 1.12, 1.22, -0.9, 0.9, 'trim']],   // hood, its raised middle, cowl
      // (The badge, the plate, the chrome bar and the lamps' inner parts on the liftgate are flat boxes: a patch near the
      // middle of so square a nose or tail would be stretched across it)
      parts: [
        ['box', 2.33, 2.344, -0.08, 0.08, 1.04, 1.1, 'chrome'],                                                                   // the badge
        ['box', -2.552, -2.54, 0.36, 0.56, 1.15, 1.21, 'red'], ['box', -2.556, -2.54, -0.36, 0.36, 1.16, 1.2, 'chrome'],          // the gate's lamps, chrome bar
        ['box', -2.55, -2.54, -0.2, 0.2, 0.93, 1.12, 'trim'], ['box', -2.554, -2.546, -0.165, 0.165, 0.95, 1.08, 'plate'],         // the plate in its recess
        ['round', 2.22, 2.375, -0.95, 0.95, 0.45, 0.8, 'paint', {rr: 0.06}],                                                      // the front bumper
        ['box', 2.368, 2.382, -0.56, 0.56, 0.48, 0.64, 'trim'], ['box', 2.2, 2.37, -0.5, 0.5, 0.4, 0.47, 'chrome'],               // its intake, the skid plate
        ['box', 2.36, 2.374, 0.66, 0.9, 0.5, 0.8, 'trim'], ['box', 2.37, 2.378, 0.7, 0.8, 0.52, 0.6, 'lens', {lens: 1}],          // the corner pockets: fog lamps
        ['box', 2.37, 2.377, 0.82, 0.88, 0.56, 0.78, 'amber'],                                                                    // and upright turn signals
        ['round', 0.86, 1.04, 0.95, 1.13, 1.34, 1.49, 'paint', {rr: 0.035}], ['box', 0.94, 1.08, 0.88, 0.97, 1.3, 1.38, 'trim'],   // mirrors on black bases
        ['box', -0.93, 0.93, 0.84, 0.99, 0.42, 0.46, 'trim'],                                                                     // the side steps
        ['round', -2.2, 0.4, 0.6, 0.65, 1.845, 1.925, 'trim', {rr: 0.02}],                                                        // the roof rails
        ['round', -2.57, -2.4, -0.74, 0.74, 1.8, 1.845, 'paint', {rr: 0.015}], ['box', -2.574, -2.568, -0.16, 0.16, 1.805, 1.825, 'red'],   // spoiler, stop lamp
        ['round', -2.61, -2.46, -0.95, 0.95, 0.47, 0.78, 'paint', {rr: 0.05}], ['box', -2.613, -2.5, -0.62, 0.62, 0.78, 0.792, 'rubber'],   // rear bumper, step pad
        ['box', -2.598, -2.588, 0.86, 0.93, 0.52, 0.7, 'dred'],                                                                   // its reflectors
        ['box', -2.59, -2.3, -0.8, 0.8, 0.42, 0.47, 'trim'], ['cyl', -2.62, -2.4, 0.5, 0.58, 0.41, 0.47, 'chrome', {axis: 'u', one: true}],   // valance, tailpipe
        ['cyl', -2.45, -2.0, -0.38, 0.38, 0.32, 0.46, 'tire', {axis: 'z'}],                                                       // the spare underneath
        ['cyl', -1.48, -1.37, -0.66, 0.66, 0.34, 0.44, 'under', {axis: 'v'}], ['round', -1.56, -1.3, -0.16, 0.16, 0.23, 0.5, 'under', {rr: 0.08}]],   // rear axle
      wheel: {style: 'alloy', spokes: 6, hub: '#3b3d40'}
    }
  },
  roster: {tier: 3, name: 'Toyota Land Cruiser ZX (300 series)', price: 85000, years: [2021, 2025], drive: 'AWD'},
  family: 'Toyota Land Cruiser', gen: '300 series (2021-)',
  engine: ['Toyota V35A-FTS 3.4 twin-turbo V6', 200], maker: 'toyota', engineCost: 9000,
  swaps: ['lc200', 'lc250', 'ls1'],
  sound: ['v6', {tw: [1500, 3600], whistle: 1.1, gain: 1.02, rasp: 0.45}],
  // The game's gear keys and gates stop at eight, so the ten-speed is played as eight of its real ratios (its 6th and
  // 9th left out): first, the 1.0 and the 0.598 top are the real ones
  autoBox: {gears: [4.923, 3.153, 2.349, 1.879, 1.462, 1.0, 0.792, 0.598], rev: 4.093, name: 'Ten-speed automatic (Direct Shift-10AT)'},
  factoryBox: 'auto',
  safety: 'abs tcs',
  suv: true, traffic: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the liftgate glass kept)
CARS.lc300.cab3d = {parts: CARS.lc300.shape.parts.filter(p => p[0] !== 'g' || p[2] < -2.4).concat([['g', -2.3, 1.22, -0.885, 0.885, 1.3, 1.82]])};
