/* ---------- Story mode: washing a car by hand ---------- */
// C on a dirty car of yours (dirtWash, 193) rolls it into the wash bay, and you do it: hose it down, go over it with a soapy
// sponge, rinse it off. A lightly dirty car needs only the hose. It is one of the mechanic games (409-mechanic.js: MG, its aim,
// its button, its keys, finger and controller), but in 3D: the real car, with its own paint, dents, rust and dirt, in a room of
// its own drawn by the garage's code (gwPaint, 407), and you walk round it.
//
//   the map     WG.dirt, WG.foam, WG.wet: 0 to 1 at each of a few thousand places on the outside of the car (washFold: its left,
//               right, top, front and back, laid out as WASH_GLSL in 192-wash-shader reads them), each with where it is in 3D.
//               What the hose or the sponge touches is every place near the point aimed at that faces you.
//   the steps   WASH_STEPS. The first rinse leaves a film (WASH_FILM) that only soap takes off. Caked mud and the dust of years
//               give way more slowly (WG.hard). At WASH_ENOUGH the rest goes by itself, and when the side you see is done you walk on.
//   the end     all of it: clean, wet, and washWax: dirt sticks half as well for about ten minutes' driving (car.dirt.x). Put down
//               early (Esc): the car keeps the share of the dirt that is left, all over (washKeep; also after each step). R: skip it,
//               washed at once as it used to be (dirtWashNow), with no wax.
// It costs nothing, and the story's clock just runs, a minute a second, as it does in any room.
const WASH_FILM = 0.4, WASH_ENOUGH = 0.88, WASH_LIGHT = 0.24, WASH_N = WASH_W * 208;
const WASH_STEPS = {
  rinse: {title: 'Hose it down', say: 'Knock the worst of it off. It cakes low down and around the wheels.', r: 0.52, work: 'spray', btn: 'Hold to spray'},
  soap: {title: 'Soap and sponge', say: 'Now the sponge. Rub suds over all of it.', r: 0.42, work: 'scrub', btn: 'Hold to scrub'},
  off: {title: 'Rinse it off', say: 'Rinse the suds off, from the top down.', r: 0.6, work: 'spray', btn: 'Hold to spray'},
  only: {title: 'Hose it off', say: 'Only a bit of dirt: the hose will do it.', r: 0.55, work: 'spray', btn: 'Hold to spray'}
};
const WASH_GL = {gl: null, sm: null, room: null, tex: null, bad: null};   // (the shaders, made once)
let WG = null;

// ---- Starting and stopping
function washOpen(car) {
  const D = dirtOfCar(car);
  if (!D || !GW.on || mgOn() || !washGL()) return false;
  const was = GW.work, heavy = Math.max(D.m, D.d) > WASH_LIGHT;
  let G = null; try { G = washMake(car, D); } catch (e) { console.warn('The wash could not be drawn:', e.message); }
  if (!G) return false;
  G.was = was; WG = G;
  const W = GW.work = {act: 'wash', car, name: 'Washing the ' + carTitle(car), stages: (heavy ? ['rinse', 'soap', 'off'] : ['only']).map(k => ({game: 'wash', k, title: WASH_STEPS[k].title}))};
  document.body.classList.add('mgwash');
  mgOpen(W);
  return true;
}
// all: it is spotless. Otherwise it stays as dirty as what is left on it
function washEnd(all) {
  const G = WG, car = MG.W.car, t = carTitle(car), n = washLeft(), did = G.used > 0;
  if (all) car.dirt = {w: 100, x: MG.stages.length > 1 ? 100 : 50, t: Math.round(dirtNow())}; else if (did) washKeep();
  mgClose(); GW.work = G.was; if (S && S.dirtCar === car) S.dirtS = null; careerSave(); dirtRoomAgain();
  GW.msg = all ? `The ${t} is spotless. Dirt won't stick to it so easily for a while.` : !did ? `You put the hose down. The ${t} is as it was.` : n < 0.5 ? `You stop there. Most of it is off the ${t}.` : `You stop there. The ${t} still needs a wash.`; GW.msgT = 4;
}
function washSkip() { const car = MG.W.car, was = WG.was; mgClose(); GW.work = was; dirtWashNow(car); }
// How much of the dirt is still on it, and that kept on the car (snow is gone once the first rinse is)
function washLeft(snow) {
  const {dirt, hard, on, film} = WG; let a = 0, b = 0;
  for (let i = 0; i < WASH_N; i++) if (on[i]) { b += hard[i]; a += hard[i] * (snow ? Math.max(0, (dirt[i] - film) / (1 - film)) : dirt[i]); }
  return b ? a / b : 0;
}
function washKeep() {
  const G = WG, D = Object.assign({}, G.D), k = washLeft(), s = washLeft(true);
  D.m *= k; D.d *= k; D.s *= s; D.sh *= s; D.p *= s; D.w = 1; D.mw = 1; const o = dirtToSave(D); if (o) MG.W.car.dirt = o;
}
// Washed by hand, dirt sticks less for a while (from dirtStep, 193; m0, d0: the mud and dust before this step)
function washWax(D, m0, d0, v, dt) {
  const k = 1 - 0.5 * Math.min(1, D.wax * 2);
  if (D.m > m0) D.m = m0 + (D.m - m0) * k; if (D.d > d0) D.d = d0 + (D.d - d0) * k;
  if (v > 2) D.wax = Math.max(0, D.wax - dt / 600);
}

