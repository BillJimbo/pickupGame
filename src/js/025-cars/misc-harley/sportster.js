// The Harley-Davidson Sportster 883 (XL883, 2007 on fuel injection): an air-cooled 45-degree V-twin on one crankpin, about
// 50 hp and 73 Nm at 3,750, a five-speed and a belt, 1.515 m between the axles and 256 kg wet.
defineBike('sportster', {
  short: 'Sportster 883', year: 2008, years: [2004, 2014], name: 'Harley-Davidson Sportster 883', price: 4600, tier: 1, family: 'Harley-Davidson Sportster', gen: 'XL883 (2004-20)', maker: 'harley',
  paint: '#17181a', cols: {xa: '#c4641a', xb: '#b9bab6'}, hp: 50, hpRpm: 5500, tq: 73, tqRpm: 3750, idle: 950, red: 6000, cyl: 2, low: 0.82,
  gears: [2.69, 1.93, 1.41, 1.17, 1.0], fd: 4.4, wet: 256, cda: 0.62, tank: 12.5, grip: 0.8, cgH: 0.5, dims: {len: 2.245, wid: 0.83},
  esl: 'sporty', starter: BIKE_START, eng: ['Harley 883cc Evolution V-twin', 90], engineCost: 2400,
  engine: '883cc 45-degree V-twin, fuel injected: 50 hp at 5,500 rpm, 73 Nm at 3,750 rpm', note: 'Five-speed, belt drive. All its work is done before 5,000 rpm, loudly',
  blurb: 'A Sportster 883 in black and orange. Potato, potato, potato.',
  rider: {hat: '#1c1c1e', top: '#1f1c1a', legs: '#33405c', hands: '#161616'},
  model: {wb: 1.515, seat: 0.735, r: [0.325, 0.34], tw: [0.07, 0.048], rake: 30, gc: 0.12, bar: {z: 1.09, hw: 0.4, u: 0.24}, fork: 'tele', frame: 'cradle', fk: 'k', tank: [-0.02, 0.4, 0.12, 0.78, 0.94], badge: 'xa', saddle: [-0.44, 0.0, 0.15, 0.09], sit: -0.2, eng: {k: 'v45', u: 0.06, c: 'k'},
    pipe: 'side', ff: 'road', ffa: [50, 160], rf: 'road', rfa: 160, shock: 'twin', lamp: 'round', lampR: 0.09, lampK: 'k', lampZ: 0.96, disc: 1, discR: 0.146, rdisc: true, tail: [-1.08, 0.66], tailW: 0.05, pegs: [0.12, 0.3], lid: 'open', dash: 'one', mirrors: true, signals: true, zoom: 1.35}
});
