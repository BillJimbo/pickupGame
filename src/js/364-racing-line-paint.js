/* ---------- The racing line's paint: a smooth copy of the line, and how it is laid on the road ---------- */
// RL (410) holds the line that lap estimates, track cuts and the daily challenge's driver are measured on. It is good to
// drive by but not to look at: points 2 m apart on a road made of straight pieces, so every bend showed corners. This file
// never changes RL. It makes a copy for the eye, RL.P, and paints that:
//   - the path (linePath): the smoothest curve that stays within LP_BAND of RL's line and inside its edges. Smoothest means
//     the bend itself changes as little as possible from point to point, as when a driver winds the wheel on and off
//   - the colors (linePaint): each spot of road keeps its own and eases to a new one, so nothing jumps or flickers
//   - on WebGL a ribbon with soft edges, drawn in the same picture as the skid marks (glsRender), so it costs no copy of
//     its own and hills hide it exactly; Classic fills one shape with a gradient in 2D
const LP_BAND = 0.6, LP_W = 0.68, LP_MAX = 540;   // how far the copy may leave RL's line, half the ribbon's width (its rim is soft), m; the most points drawn
const LP = {pend: false, n: 0, gl: null, bad: null, prog: null, loc: null, vb: null, ib: null, v: new Float32Array(LP_MAX * 3 * 8), tick: 0};
// Solve (1 + k D'D) p = q for a band of open points, D the third difference; factored once, used every round
function lineSolver(m, k) {
  const A = [0, 1, 2, 3].map(() => new Float64Array(m)), c = [-1, 3, -3, 1];
  A[0].fill(1);
  for (let r = 0; r + 3 < m; r++) for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) A[i - j][r + i] += k * c[i] * c[j];   // A[d][i]: row i, d to its left
  for (let i = 0; i < m; i++) for (let d = Math.min(3, i); d >= 0; d--) {   // (Cholesky)
    let s = A[d][i]; const j = i - d;
    for (let q = Math.max(0, i - 3, j - 3); q < j; q++) s -= A[i - q][i] * A[j - q][j];
    A[d][i] = d ? s / A[0][j] : Math.sqrt(s);
  }
  return q => {
    for (let i = 0; i < m; i++) { let s = q[i]; for (let d = 1; d <= 3 && d <= i; d++) s -= A[d][i] * q[i - d]; q[i] = s / A[0][i]; }
    for (let i = m - 1; i >= 0; i--) { let s = q[i]; for (let d = 1; d <= 3 && i + d < m; d++) s -= A[d][i + d] * q[i + d]; q[i] = s / A[0][i]; }
  };
}
// The copy: points about 1 m apart, evenly along the road. u = i * d is the place on the road, as in RL
function linePath() {
  const L = ROUTE_LEN, loop = RL.loop, night = isNightMap(), D = 2, h = loop ? Math.round(L / D) : Math.round(L / D) + 1, d = L / (loop ? h : h - 1);
  const pad = loop ? Math.min(120, h) : 0, m = h + 2 * pad;   // (a loop is run on past both its ends, so it joins up)
  const cx = new Float64Array(m), cy = new Float64Array(m), nx = new Float64Array(m), ny = new Float64Array(m), lo = new Float64Array(m), hi = new Float64Array(m);
  const px = new Float64Array(m), py = new Float64Array(m), zx = new Float64Array(m), zy = new Float64Array(m), wx = new Float64Array(m), wy = new Float64Array(m);
  for (let i = 0; i < m; i++) {
    const u = Math.min(L - 0.01, ((i - pad + h) % h) * d), p = pointAt(u), a = pointAt(loop ? (u - 4 + L) % L : u - 4), b = pointAt(loop ? (u + 4) % L : u + 4), l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const hw = Math.max(0.3, (night ? nightHw(u) : CFG.RW) - 1.25), f = u / RL.ds, k = Math.min(RL.n - 1, Math.floor(f)), k2 = k + 1 < RL.n ? k + 1 : loop ? 0 : k, t = Math.min(1, f - k);
    cx[i] = p.x; cy[i] = p.y; nx[i] = -(b.y - a.y) / l; ny[i] = (b.x - a.x) / l;   // (across the road, measured over 8 m so the road's own corners do not show in it)
    const o = clamp((RL.X[k] + (RL.X[k2] - RL.X[k]) * t - p.x) * nx[i] + (RL.Y[k] + (RL.Y[k2] - RL.Y[k]) * t - p.y) * ny[i], -hw, hw);
    lo[i] = Math.max(-hw, o - LP_BAND); hi[i] = Math.min(hw, o + LP_BAND);
    zx[i] = p.x + nx[i] * o; zy[i] = p.y + ny[i] * o;
  }
  // By turns: the smoothest curve near the points, then each point back inside its limits (the leftovers carried over)
  const solve = lineSolver(m, 3000);
  for (let it = 0; it < 80; it++) {
    for (let i = 0; i < m; i++) { px[i] = zx[i] - wx[i]; py[i] = zy[i] - wy[i]; }
    solve(px); solve(py);
    for (let i = 0; i < m; i++) {
      const x = px[i] + wx[i], y = py[i] + wy[i], o = (x - cx[i]) * nx[i] + (y - cy[i]) * ny[i], e = clamp(o, lo[i], hi[i]) - o;
      zx[i] = x + nx[i] * e; zy[i] = y + ny[i] * e; wx[i] = x - zx[i]; wy[i] = y - zy[i];
    }
  }
  // Twice as many points, on a cubic through those
  const n = loop ? h * 2 : h * 2 - 1, x = new Float32Array(n), y = new Float32Array(n), ox = new Float32Array(n), oy = new Float32Array(n), at = j => loop ? j + pad : clamp(j, 0, m - 1);
  for (let i = 0; i < n; i++) {
    const j = i >> 1, b = at(j), c = at(j + 1), a = loop ? b - 1 : at(j - 1), e = loop ? c + 1 : at(j + 2);
    x[i] = i & 1 ? (9 * (px[b] + px[c]) - px[a] - px[e]) / 16 : px[b]; y[i] = i & 1 ? (9 * (py[b] + py[c]) - py[a] - py[e]) / 16 : py[b];
  }
  for (let i = 0; i < n; i++) {
    const a = loop ? (i + n - 1) % n : Math.max(0, i - 1), b = loop ? (i + 1) % n : Math.min(n - 1, i + 1), dx = x[b] - x[a], dy = y[b] - y[a], l = Math.hypot(dx, dy) || 1;
    ox[i] = -dy / l; oy[i] = dx / l;
  }
  RL.P = {n, d: d / 2, per: RL.ds / (d / 2), x, y, ox, oy, z: null, zw: null, c: new Float32Array(n), vis: new Float32Array(n), seen: new Int32Array(n).fill(-9)};
}
// Paint it. st: what to do at each of RL's points from the one the car is at (0 green, 1 yellow, 2 red), u: where the car is
function linePaint(st, u, dir, dt) {
  if (!RL.P) linePath();
  const P = RL.P, n = P.n, loop = RL.loop, gl = glsOn() && lineInit(), far = (st.length - 1) * RL.ds, gf = glFar(), i0 = Math.round(u / P.d), N = Math.min(LP_MAX, Math.floor(far / P.d));
  const kc = 1 - Math.exp(-(dt || 0) / 0.12), tick = ++LP.tick, V = LP.v, q0 = Math.round(u / RL.ds) * RL.ds;
  if (!P.z || P.zw !== LOC) { P.zw = LOC; P.z = new Float32Array(n * 3).fill(NaN); }   // the ground under it, asked once a spot (a track has other heights in the open world)
  const lay = [];
  LP.n = 0;
  for (let j = 0; j < N; j++) {
    let i = i0 + dir * j; if (loop) i = ((i % n) + n) % n; else if (i < 0 || i >= n) break;
    // The color wanted here: the states 5 m either way, blended (so each change is a short even slope, centered on the spot)
    const s = dir * (i0 * P.d + dir * j * P.d - q0) / RL.ds; let a = 0, w = 0;
    for (let k = Math.ceil(s - 2.5); k <= s + 2.5; k++) { const g = 2.5 - Math.abs(k - s); a += st[clamp(k, 0, st.length - 1)] * g; w += g; }
    a /= w || 1;
    P.c[i] = P.seen[i] === tick - 1 ? P.c[i] + (a - P.c[i]) * kc : a;
    const m = Math.abs(i0 * P.d + dir * j * P.d - u), t = m / far, al = 0.72 * smooth01(2.6, 8, m) * (1 - smooth01(0.55, 0.98, t)) * (1 - smooth01(gf * 0.78, gf * 0.96, Math.hypot(P.x[i] - CAMX, P.y[i] - CAMY)));   // (gone before the ground itself ends)
    const x = P.x[i], y = P.y[i], zi = i * 3, seen = P.seen[i] === tick - 1; P.seen[i] = tick;
    if (P.z[zi] !== P.z[zi]) for (let e = 0; e < 3; e++) P.z[zi + e] = elev(x + P.ox[i] * LP_W * (e - 1), y + P.oy[i] * LP_W * (e - 1)) + 0.04;
    if (!gl) {   // (Classic: a hill in the way, asked every eighth point, and eased too)
      const h = j % 8 ? null : hiddenByTerrain(x, y) ? 0 : 1; if (h !== null) LP.hid = h;
      P.vis[i] = seen ? P.vis[i] + (LP.hid - P.vis[i]) * kc : LP.hid; lay.push([i, al * P.vis[i]]); continue;
    }
    const c = lineColor(P.c[i]); let o = LP.n * 24;
    for (let e = 0; e < 3; e++) { V[o++] = x + P.ox[i] * LP_W * (e - 1) + GOX; V[o++] = y + P.oy[i] * LP_W * (e - 1) + GOY; V[o++] = P.z[zi + e]; V[o++] = c[0] / 255; V[o++] = c[1] / 255; V[o++] = c[2] / 255; V[o++] = al; V[o++] = e - 1; }
    LP.n++;
  }
  if (gl) LP.pend = LP.n > 1; else linePaint2D(lay);
}
const LP_C = [0, 0, 0];
function lineColor(s) { const a = RL_COLS[s < 1 ? 0 : 1], b = RL_COLS[s < 1 ? 1 : 2], t = s < 1 ? s : s - 1; for (let q = 0; q < 3; q++) LP_C[q] = a[q] + (b[q] - a[q]) * t; return LP_C; }
function lineInit() {
  const gl = GLT.gl;
  if (LP.gl === gl) return true;
  if (LP.bad === gl) return false;
  try {
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram();
    // (the camera, the depth and its small pull toward the eye are the skid marks', 363)
    gl.attachShader(p, sh(gl.VERTEX_SHADER, `
      attribute vec3 aPos; attribute vec4 aCol; attribute float aX;
      uniform vec3 uCam; uniform vec2 uCS; uniform float uF; uniform vec2 uCtr; uniform vec2 uSize; uniform vec2 uRoll; ${TILT_GLSL}
      varying vec4 vCol; varying float vE;
      void main() {
        float dx = aPos.x - uCam.x, dy = aPos.y - uCam.y, f = dx * uCS.x + dy * uCS.y, r = dy * uCS.x - dx * uCS.y, u = aPos.z - uCam.z; tilt(f, u);
        float near = 0.5, far = 2000.0, back = 1.0 / (1.0 - clamp(0.09 / max(uCam.z - aPos.z, 0.5), 0.004, 0.18));
        gl_Position = vec4((2.0 * uCtr.x / uSize.x - 1.0) * f + 2.0 * uF * (r * uRoll.x + u * uRoll.y) / uSize.x,
                           (1.0 - 2.0 * uCtr.y / uSize.y) * f + 2.0 * uF * (u * uRoll.x - r * uRoll.y) / uSize.y,
                           (f * (far + near) - 2.0 * far * near * back) / (far - near), f);
        vCol = aCol; vE = aX;
      }`));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `
      precision mediump float; varying vec4 vCol; varying float vE;
      void main() { float a = vCol.a * (1.0 - smoothstep(0.62, 1.0, abs(vE))); gl_FragColor = vec4(vCol.rgb * a, a); }`));
    ['aPos', 'aCol', 'aX'].forEach((k, i) => gl.bindAttribLocation(p, i, k));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    LP.loc = {}; for (const k of ['uCam', 'uCS', 'uF', 'uCtr', 'uSize', 'uRoll']) LP.loc[k] = gl.getUniformLocation(p, k);
    const ix = []; for (let i = 0; i + 1 < LP_MAX; i++) for (const e of [0, 1]) { const a = i * 3 + e; ix.push(a, a + 1, a + 3, a + 3, a + 1, a + 4); }
    LP.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, LP.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    LP.vb = gl.createBuffer(); LP.prog = p; LP.gl = gl;
  } catch (e) { LP.bad = gl; console.warn('Racing line: painted in 2D,', e.message || e); return false; }
  return true;
}
// Into the WebGL picture of the world's first slice, on the ground and under the skid marks and shadows (glsRender)
function lineOverlay() {
  LP.pend = false;
  const gl = LP.gl, U = LP.loc; if (gl !== GLT.gl) return;
  gl.useProgram(LP.prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, LP.vb); gl.bufferData(gl.ARRAY_BUFFER, LP.v.subarray(0, LP.n * 24), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, LP.ib);
  tiltGL(gl, LP.prog); gl.uniform3f(U.uCam, CAMX, CAMY, CAMZ); gl.uniform2f(U.uCS, Math.cos(CAMYAW), Math.sin(CAMYAW)); gl.uniform1f(U.uF, F);
  gl.uniform2f(U.uCtr, VW / 2, HOR); gl.uniform2f(U.uSize, VW, VH); gl.uniform2f(U.uRoll, Math.cos(VIEW_ROLL), Math.sin(VIEW_ROLL));
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  for (let i = 0; i < 3; i++) gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 32, 28);
  gl.drawElements(gl.TRIANGLES, (LP.n - 1) * 12, gl.UNSIGNED_SHORT, 0);
  gl.depthMask(true); gl.useProgram(GLS.prog);
}
// Classic: one shape for as long as the road runs up the screen, filled with a gradient up it (separate pieces show their
// seams), three times, each a little narrower, for a soft rim
function linePaint2D(lay) {
  const P = RL.P, c = Math.cos(CAMYAW), s = Math.sin(CAMYAW); let A = [];
  const at = (x, y, z) => { const dx = x - CAMX, dy = y - CAMY, f = dx * c + dy * s; return f < 1 ? null : [VW / 2 + (dy * c - dx * s) * F / f, HOR + (CAMZ - z) * F / f]; };
  const flush = () => {
    if (A.length > 1) {
      const y0 = A[0].y, y1 = A[A.length - 1].y, h = y0 - y1;
      for (const [w, k] of [[1, 0.3], [0.86, 0.4], [0.72, 0.6]]) {
        let col; const rgba = q => { const v = lineColor(P.c[q.i]); return `rgba(${v[0] | 0},${v[1] | 0},${v[2] | 0},${(q.a * k).toFixed(3)})`; };
        if (h > 0.5) { col = ctx.createLinearGradient(0, y0, 0, y1); let last = -1; for (const q of A) { const t = clamp((y0 - q.y) / h, 0, 1); if (t - last > 0.012 || q === A[A.length - 1]) { col.addColorStop(t, rgba(q)); last = t; } } } else col = rgba(A[0]);
        const side = e => A.map(q => [(q.l[0] + q.r[0]) / 2 + (q.r[0] - q.l[0]) / 2 * w * e, (q.l[1] + q.r[1]) / 2 + (q.r[1] - q.l[1]) / 2 * w * e]);
        fillStrip(side(-1), side(1), col);
      }
    }
    A = [];
  };
  for (const [i, a] of lay) {
    const x = P.x[i], y = P.y[i], l = at(x - P.ox[i] * LP_W, y - P.oy[i] * LP_W, P.z[i * 3]), r = at(x + P.ox[i] * LP_W, y + P.oy[i] * LP_W, P.z[i * 3 + 2]);
    if (!l || !r || a < 0.004) { flush(); continue; }
    const q = {i, a, l, r, y: (l[1] + r[1]) / 2}, b = A[A.length - 1];
    if (b && q.y > b.y) { flush(); continue; }   // (past a crest)
    A.push(q);
  }
  flush();
}
