// The Honda CT70 Trail 70 (1969-82, and again 1991-94): the Dax. A 72cc single hung under a pressed-steel T of a frame,
// folding bars, 10-inch tires and a three-speed with an automatic clutch, small enough to go in a trunk. This is a 1970
// in candy blue. The rider is much too big for it, which is the point.
defineBike('ct70', {
  short: 'Trail 70', year: 1970, years: [1969, 1982], name: 'Honda CT70 Trail 70', price: 4200, tier: 1, family: 'Honda CT series', gen: 'CT70 Dax (1969-94)', maker: 'honda',
  paint: '#2f6fae', cols: {xa: '#e8e4da', xb: '#8d8f8c', xc: '#8d8f8c'}, hp: 5, hpRpm: 8000, tq: 5.0, tqRpm: 6000, idle: 1500, red: 9000, fuel: 'carb', auto: true,
  gears: [3.18, 1.82, 1.19], fd: 9.6, wet: 68, cda: 0.52, tank: 2.5, grip: 0.76, off: [0.84, 0.55],
  esl: 'cub', starter: BIKE_KICK, eng: ['Honda 72cc OHC', 18], engineCost: 500, swaps: ['ct90', 'ct110', 'trail125', 'grom14'], cgH: 0.5,
  engine: '72cc overhead-cam single, carbureted: 5 hp at 8,000 rpm, 5 Nm at 6,000 rpm', note: 'Three-speed foot shifter with an automatic clutch. Ten-inch tires: every pothole counts',
  blurb: 'A 1970 Trail 70 in candy blue. It taught more kids to ride than any school ever has, and their fathers never gave it back.',
  rider: {hat: '#c4161c', top: '#e0d9c0', legs: '#3a4f6e', hands: '#c9966b'},
  model: {wb: 1.035, seat: 0.7, r: [0.212, 0.212], tw: [0.045, 0.045], rake: 26, gc: 0.16, bar: {z: 0.98, hw: 0.293, clamp: 0.8}, fork: 'usd', forkCol: 'c', frame: 'tbone', tank: null, saddle: [-0.52, 0.02, 0.12, 0.08], eng: {k: 'flat', u: -0.02}, cast: true, hub: '#c9c9c4',
    pipe: 'trail', ff: 'road', ffa: [15, 165], ffk: 'c', rf: 'road', rfk: 'c', shock: 'twin', lamp: 'round', lampR: 0.07, lampZ: 0.72, tail: [-0.74, 0.55], pegs: [-0.02, 0.24], auto: true, lid: 'open', dash: 'one', zoom: 1.7,
    extra: [['2', 'xa', -0.38, 0.1, 0.055, 0.058, 0.53, 0.58]]}
});
