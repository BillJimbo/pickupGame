// The fourth-generation Toyota Tacoma (2024-) as a TRD Off-Road Double Cab with the five-foot bed, on the TNGA-F frame
// it shares with the Tundra and the new 4Runner. The T24A-FTS 2.4 turbo four ("i-Force", direct and port injection):
// with the six-speed manual 270 hp at 6,000 rpm and 420 Nm (310 lb-ft) from 1,700 to 3,600 rpm (278 hp and 430 Nm with
// the eight-speed automatic). The manual's ratios are 4.784, 2.423, 1.443, 1.0, 0.777, 0.643 (reverse 4.066) on a 4.30
// axle, the automatic's 4.413 to 0.651 on a 3.583; a part-time transfer case (2.566 low) on the special-ability key, an
// electric rear locker, Bilstein shocks, 265/70R17 all-terrains, 2,065 kg. 5.41 m long, 1.98 wide over the flares,
// 1.90 high, 3.35 m between the axles, 1.68 m track. ABS and stability control as standard.
{
  // The box model. u = 0 halfway between the axles (+-1.675); the nose at 2.535, the rear bumper's face at -2.875
  const shape = {track: 0.838, tw: 0.135, hub: '#3a3b3d', axles: [-1.675, 1.675], parts: parts(
    // The face: a big black lower bumper with the intake, the vertical fog lamps in its ends and the skid plate under
    // it, body-colored bumper corners, the tall six-sided grille with its bar and a plain badge, and the slim headlamps
    // at its top corners with the LED running-lamp strip under them, an amber marker round the corner
    full('k', 2.4, 2.525, 0.88, 0.52, 0.8), full('k', 2.52, 2.532, 0.46, 0.56, 0.72), full('k', 2.24, 2.48, 0.46, 0.44, 0.52),
    sym('p', 2.2, 2.42, 0.86, 0.955, 0.52, 0.86), nose(2.42, 2.5, 0.88, 0.8, 0.86, 0.6),
    full('k', 2.47, 2.52, 0.58, 0.86, 1.2), full('k', 2.49, 2.525, 0.44, 0.74, 0.86),
    full('k', 2.52, 2.53, 0.58, 1.0, 1.04), sym('k', 2.52, 2.528, 0.54, 0.58, 0.8, 1.2), full('k', 2.52, 2.528, 0.58, 1.17, 1.2),
    full('c', 2.53, 2.535, 0.08, 0.985, 1.055),                                                            // the badge
    sym('p', 2.24, 2.47, 0.58, 0.955, 0.86, 1.1),
    sym('hl', 2.44, 2.51, 0.58, 0.94, 1.1, 1.19), sym('hlt', 2.45, 2.505, 0.62, 0.94, 1.07, 1.1), sym('am', 2.3, 2.44, 0.955, 0.962, 1.1, 1.16),
    sym('hlt', 2.5, 2.533, 0.72, 0.84, 0.58, 0.7),                                                          // the fog lamps
    // The tall flat hood with its raised middle, the black cowl; the fenders over the open arches with the squared
    // black flares and the black wheel wells
    full('p', 2.0, 2.5, 0.95, 1.02, 1.23), full('p', 1.5, 2.0, 0.96, 0.96, 1.28), full('p', 1.02, 1.5, 0.96, 0.96, 1.33),
    full('p', 1.55, 2.35, 0.4, 1.23, 1.295), full('p', 1.06, 1.55, 0.4, 1.33, 1.35), full('k', 0.97, 1.04, 0.92, 1.33, 1.38),
    sym('k', 1.12, 2.24, 0.955, 0.99, 0.94, 1.01), sym('k', 2.17, 2.25, 0.95, 0.99, 0.56, 0.98), sym('k', 1.1, 1.18, 0.95, 0.99, 0.58, 0.98),
    sym('p', 0.98, 1.16, 0.86, 0.955, 0.56, 0.96), full('k', 1.17, 2.18, 0.69, 0.44, 0.96),
    // Underneath: the frame rails, the front differential, the rear axle and its differential, the spare under the bed
    sym('k', -2.72, 2.3, 0.42, 0.54, 0.46, 0.64), full('k', 1.55, 1.8, 0.18, 0.32, 0.5),
    full('k', -1.72, -1.63, 0.69, 0.38, 0.47), full('k', -1.8, -1.55, 0.17, 0.25, 0.52), full('k', -2.6, -2.15, 0.38, 0.46, 0.66),
    // The Double Cab: four doors, black door handles, the big door-mounted mirrors
    full('p', -1.1, 1.02, 0.955, 0.56, 1.4),
    sym('ks', 0.3, 0.44, 0.955, 0.962, 1.24, 1.28), sym('ks', -0.68, -0.54, 0.955, 0.962, 1.24, 1.28),
    sym('k', 0.78, 0.88, 0.9, 0.98, 1.4, 1.46), sym('k', 0.7, 0.88, 0.98, 1.12, 1.4, 1.62),
    // The greenhouse in steps up the windshield (more upright than before), body-colored A-pillars, the black B-pillar,
    // the C-pillars and the upright back wall round the rear window
    full('g', -0.88, 1.02, 0.87, 1.4, 1.55), full('g', -0.88, 0.82, 0.84, 1.55, 1.7), full('g', -0.88, 0.62, 0.81, 1.7, 1.84),
    full('r', -1.1, 0.5, 0.79, 1.84, 1.897),
    sym('r', 0.9, 1.02, 0.82, 0.876, 1.4, 1.55), sym('r', 0.7, 0.82, 0.79, 0.846, 1.55, 1.7), sym('r', 0.5, 0.62, 0.76, 0.816, 1.7, 1.84),
    sym('rk', -0.12, -0.04, 0.865, 0.876, 1.4, 1.55), sym('rk', -0.12, -0.04, 0.835, 0.846, 1.55, 1.7), sym('rk', -0.12, -0.04, 0.805, 0.816, 1.7, 1.84),
    sym('r', -1.1, -0.88, 0.62, 0.87, 1.4, 1.55), sym('r', -1.1, -0.88, 0.62, 0.84, 1.55, 1.7), sym('r', -1.1, -0.88, 0.62, 0.81, 1.7, 1.84),
    full('p', -1.09, -1.02, 0.62, 1.4, 1.84), full('g', -1.105, -1.09, 0.58, 1.48, 1.76), full('k', -1.107, -1.105, 0.015, 1.48, 1.76),
    full('tr', -1.115, -1.1, 0.15, 1.8, 1.83),                                                             // the high brake lamp
    // The five-foot bed: its sides over the rear arch, the front wall, the dark floor and wheel tubs, the deck rails,
    // the tailgate with its lip and handle; flares and wells at the back too
    sym('p', -2.85, -1.14, 0.76, 0.955, 0.96, 1.4), sym('p', -2.85, -2.19, 0.86, 0.955, 0.62, 0.96), sym('p', -1.18, -1.14, 0.86, 0.955, 0.62, 0.96),
    full('p', -1.18, -1.14, 0.76, 0.86, 1.4), full('k', -1.14, -1.1, 0.92, 0.62, 1.37), full('bf', -2.79, -1.18, 0.69, 0.66, 0.862), sym('bf', -2.79, -2.08, 0.69, 0.76, 0.66, 0.862), sym('bf', -1.27, -1.18, 0.69, 0.76, 0.66, 0.862),
    sym('k', -2.08, -1.27, 0.57, 0.76, 0.862, 1.08),
    sym('k', -2.77, -1.2, 0.74, 0.765, 1.3, 1.39),
    full('p', -2.86, -2.79, 0.955, 0.68, 1.38), full('p', -2.865, -2.79, 0.93, 1.38, 1.41), full('k', -2.866, -2.86, 0.13, 1.22, 1.28),
    sym('k', -2.23, -1.12, 0.955, 0.99, 0.94, 1.01), sym('k', -2.25, -2.17, 0.95, 0.99, 0.62, 0.98), sym('k', -1.18, -1.12, 0.95, 0.99, 0.62, 0.98),
    full('k', -2.18, -1.17, 0.69, 0.44, 0.96),
    // The tall tail lamps on the bed's corners, wrapping round, with the reversing lamps in them
    sym('tl', -2.87, -2.85, 0.78, 0.955, 0.98, 1.36), sym('tl', -2.85, -2.74, 0.955, 0.962, 1.02, 1.34), sym('w', -2.873, -2.87, 0.8, 0.87, 1.06, 1.16),
    // The black step bumper with its pad, the plate, the hitch receiver and the exhaust tip on the right
    full('k', -2.875, -2.77, 0.93, 0.54, 0.7), full('k', -2.87, -2.79, 0.4, 0.7, 0.715), sym('k', -2.84, -2.66, 0.84, 0.93, 0.54, 0.68),
    full('w', -2.881, -2.875, 0.153, 0.56, 0.68), full('k', -2.85, -2.75, 0.04, 0.46, 0.54),
    [['c', -2.68, -2.58, 0.5, 0.6, 0.42, 0.49]])};
  defineCar('tacoma24', {
    car: {
      short: 'Tacoma TRD Off-Road', year: 2024, drive: 'rear', partTime: true, mass: 2065, r: 0.4, fd: 4.3, gears: [4.784, 2.423, 1.443, 1.0, 0.777, 0.643], rev: 4.066, gate: 'l6', lowRange: 2.566,
      hp: 270, hpRpm: 6000, peakTq: 420, tqPeak: 1700, idle: 700, redline: 6200, gaugeMax: 7000, wb: 3.35, front: 0.56, cyl: 4, inertia: 3.4, idleTq: 0.35,
      // Its torque, on boost: the full 420 Nm from 1,700 to 3,600 rpm, 320 Nm (270 hp) at 6,000
      curve: [[0, 0], [600, 170], [1000, 250], [1400, 360], [1700, 420], [3600, 420], [4400, 395], [5200, 360], [6000, 320], [6200, 300], [7000, 180]],
      stockTurbo: true, boostPsi: 20, spoolLo: 1200, spoolHi: 1800, offBoost: 0.6, cam: {kind: 'vvt', name: 'Dual VVT-iW'},
      grip: [0.87, 0.87], eyeH: 1.72, eyeHor: 0.47, paint: '#6b5f4a', cgH: 0.76, dragMul: 1.35, travel: [0.19, 0.25], bodyRoll: 0.075, offGrip: 0.84, offDrag: 0.35,
      engine: 'T24A-FTS 2.4 turbo four: 270 hp at 6,000 rpm, 420 Nm (310 lb-ft) from 1,700 to 3,600 rpm with the manual',
      note: 'Rear drive; press {k:h} for 2H, 4H and 4L (low range with the clutch in). A turbo four with torque from just off idle, and a rear locker',
      blurb: 'A 2024 Toyota Tacoma TRD Off-Road Double Cab: the new truck on the Tundra\'s frame, the 2.4 turbo four, a six-speed manual (the eight-speed automatic was the usual choice), part-time four-wheel drive with low range and 17-inch all-terrains. Press {k:h} for four-wheel drive. Bigger, squarer and stronger than any Tacoma before it.',
      dims: {len: 5.41, wid: 1.979, hgt: 1.897},
      shape,
      // The cab: the model's parts with one windshield pane in place of the stepped glass
      cab3d: {parts: shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.88, 1.02, -0.87, 0.87, 1.4, 1.84]])},
      ix: {dash: '#18181b', trim: '#262629', hoodY: 0.63, wheel: 3, cluster: 'pod', upright: true, long: true, screen: true},
      // The smooth body: a tall, flat-topped hood and an upright face, the cab's windshield and upright back, the open
      // bed with its tailgate; the squared flares as black bands round the arches, wider at their corners
      smooth: (() => {
        const flare = (a, RA, AZ) => {   // a black band round a wheel opening, in short pieces: inside the round opening, outside squarer
          const out = [];
          for (let k = 0; k < 72; k++) {
            const t0 = -1.44 + k * 0.04, t1 = t0 + 0.04, R0 = RA + 0.004, sq = t => (RA + 0.055) / Math.pow(Math.pow(Math.abs(Math.sin(t)), 3.2) + Math.pow(Math.abs(Math.cos(t)), 3.2), 1 / 3.2);
            const us = [t0, t1].flatMap(t => [a + R0 * Math.sin(t), a + sq(t) * Math.sin(t)]), zs = [t0, t1].flatMap(t => [AZ + R0 * Math.cos(t), AZ + sq(t) * Math.cos(t)]);
            out.push(['side', +Math.min(...us).toFixed(3), +Math.max(...us).toFixed(3), +Math.min(...zs).toFixed(3), +Math.max(...zs).toFixed(3), 'trim', {off: 0.012, fine: 1}]);
          }
          return out;
        };
        return {
          W: 0.975, nose: [2.34, 2.5, 4.5], tail: [-2.78, -2.86, 7], arch: [0.51, 0.44], bulge: 0.02,
          wv: [[-2.86, 0.98], [-2.3, 0.985], [-1.12, 0.985], [1.02, 0.985], [1.12, 1.0], [2.5, 1.0]],
          zs: [[-2.86, 1.4], [-1.1, 1.4], [0.98, 1.4], [1.06, 1.335], [1.5, 1.3], [2.0, 1.265], [2.35, 1.235], [2.5, 1.19]],
          zb: [[-2.86, 0.68], [-2.78, 0.62], [-2.2, 0.62], [-1.14, 0.58], [1.0, 0.56], [2.2, 0.54], [2.5, 0.54]],
          cr: [[-1.0, 0], [1.02, 0], [1.15, 0.02], [2.3, 0.02], [2.5, 0]],
          rt: [[-2.86, 0.035], [-1.1, 0.035], [0.95, 0.05], [1.05, 0.06], [2.5, 0.06]], rb: 0.05,
          open: [{u: [-2.795, -1.175], floor: 0.862, wall: 0.07, mat: 'bed'}],
          gh: {zr: [[-1.1, 1.88], [-0.9, 1.895], [-0.3, 1.897], [0.25, 1.89], [0.44, 1.865], [0.6, 1.77], [0.85, 1.56], [1.0, 1.42], [1.04, 1.395]],
            Wb: [[-1.1, 0.88], [0.7, 0.88], [1.04, 0.85]], Wt: [[-1.1, 0.8], [0.3, 0.8], [1.04, 0.77]], ws: [0.46, 0.43],
            side: [0.94, -0.88, 0, 1.4], pillars: [[-0.12, -0.04, 'trim']], back: {win: [1.48, 1.76], inset: 0.2}, belt: 0.6},
          decals: [
            ['nose', -0.58, 0.58, 0.86, 1.2, 'trim'], ['nose', -0.44, 0.44, 0.74, 0.86, 'trim'], ['nose', -0.58, 0.58, 1.0, 1.04, 'trim', {off: 0.006}],
            ['nose', -0.08, 0.08, 0.985, 1.055, 'chrome', {off: 0.008}],                                              // the badge
            ['nose', 0.6, 1.0, 1.1, 1.19, 'lens', {lens: 1}], ['nose', 0.62, 1.0, 1.07, 1.1, 'clear'],                 // headlamps, running lamps
            ['side', 2.3, 2.44, 1.1, 1.16, 'amber'],
            ['top', 1.04, 2.45, 0.88, 0.888, 'seam'], ['top', 0.97, 1.04, -0.92, 0.92, 'trim'],                       // hood shut line, cowl
            ['side', 0.995, 1.003, 0.58, 1.39, 'seam'], ['side', -0.065, -0.057, 0.58, 1.39, 'seam'], ['side', -1.0, -0.992, 0.6, 1.39, 'seam'],   // door shut lines
            ['side', 0.3, 0.44, 1.24, 1.28, 'trim'], ['side', -0.68, -0.54, 1.24, 1.28, 'trim'],                      // door handles
            ['side', -1.14, -1.105, 0.62, 1.4, 'trim', {off: 0.004}],                                                 // the cab-to-bed gap
            ['top', -2.77, -1.2, 0.77, 0.795, 'trim'],                                                                // the deck rails
            ['tail', 0.78, 1.04, 0.98, 1.36, 'red'], ['tail', 0.8, 0.87, 1.06, 1.16, 'clear', {off: 0.004}],         // tail and reversing lamps
            ['tail', -0.13, 0.13, 1.22, 1.28, 'trim'], ['tail', -0.95, 0.95, 0.675, 0.685, 'seam']]                   // tailgate handle and its lower edge
            .concat(flare(-1.675, 0.51, 0.44), flare(1.675, 0.51, 0.44)),
          parts: [
            ['round', 2.38, 2.525, -0.88, 0.88, 0.52, 0.8, 'trim', {rr: 0.03}],                                     // the black lower bumper
            ['box', 2.52, 2.532, -0.46, 0.46, 0.56, 0.72, 'slot'],                                                     // its intake
            ['box', 2.5, 2.534, 0.72, 0.84, 0.58, 0.7, 'clear'],                                                       // the fog lamps
            ['box', 2.24, 2.48, -0.46, 0.46, 0.44, 0.52, 'trim'],                                                      // the skid plate
            ['round', 0.78, 0.88, 0.9, 0.98, 1.4, 1.46, 'trim', {rr: 0.02}], ['round', 0.7, 0.88, 0.98, 1.12, 1.4, 1.62, 'trim', {rr: 0.04}],   // mirrors
            ['round', -2.865, -2.79, -0.93, 0.93, 1.37, 1.41, 'paint', {rr: 0.02}],                                   // the tailgate's lip
            ['box', -1.115, -1.095, -0.15, 0.15, 1.8, 1.83, 'red'],                                                    // the high brake lamp
            ['box', -2.08, -1.27, 0.57, 0.77, 0.862, 1.08, 'bed'],                                                     // wheel tubs in the bed
            ['round', -2.875, -2.77, -0.93, 0.93, 0.54, 0.7, 'trim', {rr: 0.03}], ['box', -2.87, -2.79, -0.4, 0.4, 0.7, 0.715, 'trim'],   // step bumper
            ['box', -2.883, -2.874, -0.153, 0.153, 0.56, 0.68, 'plate'], ['box', -2.85, -2.75, -0.04, 0.04, 0.46, 0.54, 'trim'],
            ['cyl', -2.68, -2.58, 0.5, 0.6, 0.42, 0.49, 'black', {axis: 'u', one: 1}],                                // the exhaust tip
            ['box', -2.72, 2.3, 0.42, 0.54, 0.46, 0.64, 'under'],                                                      // frame rails
            ['box', -1.8, -1.55, -0.17, 0.17, 0.25, 0.52, 'under'], ['cyl', -1.72, -1.63, -0.69, 0.69, 0.38, 0.47, 'under', {axis: 'v'}],
            ['box', 1.55, 1.8, -0.18, 0.18, 0.32, 0.5, 'under'], ['box', -2.6, -2.15, -0.38, 0.38, 0.46, 0.66, 'under']],
          wheel: {style: 'alloy', spokes: 6, hub: '#3a3b3d'}
        };
      })()
    },
    roster: {tier: 3, name: 'Toyota Tacoma TRD Off-Road', price: 39000, years: [2024, 2026], drive: 'AWD'},
    family: 'Toyota Tacoma', gen: '4th gen (2024-)',
    engine: ['Toyota T24A-FTS 2.4 turbo', 150], maker: 'toyota', engineCost: 5200,
    swaps: ['tacoma18', 'supra4', 'ls1'],
    sound: ['twincam', {tw: [1400, 3600], whistle: 1.0, rasp: 0.6, lope: 0.06, gain: 0.95}],
    autoBox: {gears: [4.413, 2.808, 1.95, 1.511, 1.274, 1.0, 0.793, 0.651], fd: 3.583, rev: 3.645, name: 'eight-speed automatic'},
    safety: 'abs tcs',
    truck: true
  });
}
