/* ---------- career ---------- */
// An outline of the career: buy a tired old car on the used market, fix it up at Bill's Shop, and build it into
// something quick. Styled after Gran Turismo 5's home menu, with more focus on worn-out cars that need work.
// Only cars with a 3D model and physics (body) can be driven so far; the rest can be bought and worked on.
// Prices and the race series are placeholders for now.
const ROSTER = [
  // Tier 1: cheap, tired, rusty
  {id: 'pickup90', tier: 1, name: 'Toyota Pickup 2WD', year: 1990, hp: 96, kg: 1480, drive: 'RWD', price: 2200, body: 'pickup', paint: '#e8e4da', years: [1989, 1995]},
  {id: 'celica91', tier: 1, name: 'Toyota Celica ST', year: 1991, hp: 103, kg: 1260, drive: 'FWD', price: 2600, body: 'celica', paint: '#2f6b6e', years: [1990, 1993]},
  {id: 'ae86', tier: 1, name: 'Toyota Corolla GT-S (AE86)', year: 1985, hp: 112, kg: 970, drive: 'RWD', price: 3500, body: 'ae86', paint: '#d9d4c6', years: [1983, 1987]},
  {id: 'civic88', tier: 1, name: 'Honda Civic Si', year: 1988, hp: 108, kg: 950, drive: 'FWD', price: 1800, body: 'civic88', paint: '#a3221d', years: [1988, 1991]},
  {id: 'miata90', tier: 1, name: 'Mazda MX-5 Miata', year: 1990, hp: 116, kg: 950, drive: 'RWD', price: 2900, body: 'miata90', paint: '#1f4e8c', years: [1990, 1997]},
  {id: 's13', tier: 1, name: 'Nissan 240SX', year: 1989, hp: 140, kg: 1200, drive: 'RWD', price: 3200, body: 's13', paint: '#8e9399', years: [1989, 1994]},
  {id: 'fox87', tier: 1, name: 'Ford Mustang GT 5.0', year: 1987, hp: 225, kg: 1400, drive: 'RWD', price: 3800, body: 'fox87', paint: '#1a1a1c', years: [1982, 1993]},
  {id: 'camaro86', tier: 1, name: 'Chevrolet Camaro Z28', year: 1986, hp: 190, kg: 1500, drive: 'RWD', price: 2700, body: 'camaro86', paint: '#7d1518', years: [1982, 1992]},
  {id: 'gti84', tier: 1, name: 'Volkswagen Golf GTI', year: 1984, hp: 90, kg: 850, drive: 'FWD', price: 1500, body: 'gti84', paint: '#e0d9c4', years: [1983, 1984]},
  {id: 'cabrio90', tier: 1, name: 'Volkswagen Cabriolet', year: 1990, hp: 94, kg: 1020, drive: 'FWD', price: 1700, body: 'cabrio90', paint: '#a8322d', years: [1985, 1993]},
  {id: 'cabrio01', tier: 1, name: 'Volkswagen Cabrio', year: 2001, hp: 115, kg: 1265, drive: 'FWD', price: 2800, body: 'cabrio01', paint: '#2f5d3a', years: [1995, 2002]},
  {id: 'greta', tier: 2, name: 'Volkswagen Cabrio "Greta"', year: 2001, hp: 136, kg: 1290, drive: 'FWD', price: 14000, body: 'greta', paint: '#3d9a3f', years: [2001, 2001], noAI: true},
  {id: 'rabbit83', tier: 1, name: 'Volkswagen Rabbit', year: 1983, hp: 74, kg: 840, drive: 'FWD', price: 1200, body: 'rabbit83', paint: '#2d4a6e', years: [1975, 1984],
   factory: [['rabbit83', ''], ['rabbitpu', 'Diesel']]},
  {id: 'rabbitpu', tier: 1, name: 'Volkswagen Rabbit Pickup', year: 1983, hp: 52, kg: 950, drive: 'FWD', price: 1600, body: 'rabbitpu', paint: '#bfa47a', years: [1979, 1983],
   factory: [['rabbitpu', 'Diesel'], ['rabbit83', '1.7 gas']]},
  {id: 'caprice85', tier: 1, name: 'Chevrolet Caprice Classic', year: 1985, hp: 150, kg: 1650, drive: 'RWD', price: 1400, body: 'caprice85', paint: '#7a1f24', years: [1977, 1990]},
  {id: 'grandam79', tier: 1, name: 'Pontiac Grand Am 301', year: 1979, hp: 140, kg: 1500, drive: 'RWD', price: 1800, body: 'grandam79', paint: '#5e6a73', years: [1978, 1980]},
  {id: 'grandam87', tier: 1, name: 'Pontiac Grand Am SE Turbo', year: 1987, hp: 165, kg: 1200, drive: 'FWD', price: 2000, body: 'grandam87', paint: '#9b1c22', years: [1987, 1989]},
  {id: 'grandam93', tier: 1, name: 'Pontiac Grand Am GT', year: 1993, hp: 175, kg: 1260, drive: 'FWD', price: 1600, body: 'grandam93', paint: '#1f5a3a', years: [1992, 1998]},
  {id: 'grandam01', tier: 1, name: 'Pontiac Grand Am SE', year: 2001, hp: 150, kg: 1350, drive: 'FWD', price: 1700, body: 'grandam01', paint: '#6a6e74', years: [1999, 2005],
   factory: [['grandam01', '2.4'], ['la1', '3.4 V6', 'auto']]},   // the V6 came only with the automatic
  {id: 'beetle67', tier: 1, name: 'Volkswagen Beetle', year: 1967, hp: 44, kg: 840, drive: 'RWD', price: 3000, body: 'beetle67', paint: '#6fa3c7', years: [1958, 1977]},
  {id: 'beetle99', tier: 1, name: 'Volkswagen New Beetle', year: 1999, hp: 150, kg: 1270, drive: 'FWD', price: 1900, body: 'beetle99', paint: '#f1c232', years: [1998, 2010],
   factory: [['beetle99', '1.8T'], ['cabrio01', '2.0'], ['tdi', 'TDI']]},
  {id: 'cr250', tier: 1, name: 'Honda CR250R', year: 2002, hp: 46, kg: 172, drive: 'RWD', price: 2600, body: 'cr250', paint: '#d3121a', years: [2000, 2007]},
  {id: 'atc110', tier: 1, name: 'Honda ATC110', year: 1981, hp: 7, kg: 177, drive: 'RWD', price: 600, body: 'atc110', paint: '#c4161c', years: [1979, 1985]},
  {id: 'mazdago', tier: 1, name: 'Mazda-Go DA', year: 1931, hp: 10, kg: 520, drive: 'RWD', price: 3500, body: 'mazdago', paint: '#2a3550', years: [1931, 1936]},
  {id: 'crv97', tier: 1, name: 'Honda CR-V', year: 1999, hp: 146, kg: 1360, drive: 'AWD', price: 2200, body: 'crv97', paint: '#2c5a3c', years: [1997, 2001]},
  {id: 'lesabre98', tier: 1, name: 'Buick LeSabre Custom', year: 1998, hp: 205, kg: 1560, drive: 'FWD', price: 2200, body: 'lesabre98', paint: '#8e1b22', years: [1996, 1999]},
  {id: 'odyssey10', tier: 1, name: 'Honda Odyssey (3rd generation)', year: 2010, hp: 244, kg: 2010, drive: 'FWD', price: 5600, body: 'odyssey10', paint: '#6f8796', years: [2008, 2010]},
  {id: 'crv03', tier: 1, name: 'Honda CR-V (2nd generation)', year: 2003, hp: 160, kg: 1490, drive: 'AWD', price: 3200, body: 'crv03', paint: '#8c9097', years: [2002, 2006]},
  {id: 'crv07', tier: 1, name: 'Honda CR-V (3rd generation)', year: 2007, hp: 166, kg: 1560, drive: 'AWD', price: 4500, body: 'crv07', paint: '#6b1e2a', years: [2007, 2011]},
  {id: 'explorer91', tier: 1, name: 'Ford Explorer Eddie Bauer', year: 1991, hp: 155, kg: 1850, drive: 'RWD', price: 1500, body: 'explorer91', paint: '#1f4a32', years: [1991, 1994]},
  {id: 'explorer98', tier: 1, name: 'Ford Explorer XLT', year: 1998, hp: 205, kg: 1950, drive: 'RWD', price: 1900, body: 'explorer98', paint: '#7a1f24', years: [1995, 2001]},
  {id: 'aviator04', tier: 1, name: 'Lincoln Aviator', year: 2004, hp: 302, kg: 2250, drive: 'AWD', price: 4800, body: 'aviator04', paint: '#2e4a3c', years: [2003, 2005]},
  {id: 'brat85', tier: 1, name: 'Subaru BRAT', year: 1985, hp: 73, kg: 1000, drive: 'AWD', price: 1800, body: 'brat85', paint: '#a8823e', years: [1978, 1987]},
  {id: 'justy90', tier: 1, name: 'Subaru Justy 4WD', year: 1990, hp: 73, kg: 820, drive: 'AWD', price: 1100, body: 'justy90', paint: '#7c8a99', years: [1987, 1994]},
  {id: 'metro90', tier: 1, name: 'Geo Metro', year: 1990, hp: 55, kg: 740, drive: 'FWD', price: 700, body: 'metro90', paint: '#2f6fb0', years: [1989, 1994]},
  {id: 'forester11', tier: 1, name: 'Subaru Forester', year: 2011, hp: 170, kg: 1480, drive: 'AWD', price: 5200, body: 'forester11', paint: '#3e5c4a', years: [2009, 2013]},
  {id: 'pickup4x4', tier: 1, name: 'Toyota Pickup 4x4 (built)', year: 1985, hp: 135, kg: 1680, drive: 'AWD', price: 7500, body: 'pickup4x4', paint: '#b5281e', years: [1985, 1985], noAI: true},
  {id: 'semi379', tier: 2, name: 'Peterbilt 379', year: 1995, hp: 475, kg: 8600, drive: 'RWD', price: 38000, body: 'semi379', paint: '#8e1b1b', years: [1987, 2007], noAI: true},
  {id: 'billtruck', tier: 1, name: "Bill's Project Truck", year: 1990, hp: 130, kg: 1315, drive: 'RWD', price: 6500, body: 'billtruck', paint: '#b9a77e', years: [1990, 1990], noAI: true},
  {id: 'f15077', tier: 1, name: 'Ford F-150 Stepside', year: 1977, hp: 163, kg: 1950, drive: 'RWD', price: 1600, body: 'f15077', paint: '#7a5a3a', years: [1973, 1979]},
  {id: 'ginogo', tier: 1, name: "Mazda-Go Gino's Pizza", year: 1931, hp: 10, kg: 540, drive: 'RWD', price: 4000, body: 'ginogo', paint: '#b8231f', years: [1931, 1931], special: true},   // a prize: never in the market or the AI fields
  {id: 'insight00', tier: 1, name: 'Honda Insight', year: 2000, hp: 73, kg: 850, drive: 'FWD', price: 3800, body: 'insight00', paint: '#b9bcc0', years: [2000, 2006]},
  // Tier 2: proper performance cars, still old and still worn
  {id: 'caprice66', tier: 2, name: 'Chevrolet Caprice 396', year: 1966, hp: 325, kg: 1800, drive: 'RWD', price: 7500, body: 'caprice66', paint: '#2a4f6e', years: [1965, 1970]},
  {id: 'galaxie63', tier: 2, name: 'Ford Galaxie 500 XL', year: 1963, hp: 300, kg: 1760, drive: 'RWD', price: 6500, body: 'galaxie63', paint: '#a3202a', years: [1962, 1964]},
  {id: 'caprice94', tier: 2, name: 'Chevrolet Caprice 9C1', year: 1994, hp: 260, kg: 1900, drive: 'RWD', price: 5000, body: 'caprice94', paint: '#151517', years: [1994, 1996]},
  {id: 'roadster26', tier: 3, name: 'Tesla Roadster', year: 2026, hp: 1340, kg: 1900, drive: 'AWD', price: 250000, body: 'roadster26', paint: '#b3121b', years: [2026, 2026], noAI: true},
  {id: 'horse', tier: 1, name: 'Quarter Horse', year: 2016, hp: 15, kg: 620, drive: 'RWD', price: 3500, body: 'horse', paint: '#7a4a2a', years: [2012, 2019], noAI: true},
  {id: 'boom', tier: 1, name: 'Boom the Porcupine', year: 2026, hp: 16, kg: 85, drive: 'RWD', price: 6000, body: 'boom', paint: '#5f7590', years: [2026, 2026], noAI: true},
  {id: 'buggy', tier: 1, name: 'Studebaker Buggy', year: 1905, hp: 15, kg: 1150, drive: 'RWD', price: 4500, body: 'buggy', paint: '#1d1d1f', years: [1898, 1912], noAI: true},
  {id: 'ev1', tier: 2, name: 'Chevrolet EV1', year: 1997, hp: 137, kg: 1350, drive: 'FWD', price: 9000, body: 'ev1', paint: '#9aa7ad', years: [1996, 1999]},
  {id: 'alltrac91', tier: 2, name: 'Toyota Celica All-Trac Turbo', year: 1991, hp: 200, kg: 1490, drive: 'AWD', price: 6500, body: 'alltrac91', paint: '#a3171c', years: [1990, 1993]},
  {id: 'wrx99', tier: 2, name: 'Subaru Impreza WRX', year: 1999, hp: 276, kg: 1260, drive: 'AWD', price: 11000, body: 'wrx99', paint: '#1f3f91', years: [1997, 2000]},
  {id: 'wrc99', tier: 3, name: 'Subaru Impreza WRC99', year: 1999, hp: 300, kg: 1230, drive: 'AWD', price: 180000, body: 'wrc99', paint: '#1f3f91', years: [1999, 1999]},
  {id: 'wrx16', tier: 2, name: 'Subaru WRX', year: 2016, hp: 268, kg: 1490, drive: 'AWD', price: 17000, body: 'wrx16', paint: '#1d4e9e', years: [2015, 2021]},
  {id: 'svx92', tier: 2, name: 'Subaru SVX', year: 1992, hp: 230, kg: 1610, drive: 'AWD', price: 5500, body: 'svx92', paint: '#3a5f7d', years: [1992, 1997]},
  {id: 'dmc81', tier: 2, name: 'DeLorean DMC-12', year: 1981, hp: 130, kg: 1233, drive: 'RWD', price: 9500, body: 'dmc81', paint: '#b9bdc1', years: [1981, 1983]},
  {id: 'beetle13', tier: 2, name: 'Volkswagen Beetle Turbo', year: 2013, hp: 200, kg: 1400, drive: 'FWD', price: 7500, body: 'beetle13', paint: '#c4161c', years: [2012, 2019]},
  {id: 'grandam73', tier: 2, name: 'Pontiac Grand Am 400', year: 1973, hp: 230, kg: 1750, drive: 'RWD', price: 6000, body: 'grandam73', paint: '#b8862a', years: [1973, 1975]},
  {id: 'fc88', tier: 2, name: 'Mazda RX-7 Turbo II (FC)', year: 1988, hp: 182, kg: 1300, drive: 'RWD', price: 6500, body: 'fc88', paint: '#b51f24', years: [1987, 1991]},
  {id: 'mr291', tier: 2, name: 'Toyota MR2 Turbo (SW20)', year: 1991, hp: 200, kg: 1250, drive: 'MR', price: 9000, body: 'mr291', paint: '#e8e4da', years: [1991, 1995]},
  {id: 'supra3', tier: 2, name: 'Toyota Supra Turbo (A70, 3rd generation)', year: 1989, hp: 232, kg: 1600, drive: 'RWD', price: 8500, body: 'supra3', paint: '#9a9fa6', years: [1987, 1992]},
  {id: 'gn87', tier: 2, name: 'Buick Grand National', year: 1987, hp: 245, kg: 1600, drive: 'RWD', price: 11000, body: 'gn87', paint: '#111113', years: [1984, 1987]},
  {id: 'z3290', tier: 2, name: 'Nissan 300ZX Twin Turbo', year: 1990, hp: 300, kg: 1600, drive: 'RWD', price: 10500, body: 'z3290', paint: '#b51f24', years: [1990, 1996]},
  {id: 'r32', tier: 2, name: 'Nissan Skyline GT-R (R32)', year: 1990, hp: 276, kg: 1430, drive: 'AWD', price: 14000, body: 'r32', paint: '#3a3f45', years: [1989, 1994]},
  {id: 'vette3', tier: 2, name: 'Chevrolet Corvette Stingray (C3)', year: 1970, hp: 370, kg: 1500, drive: 'RWD', price: 11000, body: 'vette3', paint: '#e0b521', years: [1968, 1981]},
  {id: 'vette4', tier: 2, name: 'Chevrolet Corvette (C4)', year: 1994, hp: 300, kg: 1500, drive: 'RWD', price: 8000, body: 'vette4', paint: '#173f2c', years: [1984, 1996]},
  {id: 'vette5', tier: 2, name: 'Chevrolet Corvette (C5)', year: 2001, hp: 350, kg: 1465, drive: 'RWD', price: 14500, body: 'vette5', paint: '#c4161c', years: [1997, 2004]},
  // Tier 3: the high end
  {id: 'ram07', tier: 3, name: 'Ram 3500 6.7 Cummins', year: 2007, hp: 350, kg: 3400, drive: 'RWD', price: 22000, body: 'ram', paint: '#9e1b1f', years: [2007, 2009]},
  {id: 'fd93', tier: 3, name: 'Mazda RX-7 (FD)', year: 1993, hp: 255, kg: 1280, drive: 'RWD', price: 24000, body: 'fd93', paint: '#c9a227', years: [1993, 1995]},
  {id: 'supra4', tier: 3, name: 'Toyota Supra Turbo (A80)', year: 1994, hp: 320, kg: 1570, drive: 'RWD', price: 45000, body: 'supra4', paint: '#d8d3c6', years: [1993, 1998]},
  {id: 'nsx91', tier: 3, name: 'Acura NSX', year: 1991, hp: 270, kg: 1370, drive: 'MR', price: 42000, body: 'nsx91', paint: '#b51f24', years: [1991, 2001]},
  {id: 'r34', tier: 3, name: 'Nissan Skyline GT-R V-Spec (R34)', year: 1999, hp: 276, kg: 1560, drive: 'AWD', price: 60000, body: 'r34', paint: '#2a4f8c', years: [1999, 2002]},
  {id: 'viper96', tier: 3, name: 'Dodge Viper GTS', year: 1996, hp: 450, kg: 1540, drive: 'RWD', price: 38000, body: 'viper96', paint: '#1f4e8c', years: [1996, 2002]},
  {id: 'c964', tier: 3, name: 'Porsche 911 Carrera 4 (964)', year: 1990, hp: 247, kg: 1450, drive: 'AWD', price: 35000, body: 'c964', paint: '#e8e4da', years: [1989, 1994]},
  {id: 'vette1', tier: 3, name: 'Chevrolet Corvette (C1)', year: 1962, hp: 300, kg: 1430, drive: 'RWD', price: 48000, body: 'vette1', paint: '#a51c1c', years: [1956, 1962]},
  {id: 'vette2', tier: 3, name: 'Chevrolet Corvette Sting Ray (C2)', year: 1965, hp: 350, kg: 1420, drive: 'RWD', price: 62000, body: 'vette2', paint: '#2b5ea8', years: [1963, 1967]},
  {id: 'vette6', tier: 3, name: 'Chevrolet Corvette (C6)', year: 2008, hp: 430, kg: 1460, drive: 'RWD', price: 27000, body: 'vette6', paint: '#151517', years: [2005, 2013]},
  {id: 'vette7', tier: 3, name: 'Chevrolet Corvette Stingray (C7)', year: 2014, hp: 455, kg: 1500, drive: 'RWD', price: 44000, body: 'vette7', paint: '#2e6aa8', years: [2014, 2019]},
  {id: 'vette8', tier: 3, name: 'Chevrolet Corvette (C8)', year: 2020, hp: 495, kg: 1530, drive: 'MR', price: 66000, body: 'vette8', paint: '#e6c31d', years: [2020, 2026]}
];
// The cars added with defineCar, after the rest in the order they were defined (see 020-roster-cars.js)
for (const d of Object.values(CAR_DEFS)) {
  for (const f of d.roster.factory || []) if (!ENGINES[f[0]]) throw new Error(`defineCar('${d.id}'): roster.factory lists '${f[0]}', which is not an engine`);
  ROSTER.push(d.roster);
}
const PAINTS = [['Factory', null], ['Super White', '#e8e4da'], ['Black', '#151517'], ['Super Red', '#b51f24'], ['Royal Blue', '#1f4e8c'],
  ['Aquamarine', '#2f6b6e'], ['Silver', '#9a9fa6'], ['Sunburst Yellow', '#d9a420'], ['Racing Green', '#1f4a32'], ['Midnight Purple', '#3a2850'], ['Orange', '#d4621e']];
