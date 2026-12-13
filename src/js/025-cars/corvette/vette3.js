// The 1970 Corvette Stingray coupe (C3), with the solid-lifter LT-1 350 (370 hp gross at 6,000 rpm, 515 Nm at 4,000) and
// the close-ratio M21 four-speed. 4.64 m long, 1.75 wide over the flared arches, 1.21 high, 2.49 m between the axles,
// 1.49 m front and 1.51 m rear track, F70-15 tires on 15x8 Rally wheels. The Mako Shark shape: a long, low nose with the
// front fenders peaking over the wheels and the hood dropping between them (the LT-1's raised hood in the middle), the
// headlamps hidden under flip-up doors in the fender tops, chrome bumper blades round the pointed nose over the 1970-72
// egg-crate grille and its parking lamps, egg-crate vents behind the front wheels, the arches flared from 1970, the
// coke-bottle waist, T-tops, the upright rear window between the flying-buttress sail panels, and the flat Kamm tail with
// four round lamps and square exhaust outlets.
CARS.vette3 = rosterCar('vette3', {
  fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
  short: 'Corvette (C3)', year: 1970, drive: 'rear', mass: 1500, r: 0.34, fd: 3.7, gears: [2.2, 1.64, 1.27, 1.0], rev: 2.26, gate: 'p4',
  hp: 370, hpRpm: 6000, peakTq: 515, tqPeak: 4000, idle: 850, redline: 6500, gaugeMax: 7000, wb: 2.49, front: 0.5, cyl: 8, inertia: 3.5,
  grip: [0.895, 0.895], eyeH: 1.0, eyeHor: 0.43, paint: '#e0b521', lowFrac: 0.68, idleTq: 0.35,
  engine: 'LT-1 350 V8: 370 hp at 6,000 rpm, 515 Nm at 4,000 rpm (gross)', note: 'The solid-lifter LT-1 and a close-ratio four-speed. Later C3s made far less',
  blurb: 'A 1970 Corvette Stingray: the Coke-bottle shape, T-tops, chrome bumpers and the high-revving LT-1.',
  dims: {len: 4.635, wid: 1.753, hgt: 1.214},
  // Its real size: 4.64 m long over the bumpers, 1.75 wide over the arches (about 1.66 at the doors), 1.21 high; front
  // overhang 1.10 m, rear 1.05 m
  shape: {track: 0.75, tw: 0.105, hub: '#a6a8a4', axles: [-1.245, 1.245], parts: parts(
    // The face: the pointed nose in its steps with the flags emblem between the chrome bumper blades that wrap round to
    // the wheels; under them the egg-crate grille with its chrome lip, bars and the parking lamps at its ends
    full('p', 2.15, 2.335, 0.36, 0.45, 0.6), sym('p', 2.05, 2.25, 0.36, 0.62, 0.45, 0.62), sym('p', 1.95, 2.12, 0.62, 0.8, 0.42, 0.64),
    full('c', 2.335, 2.345, 0.05, 0.5, 0.57),
    sym('c', 2.22, 2.34, 0.06, 0.56, 0.45, 0.52), sym('c', 2.08, 2.24, 0.56, 0.78, 0.45, 0.52), sym('c', 1.85, 2.08, 0.78, 0.84, 0.45, 0.52),
    nose(2.0, 2.22, 0.8, 0.24, 0.45, 0.6),
    full('k', 2.22, 2.25, 0.6, 0.26, 0.43), full('c', 2.21, 2.26, 0.62, 0.245, 0.26), full('c', 2.25, 2.253, 0.6, 0.34, 0.346),
    sym('c', 2.25, 2.253, 0.29, 0.3, 0.26, 0.43),
    sym('am', 2.235, 2.256, 0.44, 0.59, 0.29, 0.4),
    // The hidden headlamps: the doors in the fender tops, standing a little proud with the twin lamps in their front faces
    // (shown as they are with the lamps turned up)
    sym('pp', 1.88, 2.16, 0.34, 0.66, 0.6, 0.68), sym('pl', 2.16, 2.168, 0.36, 0.5, 0.625, 0.675), sym('pl', 2.16, 2.168, 0.51, 0.65, 0.625, 0.675),
    // The hood dropping between the fenders, the LT-1's raised middle, the cowl panel over the hidden wipers; the fenders
    // peaking over the open arches, the flares round them, the rounded arch corners and the black wheel wells
    full('p', 1.6, 2.15, 0.34, 0.45, 0.66), full('p', 1.0, 1.6, 0.34, 0.5, 0.73), full('p', 0.62, 1.0, 0.34, 0.5, 0.79),
    full('p', 1.0, 1.55, 0.2, 0.73, 0.765), full('p', 0.62, 1.0, 0.2, 0.79, 0.83),
    full('p', 0.56, 0.68, 0.62, 0.7, 0.83), full('k', 0.68, 0.685, 0.6, 0.79, 0.832),
    sym('p', 1.4, 1.95, 0.34, 0.85, 0.66, 0.74), sym('p', 1.4, 1.95, 0.6, 0.8, 0.74, 0.77),
    sym('p', 0.6, 1.4, 0.34, 0.85, 0.7, 0.78), sym('p', 0.6, 1.4, 0.6, 0.82, 0.78, 0.815),
    full('p', 1.645, 1.95, 0.84, 0.24, 0.66), sym('p', 1.57, 1.645, 0.8, 0.85, 0.56, 0.7), sym('p', 0.845, 0.92, 0.8, 0.85, 0.56, 0.7),
    sym('p', 0.82, 1.67, 0.85, 0.8765, 0.68, 0.73), sym('p', 1.6, 1.67, 0.85, 0.8765, 0.4, 0.68), sym('p', 0.82, 0.89, 0.85, 0.8765, 0.4, 0.68),
    full('k', 0.87, 1.62, 0.635, 0.24, 0.7),
    // Behind the front wheels: the body and the egg-crate vent and its chrome bars
    full('p', 0.6, 0.845, 0.85, 0.21, 0.7),
    sym('k', 0.66, 0.84, 0.85, 0.853, 0.42, 0.62), sym('c', 0.66, 0.84, 0.853, 0.857, 0.515, 0.525),
    sym('c', 0.745, 0.755, 0.853, 0.857, 0.42, 0.62),
    // The doors at the coke-bottle waist: the bright rocker molding, the shut lines and the push-button handles; the
    // driver's mirror
    full('p', -0.85, 0.6, 0.83, 0.21, 0.8), sym('c', -0.8, 0.58, 0.83, 0.84, 0.22, 0.3),
    sym('ks', 0.55, 0.555, 0.83, 0.833, 0.3, 0.8), sym('ks', -0.6, -0.595, 0.83, 0.833, 0.3, 0.8), sym('c', -0.56, -0.46, 0.83, 0.836, 0.76, 0.78),
    [['c', 0.42, 0.52, -0.92, -0.85, 0.84, 0.9], ['c', 0.45, 0.47, -0.85, -0.82, 0.8, 0.84]],
    // The greenhouse: the steeply raked windshield in steps between its pillars, the T-tops and their bar, the side glass
    // and its frame against the roll bar; the upright rear window between the flying buttresses, the deck in the tunnel
    full('g', 0.38, 0.62, 0.72, 0.8, 0.93), full('g', 0.15, 0.4, 0.69, 0.93, 1.06), full('g', -0.08, 0.17, 0.66, 1.06, 1.19),
    sym('r', 0.52, 0.62, 0.72, 0.735, 0.8, 0.93), sym('r', 0.3, 0.4, 0.69, 0.705, 0.93, 1.06), sym('r', 0.07, 0.17, 0.66, 0.675, 1.06, 1.19),
    full('r', -0.72, -0.04, 0.62, 1.19, 1.214), full('r', -0.1, 0.04, 0.6, 1.17, 1.2), sym('rk', -0.72, -0.04, 0.04, 0.05, 1.214, 1.217),
    full('g', -0.72, -0.02, 0.7, 0.8, 1.185), full('g', -0.08, 0.38, 0.69, 0.8, 1.06), sym('rk', -0.74, -0.7, 0.66, 0.705, 0.8, 1.19), full('r', -0.9, -0.7, 0.62, 1.12, 1.214),
    full('g', -0.92, -0.86, 0.45, 0.86, 1.14),
    sym('r', -1.05, -0.7, 0.45, 0.74, 0.8, 1.12), sym('r', -1.35, -1.05, 0.45, 0.72, 0.8, 1.0), sym('r', -1.62, -1.35, 0.45, 0.7, 0.8, 0.9),
    full('p', -1.6, -0.92, 0.45, 0.8, 0.86),
    // The rear fenders swelling into hips over the open arches with their flares, the black wells and arch corners; the
    // tail behind, the deck falling to the Kamm tail's lip
    sym('p', -1.75, -0.75, 0.45, 0.8765, 0.7, 0.86), sym('p', -1.6, -0.9, 0.62, 0.84, 0.86, 0.88), full('p', -1.75, -0.85, 0.45, 0.4, 0.8),
    sym('p', -1.67, -0.82, 0.85, 0.8765, 0.68, 0.7), sym('p', -0.89, -0.82, 0.85, 0.8765, 0.4, 0.68), sym('p', -1.67, -1.6, 0.85, 0.8765, 0.4, 0.68),
    sym('p', -0.92, -0.845, 0.8, 0.85, 0.56, 0.7), sym('p', -1.645, -1.57, 0.8, 0.85, 0.56, 0.7), full('k', -1.62, -0.87, 0.635, 0.24, 0.7),
    full('p', -2.27, -1.645, 0.85, 0.27, 0.7), full('p', -2.1, -1.6, 0.86, 0.7, 0.84), full('p', -2.28, -2.1, 0.84, 0.7, 0.8),
    // The tail: four round lamps in chrome bezels, the flags, the plate and its lamp, the bumper blades wrapping round, the
    // square exhaust outlets in the valance
    sym('c', -2.278, -2.27, 0.24, 0.4, 0.56, 0.72), sym('tl', -2.285, -2.278, 0.26, 0.38, 0.58, 0.7),
    sym('c', -2.278, -2.27, 0.48, 0.64, 0.56, 0.72), sym('tl', -2.285, -2.278, 0.5, 0.62, 0.58, 0.7),
    full('c', -2.28, -2.27, 0.05, 0.6, 0.68), full('w', -2.275, -2.27, 0.16, 0.36, 0.5), full('w', -2.276, -2.27, 0.05, 0.505, 0.515),
    sym('c', -2.29, -2.2, 0.24, 0.8, 0.42, 0.52), sym('c', -2.2, -1.9, 0.82, 0.86, 0.42, 0.52),
    sym('c', -2.285, -2.2, 0.36, 0.54, 0.25, 0.32))},
  ix: {dash: '#1a1a1c', trim: '#26262a', hoodY: 0.62, humps: true, bulge: true, long: true, wrap: true, wheel: 3, cluster: 'pod'},
  // The smooth body: a pointed nose and a square Kamm tail, the waist pinched at the doors and swelling over both axles,
  // the fenders peaking over the front wheels with the hood dropped between them (the LT-1's raised middle as a part),
  // the hips over the rear wheels; the greenhouse with the steep windshield, the T-top roof and its bar, the side glass
  // ending at the roll bar and the upright rear window closing it, the flying buttresses as parts beside the tunnel;
  // the headlamps as pop-ups out of the fender tops; bumper blades, lamps, vents and tailpipes as patches and parts
  smooth: {
    W: 0.8765, nose: [1.75, 2.345, 1.9], tail: [-1.95, -2.29, 3.5], arch: [0.41, 0.285], rt: 0.06, rb: 0.06, bulge: 0.035,
    wv: [[-2.29, 0.95], [-1.7, 0.995], [-1.25, 1], [-0.85, 0.96], [-0.2, 0.948], [0.6, 0.96], [1.0, 0.99], [1.25, 1], [1.7, 0.985], [2.345, 0.92]],
    zs: [[-2.29, 0.79], [-2.15, 0.82], [-1.9, 0.85], [-1.25, 0.875], [-0.85, 0.835], [0.0, 0.805], [0.6, 0.81], [1.0, 0.815], [1.3, 0.81],
      [1.7, 0.77], [2.1, 0.68], [2.345, 0.585]],
    cr: [[-2.29, 0], [-1.9, -0.01], [-1.4, -0.035], [-0.95, 0], [0.62, 0], [0.75, -0.02], [1.2, -0.065], [1.8, -0.07], [2.2, -0.05], [2.345, -0.02]],
    zb: [[-2.29, 0.29], [-2.15, 0.25], [-1.9, 0.22], [1.8, 0.22], [2.1, 0.24], [2.345, 0.29]],
    gh: {
      zr: [[-0.95, 1.16], [-0.85, 1.2], [-0.6, 1.214], [-0.2, 1.212], [-0.05, 1.19], [0.1, 1.11], [0.3, 0.99], [0.5, 0.87], [0.62, 0.815], [0.65, 0.807]],
      Wb: [[-0.95, 0.72], [-0.6, 0.75], [0.4, 0.75], [0.65, 0.66]], Wt: [[-0.95, 0.56], [-0.5, 0.6], [0.0, 0.6], [0.65, 0.5]],
      ws: [-0.04, -0.07], side: [0.6, -0.72, 0, 0.8], back: {win: [0.92, 1.13], inset: 0.2}},
    popups: {u: [1.86, 2.16], vIn: 0.34, front: 2.14, rise: 0.1, vMid: 0.5, lenses: 2},
    decals: [
      ['nose', -0.58, 0.58, 0.26, 0.43, 'trim'], ['nose', -0.6, 0.6, 0.245, 0.26, 'chrome'], ['nose', -0.58, 0.58, 0.34, 0.346, 'chrome', {off: 0.004, fine: 1}],
      ['nose', 0.29, 0.3, 0.26, 0.43, 'chrome', {off: 0.004, fine: 1}],
      ['nose', 0.44, 0.59, 0.29, 0.4, 'amber', {off: 0.005}], ['nose', -0.04, 0.04, 0.5, 0.57, 'chrome', {off: 0.005}],   // egg-crate grille, parking lamps, flags
      ['side', 0.66, 0.84, 0.42, 0.62, 'trim'], ['side', 0.66, 0.84, 0.515, 0.525, 'chrome', {off: 0.004}],     // the egg-crate side vents
      ['side', 0.745, 0.755, 0.42, 0.62, 'chrome', {off: 0.004}],
      ['side', -0.8, 0.58, 0.22, 0.3, 'chrome'], ['side', 0.55, 0.556, 0.3, 0.8, 'seam'], ['side', -0.6, -0.594, 0.3, 0.8, 'seam'],
      ['side', -0.56, -0.46, 0.76, 0.78, 'chrome', {off: 0.005}],
      ['top', 0.68, 0.686, -0.6, 0.6, 'seam'], ['top', 0.68, 2.1, 0.33, 0.336, 'seam'], ['top', -2.2, -1.65, 0.56, 0.566, 'seam'],   // cowl panel, hood and deck lines
      ['tail', -0.16, 0.16, 0.36, 0.5, 'plate'], ['tail', -0.05, 0.05, 0.505, 0.515, 'clear'], ['tail', -0.05, 0.05, 0.6, 0.68, 'chrome', {off: 0.005}]],
    parts: [
      ['round', 2.22, 2.345, 0.06, 0.56, 0.45, 0.52, 'chrome', {rr: 0.03}], ['round', 2.06, 2.26, 0.54, 0.79, 0.45, 0.52, 'chrome', {rr: 0.03}],
      ['round', 1.85, 2.1, 0.76, 0.84, 0.45, 0.52, 'chrome', {rr: 0.025}],                                  // the front bumper blades
      ['round', -2.29, -2.2, 0.24, 0.8, 0.42, 0.52, 'chrome', {rr: 0.03}], ['round', -2.22, -1.9, 0.8, 0.86, 0.42, 0.52, 'chrome', {rr: 0.025}],
      ['cyl', -2.29, -2.25, 0.24, 0.4, 0.56, 0.72, 'chrome', {axis: 'u'}], ['cyl', -2.3, -2.26, 0.26, 0.38, 0.58, 0.7, 'red', {axis: 'u'}],
      ['cyl', -2.27, -2.23, 0.48, 0.64, 0.56, 0.72, 'chrome', {axis: 'u'}], ['cyl', -2.28, -2.24, 0.5, 0.62, 0.58, 0.7, 'red', {axis: 'u'}],
      ['box', -2.29, -2.18, 0.36, 0.54, 0.25, 0.32, 'chrome', {back: 'liner'}],                            // the square exhaust outlets
      ['round', 0.62, 1.58, -0.2, 0.2, 0.7, 0.83, 'paint', {rr: 0.06, zf: 0.755}],                         // the LT-1's raised hood
      ['round', -1.62, -0.7, 0.48, 0.745, 0.78, 0.86, 'paint', {rr: 0.04, zf: 1.2}],                        // the flying buttresses
      ['box', -0.7, -0.06, 0.035, 0.05, 1.2, 1.2155, 'trim'],                                               // the T-bar's seams
      ['round', 0.42, 0.52, -0.92, -0.85, 0.84, 0.9, 'chrome', {rr: 0.025, one: 1}], ['box', 0.45, 0.47, -0.86, -0.82, 0.8, 0.84, 'chrome', {one: 1}]],
    wheel: {style: 'steel', hub: '#a6a8a4'}}
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the side and rear glass kept)
CARS.vette3.cab3d = {parts: CARS.vette3.shape.parts.filter(p => p[0] !== 'g' || p[2] < 0).concat([['g', -0.08, 0.62, -0.72, 0.72, 0.8, 1.19]])};
