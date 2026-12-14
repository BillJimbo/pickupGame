// The 2000 Toyota Corolla CE sedan (E110, US-built, 1998-2002): front drive, the all-aluminum 1.8 1ZZ-FE with VVT-i
// (125 hp at 5,600 rpm, 122 lb-ft at 4,400) and the C59 five-speed on a tall 3.72 final drive. Taller and plainer than
// the E100 it replaced: 4.42 m long, 1.695 wide, 1.385 high, 2.465 m between the axles, 1.46 m track, 175/65R14 tires on
// steel wheels under covers, 1,100 kg (2,426 lb with the manual). Big clear headlamps with an amber turn segment, a
// small chrome-rimmed oval grille, smooth body-colored bumpers with a black lower intake, black mirrors and moldings on
// the CE, corner tail lamps reaching onto the trunk lid, the plate down in the bumper
defineCar('corolla00', {
  car: {
    short: 'Corolla CE', year: 2000, drive: 'front', mass: 1100, r: 0.29, fd: 3.722, gears: [3.166, 1.904, 1.31, 0.885, 0.725], rev: 3.25,
    hp: 125, hpRpm: 5600, peakTq: 165, tqPeak: 4400, idle: 700, redline: 6400, gaugeMax: 8000, wb: 2.465, front: 0.62, cyl: 4, inertia: 3.5,
    grip: [0.89, 0.89], eyeH: 1.08, eyeHor: 0.44, paint: '#a9adb1', lowFrac: 0.66, cgH: 0.53, dragMul: 0.98, cam: {kind: 'vvt', name: 'VVT-i'},
    engine: '1ZZ-FE 1.8 twin cam with VVT-i: 125 hp at 5,600 rpm, 165 Nm at 4,400 rpm', note: 'Light aluminum engine, tall gearing, no fuss. Fifth is a cruising gear',
    blurb: 'A 2000 Corolla CE sedan: the 1.8 1ZZ-FE with variable valve timing, a five-speed geared for the interstate and wheel covers. Beige inside, silver outside, and it never once broke down.',
    dims: {len: 4.42, wid: 1.695, hgt: 1.385},
    shape: {track: 0.728, tw: 0.088, hub: '#b8bab8', axles: [-1.2325, 1.2325], parts: parts(
      // The bumper: a middle and two corners in body color, the black lower intake with the plate over it and the lip
      nose(1.92, 2.105, 0.81, 0.2, 0.55, 0.42), sym('p', 1.6, 1.92, 0.81, 0.842, 0.22, 0.55),
      full('k', 2.105, 2.11, 0.46, 0.25, 0.37), full('w', 2.11, 2.117, 0.153, 0.27, 0.42), full('k', 1.98, 2.09, 0.74, 0.18, 0.215),
      // The nose: the big headlamps sweeping back round the corners, the amber turn segment under their outer ends, the
      // small oval grille with its chrome rim and a plain badge
      nose(1.75, 2.08, 0.66, 0.55, 0.74, 0.36), sym('p', 1.6, 1.95, 0.66, 0.842, 0.55, 0.74), sym('p', 1.95, 2.0, 0.79, 0.836, 0.55, 0.7),
      sym('hl', 2.04, 2.086, 0.36, 0.66, 0.59, 0.72), sym('hl', 1.95, 2.05, 0.66, 0.79, 0.61, 0.72), sym('am', 1.93, 2.045, 0.66, 0.8, 0.565, 0.61),
      full('k', 2.07, 2.095, 0.3, 0.6, 0.71), full('c', 2.07, 2.093, 0.32, 0.71, 0.722), full('c', 2.07, 2.093, 0.32, 0.588, 0.6),
      full('c', 2.095, 2.101, 0.065, 0.625, 0.69),
      // The hood rising to the cowl over the front fenders, the arches open round the tires with rounded edges, the wells
      full('p', 1.59, 1.75, 0.842, 0.22, 0.765), full('p', 1.25, 1.59, 0.845, 0.645, 0.83), full('p', 0.87, 1.25, 0.847, 0.645, 0.89),
      full('p', 0.78, 0.87, 0.847, 0.22, 0.915), full('k', 0.72, 0.82, 0.77, 0.9, 0.935),
      sym('p', 1.5, 1.59, 0.805, 0.843, 0.5, 0.645), sym('p', 0.87, 0.96, 0.805, 0.846, 0.5, 0.645),
      full('k', 0.89, 1.57, 0.64, 0.3, 0.645),
      // The doors, the belt line rising toward the back, the sills, the CE's black moldings and handles, the shut lines
      full('p', -0.12, 0.87, 0.847, 0.2, 0.93), full('p', -0.87, -0.12, 0.847, 0.2, 0.95),
      sym('p', -0.86, 0.86, 0.835, 0.849, 0.19, 0.28),
      sym('ks', -0.86, 0.86, 0.847, 0.856, 0.5, 0.545),
      sym('ks', 0.1, 0.24, 0.847, 0.855, 0.8, 0.825), sym('ks', -0.78, -0.64, 0.847, 0.855, 0.81, 0.835),
      sym('k', 0.862, 0.87, 0.847, 0.85, 0.28, 0.91), sym('k', -0.125, -0.117, 0.847, 0.85, 0.28, 0.93), sym('k', -0.89, -0.882, 0.847, 0.85, 0.645, 0.95),
      // The rear arches and wells, the quarters, the tail panel and the trunk lid
      full('p', -1.6, -0.87, 0.847, 0.645, 0.97), sym('p', -1.6, -1.51, 0.805, 0.846, 0.5, 0.645), sym('p', -0.96, -0.87, 0.805, 0.846, 0.5, 0.645),
      full('k', -1.58, -0.89, 0.64, 0.3, 0.645),
      full('p', -2.15, -1.6, 0.843, 0.22, 0.98), full('p', -2.22, -2.15, 0.82, 0.5, 0.98), full('p', -2.22, -1.64, 0.79, 0.98, 1.0),
      // The tail lamps on the corners with their inner ends on the trunk lid, the reversing lamps, the wrap onto the
      // quarters and the badge between
      sym('tl', -2.228, -2.22, 0.46, 0.8, 0.79, 0.92), sym('tl', -2.228, -2.22, 0.6, 0.8, 0.74, 0.79), sym('w', -2.229, -2.22, 0.46, 0.6, 0.74, 0.79),
      sym('tl', -2.228, -2.22, 0.3, 0.46, 0.82, 0.92), sym('tl', -2.226, -2.1, 0.82, 0.846, 0.76, 0.92),
      full('c', -2.226, -2.22, 0.06, 0.82, 0.88),
      // The rear bumper, the plate in its recess, the black valance under it and the tailpipe on the left
      full('p', -2.295, -2.15, 0.81, 0.22, 0.56), sym('p', -2.22, -2.15, 0.81, 0.842, 0.23, 0.56),
      full('k', -2.298, -2.295, 0.19, 0.27, 0.45), full('w', -2.303, -2.298, 0.153, 0.285, 0.435), full('k', -2.29, -2.1, 0.78, 0.18, 0.25),
      [['c', -2.28, -2.17, -0.56, -0.49, 0.17, 0.23]],
      // Black mirrors on the door corners
      sym('k', 0.58, 0.71, 0.847, 0.98, 0.93, 1.03), sym('k', 0.64, 0.76, 0.8, 0.85, 0.92, 1.0),
      // The greenhouse: the windshield raked in steps, the side glass, the roof, the rear window over the deck
      full('g', -1.02, 0.78, 0.795, 0.93, 1.07), full('g', -0.98, 0.48, 0.76, 1.07, 1.2), full('g', -0.92, 0.2, 0.71, 1.2, 1.32),
      full('r', -0.95, 0.06, 0.665, 1.32, 1.385),
      full('g', -1.3, -0.95, 0.6, 0.97, 1.29), full('g', -1.63, -1.3, 0.58, 0.99, 1.13),
      // The black B-pillar and the rear door's quarter-light divider, the body-colored C-pillar and sail
      sym('rk', -0.2, -0.12, 0.79, 0.8, 0.93, 1.07), sym('rk', -0.2, -0.12, 0.755, 0.765, 1.07, 1.2), sym('rk', -0.19, -0.12, 0.705, 0.715, 1.2, 1.32),
      sym('rk', -0.77, -0.74, 0.79, 0.8, 0.93, 1.07), sym('rk', -0.75, -0.72, 0.755, 0.765, 1.07, 1.19),
      sym('r', -1.02, -0.9, 0.77, 0.8, 0.93, 1.07), sym('r', -0.98, -0.86, 0.735, 0.765, 1.07, 1.2), sym('r', -0.95, -0.84, 0.685, 0.715, 1.2, 1.32),
      sym('r', -1.3, -0.95, 0.6, 0.78, 0.96, 1.28), sym('r', -1.63, -1.3, 0.58, 0.77, 0.98, 1.13),
      // The black window frames along the belt
      sym('k', -1.0, 0.76, 0.795, 0.8, 0.925, 0.94))},
    ix: {dash: '#4a463f', trim: '#6b665c', hoodY: 0.66, wheel: 4, cluster: 'pod'},
    // The smooth body: a taller, plainer sedan than the E100, the hood higher and flatter, a raked windshield, a long flat
    // roof and a steeper rear window over a higher deck; the greenhouse narrows toward the top. Lamps, grille, the
    // intake, the moldings and shut lines are patches; mirrors, the lip and the tailpipe are parts; wheel covers
    smooth: {
      W: 0.847, nose: [1.75, 2.117, 2.4], tail: [-1.98, -2.303, 3.0], arch: [0.355, 0.29], track: 0.728,
      zs: [[-2.303, 0.86], [-2.26, 0.96], [-2.16, 0.99], [-1.64, 1.0], [-1.0, 0.965], [0.0, 0.935], [0.78, 0.915], [1.0, 0.88], [1.3, 0.83],
        [1.65, 0.785], [1.95, 0.75], [2.07, 0.715], [2.117, 0.64]],                                            // the shoulder: deck, belt line, fender tops
      cr: [[-2.303, 0], [-2.14, 0.02], [-1.72, 0.02], [-1.6, 0], [0.82, 0], [1.0, 0.025], [1.95, 0.025], [2.117, 0]],   // crown of the deck and hood
      zb: [[-2.303, 0.3], [-2.27, 0.22], [-2.1, 0.19], [-1.0, 0.19], [1.0, 0.19], [1.9, 0.2], [2.08, 0.22], [2.117, 0.3]],
      rt: [[-2.303, 0.09], [-1.58, 0.09], [-1.2, 0.05], [0.8, 0.05], [1.1, 0.09], [2.117, 0.09]],
      gh: {
        zr: [[-1.65, 0.995], [-1.58, 1.04], [-1.44, 1.13], [-1.24, 1.24], [-1.04, 1.32], [-0.82, 1.365], [-0.45, 1.385], [-0.1, 1.38], [0.08, 1.36],
          [0.28, 1.27], [0.5, 1.15], [0.68, 1.04], [0.8, 0.96], [0.84, 0.925]],                                // the greenhouse's top line
        Wb: [[-1.64, 0.72], [-1.2, 0.785], [0.5, 0.79], [0.84, 0.73]], Wt: [[-1.64, 0.58], [-1.0, 0.645], [-0.4, 0.665], [0.2, 0.645], [0.84, 0.56]],
        ws: [0.09, 0.06], rw: [-0.92, -0.95], side: [0.78, -1.02, 0.45, 0.95], pillars: [[-0.2, -0.12, 'trim'], [-0.77, -0.74, 'trim']]},
      decals: [
        ['side', -0.86, 0.86, 0.5, 0.545, 'trim', {off: 0.004}],                                              // the CE's black side moldings
        ['side', 0.862, 0.87, 0.24, 0.91, 'seam'], ['side', -0.125, -0.117, 0.22, 0.93, 'seam'], ['side', -0.894, -0.886, 0.645, 0.95, 'seam'],   // door shut lines
        ['side', 0.1, 0.24, 0.8, 0.825, 'trim', {off: 0.004}], ['side', -0.78, -0.64, 0.81, 0.835, 'trim', {off: 0.004}],   // door handles
        ['side', 1.93, 2.04, 0.565, 0.61, 'amber'], ['side', 1.95, 2.05, 0.61, 0.72, 'lens'],                  // the lamps' ends round the corner
        ['side', -2.25, -2.1, 0.76, 0.92, 'red'],                                                              // tail lamps wrapping onto the quarters
        ['nose', 0.36, 0.7, 0.59, 0.72, 'lens', {lens: 1}], ['nose', 0.7, 0.95, 0.61, 0.72, 'lens'], ['nose', 0.68, 0.92, 0.565, 0.61, 'amber'],   // headlamps and turn lamps
        ['nose', -0.3, 0.3, 0.6, 0.71, 'trim'], ['nose', -0.32, 0.32, 0.71, 0.722, 'chrome'], ['nose', -0.32, 0.32, 0.588, 0.6, 'chrome'],   // the oval grille and its rim
        ['nose', -0.065, 0.065, 0.625, 0.69, 'chrome', {off: 0.005}],                                          // the badge
        ['nose', -0.46, 0.46, 0.25, 0.37, 'trim'], ['nose', -0.153, 0.153, 0.27, 0.42, 'plate', {off: 0.006}], ['nose', -1.0, 1.0, 0.55, 0.556, 'seam'],   // intake, plate, bumper line
        ['tail', 0.46, 0.92, 0.79, 0.92, 'red'], ['tail', 0.6, 0.92, 0.74, 0.79, 'red'], ['tail', 0.46, 0.6, 0.74, 0.79, 'clear'], ['tail', 0.3, 0.46, 0.82, 0.92, 'red'],   // tail lamps
        ['tail', -0.06, 0.06, 0.82, 0.88, 'chrome'], ['tail', -0.19, 0.19, 0.27, 0.45, 'trim'], ['tail', -0.153, 0.153, 0.285, 0.435, 'plate', {off: 0.005}],   // badge, plate recess, plate
        ['tail', -1.0, 1.0, 0.56, 0.566, 'seam'], ['tail', -0.95, 0.95, 0.19, 0.25, 'trim'],                   // bumper line, valance
        ['top', 1.0, 1.98, 0.71, 0.718, 'seam'], ['top', 0.78, 0.86, -0.74, 0.74, 'trim'],                     // hood shut lines, the cowl
        ['top', -2.17, -1.66, 0.72, 0.728, 'seam'], ['top', -1.665, -1.657, -0.72, 0.72, 'seam']],            // trunk lid
      parts: [
        ['round', 0.58, 0.71, 0.8, 0.98, 0.93, 1.03, 'trim', {rr: 0.03}],                                      // the mirrors
        ['round', 1.82, 2.0, -0.62, 0.62, 0.18, 0.215, 'trim', {rr: 0.01}],                                    // the lip under the bumper
        ['box', -2.28, -2.17, -0.56, -0.49, 0.17, 0.23, 'chrome', {back: 'liner'}]],                           // the tailpipe
      wheel: {style: 'cover', hub: '#b8bab8'}
    }
  },
  roster: {tier: 1, name: 'Toyota Corolla CE', price: 1900, years: [1998, 2002]},
  family: 'Toyota Corolla', gen: 'E110 (1998-2002)',
  engine: ['Toyota 1ZZ-FE 1.8', 105], maker: 'toyota', engineCost: 900,
  swaps: ['corolla05', 'corolla95', 'celica', 'k20'],
  sound: ['twincam', {rasp: 0.7, gain: 0.85}], esl: '4afe',
  autoBox: {gears: [3.643, 2.008, 1.296, 0.892], fd: 2.821},
  traffic: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and the roof carried forward to
// the header so the cockpit has a lid
CARS.corolla00.cab3d = {parts: CARS.corolla00.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.0, 0.78, -0.795, 0.795, 0.93, 1.32], ['r', -0.95, 0.3, -0.7, 0.7, 1.32, 1.385]])};
