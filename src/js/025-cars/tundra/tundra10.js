// The 2014-2021 Toyota Tundra Double Cab 4x4 (the second generation after its 2014 face-lift, here an SR5 with the
// standard 6.5-foot bed): the 3UR-FE 5.7 V8 with dual VVT-i (381 hp at 5,600 rpm, 544 Nm / 401 lb-ft at 3,600), the
// Aisin AB60 six-speed automatic (no manual was offered) and a 4.30 axle, part-time four-wheel drive with a 2.618 low
// range on the special-ability key (2H, 4H, 4L), double-wishbone front and leaf-sprung rear, ABS, stability and traction
// control as standard. 5.81 m long, 2.03 wide, 1.93 high, axles 3.70 m apart, 1.735 m track in front and 1.725 at the
// back, P255/70R18 tires, 2,470 kg. The gears below are the Ram's G56 six-speed, which Bill can graft in
{
  const P = parts(
    // The face: the body-colored bumper (a middle and two corners wrapping back to the arches), its black air dam and
    // lower slot, the fog lamps in black pods and amber side markers; above it the tall chrome grille frame with its dark
    // insert, two chrome bars and a plain badge, the headlamps standing in the upper corners and the clip around them
    full('p', 2.6, 2.806, 0.5, 0.42, 0.74), sym('p', 2.42, 2.78, 0.5, 0.99, 0.42, 0.74),
    full('k', 2.55, 2.79, 0.92, 0.33, 0.43), full('k', 2.806, 2.81, 0.42, 0.47, 0.6),
    sym('k', 2.776, 2.782, 0.62, 0.86, 0.48, 0.62), sym('hlt', 2.78, 2.787, 0.66, 0.82, 0.51, 0.59), sym('am', 2.55, 2.7, 0.99, 0.996, 0.52, 0.6),
    full('p', 2.4, 2.7, 0.6, 0.74, 1.3), sym('p', 2.35, 2.66, 0.6, 0.99, 0.74, 1.04), sym('p', 2.3, 2.56, 0.6, 0.99, 1.04, 1.3),
    full('c', 2.7, 2.745, 0.6, 0.72, 1.29), full('k', 2.745, 2.75, 0.52, 0.8, 1.22),
    full('c', 2.75, 2.756, 0.52, 0.93, 0.97), full('c', 2.75, 2.756, 0.52, 1.1, 1.14), full('c', 2.756, 2.764, 0.1, 1.0, 1.12),
    sym('hl', 2.56, 2.69, 0.62, 0.97, 1.05, 1.26), sym('k', 2.55, 2.67, 0.62, 0.97, 1.0, 1.05), sym('am', 2.42, 2.57, 0.97, 0.99, 1.08, 1.18),
    // The long, high hood: a flat top over the fenders stepping up toward the black cowl, with the raised middle
    // panel, the fender tops a little below it
    full('p', 2.0, 2.56, 0.99, 0.9, 1.31), full('p', 1.12, 2.0, 0.99, 0.9, 1.36),
    full('p', 2.0, 2.55, 0.46, 1.31, 1.34), full('p', 1.18, 2.0, 0.46, 1.36, 1.39), full('k', 1.06, 1.18, 0.93, 1.36, 1.41),
    // The front arches: the fender over the wheel and in front of it, square-topped flares standing out to the full
    // width, the wheel well black inside
    full('p', 2.3, 2.42, 0.99, 0.5, 0.9), full('p', 1.08, 1.36, 0.99, 0.52, 0.9),
    sym('p', 1.33, 2.37, 0.99, 1.0145, 0.88, 0.97), sym('p', 2.3, 2.37, 0.99, 1.0145, 0.56, 0.88), sym('p', 1.33, 1.4, 0.99, 1.0145, 0.56, 0.88),
    full('k', 1.4, 2.3, 0.72, 0.45, 0.9), sym('p', 2.22, 2.3, 0.99, 1.0145, 0.82, 0.88), sym('p', 1.4, 1.48, 0.99, 1.0145, 0.82, 0.88),
    // The cab: the four doors over a body-colored rocker, the black B-pillar, the door handles and shut lines, the big
    // black mirrors on the doors' front corners with the little sail under them
    full('p', -0.8, 1.12, 0.99, 0.5, 1.42), sym('k', -0.78, 1.08, 0.975, 0.995, 0.47, 0.56),
    sym('ks', 1.07, 1.08, 0.99, 0.996, 0.56, 1.4), sym('ks', -0.04, -0.03, 0.99, 0.996, 0.56, 1.42), sym('ks', -0.76, -0.75, 0.99, 0.996, 0.6, 1.42),
    sym('ks', 0.16, 0.31, 0.99, 0.999, 1.25, 1.29), sym('ks', -0.6, -0.46, 0.99, 0.999, 1.25, 1.29),
    sym('k', 0.94, 1.1, 0.9, 0.99, 1.38, 1.47), sym('k', 0.87, 1.05, 1.0, 1.22, 1.38, 1.62), sym('k', 0.96, 1.02, 0.99, 1.0, 1.42, 1.47),
    // The greenhouse, narrowing as it rises: the raked windshield in steps, the side glass in one run with the black
    // B-pillar between the doors, the body-colored C-pillars, the roof and the upright back with its sliding window
    full('g', -0.62, 1.1, 0.95, 1.42, 1.56), full('g', -0.62, 0.9, 0.93, 1.56, 1.7), full('g', -0.62, 0.7, 0.91, 1.7, 1.84),
    full('r', -0.8, 0.52, 0.88, 1.84, 1.93),
    sym('rk', -0.08, 0.02, 0.945, 0.955, 1.42, 1.56), sym('rk', -0.08, 0.02, 0.925, 0.935, 1.56, 1.7), sym('rk', -0.08, 0.02, 0.905, 0.915, 1.7, 1.84),
    full('r', -0.8, -0.62, 0.96, 1.42, 1.56), full('r', -0.8, -0.62, 0.94, 1.56, 1.7), full('r', -0.8, -0.62, 0.92, 1.7, 1.84),
    full('g', -0.812, -0.8, 0.68, 1.47, 1.8), sym('k', -0.816, -0.81, 0.22, 0.24, 1.47, 1.8), full('tr', -0.812, -0.8, 0.14, 1.83, 1.87),
    // The bed: double-walled sides standing flush with the cab, cut round the rear wheels, the front wall, the dark floor
    // and the wheel tubs inside; the tailgate between the corner posts that carry the tall tail lamps
    sym('p', -2.95, -0.84, 0.94, 1.0, 0.92, 1.43), sym('p', -1.35, -0.84, 0.94, 1.0, 0.55, 0.92), sym('p', -2.95, -2.35, 0.94, 1.0, 0.55, 0.92),
    full('p', -0.92, -0.84, 0.94, 0.86, 1.43), full('bf', -2.88, -0.92, 0.94, 0.84, 0.88), sym('k', -2.3, -1.4, 0.64, 0.94, 0.86, 1.1),
    sym('k', -2.95, -0.84, 0.94, 0.97, 1.43, 1.44),
    // The rear arches, flared like the front, the wells black, and the fuel door on the left
    sym('p', -2.37, -1.33, 1.0, 1.0145, 0.88, 0.97), sym('p', -1.4, -1.33, 1.0, 1.0145, 0.56, 0.88), sym('p', -2.37, -2.3, 1.0, 1.0145, 0.56, 0.88),
    full('k', -2.3, -1.4, 0.72, 0.45, 0.9), sym('p', -2.3, -2.22, 1.0, 1.0145, 0.82, 0.88), sym('p', -1.48, -1.4, 1.0, 1.0145, 0.82, 0.88), [['ks', -1.24, -1.08, -1.004, -0.999, 1.12, 1.26]],
    sym('p', -2.95, -2.8, 0.87, 0.94, 0.8, 1.43), full('p', -2.95, -2.88, 0.87, 0.8, 1.42), full('k', -2.955, -2.95, 0.14, 1.3, 1.36),
    sym('tl', -2.965, -2.945, 0.875, 1.0, 0.98, 1.38), sym('w', -2.968, -2.95, 0.9, 0.98, 1.06, 1.15),
    // The chrome step bumper with its black step pad, the plate in its recess, the black valance, the hitch receiver
    // and the single tailpipe on the right
    full('c', -3.008, -2.9, 1.0, 0.56, 0.79), full('k', -3.0, -2.93, 0.5, 0.79, 0.8), full('k', -3.012, -3.008, 0.2, 0.58, 0.77),
    full('w', -3.016, -3.012, 0.153, 0.6, 0.752), full('k', -2.97, -2.82, 0.96, 0.47, 0.56), full('k', -3.0, -2.85, 0.05, 0.4, 0.48),
    [['c', -2.98, -2.74, 0.52, 0.62, 0.4, 0.48]]);
  defineCar('tundra10', {
    car: {
      short: 'Tundra 5.7', year: 2014, drive: 'rear', partTime: true, lowRange: 2.618, mass: 2470, r: 0.407, fd: 4.3,
      gears: [5.94, 3.28, 1.98, 1.31, 1.0, 0.74], rev: 5.42, gate: 'l6',
      hp: 381, hpRpm: 5600, peakTq: 544, tqPeak: 3600, idle: 650, redline: 5800, gaugeMax: 7000, wb: 3.701, front: 0.57, cyl: 8, inertia: 3,
      // A long, flat torque curve: 460 Nm by 1,600 rpm, 544 at 3,600, still 485 at the 5,600-rpm power peak
      curve: [[0, 0], [600, 340], [1000, 410], [1600, 460], [2400, 505], [3000, 530], [3600, 544], [4400, 535], [5000, 515], [5600, 485], [5800, 465], [6400, 300]],
      grip: [0.84, 0.84], eyeH: 1.75, eyeHor: 0.47, paint: '#7f1d22', cgH: 0.82, dragMul: 1.15, idleTq: 0.38, stallRpm: 2200, tank: 100,
      travel: [0.2, 0.25], offGrip: 0.7, offDrag: 0.9,
      dims: {len: 5.814, wid: 2.029, hgt: 1.93},
      engine: '3UR-FE 5.7 V8, 32 valves, dual VVT-i: 381 hp at 5,600 rpm, 544 Nm (401 lb-ft) at 3,600 rpm',
      note: 'No clutch: R, N, D and it shifts itself. Press {k:h} for the transfer case: 2H, 4H, 4L. Big, soft and properly quick for its size',
      blurb: 'A 2014 Toyota Tundra Double Cab 4x4: the 381 hp 5.7 i-FORCE V8, a six-speed automatic, a part-time transfer case with low range and a deep 6.5-foot bed. Press {k:h} for 4H and 4L.',
      shape: {track: 0.865, tw: 0.128, hub: '#b9bbb7', axles: [-1.8505, 1.8505], parts: P},
      cab3d: {parts: P.filter(p => p[0] !== 'g').concat([['g', -0.62, 1.1, -0.95, 0.95, 1.42, 1.84]])},
      // The smooth body: a slab-sided lower body with tight edges, the blunt square nose and tail, the open bed between
      // the cab and the tailgate, the high flat hood with its raised middle, the cab's greenhouse with a raked windshield,
      // a black B-pillar and an upright back with the sliding window. The squared flares, both bumpers, the grille frame,
      // fog lamps, mirrors, plate, hitch and tailpipe are parts; lamps, shut lines, handles and trim are patches
      smooth: {
        W: 1.0, nose: [2.45, 2.75, 4.5], tail: [-2.86, -2.95, 6], arch: [0.5, 0.4], bulge: 0.015,
        zs: [[-2.95, 1.43], [-0.84, 1.43], [-0.8, 1.42], [1.07, 1.42], [1.14, 1.375], [1.6, 1.355], [2.0, 1.335], [2.5, 1.31], [2.68, 1.29], [2.75, 1.26]],
        cr: [[-2.95, 0], [1.12, 0], [1.25, 0.03], [2.5, 0.03], [2.75, 0]],
        zb: [[-2.95, 0.79], [-2.88, 0.57], [-2.4, 0.55], [-1.3, 0.55], [-0.8, 0.5], [1.1, 0.5], [1.4, 0.52], [2.3, 0.52], [2.5, 0.46], [2.75, 0.44]],
        rt: [[-2.95, 0.035], [-0.8, 0.035], [1.1, 0.04], [1.3, 0.07], [2.75, 0.07]], rb: 0.04,
        open: [{u: [-2.88, -0.92], floor: 0.88, wall: 0.07, mat: 'bed'}],
        gh: {zr: [[-0.8, 1.925], [0.36, 1.93], [0.5, 1.912], [0.8, 1.68], [1.1, 1.43]], Wb: 0.965, Wt: [[-0.8, 0.86], [0.4, 0.87], [1.1, 0.93]],
          ws: [0.5, 0.46], side: [1.04, -0.62, 0, 1.42], pillars: [[-0.08, 0.02, 'trim']], back: {win: [1.48, 1.8], inset: 0.26}},
        decals: [
          ['nose', 0.62, 1.12, 1.05, 1.26, 'lens', {lens: 1}], ['nose', 0.62, 1.12, 1.0, 1.05, 'trim'],                     // headlamps on a black base
          ['side', 2.42, 2.56, 1.08, 1.17, 'amber'],                                                                              // their side markers
          ['tail', 0.85, 1.06, 0.98, 1.38, 'red'], ['tail', 0.9, 1.0, 1.06, 1.15, 'clear', {off: 0.005}],                        // tall tail lamps, reversing lamps
          ['tail', -0.14, 0.14, 1.3, 1.36, 'trim'], ['tail', 0.862, 0.87, 0.8, 1.42, 'seam'],                                     // tailgate handle and its shut lines
          ['side', 1.07, 1.078, 0.56, 1.42, 'seam'], ['side', -0.04, -0.032, 0.56, 1.42, 'seam'], ['side', -0.76, -0.752, 0.6, 1.42, 'seam'],   // door shut lines
          ['side', -0.845, -0.8, 0.55, 1.43, 'trim'], ['top', -0.845, -0.8, -0.99, 0.99, 'trim'],                                 // the gap between cab and bed
          ['side', 0.16, 0.31, 1.25, 1.29, 'trim', {off: 0.004}], ['side', -0.6, -0.46, 1.25, 1.29, 'trim', {off: 0.004}],       // door handles
          ['side', -0.78, 1.08, 0.5, 0.56, 'trim'], ['side', -1.24, -1.08, 1.12, 1.26, 'seam', {s: -1}],                                  // rocker, fuel door
          ['top', 1.16, 2.68, 0.955, 0.965, 'seam'], ['top', 1.06, 1.16, -0.93, 0.93, 'trim'], ['top', 1.25, 2.5, 0.455, 0.465, 'seam'],   // hood shut lines, cowl, the raised middle's edge
          ['side', 0.94, 1.08, 1.38, 1.42, 'trim']],                                                                              // the mirror sail
        parts: [
          ['round', 2.55, 2.806, -0.99, 0.99, 0.42, 0.74, 'paint', {rr: 0.05}], ['box', 2.55, 2.79, -0.92, 0.92, 0.33, 0.43, 'trim'],   // front bumper, air dam
          ['box', 2.8, 2.81, -0.42, 0.42, 0.47, 0.6, 'trim'], ['round', 2.77, 2.79, 0.62, 0.86, 0.48, 0.62, 'trim', {rr: 0.015}],     // lower slot, fog lamp pods
          ['round', 2.785, 2.795, 0.66, 0.82, 0.51, 0.59, 'trim', {face: 'lens', lens: 1, rr: 0.004}],
          ['round', 2.67, 2.765, -0.6, 0.6, 0.72, 1.29, 'chrome', {face: 'trim', rr: 0.035}],                                    // the grille: chrome frame, dark insert
          ['box', 2.755, 2.772, -0.52, 0.52, 0.93, 0.97, 'chrome'], ['box', 2.755, 2.772, -0.52, 0.52, 1.1, 1.14, 'chrome'],
          ['round', 2.765, 2.782, -0.1, 0.1, 1.0, 1.12, 'chrome', {rr: 0.03}],                                                    // the badge
          ['round', 0.87, 1.05, 1.0, 1.22, 1.38, 1.62, 'trim', {rr: 0.04}], ['box', 0.95, 1.02, 0.96, 1.0, 1.42, 1.47, 'trim'],      // mirrors
          ['round', 1.33, 2.37, 0.985, 1.0145, 0.87, 0.97, 'paint', {rr: 0.012}], ['round', 2.29, 2.37, 0.985, 1.0145, 0.55, 0.9, 'paint', {rr: 0.012}],
          ['round', 1.33, 1.41, 0.985, 1.0145, 0.55, 0.9, 'paint', {rr: 0.012}],                                                  // front flares
          ['round', -2.37, -1.33, 0.99, 1.0145, 0.87, 0.97, 'paint', {rr: 0.012}], ['round', -1.41, -1.33, 0.99, 1.0145, 0.55, 0.9, 'paint', {rr: 0.012}],
          ['round', -2.37, -2.29, 0.99, 1.0145, 0.55, 0.9, 'paint', {rr: 0.012}],                                                 // rear flares
          ['box', -2.3, -1.4, 0.63, 0.93, 0.87, 1.1, 'bed'],                                                                     // the wheel tubs in the bed
          ['box', -0.812, -0.798, -0.14, 0.14, 1.83, 1.87, 'red'],                                                               // the high stop lamp
          ['round', -3.008, -2.9, -1.0, 1.0, 0.56, 0.79, 'chrome', {rr: 0.03}], ['box', -3.0, -2.93, -0.5, 0.5, 0.79, 0.8, 'trim'],   // step bumper and pad
          ['box', -3.012, -3.0, -0.2, 0.2, 0.58, 0.77, 'trim'], ['box', -3.016, -3.012, -0.153, 0.153, 0.6, 0.752, 'plate'],        // plate recess and plate
          ['box', -2.97, -2.82, -0.96, 0.96, 0.47, 0.56, 'trim'], ['box', -3.0, -2.85, -0.05, 0.05, 0.4, 0.48, 'trim'],            // valance, hitch receiver
          ['cyl', -2.98, -2.74, 0.52, 0.62, 0.4, 0.48, 'chrome', {one: 1}]],                                                     // the tailpipe
        wheel: {style: 'alloy', spokes: 6, hub: '#b9bbb7'}},
      ix: {dash: '#232425', trim: '#3b3c3f', hoodY: 0.63, wheel: 4, cluster: 'pod', upright: true, long: true}
    },
    roster: {tier: 2, name: 'Toyota Tundra Double Cab 5.7 4x4', price: 16000, years: [2014, 2021]},
    family: 'Toyota Tundra', gen: '2nd gen (2007-21)',
    engine: ['Toyota 3UR-FE 5.7 V8', 215], maker: 'toyota', engineCost: 4200,
    swaps: ['tundra22', 'tundra03', 'ls1'], swapInto: ['pickup', 'tundra03'],
    sound: ['v8', {lope: 0.12, gain: 1.08, sub: 0.24, tick: 0.015}],
    autoBox: {gears: [3.333, 1.96, 1.353, 1.0, 0.728, 0.588], rev: 3.061, name: 'six-speed automatic (Aisin AB60)'}, factoryBox: 'auto',
    safety: 'abs tcs', truck: true
  });
}
