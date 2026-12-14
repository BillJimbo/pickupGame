// The 1958 Toyota Land Cruiser FJ25 soft top (the 20 series, 1955-60): the short-wheelbase utility that grew out of
// the Toyota Jeep BJ, the first Land Cruiser sold in America (from 1958). The F 3.9 overhead-valve inline six on a
// carburetor (105 hp at 3,200 rpm, 261 Nm at 2,000), a three-speed, four-wheel drive through a single-speed transfer
// case (no low range until the FJ40: first gear is all the crawl it has), leaf springs and solid axles at both ends,
// unassisted steering, 6.50-16 tires, about 1,350 kg. Its size: about 3.80 m long, 1.665 wide, 1.90 high with the top
// up, 2.285 m between the axles. The face: a narrow grille of horizontal slots between round headlamps, parking lamps
// under them, front fenders rounded over at the front and standing out beside the hood, an upright windshield in its
// painted frame with the wipers hanging from the top, steel half doors with canvas side curtains, a canvas top over
// bows, a tailgate, little round tail lamps and a plain bar bumper at each end
defineCar('lc25', {
  car: {
    fuel: 'carb',
    short: 'Land Cruiser FJ25', year: 1958, drive: 'awd', awdFront: 0.5, mass: 1350, r: 0.36, fd: 4.11,
    gears: [3.115, 1.772, 1.0], rev: 3.738, gate: 'h3',
    hp: 105, hpRpm: 3200, peakTq: 261, tqPeak: 2000, idle: 600, redline: 3800, gaugeMax: 5000, wb: 2.285, front: 0.56, cyl: 6, inertia: 3.6,
    grip: [0.72, 0.72], eyeH: 1.5, eyeHor: 0.47, paint: '#56624f', lowFrac: 0.8, idleTq: 0.42, cgH: 0.74, dragMul: 1.8,
    travel: [0.14, 0.19], bodyRoll: 0.12, leafHop: true, heavySteer: true, offGrip: 0.86, offDrag: 0.3, snowBase: 0.5, wetGrip: 0.7, wade: 0.6,
    engine: 'F 3.9 OHV inline six, carbureted: 105 hp at 3,200 rpm, 261 Nm at 2,000 rpm', note: 'Four-wheel drive and a three-speed, but no low range: first gear is the crawler. A canvas top and not much else',
    blurb: 'A 1958 Toyota Land Cruiser FJ25: the 20 series soft top that brought Toyota to America, the big F six, a three-speed, four-wheel drive, half doors and canvas. Older than the FJ40 and just as stubborn.',
    dims: {len: 3.795, wid: 1.665, hgt: 1.9},
    // Its size: about 3.80 m long, 1.665 wide over the fenders, 1.90 high, axles 2.285 m apart (0.85 m front and
    // 0.66 m rear overhang), 6.50-16 tires
    shape: {track: 0.69, tw: 0.085, hub: '#59644f', axles: [-1.1425, 1.1425], parts: parts(
      // The plain bar bumper on its frame horns, the front plate on it
      full('k', 1.9, 1.99, 0.45, 0.45, 0.6), sym('k', 1.9, 1.985, 0.45, 0.8, 0.45, 0.6), sym('k', 1.7, 1.9, 0.38, 0.46, 0.42, 0.5),
      full('w', 1.99, 1.995, 0.15, 0.47, 0.58),
      // The face between the fenders: the apron, the narrow grille shell with its horizontal slots, the round
      // headlamps in chrome rings at its corners, the parking lamps under them, a plain badge on the hood's lip
      full('p', 1.82, 1.86, 0.52, 0.56, 0.68), full('p', 1.82, 1.86, 0.52, 0.68, 1.08),
      full('k', 1.86, 1.864, 0.28, 0.72, 1.04),
      full('p', 1.864, 1.868, 0.28, 0.76, 0.78), full('p', 1.864, 1.868, 0.28, 0.82, 0.84), full('p', 1.864, 1.868, 0.28, 0.88, 0.9),
      full('p', 1.864, 1.868, 0.28, 0.94, 0.96), full('p', 1.864, 1.868, 0.28, 1.0, 1.02), full('k', 1.864, 1.868, 0.004, 0.72, 1.04),
      sym('c', 1.86, 1.87, 0.33, 0.51, 0.87, 1.05), sym('hl', 1.87, 1.877, 0.345, 0.495, 0.885, 1.035),
      sym('am', 1.86, 1.874, 0.385, 0.455, 0.74, 0.8), full('c', 1.86, 1.866, 0.07, 1.08, 1.1),
      // The front fenders standing out beside the hood, rounded over at the front, the open arch with rounded top
      // corners and the black well behind it
      sym('p', 1.6, 1.84, 0.52, 0.8325, 0.6, 0.97), sym('p', 1.6, 1.81, 0.52, 0.8325, 0.97, 1.0), sym('p', 1.6, 1.75, 0.52, 0.8325, 1.0, 1.03),
      sym('p', 1.75, 1.84, 0.52, 0.8325, 0.56, 0.6), sym('p', 0.64, 1.6, 0.52, 0.8325, 0.86, 1.03),
      sym('p', 1.535, 1.6, 0.52, 0.8325, 0.8, 0.86), sym('p', 0.685, 0.75, 0.52, 0.8325, 0.8, 0.86),
      sym('p', 0.6, 0.685, 0.52, 0.8325, 0.52, 0.86), full('k', 0.69, 1.6, 0.6, 0.5, 0.86),
      // The narrow hood rising a little to the cowl, its shut line; the cowl
      full('p', 1.25, 1.86, 0.52, 1.0, 1.1), full('p', 0.62, 1.25, 0.52, 1.0, 1.12), full('k', 0.615, 0.62, 0.52, 1.0, 1.125),
      full('p', 0.5, 0.62, 0.8, 0.52, 1.16),
      // The steel half doors on exposed hinges, their shut lines and handles, the black step under them
      full('p', -0.4, 0.5, 0.8, 0.52, 1.16), sym('k', 0.495, 0.5, 0.8, 0.805, 0.54, 1.15), sym('k', -0.405, -0.4, 0.8, 0.805, 0.54, 1.15),
      sym('p', 0.46, 0.52, 0.8, 0.816, 1.0, 1.06), sym('p', 0.46, 0.52, 0.8, 0.816, 0.64, 0.7),
      sym('ks', -0.3, -0.2, 0.8, 0.808, 1.05, 1.08), full('k', -0.68, 0.6, 0.78, 0.46, 0.52),
      // The rear tub over the rear arches, the black wells
      full('p', -1.785, -0.4, 0.8, 0.86, 1.16), full('p', -0.69, -0.4, 0.8, 0.52, 0.86), full('p', -1.785, -1.595, 0.8, 0.52, 0.86),
      sym('p', -0.75, -0.69, 0.6, 0.8, 0.8, 0.86), sym('p', -1.595, -1.535, 0.6, 0.8, 0.8, 0.86),
      full('k', -1.585, -0.7, 0.6, 0.5, 0.86), sym('p', -1.62, -0.665, 0.8, 0.812, 0.86, 0.89),           // (the rolled lip over the rear arch)
      // The tail: the tailgate's shut lines and its chain hooks, the little round tail lamps, the bar bumper on the
      // frame ends, the plate on the left, the tailpipe under the right corner
      full('k', -1.79, -1.785, 0.65, 1.12, 1.13), sym('k', -1.79, -1.785, 0.645, 0.65, 0.56, 1.13), sym('c', -1.795, -1.785, 0.6, 0.63, 1.08, 1.13),
      sym('tl', -1.797, -1.785, 0.68, 0.76, 0.8, 0.88), sym('tr', -1.795, -1.785, 0.69, 0.75, 0.7, 0.75),
      full('k', -1.805, -1.785, 0.78, 0.45, 0.56), [['w', -1.792, -1.787, -0.5, -0.2, 0.62, 0.76], ['c', -1.8, -1.6, 0.42, 0.48, 0.34, 0.4]],
      // The upright windshield in its painted frame, the wipers hanging from the top of it, the mirrors on the frame
      full('g', -0.4, 0.52, 0.76, 1.16, 1.42), full('g', -0.4, 0.5, 0.76, 1.42, 1.66),
      sym('p', 0.47, 0.54, 0.76, 0.8, 1.16, 1.72), full('p', 0.46, 0.53, 0.8, 1.66, 1.72),
      sym('k', 0.525, 0.54, 0.14, 0.17, 1.4, 1.66),
      sym('k', 0.47, 0.51, 0.8, 0.88, 1.42, 1.45), sym('c', 0.46, 0.5, 0.87, 0.94, 1.38, 1.49),
      // The canvas top over its bows: the roof, the side curtains with their windows (the door's and the rear one),
      // the back curtain with its window
      full('rk', -1.785, 0.46, 0.795, 1.84, 1.9), full('rk', 0.4, 0.47, 0.79, 1.72, 1.84),
      sym('rk', -1.785, 0.46, 0.765, 0.8, 1.16, 1.3), sym('rk', -1.785, 0.46, 0.765, 0.8, 1.62, 1.84),
      sym('rk', 0.35, 0.46, 0.765, 0.8, 1.3, 1.62), sym('rk', -0.7, -0.25, 0.765, 0.8, 1.3, 1.62), sym('rk', -1.785, -1.4, 0.765, 0.8, 1.3, 1.62),
      full('g', -1.4, -0.7, 0.77, 1.3, 1.62),
      full('rk', -1.785, -1.76, 0.795, 1.16, 1.84), full('g', -1.79, -1.785, 0.42, 1.36, 1.64),
      // Underneath: the axles' differentials and the leaf springs
      full('k', 1.06, 1.22, 0.16, 0.24, 0.44), full('k', -1.22, -1.06, 0.16, 0.24, 0.46), sym('k', 0.6, 1.7, 0.4, 0.48, 0.44, 0.5), sym('k', -1.7, -0.6, 0.4, 0.48, 0.44, 0.5))},
    ix: {dash: '#4a5245', trim: '#3a3a36', hoodY: 0.66, wheel: 4, cluster: 'box', upright: true},
    // The smooth body: a box with crisp edges. Front fenders standing out beside the narrow hood (the fender step),
    // rounding down at the front, the tub a little narrower behind them, a flat nose and tail, upright walls; the
    // greenhouse is the canvas top, its front the upright windshield in a painted frame, its sides the curtains with
    // two windows, an upright back with a small window. Grille, lamps, bumpers, hinges, mirrors, wipers and the plate
    // are parts; seams and handles decals; plain dark steel wheels
    smooth: {
      W: 0.8325, nose: [1.82, 1.86, 7], tail: [-1.74, -1.785, 10], arch: [0.46, 0.4], track: 0.69,
      wv: [[-1.785, 0.961], [0.55, 0.961], [0.64, 1.0], [1.86, 1.0]],
      zs: [[-1.785, 1.16], [0.55, 1.16], [0.62, 1.12], [1.25, 1.11], [1.86, 1.1]],
      fender: {z: [[0.6, 1.03], [1.6, 1.03], [1.72, 1.01], [1.8, 0.97], [1.86, 0.9]], in: [[0.55, 0], [0.64, 0.312], [1.86, 0.312]]},
      zb: [[-1.785, 0.52], [1.5, 0.52], [1.62, 0.58], [1.86, 0.58]],
      cr: 0.005, rt: 0.025, rb: 0.03, bulge: 0.006,
      gh: {
        zr: [[-1.775, 1.86], [-1.72, 1.9], [0.32, 1.9], [0.43, 1.86], [0.47, 1.72], [0.49, 1.5], [0.52, 1.16]],
        Wb: [[-1.775, 0.775], [-1.7, 0.79], [0.52, 0.79]], Wt: [[-1.775, 0.76], [-1.7, 0.78], [0.52, 0.78]],
        ws: [0.462, 0.45], side: [0.35, -1.4, 0, 1.3], pillars: [[-0.7, -0.25, 'cloth']], mat: 'cloth', belt: 0.62,
        back: {win: [1.36, 1.64], inset: 0.36}},
      decals: [
        ['side', 0.495, 0.503, 0.54, 1.15, 'seam'], ['side', -0.408, -0.4, 0.54, 1.15, 'seam'],                     // door shut lines
        ['side', -0.3, -0.2, 1.05, 1.08, 'chrome', {off: 0.005}],                                                   // the handles
        ['side', -1.785, 0.6, 0.98, 0.99, 'seam'],                                                                  // the crease along the tub
        ['top', 0.62, 0.628, -0.52, 0.52, 'seam'], ['top', 0.5, 0.62, -0.79, 0.79, 'paint2']],                      // hood shut line, the cowl
      // (the flat nose and tail take their grille, lamps and plate as thin parts: a decal there would be smeared)
      parts: [
        ['box', 1.856, 1.862, -0.28, 0.28, 0.72, 1.04, 'trim'],                                                     // the grille's slots and bars
        ['box', 1.862, 1.866, -0.28, 0.28, 0.76, 0.78, 'paint'], ['box', 1.862, 1.866, -0.28, 0.28, 0.82, 0.84, 'paint'], ['box', 1.862, 1.866, -0.28, 0.28, 0.88, 0.9, 'paint'],
        ['box', 1.862, 1.866, -0.28, 0.28, 0.94, 0.96, 'paint'], ['box', 1.862, 1.866, -0.28, 0.28, 1.0, 1.02, 'paint'],
        ['box', 1.856, 1.866, -0.07, 0.07, 1.08, 1.1, 'chrome'],                                                    // the badge
        ['cyl', 1.85, 1.87, 0.33, 0.51, 0.87, 1.05, 'chrome'], ['cyl', 1.86, 1.877, 0.345, 0.495, 0.885, 1.035, 'lens', {lens: 1}],   // headlamps
        ['cyl', 1.85, 1.874, 0.385, 0.455, 0.74, 0.8, 'amber'],                                                     // parking lamps
        ['box', 1.85, 1.862, -0.8, 0.8, 0.56, 0.72, 'paint'],                                                       // the apron under the grille
        ['box', 1.9, 1.99, -0.8, 0.8, 0.45, 0.6, 'black'], ['box', 1.7, 1.9, 0.38, 0.46, 0.42, 0.5, 'under'],        // the bumper on its frame horns
        ['box', 1.99, 1.996, -0.15, 0.15, 0.47, 0.58, 'plate'],
        ['box', 0.46, 0.52, 0.795, 0.816, 1.0, 1.06, 'paint'], ['box', 0.46, 0.52, 0.795, 0.816, 0.64, 0.7, 'paint'],   // the door hinges
        ['box', 0.47, 0.54, 0.62, 0.8, 1.16, 1.72, 'paint'], ['box', 0.455, 0.53, -0.8, 0.8, 1.66, 1.74, 'paint'],      // the windshield frame
        ['box', 0.525, 0.545, 0.14, 0.17, 1.4, 1.66, 'trim'],                                                       // the wipers
        ['box', 0.47, 0.51, 0.8, 0.88, 1.42, 1.45, 'trim'], ['round', 0.46, 0.5, 0.87, 0.94, 1.38, 1.49, 'chrome', {rr: 0.02}],   // mirrors
        ['box', -1.794, -1.776, -0.65, 0.65, 1.115, 1.13, 'seam'], ['box', -1.792, -1.776, 0.6, 0.63, 1.08, 1.13, 'chrome'],     // the tailgate
        ['cyl', -1.797, -1.776, 0.68, 0.76, 0.8, 0.88, 'red'], ['cyl', -1.795, -1.776, 0.69, 0.75, 0.7, 0.75, 'dred'],   // tail lamps, reflectors
        ['box', -1.775, 0.46, 0.78, 0.796, 1.16, 1.3, 'cloth'],                                                     // the side curtains under their windows
        ['round', -1.62, -0.665, 0.79, 0.812, 0.86, 0.89, 'paint', {rr: 0.01}],                                      // the lip over the rear arch
        ['box', -1.805, -1.776, -0.78, 0.78, 0.45, 0.56, 'black'], ['box', -1.792, -1.776, -0.5, -0.2, 0.62, 0.76, 'plate'],
        ['cyl', -1.8, -1.6, 0.42, 0.48, 0.34, 0.4, 'chrome', {one: 1}],                                             // the tailpipe
        ['box', 1.06, 1.22, -0.16, 0.16, 0.24, 0.44, 'under'], ['box', -1.22, -1.06, -0.16, 0.16, 0.24, 0.46, 'under']],   // differentials
      wheel: {style: 'steel', hub: '#59644f'}
    }
  },
  roster: {tier: 2, name: 'Toyota Land Cruiser FJ25', price: 16000, years: [1955, 1960]},
  family: 'Toyota Land Cruiser', gen: 'FJ25 (1955-60)',
  engine: ['Toyota F 3.9 six', 300], maker: 'toyota', engineCost: 1300,
  swaps: ['lc40', 'lc55', 'billtruck', 'caprice85'],
  sound: ['i6', {pk1: [100, 8], lope: 0.12, tick: 0.04, rasp: 0.2, gain: 1.05, whistle: 0}],
  suv: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.lc25.cab3d = {parts: CARS.lc25.shape.parts.filter(p => p[0] !== 'g' || p[1] < -0.45).concat([['g', -0.4, 0.52, -0.76, 0.76, 1.16, 1.66]])};
