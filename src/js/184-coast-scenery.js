/* ---------- The sea, and the Coast Highway's scenery ---------- */
// THE SEA (OCEAN, oceanDraw): a flat sheet at a height, from under the camera out past the horizon, drawn on the WebGL
// ground's canvas right after the ground, so the ground's depth hides what is behind a headland. Everything you see on
// it is worked out per pixel: ripples and swell from the ground's noise texture sliding over itself, the sky mirrored by
// the angle you look at it (the sky's own colors, sun glow included, so the far water melts into the horizon at any hour
// and in any weather), the sun's glitter, clear green water over the shallows, and surf: lines of breakers that come in
// with the depth and run up the sand. All it needs from a map is how deep the water is, as a picture.
// To use it on another map: give OCEANS an entry {z, box: [x0, y0, w, h], step, depth(x, y)} (depth in meters, under 0 on
// land; past the box's edges the edge's own depth carries on), and let oceanFor() find it. A lake or a sound works too.
//
// THE FAR LAND (coastFar): the ground's tiles stop 300 m out, which is nothing on a coast. So the whole map is also a
// coarse mesh (12 m), drawn from there on, with the forest as a lumpy green roof over the hills; it is what makes the
// headlands a mile off. The rocks in the sea, the bridge, the lighthouse and the driftwood are in the same buffers.
const OCEANS = {coast: {z: 0, step: 4, get box() { const C = coastData(); return [C.ox, C.oy, (C.W - 1) * 2, (C.H - 1) * 2]; }, depth: (x, y) => coastDepth(x, y)}};
const oceanFor = () => SHOWCASE ? null : isCoastMap() ? OCEANS.coast : null;
// The day's sun stands out over the water here, so the rock cuts and the shore are in the light and the sea sparkles
const SUN_DIR_COAST = (() => { const a = 2.3, v = [Math.cos(a), Math.sin(a), 1.25], n = Math.hypot(...v); return v.map(c => c / n); })();
const OCEAN = {gl: null, bad: null};

// The light and the air: the sky's colors as they are now, and how thick the haze is
function airNow() {
  const [k1, k2, w] = skyBlendNow(), A = SKY_KINDS[k1], B = k2 ? SKY_KINDS[k2] : A, k = k2 ? w : 0, m = (a, b) => skyMix(a, b, k).map(v => v / 255), deck = wxCloud(), fl = wxFlakes();
  const tod = todNow(), thick = {morning: 1 / 1500, day: 1 / 4200, evening: 1 / 3000, night: 1 / 3000}[tod] || 1 / 4200;
  const D0 = fl ? [176, 182, 192] : [84, 92, 104], D1 = fl ? [214, 218, 224] : [140, 146, 154], dk = (fl ? 0.88 : 0.86) * deck;   // (drawSky's overcast)
  const air = {hor: m(A.hor, B.hor), mid: m(A.mid, B.mid), zen: m(A.zen, B.zen), glow: m(A.glow, B.glow), gk: A.glowK + (B.glowK - A.glowK) * k, sun: m(A.sun, B.sun), az: skySunAzNow(A), st: skySunTNow(A), moon: !!A.moon,
    dk, d0: D0.map(v => v / 255), d1: D1.map(v => v / 255), fog: thick + deck * (S.rain ? 1 / 700 : 1 / 1600), bright: tod === 'night' ? 0.5 : tod === 'day' ? 1 : 0.85};
  const c = skyColor(A, 0.004, 1.6), c2 = k ? skyColor(B, 0.004, 1.6) : c;   // (what the distance fades to, away from the sun)
  air.far = [0, 1, 2].map(i => ((c[i] + (c2[i] - c[i]) * k) * (1 - dk) + D1[i] * dk) / 255);
  return air;
}
// The haze on everything else (160, 220): none off the coast
function airUniforms(gl, P, air) { if (P.uAir === undefined) { P.uAir = gl.getUniformLocation(P, 'uAir'); P.uAirC = gl.getUniformLocation(P, 'uAirC'); } gl.uniform1f(P.uAir, air ? air.fog : 0); if (air) gl.uniform3f(P.uAirC, ...air.far); }

const COAST_CAM = `uniform vec3 uCam; uniform vec2 uCS; uniform float uF; uniform vec2 uCtr; uniform vec2 uSize; uniform vec2 uRoll; ${TILT_GLSL}
  // the ground's own camera (160), but what lies past 1500 m shares the last sliver of the depth, still in order, so that
  // nothing is cut off at the ground's far plane and a far headland still stands in front of the sea behind it
  vec4 look(vec3 p) {
    float f = p.x * uCS.x + p.y * uCS.y, r = p.y * uCS.x - p.x * uCS.y, u = p.z; tilt(f, u);
    vec4 q = vec4((2.0 * uCtr.x / uSize.x - 1.0) * f + 2.0 * uF * (r * uRoll.x + u * uRoll.y) / uSize.x, (1.0 - 2.0 * uCtr.y / uSize.y) * f + 2.0 * uF * (u * uRoll.x - r * uRoll.y) / uSize.y, (f * 2000.5 - 2000.0) / 1999.5, f);
    if (f > 1500.0) q.z = (0.99983 + 0.00016 * (1.0 - 1500.0 / f)) * f;
    return q;
  }`;
const COAST_SKY = `uniform vec3 uHor; uniform vec3 uMid; uniform vec3 uZen; uniform vec3 uGlow; uniform vec4 uSunD; uniform vec4 uDeck0; uniform vec3 uDeck1;
  // 105's skyColor, toward d; then the overcast
  vec3 sky(vec3 d) {
    float t = max(d.z, 0.0) / max(length(d.xy), 1e-4), f = pow(clamp(t / 0.95, 0.0, 1.0), 0.55), th = acos(clamp(dot(d, uSunD.xyz), -1.0, 1.0));
    vec3 c = f < 0.3 ? mix(uHor, uMid, f / 0.3) : mix(uMid, uZen, (f - 0.3) / 0.7);
    c += uGlow * uSunD.w * 0.55 * (0.42 * exp(-th / 0.3) + 0.16 * exp(-th / 1.1)) * (0.55 + 0.45 * exp(-t / 0.25));
    return mix(min(c, 1.0), mix(uDeck1, uDeck0.rgb, clamp(t / 0.8, 0.0, 1.0)), uDeck0.a);
  }`;
