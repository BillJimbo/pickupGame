// The 2008 Chevrolet Corvette coupe (C6, 2005-13): the LS3 6.2 small block new for 2008 (430 hp at 5,900 rpm, 575 Nm
// at 4,600 rpm), the TR6060 six-speed (2.66, 1.78, 1.30, 1.00, 0.74, 0.50) in the rear transaxle on a 3.42 final drive,
// about 1,460 kg. Its size: 4.44 m long, 1.84 m wide, 1.25 m high, 2.69 m between the axles, a 1.58 m track in front and
// 1.54 at the back, run-flat 245/40ZR18 tires in front and 285/35ZR19 behind. Shorter and tighter than the C5: fixed
// headlamps under clear covers on the fender tops (the first exposed lamps since 1962), a wide oval mouth, a slanted
// vent behind each front wheel, a less raked windshield, the targa roof over a body-color hoop, the glass hatch, and a
// short high tail with four round lamps and four tailpipes in the middle
CARS.vette6 = rosterCar('vette6', {
  short: 'Corvette (C6)', year: 2008, drive: 'rear', mass: 1460, r: 0.34, fd: 3.42, gears: [2.66, 1.78, 1.3, 1.0, 0.74, 0.5], rev: 2.9, gate: 'l6',
  hp: 430, hpRpm: 5900, peakTq: 575, tqPeak: 4600, idle: 600, redline: 6600, gaugeMax: 7000, wb: 2.69, front: 0.51, cyl: 8, inertia: 3.4,
  grip: [1.11, 1.11], eyeH: 1.0, eyeHor: 0.43, paint: '#151517', lowFrac: 0.74, idleTq: 0.35,
  engine: 'LS3 6.2 V8: 430 hp at 5,900 rpm, 575 Nm at 4,600 rpm', note: 'Exposed headlights, a six-speed and a lot of torque',
  blurb: 'A 2008 Corvette: the LS3 6.2, a six-speed manual, and headlights you can finally see.',
  dims: {len: 4.435, wid: 1.844, hgt: 1.245},
  // Its real size: 4.435 m long, 1.84 wide, 1.25 high, axles 2.69 m apart, track 1.58 / 1.54 m, 245 and 285 mm tires on 18s and 19s
  shape: {track: 0.78, tw: 0.1325, hub: '#c6c8c8', axles: [-1.345, 1.345], parts: parts(
    // The nose: its tip over the wide oval mouth (black, set back), the fascia's corners with the mouth's ends and the
    // small fog lamps, the black lip under it all, the badge (a plain disc here) on the tip
    [['p', 2.16, 2.285, -0.45, 0.45, 0.34, 0.46], ['p', 2.1, 2.26, -0.45, 0.45, 0.14, 0.205], ['k', 2.2, 2.27, -0.45, 0.45, 0.205, 0.34]],
    sym('p', 2.04, 2.24, 0.45, 0.72, 0.14, 0.46), sym('p', 1.72, 2.12, 0.72, 0.9, 0.18, 0.46),
    sym('k', 2.24, 2.247, 0.45, 0.6, 0.22, 0.33), sym('hl', 2.24, 2.246, 0.62, 0.7, 0.26, 0.31),
    full('k', 2.02, 2.25, 0.72, 0.11, 0.14),                                                                // the lip
    [['p', 2.04, 2.27, -0.45, 0.45, 0.46, 0.55]], sym('p', 1.98, 2.22, 0.45, 0.62, 0.46, 0.57),
    full('c', 2.27, 2.277, 0.045, 0.47, 0.52),
    // The headlamps under their clear covers, long drops lying on the fender tops at the nose's corners, wider at the
    // front; amber side markers in the fascia's flanks
    sym('p', 1.72, 2.0, 0.5, 0.9, 0.46, 0.6), sym('p', 2.0, 2.18, 0.62, 0.84, 0.46, 0.535), sym('hlt', 2.0, 2.2, 0.5, 0.8, 0.53, 0.59), sym('hlt', 1.78, 2.0, 0.58, 0.88, 0.6, 0.64),
    sym('am', 1.92, 2.04, 0.9, 0.906, 0.44, 0.5),
    // The hood between the fender peaks, rising to the black cowl
    full('p', 1.72, 1.98, 0.5, 0.57, 0.61), full('p', 1.3, 1.72, 0.5, 0.62, 0.69), full('p', 0.78, 1.3, 0.5, 0.62, 0.77),
    sym('p', 1.3, 1.72, 0.5, 0.9, 0.62, 0.72), sym('p', 0.78, 1.3, 0.5, 0.9, 0.62, 0.79),
    full('k', 0.66, 0.78, 0.8, 0.79, 0.845),
    full('k', 1.0, 1.69, 0.63, 0.2, 0.62),                                                                  // the wheel wells
    sym('p', 0.97, 1.72, 0.87, 0.922, 0.62, 0.69),                                                          // the fender lips
    sym('p', 1.69, 1.73, 0.82, 0.9, 0.18, 0.62), sym('p', 0.93, 0.97, 0.82, 0.922, 0.2, 0.62),              // arch edges
    // The doors over the sills, tucking in above the waist, the slanted vent with its blade behind each front wheel, the
    // rear quarters over their arches
    full('p', -0.97, 0.97, 0.89, 0.14, 0.3), full('p', -0.93, 0.93, 0.922, 0.3, 0.62), full('p', -0.97, 0.66, 0.89, 0.62, 0.86),
    full('p', 0.66, 0.78, 0.89, 0.62, 0.8),
    sym('k', 0.7, 0.93, 0.922, 0.926, 0.47, 0.6), sym('p', 0.71, 0.92, 0.926, 0.929, 0.53, 0.545),
    full('p', -1.72, -0.97, 0.89, 0.62, 0.93), sym('p', -1.72, -0.97, 0.87, 0.922, 0.62, 0.69),
    full('k', -1.69, -1.0, 0.63, 0.2, 0.62), sym('p', -0.97, -0.93, 0.82, 0.922, 0.2, 0.62), sym('p', -1.73, -1.69, 0.82, 0.922, 0.2, 0.62),
    // The door's touch-pad release (no handles), and mirrors in body color on short black stalks
    sym('ks', -0.76, -0.68, 0.89, 0.896, 0.81, 0.83),
    sym('p', 0.5, 0.64, 0.91, 1.03, 0.92, 1.0), sym('k', 0.54, 0.6, 0.84, 0.91, 0.91, 0.94),
    // The greenhouse: the windshield in steps and the frameless door glass, the lift-off roof with its black edge, the
    // body-color hoop behind the doors, the glass hatch wrapping round the sides down to the high deck
    full('g', -0.68, 0.74, 0.85, 0.86, 0.96), full('g', -0.68, 0.53, 0.82, 0.96, 1.05), full('g', -0.68, 0.32, 0.78, 1.05, 1.14),
    full('g', -0.68, 0.12, 0.73, 1.14, 1.225),
    full('r', -0.82, 0.12, 0.7, 1.225, 1.245), sym('rk', -0.82, 0.12, 0.7, 0.712, 1.21, 1.23),
    sym('r', -0.82, -0.68, 0.845, 0.855, 0.86, 0.96), sym('r', -0.82, -0.68, 0.815, 0.825, 0.96, 1.05), sym('r', -0.82, -0.68, 0.775, 0.785, 1.05, 1.14),
    sym('r', -0.82, -0.68, 0.725, 0.735, 1.14, 1.225),
    full('g', -1.08, -0.82, 0.75, 0.9, 1.2), full('g', -1.35, -1.08, 0.77, 0.92, 1.12), full('g', -1.6, -1.35, 0.79, 0.93, 1.04),
    full('g', -1.8, -1.6, 0.79, 0.93, 0.985),
    // The short tail: its block, the deck with its ducktail lip and the high stop lamp, the fascia's middle and corners
    // with four round lamps high up (reversing lamps in the inner pair), the plate between, the black diffuser and the
    // four tailpipes in the middle; red side markers
    full('p', -2.12, -1.72, 0.91, 0.2, 0.93), full('p', -2.15, -1.8, 0.86, 0.93, 0.985), full('tr', -2.155, -2.15, 0.25, 0.962, 0.978),
    [['p', -2.155, -2.12, -0.56, 0.56, 0.32, 0.95]], sym('p', -2.145, -2.12, 0.56, 0.88, 0.32, 0.93),
    sym('tl', -2.163, -2.155, 0.39, 0.55, 0.77, 0.87), sym('tl', -2.163, -2.155, 0.42, 0.52, 0.75, 0.89),
    sym('tl', -2.153, -2.145, 0.63, 0.79, 0.77, 0.87), sym('tl', -2.153, -2.145, 0.66, 0.76, 0.75, 0.89),
    sym('w', -2.166, -2.163, 0.44, 0.5, 0.8, 0.84),
    full('w', -2.16, -2.155, 0.1525, 0.5, 0.652), sym('tr', -2.05, -1.93, 0.91, 0.916, 0.62, 0.68),
    full('k', -2.15, -2.02, 0.8, 0.15, 0.32),
    sym('c', -2.19, -2.1, 0.12, 0.2, 0.2, 0.28), sym('c', -2.19, -2.1, 0.24, 0.32, 0.2, 0.28))},
  ix: {dash: '#161618', trim: '#222226', hoodY: 0.645, long: true, wheel: 4, cluster: 'pod'},
  // The smooth body: tighter than the C5, the nose a rounded wedge with the lamps lying in its corners, the hood falling
  // between fender peaks, a crisp waist and a short, high Kamm tail with a ducktail. The greenhouse: a windshield less
  // raked than the C5's, the roof panel, a body-color hoop and the glass hatch wrapping down the sides. Lamps, the mouth,
  // vents, seams and the plate are patches; the lip, mirrors, diffuser and tailpipes are parts; five-spoke alloys.
  smooth: {
    W: 0.922, nose: [1.75, 2.285, 2.4], tail: [-1.95, -2.155, 4.5], arch: [0.38, 0.34], bulge: 0.04, track: 0.78,
    zs: [[-2.155, 0.9], [-2.13, 0.96], [-2.05, 0.98], [-1.85, 0.975], [-1.6, 0.955], [-1.3, 0.935], [-0.97, 0.9], [0.0, 0.865], [0.66, 0.855],
      [0.78, 0.81], [1.0, 0.79], [1.3, 0.77], [1.72, 0.7], [2.0, 0.63], [2.18, 0.57], [2.25, 0.51], [2.285, 0.44]],
    cr: [[-2.15, 0], [-2.05, 0.01], [-1.85, 0.01], [-1.8, 0], [0.78, 0], [0.95, -0.02], [1.6, -0.02], [1.9, 0]],
    zb: [[-2.155, 0.33], [-2.12, 0.18], [-1.9, 0.15], [1.8, 0.14], [2.2, 0.12], [2.26, 0.17], [2.285, 0.26]],
    rt: [[-2.155, 0.07], [-1.8, 0.07], [-1.3, 0.05], [0.6, 0.05], [1.0, 0.08], [2.285, 0.1]], rb: 0.06,
    gh: {
      zr: [[-1.82, 0.98], [-1.6, 1.035], [-1.35, 1.11], [-1.08, 1.19], [-0.82, 1.232], [-0.5, 1.245], [-0.15, 1.243], [0.1, 1.226], [0.25, 1.18],
        [0.42, 1.1], [0.6, 0.98], [0.7, 0.9], [0.76, 0.862]],
      Wb: [[-1.82, 0.78], [-1.4, 0.84], [-0.8, 0.86], [0.4, 0.84], [0.76, 0.76]],
      Wt: [[-1.82, 0.64], [-1.2, 0.69], [-0.5, 0.71], [0.12, 0.7], [0.76, 0.62]],
      ws: [0.12, 0.09], rw: [-0.82, -0.85], side: [0.72, -1.95, 0, 0.93], pillars: [[-0.82, -0.68, 'paint']], seal: 0.03},
    decals: [
      ['nose', 0.42, 0.98, 0.53, 0.6, 'lens', {lens: 1}], ['top', 1.76, 1.99, 0.6, 0.8, 'lens', {lens: 1}],   // the headlamps
      ['nose', -0.5, 0.5, 0.205, 0.34, 'trim'], ['nose', 0.5, 0.64, 0.22, 0.33, 'trim'],                      // the mouth
      ['nose', 0.66, 0.76, 0.26, 0.31, 'lens', {lens: 1, off: 0.005}], ['nose', -0.045, 0.045, 0.47, 0.52, 'chrome', {off: 0.004}],   // fog lamps, badge
      ['side', 1.92, 2.04, 0.44, 0.5, 'amber'], ['side', -2.05, -1.93, 0.62, 0.68, 'red'],                    // side markers
      ['side', 0.7, 0.93, 0.47, 0.6, 'trim'], ['side', 0.71, 0.92, 0.53, 0.545, 'paint', {off: 0.005}],       // the side vent
      ['side', -0.9, 0.7, 0.62, 0.626, 'seam'],                                                              // the waist line
      ['side', 0.66, 0.668, 0.18, 0.85, 'seam'], ['side', -0.69, -0.682, 0.18, 0.87, 'seam'],               // door shut lines
      ['side', -0.76, -0.68, 0.81, 0.83, 'trim', {off: 0.004}],                                              // door releases
      ['top', 0.66, 0.78, -0.8, 0.8, 'trim'], ['top', 0.8, 1.75, 0.55, 0.556, 'seam'],                       // cowl, hood shut lines
      ['tail', 0.39, 0.55, 0.77, 0.87, 'red'], ['tail', 0.42, 0.52, 0.75, 0.89, 'red', {off: 0.0035}],
      ['tail', 0.63, 0.79, 0.77, 0.87, 'red'], ['tail', 0.66, 0.76, 0.75, 0.89, 'red', {off: 0.0035}],
      ['tail', 0.44, 0.5, 0.8, 0.84, 'clear', {off: 0.0045}],                                                // reversing lamps
      ['tail', -0.1525, 0.1525, 0.5, 0.652, 'plate'], ['tail', -0.25, 0.25, 0.962, 0.978, 'dred']],
    parts: [
      ['round', 2.02, 2.2, -0.54, 0.54, 0.11, 0.15, 'trim', {rr: 0.02}],                                    // the lip
      ['round', 0.5, 0.64, 0.89, 1.03, 0.92, 1.0, 'paint', {rr: 0.035}], ['box', 0.54, 0.6, 0.82, 0.91, 0.91, 0.94, 'trim'],   // mirrors
      ['round', -2.12, -2.02, -0.74, 0.74, 0.15, 0.32, 'trim', {rr: 0.02}],                                     // the diffuser
      ['cyl', -2.19, -2.1, 0.12, 0.2, 0.2, 0.28, 'chrome'], ['cyl', -2.19, -2.1, 0.24, 0.32, 0.2, 0.28, 'chrome']],   // tailpipes
    wheel: {style: 'alloy', spokes: 5, hub: '#c6c8c8'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.vette6.cab3d = {parts: CARS.vette6.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.68, 0.55, -0.85, 0.85, 0.86, 1.225]])};
