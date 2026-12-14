// The 1991 Acura NSX (the NA1, 1990-2005): an aluminum body on an aluminum chassis, the C30A 3.0 V6 with VTEC mounted
// across the car behind the seats (270 hp at 7,100 rpm, 285 Nm at 5,300 rpm), a five-speed and a 4.062 final drive,
// 1,370 kg with 42 % on the front wheels. Its size: 4.405 m long, 1.81 m wide, 1.17 m high, 2.53 m between the axles,
// a 1.51 m front and 1.53 m rear track, 205/50R15 tires in front and 225/50R16 behind. A long, low nose with pop-up
// headlamps under lids in its corners and a slot intake across the bumper, the cabin far forward under a black canopy
// (black roof and sail panels) with a steep fighter-jet windshield, a big scoop in each flank behind the doors, a long
// rear deck over the engine and the trunk, and the wing bridging the rear fenders over a full-width band of tail lamps.
CARS.nsx91 = rosterCar('nsx91', {
  short: 'NSX', year: 1991, drive: 'rear', mid: true, mass: 1370, r: 0.31, fd: 4.062, gears: [3.071, 1.727, 1.23, 0.967, 0.771], rev: 2.9,
  hp: 270, hpRpm: 7100, peakTq: 285, tqPeak: 5300, idle: 800, redline: 8000, gaugeMax: 9000, wb: 2.53, front: 0.42, cyl: 6, inertia: 5.5,
  grip: [1.045, 1.045], eyeH: 0.98, paint: '#b51f24', lowFrac: 0.62, cam: {kind: 'vtec', rpm: 5800, low: 0.85},
  engine: 'C30A 3.0 V6 with VTEC: 270 hp at 7,100 rpm, 285 Nm at 5,300 rpm', note: 'Mid-engined and razor sharp. Keep it above 6,000 for the good stuff',
  blurb: 'A 1991 NSX: aluminum, mid-engined, a black roof and a cabin with a view like a fighter jet.',
  dims: {len: 4.405, wid: 1.81, hgt: 1.17},
  shape: {track: 0.76, tw: 0.11, hub: '#c2c4c2', axles: [-1.265, 1.265], parts: parts(
    // The bumper (a middle, two swept corners and the ends wrapping back to the wheels) with the slot intake across it,
    // the black lip under it, the clear parking lamps and the amber turn lamps wrapping round its corners
    [['p', 2.08, 2.185, -0.42, 0.42, 0.2, 0.42]], sym('p', 2.0, 2.15, 0.42, 0.7, 0.2, 0.42), sym('p', 1.635, 2.04, 0.7, 0.885, 0.2, 0.42),
    full('k', 2.185, 2.19, 0.42, 0.26, 0.33), sym('k', 2.15, 2.155, 0.42, 0.62, 0.26, 0.33), full('k', 2.0, 2.17, 0.74, 0.15, 0.2),
    sym('hl', 2.14, 2.16, 0.46, 0.66, 0.36, 0.41), sym('am', 2.02, 2.06, 0.7, 0.82, 0.36, 0.41), sym('am', 1.76, 1.9, 0.885, 0.891, 0.36, 0.41),
    // The low nose over the bumper with the badge; the pop-up headlamps lying closed under their lids in its corners, the
    // long hood rising to the black cowl between the front fenders; the arches left open with a lip, the wheel wells
    [['p', 2.0, 2.15, -0.5, 0.5, 0.42, 0.52]], sym('p', 1.95, 2.1, 0.5, 0.84, 0.42, 0.54), full('c', 2.15, 2.156, 0.04, 0.44, 0.48),
    full('p', 1.635, 1.95, 0.885, 0.42, 0.56), full('p', 1.635, 2.0, 0.42, 0.56, 0.6), sym('p', 1.635, 1.95, 0.78, 0.885, 0.56, 0.61),
    sym('pp', 1.6, 1.95, 0.42, 0.78, 0.58, 0.625),
    full('p', 1.25, 1.635, 0.885, 0.66, 0.69), full('p', 0.895, 1.25, 0.885, 0.66, 0.76), full('k', 0.86, 0.95, 0.74, 0.76, 0.8),
    sym('p', 0.895, 1.635, 0.87, 0.895, 0.645, 0.67), sym('p', 1.6, 1.635, 0.87, 0.895, 0.24, 0.645), sym('p', 0.895, 0.93, 0.87, 0.895, 0.24, 0.645),
    full('k', 0.915, 1.615, 0.62, 0.18, 0.66),
    // The long doors and the sills, the handles at their back corners, the body-color mirrors on black stalks
    full('p', 0.2, 0.895, 0.885, 0.22, 0.84), full('p', -0.6, 0.2, 0.885, 0.22, 0.87), sym('p', -0.895, 0.895, 0.845, 0.88, 0.16, 0.22),
    sym('ks', -0.5, -0.38, 0.885, 0.891, 0.76, 0.79),
    sym('p', 0.62, 0.76, 0.84, 0.99, 0.86, 0.94), sym('k', 0.66, 0.72, 0.76, 0.84, 0.84, 0.88),
    // Behind the doors the big scoop feeding the engine, then the wide rear quarters over the back wheels
    full('p', -0.895, -0.6, 0.885, 0.22, 0.9), sym('k', -0.88, -0.63, 0.885, 0.892, 0.46, 0.84), sym('k', -0.88, -0.84, 0.86, 0.885, 0.46, 0.84),
    full('p', -1.635, -0.895, 0.895, 0.66, 0.95), full('k', -1.615, -0.915, 0.62, 0.18, 0.66),
    sym('p', -1.635, -0.895, 0.88, 0.905, 0.645, 0.67), sym('p', -0.93, -0.895, 0.88, 0.905, 0.24, 0.645), sym('p', -1.635, -1.6, 0.88, 0.905, 0.24, 0.645),
    // The tail: the trunk lid on the long deck, the wing bridging the fenders, the full-width band of tail lamps under it
    // (red at the ends, a dark red panel between) wrapping round the corners; the tall bumper with the plate recessed in
    // it, the black valance, a tailpipe each side, the side markers
    full('p', -2.18, -1.635, 0.895, 0.22, 0.95), full('p', -2.0, -1.5, 0.8, 0.95, 0.97),
    full('s', -2.21, -1.99, 0.86, 0.97, 1.01), sym('s', -2.18, -2.0, 0.78, 0.895, 0.95, 0.97),
    sym('tl', -2.192, -2.18, 0.4, 0.88, 0.76, 0.93), full('tr', -2.188, -2.18, 0.4, 0.78, 0.92), sym('tl', -2.14, -2.0, 0.895, 0.901, 0.78, 0.92),
    [['p', -2.22, -2.1, -0.5, 0.5, 0.22, 0.72]], sym('p', -2.21, -2.06, 0.5, 0.82, 0.22, 0.72), sym('p', -2.06, -1.635, 0.82, 0.9, 0.22, 0.72),
    full('w', -2.225, -2.22, 0.16, 0.42, 0.58), full('k', -2.2, -2.06, 0.8, 0.15, 0.22),
    sym('c', -2.23, -2.1, 0.5, 0.6, 0.17, 0.23), sym('tl', -2.0, -1.9, 0.9, 0.906, 0.4, 0.45),
    // The canopy, narrower than the body and set far forward: the steep windshield in steps, the big door glass with a
    // thin black B-pillar before the quarter glass, the black roof; behind it the small upright rear window between the
    // black sail panels running back down to the deck, the louvered engine lid between them
    full('g', -0.62, 0.92, 0.77, 0.85, 0.95), full('g', -0.62, 0.65, 0.73, 0.95, 1.04), full('g', -0.6, 0.4, 0.69, 1.04, 1.12), full('g', -0.58, 0.18, 0.65, 1.12, 1.15),
    full('rk', -0.62, 0.12, 0.62, 1.15, 1.17),
    sym('rk', -0.46, -0.41, 0.765, 0.775, 0.85, 0.95), sym('rk', -0.46, -0.41, 0.725, 0.735, 0.95, 1.04), sym('rk', -0.46, -0.41, 0.685, 0.695, 1.04, 1.12),
    full('g', -0.72, -0.62, 0.5, 0.96, 1.14),
    sym('rk', -0.95, -0.62, 0.5, 0.75, 0.9, 1.12), sym('rk', -1.25, -0.95, 0.56, 0.77, 0.9, 1.04), sym('rk', -1.5, -1.25, 0.62, 0.79, 0.94, 0.99),
    full('p', -1.5, -0.72, 0.56, 0.9, 0.96), sym('k', -1.4, -0.85, 0.1, 0.4, 0.96, 0.965))},
  ix: {dash: '#18181a', trim: '#232325', hoodY: 0.675, popups: true, wheel: 4, cluster: 'pod', mid: true, wrap: true},
  // The smooth body: the long nose falling to a rounded point, a belt rising from the doors over the rear quarters to
  // the long, high deck and a tall, square tail. The canopy (black: gloss black roof and pillars): the steep windshield,
  // the big side glass, the roof and an upright back with the small rear window; the black sail panels running back
  // down to the deck are parts. Pop-up headlamps; the intake, lamps, scoops, louvers and shut lines are patches; the
  // lip, mirrors, wing, valance and tailpipes are parts; seven-spoke alloys.
  smooth: {
    W: 0.9, nose: [1.75, 2.185, 2.3], tail: [-1.95, -2.22, 4], wv: [[-1.0, 1], [0.6, 0.985]], arch: [0.37, 0.29], bulge: 0.03,
    zs: [[-2.22, 0.9], [-2.2, 0.95], [-2.1, 0.965], [-1.8, 0.97], [-1.5, 0.965], [-1.2, 0.95], [-0.9, 0.92], [-0.6, 0.88], [0.2, 0.85],
      [0.9, 0.8], [1.25, 0.72], [1.6, 0.64], [1.9, 0.585], [2.05, 0.535], [2.15, 0.47], [2.185, 0.42]],
    cr: [[-2.2, 0], [-2.0, 0.01], [-1.5, 0.01], [0.9, 0], [1.1, 0.02], [1.9, 0.015], [2.15, 0]],
    zb: [[-2.22, 0.3], [-2.2, 0.22], [-2.05, 0.17], [1.95, 0.17], [2.15, 0.19], [2.185, 0.26]],
    rt: [[-2.22, 0.05], [-1.7, 0.07], [-1.0, 0.05], [0.8, 0.045], [1.2, 0.08], [2.185, 0.08]], rb: 0.05,
    gh: {
      zr: [[-0.72, 1.13], [-0.62, 1.155], [-0.4, 1.168], [-0.1, 1.17], [0.12, 1.155], [0.3, 1.09], [0.5, 1.0], [0.7, 0.9], [0.85, 0.83], [0.95, 0.78]],
      Wb: [[-0.72, 0.74], [-0.3, 0.77], [0.3, 0.77], [0.95, 0.72]],
      Wt: [[-0.72, 0.6], [-0.3, 0.62], [0.2, 0.62], [0.95, 0.58]],
      ws: [0.12, 0.09], side: [0.88, -0.66, 0.3, 0.86], pillars: [[-0.46, -0.41, 'trim']], mat: 'black',
      back: {win: [0.96, 1.11], inset: 0.1}, seal: 0.03},
    decals: [
      ['nose', -0.62, 0.62, 0.26, 0.33, 'trim'], ['nose', -0.04, 0.04, 0.44, 0.48, 'chrome', {off: 0.005}],       // the slot intake, badge
      ['nose', 0.46, 0.66, 0.36, 0.41, 'clear', {off: 0.005}], ['nose', 0.66, 1.02, 0.36, 0.41, 'amber', {off: 0.005}],   // parking and turn lamps
      ['side', 1.76, 1.9, 0.36, 0.41, 'amber'], ['side', -2.0, -1.9, 0.4, 0.45, 'red'],                          // side markers
      ['side', -0.88, -0.63, 0.46, 0.84, 'trim'], ['side', -0.88, -0.63, 0.6, 0.615, 'seam', {off: 0.004}],     // the scoops
      ['side', 0.895, 0.903, 0.22, 0.84, 'seam'], ['side', -0.605, -0.597, 0.22, 0.87, 'seam'],                 // the doors
      ['side', -0.5, -0.38, 0.76, 0.79, 'trim', {off: 0.004}],                                                  // door handles
      ['top', 0.86, 0.95, -0.72, 0.72, 'trim'], ['top', 0.95, 1.6, 0.6, 0.607, 'seam'],                         // the cowl, hood shut lines
      ['top', -1.4, -0.85, 0.1, 0.4, 'trim', {off: 0.01}], ['top', -1.505, -1.498, -0.8, 0.8, 'seam'],          // engine lid louvers, trunk lid
      ['tail', 0.4, 1.02, 0.76, 0.93, 'red'], ['tail', -0.4, 0.4, 0.78, 0.92, 'dred'],                          // the band of tail lamps
      ['tail', -1.0, 1.0, 0.754, 0.76, 'seam'], ['tail', -1.0, 1.0, 0.93, 0.936, 'seam'], ['tail', 0.4, 1.02, 0.84, 0.848, 'trim', {off: 0.004}],
      ['tail', -0.16, 0.16, 0.42, 0.58, 'plate', {off: 0.005}], ['tail', -1.0, 1.0, 0.72, 0.726, 'seam']],
    popups: {u: [1.6, 1.96], vIn: 0.42, front: 1.94, rise: 0.15, vMid: 0.6, lenses: 2},
    parts: [
      ['round', 2.0, 2.17, -0.74, 0.74, 0.15, 0.2, 'trim', {rr: 0.02}],                                       // the lip
      ['round', 0.62, 0.76, 0.84, 0.99, 0.86, 0.94, 'paint', {rr: 0.03}], ['box', 0.66, 0.72, 0.76, 0.84, 0.84, 0.88, 'trim'],   // the mirrors
      ['round', -1.52, -0.68, 0.56, 0.77, 0.9, 0.975, 'black', {rr: 0.03, zf: 1.14}],                         // the sail panels
      ['round', -2.21, -1.99, -0.86, 0.86, 0.97, 1.01, 'paint', {rr: 0.015}], ['round', -2.18, -2.0, 0.78, 0.895, 0.94, 0.985, 'paint', {rr: 0.02}],   // the wing
      ['round', -2.2, -2.06, -0.8, 0.8, 0.15, 0.22, 'trim', {rr: 0.015}],                                     // the rear valance
      ['cyl', -2.23, -2.1, 0.5, 0.6, 0.17, 0.23, 'chrome', {axis: 'u'}]],                                     // a tailpipe each side
    wheel: {style: 'alloy', spokes: 7, hub: '#c2c4c2'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and the black roof carried forward
// to the glass's top edge
CARS.nsx91.cab3d = {parts: CARS.nsx91.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.6, 0.92, -0.77, 0.77, 0.85, 1.15], ['rk', -0.62, 0.4, -0.62, 0.62, 1.15, 1.17]])};
