// The 2014 Honda Grom (MSX125): the Trail 125's sort of engine in a tiny sport bike on 12-inch wheels, 125cc, fuel
// injected, about 10 hp at 7,000 rpm, a four-speed with a real clutch, 102 kg wet. The CT bikes will take its engine.
defineBike('grom14', {
  short: 'Grom', year: 2014, years: [2014, 2016], name: 'Honda Grom', price: 2300, tier: 1, family: 'Honda Grom', gen: '1st generation (2014-16)', maker: 'honda',
  paint: '#c4181c', cols: {xa: '#e8e4da', xb: '#c9a24a', xc: '#c4181c'}, hp: 10, hpRpm: 7000, tq: 10.9, tqRpm: 5500, idle: 1450, red: 8700,
  gears: [2.5, 1.55, 1.15, 0.923], fd: 7.59, wet: 102, cda: 0.5, tank: 5.5, grip: 1.0, dims: {len: 1.76, wid: 0.755},
  esl: 'cub', starter: BIKE_START, eng: ['Honda 125cc PGM-FI (four-speed)', 26], engineCost: 900,
  engine: '124.9cc fuel-injected single: 10 hp at 7,000 rpm, 10.9 Nm at 5,500 rpm', note: 'Four-speed with a real clutch. Turns like a shopping cart and grins like one too',
  blurb: 'The Grom: a sport bike shrunk in the wash. Nobody has ever got off one without laughing.',
  rider: {hat: '#1c1c1e', top: '#6a6f78', legs: '#2f3a52', hands: '#1b1b1c'},
  model: {wb: 1.205, seat: 0.755, r: [0.252, 0.25], tw: [0.065, 0.06], rake: 25, gc: 0.16, bar: {z: 1.0, hw: 0.36}, fork: 'usd', frame: 'cradle', fk: 'k', tank: [-0.04, 0.34, 0.13, 0.68, 0.9], saddle: [-0.52, -0.02, 0.13, 0.08], step: [0.05, 0.02], sit: -0.2, eng: {k: 'flat', u: -0.02}, cast: true, hub: '#4a4a4c',
    pipe: 'sport', canK: 'k', canZ: 0.42, pk: 'k', ff: 'road', ffk: 'k', ffa: [35, 165], rf: 'tail', rfk: 'p', shroud: 'p', shock: 'mono', lamp: 'square', lampZ: 0.82, disc: 1, discR: 0.11, rdisc: true, tail: [-0.76, 0.76], pegs: [-0.12, 0.31], lid: 'full', dash: 'lcd', mirrors: true, signals: true, zoom: 1.55}
});
