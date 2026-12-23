// The 2021 Kawasaki KX250: a 249cc four-stroke that spins to about 14,000, some 42 hp, an aluminum frame, 108 kg wet.
defineBike('kx250', {
  short: 'KX250', year: 2021, years: [2021, 2024], name: 'Kawasaki KX250', price: 5200, tier: 1, family: 'Kawasaki KX', gen: 'KX250 (2021)', maker: 'kawasaki', dirt: true,
  paint: '#3fae2a', cols: {xa: '#1a1b1c', xb: '#c9a24a', xc: '#e8e4da'}, hp: 42, hpRpm: 12500, tq: 28, tqRpm: 9500, idle: 2000, red: 14000,
  gears: [2.143, 1.75, 1.45, 1.227, 1.045], fd: 12.9, wet: 108, cda: 0.62, tank: 6.2, grip: 0.88, off: [1.0, 0.24], travel: [0.26, 0.3],
  esl: 'mx4', starter: BIKE_START, eng: ['Kawasaki 249cc four-stroke single', 28], engineCost: 2200, whSave: 0.5,
  engine: '249cc four-stroke single, fuel injected: about 42 hp at 12,500 rpm, 28 Nm at 9,500 rpm', note: 'Keep it screaming. Nothing happens down low and everything happens up high',
  blurb: 'A KX250 in lime green. Fourteen thousand rpm between your knees, and no lights, because nobody needs to see you coming: they can hear you.',
  rider: {hat: '#3fae2a', top: '#1f2022', legs: '#2a2b2e', hands: '#161616'},
  model: {wb: 1.485, seat: 0.95, r: [0.33, 0.345], tw: [0.052, 0.042], rake: 27.7, gc: 0.33, bar: {z: 1.24, hw: 0.41}, fork: 'usd', frame: 'spar', fk: 'k', tank: [0.02, 0.32, 0.12, 0.8, 0.98], saddle: [-0.66, 0.12, 0.1, 0.08], sit: -0.16, eng: {k: 'single', h: 0.26, wet: true, rad: 0.15}, hub: '#1c1c1d',
    pipe: 'mx4', pk: 'c', ff: 'mx', rf: 'mx', plates: 'xa', shock: 'mono', shroud: 'p', disc: 1, rdisc: true, lamp: 'none', pad: 'p', skid: 'k', pegs: [-0.06, 0.42], lid: 'mx', dash: 'none', zoom: 1.35}
});
