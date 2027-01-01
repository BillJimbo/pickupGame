// The game's own source, captured before anything is built, for the website's "Download the game" button (see dlBtn):
// a copy of the page as served, without anything the website added (its scripts and policy tags), that runs offline
const SOURCE_HTML = (() => {
  try {
    const d = document.documentElement.cloneNode(true);
    d.querySelectorAll('script:not(#game), meta[http-equiv], base').forEach(x => x.remove());
    return '<!doctype html>\n' + d.outerHTML;
  } catch (e) { return ''; }
})();
const cv = document.getElementById('cv');
// (a let, not a const: the cockpit's dash instruments are drawn into a canvas of their own for a moment, cabFlat in 240)
let ctx = cv.getContext('2d');
const $ = id => document.getElementById(id);
// Developer version (true): every car and part is open on the Test Track. The release version (false, built by
// make-release.py) only opens the cars and parts you have unlocked in the career.
const DEV = true;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const approach = (v, t, m) => v + clamp(t - v, -m, m);
const CAM_H = 1.2;   // eye height in the cab when a car does not set its own
// 3D cabs (see drawPickupInterior3D): where the driver's eye sits in the car's frame, where the horizon sits on screen,
// and how far the head has swayed. The Settings menu can switch any car back to the flat 2D cockpit.
const CAB3D = {pickup: {eye: {u: 0.75, v: -0.38, z: 1.6}, hor: 0.42},
  // Riders sit on the center line: the eye is the rider's, from each machine's ix.bike
  cr250: {eye: {u: -0.2, v: 0, z: 1.62}, hor: 0.3}, atc110: {eye: {u: -0.18, v: 0, z: 1.35}, hor: 0.3}, mazdago: {eye: {u: -0.28, v: 0, z: 1.58}, hor: 0.32},
  // In the saddle, and on the buggy's bench
  horse: {eye: {u: -0.08, v: 0, z: 2.6}, hor: 0.32}, boom: {eye: {u: 0.2, v: 0, z: 1.14}, hor: 0.42}, buggy: {eye: {u: -0.55, v: -0.25, z: 1.85}, hor: 0.36}};
const SWAY = {u: 0, v: 0, z: 0};
// Player settings, saved in this browser (the Settings menu on the title screen)
// A phone or tablet: a finger is its main pointer. It starts with lighter graphics, the chase camera and the auto clutch
const TOUCH_DEV = matchMedia('(pointer: coarse)').matches === true || (navigator.maxTouchPoints > 0 && /Android|iPhone|iPad|Mobi/.test(navigator.userAgent));
// What the on-screen controls (295-touch-controls.js) are asking for: steering -1 to 1, the pedals 0 to 1
const TOUCH = {st: 0, thr: 0, brk: 0, clu: 0};
// A game controller (296-controller.js), up here because hints ask whether one is in use (PAD.live) from the start
const PAD = {live: false, kind: 'xbox', key: '', id: '', gp: null, seen: {}, held: new Map(), walk: [0, 0], mode: '', root: null, rootId: '', cur: null, sign: '', signs: {}, rect: null, dir: '', reps: 0, repT: 0,
  look: 0, t: 0, bump: 0, grinds: 0, buzzT: 0, gate: 0, gateG: null, cap: null, wiz: null, woke: false, ana: false, sending: false, clicking: false, blocked: false};
const PAD_DEFAULTS = {padShift: 'bumpers', padSteer: 'eased', padSens: 100, padDead: 12, padLook: 100, padInvert: 'off', padRumble: 'on'};
const SETTINGS = Object.assign({}, PAD_DEFAULTS, {units: 'mph', cockpit: '3d', quality: 'full', sway: true, terrain: 'normal', renderer: 'gl', volume: 80, music: true, view: 'cockpit', tips: true, xstats: 'off', pixel: 'off', models: 'retro', engineSound: 'modeled', line: 'on', radioVol: 50, radioSt: -1, radioDj: 'on', gears: 'manual', touch: 'auto', touchSteer: 'slide', police: 'on', wayLine: 'on', lookBack: 'normal', skids: 'on', onlineSig: 'on'}, TOUCH_DEV ? {gfx: 'low', view: 'chase', gears: 'clutch'} : {},
  (() => { try { return JSON.parse(localStorage.getItem('pt-settings')) || {}; } catch (e) { return {}; } })());
