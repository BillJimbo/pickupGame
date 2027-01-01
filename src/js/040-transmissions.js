/* ---------- transmissions ---------- */
// Every car has a factory transmission and maybe others it can be swapped to. 'manual' runs the car's own gears (for a car
// that only ever came as an automatic, that is an aftermarket conversion), 'auto' is a torque-converter automatic with
// its own ratios (a factory option, or the factory fit), and 'dct' is the C8's dual-clutch, which shifts itself through
// the car's own eight gears. Automatics are a little slower than the manual; the dual-clutch is quicker.
const FACTORY_BOX = {svx92: 'auto', gn87: 'auto', caprice85: 'auto', caprice94: 'auto', crv07: 'auto', odyssey10: 'auto', lesabre98: 'auto', aviator04: 'auto', vette8: 'dct'};
mergeCarDefs(FACTORY_BOX, d => d.factoryBox === 'manual' ? undefined : d.factoryBox);   // the cars added with defineCar (see 020-roster-cars.js)
const AUTO_BOX = {
  pickup: {gears: [2.45, 1.45, 1.0, 0.69]}, celica: {gears: [2.81, 1.55, 1.0, 0.69]}, ram: {gears: [2.45, 1.45, 1.0, 0.69], fd: 3.42},
  ae86: {gears: [2.45, 1.45, 1.0, 0.69]}, civic88: {gears: [2.53, 1.48, 1.0, 0.73]}, miata90: {gears: [2.84, 1.54, 1.0, 0.7]}, s13: {gears: [2.78, 1.54, 1.0, 0.69]},
  fox87: {gears: [2.4, 1.47, 1.0, 0.67]}, camaro86: {gears: [3.06, 1.63, 1.0, 0.7]}, cabrio90: {gears: [2.71, 1.5, 1.0]}, cabrio01: {gears: [2.71, 1.44, 1.0, 0.74]},
  rabbit83: {gears: [2.55, 1.45, 1.0]}, supra3: {gears: [2.8, 1.53, 1.0, 0.7]}, gn87: {gears: [2.74, 1.57, 1.0, 0.67]}, z3290: {gears: [2.79, 1.54, 1.0, 0.69]},
  vette1: {gears: [1.76, 1.0], name: 'Powerglide two-speed automatic'}, vette2: {gears: [1.76, 1.0], name: 'Powerglide two-speed automatic'},
  vette4: {gears: [3.06, 1.63, 1.0, 0.7]}, vette5: {gears: [3.06, 1.63, 1.0, 0.7]}, vette6: {gears: [4.03, 2.36, 1.53, 1.15, 0.85, 0.67]},
  vette7: {gears: [4.03, 2.36, 1.53, 1.15, 0.85, 0.67]}, fd93: {gears: [2.84, 1.54, 1.0, 0.7]}, supra4: {gears: [2.8, 1.53, 1.0, 0.7]},
  nsx91: {gears: [2.53, 1.5, 1.0, 0.74]}, caprice66: {gears: [2.48, 1.48, 1.0], name: 'Turbo-Hydramatic three-speed automatic'}, galaxie63: {gears: [2.4, 1.47, 1.0], name: 'Cruise-O-Matic three-speed automatic'},
  caprice85: {gears: [2.74, 1.57, 1.0, 0.67]}, caprice94: {gears: [3.06, 1.63, 1.0, 0.7]},
  grandam73: {gears: [2.48, 1.48, 1.0], name: 'Turbo-Hydramatic three-speed automatic'}, grandam79: {gears: [2.52, 1.52, 1.0]},
  grandam87: {gears: [2.84, 1.6, 1.0]}, grandam93: {gears: [2.84, 1.6, 1.0]}, grandam01: {gears: [2.92, 1.57, 1.0, 0.71]},
  crv97: {gears: [2.72, 1.54, 1.0, 0.71]}, crv03: {gears: [2.72, 1.54, 1.0, 0.71]}, odyssey10: {gears: [2.697, 1.606, 1.071, 0.751, 0.562], fd: 4.31, name: 'five-speed automatic'}, lesabre98: {gears: [2.92, 1.57, 1.0, 0.7], fd: 2.86}, crv07: {gears: [2.652, 1.517, 1.037, 0.738, 0.566], fd: 4.6},
  brat85: {gears: [2.6, 1.55, 1.0], name: 'three-speed automatic'}, f15077: {gears: [2.46, 1.46, 1.0], name: 'Cruise-O-Matic three-speed automatic'}, dmc81: {gears: [2.5, 1.5, 1.0], name: 'three-speed automatic'}, svx92: {gears: [2.785, 1.545, 1.0, 0.694]}, forester11: {gears: [2.785, 1.545, 1.0, 0.694], fd: 4.444}, metro90: {gears: [2.733, 1.473, 1.0], name: 'three-speed automatic'},
  explorer91: {gears: [2.47, 1.47, 1.0, 0.75]}, beetle99: {gears: [2.71, 1.44, 1.0, 0.74]}, explorer98: {gears: [2.47, 1.87, 1.47, 1.0, 0.75]},
  aviator04: {gears: [3.22, 2.29, 1.55, 1.0, 0.71], name: 'five-speed automatic'}
};
mergeCarDefs(AUTO_BOX, d => d.autoBox);
const factoryBox = id => FACTORY_BOX[id] || 'manual';
// Manual cars with a factory dual-clutch option (shifting through the car's own gears): the A5 Beetle's DSG
const DCT_OPTION = {beetle13: true};
mergeCarDefs(DCT_OPTION, d => d.dct || undefined);
// Manual cars with a factory CVT option (checked against the roster: only these two offered one in their generation;
// the CR-V and Forester got CVTs only in later generations). lo and hi are the belt's lowest and tallest ratios, in the
// same terms as the car's gears (times its final drive); launch is the revs its start clutch holds pulling away.
// The Insight's Honda Multimatic arrived for 2001 with a start clutch; the Justy's ECVT (the first CVT sold in America)
// used an electromagnetic powder clutch.
const CVT_OPTION = {
  insight00: {name: 'CVT (Honda Multimatic)', lo: 3.46, hi: 0.62, launch: 4800},
  justy90: {name: 'ECVT (continuously variable)', lo: 3.1, hi: 0.78, launch: 4600},
  wrx16: {name: 'CVT (Sport Lineartronic)', lo: 3.4, hi: 0.56, launch: 3200}
};
mergeCarDefs(CVT_OPTION, d => d.cvt);
// Aftermarket manual swaps (box 'alt'): a different manual with its own ratios and shift gate, in place of the factory one.
// Every car and truck whose own manual has four gears or fewer can have a modern six-speed on a floor shifter (the user,
// 2026-12-31; a five-speed is good enough as it is). The kits are real transmissions, by what they have to fit behind:
//   v8     Tremec T-56 Magnum, for the V8 cars
//   tall   Tremec TR-6060, a shorter first for V8 cars with a tall (low number) axle, and the Bronco
//   truck  ZF S6-650: keeps the crawling first gear the old truck four-speeds have
//   jeep   the later Wrangler's NSG370;  cruiser  the FJ Cruiser's RA60F
//   small  the Aisin AZ6 (Miata, Silvia), for small rear-drive cars and trucks
//   subaru the STI's six-speed, for the BRAT, and turned around in the back of a Beetle
//   fiat   a gearset for the Fiat 500's own little transaxle
const SIX_KITS = {
  v8: {gears: [2.66, 1.78, 1.3, 1.0, 0.8, 0.63], rev: 2.9, price: 3200, name: 'six-speed manual (Tremec)',
    note: 'A modern six-speed on a floor shifter: closer gears, two overdrives for the highway, and a new crossmember, driveshaft and hydraulic clutch to fit it.'},
  tall: {gears: [2.97, 2.07, 1.43, 1.0, 0.84, 0.57], rev: 3.28, price: 3200, name: 'six-speed manual (Tremec TR-6060)',
    note: 'A modern six-speed on a floor shifter: a short first gear to get it moving, two overdrives for the highway, and a new crossmember, driveshaft and hydraulic clutch to fit it.'},
  truck: {gears: [5.79, 3.31, 2.1, 1.31, 1.0, 0.72], rev: 5.38, price: 2900, name: 'six-speed manual (ZF)',
    note: 'A heavy-duty truck six-speed: first still crawls and pulls stumps, the gaps between the rest are smaller, and there is an overdrive for the highway.'},
  jeep: {gears: [4.46, 2.61, 1.72, 1.25, 1.0, 0.84], rev: 4.06, price: 2600, name: 'six-speed manual (Wrangler)',
    note: 'The six-speed from a much newer Wrangler: closer gears, an overdrive, and low range still works.'},
  cruiser: {gears: [4.171, 2.19, 1.488, 1.193, 1.0, 0.799], rev: 3.5, price: 2600, name: 'six-speed manual (FJ Cruiser)',
    note: 'The six-speed from an FJ Cruiser, on an adapter plate: closer gears, and an overdrive so the highway is not a punishment.'},
  small: {gears: [3.626, 2.188, 1.541, 1.213, 1.0, 0.767], rev: 3.437, price: 2000, name: 'six-speed manual (Aisin)',
    note: 'The light six-speed from a Miata: short, close gears that keep a small engine busy, and an overdrive for the highway.'},
  subaru: {gears: [3.636, 2.235, 1.521, 1.137, 0.971, 0.756], rev: 3.545, price: 2400, name: 'six-speed manual (Subaru STI)',
    note: 'The six-speed from an Impreza STI: closer gears and two overdrives.'},
  fiat: {gears: [3.7, 2.35, 1.65, 1.24, 0.98, 0.8], rev: 5.14, price: 1400, name: 'six-speed gearset',
    note: 'Six gears squeezed into the little factory transaxle, so eighteen horsepower never has far to fall between them.'}
};
// The cars whose kit is not the one sixKit would pick from the gears and the torque
const SIX_FOR = {caprice85: 'tall', grandam79: 'tall', gto74: 'tall', mustang78: 'tall', bronco72: 'tall', jeepcj7: 'jeep', lc25: 'cruiser', lc40: 'cruiser', lc55: 'cruiser',
  brat85: 'subaru', beetle67: 'subaru', fiat500: 'fiat'};