const SELLER_NOTES = ['Runs, mostly. Smells like coolant.', 'Grandpa\'s car. He drove it like he stole it.', 'Needs a battery and a prayer.',
  'Some rust, nothing a little Bondo won\'t fix.', 'Rebuilt title. Ask me no questions.', 'Starts first try if it\'s warm out.',
  'Clutch slips in third. Price reflects that.', 'Garage kept for ten years. The garage leaked.', 'New tires, old everything else.',
  'Was a track car once. You can tell.', 'Oil light comes on sometimes. It\'s fine.', 'Sat in a field since 2009.',
  'One owner. Well, three. Four tops.', 'Heater stuck on full. Great in winter.', 'Mice lived in it. They\'ve moved out, I think.',
  'Ex-rental. Nobody was gentle with it.', 'My son\'s project. He moved to Ohio.', 'The radio only gets the farm report.',
  'Passenger door opens from the outside only.', 'Timing belt done. Probably. Ask the last guy.', 'Smokes a bit on startup. Adds character.',
  'Bought it new. Cried when I sold the other one, not this one.', 'Comes with a box of spare parts. Don\'t ask what they fit.',
  'Hit a deer in \'08. The deer lost.', 'All original. Including the dirt.'];
const BILL_LINES = ['Bill wipes his hands on a rag. "What are we looking at today?"', '"Seen worse. Not much worse, mind you."',
  '"Parts are on the shelf, labor\'s on me. Well, on you."', '"Rust is just the car going back to the earth. Let\'s stop that."',
  '"You change your oil? No? Didn\'t think so."', '"Gino says you\'re his fastest driver. He also says the pizzas arrive folded in half."',
  '"Your grandpa taught me to set points with a matchbook. Now it\'s all computers. Mostly."', '"Lefty loosey, righty tighty. Write it on your hand if you have to."',
  'Bill doesn\'t look up from the engine bay. "Grab me the ten millimeter. No, the other ten millimeter."', '"If it ain\'t leaking, it\'s empty."',
  '"Drove the pickup to the coast and back in \'91. Never missed a beat. Lost the radio, though."', '"Spin it again and I\'m charging you for the grass stains."',
  '"Fast is fine. Fast and in one piece is better."', 'Bill taps the fender. "Solid. Well. Solid enough."'];
