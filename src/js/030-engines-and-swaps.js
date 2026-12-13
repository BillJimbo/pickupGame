/* ---------- engines and engine swaps ---------- */
// Every car's own engine can be swapped into other cars it fits, plus three swap-only engines. An engine carries
// everything about how the car makes power, sounds and starts; the transmission, chassis and body stay the car's own.
// kg is roughly what the engine weighs, so a swap makes the car heavier or lighter.
const ENGINE_FIELDS = {hp: 0, peakTq: 0, tqPeak: 0, curve: null, idle: 800, redline: 6000, limiter: true, float: 0, gaugeMax: 7000, cyl: 4,
  inertia: 3, idleTq: 0.2, stockTurbo: false, boostPsi: 0, spoolLo: 2500, spoolHi: 4000, offBoost: null, twinTurbo: false, bovStock: false, diesel: false, cam: null, hybrid: null, electric: false, battery: null, eAxle: null, aircooled: false,
  fdMul: 1, overRev: null, fuel: null, eff: null, antiLag: 0};   // antiLag: a rally engine's anti-lag, the share of boost it keeps off the throttle   // eff: thermal efficiency for fuel use, if not the usual for its fuel   // fuel: 'carb' or 'mech' for engines with no ECU (their tuning is carb or injection tuning)   // fdMul: an engine swap that comes with its own gearing (the ATC's V-twin); overRev: the ATC single's toughness
