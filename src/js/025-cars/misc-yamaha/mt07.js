// The 2015 Yamaha MT-07 (the FZ-07 in America): a 689cc parallel twin with a 270-degree crank, so it fires like a V-twin,
// 74 hp at 9,000 rpm, 68 Nm at 6,500, a six-speed, 182 kg wet.
defineBike('mt07', {
  short: 'MT-07', year: 2015, years: [2015, 2020], name: 'Yamaha MT-07', price: 4400, tier: 1, family: 'Yamaha MT-07', gen: '1st generation (2014-20)', maker: 'yamaha',
  paint: '#4a5058', cols: {xa: '#2f6fd0', xc: '#2f6fd0'}, hp: 74, hpRpm: 9000, tq: 68, tqRpm: 6500, idle: 1250, red: 10000, cyl: 2, low: 0.76,
  gears: [2.846, 2.125, 1.632, 1.3, 1.091, 0.964], fd: 5.175, wet: 182, cda: 0.48, tank: 14, grip: 1.12, dims: {len: 2.085, wid: 0.745}, def: {safety: 'abs'},
  esl: 'cp2', starter: BIKE_START, eng: ['Yamaha 689cc CP2 twin', 62], engineCost: 2600, whSave: 0.85,
  engine: '689cc double-overhead-cam parallel twin, 270-degree crank: 74 hp at 9,000 rpm, 68 Nm at 6,500 rpm', note: 'Six-speed. Lifts its nose in the first two whether you asked or not',
  blurb: 'The MT-07: no fairing, no electronics to speak of, and more fun per dollar than anything else with a license plate.',
  rider: {hat: '#2f6fd0', top: '#26282c', legs: '#33405c', hands: '#161616'},
  model: {wb: 1.4, seat: 0.805, r: [0.315, 0.3], tw: [0.09, 0.06], rake: 24.5, gc: 0.14, bar: {z: 1.08, hw: 0.37}, fork: 'tele', frame: 'trellis', fk: 'k', tank: [-0.08, 0.34, 0.16, 0.78, 1.01], saddle: [-0.36, -0.04, 0.14, 0.08], step: [0.07, 0.28], sit: -0.2, eng: {k: 'twin', h: 0.25, wet: true, rad: 0.15, c: 'k'}, cast: true, hub: '#2f6fd0',
    pipe: 'stub', pk: 'c', ff: 'road', ffk: 'k', ffa: [40, 150], rf: 'tail', rfk: 'p', shroud: 'xc', shock: 'mono', disc: 2, discR: 0.141, rdisc: true, lamp: 'square', lampZ: 0.96, tail: [-0.94, 0.86], pegs: [-0.18, 0.35], lid: 'full', dash: 'lcd', mirrors: true, signals: true, zoom: 1.4}
});
