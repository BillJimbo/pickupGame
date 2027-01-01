/* ---------- race series: proper races against AI drivers ---------- */
// Circuit races run on the circuit, forwards or reversed, from a standing start on a grid; drags are a quarter mile side
// by side on the strip. Each series has an entry rule. The top three are paid, once a day per event.
// The AI drivers follow the road: each knows its car's power, weight and grip, brakes for the corners ahead, launches
// after a short reaction time, and swings out to pass you. You can bump into them.
const DRIVERS = ['Dale', 'Rita', 'Kenji', 'Marco', 'Big Steve', 'Yuki', 'Darnell', 'Ingrid', 'Tommy', 'Lupe', 'Hank', 'Mei', 'Rusty', 'Priya', 'Vince', 'Sol', 'Dot', 'Nobu'];
// For the championship rules: makes, sport-utilities, where the engine sits
const JAPAN = ['Toyota', 'Honda', 'Mazda', 'Nissan', 'Subaru', 'Acura'];
const SUVS = ['crv97', 'crv03', 'crv07', 'explorer91', 'explorer98', 'aviator04', 'forester11'].concat(carDefsWith('suv'));   // (+ defineCar's suv: true)
const isTrucky = r => isTruck(r) || SUVS.includes(r.body);
const midOrRear = r => !!(CARS[r.body] && (CARS[r.body].mid || CARS[r.body].rearEngine));
// Trucks, for the Diesel Drag: the Toyota pickup, the Ram, the Rabbit Pickup and the Subaru BRAT
const isTruck = r => r.body === 'pickup' || r.body === 'pickup4x4' || r.body === 'ram' || r.body === 'rabbitpu' || r.body === 'brat85' || r.body === 'f15077' || r.body === 'billtruck' || r.body === 'semi379' ||
  !!(CAR_DEFS[r.body] && CAR_DEFS[r.body].truck);   // (defineCar's truck: true)
