// The 1983-84 GTI, the Mk1 hot hatch as Westmoreland built it for America (sold there as the Rabbit GTI): the 1.8 eight
// valve on Bosch CIS injection, a close-ratio five-speed, firmer springs, 185/60HR14 tires on 14-inch alloys. The Rabbit's
// two-door body with the US face (rectangular headlamps in a black grille band, now with a thin red stripe round it,
// big black bumpers with the turn lamps in their ends) plus a deep black air dam, black wheel-arch flares and black
// trim everywhere. Its real size: 3.945 m long, 1.63 m wide over the flares, 1.40 m high, 2.40 m between the axles,
// a 1.40 m front track.
CARS.gti84 = rosterCar('gti84', {
  fuel: 'mech',   // mechanical injection (Bosch CIS, or the diesel's injection pump): no ECU either
  short: 'Golf GTI', year: 1984, drive: 'front', mass: 850, r: 0.28, fd: 3.67, gears: [3.45, 2.12, 1.44, 1.13, 0.91], rev: 3.17,
  hp: 90, hpRpm: 5500, peakTq: 142, tqPeak: 3250, idle: 850, redline: 6300, gaugeMax: 7000, wb: 2.4, front: 0.62, cyl: 4, inertia: 4.5,
  grip: [0.955, 0.955], eyeH: 1.15, eyeHor: 0.45, paint: '#e0d9c4', gate: 'l5', frontDriveShare: 0.5,
  engine: '1.8 eight valve: 90 hp at 5,500 rpm, 142 Nm at 3,250 rpm', note: 'Tiny and light. The original hot hatch',
  blurb: 'A 1984 Golf GTI: the boxy original hot hatch, red trim round the grille and barely 900 kilos to carry. Wring its neck and it will dance.',
  dims: {len: 3.945, wid: 1.63, hgt: 1.4},
  shape: {track: 0.7, tw: 0.0925, hub: '#c4c5c0', axles: [-1.2, 1.2], parts: parts(
    // The big US bumper, all black (a middle and two corners), the amber turn lamps in its ends, end caps wrapping back
    // to the flares; the GTI's deep air dam under it
    [['k', 1.935, 2.045, -0.5, 0.5, 0.3, 0.52]], sym('k', 1.935, 2.03, 0.5, 0.77, 0.3, 0.52), sym('k', 1.78, 1.935, 0.75, 0.805, 0.31, 0.5),
    full('k', 2.045, 2.05, 0.46, 0.405, 0.43), sym('am', 2.03, 2.04, 0.56, 0.72, 0.39, 0.46),
    full('k', 1.76, 1.97, 0.72, 0.16, 0.3), full('k', 1.97, 1.99, 0.5, 0.2, 0.26),
    // The face: the black grille band right across with the rectangular headlamps, the thin red stripe round it, the
    // round badge in the middle and the little GTI badge on the right; the painted valance under it
    nose(1.52, 1.925, 0.8, 0.3, 0.77, 0.48),
    full('k', 1.925, 1.935, 0.765, 0.52, 0.745),
    full('dr', 1.935, 1.938, 0.765, 0.737, 0.745), full('dr', 1.935, 1.938, 0.765, 0.52, 0.528),
    full('k', 1.935, 1.938, 0.46, 0.6, 0.61), full('k', 1.935, 1.938, 0.46, 0.655, 0.665),                 // grille bars
    sym('hl', 1.935, 1.945, 0.5, 0.7, 0.56, 0.705), full('c', 1.938, 1.948, 0.05, 0.6, 0.67),
    [['dr', 1.938, 1.943, 0.26, 0.4, 0.57, 0.6]],
    sym('am', 1.66, 1.76, 0.8, 0.807, 0.55, 0.6),                                                           // side markers
    // The flat hood rising gently to the black cowl, over the fenders; black wheel wells
    full('p', 1.2, 1.52, 0.805, 0.6, 0.8), full('p', 0.9, 1.2, 0.805, 0.6, 0.835), full('k', 0.86, 0.97, 0.74, 0.835, 0.86),
    full('k', 1.2, 1.205, 0.6, 0.8, 0.803),                                                                 // hood shut line
    full('k', 0.92, 1.5, 0.6, 0.22, 0.6),
    // The black flares round both openings: the lip over the tire, rounded corners, legs down to the sill
    sym('k', 0.9, 1.52, 0.8, 0.815, 0.57, 0.625), sym('k', 0.9, 0.98, 0.8, 0.815, 0.5, 0.57), sym('k', 1.44, 1.52, 0.8, 0.815, 0.5, 0.57),
    sym('k', 0.89, 0.92, 0.8, 0.815, 0.27, 0.5), sym('k', 1.48, 1.52, 0.8, 0.815, 0.3, 0.5),
    sym('k', -1.52, -0.9, 0.8, 0.815, 0.57, 0.625), sym('k', -0.98, -0.9, 0.8, 0.815, 0.5, 0.57), sym('k', -1.52, -1.44, 0.8, 0.815, 0.5, 0.57),
    sym('k', -0.92, -0.89, 0.8, 0.815, 0.27, 0.5), sym('k', -1.52, -1.48, 0.8, 0.815, 0.33, 0.5),
    // The long door over a black sill, the rear quarter over its wheel, and the tail (a middle and two sides)
    full('p', -0.92, 0.9, 0.805, 0.24, 0.88), sym('k', -0.89, 0.89, 0.79, 0.81, 0.22, 0.31),
    full('p', -1.52, -0.92, 0.805, 0.6, 0.9), full('k', -1.5, -0.92, 0.6, 0.22, 0.6),
    [['p', -1.79, -1.52, -0.4, 0.4, 0.27, 0.92]], sym('p', -1.79, -1.52, 0.4, 0.8, 0.27, 0.92),
    // Door shut lines, the flush handles, the black side molding, the red stripe along the sill's top edge
    sym('ks', 0.86, 0.866, 0.805, 0.809, 0.31, 0.875), sym('ks', -0.336, -0.33, 0.805, 0.809, 0.31, 0.875),
    sym('ks', -0.3, -0.18, 0.805, 0.812, 0.79, 0.815),
    sym('ks', 1.52, 1.8, 0.805, 0.811, 0.53, 0.565), sym('ks', -0.92, 0.92, 0.805, 0.811, 0.53, 0.565), sym('ks', -1.78, -1.52, 0.805, 0.811, 0.53, 0.565),
    sym('dr', -0.89, 0.89, 0.81, 0.814, 0.31, 0.318),
    // Black mirrors on the door corners
    sym('k', 0.68, 0.8, 0.805, 0.92, 0.89, 0.98), sym('k', 0.72, 0.78, 0.75, 0.805, 0.875, 0.905),
    // The greenhouse, narrower than the body: the windshield raked in steps, the side glass and the roof with black
    // drip rails; the black B-pillar between the door glass and the quarter window
    full('g', -1.3, 0.8, 0.75, 0.88, 1.03), full('g', -1.22, 0.6, 0.72, 1.03, 1.18), full('g', -1.12, 0.4, 0.69, 1.18, 1.33),
    full('r', -1.45, 0.4, 0.64, 1.33, 1.4), sym('rk', -1.4, 0.38, 0.64, 0.652, 1.315, 1.34),
    sym('rk', -0.36, -0.3, 0.745, 0.755, 0.88, 1.03), sym('rk', -0.36, -0.3, 0.715, 0.725, 1.03, 1.18), sym('rk', -0.36, -0.3, 0.685, 0.695, 1.18, 1.33),
    // The hatch glass between the wide C-pillars, sloping down to the tail in steps, its wiper
    full('g', -1.71, -1.3, 0.55, 0.92, 1.03), full('g', -1.61, -1.22, 0.55, 1.03, 1.18), full('g', -1.5, -1.12, 0.53, 1.18, 1.33),
    sym('r', -1.71, -1.3, 0.55, 0.75, 0.92, 1.03), sym('r', -1.61, -1.22, 0.55, 0.72, 1.03, 1.18), sym('r', -1.5, -1.12, 0.53, 0.69, 1.18, 1.33),
    full('k', -1.73, -1.7, 0.03, 0.95, 0.975),
    // The tail: the wide lamps in the panel under the hatch (red, the reversing lamp low on the inboard end), the plate
    // in a black recess between them, red reflectors on the quarters, a small GTI badge on the hatch
    sym('tl', -1.8, -1.79, 0.52, 0.77, 0.56, 0.8), sym('tl', -1.8, -1.79, 0.44, 0.52, 0.68, 0.8), sym('w', -1.8, -1.79, 0.44, 0.52, 0.56, 0.68),
    full('k', -1.795, -1.79, 0.2, 0.575, 0.78), full('w', -1.8, -1.795, 0.153, 0.6, 0.752),
    sym('tr', -1.72, -1.64, 0.8, 0.806, 0.6, 0.64), [['dr', -1.795, -1.79, -0.42, -0.3, 0.84, 0.87]],
    // The rear bumper the same way, and the tailpipe on the right
    [['k', -1.905, -1.79, -0.5, 0.5, 0.33, 0.53]], sym('k', -1.895, -1.79, 0.5, 0.77, 0.33, 0.53), sym('k', -1.79, -1.64, 0.75, 0.805, 0.34, 0.51),
    full('k', -1.91, -1.905, 0.46, 0.415, 0.44),
    [['c', -1.915, -1.78, 0.3, 0.39, 0.21, 0.28]])},
  ix: {dash: '#1a1a1a', trim: '#2a2a2a', hoodY: 0.655, wheel: 4, cluster: 'box', upright: true},
  // The smooth body: the Rabbit's crisp Giugiaro box (a flat hood, a blunt nose and tail, a flat roof, the long door
  // glass and quarter window, the wide C-pillar running down to the hatch glass), with the GTI's black: flares stepping
  // round both openings, the sills, the deep air dam, the all-black bumpers; the red stripe round the grille and along
  // the sills. Lamps, grille, moldings and seams are patches; bumpers, air dam, mirrors and tailpipe are parts; alloys.
  smooth: {
    W: 0.805, nose: [1.72, 1.935, 4.2], tail: [-1.66, -1.8, 4.5], arch: [0.335, 0.27], bulge: 0.025,
    zs: [[-1.8, 0.86], [-1.76, 0.915], [-1.66, 0.925], [-1.3, 0.905], [-0.92, 0.89], [0.0, 0.88], [0.86, 0.878], [0.92, 0.845],
      [1.2, 0.822], [1.5, 0.798], [1.85, 0.775], [1.935, 0.745]],
    cr: [[-1.8, 0], [-1.7, 0.006], [0.86, 0.0], [0.95, 0.012], [1.8, 0.01], [1.935, 0]],
    zb: [[-1.8, 0.29], [-1.74, 0.26], [-1.5, 0.24], [1.5, 0.235], [1.85, 0.25], [1.935, 0.3]],
    rt: [[-1.8, 0.05], [-1.6, 0.04], [-1.3, 0.03], [0.9, 0.03], [1.2, 0.04], [1.935, 0.045]], rb: 0.04,
    gh: {
      zr: [[-1.76, 0.925], [-1.72, 0.95], [-1.64, 1.05], [-1.55, 1.18], [-1.47, 1.29], [-1.4, 1.355], [-1.25, 1.39], [-0.6, 1.4], [0.1, 1.4],
        [0.28, 1.39], [0.38, 1.35], [0.52, 1.24], [0.66, 1.12], [0.8, 0.995], [0.9, 0.9], [0.93, 0.88]],
      Wb: [[-1.76, 0.64], [-1.6, 0.72], [-1.2, 0.755], [0.6, 0.755], [0.93, 0.72]],
      Wt: [[-1.76, 0.52], [-1.5, 0.6], [-1.1, 0.635], [0.2, 0.64], [0.93, 0.6]],
      ws: [0.36, 0.33], rw: [-1.37, -1.4], side: [0.86, -1.3, 0.42, 0.9], pillars: [[-0.36, -0.3, 'trim']], seal: 0.03},
    decals: [
      ['nose', -0.765, 0.765, 0.52, 0.745, 'trim'],                                                                  // the grille band
      ['nose', -0.765, 0.765, 0.737, 0.745, 'flag', {off: 0.004}], ['nose', -0.765, 0.765, 0.52, 0.528, 'flag', {off: 0.004}],   // its red stripe
      ['nose', -0.46, 0.46, 0.6, 0.61, 'seam', {off: 0.004}], ['nose', -0.46, 0.46, 0.655, 0.665, 'seam', {off: 0.004}],
      ['nose', 0.5, 0.7, 0.56, 0.705, 'lens', {lens: 1, off: 0.005}], ['nose', -0.05, 0.05, 0.6, 0.67, 'chrome', {off: 0.006, one: 1}],
      ['nose', 0.26, 0.4, 0.57, 0.6, 'flag', {off: 0.006, one: 1}],                                                 // the GTI badge
      ['side', 1.66, 1.76, 0.55, 0.6, 'amber'], ['side', -1.72, -1.64, 0.6, 0.64, 'dred'],                          // side markers
      ['side', 1.56, 1.9, 0.53, 0.565, 'trim', {off: 0.004}], ['side', -0.86, 0.86, 0.53, 0.565, 'trim', {off: 0.004}],
      ['side', -1.8, -1.56, 0.53, 0.565, 'trim', {off: 0.004}],                                                     // the side molding
      ['side', 0.86, 0.866, 0.31, 0.875, 'seam'], ['side', -0.336, -0.33, 0.31, 0.875, 'seam'],                    // door shut lines
      ['side', -0.3, -0.18, 0.79, 0.815, 'trim', {off: 0.004}],                                                     // door handles
      ['side', -0.89, 0.89, 0.24, 0.31, 'trim', {off: 0.006}], ['side', -0.89, 0.89, 0.31, 0.318, 'flag', {off: 0.006}],   // the black sills, red stripe
      // The black flares, short patches stepping round each opening (out from the arch's 0.335 m to 0.39 m)
      ...[1.2, -1.2].flatMap(a => Array.from({length: 16}, (_, k) => {
        const t0 = 0.12 + (Math.PI - 0.24) * k / 16, t1 = 0.12 + (Math.PI - 0.24) * (k + 1) / 16, us = [], zs = [];
        for (const t of [t0, t1]) for (const R of [0.33, 0.39]) { us.push(a + R * Math.cos(t)); zs.push(0.27 + R * Math.sin(t)); }
        return ['side', +Math.min(...us).toFixed(3), +Math.max(...us).toFixed(3), +(Math.min(...zs) - 0.01).toFixed(3), +Math.max(...zs).toFixed(3), 'trim', {off: 0.01}];
      })),
      ['top', 1.2, 1.205, -0.6, 0.6, 'seam'], ['top', 0.93, 1.93, 0.6, 0.606, 'seam'], ['top', 0.86, 0.95, -0.74, 0.74, 'trim'],   // hood shut lines, cowl
      ['tail', 0.52, 0.77, 0.56, 0.8, 'red'], ['tail', 0.44, 0.52, 0.68, 0.8, 'red'], ['tail', 0.44, 0.52, 0.56, 0.68, 'clear'],
      ['tail', -0.2, 0.2, 0.575, 0.78, 'trim'], ['tail', -0.153, 0.153, 0.6, 0.752, 'plate', {off: 0.005}],
      ['tail', -0.42, -0.3, 0.84, 0.87, 'flag', {off: 0.005, one: 1}],                                              // the GTI badge
      ['tail', -0.8, 0.8, 0.915, 0.921, 'seam']],                                                                   // the hatch's bottom edge
    parts: [
      ['round', 1.935, 2.045, -0.77, 0.77, 0.3, 0.52, 'trim', {rr: 0.035}], ['round', 1.78, 1.96, 0.74, 0.805, 0.31, 0.5, 'trim', {rr: 0.03}],
      ['box', 2.025, 2.042, 0.56, 0.72, 0.39, 0.46, 'amber'],
      ['round', 1.76, 1.97, -0.72, 0.72, 0.16, 0.31, 'trim', {rr: 0.025}], ['box', 1.96, 1.99, -0.5, 0.5, 0.2, 0.26, 'trim'],   // bumper, air dam
      ['round', -1.905, -1.79, -0.77, 0.77, 0.33, 0.53, 'trim', {rr: 0.035}], ['round', -1.81, -1.64, 0.74, 0.805, 0.34, 0.51, 'trim', {rr: 0.03}],
      ['round', 0.68, 0.8, 0.8, 0.92, 0.89, 0.98, 'trim', {rr: 0.03}], ['box', 0.72, 0.78, 0.74, 0.81, 0.875, 0.905, 'trim'],   // the mirrors
      ['round', -1.745, -1.715, -0.03, 0.03, 0.93, 0.975, 'trim', {rr: 0.01, one: 1}],                              // the wiper's boss
      ['cyl', -1.915, -1.78, 0.3, 0.39, 0.21, 0.28, 'chrome', {one: 1}]],                                           // the tailpipe
    wheel: {style: 'alloy', spokes: 6, hub: '#c4c5c0'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.gti84.cab3d = {parts: CARS.gti84.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.12, 0.9, -0.75, 0.75, 0.88, 1.33]])};