// ---- The car unfolded: where each place of the map is on it
const WASH_REG = [[0, 0, 128, 48, 0, -1, 0], [0, 48, 128, 48, 0, 1, 0], [0, 96, 128, 64, 0, 0, 1], [0, 160, 64, 48, 1, 0, 0], [64, 160, 64, 48, -1, 0, 0]];   // [x, y, w, h, which way it faces]: left, right, top, front, back
function washBoxes(e) {
  const C = CARS[e.id], sh = C.shape || C.sideShape, dz = (e.X && e.X.rideDz) || 0, B = [], ws = (e.X && e.X.wheelStyle) || {}, r = ws.r || C.r || 0.3, tr = (sh.track || 0.7) + (ws.track || 0), tw = ws.w || sh.tw || 0.1;
  for (const p of e.X && e.X.cosmParts ? sh.parts.concat(e.X.cosmParts) : sh.parts) if (!riderPart(p, sh)) B.push([p[1], p[2], p[3], p[4], p[5] + dz, p[6] + dz]);
  if (!sh.noWheels) (sh.axles || []).forEach((u, i, A) => {
    const one = sh.bike || (sh.trike && u === Math.max(...A)), rr = one && sh.rF && u > 0 ? sh.rF : r;
    for (const v of one ? [0] : [-tr, tr]) for (const [k, h] of [[0.98, 0.45], [0.75, 0.75], [0.45, 0.95]]) B.push([u - rr * k, u + rr * k, v - tw, v + tw, rr * (1 - h), rr * (1 + h)]);
  });
  return B;
}
function washFold(G) {
  const N = WASH_N, {B, box: [u0, u1, hw, H]} = G, P = G.P = new Float32Array(N * 3), on = G.on = new Uint8Array(N), reg = G.reg = new Uint8Array(N).fill(9);
  WASH_REG.forEach(([x0, y0, w, h, nx, ny, nz], q) => {
    const U = i => nx ? -hw + 2 * hw * i / (w - 1) : u0 + (u1 - u0) * i / (w - 1), V = j => nz ? -hw + 2 * hw * j / (h - 1) : H * j / (h - 1), sg = nx + ny + nz, d = new Float32Array(w * h).fill(-99);
    for (const b of B) {
      const [a0, a1] = nx ? [b[2], b[3]] : [b[0], b[1]], [c0, c1] = nz ? [b[2], b[3]] : [b[4], b[5]], out = nx ? (sg > 0 ? b[1] : -b[0]) : ny ? (sg > 0 ? b[3] : -b[2]) : b[5];
      const iu = v => nx ? (v + hw) / (2 * hw) * (w - 1) : (v - u0) / (u1 - u0) * (w - 1), jv = v => nz ? (v + hw) / (2 * hw) * (h - 1) : v / H * (h - 1);
      for (let j = Math.max(0, Math.ceil(jv(c0) - 0.5)); j <= Math.min(h - 1, jv(c1) + 0.5); j++) for (let i = Math.max(0, Math.ceil(iu(a0) - 0.5)); i <= Math.min(w - 1, iu(a1) + 0.5); i++) if (out > d[j * w + i]) d[j * w + i] = out;
    }
    const real = d.map(v => v > -90 ? 1 : 0);
    for (let pass = 0; pass < 5; pass++) { const o = d.slice(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; if (o[k] < -90) d[k] = Math.max(i ? o[k - 1] : -99, i < w - 1 ? o[k + 1] : -99, j ? o[k - w] : -99, j < h - 1 ? o[k + w] : -99); } }   // (a little past its outline, so its edges get clean too)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (y0 + j) * WASH_W + x0 + i, m = d[j * w + i]; if (m < -90) { P[k * 3 + 2] = -99; continue; }
      const a = U(i), c = V(j), v = m * sg; reg[k] = q; on[k] = real[j * w + i];
      P[k * 3] = nx ? v : a; P[k * 3 + 1] = nx ? a : ny ? v : c; P[k * 3 + 2] = nz ? m : c;
      if (P[k * 3 + 2] < 0.1) on[k] = 0;
    }
  });
}
// Places the water can't get to (behind a windshield, down in an open cabin, inside a bed) are not asked for: what no eye
// going round the car can see, looked at three by three
function washReach(G) {
  const {P, on, reg} = G, was = G.a, cams = []; for (let i = 0; i < 10; i++) { G.a = i * Math.PI / 5 + 0.3; cams.push(washCam(G)); } G.a = was;
  for (const [x0, y0, w, h, nx, ny, nz] of WASH_REG) for (let j = 1; j < h; j += 3) for (let i = 1; i < w; i += 3) {
    let c = -1; for (let b = -1; b < 2 && c < 0; b++) for (let a = -1; a < 2; a++) { const k = (y0 + Math.min(h - 1, j + b)) * WASH_W + x0 + Math.min(w - 1, i + a); if (on[k]) { c = k; break; } } if (c < 0) continue;
    const x = P[c * 3], y = P[c * 3 + 1], z = P[c * 3 + 2]; let ok = false;
    for (const q of cams) { if (nx * (q.x - G.e.ox - x) + ny * (q.y - G.e.oy - y) + nz * (q.z - z) < 0.3) continue; const s = washTo(q, x + G.e.ox, y + G.e.oy, z), t = washHit(G, q, s[0], s[1]); if (t && Math.hypot(t[0] - x, t[1] - y, t[2] - z) < 0.17) { ok = true; break; } }
    if (!ok) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (j + b < h && i + a < w) on[(y0 + j + b) * WASH_W + x0 + i + a] = 0;
  }
}
// Everything for one wash
function washMake(car, D) {
  const e0 = gwCarEntry({car, x: 0, y: 0, h: 0}); if (!e0) return null;
  const E = e0.E, len = E[1] - E[0], L = Math.max(14, len + 8.6), W = 12.6, e = gwCarEntry({car, x: L / 2, y: W / 2, h: 0}), dz = (e.X && e.X.rideDz) || 0;
  const G = {car, e, D: Object.assign({}, D), L, W, box: [E[0] - 0.02, E[1] + 0.02, Math.max(-E[2], E[3]) + 0.03, E[4] + dz + 0.03], B: washBoxes(e), a: -0.95, va: 0, to: null, dir: -1, used: 0, t: 0, floor: 0, shine: -99, drops: [], mist: [], ask: 0, left: [1, 1, 1, 1, 1], share: 0, spots: [], ang: 0, sp: 0, pour: 0};
  washFold(G);
  const N = WASH_N, S0 = dirtShape(e.id); G.dirt = new Float32Array(N).fill(1); G.foam = new Float32Array(N); G.wet = new Float32Array(N).fill(D.w); G.hard = new Float32Array(N); G.flow = new Float32Array(N);
  for (let i = 0; i < N; i++) {   // caked where the shader puts the most mud: low down, round the wheels, on the tail
    const u = G.P[i * 3], z = G.P[i * 3 + 2], low = 1 - smooth01(S0.sill, S0.belt, z), da = Math.min(Math.hypot(u - S0.fa, z - S0.r), Math.hypot(u - S0.ra, z - S0.r)) / S0.r, arch = 1 - smooth01(1, 2.2, da);
    G.hard[i] = 0.7 + 1.9 * D.m * Math.max(low * 0.8, arch, G.reg[i] === 4 ? low : 0) + D.d * (0.35 + 0.9 * D.old);
  }
  washReach(G);
  G.film = MG_GAMES.wash.film(D); G.size = clamp(Math.sqrt((len * G.box[3] * 2 + len * G.box[2] * 2) / 22), 0.62, 1.3);
  G.px = new Uint8Array(WASH_W * WASH_H * 4); G.washD = D; G.arr = new Float32Array(DIRT_N);
  // the room, and the car in it
  const M = gwMesh(), Sh = gwMesh(), lights = [], x = e.bx; washRoom(M, Sh, L, W, lights);
  gwBlob(Sh, x[0] + 0.25, x[1] - 0.25, x[2] + 0.15, x[3] - 0.15, 0.45, 0.5);
  const cm = gwMesh(); cm.wash = true; gwCarBoxes(cm, e); e.boxGpu = gwUpload(cm);
  if (SETTINGS.models === 'real' && WASH_GL.sm && smoothCapable(e.id)) e.smooth = smSafe(e.id + ':0', () => smBody(e.id, 0, true)) || null;
  const tr = (e.X && e.X.wheelStyle && e.X.wheelStyle.r) || CARS[e.id].r || 0.3, rusty = car.rust > RUST_FROM ? car : null;
  G.K = dirtPack(G.arr, [Object.assign({}, D, {w: 0}), 1, rusty], e.id, tr, dz, dz); e.washK = G.K; e.washD = Object.assign({}, D, {w: 0});
  const R = G.R = {room: gwUpload(M), shade: gwUpload(Sh), cars: [e], lights, L, W, sun: {dir: [0.25, 0.35, 0.9], k: 0.95, amb: [0.5, 0.2], tone: [0.97, 0.98, 1]}};
  G.gl = GLT.gl;
  G.free = () => { document.body.classList.remove('mgwash'); if (G.gl && !G.gl.isContextLost()) for (const g of [R.room, R.shade, e.boxGpu]) if (g) G.gl.deleteBuffer(g.b); WG = null; };
  return G;
}
// The wash bay: painted block, a wet floor with a drain down each side, a hose on the wall, a shelf of bottles, a roll-up door
function washRoom(M, S0, L, W, lights) {
  const H = 4.4, q = gwRgb;
  gwQuad(M, [0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0], [0, 0, 1], q('#8f918f'), 1); gwQuad(M, [0, 0, H], [0, W, H], [L, W, H], [L, 0, H], [0, 0, -1], q('#6f7478'), 13);
  for (const [z0, z1, c] of [[0, 1.2, '#2f6f86'], [1.2, 1.32, '#e0b72a'], [1.32, H, '#c4cbca']]) {
    const k = q(c); gwQuad(M, [0, 0, z0], [L, 0, z0], [L, 0, z1], [0, 0, z1], [0, 1, 0], k, 2); gwQuad(M, [0, W, z0], [L, W, z0], [L, W, z1], [0, W, z1], [0, -1, 0], k, 2);
    gwQuad(M, [0, 0, z0], [0, W, z0], [0, W, z1], [0, 0, z1], [1, 0, 0], k, 3); gwQuad(M, [L, 0, z0], [L, W, z0], [L, W, z1], [L, 0, z1], [-1, 0, 0], k, 3);
  }
  const m = W / 2, c = L / 2;
  gwBox(M, L - 0.1, L - 0.02, m - 1.9, m + 1.9, 0, 3.3, '#2d3236', 9); gwQuad(M, [L - 0.105, m - 1.75, 0], [L - 0.105, m + 1.75, 0], [L - 0.105, m + 1.75, 3.15], [L - 0.105, m - 1.75, 3.15], [-1, 0, 0], q('#c9cdcf'), 7);
  for (const y of [m - 1.75, m + 1.55]) gwQuad(M, [1.4, y, 0.004], [L - 1.4, y, 0.004], [L - 1.4, y + 0.2, 0.004], [1.4, y + 0.2, 0.004], [0, 0, 1], q('#5d6163'), 14);
  for (const y of [0.02, W - 0.12]) for (const x of [c - 2.4, c + 2.4]) {   // hose reels
    gwCyl(M, 'y', x, 0, 1.75, 0.3, y, y + 0.1, '#a81c1c', '#a81c1c', 9, 20); gwCyl(M, 'y', x, 0, 1.75, 0.24, y ? y - 0.1 : y + 0.1, y ? y : y + 0.2, '#22262a', '#8d9196', 11, 20);
  }
  gwBox(M, 0.02, 0.32, m - 1.6, m + 1.6, 1.62, 1.66, '#5b6066', 9);
  ['#e0b72a', '#2f7fc4', '#e9ecec', '#c62b23', '#3f9a5a', '#2f7fc4', '#e9ecec', '#e0b72a'].forEach((k, i) => gwCyl(M, 'z', 0.17, m - 1.35 + i * 0.38, 0, 0.07, 1.66, 1.9 + (i * 3 % 4) * 0.03, k, '#22262a', 9, 12));
  for (const [x, y] of [[c - 3.1, 0.75], [c + 3.2, W - 0.75]]) { gwCyl(M, 'z', x, y, 0, 0.17, 0, 0.3, '#2f7fc4', '#eef6fa', 9, 18); gwBlob(S0, x - 0.1, x + 0.1, y - 0.1, y + 0.1, 0.14, 0.45); }
  for (const y of [m - 2.7, m, m + 2.7]) for (const x of [c - 2.6, c + 2.6]) { gwBox(M, x - 1.3, x + 1.3, y - 0.09, y + 0.09, 4.1, 4.18, '#2b2b2b', 9); gwBox(M, x - 1.25, x + 1.25, y - 0.05, y + 0.05, 4.06, 4.1, '#f4f8ff', 6); lights.push([x, y, 3.8, y === m ? 1.35 : 1.0, [0.96, 0.98, 1]]); }
  for (const [x, y] of [[1, 1], [L - 1, 1], [1, W - 1], [L - 1, W - 1], [c, 0.8], [c, W - 0.8]]) lights.push([x, y, 1.7, 1.15, [0.95, 0.97, 1]]);   // (soft light on its sides)
}

