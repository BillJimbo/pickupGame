/* ---------- shadows from the sun (WebGL) ---------- */
// Real shadows, on the WebGL renderer: every frame the scene is drawn once more as the sun sees it, into a depth texture
// (a shadow map: for each texel, how far from the sun the first thing it meets is). Then the ground, the scenery, the box
// cars and the smooth bodies each ask, for every pixel they draw, whether something lies between that point and the sun.
// It is the same test a ray traced toward the sun makes, answered from the map: trees, houses, stands, cars and hills all
// cast onto each other and onto the ground, and a car's shadow moves with it.
// Settings > Shadows (SETTINGS.shadows, read by shadowQ): Off; Low (a 1024 map over 80 m round the camera, one smoothed
// lookup a pixel: for slow machines); High (2048, 140 m, a smoothed 2x2 kernel; the default); Ultra (4096, 190 m, and
// percentage-closer soft shadows: it finds how far the shadow's caster is above the point and widens the edge with it,
// as the sun's real width does, so a shadow is sharp where a post meets the ground and soft under a tree's crown).
// Where it applies: the sun must be up and clear (no rain, night, or the night maps); morning and evening are fainter.
// Wiring: shadowSetup (from glTerrain) fixes the sun's frame for the frame, so the ground drops its baked tree-shadow
// discs inside the map (160); shadowPass (from glsRender, once the cars are recorded) draws the depth map; the first
// slice of glsRender lays the ground's shadows over the ground picture (shadowOverlay: a dark, see-through copy of the
// ground tiles, which also shades the marks painted on the ground); the scenery's shader (220) and the smooth bodies'
// (203) darken their own sunlit faces. Classic draws none.
// The sun's place (2026-12-20): with the story's clock running, it rises in the east-northeast at 5:45, crosses the south
// at 52 degrees up at half past noon and sets in the west-northwest at 19:15 (the world's x is east and y south, so an
// azimuth of 0 is east, pi/2 south). Elsewhere it stands where it always has (SUN_DIR_DAY, or the title's low sunset).
// dir: toward the sun, for shadows; shade: the same bearing but never lower than the old day sun, for the ground's and
// bodies' shading, since the time of day's grade already darkens the morning and evening; az, t: the sky's disc and glow.
const SUN_RISE = 5.75, SUN_SET = 19.25, SUN_TOP = 0.9;
const SUN = {live: false, az: SUN_AZ, t: 0.62, maz: SUN_AZ, mt: 0.33, saz: SUN_AZ, el: 0.95, dir: SUN_DIR_DAY, shade: SUN_DIR_DAY, d3: [0, 0, 1], s3: [0, 0, 1]};
function sunUpdate() {
  SUN.live = !SHOWCASE && typeof SM3 !== 'undefined' && SM3.on && !!S.todMix && !isNightMap();
  if (!SUN.live) {
    const D = SHOWCASE && SHOW.sky === 'sunset' ? SUN_DIR_SUNSET : isCoastMap() ? SUN_DIR_COAST : SUN_DIR_DAY;
    Object.assign(SUN, {saz: SUN_AZ, el: Math.asin(D[2]), dir: D, shade: D});
    return;
  }
  const hr = seaHour(s3Hour()), f = (hr - SUN_RISE) / (SUN_SET - SUN_RISE);
  const az = -0.45 + f * (Math.PI + 0.9), el = f > 0 && f < 1 ? seaSun().top * Math.sin(Math.PI * f) : -0.1;
  const es = Math.max(el, 0.95), ce = Math.cos(el), cs = Math.cos(es);
  SUN.az = az; SUN.saz = az; SUN.el = el; SUN.t = clamp(Math.tan(el), -0.2, 1.45);
  SUN.d3[0] = ce * Math.cos(az); SUN.d3[1] = ce * Math.sin(az); SUN.d3[2] = Math.sin(el); SUN.dir = SUN.d3;
  // The moon, taken as full, so it runs opposite the sun: up in the east-northeast at 6:45 pm, high in the south a little
  // before 1 am, down in the west-northwest at 6:45 am, on the same kind of arc
  const hm = hr < 12 ? hr + 24 : hr, fm = (hm - 18.75) / 12;
  SUN.maz = -0.45 + fm * (Math.PI + 0.9);
  SUN.mt = clamp(Math.tan(fm > 0 && fm < 1 ? 0.85 * Math.sin(Math.PI * fm) : -0.1), -0.2, 1.45);
  SUN.s3[0] = cs * Math.cos(az); SUN.s3[1] = cs * Math.sin(az); SUN.s3[2] = Math.sin(es); SUN.shade = SUN.s3;
}
const SHADOW_Q = {
  low: {size: 1024, R: 40, q: 1, ground: false},
  high: {size: 2048, R: 70, q: 2, ground: true},
  ultra: {size: 4096, R: 95, q: 3, ground: true}
};
const SH_D = 250;   // half the depth range of the sun's box, m
const SH_TAN = 0.016;   // how fast a shadow's edge widens with the caster's height (Ultra): the sun's width and some haze
const GSH = {gl: null, ok: null, on: false, k: 0, q: 'off', size: 0, R: 40, Ry: 40, reach: 40, tex: null, fbo: null, prog: null, loc: null, over: null, oloc: null,
  sd: [0, 0, 1], sx: [1, 0, 0], sy: [0, 1, 0], sc: [0, 0, 0], pend: false, hp: false, deriv: false};