// Which six-speed fits this car, or nothing: not for five speeds and up, foot and sequential shifters, electric cars and
// animals (one gear), or the little Mazda-Go delivery trikes
function sixKit(id) {
  const C = CARS[id], n = C.ratios ? Object.keys(C.ratios).filter(k => Number(k) > 0).length : 0;
  if (n < 3 || n > 4 || ![GATES.p4, GATES.h3, GATES.col3].includes(C.gate) || id === 'mazdago' || id === 'ginogo') return null;
  return SIX_FOR[id] || (C.ratios[1] > 5 ? 'truck' : C.peakTq > 300 ? 'v8' : 'small');
}
const ALT_MANUAL = {};
for (const id in CARS) { const k = sixKit(id); if (k) ALT_MANUAL[id] = Object.assign({gate: 'l6'}, SIX_KITS[k]); }
// The gears a transmission runs before any gearing parts: an aftermarket manual's own, or the car's
function baseRatios(id, box) {
  const A = box === 'alt' && ALT_MANUAL[id];
  if (!A) return CARS[id].ratios;
  const r = {}; A.gears.forEach((g, i) => { r[i + 1] = g; }); r.R = A.rev; return r;
}
const isManualBox = box => box === 'manual' || box === 'alt';
// The transmissions a car can have: its factory one first, then the factory automatic option, or a manual conversion
function boxesFor(id) {
  const f = factoryBox(id), out = [f];
  if (f !== 'manual') out.push('manual');
  if (ALT_MANUAL[id]) out.push('alt');
  if (f === 'manual' && AUTO_BOX[id]) out.push('auto');
  if (f === 'manual' && DCT_OPTION[id]) out.push('dct');
  if (f === 'manual' && CVT_OPTION[id]) out.push('cvt');
  return out;
}
const boxOf = (id, m) => (m && m.box && boxesFor(id).includes(m.box)) ? m.box : factoryBox(id);
function boxName(id, box) {
  const n = box === 'auto' ? AUTO_BOX[id].gears.length : CARS[id].gears ? CARS[id].gears.length : Object.keys(CARS[id].ratios).length - 1;
  const words = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'], N = words[n] || n;
  if (box === 'auto') return AUTO_BOX[id].name || `${N}-speed automatic`;
  if (box === 'dct') return `${N}-speed dual-clutch`;
  if (box === 'cvt') return CVT_OPTION[id].name;
  if (box === 'alt') return ALT_MANUAL[id].name;
  return factoryBox(id) === 'manual' ? CARS[id].manualName || `${N}-speed manual` : `${N}-speed manual conversion`;
}
// Fitting a different transmission: a factory automatic option is a straightforward swap; a manual into a car that never had
// one needs a bellhousing, a clutch pedal, a shifter hole and a custom driveshaft
const boxPrice = (id, box) => box === 'alt' ? ALT_MANUAL[id].price : box === 'manual' ? 1800 : box === 'dct' ? 1500 : 900;   // a CVT: as an automatic option
// What a transmission swap does to the live settings (after the parts): the gears, the selector, and how it drives
function applyBox(id, box) {
  CFG.box = box; CFG.dct = box === 'dct'; CFG.auto = !isManualBox(box); CFG.cvt = box === 'cvt' ? CVT_OPTION[id] : null;
  if (box === 'alt') { CFG.ratios = Object.assign({}, baseRatios(id, box)); CFG.gate = GATES[ALT_MANUAL[id].gate]; return; }
  if (box === 'manual') return;
  CFG.gate = GATES.auto;
  if (box === 'auto') {
    const A = AUTO_BOX[id];
    CFG.ratios = {}; A.gears.forEach((g, i) => { CFG.ratios[i + 1] = g; }); CFG.ratios.R = A.rev || 2.2;
    if (A.fd) CFG.fd = A.fd;
  }
}
// A car with a given engine: the engine's figures over the car's own, and the weight changed by the difference
function effCar(id, eng) {
  if (!eng || eng === id || !ENGINES[eng]) return CARS[id];
  const E = ENGINES[eng], c = Object.assign({}, CARS[id]);
  for (const k of Object.keys(ENGINE_FIELDS)) c[k] = E[k];
  c.mass = CARS[id].mass + E.kg - ENGINES[id].kg;
  c.fd = CARS[id].fd * (E.fdMul || 1);   // a swap kit with its own sprockets or final drive
  return c;
}
// ABS and traction control, on the cars that had them as standard (optional extras are left off). The EV1 and the
// Tesla keep their own traction control (in evTorque) and get ABS. The card's spec line says so
const SAFETY = {
  odyssey10: 'abs tcs', aviator04: 'abs tcs', crv07: 'abs tcs', forester11: 'abs tcs', wrx16: 'abs tcs', beetle13: 'abs tcs', grandam01: 'abs tcs', supra4: 'abs tcs',
  nsx91: 'abs tcs', vette4: 'abs tcs', vette5: 'abs tcs', vette6: 'abs tcs', vette7: 'abs tcs', vette8: 'abs tcs',
  crv97: 'abs', crv03: 'abs', lesabre98: 'abs', explorer98: 'abs', insight00: 'abs', caprice94: 'abs', svx92: 'abs', beetle99: 'abs', cabrio01: 'abs', grandam93: 'abs',
  z3290: 'abs', r32: 'abs', greta: 'abs', r34: 'abs', fd93: 'abs', c964: 'abs', ram: 'abs', ev1: 'abs', roadster26: 'abs'
};
mergeCarDefs(SAFETY, d => d.safety);
for (const [id, v] of Object.entries(SAFETY)) if (CARS[id]) {
  CARS[id].abs = v.includes('abs'); CARS[id].tcs = v.includes('tcs');
  if (CARS[id].specs) CARS[id].specs[1] += CARS[id].tcs ? ', ABS and traction control' : ', ABS';
}
// Settings shared by both cars, then the pickup's own figures until a car is chosen
const CFG = Object.assign({
  RW: 5,                 // road half-width (one lane each way)
  Ks: 6000, mw: 60,      // tire slip stiffness (N per m/s) and rear wheel mass-equivalent (kg)
  Cf: 60000, Cr: 60000,  // cornering stiffness per axle, N per radian of slip
  muF: 0.95, muR: 0.95,  // peak tire friction, the same front and rear
  lights: [],            // no signals on the circuit
  laps: 2
}, CARS.pickup);
// Grip and steering figures shared by both cars, kept so the mods can be taken off again
const CFG_BASE = {muF: CFG.muF, muR: CFG.muR, Cf: CFG.Cf, Cr: CFG.Cr};

// The circuit: 120 points around a lumpy oval, shifted so the start line sits at the origin. Meters.
let ROUTE = (() => {
  const pts = [];
  for (let k = 0; k < 120; k++) {
    const t = k / 120 * Math.PI * 2;
    const R = 600 + 60 * Math.sin(3 * t), Q = 330 + 40 * Math.cos(2 * t);
    pts.push([R * Math.cos(t), Q * Math.sin(t)]);
  }
  const [ox, oy] = pts[0];
  return pts.map(([x, y]) => [x - ox, y - oy]);
})();
const CIRCUIT_ROUTE = ROUTE;
// The club circuit: a tighter 1.3 km loop with a hairpin-ish south end, for the beginner races. Same idea as the circuit.
const SHORT_ROUTE = (() => {
  const pts = [];
  for (let k = 0; k < 90; k++) {
    const t = k / 90 * Math.PI * 2;
    const R = 250 + 45 * Math.sin(3 * t), Q = 150 + 35 * Math.cos(2 * t);
    pts.push([R * Math.cos(t), Q * Math.sin(t)]);
  }
  const [ox, oy] = pts[0];
  return pts.map(([x, y]) => [x - ox, y - oy]);
})();
// The parking lot: a closed 360 m by 220 m lot (a stadium's, on a quiet day) with three double rows of parking stalls.
// The autocross course snakes along the four aisles between the rows, U-turns round the ends of the rows, and comes
// back up the west side; its edges are painted lines. About 1.4 km a lap. For the beginner races.
const PLOT = {W: 360, H: 220, rows: [44, 104, 164], rowX: [70, 330], rowD: 20};
const PLOT_ROUTE = [[90, 22], [320, 22], [338, 27], [346, 42], [346, 64], [338, 79], [320, 84], [80, 84], [62, 89], [55, 104], [55, 124], [62, 139],
  [80, 144], [320, 144], [338, 149], [346, 164], [346, 186], [338, 197], [320, 202], [40, 202], [22, 196], [14, 182], [14, 40], [22, 27], [40, 22]];
