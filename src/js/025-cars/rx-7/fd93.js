// The 1993 Mazda RX-7 (FD3S): the 13B-REW rotary with sequential twin turbos (255 hp at 6,500 rpm, 294 Nm at 5,000), a
// five-speed and a 4.10 final drive. Its real size: 4.285 m long, 1.76 wide, 1.23 high, 2.425 m between the axles,
// 1.46 m track front and rear, on 225/50ZR16 tires and five-spoke alloys. A rounded oval nose with the big intake mouth
// in it, the outer intakes with the amber lamps over them, the pop-up headlamps at the hood's front corners; the front
// fenders swelling up above a low hood, a deep windshield, the "double bubble" roof, frameless door glass and the hatch
// glass wrapping round behind the black B-pillar; the rear fenders swelling over the wheels, the hoop spoiler across the
// tail, the full-width red tail lamps with a garnish between them, the twin tailpipes on the right
CARS.fd93 = rosterCar('fd93', {
  short: 'RX-7 (FD)', year: 1993, drive: 'rear', mass: 1280, r: 0.315, fd: 4.1, gears: [3.483, 2.015, 1.391, 1.0, 0.719], rev: 3.288,
  hp: 255, hpRpm: 6500, peakTq: 294, tqPeak: 5000, idle: 750, redline: 8000, gaugeMax: 9000, wb: 2.43, front: 0.5, cyl: 4, inertia: 5.5,
  grip: [1.13, 1.13], balance: 0.74, eyeH: 0.98, paint: '#c9a227', lowFrac: 0.7,
  stockTurbo: true, twinTurbo: true, boostPsi: 10, spoolLo: 2400, spoolHi: 3600, offBoost: 0.6, bovStock: true,
  engine: '13B-REW twin turbo rotary: 255 hp at 6,500 rpm, 294 Nm at 5,000 rpm', note: 'Light, balanced and sharp. Rev it to the moon',
  blurb: 'A 1993 RX-7 with sequential twin turbos on the 13B rotary. One of the best-looking cars ever made, with the reliability to match.',
  dims: {len: 4.285, wid: 1.76, hgt: 1.23},
  shape: {track: 0.73, tw: 0.1125, hub: '#bfc1bd', axles: [-1.215, 1.215], parts: parts(
    // The rounded nose in layers narrowing to the tip: the big intake mouth in its middle with its corners rounded off,
    // the outer intakes with the amber lamps over them, the plain badge above, the black lip under it all
    full('p', 2.15, 2.175, 0.52, 0.22, 0.46), full('k', 2.175, 2.18, 0.42, 0.26, 0.4),
    sym('p', 2.175, 2.183, 0.34, 0.42, 0.37, 0.4), sym('p', 2.175, 2.183, 0.34, 0.42, 0.26, 0.29),
    nose(2.06, 2.15, 0.7, 0.22, 0.54, 0.4), sym('k', 2.15, 2.156, 0.53, 0.69, 0.27, 0.35), sym('am', 2.15, 2.156, 0.53, 0.69, 0.37, 0.41),
    full('c', 2.15, 2.156, 0.035, 0.48, 0.52),
    nose(1.92, 2.06, 0.8, 0.22, 0.6, 0.4), sym('am', 1.86, 1.98, 0.8, 0.806, 0.36, 0.4),
    full('k', 1.96, 2.16, 0.62, 0.18, 0.22),
    // The pop-up headlamps, raised: their black housings with the painted lids on top, the lenses in their fronts
    sym('pp', 1.7, 1.94, 0.42, 0.74, 0.62, 0.76), sym('pl', 1.94, 1.95, 0.44, 0.72, 0.64, 0.74),
    // The front fenders ahead of the wheel, swelling up over it above the low hood, the round-cornered arch and the
    // black well; the hood rising between the fenders to the black cowl
    full('p', 1.58, 1.92, 0.86, 0.22, 0.64),
    sym('p', 0.82, 1.6, 0.6, 0.88, 0.69, 0.75), sym('p', 0.95, 1.45, 0.62, 0.84, 0.75, 0.775),
    sym('p', 0.83, 0.93, 0.8, 0.88, 0.59, 0.69), sym('p', 1.5, 1.6, 0.8, 0.88, 0.59, 0.69),
    full('k', 0.86, 1.57, 0.6, 0.22, 0.69),
    full('p', 1.3, 1.58, 0.6, 0.64, 0.69), full('p', 1.0, 1.3, 0.6, 0.64, 0.74), full('p', 0.78, 1.0, 0.6, 0.64, 0.8),
    full('k', 0.7, 0.8, 0.74, 0.8, 0.83),
    // The door and the body under the windows, the sill, the shut lines and the handle
    full('p', -0.86, 0.84, 0.88, 0.24, 0.84), sym('p', -0.84, 0.84, 0.83, 0.87, 0.18, 0.24),
    sym('ks', 0.82, 0.83, 0.88, 0.884, 0.3, 0.83), sym('ks', -0.6, -0.59, 0.88, 0.884, 0.3, 0.84),
    sym('ks', -0.52, -0.42, 0.88, 0.886, 0.74, 0.77),
    // The rear fenders swelling over the wheels, the arches and wells, the body behind them up to the tail
    full('p', -1.6, -0.84, 0.88, 0.69, 0.86), sym('p', -1.35, -1.05, 0.66, 0.86, 0.86, 0.88),
    sym('p', -0.93, -0.83, 0.8, 0.88, 0.59, 0.69), sym('p', -1.6, -1.5, 0.8, 0.88, 0.59, 0.69),
    full('k', -1.57, -0.86, 0.6, 0.22, 0.69),
    full('p', -1.92, -1.58, 0.875, 0.22, 0.88), full('p', -2.03, -1.92, 0.84, 0.22, 0.86),
    // The tail: the red lamps right across it, wrapping round the corners, the dark garnish between them
    sym('tl', -2.04, -2.03, 0.3, 0.8, 0.66, 0.76), sym('tl', -1.98, -1.88, 0.84, 0.848, 0.66, 0.76), full('tr', -2.04, -2.03, 0.3, 0.66, 0.76),
    sym('tl', -1.94, -1.86, 0.875, 0.881, 0.5, 0.54),
    // The rounded rear bumper, the plate in it, the black valance under it with the twin tailpipes on the right
    full('p', -2.1, -2.03, 0.78, 0.22, 0.6), full('w', -2.105, -2.1, 0.16, 0.3, 0.44),
    full('k', -2.1, -1.95, 0.7, 0.18, 0.24),
    [['c', -2.105, -2.0, 0.42, 0.5, 0.2, 0.26], ['c', -2.105, -2.0, 0.53, 0.61, 0.2, 0.26]],
    // Body-colored mirrors on black stalks
    sym('p', 0.5, 0.64, 0.88, 1.0, 0.86, 0.95), sym('k', 0.54, 0.62, 0.78, 0.88, 0.85, 0.89),
    // The greenhouse in steps: the deep raked windshield, the roof with its two bubbles, the hatch glass curving down to
    // the tail and wrapping round the sides behind the frameless door glass
    full('g', -1.62, 0.74, 0.79, 0.84, 0.93), full('g', -1.45, 0.55, 0.77, 0.93, 1.02), full('g', -1.22, 0.35, 0.75, 1.02, 1.1),
    full('g', -1.0, 0.14, 0.72, 1.1, 1.17), full('g', -0.8, 0.0, 0.69, 1.17, 1.2),
    full('r', -0.7, -0.06, 0.66, 1.2, 1.215), sym('r', -0.66, -0.1, 0.12, 0.5, 1.215, 1.23),
    // The black B-pillar behind the door glass, following the steps
    sym('rk', -0.62, -0.56, 0.785, 0.795, 0.84, 0.93), sym('rk', -0.62, -0.56, 0.765, 0.775, 0.93, 1.02), sym('rk', -0.62, -0.56, 0.745, 0.755, 1.02, 1.1),
    sym('rk', -0.62, -0.56, 0.715, 0.725, 1.1, 1.17),
    // The foot of the hatch glass over the tail, the hoop spoiler across the tail on its two stands
    full('g', -1.76, -1.6, 0.7, 0.86, 0.9),
    sym('s', -1.98, -1.9, 0.6, 0.68, 0.86, 0.98), full('s', -2.04, -1.84, 0.76, 0.98, 1.01), sym('s', -2.04, -1.88, 0.72, 0.76, 0.9, 0.98))},
  ix: {dash: '#18181b', trim: '#232327', hoodY: 0.665, popups: true, humps: true, wheel: 3, cluster: 'pod'},
  // The smooth body: round everywhere, a low oval nose, the front fenders standing up above a hood dished between them,
  // a rounded shoulder, the deep windshield and the long hatch glass under a short roof, the rear fenders swelling over
  // the wheels and a short round tail. The lip, valance, mirrors, spoiler and tailpipes are parts; the mouth, lamps,
  // badge, seams and the plate are decals; the pop-ups rise out of the hood's front corners; five-spoke alloys
  smooth: {
    W: 0.88, nose: [1.6, 2.18, 2.2], tail: [-1.78, -2.105, 2.6], arch: [0.37, 0.32], track: 0.73, rt: 0.1, rb: 0.08, bulge: 0.05,
    zs: [[-2.105, 0.5], [-2.09, 0.74], [-2.04, 0.85], [-1.9, 0.885], [-1.6, 0.89], [-1.2, 0.88], [-0.8, 0.85], [0.0, 0.835], [0.6, 0.83],
      [0.78, 0.815], [0.95, 0.79], [1.2, 0.77], [1.45, 0.73], [1.7, 0.67], [1.9, 0.62], [2.05, 0.56], [2.15, 0.5], [2.18, 0.44]],
    cr: [[-2.0, 0], [0.7, 0], [0.9, -0.03], [1.2, -0.06], [1.6, -0.05], [1.9, -0.02], [2.1, 0]],
    zb: [[-2.105, 0.3], [-2.07, 0.22], [-1.7, 0.2], [1.7, 0.2], [2.1, 0.22], [2.18, 0.3]],
    gh: {
      zr: [[-1.8, 0.88], [-1.62, 0.94], [-1.4, 1.03], [-1.15, 1.11], [-0.9, 1.17], [-0.65, 1.21], [-0.4, 1.228], [-0.15, 1.225], [0.0, 1.2],
        [0.2, 1.12], [0.4, 1.03], [0.6, 0.93], [0.78, 0.8]],
      Wb: [[-1.8, 0.64], [-1.4, 0.77], [0.4, 0.79], [0.78, 0.72]],
      Wt: [[-1.8, 0.56], [-1.2, 0.62], [-0.5, 0.66], [0.2, 0.64], [0.78, 0.58]],
      ws: [0.0, -0.03], rw: [-0.66, -0.69], side: [0.65, -1.62, 2.4, 0.86], pillars: [[-0.62, -0.56, 'trim']]},
    popups: {u: [1.7, 1.96], vIn: 0.42, front: 1.94, rise: 0.14, vMid: 0.6, lenses: 1},
    decals: [
      ['nose', -0.42, 0.42, 0.26, 0.4, 'trim'], ['nose', 0.55, 0.78, 0.27, 0.35, 'trim'],                         // the mouth, the outer intakes
      ['nose', 0.55, 0.78, 0.37, 0.41, 'amber'], ['nose', -0.035, 0.035, 0.48, 0.52, 'chrome', {off: 0.004}],     // their lamps, the badge
      ['side', 1.86, 1.98, 0.36, 0.4, 'amber'], ['side', -1.94, -1.84, 0.5, 0.54, 'red'],                        // side markers
      ['tail', 0.3, 0.96, 0.66, 0.76, 'red'], ['tail', -0.3, 0.3, 0.66, 0.76, 'dred'],                            // the tail lamps and garnish
      ['tail', -0.16, 0.16, 0.3, 0.44, 'plate'],
      ['side', 0.82, 0.828, 0.3, 0.82, 'seam'], ['side', -0.6, -0.592, 0.3, 0.84, 'seam'],                       // door shut lines
      ['side', -0.52, -0.42, 0.74, 0.77, 'trim', {off: 0.004}],                                                    // the handle
      ['top', 0.7, 0.8, -0.72, 0.72, 'trim'], ['top', 0.8, 1.7, 0.56, 0.566, 'seam']],                           // the cowl, the hood's shut line
    parts: [
      ['round', 1.86, 2.11, -0.52, 0.52, 0.18, 0.225, 'trim', {rr: 0.02}],                                         // the lip
      ['round', 0.5, 0.64, 0.8, 1.0, 0.85, 0.95, 'paint', {rr: 0.035}],                                           // the mirrors
      ['round', -1.98, -1.9, 0.6, 0.68, 0.86, 1.0, 'paint', {rr: 0.02}],                                          // the spoiler's stands and blade
      ['round', -2.04, -1.84, -0.74, 0.74, 0.98, 1.012, 'paint', {rr: 0.014}],
      ['round', -2.08, -1.9, -0.6, 0.6, 0.18, 0.24, 'trim', {rr: 0.02}],                                          // the valance
      ['cyl', -2.115, -2.0, 0.42, 0.5, 0.2, 0.26, 'chrome', {axis: 'u', one: true}],                              // the twin tailpipes
      ['cyl', -2.115, -2.0, 0.53, 0.61, 0.2, 0.26, 'chrome', {axis: 'u', one: true}]],
    wheel: {style: 'alloy', spokes: 5, hub: '#bfc1bd'}
  }
});
// The cockpit takes its windshield from the tallest glass box, so it gets the model's parts with one full-height pane and
// a roof reaching forward to the header
CARS.fd93.cab3d = {parts: CARS.fd93.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.62, 0.74, -0.79, 0.79, 0.84, 1.2], ['r', -0.7, 0.2, -0.66, 0.66, 1.2, 1.215]])};
