/* ---------- dents ---------- */
// Real damage to your own car. Every crash (damageBody, 080) says which way it pushed the car, how fast it was closing
// and what it hit; addDent turns that into a dent in the car's own frame (u forward, v right, z up), kept in a short list:
// on a career or story car in the car itself (car.dents, saved), on any other drive in S.dents, gone with the next drive.
// A dent is [u, v, z, du, dv, depth, ru, rv, rz, scrape]: where, the way it was pushed in (a unit vector), how deep, how
// far it reaches each way, and how much paint it took off (0-1). Two more once it has been worked on (321-panel-repairs.js):
// [10] the panels put right since (a bit for each of DENT_PANELS: the dent no longer shows there), and [11] how deep it was
// when it happened, for a dent beaten roughly straight (what it broke stays broken).
// The body is then pushed in by the same sum everywhere (dentAt): the smooth bodies' shader does it to every vertex
// (203), the box models have their faces cut into small tiles whose corners are moved (dentQuad), and so does the nose
// seen through the windshield. What breaks (dentState) follows from where the body is pushed in: lamps, the bumpers
// (hanging, then gone), a buckled hood or trunk lid, cracked glass.
const DENT_MAX = 10, DENT_SLOTS = 12;   // (dents kept; slots in the shader: the last two are a buckled hood and trunk)
const DENT_STATES = new WeakMap(), DENT_SHAPES = new Map();
// The panels a repair can put right, one bit each in a dent's [10] (never reorder them: the bits are in saves). The first ten are
// areas of the body (dentKeep), the rest what a hit there breaks
const DENT_PANELS = ['bumperF', 'bumperR', 'hood', 'trunk', 'fenderL', 'fenderR', 'doorL', 'doorR', 'quarterL', 'quarterR', 'lampsF', 'lampsR', 'glass'];
const DENT_LAMPF = 10, DENT_LAMPR = 11, DENT_GLASS = 12;
// What can be hit: how wide a dent it leaves, how tall, how high up it lands, and how deep for the same speed
const DENT_KINDS = {
  wall: {r: 0.8, rz: 0.95, z: 0.6, k: 1}, car: {r: 0.62, rz: 0.5, z: 0.58, k: 0.9}, post: {r: 0.36, rz: 1.1, z: 0.7, k: 1.25},
  rail: {r: 0.7, rz: 0.32, z: 0.6, k: 0.9}, rock: {r: 0.5, rz: 0.42, z: 0.5, k: 1.1}, soft: {r: 0.6, rz: 0.5, z: 0.75, k: 0.45}
};
// Which cars bend: anything with a body (not the bikes, three-wheelers, horses or Boom, which only lose condition)
function dentable(id) {
  const C = CARS[id], sh = C && (C.shape || C.sideShape);
  return !!(sh && sh.parts && sh.parts.length && !C.horse && !sh.bike && !sh.trike && !sh.anim && !sh.noWheels);
}
// The measurements dents need, from the car's box model: its ends, width, the nose's and tail's height, the glass
function dentShape(id) {
  let s = DENT_SHAPES.get(id);
  if (s) return s;
  const C = CARS[id], sh = C.shape || C.sideShape, ps = sh.parts;
  const u0 = Math.min(...ps.map(q => q[1])), u1 = Math.max(...ps.map(q => q[2])), body = ps.filter(q => q[0] === 'p' || q[0] === 's');
  const main = body.length ? body.reduce((m, q) => (q[2] - q[1]) * (q[6] - q[5]) > (m[2] - m[1]) * (m[6] - m[5]) ? q : m) : ps[0];
  const glass = ps.filter(q => q[0] === 'g'), [ra, fa] = axleSpan(sh);
  const ws = glass.length ? Math.max(...glass.map(q => q[2])) : fa - 0.5, rg = glass.length ? Math.min(...glass.map(q => q[1])) : ra + 0.4;
  const belt = glass.length ? Math.min(...glass.map(q => q[5])) : main[6], top = glass.length ? Math.max(...glass.map(q => q[6])) : main[6] + 0.4;
  const high = (a, b) => { const l = body.filter(q => q[2] > a && q[1] < b && q[6] <= belt + 0.12 && q[4] - q[3] > 0.3); return l.length ? Math.max(...l.map(q => q[6])) : main[6]; };
  const zn = high(u1 - 0.55, u1), zt = high(u0, u0 + 0.55);
  s = {u0, u1, w: Math.max(main[4], -main[3]), ws, rg, belt, top, zn, zt, zf: zn * 0.72, zr: zt * 0.68, ra, fa, hood: u1 - ws, tail: rg - u0, rd: rg + 0.275};
  DENT_SHAPES.set(id, s);
  return s;
}
const playerDents = () => CAREER_CAR ? Array.isArray(CAREER_CAR.dents) ? CAREER_CAR.dents : (CAREER_CAR.dents = []) : S.dents || (S.dents = []);
// The body condition left once the dents recorded on it are set aside: what the old, seeded wear (damagePlan) shows, so
// a used car keeps the tired look it was bought with and a crash adds only its own dent
const wearBody = car => Math.min(100, car.body + (car.dentLoss || 0));
// A new dent. (nx, ny): the way the car was pushed, in the world (a unit vector, away from what it hit); sp: the closing
// speed in m/s; kind: a DENT_KINDS name; ou: how far up the car the part that touched is (the front or back circle).
// T: another car's {x, y, h, v, vy, body, paint, L (its list), max (dents kept)} (dentOther, 144); left out, your own car
function addDent(nx, ny, sp, kind, ou, T) {
  const o = T || S, id = T ? T.body : CFG.body, most = T ? T.max : DENT_MAX;
  const K = DENT_KINDS[kind] || DENT_KINDS.car, B = dentShape(id), c = Math.cos(o.h), s = Math.sin(o.h);
  let fu = nx * c + ny * s, fv = -nx * s + ny * c;
  const fl = Math.hypot(fu, fv) || 1; fu /= fl; fv /= fl;
  const flat = kind === 'wall' || kind === 'rail', mid = (B.u0 + B.u1) / 2, half = (B.u1 - B.u0) / 2;
  let u, v;
  if (flat) {   // a long flat thing meets the corner that sticks out toward it, or the whole of an end or a side when square on
    const su = clamp(-fu * 4, -1, 1), sv = clamp(-fv * 4, -1, 1);
    u = (ou || 0) * 0.55 * (1 - Math.abs(su)) + (mid + su * half) * Math.abs(su); v = sv * B.w;
  } else {      // a smaller one: where the line from the middle of that end of the car toward it leaves the body
    const e = clamp(ou || 0, B.u0 + 0.4, B.u1 - 0.4), tu = fu < -1e-3 ? (B.u1 - e) / -fu : fu > 1e-3 ? (e - B.u0) / fu : 1e9, tv = Math.abs(fv) > 1e-3 ? B.w / Math.abs(fv) : 1e9, t = Math.min(tu, tv);
    u = e - fu * t; v = -fv * t;
  }
  const end = Math.abs(fu) > Math.abs(fv), along = Math.sqrt(Math.max(0, o.v * o.v + o.vy * o.vy - sp * sp));
  const grow = 0.8 + Math.min(0.5, sp / 30);
  let d = clamp((sp - 1) * 0.0235 * K.k, 0.012, end ? 0.36 : 0.21);
  let across = K.r * grow; const inward = Math.max(0.42, d * 1.95);
  if (flat && Math.min(Math.abs(fu), Math.abs(fv)) < 0.2) across = end ? 1.35 : 1.25;   // (square on: the whole end)
  if (!end && along > 4) { across *= 1 + Math.min(1.6, along / 12); d *= 0.6; }   // a side-swipe: long and shallow
  const mix = Math.min(Math.abs(fu), Math.abs(fv)) > 0.45;   // (a corner: as far one way as the other)
  const ru = mix ? Math.max(across, inward) * 0.9 : end ? inward : across, rv = mix ? ru : end ? across : inward;
  const z = clamp(K.z * (B.zn > 0.95 ? 1.35 : 1), 0.3, B.zn), rz = K.rz * (B.zn > 0.95 ? 1.25 : 1), scr = kind === 'soft' ? 0.1 : clamp(sp / 11 + (end ? 0 : along / 40), 0.15, 1);
  const L = T ? T.L : playerDents(), r3 = x => Math.round(x * 1000) / 1000;
  // Near an old one pushed the same way: it goes deeper and wider instead of adding another. A full list folds the new
  // one into whichever is nearest. One with panels put right since is left alone (deepening it would not show on them);
  // if a full list has nothing else, the shallowest makes room.
  let best = null, bd = 1e9;
  for (const q of L) { if (q[10]) continue; const e = Math.hypot((q[0] - u) / 0.45, (q[1] - v) / 0.4, (q[2] - z) / 0.5) + (q[3] * fu + q[4] * fv < 0.5 ? 1.5 : 0); if (e < bd) { bd = e; best = q; } }
  if (!best && L.length >= most) L.splice(L.reduce((m, q, i) => q[5] < L[m][5] ? i : m, 0), 1);
  if (best && (bd < 1 || L.length >= most)) {
    const cap = end ? 0.38 : 0.23, k = d / (best[5] + d) * 0.6;
    best[5] = r3(Math.min(cap, Math.hypot(best[5], d) + 0.25 * Math.min(best[5], d)));
    if (bd < 1) { best[0] = r3(best[0] + (u - best[0]) * k); best[1] = r3(best[1] + (v - best[1]) * k); }
    best[6] = r3(Math.min(2.4, Math.max(best[6], ru, best[5] * 1.8 * Math.abs(best[3])))); best[7] = r3(Math.min(1.6, Math.max(best[7], rv, best[5] * 1.8 * Math.abs(best[4])))); best[8] = r3(Math.max(best[8], rz));
    best[9] = r3(Math.min(1, best[9] + scr * 0.4)); if (best[11]) best[11] = Math.max(best[11], best[5]);
  } else L.push([u, v, z, fu, fv, d, ru, rv, rz, scr].map(r3));
  const wm = DENT_STATES.get(L), was = wm && wm.get(id); DENT_STATES.delete(L);
  dentBreak(was, dentState(L, id), B, fu, fv, sp, T);
}
// The nearest side of another car's box (its middle, heading, half length and half width) to yours, for the crashes that
// only know the two cars overlap: fills DN_X, DN_Y (the way you are pushed) and DN_U (which end of your car it is)
let DN_X = 0, DN_Y = 0, DN_U = 0;
function dentFromBox(ox, oy, oh, L, W) {
  const c = Math.cos(S.h), s = Math.sin(S.h), co = Math.cos(oh), so = Math.sin(oh); let bd = 1e9;
  for (const e of [1.35, 0, -1.35]) {
    const px = S.x + c * e - ox, py = S.y + s * e - oy, a = px * co + py * so, b = -px * so + py * co;
    const qa = clamp(a, -L, L), qb = clamp(b, -W, W), d = Math.hypot(a - qa, b - qb);
    if (d < bd) { bd = d; DN_U = e; const l = d > 0.05 ? d : Math.hypot(px, py) || 1, na = d > 0.05 ? a - qa : a, nb = d > 0.05 ? b - qb : b; DN_X = (na * co - nb * so) / l; DN_Y = (na * so + nb * co) / l; }
  }
}
// How far the body is pushed in at a spot in the car's frame. dentAt moves it (DT_U, DT_V, DT_Z), with the depth there in
// DT_M and the paint lost in DT_S; dentDepth gives only the depth, without the crumple's unevenness. The shader in 203
// has the same sum: change both together.
// How much of a dent still shows at a spot, for the panels its mask m says are put right: 0 on them, 1 elsewhere, eased over a
// few centimeters at their edges. (dKeep in 203's shader is the same: change both together.)
const dSS = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function dentKeep(B, m, u, v, z) {
  const bit = k => m >> k & 1, r = v > 0 ? 1 : 0;
  const bf = dSS(B.u1 - 0.27, B.u1 - 0.21, u) * (1 - dSS(B.zf - 0.025, B.zf + 0.025, z)), br = (1 - dSS(B.u0 + 0.21, B.u0 + 0.27, u)) * (1 - dSS(B.zr - 0.025, B.zr + 0.025, z));
  const fr = dSS(B.ws - 0.04, B.ws + 0.04, u), re = 1 - dSS(B.rd - 0.04, B.rd + 0.04, u), ct = 1 - dSS(0.62 * B.w, 0.7 * B.w, Math.abs(v));
  const mid = fr * (ct * bit(2) + (1 - ct) * bit(4 + r)) + (1 - fr) * (re * (ct * bit(3) + (1 - ct) * bit(8 + r)) + (1 - re) * bit(6 + r));
  return 1 - (bf * bit(0) + (1 - bf) * (br * bit(1) + (1 - br) * mid));
}
let DT_U = 0, DT_V = 0, DT_Z = 0, DT_M = 0, DT_S = 0;
function dentAt(st, u, v, z) {
  const A = st.a, B = st.b, C = st.c, wob = 1 + 0.24 * Math.sin(u * 9 + z * 7) * Math.sin(v * 8 + z * 5);
  let U = u, V = v, Z = z, m = 0, sc = 0;
  for (let i = 0, o = 0; i < st.n; i++, o += 4) {
    const a = (u - A[o]) * C[o], b = (v - A[o + 1]) * C[o + 1], c = (z - A[o + 2]) * C[o + 2], q = a * a + b * b + c * c;
    if (q >= 1) continue;
    let w = (1 - q) * (1 - q) * wob; if (st.m[i]) w *= dentKeep(st.B, st.m[i], u, v, z);
    U += B[o] * w; V += B[o + 1] * w; Z += B[o + 2] * w; m += B[o + 3] * w; if (A[o + 3] * w > sc) sc = A[o + 3] * w;
  }
  // a hanging bumper drops at its loose end; a missing one leaves the panel behind it, set back
  if (st.bf && u > st.B.u1 - 0.24 && z < st.B.zf) { if (st.bf > 1) U -= 0.07; else Z -= 0.13 * clamp(0.5 + 0.5 * v * st.sf / st.B.w, 0, 1); }
  if (st.br && u < st.B.u0 + 0.24 && z < st.B.zr) { if (st.br > 1) U += 0.07; else Z -= 0.13 * clamp(0.5 + 0.5 * v * st.sr / st.B.w, 0, 1); }
  DT_U = U; DT_V = V; DT_Z = Z; DT_M = m; DT_S = sc;
}
// (bit: only the dents not put right on that panel; hard: as deep as they were when they happened, for what they broke)
function dentDepth(st, u, v, z, bit = 31, hard = false) {
  let m = 0;
  for (let i = 0, o = 0; i < st.nd; i++, o += 4) {
    if (st.m[i] >> bit & 1) continue;
    const a = (u - st.a[o]) * st.c[o], b = (v - st.a[o + 1]) * st.c[o + 1], c = (z - st.a[o + 2]) * st.c[o + 2], q = a * a + b * b + c * c;
    if (q < 1) m += (1 - q) * (1 - q) * (hard ? st.hd[i] : st.b[o + 3]);
  }
  return m;
}
// Everything that follows from a list of dents, worked out once and kept until it changes: the numbers for the shader
// (a: place and scrape; b: push and depth; c: one over the reach), what is broken, and each panel's damage for the diagram
function dentState(L, id) {
  if (!Array.isArray(L) || !L.length || !dentable(id)) return null;
  let m = DENT_STATES.get(L), st;
  if (!m) DENT_STATES.set(L, m = new Map());   // (by body: a car with its top down is drawn as a copy of itself)
  if ((st = m.get(id))) return st;
  const B = dentShape(id);
  st = {id, B, n: 0, nd: 0, m: new Int32Array(DENT_SLOTS), hd: new Float32Array(DENT_SLOTS), faces: new Map(), a: new Float32Array(DENT_SLOTS * 4), b: new Float32Array(DENT_SLOTS * 4), c: new Float32Array(DENT_SLOTS * 4), bf: 0, sf: 1, br: 0, sr: 1, glass: new Float32Array(4), lampF: [], lampR: [], mods: new Map(), panel: {}};
  // (the shader gets the mask and the as-hit depth packed in one number: mask + 0.96 x the share of the depth since beaten out)
  const put = (u, v, z, du, dv, dz, d, ru, rv, rz, s, m = 0, hd = d) => { const o = st.n * 4; hd = Math.max(hd, d); st.m[st.n] = m; st.hd[st.n++] = hd; st.a.set([u, v, z, s], o); st.b.set([du * d, dv * d, dz * d, d], o); st.c.set([1 / ru, 1 / rv, 1 / rz, m + (hd > d ? (1 - d / hd) * 0.96 : 0)], o); };
  for (const q of L.slice(0, DENT_MAX)) if (Array.isArray(q) && q.length >= 10 && q.every(Number.isFinite)) put(q[0], q[1], q[2], q[3], q[4], 0, q[5], Math.max(0.1, q[6]), Math.max(0.1, q[7]), Math.max(0.1, q[8]), q[9], (q[10] || 0) & 8191, q[11] || q[5]);
  st.nd = st.n;
  m.set(id, st);
  if (!st.n) return st;
  const at = (u, v, z, bit, hard) => dentDepth(st, u, v, z, bit, hard), most = (u, z, bit, hard) => Math.max(at(u, -B.w * 0.75, z, bit, hard), at(u, 0, z, bit, hard), at(u, B.w * 0.75, z, bit, hard));
  const zf = B.zf * 0.75, zr = B.zr * 0.75, f = most(B.u1 - 0.04, zf, 0), r = most(B.u0 + 0.04, zr, 1);
  // Bumpers: hanging from one end past 10 cm, on the ground past 19 (and beating the body straight doesn't bring one back)
  st.bf = most(B.u1 - 0.04, zf, 0, true) > 0.19 ? 2 : f > 0.1 ? 1 : 0; st.sf = at(B.u1 - 0.1, B.w * 0.7, zf, 0) >= at(B.u1 - 0.1, -B.w * 0.7, zf, 0) ? 1 : -1;
  st.br = most(B.u0 + 0.04, zr, 1, true) > 0.19 ? 2 : r > 0.1 ? 1 : 0; st.sr = at(B.u0 + 0.1, B.w * 0.7, zr, 1) >= at(B.u0 + 0.1, -B.w * 0.7, zr, 1) ? 1 : -1;
  // A hard knock on an end folds the hood (or the trunk lid) up in the middle
  const hf = most(B.u1 - 0.12, B.zn, 2), hr = most(B.u0 + 0.12, B.zt, 3); let any = 0; for (let i = 0; i < st.nd; i++) any |= st.m[i];
  if (hf > 0.09 && B.hood > 0.6) put(B.u1 - B.hood * 0.55, 0, B.zn + 0.08, 0, 0, 1, clamp((hf - 0.06) * 0.62, 0.03, 0.17), B.hood * 0.42, B.w * 0.95, 0.34, 0, any & ~4);
  if (hr > 0.09 && B.tail > 0.5) put(B.u0 + B.tail * 0.55, 0, B.zt + 0.08, 0, 0, 1, clamp((hr - 0.06) * 0.5, 0.03, 0.13), B.tail * 0.42, B.w * 0.95, 0.34, 0, any & ~8);
  // Lamps: smashed where the body was pushed in more than about 4 cm
  const spots = lampSpots(id), dead = bit => q => at(q.u, q.v, q.z, bit, true) > 0.042;
  st.lampF = spots.fronts.map(dead(DENT_LAMPF)); st.lampR = spots.rears.map(dead(DENT_LAMPR));
  // Glass: cracked by a hard hit on that end or side (front, rear, left, right; 0-1)
  const G = DENT_GLASS, dz = B.belt - 0.12, door = s => Math.max(at(B.ws - 0.4, s * B.w, dz, G, true), at((B.ws + B.rg) / 2, s * B.w, dz, G, true), at(B.rg + 0.3, s * B.w, dz, G, true));
  st.glass.set([clamp((most(B.u1 - 0.12, B.zn, G, true) - 0.13) / 0.16, 0, 1), clamp((most(B.u0 + 0.12, B.zt, G, true) - 0.12) / 0.14, 0, 1), clamp((door(-1) - 0.06) / 0.08, 0, 1), clamp((door(1) - 0.06) / 0.08, 0, 1)]);
  // The box model's parts: lamps smashed, bumpers dropped or gone
  const C = CARS[id], ps = (C.shape || C.sideShape).parts;
  ps.forEach((q, i) => {
    if (['hl', 'hlt', 'pl', 'tl', 'am'].includes(q[0])) { const e = q[1] > 0 ? q[2] : q[1]; if (at(e, (q[3] + q[4]) / 2, (q[5] + q[6]) / 2, e > 0 ? DENT_LAMPF : DENT_LAMPR, true) > 0.042) st.mods.set(i, {broken: true}); return; }
    if (!['c', 'k'].includes(q[0]) || q[6] > 0.95 || q[2] - q[1] > 0.7 || q[4] - q[3] < 0.5) return;
    if ((st.bf > 1 && q[2] > B.u1 - 0.3) || (st.br > 1 && q[1] < B.u0 + 0.3)) st.mods.set(i, null);
  });
  // The panels, 0 (straight) to 1 (wrecked), for the diagram
  const P = st.panel, w = B.w, side = (a, b, s, bit) => { let m = 0; for (let k = 0; k <= 3; k++) m = Math.max(m, at(a + (b - a) * k / 3, s * w, B.zn * 0.75, bit)); return clamp(m / 0.17, 0, 1); }, lim = x => clamp(x, 0, 1);
  P.bumperF = lim(f / 0.24); P.bumperR = lim(r / 0.24); P.hood = lim(hf / 0.26); P.trunk = lim(hr / 0.24);
  [['L', -1], ['R', 1]].forEach(([k, s], i) => { P['fender' + k] = side(B.ws, B.u1 - 0.12, s, 4 + i); P['door' + k] = side(B.rg + 0.35, B.ws - 0.15, s, 6 + i); P['quarter' + k] = side(B.u0 + 0.12, B.rg + 0.2, s, 8 + i); });
  P.glassF = st.glass[0]; P.glassR = st.glass[1];
  // What it does to the driving. Small on purpose, and never a pull to one side: a keyboard can't hold a little steering
  // on, so with no key down a bent car still goes straight, and only the wheel in the cab sits crooked.
  //   fL, fR: how bent each front corner is; that wheel gives up to 6% less cornering grip, felt when it carries the
  //     weight (a bent left corner in right turns)      bent: which way, and how far, the steering wheel sits off center
  //   drag: air drag, up to about 15% more (a few mph off the top)      heat: up to 8 C hotter, from a crushed radiator
  //   brake: up to 3% less braking      loud: a knocked-about tailpipe      rattle: loose panels
  st.fx = {fL: P.fenderL, fR: P.fenderR, bent: P.fenderR - P.fenderL,
    drag: 1 + 0.08 * Math.max(P.bumperF, P.hood) + 0.03 * P.bumperR + 0.02 * (P.doorL + P.doorR) / 2 + (st.bf === 1 || st.br === 1 ? 0.03 : 0),
    heat: 8 * lim((P.bumperF - 0.5) / 0.5), brake: 1 - 0.03 * Math.max(P.fenderL, P.fenderR),
    loud: 1 + 0.15 * lim((P.bumperR - 0.4) / 0.6), rattle: 0.35 * Math.max(...Object.values(P))};
  return st;
}
// The player's car's own state, or null while it is straight
const DENT_NOFX = {fL: 0, fR: 0, bent: 0, drag: 1, heat: 0, brake: 1, loud: 1, rattle: 0};
const dentFx = () => { const st = SHOWCASE ? null : playerDentState(); return st && st.fx || DENT_NOFX; };   // (how your car's dents change its driving)
const playerDentState = () => { const L = CAREER_CAR ? CAREER_CAR.dents : S.dents; return L && L.length ? dentState(L, CFG.body) : null; };
let DENT_ON = null, DENT_DZ = 0;   // the state of the car being drawn, and how far a cosmetic ride height moves its boxes
// Does a dent (or a loose bumper) reach this box? (z in the car's own frame)
function dentReaches(st, u0, u1, v0, v1, z0, z1) {
  const A = st.a, C = st.c;
  if ((st.bf && u1 > st.B.u1 - 0.24 && z0 < st.B.zf) || (st.br && u0 < st.B.u0 + 0.24 && z0 < st.B.zr)) return true;
  for (let i = 0, o = 0; i < st.n; i++, o += 4) {
    const a = (clamp(A[o], u0, u1) - A[o]) * C[o], b = (clamp(A[o + 1], v0, v1) - A[o + 1]) * C[o + 1], c = (clamp(A[o + 2], z0, z1) - A[o + 2]) * C[o + 2];
    if (a * a + b * b + c * c < 1) return true;
  }
  return false;
}
// One face of a box (its four corners in order round it, as glcQuad takes them) cut into tiles of about 16 cm with their
// corners pushed in, each tile a flat facet lit by the way it now faces, scraped to primer and bare metal here and there.
// emit(its four corners) is glcDentTile on the graphics chip, a 2D fill on Classic, or the cockpit's; the tile's color is
// in DQ_R, DQ_G, DQ_B. The tiles only change with the dents, so each face is worked out once and kept with the state
// (st.faces: 15 numbers a tile), and a frame only places them: a road full of bent cars costs little more than a straight one.
const DQ_P = new Float32Array(3 * 24 * 24), DQ_M = new Float32Array(24 * 24), DQ_S = new Float32Array(24 * 24), DQ_MV = new Uint8Array(24 * 24);
let DQ_R = 0, DQ_G = 0, DQ_B = 0, DENT_CELL = 0;   // (DENT_CELL: the smallest tile, bigger for another car farther off: 144)
function dentQuad(st, dz, col, au, av, az, bu, bv, bz, cu, cv, cz, du, dv, dzz, emit, big) {
  const cell = Math.max(big || 0.16, DENT_CELL), q = glsCol(col);
  const key = au * 7.013 + av * 11.0173 + az * 17.0391 + cu * 29.0717 + cv * 41.0893 + cz * 53.0971 + bu * 61.0337 + bz * 71.0531 + dz * 83.0713 + cell * 977.03 + q[0] * 1009.7 + q[1] * 263167.3 + q[2] * 67371011.9;
  let T = st.faces.get(key);
  if (!T) { if (st.faces.size > 700) st.faces.clear(); st.faces.set(key, T = dentTiles(st, dz, q, cell, au, av, az, bu, bv, bz, cu, cv, cz, du, dv, dzz)); }
  let kr = 1, kg = 1, kb = 1;
  if (NIGHT_K !== null) { const k = 0.34 + NIGHT_K * 0.13, w = NIGHT_K * 0.012; kr = k + w; kg = k; kb = k + 0.05 - w; }   // (Midnight City's light: nightTint's sum)
  for (let i = 0; i < T.length; i += 15) {
    DQ_R = Math.min(255, T[i + 12] * kr); DQ_G = Math.min(255, T[i + 13] * kg); DQ_B = Math.min(255, T[i + 14] * kb);
    emit(T[i], T[i + 1], T[i + 2], T[i + 3], T[i + 4], T[i + 5], T[i + 6], T[i + 7], T[i + 8], T[i + 9], T[i + 10], T[i + 11]);
  }
}
function dentTiles(st, dz, rgb, cell, au, av, az, bu, bv, bz, cu, cv, cz, du, dv, dzz) {
  const e1 = Math.hypot(bu - au, bv - av, bz - az), e2 = Math.hypot(du - au, dv - av, dzz - az);
  const n = clamp(Math.ceil(e1 / cell), 1, 22), m = clamp(Math.ceil(e2 / cell), 1, 22), B = st.B, out = new Float32Array(n * m * 15);
  for (let j = 0, k = 0; j <= m; j++) for (let i = 0; i <= n; i++, k++) {
    const s = i / n, t = j / m;
    dentAt(st, au + (bu - au) * s + (du - au) * t, av + (bv - av) * s + (dv - av) * t, az + (bz - az) * s + (dzz - az) * t - dz);
    DQ_P[k * 3] = DT_U; DQ_P[k * 3 + 1] = DT_V; DQ_P[k * 3 + 2] = DT_Z + dz; DQ_M[k] = DT_M; DQ_S[k] = DT_S; DQ_MV[k] = Math.abs(DT_U - au - (bu - au) * s - (du - au) * t) + Math.abs(DT_Z + dz - az - (bz - az) * s - (dzz - az) * t) > 1e-4 ? 1 : 0;
  }
  // the face's own direction, and each tile's (the light from ahead, the right and above)
  let nx = (bv - av) * (dzz - az) - (bz - az) * (dv - av), ny = (bz - az) * (du - au) - (bu - au) * (dzz - az), nz = (bu - au) * (dv - av) - (bv - av) * (du - au);
  const nl = Math.hypot(nx, ny, nz) || 1, l0 = Math.abs(nx * 0.4 + ny * 0.3) / nl + Math.abs(nz) / nl * 0.85;
  let w = 0;
  // (on another car, the tiles in a row that no dent touches are drawn as one, and a face none touches as a single tile)
  const lax = DENT_CELL > 0, still = k => DQ_M[k] === 0 && DQ_S[k] === 0 && DQ_MV[k] === 0;
  if (lax) {
    let all = true; for (let k = (n + 1) * (m + 1) - 1; k >= 0 && all; k--) all = still(k);
    if (all) return Float32Array.of(au, av, az, bu, bv, bz, cu, cv, cz, du, dv, dzz, rgb[0], rgb[1], rgb[2]);
  }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const a = j * (n + 1) + i, d = a + n + 1; let b = a + 1, c = d + 1;
    if (lax && still(a) && still(b) && still(c) && still(d)) { while (i < n - 1 && still(b + 1) && still(c + 1)) { i++; b++; c++; } }
    const P = DQ_P, A = a * 3, D = c * 3, E = b * 3, G = d * 3;
    const x1 = P[D] - P[A], y1 = P[D + 1] - P[A + 1], z1 = P[D + 2] - P[A + 2], x2 = P[G] - P[E], y2 = P[G + 1] - P[E + 1], z2 = P[G + 2] - P[E + 2];
    const tx = y1 * z2 - z1 * y2, ty = z1 * x2 - x1 * z2, tz = x1 * y2 - y1 * x2, tl = Math.hypot(tx, ty, tz) || 1;
    const dm = (DQ_M[a] + DQ_M[b] + DQ_M[c] + DQ_M[d]) / 4, sc = (DQ_S[a] + DQ_S[b] + DQ_S[c] + DQ_S[d]) / 4;
    const l1 = Math.abs(tx * 0.4 + ty * 0.3) / tl + Math.abs(tz) / tl * 0.85, k = clamp(1 + 1.15 * (l1 - l0) - Math.min(0.32, dm * 1.3), 0.42, 1.5);
    let R = rgb[0], GR = rgb[1], BL = rgb[2];
    const h = Math.abs(Math.sin(P[A] * 91.7 + P[A + 1] * 37.3 + P[A + 2] * 53.9 + i * 12.9 + j * 78.2) * 43758.5) % 1;
    if (h < sc * 0.95) { const g = h < sc * 0.3 ? 158 : 98, q = 0.45 + 0.4 * sc; R += (g - R) * q; GR += (g - 2 - GR) * q; BL += (g - 6 - BL) * q; }
    const uu = (P[A] + P[D]) / 2, zz = (P[A + 2] + P[D + 2]) / 2 - dz;
    if ((st.bf > 1 && uu > B.u1 - 0.55 && zz < B.zf && Math.abs(nx) > 0.6 * nl) || (st.br > 1 && uu < B.u0 + 0.55 && zz < B.zr && Math.abs(nx) > 0.6 * nl)) R = GR = BL = zz > B.zf * 0.5 && zz < B.zf * 0.78 ? 112 : 34;   // (no bumper: the steel beam behind it, in the dark)
    for (const v of [A, E, D, G]) { out[w++] = P[v]; out[w++] = P[v + 1]; out[w++] = P[v + 2]; }
    out[w++] = R * k; out[w++] = GR * k; out[w++] = BL * k;
  }
  return w < out.length ? out.slice(0, w) : out;
}
// What breaks off: a bumper that has just let go tumbles away and stays on the road for the rest of the drive, with a
// sprinkle of lamp glass and trim from any hard hit. S.debris, in the world's own frame; stepped from the main loop.
// (T: another car, as in addDent: no messages for it, fewer pieces, and its sounds only when it is near)
function dentBreak(was, st, B, fu, fv, sp, T) {
  if (!st) return;
  const o = T || S, id = T ? T.body : CFG.body, near = T ? clamp(1 - Math.hypot(o.x - S.x, o.y - S.y) / 60, 0, 1) : 1, say = m => { if (!T) log(m, 'bad'); };
  if (T && Math.hypot(o.x - S.x, o.y - S.y) > 150) return;   // (too far off to see)
  const c = Math.cos(o.h), s = Math.sin(o.h), W = S.debris || (S.debris = []), wx = o.x + GOX, wy = o.y + GOY;
  const vx = o.v * c - o.vy * s, vy = o.v * s + o.vy * c, paint = (T ? T.paint : CFG.paint) || CARS[id].paint || '#888888', C = CARS[id], ps = (C.shape || C.sideShape).parts;
  const drop = (front, side) => {
    const u = front ? B.u1 : B.u0, bar = ps.find(q => (q[0] === 'c' || q[0] === 'k') && q[4] - q[3] > 0.9 && (front ? q[2] > B.u1 - 0.3 : q[1] < B.u0 + 0.3) && q[6] < 0.95);
    W.push({x: wx + c * u, y: wy + s * u, z: 0.4, vx: vx * 0.55 + fu * c * 2, vy: vy * 0.55 + fu * s * 2, vz: 1.6, h: o.h + Math.PI / 2, wh: side * (1 + Math.random() * 2), L: B.w * 0.94, W: 0.05, H: 0.06, col: bar ? (bar[0] === 'c' ? '#c9c9c4' : '#1c1a19') : paint, big: true});
    if (near > 0.3) sfx('clunk'); say(front ? 'The front bumper came off!' : 'The rear bumper came off!');
  };
  if (st.bf > 1 && (!was || was.bf < 2)) drop(true, st.sf);
  if (st.br > 1 && (!was || was.br < 2)) drop(false, st.sr);
  const lamps = (a, b) => a.some((x, i) => x && !(b && b[i])), lf = lamps(st.lampF, was && was.lampF), lr = lamps(st.lampR, was && was.lampR);
  if (lf || lr) { if (typeof burst === 'function' && AU && near > 0) burst(0.12, 5200, 0.5, 0.35 * near, 'highpass'); if (sp > 3 && !(st.bf > 1 && (!was || was.bf < 2)) && !(st.br > 1 && (!was || was.br < 2))) say(lf ? 'Smashed a headlight.' : 'Smashed a tail light.'); }
  if (st.glass[0] > 0.05 && !(was && was.glass[0] > 0.05)) say('The windshield cracked.');
  if (st.fx && st.fx.heat > 1 && !(was && was.fx && was.fx.heat > 1) && !CFG.electric && !CFG.aircooled) say('The radiator took a hit: it will run a little hotter.');
  if (st.fx && Math.max(st.fx.fL, st.fx.fR) > 0.5 && !(was && was.fx && Math.max(was.fx.fL, was.fx.fR) > 0.5)) say('Bent a front corner: it will corner a little worse.');
  if (sp < 3) return;
  const du = fu < -0.5 ? B.u1 : fu > 0.5 ? B.u0 : 0, dv = Math.abs(fv) > 0.5 ? -Math.sign(fv) * B.w : 0;
  for (let k = 0; k < Math.min((LOWG() ? 5 : 12) >> (T ? 1 : 0), Math.round(sp * 0.8)); k++) {
    const a = Math.random() * 6.28, q = 0.6 + Math.random() * 2.4, r = Math.random();
    W.push({x: wx + c * du - s * dv, y: wy + s * du + c * dv, z: 0.45, vx: vx * 0.4 + Math.cos(a) * q, vy: vy * 0.4 + Math.sin(a) * q, vz: 1 + Math.random() * 2.2, h: a, wh: (Math.random() - 0.5) * 14, L: 0.03 + r * 0.05, W: 0.02 + r * 0.03, H: 0.008, col: r < 0.35 ? '#dfe6ea' : r < 0.65 ? paint : '#1c1a19'});
  }
  while (W.length > 60) W.splice(W.findIndex(q => !q.big) >= 0 ? W.findIndex(q => !q.big) : 0, 1);
}
function debrisStep(dt) {
  const W = S.debris;
  if (!W || !W.length) return;
  for (const q of W) {
    if (q.still) continue;
    q.vz -= 9.81 * dt; q.z += q.vz * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.h += q.wh * dt;
    if (q.z <= q.H) {
      q.z = q.H; q.vz = q.vz < -1.2 ? -q.vz * 0.3 : 0;
      const k = Math.exp(-dt * (q.big ? 3.2 : 4)); q.vx *= k; q.vy *= k; q.wh *= k;
      if (q.vz === 0 && Math.hypot(q.vx, q.vy) < 0.08) q.still = true;
    }
  }
}
function addDebrisItems(items, dist) {
  const W = S.debris;
  if (!W || SHOWCASE) return;
  for (const q of W) {
    const d = dist(q.x, q.y);
    if (d > (q.big ? 140 : 35)) continue;
    glcItem(items, d, q.x, q.y, () => drawBox({x: q.x, y: q.y, hx: Math.cos(q.h), hy: Math.sin(q.h)}, -q.L, q.L, -q.W, q.W, q.z - q.H, q.z + q.H, q.col, tint(q.col[0] === '#' ? q.col : '#888888', 0.15), q.col, null));
  }
}
// The cockpit: a box of the nose that a dent reaches, drawn through the windshield in tiles as from outside
function cabDentBox(st, E, H0, u0, u1, v0, v1, z0, z1, cols) {
  const T = (a, b, c, d, e, f, g, h, i, j, k, l) => cabPoly(E, H0, [[a, b, c], [d, e, f], [g, h, i], [j, k, l]], `rgb(${DQ_R | 0},${DQ_G | 0},${DQ_B | 0})`), side = cols.side || cols.back;
  if (E.v < v0) dentQuad(st, 0, side, u0, v0, z0, u1, v0, z0, u1, v0, z1, u0, v0, z1, T, 0.26);
  if (E.v > v1) dentQuad(st, 0, side, u0, v1, z0, u1, v1, z0, u1, v1, z1, u0, v1, z1, T, 0.26);
  if (E.z > z1) {   // the top from the far end toward you, a strip at a time, so a buckle hides what is behind it
    const n = Math.max(1, Math.ceil((u1 - u0) / 0.26));
    for (let i = n - 1; i >= 0; i--) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n; dentQuad(st, 0, cols.top || cols.back, a, v0, z1, b, v0, z1, b, v1, z1, a, v1, z1, T, 0.26); }
  }
  if (E.u < u0) dentQuad(st, 0, cols.back, u0, v0, z0, u0, v1, z0, u0, v1, z1, u0, v0, z1, T, 0.26);
}
// A cracked windshield from the driver's seat: a star of jagged lines and broken rings over the glass, longer the harder
// the hit, a second star past half way. wsU, belt: the bottom of the glass; topU, top: its top; hw: half its width
function cabCracks(E, H0, wsU, belt, topU, top, hw) {
  const D = playerDentState(), lv = D ? D.glass[0] : 0;
  if (lv < 0.03) return;
  if (!D.cracks) {   // (worked out once: lines of [across, up] in the glass, 0-1 up and -1 to 1 across)
    const L = D.cracks = [], rnd = seeded(77);
    const star = (cx, cy, k, n) => {
      const rays = [];
      for (let i = 0; i < n; i++) {
        let a = (i + rnd() * 0.7) / n * Math.PI * 2, x = cx, y = cy; const pts = [[x, y]], len = k * (0.45 + rnd() * 0.75), m = 7;
        for (let j = 0; j < m; j++) { a += (rnd() - 0.5) * 0.55; x += Math.cos(a) * len / m; y += Math.sin(a) * len / m * 1.7; pts.push([x, y]); }
        rays.push(pts); L.push(pts);
      }
      for (let j = 1; j < 5; j++) for (let i = 0; i < n; i++) if (rnd() < 0.72) L.push([rays[i][j], rays[(i + 1) % n][j]]);
    };
    star(0.32, 0.42, 0.25 + lv * 0.75, 11); if (lv > 0.5) star(-0.55, 0.62, 0.15 + (lv - 0.5) * 0.9, 9);
  }
  const x = ctx, w = Math.max(1, VH / 700);
  x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
  for (const [dx, col, lw] of [[w, 'rgba(10,14,18,0.35)', w * 1.4], [0, isDark() ? 'rgba(170,185,200,0.4)' : 'rgba(236,243,248,0.72)', w]]) {
    x.strokeStyle = col; x.lineWidth = lw; x.beginPath();
    for (const pts of D.cracks) {
      let on = false;
      for (const [a, b] of pts) {
        const p = Math.abs(a) <= 1 && b >= 0 && b <= 1 ? cabPoint(E, H0, wsU + (topU - wsU) * b, a * hw, belt + (top - belt) * b) : null;
        if (!p) { on = false; continue; }
        if (on) x.lineTo(p.x + dx, p.y + dx); else x.moveTo(p.x + dx, p.y + dx); on = true;
      }
    }
    x.stroke();
  }
  x.restore();
}
