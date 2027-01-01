/* ---------- the WebGL ground ---------- */
// The same ground as the column ray march above, drawn on the graphics chip instead. The world is cut into 64 m tiles;
// each tile, the first time it is needed, gets a mesh of heights 2 m apart (with their normals, for the sun shading) and
// a 128 x 128 color texture (0.5 m a texel, the road raster's own resolution) baked from exactly the same colors the
// ray march uses (surfaceAt and the palettes, the alpine ground, the forest floor, snow). Each frame the tiles in view
// are drawn with the game's own camera (the vertex shader is proj() itself: screen x = center + F x lateral / forward,
// screen y = HOR - F x height / forward), so the cars, trees and painted marks drawn over it in 2D sit exactly on it,
// and the picture is copied 1:1 into the 2D canvas where the ground has always been drawn (so the order of everything
// else and the overlays are untouched; the cockpit roll is turned in the vertex shader). Tiles are baked a few at a time
// (nearest first, then a ring round the camera) so driving never stalls, and kept until there are too many. If WebGL is missing or fails, the classic ray march draws the ground.
const GLT = {ok: null, gl: null, cv: null, prog: null, tiles: new Map(), key: '', idx: null, pad: 0, w: 0, h: 0, frame: 0};
const GLT_T = 64, GLT_G = 32, GLT_N = 128, GLT_FAR = 240, GLT_RING = 160;
// (Boulder Canyon sees much further: its hills were cut off short against the sky. Low graphics: 70% as far)
// (In the open world: as far as the nearest trail's own map, coming up to one, or its rocks would hang in the sky)
const glFar = () => (isTrailMap() ? 460 : isOffMap() ? OFFROAD[MAP_KIND].far : isCoastMap() ? 300 : isRaceway() ? 400 : MAP_KIND === 'world' ? worldFar().far : GLT_FAR) * (LOWG() ? 0.7 : 1);
const WFAR = {far: 240, k: 0, fill: null};
function worldFar() {
  WFAR.far = GLT_FAR; WFAR.k = 0; WFAR.fill = null;
  if (WORLD) for (const R of WORLD.regions) {
    const O = OFFROAD[R.kind], Q = RACEWAYS[R.kind];
    if (!O && !Q && R.kind !== 'trail') continue;
    const d = boxDist(R, CAMX, CAMY), k = smooth01(540, 380, d), kf = smooth01(300, 40, d);
    if (k > 0) WFAR.far = Math.max(WFAR.far, GLT_FAR + ((O ? O.far : Q ? 400 : 460) - GLT_FAR) * k);
    if (kf > WFAR.k && !(Q && !Q.desert)) { WFAR.k = kf; WFAR.fill = O ? O.fill : Q ? [164, 108, 72] : [143, 106, 72]; }
  }
  return WFAR;
}
// Ground detail (2026-12-10). Each tile carries a second little texture (aux) beside its colors: the distance from each
// texel to the road's center line (R, signed, with G marking the texels near the road where it was worked out), and how
// much it is shaded (A: tree shadows and creases in the ground). On the single-road
// tracks (GLT_CRISP) the shader draws the asphalt, shoulders and painted lines from that distance, so their edges stay
// sharp right up to the car instead of showing the road raster's half-meter steps; under the road the color texture holds
// plain ground, so nothing blurry shows past the edge. A tiling noise texture (glDetailTex) adds grain near the camera
// (blades and speckle on grass, grain in asphalt, stones in gravel, bits of leaf), scaled per surface by the color
// texture's alpha (DET_K), plus broad patches at every distance. Baking also works in greener and drier patches of grass,
// bare earth on steep banks and darker creases, and the far ground fades into the horizon's color (groundFillRgb).
const GLT_CRISP = {circuit: 1, circuitR: 1, short: 1, shortR: 1, pass: 1, passR: 1, dirt: 2, mx: 2, coyote: 2, rally: 2, rallyR: 2, forest: 2, forestR: 2, notch: 3, notchR: 3, coast: 3, coastR: 3};
for (const k in RACEWAYS) GLT_CRISP[k] = 6;   // (the raceways: asphalt, white edges, red and white curbs)
const DET_K = {0: 1, 1: 0.45, 2: 0.5, 3: 0.12, 4: 0.12, 5: 0.12, 6: 0.85, 7: 0.9, 8: 0.9, 9: 0.45, 10: 0.5, 11: 0.4, 12: 0.45, 13: 0.45, 14: 0.9, 15: 0.9, 16: 0.45, 17: 0.12, 18: 0.12, 19: 0.95, 20: 0.7, 26: 0.15, 27: 1, 28: 0.45, 29: 0.4, 30: 1, 31: 1, 32: 0.8};
// The color beyond the end of the ground (the sky's ground fill), which the far ground fades into
function groundFillRgb() {
  const k = wxCover();
  return k ? mix3(groundFillDry(), [196, 200, 206], k).map(Math.round) : groundFillDry();
}
function groundFillDry() {
  if (SHOWCASE) return [63, 91, 44];
  if (SEA.on && MAP_KIND !== 'world' && !isTrailMap() && !isOffMap() && !isNightMap() && !snowGround()) { const c = groundFillPlain(); return (isFallMap() ? SEA.floor[1].map(v => v * 0.85) : seaTint(c)).map(Math.round); }   // (the story's season: 092)
  return groundFillPlain();
}
function groundFillPlain() {
  if (isTrailMap()) return [143, 106, 72];
  if (isCoastMap()) return [84, 112, 126];   // (the sea: only Classic shows it, 184)
  if (isOffMap()) return snowGround() ? [196, 200, 206] : OFFROAD[MAP_KIND].fill;
  if (isNightMap()) return [13, 14, 20];
  if (snowGround()) return [196, 200, 206];
  if (isRaceway() && RACEWAYS[MAP_KIND].desert) return [164, 108, 72];
  if (isPassMap()) return [93, 100, 80];
  if (MAP_KIND === 'coyote') return [122, 100, 62];
  if (isFallMap()) return [104, 76, 42];
  if (MAP_KIND === 'world') {   // the red country in the south, and a trail's own ground round it
    const F = worldFar(), b = worldZones(CAMX, CAMY).b, c = mixRgb(SEA.on ? seaTint([63, 91, 44]) : [63, 91, 44], [143, 106, 72], b);
    return (F.fill ? mixRgb(c, F.fill, F.k) : c).map(Math.round);
  }
  return [63, 91, 44];
}
// The noise texture: R fine grain (about 10 cm), G clumps (about 40 cm), B broad patches (about 6 m at its own scale),
// each a few octaves of smooth value noise that tiles seamlessly
// (Its texels, 256 x 256: made at the first frame, so it is written for speed, about a tenth of the time it took with a
// closure and a string-keyed lattice lookup per sample. The lattices are drawn from the generator in the order the
// first texel used to ask for them, the speckle's first draw falling between, so the bytes are the same as ever.)
function glDetailPx() {
  const N = 256, px = new Uint8Array(N * N * 4);
  let seed = 9173;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lat = P => { const a = new Float32Array(P * P); for (let i = 0; i < a.length; i++) a[i] = rnd(); return a; };
  const A0 = lat(32), A1 = lat(64), A2 = lat(128), first = rnd(), B0 = lat(8), B1 = lat(16), B2 = lat(32), C0 = lat(4), C1 = lat(8), C2 = lat(16);
  const noise = (a, P, x, y) => {   // x, y in texels; P lattice cells across the texture (x, y >= 0, so only i + 1 wraps)
    const u = x * P / N, v = y * P / N, i = Math.floor(u), j = Math.floor(v), fx = u - i, fy = v - j;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), i1 = (i + 1) % P, j0 = j * P, j1 = ((j + 1) % P) * P;
    return (a[j0 + i] * (1 - sx) + a[j0 + i1] * sx) * (1 - sy) + (a[j1 + i] * (1 - sx) + a[j1 + i1] * sx) * sy;
  };
  const fbm = (a, b, c, P, x, y) => { let v = 0; v += 1 * noise(a, P, x, y); v += 0.5 * noise(b, P << 1, x, y); v += 0.25 * noise(c, P << 2, x, y); return v / 1.75; };
  const st = v => Math.max(0, Math.min(255, Math.round(((v - 0.5) * 2.3 + 0.5) * 255)));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const o = (y * N + x) * 4;
    px[o] = st(0.65 * fbm(A0, A1, A2, 32, x, y) + 0.35 * (o ? rnd() : first));   // fine grain with a speckle
    px[o + 1] = st(fbm(B0, B1, B2, 8, x, y));
    px[o + 2] = st(fbm(C0, C1, C2, 4, x, y));
    px[o + 3] = 255;
  }
  return px;
}
function glDetailTex(gl) {
  const N = 256, px = glDetailPx();
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  if (GLT.aniso) gl.texParameterf(gl.TEXTURE_2D, GLT.aniso.TEXTURE_MAX_ANISOTROPY_EXT, GLT.anisoMax);
  gl.generateMipmap(gl.TEXTURE_2D);
  GLT.detPx = px;
  return tex;
}
function glInit() {
  try {
    const c = document.createElement('canvas');
    // (Smoothed edges cost far more than anything else on a sharp screen, where they hardly show: 3 frames' drawing took
    // 25 ms with them and 17 without at 1440 x 900 x 2. The picture is kept for the frame's slices of scenery.)
    const gl = c.getContext('webgl', {alpha: true, antialias: !LOWG() && !PIXEL() && DPR < 1.5, depth: true, premultipliedAlpha: true, preserveDrawingBuffer: true});
    if (!gl) return false;
    const lod = !!gl.getExtension('EXT_shader_texture_lod');   // (for reading a texel exactly: roadOff)
    const deriv = !!gl.getExtension('OES_standard_derivatives');   // (for anti-aliased road lines; nearly every browser has it)
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, `
      attribute vec3 aPos; attribute vec3 aNrm; attribute vec2 aUV;
      uniform vec3 uCam; uniform vec2 uCS; uniform float uF; uniform vec2 uCtr; uniform vec2 uSize; uniform vec2 uTO; uniform vec2 uRoll;
      uniform vec3 uShC; uniform vec3 uShX; uniform vec3 uShY; ${TILT_GLSL}
      varying vec2 vUV; varying vec3 vN; varying float vFwd; varying vec2 vD; varying vec2 vShL; varying float vZ;
      void main() {
        vZ = aPos.z;
        float dx = aPos.x - uCam.x, dy = aPos.y - uCam.y;
        float f = dx * uCS.x + dy * uCS.y, r = dy * uCS.x - dx * uCS.y, u = aPos.z - uCam.z; vFwd = f; tilt(f, u);   // (vFwd: along the ground, whatever way the camera is tilted)
        // proj(): x = ctr.x + F r / f, y = ctr.y - F u / f, as clip coordinates with w = f (so it is perspective-correct);
        // the offset from ctr turned by the cockpit roll (uRoll: its cos and sin), as the 2D canvas turns its painting
        float near = 0.5, far = 2000.0;
        gl_Position = vec4((2.0 * uCtr.x / uSize.x - 1.0) * f + 2.0 * uF * (r * uRoll.x + u * uRoll.y) / uSize.x,
                           (1.0 - 2.0 * uCtr.y / uSize.y) * f + 2.0 * uF * (u * uRoll.x - r * uRoll.y) / uSize.y,
                           (f * (far + near) - 2.0 * far * near) / (far - near), f);
        vUV = aUV; vN = aNrm;
        vD = aPos.xy - uTO;   // world position less a multiple of the noise's repeat, so the numbers stay small
        vec3 sq = aPos - uShC; vShL = vec2(dot(sq, uShX), dot(sq, uShY));   // (where it lies in the sun's shadow map, 225)
      }`));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, (deriv ? '#extension GL_OES_standard_derivatives : enable\n#define FW(x) fwidth(x)\n' : '#define FW(x) 0.04\n') + (lod ? '#extension GL_EXT_shader_texture_lod : enable\n#define EXACT\n' : '') + `
      #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      uniform sampler2D uTex; uniform sampler2D uAux; uniform sampler2D uDet; uniform sampler2D uAux2;
      uniform vec3 uSun; uniform float uWet; uniform float uDull; uniform float uSnow; uniform float uFar; uniform float uHaze; uniform vec3 uFill;
      uniform int uMode; uniform float uW; uniform vec3 uAsph; uniform vec3 uLine; uniform vec3 uShou; uniform vec3 uDirt; uniform vec3 uBerm; uniform vec3 uYel; uniform vec3 uGrav;
      uniform float uShOn; uniform float uSea; uniform vec3 uRoadSn; uniform float uAir; uniform vec3 uAirC;
      varying vec2 vUV; varying vec3 vN; varying float vFwd; varying vec2 vD; varying vec2 vShL; varying float vZ;
      float band(float d, float a, float b, float w) { return smoothstep(a - w, a + w, d) * (1.0 - smoothstep(b - w, b + w, d)); }
      // A road from the distance d to its center line: mode 1 paved track (white edge lines, gray shoulders), 2 dirt with
      // berms, 3 a country road with a double yellow and gravel; 4 a county road (dashed yellow center, white edges,
      // gravel), 5 the Beltway (a double yellow, dashed lane lines); f: where along the dashes (> 0 on a dash)
      float gAsph, gTrk;   // (how much of the spot is roadway, and how squarely in a wheel track: the story's snow asks)
      void road(int md, float W, float d, float w, float f, out vec3 rc, out float rk, out float outer) {
        gAsph = 1.0 - smoothstep(W - w, W + w, d); gTrk = 1.0 - smoothstep(0.16, 0.5, abs(abs(d - W * 0.5) - 0.8));
        if (md == 2) { outer = W + 1.2; rc = mix(uDirt, uBerm, smoothstep(W - 0.8 - w, W - 0.8 + w, d)); rk = 0.85; return; }
        outer = md == 1 ? W + 2.2 : md == 3 ? W + 1.1 : W + 1.2;
        float asph = 1.0 - smoothstep(W - w, W + w, d);
        rc = mix(md == 1 ? uShou : uGrav, uAsph, asph); rk = mix(0.95, 0.45, asph);
        float lane = md == 5 ? min(abs(d - 1.875), abs(d - 5.625)) : abs(d - W * 0.5);   // worn wheel tracks, two to a lane
        rc *= 1.0 - asph * (0.08 * (1.0 - smoothstep(0.12, 0.42, abs(lane - 0.8))) + 0.035 * (1.0 - smoothstep(0.1, 0.45, lane)));
        float edge = md == 1 ? band(d, W - 0.25, W, w) : band(d, W - 0.45, W - 0.3, w);
        rc = mix(rc, uLine, edge); rk = mix(rk, 0.12, edge);
        float wf = FW(f) * 0.7 + 0.01, dash = smoothstep(-wf, wf, f);
        float y = md == 3 || md == 5 ? band(d, 0.05, 0.16, w) : md == 4 ? (1.0 - smoothstep(0.08 - w, 0.08 + w, d)) * dash : 0.0;
        rc = mix(rc, uYel, y); rk = mix(rk, 0.12, y);
        if (md == 5) { float l = (1.0 - smoothstep(0.075 - w, 0.075 + w, abs(d - 3.75))) * dash; rc = mix(rc, uLine, l); rk = mix(rk, 0.12, l); }
      }
      // The offset from the road's center line, 16 bits in two of a texel's bytes. The chip's own blending of the two rounds
      // the high one, about a centimeter, which showed as saw teeth along the lines near the camera: there the four texels
      // are read exactly and blended here. (At a tile's rim the last two are carried on, so a line crosses it straight)
      #ifdef EXACT
      float roadTex(vec2 c) { vec4 s = texture2DLodEXT(uAux2, (c + 0.5) / ${GLT_N}.0, 0.0); return (floor(s.r * 255.0 + 0.5) * 256.0 + floor(s.g * 255.0 + 0.5) - 32768.0) / 2048.0; }
      #endif
      float roadOff(vec4 x2) {
        #ifdef EXACT
        if (vFwd < 40.0) {
          vec2 p = vUV * ${GLT_N}.0 - 0.5, b = clamp(floor(p), 0.0, ${GLT_N}.0 - 2.0), f = p - b;
          return mix(mix(roadTex(b), roadTex(b + vec2(1.0, 0.0)), f.x), mix(roadTex(b + vec2(0.0, 1.0)), roadTex(b + vec2(1.0, 1.0)), f.x), f.y);
        }
        #endif
        return (x2.r * 65280.0 + x2.g * 255.0 - 32768.0) / 2048.0;
      }
      void main() {
        if (vFwd > uFar) discard;   // the ground stops where the ray march stopped; the sky's ground fill lies beyond
        vec4 t = texture2D(uTex, vUV), x = texture2D(uAux, vUV);
        vec3 col = t.rgb; float k = t.a, onRoad = 0.0, cls = 0.0, trk = 0.0;
        if (uMode > 0) {   // the road drawn from the distance to its center line: sharp at any range
          int md = uMode; float W = uW, sc = 0.06, f = 0.0, cb = x.b * 255.0, rwy = uMode == 6 ? 1.0 : 0.0; vec4 x2 = vec4(0.0);
          if (uMode < 5) x2 = texture2D(uAux2, vUV);   // (its offset in 16 bits; on a raceway in the open world, A set and its curbs in B)
          if (uMode == 4) {   // the open world: which road from B (360's glWorldRoadAt)
            float bc = x.b * 255.0;
            if (x2.a > 0.6) { md = 1; W = (bc - 128.0) / 8.0; rwy = 1.0; cb = x2.b * 255.0; }
            else if (bc < 63.5) { md = 4; W = 4.0; sc = 0.05; f = (bc - 32.0) * 0.05; }
            else if (bc < 127.5) { md = 5; W = 7.5; sc = 0.075; f = (bc - 96.0) * 0.05; }
            else { float c = bc - 128.0, mm = floor(c / 42.0 + 0.01); md = int(mm) + 1; W = (c - mm * 42.0) / 8.0; sc = (W + 2.6) / 127.0; }
          }
          if (uMode == 6) { md = 1; sc = 0.09; }
          float d = abs(x.r * 255.0 - 128.0) * sc;
          if (uMode < 5) d = abs(roadOff(x2));
          float w = FW(d) * 0.7 + 0.008, outer;
          vec3 rc; float rk;
          road(md, W, d, w, f, rc, rk, outer);
          float st = (cb - 160.0) / 90.0, ws = FW(st) * 0.7 + 0.02;
          if (rwy > 0.5) {   // a raceway: nothing past the white line but a curb, where there is one (B: its stripes, 047's rwCurbCode)
            float on = smoothstep(W - w, W + w, d);
            rc = mix(rc, mix(uLine, vec3(0.71, 0.165, 0.133), smoothstep(-ws, ws, st)), on); rk = mix(rk, 0.15, on);
            outer = W + smoothstep(50.0, 85.0, cb);
          }
          // Only where the offset was worked out (x.g): the texture blends neighboring texels, and between the last one left of
          // the road (offset code near 0) and the first far one (255) it passes through 128, the center line, which drew a
          // thin ghost of the road out in the grass beside every road
          float m = (1.0 - smoothstep(outer - w, outer + w, d)) * smoothstep(0.85, 0.99, x.g);
          col = mix(col, rc, m); k = mix(k, rk, m);
          onRoad = m * gAsph; trk = gTrk; cls = uMode == 4 && rwy < 0.5 ? x2.b : 0.0;
        }
        if (uSea > 0.5) {   // the story's snow (092): so much on the open ground, and on each road what the plows have left of it
          vec2 nz = vec2(texture2D(uDet, vD / 38.4).g, texture2D(uDet, vD / 96.0).b) * 0.6 + texture2D(uDet, vD / 6.4).g * 0.4;
          float open = smoothstep(0.456, 0.496, k) * (1.0 - onRoad), gnd = abs(uSnow);
          float rd = mix(uRoadSn.y, mix(uRoadSn.x, uRoadSn.z, smoothstep(0.3, 0.7, cls)), onRoad);
          float bank = onRoad > 0.0 ? 0.0 : smoothstep(0.7, 0.95, x.g) * 0.15;   // (thrown up along the edge by the plow)
          float am = mix(rd * (1.0 - 0.65 * trk * onRoad), min(1.0, gnd + bank * gnd), open), n = mix(nz.x, nz.y, 0.5);
          float sk = am <= 0.0 ? 0.0 : smoothstep(n - 0.2, n + 0.2, am * 1.3 - 0.1);   // (it comes and goes in patches, not as a gray wash)
          sk *= mix(0.9, 0.97, open);
          if (uSnow < 0.0) sk *= 0.45 + 0.4 * smoothstep(-0.05, 0.02, col.g - col.r);
          col *= 1.0 - 0.2 * (1.0 - open) * min(1.0, gnd * 2.0) * step(k, 0.7);   // (a plowed road is wet and dark with salt)
          col = mix(col, mix(vec3(0.80, 0.82, 0.85), vec3(0.886, 0.902, 0.925), open), sk); k = mix(k, 0.3, sk);
        } else if (uSnow != 0.0) {   // changing snow (091), over everything but the plowed road (asphalt's detail strength is 0.45, concrete's 0.5); under 0 on the off-road trails, whose brown track shows through
          float sk = uSnow < 0.0 ? -uSnow * (0.45 + 0.35 * smoothstep(-0.05, 0.02, col.g - col.r)) : uSnow * (0.08 + 0.92 * smoothstep(0.456, 0.496, k));
          col = mix(col, vec3(0.886, 0.902, 0.925), sk); k = mix(k, 0.3, sk);
        }
        float near = 1.0 - smoothstep(10.0, 45.0, vFwd);
        float fine = texture2D(uDet, vD / 6.4).r - 0.5, clump = texture2D(uDet, vD / 6.4).g - 0.5, broad = texture2D(uDet, vD / 96.0).b - 0.5;
        col *= 1.0 + k * (near * (0.42 * fine + 0.32 * clump) + 0.16 * broad);
        vec3 nn = normalize(vN);
        if (uAir > 0.0) {   // rock faces on the coast (184): laid-down beds, ledges and cracks, which the color texture, painted from above, smears out
          float st = (1.0 - smoothstep(0.52, 0.8, nn.z)) * (1.0 - onRoad);
          if (st > 0.0) {
            vec2 h = vec2(abs(nn.x) > abs(nn.y) ? vD.y : vD.x, vZ + vD.x * 0.12);
            float lay = texture2D(uDet, vec2(h.x / 96.0, h.y / 9.6)).b - 0.5, crag = texture2D(uDet, h / vec2(19.2, 9.6)).g - 0.5, crack = texture2D(uDet, h / vec2(6.4, 12.8) + 0.37).g, up = texture2D(uDet, vec2(h.x / 96.0, h.y / 9.6 + 0.03)).b - 0.5 - lay;
            float fd = 1.0 / (1.0 + vFwd * 0.008);
            col *= 1.0 + st * (0.95 * lay + 0.9 * crag + 0.5 * (crack - 0.5) * fd - 0.55 * smoothstep(0.62, 0.72, crack) * fd);
            col = mix(col, vec3(0.25, 0.30, 0.14), st * 0.55 * smoothstep(0.05, 0.2, crag + lay * 0.6) * smoothstep(6.0, 14.0, vZ));   // (moss on the ledges)
            nn = normalize(nn + st * vec3(crag * 0.9, crag * 0.5, up * 7.0 + crack - 0.5) * fd);
          }
        }
        // the baked tree shadows (A), except inside the sun's shadow map, where the real ones are laid over the ground (225)
        col *= mix(mix(x.a, 1.0, uDull), 1.0, uShOn * (1.0 - smoothstep(0.8, 0.98, max(abs(vShL.x), abs(vShL.y)))));
        col *= (0.45 + 0.6 * max(0.0, dot(nn, uSun))) * uWet;
        col = mix(col, uFill, smoothstep(uFar * 0.55, uFar, vFwd) * uHaze);
        gl_FragColor = vec4(uAir > 0.0 ? mix(col, uAirC, 1.0 - exp(-vFwd * uAir)) : col, 1.0);   // (the haze off the sea: 184)
      }`));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    // One index buffer for every tile's grid
    const G = GLT_G, idx = new Uint16Array(G * G * 6);
    let k = 0;
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a = j * (G + 1) + i, b = a + 1, c2 = a + G + 1, d = c2 + 1; idx.set([a, c2, b, b, c2, d], k); k += 6; }
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    c.addEventListener('webglcontextlost', e => { if (c !== GLT.cv) return; e.preventDefault(); GLT.ok = false; log('The graphics chip dropped the WebGL ground; switching to the classic renderer.', 'warn'); });   // (one given up by glReset says nothing)
    // Anisotropic filtering keeps the road's lines sharp where the ground is seen at a shallow angle (nearly everywhere)
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    Object.assign(GLT, {aniso, anisoMax: aniso ? Math.min(16, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 0});
    const U = n => gl.getUniformLocation(prog, n);
    Object.assign(GLT, {gl, cv: c, prog, ib, det: glDetailTex(gl), loc: {
      pos: gl.getAttribLocation(prog, 'aPos'), nrm: gl.getAttribLocation(prog, 'aNrm'), uv: gl.getAttribLocation(prog, 'aUV'),
      cam: U('uCam'), cs: U('uCS'), F: U('uF'), ctr: U('uCtr'), size: U('uSize'), roll: U('uRoll'), sun: U('uSun'), wet: U('uWet'), dull: U('uDull'), snow: U('uSnow'), sea: U('uSea'), roadSn: U('uRoadSn'), far: U('uFar'), tex: U('uTex'),
      aux: U('uAux'), detT: U('uDet'), to: U('uTO'), haze: U('uHaze'), fill: U('uFill'), mode: U('uMode'), W: U('uW'),
      asph: U('uAsph'), line: U('uLine'), shou: U('uShou'), dirt: U('uDirt'), berm: U('uBerm'), yel: U('uYel'), grav: U('uGrav'), aux2: U('uAux2'), shOn: U('uShOn'), shC: U('uShC'), shX: U('uShX'), shY: U('uShY')}});
    return true;
  } catch (e) { console.warn('WebGL ground unavailable:', e); return false; }
}
// Start the WebGL side afresh (Graphics changed: smoothed edges can only be chosen when a context is made). The old
// context is given up and everything made on it forgotten, to be made again on the new one as it is next needed: the
// ground's tiles and shader (glInit), the scenery (glsInit, glsBuild), the vehicles' lists (glcBegin), the smooth
// bodies, wheels and cockpit (smInit, smIdle) and Midnight City's glows
function glReset() {
  if (!GLT.gl) return;
  const lose = GLT.gl.getExtension('WEBGL_lose_context');
  GLT.cv = null;   // (first, so its context-lost handler knows this one was given up)
  if (lose) lose.loseContext();
  Object.assign(GLT, {ok: null, gl: null, prog: null, key: '', det: null, ib: null, loc: null, bake: null});
  GLT.tiles.clear();
  Object.assign(GLS, {prog: null, loc: null, key: '', city: null, parts: [], chunks: [], dyn: null, glow: null, fail: false});
  Object.assign(WGL, {prog: null, bad: false, loc: null, ib: null, key: null, chunks: []});   // (the lit windows, 366-city-windows)
  GLC.o = null;
  Object.assign(CELG, {ok: null, prog: null, loc: null});
  SMG.bodies.clear(); SMG.wheels.clear(); SMG.extra.clear(); SMG.extraW = new WeakMap(); SMG.dmg.clear();
  SMG.queue.length = 0; SMG.queued.clear(); SMG.building = null;
}
// The ground color at a point, exactly as the ray march picks it (before the sun shading); sf may be forced (0: the plain
// ground under a road the shader draws itself)
function groundRgb(wx, wy, flags, sfo) {
  if (MAP_KIND === 'world') return worldGroundRgb(wx, wy, sfo);
  const sf = sfo ?? surfaceAt(wx, wy);
  if (isCoastMap() && !sf) return coastGround(wx, wy, sf, flags.snow);   // (184)
  if (isTrailMap()) return trailGround(wx, wy, sf);
  if (isOffMap()) { const c = offGround(wx, wy); return flags.snow && MAP_KIND !== 'frost' && !(offElev(wx, wy) < OFFROAD[MAP_KIND].zw) ? mix3(c, [228, 234, 242], Math.abs(OL.o) < CFG.RW ? 0.45 : 0.8) : c; }   // (snowed on: the track shows through)
  if (isRaceway()) return rwGround(wx, wy, sf, flags.snow);
  if (isNightMap()) return nightGround(wx, wy, sf);
  if (isNightCity()) return nightDayGround(wx, wy, sf);   // (in the open world, 185)
  if (flags.forest && sf === 0) return forestFloor(wx, wy);
  if (flags.snow) return SNOW_PAL[sf] || SNOW_PAL[0];
  if (MAP_KIND === 'coyote' && sf === 0) return coyoteGround(wx, wy);
  if (flags.pass) return sf === 0 ? alpineGround(elev(wx, wy), wx, wy) : PASS_PAL[sf] || TERRAIN_PAL[sf];
  return TERRAIN_PAL[sf] || TERRAIN_PAL[0];
}
// A road color as the crisp shader should use it (the same palettes as groundRgb), 0-1
function crispRgb(sf, flags) {
  const c = flags.snow ? SNOW_PAL[sf] || SNOW_PAL[0] : flags.pass ? PASS_PAL[sf] || TERRAIN_PAL[sf] : TERRAIN_PAL[sf];
  return c.map(v => v / 255);
}
// The road's pieces in 16 m cells, so a texel finds the nearby ones quickly (built once per road)
function glSegHash() {
  if (GLT.segFor === RM.d) return GLT.segHash;   // (SEGS is refilled in place for each map; the raster is rebuilt)
  const H = new Map(), C = 16;
  if (isNotchMap() || isCoastMap()) smoothRoad(SEGS);   // (182)
  for (const g of SEGS) {
    const bx = g.ax + g.dx * g.len, by = g.ay + g.dy * g.len;
    for (let i = Math.floor(Math.min(g.ax, bx) / C) - 1; i <= Math.floor(Math.max(g.ax, bx) / C) + 1; i++)
      for (let j = Math.floor(Math.min(g.ay, by) / C) - 1; j <= Math.floor(Math.max(g.ay, by) / C) + 1; j++) { const k = i * 65536 + j; (H.get(k) || H.set(k, []).get(k)).push(g); }
  }
  GLT.segFor = RM.d; GLT.segHash = H;
  return H;
}
// Tree shadows, gathered by tile: each tree's shadow lies away from the sun by the height of its crown (built once per drive)
function glShadowIndex(SD) {
  if (GLT.shFor === S.city && GLT.shSea === SEA.key) return GLT.shIdx;
  const idx = new Map(), T = GLT_T, kx = -SD[0] / SD[2], ky = -SD[1] / SD[2];
  for (const t of S.city || []) {
    if (t.kind !== 'pine' && t.kind !== 'broad') continue;
    const pine = t.kind === 'pine', hc = pine ? t.h * 0.42 : t.trunk + (t.h - t.trunk) * 0.5;
    const s = {x: t.cx + kx * hc, y: t.cy + ky * hc, R: t.r * (pine ? 0.85 : 1.05), dark: (pine ? 0.5 : 0.44) * (SEA.on && !seaTree(t) ? 0.3 : 1), broad: !pine};
    const m = s.R * 1.2;
    for (let i = Math.floor((s.x - m) / T); i <= Math.floor((s.x + m) / T); i++) for (let j = Math.floor((s.y - m) / T); j <= Math.floor((s.y + m) / T); j++) {
      const k = i + ',' + j; (idx.get(k) || idx.set(k, []).get(k)).push(s);
    }
  }
  GLT.shFor = S.city; GLT.shSea = SEA.key; GLT.shIdx = idx;
  return idx;
}
const SURF = (x, y) => surfaceAt(x, y);
// Bake one tile: its mesh (heights, normals, texture coordinates), its color texture and its aux texture (road distance, shade).
// glBakeTileGen does it a piece at a time (it yields every few rows of texels: a tile takes 2-5 ms on most maps but 16 ms
// in the open world, where every texel asks which region and road it is near), so glTerrain can spread a far tile over
// several frames; glBakeTile runs it straight through
function glBakeTile(tx, ty, flags, deck) { const g = glBakeTileGen(tx, ty, flags, deck); let r; while (!(r = g.next()).done); return r.value; }
// (deck: a piece of the Coast Highway's bridge, {x, y, dx, dy, hl, hw, z}: the same tile, its mesh laid on the deck instead of
// the ground, tx and ty its corner in tiles; the ground's own tiles there leave the road and the deck out)
function* glBakeTileGen(tx, ty, flags, deck) {
  const coast = isCoastMap(), elev = coast && !deck ? coastBed : ELEV, surfaceAt = coast && !deck ? coastUnder : SURF;
  const gl = GLT.gl, G = GLT_G, N = GLT_N, T = GLT_T, x0 = tx * T, y0 = ty * T, step = T / G, G3 = G + 3;
  // Heights on the mesh's grid with a border of one, for the normals and the creases
  const hz = new Float32Array(G3 * G3);
  for (let j = 0; j < G3; j++) for (let i = 0; i < G3; i++) hz[j * G3 + i] = elev(x0 + (i - 1) * step, y0 + (j - 1) * step);
  yield;
  const v = new Float32Array((G + 1) * (G + 1) * 8), nzA = new Float32Array((G + 1) * (G + 1)), aoA = new Float32Array((G + 1) * (G + 1));
  let k = 0;
  for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) {
    const c = (j + 1) * G3 + i + 1, z = hz[c];
    const gx = (hz[c + 1] - hz[c - 1]) / (2 * step), gy = (hz[c + G3] - hz[c - G3]) / (2 * step), n = Math.hypot(gx, gy, 1);
    v.set([x0 + i * step, y0 + j * step, z, -gx / n, -gy / n, 1 / n, i / G, j / G], k); k += 8;
    nzA[j * (G + 1) + i] = 1 / n;
    const lap = (hz[c + 1] + hz[c - 1] + hz[c + G3] + hz[c - G3] - 4 * z) / (step * step);   // positive in a hollow
    aoA[j * (G + 1) + i] = 1 - Math.min(0.22, Math.max(0, lap) * 0.9);
  }
  const grid = (A, fx, fy) => { const i = Math.min(G - 1, Math.floor(fx)), j = Math.min(G - 1, Math.floor(fy)), tx2 = fx - i, ty2 = fy - j, W = G + 1;
    return (A[j * W + i] * (1 - tx2) + A[j * W + i + 1] * tx2) * (1 - ty2) + (A[(j + 1) * W + i] * (1 - tx2) + A[(j + 1) * W + i + 1] * tx2) * ty2; };
  if (deck) for (let j = 0, k = 0; j <= G; j++) for (let i = 0; i <= G; i++, k += 8) { const a = (i / G * 2 - 1) * deck.hl, b = (j / G * 2 - 1) * deck.hw, x = deck.x + deck.dx * a - deck.dy * b, y = deck.y + deck.dy * a + deck.dx * b; v.set([x, y, deck.z, 0, 0, 1, (x - x0) / T, (y - y0) / T], k); }
  const px = new Uint8Array(N * N * 4), aux = new Uint8Array(N * N * 4), r = T / N;
  const raceway = isRaceway(), crisp = flags.crisp && !raceway, H = crisp ? glSegHash() : null, det = GLT.detPx;
  const ow = isWorld();
  const WB = ow ? glWorldBlocks(x0, y0, T) : null;   // (the open world's roads near this tile, for sharp lines: 360)
  // (and their signed offsets in 16 bits, R high and G low, 0.5 mm a step: 8 bits made the lines wobble up close)
  const aux2 = WB || crisp ? new Uint8Array(N * N * 4) : null;
  if (aux2) for (let p = 0; p < N * N; p++) aux2[p * 4] = aux2[p * 4 + 1] = 128;   // (B and A stay 0: no raceway, no curb)
  const variety = !flags.snow && !isNightMap() && !isTrailMap() && !isOffMap();
  const bank = flags.pass ? [122, 116, 104] : raceway && RACEWAYS[MAP_KIND].desert ? [158, 94, 62] : flags.forest ? [98, 74, 48] : [126, 104, 76];
  const shade = new Float32Array(N * N).fill(1);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    if (i === 0 && j && !(j & 3)) yield;   // (a piece: four rows of texels)
    const wx = x0 + (i + 0.5) * r, wy = y0 + (j + 0.5) * r, o = (j * N + i) * 4, sf = surfaceAt(wx, wy);
    let dCode = 255, near = 0;   // (255: far from the road; near: this texel's offset was worked out)
    if (crisp) {
      // The signed offset from the center line (right +), from the nearest piece: signed, so it passes smoothly through zero
      // between texels and the center line comes out as clean as the edges. Worked out a texel or two past where the shader
      // may paint too (in the ring), so no texel it paints is blended with one that has no offset: that drew a thin crooked
      // ghost of the white line up the bank
      const in1 = sf || surfaceAt(wx + 0.75, wy) || surfaceAt(wx - 0.75, wy) || surfaceAt(wx, wy + 0.75) || surfaceAt(wx, wy - 0.75);
      if (in1 || surfaceAt(wx + 1.6, wy) || surfaceAt(wx - 1.6, wy) || surfaceAt(wx, wy + 1.6) || surfaceAt(wx, wy - 1.6) || surfaceAt(wx + 1.2, wy + 1.2) || surfaceAt(wx - 1.2, wy + 1.2) || surfaceAt(wx + 1.2, wy - 1.2) || surfaceAt(wx - 1.2, wy - 1.2)) {
        let b = 1e9, bg = null;
        const ci = Math.floor(wx / 16), cj = Math.floor(wy / 16);
        for (const g of H.get(ci * 65536 + cj) || []) { const dd = segDist(wx, wy, g.ax, g.ay, g.ax + g.dx * g.len, g.ay + g.dy * g.len); if (dd < b) { b = dd; bg = g; } }
        if (bg) {
          const q = bg.sub ? smoothOff(bg, wx, wy) : ((wx - bg.ax) * -bg.dy + (wy - bg.ay) * bg.dx >= 0 ? 1 : -1) * b, oc = Math.max(0, Math.min(65535, Math.round(32768 + q * 2048)));
          dCode = Math.max(1, Math.min(255, 128 + Math.round(q / 0.06))); near = in1 ? 255 : 0; aux2[o] = oc >> 8; aux2[o + 1] = oc & 255;
        }
      }
    }
    if (raceway) {   // (a raceway: its own offsets, 9 cm steps so a wide road fits, and the curbs' stripes in B)
      const L = rwLook(wx, wy), a = Math.abs(L.o); near = 0; dCode = 255;
      if (a < CFG.RW + 2.6) { dCode = Math.max(1, Math.min(255, 128 + Math.round(L.o / 0.09))); near = 255; aux[o + 2] = rwCurbCode(L, RACEWAYS[MAP_KIND].B); }
    }
    const ground = raceway ? rwUnder(wx, wy) : crisp ? 0 : sf;   // (on the crisp tracks the shader paints the road over plain ground)
    let wr = null;
    if (WB) { const L = WB[(j >> 3) * 16 + (i >> 3)]; if (L.length) wr = glWorldRoadAt(wx, wy, L); }
    let c;
    if (wr) {
      dCode = wr.r; near = wr.near ? 255 : 0; aux[(j * N + i) * 4 + 2] = wr.b;
      const oc = Math.max(0, Math.min(65535, Math.round(32768 + wr.o * 2048)));
      aux2[o] = oc >> 8; aux2[o + 1] = oc & 255; if (!wr.rwy) aux2[o + 2] = wr.back * 255; if (wr.rwy) { aux2[o + 2] = wr.curb; aux2[o + 3] = 255; }
    }
    if (wr && wr.paint >= 0) {   // under a road the shader paints (or a junction of two): its plain surface, no lines (360)
      if (wr.own) { WS.conn = false; WS.sf = wr.paint; c = worldGroundRgb(wx, wy, wr.paint); }
      else if (wr.paint) { WS.conn = true; c = worldGroundRgb(wx, wy, wr.paint); } else { WS.conn = false; WS.sf = 0; c = worldGroundRgb(wx, wy, 0); }
    } else c = deck ? [150, 146, 134] : groundRgb(wx, wy, flags, ground);
    if (ow && !(wr && wr.paint >= 0) && (sf || roadNear(wx, wy, 8) < 8)) {
      // In the open world no road is painted by the shader, so a line thinner than a texel would be hit or missed at
      // random (a checkerboard): near a road, where the texel's quarters disagree, average their four colors instead
      const q = r / 4, s1 = surfaceAt(wx - q, wy - q), s2 = surfaceAt(wx + q, wy - q), s3 = surfaceAt(wx - q, wy + q), s4 = surfaceAt(wx + q, wy + q);
      if (s1 !== sf || s2 !== sf || s3 !== sf || s4 !== sf) {
        const a1 = groundRgb(wx - q, wy - q, flags, s1), a2 = groundRgb(wx + q, wy - q, flags, s2), a3 = groundRgb(wx - q, wy + q, flags, s3), a4 = groundRgb(wx + q, wy + q, flags, s4);
        c = [0, 1, 2].map(k => (a1[k] + a2[k] + a3[k] + a4[k]) / 4);
      }
    }
    if (SEA.on) c = seaTint(c);   // (the story's season: 092)
    if (variety && ground === 0 && !coast) {
      // Greener and drier patches, and bare earth where the ground is steep
      const n = det[(((Math.floor(wy / 0.7) & 255) * 256 + (Math.floor(wx / 0.7) & 255)) * 4) + 1] / 255 - 0.5;
      const steep = Math.max(0, Math.min(1, (0.95 - grid(nzA, i * G / N, j * G / N)) / 0.17)) * 0.6;
      c = [c[0] * (1 + 0.16 * n) * (1 - steep) + bank[0] * steep, c[1] * (1 + 0.05 * n) * (1 - steep) + bank[1] * steep, c[2] * (1 - 0.12 * n) * (1 - steep) + bank[2] * steep];
    }
    const ao = variety ? grid(aoA, i * G / N, j * G / N) : 1;   // (the creases go in the color; A keeps only the tree shadows, which real shadows replace near the camera)
    px[o] = Math.min(255, c[0] * ao); px[o + 1] = Math.min(255, c[1] * ao); px[o + 2] = Math.min(255, c[2] * ao);
    px[o + 3] = Math.round(255 * (isOffMap() ? offDetail() : flags.snow ? 0.3 : isNightMap() ? 0.35 : DET_K[ground] ?? 0.8));
    aux[(j * N + i) * 4] = dCode; aux[(j * N + i) * 4 + 1] = near;
  }
  // Tree shadows: soft discs, dappled under the broadleaf trees, darker where crowns overlap
  if (flags.shade) {
    for (const s of glShadowIndex(coast ? SUN_DIR_COAST : SUN_DIR_DAY).get(tx + ',' + ty) || []) {
      const m = s.R * 1.15, i0 = Math.max(0, Math.floor((s.x - m - x0) / r)), i1 = Math.min(N - 1, Math.ceil((s.x + m - x0) / r)), j0 = Math.max(0, Math.floor((s.y - m - y0) / r)), j1 = Math.min(N - 1, Math.ceil((s.y + m - y0) / r));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const wx = x0 + (i + 0.5) * r, wy = y0 + (j + 0.5) * r, q = Math.hypot(wx - s.x, wy - s.y) / s.R;
        if (q > 1.15) continue;
        let a = s.dark * (1 - smooth01(0.5, 1.12, q));
        if (s.broad) a *= 0.7 + 0.6 * det[(((Math.floor(wy / 0.09) & 255) * 256 + (Math.floor(wx / 0.09) & 255)) * 4) + 1] / 255;   // light through the leaves
        shade[j * N + i] *= 1 - a;
      }
    }
  }
  for (let p = 0; p < N * N; p++) aux[p * 4 + 3] = Math.round(255 * Math.max(0.4, Math.min(1, shade[p])));
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
  const mk = (fmt, data) => {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, fmt, N, N, 0, fmt, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (GLT.aniso) gl.texParameterf(gl.TEXTURE_2D, GLT.aniso.TEXTURE_MAX_ANISOTROPY_EXT, GLT.anisoMax);
    gl.generateMipmap(gl.TEXTURE_2D);
    return tex;
  };
  return {vb, tex: mk(gl.RGBA, px), aux: mk(gl.RGBA, aux), aux2: aux2 ? mk(gl.RGBA, aux2) : null, used: GLT.frame, x0, y0, sea: SEA.key};
}
function glFreeTile(t) { const gl = GLT.gl; gl.deleteBuffer(t.vb); gl.deleteTexture(t.tex); gl.deleteTexture(t.aux); if (t.aux2) gl.deleteTexture(t.aux2); }
function glDropTiles() { const gl = GLT.gl; for (const t of GLT.tiles.values()) { gl.deleteBuffer(t.vb); gl.deleteTexture(t.tex); gl.deleteTexture(t.aux); if (t.aux2) gl.deleteTexture(t.aux2); } GLT.tiles.clear(); GLT.bake = null; }
// A tile needed now: the one under way finished if it is that one, else baked straight through
function glBakeNow(tx, ty, id, flags) {
  const B = GLT.bake;
  if (!B || B.id !== id) return glBakeTile(tx, ty, flags);
  let r; while (!(r = B.gen.next()).done);
  GLT.bake = null;
  return r.value;
}
// Draw the ground with WebGL; false means "not available, use the ray march"
function glTerrain() {
  if (GLT.ok === null) GLT.ok = glInit();
  if (!GLT.ok) return false;
  const gl = GLT.gl, L = GLT.loc;
  GLT.frame++;
  // What the colors depend on: the map, its road raster, snow, the title's showcase, and (for the shade) the trees, rain and night
  const crispMode = GLT_CRISP[MAP_KIND] || (MAP_KIND === 'world' ? 4 : 0);   // (the open world: its roads from 360's glWorldRoadAt, mode 4)
  const flags = {snow: snowGround(), pass: !SHOWCASE && isPassMap(), forest: !SHOWCASE && isFallMap(), crisp: crispMode > 0 && crispMode < 4,
    shade: !SHOWCASE && (!S.rain || !!S.wx) && todNow() !== 'night' && !isNightMap() && !isTrailMap() && !SUN.live};   // (the baked tree shadows point one fixed way: none while the story's sun moves)
  const key = MAP_KIND + '|' + flags.snow + '|' + flags.pass + '|' + flags.forest + '|' + flags.shade + (SEA.on ? '|s' : '');
  if (key !== GLT.key || GLT.rm !== RM.d || (flags.shade && GLT.city !== S.city)) { glDropTiles(); GLT.key = key; GLT.rm = RM.d; GLT.city = S.city; }
  // The canvas: exactly the screen's pixels (the cockpit roll is turned in the shaders, uRoll, so it never grows; resized
  // only when the window or the resolution changes)
  const pw = Math.round(VW * DPR), ph = Math.round(VH * DPR);
  if (GLT.cv.width !== pw || GLT.cv.height !== ph) { GLT.cv.width = pw; GLT.cv.height = ph; }
  gl.viewport(0, 0, pw, ph);
  gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.clear((SKG.drawn ? 0 : gl.COLOR_BUFFER_BIT) | gl.DEPTH_BUFFER_BIT);   // (the tilted sky is in it already: 106)
  SKG.drawn = false;
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
  gl.useProgram(GLT.prog);
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), SD = SUN.shade;
  gl.uniform3f(L.cam, CAMX, CAMY, CAMZ); gl.uniform2f(L.cs, c, s); gl.uniform1f(L.F, F);
  tiltGL(gl, GLT.prog); gl.uniform2f(L.ctr, VW / 2, HOR); gl.uniform2f(L.size, VW, VH); gl.uniform2f(L.roll, Math.cos(VIEW_ROLL), Math.sin(VIEW_ROLL));
  gl.uniform3f(L.sun, SD[0], SD[1], SD[2]); gl.uniform1f(L.far, glFar());
  gl.uniform1f(L.wet, SHOWCASE || flags.snow ? 1 : wxDim());
  gl.uniform1f(L.dull, S.wx ? 1 - wxSun() : 0); gl.uniform1f(L.snow, isOffMap() ? -wxCover() : wxCover());
  gl.uniform1f(L.sea, SEA.on && wxCover() > 0 ? 1 : 0); gl.uniform3f(L.roadSn, SEA.main, SEA.town, SEA.back);   // (changing weather, 091: the baked tree shadows fade with the sun)
  const fill = groundFillRgb(), sea = oceanFor();
  airUniforms(gl, GLT.prog, sea ? airNow() : null);
  gl.uniform3f(L.fill, fill[0] / 255, fill[1] / 255, fill[2] / 255); gl.uniform1f(L.haze, sea ? 0 : isNightMap() ? 0.6 : 0.85);
  gl.uniform1i(L.mode, crispMode); gl.uniform1f(L.W, CFG.RW);
  shadowSetup(); gl.useProgram(GLT.prog); shadowGround(gl, L);   // (the sun's shadow map for this frame, 225)
  if (crispMode) {
    const set = (l, sf) => { const v = crispRgb(sf, flags); gl.uniform3f(l, v[0], v[1], v[2]); };
    set(L.asph, 1); set(L.line, 3); set(L.shou, crispMode === 3 ? 19 : 2); set(L.dirt, 6); set(L.berm, 7); set(L.yel, 18); set(L.grav, 19);
  }
  gl.uniform1i(L.tex, 0); gl.uniform1i(L.aux, 1); gl.uniform1i(L.detT, 2); gl.uniform1i(L.aux2, 3);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, GLT.det);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, GLT.ib);
  gl.enableVertexAttribArray(L.pos); gl.enableVertexAttribArray(L.nrm); gl.enableVertexAttribArray(L.uv);
  // The tiles in view (within reach and not wholly behind the lens) and the ring round the camera in every direction (to
  // GLT_RING m), nearest first. A missing tile in view is baked at once only within 90 m (within 140 m on the first frame
  // of a map, so nothing pops in up close); the rest are baked a piece at a time in a few milliseconds a frame (GLT.bake:
  // the one under way), the nearest missing in view first, then the ring, so turning round, a spin or a change of camera
  // finds its tiles ready instead of baking several in one frame. Kept in typed arrays and keyed by number, so a frame
  // makes no garbage.
  const T = GLT_T, R = glFar() + T, tx0 = Math.floor((CAMX - R) / T), tx1 = Math.floor((CAMX + R) / T), ty0 = Math.floor((CAMY - R) / T), ty1 = Math.floor((CAMY + R) / T);
  const nMax = (tx1 - tx0 + 1) * (ty1 - ty0 + 1);
  if (!GLT.wD || GLT.wD.length < nMax) { GLT.wD = new Float64Array(nMax); GLT.wT = new Int32Array(nMax * 3); GLT.wI = new Uint16Array(nMax); }
  const D = GLT.wD, W = GLT.wT;
  let nw = 0;
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const cx = (tx + 0.5) * T - CAMX, cy = (ty + 0.5) * T - CAMY, d = Math.hypot(cx, cy);
    if (d > R) continue;
    const front = cx * c + cy * s >= -T * 0.75;
    if (!front && d > GLT_RING) continue;
    D[nw] = d; W[nw * 3] = tx; W[nw * 3 + 1] = ty; W[nw * 3 + 2] = front ? 1 : 0; GLT.wI[nw] = nw; nw++;
  }
  const order = GLT.wI.subarray(0, nw).sort((a, b) => D[a] - D[b]);
  const t0 = performance.now(), budget = LOWG() ? 2 : 4, syncR = GLT.tiles.size ? 90 : 140, idOf = i => (W[i * 3] + 32768) * 65536 + W[i * 3 + 1] + 32768;
  for (let k = 0; k < nw; k++) {   // (the near ones, now)
    const i = order[k], id = idOf(i);
    if (D[i] > syncR) break;
    if (W[i * 3 + 2] && !GLT.tiles.has(id)) GLT.tiles.set(id, glBakeNow(W[i * 3], W[i * 3 + 1], id, flags));
  }
  while (performance.now() - t0 < budget) {   // (the rest, a piece at a time)
    if (!GLT.bake) {
      let pick = -1;
      for (let pass = 1; pass >= 0 && pick < 0; pass--) for (let k = 0; k < nw; k++) { const i = order[k]; if (W[i * 3 + 2] === pass && !GLT.tiles.has(idOf(i))) { pick = i; break; } }
      // (a new day's season: the tiles there are stay up, and are made again one at a time in its colors, 092)
      if (pick < 0 && SEA.on) for (let k = 0; k < nw; k++) { const i = order[k], q = GLT.tiles.get(idOf(i)); if (q && q.sea !== SEA.key) { pick = i; break; } }
      if (pick < 0) break;
      GLT.bake = {id: idOf(pick), gen: glBakeTileGen(W[pick * 3], W[pick * 3 + 1], flags)};
    }
    const r = GLT.bake.gen.next();
    if (r.done) { r.value.used = GLT.frame; const o = GLT.tiles.get(GLT.bake.id); if (o) glFreeTile(o); GLT.tiles.set(GLT.bake.id, r.value); GLT.bake = null; }
  }
  if (sea) { GLT.hole = 1e9; for (let k = 0; k < nw; k++) { const i = order[k]; if (W[i * 3 + 2] && !GLT.tiles.has(idOf(i))) { GLT.hole = D[i] - T * 0.75; break; } } }   // (how near the first missing tile is: the far land stands in for it, 184)
  // (Baking binds each new texture on whichever unit is active, TEXTURE2 here, which knocked the detail noise off it:
  // every frame a tile finished, the whole ground drew with that tile's aux texture as its grain, and flickered. So the
  // detail texture is bound again after the baking, just before the tiles are drawn)
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, GLT.det);
  for (let k = 0; k < nw; k++) {
    const i = order[k];
    if (!W[i * 3 + 2]) continue;
    const t = GLT.tiles.get(idOf(i));
    if (!t) continue;
    t.used = GLT.frame;
    gl.bindBuffer(gl.ARRAY_BUFFER, t.vb);
    gl.vertexAttribPointer(L.pos, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(L.nrm, 3, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(L.uv, 2, gl.FLOAT, false, 32, 24);
    gl.uniform2f(L.to, Math.floor(t.x0 / 192) * 192, Math.floor(t.y0 / 192) * 192);   // (192 m: a whole number of both noise repeats)
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t.aux2 || t.aux);   // (the open world's 16-bit offsets; read only in mode 4)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t.aux);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.drawElements(gl.TRIANGLES, GLT_G * GLT_G * 6, gl.UNSIGNED_SHORT, 0);
  }
  if (isCoastMap()) coastDeck(gl, L, flags);   // the bridge's deck (184)
  // The ring out of view: kept from being dropped
  for (let k = 0; k < nw; k++) { const i = order[k]; if (W[i * 3 + 2]) continue; const t = GLT.tiles.get(idOf(i)); if (t) t.used = GLT.frame; }
  // Too many kept: drop the ones unseen longest
  if (GLT.tiles.size > 220) {
    const old = [...GLT.tiles.entries()].sort((a, b) => a[1].used - b[1].used).slice(0, GLT.tiles.size - 180);
    for (const [id, t] of old) { gl.deleteBuffer(t.vb); gl.deleteTexture(t.tex); gl.deleteTexture(t.aux); if (t.aux2) gl.deleteTexture(t.aux2); GLT.tiles.delete(id); }
  }
  gl.disableVertexAttribArray(L.pos); gl.disableVertexAttribArray(L.nrm); gl.disableVertexAttribArray(L.uv);
  if (sea) oceanDraw();   // the far coast and the sea (184)
  glBlit();   // into the 2D picture, where the ground has always gone
  return true;
}
// Copy the WebGL canvas into the 2D picture pixel for pixel, whatever the 2D transform (DPR, the cockpit roll): the
// shaders already drew it rolled, at the screen's resolution
function glBlit() {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(GLT.cv, 0, 0);
  ctx.restore();
}
