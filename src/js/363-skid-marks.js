/* ---------- Skid marks: what your tires leave on the ground ---------- */
// Each tire that is really sliding (spun up, locked, or pushed sideways past its grip) leaves a strip behind it: black
// rubber on pavement, a scuffed track on dirt, grass and snow. The slip is the game's own (S.spin, S.lockF, S.lockR,
// S.absAct, S.vsF, S.vsR, worked out in physics), the same numbers the smoke goes by. This file only reads the
// car, so it cannot change how it drives. Settings > Graphics > Skid marks turns it off (SETTINGS.skids).
//
// The strips are short pieces in one fixed list that is written round and round (SKID.f, SK_CAP pieces): when it is full
// the newest piece takes the oldest one's place, and the oldest third is always fading out, so nothing disappears
// suddenly and it never grows. A piece has four corners, left and right at its start and its end; the next piece of the
// same tire starts on exactly the corners where the last one ended, so no gaps or overlaps show.
// On WebGL the list lives on the graphics chip and only new pieces are sent to it; Classic paints it in 2D.
//
// Rivals and the police leave marks too (skidOthers): each has its own list of wheels like SKID.wheels, and the list of
// pieces is shared.
const SK_CAP = 9000, SK_LOW = 2500;   // pieces kept (Graphics: Low and the Classic renderer show the newest SK_LOW); a slide takes about 2 to 5 a tire each meter
const SK_ST = 6;   // numbers a corner: x, y, z, color and strength (4 bytes), its place in the list, side (-1 / 1, + 10 on loose ground)
const SKID = {f: null, u8: null, prev: null, n: 0, S: null, map: '', wheels: [], lay: null, layKey: '',
  gl: null, prog: null, loc: null, vb: null, ib: null, lo: SK_CAP, hi: -1, pend: false, fail: false, hid: new Map(), tick: 0};
function skidClear() { SKID.n = 0; SKID.ep = (SKID.ep || 0) + 1; SKID.pend = false; SKID.wheels.length = 0; SKID.hid.clear(); }

// Where the tires touch the ground on the car being driven, from its model (as the wheels are drawn, 140): along the car,
// across it (+ right), half its width, on the front axle or not. Dual tires leave a strip each
function skidLayout() {
  const ws = CFG.wheelStyle, key = CFG.body + '|' + (ws ? ws.track + ',' + ws.w : '');
  if (SKID.lay && SKID.layKey === key) return SKID.lay;
  SKID.layKey = key; SKID.wheels.length = 0;
  return (SKID.lay = skidTires(CFG.body, ws));
}
function skidTires(body, ws) {
  const C = CARS[body] || {}, sh = C.shape || C.sideShape, out = [];
  if (sh && !sh.noWheels && !C.horse && sh.axles && sh.axles.length) {
    const fu = Math.max(...sh.axles), tw = (ws && ws.w) || sh.tw || 0.1, tr = (sh.track || 0) + ((ws && ws.track) || 0);
    for (const u of sh.axles) {
      const front = u === fu;
      if (sh.bike || (sh.trike && front)) out.push({u, v: 0, hw: (front && sh.twF) || tw, front});
      else for (const s of [-1, 1]) {
        if (sh.duals && !front) for (const o of [-1, 1]) out.push({u, v: s * (sh.track + o * (sh.tw + 0.015)), hw: sh.tw, front});
        else out.push({u, v: s * tr, hw: tw, front});
      }
    }
  }
  return out;
}

