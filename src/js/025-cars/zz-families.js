// Model families, for the car browser's grouped lists: which family each car belongs to (the make and model, as the
// family's heading) and its generation or trim inside it (the label on its own entry). One-car families are listed
// too. Cars added with defineCar carry their own family and gen; a new generation of a family below must use the same
// family name exactly (e.g. 'Toyota Corolla', 'Pontiac Grand Am', 'Toyota Pickup').
const CAR_FAMILY = {};
for (const [family, gens] of [
  ['Toyota Pickup', {pickup: 'N80 2WD', pickup4x4: 'N80 4x4 (built)'}],
  ['Toyota Celica', {celica: 'ST', alltrac91: 'All-Trac Turbo'}],
  ['Toyota Corolla', {ae86: 'AE86 GT-S'}],
  ['Toyota Supra', {supra3: 'A70 Turbo', supra4: 'A80 Turbo'}],
  ['Toyota MR2', {mr291: 'SW20 Turbo'}],
  ['Honda CR-V', {crv97: '1st generation', crv03: '2nd generation', crv07: '3rd generation'}],
  ['Honda Civic', {civic88: 'EF Si'}],
  ['Honda Insight', {insight00: '1st generation'}],
  ['Honda Odyssey', {odyssey10: '3rd generation EX-L'}],
  ['Honda motocross', {cr250: 'CR250R (2002)'}],
  ['Honda ATC110', {atc110: '1981'}],
  ['Acura NSX', {nsx91: 'NA1'}],
  ['Mazda MX-5 Miata', {miata90: 'NA'}],
  ['Mazda RX-7', {fc88: 'FC Turbo II', fd93: 'FD'}],
  ['Mazda-Go', {mazdago: 'DA', ginogo: "Gino's Pizza"}],
  ['Nissan 240SX', {s13: 'S13'}],
  ['Nissan 300ZX', {z3290: 'Z32 Twin Turbo'}],
  ['Nissan Skyline GT-R', {r32: 'R32', r34: 'R34 V-Spec'}],
  ['Ford Mustang', {fox87: '3rd gen Fox (1979-93)'}],
  ['Ford Galaxie', {galaxie63: '500 XL'}],
  ['Ford F-150', {f15077: '6th generation Stepside'}],
  ['Ford Explorer', {explorer91: '1st generation Eddie Bauer', explorer98: '2nd generation XLT'}],
  ['Lincoln Aviator', {aviator04: '1st generation AWD'}],
  ['Chevrolet Corvette', {vette1: 'C1', vette2: 'C2', vette3: 'C3', vette4: 'C4', vette5: 'C5', vette6: 'C6', vette7: 'C7', vette8: 'C8'}],
  ['Chevrolet Caprice', {caprice66: '1st generation 396', caprice85: '3rd generation Classic', caprice94: '4th generation 9C1'}],
  ['Chevrolet Camaro', {camaro86: '3rd generation Z28'}],
  ['Chevrolet EV1', {ev1: 'EV1'}],
  ['Geo Metro', {metro90: '1st generation'}],
  ['Buick Grand National', {gn87: '1987'}],
  ['Buick LeSabre', {lesabre98: 'Custom (H-body)'}],
  ['Pontiac Grand Am', {grandam73: '1st generation 400', grandam79: '2nd generation 301', grandam87: '3rd generation SE Turbo',
    grandam93: '4th generation GT', grandam01: '5th generation SE'}],
  ['Volkswagen Golf / Rabbit', {rabbit83: 'Mk1 Rabbit', rabbitpu: 'Mk1 Rabbit Pickup', gti84: 'Mk1 GTI'}],
  ['Volkswagen Cabriolet', {cabrio90: 'Mk1 Cabriolet', cabrio01: 'Mk3 Cabrio', greta: 'Mk3 Cabrio "Greta"'}],
  ['Volkswagen Beetle', {beetle67: 'Type 1 1500', beetle99: 'New Beetle 1.8T', beetle13: 'A5 Turbo'}],
  ['Subaru Impreza WRX', {wrx99: 'GC8 WRX', wrc99: 'GC8 WRC99', wrx16: 'VA WRX'}],
  ['Subaru BRAT', {brat85: 'GL'}],
  ['Subaru Justy', {justy90: 'GL 4WD'}],
  ['Subaru SVX', {svx92: 'SVX'}],
  ['Subaru Forester', {forester11: 'SH 2.5X'}],
  ['Ram 3500', {ram: '3rd generation 6.7 Cummins'}],
  ['Dodge Viper', {viper96: 'GTS'}],
  ['Porsche 911', {c964: '964 Carrera 4'}],
  ['DeLorean DMC-12', {dmc81: 'DMC-12'}],
  ['Tesla Roadster', {roadster26: '2nd generation'}],
  ['Peterbilt 379', {semi379: 'Long hood sleeper'}],
  ["Bill's Project Truck", {billtruck: 'Regular cab'}],
  ['Quarter Horse', {horse: 'Saddle horse'}],
  ['Studebaker Buggy', {buggy: 'One-horse buggy'}],
  ['Boom the Porcupine', {boom: 'Boom'}]
]) for (const [id, gen] of Object.entries(gens)) CAR_FAMILY[id] = {family, gen};
// A car's family and generation, {family, gen}, for any car: a defineCar car's own, the table above, or else a
// family of its own named after its roster row
function familyOf(id) {
  const d = CAR_DEFS[id];
  if (d) return {family: d.family, gen: d.gen};
  if (CAR_FAMILY[id]) return CAR_FAMILY[id];
  const r = ROSTER.find(x => x.body === id);
  return {family: r ? r.name : CARS[id] ? CARS[id].name : id, gen: r ? String(r.year) : ''};
}