// ---- The shaders and the map's picture. False where the chip can't, and the car is washed at once instead
function washGL() {
  if (!gwInitGL()) return false;
  const Q = WASH_GL, gl = GLT.gl;
  if (Q.gl === gl && !gl.isContextLost()) return !Q.bad;
  Q.gl = gl; Q.bad = true; Q.sm = Q.room = Q.tex = null;
  if (gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision <= 0) return false;
  try {
    Q.room = gwProgram(gl, true);
    if (smInit() && CELG.loc.uKon) Q.sm = smInit(true);
    for (const P of [Q.room, Q.sm]) if (P) for (const k of ['uWash', 'uWb', 'uWx', 'uWo', 'uWf']) P.loc[k] = gl.getUniformLocation(P.prog, k);
    Q.tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, Q.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, WASH_W, WASH_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.activeTexture(gl.TEXTURE0); Q.bad = false;
  } catch (e) { console.warn('Washing by hand is unavailable:', e.message); }
  return !Q.bad;
}
function washPaint(G, cam) {
  const gl = GLT.gl, Q = WASH_GL, {dirt, foam, wet, px, e} = G;
  for (let i = 0, k = 0; i < WASH_N; i++, k += 4) { px[k] = dirt[i] * 255; px[k + 1] = foam[i] * 255; px[k + 2] = wet[i] * 255; }
  gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, Q.tex); const pm = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL); if (pm) gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, WASH_W, WASH_H, gl.RGBA, gl.UNSIGNED_BYTE, px); if (pm) gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.activeTexture(gl.TEXTURE0);
  for (const P of [Q.room, Q.sm]) if (P) {
    gl.useProgram(P.prog); gl.uniform1i(P.loc.uWash, 6); gl.uniform4f(P.loc.uWb, ...G.box); gl.uniform4fv(P.loc.uWx, e.washX = [G.shine, G.floor, G.film, 0]); gl.uniform3f(P.loc.uWo, e.ox, e.oy, 0); gl.uniform2f(P.loc.uWf, e.fx, e.fy);
    if (P.loc.uCar) gl.uniform4f(P.loc.uCar, e.ox, e.oy, e.fx, e.fy);
  }
  const a = GW.prog, b = GW.loc, c = CELG.prog, d = CELG.loc;   // (the garage's own drawing, with these shaders in place of its own)
  try { GW.prog = Q.room.prog; GW.loc = Q.room.loc; if (Q.sm) { CELG.prog = Q.sm.prog; CELG.loc = Q.sm.loc; } gwDraw(cam, G.R); } finally { GW.prog = a; GW.loc = b; CELG.prog = c; CELG.loc = d; }
}

