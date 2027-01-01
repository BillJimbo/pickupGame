/* ---------- cosmetic mods: aero, stance, wheels, roof and trim ---------- */
// Parts that change how a car looks and how it drives, fitted like the tuning parts: in the Test Track from each car
// card's "Cosmetic mods" panel (kept in MODS[id]), in the career from Bill's Shop (car.parts, bought tiers in
// car.owned). Each category is a flat key of the same mod set as the tuning parts (wing, splitter, skirts, flares, ride,
// rims, rack, hood, bumper, flaps, tint, top, lamps) holding a tier number, 0 = stock, so saves from before load unchanged.
// Everything is placed from the car's own box model (cosmGeom: its axles, tail deck, roof, bed, nose, hood and sills),
// so the parts fit every car with a model, cars added later included; its body type (cosmBody) decides which tiers fit.
// Bikes, three-wheelers, the horse, the buggy, Boom, the semi and the Ram take none.
// Physics (applyCosmetics, called at the end of applyMods): each part's mass and where it sits (axle loads, CG height,
// yaw inertia), downforce on each axle growing with the square of the speed (CFG.dfF / dfR in N per (m/s)^2, used by
// 090-physics.js for drive grip, braking and cornering), drag (CFG.dragMul), ride height (CG, weight transfer, roll,
// dirt and water), track and tire width (grip, load transfer), rolling radius (gearing) and rotating mass (CFG.mRot).
// Drawing: CFG.cosmParts / cosmKey / rideDz / wheelStyle / glass for your car, and the same fields from cosmOpt for a
// ghost or an online player, read by the box model (140-trees.js through COSM_DRAW), the smooth body (203-smooth-gl.js)
// and the card pictures (sideSvg, through cosmView). The part table and the model are written up in CLAUDE.md.
const COSM_VREF = 44.704;   // 100 mph in m/s: every part's downforce is quoted at this speed and grows with its square
const COSM_RIDER = ['rh', 'rj', 'rp', 'rs', 'rb', 'rv'];
// The tiers. price: a tier 1 car's (the career multiplies it like the tuning parts); kg: mass added (on the body unless
// said); df: downforce in N at 100 mph, at the part (split over the axles by where it sits), dfF / dfR: straight onto an
// axle; cda: drag area added, m^2 (0.6125 x cda x v^2 newtons). alt: the same tier as it suits a body (pickup, suv,
// truck = either, hatch). Other fields are read by applyCosmetics and cosmBuild (see each category).
const COSM_TIERS = {
  // Rear aero. On a sedan or coupe it sits on the trunk lid's trailing edge, behind the rear axle, so as well as pushing
  // the tail down it levers a little weight off the nose (as a real wing does: pair a big one with a splitter)
  wing: {name: 'Rear spoiler', icon: 'wing', tiers: [
    {name: 'No spoiler', stat: 'Factory', note: 'A plain trunk lid. At speed the air coming off the roof lifts the tail a little.'},
    {name: 'Lip spoiler', stat: '60 N rear downforce at 100 mph, a touch less drag', note: 'A small lip on the trunk edge: it trims the lift at the tail and tidies up the airflow behind the car.', price: 150, kg: 2, df: 60, cda: -0.005,
      alt: {pickup: {name: 'Tailgate spoiler', stat: '30 N rear downforce at 100 mph', note: 'A lip along the top of the tailgate. Mostly looks; it trims a little lift off the back.', df: 30, cda: 0},
        truck: {name: 'Roof spoiler', note: 'A spoiler over the rear window that keeps the air attached a little longer: less lift at the tail.'},
        hatch: {name: 'Roof spoiler', note: 'A spoiler over the rear window that keeps the air attached a little longer: less lift at the tail.'}}},
    {name: 'Ducktail', stat: '200 N rear downforce at 100 mph, no extra drag', note: 'A kicked-up trunk lid, the classic early-70s trick: it kills most of the tail\'s lift without costing any top speed.', price: 350, kg: 4, df: 200, cda: 0},
    {name: 'Rear wing', stat: '300 N rear downforce at 100 mph, a little drag', note: 'A pedestal wing on the trunk. Real grip at the back once you are going quick; the nose gets a little lighter.', price: 600, kg: 8, df: 300, cda: 0.05,
      alt: {hatch: {note: 'A wing off the roof\'s trailing edge, rally style. Real grip at the back once you are going quick.'}}},
    {name: 'Big GT wing', stat: '900 N rear downforce at 100 mph, more drag', note: 'A swan-neck wing as on a GT race car: the tail is nailed down at speed and top speed drops a few mph. It levers the nose up: add a splitter to balance it.', price: 1400, kg: 12, df: 900, cda: 0.1,
      alt: {hatch: {note: 'A tall wing on stands over the hatch: the tail is nailed down at speed and top speed drops a few mph. Add a splitter to balance it.'}}},
    {name: 'Whale tail', stat: '320 N rear downforce at 100 mph, a little drag', note: 'A wide flat tray with a turned-up rubber lip, straight off a 1970s turbo. More bite at the back than a ducktail, and nobody mistakes it for stock.', price: 650, kg: 9, df: 320, cda: 0.025}]},
  // Front aero, under the nose, ahead of the front axle (so it takes a little weight off the rear as well)
  splitter: {name: 'Front aero', icon: 'splitter', tiers: [
    {name: 'Stock bumper', stat: 'Factory', note: 'The factory bumper and its little lip.'},
    {name: 'Air dam', stat: '100 N front downforce at 100 mph, a touch less drag', note: 'A deeper front lip that keeps air from rushing under the car: less lift at the nose and a little less drag. Mind the curbs.', price: 200, kg: 3, df: 100, cda: -0.01},
    {name: 'Front splitter', stat: '250 N front downforce at 100 mph', note: 'A flat blade jutting out under the bumper: the air piling up on top of it pushes the nose down.', price: 450, kg: 5, df: 250, cda: 0.01},
    {name: 'Race splitter and canards', stat: '450 N front downforce at 100 mph, a little drag', note: 'A long splitter on stays and dive planes on the bumper corners. Enough to balance a big wing.', price: 900, kg: 7, df: 450, cda: 0.03}]},
  skirts: {name: 'Side skirts', icon: 'skirt', tiers: [
    {name: 'Stock sills', stat: 'Factory', note: 'Plain rocker panels.'},
    {name: 'Side skirts', stat: '40 N downforce at 100 mph, a touch less drag', note: 'Skirts that close the gap along the sills: less air under the car, a little downforce and a little less drag.', price: 300, kg: 6, df: 40, cda: -0.005,
      alt: {truck: {name: 'Running boards', stat: '14 kg, a little drag', note: 'Steel steps between the wheels, for getting in and out of a tall cab.', kg: 14, df: 0, cda: 0.01}}},
    {name: 'Side pipes', stat: 'Looks only, 12 kg', note: 'Fat chrome pipes along the sills with slotted heat shields. Dress-up pipes: the real exhaust still goes out the back, so it sounds the same.', price: 450, kg: 12, cda: 0.005}]},
  // Fender flares: room for wider tires on spacers. track: added to each side's track (m), tw: tire half-width added (m),
  // tire: kg added to each tire, grip and stiff: the tires' grip and cornering stiffness
  flares: {name: 'Fenders', icon: 'flare', tiers: [
    {name: 'Stock fenders', stat: 'Factory', note: 'The tires sit inside the factory arches.'},
    {name: 'Fender flares', stat: 'Wider tires: +3% grip, 6 cm wider track', note: 'Bolt-on arch extensions with spacers and wider tires under them: a wider track, so less weight moves across in a turn.', price: 500, kg: 6, tire: 1, track: 0.03, tw: 0.01, grip: 1.03, stiff: 1.03, cda: 0.01},
    {name: 'Bolt-on widebody', stat: 'Much wider tires: +6% grip, 12 cm wider track', note: 'Riveted-on overfenders, time-attack style, over far wider wheels and tires. More rubber, a wider track, and a bigger hole in the air.', price: 2400, kg: 22, tire: 2, track: 0.06, tw: 0.025, grip: 1.06, stiff: 1.06, cda: 0.03}]},
  // Ride height. dz: how far the body moves (m); dfF / dfR: the change in the body's own lift at 100 mph (lower = less air
  // under it); roll: how far it leans, on top of the CG change; stiff and grip: the tires' cornering stiffness and grip
  // (no travel left skips over bumps); dirtDrag and dirtGrip: on soft ground (a low car digs in, a lifted one clears it)
  ride: {name: 'Ride height', icon: 'height', tiers: [
    {name: 'Stock height', stat: 'Factory', note: 'As it left the factory.'},
    {name: 'Lowered', stat: '3.5 cm lower: lower CG, less lean', note: 'Shorter springs. It sits lower and leans less, and the air under it speeds up a little: a touch of downforce. Scrapes on rough tracks.', price: 400, dz: -0.035, dfF: 30, dfR: 30, cda: -0.01, roll: 0.9, stiff: 1.04, grip: 1.01, dirtDrag: 1.15, dirtGrip: 0.97},
    {name: 'Slammed', stat: '7 cm lower: low CG, hits every bump', note: 'All the way down, almost no travel left. Flat through smooth corners; it skips over bumps and drags its belly on dirt.', price: 1200, kg: 4, dz: -0.07, dfF: 60, dfR: 60, cda: -0.015, roll: 0.8, stiff: 1.06, grip: 0.99, dirtDrag: 1.4, dirtGrip: 0.9},
    {name: 'Lifted', stat: '5 cm higher: more clearance, more lean', note: 'A 2-inch spacer lift with longer shocks. It clears ruts and water better, leans more and catches more wind.', price: 900, kg: 10, dz: 0.05, dfF: -40, dfR: -40, cda: 0.05, roll: 1.1, stiff: 0.96, grip: 0.99, dirtDrag: 0.85, dirtGrip: 1.04},
    {name: 'Big lift', stat: '15 cm higher: clears anything, leans a lot', note: 'A 6-inch suspension lift on long-travel shocks. King of the ruts and rivers; tippy and slow to react on pavement, and the wind hits it hard.', price: 2600, kg: 60, dz: 0.15, dfF: -80, dfR: -80, cda: 0.12, roll: 1.25, stiff: 0.88, grip: 0.97, dirtDrag: 0.7, dirtGrip: 1.08}]},
  // Wheels. rim and tire: kg each wheel and tire gains; rr: the rolling radius's factor (a plus-size wheel on a
  // lower-profile tire keeps the diameter within about a percent; the off-road tires are 8% taller); style, spokes,
  // hub, n and face: how it is drawn (the smooth wheel's style, spoke count and color; the box wheel's sectors and the
  // rim's share of the radius). Bill recalibrates the speedometer whenever he changes the diameter, so it still reads
  // true; what changes is the gearing (fewer revs per mph on taller tires).
  rims: {name: 'Wheels', icon: 'rim', tiers: [
    {name: 'Stock wheels', stat: 'Factory', note: 'The wheels it came with.'},
    {name: 'Steel wheels', stat: 'Cheap, 2.5 kg heavier a wheel', note: 'Plain painted steel wheels, as on a work truck. More weight to spin up.', price: 200, rim: 2.5, style: 'steel', hub: '#2e3033', n: 8, face: 0.6},
    {name: 'Classic 5-spoke (+1 inch)', stat: '+1.5% grip, sharper turn-in', note: 'A five-spoke alloy an inch bigger, on lower-profile tires: crisper turn-in. The diameter grows half a percent; the speedometer is recalibrated.', price: 700, rim: 0.5, tire: -0.3, rr: 1.005, tw: 0.005, track: 0.005, grip: 1.015, stiff: 1.04, style: 'alloy', spokes: 5, hub: '#c9cac5', n: 10, face: 0.66},
    {name: 'Mesh (+2 inches)', stat: '+3% grip, sharp and a little harsh', note: 'A two-piece cross-spoke mesh wheel two inches bigger, on low-profile tires. The diameter grows 1%; the speedometer is recalibrated.', price: 1500, rim: 1, tire: -0.5, rr: 1.01, tw: 0.01, track: 0.01, grip: 1.03, stiff: 1.08, style: 'alloy', spokes: 14, hub: '#cfc196', n: 24, face: 0.7},
    {name: 'Deep-dish', stat: 'Fat tires: +5% grip, wider track', note: 'Wide two-piece wheels with a deep polished lip and fat tires: a wider track and more rubber, but heavy to spin up.', price: 1200, rim: 2.5, tire: 1.5, tw: 0.02, track: 0.03, grip: 1.05, stiff: 1.06, style: 'dish', hub: '#dddcd6', n: 10, face: 0.68},
    {name: 'Beadlock off-road', stat: '8% taller tires: clearance, longer gearing', note: 'Beadlock wheels on big all-terrain tires: it sits higher, claws through dirt and the gearing gets 8% longer. Heavy, vague and squirmy on pavement; the speedometer is recalibrated.', price: 1800, rim: 6, tire: 12, rr: 1.08, tw: 0.025, track: 0.03, road: 0.95, stiff: 0.85, offGrip: 0.8, offDrag: 0.6, cda: 0.02, style: 'truck', hub: '#3c3d3f', n: 16, face: 0.55},
    {name: 'Wire wheels', stat: 'Looks, 1.5 kg heavier a wheel', note: 'Chrome wire spokes and a knock-off spinner in the middle. Made for a slow drive on a nice day: they flex a little when you lean on them.', price: 900, rim: 1.5, stiff: 0.97, style: 'wire', spokes: 18, hub: '#e6e7e4', face: 0.66},
    {name: 'Turbofans', stat: 'Brakes cool up to 15% faster, +2% grip, a touch less drag', note: 'White fan covers over an endurance racer\'s wheels. The blades pull hot air off the brakes, more the faster you go, and the flat faces slip through the wind.', price: 1400, rim: 1, rr: 1.005, tw: 0.005, track: 0.005, grip: 1.02, stiff: 1.04, cda: -0.012, fan: 0.15, style: 'fan', spokes: 9, hub: '#eceae2', face: 0.7},
    {name: 'Bronze twin-spoke', stat: 'Light: 2.5 kg less a wheel, +2% grip', note: 'Forged, five pairs of thin spokes, in bronze with a polished lip. The least weight to spin up of any wheel here.', price: 2200, rim: -2.5, rr: 1.005, tw: 0.005, track: 0.01, grip: 1.02, stiff: 1.05, style: 'twin', spokes: 5, hub: '#a8763a', face: 0.7},
    {name: 'Big chrome (+4 inches)', stat: 'All show: 7 kg heavier a wheel, 1% less grip', note: 'As much chrome as fits under the fenders, on tires like rubber bands. Slower to spin up, and they skip over the bumps.', price: 1900, rim: 7, tire: -1.5, rr: 1.015, tw: 0.005, track: 0.01, grip: 0.99, stiff: 1.06, style: 'big', spokes: 6, hub: '#e9ebec', face: 0.82}]},
  // On the roof (a pickup carries a cargo box or a tent on a rack over its bed instead, where the cab shields it)
  rack: {name: 'Roof', icon: 'rack', tiers: [
    {name: 'Bare roof', stat: 'Factory', note: 'Nothing up top.'},
    {name: 'Roof rack', stat: '15 kg up high, a little drag', note: 'A steel basket on feet, for a spare or a cooler. It costs a little speed.', price: 250, kg: 15, cda: 0.04},
    {name: 'Rack and light bar', stat: 'A wide flood of light, 22 kg up high, more drag', note: 'The rack with a long light bar across its front. At night it comes on with the headlights and lights up both sides of the trail.', price: 550, kg: 22, cda: 0.07, beam: {d: 0.95, w: 1.9, p: 1, glow: 0.7}},
    {name: 'Cargo box', stat: '30 kg up high, a lot of drag', note: 'A big roof box on crossbars, room for the camping gear. It costs top speed and raises the center of gravity.', price: 650, kg: 30, cda: 0.12,
      alt: {pickup: {note: 'A big cargo box on a rack over the bed, at cab-roof height. The cab shields it from some of the wind.'}}},
    {name: 'Roof tent', stat: '65 kg up high, a wall of drag', note: 'A folding tent on a rack: in the story, stop anywhere, pick Wait and sleep in it until morning. A lot of weight up top, so it leans hard, and the wind slows it a lot.', price: 1800, kg: 65, cda: 0.2,
      alt: {pickup: {note: 'A folding tent on a rack over the bed: in the story, stop anywhere, pick Wait and sleep in it until morning. A lot of weight up high, so it leans hard; the cab shields it from some of the wind.'}}},
    {name: 'Surf rack', stat: '18 kg up high, some drag', note: 'Two boards strapped to crossbars. The nearest beach is a long way off, but nobody has to know that.', price: 420, kg: 18, cda: 0.06},
    {name: 'Sport bar and lamps', stat: 'Four lamps that reach 75 m, 28 kg, a little drag', note: 'A chrome roll bar behind the cab with four lamps along the top, the way show trucks wore them in 1985. They come on with the headlights and throw light well past them. Pickups only.', price: 700, kg: 28, cda: 0.03, beam: {d: 1.45, w: 1.3, p: 1.25, glow: 0.9}}]},
  // Hood: front-engined cars. cool: how much cooler the engine runs (C), as the cooling parts' coolDrop
  hood: {name: 'Hood', icon: 'scoop', tiers: [
    {name: 'Stock hood', stat: 'Factory', note: 'The factory steel hood.'},
    {name: 'Hood scoop', stat: 'Runs 3 °C cooler, a little drag', note: 'A bolt-on scoop that feeds cool air into the engine bay.', price: 300, kg: 3, cda: 0.005, cool: 3},
    {name: 'Cowl-induction hood', stat: 'Runs 5 °C cooler, 6 kg lighter', note: 'A fiberglass hood with a raised cowl that breathes the high-pressure air at the base of the windshield. Lighter than steel.', price: 700, kg: -6, cool: 5},
    {name: 'Drag scoop', stat: 'Runs 5 °C cooler, a little drag', note: 'A tall black scoop with its mouth wide open, as on a strip car.', price: 480, kg: 5, cda: 0.015, cool: 5}]},
  bumper: {name: 'Bumper', icon: 'bullbar', tiers: [
    {name: 'Stock bumper', stat: 'Factory', note: 'The factory bumper.'},
    {name: 'Bull bar', stat: 'Front hits do 25% less damage, 25 kg on the nose', note: 'A steel tube bar over the grille that takes the knock before the radiator does. Weight right at the front: it turns in a little lazier.', price: 350, kg: 25, cda: 0.02, guard: 0.25,
      alt: {car: {name: 'Push bar', stat: 'Front hits do 20% less damage, 15 kg on the nose', note: 'A steel push bar over the grille, police style. Weight right at the front.', kg: 15, cda: 0.01, guard: 0.2}}},
    {name: 'Steel bumper and winch', stat: 'Front hits do 40% less damage, 70 kg on the nose', note: 'A plate-steel bumper that shrugs off most of a knock. Heavy, right at the front. The winch and shackles are for looks: nothing here gets that stuck.', price: 1300, kg: 70, cda: 0.03, guard: 0.4}]},
  flaps: {name: 'Mud flaps', icon: 'flap', tiers: [
    {name: 'No mud flaps', stat: 'Factory', note: 'The mud goes wherever it likes.'},
    {name: 'Mud flaps', stat: '30% less mud and dust on the car, 2 kg', note: 'Rubber flaps behind each wheel. The car gets dirty slower.', price: 80, kg: 2, cda: 0.004, keep: 0.3},
    {name: 'Rally flaps', stat: 'Half the mud and dust on the car, 3 kg', note: 'Long white rally flaps that nearly touch the ground, and catch most of what the wheels throw.', price: 150, kg: 3, cda: 0.006, keep: 0.5}]},
  // Window tint: glass, the box and smooth models' glass color; svg, the card picture's
  tint: {name: 'Window tint', icon: 'tint', tiers: [
    {name: 'Clear glass', stat: 'Factory', note: 'Plain factory glass.'},
    {name: 'Light tint', stat: 'Looks, and a slightly darker view out', note: 'A light film that takes the edge off a bright day.', price: 120, kg: 0.5, glass: '#0c1116', svg: '#1d252e'},
    {name: 'Dark tint', stat: 'Looks, and a darker view out', note: 'A dark film. Hard to see in, and dimmer from the driver\'s seat.', price: 200, kg: 0.5, glass: '#070a0d', svg: '#141a20'},
    {name: 'Limo tint', stat: 'Looks, and a very dark view out', note: 'Five percent film. Nobody sees in, and at night you can barely see out.', price: 260, kg: 0.5, glass: '#030405', svg: '#0b0d10'},
    {name: 'Blue mirror film', stat: 'Looks only', note: 'Electric blue from outside, ordinary from inside. Very much of its time.', price: 280, kg: 0.5, glass: '#123f9e', svg: '#1d52b8'},
    {name: 'Gold mirror film', stat: 'Looks, and a slightly darker view out', note: 'A gold film like a helmet visor, and about as dark to look through.', price: 320, kg: 0.5, glass: '#8a5c12', svg: '#a8741e'}]},
  // The top: only for cars that came with one to put up or take off (COSM_TOPS, 404-tops.js), each with its own list
  // of options, all free and looks only. These entries are placeholders; cosmTierOf gives the car's own.
  top: {name: 'Top', icon: 'top', tiers: [{name: 'As modeled'}, {name: 'Option 1'}, {name: 'Option 2'}, {name: 'Option 3'}]},
  // Extra lamps on the nose. They light with the headlights (after top: an online packet and a build's key read the
  // categories by place, and a new one goes at the end). beam, here and on the roof's light bar and a pickup's sport bar: the
  // light they throw on the road (drawBeam, 180; hlgBeam, 181), as a headlight's: d times as far (58 m), w times as wide, p as bright;
  // glow: how big each lamp looks lit
  lamps: {name: 'Extra lamps', icon: 'lamps', tiers: [
    {name: 'No extra lamps', stat: 'Factory', note: 'Just the headlights it came with.'},
    {name: 'Driving lamps', stat: 'Light to 80 m, 3 kg', note: 'A pair of round lamps on the bumper with a long, narrow beam. They come on with the headlights and reach well past them.', price: 160, kg: 3, cda: 0.003, beam: {d: 1.55, w: 0.85, p: 1.1, glow: 0.8}},
    {name: 'Rally light pod', stat: 'Bright, wide light to 100 m, 9 kg on the nose', note: 'Four big lamps in a row across the nose, night-stage style. They come on with the headlights and light the road almost twice as far.', price: 520, kg: 9, cda: 0.015, beam: {d: 1.9, w: 1.25, p: 1.7, glow: 1}}]}
};
const COSM_CATS = Object.keys(COSM_TIERS);
const COSM_GEOM = new Map(), COSM_BODY = new Map(), COSM_BUILT = new Map();
// Where things are on a car's box model (shape coordinates: u forward, v right, z up from the ground)
function cosmGeom(id) {
  let G = COSM_GEOM.get(id);
  if (G) return G;
  const C = CARS[id], sh = C.shape, r = C.r || 0.3, P = sh.parts.filter(p => p[0] !== 'wc' && !COSM_RIDER.includes(p[0]));
  const [uR, uF] = axleSpan(sh), mid = (uR + uF) / 2;
  const mx = (a, f, d) => a.length ? Math.max(...a.map(f)) : d, mn = (a, f, d) => a.length ? Math.min(...a.map(f)) : d;
  const paint = P.filter(p => p[0] === 'p' || p[0] === 's' || p[0] === 'bf'), across = p => p[3] < -0.1 && p[4] > 0.1;
  const covers = (p, u) => p[1] <= u + 0.001 && p[2] >= u - 0.001;
  const uMin = mn(P, p => p[1], -2), uMax = mx(P, p => p[2], 2), uBack = mn(paint, p => p[1], uMin), uNose = mx(paint, p => p[2], uMax);
  const hw = mx(paint, p => p[4], 0.8);
  // The roof: the highest painted (or vinyl) slab across the car. A top shorter than half a meter (a roadster's
  // windshield header) is no roof.
  const roofs = P.filter(p => (p[0] === 'r' || p[0] === 'rk') && across(p) && p[2] - p[1] > 0.12 && p[5] > 0.7);
  const roofZ = mx(roofs, p => p[6], 0), top = roofs.filter(p => p[6] > roofZ - 0.06);
  const ru0 = mn(top, p => p[1], mid), ru1 = mx(top, p => p[2], mid), rhw = mn(top, p => p[4], 0), roof = ru1 - ru0 >= 0.5;
  // (something already up there, such as the lifted pickup's rack: no room for another)
  const bedBar = !!sh.bedBar;   // (a roll bar standing in the bed: no room for a bed rack)
  const rackTop = roof && P.some(p => !['r', 'rk', 'rg', 'g'].includes(p[0]) && p[5] >= roofZ - 0.02 && p[6] > roofZ + 0.03 && p[4] - p[3] > 0.5 && p[1] < ru1 && p[2] > ru0);
  const zCap = roof ? roofZ - 0.15 : 9;
  // A pickup's bed: its length, width and the tops of its sides
  const beds = P.filter(p => p[0] === 'bf');
  let bed = null;
  if (beds.length) {
    const u0 = mn(beds, p => p[1]), u1 = mx(beds, p => p[2]);
    bed = {u0, u1, hw: mx(beds, p => p[4]), top: mx(P.filter(p => p[0] === 'p' && p[1] >= u0 - 0.12 && p[2] <= u1 + 0.12 && p[6] <= zCap), p => p[6], mx(beds, p => p[6]) + 0.35)};
  }
  // The tail: the top of the last 40 cm of body under the roof (a trunk lid's trailing edge) and its width
  const tail = P.filter(p => (p[0] === 'p' || p[0] === 's') && p[1] <= uBack + 0.4 && p[6] <= zCap && p[4] > 0);
  const deckZ = mx(tail, p => p[6], 0.9), deckHW = mx(tail.filter(p => p[6] > deckZ - 0.06), p => p[4], hw - 0.1);
  // The nose: the bumper's lowest edge, the grille's top and the width up front
  const nose = P.filter(p => p[2] >= uMax - 0.25 && p[4] > 0), face = P.filter(p => p[2] >= uMax - 0.12 && p[4] > 0);
  const lowF = mn(nose, p => p[5], 0.25), noseTop = mx(face, p => p[6], lowF + 0.4), hwF = mx(P.filter(p => p[2] >= uMax - 0.3), p => p[4], hw);
  // The windshield's base, and the hood's height at a point in front of it
  const ws = P.filter(p => p[0] === 'g' && across(p) && p[5] < zCap);
  const wsU = ws.length ? mx(ws, p => p[2]) : mid + 0.5;
  const hoodAt = u => mx(P.filter(p => p[0] === 'p' && covers(p, u) && p[6] < zCap - 0.05), p => p[6], noseTop);
  // The sills between the wheels, and the body's width beside a wheel
  const sill = mn(P.filter(p => (p[0] === 'p' || p[0] === 's') && covers(p, mid) && p[4] >= hw - 0.08), p => p[5], r + 0.1);
  const hwAt = u => mx(paint.filter(p => covers(p, u) && p[6] > r * 1.2), p => p[4], hw);
  G = {uR, uF, mid, r, track: sh.track, tw: sh.tw, axles: sh.axles.slice(), uMin, uMax, uBack, uNose, hw, roof, roofZ, ru0, ru1, rhw, rackTop, bedBar,
    hatch: roof && ru0 - uBack < 0.65, bed, deckZ, deckHW, lowF, noseTop, hwF, wsU, hoodLen: uNose - wsU, hoodAt, sill, hwMid: hwAt(mid), hwAt, H: mx(P, p => p[6], 1.4)};
  COSM_GEOM.set(id, G);
  return G;
}
// The body type, or null for a vehicle that takes no cosmetic parts. pickup (a bed), suv (an SUV, a van, a truck
// without a bed, anything 1.6 m tall), roadster (no roof), super (mid-engined, or low and very powerful), sports (low)
// or car; front: the engine is in the nose (a hood scoop has something to feed)
function cosmBody(id) {
  if (COSM_BODY.has(id)) return COSM_BODY.get(id);
  const C = CARS[id], sh = C && C.shape;
  let B = null;
  if (sh && sh.parts && sh.parts.length && sh.axles && sh.axles.length === 2 && !sh.noWheels && !sh.anim && !sh.bike && !sh.trike && !sh.shadowU && !sh.wheelCol && !sh.duals && !C.horse && !C.trikeTips) {
    const G = cosmGeom(id), D = CAR_DEFS[id] || {};
    const kind = G.bed ? 'pickup' : SUVS.includes(id) || D.truck || D.suv || G.H >= 1.6 ? 'suv' : !G.roof ? 'roadster'
      : C.mid || (C.hp / C.mass >= 0.19 && G.H <= 1.27) ? 'super' : G.H <= 1.34 ? 'sports' : 'car';
    B = {kind, truck: kind === 'pickup' || kind === 'suv', front: !C.mid && !C.rearEngine && !C.electric};
  }
  COSM_BODY.set(id, B);
  return B;
}
const cosmCapable = id => !!(CARS[id] && cosmBody(id));
const COSM_KIND_NAME = {pickup: 'pickup', suv: 'tall body like this', roadster: 'car with no roof', super: 'supercar', sports: 'low sports car', car: 'car like this'};
// Whether tier n of a category fits this car's body
function cosmFits(id, cat, n) {
  const T = COSM_TIERS[cat];
  if (!T || !(n >= 0 && n < T.tiers.length) || n % 1) return false;
  if (!n) return true;
  const B = cosmBody(id);
  if (!B) return false;
  const G = cosmGeom(id), tr = B.truck;
  switch (cat) {
    case 'wing': return tr ? n === 1 && (B.kind === 'pickup' || G.roof) : !(G.hatch && (n === 2 || n === 5));   // (trucks: a tailgate or roof spoiler; a hatch has no trunk lid to kick up)
    case 'splitter': return !(tr && n === 3);
    case 'ride': return n === 4 ? tr : n === 3 ? B.kind !== 'super' : true;   // (a big lift for trucks; no lift on a supercar)
    case 'rims': return n === 5 ? tr || CARS[id].drive === 'awd' : true;
    case 'rack': return n === 6 ? !!G.bed && !G.bedBar : G.roof && !G.rackTop && (n !== 4 || tr) && !((n === 3 || n === 4) && G.bedBar);   // (the sport bar stands in a pickup's bed)
    case 'skirts': return n !== 2 || !CARS[id].electric;   // (no pipes on an electric car)
    case 'hood': return B.front && G.hoodLen >= 0.6;
    case 'bumper': return n === 2 ? tr : tr || B.kind === 'car';
    case 'top': return !!COSM_TOPS[id] && n < COSM_TOPS[id].length;
  }
  return true;
}
const cosmCatsFor = id => cosmCapable(id) ? COSM_CATS.filter(c => COSM_TIERS[c].tiers.some((t, n) => n && cosmFits(id, c, n))) : [];
// A tier as it suits this car (its alt for the body type, if it has one)
function cosmTierOf(id, cat, n) {
  if (cat === 'top') { const o = (COSM_TOPS[id] || [])[n]; return o ? {name: o.name, stat: 'Free, looks only', note: o.note, price: 0} : COSM_TIERS.top.tiers[n]; }
  const t = COSM_TIERS[cat].tiers[n], B = cosmBody(id);
  if (!t || !t.alt || !B) return t;
  const a = t.alt[B.kind] || (B.truck && t.alt.truck) || (cosmGeom(id).hatch && t.alt.hatch);
  return a ? Object.assign({}, t, a) : t;
}
// The tiers a category shows for a car (a top lists only the car's own options)
const cosmTierCount = (id, cat) => cat === 'top' ? (COSM_TOPS[id] || [0]).length : COSM_TIERS[cat].tiers.length;
// The tier fitted in a mod set (0 if none, or if it does not fit this car)
const cosmTier = (id, m, cat) => { const n = tierOf(m && m[cat]); return n > 0 && cosmFits(id, cat, n) ? n : 0; };
// The tiers fitted as a string of digits in COSM_CATS order ('' when stock): the build's key and the online packet
function cosmSig(id, m) {
  if (!m || !cosmCapable(id)) return '';
  const s = COSM_CATS.map(c => cosmTier(id, m, c)).join('') + barTier(id, m);   // (the last digit: a car's wheelie bar, a tuning part drawn and weighed with these, 097)
  return /[1-9]/.test(s) ? s : '';
}
const cosmNames = (id, m) => COSM_CATS.filter(c => cosmTier(id, m, c)).map(c => cosmTierOf(id, c, cosmTier(id, m, c)).name);
// The parts for a car and a mod set, in the box model's kinds and the car's own coordinates (moved by rideDz with the
// body when drawn), with what the physics needs: items [{kg, df, dfF, dfR, cda, u, z, abs}] (abs: z from the ground,
// not the body), the rolling radius and the wheels. Also the opt that the drawing code takes (cosmParts, cosmKey,
// rideDz, wheelStyle, glass). null when nothing is fitted.
function cosmBuild(id, m) {
  const sig = cosmSig(id, m);
  if (!sig) return null;
  const key = id + ':' + sig;
  let X = COSM_BUILT.get(key);
  if (X) return X;
  const G = cosmGeom(id), B = cosmBody(id), r0 = G.r, t = {}, tn = {};
  COSM_CATS.forEach((c, i) => { tn[c] = +sig[i]; t[c] = tn[c] ? cosmTierOf(id, c, tn[c]) : null; });
  if (tn.top && COSM_TOPS[id][tn.top].noRack) { tn.rack = 0; t.rack = null; }   // (nothing to bolt a rack to with the top off)
  const rim = t.rims || {}, fl = t.flares || {}, rd = t.ride || {};
  const rr = rim.rr || 1, r1 = r0 * rr, dzS = rd.dz || 0, rideDz = dzS + r1 - r0, R = Math.max(r0, r1);
  const dv = (fl.track || 0) + (rim.track || 0), dtw = (fl.tw || 0) + (rim.tw || 0);
  const parts = [], items = [], zMin = 0.05 - rideDz;   // (nothing hangs lower than 5 cm off the ground)
  const box = (k, u0, u1, v0, v1, z0, z1) => { if (u1 - u0 > 0.002 && v1 - v0 > 0.002 && z1 - z0 > 0.002) parts.push([k, u0, u1, v0, v1, z0, z1]); };
  const sym = (k, u0, u1, va, vb, z0, z1) => { box(k, u0, u1, va, vb, z0, z1); box(k, u0, u1, -vb, -va, z0, z1); };
  const across = (k, u0, u1, h, z0, z1) => box(k, u0, u1, -h, h, z0, z1);
  const aux = [], lit = (o, vs, u, z, nose) => { const at = vs.flatMap(v => v ? [-v, v] : [0]).map(v => ({u: u + 0.01, v, z, nose})); aux.push(Object.assign({at, hv: Math.max(0.3, ...vs)}, o.beam)); };   // (lamps that light the road)
  const item = (o, u, z, abs) => items.push({kg: o.kg || 0, df: o.df || 0, dfF: o.dfF || 0, dfR: o.dfR || 0, cda: o.cda || 0, u, z, abs: !!abs});
  if (t.wing) {
    const n = tn.wing, uB = G.uBack, dk = G.deckZ, dh = Math.min(G.deckHW, G.hw) - 0.05;
    let u = uB + 0.15, z = dk + 0.1;
    if (B.kind === 'pickup' && G.bed) { const zt = G.bed.top; across('k', uB - 0.01, uB + 0.09, G.bed.hw - 0.03, zt, zt + 0.035); u = uB + 0.04; z = zt; }
    else if (B.truck || G.hatch) {   // over the rear window, off the roof's trailing edge
      const zr = G.roofZ, e = G.ru0, h = G.rhw - 0.04;
      if (n === 1) { across('p', e - 0.15, e + 0.06, h, zr - 0.04, zr - 0.005); u = e - 0.05; z = zr; }
      else if (n === 3) { across('p', e - 0.28, e + 0.02, h, zr - 0.035, zr + 0.005); sym('p', e - 0.3, e + 0.02, h - 0.035, h, zr - 0.13, zr + 0.02); u = e - 0.08; z = zr; }
      else { across('k', e - 0.4, e - 0.06, h + 0.02, zr + 0.06, zr + 0.1); sym('k', e - 0.42, e - 0.04, h + 0.02, h + 0.035, zr - 0.02, zr + 0.14);
        sym('k', e - 0.26, e - 0.19, h * 0.45, h * 0.45 + 0.03, zr - 0.18, zr + 0.07); u = e - 0.15; z = zr + 0.08; }
    } else if (n === 1) { across('p', uB, uB + 0.1, dh, dk, dk + 0.035); u = uB + 0.05; z = dk; }
    else if (n === 2) { across('p', uB, uB + 0.17, dh + 0.01, dk, dk + 0.07); across('p', uB + 0.17, uB + 0.36, dh + 0.01, dk, dk + 0.035); u = uB + 0.12; z = dk + 0.03; }
    else if (n === 3) { sym('k', uB + 0.1, uB + 0.17, dh * 0.55, dh * 0.55 + 0.035, dk, dk + 0.17); across('p', uB, uB + 0.24, dh, dk + 0.17, dk + 0.205); u = uB + 0.18; z = dk + 0.18; }
    else if (n === 5) {   // a flat tray off the trunk's edge, its lip turned up all round
      across('p', uB - 0.1, uB + 0.3, dh, dk + 0.03, dk + 0.075); across('p', uB + 0.06, uB + 0.34, dh * 0.8, dk - 0.01, dk + 0.03);
      across('k', uB - 0.14, uB - 0.08, dh + 0.01, dk + 0.045, dk + 0.15); sym('k', uB - 0.14, uB + 0.2, dh - 0.03, dh + 0.01, dk + 0.045, dk + 0.12); u = uB + 0.05; z = dk + 0.08; }
    else {
      const sp = Math.min(G.hw, dh + 0.1) - 0.02;
      sym('k', uB + 0.12, uB + 0.2, dh * 0.5, dh * 0.5 + 0.03, dk, dk + 0.34);   // swan-neck stands
      across('k', uB - 0.06, uB + 0.26, sp, dk + 0.32, dk + 0.36);              // the blade
      across('k', uB - 0.065, uB - 0.05, sp, dk + 0.36, dk + 0.385);            // its gurney flap
      sym('k', uB - 0.08, uB + 0.28, sp, sp + 0.012, dk + 0.25, dk + 0.42);     // end plates
      u = uB + 0.18; z = dk + 0.34;
    }
    item(t.wing, u, z);
  }
  if (t.splitter) {
    const n = tn.splitter, um = G.uMax, lo = G.lowF, h = G.hwF - 0.04, z0 = Math.max(zMin, lo - 0.08);
    across('k', um - 0.22, um - 0.005, h - 0.02, z0 + 0.012, lo + 0.015);   // the dam
    if (n >= 2) across('k', um - 0.32, um + (n === 3 ? 0.11 : 0.06), h, z0, z0 + 0.016);   // the blade
    if (n === 3) {   // stays and two dive planes a side
      sym('k', um + 0.05, um + 0.07, 0.36, 0.38, z0 + 0.016, lo + 0.06);
      sym('k', um - 0.13, um - 0.01, h - 0.03, h + 0.05, lo + 0.14, lo + 0.152); sym('k', um - 0.11, um - 0.01, h - 0.03, h + 0.04, lo + 0.22, lo + 0.232);
    }
    item(t.splitter, um - 0.1, z0 + 0.04);
  }
  if (t.skirts) {
    const h = G.hwMid, zs = G.sill, u0 = G.uR + r0 * 1.15 + 0.06, u1 = G.uF - r0 * 1.15 - 0.06;
    if (tn.skirts === 2) {   // two chrome pipes a side, one over the other, a slotted shield on the top one and a dark tip
      const zp = Math.max(zMin + 0.02, zs - 0.06), e = h + 0.075;
      sym('c', u0 + 0.06, u1 - 0.02, h - 0.01, e, zp + 0.07, zp + 0.13); sym('c', u0 + 0.02, u1 - 0.1, h - 0.01, e, zp, zp + 0.06);
      for (let k = 0, uu = u0 + 0.22; uu < u1 - 0.3 && k < 9; k++, uu += 0.14) sym('k', uu, uu + 0.05, h, e + 0.006, zp + 0.085, zp + 0.115);
      sym('k', u0 - 0.01, u0 + 0.021, h, e - 0.01, zp + 0.01, zp + 0.05);
    } else if (B.truck) {   // running boards on brackets
      const zb = Math.max(zMin, zs - 0.12);
      sym('k', u0 + 0.05, u1 - 0.05, h, h + 0.16, zb, zb + 0.035);
      for (const uu of [u0 + 0.12, u1 - 0.16]) sym('k', uu, uu + 0.04, h - 0.04, h + 0.02, zb, zs + 0.02);
    } else sym('p', u0, u1, h - 0.02, h + 0.025, Math.max(zMin, zs - 0.09), zs + 0.05);
    item(t.skirts, G.mid, zs - 0.05);
  }
  if (t.flares) {   // an arch over each wheel, out past the wider tire: black plastic, or body-colored overfenders
    const wide = tn.flares === 2, k = wide ? 'p' : 'k';
    for (const ua of G.axles) {
      const hA = G.hwAt(ua), out = Math.max(hA + (wide ? 0.07 : 0.04), G.track + dv + G.tw + dtw + 0.015), zt = 2 * r0 + 0.01, zh = zt + (wide ? 0.1 : 0.06);
      sym(k, ua - R * 1.2, ua + R * 1.2, hA - 0.03, out, zt, zh);
      sym(k, ua + R * 1.02, ua + R * 1.2 + 0.03, hA - 0.03, out, r0 * 0.8, zt);
      sym(k, ua - R * 1.2 - 0.03, ua - R * 1.02, hA - 0.03, out, r0 * 0.8, zt);
    }
    item(t.flares, G.mid, 2 * r0);
    if (fl.tire) items.push({kg: 4 * fl.tire, df: 0, dfF: 0, dfR: 0, cda: 0, u: G.mid, z: r1, abs: true});
  }
  if (t.ride) {
    // A lift shows its longer shocks in the gap (from the axle, on the ground, up into the body)
    if (dzS > 0) for (const ua of G.axles) sym('am', ua - 0.035, ua + 0.035, G.track - G.tw - 0.1, G.track - G.tw - 0.05, r1 - rideDz, 2 * r0 + 0.12);
    item(t.ride, G.mid, r0 + 0.05);
  }
  if (t.rims) items.push({kg: 4 * ((rim.rim || 0) + (rim.tire || 0)), df: 0, dfF: 0, dfR: 0, cda: rim.cda || 0, u: G.mid, z: r1, abs: true});
  if (tn.rack === 6) {   // the sport bar: two uprights in the bed right behind the cab, a top tube over the roof and four lamps on it
    const b = G.bed, u1 = b.u1 - 0.06, h = b.hw - 0.05, zt = G.roofZ + 0.07;
    sym('c', u1 - 0.06, u1, h - 0.06, h, b.top - 0.3, zt); across('c', u1 - 0.06, u1, h, zt - 0.06, zt); sym('c', u1 - 0.5, u1 - 0.06, h - 0.05, h - 0.005, b.top + 0.02, b.top + 0.07);
    for (const v of [0.18, 0.52]) { sym('k', u1 - 0.1, u1 - 0.01, v - 0.085, v + 0.085, zt, zt + 0.17); sym('hl', u1 - 0.01, u1 + 0.005, v - 0.07, v + 0.07, zt + 0.015, zt + 0.155); }
    lit(t.rack, [0.18, 0.52], u1, zt + 0.085);
    item(t.rack, u1 - 0.05, G.roofZ - 0.2);
  } else if (t.rack) {
    const n = tn.rack;
    let zr = G.roofZ, L0 = G.ru0 + 0.06, L1 = G.ru1 - 0.06, w = G.rhw - 0.06, kRack = t.rack;
    if ((n === 3 || n === 4) && B.kind === 'pickup' && G.bed) {   // a bed rack: the box or tent rides over the bed at cab-roof height
      const b = G.bed, zt = Math.max(G.roofZ - 0.02, b.top + 0.35), bw = b.hw - 0.01;
      for (const uu of [b.u0 + 0.06, b.u1 - 0.12]) { sym('k', uu, uu + 0.05, bw - 0.05, bw, b.top, zt); across('k', uu, uu + 0.05, bw, zt, zt + 0.05); }
      sym('k', b.u0 + 0.06, b.u1 - 0.07, bw - 0.05, bw, zt, zt + 0.04);
      zr = zt + 0.05; L0 = b.u0 + 0.12; L1 = b.u1 - 0.1; w = bw;
      kRack = Object.assign({}, t.rack, {cda: t.rack.cda * 0.6});   // (in the cab's wake)
    } else {
      for (const uu of [L0 + 0.12, L1 - 0.18]) { sym('k', uu, uu + 0.05, w - 0.05, w, zr, zr + 0.05); across('k', uu, uu + 0.05, w, zr + 0.05, zr + 0.075); }   // feet and crossbars
      zr += 0.075;
      if (n <= 2) {   // the basket
        sym('k', L0, L1, w - 0.03, w, zr, zr + 0.04); across('k', L0, L0 + 0.03, w, zr, zr + 0.04); across('k', L1 - 0.03, L1, w, zr, zr + 0.04);
        for (const f of [0.33, 0.66]) { const uu = L0 + (L1 - L0) * f; across('k', uu, uu + 0.025, w, zr, zr + 0.02); }
        if (n === 2) { across('k', L1 - 0.1, L1 - 0.02, w - 0.06, zr + 0.04, zr + 0.11); across('hl', L1 - 0.02, L1 - 0.005, w - 0.08, zr + 0.05, zr + 0.1); lit(t.rack, [0, w * 0.35, w * 0.7], L1, zr + 0.075); }
      }
    }
    if (n === 3) { const len = Math.min(1.9, L1 - L0), uc = (L0 + L1) / 2, bw = Math.min(0.42, w - 0.05);
      across('k', uc - len / 2, uc + len / 2, bw, zr, zr + 0.3); across('k', uc - len / 2 + 0.08, uc + len / 2 - 0.14, bw - 0.04, zr + 0.3, zr + 0.36); }
    if (n === 4) { const bw = Math.min(0.62, w);
      across('k', L0, L1, bw, zr, zr + 0.06); across('gn', L0 + 0.03, L1 - 0.03, bw - 0.03, zr + 0.06, zr + 0.2); across('k', L0 - 0.01, L1 + 0.01, bw + 0.01, zr + 0.2, zr + 0.25); }
    if (n === 5) {   // two boards on the crossbars, longer than the roof, a stringer down the middle of each
      const uc = (L0 + L1) / 2, len = clamp((L1 - L0) * 1.35, 1.7, 2.5), bw = Math.min(0.24, w / 2 - 0.03);
      for (const [s, k] of [[1, 'db'], [-1, 'w']]) { const v = s * (bw + 0.02); box(k, uc - len / 2, uc + len / 2, v - bw, v + bw, zr + 0.01, zr + 0.065); box(k, uc + len / 2, uc + len / 2 + 0.14, v - bw * 0.6, v + bw * 0.6, zr + 0.02, zr + 0.075);
        box('k', uc - len / 2 + 0.02, uc + len / 2 + 0.1, v - 0.012, v + 0.012, zr + 0.06, zr + 0.078); box('k', uc - len / 2 + 0.1, uc - len / 2 + 0.24, v - 0.01, v + 0.01, zr + 0.06, zr + 0.2); }
    }
    item(kRack, (L0 + L1) / 2, zr + (n >= 3 ? 0.15 : 0.04));
  }
  if (t.hood) {
    const w0 = G.wsU;
    if (tn.hood === 3) {   // tall and black, its mouth open to the front
      const uc = w0 + Math.min(0.75, 0.48 * G.hoodLen), hz = G.hoodAt(uc);
      across('k', uc - 0.3, uc + 0.16, 0.2, hz - 0.02, hz + 0.1); across('k', uc - 0.12, uc + 0.2, 0.22, hz + 0.1, hz + 0.145); across('i', uc + 0.16, uc + 0.175, 0.17, hz + 0.015, hz + 0.1); sym('k', uc + 0.16, uc + 0.2, 0.18, 0.22, hz, hz + 0.1);
      item(t.hood, uc, hz);
    } else if (tn.hood === 1) {
      const uc = w0 + Math.min(0.7, 0.45 * G.hoodLen), hz = G.hoodAt(uc);
      across('p', uc - 0.22, uc + 0.17, 0.24, hz - 0.01, hz + 0.06); across('k', uc + 0.17, uc + 0.18, 0.2, hz + 0.008, hz + 0.052);
      item(t.hood, uc, hz);
    } else {   // a raised cowl, open toward the windshield
      const hz = G.hoodAt(w0 + 0.15), hz2 = G.hoodAt(w0 + 0.45);
      across('p', w0 + 0.02, w0 + 0.32, 0.3, hz - 0.01, hz + 0.06); across('p', w0 + 0.32, w0 + 0.6, 0.27, hz2 - 0.01, hz2 + 0.03);
      across('k', w0 + 0.01, w0 + 0.02, 0.26, hz + 0.008, hz + 0.052);
      item(t.hood, w0 + 0.3, hz);
    }
  }
  if (t.bumper) {
    const um = G.uMax, lo = G.lowF, nt = G.noseTop, h = G.hwF;
    const hoop = (u0, zb, zt, wv) => { sym('k', u0, u0 + 0.045, wv - 0.05, wv, zb, zt); across('k', u0, u0 + 0.045, wv, zt - 0.045, zt); };
    if (tn.bumper === 1) {
      if (B.truck) { hoop(um + 0.03, lo + 0.02, nt + 0.08, 0.34); across('k', um + 0.03, um + 0.075, 0.34, (lo + nt) / 2, (lo + nt) / 2 + 0.04); sym('k', um - 0.01, um + 0.06, 0.34, h - 0.06, lo + 0.06, lo + 0.1); }
      else { hoop(um + 0.02, lo + 0.04, Math.min(nt + 0.03, lo + 0.45), 0.3); across('k', um + 0.02, um + 0.06, 0.3, lo + 0.15, lo + 0.18); }
      item(t.bumper, um + 0.05, (lo + nt) / 2);
    } else {   // a plate bumper, the winch in its middle, red shackles and a hoop over the grille
      across('k', um - 0.12, um + 0.1, h + 0.01, Math.max(zMin, lo - 0.04), lo + 0.24);
      across('i', um + 0.1, um + 0.2, 0.2, lo + 0.05, lo + 0.17); across('c', um + 0.2, um + 0.21, 0.08, lo + 0.09, lo + 0.13);
      sym('tl', um + 0.1, um + 0.15, h * 0.55, h * 0.55 + 0.05, lo + 0.02, lo + 0.09);
      hoop(um + 0.04, lo + 0.24, nt + 0.08, 0.32);
      item(t.bumper, um, lo + 0.12);
    }
  }
  if (t.lamps) {   // on the bumper, out past a bull bar if there is one
    const bar = tn.bumper, um = G.uMax + (bar === 2 ? 0.1 : bar ? 0.08 : 0), lo = G.lowF, zc = clamp(lo + 0.16 + (bar === 2 ? 0.16 : 0), 0.3, Math.max(0.34, G.noseTop - 0.02));
    const lamp = (v, h) => { sym('k', um - 0.05, um + 0.07, v - h, v + h, zc - h, zc + h); sym('c', um + 0.07, um + 0.078, v - h, v + h, zc - h, zc + h); sym('hl', um + 0.076, um + 0.088, v - h * 0.84, v + h * 0.84, zc - h * 0.84, zc + h * 0.84); };
    const q1 = Math.min(0.42, G.hwF - 0.2), q2 = Math.min(0.24, (G.hwF - 0.12) / 3); lit(t.lamps, tn.lamps === 1 ? [q1] : [q2 * 0.5 + 0.005, q2 * 1.5 + 0.015], um + 0.085, zc, true);
    if (tn.lamps === 1) lamp(q1, 0.075);
    else { const q = q2; lamp(q * 0.5 + 0.005, q * 0.46); lamp(q * 1.5 + 0.015, q * 0.46); across('k', um - 0.04, um + 0.03, q * 2, zc - q * 0.46 - 0.03, zc - q * 0.46); }
    item(t.lamps, um, zc);
  }
  if (t.flaps) {
    const rally = tn.flaps === 2, zb = Math.max(zMin, rally ? 0.05 : 0.12), v0 = G.track + dv - G.tw - dtw, v1 = G.track + dv + G.tw + dtw + 0.01;
    for (const ua of G.axles) { const uu = ua - R * 1.1; sym(rally ? 'w' : 'k', uu - 0.012, uu, v0, v1, zb, 2 * r0 * (rally ? 0.9 : 0.8)); }
    item(t.flaps, G.mid, r0);
  }
  const bar = +sig[COSM_CATS.length] || 0;
  if (bar) { const Q = barGeom(id, bar, rideDz); parts.push(...barParts(id, bar, rideDz)); item(PART_TIERS.wheelie.tiers[bar], G.uR - Q.L * 0.6, 0.25); }
  if (t.tint) item(t.tint, (G.ru0 + G.ru1) / 2, Math.max(G.roofZ, 1) - 0.25);
  // The wheels as drawn: radius, tire half-width (0: the car's own), extra track each side, and the rim's look
  let ws = null;
  if (t.rims || dv || dtw || rr !== 1) {
    ws = {r: r1, w: dtw ? G.tw + dtw : 0, track: dv};
    if (rim.style) Object.assign(ws, {style: rim.style, spokes: rim.spokes || 5, hub: rim.hub, n: rim.n || 8, face: rim.face || 0.62});   // (style: smoothWheelMesh, 200, and WHEEL_X there)
  }
  const topId = tn.top && COSM_TOPS[id] && COSM_TOPS[id][tn.top] ? COSM_TOPS[id][tn.top].id : null;   // (the car drawn with its top changed)
  X = {key, sig, t, tn, G, B, items, r1, rr, dzS, dv, dtw, topId, cosmKey: key, cosmParts: parts.length ? parts : null, rideDz, wheelStyle: ws, auxBeams: aux.length ? aux : null,
    glass: t.tint ? t.tint.glass : null, glassSvg: t.tint ? t.tint.svg : null};
  if (COSM_BUILT.size > 300) COSM_BUILT.clear();
  COSM_BUILT.set(key, X);
  return X;
}
// The fitted parts' totals: kg, downforce on each axle at 100 mph (a part's downforce is split by where it sits between
// the axles: one behind the rear axle pushes the tail down and lifts the nose by the lever), and drag area
function cosmTotals(X) {
  const G = X.G, o = {kg: 0, F: 0, R: 0, cda: 0};
  for (const it of X.items) {
    o.kg += it.kg; o.cda += it.cda; o.F += it.dfF; o.R += it.dfR;
    if (it.df) { const kF = clamp((it.u - G.uR) / (G.uF - G.uR), -0.5, 1.5); o.F += it.df * kF; o.R += it.df * (1 - kF); }
  }
  return o;
}
// Put a mod set's cosmetic parts on the live car (CFG), after the tuning parts (the end of applyMods)
function applyCosmetics(id, m) {
  const X = cosmBuild(id, m);
  if (!X) return;
  const t = X.t, G = X.G, Tt = cosmTotals(X), M0 = CFG.mass, wb = CFG.wb, a0 = CFG.a, h0 = CFG.cgH ?? 0.8, uF = G.uF;
  // Mass and where it sits: the stock car's own CG rises with the springs (most of the weight is on them) and with
  // taller tires; each part adds its mass where it is. That sets the axle loads (a, b), the CG height and the yaw inertia.
  let M = M0, mA = M0 * a0, mZ = M0 * (h0 + 0.88 * X.dzS + X.r1 - G.r);
  for (const it of X.items) { M += it.kg; mA += it.kg * (uF - it.u); mZ += it.kg * (it.abs ? it.z : it.z + X.rideDz); }
  const a1 = mA / M, h1 = mZ / M;
  let Iz = CFG.Iz + M0 * (a1 - a0) ** 2;
  for (const it of X.items) Iz += it.kg * (uF - it.u - a1) ** 2;
  // (cornering stiffness grows with the load on each axle, as applyCarDefaults sets it up)
  CFG.Cf *= M * (wb - a1) / (M0 * (wb - a0)); CFG.Cr *= M * a1 / (M0 * a0);
  CFG.mass = M; CFG.a = a1; CFG.b = wb - a1; CFG.Iz = Iz;
  // Drag: the stock body's drag force stays as it was, plus each part's (0.6125 = half the density of air)
  CFG.dragMul = (CFG.dragMul || 1) * M0 / M + Tt.cda * 0.6125 / (0.00035 * M);
  // Downforce on each axle, in N per (m/s)^2
  CFG.dfF = Tt.F / COSM_VREF ** 2; CFG.dfR = Tt.R / COSM_VREF ** 2;
  // Ride height and track: weight transfer in a turn goes with CG height over track (CFG.llt), the lean with CG height
  const rd = t.ride || {}, fl = t.flares || {}, rim = t.rims || {};
  CFG.cgH = h1;
  CFG.llt = (CFG.llt || 0) * clamp(h1 / h0 * G.track / (G.track + X.dv), 0.6, 1.6);
  CFG.bodyRoll = (CFG.bodyRoll || 0) * (0.02 + 0.08 * h1) / (0.02 + 0.08 * h0) * (rd.roll || 1);
  // Grip and tire stiffness: wider tires, plus-size wheels, the stance; big off-road tires on pavement
  let grip = (fl.grip || 1) * (rim.grip || 1) * (rd.grip || 1);
  if (rim.road && !TIRE_CATS.some(c => tierOf(m[c]))) grip *= rim.road;
  const stiff = (fl.stiff || 1) * (rim.stiff || 1) * (rd.stiff || 1);
  CFG.muF *= grip; CFG.muR *= grip; CFG.Cf *= stiff; CFG.Cr *= stiff;
  if (rim.offGrip) { CFG.dirtGrip = Math.max(CFG.dirtGrip || 0.62, rim.offGrip); CFG.dirtDrag = Math.min(CFG.dirtDrag ?? 1.2, rim.offDrag) * 0.9; }
  if (rd.dirtDrag) CFG.dirtDrag = (CFG.dirtDrag ?? 1.2) * rd.dirtDrag;
  if (rd.dirtGrip) CFG.suspDirt = (CFG.suspDirt || 1) * rd.dirtGrip;
  // Wheels: the rolling radius is the gearing (the speedometer is recalibrated, so speeds read true). Their extra
  // weight has to be spun up too: rotating inertia as mass at the tread, a rim's at about half the radius (x0.25), a
  // tire's at about 0.87 of it (x0.75); the driven wheels' share slows wheelspin (CFG.mw)
  CFG.r = X.r1;
  CFG.mRot = 4 * (0.25 * (rim.rim || 0) + 0.75 * ((rim.tire || 0) + (fl.tire || 0)));
  CFG.mw = Math.max(30, (CFG.mw || 60) + (CFG.drive === 'awd' ? 1 : 0.5) * CFG.mRot);
  // The eye and the wading depth go up and down with the body
  if (X.rideDz) { CFG.eyeH = (CARS[id].eyeH || CAM_H) + X.rideDz; if (CFG.wade) CFG.wade += X.rideDz; }
  if (t.hood && t.hood.cool && !CFG.electric) CFG.coolDrop = (CFG.coolDrop || 0) + t.hood.cool;
  Object.assign(CFG, {cosmParts: X.cosmParts, cosmKey: X.cosmKey, rideDz: X.rideDz, wheelStyle: X.wheelStyle, glass: X.glass, topId: X.topId, auxBeams: X.auxBeams, brakeFan: rim.fan || 0, guard: (t.bumper && t.bumper.guard) || 0, flaps: (t.flaps && t.flaps.keep) || 0});
  CFG.modNames = (CFG.modNames || []).concat(cosmNames(id, m));
}
// An extra lamp on the nose that a crash has smashed (D: the car's dents): it goes with the headlamps, and is mended with them
const auxDead = (L, D) => !!(D && L.nose && dentDepth(D, L.u, L.v, L.z, DENT_LAMPF, true) > 0.05);
// Another car's look (a ghost's, an online player's): the drawing fields, or null
const cosmOpt = (id, m) => cosmBuild(id, m);
// The online packet carries the tiers as a string of digits
const cosmPack = (id, m) => cosmSig(id, m);
function cosmUnpack(id, s) {
  if (typeof s !== 'string' || !/^\d{1,16}$/.test(s) || !CARS[id]) return null;
  const m = {};
  COSM_CATS.forEach((c, i) => { if (+s[i]) m[c] = +s[i]; }); m.wheelie = +s[COSM_CATS.length] || 0;
  return cosmBuild(id, m);
}
// A copy of a car for sideSvg with its cosmetic parts on (the body moved by the ride height, the extra parts, the
// wheels and the glass); just the car in its paint when nothing is fitted
function cosmView(id, m, paint) {
  const car0 = CARS[id], X0 = car0 && car0.shape && cosmBuild(id, m), car = X0 && X0.topId ? CARS[X0.topId] : car0;   // (a top changed: its copy)
  const base = paint ? Object.assign({}, car, {paint}) : car, X = X0;
  if (!X) return base;
  const sh = car.shape, dz = X.rideDz, up = p => [p[0], p[1], p[2], p[3], p[4], p[5] + dz, p[6] + dz];
  const parts = sh.parts.map(p => p[0] === 'wc' ? p : up(p)).concat(X.cosmParts ? X.cosmParts.map(up) : []), ws = X.wheelStyle;
  return Object.assign({}, base, {r: X.r1, glass: X.glassSvg || undefined, shape: Object.assign({}, sh, {parts, rimSvg: ws && ws.style ? cosmRimSvg(ws) : null})});
}
// The card picture's wheel face (sideSvg calls it per wheel). Every circle is written fill first, so rigCar's wheel
// finder (which looks for cx first) skips them; spokes are a dashed ring.
function cosmRimSvg(ws) {
  return (x, y, R) => {
    const f = (ws.face || 0.62) * R, at = `cx="${x}" cy="${y}"`, dark = '#1b1b1b';
    const disc = (col, rr) => `<circle fill="${col}" r="${rr.toFixed(1)}" ${at}/>`;
    const ring = (rr, n, on, col, w) => { const seg = 2 * Math.PI * rr / n; return `<circle fill="none" stroke="${col}" stroke-width="${w.toFixed(1)}" stroke-dasharray="${(seg * on).toFixed(2)} ${(seg * (1 - on)).toFixed(2)}" r="${rr.toFixed(1)}" ${at}/>`; };
    if (WHEEL_X[ws.style]) {   // (the metal as arcs of a thick ring over the dark, from the same pattern as the 3D wheels)
      const Z = WHEEL_X[ws.style], q = f * 0.88, lip = Z.lip === 'chrome' ? '#e4e5e2' : ws.hub;
      const arcs = wheelRuns(ws.style, ws.spokes).map(([a, b]) => `<path fill="${ws.hub}" d="M${x} ${y}L${(+x + Math.cos(a * 6.2832) * q).toFixed(1)} ${(+y + Math.sin(a * 6.2832) * q).toFixed(1)}A${q.toFixed(1)} ${q.toFixed(1)} 0 0 1 ${(+x + Math.cos(b * 6.2832) * q).toFixed(1)} ${(+y + Math.sin(b * 6.2832) * q).toFixed(1)}Z"/>`).join('');
      return disc(lip, f) + disc('#26282b', q) + arcs + disc(Z.cap === 'chrome' ? '#c9cac5' : dark, f * 0.18);
    }
    let s = disc(ws.hub, f);
    if (ws.style === 'alloy') s += ring(f * 0.58, ws.spokes, 0.55, dark, f * 0.62);
    else if (ws.style === 'dish') s += disc(tint(ws.hub, -0.3), f * 0.72) + ring(f * 0.42, 10, 0.4, dark, f * 0.32);
    else if (ws.style === 'steel') s += ring(f * 0.56, 8, 0.3, dark, f * 0.13);
    else if (ws.style === 'truck') s += ring(f * 0.88, 16, 0.35, '#9a9a96', f * 0.09) + ring(f * 0.5, 6, 0.4, dark, f * 0.3);
    return s + disc(dark, f * 0.16);
  };
}
// The box model's parts with the cosmetic ones (140-trees.js): the body moved by the ride height, the extra parts after
// the car's own so a damage plan's indexes still hold. Kept per parts list and build.
const COSM_BOXP = new WeakMap();
function cosmBoxParts(parts, X) {
  let byKey = COSM_BOXP.get(parts);
  if (!byKey) COSM_BOXP.set(parts, byKey = new Map());
  const key = X.cosmKey + '|' + X.rideDz;
  let out = byKey.get(key);
  if (!out) {
    const dz = X.rideDz || 0, up = p => [p[0], p[1], p[2], p[3], p[4], p[5] + dz, p[6] + dz];
    out = (dz ? parts.map(up) : parts.slice()).concat(X.cosmParts ? X.cosmParts.map(up) : []);
    if (byKey.size > 8) byKey.clear();
    byKey.set(key, out);
  }
  return out;
}
// The box wheels' colors with a cosmetic rim: its color, sector count and size (the rim's share of the radius)
function cosmWheelLook(sh, ws) {
  const W = wheelLook(sh);
  const Z = ws && WHEEL_X[ws.style];
  if (Z) return Object.assign({}, W, {x: ws.style, spokes: ws.spokes, a: ws.hub, b: '#26282b', lip: Z.lip === 'chrome' ? '#dfe0dc' : tint(ws.hub, -0.12), cap: Z.cap === 'chrome' ? '#c2c4c0' : '#232220', face: ws.face});
  return ws && ws.hub ? Object.assign({}, W, {a: ws.hub, b: tint(ws.hub, -0.42), n: ws.n || W.n, face: ws.face}) : W;
}
// A damage plan's patches moved up or down with the body
const COSM_PLANS = new WeakMap();
function cosmShiftPlan(plan, dz) {
  let e = COSM_PLANS.get(plan);
  if (!e || e.dz !== dz) COSM_PLANS.set(plan, e = {dz, plan: Object.assign({}, plan, {patches: plan.patches.map(q => Object.assign({}, q, {z0: q.z0 + dz, z1: q.z1 + dz}))})});
  return e.plan;
}
// The fitted parts in a line of words, for the panel and Bill's Shop
function cosmSummary(id, m) {
  const X = cosmBuild(id, m);
  if (!X) return 'Stock: no cosmetic parts fitted.';
  const C = CARS[id], T = cosmTotals(X), cda0 = C.mass * 0.00035 * (C.dragMul || 1) / 0.6125, out = [];
  if (Math.round(T.kg)) out.push(`${T.kg > 0 ? '+' : ''}${Math.round(T.kg)} kg`);
  if (Math.abs(X.rideDz) >= 0.005) out.push(`sits ${Math.round(Math.abs(X.rideDz) * 100)} cm ${X.rideDz > 0 ? 'higher' : 'lower'}`);
  if (Math.abs(T.F) >= 1 || Math.abs(T.R) >= 1) out.push(`downforce at ${UNITS === 'kph' ? '160 km/h' : '100 mph'}: ${Math.round(T.F)} N front, ${Math.round(T.R)} N rear`);
  if (Math.abs(T.cda) > 0.001) out.push(`drag ${T.cda > 0 ? '+' : ''}${Math.round(T.cda / cda0 * 100)}%`);
  if (X.rr !== 1) out.push(`gearing ${+((X.rr - 1) * 100).toFixed(1)}% longer`);
  return out.join(' · ') || 'Looks only.';
}

