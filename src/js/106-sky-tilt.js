/* ---------- The sky for a camera that tilts ---------- */
// The painted sky (105) lays its pictures flat on the screen, which only works looking level: tilted, or far off to the
// side, it would not turn with the ground. In the first person views (and whenever the camera is tilted) the same
// pictures are put up by the graphics chip instead: each pixel works out which way it looks, takes the azimuth and the
// tangent of the elevation, and reads them. So the sun, the clouds and the far hills turn exactly with the world.
// It goes into the WebGL ground's canvas before the ground (glTerrain leaves it there), so it costs no copy of its own.
// What a level view never showed is made here: the clouds overhead, from the same deck (skyCapStep), the sky's color
// up to the zenith, and stars to the top.
// cyl: how much of the old flat layout is kept, so the chase camera's sky does not jump as it starts to tilt.
const SKG = {gl: null, bad: null, prog: null, sprog: null, q: null, tex: new Map(), drawn: false};
const SKG_CAP = 640, SKG_M = 1.15;   // the overhead cloud picture: its size, and how far it reaches (1 / the tangent of the elevation)
const skyFp = () => STUDIO ? rpInCar() : (VIEW === 'walk' && WK.on) || (VIEW === 'cockpit' && has3dCab());   // (a replay's driver's seat too)
const skyTiltOn = () => tiltOK() && !SHOWCASE && (CAMP !== 0 || skyFp());
function skgInit() {
  const gl = GLT.gl;
  if (SKG.gl === gl) return true;
  if (SKG.bad === gl) return false;
  try {
    if (!(gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0)) throw new Error('no highp');
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const link = (vs, fs) => {
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const U = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; U[k] = gl.getUniformLocation(p, k); }
      return {p, U};
    };
    SKG.prog = link(`attribute vec2 aP; varying vec2 vQ; uniform vec4 uV; uniform vec2 uRoll;
      // uV: the lens's middle, and the screen's size over F. vQ: right and up of the middle, over F, the roll taken out
      void main() { vec2 q = vec2((aP.x * 0.5 + 0.5) * uV.z - uV.x, uV.y - (0.5 - aP.y * 0.5) * uV.w); vQ = vec2(q.x * uRoll.x - q.y * uRoll.y, q.y * uRoll.x + q.x * uRoll.y); gl_Position = vec4(aP, 0.999, 1.0); }`, `
      precision highp float; varying vec2 vQ;
      uniform sampler2D uBg; uniform sampler2D uCl; uniform sampler2D uCap; uniform sampler2D uRg;
      uniform vec2 uP; uniform float uYaw; uniform float uCyl; uniform float uPart; uniform float uA; uniform float uPx;
      uniform vec3 uZen; uniform vec4 uSun; uniform vec3 uSunC; uniform vec3 uGlow; uniform vec4 uCloud; uniform float uRgOn; uniform vec4 uFill; uniform vec4 uD0; uniform vec4 uD1;
      const float PI2 = 6.2831853;
      void over(inout vec4 c, vec3 rgb, float a) { c = vec4(rgb * a, a) + c * (1.0 - a); }
      void main() {
        float f = uP.x - vQ.y * uP.y, h = uP.y + vQ.y * uP.x;   // (the look, level again: ahead, and up)
        float az = atan(vQ.x, f), t = h / max(length(vec2(vQ.x, f)), 1e-5);
        if (uCyl > 0.0) { az = mix(az, vQ.x, uCyl); t = mix(t, (vQ.y * uP.x + uP.y) / max(uP.x - vQ.y * uP.y, 0.05), uCyl); }
        float u = fract((az + uYaw) / PI2);
        vec4 c = vec4(0.0);
        if (uPart != 2.0) {   // the sky itself, its own color on up to the zenith
          vec3 b = texture2D(uBg, vec2(u, clamp((${SKY_T1.toFixed(3)} - t) / ${(SKY_T1 - SKY_T0).toFixed(3)}, 0.004, 0.996))).rgb;
          c = vec4(mix(b, uZen, smoothstep(1.0, 3.2, t)), 1.0);
        }
        if (uPart != 1.0) {
          if (uSun.w > 0.0) {   // the sun or the moon: a disc with a glow round it
            float d = uSun.x, e = atan(uSun.y); vec3 S = vec3(cos(e) * cos(d), cos(e) * sin(d), sin(e)), el = vec3(0.0);
            float a = az + uYaw, ce = 1.0 / sqrt(1.0 + t * t); vec3 L = vec3(ce * cos(a), ce * sin(a), t * ce), R = vec3(-sin(d), cos(d), 0.0), P = cross(S, R);
            float z = dot(L, S);
            if (z > 0.2) {
              vec2 q = vec2(dot(L, R), -dot(L, P)) / z / uSun.z; float r = length(q), moon = uSun.w > 1.5 ? 1.0 : 0.0;
              float g = clamp((r - 0.6) / ((moon > 0.5 ? 6.0 : 11.0) - 0.6), 0.0, 1.0), k0 = moon > 0.5 ? 0.3 : 0.75, k1 = moon > 0.5 ? 0.08 : 0.22;
              over(c, mix(uSunC, uGlow, min(1.0, g / 0.35)), g < 0.35 ? mix(k0, k1, g / 0.35) : mix(k1, 0.0, (g - 0.35) / 0.65));
              float aa = uPx / uSun.z, disc = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, r);
              vec3 sc = uSunC;
              if (moon > 0.5) { float m = max(max(1.0 - smoothstep(0.28 - aa, 0.28 + aa, length(q - vec2(-0.3, -0.2))), 1.0 - smoothstep(0.22 - aa, 0.22 + aa, length(q - vec2(0.28, 0.25)))), 1.0 - smoothstep(0.14 - aa, 0.14 + aa, length(q - vec2(0.1, -0.45)))); sc = mix(sc, vec3(0.588, 0.62, 0.698), 0.45 * m); }
              over(c, sc, disc);
            }
          }
          if (uCloud.x > 0.0 && t > 0.0) {   // the clouds: the ring round the sky, and the same deck overhead
            float a = az + uYaw - uCloud.y, k = uCloud.z > 0.5 ? smoothstep(0.93, 1.05, t) : 0.0; vec4 q = vec4(0.0);
            if (k < 1.0 && t < ${SKY_CT.toFixed(3)}) q = texture2D(uCl, vec2(fract(a / PI2), 1.0 - t / ${SKY_CT.toFixed(3)})) * (1.0 - k) * (uCloud.z > 0.5 ? 1.0 : 1.0 - smoothstep(0.85, 1.08, t));
            if (k > 0.0) q += texture2D(uCap, vec2(cos(a), sin(a)) / t / ${(2 * SKG_M).toFixed(3)} + 0.5) * k;
            c = q * uCloud.x + c * (1.0 - q.a * uCloud.x);
          }
          if (uRgOn > 0.5 && t < ${SKY_RT.toFixed(3)}) { vec4 q = texture2D(uRg, vec2(u, clamp((${SKY_RT.toFixed(3)} - t) / ${(SKY_RT - SKY_T0).toFixed(3)}, 0.0, 1.0))); c = q + c * (1.0 - q.a); }
        }
        c *= uA;
        if (uFill.a > 0.0) {   // the ground's color below the horizon (the far WebGL ground fades into it), then an overcast
          float g = 1.0 - smoothstep(-0.5, 0.5, t / uPx); over(c, uFill.rgb, g);
          if (uD0.a > 0.0) { vec4 d = mix(uD1, uD0, clamp(t / 0.8, 0.0, 1.0)); over(c, d.rgb, d.a * (1.0 - g)); }
        }
        gl_FragColor = c;
      }`);
    SKG.sprog = link(`attribute vec4 aS; attribute vec4 aC;   // aS: azimuth, tangent of the elevation, size, twinkle. aC: color and strength
      uniform vec2 uP; uniform float uYaw; uniform vec4 uV; uniform vec2 uRoll; uniform vec3 uN; varying vec4 vC;
      void main() {
        float a = mod(aS.x - uYaw + 3.14159265, 6.2831853) - 3.14159265, x0 = cos(a), y0 = sin(a), d = x0 * uP.x + aS.y * uP.y, h = aS.y * uP.x - x0 * uP.y;
        vC = aC; vC.a *= uN.y * (0.8 + 0.2 * sin(uN.x * 2.3 + aS.w)) * clamp(aS.y / 0.12, 0.0, 1.0); vC.rgb *= vC.a; gl_PointSize = aS.z * uN.z;
        if (d < 0.05) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        vec2 q = vec2(y0, h) / d; q = vec2(q.x * uRoll.x + q.y * uRoll.y, q.y * uRoll.x - q.x * uRoll.y);
        gl_Position = vec4((uV.x + q.x) / uV.z * 2.0 - 1.0, 1.0 - (uV.y - q.y) / uV.w * 2.0, 0.999, 1.0);
      }`, 'precision mediump float; varying vec4 vC; void main() { gl_FragColor = vC; }');
    SKG.q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, SKG.q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    SKG.tex = new Map(); SKG.gl = gl;
  } catch (e) { SKG.bad = gl; console.warn('Sky shader:', e.message || e); return false; }
  return true;
}
// A picture on the chip under a name; sent again when it is another canvas (a sky baked again for a new hour)
function skgTex(unit, name, c) {
  const gl = GLT.gl; let T = SKG.tex.get(name);
  gl.activeTexture(gl.TEXTURE0 + unit);
  if (!T) { T = {t: gl.createTexture(), c: null}; SKG.tex.set(name, T); gl.bindTexture(gl.TEXTURE_2D, T.t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
  gl.bindTexture(gl.TEXTURE_2D, T.t);
  if (T.c !== c) {
    T.c = c; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }
}
// The clouds overhead: 105's deck (skyCloudStep's sums) seen from straight below, a square of it instead of a ring
function skyCapStep(Q, budget) {
  const K = Q.K, C = K.cloud, N = SKG_CAP; let J = Q.cap;
  if (!J) { const c = skyCanvas(N, N); J = Q.cap = {c, y: 0, im: c.getContext('2d').createImageData(N, N), done: false}; }
  if (J.done) return;
  const d = J.im.data, t0 = performance.now(), sAz = skySunAz(K), sc = 1 / C.size, c0 = 1 - C.cover, lx = Math.cos(sAz) * 0.16, ly = Math.sin(sAz) * 0.16, foot = 2 * SKG_M / N * C.h * sc;
  while (J.y < N && performance.now() - t0 < budget) {
    const y = J.y++, py = ((y + 0.5) / N * 2 - 1) * SKG_M;
    for (let x = 0; x < N; x++) {
      const px = ((x + 0.5) / N * 2 - 1) * SKG_M, wx = px * C.h * sc, wy = py * C.h * sc, n = skyFbm(wx, wy, 5, foot);
      if (n <= c0) continue;
      const dens = clamp((n - c0) / 0.2, 0, 1), n2 = skyFbm(wx + lx, wy + ly, 3, foot);
      let col = skyMix(C.shade, C.lit, clamp(1.1 - 0.3 * dens - 0.55 * clamp((n2 - c0) / 0.25, 0, 1), 0, 1));
      const sunK = clamp(K.glowK * 0.55 * Math.exp(-skyAngle(K, Math.atan2(py, px), 1 / Math.max(1e-3, Math.hypot(px, py))) / 0.35), 0, 0.8);
      if (sunK > 0.01) col = skyMix(col, K.glow, sunK * (1.15 - dens));
      const i = (y * N + x) * 4;
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = dens * C.alpha * 255;
    }
  }
  if (J.y >= N) { J.c.getContext('2d').putImageData(J.im, 0, 0); J.im = null; J.done = true; }
}
function skgStars(Q) {
  const gl = GLT.gl;
  if (Q.sbuf && Q.sbuf.gl === gl) return Q.sbuf;
  const f = new Float32Array(Q.stars.length * 8);
  Q.stars.forEach((s, i) => { const c = glsCol(s.c); f.set([s.a, s.t, s.sz, s.tw, c[0] / 255, c[1] / 255, c[2] / 255, s.al], i * 8); });
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
  return (Q.sbuf = {gl, b, n: Q.stars.length});
}
// The whole sky into the cleared WebGL canvas. False: this frame's is painted in 2D after all
function skyTilt() {
  if (!skyTiltOn() || !skgInit()) return false;
  const gl = GLT.gl, [k1, k2, w2, sun2] = skyBlendNow(), pw = Math.round(VW * DPR), ph = Math.round(VH * DPR), now = performance.now() / 1000;
  if (GLT.cv.width !== pw || GLT.cv.height !== ph) { GLT.cv.width = pw; GLT.cv.height = ph; }
  const cyl = skyFp() ? 0 : 1 - smooth01(0, 0.22, Math.abs(CAMP)), V = [VW / 2 / F, HOR / F, VW / F, VH / F], rc = Math.cos(VIEW_ROLL), rs = Math.sin(VIEW_ROLL);
  gl.viewport(0, 0, pw, ph); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
  const kinds = [[k1, 1, true]]; if (k2 && w2 > 0.01) kinds.push([k2, w2, !!sun2]);
  const fill = groundFillRgb(), deck = wxCloud(), dk = deck ? (isNightMap() ? [[8, 9, 16], [24, 24, 34], 0.75] : wxFlakes() ? [[176, 182, 192], [214, 218, 224], 0.88] : [[84, 92, 104], [140, 146, 154], 0.86]) : null;   // (drawSky's own)
  kinds.forEach(([name, a, sun], i) => {
    const Q = skyKind(name), K = Q.K, last = i === kinds.length - 1, P = SKG.prog, U = P.U;
    if (Q.cl && Q.cl.done) { Q.fade = Math.min(1, Q.fade + 0.03); if (CAMP > 0.1 || !Q.cap || !Q.cap.done) skyCapStep(Q, LOWG() ? 1 : CAMP > 0.3 ? 4 : 2); }
    const quad = part => {
      gl.useProgram(P.p);
      gl.uniform4f(U.uV, ...V); gl.uniform2f(U.uRoll, rc, rs); gl.uniform2f(U.uP, CPC, CPS); gl.uniform1f(U.uYaw, CAMYAW); gl.uniform1f(U.uCyl, cyl); gl.uniform1f(U.uPart, part); gl.uniform1f(U.uA, a); gl.uniform1f(U.uPx, 1 / F / DPR);
      const z = skyColor(K, SKY_T1, 1.5), v = (u, c, w) => gl.uniform4f(u, c[0] / 255, c[1] / 255, c[2] / 255, w);
      gl.uniform3f(U.uZen, z[0] / 255, z[1] / 255, z[2] / 255); gl.uniform4f(U.uSun, skySunAzNow(K), skySunTNow(K), K.sunR, sun ? K.moon ? 2 : 1 : 0);
      gl.uniform3f(U.uSunC, K.sun[0] / 255, K.sun[1] / 255, K.sun[2] / 255); gl.uniform3f(U.uGlow, K.glow[0] / 255, K.glow[1] / 255, K.glow[2] / 255);
      const cl = Q.cl && Q.cl.done, cap = cl && Q.cap && Q.cap.done;
      gl.uniform4f(U.uCloud, cl ? Q.fade : 0, now * 0.0026, cap ? 1 : 0, 0); gl.uniform1f(U.uRgOn, Q.rg ? 1 : 0);
      v(U.uFill, fill, last && part !== 1 ? 1 : 0); v(U.uD0, dk ? dk[0] : fill, dk ? dk[2] * deck : 0); v(U.uD1, dk ? dk[1] : fill, dk ? dk[2] * deck : 0);
      const blank = SKG.blank || (SKG.blank = skyCanvas(1, 1));
      skgTex(0, 'bg' + name, Q.bg); skgTex(1, cl ? 'cl' + name : 'none', cl ? Q.cl.c : blank); skgTex(2, cap ? 'cap' + name : 'none', cap ? Q.cap.c : blank); skgTex(3, Q.rg ? 'rg' + name : 'none', Q.rg || blank);
      gl.uniform1i(U.uBg, 0); gl.uniform1i(U.uCl, 1); gl.uniform1i(U.uCap, 2); gl.uniform1i(U.uRg, 3); gl.activeTexture(gl.TEXTURE0);
      const A = gl.getAttribLocation(P.p, 'aP'); gl.bindBuffer(gl.ARRAY_BUFFER, SKG.q); gl.enableVertexAttribArray(A); gl.vertexAttribPointer(A, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(A);
    };
    if (!Q.stars) { quad(0); return; }
    quad(1);
    const T = SKG.sprog, W = T.U, B = skgStars(Q), s0 = gl.getAttribLocation(T.p, 'aS'), s1 = gl.getAttribLocation(T.p, 'aC');
    gl.useProgram(T.p); gl.uniform4f(W.uV, ...V); gl.uniform2f(W.uRoll, rc, rs); gl.uniform2f(W.uP, CPC, CPS); gl.uniform1f(W.uYaw, CAMYAW); gl.uniform3f(W.uN, now % 6283, a, DPR);
    gl.bindBuffer(gl.ARRAY_BUFFER, B.b); gl.enableVertexAttribArray(s0); gl.enableVertexAttribArray(s1); gl.vertexAttribPointer(s0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(s1, 4, gl.FLOAT, false, 32, 16);
    gl.drawArrays(gl.POINTS, 0, B.n); gl.disableVertexAttribArray(s0); gl.disableVertexAttribArray(s1);
    quad(2);
  });
  gl.disable(gl.BLEND);
  SKG.drawn = true;
  return true;
}
