// The 1993 Pontiac Grand Am GT coupe (fourth generation, the 1992-98 N-body): front drive, the high-output Quad 4 2.3
// twin cam (175 hp at 6,200 rpm, 160 lb-ft at 5,200) and the Getrag five-speed. 4.75 m long, 1.715 wide, 1.35 high,
// 2.626 m between the axles, 1.41 m track, 205/55R16 tires on the GT's alloys, about 1,260 kg. The 1992 restyle: a low
// nose with a body-colored beak and slim flush headlamps, the twin intakes split in the bumper with fog lamps beside
// them, ribbed cladding in body color along the bumpers and sills, a steeply raked windshield, a long coupe door with a
// fixed quarter window, a high short deck with the GT's wing and a full-width band of tail lamps
CARS.grandam93 = rosterCar('grandam93', {
  short: 'Grand Am GT', year: 1993, drive: 'front', mass: 1260, r: 0.31, fd: 3.94, gears: [3.58, 2.02, 1.35, 0.98, 0.69], rev: 3.31,
  hp: 175, hpRpm: 6200, peakTq: 217, tqPeak: 5200, idle: 800, redline: 7000, gaugeMax: 8000, wb: 2.63, front: 0.63, cyl: 4, inertia: 4.5,
  grip: [0.95, 0.95], eyeH: 1.05, eyeHor: 0.44, paint: '#1f5a3a', frontDriveShare: 0.5, lowFrac: 0.6,
  engine: 'Quad 4 2.3 HO: 175 hp at 6,200 rpm, 217 Nm at 5,200 rpm', note: 'The buzzy Quad 4 wants every rev. Loud, crude and quick',
  blurb: 'A 1993 Grand Am GT coupe: ribbed cladding, a wing, and the high-output Quad 4 twin cam that sounds like a sewing machine at 7,000.',
  dims: {len: 4.747, wid: 1.715, hgt: 1.351},
  // Its real size: 4.747 m long, 1.715 wide, 1.351 high, axles 2.626 m apart (0.99 m overhang in front, 1.13 behind),
  // 1.41 m track, 205/55R16 tires (the rolling radius is kept at 0.31)
  shape: {track: 0.705, tw: 0.1, hub: '#b9bbb8', axles: [-1.313, 1.313], parts: parts(
    // The bumper in body color: a middle and two rounded corners, its ribbed sides running back to the arch, the black
    // lip under it, the twin intakes split by a body-colored bar, and the GT's fog lamps outboard of them
    full('p', 2.1, 2.29, 0.62, 0.19, 0.5), sym('p', 1.98, 2.21, 0.62, 0.8, 0.19, 0.5), sym('p', 1.68, 1.98, 0.8, 0.85, 0.19, 0.52),
    full('k', 2.14, 2.3, 0.72, 0.16, 0.19),
    full('k', 2.29, 2.296, 0.5, 0.25, 0.37), full('p', 2.296, 2.3, 0.05, 0.25, 0.37),
    sym('hlt', 2.21, 2.218, 0.63, 0.77, 0.27, 0.34),
    // Above it the beak with the badge, and the slim flush headlamps reaching round toward the fenders, amber corner
    // lamps at their outer ends
    full('p', 2.1, 2.303, 0.36, 0.5, 0.645), full('c', 2.303, 2.308, 0.045, 0.555, 0.6),
    sym('p', 1.95, 2.18, 0.36, 0.85, 0.5, 0.56),
    sym('hl', 2.0, 2.19, 0.36, 0.72, 0.56, 0.645), sym('am', 1.94, 2.13, 0.72, 0.84, 0.56, 0.64),
    // The hood rising from the nose to the cowl over the fenders, the arches left open round the tires with their top
    // corners rounded, and the black wheel wells
    full('p', 1.68, 2.08, 0.85, 0.5, 0.7), full('p', 1.3, 1.68, 0.85, 0.7, 0.76), full('p', 0.97, 1.3, 0.85, 0.7, 0.81),
    full('p', 0.72, 0.97, 0.85, 0.19, 0.855), full('k', 0.68, 0.78, 0.77, 0.855, 0.875),
    sym('p', 1.58, 1.68, 0.81, 0.85, 0.55, 0.7), sym('p', 0.97, 1.07, 0.81, 0.85, 0.55, 0.7),
    full('k', 0.99, 1.66, 0.595, 0.26, 0.7),
    // The long coupe doors to the belt, the ribbed cladding standing proud along the sills, door seams and handles
    full('p', -0.97, 0.72, 0.85, 0.19, 0.89),
    sym('p', -0.97, 0.97, 0.845, 0.8575, 0.18, 0.4), sym('ks', -0.97, 0.97, 0.8575, 0.86, 0.26, 0.27), sym('ks', -0.97, 0.97, 0.8575, 0.86, 0.32, 0.33),
    sym('k', 0.715, 0.723, 0.85, 0.853, 0.4, 0.855), sym('k', -0.58, -0.572, 0.85, 0.853, 0.4, 0.89),
    sym('ks', -0.46, -0.33, 0.85, 0.858, 0.77, 0.795),
    // The rear quarters over the open arches and their wells, the tail rising to the high deck, the trunk lid
    full('p', -1.68, -0.97, 0.85, 0.7, 0.93), sym('p', -1.07, -0.97, 0.81, 0.85, 0.55, 0.7), sym('p', -1.68, -1.58, 0.81, 0.85, 0.55, 0.7),
    full('k', -1.66, -0.99, 0.595, 0.26, 0.7),
    full('p', -2.38, -1.68, 0.85, 0.19, 0.96), full('p', -2.39, -1.58, 0.8, 0.96, 0.985),
    sym('p', -2.3, -1.68, 0.845, 0.8575, 0.18, 0.4), sym('ks', -2.3, -1.68, 0.8575, 0.86, 0.26, 0.27), sym('ks', -2.3, -1.68, 0.8575, 0.86, 0.32, 0.33),
    sym('p', 1.68, 2.0, 0.845, 0.8575, 0.2, 0.4),
    // The full-width band of tail lamps: red outer lamps wrapping onto the quarters, the dark red middle with the
    // reversing lamps in it
    sym('tl', -2.39, -2.38, 0.42, 0.83, 0.68, 0.88), sym('tl', -2.38, -2.24, 0.85, 0.855, 0.7, 0.88),
    full('tr', -2.388, -2.38, 0.42, 0.68, 0.88), sym('w', -2.392, -2.388, 0.3, 0.42, 0.7, 0.76),
    // The rear bumper with its ribs, the plate in its recess, the lip under it, the tailpipe on the left
    full('p', -2.443, -2.38, 0.8, 0.19, 0.6), sym('p', -2.43, -2.3, 0.8, 0.845, 0.19, 0.58),
    sym('k', -2.447, -2.443, 0.2, 0.74, 0.32, 0.33), sym('k', -2.447, -2.443, 0.2, 0.74, 0.38, 0.39),
    full('w', -2.447, -2.443, 0.155, 0.4, 0.55), full('k', -2.42, -2.26, 0.72, 0.16, 0.19),
    [['c', -2.46, -2.36, -0.58, -0.5, 0.18, 0.24]],
    // The GT's wing on two stands across the deck
    sym('s', -2.27, -2.17, 0.56, 0.62, 0.985, 1.06), full('s', -2.4, -2.12, 0.76, 1.06, 1.095),
    // Black mirrors on the door corners
    sym('k', 0.52, 0.66, 0.85, 0.98, 0.9, 0.99), sym('k', 0.58, 0.7, 0.8, 0.852, 0.88, 0.96),
    // The greenhouse, narrower than the body: the windshield raked well back in steps, the long door glass, the roof
    // reaching forward to the header, the fixed quarter window and the steep rear window over the deck
    full('g', -0.98, 0.72, 0.79, 0.89, 1.03), full('g', -0.98, 0.4, 0.75, 1.03, 1.17), full('g', -0.98, 0.1, 0.7, 1.17, 1.3),
    full('r', -0.98, 0.14, 0.66, 1.3, 1.351),
    full('g', -1.25, -0.98, 0.64, 0.93, 1.25), full('g', -1.48, -1.25, 0.62, 0.95, 1.13), full('g', -1.64, -1.48, 0.6, 0.97, 1.03),
    // The black B-pillar between door glass and quarter window, and the wide body-colored C-pillar and sail
    sym('rk', -0.6, -0.54, 0.785, 0.795, 0.89, 1.03), sym('rk', -0.6, -0.54, 0.745, 0.755, 1.03, 1.17), sym('rk', -0.6, -0.54, 0.695, 0.705, 1.17, 1.3),
    sym('r', -0.98, -0.84, 0.765, 0.795, 0.89, 1.03), sym('r', -0.98, -0.88, 0.725, 0.755, 1.03, 1.17), sym('r', -0.98, -0.9, 0.675, 0.705, 1.17, 1.3),
    sym('r', -1.25, -0.98, 0.64, 0.79, 0.92, 1.25), sym('r', -1.48, -1.25, 0.62, 0.78, 0.94, 1.13), sym('r', -1.64, -1.48, 0.6, 0.76, 0.96, 1.03),
    // The black window frames along the belt
    sym('k', -0.84, 0.7, 0.79, 0.795, 0.885, 0.9))},
  // Pontiac's wraparound cockpit dash, the console angled toward the driver
  ix: {dash: '#18181b', trim: '#25252a', hoodY: 0.64, wheel: 4, cluster: 'pod', wrap: true},
  // The smooth body: a low wedge with a sloping nose, the hood rising to the cowl, a windshield raked well back, a short
  // roof and a steep rear window onto the high, short deck; the belt line climbs toward the tail. The beak, slim lamps,
  // split intakes, fog lamps, the cladding's ribs and the tail-lamp band are patches; mirrors, lip, wing and tailpipe
  // are parts; the GT's five-spoke alloys
  smooth: {
    W: 0.8575, nose: [1.85, 2.303, 2.4], tail: [-2.12, -2.443, 2.8], arch: [0.375, 0.31], track: 0.705,
    zs: [[-2.443, 0.6], [-2.42, 0.86], [-2.36, 0.95], [-2.1, 0.978], [-1.65, 0.985], [-1.2, 0.95], [-0.6, 0.9], [0.0, 0.89], [0.7, 0.865],
      [0.95, 0.81], [1.3, 0.762], [1.68, 0.71], [2.0, 0.67], [2.2, 0.63], [2.303, 0.56]],                  // the shoulder: deck, belt line, fender tops
    cr: [[-2.443, 0], [-2.3, 0.015], [-1.72, 0.015], [-1.62, 0], [0.74, 0], [0.9, 0.025], [2.1, 0.025], [2.303, 0]],   // crown of the deck and hood
    zb: [[-2.443, 0.3], [-2.41, 0.2], [-2.25, 0.175], [-1.0, 0.17], [1.0, 0.17], [2.2, 0.175], [2.28, 0.2], [2.303, 0.3]],
    rt: [[-2.443, 0.09], [-1.7, 0.09], [-1.3, 0.05], [0.7, 0.05], [1.0, 0.09], [2.303, 0.09]],
    gh: {
      zr: [[-1.66, 0.985], [-1.58, 1.02], [-1.45, 1.09], [-1.25, 1.2], [-1.05, 1.285], [-0.85, 1.33], [-0.5, 1.351], [-0.2, 1.348],
        [0.0, 1.335], [0.15, 1.3], [0.35, 1.2], [0.55, 1.07], [0.7, 0.955], [0.8, 0.86]],                      // the greenhouse's top line
      Wb: [[-1.66, 0.7], [-1.3, 0.77], [0.5, 0.79], [0.8, 0.74]], Wt: [[-1.66, 0.58], [-1.0, 0.65], [-0.4, 0.665], [0.2, 0.65], [0.8, 0.58]],
      ws: [0.12, 0.09], rw: [-0.95, -0.98], side: [0.7, -1.02, 0.9, 0.92], pillars: [[-0.6, -0.54, 'trim']]},
    decals: [
      ['side', -2.3, 2.0, 0.4, 0.405, 'seam'], ['side', -2.3, 2.0, 0.26, 0.27, 'seam'], ['side', -2.3, 2.0, 0.32, 0.33, 'seam'],   // the cladding's top edge and ribs
      ['side', 0.715, 0.723, 0.4, 0.86, 'seam'], ['side', -0.58, -0.572, 0.4, 0.89, 'seam'],                  // door shut lines
      ['side', -0.46, -0.33, 0.77, 0.795, 'trim', {off: 0.004}],                                             // door handles
      ['side', 1.95, 2.1, 0.56, 0.64, 'amber'], ['side', -2.4, -2.24, 0.7, 0.88, 'red'],                     // corner and tail lamps wrapping round
      ['nose', 0.36, 0.72, 0.56, 0.645, 'lens', {lens: 1}], ['nose', 0.72, 0.88, 0.56, 0.64, 'amber'],      // the slim headlamps and corner lamps
      ['nose', -0.045, 0.045, 0.555, 0.6, 'chrome', {off: 0.005}],                                          // the badge on the beak
      ['nose', -0.5, 0.5, 0.25, 0.37, 'trim'], ['nose', -0.05, 0.05, 0.25, 0.37, 'paint', {off: 0.005}],    // the split intakes
      ['nose', 0.63, 0.77, 0.27, 0.34, 'clear'], ['nose', -1.0, 1.0, 0.5, 0.506, 'seam'],                   // fog lamps, the bumper's top edge
      ['tail', 0.42, 0.9, 0.68, 0.88, 'red'], ['tail', -0.42, 0.42, 0.68, 0.88, 'dred'], ['tail', 0.3, 0.42, 0.7, 0.76, 'clear', {off: 0.004}],   // the tail-lamp band
      ['tail', -0.155, 0.155, 0.4, 0.55, 'plate'], ['tail', 0.2, 0.9, 0.32, 0.33, 'seam'], ['tail', 0.2, 0.9, 0.38, 0.39, 'seam'],   // plate, bumper ribs
      ['tail', -1.0, 1.0, 0.6, 0.606, 'seam'],                                                               // the bumper's top edge
      ['top', 0.9, 2.0, 0.7, 0.708, 'seam'], ['top', 0.7, 0.8, -0.74, 0.74, 'trim'],                         // hood shut lines, the cowl
      ['top', -2.36, -1.66, 0.72, 0.728, 'seam'], ['top', -1.665, -1.657, -0.72, 0.72, 'seam']],            // trunk lid
    parts: [
      ['round', 0.52, 0.66, 0.79, 0.98, 0.89, 0.99, 'trim', {rr: 0.03}],                                     // the mirrors
      ['round', 2.08, 2.25, -0.7, 0.7, 0.16, 0.2, 'trim', {rr: 0.01}],                                       // the lip under the bumper
      ['box', -2.46, -2.36, -0.58, -0.5, 0.18, 0.24, 'chrome', {back: 'liner'}],                             // the tailpipe
      ['round', -2.4, -2.12, -0.76, 0.76, 1.055, 1.095, 'paint', {rr: 0.016}],                               // the GT's wing on two stands
      ['round', -2.27, -2.17, 0.56, 0.62, 0.97, 1.065, 'paint', {rr: 0.02}]],
    wheel: {style: 'alloy', spokes: 5, hub: '#b9bbb8'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.grandam93.cab3d = {parts: CARS.grandam93.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.98, 0.72, -0.79, 0.79, 0.89, 1.3]])};
