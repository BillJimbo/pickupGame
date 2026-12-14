// The 1999 Toyota 4Runner SR5 V6 (third generation, N180): its own frame now, longer and stiffer, coil springs at all
// four corners and rack-and-pinion steering. The 5VZ-FE 3.4 V6 (183 hp at 4,800 rpm, 294 Nm / 217 lb-ft at 3,600), the
// R150F five-speed, a part-time transfer case with a 2.566 low range and 4.10 axles on 265/70R16s. 4.56 m long with the
// 1999 bumpers, 1.69 wide at the doors and 1.80 over the charcoal fender flares the 16-inch package brought, 1.76 high
// over the roof rack, 2.675 m between the axles, 1.525 m track, 1,780 kg. The 1999 face: big headlamps with the amber
// corner lamps in them, a slatted grille, fog lamps in the new bumper; tall tail lamps either side of the tailgate.
{   // (a block, so the helper stays out of the shared scope)
// The flare round a wheel opening, for the smooth body: short patches stepping round the arch (radius 0.5 about a
// center 0.4 up) from where it leaves the sill, 8 cm wide
const flareRing = a => Array.from({length: 14}, (_, k) => {
  const t0 = 0.22 + (Math.PI - 0.44) * k / 14, t1 = 0.22 + (Math.PI - 0.44) * (k + 1) / 14, us = [], zs = [];
  for (const t of [t0, t1]) for (const R of [0.5, 0.58]) { us.push(a + R * Math.cos(t)); zs.push(0.4 + R * Math.sin(t)); }
  return ['side', +Math.min(...us).toFixed(3), +Math.max(...us).toFixed(3), +(Math.min(...zs) - 0.01).toFixed(3), +Math.max(...zs).toFixed(3), '#4b4d50', {off: 0.004}];
});
defineCar('runner99', {
  car: {
    short: '4Runner SR5 3.4', year: 1999, drive: 'rear', partTime: true, lowRange: 2.566, mass: 1780, r: 0.389, fd: 4.1,
    gears: [3.83, 2.062, 1.436, 1.0, 0.838], rev: 4.22,
    hp: 183, hpRpm: 4800, peakTq: 294, tqPeak: 3600, idle: 700, redline: 5500, gaugeMax: 7000, wb: 2.675, front: 0.55, cyl: 6, inertia: 3,
    lowFrac: 0.72, idleTq: 0.3, grip: [0.82, 0.82], eyeH: 1.42, eyeHor: 0.47, paint: '#2f4a3d', cgH: 0.78, dragMul: 1.32,
    offGrip: 0.72, offDrag: 0.8, travel: [0.18, 0.23], bodyRoll: 0.07,
    dims: {len: 4.56, wid: 1.8, hgt: 1.76},
    engine: '5VZ-FE 3.4 V6: 183 hp at 4,800 rpm, 294 Nm (217 lb-ft) at 3,600 rpm',
    note: 'Rear drive; press {k:h} for 2H, 4H and 4L (low range shifts slow with the clutch in). Coil springs all round: it rides like a car and climbs like a truck',
    blurb: 'A 1999 Toyota 4Runner SR5 with the 3.4 V6 and the five-speed, part-time four-wheel drive with low range on {k:h}, 265/70R16s under the flares. The one everybody still wants: comfortable on the road, unkillable off it.',
    // Its real size: 4.56 m long (0.85 m ahead of the front axle, 1.035 behind the rear), 1.80 wide over the flares,
    // 1.76 high over the rack, axles 2.675 m apart, 1.525 m track, 265/70R16s on six-spoke alloys
    shape: {track: 0.7625, tw: 0.13, axles: [-1.3375, 1.3375], hub: '#c3c5c1', parts: parts(
      // Underneath: the front differential and half shafts, the rear axle on its coils and links, the frame, transfer
      // case and fuel tank, the skid plate and the spare under the back
      full('k', 1.22, 1.46, 0.2, 0.26, 0.46), full('k', 1.29, 1.39, 0.63, 0.34, 0.42), full('k', 1.02, 1.72, 0.5, 0.46, 0.52),
      full('k', -1.41, -1.27, 0.63, 0.32, 0.42), full('k', -1.45, -1.21, 0.17, 0.23, 0.48), sym('k', -1.42, -1.26, 0.48, 0.58, 0.42, 0.56),
      sym('k', -1.27, -0.62, 0.44, 0.5, 0.36, 0.42), sym('k', -2.25, 2.04, 0.38, 0.46, 0.46, 0.56), full('k', -1.21, 1.22, 0.06, 0.36, 0.44),
      full('k', -0.15, 0.3, 0.2, 0.34, 0.5), full('k', -1.0, -0.35, 0.36, 0.38, 0.5),
      full('k', 1.55, 2.06, 0.46, 0.29, 0.31), full('k', -2.25, -1.52, 0.38, 0.33, 0.55),
      // The 1999 bumper: painted above, charcoal below with the fog lamps and the air intake in it; the slatted grille
      // with a plain badge between the big headlamps, the amber corner lamps wrapping round
      nose(1.75, 2.1, 0.845, 0.5, 0.9, 0.47), nose(1.85, 2.1, 0.845, 0.9, 1.06, 0.47),
      full('p', 2.06, 2.17, 0.84, 0.6, 0.76), full('k', 2.06, 2.19, 0.82, 0.42, 0.6), full('k', 2.17, 2.195, 0.4, 0.48, 0.56),
      sym('hlt', 2.17, 2.195, 0.52, 0.7, 0.48, 0.56), full('k', 2.17, 2.18, 0.84, 0.6, 0.63),
      full('k', 2.1, 2.13, 0.44, 0.84, 1.02), full('c', 2.1, 2.14, 0.45, 1.02, 1.04), full('k', 2.13, 2.135, 0.43, 0.88, 0.89),
      full('k', 2.13, 2.135, 0.43, 0.92, 0.93), full('k', 2.13, 2.135, 0.43, 0.96, 0.97), full('c', 2.13, 2.15, 0.08, 0.91, 0.97),
      sym('hl', 2.09, 2.13, 0.46, 0.74, 0.86, 1.03), sym('am', 2.07, 2.11, 0.74, 0.83, 0.86, 1.02), sym('am', 1.96, 2.07, 0.83, 0.845, 0.88, 1.0),
      // The hood, sloping down to the nose, the fenders a little prouder; the cowl to the windshield, the wipers in it
      sym('p', 0.66, 1.85, 0.47, 0.845, 0.9, 1.1), full('p', 0.66, 1.85, 0.47, 0.9, 1.08), full('p', 0.68, 1.7, 0.8, 1.08, 1.11),
      full('p', 1.7, 2.02, 0.8, 1.06, 1.09), full('p', 2.02, 2.1, 0.8, 1.04, 1.07), full('p', 0.52, 0.68, 0.82, 1.08, 1.16), full('k', 0.56, 0.66, 0.72, 1.16, 1.175),
      // The charcoal flares round each opening, out to 1.80 m, and the wheel wells
      sym('k', 0.86, 1.82, 0.845, 0.9, 0.9, 0.97), sym('k', 1.76, 1.82, 0.845, 0.9, 0.56, 0.9), sym('k', 0.86, 0.92, 0.845, 0.9, 0.5, 0.9),
      full('k', 0.92, 1.76, 0.62, 0.52, 0.9), sym('p', 0.62, 0.86, 0.64, 0.845, 0.5, 0.9),
      sym('k', -1.82, -0.86, 0.845, 0.9, 0.9, 0.97), sym('k', -1.82, -1.76, 0.845, 0.9, 0.56, 0.9), sym('k', -0.92, -0.86, 0.845, 0.9, 0.5, 0.9),
      full('k', -1.76, -0.92, 0.62, 0.52, 0.9),
      // The four-door body to the window line, the black molding along the doors, the rocker's charcoal edge, door
      // handles and the mirrors
      full('p', -0.92, 0.66, 0.845, 0.5, 1.17), full('p', -1.76, -0.92, 0.845, 0.9, 1.17), full('p', -2.33, -1.76, 0.845, 0.56, 1.17),
      sym('ks', -0.86, 0.6, 0.845, 0.853, 0.74, 0.79), sym('k', -0.86, 0.62, 0.845, 0.852, 0.5, 0.56),
      sym('ks', 0.04, 0.17, 0.845, 0.853, 1.05, 1.08), sym('ks', -0.98, -0.85, 0.845, 0.853, 1.05, 1.08),
      sym('k', 0.48, 0.62, 0.845, 1.02, 1.2, 1.36), sym('k', 0.54, 0.62, 0.82, 0.86, 1.17, 1.22),
      // The tailgate with the plate on it, tall tail lamps with the reversing lamps in them, the charcoal step bumper,
      // the tailpipe
      full('p', -2.345, -2.33, 0.64, 0.6, 1.16), full('k', -2.35, -2.345, 0.18, 0.86, 1.02), full('w', -2.356, -2.35, 0.15, 0.88, 1.0),
      full('k', -2.352, -2.345, 0.13, 1.06, 1.1),
      sym('tl', -2.36, -2.32, 0.66, 0.845, 0.96, 1.16), sym('w', -2.36, -2.32, 0.66, 0.845, 0.88, 0.96), sym('tl', -2.36, -2.32, 0.66, 0.845, 0.72, 0.88),
      sym('tl', -2.3, -2.2, 0.845, 0.85, 0.82, 1.14),
      sym('k', -2.37, -2.26, 0.2, 0.84, 0.48, 0.66), full('k', -2.3725, -2.26, 0.2, 0.48, 0.66), sym('tr', -2.375, -2.372, 0.6, 0.8, 0.57, 0.6),
      [['c', -2.37, -2.14, -0.56, -0.5, 0.38, 0.44]],
      // The greenhouse: the raked windshield in steps, the glass of both doors and the long rear quarter windows; black
      // B- and C-pillars, the painted A- and wide D-pillars, the roof, and the roof rack's rails and two cross bars
      full('g', -2.24, 0.62, 0.8, 1.17, 1.3), full('g', -2.24, 0.44, 0.785, 1.3, 1.45), full('g', -2.24, 0.26, 0.77, 1.45, 1.58), full('g', -2.24, 0.12, 0.75, 1.58, 1.665),
      sym('r', 0.54, 0.62, 0.785, 0.815, 1.17, 1.3), sym('r', 0.36, 0.44, 0.77, 0.8, 1.3, 1.45), sym('r', 0.18, 0.26, 0.755, 0.785, 1.45, 1.58), sym('r', 0.04, 0.12, 0.735, 0.765, 1.58, 1.665),
      sym('rk', -0.55, -0.47, 0.785, 0.81, 1.17, 1.665), sym('rk', -1.3, -1.22, 0.785, 0.81, 1.17, 1.665), sym('r', -2.35, -2.02, 0.775, 0.815, 1.17, 1.665),
      full('r', -2.35, 0.05, 0.765, 1.665, 1.712),
      sym('k', -2.05, -0.1, 0.62, 0.68, 1.712, 1.76), full('k', -0.4, -0.34, 0.62, 1.73, 1.755), full('k', -1.7, -1.64, 0.62, 1.73, 1.755),
      sym('k', -2.05, -1.95, 0.62, 0.68, 1.69, 1.712), sym('k', -0.2, -0.1, 0.62, 0.68, 1.69, 1.712),
      // The tailgate window in its frame
      sym('r', -2.36, -2.29, 0.64, 0.815, 1.17, 1.665), full('r', -2.36, -2.29, 0.64, 1.6, 1.665), full('r', -2.36, -2.29, 0.64, 1.17, 1.22),
      full('g', -2.365, -2.36, 0.64, 1.22, 1.6),
      // Mud guards behind the wheels
      sym('k', 0.84, 0.86, 0.66, 0.84, 0.3, 0.6), sym('k', -1.84, -1.82, 0.66, 0.84, 0.3, 0.6))},
    ix: {dash: '#3b3a37', trim: '#55524c', hoodY: 0.65, wheel: 4, cluster: 'pod', upright: true},
    // The smooth body: rounder than the old ones (a softer shoulder, a nose that rounds into the fenders), charcoal flares
    // stepping out round both openings, the raked windshield, a long flat roof with its rack, the upright tailgate;
    // lamps, grille, seams and moldings as patches; the two-tone bumpers, mirrors, rack and the underbody as parts;
    // six-spoke alloys
    smooth: {
      W: 0.9, nose: [1.95, 2.1, 3.2], tail: [-2.26, -2.33, 5], arch: [0.5, 0.4], track: 0.7625,
      wv: [[-2.33, 0.939], [-1.9, 0.939], [-1.84, 1], [-0.84, 1], [-0.78, 0.939], [0.78, 0.939], [0.84, 1], [1.84, 1], [1.9, 0.939], [2.1, 0.939]],
      fender: {z: 0.97, in: [[-1.9, 0], [-1.84, 0.055], [-0.84, 0.055], [-0.78, 0], [0.78, 0], [0.84, 0.055], [1.84, 0.055], [1.9, 0]]},
      zs: [[-2.33, 1.16], [-2.27, 1.17], [0.56, 1.17], [0.62, 1.163], [0.7, 1.1], [0.8, 1.095], [1.7, 1.085], [1.95, 1.06], [2.05, 1.03], [2.1, 0.99]],
      cr: [[-2.33, 0], [-2.22, 0.008], [0.6, 0.008], [0.75, 0.018], [1.85, 0.018], [2.1, 0]],
      zb: [[-2.33, 0.58], [-2.2, 0.56], [-0.95, 0.56], [-0.86, 0.5], [0.62, 0.5], [0.72, 0.52], [1.8, 0.52], [2.1, 0.56]],
      rt: [[-2.33, 0.06], [0.6, 0.06], [0.72, 0.08], [2.1, 0.08]], rb: 0.05, bulge: 0.02,
      gh: {
        zr: [[-2.3, 1.69], [-2.26, 1.708], [-0.1, 1.712], [0.02, 1.7], [0.1, 1.65], [0.36, 1.4], [0.64, 1.155]],
        Wb: 0.8, Wt: [[-2.3, 0.73], [-0.1, 0.735], [0.3, 0.71], [0.64, 0.71]],
        ws: [0.07, 0.04], side: [0.58, -2.02, 0.05, 1.2], pillars: [[-0.55, -0.47, 'trim'], [-1.3, -1.22, 'trim']],
        back: {win: [1.22, 1.6], inset: 0.18}, belt: 0.75, edge: 1},
      decals: [
        // The face: the slatted grille with its chrome top and a plain badge, the big headlamps, the amber corner lamps
        ['nose', -0.44, 0.44, 0.84, 1.02, 'trim'], ['nose', -0.45, 0.45, 1.02, 1.04, 'chrome'],
        ['nose', -0.43, 0.43, 0.88, 0.89, 'seam', {off: 0.005}], ['nose', -0.43, 0.43, 0.92, 0.93, 'seam', {off: 0.005}], ['nose', -0.43, 0.43, 0.96, 0.97, 'seam', {off: 0.005}],
        ['nose', 0.45, 0.74, 0.85, 1.035, 'trim'], ['nose', 0.46, 0.73, 0.87, 1.025, 'lens', {lens: 1, off: 0.006}], ['nose', 0.74, 0.98, 0.86, 1.02, 'amber'],
        ...flareRing(1.3375), ...flareRing(-1.3375),
        // Door shut lines (the rear door's runs down round the opening), the molding, the rocker's charcoal edge, handles
        ['side', 0.615, 0.621, 0.52, 1.16, 'seam'], ['side', -0.49, -0.484, 0.51, 1.16, 'seam'], ['side', -0.53, -0.524, 0.51, 1.16, 'seam'],
        ['side', -1.22, -1.214, 0.92, 1.16, 'seam'], ['side', -0.86, -0.854, 0.51, 0.92, 'seam'],
        ['side', -0.84, 0.6, 0.74, 0.79, 'trim', {off: 0.004}], ['side', -0.84, 0.6, 0.5, 0.56, '#4b4d50'],
        ['side', 0.04, 0.17, 1.05, 1.08, 'trim', {off: 0.004}], ['side', -0.98, -0.85, 1.05, 1.08, 'trim', {off: 0.004}],
        ['top', 0.68, 0.7, -0.76, 0.76, 'seam'], ['top', 0.56, 0.66, -0.72, 0.72, 'trim'],
        // The back: the tall tail lamps wrapping onto the sides, reversing lamps, the tailgate's edges, the plate in its
        // dark garnish, the handle
        ['tail', 0.66, 0.92, 0.96, 1.16, 'red'], ['tail', 0.66, 0.92, 0.88, 0.96, 'clear'], ['tail', 0.66, 0.92, 0.72, 0.88, 'red'],
        ['tail', 0.62, 0.64, 0.6, 1.16, 'seam']],
      parts: [
        // The bumpers: painted tops, charcoal lower faces, the fog lamps, the rear step
        ['round', 2.06, 2.17, -0.84, 0.84, 0.6, 0.76, 'paint', {rr: 0.04}], ['round', 2.06, 2.19, -0.82, 0.82, 0.42, 0.6, '#4b4d50', {rr: 0.03}],
        ['box', 2.18, 2.196, 0.52, 0.7, 0.48, 0.56, 'lens', {lens: 1}],
        ['round', -2.37, -2.26, -0.84, 0.84, 0.48, 0.66, '#4b4d50', {rr: 0.03}], ['box', -2.3725, -2.3, -0.2, 0.2, 0.48, 0.66, '#4b4d50', {one: true}],
        // The badge, the plate in its dark garnish and the tailgate handle (parts: the blunt ends stretch patches near the middle)
        ['box', 2.09, 2.11, -0.06, 0.06, 0.91, 0.97, 'chrome', {one: true}], ['box', -2.342, -2.326, -0.18, 0.18, 0.86, 1.02, 'trim', {one: true}],
        ['box', -2.35, -2.342, -0.15, 0.15, 0.88, 1.0, 'plate', {one: true}], ['box', -2.342, -2.326, -0.13, 0.13, 1.06, 1.1, 'trim', {one: true}],
        // Mirrors, the roof rack's rails and cross bars
        ['round', 0.48, 0.62, 0.86, 1.02, 1.2, 1.36, 'trim', {rr: 0.03}], ['box', 0.54, 0.62, 0.8, 0.87, 1.17, 1.22, 'trim'],
        ['round', -2.05, -0.1, 0.62, 0.68, 1.712, 1.745, 'trim', {rr: 0.012}], ['box', -2.05, -1.95, 0.62, 0.68, 1.7, 1.712, 'trim'], ['box', -0.2, -0.1, 0.62, 0.68, 1.7, 1.712, 'trim'],
        ['round', -0.4, -0.34, -0.66, 0.66, 1.735, 1.76, 'trim', {rr: 0.01, one: true}], ['round', -1.7, -1.64, -0.66, 0.66, 1.735, 1.76, 'trim', {rr: 0.01, one: true}],
        // Underneath: the frame, the front differential, the rear axle and its coils, skid plate, spare and tailpipe
        ['box', -2.25, 2.04, 0.38, 0.46, 0.46, 0.56, 'under'], ['round', 1.22, 1.46, -0.2, 0.26, 0.26, 0.46, 'under', {rr: 0.06, one: true}],
        ['cyl', 1.29, 1.39, -0.63, 0.63, 0.34, 0.42, 'under', {axis: 'v', one: true}], ['cyl', -1.41, -1.27, -0.63, 0.63, 0.32, 0.42, 'under', {axis: 'v', one: true}],
        ['round', -1.45, -1.21, -0.17, 0.23, 0.23, 0.48, 'under', {rr: 0.08, one: true}], ['cyl', -1.42, -1.26, 0.48, 0.58, 0.42, 0.56, 'under', {axis: 'z'}],
        ['box', 1.55, 2.06, -0.46, 0.46, 0.29, 0.31, 'under', {one: true}], ['cyl', -2.25, -1.52, -0.37, 0.37, 0.33, 0.55, 'tire', {axis: 'z', one: true}],
        ['cyl', -2.37, -2.14, -0.56, -0.5, 0.38, 0.44, 'chrome', {axis: 'u'}],
        ['box', 0.84, 0.855, 0.66, 0.84, 0.3, 0.6, 'rubber'], ['box', -1.84, -1.825, 0.66, 0.84, 0.3, 0.6, 'rubber']],
      wheel: {style: 'alloy', spokes: 6, hub: '#c3c5c1'}
    }
  },
  roster: {tier: 1, name: 'Toyota 4Runner SR5 3.4', price: 4800, years: [1996, 2002]},
  family: 'Toyota 4Runner', gen: '3rd gen N180 (1996-2002)',
  engine: ['Toyota 5VZ-FE 3.4 V6', 185], maker: 'toyota', engineCost: 2000,
  swaps: ['runner92', 'ls1'], swapInto: ['pickup'],
  sound: ['v6', {lope: 0.08, gain: 1.05}], esl: 'v6',
  autoBox: {gears: [2.804, 1.531, 1.0, 0.705], rev: 2.393, name: 'A340F four-speed automatic'},
  safety: 'abs',
  suv: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.runner99.cab3d = {parts: CARS.runner99.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.24, 0.62, -0.8, 0.8, 1.17, 1.665]])};
}
