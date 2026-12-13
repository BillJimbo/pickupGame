// Volkswagen Beetle, three generations: the air-cooled original (a 1967 with the 1500), the 1998-2010 New Beetle on
// Golf parts, and the 2012-2019 A5 Beetle with the 2.0 TSI
// The 1967 Type 1 as sold in America: 4.07 m long over the bumpers, 1.54 wide over the fenders, 1.50 high, 2.40 m
// between the axles, 1.31 m front and 1.35 m rear track, 5.60-15 bias-ply tires on slotted steel wheels with chrome
// caps. The separate front and rear fenders and the running boards between them, the upright sealed-beam headlamps on
// the front fenders, bullet turn signals on the fender tops, the domed roof, the flat upright windshield, the bigger
// 1965-on side and rear windows, cooling louvers under the rear window, the short 1967 engine lid with the plate and
// its lamp, the small tail lamps on the rear fenders, the blade bumpers with the US overrider bars and the twin tailpipes
(() => {
  // The box model. Front overhang 0.80 m to the bumper bar, rear 0.87; fenders 1.54 wide, the body 1.38 at the doors
  const P = parts(
    // The face: the blade bumper with its ends wrapping back, the US overriders and the bar between them, the apron
    // under the front lid with the two horn grilles, the round badge on the lid
    full('c', 1.94, 1.98, 0.62, 0.38, 0.48), sym('c', 1.84, 1.94, 0.6, 0.66, 0.38, 0.48),
    sym('c', 1.93, 1.995, 0.3, 0.35, 0.33, 0.6), full('c', 1.985, 2.0, 0.35, 0.555, 0.58),
    full('p', 1.76, 1.9, 0.5, 0.33, 0.56), sym('c', 1.9, 1.906, 0.2, 0.34, 0.48, 0.525), full('c', 1.88, 1.887, 0.045, 0.565, 0.645),
    // The front lid, curving down from the cowl to the nose in steps
    full('p', 1.76, 1.88, 0.44, 0.52, 0.66), full('p', 1.6, 1.76, 0.48, 0.52, 0.75), full('p', 1.38, 1.6, 0.52, 0.52, 0.81),
    full('p', 1.06, 1.38, 0.55, 0.52, 0.85), full('p', 0.72, 1.06, 0.6, 0.52, 0.88),
    // The front fenders, separate from the body: the crown over the open arch, the headlamp pods standing up at their
    // fronts with the sealed beams in chrome rings, the fender running down ahead of the wheel to the bumper and sweeping
    // down behind it to the running board; black wheel wells, the bullet turn signals on top
    sym('p', 0.84, 1.56, 0.5, 0.77, 0.67, 0.82), sym('p', 0.84, 0.92, 0.56, 0.77, 0.48, 0.67), sym('p', 1.48, 1.56, 0.56, 0.77, 0.48, 0.67),
    sym('p', 1.56, 1.72, 0.5, 0.77, 0.4, 0.82), sym('p', 1.72, 1.9, 0.5, 0.74, 0.42, 0.7),
    sym('p', 1.6, 1.8, 0.52, 0.71, 0.7, 0.87), sym('c', 1.8, 1.808, 0.52, 0.71, 0.68, 0.87), sym('hl', 1.808, 1.816, 0.535, 0.695, 0.695, 0.855),
    sym('p', 0.76, 0.84, 0.5, 0.77, 0.45, 0.78), sym('p', 0.66, 0.76, 0.58, 0.76, 0.31, 0.6),
    sym('k', 0.86, 1.54, 0.42, 0.585, 0.3, 0.67),
    sym('c', 1.46, 1.6, 0.605, 0.655, 0.82, 0.86), sym('am', 1.6, 1.612, 0.61, 0.65, 0.825, 0.855),
    // The body: doors and quarters, the door shut lines, the push-button handles, the belt molding, the running boards
    // with their chrome edges
    full('p', -0.84, 0.72, 0.69, 0.33, 0.88), full('p', -1.2, -0.84, 0.58, 0.33, 0.8), full('p', -1.2, -0.84, 0.69, 0.8, 0.88),
    sym('ks', 0.66, 0.665, 0.69, 0.692, 0.35, 0.87), sym('ks', -0.42, -0.415, 0.69, 0.692, 0.35, 0.87),
    sym('c', -0.36, -0.24, 0.69, 0.705, 0.8, 0.822), sym('c', -1.05, 0.66, 0.69, 0.697, 0.84, 0.85),
    sym('k', -0.66, 0.68, 0.6, 0.745, 0.27, 0.31), sym('c', -0.66, 0.68, 0.745, 0.75, 0.275, 0.305),
    // The driver's mirror on the door hinge (left only, as delivered)
    [['c', 0.53, 0.6, -0.83, -0.69, 0.88, 0.96]],
    // The rear fenders over their open arches, sloping away behind to the tail lamps; black wells
    sym('p', -1.56, -0.84, 0.5, 0.77, 0.67, 0.83), sym('p', -0.92, -0.84, 0.56, 0.77, 0.48, 0.67), sym('p', -1.56, -1.48, 0.56, 0.77, 0.48, 0.67),
    sym('p', -0.84, -0.76, 0.5, 0.77, 0.45, 0.78), sym('p', -0.76, -0.66, 0.58, 0.76, 0.31, 0.6),
    sym('p', -1.76, -1.56, 0.5, 0.77, 0.4, 0.8), sym('p', -1.96, -1.76, 0.5, 0.74, 0.42, 0.72),
    sym('k', -1.54, -0.86, 0.42, 0.585, 0.3, 0.67),
    // The small 1962-67 tail lamps on the fenders' backs, the reversing lamps under them
    sym('c', -1.9, -1.78, 0.58, 0.67, 0.72, 0.86), sym('tl', -1.915, -1.9, 0.59, 0.66, 0.765, 0.85), sym('w', -1.915, -1.9, 0.6, 0.65, 0.732, 0.76),
    // The engine compartment and the short lid falling in steps to the tail, the cooling louvers under the rear window,
    // the plate lamp and plate, the apron, the big muffler and the twin tailpipes
    full('p', -1.3, -1.2, 0.58, 0.4, 0.99), full('p', -1.5, -1.3, 0.52, 0.4, 0.94), full('p', -1.7, -1.5, 0.49, 0.4, 0.85),
    full('p', -1.86, -1.7, 0.47, 0.4, 0.74), full('p', -1.97, -1.86, 0.44, 0.38, 0.62),
    full('k', -1.305, -1.3, 0.4, 0.955, 0.985),
    full('c', -1.99, -1.9, 0.1, 0.6, 0.65), full('w', -1.975, -1.97, 0.16, 0.48, 0.6),
    full('p', -2.0, -1.97, 0.46, 0.33, 0.47), full('k', -1.98, -1.8, 0.5, 0.22, 0.37), sym('c', -2.04, -1.9, 0.21, 0.27, 0.25, 0.31),
    // The rear bumper: the blade, its ends, the overriders and their bar
    full('c', -2.03, -1.99, 0.62, 0.38, 0.48), sym('c', -2.03, -1.93, 0.6, 0.66, 0.38, 0.48),
    sym('c', -2.06, -1.98, 0.3, 0.35, 0.33, 0.6), full('c', -2.07, -2.055, 0.35, 0.555, 0.58),
    // The greenhouse, narrowing as it rises: the flat upright windshield and the side glass in three steps with the
    // A-pillars and the B-pillars, the domed roof; at the back the sail panels with the small
    // rear window in them
    full('g', -1.08, 0.72, 0.64, 0.88, 1.03), full('g', -1.0, 0.63, 0.61, 1.03, 1.18), full('g', -0.9, 0.54, 0.57, 1.18, 1.33),
    sym('r', 0.62, 0.72, 0.625, 0.65, 0.88, 1.03), sym('r', 0.53, 0.63, 0.595, 0.62, 1.03, 1.18), sym('r', 0.44, 0.54, 0.555, 0.58, 1.18, 1.33),
    sym('r', -0.44, -0.37, 0.635, 0.648, 0.88, 1.03), sym('r', -0.44, -0.37, 0.605, 0.618, 1.03, 1.18), sym('r', -0.44, -0.37, 0.565, 0.578, 1.18, 1.33),
    full('r', -0.92, 0.5, 0.54, 1.33, 1.42), full('r', -0.72, 0.3, 0.45, 1.42, 1.47), full('r', -0.48, 0.08, 0.3, 1.47, 1.5),
    full('r', -1.2, -1.08, 0.62, 0.88, 1.02), full('r', -1.12, -1.0, 0.6, 1.02, 1.18), full('r', -1.02, -0.9, 0.56, 1.18, 1.33),
    full('g', -1.125, -1.12, 0.35, 1.04, 1.18), full('g', -1.025, -1.02, 0.36, 1.18, 1.31));
  CARS.beetle67 = rosterCar('beetle67', {
    fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
    short: 'Beetle', year: 1967, drive: 'rear', rearEngine: true, mass: 840, r: 0.3, fd: 4.125, gears: [3.8, 2.06, 1.32, 0.89], rev: 3.88, gate: 'p4',
    hp: 40, hpRpm: 4000, peakTq: 90, tqPeak: 2600, idle: 850, redline: 4500, gaugeMax: 6000, wb: 2.4, front: 0.42, cyl: 4, inertia: 3,
    grip: [0.77, 0.77], balance: 0.8, rearStiff: 1.2, eyeH: 1.15, eyeHor: 0.46, paint: '#6fa3c7', lowFrac: 0.72, cgH: 0.55, dragMul: 2.0, aircooled: true,
    engine: '1500 air-cooled flat four: 44 hp DIN at 4,000 rpm (53 hp gross at 4,200), 98 Nm at 2,600 rpm', note: 'Slow, noisy, tail-heavy and impossible not to love. Lift mid-corner and it bites',
    blurb: 'A 1967 Beetle, the one-year-only design: the new 1500 with its 12-volt electrics, the engine clattering behind you and a four-speed on a long wobbly stick.',
    dims: {len: 4.07, wid: 1.54, hgt: 1.5},
    shape: {track: 0.665, tw: 0.075, hub: '#c9c9c4', axles: [-1.2, 1.2], parts: P},
    // Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.5).concat([['g', -1.08, 0.72, -0.64, 0.64, 0.88, 1.33]])},
    // The painted metal dash, a single round speedometer, the fender humps and headlamp pods seen over the short lid
    ix: {dash: '#5f8fb2', trim: '#2a2a2c', hoodY: 0.66, wheel: 3, cluster: 'box', upright: true, humps: true},
    // The smooth body: a narrow tub with the front lid and the engine lid rounding down at the ends and the separate
    // fenders standing out from it (the loft's fender step makes the ledge, rounded blocks make the fender crowns and
    // the headlamp pods), the running boards between them, the domed greenhouse with the near-upright windshield and the
    // small rear window
    smooth: {
      W: 0.77, nose: [1.55, 1.95, 2.6], tail: [-1.55, -2.0, 2.4], arch: [0.37, 0.3], rt: [[-2.0, 0.14], [-1.2, 0.12], [-1.0, 0.06], [0.7, 0.06], [0.9, 0.12], [1.95, 0.14]],
      rb: 0.05, bulge: 0.03,
      zs: [[-2.0, 0.5], [-1.92, 0.62], [-1.8, 0.74], [-1.65, 0.84], [-1.5, 0.91], [-1.3, 0.965], [-1.18, 0.985], [-1.05, 0.9], [-0.9, 0.885],
        [0.72, 0.885], [0.85, 0.875], [1.06, 0.855], [1.3, 0.825], [1.5, 0.785], [1.65, 0.74], [1.78, 0.67], [1.88, 0.59], [1.95, 0.5]],
      zb: [[-2.0, 0.34], [-1.85, 0.36], [-1.6, 0.38], [-0.7, 0.29], [0.7, 0.29], [1.6, 0.4], [1.85, 0.36], [1.95, 0.36]],
      cr: [[-2.0, 0], [-1.85, 0.03], [-1.3, 0.03], [-1.18, 0], [0.72, 0], [0.85, 0.03], [1.85, 0.03], [1.95, 0]],
      fender: {z: [[-1.9, 0.62], [-1.55, 0.7], [-0.88, 0.7], [-0.78, 0.55], [-0.66, 0.33], [0.66, 0.33], [0.78, 0.55], [0.88, 0.7], [1.55, 0.7], [1.9, 0.62]],
        in: [[-2.0, 0.3], [-0.95, 0.27], [-0.72, 0.08], [0.72, 0.08], [0.95, 0.22], [1.4, 0.27], [1.95, 0.3]]},
      gh: {
        zr: [[-1.26, 0.97], [-1.18, 1.03], [-1.08, 1.13], [-0.98, 1.23], [-0.85, 1.33], [-0.65, 1.42], [-0.4, 1.475], [-0.15, 1.5], [0.1, 1.495],
          [0.3, 1.465], [0.44, 1.39], [0.52, 1.25], [0.6, 1.1], [0.67, 0.98], [0.73, 0.89]],
        Wb: [[-1.26, 0.5], [-1.1, 0.58], [-0.9, 0.64], [0.6, 0.645], [0.73, 0.62]], Wt: [[-1.26, 0.4], [-0.9, 0.46], [-0.4, 0.5], [0.3, 0.5], [0.73, 0.5]],
        belt: 0.42, ws: [0.43, 0.4], rw: [-0.95, -0.98], side: [0.7, -1.06, 0.55, 0.9], edge: 3,
        pillars: [[0.4, 0.42, 'chrome'], [-0.44, -0.37, 'paint']]},
      decals: [
        ['side', 0.66, 0.667, 0.36, 0.87, 'seam'], ['side', -0.42, -0.413, 0.36, 0.87, 'seam'],               // door shut lines
        ['side', -0.36, -0.24, 0.8, 0.822, 'chrome', {off: 0.006}], ['side', -1.05, 0.66, 0.84, 0.85, 'chrome', {off: 0.004}],   // handles, belt molding
        ['nose', 0.18, 0.32, 0.48, 0.525, 'chrome'], ['nose', -0.045, 0.045, 0.565, 0.645, 'chrome', {off: 0.005}],   // horn grilles, badge
        ['nose', -0.03, 0.03, 0.535, 0.555, 'chrome', {off: 0.006}],                                        // the lid handle
        ['top', 1.0, 1.84, -0.012, 0.012, 'chrome'],                                                          // the lid's center strip
        ['top', -1.29, -1.2, 0.08, 0.4, 'trim'],                                                              // cooling louvers
        ['top', -1.92, -1.33, 0.42, 0.428, 'seam'], ['top', -1.34, -1.333, -0.42, 0.42, 'seam'],              // the engine lid
        ['tail', -0.16, 0.16, 0.48, 0.6, 'plate'], ['tail', -0.07, 0.07, 0.665, 0.69, 'chrome']],
      parts: [
        // the fender crowns over the wheels, the fenders' fronts and tails, the headlamps in their pods
        ['round', 0.84, 1.8, 0.5, 0.775, 0.63, 0.8, 'paint', {rr: 0.12, zf: 0.875}], ['round', 1.5, 1.94, 0.48, 0.76, 0.4, 0.78, 'paint', {rr: 0.13}],
        ['round', 0.7, 0.98, 0.56, 0.77, 0.32, 0.7, 'paint', {rr: 0.09, zf: 0.78}],
        ['round', -1.62, -0.84, 0.5, 0.775, 0.63, 0.85, 'paint', {rr: 0.12}], ['round', -1.98, -1.48, 0.48, 0.76, 0.4, 0.68, 'paint', {rr: 0.13, zf: 0.84}],
        ['round', -0.98, -0.7, 0.56, 0.77, 0.32, 0.76, 'paint', {rr: 0.09, zf: 0.6}],
        ['cyl', 1.68, 1.81, 0.525, 0.715, 0.68, 0.87, 'chrome', {axis: 'u'}], ['cyl', 1.79, 1.818, 0.54, 0.7, 0.695, 0.855, 'lens', {axis: 'u', lens: 1}],
        ['round', 1.44, 1.6, 0.6, 0.66, 0.83, 0.875, 'chrome', {rr: 0.02, face: 'amber'}],                 // bullet turn signals
        ['round', -1.92, -1.78, 0.58, 0.67, 0.7, 0.86, 'chrome', {rr: 0.03}], ['box', -1.925, -1.9, 0.59, 0.66, 0.765, 0.85, 'red'],
        ['box', -1.925, -1.9, 0.6, 0.65, 0.732, 0.76, 'clear'],                                             // tail and reversing lamps
        ['box', -0.68, 0.7, 0.6, 0.75, 0.285, 0.33, 'rubber', {side: 'chrome'}],                            // running boards
        // the bumpers, overriders and bars
        ['round', 1.93, 1.99, -0.62, 0.62, 0.38, 0.48, 'chrome', {rr: 0.03}], ['round', 1.82, 1.95, 0.58, 0.665, 0.38, 0.48, 'chrome', {rr: 0.025}],
        ['round', 1.93, 1.995, 0.3, 0.35, 0.33, 0.6, 'chrome', {rr: 0.02}], ['cyl', 1.982, 2.0, -0.35, 0.35, 0.552, 0.583, 'chrome', {axis: 'v'}],
        ['round', -2.04, -1.98, -0.62, 0.62, 0.38, 0.48, 'chrome', {rr: 0.03}], ['round', -2.04, -1.9, 0.58, 0.665, 0.38, 0.48, 'chrome', {rr: 0.025}],
        ['round', -2.06, -1.98, 0.3, 0.35, 0.33, 0.6, 'chrome', {rr: 0.02}], ['cyl', -2.07, -2.052, -0.35, 0.35, 0.552, 0.583, 'chrome', {axis: 'v'}],
        // the plate lamp, the muffler and twin tailpipes, the wipers and the driver's mirror
        ['round', -1.99, -1.9, -0.1, 0.1, 0.6, 0.655, 'chrome', {rr: 0.02}],
        ['round', -1.98, -1.8, -0.5, 0.5, 0.22, 0.38, 'under', {rr: 0.06}], ['cyl', -2.04, -1.88, 0.21, 0.27, 0.25, 0.31, 'chrome', {axis: 'u'}],
        ['box', 0.7, 0.73, 0.06, 0.42, 0.885, 0.895, 'chrome'],
        ['cyl', 0.55, 0.58, -0.76, -0.68, 0.86, 0.89, 'chrome', {axis: 'v'}], ['round', 0.53, 0.6, -0.83, -0.74, 0.88, 0.96, 'chrome', {rr: 0.03}]],
      wheel: {style: 'steel', hub: '#b9bbb6'}}
  });
})();
