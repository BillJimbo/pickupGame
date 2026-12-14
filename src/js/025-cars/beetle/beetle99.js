// The 1999 New Beetle 1.8T (A4 platform, the Golf IV's floor under it): 4.08 m long, 1.72 wide, 1.50 high, 2.51 m
// between the axles, 1.51 m front and 1.49 m rear track, 205/55 R16 tires on alloys. Three arcs make it: the front
// fender round the front wheel, the rear fender round the rear wheel and the half-circle roof between them, the
// windshield far forward over a dash half a meter deep. Round headlamps with the turn signals under them in the
// fender fronts, body-color bumpers with a wide black intake, black sills between the fenders, round tail lamps high
// on the rear fenders, the hatch's steep rear window and a single tailpipe
(() => {
  // The box model. Front overhang 0.80 m, rear 0.77; 1.72 wide over the fender arcs, about 1.65 at the doors
  const P = parts(
    // The face: the body-color bumper (a middle and two corners) with the wide black intake and its bar, the black lip,
    // the plate; the short hood falling to the nose between the fenders, the round badge
    nose(1.95, 2.045, 0.78, 0.26, 0.6, 0.42), full('k', 2.045, 2.055, 0.42, 0.31, 0.43), full('c', 2.05, 2.056, 0.42, 0.365, 0.375),
    full('k', 1.96, 2.04, 0.62, 0.23, 0.26), full('w', 2.045, 2.052, 0.26, 0.45, 0.56),
    full('p', 1.85, 1.96, 0.5, 0.5, 0.7), full('p', 1.65, 1.85, 0.53, 0.5, 0.79), full('p', 1.4, 1.65, 0.55, 0.5, 0.87),
    full('p', 0.92, 1.4, 0.6, 0.5, 0.915), full('c', 1.955, 1.962, 0.05, 0.6, 0.68),
    // The front fenders: the arc over the open arch, falling to the bumper ahead and to the sill behind; the headlamps
    // in their black housings in the fender fronts, the amber turn signals under them, the side repeaters; black wells
    sym('p', 0.885, 1.625, 0.55, 0.86, 0.68, 0.86), sym('p', 1.0, 1.51, 0.55, 0.84, 0.86, 0.945),
    sym('p', 0.885, 0.965, 0.6, 0.86, 0.5, 0.68), sym('p', 1.545, 1.625, 0.6, 0.86, 0.5, 0.68),
    sym('p', 1.625, 1.8, 0.55, 0.855, 0.3, 0.86), sym('p', 1.8, 1.95, 0.55, 0.8, 0.3, 0.62),
    sym('k', 1.8, 1.92, 0.52, 0.8, 0.62, 0.86), sym('hl', 1.92, 1.93, 0.55, 0.78, 0.68, 0.85), sym('am', 1.92, 1.932, 0.58, 0.76, 0.635, 0.672),
    sym('am', 1.7, 1.76, 0.855, 0.86, 0.74, 0.76),
    sym('p', 0.72, 0.885, 0.55, 0.86, 0.34, 0.9), sym('k', 0.9, 1.61, 0.48, 0.64, 0.3, 0.68),
    // The doors and the rear quarters, inset from the fender arcs; the black sills, the door shut lines and handles,
    // the mirrors on the door fronts
    full('p', -0.75, 0.72, 0.825, 0.36, 0.97), sym('k', -0.75, 0.72, 0.78, 0.83, 0.24, 0.38),
    sym('ks', 0.7, 0.705, 0.825, 0.828, 0.38, 0.96), sym('ks', -0.6, -0.595, 0.825, 0.828, 0.38, 0.96), sym('ks', -0.5, -0.36, 0.825, 0.832, 0.86, 0.89),
    sym('p', 0.56, 0.72, 0.82, 0.97, 0.98, 1.1), sym('k', 0.62, 0.7, 0.78, 0.83, 0.97, 1.0),
    // The rear fenders round their arches, the round tail lamps with the reversing lamps in their middles, black wells
    sym('p', -1.625, -0.885, 0.55, 0.86, 0.68, 0.9), sym('p', -1.5, -1.0, 0.55, 0.84, 0.9, 0.97),
    sym('p', -0.965, -0.885, 0.6, 0.86, 0.5, 0.68), sym('p', -1.625, -1.545, 0.6, 0.86, 0.5, 0.68),
    sym('p', -0.885, -0.75, 0.55, 0.86, 0.34, 0.95), sym('k', -1.61, -0.9, 0.48, 0.64, 0.3, 0.68),
    sym('p', -1.8, -1.625, 0.55, 0.855, 0.3, 0.95), sym('p', -1.95, -1.8, 0.55, 0.8, 0.3, 0.92),
    sym('tl', -1.965, -1.95, 0.58, 0.77, 0.72, 0.91), sym('w', -1.972, -1.965, 0.64, 0.71, 0.78, 0.85),
    // The hatch between the rear fenders, falling in steps from under the rear window to the bumper; the plate and its
    // lamps, the bumper with its black lower part, the tailpipe
    full('p', -1.6, -1.42, 0.62, 0.34, 1.0), full('p', -1.78, -1.6, 0.58, 0.34, 0.94), full('p', -1.9, -1.78, 0.55, 0.34, 0.84),
    full('p', -1.97, -1.9, 0.52, 0.5, 0.72), full('w', -1.975, -1.97, 0.26, 0.56, 0.67), full('k', -1.976, -1.97, 0.12, 0.67, 0.68),
    nose(-2.025, -1.9, 0.78, 0.27, 0.55, 0.42), full('k', -2.02, -1.94, 0.62, 0.23, 0.28),
    [['c', -2.035, -1.9, -0.56, -0.48, 0.2, 0.26]],
    // The greenhouse, narrowing as it rises: the raked windshield and the side glass in three steps, the A-pillars in
    // body color, the black B-pillars, the dome of the roof; the thick C-pillars round the steep rear window
    full('g', -0.98, 0.92, 0.78, 0.97, 1.12), full('g', -0.86, 0.7, 0.74, 1.12, 1.26), full('g', -0.76, 0.46, 0.68, 1.26, 1.38),
    sym('r', 0.82, 0.92, 0.76, 0.785, 0.97, 1.12), sym('r', 0.6, 0.7, 0.72, 0.745, 1.12, 1.26), sym('r', 0.36, 0.46, 0.66, 0.685, 1.26, 1.38),
    sym('rk', -0.6, -0.55, 0.775, 0.787, 0.97, 1.12), sym('rk', -0.6, -0.55, 0.735, 0.747, 1.12, 1.26), sym('rk', -0.6, -0.55, 0.675, 0.687, 1.26, 1.38),
    full('r', -0.9, 0.36, 0.62, 1.38, 1.45), full('r', -0.62, 0.08, 0.48, 1.45, 1.5),
    full('r', -1.42, -0.98, 0.78, 0.97, 1.12), full('r', -1.28, -0.86, 0.74, 1.12, 1.26), full('r', -1.1, -0.76, 0.68, 1.26, 1.38),
    full('g', -1.425, -1.42, 0.5, 0.99, 1.12), full('g', -1.285, -1.28, 0.5, 1.12, 1.26), full('g', -1.105, -1.1, 0.46, 1.26, 1.37));
  CARS.beetle99 = rosterCar('beetle99', {
    short: 'New Beetle', year: 1999, drive: 'front', mass: 1270, r: 0.31, fd: 3.94, gears: [3.3, 1.94, 1.31, 1.03, 0.84], rev: 3.06,
    hp: 150, hpRpm: 5700, peakTq: 210, tqPeak: 1750, idle: 800, redline: 6500, gaugeMax: 8000, wb: 2.51, front: 0.62, cyl: 4, inertia: 4,
    grip: [0.935, 0.935], eyeH: 1.15, eyeHor: 0.45, paint: '#f1c232', frontDriveShare: 0.5, lowFrac: 0.8, dragMul: 1.05,
    stockTurbo: true, boostPsi: 10, spoolLo: 1600, spoolHi: 2600, offBoost: 0.7,
    engine: '1.8T twenty-valve turbo four: 150 hp at 5,700 rpm, 210 Nm from 1,750 rpm', note: 'A Golf under a bubble. Torquey, comfortable, and a flower vase on the dash',
    blurb: 'A 1999 New Beetle: the retro bubble on Golf parts, a dome roof, and a dashboard so deep you could park a second car on it.',
    dims: {len: 4.08, wid: 1.72, hgt: 1.5},
    shape: {track: 0.75, tw: 0.1025, hub: '#b4b6b2', axles: [-1.255, 1.255], parts: P},
    // Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -1).concat([['g', -0.98, 0.92, -0.78, 0.78, 0.97, 1.38]])},
    // A deep dark dash under the far-off windshield, the single round instrument pod, a four-spoke wheel
    ix: {dash: '#202024', trim: '#2c2c31', hoodY: 0.7, wheel: 4, cluster: 'pod', long: true},
    // The smooth body: the loft's fender step traces the two wheel arcs (the doors inset between them), the hood dips
    // a little between the fender crowns, the half-circle greenhouse with the far-forward windshield and the steep
    // hatch glass; the round lamps as solid parts, the black sills and intake as patches
    smooth: {
      W: 0.86, nose: [1.55, 2.055, 2.9], tail: [-1.5, -2.025, 2.9], arch: [0.38, 0.3], rt: [[-2.0, 0.1], [-1.6, 0.06], [1.6, 0.06], [2.0, 0.1]], rb: 0.06, bulge: 0.025,
      zs: [[-2.025, 0.55], [-1.97, 0.76], [-1.9, 0.89], [-1.8, 0.95], [-1.6, 0.985], [-1.45, 0.995], [-1.2, 0.975], [0.9, 0.955],
        [1.255, 0.94], [1.5, 0.92], [1.7, 0.89], [1.85, 0.84], [1.95, 0.75], [2.01, 0.63], [2.055, 0.5]],
      zb: [[-2.025, 0.3], [-1.9, 0.26], [-1.6, 0.27], [-0.7, 0.24], [0.7, 0.24], [1.6, 0.27], [1.95, 0.26], [2.055, 0.28]],
      cr: [[-2.0, 0], [-1.85, 0.03], [-1.5, 0.03], [-1.42, 0], [0.92, 0], [1.1, 0.01], [1.35, 0], [1.55, -0.03], [1.75, -0.08], [1.9, -0.11], [2.0, -0.09], [2.055, -0.03]],
      fender: {z: [[-1.95, 0.5], [-1.83, 0.62], [-1.7, 0.74], [-1.55, 0.82], [-1.4, 0.85], [-1.255, 0.86], [-1.1, 0.85], [-0.95, 0.82],
        [-0.8, 0.74], [-0.7, 0.6], [-0.62, 0.4], [0.62, 0.4], [0.7, 0.6], [0.8, 0.74], [0.95, 0.82], [1.1, 0.85], [1.255, 0.86],
        [1.4, 0.85], [1.55, 0.82], [1.7, 0.74], [1.83, 0.62], [1.95, 0.5]], in: 0.035},
      gh: {
        zr: [[-1.5, 0.99], [-1.42, 1.04], [-1.28, 1.13], [-1.1, 1.25], [-0.9, 1.36], [-0.65, 1.44], [-0.35, 1.49], [-0.05, 1.5], [0.15, 1.48],
          [0.35, 1.42], [0.55, 1.3], [0.75, 1.13], [0.88, 1.02], [0.95, 0.965]],
        Wb: [[-1.5, 0.66], [-1.2, 0.77], [-0.9, 0.8], [0.6, 0.8], [0.95, 0.74]], Wt: [[-1.5, 0.5], [-1.1, 0.56], [-0.5, 0.6], [0.3, 0.6], [0.95, 0.56]],
        belt: 0.4, ws: [0.33, 0.3], rw: [-0.9, -0.93], side: [0.86, -0.98, 0.7, 0.97], edge: 2,
        pillars: [[-0.6, -0.55, 'trim']], sealMat: 'trim'},
      decals: [
        ['side', -0.75, 0.72, 0.25, 0.38, 'trim', {off: 0.004}],                                           // the black sills
        ['side', 0.7, 0.707, 0.4, 0.96, 'seam'], ['side', -0.6, -0.593, 0.4, 0.96, 'seam'],                // door shut lines
        ['side', -0.5, -0.36, 0.86, 0.89, 'trim', {off: 0.005}], ['side', 1.7, 1.76, 0.73, 0.75, 'amber'],  // handles, side repeaters
        ['nose', 0.4, 0.76, 0.6, 0.88, 'trim'], ['nose', 0.44, 0.72, 0.68, 0.85, 'lens', {lens: 1, off: 0.0045}], ['nose', 0.48, 0.68, 0.65, 0.87, 'lens', {off: 0.004}],
        ['nose', 0.47, 0.69, 0.625, 0.66, 'amber', {off: 0.005}], ['nose', -0.42, 0.42, 0.31, 0.43, 'trim'], ['nose', -0.26, 0.26, 0.45, 0.56, 'plate'],             // intake, plate
        ['nose', -0.04, 0.04, 0.6, 0.68, 'chrome', {off: 0.005}],                                            // the badge
        ['tail', -0.26, 0.26, 0.56, 0.67, 'plate'], ['tail', 0.6, 0.82, 0.76, 0.88, 'red'], ['tail', 0.64, 0.78, 0.72, 0.92, 'red', {off: 0.0045}],
        ['tail', 0.67, 0.75, 0.78, 0.86, 'clear', {off: 0.006}], ['tail', -0.62, 0.62, 0.23, 0.29, 'trim'],
        ['top', -1.85, -1.48, 0.5, 0.507, 'seam'], ['top', 1.0, 1.85, 0.5, 0.507, 'seam']],                 // hatch and hood shut lines
      parts: [
                // the bumpers' lips and the tailpipe, the mirrors
        ['round', 1.95, 2.04, -0.62, 0.62, 0.22, 0.27, 'trim', {rr: 0.02}], ['round', -2.02, -1.94, -0.62, 0.62, 0.22, 0.28, 'trim', {rr: 0.02}],
        ['cyl', -2.05, -1.9, -0.56, -0.48, 0.2, 0.26, 'chrome', {axis: 'u'}],
        ['round', 0.56, 0.72, 0.82, 0.97, 0.98, 1.1, 'paint', {rr: 0.04}], ['box', 0.62, 0.7, 0.78, 0.83, 0.97, 1.0, 'trim']],
      wheel: {style: 'alloy', spokes: 5, hub: '#b4b6b2'}}
  });
})();
