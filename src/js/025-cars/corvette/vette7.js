// The 2014 Corvette Stingray coupe (C7): front engine, the direct-injected LT1 6.2 V8 and the seven-speed manual with
// rev matching. 4.493 m long, 1.877 wide, 1.234 high, 2.710 m between the axles (about 1.02 m overhang in front, 0.77
// behind), 1.60 m track, 245/40R18 tires in front and 285/35R19 behind (the rolling radius is kept at 0.35). The C7's
// look: a low pointed nose with the wide black mouth, long angular headlamps swept back into the fenders, the vent in
// the hood, the gill behind each front wheel, a sharp crease along the doors rising into the intake on top of each rear
// fender, the removable roof panel, the big hatch glass, a short ducktail, square-cornered tail lamps in black frames
// and four tailpipes in the middle of the diffuser
CARS.vette7 = rosterCar('vette7', {
  short: 'Stingray (C7)', year: 2014, drive: 'rear', mass: 1500, r: 0.35, fd: 3.42, gears: [2.97, 2.07, 1.43, 1.0, 0.71, 0.57, 0.48], rev: 2.8, gate: 'l7',
  hp: 455, hpRpm: 6000, peakTq: 624, tqPeak: 4600, idle: 600, redline: 6600, gaugeMax: 8000, wb: 2.71, front: 0.5, cyl: 8, inertia: 3.6,
  grip: [1.185, 1.185], eyeH: 1.04, eyeHor: 0.43, paint: '#2e6aa8', lowFrac: 0.74, idleTq: 0.35, cam: {kind: 'vvt', name: 'VVT'},
  engine: 'LT1 6.2 V8: 455 hp at 6,000 rpm, 624 Nm at 4,600 rpm', note: 'A seven-speed manual. Seventh is for cruising at a hundred and fifty',
  blurb: 'A 2014 Corvette Stingray: sharp, angular, the direct-injected LT1 and a seven-speed manual.',
  dims: {len: 4.493, wid: 1.877, hgt: 1.234},
  shape: {track: 0.8, tw: 0.138, hub: '#8f9194', axles: [-1.355, 1.355], parts: parts(
    // The face: the black splitter, the wide mouth in the middle with a body-colored lip under it, the pointed nose over
    // it with a plain badge, the fascia's corners with the brake-cooling ducts
    full('k', 2.2, 2.36, 0.8, 0.12, 0.165),
    full('p', 2.24, 2.37, 0.6, 0.165, 0.21), full('k', 2.3, 2.378, 0.6, 0.21, 0.42), full('k', 2.29, 2.3, 0.56, 0.24, 0.4),
    full('p', 2.22, 2.375, 0.5, 0.42, 0.54), sym('p', 2.16, 2.34, 0.5, 0.6, 0.42, 0.53), full('c', 2.375, 2.38, 0.05, 0.46, 0.5),
    sym('p', 2.08, 2.3, 0.6, 0.84, 0.165, 0.52), sym('k', 2.3, 2.305, 0.64, 0.8, 0.22, 0.4),
    // The long angular headlamps on the corners, swept back up the fenders, each with its slim amber marker on the side
    sym('p', 1.95, 2.16, 0.5, 0.84, 0.52, 0.58), sym('hl', 2.16, 2.31, 0.5, 0.7, 0.53, 0.59), sym('hlt', 1.9, 2.2, 0.7, 0.87, 0.56, 0.63),
    sym('am', 1.84, 1.94, 0.905, 0.909, 0.5, 0.56),
    // The hood, rising in steps to the cowl between the raised fender crests, with the black vent across it
    full('p', 1.95, 2.22, 0.5, 0.52, 0.62), full('p', 1.76, 1.95, 0.6, 0.52, 0.68), full('p', 1.2, 1.76, 0.6, 0.52, 0.745),
    full('k', 1.48, 1.72, 0.34, 0.745, 0.751), full('p', 0.62, 1.2, 0.6, 0.52, 0.8), full('k', 0.62, 0.72, 0.74, 0.8, 0.86),
    full('p', 0.72, 0.9, 0.74, 0.8, 0.84),
    // The front fenders: ahead of the arch down to the sill, over the tire (the arch left open, the tire showing), the
    // crest rising above the hood's edge, and behind the arch with the black gill
    sym('p', 1.75, 2.08, 0.84, 0.905, 0.2, 0.6), sym('p', 1.72, 1.95, 0.6, 0.84, 0.2, 0.52),
    sym('p', 1.76, 1.95, 0.6, 0.905, 0.52, 0.7), sym('p', 0.935, 1.76, 0.6, 0.9385, 0.74, 0.8), sym('p', 0.62, 0.935, 0.6, 0.9385, 0.74, 0.84),
    sym('p', 1.72, 1.775, 0.84, 0.9385, 0.52, 0.74), sym('p', 0.935, 0.99, 0.84, 0.9385, 0.3, 0.74),
    sym('p', 0.62, 0.935, 0.84, 0.92, 0.22, 0.74), sym('k', 0.66, 0.9, 0.92, 0.924, 0.46, 0.66), sym('k', 0.62, 0.9, 0.92, 0.925, 0.36, 0.38),
    full('k', 0.95, 1.76, 0.655, 0.16, 0.72),
    // The doors, set in from the fenders, the sharp crease along them, the shut lines and the flush handle; the black
    // rockers under them
    full('p', -0.935, 0.62, 0.9, 0.24, 0.86), sym('p', -0.935, 0.62, 0.9, 0.91, 0.5, 0.54),
    sym('k', 0.6, 0.608, 0.9, 0.904, 0.26, 0.86), sym('k', -0.66, -0.652, 0.9, 0.904, 0.26, 0.86), sym('ks', -0.58, -0.46, 0.91, 0.914, 0.78, 0.8),
    sym('k', -0.94, 0.94, 0.84, 0.915, 0.12, 0.26),
    // The rear quarters: the haunch over the rear arch, the intake on top of it just behind the door, the black well
    full('p', -1.775, -0.935, 0.9385, 0.74, 0.9), sym('p', -0.99, -0.935, 0.84, 0.9385, 0.3, 0.74), sym('p', -1.775, -1.72, 0.84, 0.9385, 0.45, 0.74),
    sym('p', -1.3, -0.935, 0.66, 0.92, 0.9, 0.93), sym('k', -1.18, -0.95, 0.84, 0.92, 0.88, 0.935), sym('p', -1.775, -1.3, 0.66, 0.92, 0.9, 0.95),
    full('k', -1.76, -0.95, 0.655, 0.16, 0.74),
    // The tail: the body behind the rear wheels narrowing a little, the deck rising to the ducktail
    full('p', -2.1, -1.72, 0.9, 0.3, 0.95), full('p', -2.1, -1.75, 0.86, 0.95, 0.98), full('s', -2.115, -1.92, 0.84, 0.98, 1.005),
    // The square-cornered tail lamps, two a side in black frames, with small reversing lamps between them; the
    // red reflectors low on the corners
    sym('k', -2.104, -2.1, 0.34, 0.88, 0.68, 0.9), sym('tl', -2.11, -2.104, 0.38, 0.58, 0.71, 0.87), sym('tl', -2.11, -2.104, 0.64, 0.86, 0.71, 0.87),
    sym('w', -2.108, -2.104, 0.59, 0.63, 0.74, 0.84), sym('tl', -2.0, -1.88, 0.9, 0.904, 0.72, 0.86), sym('tr', -2.106, -2.1, 0.66, 0.84, 0.36, 0.41),
    // The rear bumper: the plate in the middle, the black diffuser under it and the four tailpipes in a row at its middle
    full('w', -2.106, -2.1, 0.16, 0.46, 0.61), full('k', -2.118, -1.9, 0.86, 0.12, 0.3),
    sym('c', -2.13, -2.05, 0.05, 0.13, 0.19, 0.27), sym('c', -2.13, -2.05, 0.16, 0.24, 0.19, 0.27),
    // The body-colored mirrors on black stalks
    sym('p', 0.42, 0.56, 0.95, 1.04, 0.9, 0.98), sym('k', 0.46, 0.52, 0.86, 0.95, 0.9, 0.93),
    // The greenhouse, narrower than the body: the windshield raked well back in steps, the frameless door glass, the
    // removable roof panel, the small quarter window behind its divider, then the hatch glass sloping down
    // between body-colored sails
    full('g', -0.95, 0.62, 0.74, 0.86, 0.98), full('g', -0.95, 0.38, 0.71, 0.98, 1.09), full('g', -0.95, 0.12, 0.67, 1.09, 1.19),
    full('r', -0.95, 0.14, 0.64, 1.19, 1.234), full('k', -0.95, 0.62, 0.745, 0.85, 0.87),
    sym('rk', -0.62, -0.56, 0.735, 0.745, 0.86, 0.98), sym('rk', -0.62, -0.56, 0.705, 0.715, 0.98, 1.09), sym('rk', -0.62, -0.56, 0.665, 0.675, 1.09, 1.19),
    sym('r', -0.95, -0.82, 0.725, 0.745, 0.88, 0.98), sym('r', -0.95, -0.86, 0.695, 0.715, 0.98, 1.09), sym('r', -0.95, -0.9, 0.655, 0.675, 1.09, 1.19),
    full('g', -1.25, -0.95, 0.6, 0.9, 1.18), full('g', -1.52, -1.25, 0.6, 0.93, 1.07), full('g', -1.75, -1.52, 0.6, 0.95, 1.0),
    sym('r', -1.25, -0.95, 0.6, 0.74, 0.9, 1.15), sym('r', -1.52, -1.25, 0.6, 0.8, 0.93, 1.05), sym('r', -1.75, -1.52, 0.6, 0.84, 0.95, 0.99))},
  // The C7's wraparound cockpit: the tall console between the seats, the pod over the dials, a three-spoke wheel
  ix: {dash: '#141416', trim: '#202024', hoodY: 0.645, long: true, wheel: 3, cluster: 'pod', wrap: true},
  // The smooth body: a low pointed wedge, the hood rising between the fender crests to a cowl far back, the windshield
  // raked well back to a short roof, the long hatch glass falling between sails to a high, short deck and the ducktail;
  // the belt line climbs toward the haunches and the waist pinches in at the doors. The mouth, the swept headlamps,
  // the gills, the rear intakes, the lamps in their black frames and the diffuser are patches; the splitter, mirrors,
  // ducktail and the four tailpipes are parts; five split-spoke alloys
  smooth: {
    W: 0.9385, nose: [1.72, 2.378, 2.3], tail: [-1.78, -2.118, 3.2], arch: [0.4, 0.34], track: 0.8, rt: 0.06, rb: 0.05, bulge: 0.03,
    wv: [[-2.118, 0.955], [-1.8, 1.0], [-1.05, 1.0], [-0.7, 0.962], [0.45, 0.962], [0.9, 1.0], [1.8, 1.0], [2.378, 0.94]],
    zs: [[-2.118, 0.95], [-2.08, 0.99], [-1.95, 0.99], [-1.75, 0.965], [-1.4, 0.935], [-0.95, 0.9], [-0.4, 0.875], [0.3, 0.862], [0.66, 0.85],
      [0.95, 0.825], [1.35, 0.79], [1.8, 0.72], [2.1, 0.64], [2.3, 0.57], [2.378, 0.5]],                     // the shoulder: deck, belt line, fender crests
    cr: [[-2.118, 0], [-2.0, 0.01], [-1.8, 0.01], [-1.7, 0], [0.7, 0], [0.85, 0.01], [2.2, 0.01], [2.378, 0]],
    zb: [[-2.118, 0.3], [-2.09, 0.14], [-1.95, 0.12], [1.9, 0.12], [2.3, 0.13], [2.378, 0.2]],
    gh: {
      zr: [[-1.78, 0.966], [-1.7, 0.99], [-1.5, 1.06], [-1.25, 1.14], [-1.0, 1.198], [-0.7, 1.228], [-0.4, 1.234], [-0.1, 1.226],
        [0.05, 1.205], [0.2, 1.15], [0.4, 1.05], [0.55, 0.94], [0.66, 0.85]],                                 // the greenhouse's top line
      Wb: [[-1.78, 0.62], [-1.3, 0.76], [-0.6, 0.79], [0.3, 0.77], [0.66, 0.7]], Wt: [[-1.78, 0.5], [-1.0, 0.6], [-0.4, 0.64], [0.0, 0.62], [0.66, 0.55]],
      ws: [0.1, 0.07], rw: [-0.92, -0.95], side: [0.6, -0.92, 0.3, 0.9], pillars: [[-0.62, -0.56, 'trim']]},
    decals: [
      ['nose', -0.6, 0.6, 0.21, 0.42, 'trim'], ['nose', 0.64, 0.82, 0.22, 0.4, 'trim'],                      // the mouth and the brake ducts
      ['nose', -0.05, 0.05, 0.46, 0.5, 'chrome', {off: 0.005}],                                              // the badge
      ['nose', 0.5, 1.02, 0.53, 0.61, 'lens', {lens: 1}], ['side', 1.94, 2.12, 0.5, 0.56, 'lens'],          // the headlamps sweeping back
      ['side', 1.84, 1.94, 0.5, 0.56, 'amber'],                                                              // the side markers
      ['top', 1.48, 1.72, -0.34, 0.34, 'trim'], ['top', 0.62, 0.72, -0.74, 0.74, 'trim'],                    // the hood vent and the cowl
      ['side', 0.66, 0.9, 0.46, 0.66, 'trim'], ['side', -1.18, -0.95, 0.83, 0.89, 'trim'],                   // the gills and the rear intakes
      ['side', 0.6, 0.608, 0.26, 0.84, 'seam'], ['side', -0.66, -0.652, 0.26, 0.87, 'seam'],                 // door shut lines
      ['side', -0.58, -0.46, 0.78, 0.8, 'trim', {off: 0.004}], ['side', -0.9, 0.62, 0.5, 0.506, 'seam'],     // the handle, the crease
      ['side', -0.94, 0.94, 0.12, 0.26, 'trim'],                                                             // the black rockers
      ['tail', 0.34, 0.9, 0.68, 0.9, 'trim'], ['tail', 0.38, 0.58, 0.71, 0.87, 'red', {off: 0.005}],         // the tail lamps in their frames
      ['tail', 0.64, 0.88, 0.71, 0.87, 'red', {off: 0.005}], ['tail', 0.59, 0.63, 0.74, 0.84, 'clear', {off: 0.005}],
      ['side', -2.0, -1.88, 0.72, 0.86, 'red'], ['tail', 0.66, 0.84, 0.36, 0.41, 'dred'],                   // side lamps, reflectors
      ['tail', -0.16, 0.16, 0.46, 0.61, 'plate'], ['tail', -0.86, 0.86, 0.12, 0.3, 'trim']],                 // the plate, the diffuser
    parts: [
      ['round', 2.2, 2.34, -0.7, 0.7, 0.12, 0.165, 'trim', {rr: 0.01}],                                      // the splitter
      ['round', 0.42, 0.56, 0.88, 1.04, 0.9, 0.98, 'paint', {rr: 0.03}], ['box', 0.46, 0.52, 0.7, 0.9, 0.86, 0.92, 'trim'],   // the mirrors
      ['round', -2.115, -1.92, -0.84, 0.84, 0.975, 1.005, 'paint', {rr: 0.012}],                             // the ducktail
      ['cyl', -2.13, -2.05, 0.05, 0.13, 0.19, 0.27, 'chrome', {axis: 'u'}], ['cyl', -2.13, -2.05, 0.16, 0.24, 0.19, 0.27, 'chrome', {axis: 'u'}]],
    liner: {v: [0.622, 0.642], z: [0.28, 0.7]},   // the well liners stop under the low hood so they do not show through it
    wheel: {style: 'alloy', spokes: 10, hub: '#8f9194'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.vette7.cab3d = {parts: CARS.vette7.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.95, 0.62, -0.74, 0.74, 0.86, 1.19]])};
