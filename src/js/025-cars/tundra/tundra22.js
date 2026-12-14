// The 2022-on Toyota Tundra CrewMax 4x4 (the third generation, here an SR5 TRD Off-Road with the 5.5-foot bed): the
// V35A-FTS 3.5 twin-turbo V6 that replaced the V8 (389 hp at 5,200 rpm, 649 Nm / 479 lb-ft at 2,400), the Aisin
// ten-speed automatic (no manual) and a 3.31 axle, part-time four-wheel drive with a 2.643 low range on the
// special-ability key (2H, 4H, 4L), coil springs at the back at last, ABS, stability and traction control as standard.
// 5.93 m long, 2.04 wide, 1.98 high, axles 3.70 m apart, 1.735 m track, 265/70R18 all-terrain tires, 2,560 kg. The
// gears below are the Ram's G56 six-speed, which Bill can graft in
{
  const P = parts(
    // The face: the bumper (a middle and corners wrapping back to the arches) with the tall black slots and small fog
    // lamps in its corners, the black air dam under it; the huge grille, a chrome frame round a
    // black mesh, its lower corners cut off, and a plain badge; the slim headlamps up in the corners with the light
    // bar running down their inner edge, amber markers round the side, and the clip round them
    full('p', 2.6, 2.88, 0.6, 0.4, 0.7), sym('p', 2.45, 2.86, 0.6, 0.99, 0.4, 0.7),
    full('k', 2.55, 2.86, 0.94, 0.34, 0.42),
    sym('k', 2.86, 2.868, 0.7, 0.88, 0.44, 0.68), sym('hlt', 2.868, 2.874, 0.73, 0.85, 0.47, 0.52), sym('am', 2.5, 2.66, 0.99, 0.996, 0.48, 0.56),
    full('p', 2.5, 2.78, 0.66, 0.66, 1.38), sym('p', 2.45, 2.76, 0.66, 0.99, 0.7, 1.16), sym('p', 2.4, 2.62, 0.66, 0.99, 1.16, 1.36),
    full('k', 2.79, 2.832, 0.62, 0.7, 1.31), full('c', 2.78, 2.84, 0.66, 1.31, 1.36), sym('c', 2.78, 2.838, 0.6, 0.66, 0.78, 1.31),
    full('c', 2.78, 2.84, 0.5, 0.66, 0.71), sym('p', 2.76, 2.84, 0.5, 0.6, 0.66, 0.78), full('c', 2.838, 2.846, 0.11, 1.12, 1.24),
    sym('hl', 2.62, 2.75, 0.68, 0.97, 1.16, 1.33), sym('hlt', 2.74, 2.762, 0.66, 0.69, 0.98, 1.33),
    sym('am', 2.5, 2.64, 0.97, 0.99, 1.2, 1.28),
    // The tall, flat hood rising to the black cowl, with its raised middle, over fenders standing nearly as high
    full('p', 2.05, 2.62, 0.99, 0.94, 1.38), full('p', 1.12, 2.05, 0.99, 0.94, 1.44),
    full('p', 2.05, 2.6, 0.5, 1.38, 1.41), full('p', 1.24, 2.05, 0.5, 1.44, 1.47), full('k', 1.1, 1.24, 0.94, 1.44, 1.49),
    // The front arches: the body in front of and behind the wheel, the black squared-off flares standing out to the
    // full width, their corners cut, the wells black inside
    full('p', 2.4, 2.46, 0.99, 0.5, 0.94), full('p', 1.1, 1.33, 0.99, 0.52, 0.94),
    sym('k', 1.3, 2.4, 0.99, 1.0185, 0.92, 1.01), sym('k', 2.32, 2.4, 0.99, 1.0185, 0.56, 0.92), sym('k', 1.3, 1.38, 0.99, 1.0185, 0.56, 0.92),
    sym('k', 2.25, 2.32, 0.99, 1.0185, 0.84, 0.92), sym('k', 1.38, 1.45, 0.99, 1.0185, 0.84, 0.92), full('k', 1.38, 2.32, 0.72, 0.46, 0.94),
    // The cab, four full-size doors over a black lower rocker: shut lines, handles, the black B-pillar, the big mirrors
    // on black sails at the front corners of the doors
    full('p', -1.13, 1.14, 0.99, 0.5, 1.47), sym('k', -1.1, 1.1, 0.975, 0.995, 0.47, 0.58),
    sym('ks', 1.1, 1.11, 0.99, 0.996, 0.58, 1.44), sym('ks', 0.02, 0.03, 0.99, 0.996, 0.58, 1.47), sym('ks', -1.0, -0.99, 0.99, 0.996, 0.6, 1.47),
    sym('ks', 0.24, 0.4, 0.99, 0.999, 1.28, 1.32), sym('ks', -0.74, -0.58, 0.99, 0.999, 1.28, 1.32),
    sym('k', 0.98, 1.14, 0.9, 0.99, 1.42, 1.52), sym('k', 0.9, 1.1, 1.0, 1.25, 1.42, 1.68), sym('k', 1.0, 1.06, 0.99, 1.0, 1.46, 1.52),
    // The greenhouse: the raked windshield in steps, one long run of side glass with the black B-pillar, the body-colored
    // C-pillars, the roof and the upright back with its power sliding window and the high stop lamp
    full('g', -0.92, 1.14, 0.95, 1.47, 1.62), full('g', -0.92, 0.93, 0.93, 1.62, 1.77), full('g', -0.92, 0.72, 0.91, 1.77, 1.91),
    full('r', -1.13, 0.55, 0.88, 1.91, 1.981),
    sym('rk', -0.03, 0.08, 0.945, 0.955, 1.47, 1.62), sym('rk', -0.03, 0.08, 0.925, 0.935, 1.62, 1.77), sym('rk', -0.03, 0.08, 0.905, 0.915, 1.77, 1.91),
    full('r', -1.13, -0.92, 0.96, 1.47, 1.62), full('r', -1.13, -0.92, 0.94, 1.62, 1.77), full('r', -1.13, -0.92, 0.92, 1.77, 1.91),
    full('g', -1.142, -1.13, 0.7, 1.52, 1.86), full('tr', -1.142, -1.13, 0.16, 1.89, 1.93),
    // The short bed: double-walled sides flush with the cab, cut round the rear wheels, the front wall, the dark floor,
    // the wheel tubs and the black rail caps; the tailgate between the corner posts with their tall tail lamps
    sym('p', -2.995, -1.17, 0.94, 1.0, 0.94, 1.46), sym('p', -1.32, -1.17, 0.94, 1.0, 0.56, 0.94), sym('p', -2.995, -2.38, 0.94, 1.0, 0.56, 0.94),
    full('p', -1.25, -1.17, 0.94, 0.9, 1.46), full('bf', -2.93, -1.25, 0.94, 0.86, 0.9), sym('k', -2.32, -1.38, 0.64, 0.94, 0.88, 1.12),
    sym('k', -2.995, -1.17, 0.94, 0.98, 1.46, 1.475),
    // The rear flares and wells, and the fuel door on the left
    sym('k', -2.4, -1.3, 1.0, 1.0185, 0.92, 1.01), sym('k', -1.38, -1.3, 1.0, 1.0185, 0.56, 0.92), sym('k', -2.4, -2.32, 1.0, 1.0185, 0.56, 0.92),
    sym('k', -2.32, -2.25, 1.0, 1.0185, 0.84, 0.92), sym('k', -1.45, -1.38, 1.0, 1.0185, 0.84, 0.92), full('k', -2.32, -1.38, 0.72, 0.46, 0.94),
    [['ks', -1.62, -1.48, -1.004, -0.999, 1.14, 1.27]],
    sym('p', -2.995, -2.84, 0.87, 0.94, 0.82, 1.46), full('p', -2.995, -2.93, 0.87, 0.82, 1.45), full('k', -3.0, -2.995, 0.16, 1.32, 1.39),
    sym('tl', -3.01, -2.99, 0.875, 1.0, 1.0, 1.42), sym('w', -3.013, -2.995, 0.9, 0.97, 1.12, 1.2),
    // The chrome step bumper with its black step pad, the plate in its recess, the black
    // valance, the hitch receiver and the single tailpipe on the right
    full('c', -3.053, -2.94, 1.0, 0.56, 0.795), full('k', -3.05, -2.97, 0.4, 0.795, 0.801),
    full('k', -3.057, -3.053, 0.2, 0.58, 0.77), full('w', -3.061, -3.057, 0.153, 0.6, 0.752), full('k', -3.02, -2.86, 0.96, 0.47, 0.56),
    full('k', -3.04, -2.9, 0.05, 0.4, 0.48), [['c', -3.02, -2.78, 0.52, 0.62, 0.4, 0.48]]);
  defineCar('tundra22', {
    car: {
      short: 'Tundra i-FORCE', year: 2022, drive: 'rear', partTime: true, lowRange: 2.643, mass: 2560, r: 0.414, fd: 3.31,
      gears: [5.94, 3.28, 1.98, 1.31, 1.0, 0.74], rev: 5.42, gate: 'l6',
      hp: 389, hpRpm: 5200, peakTq: 649, tqPeak: 2400, idle: 600, redline: 6000, gaugeMax: 7000, wb: 3.701, front: 0.56, cyl: 6, inertia: 2.8,
      // On full boost: 649 Nm from 2,400 to 3,600 rpm, 533 at the 5,200-rpm power peak (the turbos fill in the bottom end)
      curve: [[0, 0], [600, 360], [1000, 470], [1600, 590], [2000, 630], [2400, 649], [3600, 649], [4400, 610], [5200, 533], [5600, 480], [6000, 420], [6600, 250]],
      stockTurbo: true, twinTurbo: true, boostPsi: 15, spoolLo: 1300, spoolHi: 2300, offBoost: 0.62,
      grip: [0.85, 0.85], eyeH: 1.8, eyeHor: 0.47, paint: '#9a9d90', cgH: 0.84, dragMul: 1.15, idleTq: 0.38, stallRpm: 2100, tank: 85,
      travel: [0.21, 0.27], offGrip: 0.77, offDrag: 0.75,
      dims: {len: 5.933, wid: 2.037, hgt: 1.981},
      engine: 'V35A-FTS 3.5 twin-turbo V6, direct and port injection: 389 hp at 5,200 rpm, 649 Nm (479 lb-ft) at 2,400 rpm',
      note: 'No clutch: R, N, D and ten gears it picks itself. Press {k:h} for the transfer case: 2H, 4H, 4L. All the shove of the old V8, lower down',
      blurb: 'A 2022 Toyota Tundra CrewMax 4x4: the twin-turbo i-FORCE V6 with 479 lb-ft, a ten-speed automatic, all-terrain tires, a part-time transfer case and a short bed behind a cab like a living room. Press {k:h} for 4H and 4L.',
      shape: {track: 0.868, tw: 0.1325, hub: '#3e4042', axles: [-1.8505, 1.8505], parts: P},
      cab3d: {parts: P.filter(p => p[0] !== 'g').concat([['g', -0.92, 1.14, -0.95, 0.95, 1.47, 1.91]])},
      // The smooth body: slab sides with tight edges, the tall upright nose and square tail, the short open bed, the
      // high flat hood with its raised middle, the CrewMax greenhouse with a raked windshield, a black B-pillar and an
      // upright back with the sliding window. The black flares, both bumpers, the grille, fog lamps, mirrors, plate,
      // hitch and tailpipe are parts; the slim lamps with their light bars, shut lines, handles and trim are patches
      smooth: {
        W: 1.0, nose: [2.52, 2.84, 5], tail: [-2.91, -2.995, 6], arch: [0.53, 0.41], bulge: 0.015,
        zs: [[-2.995, 1.46], [-1.17, 1.46], [-1.13, 1.47], [1.1, 1.47], [1.17, 1.44], [1.6, 1.43], [2.0, 1.415], [2.6, 1.39], [2.78, 1.375], [2.84, 1.34]],
        cr: [[-2.995, 0], [1.16, 0], [1.27, 0.03], [2.55, 0.03], [2.84, 0]],
        zb: [[-2.995, 0.81], [-2.93, 0.58], [-2.4, 0.56], [-1.3, 0.56], [-1.13, 0.5], [1.1, 0.5], [1.33, 0.52], [2.35, 0.52], [2.5, 0.46], [2.84, 0.44]],
        rt: [[-2.995, 0.03], [-1.13, 0.03], [1.12, 0.035], [1.3, 0.06], [2.84, 0.06]], rb: 0.04,
        open: [{u: [-2.93, -1.25], floor: 0.9, wall: 0.07, mat: 'bed'}],
        gh: {zr: [[-1.13, 1.975], [0.4, 1.981], [0.55, 1.962], [0.85, 1.717], [1.14, 1.48]], Wb: 0.965, Wt: [[-1.13, 0.86], [0.4, 0.87], [1.14, 0.93]],
          ws: [0.53, 0.49], side: [1.08, -0.92, 0, 1.47], pillars: [[-0.03, 0.08, 'trim']], back: {win: [1.52, 1.86], inset: 0.26}},
        decals: [
          ['nose', 0.69, 1.12, 1.19, 1.33, 'lens', {lens: 1}], ['nose', 0.69, 1.12, 1.14, 1.19, 'trim'],                          // slim headlamps on a black base
          ['nose', 0.66, 0.7, 0.98, 1.33, 'clear', {off: 0.005}],                                                                // the light bar down their inner edge
          ['side', 2.5, 2.64, 1.2, 1.28, 'amber'],                                                                               // side markers
          ['tail', 0.85, 1.06, 1.0, 1.42, 'red'], ['tail', 0.9, 0.98, 1.12, 1.2, 'clear', {off: 0.005}],                         // tall tail lamps, reversing lamps
          ['tail', -0.16, 0.16, 1.32, 1.39, 'trim'], ['tail', 0.862, 0.87, 0.82, 1.45, 'seam'],                                  // tailgate handle and shut lines
          ['side', 1.1, 1.108, 0.58, 1.47, 'seam'], ['side', 0.02, 0.028, 0.58, 1.47, 'seam'], ['side', -1.0, -0.992, 0.6, 1.47, 'seam'],   // door shut lines
          ['side', -1.17, -1.13, 0.56, 1.46, 'trim'], ['top', -1.17, -1.13, -0.99, 0.99, 'trim'],                               // the gap between cab and bed
          ['side', 0.24, 0.4, 1.28, 1.32, 'trim', {off: 0.004}], ['side', -0.74, -0.58, 1.28, 1.32, 'trim', {off: 0.004}],      // door handles
          ['side', -1.1, 1.1, 0.5, 0.58, 'trim'], ['side', -1.62, -1.48, 1.14, 1.27, 'seam', {s: -1}],                                 // rocker, fuel door
          ['top', -2.995, -1.17, 0.935, 0.975, 'trim'],                                                                          // the bed rail caps
          ['top', 1.2, 2.78, 0.955, 0.965, 'seam'], ['top', 1.1, 1.2, -0.93, 0.93, 'trim'], ['top', 1.27, 2.55, 0.495, 0.505, 'seam'],   // hood shut lines, cowl, the raised middle's edge
          ['side', 0.98, 1.12, 1.42, 1.47, 'trim']],                                                                             // the mirror sail
        parts: [
          ['round', 2.6, 2.88, -0.99, 0.99, 0.4, 0.7, 'paint', {rr: 0.05}], ['box', 2.55, 2.86, -0.94, 0.94, 0.34, 0.42, 'trim'],      // front bumper, air dam
          ['box', 2.875, 2.885, 0.7, 0.88, 0.44, 0.68, 'trim'], ['round', 2.88, 2.89, 0.73, 0.85, 0.47, 0.52, 'trim', {face: 'lens', lens: 1, rr: 0.004}],   // corner slots, fog lamps
          ['round', 2.75, 2.85, -0.66, 0.66, 0.66, 1.36, 'chrome', {face: 'trim', rr: 0.045}],                                   // the grille: chrome frame, black mesh
          ['box', 2.845, 2.851, -0.6, 0.6, 0.86, 0.875, 'slot'], ['box', 2.845, 2.851, -0.62, 0.62, 1.0, 1.015, 'slot'],
          ['box', 2.845, 2.851, -0.62, 0.62, 1.15, 1.165, 'slot'],                                                                // the mesh's bars
          ['round', 2.845, 2.86, -0.11, 0.11, 1.12, 1.24, 'chrome', {rr: 0.03}],                                                 // the badge
          ['round', 0.9, 1.1, 1.0, 1.25, 1.42, 1.68, 'trim', {rr: 0.04}], ['box', 1.0, 1.06, 0.96, 1.0, 1.46, 1.52, 'trim'],         // mirrors
          ['round', 1.3, 2.4, 0.985, 1.0185, 0.9, 1.01, 'trim', {rr: 0.012}], ['round', 2.32, 2.4, 0.985, 1.0185, 0.56, 0.94, 'trim', {rr: 0.012}],
          ['round', 1.3, 1.38, 0.985, 1.0185, 0.56, 0.94, 'trim', {rr: 0.012}],                                                  // front flares
          ['round', -2.4, -1.3, 0.99, 1.0185, 0.9, 1.01, 'trim', {rr: 0.012}], ['round', -1.38, -1.3, 0.99, 1.0185, 0.56, 0.94, 'trim', {rr: 0.012}],
          ['round', -2.4, -2.32, 0.99, 1.0185, 0.56, 0.94, 'trim', {rr: 0.012}],                                                 // rear flares
          ['box', -2.32, -1.38, 0.63, 0.93, 0.89, 1.12, 'bed'],                                                                  // the wheel tubs in the bed
          ['box', -1.142, -1.128, -0.16, 0.16, 1.89, 1.93, 'red'],                                                               // the high stop lamp
          ['round', -3.053, -2.94, -1.0, 1.0, 0.56, 0.795, 'chrome', {rr: 0.03}], ['box', -3.05, -2.97, -0.4, 0.4, 0.795, 0.801, 'trim'],   // step bumper and pad
          ['box', -3.057, -3.045, -0.2, 0.2, 0.58, 0.77, 'trim'], ['box', -3.061, -3.057, -0.153, 0.153, 0.6, 0.752, 'plate'],      // plate recess and plate
          ['box', -3.02, -2.86, -0.96, 0.96, 0.47, 0.56, 'trim'], ['box', -3.04, -2.9, -0.05, 0.05, 0.4, 0.48, 'trim'],            // valance, hitch receiver
          ['cyl', -3.02, -2.78, 0.52, 0.62, 0.4, 0.48, 'chrome', {one: 1}]],                                                     // the tailpipe
        wheel: {style: 'alloy', spokes: 6, hub: '#3e4042'}},
      ix: {dash: '#1f2022', trim: '#36383b', hoodY: 0.63, wheel: 4, cluster: 'pod', upright: true, long: true, screen: true}
    },
    roster: {tier: 3, name: 'Toyota Tundra CrewMax i-FORCE 4x4', price: 44000, years: [2022, 2026]},
    family: 'Toyota Tundra', gen: '3rd gen (2022-)',
    engine: ['Toyota V35A-FTS 3.5 twin-turbo V6', 190], maker: 'toyota', engineCost: 7500,
    swaps: ['tundra10', 'tundra03', 'ls1'],
    sound: ['v6', {lope: 0.05, rasp: 0.35, gain: 1.02, sub: 0.15, tw: [2400, 5200], whistle: 1.0}],
    autoBox: {gears: [4.923, 3.153, 2.349, 1.879, 1.462, 1.193, 1.0, 0.792, 0.64, 0.598], rev: 4.01, name: 'ten-speed automatic'}, factoryBox: 'auto',
    safety: 'abs tcs', truck: true
  });
}