// What a tire is on, and the color it leaves there: {loose, c}. Surfaces by the ground's own numbers (surfaceAt, 150)
const SK_LOOSE = new Set([0, 6, 7, 8, 14, 15, 19, 20, 21, 22, 24, 25, 27, 30, 31, 32]);   // (grass, dirt, gravel, sand)
const SK_RUBBER = {loose: false, c: [9, 9, 9]};
function skidGround(x, y) {
  if (!RM.d && MAP_KIND !== 'world') buildRoadMap();   // (a slide before the map's first picture)
  const world = MAP_KIND === 'world', sf = surfaceAt(x, y), K = world ? (WORLD.ctx && !WS.conn ? WORLD.ctx.kind : 'link') : MAP_KIND, snow = snowGround() || wxCover() > 0.4;
  const loose = K === 'frost' || (isDirtMap(K) && !(K === 'coyote' && !world && !onDirt())) || SK_LOOSE.has(sf);
  if (!loose && !(snow && ![1, 3, 4, 18].includes(sf))) return SK_RUBBER;
  if (snow || K === 'frost') return {loose: true, c: [166, 175, 191]};   // (pressed snow, bluish in its groove)
  const g = groundRgb(x, y, {snow: false, pass: isPassMap(), forest: isFallMap()}), wet = 1 - 0.28 * (S.rain || 0);
  // Grass is torn off the soil under it; dirt and gravel show paler where the top is scraped away
  const c = g[1] > g[0] ? mix3(g, [146, 116, 78], 0.75) : mix3(g, [232, 208, 170], 0.38);
  return {loose: true, c: c.map(v => clamp(Math.round(v * wet), 0, 255))};
}

// One corner of a piece: at k (0-3: start left, start right, end left, end right) of the piece in place i
function skidCorner(i, k, x, y, z, c, a, side) {
  const o = (i * 4 + k) * SK_ST, f = SKID.f, b = SKID.u8, q = (o + 3) * 4;
  f[o] = x; f[o + 1] = y; f[o + 2] = z;
  b[q] = c[0]; b[q + 1] = c[1]; b[q + 2] = c[2]; b[q + 3] = clamp(a, 0, 1) * 255;
  f[o + 4] = i; f[o + 5] = side;
  if (i < SKID.lo) SKID.lo = i; if (i > SKID.hi) SKID.hi = i;
}
// The end of a tire's current piece, moved to where the tire is now: across the way it slides
function skidEnd(W, x, y, dx, dy, half, a) {
  const i = W.id % SK_CAP, g = W.g.loose ? 10 : 0, lx = x + dy * half, ly = y - dx * half, rx = x - dy * half, ry = y + dx * half;
  skidCorner(i, 2, lx, ly, elev(lx, ly), W.g.c, a, g - 1); skidCorner(i, 3, rx, ry, elev(rx, ry), W.g.c, a, g + 1);
}
// A new piece: from the end of the last one (after: its number), or a fresh start a little behind the tire
function skidPiece(W, after, x, y, dx, dy, half, a) {
  const id = SKID.n++, i = id % SK_CAP, f = SKID.f, b = SKID.u8, g = W.g.loose ? 10 : 0;
  SKID.prev[i] = after;
  W.id = id; W.dx = dx; W.dy = dy; W.len = 0; W.a0 = a;
  if (after >= 0) {
    const p = after % SK_CAP;
    for (const k of [0, 1]) { const o = (p * 4 + k + 2) * SK_ST; skidCorner(i, k, f[o], f[o + 1], f[o + 2], W.g.c, b[(o + 3) * 4 + 3] / 255, g + (k ? 1 : -1)); }
  } else {
    const sx = x - dx * 0.12, sy = y - dy * 0.12;
    for (const k of [0, 1]) { const s = k ? half : -half, ex = sx - dy * s, ey = sy + dx * s; skidCorner(i, k, ex, ey, elev(ex, ey), W.g.c, a * 0.4, g + (k ? 1 : -1)); }
  }
  skidEnd(W, x, y, dx, dy, half, a);
}
// One tire, one step. W: its memory. (x, y): where it touches the ground; (vx, vy): how it moves over it, m/s; h: the way
// the wheel points; hw: half its width; k: how hard it slides, 0 to 1 (0 when it rolls, or is off the ground)
function skidWheel(W, x, y, vx, vy, h, hw, k, up, dt) {
  const sp = Math.hypot(vx, vy);
  // Put down somewhere else (a reset, fast travel, back on the road): never a line from where it was
  if (W.id >= 0 && Math.hypot(x - W.x, y - W.y) > sp * dt * 2 + 0.8) { W.id = -1; W.k = 0; }
  if (up) { W.id = -1; W.k = 0; W.x = x; W.y = y; return; }   // (off the ground: it ends right there)
  W.k += (k - W.k) * Math.min(1, dt / (k > W.k ? 0.05 : 0.09));   // (eased, so a mark starts and ends softly and never flickers)
  if (W.k < 0.035) {
    if (W.id >= 0) { const o = W.id % SK_CAP; for (const c of [2, 3]) SKID.u8[((o * 4 + c) * SK_ST + 3) * 4 + 3] = 0; SKID.lo = Math.min(SKID.lo, o); SKID.hi = Math.max(SKID.hi, o); }
    W.id = -1; W.x = x; W.y = y; return;
  }
  const slow = sp < 0.4, dx = slow ? (W.id >= 0 ? W.dx : Math.cos(h)) : vx / sp, dy = slow ? (W.id >= 0 ? W.dy : Math.sin(h)) : vy / sp;
  const turn = W.id >= 0 ? dx * W.dx + dy * W.dy : 1;
  if (turn < 0) W.id = -1;   // (it slides back the other way: a new strip)
  const moved = Math.hypot(x - W.x, y - W.y);
  if (W.id < 0 || W.gx === undefined || Math.hypot(x - W.gx, y - W.gy) > 0.4) {   // (the ground, asked again every 40 cm)
    const g = skidGround(x, y); W.gx = x; W.gy = y;
    if (W.id >= 0 && g.loose !== W.g.loose) W.id = -1;   // (off the pavement's edge, or back onto it)
    W.g = g;
  }
  // Its strip: the tire's width rolling straight, about its footprint's length when it goes sideways
  const cb = Math.abs(dx * Math.cos(h) + dy * Math.sin(h)), half = hw * cb + 0.1 * Math.sqrt(Math.max(0, 1 - cb * cb));
  const a = Math.min(0.9, W.k * (W.g.loose ? 0.85 : 0.78 * (1 - 0.6 * (S.rain || 0))));
  if (W.id < 0) skidPiece(W, -1, x, y, dx, dy, half, a);
  else {
    W.len += moved;
    skidEnd(W, x, y, dx, dy, half, a);
    // Long pieces where it slides straight, short ones where it turns, so curves are smooth and the list lasts
    if (W.len > 1.1 || (W.len > 0.12 && (turn < 0.9976 || Math.abs(a - W.a0) > 0.12))) skidPiece(W, W.id, x, y, dx, dy, half, a);
  }
  W.x = x; W.y = y;
}

