// The Celica's physics are hand-written in CARS (010-core-and-base-cars.js); its box model and cab are here. The
// smooth "Realistic" body is the profile in 201-smooth-celica-profile.js.
// The 1991 Celica ST coupe from outside (the fifth-generation T180 notchback, not the liftback), at its real size:
// 4.42 m long, 1.70 m wide, 1.30 m high, axles 2.52 m apart, 185/70R13 tires on a 1.46 m track. A low rounded wedge
// nose with the pop-up headlamps down (body-color covers lying in the hood's corners; raised they are CEL_POP_BOXES),
// a slim slot over the body-color bumper with its wide intake and the parking and turn lamps round its corners; a hood
// rising in steps to a black cowl, a steeply raked windshield, frameless door glass with a quarter window behind a
// black B-pillar, body-color C-pillars (sail panels) beside a sloping rear window, a short high trunk with the spoiler
// on two stands, wraparound tail lamps joined by a dark red panel, the plate on the rear bumper and a single
// tailpipe. The wheel arches are left open over the tires, which wear the ST's silver wheel covers.
// The sail panels are kind 'r' so they draw after the glass beside them (as the roof does).
CARS.celica.paint = '#2f6b6e';
CARS.celica.dims = {len: 4.42, wid: 1.7, hgt: 1.3};
// The raised pop-ups for the box model (Classic), added while the lamps are up
const CEL_POP_BOXES = parts(sym('pp', 1.86, 2.085, 0.42, 0.72, 0.6, 0.77), sym('pl', 2.085, 2.1, 0.44, 0.57, 0.63, 0.75), sym('pl', 2.085, 2.1, 0.59, 0.7, 0.63, 0.75));
CARS.celica.shape = {track: 0.73, tw: 0.095, axles: [-1.26, 1.26], hub: '#a9aaa6', parts: parts(
  // The body-color bumper (a middle and rounded corners) with its wide black intake and the lip under it; the parking
  // and turn lamps along its top corners, wrapping round onto the sides
  [['p', 2.12, 2.22, -0.45, 0.45, 0.25, 0.47]], sym('p', 2.1, 2.2, 0.45, 0.72, 0.25, 0.47), sym('p', 2.0, 2.15, 0.72, 0.83, 0.25, 0.47),
  full('k', 2.215, 2.225, 0.44, 0.29, 0.38), full('k', 2.02, 2.2, 0.72, 0.2, 0.25),
  sym('am', 2.195, 2.205, 0.56, 0.72, 0.41, 0.46), sym('am', 2.145, 2.155, 0.72, 0.82, 0.41, 0.46), sym('am', 2.02, 2.12, 0.83, 0.836, 0.41, 0.46),
  // The low nose over it, the slim slot and the badge in its face, rising to the fenders; the pop-up covers lying in the
  // hood's corners with the black lamp faces showing at their front edges
  nose(2.0, 2.13, 0.83, 0.45, 0.62, 0.42), full('k', 2.13, 2.14, 0.32, 0.5, 0.54), full('c', 2.14, 2.145, 0.035, 0.555, 0.585),
  nose(1.62, 2.0, 0.85, 0.25, 0.67, 0.42),
  sym('p', 1.76, 2.07, 0.42, 0.78, 0.67, 0.68), sym('k', 2.07, 2.09, 0.42, 0.78, 0.615, 0.675),
  sym('am', 1.72, 1.84, 0.85, 0.856, 0.42, 0.46),                                                          // side markers
  // The hood over the front wheels, rising in steps to the black cowl; the fender edge over each wheel, the arch's
  // corners rounding it and the black wheel well behind the tire
  full('p', 1.36, 1.62, 0.85, 0.63, 0.73), full('p', 1.12, 1.36, 0.85, 0.63, 0.78), full('p', 0.9, 1.12, 0.85, 0.63, 0.82),
  full('k', 0.86, 0.98, 0.76, 0.82, 0.86),
  sym('p', 1.55, 1.62, 0.79, 0.85, 0.5, 0.63), sym('p', 0.9, 0.97, 0.79, 0.85, 0.5, 0.63), full('k', 0.93, 1.59, 0.62, 0.22, 0.63),
  // The long doors with their sills, the rear quarters stepping up over the back wheels, their arches and wells
  full('p', -0.92, 0.9, 0.85, 0.25, 0.86), sym('p', -0.92, 0.9, 0.8, 0.852, 0.2, 0.26),
  full('p', -1.25, -0.92, 0.85, 0.63, 0.88), full('p', -1.62, -1.25, 0.85, 0.63, 0.9),
  sym('p', -0.99, -0.92, 0.79, 0.85, 0.5, 0.63), sym('p', -1.62, -1.55, 0.79, 0.85, 0.5, 0.63), full('k', -1.59, -0.93, 0.62, 0.22, 0.63),
  // The tail, rounding in at its corners, and the short trunk lid on top
  [['p', -2.12, -1.62, -0.45, 0.45, 0.27, 0.91]], sym('p', -2.1, -1.62, 0.45, 0.75, 0.27, 0.91), sym('p', -2.04, -1.62, 0.75, 0.85, 0.27, 0.905),
  full('p', -2.06, -1.55, 0.74, 0.91, 0.93),
  // The tail lamps across the back and round the corners, the reversing lamps and the dark red panel between them
  sym('tl', -2.125, -2.105, 0.42, 0.75, 0.66, 0.86), sym('tl', -2.06, -2.035, 0.75, 0.83, 0.66, 0.86), sym('tl', -2.0, -1.88, 0.85, 0.856, 0.68, 0.85),
  sym('w', -2.127, -2.12, 0.3, 0.42, 0.68, 0.84), full('tr', -2.126, -2.12, 0.3, 0.68, 0.84),
  // The rear bumper (a middle and two corners), its black valance, the plate and the tailpipe on the left
  [['p', -2.2, -2.1, -0.45, 0.45, 0.25, 0.52]], sym('p', -2.17, -2.08, 0.45, 0.74, 0.25, 0.52), sym('p', -2.12, -2.02, 0.74, 0.83, 0.25, 0.52),
  full('k', -2.16, -1.98, 0.7, 0.21, 0.26), full('w', -2.206, -2.2, 0.16, 0.3, 0.43),
  [['c', -2.23, -2.1, -0.61, -0.53, 0.235, 0.285]],
  // The rear spoiler on its two stands, with the high brake lamp in its back edge
  full('s', -2.09, -1.86, 0.7, 0.995, 1.035), sym('s', -2.03, -1.92, 0.5, 0.58, 0.925, 1.0), full('tl', -2.095, -2.088, 0.2, 1.004, 1.026),
  // The side molding, the door shut lines and handles (drawn after the body, on the side facing you), the mirrors
  sym('ks', -0.88, 0.88, 0.85, 0.857, 0.48, 0.53), sym('ks', 0.856, 0.864, 0.85, 0.855, 0.27, 0.84), sym('ks', -0.426, -0.418, 0.85, 0.855, 0.27, 0.85),
  sym('ks', -0.38, -0.27, 0.85, 0.857, 0.77, 0.795),
  sym('k', 0.62, 0.74, 0.85, 0.97, 0.9, 0.97), sym('k', 0.64, 0.72, 0.76, 0.85, 0.88, 0.92),
  sym('wc', 1.13, 1.39, 0.825, 0.835, 0.18, 0.44), sym('wc', -1.39, -1.13, 0.825, 0.835, 0.18, 0.44),
  // The greenhouse, narrower than the body: the windshield raked in steps, the frameless side glass, the roof with its
  // black drip moldings; the black B-pillar following the glass's steps with the quarter window behind it
  full('g', -1.05, 0.88, 0.77, 0.86, 0.98), full('g', -1.0, 0.66, 0.745, 0.98, 1.08), full('g', -0.96, 0.47, 0.72, 1.08, 1.17),
  full('g', -0.93, 0.3, 0.7, 1.17, 1.25),
  full('r', -0.95, 0.24, 0.68, 1.25, 1.3), sym('rk', -0.95, 0.32, 0.68, 0.692, 1.235, 1.262),
  sym('rk', -0.46, -0.4, 0.765, 0.775, 0.86, 0.98), sym('rk', -0.46, -0.4, 0.74, 0.75, 0.98, 1.08), sym('rk', -0.46, -0.4, 0.715, 0.725, 1.08, 1.17),
  sym('rk', -0.46, -0.4, 0.695, 0.705, 1.17, 1.25),
  // The sloping rear window down to the trunk, between the sail panels
  full('g', -1.15, -0.95, 0.66, 0.86, 1.22), full('g', -1.32, -1.15, 0.64, 0.86, 1.11), full('g', -1.5, -1.32, 0.62, 0.86, 0.99),
  sym('r', -1.15, -0.95, 0.66, 0.76, 0.86, 1.22), sym('r', -1.32, -1.15, 0.64, 0.78, 0.86, 1.11), sym('r', -1.5, -1.32, 0.62, 0.8, 0.86, 0.99))};
// The Celica and the Ram are drawn by hand from outside, so their 3D cabs get a parts list of their own (the same
// format as a roster car's shape): here the model's parts with one windshield pane in place of the stepped glass
// (the nose seen over the dash follows the outside model: the hood stepping down to the low nose, the pop-ups down)
CARS.celica.cab3d = {paint: '#2f6b6e', ix: {dash: '#3a3c41', trim: '#33353a', wheel: 3, cluster: 'box', style: 't180'},
  parts: CARS.celica.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.05, 0.88, -0.77, 0.77, 0.86, 1.25]])};