// ---- Where you stand (G.a: the angle round the car from its nose), and what the aim is on
function washCam(G) {
  const [u0, u1, hw, H] = G.box, hl = (u1 - u0) / 2, c = Math.cos(G.a), s = Math.sin(G.a), w = Math.abs(s) * hl + Math.abs(c) * hw, dep = Math.abs(c) * hl + Math.abs(s) * hw, F0 = VH * 0.95;
  const phone = touchOn() && !PAD.live, n = dep * 0.6, far = Math.max(n + w * F0 / (0.43 * VW), dep + H * F0 / ((phone ? 0.5 : 0.62) * VH), dep + 1.2), most = Math.min((G.L / 2 - 0.45) / Math.max(0.01, Math.abs(c)), (G.W / 2 - 0.45) / Math.max(0.01, Math.abs(s))), D = Math.min(far, most), F = F0 * (D - n) / (far - n), z = Math.max(1.75, H + 0.62);
  return {x: G.L / 2 + c * D, y: G.W / 2 + s * D, z, c: -c, s: -s, F, cx: VW / 2, cy: VH * (phone ? 0.5 : 0.55) + F * (H / 2 - z) / D, w: VW, h: VH};
}
const washTo = (cam, x, y, z) => { const dx = x - cam.x, dy = y - cam.y, f = Math.max(0.1, dx * cam.c + dy * cam.s); return [cam.cx + cam.F * (dy * cam.c - dx * cam.s) / f, cam.cy - cam.F * (z - cam.z) / f, cam.F / f]; };
// The point of the car under a place on the screen, in its own frame, or null
function washHit(G, cam, mx, my) {
  const r = (mx - cam.cx) / cam.F, u = (cam.cy - my) / cam.F, d = [cam.c - cam.s * r, cam.s + cam.c * r, u], o = [cam.x - G.e.ox, cam.y - G.e.oy, cam.z]; let best = 1e9;
  for (const b of G.B) {
    let t0 = 0, t1 = best;
    for (let i = 0; i < 3 && t0 <= t1; i++) { const k = Math.abs(d[i]) < 1e-7 ? 1e-7 : d[i], p = (b[i * 2] - o[i]) / k, q = (b[i * 2 + 1] - o[i]) / k; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); }
    if (t0 <= t1 && t0 < best) best = t0;
  }
  return best < 1e8 ? [o[0] + d[0] * best, o[1] + d[1] * best, o[2] + d[2] * best] : null;
}
// The hose or the sponge at a point of the car, for dt seconds
function washTouch(G, k, h, cam, dt) {
  const {P, reg, dirt, foam, wet, hard, flow} = G, r = WASH_STEPS[k].r * G.size, ir = 1 / (r * r), ex = cam.x - G.e.ox, ey = cam.y - G.e.oy, ez = cam.z, [hx, hy, hz] = h;
  const face = WASH_REG.map(q => [q[4], q[5], q[6]]);
  for (let i = 0, j = 0; i < WASH_N; i++, j += 3) {
    const dz = P[j + 2] - hz; if (dz > r || dz < -r * 1.9) continue;
    const dx = P[j] - hx; if (dx > r || dx < -r) continue;
    const dy = P[j + 1] - hy, q = 1 - (dx * dx + dy * dy + dz * dz * (dz < 0 ? 0.28 : 1)) * ir; if (q <= 0) continue;   // (water runs down: it reaches farther below than above)
    const n = face[reg[i]]; if (!n || n[0] * (ex - P[j]) + n[1] * (ey - P[j + 1]) + n[2] * (ez - P[j + 2]) <= 0) continue;
    const p = Math.min(1, q * 1.7);
    if (k === 'soap') { foam[i] = Math.min(1, foam[i] + p * 7 * dt); dirt[i] = Math.max(Math.min(dirt[i], 0.1), dirt[i] - p * 3.4 * dt / hard[i]); wet[i] = 1; }
    else washRinse(G, k, i, p * 5.2 * dt), flow[i] = Math.max(flow[i], p);
  }
}
function washRinse(G, k, i, p) {
  const {dirt, foam, wet, hard} = G, lo = k === 'rinse' ? G.film : 0;
  if (dirt[i] > lo) dirt[i] = Math.max(lo, dirt[i] - p / (k === 'off' ? 0.6 : hard[i])); if (foam[i] > 0) foam[i] = Math.max(0, foam[i] - p * 1.1); wet[i] = Math.min(1, wet[i] + p * 3);
}
// Water running down the sides from where it hit, taking a little with it
function washRun(G, k, dt) {
  const {flow, reg} = G;
  for (const [x0, y0, w, h, , , nz] of WASH_REG) {
    if (nz) { for (let j = y0; j < y0 + h; j++) for (let i = 0; i < w; i++) flow[j * WASH_W + x0 + i] *= 0.8; continue; }
    for (let i = 0; i < w; i++) {
      const s = 0.86 + 0.11 * Math.abs(Math.sin(i * 12.9898 + y0) * 43.7 % 1);   // (some streams run farther than others)
      for (let j = 0; j < h; j++) { const q = (y0 + j) * WASH_W + x0 + i, up = j < h - 1 ? flow[q + WASH_W] * s : 0; flow[q] = Math.max(up, flow[q] * 0.72); if (flow[q] < 0.03) flow[q] = 0; else if (reg[q] < 9) washRinse(G, k, q, flow[q] * 1.1 * dt); }
    }
  }
}

