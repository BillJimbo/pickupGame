// The 2016 Toyota Corolla S (E170, the eleventh generation, sold in North America 2014-2019), with the six-speed
// manual: the 2ZR-FE 1.8 with Dual VVT-i (132 hp at 6,000 rpm, 174 Nm at 4,400), front drive, 1,290 kg, on
// 215/45R17 alloys. ABS, stability and traction control standard; the CVTi-S (a belt with seven stepped "gears" in
// sport mode) was the usual choice. Its real size: 4.65 m long, 1.78 wide, 1.46 high, 2.70 m between the axles, about
// 1.54 m track, 0.95 m front and 1.00 m rear overhang. The pre-facelift North American face: slim swept LED headlamps
// joined by a chrome bar over a thin grille, a huge trapezoid lower grille, the S's black corner vents with fog lamps
// and its chin; a crease running the length of the body at the door handles; wide tail lamps wrapping onto the
// quarters, a chrome bar across the trunk lid between them, the S's lip spoiler and black lower valance
defineCar('corolla16', {
  car: {
    short: 'Corolla S', year: 2016, drive: 'front', mass: 1290, r: 0.313, fd: 4.21, gears: [3.54, 1.91, 1.31, 0.97, 0.71, 0.62], rev: 3.33, gate: 'l6',
    hp: 132, hpRpm: 6000, peakTq: 174, tqPeak: 4400, idle: 700, redline: 6400, gaugeMax: 8000, wb: 2.7, front: 0.61, cyl: 4, inertia: 4,
    grip: [0.98, 0.98], eyeH: 1.08, eyeHor: 0.44, paint: '#24508e', cgH: 0.52, dragMul: 0.9, lowFrac: 0.72, frontDriveShare: 0.5,
    cam: {kind: 'vvt', name: 'Dual VVT-i'},
    engine: '2ZR-FE 1.8 twin cam with Dual VVT-i: 132 hp at 6,000 rpm, 174 Nm at 4,400 rpm', note: 'Grown up, quiet and roomy. The six-speed and the S trim make it almost sporty',
    blurb: 'A 2016 Toyota Corolla S: the eleventh generation, sharp-edged and long, the 2ZR-FE 1.8 with the rare six-speed manual, 17-inch alloys and a lip spoiler.',
    dims: {len: 4.651, wid: 1.776, hgt: 1.455},
    shape: {track: 0.768, tw: 0.1075, hub: '#8e9195', axles: [-1.35, 1.35], parts: parts(
      // The bumper face: a middle and two corners, the black chin, the big trapezoid lower grille, the S's black
      // corner vents with the fog lamps in them
      nose(2.16, 2.29, 0.86, 0.22, 0.63, 0.5), full('k', 2.12, 2.28, 0.8, 0.17, 0.22),
      full('k', 2.288, 2.298, 0.56, 0.26, 0.4), full('k', 2.284, 2.294, 0.48, 0.4, 0.54),
      sym('k', 2.288, 2.296, 0.64, 0.8, 0.27, 0.46),
      // The upper nose between the lamps: the thin grille under a chrome bar that runs into the lamps, the badge
      full('p', 2.05, 2.24, 0.42, 0.63, 0.77), sym('p', 2.05, 2.15, 0.42, 0.85, 0.63, 0.77),
      full('k', 2.238, 2.248, 0.42, 0.64, 0.7), full('c', 2.24, 2.252, 0.44, 0.7, 0.716), full('c', 2.245, 2.258, 0.075, 0.635, 0.712),
      // The slim headlamps sweeping back along the fender tops; amber turn signals in their outer corners
      sym('hl', 2.15, 2.243, 0.44, 0.8, 0.665, 0.765), sym('hl', 1.93, 2.15, 0.8, 0.852, 0.68, 0.78), sym('am', 2.1, 2.17, 0.78, 0.854, 0.645, 0.665),
      sym('hlt', 2.29, 2.3, 0.68, 0.77, 0.3, 0.35),                                                             // the fog lamps, in the corner vents
      // The body ahead of the front wheels, the arch opening with rounded corners, its lip and the black well
      full('p', 1.73, 2.16, 0.86, 0.24, 0.67), sym('p', 1.65, 1.73, 0.8, 0.875, 0.54, 0.67), sym('p', 0.97, 1.05, 0.8, 0.875, 0.54, 0.67),
      full('k', 0.99, 1.71, 0.62, 0.24, 0.69), sym('p', 1.03, 1.67, 0.86, 0.884, 0.67, 0.72),
      full('p', 0.78, 0.97, 0.888, 0.29, 0.67),                                                                // the fender behind the wheel
      // The long hood rising in steps to the black cowl
      full('p', 1.68, 2.05, 0.85, 0.67, 0.8), full('p', 1.28, 1.68, 0.865, 0.67, 0.86), full('p', 0.86, 1.28, 0.875, 0.67, 0.91),
      full('k', 0.78, 0.88, 0.78, 0.91, 0.96), full('p', 0.78, 0.86, 0.885, 0.67, 0.965),
      // The doors and the S's side skirts, the belt rising toward the back, the shut lines; the crease at the handles
      full('p', -0.97, 0.78, 0.888, 0.29, 0.99), full('p', -0.97, -0.1, 0.884, 0.99, 1.012),
      sym('p', -1.0, 1.0, 0.83, 0.884, 0.2, 0.29), sym('k', -1.0, 1.0, 0.8, 0.86, 0.185, 0.2),
      sym('k', -0.11, -0.1, 0.888, 0.892, 0.3, 0.98), sym('k', 0.77, 0.78, 0.888, 0.892, 0.4, 0.96),
      sym('p', -1.95, 1.7, 0.888, 0.893, 0.855, 0.868),
      // The rear wheel arch, its well and lip, the rear quarter and the high trunk
      sym('p', -1.05, -0.97, 0.8, 0.875, 0.54, 0.67), sym('p', -1.73, -1.65, 0.8, 0.875, 0.54, 0.67),
      full('k', -1.71, -0.99, 0.62, 0.24, 0.69), sym('p', -1.67, -1.03, 0.86, 0.884, 0.67, 0.72),
      full('p', -1.73, -0.97, 0.888, 0.67, 1.025), full('p', -2.25, -1.73, 0.87, 0.26, 0.67),
      full('p', -2.31, -1.73, 0.86, 0.62, 1.025), full('p', -2.28, -1.68, 0.82, 1.025, 1.048),
      // The rear bumper (a middle and corners), the black lower valance with its reflectors, the tailpipe on the left
      nose(-2.35, -2.25, 0.85, 0.24, 0.62, 0.5), full('k', -2.36, -2.2, 0.72, 0.2, 0.31),
      sym('tr', -2.367, -2.36, 0.56, 0.68, 0.25, 0.28), [['c', -2.37, -2.25, -0.6, -0.52, 0.2, 0.25]],
      // The wide tail lamps wrapping onto the quarters, the reversing lamps inboard, the chrome bar between them;
      // the plate in its recess on the trunk lid, the lip spoiler on the lid's edge
      sym('tl', -2.322, -2.305, 0.42, 0.84, 0.84, 1.0), sym('tl', -2.27, -1.96, 0.86, 0.872, 0.86, 1.005),
      sym('w', -2.328, -2.32, 0.44, 0.55, 0.86, 0.93), full('c', -2.322, -2.312, 0.42, 0.92, 0.94),
      full('k', -2.318, -2.31, 0.22, 0.66, 0.9), full('w', -2.324, -2.316, 0.17, 0.7, 0.86),
      full('s', -2.31, -2.17, 0.72, 1.048, 1.075),
      // Body-colored mirrors on black mounts, with turn signals; the door handles
      sym('p', 0.6, 0.78, 0.86, 1.01, 1.0, 1.12), sym('k', 0.72, 0.86, 0.78, 0.86, 0.99, 1.06), sym('am', 0.78, 0.786, 0.94, 1.0, 1.04, 1.06),
      sym('ks', 0.24, 0.37, 0.888, 0.895, 0.83, 0.86), sym('ks', -0.7, -0.57, 0.884, 0.891, 0.84, 0.87),
      // The greenhouse: the long raked windshield in steps, the side glass, the roof, the black B-pillar and the rear
      // door's division bar, then the rear window between the body-colored C-pillars
      full('g', -1.05, 0.86, 0.8, 0.99, 1.14), full('g', -1.05, 0.58, 0.77, 1.14, 1.28), full('g', -1.02, 0.3, 0.73, 1.28, 1.39),
      full('r', -1.0, 0.3, 0.69, 1.39, 1.455),
      sym('rk', -0.17, -0.08, 0.798, 0.806, 0.99, 1.14), sym('rk', -0.17, -0.08, 0.768, 0.776, 1.14, 1.28), sym('rk', -0.17, -0.08, 0.728, 0.736, 1.28, 1.39),
      sym('rk', -0.88, -0.85, 0.798, 0.806, 1.0, 1.14), sym('rk', -0.88, -0.85, 0.768, 0.776, 1.14, 1.25),
      sym('k', -1.05, 0.86, 0.865, 0.876, 0.985, 1.0),
      full('g', -1.25, -1.0, 0.68, 1.02, 1.36), full('g', -1.5, -1.25, 0.66, 1.02, 1.22), full('g', -1.7, -1.5, 0.64, 1.02, 1.1),
      sym('p', -1.25, -1.0, 0.68, 0.8, 1.0, 1.38), sym('p', -1.5, -1.25, 0.66, 0.8, 1.0, 1.24), sym('p', -1.7, -1.5, 0.64, 0.8, 1.0, 1.12),
      // The trunk lid's front shut line
      full('k', -1.7, -1.685, 0.66, 1.03, 1.05))},
    ix: {dash: '#18181b', trim: '#26262a', hoodY: 0.65, wheel: 3, cluster: 'pod'},
    // The smooth body: longer and lower-looking than the E140, a wedge with a long hood and a short deck. The nose is
    // pushed forward round a pointed middle, the belt climbs a little to the high trunk, the windshield is long and
    // laid back, the roof a long arc into a fast rear window. The crease along the flanks, the lower door sculpt,
    // lamps, grilles, vents, seams and plate are decals; mirrors, the lip spoiler and the tailpipe are parts; the
    // S's ten-spoke alloys
    smooth: {
      W: 0.888, nose: [1.82, 2.3, 2.3], tail: [-2.02, -2.36, 3.0], arch: [0.37, 0.305], track: 0.768,
      zs: [[-2.36, 0.6], [-2.335, 0.86], [-2.3, 0.98], [-2.22, 1.03], [-2.0, 1.048], [-1.75, 1.044], [-1.2, 1.025], [-0.5, 1.005], [0.3, 0.99],
        [0.7, 0.98], [0.92, 0.958], [1.1, 0.925], [1.4, 0.88], [1.7, 0.835], [1.95, 0.8], [2.12, 0.77], [2.22, 0.72], [2.28, 0.65], [2.3, 0.58]],
      cr: [[-2.32, 0], [-2.18, 0.018], [-1.8, 0.02], [-1.7, 0], [0.95, 0], [1.1, 0.03], [2.0, 0.03], [2.28, 0]],
      zb: [[-2.36, 0.32], [-2.32, 0.22], [-2.1, 0.215], [-1.75, 0.215], [-1.0, 0.19], [1.0, 0.19], [1.75, 0.215], [2.1, 0.19], [2.24, 0.185], [2.3, 0.3]],
      rt: [[-2.36, 0.08], [-1.8, 0.08], [-1.35, 0.045], [0.75, 0.045], [1.15, 0.08], [2.3, 0.08]], rb: 0.06, bulge: 0.035,
      gh: {
        zr: [[-1.8, 1.0], [-1.7, 1.07], [-1.52, 1.18], [-1.32, 1.29], [-1.1, 1.37], [-0.85, 1.425], [-0.55, 1.45], [-0.25, 1.455], [0.0, 1.446],
          [0.15, 1.42], [0.35, 1.335], [0.55, 1.225], [0.75, 1.1], [0.92, 0.99], [1.02, 0.88]],
        Wb: [[-1.8, 0.72], [-1.35, 0.8], [0.45, 0.81], [0.85, 0.78], [1.02, 0.7]],
        Wt: [[-1.8, 0.6], [-1.1, 0.67], [-0.4, 0.7], [0.2, 0.69], [1.02, 0.6]],
        ws: [0.16, 0.13], rw: [-0.98, -1.01], side: [0.92, -1.16, 0.55, 1.0],
        pillars: [[-0.17, -0.08, 'trim'], [-0.89, -0.85, 'trim']]},
      decals: [
        ['nose', 0.44, 1.14, 0.665, 0.77, 'lens', {lens: 1}], ['nose', 1.02, 1.14, 0.645, 0.668, 'amber', {off: 0.004}],   // the slim headlamps, amber outboard
        ['nose', -0.42, 0.42, 0.64, 0.705, 'trim'], ['nose', -0.46, 0.46, 0.703, 0.72, 'chrome', {off: 0.004}],             // the thin grille under its chrome bar
        ['nose', -0.065, 0.065, 0.635, 0.714, 'chrome', {off: 0.005}],                                                       // the badge
        ['nose', -0.56, 0.56, 0.26, 0.41, 'trim'], ['nose', -0.48, 0.48, 0.4, 0.54, 'trim'],                                 // the big trapezoid lower grille
        ['nose', 0.68, 0.86, 0.27, 0.46, 'trim'], ['nose', 0.72, 0.82, 0.3, 0.35, 'lens', {lens: 1, off: 0.004}],           // the corner vents and fog lamps
        ['nose', -0.84, 0.84, 0.18, 0.22, 'trim'], ['nose', -0.88, 0.88, 0.626, 0.632, 'seam'],
        ['tail', 0.42, 1.2, 0.84, 1.0, 'red'], ['tail', 0.44, 0.55, 0.86, 0.93, 'clear', {off: 0.004}],                     // the wide tail lamps, reversing lamps
        ['tail', -0.42, 0.42, 0.92, 0.94, 'chrome'],                                                                          // the chrome bar between them
        ['tail', -0.22, 0.22, 0.66, 0.9, 'trim'], ['tail', -0.17, 0.17, 0.7, 0.86, 'plate', {off: 0.004}],                  // the plate in its recess
        ['tail', -0.88, 0.88, 0.613, 0.619, 'seam'], ['tail', -0.72, 0.72, 0.2, 0.31, 'trim'], ['tail', 0.56, 0.68, 0.25, 0.28, 'dred', {off: 0.004}],
        ['side', -2.05, 0.0, 0.862, 0.869, 'seam'], ['side', 0.0, 1.78, 0.855, 0.862, 'seam'],                              // the crease along the flanks
        ['side', -0.95, 0.75, 0.42, 0.426, 'seam'],                                                                           // the lower door sculpt
        ['side', 0.776, 0.784, 0.3, 0.96, 'seam'], ['side', -0.106, -0.098, 0.26, 0.99, 'seam'], ['side', -1.006, -0.998, 0.7, 1.0, 'seam'],   // door shut lines
        ['side', 0.24, 0.37, 0.83, 0.86, 'trim', {off: 0.004}], ['side', -0.7, -0.57, 0.84, 0.87, 'trim', {off: 0.004}],   // door handles
        ['side', -1.0, 1.0, 0.195, 0.23, 'trim'], ['side', -1.14, 0.9, 0.988, 1.003, 'trim'],                               // the rocker's black edge, the window belt
        ['top', 1.02, 2.1, 0.72, 0.728, 'seam'], ['top', 0.93, 1.02, -0.76, 0.76, 'trim'],                                   // hood shut line, the cowl
        ['top', -2.24, -1.76, 0.72, 0.728, 'seam'], ['top', -1.77, -1.762, -0.72, 0.72, 'seam']],                            // the trunk lid
      parts: [
        ['round', 0.6, 0.78, 0.83, 1.01, 1.0, 1.12, 'paint', {rr: 0.035, face: 'paint'}],                                    // the mirrors
        ['box', 0.775, 0.785, 0.93, 1.0, 1.04, 1.058, 'amber'],                                                               // their turn signals
        ['round', -2.31, -2.17, -0.72, 0.72, 1.035, 1.075, 'paint', {rr: 0.015}],                                            // the lip spoiler
        ['box', -2.37, -2.25, -0.6, -0.52, 0.2, 0.25, 'chrome', {back: 'liner'}]],                                            // the tailpipe
      wheel: {style: 'alloy', spokes: 10, hub: '#8e9195'}
    }
  },
  roster: {tier: 1, name: 'Toyota Corolla S (E170)', price: 11500, years: [2014, 2019]},
  family: 'Toyota Corolla', gen: 'E170 S (2014-19)',
  engine: ['Toyota 2ZR-FE 1.8', 97], maker: 'toyota', engineCost: 900,
  swaps: ['mr291', 'k20'],
  sound: ['twincam', {rasp: 0.65, gain: 0.85}],
  cvt: {name: 'CVT (CVTi-S)', lo: 2.8, hi: 0.45, launch: 2400},
  safety: 'abs tcs',
  traffic: true, parked: true
});
// The stepped windshield as one pane for the cockpit
CARS.corolla16.cab3d = {parts: CARS.corolla16.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.05, 0.86, -0.8, 0.8, 0.99, 1.39]])};
