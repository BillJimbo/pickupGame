// Ford Explorer, the two that made the SUV boom: the 1991-94 original (here an Eddie Bauer) and the 1995-2001 with
// the SOHC 4.0. Both with the Mazda M5OD five-speed, driving the rear wheels.
// The 1991 Explorer four-door (UN46): the Ranger's frame and front end under a tall, square wagon body. 4.68 m long
// (0.83 m ahead of the front axle, 1.01 behind the rear), 1.78 wide, 1.72 high over the roof rack, axles 2.84 m
// apart (111.9 in), 1.48 m track, P235/75R15s on deep-dish alloys. The Eddie Bauer's two-tone: the body color over a
// tan lower body below a molding, color-keyed bumpers, running boards and a roof rack. The face: rectangular headlamps
// either side of a chrome egg-crate grille, amber corner lamps wrapping round; at the back tall narrow tail lamps
// either side of the liftgate with its flip-up glass, the spare slung under the back.
CARS.explorer91 = rosterCar('explorer91', {
  short: 'Explorer', year: 1991, drive: 'rear', mass: 1850, r: 0.37, fd: 3.73, gears: [3.97, 2.14, 1.36, 1.0, 0.82], rev: 3.58,
  hp: 155, hpRpm: 4200, peakTq: 298, tqPeak: 2400, idle: 700, redline: 5000, gaugeMax: 6000, wb: 2.84, front: 0.55, cyl: 6, inertia: 3,
  grip: [0.815, 0.815], eyeH: 1.38, eyeHor: 0.47, paint: '#1f4a32', cgH: 0.8, dragMul: 1.35, lowFrac: 0.76, idleTq: 0.35,
  dims: {len: 4.68, wid: 1.78, hgt: 1.72},
  engine: '4.0 OHV V6: 155 hp at 4,200 rpm, 298 Nm at 2,400 rpm', note: 'Tall, heavy and top-heavy. Lots of low-down pull and not much else',
  blurb: 'A 1991 Explorer Eddie Bauer: the two-tone four-door that started the SUV boom, with the pushrod 4.0 V6 and a five-speed.',
  shape: {track: 0.74, tw: 0.12, axles: [-1.42, 1.42], hub: '#c4c6c2', parts: parts(
    // Underneath: the twin I-beams of the front axle, the frame, the gearbox, driveshaft and fuel tank, the rear axle
    // on its leaf springs and the spare hung under the back
    full('k', 1.3, 1.54, 0.58, 0.3, 0.4), full('k', 1.0, 1.95, 0.5, 0.42, 0.48), sym('k', -2.3, 2.05, 0.38, 0.46, 0.44, 0.54),
    full('k', -0.2, 0.55, 0.22, 0.34, 0.52), full('k', -1.3, 1.25, 0.06, 0.34, 0.42), full('k', -1.1, -0.35, 0.36, 0.38, 0.52),
    full('k', -1.49, -1.35, 0.62, 0.3, 0.4), full('k', -1.54, -1.3, 0.16, 0.22, 0.46), sym('k', -2.05, -0.8, 0.46, 0.53, 0.4, 0.46),
    full('k', -2.3, -1.62, 0.36, 0.32, 0.5),
    // The face: the header panel round the lamps, the black grille in its chrome frame with a bar across and the
    // egg-crate's uprights, a plain oval badge; rectangular headlamps in black bezels and the amber corner lamps
    // wrapping round onto the fenders
    nose(2.1, 2.2, 0.875, 0.66, 1.0, 0.45),
    full('k', 2.2, 2.212, 0.43, 0.72, 0.97), full('c', 2.2, 2.222, 0.44, 0.96, 0.985), full('c', 2.2, 2.222, 0.44, 0.7, 0.722),
    sym('c', 2.2, 2.222, 0.42, 0.44, 0.7, 0.985), full('c', 2.212, 2.218, 0.42, 0.83, 0.846),
    sym('c', 2.212, 2.218, 0.14, 0.152, 0.722, 0.96), sym('c', 2.212, 2.218, 0.28, 0.292, 0.722, 0.96), full('c', 2.215, 2.232, 0.07, 0.815, 0.865),
    sym('k', 2.2, 2.208, 0.445, 0.705, 0.77, 0.96), sym('hl', 2.195, 2.215, 0.455, 0.695, 0.785, 0.945), sym('am', 2.1, 2.206, 0.705, 0.88, 0.79, 0.94),
    // The bumper in the lower color with its black rub strip, the black air dam and its lip below
    full('p', 2.08, 2.24, 0.86, 0.46, 0.68), full('k', 2.24, 2.25, 0.84, 0.54, 0.6), full('k', 2.04, 2.18, 0.76, 0.32, 0.46),
    full('k', 2.02, 2.16, 0.72, 0.27, 0.315),
    // The hood between the fender tops, falling a little toward the nose; the cowl and its black vent at the windshield
    sym('p', 0.66, 2.1, 0.45, 0.875, 0.84, 1.02), full('p', 0.66, 2.1, 0.45, 0.84, 1.0), full('p', 0.7, 1.5, 0.8, 1.0, 1.055),
    full('p', 1.5, 2.12, 0.8, 1.0, 1.035), full('p', 0.56, 0.72, 0.82, 1.04, 1.13), full('k', 0.6, 0.7, 0.74, 1.13, 1.142),
    // The fender ahead of the front opening and behind it to the door
    full('p', 1.88, 2.1, 0.875, 0.5, 0.86), full('p', 0.66, 0.97, 0.875, 0.42, 0.86),
    // A painted lip round each wheel opening (to 1.78 m), the black wheel wells inside
    sym('p', 0.95, 1.89, 0.875, 0.89, 0.82, 0.88), sym('p', 1.86, 1.89, 0.875, 0.89, 0.5, 0.82), sym('p', 0.95, 0.98, 0.875, 0.89, 0.44, 0.82),
    full('k', 0.98, 1.86, 0.6, 0.45, 0.84),
    sym('p', -1.89, -0.95, 0.875, 0.89, 0.82, 0.88), sym('p', -1.89, -1.86, 0.875, 0.89, 0.5, 0.82), sym('p', -0.98, -0.95, 0.875, 0.89, 0.44, 0.82),
    full('k', -1.86, -0.98, 0.6, 0.45, 0.84),
    // The four-door body to the window line: under the doors, over the rear opening and behind it; the molding at the
    // two-tone break, the running boards on their brackets, door handles and the big mirrors
    full('p', -0.97, 0.66, 0.875, 0.42, 1.13), full('p', -1.88, -0.97, 0.875, 0.84, 1.13), full('p', -2.38, -1.88, 0.875, 0.5, 1.13),
    sym('ks', -0.97, 0.97, 0.875, 0.883, 0.62, 0.66), sym('ks', 1.89, 2.1, 0.875, 0.883, 0.62, 0.66), sym('ks', -2.36, -1.89, 0.875, 0.883, 0.62, 0.66),
    sym('k', -0.92, 0.92, 0.66, 0.86, 0.34, 0.38), sym('k', -0.5, 0.5, 0.6, 0.66, 0.36, 0.44),
    sym('ks', -0.13, -0.01, 0.875, 0.883, 1.04, 1.07), sym('ks', -0.99, -0.87, 0.875, 0.883, 1.04, 1.07),
    sym('k', 0.46, 0.6, 0.875, 1.035, 1.17, 1.35), sym('k', 0.5, 0.6, 0.84, 0.88, 1.13, 1.2),
    // The liftgate's lower panel with the plate and handle, tall tail lamps with the reversing lamps in them, the
    // color-keyed step bumper with its rub strip and pad, the tailpipe
    full('p', -2.39, -2.38, 0.66, 0.6, 1.13), full('k', -2.393, -2.39, 0.18, 0.74, 0.93), full('w', -2.398, -2.393, 0.15, 0.76, 0.91),
    full('k', -2.396, -2.39, 0.12, 0.95, 0.98),
    sym('tl', -2.4, -2.36, 0.68, 0.875, 0.94, 1.22), sym('w', -2.4, -2.36, 0.68, 0.875, 0.88, 0.94), sym('tl', -2.4, -2.36, 0.68, 0.875, 0.72, 0.88),
    full('p', -2.43, -2.32, 0.86, 0.46, 0.64), full('k', -2.44, -2.43, 0.84, 0.52, 0.58), full('k', -2.43, -2.33, 0.3, 0.64, 0.646),
    [['c', -2.44, -2.2, -0.54, -0.48, 0.36, 0.42]],
    // The greenhouse: the windshield raked back in steps between painted A-pillars, the glass of both doors and the
    // long rear quarter windows behind black B- and C-pillars, the painted D-pillars, the roof with its drip rails and
    // the Eddie Bauer's rack
    full('g', -2.32, 0.66, 0.84, 1.13, 1.27), full('g', -2.32, 0.49, 0.825, 1.27, 1.41), full('g', -2.32, 0.32, 0.81, 1.41, 1.55),
    full('g', -2.32, 0.15, 0.795, 1.55, 1.66),
    sym('r', 0.58, 0.66, 0.825, 0.85, 1.13, 1.27), sym('r', 0.41, 0.49, 0.81, 0.835, 1.27, 1.41), sym('r', 0.24, 0.32, 0.795, 0.82, 1.41, 1.55),
    sym('r', 0.07, 0.15, 0.78, 0.805, 1.55, 1.66),
    sym('rk', -0.26, -0.16, 0.79, 0.85, 1.13, 1.66), sym('rk', -1.1, -1.0, 0.79, 0.85, 1.13, 1.66), sym('r', -2.38, -2.08, 0.785, 0.86, 1.13, 1.66),
    full('r', -2.38, 0.17, 0.8, 1.66, 1.7), sym('k', -2.3, 0.15, 0.8, 0.81, 1.64, 1.67),
    sym('k', -2.05, -0.1, 0.6, 0.66, 1.7, 1.72), full('k', -0.5, -0.44, 0.6, 1.705, 1.72), full('k', -1.75, -1.69, 0.6, 1.705, 1.72),
    // The liftgate's flip-up glass in its frame
    sym('r', -2.39, -2.32, 0.6, 0.8, 1.13, 1.66), full('r', -2.39, -2.32, 0.6, 1.6, 1.66), full('r', -2.39, -2.32, 0.6, 1.13, 1.2),
    full('g', -2.395, -2.39, 0.6, 1.2, 1.6))},
  ix: {dash: '#3a332a', trim: '#4a4135', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true, long: true},
  // The smooth body: a tall square wagon with a tight shoulder and flat sides, slight lips round the openings, the
  // raked windshield, a long flat roof and the upright liftgate; the Eddie Bauer's tan lower body below the molding,
  // lamps, grille, seams and handles as patches; bumpers, mirrors, running boards, rack and the underbody as parts;
  // five-spoke alloys
  smooth: {
    W: 0.89, nose: [2.06, 2.2, 5], tail: [-2.33, -2.39, 6], arch: [0.46, 0.37], track: 0.74,
    wv: [[-2.39, 0.983], [-1.94, 0.983], [-1.89, 1], [-0.95, 1], [-0.9, 0.983], [0.9, 0.983], [0.95, 1], [1.89, 1], [1.94, 0.983], [2.2, 0.983]],
    fender: {z: 0.88, in: [[-1.94, 0], [-1.89, 0.015], [-0.95, 0.015], [-0.9, 0], [0.9, 0], [0.95, 0.015], [1.89, 0.015], [1.94, 0]]},
    zs: [[-2.39, 1.12], [-2.33, 1.13], [0.56, 1.13], [0.64, 1.11], [0.74, 1.035], [1.6, 1.025], [2.06, 1.01], [2.16, 0.985], [2.2, 0.96]],
    cr: [[-2.39, 0], [-2.3, 0.006], [0.56, 0.006], [0.74, 0.025], [1.9, 0.02], [2.2, 0]],
    zb: [[-2.39, 0.6], [-2.3, 0.5], [-0.98, 0.5], [-0.92, 0.42], [0.92, 0.42], [0.98, 0.46], [1.9, 0.5], [2.05, 0.6], [2.2, 0.66]],
    rt: 0.045, rb: 0.04, bulge: 0.012,
    gh: {
      zr: [[-2.36, 1.69], [-2.3, 1.7], [0.0, 1.7], [0.1, 1.69], [0.17, 1.655], [0.4, 1.44], [0.66, 1.14]],
      Wb: 0.84, Wt: [[-2.36, 0.79], [0.0, 0.79], [0.4, 0.78], [0.66, 0.78]],
      ws: [0.16, 0.13], side: [0.6, -2.08, 0, 1.2], pillars: [[-0.26, -0.16, 'trim'], [-1.1, -1.0, 'trim']],
      back: {win: [1.2, 1.6], inset: 0.2}, belt: 0.8, edge: 1},
    decals: [
      // The face: the black egg-crate grille in its chrome frame, the bar across and the uprights, the headlamps in
      // black bezels, the amber corner lamps wrapping round
      ['nose', -0.43, 0.43, 0.72, 0.97, 'trim'], ['nose', -0.44, 0.44, 0.96, 0.985, 'chrome'], ['nose', -0.44, 0.44, 0.7, 0.722, 'chrome'],
      ['nose', 0.42, 0.44, 0.7, 0.985, 'chrome'], ['nose', -0.42, 0.42, 0.83, 0.846, 'chrome', {off: 0.005}],
      ['nose', 0.14, 0.152, 0.722, 0.96, 'chrome', {off: 0.005}], ['nose', 0.28, 0.292, 0.722, 0.96, 'chrome', {off: 0.005}],
      ['nose', 0.445, 0.705, 0.77, 0.96, 'trim'], ['nose', 0.455, 0.695, 0.785, 0.945, 'lens', {lens: 1, off: 0.006}], ['nose', 0.705, 1.0, 0.79, 0.94, 'amber'],
      // The tan lower body under the molding, between the openings and beyond them
      ['side', -0.96, 0.96, 0.42, 0.62, 'paint2'], ['side', 1.88, 2.12, 0.5, 0.62, 'paint2'], ['side', -2.36, -1.88, 0.5, 0.62, 'paint2'],
      ['side', -0.96, 0.96, 0.62, 0.66, 'trim', {off: 0.004}], ['side', 1.88, 2.1, 0.62, 0.66, 'trim', {off: 0.004}], ['side', -2.36, -1.88, 0.62, 0.66, 'trim', {off: 0.004}],
      // Door shut lines (the rear door's steps round the opening), the handles, the cowl and the hood's back edge
      ['side', 0.615, 0.621, 0.44, 1.12, 'seam'], ['side', -0.2, -0.194, 0.43, 1.12, 'seam'], ['side', -0.24, -0.234, 0.43, 1.12, 'seam'],
      ['side', -1.04, -1.034, 0.86, 1.12, 'seam'], ['side', -0.98, -0.974, 0.43, 0.86, 'seam'],
      ['side', -0.13, -0.01, 1.04, 1.07, 'trim', {off: 0.004}], ['side', -0.99, -0.87, 1.04, 1.07, 'trim', {off: 0.004}],
      ['top', 0.68, 0.7, -0.78, 0.78, 'seam'], ['top', 0.58, 0.68, -0.74, 0.74, 'trim'],
      // The back: tall tail lamps with the reversing lamps in them, the liftgate's edges
      ['tail', 0.68, 0.95, 0.94, 1.22, 'red'], ['tail', 0.68, 0.95, 0.88, 0.94, 'clear'], ['tail', 0.68, 0.95, 0.72, 0.88, 'red'],
      ['tail', 0.64, 0.66, 0.6, 1.13, 'seam']],
    parts: [
      // Bumpers in the lower color with black rub strips, the air dam under the front, the rear's step pad
      ['round', 2.08, 2.24, -0.86, 0.86, 0.46, 0.68, 'paint2', {rr: 0.03}], ['box', 2.235, 2.25, -0.84, 0.84, 0.54, 0.6, 'rubber', {one: true}],
      ['round', 2.03, 2.17, -0.75, 0.75, 0.29, 0.47, 'trim', {rr: 0.02}],
      ['round', -2.43, -2.32, -0.86, 0.86, 0.46, 0.64, 'paint2', {rr: 0.025}], ['box', -2.44, -2.425, -0.84, 0.84, 0.52, 0.58, 'rubber', {one: true}],
      ['box', -2.43, -2.33, -0.3, 0.3, 0.64, 0.646, 'rubber', {one: true}],
      // The badge, the plate and the liftgate handle (parts: the blunt ends stretch patches near the middle)
      ['box', 2.196, 2.232, -0.07, 0.07, 0.815, 0.865, 'chrome', {one: true}], ['box', -2.398, -2.385, -0.15, 0.15, 0.76, 0.91, 'plate', {one: true}],
      ['box', -2.396, -2.385, -0.12, 0.12, 0.95, 0.98, 'trim', {one: true}],
      // Mirrors on their arms, the running boards and the roof rack's rails and cross bars
      ['round', 0.46, 0.6, 0.875, 1.035, 1.17, 1.35, 'trim', {rr: 0.03}], ['box', 0.5, 0.6, 0.83, 0.88, 1.13, 1.2, 'trim'],
      ['round', -0.92, 0.92, 0.66, 0.86, 0.34, 0.38, 'trim', {rr: 0.015}], ['box', -0.5, 0.5, 0.6, 0.66, 0.36, 0.44, 'under'],
      ['round', -2.05, -0.1, 0.6, 0.66, 1.695, 1.72, 'trim', {rr: 0.008}],
      ['round', -0.5, -0.44, -0.66, 0.66, 1.705, 1.72, 'trim', {rr: 0.006, one: true}], ['round', -1.75, -1.69, -0.66, 0.66, 1.705, 1.72, 'trim', {rr: 0.006, one: true}],
      // Underneath: the frame, the front I-beams, the rear axle on its leaves, gearbox, tank, the spare and the tailpipe
      ['box', -2.3, 2.05, 0.38, 0.46, 0.44, 0.54, 'under'], ['box', 1.3, 1.54, -0.58, 0.58, 0.3, 0.4, 'under', {one: true}],
      ['cyl', -1.49, -1.35, -0.62, 0.62, 0.3, 0.4, 'under', {axis: 'v', one: true}], ['round', -1.54, -1.3, -0.16, 0.22, 0.22, 0.46, 'under', {rr: 0.08, one: true}],
      ['box', -2.05, -0.8, 0.46, 0.53, 0.4, 0.46, 'under'], ['box', -0.2, 0.55, -0.22, 0.22, 0.34, 0.52, 'under', {one: true}],
      ['box', -1.1, -0.35, -0.36, 0.36, 0.38, 0.52, 'under', {one: true}], ['cyl', -2.3, -1.62, -0.36, 0.36, 0.32, 0.5, 'tire', {axis: 'z', one: true}],
      ['cyl', -2.44, -2.2, -0.54, -0.48, 0.36, 0.42, 'chrome', {axis: 'u'}]],
    mats: {paint2: {c: '#b3a083', rb: 0.07, rg: 0.5, ks: 0.55, sh: 60}},
    wheel: {style: 'alloy', spokes: 5, hub: '#c4c6c2'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.explorer91.cab3d = {parts: CARS.explorer91.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.32, 0.66, -0.84, 0.84, 1.13, 1.66]])};