// Are the on-screen controls (295) in use? (Up here: the very first resize asks)
const touchOn = () => SETTINGS.touch === 'on' || (SETTINGS.touch !== 'off' && TOUCH_DEV);
// The career save, and the owned car being driven if any (declared up here: the very first state reads it)
let CAREER = null, CAREER_CAR = null;   // CAREER_CAR: the owned car being driven, if any
function saveSettings() { saveWrite('pt-settings', JSON.stringify(SETTINGS)); }   // (012-save-guard.js)

// Truck tuning. Peak torque and clutch travel are set to be unforgiving on purpose.
// Car data. Celica figures are approximate, from the 5S-FE GT-S specification.
const CARS = {
  pickup: {
    name: 'Pickup', label: 'Pickup trial', body: 'pickup', year: 1990, drive: 'rear',
    title: 'Circuit, four forward gears', power: 'about 95 hp',
    blurb: 'A 1990 Toyota Pickup: the carbureted 22R, a four-speed and a bed with a few stories in it. It will never be fast, and it will never, ever die.',
    specs: ['22R carbureted: about 95 hp, 165 Nm', 'No rev limiter: floats near 5,800 rpm', 'Four-speed manual, rear-wheel drive, 1,480 kg'],
    mass: 1480, r: 0.33, fd: 4.1, grip: [0.795, 0.795],   // (tire grip: a skidpad near 0.70 g, as tested, plus 5%)
    ratios: {1: 3.3, 2: 1.9, 3: 1.3, 4: 0.95, R: 3.4},  // four speeds, kept short so each gear pulls
    gate: {
      slots: {0: [60, 60], 1: [25, 30], 2: [25, 90], 3: [60, 30], 4: [60, 90], '-1': [95, 90]},
      lines: 'M25 30V90M60 30V90M25 60H60M60 60L95 90'
    },
    // The 22R has no rev limiter: it floats around 5,800 rpm. The tach marks the red zone from 5,500.
    limiter: false, float: 5800, inertia: 3,   // heavy, slow-revving old engine: the revs lag the wheels
    fuel: 'carb',   // the carbureted 22R: carb tuning instead of an ECU
    idle: 800, redline: 5500, peakTq: 165, tqPeak: 2800, wb: 2.8,
    idleTq: 0.3,
    hp: 95, spoolLo: 2200, spoolHi: 3800,   // for the turbo kit: boost starts building at spoolLo and is full by spoolHi
    eyeH: 1.6, eyeHor: 0.47,   // cab view: eye height (m) and where the horizon sits on screen
    cyl: 4,             // how hard the idle control pushes against a biting clutch: the torquey 22R creeps more
    a: 1.2, b: 1.6,          // CG to front and rear axle, meters (wb is their sum)
    Iz: 2400,                // yaw inertia, kg m^2
    gaugeMax: 6000
  },
  celica: {
    name: 'Celica', label: 'Celica trial', body: 'celica', year: 1991, drive: 'front',
    title: 'Circuit, five forward gears', power: '103 hp',
    blurb: 'A 1991 Celica ST coupe in aquamarine pearl: the 4A-FE twin cam, a five-speed and front-wheel drive. Sensible, light, and happier than it looks when you rev it out. {k:lights} pops the headlights up.',
    specs: ['4A-FE 1.6: 103 hp at 6,000 rpm, 138 Nm at 3,200 rpm', 'Five-speed manual, front-wheel drive, 1,260 kg', 'Lighter, and it understeers when you push'],
    mass: 1260, r: 0.31, fd: 4.1, cgH: 0.52, grip: [0.94, 0.94],   // (a low coupe: the hand-built cars' 0.8 default is truck height)
    ratios: {1: 3.2, 2: 1.9, 3: 1.3, 4: 0.98, 5: 0.78, R: 3.4},
    gate: {
      slots: {0: [60, 60], 1: [25, 30], 2: [25, 90], 3: [60, 30], 4: [60, 90], 5: [95, 30], '-1': [95, 90]},
      lines: 'M25 30V90M60 30V90M95 30V90M25 60H95'
    },
    limiter: true,
    idle: 800, redline: 6500, peakTq: 138, tqPeak: 3200, wb: 2.52,
    // 4A-FE torque in Nm by rpm: a broad, flat midrange peaking at 138 Nm at 3,200, tailing off so power
    // peaks at 103 hp at 6,000 rpm and falls away toward the limiter
    curve: [[0, 0], [600, 88], [1000, 100], [1500, 112], [2000, 122], [2500, 131], [3200, 138], [4000, 137], [4400, 136],
            [4800, 134], [5200, 131], [5600, 127], [6000, 122], [6400, 112], [6800, 99], [7400, 80]],
    idleTq: 0.2,
    hp: 103, spoolLo: 2800, spoolHi: 4800,
    eyeH: 1.08, eyeHor: 0.43,
    a: 1.0, b: 1.52,
    Iz: 1800,
    gaugeMax: 7000, cyl: 4
  },
  ram: {
    name: 'Ram', label: 'Ram trial', body: 'ram', year: 2007, drive: 'rear',
    title: 'Circuit, six forward gears', power: '350 hp',
    blurb: 'A 2007 Ram 3500 dually: the 6.7 Cummins, the G56 six-speed and 610 lb-ft that arrives just above idle. Seventy-five hundred pounds of truck. Give the turbo a second.',
    specs: ['6.7 Cummins turbodiesel: 350 hp at 3,013 rpm, 827 Nm (610 lb-ft) from 1,500 rpm', 'G56 six-speed manual, rear-wheel drive, dual rear wheels, 3,400 kg', 'Governed at about 3,200 rpm. Give the turbo a moment to spool'],
    mass: 3400, r: 0.40, fd: 3.73, grip: [0.76, 0.76],
    ratios: {1: 5.94, 2: 3.28, 3: 1.98, 4: 1.31, 5: 1.00, 6: 0.74, R: 5.42},
    // G56 gate: reverse up and to the left of first, then 1-2, 3-4 and 5-6
    gate: {
      slots: {0: [80, 60], '-1': [18, 30], 1: [50, 30], 2: [50, 90], 3: [80, 30], 4: [80, 90], 5: [110, 30], 6: [110, 90]},
      lines: 'M18 30V60M50 30V90M80 30V90M110 30V90M18 60H110'
    },
    limiter: true, diesel: true, inertia: 2.5,   // the governor eases the fuel off, so the revs settle without a bounce
    idle: 750, redline: 3200, peakTq: 827, tqPeak: 1500, wb: 4.1,
    // Manual-transmission 6.7: 610 lb-ft from 1,500 rpm, flat to 3,013 rpm where it makes 350 hp, then the governor
    curve: [[0, 0], [600, 420], [800, 520], [1000, 640], [1200, 740], [1500, 827], [2000, 827], [2500, 827], [3013, 827], [3200, 720], [3500, 420]],
    idleTq: 0.5,             // the diesel idle governor fuels hard, so it walks away in first without throttle
    tractionMul: 1.2,        // dual rear wheels
    hp: 350, stockTurbo: true, boostPsi: 30, spoolLo: 1100, spoolHi: 2000,
    eyeH: 2.0, eyeHor: 0.5,
    a: 1.7, b: 2.4,          // nose-heavy, like every diesel truck
    Iz: 7000,
    gaugeMax: 5000, cyl: 6
  }
};

