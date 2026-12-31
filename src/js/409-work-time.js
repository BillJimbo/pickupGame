/* ---------- the time a job takes ---------- */
// Work on your own car takes hours of the story's day (2026-12-31; the user asked if it passed time, and it only took as
// long as the hand work did). Where a customer brings in the same job (409-z-job-customers) the hours are the same. The
// bench's button and the corner of the hand work say how long; the clock moves when the job is done, never for tools put
// down or a bolt done over. Past 6 am the day turns over, as when you wait or stay up. Bill stays until you are finished.
const WORK_MIN = {
  svc: {oil: 40, patch: 30, tires: 60, engine: 420, battery: 40, starter: 90, pump: 100, trans: 300, fuel: 5},
  part: {engine: 480, box: 300, fi: 240, exhaust: 100, flywheel: 240, transmission: 210, suspension: 150, tyres: 60, dirt: 60, winter: 60, cooling: 90, nitrous: 90, brakes: 90, weight: 120, wheelie: 60, tow: 90},
  panel: {rough: 30, bumperF: 60, bumperR: 60, hood: 60, trunk: 60, fenderL: 90, fenderR: 90, doorL: 120, doorR: 120, quarterL: 180, quarterR: 180, lampsF: 40, lampsR: 30, glass: 90},
  paint: 360, cosm: 40, diag: 30, other: 60
};
// Minutes for a job as the car is now (cat: the kind of service, the panel, or the part's category)
function workMin(car, act, cat) {
  if (act === 'svc' && cat === 'rust') return 40 + 25 * clamp(Math.min(rustPatches(car), s3UniCount('svc:rust') || 99), 1, 10);   // (by the patches going on)
  if (act === 'svc' && cat === 'body') return Math.round((60 + clamp(100 - car.body, 0, 100) * 2.4) / 10) * 10;   // (by how bent it is)
  if (act === 'part' && cat === 'ecu') { const b = rosterOf(car).body, T = partTiersFor('ecu', b, (car.parts || {}).engine); return CARS[b].horse ? 10 : T === PART_TIERS.ecu || T === OVERCLOCK ? 30 : 45; }   // (a reflash, or a carburetor by ear)
  const W = WORK_MIN[act]; return typeof W === 'number' ? W : W && W[cat] || WORK_MIN.other;
}
const workCat = W => W.act === 'part' || W.act === 'cosm' ? (W.ds.key || '').split(':')[0] : W.ds && W.ds.kind;
const workMinOf = W => W.cust ? W.act === 'diag' ? WORK_MIN.diag : JC_JOBS[W.jk].min : workMin(W.car, W.act, workCat(W));
const workText = m => { const h = Math.floor(m / 60), r = Math.round(m % 60); return (h ? `${h} hr` : '') + (h && r ? ' ' : '') + (r || !h ? `${r} min` : ''); };
// The clock runs on. {say, turned}: words for the message, and whether a new day started
function workClock(min) {
  let notes = [], turned = false;
  CAREER.clock = s3Clock() + min;
  if (CAREER.clock >= S3_WAIT.turn) { notes = s3EndDay(); CAREER.clock -= 1440; turned = true; }
  notes.push(...s3DeliverDue());
  return {turned, say: ` That took ${workText(min)}: it's ${s3TimeText()}${turned ? `, day ${CAREER.day}` : ''}.${notes.length ? ' ' + notes.join(' ') : ''}`};
}
// The room again after the work. A new day brings what it brings: a phone call, a visitor, an auction car in the garage
function workShown(msg, C) {
  s3WorkShown(msg + C.say); GW.msgT = C.turned ? 8 : 6;
  if (!C.turned || s3Place() === 'bills') return;
  if (s3StoryDue()) return s3EnterUnit(GW.msg);
  const p = {x: GW.x, y: GW.y, yaw: GW.yaw, pitch: GW.pitch, msg: GW.msg, msgT: 8};
  s3GarAgain(); Object.assign(GW, p);
}