const carYear = c => c.year || rosterOf(c).year;
// Rough power of a career car as it stands: its engine (swapped or not), forced induction, exhaust and condition
function carHp(c) {
  const r = rosterOf(c), p = c.parts || {}, E = effCar(r.body, p.engine);
  const fiMul = ({petrol: {turbo: 1.4, twin: 1.5, sc: 1.3, twincharge: 1.5}, factory: {turbo: 1.25, twin: 1.6, twincharge: 1.3},
    diesel: {turbo: 1.3, twin: 1.45, twincharge: 1.2}, dieselNA: {turbo: 1.4}, blown: {sc: 1.15}, electric: {}, horse: {}})[fiKindFor(r.body, p.engine)][p.fi] || 1;
  const ex = isElectric(r.body, p.engine) ? (partTiersFor('ecu', r.body, p.engine).tiers[tierOf(p.ecu)].tq || 1)
    : (partTiersFor('exhaust', r.body).tiers[tierOf(p.exhaust)].tq || 1) * (partTiersFor('ecu', r.body).tiers[tierOf(p.ecu)].tq || 1);
  return Math.round(E.hp * fiMul * ex * (0.55 + 0.45 * c.engine / 100) * (0.85 + 0.15 * Math.min(1, c.oil / 40)));
}
const carBoosted = c => { const r = rosterOf(c), p = c.parts || {}; return effCar(r.body, p.engine).stockTurbo || effCar(r.body, p.engine).stockSC || (p.fi && p.fi !== 'none'); };
// Race categories. Each needs a reputation level: level 1 comes with Gino's recommendation, the rest from racing.
const CATS = [
  {id: 'beginner', name: 'Beginner', level: 1, blurb: 'Club races for cheap cars. Gino\'s letter gets you in.'},
  {id: 'amateur', name: 'Amateur', level: 2, blurb: 'Faster fields and bigger purses.'},
  {id: 'pro', name: 'Professional', level: 3, blurb: 'Serious machinery and serious drivers.'},
  {id: 'special', name: 'Special', level: 1, blurb: 'One-off challenges with their own rules: an economy run against the clock and the fuel gauge, and racing in the rain.'}
];
const SERIES = [
  // The Three-Wheeler Scramble comes first: Gino's letter opens only this, and winning both rounds opens the rest of Beginner
  {id: 'atc', cat: 'beginner', name: 'Three-Wheeler Scramble', rule: 'Honda ATC110s only', skill: 0.72,
   ok: (c, r) => r.id === 'atc110', why: 'ATC110s only.', pool: r => r.id === 'atc110',
   events: [{id: 'atc1', name: 'Lot scramble', map: 'plot', laps: 1, prize: 300}, {id: 'atc2', name: 'Dirt scramble', map: 'dirt', laps: 1, prize: 450}]},
  {id: 'rabbit', cat: 'beginner', name: 'Rabbit Run', rule: 'Volkswagen Rabbits only, hatchback or pickup', skill: 0.72,
   ok: (c, r) => r.id === 'rabbit83' || r.id === 'rabbitpu', why: 'Volkswagen Rabbits only.', pool: r => r.id === 'rabbit83' || r.id === 'rabbitpu',
   reward: {cash: 1500},
   events: [{id: 'rab1', name: 'Bunny hop', map: 'plot', laps: 2, prize: 900}, {id: 'rab2', name: 'Warren loop', map: 'plotR', laps: 2, prize: 1400}]},
  // The Gravel Rally: any tier 1 car on the narrow gravel stage, one lap each way (a three-wheeler may enter, if you dare;
  // the AI field is cars only)
  {id: 'rally', cat: 'beginner', name: 'Gravel Rally', rule: 'Tier 1 cars on a gravel stage', skill: 0.76,
   ok: (c, r) => r.tier === 1, why: 'Tier 1 cars only.', pool: r => r.tier === 1 && !CARS[r.body].trikeTips,
   reward: {car: 'brat85'},
   events: [{id: 'rally1', name: 'Forest stage', map: 'rally', laps: 1, prize: 1800}, {id: 'rally2', name: 'Quarry stage', map: 'rallyR', laps: 1, prize: 2400}]},
  {id: 'junk', cat: 'beginner', name: 'Junkyard Cup', rule: 'Tier 1 cars with 130 hp or less', skill: 0.75,
   ok: (c, r) => r.tier === 1 && carHp(c) <= 130, why: 'Tier 1 cars with 130 hp or less only.', pool: r => r.tier === 1 && r.hp <= 130,
   reward: {cash: 3000},
   events: [{id: 'junk1', name: 'Round 1', map: 'plot', laps: 2, prize: 1500}, {id: 'junk2', name: 'Round 2', map: 'plotR', laps: 2, prize: 2000}]},
  {id: 'drags', cat: 'beginner', name: 'Friday Night Drags', rule: 'Any car. One on one over a quarter mile', skill: 0.84,
   ok: () => true, why: '', pool: (r, me) => r.tier === me.tier,
   reward: {cash: 1500},
   events: [{id: 'drag1', name: 'Quarter mile', map: 'strip', prize: 800}, {id: 'drag2', name: 'Half mile', map: 'strip', dist: HALF, prize: 1200}]},
  // Sunday Cup: front-wheel drive tier 1 cars round the club circuit and the lot
  {id: 'sunday', cat: 'beginner', name: 'Sunday Cup', rule: 'Front-wheel drive tier 1 cars', skill: 0.74,
   ok: (c, r) => r.tier === 1 && CARS[r.body].drive === 'front', why: 'Front-wheel drive tier 1 cars only.', pool: r => r.tier === 1 && CARS[r.body].drive === 'front',
   reward: {cash: 2500},
   events: [{id: 'sun1', name: 'Morning heat', map: 'short', laps: 2, prize: 1200}, {id: 'sun2', name: 'Afternoon final', map: 'plot', laps: 2, prize: 1600}]},
  // Lightweight Challenge: tier 1 cars under 1,000 kg
  {id: 'light', cat: 'beginner', name: 'Lightweight Challenge', rule: 'Tier 1 cars under 1,000 kg', skill: 0.75,
   ok: (c, r) => r.tier === 1 && r.kg < 1000, why: 'Tier 1 cars under 1,000 kg only.', pool: r => r.tier === 1 && r.kg < 1000 && !CARS[r.body].trikeTips,
   reward: {car: 'civic88'},
   events: [{id: 'lw1', name: 'Featherweight', map: 'plotR', laps: 2, prize: 1300}, {id: 'lw2', name: 'Bantam', map: 'short', laps: 2, prize: 1700}]},
  // Truck Trials: pickups and sport-utilities on the dirt
  {id: 'trucks', cat: 'beginner', name: 'Truck Trials', rule: 'Pickups and SUVs, in the dirt', skill: 0.74,
   ok: (c, r) => isTrucky(r), why: 'Pickups and SUVs only.', pool: isTrucky,
   reward: {cash: 3000},
   events: [{id: 'trk1', name: 'Mud bath', map: 'dirt', laps: 2, prize: 1400}, {id: 'trk2', name: 'Forest run', map: 'rally', laps: 1, prize: 1900}]},
  // Country Road Classic: tier 1 cars built before 1990, one lap of the valley road
  {id: 'classic', cat: 'beginner', name: 'Country Road Classic', rule: 'Tier 1 cars built before 1990', skill: 0.76,
   ok: (c, r) => r.tier === 1 && carYear(c) < 1990, why: 'Tier 1 cars built before 1990 only.', pool: r => r.tier === 1 && (r.years || [r.year])[0] < 1990 && !CARS[r.body].trikeTips,
   reward: {cash: 2000},
   events: [{id: 'cls1', name: 'Valley road', map: 'circuit', laps: 1, prize: 1800}]},

  {id: 'eighties', cat: 'amateur', name: '80s Heroes', rule: 'Cars built from 1980 to 1989', skill: 0.82,
   ok: c => carYear(c) >= 1980 && carYear(c) <= 1989, why: 'Your car has to be built in the 1980s.', pool: r => (r.years || [r.year])[0] <= 1989 && (r.years || [r.year])[0] >= 1980,
   reward: {car: 'ae86'},
   events: [{id: '80s1', name: 'Feature race', map: 'circuitR', laps: 2, prize: 4000}, {id: '80s2', name: 'Airfield dash', map: 'airfield', laps: 2, prize: 5000}]},
  // The Diesel Drag: any truck may enter, but the trucks waiting for you are built Rams (a tuned Cummins, aiPower)
  {id: 'diesel', cat: 'amateur', name: 'Diesel Drag', rule: 'Trucks only. The locals run built Cummins Rams', skill: 0.93, aiPower: 1.45,
   ok: (c, r) => isTruck(r), why: 'Trucks only.', pool: r => r.body === 'ram',
   reward: {cash: 8000},
   events: [{id: 'dsl1', name: 'Truck drag', map: 'strip', prize: 6000}, {id: 'dsl2', name: 'Half-mile haul', map: 'strip', dist: HALF, prize: 8000}]},
  {id: 'turbo', cat: 'amateur', name: 'Turbo Wars', rule: 'Turbocharged, supercharged or twincharged cars', skill: 0.85,
   ok: c => carBoosted(c), why: 'Your car needs a turbo or a supercharger.', pool: r => r.tier <= 2 && CARS[r.body].stockTurbo && !CARS[r.body].diesel,
   reward: {car: 'mr291'},
   events: [{id: 'turbo1', name: 'Boost battle', map: 'circuit', laps: 3, prize: 8000}, {id: 'turbo2', name: 'Mountain boost', map: 'pass', laps: 1, prize: 9000}]},
  // The Rust Belt Sprint: only cars with real rust on them (20% or more), round the club circuit both ways
  {id: 'rust', cat: 'amateur', name: 'Rust Belt Sprint', rule: 'Rusty cars only: 20% rust or more', skill: 0.82,
   ok: c => (c.rust || 0) >= 20, why: 'Your car needs at least 20% rust.', pool: r => r.tier <= 2 && !CARS[r.body].trikeTips,
   reward: {cash: 6000},
   events: [{id: 'rust1', name: 'Sprint', map: 'short', laps: 3, prize: 4500}, {id: 'rust2', name: 'Return leg', map: 'shortR', laps: 3, prize: 5500}]},
  // Muscle Car Mayhem: V8s and bigger, tier 1 and 2, round the speedway both ways
  {id: 'muscle', cat: 'amateur', name: 'Muscle Car Mayhem', rule: 'V8 and V10 cars, tier 1 and 2', skill: 0.84,
   ok: (c, r) => r.tier <= 2 && effCar(r.body, (c.parts || {}).engine).cyl >= 8, why: 'You need a V8 (or bigger) in a tier 1 or 2 car.', pool: r => r.tier <= 2 && CARS[r.body].cyl >= 8,
   reward: {car: 'fox87'},
   events: [{id: 'mus1', name: 'Speedway', map: 'oval', laps: 4, prize: 6000}, {id: 'mus2', name: 'Speedway, reversed', map: 'ovalR', laps: 4, prize: 7000}]},
  // Japanese Tuner Cup: Toyota, Honda, Acura, Mazda, Nissan and Subaru, tier 1 and 2
  {id: 'jdm', cat: 'amateur', name: 'Japanese Tuner Cup', rule: 'Japanese cars, tier 1 and 2', skill: 0.84,
   ok: (c, r) => r.tier <= 2 && JAPAN.includes(MAKE_OF(r)), why: 'Japanese tier 1 and 2 cars only.', pool: r => r.tier <= 2 && JAPAN.includes(MAKE_OF(r)) && !CARS[r.body].trikeTips,
   reward: {car: 's13'},
   events: [{id: 'jdm1', name: 'Circuit sprint', map: 'circuit', laps: 2, prize: 5500}, {id: 'jdm2', name: 'Touge', map: 'pass', laps: 1, prize: 7000}]},
  // Euro Hatch Challenge: Volkswagens only
  {id: 'vw', cat: 'amateur', name: 'Euro Hatch Challenge', rule: 'Volkswagens only', skill: 0.82,
   ok: (c, r) => MAKE_OF(r) === 'Volkswagen', why: 'Volkswagens only.', pool: r => MAKE_OF(r) === 'Volkswagen',
   reward: {car: 'gti84'},
   events: [{id: 'vw1', name: 'Club sprint', map: 'short', laps: 3, prize: 4500}, {id: 'vw2', name: 'Lot attack', map: 'plot', laps: 2, prize: 5000}, {id: 'vw3', name: 'Airfield final', map: 'airfield', laps: 2, prize: 6000}]},
  // Sleeper Showdown: tier 1 cars making more than 150 hp
  {id: 'sleeper', cat: 'amateur', name: 'Sleeper Showdown', rule: 'Tier 1 cars with more than 150 hp', skill: 0.84,
   ok: (c, r) => r.tier === 1 && carHp(c) > 150, why: 'Tier 1 cars with more than 150 hp only.', pool: r => r.tier === 1 && r.hp > 140,
   reward: {cash: 9000},
   events: [{id: 'slp1', name: 'Airfield sprint', map: 'airfield', laps: 2, prize: 6000}, {id: 'slp2', name: 'Street duel', map: 'strip', prize: 5000}]},
  // Hillclimb Series: tier 1 and 2 cars up and down the mountain pass
  {id: 'hill', cat: 'amateur', name: 'Hillclimb Series', rule: 'Tier 1 and 2 cars on the mountain pass', skill: 0.84,
   ok: (c, r) => r.tier <= 2, why: 'Tier 1 and 2 cars only.', pool: r => r.tier <= 2 && !CARS[r.body].trikeTips,
   reward: {car: 'alltrac91'},
   events: [{id: 'hc1', name: 'The climb', map: 'pass', laps: 1, prize: 6500}, {id: 'hc2', name: 'The descent', map: 'passR', laps: 1, prize: 7500}]},
  {id: 'supra', cat: 'pro', name: 'Supra Showdown', rule: 'Toyota Supra only', skill: 0.88,
   ok: (c, r) => r.id === 'supra3' || r.id === 'supra4', why: 'Supras only.', pool: r => r.id === 'supra3' || r.id === 'supra4',
   reward: {car: 'supra4'},
   events: [{id: 'supra1', name: 'Showdown', map: 'circuitR', laps: 2, prize: 12000}, {id: 'supra2', name: 'Mountain duel', map: 'pass', laps: 1, prize: 16000}]},
  // All-Wheel Masters: all-wheel drive cars on gravel and the mountain pass
  {id: 'awd', cat: 'pro', name: 'All-Wheel Masters', rule: 'All-wheel drive cars', skill: 0.88,
   ok: (c, r) => CARS[r.body].drive === 'awd', why: 'Your car needs all-wheel drive.', pool: r => CARS[r.body].drive === 'awd' && r.tier >= 2,
   reward: {car: 'wrx99'},
   events: [{id: 'awd1', name: 'Gravel masters', map: 'rally', laps: 2, prize: 14000}, {id: 'awd2', name: 'Pass masters', map: 'pass', laps: 1, prize: 16000}]},
  // The Corvette Cup: every generation of Corvette, on the speedway and the airfield
  {id: 'vette', cat: 'pro', name: 'Corvette Cup', rule: 'Chevrolet Corvettes only', skill: 0.88,
   ok: (c, r) => r.body.startsWith('vette'), why: 'Corvettes only.', pool: r => r.body.startsWith('vette'),
   reward: {car: 'vette5'},
   events: [{id: 'vet1', name: 'Speedway', map: 'oval', laps: 5, prize: 15000}, {id: 'vet2', name: 'Airfield', map: 'airfield', laps: 3, prize: 20000}]},
  // Skyline Shootout: the GT-Rs
  {id: 'gtr', cat: 'pro', name: 'Skyline Shootout', rule: 'Nissan Skyline GT-Rs only', skill: 0.9,
   ok: (c, r) => r.body === 'r32' || r.body === 'r34', why: 'Skyline GT-Rs only.', pool: r => r.body === 'r32' || r.body === 'r34',
   reward: {car: 'r34'},
   events: [{id: 'gtr1', name: 'Godzilla', map: 'circuit', laps: 2, prize: 16000}, {id: 'gtr2', name: 'Bayside', map: 'airfield', laps: 2, prize: 18000}]},
  // Mid-Engine Masters: engines behind the driver (mid or rear), tier 2 and 3
  {id: 'mid', cat: 'pro', name: 'Mid-Engine Masters', rule: 'Mid- and rear-engined cars', skill: 0.88,
   ok: (c, r) => midOrRear(r), why: 'Your car\'s engine has to sit behind you.', pool: r => midOrRear(r) && r.tier >= 2,
   reward: {car: 'nsx91'},
   events: [{id: 'mid1', name: 'Mountain', map: 'pass', laps: 1, prize: 15000}, {id: 'mid2', name: 'Circuit', map: 'circuitR', laps: 2, prize: 17000}]},
  // Speedway 200: tier 2 and 3 cars, eight laps of the oval
  {id: 'speedway', cat: 'pro', name: 'Speedway 200', rule: 'Tier 2 and 3 cars, flat out on the oval', skill: 0.9,
   ok: (c, r) => r.tier >= 2, why: 'Tier 2 and 3 cars only.', pool: r => r.tier >= 2,
   reward: {car: 'viper96'},
   events: [{id: 'spd1', name: 'Speedway 200', map: 'oval', laps: 8, prize: 22000}]},
  // Grand Touring 500: tier 3 cars, five laps of the valley circuit
  {id: 'gt500', cat: 'pro', name: 'Grand Touring 500', rule: 'Tier 3 cars, five laps of the circuit', skill: 0.9,
   ok: (c, r) => r.tier === 3, why: 'Tier 3 cars only.', pool: r => r.tier === 3 && !isTruck(r),
   reward: {cash: 50000},
   events: [{id: 'gt1', name: 'Grand Touring 500', map: 'circuit', laps: 5, prize: 30000}]},
  // Endurance Classic: any car, six laps of the airfield
  {id: 'endure', cat: 'pro', name: 'Endurance Classic', rule: 'Any car, six laps of the airfield', skill: 0.89,
   ok: () => true, why: '', pool: r => r.tier >= 2 && !isTruck(r),
   reward: {cash: 75000},
   events: [{id: 'end1', name: 'Endurance Classic', map: 'airfield', laps: 6, prize: 35000}]},
  {id: 'club', cat: 'pro', name: 'Clubman Championship', rule: 'Tier 3 cars. Driving School must be complete', skill: 0.9,
   ok: (c, r) => r.tier === 3 && loadProgress() >= LESSONS.length, why: 'Tier 3 cars only, and the Driving School must be complete.', pool: r => r.tier === 3 && !isTruck(r),
   reward: {cash: 60000},
   events: [{id: 'club1', name: 'Round 1', map: 'circuit', laps: 3, prize: 15000}, {id: 'club3', name: 'Round 2', map: 'airfield', laps: 3, prize: 20000}, {id: 'club2', name: 'Final', map: 'circuitR', laps: 3, prize: 25000}]},
  // Special: the Economy Run. No opponents (solo): drive the distance inside the time limit (an average of ecoMph) and
  // the medal goes by the fuel you used, in miles per gallon (eco: gold, silver, bronze). Any car that burns fuel.
  {id: 'eco', cat: 'special', name: 'Economy Run', rule: 'Any car that burns fuel. Beat the time limit using as little fuel as you can', skill: 0, solo: true,
   ok: (c, r) => !CARS[r.body].electric, why: 'Electric cars burn no fuel.', pool: () => false,
   reward: {cash: 3000},
   events: [{id: 'eco1', name: 'Country road economy run', map: 'circuit', laps: 2, ecoMph: 40, eco: [53, 39, 28], prize: 1200},
            {id: 'eco2', name: 'Airfield economy run', map: 'airfield', laps: 3, ecoMph: 32, eco: [53, 39, 28], prize: 1600}]},
  // Special: the Wet Weather Cup, the one place it rains (rain on an event: S.rain in startEvent). Any car, against a field
  // from your own tier; the AI loses grip and braking in the wet too.
  {id: 'wet', cat: 'special', name: 'Wet Weather Cup', rule: 'Any car, racing in the pouring rain', skill: 0.8,
   ok: () => true, why: '', pool: (r, me) => r.tier === me.tier && !CARS[r.body].trikeTips,
   reward: {cash: 6000},
   events: [{id: 'wet1', name: 'Club circuit downpour', map: 'short', laps: 3, rain: 1, prize: 2400},
            {id: 'wet2', name: 'Country road storm', map: 'circuit', laps: 2, rain: 1, prize: 3600}]},
  // Special: Group B. One lap of the autumn forest stage each way, the crowd packed along the road, against a field of
  // tier 2 and 3 all-wheel-drive cars. Any car may enter; front- and rear-drive cars will find it hard work.
  {id: 'groupb', cat: 'special', name: 'Group B Forest Rally', rule: 'Any car, against all-wheel-drive rally machines in the autumn woods', skill: 0.82,
   ok: () => true, why: '', pool: r => r.tier >= 2 && r.drive === 'AWD' && !CARS[r.body].trikeTips,
   reward: {cash: 9000},
   events: [{id: 'gb1', name: 'Autumn woods', map: 'forest', laps: 1, prize: 3000},
            {id: 'gb2', name: 'Spectator hairpins', map: 'forestR', laps: 1, prize: 4000}]},
  // Midnight street racing: illegal, at night, through dumb two-way traffic, against cars from your own tier
  {id: 'street', cat: 'special', name: 'Midnight Street Racing', rule: 'Any car, at night, through traffic that is not paying attention', skill: 0.82,
   ok: () => true, why: '', pool: (r, me) => r.tier === me.tier && !CARS[r.body].trikeTips,
   reward: {cash: 12000},
   events: [{id: 'nt1', name: 'Downtown dash', map: 'night', laps: 1, prize: 3000},
            {id: 'nt2', name: 'Wrong way home', map: 'nightR', laps: 1, prize: 4000},
            {id: 'nt3', name: 'Last call', map: 'night', laps: 2, prize: 6000}]}
];
for (const id of Object.keys(FACTORY_BOX)) if (CARS[id]) CARS[id].specs[1] = CARS[id].specs[1].replace(/^\d+-speed manual/, boxName(id, FACTORY_BOX[id]).replace(/^\w/, c => c.toUpperCase()));
// Race money was too generous: every race's prize and every cash champion's prize is halved here (rounded to $50), so
// the figures written in SERIES above are the old ones. Car prizes are unchanged.
const PRIZE_SCALE = 0.5;
for (const se of SERIES) {
  for (const ev of se.events) ev.prize = Math.round(ev.prize * PRIZE_SCALE / 50) * 50;
  if (se.reward && se.reward.cash) se.reward.cash = Math.round(se.reward.cash * PRIZE_SCALE / 50) * 50;
}
const EVENTS = SERIES.flatMap(se => se.events.map(ev => Object.assign({series: se}, ev)));
const mapLabel = ev => (ev.rain ? (isSnowEv(ev) ? 'In the snow: ' : 'In the rain: ') : '') + mapLabelDry(ev);
const mapLabelDry = ev => ev.map === 'strip' ? (ev.dist === HALF ? 'Drag strip, a half mile' : 'Drag strip, a quarter mile')
  : `${{circuit: 'Circuit', circuitR: 'Circuit, reversed', short: 'Club circuit', shortR: 'Club circuit, reversed', plot: 'Parking lot autocross', plotR: 'Parking lot autocross, reversed', dirt: 'Dirt scramble course', rally: 'Gravel rally stage', rallyR: 'Gravel rally stage, reversed', forest: 'Autumn forest stage', forestR: 'Autumn forest stage, reversed', notch: 'Old Notch Road, start to finish', notchR: 'Old Notch Road, finish to start', coast: 'Coast Highway, north to south', coastR: 'Coast Highway, south to north', oval: 'Speedway oval', ovalR: 'Speedway oval, reversed', airfield: 'Airfield circuit', pass: 'Mountain pass', passR: 'Mountain pass, reversed', night: 'Midnight City', nightR: 'Midnight City, reversed', trail: 'Boulder Canyon rock trail'}[ev.map] || ((OFFROAD[ev.map] || RACEWAYS[ev.map] || {label: ev.map}).label)}, ${ev.laps} ${ev.laps === 1 ? 'lap' : 'laps'}`;
