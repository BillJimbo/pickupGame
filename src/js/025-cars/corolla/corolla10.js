// The 2010 Toyota Corolla (E140, the tenth generation, sold in North America 2009-2013), the plain one with the
// five-speed: the 2ZR-FE 1.8 with Dual VVT-i (132 hp at 6,000 rpm, 174 Nm at 4,400), front drive, 1,240 kg, on
// 195/65R15 steel wheels under covers. ABS, stability and traction control standard from 2010. Its real size: 4.54 m
// long, 1.76 wide, 1.47 high, 2.60 m between the axles, 1.53 m track, 0.92 m front and 1.02 m rear overhang. The
// pre-facelift face: big swept headlamps up the fender corners, a slim grille slot with a chrome bar and the badge, a
// wide trapezoid intake in the bumper with blanked fog-lamp pockets; at the back, wraparound tail lamps running onto
// the trunk lid, the plate between them. A four-speed automatic was the usual choice
defineCar('corolla10', {
  car: {
    short: 'Corolla', year: 2010, drive: 'front', mass: 1240, r: 0.317, fd: 4.312, gears: [3.545, 1.904, 1.31, 1.031, 0.815], rev: 3.25,
    hp: 132, hpRpm: 6000, peakTq: 174, tqPeak: 4400, idle: 700, redline: 6400, gaugeMax: 8000, wb: 2.6, front: 0.61, cyl: 4, inertia: 4,
    grip: [0.93, 0.93], eyeH: 1.1, eyeHor: 0.44, paint: '#9a9ea3', cgH: 0.53, dragMul: 0.92, lowFrac: 0.72, frontDriveShare: 0.5,
    cam: {kind: 'vvt', name: 'Dual VVT-i'},
    engine: '2ZR-FE 1.8 twin cam with Dual VVT-i: 132 hp at 6,000 rpm, 174 Nm at 4,400 rpm', note: 'Quiet, light-footed and unbreakable. It does everything and nothing loudly',
    blurb: 'A 2010 Toyota Corolla: the tenth generation, the 2ZR-FE 1.8 and the five-speed nobody ordered, steel wheels under covers, and 200,000 miles still to go.',
    dims: {len: 4.54, wid: 1.76, hgt: 1.466},
    shape: {track: 0.765, tw: 0.098, hub: '#b4b7b8', axles: [-1.3, 1.3], parts: parts(
      // The bumper face: a middle and two corners, the black lip under it, the wide trapezoid intake with its bar, the
      // blanked fog-lamp pockets in the corners
      nose(2.1, 2.2, 0.85, 0.22, 0.6, 0.44), full('k', 2.08, 2.19, 0.8, 0.17, 0.22),
      full('k', 2.195, 2.206, 0.44, 0.27, 0.38), full('k', 2.19, 2.201, 0.36, 0.38, 0.44), full('c', 2.2, 2.209, 0.42, 0.325, 0.335),
      sym('k', 2.14, 2.186, 0.56, 0.74, 0.27, 0.37), sym('k', 2.16, 2.192, 0.62, 0.7, 0.29, 0.35),
      // The upper nose between the lamps, the slim grille slot with its chrome bar and the badge on it
      full('p', 1.98, 2.15, 0.38, 0.6, 0.72), sym('p', 1.98, 2.07, 0.38, 0.84, 0.6, 0.72), full('k', 2.148, 2.158, 0.36, 0.6, 0.67), full('c', 2.15, 2.162, 0.36, 0.635, 0.65),
      full('c', 2.156, 2.168, 0.07, 0.6, 0.68),
      // The swept headlamps, reaching from the grille to the fender corners and back along them; amber at the corners
      sym('hl', 2.07, 2.158, 0.38, 0.8, 0.61, 0.72), sym('hl', 1.88, 2.1, 0.8, 0.858, 0.635, 0.735), sym('am', 2.03, 2.11, 0.79, 0.86, 0.61, 0.635),
      sym('hlt', 1.86, 2.0, 0.5, 0.84, 0.725, 0.74),
      // The body ahead of the front wheels, the arch opening with rounded corners and the black well behind the tire
      full('p', 1.68, 2.1, 0.86, 0.24, 0.68), sym('p', 1.6, 1.68, 0.8, 0.875, 0.54, 0.68), sym('p', 0.92, 1.0, 0.8, 0.875, 0.54, 0.68),
      full('k', 0.94, 1.66, 0.62, 0.24, 0.7), sym('p', 0.98, 1.62, 0.86, 0.882, 0.68, 0.73),
      full('p', 0.7, 0.92, 0.88, 0.29, 0.68),                                                                 // the fender behind the wheel
      // The hood climbing in steps from the nose to the black cowl at the base of the windshield
      full('p', 1.62, 1.98, 0.85, 0.68, 0.77), full('p', 1.2, 1.62, 0.87, 0.68, 0.83), full('p', 0.78, 1.2, 0.875, 0.68, 0.89),
      full('k', 0.7, 0.8, 0.78, 0.89, 0.935), full('p', 0.7, 0.78, 0.875, 0.68, 0.94),
      // The doors and the sills, the belt rising a little toward the back, the shut lines between them
      full('p', -0.92, 0.7, 0.88, 0.29, 0.96), full('p', -0.92, -0.1, 0.875, 0.96, 0.98),
      sym('p', -0.96, 0.96, 0.82, 0.872, 0.2, 0.29), sym('k', -0.96, 0.96, 0.8, 0.86, 0.19, 0.205),
      sym('k', -0.13, -0.12, 0.88, 0.884, 0.3, 0.95), sym('k', 0.69, 0.7, 0.88, 0.884, 0.4, 0.95),
      // The rear wheel arch, its well, the rear quarter and the high trunk; the tail narrows a little
      sym('p', -1.0, -0.92, 0.8, 0.875, 0.54, 0.68), sym('p', -1.68, -1.6, 0.8, 0.875, 0.54, 0.68),
      full('k', -1.66, -0.94, 0.62, 0.24, 0.7), sym('p', -1.62, -0.98, 0.86, 0.882, 0.68, 0.73),
      full('p', -1.68, -0.92, 0.88, 0.68, 0.99), full('p', -2.2, -1.68, 0.86, 0.26, 0.68),
      full('p', -2.27, -1.68, 0.85, 0.62, 0.99), full('p', -2.24, -1.58, 0.81, 0.99, 1.02),
      // The rear bumper (a middle and corners), its black lower edge, the red reflectors, the tailpipe on the left
      nose(-2.32, -2.2, 0.84, 0.24, 0.62, 0.45), full('k', -2.3, -2.16, 0.78, 0.2, 0.25),
      sym('tr', -2.325, -2.318, 0.62, 0.76, 0.4, 0.44), [['c', -2.34, -2.22, -0.66, -0.58, 0.21, 0.26]],
      // The tail lamps: wrapping round the corners onto the quarters and in onto the trunk lid, white reversing lamps
      // inboard; the plate in its recess between them
      sym('tl', -2.285, -2.268, 0.44, 0.83, 0.77, 0.98), sym('tl', -2.24, -1.94, 0.85, 0.862, 0.79, 0.97),
      sym('w', -2.29, -2.282, 0.46, 0.57, 0.8, 0.87), full('k', -2.276, -2.27, 0.22, 0.64, 0.9), full('w', -2.282, -2.274, 0.17, 0.68, 0.84),
      // Black mirrors on their sail mounts and black door handles
      sym('k', 0.56, 0.74, 0.86, 1.0, 0.99, 1.1), sym('k', 0.66, 0.78, 0.78, 0.86, 0.96, 1.04),
      sym('ks', 0.22, 0.35, 0.88, 0.887, 0.85, 0.88), sym('ks', -0.66, -0.53, 0.875, 0.882, 0.86, 0.89),
      // The greenhouse: the windshield raked in steps, the side glass, the roof, the black B-pillar and the rear door's
      // division bar, then the sloping rear window between the thick C-pillars
      full('g', -1.0, 0.78, 0.8, 0.96, 1.12), full('g', -1.0, 0.5, 0.77, 1.12, 1.27), full('g', -0.98, 0.22, 0.73, 1.27, 1.4),
      full('r', -0.98, 0.22, 0.69, 1.4, 1.466),
      sym('rk', -0.17, -0.08, 0.798, 0.806, 0.96, 1.12), sym('rk', -0.17, -0.08, 0.768, 0.776, 1.12, 1.27), sym('rk', -0.17, -0.08, 0.728, 0.736, 1.27, 1.4),
      sym('rk', -0.84, -0.81, 0.798, 0.806, 0.98, 1.12), sym('rk', -0.84, -0.81, 0.768, 0.776, 1.12, 1.24),
      sym('k', -1.0, 0.78, 0.86, 0.872, 0.955, 0.97),
      full('g', -1.22, -0.98, 0.68, 0.99, 1.36), full('g', -1.44, -1.22, 0.66, 0.99, 1.2), full('g', -1.6, -1.44, 0.64, 0.99, 1.07),
      sym('p', -1.22, -0.98, 0.68, 0.79, 0.98, 1.38), sym('p', -1.44, -1.22, 0.66, 0.79, 0.98, 1.22), sym('p', -1.6, -1.44, 0.64, 0.79, 0.98, 1.08),
      // The trunk lid's shut line and the small lip on its edge
      full('k', -1.6, -1.585, 0.66, 1.0, 1.024), full('p', -2.27, -2.2, 0.78, 1.0, 1.03))},
    ix: {dash: '#1c1c1f', trim: '#2c2d31', hoodY: 0.65, wheel: 3, cluster: 'pod'},
    // The smooth body: a soft, rounded wedge. The hood falls away to a low, rounded nose; the belt runs nearly level
    // to the high trunk; the windshield and rear window are both well raked, the roof a long gentle arc; thick
    // C-pillars and a small fixed glass in each rear door. Lamps, grille slot, intake, seams and plate are decals;
    // black mirrors and the tailpipe are parts; steel wheels under silver covers
    smooth: {
      W: 0.88, nose: [1.82, 2.21, 2.5], tail: [-1.98, -2.33, 3.2], arch: [0.375, 0.31], track: 0.765,
      zs: [[-2.33, 0.6], [-2.3, 0.84], [-2.26, 0.96], [-2.18, 0.995], [-1.95, 1.012], [-1.65, 1.008], [-1.2, 0.99], [-0.5, 0.972], [0.3, 0.958],
        [0.62, 0.948], [0.82, 0.928], [1.0, 0.895], [1.3, 0.85], [1.6, 0.8], [1.85, 0.765], [2.02, 0.735], [2.13, 0.69], [2.2, 0.62], [2.21, 0.58]],
      cr: [[-2.3, 0], [-2.15, 0.018], [-1.7, 0.02], [-1.6, 0], [0.85, 0], [1.0, 0.03], [1.9, 0.03], [2.2, 0]],
      zb: [[-2.33, 0.34], [-2.29, 0.27], [-2.1, 0.245], [-1.7, 0.225], [-1.0, 0.195], [1.0, 0.195], [1.7, 0.215], [2.05, 0.2], [2.17, 0.215], [2.21, 0.3]],
      rt: [[-2.33, 0.09], [-1.7, 0.09], [-1.3, 0.05], [0.7, 0.05], [1.1, 0.09], [2.21, 0.09]], rb: 0.07, bulge: 0.04,
      gh: {
        zr: [[-1.7, 0.98], [-1.6, 1.04], [-1.45, 1.14], [-1.25, 1.27], [-1.05, 1.37], [-0.85, 1.43], [-0.55, 1.46], [-0.25, 1.466], [0.0, 1.455],
          [0.15, 1.43], [0.35, 1.33], [0.55, 1.2], [0.72, 1.08], [0.86, 0.97], [0.95, 0.86]],
        Wb: [[-1.7, 0.72], [-1.3, 0.79], [0.4, 0.8], [0.8, 0.77], [0.95, 0.7]],
        Wt: [[-1.7, 0.6], [-1.1, 0.66], [-0.4, 0.69], [0.2, 0.68], [0.95, 0.6]],
        ws: [0.13, 0.1], rw: [-0.95, -0.98], side: [0.84, -1.1, 0.6, 0.975],
        pillars: [[-0.17, -0.08, 'trim'], [-0.84, -0.8, 'trim']]},
      decals: [
        ['nose', 0.4, 1.08, 0.605, 0.745, 'lens', {lens: 1}], ['nose', 0.9, 1.06, 0.6, 0.632, 'amber', {off: 0.004}],   // the swept headlamps, amber at the corners
        ['nose', -0.36, 0.36, 0.6, 0.675, 'trim'], ['nose', -0.36, 0.36, 0.632, 0.648, 'chrome', {off: 0.004}],         // the grille slot and its bar
        ['nose', -0.06, 0.06, 0.6, 0.682, 'chrome', {off: 0.005}],                                                       // the badge
        ['nose', -0.44, 0.44, 0.27, 0.38, 'trim'], ['nose', -0.36, 0.36, 0.38, 0.44, 'trim'],                           // the trapezoid intake
        ['nose', 0.58, 0.76, 0.27, 0.37, 'trim'], ['nose', -0.85, 0.85, 0.593, 0.599, 'seam'], ['nose', -0.8, 0.8, 0.19, 0.225, 'trim'],
        ['tail', 0.44, 1.16, 0.77, 0.98, 'red'], ['tail', 0.46, 0.57, 0.8, 0.87, 'clear', {off: 0.004}],               // the wraparound tail lamps, reversing lamps
        ['tail', -0.22, 0.22, 0.64, 0.9, 'trim'], ['tail', -0.17, 0.17, 0.68, 0.84, 'plate', {off: 0.004}],           // the plate in its recess
        ['tail', -0.88, 0.88, 0.613, 0.619, 'seam'], ['tail', 0.62, 0.76, 0.4, 0.44, 'dred'], ['tail', -0.8, 0.8, 0.22, 0.265, 'trim'],
        ['side', 0.696, 0.704, 0.3, 0.94, 'seam'], ['side', -0.126, -0.118, 0.26, 0.96, 'seam'], ['side', -0.966, -0.958, 0.7, 0.975, 'seam'],   // door shut lines
        ['side', 0.22, 0.35, 0.85, 0.88, 'trim', {off: 0.004}], ['side', -0.66, -0.53, 0.86, 0.89, 'trim', {off: 0.004}],   // black door handles
        ['side', -1.08, 0.82, 0.958, 0.975, 'trim'],                                                                     // the window belt
        ['top', 0.95, 1.95, 0.72, 0.728, 'seam'], ['top', 0.84, 0.94, -0.76, 0.76, 'trim'],                             // hood shut line, the cowl
        ['top', -2.2, -1.66, 0.72, 0.728, 'seam'], ['top', -1.67, -1.662, -0.72, 0.72, 'seam']],                        // the trunk lid
      parts: [
        ['round', 0.56, 0.74, 0.83, 1.0, 0.99, 1.1, 'trim', {rr: 0.035}],                                                // the mirrors
        ['box', -2.35, -2.22, -0.66, -0.58, 0.21, 0.26, 'chrome', {back: 'liner'}]],                                     // the tailpipe
      wheel: {style: 'cover', hub: '#b4b7b8'}
    }
  },
  roster: {tier: 1, name: 'Toyota Corolla (E140)', price: 5800, years: [2009, 2013]},
  family: 'Toyota Corolla', gen: 'E140 (2009-13)',
  engine: ['Toyota 2ZR-FE 1.8', 97], maker: 'toyota', engineCost: 900,
  swaps: ['mr291', 'k20'],
  sound: ['twincam', {rasp: 0.6, gain: 0.85}],
  autoBox: {gears: [2.847, 1.552, 1.0, 0.7], fd: 4.237, rev: 2.343},
  safety: 'abs tcs',
  traffic: true, parked: true
});
// The stepped windshield as one pane for the cockpit
CARS.corolla10.cab3d = {parts: CARS.corolla10.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.0, 0.78, -0.8, 0.8, 0.96, 1.4]])};