const fmt$ = n => '$' + Math.round(n).toLocaleString('en-US');
const tierMul = t => [1, 2.2, 4][t - 1] || 1;
const rosterOf = car => ROSTER.find(r => r.id === car.id);
function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Save state: money, day, the day's market listings and your cars
// The built 4x4 was a 1990 truck (sold as a 1989 to 1995) until it became a 1985: one in an older save takes its year
function fix4x4Year(C) {
  for (const c of [...(C.cars || []), ...((C.market && C.market.list) || []), ...(C.auctions || []), ...Object.values(C.dealers || {}).flatMap(d => (d && d.list) || [])]) if (c && c.id === 'pickup4x4' && c.year !== 1985) c.year = 1985;
}
function careerLoad() {
  try { CAREER = JSON.parse(saveRead('pt-career')); } catch (e) { CAREER = null; }
  // A new career: no money, Uncle Bill's old ATC110, and the intro still to watch (saves from before have no flag, so
  // they never see it)
  if (!CAREER) CAREER = {money: 0, day: 1, current: 1, market: null, nextUid: 2, introSeen: false, story: {},
    cars: [{uid: 1, id: 'atc110', year: 1981, engine: 72, body: 65, rust: 0, oil: 40, miles: 6400, paint: null, parts: {fi: 'none'}, partsSpent: 0}]};
  fix4x4Year(CAREER);
  if (!CAREER.market || CAREER.market.day !== CAREER.day) CAREER.market = {day: CAREER.day, list: makeMarket(CAREER.day)};
  noteUnlocks();
}
function careerSave() { if (CAREER && CAREER.photoCopy) return; if (SM3.on) CAREER.cars.forEach(s3Got); noteUnlocks(); bookOwned(CAREER); saveWrite(SM3.on ? S3_KEY : 'pt-career', JSON.stringify(CAREER)); }   // (the story mode keeps its own save, 408; photoCopy: a stand-in for the Studio's pictures, never written)
// What the career has unlocked for the release Test Track: every model you have owned, and every part, forced
// induction option and engine you have bought for that model. Kept in the save, so selling a car keeps its unlocks.
function noteUnlocks() {
  const U = CAREER.unlocks || (CAREER.unlocks = {cars: [], parts: {}});
  for (const c of CAREER.cars) {
    const body = rosterOf(c).body;
    if (!U.cars.includes(body)) U.cars.push(body);
    ['engine', 'box', 'fi'].concat(PART_CATS, COSM_CATS).forEach(cat => ownedOf(c, cat));   // makes sure fitted parts count as owned (cosmetic ones too: 405-cosmetics.js)
    const P = U.parts[body] || (U.parts[body] = {});
    for (const [k, list] of Object.entries(c.owned || {})) { P[k] = P[k] || []; for (const v of list) if (!P[k].includes(v)) P[k].push(v); }
  }
}
// Release Test Track: the pickup is always open (it is the driving school car); everything else needs unlocking
// (what the story has unlocked, with anything from an old career save)
let TT_UNL = null, TT_UNL_AT = -1e9;
function ttUnlocks() {
  if (TT_UNL && performance.now() - TT_UNL_AT < 1000) return TT_UNL;
  const U = {cars: [], parts: {}};
  for (const k of ['pt-story3d', 'pt-career']) {
    let D = null; try { D = JSON.parse(saveRead(k)); } catch (e) {}
    const q = D && D.unlocks; if (!q) continue;
    U.cars.push(...(q.cars || []));
    for (const [b, P] of Object.entries(q.parts || {})) for (const [p, L] of Object.entries(P)) { const t = U.parts[b] || (U.parts[b] = {}); t[p] = (t[p] || []).concat(L); }
  }
  TT_UNL_AT = performance.now(); return (TT_UNL = U);
}
const carUnlocked = id => DEV || id === 'pickup' || ttUnlocks().cars.includes(id);
function partUnlocked(id, key, val) {
  if (DEV || !val || val === 'none' || val === id || key === 'top' || (key === 'box' && val === factoryBox(id))) return true;   // stock is always there (and the free tops)
  return ((ttUnlocks().parts[id] || {})[key] || []).includes(val);
}
// The Test Track mods for a car, with anything not unlocked put back to stock
function ttMods(id) {
  const m = Object.assign({}, modsFor(id));
  if (DEV) return m;
  if (!partUnlocked(id, 'engine', m.engine)) delete m.engine;
  if (!partUnlocked(id, 'box', m.box)) delete m.box;
  if (!partUnlocked(id, 'fi:' + fiKindFor(id, m.engine), fiOf(m))) { m.fi = 'none'; delete m.turbo; }
  for (const c of PART_CATS) if (!partUnlocked(id, c, tierOf(m[c]))) m[c] = 0;
  for (const c of COSM_CATS) if (!partUnlocked(id, c, tierOf(m[c]))) delete m[c];   // (the cosmetic parts)
  return m;
}
// Makes for the car map (397-car-map-data.js puts each in its nation). The make is the first word of the roster name,
// or what is listed here (the 2007 Ram 3500 counts as a Dodge, as it was badged then). Badges are simple drawings in the spirit of each brand's emblem, not the real artwork.
const MAKE_OF = r => ({Ram: 'Dodge', 'Mazda-Go': 'Mazda', Geo: 'Chevrolet', Quarter: 'Horses', Land: 'Land Rover', Alfa: 'Alfa Romeo', Aston: 'Aston Martin', Royal: 'Royal Enfield'})[r.name.split(' ')[0]] || r.name.split(' ')[0];   // Geo was Chevrolet's import brand
const MAKE_BADGE = {
  Yamaha: '<circle cx="20" cy="20" r="13" fill="none" stroke="#d8d8d8" stroke-width="2"/><path d="M20 21V9M20 21l-9 6M20 21l9 6" stroke="#c4161c" stroke-width="3" stroke-linecap="round"/>',
  Kawasaki: '<rect x="6" y="11" width="28" height="18" rx="3" fill="#3fae2a"/><path d="M14 14v12M24 14l-9 6 9 6" stroke="#f0f0ea" stroke-width="3" fill="none"/>',
  Suzuki: '<path d="M30 12H15l-5 6 16 6-4 5H8" fill="none" stroke="#c4161c" stroke-width="4" stroke-linejoin="round"/>',
  KTM: '<rect x="4" y="13" width="32" height="14" fill="#ee6a12"/><text x="20" y="24.2" font-size="11" font-weight="700" text-anchor="middle" fill="#141414" font-family="Arial,sans-serif">KTM</text>',
  'Harley-Davidson': '<path d="M9 9h22v11c0 7-6 10-11 13C15 30 9 27 9 20z" fill="#161616" stroke="#ee7a1c" stroke-width="2"/><rect x="5" y="16" width="30" height="8" fill="#ee7a1c"/><text x="20" y="22.4" font-size="6.4" font-weight="700" text-anchor="middle" fill="#161616" font-family="Arial,sans-serif">H-D</text>',
  Triumph: '<path d="M7 14h26M20 14v14" stroke="#d8d8d8" stroke-width="3.4"/><path d="M8 27c8 5 16 5 25-2" fill="none" stroke="#c4a04a" stroke-width="2"/>',
  Ducati: '<path d="M8 9h24v10c0 8-7 11-12 13C15 30 8 27 8 19z" fill="#c0141a"/><path d="M12 25C17 24 24 19 28 11" fill="none" stroke="#f0f0ea" stroke-width="2.6"/>',
  BMW: '<circle cx="20" cy="20" r="14" fill="#161616" stroke="#c9c9c4" stroke-width="1.5"/><circle cx="20" cy="20" r="8.5" fill="#e8e8e4"/><path d="M20 11.5V20h8.5A8.5 8.5 0 0 0 20 11.5zM20 28.5V20h-8.5a8.5 8.5 0 0 0 8.5 8.5z" fill="#2f78b8"/>',
  Boom: '<circle cx="20" cy="20" r="13" fill="#e0a82a" stroke="#5f7590" stroke-width="2"/><g stroke="#2f3d52" stroke-width="2.4" stroke-linecap="round"><path d="M12 27l-4-11M17 25l-2-14M23 25l2-14M28 27l4-11"/></g>',   // Boom the Porcupine: a gold disc and four quills (hand-drawn)
  Peterbilt: '<path d="M4 20c0-6 7-9 16-9s16 3 16 9-7 9-16 9S4 26 4 20z" fill="#b51f24" stroke="#d8d8d8" stroke-width="1.5"/><rect x="5" y="17" width="30" height="6" fill="#d8d8d8"/><text x="20" y="22.3" font-size="5.6" font-weight="700" text-anchor="middle" fill="#b51f24" font-family="Arial,sans-serif">PETE</text>',
  "Bill's": '<circle cx="20" cy="20" r="14" fill="#c4161c" stroke="#d8d8d8" stroke-width="1.5"/><text x="20" y="26" font-size="17" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif">B</text>',
  DeLorean: '<rect x="5" y="13" width="30" height="14" rx="2" fill="#b9bdc1" stroke="#6a6e72"/><text x="20" y="24" font-size="10" font-weight="700" text-anchor="middle" fill="#2a2c2e" font-family="Arial,sans-serif">DMC</text>',
  Subaru: '<ellipse cx="20" cy="20" rx="16" ry="11" fill="#1f3e8c" stroke="#d8d8d8" stroke-width="1.5"/><g fill="#fff"><circle cx="13" cy="17" r="2.6"/><circle cx="20" cy="15" r="1.6"/><circle cx="25" cy="18" r="1.6"/><circle cx="19" cy="22" r="1.6"/><circle cx="24" cy="24" r="1.6"/><circle cx="29" cy="21" r="1.6"/></g>',
  Tesla: '<path d="M8 12c7-3 17-3 24 0l-1.5 2.2c-2.4-.9-5-1.4-7.6-1.5L20 31l-2.9-18.3c-2.6.1-5.2.6-7.6 1.5z" fill="#c8102e"/>',
  Toyota: '<g fill="none" stroke="#d8d8d8" stroke-width="2"><ellipse cx="20" cy="20" rx="14" ry="10"/><ellipse cx="20" cy="16" rx="8" ry="4"/><ellipse cx="20" cy="21" rx="3.5" ry="8.5"/></g>',
  Honda: '<path d="M10 11h20l-2 18H12z" fill="none" stroke="#d8d8d8" stroke-width="2"/><path d="M15 14v12M25 14v12M15 20h10" stroke="#d8d8d8" stroke-width="2.4"/>',
  Mazda: '<ellipse cx="20" cy="20" rx="14" ry="11" fill="none" stroke="#d8d8d8" stroke-width="2"/><path d="M9 21c5-1 8 2 11 8 3-6 6-9 11-8-4-4-8-4-11 1-3-5-7-5-11-1z" fill="#d8d8d8"/>',
  Nissan: '<circle cx="20" cy="20" r="13" fill="none" stroke="#d8d8d8" stroke-width="2"/><rect x="5" y="16" width="30" height="8" fill="#b51f24"/><text x="20" y="22.6" font-size="6.5" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif">NISSAN</text>',
  Ford: '<ellipse cx="20" cy="20" rx="16" ry="10" fill="#1f3e8c" stroke="#d8d8d8" stroke-width="1.5"/><text x="20" y="23.5" font-size="10" font-style="italic" font-weight="700" text-anchor="middle" fill="#fff" font-family="Georgia,serif">Ford</text>',
  Chevrolet: '<path d="M4 16h11l2-4h6l-2 4h15l-4 8H22l-2 4h-6l2-4H4z" fill="#d9a420" stroke="#9a9a95" stroke-width="1"/>',
  Volkswagen: '<circle cx="20" cy="20" r="14" fill="#1f3e8c" stroke="#d8d8d8" stroke-width="2"/><path d="M13 11l7 13 7-13M10 18l5 11 5-8 5 8 5-11" fill="none" stroke="#fff" stroke-width="2"/>',
  // a four-pointed star in a framed shield
  Lincoln: '<rect x="10" y="6" width="20" height="28" rx="3" fill="none" stroke="#d8d8d8" stroke-width="1.6"/><path d="M20 9L22 20 20 31 18 20zM12.5 20L20 18 27.5 20 20 22z" fill="#d8d8d8"/>',
  Buick: '<g stroke="#d8d8d8" stroke-width="1"><path d="M8 10h7v8c0 3-3.5 5-3.5 5S8 21 8 18z" fill="#b51f24"/><path d="M16.5 14h7v8c0 3-3.5 5-3.5 5s-3.5-2-3.5-5z" fill="#e8e4da"/><path d="M25 18h7v8c0 3-3.5 5-3.5 5S25 29 25 26z" fill="#1f3e8c"/></g>',
  Dodge: '<path d="M8 27l6-14h5l-6 14zM19 27l6-14h5l-6 14z" fill="#c4161c"/><text x="20" y="35" font-size="5.5" font-weight="700" text-anchor="middle" fill="#d8d8d8" font-family="Arial,sans-serif">DODGE</text>',
  Pontiac: '<path d="M20 6l11 26-11-6-11 6z" fill="#c4161c" stroke="#d8d8d8" stroke-width="1.2"/><path d="M20 7v19" stroke="#d8d8d8" stroke-width="1.2"/>',
  Acura: '<path d="M20 7c7 0 10 8 12 24h-5l-3-14h-8l-3 14H8C10 15 13 7 20 7z" fill="none" stroke="#d8d8d8" stroke-width="2"/><path d="M17 22h6" stroke="#d8d8d8" stroke-width="2"/>',
  Porsche: '<path d="M10 8h20v12c0 8-10 12-10 12s-10-4-10-12z" fill="#d9a420" stroke="#9a9a95" stroke-width="1"/><path d="M10 15h20M20 8v24" stroke="#151517" stroke-width="1.5"/><rect x="16" y="13" width="8" height="8" fill="#e8e4da" stroke="#151517" stroke-width="1"/>'
};
for (const d of Object.values(CAR_DEFS)) if (d.badge) MAKE_BADGE[d.badge[0]] = d.badge[1];   // new makes, from their cars' own files
// Test Track favorites: a star on each card (saved in this browser, pt-ttfav). Favorites sort to the top, and the
// favorites' island on the car map (398-car-map.js) lists only them.
const starIcon = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.1l-5.7 3 1.2-6.3-4.6-4.4 6.3-.8z" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
const TT_FAVS = new Set((() => { try { return JSON.parse(localStorage.getItem('pt-ttfav')) || []; } catch (e) { return []; } })());
function showFavStars() {
  document.querySelectorAll('#garage .tt-fav').forEach(b => { const on = TT_FAVS.has(b.dataset.fav); b.classList.toggle('on', on); b.innerHTML = starIcon(on); b.setAttribute('aria-pressed', on); b.title = on ? 'Remove from favorites' : 'Add to favorites'; });
}
$('garage').addEventListener('click', e => {
  const b = e.target.closest('.tt-fav');
  if (!b) return;
  const id = b.dataset.fav;
  if (TT_FAVS.has(id)) TT_FAVS.delete(id); else TT_FAVS.add(id);
  saveWrite('pt-ttfav', JSON.stringify([...TT_FAVS]));
  showFavStars(); sortGarage(); cmRender();   // (the map's count and the favorites' own list: 398-car-map.js)
});
// Card order: by make (then year), or by year, power (most first), weight (lightest first) or name, families by their
// models (see sortCarBrowser in 395-car-browser.js). In the release, unlocked cars stay at the top either way.
let GARAGE_SORT = 'make';
function sortGarage() {
  sortCarBrowser();
  document.querySelectorAll('#sortPick [data-sort]').forEach(b => b.classList.toggle('on', b.dataset.sort === GARAGE_SORT));
}
$('sortPick').addEventListener('click', e => { const b = e.target.closest('[data-sort]'); if (b) { GARAGE_SORT = b.dataset.sort; sortGarage(); filterCarBrowser(); } });
// Grays out the Test Track cards you have not unlocked yet (a family's card follows its models: see famRefresh)
function applyGarageLocks() {
  document.querySelectorAll('#garage .car-card').forEach(lockCard);
  sortGarage();   // unlocked cars go to the top of the list
}
// One card: also used on a car browser family's cards when they are first built
function lockCard(card) {
  const btn = card.querySelector('[data-car]');
  if (!btn) return;
  const locked = !carUnlocked(btn.dataset.car);
  card.classList.toggle('locked', locked); btn.disabled = locked;
  let note = card.querySelector('.lock-note');
  if (locked && !note) { note = document.createElement('div'); note.className = 'lock-note'; note.textContent = 'Buy one in the career to unlock it.'; btn.before(note); }
  if (note) note.hidden = !locked;
  card.querySelectorAll('details, .mods, ul, .car-blurb, .tt-paint').forEach(x => { x.hidden = locked; });
  // A locked car is a mystery: its name is a question mark and its picture a black silhouette
  const h2 = card.querySelector('h2');
  if (h2.dataset.name === undefined) h2.dataset.name = h2.textContent;
  h2.textContent = locked ? '?' : h2.dataset.name;
  card.querySelectorAll('svg [fill]').forEach(el => {
    if (el.dataset.fill === undefined) el.dataset.fill = el.getAttribute('fill');
    el.setAttribute('fill', locked ? '#000' : el.dataset.fill);
  });
  if (btn.dataset.label === undefined) btn.dataset.label = btn.textContent;
  btn.textContent = locked ? 'Locked' : btn.dataset.label;
}
// The day's used cars: mostly cheap tier 1 junk, a couple of tier 2s, one tier 3, all in some state of disrepair
function makeMarket(day) {
  const rnd = seeded(day * 9973 + 17), pick = arr => arr[Math.floor(rnd() * arr.length)], list = [];
  // (motorcycles have a slot of their own, one a day, two in the story mode with the first always a dirt bike, so they never crowd out the cars)
  const twoW = x => !!CARS[x.body].shape && !!CARS[x.body].shape.bike;
  for (const [tier, n, moto] of [[1, 4], [2, 2], [3, 1]].concat(SM3.on ? [[1, 1, 'dirt'], [1, 1, 'any']] : [[1, 1, 'any']])) for (let k = 0; k < n; k++) {
    const r = pick(ROSTER.filter(x => !x.special && (moto ? twoW(x) && (moto === 'any' || CARS[x.body].dirtBike) : x.tier === tier && !twoW(x))));
    const worn = tier === 1 ? 1 : tier === 2 ? 0.7 : 0.45;   // the cheap stuff is the most worn out
    const engine = Math.round(100 - worn * (25 + rnd() * 60)), body = Math.round(100 - worn * (20 + rnd() * 65));
    const horse = !!(CARS[r.body] && CARS[r.body].horse);   // (horses do not rust; the buggy's wood and iron age, a little)
    const rust = horse ? (r.body === 'buggy' ? Math.round(rnd() * 15) : 0) : Math.round(worn * (10 + rnd() * 75)), oil = horse ? 100 : Math.round(5 + rnd() * 80);
    const miles = Math.round((60 + rnd() * 180) * 1000 * (tier === 3 ? 0.5 : 1));
    const cond = (engine + body + (100 - rust)) / 300;
    // Any year of the car's generation can turn up; later ones cost a little more
    const yrs = r.years || [r.year, r.year], year = yrs[0] + Math.floor(rnd() * (yrs[1] - yrs[0] + 1));
    const age = 1 + 0.03 * (year - yrs[0]);
    // Some cars were sold with a choice of engines: the listing says which one this one has
    const fe = r.factory ? pick(r.factory) : null;
    list.push({id: r.id, year, engine, body, rust, oil, miles, note: pick(SELLER_NOTES), price: Math.round(r.price * age * (0.45 + 0.75 * cond) / 50) * 50, sold: false,
      fe: fe && fe[0] !== r.body ? fe[0] : null, feLabel: fe ? fe[1] : '', fb: fe && fe[2] || null,   // fb: the transmission that engine came with
      paint: rnd() < 0.35 ? pick(PAINTS.filter(q => q[1] && q[1] !== r.paint))[1] : null,
      tread: Math.round(15 + rnd() * 80), fuelPct: Math.round(4 + rnd() * 46)});   // whatever the seller left in it   // about a third were resprayed or ordered in another color
  }
  if (SM3.on) list.push(...dcListings(day));   // (the story: two that don't run, 409-nonrunners.js)
  return list;
}
// What a car is worth: its base price scaled by condition, plus about half what its parts cost
function carValue(car) {
  const r = rosterOf(car), cond = (car.engine + car.body + (100 - car.rust)) / 300;
  return r.price * (0.35 + 0.75 * cond) * (car.nr ? 0.32 : 1) * (1 + 0.01 * (car.care || 0)) + (car.partsSpent || 0) * 0.5;   // (nr: it doesn't run; care: clean work on it, 409-mechanic.js)
}
// Parts and labor at Bill's, priced by tier
const PART_PRICES = {fi: {turbo: 2500, twin: 4200, sc: 3200, twincharge: 6000}, fiDiesel: {turbo: 3000, twin: 5500, twincharge: 6500},
  fiFactory: {turbo: 1200, twin: 4500, twincharge: 5500}, fiDieselNA: {turbo: 1400}, fiBlown: {sc: 1500}};