function oceanInit() {
  const gl = GLT.gl;
  if (OCEAN.gl === gl) return true;
  if (OCEAN.bad === gl) return false;
  try {
    if (!(gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0)) throw new Error('no highp');
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const link = (vs, fs, at) => {
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const U = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; U[k] = gl.getUniformLocation(p, k); }
      return {p, U};
    };
    const sea = link(`attribute vec2 aP; ${COAST_CAM} uniform vec4 uBox; uniform vec2 uTO; uniform float uZ; varying vec3 vR; varying vec2 vU; varying vec2 vW;
      void main() { vR = vec3(aP, uZ - uCam.z); if (dot(aP, aP) > 1e9) vR.z = 90000.0 / uF;   // (the last ring: a pixel and a half over the horizon, so no line of the sky's floor shows)
        vU = aP * uBox.zw + uBox.xy; vW = aP + uTO; gl_Position = look(vR); }`, `
      precision highp float; varying vec3 vR; varying vec2 vU; varying vec2 vW;
      uniform sampler2D uDet; uniform sampler2D uDep; uniform float uT; uniform float uFog; uniform float uWind; uniform float uLit; uniform vec3 uSunC; uniform float uLow; ${COAST_SKY}
      vec2 slope(vec2 p, float s, float e) { float a = texture2D(uDet, p / s).g; return vec2(texture2D(uDet, p / s + vec2(e, 0.0)).g - a, texture2D(uDet, p / s + vec2(0.0, e)).g - a); }
      void main() {
        float dist = length(vR), dep = texture2D(uDep, vU).r * 24.0 - 8.0;   // (meters of water; under 0 up the beach)
        vec2 w = vW; float t = uT;
        float patchy = texture2D(uDet, w / 384.0 + vec2(t * 0.0012, 0.0)).b, clump = texture2D(uDet, w / 38.4 + vec2(-t * 0.006, t * 0.004)).g;
        float run = 0.16 * sin(t * 0.55 + patchy * 9.0);   // (the water running up the sand and back)
        float d = dep + run;
        if (d < 0.0) discard;
        // Ripples on chop on swell, each fading out where it would be finer than a pixel
        float fade = 1.0 / (1.0 + dist * 0.006);
        vec2 n = slope(w + vec2(t * 1.1, t * 0.5), 24.0, 0.012) * 1.5 * fade * fade + slope(w * vec2(1.0, 0.75) + vec2(t * 2.2, -t * 0.4), 96.0, 0.014) * 1.9 * fade + slope(w * vec2(1.0, 0.5) + vec2(t * 4.0, t), 384.0, 0.012) * 1.1;
        if (uLow < 0.5) n += slope(w * 1.375 - vec2(t * 0.8, t * 0.9), 9.6, 0.02) * 0.9 * fade * fade * fade;
        n *= uWind;
        vec3 V = vR / dist, N = normalize(vec3(-n * 1.25, 1.0));
        float c = max(dot(-V, N), 0.0), fres = 0.02 + 0.98 * pow(1.0 - c, 5.0);
        fres = min(fres, 0.72);   // (far water is rough: it never turns to a mirror)
        vec3 R = reflect(V, N); R.z = abs(R.z) + 0.03;
        vec3 mir = sky(normalize(R));
        float sh = exp(-max(d, 0.0) * 0.42);
        vec3 body = mix(vec3(0.035, 0.125, 0.17), vec3(0.13, 0.31, 0.30), sh); body = mix(body, vec3(0.40, 0.42, 0.34), exp(-d * 2.6));
        body *= (0.82 + 0.5 * (patchy - 0.5) + 0.55 * (clump - 0.5) * fade) * uLit * (0.6 + 0.4 * (1.0 - uDeck0.a));
        vec3 col = mix(body, mir, fres);
        // The sun's glitter, a path of sparks under it
        vec3 H = normalize(uSunD.xyz - V); float hn = max(dot(H, N), 0.0);
        col += uSunC * (pow(hn, 420.0) * 1.3 + pow(hn, 60.0) * 0.16) * (1.0 - uDeck0.a) * uLit;
        // The surf: breakers rolling in where it shoals, a clean front and a ragged tail, and white water round the rocks
        float ph = d * 0.62 + t * 0.105 + patchy * 2.6 + clump * 0.34, s = fract(ph), big = 0.45 + 0.55 * texture2D(uDet, vec2(floor(ph) * 0.37, w.y / 384.0 + w.x / 768.0)).b * 1.3;
        float zone = smoothstep(0.02, 0.5, d) * (1.0 - smoothstep(2.3, 4.6, d)) * mix(1.0, smoothstep(0.40, 0.58, texture2D(uDet, w / 192.0 + vec2(floor(ph) * 0.37, t * 0.002)).b + (clump - 0.5) * 0.25), smoothstep(0.5, 1.6, d)), lace = texture2D(uDet, w / 12.8 + vec2(t * 0.02, 0.0)).g * 0.6 + texture2D(uDet, w / 6.4 - vec2(0.0, t * 0.03)).r * 0.4;
        float brk = smoothstep(0.0, 0.05, s) * (1.0 - smoothstep(0.1, 0.62, s)) * zone * big;
        float foam = smoothstep(0.35, 0.72, brk * 1.25 + (lace - 0.5) * 1.1 * step(0.02, brk));
        foam = max(foam, (1.0 - smoothstep(0.0, 0.85, d)) * smoothstep(0.38, 0.66, lace + 0.2 * (1.0 - smoothstep(0.0, 0.25, d))) * 0.9);
        foam = max(foam, smoothstep(0.02, 0.08, d) * (1.0 - smoothstep(0.1, 0.2, d)) * 0.75);   // (the lip of it on the sand)
        foam = max(foam, smoothstep(0.80, 0.9, clump * 0.72 + patchy * 0.3 + (uWind - 1.0) * 0.22) * smoothstep(0.45, 0.7, lace) * 0.8 * fade);   // whitecaps
        col = mix(col, (vec3(0.90, 0.93, 0.94) * (0.55 + 0.3 * lace)) * mix(vec3(1.0), uDeck1 * 1.25, uDeck0.a) * uLit + mir * 0.12, foam * 0.93);
        float hz = 1.0 - exp(-dist * uFog);
        vec3 air = sky(normalize(vec3(V.xy, 0.004)));
        col = mix(col, air, max(hz, smoothstep(2500.0, 14000.0, dist)));
        float a = max(foam, smoothstep(0.0, 0.55, d + fres));
        gl_FragColor = vec4(col, a);
      }`, ['aP']);
    const far = link(`attribute vec3 aP; attribute vec4 aN; attribute vec4 aC; ${COAST_CAM} uniform vec2 uTO; uniform float uEdge; varying vec3 vR; varying vec3 vN; varying vec4 vC; varying vec3 vW; varying float vH;
      void main() {
        vec3 p = aP - uCam; float d = length(p.xy), k = max(aN.w > 0.9 ? 1.0 : 0.0, smoothstep(uEdge * 0.55, uEdge, d)) * step(0.02, aN.w);   // (the forest's roof: always up well off the road, rising out past the real trees near it)
        vH = aC.a; if (aC.a < 0.9) { p.z += k * 15.0 * aC.a / 0.8 - (1.0 - smoothstep(uEdge, uEdge * 1.6, d)) * 1.2 * (1.0 - k); vH = k * step(0.05, aC.a); } else vH = 2.0;
        vR = p; vN = aN.xyz * 2.0 - 1.0; vC = aC; vW = vec3(aP.xy - uTO, aP.z); gl_Position = look(p);
      }`, `
      precision highp float; varying vec3 vR; varying vec3 vN; varying vec4 vC; varying vec3 vW; varying float vH;
      uniform sampler2D uDet; uniform float uFog; uniform vec3 uSun; uniform float uWet; uniform float uNear; uniform vec3 uAirC; uniform float uSnow;
      void main() {
        float d = length(vR.xy), dist = length(vR);
        if (vH < 0.12 && d < uNear) discard;
        vec3 n = normalize(vN), c = vC.rgb; float obj = step(1.5, vH), steep = 1.0 - smoothstep(0.35, 0.8, n.z);
        vec2 q = mix(vW.xy, vec2(vW.x + vW.y, vW.z * 1.6), steep * obj);
        float g = texture2D(uDet, q / mix(38.4, 9.6, obj)).g - 0.5, b = texture2D(uDet, q / 153.6).b - 0.5, f = texture2D(uDet, q / 12.8).g - 0.5, nr = 1.0 / (1.0 + dist * 0.0035), wood = (1.0 - obj) * smoothstep(0.3, 0.8, vH);
        float pale = obj * smoothstep(0.55, 0.62, dot(c, vec3(0.333)));   // (paint and concrete keep clean)
        c *= 1.0 + (g * 0.9 * mix(1.0, 0.5, obj) + f * 0.7 * nr) * mix(1.0, 0.18, pale) + b * 0.45 * (1.0 - obj);
        n = normalize(n + vec3(g, f, 0.0) * 1.3 * wood * nr);
        if (uSnow > 0.0) c = mix(c, vec3(0.85, 0.87, 0.9), uSnow * smoothstep(0.55, 0.9, n.z) * mix(1.0, 0.55, wood) * step(0.9, vW.z));
        c *= (0.45 + 0.6 * max(0.0, dot(n, uSun))) * uWet;
        gl_FragColor = vec4(mix(c, uAirC, 1.0 - exp(-dist * uFog)), 1.0);
      }`, ['aP', 'aN', 'aC']);
    // The sheet: rings round the camera, close together near it and very far apart at the last
    const ring = [], ix = [], NR = 44, NS = 64;
    for (let i = 0; i < NR; i++) { const r = i === 0 ? 0 : i === NR - 1 ? 60000 : 1.5 * Math.pow(1.19, i); for (let k = 0; k < NS; k++) { const a = k / NS * Math.PI * 2; ring.push(Math.cos(a) * r, Math.sin(a) * r); } }
    for (let i = 0; i < NR - 1; i++) for (let k = 0; k < NS; k++) { const a = i * NS + k, b = i * NS + (k + 1) % NS; ix.push(a, b, a + NS, b, b + NS, a + NS); }
    const buf = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
    Object.assign(OCEAN, {gl, sea, far, vb: buf(gl.ARRAY_BUFFER, new Float32Array(ring)), ib: buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix)), n: ix.length, dep: null, depOf: null, mesh: null});
  } catch (e) { OCEAN.bad = gl; console.warn('The sea is off:', e.message || e); return false; }
  return true;
}
// How deep it is, as a picture (8 bits: -8 to 16 m), for the sea Q
function oceanDepthTex(gl, Q) {
  if (OCEAN.depOf === Q) return;
  const [x0, y0, w, h] = Q.box, W = Math.round(w / Q.step) + 1, H = Math.round(h / Q.step) + 1, px = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) px[j * W + i] = clamp(Math.round((Q.depth(x0 + i * Q.step, y0 + j * Q.step) + 8) / 24 * 255), 0, 255);
  const t = OCEAN.dep || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, W, H, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, px);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  OCEAN.dep = t; OCEAN.depOf = Q;
}
// From glTerrain, after the ground's tiles: the far land, then the sea over it
function oceanDraw() {
  const Q = oceanFor(); if (!Q || !oceanInit()) return;
  const gl = GLT.gl, air = airNow(), SD = SUN.shade, now = performance.now() / 1000 % 3600, c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), snap = v => Math.floor(v / 1536) * 1536;   // (1536 m: a whole number of every repeat of the noise used here)
  const cam = (P, ox, oy) => {
    gl.useProgram(P.p); const U = P.U;
    gl.uniform3f(U.uCam, CAMX - GOX, CAMY - GOY, CAMZ); gl.uniform2f(U.uCS, c, s); gl.uniform1f(U.uF, F); gl.uniform2f(U.uCtr, VW / 2, HOR); gl.uniform2f(U.uSize, VW, VH); gl.uniform2f(U.uRoll, Math.cos(VIEW_ROLL), Math.sin(VIEW_ROLL)); tiltGL(gl, P.p);
    gl.uniform2f(U.uTO, ox, oy); gl.uniform1i(U.uDet, 0); gl.uniform1f(U.uFog, air.fog);
    return U;
  };
  gl.activeTexture(gl.TEXTURE1); oceanDepthTex(gl, Q); gl.bindTexture(gl.TEXTURE_2D, OCEAN.dep);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, GLT.det);
  for (let i = 0; i < 3; i++) gl.enableVertexAttribArray(i);
  if (isCoastMap()) {
    const M = coastFar(gl), U = cam(OCEAN.far, snap(CAMX), snap(CAMY)), low = LOWG();
    gl.uniform3f(U.uSun, SD[0], SD[1], SD[2]); gl.uniform1f(U.uWet, wxDim()); gl.uniform1f(U.uNear, Math.min(glFar() * 0.86, GLT.hole)); gl.uniform1f(U.uEdge, low ? 150 : 250); gl.uniform3f(U.uAirC, ...air.far); gl.uniform1f(U.uSnow, snowGround() ? 1 : wxCover());
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, low ? M.ibLow : M.ib);
    const at = vb => { gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 20, 12); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16); };
    for (const q of M.chunks) { const dx = q.x - CAMX, dy = q.y - CAMY; if (dx * c + dy * s < -280 || dx * dx + dy * dy > 4.4e7) continue; at(q.vb); gl.drawElements(gl.TRIANGLES, low ? M.nLow : M.n, gl.UNSIGNED_SHORT, 0); }
    at(M.obj); gl.drawArrays(gl.TRIANGLES, 0, M.objN);
  }
  for (let i = 1; i < 3; i++) gl.disableVertexAttribArray(i);
  // (the sea under the camera's own feet, or a camera under the sea: nothing to draw)
  if (CAMZ > Q.z + 0.05) {
    const U = cam(OCEAN.sea, CAMX - snap(CAMX), CAMY - snap(CAMY)), [x0, y0, w, h] = Q.box, v = (u, a) => gl.uniform3f(u, a[0], a[1], a[2]);
    gl.uniform1i(U.uDep, 1); gl.uniform4f(U.uBox, (CAMX - GOX - x0) / w, (CAMY - GOY - y0) / h, 1 / w, 1 / h); gl.uniform1f(U.uZ, Q.z); gl.uniform1f(U.uT, now);
    gl.uniform1f(U.uWind, 1 + 0.5 * (S.rain || 0)); gl.uniform1f(U.uLit, air.bright * wxDim()); gl.uniform1f(U.uLow, LOWG() ? 1 : 0);
    v(U.uHor, air.hor); v(U.uMid, air.mid); v(U.uZen, air.zen); v(U.uGlow, air.glow); v(U.uSunC, air.sun.map(q => q * (air.moon ? 2.2 : 1)));
    const e = Math.atan(air.st); gl.uniform4f(U.uSunD, Math.cos(e) * Math.cos(air.az), Math.cos(e) * Math.sin(air.az), Math.sin(e), air.gk);
    gl.uniform4f(U.uDeck0, ...air.d0, air.dk); v(U.uDeck1, air.d1);
    gl.bindBuffer(gl.ARRAY_BUFFER, OCEAN.vb); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, OCEAN.ib);
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawElements(gl.TRIANGLES, OCEAN.n, gl.UNSIGNED_SHORT, 0);
    gl.disable(gl.BLEND);
  }
  gl.disableVertexAttribArray(0);
}

