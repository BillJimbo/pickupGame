// The third CR-V, 2007-2011: automatic only, as almost all of them were. See AUTOMATIC below: a torque converter
// and a five-speed that shifts itself; no clutch pedal.
// The RE body: 4.52 m long, 1.82 wide, 1.68 high, 2.62 m between the axles, 1.57 m track, on 215/65R16s (225/65R17s on the EX).
// The look: rounder again, a low nose with the big swept headlamps either side of a chrome-framed upper grille, a
// second grille in the bumper with round fog lamps beside it, blistered arches, the window line sweeping up into a
// pointed rear quarter window, a steeply raked lift-gate with a small roof spoiler, and tail lamps climbing the thick
// D-pillars almost to the roof; the spare lives under the floor.
CARS.crv07 = rosterCar('crv07', {
  short: 'CR-V', year: 2007, drive: 'awd', awdFront: 0.85, mass: 1560, r: 0.35, fd: 4.4, gears: [3.533, 1.947, 1.29, 1.0, 0.81, 0.67], rev: 3.3, gate: 'l6',
  hp: 166, hpRpm: 5800, peakTq: 218, tqPeak: 4200, idle: 700, redline: 6500, gaugeMax: 8000, wb: 2.62, front: 0.6, cyl: 4, inertia: 4,
  grip: [0.935, 0.935], eyeH: 1.3, eyeHor: 0.46, paint: '#6b1e2a', cgH: 0.66, dragMul: 1.15, lowFrac: 0.7, idleTq: 0.3, cam: {kind: 'vvt', name: 'i-VTEC'},
  stallRpm: 2300,
  dims: {len: 4.52, wid: 1.82, hgt: 1.68},
  engine: 'K24Z1 2.4 i-VTEC: 166 hp at 5,800 rpm, 218 Nm at 4,200 rpm', note: 'No clutch: R, N, D and it shifts itself. Europe got a six-speed manual, and Bill can fit one',
  blurb: 'A 2007 CR-V: rounder again, the spare moved under the floor, a lift-gate, and the five-speed automatic nearly every one of them had.',
  // Its real size: 4.52 m long (0.93 m ahead of the front axle, 0.97 behind the rear), 1.82 wide over the arches,
  // 1.68 high, axles 2.62 m apart, 1.57 m track, 215/65R16s (225/65R17s on the EX)
  shape: {track: 0.785, tw: 0.11, axles: [-1.31, 1.31], hub: '#c6c8c4', parts: parts(
    // The front bumper, rounded and painted: the lower grille across it, round fog lamps in black pockets at its
    // corners, the black lip under it
    full('p', 2.05, 2.24, 0.42, 0.34, 0.72), sym('p', 2.02, 2.2, 0.42, 0.86, 0.34, 0.72), sym('p', 1.8, 2.02, 0.84, 0.905, 0.36, 0.72),
    full('k', 2.24, 2.244, 0.46, 0.42, 0.6), full('k', 2.0, 2.2, 0.76, 0.26, 0.31),
    sym('k', 2.2, 2.205, 0.56, 0.76, 0.41, 0.56), sym('hlt', 2.205, 2.212, 0.6, 0.72, 0.44, 0.53),
    // The nose: the big headlamps swept back round the corners, amber at their outer ends, either side of the upper
    // grille in its chrome frame with a plain badge
    full('p', 1.9, 2.16, 0.42, 0.72, 0.97), sym('p', 1.9, 2.06, 0.42, 0.9, 0.72, 0.97), sym('p', 2.06, 2.16, 0.42, 0.88, 0.72, 0.8),
    sym('hl', 2.06, 2.175, 0.42, 0.8, 0.8, 0.96), sym('hl', 2.06, 2.14, 0.8, 0.88, 0.83, 0.97), sym('am', 1.94, 2.06, 0.885, 0.896, 0.87, 0.96),
    full('k', 2.15, 2.18, 0.41, 0.78, 0.95), full('c', 2.18, 2.186, 0.41, 0.925, 0.95), full('c', 2.18, 2.186, 0.39, 0.855, 0.87),
    full('c', 2.186, 2.191, 0.07, 0.83, 0.9),
    // The hood, low at the nose and rising to the cowl, the fender tops beside it, the black cowl
    full('p', 0.94, 1.9, 0.9, 0.88, 0.98), full('p', 1.05, 1.6, 0.86, 0.98, 1.05), full('p', 1.6, 2.12, 0.84, 0.96, 1.01),
    full('k', 0.95, 1.05, 0.82, 1.04, 1.08),
    // The openings, stepped round each tire, the blistered arches standing out round them and the black wheel wells
    full('p', 0.87, 1.0, 0.89, 0.58, 0.9), full('p', 1.0, 1.13, 0.89, 0.7, 0.9), full('p', 1.13, 1.49, 0.89, 0.82, 0.9),
    full('p', 1.49, 1.62, 0.89, 0.7, 0.9), full('p', 1.62, 1.9, 0.89, 0.58, 0.9),
    sym('p', 1.0, 1.13, 0.885, 0.91, 0.7, 0.76), sym('p', 1.13, 1.49, 0.885, 0.91, 0.82, 0.88), sym('p', 1.49, 1.62, 0.885, 0.91, 0.7, 0.76),
    full('k', 0.92, 1.7, 0.64, 0.44, 0.88),
    full('p', -1.75, -1.62, 0.89, 0.58, 0.92), full('p', -1.62, -1.49, 0.89, 0.7, 0.92), full('p', -1.49, -1.13, 0.89, 0.82, 0.92),
    full('p', -1.13, -1.0, 0.89, 0.7, 0.92), full('p', -1.0, -0.87, 0.89, 0.58, 0.92),
    sym('p', -1.62, -1.49, 0.885, 0.91, 0.7, 0.76), sym('p', -1.49, -1.13, 0.885, 0.91, 0.82, 0.88), sym('p', -1.13, -1.0, 0.885, 0.91, 0.7, 0.76),
    full('k', -1.7, -0.92, 0.64, 0.44, 0.88),
    // The four-door body to the window line, a black strip along the sills, door handles and the painted mirrors
    full('p', -0.87, 0.87, 0.89, 0.42, 1.1), full('p', -1.75, -0.87, 0.89, 0.92, 1.12), full('p', -2.23, -1.75, 0.89, 0.62, 1.12),
    sym('k', -0.87, 0.87, 0.885, 0.897, 0.3, 0.42),
    sym('ks', 0.08, 0.21, 0.89, 0.897, 0.96, 0.99), sym('ks', -0.95, -0.82, 0.89, 0.897, 0.98, 1.01),
    sym('p', 0.7, 0.84, 0.89, 1.04, 1.13, 1.26),
    // The back: the painted bumper with its black lower edge and the tailpipe, the lift-gate with the plate under a
    // chrome garnish, and the tail lamps climbing the D-pillars beside the glass, wrapping onto the sides
    full('p', -2.27, -2.02, 0.42, 0.36, 0.62), sym('p', -2.26, -1.8, 0.42, 0.89, 0.34, 0.62), full('k', -2.27, -1.95, 0.8, 0.3, 0.36),
    full('k', -2.234, -2.23, 0.18, 0.8, 0.99), full('w', -2.238, -2.234, 0.16, 0.82, 0.97), full('c', -2.238, -2.23, 0.32, 1.0, 1.04),
    sym('tl', -2.24, -2.225, 0.62, 0.88, 0.86, 1.1), sym('w', -2.24, -2.225, 0.62, 0.88, 0.78, 0.86), sym('tl', -2.225, -2.205, 0.62, 0.85, 1.1, 1.22),
    sym('tl', -2.165, -2.145, 0.62, 0.835, 1.22, 1.34), sym('tl', -2.105, -2.085, 0.66, 0.815, 1.34, 1.43),
    sym('tl', -2.22, -2.1, 0.89, 0.896, 0.84, 1.1),
    [['c', -2.28, -2.14, -0.62, -0.52, 0.24, 0.3]],
    // The greenhouse: the steeply raked windshield, stepped, over the side glass, painted A-pillars, black B- and
    // C-pillars, the window line sweeping up into the pointed quarter glass, the thick D-pillars leaning forward, the
    // raked lift-gate glass, the roof falling toward the back and the small spoiler over the glass
    full('g', -2.2, 0.98, 0.85, 1.1, 1.22), full('g', -2.14, 0.76, 0.835, 1.22, 1.34), full('g', -2.08, 0.55, 0.815, 1.34, 1.46),
    full('g', -2.02, 0.34, 0.795, 1.46, 1.56), full('g', -1.96, 0.16, 0.77, 1.56, 1.625),
    sym('r', 0.91, 0.99, 0.835, 0.86, 1.1, 1.22), sym('r', 0.69, 0.77, 0.82, 0.845, 1.22, 1.34), sym('r', 0.48, 0.56, 0.8, 0.825, 1.34, 1.46),
    sym('r', 0.27, 0.35, 0.78, 0.805, 1.46, 1.56), sym('r', 0.09, 0.17, 0.755, 0.78, 1.56, 1.625),
    sym('rk', -0.38, -0.3, 0.825, 0.855, 1.1, 1.625), sym('rk', -1.29, -1.21, 0.825, 0.855, 1.12, 1.625),
    sym('r', -1.8, -1.5, 0.8, 0.86, 1.1, 1.2),
    sym('r', -2.2, -1.9, 0.62, 0.86, 1.1, 1.22), sym('r', -2.14, -1.84, 0.62, 0.845, 1.22, 1.34), sym('r', -2.08, -1.76, 0.62, 0.825, 1.34, 1.46),
    sym('r', -2.02, -1.68, 0.62, 0.805, 1.46, 1.56), sym('r', -1.96, -1.6, 0.6, 0.78, 1.56, 1.625),
    full('r', -1.98, 0.4, 0.775, 1.625, 1.66), full('r', -1.85, 0.1, 0.7, 1.66, 1.68), full('g', -2.205, -2.2, 0.6, 1.1, 1.22),
    full('s', -2.04, -1.94, 0.6, 1.6, 1.635))},
  ix: {dash: '#232427', trim: '#5c5a57', hoodY: 0.67, wheel: 4, cluster: 'pod', upright: true, wrap: true},
  // The smooth body: a rounded nose falling to the bumper, blistered arches, the steeply raked windshield, the roof
  // falling toward the back, the window line sweeping up into the pointed quarter glass between thick D-pillars, the
  // raked lift-gate glass over an upright gate; lamps, grilles, seams and handles as patches; the bumpers, fog lamps,
  // spoiler, mirrors and the tailpipe as parts; five-spoke alloys
  smooth: {
    W: 0.91, nose: [1.85, 2.24, 2.6], tail: [-2.12, -2.25, 3.6], arch: [0.44, 0.38], track: 0.785,
    wv: [[-2.25, 0.978], [-1.84, 0.978], [-1.76, 1], [-0.86, 1], [-0.78, 0.978], [0.78, 0.978], [0.86, 1], [1.76, 1], [1.84, 0.978], [2.24, 0.978]],
    fender: {z: 0.88, in: [[-1.84, 0], [-1.76, 0.02], [-0.86, 0.02], [-0.78, 0], [0.78, 0], [0.86, 0.02], [1.76, 0.02], [1.84, 0]]},
    zs: [[-2.25, 1.05], [-2.2, 1.1], [-2.1, 1.16], [-1.95, 1.3], [-1.8, 1.26], [-1.62, 1.17], [-1.42, 1.12], [0.0, 1.1], [0.9, 1.09],
      [1.0, 1.06], [1.3, 1.04], [1.7, 1.0], [2.0, 0.95], [2.15, 0.86], [2.24, 0.72]],
    cr: [[-2.25, 0], [-2.0, 0.005], [0.9, 0.005], [1.05, 0.02], [1.9, 0.02], [2.24, 0]],
    zb: [[-2.25, 0.34], [-2.05, 0.3], [-1.8, 0.4], [-0.9, 0.3], [0.9, 0.3], [1.8, 0.42], [2.05, 0.32], [2.24, 0.4]],
    rt: [[-2.25, 0.08], [-1.4, 0.06], [0.9, 0.06], [1.05, 0.12], [2.24, 0.14]], rb: 0.07, bulge: 0.025,
    gh: {
      zr: [[-2.24, 1.06], [-2.17, 1.25], [-2.08, 1.45], [-2.02, 1.56], [-1.96, 1.615], [-1.8, 1.645], [-1.5, 1.66], [-0.4, 1.68], [0.0, 1.672],
        [0.15, 1.64], [0.35, 1.53], [0.6, 1.37], [0.8, 1.22], [0.99, 1.07]],
      Wb: [[-2.24, 0.7], [-2.0, 0.82], [-1.6, 0.85], [0.99, 0.84]], Wt: [[-2.24, 0.66], [-1.9, 0.72], [-0.4, 0.77], [0.3, 0.75], [0.99, 0.72]],
      ws: [0.12, 0.09], rw: [-1.95, -1.98], side: [0.94, -1.84, 0.6, 1.2], pillars: [[-0.38, -0.3, 'trim'], [-1.29, -1.21, 'trim']], belt: 0.7, edge: 1},
    decals: [
      // The face: the swept headlamps with amber at their outer ends, the upper grille in its chrome frame, the
      // lower grille with its bar
      ['nose', 0.42, 0.98, 0.8, 0.97, 'trim'], ['nose', 0.43, 0.92, 0.81, 0.96, 'lens', {lens: 1, off: 0.006}], ['nose', 0.92, 1.1, 0.86, 0.95, 'amber', {off: 0.006}],
      ['nose', -0.41, 0.41, 0.78, 0.95, 'chrome'], ['nose', -0.38, 0.38, 0.8, 0.925, 'trim', {off: 0.005}], ['nose', -0.38, 0.38, 0.855, 0.87, 'chrome', {off: 0.007}],
      ['nose', -0.46, 0.46, 0.42, 0.6, 'trim'], ['nose', -0.44, 0.44, 0.5, 0.52, 'chrome', {off: 0.005}], ['nose', 0.56, 0.76, 0.41, 0.56, 'trim'],
      ['nose', -0.88, 0.88, 0.71, 0.716, 'seam'],
      // The black strip along the sills, door shut lines, handles; the hood's shut line and the black cowl
      ['side', -0.86, 0.86, 0.3, 0.42, 'trim', {off: 0.004}],
      ['side', 0.93, 0.936, 0.44, 1.07, 'seam'], ['side', -0.32, -0.314, 0.44, 1.09, 'seam'], ['side', -0.36, -0.354, 0.44, 1.09, 'seam'],
      ['side', -1.26, -1.254, 0.92, 1.11, 'seam'], ['side', -0.87, -0.864, 0.44, 0.92, 'seam'],
      ['side', 0.08, 0.21, 0.96, 0.99, 'trim', {off: 0.004}], ['side', -0.95, -0.82, 0.98, 1.01, 'trim', {off: 0.004}],
      ['top', 1.05, 1.06, -0.8, 0.8, 'seam'], ['top', 0.95, 1.04, -0.78, 0.78, 'trim'],
      // The back: the tail lamps climbing the D-pillars and wrapping round, their reversing lamps, the plate under its
      // chrome garnish, the bumper's black lower edge
      ['tail', 0.6, 1.0, 0.86, 1.1, 'red'], ['tail', 0.6, 1.0, 0.78, 0.86, 'clear'],
      ['tail', -0.32, 0.32, 1.0, 1.04, 'chrome'], ['tail', -0.18, 0.18, 0.8, 0.99, 'trim'], ['tail', -0.16, 0.16, 0.82, 0.97, 'plate', {off: 0.005}],
      ['tail', -0.9, 0.9, 0.62, 0.626, 'seam'], ['tail', -0.8, 0.8, 0.3, 0.36, 'trim']],
    parts: [
      // The fog lamps in their pockets, the lip, the badge
      ['round', 2.17, 2.205, 0.56, 0.76, 0.41, 0.56, 'trim', {rr: 0.02}], ['cyl', 2.19, 2.212, 0.6, 0.72, 0.44, 0.53, 'lens', {lens: 1}],
      ['round', 2.0, 2.2, -0.76, 0.76, 0.26, 0.32, 'trim', {rr: 0.02}], ['box', 2.16, 2.191, -0.07, 0.07, 0.83, 0.9, 'chrome', {one: true}],
      // The tail lamps up the D-pillars beside the raked glass
      ['round', -2.235, -1.99, 0.63, 0.87, 0.84, 1.16, 'red', {rr: 0.03, zf: 1.46}],
      // The roof spoiler, mirrors with their turn repeaters, the tailpipe
      ['round', -2.07, -1.94, -0.6, 0.6, 1.575, 1.625, 'paint', {rr: 0.015}],
      ['round', 0.7, 0.84, 0.89, 1.04, 1.13, 1.26, 'paint', {rr: 0.035}], ['box', 0.76, 0.86, 0.84, 0.9, 1.1, 1.15, 'trim'],
      ['cyl', -2.28, -2.14, -0.62, -0.52, 0.24, 0.3, 'chrome', {axis: 'u'}],
      ['box', -2.27, -1.95, -0.8, 0.8, 0.26, 0.31, 'under', {one: true}], ['box', 1.05, 1.95, -0.5, 0.5, 0.24, 0.3, 'under', {one: true}]],
    wheel: {style: 'alloy', spokes: 5, hub: '#c6c8c4'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.crv07.cab3d = {parts: CARS.crv07.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.2, 0.98, -0.85, 0.85, 1.1, 1.625]])};
