// The 1995 Toyota Corolla DX sedan (E100, US-built, 1993-97): front drive, the 1.8 7A-FE twin cam (115 hp at 5,600 rpm,
// 115 lb-ft at 2,800: a long-stroke, low-revving tune) and the C52 five-speed. The rounded "little Lexus" Corolla:
// 4.37 m long, 1.685 wide, 1.36 high, 2.465 m between the axles, 1.465 / 1.45 m track, 175/65R14 tires on steel wheels
// under plastic covers, about 1,090 kg. Slim wraparound headlamps with amber corners, a thin grille slot, body-colored
// bumpers with a black rub strip, black mirrors and moldings, wide tail lamps with a red panel between them on the deck
defineCar('corolla95', {
  car: {
    short: 'Corolla DX', year: 1995, drive: 'front', mass: 1090, r: 0.29, fd: 4.058, gears: [3.166, 1.904, 1.31, 0.969, 0.815], rev: 3.25,
    hp: 115, hpRpm: 5600, peakTq: 156, tqPeak: 2800, idle: 750, redline: 6200, gaugeMax: 8000, wb: 2.465, front: 0.62, cyl: 4, inertia: 4,
    grip: [0.88, 0.88], eyeH: 1.06, eyeHor: 0.44, paint: '#2f5a4a', lowFrac: 0.74, cgH: 0.52, dragMul: 1.0,
    engine: '7A-FE 1.8 twin cam: 115 hp at 5,600 rpm, 156 Nm at 2,800 rpm', note: 'Quiet, soft and unkillable. All its pull is low down, so shift early',
    blurb: 'A 1995 Corolla DX sedan, the rounded one: the 1.8 7A-FE with its torque at 2,800 rpm, a five-speed, wheel covers and a cassette deck. It will do 300,000 miles if you change the oil now and then.',
    dims: {len: 4.37, wid: 1.685, hgt: 1.36},
    shape: {track: 0.73, tw: 0.088, hub: '#b4b6b4', axles: [-1.2325, 1.2325], parts: parts(
      // The bumper: a middle and two corners in body color, the black rub strip across it, the plate between two intake
      // slots and the black lip under it
      nose(1.9, 2.085, 0.8, 0.21, 0.5, 0.42), sym('p', 1.6, 1.9, 0.8, 0.835, 0.22, 0.5),
      full('k', 2.085, 2.093, 0.74, 0.39, 0.43), sym('k', 1.75, 2.0, 0.835, 0.84, 0.39, 0.43),
      full('w', 2.085, 2.091, 0.153, 0.23, 0.38), sym('k', 2.085, 2.09, 0.2, 0.52, 0.24, 0.31),
      full('k', 1.96, 2.07, 0.76, 0.18, 0.215),
      // Above it the nose: slim headlamps wrapping into amber corner lamps, the thin grille slot with a chrome rim and a
      // plain oval badge in the middle
      nose(1.72, 2.06, 0.73, 0.5, 0.68, 0.4), sym('p', 1.6, 1.9, 0.73, 0.835, 0.5, 0.68),
      sym('hl', 2.02, 2.066, 0.4, 0.73, 0.555, 0.655), sym('am', 1.89, 2.03, 0.73, 0.833, 0.555, 0.655),
      full('k', 2.04, 2.066, 0.4, 0.575, 0.64), full('c', 2.04, 2.068, 0.4, 0.64, 0.652), full('c', 2.066, 2.072, 0.07, 0.585, 0.632),
      // The hood, sloping up from the nose to the cowl, over the front fenders; the arches left open round the tires,
      // their front and back edges rounded off, and the black wheel wells
      full('p', 1.59, 1.72, 0.835, 0.22, 0.73), full('p', 1.25, 1.59, 0.838, 0.64, 0.79), full('p', 0.87, 1.25, 0.842, 0.64, 0.85),
      full('p', 0.78, 0.87, 0.842, 0.22, 0.88), full('k', 0.74, 0.84, 0.76, 0.86, 0.9),
      sym('p', 1.5, 1.59, 0.8, 0.837, 0.5, 0.64), sym('p', 0.87, 0.96, 0.8, 0.84, 0.5, 0.64),
      full('k', 0.89, 1.57, 0.64, 0.3, 0.64),
      // The doors, the belt line rising a little toward the back, the sills, the black side moldings and the handles
      full('p', -0.1, 0.87, 0.842, 0.2, 0.9), full('p', -0.87, -0.1, 0.842, 0.2, 0.915),
      sym('p', -0.86, 0.86, 0.83, 0.844, 0.19, 0.28),
      sym('ks', -0.86, 0.86, 0.842, 0.851, 0.52, 0.565),
      sym('ks', 0.12, 0.26, 0.842, 0.85, 0.78, 0.805), sym('ks', -0.76, -0.62, 0.842, 0.85, 0.79, 0.815),
      sym('k', 0.862, 0.87, 0.842, 0.845, 0.28, 0.88), sym('k', -0.105, -0.097, 0.842, 0.845, 0.28, 0.9), sym('k', -0.88, -0.872, 0.842, 0.845, 0.64, 0.915),
      // The rear arches and wells, the quarters, the tail panel and the trunk lid on the high deck
      full('p', -1.6, -0.87, 0.842, 0.64, 0.93), sym('p', -1.6, -1.51, 0.8, 0.84, 0.5, 0.64), sym('p', -0.96, -0.87, 0.8, 0.84, 0.5, 0.64),
      full('k', -1.58, -0.89, 0.64, 0.3, 0.64),
      full('p', -2.13, -1.6, 0.838, 0.22, 0.94), full('p', -2.2, -2.13, 0.815, 0.5, 0.94), full('p', -2.2, -1.62, 0.78, 0.94, 0.96),
      // The wide tail lamps (reversing lamps at their inner ends) wrapping round onto the quarters, the red panel between
      full('tr', -2.207, -2.2, 0.42, 0.76, 0.87), sym('tl', -2.208, -2.2, 0.42, 0.8, 0.74, 0.88), sym('w', -2.208, -2.2, 0.32, 0.42, 0.75, 0.82),
      sym('tl', -2.205, -2.07, 0.815, 0.84, 0.74, 0.87), full('tr', -2.207, -2.2, 0.32, 0.82, 0.87),
      // The rear bumper with its strip, the plate in its recess, the lip under it and the tailpipe on the left
      full('p', -2.275, -2.13, 0.8, 0.22, 0.52), sym('p', -2.2, -2.13, 0.8, 0.835, 0.23, 0.52),
      sym('k', -2.279, -2.275, 0.2, 0.76, 0.4, 0.44), sym('k', -2.2, -1.85, 0.835, 0.84, 0.4, 0.44),
      full('w', -2.278, -2.275, 0.153, 0.27, 0.42), full('k', -2.24, -2.08, 0.78, 0.18, 0.22),
      [['c', -2.27, -2.17, -0.56, -0.49, 0.17, 0.23]],
      // Black mirrors on the door corners
      sym('k', 0.6, 0.73, 0.842, 0.97, 0.9, 0.99), sym('k', 0.66, 0.76, 0.8, 0.845, 0.88, 0.96),
      // The greenhouse, narrower than the body and rounded toward the top: the windshield raked in steps, the side glass,
      // the roof, the rear window over the deck
      full('g', -1.02, 0.8, 0.79, 0.9, 1.04), full('g', -0.98, 0.5, 0.755, 1.04, 1.18), full('g', -0.92, 0.2, 0.705, 1.18, 1.3),
      full('r', -0.95, 0.06, 0.66, 1.3, 1.36),
      full('g', -1.3, -0.95, 0.6, 0.93, 1.27), full('g', -1.6, -1.3, 0.58, 0.95, 1.1),
      // The black B-pillar and the rear door's quarter-light divider, the body-colored C-pillar and sail
      sym('rk', -0.16, -0.08, 0.785, 0.795, 0.9, 1.04), sym('rk', -0.16, -0.08, 0.75, 0.76, 1.04, 1.18), sym('rk', -0.15, -0.08, 0.7, 0.71, 1.18, 1.3),
      sym('rk', -0.74, -0.71, 0.785, 0.795, 0.9, 1.04), sym('rk', -0.72, -0.69, 0.75, 0.76, 1.04, 1.16),
      sym('r', -1.02, -0.9, 0.765, 0.795, 0.9, 1.04), sym('r', -0.98, -0.86, 0.73, 0.76, 1.04, 1.18), sym('r', -0.95, -0.84, 0.68, 0.71, 1.18, 1.3),
      sym('r', -1.3, -0.95, 0.6, 0.78, 0.92, 1.25), sym('r', -1.6, -1.3, 0.58, 0.76, 0.94, 1.1),
      // The black window frames along the belt
      sym('k', -1.0, 0.78, 0.79, 0.795, 0.895, 0.91))},
    ix: {dash: '#3a3b3f', trim: '#5a5c61', hoodY: 0.65, wheel: 4, cluster: 'pod'},
    // The smooth body: a soft, rounded sedan with a low nose, the hood rising gently to the cowl, a raked windshield and
    // a rounded roof, a fairly upright rear window over a short high deck; the greenhouse narrows well toward the top.
    // Slim headlamps wrapping into amber corners, the grille slot and the bumpers' black strips are patches; mirrors,
    // the lip and the tailpipe are parts; steel wheels under silver covers
    smooth: {
      W: 0.842, nose: [1.72, 2.09, 2.3], tail: [-1.95, -2.28, 2.8], arch: [0.355, 0.29], track: 0.73,
      zs: [[-2.28, 0.84], [-2.23, 0.92], [-2.12, 0.945], [-1.62, 0.95], [-1.0, 0.925], [0.0, 0.905], [0.8, 0.88], [1.0, 0.84], [1.3, 0.79],
        [1.65, 0.74], [1.9, 0.705], [2.03, 0.67], [2.09, 0.6]],                                                // the shoulder: deck, belt line, fender tops
      cr: [[-2.28, 0], [-2.12, 0.02], [-1.7, 0.02], [-1.58, 0], [0.84, 0], [1.0, 0.025], [1.9, 0.025], [2.09, 0]],   // crown of the deck and hood
      zb: [[-2.28, 0.3], [-2.24, 0.22], [-2.1, 0.2], [-1.0, 0.19], [1.0, 0.19], [1.9, 0.21], [2.05, 0.23], [2.09, 0.3]],
      rt: [[-2.28, 0.09], [-1.55, 0.09], [-1.2, 0.05], [0.8, 0.05], [1.1, 0.09], [2.09, 0.09]],
      gh: {
        zr: [[-1.63, 0.95], [-1.56, 0.99], [-1.42, 1.09], [-1.22, 1.21], [-1.02, 1.29], [-0.8, 1.34], [-0.45, 1.36], [-0.1, 1.356], [0.08, 1.335],
          [0.28, 1.25], [0.5, 1.13], [0.68, 1.02], [0.8, 0.94], [0.86, 0.885]],                                // the greenhouse's top line
        Wb: [[-1.62, 0.72], [-1.2, 0.78], [0.5, 0.785], [0.86, 0.72]], Wt: [[-1.62, 0.58], [-1.0, 0.64], [-0.4, 0.66], [0.2, 0.64], [0.86, 0.56]],
        ws: [0.09, 0.06], rw: [-0.9, -0.93], side: [0.8, -1.0, 0.5, 0.92], pillars: [[-0.16, -0.08, 'trim'], [-0.745, -0.715, 'trim']]},
      decals: [
        ['side', -0.86, 0.86, 0.52, 0.565, 'trim', {off: 0.004}],                                             // the side moldings
        ['side', 0.862, 0.87, 0.24, 0.88, 'seam'], ['side', -0.105, -0.097, 0.22, 0.9, 'seam'], ['side', -0.884, -0.876, 0.64, 0.92, 'seam'],   // door shut lines
        ['side', 0.12, 0.26, 0.78, 0.805, 'trim', {off: 0.004}], ['side', -0.76, -0.62, 0.79, 0.815, 'trim', {off: 0.004}],   // door handles
        ['side', 1.75, 2.0, 0.39, 0.43, 'trim'], ['side', -2.2, -1.85, 0.4, 0.44, 'trim'],                     // the bumpers' strips round the corners
        ['side', 1.93, 2.02, 0.555, 0.655, 'amber'], ['side', -2.22, -2.07, 0.74, 0.87, 'red'],                // corner and tail lamps wrapping round
        ['nose', 0.4, 0.76, 0.555, 0.655, 'lens', {lens: 1}], ['nose', 0.76, 0.98, 0.555, 0.655, 'amber'],    // headlamps and corner lamps
        ['nose', -0.4, 0.4, 0.575, 0.64, 'trim'], ['nose', -0.4, 0.4, 0.64, 0.652, 'chrome'], ['nose', -0.06, 0.06, 0.585, 0.632, 'chrome', {off: 0.005}],   // grille slot, rim, badge
        ['nose', -1.1, 1.1, 0.39, 0.43, 'trim'], ['nose', 0.2, 0.52, 0.24, 0.31, 'trim'], ['nose', -0.153, 0.153, 0.23, 0.38, 'plate'],   // strip, intakes, plate
        ['nose', -1.0, 1.0, 0.5, 0.506, 'seam'],                                                               // the bumper's top edge
        ['tail', 0.42, 0.95, 0.74, 0.87, 'red'], ['tail', 0.32, 0.42, 0.75, 0.82, 'clear'], ['tail', -0.32, 0.32, 0.76, 0.87, 'dred'],   // tail lamps, reversing lamps, red panel
        ['tail', -0.153, 0.153, 0.27, 0.42, 'plate'], ['tail', 0.2, 1.05, 0.4, 0.44, 'trim'], ['tail', -1.0, 1.0, 0.52, 0.526, 'seam'],   // plate, strip, bumper line
        ['top', 1.0, 1.95, 0.7, 0.708, 'seam'], ['top', 0.8, 0.88, -0.74, 0.74, 'trim'],                       // hood shut lines, the cowl
        ['top', -2.15, -1.64, 0.72, 0.728, 'seam'], ['top', -1.645, -1.637, -0.72, 0.72, 'seam']],            // trunk lid
      parts: [
        ['round', 0.6, 0.73, 0.8, 0.97, 0.9, 0.99, 'trim', {rr: 0.03}],                                        // the mirrors
        ['round', 1.8, 1.98, -0.62, 0.62, 0.18, 0.215, 'trim', {rr: 0.01}],                                   // the lip under the bumper
        ['box', -2.27, -2.17, -0.56, -0.49, 0.17, 0.23, 'chrome', {back: 'liner'}]],                           // the tailpipe
      wheel: {style: 'cover', hub: '#b4b6b4'}
    }
  },
  roster: {tier: 1, name: 'Toyota Corolla DX', price: 1400, years: [1993, 1997]},
  family: 'Toyota Corolla', gen: 'E100 (1993-97)',
  engine: ['Toyota 7A-FE 1.8', 120], maker: 'toyota', engineCost: 700,
  swaps: ['corolla00', 'corolla05', 'celica', 'ae86', 'k20'], swapInto: [],
  sound: ['twincam', {rasp: 0.6, gain: 0.85}], esl: '4afe',
  autoBox: {gears: [3.643, 2.008, 1.296, 0.892], fd: 2.962},
  traffic: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and the roof carried forward to
// the header so the cockpit has a lid
CARS.corolla95.cab3d = {parts: CARS.corolla95.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.0, 0.8, -0.79, 0.79, 0.9, 1.3], ['r', -0.95, 0.3, -0.7, 0.7, 1.3, 1.36]])};