// ---- The coast's own ground
// Depth of the sea, with the bed brought up round each rock so that the surf breaks on it
let COAST_STACK_XY = null;
function coastStacks() {
  if (COAST_STACK_XY) return COAST_STACK_XY;
  const C = coastData();
  return (COAST_STACK_XY = COAST_STACKS.map(([u, o, r, h]) => { const s = Math.round(u + COAST_EXT), dx = C.X[s + 1] - C.X[s], dy = C.Y[s + 1] - C.Y[s]; return {x: C.X[s] - dy * o, y: C.Y[s] + dx * o, r, h}; }));
}
function coastDepth(x, y) {
  let d = -coastRaw(x, y);
  if (d > 0) for (const k of coastStacks()) { const a = Math.abs(y - k.y); if (a > 70) continue; const q = Math.hypot(x - k.x, a) - k.r; if (q < 45) d = Math.min(d, Math.max(0.35, 0.35 + q * 0.16)); }
  return d;
}
// Where the forest stands: 0 none, 1 thick. Over the hills, and in patches on the wide headlands
function coastWoods(C, s, o, x, y) {
  const i = s | 0, n = skyN(x / 46 + 20, y / 46 + 60);
  if (Math.abs(s - COAST_EXT - (COAST_BR.a + COAST_BR.b) / 2) < 112 - Math.max(0, -o - 60) * 0.15 && o > -560) return 0;
  if (o > 0) return o > 26 && o < C.shelf[i] - 20 && n > 0.45 ? 1 : 0;
  const t = -o - COAST_RW - COAST_LEVEL - 2.5 - C.cut[i] * 0.7, low = 1 - C.hill[i] / 0.3;   // (the low country behind the beaches opens up in places)
  return t < 0 ? 0 : low > 0 && n < 0.3 + low * 0.45 && t < 90 ? 0 : 1;
}
// The color of the ground at a spot (sf: what the road raster says is there). The beach, wet by the water; rock where it
// is steep, in bands; grass and low brush on the headlands; the forest's dark floor
function coastGround(x, y, sf, snow) {
  const C = COAST_H || coastData(), z = coastRaw(x, y);
  const gx = coastRaw(x + 1.6, y) - z, gy = coastRaw(x, y + 1.6) - z, steep = Math.sqrt(gx * gx + gy * gy) / 1.6, q = coastSpot(C, x, y), s = q.s | 0, o = q.o;
  const n1 = skyN(x / 9, y / 9), n2 = skyN(x / 2.1 + 50, y / 2.1), ck = C.cliff[s];
  if (o > 0 && C.turn[s] > 0.02 && o < COAST_RW + 1 + C.turn[s] * COAST_TW) { const k = 112 + n2 * 22; return snow ? [206, 210, 216] : [k, k * 0.95, k * 0.86]; }   // a turnout's gravel
  let c;
  const sandy = smooth01(3.6, 2.2, z + n1 * 1.2) * smooth01(0.55, 0.3, steep);
  if (o > 0 || Math.abs(s - COAST_EXT - 4295) < 150) {
    const g = n1 * 0.6 + n2 * 0.4, lush = smooth01(0.35, 0.65, skyN(x / 31, y / 31));
    c = mix3([122, 126, 72], [66, 92, 46], lush); c = [c[0] * (0.84 + 0.32 * g), c[1] * (0.84 + 0.32 * g), c[2] * (0.84 + 0.32 * g)];
    if (ck < 0.5) c = mix3(c, [172, 160, 112], (0.5 - ck) * smooth01(0.35, 0.75, n1) * 1.3);   // (dune grass)
  } else c = coastWoods(C, q.s, o, x, y) ? mix3([54, 60, 34], [74, 82, 42], n1 * 0.5 + n2 * 0.5) : mix3([88, 106, 52], [70, 94, 44], n1);
  if (snow) c = [228, 232, 238];
  const rk = smooth01(0.62, 1.05, steep + (n2 - 0.5) * 0.3);
  if (rk > 0) {   // basalt and sandstone in tilted bands, moss where it is damp, darker at the foot where the sea reaches
    const band = skyN((z + x * 0.11 + y * 0.05) / 1.9, 3.5), b = 0.72 + 0.5 * skyN(x / 3.3 + z / 2, y / 3.3); let r = mix3([92, 84, 72], [140, 118, 86], smooth01(0.45, 0.75, band) * (o > 0 ? 1 : 0.6));
    r = mix3(r, [70, 84, 44], (o > 0 ? 0.25 : 0.6) * smooth01(0.5, 0.75, n1) * smooth01(5, 12, z)); const wet = o > 0 ? 0.62 + 0.38 * smooth01(1.5, 4.5, z) : 1;
    c = mix3(c, [r[0] * b * wet, r[1] * b * wet, r[2] * b * wet], rk);
  }
  if (sandy > 0) c = mix3(c, mix3([116, 102, 80], [204, 188, 152], smooth01(0.35, 1.3, z + (n1 - 0.5) * 0.5)).map(v => v * (0.94 + 0.12 * n2)), sandy);
  if (z < 0) c = mix3(c, [70, 84, 72], smooth01(0, -2, z));
  return c;
}
// Under the bridge, the road raster's paint belongs to the deck (glBakeTileGen)
const coastUnder = (x, y) => coastOnBridge(x, y, 1) ? 0 : surfaceAt(x, y);
// Classic's ground: the sea is just the flat blue floor of it
const coastTop = (x, y) => Math.max(0, coastElev(x, y));
const CLASSIC_SEA = [84, 112, 126];
// (its land, a color for every 2 m worked out the first time it is seen: Classic asks for every pixel of every frame)
const CLASSIC_LAND = {px: null, snow: null};
function classicGround(x, y, snow) {
  const C = coastData(), L = CLASSIC_LAND, i = Math.max(0, Math.min(C.W - 1, Math.round((x - C.ox) / 2))), j = Math.max(0, Math.min(C.H - 1, Math.round((y - C.oy) / 2))), k = (j * C.W + i) * 3;
  if (!L.px || L.snow !== !!snow) { L.px = new Uint8Array(C.W * C.H * 3); L.snow = !!snow; }
  if (!L.px[k] && !L.px[k + 1]) { const c = coastGround(C.ox + i * 2, C.oy + j * 2, 0, snow); for (let m = 0; m < 3; m++) L.px[k + m] = clamp(c[m], 1, 255); }
  return [L.px[k], L.px[k + 1], L.px[k + 2]];
}
function coastClassic(x, y, sf, snow) {
  if (sf) return snow ? SNOW_PAL[sf] || SNOW_PAL[0] : TERRAIN_PAL[sf];
  const r = Math.hypot(x - CAMX, y - CAMY), zr = coastRaw(x, y);
  if (zr < 0 && r > 170) return CLASSIC_SEA;
  const d = zr < 0 ? coastDepth(x, y) : 0;
  if (d <= 0) return classicGround(x, y, snow);
  const t = performance.now() / 1000, f = (d * 0.62 + t * 0.105 + skyN(x / 40, y / 40)) % 1;
  const far = smooth01(50, 170, r);   // (into the plain color past the end of the ground)
  return d < 3.4 && f < 0.24 && skyN(x / 5, y / 5) > 0.35 ? mix3([214, 222, 224], [84, 112, 126], far * 0.6) : mix3(mix3([96, 128, 122], [62, 94, 112], smooth01(0.2, 5, d)), [84, 112, 126], far);
}

