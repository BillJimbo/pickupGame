// The Toyota Land Cruiser 200 series (URJ200, sold in America 2008-2021), here a 2016 after the facelift: the 3UR-FE
// 5.7 V8 (381 hp at 5,600 rpm, 544 Nm at 3,600), the AB80E eight-speed automatic (4.714 down to 0.667, reverse
// 3.295) that replaced the six-speed for 2016, a 3.909 axle, full-time four-wheel drive through a Torsen center
// differential splitting it 40/60 with a locker, a two-speed transfer case (low range 2.618), KDSS, Crawl Control and
// a 93-liter tank. 2,640 kg on 285/60R18s. Its real size: 4.95 m long, 1.98 wide, 1.88 high on its roof rails, the axles
// 2.85 m apart, a 1.64 m track, 0.95 m of overhang in front and 1.15 behind, 225 mm under the axles. The facelift's
// face: a big chrome grille of three thick bars, slim headlamps running back round the corners with an LED strip under
// them, fog lamps low in chrome-trimmed pockets; the upright two-box body with its flat roof and rails, gently
// flared arches, chrome along the belt and the lower doors, running boards, a split tailgate (a glass liftgate over
// a drop-down lower gate) between big tail lamps joined by a chrome bar. No manual was offered: the gears below are the
// H151F five-speed from the 100 and 70 series, which Bill can graft in
defineCar('lc200', {
  car: {
    short: 'Land Cruiser', year: 2016, drive: 'awd', awdFront: 0.4, mass: 2640, r: 0.4, fd: 3.909, gears: [4.081, 2.294, 1.49, 1.0, 0.881], rev: 4.313,
    lowRange: 2.618, tank: 93, wade: 0.7,
    hp: 381, hpRpm: 5600, peakTq: 544, tqPeak: 3600, idle: 600, redline: 5800, gaugeMax: 7000, wb: 2.85, front: 0.53, cyl: 8, inertia: 3.4,
    grip: [0.88, 0.88], eyeH: 1.6, eyeHor: 0.47, paint: '#e8e8e4', cgH: 0.8, dragMul: 1.5, lowFrac: 0.72, idleTq: 0.4, stallRpm: 2100,
    offGrip: 0.7, offDrag: 0.8, travel: [0.22, 0.26], cam: {kind: 'vvt', name: 'Dual VVT-i'},
    engine: '3UR-FE 5.7 V8 with Dual VVT-i: 381 hp at 5,600 rpm, 544 Nm at 3,600 rpm',
    note: 'No clutch: R, N, D and it shifts itself, eight speeds. Full-time four-wheel drive; press {k:h} for low range, stopped. Bill can graft in an H151F five-speed',
    blurb: 'A 2016 Toyota Land Cruiser: the 200 series after its facelift, the 5.7 V8, an eight-speed automatic, full-time four-wheel drive with low range and 2.6 tonnes of body-on-frame that will cross a continent and keep going.',
    dims: {len: 4.95, wid: 1.98, hgt: 1.88},
    // u = 0 at mid-wheelbase: the bumper at +2.375 and -2.575. 285/60R18s, 80 cm tall
    shape: {track: 0.82, tw: 0.1425, hub: '#a9abab', axles: [-1.425, 1.425], parts: parts(
      // The face: the bumper (a middle and two rounded corners) wrapping back to the arches, the black lower intake with a
      // chrome bar, the fog lamps in their chrome-trimmed black pockets, the black skid plate under it
      full('p', 2.24, 2.375, 0.82, 0.45, 0.8), sym('p', 2.24, 2.345, 0.82, 0.95, 0.46, 0.8), full('p', 1.895, 2.24, 0.965, 0.47, 0.89),
      full('k', 2.375, 2.383, 0.5, 0.5, 0.66), full('c', 2.383, 2.39, 0.5, 0.6, 0.62),
      sym('k', 2.345, 2.355, 0.62, 0.86, 0.52, 0.67), sym('hlt', 2.355, 2.363, 0.67, 0.81, 0.56, 0.63),
      full('k', 2.1, 2.36, 0.62, 0.38, 0.45),
      // Above it the upright nose: the big chrome grille (a frame, three thick bars over the black mesh, a plain badge), the
      // slim headlamps beside it running back round the corners onto the fenders, an LED strip under each, amber turn
      // signals on the corners
      nose(2.1, 2.31, 0.965, 0.8, 1.14, 0.5),
      full('k', 2.31, 2.322, 0.5, 0.8, 1.06), full('c', 2.31, 2.33, 0.5, 1.05, 1.09),
      full('c', 2.322, 2.334, 0.49, 0.84, 0.88), full('c', 2.322, 2.334, 0.49, 0.91, 0.95), full('c', 2.322, 2.334, 0.49, 0.98, 1.02),
      full('c', 2.334, 2.342, 0.08, 0.935, 0.985),
      sym('hl', 2.27, 2.315, 0.5, 0.9, 0.94, 1.09), sym('hl', 2.14, 2.27, 0.965, 0.972, 0.95, 1.08), sym('w', 2.3, 2.318, 0.55, 0.88, 0.912, 0.93),
      sym('am', 2.18, 2.27, 0.972, 0.976, 1.0, 1.03),
      // The long, nearly flat hood with its raised middle, stepping up to the black cowl
      full('p', 1.9, 2.31, 0.93, 1.1, 1.16), full('p', 1.2, 1.9, 0.955, 1.12, 1.2), full('p', 1.35, 2.2, 0.48, 1.16, 1.215),
      full('k', 1.12, 1.22, 0.9, 1.2, 1.26),
      // The fenders over the front wheels and the arch: its rounded corners, the flare's lip standing out to 1.98 m, the
      // black well behind the tire
      full('p', 0.955, 2.1, 0.965, 0.89, 1.14), full('p', 0.955, 1.22, 0.965, 1.14, 1.28),
      sym('p', 1.0, 1.85, 0.965, 0.99, 0.87, 0.93), sym('p', 1.78, 1.93, 0.9, 0.99, 0.75, 0.89), sym('p', 0.92, 1.07, 0.9, 0.99, 0.75, 0.89),
      full('k', 0.97, 1.88, 0.66, 0.42, 0.89),
      // The tall doors and the belt at 1.28 m, the shut lines of both doors, chrome handles, the lower-door molding with its
      // chrome insert, the black rockers and the running boards with a bright edge
      full('p', -0.955, 0.955, 0.965, 0.47, 1.28),
      sym('k', 0.94, 0.95, 0.965, 0.969, 0.52, 1.27), sym('k', -0.03, -0.02, 0.965, 0.969, 0.52, 1.27), sym('k', -0.96, -0.95, 0.965, 0.969, 0.9, 1.27),
      sym('c', 0.3, 0.45, 0.965, 0.975, 1.13, 1.17), sym('c', -0.66, -0.51, 0.965, 0.975, 1.13, 1.17),
      sym('c', -0.955, 0.955, 0.965, 0.972, 0.59, 0.615), sym('k', -0.93, 0.93, 0.84, 0.99, 0.42, 0.46),
      // The rear arch, its corners, flare and well, the quarter panels behind and above it
      full('p', -1.895, -0.955, 0.965, 0.89, 1.28), full('p', -2.5, -1.895, 0.965, 0.75, 1.28), full('p', -2.45, -1.895, 0.965, 0.47, 0.75),
      sym('p', -1.85, -1.0, 0.965, 0.99, 0.87, 0.93), sym('p', -1.93, -1.78, 0.9, 0.99, 0.75, 0.89), sym('p', -1.07, -0.92, 0.9, 0.99, 0.75, 0.89),
      full('k', -1.88, -0.97, 0.66, 0.42, 0.89),
      // The tail: the drop-down lower gate and the glass liftgate over it, the big tail lamps on the corners wrapping round
      // onto the quarters with their inner parts on the liftgate, the thick chrome bar between them over the plate
      full('p', -2.51, -2.5, 0.86, 0.76, 1.28),
      sym('tl', -2.516, -2.5, 0.62, 0.965, 1.0, 1.27), sym('tl', -2.5, -2.3, 0.965, 0.972, 1.03, 1.26), sym('tl', -2.516, -2.51, 0.4, 0.62, 1.1, 1.2),
      full('c', -2.522, -2.51, 0.4, 1.155, 1.205), full('k', -2.518, -2.51, 0.2, 0.98, 1.15), full('w', -2.522, -2.518, 0.165, 1.0, 1.13),
      // The rear bumper (a middle and corners) with the black step pad on top, the black valance under it and the tailpipe
      // out on the right
      full('p', -2.575, -2.45, 0.85, 0.47, 0.75), sym('p', -2.55, -2.45, 0.85, 0.95, 0.47, 0.75), full('k', -2.575, -2.47, 0.62, 0.75, 0.762),
      full('k', -2.56, -2.3, 0.8, 0.42, 0.47), [['c', -2.58, -2.38, 0.55, 0.62, 0.41, 0.47]],
      // Body-colored mirrors on black bases with turn signals in them, the chrome strip along the belt
      sym('p', 0.86, 1.04, 0.95, 1.13, 1.32, 1.47), sym('k', 0.94, 1.08, 0.88, 0.97, 1.28, 1.36), 
      sym('c', -2.25, 1.15, 0.94, 0.968, 1.28, 1.292),
      // The greenhouse: the windshield raked in steps, the tall side glass with black B- and C-pillars, the body-colored
      // D-pillars leaning a little forward, the flat roof with its rails and the upright liftgate glass under a spoiler
      // with the high stop lamp
      full('g', -2.3, 1.22, 0.88, 1.28, 1.43), full('g', -2.32, 1.02, 0.85, 1.43, 1.58), full('g', -2.34, 0.8, 0.815, 1.58, 1.73),
      full('r', -2.47, 0.72, 0.79, 1.73, 1.82),
      sym('rk', -0.07, 0.04, 0.875, 0.885, 1.28, 1.43), sym('rk', -0.07, 0.04, 0.845, 0.855, 1.43, 1.58), sym('rk', -0.07, 0.04, 0.81, 0.82, 1.58, 1.73),
      sym('rk', -1.02, -0.93, 0.875, 0.885, 1.28, 1.43), sym('rk', -1.02, -0.93, 0.845, 0.855, 1.43, 1.58), sym('rk', -1.02, -0.93, 0.81, 0.82, 1.58, 1.73),
      sym('r', -2.5, -2.22, 0.7, 0.89, 1.28, 1.43), sym('r', -2.49, -2.24, 0.7, 0.86, 1.43, 1.58), sym('r', -2.48, -2.27, 0.7, 0.825, 1.58, 1.73),
      full('g', -2.515, -2.49, 0.7, 1.32, 1.72),
      sym('k', -2.15, 0.35, 0.6, 0.65, 1.82, 1.875),
      full('s', -2.53, -2.38, 0.74, 1.76, 1.8), full('tr', -2.534, -2.53, 0.16, 1.765, 1.785),
      // Underneath: the frame rails, the spare hung under the back, the rear axle and its differential, the front
      // differential
      full('k', -2.42, -1.98, 0.38, 0.32, 0.46), full('k', -1.48, -1.37, 0.64, 0.34, 0.44), full('k', -1.56, -1.3, 0.16, 0.23, 0.5),
      // The fuel door on the right rear quarter
      [['ks', -1.62, -1.46, 0.965, 0.971, 1.06, 1.18]])},
    ix: {dash: '#1f1e1d', trim: '#7d6a55', hoodY: 0.62, wheel: 4, cluster: 'box', upright: true},
    // The Realistic body: a tall slab-sided box, its sides at 1.93 m with the gentle flares standing out to 1.98 round
    // the arches up to the flare line (the plan's width multiplier and a fender step), a blunt rounded nose and a square
    // tail. The shoulder runs level at the belt from the liftgate to the cowl, then the long hood falls gently to the
    // grille. The greenhouse: the raked windshield, a flat roof, the tall side glass behind black B- and C-pillars, the
    // body-colored D-pillar leaning a little forward and the upright back with the liftgate glass. Grille, lamps, seams,
    // the chrome strips and the plate are patches; bumpers, mirrors, running boards, rails and the spoiler are parts
    smooth: {
      W: 0.99, nose: [2.06, 2.33, 4], tail: [-2.4, -2.51, 6], arch: [0.47, 0.41], bulge: 0.012, rb: 0.04,
      wv: [[-2.51, 0.975], [-1.97, 0.975], [-1.9, 1], [-0.95, 1], [-0.88, 0.975], [0.88, 0.975], [0.95, 1], [1.9, 1], [1.97, 0.975], [2.33, 0.975]],
      fender: {z: 0.93, in: [[-1.97, 0], [-1.9, 0.025], [-0.95, 0.025], [-0.88, 0], [0.88, 0], [0.95, 0.025], [1.9, 0.025], [1.97, 0]]},
      zs: [[-2.51, 1.27], [-2.46, 1.285], [-2.3, 1.29], [0.95, 1.29], [1.1, 1.26], [1.22, 1.215], [1.5, 1.2], [1.9, 1.18], [2.2, 1.16], [2.29, 1.14], [2.33, 1.1]],
      cr: [[1.15, 0], [1.3, 0.02], [2.2, 0.02], [2.33, 0]],
      zb: [[-2.51, 0.5], [-2.35, 0.47], [2.2, 0.47], [2.33, 0.5]],
      rt: [[-2.51, 0.05], [1.0, 0.05], [1.2, 0.07], [2.33, 0.07]],
      gh: {
        zr: [[-2.46, 1.75], [-2.42, 1.79], [-2.3, 1.808], [-2.0, 1.815], [0.3, 1.82], [0.55, 1.8], [0.75, 1.7], [1.0, 1.5], [1.22, 1.3]],
        Wb: [[-2.46, 0.88], [1.0, 0.89], [1.22, 0.88]], Wt: [[-2.46, 0.78], [-2.3, 0.79], [0.5, 0.8], [1.22, 0.8]],
        ws: [0.6, 0.56], side: [1.15, -2.24, 0.12, 1.3], pillars: [[-0.07, 0.04, 'trim'], [-1.02, -0.93, 'trim']],
        back: {win: [1.35, 1.7], inset: 0.12}},
      decals: [
        ['nose', -0.5, 0.5, 0.8, 1.06, 'trim'], ['nose', -0.5, 0.5, 1.05, 1.09, 'chrome', {off: 0.005}],                     // the grille and its top bar
        ['nose', -0.49, 0.49, 0.84, 0.88, 'chrome', {off: 0.006}], ['nose', -0.49, 0.49, 0.91, 0.95, 'chrome', {off: 0.006}],
        ['nose', -0.49, 0.49, 0.98, 1.02, 'chrome', {off: 0.006}],                                                                // three thick bars
        ['nose', 0.5, 1.04, 0.94, 1.09, 'lens', {lens: 1}], ['nose', 0.55, 0.92, 0.91, 0.93, 'white', {off: 0.004}],              // the headlamps, the LED strips
        ['nose', 1.04, 1.18, 1.0, 1.03, 'amber'],                                                                                 // turn signals round the corners
        ['side', 0.94, 0.95, 0.52, 1.27, 'seam'], ['side', -0.03, -0.02, 0.52, 1.27, 'seam'], ['side', -0.96, -0.95, 0.9, 1.27, 'seam'],   // door shut lines
        ['side', 0.3, 0.45, 1.13, 1.17, 'chrome', {off: 0.004}], ['side', -0.66, -0.51, 1.13, 1.17, 'chrome', {off: 0.004}],   // door handles
        ['side', -0.955, 0.955, 0.59, 0.615, 'chrome', {off: 0.004}], ['side', -2.25, 1.15, 1.27, 1.282, 'chrome'],            // the lower-door strip, the belt
        ['side', -1.62, -1.46, 1.06, 1.18, 'seam', {s: 1}],                                                                      // the fuel door
        ['tail', 0.62, 1.12, 1.0, 1.27, 'red'], ['tail', 0.66, 0.84, 1.02, 1.07, 'clear', {off: 0.004}],                         // tail lamps
        ['tail', -0.86, 0.86, 0.955, 0.962, 'seam'], ['tail', -0.86, 0.86, 1.3, 1.307, 'seam'],                                 // the lower gate, the liftgate
        ['top', 1.22, 2.25, 0.93, 0.937, 'seam'], ['top', 1.35, 2.2, 0.48, 0.486, 'seam'], ['top', 1.12, 1.22, -0.9, 0.9, 'trim']],   // hood, its raised middle, cowl
      // (The badge, the plate, the chrome bar and the lamps' inner parts on the liftgate are flat boxes: a patch near the
      // middle of so square a nose or tail would be stretched across it)
      parts: [
        ['box', 2.328, 2.342, -0.05, 0.05, 0.935, 0.985, 'chrome'],                                                               // the badge
        ['box', -2.517, -2.505, 0.4, 0.62, 1.1, 1.2, 'red'], ['box', -2.522, -2.505, -0.4, 0.4, 1.155, 1.205, 'chrome'],          // the liftgate's lamps, chrome bar
        ['box', -2.514, -2.505, -0.2, 0.2, 0.98, 1.15, 'trim'], ['box', -2.518, -2.512, -0.165, 0.165, 1.0, 1.13, 'plate'],        // the plate in its recess
        ['round', 2.22, 2.375, -0.95, 0.95, 0.45, 0.8, 'paint', {rr: 0.06}],                                                      // the front bumper
        ['box', 2.368, 2.38, -0.5, 0.5, 0.5, 0.66, 'trim'], ['box', 2.375, 2.386, -0.5, 0.5, 0.6, 0.62, 'chrome'],                // its intake and chrome bar
        ['box', 2.364, 2.376, 0.62, 0.86, 0.52, 0.67, 'trim'], ['box', 2.372, 2.38, 0.67, 0.81, 0.56, 0.63, 'lens', {lens: 1}],   // fog lamps in their pockets
        ['box', 2.1, 2.36, -0.62, 0.62, 0.38, 0.45, 'under'],                                                                     // the skid plate
        ['round', 0.86, 1.04, 0.95, 1.13, 1.32, 1.47, 'paint', {rr: 0.035}], ['box', 0.94, 1.08, 0.88, 0.97, 1.28, 1.36, 'trim'],   // mirrors on black bases
        ['box', -0.93, 0.93, 0.84, 0.99, 0.42, 0.46, 'trim'], ['box', -0.93, 0.93, 0.98, 0.992, 0.43, 0.45, 'chrome'],           // running boards
        ['round', -2.15, 0.35, 0.6, 0.65, 1.8, 1.875, 'trim', {rr: 0.02}],                                                        // the roof rails
        ['round', -2.53, -2.38, -0.74, 0.74, 1.76, 1.8, 'paint', {rr: 0.015}], ['box', -2.534, -2.528, -0.16, 0.16, 1.765, 1.785, 'red'],   // spoiler, stop lamp
        ['round', -2.575, -2.42, -0.95, 0.95, 0.47, 0.75, 'paint', {rr: 0.05}], ['box', -2.578, -2.47, -0.62, 0.62, 0.75, 0.762, 'rubber'],   // rear bumper, step pad
        ['box', -2.56, -2.3, -0.8, 0.8, 0.42, 0.47, 'trim'], ['cyl', -2.58, -2.38, 0.55, 0.62, 0.41, 0.47, 'chrome', {axis: 'u', one: true}],   // valance, tailpipe
        ['cyl', -2.42, -1.98, -0.38, 0.38, 0.32, 0.46, 'tire', {axis: 'z'}],                                                      // the spare underneath
        ['cyl', -1.48, -1.37, -0.64, 0.64, 0.34, 0.44, 'under', {axis: 'v'}], ['round', -1.56, -1.3, -0.16, 0.16, 0.23, 0.5, 'under', {rr: 0.08}]],   // rear axle
      wheel: {style: 'alloy', spokes: 6, hub: '#a9abab'}
    }
  },
  roster: {tier: 2, name: 'Toyota Land Cruiser (200 series)', price: 38000, years: [2008, 2021], drive: 'AWD'},
  family: 'Toyota Land Cruiser', gen: 'URJ200 (2008-21)',
  engine: ['Toyota 3UR-FE 5.7 V8', 235], maker: 'toyota', engineCost: 6500,
  swaps: ['lc100', 'lc300', 'lc250', 'ls1'],
  sound: ['v8', {lope: 0.12, gain: 1.05, rasp: 0.2}],
  autoBox: {gears: [4.714, 3.143, 2.106, 1.667, 1.285, 1.0, 0.839, 0.667], rev: 3.295, name: 'Eight-speed automatic (AB80E)'},
  factoryBox: 'auto',
  safety: 'abs tcs',
  suv: true, traffic: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the liftgate glass kept)
CARS.lc200.cab3d = {parts: CARS.lc200.shape.parts.filter(p => p[0] !== 'g' || p[2] < -2.4).concat([['g', -2.3, 1.22, -0.88, 0.88, 1.28, 1.73]])};