// ---- How far along: each face of the car, and the places still to do that you can see
const washDone = (G, k, i) => k === 'rinse' ? G.dirt[i] <= G.film + 0.12 : k === 'soap' ? G.foam[i] > 0.5 && G.dirt[i] < 0.3 : G.foam[i] < 0.2 && G.dirt[i] < 0.14;
function washCount(G, k, cam) {
  const n = [0, 0, 0, 0, 0], d = [0, 0, 0, 0, 0], left = [];
  for (let i = 0; i < WASH_N; i++) if (G.on[i]) { const q = G.reg[i]; n[q]++; if (washDone(G, k, i)) d[q]++; else if (i % 7 === 0) left.push(i); }
  G.left = n.map((v, q) => v ? 1 - d[q] / v : 0); const all = n.reduce((a, b) => a + b, 0); G.share = d.reduce((a, b) => a + b, 0) / Math.max(1, all); G.part = n.map(v => v / all);
  G.spots = [];
  if (G.share > 0.55) for (const i of left) {
    if (G.spots.length > 9) break; const q = WASH_REG[G.reg[i]], x = G.P[i * 3], y = G.P[i * 3 + 1], z = G.P[i * 3 + 2]; if (q[4] * (cam.x - G.e.ox - x) + q[5] * (cam.y - G.e.oy - y) + q[6] * (cam.z - z) < 0.9) continue;
    { const s = washTo(cam, x + G.e.ox, y + G.e.oy, z), t = washHit(G, cam, s[0], s[1]); if (!t || Math.hypot(t[0] - x, t[1] - y, t[2] - z) > 0.2) continue; }
    if (!G.spots.some(p => Math.hypot(p[0] - x, p[1] - y, p[2] - z) < 0.55)) G.spots.push([x, y, z]);
  }
}
// Walking on when what you can see is done. The faces' own angles round the car: left, right, -, front, back
const WASH_ANG = [-Math.PI / 2, Math.PI / 2, 0, 0, Math.PI];
function washWalk(G) {
  if (G.to !== null || G.hold > 0) return;
  const x = G.cam.x - G.e.ox, y = G.cam.y - G.e.oy, [u0, u1, hw] = G.box, off = [-y - hw, y - hw, 0, x - u1, u0 - x];   // (how far out in front of each face you stand)
  const see = q => off[q] > 1.1, todo = [0, 1, 3, 4].filter(q => !G.skip[q] && G.left[q] > 0.12 && G.left[q] * G.part[q] > 0.01), stuck = G.stall > 2.2;
  if (stuck) { G.stall = 0; for (const q of todo) if (see(q)) G.skip[q] = 1; if (todo.every(see)) { if (G.share > 0.6) G.sweep = 0.01; else G.skip = {}; return; } }   // (at work and getting nowhere: good enough here)
  if (!todo.length || !stuck && (todo.some(see) || G.left[2] > 0.5)) return;   // (and the top before leaving the first side)
  let best = null; for (const q of todo) { if (see(q)) continue; const d = wrapA(WASH_ANG[q] - G.a), k = Math.abs(d) - (Math.sign(d) === G.dir ? 0.5 : 0); if (!best || k < best[0]) best = [k, d]; }
  G.dir = Math.sign(best[1]) || 1; G.to = G.a + best[1] - G.dir * 0.42;
}

