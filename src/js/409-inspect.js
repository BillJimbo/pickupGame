/* ---------- Looking a parked car over, on foot ---------- */
// Walk round a car standing somewhere and check it: five spots about its outline, each telling you the truth about one or
// two things, from the condition numbers the car really has (the ones it keeps once it is yours). Knows nothing about
// sellers or prices, so anything that leaves a car standing in the world can use it (the marketplace meetups do, 409-meetups).
//   inspectSpots(body)            the spots: {id, u, v (in the car's frame), sees (condition keys), act (for "E: ...")}
//   inspectTarget(o, x, y, yaw)   the one a walker at (x, y) looking along yaw is in front of, or null; o: {x, y, h, body}
//   inspectFact(car, key)         what it says there: {label, v (0-100), good (0-100, 100 the best), text}; car: a listing or
//                                 an owned car (id, engine, body, rust, oil, miles, tread, fuel or fuelPct, dents)
//   WEAR_CAR = car, right before drawOther, draws another car with that car's own wear (140, 203); clear it after
const INSPECT_KEYS = ['engine', 'body', 'rust', 'oil', 'tread'];
const INSPECT_SPOTS = {};
function inspectSpots(body) {
  if (INSPECT_SPOTS[body]) return INSPECT_SPOTS[body];
  const C = CARS[body], sh = C.shape || C.sideShape || {}, f = wkFoot(body), ax = sh.axles && sh.axles.length ? axleSpan(sh) : [f.u0 * 0.6, f.u1 * 0.6], mid = (ax[0] + ax[1]) / 2;
  const at = (id, u, v, sees, act) => ({id, u, v, sees, act});
  let L;
  if (C.horse) L = [at('engine', f.u1, 0, ['engine'], 'look it over'), at('body', mid, f.w, ['body'], 'check that side'), at('body', mid, -f.w, ['body'], 'check this side')];
  else if (sh.bike || sh.trike || f.u1 - f.u0 < 2.6) L = [at('engine', mid, -f.w, ['engine', 'oil'], 'check the engine'), at('body', mid, f.w, ['body', 'rust'], 'check the frame and bodywork'),
    at('tires', f.u0, 0, ['tread'], 'check the tires'), at('inside', f.u1, 0, ['miles', 'fuel'], 'check the gauges')];
  else {
    const back = C.mid || C.rearEngine, hood = at('engine', back ? f.u0 : f.u1, 0, ['engine', 'oil'], C.electric ? 'check the motor and battery' : back ? 'check the engine, in the back' : 'look under the hood');
    L = [hood, at('under', back ? f.u1 : f.u0, 0, ['rust'], 'look underneath'), at('inside', mid, -f.w, ['miles', 'fuel'], 'look inside'), at('body', mid, f.w, ['body'], 'check the body panels')];
    for (const u of ax) for (const s of [-1, 1]) L.push(at('tires', u, s * f.w, ['tread'], 'check the tires'));
  }
  return (INSPECT_SPOTS[body] = L);
}
function inspectTarget(o, x, y, yaw) {
  if (Math.abs(x - o.x) > 9 || Math.abs(y - o.y) > 9) return null;
  const c = Math.cos(o.h), s = Math.sin(o.h); let best = null, bs = 1e9;
  for (const q of inspectSpots(o.body)) {
    const dx = o.x + c * q.u - s * q.v - x, dy = o.y + s * q.u + c * q.v - y, d = Math.hypot(dx, dy), a = Math.abs(wrapA(Math.atan2(dy, dx) - yaw));
    if (d > 1.9 || a > 1.15) continue;
    const k = d + a * 1.2; if (k < bs) { bs = k; best = q; }
  }
  return best;
}
const inspectRung = (v, L) => L.find(q => v >= q[0])[1];
function inspectFact(car, key) {
  const r = rosterOf(car), C = CARS[r.body], horse = !!C.horse, ev = !!C.electric;
  if (key === 'miles') return {label: 'Odometer', v: null, good: 60, text: horse ? 'No odometer on this one.' : `The odometer says ${Math.round(car.miles).toLocaleString('en-US')} miles.`};
  if (key === 'fuel') {
    if (ev || horse) return {label: 'Fuel', v: null, good: 60, text: ''};
    const v = Math.round(car.fuelPct !== undefined ? car.fuelPct : tankLeft(car) / tankFor(r.body) * 100);
    return {label: 'Fuel', v, good: v, text: v < 12 ? 'The tank is all but empty.' : v < 40 ? 'About a quarter of a tank.' : 'Half a tank or better.'};
  }
  const v = Math.round(key === 'tread' ? treadOf(car) : car[key]), good = key === 'rust' ? 100 - v : v;
  let text;
  if (key === 'engine' && car.nr) text = dcFind(car);   // (it doesn't run: 409-nonrunners.js)
  else if (key === 'engine') text = inspectRung(v, horse ? [[70, 'Bright eyes, sound legs.'], [40, 'A bit long in the tooth.'], [-1, 'Tired, and favoring one leg.']]
    : ev ? [[80, 'The battery still holds nearly all of its charge.'], [55, 'The battery has lost some of its range.'], [30, 'The battery is well worn, and it whines.'], [-1, 'The battery is nearly done.']]
    : [[85, 'Clean and dry. It idles like a clock.'], [68, 'A little seepage, but it runs evenly.'], [50, 'Damp around the gaskets, and it ticks.'], [30, 'It smokes blue, and there is a knock at idle.'], [-1, 'It barely runs. Smoke, a knock and hardly any compression.']]);
  else if (key === 'oil') text = inspectRung(v, [[60, 'The oil is still the color of honey.'], [30, 'The oil is brown. Due soon.'], [12, 'The oil is black.'], [-1, 'The oil is black sludge. Nobody has changed it in years.']]);
  else if (key === 'rust') text = inspectRung(good, [[92, 'Solid underneath.'], [75, 'Some surface rust, nothing deep.'], [50, 'Rust along the sills and the arches.'], [-1, 'Rotten. You can see the ground through the floor.']]);
  else if (key === 'tread') text = inspectRung(v, [[70, 'Plenty of tread on the tires.'], [40, 'The tires are about half worn.'], [18, 'The tires are down near the wear bars.'], [-1, 'The tires are bald.']]);
  else {
    const L = carDents(car), bent = L ? panelsOf(L, r.body).map(q => PANEL_JOBS[q.id].name.toLowerCase()) : [];
    text = inspectRung(v, horse ? [[70, 'A shiny coat.'], [-1, 'The coat could use a brush.']] : [[88, 'Straight panels and good paint.'], [70, 'Scuffs and door dings.'], [50, 'Tired paint, and a few panels have been filled.'], [30, 'Beaten up all round.'], [-1, 'There is hardly a straight panel on it.']]);
    if (bent.length) text += ` Bent: ${bent.slice(0, 4).join(', ')}${bent.length > 4 ? ` and ${bent.length - 4} more` : ''}.`;
  }
  return {label: horse && key === 'engine' ? 'Health' : horse && key === 'body' ? 'Coat' : {engine: ev ? 'Battery' : 'Engine', body: 'Body', rust: 'Rust', oil: 'Oil life', tread: 'Tires'}[key], v, good, text};
}
// Dents for a car that has had a life before you, a few by its body condition, seeded: put on once, so what you see
// standing there is what you drive home (car.dents, and in dentLoss the share of the body's wear they stand for)
function inspectDents(car, rnd) {
  const id = rosterOf(car).body;
  if (car.dents || car.body >= 78 || !dentable(id)) return;
  const B = dentShape(id), r3 = x => Math.round(x * 1000) / 1000, L = [], n = car.body < 35 ? 3 : car.body < 58 ? 2 : 1, hard = 0.5 + 0.5 * (78 - car.body) / 78;
  for (let k = 0; k < n; k++) {
    const side = rnd() < 0.62, s = rnd() < 0.5 ? -1 : 1, d = (0.045 + rnd() * 0.06) * (side ? 1 : 1.35) * (0.7 + hard * 0.6), z = clamp(0.5 + rnd() * 0.2, 0.3, B.zn), scr = 0.3 + rnd() * 0.6;
    L.push((side ? [B.ra - 0.2 + rnd() * (B.fa - B.ra + 0.4), s * B.w, z, 0, -s, d, 0.35 + rnd() * 0.45, 0.42, 0.36, scr] : [s > 0 ? B.u1 : B.u0, (rnd() - 0.5) * 1.3 * B.w, z, -s, 0, d, 0.42, 0.55 + rnd() * 0.3, 0.45, scr]).map(r3));
  }
  if (!panelsOf(L, id).length) return;
  car.dents = L; car.dentLoss = Math.round(Math.min(24, (100 - car.body) * 0.42));
}
