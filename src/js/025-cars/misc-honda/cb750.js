// The 1969 Honda CB750 Four, the first superbike: a 736cc overhead-cam four with four carburetors and four pipes, 67 hp at
// 8,000 rpm, a five-speed, an electric starter and the first front disc on a mass-made motorcycle. 235 kg ready to ride.
defineBike('cb750', {
  short: 'CB750', year: 1970, years: [1969, 1973], name: 'Honda CB750 Four', price: 9500, tier: 1, family: 'Honda CB750', gen: 'K0-K3 (1969-73)', maker: 'honda',
  paint: '#1f6f78', cols: {xa: '#c9a24a'}, hp: 67, hpRpm: 8000, tq: 59.8, tqRpm: 7000, idle: 1000, red: 8500, cyl: 4, fuel: 'carb', low: 0.62,
  gears: [2.5, 1.708, 1.333, 1.097, 0.939], fd: 4.56, wet: 235, cda: 0.56, tank: 19, grip: 0.86, dims: {len: 2.16, wid: 0.885},
  esl: 'cb750', starter: BIKE_START, eng: ['Honda 736cc SOHC four', 85], engineCost: 2200, swaps: ['hayabusa'],
  engine: '736cc overhead-cam inline four, four carburetors: 67 hp at 8,000 rpm, 60 Nm at 7,000 rpm', note: 'Five-speed. Smooth all the way round the dial. One disc in front; plan ahead',
  blurb: 'A 1970 CB750 in blue-green. Four cylinders, four pipes and an electric start for $1,495: the day it landed, everything else was old.',
  rider: {hat: '#e8e0c8', top: '#3a2a20', legs: '#3c4a66', hands: '#2a1d14'},
  model: {wb: 1.455, seat: 0.8, r: [0.33, 0.335], tw: [0.052, 0.042], rake: 27, gc: 0.15, bar: {z: 1.09, hw: 0.42}, fork: 'tele', frame: 'cradle', tank: [-0.1, 0.42, 0.15, 0.78, 0.99], badge: 'xa', saddle: [-0.66, -0.06, 0.15, 0.1], sit: -0.26, eng: {k: 'i4', h: 0.26, u: 0.03},
    pipe: 'four', ff: 'road', ffa: [55, 165], ffk: 'c', rf: 'road', rfa: 165, rfk: 'c', shock: 'twin', lamp: 'round', lampR: 0.095, lampZ: 0.96, disc: 1, discR: 0.148, tail: [-1.03, 0.72], tailW: 0.06, sidep: 'p', pegs: [-0.1, 0.33], lid: 'open', dash: 'two', mirrors: true, signals: true, zoom: 1.35}
});