// ---- The far land, and everything standing that never moves
function coastFar(gl) {
  if (OCEAN.mesh) return OCEAN.mesh;
  const C = coastData(), G = 12, N = 32, nx = Math.floor((C.W - 1) * 2 / G), ny = Math.floor((C.H - 1) * 2 / G), chunks = [], V = N + 1, rgb = (f, u8, k, n, can, c, a) => {
    u8[k * 20 + 12] = n[0] * 127.5 + 127.5; u8[k * 20 + 13] = n[1] * 127.5 + 127.5; u8[k * 20 + 14] = n[2] * 127.5 + 127.5; u8[k * 20 + 15] = can;
    u8[k * 20 + 16] = clamp(c[0], 0, 255); u8[k * 20 + 17] = clamp(c[1], 0, 255); u8[k * 20 + 18] = clamp(c[2], 0, 255); u8[k * 20 + 19] = a; };
  for (let cj = 0; cj * N < ny; cj++) for (let ci = 0; ci * N < nx; ci++) {
    const buf = new ArrayBuffer(V * V * 20), f = new Float32Array(buf), u8 = new Uint8Array(buf); let top = -99;
    for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
      const x = C.ox + Math.min(nx, ci * N + i) * G, y = C.oy + Math.min(ny, cj * N + j) * G, k = j * V + i, z = coastRaw(x, y), gx = (coastRaw(x + 6, y) - coastRaw(x - 6, y)) / 12, gy = (coastRaw(x, y + 6) - coastRaw(x, y - 6)) / 12, l = Math.hypot(gx, gy, 1);
      if (z > top) top = z;
      f[k * 5] = x; f[k * 5 + 1] = y; f[k * 5 + 2] = z;
      if (z < -2.5) { rgb(f, u8, k, [0, 0, 1], 0, [70, 84, 72], 0); continue; }
      const q = coastSpot(C, x, y), w = coastWoods(C, q.s, q.o, x, y), n = skyN(x / 17 + 5, y / 17), off = Math.abs(q.o);
      const c = w ? mix3([30, 50, 34], [58, 78, 44], n * 0.8 + 0.3 * skyN(x / 90, y / 90)) : coastGround(x, y, 0, false);
      rgb(f, u8, k, [-gx / l, -gy / l, 1 / l], w ? (off > 74 ? 255 : 128) : 0, c, w ? Math.round(255 * 0.8 * (0.62 + 0.38 * n)) : 0);
    }
    if (top < -1.5) continue;
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    chunks.push({vb, x: C.ox + (ci + 0.5) * N * G, y: C.oy + (cj + 0.5) * N * G});
  }
  const grid = st => { const o = []; for (let j = 0; j < N; j += st) for (let i = 0; i < N; i += st) { const a = j * V + i, b = a + st, c = a + st * V, d = c + st; o.push(a, c, b, b, c, d); } const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(o), gl.STATIC_DRAW); return [ib, o.length]; };
  const [ib, n] = grid(1), [ibLow, nLow] = grid(2), T = coastThings(), buf = new ArrayBuffer(T.length * 20), f = new Float32Array(buf), u8 = new Uint8Array(buf);   // (T: triangles as [x, y, z, r, g, b] corners)
  for (let k = 0; k < T.length; k += 3) {
    const [a, b, c] = [T[k], T[k + 1], T[k + 2]], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let p = uy * vz - uz * vy, q = uz * vx - ux * vz, r = ux * vy - uy * vx; const l = Math.hypot(p, q, r) || 1;
    for (let m = 0; m < 3; m++) { const t = T[k + m], e = k + m; f[e * 5] = t[0]; f[e * 5 + 1] = t[1]; f[e * 5 + 2] = t[2]; rgb(f, u8, e, t[6] || [p / l, q / l, r / l], 0, [t[3], t[4], t[5]], 255); }
  }
  const obj = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, obj); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
  return (OCEAN.mesh = {chunks, ib, n, ibLow, nLow, obj, objN: T.length});
}
// A point u meters along and o to the side, in the map's own frame, with the way the road runs there
function coastAt(u, o) { const C = coastData(), s = clamp(u + COAST_EXT, 0, C.n - 2), i = s | 0, f = s - i, dx = C.X[i + 1] - C.X[i], dy = C.Y[i + 1] - C.Y[i]; return {x: C.X[i] + dx * f - dy * o, y: C.Y[i] + dy * f + dx * o, dx, dy}; }
function coastThings() {
  const C = coastData(), T = [], rnd = seeded(101);
  // Triangles facing outward: wound so that the normal points away from `in`, a point inside the thing
  const tri = (a, b, c, col, inn, l = 1) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const out = n[0] * (a[0] - inn[0]) + n[1] * (a[1] - inn[1]) + n[2] * (a[2] - inn[2]) >= 0, k = [col[0] * l, col[1] * l, col[2] * l];
    for (const p of out ? [a, b, c] : [a, c, b]) T.push([p[0], p[1], p[2], k[0], k[1], k[2]]);
  };
  const quad = (a, b, c, d, col, inn, l) => { tri(a, b, c, col, inn, l); tri(a, c, d, col, inn, l); };
  // A box along a direction: center, half length along (dx, dy), half width, from z0 to z1
  const box = (x, y, dx, dy, hl, hw, z0, z1, col, top = col) => {
    const P = (a, b, z) => [x + dx * a - dy * b, y + dy * a + dx * b, z], m = [x, y, (z0 + z1) / 2], c = [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]];
    for (let i = 0; i < 4; i++) { const [a, b] = c[i], [e, g] = c[(i + 1) % 4]; quad(P(a, b, z0), P(e, g, z0), P(e, g, z1), P(a, b, z1), col, m); }
    quad(P(-hl, -hw, z1), P(hl, -hw, z1), P(hl, hw, z1), P(-hl, hw, z1), top, m); quad(P(-hl, -hw, z0), P(hl, -hw, z0), P(hl, hw, z0), P(-hl, hw, z0), col, m);
  };
  const tube = (x, y, z0, z1, r0, r1, n, col, cap) => { const m = [x, y, (z0 + z1) / 2], P = (k, r, z) => [x + Math.cos(k / n * 6.28319) * r, y + Math.sin(k / n * 6.28319) * r, z]; for (let k = 0; k < n; k++) { quad(P(k, r0, z0), P(k + 1, r0, z0), P(k + 1, r1, z1), P(k, r1, z1), col, m); if (cap) tri(P(k, r1, z1), P(k + 1, r1, z1), [x, y, z1], col, m); } };
  // A rock: rings of a rough outline, steep and craggy, leaning a little, dark and wet at the foot, pale with birds or
  // green with turf on top
  const rock = (x, y, r, h, zb = -3) => {
    const n = r > 9 ? 16 : r > 2.5 ? 11 : 7, L = r > 9 ? 9 : r > 2.5 ? 6 : 3, sd = rnd() * 200, sx = (rnd() - 0.5) * r * 0.4, sy = (rnd() - 0.5) * r * 0.4, el = 0.7 + rnd() * 0.25, ea = rnd() * 3.14, turf = r > 9 && h < 48 && rnd() < 0.55, R = [], m = [x, y, zb + h * 0.4];
    const tw = rnd() < 0.35 && h > 18 ? 0.55 : 0;   // (some are two-horned)
    for (let j = 0; j <= L; j++) {
      const f = j / L, w = (1.12 - 0.62 * Math.pow(f, 1.7)) * (j === L ? 0.62 : 1), q = [];
      for (let k = 0; k < n; k++) {
        const a = k / n * 6.28319, ca = Math.cos(a), sa = Math.sin(a), g = skyN(ca * 1.7 + sd, sa * 1.7 + f * 2.4 + 10), e = skyN(ca * 4.5 + sd + 30, sa * 4.5 + f * 6), e2 = 1 - (1 - el) * Math.pow(Math.cos(a - ea), 2), rr = r * w * e2 * (0.62 + 0.52 * g + 0.34 * e);
        q.push([x + ca * rr + sx * f, y + sa * rr + sy * f, zb + (h - zb) * (f + (j && j < L ? (e - 0.5) * 0.1 : 0)) * (f > 0.5 ? 1 - tw * (f - 0.5) * (0.5 + 0.5 * Math.cos(a - ea - 1)) + (g - 0.5) * 0.25 * f : 1)]);
      }
      R.push(q);
    }
    const col = (p, up) => { const wet = 0.5 + 0.5 * smooth01(0.5, 4, p[2] - Math.max(0, zb)), b = skyN((p[2] + p[0] * 0.15) / 2.2, sd); let c = mix3([82, 76, 68], [124, 108, 84], b); if (r > 5 && !turf && up > 0.72) c = mix3(c, [196, 194, 184], 0.6 * (up - 0.72) / 0.28); if (turf && up > 0.8) c = [88, 110, 54]; return c.map(v => v * (r > 5 ? wet : 0.9)); };
    for (let j = 0; j < L; j++) for (let k = 0; k < n; k++) { const a = R[j][k], b = R[j][(k + 1) % n], c = R[j + 1][(k + 1) % n], d = R[j + 1][k], up = (j + 0.5) / L; if ((j + k) % 2) { tri(a, b, c, col(a, up), m); tri(a, c, d, col(d, up), m); } else { tri(a, b, d, col(a, up), m); tri(b, c, d, col(c, up), m); } }
    let tz = 0; for (const p of R[L]) tz += p[2] / n; const top = [x + sx, y + sy, tz + h * 0.05]; for (let k = 0; k < n; k++) tri(R[L][k], R[L][(k + 1) % n], top, turf ? [94, 116, 56] : r > 5 ? [176, 174, 164] : [104, 98, 88], m);
  };
  for (const q of coastStacks()) { rock(q.x, q.y, q.r, q.h); for (let k = 0, n = 2 + Math.floor(rnd() * 3); k < n; k++) { const a = rnd() * 6.28, d = q.r * (1.25 + rnd() * 0.9), r = q.r * (0.1 + rnd() * 0.16); rock(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d, r, r * (0.8 + rnd() * 1.3), -2); } }
  // Broken rock along the foot of the cliffs, and boulders and driftwood on the beaches
  for (let u = -200; u < C.len + 200; u += 7 + rnd() * 9) {
    const s = clamp(Math.round(u + COAST_EXT), 0, C.n - 1), ck = C.cliff[s]; if (u > COAST_BR.a - 60 && u < COAST_BR.b + 60) continue;
    let o = 8; for (; o < 330; o += 3) { const p = coastAt(u, o); if (coastRaw(p.x, p.y) < 0.4) break; }   // (the water's edge)
    if (rnd() < ck * 0.95) { const p = coastAt(u, o + (rnd() - 0.55) * 16), r = 0.8 + rnd() * rnd() * 3.6; rock(p.x, p.y, r, r * (0.7 + rnd()), coastRaw(p.x, p.y) - 0.6); }
    else if (ck < 0.6) for (let k = 0; k < 2; k++) {
      let b = o; for (; b > 9; b -= 2) { const p = coastAt(u, b); if (coastRaw(p.x, p.y) > 1.9) break; }
      const p = coastAt(u + rnd() * 8, b + (rnd() - 0.3) * 9), z = coastRaw(p.x, p.y), a = rnd() * 0.9 - 0.45 + Math.atan2(p.dy, p.dx), L = 1.5 + rnd() * 4.5, r = 0.14 + rnd() * 0.24, g = 150 + rnd() * 40;
      if (Math.abs(coastRaw(p.x + Math.cos(a) * L, p.y + Math.sin(a) * L) - z) < 0.5) box(p.x, p.y, Math.cos(a), Math.sin(a), L, r, z - 0.1, z + r * 1.6, [g * 0.86, g * 0.82, g * 0.74], [g, g * 0.96, g * 0.88]);
    }
  }
  // The bridge: a concrete arch with upright columns from its ribs to the deck, an open rail, and square towers where the
  // arch lands, as the 1930s ones on that coast have
  const B = C.br, zd = B.z, CON = [178, 174, 160], SHD = [156, 152, 140], W = COAST_BR.hw, at = (a, b) => [B.x + B.dx * a - B.dy * b, B.y + B.dy * a + B.dx * b], bx = (a0, a1, b0, b1, z0, z1, c = CON, t) => { const [x, y] = at((a0 + a1) / 2, (b0 + b1) / 2); box(x, y, B.dx, B.dy, (a1 - a0) / 2, (b1 - b0) / 2, z0, z1, c, t); };
  bx(-3, B.L + 3, -W - 0.35, W + 0.35, zd - 1.0, zd - 0.12);
  for (const b of [-W + 0.9, W - 0.9]) bx(-3, B.L + 3, b - 0.3, b + 0.3, zd - 2.1, zd - 0.9, SHD);
  for (const sd of [-1, 1]) {
    const b0 = sd * (W - 0.02), b1 = sd * (W + 0.3), lo = Math.min(b0, b1), hi = Math.max(b0, b1);
    bx(-3, B.L + 3, lo, hi, zd - 0.1, zd + 0.24); bx(-3, B.L + 3, lo - 0.03, hi + 0.03, zd + 0.82, zd + 1.0);
    for (let a = -3; a < B.L + 3; a += 0.9) bx(a, a + (Math.round((a + 3) / 0.9) % 8 === 0 ? 0.5 : 0.24), lo, hi, zd + 0.2, zd + 0.84);
  }
  const mid = B.L / 2, span = 61, zs = 2.5, zc = zd - 3.1, rib = a => zs + (zc - zs) * (1 - ((a - mid) / span) ** 2);
  for (const sd of [-1, 1]) for (const e of [W - 1.5]) {
    const b = sd * e, hw = 0.75;
    for (let k = 0; k < 30; k++) {
      const a0 = mid - span + k * span / 15, a1 = a0 + span / 15, t0 = 1 + 0.9 * Math.abs((a0 - mid) / span), t1 = 1 + 0.9 * Math.abs((a1 - mid) / span), P = (a, q, z) => [...at(a, q), z], m = P((a0 + a1) / 2, b, (rib(a0) + rib(a1)) / 2), z0 = rib(a0), z1 = rib(a1);
      quad(P(a0, b - hw, z0 + t0), P(a1, b - hw, z1 + t1), P(a1, b + hw, z1 + t1), P(a0, b + hw, z0 + t0), CON, m); quad(P(a0, b - hw, z0 - t0), P(a1, b - hw, z1 - t1), P(a1, b + hw, z1 - t1), P(a0, b + hw, z0 - t0), SHD, m, 0.8);
      for (const q of [b - hw, b + hw]) quad(P(a0, q, z0 - t0), P(a1, q, z1 - t1), P(a1, q, z1 + t1), P(a0, q, z0 + t0), CON, m);
    }
    for (let a = mid - span + 7.6; a < mid + span - 4; a += 7.6) if (rib(a) < zd - 4.4) bx(a - 0.38, a + 0.38, b - 0.4, b + 0.4, rib(a), zd - 1.9);
  }
  for (let a = mid - span + 15.2; a < mid + span - 14; a += 7.6) bx(a - 0.3, a + 0.3, -W + 1.5, W - 1.5, rib(a) - 0.5, rib(a) + 0.4, SHD);
  for (const e of [-1, 1]) {
    const a = mid + e * (span + 2.4);
    for (const sd of [-1, 1]) { const b = sd * (W - 1.1), t = sd * (W + 0.55); bx(a - 2.1, a + 2.1, b - 1.7, b + 1.7, -4, zd - 1, CON); bx(a - 1.1, a + 1.1, t - 0.55, t + 0.55, zd - 6, zd + 3.4); bx(a - 0.8, a + 0.8, t - 0.4, t + 0.4, zd + 3.4, zd + 4.6, SHD, CON); bx(a - 0.4, a + 0.4, t - 0.22, t + 0.22, zd + 4.6, zd + 5.5); }
    bx(a - 1.2, a + 1.2, -W, W, zd - 8, zd - 6.6, SHD);
    for (let k = 1; k < 4; k++) { const p = a + e * k * 13; for (const sd of [-1, 1]) { const b = sd * (W - 1.3), [x, y] = at(p, b), g = coastRaw(x, y); if (g < zd - 2) bx(p - 0.55, p + 0.55, b - 0.6, b + 0.6, g - 2, zd - 1.9); } }
  }
  // The lighthouse: a white tower with a black gallery, the lamp behind glass, a red cap; the keeper's house beside it
  const L0 = coastAt(COAST_LIGHT.u, COAST_LIGHT.o), lz = coastRaw(L0.x, L0.y), WH = [238, 236, 228], RED = [158, 52, 42], DK = [46, 46, 50];
  tube(L0.x, L0.y, lz - 1.5, lz + 0.8, 4.2, 4.2, 20, [176, 172, 162], true); tube(L0.x, L0.y, lz + 0.8, lz + 18, 3.1, 2.1, 20, WH); tube(L0.x, L0.y, lz + 18, lz + 18.4, 3.1, 3.1, 16, DK, true);
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28319; tube(L0.x + Math.cos(a) * 3, L0.y + Math.sin(a) * 3, lz + 18.4, lz + 19.4, 0.05, 0.05, 3, DK); }
  tube(L0.x, L0.y, lz + 19.35, lz + 19.45, 3.05, 3.05, 16, DK); tube(L0.x, L0.y, lz + 18.4, lz + 19.2, 1.7, 1.7, 12, WH); tube(L0.x, L0.y, lz + 19.2, lz + 21.4, 1.6, 1.6, 12, [214, 226, 224]);
  for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28319; tube(L0.x + Math.cos(a) * 1.63, L0.y + Math.sin(a) * 1.63, lz + 19.2, lz + 21.4, 0.07, 0.07, 3, DK); }
  tube(L0.x, L0.y, lz + 21.4, lz + 23, 2, 0.25, 12, RED); tube(L0.x, L0.y, lz + 23, lz + 23.8, 0.2, 0.05, 5, DK);
  const house = (u, o, hl, hw, h) => {
    const p = coastAt(u, o), z = Math.min(coastRaw(p.x, p.y), coastRaw(p.x + 4, p.y), coastRaw(p.x - 4, p.y)) - 0.4, P = (a, b, k) => [p.x + p.dx * a - p.dy * b, p.y + p.dy * a + p.dx * b, k], m = P(0, 0, z + h);
    box(p.x, p.y, p.dx, p.dy, hl, hw, z, z + h, WH); const e = 0.5, r = z + h + hw * 0.85;
    for (const sd of [-1, 1]) { quad(P(-hl - e, sd * (hw + e), z + h - 0.3), P(hl + e, sd * (hw + e), z + h - 0.3), P(hl + e, 0, r), P(-hl - e, 0, r), RED, m); tri(P(sd * hl, -hw, z + h), P(sd * hl, hw, z + h), P(sd * hl, 0, r - 0.3), WH, m); for (let a = -hl + 1.6; a < hl - 1; a += 2.4) { const q = P(a, sd * hw, 0); box(q[0], q[1], p.dx, p.dy, 0.45, 0.06, z + 1.3, z + 2.6, [58, 70, 80]); } }
    box(p.x + p.dx * hl * 0.4, p.y + p.dy * hl * 0.4, p.dx, p.dy, 0.45, 0.45, z + h, r + 1, [142, 78, 62]);
  };
  house(COAST_LIGHT.u + 27, COAST_LIGHT.o - 14, 6.5, 3.8, 3.6); house(COAST_LIGHT.u + 8, COAST_LIGHT.o - 9, 2.4, 1.8, 2.6);
  return T;
}
// The lighthouse's lamp, over the evening's tint: a steady glow by night and in bad weather, and a flash as the beam comes round
function coastGlows() {
  if (!isCoastMap() || SHOWCASE) return;
  const k = todNow() === 'night' ? 1 : todNow() === 'evening' || todNow() === 'morning' ? 0.6 : wxCloud() * 0.55; if (k < 0.05) return;
  const p = coastAt(COAST_LIGHT.u, COAST_LIGHT.o), z = coastRaw(p.x, p.y) + 20.3, d = Math.hypot(p.x - CAMX, p.y - CAMY), q = projZ(p.x, p.y, z); if (!q || d > 4000) return;
  for (let i = 1; i < 30; i++) { const t = i / 30; if (coastRaw(CAMX + (p.x - CAMX) * t, CAMY + (p.y - CAMY) * t) > CAMZ + (z - CAMZ) * t) return; }
  const a = performance.now() / 1000 * 0.63 % (Math.PI * 2), f = Math.pow(Math.max(0, Math.cos(wrapA(a - Math.atan2(CAMY - p.y, CAMX - p.x)) / 2)), 90), r = (F * 2.2 / d + 5) * (1 + 5 * f);
  const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, `rgba(255,246,214,${k * (0.5 + 0.5 * f)})`); g.addColorStop(0.2, `rgba(255,236,180,${k * (0.16 + 0.5 * f)})`); g.addColorStop(1, 'rgba(255,230,170,0)');
  ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, r * 2, r * 2);
}

