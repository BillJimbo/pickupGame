// The first GTO (1964-65), the option package that put a big Pontiac 389 into the intermediate Tempest LeMans and started
// the muscle car. Here a 1965 hardtop coupe, the year of the stacked headlamps: the 389 on three two-barrel carburetors
// (Tri-Power: 360 hp gross at 5,200 rpm, 575 Nm at 3,600), the Muncie four-speed on the floor, a 3.55 axle, about
// 1,600 kg with fluids, 7.75-14 red-line bias-plies. 5.235 m long, 1.862 wide, 1.366 high, 2.921 m between the axles,
// 1.473 m track front and rear. A square, slab-sided A-body: the headlamps stacked in pairs at the ends of a split, recessed
// grille with a body-color prow between the halves, a single hood scoop, the beltline stepping up over the rear wheels,
// a pillarless hardtop roof with wide sail panels, horizontal louvered tail lamps, chrome bumpers and rocker moldings.
(() => {
  // Its real size: 5.235 m long over the bumpers, 1.862 wide, 1.366 high; front overhang 0.98 m, rear 1.335 m
  const P = parts(
    // The face: the chrome bumper (a middle and wrapped corners) with its lower lip and the parking lamps under the
    // headlamps, the plate; above it the nose with the stacked headlamps in chrome bezels at the ends, the fender tips
    // standing proud beside them, the two recessed grille halves with their bars and the badge, the body-color prow
    full('c', 2.38, 2.44, 0.72, 0.3, 0.47), sym('c', 2.3, 2.42, 0.72, 0.86, 0.3, 0.47), sym('c', 2.16, 2.32, 0.86, 0.926, 0.31, 0.46),
    full('c', 2.36, 2.43, 0.82, 0.285, 0.3), sym('am', 2.42, 2.428, 0.73, 0.84, 0.35, 0.42), full('w', 2.44, 2.445, 0.15, 0.32, 0.45),
    nose(1.84, 2.36, 0.93, 0.3, 0.85, 0.6),
    sym('c', 2.36, 2.38, 0.62, 0.875, 0.5, 0.835), sym('hl', 2.38, 2.39, 0.65, 0.85, 0.675, 0.82), sym('hl', 2.38, 2.39, 0.65, 0.85, 0.515, 0.66),
    sym('p', 2.36, 2.41, 0.875, 0.93, 0.47, 0.85),
    full('k', 2.36, 2.368, 0.6, 0.5, 0.785), full('c', 2.368, 2.374, 0.6, 0.575, 0.585), full('c', 2.368, 2.374, 0.6, 0.64, 0.65),
    full('c', 2.368, 2.374, 0.6, 0.705, 0.715), full('c', 2.36, 2.376, 0.6, 0.785, 0.8), full('c', 2.36, 2.376, 0.6, 0.485, 0.5),
    full('p', 2.36, 2.425, 0.055, 0.485, 0.83), full('c', 2.425, 2.43, 0.03, 0.66, 0.74),
    [['c', 2.374, 2.38, -0.46, -0.26, 0.6, 0.66]],                                                           // the GTO badge on the left grille
    // The hood between the fender crowns, its center raised a little under the long flat scoop, then the cowl; the
    // fenders over the open front arches, the black wells and rounded arch corners, the badges behind the wheel
    full('p', 0.74, 1.84, 0.93, 0.76, 0.85), full('p', 0.8, 2.34, 0.78, 0.85, 0.862),
    full('p', 1.25, 1.72, 0.28, 0.862, 0.892), full('k', 1.72, 1.726, 0.25, 0.866, 0.888), full('c', 1.726, 1.732, 0.25, 0.874, 0.879),
    full('k', 0.74, 0.86, 0.78, 0.85, 0.872), sym('k', 0.8, 0.84, 0.05, 0.4, 0.872, 0.88),                 // cowl and wipers
    full('p', 0.74, 1.08, 0.93, 0.22, 0.76), full('k', 1.1, 1.82, 0.63, 0.24, 0.76),
    sym('p', 1.08, 1.15, 0.86, 0.93, 0.63, 0.76), sym('p', 1.77, 1.84, 0.86, 0.93, 0.63, 0.76),
    sym('c', 0.84, 1.04, 0.93, 0.935, 0.48, 0.51), sym('c', 0.86, 1.02, 0.93, 0.935, 0.55, 0.58),
    // The long hardtop doors and the rear quarters, the chrome rocker molding, the door shut lines and push-button handles
    full('p', -1.08, 0.74, 0.93, 0.22, 0.88), sym('c', -1.08, 1.08, 0.93, 0.934, 0.235, 0.27),
    sym('ks', 0.72, 0.726, 0.93, 0.932, 0.3, 0.86), sym('ks', -0.45, -0.444, 0.93, 0.932, 0.3, 0.86),
    sym('c', -0.4, -0.27, 0.93, 0.94, 0.8, 0.822),
    // Over the rear arches the quarter tops step up a little behind the doors and run level to the tail, the deck lid
    // lying lower between them; the rear wells, arch corners and the quarter badges
    full('p', -1.84, -1.08, 0.93, 0.75, 0.88), full('k', -1.82, -1.1, 0.63, 0.24, 0.75),
    sym('p', -1.15, -1.08, 0.86, 0.93, 0.63, 0.75), sym('p', -1.84, -1.77, 0.86, 0.93, 0.63, 0.75),
    full('p', -2.72, -1.84, 0.93, 0.32, 0.88), sym('p', -2.72, -0.95, 0.83, 0.93, 0.88, 0.902),
    full('p', -2.7, -1.66, 0.83, 0.88, 0.892), sym('c', -2.5, -2.3, 0.93, 0.935, 0.62, 0.66),
    // The tail: a horizontal louvered lamp each side in a chrome bezel across most of the panel, a dark center section
    // with the lock, the bumper with the plate in its middle, the twin tailpipes under it
    sym('c', -2.726, -2.72, 0.1, 0.9, 0.6, 0.76), sym('tl', -2.73, -2.726, 0.13, 0.88, 0.62, 0.74),
    sym('c', -2.734, -2.73, 0.13, 0.88, 0.655, 0.662), sym('c', -2.734, -2.73, 0.13, 0.88, 0.698, 0.705),
    full('tr', -2.73, -2.72, 0.1, 0.62, 0.74), full('c', -2.734, -2.73, 0.03, 0.66, 0.71),
    full('c', -2.795, -2.72, 0.86, 0.32, 0.5), sym('c', -2.72, -2.52, 0.86, 0.926, 0.33, 0.49), full('w', -2.8, -2.795, 0.15, 0.34, 0.48),
    sym('c', -2.79, -2.66, 0.52, 0.58, 0.2, 0.25),
    // The driver's round chrome mirror on the left door
    [['c', 0.5, 0.58, -0.995, -0.935, 0.9, 0.96], ['c', 0.52, 0.56, -0.95, -0.93, 0.88, 0.9]],
    // The greenhouse, narrower than the body: the windshield raked in steps with its pillars, the pillarless side glass
    // (door and quarter windows meeting at a thin chrome edge), the roof with its drip moldings, then the rear window
    // between wide sail panels
    full('g', -1.12, 0.74, 0.8, 0.88, 1.03), full('g', -1.0, 0.54, 0.77, 1.03, 1.18), full('g', -0.9, 0.34, 0.735, 1.18, 1.32),
    full('r', -0.98, 0.2, 0.71, 1.32, 1.366), sym('c', -0.98, 0.2, 0.71, 0.718, 1.31, 1.326),
    sym('r', 0.62, 0.74, 0.795, 0.806, 0.88, 1.03), sym('r', 0.42, 0.54, 0.765, 0.776, 1.03, 1.18), sym('r', 0.22, 0.34, 0.73, 0.741, 1.18, 1.32),
    sym('c', -0.46, -0.445, 0.8, 0.806, 0.88, 1.03), sym('c', -0.46, -0.445, 0.77, 0.776, 1.03, 1.18),
    full('g', -1.66, -1.12, 0.66, 0.895, 1.03), full('g', -1.45, -1.0, 0.64, 1.03, 1.18), full('g', -1.24, -0.9, 0.62, 1.18, 1.31),
    sym('r', -1.66, -1.12, 0.66, 0.8, 0.88, 1.03), sym('r', -1.45, -1.0, 0.64, 0.77, 1.03, 1.18), sym('r', -1.24, -0.9, 0.62, 0.735, 1.18, 1.32));
  defineCar('gto64', {
    car: {
      fuel: 'carb',   // three two-barrel carburetors, no ECU
      short: 'GTO Tri-Power', year: 1965, drive: 'rear', mass: 1600, r: 0.345, fd: 3.55, gears: [2.56, 1.91, 1.48, 1.0], rev: 2.64, gate: 'p4',
      hp: 360, hpRpm: 5200, peakTq: 575, tqPeak: 3600, idle: 700, redline: 5500, gaugeMax: 7000, wb: 2.921, front: 0.56, cyl: 8, inertia: 3,
      grip: [0.78, 0.78], eyeH: 1.1, eyeHor: 0.45, paint: '#8f1d22', lowFrac: 0.72, idleTq: 0.35, cgH: 0.55, dragMul: 1.1,
      engine: '389 V8 Tri-Power, three two-barrels: 360 hp at 5,200 rpm, 575 Nm at 3,600 rpm (gross)', note: 'The one that started it. Huge torque, skinny bias-plies and drum brakes: the outside two carbs open when you mean it',
      blurb: 'A 1965 Pontiac GTO hardtop: the stacked-headlamp Tempest with the 389 on three deuces, a Muncie four-speed and red-line tires. A big engine in a mid-size car, and the muscle car was born.',
      dims: {len: 5.235, wid: 1.862, hgt: 1.366},
      shape: {track: 0.7365, tw: 0.1, hub: '#c9c9c4', axles: [-1.4605, 1.4605], parts: P},
      // Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
      cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.5).concat([['g', -1.12, 0.74, -0.8, 0.8, 0.88, 1.32]])},
      ix: {dash: '#1e1c1b', trim: '#2b2826', hoodY: 0.6, long: true, wheel: 4, cluster: 'box'},
      // The smooth body: a long, square slab with crisp shoulders and blunt ends, the quarters stepping up behind the
      // doors; the pillarless greenhouse with a raked windshield, a near-flat roof and the rear window between wide
      // sails. The stacked headlamps in their bezels, the split grille and prow, the long hood scoop, the chrome bumpers,
      // rocker moldings and louvered tail lamps; one chrome mirror on the driver's door
      smooth: {
        W: 0.93, nose: [2.0, 2.4, 8], tail: [-2.45, -2.73, 8], arch: [[0.4, 0.36], [0.39, 0.36]], rt: 0.04, rb: 0.05, bulge: 0.02,
        zs: [[-2.73, 0.87], [-2.68, 0.895], [-1.0, 0.9], [-0.88, 0.884], [0.7, 0.878], [0.82, 0.855], [2.2, 0.85], [2.4, 0.83]],   // quarters, belt, fender tops
        zb: [[-2.73, 0.33], [-2.62, 0.29], [-2.3, 0.24], [2.05, 0.24], [2.3, 0.29], [2.4, 0.31]],
        cr: [[-2.73, 0], [-2.62, -0.008], [-1.72, -0.008], [-1.66, 0], [0.75, 0], [0.86, 0.01], [2.3, 0.01], [2.4, 0]],
        gh: {
          zr: [[-1.68, 0.9], [-1.6, 0.94], [-1.45, 1.04], [-1.25, 1.17], [-1.05, 1.29], [-0.9, 1.345], [-0.6, 1.366], [0.0, 1.366], [0.14, 1.345],
            [0.25, 1.28], [0.42, 1.16], [0.6, 1.02], [0.72, 0.92], [0.76, 0.88]],
          Wb: [[-1.68, 0.78], [-1.2, 0.8], [0.5, 0.8], [0.76, 0.77]], Wt: [[-1.68, 0.64], [-1.0, 0.7], [0.2, 0.7], [0.76, 0.66]],
          ws: [0.16, 0.13], rw: [-0.92, -0.95], side: [0.72, -1.12, 0.6, 0.9], pillars: [[-0.46, -0.445, 'chrome']]},
        decals: [
          ['nose', -0.6, 0.6, 0.5, 0.785, 'trim'], ['nose', -0.6, 0.6, 0.575, 0.585, 'chrome', {off: 0.004}], ['nose', -0.6, 0.6, 0.64, 0.65, 'chrome', {off: 0.004}],
          ['nose', -0.6, 0.6, 0.705, 0.715, 'chrome', {off: 0.004}], ['nose', -0.6, 0.6, 0.785, 0.8, 'chrome'], ['nose', -0.6, 0.6, 0.485, 0.5, 'chrome'],
          ['nose', -0.46, -0.26, 0.6, 0.66, 'chrome', {off: 0.006}],                                            // grille, bars, surround, badge
          ['side', 0.84, 1.04, 0.48, 0.51, 'chrome'], ['side', 0.86, 1.02, 0.55, 0.58, 'chrome'], ['side', -2.5, -2.3, 0.62, 0.66, 'chrome'],   // badges
          ['side', -1.08, 1.08, 0.235, 0.27, 'chrome'], ['side', 0.72, 0.726, 0.3, 0.86, 'seam'], ['side', -0.45, -0.444, 0.3, 0.86, 'seam'],
          ['side', -0.4, -0.27, 0.8, 0.822, 'chrome', {off: 0.006}],
          ['tail', 0.1, 0.9, 0.6, 0.76, 'chrome'], ['tail', 0.13, 0.88, 0.62, 0.74, 'red', {off: 0.005}], ['tail', -0.1, 0.1, 0.62, 0.74, 'trim', {off: 0.005}],
          ['tail', 0.13, 0.88, 0.655, 0.662, 'chrome', {off: 0.007}], ['tail', 0.13, 0.88, 0.698, 0.705, 'chrome', {off: 0.007}], ['tail', -0.03, 0.03, 0.66, 0.71, 'chrome', {off: 0.007}],
          ['top', 0.8, 2.3, 0.78, 0.786, 'seam'], ['top', 0.74, 0.86, -0.78, 0.78, 'trim'], ['top', -2.68, -1.66, 0.82, 0.826, 'seam'], ['top', -1.7, -1.66, -0.82, 0.82, 'seam']],
        parts: [
          ['round', 2.36, 2.44, -0.74, 0.74, 0.3, 0.47, 'chrome', {rr: 0.03}], ['round', 2.16, 2.42, 0.7, 0.926, 0.3, 0.47, 'chrome', {rr: 0.035}],   // front bumper
          ['box', 2.42, 2.428, 0.73, 0.84, 0.35, 0.42, 'amber'], ['box', 2.438, 2.445, -0.15, 0.15, 0.32, 0.45, 'plate'],
          ['box', 2.34, 2.398, 0.62, 0.875, 0.5, 0.835, 'chrome'], ['round', 2.3, 2.418, 0.875, 0.93, 0.47, 0.85, 'paint', {rr: 0.02}],   // lamp bezels, fender tips
          ['cyl', 2.36, 2.41, 0.675, 0.825, 0.672, 0.822, 'lens', {axis: 'u', lens: 1}], ['cyl', 2.36, 2.41, 0.675, 0.825, 0.512, 0.662, 'lens', {axis: 'u', lens: 1}],
          ['round', 2.3, 2.43, -0.055, 0.055, 0.485, 0.83, 'paint', {rr: 0.02, one: true}], ['box', 2.425, 2.432, -0.03, 0.03, 0.66, 0.74, 'chrome', {one: true}],   // the prow
          ['round', 1.25, 1.74, -0.28, 0.28, 0.84, 0.892, 'paint', {rr: 0.02, face: 'trim'}],                  // the hood scoop
          ['box', 0.8, 0.84, 0.05, 0.4, 0.866, 0.876, 'trim'],                                                 // wipers
          ['round', -2.8, -2.7, -0.86, 0.86, 0.32, 0.5, 'chrome', {rr: 0.03}], ['round', -2.74, -2.52, 0.8, 0.926, 0.33, 0.49, 'chrome', {rr: 0.035}],   // rear bumper
          ['box', -2.806, -2.798, -0.15, 0.15, 0.34, 0.48, 'plate'],
          ['round', 0.5, 0.58, -0.995, -0.935, 0.9, 0.96, 'chrome', {rr: 0.025}], ['box', 0.52, 0.56, -0.95, -0.92, 0.88, 0.9, 'chrome'],   // the mirror
          ['cyl', -2.79, -2.66, 0.52, 0.58, 0.2, 0.26, 'chrome', {axis: 'u'}]],                                // twin tailpipes
        wheel: {style: 'cover', hub: '#c9c9c4'}}
    },
    roster: {tier: 3, name: 'Pontiac GTO', price: 52000, years: [1964, 1965]},
    family: 'Pontiac GTO', gen: '1964-65 (A-body)',
    engine: ['Pontiac 389 Tri-Power V8', 290], maker: 'gm', engineCost: 8000,
    swaps: ['gto67', 'gto69', 'grandam73', 'ls1'],
    sound: ['v8', {lope: 0.36, gain: 1.2, pk1: [66, 11]}],
    autoBox: {gears: [1.76, 1.0], name: 'two-speed automatic'}
  });
})();
