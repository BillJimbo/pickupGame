// The 1963 1/2 Ford Galaxie 500 XL fastback: the sloped "Sports Hardtop" roof Ford built mid-year for NASCAR, buckets
// and a console, the 390 FE "Thunderbird Special" four-barrel V8 (300 hp gross, 579 Nm) and three on the tree (the
// Borg-Warner T-10 four-speed and Cruise-O-Matic optional; ALT_MANUAL in 040 has a modern six-speed swap). 5.33 m long, 2.03 wide, 1.41 high, axles 3.02 m apart, 7.50-14 bias-ply tires.
// Bill can fit the 427 FE "R-code" with two four-barrels, the engine that won Daytona in 1963.
// The 1963 look: quad round headlamps in pairs at the ends of a full-width grille of fine bright bars, the hood's front
// edge in chrome over it, the parking lamps in the straight chrome bumper; long slab sides with a bright molding on the
// shoulder crease from the headlamps to the tail, the XL's brushed spear on the rear quarters, bright rocker moldings;
// pillarless door and quarter glass under the fastback roof sloping in one long line to the deck between thin sail
// panels; little fins capping the quarters and one big round tail lamp each side with the reversing lamp in its middle
CARS.galaxie63 = rosterCar('galaxie63', {
  fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
  short: 'Galaxie', year: 1963, drive: 'rear', mass: 1760, r: 0.353, fd: 3.5, gears: [2.42, 1.61, 1.0], rev: 2.33, gate: 'col3', manualName: 'three-speed manual (on the column)',
  hp: 300, hpRpm: 4600, peakTq: 579, tqPeak: 2800, idle: 600, redline: 5000, gaugeMax: 6000, wb: 3.02, front: 0.56, cyl: 8, inertia: 3,
  grip: [0.737, 0.737], eyeH: 1.14, eyeHor: 0.45, paint: '#a3202a', lowFrac: 0.75, idleTq: 0.38, dragMul: 1.15,
  engine: '390 FE V8 (Thunderbird Special, four-barrel): 300 hp at 4,600 rpm, 579 Nm at 2,800 rpm (gross)', note: 'A full-size Ford with a big FE and three on the tree: first and reverse toward you, second and third away. Long, soft, and quicker than it has any right to be. Brake early',
  blurb: 'A 1963½ Galaxie 500 XL fastback: the sloped hardtop roof Ford built for NASCAR, red buckets, a 390 V8 and a three-speed shifted on the column.',
  dims: {len: 5.331, wid: 2.032, hgt: 1.41},
  // Its real size: 5.331 m (209.9 in) long, 2.032 (80.0 in) wide, 1.41 high, axles 3.023 m (119 in) apart (0.96 m
  // overhang in front, 1.35 behind), 1.549 m track in front and 1.524 behind, 7.50-14 tires on full wheel covers
  shape: {track: 0.78, tw: 0.11, hub: '#d8d8d2', axles: [-1.51, 1.51], parts: parts(
    // The straight chrome bumper (a middle and two corners wrapping back toward the wheels) with the parking lamps set
    // in it, and the dark pan under it
    full('c', 2.39, 2.47, 0.62, 0.28, 0.5), sym('c', 2.3, 2.44, 0.62, 0.99, 0.28, 0.5), sym('c', 2.06, 2.3, 0.96, 1.01, 0.3, 0.48),
    sym('am', 2.44, 2.446, 0.7, 0.88, 0.37, 0.43), full('k', 2.22, 2.4, 0.86, 0.22, 0.28),
    // The face: the full-width grille of fine bright bars, the quad headlamps in pairs in their chrome bezels at its ends,
    // the crest in the middle, the hood's chrome front edge over it all and the fender tips at the corners
    nose(1.95, 2.38, 1.0, 0.5, 0.78, 0.56), full('k', 2.38, 2.39, 0.57, 0.53, 0.74),
    full('c', 2.39, 2.393, 0.57, 0.565, 0.575), full('c', 2.39, 2.393, 0.57, 0.62, 0.63), full('c', 2.39, 2.393, 0.57, 0.675, 0.685),
    full('c', 2.39, 2.397, 0.06, 0.6, 0.66),
    sym('c', 2.38, 2.392, 0.57, 0.975, 0.555, 0.75),
    sym('hl', 2.39, 2.4, 0.6, 0.745, 0.58, 0.725), sym('hl', 2.39, 2.4, 0.8, 0.945, 0.58, 0.725),
    full('c', 2.36, 2.405, 1.0, 0.75, 0.78), sym('p', 2.38, 2.41, 0.975, 1.0, 0.5, 0.75),
    // The long flat hood to the cowl, the fenders over the open arches, the black wheel wells
    full('p', 1.93, 2.36, 1.0, 0.78, 0.82), full('p', 1.95, 2.3, 1.0, 0.27, 0.5),
    full('p', 1.09, 1.93, 1.0, 0.76, 0.85), full('p', 0.5, 1.09, 1.0, 0.27, 0.87), full('p', 0.52, 2.0, 0.92, 0.85, 0.865),
    full('k', 0.44, 0.56, 0.88, 0.87, 0.89),
    sym('p', 1.85, 1.93, 0.96, 1.0, 0.6, 0.76), sym('p', 1.09, 1.17, 0.96, 1.0, 0.6, 0.76),
    full('k', 1.1, 1.92, 0.66, 0.3, 0.76),
    // The long hardtop door, its seams and chrome push-button handle, the bright rocker molding, the shoulder molding
    // running from the headlamps to the tail and the XL badge on the front fender
    full('p', -1.09, 0.5, 1.016, 0.27, 0.88),
    sym('k', 0.47, 0.476, 1.016, 1.02, 0.34, 0.87), sym('k', -0.966, -0.96, 1.016, 1.02, 0.34, 0.88),
    sym('c', -0.9, -0.76, 1.016, 1.024, 0.8, 0.825),
    sym('c', -1.09, 1.09, 0.99, 1.022, 0.27, 0.33), sym('c', -2.78, 2.38, 0.995, 1.022, 0.772, 0.787),
    sym('c', 1.98, 2.2, 1.0, 1.006, 0.62, 0.65),
    // The rear quarters over the open arches, the wells, the XL's brushed spear, the deck lid between the little fins
    full('p', -1.93, -1.09, 1.008, 0.76, 0.9), full('k', -1.92, -1.1, 0.66, 0.3, 0.76),
    sym('p', -1.17, -1.09, 0.96, 1.008, 0.6, 0.76), sym('p', -1.93, -1.85, 0.96, 1.008, 0.6, 0.76),
    full('p', -2.8, -1.93, 1.008, 0.27, 0.9), full('p', -2.8, -1.95, 0.9, 0.9, 0.925), sym('p', -2.82, -1.6, 0.9, 1.008, 0.9, 0.935),
    sym('c', -2.75, -1.98, 1.008, 1.013, 0.6, 0.68), sym('k', -2.74, -2.0, 1.013, 1.015, 0.625, 0.632), sym('k', -2.74, -2.0, 1.013, 1.015, 0.648, 0.655),
    // The rear panel: the big round tail lamps in their dark rings with the reversing lamps in their middles, the
    // brushed panel between them and the plate in it
    sym('tr', -2.805, -2.8, 0.6, 0.86, 0.6, 0.84), sym('tl', -2.809, -2.8, 0.635, 0.825, 0.615, 0.825), sym('tl', -2.809, -2.8, 0.665, 0.795, 0.6, 0.84),
    sym('w', -2.812, -2.8, 0.71, 0.75, 0.7, 0.74),
    full('c', -2.803, -2.8, 0.6, 0.54, 0.8), full('w', -2.808, -2.8, 0.155, 0.56, 0.71),
    // The heavy rear bumper, the pan under it and the twin tailpipes
    full('c', -2.86, -2.79, 0.62, 0.28, 0.52), sym('c', -2.84, -2.74, 0.62, 0.99, 0.28, 0.52), sym('c', -2.76, -2.5, 0.96, 1.012, 0.3, 0.5),
    full('k', -2.82, -2.66, 0.86, 0.22, 0.28), sym('c', -2.88, -2.7, 0.42, 0.5, 0.2, 0.26),
    // The driver's chrome mirror on the door
    [['c', 0.32, 0.44, -1.1, -1.008, 0.93, 1.0], ['c', 0.36, 0.4, -1.02, -0.98, 0.87, 0.93]],
    // The greenhouse, much narrower than the body: the windshield raked back in steps between paint A-pillars, the
    // pillarless door glass, the roof, the bright window sill
    full('g', -0.96, 0.52, 0.88, 0.9, 1.04), full('g', -0.96, 0.3, 0.84, 1.04, 1.2), full('g', -0.96, 0.08, 0.8, 1.2, 1.34),
    full('r', -1.02, 0.12, 0.76, 1.34, 1.41),
    sym('r', 0.44, 0.52, 0.86, 0.885, 0.9, 1.04), sym('r', 0.22, 0.3, 0.82, 0.845, 1.04, 1.2), sym('r', 0.0, 0.08, 0.78, 0.805, 1.2, 1.34),
    sym('c', -2.0, 0.5, 0.88, 0.895, 0.895, 0.905),
    // The fastback: the quarter glass ending in a sloping edge, the thin sail panels running down to the deck and the
    // big rear window between them, all falling in steps
    full('g', -1.45, -0.96, 0.86, 0.9, 1.08), full('g', -1.25, -0.96, 0.82, 1.08, 1.24),
    sym('r', -2.02, -1.45, 0.66, 0.86, 0.9, 1.08), sym('r', -1.64, -1.25, 0.66, 0.82, 1.08, 1.24), sym('r', -1.3, -1.02, 0.68, 0.78, 1.24, 1.34),
    full('g', -2.0, -1.6, 0.66, 0.9, 1.08), full('g', -1.64, -1.28, 0.66, 1.08, 1.24), full('g', -1.3, -1.0, 0.68, 1.24, 1.36))},
  // Red bucket seats and a console: the long, flat-topped dash with the horizontal speedometer in a square hood, the
  // long hood ahead
  ix: {dash: '#3a1517', trim: '#8a2a2a', hoodY: 0.6, long: true, wheel: 4, cluster: 'box'},
  // The smooth body: long, low and slab-sided, a crisp shoulder running flat from the fender tips to the finned tail,
  // a flat hood and deck, and the narrow fastback greenhouse sloping in one long line from the header to the deck.
  // Grille, quad lamps, the round tail lamps, moldings and seams are patches; the chrome bumpers, the parking lamps,
  // the mirror, the fins and the tailpipes are parts; full chrome wheel covers
  smooth: {
    W: 1.012, nose: [2.22, 2.41, 4.5], tail: [-2.6, -2.82, 5], arch: [0.42, 0.35], track: 0.78, bulge: 0.02,
    zs: [[-2.82, 0.88], [-2.76, 0.92], [-2.2, 0.925], [-1.9, 0.92], [-1.4, 0.905], [-1.0, 0.895], [0.5, 0.885], [0.62, 0.865], [1.2, 0.855],
      [2.0, 0.845], [2.3, 0.835], [2.41, 0.8]],                                                            // the shoulder: deck, belt, fender tops
    cr: [[-2.82, 0], [-2.7, 0.008], [-2.06, 0.008], [-1.98, 0], [0.5, 0], [0.62, 0.014], [2.25, 0.014], [2.41, 0]],   // crown of the deck and hood
    zb: [[-2.82, 0.3], [-2.76, 0.27], [-2.0, 0.27], [2.0, 0.27], [2.3, 0.3], [2.41, 0.5]],
    rt: [[-2.82, 0.035], [-1.9, 0.03], [0.5, 0.03], [2.41, 0.035]], rb: 0.05,
    gh: {
      zr: [[-2.04, 0.925], [-1.98, 0.95], [-1.75, 1.04], [-1.5, 1.15], [-1.25, 1.26], [-1.0, 1.35], [-0.75, 1.395], [-0.4, 1.41], [-0.05, 1.4],
        [0.1, 1.36], [0.25, 1.24], [0.4, 1.08], [0.52, 0.9]],                                               // the fastback's long top line
      Wb: [[-2.04, 0.8], [-1.5, 0.86], [-0.9, 0.88], [0.3, 0.88], [0.52, 0.86]], Wt: [[-2.04, 0.6], [-1.5, 0.68], [-0.9, 0.74], [-0.2, 0.75], [0.52, 0.7]],
      ws: [0.13, 0.1], rw: [-0.98, -1.01], side: [0.46, -1.46, 1.15, 0.92], pillars: [[-0.975, -0.955, 'chrome']], edge: 2},
    decals: [
      ['side', -2.78, 2.38, 0.772, 0.787, 'chrome', {off: 0.004}],                                         // the shoulder molding
      ['side', -1.09, 1.09, 0.27, 0.33, 'chrome'], ['side', -2.75, -1.98, 0.6, 0.68, 'chrome'],            // rocker molding, the XL spear
      ['side', -2.74, -2.0, 0.625, 0.632, 'trim', {off: 0.004}], ['side', -2.74, -2.0, 0.648, 0.655, 'trim', {off: 0.004}],
      ['side', 0.47, 0.476, 0.34, 0.87, 'seam'], ['side', -0.966, -0.96, 0.34, 0.88, 'seam'],               // door shut lines
      ['side', -0.9, -0.76, 0.8, 0.825, 'chrome', {off: 0.005}], ['side', 1.98, 2.2, 0.62, 0.65, 'chrome'],   // door handle, fender badge
      ['nose', -0.57, 0.57, 0.53, 0.74, 'trim'], ['nose', -0.57, 0.57, 0.565, 0.575, 'chrome', {off: 0.004}],
      ['nose', -0.57, 0.57, 0.62, 0.63, 'chrome', {off: 0.004}], ['nose', -0.57, 0.57, 0.675, 0.685, 'chrome', {off: 0.004}],   // the grille's bars
      ['nose', 0.57, 0.975, 0.555, 0.75, 'chrome'], ['nose', -1.0, 1.0, 0.75, 0.78, 'chrome'],             // lamp bezels, the hood's edge
      ['nose', 0.6, 0.745, 0.58, 0.725, 'lens', {lens: 1, off: 0.006}], ['nose', 0.8, 0.945, 0.58, 0.725, 'lens', {lens: 1, off: 0.006}],   // quad headlamps
      ['nose', -0.06, 0.06, 0.6, 0.66, 'chrome', {off: 0.006}],                                            // the crest
      ['tail', -0.6, 0.6, 0.54, 0.8, 'chrome'], ['tail', -0.155, 0.155, 0.56, 0.71, 'plate', {off: 0.005}],   // the brushed panel, the plate
      ['tail', 0.6, 0.86, 0.6, 0.84, 'dred', {off: 0.004}], ['tail', 0.635, 0.825, 0.615, 0.825, 'red', {off: 0.006}],
      ['tail', 0.665, 0.795, 0.6, 0.84, 'red', {off: 0.006}], ['tail', 0.71, 0.75, 0.7, 0.74, 'clear', {off: 0.008}],   // the round tail lamps
      ['top', 0.5, 2.3, 0.9, 0.906, 'seam'], ['top', 0.44, 0.56, -0.86, 0.86, 'trim'],                     // hood shut lines, the cowl
      ['top', -2.76, -2.04, 0.86, 0.866, 'seam'], ['top', -2.045, -2.037, -0.86, 0.86, 'seam']],           // the deck lid
    parts: [
      ['round', 2.39, 2.47, -0.62, 0.62, 0.28, 0.5, 'chrome', {rr: 0.03}], ['round', 2.3, 2.44, 0.62, 0.99, 0.28, 0.5, 'chrome', {rr: 0.03}],
      ['round', 2.06, 2.32, 0.95, 1.01, 0.3, 0.48, 'chrome', {rr: 0.02}], ['box', 2.44, 2.446, 0.7, 0.88, 0.37, 0.43, 'amber'],   // front bumper, parking lamps
      ['round', -2.86, -2.78, -0.62, 0.62, 0.28, 0.52, 'chrome', {rr: 0.03}], ['round', -2.84, -2.72, 0.62, 0.99, 0.28, 0.52, 'chrome', {rr: 0.03}],
      ['round', -2.76, -2.5, 0.95, 1.012, 0.3, 0.5, 'chrome', {rr: 0.02}],                                // rear bumper
      ['round', -2.82, -1.6, 0.9, 1.008, 0.88, 0.94, 'paint', {rr: 0.02}],                                 // the little fins capping the quarters
      ['round', 0.32, 0.44, -1.1, -1.0, 0.93, 1.0, 'chrome', {rr: 0.03, one: 1}], ['box', 0.36, 0.4, -1.02, -0.97, 0.86, 0.94, 'chrome', {one: 1}],   // the driver's mirror and its stalk
      ['cyl', -2.88, -2.7, 0.42, 0.5, 0.2, 0.26, 'chrome', {axis: 'u'}]],                                  // twin tailpipes
    wheel: {style: 'cover', hub: '#d8d8d2'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.galaxie63.cab3d = {parts: CARS.galaxie63.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.96, 0.52, -0.88, 0.88, 0.9, 1.34]])};