// ---- The game (its shape: 409-mechanic-body.js)
MG_GAMES.wash = {
  aim: 'aim', key: 0.75, tap: true,
  get work() { return WASH_STEPS[MG.D.k].work; }, get btn() { return WASH_STEPS[MG.D.k].btn; },
  film: D => Math.max(D.m, D.d) > WASH_LIGHT ? WASH_FILM : 0,
  start(D) { const G = MG.g = WG; G.k = D.k; G.sweep = 0; G.flow.fill(0); G.last = null; G.spots = []; G.skip = {}; G.stall = 0; G.top = 0; G.share = 0; G.left = [1, 1, 1, 1, 1]; mgSay(WASH_STEPS[D.k].say); if (MG.si) washKeep(), careerSave(); },
  step(dt, press, fresh) {
    const G = MG.g, K = GW.keys, k = G.k, hose = k !== 'soap'; dt = Math.min(dt, 0.05); G.t += dt;
    if (gwStale()) return washEnd(false);   // (the graphics were lost: the garage starts again, with what was done kept)
    if (G.done) return this.finish(dt, fresh);
    // walking round: Q and E, the shoulder buttons, or spraying at the edge of the picture; or on by yourself
    const turn = (K.KeyE ? 1 : 0) - (K.KeyQ ? 1 : 0) + (G.stick || 0) + (press ? clamp((MG.x / VW - 0.93) / 0.05, 0, 1) - clamp((0.07 - MG.x / VW) / 0.05, 0, 1) : 0); G.stick = 0;
    if (turn) { G.to = null; G.hold = 1.2; G.dir = -Math.sign(turn); } else G.hold = Math.max(0, (G.hold || 0) - dt);
    let want = -turn * 1.5; if (G.to !== null) { const d = G.to - G.a; want = clamp(d * 3.2, -2, 2); if (Math.abs(d) < 0.04) G.to = null; }
    G.va += (want - G.va) * Math.min(1, dt * 9); G.a += G.va * dt;
    const cam = G.cam = washCam(G), x1 = MG.x, y1 = MG.y, [x0, y0] = G.last || [x1, y1], way = Math.hypot(x1 - x0, y1 - y0); G.last = [x1, y1];
    G.sp += (way / dt / VH - G.sp) * Math.min(1, dt * 12); if (way > 1) G.ang += wrapA(Math.atan2(y1 - y0, x1 - x0) - G.ang) * Math.min(1, dt * 6);
    G.hit = washHit(G, cam, x1, y1); G.on1 = press && !G.sweep;
    if (G.on1) {
      G.used += dt; const n = clamp(Math.ceil(way / (VH * 0.05)), 1, 6);
      for (let i = 1; i <= n; i++) { const h = i === n ? G.hit : washHit(G, cam, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); if (h) washTouch(G, k, h, cam, dt / n * (hose ? 1 : 0.55 + Math.min(1, G.sp * 1.6))); }
      if (hose) { G.floor = Math.min(1, G.floor + dt * 0.25); if (G.t > (G.buzz || 0)) { G.buzz = G.t + 0.12; padBuzz(0, G.hit ? 0.16 : 0.08, 110); } }
    }
    washRun(G, k === 'soap' ? 'rinse' : k, dt);
    mgLoop('wjet', G.on1 && hose ? 0.11 : 0); mgLoop('wdrum', G.on1 && hose && G.hit ? 0.15 : 0); mgLoop('wrub', G.on1 && !hose && G.hit ? 0.02 + 0.13 * clamp(G.sp, 0, 1) : 0);
    if ((G.ask -= dt) <= 0) { G.ask = 0.12; washCount(G, k, cam); if (G.share > G.top + 0.002) { G.top = G.share; G.stall = 0; } else if (G.on1 && G.hit) G.stall += 0.12; washWalk(G); if (!G.sweep && G.share >= WASH_ENOUGH) G.sweep = 0.01; }
    if (G.sweep) {   // nearly all of it: the rest goes by itself
      G.sweep += dt; const q = Math.min(1, dt * 9), {dirt, foam, wet} = G, d1 = k === 'rinse' ? G.film : k === 'soap' ? 0.1 : 0, f1 = k === 'soap' ? 1 : 0;
      for (let i = 0; i < WASH_N; i++) { if (dirt[i] > d1) dirt[i] += (d1 - dirt[i]) * q; foam[i] += (f1 - foam[i]) * q; wet[i] += (1 - wet[i]) * q; }
      if (G.sweep > 0.65) { if (MG.si + 1 < MG.stages.length) { mgHush(); mgStage(MG.si + 1); } else { G.dirt.fill(0); G.foam.fill(0); G.done = 0.001; G.to = null; mgHush(); washSqueak(); } }
    }
    washBits(G, dt, cam);
  },
  finish(dt, fresh) {   // a light runs along it, and a few glints
    const G = MG.g, [u0, u1, , H] = G.box; G.done += dt; G.on1 = false; G.va += (-0.22 - G.va) * Math.min(1, dt * 3); G.a += G.va * dt; G.cam = washCam(G);
    G.shine = u0 - 0.6 + (u1 - u0 + H + 1.6) * (G.done - 0.15) / 1.3; washBits(G, dt, G.cam);
    if (G.done > 0.5 && fresh || G.done > 2.6) washEnd(true);
  },
  onKey(e) {
    if (e.code === 'Escape' || e.code === 'Backquote' || e.code === 'Backspace') { e.preventDefault(); washEnd(!!WG.done); return true; }
    if (e.code === 'KeyR') { if (!e.repeat) { if (WG.done) washEnd(true); else washSkip(); } return true; }
    return false;
  },
  pad(ax) { const [a] = padStick(ax[2], ax[3]); MG.g.stick = a; },
  acts: () => WG.done ? [['=Space', 'Finish']] : [['=KeyQ', '◀ Turn'], ['=KeyE', 'Turn ▶'], ['=KeyR', 'Quick wash']],
  draw(g) { const G = MG.g; if (!G || !G.cam || gwStale()) return; washPaint(G, G.cam); g.setTransform(DPR, 0, 0, DPR, 0, 0); washOver(g, G); },
  hud(g) { if (MG.g) washHud(g, MG.g); }
};

