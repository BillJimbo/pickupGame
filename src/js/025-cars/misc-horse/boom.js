// Boom the Porcupine: an original cartoon porcupine who runs upright, built on the horse's plumbing (CFG.horse with
// biped: no engine, no fuel, no clutch, I to get him ready, W to run, S to slow down, a stamina bar). He sprints at
// up to 45 mph, grips on any ground, and holding H curls him into a spiky ball (S.ball) that rolls on its own: almost
// no drag, so it gathers speed downhill, steers only half as well, and bounces over the ground
CARS.boom = rosterCar('boom', {
  short: 'Boom', named: true, year: 2026, drive: 'rear', mass: 85, r: 0.3, fd: 1, gears: [1], rev: 1, gate: 'ev',
  hp: 16, hpRpm: 300, peakTq: 200, tqPeak: 300, idle: 0, redline: 1000, gaugeMax: 1000, wb: 1.0, front: 0.5, cyl: 0, inertia: 3,
  grip: [1.0, 1.05], eyeH: 1.1, eyeHor: 0.42, paint: '#5f7590', electric: true, horse: {vTop: 21.5, trot: 6, accel: 10, kW: 12, stamina: 30, biped: true}, idleTq: 0, cgH: 0.6,
  offGrip: 0.98, offDrag: 0.15, dragMul: 2.0, battery: {kWh: 1, regenNm: 0},
  engine: 'One porcupine: 45 mph flat out, about 30 seconds of sprinting in him, and a ball to roll in', note: 'Runs anywhere. Hold {k:h} to curl into a ball and roll',
  blurb: 'Boom the Porcupine: stocky, blue-gray, quills tipped bright blue, goggles up and a gold bandana flying. He runs at car speeds on his own two feet, and curls into a spiky ball to roll downhill.',
  shape: {track: 0, tw: 0, axles: [], noWheels: true, cardZoom: 1.6, anim: BOOM_SHAPE, parts: boomParts(0.2, 9, false, 0)},
  ix: {horse: true, boom: true}
});
// Gaits, not a gearbox
CARS.boom.specs[1] = 'Walk, jog, run and sprint on two legs, or curled up in a ball; 85 kg';
