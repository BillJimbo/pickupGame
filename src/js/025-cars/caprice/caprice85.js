// The 1985 Caprice Classic sedan, the 1980-90 restyle of the downsized 1977 B-body: 5.39 m long, 1.915 wide, 1.43 high,
// 2.946 m (116 in) between the axles, 1.57 m track, P205/75R15 whitewalls on full wheel covers. The box at its boxiest:
// quad rectangular headlamps side by side beside a chrome egg-crate grille, a stand-up hood ornament, wraparound
// corner lamps, chrome bumpers with black rubber strips and end caps, flat slab sides with a bright bodyside molding,
// squared wheel openings, an upright framed four-door greenhouse under a vinyl roof with broad C-pillars, a flat deck
// and tall square tail lamps, the plate (and the fuel filler behind it) in the bumper
CARS.caprice85 = rosterCar('caprice85', {
  fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
  short: 'Caprice Classic', year: 1985, drive: 'rear', mass: 1650, r: 0.35, fd: 2.73, gears: [2.85, 2.02, 1.35, 1.0], rev: 2.85, gate: 'p4',
  hp: 150, hpRpm: 4000, peakTq: 325, tqPeak: 2400, idle: 600, redline: 4800, gaugeMax: 6000, wb: 2.95, front: 0.55, cyl: 8, inertia: 2.8,
  grip: [0.81, 0.81], eyeH: 1.14, eyeHor: 0.45, paint: '#7a1f24', lowFrac: 0.75, idleTq: 0.4, dragMul: 1.15,
  engine: '305 V8: 150 hp at 4,000 rpm, 325 Nm at 2,400 rpm', note: 'A 200-4R automatic, as they all were by then. A floor four-speed swap is possible',
  blurb: 'A 1985 Caprice Classic: the box. Landau vinyl roof, a lazy 305 and a ride like a waterbed. Every cop and cab company had one.',
  dims: {len: 5.39, wid: 1.915, hgt: 1.433},
  // Its real size: 5.39 m long, 1.915 wide, 1.433 high, axles 2.946 m apart (1.06 m overhang in front, 1.38 behind),
  // 1.567 m track in front and 1.542 behind, P205/75R15 tires (the rolling radius is kept at 0.35)
  shape: {track: 0.78, tw: 0.103, hub: '#c4c5c0', axles: [-1.475, 1.475], parts: parts(
    // The chrome bumper (a middle and two corners) with its black rubber strip, the rubber end caps filling back to the
    // fenders, the black air dam under it
    full('c', 2.46, 2.535, 0.6, 0.32, 0.55), sym('c', 2.4, 2.5, 0.6, 0.92, 0.32, 0.55), full('k', 2.535, 2.539, 0.6, 0.41, 0.46),
    sym('k', 2.32, 2.42, 0.92, 0.955, 0.35, 0.53), full('k', 2.34, 2.47, 0.85, 0.24, 0.31),
    // The face: the header and the corners in paint, the chrome egg-crate grille with the emblem in the middle, the quad
    // rectangular headlamps in a bright bezel, the corner lamps wrapping round onto the fenders
    nose(2.0, 2.44, 0.955, 0.55, 0.85), full('c', 2.44, 2.455, 0.42, 0.575, 0.8), full('k', 2.455, 2.46, 0.39, 0.6, 0.775),
    full('c', 2.46, 2.464, 0.39, 0.655, 0.665), full('c', 2.46, 2.464, 0.39, 0.71, 0.72), sym('c', 2.46, 2.464, 0.125, 0.135, 0.6, 0.775),
    full('c', 2.464, 2.468, 0.055, 0.655, 0.72),
    sym('c', 2.44, 2.444, 0.43, 0.82, 0.615, 0.77), sym('hl', 2.444, 2.45, 0.45, 0.615, 0.638, 0.745), sym('hl', 2.444, 2.45, 0.635, 0.8, 0.638, 0.745),
    sym('am', 2.34, 2.445, 0.82, 0.958, 0.615, 0.77),
    // The long flat hood over the front wheels to the cowl, the stand-up ornament, the fenders over the squared arches
    // with their bright lip moldings, the black wheel wells
    full('p', 1.9, 2.44, 0.955, 0.85, 0.865), full('p', 1.9, 2.34, 0.955, 0.27, 0.55), full('c', 2.3, 2.36, 0.012, 0.865, 0.92),
    full('p', 1.045, 1.905, 0.955, 0.78, 0.875), full('p', 1.9, 2.0, 0.955, 0.55, 0.85), full('p', 0.72, 1.045, 0.955, 0.27, 0.89), full('p', 0.72, 1.9, 0.86, 0.875, 0.89),
    full('k', 0.66, 0.78, 0.82, 0.89, 0.905),
    sym('p', 1.805, 1.905, 0.915, 0.955, 0.66, 0.78), sym('p', 1.045, 1.145, 0.915, 0.955, 0.66, 0.78),
    sym('c', 1.145, 1.805, 0.95, 0.96, 0.77, 0.78),
    full('k', 1.065, 1.885, 0.67, 0.3, 0.78),
    // The four doors to the belt, their seams and chrome handles, the bright rocker molding and the bodyside molding
    // with its black insert running the length of the car
    full('p', -1.045, 0.72, 0.955, 0.27, 0.9),
    sym('k', 0.69, 0.696, 0.955, 0.958, 0.33, 0.89), sym('k', -0.39, -0.384, 0.955, 0.958, 0.33, 0.9),
    sym('k', -1.22, -1.214, 0.955, 0.958, 0.33, 0.9),
    sym('c', -0.32, -0.18, 0.955, 0.962, 0.8, 0.825), sym('c', -1.15, -1.01, 0.955, 0.962, 0.8, 0.825),
    sym('c', -1.045, 1.045, 0.955, 0.962, 0.26, 0.32),
    sym('c', -1.045, 1.045, 0.955, 0.962, 0.575, 0.615), sym('ks', -1.045, 1.045, 0.962, 0.965, 0.585, 0.605),
    sym('c', 1.905, 2.34, 0.955, 0.962, 0.575, 0.615), sym('c', -2.74, -1.905, 0.955, 0.962, 0.575, 0.615),
    // The rear quarters over the squared arches (the rear opening lower, hiding the top of the tire), the wells, the
    // flat deck
    full('p', -1.905, -1.045, 0.955, 0.74, 0.91), full('k', -1.885, -1.065, 0.67, 0.3, 0.74),
    sym('p', -1.145, -1.045, 0.915, 0.955, 0.64, 0.74), sym('p', -1.905, -1.805, 0.915, 0.955, 0.64, 0.74),
    sym('c', -1.805, -1.145, 0.95, 0.96, 0.73, 0.74),
    full('p', -2.8, -1.905, 0.955, 0.27, 0.91), full('p', -2.78, -1.76, 0.9, 0.91, 0.925),
    // The rear panel: tall square tail lamps in chrome frames at the corners, with the reversing lamps low on
    // their inner edges, a bright panel between them
    sym('c', -2.805, -2.8, 0.46, 0.955, 0.58, 0.85), sym('tl', -2.81, -2.805, 0.48, 0.94, 0.6, 0.83),
    sym('w', -2.813, -2.805, 0.48, 0.6, 0.6, 0.69), full('tr', -2.803, -2.8, 0.46, 0.66, 0.8),
    // The rear bumper with its rubber strip and end caps, the plate in its middle, the pan under it and the tailpipe
    full('c', -2.855, -2.79, 0.6, 0.32, 0.55), sym('c', -2.83, -2.74, 0.6, 0.92, 0.32, 0.55), full('k', -2.857, -2.855, 0.6, 0.41, 0.46),
    sym('k', -2.74, -2.64, 0.92, 0.955, 0.35, 0.53),
    full('w', -2.861, -2.857, 0.155, 0.355, 0.505), full('k', -2.8, -2.66, 0.8, 0.24, 0.32),
    [['c', -2.82, -2.64, 0.48, 0.55, 0.21, 0.26]],
    // The driver's chrome mirror on the door
    [['c', 0.5, 0.62, -1.05, -0.955, 0.93, 1.01], ['c', 0.54, 0.58, -0.99, -0.9, 0.89, 0.93]],
    // The upright greenhouse, narrower than the body: the windshield in steps with bright A-pillars, the framed door
    // glass, the full vinyl roof with a bright drip molding along its edge, the black B-pillar
    full('g', -1.22, 0.72, 0.86, 0.9, 1.06), full('g', -1.22, 0.5, 0.82, 1.06, 1.22), full('g', -1.22, 0.29, 0.77, 1.22, 1.37),
    full('rk', -1.32, 0.33, 0.73, 1.37, 1.433), sym('c', -1.32, 0.33, 0.73, 0.738, 1.37, 1.385),
    sym('r', 0.64, 0.72, 0.84, 0.865, 0.9, 1.06), sym('r', 0.42, 0.5, 0.8, 0.825, 1.06, 1.22), sym('r', 0.21, 0.29, 0.75, 0.775, 1.22, 1.37),
    sym('rk', -0.46, -0.38, 0.845, 0.865, 0.9, 1.06), sym('rk', -0.46, -0.38, 0.805, 0.825, 1.06, 1.22), sym('rk', -0.46, -0.38, 0.755, 0.775, 1.22, 1.37),
    sym('c', -1.76, 0.72, 0.86, 0.875, 0.895, 0.905),
    // The broad vinyl C-pillars, upright at the rear door, round the rear window leaning back to the deck
    sym('rk', -1.78, -1.22, 0.64, 0.87, 0.9, 1.06), sym('rk', -1.62, -1.22, 0.62, 0.83, 1.06, 1.22), sym('rk', -1.46, -1.22, 0.6, 0.78, 1.22, 1.37),
    full('g', -1.76, -1.56, 0.64, 0.93, 1.08), full('g', -1.6, -1.42, 0.62, 1.08, 1.24), full('g', -1.46, -1.3, 0.6, 1.24, 1.37),
    sym('c', -1.79, -1.77, 0.64, 0.875, 0.91, 0.925))},
  // The tall, square dash of the 1980s B-body with its square gauge hood, the long hood ahead, upright pillars
  ix: {dash: '#3a2a26', trim: '#4a3530', hoodY: 0.6, long: true, wheel: 4, cluster: 'box', upright: true},
  // The smooth body: a long, flat-sided box with sharp edges, the shoulder level from the fender tips to the tail, a flat
  // hood and deck, the upright four-door greenhouse with its vinyl roof. Grille, lamps, moldings and seams are
  // patches; the chrome bumpers with their rubber strips, the hood ornament, the mirror and tailpipe are parts
  smooth: {
    W: 0.958, nose: [2.3, 2.45, 6], tail: [-2.66, -2.81, 6], arch: [[0.42, 0.36], [0.4, 0.34]], track: 0.78, bulge: 0.01,
    zs: [[-2.81, 0.88], [-2.79, 0.91], [-2.3, 0.915], [-1.75, 0.915], [-1.6, 0.905], [0.72, 0.895], [0.8, 0.88], [1.2, 0.87],
      [2.2, 0.86], [2.4, 0.855], [2.45, 0.83]],                                                           // the shoulder: deck, belt, fender tops
    cr: [[-2.81, 0], [-2.7, 0.01], [-1.85, 0.01], [-1.76, 0], [0.72, 0], [0.8, 0.012], [2.35, 0.012], [2.45, 0]],   // crown of the deck and hood
    zb: [[-2.81, 0.3], [-2.75, 0.27], [-2.0, 0.26], [2.0, 0.26], [2.36, 0.27], [2.45, 0.52]],
    rt: [[-2.81, 0.03], [2.45, 0.03]], rb: 0.04,
    gh: {
      zr: [[-1.8, 0.915], [-1.76, 0.94], [-1.62, 1.1], [-1.46, 1.27], [-1.34, 1.39], [-1.2, 1.425], [-0.5, 1.433], [0.1, 1.43],
        [0.25, 1.39], [0.4, 1.24], [0.56, 1.07], [0.72, 0.9]],                                               // the greenhouse's top line
      Wb: [[-1.8, 0.84], [-1.3, 0.865], [0.5, 0.865], [0.72, 0.85]], Wt: [[-1.8, 0.66], [-1.3, 0.73], [-0.4, 0.745], [0.2, 0.74], [0.72, 0.7]],
      ws: [0.29, 0.26], rw: [-1.3, -1.33], side: [0.66, -1.22, 0, 0.92], pillars: [[-0.46, -0.38, 'trim']], edge: 3, mat: 'cloth'},
    decals: [
      ['side', -1.045, 1.045, 0.26, 0.32, 'chrome'], ['side', -2.74, 2.34, 0.575, 0.615, 'chrome', {off: 0.004}],   // rocker and bodyside moldings
      ['side', -2.74, 2.34, 0.585, 0.605, 'trim', {off: 0.006}],                                            // the molding's black insert
      ['side', 0.69, 0.696, 0.33, 0.89, 'seam'], ['side', -0.39, -0.384, 0.33, 0.9, 'seam'], ['side', -0.46, -0.454, 0.33, 0.9, 'seam'],
      ['side', -1.22, -1.214, 0.33, 0.9, 'seam'],                                                           // door shut lines
      ['side', -0.32, -0.18, 0.8, 0.825, 'chrome', {off: 0.005}], ['side', -1.15, -1.01, 0.8, 0.825, 'chrome', {off: 0.005}],   // handles
      ['side', 2.34, 2.45, 0.615, 0.77, 'amber'], ['side', -2.62, -2.5, 0.64, 0.69, 'red'],                 // corner lamps, side markers
      ['nose', -0.42, 0.42, 0.575, 0.8, 'chrome'], ['nose', -0.39, 0.39, 0.6, 0.775, 'trim', {off: 0.004}],  // the grille and its bars
      ['nose', -0.39, 0.39, 0.655, 0.665, 'chrome', {off: 0.005}], ['nose', -0.39, 0.39, 0.71, 0.72, 'chrome', {off: 0.005}],
      ['nose', 0.125, 0.135, 0.6, 0.775, 'chrome', {off: 0.005}], ['nose', 0.255, 0.265, 0.6, 0.775, 'chrome', {off: 0.005}],
      ['nose', -0.055, 0.055, 0.655, 0.72, 'chrome', {off: 0.006}],                                         // the emblem
      ['nose', 0.43, 0.82, 0.615, 0.77, 'chrome'], ['nose', 0.45, 0.615, 0.638, 0.745, 'lens', {lens: 1, off: 0.005}],
      ['nose', 0.635, 0.8, 0.638, 0.745, 'lens', {lens: 1, off: 0.005}], ['nose', 0.82, 1.0, 0.615, 0.77, 'amber'],   // quad lamps, corner lamps
      ['tail', 0.46, 0.96, 0.58, 0.85, 'chrome'], ['tail', 0.48, 0.94, 0.6, 0.83, 'red', {off: 0.004}],     // the tail lamps in their frames
      ['tail', 0.6, 0.94, 0.7, 0.708, 'dred', {off: 0.005}], ['tail', 0.6, 0.94, 0.76, 0.768, 'dred', {off: 0.005}],
      ['tail', 0.48, 0.6, 0.6, 0.69, 'clear', {off: 0.005}], ['tail', -0.46, 0.46, 0.66, 0.8, 'chrome'],
      ['top', 0.72, 2.36, 0.86, 0.866, 'seam'], ['top', 0.66, 0.78, -0.82, 0.82, 'trim'],                  // hood shut lines, the cowl
      ['top', -2.78, -1.8, 0.88, 0.886, 'seam'], ['top', -1.805, -1.797, -0.88, 0.88, 'seam']],             // the deck lid
    parts: [
      ['round', 2.46, 2.535, -0.6, 0.6, 0.32, 0.55, 'chrome', {rr: 0.02}], ['round', 2.4, 2.5, 0.6, 0.93, 0.32, 0.55, 'chrome', {rr: 0.02}],
      ['box', 2.535, 2.54, -0.6, 0.6, 0.41, 0.46, 'rubber'], ['round', 2.32, 2.42, 0.92, 0.958, 0.35, 0.53, 'rubber', {rr: 0.015}],
      ['box', 2.3, 2.36, -0.012, 0.012, 0.86, 0.92, 'chrome', {one: 1}],                                     // the hood ornament
      ['round', -2.855, -2.78, -0.6, 0.6, 0.32, 0.55, 'chrome', {rr: 0.02}], ['round', -2.83, -2.74, 0.6, 0.93, 0.32, 0.55, 'chrome', {rr: 0.02}],
      ['box', -2.86, -2.855, -0.6, 0.6, 0.41, 0.46, 'rubber'], ['round', -2.74, -2.64, 0.92, 0.958, 0.35, 0.53, 'rubber', {rr: 0.015}],
      ['box', -2.865, -2.86, -0.155, 0.155, 0.355, 0.505, 'plate'],
      ['round', 0.5, 0.62, -1.05, -0.93, 0.9, 0.98, 'chrome', {rr: 0.03, one: 1}],                          // the driver's mirror
      ['cyl', -2.82, -2.64, 0.48, 0.55, 0.21, 0.26, 'chrome', {axis: 'u', one: 1}]],                        // the tailpipe
    wheel: {style: 'cover', hub: '#c4c5c0'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.caprice85.cab3d = {parts: CARS.caprice85.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.22, 0.72, -0.86, 0.86, 0.9, 1.37]])};
