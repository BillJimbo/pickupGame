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

Object.assign(CARS, {
  ae86: rosterCar('ae86', {
    short: 'AE86', year: 1985, drive: 'rear', mass: 970, r: 0.29, fd: 4.3, gears: [3.587, 2.022, 1.384, 1.0, 0.861], rev: 3.484,
    hp: 112, hpRpm: 6600, peakTq: 131, tqPeak: 4800, idle: 850, redline: 7600, gaugeMax: 9000, wb: 2.4, front: 0.53, cyl: 4, inertia: 5,
    grip: [0.905, 0.905], balance: 0.72, rearStiff: 1.5, eyeH: 1.05, paint: '#d9d4c6',
    engine: '4A-GE 1.6 twin cam: 112 hp at 6,600 rpm, 131 Nm at 4,800 rpm', note: 'Light, eager and happy to slide. Keep it on the boil',
    blurb: 'A 1985 Corolla GT-S hatch with the 4A-GE twin cam, light enough to throw around and revvy enough to love it.',
    shape: {track: 0.72, tw: 0.1, axles: [-1.15, 1.25], parts: parts(
      full('p', -2.1, 1.4, 0.82, 0.3, 0.86), full('p', 1.4, 1.9, 0.82, 0.3, 0.84), full('p', 1.9, 2.1, 0.8, 0.3, 0.78),
      full('k', -2.12, 2.12, 0.825, 0.3, 0.46),                         // the panda: a black band along the bottom
      full('k', 2.08, 2.17, 0.82, 0.3, 0.5), full('k', -2.17, -2.08, 0.82, 0.3, 0.5),
      full('g', -1.0, 0.75, 0.78, 0.86, 1.25), full('r', -0.95, 0.6, 0.78, 1.25, 1.31), full('g', -1.7, -1.0, 0.76, 0.86, 1.08),
      sym('tl', -2.12, -2.1, 0.3, 0.78, 0.62, 0.78), sym('pu', 1.55, 1.78, 0.4, 0.75, 0.84, 1.0), sym('k', 2.1, 2.12, 0.0, 0.35, 0.55, 0.72))},
    ix: {dash: '#1d1d20', trim: '#242428', hoodY: 0.64, popups: true, wheel: 3, cluster: 'box'}
  }),
  civic88: rosterCar('civic88', {
    short: 'Civic Si', year: 1988, drive: 'front', mass: 950, r: 0.28, fd: 4.25, gears: [3.25, 1.894, 1.259, 0.937, 0.771], rev: 3.153,
    hp: 108, hpRpm: 6000, peakTq: 136, tqPeak: 5300, idle: 750, redline: 6800, gaugeMax: 8000, wb: 2.45, front: 0.62, cyl: 4, inertia: 5,
    grip: [0.955, 0.955], eyeH: 1.05, paint: '#a3221d', frontDriveShare: 0.5,
    engine: 'D16A6 1.6 single cam: 108 hp at 6,000 rpm, 136 Nm at 5,300 rpm', note: 'Featherweight. It needs revs to get going',
    blurb: 'A 1988 Civic Si hatch: a low hood, a power sunroof and a 1.6 single cam that wants to live at the redline. Light enough to make every horsepower count.',
    shape: {track: 0.72, tw: 0.1, axles: [-1.2, 1.25], parts: parts(
      full('p', -1.95, 1.3, 0.84, 0.3, 0.85), full('p', 1.3, 1.85, 0.84, 0.3, 0.74), full('p', 1.85, 2.05, 0.82, 0.3, 0.68),
      full('k', 2.03, 2.1, 0.84, 0.3, 0.44), full('k', -2.0, -1.93, 0.84, 0.3, 0.46),
      sym('hl', 2.05, 2.07, 0.35, 0.78, 0.52, 0.64), full('k', 2.05, 2.07, 0.33, 0.52, 0.64),
      full('g', -1.6, 0.75, 0.8, 0.85, 1.25), full('r', -1.6, 0.65, 0.8, 1.25, 1.31), full('p', -1.95, -1.6, 0.84, 0.85, 0.95),
      full('sk', -1.68, -1.55, 0.72, 1.31, 1.35), sym('tl', -1.97, -1.95, 0.35, 0.8, 0.62, 0.8))},
    ix: {dash: '#1c1c1e', trim: '#26262a', hoodY: 0.655, wheel: 4, cluster: 'box', low: true}
  }),
  miata90: rosterCar('miata90', {
    short: 'Miata', year: 1990, drive: 'rear', mass: 950, r: 0.28, fd: 4.3, gears: [3.136, 1.888, 1.33, 1.0, 0.814], rev: 3.758,
    hp: 116, hpRpm: 6500, peakTq: 136, tqPeak: 5500, idle: 850, redline: 7000, gaugeMax: 8000, wb: 2.27, front: 0.52, cyl: 4, inertia: 5,
    grip: [0.975, 0.975], balance: 0.74, eyeH: 0.98, paint: '#1f4e8c',
    engine: 'B6ZE 1.6 twin cam: 116 hp at 6,500 rpm, 136 Nm at 5,500 rpm', note: 'Roof down, balanced, and the sweetest shift on the lot',
    blurb: 'A 1990 MX-5 Miata: pop-up lamps, a roof you fold down with one hand and one of the sweetest gearshifts ever made. Not much power, perfectly balanced.',
    shape: {track: 0.72, tw: 0.1, axles: [-1.1, 1.17], parts: parts(
      full('p', -1.95, 1.0, 0.84, 0.3, 0.8), full('p', 1.0, 1.6, 0.84, 0.3, 0.76), full('p', 1.6, 1.9, 0.82, 0.3, 0.7), full('p', 1.9, 2.0, 0.78, 0.3, 0.62),
      full('k', 2.0, 2.02, 0.35, 0.4, 0.5), sym('pu', 1.15, 1.37, 0.42, 0.78, 0.76, 0.9),
      full('i', -0.85, 0.35, 0.7, 0.8, 0.82), sym('i', -0.88, -0.72, 0.1, 0.55, 0.8, 1.12),
      full('g', 0.35, 0.45, 0.78, 0.8, 1.14), sym('tl', -1.97, -1.95, 0.45, 0.8, 0.6, 0.72))},
    ix: {dash: '#1b1b1d', trim: '#232326', hoodY: 0.655, popups: true, open: true, wheel: 3, cluster: 'pod'}
  }),
  s13: rosterCar('s13', {
    short: '240SX', year: 1989, drive: 'rear', mass: 1200, r: 0.3, fd: 4.083, gears: [3.321, 1.902, 1.308, 1.0, 0.838], rev: 3.382,
    hp: 140, hpRpm: 5600, peakTq: 206, tqPeak: 4400, idle: 750, redline: 6500, gaugeMax: 8000, wb: 2.47, front: 0.55, cyl: 4, inertia: 4,
    grip: [0.94, 0.94], eyeH: 1.05, paint: '#8e9399',
    engine: 'KA24E 2.4 single cam: 140 hp at 5,600 rpm, 206 Nm at 4,400 rpm', note: 'Torquey, long and tail-happy. Born to drift',
    blurb: 'A 1989 240SX fastback: pop-ups, rear-wheel drive and the torquey KA24 truck engine. A drift car before anyone called it that.',
    shape: {track: 0.74, tw: 0.11, axles: [-1.15, 1.32], parts: parts(
      full('p', -2.25, 1.0, 0.84, 0.3, 0.86), full('p', 1.0, 1.8, 0.84, 0.3, 0.84), full('p', 1.8, 2.1, 0.82, 0.3, 0.78), full('p', 2.1, 2.25, 0.78, 0.3, 0.7),
      full('k', 2.22, 2.28, 0.8, 0.3, 0.42), sym('pu', 1.45, 1.7, 0.42, 0.78, 0.84, 1.0),
      full('g', -0.55, 0.95, 0.8, 0.86, 1.25), full('r', -0.5, 0.75, 0.8, 1.25, 1.32), full('g', -1.6, -0.55, 0.78, 0.86, 1.06),
      full('p', -2.25, -1.6, 0.84, 0.86, 0.9), full('s', -2.2, -1.95, 0.8, 0.9, 0.95), sym('tl', -2.27, -2.25, 0.15, 0.82, 0.7, 0.82))},
    ix: {dash: '#202024', trim: '#2a2a2e', hoodY: 0.645, popups: true, wheel: 4, cluster: 'pod'}
  }),
  fox87: rosterCar('fox87', {
    short: 'Mustang GT', year: 1987, drive: 'rear', mass: 1400, r: 0.31, fd: 2.73, gears: [3.35, 1.93, 1.29, 1.0, 0.68], rev: 3.15,
    hp: 225, hpRpm: 4200, peakTq: 407, tqPeak: 3200, idle: 650, redline: 6000, gaugeMax: 7000, wb: 2.55, front: 0.57, cyl: 8, inertia: 3,
    grip: [0.945, 0.945], eyeH: 1.1, eyeHor: 0.45, paint: '#1a1a1c', lowFrac: 0.72, idleTq: 0.35,
    engine: '5.0 V8: 225 hp at 4,200 rpm, 407 Nm at 3,200 rpm', note: 'All torque, not much grip. Easy on the throttle out of corners',
    blurb: 'A 1987 Fox-body Mustang GT with the 5.0 HO. Lots of low-down shove and a live axle that loves to step out.',
    shape: {track: 0.76, tw: 0.12, axles: [-1.2, 1.35], parts: parts(
      full('p', -2.28, 1.0, 0.86, 0.32, 0.92), full('p', 1.0, 2.15, 0.86, 0.32, 0.9), full('p', 2.15, 2.28, 0.84, 0.32, 0.82),
      full('k', -2.3, 2.3, 0.865, 0.32, 0.44), sym('hl', 2.28, 2.3, 0.35, 0.8, 0.62, 0.76), full('k', 2.28, 2.3, 0.33, 0.6, 0.76),
      full('g', -0.6, 0.85, 0.82, 0.92, 1.3), full('r', -0.55, 0.65, 0.82, 1.3, 1.36), full('g', -1.5, -0.6, 0.8, 0.92, 1.12),
      full('p', -2.28, -1.5, 0.86, 0.92, 0.95), full('s', -2.25, -2.0, 0.8, 0.95, 1.0), sym('tl', -2.3, -2.28, 0.2, 0.82, 0.66, 0.84))},
    ix: {dash: '#1a1a1c', trim: '#262628', hoodY: 0.64, wheel: 4, cluster: 'box', bulge: false}
  }),
  camaro86: rosterCar('camaro86', {
    short: 'Camaro Z28', year: 1986, drive: 'rear', mass: 1500, r: 0.32, fd: 3.42, gears: [2.95, 1.94, 1.34, 1.0, 0.73], rev: 2.76,
    hp: 190, hpRpm: 4800, peakTq: 325, tqPeak: 3200, idle: 650, redline: 5200, gaugeMax: 6000, wb: 2.56, front: 0.57, cyl: 8, inertia: 3,
    grip: [1, 1], eyeH: 1.05, eyeHor: 0.44, paint: '#7d1518', lowFrac: 0.72, idleTq: 0.35,
    engine: '5.0 V8: 190 hp at 4,800 rpm, 325 Nm at 3,200 rpm', note: 'Long hood, T-tops and a lazy V8. It runs out of breath early',
    blurb: 'A 1986 Camaro Z28: T-tops, a long low hood and a tuned-port 5.0 V8. Loud, proud and a little loose in the back. Mullet optional.',
    shape: {track: 0.78, tw: 0.12, axles: [-1.15, 1.41], parts: parts(
      full('p', -2.4, 0.7, 0.9, 0.3, 0.88), full('p', 0.7, 1.7, 0.9, 0.3, 0.86), full('p', 1.7, 2.2, 0.88, 0.3, 0.78), full('p', 2.2, 2.4, 0.84, 0.3, 0.68),
      full('k', -2.42, 2.42, 0.905, 0.3, 0.42), sym('k', 1.0, 1.4, 0.3, 0.5, 0.86, 0.875), sym('hl', 2.4, 2.42, 0.4, 0.8, 0.5, 0.62),
      full('g', -0.6, 0.65, 0.84, 0.88, 1.26), full('r', -0.55, 0.5, 0.84, 1.26, 1.32), sym('rg', -0.45, 0.4, 0.08, 0.6, 1.32, 1.325),
      full('g', -1.7, -0.6, 0.82, 0.88, 1.08), full('p', -2.4, -1.7, 0.9, 0.88, 0.92), full('s', -2.35, -2.1, 0.85, 0.93, 0.99),
      sym('tl', -2.42, -2.4, 0.2, 0.86, 0.62, 0.8))},
    ix: {dash: '#1a1a1d', trim: '#2a1416', hoodY: 0.63, wheel: 4, cluster: 'box', long: true}
  }),
  gti84: rosterCar('gti84', {
    fuel: 'mech',   // mechanical injection (Bosch CIS, or the diesel's injection pump): no ECU either
    short: 'Golf GTI', year: 1984, drive: 'front', mass: 850, r: 0.28, fd: 3.67, gears: [3.45, 2.12, 1.44, 1.13, 0.91], rev: 3.17,
    hp: 90, hpRpm: 5500, peakTq: 142, tqPeak: 3250, idle: 850, redline: 6300, gaugeMax: 7000, wb: 2.4, front: 0.62, cyl: 4, inertia: 4.5,
    grip: [0.955, 0.955], eyeH: 1.15, eyeHor: 0.45, paint: '#e0d9c4', gate: 'l5', frontDriveShare: 0.5,
    engine: '1.8 eight valve: 90 hp at 5,500 rpm, 142 Nm at 3,250 rpm', note: 'Tiny and light. The original hot hatch',
    blurb: 'A 1984 Golf GTI: the boxy original hot hatch, red trim round the grille and barely 900 kilos to carry. Wring its neck and it will dance.',
    shape: {track: 0.7, tw: 0.1, axles: [-1.2, 1.2], parts: parts(
      full('p', -1.9, 1.9, 0.81, 0.3, 0.82), full('k', 1.9, 1.92, 0.8, 0.55, 0.78), full('tl', 1.92, 1.93, 0.78, 0.76, 0.78),
      sym('hl', 1.92, 1.94, 0.45, 0.7, 0.6, 0.74), full('k', 1.9, 2.0, 0.82, 0.3, 0.45), full('k', -2.0, -1.9, 0.82, 0.3, 0.45),
      sym('k', -1.55, -0.85, 0.81, 0.85, 0.3, 0.62), sym('k', 0.85, 1.55, 0.81, 0.85, 0.3, 0.62),
      full('g', -1.6, 0.6, 0.78, 0.82, 1.3), full('r', -1.55, 0.5, 0.78, 1.3, 1.36), full('p', -1.9, -1.6, 0.81, 0.82, 0.92),
      sym('tl', -1.92, -1.9, 0.4, 0.78, 0.6, 0.78))},
    ix: {dash: '#1a1a1a', trim: '#2a2a2a', hoodY: 0.655, wheel: 4, cluster: 'box', upright: true}
  }),
  fc88: rosterCar('fc88', {
    short: 'RX-7 Turbo II', year: 1988, drive: 'rear', mass: 1300, r: 0.3, fd: 4.1, gears: [3.483, 2.015, 1.391, 1.0, 0.762], rev: 3.288,
    hp: 182, hpRpm: 6500, peakTq: 248, tqPeak: 3500, idle: 800, redline: 7000, gaugeMax: 8000, wb: 2.43, front: 0.5, cyl: 4, inertia: 5,
    grip: [0.985, 0.985], eyeH: 1.04, paint: '#b51f24', lowFrac: 0.7,
    stockTurbo: true, boostPsi: 8, spoolLo: 2400, spoolHi: 3800, offBoost: 0.62, bovStock: true,
    engine: '13B turbo rotary: 182 hp at 6,500 rpm, 248 Nm at 3,500 rpm', note: 'A rotary: smooth, buzzy, and it wants to rev',
    blurb: 'A 1988 RX-7 Turbo II with the turbocharged 13B rotary and a hood scoop to feed its intercooler.',
    shape: {track: 0.74, tw: 0.11, axles: [-1.15, 1.28], parts: parts(
      full('p', -2.15, 0.9, 0.84, 0.3, 0.84), full('p', 0.9, 1.6, 0.84, 0.3, 0.8), full('p', 1.6, 2.0, 0.82, 0.3, 0.73), full('p', 2.0, 2.15, 0.78, 0.3, 0.64),
      full('p', 0.95, 1.35, 0.25, 0.8, 0.86), full('k', 1.35, 1.37, 0.23, 0.81, 0.85), full('k', 2.12, 2.18, 0.8, 0.3, 0.42),
      sym('pu', 1.4, 1.65, 0.42, 0.78, 0.8, 0.95),
      full('g', -0.45, 0.9, 0.8, 0.84, 1.22), full('r', -0.4, 0.7, 0.8, 1.22, 1.28), full('g', -1.55, -0.45, 0.78, 0.84, 1.02),
      full('p', -2.15, -1.55, 0.84, 0.84, 0.88), sym('tl', -2.17, -2.15, 0.15, 0.82, 0.68, 0.82))},
    ix: {dash: '#1c1c1f', trim: '#26262a', hoodY: 0.645, popups: true, scoop: true, wheel: 3, cluster: 'pod'}
  }),
  mr291: rosterCar('mr291', {
    short: 'MR2 Turbo', year: 1991, drive: 'rear', mid: true, mass: 1250, r: 0.31, fd: 4.285, gears: [3.23, 1.913, 1.258, 0.918, 0.731], rev: 3.545,
    hp: 200, hpRpm: 6000, peakTq: 271, tqPeak: 3200, idle: 800, redline: 7000, gaugeMax: 8000, wb: 2.4, front: 0.42, cyl: 4, inertia: 5,
    grip: [0.99, 0.99], eyeH: 1.0, paint: '#e8e4da', lowFrac: 0.7,
    stockTurbo: true, boostPsi: 11, spoolLo: 2600, spoolHi: 3800, offBoost: 0.6, bovStock: true,
    engine: '3S-GTE 2.0 turbo: 200 hp at 6,000 rpm, 271 Nm at 3,200 rpm', note: 'Mid-engined. Lift mid-corner and the tail comes round',
    blurb: 'A 1991 MR2 Turbo: the engine sits behind you, and it will bite if you lift off in a corner.',
    shape: {track: 0.76, tw: 0.12, axles: [-1.2, 1.2], parts: parts(
      full('p', -2.08, 0.5, 0.87, 0.3, 0.84), full('p', 0.5, 1.4, 0.86, 0.3, 0.78), full('p', 1.4, 1.85, 0.84, 0.3, 0.7), full('p', 1.85, 2.08, 0.8, 0.3, 0.6),
      full('k', 2.06, 2.12, 0.8, 0.3, 0.4), sym('pu', 1.2, 1.45, 0.42, 0.78, 0.78, 0.92), sym('k', -0.8, -0.5, 0.87, 0.875, 0.55, 0.75),
      full('g', -0.65, 0.6, 0.82, 0.84, 1.22), full('r', -0.6, 0.4, 0.82, 1.22, 1.28), full('g', -0.95, -0.65, 0.8, 0.84, 1.0),
      sym('sk', -1.95, -1.85, 0.55, 0.62, 0.84, 0.95), full('s', -2.0, -1.8, 0.82, 0.95, 1.0), sym('tl', -2.1, -2.08, 0.2, 0.84, 0.66, 0.8))},
    ix: {dash: '#1e1e21', trim: '#28282c', hoodY: 0.675, popups: true, wheel: 3, cluster: 'pod', mid: true}
  }),
  supra3: rosterCar('supra3', {
    short: 'Supra Turbo (A70)', year: 1989, drive: 'rear', mass: 1600, r: 0.31, fd: 3.727, gears: [3.251, 1.955, 1.31, 1.0, 0.753], rev: 3.24,
    hp: 232, hpRpm: 5600, peakTq: 344, tqPeak: 3200, idle: 700, redline: 6500, gaugeMax: 8000, wb: 2.6, front: 0.54, cyl: 6, inertia: 4,
    grip: [0.98, 0.98], eyeH: 1.06, paint: '#9a9fa6', lowFrac: 0.7,
    stockTurbo: true, boostPsi: 10, spoolLo: 2500, spoolHi: 3800, offBoost: 0.6, bovStock: true,
    engine: '7M-GTE 3.0 turbo straight six: 232 hp at 5,600 rpm, 344 Nm at 3,200 rpm', note: 'A long, heavy grand tourer with a big turbo six',
    blurb: 'A 1989 Supra Turbo with the 7M-GTE straight six. Heavy, fast in a straight line, and the head gasket is probably fine.',
    shape: {track: 0.76, tw: 0.12, axles: [-1.25, 1.35], parts: parts(
      full('p', -2.31, 1.0, 0.87, 0.3, 0.86), full('p', 1.0, 1.9, 0.87, 0.3, 0.82), full('p', 1.9, 2.2, 0.85, 0.3, 0.75), full('p', 2.2, 2.31, 0.8, 0.3, 0.67),
      full('k', 2.28, 2.34, 0.82, 0.3, 0.42), sym('pu', 1.55, 1.8, 0.42, 0.8, 0.82, 0.98),
      full('g', -0.6, 0.95, 0.82, 0.86, 1.26), full('r', -0.55, 0.75, 0.82, 1.26, 1.32), full('g', -1.7, -0.6, 0.8, 0.86, 1.06),
      full('p', -2.31, -1.7, 0.87, 0.86, 0.9), sym('sk', -2.15, -2.05, 0.55, 0.62, 0.9, 0.94), full('s', -2.22, -1.98, 0.82, 0.94, 0.98),
      sym('tl', -2.33, -2.31, 0.15, 0.84, 0.66, 0.82))},
    ix: {dash: '#1d1d20', trim: '#2a2a2d', hoodY: 0.645, popups: true, wheel: 4, cluster: 'pod', long: true}
  }),
  gn87: rosterCar('gn87', {
    short: 'Grand National', year: 1987, drive: 'rear', mass: 1600, r: 0.32, fd: 3.42, gears: [2.95, 1.94, 1.34, 1.0, 0.73], rev: 2.76,
    hp: 245, hpRpm: 4400, peakTq: 481, tqPeak: 2000, idle: 650, redline: 5000, gaugeMax: 6000, wb: 2.75, front: 0.57, cyl: 6, inertia: 3,
    grip: [0.89, 0.89], eyeH: 1.15, eyeHor: 0.46, paint: '#111113', lowFrac: 0.7, idleTq: 0.3,
    stockTurbo: true, boostPsi: 15, spoolLo: 1800, spoolHi: 3000, offBoost: 0.55, bovStock: true,
    engine: '3.8 turbo V6: 245 hp at 4,400 rpm, 481 Nm at 2,000 rpm', note: 'Every one left the factory with the 200-4R automatic. Bill can put a five-speed in it',
    blurb: 'A 1987 Buick Grand National: all black, turbocharged, and somebody bolted a manual transmission into it. Expect wheelspin.',
    shape: {track: 0.78, tw: 0.12, axles: [-1.45, 1.3], parts: parts(
      full('p', -2.55, 2.55, 0.9, 0.32, 0.92), full('p', 0.9, 2.0, 0.3, 0.92, 0.96),
      full('c', 2.55, 2.57, 0.4, 0.55, 0.82), full('k', 2.57, 2.58, 0.33, 0.58, 0.8), sym('hl', 2.55, 2.57, 0.45, 0.84, 0.65, 0.8),
      full('k', 2.55, 2.65, 0.9, 0.32, 0.5), full('k', -2.65, -2.55, 0.9, 0.32, 0.5),
      full('g', -1.0, 0.75, 0.86, 0.92, 1.33), full('r', -0.85, 0.55, 0.86, 1.33, 1.4), full('tl', -2.57, -2.55, 0.86, 0.66, 0.84))},
    ix: {dash: '#141416', trim: '#1e1e20', hoodY: 0.63, wheel: 4, cluster: 'box', bulge: true, long: true}
  }),
  z3290: rosterCar('z3290', {
    short: '300ZX Twin Turbo', year: 1990, drive: 'rear', mass: 1600, r: 0.32, fd: 3.692, gears: [3.321, 1.902, 1.308, 1.0, 0.759], rev: 3.382,
    hp: 300, hpRpm: 6400, peakTq: 383, tqPeak: 3600, idle: 700, redline: 7000, gaugeMax: 8000, wb: 2.45, front: 0.56, cyl: 6, inertia: 4,
    grip: [1.045, 1.045], eyeH: 1.03, paint: '#b51f24', lowFrac: 0.7, cam: {kind: 'vvt', name: 'NVCS'},
    stockTurbo: true, twinTurbo: true, boostPsi: 10, spoolLo: 2200, spoolHi: 3400, offBoost: 0.62, bovStock: true,
    engine: 'VG30DETT 3.0 twin turbo V6: 300 hp at 6,400 rpm, 383 Nm at 3,600 rpm', note: 'Wide, planted, and twin turbos for a quick spool',
    blurb: 'A 1990 300ZX Twin Turbo: wide, low, T-tops and 300 hp. The engine bay is famously cramped. Bill will charge for that.',
    shape: {track: 0.78, tw: 0.12, axles: [-1.2, 1.25], parts: parts(
      full('p', -2.15, 0.9, 0.9, 0.3, 0.84), full('p', 0.9, 1.7, 0.9, 0.3, 0.8), full('p', 1.7, 2.0, 0.88, 0.3, 0.72), full('p', 2.0, 2.15, 0.84, 0.3, 0.62),
      sym('hlt', 1.75, 1.98, 0.45, 0.85, 0.72, 0.745), full('k', 2.12, 2.18, 0.84, 0.3, 0.42),
      full('g', -0.6, 0.9, 0.84, 0.84, 1.2), full('r', -0.55, 0.65, 0.84, 1.2, 1.26), sym('rg', -0.45, 0.55, 0.08, 0.6, 1.26, 1.265),
      full('g', -1.4, -0.6, 0.82, 0.84, 1.0), full('p', -2.15, -1.4, 0.9, 0.84, 0.9),
      full('k', -2.17, -2.15, 0.86, 0.66, 0.84), sym('tl', -2.18, -2.17, 0.3, 0.85, 0.7, 0.8),
      sym('sk', -2.05, -1.95, 0.55, 0.62, 0.9, 0.92), full('s', -2.1, -1.88, 0.85, 0.92, 0.96))},
    ix: {dash: '#1c1c20', trim: '#29292d', hoodY: 0.65, wheel: 4, cluster: 'pod'}
  }),
  r32: rosterCar('r32', {
    short: 'Skyline GT-R (R32)', year: 1990, drive: 'awd', awdFront: 0.3, mass: 1430, r: 0.31, fd: 4.111, gears: [3.214, 1.925, 1.302, 1.0, 0.752], rev: 3.369,
    hp: 276, hpRpm: 6800, peakTq: 353, tqPeak: 4400, idle: 900, redline: 8000, gaugeMax: 9000, wb: 2.62, front: 0.6, cyl: 6, inertia: 4.5,
    grip: [1.055, 1.055], eyeH: 1.06, paint: '#3a3f45', lowFrac: 0.68,
    stockTurbo: true, twinTurbo: true, boostPsi: 10, spoolLo: 3000, spoolHi: 4400, offBoost: 0.6, bovStock: true,
    engine: 'RB26DETT 2.6 twin turbo straight six: 276 hp at 6,800 rpm, 353 Nm at 4,400 rpm', note: 'All-wheel drive. It puts the power down anywhere',
    blurb: 'A 1990 Skyline GT-R: twin turbo straight six and all-wheel drive. Godzilla, a bit rusty round the arches.',
    shape: {track: 0.76, tw: 0.12, axles: [-1.22, 1.4], parts: parts(
      full('p', -2.27, 2.05, 0.87, 0.3, 0.86), full('p', 2.05, 2.27, 0.85, 0.3, 0.8),
      sym('hl', 2.27, 2.29, 0.4, 0.82, 0.6, 0.74), full('k', 2.27, 2.29, 0.38, 0.6, 0.74), full('k', 2.25, 2.32, 0.8, 0.3, 0.42),
      full('g', -1.1, 0.8, 0.84, 0.86, 1.3), full('r', -0.9, 0.55, 0.84, 1.3, 1.36),
      sym('tl', -2.29, -2.27, 0.35, 0.55, 0.7, 0.82), sym('tl', -2.29, -2.27, 0.6, 0.8, 0.7, 0.82),
      sym('sk', -2.12, -2.02, 0.55, 0.62, 0.86, 0.97), full('s', -2.2, -1.95, 0.8, 0.97, 1.01))},
    ix: {dash: '#1b1b1e', trim: '#27272b', hoodY: 0.645, wheel: 4, cluster: 'box'}
  }),
  fd93: rosterCar('fd93', {
    short: 'RX-7 (FD)', year: 1993, drive: 'rear', mass: 1280, r: 0.315, fd: 4.1, gears: [3.483, 2.015, 1.391, 1.0, 0.719], rev: 3.288,
    hp: 255, hpRpm: 6500, peakTq: 294, tqPeak: 5000, idle: 750, redline: 8000, gaugeMax: 9000, wb: 2.43, front: 0.5, cyl: 4, inertia: 5.5,
    grip: [1.13, 1.13], balance: 0.74, eyeH: 0.98, paint: '#c9a227', lowFrac: 0.7,
    stockTurbo: true, twinTurbo: true, boostPsi: 10, spoolLo: 2400, spoolHi: 3600, offBoost: 0.6, bovStock: true,
    engine: '13B-REW twin turbo rotary: 255 hp at 6,500 rpm, 294 Nm at 5,000 rpm', note: 'Light, balanced and sharp. Rev it to the moon',
    blurb: 'A 1993 RX-7 with sequential twin turbos on the 13B rotary. One of the best-looking cars ever made, with the reliability to match.',
    shape: {track: 0.76, tw: 0.12, axles: [-1.1, 1.32], parts: parts(
      full('p', -2.14, 0.8, 0.88, 0.28, 0.8), full('p', 0.8, 1.5, 0.88, 0.28, 0.76), full('p', 1.5, 1.9, 0.86, 0.28, 0.68), full('p', 1.9, 2.14, 0.8, 0.28, 0.58),
      sym('p', 0.95, 1.6, 0.62, 0.88, 0.76, 0.8), full('k', 2.14, 2.16, 0.45, 0.35, 0.48), sym('pu', 1.45, 1.68, 0.38, 0.72, 0.68, 0.8),
      full('g', -0.55, 0.85, 0.8, 0.8, 1.17), full('r', -0.5, 0.6, 0.8, 1.17, 1.23), full('g', -1.35, -0.55, 0.78, 0.8, 0.98),
      full('p', -2.14, -1.35, 0.88, 0.8, 0.84), sym('sk', -2.0, -1.92, 0.55, 0.62, 0.84, 0.9), full('s', -2.08, -1.85, 0.82, 0.9, 0.94),
      sym('tl', -2.16, -2.14, 0.5, 0.8, 0.66, 0.76))},
    ix: {dash: '#18181b', trim: '#232327', hoodY: 0.665, popups: true, humps: true, wheel: 3, cluster: 'pod'}
  }),
  supra4: rosterCar('supra4', {
    short: 'Supra Turbo (A80)', year: 1994, drive: 'rear', mass: 1570, r: 0.33, fd: 3.27, gears: [3.827, 2.36, 1.685, 1.312, 1.0, 0.793], rev: 3.28,
    hp: 320, hpRpm: 5600, peakTq: 427, tqPeak: 4000, idle: 700, redline: 6800, gaugeMax: 8000, wb: 2.55, front: 0.53, cyl: 6, inertia: 4,
    grip: [1.11, 1.11], eyeH: 1.02, paint: '#d8d3c6', gate: 'l6', lowFrac: 0.7,
    stockTurbo: true, twinTurbo: true, boostPsi: 12, spoolLo: 2200, spoolHi: 3500, offBoost: 0.58, bovStock: true,
    engine: '2JZ-GTE 3.0 twin turbo straight six: 320 hp at 5,600 rpm, 427 Nm at 4,000 rpm', note: 'The legend. Six speeds and a block that takes any boost you give it',
    blurb: 'A 1994 Supra Turbo with the 2JZ and the Getrag six-speed. The big wing comes standard.',
    shape: {track: 0.78, tw: 0.13, axles: [-1.25, 1.3], parts: parts(
      full('p', -2.26, 0.9, 0.9, 0.3, 0.84), full('p', 0.9, 1.7, 0.9, 0.3, 0.8), full('p', 1.7, 2.05, 0.88, 0.3, 0.72), full('p', 2.05, 2.26, 0.82, 0.3, 0.6),
      sym('hlt', 1.85, 2.15, 0.5, 0.85, 0.6, 0.72), full('k', 2.26, 2.28, 0.5, 0.34, 0.5),
      full('g', -0.75, 0.85, 0.84, 0.84, 1.22), full('rk', -0.7, 0.6, 0.84, 1.22, 1.28), full('g', -1.3, -0.75, 0.82, 0.84, 1.0),
      full('p', -2.26, -1.3, 0.9, 0.84, 0.88), sym('s', -2.2, -2.0, 0.78, 0.86, 0.88, 1.12), full('s', -2.2, -1.9, 0.86, 1.12, 1.17),
      sym('tl', -2.28, -2.26, 0.35, 0.55, 0.66, 0.78), sym('tl', -2.28, -2.26, 0.6, 0.82, 0.66, 0.78))},
    ix: {dash: '#18181b', trim: '#25252a', hoodY: 0.655, wheel: 4, cluster: 'pod', wrap: true}
  }),
  nsx91: rosterCar('nsx91', {
    short: 'NSX', year: 1991, drive: 'rear', mid: true, mass: 1370, r: 0.31, fd: 4.062, gears: [3.071, 1.727, 1.23, 0.967, 0.771], rev: 2.9,
    hp: 270, hpRpm: 7100, peakTq: 285, tqPeak: 5300, idle: 800, redline: 8000, gaugeMax: 9000, wb: 2.53, front: 0.42, cyl: 6, inertia: 5.5,
    grip: [1.045, 1.045], eyeH: 0.98, paint: '#b51f24', lowFrac: 0.62, cam: {kind: 'vtec', rpm: 5800, low: 0.85},
    engine: 'C30A 3.0 V6 with VTEC: 270 hp at 7,100 rpm, 285 Nm at 5,300 rpm', note: 'Mid-engined and razor sharp. Keep it above 6,000 for the good stuff',
    blurb: 'A 1991 NSX: aluminum, mid-engined, a black roof and a cabin with a view like a fighter jet.',
    shape: {track: 0.78, tw: 0.13, axles: [-1.32, 1.21], parts: parts(
      full('p', -2.21, 0.3, 0.9, 0.28, 0.86), full('p', 0.3, 1.1, 0.9, 0.28, 0.78), full('p', 1.1, 1.7, 0.88, 0.28, 0.7), full('p', 1.7, 2.21, 0.84, 0.28, 0.6),
      sym('pu', 1.35, 1.6, 0.42, 0.78, 0.7, 0.83), full('k', 2.19, 2.24, 0.8, 0.28, 0.4), sym('k', -0.95, -0.6, 0.9, 0.905, 0.5, 0.75),
      full('g', -0.55, 0.75, 0.84, 0.86, 1.17), full('rk', -0.5, 0.55, 0.84, 1.17, 1.22), full('g', -1.25, -0.55, 0.82, 0.86, 0.98),
      full('k', -2.23, -2.21, 0.88, 0.66, 0.84), full('tl', -2.24, -2.23, 0.86, 0.7, 0.8), full('s', -2.21, -1.9, 0.9, 0.86, 0.92))},
    ix: {dash: '#18181a', trim: '#232325', hoodY: 0.675, popups: true, wheel: 4, cluster: 'pod', mid: true, wrap: true}
  }),
  r34: rosterCar('r34', {
    short: 'Skyline GT-R V-Spec (R34)', year: 1999, drive: 'awd', awdFront: 0.3, mass: 1560, r: 0.32, fd: 3.545, gears: [3.827, 2.36, 1.685, 1.312, 1.0, 0.793], rev: 3.28,
    hp: 276, hpRpm: 7000, peakTq: 397, tqPeak: 4400, idle: 900, redline: 8000, gaugeMax: 9000, wb: 2.665, front: 0.56, cyl: 6, inertia: 4.5,
    grip: [1.135, 1.135], eyeH: 1.05, paint: '#2a4f8c', gate: 'l6', lowFrac: 0.68,
    stockTurbo: true, twinTurbo: true, boostPsi: 14, spoolLo: 2800, spoolHi: 4000, offBoost: 0.6, bovStock: true,
    engine: 'RB26DETT 2.6 twin turbo straight six: 276 hp on paper (more in reality), 397 Nm at 4,400 rpm', note: 'All-wheel drive and six speeds. Brutally fast point to point',
    blurb: 'A 1999 Skyline GT-R V-Spec in Bayside Blue. The 276 hp on the papers is a polite fiction.',
    shape: {track: 0.78, tw: 0.13, axles: [-1.28, 1.38], parts: parts(
      full('p', -2.3, 2.05, 0.89, 0.3, 0.88), full('p', 2.05, 2.3, 0.87, 0.3, 0.8),
      sym('hl', 2.3, 2.32, 0.45, 0.85, 0.64, 0.76), full('k', 2.3, 2.32, 0.4, 0.62, 0.76), full('k', 2.3, 2.33, 0.7, 0.34, 0.52),
      full('g', -1.1, 0.8, 0.86, 0.88, 1.3), full('r', -0.95, 0.55, 0.86, 1.3, 1.36),
      sym('tl', -2.32, -2.3, 0.35, 0.55, 0.7, 0.84), sym('tl', -2.32, -2.3, 0.6, 0.82, 0.7, 0.84),
      sym('s', -2.15, -2.03, 0.5, 0.6, 0.88, 1.02), full('s', -2.22, -1.95, 0.84, 1.02, 1.07))},
    ix: {dash: '#18181b', trim: '#24242a', hoodY: 0.645, wheel: 3, cluster: 'box', screen: true}
  }),
  viper96: rosterCar('viper96', {
    short: 'Viper GTS', year: 1996, drive: 'rear', mass: 1540, r: 0.34, fd: 3.07, gears: [2.66, 1.78, 1.3, 1.0, 0.74, 0.5], rev: 2.9,
    hp: 450, hpRpm: 5200, peakTq: 664, tqPeak: 3700, idle: 750, redline: 6000, gaugeMax: 7000, wb: 2.44, front: 0.49, cyl: 10, inertia: 3,
    grip: [1.175, 1.175], eyeH: 0.95, eyeHor: 0.42, paint: '#1f4e8c', gate: 'l6', lowFrac: 0.72, idleTq: 0.35,
    engine: '8.0 V10: 450 hp at 5,200 rpm, 664 Nm at 3,700 rpm', note: 'No traction control, no ABS, no mercy',
    blurb: 'A 1996 Viper GTS: an 8-liter V10, white stripes, and no electronic help of any kind.',
    shape: {track: 0.82, tw: 0.15, axles: [-1.25, 1.19], parts: parts(
      full('p', -2.2, -0.2, 0.96, 0.28, 0.86), full('p', -0.2, 1.4, 0.94, 0.28, 0.84), full('p', 1.4, 1.9, 0.92, 0.28, 0.76), full('p', 1.9, 2.29, 0.86, 0.28, 0.62),
      sym('p', 0.5, 1.6, 0.65, 0.96, 0.84, 0.9), sym('k', 0.6, 1.0, 0.35, 0.6, 0.84, 0.85), sym('hlt', 1.8, 2.05, 0.55, 0.85, 0.76, 0.78),
      full('k', 2.29, 2.31, 0.5, 0.32, 0.48),
      full('g', -1.35, 0.1, 0.88, 0.86, 1.17), full('r', -1.25, -0.05, 0.86, 1.17, 1.23), sym('r', -1.2, -0.1, 0.1, 0.55, 1.23, 1.26),
      full('g', -1.75, -1.35, 0.86, 0.86, 1.02), full('p', -2.2, -1.75, 0.96, 0.86, 0.92), full('p', -2.2, -2.0, 0.94, 0.92, 0.97),
      sym('w', -0.2, 1.4, 0.1, 0.28, 0.84, 0.846), sym('w', 1.4, 1.9, 0.1, 0.28, 0.76, 0.766), sym('w', 1.9, 2.29, 0.1, 0.28, 0.62, 0.626),
      sym('rw', -1.2, -0.1, 0.1, 0.28, 1.26, 1.266), sym('w', -2.2, -2.0, 0.1, 0.28, 0.97, 0.976),
      sym('tl', -2.22, -2.2, 0.45, 0.88, 0.66, 0.78))},
    ix: {dash: '#161618', trim: '#202024', hoodY: 0.62, bulge: true, wheel: 3, cluster: 'box', long: true, stripes: true}
  }),
  c964: rosterCar('c964', {
    short: '911 Carrera 4', year: 1990, drive: 'awd', awdFront: 0.31, rearEngine: true, mass: 1450, r: 0.31, fd: 3.444, gears: [3.5, 2.118, 1.444, 1.086, 0.868], rev: 2.857,
    hp: 247, hpRpm: 6100, peakTq: 310, tqPeak: 4800, idle: 850, redline: 6700, gaugeMax: 8000, wb: 2.27, front: 0.39, cyl: 6, inertia: 4.5,
    grip: [1.02, 1.02], eyeH: 1.02, eyeHor: 0.44, paint: '#e8e4da', gate: 'l5', lowFrac: 0.66, aircooled: true,
    engine: '3.6 air-cooled flat six: 247 hp at 6,100 rpm, 310 Nm at 4,800 rpm', note: 'Engine out back, all four wheels driven. Frog-eye fenders over the hood',
    blurb: 'A 1990 911 Carrera 4 (964) with the air-cooled 3.6 hanging out the back and all-wheel drive to keep it pointed straight.',
    shape: {track: 0.72, tw: 0.12, axles: [-1.13, 1.14], parts: parts(
      full('p', -2.12, 0.75, 0.83, 0.3, 0.8), full('p', 0.75, 2.13, 0.8, 0.3, 0.72),
      sym('p', 1.0, 1.9, 0.55, 0.83, 0.72, 0.82), sym('hl', 1.9, 1.93, 0.6, 0.8, 0.68, 0.82), full('k', 2.11, 2.16, 0.8, 0.3, 0.44),
      full('g', -0.5, 0.7, 0.78, 0.8, 1.22), full('r', -0.45, 0.45, 0.78, 1.22, 1.28), full('g', -1.0, -0.5, 0.76, 0.8, 1.05),
      full('p', -1.6, -1.0, 0.8, 0.8, 0.95), full('p', -2.12, -1.6, 0.8, 0.8, 0.86), sym('p', -1.9, -0.7, 0.6, 0.86, 0.8, 0.88),
      full('s', -1.85, -1.6, 0.6, 0.95, 0.98), full('tl', -2.14, -2.12, 0.8, 0.62, 0.72), full('k', -2.17, -2.12, 0.8, 0.3, 0.44))},
    ix: {dash: '#1a1a1a', trim: '#262626', hoodY: 0.655, humps: true, wheel: 4, cluster: 'box', upright: true}
  }),
  cabrio90: rosterCar('cabrio90', {
    short: 'Cabriolet', year: 1990, drive: 'front', mass: 1020, r: 0.28, fd: 3.67, gears: [3.45, 2.12, 1.44, 1.13, 0.89], rev: 3.17,
    hp: 94, hpRpm: 5800, peakTq: 136, tqPeak: 3000, idle: 850, redline: 6300, gaugeMax: 7000, wb: 2.4, front: 0.62, cyl: 4, inertia: 4.5,
    grip: [0.91, 0.91], eyeH: 1.1, eyeHor: 0.45, paint: '#a8322d', gate: 'l5', frontDriveShare: 0.5,
    engine: '1.8 eight valve: 94 hp at 5,800 rpm, 136 Nm at 3,000 rpm', note: 'Roof down, roll bar up. A Golf with a tan',
    blurb: 'A 1990 VW Cabriolet: a Mk1 Golf with the roof cut off, a basket-handle roll bar and a soft top folded on the back.',
    shape: {track: 0.7, tw: 0.1, axles: [-1.2, 1.2], parts: parts(
      full('p', -1.95, 1.9, 0.81, 0.3, 0.82), full('k', 1.9, 1.92, 0.8, 0.55, 0.78), sym('hl', 1.92, 1.94, 0.45, 0.7, 0.6, 0.74),
      full('k', 1.9, 2.0, 0.82, 0.3, 0.45), full('k', -2.05, -1.95, 0.82, 0.3, 0.45),
      full('i', -1.2, 0.45, 0.7, 0.82, 0.84), sym('i', -0.9, -0.75, 0.1, 0.55, 0.82, 1.15),
      full('g', 0.45, 0.55, 0.78, 0.82, 1.2),
      sym('p', -0.35, -0.2, 0.66, 0.8, 0.82, 1.3), full('r', -0.35, -0.2, 0.8, 1.26, 1.32),
      full('k', -1.8, -1.2, 0.76, 0.82, 1.02), sym('tl', -1.97, -1.95, 0.4, 0.78, 0.6, 0.78))},
    ix: {dash: '#1a1a1a', trim: '#2a2a2a', hoodY: 0.655, open: true, wheel: 4, cluster: 'box'}
  }),
  cabrio01: rosterCar('cabrio01', {
    short: 'Cabrio', year: 2001, drive: 'front', mass: 1265, r: 0.3, fd: 3.67, gears: [3.78, 2.12, 1.36, 1.03, 0.84], rev: 3.6,
    hp: 115, hpRpm: 5200, peakTq: 165, tqPeak: 2600, idle: 800, redline: 6300, gaugeMax: 7000, wb: 2.47, front: 0.61, cyl: 4, inertia: 3.5,
    grip: [0.945, 0.945], eyeH: 1.1, eyeHor: 0.45, paint: '#2f5d3a', gate: 'l5', frontDriveShare: 0.5, idleTq: 0.25,
    engine: '2.0 eight valve: 115 hp at 5,200 rpm, 165 Nm at 2,600 rpm', note: 'Heavy for a Golf, but torquey and easy to drive. Roof down, always',
    blurb: 'A 2001 VW Cabrio: the Mk3 convertible with the Mk4-style nose, a built-in roll bar and the lazy 2.0 eight-valve.',
    shape: {track: 0.74, tw: 0.11, axles: [-1.25, 1.22], parts: parts(
      full('p', -2.05, 1.35, 0.85, 0.3, 0.86), full('p', 1.35, 1.85, 0.85, 0.3, 0.82), full('p', 1.85, 2.09, 0.82, 0.3, 0.72),
      full('k', 2.07, 2.12, 0.8, 0.3, 0.42), full('k', 2.09, 2.11, 0.38, 0.55, 0.68), sym('hl', 2.09, 2.11, 0.42, 0.78, 0.55, 0.7),
      sym('k', -1.6, 1.6, 0.85, 0.86, 0.5, 0.56),
      full('i', -1.25, 0.5, 0.72, 0.86, 0.88), sym('i', -0.95, -0.8, 0.1, 0.55, 0.86, 1.2),
      full('g', 0.5, 0.62, 0.8, 0.86, 1.24),
      sym('p', -0.4, -0.25, 0.68, 0.82, 0.86, 1.3), full('r', -0.4, -0.25, 0.82, 1.26, 1.33),
      full('k', -1.8, -1.25, 0.78, 0.86, 1.06), full('p', -2.05, -1.8, 0.85, 0.86, 0.92), sym('tl', -2.07, -2.05, 0.35, 0.8, 0.62, 0.8))},
    ix: {dash: '#1c1c1e', trim: '#2a2a2c', hoodY: 0.655, open: true, wheel: 4, cluster: 'pod', style: 'vw'}
  }),
  // Greta: one particular 2001 Cabrio, heavily built but still on her own 2.0 eight-valve (a chip, a mild cam, a freer
  // intake and a cat-back take it to about 136 hp; the back seat is out, where the battery sits). Lowered on coilovers, wider sticky tires, a front lip, side skirts, a ducktail and
  // twin tips, and the big one: an electric motor on the rear axle with its own small battery (CFG.rearAssist), woken up
  // with the nitrous button (X). Hold it and the rear wheels push too, so for a while she is all-wheel drive
  greta: rosterCar('greta', {
    short: 'Greta', year: 2001, drive: 'front', mass: 1290, r: 0.3, fd: 3.94, gears: [3.78, 2.12, 1.36, 1.03, 0.84], rev: 3.6,
    hp: 136, hpRpm: 5600, peakTq: 186, tqPeak: 3000, idle: 800, redline: 6600, gaugeMax: 7000, wb: 2.47, front: 0.57, cyl: 4, inertia: 3.2,
    grip: [1.04, 1.04], eyeH: 1.06, eyeHor: 0.45, paint: '#3d9a3f', gate: 'l5', frontDriveShare: 0.5, idleTq: 0.25, cgH: 0.45,
    rearAssist: {kW: 45, wheelNm: 900, kWh: 0.9},   // about a minute of full assist from a full battery
    engine: '2.0 eight valve with a chip, cam, intake and exhaust: 136 hp at 5,600 rpm, 186 Nm at 3,000 rpm, plus a 45 kW rear assist motor',
    note: 'Her own engine, a lot of tuning, and an electric motor on the rear axle: hold {k:x} to wake it up',
    blurb: 'Greta: a 2001 VW Cabrio in bright green, lowered and tuned, still on her own 2.0, with an electric motor on the rear axle for when you need it.',
    shape: {track: 0.76, tw: 0.12, axles: [-1.25, 1.22], parts: parts(
      full('p', -2.05, 1.35, 0.86, 0.26, 0.83), full('p', 1.35, 1.85, 0.86, 0.26, 0.79), full('p', 1.85, 2.09, 0.83, 0.26, 0.69),
      full('k', 2.07, 2.16, 0.82, 0.2, 0.38), full('k', 2.09, 2.11, 0.38, 0.52, 0.65), sym('hl', 2.09, 2.11, 0.42, 0.78, 0.52, 0.67),   // the front lip, grille and lamps
      sym('k', -1.6, 1.6, 0.86, 0.9, 0.2, 0.3),                                                                                     // side skirts
      sym('k', -1.6, 1.6, 0.86, 0.87, 0.47, 0.53),
      full('i', -1.25, 0.5, 0.72, 0.83, 0.85), sym('i', -0.95, -0.8, 0.1, 0.55, 0.83, 1.17),
      full('g', 0.5, 0.62, 0.8, 0.83, 1.21),
      sym('p', -0.4, -0.25, 0.68, 0.82, 0.83, 1.27), full('r', -0.4, -0.25, 0.82, 1.23, 1.3),                                   // the roll bar
      full('k', -1.8, -1.25, 0.78, 0.83, 1.03), full('p', -2.05, -1.8, 0.86, 0.83, 0.89), full('s', -2.05, -1.9, 0.82, 0.89, 0.95), // the ducktail
      sym('tl', -2.07, -2.05, 0.35, 0.8, 0.59, 0.77), full('k', -2.1, -2.0, 0.84, 0.2, 0.36), sym('c', -2.13, -2.07, 0.2, 0.34, 0.26, 0.33))},
    ix: {dash: '#1c1c1e', trim: '#2a2a2c', hoodY: 0.655, open: true, wheel: 4, cluster: 'pod', style: 'vw'}
  }),
  // Every generation of Corvette, each in its best-known manual form
  vette1: rosterCar('vette1', {
    fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
    short: 'Corvette (C1)', year: 1962, drive: 'rear', mass: 1430, r: 0.33, fd: 3.7, gears: [2.54, 1.89, 1.51, 1.0], rev: 2.61, gate: 'p4',
    hp: 300, hpRpm: 5000, peakTq: 488, tqPeak: 3200, idle: 700, redline: 5600, gaugeMax: 7000, wb: 2.59, front: 0.53, cyl: 8, inertia: 3,
    grip: [0.79, 0.79], eyeH: 1.05, eyeHor: 0.44, paint: '#a51c1c', lowFrac: 0.72, idleTq: 0.35,
    engine: '327 V8: 300 hp at 5,000 rpm, 488 Nm at 3,200 rpm (gross)', note: 'Skinny bias-ply tires and a big V8. Respect it',
    blurb: 'A 1962 Corvette roadster: the last of the solid-axle cars, chrome bumpers, white side coves and a 327 V8.',
    shape: {track: 0.74, tw: 0.12, axles: [-1.3, 1.29], parts: parts(
      full('p', -2.24, 1.2, 0.9, 0.32, 0.86), full('p', 1.2, 2.0, 0.88, 0.32, 0.84), full('p', 2.0, 2.23, 0.8, 0.32, 0.72),
      full('c', 2.2, 2.27, 0.85, 0.36, 0.48), full('c', -2.3, -2.22, 0.85, 0.36, 0.48), full('c', 2.23, 2.25, 0.5, 0.48, 0.62),
      sym('hl', 2.0, 2.03, 0.55, 0.8, 0.73, 0.83), sym('w', -0.1, 0.9, 0.9, 0.905, 0.42, 0.72),
      full('i', -0.75, 0.4, 0.76, 0.86, 0.88), sym('i', -0.8, -0.65, 0.1, 0.6, 0.86, 1.15),
      full('g', 0.4, 0.5, 0.8, 0.86, 1.18), full('c', 0.4, 0.5, 0.82, 1.18, 1.21), sym('tl', -2.26, -2.24, 0.45, 0.7, 0.62, 0.72))},
    ix: {dash: '#3a1414', trim: '#5a1c1c', hoodY: 0.63, open: true, long: true, wheel: 3, cluster: 'box'}
  }),
  vette2: rosterCar('vette2', {
    fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
    short: 'Sting Ray (C2)', year: 1965, drive: 'rear', mass: 1420, r: 0.33, fd: 3.7, gears: [2.56, 1.91, 1.48, 1.0], rev: 2.64, gate: 'p4',
    hp: 350, hpRpm: 5800, peakTq: 488, tqPeak: 3600, idle: 750, redline: 6200, gaugeMax: 7000, wb: 2.49, front: 0.49, cyl: 8, inertia: 3.5,
    grip: [0.845, 0.845], eyeH: 1.02, eyeHor: 0.44, paint: '#2b5ea8', lowFrac: 0.7, idleTq: 0.35,
    engine: 'L79 327 V8: 350 hp at 5,800 rpm, 488 Nm at 3,600 rpm (gross)', note: 'Independent rear suspension at last. The one everyone wants',
    blurb: 'A 1965 Corvette Sting Ray coupe in Nassau Blue: hidden headlights, a boat-tail fastback and the L79.',
    shape: {track: 0.74, tw: 0.12, axles: [-1.25, 1.24], parts: parts(
      full('p', -2.22, 0.6, 0.88, 0.3, 0.84), full('p', 0.6, 1.7, 0.88, 0.3, 0.8), full('p', 1.7, 2.05, 0.86, 0.3, 0.72), full('p', 2.05, 2.23, 0.8, 0.3, 0.6),
      sym('c', 2.2, 2.26, 0.4, 0.82, 0.38, 0.46), sym('c', -2.27, -2.2, 0.4, 0.85, 0.4, 0.48), sym('k', 0.9, 1.2, 0.88, 0.885, 0.5, 0.65),
      full('g', -0.65, 0.6, 0.82, 0.84, 1.2), full('r', -0.6, 0.45, 0.82, 1.2, 1.26), full('g', -1.55, -0.65, 0.75, 0.84, 1.06),
      full('p', -2.22, -1.55, 0.88, 0.84, 0.9), sym('tl', -2.24, -2.22, 0.35, 0.7, 0.6, 0.7))},
    ix: {dash: '#1c2a44', trim: '#24324c', hoodY: 0.63, long: true, wheel: 3, cluster: 'box'}
  }),
  vette3: rosterCar('vette3', {
    fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
    short: 'Corvette (C3)', year: 1970, drive: 'rear', mass: 1500, r: 0.34, fd: 3.7, gears: [2.2, 1.64, 1.27, 1.0], rev: 2.26, gate: 'p4',
    hp: 370, hpRpm: 6000, peakTq: 515, tqPeak: 4000, idle: 850, redline: 6500, gaugeMax: 7000, wb: 2.49, front: 0.5, cyl: 8, inertia: 3.5,
    grip: [0.895, 0.895], eyeH: 1.0, eyeHor: 0.43, paint: '#e0b521', lowFrac: 0.68, idleTq: 0.35,
    engine: 'LT-1 350 V8: 370 hp at 6,000 rpm, 515 Nm at 4,000 rpm (gross)', note: 'The solid-lifter LT-1 and a close-ratio four-speed. Later C3s made far less',
    blurb: 'A 1970 Corvette Stingray: the Coke-bottle shape, T-tops, chrome bumpers and the high-revving LT-1.',
    shape: {track: 0.76, tw: 0.13, axles: [-1.22, 1.27], parts: parts(
      full('p', -2.3, 0.4, 0.86, 0.28, 0.78), sym('p', 0.4, 1.9, 0.6, 0.9, 0.28, 0.86), full('p', 0.4, 2.0, 0.6, 0.28, 0.8), full('p', 1.9, 2.3, 0.84, 0.28, 0.66),
      sym('p', -2.0, -0.6, 0.6, 0.9, 0.28, 0.84), full('c', 2.28, 2.34, 0.75, 0.38, 0.46), sym('c', -2.37, -2.3, 0.3, 0.85, 0.4, 0.5),
      full('g', -0.7, 0.45, 0.78, 0.78, 1.18), full('r', -0.6, 0.3, 0.78, 1.18, 1.22), sym('rg', -0.55, 0.3, 0.06, 0.6, 1.22, 1.225),
      sym('p', -1.4, -0.7, 0.55, 0.78, 0.78, 1.05), full('g', -1.0, -0.7, 0.5, 0.78, 1.0), sym('tl', -2.32, -2.3, 0.3, 0.75, 0.55, 0.68))},
    ix: {dash: '#1a1a1c', trim: '#26262a', hoodY: 0.62, humps: true, long: true, wheel: 3, cluster: 'box'}
  }),
  vette4: rosterCar('vette4', {
    short: 'Corvette (C4)', year: 1994, drive: 'rear', mass: 1500, r: 0.33, fd: 3.45, gears: [2.68, 1.8, 1.31, 1.0, 0.75, 0.5], rev: 2.5, gate: 'l6',
    hp: 300, hpRpm: 5000, peakTq: 461, tqPeak: 3600, idle: 650, redline: 5700, gaugeMax: 7000, wb: 2.44, front: 0.51, cyl: 8, inertia: 3,
    grip: [1.03, 1.03], eyeH: 1.0, eyeHor: 0.43, paint: '#173f2c', lowFrac: 0.72, idleTq: 0.35,
    engine: 'LT1 5.7 V8: 300 hp at 5,000 rpm, 461 Nm at 3,600 rpm', note: 'The ZF six-speed, a clamshell hood and a targa roof',
    blurb: 'A 1994 Corvette: the wedge, pop-up headlights, a lift-off roof and the LT1 V8 with the ZF six-speed.',
    shape: {track: 0.78, tw: 0.13, axles: [-1.22, 1.22], parts: parts(
      full('p', -2.24, 0.5, 0.9, 0.3, 0.84), full('p', 0.5, 1.6, 0.9, 0.3, 0.8), full('p', 1.6, 2.0, 0.88, 0.3, 0.7), full('p', 2.0, 2.24, 0.82, 0.3, 0.6),
      sym('k', -2.2, 2.2, 0.9, 0.905, 0.3, 0.42), sym('pu', 1.3, 1.55, 0.4, 0.82, 0.8, 0.95),
      full('g', -0.6, 0.55, 0.84, 0.84, 1.18), full('r', -0.5, 0.35, 0.84, 1.18, 1.23), full('g', -1.65, -0.6, 0.8, 0.84, 1.04),
      full('p', -2.24, -1.65, 0.9, 0.84, 0.88), sym('tl', -2.26, -2.24, 0.25, 0.48, 0.62, 0.74), sym('tl', -2.26, -2.24, 0.55, 0.8, 0.62, 0.74))},
    ix: {dash: '#1c1c1f', trim: '#28282c', hoodY: 0.64, popups: true, long: true, wheel: 4, cluster: 'box'}
  }),
  vette5: rosterCar('vette5', {
    short: 'Corvette (C5)', year: 2001, drive: 'rear', mass: 1465, r: 0.33, fd: 3.42, gears: [2.66, 1.78, 1.3, 1.0, 0.74, 0.5], rev: 2.9, gate: 'l6',
    hp: 350, hpRpm: 5600, peakTq: 508, tqPeak: 4400, idle: 600, redline: 6000, gaugeMax: 7000, wb: 2.65, front: 0.51, cyl: 8, inertia: 3.2,
    grip: [1.07, 1.07], eyeH: 1.0, eyeHor: 0.43, paint: '#c4161c', lowFrac: 0.74, idleTq: 0.35,
    engine: 'LS1 5.7 V8: 350 hp at 5,600 rpm, 508 Nm at 4,400 rpm', note: 'The engine every swap in this game wants. Here it is at home',
    blurb: 'A 2001 Corvette in Torch Red: the LS1, a rear transaxle for perfect balance, and pop-up headlights one last time.',
    shape: {track: 0.79, tw: 0.13, axles: [-1.32, 1.33], parts: parts(
      full('p', -2.28, 0.5, 0.92, 0.3, 0.82), full('p', 0.5, 1.6, 0.92, 0.3, 0.78), full('p', 1.6, 2.05, 0.9, 0.3, 0.68), full('p', 2.05, 2.28, 0.84, 0.3, 0.56),
      sym('pu', 1.4, 1.62, 0.45, 0.82, 0.68, 0.8), full('k', 2.27, 2.3, 0.55, 0.34, 0.46),
      full('g', -0.7, 0.6, 0.86, 0.82, 1.17), full('r', -0.6, 0.4, 0.86, 1.17, 1.22), full('g', -1.55, -0.7, 0.82, 0.82, 1.02),
      full('p', -2.28, -1.55, 0.92, 0.82, 0.88), sym('tl', -2.3, -2.28, 0.3, 0.5, 0.6, 0.72), sym('tl', -2.3, -2.28, 0.55, 0.8, 0.6, 0.72),
      sym('c', -2.31, -2.28, 0.1, 0.35, 0.34, 0.42))},
    ix: {dash: '#18181b', trim: '#24242a', hoodY: 0.645, popups: true, long: true, wheel: 4, cluster: 'pod'}
  }),
  vette6: rosterCar('vette6', {
    short: 'Corvette (C6)', year: 2008, drive: 'rear', mass: 1460, r: 0.34, fd: 3.42, gears: [2.66, 1.78, 1.3, 1.0, 0.74, 0.5], rev: 2.9, gate: 'l6',
    hp: 430, hpRpm: 5900, peakTq: 575, tqPeak: 4600, idle: 600, redline: 6600, gaugeMax: 7000, wb: 2.69, front: 0.51, cyl: 8, inertia: 3.4,
    grip: [1.11, 1.11], eyeH: 1.0, eyeHor: 0.43, paint: '#151517', lowFrac: 0.74, idleTq: 0.35,
    engine: 'LS3 6.2 V8: 430 hp at 5,900 rpm, 575 Nm at 4,600 rpm', note: 'Exposed headlights, a six-speed and a lot of torque',
    blurb: 'A 2008 Corvette: the LS3 6.2, a six-speed manual, and headlights you can finally see.',
    shape: {track: 0.79, tw: 0.13, axles: [-1.33, 1.36], parts: parts(
      full('p', -2.22, 0.5, 0.92, 0.3, 0.82), full('p', 0.5, 1.6, 0.92, 0.3, 0.78), full('p', 1.6, 2.0, 0.9, 0.3, 0.66), full('p', 2.0, 2.22, 0.84, 0.3, 0.54),
      sym('hlt', 1.65, 1.98, 0.5, 0.86, 0.66, 0.69), sym('k', 0.8, 1.2, 0.92, 0.925, 0.5, 0.7), full('k', 2.21, 2.24, 0.55, 0.32, 0.44),
      full('g', -0.75, 0.55, 0.86, 0.82, 1.16), full('r', -0.65, 0.35, 0.86, 1.16, 1.21), full('g', -1.55, -0.75, 0.82, 0.82, 1.02),
      full('p', -2.22, -1.55, 0.92, 0.82, 0.88), sym('tl', -2.24, -2.22, 0.3, 0.5, 0.6, 0.72), sym('tl', -2.24, -2.22, 0.55, 0.8, 0.6, 0.72),
      sym('c', -2.25, -2.22, 0.1, 0.35, 0.34, 0.42))},
    ix: {dash: '#161618', trim: '#222226', hoodY: 0.645, long: true, wheel: 4, cluster: 'pod'}
  }),
  vette7: rosterCar('vette7', {
    short: 'Stingray (C7)', year: 2014, drive: 'rear', mass: 1500, r: 0.35, fd: 3.42, gears: [2.97, 2.07, 1.43, 1.0, 0.71, 0.57, 0.48], rev: 2.8, gate: 'l7',
    hp: 455, hpRpm: 6000, peakTq: 624, tqPeak: 4600, idle: 600, redline: 6600, gaugeMax: 8000, wb: 2.71, front: 0.5, cyl: 8, inertia: 3.6,
    grip: [1.185, 1.185], eyeH: 0.98, eyeHor: 0.43, paint: '#2e6aa8', lowFrac: 0.74, idleTq: 0.35, cam: {kind: 'vvt', name: 'VVT'},
    engine: 'LT1 6.2 V8: 455 hp at 6,000 rpm, 624 Nm at 4,600 rpm', note: 'A seven-speed manual. Seventh is for cruising at a hundred and fifty',
    blurb: 'A 2014 Corvette Stingray: sharp, angular, the direct-injected LT1 and a seven-speed manual.',
    shape: {track: 0.8, tw: 0.14, axles: [-1.35, 1.36], parts: parts(
      full('p', -2.25, 0.3, 0.95, 0.3, 0.84), full('p', 0.3, 1.5, 0.94, 0.3, 0.8), full('p', 1.5, 2.0, 0.92, 0.3, 0.68), full('p', 2.0, 2.25, 0.86, 0.3, 0.54),
      full('k', 1.1, 1.4, 0.35, 0.8, 0.81), sym('hlt', 1.7, 2.1, 0.55, 0.9, 0.68, 0.7), sym('k', -1.3, -0.9, 0.95, 0.955, 0.55, 0.75), full('k', 2.24, 2.27, 0.6, 0.32, 0.46),
      full('g', -1.0, 0.4, 0.86, 0.84, 1.17), full('rk', -0.9, 0.2, 0.86, 1.17, 1.22), full('g', -1.6, -1.0, 0.82, 0.84, 1.0),
      full('p', -2.25, -1.6, 0.95, 0.84, 0.92), full('s', -2.25, -2.05, 0.92, 0.92, 0.97),
      sym('tl', -2.27, -2.25, 0.3, 0.55, 0.66, 0.78), sym('tl', -2.27, -2.25, 0.6, 0.88, 0.66, 0.78), full('c', -2.28, -2.25, 0.25, 0.34, 0.44))},
    ix: {dash: '#141416', trim: '#202024', hoodY: 0.645, long: true, wheel: 3, cluster: 'pod', wrap: true}
  }),
  vette8: rosterCar('vette8', {
    short: 'Corvette (C8)', year: 2020, drive: 'rear', mid: true, mass: 1530, r: 0.35, fd: 5.17, gears: [2.91, 1.76, 1.22, 0.88, 0.65, 0.51, 0.4, 0.33], rev: 2.8, gate: 'l8',
    hp: 495, hpRpm: 6450, peakTq: 637, tqPeak: 5150, idle: 700, redline: 6500, gaugeMax: 8000, wb: 2.72, front: 0.4, cyl: 8, inertia: 4,
    grip: [1.185, 1.185], eyeH: 0.98, eyeHor: 0.43, paint: '#e6c31d', lowFrac: 0.74, idleTq: 0.3, cam: {kind: 'vvt', name: 'VVT'},
    engine: 'LT2 6.2 V8: 495 hp at 6,450 rpm, 637 Nm at 5,150 rpm', note: 'The eight-speed dual-clutch shifts in a blink. Chevy never built a manual; Bill can',
    blurb: 'A 2020 Corvette with the engine behind you at last: the LT2, eight gears and a Z51 package. Chevy only made it as a dual-clutch.',
    shape: {track: 0.82, tw: 0.15, axles: [-1.4, 1.32], parts: parts(
      full('p', -2.32, -0.1, 0.97, 0.3, 0.9), full('p', -0.1, 1.2, 0.95, 0.3, 0.76), full('p', 1.2, 1.9, 0.93, 0.3, 0.66), full('p', 1.9, 2.31, 0.86, 0.3, 0.54),
      sym('hlt', 1.8, 2.15, 0.55, 0.9, 0.66, 0.68), sym('k', -0.9, -0.3, 0.97, 0.975, 0.45, 0.8), full('k', 2.29, 2.33, 0.6, 0.32, 0.46),
      full('g', -0.6, 0.85, 0.86, 0.76, 1.15), full('rk', -0.5, 0.55, 0.86, 1.15, 1.2), full('g', -1.6, -0.6, 0.82, 0.9, 1.0),
      full('s', -2.32, -2.05, 0.95, 0.9, 0.98), sym('tl', -2.34, -2.32, 0.45, 0.92, 0.72, 0.8), sym('c', -2.35, -2.32, 0.15, 0.4, 0.36, 0.46))},
    ix: {dash: '#141416', trim: '#1f1f22', hoodY: 0.675, mid: true, wheel: 3, cluster: 'pod', wrap: true}
  }),
  // The 1963 1/2 Ford Galaxie 500 XL fastback: the sloped "Sports Hardtop" roof Ford built mid-year for NASCAR, buckets
  // and a console, the 390 FE "Thunderbird Special" four-barrel V8 (300 hp gross, 579 Nm) and a Borg-Warner T-10 four-speed
  // (Cruise-O-Matic optional). 5.33 m long, 2.03 wide, 1.41 high, axles 3.02 m apart, 7.50-14 bias-ply tires.
  // Bill can fit the 427 FE "R-code" with two four-barrels, the engine that won Daytona in 1963.
  galaxie63: rosterCar('galaxie63', {
    fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
    short: 'Galaxie', year: 1963, drive: 'rear', mass: 1760, r: 0.353, fd: 3.5, gears: [2.42, 1.61, 1.0], rev: 2.33, gate: 'col3', manualName: 'three-speed manual (on the column)',
    hp: 300, hpRpm: 4600, peakTq: 579, tqPeak: 2800, idle: 600, redline: 5000, gaugeMax: 6000, wb: 3.02, front: 0.56, cyl: 8, inertia: 3,
    grip: [0.737, 0.737], eyeH: 1.12, eyeHor: 0.45, paint: '#a3202a', lowFrac: 0.75, idleTq: 0.38, dragMul: 1.15,
    engine: '390 FE V8 (Thunderbird Special, four-barrel): 300 hp at 4,600 rpm, 579 Nm at 2,800 rpm (gross)', note: 'A full-size Ford with a big FE and three on the tree: first and reverse toward you, second and third away. Long, soft, and quicker than it has any right to be. Brake early',
    blurb: 'A 1963½ Galaxie 500 XL fastback: the sloped hardtop roof Ford built for NASCAR, red buckets, a 390 V8 and a three-speed shifted on the column.',
    shape: {track: 0.76, tw: 0.12, axles: [-1.3, 1.72], hub: '#d8d8d2', parts: parts(
      full('p', -2.62, 1.0, 1.0, 0.3, 0.92), full('p', 1.0, 2.45, 1.0, 0.3, 0.9), nose(2.45, 2.6, 1.0, 0.3, 0.88, 0.5),
      full('c', 2.6, 2.64, 0.56, 0.5, 0.82), full('k', 2.64, 2.65, 0.52, 0.58, 0.62), full('k', 2.64, 2.65, 0.52, 0.69, 0.73),   // the wide grille, its slots
      sym('hl', 2.6, 2.66, 0.58, 0.75, 0.6, 0.78), sym('hl', 2.6, 2.66, 0.79, 0.96, 0.6, 0.78),                              // round quad headlamps
      full('c', 2.62, 2.74, 0.98, 0.32, 0.5), full('c', -2.72, -2.62, 0.98, 0.32, 0.5),                                       // chrome bumpers
      sym('c', -2.5, 2.5, 1.0, 1.01, 0.66, 0.69), sym('c', -1.05, 1.3, 1.0, 1.01, 0.33, 0.36),                                // the side spear, rocker trim
      sym('p', -2.62, -1.7, 0.9, 1.0, 0.92, 0.96),                                                                            // the rear quarters' crease
      full('g', 0.4, 0.68, 0.86, 0.92, 1.16), full('g', 0.12, 0.4, 0.86, 0.92, 1.36),                                       // the raked windshield
      full('g', -0.8, 0.12, 0.88, 0.92, 1.36), full('r', -0.9, 0.18, 0.86, 1.36, 1.41),                                    // side glass, roof
      full('r', -1.3, -0.8, 0.86, 0.92, 1.3), full('r', -1.72, -1.3, 0.84, 0.92, 1.12),                                   // the fastback's sloping sail panels
      full('g', -1.74, -1.7, 0.66, 0.94, 1.12), full('g', -1.32, -1.28, 0.66, 1.12, 1.3),                                 // the rear window, in two steps
      sym('tl', -2.64, -2.62, 0.55, 0.85, 0.5, 0.8))},                                                                       // the big round tail lamps
    ix: {dash: '#3a1517', trim: '#8a2a2a', hoodY: 0.6, long: true, wheel: 4, cluster: 'box'}
  }),
  // Chevrolet Caprice, three generations: the 1966 big-block, the 1977-90 box, and the 1994-96 LT1 police car
  caprice66: rosterCar('caprice66', {
    fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
    short: 'Caprice', year: 1966, drive: 'rear', mass: 1800, r: 0.36, fd: 3.31, gears: [2.52, 1.88, 1.46, 1.0], rev: 2.59, gate: 'p4',
    hp: 325, hpRpm: 4800, peakTq: 556, tqPeak: 3200, idle: 650, redline: 5200, gaugeMax: 6000, wb: 3.02, front: 0.56, cyl: 8, inertia: 3,
    grip: [0.77, 0.77], eyeH: 1.15, eyeHor: 0.45, paint: '#2a4f6e', lowFrac: 0.72, idleTq: 0.35, dragMul: 1.15,
    engine: '396 V8 (L35): 325 hp at 4,800 rpm, 556 Nm at 3,200 rpm (gross)', note: 'Two tons of sofa with a big-block and a four-speed. Brake early',
    blurb: 'A 1966 Caprice: the top Chevy of its day, a formal roof, acres of chrome and a 396 big-block with a rare floor four-speed.',
    shape: {track: 0.8, tw: 0.13, axles: [-1.45, 1.57], parts: parts(
      full('p', -2.72, 1.0, 0.99, 0.3, 0.92), full('p', 1.0, 2.62, 0.99, 0.3, 0.9), full('k', 2.62, 2.65, 0.92, 0.5, 0.84),
      sym('hl', 2.65, 2.67, 0.55, 0.92, 0.66, 0.82), full('c', 2.62, 2.74, 0.97, 0.32, 0.48), full('c', -2.8, -2.72, 0.97, 0.32, 0.48),
      sym('c', -2.6, 2.5, 0.99, 1.0, 0.62, 0.65),
      full('g', -0.9, 0.55, 0.9, 0.92, 1.36), full('r', -0.85, 0.35, 0.9, 1.36, 1.42), full('g', -1.5, -0.9, 0.88, 0.92, 1.18),
      sym('tl', -2.74, -2.72, 0.3, 0.9, 0.6, 0.76))},
    ix: {dash: '#1c2430', trim: '#2a3340', hoodY: 0.6, long: true, wheel: 4, cluster: 'box'}
  }),
  caprice85: rosterCar('caprice85', {
    fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
    short: 'Caprice Classic', year: 1985, drive: 'rear', mass: 1650, r: 0.35, fd: 2.73, gears: [2.85, 2.02, 1.35, 1.0], rev: 2.85, gate: 'p4',
    hp: 150, hpRpm: 4000, peakTq: 325, tqPeak: 2400, idle: 600, redline: 4800, gaugeMax: 6000, wb: 2.95, front: 0.55, cyl: 8, inertia: 2.8,
    grip: [0.81, 0.81], eyeH: 1.15, eyeHor: 0.45, paint: '#7a1f24', lowFrac: 0.75, idleTq: 0.4, dragMul: 1.15,
    engine: '305 V8: 150 hp at 4,000 rpm, 325 Nm at 2,400 rpm', note: 'A 200-4R automatic, as they all were by then. A floor four-speed swap is possible',
    blurb: 'A 1985 Caprice Classic: the box. Landau vinyl roof, a lazy 305 and a ride like a waterbed. Every cop and cab company had one.',
    shape: {track: 0.79, tw: 0.13, axles: [-1.4, 1.55], parts: parts(
      full('p', -2.7, 1.0, 0.95, 0.3, 0.9), full('p', 1.0, 2.66, 0.95, 0.3, 0.92), full('k', 2.66, 2.68, 0.9, 0.5, 0.82),
      sym('hl', 2.68, 2.7, 0.48, 0.9, 0.62, 0.8), full('c', 2.66, 2.76, 0.95, 0.32, 0.5), full('c', -2.78, -2.7, 0.95, 0.32, 0.5),
      sym('c', -2.6, 2.6, 0.95, 0.96, 0.58, 0.6),
      full('g', -0.95, 0.6, 0.88, 0.9, 1.38), full('rk', -0.9, 0.4, 0.88, 1.38, 1.44), full('g', -1.5, -0.95, 0.86, 0.9, 1.2),
      full('p', -2.7, -1.5, 0.95, 0.9, 0.95), sym('tl', -2.72, -2.7, 0.35, 0.92, 0.58, 0.78))},
    ix: {dash: '#3a2a26', trim: '#4a3530', hoodY: 0.6, long: true, wheel: 4, cluster: 'box', upright: true}
  }),
  caprice94: rosterCar('caprice94', {
    short: 'Caprice 9C1', year: 1994, drive: 'rear', mass: 1900, r: 0.34, fd: 3.08, gears: [2.97, 2.07, 1.43, 1.0, 0.8, 0.62], rev: 3.28, gate: 'l6',
    hp: 260, hpRpm: 5000, peakTq: 447, tqPeak: 3200, idle: 600, redline: 5500, gaugeMax: 6000, wb: 2.94, front: 0.56, cyl: 8, inertia: 3,
    grip: [0.925, 0.925], eyeH: 1.12, eyeHor: 0.45, paint: '#151517', lowFrac: 0.74, idleTq: 0.35, dragMul: 1.05,
    engine: 'LT1 5.7 V8: 260 hp at 5,000 rpm, 447 Nm at 3,200 rpm', note: 'A retired police car with the 4L60E automatic. GM never sold one with a stick; a T56 swap fixes that',
    blurb: 'A 1994 Caprice 9C1: the police package, the Corvette-derived LT1, a 150 mph speedo and the whale-shaped body.',
    shape: {track: 0.8, tw: 0.13, axles: [-1.4, 1.54], parts: parts(
      full('p', -2.7, 0.8, 0.98, 0.3, 0.9), full('p', 0.8, 1.8, 0.98, 0.3, 0.86), full('p', 1.8, 2.45, 0.96, 0.3, 0.78), full('p', 2.45, 2.7, 0.9, 0.3, 0.66),
      sym('hl', 2.6, 2.7, 0.5, 0.86, 0.56, 0.66), full('k', 2.66, 2.71, 0.48, 0.5, 0.64), full('k', -2.72, 2.72, 0.985, 0.3, 0.42),
      full('g', -1.0, 0.8, 0.9, 0.9, 1.4), full('r', -0.9, 0.4, 0.9, 1.4, 1.46), full('g', -1.7, -1.0, 0.88, 0.9, 1.2),
      full('p', -2.7, -1.7, 0.98, 0.9, 0.96), sym('tl', -2.72, -2.7, 0.3, 0.92, 0.62, 0.76))},
    ix: {dash: '#1c1c1e', trim: '#26262a', hoodY: 0.62, long: true, wheel: 4, cluster: 'box'}
  }),
  // Pontiac Grand Am, five generations: the 1973 colonnade coupe, the downsized 1978-80, the N-body 2.0 turbo,
  // the 1992-98 Quad 4 and the 1999-2005 last of the line
  grandam73: rosterCar('grandam73', {
    fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
    short: 'Grand Am 400', year: 1973, drive: 'rear', mass: 1750, r: 0.35, fd: 3.42, gears: [2.52, 1.88, 1.46, 1.0], rev: 2.59, gate: 'p4',
    hp: 230, hpRpm: 4400, peakTq: 441, tqPeak: 3200, idle: 650, redline: 5200, gaugeMax: 6000, wb: 2.84, front: 0.57, cyl: 8, inertia: 3,
    grip: [0.82, 0.82], eyeH: 1.1, eyeHor: 0.45, paint: '#b8862a', lowFrac: 0.72, idleTq: 0.35, dragMul: 1.1,
    engine: 'Pontiac 400 V8: 230 hp at 4,400 rpm, 441 Nm at 3,200 rpm', note: 'Pontiac\'s answer to the BMW 2002, if the 2002 weighed 1,750 kg',
    blurb: 'A 1973 Grand Am: the colonnade coupe with the rubber Endura nose, a Pontiac 400 and a four-speed. Grand American, apparently.',
    shape: {track: 0.79, tw: 0.13, axles: [-1.3, 1.54], parts: parts(
      full('p', -2.65, 0.9, 0.97, 0.3, 0.9), full('p', 0.9, 2.4, 0.97, 0.3, 0.88), full('p', 2.4, 2.65, 0.92, 0.32, 0.8),
      sym('k', 2.64, 2.66, 0.08, 0.32, 0.46, 0.72), sym('hl', 2.63, 2.65, 0.45, 0.85, 0.58, 0.72), full('c', -2.72, -2.65, 0.95, 0.32, 0.48),
      sym('k', 1.2, 2.2, 0.15, 0.3, 0.88, 0.89),
      full('g', -0.8, 0.75, 0.9, 0.9, 1.32), full('r', -0.75, 0.4, 0.9, 1.32, 1.38), full('g', -1.6, -0.8, 0.88, 0.9, 1.1),
      full('p', -2.65, -1.6, 0.97, 0.9, 0.94), sym('tl', -2.67, -2.65, 0.3, 0.9, 0.6, 0.74))},
    ix: {dash: '#1d1a17', trim: '#2c2620', hoodY: 0.6, long: true, wheel: 4, cluster: 'box'}
  }),
  grandam79: rosterCar('grandam79', {
    fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
    short: 'Grand Am 301', year: 1979, drive: 'rear', mass: 1500, r: 0.34, fd: 3.08, gears: [3.11, 2.2, 1.47, 1.0], rev: 3.11, gate: 'p4',
    hp: 140, hpRpm: 3600, peakTq: 319, tqPeak: 2000, idle: 650, redline: 4800, gaugeMax: 6000, wb: 2.74, front: 0.56, cyl: 8, inertia: 3,
    grip: [0.83, 0.83], eyeH: 1.08, eyeHor: 0.45, paint: '#5e6a73', lowFrac: 0.78, idleTq: 0.4,
    engine: 'Pontiac 301 V8: 140 hp at 3,600 rpm, 319 Nm at 2,000 rpm', note: 'Malaise era. All the torque is down low and it is gone by 4,000',
    blurb: 'A 1979 Grand Am coupe: downsized, two-tone, a soft nose and the thrifty 301 V8 with a four-speed.',
    shape: {track: 0.77, tw: 0.12, axles: [-1.27, 1.47], parts: parts(
      full('p', -2.5, 1.0, 0.92, 0.3, 0.88), full('p', 1.0, 2.35, 0.92, 0.3, 0.86), full('p', 2.35, 2.5, 0.88, 0.32, 0.78),
      sym('k', 2.49, 2.51, 0.08, 0.35, 0.48, 0.72), sym('hl', 2.49, 2.51, 0.45, 0.85, 0.6, 0.74), full('k', -2.52, 2.52, 0.925, 0.3, 0.5),
      full('g', -0.8, 0.7, 0.88, 0.88, 1.32), full('r', -0.75, 0.45, 0.88, 1.32, 1.38), full('g', -1.4, -0.8, 0.86, 0.88, 1.1),
      full('p', -2.5, -1.4, 0.92, 0.88, 0.93), sym('tl', -2.52, -2.5, 0.25, 0.88, 0.6, 0.76))},
    ix: {dash: '#1d1d20', trim: '#2a2a2e', hoodY: 0.61, long: true, wheel: 4, cluster: 'box'}
  }),
  grandam87: rosterCar('grandam87', {
    short: 'Grand Am Turbo', year: 1987, drive: 'front', mass: 1200, r: 0.3, fd: 3.61, gears: [3.5, 2.05, 1.38, 0.94, 0.72], rev: 3.41,
    hp: 165, hpRpm: 5600, peakTq: 237, tqPeak: 4000, idle: 800, redline: 6000, gaugeMax: 7000, wb: 2.62, front: 0.62, cyl: 4, inertia: 4,
    grip: [0.95, 0.95], eyeH: 1.05, eyeHor: 0.44, paint: '#9b1c22', frontDriveShare: 0.5, lowFrac: 0.6,
    stockTurbo: true, boostPsi: 9, spoolLo: 2200, spoolHi: 3400, offBoost: 0.65,
    engine: '2.0 turbo four: 165 hp at 5,600 rpm, 237 Nm at 4,000 rpm', note: 'Lag, then a shove and a fistful of torque steer',
    blurb: 'A 1987 Grand Am SE Turbo: body cladding, composite headlamps, a digital-looking dash and a turbocharged 2.0 with a Getrag five-speed.',
    shape: {track: 0.74, tw: 0.11, axles: [-1.12, 1.5], parts: parts(
      full('p', -2.25, 1.2, 0.86, 0.3, 0.84), full('p', 1.2, 2.05, 0.86, 0.3, 0.78), full('p', 2.05, 2.25, 0.84, 0.3, 0.68),
      sym('hl', 2.23, 2.25, 0.4, 0.8, 0.55, 0.65), full('k', 2.23, 2.25, 0.38, 0.55, 0.62), full('k', -2.27, 2.27, 0.865, 0.3, 0.46),
      full('g', -0.75, 0.9, 0.82, 0.84, 1.3), full('r', -0.7, 0.65, 0.82, 1.3, 1.35), full('g', -1.4, -0.75, 0.8, 0.84, 1.08),
      full('p', -2.25, -1.4, 0.86, 0.84, 0.9), full('s', -2.22, -2.02, 0.82, 0.9, 0.95), full('tl', -2.27, -2.25, 0.84, 0.62, 0.76))},
    ix: {dash: '#151517', trim: '#222226', hoodY: 0.64, wheel: 4, cluster: 'pod', wrap: true}
  }),
  grandam93: rosterCar('grandam93', {
    short: 'Grand Am GT', year: 1993, drive: 'front', mass: 1260, r: 0.31, fd: 3.94, gears: [3.58, 2.02, 1.35, 0.98, 0.69], rev: 3.31,
    hp: 175, hpRpm: 6200, peakTq: 217, tqPeak: 5200, idle: 800, redline: 7000, gaugeMax: 8000, wb: 2.63, front: 0.63, cyl: 4, inertia: 4.5,
    grip: [0.95, 0.95], eyeH: 1.05, eyeHor: 0.44, paint: '#1f5a3a', frontDriveShare: 0.5, lowFrac: 0.6,
    engine: 'Quad 4 2.3 HO: 175 hp at 6,200 rpm, 217 Nm at 5,200 rpm', note: 'The buzzy Quad 4 wants every rev. Loud, crude and quick',
    blurb: 'A 1993 Grand Am GT coupe: ribbed cladding, a wing, and the high-output Quad 4 twin cam that sounds like a sewing machine at 7,000.',
    shape: {track: 0.75, tw: 0.11, axles: [-1.15, 1.48], parts: parts(
      full('p', -2.35, 1.1, 0.87, 0.3, 0.84), full('p', 1.1, 2.1, 0.87, 0.3, 0.8), full('p', 2.1, 2.35, 0.84, 0.3, 0.68),
      sym('hl', 2.3, 2.33, 0.45, 0.8, 0.56, 0.66), full('k', 2.33, 2.36, 0.4, 0.4, 0.52), full('k', -2.37, 2.37, 0.875, 0.3, 0.48),
      sym('k', -2.0, 2.0, 0.875, 0.88, 0.5, 0.52),
      full('g', -0.85, 0.85, 0.83, 0.84, 1.33), full('r', -0.8, 0.6, 0.83, 1.33, 1.38), full('g', -1.5, -0.85, 0.8, 0.84, 1.1),
      full('p', -2.35, -1.5, 0.87, 0.84, 0.9), full('s', -2.32, -2.05, 0.82, 0.95, 1.0), full('tl', -2.37, -2.35, 0.85, 0.62, 0.76))},
    ix: {dash: '#18181b', trim: '#25252a', hoodY: 0.64, wheel: 4, cluster: 'pod'}
  }),
  grandam01: rosterCar('grandam01', {
    short: 'Grand Am SE', year: 2001, drive: 'front', mass: 1350, r: 0.31, fd: 3.94, gears: [3.58, 2.02, 1.35, 0.98, 0.69], rev: 3.31,
    hp: 150, hpRpm: 5600, peakTq: 210, tqPeak: 4400, idle: 750, redline: 6500, gaugeMax: 7000, wb: 2.72, front: 0.62, cyl: 4, inertia: 4,
    grip: [0.95, 0.95], eyeH: 1.05, eyeHor: 0.44, paint: '#6a6e74', frontDriveShare: 0.5, lowFrac: 0.65,
    engine: '2.4 Twin Cam: 150 hp at 5,600 rpm, 210 Nm at 4,400 rpm', note: 'The last Grand Am. Cladding, a big wing and a five-speed',
    blurb: 'A 2001 Grand Am SE coupe: the most Pontiac Pontiac, all ribs and cladding, with the 2.4 Twin Cam and a rare manual.',
    shape: {track: 0.76, tw: 0.11, axles: [-1.2, 1.52], parts: parts(
      full('p', -2.37, 1.1, 0.88, 0.3, 0.85), full('p', 1.1, 2.1, 0.88, 0.3, 0.8), full('p', 2.1, 2.37, 0.85, 0.3, 0.66),
      sym('hl', 2.28, 2.36, 0.45, 0.82, 0.58, 0.68), sym('k', 2.35, 2.38, 0.08, 0.35, 0.44, 0.6), full('k', -2.39, 2.39, 0.885, 0.3, 0.5),
      sym('k', -2.1, 2.1, 0.885, 0.89, 0.52, 0.54), sym('k', -2.1, 2.1, 0.885, 0.89, 0.57, 0.59),
      full('g', -0.85, 0.9, 0.84, 0.85, 1.34), full('r', -0.8, 0.6, 0.84, 1.34, 1.39), full('g', -1.55, -0.85, 0.82, 0.85, 1.1),
      full('p', -2.37, -1.55, 0.88, 0.85, 0.92), full('s', -2.34, -2.05, 0.84, 0.97, 1.03), full('tl', -2.39, -2.37, 0.86, 0.62, 0.78))},
    ix: {dash: '#1a1a1d', trim: '#28282d', hoodY: 0.64, wheel: 4, cluster: 'pod', wrap: true}
  }),
  // The first Honda Insight: aluminum, teardrop, rear wheel skirts, a 1.0 three and the IMA electric motor between
  // the engine and the transmission. See HYBRID below for how the motor, battery and auto-stop work.
  insight00: rosterCar('insight00', {
    short: 'Insight', year: 2000, drive: 'front', mass: 850, r: 0.29, fd: 3.21, gears: [3.461, 1.75, 1.096, 0.857, 0.71], rev: 3.0,
    hp: 67, hpRpm: 5700, peakTq: 89, tqPeak: 4800, idle: 800, redline: 6000, gaugeMax: 7000, wb: 2.4, front: 0.6, cyl: 3, inertia: 5,
    grip: [0.85, 0.85], eyeH: 1.05, eyeHor: 0.44, paint: '#b9bcc0', frontDriveShare: 0.5, lowFrac: 0.62, dragMul: 0.6,
    hybrid: {motorNm: 49, kW: 10, cap: 600000}, eff: 0.32,   // a lean-burn engine: about the most frugal gas engine of its day
    engine: 'ECA 1.0 three, 67 hp, plus a 10 kW IMA motor: 73 hp and up to 123 Nm together', note: 'A hybrid with a clutch. The motor helps you pull away and charges as you slow',
    blurb: 'A 2000 Honda Insight: the first hybrid sold in America. Aluminum, 850 kg, skirts over the back wheels, 70 mpg, and a five-speed manual.',
    shape: {track: 0.7, tw: 0.1, axles: [-1.2, 1.2], parts: parts(
      full('p', -1.95, 0.9, 0.84, 0.3, 0.82), full('p', 0.9, 1.6, 0.84, 0.3, 0.76), full('p', 1.6, 1.97, 0.8, 0.3, 0.66),
      sym('hlt', 1.6, 1.9, 0.45, 0.78, 0.66, 0.68), full('k', 1.95, 1.99, 0.5, 0.34, 0.46),
      sym('p', -1.55, -0.85, 0.84, 0.86, 0.3, 0.62),
      full('g', -0.8, 0.85, 0.8, 0.82, 1.32), full('r', -0.75, 0.35, 0.8, 1.32, 1.36), full('g', -1.6, -0.8, 0.78, 0.82, 1.12),
      full('p', -1.95, -1.6, 0.84, 0.82, 0.95), full('g', -1.97, -1.95, 0.6, 0.78, 0.95), sym('tl', -1.97, -1.95, 0.45, 0.82, 0.62, 0.78))},
    ix: {dash: '#1b1c20', trim: '#2a2c32', hoodY: 0.645, wheel: 3, cluster: 'pod', wrap: true, digital: 'insight'}
  }),
  // The 1991 Celica All-Trac Turbo (GT-Four, ST185): the 3S-GTE turbo and full-time all-wheel drive with a 50/50
  // viscous center diff, in the wide-bodied liftback with fixed lamps, hood vents and a rear spoiler
  alltrac91: rosterCar('alltrac91', {
    short: 'Celica All-Trac', year: 1991, drive: 'awd', awdFront: 0.5, mass: 1490, r: 0.31, fd: 4.285, gears: [3.285, 1.894, 1.275, 0.951, 0.756], rev: 3.545,
    hp: 200, hpRpm: 6000, peakTq: 271, tqPeak: 3200, idle: 800, redline: 7000, gaugeMax: 8000, wb: 2.525, front: 0.6, cyl: 4, inertia: 5,
    grip: [0.975, 0.975], eyeH: 1.03, paint: '#a3171c', lowFrac: 0.7,
    stockTurbo: true, boostPsi: 11, spoolLo: 2600, spoolHi: 3800, offBoost: 0.6, bovStock: true,
    engine: '3S-GTE 2.0 turbo: 200 hp at 6,000 rpm, 271 Nm at 3,200 rpm', note: 'All-wheel drive and a turbo. Grip everywhere, lag in first',
    blurb: 'A 1991 Celica All-Trac Turbo: the rally homologation Celica, wide arches, a turbo four and all four wheels driven.',
    shape: {track: 0.74, tw: 0.11, axles: [-1.2, 1.32], parts: parts(
      full('p', -2.2, 1.0, 0.86, 0.3, 0.84), full('p', 1.0, 1.85, 0.86, 0.3, 0.8), nose(1.85, 2.2, 0.84, 0.3, 0.7),
      sym('p', 0.95, 1.7, 0.86, 0.9, 0.3, 0.62), sym('p', -1.6, -0.8, 0.86, 0.9, 0.3, 0.62),          // the wide arches
      sym('k', 1.25, 1.55, 0.15, 0.4, 0.8, 0.83),                                                      // hood vents
      sym('hl', 2.16, 2.24, 0.45, 0.8, 0.56, 0.66), full('k', 2.18, 2.24, 0.82, 0.3, 0.44),
      full('g', -0.85, 0.85, 0.8, 0.84, 1.28), full('r', -0.8, 0.55, 0.8, 1.28, 1.33), full('g', -1.75, -0.85, 0.78, 0.84, 1.12), full('g', -2.0, -1.75, 0.76, 0.84, 0.95),
      full('s', -2.15, -1.9, 0.82, 0.98, 1.03), full('k', -2.24, -2.17, 0.82, 0.3, 0.46), sym('tl', -2.22, -2.2, 0.2, 0.84, 0.66, 0.8))},
    ix: {dash: '#1e1e21', trim: '#28282c', hoodY: 0.655, wheel: 4, cluster: 'pod'}
  }),
  // Subaru: the BRAT, the little Justy and the GC8 Impreza WRX, all with power to all four wheels
  // The 1985 BRAT GL: a car-based pickup with the EA81 flat four, a four-speed and part-time 4WD (taken as all-wheel
  // drive), and its famous rear-facing jump seats bolted into the bed
  brat85: rosterCar('brat85', {
    fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
    short: 'BRAT', year: 1985, drive: 'awd', awdFront: 0.5, mass: 1000, r: 0.3, fd: 3.889, gears: [3.636, 1.95, 1.267, 0.875], rev: 3.67, gate: 'p4',
    hp: 61, hpRpm: 4800, peakTq: 114, tqPeak: 2800, idle: 750, redline: 5800, gaugeMax: 7000, wb: 2.46, front: 0.58, cyl: 4, inertia: 3.5,   // tuned down from 73 hp / 137 Nm: the game runs a little quick, and a real BRAT is slow
    grip: [0.805, 0.805], eyeH: 1.1, eyeHor: 0.45, paint: '#a8823e', lowFrac: 0.72, cgH: 0.55, dragMul: 1.15,
    engine: 'EA81 1.8 flat four: 73 hp at 4,800 rpm, 137 Nm at 2,800 rpm', note: 'Four-wheel drive and seats in the bed. Slow, unstoppable, happy in the dirt',
    blurb: 'A 1985 Subaru BRAT: half car, half pickup, with two plastic seats bolted in the bed facing backwards.',
    shape: {track: 0.68, tw: 0.1, axles: [-1.25, 1.21], parts: parts(
      full('p', 1.0, 1.8, 0.8, 0.38, 0.86), nose(1.8, 2.2, 0.8, 0.38, 0.86), full('k', 2.2, 2.26, 0.45, 0.55, 0.8), sym('hl', 2.2, 2.26, 0.47, 0.75, 0.6, 0.78),
      full('c', 2.18, 2.32, 0.82, 0.38, 0.52),
      full('p', -0.2, 1.0, 0.8, 0.38, 0.92), full('g', 0.7, 1.0, 0.76, 0.92, 1.15), full('g', -0.15, 0.7, 0.76, 0.92, 1.38),
      sym('p', -0.2, -0.08, 0.76, 0.8, 0.92, 1.38), full('r', -0.2, 0.62, 0.77, 1.38, 1.42),
      full('bf', -2.25, -0.25, 0.8, 0.38, 0.62),
      sym('p', -2.25, -0.25, 0.7, 0.8, 0.62, 0.92), full('p', -0.32, -0.25, 0.7, 0.62, 0.92), full('p', -2.25, -2.18, 0.7, 0.62, 0.92),
      sym('k', -0.85, -0.42, 0.12, 0.55, 0.62, 0.78), sym('k', -0.42, -0.32, 0.12, 0.55, 0.78, 1.15),   // the jump seats, facing back
      sym('tl', -2.28, -2.24, 0.5, 0.8, 0.6, 0.82), full('c', -2.36, -2.22, 0.82, 0.38, 0.5))},
    ix: {dash: '#2a2420', trim: '#3a3028', hoodY: 0.64, wheel: 4, cluster: 'box'}
  }),
  // The 1990 Justy GL 4WD: a 1.2 three-cylinder in a tiny tall hatch, with push-button four-wheel drive
  justy90: rosterCar('justy90', {
    short: 'Justy', year: 1990, drive: 'awd', awdFront: 0.6, mass: 820, r: 0.27, fd: 4.437, gears: [3.071, 1.947, 1.379, 1.03, 0.825], rev: 3.416,
    hp: 58, hpRpm: 5600, peakTq: 77, tqPeak: 2800, idle: 850, redline: 6200, gaugeMax: 7000, wb: 2.29, front: 0.62, cyl: 3, inertia: 5,   // tuned down from 73 hp / 96 Nm, as the BRAT
    grip: [0.81, 0.81], eyeH: 1.08, eyeHor: 0.44, paint: '#7c8a99', lowFrac: 0.68, dragMul: 1.05,
    engine: 'EF12 1.2 three: 73 hp at 5,600 rpm, 96 Nm at 2,800 rpm', note: 'A tiny three-cylinder with four-wheel drive. Slow, but nothing gets it stuck',
    blurb: 'A 1990 Subaru Justy 4WD: a three-cylinder shoebox with four driven wheels. It goes anywhere, eventually.',
    shape: {track: 0.66, tw: 0.09, axles: [-1.1, 1.19], parts: parts(
      full('p', -1.77, 1.0, 0.77, 0.3, 0.86), full('p', 1.0, 1.6, 0.77, 0.3, 0.78), nose(1.6, 1.77, 0.75, 0.3, 0.7, 0.38),
      sym('hl', 1.77, 1.8, 0.4, 0.72, 0.55, 0.68), full('k', 1.77, 1.8, 0.38, 0.55, 0.68), full('k', 1.75, 1.84, 0.77, 0.3, 0.44),
      full('g', -1.45, 0.85, 0.74, 0.86, 1.36), full('r', -1.45, 0.65, 0.74, 1.36, 1.42), full('p', -1.77, -1.45, 0.77, 0.86, 0.98),
      full('g', -1.72, -1.45, 0.72, 0.98, 1.3), full('k', -1.84, -1.75, 0.77, 0.3, 0.44), sym('tl', -1.79, -1.77, 0.45, 0.76, 0.6, 0.82))},
    ix: {dash: '#1f1f22', trim: '#2a2a2e', hoodY: 0.655, wheel: 4, cluster: 'box'}
  }),
  // The 1999 Impreza WRX (GC8, Japan's Version V): the EJ20 turbo flat four, 280 PS, all-wheel drive, the hood scoop
  // and the big wing, in WR blue
  wrx99: rosterCar('wrx99', {
    short: 'Impreza WRX', year: 1999, drive: 'awd', awdFront: 0.5, mass: 1260, r: 0.31, fd: 3.9, gears: [3.454, 2.062, 1.448, 1.088, 0.825], rev: 3.333,
    hp: 276, hpRpm: 6500, peakTq: 338, tqPeak: 4000, idle: 850, redline: 7500, gaugeMax: 9000, wb: 2.52, front: 0.6, cyl: 4, inertia: 5,
    grip: [1, 1], eyeH: 1.05, paint: '#1f3f91', lowFrac: 0.66,
    stockTurbo: true, boostPsi: 15, spoolLo: 2800, spoolHi: 4000, offBoost: 0.55, bovStock: true,
    engine: 'EJ20 2.0 turbo flat four: 276 hp at 6,500 rpm, 338 Nm at 4,000 rpm', note: 'The rally car for the road. Boxer burble, turbo rush, grip for days',
    blurb: 'A 1999 Subaru Impreza WRX: the EJ20 turbo boxer, all-wheel drive and that unmistakable burble.',
    shape: {track: 0.73, tw: 0.11, axles: [-1.22, 1.3], parts: parts(
      full('p', -2.17, 1.0, 0.845, 0.3, 0.82), full('p', 1.0, 1.95, 0.845, 0.3, 0.78), nose(1.95, 2.15, 0.82, 0.3, 0.7, 0.5),
      full('p', 1.15, 1.5, 0.28, 0.78, 0.86), full('k', 1.48, 1.52, 0.24, 0.8, 0.85),                      // the hood scoop
      sym('hl', 2.15, 2.21, 0.5, 0.8, 0.56, 0.68), full('k', 2.15, 2.21, 0.4, 0.58, 0.68), sym('hlt', 2.17, 2.22, 0.55, 0.72, 0.38, 0.44),
      full('k', 2.12, 2.22, 0.8, 0.3, 0.34),
      full('g', -1.0, 0.85, 0.8, 0.82, 1.36), full('r', -0.8, 0.5, 0.8, 1.36, 1.405), full('p', -2.17, -1.0, 0.845, 0.82, 0.9), full('g', -1.4, -1.0, 0.78, 0.9, 1.15),
      sym('k', -2.0, -1.9, 0.5, 0.6, 0.9, 1.05), full('s', -2.15, -1.85, 0.8, 1.05, 1.09),               // the wing
      sym('tl', -2.19, -2.17, 0.4, 0.84, 0.62, 0.8), full('k', -2.2, -2.12, 0.82, 0.3, 0.42))},
    ix: {dash: '#1b1b1e', trim: '#26262a', hoodY: 0.655, wheel: 3, cluster: 'pod'}
  }),
  // The 1999 Subaru Impreza WRC99: the works World Rally Car, on the GC8's two-door coupe. The EJ20 turbo boxer breathing
  // through the rules' 34 mm restrictor (300 hp at 5,500 rpm, 470 Nm at 4,000) with anti-lag, the first paddle-shifted
  // six-speed in the championship (electro-hydraulic: no clutch pedal once moving, one gear at a time; autoClutch and
  // sequential, the clutch opening for 0.07 s a shift), active differentials sharing the drive about 45/55, 1,230 kg (the
  // rules' minimum), 4.34 m long, 1.77 wide over the arches, 1.39 high, 2.52 m between the axles, 1.51 m track, on
  // tarmac tires and long-travel suspension. In a rally livery of our own (made-up shapes, no real team's colors or names).
  // The ratios are a tarmac set of our own (top about 128 mph)
  wrc99: rosterCar('wrc99', {
    short: 'Impreza WRC99', year: 1999, drive: 'awd', awdFront: 0.45, mass: 1230, r: 0.32, fd: 4.3, gears: [2.92, 2.11, 1.67, 1.36, 1.14, 0.98], rev: 3.0, gate: 'seq6',
    hp: 300, hpRpm: 5500, peakTq: 470, tqPeak: 4000, idle: 1100, redline: 7200, gaugeMax: 9000, wb: 2.52, front: 0.58, cyl: 4, inertia: 3.5,
    grip: [1.12, 1.22], eyeH: 1.0, paint: '#1f3f91', lowFrac: 0.6, cgH: 0.44, dragMul: 1.15, travel: [0.2, 0.26], offGrip: 0.86, offDrag: 0.35,
    autoClutch: true, shiftTime: 0.07, sequential: true,
    stockTurbo: true, boostPsi: 22, spoolLo: 2600, spoolHi: 3600, offBoost: 0.55, antiLag: 0.8,
    engine: 'EJ20 2.0 turbo flat four through a 34 mm restrictor, with anti-lag: 300 hp at 5,500 rpm, 470 Nm at 4,000 rpm', note: 'A works rally car. Paddle-shifted six-speed, one gear at a time, no clutch pedal once moving; anti-lag keeps the turbo spinning',
    blurb: 'The 1999 Subaru Impreza WRC99, a works World Rally Car on the two-door coupe: the restricted EJ20 turbo boxer with anti-lag, 300 hp and 470 Nm, a paddle-shifted sequential six-speed, active all-wheel drive, 1,230 kg, wide arches, the big wing, gold wheels and a livery of our own.',
    // Its real size: 4.34 m long, 1.77 wide over the arches (1.69 at the doors), 1.39 high, axles 2.52 m apart, 1.51 m track,
    // wide tarmac tires on gold wheels
    shape: {track: 0.755, tw: 0.13, hub: '#c9a227', axles: [-1.26, 1.26], parts: parts(
      // The face: the bumper (a middle and two corners), its black lip, the big intake with a bar across it, the fog
      // lamps and amber corner lamps; above it the nose with the large headlamps, the narrow grille and the badge
      nose(2.1, 2.19, 0.8, 0.2, 0.52, 0.42), full('k', 2.1, 2.24, 0.84, 0.15, 0.2),                         // the splitter
      full('k', 2.19, 2.2, 0.42, 0.26, 0.44), full('p', 2.195, 2.205, 0.42, 0.34, 0.36),
      sym('hlt', 2.18, 2.2, 0.5, 0.7, 0.29, 0.39), sym('am', 2.17, 2.196, 0.6, 0.78, 0.44, 0.5),
      nose(1.64, 2.1, 0.845, 0.22, 0.66, 0.4),
      sym('hl', 2.05, 2.112, 0.4, 0.8, 0.53, 0.65), full('k', 2.08, 2.115, 0.38, 0.54, 0.64), full('c', 2.115, 2.12, 0.08, 0.57, 0.61),
      // The hood over the front wheels, stepping up to the black cowl, the arches left open; the STI scoop on top
      full('p', 1.3, 1.64, 0.845, 0.56, 0.73), full('p', 0.88, 1.3, 0.845, 0.56, 0.79), full('k', 0.88, 0.98, 0.78, 0.79, 0.85),
      // The wide arches: a flare round each wheel standing out to 1.77 m
      sym('p', 0.88, 1.64, 0.845, 0.885, 0.55, 0.62), sym('p', 1.6, 1.64, 0.845, 0.885, 0.24, 0.55), sym('p', 0.88, 0.92, 0.845, 0.885, 0.24, 0.55),
      full('k', 0.9, 1.62, 0.6, 0.2, 0.56),                                                                 // the wheel wells
      full('p', 1.12, 1.55, 0.34, 0.73, 0.86), full('k', 1.55, 1.56, 0.3, 0.79, 0.85),                      // the hood scoop
      sym('k', 1.36, 1.56, 0.44, 0.68, 0.73, 0.736),                                                         // hood louvers
      // The long coupe doors and the sills, the rear quarters over their flares, the trunk and the tail
      full('p', -0.9, 0.88, 0.845, 0.22, 0.9), sym('p', -0.9, 0.88, 0.845, 0.87, 0.2, 0.28),
      full('p', -1.64, -0.9, 0.845, 0.56, 0.9), full('k', -1.62, -0.9, 0.6, 0.2, 0.56),
      sym('p', -1.64, -0.88, 0.845, 0.885, 0.55, 0.62), sym('p', -0.92, -0.88, 0.845, 0.885, 0.24, 0.55), sym('p', -1.64, -1.6, 0.845, 0.885, 0.24, 0.55),
      full('p', -2.06, -1.64, 0.83, 0.24, 0.9), full('p', -2.06, -1.5, 0.78, 0.9, 0.925),                  // the tail narrows a little
      full('p', -2.13, -2.06, 0.8, 0.22, 0.5), full('k', -2.15, -2.04, 0.76, 0.19, 0.23),
      sym('tl', -2.08, -2.06, 0.42, 0.83, 0.68, 0.84), sym('tl', -2.04, -1.94, 0.83, 0.836, 0.7, 0.82), full('tr', -2.07, -2.06, 0.42, 0.7, 0.82),
      full('w', -2.135, -2.13, 0.17, 0.3, 0.42), [['c', -2.19, -2.11, -0.62, -0.48, 0.24, 0.32]],
      // The big WRC wing on its stands, as wide as the body, with tall end plates
      sym('s', -1.98, -1.9, 0.5, 0.58, 0.925, 1.1), full('s', -2.1, -1.8, 0.8, 1.1, 1.14), sym('s', -2.1, -1.82, 0.78, 0.82, 1.0, 1.18),
      // Mirrors and the door handle, well back on the long door
      sym('k', 0.66, 0.8, 0.845, 0.98, 0.9, 1.0), sym('ks', -0.52, -0.4, 0.845, 0.853, 0.84, 0.87),
      // The greenhouse, narrower than the body: the windshield raked in steps, the frameless side glass, the roof, then the
      // sloping rear window between the sail panels
      full('g', -1.0, 0.95, 0.79, 0.9, 1.05), full('g', -1.0, 0.62, 0.76, 1.05, 1.2), full('g', -1.0, 0.28, 0.72, 1.2, 1.33),
      full('r', -1.05, 0.0, 0.68, 1.33, 1.39),
      // The coupe's thin black B-pillar between the door glass and the quarter window, following the glass's steps
      sym('rk', -0.6, -0.54, 0.785, 0.795, 0.9, 1.05), sym('rk', -0.6, -0.54, 0.755, 0.765, 1.05, 1.2), sym('rk', -0.6, -0.54, 0.715, 0.725, 1.2, 1.33),
      // The roof vent feeding the cabin, its mouth facing forward
      full('r', -0.12, 0.15, 0.16, 1.39, 1.43), full('rk', 0.15, 0.16, 0.13, 1.395, 1.425),
      full('g', -1.25, -1.0, 0.66, 0.9, 1.26), full('g', -1.5, -1.25, 0.63, 0.9, 1.07),
      sym('r', -1.25, -1.0, 0.66, 0.76, 0.9, 1.26), sym('r', -1.5, -1.25, 0.63, 0.78, 0.9, 1.07),
      // The livery: a yellow stripe sweeping up from the front bumper along the doors and over the rear quarter, white
      // number panels on the front doors with a black 7 (each side drawn to read the right way round), red and black
      // sponsor-style blocks behind them, white blocks on the front fenders
      sym('dy', 1.64, 2.1, 0.846, 0.854, 0.32, 0.4), sym('dy', 0.2, 0.88, 0.846, 0.854, 0.3, 0.38), sym('dy', -0.3, 0.2, 0.846, 0.854, 0.36, 0.44),
      sym('dy', -0.9, -0.3, 0.846, 0.854, 0.44, 0.52), sym('dy', -1.64, -0.9, 0.846, 0.854, 0.64, 0.72), sym('dy', -2.06, -1.64, 0.831, 0.839, 0.62, 0.7),
      sym('dw', 0.18, 0.72, 0.846, 0.855, 0.54, 0.82),
      [['dn', 0.33, 0.57, 0.855, 0.862, 0.74, 0.77], ['dn', 0.47, 0.57, 0.855, 0.862, 0.69, 0.74], ['dn', 0.42, 0.52, 0.855, 0.862, 0.64, 0.69], ['dn', 0.37, 0.47, 0.855, 0.862, 0.58, 0.64]],
      [['dn', 0.33, 0.57, -0.862, -0.855, 0.74, 0.77], ['dn', 0.33, 0.43, -0.862, -0.855, 0.69, 0.74], ['dn', 0.38, 0.48, -0.862, -0.855, 0.64, 0.69], ['dn', 0.43, 0.53, -0.862, -0.855, 0.58, 0.64]],
      sym('dr', -0.8, -0.32, 0.846, 0.854, 0.74, 0.82), sym('dk', -0.8, -0.32, 0.846, 0.854, 0.64, 0.72), sym('dw', 1.3, 1.75, 0.846, 0.854, 0.63, 0.69),
      // The roof number (read from behind) and a yellow banner across the top of the rear window
      [['rd', -0.8, -0.2, -0.3, 0.3, 1.39, 1.395]],
      [['rn', -0.36, -0.29, -0.17, 0.17, 1.395, 1.4], ['rn', -0.43, -0.36, 0.05, 0.17, 1.395, 1.4], ['rn', -0.5, -0.43, -0.01, 0.11, 1.395, 1.4],
       ['rn', -0.57, -0.5, -0.07, 0.05, 1.395, 1.4], ['rn', -0.64, -0.57, -0.12, 0.0, 1.395, 1.4], ['rn', -0.71, -0.64, -0.16, -0.04, 1.395, 1.4]],
      full('db', -1.256, -1.25, 0.6, 1.17, 1.24),
      // Mud flaps behind all four wheels
      sym('mf', 0.86, 0.88, 0.6, 0.84, 0.08, 0.36), sym('mf', -1.66, -1.64, 0.6, 0.83, 0.07, 0.36))},
    ix: {dash: '#1b1b1e', trim: '#26262a', hoodY: 0.655, wheel: 3, cluster: 'pod'}
  }),
  // The 2016 WRX (the VA generation, 2015-2021): its own sedan now, no longer an Impreza by name. The FA20DIT 2.0
  // direct-injection turbo boxer with AVCS cam phasing, 268 hp and 350 Nm on a flat plateau from 2,000 rpm, a six-speed
  // manual, viscous-center all-wheel drive, 1,490 kg. Equal-length headers, so less of the old burble. A CVT was optional
  wrx16: rosterCar('wrx16', {
    short: 'WRX', year: 2016, drive: 'awd', awdFront: 0.5, mass: 1490, r: 0.32, fd: 4.111, gears: [3.454, 1.947, 1.296, 0.972, 0.78, 0.666], rev: 3.636, gate: 'l6',
    hp: 268, hpRpm: 5600, peakTq: 350, tqPeak: 2400, idle: 750, redline: 6700, gaugeMax: 8000, wb: 2.65, front: 0.6, cyl: 4, inertia: 4,
    grip: [1.085, 1.085], eyeH: 1.05, paint: '#1d4e9e', lowFrac: 0.74, cam: {kind: 'vvt', name: 'AVCS'},
    stockTurbo: true, boostPsi: 16, spoolLo: 1800, spoolHi: 2600, offBoost: 0.68, bovStock: true,   // a quick-spooling twin-scroll turbo
    engine: 'FA20DIT 2.0 direct-injection turbo flat four: 268 hp at 5,600 rpm, 350 Nm from 2,000 rpm', note: 'Modern, quick and grippy. Torque everywhere, and a sedan you can live with',
    blurb: 'A 2016 Subaru WRX: a direct-injection turbo boxer, a six-speed, all-wheel drive and the hood scoop, in a sensible four-door.',
    shape: {track: 0.77, tw: 0.12, axles: [-1.3, 1.35], parts: parts(
      full('p', -2.28, 1.05, 0.895, 0.32, 0.86), full('p', 1.05, 2.05, 0.895, 0.32, 0.82), nose(2.05, 2.32, 0.87, 0.32, 0.74, 0.45),
      full('p', 1.15, 1.55, 0.27, 0.82, 0.88), full('k', 1.53, 1.56, 0.22, 0.83, 0.87),                    // the hood scoop
      sym('hl', 2.28, 2.34, 0.48, 0.84, 0.6, 0.71), full('k', 2.32, 2.36, 0.42, 0.48, 0.68),                // swept headlamps, the hexagon grille
      full('k', 2.28, 2.36, 0.72, 0.33, 0.47), sym('hlt', 2.3, 2.35, 0.62, 0.78, 0.36, 0.42),               // the lower intake and fog lamps
      sym('k', 1.45, 1.65, 0.895, 0.905, 0.56, 0.63),                                                        // the fender vents
      full('g', -1.55, 1.0, 0.82, 0.86, 1.12), full('g', -1.15, 0.62, 0.8, 1.12, 1.4), full('r', -0.95, 0.45, 0.78, 1.4, 1.46),   // a raked greenhouse in steps
      full('g', -1.75, -1.55, 0.8, 0.86, 1.0),
      full('p', -2.28, -1.65, 0.895, 0.86, 0.98), full('s', -2.25, -2.08, 0.82, 0.98, 1.02),               // the trunk and its lip spoiler
      sym('tl', -2.3, -2.28, 0.45, 0.88, 0.76, 0.92), full('k', -2.33, -2.2, 0.86, 0.3, 0.44),
      sym('c', -2.35, -2.3, 0.2, 0.42, 0.34, 0.4))},                                                         // the quad tailpipes
    ix: {dash: '#1a1a1d', trim: '#232327', hoodY: 0.65, wheel: 3, cluster: 'pod'}
  }),
  // The 1992 SVX: Giugiaro's wedge with the window-in-a-window glass, the EG33 3.3 flat six and all-wheel drive. It was
  // only ever sold with a four-speed automatic (FACTORY_BOX); the gears here are the manual conversion's
  svx92: rosterCar('svx92', {
    short: 'SVX', year: 1992, drive: 'awd', awdFront: 0.36, mass: 1610, r: 0.31, fd: 3.7, gears: [3.454, 2.062, 1.448, 1.088, 0.825], rev: 3.333,
    hp: 230, hpRpm: 5400, peakTq: 309, tqPeak: 4400, idle: 700, redline: 6500, gaugeMax: 8000, wb: 2.61, front: 0.6, cyl: 6, inertia: 4,
    grip: [0.95, 0.95], eyeH: 1.02, paint: '#3a5f7d', lowFrac: 0.7,
    engine: 'EG33 3.3 flat six: 230 hp at 5,400 rpm, 309 Nm at 4,400 rpm', note: 'A smooth, heavy grand tourer. Automatic from the factory',
    blurb: 'A 1992 Subaru SVX: a flat six, all-wheel drive and a glass canopy with windows inside the windows.',
    shape: {track: 0.76, tw: 0.11, axles: [-1.25, 1.36], parts: parts(
      full('p', -2.3, 1.0, 0.885, 0.3, 0.8), full('p', 1.0, 2.0, 0.885, 0.3, 0.74), nose(2.0, 2.26, 0.86, 0.3, 0.64, 0.4),
      sym('hl', 2.26, 2.32, 0.4, 0.82, 0.54, 0.62), full('k', 2.26, 2.32, 0.38, 0.5, 0.6), full('k', 2.24, 2.33, 0.85, 0.3, 0.4),
      full('g', -1.2, 0.95, 0.84, 0.8, 1.26), full('r', -0.9, 0.55, 0.84, 1.26, 1.3), full('g', -1.8, -1.2, 0.82, 0.8, 1.05),
      full('p', -2.3, -1.8, 0.885, 0.8, 0.9), full('s', -2.25, -2.05, 0.8, 0.9, 0.94),
      sym('tl', -2.32, -2.3, 0.1, 0.86, 0.62, 0.76), full('k', -2.33, -2.26, 0.85, 0.3, 0.42))},
    ix: {dash: '#1c1c1f', trim: '#2a2a2e', hoodY: 0.655, wheel: 4, cluster: 'pod', wrap: true}
  }),
  // The 2011 Forester 2.5X (SH): the EJ253 flat four, symmetrical all-wheel drive, a five-speed manual (a four-speed
  // automatic was the option), tall and boxy with black cladding and roof rails
  forester11: rosterCar('forester11', {
    short: 'Forester', year: 2011, drive: 'awd', awdFront: 0.5, mass: 1480, r: 0.34, fd: 4.111, gears: [3.454, 1.947, 1.296, 0.972, 0.738], rev: 3.333,
    hp: 170, hpRpm: 6000, peakTq: 230, tqPeak: 4400, idle: 700, redline: 6500, gaugeMax: 8000, wb: 2.615, front: 0.58, cyl: 4, inertia: 4,
    grip: [0.95, 0.95], eyeH: 1.32, eyeHor: 0.46, paint: '#3e5c4a', cgH: 0.68, dragMul: 1.25, lowFrac: 0.7,
    engine: 'EJ253 2.5 flat four: 170 hp at 6,000 rpm, 230 Nm at 4,400 rpm', note: 'Tall, sure-footed and comfortable. The dirt is its home',
    blurb: 'A 2011 Subaru Forester 2.5X: boxer four, all-wheel drive, a manual transmission and room for the dog.',
    shape: {track: 0.76, tw: 0.11, axles: [-1.25, 1.365], parts: parts(
      full('p', -2.28, 1.1, 0.89, 0.42, 1.0), full('p', 1.1, 2.0, 0.89, 0.42, 0.98), nose(2.0, 2.26, 0.87, 0.42, 0.86, 0.45),
      full('k', 2.26, 2.32, 0.42, 0.62, 0.86), sym('hl', 2.26, 2.32, 0.45, 0.82, 0.74, 0.88), sym('hlt', 2.27, 2.33, 0.6, 0.78, 0.42, 0.48),
      full('k', 2.22, 2.33, 0.88, 0.34, 0.52), sym('k', -2.2, 2.2, 0.89, 0.91, 0.38, 0.5),                  // bumper and the black cladding
      full('g', -1.95, 1.0, 0.84, 1.0, 1.62), full('r', -1.95, 0.75, 0.84, 1.62, 1.68), sym('k', -1.8, 0.5, 0.55, 0.62, 1.68, 1.73),
      full('p', -2.28, -1.95, 0.89, 1.0, 1.25), full('g', -2.3, -2.28, 0.6, 1.25, 1.58),
      sym('tl', -2.31, -2.27, 0.55, 0.88, 0.95, 1.2), full('k', -2.33, -2.22, 0.88, 0.34, 0.55))},
    ix: {dash: '#1e1e21', trim: '#2b2b2f', hoodY: 0.64, wheel: 3, cluster: 'pod'}
  }),
  // The 1990 Geo Metro XFi-style hatch (sold by Chevrolet dealers, filed under Chevrolet): a 1.0 three from Suzuki,
  // 740 kg, 55 hp, and about 50 mpg
  metro90: rosterCar('metro90', {
    short: 'Metro', year: 1990, drive: 'front', mass: 740, r: 0.26, fd: 4.39, gears: [3.416, 1.894, 1.28, 0.914, 0.757], rev: 3.272,
    hp: 55, hpRpm: 5700, peakTq: 79, tqPeak: 3300, idle: 850, redline: 6000, gaugeMax: 7000, wb: 2.25, front: 0.62, cyl: 3, inertia: 5,
    grip: [0.83, 0.83], eyeH: 1.02, eyeHor: 0.44, paint: '#2f6fb0', frontDriveShare: 0.5, lowFrac: 0.66, dragMul: 0.85,
    engine: 'G10 1.0 three: 55 hp at 5,700 rpm, 79 Nm at 3,300 rpm', note: 'Featherweight and frugal. Keep it flat out everywhere',
    blurb: 'A 1990 Geo Metro: three cylinders, 740 kg and not a single unnecessary thing. Momentum is everything.',
    shape: {track: 0.66, tw: 0.09, axles: [-1.08, 1.17], parts: parts(
      full('p', -1.85, 0.95, 0.77, 0.3, 0.82), full('p', 0.95, 1.6, 0.77, 0.3, 0.72), nose(1.6, 1.83, 0.75, 0.3, 0.64, 0.42),
      sym('hl', 1.83, 1.88, 0.42, 0.72, 0.5, 0.6), full('k', 1.83, 1.88, 0.4, 0.5, 0.6), full('k', 1.82, 1.9, 0.77, 0.3, 0.42),
      full('g', -1.35, 0.8, 0.74, 0.82, 1.3), full('r', -1.3, 0.55, 0.74, 1.3, 1.35), full('g', -1.75, -1.35, 0.72, 0.82, 1.18),
      full('p', -1.85, -1.75, 0.77, 0.82, 0.95), sym('tl', -1.87, -1.85, 0.45, 0.76, 0.58, 0.78), full('k', -1.9, -1.82, 0.77, 0.3, 0.42))},
    ix: {dash: '#1d1d20', trim: '#28282c', hoodY: 0.655, wheel: 4, cluster: 'box'}
  }),
  // The 1977 Ford F-150 Stepside (Flareside): the 351M V8 on a two-barrel carb, the NP435 four-speed with its granny
  // first gear, a short narrow bed with the rear fenders standing outside it and a step behind the cab
  // A 1990 Toyota Pickup 4x4, fully built for the rough stuff around its 22R-E: the fuel-injected 2.4 with a cam, a header
  // and a tune (116 hp stock). 33-inch mud tires, a long-travel lift, 4.88 axles behind the W56 five-speed, and a transfer
  // case with a 2.28 low range on the special-ability key (CFG.lowRange). Tube bumpers, a winch, skid plate, rock sliders,
  // snorkel, light bar, a bed cage and jerry cans. The tires squirm on pavement and keep nearly all their
  // grip off it. Its engine can go in the stock pickup; nothing replaces it here (no SWAPS entry).
  pickup4x4: rosterCar('pickup4x4', {
    short: 'Pickup 4x4 (built)', year: 1990, drive: 'awd', awdFront: 0.5, mass: 1720, r: 0.42, fd: 4.88, gears: [3.954, 2.141, 1.384, 1.0, 0.85], rev: 4.22, lowRange: 2.28,
    hp: 135, hpRpm: 4800, peakTq: 215, tqPeak: 3200, idle: 750, redline: 5200, gaugeMax: 7000, wb: 2.8, front: 0.54, cyl: 4, inertia: 3, lowFrac: 0.78, idleTq: 0.38,
    grip: [0.79, 0.79], eyeH: 2.05, eyeHor: 0.47, paint: '#a8362a', cgH: 0.95, dragMul: 1.75, offGrip: 0.86, offDrag: 0.3, snowBase: 0.52, wetGrip: 0.75, wade: 1.9, travel: [0.34, 0.42],
    engine: '22R-E 2.4 fuel-injected, built: 135 hp at 4,800 rpm, 215 Nm at 3,200 rpm (116 hp stock)', note: '33s, long travel, 4.88s and low range. Press {k:h} to shift the transfer case, stopped or with the clutch in',
    blurb: 'A 1990 Toyota Pickup 4x4 with the fuel-injected 22R-E and everything bolted to it: long-travel lift, 33s, a winch, a snorkel and a light bar. Press {k:h} for low range. Slow on the road and unstoppable off it.',
    shape: (() => {
      const L = 0.46, F = (k, u0, u1, hw, z0, z1) => full(k, u0, u1, hw, z0 + L, z1 + L), Y = (k, u0, u1, a, b, z0, z1) => sym(k, u0, u1, a, b, z0 + L, z1 + L);
      return {track: 0.86, tw: 0.17, axles: [-1.45, 1.35], parts: parts(
        // The running gear, in plain view under the lift: axles and diffs, a driveshaft, leaf packs and red shocks
        full('k', 1.28, 1.42, 0.86, 0.36, 0.48), full('c', 1.22, 1.48, 0.17, 0.3, 0.54), full('k', -1.52, -1.38, 0.86, 0.36, 0.48), full('c', -1.58, -1.32, 0.17, 0.3, 0.54),
        full('k', -1.38, 1.28, 0.05, 0.42, 0.5), sym('k', 0.8, 1.95, 0.5, 0.58, 0.5, 0.58), sym('k', -2.1, -0.8, 0.5, 0.58, 0.5, 0.6),
        sym('tl', 1.3, 1.38, 0.62, 0.68, 0.48, 0.96), sym('tl', -1.5, -1.42, 0.62, 0.68, 0.48, 0.96),
        full('k', 1.3, 1.92, 0.5, 0.74, 0.92), full('k', -2.2, 1.0, 0.45, 0.74, 0.92),                                 // the frame
        full('c', 0.7, 2.04, 0.5, 0.68, 0.74),                                                                         // the skid plate
        sym('c', 1.17, 1.53, 1.03, 1.05, 0.24, 0.6), sym('c', -1.63, -1.27, 1.03, 1.05, 0.24, 0.6),                       // steel wheels, on the tires' outer faces
        // The stock cab and bed, lifted
        F('p', 0.95, 1.6, 0.83, 0.46, 0.98), F('p', 1.6, 2.04, 0.5, 0.46, 0.98), Y('p', 1.6, 2.04, 0.5, 0.83, 0.46, 0.98), F('p', 0.95, 2.02, 0.79, 0.98, 1.0),
        F('k', 2.04, 2.13, 0.5, 0.6, 0.92), Y('hl', 2.04, 2.13, 0.52, 0.8, 0.66, 0.88), Y('hlt', 2.04, 2.13, 0.52, 0.8, 0.58, 0.64),
        F('p', -0.35, 0.95, 0.83, 0.46, 1.08), F('g', 0.75, 1.0, 0.79, 1.08, 1.3), F('g', -0.3, 0.75, 0.79, 1.08, 1.5),
        Y('p', 0.7, 0.8, 0.79, 0.82, 1.08, 1.5), Y('p', -0.35, -0.22, 0.79, 0.82, 1.08, 1.5), F('r', -0.35, 0.75, 0.8, 1.5, 1.56), Y('k', 0.78, 0.9, 0.83, 0.97, 1.1, 1.24),
        F('bf', -2.3, -0.4, 0.83, 0.46, 0.75), Y('p', -2.3, -0.4, 0.73, 0.83, 0.75, 1.06), F('p', -0.48, -0.4, 0.73, 0.75, 1.06), F('p', -2.3, -2.22, 0.73, 0.75, 1.06),
        Y('k', -2.3, -0.4, 0.73, 0.84, 1.06, 1.08), Y('tl', -2.33, -2.29, 0.6, 0.83, 0.7, 0.98),
        // Fender flares over the 33s, and rock sliders under the cab
        Y('k', 0.88, 1.82, 0.83, 1.06, 0.46, 0.56), Y('k', -1.92, -0.98, 0.83, 1.06, 0.46, 0.56), Y('k', -0.35, 0.85, 0.8, 0.92, 0.36, 0.46),
        // The front tube bumper and winch, with a hoop over the grille; the rear bumper with a hitch
        F('k', 2.1, 2.24, 0.9, 0.34, 0.46), Y('k', 2.16, 2.24, 0.58, 0.66, 0.46, 0.98), F('k', 2.16, 2.24, 0.66, 0.92, 1.0), F('c', 2.13, 2.32, 0.3, 0.44, 0.62), F('k', 2.32, 2.36, 0.1, 0.48, 0.56),
        F('k', -2.48, -2.3, 0.88, 0.34, 0.48), F('c', -2.62, -2.48, 0.05, 0.36, 0.44),
        // The snorkel up the right-hand pillar
        [['k', 0.96, 1.06, 0.84, 0.92, 0.9 + L, 1.58 + L], ['k', 0.9, 1.12, 0.82, 0.94, 1.58 + L, 1.66 + L]],
        // A roof rack with a light bar and its pods
        F('k', -0.25, 0.65, 0.74, 1.57, 1.59), F('k', 0.62, 0.78, 0.74, 1.6, 1.72), Y('hl', 0.76, 0.8, 0.1, 0.34, 1.62, 1.7), Y('hl', 0.76, 0.8, 0.42, 0.66, 1.62, 1.7),
        // The bed cage: a hoop behind the cab and one over the tailgate, both standing on the bed rails, joined along the
        // top by a rail each side (nothing left hanging in the air), and a pair of jerry cans
        Y('k', -0.62, -0.52, 0.68, 0.76, 1.06, 1.72), F('k', -0.62, -0.52, 0.76, 1.66, 1.74),
        Y('k', -2.08, -1.98, 0.68, 0.76, 1.06, 1.72), F('k', -2.08, -1.98, 0.76, 1.66, 1.74),
        Y('k', -1.98, -0.62, 0.68, 0.76, 1.66, 1.74),
        Y('gn', -2.18, -1.86, 0.42, 0.66, 0.75, 1.15))};
    })(),
    ix: {dash: '#232220', trim: '#34302c', hoodY: 0.64, wheel: 3, cluster: 'box'}
  }),
  // A long-hood 1995 Peterbilt 379 tractor with a sleeper: the Caterpillar 3406E (14.6 L six, turbodiesel, 475 hp at 1,800
  // rpm, 1,650 lb-ft / 2,237 Nm at 1,200, governed at 2,100), an eight-speed Eaton Fuller (8.08 down to 1.00, approximate),
  // 3.55 rear ends, 11R22.5 tires (duals on the tandem drive axles, shape.duals), 8,600 kg bobtail. On the Test Track a
  // checkbox on its card hitches up a loaded 53-foot van trailer (27,000 kg, SEMI_TRAILER, trailerStep): it pivots on the
  // fifth wheel and follows behind, and its weight drags on every start, climb and stop.
  semi379: rosterCar('semi379', {
    short: 'Peterbilt 379', year: 1995, drive: 'rear', mass: 8600, r: 0.52, fd: 3.55, gears: [8.08, 5.97, 4.46, 3.32, 2.41, 1.81, 1.35, 1.0], rev: 7.6, gate: 'l8',
    hp: 475, hpRpm: 1800, peakTq: 2237, tqPeak: 1200, idle: 650, redline: 2100, gaugeMax: 2500, wb: 6.1, front: 0.55, cyl: 6, inertia: 3, diesel: true, idleTq: 0.6,
    curve: [[0, 0], [500, 1100], [800, 1700], [1000, 2050], [1200, 2237], [1400, 2200], [1600, 2080], [1800, 1880], [2000, 1650], [2100, 1500], [2300, 500]],
    stockTurbo: true, boostPsi: 30, spoolLo: 900, spoolHi: 1400, offBoost: 0.6,
    grip: [0.625, 0.625], tractionMul: 1.3, eyeH: 2.65, eyeHor: 0.5, paint: '#8e1b1b', cgH: 1.2, dragMul: 2.6, brakeMul: 0.75, travel: [0.12, 0.16], tank: 600, semi: true, Ks: 50000, mw: 500,   // (eight big drive tires: the slip stiffness grows with the load on them, and the heavy wheels keep the step stable)
    engine: 'Caterpillar 3406E 14.6 turbodiesel six: 475 hp at 1,800 rpm, 2,237 Nm (1,650 lb-ft) at 1,200 rpm, governed at 2,100',
    note: 'Eight-speed Fuller, air brakes, duals on the tandems. Tick the trailer box to haul a loaded 53-foot van',
    blurb: 'A 1995 Peterbilt 379: the long hood, a sleeper, twin chrome stacks and a Cat under the hood. Tick the box to hitch up a loaded 53-foot trailer and feel every one of its 60,000 pounds.',
    shape: {track: 1.0, tw: 0.14, duals: true, axles: [-4.0, -2.7, 2.745], hub: '#c9c9c4', parts: parts(
      // The frame, the fifth wheel over the tandems, mud flaps and tail lamps at the end of the rails
      full('k', -4.7, 4.0, 0.45, 0.55, 0.95), full('k', -3.6, -2.6, 0.7, 1.12, 1.25),
      sym('k', -4.62, -4.57, 0.84, 1.24, 0.3, 0.9), sym('tl', -4.74, -4.7, 0.3, 0.45, 0.82, 0.94),
      // The long hood between tall front fenders, the chrome grille and bumper, headlamps on the fenders
      full('p', 1.6, 4.0, 0.6, 1.3, 2.25), sym('p', 2.0, 4.0, 0.6, 1.25, 0.9, 1.4), sym('k', 2.0, 3.5, 0.6, 1.25, 0.86, 0.92),
      full('c', 4.0, 4.08, 0.56, 0.95, 2.2), full('k', 4.06, 4.09, 0.42, 1.05, 2.1), full('c', 4.05, 4.32, 1.25, 0.45, 0.78),
      sym('hl', 3.82, 4.0, 0.72, 1.08, 1.12, 1.3), full('c', 3.9, 4.0, 0.14, 2.25, 2.32),
      // Air cleaners either side of the cowl, and the steps and chrome fuel tanks under the doors
      sym('c', 1.0, 1.5, 1.2, 1.44, 1.6, 2.2), sym('c', -1.7, -0.05, 1.0, 1.3, 0.55, 1.05), sym('k', -0.05, 1.5, 1.0, 1.22, 0.55, 1.05),
      // The cab: upright glass, a tall sleeper behind it, west coast mirrors and roof lamps
      full('p', 0.0, 1.6, 1.22, 1.05, 2.4), full('g', 1.48, 1.6, 1.12, 2.4, 3.0), full('g', 0.1, 1.48, 1.16, 2.4, 3.0),
      sym('p', 1.42, 1.52, 1.16, 1.19, 2.4, 3.0), sym('p', 0.0, 0.12, 1.16, 1.19, 2.4, 3.0), full('r', 0.0, 1.56, 1.18, 3.0, 3.1),
      full('p', -1.9, 0.0, 1.22, 1.05, 3.4), full('r', -1.9, 0.0, 1.2, 3.4, 3.5), sym('k', -1.6, -0.3, 1.22, 1.24, 1.6, 1.9),
      sym('c', 1.6, 1.68, 1.25, 1.5, 2.2, 2.95), full('am', 1.42, 1.54, 0.7, 3.1, 3.17),
      // Twin chrome stacks behind the sleeper
      sym('c', -2.06, -1.92, 1.02, 1.16, 1.3, 4.15))},
    ix: {dash: '#2a2622', trim: '#3c362e', hoodY: 0.6, wheel: 4, cluster: 'box'}
  }),
  // Bill's project truck: a boxy regular-cab pickup Bill has been building in the shop for years. 4.30 m long, 1.70 wide and
  // tall, 2.60 m between the axles, 23 cm under the diffs, 1,315 kg. A 4.2 naturally aspirated inline-six diesel (130 hp,
  // 285 Nm / 210 lb-ft, strongest low down and fading past 3,500 rpm, governed at 4,500), a six-speed and a 4.10 axle.
  // Rear drive with a part-time transfer case (CFG.partTime, the special-ability key: 2H, 4H, 4L), solid axles on leaf
  // springs (soft and long, a body that rolls in corners, CFG.bodyRoll, and a rear end that hops over bumps, CFG.leafHop),
  // manual steering (heavy at a crawl, CFG.heavySteer), discs all round with no ABS or traction control, steel wheels.
  billtruck: rosterCar('billtruck', {
    fuel: 'mech',   // a mechanical injection pump: no ECU, so injection tuning
    short: "Bill's Project Truck", year: 1990, drive: 'rear', partTime: true, mass: 1315, r: 0.3345, fd: 4.1, gears: [3.8, 2.2, 1.45, 1.1, 0.9, 0.75], rev: 3.8, gate: 'l6', lowRange: 2.49,
    hp: 130, hpRpm: 3500, peakTq: 285, tqPeak: 2000, idle: 700, redline: 4500, gaugeMax: 5000, wb: 2.6, front: 0.56, cyl: 6, inertia: 2.5, diesel: true, idleTq: 0.45,
    // Strongest from 1,600 to 2,400 rpm, still 264 Nm (130 hp) at 3,500, then falling away to the governor
    curve: [[0, 0], [600, 170], [1000, 230], [1400, 272], [1800, 285], [2400, 285], [3000, 275], [3500, 264], [4000, 228], [4500, 170], [4800, 60]],
    grip: [0.83, 0.83], eyeH: 1.5, eyeHor: 0.47, paint: '#b9a77e', cgH: 0.78, dragMul: 1.45, travel: [0.17, 0.25], bodyRoll: 0.1, leafHop: true, heavySteer: true,
    engine: '4.2 inline-six diesel, naturally aspirated: 130 hp at 3,500 rpm, 285 Nm (210 lb-ft) at 1,800-2,400 rpm, governed at 4,500',
    note: 'Rear drive; press {k:h} for 2H, 4H and 4L (low range shifts slow with the clutch in). Manual steering, leaf springs, no ABS',
    blurb: "Bill's project truck: a boxy old regular cab with a 4.2 diesel six, a six-speed, steel wheels and leaf springs at both ends. Press {k:h} to lock in four-wheel drive, again for low range. Heavy to park, happy anywhere.",
    shape: {track: 0.71, tw: 0.1, axles: [-1.25, 1.35], hub: '#d6d3c8', parts: parts(
      // Underneath: two solid axles with their diff housings (the lowest points, 23 cm up), leaf packs and the frame
      full('k', 1.29, 1.41, 0.7, 0.28, 0.38), full('k', 1.22, 1.48, 0.15, 0.23, 0.46), sym('k', 0.85, 1.85, 0.4, 0.5, 0.38, 0.45),
      full('k', -1.31, -1.19, 0.7, 0.28, 0.38), full('k', -1.39, -1.11, 0.16, 0.23, 0.47), sym('k', -1.85, -0.65, 0.4, 0.5, 0.38, 0.46),
      full('k', -2.05, 1.98, 0.42, 0.42, 0.55),
      // The front: a flat hood over square fenders, a black grille between square headlamps, amber turn signals, and
      // a plain steel bumper
      full('p', 0.95, 1.95, 0.85, 0.52, 1.1), nose(1.95, 2.13, 0.85, 0.52, 1.08, 0.42),
      full('k', 2.13, 2.16, 0.42, 0.62, 1.0), sym('hl', 2.13, 2.17, 0.5, 0.78, 0.84, 1.0), sym('am', 2.13, 2.17, 0.5, 0.78, 0.66, 0.78),
      full('k', 2.13, 2.3, 0.86, 0.38, 0.56),
      // The cab: upright glass, thin pillars, a flat roof at 1.70 m, mirrors on short arms
      full('p', -0.25, 0.95, 0.85, 0.52, 1.12), full('g', 0.8, 0.95, 0.8, 1.12, 1.42), full('g', -0.2, 0.8, 0.8, 1.12, 1.64),
      sym('p', 0.72, 0.82, 0.8, 0.83, 1.12, 1.64), sym('p', -0.25, -0.12, 0.8, 0.83, 1.12, 1.64), full('r', -0.25, 0.8, 0.82, 1.64, 1.7),
      sym('k', 0.84, 0.94, 0.85, 1.02, 1.2, 1.36), sym('k', 0.2, 0.32, 0.85, 0.87, 0.9, 0.95),
      // The bed: a floor, flat walls with black rail caps, a tailgate, tall tail lamps and a steel rear bumper
      full('bf', -2.15, -0.35, 0.85, 0.52, 0.85),
      sym('p', -2.15, -0.35, 0.77, 0.85, 0.85, 1.15), full('p', -0.43, -0.35, 0.77, 0.85, 1.15), full('p', -2.15, -2.07, 0.77, 0.85, 1.15),
      sym('k', -2.15, -0.35, 0.76, 0.86, 1.15, 1.17), sym('tl', -2.18, -2.14, 0.6, 0.84, 0.74, 0.98),
      full('k', -2.3, -2.12, 0.86, 0.4, 0.56), full('c', -2.4, -2.3, 0.05, 0.42, 0.5))},
    ix: {dash: '#262420', trim: '#3a352e', hoodY: 0.64, wheel: 4, cluster: 'box'}
  }),
  f15077: rosterCar('f15077', {
    fuel: 'carb',   // carbureted: no rev limiter
    short: 'F-150 Stepside', year: 1977, drive: 'rear', mass: 1950, r: 0.38, fd: 3.5, gears: [6.69, 3.34, 1.66, 1.0], rev: 8.26, gate: 'p4',
    hp: 163, hpRpm: 3800, peakTq: 362, tqPeak: 2200, idle: 650, redline: 4200, gaugeMax: 5000, wb: 2.97, front: 0.56, cyl: 8, inertia: 2.5,
    grip: [0.78, 0.78], eyeH: 1.55, eyeHor: 0.47, paint: '#7a5a3a', cgH: 0.8, dragMul: 1.3, lowFrac: 0.78, idleTq: 0.35,
    engine: '351M V8: 163 hp at 3,800 rpm, 362 Nm at 2,200 rpm', note: 'A stump-pulling first gear and torque everywhere. It steers like a boat',
    blurb: 'A 1977 Ford F-150 Stepside: the 351 V8, a four-speed with a granny first, and fenders you could sit on. Built when trucks were trucks.',
    shape: {track: 0.82, tw: 0.13, axles: [-1.55, 1.42], parts: parts(
      full('p', 1.0, 1.9, 0.98, 0.55, 1.12), nose(1.9, 2.4, 0.96, 0.55, 1.1, 0.44),
      full('k', 2.38, 2.46, 0.44, 0.72, 1.0), sym('hl', 2.36, 2.46, 0.5, 0.82, 0.8, 0.98), full('c', 2.4, 2.56, 1.0, 0.48, 0.66),
      full('p', -0.35, 1.0, 0.96, 0.55, 1.25), full('g', 0.75, 1.0, 0.92, 1.25, 1.45), full('g', -0.3, 0.75, 0.92, 1.25, 1.85),
      sym('p', 0.7, 0.8, 0.92, 0.95, 1.25, 1.85), sym('p', -0.35, -0.22, 0.92, 0.95, 1.25, 1.85), full('r', -0.35, 0.75, 0.93, 1.85, 1.92),
      sym('c', 0.85, 0.95, 0.96, 1.18, 1.35, 1.55),                                                              // mirrors on stalks
      full('bf', -2.55, -0.45, 0.72, 0.6, 0.95),                                                                  // the narrow stepside bed
      sym('p', -2.55, -0.45, 0.62, 0.72, 0.95, 1.3), full('p', -0.52, -0.45, 0.62, 0.95, 1.3), full('p', -2.55, -2.47, 0.62, 0.95, 1.3),
      sym('p', -2.05, -1.05, 0.72, 1.0, 0.75, 1.15), sym('k', -1.05, -0.45, 0.72, 0.95, 0.6, 0.66),               // the rear fenders outside the bed, and the steps
      sym('tl', -2.58, -2.54, 0.62, 0.72, 1.0, 1.25), full('c', -2.68, -2.55, 0.72, 0.5, 0.65))},
    ix: {dash: '#2b2a28', trim: '#3a3632', hoodY: 0.62, wheel: 4, cluster: 'box'}
  }),
  // The 1981 DeLorean DMC-12: the 2.85 PRV V6 (on Bosch mechanical injection) hanging out the back, brushed stainless
  // panels, gull-wing doors, a louvered rear window and a five-speed
  dmc81: rosterCar('dmc81', {
    fuel: 'mech',   // K-Jetronic mechanical injection: no ECU, injection tuning
    short: 'DMC-12', year: 1981, drive: 'rear', rearEngine: true, mass: 1233, r: 0.31, fd: 3.44, gears: [3.36, 2.06, 1.38, 1.03, 0.82], rev: 3.18,
    hp: 100, hpRpm: 5500, peakTq: 165, tqPeak: 2750, idle: 800, redline: 6000, gaugeMax: 7000, wb: 2.413, front: 0.35, cyl: 6, inertia: 4,   // tuned down from 130 hp / 208 Nm: the real car took about 10.5 s to 60
    grip: [0.85, 0.85], eyeH: 0.95, paint: '#b9bdc1', lowFrac: 0.7,
    engine: 'PRV 2.85 V6: 130 hp at 5,500 rpm, 208 Nm at 2,750 rpm', note: 'Looks like a spaceship, goes like a sedan. Mind the tail',
    blurb: 'A 1981 DeLorean DMC-12: brushed stainless steel, gull-wing doors and a V6 in the back. It needs 88 mph for something, apparently.',
    shape: {track: 0.8, tw: 0.12, axles: [-1.25, 1.16], parts: parts(
      full('p', -2.13, 0.8, 0.93, 0.3, 0.78), full('p', 0.8, 1.7, 0.93, 0.3, 0.72), nose(1.7, 2.11, 0.9, 0.3, 0.62, 0.48),
      sym('hl', 2.09, 2.15, 0.5, 0.86, 0.5, 0.58), full('k', 2.09, 2.15, 0.3, 0.48, 0.58), full('k', 2.05, 2.17, 0.9, 0.3, 0.45),
      sym('k', -2.1, 2.1, 0.93, 0.95, 0.48, 0.55),                                                               // the black side rub strip
      full('g', -0.65, 0.75, 0.86, 0.78, 1.1), full('r', -0.55, 0.4, 0.82, 1.1, 1.14),
      full('p', -2.13, -0.65, 0.93, 0.78, 0.86), full('k', -1.55, -0.65, 0.72, 0.86, 0.98),                       // the rear deck and its louvers
      sym('tl', -2.15, -2.12, 0.3, 0.9, 0.58, 0.72), full('k', -2.17, -2.05, 0.9, 0.3, 0.45))},
    ix: {dash: '#1a1a1c', trim: '#2a2a2e', hoodY: 0.66, wheel: 3, cluster: 'box'}
  }),
  // The GM EV1 (sold through Saturn dealers, here filed under Chevrolet): an electric car with one fixed reduction gear
  // and no clutch. See ELECTRIC below: no idle, no stalls, torque from standstill, regen, and an 80 mph governor.
  ev1: rosterCar('ev1', {
    short: 'EV1', year: 1997, drive: 'front', mass: 1350, r: 0.29, fd: 1, gears: [10.946], rev: 10.946, gate: 'ev',
    hp: 137, hpRpm: 7000, peakTq: 150, tqPeak: 7000, idle: 0, redline: 12900, gaugeMax: 14000, wb: 2.51, front: 0.6, cyl: 0, inertia: 6,
    grip: [0.9, 0.9], eyeH: 1.0, eyeHor: 0.44, paint: '#9aa7ad', frontDriveShare: 0.5, dragMul: 0.5, electric: true, idleTq: 0,
    battery: {kWh: 16.5, regenNm: 40},
    engine: 'AC induction motor: 137 hp, 150 Nm from 0 to 7,000 rpm, 16.5 kWh lead-acid battery', note: 'Silent, instant torque, one gear, no clutch. Governed to 80 mph',
    blurb: 'A 1997 GM EV1: a teardrop with covered rear wheels and a drag coefficient of 0.19. Leased, never sold, and nearly all crushed. This one escaped.',
    shape: {track: 0.72, tw: 0.1, axles: [-1.25, 1.26], parts: parts(
      full('p', -2.15, 0.9, 0.88, 0.28, 0.8), full('p', 0.9, 1.6, 0.88, 0.28, 0.74), full('p', 1.6, 2.15, 0.84, 0.28, 0.62),
      sym('hlt', 1.7, 2.05, 0.4, 0.8, 0.62, 0.64), full('k', 2.12, 2.17, 0.6, 0.3, 0.42),
      sym('p', -1.6, -0.9, 0.88, 0.9, 0.28, 0.62),
      full('g', -0.9, 0.9, 0.8, 0.8, 1.27), full('r', -0.8, 0.3, 0.8, 1.27, 1.3), full('g', -1.7, -0.9, 0.76, 0.8, 1.08),
      full('p', -2.15, -1.7, 0.84, 0.8, 0.9), full('tl', -2.17, -2.15, 0.8, 0.68, 0.76))},
    ix: {dash: '#202226', trim: '#2c2f34', hoodY: 0.66, wheel: 3, cluster: 'pod', wrap: true, digital: 'ev1'}
  }),
  // A quarter horse with a rider (CFG.horse): no engine, no fuel. It runs on the electric drivetrain's plumbing (no clutch,
  // R / N / D, I to set off) but its "motor" is the horse (horseTorque): it speeds up while you urge it on (W) to its gait's
  // pace, up to a gallop of about 30 mph, eases back to a halt when you stop asking, and reins back on S. Galloping costs
  // stamina (S.soc, the bar under the gait), which it gets back at a walk; blown, it will only trot. Hooves grip anywhere
  horse: rosterCar('horse', {
    short: 'Horse', year: 2016, drive: 'rear', mass: 620, r: 0.35, fd: 1, gears: [1], rev: 1, gate: 'ev',
    hp: 15, hpRpm: 300, peakTq: 900, tqPeak: 300, idle: 0, redline: 1000, gaugeMax: 1000, wb: 1.4, front: 0.55, cyl: 0, inertia: 6,
    grip: [0.95, 1.0], eyeH: 2.4, eyeHor: 0.38, paint: '#7a4a2a', electric: true, horse: {vTop: 13.4, trot: 4.8, accel: 3.2, kW: 11, stamina: 40}, idleTq: 0, cgH: 1.1,
    offGrip: 0.98, offDrag: 0.15, dragMul: 2.2, battery: {kWh: 1, regenNm: 0},
    rider: {hat: '#3a2a1c', top: '#5a3a24', legs: '#2f3d55', hands: '#d9b48f'},
    engine: 'One quarter horse: about 15 hp flat out, 30 mph at a gallop, and stamina for about 40 seconds of it', note: 'Walk, trot, canter, gallop. Goes anywhere, needs a breather',
    blurb: 'A bay quarter horse, saddled and ready: quick off the mark, sure-footed on any ground, and happiest at a lope.',
    shape: {track: 0, tw: 0, axles: [], noWheels: true, anim: () => horseParts(0, S.gaitPh || 0, Math.abs(S.v), true).concat(riderParts(-0.05, 1.62, GAITS[gaitOf(Math.abs(S.v))] ? GAITS[gaitOf(Math.abs(S.v))].bob * Math.sin((S.gaitPh || 0) * Math.PI * 4) : 0)),
      parts: horseParts(0, 0.1, 3.5, true).concat(riderParts(-0.05, 1.62, 0))},
    ix: {horse: true}
  }),
  // A single-horse buggy: a light carriage with big wooden wheels, a bench seat under a folding top and shafts to the
  // horse (Studebaker built them, before they built cars). The same horse, pulling 450 kg more, so its pace is slower
  buggy: rosterCar('buggy', {
    short: 'Buggy', year: 1905, drive: 'rear', mass: 1150, r: 0.55, fd: 1, gears: [1], rev: 1, gate: 'ev',
    hp: 15, hpRpm: 300, peakTq: 900, tqPeak: 300, idle: 0, redline: 1000, gaugeMax: 1000, wb: 2.6, front: 0.6, cyl: 0, inertia: 6,
    grip: [0.85, 0.95], eyeH: 1.85, eyeHor: 0.4, paint: '#1d1d1f', electric: true, horse: {vTop: 7.6, trot: 4.2, accel: 1.6, kW: 9, stamina: 70, coat: '#5b3a24'}, idleTq: 0, cgH: 0.9,
    offGrip: 0.9, offDrag: 0.4, dragMul: 2.5, battery: {kWh: 1, regenNm: 0},
    rider: {hat: '#1b1b1b', top: '#2b2b30', legs: '#3a3a40', hands: '#d9b48f'},
    engine: 'One horse in the shafts: about 17 mph at a canter, and it will trot all day', note: 'The way to town before the car. Big wheels, a soft seat and one patient horse',
    blurb: 'A 1905 Studebaker buggy: a black carriage on tall wooden wheels, a folding top, and a horse in the shafts doing the work.',
    shape: {track: 0.72, tw: 0.04, axles: [-1.0, 0.55], wheelCol: '#5a3a22', anim: () => buggyParts(S.gaitPh || 0, Math.abs(S.v)), parts: buggyParts(0.1, 3.5)},
    ix: {horse: true, buggy: true}
  }),
  // Boom the Porcupine: an original cartoon porcupine who runs upright, built on the horse's plumbing (CFG.horse with
  // biped: no engine, no fuel, no clutch, I to get him ready, W to run, S to slow down, a stamina bar). He sprints at
  // up to 45 mph, grips on any ground, and holding H curls him into a spiky ball (S.ball) that rolls on its own: almost
  // no drag, so it gathers speed downhill, steers only half as well, and bounces over the ground
  boom: rosterCar('boom', {
    short: 'Boom', named: true, year: 2026, drive: 'rear', mass: 85, r: 0.3, fd: 1, gears: [1], rev: 1, gate: 'ev',
    hp: 16, hpRpm: 300, peakTq: 200, tqPeak: 300, idle: 0, redline: 1000, gaugeMax: 1000, wb: 1.0, front: 0.5, cyl: 0, inertia: 3,
    grip: [1.0, 1.05], eyeH: 1.1, eyeHor: 0.42, paint: '#5f7590', electric: true, horse: {vTop: 21.5, trot: 6, accel: 10, kW: 12, stamina: 30, biped: true}, idleTq: 0, cgH: 0.6,
    offGrip: 0.98, offDrag: 0.15, dragMul: 2.0, battery: {kWh: 1, regenNm: 0},
    engine: 'One porcupine: 45 mph flat out, about 30 seconds of sprinting in him, and a ball to roll in', note: 'Runs anywhere. Hold {k:h} to curl into a ball and roll',
    blurb: 'Boom the Porcupine: stocky, blue-gray, quills tipped bright blue, goggles up and a gold bandana flying. He runs at car speeds on his own two feet, and curls into a spiky ball to roll downhill.',
    shape: {track: 0, tw: 0, axles: [], noWheels: true, cardZoom: 1.6, anim: BOOM_SHAPE, parts: boomParts(0.2, 9, false, 0)},
    ix: {horse: true, boom: true}
  }),
  // The new Tesla Roadster (2026), from Tesla's announced figures where there are any (three motors, all-wheel drive,
  // about 10,000 Nm at the wheels, 0-60 in 1.9 s, over 250 mph, a 200 kWh battery) and estimates for the rest. It comes
  // with the compressed-air package: cold-gas thrusters behind the plate (hold X) push it along on their own, and a burst
  // under the car (H) hops it clean off the ground. A compressor tops the air tank back up (CFG.thrusters, thrusterStep).
  roadster26: rosterCar('roadster26', {
    short: 'Roadster', year: 2026, drive: 'awd', awdFront: 0.42, mass: 1900, r: 0.36, fd: 1, gears: [7.0], rev: 7.0, gate: 'ev',
    hp: 1340, hpRpm: 7000, peakTq: 1650, tqPeak: 6000, idle: 0, redline: 21500, gaugeMax: 22000, wb: 2.7, front: 0.45, cyl: 0, inertia: 6,
    grip: [1.34, 1.46], eyeH: 0.98, eyeHor: 0.43, paint: '#b3121b', cgH: 0.42, dragMul: 0.55, electric: true, idleTq: 0,
    battery: {kWh: 200, regenNm: 320}, thrusters: {N: 21000, secs: 8, hop: 6.5, hoverSecs: 6},
    engine: 'Three electric motors: about 10,000 Nm at the wheels, a 200 kWh battery, and a compressed-air tank for the thrusters', note: 'Silent and savage. Hold {k:x} for the thrusters, {k:h} to hop. Governed at about 250 mph',
    blurb: "A 2026 Tesla Roadster: three motors, a removable glass roof, 0-60 in under two seconds, and cold-gas thrusters fed from an air tank that can hop it right off the road.",
    shape: {track: 0.86, tw: 0.15, axles: [-1.35, 1.38], parts: parts(
      full('p', -2.2, 1.65, 0.97, 0.26, 0.7), full('p', 1.0, 1.65, 0.96, 0.7, 0.74), nose(1.65, 2.22, 0.94, 0.26, 0.6, 0.42),
      sym('p', -1.95, -0.55, 0.62, 0.99, 0.7, 0.84),                                                           // the rear haunches
      sym('hl', 2.16, 2.24, 0.5, 0.9, 0.5, 0.56), full('k', 2.18, 2.26, 0.45, 0.28, 0.4),                      // slit lamps and the intake
      full('g', 0.9, 1.25, 0.78, 0.74, 0.92), full('g', -0.95, 0.9, 0.8, 0.74, 1.1), full('rk', -0.55, 0.45, 0.76, 1.1, 1.14),   // windshield, cabin, the glass targa roof
      full('p', -1.9, -0.95, 0.85, 0.7, 0.98), full('g', -1.6, -0.95, 0.6, 0.98, 1.06),                       // the fastback and its little rear window
      full('tl', -2.24, -2.2, 0.92, 0.6, 0.66), full('k', -2.26, -1.95, 0.86, 0.24, 0.38),                    // the light bar and the diffuser
      sym('c', -2.29, -2.24, 0.08, 0.2, 0.42, 0.52), sym('k', -1.6, 1.5, 0.97, 0.99, 0.26, 0.33))},            // the thruster nozzles, side skirts
    ix: {dash: '#141518', trim: '#202226', hoodY: 0.68, wheel: 3, cluster: 'pod', wrap: true, digital: 'ev1'}
  }),
  // Honda CR-V, the two generations sold with a stick: the 1997-2001 original with its picnic table in the cargo floor, and
  // the 2002-2006 K24. Real Time 4WD: front drive, with the rear pitching in when the fronts slip (most drive up front).
  crv97: rosterCar('crv97', {
    short: 'CR-V', year: 1999, drive: 'awd', awdFront: 0.85, mass: 1360, r: 0.33, fd: 4.785, gears: [3.285, 1.88, 1.307, 0.966, 0.757], rev: 3.0,
    hp: 146, hpRpm: 6200, peakTq: 180, tqPeak: 4500, idle: 750, redline: 6500, gaugeMax: 8000, wb: 2.62, front: 0.6, cyl: 4, inertia: 4.5,
    grip: [0.88, 0.88], eyeH: 1.3, eyeHor: 0.46, paint: '#2c5a3c', cgH: 0.68, dragMul: 1.25, lowFrac: 0.62,
    engine: 'B20B 2.0 twin cam: 146 hp at 6,200 rpm, 180 Nm at 4,500 rpm', note: 'A tall Civic with Real Time 4WD. The rear wheels help when the fronts slip',
    blurb: 'A 1999 CR-V: the original compact SUV, a spare wheel on the tailgate, a fold-out picnic table under the cargo floor and a five-speed.',
    shape: {track: 0.76, tw: 0.13, axles: [-1.2, 1.42], parts: parts(
      full('p', -2.24, 1.4, 0.87, 0.42, 1.05), full('p', 1.4, 2.1, 0.86, 0.42, 0.98), full('p', 2.1, 2.24, 0.84, 0.42, 0.88),
      full('k', 2.22, 2.25, 0.4, 0.62, 0.84), sym('hl', 2.22, 2.24, 0.45, 0.82, 0.68, 0.84), full('k', -2.26, 2.26, 0.875, 0.42, 0.6),
      full('g', -1.9, 1.15, 0.84, 1.05, 1.62), full('r', -1.95, 0.95, 0.84, 1.62, 1.68), sym('k', -1.7, 0.6, 0.6, 0.7, 1.68, 1.72),
      full('k', -2.36, -2.24, 0.32, 0.6, 1.08), sym('tl', -2.26, -2.24, 0.6, 0.86, 0.8, 1.15))},
    ix: {dash: '#1f2022', trim: '#2c2d30', hoodY: 0.66, wheel: 4, cluster: 'box', upright: true}
  }),
  crv03: rosterCar('crv03', {
    short: 'CR-V', year: 2003, drive: 'awd', awdFront: 0.85, mass: 1490, r: 0.34, fd: 4.4, gears: [3.53, 1.95, 1.33, 1.03, 0.81], rev: 3.0,
    hp: 160, hpRpm: 6000, peakTq: 220, tqPeak: 3600, idle: 750, redline: 6500, gaugeMax: 8000, wb: 2.62, front: 0.6, cyl: 4, inertia: 4,
    grip: [0.905, 0.905], eyeH: 1.3, eyeHor: 0.46, paint: '#8c9097', cgH: 0.68, dragMul: 1.2, lowFrac: 0.68, cam: {kind: 'vvt', name: 'i-VTEC'},
    engine: 'K24A1 2.4 i-VTEC: 160 hp at 6,000 rpm, 220 Nm at 3,600 rpm', note: 'The K24 everyone swaps into everything. Here it hauls groceries',
    blurb: 'A 2003 CR-V: rounder, bigger, the 2.4 K-series with i-VTEC, still a spare on the tailgate and still a manual if you looked for one.',
    shape: {track: 0.77, tw: 0.13, axles: [-1.2, 1.42], parts: parts(
      full('p', -2.27, 1.35, 0.89, 0.42, 1.06), full('p', 1.35, 2.1, 0.88, 0.42, 0.98), full('p', 2.1, 2.27, 0.86, 0.42, 0.86),
      full('c', 2.25, 2.28, 0.4, 0.74, 0.8), sym('hl', 2.2, 2.27, 0.42, 0.84, 0.74, 0.88), full('k', -2.29, 2.29, 0.895, 0.42, 0.55),
      full('g', -1.95, 1.1, 0.86, 1.06, 1.64), full('r', -2.0, 0.9, 0.86, 1.64, 1.7), sym('k', -1.75, 0.55, 0.6, 0.7, 1.7, 1.74),
      full('k', -2.37, -2.27, 0.3, 0.62, 1.1), sym('tl', -2.29, -2.27, 0.62, 0.88, 0.85, 1.2))},
    ix: {dash: '#232427', trim: '#303135', hoodY: 0.66, wheel: 4, cluster: 'pod', upright: true}
  }),
  // The third CR-V, 2007-2011: automatic only, as almost all of them were. See AUTOMATIC below: a torque converter
  // and a five-speed that shifts itself; no clutch pedal.
  crv07: rosterCar('crv07', {
    short: 'CR-V', year: 2007, drive: 'awd', awdFront: 0.85, mass: 1560, r: 0.35, fd: 4.4, gears: [3.533, 1.947, 1.29, 1.0, 0.81, 0.67], rev: 3.3, gate: 'l6',
    hp: 166, hpRpm: 5800, peakTq: 218, tqPeak: 4200, idle: 700, redline: 6500, gaugeMax: 8000, wb: 2.62, front: 0.6, cyl: 4, inertia: 4,
    grip: [0.935, 0.935], eyeH: 1.3, eyeHor: 0.46, paint: '#6b1e2a', cgH: 0.66, dragMul: 1.15, lowFrac: 0.7, idleTq: 0.3, cam: {kind: 'vvt', name: 'i-VTEC'},
    stallRpm: 2300,
    engine: 'K24Z1 2.4 i-VTEC: 166 hp at 5,800 rpm, 218 Nm at 4,200 rpm', note: 'No clutch: R, N, D and it shifts itself. Europe got a six-speed manual, and Bill can fit one',
    blurb: 'A 2007 CR-V: rounder again, the spare moved under the floor, a lift-gate, and the five-speed automatic nearly every one of them had.',
    shape: {track: 0.78, tw: 0.13, axles: [-1.2, 1.42], parts: parts(
      full('p', -2.26, 1.3, 0.9, 0.45, 1.04), full('p', 1.3, 2.05, 0.89, 0.45, 0.98), full('p', 2.05, 2.26, 0.86, 0.45, 0.88),
      full('c', 2.23, 2.27, 0.45, 0.66, 0.86), sym('hl', 2.18, 2.25, 0.48, 0.86, 0.8, 0.92), full('k', -2.28, 2.28, 0.905, 0.45, 0.6),
      full('g', -1.9, 1.0, 0.86, 1.04, 1.62), full('r', -1.9, 0.8, 0.86, 1.62, 1.67), full('g', -2.18, -1.9, 0.82, 1.04, 1.45),
      sym('tl', -2.28, -2.26, 0.58, 0.88, 0.95, 1.45))},
    ix: {dash: '#1d1e21', trim: '#2a2b2f', hoodY: 0.66, wheel: 4, cluster: 'pod', upright: true}
  }),
  // The 2008-2010 Honda Odyssey (the third generation, here a 2010 EX-L): the J35 3.5 V6 with i-VTEC and cylinder
  // deactivation, front drive, a five-speed automatic (Honda never offered a manual), a long, tall body with sliding
  // doors and a lot of glass. The gears below are the six-speed manual from the V6 Accord, which Bill can graft in.
  odyssey10: rosterCar('odyssey10', {
    short: 'Odyssey', year: 2010, drive: 'front', mass: 2010, r: 0.34, fd: 4.53, gears: [3.267, 1.88, 1.212, 0.921, 0.738, 0.606], rev: 3.0, gate: 'l6',
    hp: 244, hpRpm: 5750, peakTq: 332, tqPeak: 4500, idle: 650, redline: 6300, gaugeMax: 8000, wb: 3.0, front: 0.58, cyl: 6, inertia: 3,
    grip: [0.955, 0.955], eyeH: 1.33, eyeHor: 0.46, paint: '#6f8796', cgH: 0.72, dragMul: 1.25, lowFrac: 0.7, idleTq: 0.35, cam: {kind: 'vvt', name: 'i-VTEC'},
    frontDriveShare: 0.5, stallRpm: 2200,
    engine: 'J35A7 3.5 V6 i-VTEC: 244 hp at 5,750 rpm, 332 Nm at 4,500 rpm', note: 'No clutch: R, N, D and it shifts itself. Big, smooth and quicker than it looks. Bill can graft in an Accord V6 six-speed',
    blurb: 'A 2010 Honda Odyssey EX-L: the soccer-parent minivan with a 244 hp V6, sliding doors, room for eight and the five-speed automatic they all had.',
    shape: {track: 0.84, tw: 0.13, axles: [-1.45, 1.55], parts: parts(
      full('p', -2.5, 1.5, 0.96, 0.4, 1.02), full('p', 1.5, 2.2, 0.95, 0.4, 0.98), nose(2.2, 2.46, 0.92, 0.4, 0.86, 0.45),
      full('c', 2.45, 2.5, 0.42, 0.62, 0.84), sym('hl', 2.44, 2.5, 0.45, 0.86, 0.72, 0.88),
      full('k', 2.4, 2.52, 0.94, 0.32, 0.5), sym('k', -2.4, 2.3, 0.96, 0.97, 0.4, 0.48), full('k', -2.55, -2.42, 0.94, 0.32, 0.5),   // bumpers and rocker trim
      full('g', 1.15, 1.55, 0.9, 1.02, 1.38), full('g', 0.75, 1.15, 0.9, 1.02, 1.6),                                       // the long raked windshield, in two steps
      full('g', -2.25, 0.75, 0.91, 1.02, 1.66), full('r', -2.3, 0.85, 0.92, 1.66, 1.76), sym('k', -2.0, 0.4, 0.62, 0.68, 1.76, 1.8),   // side glass, roof, rails
      sym('k', -0.75, 0.55, 0.96, 0.975, 1.2, 1.24),                                                                        // the sliding door's track
      full('p', -2.52, -2.25, 0.93, 1.02, 1.5), full('g', -2.54, -2.52, 0.7, 1.08, 1.5),
      sym('tl', -2.56, -2.5, 0.6, 0.93, 0.85, 1.5))},
    ix: {dash: '#2a2a2c', trim: '#3a3a3e', hoodY: 0.66, wheel: 4, cluster: 'pod', upright: true, long: true}
  }),
  // The 1998 Buick LeSabre Custom (the 1992-99 H-body): the 3800 Series II V6, front drive, a four-speed 4T65-E
  // automatic (no manual was ever offered), a soft, floaty ride and a long trunk. The gears below are GM's Getrag
  // five-speed from the front-drive N-bodies, which Bill can graft in.
  lesabre98: rosterCar('lesabre98', {
    short: 'LeSabre', year: 1998, drive: 'front', mass: 1560, r: 0.34, fd: 3.94, gears: [3.5, 2.05, 1.32, 0.97, 0.72], rev: 3.29,
    hp: 205, hpRpm: 5200, peakTq: 312, tqPeak: 4000, idle: 650, redline: 5800, gaugeMax: 7000, wb: 2.81, front: 0.63, cyl: 6, inertia: 3,
    grip: [0.875, 0.875], eyeH: 1.12, eyeHor: 0.45, paint: '#8e1b22', cgH: 0.6, dragMul: 1.05, lowFrac: 0.7, idleTq: 0.38, bodyRoll: 0.14,
    stallRpm: 2100,
    engine: '3800 Series II V6: 205 hp at 5,200 rpm, 312 Nm at 4,000 rpm', note: 'No clutch: R, N, D and it shifts itself. Soft and floaty, with plenty of low-down shove. Bill can graft in a Getrag five-speed',
    blurb: 'A 1998 Buick LeSabre Custom: dark cherry red, a velour bench, the bulletproof 3800 V6 and a ride like a waterbed.',
    shape: {track: 0.785, tw: 0.12, axles: [-1.28, 1.53], parts: parts(
      full('p', -2.54, 0.95, 0.94, 0.3, 0.92), full('p', 0.95, 1.9, 0.93, 0.3, 0.86), nose(1.9, 2.54, 0.92, 0.3, 0.76, 0.45),
      sym('hl', 2.46, 2.55, 0.5, 0.86, 0.6, 0.72), full('c', 2.5, 2.57, 0.42, 0.5, 0.72),                                      // headlamps, the chrome waterfall grille
      full('k', 2.48, 2.6, 0.93, 0.3, 0.48), full('k', -2.6, -2.48, 0.93, 0.3, 0.48), sym('k', -2.3, 2.3, 0.94, 0.955, 0.5, 0.56),   // bumpers, side molding
      full('g', 0.55, 0.95, 0.86, 0.92, 1.12), full('g', 0.15, 0.55, 0.86, 0.92, 1.32),                                        // the raked windshield, in two steps
      full('g', -1.25, 0.15, 0.88, 0.92, 1.38), full('r', -1.2, 0.2, 0.86, 1.38, 1.42),                                         // side glass, roof
      full('g', -1.6, -1.25, 0.85, 0.92, 1.25), full('g', -1.85, -1.6, 0.85, 0.92, 1.06),                                       // the sloped rear window
      full('p', -2.54, -1.85, 0.93, 0.92, 0.97),                                                                                // the long trunk lid
      full('tr', -2.56, -2.54, 0.4, 0.7, 0.84), sym('tl', -2.56, -2.54, 0.4, 0.92, 0.68, 0.86))},                                // full-width tail lamps
    ix: {dash: '#3b342e', trim: '#5a4e42', hoodY: 0.6, long: true, wheel: 4, cluster: 'box'}
  }),
  // Ford Explorer, the two that made the SUV boom: the 1991-94 original (here an Eddie Bauer) and the 1995-2001 with
  // the SOHC 4.0. Both with the Mazda M5OD five-speed, driving the rear wheels.
  explorer91: rosterCar('explorer91', {
    short: 'Explorer', year: 1991, drive: 'rear', mass: 1850, r: 0.37, fd: 3.73, gears: [3.97, 2.14, 1.36, 1.0, 0.82], rev: 3.58,
    hp: 155, hpRpm: 4200, peakTq: 298, tqPeak: 2400, idle: 700, redline: 5000, gaugeMax: 6000, wb: 2.84, front: 0.55, cyl: 6, inertia: 3,
    grip: [0.815, 0.815], eyeH: 1.38, eyeHor: 0.47, paint: '#1f4a32', cgH: 0.8, dragMul: 1.35, lowFrac: 0.76, idleTq: 0.35,
    engine: '4.0 OHV V6: 155 hp at 4,200 rpm, 298 Nm at 2,400 rpm', note: 'Tall, heavy and top-heavy. Lots of low-down pull and not much else',
    blurb: 'A 1991 Explorer Eddie Bauer: the two-tone four-door that started the SUV boom, with the pushrod 4.0 V6 and a five-speed.',
    shape: {track: 0.78, tw: 0.14, axles: [-1.3, 1.54], parts: parts(
      full('p', -2.34, 1.35, 0.89, 0.45, 1.1), full('p', 1.35, 2.25, 0.89, 0.45, 1.06), full('p', 2.25, 2.34, 0.87, 0.45, 1.0),
      full('c', 2.33, 2.36, 0.5, 0.7, 0.98), sym('hl', 2.33, 2.36, 0.52, 0.85, 0.8, 0.96), full('c', 2.34, 2.42, 0.89, 0.45, 0.58), full('c', -2.42, -2.34, 0.89, 0.45, 0.58),
      full('k', -2.36, 2.36, 0.895, 0.58, 0.68),
      full('g', -2.0, 1.2, 0.86, 1.1, 1.7), full('r', -2.05, 1.0, 0.86, 1.7, 1.78), sym('k', -1.8, 0.7, 0.6, 0.7, 1.78, 1.82),
      sym('tl', -2.36, -2.34, 0.62, 0.88, 0.85, 1.25))},
    ix: {dash: '#3a332a', trim: '#4a4135', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true, long: true}
  }),
  explorer98: rosterCar('explorer98', {
    short: 'Explorer', year: 1998, drive: 'rear', mass: 1950, r: 0.37, fd: 3.73, gears: [3.97, 2.14, 1.36, 1.0, 0.82], rev: 3.58,
    hp: 205, hpRpm: 5250, peakTq: 312, tqPeak: 3000, idle: 700, redline: 5750, gaugeMax: 7000, wb: 2.84, front: 0.55, cyl: 6, inertia: 3.2,
    grip: [0.845, 0.845], eyeH: 1.38, eyeHor: 0.47, paint: '#7a1f24', cgH: 0.8, dragMul: 1.3, lowFrac: 0.72, idleTq: 0.35,
    engine: '4.0 SOHC V6: 205 hp at 5,250 rpm, 312 Nm at 3,000 rpm', note: 'The overhead-cam 4.0 revs out far better than the old pushrod. Still tall',
    blurb: 'A 1998 Explorer XLT: the rounder second generation, gray lower cladding, the 205 hp SOHC V6 and a rare five-speed.',
    shape: {track: 0.78, tw: 0.14, axles: [-1.3, 1.54], parts: parts(
      full('p', -2.4, 1.3, 0.9, 0.45, 1.1), full('p', 1.3, 2.2, 0.9, 0.45, 1.05), full('p', 2.2, 2.4, 0.88, 0.45, 0.96),
      full('c', 2.37, 2.4, 0.48, 0.62, 0.9), sym('hl', 2.3, 2.38, 0.5, 0.86, 0.78, 0.94), full('k', -2.42, 2.42, 0.905, 0.45, 0.66),
      full('g', -2.05, 1.15, 0.87, 1.1, 1.72), full('r', -2.1, 0.95, 0.87, 1.72, 1.8), sym('k', -1.85, 0.65, 0.6, 0.7, 1.8, 1.84),
      sym('tl', -2.42, -2.4, 0.62, 0.88, 0.85, 1.28))},
    ix: {dash: '#26272a', trim: '#34353a', hoodY: 0.64, wheel: 4, cluster: 'pod', upright: true, long: true}
  }),
  // The 2003-2005 Lincoln Aviator (here a 2004 with all-wheel drive): the Explorer's luxury cousin, with the Mustang
  // Mach 1's 32-valve DOHC 4.6 V8 (302 hp), a satin waterfall grille, wood and leather, full-time AWD sending about 35%
  // forward, and a five-speed automatic (no manual was offered). 4.91 m long, 1.90 wide, 1.84 high with the rails,
  // axles 2.89 m apart, 245/65R17 tires. The gears below are the Mach 1's TR-3650 five-speed, which Bill can graft in.
  aviator04: rosterCar('aviator04', {
    short: 'Aviator', year: 2004, drive: 'awd', awdFront: 0.35, mass: 2250, r: 0.375, fd: 3.73, gears: [3.38, 2.0, 1.32, 1.0, 0.67], rev: 3.53,
    hp: 302, hpRpm: 5750, peakTq: 407, tqPeak: 3250, idle: 650, redline: 6000, gaugeMax: 7000, wb: 2.89, front: 0.52, cyl: 8, inertia: 3.2,
    grip: [0.863, 0.863], eyeH: 1.4, eyeHor: 0.47, paint: '#2e4a3c', cgH: 0.78, dragMul: 1.3, lowFrac: 0.72, idleTq: 0.38, stallRpm: 2200,
    engine: '4.6 DOHC 32-valve V8: 302 hp at 5,750 rpm, 407 Nm at 3,250 rpm', note: 'No clutch: R, N, D and it shifts itself. Heavy and plush, with a proper V8 under the hood. Bill can graft in a Mach 1 five-speed',
    blurb: 'A 2004 Lincoln Aviator: the Explorer in a tuxedo, with the Mach 1\'s 32-valve V8, a satin waterfall grille, wood and leather, all-wheel drive and a five-speed automatic.',
    shape: {track: 0.785, tw: 0.13, axles: [-1.27, 1.62], hub: '#c8c8c4', parts: parts(
      full('p', -2.42, 1.4, 0.92, 0.42, 1.12), full('p', 1.4, 2.2, 0.92, 0.42, 1.06), nose(2.2, 2.44, 0.9, 0.45, 0.98),
      full('c', 2.43, 2.47, 0.42, 0.56, 0.96), sym('k', 2.468, 2.476, 0.06, 0.17, 0.6, 0.92), sym('k', 2.468, 2.476, 0.24, 0.35, 0.6, 0.92),   // the waterfall grille
      sym('hl', 2.42, 2.47, 0.48, 0.86, 0.76, 0.95),                                                                         // quad lamps in one housing
      full('k', 2.44, 2.5, 0.92, 0.42, 0.6), full('c', 2.49, 2.51, 0.86, 0.58, 0.62),                                     // front bumper and its bright strip
      sym('c', -2.3, 2.2, 0.92, 0.93, 0.6, 0.63),                                                                            // bright side molding
      full('g', 1.16, 1.4, 0.88, 1.06, 1.34), full('g', 0.93, 1.16, 0.88, 1.06, 1.56), full('g', 0.7, 0.93, 0.88, 1.06, 1.76),   // the raked windshield, in three steps
      full('g', -2.1, 0.7, 0.89, 1.12, 1.76), full('p', -2.42, -2.1, 0.9, 1.12, 1.76),                                     // side glass, D-pillars
      sym('rk', -0.36, -0.22, 0.8, 0.897, 1.12, 1.76), sym('rk', -1.46, -1.32, 0.8, 0.897, 1.12, 1.76),                     // black B- and C-pillars
      sym('ks', 0.18, 0.32, 0.92, 0.935, 0.97, 1.01), sym('ks', -0.98, -0.84, 0.92, 0.935, 0.97, 1.01),                     // door handles
      full('r', -2.2, 0.85, 0.88, 1.76, 1.82), sym('c', -1.9, 0.6, 0.6, 0.7, 1.82, 1.86),                                  // roof, satin rails
      sym('k', 0.62, 0.78, 0.92, 1.05, 1.2, 1.32),                                                                           // mirrors
      full('g', -2.44, -2.42, 0.7, 1.2, 1.68), sym('tl', -2.45, -2.42, 0.62, 0.9, 0.85, 1.3), full('c', -2.45, -2.43, 0.62, 1.0, 1.1),   // liftgate glass, tall lamps, the bright bar between them
      full('k', -2.5, -2.42, 0.92, 0.42, 0.6))},
    ix: {dash: '#2b2622', trim: '#5a3d28', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true, long: true}
  }),
  // Volkswagen Beetle, three generations: the air-cooled original (a 1967 with the 1500), the 1998-2010 New Beetle on
  // Golf parts, and the 2012-2019 A5 Beetle with the 2.0 TSI
  beetle67: rosterCar('beetle67', {
    fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
    short: 'Beetle', year: 1967, drive: 'rear', rearEngine: true, mass: 840, r: 0.3, fd: 4.125, gears: [3.8, 2.06, 1.32, 0.89], rev: 3.88, gate: 'p4',
    hp: 40, hpRpm: 4000, peakTq: 90, tqPeak: 2600, idle: 850, redline: 4500, gaugeMax: 6000, wb: 2.4, front: 0.42, cyl: 4, inertia: 3,
    grip: [0.77, 0.77], balance: 0.8, rearStiff: 1.2, eyeH: 1.15, eyeHor: 0.46, paint: '#6fa3c7', lowFrac: 0.72, cgH: 0.55, dragMul: 2.0, aircooled: true,
    engine: '1500 air-cooled flat four: 44 hp (53 hp gross) at 4,000 rpm, 98 Nm at 2,600 rpm', note: 'Slow, noisy, tail-heavy and impossible not to love. Lift mid-corner and it bites',
    blurb: 'A 1967 Beetle: the one-year-only 1500 with its 12-volt electrics, the engine clattering behind you and a four-speed on a long wobbly stick.',
    shape: {track: 0.66, tw: 0.1, axles: [-1.25, 1.15], parts: parts(
      full('p', -1.9, 1.2, 0.72, 0.35, 0.85), full('p', 1.2, 1.85, 0.65, 0.42, 0.82), full('p', 1.85, 2.0, 0.55, 0.42, 0.7),
      sym('p', 1.0, 1.9, 0.6, 0.79, 0.3, 0.72), sym('p', -1.95, -0.95, 0.6, 0.79, 0.3, 0.75), sym('hl', 1.86, 1.9, 0.55, 0.72, 0.62, 0.72),
      sym('k', -0.95, 1.0, 0.72, 0.8, 0.32, 0.36), full('c', 2.0, 2.06, 0.75, 0.35, 0.45), full('c', -2.06, -2.0, 0.75, 0.35, 0.45),
      full('g', -0.5, 0.95, 0.68, 0.85, 1.42), full('r', -0.55, 0.7, 0.66, 1.42, 1.5), full('g', -1.1, -0.5, 0.62, 0.85, 1.2),
      full('p', -2.0, -1.1, 0.6, 0.4, 0.92), sym('tl', -1.96, -1.94, 0.62, 0.75, 0.55, 0.68))},
    ix: {dash: '#5f8fb2', trim: '#2a2a2c', hoodY: 0.66, wheel: 3, cluster: 'box', upright: true}
  }),
  beetle99: rosterCar('beetle99', {
    short: 'New Beetle', year: 1999, drive: 'front', mass: 1270, r: 0.31, fd: 3.94, gears: [3.3, 1.94, 1.31, 1.03, 0.84], rev: 3.06,
    hp: 150, hpRpm: 5700, peakTq: 210, tqPeak: 1750, idle: 800, redline: 6500, gaugeMax: 8000, wb: 2.51, front: 0.62, cyl: 4, inertia: 4,
    grip: [0.935, 0.935], eyeH: 1.15, eyeHor: 0.45, paint: '#f1c232', frontDriveShare: 0.5, lowFrac: 0.8, dragMul: 1.05,
    stockTurbo: true, boostPsi: 10, spoolLo: 1600, spoolHi: 2600, offBoost: 0.7,
    engine: '1.8T twenty-valve turbo four: 150 hp at 5,700 rpm, 210 Nm from 1,750 rpm', note: 'A Golf under a bubble. Torquey, comfortable, and a flower vase on the dash',
    blurb: 'A 1999 New Beetle: the retro bubble on Golf parts, a dome roof, and a dashboard so deep you could park a second car on it.',
    shape: {track: 0.75, tw: 0.11, axles: [-1.22, 1.29], parts: parts(
      full('p', -2.0, 1.4, 0.86, 0.38, 0.88), full('p', 1.4, 2.0, 0.8, 0.38, 0.8), full('p', 2.0, 2.04, 0.6, 0.45, 0.65),
      sym('hl', 1.8, 2.0, 0.55, 0.82, 0.66, 0.8), full('k', -2.06, 2.06, 0.865, 0.38, 0.46),
      full('g', -0.7, 1.15, 0.8, 0.88, 1.45), full('r', -0.75, 0.6, 0.78, 1.45, 1.52), full('g', -1.6, -0.7, 0.76, 0.88, 1.25),
      full('p', -2.04, -1.6, 0.84, 0.88, 0.95), sym('tl', -2.05, -2.03, 0.5, 0.8, 0.7, 0.85))},
    ix: {dash: '#202024', trim: '#2c2c31', hoodY: 0.66, wheel: 4, cluster: 'pod'}
  }),
  beetle13: rosterCar('beetle13', {
    short: 'Beetle Turbo', year: 2013, drive: 'front', mass: 1400, r: 0.33, fd: 3.65, gears: [3.36, 2.09, 1.47, 1.1, 0.87, 0.73], rev: 3.5, gate: 'l6',
    hp: 200, hpRpm: 5100, peakTq: 280, tqPeak: 1700, idle: 750, redline: 6500, gaugeMax: 8000, wb: 2.54, front: 0.62, cyl: 4, inertia: 4,
    grip: [1.03, 1.03], eyeH: 1.12, eyeHor: 0.44, paint: '#c4161c', frontDriveShare: 0.5, lowFrac: 0.85,
    stockTurbo: true, boostPsi: 14, spoolLo: 1500, spoolHi: 2500, offBoost: 0.65,
    engine: '2.0 TSI turbo four: 200 hp at 5,100 rpm, 280 Nm from 1,700 rpm', note: 'Lower, flatter and meaner. A GTI engine and a rear spoiler',
    blurb: 'A 2013 Beetle Turbo: the A5 shape with a flatter roof, the GTI\'s 2.0 TSI, a spoiler and a six-speed. The DSG was an option.',
    shape: {track: 0.78, tw: 0.12, axles: [-1.25, 1.29], parts: parts(
      full('p', -2.14, 1.45, 0.91, 0.38, 0.9), full('p', 1.45, 2.05, 0.88, 0.38, 0.84), full('p', 2.05, 2.14, 0.82, 0.42, 0.72),
      sym('hl', 1.9, 2.1, 0.5, 0.86, 0.7, 0.84), full('k', -2.16, 2.16, 0.915, 0.38, 0.48),
      full('g', -0.85, 1.2, 0.84, 0.9, 1.42), full('r', -0.9, 0.55, 0.84, 1.42, 1.48), full('g', -1.7, -0.85, 0.8, 0.9, 1.25),
      full('p', -2.14, -1.7, 0.88, 0.9, 0.98), full('s', -2.1, -1.85, 0.8, 1.02, 1.05), sym('tl', -2.16, -2.14, 0.55, 0.86, 0.78, 0.92))},
    ix: {dash: '#1a1a1d', trim: '#282830', hoodY: 0.66, wheel: 3, cluster: 'pod'}
  }),
  // Three-wheelers, ridden astride with handlebars (bike: see drawBikeView), with a rider on board (the r* parts).
  // mass includes the rider. shape.trike puts a single wheel at the front axle.
  // The lone front wheel grips well below the rear pair and the rider sits low (cgH), so lifting, braking or a
  // downshift in a turn never swaps ends: it pushes wide at the front instead (which also keeps the lean down).
  // The Honda ATC110: Honda's All Terrain Cycle, a 105cc single on huge low-pressure balloon tires, a four-speed foot
  // shifter worked through an automatic centrifugal clutch (autoClutch: no clutch lever, it bites as the revs rise and
  // lets go at idle, so it cannot stall), shifted one gear at a time (sequential), no reverse, and a pull-start.
  atc110: rosterCar('atc110', {tank: 5,
    fuel: 'carb',   // a carbureted single: no rev limiter, it revs until the valves float (its own carb parts stay in ATC_PARTS)
    short: 'ATC110', year: 1981, drive: 'rear', mass: 177, r: 0.27, fd: 14.6, gears: [3.18, 1.88, 1.35, 1.09], rev: 3.18, gate: 'seq4',
    hp: 7, hpRpm: 7500, peakTq: 7.6, tqPeak: 5500, idle: 1600, redline: 9000, gaugeMax: 10000, wb: 1.15, front: 0.35, cyl: 1, inertia: 8,
    grip: [0.55, 0.85], balance: 0.65, eyeH: 1.35, eyeHor: 0.42, paint: '#c4161c', lowFrac: 0.6, cgH: 0.4, dragMul: 6, idleTq: 0,
    autoClutch: true, sequential: true, noReverse: true, offGrip: 0.95, offDrag: 0.3, overRev: 3, trikeTips: true, tipAccel: 9.2, wheelieA: 3.2,
    engine: '105cc single, air-cooled: 7 hp at 7,500 rpm, 7.6 Nm at 5,500 rpm', note: 'Auto clutch, foot shifter, no reverse. Floats over grass and dirt; tips over if you look at it wrong',
    blurb: 'A 1981 Honda ATC110: the three-wheeler every farm kid wanted. Balloon tires, a pull-start and a foot shift with no clutch lever.',
    rider: {hat: '#d8d4c8', top: '#2c4a7a', legs: '#3a4f6e', hands: '#1a1a1a'},
    shape: {trike: true, track: 0.38, tw: 0.13, axles: [-0.55, 0.6], parts: parts(
      full('p', 0.35, 0.95, 0.2, 0.5, 0.58), full('p', -0.95, -0.2, 0.52, 0.58, 0.66), full('k', -0.3, 0.3, 0.14, 0.28, 0.6),
      full('p', 0.0, 0.35, 0.16, 0.66, 0.82), full('k', -0.6, 0.05, 0.16, 0.66, 0.78), full('c', 0.38, 0.42, 0.38, 0.95, 0.98),
      full('hl', 0.42, 0.5, 0.08, 0.9, 1.0), sym('c', -0.75, -0.35, 0.12, 0.18, 0.4, 0.46),
      sym('rp', -0.25, 0.25, 0.1, 0.26, 0.7, 0.88), sym('rp', 0.12, 0.28, 0.18, 0.3, 0.32, 0.88), full('rj', -0.38, -0.08, 0.2, 0.86, 1.32),
      sym('rj', -0.2, 0.36, 0.21, 0.3, 1.0, 1.12), sym('rs', 0.34, 0.44, 0.31, 0.42, 0.93, 1.01), full('rh', -0.36, -0.06, 0.14, 1.32, 1.6),
      full('g', -0.08, -0.05, 0.1, 1.4, 1.52))},
    ix: {bike: {eye: {u: -0.18, z: 1.35}, bar: {u: 0.4, z: 0.97, hw: 0.38}, pivot: 0.45, tank: [0.0, 0.35, 0.16, 0.66, 0.82], front: {u: 0.6, r: 0.27, w: 0.13},
      fender: [0.3, 0.95, 0.2, 0.5, 0.58], nacelle: true, knees: {u: 0.22, v: 0.27, z: 0.86}}}
  }),
  // A two-wheeler: the 2002 Honda CR250R motocross bike, a 249cc two-stroke. It shares the three-wheelers' handling and
  // handlebar view, but shape.bike gives it one wheel per axle and it leans into a turn (see trikeStep). It has a real clutch.
  cr250: rosterCar('cr250', {tank: 8,
    fuel: 'carb',   // a carbureted two-stroke
    short: 'CR250R', year: 2002, drive: 'rear', mass: 172, r: 0.33, fd: 9.7, gears: [1.93, 1.56, 1.29, 1.09, 0.92], rev: 3, gate: 'seq5',
    hp: 46, hpRpm: 8000, peakTq: 41, tqPeak: 7000, idle: 1500, redline: 9000, gaugeMax: 11000, wb: 1.46, front: 0.42, cyl: 1, inertia: 8,
    grip: [0.6, 0.95], balance: 0.72, eyeH: 1.6, eyeHor: 0.42, paint: '#d3121a', lowFrac: 0.35, cgH: 0.55, dragMul: 3, idleTq: 0,
    sequential: true, noReverse: true, offGrip: 0.98, offDrag: 0.25, trikeTips: true, tipAccel: 9, wheelieA: 5.5,
    engine: '249cc two-stroke single, liquid-cooled: 46 hp at 8,000 rpm, 41 Nm at 7,000 rpm', note: 'Nothing, nothing, then all of it at once. A real clutch and a foot shifter, one click at a time. Leans into turns; ask too much of the tires and you are on the ground',
    blurb: 'A 2002 Honda CR250R: an aluminum-framed motocross bike with a ring-ding two-stroke, no lights and no manners.',
    rider: {hat: '#f0efe8', top: '#d3121a', legs: '#23262c', hands: '#161616'},
    shape: {trike: true, bike: true, track: 0, tw: 0.055, axles: [-0.72, 0.74], parts: parts(
      full('k', -0.2, 0.25, 0.12, 0.25, 0.62), full('c', -0.16, 0.5, 0.04, 0.6, 0.72), full('p', -0.05, 0.38, 0.13, 0.72, 0.92),
      sym('p', 0.1, 0.4, 0.13, 0.22, 0.6, 0.85), full('k', -0.62, 0.02, 0.1, 0.84, 0.94), full('p', -1.0, -0.45, 0.09, 0.84, 0.89),
      full('p', 0.55, 1.02, 0.08, 0.72, 0.76), full('w', 0.62, 0.66, 0.1, 0.85, 1.1), sym('c', 0.6, 0.66, 0.05, 0.09, 0.33, 0.98),
      full('c', 0.46, 0.5, 0.38, 1.12, 1.15), full('c', 0.47, 0.5, 0.03, 0.95, 1.12), sym('c', -0.72, -0.1, 0.06, 0.09, 0.3, 0.37),
      full('c', -0.2, -0.12, 0.03, 0.35, 0.82), [['k', -0.8, -0.1, 0.12, 0.19, 0.62, 0.7]], sym('c', -0.05, 0.05, 0.1, 0.28, 0.36, 0.39),
      sym('k', 0.02, 0.3, 0.16, 0.26, 0.34, 0.46), sym('rp', 0.08, 0.22, 0.16, 0.26, 0.46, 1.02), sym('rp', -0.3, 0.2, 0.1, 0.22, 0.92, 1.06),
      full('rj', -0.4, -0.1, 0.2, 1.03, 1.5), sym('rj', -0.2, 0.38, 0.21, 0.3, 1.2, 1.32), sym('rs', 0.4, 0.5, 0.3, 0.4, 1.12, 1.2),
      full('rh', -0.38, -0.06, 0.14, 1.5, 1.78), full('g', -0.08, -0.04, 0.1, 1.58, 1.7))},
    ix: {bike: {eye: {u: -0.2, z: 1.62}, bar: {u: 0.48, z: 1.14, hw: 0.38}, pivot: 0.5, tank: [-0.05, 0.38, 0.13, 0.72, 0.92], front: {u: 0.74, r: 0.33, w: 0.055},
      fender: [0.55, 1.02, 0.08, 0.72, 0.76], nacelle: false, knees: {u: 0.22, v: 0.25, z: 1.02}}}
  }),
  // The Mazda-Go DA (1931): Mazda's first vehicle, a three-wheeled truck that is a motorcycle at the front and a wooden
  // cargo bed at the back, a 482cc single with a three-speed and reverse.
  mazdago: rosterCar('mazdago', {tank: 9,
    fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
    short: 'Mazda-Go', year: 1931, drive: 'rear', mass: 520, r: 0.33, fd: 7.3, gears: [3.1, 1.75, 1.0], rev: 3.5, gate: 'h3',
    hp: 10, hpRpm: 3200, peakTq: 26, tqPeak: 2000, idle: 700, redline: 3800, gaugeMax: 5000, wb: 1.9, front: 0.3, cyl: 1, inertia: 2.5,
    grip: [0.48, 0.8], balance: 0.6, eyeH: 1.55, eyeHor: 0.42, paint: '#2a3550', lowFrac: 0.7, cgH: 0.5, dragMul: 3, idleTq: 0.35,
    offGrip: 0.85, offDrag: 0.6, trikeTips: true, tipAccel: 8.0, wheelieA: 2.2,
    engine: '482cc single, air-cooled: 10 hp at 3,200 rpm, 26 Nm at 2,000 rpm', note: 'The first Mazda. A motorcycle that carries 400 kg. Slow, loud and proud',
    blurb: 'A 1931 Mazda-Go DA: the three-wheeled truck Toyo Kogyo built before it ever made a car. Handlebars, a saddle, a wooden bed and a thumping single.',
    rider: {hat: '#4a3b2a', top: '#5a4a36', legs: '#2e2a26', hands: '#c9a27a'},
    shape: {trike: true, track: 0.45, tw: 0.09, axles: [-0.75, 1.15], parts: parts(
      full('k', 1.05, 1.2, 0.05, 0.4, 1.05), full('p', 0.95, 1.4, 0.12, 0.62, 0.7), full('k', -0.1, 0.4, 0.2, 0.3, 0.75),
      full('p', -0.05, 0.55, 0.16, 0.85, 1.0), full('k', -0.45, -0.1, 0.16, 0.85, 0.92), full('c', 0.62, 0.66, 0.36, 1.05, 1.08),
      full('hl', 0.75, 0.85, 0.1, 1.0, 1.12), full('wd', -1.5, -0.5, 0.6, 0.6, 0.66), sym('wd', -1.5, -0.5, 0.56, 0.6, 0.66, 0.95),
      full('wd', -0.55, -0.5, 0.6, 0.66, 1.0), full('wd', -1.5, -1.45, 0.6, 0.66, 0.95), sym('p', -1.05, -0.45, 0.38, 0.6, 0.55, 0.62),
      sym('rp', -0.4, 0.1, 0.1, 0.25, 0.86, 1.02), sym('rp', 0.05, 0.2, 0.18, 0.3, 0.45, 1.02), full('rj', -0.45, -0.15, 0.2, 1.0, 1.5),
      sym('rj', -0.3, 0.6, 0.2, 0.3, 1.12, 1.24), sym('rs', 0.58, 0.68, 0.28, 0.38, 1.04, 1.11), full('rh', -0.42, -0.12, 0.13, 1.5, 1.72),
      full('rh', -0.14, -0.04, 0.13, 1.62, 1.66))},
    ix: {bike: {eye: {u: -0.28, z: 1.58}, bar: {u: 0.64, z: 1.07, hw: 0.36}, pivot: 0.75, tank: [-0.05, 0.55, 0.16, 0.85, 1.0], front: {u: 1.15, r: 0.33, w: 0.09},
      fender: [0.95, 1.4, 0.12, 0.62, 0.7], fork: true, knees: {u: 0.12, v: 0.27, z: 1.02}}}
  }),
  // The US-built Mk1 Rabbits: the hatchback, and the little front-drive pickup with its famous 1.6 diesel
  rabbit83: rosterCar('rabbit83', {
    fuel: 'mech',   // mechanical injection (Bosch CIS, or the diesel's injection pump): no ECU either
    short: 'Rabbit', year: 1983, drive: 'front', mass: 840, r: 0.28, fd: 3.89, gears: [3.45, 1.94, 1.29, 0.91, 0.75], rev: 3.17,
    hp: 74, hpRpm: 5000, peakTq: 122, tqPeak: 3000, idle: 850, redline: 6000, gaugeMax: 7000, wb: 2.4, front: 0.62, cyl: 4, inertia: 4,
    grip: [0.895, 0.895], eyeH: 1.15, eyeHor: 0.45, paint: '#2d4a6e', gate: 'l5', frontDriveShare: 0.5,
    engine: '1.7 eight valve: 74 hp at 5,000 rpm, 122 Nm at 3,000 rpm', note: 'Built in Pennsylvania, light, simple and slow. Wring it out',
    blurb: 'A 1983 VW Rabbit: the American-built Golf, with square headlights, big five-mile-an-hour bumpers and a 1.7 that needs every rev.',
    shape: {track: 0.7, tw: 0.1, axles: [-1.2, 1.2], parts: parts(
      full('p', -1.9, 1.9, 0.81, 0.3, 0.82), full('k', 1.9, 1.92, 0.78, 0.55, 0.78), sym('hl', 1.92, 1.94, 0.42, 0.74, 0.6, 0.72),
      full('k', 1.9, 2.06, 0.82, 0.3, 0.48), full('k', -2.06, -1.9, 0.82, 0.3, 0.48),
      sym('k', -1.55, -0.85, 0.81, 0.84, 0.3, 0.6), sym('k', 0.85, 1.55, 0.81, 0.84, 0.3, 0.6),
      full('g', -1.6, 0.6, 0.78, 0.82, 1.3), full('r', -1.55, 0.5, 0.78, 1.3, 1.36), full('p', -1.9, -1.6, 0.81, 0.82, 0.92),
      sym('tl', -1.92, -1.9, 0.4, 0.78, 0.6, 0.78))},
    ix: {dash: '#1c1c1c', trim: '#2c2a28', hoodY: 0.655, wheel: 4, cluster: 'box', upright: true}
  }),
  rabbitpu: rosterCar('rabbitpu', {
    fuel: 'mech',   // mechanical injection (Bosch CIS, or the diesel's injection pump): no ECU either
    short: 'Rabbit Pickup', year: 1983, drive: 'front', mass: 950, r: 0.29, fd: 3.89, gears: [3.45, 2.12, 1.44, 1.04, 0.8], rev: 3.17,
    hp: 52, hpRpm: 4800, peakTq: 96, tqPeak: 2500, idle: 850, redline: 5000, gaugeMax: 6000, wb: 2.62, front: 0.6, cyl: 4, inertia: 2.5,
    grip: [0.865, 0.865], eyeH: 1.2, eyeHor: 0.46, paint: '#bfa47a', gate: 'l5', frontDriveShare: 0.5, diesel: true, idleTq: 0.4, lowFrac: 0.7,
    engine: '1.6 diesel: 52 hp at 4,800 rpm, 96 Nm at 2,500 rpm', note: 'Fifty miles to the gallon and zero to sixty some time this week',
    blurb: "A 1983 VW Rabbit Pickup: a Rabbit's nose on a little bed, with the non-turbo 1.6 diesel. It clatters, it smokes, it never dies.",
    shape: {track: 0.71, tw: 0.1, axles: [-1.42, 1.2], parts: parts(
      full('p', -2.25, 1.9, 0.81, 0.3, 0.82), full('k', 1.9, 1.92, 0.78, 0.55, 0.78), sym('hl', 1.92, 1.94, 0.42, 0.74, 0.6, 0.72),
      full('k', 1.9, 2.06, 0.82, 0.3, 0.48), full('k', -2.4, -2.25, 0.82, 0.3, 0.48),
      sym('k', -1.77, -1.07, 0.81, 0.84, 0.3, 0.6), sym('k', 0.85, 1.55, 0.81, 0.84, 0.3, 0.6),
      full('g', -0.25, 0.65, 0.78, 0.82, 1.3), full('r', -0.2, 0.55, 0.78, 1.3, 1.36), full('p', -0.38, -0.25, 0.8, 0.82, 1.32),
      full('i', -2.2, -0.38, 0.72, 0.82, 0.84), sym('p', -2.25, -0.38, 0.72, 0.81, 0.84, 1.06), full('p', -2.25, -2.17, 0.72, 0.84, 1.06),
      sym('tl', -2.27, -2.25, 0.55, 0.8, 0.7, 0.9))},
    ix: {dash: '#1c1c1c', trim: '#2c2a28', hoodY: 0.655, wheel: 4, cluster: 'box', upright: true}
  })
});

