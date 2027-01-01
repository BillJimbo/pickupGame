/* ---------- Smooth cabins on the graphics chip ---------- */
// Lights and draws the cabins built by 243 and 244. Each pixel is lit by what a real cabin is lit by: the sky through the
// windows (so the dash is bright at the glass and the footwells are dark), the sun's own beam through whichever window
// it falls (traced from the point toward the sun: patches of light move over the seats and dash as the car turns, and
// the trees' shadows run through them), and reflections of the windows in anything shiny. Materials (SC_K, 243) add
// their grain: pebbled vinyl, woven cloth, carpet, wood, brushed metal, stitching.
// Drawn in two layers: the car's body beyond the glass and the cabin, copied over the world; then the live dials and
// screens in 2D (the flat cab's own); then the wheel, shifter and brake lever on top, so the rim passes in front of the
// dials. All of it turns with your head (mouse look, 409).
const SCG = {gl: null, ok: null, prog: null, loc: null, cars: new Map(), fail: new Set(), cur: null, key: ''};
function scInit() {
  const gl = GLT.gl;
  if (SCG.gl !== gl) { SCG.gl = gl; SCG.ok = null; SCG.cars.clear(); SCG.cur = null; SCG.key = ''; }
  if (SCG.ok !== null) return SCG.ok;
  try {
    if (!SMG.uint) throw new Error('no 32-bit indices');
    if (!(gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0)) throw new Error('no highp');
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const VS = `
      invariant gl_Position;
      attribute vec3 aP; attribute vec3 aN; attribute vec4 aC; attribute vec4 aX; attribute vec2 aT;
      uniform vec3 uCam; uniform vec2 uCS; uniform float uF; uniform vec2 uCtr; uniform vec2 uSize; uniform vec3 uPiv; uniform mat3 uRot; uniform vec3 uOff; ${TILT_GLSL}
      varying vec3 vP; varying vec3 vN; varying vec3 vL; varying vec3 vM; varying vec4 vC; varying vec4 vX; varying vec2 vT;
      void main() {
        vec3 p = uPiv + uRot * (aP - uPiv) + uOff;
        vP = p; vN = uRot * aN; vL = aP; vM = aN; vC = aC; vX = aX; vT = aT;
        float dx = p.x - uCam.x, dy = p.y - uCam.y, f = dx * uCS.x + dy * uCS.y, r = dy * uCS.x - dx * uCS.y, u = p.z - uCam.z; tilt(f, u);
        gl_Position = vec4((2.0 * uCtr.x / uSize.x - 1.0) * f + 2.0 * uF * r / uSize.x, (1.0 - 2.0 * uCtr.y / uSize.y) * f + 2.0 * uF * u / uSize.y, (f * 80.03 - 4.8) / 79.97, f);
      }`;
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `
      ${LOWG() ? '#define LITE' : ''}
      precision highp float;
      varying vec3 vP; varying vec3 vN; varying vec3 vL; varying vec3 vM; varying vec4 vC; varying vec4 vX; varying vec2 vT;
      uniform vec3 uCam; uniform float uF; uniform vec3 uSun; uniform float uSunS; uniform vec3 uTod; uniform vec3 uSky; uniform float uFine; uniform vec4 uGlow;
      uniform vec4 uA; uniform vec4 uB; uniform vec4 uD; uniform vec4 uE; uniform vec4 uH; uniform vec4 uS;
      // uA: ws, belt, rf (the header), top; uB: hw, lean, B pillar u, rear glass foot u; uD: rear glass head u, rear glass half width, rear sill z, open; uE: dash face u, dash top z, seat back u, seat top z
      // uH: a hole in the roof (u0, u1, v0, v1); uS: the driver's side v, seat half width, truck, T-bar
      uniform vec3 uFC;
      ${SHADOW_GLSL}
      float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float no(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + 1.0), f.x), f.y); }
      float bx(float x, float a, float b, float s) { return smoothstep(a - s, a + s, x) * (1.0 - smoothstep(b - s, b + s, x)); }
      // How open the way out is from p along d: 1 through glass or an open top, 0 at the roof, a door or a pillar; s softens the edges
      float outv(vec3 p, vec3 d, float s) {
        float ws = uA.x, belt = uA.y, rf = uA.z, top = uA.w, hw = uB.x, H = max(top - belt, 0.1), o = 0.0;
        // blocked first by the dash ahead, or by a front seat's back
        if (d.x > 0.02 && p.x < uE.x) { float zz = p.z + d.z * (uE.x - p.x) / d.x; o = smoothstep(uE.y - s, uE.y + s, zz); if (o <= 0.0) return 0.0; } else o = 1.0;
        // under the dash: the only way out is back below its bottom edge
        if (p.x > uE.x + 0.05 && p.z < uE.y - 0.14) { if (d.x > -0.02) return 0.0; o *= 1.0 - smoothstep(uE.y - 0.4 - s, uE.y - 0.4 + s, p.z + d.z * (uE.x - p.x) / d.x); if (o <= 0.0) return 0.0; }
        if (d.x < -0.02 && p.x > uE.z + 0.1) { vec3 q = p + d * ((uE.z - p.x) / d.x); o *= 1.0 - bx(abs(abs(q.y) - uS.x), -uS.y, uS.y, s) * (1.0 - smoothstep(uE.w - s, uE.w + s, q.z)); }
        float tw = 1e5, tb = 1e5, ts = 1e5, tr = 1e5;
        vec2 nw = vec2(H, ws - rf); float k = dot(nw, d.xz); if (k > 1e-4) tw = (dot(nw, vec2(ws, belt)) - dot(nw, p.xz)) / k;
        vec2 nb = vec2(-max(top - uD.z, 0.1), uD.x - uB.w); k = dot(nb, d.xz); if (k > 1e-4) tb = (dot(nb, vec2(uB.w, uD.z)) - dot(nb, p.xz)) / k;
        if (abs(d.y) > 1e-4) ts = (sign(d.y) * (hw - uB.y * 0.5) - p.y) / d.y;
        if (d.z > 1e-4) tr = (top + 0.01 - p.z) / d.z;
        tw = max(tw, 0.0); tb = max(tb, 0.0); ts = max(ts, 0.0); tr = max(tr, 0.0);
        float t = min(min(tw, tb), min(ts, tr)); vec3 q = p + d * t;
        float a, lo = smoothstep(belt - s, belt + s + 0.01, q.z);
        if (uD.w > 0.5) return o * (t == tr ? 1.0 : lo * (1.0 - 0.8 * bx(q.x, uA.z - 0.03, uA.z + 0.04, s) * step(t, tw) * step(tw, t)));
        if (t == tr) { a = bx(q.x, uH.x, uH.y, s) * bx(q.y, uH.z, uH.w, s); if (uS.w > 0.5) a *= 1.0 - bx(q.y, -0.06, 0.06, s); }
        else if (t == tw) a = lo * (1.0 - smoothstep(top - 0.03 - s, top - 0.03 + s, q.z)) * (1.0 - smoothstep(-0.05 - s, -0.05 + s, abs(q.y) - hw + uB.y * (q.z - belt) / H));
        else if (t == tb) a = smoothstep(uD.z - s, uD.z + s, q.z) * (1.0 - smoothstep(top - 0.04 - s, top - 0.04 + s, q.z)) * (1.0 - smoothstep(uD.y - s, uD.y + s, abs(q.y)));
        else {
          float fz = (q.z - belt) / H, front = mix(ws, rf, fz) - 0.05, back = mix(uB.w, uD.x, fz) + 0.16;
          a = lo * (1.0 - smoothstep(top - 0.05 - s, top - 0.05 + s, q.z)) * bx(q.x, uS.z > 0.5 ? uB.z : back, front, s) * (1.0 - bx(q.x, uB.z - 0.045, uB.z + 0.055, s));
        }
        return o * a;
      }
      void main() {
        float kd = floor(vC.a * 255.0 + 0.5);
        vec3 V = uCam - vP; float dist = length(V); V /= dist;
        vec3 N = normalize(vN); if (dot(N, V) < 0.0) N = -N;
        float px = dist / uF / clamp(dot(N, V), 0.22, 1.0);   // (how much of the cabin one pixel covers here, m)
        if (kd == 7.0) { gl_FragColor = vec4(vC.rgb, 1.0); return; }
        #define IS(k) (kd == k)
        vec3 alb = vC.rgb * vC.rgb * 0.94 + 0.0045; float ks = 0.035, gl = 14.0, rf = 0.0, soft = 0.3, fr = 0.05; vec2 b = vec2(0.0);
        // where a pattern lies: across the car's frame along the face it is on
        vec3 aN = abs(vM); vec2 q = aN.z > aN.x && aN.z > aN.y ? vL.xy : aN.y > aN.x ? vL.xz : vL.yz;
        #define FADE(w) (uFine * (1.0 - smoothstep((w) * 0.22, (w) * 0.75, px)))
        if (IS(0.0) || IS(8.0)) { float f = FADE(0.0022); if (f > 0.0) { b = f * 0.32 * (vec2(no(q * 950.0), no(q * 950.0 + 37.0)) - 0.5); alb *= 1.0 + f * 0.25 * (no(q * 950.0 + 11.0) - 0.5); } if (IS(8.0)) { ks = 0.012; gl = 6.0; fr = 0.02; } }
        else if (IS(1.0)) {   // pebbled leather or vinyl, softly shiny
          float f = FADE(0.0045); ks = 0.05; gl = 16.0; fr = 0.09; soft = 0.24;
          if (f > 0.0) { float a = no(q * 420.0), c = no(q * 420.0 + vec2(0.7, 0.0)), e = no(q * 420.0 + vec2(0.0, 0.7)); b = f * 0.2 * vec2(a - c, a - e); alb *= 1.0 - f * 0.13 * (1.0 - smoothstep(0.15, 0.55, a)); }
          alb *= 0.93 + 0.14 * no(q * 9.0);
        }
        else if (IS(2.0) || IS(18.0) || IS(19.0) || IS(10.0) || IS(13.0)) {   // cloth: a weave, a little fuzz of light at its edge
          ks = 0.0; fr = 0.0; float f = FADE(0.0032), n = no(q * 26.0);
          if (IS(18.0)) { vec2 g = fract(vT / 0.11), s = step(0.62, g); float l = step(0.94, fract(g.x + 0.3)) + step(0.94, fract(g.y + 0.3)); alb = mix(alb, alb * 0.25, 0.5 * (s.x + s.y)); alb = mix(alb, vec3(0.42, 0.05, 0.05), 0.75 * min(l, 1.0)); }
          if (IS(19.0)) { float g = fract(vT.x / 0.052); alb = mix(alb, alb * 0.38, step(0.6, g)); alb = mix(alb, sqrt(alb) * 0.8, step(0.25, g) * step(g, 0.31)); }
          if (IS(10.0) || IS(13.0)) alb *= 1.0 + f * 0.3 * (no(q * 1500.0) - 0.5);
          else { vec2 w = q * 1963.0; float wv = sin(w.x) * sin(w.y); alb *= 1.0 + f * 0.5 * wv; }
          alb *= 0.94 + 0.12 * n; float e = 1.0 - max(dot(N, V), 0.0); alb += (0.10 + alb) * 0.22 * e * e * e;
        }
        else if (IS(3.0)) { ks = 0.0; fr = 0.0; float f = FADE(0.004); alb *= 0.86 + 0.28 * no(q * 60.0); alb *= 1.0 + f * 1.1 * (no(q * 800.0) - 0.5); }
        else if (IS(4.0)) { ks = 0.9; gl = 90.0; rf = 0.78; soft = 0.06; alb *= 0.35; }
        else if (IS(14.0)) { ks = 0.35; gl = 26.0; rf = 0.3; soft = 0.2; float f = FADE(0.002); alb *= 0.62 * (1.0 + f * 0.4 * (no(vec2(q.x * 60.0, q.y * 1500.0)) - 0.5)); }
        else if (IS(5.0)) { ks = 0.35; gl = 60.0; fr = 0.4; soft = 0.08; rf = 0.05; }
        else if (IS(9.0)) { float g = no(vec2(q.x * 14.0 + 3.0 * no(q * 6.0), q.y * 160.0)) * 0.6 + no(vec2(q.x * 50.0, q.y * 620.0)) * 0.4 * uFine + 0.2 * (1.0 - uFine); alb *= 0.55 + 0.9 * g; ks = 0.3; gl = 70.0; fr = 0.35; soft = 0.1; rf = 0.03; }
        else if (IS(12.0)) { ks = 0.4; gl = 90.0; fr = 0.5; soft = 0.08; rf = 0.03; }
        else if (IS(15.0)) { vec2 g = fract(q / 0.005) - 0.5; float f = FADE(0.009); alb = mix(alb * 1.6, mix(vec3(0.002), alb * 3.2, smoothstep(0.07, 0.13, dot(g, g))), f); }
        else if (IS(17.0)) { float f = FADE(0.01), g = fract((q.x + q.y) / 0.0075); alb = mix(alb * 0.7, alb * step(g, 0.68) * 1.15, f); ks = 0.0; }
        else if (IS(20.0)) { ks = 0.05; gl = 18.0; fr = 0.08; vec2 g = fract(vT / 0.0085) - 0.5; float f = FADE(0.013); alb *= mix(0.9, mix(0.12, 1.0, smoothstep(0.018, 0.034, dot(g, g))), f); }
        else if (IS(21.0)) { ks = 0.02; fr = 0.0; float f = FADE(0.004); alb *= 1.0 + f * 0.6 * sin(q.x * 1800.0 + q.y * 2400.0); }
        vec3 T1 = normalize(cross(N, abs(N.z) < 0.9 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0))), T2 = cross(N, T1);
        N = normalize(N + T1 * b.x + T2 * b.y);
        float nv = max(dot(N, V), 0.0), ao = vX.x;
        // the sky through the windows: each a patch of light at its middle
        float ws = uA.x, belt = uA.y, zc = 0.5 * (belt + uA.w), am = 0.0, w; vec3 e, cn;
        #define WIN(c, ar) e = (c) - vP; w = dot(e, e); am += (ar) * max(0.0, dot(N, e) / sqrt(w) * 0.62 + 0.38) / (w + 0.35);
        WIN(vec3(0.5 * (ws + uA.z), 0.0, zc), 0.52) WIN(vec3(0.5 * (uB.z + ws) - 0.1, uB.x, zc), 0.25) WIN(vec3(0.5 * (uB.z + ws) - 0.1, -uB.x, zc), 0.25) WIN(vec3(uB.w, 0.0, zc), 0.3)
        if (uD.w > 0.5) am += 0.55 * (0.5 + 0.5 * N.z); else if (uH.y > uH.x) { WIN(vec3(0.5 * (uH.x + uH.y), 0.0, uA.w), 0.7 * (uH.y - uH.x)) }
        am = 0.29 + am;
        am *= mix(0.55, 1.0, smoothstep(uA.y - 0.75, uA.y - 0.05, vP.z)) * ao * (0.35 + 0.65 * ao);
        vec3 L = am * uSky;
        // the sun itself
        float dif = dot(N, uSun), sv = 0.0;
        if (uSunS > 0.01 && dif > 0.0 && !IS(6.0) && !IS(16.0)) {
          sv = outv(vP + N * 0.004, uSun, 0.008) * smoothstep(0.25, 0.7, ao);
          #ifndef LITE
          if (sv > 0.003 && uShK > 0.0) { vec3 z = vP + uSun * 1.2 - uFC; sv *= shadowVis(vec3(dot(z, uFX), dot(z, uFY), dot(z, uFZ)), uSun, 1.0); }
          #endif
          sv *= uSunS;
        }
        L += vec3(1.95, 1.8, 1.55) * max(dif, 0.0) * sv;
        L *= uTod * uTod;
        // the dials' own light at night
        vec3 g = uGlow.xyz - vP; float gd = dot(g, g); L += uGlow.w * vec3(0.55, 0.75, 1.0) * (0.35 + 0.65 * max(0.0, dot(N, g) / sqrt(gd))) * 0.02 / (gd + 0.05) * ao;
        vec3 R = reflect(-V, N); float F5 = pow(1.0 - nv, 5.0);
        if (IS(11.0)) {   // a mirror: the sky and the road behind
          float h = smoothstep(-0.02, 0.05, R.z); vec3 c = mix(vec3(0.2, 0.2, 0.19), mix(vec3(0.62, 0.72, 0.8), vec3(0.4, 0.56, 0.76), clamp(R.z * 2.0, 0.0, 1.0)), h) * mix(0.16, 1.0, outv(vP, R, 0.02));
          gl_FragColor = vec4(c * uTod, 1.0); return;
        }
        float rk = clamp(rf + (fr) * F5 * 2.2 + ks * 0.12, 0.0, 0.92);
        vec3 refl = vec3(0.0);
        if (rk > 0.012 && !IS(6.0) && !IS(16.0)) {
          
          #ifdef LITE
          float o = smoothstep(-0.05, 0.25, R.z) * 0.6 * ao;   // (Low graphics: a guess at what the shine sees)
          #else
          float o = outv(vP + N * 0.01, R, soft);
          #endif
           vec3 sky = mix(vec3(0.5, 0.55, 0.58), vec3(0.42, 0.58, 0.8), clamp(R.z * 1.5, 0.0, 1.0)); if (R.z < 0.03) sky = mix(sky, vec3(0.1, 0.1, 0.095), smoothstep(0.03, -0.12, R.z));
          refl = mix(vec3(0.018, 0.018, 0.02) * (0.6 + R.z * 0.8 + 0.6), sky, o) * uTod * uTod * (0.4 + 0.6 * ao);
        }
        float sp = sv > 0.0 ? pow(max(dot(R, uSun), 0.0), gl) * sv * ks * 6.0 : 0.0;
        if (IS(6.0) || IS(16.0)) {
          float a = vX.y; vec3 c = vC.rgb * uTod; float ln = 0.0;
          if (IS(16.0)) { ln = (1.0 - smoothstep(0.0012, 0.0012 + px, abs(fract(vT.y / 0.034) - 0.5) * 0.034)) * 0.55 * min(1.0, 0.0016 / px + 0.25); c = mix(c, vec3(0.16, 0.07, 0.03) * uTod, ln); a = max(a, ln); }
          float gz = 0.03 + 0.4 * F5; c = c * a * (1.0 - gz) + vec3(0.30, 0.33, 0.35) * uTod * gz * 0.6; a = a + gz * 0.25 * (1.0 - a);
          gl_FragColor = vec4(c, a); return;
        }
        vec3 col = alb * L * (1.0 - rk) + refl * rk + sp * vec3(1.0, 0.94, 0.84) * uTod;
        col = col / (1.0 + 0.32 * max(col.r, max(col.g, col.b)));   // (the highlights roll off instead of clipping)
        col = sqrt(max(col, 0.0) * 1.12);
        gl_FragColor = vec4(col + (h2(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
      }`));
    ['aP', 'aN', 'aC', 'aX', 'aT'].forEach((n, i) => gl.bindAttribLocation(prog, i, n));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    const L = SCG.loc = {};
    for (const k of ['uCam', 'uCS', 'uF', 'uCtr', 'uSize', 'uPiv', 'uRot', 'uOff', 'uSun', 'uSunS', 'uTod', 'uSky', 'uFine', 'uGlow', 'uA', 'uB', 'uD', 'uE', 'uH', 'uS', 'uFC']) L[k] = gl.getUniformLocation(prog, k);
    L.sh = shadowLocs(gl, prog);
    // the depth-only pass: the same points with next to no work per pixel, so the shader above only runs on what is seen
    const pre = gl.createProgram();
    gl.attachShader(pre, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pre, sh(gl.FRAGMENT_SHADER, 'precision mediump float; void main() { gl_FragColor = vec4(0.0); }'));
    gl.bindAttribLocation(pre, 0, 'aP'); gl.linkProgram(pre);
    if (!gl.getProgramParameter(pre, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pre));
    const Q = SCG.preLoc = {}; for (const k of ['uCam', 'uCS', 'uF', 'uCtr', 'uSize', 'uPiv', 'uRot', 'uOff']) Q[k] = gl.getUniformLocation(pre, k);
    SCG.pre = pre; SCG.prog = prog; SCG.ok = true;
  } catch (e) { console.warn('Smooth cabins unavailable:', e.message); SCG.ok = false; }
  return SCG.ok;
}
// Is this car's cabin drawn smooth? (Car models: Realistic, a 3D cockpit, the WebGL renderer working, a car with a cabin)
function cabGLOn() {
  if (!CABS_READY || SHOWCASE || SETTINGS.models !== 'real' || SETTINGS.cockpit === '2d') return false;
  const ix = CFG.ix; if (ix && (ix.bike || ix.horse || ix.boom)) return false;
  return !SCG.fail.has(CFG.body) && glsOn() && smInit() && scInit() && !!scGeo(CFG.body);
}
// This car's cabin on the chip, built the first time you sit in it (the last few cars' are kept)
function scCabin() {
  const body = CFG.body, car = CARS[body], paint = CFG.paint || car.paint || (car.cab3d && car.cab3d.paint) || '#888888', auto = !!(CFG.auto || CFG.dct || CFG.cvt || CFG.electric);
  const key = body + paint + SETTINGS.quality + LOWG() + auto + !!CFG.dct + !!CFG.autoClutch + isColumnShift() + (CFG.glass || '');
  if (SCG.key === key) return SCG.cur;
  let g = SCG.cars.get(key);
  if (!g) {
    const gl = GLT.gl;
    try {
      const tint = CFG.glass ? {'#0c1116': 0.4, '#070a0d': 0.62, '#030405': 0.78, '#123f9e': 0.06, '#8a5c12': 0.3}[CFG.glass] || 0.5 : 0;
      const b = scBuild(body, paint, {noClutch: auto || !!CFG.autoClutch, auto, dct: !!CFG.dct, column: isColumnShift(), tint});
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, b.mesh.verts, gl.STATIC_DRAW);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, b.mesh.idx, gl.STATIC_DRAW);
      g = {vb, ib, K: b.K, r: b.ranges, n: b.mesh.n, tris: b.mesh.idx.length / 3};
    } catch (e) { console.warn('Smooth cabin failed, drawn flat:', body, e); SCG.fail.add(body); return null; }
    if (SCG.cars.size >= 5) { const [k0, v0] = SCG.cars.entries().next().value; gl.deleteBuffer(v0.vb); gl.deleteBuffer(v0.ib); SCG.cars.delete(k0); }
    SCG.cars.set(key, g);
  }
  SCG.key = key; SCG.cur = g;
  return g;
}
// How dark it is in here: the time of day, the night maps' street light, a tunnel
const SC_TOD = [1, 1, 1];
function scLight() {
  const o = SC_TOD, mul = todMulNow();
  for (let i = 0; i < 3; i++) o[i] = mul ? Math.min(1, mul[i] / 255 + 0.07) : 1;
  const k = isNightMap() ? (nightCover(S.x, S.y) === 2 ? 0.2 : 0.35) : NIGHT_WORLD && NIGHT_TUNNEL ? 0.45 : 1;
  if (isNightMap()) { o[0] = k; o[1] = k * 0.95; o[2] = k * 1.1; } else if (k < 1) for (let i = 0; i < 3; i++) o[i] *= k;
  const cl = wxCloud(); if (cl) for (let i = 0; i < 3; i++) o[i] *= 1 - 0.12 * cl;
  return o;
}
const SC_ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const scRy = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, scRx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, scRz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
function drawSmoothCab() {
  const C = scCabin();
  if (!C) { if (CFG.body === 'pickup') drawPickupInterior3D(); else drawCab3D(); return; }
  const gl = GLT.gl, L = SCG.loc, K = C.K, G = K.G, S2 = K.S, E = eyePos(), H0 = VH * G.hor, full = SETTINGS.quality === 'full', tod = scLight(), car = CARS[CFG.body];
  const lc = LOOK.on ? LOOK.c : 1, ls = LOOK.on ? LOOK.s : 0, hy = H0 + LOOK.dy, lp = LOOK.on ? LOOK.p : 0;
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const c = Math.cos(S.h), s = Math.sin(S.h);
  // the car's own body beyond the glass, everything inside the cabin and its glass cut away
  if (smoothCapable(CFG.body)) {
    const B = CELG.loc, Lx = Math.cos(SUN.saz) * 0.68, Ly = Math.sin(SUN.saz) * 0.68;
    gl.useProgram(CELG.prog);
    tiltGL(gl, CELG.prog, lp); gl.uniform3f(B.uCam, E.u, E.v, E.z); gl.uniform2f(B.uCS, lc, ls); gl.uniform1f(B.uF, F); gl.uniform2f(B.uCtr, VW / 2, hy); gl.uniform2f(B.uSize, VW, VH); gl.uniform2f(B.uRoll, 1, 0);
    gl.uniform2f(B.uNF, 0.03, 80); gl.uniform3f(B.uO, 0, 0, 0); gl.uniform3f(B.uFx, 1, 0, 0); gl.uniform3f(B.uRx, 0, 1, 0); gl.uniform3f(B.uUx, 0, 0, 1); gl.uniform1f(B.uPt, 0); gl.uniform1f(B.uShP, 0); gl.uniform1f(B.sh.uShK, 0);
    gl.uniform3f(B.uSun, Lx * c + Ly * s, -Lx * s + Ly * c, 0.73); gl.uniform1f(B.uAlpha, 1); gl.uniform1f(B.uTr, CFG.r);
    gl.uniform3fv(B.uNight, tod); gl.uniform1f(B.uSunK, 1); gl.uniform2f(B.uAmb, 0.46, 0.16);
    gl.uniform3f(B.uClip, 2, G.ws, G.hw + 0.015); gl.uniform3f(B.uClip2, S2.rear === 'sleeper' ? G.rt - 0.85 : K.back, G.belt, G.rf);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
    smoothCabBody(CFG.body, CFG.paint || car.paint, popEase(S.pop || 0));
    gl.uniform3f(B.uClip, 0, 0, 0); gl.uniform2f(B.uNF, 0.5, 2000);
  }
  // a cracked windshield: over the hood, under the mirror and pillars (so what is drawn so far is copied over first)
  const st = playerDentState();
  if ((st && st.glass[0] > 0.03) || cabDirty()) { glBlit(); cabCracks(E, H0, G.ws, G.belt + 0.03, G.rf, G.top, G.hw); cabDirt(E, H0, G.ws, G.belt + 0.03, G.rf, G.top, G.hw); gl.clear(gl.COLOR_BUFFER_BIT); }   // (and dirt round its edges: 193)
  // the cabin
  gl.useProgram(SCG.prog);
  tiltGL(gl, SCG.prog, lp); gl.uniform3f(L.uCam, E.u, E.v, E.z); gl.uniform2f(L.uCS, lc, ls); gl.uniform1f(L.uF, F); gl.uniform2f(L.uCtr, VW / 2, hy); gl.uniform2f(L.uSize, VW, VH);
  // the sun and its shadow map, turned into the car's own frame (which pitches and leans with the body)
  const P = rigidPlane(CFG.body), d = SUN.dir, loc = v => [v[0] * P.fx + v[1] * P.fy + v[2] * P.fz, v[0] * P.rx + v[1] * P.ry + v[2] * P.rz, v[0] * P.ux + v[1] * P.uy + v[2] * P.uz];
  gl.uniform3fv(L.uSun, loc(d)); gl.uniform1f(L.uSunS, shadowStrength());
  shadowUniforms(gl, L.sh);
  if (GSH.on) {
    const ax = (v, k) => loc([v[0] / k, v[1] / k, v[2] / k]);
    gl.uniform3fv(L.sh.uFX, ax(GSH.sx, GSH.R)); gl.uniform3fv(L.sh.uFY, ax(GSH.sy, GSH.Ry)); gl.uniform3fv(L.sh.uFZ, ax(GSH.sd, -SH_D));
    gl.uniform3fv(L.uFC, loc([GSH.sc[0] - P.ox - GOX, GSH.sc[1] - P.oy - GOY, GSH.sc[2] - P.oz]));
  }
  gl.uniform3fv(L.uTod, tod); gl.uniform1f(L.uFine, full && !LOWG() ? 1 : 0);
  const overcast = (S.wx ? wxCloud() > 0.99 : S.rain) || shadowStrength() < 0.05 ? 1.12 : S.wx ? 1 + 0.12 * (1 - wxSun()) : 1; gl.uniform3f(L.uSky, 0.97 * overcast, overcast, 1.05 * overcast);
  const dark = tod[1] < 0.62 && !CFG.horse ? clamp((0.62 - tod[1]) / 0.35, 0, 1) : 0; gl.uniform4f(L.uGlow, G.ws - 0.56, E.v, G.D + 0.05, S.engineOn || S.lightsOn ? dark : 0);
  gl.uniform4f(L.uA, G.ws, G.belt, G.rf, G.top); gl.uniform4f(L.uB, G.hw, G.lean, K.ub, K.truck ? G.rt : G.rb); gl.uniform4f(L.uD, G.rt, K.truck ? G.hw - 0.27 : G.hw - 0.14, G.belt + (K.truck ? 0.05 : 0.01), G.open ? 1 : 0);
  gl.uniform4f(L.uE, K.face - 0.01, G.belt + 0.03, E.u - 0.22, G.sz + 0.58);
  const hT = G.hwAt(G.top) - 0.12, top = S2.roof === 'ttop' || S2.roof === 'targa' ? null : K.hole; gl.uniform4f(L.uH, top ? top[0] : 0, top ? top[1] : -9, top ? top[2] : 0, top ? top[3] : 0); void hT;
  gl.uniform4f(L.uS, Math.abs(E.v), K.sw / 2, K.truck ? 1 : 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, C.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, C.ib);
  for (let i = 0; i < 5; i++) gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 40, 24); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 40, 28); gl.vertexAttribPointer(4, 2, gl.FLOAT, false, 40, 32);
  const turn = (piv, rot, off) => { gl.uniform3fv(L.uPiv, piv || [0, 0, 0]); gl.uniformMatrix3fv(L.uRot, false, colMajor(rot || SC_ID)); gl.uniform3fv(L.uOff, off || [0, 0, 0]); };
  const part = name => { const r = C.r[name]; if (r && r[1]) gl.drawElements(gl.TRIANGLES, r[1], gl.UNSIGNED_INT, r[0] * 4); };
  const still = () => { part('cabin'); part('fix'); if (CFG.turbo || CFG.sc) part('boost'); };
  gl.disable(gl.BLEND);
  const Q = SCG.preLoc; gl.useProgram(SCG.pre); gl.colorMask(false, false, false, false);
  tiltGL(gl, SCG.pre, lp); gl.uniform3f(Q.uCam, E.u, E.v, E.z); gl.uniform2f(Q.uCS, lc, ls); gl.uniform1f(Q.uF, F); gl.uniform2f(Q.uCtr, VW / 2, hy); gl.uniform2f(Q.uSize, VW, VH);
  gl.uniform3f(Q.uPiv, 0, 0, 0); gl.uniform3f(Q.uOff, 0, 0, 0); gl.uniformMatrix3fv(Q.uRot, false, SC_ID);
  still(); gl.colorMask(true, true, true, true); gl.useProgram(SCG.prog);
  turn(); still(); gl.enable(gl.BLEND);
  gl.depthMask(false); part('glass'); gl.depthMask(true);
  glBlit();
  // the instruments, crisp, in their places
  scInstruments(K, E, H0, full);
  // the wheel, the shifter and the brake lever, over them
  gl.clear(gl.COLOR_BUFFER_BIT);   // (the cabin's depth stays: whatever stands in front still hides them)
  gl.useProgram(SCG.prog);
  const W = K.celMesh ? K.celW : K.W; if (W) { turn(W.C, axisRot(W.n, S.swA || 0)); part('wheel'); }
  const mv = K.mv || {}, lv = mv.lever, [dx, dy] = scGate(), seq = !!CFG.sequential;
  if (lv) {
    let R = null, H = null;
    if (lv.col) { const q = columnLeverPos(); R = mat3mul(scRz(-q.pull * 0.12), scRx(q.up * 0.14)); }
    else if (lv.acol) R = scRx(-dy / 38 * 0.2);
    else if (lv.dash) R = scRy(-dy / 38 * 0.35);
    else if (lv.auto) R = scRy(-dy * lv.auto);
    else { const fa = seq ? 0 : -dy / 30 * lv.fa, sa = seq ? 0 : -dx / 35 * lv.sa; R = mat3mul(scRy(fa), scRx(sa)); H = mat3mul(scRy(fa * 0.45), scRx(sa * 0.45)); }
    if (H) { turn(lv.p, H); part('boot'); }
    turn(lv.p, R); part('lever');
  }
  if (mv.brake) {
    const b = mv.brake, on = !!(S.handOn || S.handPull) !== !!b.inv ? 1 : 0; K.hb = (K.hb || 0) + (on - (K.hb || 0)) * 0.25;
    turn(b.p, b.up ? scRy(-b.up * K.hb) : null, b.out ? [-b.out * K.hb, 0, 0] : null); part('brake');
  }
  turn();
  for (let i = 0; i < 5; i++) gl.disableVertexAttribArray(i);
  gl.disable(gl.BLEND);
  glBlit();
  if (mv.buttons) scButtons(K, E, H0);
}
// The 2D instruments on the smooth dash: the dials of the car's kind, its screens and small gauges, the pedal readout, a boost gauge
function scInstruments(K, E, H0, full) {
  const G = K.G, ix = K.ix, bu = K.bu, D = K.dialD || G.D, dv = E.v - SWAY.v - (SWAY.vb || 0), hw = G.hw;
  if (LOOK.on && LOOK.c < -0.35) return;   // (looking back)
  cabFlat(E, H0, bu - 0.006, dv, D + 0.055, () => {
    if (ix.style) { cabDialsStyled({E, H0, ix, bu, D, driverV: dv, full}); return; }
    const mid = cabPoint(E, H0, bu - 0.006, dv, D + 0.055);
    if (mid) { if (ix.digital) cabDigital(ix.digital, mid); else gcDraw(mid.x, mid.y, 0.145 * mid.k); }   // (240, 232)
  }, 0.36, 0.16);
  ckWidgets(K, E, H0, full);
  const pu = K.face - 0.012 + (K.wrap ? K.wrap(hw - 0.12) : 0), pz = G.belt - 0.09;
  cabFlat(E, H0, pu, -hw + 0.125, pz, () => { const a = cabPoint(E, H0, pu, -hw + 0.055, pz + 0.05), b = cabPoint(E, H0, pu, -hw + 0.195, pz - 0.055); if (a && b) dashPedals(a.x, a.y, b.x - a.x, b.y - a.y, 'rgba(16,16,18,0.82)'); }, 0.1, 0.09);
  if (CFG.turbo || CFG.sc) cabFlat(E, H0, G.ws - 0.08, -hw + 0.13, G.belt + 0.1, () => { const p = cabPoint(E, H0, G.ws - 0.08, -hw + 0.13, G.belt + 0.1); if (p) pillarBoost(p.x, p.y, 0.028 * p.k); }, 0.07, 0.07);
  if (ix.screen && K.S.radio !== 'big' && (CFG.turbo || CFG.sc)) cabFlat(E, H0, K.face - 0.03, 0.01, G.belt + 0.085, () => {   // the R34's display on top of the dash
    const a = cabPoint(E, H0, K.face - 0.03, -0.08, G.belt + 0.13), b = cabPoint(E, H0, K.face - 0.03, 0.1, G.belt + 0.04); if (!a || !b) return;
    rrect(a.x - 3, a.y - 3, b.x - a.x + 6, b.y - a.y + 6, 4, '#17181b'); rrect(a.x, a.y, b.x - a.x, b.y - a.y, 3, '#0b0d10'); ctx.fillStyle = '#7fd4ff'; ctx.font = `${Math.round((b.y - a.y) * 0.3)}px "IBM Plex Mono", monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BOOST ' + (boostNow() * CFG.boostPsi).toFixed(1), (a.x + b.x) / 2, (a.y + b.y) / 2);
  }, 0.12, 0.08);
}
// The EV1's push buttons: the lit one is the gear
function scButtons(K, E, H0) {
  const g = S.gear;
  ['P', 'R', 'N', 'D'].forEach((t, i) => { const p = cabPoint(E, H0, E.u + 0.22 - i * 0.045, 0, K.conTop + 0.01); if (!p) return; const on = (t === 'R' && g === -1) || (t === 'N' && g === 0) || (t === 'D' && g > 0);
    rrect(p.x - 0.018 * p.k, p.y - 0.011 * p.k, 0.036 * p.k, 0.022 * p.k, 0.004 * p.k, on ? '#5fe0c8' : '#2a2a2e'); ctx.fillStyle = on ? '#06201b' : '#c8c8c2'; ctx.font = `${Math.max(6, Math.round(0.015 * p.k))}px "Barlow Condensed", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, p.x, p.y); });
}
// The page sizes itself, and so asks for the cockpit's eye, while the script is still loading: until this line has run the
// answer is the flat cab. (var, so that asking before then gives undefined rather than an error)
var CABS_READY = true;
TILT_READY = true;   // (100's tiltOK, for the same reason)
