/* ---------- Headlight beams and lamp glows on the graphics chip ---------- */
// Both were painted in 2D over the picture. A beam was a stack of flat strips, which showed as steps on the road close to the
// camera, and a lamp's glow shone through whatever stood in front of it. Here a beam is a sheet laid on the ground whose
// light is worked out for each pixel, and a glow is a disc facing the camera; both are tested against the world's depth, so
// buildings, hills, trees and other cars hide them, and a beam stops at the first wall it meets. The Classic renderer still paints the 2D ones (180).
const HLG = {gl: null, beam: null, lamp: null, vb: null, bb: null, ib: null, lb: null, bad: null, q: [], n: 0, box: null, fill: false, walls: null, v: new Float32Array(4096)};
const HLG_N = 26, HLG_M = 13, HLG_FAR = 58, HLG_MAX = 40;   // a beam's rows along it and columns across, how far it reaches, m, and the most drawn at once
const HLG_VS = `
  uniform vec3 uCam; uniform vec2 uCS; uniform float uF; uniform vec2 uCtr; uniform vec2 uSize; uniform vec2 uRoll; ${TILT_GLSL}
  // the scenery's camera and depth (220). pull: tested as if it stood that much nearer, m
  vec4 place(float f, float r, float u, float pull) {
    float near = 0.5, far = 2000.0, g = max(f - pull, 0.51);
    float z = f > 0.51 ? ((far + near) - 2.0 * far * near / g) / (far - near) * f : (f * (far + near) - 2.0 * far * near) / (far - near);
    return vec4((2.0 * uCtr.x / uSize.x - 1.0) * f + 2.0 * uF * (r * uRoll.x + u * uRoll.y) / uSize.x,
                (1.0 - 2.0 * uCtr.y / uSize.y) * f + 2.0 * uF * (u * uRoll.x - r * uRoll.y) / uSize.y, z, f);
  }`;
