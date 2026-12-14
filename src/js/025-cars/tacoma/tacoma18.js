// The third-generation Toyota Tacoma (2016-2023) as a TRD Pro Double Cab with the short bed and the six-speed manual.
// The 2GR-FKS 3.5 V6 (Atkinson-cycle at light load, direct and port injection, VVT-iW): 278 hp at 6,000 rpm and 359 Nm
// (265 lb-ft) at 4,600. The RC62F six-speed (3.982, 2.017, 1.321, 1.0, 0.848, 0.713, reverse 3.385) on a 4.30 axle,
// a part-time two-speed transfer case (2.566 low) on the special-ability key, an electric rear locker, FOX shocks and a
// one-inch front lift, 265/70R16 all-terrains on black 16-inch wheels, 2,005 kg. 5.39 m long, 1.91 wide over the
// flares, 1.79 high, 3.235 m between the axles, 1.62 m track. ABS and stability control as standard.
// The six-speed automatic (3.6 to 0.58 on a 3.909 axle) was the other box.
{
  // The box model. u = 0 halfway between the axles (+-1.6175); the nose at 2.488, the step bumper's face at -2.904
  const shape = {track: 0.809, tw: 0.135, hub: '#2b2b2d', axles: [-1.6175, 1.6175], parts: parts(
    // The face: a black lower valance with the round LED fog lamps in its corners and the aluminum skid plate under it,
    // the body-colored bumper cover above, the big black grille (a trapezoid dipping into the bumper) with a plain
    // badge, and the swept headlamps at its top corners running back over the fenders with an amber marker
    full('k', 2.35, 2.478, 0.84, 0.47, 0.66), full('k', 2.47, 2.482, 0.36, 0.5, 0.6),
    full('c', 2.18, 2.44, 0.44, 0.4, 0.47), full('c', 2.4, 2.45, 0.44, 0.44, 0.5),
    nose(2.36, 2.47, 0.9, 0.66, 0.86, 0.46), sym('p', 2.12, 2.36, 0.84, 0.93, 0.47, 0.86),
    full('k', 2.43, 2.475, 0.5, 0.84, 1.12), full('k', 2.44, 2.478, 0.36, 0.7, 0.84),
    full('k', 2.475, 2.482, 0.5, 1.09, 1.12), sym('k', 2.475, 2.482, 0.46, 0.5, 0.84, 1.12), full('k', 2.475, 2.48, 0.46, 0.94, 0.96),
    full('c', 2.48, 2.486, 0.07, 0.97, 1.04),                                                              // the badge
    sym('p', 2.2, 2.43, 0.5, 0.93, 0.86, 1.0),
    sym('hl', 2.38, 2.455, 0.52, 0.86, 1.0, 1.11), sym('hlt', 2.22, 2.38, 0.7, 0.9, 1.04, 1.12), sym('am', 2.26, 2.4, 0.9, 0.936, 1.0, 1.07),
    sym('hlt', 2.47, 2.488, 0.6, 0.76, 0.52, 0.6),                                                        // the fog lamps
    // The hood, rising in steps to the cowl, its black TRD Pro scoop; the fenders over the open arches, black flares
    // round them and the black wheel wells
    full('p', 2.0, 2.43, 0.92, 1.0, 1.14), full('p', 1.5, 2.0, 0.93, 0.97, 1.19), full('p', 0.95, 1.5, 0.93, 0.97, 1.235),
    full('p', 1.48, 1.86, 0.32, 1.19, 1.25), full('k', 1.86, 1.87, 0.28, 1.2, 1.245), full('k', 0.9, 0.98, 0.86, 1.235, 1.28),
    sym('k', 1.1, 2.14, 0.93, 0.955, 0.92, 0.99), sym('k', 2.08, 2.15, 0.92, 0.955, 0.5, 0.97), sym('k', 1.08, 1.15, 0.92, 0.955, 0.52, 0.97),
    sym('p', 0.92, 1.1, 0.84, 0.93, 0.52, 0.97), full('k', 1.12, 2.12, 0.66, 0.42, 0.97),
    // Underneath: the frame rails, the front differential, the rear axle and its differential (the lowest point,
    // 24 cm up) and the spare under the bed
    sym('k', -2.75, 2.25, 0.4, 0.52, 0.44, 0.6), full('k', 1.5, 1.76, 0.18, 0.3, 0.48),
    full('k', -1.66, -1.58, 0.66, 0.36, 0.45), full('k', -1.74, -1.5, 0.16, 0.24, 0.5), full('k', -2.6, -2.12, 0.36, 0.44, 0.62),
    // The Double Cab: four doors on one body side, black door handles, the big mirrors
    full('p', -1.06, 0.92, 0.93, 0.52, 1.3),
    sym('ks', 0.22, 0.36, 0.93, 0.937, 1.17, 1.21), sym('ks', -0.72, -0.58, 0.93, 0.937, 1.17, 1.21),
    sym('k', 0.7, 0.8, 0.86, 0.95, 1.3, 1.36), sym('k', 0.62, 0.8, 0.95, 1.09, 1.3, 1.5),
    // The greenhouse in steps up the raked windshield (narrowing toward the roof), body-colored A-pillars beside each
    // step, the black B-pillar, the wide C-pillars and the upright back wall round the sliding rear window
    full('g', -0.86, 0.92, 0.85, 1.3, 1.44), full('g', -0.86, 0.7, 0.82, 1.44, 1.58), full('g', -0.86, 0.48, 0.79, 1.58, 1.72),
    full('r', -1.06, 0.34, 0.77, 1.72, 1.793),
    sym('r', 0.78, 0.92, 0.8, 0.856, 1.3, 1.44), sym('r', 0.56, 0.7, 0.77, 0.826, 1.44, 1.58), sym('r', 0.34, 0.48, 0.74, 0.796, 1.58, 1.72),
    sym('rk', -0.16, -0.08, 0.845, 0.856, 1.3, 1.44), sym('rk', -0.16, -0.08, 0.815, 0.826, 1.44, 1.58), sym('rk', -0.16, -0.08, 0.785, 0.796, 1.58, 1.72),
    sym('r', -1.06, -0.86, 0.6, 0.85, 1.3, 1.44), sym('r', -1.06, -0.86, 0.6, 0.82, 1.44, 1.58), sym('r', -1.06, -0.86, 0.6, 0.79, 1.58, 1.72),
    full('p', -1.05, -0.98, 0.6, 1.3, 1.72), full('g', -1.065, -1.05, 0.56, 1.38, 1.66), full('k', -1.067, -1.065, 0.015, 1.38, 1.66),
    full('tr', -1.075, -1.06, 0.14, 1.68, 1.71),                                                           // the high brake lamp
    // The five-foot bed: its sides over the rear arch, the front wall behind the cab gap, the dark floor and wheel tubs,
    // the deck rails, the tailgate with its spoiler lip and handle; black flares and wells at the back too
    sym('p', -2.86, -1.1, 0.74, 0.93, 0.97, 1.3), sym('p', -2.86, -2.1, 0.84, 0.93, 0.58, 0.97), sym('p', -1.14, -1.1, 0.84, 0.93, 0.6, 0.97),
    full('p', -1.14, -1.1, 0.74, 0.82, 1.3), full('k', -1.1, -1.06, 0.9, 0.58, 1.27), full('bf', -2.8, -1.14, 0.66, 0.62, 0.82), sym('bf', -2.8, -2.02, 0.66, 0.74, 0.62, 0.82), sym('bf', -1.22, -1.14, 0.66, 0.74, 0.62, 0.82),
    sym('k', -2.02, -1.22, 0.53, 0.74, 0.82, 1.02),
    sym('k', -2.78, -1.16, 0.72, 0.745, 1.2, 1.29),
    full('p', -2.88, -2.8, 0.93, 0.66, 1.28), full('p', -2.89, -2.8, 0.9, 1.28, 1.31), full('k', -2.886, -2.88, 0.12, 1.14, 1.2),
    sym('k', -2.12, -1.12, 0.93, 0.955, 0.92, 0.99), sym('k', -2.14, -2.06, 0.92, 0.955, 0.58, 0.97), sym('k', -1.17, -1.11, 0.92, 0.955, 0.6, 0.97),
    full('k', -2.08, -1.16, 0.66, 0.42, 0.97),
    // The tall tail lamps on the bed's corners, wrapping round, with the reversing lamps in them
    sym('tl', -2.885, -2.86, 0.74, 0.93, 0.94, 1.27), sym('tl', -2.86, -2.76, 0.93, 0.936, 0.98, 1.25), sym('w', -2.888, -2.885, 0.76, 0.84, 1.02, 1.1),
    // The black step bumper with its pad, the plate, the hitch receiver and the TRD exhaust's tip on the right
    full('k', -2.904, -2.8, 0.9, 0.5, 0.66), full('k', -2.9, -2.82, 0.36, 0.66, 0.675), sym('k', -2.86, -2.7, 0.8, 0.9, 0.5, 0.64),
    full('w', -2.91, -2.904, 0.153, 0.52, 0.64), full('k', -2.88, -2.78, 0.04, 0.42, 0.5),
    [['c', -2.7, -2.6, 0.48, 0.58, 0.4, 0.47]])};
  defineCar('tacoma18', {
    car: {
      short: 'Tacoma TRD Pro', year: 2018, drive: 'rear', partTime: true, mass: 2005, r: 0.388, fd: 4.3, gears: [3.982, 2.017, 1.321, 1.0, 0.848, 0.713], rev: 3.385, gate: 'l6', lowRange: 2.566,
      hp: 278, hpRpm: 6000, peakTq: 359, tqPeak: 4600, idle: 650, redline: 6300, gaugeMax: 7000, wb: 3.235, front: 0.57, cyl: 6, inertia: 3.2, lowFrac: 0.66, idleTq: 0.35,
      cam: {kind: 'vvt', name: 'VVT-iW'},
      grip: [0.86, 0.86], eyeH: 1.62, eyeHor: 0.47, paint: '#24508e', cgH: 0.78, dragMul: 1.4, travel: [0.2, 0.26], bodyRoll: 0.08, offGrip: 0.85, offDrag: 0.35,
      engine: '2GR-FKS 3.5 V6, direct and port injection: 278 hp at 6,000 rpm, 359 Nm (265 lb-ft) at 4,600 rpm',
      note: 'Rear drive; press {k:h} for 2H, 4H and 4L (low range with the clutch in). Rear locker, FOX shocks, a V6 that wants revs',
      blurb: 'A 2018 Toyota Tacoma TRD Pro Double Cab: the 3.5 V6, the six-speed manual, a part-time transfer case with low range, FOX shocks, a skid plate and black 16-inch wheels on all-terrains. Press {k:h} for four-wheel drive. Everybody\'s favorite mid-size truck, at its most serious.',
      dims: {len: 5.392, wid: 1.91, hgt: 1.793},
      shape,
      // The cab: the model's parts with one windshield pane in place of the stepped glass
      cab3d: {parts: shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.86, 0.92, -0.85, 0.85, 1.3, 1.72]])},
      ix: {dash: '#1a1a1c', trim: '#2a2a2e', hoodY: 0.64, wheel: 3, cluster: 'pod', upright: true, long: true, screen: true, scoop: true},
      // The smooth body: a tall, square-shouldered nose and a near-flat face, the hood stepping down from the belt, the
      // cab's raked windshield and upright back, the open bed with its tailgate; flares as black bands round the arches
      smooth: (() => {
        const flare = (a, RA, AZ) => {   // a black band round a wheel opening, in short pieces following its curve
          const out = [];
          for (let k = 0; k < 72; k++) {
            const t0 = -1.44 + k * 0.04, t1 = t0 + 0.04, R0 = RA + 0.004, R1 = RA + 0.055;
            const us = [t0, t1].flatMap(t => [a + R0 * Math.sin(t), a + R1 * Math.sin(t)]), zs = [t0, t1].flatMap(t => [AZ + R0 * Math.cos(t), AZ + R1 * Math.cos(t)]);
            out.push(['side', +Math.min(...us).toFixed(3), +Math.max(...us).toFixed(3), +Math.min(...zs).toFixed(3), +Math.max(...zs).toFixed(3), 'trim', {off: 0.012, fine: 1}]);
          }
          return out;
        };
        return {
          W: 0.935, nose: [2.28, 2.455, 4.5], tail: [-2.8, -2.885, 7], arch: [0.5, 0.47], bulge: 0.02,
          wv: [[-2.885, 0.985], [-2.2, 1.0], [-1.05, 1.0], [-1.0, 0.995], [0.92, 0.995], [1.0, 1.0], [2.455, 1.0]],
          zs: [[-2.885, 1.3], [-1.06, 1.3], [0.9, 1.3], [0.98, 1.24], [1.5, 1.205], [2.0, 1.165], [2.3, 1.14], [2.455, 1.1]],
          zb: [[-2.885, 0.62], [-2.8, 0.58], [-2.1, 0.58], [-1.1, 0.55], [0.9, 0.52], [2.1, 0.5], [2.455, 0.5]],
          cr: [[-1.0, 0], [0.98, 0], [1.1, 0.015], [2.2, 0.015], [2.455, 0]],
          rt: [[-2.885, 0.035], [-1.06, 0.035], [0.9, 0.05], [1.0, 0.07], [2.455, 0.07]], rb: 0.05,
          open: [{u: [-2.815, -1.135], floor: 0.82, wall: 0.07, mat: 'bed'}],
          gh: {zr: [[-1.06, 1.775], [-0.9, 1.79], [-0.3, 1.793], [0.1, 1.785], [0.27, 1.76], [0.5, 1.63], [0.75, 1.46], [0.93, 1.32], [0.97, 1.295]],
            Wb: [[-1.06, 0.85], [0.6, 0.85], [0.97, 0.82]], Wt: [[-1.06, 0.77], [0.2, 0.77], [0.97, 0.74]], ws: [0.29, 0.26],
            side: [0.84, -0.86, 0, 1.3], pillars: [[-0.16, -0.08, 'trim']], back: {win: [1.38, 1.66], inset: 0.2}, belt: 0.6},
          decals: [
            ['nose', -0.5, 0.5, 0.84, 1.12, 'trim'], ['nose', -0.36, 0.36, 0.7, 0.84, 'trim'], ['nose', -0.46, 0.46, 0.94, 0.96, 'trim', {off: 0.005}],
            ['nose', -0.07, 0.07, 0.97, 1.04, 'chrome', {off: 0.006}],                                             // the badge
            ['nose', 0.52, 0.98, 1.0, 1.11, 'lens', {lens: 1}], ['side', 2.26, 2.38, 1.0, 1.07, 'amber'],             // headlamps, side markers
            ['top', 2.22, 2.4, 0.72, 0.9, 'lens', {lens: 1}],                                                         // the lamps' swept tops
            ['top', 0.98, 2.38, 0.83, 0.838, 'seam'], ['top', 0.9, 0.98, -0.86, 0.86, 'trim'],                       // hood shut line, cowl
            ['side', 0.895, 0.903, 0.55, 1.29, 'seam'], ['side', -0.105, -0.097, 0.55, 1.29, 'seam'], ['side', -0.985, -0.977, 0.58, 1.29, 'seam'],   // door shut lines
            ['side', 0.22, 0.36, 1.17, 1.21, 'trim'], ['side', -0.72, -0.58, 1.17, 1.21, 'trim'],                     // door handles
            ['side', -1.1, -1.065, 0.6, 1.3, 'trim', {off: 0.004}],                                                   // the cab-to-bed gap
            ['top', -2.78, -1.16, 0.75, 0.775, 'trim'],                                                               // the deck rails
            ['tail', 0.74, 1.0, 0.94, 1.27, 'red'], ['tail', 0.76, 0.84, 1.02, 1.1, 'clear', {off: 0.004}],          // tail and reversing lamps
            ['tail', -0.12, 0.12, 1.14, 1.2, 'trim'], ['tail', -0.93, 0.93, 0.655, 0.665, 'seam']]                     // tailgate handle and its lower edge
            .concat(flare(-1.6175, 0.5, 0.47), flare(1.6175, 0.5, 0.47)),
          parts: [
            ['round', 2.34, 2.488, -0.86, 0.86, 0.47, 0.67, 'trim', {rr: 0.03}],                                     // the black lower valance
            ['cyl', 2.476, 2.49, 0.62, 0.72, 0.51, 0.61, 'clear', {axis: 'u'}],                                        // round fog lamps
            ['box', 2.18, 2.44, -0.44, 0.44, 0.4, 0.47, '#8f918c'],                                                    // the aluminum skid plate
            ['round', 2.3, 2.47, -0.9, 0.9, 0.65, 0.87, 'paint', {rr: 0.05}],                                         // the bumper cover
            ['round', 1.48, 1.88, -0.32, 0.32, 1.16, 1.25, 'paint', {rr: 0.03, face: 'trim'}],                        // the hood scoop
            ['round', 0.7, 0.8, 0.86, 0.96, 1.3, 1.36, 'trim', {rr: 0.02}], ['round', 0.62, 0.8, 0.95, 1.09, 1.3, 1.5, 'trim', {rr: 0.04}],   // mirrors
            ['round', -2.9, -2.82, -0.9, 0.9, 1.27, 1.315, 'paint', {rr: 0.02}],                                      // the tailgate's spoiler lip
            ['box', -1.075, -1.055, -0.14, 0.14, 1.68, 1.71, 'red'],                                                   // the high brake lamp
            ['box', -2.02, -1.22, 0.53, 0.75, 0.82, 1.02, 'bed'],                                                      // wheel tubs in the bed
            ['round', -2.904, -2.8, -0.9, 0.9, 0.5, 0.66, 'trim', {rr: 0.03}], ['box', -2.9, -2.82, -0.36, 0.36, 0.66, 0.675, 'trim'],   // step bumper
            ['box', -2.912, -2.903, -0.153, 0.153, 0.52, 0.64, 'plate'], ['box', -2.88, -2.78, -0.04, 0.04, 0.42, 0.5, 'trim'],
            ['cyl', -2.7, -2.6, 0.48, 0.58, 0.4, 0.47, 'black', {axis: 'u', one: 1}],                                 // the exhaust tip
            ['box', -2.75, 2.25, 0.4, 0.52, 0.44, 0.6, 'under'],                                                       // frame rails
            ['box', -1.74, -1.5, -0.16, 0.16, 0.24, 0.5, 'under'], ['cyl', -1.66, -1.58, -0.66, 0.66, 0.36, 0.45, 'under', {axis: 'v'}],
            ['box', 1.5, 1.76, -0.18, 0.18, 0.3, 0.48, 'under'], ['box', -2.6, -2.12, -0.36, 0.36, 0.44, 0.62, 'under']],
          wheel: {style: 'alloy', spokes: 6, hub: '#2b2b2d'}
        };
      })()
    },
    roster: {tier: 2, name: 'Toyota Tacoma TRD Pro', price: 31000, years: [2017, 2023], drive: 'AWD'},
    family: 'Toyota Tacoma', gen: '3rd gen TRD Pro (2016-23)',
    engine: ['Toyota 2GR-FKS 3.5 V6', 165], maker: 'toyota', engineCost: 3500,
    swaps: ['tacoma24', 'tacoma09', 'supra4', 'ls1', 'ram'], swapInto: ['pickup', 'tacoma09'],
    sound: ['v6', {rasp: 0.65, gain: 1.05}],
    autoBox: {gears: [3.6, 2.09, 1.488, 1.0, 0.687, 0.58], fd: 3.909, name: 'six-speed automatic'},
    safety: 'abs tcs',
    truck: true
  });
}