const repairCost = (car, kind) => {
  if (kind === 'fuel') return Math.max(0, Math.round((tankFor(rosterOf(car).body) - tankLeft(car)) * FUEL_PRICE));   // gas is never free
  if (car.id === 'atc110' && kind !== 'paint') return 0;   // Bill keeps his old ATC running for free
  const tm = tierMul(rosterOf(car).tier);
  if (kind === 'patch') return PATCH.price;
  if (kind === 'tires') return Math.round(tireSetPrice(car) * Math.min(100, 100 - treadOf(car) + PATCH.gain * (car.patched || 0)) / 100);   // priced by how much is worn off (a patch is no new rubber, so it takes nothing off the price)
  if (kind === 'engine') return (100 - car.engine) * 7 * tm;   // halved from 14: blown engines were too costly
  if (kind === 'body') return (100 - car.body) * 9 * tm;
  if (kind === 'rust') return car.rust * 16 * tm;
  if (kind === 'oil') return 45 * (tm > 2 ? 1.6 : 1);
  if (kind === 'paint') return 650 * tm;
  return 0;
};
// A career car's fuel (liters; a car from before fuel counted has a full tank) and tire tread (%), and a new set's price:
// whatever is fitted, road or dirt tires, by compound and the car's tier
const tankLeft = car => car.fuel === undefined ? tankFor(rosterOf(car).body) : car.fuel;
const treadOf = car => car.tread === undefined ? 100 : car.tread;
// One set of tires is on the car at a time: 'tyres:2', 'dirt:1', 'winter:2', or 'stock' (tier 0 of every kind). car.tread is the wear
// of the set that is on; sets taken off keep theirs in car.treads until they go back on. A set with nothing kept is new.
const tireSetKey = p => { const w = tierOf((p || {}).winter), d = tierOf((p || {}).dirt), t = tierOf((p || {}).tyres); return w ? 'winter:' + w : d ? 'dirt:' + d : t ? 'tyres:' + t : 'stock'; };
const setTread = (car, key) => key === tireSetKey(car.parts) ? treadOf(car) : (car.treads || {})[key] ?? 100;
// Patching (2026-12-29, the user: "each tire should get a certain amount of patch-ups, pretty cheap, before a new set is
// needed"): cheap, and good for some of the wear, but a set only takes so many. car.patched counts the set that is on;
// sets taken off keep theirs in car.patches, beside car.treads.
const PATCH = {max: 3, gain: 25, upTo: 90, price: 15};
const patchesLeft = (car, key = tireSetKey(car.parts)) => PATCH.max - ((key === tireSetKey(car.parts) ? car.patched : (car.patches || {})[key]) || 0);
const patchWhyNot = car => treadOf(car) >= PATCH.upTo - 5 ? 'Nothing to do' : patchesLeft(car) <= 0 ? `Patched ${PATCH.max} times: it needs a new set` : '';
function tireSetPrice(car) {
  const p = car.parts || {}, d = tierOf(p.dirt), t = tierOf(p.tyres), w = tierOf(p.winter);
  return (w ? [180, 340, 460, 800][w] : d ? [180, 400, 650, 700][d] : [180, 360, 600, 900][t]) * tierMul(rosterOf(car).tier);
}
const condColor = v => v > 70 ? '#95c46e' : v > 40 ? '#e3a24a' : '#c8553d';
function condBars(car) {
  const row = (label, v, invert) => {
    const good = invert ? 100 - v : v;
    return `<span>${label}</span><div class="cr-bar"><i style="width:${v}%;background:${condColor(good)}"></i></div><span>${Math.round(v)}%</span>`;
  };
  const r = rosterOf(car), tank = tankFor(r.body), fuel = car.fuelPct !== undefined ? car.fuelPct : tankLeft(car) / tank * 100;   // a listing says fuelPct
  return `<div class="cr-bars">${row('Engine', car.engine)}${row('Body', car.body)}${row('Rust', car.rust, true)}${row('Oil life', car.oil)}${row('Tires', treadOf(car))}${CARS[r.body].electric ? '' : row('Fuel', fuel)}</div>`;
}
const paintOf = car => { const p = car.paint || rosterOf(car).paint; return car.dust ? mixHex(p, BF_DUST, car.dust) : p; };   // (dust: a barn find that has not run yet, 409-z-barn-finds)
const carTitle = car => { const r = rosterOf(car); return `${car.year || r.year} ${r.name}${car.label ? ' ' + car.label : ''}`; };

