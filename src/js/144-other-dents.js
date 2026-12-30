/* ---------- dents on other cars ---------- */
// Race rivals, traffic and parked cars bend where they are hit, by the same rules as yours (143-dents.js): dents, bumpers
// hanging or gone, smashed lamps, cracked glass, scraped paint. Only the look: their driving does not change. A car's dents
// hang on the car itself (c.dents, up to 5) and last until the drive ends or its place in the traffic goes to another driver
// (whoever reuses the object sets c.dents = null).
//   dentOther(c, nx, ny, sp, u, at)  c: any car {x, y, h, v, body, paint}; (nx, ny): the way THAT car was pushed (a unit
//     vector); sp: the closing speed, m/s; u: how far up that car it was touched, m from its middle; at: its {x, y, h}, for a
//     car that doesn't keep them itself (a racer: aiPose)
//   dentByYou(c, nx, ny, sp, end, at)  the same for one you ran into, end: which end of YOUR car touched
//   DENT_CAR = c, right before drawOther(...), draws c with its dents (drawOther clears it)
const DENT_OTHER_MAX = 5;
let DENT_CAR = null, DENT_RUNS = 0;
const dentRun = () => S.dentRun || (S.dentRun = ++DENT_RUNS);   // (a number for this drive: dents from an earlier one don't show)
function dentOther(c, nx, ny, sp, u, at) {
  if (!c || SHOWCASE || !(sp > 1.2) || !dentable(c.body)) return;
  if (!c.dents || c.dentRun !== dentRun()) { c.dents = []; c.dentRun = dentRun(); }
  const p = at || c;
  addDent(nx, ny, sp, 'car', u || 0, {x: p.x, y: p.y, h: p.h, v: c.v || 0, vy: 0, body: c.body, paint: c.paint, L: c.dents, max: DENT_OTHER_MAX});
}
function dentByYou(c, nx, ny, sp, end, at) {
  const p = at || c, x = S.x + Math.cos(S.h) * (end || 0) - p.x, y = S.y + Math.sin(S.h) * (end || 0) - p.y;
  dentOther(c, nx, ny, sp, x * Math.cos(p.h) + y * Math.sin(p.h), at);
}
// The dents to draw on the car drawOther is posing (S.x, S.y is where it stands), or null. Farther off a box model's dents are
// cut into bigger tiles (DENT_CELL), and past where they could be seen there are none.
function otherDentState(b) {
  const c = DENT_CAR;
  if (!c || !c.dents || !c.dents.length || c.dentRun !== S.dentRun) return null;
  const d = Math.hypot(S.x - CAMX, S.y - CAMY), low = LOWG() ? 0.6 : 1;
  if (d > 160 * low) return null;
  DENT_CELL = c.fine ? 0.18 : d > 70 * low ? 0.9 : d > 30 * low ? 0.45 : d > 12 * low ? 0.28 : 0.18;
  return dentState(c.dents, b);
}
