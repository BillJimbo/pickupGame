// A quarter horse with a rider (CFG.horse): no engine, no fuel. It runs on the electric drivetrain's plumbing (no clutch,
// R / N / D, I to set off) but its "motor" is the horse (horseTorque): it speeds up while you urge it on (W) to its gait's
// pace, up to a gallop of about 30 mph, eases back to a halt when you stop asking, and reins back on S. Galloping costs
// stamina (S.soc, the bar under the gait), which it gets back at a walk; blown, it will only trot. Hooves grip anywhere
CARS.horse = rosterCar('horse', {
  short: 'Horse', year: 2016, drive: 'rear', mass: 620, r: 0.35, fd: 1, gears: [1], rev: 1, gate: 'ev',
  hp: 15, hpRpm: 300, peakTq: 900, tqPeak: 300, idle: 0, redline: 1000, gaugeMax: 1000, wb: 1.4, front: 0.55, cyl: 0, inertia: 6,
  grip: [0.95, 1.0], eyeH: 2.4, eyeHor: 0.38, paint: '#7a4a2a', electric: true, horse: {vTop: 13.4, trot: 4.8, accel: 3.2, kW: 11, stamina: 40}, idleTq: 0, cgH: 1.1,
  offGrip: 0.98, offDrag: 0.15, dragMul: 2.2, battery: {kWh: 1, regenNm: 0},
  rider: {hat: '#3a2a1c', top: '#5a3a24', legs: '#2f3d55', hands: '#d9b48f'},
  engine: 'One quarter horse: about 15 hp flat out, 30 mph at a gallop, and stamina for about 40 seconds of it', note: 'Walk, trot, canter, gallop. Goes anywhere, needs a breather',
  blurb: 'A bay quarter horse, saddled and ready: quick off the mark, sure-footed on any ground, and happiest at a lope.',
  shape: {track: 0, tw: 0, axles: [], noWheels: true, anim: () => horseParts(0, S.gaitPh || 0, Math.abs(S.v), true).concat(riderParts(-0.05, 1.62, GAITS[gaitOf(Math.abs(S.v))] ? GAITS[gaitOf(Math.abs(S.v))].bob * Math.sin((S.gaitPh || 0) * Math.PI * 4) : 0)),
    parts: horseParts(0, 0.1, 3.5, true).concat(riderParts(-0.05, 1.62, 0))},
  ix: {horse: true}
});
// Gaits, not a gearbox
CARS.horse.specs[1] = 'Walk, trot, canter and gallop; 620 kg with its rider';
