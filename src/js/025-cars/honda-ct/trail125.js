// The Honda Trail 125 (CT125 Hunter Cub, 2020 on, US from 2021): 124.9cc fuel-injected single, 8.7 hp and 11 Nm (Honda's
// figures outside the US), a four-speed with an automatic clutch, front disc with ABS, a 49.4 inch wheelbase, 31.5 inch
// seat, 27 degrees of rake, 5.3 L and 118 kg ready to ride. Its colors: glowing red 2021-22, green 2023, yellow 2024.
defineBike('trail125', {
  short: 'Trail 125', year: 2021, years: [2021, 2026], name: 'Honda Trail125 ABS', price: 3900, tier: 1, family: 'Honda CT series', gen: 'Trail 125 / CT125 (2020-)', maker: 'honda',
  paint: '#a81c1a', cols: {xa: '#e8e4da', xb: '#8d8f8c', xc: '#2a2a2a'}, hp: 8.7, hpRpm: 7000, tq: 11, tqRpm: 4500, idle: 1400, red: 8500, auto: true,
  gears: [2.5, 1.55, 1.15, 0.92], fd: 9.6, wet: 118, cda: 0.55, tank: 5.3, grip: 0.86, off: [0.88, 0.45], dims: {len: 1.96, wid: 0.805},
  esl: 'cub', starter: BIKE_START, eng: ['Honda 124.9cc PGM-FI', 26], engineCost: 900, swaps: ['grom14'], def: {safety: 'abs'},
  engine: '124.9cc fuel-injected single: 8.7 hp at 7,000 rpm, 11 Nm at 4,500 rpm', note: 'Four-speed foot shifter with an automatic clutch, ABS on the front. About 55 flat out',
  blurb: 'Honda brought the Trail back, snorkel and all. It costs what the old one is worth now, and it starts every time.',
  rider: {hat: '#d8d2c2', top: '#4b5a48', legs: '#5a5346', hands: '#3a2a1c'},
  model: {wb: 1.254, seat: 0.8, r: [0.288, 0.288], tw: [0.042, 0.04], rake: 27, gc: 0.165, bar: {z: 1.06, hw: 0.4}, fork: 'tele', frame: 'cub', tank: null, saddle: [-0.42, 0.0, 0.14, 0.12], eng: {k: 'flat', u: -0.02}, disc: 1, rdisc: true,
    pipe: 'trail', ff: 'road', ffa: [25, 168], rf: 'road', shock: 'twin', shockK: 'k', lamp: 'round', lampR: 0.085, lampZ: 0.9, tail: [-0.98, 0.62], rack: [-1.0, -0.44, 0.21, 0.76], rackK: 'k', skid: 'c', pegs: [0.0, 0.31], auto: true, lid: 'open', dash: 'lcd', mirrors: true, signals: true, zoom: 1.45,
    extra: [['k', -0.44, -0.4, -0.16, -0.1, 0.5, 0.82], ['k', -0.48, -0.36, -0.17, -0.09, 0.8, 0.86]]}   // (its high snorkel, up the left side)
});