function hlgInit() {
  const gl = GLT.gl; if (!gl || !glsOn()) return false;
  if (HLG.gl === gl) return true;
  if (HLG.bad === gl) return false;
  try {
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0 ? 'highp' : 'mediump';
    const make = (vs, fs, at) => {
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, HLG_VS + vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision ${hp} float;` + fs)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const U = {}; for (const n of ['uCam', 'uCS', 'uF', 'uCtr', 'uSize', 'uRoll', 'uTint']) U[n] = gl.getUniformLocation(p, n);
      return {p, U, at: at.map(([n, k]) => [gl.getAttribLocation(p, n), k]), size: at.reduce((s, a) => s + a[1], 0)};
    };
    HLG.beam = make(`
      attribute vec3 aPos; attribute vec4 aB; attribute float aR;   // aB: meters ahead, meters to the right, half the lamps' spread, strength. aR: how far to a wall that way
      varying vec4 vB; varying float vR;
      void main() { vec3 q = aPos - uCam; float f = dot(q.xy, uCS); tilt(f, q.z); vB = aB; vR = aR; gl_Position = place(f, q.y * uCS.x - q.x * uCS.y, q.z, 0.4 + 0.05 * f); }`, `
      uniform vec4 uTint; varying vec4 vB; varying float vR;
      float g(float x) { return exp(-x * x); }
      void main() {
        if (vB.z < 0.0) {   // (a street lamp's pool, hlgPool: d and x from its middle, over its radius)
          float r = length(vB.xy), k = r < 0.3 ? mix(1.0, 0.75, r / 0.3) : r < 0.6 ? mix(0.75, 0.32, (r - 0.3) / 0.3) : r < 0.85 ? mix(0.32, 0.08, (r - 0.6) / 0.25) : max(0.0, mix(0.08, 0.0, (r - 0.85) / 0.15)), warm = step(uTint.a, 0.5);
          k = clamp(k * vB.w * mix(0.55, 0.1, warm) + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0 * step(r, 1.0), 0.0, 1.0);
          gl_FragColor = vec4(mix(vec3(0.839, 0.745, 0.502), vec3(1.0, 0.839, 0.588), warm) * k, k); return;
        }
        float d = vB.x, x = vB.y, aim = step(5.0, vB.z), hv = vB.z - 10.0 * aim, w = hv + 0.6 + 9.5 * (1.0 - exp(-d / 13.0));
        if (x < 0.0 && aim < 0.5) w *= 1.0 - 0.3 * smoothstep(20.0, 45.0, d);   // (dipped: less of it far out on the oncoming side)
        float I = smoothstep(0.0, 4.5, d) / (1.0 + d * d / 576.0) * (1.0 - smoothstep(34.0, ${HLG_FAR}.0, d));
        float s = 1.0 - smoothstep(0.15, 1.0, abs(x) / w), b = 0.4 + 0.085 * d;
        float two = (g((x - hv * 1.15) / b) + g((x + hv * 1.15) / b)) * exp(-d / 16.0);   // the two lamps, apart close by, one light farther on
        float lk = x < 0.0 && aim < 0.5 ? 1.0 - 0.5 * smoothstep(24.0, 48.0, d) * smoothstep(0.0, 3.0, -x) : 1.0;
        float a = I * lk * (s * 0.78 + two * 0.34) * vB.w * uTint.a * (1.0 - smoothstep(vR, vR + 0.6, length(vB.xy)));
        a += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 200.0;   // (a grain finer than one step of color, so the falloff shows no rings)
        a = clamp(a, 0.0, 1.0); gl_FragColor = vec4(uTint.rgb * a, a);
      }`, [['aPos', 3], ['aB', 4], ['aR', 1]]);
    HLG.lamp = make(`
      attribute vec3 aPos; attribute vec4 aS; attribute vec4 aCol;   // aS: the corner (-1 to 1), half width and height, m
      varying vec2 vS; varying vec4 vC;
      void main() {
        vec3 q = aPos - uCam; float f = dot(q.xy, uCS); tilt(f, q.z); float px = max(f, 1.0) / uF, flare = aS.z > aS.w * 1.5 ? 1.0 : 0.0;
        vec2 h = flare > 0.5 ? max(aS.zw, vec2(8.0, 0.36) * px) : max(aS.zw, vec2(1.5 * px));
        vS = aS.xy; vC = vec4(aCol.rgb, flare > 0.5 ? -aCol.a : aCol.a);
        gl_Position = f < 1.0 ? vec4(2.0, 2.0, 2.0, 1.0) : place(f, q.y * uCS.x - q.x * uCS.y + aS.x * h.x, q.z + aS.y * h.y, max(1.3, 0.05 * f));
      }`, `
      varying vec2 vS; varying vec4 vC;
      void main() {
        float r = length(vS); if (r >= 1.0) discard;
        vec3 c; float a;
        if (vC.a > 1.5) { a = (vC.a - 2.0) * smoothstep(0.18, 0.45, r) * (1.0 - smoothstep(0.66, 1.0, r)); c = vC.rgb; }   // (a hot brake disc: a ring)
        else if (vC.a < 0.0) { a = r < 0.25 ? mix(0.9, 0.35, r * 4.0) : 0.35 * pow(1.0 - (r - 0.25) / 0.75, 1.6); c = mix(vec3(1.0, 0.98, 0.92), vec3(0.8, 0.87, 1.0), min(1.0, r * 3.0)); a *= -vC.a; }
        else { float e = 1.0 - r, core = 1.0 - smoothstep(0.03, 0.17, r); a = (0.95 * exp(-r * r * 26.0) + 0.3 * e * e * e + 0.16 * e * e) * vC.a; c = mix(vC.rgb, vec3(1.0), core * 0.85); }
        gl_FragColor = vec4(c * min(a, 1.0), min(a, 1.0));
      }`, [['aPos', 3], ['aS', 4], ['aCol', 4]]);
    // The triangles of the beams (a grid each) and of the glows (a square each)
    const ix = [], R = HLG_M, V = (HLG_N + 1) * R;
    for (let b = 0; b < HLG_MAX; b++) for (let i = 0; i < HLG_N; i++) for (let j = 0; j < R - 1; j++) { const a = b * V + i * R + j; ix.push(a, a + 1, a + R + 1, a, a + R + 1, a + R); }
    const lx = []; for (let i = 0; i < 1000; i++) lx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    HLG.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, HLG.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    HLG.lb = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, HLG.lb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(lx), gl.STATIC_DRAW);
    HLG.vb = gl.createBuffer(); HLG.bb = gl.createBuffer(); HLG.gl = gl; HLG.q.length = 0; HLG.n = 0;
  } catch (e) { HLG.bad = gl; console.warn('headlight shader', e); return false; }
  return true;
}
// Draw `count` corners with program P into a cleared canvas, or onto what was just drawn there (len: how much of HLG.v to send first, 0: what was sent before)
function hlgSend(P, len, count, tint, onto) {
  const gl = GLT.gl, U = P.U;
  if (!onto) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
  gl.useProgram(P.p);
  tiltGL(gl, P.p); gl.uniform3f(U.uCam, CAMX, CAMY, CAMZ); gl.uniform2f(U.uCS, Math.cos(CAMYAW), Math.sin(CAMYAW)); gl.uniform1f(U.uF, F); gl.uniform2f(U.uCtr, VW / 2, HOR); gl.uniform2f(U.uSize, VW, VH); gl.uniform2f(U.uRoll, Math.cos(VIEW_ROLL), Math.sin(VIEW_ROLL));
  if (tint) gl.uniform4f(U.uTint, ...tint);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER, tint ? HLG.bb : HLG.vb); if (len) gl.bufferData(gl.ARRAY_BUFFER, HLG.v.subarray(0, len), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, tint ? HLG.ib : HLG.lb);
  let o = 0; for (const [a, k] of P.at) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, k, gl.FLOAT, false, P.size * 4, o); o += k * 4; }
  gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  for (const [a] of P.at) gl.disableVertexAttribArray(a); gl.depthMask(true); gl.disable(gl.BLEND);
}
function hlgRoom(n) { if (n > HLG.v.length) { const v = new Float32Array(Math.max(n, HLG.v.length * 2)); v.set(HLG.v); HLG.v = v; } }
// The walls near the camera, listed once a frame: [x, y, hx, hy, u0, u1, v0, v1] in the map's own frame
function hlgWalls() {
  const W = [], far = 150;
  if (MAP_KIND === 'world' || MAP_KIND === 'suburb' || MAP_KIND === 'willow' || MAP_KIND === 'city') {
    const seen = new Set(), k = v => Math.floor(v / 16);
    winBuild(); for (let i = k(CAMX - far); i <= k(CAMX + far); i++) for (let j = k(CAMY - far); j <= k(CAMY + far); j++) for (const H of WINL.grid.get(i + ',' + j) || []) if (!seen.has(H)) { seen.add(H); for (const r of H.rects) W.push([H.x, H.y, H.hx, H.hy, r[0], r[1], r[2], r[3]]); }
  }
  const R = NIGHT_WORLD ? nightRegion() : null;
  if (isNightMap() || (R && boxDist(R, CAMX, CAMY) < far)) { const ox = R ? R.ox : 0, oy = R ? R.oy : 0; for (const b of nightData().buildings) if (!(b.z0 > 1) && Math.hypot(b.x + ox - CAMX, b.y + oy - CAMY) < far + 30) W.push([b.x + ox, b.y + oy, b.hx, b.hy, -b.w / 2, b.w / 2, -b.d / 2, b.d / 2]); }
  return W;
}
// A beam, kept until the frame's last is in (from drawBeam: x, y in the frame of whatever is being drawn). The faint fill
// after the grade lies on the same ground, so it uses the beams already sent
// X: an extra lamp's beam (405-cosmetics.js), the same light stretched: {d: times as far, w: times as wide}, and not dipped
function hlgBeam(x, y, h, front, hv, power, post, X) {
  if (post || HLG.q.length >= HLG_MAX) return;
  const kd = X ? X.d : 1, kw = X ? X.w : 1, far = HLG_FAR * kd; if (X) hv /= kw;
  const c = Math.cos(h), s = Math.sin(h), lx = x + c * front + GOX, ly = y + s * front + GOY, near = [];
  for (const w of HLG.walls || (HLG.walls = hlgWalls())) {
    // (the lamp in the wall's own frame. A car standing inside a garage lights what is in front of it)
    const ex = lx - w[0], ey = ly - w[1], u = ex * w[2] + ey * w[3], v = -ex * w[3] + ey * w[2], du = Math.max(w[4] - u, 0, u - w[5]), dv = Math.max(w[6] - v, 0, v - w[7]);
    if ((du || dv) && du * du + dv * dv < far * far) near.push([u, v, w]);
  }
  const reach = (dx, dy) => {
    let best = 99;
    for (const [u, v, w] of near) {
      const a = dx * w[2] + dy * w[3] || 1e-6, b = -dx * w[3] + dy * w[2] || 1e-6, a0 = (w[4] - u) / a, a1 = (w[5] - u) / a, b0 = (w[6] - v) / b, b1 = (w[7] - v) / b;
      const t0 = Math.max(Math.min(a0, a1), Math.min(b0, b1)), t1 = Math.min(Math.max(a0, a1), Math.max(b0, b1));
      if (t0 > 0 && t0 < t1 && t0 < best) best = t0;
    }
    return best;
  };
  const q = new Float32Array((HLG_N + 1) * HLG_M * 8); let o = 0;
  for (let i = 0; i <= HLG_N; i++) {
    const d = HLG_FAR * (i / HLG_N) ** 1.5, w = hv + 0.6 + 9.5 * (1 - Math.exp(-d / 13));
    for (let j = 0; j < HLG_M; j++) {
      const l = (j / (HLG_M - 1) * 2 - 1) * w, D = d * kd, K = l * kw, gx = c * D - s * K, gy = s * D + c * K, px = x + c * front + gx, py = y + s * front + gy, m = Math.hypot(gx, gy) || 1;
      q[o++] = px + GOX; q[o++] = py + GOY; q[o++] = elev(px, py) + 0.03; q[o++] = d; q[o++] = l; q[o++] = X ? hv + 10 : hv; q[o++] = power; q[o++] = near.length ? reach(gx / m, gy / m) * (X ? Math.hypot(d, l) / m || 1 : 1) : 199;   // (in the stretched beam's own measure)
    }
  }
  HLG.q.push(q);
}
// A street lamp's pool of light on the ground (slampPools, 366): a beam's grid laid square under the lamp and kept with it
function hlgPool(L, cx, cy, rad, k) {
  if (HLG.q.length >= HLG_MAX) return;
  let q = L.pool;
  if (!q) {
    q = L.pool = new Float32Array((HLG_N + 1) * HLG_M * 8); let o = 0;
    for (let i = 0; i <= HLG_N; i++) for (let j = 0; j < HLG_M; j++) { const a = i / HLG_N * 2 - 1, b = j / (HLG_M - 1) * 2 - 1, x = cx + a * rad, y = cy + b * rad; q[o++] = x; q[o++] = y; q[o++] = elev(x, y) + 0.03; q[o++] = a; q[o++] = b; q[o++] = -1; q[o++] = k; q[o++] = 99; }
  } else if (q[6] !== k) for (let o = 6; o < q.length; o += 8) q[o] = k;
  HLG.q.push(q);
}
// Where on the screen the beams just gathered are: x, y, width, height in canvas pixels, or null when none is in view
function hlgBox() {
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), v = HLG.v, n = HLG.n * (HLG_N + 1) * HLG_M * 8, W = GLT.cv.width, H = GLT.cv.height, K = W / VW;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let r = 0; r < n; r += HLG_M * 8) for (const o of [r, r + (HLG_M >> 1) * 8, r + (HLG_M - 1) * 8]) {   // (each row's two ends and its middle)
    const dx = v[o] - CAMX, dy = v[o + 1] - CAMY, f0 = dx * c + dy * s, l = dy * c - dx * s, h0 = v[o + 2] - CAMZ, f = f0 * CPC + h0 * CPS, h = f0 * CPS - h0 * CPC;   // (tilted, as camPt)
    if (f < 0.6) { if (f > -8) { y1 = VH; if (l < 0) x0 = Math.min(x0, 0); else x1 = Math.max(x1, VW); } continue; }   // (beside or under the camera: to the edge)
    const X = VW / 2 + l * F / f, Y = HOR + h * F / f; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
  }
  if (y0 > VH) return null;
  if (VIEW_ROLL || CAMP) return [0, 0, W, H];
  x0 = Math.max(0, Math.floor(x0 * K) - 6); y0 = Math.max(0, Math.floor(y0 * K) - 12); x1 = Math.min(W, Math.ceil(x1 * K) + 6); y1 = Math.min(H, Math.ceil(y1 * K) + 6);
  return x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : null;
}
// All of them onto the picture. Before anything stands on the ground they brighten what is there (color dodge: pale paint
// lights up more than dark asphalt); after the night's grade a faint warm fill, since its blue would tint the whole pool
function hlgBeams(post) {
  if (HLG.gl !== GLT.gl || !hlgInit()) return;
  if (post) { HLG.fill = HLG.n > 0 && !!HLG.box; return; }   // (drawn with the lamps, in one copy: each copy to the picture costs a millisecond or so)
  const Q = HLG.q, n = Q.length ? Q[0].length : 0; HLG.n = Q.length; HLG.walls = null; HLG.fill = false;
  if (!n) return;
  hlgRoom(n * Q.length); Q.forEach((v, i) => HLG.v.set(v, i * n)); Q.length = 0;
  if (!(HLG.box = hlgBox())) return;   // (only the part of the picture the beams are in is copied)
  hlgSend(HLG.beam, n * HLG.n, hlgCount(), [0.87, 0.755, 0.56, 1.28]);
  hlgPut('color-dodge', HLG.box, 1);
  if (isNightMap()) hlgPut('lighter', HLG.box, 0.12);
}
const hlgCount = () => HLG.n * HLG_N * (HLG_M - 1) * 6;
function hlgPut(op, B, k) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = op; ctx.globalAlpha = k; ctx.drawImage(GLT.cv, ...B, ...B); ctx.restore(); }
// Does a building stand between the lamp and the camera? (Only for the long thin flare: it reaches 5 m to each side, past the
// corner its lamp is hidden behind. The glows are cut by the depth)
function hlgHidden(L) {
  const z = elev(L.x, L.y) + L.z; if (hiddenByTerrain(L.x, L.y)) return true;
  if (MAP_KIND === 'world' || MAP_KIND === 'suburb' || MAP_KIND === 'willow' || MAP_KIND === 'city') { winBuild(); if (winBlocked(L.x, L.y, z, null)) return true; }
  const R = NIGHT_WORLD ? nightRegion() : null; if (!isNightMap() && (!R || boxDist(R, CAMX, CAMY) > 300)) return false;
  const ox = R ? R.ox : 0, oy = R ? R.oy : 0, ax = L.x - ox, ay = L.y - oy, bx = CAMX - ox - ax, by = CAMY - oy - ay, len = Math.hypot(bx, by) || 1;
  for (const b of nightData().buildings) {
    const ex = ax - b.x, ey = ay - b.y, t = clamp(-(ex * bx + ey * by) / (len * len), 0, 1), r = Math.hypot(b.w, b.d) / 2;
    if ((ex + bx * t) ** 2 + (ey + by * t) ** 2 > r * r) continue;
    // the line against the block, in the block's own frame
    let t0 = 0, t1 = 1; const hit = (p, d, h) => { if (Math.abs(d) < 1e-6) return Math.abs(p) < h; const a = (-h - p) / d, c = (h - p) / d; t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c)); return t0 < t1; };
    if (!hit(ex * b.hx + ey * b.hy, bx * b.hx + by * b.hy, b.w / 2) || !hit(-ex * b.hy + ey * b.hx, -bx * b.hy + by * b.hx, b.d / 2)) continue;
    const k = z + (CAMZ - z) * t0; if (k < b.h && k > (b.z0 || 0)) return true;
  }
  return false;
}
// The queued lamps (LAMP_Q, 180) and the beams' warm fill, after the grade so they keep their own brightness. Only the part of the picture they are in
// is copied. false: painted in 2D instead
function hlgLamps() {
  if (!hlgInit()) return false;
  let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, o = 0;
  const one = (L, p, hw, hh, r, g, b, a) => {
    if (n >= 1000) return; const X = Math.max(hw * F / p[2], hw > hh * 1.5 ? 8 : 1.5), Y = Math.max(hh * F / p[2], hw > hh * 1.5 ? 0.36 : 1.5);
    if (!VIEW_ROLL && (p[0] + X < 0 || p[0] - X > VW || p[1] + Y < 0 || p[1] - Y > VH)) return;
    x0 = Math.min(x0, p[0] - X); x1 = Math.max(x1, p[0] + X); y0 = Math.min(y0, p[1] - Y); y1 = Math.max(y1, p[1] + Y);
    hlgRoom(o + 44); const v = HLG.v, z = elev(L.x, L.y) + L.z;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v[o++] = L.x; v[o++] = L.y; v[o++] = z; v[o++] = i; v[o++] = j; v[o++] = hw; v[o++] = hh; v[o++] = r / 255; v[o++] = g / 255; v[o++] = b / 255; v[o++] = a; }
    n++;
  };
  for (const L of LAMP_Q) {
    const p = proj(L.x, L.y, L.z); if (!p || p[2] > 400) continue;
    if (L.rad) one(L, p, L.rad * (L.ring || 1), L.rad, L.r, L.g, L.b, Math.min(1, L.a) + (L.ring ? 2 : 0));   // (ring: a glowing brake disc, 095)
    if (L.flare && p[0] > -200 && p[0] < VW + 200 && !hlgHidden(L)) one(L, p, 5.2, 0.234, 255, 250, 235, 0.55 * L.flare);
  }
  const fill = HLG.fill, B = HLG.box, K = GLT.cv.width / VW; HLG.fill = false;
  if (!n && !fill) return true;
  if (fill) hlgSend(HLG.beam, 0, hlgCount(), [1, 0.87, 0.68, 0.15]);
  if (n) hlgSend(HLG.lamp, o, n * 6, null, fill);
  if (VIEW_ROLL) { x0 = y0 = 0; x1 = VW; y1 = VH; }
  x0 = x0 * K - 2; y0 = y0 * K - 2; x1 = x1 * K + 2; y1 = y1 * K + 2;
  if (fill) { x0 = Math.min(x0, B[0]); y0 = Math.min(y0, B[1]); x1 = Math.max(x1, B[0] + B[2]); y1 = Math.max(y1, B[1] + B[3]); }
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(GLT.cv.width, Math.ceil(x1)); y1 = Math.min(GLT.cv.height, Math.ceil(y1));
  if (x1 > x0 && y1 > y0) hlgPut('lighter', [x0, y0, x1 - x0, y1 - y0], 1);
  return true;
}