// The dirt scramble course: a 1.1 km loop of packed dirt cut through a hilly field, with a hairpin, a fast sweeper,
// esses and a tight infield section. Hand-placed points smoothed into a curve (Catmull-Rom, a point about every 6 m).
// Its edges are a darker berm, with hay bales round the outside of the corners. The Three-Wheeler Scramble's 2nd round.
// A closed loop through hand-placed points, smoothed with Catmull-Rom (a point about every 6 m)
function smoothLoop(K) {
  const out = [], n = K.length;
  for (let i = 0; i < n; i++) {
    const a = K[(i - 1 + n) % n], b = K[i], c = K[(i + 1) % n], d = K[(i + 2) % n], steps = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 6);
    for (let k = 0; k < steps; k++) {
      const t = k / steps, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  return out;
}
const DIRT_ROUTE = smoothLoop([[0, 0], [120, 0], [165, 15], [180, 50], [160, 80], [120, 85], [90, 100], [85, 135], [110, 160], [150, 165], [175, 190],
  [160, 225], [110, 230], [40, 225], [0, 200], [-20, 160], [10, 130], [20, 100], [-10, 70], [-35, 40], [-30, 10]]);
// The rally stage: about 2 km of narrow gravel road (8 m wide) looping over the hills, with fast crests, a run of
// esses, two hairpins and a long sweeper back to the start. The Gravel Rally runs it both ways ('rally', 'rallyR').
const RALLY_ROUTE = smoothLoop([[0, 0], [150, -10], [260, 20], [330, 90], [320, 170], [250, 200], [200, 260], [230, 330], [320, 350], [400, 300],
  [470, 330], [480, 420], [400, 480], [260, 470], [150, 430], [60, 460], [-40, 420], [-80, 330], [-30, 260], [-90, 190], [-110, 100], [-70, 30]]);
// The speedway: a flat 1.43 km oval, two 400 m straights joined by 100 m radius turns, wide (12 m). 'oval' / 'ovalR'.
// The start and finish line is in the middle of the front straight (200, 0), where the track is nearly flat, not out on
// the banking at the end of it
const OVAL_ROUTE = (() => {
  const out = [], R = 100;
  for (let x = 200; x < 400; x += 10) out.push([x, 0]);
  for (let a = -Math.PI / 2; a < Math.PI / 2; a += 0.08) out.push([400 + R * Math.cos(a), R + R * Math.sin(a)]);
  for (let x = 400; x > 0; x -= 10) out.push([x, 2 * R]);
  for (let a = Math.PI / 2; a < 1.5 * Math.PI; a += 0.08) out.push([R * Math.cos(a), R + R * Math.sin(a)]);
  for (let x = 0; x < 200; x += 10) out.push([x, 0]);
  return out;
})();
// The speedway as a stadium oval: every point's offset from the track's center line comes straight from its distance to
// the spine (the segment from (0, 100) to (400, 100)): o = that distance - 100, positive outside. Out from the middle:
// mown infield, the inner wall (o -14), the apron (-14 to -6), the 12 m track (-6 to 6), the outer wall and catch fence
// (7), the concourse, the grandstands (from 13 out) and the parking lot. The turns are banked 24 degrees, the straights
// 6, blending over the last 60 m of each straight; the concourse and stands sit up at the top of the banking.
const isOvalMap = () => MAP_KIND === 'oval' || MAP_KIND === 'ovalR';
const OVAL_L = 800 + 200 * Math.PI, OV_TRACK = 6, OV_INNER = -14, OV_OUTER = 7, OV_STAND = 13;
const OV_BASE = 2 * OV_TRACK * Math.tan(24 * Math.PI / 180);   // the stadium's level: the top of the turns' banking, all the way round
function ovalO(x, y) {
  const dx = x - clamp(x, 0, 400), dy = y - 100, d = Math.hypot(dx, dy) || 1e-6;
  return {o: d - 100, nx: dx / d, ny: dy / d};
}
const ovalBank = x => {   // tan of the banking at this x: full in the turns, easing in over 60 m of straight
  const T = Math.tan(24 * Math.PI / 180), Sx = Math.tan(6 * Math.PI / 180);
  if (x <= 0 || x >= 400) return T;
  const t = clamp(1 - Math.min(x, 400 - x) / 60, 0, 1);
  return Sx + (T - Sx) * t * t * (3 - 2 * t);
};
// The open world's way in (OVAL_GATE, only while the world is up): a gap in the outer wall halfway down the back straight
// (y 200, x 200), and a road out through a cut under the stands, walled both sides (OVG.half from its middle), falling
// gently from the track's edge to the parking lot at o 110. The plain Speedway map has no gate.
let OVAL_GATE = false;
const OVG = {x: 200, half: 6.5};
const ovalGateRoadZ = (x, o) => 2 * OV_TRACK * ovalBank(x) * (1 - smooth01(7.3, 110, o));
function ovalElev(x, y) {
  if (OVAL_GATE && y > 206 && Math.abs(x - OVG.x) < OVG.half + 2) {   // the cut: the road, then a steep bank behind its walls
    const zr = ovalGateRoadZ(x, y - 200), n = ovalElev0(x, y);
    return zr + (n - zr) * smooth01(OVG.half, OVG.half + 2, Math.abs(x - OVG.x));
  }
  return ovalElev0(x, y);
}
function ovalElev0(x, y) {
  const o = ovalO(x, y).o;
  if (o <= -OV_TRACK) return 0;
  const tb = ovalBank(x), top = 2 * OV_TRACK * tb;
  if (o <= OV_OUTER + 0.3) return o <= OV_TRACK ? (o + OV_TRACK) * tb : top;   // the track, and the strip up to the wall
  if (o <= 60) return OV_BASE;   // behind the wall the concourse and stands are level all round (a retaining wall on the straights)
  return o < 110 ? OV_BASE * (1 - smooth01(60, 110, o)) : 0;
}
function ovalSurface(x, y) {
  if (OVAL_GATE && y > 206 && Math.abs(x - OVG.x) < OVG.half) { const d = Math.abs(x - OVG.x); return d < 3.7 ? 1 : d < 3.95 ? 3 : d < 4.2 ? 1 : 10; }   // the road out
  const o = ovalO(x, y).o;
  if (o < OV_INNER - 0.4) return o > -60 && o < -52 ? 9 : Math.floor((x + 600) / 14) % 2 ? 0 : 8;   // mown stripes, and the pit road
  if (o < OV_INNER) return 10;
  if (o < -OV_TRACK) return o > -OV_TRACK - 0.3 ? 4 : 9;     // the apron, with a yellow line at the track's edge
  if (o <= OV_TRACK) return Math.abs(o) > OV_TRACK - 0.25 ? 3 : 1;
  if (o < 60) return 10;                                    // the concourse and the stands' footprint
  return o < 130 ? 11 : 0;                                  // the parking lot, then the countryside
}
// A point on the oval at arc length s (from the west end of the front straight, (0, 0), round the way the course runs)
// and offset o; the stadium is laid out with it, so it does not move with the start line
function ovalPt(s, o) {
  s = ((s % OVAL_L) + OVAL_L) % OVAL_L;
  const R = 100, a = 400, b = 400 + Math.PI * R, c = 800 + Math.PI * R;
  let cx, cy, nx, ny;
  if (s < a) { cx = s; cy = 0; nx = 0; ny = -1; }
  else if (s < b) { const t = -Math.PI / 2 + (s - a) / R; nx = Math.cos(t); ny = Math.sin(t); cx = 400 + R * nx; cy = 100 + R * ny; }
  else if (s < c) { cx = 400 - (s - b); cy = 200; nx = 0; ny = 1; }
  else { const t = Math.PI / 2 + (s - c) / R; nx = Math.cos(t); ny = Math.sin(t); cx = R * nx; cy = 100 + R * ny; }
  return [cx + nx * o, cy + ny * o];
}
// The arc length of the point on the oval's center line nearest (x, y) (ovalPt's inverse)
function ovalS(x, y) {
  const R = 100, a = 400, b = 400 + Math.PI * R, c = 800 + Math.PI * R;
  if (x >= 0 && x <= 400) return y < 100 ? x : b + 400 - x;
  if (x > 400) return a + (Math.atan2(y - 100, x - 400) + Math.PI / 2) * R;
  let t = Math.atan2(y - 100, x); if (t < 0) t += 2 * Math.PI;
  return c + (t - Math.PI / 2) * R;
}
// The airfield: a 2.4 km circuit marked out on an old airfield's runway and taxiways, flat and wide (12 m), with
// long straights, a fast kink, a chicane in the middle, a hairpin at the east end and a long sweeper at the west
const AIRFIELD_ROUTE = smoothLoop([[70, 0], [120, 0], [400, 0], [700, 0], [770, 30], [780, 110], [730, 160], [620, 170], [560, 210], [500, 170], [420, 170],
  [300, 230], [150, 240], [80, 236], [35, 210], [18, 160], [14, 100], [16, 62], [24, 32], [42, 10]]);   // the west end: one long sweeping corner onto the start straight
// The mountain pass: 2.4 km of narrow pavement (8 m) switching back over big hills (elev is 2.6 times the usual
// there), with blind crests, hairpins and long downhill sweepers
const PASS_LOOP = smoothLoop([[0, 0], [180, -30], [300, 20], [330, 120], [260, 170], [200, 240], [260, 320], [380, 330], [450, 260], [540, 280],
  [560, 380], [470, 450], [330, 470], [200, 430], [90, 470], [-30, 430], [-60, 320], [0, 240], [-80, 170], [-120, 80], [-60, 20]]);
// Its start and finish line (2027-01-01, the user: "move the start line"): on the long, nearly level straight in the south.
// It was at (0, 0), on a crest at the top of a climb of one in four, so the field stood on the hill and could not see the road
const PASS_ROUTE = (k => PASS_LOOP.slice(k).concat(PASS_LOOP.slice(0, k)))(PASS_LOOP.reduce((b, p, i, L) => Math.hypot(p[0] - 418, p[1] - 464) < Math.hypot(L[b][0] - 418, L[b][1] - 464) ? i : b, 0));
// The forest stage: 3.3 km of narrow gravel through autumn woods on a steep hillside, Group B style: switchback hairpins
// (down to about a 14 m radius) climbing the hill, a run of esses, a chicane, two more hairpins and a fast run home.
// Separate from the gravel rally stage above. Closest stretches of road: 38 m apart (two hairpin legs).
const FOREST_ROUTE = smoothLoop([[0, 0], [140, 0], [230, -25], [268, -75], [245, -118], [175, -128], [140, -140], [128, -160], [140, -180], [185, -190], [275, -200],
  [305, -215], [310, -238], [290, -252], [200, -258], [150, -266], [132, -286], [146, -308], [190, -318], [300, -325],
  [400, -318], [470, -355], [540, -338], [580, -282], [640, -262], [715, -298], [765, -262],
  [770, -200], [730, -160], [700, -110], [735, -70], [765, -20], [745, 25],
  [670, 45], [590, 40], [555, 62], [552, 90], [575, 110], [650, 118], [690, 140], [688, 168], [650, 185], [560, 195],
  [430, 190], [340, 150], [240, 172], [150, 205], [60, 175], [-10, 115], [-28, 45]]);
// Old Notch Road: a New England back road in the fall, 8.5 km point to point (not a loop). A narrow two-lane country road
// (6.6 m of pavement, a double yellow line, gravel shoulders) that winds east along a wooded valley, climbs north, winds back
// west and so on: bends of 26-120 m radius one after another, esses, short straights. Grown offline by a seeded generator
// (pieces of straight or eased bends, each kept 56 m clear of the road already laid, steered along a zigzag of waypoints
// so it stays inside about 1.7 by 1.4 km) and stored as points every 6 m, so it is the same road in every browser.
const NOTCH_ROUTE = (f => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; })([0,0,6,-0.1,12,-0.8,17.8,-2.3,23.4,-4.5,28.8,-6.9,34.3,-9.5,39.6,-12.2,44.8,-15.1,49.9,-18.3,54.8,-21.8,59.5,-25.5,64.1,-29.4,68.4,-33.6,72.5,-38,76.3,-42.6,80,-47.3,83.4,-52.3,86.6,-57.4,89.6,-62.5,92.8,-67.7,96.1,-72.6,100,-77.2,104.6,-81,109.7,-84.2,115.3,-86.4,121.1,-87.9,127,-88.9,133,-89.6,138.9,-90.2,144.9,-90.4,150.9,-90,156.8,-89.1,162.7,-87.6,168.3,-85.6,173.7,-83,178.9,-80,183.8,-76.5,188.3,-72.6,192.4,-68.2,196.1,-63.5,199.4,-58.4,202.1,-53.1,204.4,-47.6,206.4,-41.9,208.4,-36.3,210.3,-30.6,212.3,-24.9,214.2,-19.2,216.2,-13.6,218.1,-7.9,220.1,-2.2,222,3.5,224,9.2,225.9,14.8,227.9,20.5,229.8,26.2,231.8,31.9,233.7,37.5,235.7,43.2,237.6,48.9,239.6,54.5,241.5,60.2,243.4,65.9,245.4,71.6,247.3,77.3,249.3,82.9,251.2,88.6,253.2,94.3,255.1,100,257.1,105.6,259.3,111.2,261.7,116.7,264.4,122,267.4,127.3,270.6,132.3,274.1,137.2,277.9,141.9,281.9,146.4,286.1,150.7,290.5,154.7,295.1,158.6,299.9,162.2,304.9,165.5,310,168.6,315.3,171.4,320.7,173.9,326.3,176.2,331.9,178.2,337.7,179.9,343.6,181.3,349.4,182.3,355.4,183.1,361.4,183.6,367.4,183.8,373.4,183.7,379.4,183.2,385.3,182.5,391.2,181.5,397.1,180.4,403,179.1,408.6,177,413.8,173.9,418.7,170.5,423.5,167,428.3,163.3,432.9,159.5,437.3,155.4,441.5,151.1,445.4,146.6,449.1,141.8,452.5,136.9,455.7,131.8,458.6,126.6,461.2,121.2,463.5,115.6,465.5,110,467.2,104.2,468.6,98.4,469.7,92.5,470.4,86.5,470.9,80.5,471,74.5,471,68.5,470.9,62.5,470.9,56.5,471.3,50.6,472.4,44.7,474.3,39,476.8,33.5,480,28.5,483.9,23.9,488.2,19.7,493,16.2,498.2,13.1,503.5,10.3,508.8,7.5,514,4.5,519,1.1,523.8,-2.5,528.3,-6.4,532.6,-10.6,536.7,-15,540.6,-19.5,544.6,-24,549,-28.1,554,-31.4,559.5,-33.8,565.1,-35.8,570.8,-37.7,576.4,-40,581.6,-42.8,586.5,-46.2,591,-50.3,595,-54.8,598.4,-59.7,601.5,-64.8,604.6,-70,607.8,-75,611.6,-79.7,616.1,-83.7,621.1,-86.9,626.6,-89.3,632.4,-90.9,638.3,-92.2,644.1,-93.3,650,-94.8,655.7,-96.6,661.1,-99.1,666.4,-102,671.4,-105.3,676.4,-108.7,681.4,-111.9,686.6,-114.8,692.1,-117.3,697.8,-119.2,703.7,-120.5,709.6,-121.2,715.6,-121.3,721.6,-120.9,727.5,-119.9,733.3,-118.4,739.1,-116.7,744.8,-115,750.7,-113.8,756.7,-113.7,762.6,-114.7,768.2,-116.8,773.3,-120,778,-123.7,782.6,-127.6,787.2,-131.4,792.2,-134.8,797.4,-137.6,803,-139.8,808.9,-141.2,814.8,-142,820.8,-142.5,826.8,-143.1,832.7,-144,838.4,-145.9,843.7,-148.7,848.5,-152.3,853,-156.2,857.7,-160,862.8,-163.2,868.4,-165.3,874.2,-166.6,880.1,-167.5,886,-168.5,891.9,-170,897.5,-171.9,902.9,-174.6,908,-177.8,912.6,-181.7,916.7,-186,920.5,-190.7,924,-195.6,927.5,-200.4,931,-205.3,934.8,-209.9,938.9,-214.3,943.1,-218.6,947.7,-222.5,952.4,-226.2,957.3,-229.7,962.4,-232.8,967.7,-235.7,973.1,-238.3,978.6,-240.6,984.3,-242.5,990.1,-244.2,995.9,-245.5,1001.8,-246.5,1007.8,-247.1,1013.8,-247.5,1019.8,-247.5,1025.8,-247.2,1031.7,-246.5,1037.7,-245.5,1043.5,-244.2,1049.3,-242.6,1055,-240.6,1060.5,-238.3,1066,-235.9,1071.5,-233.4,1077,-231.1,1082.7,-229.4,1088.7,-228.5,1094.6,-228.6,1100.5,-229.7,1106.2,-231.7,1111.5,-234.5,1116.6,-237.6,1121.7,-240.8,1126.9,-243.8,1132.3,-246.3,1138,-248.3,1143.8,-249.7,1149.8,-250.7,1155.7,-251.5,1161.7,-252.2,1167.6,-252.7,1173.6,-252.7,1179.6,-252.2,1185.5,-251.2,1191.3,-249.7,1197,-247.7,1202.4,-245.3,1207.7,-242.3,1212.6,-238.9,1217.3,-235.1,1221.5,-230.9,1225.5,-226.4,1229,-221.5,1232,-216.4,1234.8,-211,1237.4,-205.6,1239.9,-200.2,1242.6,-194.8,1245.5,-189.6,1248.7,-184.5,1252.2,-179.6,1256,-174.9,1260,-170.5,1264.3,-166.3,1268.8,-162.4,1273.6,-158.7,1278.5,-155.3,1283.7,-152.3,1289,-149.4,1294.3,-146.7,1299.6,-143.9,1304.9,-141,1310,-137.8,1314.8,-134.3,1319.5,-130.6,1324,-126.6,1328.3,-122.4,1332.3,-118,1336.1,-113.3,1339.7,-108.5,1343.1,-103.6,1346.6,-98.6,1350,-93.7,1353.4,-88.8,1356.7,-83.8,1359.8,-78.7,1362.7,-73.4,1365.2,-67.9,1367.5,-62.4,1369.5,-56.7,1371.2,-51,1372.6,-45.1,1373.7,-39.3,1374.7,-33.3,1375.5,-27.4,1376.6,-21.5,1377.9,-15.6,1379.8,-9.9,1382,-4.4,1384.8,0.9,1388,6,1391.5,10.8,1395.3,15.5,1399.3,20.1,1403.1,24.7,1406.8,29.4,1410.2,34.3,1413.3,39.5,1416.1,44.8,1418.5,50.3,1420.5,55.9,1422.2,61.7,1423.4,67.5,1424.3,73.5,1424.8,79.5,1424.9,85.5,1424.7,91.5,1424,97.4,1422.9,103.3,1421.5,109.1,1419.6,114.8,1417.4,120.4,1414.9,125.8,1412,131.1,1408.8,136.2,1405.5,141.2,1402.1,146.2,1398.8,151.2,1395.4,156.1,1392,161.1,1388.7,166.1,1385.3,171,1382,176,1378.6,181,1375.2,185.9,1371.9,190.9,1368.5,195.9,1365.1,200.8,1361.5,205.6,1357.6,210.2,1353.5,214.5,1349,218.5,1344.3,222.3,1339.4,225.8,1334.3,228.9,1329,231.7,1323.5,234.2,1317.9,236.3,1312.2,238,1306.3,239.4,1300.5,240.4,1294.5,241.3,1288.6,242.2,1282.6,243,1276.7,243.7,1270.7,244.1,1264.7,244,1258.7,243.3,1252.9,242.1,1247.2,240.3,1241.6,237.9,1236.4,235,1231.4,231.6,1226.8,227.8,1222.5,223.6,1218.4,219.2,1214.4,214.8,1210.2,210.5,1205.8,206.4,1201.2,202.6,1196.2,199.3,1190.9,196.4,1185.4,194,1179.7,192.1,1173.9,190.6,1168,189.5,1162.1,188.5,1156.2,187.7,1150.2,187,1144.2,186.6,1138.2,186.6,1132.2,186.9,1126.3,187.5,1120.3,188.5,1114.5,189.8,1108.7,191.5,1103.1,193.5,1097.5,195.8,1092.1,198.4,1086.9,201.3,1081.7,204.4,1076.5,207.3,1071.1,209.9,1065.4,211.8,1059.5,212.8,1053.5,212.9,1047.6,211.9,1041.8,210.1,1036.3,207.9,1030.8,205.5,1025.3,203.2,1019.7,201,1013.9,199.2,1008.1,197.8,1002.2,196.7,996.2,196.1,990.3,195.8,984.3,196,978.3,196.5,972.4,197.4,966.5,198.7,960.7,200.2,954.9,201.8,949.1,203.4,943.3,205.1,937.6,206.7,931.8,208.3,926,209.9,920.2,211.5,914.4,212.9,908.5,214.1,902.6,215,896.6,215.6,890.6,215.8,884.6,215.7,878.6,215.3,872.7,214.7,866.8,213.6,860.9,212.3,855.1,210.7,849.5,208.7,843.9,206.5,838.5,204,833.1,201.2,828,198.1,823,194.7,818.2,191.1,813.6,187.3,809.3,183.2,805.1,178.9,801.2,174.3,797.5,169.6,793.9,164.8,790.4,159.9,786.9,155.1,783.1,150.4,779.1,145.9,774.8,141.8,770.2,137.8,765.4,134.2,760.4,130.9,755.3,127.9,749.9,125.2,744.4,122.8,738.8,120.7,733.1,118.6,727.5,116.6,721.7,114.9,715.9,113.4,710,112.4,704,111.7,698.1,111.5,692.1,111.7,686.1,112.2,680.2,113.1,674.3,114.3,668.4,115.5,662.5,116.8,656.7,118.2,650.9,119.8,645.3,121.8,639.7,124.1,634.3,126.7,629.1,129.6,624,132.8,619.1,136.3,614.4,140,609.8,143.9,605.4,147.9,600.9,151.9,596.7,156.2,592.9,160.8,589.8,165.9,587.2,171.4,585,177,583,182.6,580.9,188.2,578.6,193.8,576.1,199.2,573.3,204.5,570.2,209.7,566.9,214.7,563.3,219.5,559.5,224.1,555.5,228.6,551.3,232.8,546.8,236.8,542.1,240.6,537.3,244.2,532.3,247.5,527.1,250.5,521.8,253.3,516.4,255.8,510.8,258,505.1,260,499.4,261.6,493.5,263,487.6,264.2,481.7,265.3,475.9,266.5,470.1,268.3,464.8,271.1,460.1,274.8,456,279.1,452.3,283.8,448.6,288.6,445,293.4,441.4,298.2,437.7,302.9,433.8,307.5,429.4,311.5,424.5,315,419.3,318,414,320.8,408.7,323.6,403.6,326.8,398.9,330.5,394.8,334.9,391.4,339.8,388.6,345.1,386.5,350.7,384.6,356.4,382.8,362.1,381,367.9,379.2,373.6,377.4,379.3,375.5,385,373.7,390.8,371.9,396.5,370.1,402.2,368.2,407.9,366.2,413.6,363.9,419.1,361.2,424.4,358.1,429.6,354.6,434.4,350.8,439.1,347,443.7,343,448.2,338.8,452.5,334.4,456.5,329.6,460.1,324.5,463.3,319.1,465.9,313.5,468.2,307.8,469.9,301.9,471.1,296,472.2,290.1,473.1,284.1,473.8,278.1,474.3,272.1,474.2,266.2,473.7,260.3,472.6,254.4,471.1,248.8,469.2,243.3,466.7,238,463.9,233,460.6,228.3,456.9,223.8,452.9,219.8,448.4,216.1,443.7,212.8,438.7,209.8,433.5,207.2,428.1,204.7,422.7,201.8,417.4,198.1,412.7,193.8,408.5,189.5,404.4,184.9,400.5,180,397,174.8,394,169.4,391.5,163.7,389.5,158,387.8,152.2,386.1,146.4,384.6,140.5,383.3,134.6,382.3,128.7,381.6,122.7,381.3,116.7,381.3,110.7,381.6,104.7,382.3,98.8,383.3,92.9,384.6,87.2,386.2,81.5,388.2,75.9,390.4,70.5,392.9,65,395.4,59.6,398,54.3,400.8,49.1,403.7,44,407,39.2,410.5,34.5,414.3,30.1,418.4,25.9,422.6,21.9,427.1,18,431.6,14.1,436.3,10.7,441.2,8.3,446.6,7,452.5,6.5,458.5,6.5,464.5,6.6,470.5,6.8,476.5,7.2,482.5,7.9,488.4,9,494.3,10.3,500.2,11.9,505.9,13.8,511.6,16.1,517.2,18.5,522.7,21.3,528,24.3,533.2,27.6,538.2,31.1,543.1,34.8,547.8,38.4,552.6,42.1,557.3,45.8,562.1,49.5,566.8,53.1,571.6,56.8,576.3,60.5,581.1,64.1,585.8,67.8,590.5,71.5,595.3,75.1,600,78.8,604.8,82.5,609.5,86.2,614.3,89.8,619,93.5,623.8,97.2,628.5,100.8,633.3,104.5,638,108.2,642.8,112.1,647.3,116.6,651.2,121.5,654.7,126.4,658.1,131.2,661.7,135.8,665.6,140.2,669.7,144.4,674,148.3,678.5,152,683.3,155.4,688.2,158.5,693.3,161.4,698.6,163.9,704,166.2,709.6,168.2,715.2,169.9,721,171.2,726.8,172.3,732.8,173,738.7,173.4,744.7,173.5,750.7,173.2,756.7,172.7,762.7,171.8,768.6,170.9,774.5,170.1,780.5,169.6,786.5,169.3,792.5,169.5,798.4,170,804.4,170.9,810.4,172.2,816.2,173.8,822,175.8,827.6,178.2,833.2,180.8,838.5,183.8,843.7,187.2,848.7,190.8,853.5,194.6,858.1,198.5,862.7,202.5,867.2,206.6,871.5,211.1,875.5,215.8,879.3,220.8,882.6,226,885.6,231.4,888.2,237,890.3,242.7,892.1,248.6,893.4,254.5,894.3,260.5,894.8,266.5,894.8,272.5,894.4,278.4,893.5,284.3,892.2,290,890.5,295.7,888.5,301.3,886.5,307,884.5,312.7,882.8,318.6,881.4,324.5,880.4,330.4,879.9,336.4,879.8,342.4,880.2,348.4,881,354.3,882.1,360.1,883.8,365.7,885.8,371.2,888.2,376.5,891,381.6,894.2,386.4,897.8,391,901.6,395.3,905.8,399.5,910.1,403.6,914.4,407.8,918.8,411.9,923.1,416.1,927.5,420.2,931.8,424.3,936.2,428.4,940.5,432.6,944.9,436.7,949.2,440.9,953.5,445.1,957.8,449.4,961.9,454.2,965.6,459.3,968.7,464.8,971.2,470.4,973.1,476.3,974.3,482.3,974.8,488.3,974.6,494.3,973.8,500.1,972.6,506,971.2,511.8,969.8,517.5,968.1,523.2,966.1,528.7,963.7,534.1,961,539.2,957.9,544.2,954.6,549,950.9,553.5,947,557.9,942.9,562.3,938.8,566.7,934.7,571,930.6,575.4,926.5,579.8,922.4,584.2,918.3,588.6,914.3,593,910.1,597.4,906.1,601.8,902,606.1,897.9,610.5,893.8,614.9,889.7,619.3,885.6,623.7,881.5,628.1,877.4,632.5,873.3,636.8,869.2,641.2,865.1,645.6,861,650,856.9,654.4,852.8,658.8,848.8,663.2,844.7,667.6,840.6,672.5,837.1,677.9,834.6,683.6,832.7,689.4,831,695,829,700.4,826.5,705.6,823.4,710.3,819.7,714.7,815.6,718.6,811,722,806.1,724.8,800.8,727,795.2,728.7,789.4,729.7,783.5,730.1,777.5,730.1,771.5,730.1,765.5,730.1,759.5,730.1,753.5,730.2,747.5,731.1,741.6,733.2,736,736,730.7,739,725.5,742.4,720.6,746.6,716.3,751.4,712.7,756.5,709.6,761.8,706.6,767.1,704,772.9,702.3,778.8,701.6,784.8,702.1,790.6,703.7,796,706.2,801.3,709.1,806.5,712,811.8,714.8,817.3,717.4,822.8,719.7,828.5,721.7,834.2,723.4,840,724.8,845.9,725.9,851.9,726.7,857.9,727.2,863.9,727.4,869.9,727.2,875.8,726.8,881.8,726,887.7,724.9,893.5,723.5,899.3,721.8,905,720,910.6,717.9,916.3,715.9,922,714.1,927.8,712.6,933.7,711.7,939.7,711.4,945.7,711.7,951.6,712.6,957.5,714.1,963.1,716.2,968.4,718.9,973.5,722.1,978.2,725.8,982.7,729.8,987,733.9,991.3,738.1,995.8,742.1,1000.6,745.7,1005.8,748.7,1011.3,751.1,1017,752.8,1022.9,753.8,1028.9,754.1,1034.9,753.6,1040.8,752.5,1046.6,750.9,1052.3,749,1057.9,747,1063.6,744.9,1069.1,742.5,1074.4,739.8,1079.5,736.7,1084.4,733.2,1089,729.4,1093.4,725.3,1097.5,720.9,1101.2,716.2,1104.7,711.3,1107.7,706.1,1110.4,700.8,1112.7,695.2,1114.7,689.5,1116.2,683.7,1117.3,677.8,1118,671.9,1118.3,665.9,1118.1,659.9,1117.6,653.9,1116.8,648,1115.9,642,1115,636.1,1114.3,630.1,1113.9,624.2,1113.8,618.2,1114.1,612.2,1114.7,606.2,1115.5,600.3,1116.7,594.4,1118.3,588.6,1120.1,582.9,1122.2,577.3,1124.6,571.8,1127.3,566.4,1130.3,561.2,1133.3,556,1136.5,550.9,1140.1,546.1,1144.4,541.9,1149.3,538.6,1154.8,536.1,1160.5,534.2,1166.3,532.6,1172,531,1177.8,529.4,1183.6,527.8,1189.4,526.2,1195.2,524.5,1200.9,523,1206.7,521.3,1212.5,519.7,1218.3,518.1,1224.1,516.5,1229.8,514.9,1235.6,513.3,1241.4,511.7,1247.2,510.1,1253,508.5,1258.8,506.9,1264.5,505.3,1270.3,503.7,1276.1,502.1,1281.9,500.5,1287.7,498.9,1293.5,497.4,1299.3,496.1,1305.3,495.3,1311.3,495,1317.3,495.2,1323.2,495.9,1329.1,497,1334.9,498.7,1340.5,500.7,1346.2,502.8,1351.7,505.1,1357.2,507.5,1362.5,510.2,1367.6,513.5,1372.2,517.3,1376.5,521.5,1380.4,526.1,1383.7,531,1386.7,536.3,1389.3,541.6,1391.8,547.1,1394.5,552.5,1397.5,557.7,1400.9,562.6,1404.7,567.3,1408.8,571.6,1413.3,575.6,1418.1,579.2,1423.2,582.4,1428.5,585.2,1434,587.5,1439.7,589.4,1445.5,590.9,1451.4,592,1457.3,593.1,1463,594.8,1468.3,597.6,1473.4,600.8,1478.2,604.4,1482.3,608.8,1486.2,613.4,1489.9,618.1,1493.3,623,1496.1,628.3,1498.5,633.8,1500.2,639.6,1501.4,645.5,1501.9,651.4,1502,657.4,1501.8,663.4,1501.6,669.4,1501.7,675.4,1502.4,681.4,1503.7,687.2,1505.7,692.9,1508.3,698.3,1511.5,703.4,1515.2,708.1,1519.4,712.3,1524.1,716.1,1529.2,719.3,1534.6,721.9,1540.2,724,1546,725.6,1551.8,727.2,1557.5,728.8,1563.3,730.3,1569.1,731.9,1574.9,733.5,1580.7,735,1586.5,736.6,1592.3,738.2,1598.1,739.8,1603.9,741.4,1609.6,743.2,1615.2,745.3,1620.7,747.8,1625.9,750.7,1630.9,754,1635.7,757.6,1640.2,761.6,1644.4,765.9,1648.2,770.5,1651.7,775.4,1654.9,780.5,1657.8,785.7,1660.5,791,1663.2,796.5,1665,802.1,1666.1,808,1666.8,814,1667.5,820,1667.9,826,1668,832,1667.8,838,1667.3,843.9,1666.4,849.9,1665.2,855.7,1663.7,861.5,1661.8,867.3,1659.7,872.8,1657.2,878.3,1654.5,883.6,1651.4,888.8,1648.1,893.8,1644.6,898.7,1641,903.5,1637.5,908.4,1634.2,913.4,1631.4,918.7,1629.2,924.3,1627.7,930.1,1626.8,936,1626.7,942,1627.2,948,1628.5,953.8,1630.2,959.6,1632.3,965.2,1634.4,970.8,1636.5,976.5,1638.4,982.1,1640,987.9,1641.4,993.8,1642.4,999.6,1643.2,1005.6,1643.6,1011.6,1643.8,1017.6,1643.6,1023.6,1643.2,1029.6,1642.4,1035.5,1641.4,1041.4,1640.3,1047.3,1639.1,1053.2,1637.9,1059.1,1636.4,1064.9,1634.6,1070.6,1632.6,1076.3,1630.2,1081.8,1627.6,1087.2,1624.8,1092.5,1621.6,1097.6,1618.2,1102.5,1614.6,1107.3,1610.7,1111.9,1606.6,1116.3,1602.3,1120.5,1597.8,1124.4,1593.1,1128.1,1588.2,1131.6,1583.2,1134.8,1578,1137.8,1572.6,1140.5,1567.2,1143,1561.7,1145.5,1556.1,1147.7,1550.4,1149.6,1544.5,1150.7,1538.5,1151.1,1532.5,1150.9,1526.6,1150.5,1520.6,1150,1514.6,1149.5,1508.6,1149,1502.6,1148.5,1496.7,1148,1490.7,1147.2,1485,1145.4,1479.7,1142.6,1475.2,1138.7,1471.3,1134.2,1467.7,1129.3,1464.1,1124.5,1460.3,1119.9,1456.3,1115.4,1452,1111.3,1447.3,1107.5,1442.4,1104,1437.3,1100.9,1431.9,1098.3,1426.3,1096,1420.6,1094.2,1414.8,1092.7,1408.9,1091.4,1403.1,1090.2,1397.2,1089.1,1391.2,1088.2,1385.3,1087.6,1379.3,1087.4,1373.3,1087.5,1367.3,1088,1361.3,1088.8,1355.5,1089.9,1349.6,1091.4,1343.9,1093.2,1338.3,1095.3,1332.8,1097.7,1327.5,1100.5,1322.3,1103.5,1317.3,1106.8,1312.5,1110.4,1307.9,1114.3,1303.6,1118.4,1299.4,1122.8,1295.4,1127.2,1291.3,1131.6,1287.1,1135.9,1282.5,1139.7,1277.5,1143,1272.1,1145.6,1266.3,1147.4,1260.5,1148.5,1254.5,1148.7,1248.5,1148.2,1242.6,1147.1,1236.8,1145.7,1231,1144.2,1225.2,1142.4,1219.7,1140.2,1214.4,1137.2,1209.6,1133.7,1205.3,1129.5,1201.5,1124.9,1198.3,1119.8,1195.3,1114.6,1192.5,1109.3,1189.5,1104.1,1186,1099.3,1181.8,1094.9,1177.1,1091.2,1172,1088.1,1166.5,1085.8,1160.7,1084.2,1154.8,1083.1,1148.9,1082.1,1143,1081,1137,1080,1131.1,1079,1125.2,1078,1119.3,1077,1113.4,1076,1107.5,1075,1101.6,1073.9,1095.6,1072.9,1089.7,1071.9,1083.8,1070.9,1077.9,1069.9,1072,1068.9,1066.1,1067.8,1060.2,1066.8,1054.3,1065.8,1048.4,1064.5,1042.6,1062.9,1037,1060.9,1031.4,1058.6,1026,1056,1020.8,1053.1,1015.8,1049.8,1010.9,1046.2,1006.3,1042.4,1001.9,1038.3,997.8,1033.9,994,1029.3,990.4,1024.5,987.2,1019.4,984.2,1014.2,981.6,1008.8,979.3,1003.3,977.2,997.7,975.1,992,973.1,986.4,971,980.8,969,975.1,966.9,969.5,964.8,963.9,962.8,958.2,960.7,952.6,958.7,946.9,956.6,941.3,954.5,935.7,952.5,930,950.4,924.4,948.4,918.8,946.3,913.1,944.3,907.5,942.2,901.9,940,896.3,937.5,890.8,934.3,885.7,930.5,881.1,926.2,877,921.3,873.5,916,870.7,910.4,868.6,904.5,867.2,898.6,866.4,892.6,865.9,886.6,865.5,880.6,865.3,874.6,865.7,868.7,866.7,862.9,868.2,857.3,870.2,851.9,872.8,846.7,875.9,841.9,879.5,837.5,883.5,833.4,887.9,829.7,892.6,826.1,897.5,822.5,902.2,818.4,906.6,813.7,910.3,808.5,913.3,802.9,915.6,797.3,917.8,791.8,920,786.2,922.3,780.8,925,775.6,927.9,770.5,931,765.6,934.4,760.8,938.1,756.3,942,751.9,946.1,747.8,950.5,743.9,955.1,740.2,959.8,736.8,964.8,733.7,969.9,730.8,975.1,728.2,980.5,725.9,986.1,723.9,991.7,722.1,997.5,720.7,1003.3,719.5,1009.2,718.7,1015.1,718.1,1021.1,717.7,1027.1,717.3,1033.1,716.9,1039,716.2,1045,715.2,1050.9,713.8,1056.7,711.9,1062.5,709.6,1068,707,1073.4,703.9,1078.5,700.5,1083.5,696.8,1088.2,692.7,1092.6,688.3,1096.7,683.6,1100.4,678.7,1103.8,673.5,1106.9,668.1,1109.5,662.6,1111.8,656.9,1113.7,651.1,1115.1,645.2,1116.3,639.3,1117.4,633.4,1118.5,627.6,1120.1,622.1,1122.4,616.8,1125.2,611.4,1127.9,606,1130.5,600.4,1132.7,594.7,1134.6,588.9,1136,583,1137.1,577,1137.8,571,1138,565,1137.9,559.1,1137.4,553.1,1136.4,547.3,1135.1,541.6,1133.4,536,1131.3,530.5,1128.8,525.2,1125.9,520.1,1122.7,515.3,1119.2,510.7,1115.3,506.4,1111.2,502.3,1106.8,498.4,1102.2,494.5,1097.7,490.6,1093.1,486.8,1088.5,482.9,1083.9,479.1,1079.3,475.2,1074.7,471.3,1070.1,467.5,1065.5,463.4,1061,459.1,1056.9,454.3,1053.3,449.1,1050.3,443.6,1047.9,437.9,1046.2,431.9,1045.2,426,1044.9,420,1045.2,414,1045.8,408,1046.5,402.1,1046.9,396.1,1047,390.1,1046.5,384.2,1045.4,378.4,1043.7,372.9,1041.5,367.4,1039.1,361.9,1036.6,356.4,1034.2,350.7,1032.3,344.9,1030.9,338.9,1030.1,333,1029.8,327,1029.5,321,1029.3,315,1029.1,309,1028.9,303,1028.7,297,1028.5,291,1028.3,285,1028.1,279,1027.8,273,1027.6,267,1027.4,261,1027.2,255,1027,249,1026.8,243,1026.8,237,1027,231.1,1027.7,225.1,1028.6,219.3,1029.8,213.5,1031.4,207.8,1033.3,202.2,1035.5,196.7,1038,191.4,1040.8,186.3,1043.8,181.3,1047.2,176.5,1050.8,171.9,1054.7,167.6,1058.8,163.4,1063.2,159.6,1067.7,155.9,1072.5,152.6,1077.5,149.5,1082.6,146.7,1087.9,144.2,1093.4,142,1099,140.1,1104.7,138.5,1110.4,137,1116.3]);
const OPEN_MAPS = ['notch', 'notchR', 'coast', 'coastR'];
// Old Notch Road's ground: a back road cut along a wooded hillside, the bank climbing on one side and the slope falling
// away on the other. The height of any point depends on its distance from the road (d) and which side it is on: the long,
// gentle hills (7% at most) everywhere, so the road rolls but stays level from side to side; the shorter knolls only past
// the shoulder, fading in over 14 m; and the hillside itself (see notchTerrain). The distance is
// found once for a 2 m grid over the whole map (nearest road point, passed cell to cell in two sweeps), then the heights
// are stored, so elev is a cheap lookup; about 100 ms when the map is first loaded.
const NOTCH_RW = 3.3, NOTCH_LEVEL = 2.9;   // (level this far past the pavement: with only 1.2 m, a 2 m cell of this grid that reached
// the hillside lifted or dropped the pavement's edge too, and the white lines rippled)
let NOTCH_H = null;
function notchTerrain(x, y, d, s = 0, side = 1) {
  const lng = 11 * Math.sin(x / 170 + 0.6) * Math.cos(y / 150);
  const sh = 5 * Math.sin(x / 70 - y / 90 + 1.7) + 2.2 * Math.sin(x / 41 + 1.3) * Math.sin(y / 57 - 0.4);
  const t = Math.max(0, Math.min(140, d - (NOTCH_RW + NOTCH_LEVEL)));
  // The road is cut into a hillside: the ground climbs on one side and falls away on the other. Which side is uphill
  // (up, +1 or -1, s being the distance along the road) changes every few hundred meters as the road rounds a spur, and
  // how steep the hill is wanders too. Uphill: a bank climbing 10-16 m within 30 m; downhill: a slope dropping 10-15 m
  // toward the valley (the guard rails go along that side)
  const up = Math.tanh(3 * Math.sin(s / 430 + 0.8) + 0.8 * Math.sin(s / 157)) * side;
  const k = 1.05 + 0.3 * Math.sin(s / 223 + 0.4) + 0.15 * Math.sin(s / 71);
  const bank = up > 0 ? k * up * (13 * (1 - Math.exp(-t / 11)) + 0.08 * t) : k * up * (11 * (1 - Math.exp(-t / 15)) + 0.06 * t);
  return lng + sh * 0.6 * smooth01(0, 14, t) + bank - 0.4 * Math.exp(-((t - 1.2) ** 2));
}
function notchHeights() {
  const R = 2, P = NOTCH_ROUTE, sx = [], sy = [];
  for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay))); for (let k = 0; k < n; k++) { sx.push(ax + (bx - ax) * k / n); sy.push(ay + (by - ay) * k / n); } }
  sx.push(P[P.length - 1][0]); sy.push(P[P.length - 1][1]);
  const ox = Math.min(...sx) - 260, oy = Math.min(...sy) - 260, W = Math.ceil((Math.max(...sx) + 260 - ox) / R) + 1, H = Math.ceil((Math.max(...sy) + 260 - oy) / R) + 1;
  const src = new Int32Array(W * H).fill(-1), dd = new Float32Array(W * H).fill(1e9);
  for (let s = 0; s < sx.length; s++) { const i = Math.round((sx[s] - ox) / R), j = Math.round((sy[s] - oy) / R), c = j * W + i, d = Math.hypot(ox + i * R - sx[s], oy + j * R - sy[s]); if (d < dd[c]) { dd[c] = d; src[c] = s; } }
  const tryN = (c, n, cx, cy) => { const s = src[n]; if (s < 0) return; const d = Math.hypot(sx[s] - cx, sy[s] - cy); if (d < dd[c]) { dd[c] = d; src[c] = s; } };
  for (let j = 0; j < H; j++) {   // down the grid, then back up: each cell takes the nearer of its neighbors' road points
    const cy = oy + j * R;
    for (let i = 0; i < W; i++) { const c = j * W + i, cx = ox + i * R; if (i > 0) tryN(c, c - 1, cx, cy); if (j > 0) { tryN(c, c - W, cx, cy); if (i > 0) tryN(c, c - W - 1, cx, cy); if (i < W - 1) tryN(c, c - W + 1, cx, cy); } }
    for (let i = W - 2; i >= 0; i--) tryN(j * W + i, j * W + i + 1, ox + i * R, cy);
  }
  for (let j = H - 1; j >= 0; j--) {
    const cy = oy + j * R;
    for (let i = W - 1; i >= 0; i--) { const c = j * W + i, cx = ox + i * R; if (i < W - 1) tryN(c, c + 1, cx, cy); if (j < H - 1) { tryN(c, c + W, cx, cy); if (i < W - 1) tryN(c, c + W + 1, cx, cy); if (i > 0) tryN(c, c + W - 1, cx, cy); } }
    for (let i = 1; i < W; i++) tryN(j * W + i, j * W + i - 1, ox + i * R, cy);
  }
  const Z = new Float32Array(W * H), last = sx.length - 1;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {   // which side of the road each cell is on, and how far along
    const c = j * W + i, k = src[c], a = Math.min(k, last - 1), cx = ox + i * R, cy = oy + j * R;
    const side = (sx[a + 1] - sx[a]) * (cy - sy[k]) - (sy[a + 1] - sy[a]) * (cx - sx[k]) > 0 ? 1 : -1;
    Z[c] = notchTerrain(cx, cy, dd[c], k, side);
  }
  return {ox, oy, R, W, H, Z, D: dd};
}
function notchElev(x, y) {
  const G = NOTCH_H || (NOTCH_H = notchHeights());
  const fx = (x - G.ox) / G.R, fy = (y - G.oy) / G.R, i = Math.floor(fx), j = Math.floor(fy);
  if (i < 0 || j < 0 || i >= G.W - 1 || j >= G.H - 1) return notchTerrain(x, y, 300);
  const tx = fx - i, ty = fy - j, c = j * G.W + i, Z = G.Z;
  return (Z[c] * (1 - tx) + Z[c + 1] * tx) * (1 - ty) + (Z[c + G.W] * (1 - tx) + Z[c + G.W + 1] * tx) * ty;
}   // point-to-point roads: a timed run goes from one end to the other
const isNotchMap = () => MAP_KIND === 'notch' || MAP_KIND === 'notchR';
// Midnight City's layout. Each corner is [x, y, r, half width, height, wall]: r is the driven line's radius there (0 for a
// point on a straight, 16 for a city corner, more for the highway's sweeps), half width the road's, height above the
// street, wall how far past the road's edge the barrier stands (sidewalk in town, a shoulder up on the highway). City
// corners are real intersections: the street carries straight on past a wall (see nightData). The highway section is
// one way: a narrow ramp climbs to a raised four-lane road, a long straight and a big sweep, then a ramp back down.
const NIGHT_PTS = [[100, 0, 0, 7.5, 0, 4.4], [750, 0, 16, 7.5, 0, 4.4], [750, 220, 16, 7.5, 0, 4.4], [560, 220, 16, 7.5, 0, 4.4], [560, 420, 16, 7.5, 0, 4.4], [610, 420, 0, 7.5, 0, 4.4], [640, 420, 0, 7.5, 0, 1.4, 1], [920, 420, 0, 7.5, 0, 1.4, 1], [950, 420, 0, 7.5, 0, 4.4], [1000, 420, 16, 7.5, 0, 4.4],
  [1000, 590, 0, 7.5, 0, 4.4], [1000, 640, 0, 4.6, 0, 2.2], [1000, 780, 70, 4.6, 4.5, 2.2], [850, 780, 0, 4.6, 8, 2.2], [760, 780, 0, 7.5, 10, 2.2],
  [-300, 780, 170, 7.5, 10, 2.2], [-300, 430, 0, 7.5, 10, 2.2], [-300, 340, 0, 4.6, 8, 2.2], [-300, 220, 60, 4.6, 3.5, 2.2], [-190, 220, 0, 4.6, 0, 2.2], [-130, 220, 0, 7.5, 0, 4.4],
  [150, 220, 16, 7.5, 0, 4.4], [150, 100, 16, 7.5, 0, 4.4], [-50, 100, 16, 7.5, 0, 4.4], [-50, 0, 16, 7.5, 0, 4.4]];
