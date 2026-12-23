// The Kawasaki KLR650 (the first generation, 1987-2007): a 651cc single, about 40 hp at 6,500 rpm and 55 Nm at 5,500, a
// five-speed, a 23-liter tank and 178 kg wet or so. Ridden round the world more often than any clever motorcycle.
defineBike('klr650', {
  short: 'KLR650', year: 2004, years: [1990, 2007], name: 'Kawasaki KLR650', price: 2600, tier: 1, family: 'Kawasaki KLR', gen: '1st generation (1987-2007)', maker: 'kawasaki',
  paint: '#3b5a3a', cols: {xa: '#c9ccc4', xc: '#8d8f8c'}, hp: 40, hpRpm: 6500, tq: 55, tqRpm: 5500, idle: 1250, red: 7500, fuel: 'carb', low: 0.75,
  gears: [2.266, 1.444, 1.136, 0.954, 0.791], fd: 6.51, wet: 182, cda: 0.58, tank: 23, grip: 0.9, off: [0.9, 0.42], travel: [0.2, 0.23], dims: {len: 2.18, wid: 0.94},
  esl: 'thumper', starter: BIKE_START, eng: ['Kawasaki 651cc single', 50], engineCost: 1500,
  engine: '651cc double-overhead-cam single, carbureted: 40 hp at 6,500 rpm, 55 Nm at 5,500 rpm', note: 'Five-speed. Happy on a freeway, a goat track or upside down in a creek',
  blurb: 'A KLR650 in army green. It has been to Patagonia. It has been dropped there too, and it does not care.',
  rider: {hat: '#d8d8d0', top: '#6a6650', legs: '#4a4a40', hands: '#1b1b1c'},
  model: {wb: 1.495, seat: 0.89, r: [0.325, 0.345], tw: [0.06, 0.045], rake: 28, gc: 0.24, bar: {z: 1.2, hw: 0.44}, fork: 'gaiter', frame: 'cradle', fk: 'k', tank: [-0.06, 0.44, 0.19, 0.82, 1.06], saddle: [-0.66, -0.02, 0.15, 0.1], sit: -0.22, eng: {k: 'single', h: 0.28, wet: true, rad: 0.14, c: 'k'}, hub: '#a8a9a4',
    pipe: 'mx4', canK: 'k', pk: 'k', ff: 'mx', ffk: 'k', rf: 'road', rfk: 'k', rfa: 150, shock: 'mono', disc: 1, rdisc: true, sidep: 'p', lamp: 'square', lampZ: 1.08, tail: [-1.02, 0.84], fly: 0.16, rack: [-1.0, -0.66, 0.13, 0.94], rackK: 'k', skid: 'k', guards: 'k', pegs: [-0.1, 0.38], lid: 'mx', dash: 'two', mirrors: true, signals: true, zoom: 1.3}
});
