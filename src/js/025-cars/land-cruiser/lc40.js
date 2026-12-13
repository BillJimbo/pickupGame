// The 1978 Toyota Land Cruiser FJ40 hardtop (the 40 series, 1960-84): the 2F 4.2 overhead-valve inline six on a
// two-barrel carburetor (135 hp at 3,600 rpm, 285 Nm at 1,800, gross), the H41 four-speed the US got from 1975, a
// part-time transfer case with a 1.99 low range on the special-ability key (2H, 4H, 4L), 3.70 axles, leaf springs and
// solid axles at both ends, unassisted steering, 7.00-15 tires on steel wheels. 1,580 kg. Its real size: 3.84 m long,
// 1.665 wide, 1.95 high with the hardtop, 2.285 m between the axles, about 1.40 m front and 1.35 m rear track. The flat
// face: a white grille panel with vertical slots, round headlamps in chrome rings at its ends, amber signals under
// them, flat-topped front fenders standing out beside a narrow hood, cowl vents ahead of the doors, exposed door hinges,
// an upright windshield in a painted frame, the white hardtop with sliding side glass and the wrapped rear corner
// windows over two barn doors, little tail lamps low on the corners and bumperettes either side of the doors
defineCar('lc40', {
  car: {
    fuel: 'carb',
    short: 'Land Cruiser FJ40', year: 1978, drive: 'rear', partTime: true, lowRange: 1.992, mass: 1580, r: 0.36, fd: 3.7,
    gears: [4.925, 2.643, 1.519, 1.0], rev: 4.925, gate: 'p4',
    hp: 135, hpRpm: 3600, peakTq: 285, tqPeak: 1800, idle: 650, redline: 4000, gaugeMax: 5000, wb: 2.285, front: 0.55, cyl: 6, inertia: 3.4,
    grip: [0.76, 0.76], eyeH: 1.55, eyeHor: 0.47, paint: '#9a2b22', lowFrac: 0.8, idleTq: 0.4, cgH: 0.78, dragMul: 1.7,
    travel: [0.15, 0.2], bodyRoll: 0.12, leafHop: true, heavySteer: true, offGrip: 0.86, offDrag: 0.3, snowBase: 0.5, wetGrip: 0.72, wade: 0.7,
    engine: '2F 4.2 OHV inline six, two-barrel carburetor: 135 hp at 3,600 rpm, 285 Nm at 1,800 rpm', note: 'A part-time 4x4 with a 1.99 low range: press {k:h} for 2H, 4H and 4L. Short, tall and stiff. It goes anywhere, slowly',
    blurb: 'A 1978 Toyota Land Cruiser FJ40 hardtop: the 2F 4.2 six, the four-speed, leaf springs, a part-time transfer case with low range, a white top and barn doors. The truck that sold Toyota to the world.',
    dims: {len: 3.84, wid: 1.665, hgt: 1.95},
    // Its real size: 3.84 m long, 1.665 wide over the fenders, 1.95 high, axles 2.285 m apart (0.90 m front and 0.66 m
    // rear overhang), 7.00-15 tires
    shape: {track: 0.69, tw: 0.095, hub: '#c9c9c2', axles: [-1.1425, 1.1425], parts: parts(
      // The steel channel bumper on its frame horns, the front plate on it
      nose(1.945, 2.04, 0.83, 0.45, 0.6, 0.42), full('k', 1.945, 2.03, 0.8, 0.43, 0.45), sym('k', 1.75, 1.945, 0.38, 0.46, 0.42, 0.5),
      full('w', 2.04, 2.045, 0.15, 0.47, 0.58),
      // The apron under the grille and the white grille panel between the fenders: black slots with white bars, round
      // headlamps in chrome rings at its ends, the round amber signals under them, a plain badge on the hood's lip
      full('p', 1.88, 1.93, 0.6, 0.6, 0.74), full('w', 1.88, 1.935, 0.6, 0.74, 1.1),
      full('k', 1.935, 1.94, 0.31, 0.79, 1.06),
      full('w', 1.94, 1.945, 0.015, 0.79, 1.06), sym('w', 1.94, 1.945, 0.1, 0.13, 0.79, 1.06), sym('w', 1.94, 1.945, 0.2, 0.23, 0.79, 1.06),
      sym('c', 1.935, 1.942, 0.375, 0.585, 0.825, 1.035), sym('hl', 1.942, 1.95, 0.39, 0.57, 0.84, 1.02),
      sym('am', 1.935, 1.948, 0.43, 0.53, 0.75, 0.81), full('c', 1.94, 1.95, 0.08, 1.065, 1.09),
      // The flat-topped front fenders standing out beside the hood, the open arch with rounded top corners, the black
      // well; the amber side markers
      sym('p', 1.585, 1.935, 0.6, 0.8325, 0.62, 1.03), sym('p', 0.62, 1.585, 0.6, 0.8325, 0.86, 1.03),
      sym('p', 1.52, 1.585, 0.6, 0.8325, 0.8, 0.86), sym('p', 0.7, 0.765, 0.6, 0.8325, 0.8, 0.86),
      sym('p', 0.6, 0.7, 0.6, 0.8325, 0.52, 0.86), full('k', 0.71, 1.575, 0.585, 0.5, 0.86),
      sym('am', 1.76, 1.84, 0.8325, 0.838, 0.9, 0.95),
      // The narrow hood, rising a little to the cowl, its shut line and side latches; the cowl and its side vents
      full('p', 1.25, 1.935, 0.6, 1.03, 1.12), full('p', 0.62, 1.25, 0.6, 1.03, 1.135), sym('k', 1.88, 1.93, 0.6, 0.605, 1.05, 1.1),
      full('k', 0.615, 0.62, 0.6, 1.03, 1.14), full('p', 0.5, 0.62, 0.8, 0.52, 1.17),
      sym('k', 0.53, 0.6, 0.8, 0.806, 0.96, 1.06),
      // The doors with their exposed hinges and shut lines, the black frame rail under the body, the handles
      full('p', -0.42, 0.5, 0.8, 0.52, 1.17), sym('k', 0.495, 0.5, 0.8, 0.805, 0.54, 1.16), sym('k', -0.425, -0.42, 0.8, 0.805, 0.54, 1.16),
      sym('p', 0.46, 0.52, 0.8, 0.816, 1.0, 1.06), sym('p', 0.46, 0.52, 0.8, 0.816, 0.64, 0.7),
      full('k', -0.69, 0.7, 0.78, 0.46, 0.52), sym('ks', -0.3, -0.18, 0.8, 0.808, 1.06, 1.09),
      // The rear tub over the squared rear arches with their flared lips, the black wells, the fuel filler
      full('p', -1.785, -0.42, 0.8, 0.86, 1.17), full('p', -0.7, -0.42, 0.8, 0.52, 0.86), full('p', -1.785, -1.585, 0.8, 0.52, 0.86),
      sym('p', -1.63, -0.655, 0.8, 0.8325, 0.86, 0.9), sym('p', -0.7, -0.655, 0.8, 0.8325, 0.6, 0.86), sym('p', -1.63, -1.585, 0.8, 0.8325, 0.6, 0.86),
      full('k', -1.575, -0.71, 0.585, 0.5, 0.86), [['k', -0.62, -0.52, -0.806, -0.8, 0.98, 1.08]],
      // The tail: the two barn doors split down the middle with their handles, the little tail lamps low on the
      // corners, the bumperettes either side of the doors and the frame's crossmember with its hitch, the plate on the
      // left door, the tailpipe under the right corner
      full('k', -1.79, -1.785, 0.004, 0.54, 1.83), sym('ks', -1.792, -1.785, 0.08, 0.2, 1.06, 1.09),
      sym('tl', -1.795, -1.785, 0.66, 0.78, 0.64, 0.86), sym('tl', -1.72, -1.66, 0.8, 0.806, 0.9, 0.94),
      sym('c', -1.8, -1.785, 0.5, 0.82, 0.45, 0.6), full('k', -1.8, -1.785, 0.62, 0.44, 0.52), full('k', -1.8, -1.79, 0.05, 0.4, 0.5),
      [['w', -1.792, -1.787, -0.46, -0.16, 0.62, 0.77], ['c', -1.79, -1.6, 0.42, 0.48, 0.34, 0.4]],
      // The windshield, nearly upright in its painted frame, and the door glass with its vent windows, then the mirrors
      // on their arms off the hinges
      full('g', -0.42, 0.52, 0.78, 1.17, 1.38), full('g', -0.42, 0.49, 0.78, 1.38, 1.58), full('g', -0.42, 0.46, 0.78, 1.58, 1.76),
      sym('p', 0.44, 0.53, 0.78, 0.8, 1.17, 1.8), full('p', 0.42, 0.47, 0.78, 1.76, 1.83),
      sym('p', 0.3, 0.33, 0.78, 0.79, 1.17, 1.76), sym('p', -0.42, 0.42, 0.76, 0.8, 1.76, 1.83),
      sym('k', 0.46, 0.5, 0.8, 0.9, 1.2, 1.23), sym('k', 0.44, 0.48, 0.88, 0.97, 1.21, 1.37),
      sym('k', 0.48, 0.52, 0.12, 0.48, 1.17, 1.19),                                                         // the wipers
      // The white hardtop: the door's rear post, the band under the sliding side glass, the post before the wrapped
      // corner window, the corner glass, the barn doors' white upper frame with their two windows, the roof and its ribs
      sym('w', -0.5, -0.42, 0.76, 0.8, 1.17, 1.83), sym('w', -1.785, -0.5, 0.76, 0.8, 1.17, 1.24),
      full('g', -1.5, -0.5, 0.785, 1.24, 1.72), sym('w', -1.58, -1.5, 0.76, 0.8, 1.24, 1.83), sym('w', -1.785, -0.5, 0.76, 0.8, 1.72, 1.83),
      sym('g', -1.78, -1.58, 0.7, 0.795, 1.24, 1.72),
      full('w', -1.785, -1.76, 0.7, 1.17, 1.83), sym('g', -1.792, -1.785, 0.07, 0.6, 1.27, 1.69),
      full('r', -1.785, 0.44, 0.8, 1.83, 1.84), full('rw', -1.785, 0.44, 0.8, 1.84, 1.935),
      sym('rw', -1.65, 0.3, 0.3, 0.36, 1.935, 1.95), sym('rw', -1.65, 0.3, 0.6, 0.66, 1.935, 1.95),
      // Underneath: the axles' differentials and the leaf springs
      full('k', 1.06, 1.22, 0.16, 0.24, 0.44), full('k', -1.22, -1.06, 0.16, 0.24, 0.46), sym('k', 0.6, 1.7, 0.4, 0.48, 0.44, 0.5), sym('k', -1.7, -0.6, 0.4, 0.48, 0.44, 0.5))},
    ix: {dash: '#3c3936', trim: '#4a4642', hoodY: 0.66, wheel: 4, cluster: 'box', upright: true},
    // The smooth body: a box with crisp edges. Flat-topped front fenders standing out beside the narrow hood (the
    // fender step), the tub a little narrower behind them, a dead flat nose and tail, upright walls; the greenhouse is
    // the white hardtop with the upright windshield in front, flat sides and an upright back with the barn doors'
    // windows. Grille, lamps, seams and plate are decals and round parts; bumpers, hinges, vents, mirrors, flares and
    // the roof ribs are parts; plain steel wheels
    smooth: {
      W: 0.8325, nose: [1.9, 1.935, 7], tail: [-1.74, -1.785, 10], arch: [0.46, 0.4], track: 0.69,
      wv: [[-1.785, 0.961], [0.55, 0.961], [0.64, 1.0], [1.935, 1.0]],
      zs: [[-1.785, 1.17], [0.55, 1.17], [0.62, 1.14], [1.25, 1.13], [1.935, 1.115]],
      fender: {z: 1.03, in: [[0.55, 0], [0.64, 0.234], [1.935, 0.234]]},
      zb: [[-1.785, 0.52], [1.5, 0.52], [1.6, 0.62], [1.935, 0.62]],
      cr: 0.005, rt: 0.025, rb: 0.03, bulge: 0.006,
      gh: {
        zr: [[-1.775, 1.93], [-1.72, 1.94], [0.3, 1.94], [0.38, 1.9], [0.44, 1.835], [0.46, 1.77], [0.49, 1.6], [0.52, 1.38], [0.55, 1.17]],
        Wb: [[-1.775, 0.775], [-1.7, 0.79], [0.55, 0.79]], Wt: [[-1.775, 0.76], [-1.7, 0.775], [0.55, 0.775]], ws: [0.452, 0.43], side: [0.47, -1.77, 0, 1.2],
        pillars: [[0.3, 0.33, 'paint'], [-0.5, -0.42, 'white'], [-1.58, -1.5, 'white']], mat: 'white', belt: 0.62,
        back: {win: [1.28, 1.7], inset: 0.08}},
      decals: [
        ['side', 0.495, 0.503, 0.54, 1.16, 'seam'], ['side', -0.428, -0.42, 0.54, 1.16, 'seam'],                       // door shut lines
        ['side', -0.3, -0.18, 1.06, 1.09, 'trim', {off: 0.005}],                                                       // door handles
        ['side', 1.76, 1.84, 0.9, 0.95, 'amber'], ['side', -1.72, -1.66, 0.9, 0.94, 'red'],                            // side markers
        ['side', -0.62, -0.52, 0.98, 1.08, 'trim', {s: -1}],                                                           // the fuel filler
        ['side', -1.785, 0.62, 0.995, 1.005, 'seam'],                                                                  // the crease along the tub
        ['top', 0.62, 0.628, -0.6, 0.6, 'seam'], ['top', 0.5, 0.62, -0.79, 0.79, 'trim']],   // hood lines, the cowl
      // (the flat nose and tail take their grille, lamps and plate as thin parts: a decal there would be smeared round the corner)
      parts: [
        ['box', 1.93, 1.938, -0.6, 0.6, 0.74, 1.1, 'white'], ['box', 1.938, 1.941, -0.31, 0.31, 0.79, 1.06, 'trim'],   // the white grille panel and its slots
        ['box', 1.941, 1.944, -0.015, 0.015, 0.79, 1.06, 'white'], ['box', 1.941, 1.944, 0.1, 0.13, 0.79, 1.06, 'white'], ['box', 1.941, 1.944, 0.2, 0.23, 0.79, 1.06, 'white'],
        ['box', 1.938, 1.946, -0.08, 0.08, 1.065, 1.09, 'chrome'],                                                     // the badge
        ['box', -1.797, -1.776, 0.66, 0.78, 0.64, 0.86, 'red'], ['box', -1.788, -1.776, -0.004, 0.004, 0.54, 1.17, 'seam'],   // tail lamps, the doors' split
        ['box', -1.792, -1.776, 0.08, 0.2, 1.06, 1.09, 'trim'], ['box', -1.79, -1.776, -0.46, -0.16, 0.62, 0.77, 'plate'],   // handles, the plate
        ['box', -1.79, -1.768, -0.035, 0.035, 1.17, 1.83, 'white'],                                                     // the barn doors' upper frames meeting
        ['box', 0.445, 0.53, 0.63, 0.802, 1.17, 1.8, 'paint'], ['box', 0.415, 0.47, -0.8, 0.8, 1.76, 1.84, 'paint'],   // the painted windshield frame
        ['box', 1.926, 1.937, -0.81, 0.81, 0.6, 0.745, 'paint'],                                                       // the apron under the grille
        ['box', -1.775, -0.5, 0.782, 0.8, 1.17, 1.24, 'white'],                                                         // the hardtop's band under the side glass
        ['box', 1.945, 2.04, -0.83, 0.83, 0.45, 0.6, 'chrome'], ['box', 1.75, 1.945, 0.38, 0.46, 0.42, 0.5, 'under'],   // the bumper on its frame horns
        ['box', 2.04, 2.046, -0.15, 0.15, 0.47, 0.58, 'plate'],
        ['cyl', 1.925, 1.942, 0.375, 0.585, 0.825, 1.035, 'chrome'], ['cyl', 1.935, 1.95, 0.39, 0.57, 0.84, 1.02, 'lens', {lens: 1}],   // headlamps
        ['cyl', 1.93, 1.948, 0.43, 0.53, 0.75, 0.81, 'amber'],                                                         // the signals
        ['box', 0.53, 0.6, 0.796, 0.806, 0.96, 1.06, 'trim'],                                                          // the cowl vents
        ['box', 0.46, 0.52, 0.795, 0.816, 1.0, 1.06, 'paint'], ['box', 0.46, 0.52, 0.795, 0.816, 0.64, 0.7, 'paint'],    // the door hinges
        ['box', 0.46, 0.5, 0.8, 0.9, 1.2, 1.23, 'trim'], ['round', 0.44, 0.48, 0.88, 0.97, 1.21, 1.37, 'trim', {rr: 0.015}],   // mirrors on their arms
        ['box', -1.8, -1.776, 0.5, 0.82, 0.45, 0.6, 'chrome'], ['box', -1.8, -1.776, -0.62, 0.62, 0.44, 0.52, 'under'],   // bumperettes, crossmember
        ['box', -1.8, -1.79, -0.05, 0.05, 0.4, 0.5, 'under'], ['cyl', -1.79, -1.6, 0.42, 0.48, 0.34, 0.4, 'chrome', {one: 1}],   // the hitch, the tailpipe
        ['round', -1.65, 0.3, 0.3, 0.36, 1.92, 1.95, 'white', {rr: 0.01}], ['round', -1.65, 0.3, 0.6, 0.66, 1.92, 1.95, 'white', {rr: 0.01}],   // roof ribs
        ['box', 1.06, 1.22, -0.16, 0.16, 0.24, 0.44, 'under'], ['box', -1.22, -1.06, -0.16, 0.16, 0.24, 0.46, 'under']],   // the differentials
      wheel: {style: 'steel', hub: '#c9c9c2'}
    }
  },
  roster: {tier: 2, name: 'Toyota Land Cruiser FJ40', price: 14000, years: [1975, 1980]},
  family: 'Toyota Land Cruiser', gen: 'FJ40 (1960-84)',
  engine: ['Toyota 2F 4.2 six', 290], maker: 'toyota', engineCost: 1600,
  swaps: ['lc25', 'lc55', 'billtruck', 'caprice85', 'ls1'],
  sound: ['i6', {pk1: [105, 8], lope: 0.1, tick: 0.035, rasp: 0.25, gain: 1.05, whistle: 0}],
  suv: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.lc40.cab3d = {parts: CARS.lc40.shape.parts.filter(p => p[0] !== 'g' || p[1] < -0.45).concat([['g', -0.42, 0.52, -0.78, 0.78, 1.17, 1.76]])};