// ---- Test Track: the "Cosmetic mods" panel on each car card (carCardHtml puts it after "Mods and tuning") ----
const TT_CINFO = new Set();   // which rows have their details open ("car:category")
function cosmCardHtml(id) {
  if (!cosmCatsFor(id).length) return '';
  return `<details class="tt-cosm"><summary class="tt-modbtn"><svg class="ic"><use href="#ic-wing"/></svg><span>Cosmetic mods</span><span class="tt-modn tt-cosmn"></span></summary><div class="mods" data-cosmcar="${id}"></div></details>`;
}
function buildCosmLists(root = document) { root.querySelectorAll('[data-cosmcar]').forEach(cosmBox); }
// One car's panel: a line of what the parts add up to, then a row of chips per category (S, 1, 2...) with an i button
// for the cards that explain each tier, as the tuning parts have
function cosmBox(box) {
  const id = box.dataset.cosmcar, m = ttMods(id), kind = COSM_KIND_NAME[cosmBody(id).kind];
  const rows = cosmCatsFor(id).map(cat => {
    const T = COSM_TIERS[cat], cur = cosmTier(id, m, cat), shown = TT_CINFO.has(id + ':' + cat);
    const tiers = T.tiers.slice(0, cosmTierCount(id, cat)).map((_, n) => ({n, tv: cosmTierOf(id, cat, n), fits: cosmFits(id, cat, n), open: partUnlocked(id, cat, n)}));
    return `<div class="tt-part"><svg class="ic"><use href="#ic-${T.icon}"/></svg><span>${T.name}</span><div class="tt-chips">` +
      tiers.map(o => `<button type="button" class="t${o.n}${o.n === cur ? ' on' : ''}" data-ctier="${cat}:${o.n}" title="${cbEsc(o.tv.name + ': ' + (!o.fits ? 'does not fit a ' + kind : !o.open ? 'locked, buy it in the career' : o.tv.stat))}"${o.fits && o.open ? '' : ' disabled'}>${o.n || 'S'}</button>`).join('') +
      `<button type="button" class="tt-more${shown ? ' on' : ''}" data-cmore="${cat}" title="What each one does" aria-expanded="${shown}">i</button></div></div>` +
      `<div class="tt-info"${shown ? '' : ' hidden'}>` + tiers.map(o => `<button type="button" class="tt-tier t${o.n}${o.n === cur ? ' on' : ''}" data-ctier="${cat}:${o.n}"${o.fits && o.open ? '' : ' disabled'}>
        <span class="lv">${o.n ? 'OPTION ' + o.n : 'STOCK'}${o.n === cur ? ' · FITTED' : !o.fits ? ' · DOES NOT FIT' : !o.open ? ' · LOCKED' : ''}</span>
        <b>${o.tv.name}</b><span class="stat">${o.tv.stat || ''}</span><small>${o.tv.note || ''}</small></button>`).join('') + '</div>';
  }).join('');
  box.innerHTML = (DEV ? '' : '<div class="sub" style="font-size:11.5px">Cosmetic parts unlock as you buy them for this model in the career.</div>') +
    `<div class="tt-csum">${cosmSummary(id, m)}</div>` + rows;
  const n = COSM_CATS.filter(c => cosmTier(id, m, c)).length, el = box.parentElement.querySelector('.tt-cosmn');
  if (el) { el.textContent = n ? n + ' fitted' : 'stock'; el.classList.toggle('on', n > 0); }
}
// The card's picture (and its family's, if it is the face) drawn again with the parts on
function cosmRefreshPics(id) {
  paintCard(id);
  const f = CB.byId[id];
  if (f) famRefresh(f);
}
document.addEventListener('click', e => {
  const more = e.target.closest('[data-cmore]');
  if (more) {
    const key = more.closest('[data-cosmcar]').dataset.cosmcar + ':' + more.dataset.cmore, open = !TT_CINFO.has(key);
    if (open) TT_CINFO.add(key); else TT_CINFO.delete(key);
    more.classList.toggle('on', open); more.setAttribute('aria-expanded', open);
    more.closest('.tt-part').nextElementSibling.hidden = !open;
    return;
  }
  const b = e.target.closest('[data-ctier]'), box = b && b.closest('[data-cosmcar]');
  if (!box || b.disabled) return;
  const id = box.dataset.cosmcar, [cat, raw] = b.dataset.ctier.split(':'), n = Number(raw), m = modsFor(id);
  if (!cosmFits(id, cat, n)) return;
  if (n) m[cat] = n; else delete m[cat];
  saveMods(); cosmBox(box); cosmRefreshPics(id);
});