const ENGINE_INFO = {
  semi379: ['Caterpillar 3406E 14.6 turbodiesel', 1300], billtruck: ['4.2 inline-six diesel', 300], pickup: ['22R 2.4 carb', 150], pickup4x4: ['22R-E 2.4 injected (built)', 155], celica: ['4A-FE 1.6', 120], ram: ['6.7 Cummins turbodiesel', 500], ae86: ['4A-GE 1.6 twin cam', 125],
  civic88: ['D16A6 1.6', 110], miata90: ['B6ZE 1.6', 115], s13: ['KA24E 2.4', 160], fox87: ['Ford 5.0 V8', 210], camaro86: ['Chevy 5.0 V8', 230],
  gti84: ['VW 1.8 eight valve', 120], cabrio90: ['VW 1.8 eight valve', 120], cabrio01: ['VW 2.0 eight valve', 135], greta: ['VW 2.0 eight valve, tuned', 135], fc88: ['13B turbo rotary', 140], mr291: ['3S-GTE 2.0 turbo', 160],
  supra3: ['7M-GTE 3.0 turbo six', 230], gn87: ['Buick 3.8 turbo V6', 200], z3290: ['VG30DETT 3.0 twin turbo V6', 240], r32: ['RB26DETT 2.6 twin turbo six', 270],
  fd93: ['13B-REW twin turbo rotary', 145], supra4: ['2JZ-GTE 3.0 twin turbo six', 260], nsx91: ['C30A 3.0 V6 VTEC', 200], r34: ['RB26DETT (R34)', 270],
  viper96: ['Viper 8.0 V10', 320], c964: ['3.6 air-cooled flat six', 200],
  vette1: ['Chevy 327 V8 (C1)', 240], vette2: ['Chevy L79 327 V8 (C2)', 240], vette3: ['Chevy LT-1 350 V8 (C3)', 245], vette4: ['Chevy LT1 5.7 V8 (C4)', 220],
  vette5: ['Chevy LS1 5.7 V8 (C5)', 180], vette6: ['Chevy LS3 6.2 V8 (C6)', 185], vette7: ['Chevy LT1 6.2 V8 (C7)', 210], vette8: ['Chevy LT2 6.2 V8 (C8)', 215],
  rabbit83: ['VW 1.7 eight valve', 115], rabbitpu: ['VW 1.6 diesel', 140],
  caprice66: ['Chevy 396 V8 (L35)', 300], caprice85: ['Chevy 305 V8', 240], caprice94: ['Chevy LT1 5.7 V8 (B-body)', 220],
  grandam73: ['Pontiac 400 V8', 290], grandam79: ['Pontiac 301 V8', 230], grandam87: ['GM 2.0 turbo four', 140], grandam93: ['Quad 4 2.3 HO', 145],
  grandam01: ['GM 2.4 Twin Cam', 145], insight00: ['Honda ECA 1.0 three with IMA', 95], ev1: ['EV1 AC induction motor', 70], horse: ['One horse', 0], buggy: ['One horse', 0], boom: ['One porcupine', 0], roadster26: ['Tesla tri-motor', 150], cr250: ['Honda CR250 two-stroke', 40], atc110: ['Honda 105cc single', 25], mazdago: ['Mazda 482cc single', 60], ginogo: ['Mazda 482cc single', 60],
  crv97: ['Honda B20B 2.0', 135], beetle67: ['VW 1500 air-cooled flat four', 115], beetle99: ['VW 1.8T twenty-valve', 145], beetle13: ['VW 2.0 TSI', 145], crv03: ['Honda K24A1 2.4 i-VTEC', 150], odyssey10: ['Honda J35A7 3.5 V6', 175], lesabre98: ['Buick 3800 Series II V6', 175], crv07: ['Honda K24Z1 2.4 i-VTEC', 150], explorer91: ['Ford 4.0 OHV V6', 200], explorer98: ['Ford 4.0 SOHC V6', 195], aviator04: ['Ford 4.6 DOHC 32-valve V8', 240],
  alltrac91: ['3S-GTE 2.0 turbo (All-Trac)', 160], brat85: ['Subaru EA81 1.8 flat four', 110], justy90: ['Subaru EF12 1.2 three', 80], wrx99: ['Subaru EJ20 2.0 turbo flat four', 140], wrc99: ['Subaru EJ20 2.0 turbo flat four (WRC, restricted, anti-lag)', 145], wrx16: ['Subaru FA20DIT 2.0 turbo flat four', 145], svx92: ['Subaru EG33 3.3 flat six', 190], f15077: ['Ford 351M V8', 300], galaxie63: ['Ford 390 FE V8', 290], dmc81: ['PRV 2.85 V6', 150], forester11: ['Subaru EJ253 2.5 flat four', 150], metro90: ['Suzuki G10 1.0 three', 65]
};
// Gino's Mazda-Go: the shop's delivery trike, given to you for gold on all six deliveries (never sold, never raced by
// the AI: ROSTER special). Gino's red, a rider in the white shop uniform and red cap, and a big insulated pizza box on
// the bed in red, white and green that halves the pizzas' wear (pizzaCare).
CARS.ginogo = Object.assign({}, CARS.mazdago, {body: 'ginogo', name: "Gino's Go", label: "Gino's Go", short: "Gino's Go", paint: '#b8231f', pizzaCare: 0.5,
  specs: ['482cc single, air-cooled: 10 hp at 3,200 rpm, 26 Nm at 2,000 rpm', 'Three-speed, rear-wheel drive, 540 kg with the pizza box',
    'The insulated box halves the pizzas\' wear. Gino\'s best driver rides this'],
  note: 'Gino\'s own delivery trike. The pizzas ride in a padded box',
  blurb: "Gino's Pizza's 1931 Mazda-Go: shop red, a white uniform for the rider, and an insulated box on the back that keeps every pie in one piece. Gino only lends it to his best.",
  rider: {hat: '#b8231f', top: '#eae6dc', legs: '#2e2a26', hands: '#c9a27a'}, mass: 540,
  shape: Object.assign({}, CARS.mazdago.shape, {parts: CARS.mazdago.shape.parts.concat(parts(
    full('w', -1.4, -0.6, 0.48, 0.66, 1.28), full('gn', -1.42, -0.58, 0.51, 0.97, 1.03),       // the box: white, with a green band just above the bed's sides
    full('p', -1.43, -0.57, 0.51, 1.28, 1.34), full('p', -0.62, -0.58, 0.3, 0.95, 1.18)))})});   // its red lid, and a red sign on the front
