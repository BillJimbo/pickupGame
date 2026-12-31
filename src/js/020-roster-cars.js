/* ---------- the career roster's other cars ---------- */
// Shift gates: reverse down and to the right of fifth, reverse up and to the left of first, and a six-speed
const GATES = {
  // The EV1's selector: reverse, neutral and drive in a straight line (key 1 is drive)
  ev: {slots: {0: [75, 60], '-1': [75, 22], 1: [75, 98]}, lines: 'M75 22V98', labels: {'-1': 'R', 0: 'N', 1: 'D'}},
  // The ATC110's foot shifter: a sequential four-speed, neutral at the bottom, one gear at a time
  seq5: {slots: {0: [75, 112], 1: [75, 92], 2: [75, 72], 3: [75, 52], 4: [75, 32], 5: [75, 12]}, lines: 'M75 12V112', labels: {0: 'N', 1: '1', 2: '2', 3: '3', 4: '4', 5: '5'}},
  // A rally car's sequential six-speed (the WRC99's paddles): neutral at the bottom, reverse beside it
  seq6: {slots: {0: [75, 114], 1: [75, 97], 2: [75, 80], 3: [75, 63], 4: [75, 46], 5: [75, 29], 6: [75, 12], '-1': [110, 114]}, lines: 'M75 12V114H110',
         labels: {0: 'N', 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', '-1': 'R'}},
  seq4: {slots: {0: [75, 108], 1: [75, 86], 2: [75, 64], 3: [75, 42], 4: [75, 20]}, lines: 'M75 20V108', labels: {0: 'N', 1: '1', 2: '2', 3: '3', 4: '4'}},
  // The Mazda-Go's three-speed with reverse
  h3: {slots: {0: [65, 60], '-1': [20, 30], 1: [50, 30], 2: [50, 90], 3: [80, 30]}, lines: 'M20 30V60M50 30V90M80 30V60M20 60H80'},
  // Three on the tree: a column shift seen as an H with no fourth gear: reverse toward you and up, first toward you and
  // down, second away and up, third away and down
  col3: {slots: {0: [65, 60], '-1': [35, 30], 1: [35, 90], 2: [95, 30], 3: [95, 90]}, lines: 'M35 30V90M95 30V90M35 60H95'},
  // An automatic's selector: the same straight line (key 1 is drive)
  auto: {slots: {0: [75, 60], '-1': [75, 22], 1: [75, 98]}, lines: 'M75 22V98', labels: {'-1': 'R', 0: 'N', 1: 'D'}},
  r5: CARS.celica.gate,
  l5: {slots: {0: [80, 60], '-1': [18, 30], 1: [50, 30], 2: [50, 90], 3: [80, 30], 4: [80, 90], 5: [110, 30]},
       lines: 'M18 30V60M50 30V90M80 30V90M110 30V60M18 60H110'},
  l6: CARS.ram.gate,
  p4: CARS.pickup.gate,
  // Seven and eight speeds: reverse up and to the left, then 1-2, 3-4, 5-6, 7(-8)
  l7: {slots: {0: [80, 60], '-1': [12, 30], 1: [38, 30], 2: [38, 90], 3: [66, 30], 4: [66, 90], 5: [94, 30], 6: [94, 90], 7: [122, 30]},
       lines: 'M12 30V60M38 30V90M66 30V90M94 30V90M122 30V60M12 60H122'},
  l8: {slots: {0: [80, 60], '-1': [12, 30], 1: [38, 30], 2: [38, 90], 3: [66, 30], 4: [66, 90], 5: [94, 30], 6: [94, 90], 7: [122, 30], 8: [122, 90]},
       lines: 'M12 30V60M38 30V90M66 30V90M94 30V90M122 30V90M12 60H122'}
};
// A column shift (three on the tree): the cockpits draw a lever on the steering column instead of a floor stick
const isColumnShift = () => CFG.gate === GATES.col3;
// Where a column lever's knob sits for the gear in the gate: toward you (-1) or away (+1), and up (+1) or down (-1)
function columnLeverPos() {
  const g = S.grinding ? S.grindG : S.gear, slots = CFG.gate.slots, [gx, gy] = slots[String(g)] || slots['0'], [nx, ny] = slots['0'];
  const half = S.grinding ? 0.5 : 1;
  return {pull: (gx - nx) / 30 * half, up: -(gy - ny) / 30 * half};
}
// A torque table from a few published figures: peak torque and where it comes, peak power and where it comes.
// It rises from idle to the torque peak, eases down to the power peak, then falls away past the redline.
function makeCurve(o) {
  const tqAtHp = o.hp * 7121 / o.hpRpm, low = o.peakTq * (o.lowFrac || 0.62);
  const tqRed = o.hp * 7121 / o.redline * (o.redline - o.hpRpm < 1000 ? 0.94 : 0.85);
  const mid = (600 + o.tqPeak) / 2;
  return [[0, 0], [600, low], [mid, low + (o.peakTq - low) * 0.78], [o.tqPeak, o.peakTq], [o.hpRpm, Math.min(o.peakTq, tqAtHp)],
          [o.redline, Math.min(tqAtHp, tqRed)], [o.redline + 800, Math.min(tqAtHp, tqRed) * 0.6]];
}
// Fills in what every car needs from a short description: gears, weight split, yaw inertia and the torque table
function rosterCar(id, o) {
  const front = o.front;                         // share of the weight on the front axle
  const a = +(o.wb * (1 - front)).toFixed(3), b = +(o.wb * front).toFixed(3);
  const ratios = {}; o.gears.forEach((g, i) => { ratios[i + 1] = g; }); ratios.R = o.rev || 3.5;
  const n = o.gears.length, layout = {front: 'front-wheel drive', rear: 'rear-wheel drive', awd: 'all-wheel drive'}[o.drive];
  const car = Object.assign({
    name: o.short, label: o.short, body: id, title: `Circuit, ${n} forward gears`, power: `${o.hp} hp`,
    specs: [o.engine, `${o.electric ? 'Single-speed direct drive' : n + '-speed manual'}, ${layout}${o.mid ? ', mid-engined' : o.rearEngine ? ', rear-engined' : ''}, ${o.mass.toLocaleString('en-US')} kg`, o.note],
    limiter: true, a, b, Iz: Math.round(0.95 * o.mass * a * b), curve: makeCurve(o), idleTq: 0.2, eyeHor: 0.43, inertia: 4, cgH: 0.5,
    spoolLo: Math.round(o.redline * 0.4), spoolHi: Math.round(o.redline * 0.68)
  }, o);
  car.ratios = ratios; car.gate = GATES[o.gate || 'r5'];
  // Cornering stiffness grows with the load on each axle (8 N/rad per N, as the Celica has), with the rear 35% stiffer,
  // like wider rear tires. Front and rear tires grip the same (they used to be trimmed to about three quarters of the
  // rear so the front always let go first, which made every car plow; removed 2026-12-10 at the user's request). Only
  // the three-wheelers keep their lone front tire weaker than the rear pair (balance), so they never swap ends.
  const Fzf = o.mass * 9.81 * front, Fzr = o.mass * 9.81 - Fzf;
  car.stiff = [Math.round(8 * Fzf), Math.round(8 * Fzr * (o.rearStiff || 1.35))];
  car.grip = [+(o.grip[1] * (o.trikeTips ? o.balance || 0.76 : 1)).toFixed(3), o.grip[1]];
  return car;
}
// Box models. Each part is [kind, u0, u1, v0, v1, z0, z1]: u along the car (front +), v across (right +), z up, meters.
// Kinds: p paint, k black trim, c chrome, g glass, r roof (drawn last), rk black roof, rg glass roof panel,
// s spoiler in paint, sk spoiler in black, i dark cockpit, hl headlamp (lit face), hlt headlamp lying on the nose,
// tl tail lamp, pu pop-up headlamp, w white stripe, rw white stripe on the roof, pp a raised pop-up's housing (black,
// painted cover) and pl its lens (drawn after it, only from ahead), am amber lamp, tr dark red tail panel, ks side trim
// lying on the body (drawn after it, near side only), wc silver wheel cover.
// full() spans the whole width at half-width hw; sym() makes a matching pair either side of the center line.
const full = (k, u0, u1, hw, z0, z1) => [[k, u0, u1, -hw, hw, z0, z1]];
const sym = (k, u0, u1, vIn, vOut, z0, z1) => [[k, u0, u1, vIn, vOut, z0, z1], [k, u0, u1, -vOut, -vIn, z0, z1]];
const parts = (...groups) => groups.flat();
// A nose block split into a middle and two corners, so each headlamp only has its own corner behind it in the depth
// sort (one box across the whole face can paint over the far lamp)
const nose = (u0, u1, hw, z0, z1, mid = 0.45) => [['p', u0, u1, -mid, mid, z0, z1]].concat(sym('p', u0, u1, mid, hw, z0, z1));
// A horse from boxes, standing on the ground (z 0) with its body centered on u = at. ph is the stride (0-1), sp the
// speed in m/s, which picks the gait: walk (four beats), trot (diagonal pairs), canter (three beats) or gallop (four,
// fast). Legs swing fore and aft and lift their hooves as they come forward; the body bobs. Coat kind 'p' (the paint),
// mane, tail, lower legs and hooves 'k', the bridle and saddle 'wd' (leather)
const GAITS = {walk: {offs: [0.25, 0.75, 0, 0.5], A: 0.16, lift: 0.1, bob: 0.015, f: 0.9},
  trot: {offs: [0, 0.5, 0.5, 0], A: 0.24, lift: 0.18, bob: 0.05, f: 1.4},
  canter: {offs: [0.66, 0.33, 0, 0.33], A: 0.32, lift: 0.22, bob: 0.07, f: 1.7},
  gallop: {offs: [0.55, 0.65, 0, 0.1], A: 0.42, lift: 0.26, bob: 0.06, f: 2.2}};
const gaitOf = sp => sp < 0.2 ? null : sp < 2.4 ? 'walk' : sp < 5.2 ? 'trot' : sp < 8.8 ? 'canter' : 'gallop';
function horseParts(at, ph, sp, saddle) {
  const g = GAITS[gaitOf(sp)] || null, P = [];
  const bob = g ? g.bob * Math.sin(ph * Math.PI * 4) : 0, nod = g ? 0.04 * Math.sin(ph * Math.PI * 2 + 1) : 0;
  const b = (k, u0, u1, v0, v1, z0, z1) => P.push([k, at + u0, at + u1, v0, v1, z0 + bob, z1 + bob]);
  const bs = (k, u0, u1, vi, vo, z0, z1) => { b(k, u0, u1, vi, vo, z0, z1); b(k, u0, u1, -vo, -vi, z0, z1); };
  // legs: front pair at +0.62, hind pair at -0.7 (left then right); offs give each leg's place in the stride
  [[0.62, -0.16], [0.62, 0.16], [-0.7, -0.17], [-0.7, 0.17]].forEach(([u, v], i) => {
    const a = (ph + (g ? g.offs[i] : 0)) * Math.PI * 2, sw = g ? g.A * Math.sin(a) : 0, lift = g ? g.lift * Math.max(0, Math.cos(a)) : 0;
    P.push(['p', at + u - 0.07 + sw * 0.35, at + u + 0.07 + sw * 0.35, v - 0.065, v + 0.065, 0.56 + bob, 1.12 + bob]);   // upper leg
    P.push(['k', at + u - 0.045 + sw, at + u + 0.045 + sw, v - 0.045, v + 0.045, 0.08 + lift, 0.6 + lift * 0.5]);     // cannon and fetlock
    P.push(['k', at + u - 0.06 + sw, at + u + 0.06 + sw, v - 0.055, v + 0.055, lift, 0.08 + lift]);                     // hoof
  });
  b('p', -0.78, 0.7, -0.27, 0.27, 1.0, 1.52);      // barrel
  b('p', -1.0, -0.55, -0.29, 0.29, 1.05, 1.6);     // hindquarters
  b('p', 0.55, 0.92, -0.25, 0.25, 1.08, 1.6);      // chest and shoulders
  b('p', 0.8, 1.05, -0.15, 0.15, 1.38 + nod * 0.3, 1.86 + nod * 0.5);     // neck, rising
  b('p', 0.98, 1.22, -0.13, 0.13, 1.6 + nod * 0.6, 2.02 + nod * 0.7);
  b('p', 1.15, 1.42, -0.12, 0.12, 1.78 + nod, 2.1 + nod);                 // poll and forehead
  b('p', 1.38, 1.76, -0.1, 0.1, 1.62 + nod, 1.9 + nod);                  // the long face
  b('k', 1.7, 1.8, -0.09, 0.09, 1.62 + nod, 1.76 + nod);                 // muzzle
  bs('p', 1.2, 1.27, 0.04, 0.09, 2.08 + nod, 2.22 + nod);                // ears
  b('k', 0.82, 1.3, -0.035, 0.035, 1.84 + nod * 0.7, 1.96 + nod);        // mane along the top of the neck
  b('k', -1.12, -0.98, -0.07, 0.07, 0.75, 1.52);                         // tail
  bs('wd', 1.4, 1.74, 0.1, 0.11, 1.72 + nod, 1.76 + nod);                // the bridle's cheek straps
  if (saddle) { b('wd', -0.28, 0.25, -0.3, 0.3, 1.5, 1.62); b('wd', -0.35, -0.22, -0.16, 0.16, 1.62, 1.72); }   // saddle and its cantle
  return P;
}
// A rider in the saddle at u = at: trousers down the horse's sides, jacket, gloved hands forward with the reins, a hat
function riderParts(at, z, bob) {
  const P = [], b = (k, u0, u1, v0, v1, z0, z1) => P.push([k, at + u0, at + u1, v0, v1, z + z0 + bob, z + z1 + bob]);
  for (const s of [-1, 1]) { b('rp', -0.14, 0.18, s > 0 ? 0.16 : -0.3, s > 0 ? 0.3 : -0.16, 0.0, 0.14); b('rp', 0.06, 0.18, s > 0 ? 0.28 : -0.36, s > 0 ? 0.36 : -0.28, -0.48, 0.02); b('k', 0.04, 0.24, s > 0 ? 0.28 : -0.36, s > 0 ? 0.36 : -0.28, -0.56, -0.46); }
  b('rj', -0.18, 0.06, -0.19, 0.19, 0.12, 0.66);   // jacket
  for (const s of [-1, 1]) b('rj', 0.04, 0.3, s > 0 ? 0.13 : -0.2, s > 0 ? 0.2 : -0.13, 0.32, 0.42);   // forearms
  for (const s of [-1, 1]) b('rs', 0.28, 0.36, s > 0 ? 0.09 : -0.17, s > 0 ? 0.17 : -0.09, 0.3, 0.4);  // gloves
  b('rs', -0.12, 0.05, -0.09, 0.09, 0.66, 0.86);    // face
  b('rh', -0.16, 0.08, -0.12, 0.12, 0.84, 0.96);    // hat crown
  b('rh', -0.24, 0.16, -0.2, 0.2, 0.82, 0.85);      // and brim
  return P;
}
// The buggy: the carriage body (black, 'p' in its paint), the bench and the driver, the folding top, the shafts out to a
// horse in front (its own coat), and the dashboard board the driver's feet rest against
function buggyParts(ph, sp) {
  const H = horseParts(2.75, ph, sp, false).map(q => q[0] === 'p' ? ['hc'].concat(q.slice(1)) : q);
  const P = [
    ['p', -1.35, 0.35, -0.6, 0.6, 0.62, 0.92], ['p', -1.35, -0.95, -0.6, 0.6, 0.92, 1.25],   // the body and the raised back
    ['wd', -1.0, -0.35, -0.55, 0.55, 0.92, 1.02], ['k', -0.95, -0.75, -0.55, 0.55, 1.02, 1.42], // the bench and its backrest
    ['rk', -1.35, -0.8, -0.62, 0.62, 1.42, 2.05], ['rk', -1.4, -1.3, -0.62, 0.62, 1.0, 1.95],  // the folding top, up
    ['p', 0.3, 0.38, -0.6, 0.6, 0.92, 1.3],                                                    // the dashboard board
    ['wd', 0.35, 1.9, -0.47, -0.43, 1.0, 1.05], ['wd', 0.35, 1.9, 0.43, 0.47, 1.0, 1.05],     // the shafts, out past the horse's shoulders
    ['wd', 1.85, 2.0, -0.47, 0.47, 1.0, 1.04],
    ['c', 0.32, 0.38, 0.54, 0.6, 1.12, 1.2], ['c', 0.32, 0.38, -0.6, -0.54, 1.12, 1.2],       // brass lamps
  ];
  return P.concat(H, riderParts(-0.62, 1.02, 0));
}
// Boom the Porcupine (an original character): a stocky porcupine who runs upright on two legs. Fur in the paint ('p',
// blue-gray), quills in two tones ('qb' dark base, 'qt' bright blue tip) fanning up and back from his back and head,
// a tan snout, belly and paws ('sn'), dark feet ('ft'), a gold bandana ('bd') whose knot flaps behind him, and goggles
// pushed up on his forehead ('gl' amber lenses on a black strap). ph is the stride (0-1), sp the speed in m/s: the legs
// and arms swing further and the feet lift higher the faster he goes, he leans into a sprint, and his quills fan up and
// rattle. Curled up (ball) he is a spiky ball rolling over (ballA, its angle) instead.
function boomParts(ph, sp, ball, ballA) {
  const P = [], b = (k, u0, u1, v0, v1, z0, z1) => P.push([k, u0, u1, v0, v1, z0, z1]);
  if (ball) {
    const R = 0.4, cz = R;   // a ball 0.8 m across, its quills turning with the roll
    b('p', -0.27, 0.27, -0.25, 0.25, cz - 0.27, cz + 0.27); b('p', -0.2, 0.2, -0.3, 0.3, cz - 0.2, cz + 0.2); b('p', -0.33, 0.33, -0.18, 0.18, cz - 0.18, cz + 0.18);
    for (let k = 0; k < 12; k++) {
      const a = ballA + k * Math.PI / 6, cu = Math.cos(a), cs = Math.sin(a);
      for (const v of (k % 2 ? [-0.2, 0, 0.2] : [-0.1, 0.1])) {
        for (const [r, kind, w] of [[0.32, 'qb', 0.045], [0.42, 'qt', 0.03]]) {
          const u = cu * r, z = cz + cs * r;
          if (z - w < 0.01) continue;
          b(kind, u - w, u + w, v - 0.03, v + 0.03, z - w, z + w);
        }
      }
    }
    for (const sd of [-1, 1]) for (let k = 0; k < 6; k++) {   // quills out of each side, square to the roll
      const a = ballA + k * Math.PI / 3 + 0.5, u = Math.cos(a) * 0.17, z = cz + Math.sin(a) * 0.17;
      b('qt', u - 0.03, u + 0.03, sd > 0 ? 0.3 : -0.4, sd > 0 ? 0.4 : -0.3, z - 0.03, z + 0.03);
    }
    return P;
  }
  const run = clamp(sp / 18, 0, 1), moving = sp > 0.2;
  const A = moving ? 0.1 + 0.26 * run : 0, L = moving ? 0.04 + 0.16 * run : 0;
  const bob = moving ? (0.012 + 0.03 * run) * Math.abs(Math.sin(ph * Math.PI * 2)) : 0;
  const lean = 0.22 * run;   // he leans into a sprint: everything above the hips moves forward with height
  const ub = (k, u0, u1, v0, v1, z0, z1) => { const sh = lean * (((z0 + z1) / 2) - 0.45); b(k, u0 + sh, u1 + sh, v0, v1, z0 + bob, z1 + bob); };
  // Legs and big dark feet: left and right half a stride apart
  for (const sd of [-1, 1]) {
    const a = (ph + (sd > 0 ? 0.5 : 0)) * Math.PI * 2, sw = A * Math.sin(a), lift = L * Math.max(0, Math.cos(a)), v = sd * 0.11;
    b('p', sw * 0.4 - 0.06, sw * 0.4 + 0.06, v - 0.06, v + 0.06, 0.28 + bob, 0.5 + bob);         // thigh
    b('p', sw * 0.85 - 0.045, sw * 0.85 + 0.045, v - 0.045, v + 0.045, 0.07 + lift, 0.3 + lift * 0.6);   // shin
    b('ft', sw - 0.07, sw + 0.15, v - 0.065, v + 0.065, lift, 0.075 + lift);                     // foot
  }
  // Body: a round barrel with a tan belly, a short tail
  ub('p', -0.18, 0.17, -0.21, 0.21, 0.45, 0.93); ub('p', -0.14, 0.13, -0.24, 0.24, 0.52, 0.86);
  ub('sn', 0.17, 0.2, -0.13, 0.13, 0.5, 0.84);
  ub('p', -0.26, -0.17, -0.06, 0.06, 0.46, 0.56);
  // Arms swinging against the legs, tan paws
  for (const sd of [-1, 1]) {
    const a = (ph + (sd > 0 ? 0 : 0.5)) * Math.PI * 2, sw = (moving ? 0.06 + 0.22 * run : 0) * Math.sin(a), v = sd * 0.27;
    ub('p', sw * 0.5 - 0.05, sw * 0.5 + 0.05, v - 0.045, v + 0.045, 0.62, 0.86);
    ub('sn', sw - 0.045, sw + 0.045, v - 0.045, v + 0.045, 0.54 + Math.max(0, sw) * 0.4, 0.63 + Math.max(0, sw) * 0.4);
  }
  // The gold bandana round his neck, its knot flapping behind
  ub('bd', -0.17, 0.19, -0.2, 0.2, 0.88, 0.95);
  const flap = moving ? 0.03 * Math.sin(ph * Math.PI * 8) : 0;
  ub('bd', -0.32 - 0.1 * run, -0.17, -0.04, 0.04, 0.86 + flap, 0.92 + flap);
  // Head: round, with a tan snout, a black nose, dark eyes, small ears, and goggles up on the forehead
  ub('p', -0.15, 0.19, -0.17, 0.17, 0.94, 1.24); ub('p', -0.11, 0.15, -0.19, 0.19, 0.98, 1.2);
  ub('sn', 0.19, 0.33, -0.075, 0.075, 0.98, 1.1); ub('k', 0.33, 0.36, -0.03, 0.03, 1.04, 1.09);
  for (const sd of [-1, 1]) { ub('k', 0.19, 0.2, sd * 0.11 - 0.025, sd * 0.11 + 0.025, 1.1, 1.15); ub('p', -0.02, 0.06, sd * 0.13 - 0.03, sd * 0.13 + 0.03, 1.23, 1.29); }
  ub('k', -0.16, 0.2, -0.18, 0.18, 1.17, 1.2);   // the goggle strap
  for (const sd of [-1, 1]) ub('gl', 0.17, 0.215, sd * 0.075 - 0.045, sd * 0.075 + 0.045, 1.18, 1.25);
  // Quills: rows fanning out from the back of the head and down his back, a dark base and a bright tip, standing up
  // further and longer at speed and rattling with the stride
  const fan = 0.3 * run, len = 1 + 0.3 * run;
  for (let r = 0; r < 7; r++) {
    // rows from the small of his back (pointing back) up to the crown of his head (raked up and back)
    const th = 0.1 + r * 0.14 + fan * (0.2 + r / 20), c = Math.cos(th), sn = Math.sin(th);   // 0: straight back, pi/2: straight up
    const cu = r < 5 ? -0.02 : 0.0, cz = 0.6 + 0.095 * r, r0 = r < 5 ? 0.15 : 0.12;
    for (const v of (r % 2 ? [-0.16, -0.055, 0.055, 0.16] : [-0.11, 0, 0.11])) {
      const jit = moving ? 0.012 * Math.sin(ph * 37 + r * 3 + v * 40) : 0;
      for (const [d, kind, w] of [[0.05, 'qb', 0.045], [0.12 * len, 'qb', 0.04], [0.19 * len, 'qb', 0.034], [0.26 * len, 'qt', 0.03], [0.32 * len, 'qt', 0.022]]) {
        const u = cu - c * (r0 + d) + jit, z = cz + sn * (r0 + d);
        ub(kind, u - w, u + w, v - 0.028, v + 0.028, z - w, z + w);
      }
    }
  }
  return P;
}
// Boom's colors (beyond the fur, which is the paint): [top, side, front] shades for the 3D model, and flat ones for cards
// Decals (a rally livery): thin boxes laid a centimeter or so over the panels. dw white, dy yellow, dr red, dk black,
// dn a number in black on a white panel (drawn after it), mf mud flaps; on the roof rd a white panel and rn its number;
// db a banner across the top of the rear window. The side ones (DECAL_SIDE) are drawn after the body, near side only
const DECAL_COLS = {dw: '#f4f4f0', dy: '#f2c230', dr: '#d42a1e', dk: '#151515', dn: '#151515', mf: '#c8241a', rd: '#f4f4f0', rn: '#151515', db: '#f2c230'};
const DECAL_LOOK = Object.fromEntries(Object.entries(DECAL_COLS).map(([k, c]) => [k, [tint(c, -0.06), c, tint(c, -0.12)]]));
const DECAL_SIDE = {dw: 1, dy: 1, dr: 1, dk: 1, dn: 1};
const BOOM_COLS = {qt: '#2f8cff', qb: '#46597a', sn: '#d8b48a', ft: '#3a2a22', bd: '#e0a82a', gl: '#e8902a'};
const BOOM_LOOK = Object.fromEntries(Object.entries(BOOM_COLS).map(([k, c]) => [k, [tint(c, 0.12), c, tint(c, -0.15)]]));
const BOOM_SHAPE = () => boomParts(S.gaitPh || 0, Math.abs(S.v), !!S.ball, S.ballA || 0);
// Boom's gait names by speed, for the readout
const boomGait = sp => sp < 0.2 ? 'STANDING' : sp < 2.4 ? 'WALK' : sp < 6 ? 'JOG' : sp < 12 ? 'RUN' : 'SPRINT';
// The horse's stride: advanced in physics with the gait's stride rate (faster within a gait as it speeds up). Boom's
// short legs turn over much faster (about 5 strides a second flat out), and holding H curls him into a ball
function horseStride(dt) {
  const sp = Math.abs(S.v), H = CFG.horse;
  if (H.biped) {
    const want = !!KEYS.KeyH && S.engineOn && !S.finished && !S.dead && S.gear >= 0;
    if (want !== !!S.ball) {
      S.ball = want; sfx('quill');
      if (want && !S.ballTold) { S.ballTold = true; log('Curled up! Downhill the ball picks up speed, and it bounces. Let go of {k:h} to run again.', 'ok'); }
    }
    if (S.ball) {
      S.ballA = ((S.ballA || 0) - S.v / 0.4 * dt) % (Math.PI * 2);
      // the ball bounces now and then as it rolls, more often and higher on rough ground and at speed
      if (!S.aloft && S.hz <= 0 && sp > 7 && Math.random() < dt * (onDirt() ? 1.6 : 0.5)) { S.vz = 0.7 + Math.random() * 1.5 * clamp(sp / 20, 0, 1); S.hz = 0.01; }
    }
    else if (sp > 0.2) S.gaitPh = ((S.gaitPh || 0) + dt * Math.min(5.4, 0.9 + 0.24 * sp)) % 1;
    return;
  }
  const g = GAITS[gaitOf(sp)];
  if (g) S.gaitPh = ((S.gaitPh || 0) + dt * g.f * (0.85 + 0.25 * clamp(sp / 13, 0, 1))) % 1;
}

// One car, one file. Every car lives in its own file, src/js/025-cars/<family>/<id>.js (see CLAUDE.md), loaded after
// this one. The cars written before the registry set CARS.<id> = rosterCar(...) there and still have their rows in the
// shared tables (ENGINE_INFO, SWAPS, SOUND, ROSTER and the rest). A new car calls defineCar instead: everything about it
// sits in its one file, and each shared table takes its entry from CAR_DEFS with one merge right after the table is
// declared (mergeCarDefs). See defineCar for the fields.
const CAR_DEFS = {};
// Work that needs another car's data (a variant built from a sibling): queued here and run once every car file has
// loaded (025-cars/zz-order.js), so it does not depend on which file loads first
const CAR_HOOKS = [];
const afterCars = fn => { CAR_HOOKS.push(fn); };
// A starter for a car that does not give its own, from its cylinders and age (see STARTERS for what the fields do)
function defaultStarter(c) {
  if (c.electric || c.horse) return {hz: 0, chug: 0, depth: 0, whine: 0, whineLv: 0, time: 0.01, flare: 0};
  const n = c.cyl || 4;
  const s = c.diesel ? {hz: n >= 6 ? 42 : 52, chug: 6.5, depth: 0.42, whine: 1900, whineLv: 0.07, time: 1.4, flare: 1.15}
    : n <= 2 ? {hz: 140, chug: 14, depth: 0.55, whine: 900, whineLv: 0.02, time: 0.35, flare: 1.6}
    : n === 3 ? {hz: 98, chug: 6, depth: 0.24, whine: 3500, whineLv: 0.1, time: 0.45, flare: 1.35}
    : n <= 5 ? {hz: 78, chug: 8, depth: 0.22, whine: 3000, whineLv: 0.1, time: 0.55, flare: 1.45}
    : n === 6 ? {hz: 70, chug: 10, depth: 0.22, whine: 2800, whineLv: 0.1, time: 0.6, flare: 1.5}
    : n === 8 ? {hz: 56, chug: 12.5, depth: 0.3, whine: 2300, whineLv: 0.08, time: 0.7, flare: 1.7}
    : {hz: 46, chug: 16, depth: 0.36, whine: 1800, whineLv: 0.06, time: 0.9, flare: 1.9};
  // Old direct-drive starters and carburetors: a slower, heavier crank that takes longer to catch
  if (c.year < 1980 || c.fuel === 'carb') Object.assign(s, {hz: Math.round(s.hz * 0.85), depth: +(s.depth + 0.06).toFixed(2), whine: Math.round(s.whine * 0.75), time: +(s.time + 0.25).toFixed(2)});
  return s;
}
// Registers a new car from one self-contained definition and builds CARS[id] with rosterCar. Throws, naming the car
// and the field, on anything missing or malformed, so a mistake stops the game at load (and fails
// "node tools/build.mjs --check") instead of breaking a table later. The fields:
//   car        REQUIRED  rosterCar's options (see rosterCar and the cars in 025-cars): short, year, drive, mass, r, fd,
//                        gears, hp, hpRpm, peakTq, tqPeak, idle, redline, gaugeMax, wb, front, cyl, grip, eyeH, paint,
//                        engine (the spec line), note, blurb, shape (the box model, with a 'g' glass part) and ix (the
//                        interior), plus any optional flags (cab3d, smooth and the rest are kept on the car as given)
//   roster     REQUIRED  the career catalog row: tier (1-3), name (starting with the make), price; optional year, hp,
//                        kg, drive ('RWD' 'FWD' 'AWD' 'MR') and paint (default: the car's), years [first, last]
//                        (default [year, year]), factory [[engineKey, label, box?], ...], noAI, special
//   family     REQUIRED  the model family for the grouped car browser, e.g. 'Toyota Corolla' (match CAR_FAMILY's names)
//   gen                  the generation or trim inside the family, e.g. 'E80 sedan' (default: the roster year)
//   engine     REQUIRED  ENGINE_INFO: [engine name, engine kg]
//   maker      REQUIRED  MAKER, the maker family for swap labor: 'toyota', 'gm', 'honda', ...
//   engineCost           ENGINE_COST, dollars for the engine itself (default: $10 a horsepower, at least $500)
//   swaps                SWAPS: engine keys (car ids or swap-only engines) that fit this car (default: none)
//   swapInto             car ids whose SWAPS get this car's engine (default: none)
//   sound                SOUND: a VOICE or SOUND name ('twincam'), [name, {overrides}], or a whole voice object
//                        (default: a voice picked from the cylinders, fuel and diesel flag)
//   esl                  ESL_BY_KEY: a modeled engine-sound preset (ESL_PRESETS key; default: picked at run time)
//   starter              STARTERS: {hz, chug, depth, whine, whineLv, time, flare} (default: defaultStarter)
//   autoBox              AUTO_BOX: {gears: [...], fd?, name?, rev?}, a factory automatic option
//   factoryBox           FACTORY_BOX: 'auto' (needs autoBox) or 'dct' when the car never came with a manual
//   dct, cvt             DCT_OPTION (true) / CVT_OPTION ({name, lo, hi, launch}): factory options
//   safety               SAFETY: 'abs' or 'abs tcs' as standard equipment
//   cab                  CAB3D: a hand-set cab eye {eye: {u, v, z}, hor} (otherwise worked out from shape and ix)
//   cabin                CABIN: the car's own interior touches over its era's defaults (seat, seatCol, rear, wheel... see 241)
//   badge                MAKE_BADGE: [make, svg], a simple drawing of our own for a make the garage does not have yet
//   truck, suv           true to count as a truck (isTruck) or a sport-utility (SUVS) in the race series
//   traffic, parked      true to appear in Midnight City traffic (NIGHT_TRAFFIC_CARS) or Willow Bend driveways (WB_PARKED)
function defineCar(id, def) {
  const bad = why => { throw new Error(`defineCar('${id}'): ${why}`); };
  if (typeof id !== 'string' || !/^[a-z][a-z0-9]*$/.test(id)) bad('the id must be lower-case letters and digits, starting with a letter');
  if (CARS[id] || CAR_DEFS[id]) bad('a car with this id already exists');
  if (!def || typeof def !== 'object') bad('the second argument must be the definition object');
  const KEYS = ['car', 'roster', 'family', 'gen', 'engine', 'maker', 'engineCost', 'swaps', 'swapInto', 'sound', 'esl', 'starter', 'autoBox',
    'factoryBox', 'dct', 'cvt', 'safety', 'cab', 'truck', 'suv', 'traffic', 'parked', 'cabin', 'gauges', 'badge'];
  for (const k of Object.keys(def)) if (!KEYS.includes(k)) bad(`unknown field '${k}' (the fields are: ${KEYS.join(' ')})`);
  const num = v => typeof v === 'number' && isFinite(v), str = v => typeof v === 'string' && v.length > 0, obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const nums = n => v => Array.isArray(v) && (!n || v.length === n) && v.length > 0 && v.every(num);
  const need = (o, path, k, test, what) => {
    if (o[k] === undefined || o[k] === null) bad(`missing ${path}${k} (${what})`);
    if (!test(o[k])) bad(`${path}${k} must be ${what}`);
  };
  const may = (o, path, k, test, what) => { if (o[k] !== undefined && !test(o[k])) bad(`${path}${k} must be ${what}`); };
  // The car itself: everything rosterCar and the rest of the game read with no default
  need(def, '', 'car', obj, 'the rosterCar options');
  const c = def.car;
  for (const k of ['year', 'mass', 'r', 'fd', 'hp', 'hpRpm', 'peakTq', 'tqPeak', 'idle', 'redline', 'gaugeMax', 'wb', 'front', 'cyl', 'eyeH']) need(c, 'car.', k, num, 'a number');
  for (const k of ['short', 'engine', 'note', 'blurb']) need(c, 'car.', k, str, 'a string');
  need(c, 'car.', 'drive', v => ['front', 'rear', 'awd'].includes(v), "'front', 'rear' or 'awd'");
  need(c, 'car.', 'gears', nums(0), 'an array of gear ratios');
  need(c, 'car.', 'grip', nums(2), '[front, rear] tire grip');
  need(c, 'car.', 'paint', v => /^#[0-9a-f]{6}$/i.test(v), "a '#rrggbb' color");
  may(c, 'car.', 'gate', v => !!GATES[v], `one of the GATES: ${Object.keys(GATES).join(' ')}`);
  need(c, 'car.', 'shape', obj, 'the box model {track, tw, axles, parts}');
  need(c.shape, 'car.shape.', 'track', num, 'a number (half the track, m)');
  need(c.shape, 'car.shape.', 'tw', num, 'a number (half the tire width, m)');
  need(c.shape, 'car.shape.', 'axles', nums(2), '[rear axle u, front axle u]');
  need(c.shape, 'car.shape.', 'parts', v => Array.isArray(v) && v.length > 0 && v.every(p => Array.isArray(p) && p.length === 7 && str(p[0]) && p.slice(1).every(num)),
    'an array of [kind, u0, u1, v0, v1, z0, z1] boxes');
  need(c, 'car.', 'ix', obj, 'the interior {dash, trim, hoodY, wheel, cluster}');
  if (!def.cab && !(c.cab3d || c.shape).parts.some(p => p[0] === 'g')) bad('car.shape needs a glass part (kind g): the 3D cab takes its windshield from the tallest one');
  // The career row, with the car's own figures as defaults
  need(def, '', 'roster', obj, 'the career catalog row {tier, name, price, ...}');
  const R = def.roster;
  need(R, 'roster.', 'tier', v => [1, 2, 3].includes(v), '1, 2 or 3');
  need(R, 'roster.', 'name', str, "the make and model, make first (e.g. 'Toyota Corolla')");
  need(R, 'roster.', 'price', num, 'a price in dollars');
  for (const k of ['year', 'hp', 'kg']) may(R, 'roster.', k, num, 'a number');
  may(R, 'roster.', 'drive', v => ['RWD', 'FWD', 'AWD', 'MR'].includes(v), "'RWD', 'FWD', 'AWD' or 'MR'");
  may(R, 'roster.', 'paint', v => /^#[0-9a-f]{6}$/i.test(v), "a '#rrggbb' color");
  may(R, 'roster.', 'years', v => nums(2)(v) && v[0] <= v[1], '[first year, last year]');
  may(R, 'roster.', 'factory', v => Array.isArray(v) && v.every(f => Array.isArray(f) && str(f[0]) && str(f[1])), '[[engineKey, label, box?], ...]');
  const year = R.year || c.year;
  const row = Object.assign({id, tier: R.tier, name: R.name, year, hp: R.hp || c.hp, kg: R.kg || c.mass,
    drive: R.drive || (c.mid ? 'MR' : {front: 'FWD', rear: 'RWD', awd: 'AWD'}[c.drive]), price: R.price, body: id, paint: R.paint || c.paint,
    years: R.years || [year, year]}, R.factory ? {factory: R.factory} : {}, R.noAI ? {noAI: true} : {}, R.special ? {special: true} : {});
  // The tables
  need(def, '', 'family', str, "the model family, e.g. 'Toyota Corolla'");
  may(def, '', 'gen', str, 'a string');
  need(def, '', 'engine', v => Array.isArray(v) && v.length === 2 && str(v[0]) && num(v[1]), "['engine name', engine kg]");
  need(def, '', 'maker', v => str(v) && v === v.toLowerCase(), "a lower-case maker family such as 'toyota'");
  may(def, '', 'engineCost', num, 'a price in dollars');
  for (const k of ['swaps', 'swapInto']) may(def, '', k, v => Array.isArray(v) && v.every(str), 'an array of ids');
  may(def, '', 'sound', v => str(v) || obj(v) || (Array.isArray(v) && str(v[0]) && obj(v[1] || {})), "a voice name, [name, {overrides}] or a voice object");
  may(def, '', 'esl', str, 'an ESL_PRESETS name');
  may(def, '', 'starter', v => obj(v) && ['hz', 'chug', 'depth', 'whine', 'whineLv', 'time', 'flare'].every(k => num(v[k])), '{hz, chug, depth, whine, whineLv, time, flare}');
  may(def, '', 'autoBox', v => obj(v) && nums(0)(v.gears), '{gears: [...], fd?, name?, rev?}');
  may(def, '', 'factoryBox', v => ['manual', 'auto', 'dct'].includes(v), "'manual', 'auto' or 'dct'");
  if (def.factoryBox === 'auto' && !def.autoBox) bad("factoryBox 'auto' needs autoBox (the automatic's gears)");
  may(def, '', 'cvt', v => obj(v) && str(v.name) && num(v.lo) && num(v.hi) && num(v.launch), '{name, lo, hi, launch}');
  may(def, '', 'safety', v => v === 'abs' || v === 'abs tcs', "'abs' or 'abs tcs'");
  may(def, '', 'cabin', obj, 'an object of cabin touches (see CABIN in 241)');
  may(def, '', 'badge', v => Array.isArray(v) && v.length === 2 && v.every(str), "[make, svg]");
  may(def, '', 'cab', v => obj(v) && obj(v.eye) && num(v.hor), '{eye: {u, v, z}, hor}');
  CAR_DEFS[id] = Object.assign({}, def, {id, roster: row, gen: def.gen || String(year), engineCost: def.engineCost ?? Math.max(500, Math.round(c.hp / 10) * 100),
    swaps: def.swaps || [], swapInto: def.swapInto || [], starter: def.starter || defaultStarter(c)});
  if (def.cab) CAB3D[id] = def.cab;
  return (CARS[id] = rosterCar(id, c));
}
// Merges one field of every defineCar car into a table keyed by car id: pick(def, id) gives the entry, or undefined
// to leave the car out
function mergeCarDefs(table, pick) {
  for (const [id, d] of Object.entries(CAR_DEFS)) { const v = pick(d, id); if (v !== undefined) table[id] = v; }
  return table;
}
// The defineCar cars that set a flag (truck, suv, traffic, parked), in the order they were defined
const carDefsWith = flag => Object.keys(CAR_DEFS).filter(id => CAR_DEFS[id][flag]);

