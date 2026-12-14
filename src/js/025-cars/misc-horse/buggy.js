// A single-horse buggy: a light carriage with big wooden wheels, a bench seat under a folding top and shafts to the
// horse (Studebaker built them, before they built cars). The same horse, pulling 450 kg more, so its pace is slower
CARS.buggy = rosterCar('buggy', {
  short: 'Buggy', year: 1905, drive: 'rear', mass: 1150, r: 0.55, fd: 1, gears: [1], rev: 1, gate: 'ev',
  hp: 15, hpRpm: 300, peakTq: 900, tqPeak: 300, idle: 0, redline: 1000, gaugeMax: 1000, wb: 2.6, front: 0.6, cyl: 0, inertia: 6,
  grip: [0.85, 0.95], eyeH: 1.85, eyeHor: 0.4, paint: '#1d1d1f', electric: true, horse: {vTop: 7.6, trot: 4.2, accel: 1.6, kW: 9, stamina: 70, coat: '#5b3a24'}, idleTq: 0, cgH: 0.9,
  offGrip: 0.9, offDrag: 0.4, dragMul: 2.5, battery: {kWh: 1, regenNm: 0},
  rider: {hat: '#1b1b1b', top: '#2b2b30', legs: '#3a3a40', hands: '#d9b48f'},
  engine: 'One horse in the shafts: about 17 mph at a canter, and it will trot all day', note: 'The way to town before the car. Big wheels, a soft seat and one patient horse',
  blurb: 'A 1905 Studebaker buggy: a black carriage on tall wooden wheels, a folding top, and a horse in the shafts doing the work.',
  shape: {track: 0.72, tw: 0.04, axles: [-1.0, 0.55], wheelCol: '#5a3a22', anim: () => buggyParts(S.gaitPh || 0, Math.abs(S.v)), parts: buggyParts(0.1, 3.5)},
  ix: {horse: true, buggy: true}
});
// Gaits, not a gearbox
CARS.buggy.specs[1] = 'Walk, trot and canter; 1,150 kg with the driver';
