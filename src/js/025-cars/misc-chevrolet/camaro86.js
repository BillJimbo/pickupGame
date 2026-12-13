// The 1986 Chevrolet Camaro Z28 (third generation, 1982-92): the 5.0 V8 (190 hp at 4,800 rpm, 325 Nm at 3,200) and the
// Borg-Warner T-5 five-speed. Its size: 4.87 m long (the Z28 with its ground-effects fascias and skirts), 1.85 m wide,
// 1.27 m high, 2.565 m between the axles, a 1.54 m track in front and 1.57 at the back, 215/65R15 tires on the Z28's
// five-spoke alloys. A long, low wedge: the pointed nose with two small rectangular headlamps a side recessed under the
// hood's edge, the air dam and its slot intake, the long hood with its two louvered vents, a very raked windshield, the
// T-top roof, the huge curved glass hatch falling to a short deck with a lip spoiler, ground-effects skirts, and the
// full-width ribbed tail lamps either side of a black center panel
CARS.camaro86 = rosterCar('camaro86', {
  short: 'Camaro Z28', year: 1986, drive: 'rear', mass: 1500, r: 0.32, fd: 3.42, gears: [2.95, 1.94, 1.34, 1.0, 0.73], rev: 2.76,
  hp: 190, hpRpm: 4800, peakTq: 325, tqPeak: 3200, idle: 650, redline: 5200, gaugeMax: 6000, wb: 2.56, front: 0.57, cyl: 8, inertia: 3,
  grip: [1, 1], eyeH: 1.08, eyeHor: 0.44, paint: '#7d1518', lowFrac: 0.72, idleTq: 0.35,
  engine: '5.0 V8: 190 hp at 4,800 rpm, 325 Nm at 3,200 rpm', note: 'Long hood, T-tops and a lazy V8. It runs out of breath early',
  blurb: 'A 1986 Camaro Z28: T-tops, a long low hood and a high-output 5.0 V8. Loud, proud and a little loose in the back. Mullet optional.',
  dims: {len: 4.87, wid: 1.85, hgt: 1.27},
  // Its real size: 4.87 m long, 1.85 wide, 1.27 high, axles 2.56 m apart, track 1.54 / 1.57 m, 215 mm tires on 15s
  shape: {track: 0.775, tw: 0.11, hub: '#b9bbb8', axles: [-1.28, 1.28], parts: parts(
    // The pointed nose: the black air dam under the fascia, its middle and its corners sweeping back, the slot intake and
    // the amber parking lamps low in its face
    full('k', 2.05, 2.28, 0.82, 0.14, 0.2),
    [['p', 2.05, 2.33, -0.42, 0.42, 0.2, 0.46]], sym('p', 2.0, 2.27, 0.42, 0.72, 0.2, 0.46), sym('p', 1.66, 2.14, 0.72, 0.9, 0.2, 0.5),
    full('k', 2.33, 2.336, 0.36, 0.25, 0.34), sym('am', 2.27, 2.276, 0.48, 0.68, 0.26, 0.33),
    // Above it the headlamp band: two small rectangular lamps a side in a black recess, the slotted grille between
    // them and the badge (a plain bar here); the front edge of the hood over them
    [['p', 2.05, 2.27, -0.42, 0.42, 0.46, 0.6]], sym('p', 2.0, 2.22, 0.42, 0.84, 0.46, 0.6), sym('p', 1.66, 2.08, 0.84, 0.9, 0.5, 0.64),
    sym('k', 2.22, 2.226, 0.43, 0.83, 0.48, 0.585), sym('hl', 2.226, 2.232, 0.45, 0.62, 0.495, 0.57), sym('hl', 2.226, 2.232, 0.65, 0.81, 0.495, 0.57),
    full('k', 2.27, 2.276, 0.3, 0.5, 0.575), full('c', 2.276, 2.281, 0.06, 0.52, 0.55),
    full('p', 1.9, 2.21, 0.86, 0.6, 0.64),
    // The long hood rising to the cowl over the front fenders, its two louvered vents, the black cowl at the windshield
    full('p', 1.66, 2.0, 0.9, 0.2, 0.69), full('p', 1.55, 1.9, 0.9, 0.69, 0.7), full('p', 1.2, 1.55, 0.9, 0.69, 0.75),
    full('p', 0.9, 1.2, 0.9, 0.69, 0.8), full('p', 0.6, 0.9, 0.9, 0.69, 0.84),
    sym('k', 1.25, 1.5, 0.3, 0.58, 0.75, 0.756), sym('p', 1.27, 1.48, 0.33, 0.55, 0.756, 0.76),
    full('k', 0.58, 0.72, 0.8, 0.84, 0.865),
    // The front arches, open round the tire, a lip round each, and the black wheel wells
    full('k', 0.92, 1.64, 0.62, 0.2, 0.69),
    sym('p', 0.9, 1.66, 0.9, 0.925, 0.66, 0.72), sym('p', 1.62, 1.66, 0.88, 0.925, 0.3, 0.66), sym('p', 0.9, 0.94, 0.88, 0.925, 0.3, 0.66),
    // The long doors, the ground-effects skirts under them, the rear quarters over their arches
    full('p', -0.9, 0.9, 0.9, 0.2, 0.69), full('p', -0.9, 0.6, 0.9, 0.69, 0.875),
    sym('p', -0.9, 0.9, 0.9, 0.92, 0.16, 0.3), full('k', -0.9, 0.9, 0.86, 0.15, 0.2),
    full('p', -1.66, -0.9, 0.9, 0.69, 0.91), full('k', -1.64, -0.92, 0.62, 0.2, 0.69),
    sym('p', -1.66, -0.9, 0.9, 0.925, 0.66, 0.72), sym('p', -0.94, -0.9, 0.88, 0.925, 0.3, 0.66), sym('p', -1.66, -1.62, 0.88, 0.925, 0.3, 0.66),
    // Door handles high at the back of the doors, side markers front and rear
    sym('ks', -0.62, -0.5, 0.9, 0.906, 0.78, 0.8), sym('am', 1.9, 2.02, 0.9, 0.906, 0.4, 0.45), sym('tr', -2.3, -2.18, 0.9, 0.906, 0.42, 0.47),
    // Black sport mirrors at the front of the doors
    sym('k', 0.42, 0.56, 0.88, 1.0, 0.9, 0.98), sym('k', 0.47, 0.53, 0.8, 0.88, 0.89, 0.92),
    // The tail behind the rear wheels, the short deck under the hatch and its lip spoiler across the back
    full('p', -2.3, -1.66, 0.9, 0.2, 0.92), full('p', -2.5, -2.3, 0.88, 0.5, 0.93), full('p', -2.5, -2.1, 0.84, 0.93, 0.945),
    full('s', -2.52, -2.3, 0.82, 0.945, 0.985), sym('s', -2.52, -2.3, 0.82, 0.86, 0.93, 0.985),
    // The ribbed tail lamps across the back panel either side of the black center panel, the rear fascia with the plate
    // in its middle, the black valance and the tailpipes
    sym('tl', -2.508, -2.5, 0.3, 0.85, 0.6, 0.84), sym('tr', -2.512, -2.508, 0.3, 0.85, 0.715, 0.725), sym('tr', -2.51, -2.5, 0.3, 0.85, 0.6, 0.635),
    full('k', -2.506, -2.5, 0.3, 0.6, 0.84),
    full('p', -2.54, -2.3, 0.86, 0.2, 0.5), full('k', -2.543, -2.54, 0.86, 0.48, 0.495), full('w', -2.546, -2.54, 0.155, 0.28, 0.43),
    full('k', -2.5, -2.25, 0.8, 0.15, 0.22), sym('c', -2.58, -2.45, 0.52, 0.6, 0.19, 0.25),
    // The greenhouse, narrowing to the top: the windshield raked back at 62 degrees in steps, the frameless door glass and
    // the quarter windows behind the thin black divider, the roof with its two T-top panels and the center bar, then the
    // big curved glass hatch falling to the deck between the sail panels
    full('g', -0.96, 0.6, 0.8, 0.87, 0.96), full('g', -0.96, 0.43, 0.76, 0.96, 1.05), full('g', -0.96, 0.26, 0.72, 1.05, 1.14),
    full('g', -0.96, 0.09, 0.68, 1.14, 1.235),
    full('g', -2.12, -0.96, 0.8, 0.87, 0.96), full('g', -1.75, -0.96, 0.76, 0.96, 1.05), full('g', -1.36, -0.96, 0.72, 1.05, 1.14),
    full('r', -0.92, 0.07, 0.66, 1.235, 1.262), sym('rg', -0.74, -0.03, 0.07, 0.6, 1.262, 1.27),
    sym('rk', -0.98, -0.92, 0.795, 0.805, 0.87, 0.96), sym('rk', -0.98, -0.92, 0.755, 0.765, 0.96, 1.05), sym('rk', -0.98, -0.92, 0.715, 0.725, 1.05, 1.14),
    sym('r', -2.12, -1.62, 0.7, 0.84, 0.87, 0.96), sym('r', -1.75, -1.5, 0.68, 0.78, 0.96, 1.05))},
  ix: {dash: '#1a1a1d', trim: '#2a1416', hoodY: 0.63, wheel: 4, cluster: 'box', long: true},
  // The smooth body: a long, low wedge, the nose pointed in plan and low, the hood rising to a cowl far back, round open
  // arches, the flanks tucking under to the skirts, a short squared tail. The greenhouse sits narrow on it: the raked
  // windshield, the T-top roof and the long glass hatch running down to the deck, the door and quarter glass under the
  // roof's edge. Lamps, the grille, the louvers, seams and the plate are patches; the air dam, mirrors, the lip spoiler,
  // the valance and the tailpipes are parts; silver five-spoke alloys.
  smooth: {
    W: 0.915, nose: [1.85, 2.33, 2.6], tail: [-2.3, -2.54, 5], arch: [0.38, 0.31], bulge: 0.03, track: 0.775,
    zs: [[-2.54, 0.84], [-2.5, 0.92], [-2.3, 0.945], [-2.1, 0.94], [-1.6, 0.915], [-1.0, 0.89], [-0.3, 0.875], [0.4, 0.865], [0.62, 0.85],
      [0.9, 0.8], [1.3, 0.745], [1.7, 0.695], [2.0, 0.655], [2.2, 0.6], [2.3, 0.52], [2.33, 0.46]],
    cr: [[-2.54, 0], [-2.4, 0.01], [-2.15, 0.01], [-2.1, 0], [0.62, 0], [0.75, 0.015], [2.0, 0.015], [2.25, 0]],
    zb: [[-2.54, 0.3], [-2.5, 0.17], [-2.2, 0.15], [-1.8, 0.165], [1.8, 0.165], [2.2, 0.14], [2.3, 0.2], [2.33, 0.3]],
    rt: [[-2.54, 0.06], [-2.0, 0.06], [-1.5, 0.04], [0.6, 0.04], [1.0, 0.06], [2.33, 0.08]], rb: 0.07,
    gh: {
      zr: [[-2.15, 0.945], [-2.0, 0.985], [-1.7, 1.05], [-1.4, 1.115], [-1.1, 1.18], [-0.85, 1.225], [-0.6, 1.255], [-0.3, 1.268], [-0.05, 1.262],
        [0.06, 1.24], [0.2, 1.17], [0.38, 1.06], [0.52, 0.95], [0.62, 0.86]],
      Wb: [[-2.15, 0.74], [-1.5, 0.8], [-0.6, 0.82], [0.4, 0.8], [0.62, 0.74]],
      Wt: [[-2.15, 0.6], [-1.4, 0.64], [-0.5, 0.665], [0.0, 0.66], [0.62, 0.6]],
      ws: [-0.04, -0.07], rw: [-0.84, -0.87], side: [0.56, -1.75, 0.7, 0.9], pillars: [[-0.98, -0.92, 'trim']], roofGlass: [-0.74, -0.06, 1], seal: 0.03},
    decals: [
      ['nose', 0.43, 0.83, 0.48, 0.585, 'trim', {off: 0.002}],                                                 // the headlamp recess
      ['nose', 0.45, 0.62, 0.495, 0.57, 'lens', {lens: 1, off: 0.004}], ['nose', 0.65, 0.81, 0.495, 0.57, 'lens', {lens: 1, off: 0.004}],
      ['nose', -0.3, 0.3, 0.5, 0.575, 'trim'], ['nose', -0.06, 0.06, 0.52, 0.55, 'chrome', {off: 0.005}],       // grille and badge
      ['nose', -0.36, 0.36, 0.25, 0.34, 'trim'], ['nose', 0.48, 0.68, 0.26, 0.33, 'amber'],                     // intake, parking lamps
      ['top', 1.25, 1.5, 0.3, 0.58, 'trim'], ['top', 0.58, 0.72, -0.8, 0.8, 'trim'],                           // hood louvers, cowl
      ['side', 0.6, 0.608, 0.2, 0.84, 'seam'], ['side', -0.92, -0.912, 0.2, 0.88, 'seam'],                     // door shut lines
      ['side', -0.62, -0.5, 0.78, 0.8, 'trim', {off: 0.004}],                                                  // door handles
      ['side', -2.0, 1.9, 0.3, 0.306, 'seam'],                                                                 // the top of the skirts
      ['side', 1.9, 2.02, 0.4, 0.45, 'amber'], ['side', -2.3, -2.18, 0.42, 0.47, 'red'],                       // side markers
      ['tail', 0.3, 0.9, 0.6, 0.84, 'red'], ['tail', 0.3, 0.9, 0.6, 0.635, 'dred', {off: 0.004}],              // tail lamps
      ['tail', 0.3, 0.9, 0.715, 0.725, 'trim', {off: 0.005}], ['tail', -0.3, 0.3, 0.6, 0.84, 'trim'],          // their rib, the center panel
      ['tail', -0.9, 0.9, 0.48, 0.495, 'trim']],
    parts: [
      ['round', 1.9, 2.24, -0.64, 0.64, 0.135, 0.19, 'trim', {rr: 0.02}],                                      // the air dam
      ['round', 0.42, 0.56, 0.86, 1.0, 0.9, 0.98, 'trim', {rr: 0.03}], ['box', 0.47, 0.53, 0.8, 0.88, 0.89, 0.92, 'trim'],   // mirrors
      ['round', -2.51, -2.3, -0.8, 0.8, 0.94, 0.985, 'paint', {rr: 0.015}],                                  // the lip spoiler
      ['round', -2.5, -2.25, -0.8, 0.8, 0.15, 0.22, 'trim', {rr: 0.02}],                                       // the valance
      ['box', -2.552, -2.536, -0.155, 0.155, 0.28, 0.43, 'plate'],                                            // the plate
      ['cyl', -2.58, -2.45, 0.52, 0.6, 0.19, 0.25, 'chrome']],                                                 // tailpipes
    wheel: {style: 'alloy', spokes: 5, hub: '#b9bbb8'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.camaro86.cab3d = {parts: CARS.camaro86.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.96, 0.6, -0.8, 0.8, 0.87, 1.235]])};
