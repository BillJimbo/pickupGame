// The 2021 Honda CRF450R: a 449cc single-cam four-stroke, about 55 hp and 48 Nm, a five-speed, a 1.481 m wheelbase, a
// 965 mm seat and 110.6 kg ready to race.
defineBike('crf450', {
  short: 'CRF450R', year: 2021, years: [2021, 2024], name: 'Honda CRF450R', price: 5700, tier: 1, family: 'Honda motocross', gen: 'CRF450R (2021)', maker: 'honda', dirt: true,
  paint: '#d3121a', cols: {xa: '#ececea', xb: '#1a1b1c', xc: '#1a1b1c'}, hp: 55, hpRpm: 9000, tq: 48, tqRpm: 7500, idle: 1900, red: 11200, low: 0.66,
  gears: [1.933, 1.556, 1.304, 1.095, 0.913], fd: 9.7, wet: 111, cda: 0.62, tank: 6.3, grip: 0.9, off: [1.0, 0.24], travel: [0.26, 0.3], dims: {len: 2.182, wid: 0.827},
  esl: 'mx4', starter: BIKE_START, eng: ['Honda 449cc Unicam', 29], engineCost: 2700, whSave: 0.5,
  engine: '449cc four-stroke single, fuel injected: 55 hp at 9,000 rpm, 48 Nm at 7,500 rpm', note: 'Five-speed. Strong everywhere, which is to say: careful everywhere',
  blurb: 'A CRF450R, red from end to end. If you win on it people say it was the bike, and if you lose they say it was you.',
  rider: {hat: '#d3121a', top: '#ececea', legs: '#d3121a', hands: '#161616'},
  model: {wb: 1.481, seat: 0.965, r: [0.332, 0.345], tw: [0.054, 0.042], rake: 27.1, gc: 0.336, bar: {z: 1.26, hw: 0.413}, fork: 'usd', forkCol: 'k', frame: 'spar', tank: [0.02, 0.33, 0.12, 0.81, 1.0], saddle: [-0.66, 0.12, 0.1, 0.08], sk: 'k', sit: -0.16, eng: {k: 'single', h: 0.26, wet: true, rad: 0.15}, hub: '#1c1c1d',
    pipe: 'mx4', canK: 'c', ff: 'mx', rf: 'mx', plates: 'xa', shock: 'mono', shroud: 'p', disc: 1, rdisc: true, lamp: 'none', pad: 'xb', skid: 'k', pegs: [-0.06, 0.42], lid: 'mx', dash: 'none', zoom: 1.35}
});
