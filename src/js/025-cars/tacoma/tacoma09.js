// The 2009 Toyota Tacoma TRD Off-Road Access Cab 4x4 (second generation, 2005-2015; the 2009-2011 face): the 1GR-FE
// 4.0 V6 (236 hp at 5,200 rpm, 361 Nm at 4,000), the RA61F six-speed manual (4.375, 2.509, 1.684, 1.274, 1.0, 0.793,
// reverse 4.322, up and to the left) and 3.73 axles; a part-time transfer case (2H, 4H, 4L, low range 2.566) on the
// special-ability key (CFG.partTime). The TRD Off-Road package: Bilstein shocks, a locking rear differential, A-TRAC
// and a front skid plate, BFGoodrich Rugged Trail 265/70R16s on dark six-spoke alloys. The Access Cab with its small
// rear-hinged doors and the 6.1-foot composite bed with deck rails. 5.29 m long, 1.90 wide over the flared fenders,
// 1.78 high, 3.25 m between the axles, 1.60 m track, about 1,880 kg. ABS and stability control as standard
defineCar('tacoma09', {
  car: {
    short: 'Tacoma TRD Off-Road', year: 2009, drive: 'rear', partTime: true, lowRange: 2.566, mass: 1880, r: 0.389, fd: 3.727,
    gears: [4.375, 2.509, 1.684, 1.274, 1.0, 0.793], rev: 4.322, gate: 'l6', tank: 80,
    hp: 236, hpRpm: 5200, peakTq: 361, tqPeak: 4000, idle: 650, redline: 6000, gaugeMax: 7000, wb: 3.246, front: 0.57, cyl: 6, inertia: 2.8, lowFrac: 0.74, idleTq: 0.35,
    grip: [0.84, 0.84], eyeH: 1.62, eyeHor: 0.47, paint: '#24489a', cgH: 0.82, dragMul: 1.45, offGrip: 0.77, offDrag: 0.75, travel: [0.21, 0.25],
    engine: '1GR-FE 4.0 V6: 236 hp at 5,200 rpm, 361 Nm at 4,000 rpm',
    note: 'Part-time four-wheel drive: press {k:h} for 2H, 4H and 4L. Six-speed manual, reverse up and to the left',
    blurb: 'A 2009 Toyota Tacoma TRD Off-Road Access Cab: the 4.0 V6, a six-speed manual, Bilsteins, a rear locker and all-terrain tires on a 4x4 with a real low range. Press {k:h} to lock in the front axle. Quick on the road for a truck, and it goes anywhere.',
    dims: {len: 5.286, wid: 1.895, hgt: 1.78},
    // The Realistic body: flat sides at 1.82 m with the squared fender flares bulging out to 1.90 over each axle (the
    // plan's width multiplier), a rounded truck nose and a square tail. The shoulder runs level from the tailgate along
    // the bed rails and the high belt (1.31), drops at the cowl and slopes down the tall hood. The open composite bed, the
    // arches cut high. The greenhouse: the steep windshield, a slightly crowned roof, the upright back with its window,
    // the door glass and the access door's small window behind the black B-pillar, its rear edge leaning forward.
    // The bumper is a body-color part with its black lip, fog lamps and intake; lamps, grille and seams are patches
    smooth: {W: 0.9475, nose: [2.16, 2.43, 5], tail: [-2.63, -2.71, 7], arch: [0.5, 0.42], bulge: 0.015, rb: 0.04,
      wv: [[-2.71, 0.966], [-2.22, 0.966], [-2.12, 1], [-1.13, 1], [-1.03, 0.966], [-0.75, 0.966], [-0.7, 0.96], [1.03, 0.96], [1.13, 1],
        [2.12, 1], [2.2, 0.95]],
      zs: [[-2.71, 1.31], [-0.7, 1.31], [0.98, 1.31], [1.06, 1.27], [1.75, 1.215], [2.3, 1.185], [2.43, 1.15]],
      cr: [[0.98, 0], [1.12, 0.02], [2.2, 0.02], [2.43, 0]],
      zb: [[-2.71, 0.58], [-0.74, 0.55], [1.0, 0.53], [2.2, 0.53], [2.43, 0.84]],
      rt: [[-2.71, 0.035], [-0.76, 0.035], [-0.7, 0.05], [1.0, 0.05], [1.1, 0.08], [2.43, 0.08]],
      open: [{u: [-2.63, -0.82], floor: 0.92, wall: 0.1, mat: 'bed'}],
      gh: {zr: [[-0.69, 1.745], [-0.6, 1.77], [-0.2, 1.78], [0.2, 1.772], [0.38, 1.74], [0.6, 1.6], [0.85, 1.43], [1.03, 1.305]],
        Wb: [[-0.69, 0.865], [0.6, 0.865], [1.03, 0.845]], Wt: [[-0.69, 0.79], [0.3, 0.8], [1.03, 0.81]],
        ws: [0.42, 0.38], side: [0.97, -0.56, 0.21, 1.31], pillars: [[-0.15, -0.1, 'trim'], [0.82, 0.97, 'trim']], back: {win: [1.39, 1.68], inset: 0.27}},
      decals: [
        ['nose', 0.45, 0.82, 0.97, 1.16, 'lens', {lens: 1}], ['nose', 0.82, 1.0, 0.99, 1.12, 'amber'], ['nose', 1.0, 1.2, 1.04, 1.16, 'clear'],   // headlamps sweeping back
        ['nose', -0.44, 0.44, 0.86, 1.14, 'trim'], ['nose', -0.46, 0.46, 1.1, 1.16, 'chrome', {off: 0.005}],                          // the grille, its top bar
        ['nose', -0.42, 0.42, 0.955, 0.995, 'chrome', {off: 0.005}], ['nose', -0.07, 0.07, 1.105, 1.155, 'chrome', {off: 0.008}],      // its bar across, the badge
        ['side', 0.95, 0.96, 0.6, 1.31, 'seam'], ['side', -0.13, -0.12, 0.6, 1.31, 'seam'], ['side', -0.63, -0.62, 0.6, 1.31, 'seam'],  // door and access door shut lines
        ['side', -0.05, 0.09, 1.16, 1.2, 'trim'], ['side', -0.76, -0.72, 0.6, 1.31, 'trim'],                                            // the door handle, the cab-to-bed gap
        ['side', -1.0, -0.86, 1.08, 1.2, 'seam', {s: -1}],                                                                              // the fuel door
        ['tail', 0.68, 0.98, 0.92, 1.28, 'red'], ['tail', 0.7, 0.92, 1.04, 1.12, 'clear', {off: 0.005}],                                // tail lamps, reversing band
        ['tail', -0.13, 0.13, 1.2, 1.26, 'trim'],                                                                                       // the tailgate handle
        ['top', 0.98, 1.06, -0.84, 0.84, 'trim'], ['top', 1.08, 2.38, 0.84, 0.847, 'seam'], ['top', 1.25, 2.2, 0.38, 0.386, 'seam'],     // the cowl, hood shut lines, its raised middle
        ['top', -2.6, -0.85, 0.84, 0.88, 'trim']],                                                                                      // the deck rails
      parts: [
        ['round', 2.14, 2.483, -0.9, 0.9, 0.52, 0.84, 'paint', {rr: 0.07}],                                                             // the bumper
        ['round', 2.3, 2.475, -0.78, 0.78, 0.4, 0.53, 'trim', {rr: 0.03}], ['box', 2.05, 2.33, -0.45, 0.45, 0.28, 0.315, 'under'],       // its black lip, the skid plate
        ['box', 2.47, 2.488, -0.36, 0.36, 0.56, 0.7, 'trim'], ['box', 2.462, 2.482, 0.52, 0.76, 0.55, 0.69, 'trim'],                     // the intake, the fog lamp pockets
        ['box', 2.476, 2.486, 0.58, 0.72, 0.58, 0.66, 'lens', {lens: 1}],                                                               // fog lamps
        ['round', 0.72, 0.86, 0.93, 1.13, 1.33, 1.52, 'trim', {rr: 0.03}], ['box', 0.8, 0.92, 0.85, 0.94, 1.31, 1.4, 'trim'],            // mirrors on their arms
        ['round', -2.803, -2.69, 0.22, 0.9, 0.52, 0.7, 'chrome', {rr: 0.02}], ['box', -2.76, -2.69, -0.22, 0.22, 0.52, 0.7, 'chrome'],   // the step bumper
        ['box', -2.803, -2.72, 0.26, 0.62, 0.7, 0.71, 'rubber'], ['box', -2.766, -2.76, -0.16, 0.16, 0.545, 0.675, 'plate'],
        ['box', -2.75, -2.69, -0.85, 0.85, 0.46, 0.52, 'trim'],                                                                         // the valance under it
        ['box', -2.725, -2.7, -0.78, 0.78, 1.285, 1.315, 'paint'],                                                                      // the tailgate's lip
        ['box', -0.705, -0.688, -0.14, 0.14, 1.7, 1.735, 'red'],                                                                        // the high stop lamp
        ['cyl', -2.62, -2.38, 0.66, 0.73, 0.4, 0.46, 'chrome', {axis: 'u', one: true}],                                                 // the tailpipe
        ['cyl', -2.62, -2.05, -0.38, 0.38, 0.44, 0.62, 'tire', {axis: 'z'}], ['box', -2.65, 2.2, 0.4, 0.5, 0.46, 0.58, 'under'],        // the spare, the frame
        ['cyl', -1.68, -1.56, -0.65, 0.65, 0.34, 0.44, 'under', {axis: 'v'}], ['round', -1.76, -1.49, -0.16, 0.16, 0.24, 0.5, 'under', {rr: 0.08}],
        ['round', 1.5, 1.74, -0.17, 0.17, 0.26, 0.46, 'under', {rr: 0.07}], ['cyl', 1.58, 1.66, -0.65, 0.65, 0.36, 0.42, 'under', {axis: 'v'}]],
      wheel: {style: 'alloy', spokes: 6, hub: '#55585b'}},
    // Its real size: 5.29 m long, 1.90 wide over the fender flares, 1.78 high, axles 3.25 m apart, front overhang 0.86,
    // rear 1.18, 1.60 m track; 265/70R16s (30.6 inches). u = 0 at mid-wheelbase: the bumper at +2.48 and -2.80
    shape: {track: 0.8, tw: 0.1325, hub: '#55585b', axles: [-1.623, 1.623], parts: parts(
      // The face: the TRD skid plate, the black lower lip and the body-color bumper wrapping round to the flares, its
      // black intake and the fog lamps in their black pockets; above it the tall nose with the grille (black mesh, a
      // chrome top bar with the badge and a bar across) between the big headlamps that sweep back into the fenders,
      // amber turn signals at their outer corners
      full('k', 2.05, 2.33, 0.45, 0.28, 0.315), full('k', 2.3, 2.475, 0.78, 0.4, 0.52),
      full('p', 2.3, 2.483, 0.45, 0.52, 0.84), sym('p', 2.12, 2.43, 0.45, 0.9, 0.52, 0.84), full('k', 2.483, 2.488, 0.36, 0.56, 0.7),
      sym('k', 2.43, 2.44, 0.52, 0.76, 0.55, 0.69),
      nose(2.15, 2.4, 0.88, 0.84, 1.18, 0.46),
      full('k', 2.4, 2.425, 0.44, 0.86, 1.14), full('c', 2.425, 2.44, 0.46, 1.1, 1.16), full('c', 2.425, 2.436, 0.42, 0.955, 0.995),
      full('c', 2.44, 2.45, 0.07, 1.105, 1.155),
      sym('hl', 2.38, 2.42, 0.46, 0.8, 0.97, 1.16), sym('am', 2.36, 2.4, 0.8, 0.875, 0.99, 1.12), sym('hlt', 2.18, 2.36, 0.875, 0.886, 1.04, 1.16),
      sym('hlt', 2.44, 2.452, 0.58, 0.72, 0.58, 0.66),   // the fog lamps (after the headlamps, which the night beams read first)
      // The high flat hood with its raised middle, the black cowl; the fenders over the front wheels, standing out in
      // the squared-off flares round the arches, the black wells behind the tires
      full('p', 1.75, 2.41, 0.85, 1.16, 1.21), full('p', 1.04, 1.75, 0.86, 1.21, 1.28), full('p', 1.25, 2.2, 0.38, 1.2, 1.3),
      full('k', 0.98, 1.06, 0.86, 1.28, 1.32),
      full('p', 1.12, 2.15, 0.91, 0.92, 1.21), sym('p', 1.1, 2.15, 0.91, 0.9475, 0.92, 1.02),
      sym('p', 2.05, 2.15, 0.91, 0.9475, 0.62, 0.92), sym('p', 1.1, 1.2, 0.91, 0.9475, 0.62, 0.92),
      sym('p', 1.98, 2.05, 0.91, 0.945, 0.8, 0.92), sym('p', 1.2, 1.27, 0.91, 0.945, 0.8, 0.92), full('k', 1.15, 2.1, 0.64, 0.5, 0.95),
      // The cab: the cowl corner behind the front wheel, the cab up to the high belt, the shut lines of the front door
      // and the small rear-hinged access door, the front door's handle, the big black mirrors on their arms and the black
      // patch at the front of the door glass
      full('p', 0.98, 1.12, 0.91, 0.53, 1.28), full('p', -0.69, 0.98, 0.91, 0.53, 1.31),
      sym('k', 0.95, 0.96, 0.91, 0.914, 0.6, 1.31), sym('k', -0.13, -0.12, 0.91, 0.914, 0.6, 1.31), sym('k', -0.63, -0.62, 0.91, 0.914, 0.6, 1.31),
      sym('ks', -0.05, 0.09, 0.91, 0.918, 1.16, 1.2),
      sym('k', 0.72, 0.86, 0.93, 1.13, 1.33, 1.52), sym('k', 0.8, 0.92, 0.87, 0.93, 1.31, 1.4), sym('k', 0.82, 1.0, 0.86, 0.868, 1.31, 1.42),
      // The greenhouse: the steeply raked windshield in three steps, the door glass and the access door's small window
      // behind the black B-pillar, the painted rear corner of the cab leaning forward, the roof, the upright back with
      // the rear window and the high stop lamp
      full('g', -0.62, 1.02, 0.86, 1.3, 1.45), full('g', -0.62, 0.78, 0.84, 1.45, 1.6), full('g', -0.62, 0.52, 0.82, 1.6, 1.74),
      sym('rk', -0.15, -0.1, 0.855, 0.865, 1.31, 1.45), sym('rk', -0.15, -0.1, 0.835, 0.845, 1.45, 1.6), sym('rk', -0.15, -0.1, 0.815, 0.825, 1.6, 1.74),
      full('p', -0.69, -0.55, 0.865, 1.31, 1.45), full('p', -0.69, -0.5, 0.845, 1.45, 1.6), full('p', -0.69, -0.46, 0.825, 1.6, 1.74),
      full('r', -0.69, 0.54, 0.8, 1.74, 1.78),
      full('g', -0.698, -0.688, 0.56, 1.38, 1.68), full('tr', -0.702, -0.69, 0.14, 1.7, 1.735),
      // The composite bed: its lower sides with the floor (bf: painted sides, a dark top), the floor between the wheel
      // tubs, the sides and their flares round the rear arch, the front wall and the tailgate with its lip and handle,
      // the black wells and tubs, the deck rails along the rails
      full('bf', -2.71, -2.13, 0.915, 0.58, 0.92), full('bf', -1.12, -0.74, 0.915, 0.58, 0.92), full('bf', -2.13, -1.12, 0.62, 0.62, 0.92),
      sym('p', -2.71, -0.74, 0.8, 0.915, 0.95, 1.31), sym('p', -2.71, -2.13, 0.8, 0.915, 0.92, 0.95), sym('p', -1.12, -0.74, 0.8, 0.915, 0.92, 0.95),
      sym('p', -2.15, -1.1, 0.915, 0.9475, 0.92, 1.02), sym('p', -2.15, -2.05, 0.915, 0.9475, 0.62, 0.92), sym('p', -1.2, -1.1, 0.915, 0.9475, 0.62, 0.92),
      sym('p', -2.05, -1.98, 0.915, 0.945, 0.8, 0.92), sym('p', -1.27, -1.2, 0.915, 0.945, 0.8, 0.92),
      full('k', -2.1, -1.15, 0.64, 0.5, 0.95), sym('k', -2.05, -1.2, 0.64, 0.8, 0.95, 1.05),
      full('p', -0.82, -0.74, 0.8, 0.92, 1.31), full('p', -2.71, -2.63, 0.8, 0.92, 1.31), full('p', -2.725, -2.7, 0.78, 1.285, 1.315),
      full('k', -2.716, -2.71, 0.13, 1.2, 1.26),
      sym('k', -2.6, -0.85, 0.83, 0.88, 1.31, 1.322),
      // Tall tail lamps wrapping onto the bed's sides, a clear band across each for the reversing lamp
      sym('tl', -2.72, -2.71, 0.72, 0.915, 0.92, 1.28), sym('tl', -2.71, -2.62, 0.915, 0.921, 0.98, 1.26), sym('w', -2.722, -2.712, 0.74, 0.9, 1.04, 1.12),
      // The chrome step bumper, the plate in its middle, black step pads, the black valance under it; the tailpipe out
      // behind the right rear wheel
      sym('c', -2.803, -2.69, 0.22, 0.9, 0.52, 0.7), full('c', -2.76, -2.69, 0.22, 0.52, 0.7), sym('k', -2.803, -2.72, 0.26, 0.62, 0.7, 0.71),
      full('w', -2.765, -2.76, 0.16, 0.545, 0.675), full('k', -2.75, -2.69, 0.85, 0.46, 0.52), [['c', -2.62, -2.38, 0.66, 0.73, 0.4, 0.46]],
      // Underneath: the frame rails, the spare under the bed, the rear axle and differential, the front differential and
      // its half shafts
      sym('k', -2.65, 2.2, 0.4, 0.5, 0.46, 0.58), full('k', -2.62, -2.05, 0.38, 0.44, 0.62),
      full('k', -1.68, -1.56, 0.65, 0.34, 0.44), full('k', -1.76, -1.49, 0.16, 0.24, 0.5), full('k', 1.5, 1.74, 0.17, 0.26, 0.46), full('k', 1.58, 1.66, 0.65, 0.36, 0.42),
      // The fuel door on the left side of the bed, ahead of the rear wheel
      [['ks', -1.0, -0.86, -0.921, -0.915, 1.08, 1.2]])},
    ix: {dash: '#232426', trim: '#3a3b3e', hoodY: 0.63, wheel: 3, cluster: 'pod', upright: true}
  },
  roster: {tier: 2, name: 'Toyota Tacoma TRD Off-Road Access Cab', price: 11500, years: [2009, 2011], drive: 'AWD'},
  family: 'Toyota Tacoma', gen: '2nd gen TRD Off-Road (2005-15)',
  engine: ['Toyota 1GR-FE 4.0 V6', 166], maker: 'toyota', engineCost: 3200,
  swaps: ['tacoma98', 'ls1'],
  sound: ['v6', {gain: 1.05, rasp: 0.55}], esl: 'v6',
  autoBox: {gears: [3.52, 2.042, 1.4, 1.0, 0.716], fd: 3.909, rev: 3.224, name: 'Five-speed automatic (A750F)'},
  safety: 'abs tcs',
  truck: true, traffic: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
CARS.tacoma09.cab3d = {parts: CARS.tacoma09.shape.parts.filter(p => p[0] !== 'g' || p[2] < 0).concat([['g', -0.62, 1.02, -0.86, 0.86, 1.3, 1.74]])};
