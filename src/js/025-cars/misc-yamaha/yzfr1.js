// The 1998 Yamaha YZF-R1, the bike that made every other superbike look fat: a 998cc five-valve four with its gearbox
// shafts stacked, 150 hp at 10,000 rpm and 108 Nm at 8,500, a six-speed, a 1.395 m wheelbase and 198 kg wet.
defineBike('yzfr1', {
  short: 'YZF-R1', year: 1998, years: [1998, 1999], name: 'Yamaha YZF-R1', price: 6800, tier: 2, family: 'Yamaha YZF-R1', gen: '1st generation (1998-99)', maker: 'yamaha',
  paint: '#22459e', cols: {xa: '#e8e8e6', xb: '#c9a24a', xc: '#c4181c'}, hp: 150, hpRpm: 10000, tq: 108, tqRpm: 8500, idle: 1100, red: 11750, cyl: 4, fuel: 'carb', low: 0.62,
  gears: [2.6, 1.842, 1.5, 1.333, 1.2, 1.115], fd: 4.25, wet: 198, cda: 0.34, tank: 18, grip: 1.2, dims: {len: 2.035, wid: 0.695},
  esl: 'sport4', starter: BIKE_START, eng: ['Yamaha 998cc five-valve four', 65], engineCost: 4500, whSave: 0.8, swaps: ['hayabusa'],
  engine: '998cc five-valve inline four, carbureted: 150 hp at 10,000 rpm, 108 Nm at 8,500 rpm', note: 'Six-speed. First gear goes past 80 and will stand it on its tail on the way',
  blurb: 'A 1998 R1 in blue. The year it came out, the other three factories went home and started again.',
  rider: {hat: '#e8e8e6', top: '#22459e', legs: '#1c1d20', hands: '#141415'},
  model: {wb: 1.395, seat: 0.8, r: [0.315, 0.3], tw: [0.095, 0.06], rake: 24, gc: 0.14, bar: {z: 0.92, hw: 0.33, clip: true}, fork: 'usd', frame: 'spar', fk: 'k', tank: [-0.12, 0.3, 0.16, 0.8, 1.01], tk: 'p', saddle: [-0.36, -0.1, 0.13, 0.06], step: [0.09, 0.3], sit: -0.22, eng: {k: 'i4', h: 0.24, wet: true, rad: 0.2, c: 'k'}, cast: true, hub: '#e0e0dc',
    pipe: 'sport', ff: 'road', ffk: 'xa', ffa: [40, 150], rf: 'tail', rfk: 'p', shock: 'mono', disc: 2, discR: 0.149, rdisc: true, fair: 'full', f2: 'xa', stripe: 'xc', lamp: 'fairing', tail: [-0.96, 0.87], pegs: [-0.26, 0.38], lid: 'full', dash: 'sport', mirrors: [0.29, 0.14], zoom: 1.45}
});