// The driven line (straights in 6 m pieces, curves in 1 m ones, so the road raster has no wedges on a tight corner's
// outside) and the legs: straight strips of road with their widths and heights, what the walls and the height map use
function nightLayout(P) {
  const n = P.length, turn = [], route = [], legPts = [];
  for (let i = 0; i < n; i++) {
    const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], ax = b[0] - a[0], ay = b[1] - a[1], cx = c[0] - b[0], cy = c[1] - b[1], la = Math.hypot(ax, ay), lc = Math.hypot(cx, cy);
    const ux = ax / la, uy = ay / la, vx = cx / lc, vy = cy / lc, ang = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy), t = b[2] ? b[2] * Math.tan(Math.abs(ang) / 2) : 0;
    turn.push({ux, uy, vx, vy, ang, t, r: b[2]});
  }
  for (let i = 0; i < n; i++) {
    const b = P[i], c = P[(i + 1) % n], T = turn[i], N = turn[(i + 1) % n];
    // The straight from this corner's arc to the next one's
    const sx = b[0] + T.vx * T.t, sy = b[1] + T.vy * T.t, ex = c[0] - N.ux * N.t, ey = c[1] - N.uy * N.t, len = Math.hypot(ex - sx, ey - sy), steps = Math.max(1, Math.round(len / 6));
    for (let k = 0; k < steps; k++) route.push([sx + (ex - sx) * k / steps, sy + (ey - sy) * k / steps]);
    // and the arc at the next corner
    if (N.r) {
      const s = Math.sign(N.ang), cx = ex - N.uy * s * N.r, cy = ey + N.ux * s * N.r, arc = Math.abs(N.ang) * N.r, m = Math.max(2, Math.round(arc));
      const nx = ex - cx, ny = ey - cy;
      for (let k = 0; k < m; k++) { const a = N.ang * k / m, ca = Math.cos(a), sa = Math.sin(a); route.push([cx + nx * ca - ny * sa, cy + nx * sa + ny * ca]); }
    }
  }
  // The legs follow the corners; a big sweep is cut into short legs along its arc, so its walls curve
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], T = turn[i];
    if (T.r <= 16) { pts.push({x: b[0], y: b[1], hw: b[3], z: b[4], wall: b[5], hard: T.r > 0, tun: !!b[6]}); continue; }
    const s = Math.sign(T.ang), sx = b[0] - T.ux * T.t, sy = b[1] - T.uy * T.t, cx = sx - T.uy * s * T.r, cy = sy + T.ux * s * T.r, m = Math.max(4, Math.round(Math.abs(T.ang) * T.r / 14));
    const mx = sx - cx, my = sy - cy, Lp = Math.hypot(b[0] - a[0], b[1] - a[1]), Ln = Math.hypot(c[0] - b[0], c[1] - b[1]);
    for (let k = 0; k <= m; k++) {
      const q = T.ang * k / m, ca = Math.cos(q), sa = Math.sin(q), f = k / m;
      // Height and width ramp on through the arc: from the way there to the way on
      const mixA = 1 - T.t / Lp, mixB = T.t / Ln, g = f < 0.5 ? mixA + (1 - mixA) * f * 2 : (f - 0.5) * 2 * mixB;
      const pa = f < 0.5 ? a : b, pb = f < 0.5 ? b : c;
      pts.push({x: cx + mx * ca - my * sa, y: cy + mx * sa + my * ca, hw: pa[3] + (pb[3] - pa[3]) * g, z: pa[4] + (pb[4] - pa[4]) * g, wall: pa[5] + (pb[5] - pa[5]) * g, hard: false});
    }
  }
  const legs = pts.map((a, i) => {
    const b = pts[(i + 1) % pts.length], len = Math.hypot(b.x - a.x, b.y - a.y);
    return {ax: a.x, ay: a.y, bx: b.x, by: b.y, len, dx: (b.x - a.x) / len, dy: (b.y - a.y) / len, a, b};
  });
  return {route, legs};
}
// The freeway: a one-way, four-lane raised road, about 10 km round, all long sweeps (radius 250-400 m), for the Test Track's
// free drive only. The loop just keeps going: no laps, no start line, nobody racing. It reuses everything Midnight City
// has (the walls, lamps, gantries, traffic) with every leg built like the city's highway.
const NIGHT_FREE_PTS = [[0, 0, 0, 7.5, 7, 2.2], [1800, 0, 300, 7.5, 7, 2.2], [2600, 500, 400, 7.5, 7, 2.2], [2600, 1400, 300, 7.5, 7, 2.2], [1900, 1900, 250, 7.5, 7, 2.2], [1200, 1500, 250, 7.5, 7, 2.2],
  [600, 2000, 250, 7.5, 7, 2.2], [-300, 1800, 300, 7.5, 7, 2.2], [-900, 1000, 350, 7.5, 7, 2.2], [-700, 0, 300, 7.5, 7, 2.2]];