CAB3D.ginogo = CAB3D.mazdago;
// Carbureted engines have no rev limiter: nothing cuts the fuel or the spark, so like the pickup's 22R they rev until the
// valves float, 300 rpm past the redline (the tach's red still starts at the redline). Engines with an ECU keep their
// limiters, diesels their governors, and the CIS-injected Volkswagens their rev-limiting distributor rotors.
for (const C of Object.values(CARS)) if (C.fuel === 'carb' && C.limiter !== false) { C.limiter = false; C.float = C.redline + 300; }
const ENGINES = {};
for (const [id, [name, kg]] of Object.entries(ENGINE_INFO)) {
  const e = {name, kg, spec: CARS[id].specs[0]};
  for (const k of Object.keys(ENGINE_FIELDS)) e[k] = CARS[id][k] ?? ENGINE_FIELDS[k];
  ENGINES[id] = e;
}
// The swap-only engines
Object.assign(ENGINES, {
  ls1: Object.assign({}, ENGINE_FIELDS, {name: 'Chevy LS1 5.7 V8', kg: 180, spec: 'LS1 5.7 V8: 345 hp at 5,200 rpm, 475 Nm at 4,400 rpm',
    hp: 345, peakTq: 475, tqPeak: 4400, idle: 700, redline: 6200, gaugeMax: 7000, cyl: 8, inertia: 3, idleTq: 0.35,
    curve: makeCurve({hp: 345, hpRpm: 5200, peakTq: 475, tqPeak: 4400, redline: 6200, lowFrac: 0.72})}),
  tdi: Object.assign({}, ENGINE_FIELDS, {name: 'VW 1.9 TDI', kg: 160, spec: '1.9 TDI turbodiesel: 90 hp at 3,750 rpm, 210 Nm at 1,900 rpm',
    hp: 90, peakTq: 210, tqPeak: 1900, idle: 850, redline: 4500, gaugeMax: 6000, cyl: 4, inertia: 2.5, idleTq: 0.45,
    stockTurbo: true, diesel: true, boostPsi: 13, spoolLo: 1300, spoolHi: 2000, offBoost: 0.55,
    curve: [[0, 0], [600, 100], [1000, 140], [1500, 190], [1900, 210], [2500, 210], [3000, 195], [3750, 171], [4300, 120], [4800, 60]]}),
  k20: Object.assign({}, ENGINE_FIELDS, {name: 'Honda K20A 2.0 i-VTEC', kg: 145, spec: 'K20A 2.0 i-VTEC: 220 hp at 8,000 rpm, 206 Nm at 7,000 rpm',
    hp: 220, peakTq: 206, tqPeak: 7000, idle: 800, redline: 8600, gaugeMax: 10000, cyl: 4, inertia: 5.5, cam: {kind: 'vtec', rpm: 5800, low: 0.84},
    curve: makeCurve({hp: 220, hpRpm: 8000, peakTq: 206, tqPeak: 7000, redline: 8600, lowFrac: 0.6})}),
  // Ford's 427 FE "R-code": the 1963 racing big-block with two four-barrels and a solid-lifter cam, 425 hp gross.
  // Carbureted, so no limiter: its valves float past the redline like every carb engine's.
  fe427: Object.assign({}, ENGINE_FIELDS, {name: 'Ford 427 FE V8 (R-code)', kg: 300, spec: '427 FE V8, two four-barrels: 425 hp at 6,000 rpm, 651 Nm at 3,700 rpm (gross)',
    hp: 425, peakTq: 651, tqPeak: 3700, idle: 800, redline: 6200, gaugeMax: 7000, cyl: 8, inertia: 3, idleTq: 0.3, fuel: 'carb', limiter: false, float: 6500,
    curve: makeCurve({hp: 425, hpRpm: 6000, peakTq: 651, tqPeak: 3700, redline: 6200, lowFrac: 0.66})}),
  // GM's 3400 (LA1) pushrod V6, the 2001 Grand Am's other factory engine (GT and SE2): 175 hp, a broad torquey
  // midrange and the classic GM V6 growl. It only came with the four-speed automatic in the Grand Am.
  la1: Object.assign({}, ENGINE_FIELDS, {name: 'GM 3400 3.4 V6', kg: 170, spec: '3400 3.4 V6 (LA1): 175 hp at 4,800 rpm, 278 Nm at 4,000 rpm',
    hp: 175, peakTq: 278, tqPeak: 4000, idle: 700, redline: 6000, gaugeMax: 7000, cyl: 6, inertia: 3.5, idleTq: 0.3,
    curve: makeCurve({hp: 175, hpRpm: 4800, peakTq: 278, tqPeak: 4000, redline: 6000, lowFrac: 0.72})}),
  // A Honda VT1100 Shadow V-twin for the ATC110: ten times the engine, a 45-degree twin that fires unevenly
  // (potato-potato), with the kit's much taller sprockets (fdMul) so it can use its power: about 64 mph flat out
  vtwin: Object.assign({}, ENGINE_FIELDS, {name: 'Honda VT1100 Shadow V-twin', kg: 80, spec: 'VT1100 1,099cc 45-degree V-twin: 55 hp at 5,000 rpm, 87 Nm at 2,750 rpm',
    hp: 55, peakTq: 87, tqPeak: 2750, idle: 950, redline: 5500, gaugeMax: 7000, cyl: 2, inertia: 5, idleTq: 0.3, fdMul: 0.34,
    curve: makeCurve({hp: 55, hpRpm: 5000, peakTq: 87, tqPeak: 2750, redline: 5500, lowFrac: 0.7})}),
  // The Corvette ZR1X's powertrain: the LT7, a 5.5 twin-turbo flat-plane V8 (1,064 hp), and the E-Ray's electric motor
  // driving the front wheels (186 hp) from a small battery, about 1,250 hp together. Its weight (kg) includes the motor,
  // the battery and the front drive, about 260 kg more than the LT2 install.
  lt7: Object.assign({}, ENGINE_FIELDS, {name: 'LT7 5.5 twin turbo V8 + front e-motor (ZR1X)', kg: 475,
    spec: 'LT7 5.5 twin turbo flat-plane V8: 1,064 hp at 7,000 rpm, 1,123 Nm at 6,000 rpm, plus a 186 hp front motor',
    hp: 1064, peakTq: 1123, tqPeak: 6000, idle: 900, redline: 8000, gaugeMax: 9000, cyl: 8, inertia: 4.5,
    stockTurbo: true, twinTurbo: true, boostPsi: 30, spoolLo: 2800, spoolHi: 4300, offBoost: 0.5, bovStock: true,
    eAxle: {kW: 139, wheelNm: 1500, kWh: 1.9},
    curve: makeCurve({hp: 1064, hpRpm: 7000, peakTq: 1123, tqPeak: 6000, redline: 8000, lowFrac: 0.6})})
});
// What fits where: family swaps (the 2JZ into the A70, the RB26 into an S13, the 13B-REW into an FC), the TDI into the
// Volkswagens, and some fun ones (an LS in a Miata, a Cummins in the pickup, the Viper V10 in the Ram, as the SRT-10 had)
const SWAPS = {
  pickup: ['pickup4x4', 'supra4', 'supra3', 'ls1', 'ram'], celica: ['ae86', 'mr291', 'supra4'], ram: ['viper96'],
  ae86: ['celica', 'mr291', 'k20', 'supra4', 'ls1'], civic88: ['k20'], miata90: ['ls1', 'k20', 'fd93'],
  s13: ['r32', 'supra4', 'ls1', 'fd93'], fox87: ['ls1'], camaro86: ['ls1'], gti84: ['cabrio01', 'rabbitpu', 'tdi', 'k20'], cabrio90: ['cabrio01', 'rabbitpu', 'tdi'],
  cabrio01: ['tdi', 'k20'],
  fc88: ['fd93', 'ls1'], mr291: ['supra4', 'k20'], supra3: ['supra4', 'ls1'], gn87: ['ls1'], z3290: ['r32', 'ls1'],
  r32: ['supra4', 'ls1'], fd93: ['ls1', 'supra4'], supra4: ['ls1'], nsx91: ['ls1', 'supra4'], r34: ['supra4'], viper96: ['ls1'], c964: ['ls1'],
  // Corvettes take each other's engines (a restomod C1 or C2 with a modern LS is a classic), and the LS3 goes into the old muscle
  vette1: ['vette3', 'vette5', 'vette6'], vette2: ['vette3', 'vette5', 'vette6', 'vette7'], vette3: ['vette5', 'vette6'], vette4: ['vette5', 'vette6'],
  vette5: ['vette6', 'vette7'], vette6: ['vette5', 'vette7'], vette7: ['vette6', 'vette8'], vette8: ['vette7', 'lt7'],
  // The Rabbits: the GTI's 1.8 and the Cabrio's 2.0 are the classic upgrades; the pickup can lose its diesel for the 1.7
  rabbit83: ['rabbitpu', 'gti84', 'cabrio01', 'tdi', 'k20'], rabbitpu: ['rabbit83', 'cabrio01', 'tdi'],
  caprice66: ['vette2', 'vette3', 'ls1'], caprice85: ['caprice94', 'vette4', 'ls1'], caprice94: ['ls1', 'vette5', 'vette6'],
  grandam73: ['vette3', 'ls1'], grandam79: ['grandam73', 'ls1'], grandam87: ['grandam93'], grandam93: ['grandam87'], grandam01: ['la1', 'grandam93'],
  insight00: ['k20'], atc110: ['vtwin'], crv97: ['crv03', 'k20'], beetle67: ['c964'], beetle99: ['beetle13', 'cabrio01', 'tdi', 'k20'], beetle13: ['beetle99', 'tdi'], crv03: ['k20', 'crv97'], odyssey10: ['k20', 'ls1'], lesabre98: ['gn87', 'la1', 'ls1'], crv07: ['crv03', 'k20'], explorer91: ['explorer98', 'fox87', 'ls1'], explorer98: ['explorer91', 'fox87', 'ls1'], aviator04: ['fox87', 'ls1'],
  // The Subarus swap among themselves (an EJ20 turbo in a BRAT or a Justy is a classic), the All-Trac takes the Toyota turbo engines
  billtruck: ['ram', 'tdi', 'ls1'], alltrac91: ['supra4', 'ls1'], brat85: ['wrx99', 'forester11'], f15077: ['fox87', 'fe427', 'ls1'], galaxie63: ['fe427', 'fox87', 'ls1'], dmc81: ['ls1', 'c964'], justy90: ['wrx99'], wrx99: ['wrc99', 'wrx16', 'svx92', 'ls1'], wrc99: ['wrx99', 'wrx16', 'svx92', 'ls1'], wrx16: ['wrx99', 'wrc99', 'svx92', 'ls1'], svx92: ['wrx99', 'ls1'], forester11: ['wrx99', 'wrx16', 'svx92'], metro90: ['k20']
};
SWAPS.camaro86.push('vette6'); SWAPS.fox87.push('vette6'); SWAPS.s13.push('vette6');
// Swap prices: the engine itself, plus Bill's labor to fit it. The engine costs what it is worth, whatever it goes
// into (the 2JZ and the RB26 carry a legend premium). Labor depends on how hard the job is: a swap within the same
// maker family is straightforward, a cross-brand swap needs mounts, wiring and a custom tune, and putting a diesel into
// a gas car means a whole fuel system. Higher-tier cars take a little longer to work on.
const ENGINE_COST = {semi379: 18000, billtruck: 3200, pickup: 900, pickup4x4: 2400, celica: 600, ram: 11000, ae86: 1500, civic88: 700, miata90: 900, s13: 1000, fox87: 2500, camaro86: 2000,
  gti84: 700, cabrio90: 700, cabrio01: 900, greta: 1400, fc88: 2500, mr291: 4000, supra3: 3800, gn87: 4500, z3290: 5500, r32: 14000, fd93: 7000, supra4: 12000,
  nsx91: 9000, r34: 16000, viper96: 18000, c964: 8000, ls1: 8000, tdi: 2000, k20: 5000, lt7: 60000, vtwin: 1800, la1: 1500,
  vette1: 7000, vette2: 9500, vette3: 9000, vette4: 5000, vette5: 8000, vette6: 10500, vette7: 13500, vette8: 17000, rabbit83: 600, rabbitpu: 1200,
  caprice66: 3500, galaxie63: 2500, fe427: 9000, caprice85: 1200, caprice94: 4500, grandam73: 3000, grandam79: 1000, grandam87: 1800, grandam93: 1200, grandam01: 1200, insight00: 3000, odyssey10: 2200, lesabre98: 1200, ev1: 6000, horse: 0, boom: 0, buggy: 0, roadster26: 40000, cr250: 900, atc110: 300, mazdago: 1500, ginogo: 1500, crv97: 1500, beetle67: 900, beetle99: 1800, beetle13: 3200, crv03: 2500, crv07: 2800, explorer91: 1200, explorer98: 1800, aviator04: 3500, alltrac91: 3500, brat85: 600, justy90: 500, wrx99: 6000, wrx16: 6500, wrc99: 30000, svx92: 3500, f15077: 1200, dmc81: 2500, forester11: 2000, metro90: 300};