const shadowQ = () => SETTINGS.renderer === 'classic' ? 'off' : (SETTINGS.shadows || (LOWG() ? 'low' : 'high'));
// How strong the sun's shadows are now: none in rain, at night or on the night maps; fainter low in the sky
const SH_TOD = {day: 1, morning: 0.7, evening: 0.5, night: 0};
function shadowStrength() {
  if (SHOWCASE) return SHOW.sky === 'sunset' ? 0.55 : 1;
  const sunny = wxSun();   // (none under rain clouds)
  if (!sunny || isNightMap() || isFreewayMap()) return 0;
  const M = todMixNow();
  const k = M ? SH_TOD[M.k1] + (SH_TOD[M.k2] - SH_TOD[M.k1]) * M.w : SH_TOD[todNow()];
  return (k || 0) * sunny * (snowing() ? 0.85 : 1) * (SUN.live ? smooth01(0.03, 0.14, SUN.dir[2]) : 1);   // (fading out as the sun nears the horizon)
}
// The functions every receiving shader includes (fragment side). ls: the point in the sun's box, [-1, 1] each way;
// n: the surface's normal (world), ndl: how squarely it faces the sun
const SHADOW_GLSL = `
uniform sampler2D uShM; uniform vec4 uShT; uniform vec2 uShS; uniform float uShK; uniform float uShN;
uniform vec3 uFX; uniform vec3 uFY; uniform vec3 uFZ;
float shCmp(vec2 uv, float z) { return step(z, texture2D(uShM, uv).r); }
// four texels compared and blended by where the point falls between them: a smooth edge one texel wide
float shBil(vec2 uv, float z) {
  vec2 p = uv * uShT.y - 0.5, f = fract(p), b = (floor(p) + 0.5) * uShT.x;
  return mix(mix(shCmp(b, z), shCmp(b + vec2(uShT.x, 0.0), z), f.x), mix(shCmp(b + vec2(0.0, uShT.x), z), shCmp(b + uShT.xx, z), f.x), f.y);
}
// Ultra: look round the point for what blocks the sun, and widen the edge by how far above the point it is
float shSoft(vec2 uv, float z) {
  float rot = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832;
  float sum = 0.0, cnt = 0.0;
  for (int i = 0; i < 12; i++) {
    float fi = float(i), a = fi * 2.39996 + rot, r = sqrt((fi + 0.5) / 12.0) * uShS.y;
    float d = texture2D(uShM, uv + vec2(cos(a), sin(a)) * r).r;
    if (d < z) { sum += d; cnt += 1.0; }
  }
  if (cnt < 0.5) return 1.0;
  float rad = clamp((z - sum / cnt) * uShS.x, uShT.x * 0.8, uShS.y);
  float v = 0.0;
  for (int i = 0; i < 12; i++) {
    float fi = float(i), a = fi * 2.39996 + rot, r = sqrt((fi + 0.5) / 12.0) * rad;
    v += shBil(uv + vec2(cos(a), sin(a)) * r, z);
  }
  return v / 12.0;
}
float shadowVis(vec3 ls, vec3 n, float ndl) {
  if (uShK <= 0.0 || ndl <= 0.0) return 1.0;
  float tn = min(4.0, sqrt(max(0.0, 1.0 - ndl * ndl)) / max(ndl, 0.05));
  ls += vec3(dot(n, uFX), dot(n, uFY), dot(n, uFZ)) * uShN * (1.0 + 0.5 * tn);   // (lifted off its own surface a little)
  float e = max(abs(ls.x), abs(ls.y));
  if (e > 0.985 || ls.z > 0.999) return 1.0;
  vec3 p = ls * 0.5 + 0.5;
  float z = p.z - uShT.w * (1.0 + tn), v;
  if (uShT.z < 1.5) v = shBil(p.xy, z);
  else if (uShT.z < 2.5) { float o = uShT.x * 0.85; v = 0.25 * (shBil(p.xy + vec2(-o, -o), z) + shBil(p.xy + vec2(o, -o), z) + shBil(p.xy + vec2(-o, o), z) + shBil(p.xy + vec2(o, o), z)); }
  else v = shSoft(p.xy, z);
  return mix(v, 1.0, smoothstep(0.8, 0.98, e));   // (fading out toward the map's edge)
}`;
// The sun's box for this frame: its axes (sx, sy across the sun's rays, sd toward the sun) and its center, a little
// ahead of the camera, snapped to whole texels so the shadows' edges do not crawl as the camera moves
function shadowSetup() {
  GSH.on = false;
  const gl = GLT.gl;
  if (GSH.gl !== gl) Object.assign(GSH, {gl, ok: null, tex: null, fbo: null, prog: null, over: null, size: 0});
  const q = shadowQ();
  GSH.q = q;
  if (q === 'off' || GLS.fail || !shadowInit()) return;
  const k = shadowStrength();
  if (k <= 0.01) return;
  const P = SHADOW_Q[q];
  if (!shadowMap(Math.min(P.size, GSH.max))) return;
  // Toward the sun (never lower than 7 degrees here: the strength has faded out by then)
  let SD = SUN.dir;
  if (SD[2] < 0.12) { const hh = Math.hypot(SD[0], SD[1]) || 1, k = Math.sqrt(1 - 0.0144) / hh; SD = [SD[0] * k, SD[1] * k, 0.12]; }
  const h = Math.hypot(SD[0], SD[1]) || 1;
  const sx = [-SD[1] / h, SD[0] / h, 0], sy = [SD[1] * sx[2] - SD[2] * sx[1], SD[2] * sx[0] - SD[0] * sx[2], SD[0] * sx[1] - SD[1] * sx[0]];
  // Across the rays along the sun's bearing the ground is foreshortened by the sun's height, so the box is that much
  // narrower that way (plus room for tall casters): a low sun's long shadows keep their detail
  const R = P.R, Ry = Math.min(R, R * SD[2] + 15 * h), ahead = R * 0.5, c = [CAMX + Math.cos(CAMYAW) * ahead, CAMY + Math.sin(CAMYAW) * ahead, CAMZ - 2];
  const tx = 2 * R / GSH.size, ty = 2 * Ry / GSH.size, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const a = Math.round(dot(c, sx) / tx) * tx, b = Math.round(dot(c, sy) / ty) * ty, d = dot(c, SD);
  GSH.Ry = Ry; GSH.reach = Math.max(R, Ry / Math.max(SD[2], 0.12));
  for (let i = 0; i < 3; i++) GSH.sc[i] = sx[i] * a + sy[i] * b + SD[i] * d;
  Object.assign(GSH, {on: true, k, R, sd: SD, sx, sy, ground: P.ground, qn: P.q, pend: true});
}
// The programs: the depth-only one the casters are drawn with, and the ground's shadow layer
function shadowInit() {
  if (GSH.ok !== null) return GSH.ok;
  const gl = GSH.gl;
  try {
    if (!gl.getExtension('WEBGL_depth_texture')) throw new Error('no depth textures');
    if (!(gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0)) throw new Error('no highp');
    GSH.deriv = !!gl.getExtension('OES_standard_derivatives');
    GSH.max = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE), gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const link = (vs, fs, attrs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
    const LS = 'uniform vec3 uSC; uniform vec3 uSX; uniform vec3 uSY; uniform vec3 uSZ;\n';
    GSH.prog = link(`attribute vec3 aPos; ${LS}
      void main() { vec3 q = aPos - uSC; gl_Position = vec4(dot(q, uSX), dot(q, uSY), dot(q, uSZ), 1.0); }`,
      'precision mediump float; void main() { gl_FragColor = vec4(1.0); }', ['aPos']);
    // The ground's shadow layer: the ground's own mesh and camera (the same sums as its shader, so the depths match),
    // black and see-through by how much sunlight the point loses
    GSH.over = link(`attribute vec3 aPos; attribute vec3 aNrm; ${LS}
      uniform vec3 uCam; uniform vec2 uCS; uniform float uF; uniform vec2 uCtr; uniform vec2 uSize; uniform vec2 uRoll; ${TILT_GLSL}
      varying vec3 vL; varying vec3 vN;
      void main() {
        float dx = aPos.x - uCam.x, dy = aPos.y - uCam.y;
        float f = dx * uCS.x + dy * uCS.y, r = dy * uCS.x - dx * uCS.y, u = aPos.z - uCam.z; tilt(f, u);
        float near = 0.5, far = 2000.0;
        gl_Position = vec4((2.0 * uCtr.x / uSize.x - 1.0) * f + 2.0 * uF * (r * uRoll.x + u * uRoll.y) / uSize.x,
                           (1.0 - 2.0 * uCtr.y / uSize.y) * f + 2.0 * uF * (u * uRoll.x - r * uRoll.y) / uSize.y,
                           (f * (far + near) - 2.0 * far * near) / (far - near), f);
        vec3 q = aPos - uSC; vL = vec3(dot(q, uSX), dot(q, uSY), dot(q, uSZ)); vN = aNrm;
      }`, `precision highp float; ${SHADOW_GLSL}
      uniform vec3 uSun; uniform vec3 uSunL; varying vec3 vL; varying vec3 vN;
      void main() {
        vec3 n = normalize(vN); float ndl = dot(n, uSun), nl = max(0.0, dot(n, uSunL));
        if (ndl <= 0.0 || nl <= 0.0) discard;
        float lost = (1.0 - shadowVis(vL, n, ndl)) * uShK * 0.6 * nl / (0.45 + 0.6 * nl);   // (the ground's own sun term: 0.45 + 0.6 ndl)
        if (lost < 0.004) discard;
        gl_FragColor = vec4(vec3(0.015, 0.03, 0.065) * lost, lost);   // (a touch of the sky's blue in the shade)
      }`, ['aPos', 'aNrm']);
    const U = (p, n) => gl.getUniformLocation(p, n);
    GSH.loc = {sc: U(GSH.prog, 'uSC'), sx: U(GSH.prog, 'uSX'), sy: U(GSH.prog, 'uSY'), sz: U(GSH.prog, 'uSZ')};
    GSH.oloc = {};
    for (const n of ['uSC', 'uSX', 'uSY', 'uSZ', 'uCam', 'uCS', 'uF', 'uCtr', 'uSize', 'uRoll', 'uSun', 'uSunL']) GSH.oloc[n] = U(GSH.over, n);
    GSH.oloc.f = shadowLocs(gl, GSH.over);
    GSH.ok = true;
  } catch (e) { console.warn('Shadows unavailable:', e.message || e); GSH.ok = false; }
  return GSH.ok;
}
// The depth texture the sun's view goes into, remade when the size changes
function shadowMap(size) {
  const gl = GSH.gl;
  if (GSH.size === size && GSH.fbo) return true;
  if (GSH.tex) { gl.deleteTexture(GSH.tex); gl.deleteFramebuffer(GSH.fbo); if (GSH.rb) gl.deleteRenderbuffer(GSH.rb); GSH.rb = null; }
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {   // (some chips want a color buffer beside it)
    GSH.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, GSH.rb);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA4, size, size);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, GSH.rb);
  }
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (!ok) { console.warn('Shadows unavailable: the shadow map cannot be drawn into'); GSH.ok = false; return false; }
  Object.assign(GSH, {tex, fbo, size});
  return true;
}
// The uniforms SHADOW_GLSL reads, for any program that includes it
function shadowLocs(gl, p) {
  const o = {};
  for (const n of ['uShM', 'uShT', 'uShS', 'uShK', 'uShN', 'uFX', 'uFY', 'uFZ']) o[n] = gl.getUniformLocation(p, n);
  return o;
}
// Set them (the program in use); strength 0 when shadows are off this frame, so the shaders skip the work
function shadowUniforms(gl, f) {
  if (!f) return;
  if (!GSH.on) { gl.uniform1f(f.uShK, 0); return; }
  const R = GSH.R, Ry = GSH.Ry, D = SH_D, sx = GSH.sx, sy = GSH.sy, sd = GSH.sd, tex = 2 * R / GSH.size;
  gl.uniform1i(f.uShM, 5);
  gl.uniform4f(f.uShT, 1 / GSH.size, GSH.size, GSH.qn, 0.04 / (2 * D));   // (texel, size, quality, a 4 cm depth bias)
  gl.uniform2f(f.uShS, 2 * D * SH_TAN / (2 * R), Math.min(0.5 / (2 * R), 14 / GSH.size));   // (edge widening per unit of depth; the search radius)
  gl.uniform1f(f.uShK, GSH.k); gl.uniform1f(f.uShN, tex * 1.5);
  gl.uniform3f(f.uFX, sx[0] / R, sx[1] / R, sx[2] / R); gl.uniform3f(f.uFY, sy[0] / Ry, sy[1] / Ry, sy[2] / Ry);
  gl.uniform3f(f.uFZ, -sd[0] / D, -sd[1] / D, -sd[2] / D);
}
// The vertex side: the sun's box as four vectors (center, and the axes scaled to [-1, 1])
function shadowBox(gl, sc, sx, sy, sz) {
  const R = GSH.R, D = SH_D;
  gl.uniform3f(sc, GSH.sc[0], GSH.sc[1], GSH.sc[2]);
  gl.uniform3f(sx, GSH.sx[0] / R, GSH.sx[1] / R, GSH.sx[2] / R);
  gl.uniform3f(sy, GSH.sy[0] / GSH.Ry, GSH.sy[1] / GSH.Ry, GSH.sy[2] / GSH.Ry);
  gl.uniform3f(sz, -GSH.sd[0] / D, -GSH.sd[1] / D, -GSH.sd[2] / D);
}
// Is a chunk or tile at (x, y), reaching r, near enough to the sun's box to matter?
const shNear = (x, y, r) => Math.hypot(x - GSH.sc[0], y - GSH.sc[1]) < GSH.reach * 1.45 + r;
// Draw the sun's view: every caster's depth (the scenery's solid faces, the cars, the smooth bodies, and the ground on
// High and Ultra, so hills shade what lies behind them)
function shadowPass() {
  if (!GSH.on) return;
  const gl = GSH.gl, L = GSH.loc;
  gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);   // (never read the map while drawing it)
  gl.bindFramebuffer(gl.FRAMEBUFFER, GSH.fbo);
  gl.viewport(0, 0, GSH.size, GSH.size);
  gl.colorMask(false, false, false, false); gl.depthMask(true);
  gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.2, 2.5);
  gl.useProgram(GSH.prog);
  shadowBox(gl, L.sc, L.sx, L.sy, L.sz);
  gl.enableVertexAttribArray(0);
  for (const ch of GLS.chunks) {
    if (!shNear(ch.x, ch.y, 128)) continue;
    for (const p of ch.parts) {
      if (!p.nO) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, p.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.ib);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
      gl.drawElements(gl.TRIANGLES, p.nO, gl.UNSIGNED_SHORT, 0);
    }
  }
  if (GLC.n) { gl.bindBuffer(gl.ARRAY_BUFFER, GLC.vbo); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.drawArrays(gl.TRIANGLES, 0, GLC.n); }
  if (GSH.ground) {
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, GLT.ib);
    for (const t of GLT.tiles.values()) {
      if (!shNear(t.x0 + GLT_T / 2, t.y0 + GLT_T / 2, GLT_T)) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, t.vb); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
      gl.drawElements(gl.TRIANGLES, GLT_G * GLT_G * 6, gl.UNSIGNED_SHORT, 0);
    }
  }
  if (SMG.n && CELG.ok) smoothDraw(-1, 1e12, {c: 1, s: 0, cx: 0, cy: 0, w: 1, h: 1, roll: 0}, true);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.colorMask(true, true, true, true);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, GLT.cv.width, GLT.cv.height);
  gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, GSH.tex); gl.activeTexture(gl.TEXTURE0);
}
// The ground's shadows, laid over the ground picture (into the cleared GL canvas, before a slice's scenery; the ground's
// depth is still in the buffer, so only the visible ground gets them)
function shadowOverlay() {
  GSH.pend = false;
  if (!GSH.on) return;
  const gl = GSH.gl, O = GSH.oloc, c = Math.cos(CAMYAW), s = Math.sin(CAMYAW);
  gl.useProgram(GSH.over);
  shadowBox(gl, O.uSC, O.uSX, O.uSY, O.uSZ);
  shadowUniforms(gl, O.f);
  tiltGL(gl, GSH.over); gl.uniform3f(O.uCam, CAMX, CAMY, CAMZ); gl.uniform2f(O.uCS, c, s); gl.uniform1f(O.uF, F);
  gl.uniform2f(O.uCtr, VW / 2, HOR); gl.uniform2f(O.uSize, VW, VH); gl.uniform2f(O.uRoll, Math.cos(VIEW_ROLL), Math.sin(VIEW_ROLL));
  gl.uniform3f(O.uSun, GSH.sd[0], GSH.sd[1], GSH.sd[2]); gl.uniform3f(O.uSunL, SUN.shade[0], SUN.shade[1], SUN.shade[2]);
  gl.depthMask(false); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, GLT.ib);
  for (const t of GLT.tiles.values()) {
    if (!shNear(t.x0 + GLT_T / 2, t.y0 + GLT_T / 2, GLT_T)) continue;
    gl.bindBuffer(gl.ARRAY_BUFFER, t.vb);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
    gl.drawElements(gl.TRIANGLES, GLT_G * GLT_G * 6, gl.UNSIGNED_SHORT, 0);
  }
  gl.depthMask(true);
  gl.useProgram(GLS.prog);
}
// The ground pass's part (160): whether to drop the baked tree-shadow discs, and where the shadow map lies
function shadowGround(gl, L) {
  gl.uniform1f(L.shOn, GSH.on ? 1 : 0);
  if (GSH.on) { gl.uniform3f(L.shC, GSH.sc[0], GSH.sc[1], GSH.sc[2]); gl.uniform3f(L.shX, GSH.sx[0] / GSH.R, GSH.sx[1] / GSH.R, GSH.sx[2] / GSH.R); gl.uniform3f(L.shY, GSH.sy[0] / GSH.Ry, GSH.sy[1] / GSH.Ry, GSH.sy[2] / GSH.Ry); }
}
