// The 1989 Nissan 240SX fastback (S13, the US 180SX): the KA24E 2.4 single-cam four (140 hp at 5,600 rpm, 206 Nm at
// 4,400), a five-speed and rear drive, about 1,200 kg. Its real size: 4.54 m long, 1.69 wide, 1.29 high, 2.475 m between
// the axles, 1.465 / 1.46 m track, on 195/60R15 tires. The low wedge nose with pop-up headlamps, the US five-mph bumpers in
// body color with a black strip and long amber lamps, a long flat hood, frameless door glass, a black B-pillar and the
// long quarter window tapering along the shallow hatch glass, the lip spoiler across the tail, wide tail lamps with a
// dark garnish between them
CARS.s13 = rosterCar('s13', {
  short: '240SX', year: 1989, drive: 'rear', mass: 1200, r: 0.3, fd: 4.083, gears: [3.321, 1.902, 1.308, 1.0, 0.838], rev: 3.382,
  hp: 140, hpRpm: 5600, peakTq: 206, tqPeak: 4400, idle: 750, redline: 6500, gaugeMax: 8000, wb: 2.47, front: 0.55, cyl: 4, inertia: 4,
  grip: [0.94, 0.94], eyeH: 1.05, paint: '#8e9399',
  engine: 'KA24E 2.4 single cam: 140 hp at 5,600 rpm, 206 Nm at 4,400 rpm', note: 'Torquey, long and tail-happy. Born to drift',
  blurb: 'A 1989 240SX fastback: pop-ups, rear-wheel drive and the torquey KA24 truck engine. A drift car before anyone called it that.',
  dims: {len: 4.54, wid: 1.69, hgt: 1.29},
  shape: {track: 0.7325, tw: 0.0975, hub: '#b4b6b4', axles: [-1.235, 1.235], parts: parts(
    // The US five-mph bumper in body color: a black strip across it, the long amber lamps in its top corners wrapping round,
    // a small intake and the black air dam under it
    nose(1.95, 2.165, 0.83, 0.2, 0.47, 0.42), sym('p', 1.6, 2.1, 0.8, 0.845, 0.2, 0.47),
    full('k', 2.165, 2.172, 0.72, 0.3, 0.34), sym('k', 1.95, 2.1, 0.845, 0.851, 0.3, 0.34),
    full('k', 2.16, 2.168, 0.38, 0.22, 0.29),
    sym('am', 2.14, 2.168, 0.45, 0.8, 0.39, 0.45), sym('am', 1.96, 2.08, 0.845, 0.851, 0.39, 0.45),
    full('k', 1.95, 2.12, 0.76, 0.16, 0.2),
    // The slim nose above it with a slot and a plain badge, sloping back into the hood
    nose(1.86, 2.12, 0.83, 0.47, 0.6, 0.4), full('k', 2.12, 2.126, 0.34, 0.5, 0.55), full('c', 2.126, 2.13, 0.05, 0.51, 0.54),
    // The pop-up headlamps, raised: their black housings with the painted lids on top, the lenses in their fronts
    sym('pp', 1.62, 1.86, 0.42, 0.78, 0.63, 0.79), sym('pl', 1.86, 1.87, 0.44, 0.76, 0.65, 0.77),
    // The front fenders and the long hood in steps up to the black cowl; the arch with its lip, the black well
    full('p', 1.575, 1.86, 0.835, 0.2, 0.63), full('p', 1.25, 1.86, 0.835, 0.63, 0.65),
    full('p', 1.25, 1.575, 0.835, 0.665, 0.69), full('p', 0.895, 1.25, 0.835, 0.665, 0.74), full('p', 0.55, 0.895, 0.835, 0.2, 0.8),
    full('k', 0.5, 0.64, 0.76, 0.8, 0.84),
    sym('p', 0.895, 1.575, 0.8, 0.845, 0.665, 0.69), sym('p', 1.54, 1.575, 0.8, 0.845, 0.2, 0.665), sym('p', 0.895, 0.93, 0.8, 0.845, 0.2, 0.665),
    full('k', 0.91, 1.56, 0.6, 0.2, 0.665),
    // The long door, its shut lines, the black side molding and the black handle; the sills
    full('p', -0.895, 0.55, 0.835, 0.2, 0.875),
    sym('k', 0.545, 0.552, 0.835, 0.839, 0.3, 0.86), sym('k', -0.56, -0.553, 0.835, 0.839, 0.3, 0.875), sym('ks', -0.53, -0.41, 0.835, 0.843, 0.77, 0.8),
    sym('ks', -0.895, 0.895, 0.835, 0.843, 0.46, 0.49),
    sym('p', -0.9, 0.9, 0.835, 0.842, 0.17, 0.26),
    // The rear quarter over its arch, lip and well, the body behind it up to the tail
    full('p', -1.575, -0.895, 0.835, 0.665, 0.895),
    sym('p', -1.575, -0.895, 0.8, 0.845, 0.665, 0.69), sym('p', -0.93, -0.895, 0.8, 0.845, 0.2, 0.665), sym('p', -1.575, -1.54, 0.8, 0.845, 0.2, 0.665),
    full('k', -1.56, -0.91, 0.6, 0.2, 0.665),
    full('p', -2.3, -1.575, 0.835, 0.2, 0.915), full('p', -2.3, -1.95, 0.8, 0.915, 0.935),
    // The tail: wide tail lamps wrapping round the corners, the reversing lamps at their inner ends, the dark garnish
    sym('tl', -2.312, -2.3, 0.52, 0.82, 0.66, 0.8), sym('tl', -2.26, -2.1, 0.835, 0.842, 0.66, 0.8), sym('w', -2.31, -2.3, 0.45, 0.52, 0.66, 0.8),
    full('tr', -2.308, -2.3, 0.45, 0.66, 0.8),
    // The rear bumper the same as the front, the plate above its strip, the tailpipe on the right
    nose(-2.375, -2.1, 0.83, 0.2, 0.5, 0.45), sym('p', -2.3, -1.6, 0.8, 0.845, 0.2, 0.5),
    full('k', -2.382, -2.375, 0.72, 0.28, 0.32), sym('k', -2.25, -2.1, 0.845, 0.851, 0.28, 0.32),
    full('k', -2.378, -2.375, 0.18, 0.33, 0.49), full('w', -2.381, -2.378, 0.152, 0.335, 0.485),
    full('k', -2.34, -2.12, 0.7, 0.16, 0.2), [['c', -2.4, -2.25, 0.48, 0.56, 0.17, 0.23]],
    // The lip spoiler across the tail under the hatch glass
    full('s', -2.33, -2.1, 0.74, 0.93, 0.965),
    // Black mirrors on the door's front corners
    sym('k', 0.4, 0.53, 0.835, 0.97, 0.86, 0.95), sym('k', 0.45, 0.56, 0.77, 0.835, 0.85, 0.9),
    // The greenhouse in steps: the raked windshield, the long door glass, the black B-pillar, the long quarter window
    // tapering along the shallow hatch glass between thin body-color pillars; the short roof on top
    full('g', -1.505, 0.505, 0.79, 0.85, 0.96), full('g', -1.307, 0.315, 0.765, 0.96, 1.07), full('g', -1.265, 0.133, 0.735, 1.07, 1.17),
    full('g', -0.902, -0.022, 0.7, 1.17, 1.255), full('r', -0.72, 0.02, 0.67, 1.255, 1.29),
    full('g', -1.98, -1.505, 0.72, 0.85, 0.96), full('g', -1.688, -1.307, 0.7, 0.96, 1.07),
    sym('rk', -0.56, -0.5, 0.785, 0.798, 0.85, 0.96), sym('rk', -0.56, -0.5, 0.76, 0.773, 0.96, 1.07),
    sym('rk', -0.56, -0.5, 0.73, 0.743, 1.07, 1.17), sym('rk', -0.56, -0.5, 0.695, 0.708, 1.17, 1.255),
    sym('r', -1.98, -1.505, 0.72, 0.802, 0.85, 0.96), sym('r', -1.688, -1.307, 0.7, 0.777, 0.96, 1.07),
    sym('r', -1.265, -1.118, 0.67, 0.747, 1.07, 1.17), sym('r', -0.902, -0.8, 0.63, 0.712, 1.17, 1.255))},
  ix: {dash: '#202024', trim: '#2a2a2e', hoodY: 0.645, popups: true, wheel: 4, cluster: 'pod'},
  // The smooth body: long, low and smooth-sided, a rounded wedge nose under the pop-ups, a long flat hood, a gently rising
  // belt, the roof falling away early into the long shallow hatch glass down to a short tail; the flush bumpers are part
  // of the body. The air dam, the lip spoiler, mirrors and the tailpipe are parts; lamps, slot, bumper strips, molding,
  // seams and the plate are decals; the pop-ups rise out of the
  // hood's corners; the SE's alloys
  smooth: {
    W: 0.845, nose: [1.78, 2.165, 2.7], tail: [-2.1, -2.375, 3.6], arch: [0.345, 0.3], track: 0.7325, rt: [[-2.375, 0.07], [-1.6, 0.06], [-1.2, 0.045], [0.6, 0.045], [0.9, 0.07], [2.165, 0.07]],
    rb: 0.05, bulge: 0.02,
    zs: [[-2.375, 0.5], [-2.36, 0.6], [-2.33, 0.88], [-2.3, 0.915], [-2.15, 0.93], [-1.9, 0.922], [-1.5, 0.905], [-0.9, 0.89], [0.0, 0.878], [0.4, 0.868], [0.55, 0.83], [0.7, 0.79],
      [1.0, 0.745], [1.4, 0.7], [1.8, 0.655], [2.0, 0.63], [2.1, 0.6], [2.15, 0.54], [2.165, 0.47]],
    cr: [[-2.28, 0], [-2.1, 0.01], [-1.98, 0], [0.55, 0], [0.75, 0.015], [1.95, 0.015], [2.1, 0]],
    zb: [[-2.375, 0.3], [-2.33, 0.21], [-2.1, 0.2], [1.95, 0.2], [2.14, 0.22], [2.165, 0.3]],
    gh: {
      zr: [[-2.03, 0.925], [-1.95, 0.955], [-1.6, 1.04], [-1.25, 1.13], [-0.95, 1.205], [-0.75, 1.25], [-0.5, 1.282], [-0.25, 1.29], [-0.08, 1.275],
        [0.05, 1.23], [0.2, 1.15], [0.38, 1.04], [0.52, 0.94], [0.6, 0.87], [0.63, 0.83]],
      Wb: [[-2.03, 0.66], [-1.6, 0.75], [0.4, 0.785], [0.63, 0.72]],
      Wt: [[-2.03, 0.56], [-1.2, 0.64], [-0.5, 0.67], [0.1, 0.655], [0.63, 0.58]],
      ws: [-0.08, -0.11], rw: [-0.74, -0.77], side: [0.52, -1.55, 1.8, 0.88],
      pillars: [[-0.56, -0.5, 'trim']]},
    popups: {u: [1.6, 1.88], vIn: 0.42, front: 1.86, rise: 0.15, vMid: 0.6, lenses: 1},
    decals: [
      ['nose', -0.34, 0.34, 0.5, 0.55, 'trim'], ['nose', -0.05, 0.05, 0.51, 0.54, 'chrome', {off: 0.004}],         // the slot and its badge
      ['nose', -0.9, 0.9, 0.465, 0.472, 'seam'], ['nose', -0.74, 0.74, 0.3, 0.34, 'rubber', {off: 0.006}],          // the bumper's top line, its strip
      ['nose', 0.46, 0.92, 0.39, 0.45, 'amber', {off: 0.004}], ['nose', -0.38, 0.38, 0.22, 0.29, 'trim'],          // the long amber lamps, the intake
      ['tail', -0.9, 0.9, 0.5, 0.507, 'seam'], ['tail', -0.74, 0.74, 0.28, 0.32, 'rubber', {off: 0.006}],          // the rear bumper's top line, its strip
      ['tail', -0.152, 0.152, 0.335, 0.485, 'plate'],                                                              // the plate
      ['tail', 0.52, 0.98, 0.66, 0.8, 'red'], ['tail', 0.45, 0.52, 0.66, 0.8, 'clear'],                           // the wide tail lamps, reversing lamps
      ['tail', -0.45, 0.45, 0.66, 0.8, 'dred'],                                                                   // the garnish between them
      ['side', -0.895, 0.895, 0.46, 0.49, 'trim', {off: 0.004}],                                                  // the side molding
      ['side', 0.545, 0.552, 0.25, 0.83, 'seam'], ['side', -0.56, -0.553, 0.25, 0.87, 'seam'],                     // the door's shut lines
      ['side', -0.53, -0.41, 0.77, 0.8, 'trim', {off: 0.004}],                                                    // the handle
      ['side', -0.9, 0.9, 0.26, 0.266, 'seam'],                                                                   // the sill's edge
      ['top', 0.52, 0.64, -0.72, 0.72, 'trim'], ['top', 0.64, 1.6, 0.72, 0.728, 'seam']],                          // the cowl, the hood's shut line
    parts: [
      ['round', 1.95, 2.13, -0.76, 0.76, 0.16, 0.215, 'trim', {rr: 0.015}],                                       // the air dam
      ['round', -2.34, -2.12, -0.7, 0.7, 0.16, 0.215, 'trim', {rr: 0.015}],                                       // and the rear valance
      ['cyl', -2.4, -2.25, 0.48, 0.56, 0.17, 0.23, 'chrome', {axis: 'u', one: 1}],                                // the tailpipe
      ['round', -2.33, -2.1, -0.74, 0.74, 0.925, 0.965, 'paint', {rr: 0.015}],                                    // the lip spoiler
      ['round', 0.4, 0.53, 0.8, 0.97, 0.86, 0.95, 'trim', {rr: 0.03}]],                                           // the mirrors
    wheel: {style: 'alloy', spokes: 7, hub: '#b4b6b4'}
  }
});
// The cockpit takes its windshield from the tallest glass box, so it gets the model's parts with one full-height pane
CARS.s13.cab3d = {parts: CARS.s13.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.98, 0.6, -0.79, 0.79, 0.85, 1.255]])};