const NIGHT_CITY = nightLayout(NIGHT_PTS), NIGHT_FREE = nightLayout(NIGHT_FREE_PTS);
let NIGHT_ROUTE = NIGHT_CITY.route, NIGHT_LEGS = NIGHT_CITY.legs;
// The tunnel (the leg with both ends marked: a seventh number in NIGHT_PTS) and the overpasses: raised roads that cross
// over the streets you drive, purely scenery with lights moving along them. [x0, y0, x1, y1, height at each end]
const viaOf = ([ax, ay, bx, by, z0, z1]) => { const len = Math.hypot(bx - ax, by - ay); return {ax, ay, bx, by, z0, z1, len, dx: (bx - ax) / len, dy: (by - ay) / len, w: 9}; };
const NIGHT_VIAS = [[450, 769, 450, -300, 10, 7.2], [459, 110, 1250, 110, 7.6, 7.4]].map(viaOf);
// (in the open world they can't run off into the fields: each ends in a parking garage at the edge of the city)
const NIGHT_VIAS_WORLD = [[450, 769, 450, -58, 10, 7.8], [459, 110, 1052, 110, 7.6, 7.5]].map(viaOf);
let NIGHT_TUN = NIGHT_CITY.legs.find(g => g.a.tun && g.b.tun), NIGHT_VIA = NIGHT_VIAS;   // (the freeway has neither)
// In the open world (NIGHT_WORLD, true while the world is being built and up) the city keeps its streets, highway and tunnel
// but follows the clock like everywhere else: isNightCity() asks for its layout, isNightMap() for its own maps, where it is
// always midnight. 185 has its daytime look and what lights up after dark.
let NIGHT_WORLD = false;
const isNightCity = () => MAP_KIND === 'night' || MAP_KIND === 'nightR' || MAP_KIND === 'freeway' || MAP_KIND === 'freewayR';
const isNightMap = () => !NIGHT_WORLD && isNightCity();
const isFreewayMap = () => MAP_KIND === 'freeway' || MAP_KIND === 'freewayR';
// Switch the night code over to the city's or the freeway's layout (before the route is built)
function useNightLayout(free) {
  const L = free ? NIGHT_FREE : NIGHT_CITY;
  NIGHT_ROUTE = L.route; NIGHT_LEGS = L.legs;
  NIGHT_TUN = free ? null : NIGHT_CITY.legs.find(g => g.a.tun && g.b.tun); NIGHT_VIA = free ? [] : NIGHT_WORLD ? NIGHT_VIAS_WORLD : NIGHT_VIAS;
}
const isFlatMap = k => k === 'oval' || k === 'ovalR' || k === 'airfield';
// The loose-surface maps: the dirt scramble course and the rally stage, both ways
// Boulder Canyon's rock trail (see trailData): about 5.4 km of narrow dirt looping through the canyon, and the rivers it fords
const TRAIL_ROUTE = smoothLoop([[0, 0], [120, 10], [240, -20], [330, 30], [420, 10], [520, 60], [560, 150], [500, 210], [400, 190], [340, 240], [390, 310], [500, 300], [620, 270], [740, 300], [800, 390], [730, 460], [620, 430], [540, 480], [600, 560], [720, 550], [840, 520], [960, 560], [1010, 660], [930, 730], [810, 700], [700, 740], [620, 820], [500, 800], [430, 720], [330, 700], [260, 770], [160, 800], [60, 750], [90, 650], [190, 620], [240, 540], [160, 470], [60, 500], [-30, 560], [-110, 500], [-80, 400], [10, 360], [100, 390], [180, 340], [130, 260], [30, 250], [-60, 290], [-140, 230], [-130, 130], [-60, 60]]);
const TRAIL_RIVERS = [
  {w: 10, pts: [[470, -120], [480, 60], [450, 150], [470, 260], [510, 380], [520, 480], [480, 600], [560, 720], [560, 960]]},
  {w: 9, pts: [[-300, 440], [-40, 430], [130, 430], [300, 470], [480, 600]]},
  {w: 11, pts: [[1180, 500], [900, 620], [760, 620], [650, 640], [480, 600]]},
  {w: 8, pts: [[-300, 180], [-60, 180], [60, 160], [200, 180], [330, 130], [450, 150]]}];