// Your car, once a frame after its physics (300). K: how hard each axle slides (skidSlip); M: how it moves (v along the
// car, vy across it, r its turning rate), S itself in a drive, worked out from the recording in a Studio replay
function skidStep(dt, K = null, M = S) {
  if (SKID.S !== S || SKID.map !== MAP_KIND) { skidClear(); SKID.S = S; SKID.map = MAP_KIND; }   // (a new drive, a reset or another map: clean ground)
  if (SETTINGS.skids === 'off') { if (SKID.n) skidClear(); return; }
  if (SHOWCASE || !(dt > 0)) return;
  if (!SKID.f) { const b = new ArrayBuffer(SK_CAP * 4 * SK_ST * 4); SKID.f = new Float32Array(b); SKID.u8 = new Uint8Array(b); SKID.prev = new Int32Array(SK_CAP); }
  K = K || skidSlip();
  const L = skidLayout(), c = Math.cos(S.h), s = Math.sin(S.h);
  const lean = clamp((M.v || 0) * (M.r || 0) / 9.81, -1, 1);   // (cornering presses on the outside tires, and they mark darker)
  const tilt = CFG.trikeTips && S.sb && Math.abs(S.sb.tilt || 0) > 0.065 ? Math.sign(S.sb.tilt) : 0;   // (a three-wheeler up on two: its inside rear is in the air)
  for (let i = 0; i < L.length; i++) {
    const q = L[i], W = SKID.wheels[i] || (SKID.wheels[i] = {id: -1, k: 0, x: 0, y: 0, dx: 1, dy: 0, len: 0, a0: 0, g: SK_RUBBER});
    const bu = M.v - M.r * q.v, bv = M.vy + M.r * q.u, up = K.up || (q.front && S.wh > 0.05) || (tilt && q.v * tilt < 0);
    skidWheel(W, S.x + c * q.u - s * q.v, S.y + s * q.u + c * q.v, c * bu - s * bv, s * bu + c * bv, S.h + (q.front ? S.steer || 0 : 0), q.hw,
      (q.front ? K.f : K.r) * (1 - 0.35 * lean * Math.sign(q.v)), up, dt);
  }
}
// A Studio replay (409-studio.js): a recording holds where the car was and which way it pointed, not its wheelspin, its
// brakes or its steering, so only slides of the tail are marked, from how fast the rear axle really moved sideways
function skidReplay(g, t, dt) {
  const a = ghostPose(g, clamp(t - 0.1, 0, g.time)), b = ghostPose(g, clamp(t + 0.1, 0, g.time)), c = Math.cos(S.h), s = Math.sin(S.h);
  const wx = (b.x - a.x) / 0.2, wy = (b.y - a.y) / 0.2, M = {v: wx * c + wy * s, vy: wy * c - wx * s, r: wrapA(b.h - a.h) / 0.2};
  const pk = 1.2 * CFG.muR * surfGrip() * CFG.mass * 9.81 * CFG.a / CFG.wb / Math.max(1, CFG.Cr * (onDirt() ? 0.5 : 1));   // (the slip angle its tires hold, as in physics)
  skidStep(dt, {up: S.hz > 0.02 || !!CFG.trikeTips, f: 0, r: SK_LAT(Math.max(0, Math.abs(M.vy - CFG.b * M.r) - Math.abs(M.v) * Math.tan(Math.min(1.2, pk))))}, M);
}
// Rivals and the police, once a frame after they have moved. They don't have tires of their own to ask, so it goes by what
// they do: more pull than the tires hold off the line (ai.spinK, 401), braking hard, and moving sideways (a slide, a knock,
// a spun patrol car). Only near you, and not on Graphics: Low
const SK_LAY = new Map(), SK_NEAR = 130;
function skidOthers(dt) {
  if (!SKID.f || SKID.S !== S || SHOWCASE || SETTINGS.skids === 'off' || LOWG() || !(dt > 0)) return;
  if (EVT !== null && RX && RX.ais) for (const ai of RX.ais) {
    const p = aiPose(ai);
    skidOther(ai, ai.body, p.x, p.y, p.h, (ai.hz || 0) > 0.02, ai.spinK || 0, ai.brk || 8, dt);
  }
  if (MAP_KIND === 'world') for (const u of COP.units) skidOther(u, u.body, u.x, u.y, u.h, false, 0, 9, dt);
}
function skidOther(o, body, x, y, h, up, spin, brk, dt) {
  const M = o.skid || (o.skid = {x, y, h, v: 0, wheels: []}), wx = (x - M.x) / dt, wy = (y - M.y) / dt, r = wrapA(h - M.h) / dt;
  const jump = Math.hypot(wx, wy) > 120 || M.ep !== SKID.ep, c = Math.cos(h), s = Math.sin(h), v = wx * c + wy * s, vy = wy * c - wx * s;
  const a = (v - M.v) / dt; M.x = x; M.y = y; M.h = h; M.v = v; M.ep = SKID.ep;
  if (jump || Math.hypot(x - S.x, y - S.y) > SK_NEAR) { for (const W of M.wheels) { W.id = -1; W.k = 0; } return; }   // (put down somewhere else, or too far off to see)
  const C = CARS[body] || {}, dr = C.drive;
  M.a = (M.a || 0) + (a - (M.a || 0)) * Math.min(1, dt / 0.08);   // (smoothed: a frame's jitter is not a stop)
  const lat = SK_LAT(Math.max(0, Math.abs(vy) - Math.abs(v) * 0.12)), brake = v > 6 && M.a < -0.85 * brk ? 0.32 : 0, go = spin > 0.05 && v > 0.3 ? clamp(0.3 + spin * 0.6, 0, 0.85) : 0;
  let L = SK_LAY.get(body); if (!L) SK_LAY.set(body, L = skidTires(body, null));
  for (let i = 0; i < L.length; i++) {
    const q = L[i], W = M.wheels[i] || (M.wheels[i] = {id: -1, k: 0, x: 0, y: 0, dx: 1, dy: 0, len: 0, a0: 0, g: SK_RUBBER});
    const bu = v - r * q.v, bv = vy + r * q.u, k = Math.max(lat, q.front ? brake : 0, (q.front ? dr === 'front' || dr === 'awd' : dr !== 'front') ? go : 0);
    skidWheel(W, x + c * q.u - s * q.v, y + s * q.u + c * q.v, c * bu - s * bv, s * bu + c * bv, h, q.hw, k, up, dt);
  }
}
const SK_LAT = v => clamp(((v || 0) - 0.35) / 4.5, 0, 0.9);   // (sideways, m/s past the tires' grip)
// How hard each axle is sliding, 0 to 1, from physics' own numbers
function skidSlip() {
  const up = S.hz > 0.02 || !!S.tip || !!S.hover || S.water > 0.1, sp = Math.hypot(S.v, S.vy), dr = CFG.drive;
  const sl = S.ww - S.v, spin = S.spin ? clamp(0.4 + sl / 11, 0.4, 1) : S.engineOn && !CFG.tcs ? 0.3 * clamp((sl - 2) / 2, 0, 1) : 0;   // (wheelspin: dark once it smokes, faint just before; traction control holds it there)
  // Braking as hard as the tires hold, without locking: the fronts leave a faint gray, as soon as they squeal (070)
  const edge = S.brake > 0.5 && S.bRatio > 0.75 ? 0.3 * clamp(((S.tireUse || 0) - 0.93) / 0.1, 0, 1) * clamp((sp - 6) / 6, 0, 1) : 0;
  const lat = SK_LAT, roll = clamp((sp - 0.3) / 2, 0, 1);
  return {up,
    f: Math.max(dr !== 'rear' && dr ? spin : 0, S.lockF ? 0.9 * roll : S.absAct ? 0.3 * clamp((sp - 3) / 4, 0, 1) : edge, lat(S.vsF)),
    r: Math.max(dr !== 'front' ? spin : 0, S.lockR ? 0.8 * roll : 0, lat(S.vsR))};
}

