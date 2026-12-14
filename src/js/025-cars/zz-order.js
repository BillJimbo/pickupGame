// Runs after every car file (zz- sorts after the family folders). First the work queued with afterCars, then CARS is
// put back in the order the cars were first written in, whatever order their files load in: Object.keys(CARS) and
// Object.entries(CARS) are walked in places. The cars written before the registry come first, as listed here; the
// cars added with defineCar follow in the order they were defined. A new car does not go in this list.
const CAR_ORDER = [
  'pickup', 'celica', 'ram', 'ae86', 'civic88', 'miata90', 's13', 'fox87', 'camaro86', 'gti84', 'fc88', 'mr291',
  'supra3', 'gn87', 'z3290', 'r32', 'fd93', 'supra4', 'nsx91', 'r34', 'viper96', 'c964', 'cabrio90', 'cabrio01',
  'greta', 'vette1', 'vette2', 'vette3', 'vette4', 'vette5', 'vette6', 'vette7', 'vette8', 'galaxie63', 'caprice66',
  'caprice85', 'caprice94', 'grandam73', 'grandam79', 'grandam87', 'grandam93', 'grandam01', 'insight00', 'alltrac91',
  'brat85', 'justy90', 'wrx99', 'wrc99', 'wrx16', 'svx92', 'forester11', 'metro90', 'pickup4x4', 'semi379',
  'billtruck', 'f15077', 'dmc81', 'ev1', 'horse', 'buggy', 'boom', 'roadster26', 'crv97', 'crv03', 'crv07',
  'odyssey10', 'lesabre98', 'explorer91', 'explorer98', 'aviator04', 'beetle67', 'beetle99', 'beetle13', 'atc110',
  'cr250', 'mazdago', 'rabbit83', 'rabbitpu', 'ginogo'
];
for (const fn of CAR_HOOKS.splice(0)) fn();
{
  const all = Object.assign({}, CARS), ids = CAR_ORDER.concat(Object.keys(all).filter(id => !CAR_ORDER.includes(id)));
  for (const id of Object.keys(all)) delete CARS[id];
  for (const id of ids) {
    if (!all[id]) throw new Error(`CAR_ORDER lists '${id}' but no file in src/js/025-cars defines it`);
    if (!CAR_DEFS[id] && !CAR_FAMILY[id]) throw new Error(`'${id}' has no family: add it to CAR_FAMILY (025-cars/zz-families.js)`);
    CARS[id] = all[id];
  }
}