// ---- Bill's Shop: a second rig, "Cosmetic mods", under the tuning parts (crBill puts it in) ----
let CR_COSM_CAT = 'wing';
function cosmShopHtml(car) {
  const r = rosterOf(car), id = r.body, cats = cosmCatsFor(id);
  if (!cats.length) return '';
  if (!cats.includes(CR_COSM_CAT)) CR_COSM_CAT = cats[0];
  const p = car.parts || {}, tm = tierMul(r.tier), G = cosmGeom(id), B = cosmBody(id), X = cosmBuild(id, p), dz = X ? X.rideDz : 0, r1 = X ? X.r1 : G.r;
  const ic = (name, cls = '') => `<svg class="ic ${cls}"><use href="#ic-${name}"/></svg>`;
  const pips = (lv, max) => `<span class="pips t${lv}">${Array.from({length: max}, (_, i) => `<i class="${i < lv ? 'f' : ''}"></i>`).join('')}</span>`;
  // The car on the lift with its parts on, cropped to itself as on the tuning rig (rigCar)
  const V = cosmView(id, p, car.paint || r.paint), ps = V.shape.parts.filter(q => q[4] > 0);
  const u0 = Math.min(...ps.map(q => q[1]), G.uR - r1), u1 = Math.max(...ps.map(q => q[2]), G.uF + r1), z1 = Math.max(...ps.map(q => q[6]));
  const x0 = 120 + u0 * 46 - 10, y0 = 92 - z1 * 46 - 8;
  const svg = sideSvg(V).replace(/viewBox="[^"]*"/, `viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${((u1 - u0) * 46 + 20).toFixed(1)} ${(100 - y0).toFixed(1)}"`);
  // Where each category's arrow points, in the picture's frame (sideSvg: x = 120 + 46 u, y = 92 - 46 z)
  const A = (u, z, abs) => [120 + u * 46, 92 - (z + (abs ? 0 : dz)) * 46];
  const wingAt = B.kind === 'pickup' && G.bed ? A(G.uBack + 0.05, G.bed.top + 0.02) : B.truck || G.hatch ? A(G.ru0, G.roofZ) : A(G.uBack + 0.15, G.deckZ + 0.05);
  const anc = {wing: wingAt, splitter: A(G.uMax, G.lowF), skirts: A(G.mid + 0.3, G.sill), flares: A(G.uF + G.r * 0.6, 2 * G.r + 0.03), ride: A(G.mid - 0.3, G.sill),
    rims: A(G.uR, r1, true), rack: A((G.ru0 + G.ru1) / 2, G.roofZ + 0.05), hood: A(G.wsU + 0.4, G.hoodAt(G.wsU + 0.4)), bumper: A(G.uMax, (G.lowF + G.noseTop) / 2),
    flaps: A(G.uR - r1 * 1.1, G.r * 0.9), tint: A(G.wsU - 0.45, G.roof ? G.roofZ - 0.2 : G.H - 0.15), top: A(G.wsU - 0.8, G.roof ? G.roofZ : G.H - 0.1), lamps: A(G.uMax, G.lowF + 0.16)};
  const tile = c => { const T = COSM_TIERS[c], lv = cosmTier(id, p, c), max = cosmTierCount(id, c) - 1;
    return `<button type="button" class="bs-cat t${lv}${c === CR_COSM_CAT ? ' on' : ''}" data-act="ccat" data-cat="${c}" data-anchor="${anc[c].map(v => v.toFixed(1)).join(',')}">
      ${ic(T.icon)}<span class="txt"><b>${T.name}</b><span class="sub">${cosmTierOf(id, c, lv).name}</span>${pips(lv, max)}</span></button>`; };
  const side = cats.map(c => ({c, x: anc[c][0], y: anc[c][1]})).sort((a, b) => a.x - b.x), half = Math.ceil(side.length / 2);
  const colL = side.slice(0, half).sort((a, b) => a.y - b.y), colR = side.slice(half).sort((a, b) => a.y - b.y);
  const rig = `<div class="bs-rig" id="bsRigC"><div class="col l">${colL.map(o => tile(o.c)).join('')}</div>
    <div class="car">${svg}<div class="lift"></div></div><div class="col r">${colR.map(o => tile(o.c)).join('')}</div><svg class="arrows"></svg></div>`;
  // The chosen category's tiers: stock and anything owned go on free, the rest is bought (and kept)
  const cat = CR_COSM_CAT, T = COSM_TIERS[cat], owned = ownedOf(car, cat), cur = cosmTier(id, p, cat);
  const cards = T.tiers.slice(0, cosmTierCount(id, cat)).map((_, n) => {
    const tv = cosmTierOf(id, cat, n), fits = cosmFits(id, cat, n), have = !n || owned.includes(n), price = (tv.price || 0) * tm, fitted = cur === n;
    const q = SM3.on && fits && !have && price ? csState(car, cat, n) : null;   // (the story: parts are ordered from Curb Appeal, 409-z-cosmetic-site.js, and fitted once they are here)
    const action = fitted ? '<span class="bs-fitted">Fitted</span>' : q && s3FindItem(car, csKey(cat, n)) ? `<button class="cr-btn" data-act="cosm" data-key="${cat}:${n}">Install</button>`
      : q && q.k === 'way' ? `<span class="sub">On order: ${s3DueHtml(q.it, true)}</span>`
      : q ? cartBtn(car, csKey(cat, n)) : !fits ? `<span class="sub">Does not fit a ${COSM_KIND_NAME[B.kind]}</span>`
      : have ? `<button class="cr-btn ghost" data-act="cosm" data-key="${cat}:${n}">${n ? 'Fit (owned)' : 'Refit stock'}</button>`
      : `<button class="cr-btn" data-act="cosm" data-key="${cat}:${n}"${CAREER.money >= price ? '' : ' disabled'}>${fmt$(price)}</button>`;
    return `<div class="bs-tier t${n}${fitted ? ' fit' : ''}"${fits ? '' : ' style="opacity:0.45"'}>
      <div class="cr-row"><span class="lv">${n ? 'OPTION ' + n : 'STOCK'}</span>${n ? pips(n, cosmTierCount(id, cat) - 1) : ''}</div>
      ${ic(T.icon, 'big')}<b>${tv.name}</b><span class="stat">${tv.stat || ''}</span><span class="sub">${tv.note || ''}</span>
      <div class="cr-row" style="margin-top:auto">${action}</div></div>`;
  }).join('');
  return `<h4 class="bs-h">${ic('wing')}Cosmetic mods</h4><p class="sub bs-csum">${cosmSummary(id, p)}${SM3.on ? ` New parts come from Curb Appeal. Put them in its cart here, and order on a garage computer, where you can also see them on the car first.` : ''}</p>${rig}<div class="bs-tiers">${cards}</div>`;
}
// Clicks in the cosmetic rig, caught on the way down: the change is made here and the career's own click handler then
// saves and redraws (it does that for any data-act it does not know). A purchase that cannot go ahead stops there.
$('career').addEventListener('click', e => {
  const b = e.target.closest('[data-act="ccat"], [data-act="cosm"]');
  if (!b || b.disabled) return;
  if (b.dataset.act === 'ccat') { CR_COSM_CAT = b.dataset.cat; return; }
  const c = CAREER.cars.find(x => x.uid === CR_BILL_CAR), [cat, raw] = (b.dataset.key || '').split(':'), n = Number(raw), r = c && rosterOf(c);
  if (!c || !COSM_TIERS[cat] || !cosmFits(r.body, cat, n)) { e.stopPropagation(); return; }
  if (SM3.on && SM3.shop && n && !ownedOf(c, cat).includes(n) && csPrice(c, cat, n) && !s3FindItem(c, csKey(cat, n))) { e.stopImmediatePropagation(); return; }
  if (SM3.on && SM3.shop) { e.stopImmediatePropagation(); return s3LightJob(c, 'cosm', {key: b.dataset.key}, cosmTierOf(r.body, cat, n).name); }   // (the story: you fit it yourself, 409-diy.js)
  if (!cosmFit(c, cat, n)) e.stopPropagation();
}, true);
function cosmFit(c, cat, n) {   // on the car: bought if it has to be, or in the story off the shelf, paid for already. false if there is no money, or no part
  const r = rosterOf(c); c.parts = c.parts || {};
  const owned = ownedOf(c, cat);
  if (n && !owned.includes(n)) {
    const price = (cosmTierOf(r.body, cat, n).price || 0) * tierMul(r.tier);
    if (SM3.on && price) {
      const it = s3FindItem(c, csKey(cat, n)); if (!it) return false;
      CAREER.inv.splice(CAREER.inv.indexOf(it), 1);
    } else if (CAREER.money < price) return false;
    else CAREER.money -= price;
    c.partsSpent = (c.partsSpent || 0) + price; owned.push(n);
  }
  if (n) c.parts[cat] = n; else delete c.parts[cat];
  return true;
}
