// The 1973 Honda CR250M Elsinore, Honda's first motocross bike, named for the lake where they raced: a 248cc air-cooled
// two-stroke, about 29 hp at 7,500 rpm, a five-speed, an aluminum tank with a green stripe, 97 kg dry.
defineBike('elsinore', {
  short: 'Elsinore', year: 1973, years: [1973, 1975], name: 'Honda CR250M Elsinore', price: 7200, tier: 1, family: 'Honda motocross', gen: 'CR250M Elsinore (1973)', maker: 'honda', dirt: true,
  paint: '#c8cac8', cols: {xa: '#2f7a4a', xb: '#8d8f8c', xc: '#8d8f8c'}, hp: 29, hpRpm: 7500, tq: 28.5, tqRpm: 6500, idle: 1400, red: 8000, fuel: 'carb', low: 0.42,
  gears: [2.05, 1.6, 1.29, 1.09, 0.93], fd: 10.6, wet: 104, cda: 0.6, tank: 6.8, grip: 0.8, off: [0.94, 0.3], travel: [0.16, 0.16], dims: {len: 2.11, wid: 0.92},
  esl: 'cr250', sound: 'cr250', starter: BIKE_KICK, eng: ['Honda 248cc air-cooled two-stroke', 26], engineCost: 1200, whSave: 0.6, swaps: ['cr250'],
  engine: '248cc air-cooled two-stroke single: 29 hp at 7,500 rpm, 28.5 Nm at 6,500 rpm', note: 'Five-speed. Seven inches of travel in front, four behind: pick your landings',
  blurb: 'A 1973 Elsinore, silver with a green stripe. Every Honda engineer said four strokes, so the boss had this one built in secret.',
  rider: {hat: '#d8d8d0', top: '#2f7a4a', legs: '#c8b98a', hands: '#8a6a44'},
  model: {wb: 1.445, seat: 0.84, r: [0.325, 0.345], tw: [0.052, 0.04], rake: 29, gc: 0.24, bar: {z: 1.12, hw: 0.45}, fork: 'tele', frame: 'cradle', fk: 'k', tank: [-0.04, 0.38, 0.12, 0.78, 0.97], saddle: [-0.62, 0.0, 0.13, 0.09], sit: -0.2, eng: {k: 'single', h: 0.24, barrel: 'k'}, hub: '#c9c9c4',
    pipe: 'chamber', pk: 'k', ff: 'mx', rf: 'mx', plates: 'w', shock: 'twin', sidep: 'w', lamp: 'none', pegs: [-0.06, 0.34], lid: 'mx', dash: 'none', zoom: 1.35,
    extra: [['2', 'xa', 0.02, 0.34, 0.12, 0.123, 0.845, 0.885]]}
});