// ---- Over the picture: spray, drops and suds, the lance or the sponge
function washBits(G, dt, cam) {
  const most = LOWG() ? 50 : 130, hose = G.k !== 'soap', U = Math.min(VH, VW) / 700, R = Math.random;
  if (G.on1 && G.hit) {
    G.pour += dt * (LOWG() ? 45 : 110) * (hose ? 1 : 0.35 * Math.min(1, G.sp * 2)); const p = washTo(cam, G.hit[0] + G.e.ox, G.hit[1] + G.e.oy, G.hit[2]);
    while (G.pour > 1) { G.pour--; if (G.drops.length < most) { const a = hose ? -Math.PI * R() : R() * 6.28, v = (hose ? 90 + R() * 260 : 20 + R() * 60) * U; G.drops.push({x: p[0] + (R() - 0.5) * 40 * U, y: p[1] + (R() - 0.5) * 30 * U, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.35 + R() * 0.45, r: (hose ? 0.8 + R() * 1.6 : 2 + R() * 4) * U, s: !hose}); } }
    if (hose && G.mist.length < (LOWG() ? 5 : 14) && R() < dt * 26) G.mist.push({x: p[0], y: p[1], vx: (R() - 0.5) * 80 * U, vy: -(20 + R() * 60) * U, t: 0, r: (26 + R() * 30) * U});
  }
  // drips off the bottom edge while it is wet
  if (G.used > 1 && R() < dt * (G.on1 && hose ? 30 : 9)) { const s = Math.sin(G.a) < 0 ? -1 : 1, p = washTo(cam, G.e.ox + G.box[0] + R() * (G.box[1] - G.box[0]), G.e.oy + s * G.box[2] * 0.9, 0.22 + R() * 0.1); if (G.drops.length < most) G.drops.push({x: p[0], y: p[1], vx: 0, vy: 20 * U, t: 0.28, r: 1.3 * U}); }
  const live = L => { let n = 0; for (const q of L) if (q.t > 0) L[n++] = q; L.length = n; };
  for (const q of G.drops) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.s ? 160 : 900) * U * dt; } live(G.drops);
  for (const q of G.mist) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += 60 * U * dt; } let n = 0; for (const q of G.mist) if (q.t < 0.9) G.mist[n++] = q; G.mist.length = n;
  if (G.done && G.done < 2 && R() < dt * 9) { const i = Math.floor(R() * WASH_N); if (G.on[i] && G.P[i * 3 + 2] > G.box[3] * 0.4) (G.glint = G.glint || []).push([G.P[i * 3], G.P[i * 3 + 1], G.P[i * 3 + 2], 0]); }
  for (const q of G.glint || []) q[3] += dt;
}
let WASH_ART = null;
function washArt() {   // a puff of mist and the sponge, painted once
  if (WASH_ART) return WASH_ART;
  const c = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d')); return k; }, r = seeded(9);
  const mist = c(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(235,244,250,0.5)'); q.addColorStop(0.5, 'rgba(235,244,250,0.18)'); q.addColorStop(1, 'rgba(235,244,250,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
  const sponge = c(240, 180, g => {
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.roundRect(30, 40, 188, 124, 34); g.fill();
    g.fillStyle = '#b8841c'; g.beginPath(); g.roundRect(22, 34, 188, 122, 34); g.fill(); const q = g.createLinearGradient(0, 20, 0, 140); q.addColorStop(0, '#f7d45c'); q.addColorStop(1, '#dea52e'); g.fillStyle = q; g.beginPath(); g.roundRect(22, 22, 188, 118, 34); g.fill();
    g.save(); g.beginPath(); g.roundRect(22, 22, 188, 118, 34); g.clip(); for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.7 ? 'rgba(140,92,14,0.45)' : 'rgba(255,240,180,0.5)'; g.beginPath(); g.ellipse(22 + r() * 188, 22 + r() * 118, 2 + r() * 6, 1.5 + r() * 4, r() * 3, 0, 7); g.fill(); } g.restore();
    for (let i = 0; i < 70; i++) { const a = r() * 6.283, x = 116 + Math.cos(a) * (88 + r() * 16), y = 92 + Math.sin(a) * (52 + r() * 20), s = 4 + r() * 11; g.fillStyle = `rgba(${240 + r() * 15 | 0},250,255,${0.55 + r() * 0.35})`; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.strokeStyle = 'rgba(150,185,205,0.35)'; g.lineWidth = 1; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(x - s * 0.3, y - s * 0.35, s * 0.2, 0, 7); g.fill(); }
  });
  return WASH_ART = {mist, sponge};
}
function washOver(g, G) {
  const U = Math.min(VH, VW) / 700, A = washArt(), cam = G.cam, x = MG.x, y = MG.y, hose = G.k !== 'soap';
  for (const q of G.mist) { g.globalAlpha = 0.8 * (1 - q.t / 0.9); g.drawImage(A.mist, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); } g.globalAlpha = 1;
  if (!G.done && G.spots.length && !G.sweep) { g.strokeStyle = `rgba(255,224,130,${0.45 + 0.3 * Math.sin(G.t * 5)})`; g.lineWidth = 2; for (const s of G.spots) { const p = washTo(cam, s[0] + G.e.ox, s[1] + G.e.oy, s[2]); g.beginPath(); g.arc(p[0], p[1], 9 * U, 0, 7); g.stroke(); } }   // (what you missed)
  if (!G.done && hose) {   // the lance, and the fan of water from its tip
    const bx = VW * 0.62 + x * 0.3, by = VH + 30 * U, d = Math.hypot(x - bx, y - by) || 1, l = Math.min(d * 0.45, 230 * U), ux = (x - bx) / d, uy = (y - by) / d, tx = bx + ux * l, ty = by + uy * l;
    if (G.on1) {
      const w = (G.hit ? 34 : 60) * U, q = g.createLinearGradient(tx, ty, x, y); q.addColorStop(0, 'rgba(240,248,255,0.75)'); q.addColorStop(1, `rgba(225,240,250,${G.hit ? 0.3 : 0.05})`); g.fillStyle = q;
      g.beginPath(); g.moveTo(tx - uy * 3 * U, ty + ux * 3 * U); g.lineTo(x - uy * w, y + ux * w); g.lineTo(x + uy * w, y - ux * w); g.lineTo(tx + uy * 3 * U, ty - ux * 3 * U); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1.2 * U; g.beginPath(); for (let i = 0; i < 9; i++) { const o = (Math.random() * 2 - 1) * w, a = Math.random() * 0.7, b = a + 0.12 + Math.random() * 0.2, L = d - l; g.moveTo(tx + ux * L * a - uy * o * a, ty + uy * L * a + ux * o * a); g.lineTo(tx + ux * L * b - uy * o * b, ty + uy * L * b + ux * o * b); } g.stroke();
      if (G.hit) { g.globalAlpha = 0.75; g.drawImage(A.mist, x - 62 * U, y - 52 * U, 124 * U, 104 * U); g.globalAlpha = 1; }
    }
    g.lineCap = 'round'; for (const [c, k] of [['#15171a', 15], ['#50565d', 10], ['rgba(255,255,255,0.3)', 2.5]]) { g.strokeStyle = c; g.lineWidth = k * U; g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty); g.stroke(); }
    g.strokeStyle = '#e0b72a'; g.lineWidth = 13 * U; g.beginPath(); g.moveTo(tx - ux * 16 * U, ty - uy * 16 * U); g.lineTo(tx, ty); g.stroke(); g.lineCap = 'butt';
  }
  g.fillStyle = 'rgba(236,246,252,0.8)'; g.beginPath(); for (const q of G.drops) if (!q.s) { g.moveTo(q.x + q.r, q.y); g.arc(q.x, q.y, q.r, 0, 7); } g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 1; g.fillStyle = 'rgba(235,248,255,0.45)'; g.beginPath(); for (const q of G.drops) if (q.s) { g.moveTo(q.x + q.r, q.y); g.arc(q.x, q.y, q.r, 0, 7); } g.fill(); g.stroke();
  if (!G.done && !hose) { const k = (G.on1 ? 0.62 : 0.68) * U * clamp(cam.F / 700 / U * 0.95, 0.7, 1.25); g.save(); g.translate(x, y); g.rotate(clamp(Math.sin(G.ang) * 0.3, -0.35, 0.35)); g.drawImage(A.sponge, -116 * k, -88 * k, 240 * k, 180 * k); g.restore(); }
  if (!G.done && hose && !G.on1) { g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 15 * U, 0, 7); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
  for (const q of G.glint || []) {
    const t = q[3] / 0.55; if (t >= 1) continue; const p = washTo(cam, q[0] + G.e.ox, q[1] + G.e.oy, q[2]), r = Math.sin(t * Math.PI) * 26 * U; g.fillStyle = 'rgba(255,255,255,0.95)';
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 0.5, k = i % 2 ? 0.14 : 1; g.lineTo(p[0] + Math.cos(a) * r * k, p[1] + Math.sin(a) * r * k); } g.fill();
  }
}
// The readouts: the step, how far along, and the car from above with what is left on each side of it
function washHud(g, G) {
  const F = (n, w = 600) => { g.font = `${w} ${n}px "Barlow Condensed", system-ui, sans-serif`; }, phone = touchOn() && !PAD.live, x0 = 14, y0 = phone ? 62 : 14, n = MG.stages.length;
  const t1 = MG.W.name, t2 = G.done ? 'Done' : `${n > 1 ? `${MG.si + 1} of ${n}  ·  ` : ''}${MG.D.title}  ·  ${Math.round(Math.min(1, G.share / WASH_ENOUGH) * 100)}%`;
  g.textBaseline = 'top'; g.textAlign = 'left'; F(21); const room = VW - x0 * 2 - 100, w1 = Math.min(room, g.measureText(t1).width); F(16, 500); const w = Math.max(w1, g.measureText(t2).width, 170) + 100;
  g.fillStyle = 'rgba(12,14,16,0.78)'; g.fillRect(x0, y0, w, 62); g.fillStyle = '#e0b72a'; F(21); g.fillText(t1, x0 + 14, y0 + 7, room); g.fillStyle = '#d8d5ce'; F(16, 500); g.fillText(t2, x0 + 14, y0 + 31);
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x0 + 14, y0 + 53, w - 100, 3); g.fillStyle = '#7fc4ff'; g.fillRect(x0 + 14, y0 + 53, (w - 100) * Math.min(1, G.share / WASH_ENOUGH), 3);
  const cx = x0 + w - 42, cy = y0 + 31, col = q => { const v = G.done ? 0 : clamp(G.left[q] / 0.75, 0, 1); return `rgb(${127 + 45 * v | 0},${196 - 76 * v | 0},${255 - 190 * v | 0})`; }, lw = 5;   // (its nose to the right)
  g.fillStyle = col(2); g.globalAlpha = 0.55; g.fillRect(cx - 19, cy - 8, 38, 16); g.globalAlpha = 1;
  g.fillStyle = col(0); g.fillRect(cx - 22, cy - 11 - lw, 44, lw); g.fillStyle = col(1); g.fillRect(cx - 22, cy + 11, 44, lw); g.fillStyle = col(3); g.fillRect(cx + 23, cy - 10, lw, 20); g.fillStyle = col(4); g.fillRect(cx - 23 - lw, cy - 10, lw, 20);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + Math.cos(G.a) * 34, cy + Math.sin(G.a) * 24, 3, 0, 7); g.fill();   // you
  g.textAlign = 'center';
  const box = (t, y, size, c) => { F(size); const m = VW - 24, bw = Math.min(m, g.measureText(t).width + 30); g.fillStyle = 'rgba(12,14,16,0.8)'; g.fillRect(VW / 2 - bw / 2, y, bw, size + 14); g.fillStyle = c; g.fillText(t, VW / 2, y + 7, bw - 20); };
  if (G.done) { g.globalAlpha = clamp(G.done * 3 - 0.6, 0, 1); box('Spotless', VH * 0.17, 34, '#9fd08a'); g.globalAlpha = 1; return; }
  if (MG.sayT > 0) { g.globalAlpha = Math.min(1, MG.sayT * 2); box(MG.say, y0 + 70, VW < 500 ? 17 : 20, '#e8e6e0'); g.globalAlpha = 1; }
  if (phone) { if (!G.used) box(`Hold a finger on the car to ${WASH_STEPS[G.k].work}`, VH * 0.72, 18, '#e8e6e0'); return; }
  const P = PAD.live, a = `${P ? 'Left stick' : 'Mouse or arrow keys'}: aim    Hold ${mgBtn()}: ${WASH_STEPS[G.k].work}    ${P ? `${padName(4)} / ${padName(5)}` : 'Q / E'}: walk around`, b = `${P ? padName(2) : 'R'}: wash it quickly    ${P ? padName(1) : 'Esc'}: stop here`; F(16);
  if (g.measureText(a + b).width + 60 < VW) box(a + '    ' + b, VH - 44, 16, '#b8b4aa'); else { box(a, VH - 78, 16, '#b8b4aa'); box(b, VH - 42, 16, '#b8b4aa'); }
}