// ---- The roadside: the trees, and the rails baked with them
function makeCoastWoods() {
  const C = coastData(), out = [], rnd = seeded(1936), cell = new Map(), road = (x, y) => Math.abs(coastSpot(C, x, y).o), GREENS = [[38, 64, 44], [46, 72, 46], [34, 58, 42], [54, 78, 46], [42, 68, 52]], BRUSH = [[70, 96, 48], [84, 104, 54], [58, 86, 44], [96, 108, 60]];
  const free = (x, y, r) => { const i = Math.floor(x / 8), j = Math.floor(y / 8); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const t of cell.get(a * 100003 + b) || []) if (Math.hypot(t.cx - x, t.cy - y) < r) return false; return true; };
  const put = t => { out.push(t); const k = Math.floor(t.cx / 8) * 100003 + Math.floor(t.cy / 8); (cell.get(k) || cell.set(k, []).get(k)).push(t); };
  // Spruce and fir, tall and dark, a broad skirt low down; those out on a headland are stunted by the wind
  const fir = (x, y, h) => { const t = makeTree(x, y, true, rnd, {h, evergreen: true}); t.rgb = GREENS[Math.floor(rnd() * 5)]; t.r = 1.5 + h * 0.085 + rnd() * 0.8; t.tr = 0.2 + h * 0.011; t.layers = h > 15 ? 5 : 4; t.trunk = h > 15 ? 1.8 + rnd() * 2.5 : 0.8; return t; };
  const bush = (x, y, h) => { const t = makeTree(x, y, false, rnd, {h: 2, evergreen: true}); t.rgb = BRUSH[Math.floor(rnd() * 4)]; t.h = h; t.r = h * (0.75 + rnd() * 0.5); t.trunk = h * 0.06; t.tr = 0.08; t.lump = {a: rnd() * 6.28, s: 0.7}; return t; };
  for (let k = 0; k < 42000 && out.length < 9000; k++) {
    const u = -120 + rnd() * (C.len + 240), o = -(COAST_RW + 5 + Math.pow(rnd(), 1.35) * 96), p = coastAt(u, o), q = coastSpot(C, p.x, p.y);
    if (!coastWoods(C, q.s, q.o, p.x, p.y) || !free(p.x, p.y, 3.1)) continue;
    const edge = -q.o < 24; put(rnd() < 0.1 ? Object.assign(makeTree(p.x, p.y, false, rnd, {h: 11}), {rgb: [88, 116, 58], trunkRgb: [150, 148, 138]}) : fir(p.x, p.y, edge ? 9 + rnd() * 11 : 14 + rnd() * 15));   // (one in ten a red alder)
  }
  for (let k = 0; k < 700; k++) {   // the headlands' own trees
    const u = rnd() * C.len, s = Math.round(u + COAST_EXT); if (C.shelf[s] < 40) continue;
    const p = coastAt(u, 26 + rnd() * (C.shelf[s] - 40)), q = coastSpot(C, p.x, p.y); if (!coastWoods(C, q.s, q.o, p.x, p.y) || !free(p.x, p.y, 4)) continue;
    const L = coastAt(COAST_LIGHT.u + 8, COAST_LIGHT.o); if (Math.hypot(p.x - L.x, p.y - L.y) < 36) continue;
    put(fir(p.x, p.y, 6 + rnd() * 6));
  }
  // Salal, ferns and gorse along both verges
  for (let k = 0; k < 9000 && out.length < 13500; k++) {
    const sea = rnd() < 0.45, u = rnd() * C.len, s = Math.round(u + COAST_EXT), to = coastTurnout(u), off = sea ? COAST_RW + 2.6 + to * (COAST_TW + 1.5) + rnd() * 11 : -(COAST_RW + 2.2 + Math.pow(rnd(), 1.5) * 20);
    if (u > COAST_BR.a - 25 && u < COAST_BR.b + 25 || sea && C.cliff[s] < 0.3 && rnd() < 0.7) continue;
    const p = coastAt(u, off), h = sea ? 0.35 + rnd() * 0.75 : 0.5 + rnd() * 1.3; if (road(p.x, p.y) < COAST_RW + 2 || coastRaw(p.x, p.y) < 2.5) continue;
    const gx = coastRaw(p.x + 1, p.y) - coastRaw(p.x - 1, p.y), gy = coastRaw(p.x, p.y + 1) - coastRaw(p.x, p.y - 1); if (Math.hypot(gx, gy) > 2.2) continue;
    const t = bush(p.x, p.y, h); t.r = Math.min(t.r, Math.abs(off) - COAST_RW - to * COAST_TW * (sea ? 1 : 0) - 1.15); if (t.r > 0.3) out.push(t);
  }
  return out;
}
// The rails as 4 m pieces for glsRail (182), and for Classic's boxes
function coastRailPieces() {
  const R = coastRails(), C = coastData(), out = [];
  for (const sd of [0, 1]) {
    const b = R.on[sd], g = sd ? 1 : -1;
    for (let i = 0; i + 2 < b.length; i++) if (b[i] === 1) {
      let j = i; while (b[j] === 1) j++;
      const openA = b[i - 1] !== 2, openB = b[j] !== 2;   // (an end that meets the bridge runs straight up to it)
      for (let k = i; k + 2 < j + 1; k += 2) {
        const first = k === i && openA, last = k + 4 >= j + 1 && openB, e = m => Math.max(first ? 1 - m / 2 : 0, last ? m / 2 - 1 : 0);
        const p = [0, 1, 2, 3, 4].map(m => { const u = k * 2 + m, a = (coastRailOff(u, g) + 0.7 * e(m) ** 2) * g, q = coastAt(u, a), l = Math.hypot(q.dx, q.dy) || 1, dx = q.dx / l, dy = q.dy / l, nx = -dy * g, ny = dx * g; return {x: q.x + GOX, y: q.y + GOY, z: coastRaw(q.x - nx * 0.4, q.y - ny * 0.4), zp: coastRaw(q.x + nx * 0.3, q.y + ny * 0.3), nx, ny, dx, dy}; });
        out.push({kind: 'rail', cx: p[2].x, cy: p[2].y, p, first, last, n: out.length, o: g});
      }
      i = j;
    }
  }
  return out;
}
// What is put in the frame's list: the barricades at the ends; on Classic the rails, the rocks, the bridge's rail and the lighthouse too
let COAST_BOXES = null;
function addCoastItems(items, dist) {
  for (const u of LOC ? [] : [0, ROUTE_LEN]) {   // (just past the ends: a car that has finished stops short of it)
    const q0 = roadside(u, 0), e = u ? 2 : -2, q = {x: q0.x + q0.dx * e, y: q0.y + q0.dy * e, dx: q0.dx, dy: q0.dy}, d = dist(q.x, q.y); if (d > 300) continue;
    const cp = {x: q.x, y: q.y, hx: q.dx, hy: q.dy}, W = CFG.RW + 0.6;
    glcItem(items, d, q.x, q.y, () => {
      for (const v of [-W + 0.4, W - 0.4]) drawBox(cp, -0.06, 0.06, v - 0.06, v + 0.06, 0, 1.2, '#d8d4cc', '#e6e2da', '#c4c0b8', null);
      for (let k = 0; k < 10; k++) { const v0 = -W + k * 2 * W / 10; drawBox(cp, -0.1, -0.06, v0, v0 + 2 * W / 10, 0.75, 1.1, k % 2 ? '#f2f0ea' : '#e2621e', k % 2 ? '#f2f0ea' : '#e2621e', '#9a4a20', null); }
    });
  }
  if (glsOn()) return;
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), Q = COAST_BOXES || (COAST_BOXES = coastRailPieces().map(q => ({x: q.cx - GOX, y: q.cy - GOY, hx: q.p[2].dx, hy: q.p[2].dy, o: q.o})));
  for (const q of Q) {
    const dx = q.x - CAMX, dy = q.y - CAMY, d = Math.hypot(dx, dy); if (d > 110 || dx * c + dy * s < -6 || d > 40 && hiddenByTerrain(q.x, q.y)) continue;
    items.push({d, fn: () => { drawBox(q, -2.04, 2.04, -0.05, 0.05, 0.47, 0.77, '#7d8d9b', '#9dadba', '#6b7985', null); for (const pu of [-1, 1]) drawBox(q, pu - 0.08, pu + 0.08, q.o * 0.13 - 0.08, q.o * 0.13 + 0.08, 0, 0.8, '#8a5230', '#a06a42', '#74442a', null); }});
  }
  const B = coastData().br;
  for (let a = 2; a < B.L; a += 4) for (const g of [-1, 1]) {
    const cp = {x: B.x + B.dx * a - B.dy * g * (COAST_BR.hw - 0.2), y: B.y + B.dy * a + B.dx * g * (COAST_BR.hw - 0.2), hx: B.dx, hy: B.dy}, d = dist(cp.x, cp.y); if (d > 140 || (cp.x - CAMX) * c + (cp.y - CAMY) * s < -6) continue;
    items.push({d, fn: () => drawBox(cp, -2.02, 2.02, -0.15, 0.15, 0, 0.95, '#b2aea0', '#c4c0b2', '#9c988a', null)});
  }
  // The rocks as flat shapes against the sea: a rough outline is all a far one shows. Classic has no depth, so each is cut
  // off at the height the land in front of it hides
  const over = (x, y, d) => { let m = -CAMZ / d; for (let i = 1; i < 24; i++) { const t = i / 24, k = (coastElev(CAMX + (x - CAMX) * t, CAMY + (y - CAMY) * t) - CAMZ) / (d * t); if (k > m) m = k; } return CAMZ + m * d; };
  for (const q of coastStacks()) {
    const d = dist(q.x, q.y); if (d > 1500 || (q.x - CAMX) * c + (q.y - CAMY) * s < 20) continue;
    const lo = Math.max(0, over(q.x, q.y, d)); if (lo > q.h * 0.85) continue;
    items.push({d, fn: () => { const pts = []; for (let k = 0; k <= 10; k++) { const f = k / 10 * 2 - 1, h = q.h * Math.pow(1 - Math.abs(f) ** 2.6, 0.6) * (0.75 + 0.5 * skyN(k * 1.3 + q.x, 2)), p = projZ(q.x - s * f * q.r, q.y + c * f * q.r, Math.max(lo, h)); if (!p) return; pts.push(p); } polyFill(pts, d > 600 ? '#8d959a' : '#6a655c'); }});
  }
  const L = coastAt(COAST_LIGHT.u, COAST_LIGHT.o), d = dist(L.x, L.y), z = coastRaw(L.x, L.y);
  if (d < 1500 && over(L.x, L.y, d) < z + 9 && (L.x - CAMX) * c + (L.y - CAMY) * s > 5) items.push({d, fn: () => { const r = (w, z0, z1, w1, col) => { const P = [[-w, z0], [w, z0], [w1, z1], [-w1, z1]].map(([a, h]) => projZ(L.x - s * a, L.y + c * a, z + h)); if (P.every(Boolean)) polyFill(P, col); }; r(3.1, 0, 18, 2.1, '#e6e4dc'); r(3, 18, 18.6, 3, '#2e2e32'); r(1.6, 18.6, 21.4, 1.6, '#c8d4d2'); r(2, 21.4, 23.2, 0.2, '#9a3a2e'); }});
}