// Prize shares for 1st, 2nd and 3rd. A drag race is one on one, so second there is just the loser: a small consolation.
const PAY = [1, 0.5, 0.3];
const payFor = (ev, place) => (ev.map === 'strip' || ev.drift ? [1, 0.15] : PAY)[place - 1] || 0;
// Reputation. Level 0 until Gino writes you a recommendation (bronze or better on 6 deliveries, silver or better on 4,
// or gold on 3; each job counts once, by its best time). That is level 1. Paid race finishes then earn reputation
// points (more in the higher categories), and REP_LEVELS says how many points each further level needs.
// Points needed for levels 1, 2 and 3 (index = level). Raised from 12 / 40 so reputation builds slower: about ten
// Beginner wins for level 2, then about fourteen Amateur wins for level 3.
const REP_LEVELS = [0, 0, 30, 110];
function medalCounts() {
  const jobs = (CAREER && CAREER.jobs) || {}, n = {bronze: 0, silver: 0, gold: 0};
  for (const job of PIZZA_JOBS) {
    const pl = jobPlace(job, jobs[job.id]);   // medals as earned, with the pizzas' state counted
    if (pl && pl <= 3) n.bronze++;
    if (pl && pl <= 2) n.silver++;
    if (pl === 1) n.gold++;
  }
  return n;
}
const earnsLetter = n => n.bronze >= 6 || n.silver >= 4 || n.gold >= 3;
function repLevel() {
  if (!CAREER || !CAREER.recommended) return 0;
  // A level once reached is never lost. Saves from before the thresholds rose keep the level they had then (12 / 40).
  if (CAREER.repMax === undefined) CAREER.repMax = (CAREER.rep || 0) >= 40 ? 3 : (CAREER.rep || 0) >= 12 ? 2 : 1;
  let lv = 1;
  while (lv + 1 < REP_LEVELS.length && (CAREER.rep || 0) >= REP_LEVELS[lv + 1]) lv++;
  CAREER.repMax = Math.max(CAREER.repMax, lv);
  return CAREER.repMax;
}
const catOf = se => CATS.find(c => c.id === se.cat);
// Both Three-Wheeler Scramble rounds won: that opens the rest of the Beginner races (and earns Bill's gift)
const atcWon = () => ['atc1', 'atc2'].every(id => (((CAREER && CAREER.events) || {})[id] || {}).wins > 0);
const seriesOpen = se => repLevel() >= catOf(se).level && (se.cat !== 'beginner' || se.id === 'atc' || atcWon());
// Reputation points for a paid finish: 3, 2, 1 for the podium (a drag win is 2), times the category's level
const repFor = (ev, place) => ((ev.map === 'strip' ? [2] : [3, 2, 1])[place - 1] || 0) * catOf(ev.series).level;
const ordinal = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : Math.min(n % 10, 4) % 4] || 'th');
let EVT = null;   // index into EVENTS while a race is on
let RX = null;    // the race: clock, laps, the AI field
// How sharply the road bends at each 2 m along it, for the AI drivers' corner speeds
function buildKappa() {
  const L = ROUTE_LEN, n = Math.ceil(L / 2), k = new Float32Array(n);
  const head = u => { const a = pointAt(((u % L) + L) % L); return Math.atan2(a.dy, a.dx); };
  for (let i = 0; i < n; i++) { const d = wrapA(head(i * 2 + 10) - head(i * 2 - 10)); k[i] = Math.abs(d) / 20; }
  return k;
}
// How hard an AI driver corners (m/s/s). Even the best keep a margin under the tires' limit (0.8 of it times their skill),
// since a person at the wheel cannot use all of it either; and a three-wheeler rider stays under the lean the player has
// to respect: about 13 degrees on the roll gauge at speed, so they never out-corner a rider who
// is careful not to roll it.
function aiLatG(C, mu, skill) {
  const g = mu * 9.81 * skill * 0.8;
  if (C.shape && C.shape.bike) return g * 0.8;   // (a rider leaves more in hand than a driver: checked against the racing line's ideal lap, their best is then about 6% off it)
  return C.trikeTips ? Math.min(g, (C.tipAccel || 5.6) * 0.42 / 1.1) : g;
}
// The AI field: drivers in cars from the series' pool, a little faster or slower each
function makeField(ev, me) {
  const n = ev.map === 'strip' ? 1 : ev.series.field || 5, se = ev.series, cast = se.cast || [], mine = rosterOf(me) || ROSTER.find(r => r.body === me.body) || {tier: 1};   // (a Test Track street race passes its car by body)
  let pool = ROSTER.filter(r => CARS[r.body] && !r.special && !r.noAI && (se.bikes || !isBike(r.body)) && se.pool(r, mine));   // (motorcycles race motorcycles)
  if (!pool.length) pool = ROSTER.filter(r => CARS[r.body] && !r.special && !r.noAI && !isBike(r.body) && r.tier === mine.tier);
  const names = DRIVERS.filter(q => !ev.s3 || q !== 'Hank').sort(() => Math.random() - 0.5);
  if (se.id === 'drags' && CAREER && CAREER.story && CAREER.story.dex) names[0] = 'Dex';   // once you've met him, the drags are against Dex
  return Array.from({length: n}, (_, i) => {
    // (the story's named rivals come first, each in their own car: 409-season.js)
    const who = cast[i], r = who ? ROSTER.find(q => q.body === who.body) : pool[Math.floor(Math.random() * pool.length)], C = CARS[r.body];
    const skill = Math.min(0.99, se.skill + (who ? 0.05 + (who.skill || 0) : Math.random() * 0.07));
    const paints = PAINTS.filter(q => q[1]);
    // On the dirt course they keep only their dirt share of grip (an ATC's balloon tires keep nearly all of it)
    const mu = (C.grip ? C.grip[0] : 0.95) * (isDirtMap(ev.map) ? C.offGrip || 0.62 : 1) * (ev.rain ? (isSnowEv(ev) ? 0.42 : 0.74) : 1);   // wet roads (snow: about 42%): their road tires keep about 74%
    return {name: who ? who.name : names[i], cast: who ? who.key : null, r, skill, glow: NEON[i % NEON.length], body: r.body, paint: who ? who.paint || r.paint : Math.random() < 0.5 ? r.paint : paints[Math.floor(Math.random() * paints.length)][1],
      // It pulls as the car itself does (rivalPull, 401); aiPower: a series whose field runs built machines, like the
      // Diesel Drag's tuned Cummins. road: the share of its dry-road grip there is to launch on
      q: rivalPull(r.body), power: se.aiPower || 1, kg: C.mass, road: mu / (C.grip ? C.grip[0] : 0.95), latG: aiLatG(C, mu, skill) * (ev.map === 'oval' || ev.map === 'ovalR' ? 1.6 : 1) * (ev.rain ? 0.98 : 1), brk: 7 * mu * skill * (ev.rain ? 0.9 : 1), wet: ev.rain ? isSnowEv(ev) ? 2 : 1 : 0,   // (wet: 1 rain, 2 snow; they brake a little earlier and gentler, and slip now and then: aiWet, 401)
        // (braking follows the tires' grip, already cut for rain or dirt in mu)
        // (the speedway's banking: much faster through the turns)
      react: 0.25 + Math.random() * 0.45 * (1.1 - skill), u: 0, v: 0, lat: 0, lane: 0, latT: 0, fin: null, hit: 0,
      // Air drag as the car's own (a brick or a rider in the wind slows sooner), and its top speed in top gear at redline
      drag: C.dragMul || 1, soft: isDirtMap(ev.map) ? (C.offDrag ?? 1.2) : 0, vTop: C.redline * Math.PI / 30 * C.r / (C.ratios[Object.keys(C.ratios).length - 1] * C.fd)};
  });
}
// Where an AI car is in the world, and which way it faces
function aiPose(ai) {
  if (ai.rp) return ai.rp;   // (a race replay: where the recording has it, 409-replays.js)
  if (RX.kind === 'strip') return {x: ai.u, y: ai.lat, h: 0, dx: 1, dy: 0};
  if (ai.dc) return dbPose(ai.dc);   // (a drift battle's rival drives for real, not along the road: 403-drift-battles.js)
  const p = routePose(((ai.u % RX.L) + RX.L) % RX.L, ai.lat);   // (smoothed over the road's joints: 145)
  return {x: p.x, y: p.y, h: Math.atan2(p.dy, p.dx) + (ai.nose || 0) + (ai.yaw || 0), dx: p.dx, dy: p.dy};
}
function startEvent(i) {
  EVT = i;
  const ev = i === -1 ? ttRunEvent() : i === -2 ? SM3.race : EVENTS[i];   // (-2: a story race, 408)
  setMap(ev.map);
  S = newState();
  S.engineOn = true; S.rpm = CFG.idle; S.started = true;   // on the grid with the engine running
  S.tod = ev.tod || 'day';   // the time of day (a timed run or ghost race carries the garage's)
  lightsInit();
  S.snow = !!(ev.rain && ev.snow);
  S.rain = ev.rain || 0;   // a wet race: less grip for everyone (see tireGrip), spray and rain on screen
  camS = null; THR_HOLD = null; CLU_HOLD = null; DUST.length = 0; EXHAUST.length = 0;
  $('log').innerHTML = '';
  const strip = ev.map === 'strip', L = ROUTE_LEN, ais = ev.series.solo || ev.drift || ev.stage || ev.econ ? [] : makeField(ev, CAREER_CAR || {body: TT_USED.id});
  RX = {ev, kind: strip ? 'strip' : 'circuit', L, laps: ev.laps || 1, target: strip ? (ev.dist || QUARTER) : L * ev.laps, t: 0, armed: false, jump: 0,
        ais, kappa: strip ? null : buildKappa(), cps: strip ? null : [0.25, 0.5, 0.75].map(f => L * f), cpNext: 0, lap: -1, lastU: 0, prog: 0, lat: 0, done: null, uiAt: -1};
  // The grid: the AI cars in front, two by two, and you at the back; on the strip, side by side
  if (strip) {
    RX.grid = {x: -2.2, y: -2.6, h: 0};
    Object.assign(ais[0], {u: -2.2, lat: 2.6, lane: 2.6, latT: 2.6});
  } else {
    ais.forEach((ai, k) => { const lat = k % 2 ? 2.2 : -2.2; Object.assign(ai, {u: -9 - 7 * k, lat, lane: lat, latT: lat}); });
    const k = ais.length, sp = roadside(L - 9 - 7 * k, k % 2 ? 2.2 : -2.2);
    RX.grid = {x: sp.x, y: sp.y, h: Math.atan2(sp.dy, sp.dx)};
  }
  if (ROUTE_OPEN) {   // a point-to-point road: on your own, in the right-hand lane behind the start line; the finish near the far end
    RX.u0 = 25; RX.uEnd = L - 25; RX.target = RX.uEnd - RX.u0; RX.lap = 0;
    RX.cps = [0.25, 0.5, 0.75].map(f => RX.u0 + f * RX.target);
    const sp = roadside(13, 1.6);
    RX.grid = {x: sp.x, y: sp.y, h: Math.atan2(sp.dy, sp.dx)};
    if (ev.stage) s3StageField(ev);   // (a rally stage: the others' times, 409-old-notch.js)
  }
  if (ev.mp) {   // an online race: the grid in the host's order, two by two
    const k = Math.max(0, MP_RACE.grid.findIndex(g => g.id === MP_RACE.me)), sp = roadside(L - 9 - 7 * k, k % 2 ? 2.2 : -2.2);
    RX.grid = {x: sp.x, y: sp.y, h: Math.atan2(sp.dy, sp.dx)};
  }
  if (ev.econ) erField(ev);   // (the story's economy rally: the others' mileage, 409-z-economy-rally.js)
  Object.assign(S, {x: RX.grid.x, y: RX.grid.y, h: RX.grid.h});
  RX.lastU = strip ? 0 : nearestArc(S.x, S.y);
  if (ev.ghostRun) { RX.rec = {x: [], y: [], h: [], p: [], z: [], a: [], l: [], t: [], w: []}; RX.lapTimes = []; RX.ghost = ev.daily ? ev.ghost : GHOST_RACE ? GHOST : null; }
  $('checkT').textContent = ev.series.name; $('checkX').innerHTML = ''; $('check').hidden = false;
  $('overlay').querySelector('.lbl').textContent = ev.series.name;
  if (ev.drift) return dbStart(ev);   // (a drift battle: 403-drift-battles.js)
  renderEventHud();
  RX.rolls = rollOk(ev);   // a rolling start (404-race-roll.js), or from a standstill
  const go = () => { $('overlay').hidden = true; Object.assign(S, {x: RX.grid.x, y: RX.grid.y, h: RX.grid.h, v: 0, vy: 0, r: 0, ww: 0}); if (RX.rolls) return rollStart(); RX.armed = true; RX.t = -3.6; };
  if (ev.mp) { $('overlay').hidden = true; RX.armed = true; RX.t = netNow() - MP_RACE.goAt; log(`${mapLabel(ev)}, ${ev.laps} ${ev.laps === 1 ? 'lap' : 'laps'}. Engine running: clutch in, first gear, go on green.`); return; }   // (everyone's lights go out together)
  if (ev.ghostRun) return showOverlay(ev.name, ghostBriefing(ev), 'Line up', go);
  if (ev.ttStreet) return showOverlay(ev.name, `<p>${mapLabel(ev)}, against ${ais.map(a => `${a.name} (${a.r.year} ${a.r.name})`).join(', ')}.</p>
    ${ev.map === 'night' || ev.map === 'nightR' ? '<p><b>The traffic is real and it is not paying attention.</b> It runs both ways, changes lanes when it likes and stops for no reason. Stay out of the oncoming lanes unless they are clear.</p>' : ''}
    <p class="keys">${RX.rolls ? ROLL_BRIEF : "The engine's running: clutch in, first gear, and go on green."} Esc or Backspace pauses.</p>`, 'Line up', go);
  if (ev.s3) return showOverlay(ev.name, s3Briefing(ev, ais), 'Line up', go);   // (a story race: who is in it, and what they have to say)
  if (ev.eco) return showOverlay(ev.name, `${fuelWarn(RX.target)}<p>${mapLabel(ev)}, ${(RX.target / 1609.34).toFixed(1)} miles, on your own.</p>
    <p>Finish inside <b>${fmtClock(ecoLimit(ev))}</b> (an average of ${ev.ecoMph} mph) and the medal goes by the fuel you burn: gold at <b>${ev.eco[0]} mpg</b> or better, silver ${ev.eco[1]}, bronze ${ev.eco[2]}. Over the time limit, no medal at all.</p>
    <p><b>Tips:</b> short-shift and cruise in a high gear at part throttle. Off the throttle in gear, fuel injection (and a diesel) cuts the fuel completely, while a carburetor keeps dribbling, so lift early and coast down to the corners instead of braking late. Hard acceleration and high revs burn it fastest.</p>
    <p><b>Prize:</b> ${fmt$(ev.prize)} for gold, ${fmt$(ev.prize * payFor(ev, 2))} for silver, ${fmt$(ev.prize * payFor(ev, 3))} for bronze.</p>
    <p class="keys">Same controls as Test Track. Esc or Backspace pauses.</p>`, 'Line up', go);
  showOverlay(ev.name, `${fuelWarn(RX.target)}${ev.rain && isSnowEv(ev) ? `<p style="color:#9fc3e6"><b>Snow on the road.</b> Road tires keep about a third of their grip, winter tires over half (yours: ${Math.round((CFG.snowGrip || 0.38) * 100)}%). Brake early and keep it smooth.</p>` : ev.rain ? `<p style="color:#9fc3e6"><b>It's pouring.</b> About a quarter less grip and longer stops. Treaded road tires cope; semi-slicks struggle and slicks are treacherous (yours: ${Math.round((CFG.wetGrip || 0.72) * 100)}% of their dry grip${S.tread < 70 ? `, less with ${Math.round(S.tread)}% tread left` : ''}). Brake early and keep it smooth.</p>` : ''}<p>${mapLabel(ev)} against ${ais.length === 1 ? 'one opponent' : ais.length + ' opponents'}${strip ? '' : '. You start at the back of the grid'}.</p>
    <p><b>The field:</b> ${ais.map(a => `${a.name} (${a.r.year} ${a.r.name})`).join(', ')}.</p>
    <p>${RX.rolls ? ROLL_BRIEF : `The engine's running. ${footOn() ? 'It waits in first: go on green.' : 'Clutch in, first gear, and go on green. Moving before green costs 3 seconds.'}`}</p>
    <p><b>Prize:</b> ${fmt$(ev.prize)} for the win, ${fmt$(ev.prize * payFor(ev, 2))} for second${strip ? '' : `, ${fmt$(ev.prize * payFor(ev, 3))} for third`}.</p>
    <p class="keys">Same controls as Test Track. Esc or Backspace pauses.</p>`,
    'Line up', () => { $('overlay').hidden = true; Object.assign(S, {x: RX.grid.x, y: RX.grid.y, h: RX.grid.h, v: 0, vy: 0, r: 0, ww: 0}); if (RX.rolls) return rollStart(); RX.armed = true; RX.t = -3.6; });
}
function playerPos() {
  const me = RX.done !== null ? RX.done : null;
  let ahead = 0;
  for (const ai of RX.ais) if (me !== null ? (ai.fin !== null ? ai.fin : RX.t + (RX.target - ai.u) / Math.max(ai.v, RX.ev.s3 ? 8 : 15)) < me : (ai.fin !== null || ai.u > RX.prog)) ahead++;
  return ahead + 1;
}
function renderEventHud() {
  // RX.lap is -1 on the grid (behind the line) and 0 once you cross it, so the lap you are on is RX.lap + 1
  const n = RX.ais.length + 1, lapNow = Math.min(RX.laps, Math.max(1, RX.lap + 1));
  if (RX.ev.mp) {
    const st = mpStandings(), me = st.findIndex(r => r.me) + 1;
    $('checkList').innerHTML = [
      `<li class="now"><span class="m">▸</span><span>Position <b>${me} / ${st.length}</b></span></li>`,
      `<li><span class="m">·</span><span>Lap ${lapNow} / ${RX.laps} · checkpoint ${RX.lap < 0 ? 0 : RX.cpNext} / 3</span></li>`,
      `<li><span class="m">·</span><span>Time ${RX.t > 0 ? fmtClock(RX.t) + '.' + Math.floor(RX.t * 10 % 10) : '0:00.0'}${RX.jump ? ' (+3 s)' : ''}${penHud()}</span></li>`
    ].join('');
    return;
  }
  if (RX.ev.ghostRun) {
    const gap = RX.ghost && RX.t > 0 ? ghostGap() : null;
    $('checkList').innerHTML = [
      `<li class="now"><span class="m">▸</span><span>Time <b>${RX.t > 0 ? fmtClock(RX.t) + '.' + Math.floor(RX.t * 10 % 10) : '0:00.0'}</b>${RX.jump ? ' (+3 s)' : ''}${penHud()}</span></li>`,
      `<li><span class="m">·</span><span>Lap ${lapNow} / ${RX.laps} · checkpoint ${RX.lap < 0 ? 0 : RX.cpNext} / 3</span></li>`,
      RX.ghost ? `<li><span class="m">·</span><span>Ghost ${gap === null ? '--' : `<b style="color:${gap <= 0 ? 'var(--ok)' : 'var(--bad)'}">${gap <= 0 ? '−' : '+'}${Math.abs(gap).toFixed(1)} s</b>`}</span></li>`
        : `<li><span class="m">·</span><span>Recording your ghost</span></li>`
    ].join('');
    return;
  }
  if (RX.stage) { $('checkList').innerHTML = s3StageHud(); return; }
  if (RX.econ) { $('checkList').innerHTML = erHud(); return; }
  if (RX.ev.eco) {
    const L = RX.fuel0 === undefined ? 0 : S.fuelUsed - RX.fuel0, mi = Math.max(0, RX.prog) / 1609.34, mpg = ecoMpg(mi, L), lim = ecoLimit(RX.ev), left = lim - RX.t;
    $('checkList').innerHTML = [
      `<li class="now"><span class="m">▸</span><span>Fuel <b>${L.toFixed(2)} L</b> · ${mi > 0.05 ? `<b>${mpg > 999 ? '999+' : Math.round(mpg)} mpg</b>` : '-- mpg'} (gold ${RX.ev.eco[0]})</span></li>`,
      `<li><span class="m">·</span><span>Lap ${lapNow} / ${RX.laps} · checkpoint ${RX.lap < 0 ? 0 : RX.cpNext} / 3</span></li>`,
      `<li${left < 30 && RX.t > 0 ? ' class="now"' : ''}><span class="m">·</span><span>Time ${RX.t > 0 ? fmtClock(RX.t) : '0:00'} of ${fmtClock(lim)}${RX.t > lim ? ' <b style="color:var(--bad)">over!</b>' : ''}</span></li>`
    ].join('');
    return;
  }
  $('checkList').innerHTML = [
    `<li class="now"><span class="m">▸</span><span>Position <b>${playerPos()} / ${n}</b></span></li>`,
    RX.kind === 'strip' ? `<li><span class="m">·</span><span>${Math.max(0, Math.min(Math.round(RX.target), Math.round(RX.prog)))} m of ${Math.round(RX.target)} m</span></li>`
      : `<li><span class="m">·</span><span>Lap ${lapNow} / ${RX.laps} · checkpoint ${RX.lap < 0 ? 0 : RX.cpNext} / 3</span></li>`,
    `<li><span class="m">·</span><span>Time ${RX.t > 0 ? fmtClock(RX.t) + '.' + Math.floor(RX.t * 10 % 10) : '0:00.0'}${RX.jump ? ' (+3 s)' : ''}${penHud()}</span></li>`
  ].join('');
}
function bigMsg(text, col) { const b = $('bigMsg'); b.textContent = text; b.style.color = col || ''; b.hidden = !text; }
// Every frame of a race: the lights, your progress, the AI field, contact, and the finish
function eventTick(dt) {
  if (!$('career').hidden || !RX.armed) return;
  if (RX.db) return dbTick(dt);   // (a drift battle)
  if (RX.ev.mp) RX.t = netNow() - MP_RACE.goAt; else RX.t += dt;   // (online: the shared clock, so a slow frame never puts you behind)
  // The lights: three reds, then green
  if (RX.t > 0 && RX.fuel0 === undefined) RX.fuel0 = S.fuelUsed;   // fuel counts from the green light
  if (RX.t < 0) bigMsg(String(Math.ceil(-RX.t)), '#e2552f');
  else if (RX.t < 1) bigMsg('GO!', '#95c46e');
  else bigMsg('');
  // Your progress: distance down the strip, or laps and distance round the circuit
  if (RX.kind === 'strip') { RX.prog = S.x; RX.lat = S.y; }
  else if (ROUTE_OPEN) {   // a point-to-point road: progress from the start line, counted only as far as the next gate you owe
    const u = nearestArc(S.x, S.y), p = pointAt(u);
    RX.lat = (S.x - p.x) * -p.dy + (S.y - p.y) * p.dx;
    if (RX.cpNext < 3 && Math.abs(u - RX.cps[RX.cpNext]) < 12 && Math.abs(RX.lat) < CFG.RW + 3) {
      RX.cpNext++; sfx('clunk');
      if (RX.stage) s3StageSplit(RX.cpNext - 1); else log(RX.cpNext < 3 ? `Checkpoint ${RX.cpNext} of 3.` : 'Checkpoint 3 of 3. Bring it home.', 'ok');
    }
    cutTick(dt, u, p);
    RX.prog = Math.max(0, (RX.cpNext < 3 ? Math.min(u, RX.cps[RX.cpNext] + 12) : u) - RX.u0);
    if (RX.prog >= RX.target && RX.done === null && RX.lapTimes && !RX.lapTimes.length) RX.lapTimes.push(RX.t);
  }
  else {
    const u = nearestArc(S.x, S.y), L = RX.L, p = pointAt(u);
    RX.lat = (S.x - p.x) * -p.dy + (S.y - p.y) * p.dx;
    // Checkpoints: three gates a quarter, half and three quarters of the way round. Each lap you have to drive through
    // them in order, on the road; crossing the line without all three does not count the lap, so cutting across the
    // middle of the track gets you nowhere. (The first crossing, from the grid, needs none.)
    if (RX.lap >= 0 && RX.cpNext < 3 && Math.abs(u - RX.cps[RX.cpNext]) < 12 && Math.abs(RX.lat) < CFG.RW + 3) {
      RX.cpNext++; sfx('clunk');
      log(RX.cpNext < 3 ? `Checkpoint ${RX.cpNext} of 3.` : 'Checkpoint 3 of 3. Bring it home.', 'ok');
    }
    if (RX.lastU > L * 0.8 && u < L * 0.2) {
      if (RX.lap < 0 || RX.cpNext >= 3) { RX.cpPrev = RX.cpNext; RX.lap++; RX.cpNext = 0; if (RX.lapTimes && RX.lap > 0) RX.lapTimes.push(RX.t); }
      else log(`Missed checkpoint ${RX.cpNext + 1}! That lap does not count: go back round through the gates.`, 'bad');
    } else if (RX.lastU < 40 && u > L - 40) {
      // Backing over the line undoes the lap and gives back the gates you had. Only right at the line: a jump from early
      // in the lap to late in it (cutting across the infield) is not a crossing at all
      RX.lap--; RX.cpNext = RX.cpPrev ?? 0;
    }
    cutTick(dt, u, p);   // (leaving the course: 402-track-cuts.js)
    // Your place in the race only counts as far as the next gate you still owe
    RX.lastU = u; RX.prog = RX.lap * L + (RX.lap >= 0 && RX.cpNext < 3 ? Math.min(u, RX.cps[RX.cpNext] + 12) : u);
  }
  // Before green the car is held on its spot (some of the grid is on a slope), unless you drive it off under power,
  // which is a jump start
  if (RX.t < 0 && !RX.jump) {
    const driving = S.gear !== 0 && S.clutch < 0.8 && S.engineOn;
    if (!driving) Object.assign(S, {x: RX.grid.x, y: RX.grid.y, h: RX.grid.h, v: 0, vy: 0, r: 0, ww: 0});
    else if (Math.hypot(S.x - RX.grid.x, S.y - RX.grid.y) > 1) { RX.jump = 3; log('Jump start. 3 seconds added to your time.', 'bad'); }
  }
  draftRace(dt);   // who is in whose slipstream (094)
  for (const ai of RX.ais) aiStep(ai, dt);
  if (RX.kind !== 'strip' && !isNightMap()) aiHitEachOther();   // (the racers knock each other too)
  // A timed run records where you are 20 times a second from the green light: the ghost
  if (RX.rec && RX.t >= 0 && RX.done === null) while (RX.rec.x.length * GHOST_DT <= RX.t) {
    RX.rec.x.push(+S.x.toFixed(2)); RX.rec.y.push(+S.y.toFixed(2)); RX.rec.h.push(+S.h.toFixed(3)); RX.rec.p.push(+RX.prog.toFixed(1));
    const tl = CFG.trikeTips && S.sb && S.sb.tilt || 0;
    if (CFG.trikeTips) { RX.rec.l.push(+wrapA(tl).toFixed(3)); RX.rec.t.push(tl ? +S.sb.tv.toFixed(3) : 0); }
    if (CFG.drive !== 'front') RX.rec.w.push(+(S.wh || 0).toFixed(3));   // (a three-wheeler's lean and rollovers)
    RX.rec.z.push(S.aloft ? +S.hz.toFixed(2) : tl ? +(S.sb.oz + S.sb.dz - elev(S.x, S.y)).toFixed(3) : 0); RX.rec.a.push(S.aloft ? +S.airGu.toFixed(3) : 0);   // (its air time: height over the ground and the body's slope)
  }
  if (RX.ev.s3) s3RaceChat(dt);   // the rivals' chatter (409-season.js)
  if (RX.econ) { erTick(dt); if (RX.done !== null) return; }   // (the economy rally's meter and limit)
  if (RX.done === null && RX.prog >= RX.target) { cutFinish(); return finishEvent(); }
  if (RX.t - RX.uiAt > 0.2) { RX.uiAt = RX.t; renderEventHud(); }
}
function aiStep(ai, dt) {
  if (RX.t < ai.react) { if (RX.roll) ai.u += ai.v * dt; return; }   // (from a rolling start they hold their speed until they see the green)
  const v = ai.v, pose = aiPose(ai);
  if (ai.kn) {   // (knocked loose: 401-rival-knock.js)
    ai.u += knStep(ai, dt, pose.x, pose.y, pose.dx, pose.dy); ai.hit = Math.max(0, ai.hit - dt);
    if (ai.fin === null && ai.u >= RX.target) ai.fin = RX.t;
    return aiHitPlayer(ai, aiPose(ai));
  }
  // The fastest it can be going here and still make every corner in the next 160 m
  let vAllow = 999;
  if (RX.kappa) for (let d = 0; d <= 160; d += 5) {
    const k = RX.kappa[Math.floor((((ai.u + d) % RX.L) + RX.L) % RX.L / 2)] || 0;
    const vc = k > 1e-4 ? Math.sqrt(ai.latG / k) : 99;
    vAllow = Math.min(vAllow, Math.sqrt(vc * vc + 2 * ai.brk * d));
  }
  const nightMap = isNightMap();
  if (hasBlocks()) vAllow = Math.min(vAllow, aiTrail(ai)) * (RX.ev.pace || 1);   // (the off-road trails: what stands in the road, bogs, ice; pace: how hard this race's field pushes there)
  let a = rivalPullNow(ai, v, dt) * (nightMap ? nightBand(ai) : 1) - (0.15 + (ai.soft || 0) + 0.00035 * (ai.drag || 1) * draftAi(ai, dt) * v * v) - 9.81 * gradeAhead(pose.x, pose.y, pose.h);
  if (hasBlocks() && v < 3) a = Math.max(a, 0.6);   // (stopped on a dune's face or a ledge too steep to pull away on: it still crawls over, never sits there for good)
  if (ai.vTop && v > ai.vTop) a = Math.min(a, 0);
  if (v > vAllow) a = -Math.min(ai.brk, (v - vAllow) * 3 + 1); else if (v > vAllow - 0.5) a = Math.min(a, 0);
  if (ai.wet && RX.kappa) a = aiWet(ai, a, v, dt);
  // Room ahead: it picks the lane with the most room in front (you and the other racers), pulls out to pass a slower
  // car where a lane is clear, never swerves into a car alongside, and follows close behind when it can't get by
  if (nightMap) { nightAi(ai, v, dt); if (ai.panic) a = -ai.brk; }
  else if (RX.kind !== 'strip') aiLane(ai, dt);
  ai.lat += (ai.lv || 0) * dt; ai.lv = (ai.lv || 0) * Math.exp(-3 * dt);   // (sideways after a knock, dying away)
  if (!nightMap && ai.yaw) ai.yaw *= Math.exp(-3 * dt);   // (a twitch from a hit, straightening out)
  if (ai.slip) aiSlide(ai, dt);
  if (isMxMap()) a = aiAir(ai, pose, a, dt);
  rivalBrakes(ai, a < -0.8 ? -a - 0.15 - 0.00035 * (ai.drag || 1) * v * v - 9.81 * gradeAhead(pose.x, pose.y, pose.h) : 0, v, dt);   // (theirs get hot and fade as yours do: 095)
  if (!isMxMap() && RX.kind !== 'strip') a = knGrass(ai, a);   // (after the brakes: the grass's drag heats nothing)
  ai.v = Math.max(0, v + a * dt);
  const ah = aiAhead(ai);
  if (ah && (RX.done === null || RX.coast)) {   // right behind someone in its lane: no faster than they go, easing off as the gap closes
    const room = ah.gap - 0.6 - ai.v * 0.12;
    if (room < 0) ai.v = Math.min(ai.v, Math.max(0, ah.v + room * 2));
  }
  ai.u += ai.v * dt;
  if (ai.fin === null && ai.u >= RX.target) ai.fin = RX.t - (ai.u - RX.target) / Math.max(ai.v, 1);
  ai.hit = Math.max(0, ai.hit - dt);
  aiHitPlayer(ai, aiPose(ai));
}
// The motocross track throws racers in the air as it does you: off a lip they fly under gravity (no drive, no brakes) and
// come down on the ground they reach. ai.hz: how high over it, ai.gu: the bike's slope in the air.
function aiAir(ai, p, a, dt) {
  const gz = elev(p.x, p.y), vg = clamp((gz - (ai.gzP ?? gz)) / dt, -12, 12);
  ai.gzP = gz; ai.vg = (ai.vg || 0) + (vg - (ai.vg || 0)) * Math.min(1, dt * 30);
  if (ai.hz > 0) {
    ai.vz -= 9.81 * dt; ai.zc += ai.vz * dt; ai.hz = ai.zc - gz; ai.gu -= 0.15 * dt;
    if (ai.hz <= 0) { ai.hz = 0; ai.vg = 0; }
    return Math.min(0, -0.0004 * ai.v * ai.v);
  }
  if (ai.v > 6) {
    const za = elev(p.x + p.dx * ai.v * 0.1, p.y + p.dy * ai.v * 0.1);
    if (za < gz + ai.vg * 0.1 - 0.11) { ai.vz = Math.min(8, ai.vg > 0 ? ai.vg * 0.9 : ai.vg); ai.zc = gz + 0.01; ai.hz = 0.01; ai.gu = clamp(ai.vg / ai.v, -0.4, 0.4); }
  }
  return a;
}
// A racer's footprint: half its length either side of its middle and half its width, from its box model (409's wkFoot)
function aiDims(ai) {
  if (!ai.dim) { const f = wkFoot(ai.body); ai.dim = {L: f.u1 - f.u0, uc: (f.u0 + f.u1) / 2, w: f.w}; }
  return ai.dim;
}
// Everyone in the race as {u, lat, v, L, w}: the racers and you (your progress and your place across the road)
function raceBodies() {
  const f = wkFoot(CFG.body), out = RX.ais.map(o => { const d = aiDims(o); return {o, u: o.u, lat: o.lat, v: o.v, L: d.L, w: d.w}; });
  out.push({o: RX.coast ? RX.coast.me : null, u: RX.prog, lat: RX.lat, v: S.v, L: f.u1 - f.u0, w: f.w});
  return out;
}
// The nearest car ahead overlapping this one's line, and the gap between bumpers
function aiAhead(ai) {
  const d = aiDims(ai); let best = null;
  for (const b of raceBodies()) {
    if (b.o === ai) continue;
    const du = raceDu(b.u - ai.u), gap = du - (d.L + b.L) / 2;
    if (du <= 0 || gap > 30 || Math.abs(b.lat - ai.lat) > d.w + b.w + 0.25) continue;
    if (!best || gap < best.gap) best = {gap, v: b.v};
  }
  return best;
}
// The lane: every 0.15 s it scores a few places across the road by the room ahead in each, keeping to where it is
// unless another is clearly better; a lane with a car alongside is shut. Then it eases across.
function aiLane(ai, dt) {
  const d = aiDims(ai), half = Math.max(0.5, CFG.RW - d.w + (hasBlocks() ? 0.55 : -0.35));   // (on the rock and forest trails a wheel over the edge is how you get by)
  ai.laneT = (ai.laneT || 0) - dt;
  if (ai.laneT <= 0) {
    ai.laneT = 0.15;
    const bodies = raceBodies(), cands = [ai.lat, ai.lane, -half, -half / 2, 0, half / 2, half];
    if (hasBlocks()) for (const [m, b] of blocksAhead(ai.u, 60)) {   // rocks and trees standing in the road: like stopped cars, and just past either side of one is a line worth trying
      bodies.push({o: null, u: ai.u + m, lat: b.lat, v: 0, L: b.L, w: b.w, rock: true});
      const e = d.w + b.w + 0.42; cands.push(b.lat - e, b.lat + e);
    }
    const tuck = draftTuck(ai, bodies); if (tuck) cands.push(tuck.lat);   // (a car worth sitting behind for its slipstream, 094)
    let best = null;
    for (const c0 of cands) {
      const c = clamp(c0, -half, half);
      let room = 60, shut = 0;   // (shut: a lane with a rock close ahead is worse than waiting behind a car)
      for (const b of bodies) {
        if (b.o === ai) continue;
        const du = raceDu(b.u - ai.u), side = d.w + b.w + 0.4;
        // anything between here and there (sweeping across): a car alongside shuts every lane past it
        const lo = Math.min(ai.lat, c) - side, hi = Math.max(ai.lat, c) + side;
        if (b.rock && du > -(d.L + b.L) / 2 && du < 14 + ai.v * 1.6 && Math.abs(b.lat - c) < d.w + b.w + 0.2) shut = 40;
        if (Math.abs(du) < (d.L + b.L) / 2 - 0.2 && b.lat > lo && b.lat < hi && Math.abs(b.lat - ai.lat) > 0.3) room = -1;
        else if (du > 0 && b !== tuck && Math.abs(b.lat - c) < side && b.v < ai.v + 2) room = Math.min(room, du - (d.L + b.L) / 2 - Math.max(0, b.v - ai.v) * 2);
      }
      const score = room - shut + (Math.abs(c - ai.lat) < 0.3 ? 6 : 0) + (Math.abs(c - ai.lane) < 0.3 ? 2 : 0) + (tuck && Math.abs(c - tuck.lat) < 0.35 ? 14 : 0);
      if (!best || score > best.score) best = {c, score};
    }
    ai.latT = best.c;
  }
  // easing across: the sideways speed builds and dies away, and the nose points the way the car is really going
  const most = Math.min(1.2 + ai.v * 0.06, 0.5 + ai.v * 0.35);
  ai.latV = approach(ai.latV || 0, clamp((ai.latT - ai.lat) * 1.8, -most, most), (3 + ai.v * 0.1) * dt);
  const edge = Math.max(half + 0.6, Math.min(Math.abs(ai.lat), CFG.RW + (isOvalMap() ? 8 : 2.5)));   // (knocked onto the grass: it drives back, not jumps)
  ai.lat = clamp(ai.lat + ai.latV * dt, -edge, edge);
  ai.nose = (ai.nose || 0) + (Math.atan2(ai.latV, Math.max(ai.v, 4)) - (ai.nose || 0)) * Math.min(1, dt * 12);   // (eased: a rock can stop it dead)
}
// Racers knocking each other: overlapping footprints along the road are pushed apart, sideways if they are mostly side
// by side, else the one behind is held back and loses its extra speed (from eventTick, after every racer has moved)
function aiHitEachOther() {
  const A = RX.ais;
  for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
    const p = A[i], q = A[j], dp = aiDims(p), dq = aiDims(q), du = raceDu(q.u - p.u), dl = q.lat - p.lat;
    const penU = (dp.L + dq.L) / 2 - Math.abs(du), penL = dp.w + dq.w - Math.abs(dl);
    if (penU <= 0 || penL <= 0) continue;
    if (penL < penU * 0.5) {   // side by side: shoved apart, a little speed lost to the scrape
      const s = dl >= 0 ? 1 : -1; p.lat -= s * penL / 2; q.lat += s * penL / 2; if (p.latV * s > 0) p.latV = 0; if (q.latV * s < 0) q.latV = 0; p.lv = -s * 0.8; q.lv = s * 0.8; p.v *= 0.99; q.v *= 0.99;
    } else {   // nose to tail: the one behind drops back and gives up its extra speed, the one in front is nudged on
      const [back, front] = du >= 0 ? [p, q] : [q, p];
      back.u -= penU; const dv = Math.max(0, back.v - front.v); back.v -= dv * 0.7; front.v += dv * 0.25;
    }
  }
}
// You and a racer: each car is two circles along its length (half its width round), so a glancing hit slides off and a
// hit on a corner turns you. Pushed out of each other every step, with a momentum trade by weight along the line between
// them (a little bounce); an off-center blow spins you, and the racer too: a light touch is a twitch, a hard one knocks it loose.
function aiHitPlayer(ai, pose) {
  if (Math.abs((S.hz || 0) - (ai.hz || 0)) >= 0.6 || RX.done !== null || RX.coast) return;   // (hopping clears it)
  const dx = S.x - pose.x, dy = S.y - pose.y;
  if (dx * dx + dy * dy > 100) return;
  const fP = wkFoot(CFG.body), dA = aiDims(ai), cP = Math.cos(S.h), sP = Math.sin(S.h), cA = Math.cos(pose.h), sA = Math.sin(pose.h);
  const rP = fP.w, rA = dA.w, ucP = (fP.u0 + fP.u1) / 2, eP = Math.max(0, (fP.u1 - fP.u0) / 2 - rP), eA = Math.max(0, dA.L / 2 - rA);
  let hit = null;
  for (const kp of [-1, 1]) for (const ka of [-1, 1]) {
    const px = S.x + cP * (ucP + kp * eP), py = S.y + sP * (ucP + kp * eP), ax = pose.x + cA * (dA.uc + ka * eA), ay = pose.y + sA * (dA.uc + ka * eA);
    const ex = px - ax, ey = py - ay, dd = Math.hypot(ex, ey), pen = rP + rA - dd;
    if (pen > 0 && (!hit || pen > hit.pen)) hit = {pen, nx: dd > 1e-4 ? ex / dd : -sA, ny: dd > 1e-4 ? ey / dd : cA, px, py, u: ucP + kp * eP};
  }
  if (!hit) return;
  const mP = CFG.mass + (S.trailerKg || 0), mA = ai.kg, kP = mA / (mP + mA), kA = mP / (mP + mA), tx = pose.dx, ty = pose.dy, lx = -ty, ly = tx;
  // apart: each by its share (the lighter car moves more)
  S.x += hit.nx * hit.pen * kP; S.y += hit.ny * hit.pen * kP;
  ai.u -= (hit.nx * tx + hit.ny * ty) * hit.pen * kA; ai.lat -= (hit.nx * lx + hit.ny * ly) * hit.pen * kA;
  // the trade along the normal (only while closing)
  const vPx = S.v * cP - S.vy * sP, vPy = S.v * sP + S.vy * cP, side = (ai.lv || 0) + (ai.dc || ai.kn ? 0 : ai.latV || 0), vAx = ai.kn ? ai.kn.vx : ai.v * tx + side * lx, vAy = ai.kn ? ai.kn.vy : ai.v * ty + side * ly;   // (side: its steering across the road counts too, or it would lean on you for nothing)
  const vn = (vPx - vAx) * hit.nx + (vPy - vAy) * hit.ny;
  if (vn >= 0) return;
  const J = -(1 + 0.15) * vn / (1 / mP + 1 / mA), jx = J * hit.nx, jy = J * hit.ny;
  // a little scraping friction along the contact as well, so a side-swipe slows the faster car
  const tvx = (vPx - vAx) - vn * hit.nx, tvy = (vPy - vAy) - vn * hit.ny, tv = Math.hypot(tvx, tvy), fr = tv > 0.1 ? Math.min(0.25 * J, tv / (1 / mP + 1 / mA) * 0.5) / tv : 0;
  const Fx = jx - tvx * fr, Fy = jy - tvy * fr;
  const nPx = vPx + Fx / mP, nPy = vPy + Fy / mP, nAx = vAx - Fx / mA, nAy = vAy - Fy / mA;
  S.v = nPx * cP + nPy * sP; S.vy = -nPx * sP + nPy * cP; S.ww = S.v;
  ai.v = Math.max(0, nAx * tx + nAy * ty); ai.lv = clamp(nAx * lx + nAy * ly, -6, 6);
  if (!ai.dc) { ai.latV = 0; ai.latT = ai.lat; if (!ai.sr) ai.laneT = 0.4; }   // (it doesn't steer straight back into you)
  // the spin: the blow's turning effect about your middle (eased for playability)
  const Iz = CFG.Iz || mP * 1.2, armX = hit.px - hit.nx * rP - S.x, armY = hit.py - hit.ny * rP - S.y;
  S.r = clamp(S.r + clamp((armX * Fy - armY * Fx) / Iz * 0.35, -0.9, 0.9), -3, 3);
  const closing = -vn;
  // and the racer's, about its own middle: a hard blow or a good twist knocks it loose (401-rival-knock.js), a light one is a twitch
  if (ai.dc) ai.yaw = clamp((ai.yaw || 0) + clamp(-(armX * Fy - armY * Fx) / (mA * 1.2) * 0.3, -0.25, 0.25), -0.35, 0.35);
  else {
    const Ia = (dA.L * dA.L + 4 * rA * rA) / 12 * mA, qx = hit.px - hit.nx * rP - pose.x - cA * dA.uc, qy = hit.py - hit.ny * rP - pose.y - sA * dA.uc;
    // (bumper to bumper the push is along the car, through the middle of the overlap: off to one side it turns it that way)
    const end = Math.abs(hit.nx * cA + hit.ny * sA) > 0.75, sideBy = clamp((hit.py - pose.y) * cA - (hit.px - pose.x) * sA, -2 * rA, 2 * rA) / 2;
    const tw = clamp((end ? sideBy * (Fx * cA + Fy * sA) : qy * Fx - qx * Fy) / Ia, -3, 3);
    if (!knHit(ai, pose, nAx, nAy, tw, closing) && !isNightMap()) ai.yaw = clamp((ai.yaw || 0) + clamp(tw * 0.3, -0.25, 0.25), -0.35, 0.35);
  }
  if (closing > 0.8 && ai.hit <= 0) {
    if (ai.u > RX.prog - 1.5) RX.hits = (RX.hits || 0) + 1;   // (a clean race pays a bonus in the story; being run into from behind is not your doing)
    if (RX.cut && ai.u < RX.prog + 1.5) RX.cut.knock = RX.t;   // (beside or behind you: not your doing if it puts you off, 402)
    RX.hitBy = ai;
    ai.hit = 0.5; damageBody(0.5 + closing * 0.5, hit.nx, hit.ny, closing * 0.75, 'car', hit.u); dentByYou(ai, -hit.nx, -hit.ny, closing * 0.75, hit.u, pose); sfx('clunk');
    if (closing > 2) log('Contact with ' + ai.name + '.', 'bad');
  }
}
// The Economy Run's sums: miles per gallon from miles and liters, and the time limit from the distance and average speed
const ecoMpg = (mi, L) => L > 1e-4 ? mi / (L / 3.78541) : 9999;
// The length of a closed route from its points (close to the built road's length), for a time limit off the track
const loopLen = pts => pts.reduce((a, q, k) => a + Math.hypot(q[0] - pts[(k + 1) % pts.length][0], q[1] - pts[(k + 1) % pts.length][1]), 0);
const ecoLimit = ev => {
  const L = RX && RX.ev === ev ? RX.target : ev.laps * loopLen({circuit: CIRCUIT_ROUTE, airfield: AIRFIELD_ROUTE, pass: PASS_ROUTE}[ev.map] || CIRCUIT_ROUTE);
  return Math.round(L / (ev.ecoMph / 2.23694) / 5) * 5;   // to the nearest 5 seconds
};
const ecoPlace = (ev, mpg) => mpg >= ev.eco[0] ? 1 : mpg >= ev.eco[1] ? 2 : mpg >= ev.eco[2] ? 3 : 0;
// Fuel for a career drive: what this drive burned, at a dollar a liter (about $3.80 a gallon), paid at the end
const FUEL_PRICE = 1;
function fuelBill() {
  if (!CAREER || CFG.electric) return '';
  const L = S.fuelUsed || 0, left = S.fuel / (CFG.tank || 50) * 100, tr = S.tread;
  return `<p class="sub" style="color:var(--dim)">Fuel: ${L.toFixed(1)} L used, ${Math.round(S.fuel)} L left (${Math.round(left)}%). Tires ${Math.round(tr)}%.${left < 20 ? ' <b style="color:var(--bad)">Running low: fill up at Bill\'s.</b>' : ''}${tr < 30 ? ' <b style="color:var(--bad)">The tires are nearly bald.</b>' : ''}</p>`;
}
// Before a career run: a warning when the tank may not last (at a hard-driven 8 L/100 km plus a liter per 150 kg)
function fuelWarn(meters) {
  if (!CAREER_CAR || CFG.electric) return '';
  const need = meters / 1e5 * (8 + CFG.mass / 150), have = S.fuel;
  if (have <= 0.05) return `<p style="color:var(--bad)"><b>The tank is empty.</b> It will not start: fill up at Bill's first.</p>`;
  if (have < need * 1.3) return `<p style="color:var(--bad)"><b>Low fuel:</b> ${have.toFixed(1)} L in the tank, and this could take about ${need.toFixed(1)} L. It may run dry: fill up at Bill's.</p>`;
  return '';
}
function finishEco() {
  S.nos = false; S.finished = true; RX.done = RX.t + RX.jump + (RX.pen || 0); bigMsg('');
  const ev = RX.ev, L = S.fuelUsed - (RX.fuel0 || 0), mi = RX.target / 1609.34, mpg = ecoMpg(mi, L), lim = ecoLimit(ev);
  const late = RX.done > lim, byFuel = ecoPlace(ev, mpg), place = late ? 0 : byFuel;
  CAREER.events = CAREER.events || {};
  const rec = CAREER.events[ev.id] || (CAREER.events[ev.id] = {best: null, wins: 0, runs: 0, paidDay: 0});
  rec.runs++; if (place === 1) rec.wins++;
  if (place && (rec.best === null || place < rec.best)) rec.best = place;
  if (!late && (!rec.mpg || mpg > rec.mpg)) rec.mpg = Math.min(9999, mpg);
  const prize = place ? Math.round(payFor(ev, place) * ev.prize) : 0, paid = prize > 0 && rec.paidDay !== CAREER.day;
  const lvBefore = repLevel(), repGain = paid ? repFor(ev, place) : 0;
  if (paid) { rec.paidDay = CAREER.day; CAREER.money += prize; CAREER.rep = (CAREER.rep || 0) + repGain; }
  const lvAfter = repLevel(), newCat = CATS.find(c => c.level === lvAfter);
  const fuelP = fuelBill(), cupP = cupReward(ev.series), dayP = countRun();
  careerSave();
  const medal = place ? ['Gold', 'Silver', 'Bronze'][place - 1] : late ? 'Over time' : 'No medal';
  $('overlay').querySelector('.lbl').textContent = ev.series.name;
  showOverlay(`${ev.name}: ${medal}`,
    `<div class="cr-times" style="margin-bottom:10px">${[0, 1, 2].map(k => `<span>${medalIcon(k + 1)}${ev.eco[k]} mpg</span>`).join('')}</div>
     <p><b>${mpg > 999 ? '999+' : mpg.toFixed(1)} mpg</b> (${(L / (RX.target / 1e5)).toFixed(1)} L/100 km): ${L.toFixed(2)} liters over ${mi.toFixed(1)} miles.</p>
     <p>Time ${fmtClock(RX.done)} against a limit of ${fmtClock(lim)}${RX.jump ? ' (with 3 s for the jump start)' : ''}${RX.pen ? ` (with ${penText()})` : ''}.${late ? ` <b style="color:var(--bad)">Too slow: no medal, however little it burned.</b>${byFuel ? ` The fuel was good enough for ${['gold', 'silver', 'bronze'][byFuel - 1]}.` : ''}` : ''}</p>
     <p>${prize ? (paid ? `Prize money: <b>${fmt$(prize)}</b>.` : 'You already took prize money from this event today. Come back tomorrow.') : 'No prize money this time.'}</p>
     ${repGain ? `<p>Reputation <b>+${repGain}</b>.${lvAfter > lvBefore ? ` <b style="color:var(--ok)">Reputation level ${lvAfter}!</b>${newCat ? ` ${newCat.name} races are open.` : ''}` : ''}</p>` : ''}${fuelP}${cupP}${dayP}`,
    'Back to the career', () => careerGo('races'));
}
// A Test Track street race: just the result, no prize
function finishStreetRun() {
  S.nos = false; S.finished = true; RX.done = RX.t + RX.jump + (RX.pen || 0); bigMsg('');
  const rows = RX.ais.map(ai => ({name: `${ai.name} (${ai.r.name})`, t: ai.fin !== null ? ai.fin : RX.t + (RX.target - ai.u) / Math.max(ai.v, 15)})).concat([{name: 'You (' + CFG.name + ')', t: RX.done, me: true}]).sort((a, b) => a.t - b.t);
  const pos = rows.findIndex(r => r.me) + 1;
  $('overlay').querySelector('.lbl').textContent = 'Test Track';
  showOverlay(pos === 1 ? 'Race: you win!' : `Race: ${ordinal(pos)}`,
    `<table class="cr-table" style="margin-bottom:10px">${rows.map((r, k) => `<tr${r.me ? ' style="color:var(--accent)"' : ''}><td>${ordinal(k + 1)}</td><td>${r.name}</td><td style="text-align:right">${k === 0 ? fmtClock(r.t) : '+' + (r.t - rows[0].t).toFixed(1) + ' s'}</td></tr>`).join('')}</table>
     ${RX.jump || RX.pen ? `<p>${RX.jump ? 'Includes 3 seconds for the jump start. ' : ''}${RX.pen ? `Includes ${penText()}.` : ''}</p>` : ''}
     <p style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" id="stGarage" style="background:transparent;color:inherit;border:1px solid var(--line)">Back to the garage</button></p>`,
    'Run again', () => reset());
  $('stGarage').onclick = () => showGarage();
}
function finishEvent() {
  if (RX.ev.mp) return finishMpRace();
  if (RX.ev.ghostRun) return finishTimedRun();
  if (RX.ev.eco) return finishEco();
  if (RX.ev.ttStreet) return finishStreetRun();
  if (RX.econ) return erFinish();
  if (RX.ev.s3) return s3FinishRace();
  S.nos = false;   // the hiss stops at the line
  S.finished = true; RX.done = RX.t + RX.jump + (RX.pen || 0); bigMsg('');
  const ev = RX.ev, target = RX.target;
  // Everyone's time: finished cars as they crossed, the rest estimated from where they are and how fast they are going
  const rows = RX.ais.map(ai => ({name: `${ai.name} (${ai.r.name})`, t: ai.fin !== null ? ai.fin : RX.t + (target - ai.u) / Math.max(ai.v, 15), me: false}))
    .concat([{name: 'You (' + carTitle(CAREER_CAR) + ')', t: RX.done, me: true}]).sort((a, b) => a.t - b.t);
  const pos = rows.findIndex(r => r.me) + 1;
  CAREER.events = CAREER.events || {};
  const rec = CAREER.events[ev.id] || (CAREER.events[ev.id] = {best: null, wins: 0, runs: 0, paidDay: 0});
  rec.runs++; if (pos === 1) rec.wins++; if (rec.best === null || pos < rec.best) rec.best = pos;
  const prize = Math.round(payFor(ev, pos) * ev.prize), paid = prize > 0 && rec.paidDay !== CAREER.day;
  // Reputation comes with the prize money, so it is earned once a day per event like the money
  const lvBefore = repLevel(), repGain = paid ? repFor(ev, pos) : 0;
  if (paid) { rec.paidDay = CAREER.day; CAREER.money += prize; CAREER.rep = (CAREER.rep || 0) + repGain; }
  const lvAfter = repLevel(), newCat = CATS.find(c => c.level === lvAfter);
  const fuelP = fuelBill(), cupP = cupReward(ev.series), dayP = countRun();
  careerSave();
  const strip = RX.kind === 'strip', trap = Math.abs(S.v) * 2.23694;
  const table = rows.map((r, k) => `<tr${r.me ? ' style="color:var(--accent)"' : ''}><td>${ordinal(k + 1)}</td><td>${r.name}</td><td style="text-align:right">${k === 0 ? fmtClock(r.t) + '.' + Math.floor(r.t * 10 % 10) : '+' + (r.t - rows[0].t).toFixed(1) + ' s'}</td></tr>`).join('');
  $('overlay').querySelector('.lbl').textContent = ev.series.name;
  showOverlay(pos === 1 ? `${ev.name}: you win!` : `${ev.name}: ${ordinal(pos)}`,
    `<table class="cr-table" style="margin-bottom:10px">${table}</table>
     ${strip ? `<p>Elapsed time ${RX.done.toFixed(2)} s, through the traps at ${Math.round(trap)} mph.</p>` : ''}
     <p>${prize ? (paid ? `Prize money: <b>${fmt$(prize)}</b>.` : 'You already took prize money from this event today. Come back tomorrow.') : 'No prize money this time.'}${RX.jump ? ' Includes 3 seconds for the jump start.' : ''}${RX.pen ? ` Includes ${penText()}.` : ''}</p>
     ${repGain ? `<p>Reputation <b>+${repGain}</b>.${lvAfter > lvBefore ? ` <b style="color:var(--ok)">Reputation level ${lvAfter}!</b>${newCat ? ` ${newCat.name} races are open.` : ''}` : ''}</p>` : ''}${fuelP}${cupP}${dayP}`,
    'Back to the career', () => careerGo('races'));
}
// Championship prizes: a gold medal (a win) in every round of a series wins its prize, once: cash, or a car in good
// shape that goes straight into your garage (CAREER.cups records the ones already given). The prize is a surprise:
// the cards only say there is one until it is won.
const cupDone = se => se.events.every(ev => { const r = (CAREER.events || {})[ev.id]; return r && r.best === 1; });
const rewardText = se => !se.reward ? '' : se.reward.cash ? fmt$(se.reward.cash) : (r => `a ${r.year} ${r.name}`)(ROSTER.find(x => x.body === se.reward.car));
function cupReward(se) {
  CAREER.cups = CAREER.cups || {};
  if (!se.reward || CAREER.cups[se.id] || !cupDone(se)) return '';
  CAREER.cups[se.id] = true;
  if (se.reward.cash) { CAREER.money += se.reward.cash; return `<p style="color:var(--ok)"><b>${se.name} champion!</b> Gold in every round, and the organizers add a bonus of <b>${fmt$(se.reward.cash)}</b>.</p>`; }
  const r = ROSTER.find(x => x.body === se.reward.car);
  CAREER.cars.push({uid: CAREER.nextUid++, id: r.id, year: r.year, engine: 92, body: 90, rust: 3, oil: 95, miles: 40000 + Math.round(Math.random() * 60000), paint: null, parts: {fi: 'none'}, owned: {}, partsSpent: 0});
  return `<p style="color:var(--ok)"><b>${se.name} champion!</b> Gold in every round, and the prize is a car: <b>${rewardText(se)}</b>, waiting in your garage.</p>`;
}
// Bill's gift for winning the Scramble: once both rounds are won, the next trip back to the career plays his scene
// and puts an aquamarine pearl Celica ST in your garage, in decent shape with two stage-1 parts on it
const GIFT_STEPS = [
  {scene: 'bill', who: 'Bill', text: "I didn't know you had it in ya, kid...", voice: {pitch: 0.5, rate: 0.82}},
  {scene: 'billThink', who: 'Bill', text: '...', hold: 2600},
  {scene: 'bill', who: 'Bill', text: 'You deserve this.', voice: {pitch: 0.5, rate: 0.82}},
  {scene: 'celica', who: '', text: 'A 1991 Toyota Celica ST in aquamarine pearl. Decent shape, sport tires and a freer exhaust, and it is yours.'}
];
function giveCelica() {
  CAREER.celicaGift = true;
  const c = {uid: CAREER.nextUid++, id: 'celica91', year: 1991, engine: 84, body: 80, rust: 6, oil: 80, miles: 112000, paint: null,
    parts: {fi: 'none', exhaust: 1, tyres: 1}, owned: {exhaust: [1], tyres: [1]}, partsSpent: 0};
  CAREER.cars.push(c); CAREER.current = c.uid; careerSave();
}