const TRAIL_ZW = 2, TRAIL_FORD = 0.42, TRAIL_RW = 3.4;
const isTrailMap = () => MAP_KIND === 'trail';
const isDirtMap = k => k === 'dirt' || k === 'rally' || k === 'rallyR' || k === 'forest' || k === 'forestR' || k === 'trail' || k === 'mx' || k === 'coyote' || !!OFFROAD[k];   // (OFFROAD: the off-road trails, 046)
const isDirt = () => isDirtMap(MAP_KIND);
// On loose ground: off the road anywhere but the open lots, or anywhere on the dirt course
const onDirt = () => MAP_KIND === 'world' && WORLD ? WORLD.dirt : isDirt() || (S.off && !isPlot());   // (the open world remembers it from the last step in the car's region)
// A loop driven the other way round: same start point, the rest of the points reversed
const reversed = r => [r[0]].concat(r.slice(1).reverse());
// The driving school lot: a 300 m by 60 m rectangle of pavement, with a slope near the start for hill starts
const LOT_ROUTE = [[0, 0], [300, 0], [300, 140], [0, 140]];
let SEGS = [];   // (a let: the open world swaps each region's own road in and out, see withRegion)
let ROUTE_LEN = 0;
let ROUTE_OPEN = false;   // a point-to-point road (the New England stage), not a loop
// Which map is loaded: 'circuit' or 'lot'
let MAP_KIND = 'circuit';
// The open world (see "Open world" below): WORLD is its data while it is loaded; LOC the region whose own code is
// running (withRegion), its offset into the world in GOX, GOY (0 outside a region). MAP_KIND is 'world' between regions'
// code and 'link' while the car is on a connecting road.
let LOC = null, GOX = 0, GOY = 0, WORLD = null;
const isWorld = () => MAP_KIND === 'world' || MAP_KIND === 'link';
function buildRoute(pts) {
  ROUTE = pts; SEGS.length = 0; ROUTE_LEN = 0;
  for (let i = 0; i < ROUTE.length - (ROUTE_OPEN ? 1 : 0); i++) {   // (a point-to-point road has no last piece back to the start)
    const [ax, ay] = ROUTE[i], [bx, by] = ROUTE[(i + 1) % ROUTE.length], len = Math.hypot(bx - ax, by - ay);
    SEGS.push({ax, ay, bx, by, len, u0: ROUTE_LEN, dx: (bx - ax) / len, dy: (by - ay) / len});
    ROUTE_LEN += len;
  }
}
buildRoute(CIRCUIT_ROUTE);
// The drag strip: a dead-straight, dead-flat road with the start line at x = 0, the quarter mile at 402 m and the half
// mile at 805 m, with room to stop after either. A drag event's dist says which (the quarter mile if it has none).
const STRIP_ROUTE = [[-200, 0], [1600, 0]];
const QUARTER = 402.3, HALF = 804.7;
// The towns' streets (2026-12-20, "make them more complex and lively than just a grid"): each street is a polyline,
// a straight one by its two ends, a curving one by control points smoothed with Catmull-Rom (`curve`), a cul-de-sac
// ending in a turning circle (`bulb`: a ring of road round a grass island, like Willow Bend's). `townStreets` turns the
// list into lines ({name, pl, ring}); `townSegs` into the [ax, ay, bx, by] pieces buildNetwork wants. Town life (365)
// drives the lines, the road raster (150) paints from the pieces by distance, so curves and junctions come out clean.
function crPoints(pts, step) {   // a Catmull-Rom curve through the points, a point every `step` meters or so
  const n = pts.length, pl = [];
  const P = i => i < 0 ? [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]] : i >= n ? [2 * pts[n - 1][0] - pts[n - 2][0], 2 * pts[n - 1][1] - pts[n - 2][1]] : pts[i];
  const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t, f = k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3); return [f(0), f(1)]; };
  for (let i = 0; i < n - 1; i++) {
    const b = P(i), c = P(i + 1), k = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 0; j < k; j++) pl.push(cr(P(i - 1), b, c, P(i + 2), j / k));
  }
  pl.push(pts[n - 1]);
  return pl;
}
function townStreets(defs, rw) {
  return defs.map(([name, pts, o = {}]) => {
    const pl = o.curve ? crPoints(pts, 5) : pts.map(p => p.slice());
    let ring = null;
    if (o.bulb) {   // the turning circle: its center line a ring through the street's end, the road reaching rw + 8 m out
      const p = pl[pl.length - 1], q = pl[pl.length - 2], dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy), R = 8;
      const cx = p[0] + dx / d * R, cy = p[1] + dy / d * R, a0 = Math.atan2(-dy, -dx);
      ring = {cx, cy, R, pts: []};
      for (let k = 0; k <= 24; k++) { const a = a0 + k / 24 * Math.PI * 2; ring.pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
    }
    return {name, pl, ring, rw};
  });
}
const townSegs = lines => {
  const out = [];
  lines.forEach((L, li) => {   // (the fifth number: which street a piece belongs to, for the road raster's rounded corners)
    for (let i = 0; i + 1 < L.pl.length; i++) out.push([...L.pl[i], ...L.pl[i + 1], li]);
    if (L.ring) for (let i = 0; i + 1 < L.ring.pts.length; i++) out.push([...L.ring.pts[i], ...L.ring.pts[i + 1], li]);
  });
  return out;
};
// Maple Grove, a suburb: the old grid of streets 100 m apart (Maple to Pine Street east-west, 1st to 6th Avenue
// north-south) broken up: Grove Lane curves where 3rd Avenue's north end was, 2nd Avenue stops at the school's block,
// 5th Avenue and Cedar Street stop at Maple Grove Park (a 200 m square with a pond), Orchard Crescent swings out east
// of 6th Avenue past the soccer field, and three cul-de-sacs (Finch, Robin and Wren Court) run off the edges. Narrow
// roads with sidewalks and houses. A network, not a loop: it fills SEGS directly.
const SUBURB_N = 6, SUBURB_GAP = 100;
const H_STREETS = ['Maple St', 'Oak St', 'Elm St', 'Birch St', 'Cedar St', 'Pine St'];
const V_STREETS = ['1st Ave', '2nd Ave', '3rd Ave', '4th Ave', '5th Ave', '6th Ave'];
function buildNetwork(segs) {
  SEGS.length = 0; ROUTE_LEN = 0;
  for (const [ax, ay, bx, by, li] of segs) {
    const len = Math.hypot(bx - ax, by - ay);
    SEGS.push({ax, ay, bx, by, len, u0: ROUTE_LEN, dx: (bx - ax) / len, dy: (by - ay) / len, li: li === undefined ? -1 : li});
    ROUTE_LEN += len;
  }
  ROUTE = [[segs[0][0], segs[0][1]], [segs[0][2], segs[0][3]]];   // the first street, for the starting heading
}
const MG_PARK = {x0: 300, y0: 300, x1: 500, y1: 500}, MG_SCHOOL = {x0: 0, y0: 300, x1: 200, y1: 400};
// In the park: the pond (solid: a low stone rim), the gravel paths in to it and round it, the playground's sand, the
// ball field's infield; behind the school, its soccer field (lines painted on the grass); the church's parking lot
const MG_POND = {x: 432, y: 438, r: 30}, MG_PLAY = {x: 345, y: 345, r: 11}, MG_DIAMOND = {x: 458, y: 350};
const MG_PATHS = [[[300, 352], [404, 410]], [[402, 300], [414, 404]], [[300, 470], [398, 452]], [[500, 392], [462, 424]], [[468, 500], [450, 470]]];
const MG_FIELD = {x0: 34, y0: 352, x1: 166, y1: 394}, MG_CHURCH_LOT = {x0: 362, y0: 110, x1: 392, y1: 152};
const MG_LINES = townStreets([
  ['Maple St', [[0, 0], [500, 0]]], ['Oak St', [[0, 100], [500, 100]]], ['Elm St', [[0, 200], [500, 200]]],
  ['Birch St', [[0, 300], [500, 300]]], ['Cedar St', [[0, 400], [300, 400]]], ['Pine St', [[0, 500], [500, 500]]],
  ['1st Ave', [[0, 0], [0, 500]]], ['2nd Ave', [[100, 0], [100, 300]]], ['2nd Ave', [[100, 400], [100, 500]]],
  ['Grove Ln', [[200, 0], [218, 40], [236, 100], [230, 152], [200, 200]], {curve: true}], ['3rd Ave', [[200, 200], [200, 500]]],
  ['4th Ave', [[300, 0], [300, 500]]], ['5th Ave', [[400, 0], [400, 300]]], ['6th Ave', [[500, 0], [500, 500]]],
  ['Orchard Cres', [[500, 35], [538, 58], [566, 120], [560, 200], [530, 262], [500, 285]], {curve: true}],
  ['Finch Ct', [[350, 0], [346, -36], [356, -64]], {curve: true, bulb: true}],
  ['Robin Ct', [[150, 500], [154, 536], [146, 562]], {curve: true, bulb: true}],
  ['Wren Ct', [[0, 350], [-36, 354], [-64, 344]], {curve: true, bulb: true}],
], 4);
const SUBURB_SEGS = townSegs(MG_LINES);
// Downtown: a grid of city streets 120 m apart (Water St to King St east-west, Broadway to Bridge St north-south),
// flat, with Commerce Ave cutting across it on the diagonal from Union St and Broadway to King St and Bank St. City Hall
// stands on its plaza on Water St, Union Square is a park, and traffic lights work the four-way junctions. Built like
// Maple Grove.
const CITY_N = 6, CITY_GAP = 120;
const CITY_H = ['Water St', 'Market St', 'Main St', 'Union St', 'Grand St', 'King St'];
const CITY_V = ['Broadway', 'Park Ave', 'Bank St', 'Court St', 'Mill St', 'Bridge St'];
const CITY_LINES = townStreets([
  ...CITY_H.map((n, k) => [n, [[0, k * CITY_GAP], [600, k * CITY_GAP]]]), ...CITY_V.map((n, k) => [n, [[k * CITY_GAP, 0], [k * CITY_GAP, 600]]]),
  ['Commerce Ave', [[0, 360], [120, 480], [240, 600]]],
], 5);
const CITY_SEGS = townSegs(CITY_LINES);
const CITY_PLAZA = {x0: 0, y0: 0, x1: 120, y1: 120}, CITY_PARK = {x0: 360, y0: 360, x1: 480, y1: 480};