// ---- The sound of it: a low roar that swells and fades with the breakers, loudest down by the beach. From ambStep (366)
function coastSurf(t) {
  if (!AMB.surf) {
    if (!isCoastMap()) return;
    const c = AU.c, nb = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = nb.getChannelData(0); let b = 0;
    for (let i = 0; i < d.length; i++) { b = b * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = b * 7 + (Math.random() * 2 - 1) * 0.1; }
    const src = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain(); src.buffer = nb; src.loop = true; lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = 0.3; g.gain.value = 0;
    src.connect(lp); lp.connect(g); g.connect(AMB.g); src.start(); AMB.surf = {g, lp, near: 0, next: 0};
  }
  const Q = AMB.surf;
  if (t > Q.next) {
    Q.next = t + 0.5; Q.near = 0;
    if (isCoastMap()) { const C = coastData(), x = CAMX, y = CAMY, q = coastSpot(C, x, y), i = q.s | 0, to = Math.max(0, COAST_RW + C.shelf[i] + C.z[i] * (5 - 4.5 * C.cliff[i]) + C.beach[i] - q.o); Q.near = 1 / (1 + Math.hypot(to, Math.max(0, CAMZ)) / 45); }
  }
  const w = Math.sin(t * 0.66) * 0.5 + 0.5, w2 = Math.sin(t * 0.41 + 2) * 0.5 + 0.5, v = Math.abs(S.v) || 0;
  Q.g.gain.setTargetAtTime(Q.near * (0.1 + 0.2 * w * w + 0.1 * w2) * (1 + 0.5 * (S.rain || 0)) / (1 + v * 0.05), t, 0.5);
  Q.lp.frequency.setTargetAtTime(380 + 900 * w * w * Q.near + 300 * w2, t, 0.4);
}