// ---- Sounds: loops for mgLoop (409-mechanic.js), and the squeak of a clean panel
Object.assign(MG_LOOPS, {
  // the fan of water leaving the tip: a hard hiss, with the pump's quick flutter in it
  wjet: (d, sr) => { let a = 0, b = 0, w = 0; for (let i = 0; i < d.length; i++) { const x = Math.random() * 2 - 1; a += (x - a) * 0.75; b += (a - b) * 0.2; w += ((Math.random() * 2 - 1) - w) * 0.002; d[i] = (a - b) * (0.8 + 0.12 * Math.sin(i / sr * 6.2832 * 47) + 5 * w); } },
  // and drumming on sheet metal: thousands of drops, each a small thud, the panel humming under them
  wdrum: (d, sr) => { let a = 0, b = 0, y1 = 0, y2 = 0; const f = 2 * Math.cos(6.2832 * 210 / sr) * 0.994, r = 0.994 * 0.994; for (let i = 0; i < d.length; i++) { const x = Math.random() < 0.05 ? (Math.random() * 2 - 1) * Math.random() * 3 : 0; a += (x - a) * 0.22; b += (a - b) * 0.012; const y = a * 0.09 + f * y1 - r * y2; y2 = y1; y1 = y; d[i] = (a - b) * 1.6 + y * 0.35; } },
  // a full sponge: a soft wet rub, and bubbles bursting
  wrub: (d, sr) => { let a = 0, b = 0, w = 0; for (let i = 0; i < d.length; i++) { const x = Math.random() * 2 - 1; a += (x - a) * 0.17; b += (a - b) * 0.03; w += ((Math.random() * 2 - 1) - w) * 0.0012; d[i] = (a - b) * (0.7 + 9 * w) + (Math.random() < 0.0016 ? (Math.random() - 0.5) * 0.7 : 0); } }
});
function washSqueak() {   // a thumb down wet, clean paint: skin sticking and slipping, its pitch rising as it speeds up
  if (!AU) return; const c = AU.c, sr = c.sampleRate;
  for (const [at, f0, f1, len] of [[0.15, 820, 1180, 0.17], [0.42, 900, 1500, 0.22]]) {
    const b = c.createBuffer(1, Math.ceil(sr * len), sr), d = b.getChannelData(0); let ph = 0, j = 0;
    for (let i = 0; i < d.length; i++) { const t = i / d.length; j += ((Math.random() * 2 - 1) - j) * 0.02; ph += (f0 + (f1 - f0) * t * t) * (1 + j * 0.25) / sr; const s = ph % 1; d[i] = ((s < 0.86 ? s / 0.86 : (1 - s) / 0.14) - 0.5 + 0.25 * Math.sin(ph * 12.566)) * Math.sin(Math.PI * t) * (0.8 + j * 2); }
    const s = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = 1900; q.Q.value = 0.8; s.buffer = b; g.gain.value = 0.16; s.connect(q); q.connect(g); g.connect(AU.master); s.start(c.currentTime + at);
  }
}