// Maker families, for the labor: GM covers Chevrolet and Buick, Honda covers Acura, Chrysler covers Dodge and Ram
const MAKER = {semi379: 'paccar', billtruck: 'bill', pickup: 'toyota', pickup4x4: 'toyota', celica: 'toyota', ae86: 'toyota', mr291: 'toyota', supra3: 'toyota', supra4: 'toyota', ram: 'chrysler', viper96: 'chrysler',
  civic88: 'honda', nsx91: 'honda', k20: 'honda', vtwin: 'honda', la1: 'gm', lt7: 'gm', miata90: 'mazda', fc88: 'mazda', fd93: 'mazda', s13: 'nissan', z3290: 'nissan', r32: 'nissan', r34: 'nissan',
  fox87: 'ford', galaxie63: 'ford', fe427: 'ford', camaro86: 'gm', gn87: 'gm', ls1: 'gm', vette1: 'gm', vette2: 'gm', vette3: 'gm', vette4: 'gm', vette5: 'gm', vette6: 'gm', vette7: 'gm', vette8: 'gm', gti84: 'vw', cabrio90: 'vw', cabrio01: 'vw', greta: 'vw', tdi: 'vw', rabbit83: 'vw', rabbitpu: 'vw',
  caprice66: 'gm', caprice85: 'gm', caprice94: 'gm', grandam73: 'gm', grandam79: 'gm', grandam87: 'gm', grandam93: 'gm', grandam01: 'gm', insight00: 'honda', odyssey10: 'honda', lesabre98: 'gm', roadster26: 'tesla', ev1: 'gm', horse: 'horse', boom: 'horse', buggy: 'horse', cr250: 'honda', atc110: 'honda', mazdago: 'mazda', ginogo: 'mazda', crv97: 'honda', beetle67: 'vw', beetle99: 'vw', beetle13: 'vw', crv03: 'honda', crv07: 'honda', explorer91: 'ford', explorer98: 'ford', aviator04: 'ford', c964: 'porsche', alltrac91: 'toyota', brat85: 'subaru', justy90: 'subaru', wrx99: 'subaru', wrx16: 'subaru', wrc99: 'subaru', svx92: 'subaru', f15077: 'ford', dmc81: 'delorean', forester11: 'subaru', metro90: 'gm'};
function swapPrice(body, eng) {
  const r = ROSTER.find(x => x.body === body), E = ENGINES[eng];
  const hard = (MAKER[eng] === MAKER[body] ? 1 : 1.8) + (E.diesel && !CARS[body].diesel ? 0.6 : 0);
  const labor = Math.round(900 * hard * [1, 1.3, 1.6][r.tier - 1] / 50) * 50;
  return {engine: ENGINE_COST[eng], labor, total: ENGINE_COST[eng] + labor};
}
const swapsFor = id => [id].concat(SWAPS[id] || []);
