/* ---------- Lit windows on the graphics chip ---------- */
// Every lit window in the towns and in Midnight City is one rectangle a few centimeters proud of the glass, drawn after the
// time of day's grade against the world's depth, so trees, cars and other buildings hide it as they should. (They used to be
// flat rectangles painted over the finished picture: they shone through trees, and came and went a column at a time.)
// What is behind the glass is worked out in the shader for each pixel: the line of sight goes on into a box the size of a
// room and lands on its back wall, a side wall, the floor or the ceiling with its lamp. So one rectangle shows a room with
// depth, which shifts as you drive past. Kinds: 0 an office, 1 a home, 2 a shop, 3 a shop's light on the sidewalk.
// Far off, where a room would only be noise, it fades to its own average color.
const WGL = {prog: null, bad: false, loc: null, ib: null, key: null, chunks: [], sm: null};
const WGL_FLOATS = 14, WGL_MAX = 16000;   // floats a corner; windows to a mesh (16-bit indices)
function wglInit() {
  if (WGL.prog || WGL.bad) return !WGL.bad;
  const gl = GLT.gl; if (!gl) return false;
  try {
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0 ? 'highp' : 'mediump', p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, `
      attribute vec3 aPos; attribute vec3 aCol; attribute vec4 aUV; attribute vec2 aT; attribute vec2 aK;   // aUV: where on the pane, and its size, m; aT: along the wall; aK: kind + a number of its own, reach
      uniform vec3 uCam; uniform vec2 uCS; uniform float uF; uniform vec2 uCtr; uniform vec2 uSize; uniform vec2 uRoll; ${TILT_GLSL}
      varying vec3 vC; varying vec4 vU; varying vec3 vV; varying vec2 vK;
      void main() {
        vec3 q = aPos - uCam;
        float f = q.x * uCS.x + q.y * uCS.y, r = q.y * uCS.x - q.x * uCS.y, u = q.z, near = 0.5, far = 2000.0; tilt(f, u);   // (the same camera and depth as the scenery's)
        gl_Position = vec4((2.0 * uCtr.x / uSize.x - 1.0) * f + 2.0 * uF * (r * uRoll.x + u * uRoll.y) / uSize.x,
                           (1.0 - 2.0 * uCtr.y / uSize.y) * f + 2.0 * uF * (u * uRoll.x - r * uRoll.y) / uSize.y,
                           (f * (far + near) - 2.0 * far * near) / (far - near), f);
        vC = aCol; vU = aUV; vV = vec3(dot(q.xy, aT), q.z, q.y * aT.x - q.x * aT.y);
        vK = vec2(aK.x, 1.0 - smoothstep(0.8, 1.0, length(q.xy) / aK.y));
      }`));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `
      precision ${hp} float; uniform float uF;
      varying vec3 vC; varying vec4 vU; varying vec3 vV; varying vec2 vK;
      float h1(float n) { return fract(sin(n * 91.345 + 4.1) * 4375.85); }
      float h2(vec2 q) { return fract(sin(dot(q, vec2(12.99, 78.23))) * 4375.85); }
      // a bar of half width w at x = 0, its edge softened over a pixel; thinner than a pixel it goes faint, not jagged
      float bar(float x, float w, float px) { return clamp((w - abs(x)) / px + 0.5, 0.0, 1.0) * min(1.0, 2.0 * w / px); }
      void main() {
        if (vK.y <= 0.0) discard;
        float kind = floor(vK.x + 0.001), s = fract(vK.x) * 97.0, W = vU.z, H = vU.w;
        vec2 u = vU.xy;
        if (kind > 2.5) {   // light through a shopfront onto the sidewalk: u.y is how far out
          float a = smoothstep(0.0, 1.6, u.x) * smoothstep(0.0, 1.6, W - u.x) * (1.0 - smoothstep(0.0, H, u.y));
          gl_FragColor = vec4(vC * a * 0.30 * vK.y, 0.0); return;
        }
        vec3 V = vec3(vV.xy, max(abs(vV.z), 1e-3));
        float L = length(V), pv = L / uF, face = V.z / L, pu = pv / max(face, 0.06);   // (a pixel's size on the pane, up and along)
        vec3 d = vec3(clamp(V.xy / V.z, -30.0, 30.0), 1.0);
        float shop = step(1.5, kind), home = step(0.5, kind) * (1.0 - shop);
        // the room: a little wider than its window, floor below the sill, ceiling above the top
        float m = shop > 0.5 ? 0.1 : 0.5 + 0.5 * h1(s), D = shop > 0.5 ? 6.0 : 3.0 + 2.5 * h1(s + 1.0), fl = shop > 0.5 ? -0.3 : -0.85, ce = H + (shop > 0.5 ? 0.25 : 0.4);
        float tu = (d.x > 0.0 ? W + m - u.x : -m - u.x) / (abs(d.x) < 1e-4 ? 1e-4 : d.x), tv = (d.y > 0.0 ? ce - u.y : fl - u.y) / (abs(d.y) < 1e-4 ? 1e-4 : d.y);
        float t = min(min(abs(tu), abs(tv)), D);
        vec3 p = vec3(u + d.xy * t, t);
        vec3 wall = mix(vec3(0.86, 0.83, 0.78), 0.55 + 0.45 * vec3(h1(s + 2.0), h1(s + 3.0), h1(s + 4.0)), home * 0.6), c;
        vec3 o = p - vec3(shop > 0.5 ? floor(p.x / 3.0) * 3.0 + 1.5 : W * 0.5, ce - 0.3, shop > 0.5 ? 2.5 : D * 0.5);
        float li = 1.15 / (1.0 + 0.2 * dot(o, o));   // (how much of the lamp's light reaches it)
        if (t >= D) {
          c = wall * (shop > 0.5 ? 0.8 : 1.0);
          if (shop > 0.5) {   // shelves of goods along the back
            vec2 g = vec2(p.x / 0.42, (p.y - fl) / 0.55), k = floor(g), e = fract(g);
            if (k.y < 4.0) c = e.y < 0.12 ? vec3(0.5) : e.y < 0.35 + 0.6 * h2(k) && e.x > 0.1 ? mix(vec3(0.3 + 0.4 * h2(k + 1.3)), vec3(h2(k + 3.1), h2(k + 5.7), h2(k + 9.2)), 0.45) : vec3(0.3);
          } else {   // a picture, or a door
            float x = W * (0.2 + 0.6 * h1(s + 5.0));
            if (h1(s + 6.0) < 0.55 && abs(p.x - x) < 0.42 && abs(p.y - H * 0.55) < 0.3) c *= 0.35 + 0.5 * vec3(h1(s + 7.0), h1(s + 8.0), h1(s + 9.0));
          }
        } else if (abs(tv) < abs(tu)) {
          if (d.y > 0.0) {   // the ceiling, with its lamps
            c = vec3(0.8);
            vec2 g = shop > 0.5 ? abs(fract(p.xz / vec2(1.5, 1.7)) - 0.5) * vec2(1.5, 1.7) : abs(p.xz - vec2(W * 0.5, D * 0.42));
            float on = home > 0.5 ? 1.0 - smoothstep(0.16, 0.3, length(g)) : (1.0 - smoothstep(0.42, 0.5, g.x)) * (1.0 - smoothstep(0.1, 0.17, g.y));
            c = mix(c * li, vec3(2.0), on); li = 1.0;
          } else c = home > 0.5 ? vec3(0.42, 0.3, 0.2) : vec3(0.34, 0.35, 0.37);
        } else c = wall * 0.78;
        c *= 0.18 + li;
        // what stands in the room, a little way in: a desk and a screen, a couch back, a plant; in a shop, things on show
        vec2 q = u + d.xy * (shop > 0.5 ? 0.8 : 1.3);
        if (t > (shop > 0.5 ? 0.8 : 1.3)) {
          if (shop > 0.5) {
            float k = floor(q.x / 1.15), x = (fract(q.x / 1.15) - 0.5) * 1.15, r = h1(k + s);
            float top = 0.35 + 0.95 * h1(k + s + 1.7), wd = r < 0.3 ? 0.0 : r < 0.65 ? 0.17 + 0.05 * sin(q.y * 7.0) : 0.4;
            if (q.y < top && abs(x) < wd) c = mix(vec3(0.12 + 0.55 * h1(k + s + 5.0)), vec3(h1(k + s + 2.0), h1(k + s + 3.0), h1(k + s + 4.0)), 0.35) * (0.62 + 0.25 * q.y) * (1.0 - 0.9 * abs(x));
          } else {
            float x0 = W * h1(s + 10.0), r = h1(s + 11.0), base = r < 0.75 ? 0.1 + 0.12 * h1(s + 12.0) : -1.0;
            if (q.y < base) c *= 0.2;
            if (r < 0.5 && home < 0.5 && abs(q.x - x0) < 0.3 && q.y > base + 0.05 && q.y < base + 0.42) c = vec3(0.16, 0.2, 0.26);
            if (r > 0.6 && length((q - vec2(x0, base + 0.38)) * vec2(1.0, 0.7)) < 0.24 + 0.07 * sin(q.x * 23.0) * cos(q.y * 19.0)) c *= vec3(0.12, 0.2, 0.1);
          }
        }
        // too far to make a room out: its average
        float lod = smoothstep(0.05, 0.22, max(pv, pu * 0.35));
        c = mix(c, vec3(shop > 0.5 ? 0.62 : 0.6), lod);
        // on the glass itself: blinds part of the way down, or curtains at the sides, lit through from behind
        float b = h1(s + 13.0);
        if (home > 0.5) {
          float cw = W * (0.12 + 0.2 * h1(s + 14.0)), e = min(u.x, W - u.x), fold = 0.8 + 0.2 * sin(u.x * 38.0) * (1.0 - lod);
          vec3 cl = mix(vec3(0.8, 0.72, 0.6), 0.4 + 0.5 * vec3(h1(s + 15.0), h1(s + 16.0), h1(s + 17.0)), 0.5);
          if (b < 0.75) c = mix(c, cl * 0.52 * fold, clamp((cw - e) / pu + 0.5, 0.0, 1.0));
          else c = cl * 0.6 * fold;   // (drawn right across)
        } else if (shop < 0.5 && b < 0.42) {
          float dn = H * (b < 0.1 ? 1.0 : 0.2 + 0.55 * h1(s + 18.0)), st = 0.5 + 0.5 * sin(u.y * 78.0);
          vec3 cl = vec3(0.5, 0.49, 0.45) * (1.0 - 0.45 * st * (1.0 - smoothstep(0.01, 0.035, pv)));
          c = mix(c, cl, clamp((u.y - (H - dn)) / pv + 0.5, 0.0, 1.0));
        }
        // the frame and its bars
        float fr = max(bar(min(u.x, W - u.x), shop > 0.5 ? 0.09 : 0.06, pu), bar(min(u.y, H - u.y), shop > 0.5 ? 0.09 : 0.06, pv));
        float n = floor(W / (shop > 0.5 ? 2.3 : 1.15) + 0.5);
        if (n > 1.5) { float g = W / n, x = (fract(u.x / g + 0.5) - 0.5) * g; if (u.x > g * 0.5 && u.x < W - g * 0.5) fr = max(fr, bar(x, shop > 0.5 ? 0.05 : 0.035, pu)); }
        if (home > 0.5) fr = max(fr, max(bar(u.y - H * 0.5, 0.03, pv), n < 1.5 ? bar(u.x - W * 0.5, 0.03, pu) : 0.0));
        if (shop > 0.5) fr = max(fr, bar(u.y - (H - 0.55), 0.04, pv));
        c *= 1.0 - 0.94 * fr;
        // from the side the glass gives back the street more than it shows the room
        c *= mix(1.0, 0.45, pow(1.0 - face, 4.0));
        c *= vC * (shop > 0.5 ? 1.2 : 0.8 + 0.75 * h1(s + 19.0));
        c = c * 1.12 / (1.0 + 0.12 * c);
        gl_FragColor = vec4(c, 1.0) * vK.y;
      }`));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const A = n => gl.getAttribLocation(p, n), U = n => gl.getUniformLocation(p, n), ix = new Uint16Array(WGL_MAX * 6);
    for (let i = 0; i < WGL_MAX; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    WGL.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, WGL.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    WGL.loc = {a: [[A('aPos'), 3], [A('aCol'), 3], [A('aUV'), 4], [A('aT'), 2], [A('aK'), 2]], cam: U('uCam'), cs: U('uCS'), F: U('uF'), ctr: U('uCtr'), size: U('uSize'), roll: U('uRoll')};
    WGL.prog = p;
  } catch (e) { WGL.bad = true; console.warn('window shader', e); }
  return !WGL.bad;
}
// One lit window into v: along its foot from a to b ([x, y, z], z up from the sea), h tall. Its own number, for what is in it,
// comes from where it stands, so it is the same room every time
function wglPane(v, a, b, h, kind, c, reach) {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / w, ty = (b[1] - a[1]) / w, n = Math.sin(a[0] * 12.99 + a[1] * 78.23 + a[2] * 37.72) * 43758.5, k = kind + 0.01 + 0.97 * (n - Math.floor(n));
  for (const [p, u, z] of [[a, 0, 0], [b, w, 0], [b, w, h], [a, 0, h]]) v.push(p[0] + GOX, p[1] + GOY, p[2] + z, c[0] / 255, c[1] / 255, c[2] / 255, u, z, w, h, tx, ty, k, reach);
}
// A shop's light on the sidewalk: from its foot a-b out along (nx, ny)
function wglSpill(v, a, b, nx, ny, out, c, reach) {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, P = (p, o) => { const x = p[0] + nx * o, y = p[1] + ny * o; return [x, y, elev(x, y) + 0.05]; };
  for (const [p, u, o] of [[P(a, 0.05), 0, 0], [P(b, 0.05), w, 0], [P(b, out), w, out], [P(a, out), 0, out]]) v.push(p[0] + GOX, p[1] + GOY, p[2], c[0] / 255, c[1] / 255, c[2] / 255, u, o, w, out, 1, 0, 3.01, reach);
}
function wglUpload(x, y, v, reach) {   // onto the chip, in as many meshes as it takes
  const gl = GLT.gl, parts = [], step = WGL_MAX * 4 * WGL_FLOATS;
  for (let i = 0; i < v.length; i += step) { const q = new Float32Array(v.slice(i, i + step)), vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, q, gl.STATIC_DRAW); parts.push({vb, n: q.length / WGL_FLOATS / 4 * 6}); }
  return {x, y, reach, parts};
}
function wglFree(c) { if (c && GLT.gl) for (const p of c.parts) GLT.gl.deleteBuffer(p.vb); }
// The chunks in view into the canvas, over whatever is in it, against the world's depth. Returns how many windows were sent
function wglDraw(list) {
  const gl = GLT.gl, L = WGL.loc, c = Math.cos(CAMYAW), s = Math.sin(CAMYAW); let n = 0;
  for (const q of list) {
    if (!q) continue;
    const dx = q.x - CAMX, dy = q.y - CAMY; if (dx * c + dy * s < -100 || Math.hypot(dx, dy) > q.reach + 100) continue;
    if (!n) {
      gl.useProgram(WGL.prog);
      tiltGL(gl, WGL.prog); gl.uniform3f(L.cam, CAMX, CAMY, CAMZ); gl.uniform2f(L.cs, c, s); gl.uniform1f(L.F, F); gl.uniform2f(L.ctr, VW / 2, HOR); gl.uniform2f(L.size, VW, VH); gl.uniform2f(L.roll, Math.cos(VIEW_ROLL), Math.sin(VIEW_ROLL));
      for (const [a] of L.a) gl.enableVertexAttribArray(a);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -6);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, WGL.ib);
    }
    for (const p of q.parts) {
      gl.bindBuffer(gl.ARRAY_BUFFER, p.vb); let o = 0; for (const [a, k] of L.a) { gl.vertexAttribPointer(a, k, gl.FLOAT, false, WGL_FLOATS * 4, o); o += k * 4; }
      gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0); n += p.n / 6;
    }
  }
  if (n) { for (const [a] of L.a) gl.disableVertexAttribArray(a); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND); }
  return n;
}
// What glows, from the canvas onto the picture, k strong, and a soft bloom round it (the same picture an eighth the size)
function wglAdd(k) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; ctx.drawImage(GLT.cv, 0, 0);
  if (!LOWG() && !PIXEL()) {
    const w = Math.ceil(GLT.cv.width / 8), h = Math.ceil(GLT.cv.height / 8), S8 = WGL.sm || (WGL.sm = document.createElement('canvas')), g = S8.getContext('2d');
    if (S8.width !== w || S8.height !== h) { S8.width = w; S8.height = h; }
    g.globalCompositeOperation = 'copy'; g.imageSmoothingQuality = 'medium'; g.drawImage(GLT.cv, 0, 0, w, h);
    ctx.globalAlpha = 0.3 * k; ctx.imageSmoothingEnabled = true; ctx.drawImage(S8, 0, 0, w * 8, h * 8);
  }
  ctx.restore();
}
// The towns' windows (Downtown, Maple Grove, Willow Bend), from winBuild's list (366-ambience), meshed once in 128 m chunks
const WGL_WARM = [[255, 214, 148], [255, 200, 122], [255, 230, 184], [255, 240, 214]], WGL_COOL = [[214, 230, 255], [232, 240, 255], [255, 244, 226]];
function wglTowns() {
  const W = winBuild(), low = LOWG(), key = WINL.key; if (WGL.key === key && WGL.low === low) return;
  for (const c of WGL.chunks) wglFree(c);
  WGL.key = key; WGL.low = low; WGL.chunks = [];
  const M = new Map(), rnd = seeded(5151);
  for (const H of W.houses) {
    const i = Math.floor(H.x / 128), j = Math.floor(H.y / 128), k = i + ',' + j, office = H.cols.length > 0 || H.wins.some(w => w.shop), reach = office ? (low ? 200 : 399) : (low ? 150 : 300);
    let c = M.get(k); if (!c) M.set(k, c = {x: (i + 0.5) * 128, y: (j + 0.5) * 128, v: [], reach: 0}); c.reach = Math.max(c.reach, reach);
    const P = (u, v, z) => { const x = H.x + H.hx * u - H.hy * v, y = H.y + H.hy * u + H.hx * v; return [x, y, elev(x, y) + z]; };
    for (const q of H.cols) for (const z of q.ws) { const L = q.cool || rnd() < 0.12 ? WGL_COOL : WGL_WARM; wglPane(c.v, P(q.u0, H.v - 0.02, z + 0.02), P(q.u1, H.v - 0.02, z + 0.02), 1.36, 0, L[Math.floor(rnd() * L.length)], reach); }
    for (const w of H.wins) {
      const a = P(w.u0, w.v - 0.02, w.z0), b = P(w.u1, w.v - 0.02, w.z0); wglPane(c.v, a, b, w.z1 - w.z0, w.shop ? 2 : 1, w.c, reach);
      if (w.shop && !low) wglSpill(c.v, a, b, H.hy, -H.hx, 4.5, w.c, Math.min(reach, 160));
    }
  }
  for (const c of M.values()) if (c.v.length) WGL.chunks.push(wglUpload(c.x, c.y, c.v, c.reach));
}
// Each frame after the grade (from drawWindowLights). false: not here, let the flat ones be painted (the Classic renderer)
function wglWindows(k) {
  if (!glsOn() || !wglInit()) return false;
  wglTowns(); const gl = GLT.gl; if (!WGL.chunks.some(q => Math.hypot(q.x - CAMX, q.y - CAMY) < q.reach + 100)) return true;
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  if (wglDraw(WGL.chunks)) wglAdd(k);
  return true;
}
// Midnight City where it is always midnight (its own circuit, the Freeway): the same windows, laid over the plain panes its
// scenery is baked with (from drawTodGrade; there is no grade there)
function wglNightMap() {
  if (!isNightMap() || SHOWCASE || !glsOn() || !wglInit()) return;
  const D = nightData(), low = LOWG();
  if (WGL.key !== D || WGL.low !== low) {
    for (const c of WGL.chunks) wglFree(c);
    WGL.key = D; WGL.low = low; const M = new Map();
    for (const b of D.buildings) {
      const i = Math.floor(b.x / 128), j = Math.floor(b.y / 128), k = i + ',' + j; let c = M.get(k); if (!c) M.set(k, c = {x: (i + 0.5) * 128, y: (j + 0.5) * 128, v: [], reach: 0}); c.reach = Math.max(c.reach, b.reach);
      for (const q of b.decor) if (q.win && !(low && q.fine)) wglNight(c.v, q, b.reach);
    }
    WGL.chunks = [...M.values()].filter(c => c.v.length).map(c => wglUpload(c.x, c.y, c.v, c.reach));
  }
  const gl = GLT.gl; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (!wglDraw(WGL.chunks)) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(GLT.cv, 0, 0); ctx.restore();
}
// Midnight City's decor polygon q (180: the windows carry win, their kind + 1, and wc, their color) as a window here
function wglNight(v, q, reach) { wglPane(v, q.pts[0], q.pts[1], q.pts[2][2] - q.pts[0][2], q.win - 1, glsCol(q.wc), reach); }
