// The 1992 SVX: Giugiaro's wedge with the window-in-a-window glass, the EG33 3.3 flat six and all-wheel drive. It was
// only ever sold with a four-speed automatic (FACTORY_BOX); the gears here are the manual conversion's.
// Its real size: 4.625 m long, 1.77 wide, 1.30 high, 2.61 m between the axles (about 1.01 m overhang at each end),
// a 1.515 / 1.50 m track, 225/50R16 tires on five-spoke alloys, 1,610 kg. The look: a low, sharp nose with slim
// wraparound headlamps either side of a thin slot grille and amber lamps round the corners, a deep bumper with a wide
// intake and fog lamps; a long hood up to a steeply raked windshield, then the "canopy": black-framed glass all round
// the cabin, wrapping up over the roof's edges to a narrow strip of paint, each side window split so only its lower
// part winds down; a fastback rear window falling to a short deck with a lip, and one red lamp band right across the tail
CARS.svx92 = rosterCar('svx92', {
  short: 'SVX', year: 1992, drive: 'awd', awdFront: 0.36, mass: 1610, r: 0.31, fd: 3.7, gears: [3.454, 2.062, 1.448, 1.088, 0.825], rev: 3.333,
  hp: 230, hpRpm: 5400, peakTq: 309, tqPeak: 4400, idle: 700, redline: 6500, gaugeMax: 8000, wb: 2.61, front: 0.6, cyl: 6, inertia: 4,
  grip: [0.95, 0.95], eyeH: 1.08, paint: '#3a5f7d', lowFrac: 0.7,
  engine: 'EG33 3.3 flat six: 230 hp at 5,400 rpm, 309 Nm at 4,400 rpm', note: 'A smooth, heavy grand tourer. Automatic from the factory',
  blurb: 'A 1992 Subaru SVX: a flat six, all-wheel drive and a glass canopy with windows inside the windows.',
  dims: {len: 4.625, wid: 1.77, hgt: 1.3},
  shape: {track: 0.755, tw: 0.11, hub: '#b9bbb7', axles: [-1.305, 1.305], parts: parts(
    // The face: the deep bumper (a middle and two corners) on its black lip, the wide intake with a bar across it and
    // the fog lamps beside it, the thin rub strip along its top
    full('k', 2.1, 2.3, 0.8, 0.2, 0.25), nose(2.12, 2.3, 0.86, 0.25, 0.5, 0.42),
    full('k', 2.3, 2.306, 0.42, 0.29, 0.42), full('p', 2.302, 2.309, 0.42, 0.345, 0.36), sym('hlt', 2.296, 2.305, 0.5, 0.7, 0.31, 0.37),
    full('k', 2.29, 2.304, 0.84, 0.455, 0.47),
    // Above it the low nose: the slim headlamps reaching in to the slot grille with its plain badge, the amber lamps
    // wrapping round the corners
    nose(1.95, 2.27, 0.86, 0.5, 0.6, 0.3),
    sym('hl', 2.18, 2.285, 0.3, 0.72, 0.52, 0.6), sym('am', 2.06, 2.215, 0.72, 0.866, 0.52, 0.59),
    full('k', 2.27, 2.29, 0.3, 0.53, 0.59), full('c', 2.29, 2.296, 0.06, 0.54, 0.58),
    // The long hood rising in steps to the black cowl
    full('p', 1.95, 2.22, 0.84, 0.6, 0.65), full('p', 1.6, 1.95, 0.845, 0.64, 0.7), full('p', 1.2, 1.6, 0.845, 0.64, 0.75),
    full('p', 0.85, 1.2, 0.845, 0.64, 0.8), full('k', 0.78, 0.88, 0.8, 0.8, 0.86),
    // The front fenders: ahead of the arch down to the bumper, over the tire with the arch left open, the arch lips
    // standing a little proud, the black wheel wells
    full('p', 1.675, 2.12, 0.865, 0.26, 0.62), sym('p', 0.935, 1.675, 0.8, 0.875, 0.64, 0.76),
    sym('p', 0.935, 1.675, 0.865, 0.885, 0.64, 0.69), sym('p', 1.635, 1.675, 0.865, 0.885, 0.3, 0.64), sym('p', 0.935, 0.975, 0.865, 0.885, 0.3, 0.64),
    full('k', 0.955, 1.655, 0.6, 0.2, 0.64),
    // The long coupe doors, swelling out a little at mid height, the sills, the door handles toward the back
    full('p', -0.935, 0.935, 0.875, 0.3, 0.9), sym('p', -0.935, 0.935, 0.875, 0.885, 0.36, 0.62), full('p', -0.935, 0.935, 0.86, 0.22, 0.3),
    sym('ks', -0.5, -0.38, 0.885, 0.891, 0.79, 0.82),
    // The rear quarters over the open rear arches, rising to the high deck; the black wells
    full('p', -1.675, -0.935, 0.875, 0.64, 0.95),
    sym('p', -1.675, -0.935, 0.865, 0.885, 0.64, 0.69), sym('p', -1.675, -1.635, 0.865, 0.885, 0.3, 0.64), sym('p', -0.975, -0.935, 0.865, 0.885, 0.3, 0.64),
    full('k', -1.655, -0.955, 0.6, 0.2, 0.64),
    full('p', -2.12, -1.675, 0.87, 0.28, 0.97), full('p', -2.29, -2.12, 0.85, 0.5, 0.97), full('p', -2.25, -1.78, 0.84, 0.95, 0.99),
    // The short deck's lip, kicked up across the tail
    full('s', -2.3, -2.16, 0.8, 0.97, 1.02),
    // The tail: one red band right across it, a darker middle with the badge and the reversing lamps, the band
    // wrapping round onto the quarters
    sym('tl', -2.3, -2.29, 0.42, 0.85, 0.74, 0.88), full('tr', -2.298, -2.29, 0.42, 0.75, 0.87), full('c', -2.302, -2.298, 0.07, 0.79, 0.83),
    sym('w', -2.302, -2.296, 0.3, 0.42, 0.75, 0.8), sym('tl', -2.22, -2.06, 0.87, 0.876, 0.75, 0.87),
    // The rear bumper with its rub strip, the plate let into it, the black edge under it and the twin tailpipes on the left
    full('p', -2.31, -2.12, 0.84, 0.3, 0.5), full('k', -2.314, -2.3, 0.84, 0.455, 0.47), full('w', -2.315, -2.31, 0.17, 0.32, 0.45),
    full('k', -2.315, -2.15, 0.8, 0.26, 0.3),
    [['c', -2.33, -2.2, -0.66, -0.58, 0.22, 0.28], ['c', -2.33, -2.2, -0.56, -0.48, 0.22, 0.28]],
    // Painted mirrors on the doors at the foot of the glass
    sym('p', 0.6, 0.74, 0.86, 1.0, 0.9, 0.99), sym('k', 0.64, 0.74, 0.82, 0.86, 0.9, 0.94),
    // The canopy: the steeply raked windshield and side glass in steps, all of it framed in black, the roof a narrow
    // strip of paint with the glass wrapping up round its edges
    full('g', -1.0, 0.85, 0.83, 0.9, 1.03), full('g', -1.0, 0.56, 0.79, 1.03, 1.14), full('g', -1.0, 0.27, 0.74, 1.14, 1.23),
    full('g', -0.95, 0.05, 0.68, 1.23, 1.27), full('r', -0.9, 0.0, 0.52, 1.27, 1.3),
    // The window inside the window: a black line across the door glass, the lower part the only one that winds down
    sym('rk', -0.55, 0.62, 0.83, 0.836, 0.995, 1.007),
    // The black B-pillar between the door glass and the quarter window, following the glass's steps
    sym('rk', -0.6, -0.54, 0.825, 0.835, 0.9, 1.03), sym('rk', -0.6, -0.54, 0.785, 0.795, 1.03, 1.14), sym('rk', -0.6, -0.54, 0.735, 0.745, 1.14, 1.23),
    // The fastback rear window falling to the deck between the black sail panels
    full('g', -1.25, -1.0, 0.72, 0.95, 1.2), full('g', -1.5, -1.25, 0.7, 0.95, 1.11), full('g', -1.78, -1.5, 0.66, 0.95, 1.02),
    sym('rk', -1.25, -1.0, 0.72, 0.8, 0.95, 1.19), sym('rk', -1.5, -1.25, 0.7, 0.81, 0.95, 1.1), sym('rk', -1.78, -1.5, 0.66, 0.82, 0.95, 1.01))},
  ix: {dash: '#1c1c1f', trim: '#2a2a2e', hoodY: 0.655, wheel: 4, cluster: 'pod', wrap: true},
  // The smooth body: the long low wedge, the nose falling to a sharp edge over the deep bumper, the hood rising gently
  // to the cowl, the shoulder running nearly level back to a high, short deck; the greenhouse is black all round (the
  // canopy), its side glass wrapping up over the roof's edge to the strip of paint laid on top, a black line across each
  // side window (the window in the window), the rear window falling in one long slope to the deck. Lamps, grille, intake,
  // seams and handles are patches; the lip, mirrors, the roof strip, the deck lip and the tailpipes are parts; five-spoke
  // alloys
  smooth: {
    W: 0.885, nose: [1.85, 2.315, 2.4], tail: [-1.95, -2.315, 3.2], arch: [0.37, 0.3], track: 0.755, rt: 0.07, rb: 0.06, bulge: 0.03,
    wv: [[-2.315, 0.965], [-1.72, 0.98], [-1.62, 1], [-0.95, 1], [-0.85, 0.99], [0.85, 0.99], [0.95, 0.985], [1.62, 0.985], [1.72, 0.975], [2.315, 0.96]],
    zs: [[-2.315, 0.88], [-2.29, 0.95], [-2.22, 0.99], [-1.95, 0.99], [-1.6, 0.965], [-1.0, 0.94], [0.0, 0.91], [0.8, 0.88], [0.95, 0.8],
      [1.3, 0.76], [1.7, 0.7], [2.0, 0.65], [2.2, 0.6], [2.28, 0.55], [2.315, 0.48]],                     // the shoulder: deck, belt line, hood
    cr: [[-2.315, 0], [-2.2, 0.01], [-1.85, 0.01], [-1.75, 0], [0.85, 0], [1.0, 0.02], [2.1, 0.015], [2.315, 0]],
    zb: [[-2.315, 0.34], [-2.29, 0.27], [-2.1, 0.25], [-1.6, 0.22], [1.6, 0.22], [2.1, 0.21], [2.28, 0.23], [2.315, 0.3]],
    gh: {
      zr: [[-1.84, 0.975], [-1.75, 1.0], [-1.5, 1.09], [-1.25, 1.17], [-1.0, 1.24], [-0.75, 1.285], [-0.4, 1.3], [-0.1, 1.3], [0.05, 1.285],
        [0.25, 1.23], [0.45, 1.14], [0.65, 1.03], [0.82, 0.93], [0.9, 0.885]],                              // the canopy's top line
      Wb: [[-1.84, 0.68], [-1.4, 0.8], [0.5, 0.82], [0.9, 0.76]], Wt: [[-1.84, 0.56], [-1.0, 0.64], [-0.4, 0.67], [0.1, 0.66], [0.9, 0.58]],
      ws: [0.12, 0.09], rw: [-0.92, -0.95], side: [0.85, -1.62, 0.75, 0.95], pillars: [[-0.6, -0.54, 'trim']],
      mat: 'trim', belt: 0.62},
    decals: [
      // The face: the slim headlamps, the amber lamps round the corners, the slot grille and badge, the intake with its
      // bar, the fog lamps and the rub strip
      ['nose', 0.3, 0.72, 0.52, 0.6, 'lens', {lens: 1}], ['nose', 0.72, 0.98, 0.52, 0.59, 'amber'],
      ['nose', -0.3, 0.3, 0.53, 0.59, 'trim'], ['nose', -0.06, 0.06, 0.545, 0.575, 'chrome', {off: 0.005}],
      ['nose', -0.42, 0.42, 0.29, 0.42, 'trim'], ['nose', -0.42, 0.42, 0.345, 0.36, 'paint', {off: 0.005}],
      ['nose', 0.5, 0.7, 0.31, 0.37, 'clear'], ['nose', -1.0, 1.0, 0.455, 0.47, 'trim'],
      ['top', 2.0, 2.01, -0.8, 0.8, 'seam'], ['top', 0.78, 0.88, -0.78, 0.78, 'trim'],                       // the hood's shut line, the cowl
      // The sides: the door's shut lines, its handle, the rub strip round the corners
      ['side', 0.93, 0.936, 0.3, 0.87, 'seam'], ['side', -0.6, -0.594, 0.32, 0.91, 'seam'], ['side', -0.5, -0.38, 0.79, 0.82, 'trim', {off: 0.004}],
      ['side', 1.8, 2.3, 0.455, 0.47, 'trim'], ['side', -2.3, -1.8, 0.455, 0.47, 'trim'],
      // The tail: the red band right across and wrapping round, its darker middle with the badge and reversing lamps,
      // the plate, the rub strip, the deck's shut line
      ['tail', 0.42, 1.02, 0.74, 0.88, 'red'], ['tail', -0.42, 0.42, 0.75, 0.87, 'dred'], ['tail', 0.3, 0.42, 0.75, 0.8, 'clear', {off: 0.005}],
      ['tail', -0.07, 0.07, 0.79, 0.83, 'chrome', {off: 0.005}], ['side', -2.22, -2.06, 0.75, 0.87, 'red'],
      ['tail', -0.17, 0.17, 0.32, 0.45, 'plate'], ['tail', -1.0, 1.0, 0.455, 0.47, 'trim'],
      ['top', -2.2, -1.82, 0.78, 0.788, 'seam']],
    parts: [
      ['round', 1.98, 2.27, -0.66, 0.66, 0.19, 0.25, 'trim', {rr: 0.015}],                                      // the lip under the air dam
      ['round', -0.82, -0.02, -0.46, 0.46, 1.268, 1.303, 'paint', {rr: 0.03}],                                  // the strip of paint on the roof
      ['box', -0.52, 0.42, 0.765, 0.79, 0.995, 1.005, 'trim'],                                               // the window in the window
      ['round', 0.6, 0.74, 0.86, 1.0, 0.9, 0.99, 'paint', {rr: 0.03}], ['box', 0.62, 0.72, 0.78, 0.87, 0.9, 0.95, 'trim'],   // the mirrors on their bases
      ['round', -2.29, -2.14, -0.7, 0.7, 0.975, 1.01, 'paint', {rr: 0.015, zf: 0.995}],                      // the deck's lip
      ['cyl', -2.33, -2.2, -0.66, -0.58, 0.22, 0.28, 'chrome', {one: true}], ['cyl', -2.33, -2.2, -0.56, -0.48, 0.22, 0.28, 'chrome', {one: true}]],
    wheel: {style: 'alloy', spokes: 5, hub: '#b9bbb7'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and the roof strip carried forward
// to the top step so the cockpit finds its roof
CARS.svx92.cab3d = {parts: CARS.svx92.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.0, 0.85, -0.83, 0.83, 0.9, 1.27], ['r', -0.9, 0.3, -0.52, 0.52, 1.27, 1.3]])};
