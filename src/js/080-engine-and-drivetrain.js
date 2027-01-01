/* ---------- engine and drivetrain ---------- */
function stall() {
  S.engineOn = false; S.rpm = 0; S.stalls++;
  log('Stalled. Clutch in or neutral, then {k:crank} to restart.', 'bad');
  sfx('stall');
}
// Engine damage. Health is shared by everything that hurts an engine: over-revving (a money shift), running hot,
// old oil, and dropping the clutch in reverse while rolling forward. In the career it is the car's engine condition.
// At zero the engine is finished: it stops and will not restart.
// Body damage from contact: the panels, and so the model and the handling's flex, take the hit. A career car keeps it;
// any other drive starts straight (S.shell). With a direction (nx, ny: the way the car was pushed, in the world), the
// closing speed sp, what it hit (kind) and which end of the car touched (ou), the body is dented there (143-dents.js).
function damageBody(amount, nx, ny, sp, kind, ou) {
  if (amount <= 0 || SHOWCASE) return;
  if (PAD.live) padBump(amount, sp);   // (a controller feels it: 296)
  if (sp > 4) amount *= 1 + (sp - 4) / 9;   // (a hard crash costs much more than a few taps: the energy in it)
  // (a bull bar or a steel bumper takes part of a hit to the nose: 405-cosmetics.js)
  if (CFG.guard && nx !== undefined) { const k = CFG.guard * clamp(-(nx * Math.cos(S.h) + ny * Math.sin(S.h)) * 1.4, 0, 1); amount *= 1 - k; sp = Math.min(sp, 1 + Math.max(0, sp - 1) * (1 - k)); }
  jtHurt(amount);   // (a customer's car on the trailer feels it too: 409-z-job-tow)
  const bends = dentable(CFG.body), before = CAREER_CAR ? CAREER_CAR.body : S.shell ?? 100, now = Math.max(0, before - amount);
  if (CAREER_CAR) { CAREER_CAR.body = now; if (bends) CAREER_CAR.dentLoss = (CAREER_CAR.dentLoss || 0) + before - now; } else S.shell = now;
  if (!bends && Math.floor(before / 10) !== Math.floor(now / 10)) log(`Body damage: ${Math.round(now)}% left.`, 'bad');
  if (bends && nx !== undefined && sp > 1.2) addDent(nx, ny, sp, kind, ou);
}
function damageEngine(amount) {
  if (S.dead || amount <= 0) return;
  S.health = Math.max(0, S.health - amount);
  if (CAREER_CAR) CAREER_CAR.engine = S.health;
  if (S.health <= 0) engineDies();
}
function engineDies() {
  S.dead = true; S.engineOn = false; S.rpm = 0; S.cut = false; S.cranking = 0; S.bumpArm = false;
  if (CFG.horse && CFG.horse.biped) log('Boom is worn out and flops down on his back. He needs a long rest before he will run again.', 'bad');
  else if (CFG.horse) log('Your horse is spent and lies down. It needs a long rest and a vet before it will carry you again.', 'bad');
  else { sfx('stall'); burst(0.3, 160, 0.8, 1.2, 'lowpass'); log('The engine is finished. It will not run again until it is rebuilt.', 'bad'); }
  if (CAREER_CAR) careerSave();
  setTimeout(engineFinishedPrompt, 1200);
}
// 11) A finished engine ends the drive: a career car goes to Bill's, anything else back to the garage or lesson list
function engineFinishedPrompt() {
  if (!S.dead || !$('title').hidden) return;
  S.finished = true; PAUSED = false;
  const lbl = EVT !== null ? RX.ev.series.name : RACE !== null ? "Gino's Pizza" : LESSON !== null ? 'Driving School' : CAREER_CAR ? 'Career' : TT_MAP === 'world' ? 'Open World' : 'Test Track';
  $('overlay').querySelector('.lbl').textContent = lbl;
  const run = RACE !== null || EVT !== null;
  if (SM3.on && CAREER_CAR) showOverlay('Engine finished', '<p>The engine is done. A tow truck takes the car back to your storage unit.</p>', 'To your unit', () => s3Home('The tow truck dropped it off.'));
  else if (CAREER_CAR) showOverlay('Engine finished', `<p>${run ? (EVT !== null ? "That's a DNF. " : 'The order goes to another driver. ') : ''}The engine is done, and the car goes on the back of Bill's tow truck.</p>
    <p style="font-style:italic">Bill: "I can rebuild it. You can pay me."</p>`, "To Bill's Shop", () => showCareer('bill'));
  else if (LESSON !== null) showOverlay('Engine finished', '<p>You broke the school\'s truck. They have another one.</p>', 'Try again', () => startLesson(LESSON));
  else showOverlay('Engine finished', '<p>The engine is done. The next drive gets a fresh one.</p>', 'Back to the garage', showGarage);
}
// How hard the starter is working to turn the truck over in gear: 0 (easy) to 1 (laboring)
function creepLoad() {
  if (!S.crankLimp || S.gear === 0) return 0;
  const uphill = Math.max(0, gradeAhead(S.x, S.y, S.h) * Math.sign(gearRatio()));
  return clamp(0.25 + uphill * 12 + (S.gear >= 3 ? 0.25 : 0), 0, 1);
}
// Switch the engine off on purpose: not a stall, so it isn't counted
function shutOff() {
  if (rollOn()) return;   // (not yours until the line: 404-race-roll.js)
  // In gear with the clutch engaged, the turning wheels keep the engine going: it can't be switched off
  if (!CFG.auto && S.gear !== 0 && S.clutch < 0.8 && rpmInGear(S.gear) > 300) { log('The wheels are turning the engine. Clutch in or neutral to switch off.', 'warn'); return; }
  S.engineOn = false; S.rpm = 0; S.cut = false; S.bumpArm = false;
  log('Engine off.');
}
// ---- Cold engines
// An ordinary drive starts with the engine at the air's temperature, or whatever is left of the last drive's heat if the
// same car was just running (WARMTH, by car: it cools as it does standing with the engine off, by the real clock or the
// story's, whichever ran longer; a night's sleep makes it cold). Races, timed runs, lessons and deliveries start warm, so
// lap times and ghosts never depend on it. Cold, it cranks longer (crankTime) and idles fast until it has warmed up.
const WARMTH = {}, WARM_AT = 60;
const warmKey = () => CAREER_CAR ? 'c' + CAREER_CAR.uid : TT_USED ? TT_USED.id : '';
const storyMin = () => CAREER_CAR && CAREER ? (CAREER.day || 0) * 1440 + s3Clock() : 0;
function parkedTemp() {
  const w = WARMTH[warmKey()], air = SEA.on ? seaAir() : S.snow ? -5 : 20;
  if (!w) return air;
  const s = Math.max((performance.now() - w.at) / 1000, storyMin() - w.min);
  return air + Math.max(0, w.temp - air) * Math.exp(-Math.max(0, s) / 150);
}
// 0 (warm) to 1 (a mild day's cold) and a bit past it in the snow
const engineCold = () => clamp((WARM_AT - S.temp) / 40, 0, 1.4);
// The extra revs a cold engine idles at: a carburetor's fast-idle cam opens the throttle a good way, injection adds less, and
// a diesel hardly any. A centrifugal clutch must not bite on it.
function fastIdleRpm() {
  if (CFG.electric || CFG.horse || CFG.hybrid || S.warm) return 0;
  const x = CFG.diesel ? 0.22 * CFG.idle : CFG.fuel === 'carb' ? Math.min(850, 0.95 * CFG.idle) : CFG.fuel === 'mech' ? Math.min(600, 0.65 * CFG.idle) : Math.min(500, 0.55 * CFG.idle);
  return Math.min(x, CFG.autoClutch ? Math.max(0, 2100 - CFG.idle) : x) * Math.min(1.15, engineCold());
}
const idleRpm = () => CFG.idle + (S.fastIdle || 0);
// Every physics step, after engineWear (t0: the temperature before it): warming up from cold takes about a minute at idle and
// less on the road, slower than a warm engine heats
function coldStep(t0) {
  if (S.engineOn && S.temp > t0 && S.temp < WARM_AT) S.temp = t0 + (S.temp - t0) / 3;
  if (S.temp >= WARM_AT) S.warm = true; else if (!S.engineOn && S.temp < WARM_AT - 10) S.warm = false;   // (once warm it stays so while it runs, however cool a highway keeps it)
  S.fastIdle = fastIdleRpm();
  if (SHOWCASE || !S.started) return;
  const k = warmKey(), w = WARMTH[k] || (WARMTH[k] = {});
  w.temp = S.temp; w.at = performance.now(); w.min = storyMin();
}
function startEngine() {
  if (S.tip || rollOn()) return;   // (not while it is rolling over or standing back up)
  if (S.engineOn || S.cranking > 0 || S.finished) return;
  // An electric car has nothing to crank: the key just switches it to ready
  if (CFG.horse && CFG.horse.biped) { S.engineOn = true; S.started = true; sfx('quill'); log('Boom is ready. D ({k:g1}) and {k:throttle} to run, {k:brake} to slow down, hold {k:h} to curl into a ball.', 'ok'); return; }
  if (CFG.horse) { S.engineOn = true; S.started = true; sfx('neigh'); log('Ready to go. D ({k:g1}) and {k:throttle} to urge it on; {k:brake} reins back.', 'ok'); return; }
  if (CFG.electric) { S.engineOn = true; S.started = true; S.rpm = rpmInGear(S.gear || 1) * (S.gear ? 1 : 0); sfx('ding'); log('Ready.', 'ok'); return; }
  if (S.dead) { sfx('starter'); log('It turns over, but nothing. The engine is finished.', 'bad'); return; }
  if (CFG.auto && S.gear !== 0) { log('Put it in N ({k:neutral}) first: an automatic only starts in park or neutral.', 'warn'); return; }
  // In gear with the clutch out, the starter only turns the wheels, and the engine rarely catches
  S.crankLimp = S.gear !== 0 && S.clutch < 0.8;
  S.crankCatch = !S.crankLimp || Math.random() < 0.1;
  S.cranking = crankTime(); S.started = true; if (!eslOn()) sfx('starter');   // (the modeled voice clicks its own solenoid)
  log(S.crankLimp ? 'Starter turns the wheels. Clutch in or neutral to start.' : 'Cranking…');
}
function grind(msg) { S.grinds++; log(msg, 'bad'); sfx('grind'); }
// Speed the current revs would match in gear g, and the truck is pulled half way there (clamped)
function lurch(g) {
  const ratio = g === -1 ? CFG.ratios.R : CFG.ratios[g];
  const dir = g === -1 ? -1 : 1;
  if (dir * S.v < -0.8) return;   // a gear against the way the car is rolling is handled as abuse in physics, not a lurch
  const vMatch = dir * S.rpm * 2 * Math.PI / 60 * CFG.r / (ratio * CFG.fd);
  const dv = clamp((vMatch - S.v) * 0.5, -3, 3);
  if (Math.abs(dv) < 0.2) return;
  S.lurchRate = dv / 0.6; S.lurchRem = 0.6;   // the drivetrain takes up the load over about 0.6 s
}
// Engine rpm that the current road speed would give in gear g
// Whether gear g turns the same way the car is rolling (or the car is near enough stopped): reverse wants the car
// still or going backwards, a forward gear still or going forwards
const rollsWith = g => g === -1 ? S.v <= 0.8 : S.v >= -0.8;
function rpmInGear(g) {
  const ratio = g === -1 ? CFG.ratios.R : CFG.ratios[g];
  return Math.abs(S.v) / CFG.r * ratio * CFG.fd * 60 / (2 * Math.PI);
}
// The highest forward gear (an automatic, CVT, EV or horse has just D)
function topGear() { return CFG.auto || CFG.electric ? 1 : Object.keys(CFG.ratios).filter(k => +k > 0).length; }
// Q and E: one gear down or up on any transmission (R, N, 1, 2 ... top; an automatic R, N, D). The H gate still needs the
// clutch, as with the number keys. After a missed gear it steps from the gear the lever came out of, so pressing the
// same key again (with the clutch in this time) tries that gear again.
function shiftStep(d) {
  if (S.tip || S.finished || rollOn()) return;
  const cur = S.gear === 0 && S.grinding ? (S.grindFrom ?? S.grindG - d) : S.gear;
  // (with automatic shifting the forward gears are one D: down from any of them is neutral)
  const g = clamp(boxOn() && cur > 0 ? (d < 0 ? 0 : cur) : cur + d, -1, topGear());
  if (g === S.gear && !S.grinding) return;
  if (g === -1 && CFG.noReverse) return;
  shift(g);
}
function shift(g) {
  if (S.tip || rollOn()) return;
  if (S.finished || (S.gear === g && !S.grinding)) return;
  if (g === -1 && CFG.noReverse) { log('No reverse on this one. Get off and push.', 'warn'); return; }
  // A sequential box goes one click at a time: asking for a gear further away (or one it hasn't got) takes the next gear
  // that way instead
  if (CFG.sequential && g >= 0) {
    g = S.gear + Math.sign(Math.min(g, topGear()) - S.gear);   // (from reverse, that is neutral)
    if (g === S.gear) return;
  }
  // The ATC's foot shifter: one gear at a time, the automatic clutch opening for the shift, so it never grinds
  if (CFG.autoClutch) {
    if (g > 0 && !CFG.ratios[g]) return;
    if (g === -1 && S.v > 1) { log('Stop first for reverse.', 'warn'); return; }
    S.gear = g; S.grinding = false; S.lurchG = 0; S.shiftT = CFG.shiftTime || 0.25; sfx('clunk'); log(g === 0 ? 'Neutral.' : 'Gear ' + g + '.'); return;
  }
  // The EV1's selector: drive, neutral or reverse, no clutch and nothing to grind. Reverse spins the motor backwards,
  // so it is refused while rolling forward (and drive while rolling back), as the real car's controller does.
  if (CFG.electric || CFG.auto) {
    if (g > 1) return;
    if ((g === -1 && S.v > 1) || (g === 1 && S.v < -1)) { log('Stop first: the motor will not reverse while rolling.', 'warn'); return; }
    S.gear = g; S.grinding = false; S.lurchG = 0; S.agear = 1; S.shiftT = 0; sfx('clunk'); log(g === 0 ? 'Neutral.' : g === -1 ? 'Reverse.' : 'Drive.'); return;
  }
  if (footOn()) { footShift(g); return; }   // (the auto clutch works the pedal: 085)
  if (g > 0 && !CFG.ratios[g]) { grind('No gear ' + g + ' in this car.'); return; }
  if (g === 0) { S.gear = 0; S.grinding = false; S.lurchG = 0; sfx('clunk'); log('In neutral.'); return; }
  if (S.clutch >= 0.8) { S.gear = g; S.grinding = false; S.lurchG = g; sfx('clunk'); log(g === -1 ? 'In reverse.' : 'In gear ' + g + '.'); return; }
  // Clutch not fully in: the dogs only mesh if engine speed happens to match the gear, so most tries miss.
  // Reverse while rolling forward (or a forward gear while rolling back) never matches: the shafts turn opposite ways.
  if (!rollsWith(g)) { S.grindFrom = S.grinding ? S.grindFrom : S.gear; S.gear = 0; S.grinding = true; S.grindG = g; grind(g === -1 ? 'Reverse while rolling forward. Stop first.' : 'A forward gear while rolling back. Stop first.'); return; }
  // Revs within 150 rpm of the wheel speed in the new gear: the dogs always mesh. Otherwise it is a gamble.
  const dRpm = Math.abs(S.rpm - rpmInGear(g));
  const sync = Math.exp(-((dRpm / 250) ** 2));
  if (dRpm < 150 || Math.random() < 0.08 + 0.4 * sync) { S.gear = g; S.grinding = false; S.lurchG = g; sfx('clunk'); log('In gear ' + g + '.'); return; }
  S.grindFrom = S.grinding ? S.grindFrom : S.gear; S.gear = 0; S.grinding = true; S.grindG = g;
  grind('Missed the gear. Grinding until the clutch is in or you select neutral.');
}
// The transfer case (a car with CFG.lowRange): low range multiplies every gear. Like the real thing it only shifts nearly
// stopped, or with the clutch in at a crawl. The final drive carries it, so everything that reads CFG.fd follows; physics
// squares it up at each drive's start, since a new drive starts in high.
function lowRangeKey() {
  if (CFG.autoClutch) {   // (a Honda Trail's sub-transmission lever, under the cases: stopped, in any gear)
    if (Math.abs(S.v) > 1.2) { log('Stop first: the range lever is down by the footpeg.', 'warn'); return; }
    S.low = !S.low; sfx('clunk'); log(S.low ? `Low range: ${CFG.lowRange}:1 through every gear. Press {k:h} again for high.` : 'High range.', 'ok'); return;
  }
  if (Math.abs(S.v) > 4.5 || (S.gear !== 0 && S.clutch < 0.7)) { log('Slow down and clutch in to shift the transfer case.', 'warn'); return; }
  S.low = !S.low; sfx('clunk'); log(S.low ? `Low range: ${CFG.lowRange}:1 through every gear. Press {k:h} again for high.` : 'High range.', 'ok');
}
function lowRangeStep() {
  if (CFG.lowOn !== !!S.low) { CFG.fd *= S.low ? CFG.lowRange : 1 / CFG.lowRange; CFG.lowOn = !!S.low; }
  // A part-time transfer case (Bill's truck): rear drive in 2H, the front axle locked in too in 4H and 4L, split 50/50.
  // Squared up every step, so a new drive (which starts in 2H) puts it back to rear drive.
  if (CFG.partTime) { CFG.drive = S.fwd ? 'awd' : 'rear'; CFG.awdFront = 0.5; }
}
// The part-time transfer case's lever, one press at a time: 2H -> 4H -> 4L -> 2H. Into or out of 4H on the move below
// about 25 mph; anything to do with low range only nearly stopped or with the clutch in, as lowRangeKey
function transferKey() {
  if (!S.fwd) {
    if (Math.abs(S.v) > 11) { log('Slow below 25 mph to lock in four-wheel drive.', 'warn'); return; }
    S.fwd = true; sfx('clunk'); log('4H: four-wheel drive, the front axle locked in with the rear. Press {k:h} again for low range.', 'ok');
  } else if (!S.low) {
    if (Math.abs(S.v) > 4.5 || (S.gear !== 0 && S.clutch < 0.7)) { log('Slow down and clutch in to shift into low range.', 'warn'); return; }
    S.low = true; sfx('clunk'); log(`4L: low range, ${CFG.lowRange}:1 through every gear, all four wheels driven. Press {k:h} again for 2H.`, 'ok');
  } else {
    if (Math.abs(S.v) > 4.5 || (S.gear !== 0 && S.clutch < 0.7)) { log('Slow down and clutch in to shift out of low range.', 'warn'); return; }
    S.low = false; S.fwd = false; sfx('clunk'); log('2H: rear-wheel drive.', 'ok');
  }
}
function gearRatio() {
  if (S.gear === 0) return 0;
  if (CFG.cvt && S.gear === 1) return (S.cvtR || CFG.cvt.lo) * CFG.fd;   // a CVT: whatever ratio the belt is at
  if (CFG.auto && S.gear === 1) return CFG.ratios[S.agear || 1] * CFG.fd;
  const base = S.gear === -1 ? -CFG.ratios.R : CFG.ratios[S.gear];
  return base * CFG.fd;
}
// Turbo torque. A factory turbo is built into the curve, so while its boost lags the engine makes less of it;
// a bolt-on turbo kit adds up to 45% on top of a naturally aspirated curve.
// Boost as a fraction of full: whichever of the turbo and supercharger is giving more
const boostNow = () => Math.max(S.boost || 0, S.sc || 0);
function turboMul(thr = S.thr, rpm = S.rpm) {
  const b = boostNow();
  if (CFG.stockTurbo) return stockTurboMul(thr, rpm, b);   // (082)
  if (CFG.stockSC) return 1;   // (a factory supercharger's boost is in the curve: it is there with the revs)
  return (CFG.turbo || CFG.sc) ? 1 + (CFG.boostGain || 0.45) * b : 1;
}
// Variable valve timing (CFG.cam). VTEC ('vtec') runs on a mild low-speed cam until the switch point, then with
// the revs up, the throttle open and the car moving it jumps onto the wild high-speed cam: the engine note hardens
// and the torque, which had been sagging toward the switch on the small cam, comes back with a kick. The published
// torque figures are the high cam's. Continuous cam phasing ('vvt': Nissan's NVCS, the LT1 and LT2) has no switch;
// it just fills in the low and middle revs.
function camStep(dt) {
  const cam = CFG.cam;
  if (!cam || cam.kind !== 'vtec' || !S.engineOn) { S.vtec = false; S.camK = 0; return; }
  // On above the switch point under load, off again 200 rpm lower (or off the throttle), so it doesn't chatter
  if (!S.vtec && S.rpm > cam.rpm && S.thr > 0.4 && Math.abs(S.v) > 2.2) S.vtec = true;
  else if (S.vtec && (S.rpm < cam.rpm - 200 || S.thr < 0.25)) S.vtec = false;
  // The spool valve moves the rocker pins in a few hundredths of a second
  S.camK = (S.camK || 0) + ((S.vtec ? 1 : 0) - (S.camK || 0)) * Math.min(1, dt / 0.04);
}
function camMul(rpm) {
  const cam = CFG.cam;
  if (!cam) return 1;
  if (cam.kind === 'vvt') {
    const x = (rpm - 1200) / Math.max(800, CFG.tqPeak - 1200);
    return 1 + (x > 0 && x < 1.3 ? 0.07 * Math.sin(Math.PI * x / 1.3) : 0);
  }
  // The small cam runs out of breath toward the switch point and beyond it
  // (an engine whose published torque peak comes before the switch makes it on the small cam: it sags only after that)
  const lo = CFG.tqPeak < cam.rpm ? CFG.tqPeak : cam.rpm - 2500, t = clamp((rpm - lo) / (cam.rpm + 500 - lo), 0, 1), small = 1 - (1 - cam.low) * t * t * (3 - 2 * t);
  const k = S.camK || 0;
  return small + (1 - small) * k;
}
// The Insight's IMA hybrid (CFG.hybrid): a thin electric motor on the crankshaft, fed by a small battery (S.soc, 0 to 1).
// Assist: past 70% throttle (and above 30% charge) it adds up to motorNm (held to kW of power) through the clutch. Regen: off the throttle on
// the overrun it charges the battery and drags a little harder; on the brakes it charges too (the friction brakes still
// do the stopping). Light cruising tops the battery up to 60%.
// Auto stop, as on the real manual Insight: once the car has been above 6 mph since its engine last started, warm, with
// charge to spare and off the throttle, the engine switches off as you brake below 19 mph with the clutch in (or coast there for 1.5 s), or after a
// second stopped in neutral with the clutch out. It restarts at once on the motor (no starter, a short flare of revs)
// when you press the throttle, press the clutch from neutral, select a gear, or let the clutch up in gear (so pulling
// away just works). The lights and fans draw on the battery while it rests, and it restarts itself if the charge runs low.
function hybridStep(dt) {
  const hy = CFG.hybrid;
  if (!CFG.electric) S.ima = 0;
  if (!hy) return;
  const clutchIn = S.clutch > 0.8;
  // A press of the pedal from up, caught early in its travel (the switch is near the top of the pedal)
  const tapped = S.clutch > 0.3 && S.cluUp;
  S.cluUp = S.clutch < 0.15 || (S.cluUp && S.clutch <= 0.3);
  if (S.imaKick > 0) { S.imaKick -= dt; S.ima = 0.5; }   // the motor spinning the engine back up: shown on the assist bar
  if (S.engineOn && Math.abs(S.v) > 2.7) S.isArm = true;
  const restart = why => {
    S.autoStop = false; S.engineOn = true; S.rpm = CFG.idle + 250; S.stopT = 0; S.isArm = false; S.imaKick = 0.3;
    S.soc = Math.max(0, S.soc - 4000 / hy.cap);   // a quick spin on the motor costs a little charge
    if (why) log(why);
  };
  if (S.autoStop) {
    S.soc = Math.max(0, S.soc - 400 * dt / hy.cap);   // lights, fans and the radio
    if (S.engineOn || S.dead || S.cranking > 0) S.autoStop = false;
    else if (S.thr > 0.05 || (tapped && S.gear === 0) || (S.gear !== 0 && S.gear !== S.stopGear) || (S.gear !== 0 && S.clutch < 0.8)) restart();
    else if (S.soc < 0.18) restart('Battery low: the engine restarts to charge it.');
    else if (S.gear === 0) S.stopGear = 0;
    return;
  }
  const ok = S.engineOn && S.isArm && !S.dead && S.cranking <= 0 && S.thr < 0.05 && S.soc > 0.25 && S.temp > 60 && S.gear !== -1;
  const coasting = ok && clutchIn && S.v > -0.3 && S.v < 8.5 && (S.brake > 0.05 || S.ax < 0.05);   // slowing below 19 mph, clutch in
  const parked = ok && Math.abs(S.v) < 0.3 && S.gear === 0 && !clutchIn;
  if (coasting || parked) {
    S.stopT = (S.stopT || 0) + dt;
    // On the brakes it rests almost at once; coasting with the clutch in it waits 1.5 s, so a slow gear change never stops it
    if (S.stopT > (parked ? 1 : S.brake > 0.05 ? 0.2 : 1.5)) {
      S.autoStop = true; S.engineOn = false; S.stopT = 0; S.stopGear = S.gear;
      if (!S.autoStopTold) { S.autoStopTold = true; log('Auto stop: the engine rests. Pull away as normal, or press the gas: it restarts on the motor.'); }
    }
  } else S.stopT = 0;
  if (S.brake > 0.1 && Math.abs(S.v) > 2 && S.soc < 0.8) S.soc = Math.min(0.8, S.soc + 0.7 * hy.kW * 1000 * S.brake * dt / hy.cap);
}
// The motor's torque at the crank right now: positive assisting, negative charging. e is how far the clutch is engaged.
function imaTorque(dt, e) {
  const hy = CFG.hybrid;
  if (!hy || !S.engineOn) return 0;
  const w = Math.max(S.rpm, 800) * Math.PI / 30, Tmax = Math.min(hy.motorNm, hy.kW * 1000 / w);
  let Tm = 0;
  // Assist only when you really ask for it (past 70% throttle: cruising here takes about half), and the battery
  // management keeps some charge back for it and for auto stop: no assist below 30%, and light cruising tops it up to 60%
  if (S.thr > 0.7 && S.soc > 0.3 && S.rpm > 1000 && S.rpm < CFG.redline - 300 && e > 0.5) Tm = Tmax * clamp((S.thr - 0.7) / 0.25, 0, 1);
  else if (S.thr < 0.05 && S.rpm > idleRpm() + 300 && Math.abs(S.v) > 3 && e > 0.5 && S.soc < 0.8) Tm = -0.6 * Tmax;
  else if (S.thr >= 0.05 && S.thr <= 0.7 && S.soc < 0.6 && S.rpm > 1300 && e > 0.5) Tm = -0.15 * Tmax;
  S.soc = clamp(S.soc - Tm * w * dt / hy.cap * (Tm > 0 ? 1 : 0.7), 0, 1);   // charging is 70% efficient
  S.ima = S.imaKick > 0 ? 0.5 : Tm / hy.motorNm;
  return Tm;
}
// Electric drive (CFG.electric, the EV1). Full torque from standstill to 7,000 rpm, then constant power, cut by the
// governor at 80 mph (CFG.redline). Off the throttle the motor regenerates gently (a light drag, like lifting in a
// low gear); on the brakes it regenerates harder, and both charge the battery (S.soc). A flat battery means no power.
// The horse (CFG.horse) as the drivetrain's "motor": urged on (throttle) it speeds up hard at first, easing as it nears the
// pace it can hold (vTop galloping, only its trot when blown), within its power (kW); let go, it keeps that pace (S.pace)
// until reined back (S), and holds whatever pace it is reined back to; in reverse it backs up at a slow walk. Galloping above a trot uses up its stamina (S.soc: about
// H.stamina seconds of flat-out galloping), which comes back at a walk or standing
function horseTorque(dt) {
  const H = CFG.horse, v = S.v, sp = Math.abs(v), m = CFG.mass;
  if (S.soc < 0.12 && !S.blown) { S.blown = true; log(H.biped ? 'Boom is out of breath: he can only jog until he gets it back.' : 'Your horse is blown: it will only trot until it gets its wind back.', 'warn'); }
  if (S.soc > 0.35) S.blown = false;   // it needs a fair breather before it will gallop again
  const blown = S.blown;
  if (S.ball) {   // Boom curled in a ball: no running, just rolling (physics rolls it with gravity), and he gets his breath back
    S.pace = sp; S.soc = clamp(S.soc + 0.02 * dt, 0, 1); S.ima = 0; S.tcs = false;
    return 0;
  }
  let F = 0;
  if (S.gear === -1) F = S.thr > 0.05 ? -m * 1.2 * clamp(1 - sp / 1.4, 0, 1) * S.thr : 0;   // backing up
  else if (S.gear > 0) {
    const vMax = blown ? H.trot : H.vTop, cap = Math.min(m * H.accel, H.kW * 1000 / Math.max(sp, 1.5));
    if (S.thr > 0.05) {   // urged on: it speeds up, and the pace it holds follows
      F = Math.min(m * H.accel * clamp(1 - (sp / vMax) ** 2, -1, 1), H.kW * 1000 / Math.max(sp, 1.5)) * S.thr;
      S.pace = sp;
    } else {
      // Left alone it keeps the pace it was at (S.pace), pulling just hard enough against the drag; reined back (S) the
      // pace comes down with the speed, so it holds whatever it slows to. Blown, it drops to a trot
      if (S.pace == null || S.brake > 0.05) S.pace = sp;
      S.pace = Math.min(S.pace, vMax);
      const drag = m * (0.15 + 0.00035 * (CFG.dragMul || 1) * sp * sp + (onDirt() ? (CFG.dirtDrag ?? 1.2) : 0));
      F = S.pace > 0.3 ? clamp(drag + m * 4 * (S.pace - sp), -m * 1.5, cap) : 0;
    }
  } else S.pace = 0;
  F *= F > 0 ? 0.55 + 0.45 * S.health / 100 : 1;   // a worn-out horse has less in it
  const run = clamp((sp - H.trot) / (H.vTop - H.trot), 0, 1);
  if (run > 0 && CFG.overclockWear) damageEngine(CFG.overclockWear * run * dt);   // steroids take their toll at a gallop
  S.soc = clamp(S.soc + (run > 0 ? -run / H.stamina : sp < 2.5 ? 0.045 : 0.012) * dt, 0, 1);
  S.ima = 0; S.tcs = false;
  // The drivetrain multiplies this by the gear ratio, which is negative in reverse, so divide by the signed ratio:
  // F comes out at the hooves as it is, backward or forward
  const gr = gearRatio();
  return Math.abs(gr) < 0.01 ? 0 : F * CFG.r / (0.95 * gr);
}
function evTorque(dt) {
  if (CFG.horse) return horseTorque(dt);
  const B = CFG.battery, w = Math.max(S.rpm, 300) * Math.PI / 30;
  const avail = S.soc > 0 ? 1 : 0, base = CFG.tqPeak || 7000;
  const shape = S.rpm <= base ? 1 : base / S.rpm, gov = 1 - clamp((S.rpm - (CFG.redline - 250)) / 250, 0, 1);
  let T = CFG.peakTq * (CFG.tqMul || 1) * (0.55 + 0.45 * S.health / 100) * S.thr * shape * gov * avail;
  if (S.gear === -1) T *= 0.5 * (1 - clamp((-S.v - 5) / 2, 0, 1));   // reverse is gentle and held to about 12 mph
  // Traction control, as the real car had: when the driven wheels start to spin, the controller trims the torque
  const slip = Math.abs(S.ww) - Math.abs(S.v);
  // The slip the driven tires need to grip fully: the weight on the driven wheels (all of it on an all-wheel-drive car)
  const share = CFG.drive === 'awd' ? 1 : CFG.drive === 'front' ? CFG.b / CFG.wb : CFG.a / CFG.wb;
  const grip = CFG.muR * CFG.mass * 9.81 * share / CFG.Ks + 0.4;
  S.tcs = T > 0 && slip > grip;
  if (S.tcs) T *= clamp(1 - (slip - grip) / 1.0, 0.15, 1);
  if (S.thr < 0.05 && Math.abs(S.v) > 2) T = -B.regenNm * (0.35 + 0.65 * S.brake) * Math.sign(S.v * gearRatio());
  S.ima = T * w / (CFG.peakTq * base * Math.PI / 30);   // power as a share of the stock motor's full power (1 = full)
  // An overclocked motor wears while it works: the harder the throttle, the faster
  if (T > 0 && CFG.overclockWear) damageEngine(CFG.overclockWear * S.thr * dt);
  const was = S.soc;
  S.soc = clamp(S.soc - T * w * dt / (B.kWh * 3.6e6) * (T > 0 ? 1 / 0.9 : 0.7), 0, 1);
  S.kwhUsed = (S.kwhUsed || 0) + (was - S.soc) * B.kWh;   // energy this drive, regen taken off (the extended stats, 253)
  if (S.soc <= 0 && !S.flatTold) { S.flatTold = true; log('Battery flat. The car coasts to a stop.', 'bad'); }
  return T;
}
// Fuel. The engine burns fuel for the power it delivers plus its own friction and pumping (which is all it burns at
// idle), at a thermal efficiency for its kind: about 28% for a fuel-injected gas engine, 24% carbureted, 36% for a
// diesel (or its own eff, like the Insight's lean-burn three). Near full throttle a gas engine runs rich (20% more).
// Off the throttle above idle an injected engine or a diesel cuts its fuel completely (the wheels or the flywheel turn
// it); a carb keeps feeding its idle circuit. S.fuel is what is left in the tank (liters, full at the start of every
// drive), S.fuelUsed what this drive has burned, S.fuelRate the flow right now in liters an hour. An empty tank stops it.
function fuelStep(dt) {
  S.fuelRate = 0;
  S.odo = (S.odo || 0) + Math.abs(S.v) * dt;   // distance this drive, for the average economy
  popupStep(dt);
  if (!S.engineOn || CFG.electric) return;
  const w = S.rpm * Math.PI / 30, carb = CFG.fuel === 'carb';
  const eff = CFG.eff || (CFG.diesel ? 0.36 : carb ? 0.24 : 0.28);
  const Tf = 0.1 * CFG.peakTq * (0.7 + 0.6 * S.rpm / CFG.redline);   // friction and pumping torque
  const cut = S.thr < 0.05 && S.rpm > idleRpm() + 300 && !carb;
  if (cut) return;
  const coast = carb && S.thr < 0.05 && S.rpm > idleRpm() + 300;   // a carb on the overrun: just the idle circuit
  const load = coast ? 0 : Math.max(0, S.engT) + (S.engT ? 0 : Tf * 1.5 * S.thr);   // revving it out of gear costs a little too
  const P = (load + (coast ? 0.1 * CFG.peakTq * 0.7 * CFG.idle / S.rpm : Tf)) * w;
  const rich = !CFG.diesel && S.thr > 0.85 ? 1.2 : 1;
  const liters = P / (eff * (CFG.diesel ? 42.6e6 : 43e6)) * rich / (CFG.diesel ? 0.835 : 0.745) * dt;
  S.fuelRate = liters / dt * 3600;
  S.fuel -= liters; S.fuelUsed += liters;
  if (S.fuel <= 0) {
    S.fuel = 0; S.engineOn = false; S.autoStop = false; S.cut = false;
    if (!S.fuelOutTold) { S.fuelOutTold = true; log('Out of fuel! The engine coughs and dies.', 'bad'); sfx('stall'); }
  }
}
const fuelFrac = () => CFG.electric ? S.soc : clamp(S.fuel / (CFG.tank || 50), 0, 1);
// The engine's torque at the crank right now, before the clutch or converter: tune, health, heat, boost, throttle, the
// curve and cams, lugging, valve float (over), and the limiter (no fuel at all by 50 rpm over redline)
function engTorque(thrEff, over) {
  return nosTorque() + CFG.peakTq * (CFG.tqMul || 1) * (0.55 + 0.45 * S.health / 100) * (S.heatMul || 1) * turboMul() * thrEff * torqueCurve(S.rpm) * camMul(S.rpm)
    * (1 - 0.6 * (S.lugW || 0)) * over * (1 - clamp((S.rpm - (CFG.redline - 150)) / 200, 0, 1));
}
// The revs the nitrous arms at: 3,000, or a little over half the redline on a slow-revving engine (a diesel)
const nosArm = () => Math.min(3000, CFG.redline * 0.55);
// Nitrous: while it sprays, its shot in hp on top (torque = hp x 7121 / rpm, held flat below the arming revs), cut by the limiter
function nosTorque() {
  if (!S.nos) return 0;
  return CFG.nosHp * 7121 / Math.max(S.rpm, nosArm()) * (1 - clamp((S.rpm - (CFG.redline - 150)) / 200, 0, 1));
}
// Whether the nitrous is spraying this moment, and the bottle running down. It needs the button (X), the throttle
// pinned, the arming revs (3,000 on most engines) and a gear (the kit's arming switches). A shot more than half the engine's own power
// makes it detonate: the engine loses health while it sprays, more the bigger the shot is for it.
// The Roadster's compressed-air package (CFG.thrusters: N of thrust, secs of tank at full thrust, hop: the take-off
// speed in m/s). Holding X fires the thrusters: a push along the car whatever the tires are doing (backward in reverse),
// drawing down the air tank (S.airTank, 0 to 1). H fires the hop: a blast under the car that throws it about 2 m up,
// for 15% of the tank. Off the button, a compressor tops the tank up (full again in about half a minute).
// The speedway's walls: the outer wall (with its catch fence) and the inner wall at the edge of the apron. A car that
// reaches one is put back against it, the part of its speed going into the wall is taken away (it bounces off a little,
// 25%), it scrapes along losing speed, its spin is damped, and a real hit thumps and dents a career car's body.
function ovalWalls(dt) {
  if (S.hz > 1.2 && CFG.thrusters) return;   // a flying Roadster clears them
  const half = 0.95, w = ovalO(S.x, S.y);
  let nx, ny, over;   // the way into the wall, and how far in
  if (w.o <= 0) { over = OV_INNER + half - w.o; nx = -w.nx; ny = -w.ny; }
  else if (!OVAL_GATE) { over = w.o - (OV_OUTER - half); nx = w.nx; ny = w.ny; }
  else {
    // In the open world the outer wall and the stands behind it are one solid band (to each stand's back wall), open only
    // at the gate, whose cut is walled on both sides; a car is put back out of whichever face is nearest
    const lo = OV_OUTER - half;
    if (w.o <= lo) return;
    const hi = ovalBack(ovalS(S.x, S.y)) + half, gh = OVG.half - half;
    const gd = S.y > 200 && Math.abs(S.x - OVG.x) < 30 ? Math.abs(S.x - OVG.x) : 1e9;
    if (gd < gh) return;   // in the cut
    const inStands = w.o < hi, side = gd < gh + 3 && w.o < 112;
    if (!inStands && !side) return;
    const dIn = inStands ? w.o - lo : 1e9, dOut = inStands ? hi - w.o : 1e9, dSide = side ? gd - gh : 1e9;
    if (dSide <= dIn && dSide <= dOut) { over = dSide; nx = Math.sign(S.x - OVG.x); ny = 0; }
    else if (dIn <= dOut) { over = dIn; nx = w.nx; ny = w.ny; }
    else { over = dOut; nx = -w.nx; ny = -w.ny; }
  }
  if (over <= 0) return;
  S.x -= nx * over; S.y -= ny * over;
  const c = Math.cos(S.h), sn = Math.sin(S.h);
  let vx = S.v * c - S.vy * sn, vy = S.v * sn + S.vy * c;
  const vn = vx * nx + vy * ny;
  if (vn > 0) {
    vx -= 1.25 * vn * nx; vy -= 1.25 * vn * ny;
    if (vn > 2) { sfx('clunk'); damageBody(vn * 0.35, -nx, -ny, vn, 'wall'); S.r *= 0.6; if (vn > 6) log('Into the wall!', 'bad'); }
  }
  const k = 1 - Math.min(0.5, 0.9 * dt);   // the scrape
  vx *= k; vy *= k;
  S.v = vx * c + vy * sn; S.vy = -vx * sn + vy * c; S.ww = S.v;
}
// Old Notch Road's guard rails: galvanized W-beam rails on wooden posts, 0.75 m past the pavement's edge, along the outside
// of every bend tighter than about 85 m and wherever the ground falls away beside the road instead of rising (more than
// 3.2 m down 8 m past the edge). Each 2 m of road says whether it has a rail on either side; runs are stretched 16 m past where they
// are needed, short gaps are filled and short runs dropped, as a highway crew would. How they look on WebGL is in 182. They are solid: a car reaching one is
// put back on the road, losing the speed going into it (see notchRailStep), with a clang and a dent in a career car.
let NOTCH_RAILS = null;
const RAIL_GAP = 0.75;
function notchRails() {
  if (NOTCH_RAILS) return NOTCH_RAILS;
  const L = ROUTE_LEN, n = Math.floor(L / 2) + 1, W = CFG.RW, raw = [new Uint8Array(n), new Uint8Array(n)];   // [the - side, the + side]
  const head = u => { const p = pointAt(clamp(u, 0, L)); return Math.atan2(p.dy, p.dx); };
  for (let i = 0; i < n; i++) {
    const u = i * 2;
    let dh = head(u + 12) - head(u - 12); dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    if (Math.abs(dh / 24) > 1 / 85) raw[dh > 0 ? 0 : 1][i] = 1;   // the outside of a bend (bending toward + puts the outside on -)
    const c = roadside(u, 0), z = elev(c.x, c.y);
    for (const sd of [0, 1]) { const q = roadside(u, (sd ? 1 : -1) * (W + 8 + NOTCH_LEVEL - 1.2)); if (elev(q.x, q.y) < z - 3.2) raw[sd][i] = 1; }
  }
  const on = [new Uint8Array(n), new Uint8Array(n)], pieces = [];
  for (const sd of [0, 1]) {
    const a = raw[sd], b = on[sd];
    for (let i = 0; i < n; i++) if (a[i]) for (let j = Math.max(0, i - 8); j <= Math.min(n - 1, i + 8); j++) b[j] = 1;   // stretched past the need
    for (let i = 0; i < n; i++) if (!b[i]) { let j = i; while (j < n && !b[j]) j++; if (i > 0 && j < n && j - i < 12) b.fill(1, i, j); i = j; }   // short gaps filled
    for (let i = 0; i < n; i++) if (b[i]) { let j = i; while (j < n && b[j]) j++; if (j - i < 10) b.fill(0, i, j); i = j; }   // short runs dropped
    for (let i = 0; i < n; i++) if (i * 2 < 30 || i * 2 > L - 30) b[i] = 0;   // (none by the barricades at the ends)
    const sg = sd ? 1 : -1;
    for (let i = 0; i < n; i++) if (b[i]) {   // the rail in 4 m pieces
      let j = i; while (j < n && b[j]) j++;
      for (let u = i * 2; u + 4 <= (j - 1) * 2 + 2; u += 4) { const q = roadside(u + 2, sg * (W + RAIL_GAP)); pieces.push({x: q.x, y: q.y, hx: q.dx, hy: q.dy, o: sg, u}); }
      i = j;
    }
  }
  return (NOTCH_RAILS = {on, pieces});
}
// A car against a guard rail: pushed back to the rail's face, the speed going into it taken away (a little bounce), a
// scrape along it; a hard hit clangs, spins the car less and dents a career car. Only within 1.6 m of the rail's line, so
// a car that went round the end of a rail can drive back in. Also tells you when you reach either end of the road.
function notchRailStep(dt) {
  const L = ROUTE_LEN, u = nearestArc(S.x, S.y);
  if (u > L - 70 && !S.endTold && !LOC) { S.endTold = true; log('The end of Old Notch Road. Turn around and drive it back, or press Backspace to leave.'); }
  if (S.hz > 1.2) return;   // (flying over it)
  const R = notchRails(), p = pointAt(u), rx = -p.dy, ry = p.dx, lat = (S.x - p.x) * rx + (S.y - p.y) * ry, sd = lat > 0 ? 1 : 0;
  if (!R.on[sd][Math.round(u / 2)]) return;
  const over = Math.abs(lat) - (CFG.RW + RAIL_GAP - 0.9);
  if (over <= 0 || over > 1.6) return;
  const nx = rx * (lat > 0 ? 1 : -1), ny = ry * (lat > 0 ? 1 : -1);   // the way into the rail
  S.x -= nx * over; S.y -= ny * over;
  const c = Math.cos(S.h), sn = Math.sin(S.h);
  let vx = S.v * c - S.vy * sn, vy = S.v * sn + S.vy * c;
  const vn = vx * nx + vy * ny;
  if (vn > 0) {
    vx -= 1.2 * vn * nx; vy -= 1.2 * vn * ny;
    if (vn > 1.5) { sfx('clunk'); damageBody(vn * 0.35, -nx, -ny, vn, 'rail'); S.r *= 0.6; if (vn > 5) log('Into the guard rail!', 'bad'); }
  }
  const k = 1 - Math.min(0.5, 0.8 * dt);   // the scrape
  vx *= k; vy *= k;
  S.v = vx * c + vy * sn; S.vy = -vx * sn + vy * c; S.ww = S.v;
}
// The rails and the two "road closed" barricades, as items in the far-to-near sort (boxes, so they also go on the
// graphics chip through glcItem). Rail pieces are drawn within 170 m (110 on Low graphics)
function addNotchItems(items, dist) {
  const R = notchRails(), reach = LOWG() ? 110 : 170, c = Math.cos(CAMYAW), s = Math.sin(CAMYAW);
  if (!glsOn()) for (const q of R.pieces) {   // (on WebGL they are baked with the trees: 182)
    const dx = q.x - CAMX, dy = q.y - CAMY;
    if (Math.abs(dx) > reach || Math.abs(dy) > reach || dx * c + dy * s < -6) continue;
    const d = Math.hypot(dx, dy);
    if (d > reach || !GLC.on && d > 40 && hiddenByTerrain(q.x, q.y)) continue;
    glcItem(items, d, q.x, q.y, () => {
      drawBox(q, -2.04, 2.04, -0.05, 0.05, 0.47, 0.77, '#7d8d9b', '#9dadba', '#6b7985', null);   // the beam
      for (const pu of [-1, 1]) drawBox(q, pu - 0.08, pu + 0.08, q.o * 0.13 - 0.08, q.o * 0.13 + 0.08, 0, 0.8, '#8a5230', '#a06a42', '#74442a', null);   // the posts, behind it
    });
  }
  for (const u of LOC ? [] : [5, ROUTE_LEN - 5]) {   // ROAD CLOSED (none in the open world, where both ends lead on): a striped board on two legs across the road at each end
    const q = roadside(u, 0), d = dist(q.x, q.y);
    if (d > 300) continue;
    const cp = {x: q.x, y: q.y, hx: q.dx, hy: q.dy}, W = CFG.RW + 0.6;
    glcItem(items, d, q.x, q.y, () => {
      for (const v of [-W + 0.4, W - 0.4]) drawBox(cp, -0.06, 0.06, v - 0.06, v + 0.06, 0, 1.2, '#d8d4cc', '#e6e2da', '#c4c0b8', null);
      for (let k = 0; k < 10; k++) { const v0 = -W + k * 2 * W / 10; drawBox(cp, -0.1, -0.06, v0, v0 + 2 * W / 10, 0.75, 1.1, k % 2 ? '#f2f0ea' : '#e2621e', k % 2 ? '#f2f0ea' : '#e2621e', '#9a4a20', null); }
    });
  }
}
function thrusterStep(dt) {
  const T = CFG.thrusters;
  if (S.infAir && T) S.airTank = 1;   // the Test Track's infinite air option: the tank never drops
  S.thrust = !!T && !!KEYS.KeyX && S.airTank > 0 && S.engineOn && !S.finished;
  if (!T) return 0;
  if (!S.thrust) { if (S.hz <= 0.02) S.airTank = Math.min(1, S.airTank + dt * 0.03); return 0; }   // (the compressor only refills it on the ground)
  S.airTank = Math.max(0, S.airTank - dt / T.secs);
  if (S.airTank === 0 && !S.emptyTold) { S.emptyTold = true; log('Air tank empty. The compressor refills it on the ground.', 'warn'); }
  return T.N * (S.gear === -1 ? -1 : 1);
}
function hop() {
  const T = CFG.thrusters;
  if (!T || S.finished || !S.engineOn) return;
  if (S.hz > 0.02) return;
  if (S.airTank < 0.15) { log('Not enough air to hop. The compressor is topping the tank up.', 'warn'); return; }
  S.vz = T.hop; S.hz = 0.03; S.airTank -= 0.15;
  sfx('hop');
  for (const [u, v] of [[1.2, -0.7], [1.2, 0.7], [-1.2, -0.7], [-1.2, 0.7]]) puff(4, [236, 240, 244], 0.45, 0.8, S.v, [u, v, 0.05]);   // the blast under it
}
function nosStep(dt) {
  const want = !!CFG.nosHp && !!KEYS.KeyX && S.engineOn && !S.dead && !(EVT !== null && RX && RX.econ);   // (shut off in the economy rally)
  const ok = want && S.nosLeft > 0 && S.thr > 0.85 && S.rpm > nosArm() && S.gear > 0;
  if (want && !ok && !S.nosTold && S.nosLeft > 0) { S.nosTold = true; log(`Nitrous armed: it sprays at full throttle above ${Math.round(nosArm() / 100) * 100} rpm, in gear.`, 'warn'); }
  S.nos = ok;
  if (!ok) return;
  S.nosLeft = Math.max(0, S.nosLeft - dt / CFG.nosSecs);
  if (S.nosLeft === 0) log('The nitrous bottle is empty.', 'warn');
  const hard = CFG.nosHp / Math.max(CFG.nosBase || 100, 1) - 0.5;
  if (hard > 0) {
    damageEngine(hard * 0.6 * dt);
    if (S.t - (S.nosPingAt ?? -9) > 4) { S.nosPingAt = S.t; log('Detonation! That shot is too big for this engine.', 'bad'); }
  }
}
// The CVT, in drive: no gears, just a belt between two pulleys whose ratio slides between lo and hi. It picks the revs
// it wants from the throttle (a calm 1,500 rpm cruising, up to the power peak floored, the moan CVTs are known for)
// and moves the ratio, at a pulley's pace, to hold the engine there as the speed changes. Pulling away it sits on its
// lowest ratio while its start clutch slips (see the auto branch in physics).
function cvtStep(dt) {
  const C = CFG.cvt;
  if (S.gear !== 1) { S.cvtR = C.lo; return; }
  const peak = Math.min(CFG.hpRpm || CFG.redline * 0.85, CFG.redline - 450);   // never into the limiter
  const want = 1500 + (peak - 1500) * clamp((S.thr - 0.1) / 0.8, 0, 1);
  const shaft = Math.abs(S.v) / CFG.r * CFG.fd * 60 / (2 * Math.PI);   // input revs per unit of belt ratio
  const tgt = shaft > 1 ? clamp(want / shaft, C.hi, C.lo) : C.lo;
  S.cvtR = (S.cvtR || C.lo) + (tgt - (S.cvtR || C.lo)) * Math.min(1, dt * 6);
}
// The automatic's shift logic, in drive. It shifts up early on a light throttle and late on a heavy one, down as the
// revs fall, and kicks down a gear when you floor it with room to rev. A shift takes about a third of a second.
function autoShift(dt) {
  if (S.gear !== 1) { S.agear = 1; S.shiftT = 0; return; }
  S.agear = S.agear || 1;
  if (S.shiftT > 0) { S.shiftT -= dt; return; }
  const n = Object.keys(CFG.ratios).length - 1, red = CFG.redline;
  const at = g => Math.abs(S.v) / CFG.r * CFG.ratios[g] * CFG.fd * 60 / (2 * Math.PI);
  const up = 1900 + ((CFG.dct ? red - 250 : autoUpAt()) - 1900) * clamp((S.thr - 0.15) / 0.75, 0, 1);
  const down = 1100 + 2000 * clamp((S.thr - 0.3) / 0.6, 0, 1);
  if (S.agear < n && at(S.agear) > up && at(S.agear + 1) > 1150) { S.agear++; S.shiftT = CFG.dct ? 0.1 : autoShiftTime(); }
  // (a gear down only if it leaves room below the upshift point, so it never hunts back and forth)
  else if (S.agear > 1 && at(S.agear - 1) < up - 400 && (at(S.agear) < down || (S.thr > 0.9 && at(S.agear) < red * 0.6))) { S.agear--; S.shiftT = CFG.dct ? 0.1 : autoShiftTime(); }
}
// The ZR1X's front e-axle (CFG.eAxle): an electric motor driving the front wheels on its own, from a small battery
// (S.soc). Under throttle it pushes with up to wheelNm at the wheels, held to its kW as speed rises and to what the front
// tires can grip; it needs charge and the engine running. Braking and lifting charge it back up.
function eAxleForce(dt) {
  const X = CFG.eAxle, v = Math.abs(S.v), cap = X.kWh * 3.6e6;
  if (!S.engineOn || S.gear === 0) return 0;
  const grip = CFG.muF * CFG.mass * 9.81 * CFG.b / CFG.wb;   // the front tires' share of the car
  let F = 0;
  if (S.thr > 0.05 && S.soc > 0.05) F = Math.min(X.wheelNm / CFG.r, X.kW * 1000 / Math.max(v, 2), grip) * S.thr * Math.sign(gearRatio() || 1);
  else if (v > 3 && S.soc < 0.95) F = -Math.min(1800, X.kW * 1000 * 0.5 / v) * (0.3 + 0.7 * S.brake) * Math.sign(S.v);   // regen
  S.soc = clamp(S.soc - F * S.v * dt / cap * (F * S.v > 0 ? 1 / 0.9 : 0.7), 0, 1);
  S.ima = F * Math.max(v, 2) / (X.kW * 1000);
  return F;
}
// Greta's rear assist motor (CFG.rearAssist): an electric motor on the rear axle, off until you hold the nitrous button
// (X). Then it drives the rear wheels, even with the engine off, harder with the throttle, up to its kW and torque and what the rear tires can take, from a
// small battery (S.soc). Off, it charges a little from braking and, slowly, from the engine while cruising
function rearAssistForce(dt, FzR, SG) {
  const X = CFG.rearAssist, v = Math.abs(S.v), cap = X.kWh * 3.6e6;
  let F = 0;
  // X alone always drives her: engine on or off, in any gear (backward in reverse), at 60% with no throttle and full
  // power with it
  S.assist = !!KEYS.KeyX && S.soc > 0.03 && !S.finished;
  // Regen mode (H): the motor brakes the rear wheels as hard as it can (its torque and kW, held to 60% of what the rear
  // tires can take so the tail stays put) and charges the battery. Any acceleration (throttle or X) ends it; so does a
  // full battery, which has nowhere to put the charge
  if (S.regenMode && (S.thr > 0.05 || KEYS.KeyX)) { S.regenMode = false; log('Regen mode off.', 'ok'); }
  if (S.regenMode && S.soc >= 0.99) { S.regenMode = false; log('The assist battery is full. Regen mode off.', 'ok'); }
  S.regenOn = false;
  // Any regen braking on the rear backs off while the rear tires are cornering (their sideways force last step), so it
  // never swings the tail out
  const latR = Math.min(1, Math.abs(S.fyR || 0) / Math.max(1, CFG.muR * SG * FzR)), latK = Math.sqrt(1 - latR * latR);
  if (S.regenMode && !S.assist) {
    const Fr = Math.min(X.wheelNm / CFG.r, X.kW * 1000 / Math.max(v, 2), 0.6 * CFG.muR * SG * FzR * latK);
    if (v > 0.8 && S.brake > 0.1) { S.soc = Math.min(1, S.soc + Fr * v * dt / cap * 0.7); S.regenOn = true; }   // with the pedal down it blends into the braking
    else if (v > 0.8) { F = -Fr * Math.sign(S.v); S.regenOn = true; }
  } else if (S.assist) F = Math.min(X.wheelNm / CFG.r, X.kW * 1000 / Math.max(v, 2), 0.95 * CFG.muR * SG * FzR) * Math.max(0.6, S.thr) * (S.gear === -1 ? -1 : 1);
  // Under the brake pedal the regen is blended, as in a real hybrid: the motor recovers part of the braking the brakes
  // are already doing (it charges as if it pulled 1,500 N) rather than adding more on the rear, which spun her in turns
  else if (v > 3 && S.brake > 0.1 && S.soc < 0.98) S.soc = Math.min(1, S.soc + Math.min(1500, X.kW * 1000 * 0.5 / v) * S.brake * v * dt / cap * 0.7);
  if (!S.assist && S.engineOn && v > 5 && S.thr > 0.1 && S.soc < 0.9) S.soc = Math.min(0.9, S.soc + 2500 * dt / cap);   // topping up from the engine
  if (S.assist && S.soc <= 0.03 && !S.assistTold) { S.assistTold = true; log('The assist battery is flat. It charges from braking and cruising.', 'warn'); }
  if (S.soc > 0.2) S.assistTold = false;
  S.soc = clamp(S.soc - F * S.v * dt / cap * (F * S.v > 0 ? 1 / 0.9 : 0.7), 0, 1);
  S.ima = F * Math.max(v, 2) / (X.kW * 1000);
  return F;
}
// The engine's drag on the overrun (friction and pumping), in Nm at the crank: sized for a car engine, and scaled down
// for a small one (anything under 120 Nm, like the ATC's 105cc single), so a tiny engine cannot brake like a V8
const engDrag = () => (35 + 0.012 * S.rpm) * Math.min(1, (CFG.peakTq || 120) / 120);
function torqueCurve(rpm) {
  if (rpm <= 0) return 0;
  // A car with a measured curve: interpolate its table, as a fraction of peak torque
  if (CFG.curve) {
    const c = CFG.curve;
    if (rpm >= c[c.length - 1][0]) return c[c.length - 1][1] / CFG.peakTq;
    for (let i = 1; i < c.length; i++) if (rpm <= c[i][0]) {
      const [r0, t0] = c[i - 1], [r1, t1] = c[i];
      return (t0 + (t1 - t0) * (rpm - r0) / (r1 - r0)) / CFG.peakTq;
    }
  }
  const p = CFG.tqPeak;
  // Past the float point (22R, no limiter) the engine makes almost no torque, so the truck levels off
  if (CFG.limiter === false && rpm > CFG.float) return 0.85 * clamp(1 - (rpm - CFG.float) / 400, 0, 1);
  if (rpm <= p) return clamp(0.5 + 0.5 * (rpm - 500) / (p - 500), 0.5, 1);
  return clamp(1 - (rpm - p) / 2600 * 0.15, 0.85, 1);
}

