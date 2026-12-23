// The 1969 Triumph Bonneville T120: a 649cc parallel twin with two Amal carburetors, about 50 hp at 6,700 rpm, a separate
// feeling four-speed gearbox (it shares its cases by now) and a claimed 110 mph. Overall top gear is 4.84.
defineBike('bonnie69', {
  short: 'Bonneville', year: 1969, years: [1966, 1970], name: 'Triumph Bonneville T120', price: 9800, tier: 1, family: 'Triumph Bonneville', gen: 'T120 (1959-75)', maker: 'triumph',
  paint: '#7a1f1c', cols: {xa: '#c9ccd0'}, hp: 50, hpRpm: 6700, tq: 55, tqRpm: 6000, idle: 950, red: 7000, cyl: 2, fuel: 'carb', low: 0.68,
  gears: [2.44, 1.69, 1.19, 1.0], fd: 4.84, wet: 190, cda: 0.53, tank: 18, grip: 0.86, dims: {len: 2.13, wid: 0.74},
  esl: 'bonnie', starter: BIKE_KICK, eng: ['Triumph 649cc twin', 55], engineCost: 1800,
  engine: '649cc pushrod parallel twin, twin carburetors: 50 hp at 6,700 rpm, 55 Nm at 6,000 rpm', note: 'Four-speed. It shakes, it leaks and it handles',
  blurb: 'A 1969 Bonneville, the good year. Named for a salt flat, owned by film stars, parked over a drip tray.',
  rider: {hat: '#d9d4c4', top: '#1f1c1a', legs: '#3c4a66', hands: '#2a1d14'},
  model: {wb: 1.41, seat: 0.775, r: [0.325, 0.33], tw: [0.048, 0.04], rake: 28, gc: 0.15, bar: {z: 1.05, hw: 0.37}, fork: 'gaiter', frame: 'cradle', tank: [-0.08, 0.36, 0.13, 0.74, 0.93], badge: 'xa', saddle: [-0.62, -0.05, 0.14, 0.09], sit: -0.24, eng: {k: 'twin', h: 0.3, u: 0.05, barrel: 'c'},
    pipe: 'twin', ff: 'road', ffa: [50, 170], ffk: 'xa', rf: 'road', rfa: 168, rfk: 'xa', shock: 'twin', lamp: 'round', lampR: 0.09, lampK: 'c', lampZ: 0.94, tail: [-0.98, 0.7], sidep: 'k', pegs: [-0.08, 0.31], lid: 'open', dash: 'two', mirrors: true, zoom: 1.4}
});
