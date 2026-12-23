// The 1994 Ducati 916: a 916cc 90-degree desmodromic V-twin in a steel trellis, 114 hp at 9,000 rpm and 90 Nm at 7,000, a
// six-speed, a single-sided swingarm, two pipes under the seat, two slim headlamps. About 217 kg ready to ride.
defineBike('duc916', {
  short: '916', year: 1995, years: [1994, 1998], name: 'Ducati 916', price: 14500, tier: 2, family: 'Ducati 916', gen: '916 (1994-98)', maker: 'ducati',
  paint: '#c0141a', cols: {xa: '#c0141a', xb: '#c9a24a', xc: '#e0b81e'}, hp: 114, hpRpm: 9000, tq: 90, tqRpm: 7000, idle: 1050, red: 10000, cyl: 2, low: 0.7,
  gears: [2.466, 1.765, 1.35, 1.091, 0.958, 0.857], fd: 4.428, wet: 217, cda: 0.33, tank: 17, grip: 1.18, dims: {len: 2.05, wid: 0.685}, whSave: 0.85,
  esl: 'lducati', starter: BIKE_START, eng: ['Ducati 916cc desmo V-twin', 72], engineCost: 4500,
  engine: '916cc 90-degree desmodromic V-twin, fuel injected: 114 hp at 9,000 rpm, 90 Nm at 7,000 rpm', note: 'Six-speed. A dry clutch that rattles like a drawer of spoons',
  blurb: 'The 916. There is one in the Guggenheim\'s catalog and one in every daydream. The valve service costs more than a Civic.',
  rider: {hat: '#ececea', top: '#c0141a', legs: '#1c1d20', hands: '#141415'},
  model: {wb: 1.41, seat: 0.79, r: [0.315, 0.3], tw: [0.095, 0.06], rake: 24, gc: 0.14, bar: {z: 0.9, hw: 0.33, clip: true}, fork: 'usd', frame: 'trellis', fk: 'c', tank: [-0.12, 0.34, 0.14, 0.78, 0.99], saddle: [-0.36, -0.1, 0.13, 0.06], step: [0.1, 0.02], sit: -0.22, eng: {k: 'v90', u: 0.0}, cast: true, hub: '#d8b04a',
    pipe: 'under', pk: 'c', ff: 'road', ffa: [40, 150], rf: 'tail', rfk: 'p', shock: 'mono', disc: 2, discR: 0.16, rdisc: true, fair: 'full', lamp: 'fairing', tail: [-0.88, 0.89], pegs: [-0.25, 0.38], lid: 'full', dash: 'sport', mirrors: [0.29, 0.13], zoom: 1.45,
    extra: [['w', -0.8, -0.5, -0.1, 0.1, 0.93, 0.945]]}
});
