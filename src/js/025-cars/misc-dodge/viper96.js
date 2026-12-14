// The 1996 Dodge Viper GTS coupe: the 8.0 V10 in front (450 hp at 5,200 rpm, 490 lb-ft at 3,700), a six-speed manual,
// no traction control and no ABS. 4.488 m long, 1.923 wide over the hips, 1.194 high, 2.444 m between the axles (about
// 1.07 m overhang in front, 0.97 behind), 1.51 m track in front and 1.54 behind, 275/40R17 tires in front and 335/35R17
// behind (the rolling radius is kept at 0.34). The GTS's look: a long clamshell hood with a power dome and two vents,
// the big oval mouth, headlamps under clear covers on the fender tops, the gills behind the front wheels, a deep waist
// between swollen fenders, the double-bubble roof, the big curved hatch glass, a ducktail, the twin pipes in the middle
// of the tail and two white stripes from nose to tail
CARS.viper96 = rosterCar('viper96', {
  short: 'Viper GTS', year: 1996, drive: 'rear', mass: 1540, r: 0.34, fd: 3.07, gears: [2.66, 1.78, 1.3, 1.0, 0.74, 0.5], rev: 2.9,
  hp: 450, hpRpm: 5200, peakTq: 664, tqPeak: 3700, idle: 750, redline: 6000, gaugeMax: 7000, wb: 2.44, front: 0.49, cyl: 10, inertia: 3,
  grip: [1.175, 1.175], eyeH: 1.02, eyeHor: 0.42, paint: '#1f4e8c', gate: 'l6', lowFrac: 0.72, idleTq: 0.35,
  engine: '8.0 V10: 450 hp at 5,200 rpm, 664 Nm at 3,700 rpm', note: 'No traction control, no ABS, no mercy',
  blurb: 'A 1996 Viper GTS: an 8-liter V10, white stripes, and no electronic help of any kind.',
  dims: {len: 4.488, wid: 1.923, hgt: 1.194},
  shape: {track: 0.77, tw: 0.155, hub: '#b9bbbd', axles: [-1.222, 1.222], parts: parts(
    // The face: the black chin spoiler, the big oval mouth with a body-colored lip under it, the rounded nose over it
    // with a plain badge, the corners with the amber turn lamps
    full('k', 2.12, 2.28, 0.75, 0.13, 0.175), full('p', 2.15, 2.27, 0.52, 0.175, 0.225),
    full('k', 2.24, 2.292, 0.52, 0.225, 0.44),
    full('p', 2.12, 2.28, 0.52, 0.44, 0.55), full('c', 2.28, 2.286, 0.05, 0.48, 0.52),
    sym('p', 2.0, 2.24, 0.52, 0.82, 0.16, 0.56), sym('am', 2.24, 2.246, 0.6, 0.78, 0.36, 0.44), sym('k', 2.24, 2.244, 0.56, 0.8, 0.22, 0.3),
    // The headlamps under their clear covers on the fender tops, the parking lamps in front of them
    sym('p', 1.85, 2.12, 0.52, 0.84, 0.5, 0.6), sym('hlt', 1.84, 2.1, 0.5, 0.84, 0.6, 0.66), sym('hl', 2.1, 2.16, 0.54, 0.8, 0.55, 0.63),
    // The long hood rising in steps to the cowl: the power dome in the middle, the two vents, the fender crests
    full('p', 1.85, 2.12, 0.52, 0.5, 0.62),
    full('p', 1.5, 1.85, 0.36, 0.5, 0.71), sym('p', 1.5, 1.85, 0.36, 0.62, 0.5, 0.69),
    full('p', 1.0, 1.5, 0.36, 0.5, 0.77), sym('p', 1.0, 1.5, 0.36, 0.62, 0.5, 0.75),
    full('p', 0.5, 1.0, 0.36, 0.5, 0.82), sym('p', 0.5, 1.0, 0.36, 0.62, 0.5, 0.8), sym('k', 0.6, 0.98, 0.38, 0.6, 0.8, 0.806),
    full('p', 0.2, 0.5, 0.36, 0.5, 0.855), sym('p', 0.2, 0.5, 0.36, 0.62, 0.5, 0.84), full('k', 0.1, 0.2, 0.7, 0.8, 0.865),
    // The front fenders swelling over the tires: ahead of the arch down to the sill, the crest over the tire (the arch
    // left open), and behind it with the gills; the black wheel wells
    sym('p', 1.64, 2.0, 0.82, 0.95, 0.2, 0.62), sym('p', 1.6, 1.85, 0.62, 0.82, 0.2, 0.6), sym('p', 1.64, 1.85, 0.62, 0.95, 0.62, 0.74),
    sym('p', 0.8, 1.64, 0.62, 0.95, 0.72, 0.8), sym('p', 0.95, 1.5, 0.62, 0.92, 0.8, 0.83), sym('p', 1.6, 1.64, 0.86, 0.95, 0.45, 0.72),
    sym('p', 0.45, 0.8, 0.62, 0.95, 0.2, 0.84), sym('p', 0.8, 0.85, 0.86, 0.95, 0.3, 0.72),
    sym('k', 0.47, 0.78, 0.95, 0.953, 0.42, 0.72), sym('p', 0.47, 0.78, 0.953, 0.956, 0.5, 0.52), sym('p', 0.47, 0.78, 0.953, 0.956, 0.6, 0.62),
    full('k', 0.81, 1.63, 0.61, 0.14, 0.68),
    // The doors set in at the deep waist, the shut lines, the small handle; the black sills under them
    full('p', -0.8, 0.45, 0.89, 0.22, 0.86), sym('k', 0.43, 0.438, 0.89, 0.894, 0.26, 0.86), sym('k', -0.72, -0.712, 0.89, 0.894, 0.26, 0.88),
    sym('ks', -0.62, -0.52, 0.89, 0.896, 0.78, 0.8), sym('k', -0.8, 0.45, 0.84, 0.91, 0.13, 0.26),
    // The rear quarters: the swollen hips over the rear arch, the black well
    sym('p', -0.85, -0.8, 0.86, 0.9615, 0.3, 0.72), full('p', -1.64, -0.8, 0.9615, 0.72, 0.92), sym('p', -1.64, -1.6, 0.86, 0.9615, 0.45, 0.72),
    sym('p', -1.55, -0.85, 0.6, 0.94, 0.92, 0.95), full('k', -1.63, -0.81, 0.61, 0.14, 0.68),
    // The tail, narrowing a little, its deck and the ducktail
    full('p', -2.19, -1.6, 0.92, 0.28, 0.96), full('p', -2.19, -1.78, 0.88, 0.96, 0.985), full('s', -2.196, -2.02, 0.86, 0.985, 1.01),
    // The tail lamps across the corners in black frames, the reversing lamps at their inner ends, the reflectors low down
    sym('k', -2.194, -2.19, 0.46, 0.9, 0.7, 0.86), sym('tl', -2.196, -2.194, 0.56, 0.88, 0.72, 0.84), sym('w', -2.196, -2.194, 0.48, 0.56, 0.74, 0.82),
    sym('tl', -2.12, -1.98, 0.92, 0.924, 0.73, 0.83), sym('tr', -2.196, -2.19, 0.62, 0.84, 0.36, 0.4),
    // The rear bumper: the plate in its recess, the black valance and the two big pipes in the middle
    full('w', -2.196, -2.19, 0.16, 0.42, 0.57), full('k', -2.196, -1.95, 0.84, 0.13, 0.28),
    sym('c', -2.215, -2.12, 0.1, 0.22, 0.19, 0.27),
    // The body-colored mirrors on the doors
    sym('p', 0.0, 0.14, 0.92, 1.05, 0.89, 0.97), sym('k', 0.04, 0.1, 0.86, 0.92, 0.88, 0.92),
    // The greenhouse: the windshield raked back in steps, the door glass, the body-colored sails, then the big hatch glass
    full('g', -1.0, 0.1, 0.74, 0.86, 0.96), full('g', -1.0, -0.1, 0.71, 0.96, 1.06), full('g', -1.0, -0.3, 0.67, 1.06, 1.16),
    full('k', -1.0, 0.1, 0.745, 0.85, 0.87),
    sym('r', -1.15, -0.96, 0.66, 0.74, 0.88, 0.96), sym('r', -1.15, -0.98, 0.64, 0.71, 0.96, 1.06), sym('r', -1.15, -1.0, 0.6, 0.67, 1.06, 1.16),
    full('g', -1.4, -1.15, 0.6, 0.92, 1.14), full('g', -1.6, -1.4, 0.6, 0.92, 1.06), full('g', -1.78, -1.6, 0.6, 0.94, 0.99),
    sym('r', -1.4, -1.15, 0.6, 0.8, 0.92, 1.1), sym('r', -1.6, -1.4, 0.6, 0.84, 0.92, 1.03), sym('r', -1.78, -1.6, 0.6, 0.86, 0.95, 0.98),
    // The double-bubble roof: a hump over each seat
    full('r', -1.15, -0.48, 0.62, 1.16, 1.175), sym('r', -1.1, -0.52, 0.12, 0.52, 1.175, 1.194),
    // The two white stripes, on every step of the nose, hood, roof, deck and ducktail
    // (each drawn down to the step in front of it, so the stripes run unbroken over the risers)
    sym('w', 2.12, 2.282, 0.05, 0.25, 0.44, 0.555), sym('w', 1.85, 2.12, 0.05, 0.25, 0.55, 0.625), sym('w', 1.5, 1.85, 0.05, 0.25, 0.62, 0.715),
    sym('w', 1.0, 1.5, 0.05, 0.25, 0.71, 0.775), sym('w', 0.5, 1.0, 0.05, 0.25, 0.77, 0.825), sym('w', 0.2, 0.5, 0.05, 0.25, 0.82, 0.86),
    sym('rw', -1.15, -0.48, 0.05, 0.12, 1.175, 1.18), sym('rw', -1.1, -0.52, 0.12, 0.25, 1.175, 1.199),
    sym('w', -2.19, -2.02, 0.05, 0.25, 0.96, 0.99), sym('w', -2.198, -2.02, 0.05, 0.25, 0.6, 1.015))},
  // The Viper's cockpit: the long hood and its dome, the stripes over it, a square binnacle and a three-spoke wheel
  ix: {dash: '#161618', trim: '#202024', hoodY: 0.62, bulge: true, wheel: 3, cluster: 'box', long: true, stripes: true},
  // The smooth body: the long hood falling from the cowl to the rounded nose, the fenders swelling over the wheels and
  // pinching in at the doors, the windshield raked back to the short double-bubble roof, the big hatch glass falling to
  // the ducktail. The mouth, lamps, gills, vents, the lamps in their frames and the stripes are patches; the bubbles,
  // with the stripes over their inner halves, the chin spoiler, mirrors and the twin pipes are parts; the GTS's
  // five-spoke alloys
  smooth: {
    W: 0.9615, nose: [1.7, 2.292, 2.4], tail: [-1.85, -2.196, 3.0], arch: [0.39, 0.33], track: 0.77, rt: 0.08, rb: 0.06, bulge: 0.04,
    wv: [[-2.196, 0.95], [-1.9, 0.985], [-1.55, 1.0], [-1.05, 1.0], [-0.78, 0.928], [0.4, 0.928], [0.72, 0.988], [1.7, 0.988], [2.292, 0.9]],
    zs: [[-2.196, 0.96], [-2.16, 1.0], [-2.04, 1.005], [-1.92, 0.985], [-1.75, 0.965], [-1.3, 0.95], [-0.9, 0.92], [-0.5, 0.89], [0.1, 0.865],
      [0.4, 0.855], [0.8, 0.83], [1.25, 0.8], [1.65, 0.74], [1.95, 0.66], [2.15, 0.58], [2.292, 0.47]],     // the shoulder: ducktail, belt line, fender crests
    cr: [[-2.196, 0], [-2.0, 0.01], [-1.85, 0], [0.2, 0], [0.4, 0.015], [1.7, 0.015], [2.292, 0]],
    zb: [[-2.196, 0.28], [-2.16, 0.14], [-1.9, 0.13], [1.9, 0.13], [2.25, 0.14], [2.292, 0.22]],
    gh: {
      zr: [[-1.8, 0.972], [-1.7, 1.0], [-1.5, 1.06], [-1.3, 1.115], [-1.1, 1.155], [-0.85, 1.172], [-0.6, 1.165], [-0.45, 1.15],
        [-0.3, 1.09], [-0.1, 0.99], [0.1, 0.865]],                                                           // the greenhouse's top line
      Wb: [[-1.8, 0.62], [-1.2, 0.78], [-0.6, 0.78], [0.1, 0.7]], Wt: [[-1.8, 0.52], [-1.1, 0.62], [-0.6, 0.62], [0.1, 0.55]],
      ws: [-0.42, -0.45], rw: [-1.12, -1.15], side: [0.05, -0.98, 0.3, 0.86]},
    decals: [
      ['nose', -0.52, 0.52, 0.225, 0.44, 'trim'], ['nose', -0.04, 0.04, 0.48, 0.52, 'chrome', {off: 0.005}],   // the mouth, the badge
      ['nose', 0.6, 0.8, 0.36, 0.44, 'amber'], ['nose', 0.56, 0.8, 0.22, 0.3, 'trim'],                       // turn lamps, brake ducts
      ['nose', 0.5, 0.95, 0.48, 0.56, 'lens', {lens: 1}],                                                  // the headlamps under their covers
      ['top', 0.6, 0.98, 0.38, 0.6, 'trim'], ['top', 0.1, 0.2, -0.7, 0.7, 'trim'],                           // the hood vents, the cowl
      ['side', 0.47, 0.78, 0.42, 0.72, 'trim'], ['side', 0.47, 0.78, 0.5, 0.52, 'paint', {off: 0.005}], ['side', 0.47, 0.78, 0.6, 0.62, 'paint', {off: 0.005}],   // the gills
      ['side', 0.43, 0.438, 0.26, 0.85, 'seam'], ['side', -0.72, -0.712, 0.26, 0.88, 'seam'],                // door shut lines
      ['side', -0.62, -0.52, 0.78, 0.8, 'trim', {off: 0.004}], ['side', -0.8, 0.45, 0.13, 0.26, 'trim'],     // the handle, the sills
      ['side', -2.12, -1.98, 0.73, 0.83, 'red'],                                                             // the lamps wrapping round
      ['tail', 0.46, 0.92, 0.7, 0.86, 'trim'], ['tail', 0.56, 0.9, 0.72, 0.84, 'red', {off: 0.005}],         // the tail lamps in their frames
      ['tail', 0.48, 0.56, 0.74, 0.82, 'clear', {off: 0.005}], ['tail', 0.62, 0.84, 0.36, 0.4, 'dred'],      // reversing lamps, reflectors
      ['tail', -0.16, 0.16, 0.42, 0.57, 'plate'], ['tail', -0.84, 0.84, 0.13, 0.28, 'trim'],                 // the plate, the valance
      ['top', 0.2, 2.27, 0.05, 0.25, 'white'], ['top', -2.19, -1.8, 0.05, 0.25, 'white'],                 // the stripes over the hood and the deck
      ['tail', 0.05, 0.25, 0.6, 0.97, 'white']],                                                             // and down the tail
    parts: [
      ['round', -1.0, -0.62, 0.05, 0.25, 1.14, 1.192, 'white', {rr: 0.03}], ['round', -0.98, -0.64, 0.25, 0.5, 1.14, 1.188, 'paint', {rr: 0.04}],   // the bubbles
      ['round', 2.12, 2.28, -0.72, 0.72, 0.13, 0.175, 'trim', {rr: 0.01}],                                   // the chin spoiler
      ['round', 0.0, 0.14, 0.9, 1.05, 0.89, 0.97, 'paint', {rr: 0.03}], ['box', 0.04, 0.1, 0.7, 0.92, 0.86, 0.92, 'trim'],   // the mirrors
      ['cyl', -2.215, -2.12, 0.1, 0.22, 0.19, 0.27, 'chrome', {axis: 'u'}]],                                 // the twin pipes
    wheel: {style: 'alloy', spokes: 5, hub: '#b9bbbd'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.viper96.cab3d = {parts: CARS.viper96.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.0, 0.1, -0.74, 0.74, 0.86, 1.16]])};
