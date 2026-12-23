// The 2018 Suzuki RM-Z450: a 449cc four-stroke motocrosser, about 53 hp and 49 Nm, 112 kg wet and still kick-started,
// known for turning tighter than anything else on the gate.
defineBike('rmz450', {
  short: 'RM-Z450', year: 2018, years: [2018, 2024], name: 'Suzuki RM-Z450', price: 5000, tier: 1, family: 'Suzuki RM-Z', gen: 'RM-Z450 (2018-)', maker: 'suzuki', dirt: true,
  paint: '#ecd21a', cols: {xa: '#1f4fb4', xb: '#1a1b1c', xc: '#1f4fb4'}, hp: 53, hpRpm: 9000, tq: 49, tqRpm: 7000, idle: 1900, red: 11200, low: 0.66,
  gears: [1.8, 1.471, 1.235, 1.05, 0.909], fd: 9.9, wet: 112, cda: 0.62, tank: 6.3, grip: 0.9, off: [1.02, 0.24], travel: [0.26, 0.3],
  esl: 'mx4', starter: BIKE_KICK, eng: ['Suzuki 449cc four-stroke single', 31], engineCost: 2500, whSave: 0.5,
  engine: '449cc four-stroke single, fuel injected: 53 hp at 9,000 rpm, 49 Nm at 7,000 rpm', note: 'Five-speed. Turns on a dime and has change for the kick starter',
  blurb: 'An RM-Z450: the last one on the line you have to kick. It makes up the time in the first corner.',
  rider: {hat: '#ecd21a', top: '#1f4fb4', legs: '#ecd21a', hands: '#161616'},
  model: {wb: 1.48, seat: 0.96, r: [0.332, 0.345], tw: [0.054, 0.042], rake: 27.8, gc: 0.33, bar: {z: 1.25, hw: 0.41}, fork: 'usd', forkCol: 'k', frame: 'spar', tank: [0.02, 0.33, 0.12, 0.8, 0.99], saddle: [-0.66, 0.12, 0.1, 0.08], sit: -0.16, eng: {k: 'single', h: 0.27, wet: true, rad: 0.15}, hub: '#1c1c1d',
    pipe: 'mx4', ff: 'mx', rf: 'mx', plates: 'xa', shock: 'mono', shroud: 'p', disc: 1, rdisc: true, lamp: 'none', pad: 'xa', skid: 'k', pegs: [-0.06, 0.42], lid: 'mx', dash: 'none', zoom: 1.35}
});
