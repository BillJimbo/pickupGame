// The 1981 Toyota Corolla SR5 Liftback (TE72, the E70 generation, US market 1980-82): the last rear-drive Corolla
// before the AE86's coupes, a three-door fastback with a long glass hatch. The 3T-C 1.8 pushrod four on a two-barrel
// carburetor (75 hp at 4,800 rpm, 129 Nm at 2,800 rpm), the T50 five-speed (3.587, 2.022, 1.384, 1.0, 0.861, reverse
// 3.484) and a 3.909 rear axle; 1,040 kg. US size: 4.24 m long over the 5 mph bumpers, 1.61 m wide, 1.34 m high,
// 2.40 m between the axles, a 1.33 m track, 185/70SR13 radials. The SR5's face: four rectangular sealed-beam lamps
// either side of a black grille, aluminum bumpers with black rubber strips, door mirrors, a body-side molding.
defineCar('corolla81', {
  car: {
    fuel: 'carb',
    short: 'Corolla SR5', year: 1981, drive: 'rear', mass: 1040, r: 0.295, fd: 3.909, gears: [3.587, 2.022, 1.384, 1.0, 0.861], rev: 3.484,
    hp: 75, hpRpm: 4800, peakTq: 129, tqPeak: 2800, idle: 700, redline: 5800, gaugeMax: 8000, wb: 2.4, front: 0.54, cyl: 4, inertia: 4.5,
    grip: [0.87, 0.87], eyeH: 1.08, paint: '#b0472b', lowFrac: 0.72, cgH: 0.5, dragMul: 1.08,
    engine: '3T-C 1.8 pushrod four, carbureted: 75 hp at 4,800 rpm, 129 Nm at 2,800 rpm', note: 'Rear drive, a lazy torquey pushrod four and a five-speed. Slow, but it will slide',
    blurb: 'A 1981 Corolla SR5 Liftback: the last rear-drive Corolla before the AE86, a fastback hatch with quad square headlamps, the 1.8 pushrod 3T-C and a five-speed. Not quick, but balanced, and it hangs its tail out if you ask.',
    dims: {len: 4.24, wid: 1.61, hgt: 1.34},
    // Its real size: 4.24 m long, 1.61 wide, 1.34 high, axles 2.40 m apart, a 1.33 m track, 185/70SR13 tires
    shape: {track: 0.665, tw: 0.093, hub: '#b4b5b0', axles: [-1.2, 1.2], parts: parts(
      // The 5 mph bumper: an aluminum beam (a middle and two corners) with a black rubber strip along its face and black
      // end caps wrapping back to the fenders, the amber parking lamps under the strip, the black air dam below
      [['c', 1.97, 2.085, -0.45, 0.45, 0.3, 0.47]], sym('c', 1.97, 2.07, 0.45, 0.74, 0.3, 0.47), sym('k', 1.9, 2.04, 0.74, 0.79, 0.3, 0.47),
      full('k', 2.085, 2.1, 0.6, 0.36, 0.41), sym('am', 2.07, 2.088, 0.46, 0.64, 0.31, 0.35),
      full('k', 1.86, 1.97, 0.66, 0.21, 0.3),                                                               // the air dam
      // The face: a flat panel carrying the black grille with its chrome frame and badge, and the four rectangular
      // headlamps in black bezels; the fender fronts and the valance behind it
      nose(1.86, 1.965, 0.8, 0.3, 0.75, 0.34),
      full('k', 1.965, 1.98, 0.34, 0.5, 0.71), full('c', 1.98, 1.986, 0.34, 0.69, 0.71), full('c', 1.98, 1.986, 0.34, 0.5, 0.515),
      full('c', 1.986, 1.993, 0.06, 0.58, 0.63),                                                            // the badge
      sym('k', 1.965, 1.975, 0.34, 0.77, 0.52, 0.7),
      sym('hl', 1.975, 1.985, 0.36, 0.53, 0.56, 0.66), sym('hl', 1.975, 1.985, 0.57, 0.74, 0.56, 0.66),
      nose(1.54, 1.86, 0.805, 0.27, 0.765),
      // The hood over the front wheels, a step up to the black cowl at the windshield's foot; the arches left open
      full('p', 1.25, 1.54, 0.805, 0.6, 0.775), full('p', 0.86, 1.25, 0.805, 0.6, 0.79), full('p', 1.1, 1.86, 0.6, 0.765, 0.78),
      full('k', 0.8, 0.9, 0.74, 0.84, 0.865),
      full('k', 0.88, 1.52, 0.56, 0.2, 0.6),                                                                // the wheel wells
      sym('am', 1.7, 1.8, 0.805, 0.811, 0.6, 0.64),                                                         // side markers
      // The long doors, the sills, the rear quarters over the rear wheels and the tail under the hatch
      full('p', -0.86, 0.86, 0.805, 0.24, 0.865), sym('k', -0.86, 0.86, 0.79, 0.807, 0.22, 0.29),
      full('p', -1.54, -0.86, 0.805, 0.6, 0.88), full('k', -1.52, -0.88, 0.56, 0.2, 0.6),
      [['p', -2.02, -1.54, -0.3, 0.3, 0.27, 0.88]], sym('p', -2.02, -1.54, 0.3, 0.8, 0.27, 0.88),
      full('p', -2.02, -1.85, 0.76, 0.88, 0.93),                                                            // the hatch's lip
      sym('tl', -1.9, -1.8, 0.8, 0.806, 0.6, 0.64),                                                         // rear side markers
      // The body-side molding (fender, door, quarter) and the door handles
      sym('ks', 1.54, 1.9, 0.805, 0.812, 0.5, 0.53), sym('ks', -0.86, 0.86, 0.805, 0.812, 0.5, 0.53), sym('ks', -2.0, -1.54, 0.805, 0.812, 0.5, 0.53),
      sym('ks', -0.4, -0.28, 0.805, 0.812, 0.74, 0.765),
      // Mirrors on the doors, black
      sym('k', 0.6, 0.72, 0.805, 0.93, 0.88, 0.97), sym('k', 0.64, 0.7, 0.74, 0.805, 0.865, 0.9),
      // The greenhouse, narrower than the body: the windshield raked in steps, the side glass and the roof with its
      // chrome drip rails; the thin black B-pillar; then the long liftback glass sloping down to the tail between the
      // wide sail panels
      full('g', -0.95, 0.8, 0.74, 0.865, 1.0), full('g', -0.95, 0.56, 0.72, 1.0, 1.14), full('g', -0.95, 0.32, 0.7, 1.14, 1.29),
      full('r', -0.98, 0.32, 0.68, 1.29, 1.34), sym('c', -0.98, 0.32, 0.68, 0.692, 1.275, 1.295),
      sym('rk', -0.44, -0.38, 0.735, 0.745, 0.865, 1.0), sym('rk', -0.44, -0.38, 0.715, 0.725, 1.0, 1.14), sym('rk', -0.44, -0.38, 0.695, 0.705, 1.14, 1.29),
      full('g', -1.25, -0.95, 0.62, 0.88, 1.25), full('g', -1.55, -1.25, 0.6, 0.88, 1.12), full('g', -1.84, -1.55, 0.58, 0.88, 0.99),
      sym('r', -1.25, -0.95, 0.62, 0.72, 0.88, 1.25), sym('r', -1.55, -1.25, 0.6, 0.74, 0.88, 1.12), sym('r', -1.84, -1.55, 0.58, 0.76, 0.88, 0.99),
      full('k', -1.6, -1.56, 0.04, 0.99, 1.0),                                                              // the rear wiper's pivot
      // The tail: wide tail lamps either side, white reversing lamps inboard, the plate in a black recess between them,
      // the aluminum bumper and its rubber strip, the tailpipe on the left
      sym('tl', -2.04, -2.02, 0.34, 0.77, 0.62, 0.8), sym('w', -2.042, -2.02, 0.24, 0.34, 0.66, 0.77),
      full('k', -2.03, -2.02, 0.19, 0.58, 0.78), full('w', -2.036, -2.03, 0.152, 0.6, 0.75),
      [['c', -2.125, -2.02, -0.45, 0.45, 0.3, 0.47]], sym('c', -2.11, -2.02, 0.45, 0.74, 0.3, 0.47), sym('k', -2.06, -1.92, 0.74, 0.79, 0.3, 0.47),
      full('k', -2.14, -2.125, 0.6, 0.36, 0.41), full('k', -2.02, -1.9, 0.62, 0.22, 0.3),
      [['c', -2.12, -1.98, -0.52, -0.44, 0.2, 0.26]])},
    ix: {dash: '#1d1b19', trim: '#2b2724', hoodY: 0.64, wheel: 3, cluster: 'box', long: true},
    // The smooth body: a flat-sided, square-shouldered late-seventies shape, a blunt nose and tail, a flat hood. The
    // greenhouse: a moderately raked windshield, a flat roof, then the long liftback glass running down almost to the
    // tail between broad sail panels; door glass and a quarter window split by a thin black B-pillar. Quad lamps, grille,
    // tail lamps and moldings are patches; the aluminum bumpers with their rubber strips and end caps are solid parts.
    smooth: {
      W: 0.805, nose: [1.78, 1.98, 3.6], tail: [-1.86, -2.04, 3.8], arch: [0.355, 0.29], bulge: 0.03,
      zs: [[-2.04, 0.86], [-1.99, 0.915], [-1.88, 0.93], [-1.6, 0.9], [-1.1, 0.878], [0.0, 0.866], [0.8, 0.862], [0.86, 0.83], [0.95, 0.795],
        [1.3, 0.787], [1.7, 0.778], [1.92, 0.765], [1.98, 0.73]],
      cr: [[-2.04, 0], [-1.9, 0.008], [0.86, 0.0], [0.97, 0.018], [1.8, 0.014], [1.98, 0]],
      zb: [[-2.04, 0.32], [-1.97, 0.27], [-1.5, 0.245], [1.5, 0.235], [1.9, 0.23], [1.98, 0.28]],
      rt: [[-2.04, 0.06], [-1.8, 0.05], [-1.5, 0.035], [0.86, 0.035], [1.1, 0.05], [1.98, 0.05]], rb: 0.04,
      gh: {
        zr: [[-1.9, 0.92], [-1.84, 0.95], [-1.6, 1.035], [-1.3, 1.145], [-1.05, 1.25], [-0.9, 1.305], [-0.6, 1.332], [-0.2, 1.34], [0.1, 1.335],
          [0.3, 1.305], [0.45, 1.225], [0.6, 1.125], [0.75, 0.985], [0.84, 0.885], [0.87, 0.86]],
        Wb: [[-1.9, 0.68], [-1.5, 0.74], [-1.0, 0.765], [0.6, 0.765], [0.87, 0.72]],
        Wt: [[-1.9, 0.56], [-1.3, 0.63], [-0.9, 0.665], [0.2, 0.67], [0.87, 0.62]],
        ws: [0.3, 0.27], rw: [-0.9, -0.93], side: [0.82, -1.22, 0.75, 0.88], pillars: [[-0.44, -0.38, 'trim']], seal: 0.03},
      decals: [
        ['nose', -0.34, 0.34, 0.5, 0.71, 'trim'], ['nose', -0.34, 0.34, 0.69, 0.71, 'chrome', {off: 0.004}],
        ['nose', -0.34, 0.34, 0.5, 0.515, 'chrome', {off: 0.004}], ['nose', -0.06, 0.06, 0.58, 0.63, 'chrome', {off: 0.005}],   // grille, frame, badge
        ['nose', 0.34, 0.78, 0.52, 0.7, 'trim'],                                                              // the headlamp bezels
        ['nose', 0.36, 0.53, 0.56, 0.66, 'lens', {lens: 1, off: 0.005}], ['nose', 0.57, 0.74, 0.56, 0.66, 'lens', {lens: 1, off: 0.005}],
        ['side', 1.7, 1.8, 0.6, 0.64, 'amber'], ['side', -1.9, -1.8, 0.6, 0.64, 'red'],                       // side markers
        ['side', 1.54, 1.94, 0.5, 0.53, 'trim', {off: 0.004}], ['side', -0.86, 0.86, 0.5, 0.53, 'trim', {off: 0.004}],
        ['side', -2.0, -1.54, 0.5, 0.53, 'trim', {off: 0.004}],                                              // the body-side molding
        ['side', 0.84, 0.848, 0.27, 0.86, 'seam'], ['side', -0.446, -0.438, 0.27, 0.86, 'seam'],               // door shut lines
        ['side', -0.4, -0.28, 0.74, 0.765, 'trim', {off: 0.004}],                                              // door handles
        ['top', 0.95, 1.95, 0.72, 0.727, 'seam'], ['top', 0.84, 0.94, -0.74, 0.74, 'trim'],                   // hood shut lines, the cowl
        ['tail', 0.34, 0.8, 0.62, 0.8, 'red'],['tail', 0.24, 0.34, 0.66, 0.77, 'clear'],          // tail and reversing lamps
        ['tail', -0.19, 0.19, 0.58, 0.78, 'trim'], ['tail', -0.152, 0.152, 0.6, 0.75, 'plate', {off: 0.005}]],
      parts: [
        ['round', 1.97, 2.095, -0.74, 0.74, 0.3, 0.47, 'chrome', {rr: 0.03}], ['round', 2.075, 2.1, -0.6, 0.6, 0.36, 0.41, 'rubber', {rr: 0.01}],
        ['round', 1.9, 2.04, 0.72, 0.79, 0.3, 0.47, 'rubber', {rr: 0.025}], ['box', 2.07, 2.09, 0.46, 0.64, 0.31, 0.35, 'amber'],
        ['round', 1.86, 1.975, -0.66, 0.66, 0.21, 0.31, 'trim', {rr: 0.02}],                                  // the front bumper, air dam
        ['round', -2.13, -2.02, -0.74, 0.74, 0.3, 0.47, 'chrome', {rr: 0.03}], ['round', -2.14, -2.115, -0.6, 0.6, 0.36, 0.41, 'rubber', {rr: 0.01}],
        ['round', -2.06, -1.92, 0.72, 0.79, 0.3, 0.47, 'rubber', {rr: 0.025}],                                // the rear bumper
        ['round', 0.6, 0.72, 0.79, 0.93, 0.88, 0.97, 'trim', {rr: 0.03}],                                      // the mirrors
        ['box', -2.12, -1.98, -0.52, -0.44, 0.2, 0.26, 'chrome', {back: 'liner'}]],                            // the tailpipe
      wheel: {style: 'steel', hub: '#b4b5b0'}
    }
  },
  roster: {tier: 1, name: 'Toyota Corolla SR5 Liftback', price: 1800, years: [1980, 1982]},
  family: 'Toyota Corolla', gen: 'E70 SR5 (1979-83)',
  engine: ['Toyota 3T-C 1.8', 130], maker: 'toyota', engineCost: 500,
  swaps: ['corolla85', 'ae86', 'pickup', 'supra3', 'ls1'],
  sound: ['sohc', {rasp: 0.25, lope: 0.14, gain: 0.95}],
  autoBox: {gears: [2.45, 1.45, 1.0]},
  traffic: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.corolla81.cab3d = {parts: CARS.corolla81.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.95, 0.8, -0.74, 0.74, 0.865, 1.29]])};
