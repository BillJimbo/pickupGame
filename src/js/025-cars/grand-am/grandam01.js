// The 2001 Pontiac Grand Am SE coupe (fifth generation, the 1999-2005 N-body, the last Grand Am): front drive, the 2.4
// Twin Cam LD9 (150 hp at 5,600 rpm, 155 lb-ft at 4,400) and the five-speed manual it could still be had with. 4.73 m
// long, 1.79 wide, 1.40 high, 2.718 m between the axles, 1.50 m track, 215/60R15 tires on alloys, about 1,350 kg.
// The most Pontiac Pontiac: twin "nostril" grilles either side of a body-colored beak, big swept-back headlamps, a wide
// lower intake with round fog lamps, heavily ribbed cladding along the sills and bumpers, flared arches, a long coupe
// door, a high deck with a spoiler and big wraparound tail lamps
CARS.grandam01 = rosterCar('grandam01', {
  short: 'Grand Am SE', year: 2001, drive: 'front', mass: 1350, r: 0.31, fd: 3.94, gears: [3.58, 2.02, 1.35, 0.98, 0.69], rev: 3.31,
  hp: 150, hpRpm: 5600, peakTq: 210, tqPeak: 4400, idle: 750, redline: 6500, gaugeMax: 7000, wb: 2.72, front: 0.62, cyl: 4, inertia: 4,
  grip: [0.95, 0.95], eyeH: 1.05, eyeHor: 0.44, paint: '#6a6e74', frontDriveShare: 0.5, lowFrac: 0.65,
  engine: '2.4 Twin Cam: 150 hp at 5,600 rpm, 210 Nm at 4,400 rpm', note: 'The last Grand Am. Cladding, a big wing and a five-speed',
  blurb: 'A 2001 Grand Am SE coupe: the most Pontiac Pontiac, all ribs and cladding, with the 2.4 Twin Cam and a rare manual.',
  dims: {len: 4.732, wid: 1.788, hgt: 1.4},
  // Its real size: 4.732 m long, 1.788 wide, 1.40 high, axles 2.718 m apart (0.97 m overhang in front, 1.045 behind),
  // 1.50 m track, 215/60R15 tires (the rolling radius is kept at 0.31)
  shape: {track: 0.75, tw: 0.1075, hub: '#b4b6b6', axles: [-1.359, 1.359], parts: parts(
    // The bumper: a middle and two rounded corners in body color, its ribbed sides running back to the arch, the black
    // lip under it, the wide lower intake and the round fog lamps at its outer corners
    full('p', 2.15, 2.32, 0.64, 0.2, 0.56), sym('p', 2.02, 2.25, 0.64, 0.84, 0.2, 0.56), sym('p', 1.72, 2.02, 0.84, 0.886, 0.2, 0.58),
    full('k', 2.18, 2.33, 0.72, 0.17, 0.2),
    full('k', 2.32, 2.326, 0.42, 0.24, 0.37), sym('hlt', 2.25, 2.258, 0.58, 0.7, 0.26, 0.34),
    // Above it the body-colored beak with the badge, the twin nostril grilles either side of it, and the big
    // headlamps sweeping back onto the fenders with the amber turn lamps at their outer ends
    full('p', 2.16, 2.329, 0.12, 0.56, 0.73), full('c', 2.329, 2.334, 0.04, 0.6, 0.67),
    sym('p', 2.1, 2.3, 0.12, 0.4, 0.56, 0.585), sym('k', 2.12, 2.305, 0.12, 0.4, 0.585, 0.71), sym('p', 2.1, 2.3, 0.12, 0.4, 0.71, 0.74),
    sym('p', 1.95, 2.24, 0.4, 0.886, 0.56, 0.6),
    sym('hl', 2.0, 2.24, 0.4, 0.74, 0.6, 0.75), sym('am', 1.92, 2.18, 0.74, 0.86, 0.62, 0.74),
    // The hood rising from the nose to the cowl over the fenders; the flared arches left open round the tires with
    // their top corners rounded, the arch lips standing out a little, and the black wheel wells
    full('p', 1.72, 2.16, 0.886, 0.56, 0.77), full('p', 1.36, 1.72, 0.886, 0.72, 0.83), full('p', 1.0, 1.36, 0.886, 0.72, 0.88),
    full('p', 0.78, 1.0, 0.886, 0.2, 0.915), full('k', 0.74, 0.84, 0.8, 0.915, 0.935),
    sym('p', 1.62, 1.72, 0.85, 0.886, 0.57, 0.72), sym('p', 1.0, 1.1, 0.85, 0.886, 0.57, 0.72),
    sym('p', 1.0, 1.72, 0.886, 0.894, 0.69, 0.74),
    full('k', 1.03, 1.69, 0.635, 0.26, 0.72),
    // The long coupe doors to the belt, the heavily ribbed cladding standing proud along the sills, door seams, handles
    full('p', -1.0, 0.78, 0.886, 0.2, 0.95),
    sym('p', -0.98, 0.98, 0.88, 0.894, 0.18, 0.46),
    sym('ks', -0.98, 0.98, 0.894, 0.898, 0.27, 0.28), sym('ks', -0.98, 0.98, 0.894, 0.898, 0.35, 0.36),
    sym('k', 0.775, 0.783, 0.886, 0.889, 0.46, 0.915), sym('k', -0.66, -0.652, 0.886, 0.889, 0.46, 0.95),
    sym('ks', -0.56, -0.42, 0.886, 0.894, 0.82, 0.845),
    // The rear quarters over the flared arches and their wells, the tail up to the high deck, the trunk lid
    full('p', -1.72, -1.0, 0.886, 0.72, 0.99), sym('p', -1.1, -1.0, 0.85, 0.886, 0.57, 0.72), sym('p', -1.72, -1.62, 0.85, 0.886, 0.57, 0.72),
    sym('p', -1.72, -1.0, 0.886, 0.894, 0.69, 0.74),
    full('k', -1.69, -1.03, 0.635, 0.26, 0.72),
    full('p', -2.34, -1.72, 0.886, 0.2, 1.02), full('p', -2.36, -1.58, 0.84, 1.02, 1.035),
    sym('p', -2.28, -1.74, 0.88, 0.894, 0.18, 0.46),
    sym('ks', -2.28, -1.74, 0.894, 0.898, 0.27, 0.28), sym('ks', -2.28, -1.74, 0.894, 0.898, 0.35, 0.36),
    sym('p', 1.74, 2.0, 0.88, 0.894, 0.2, 0.46),
    // The big tail lamps wrapping round onto the quarters, the reversing lamps in them, the badge on the panel between
    sym('tl', -2.35, -2.34, 0.36, 0.84, 0.72, 0.92), sym('tl', -2.34, -2.2, 0.886, 0.891, 0.74, 0.92),
    sym('w', -2.354, -2.35, 0.4, 0.5, 0.76, 0.84), full('c', -2.352, -2.346, 0.05, 0.8, 0.86),
    // The rear bumper with its ribs, the plate in its recess, the lip under it, the tailpipe on the left
    full('p', -2.404, -2.34, 0.84, 0.2, 0.66), sym('p', -2.39, -2.28, 0.84, 0.886, 0.2, 0.64),
    sym('k', -2.408, -2.404, 0.22, 0.78, 0.33, 0.34), sym('k', -2.408, -2.404, 0.22, 0.78, 0.39, 0.4),
    full('w', -2.408, -2.404, 0.155, 0.44, 0.59), full('k', -2.38, -2.22, 0.74, 0.17, 0.2),
    [['c', -2.42, -2.32, -0.6, -0.52, 0.18, 0.24]],
    // The spoiler on two stands across the deck
    sym('s', -2.22, -2.12, 0.58, 0.64, 1.035, 1.1), full('s', -2.36, -2.08, 0.78, 1.1, 1.13),
    // Black mirrors on the door corners
    sym('k', 0.56, 0.7, 0.886, 1.01, 0.96, 1.05), sym('k', 0.62, 0.74, 0.84, 0.888, 0.94, 1.02),
    // The greenhouse, narrower than the body: the windshield raked in steps, the long door glass, the roof reaching
    // forward to the header, the quarter window and the rear window sloping to the deck
    full('g', -1.0, 0.78, 0.82, 0.95, 1.09), full('g', -1.0, 0.46, 0.78, 1.09, 1.23), full('g', -1.0, 0.14, 0.73, 1.23, 1.35),
    full('r', -1.0, 0.2, 0.69, 1.35, 1.4),
    full('g', -1.26, -1.0, 0.67, 0.99, 1.3), full('g', -1.46, -1.26, 0.65, 1.0, 1.18), full('g', -1.6, -1.46, 0.63, 1.02, 1.08),
    // The black B-pillar behind the door glass, and the wide body-colored C-pillar and sail
    sym('rk', -0.66, -0.6, 0.815, 0.825, 0.95, 1.09), sym('rk', -0.66, -0.6, 0.775, 0.785, 1.09, 1.23), sym('rk', -0.66, -0.6, 0.725, 0.735, 1.23, 1.35),
    sym('r', -1.0, -0.86, 0.795, 0.825, 0.95, 1.09), sym('r', -1.0, -0.9, 0.755, 0.785, 1.09, 1.23), sym('r', -1.0, -0.92, 0.705, 0.735, 1.23, 1.35),
    sym('r', -1.26, -1.0, 0.67, 0.82, 0.98, 1.3), sym('r', -1.46, -1.26, 0.65, 0.8, 0.99, 1.18), sym('r', -1.6, -1.46, 0.63, 0.78, 1.01, 1.08),
    // The black window frames along the belt
    sym('k', -0.86, 0.76, 0.82, 0.826, 0.945, 0.96))},
  // Pontiac's cockpit dash, the console angled toward the driver
  ix: {dash: '#1a1a1d', trim: '#28282d', hoodY: 0.64, wheel: 4, cluster: 'pod', wrap: true},
  // The smooth body: a taller, rounder coupe than the 1990s one, the nose dropping to the beak between the nostrils, the
  // hood rising to the cowl, a raked windshield and a domed roof, the rear window sloping onto the high deck, the belt
  // line climbing toward the tail. Headlamps, nostrils, intake, fog lamps, the cladding's ribs and the tail lamps are
  // patches; mirrors, lip, spoiler and tailpipe are parts; five-spoke alloys
  smooth: {
    W: 0.894, nose: [1.85, 2.329, 2.3], tail: [-2.08, -2.404, 2.8], arch: [0.385, 0.33], track: 0.75,
    zs: [[-2.404, 0.66], [-2.38, 0.92], [-2.3, 1.0], [-2.1, 1.025], [-1.62, 1.032], [-1.2, 1.0], [-0.6, 0.96], [0.0, 0.95], [0.75, 0.925],
      [1.0, 0.875], [1.36, 0.825], [1.72, 0.775], [2.05, 0.735], [2.25, 0.69], [2.329, 0.61]],              // the shoulder: deck, belt line, fender tops
    cr: [[-2.404, 0], [-2.3, 0.015], [-1.72, 0.015], [-1.62, 0], [0.78, 0], [0.92, 0.025], [2.15, 0.025], [2.329, 0]],   // crown of the deck and hood
    zb: [[-2.404, 0.32], [-2.37, 0.2], [-2.2, 0.175], [-1.0, 0.17], [1.0, 0.17], [2.25, 0.18], [2.31, 0.21], [2.329, 0.32]],
    rt: [[-2.404, 0.09], [-1.7, 0.09], [-1.3, 0.05], [0.7, 0.05], [1.0, 0.09], [2.329, 0.09]],
    gh: {
      zr: [[-1.62, 1.032], [-1.55, 1.07], [-1.42, 1.14], [-1.22, 1.25], [-1.02, 1.335], [-0.8, 1.383], [-0.45, 1.4], [-0.15, 1.396],
        [0.02, 1.378], [0.18, 1.335], [0.4, 1.205], [0.6, 1.075], [0.76, 0.975], [0.84, 0.92]],                // the greenhouse's top line
      Wb: [[-1.62, 0.72], [-1.3, 0.8], [0.5, 0.82], [0.84, 0.77]], Wt: [[-1.62, 0.6], [-1.0, 0.67], [-0.4, 0.69], [0.2, 0.68], [0.84, 0.6]],
      ws: [0.16, 0.13], rw: [-1.0, -1.03], side: [0.76, -1.08, 0.75, 0.97], pillars: [[-0.66, -0.6, 'trim']]},
    decals: [
      ['side', -2.28, 2.0, 0.46, 0.466, 'seam'], ['side', -2.28, 2.0, 0.25, 0.26, 'seam'], ['side', -2.28, 2.0, 0.31, 0.32, 'seam'],
      ['side', -2.28, 2.0, 0.37, 0.38, 'seam'],                                                              // the cladding's top edge and ribs
      ['side', 0.775, 0.783, 0.46, 0.915, 'seam'], ['side', -0.66, -0.652, 0.46, 0.95, 'seam'],              // door shut lines
      ['side', -0.56, -0.42, 0.82, 0.845, 'trim', {off: 0.004}],                                             // door handles
      ['side', 1.96, 2.14, 0.63, 0.74, 'amber'], ['side', -2.36, -2.2, 0.74, 0.92, 'red'],                   // turn and tail lamps wrapping round
      ['nose', 0.4, 0.76, 0.6, 0.75, 'lens', {lens: 1}], ['nose', 0.76, 0.9, 0.62, 0.74, 'amber'],          // the big headlamps and turn lamps
      ['nose', 0.12, 0.38, 0.59, 0.705, 'trim'], ['nose', -0.04, 0.04, 0.6, 0.67, 'chrome', {off: 0.005}],  // the twin nostrils and the badge between
      ['nose', -0.42, 0.42, 0.24, 0.37, 'trim'], ['nose', 0.58, 0.7, 0.26, 0.34, 'clear'],                  // the lower intake and the fog lamps
      ['nose', -1.0, 1.0, 0.56, 0.566, 'seam'],                                                              // the bumper's top edge
      ['tail', 0.36, 0.95, 0.72, 0.92, 'red'], ['tail', 0.4, 0.5, 0.76, 0.84, 'clear', {off: 0.004}],       // tail lamps and reversing lamps
      ['tail', -0.05, 0.05, 0.8, 0.86, 'chrome'], ['tail', -0.155, 0.155, 0.44, 0.59, 'plate'],             // badge, plate
      ['tail', 0.22, 0.95, 0.33, 0.34, 'seam'], ['tail', 0.22, 0.95, 0.39, 0.4, 'seam'], ['tail', -1.0, 1.0, 0.66, 0.666, 'seam'],   // bumper ribs, top edge
      ['top', 0.95, 2.05, 0.72, 0.728, 'seam'], ['top', 0.74, 0.84, -0.76, 0.76, 'trim'],                    // hood shut lines, the cowl
      ['top', -2.32, -1.62, 0.74, 0.748, 'seam'], ['top', -1.625, -1.617, -0.74, 0.74, 'seam']],            // trunk lid
    parts: [
      ['round', 0.56, 0.7, 0.8, 1.01, 0.95, 1.05, 'trim', {rr: 0.03}],                                       // the mirrors
      ['round', 2.1, 2.28, -0.72, 0.72, 0.17, 0.2, 'trim', {rr: 0.01}],                                      // the lip under the bumper
      ['box', -2.42, -2.32, -0.6, -0.52, 0.18, 0.24, 'chrome', {back: 'liner'}],                             // the tailpipe
      ['round', -2.36, -2.08, -0.78, 0.78, 1.095, 1.13, 'paint', {rr: 0.016}],                               // the spoiler on two stands
      ['round', -2.22, -2.12, 0.58, 0.64, 1.02, 1.105, 'paint', {rr: 0.02}]],
    wheel: {style: 'alloy', spokes: 5, hub: '#b4b6b6'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.grandam01.cab3d = {parts: CARS.grandam01.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.0, 0.78, -0.82, 0.82, 0.95, 1.35]])};