// ---- The skies over it: open sea to the west, hills only inland, and a sun that goes down into the water
{
  SKY_SHAPES.coast = o => a => { const e = Math.abs(a > Math.PI ? a - Math.PI * 2 : a), k = 1 - smooth01(1.15, 1.56, e); return k <= 0 ? -0.09 : (o.base + o.amp * (skyRing(a, o.R || 3, o.seed, 4) - 0.35) + o.trees * Math.pow(skyN(Math.cos(a) * 140 + o.seed, Math.sin(a) * 140), 2)) * k - 0.02 * (1 - k); };
  const R = (a, b) => [{shape: 'coast', base: 0.05, amp: 0.12, R: 2.2, seed: 13, col: a, trees: 0}, {shape: 'coast', base: 0.03, amp: 0.06, R: 3.5, seed: 33, col: b, trees: 0.005}];
  const D = SKY_KINDS;
  D.coast = Object.assign({}, D.day, {zen: [52, 110, 184], mid: [126, 172, 212], hor: [212, 224, 230], sunAz: 1.2, sunT: 0.9, cloud: Object.assign({}, D.day.cloud, {cover: 0.4, size: 1700, h: 1300, seed: 31}), ranges: R([142, 164, 176], [86, 110, 104])});
  D.coastMorn = Object.assign({}, D.morning, {hor: [232, 218, 200], sunAz: -1.5, cloud: Object.assign({}, D.morning.cloud, {seed: 32}), ranges: R([186, 184, 190], [112, 120, 124])});
  D.coastEve = Object.assign({}, D.sunset, {sunAz: 1.72, sunT: 0.1, cloud: Object.assign({}, D.sunset.cloud, {cover: 0.38, seed: 33}), ranges: R([146, 96, 118], [76, 56, 80])});
  D.coastNight = Object.assign({}, D.night, {sunAz: 1.45, moonAz: 1.45, sunT: 0.42, cloud: Object.assign({}, D.night.cloud, {seed: 34}), ranges: R([22, 28, 46], [10, 13, 24])});
}
const coastSky = tod => ({morning: 'coastMorn', evening: 'coastEve', night: 'coastNight'})[tod] || 'coast';
// The bridge's deck: ground tiles of its own (glBakeTileGen's `deck`), so the road's paint, the shadows and the skid marks
// all lie on it as they do on the ground
function coastDeck(gl, L, flags) {
  const B = coastData().br, n = Math.ceil(B.L / 32), hl = (B.L + 6) / n / 2;   // (3 m onto the land at each end)
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2);   // (it wins where it meets the road on the ground)
  for (let k = 0; k < n; k++) {
    const a = (k * 2 + 1) * hl - 3, x = B.x + B.dx * a, y = B.y + B.dy * a, d = Math.hypot(x - CAMX, y - CAMY), id = 'deck' + k;
    if (d > glFar() + 40) continue;
    let t = GLT.tiles.get(id);
    if (!t) { t = glBakeTile((x - GLT_T / 2) / GLT_T, (y - GLT_T / 2) / GLT_T, flags, {x, y, dx: B.dx, dy: B.dy, hl, hw: COAST_BR.hw, z: B.z}); GLT.tiles.set(id, t); }
    t.used = GLT.frame;
    gl.bindBuffer(gl.ARRAY_BUFFER, t.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, GLT.ib);
    gl.vertexAttribPointer(L.pos, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(L.nrm, 3, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(L.uv, 2, gl.FLOAT, false, 32, 24);
    gl.uniform2f(L.to, Math.floor(t.x0 / 192) * 192, Math.floor(t.y0 / 192) * 192);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, GLT.det); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t.aux2); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t.aux); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.drawElements(gl.TRIANGLES, GLT_G * GLT_G * 6, gl.UNSIGNED_SHORT, 0);
  }
  gl.disable(gl.POLYGON_OFFSET_FILL);
}