// ---- Drawing. Called once the ground and its paint are down (draw, 220)
function skidDraw() {
  SKID.pend = false;
  if (!SKID.n || SKID.S !== S || SHOWCASE || SETTINGS.skids === 'off') return;
  if (glsOn() && skidInit()) SKID.pend = true;   // (WebGL: skidOverlay lays them down with the sun's shadows, before anything that stands on the ground)
  else skidPaint();
}
const SK_SHOWN = () => LOWG() ? SK_LOW : SK_CAP;
function skidInit() {
  const gl = GLT.gl;
  if (SKID.gl === gl) return !SKID.fail;
  SKID.gl = gl; SKID.fail = false;   // (a new context, also after Graphics changes: everything on it is made again)
  try {
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, `
      attribute vec3 aPos; attribute vec4 aCol; attribute vec2 aX;
      uniform vec3 uCam; uniform vec2 uCS; uniform float uF; uniform vec2 uCtr; uniform vec2 uSize; uniform vec2 uRoll; uniform vec3 uRing; ${TILT_GLSL}
      varying vec4 vCol; varying vec2 vE;
      void main() {
        float age = mod(uRing.x - aX.x + uRing.y, uRing.y);   // (how many pieces ago it was laid)
        float dx = aPos.x - uCam.x, dy = aPos.y - uCam.y;
        float f = dx * uCS.x + dy * uCS.y, r = dy * uCS.x - dx * uCS.y, u = aPos.z - uCam.z; tilt(f, u);
        float a = aCol.a * (1.0 - smoothstep(uRing.z * 0.67, uRing.z, age + 1.0)) * (1.0 - smoothstep(110.0, 210.0, length(vec2(dx, dy))));
        if (age >= uRing.z) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vCol = vec4(0.0); vE = vec2(0.0); return; }
        float near = 0.5, far = 2000.0;   // (the same camera and depth as the ground's shader)
        // The ground's mesh is flat between points 2 m apart, so it can stand a few centimeters over the true ground. The
        // depth is that of a point 7 cm higher on the same line of sight: never lost in the ground, still behind a hill
        float back = 1.0 / (1.0 - clamp(0.07 / max(uCam.z - aPos.z, 0.5), 0.004, 0.14));
        gl_Position = vec4((2.0 * uCtr.x / uSize.x - 1.0) * f + 2.0 * uF * (r * uRoll.x + u * uRoll.y) / uSize.x,
                           (1.0 - 2.0 * uCtr.y / uSize.y) * f + 2.0 * uF * (u * uRoll.x - r * uRoll.y) / uSize.y,
                           (f * (far + near) - 2.0 * far * near * back) / (far - near), f);
        vCol = vec4(aCol.rgb, a);
        vE = aX.y > 5.0 ? vec2(aX.y - 10.0, 1.0) : vec2(aX.y, 0.0);
      }`));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `
      precision mediump float; varying vec4 vCol; varying vec2 vE;
      void main() {
        float e = abs(vE.x), a = vCol.a * (1.0 - smoothstep(0.7, 1.0, e));
        vec3 c = vCol.rgb;
        if (vE.y > 0.5) c *= mix(0.84, 1.14, smoothstep(0.25, 0.75, e));   // (a groove, with what it threw up along its sides)
        else a *= 0.86 + 0.14 * cos(vE.x * 9.4);   // (the tread's ribs)
        gl_FragColor = vec4(min(c, 1.0) * a, a);
      }`));
    ['aPos', 'aCol', 'aX'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    SKID.prog = p; SKID.loc = {};
    for (const n of ['uCam', 'uCS', 'uF', 'uCtr', 'uSize', 'uRoll', 'uRing']) SKID.loc[n] = gl.getUniformLocation(p, n);
    SKID.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, SKID.vb); gl.bufferData(gl.ARRAY_BUFFER, SKID.f, gl.DYNAMIC_DRAW);
    const ix = new Uint16Array(SK_CAP * 6);
    for (let i = 0; i < SK_CAP; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
    SKID.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, SKID.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    SKID.lo = SK_CAP; SKID.hi = -1;
  } catch (e) { SKID.fail = true; console.warn('Skid marks: painted in 2D,', e.message || e); }
  return !SKID.fail;
}
// Into the cleared WebGL picture of the world's first slice, over the ground picture and its paint and under the sun's
// shadows and everything that stands on the ground. The ground's depth is still there, so hills hide them (glsRender)
function skidOverlay() {
  SKID.pend = false;
  const gl = SKID.gl, L = SKID.loc, B = SK_ST * 4;
  gl.useProgram(SKID.prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, SKID.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, SKID.ib);
  if (SKID.hi >= SKID.lo) {   // (what is new since the last frame)
    gl.bufferSubData(gl.ARRAY_BUFFER, SKID.lo * 4 * B, SKID.f.subarray(SKID.lo * 4 * SK_ST, (SKID.hi + 1) * 4 * SK_ST));
    SKID.lo = SK_CAP; SKID.hi = -1;
  }
  tiltGL(gl, SKID.prog); gl.uniform3f(L.uCam, CAMX, CAMY, CAMZ); gl.uniform2f(L.uCS, Math.cos(CAMYAW), Math.sin(CAMYAW)); gl.uniform1f(L.uF, F);
  gl.uniform2f(L.uCtr, VW / 2, HOR); gl.uniform2f(L.uSize, VW, VH); gl.uniform2f(L.uRoll, Math.cos(VIEW_ROLL), Math.sin(VIEW_ROLL));
  gl.uniform3f(L.uRing, (SKID.n - 1) % SK_CAP, SK_CAP, SK_SHOWN());
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  for (let i = 0; i < 3; i++) gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, B, 0); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, B, 12); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, B, 16);
  gl.drawElements(gl.TRIANGLES, Math.min(SKID.n, SK_CAP) * 6, gl.UNSIGNED_SHORT, 0);
  gl.depthMask(true);
  gl.useProgram(GLS.prog);
}
// Classic: painted in 2D. Each tire's strip is followed back from its newest piece and filled in stretches of about the
// same strength, each one shape so no seams show. Only what is near, and a stretch behind a hill is left out (asked again
// every sixth frame)
const SK_SEEN = new Uint8Array(SK_CAP);
function skidPaint() {
  const f = SKID.f, b = SKID.u8, n = SKID.n, shown = Math.min(n, SK_LOW), oldest = n - shown, far = LOWG() ? 60 : 90, cc = Math.cos(CAMYAW), cs = Math.sin(CAMYAW);
  SK_SEEN.fill(0); SKID.tick++;
  if (SKID.hid.size > 3000) SKID.hid.clear();
  const at = o => { const dx = f[o] - CAMX, dy = f[o + 1] - CAMY, w = dx * cc + dy * cs; return w < 0.9 ? null : [VW / 2 + (dy * cc - dx * cs) * F / w, HOR + (CAMZ - f[o + 2]) * F / w]; };
  const near = i => { const o = i * 4 * SK_ST, dx = f[o] - CAMX, dy = f[o + 1] - CAMY, w = dx * cc + dy * cs; return w > -2 && Math.abs(dy * cc - dx * cs) < w * VW / F * 0.6 + 6 && dx * dx + dy * dy < far * far; };
  const hid = (i, id) => {
    let h = SKID.hid.get(id);
    if (!h) SKID.hid.set(id, h = {t: -99, v: false});
    if (SKID.tick - h.t > 5) { const o = i * 4 * SK_ST; h.t = SKID.tick + (id & 1); h.v = Math.hypot(f[o] - CAMX, f[o + 1] - CAMY) > 15 && hiddenByTerrain(f[o], f[o + 1]); }
    return h.v;
  };
  for (let top = n - 1; top >= oldest; top--) {
    if (SK_SEEN[top % SK_CAP]) continue;
    let A = [], B = [], lv = 0, col = 0;
    const flush = () => { if (A.length > 1) fillStrip(A, B, `rgba(${b[col]},${b[col + 1]},${b[col + 2]},${(lv / 12).toFixed(3)})`); A = []; B = []; };
    for (let id = top; id >= oldest && id >= 0; id = SKID.prev[id % SK_CAP]) {
      const i = id % SK_CAP; SK_SEEN[i] = 1;
      const o = i * 4 * SK_ST, q = (o + 3) * 4, old = clamp((SK_LOW - (n - 1 - id)) / (SK_LOW * 0.33), 0, 1);
      const l = Math.round((b[q + 3] + b[q + 2 * SK_ST * 4 + 3]) / 510 * old * 12);
      if (!l || !near(i) || hid(i, id & ~7)) { flush(); continue; }
      const e0 = at(o + 2 * SK_ST), e1 = at(o + 3 * SK_ST), s0 = at(o), s1 = at(o + SK_ST);
      if (!e0 || !e1 || !s0 || !s1) { flush(); continue; }
      if (A.length && (l !== lv || A.length > 24)) flush();
      if (!A.length) { lv = l; col = q; A.push(e0); B.push(e1); }
      A.push(s0); B.push(s1);
    }
    flush();
  }
}
