// The 1964-66 Honda CT200 Trail 90, the first of the CT series: the 87cc pushrod C200 engine in a step-through frame,
// an automatic clutch, a leading-link fork, no front fender trim to speak of, and two rear sprockets. Low range meant
// getting off and moving the chain over to the big one (about 72 teeth against 45, 1.6:1). Gear ratios are approximate.
defineBike('ct200', {
  short: 'Trail 90 CT200', year: 1964, years: [1964, 1966], name: 'Honda CT200 Trail 90', price: 3200, tier: 1, family: 'Honda CT series', gen: 'CT200 (1964-66)', maker: 'honda',
  paint: '#b5211f', cols: {xa: '#d9d4c4', xb: '#8d8f8c', xc: '#8d8f8c'}, hp: 6.5, hpRpm: 8000, tq: 6.8, tqRpm: 6000, idle: 1400, red: 8800, fuel: 'carb', auto: true, lowRange: 1.6,
  gears: [2.54, 1.61, 1.19, 0.96], fd: 11.2, wet: 88, cda: 0.56, tank: 5.5, grip: 0.78, off: [0.88, 0.45], dims: {len: 1.8, wid: 0.7},
  esl: 'cub', starter: BIKE_KICK, eng: ['Honda CT200 87cc pushrod', 22], engineCost: 500, swaps: ['ct110', 'trail125', 'grom14'],
  engine: '87cc pushrod single, carbureted: 6.5 hp at 8,000 rpm, 6.8 Nm at 6,000 rpm', note: 'Four-speed foot shifter with an automatic clutch. {k:h} (stopped or in neutral): move the chain to the big sprocket for hills',
  blurb: 'The bike that started it. Honda dealers in Idaho kept bolting big sprockets to Super Cubs for hunters, so Honda built one that way: the 1964 Trail 90.',
  rider: {hat: '#d8cfb8', top: '#7a3b22', legs: '#3f4a3a', hands: '#c9966b'},
  model: {wb: 1.2, seat: 0.76, r: [0.28, 0.28], tw: [0.036, 0.034], rake: 26, gc: 0.19, bar: {z: 1.0, hw: 0.35}, fork: 'lead', frame: 'cub', tank: null, saddle: [-0.42, -0.04, 0.13, 0.11], eng: {k: 'flat', u: -0.02},
    pipe: 'trail', ff: 'cub', rf: 'cub', shock: 'twin', lamp: 'round', lampR: 0.075, lampZ: 0.85, tail: [-0.9, 0.62], rack: [-0.88, -0.44, 0.15, 0.7], skid: 'xb', pegs: [0.0, 0.3], auto: true, lid: 'open', dash: 'one', zoom: 1.55}
});
