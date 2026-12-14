// The 2013 Beetle Turbo (the A5, on the Golf VI's parts): 4.28 m long, 1.81 wide, 1.49 high, 2.54 m between the axles,
// 1.58 m front and 1.54 m rear track, 235/45 R18 tires on alloys. Longer, lower and flatter than the New Beetle: the
// roof's peak moved back and the rear window falls like the original's, the windshield stands further back and more
// upright over a longer hood, the fender arcs flatter. Round headlamps in the fender fronts, the Turbo's body-color
// bumper with a big black lower grille and round fog lamps, its side skirts, the wide tail lamps on the rear fenders, the
// wing across the hatch under the rear window and twin tailpipes on the left
(() => {
  // The box model. Front overhang 0.89 m, rear 0.85; 1.81 wide over the fenders, about 1.74 at the doors
  const P = parts(
    // The face: the bumper (a middle and two corners) with the big black lower grille and its bar, the round fog lamps
    // at its corners, the black lip, the plate; the slot under the hood's front edge with the round badge over it
    nose(2.05, 2.155, 0.82, 0.24, 0.62, 0.45), full('k', 2.155, 2.162, 0.48, 0.27, 0.46), full('c', 2.158, 2.164, 0.48, 0.36, 0.37),
    sym('hlt', 2.13, 2.158, 0.56, 0.68, 0.3, 0.38), full('k', 2.06, 2.15, 0.72, 0.2, 0.24), full('w', 2.155, 2.16, 0.26, 0.47, 0.58),
    full('k', 2.05, 2.065, 0.34, 0.63, 0.67), full('c', 2.04, 2.05, 0.055, 0.68, 0.77),
    // The long hood, stepping up from the nose to the cowl between the fenders
    full('p', 1.95, 2.05, 0.55, 0.5, 0.75), full('p', 1.75, 1.95, 0.58, 0.5, 0.83), full('p', 1.45, 1.75, 0.6, 0.5, 0.89),
    full('p', 0.85, 1.45, 0.64, 0.5, 0.925),
    // The front fenders: the flat arc over the open arch, falling to the bumper ahead and to the sill behind; the
    // round headlamps in black bezels in the fender fronts with the light strip under them; black wells
    sym('p', 0.87, 1.67, 0.58, 0.904, 0.73, 0.89), sym('p', 1.0, 1.58, 0.58, 0.88, 0.89, 0.945),
    sym('p', 0.87, 0.95, 0.64, 0.904, 0.52, 0.73), sym('p', 1.59, 1.67, 0.64, 0.904, 0.52, 0.73),
    sym('p', 1.67, 1.9, 0.58, 0.9, 0.3, 0.92), sym('p', 1.9, 2.05, 0.58, 0.84, 0.3, 0.7),
    sym('k', 1.9, 2.035, 0.55, 0.84, 0.7, 0.93), sym('hl', 2.035, 2.045, 0.58, 0.82, 0.74, 0.91), sym('c', 2.035, 2.047, 0.6, 0.8, 0.712, 0.726),
    sym('p', 0.72, 0.87, 0.58, 0.904, 0.34, 0.94), sym('k', 0.89, 1.65, 0.5, 0.655, 0.3, 0.73),
    // The long doors and the rear quarters, inset from the fenders; the Turbo's side skirts, the door shut lines and
    // handles, the body-color mirrors on the door fronts
    full('p', -0.8, 0.72, 0.87, 0.34, 1.0), sym('p', -0.8, 0.72, 0.87, 0.9, 0.24, 0.36), sym('k', -0.8, 0.72, 0.85, 0.895, 0.22, 0.25),
    sym('ks', 0.7, 0.705, 0.87, 0.873, 0.38, 0.99), sym('ks', -0.62, -0.615, 0.87, 0.873, 0.38, 0.99), sym('ks', -0.52, -0.38, 0.87, 0.877, 0.88, 0.91),
    sym('p', 0.55, 0.74, 0.87, 1.02, 1.02, 1.14), sym('k', 0.6, 0.7, 0.83, 0.88, 1.0, 1.03),
    // The rear fenders round their arches, the wide tail lamps wrapping a little onto the sides, black wells
    sym('p', -1.67, -0.87, 0.58, 0.904, 0.73, 0.92), sym('p', -1.55, -1.0, 0.58, 0.88, 0.92, 0.98),
    sym('p', -0.95, -0.87, 0.64, 0.904, 0.52, 0.73), sym('p', -1.67, -1.59, 0.64, 0.904, 0.52, 0.73),
    sym('p', -0.87, -0.8, 0.58, 0.904, 0.34, 0.99), sym('k', -1.65, -0.89, 0.5, 0.655, 0.3, 0.73),
    sym('p', -1.9, -1.67, 0.58, 0.9, 0.3, 0.97), sym('p', -2.05, -1.9, 0.58, 0.84, 0.3, 0.94),
    sym('tl', -2.065, -2.05, 0.56, 0.82, 0.8, 0.93), sym('tl', -2.0, -1.9, 0.84, 0.845, 0.82, 0.92),
    // The hatch between the rear fenders, falling in steps from under the rear window; the badge, the plate, the
    // bumper with the black diffuser and its reflectors, the twin tailpipes
    full('p', -1.78, -1.62, 0.66, 0.34, 1.02), full('p', -1.95, -1.78, 0.62, 0.34, 0.98), full('p', -2.05, -1.95, 0.58, 0.34, 0.9),
    full('p', -2.1, -2.05, 0.55, 0.5, 0.8), full('c', -2.106, -2.1, 0.055, 0.7, 0.78), full('w', -2.106, -2.1, 0.26, 0.57, 0.68),
    nose(-2.12, -2.0, 0.82, 0.26, 0.56, 0.45), full('k', -2.12, -2.04, 0.7, 0.22, 0.3), sym('tr', -2.124, -2.12, 0.62, 0.76, 0.42, 0.45),
    [['c', -2.13, -2.0, -0.62, -0.55, 0.24, 0.3], ['c', -2.13, -2.0, -0.53, -0.46, 0.24, 0.3]],
    // The Turbo's wing across the hatch under the rear window, on two stands
    full('s', -1.86, -1.62, 0.64, 1.04, 1.08), sym('s', -1.76, -1.7, 0.4, 0.46, 1.02, 1.04),
    // The greenhouse, narrowing as it rises: the windshield and the side glass in three steps, the A-pillars in body
    // color, the black B-pillars, the long flat roof; the C-pillars round the sloping rear window
    full('g', -1.15, 0.85, 0.82, 1.0, 1.14), full('g', -1.05, 0.62, 0.78, 1.14, 1.28), full('g', -0.95, 0.4, 0.72, 1.28, 1.41),
    sym('r', 0.75, 0.85, 0.8, 0.825, 1.0, 1.14), sym('r', 0.52, 0.62, 0.76, 0.785, 1.14, 1.28), sym('r', 0.3, 0.4, 0.7, 0.725, 1.28, 1.41),
    sym('rk', -0.62, -0.56, 0.815, 0.827, 1.0, 1.14), sym('rk', -0.62, -0.56, 0.775, 0.787, 1.14, 1.28), sym('rk', -0.62, -0.56, 0.715, 0.727, 1.28, 1.41),
    full('r', -1.08, 0.3, 0.68, 1.41, 1.46), full('r', -0.85, 0.05, 0.56, 1.46, 1.486),
    full('r', -1.62, -1.15, 0.82, 1.0, 1.14), full('r', -1.42, -1.05, 0.78, 1.14, 1.28), full('r', -1.22, -0.95, 0.72, 1.28, 1.41),
    full('g', -1.625, -1.62, 0.56, 1.02, 1.14), full('g', -1.425, -1.42, 0.56, 1.14, 1.28), full('g', -1.225, -1.22, 0.52, 1.28, 1.4));
  CARS.beetle13 = rosterCar('beetle13', {
    short: 'Beetle Turbo', year: 2013, drive: 'front', mass: 1400, r: 0.33, fd: 3.65, gears: [3.36, 2.09, 1.47, 1.1, 0.87, 0.73], rev: 3.5, gate: 'l6',
    hp: 200, hpRpm: 5100, peakTq: 280, tqPeak: 1700, idle: 750, redline: 6500, gaugeMax: 8000, wb: 2.54, front: 0.62, cyl: 4, inertia: 4,
    grip: [1.03, 1.03], eyeH: 1.12, eyeHor: 0.44, paint: '#c4161c', frontDriveShare: 0.5, lowFrac: 0.85,
    stockTurbo: true, boostPsi: 14, spoolLo: 1500, spoolHi: 2500, offBoost: 0.65,
    engine: '2.0 TSI turbo four: 200 hp at 5,100 rpm, 280 Nm from 1,700 rpm', note: 'Lower, flatter and meaner. A GTI engine and a rear spoiler',
    blurb: 'A 2013 Beetle Turbo: the A5 shape with a flatter roof, the GTI\'s 2.0 TSI, a spoiler and a six-speed. The DSG was an option.',
    dims: {len: 4.28, wid: 1.81, hgt: 1.49},
    shape: {track: 0.78, tw: 0.1175, hub: '#a9aba8', axles: [-1.27, 1.27], parts: P},
    // Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept), so the
    // cockpit has its roof over it
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -1).concat([['g', -1.15, 0.85, -0.82, 0.82, 1.0, 1.41]])},
    // A dark dash with the three round dials in one pod, the Turbo's flat-bottomed three-spoke wheel
    ix: {dash: '#1a1a1d', trim: '#282830', hoodY: 0.68, wheel: 3, cluster: 'pod'},
    // The smooth body: the loft's fender step traces two long, flat wheel arcs with the doors inset between them, the
    // hood dips between the fender crowns at the front, the long greenhouse with its flat roof and sloping rear window,
    // the wing on the hatch; lamps, grilles, skirts and seams as patches
    smooth: {
      W: 0.904, nose: [1.72, 2.16, 2.9], tail: [-1.66, -2.12, 2.9], arch: [0.4, 0.32], rt: [[-2.1, 0.1], [-1.7, 0.06], [1.7, 0.06], [2.1, 0.1]], rb: 0.06, bulge: 0.025,
      zs: [[-2.12, 0.58], [-2.07, 0.78], [-2.0, 0.9], [-1.9, 0.965], [-1.75, 1.005], [-1.62, 1.02], [-1.45, 1.005], [-1.2, 1.0], [0.8, 0.975],
        [1.27, 0.94], [1.5, 0.93], [1.75, 0.915], [1.92, 0.9], [2.05, 0.87], [2.12, 0.77], [2.16, 0.58]],
      zb: [[-2.12, 0.3], [-2.0, 0.25], [-1.7, 0.27], [-0.8, 0.22], [0.8, 0.22], [1.7, 0.27], [2.05, 0.22], [2.16, 0.26]],
      cr: [[-2.1, 0], [-1.95, 0.03], [-1.7, 0.02], [-1.62, 0], [0.86, 0], [1.1, 0.012], [1.45, 0], [1.75, -0.05], [1.95, -0.11], [2.1, -0.14], [2.16, -0.05]],
      fender: {z: [[-2.05, 0.52], [-1.9, 0.68], [-1.7, 0.8], [-1.5, 0.85], [-1.27, 0.865], [-1.05, 0.85], [-0.92, 0.8], [-0.8, 0.62], [-0.72, 0.4],
        [0.72, 0.4], [0.8, 0.62], [0.92, 0.8], [1.05, 0.85], [1.27, 0.865], [1.5, 0.85], [1.7, 0.8], [1.9, 0.68], [2.05, 0.52]], in: 0.03},
      gh: {
        zr: [[-1.7, 1.015], [-1.62, 1.05], [-1.45, 1.15], [-1.25, 1.27], [-1.05, 1.375], [-0.8, 1.45], [-0.5, 1.478], [-0.2, 1.486], [0.05, 1.475],
          [0.2, 1.44], [0.4, 1.33], [0.6, 1.18], [0.75, 1.07], [0.86, 0.985]],
        Wb: [[-1.7, 0.7], [-1.4, 0.8], [-1.0, 0.845], [0.5, 0.845], [0.86, 0.79]], Wt: [[-1.7, 0.56], [-1.2, 0.63], [-0.5, 0.67], [0.2, 0.67], [0.86, 0.63]],
        belt: 0.4, ws: [0.23, 0.2], rw: [-1.0, -1.03], side: [0.84, -1.18, 0.9, 1.0], edge: 2,
        pillars: [[-0.62, -0.56, 'trim']]},
      decals: [
        ['side', -0.8, 0.72, 0.22, 0.25, 'trim', {off: 0.004}],                                             // the skirts' black edge
        ['side', 0.7, 0.707, 0.38, 0.99, 'seam'], ['side', -0.62, -0.613, 0.38, 0.99, 'seam'],            // door shut lines
        ['side', -0.52, -0.38, 0.88, 0.91, 'trim', {off: 0.005}],                                            // door handles
        ['nose', 0.38, 0.76, 0.65, 0.86, 'trim'], ['nose', 0.42, 0.72, 0.71, 0.83, 'lens', {lens: 1, off: 0.0045}], ['nose', 0.46, 0.68, 0.685, 0.85, 'lens', {off: 0.004}],
        ['nose', 0.44, 0.7, 0.665, 0.678, 'white', {off: 0.005}],                                            // headlamps, the light strips
        ['nose', -0.48, 0.48, 0.27, 0.46, 'trim'], ['nose', -0.48, 0.48, 0.36, 0.37, 'chrome', {off: 0.004}], ['nose', 0.53, 0.66, 0.29, 0.39, 'lens', {lens: 1}],
        ['nose', -0.34, 0.34, 0.63, 0.67, 'trim'], ['nose', -0.045, 0.045, 0.68, 0.77, 'chrome', {off: 0.005}], ['nose', -0.26, 0.26, 0.47, 0.58, 'plate'],
        ['tail', 0.5, 0.88, 0.78, 0.94, 'dred'], ['tail', 0.55, 0.84, 0.805, 0.915, 'red', {off: 0.0045}],
        ['tail', -0.055, 0.055, 0.7, 0.78, 'chrome'], ['tail', -0.26, 0.26, 0.57, 0.68, 'plate'], ['tail', -0.7, 0.7, 0.22, 0.31, 'trim'],
        ['tail', 0.62, 0.76, 0.42, 0.45, 'dred'],
        ['top', 0.88, 1.95, 0.55, 0.557, 'seam'], ['top', -1.98, -1.66, 0.6, 0.607, 'seam']],              // hood and hatch shut lines
      parts: [
        ['round', -1.86, -1.62, -0.64, 0.64, 1.04, 1.08, 'paint', {rr: 0.015}], ['box', -1.76, -1.7, 0.4, 0.46, 1.0, 1.045, 'paint'],   // the wing
        ['round', 2.06, 2.15, -0.72, 0.72, 0.2, 0.245, 'trim', {rr: 0.02}], ['round', -2.12, -2.04, -0.7, 0.7, 0.21, 0.3, 'trim', {rr: 0.02}],
        ['cyl', -2.13, -2.0, -0.62, -0.55, 0.24, 0.3, 'chrome', {axis: 'u'}], ['cyl', -2.13, -2.0, -0.53, -0.46, 0.24, 0.3, 'chrome', {axis: 'u'}],
        ['round', 0.55, 0.74, 0.87, 1.02, 1.02, 1.14, 'paint', {rr: 0.04}], ['box', 0.6, 0.7, 0.83, 0.88, 1.0, 1.03, 'trim']],
      wheel: {style: 'alloy', spokes: 5, hub: '#a9aba8'}}
  });
})();
