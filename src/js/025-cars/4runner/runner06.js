// The 2005 Toyota 4Runner SR5 V8 4x4 (the fourth generation, N210, 2003-2009): a body-on-frame SUV on the Land Cruiser
// Prado's ladder chassis, with double wishbones in front, a four-link coil-sprung live axle behind and the 2UZ-FE 4.7
// V8, which got VVT-i for 2005: 270 hp at 5,400 rpm and 447 Nm at 3,400 rpm (rerated 260 hp under the new SAE rules
// for 2006). The V8 came only with the A750F five-speed automatic and full-time four-wheel drive (a Torsen center
// differential, about 40/60, lockable) through a 2.566 low range; 3.73 axles. The gears below are the FJ Cruiser's
// RA61F six-speed manual, which Bill can graft in. 4.80 m long, 1.875 wide over the flares, 1.74 high on its low roof
// rails, axles 2.79 m apart, 1.575 m track, 265/70R16 tires, about 2,040 kg. The 2003-2005 SR5's look: dark gray
// bumpers, flares and lower cladding, a gray slatted grille between big swept-back headlamps, a power-bulge hood, tall
// tail lamps in the rear corners and the 4Runner's roll-down rear window in the hatch.
defineCar('runner06', {
  car: {
    short: '4Runner V8', year: 2005, drive: 'awd', awdFront: 0.4, mass: 2040, r: 0.389, fd: 3.73, gears: [4.171, 2.19, 1.488, 1.193, 1.0, 0.799], gate: 'l6', lowRange: 2.566,
    hp: 270, hpRpm: 5400, peakTq: 447, tqPeak: 3400, idle: 650, redline: 5800, gaugeMax: 7000, wb: 2.79, front: 0.53, cyl: 8, inertia: 3.2,
    grip: [0.845, 0.845], eyeH: 1.45, eyeHor: 0.47, paint: '#3d5269', cgH: 0.8, dragMul: 1.32, lowFrac: 0.74, idleTq: 0.38, stallRpm: 2100,
    travel: [0.17, 0.22], offGrip: 0.7, offDrag: 0.9, cam: {kind: 'vvt', name: 'VVT-i'},
    engine: '2UZ-FE 4.7 V8 with VVT-i: 270 hp at 5,400 rpm, 447 Nm at 3,400 rpm', note: 'No clutch: R, N, D and it shifts itself. Full-time four-wheel drive; press {k:h} for low range, stopped in neutral. Bill can graft in an FJ Cruiser six-speed',
    blurb: 'A 2005 Toyota 4Runner SR5 V8: the smooth 4.7 V8 from the Land Cruiser, full-time four-wheel drive with a low range, a five-speed automatic, gray cladding and the rear window that rolls down into the hatch.',
    dims: {len: 4.8, wid: 1.875, hgt: 1.74},
    shape: {track: 0.7875, tw: 0.13, hub: '#b9bbb7', axles: [-1.395, 1.395], parts: parts(
      // The front bumper in dark gray: a middle, two corners and the sides wrapping back to the wheel openings, the lip
      // under it, the black intake and round fog lamps; the skid plate behind it
      full('k', 2.14, 2.295, 0.5, 0.43, 0.7), sym('k', 2.06, 2.27, 0.5, 0.885, 0.43, 0.7), sym('k', 1.86, 2.06, 0.78, 0.92, 0.45, 0.7),
      full('k', 2.1, 2.28, 0.8, 0.4, 0.43), full('i', 2.295, 2.3, 0.36, 0.47, 0.6), sym('hl', 2.27, 2.288, 0.58, 0.74, 0.47, 0.55),
      full('k', 1.7, 2.12, 0.5, 0.36, 0.42),
      // The face: the nose in paint, the gray grille with its three slats and a plain oval-ish badge, the big swept-back
      // headlamps with their amber turn signals, and amber side markers where they wrap round the fenders
      nose(1.98, 2.2, 0.905, 0.7, 0.99, 0.44),
      full('k', 2.2, 2.215, 0.42, 0.74, 0.98), full('c', 2.215, 2.22, 0.4, 0.9, 0.92), full('c', 2.215, 2.22, 0.4, 0.84, 0.86), full('c', 2.215, 2.22, 0.4, 0.78, 0.8),
      full('c', 2.215, 2.226, 0.07, 0.855, 0.925),
      sym('hl', 2.16, 2.215, 0.44, 0.84, 0.8, 0.98), sym('am', 2.215, 2.219, 0.7, 0.84, 0.8, 0.84), sym('am', 2.04, 2.16, 0.905, 0.91, 0.84, 0.9),
      // The fenders over the front wheels and the hood: stepping up to the cowl, with the raised power bulge down the middle
      full('p', 0.93, 1.98, 0.905, 0.87, 1.06), full('p', 1.86, 1.98, 0.905, 0.7, 0.87),
      full('p', 1.5, 2.12, 0.86, 1.06, 1.085), full('p', 0.78, 1.5, 0.86, 1.06, 1.115), full('p', 1.5, 2.06, 0.5, 1.085, 1.1),
      full('p', 0.74, 0.93, 0.905, 0.48, 1.115), full('k', 0.7, 0.8, 0.84, 1.115, 1.14),                    // behind the wheel, the cowl
      // The gray flares round the front wheel, open low enough to show the tire, and the black wheel well
      sym('k', 0.93, 1.86, 0.905, 0.9375, 0.84, 0.9), sym('k', 1.78, 1.86, 0.905, 0.9375, 0.52, 0.84), sym('k', 0.93, 1.01, 0.905, 0.9375, 0.52, 0.84),
      sym('k', 1.69, 1.86, 0.905, 0.9375, 0.74, 0.84), sym('k', 0.93, 1.1, 0.905, 0.9375, 0.74, 0.84),
      full('k', 0.95, 1.84, 0.64, 0.46, 0.86),
      // The four doors over gray rocker cladding, the black belt molding, door handles and the big black mirrors
      full('p', -0.93, 0.74, 0.905, 0.48, 1.16), sym('k', -0.93, 0.93, 0.905, 0.93, 0.46, 0.62),
      sym('ks', -2.3, 0.74, 0.905, 0.91, 1.152, 1.165),
      sym('ks', 0.22, 0.36, 0.905, 0.912, 1.04, 1.075), sym('ks', -0.66, -0.52, 0.905, 0.912, 1.04, 1.075),
      sym('k', 0.52, 0.7, 0.86, 1.03, 1.14, 1.3),
      // The rear quarters over the rear wheels with their flares and well, the fuel door on the left
      full('p', -1.86, -0.93, 0.905, 0.87, 1.16), full('p', -2.47, -1.86, 0.905, 0.5, 1.16),
      sym('k', -1.86, -0.93, 0.905, 0.9375, 0.84, 0.9), sym('k', -1.86, -1.78, 0.905, 0.9375, 0.52, 0.84), sym('k', -1.01, -0.93, 0.905, 0.9375, 0.52, 0.84),
      sym('k', -1.86, -1.69, 0.905, 0.9375, 0.74, 0.84), sym('k', -1.1, -0.93, 0.905, 0.9375, 0.74, 0.84),
      full('k', -1.84, -0.95, 0.64, 0.46, 0.86), sym('k', -2.38, -1.86, 0.905, 0.93, 0.5, 0.62),
      [['p', -1.7, -1.52, -0.911, -0.905, 0.96, 1.08]],
      // The tail: tall tail lamps in the corners, wrapping onto the sides, with clear reversing lenses; the hatch's
      // edges, the plate in its recess under a chrome garnish and badge, the gray bumper with its step pad and
      // reflectors, the hitch receiver and the tailpipe on the left
      sym('tl', -2.48, -2.46, 0.68, 0.905, 0.86, 1.3), sym('tl', -2.46, -2.3, 0.905, 0.912, 0.92, 1.28), sym('c', -2.483, -2.48, 0.72, 0.86, 1.0, 1.08),
      sym('k', -2.475, -2.47, 0.655, 0.675, 0.72, 1.16),
      full('k', -2.474, -2.47, 0.22, 0.84, 1.03), full('w', -2.478, -2.474, 0.16, 0.86, 1.01),
      full('c', -2.476, -2.47, 0.4, 1.05, 1.09), full('c', -2.48, -2.476, 0.06, 1.1, 1.14),
      full('k', -2.505, -2.4, 0.88, 0.45, 0.72), full('i', -2.5, -2.42, 0.6, 0.72, 0.726), sym('tr', -2.507, -2.505, 0.66, 0.84, 0.6, 0.64),
      full('k', -2.5, -2.38, 0.05, 0.38, 0.45), [['c', -2.5, -2.36, -0.66, -0.58, 0.38, 0.44]],
      // Underneath: the frame and floor, and the rear axle's differential hanging lowest
      full('k', -2.36, 1.7, 0.62, 0.34, 0.48), full('k', -1.48, -1.3, 0.14, 0.24, 0.4),
      // The greenhouse, narrowing as it rises: the windshield raked back in steps, the side glass, the roof, the hatch's
      // glass between broad body-color D-pillars; the quarter windows' lower edge kicks up toward the back
      full('g', -2.3, 0.72, 0.85, 1.16, 1.33), full('g', -2.3, 0.47, 0.82, 1.33, 1.5), full('g', -2.3, 0.22, 0.79, 1.5, 1.66),
      full('r', -2.44, 0.16, 0.78, 1.66, 1.7),
      full('g', -2.45, -2.3, 0.68, 1.18, 1.63), sym('r', -2.45, -2.3, 0.68, 0.86, 1.16, 1.66),
      sym('r', -2.3, -2.0, 0.84, 0.856, 1.16, 1.3), sym('r', -2.0, -1.7, 0.84, 0.856, 1.16, 1.22), sym('r', -2.3, -2.05, 0.785, 0.8, 1.5, 1.66),
      // The black B- and C-pillars, following the glass's steps
      sym('rk', -0.32, -0.24, 0.845, 0.856, 1.16, 1.33), sym('rk', -0.32, -0.24, 0.815, 0.826, 1.33, 1.5), sym('rk', -0.32, -0.24, 0.785, 0.796, 1.5, 1.66),
      sym('rk', -1.2, -1.1, 0.845, 0.856, 1.16, 1.33), sym('rk', -1.2, -1.1, 0.815, 0.826, 1.33, 1.5), sym('rk', -1.2, -1.1, 0.785, 0.796, 1.5, 1.66),
      // The roof rails with two crossbars, and the high brake lamp over the hatch glass
      sym('rk', -2.15, -0.05, 0.6, 0.66, 1.7, 1.74), full('rk', -0.92, -0.87, 0.6, 1.715, 1.735), full('rk', -1.92, -1.87, 0.6, 1.715, 1.735),
      full('tr', -2.452, -2.44, 0.12, 1.635, 1.655))},
    ix: {dash: '#2b2b2d', trim: '#4a4844', hoodY: 0.64, wheel: 4, cluster: 'pod', upright: true, long: true},
    // The realistic body: a tall slab-sided body on a lower band that stands out as the flares and cladding (the fender
    // step), lifted into an arch over each wheel; a crowned hood and a blunt nose; the greenhouse on it with a raked
    // windshield, a flat roof and an upright hatch, the side glass broken by black B- and C-pillars
    smooth: {
      W: 0.9375, nose: [1.98, 2.22, 4.5], tail: [-2.42, -2.47, 8], arch: [0.45, 0.4],
      wv: [[-2.47, 0.98], [-2.3, 1], [1.9, 1], [2.22, 0.96]],
      zs: [[-2.47, 1.12], [-2.44, 1.16], [0.72, 1.16], [0.8, 1.12], [1.5, 1.1], [2.0, 1.07], [2.12, 1.04], [2.2, 0.99], [2.22, 0.95]],
      cr: [[-2.47, 0], [0.8, 0], [1.0, 0.02], [2.0, 0.02], [2.22, 0]],
      zb: [[-2.47, 0.7], [-2.4, 0.52], [-2.2, 0.47], [1.9, 0.47], [2.05, 0.66], [2.22, 0.7]],
      rt: [[-2.47, 0.05], [0.7, 0.05], [0.9, 0.07], [2.22, 0.07]], rb: 0.05, bulge: 0.02,
      fender: {z: [[-2.47, 0.62], [-1.98, 0.62], [-1.86, 0.92], [-0.93, 0.92], [-0.85, 0.62], [0.85, 0.62], [0.93, 0.92], [1.86, 0.92], [1.97, 0.7], [2.22, 0.7]], in: 0.03},
      gh: {
        zr: [[-2.46, 1.64], [-2.4, 1.665], [-0.5, 1.675], [-0.05, 1.672], [0.1, 1.62], [0.3, 1.5], [0.5, 1.36], [0.66, 1.24], [0.78, 1.13]],
        Wb: [[-2.46, 0.83], [-2.3, 0.86], [0.6, 0.86], [0.78, 0.84]], Wt: [[-2.46, 0.74], [-2.3, 0.78], [0.0, 0.79], [0.3, 0.76], [0.78, 0.74]],
        ws: [0.02, -0.01], side: [0.7, -2.26, 0.1, 1.2], pillars: [[-0.32, -0.24, 'trim'], [-1.2, -1.1, 'trim']],
        back: {win: [1.22, 1.62], inset: 0.16}},
      decals: [
        ['nose', 0.44, 0.98, 0.8, 0.98, 'lens', {lens: 1}], ['nose', 0.7, 0.84, 0.8, 0.84, 'amber'],           // the swept-back headlamps
        ['nose', -0.42, 0.42, 0.74, 0.98, 'trim'], ['nose', -0.4, 0.4, 0.9, 0.92, 'chrome'], ['nose', -0.4, 0.4, 0.84, 0.86, 'chrome'],
        ['nose', -0.4, 0.4, 0.78, 0.8, 'chrome'],               // the slatted grille (its badge is a part: a decal across the center line stretches on a flat nose)
        ['side', 2.04, 2.16, 0.84, 0.9, 'amber'],                                                              // side markers
        ['side', -2.4, 2.0, 0.47, 0.62, 'trim'], ['side', 0.93, 1.86, 0.62, 0.92, 'trim'], ['side', -1.86, -0.93, 0.62, 0.92, 'trim'],   // the gray cladding and flares
        ['side', -2.3, -1.7, 1.16, 1.28, 'paint', {off: 0.02}],   // the quarter window's kick-up                                                               // the gray cladding
        ['side', 0.74, 0.75, 0.62, 1.15, 'seam'], ['side', -0.29, -0.28, 0.62, 1.15, 'seam'], ['side', -1.15, -1.14, 0.9, 1.15, 'seam'],   // door shut lines
        ['side', 0.22, 0.36, 1.04, 1.075, 'trim'], ['side', -0.66, -0.52, 1.04, 1.075, 'trim'],               // door handles
        ['side', -2.3, 0.74, 1.15, 1.165, 'trim'],                                                             // the belt molding
        ['side', -1.7, -1.52, 0.96, 1.08, 'seam', {s: -1}],                                                    // the fuel door, left
        ['tail', 0.68, 1.02, 0.86, 1.3, 'red'], ['tail', 0.72, 0.86, 1.0, 1.08, 'clear'],          // the tall corner tail lamps
        ['tail', -0.66, -0.655, 0.72, 1.16, 'seam'], ['tail', 0.655, 0.66, 0.72, 1.16, 'seam'],
        ['top', 1.5, 2.06, -0.5, 0.5, 'paint', {off: 0.012}], ['top', 0.7, 0.8, -0.84, 0.84, 'trim'],        // the power bulge, the cowl
        ['top', 2.06, 2.07, -0.86, 0.86, 'seam']],
      parts: [
        ['round', 2.06, 2.295, -0.885, 0.885, 0.43, 0.7, 'trim', {rr: 0.05}], ['box', 2.1, 2.28, -0.8, 0.8, 0.4, 0.43, 'trim'],   // the front bumper and lip
        ['round', 2.27, 2.29, 0.58, 0.74, 0.47, 0.55, 'lens', {rr: 0.02, face: 'lens'}],                     // fog lamps
        ['box', 2.29, 2.298, -0.36, 0.36, 0.46, 0.6, 'liner'],                                                // the intake
        ['box', 1.7, 2.12, -0.5, 0.5, 0.36, 0.42, 'under'],                                                    // skid plate
        ['round', -2.505, -2.36, -0.88, 0.88, 0.45, 0.72, 'trim', {rr: 0.04}], ['box', -2.5, -2.42, -0.6, 0.6, 0.72, 0.726, 'rubber'],   // rear bumper, step pad
        ['box', -2.5, -2.38, -0.05, 0.05, 0.38, 0.45, 'trim'], ['cyl', -2.5, -2.36, -0.66, -0.58, 0.38, 0.44, 'chrome', {one: 1}],   // hitch, tailpipe
        ['box', -2.36, 1.7, -0.62, 0.62, 0.34, 0.48, 'under'], ['box', -1.48, -1.3, -0.14, 0.14, 0.24, 0.4, 'under'],               // frame, rear differential
        ['round', 0.52, 0.7, 0.86, 1.03, 1.14, 1.3, 'trim', {rr: 0.03}],                                    // mirrors
        ['round', -2.15, -0.05, 0.6, 0.66, 1.66, 1.74, 'trim', {rr: 0.015}],                                  // roof rails and crossbars
        ['box', 2.219, 2.225, -0.07, 0.07, 0.855, 0.925, 'chrome'], ['box', -2.474, -2.466, -0.16, 0.16, 0.86, 1.01, 'plate'], ['box', -2.474, -2.466, -0.4, 0.4, 1.05, 1.09, 'chrome'],   // badge, plate and garnish (parts: a decal across the center line stretches)
        ['box', -0.92, -0.87, -0.6, 0.6, 1.715, 1.735, 'trim'], ['box', -1.92, -1.87, -0.6, 0.6, 1.715, 1.735, 'trim'],
        ['box', -2.452, -2.44, -0.12, 0.12, 1.635, 1.655, 'red']],                                            // high brake lamp
      wheel: {style: 'alloy', spokes: 6, hub: '#b9bbb7'}}
  },
  roster: {tier: 1, name: 'Toyota 4Runner SR5 V8 (4th generation)', price: 8500, years: [2003, 2009]},
  family: 'Toyota 4Runner', gen: '4th gen N210 (2003-09)',
  engine: ['Toyota 2UZ-FE 4.7 V8', 210], maker: 'toyota', engineCost: 3200,
  swaps: ['runner14', 'runner25', 'ls1'],
  sound: ['v8', {lope: 0.1, gain: 1.05, sub: 0.24}],
  starter: {hz: 64, chug: 12, depth: 0.24, whine: 2600, whineLv: 0.09, time: 0.6, flare: 1.6},
  autoBox: {gears: [3.52, 2.042, 1.4, 1.0, 0.716], rev: 3.224, name: 'five-speed automatic'},
  factoryBox: 'auto', safety: 'abs tcs', suv: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.runner06.cab3d = {parts: CARS.runner06.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.3, 0.72, -0.85, 0.85, 1.16, 1.66]])};
