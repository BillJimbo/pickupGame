/* ---------- the 1991 Celica's smooth body ---------- */
// The Celica ST coupe's profile for the smooth bodies (see the schema at the top of 200-smooth-bodies.js), from the
// real car's dimensions. The lower body is a rounded rectangle in section (a slightly bulging side, a tight radius at
// the shoulder through the cabin and a round one at the ends, a crowned hood and trunk), tapering into round corners
// at the nose and tail, lifted into an arch over each wheel. The greenhouse stands on it: a raked windshield, the roof,
// the sloping rear window and a separate trunk, narrowing toward the top, frameless side glass with a black B-pillar.
// Lamps, the grille slot and intake, door seams, the side molding, the cowl, hood and trunk shut lines and the plate
// are patches over the panels; pop-up headlamps in the hood corners; mirrors, the tailpipe and the rear spoiler with
// its high brake lamp are solid parts; the ST's silver wheel covers.
CARS.celica.smooth = {
  W: 0.85, nose: [1.8, 2.22, 2.6], tail: [-1.93, -2.19, 2.7], arch: [0.37, 0.3], track: 0.73,
  zs: [[-2.19, 0.84], [-2.12, 0.9], [-1.95, 0.918], [-1.55, 0.908], [-1.1, 0.875], [-0.5, 0.862], [0.5, 0.858], [0.88, 0.84], [1.05, 0.8],
    [1.3, 0.75], [1.6, 0.7], [1.9, 0.652], [2.08, 0.612], [2.18, 0.57], [2.22, 0.53]],                    // the shoulder: trunk, belt line, fender tops
  cr: [[-2.19, 0], [-2.02, 0.02], [-1.6, 0.02], [-1.45, 0], [0.9, 0], [1.05, 0.03], [2.0, 0.03], [2.22, 0]],   // crown of the trunk and hood
  zb: [[-2.19, 0.38], [-2.15, 0.29], [-2.05, 0.255], [-1.8, 0.24], [-1.0, 0.215], [1.0, 0.215], [1.85, 0.232], [2.1, 0.25], [2.19, 0.27], [2.22, 0.31]],
  rt: [[-2.19, 0.09], [-1.4, 0.09], [-1.1, 0.045], [0.8, 0.045], [1.1, 0.09], [2.22, 0.09]],              // shoulder radius
  gh: {
    zr: [[-1.6, 0.86], [-1.52, 0.9], [-1.45, 0.96], [-1.3, 1.06], [-1.12, 1.16], [-0.95, 1.232], [-0.78, 1.27], [-0.5, 1.292], [-0.2, 1.296],
      [0.0, 1.288], [0.12, 1.27], [0.3, 1.205], [0.5, 1.12], [0.7, 1.02], [0.85, 0.935], [0.95, 0.87], [1.0, 0.8]],   // the greenhouse's top line
    Wb: [[-1.6, 0.72], [-1.3, 0.76], [0.6, 0.76], [0.85, 0.72], [1.0, 0.62]],                                   // its half width at the belt
    Wt: [[-1.6, 0.6], [-1.3, 0.63], [-0.9, 0.665], [-0.3, 0.68], [0.3, 0.665], [1.0, 0.6]],                    // and at the top
    ws: [0.1, 0.07], rw: [-0.92, -0.95], side: [0.8, -0.95, 0.85, 0.9], pillars: [[-0.45, -0.4, 'trim']]},
  decals: [
    ['side', -0.86, 0.86, 0.48, 0.53, 'trim', {off: 0.004}],                                               // the side molding
    ['side', 0.858, 0.866, 0.26, 0.85, 'seam'], ['side', -0.426, -0.418, 0.26, 0.85, 'seam'],               // door shut lines
    ['side', -0.38, -0.27, 0.77, 0.795, 'trim', {off: 0.004}],                                             // door handles
    ['nose', 0.5, 0.9, 0.45, 0.53, 'amber'],                                                               // parking and turn lamps round the corners
    ['tail', 0.42, 0.98, 0.66, 0.84, 'red'], ['tail', 0.3, 0.42, 0.66, 0.84, 'clear'],                     // tail and reversing lamps, wrapping round
    ['top', 1.05, 1.74, 0.762, 0.77, 'seam'], ['top', -2.08, -1.53, 0.745, 0.752, 'seam'],                 // hood (up to the lamp covers) and trunk shut lines
    ['nose', -0.46, 0.46, 0.3, 0.38, 'trim'], ['nose', -0.3, 0.3, 0.47, 0.51, 'trim'], ['nose', -0.8, 0.8, 0.557, 0.563, 'seam'],   // intake, slot, bumper line
    ['tail', -0.3, 0.3, 0.68, 0.82, 'dred'], ['tail', -0.16, 0.16, 0.3, 0.43, 'plate'], ['tail', -0.8, 0.8, 0.505, 0.512, 'seam'],   // tail panel, plate, bumper line
    ['top', 0.955, 1.05, -0.74, 0.74, 'trim'], ['top', -1.53, -1.522, -0.74, 0.74, 'seam']],              // the cowl, the trunk's front edge
  popups: {u: [1.74, 2.11], vIn: 0.42, front: 2.085, rise: 0.15, vMid: 0.6, lenses: 2},
  parts: [
    ['round', 0.62, 0.74, 0.77, 0.91, 0.9, 0.97, 'trim', {rr: 0.03}],                                      // the mirrors
    ['box', -2.27, -2.12, -0.61, -0.53, 0.235, 0.285, 'chrome', {back: 'liner'}],                          // the tailpipe
    ['round', -2.09, -1.86, -0.7, 0.7, 0.995, 1.035, 'paint', {rr: 0.016}],                                // the rear spoiler, on two stands
    ['round', -2.03, -1.92, 0.5, 0.58, 0.9, 1.005, 'paint', {rr: 0.02}],
    ['box', -2.094, -2.082, -0.2, 0.2, 1.004, 1.026, 'red']],                                              // its high-mounted brake lamp
  wheel: {style: 'cover', hub: '#a8aaa6'}
};
