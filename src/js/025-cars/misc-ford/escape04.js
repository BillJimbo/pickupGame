// The 2004 Ford Escape XLT V6 4WD (the first generation, 2001-2007, built with Mazda on the Tribute's unibody): the
// Duratec 30 3.0 V6, 200 hp at 6,000 rpm and 266 Nm (196 lb-ft) at 4,850, which came only with the CD4E four-speed
// automatic (2.47 / 1.47 / 1.00 / 0.75, R 2.11, 3.91 final drive). Its four-wheel drive (Control Trac II) runs on the
// front wheels and sends drive to the rear through a viscous coupling when the fronts slip, so about 85/15 here. The
// manual Escapes were the 2.0 Zetec four's, with the MTX75 five-speed (3.42 / 2.14 / 1.45 / 1.03 / 0.77, R 3.47):
// those are the gears below, which Bill can fit behind the V6 on a 4.06 final drive.
// Its real size: 4.39 m long (0.92 m ahead of the front axle, 0.855 behind the rear), 1.78 wide over the flares, 1.775
// high on its roof rails, axles 2.62 m apart, 1.565 m track, 235/70R16 tires, 1,520 kg at the curb.
// The 2001-2004 XLT's look: a boxy two-box body, big square headlamps either side of a grille split by a body-color
// bar with the badge in its middle, gray bumpers and lower cladding wrapping into squared-off flares round the wheels,
// an upright greenhouse with black B- and C-pillars and body-color D-pillars, a quarter window, tall tail lamps up
// the rear corners beside the liftgate with its flip-up glass, roof rails with two crossbars.
{
const P = parts(
  // The front bumper in gray: a middle, two corners and the sides wrapping back to the wheel openings, the black lip
  // under it, the lower intake and the fog lamps in their pockets
  full('k', 2.08, 2.23, 0.5, 0.36, 0.62), sym('k', 2.0, 2.2, 0.5, 0.875, 0.36, 0.62), sym('k', 1.75, 2.0, 0.84, 0.89, 0.38, 0.62),
  full('k', 1.98, 2.18, 0.75, 0.3, 0.36), full('i', 2.23, 2.234, 0.34, 0.42, 0.54),
  sym('k', 2.2, 2.232, 0.52, 0.72, 0.44, 0.55), sym('hlt', 2.232, 2.238, 0.56, 0.68, 0.46, 0.53),
  // The face: a body-color band over the bumper, the big square headlamps with amber turn signals at their outer ends
  // and amber side markers, the dark grille split by a body-color bar with a chrome strip and the badge in its middle
  nose(2.08, 2.22, 0.875, 0.62, 0.74, 0.45), nose(2.0, 2.2, 0.875, 0.74, 0.99, 0.45),
  sym('hl', 2.2, 2.215, 0.46, 0.78, 0.75, 0.97), sym('am', 2.2, 2.215, 0.78, 0.865, 0.75, 0.97), sym('am', 2.08, 2.17, 0.875, 0.881, 0.8, 0.9),
  full('k', 2.2, 2.212, 0.44, 0.75, 0.97), full('p', 2.212, 2.218, 0.44, 0.84, 0.88), full('c', 2.218, 2.221, 0.42, 0.855, 0.865),
  full('c', 2.221, 2.228, 0.09, 0.83, 0.89),
  // The fenders and the hood: flat and high, rising a little to the black cowl, with a low bulge down the middle
  full('p', 1.73, 2.0, 0.875, 0.62, 0.99), full('p', 0.89, 1.73, 0.875, 0.86, 1.0),
  full('p', 1.55, 2.18, 0.86, 0.99, 1.025), full('p', 1.0, 1.55, 0.86, 0.99, 1.055), full('p', 1.15, 1.95, 0.42, 1.025, 1.045),
  full('k', 0.95, 1.02, 0.84, 1.06, 1.1),
  // The gray flares round the front wheel, squared off, and the black wheel well
  sym('k', 0.89, 1.73, 0.875, 0.89, 0.8, 0.86), sym('k', 0.89, 0.97, 0.875, 0.89, 0.42, 0.8), sym('k', 1.65, 1.73, 0.875, 0.89, 0.42, 0.8),
  sym('k', 0.89, 1.05, 0.875, 0.89, 0.7, 0.8), sym('k', 1.57, 1.73, 0.875, 0.89, 0.7, 0.8),
  full('k', 0.92, 1.7, 0.64, 0.44, 0.82),
  // The four doors over the gray cladding, the belt molding, door handles and the black mirrors
  full('p', -0.89, 0.89, 0.875, 0.36, 1.09), sym('k', -0.89, 0.89, 0.875, 0.889, 0.36, 0.58),
  sym('ks', -2.1, 0.88, 0.875, 0.879, 1.083, 1.093),
  sym('ks', 0.32, 0.46, 0.875, 0.882, 0.98, 1.01), sym('ks', -0.6, -0.46, 0.875, 0.882, 0.98, 1.01),
  sym('k', 0.72, 0.86, 0.88, 1.06, 1.12, 1.27),
  // The rear quarters over the rear wheels with their flares and well, the fuel door on the left
  full('p', -1.73, -0.89, 0.875, 0.86, 1.09), full('p', -2.15, -1.73, 0.875, 0.6, 1.09),
  sym('k', -1.73, -0.89, 0.875, 0.89, 0.8, 0.86), sym('k', -0.97, -0.89, 0.875, 0.89, 0.42, 0.8), sym('k', -1.73, -1.65, 0.875, 0.89, 0.42, 0.8),
  sym('k', -1.05, -0.89, 0.875, 0.89, 0.7, 0.8), sym('k', -1.73, -1.57, 0.875, 0.89, 0.7, 0.8),
  full('k', -1.7, -0.92, 0.64, 0.44, 0.82), sym('k', -2.15, -1.73, 0.875, 0.889, 0.38, 0.6),
  [['p', -1.62, -1.46, -0.881, -0.875, 0.92, 1.04]],
  // The tail: the gray bumper with its step pad, the liftgate between the lamps with the plate in its recess under a
  // chrome garnish, the tall tail lamps up the corners with their clear reversing lenses, wrapping onto the sides
  full('k', -2.165, -2.0, 0.86, 0.36, 0.64), full('i', -2.165, -2.08, 0.55, 0.64, 0.645),
  full('k', -2.153, -2.15, 0.2, 0.74, 0.92), full('w', -2.157, -2.153, 0.17, 0.76, 0.9), full('c', -2.155, -2.15, 0.35, 0.93, 0.97),
  sym('tl', -2.16, -2.14, 0.66, 0.875, 0.82, 1.32), sym('w', -2.164, -2.16, 0.69, 0.84, 0.96, 1.04), sym('tl', -2.14, -2.06, 0.875, 0.882, 0.86, 1.28),
  sym('k', -2.155, -2.15, 0.64, 0.66, 0.64, 1.09),
  [['c', -2.18, -2.04, -0.6, -0.52, 0.3, 0.36]],
  // Underneath: the floor, the rear subframe
  full('k', -2.0, 1.95, 0.62, 0.28, 0.38), full('k', -1.45, -1.17, 0.4, 0.26, 0.36),
  // The greenhouse, narrowing a little as it rises: the windshield raked back in steps, the side glass, the roof, the
  // liftgate glass between the body-color D-pillars
  full('g', -2.1, 0.95, 0.85, 1.09, 1.24), full('g', -2.1, 0.72, 0.835, 1.24, 1.38), full('g', -2.1, 0.5, 0.82, 1.38, 1.52),
  full('g', -2.1, 0.3, 0.805, 1.52, 1.66), full('r', -2.12, 0.36, 0.8, 1.66, 1.72),
  // The body-color A-pillars beside the windshield's steps
  sym('r', 0.87, 0.95, 0.835, 0.855, 1.09, 1.24), sym('r', 0.64, 0.72, 0.82, 0.84, 1.24, 1.38), sym('r', 0.42, 0.5, 0.805, 0.825, 1.38, 1.52),
  sym('r', 0.22, 0.3, 0.79, 0.81, 1.52, 1.66),
  // The black B- and C-pillars, following the glass's steps
  sym('rk', -0.42, -0.34, 0.84, 0.855, 1.09, 1.24), sym('rk', -0.42, -0.34, 0.825, 0.84, 1.24, 1.38), sym('rk', -0.42, -0.34, 0.81, 0.825, 1.38, 1.52), sym('rk', -0.42, -0.34, 0.795, 0.81, 1.52, 1.66),
  sym('rk', -1.24, -1.14, 0.84, 0.855, 1.09, 1.24), sym('rk', -1.24, -1.14, 0.825, 0.84, 1.24, 1.38), sym('rk', -1.24, -1.14, 0.81, 0.825, 1.38, 1.52), sym('rk', -1.24, -1.14, 0.795, 0.81, 1.52, 1.66),
  // The broad body-color D-pillars round the liftgate glass
  sym('r', -2.11, -1.88, 0.62, 0.855, 1.09, 1.24), sym('r', -2.11, -1.9, 0.62, 0.84, 1.24, 1.38), sym('r', -2.11, -1.92, 0.62, 0.825, 1.38, 1.52),
  sym('r', -2.11, -1.94, 0.6, 0.81, 1.52, 1.66),
  // The roof rails with two crossbars, and the high brake lamp over the liftgate glass
  sym('rk', -1.95, 0.1, 0.6, 0.66, 1.72, 1.755), full('rk', -0.6, -0.55, 0.6, 1.745, 1.775), full('rk', -1.6, -1.55, 0.6, 1.745, 1.775),
  full('tr', -2.125, -2.113, 0.15, 1.62, 1.65));
defineCar('escape04', {
  car: {
    short: 'Escape', year: 2004, drive: 'awd', awdFront: 0.85, mass: 1520, r: 0.368, fd: 4.06, gears: [3.42, 2.14, 1.45, 1.03, 0.77], rev: 3.47,
    hp: 200, hpRpm: 6000, peakTq: 266, tqPeak: 4850, idle: 700, redline: 6500, gaugeMax: 7000, wb: 2.62, front: 0.58, cyl: 6, inertia: 3.6,
    grip: [0.86, 0.86], eyeH: 1.33, eyeHor: 0.46, paint: '#7d1a1f', cgH: 0.72, dragMul: 1.25, lowFrac: 0.7, idleTq: 0.3, stallRpm: 2500,
    travel: [0.15, 0.2],
    // The Duratec's torque (from dyno sheets): a broad, even rise to the peak at 4,850, 237 Nm (200 hp) at 6,000
    curve: [[0, 0], [600, 170], [1500, 205], [2500, 228], [3500, 248], [4850, 266], [5500, 259], [6000, 237], [6500, 212], [7300, 120]],
    engine: 'Duratec 30 3.0 V6: 200 hp at 6,000 rpm, 266 Nm at 4,850 rpm',
    note: 'No clutch: R, N, D and it shifts itself. The V6 only came with the automatic; Bill can fit the four-cylinder Escape\'s five-speed manual',
    blurb: 'A 2004 Ford Escape XLT V6: a boxy little SUV on a car\'s unibody, the 3.0 Duratec V6, a four-speed automatic and four-wheel drive that wakes up when the fronts slip.',
    dims: {len: 4.395, wid: 1.78, hgt: 1.775},
    shape: {track: 0.7825, tw: 0.115, hub: '#c2c4c0', axles: [-1.31, 1.31], parts: P},
    ix: {dash: '#2a2a2c', trim: '#55534f', hoodY: 0.66, wheel: 4, cluster: 'pod', upright: true},
    // The realistic body: a tall slab-sided box on a gray lower band that stands out as the cladding and the squared
    // flares, lifted into an arch over each wheel; a flat hood and a blunt nose; the upright greenhouse with a raked
    // windshield, a flat roof and an upright liftgate, the side glass broken by black B- and C-pillars
    smooth: {
      W: 0.89, nose: [2.0, 2.23, 4], tail: [-2.1, -2.165, 8], arch: [0.43, 0.38],
      wv: [[-2.165, 0.97], [-2.05, 1], [1.95, 1], [2.23, 0.95]],
      zs: [[-2.165, 1.06], [-2.13, 1.09], [0.9, 1.09], [0.98, 1.06], [1.5, 1.04], [2.0, 1.0], [2.15, 0.97], [2.23, 0.93]],
      cr: [[-2.165, 0], [0.9, 0], [1.0, 0.02], [2.0, 0.02], [2.23, 0]],
      zb: [[-2.165, 0.42], [-2.1, 0.36], [1.95, 0.36], [2.1, 0.4], [2.23, 0.5]],
      rt: [[-2.165, 0.05], [0.9, 0.05], [1.0, 0.07], [2.23, 0.08]], rb: 0.05, bulge: 0.02,
      fender: {z: [[-2.165, 0.6], [-1.83, 0.6], [-1.73, 0.86], [-0.89, 0.86], [-0.79, 0.58], [0.79, 0.58], [0.89, 0.86], [1.73, 0.86], [1.83, 0.62], [2.23, 0.62]], in: 0.015},
      gh: {
        zr: [[-2.12, 1.64], [-2.08, 1.68], [-0.5, 1.72], [0.2, 1.715], [0.32, 1.66], [0.5, 1.52], [0.72, 1.38], [0.97, 1.1]],
        Wb: [[-2.12, 0.82], [-1.95, 0.855], [0.8, 0.855], [0.97, 0.84]], Wt: [[-2.12, 0.74], [-1.9, 0.78], [0.0, 0.79], [0.3, 0.77], [0.97, 0.75]],
        ws: [0.02, -0.01], side: [0.86, -1.9, 0.1, 1.2], pillars: [[-0.42, -0.34, 'trim'], [-1.24, -1.14, 'trim']],
        back: {win: [1.12, 1.62], inset: 0.14}},
      decals: [
        ['nose', 0.46, 0.78, 0.75, 0.97, 'lens', {lens: 1}], ['nose', 0.78, 0.88, 0.75, 0.97, 'amber'],       // the square headlamps and turn signals
        ['nose', -0.44, 0.44, 0.75, 0.97, 'trim'], ['nose', -0.44, 0.44, 0.84, 0.88, 'paint', {off: 0.005}],  // the grille and its body-color bar
        ['nose', -0.42, 0.42, 0.855, 0.865, 'chrome', {off: 0.008}],
        ['side', 2.08, 2.17, 0.8, 0.9, 'amber'],                                                               // side markers
        ['side', -2.1, 2.0, 0.36, 0.58, 'trim'], ['side', 0.89, 1.73, 0.58, 0.86, 'trim'], ['side', -1.73, -0.89, 0.58, 0.86, 'trim'],   // the gray cladding and flares
        ['side', 0.88, 0.886, 0.58, 1.08, 'seam'], ['side', -0.38, -0.374, 0.58, 1.08, 'seam'], ['side', -1.18, -1.174, 0.86, 1.08, 'seam'],   // door shut lines
        ['side', 0.32, 0.46, 0.98, 1.01, 'trim'], ['side', -0.6, -0.46, 0.98, 1.01, 'trim'],                   // door handles
        ['side', -2.1, 0.88, 1.083, 1.093, 'trim'],                                                            // the belt molding
        ['side', -1.62, -1.46, 0.92, 1.04, 'seam', {s: -1}],                                                   // the fuel door, left
        ['tail', 0.66, 0.875, 0.82, 1.32, 'red'], ['tail', 0.69, 0.84, 0.96, 1.04, 'clear'],                  // the tall tail lamps
        ['tail', -0.66, -0.655, 0.64, 1.09, 'seam'], ['tail', 0.655, 0.66, 0.64, 1.09, 'seam'],               // the liftgate's edges
        ['top', 0.95, 1.02, -0.84, 0.84, 'trim'], ['top', 2.0, 2.01, -0.86, 0.86, 'seam'],                     // the cowl, the hood's front edge
        ['top', 1.15, 1.95, -0.42, 0.42, 'paint', {off: 0.012}]],                                              // the bulge down the hood
      parts: [
        ['round', 2.0, 2.23, -0.875, 0.875, 0.36, 0.62, 'trim', {rr: 0.05}], ['box', 1.98, 2.18, -0.75, 0.75, 0.3, 0.36, 'trim'],   // the front bumper and lip
        ['round', 2.2, 2.232, 0.52, 0.72, 0.44, 0.55, 'trim', {rr: 0.02}], ['round', 2.225, 2.238, 0.56, 0.68, 0.46, 0.53, 'lens', {rr: 0.02, face: 'lens'}],   // fog lamps
        ['box', 2.23, 2.236, -0.34, 0.34, 0.42, 0.54, 'liner', {one: 1}],                                     // the intake
        ['box', 2.221, 2.232, -0.09, 0.09, 0.83, 0.89, 'chrome', {one: 1}],                                   // the badge (a part: a decal across the center line stretches on a blunt nose)
        ['round', -2.172, -2.0, -0.86, 0.86, 0.36, 0.64, 'trim', {rr: 0.04}], ['box', -2.172, -2.08, -0.55, 0.55, 0.64, 0.645, 'rubber', {one: 1}],   // rear bumper, step pad
        ['box', -2.172, -2.165, -0.17, 0.17, 0.76, 0.9, 'plate', {one: 1}], ['box', -2.172, -2.165, -0.35, 0.35, 0.93, 0.97, 'chrome', {one: 1}],   // plate and garnish
        ['cyl', -2.19, -2.04, -0.6, -0.52, 0.3, 0.36, 'chrome', {axis: 'u', one: 1}],                         // the tailpipe
        ['box', -2.0, 1.95, -0.62, 0.62, 0.28, 0.38, 'under', {one: 1}],
        ['round', 0.72, 0.86, 0.88, 1.06, 1.12, 1.27, 'trim', {rr: 0.03}],                                    // mirrors
        ['round', -1.95, -0.02, 0.6, 0.66, 1.7, 1.755, 'trim', {rr: 0.015}],                                    // roof rails and crossbars
        ['box', -0.6, -0.55, -0.6, 0.6, 1.745, 1.775, 'trim', {one: 1}], ['box', -1.6, -1.55, -0.6, 0.6, 1.745, 1.775, 'trim', {one: 1}],
        ['box', -2.13, -2.113, -0.15, 0.15, 1.62, 1.65, 'red', {one: 1}]],                                    // high brake lamp
      wheel: {style: 'alloy', spokes: 5, hub: '#c2c4c0'}}
  },
  roster: {tier: 1, name: 'Ford Escape XLT V6', price: 3600, years: [2001, 2004]},
  family: 'Ford Escape', gen: '1st gen (2001-07)',
  engine: ['Ford Duratec 30 3.0 V6', 150], maker: 'ford', engineCost: 1800,
  swaps: ['fox87', 'ls1'],
  sound: ['v6', {lope: 0.08, gain: 1.0}],
  starter: {hz: 66, chug: 11, depth: 0.24, whine: 2600, whineLv: 0.09, time: 0.55, flare: 1.5},
  autoBox: {gears: [2.47, 1.47, 1.0, 0.75], rev: 2.11, fd: 3.91, name: 'four-speed automatic'},
  factoryBox: 'auto', safety: 'abs', suv: true, traffic: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.escape04.cab3d = {parts: CARS.escape04.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.1, 0.95, -0.85, 0.85, 1.09, 1.66]])};
}
