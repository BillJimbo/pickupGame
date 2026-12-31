/* ---------- smooth bodies on the graphics chip ---------- */
// The smooth bodies' meshes (200-smooth-bodies.js) go up to the graphics chip once per car and level of detail (SMG:
// a vertex buffer of position, normal and material slot, and an index buffer), and the wheels once per style. While a
// WebGL frame is gathered, drawModelOf hands each car to smoothDrawCar, which records where it is (its rigid frame,
// wheels, material table) in a reused record, or declines (too far, over the cap, its mesh not built yet) so the car
// keeps its boxes. glsRender then draws the records whose distance falls in each of its slices (smoothDraw) with one
// shader: it places every vertex through the car's frame and lights every pixel (sun and sky, a highlight, the sky and
// ground reflected in the paint and glass, more at grazing angles); the wheels are spun and steered in it, and the
// pop-ups swung on their hinges. Near cars (under SM_NEAR m) get the full mesh, farther ones (to SM_FAR) the reduced
// one, the rest boxes (nearer on Low graphics); besides your own car only the nearest SM_CAP() are smooth (by the last
// frame's distances).
// Meshes for other cars are built a piece at a time in idle moments (smFrame, from glcBegin); yours at once.
const CELG = {ok: null, prog: null, loc: null, list: []};   // (the shader; the cockpit's buffers hang on it too)
const SMG = {bodies: new Map(), wheels: new Map(), extra: new Map(), extraW: new WeakMap(), dmg: new Map(), mats: new Map(), recs: [], n: 0, nOther: 0, sorted: false,
  cand: new Float64Array(64), nCand: 0, thr: Infinity, queue: [], queued: new Set(), building: null, uint: false, ids: new Map()};
const SM_NEAR = 25, SM_FAR = 80, SM_CAP = () => (LOWG() ? 6 : 12);
// (shared by the vertex and the pixel shader)
const DENT_KEEP_GLSL = `float dBit(float m, float ib) { return mod(floor(m * ib), 2.0); }
      // how much of a dent still shows here, for the panels its mask says are put right (dentKeep in 143 is the same)
      float dKeep(vec3 p, float m) {
        float bf = smoothstep(uDZ.x - 0.27, uDZ.x - 0.21, p.x) * (1.0 - smoothstep(uDZ.z - 0.025, uDZ.z + 0.025, p.z)), br = (1.0 - smoothstep(uDZ.y + 0.21, uDZ.y + 0.27, p.x)) * (1.0 - smoothstep(uDZ.w - 0.025, uDZ.w + 0.025, p.z));
        float rd = 2.0 * uDW.x - uDW.y + 0.275, fr = smoothstep(uDW.y - 0.04, uDW.y + 0.04, p.x), re = 1.0 - smoothstep(rd - 0.04, rd + 0.04, p.x), ct = 1.0 - smoothstep(0.62 * uDW.w, 0.7 * uDW.w, abs(p.y)), r = p.y > 0.0 ? 0.5 : 1.0;
        float mid = fr * (ct * dBit(m, 0.25) + (1.0 - ct) * dBit(m, 0.0625 * r)) + (1.0 - fr) * (re * (ct * dBit(m, 0.125) + (1.0 - ct) * dBit(m, 0.00390625 * r)) + (1.0 - re) * dBit(m, 0.015625 * r));
        return 1.0 - (bf * dBit(m, 1.0) + (1.0 - bf) * (br * dBit(m, 0.5) + (1.0 - br) * mid));
      }`;
function smInit(wash) {   // (wash: a second shader that also reads the wash's map of the car, returned and not kept: 409-wash)
  if (!wash && CELG.ok !== null) return CELG.ok;
  const gl = GLT.gl;
  try {
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0 ? 'highp' : 'mediump';
    // Dents (143-dents.js): their slots in the shader, none on a chip with too little room for them
    const ND = hp === 'highp' && gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) >= 200 && gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS) >= 100 ? DENT_SLOTS : 0;
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, `
      attribute vec3 aP; attribute vec3 aN; attribute float aM;
      uniform vec3 uCam; uniform vec2 uCS; uniform float uF; uniform vec2 uCtr; uniform vec2 uSize; uniform vec2 uRoll;
      uniform vec3 uO; uniform vec3 uFx; uniform vec3 uRx; uniform vec3 uUx; uniform float uPt;
      uniform float uWheel; uniform vec4 uW; uniform float uSide; uniform float uTr; uniform float uWdz; uniform vec3 uPod;
      uniform vec2 uNF; uniform mat3 uRot; uniform vec3 uPiv; ${TILT_GLSL}
      uniform vec4 uMc[${SM_NMAT}]; uniform vec4 uMp[${SM_NMAT}];
      uniform float uShP; uniform vec3 uSC; uniform vec3 uSX; uniform vec3 uSY; uniform vec3 uSZ;
      varying vec3 vN; varying vec3 vP; varying vec4 vMc; varying vec4 vMp; varying float vG; varying vec4 vB;
      ${ND ? `uniform vec4 uD0[${ND}]; uniform vec4 uD1[${ND}]; uniform vec4 uD2[${ND}]; uniform float uDn; uniform vec4 uDB; uniform vec4 uDZ; uniform vec4 uDW;
      ${DENT_KEEP_GLSL}` : ''}
      void main() {
        vec3 p = aP, n = aN; float pt = uPt;
        if (uWheel > 2.5) {
          // turned about a pivot (the cockpit's steering wheel and shift lever)
          p = uPiv + uRot * (p - uPiv); n = uRot * n;
        } else if (uWheel > 1.5) {
          // a pop-up: turned about its hinge (u, z = uPod.xy) by uPod.z radians, nose down when retracted
          float ca = cos(uPod.z), sa = sin(uPod.z); vec2 d = vec2(p.x - uPod.x, p.z - uPod.y);
          p = vec3(uPod.x + d.x * ca - d.y * sa, p.y, uPod.y + d.x * sa + d.y * ca);
          n = vec3(n.x * ca - n.z * sa, n.y, n.x * sa + n.z * ca);
        } else if (uWheel > 0.5) {
          // a unit tire: (cos a x radius, outward, sin a x radius); spun, mirrored to its side and stretched to the
          // tire's width (uSide), steered, set on its axle
          float cs = cos(uW.z), sn = sin(uW.z), c2 = cos(uW.w), s2 = sin(uW.w);
          vec3 q = vec3((p.x * cs - p.z * sn) * uTr, p.y * uSide, (p.x * sn + p.z * cs) * uTr);
          vec3 m = vec3(n.x * cs - n.z * sn, n.y / uSide, n.x * sn + n.z * cs);
          p = vec3(uW.x + q.x * c2 - q.y * s2, uW.y + q.x * s2 + q.y * c2, uTr + q.z);
          n = vec3(m.x * c2 - m.y * s2, m.x * s2 + m.y * c2, m.z);
          pt = 0.0;
        }
        // (where it is on the car, and its material: for the dents and the dirt, 193. A wheel is given round its own axle, w -2; what is in the cabin -1)
        vB = uWheel > 0.5 && uWheel < 1.5 ? vec4(aP, -2.0) : vec4(p, uWheel > 2.5 ? -1.0 : aM);
        ${ND ? `if (uDn > 0.5 && vB.w > -0.5) {   // the body pushed in by each dent (dentAt in 143 is the same sum)
          float wob = 1.0 + 0.24 * sin(p.x * 9.0 + p.z * 7.0) * sin(p.y * 8.0 + p.z * 5.0); vec3 q0 = p;
          for (int i = 0; i < ${ND}; i++) {
            if (float(i) >= uDn) break;
            vec3 q = (q0 - uD0[i].xyz) * uD2[i].xyz; float k = 1.0 - dot(q, q);
            if (k > 0.0) p += uD1[i].xyz * (k * k * wob * (uD2[i].w < 1.0 ? 1.0 : dKeep(q0, floor(uD2[i].w))));
          }
          // a bumper hanging from one end, or gone (the panel behind it, set back)
          float f = smoothstep(uDZ.x - 0.3, uDZ.x - 0.2, q0.x) * (1.0 - smoothstep(uDZ.z - 0.03, uDZ.z + 0.03, q0.z)), r = smoothstep(-uDZ.y - 0.3, -uDZ.y - 0.2, -q0.x) * (1.0 - smoothstep(uDZ.w - 0.03, uDZ.w + 0.03, q0.z));
          if (uDB.x > 1.5) p.x -= 0.07 * f; else if (uDB.x > 0.5) p.z -= 0.13 * f * clamp(0.5 + 0.6 * q0.y * uDB.y, 0.0, 1.0);
          if (uDB.z > 1.5) p.x += 0.07 * r; else if (uDB.z > 0.5) p.z -= 0.13 * r * clamp(0.5 + 0.6 * q0.y * uDB.w, 0.0, 1.0);
        }` : ''}
        float U = p.x - p.z * pt, Z = p.z + p.x * pt;
        vec3 w = uO + uFx * U + uRx * p.y + uUx * Z;
        if (uWheel > 0.5 && uWheel < 1.5) w.z += uWdz;
        vN = uFx * n.x + uRx * n.y + uUx * n.z; vP = w;
        vG = aM > 1.5 && aM < 2.5 ? 1.0 : 0.0;
        int mi = int(aM + 0.5); vMc = uMc[mi]; vMp = uMp[mi];
        float dx = w.x - uCam.x, dy = w.y - uCam.y;
        float f = dx * uCS.x + dy * uCS.y, r = dy * uCS.x - dx * uCS.y, u = w.z - uCam.z; tilt(f, u);
        float near = uNF.x, far = uNF.y;   // (0.5 and 2000 m: the same camera and depth as the ground and the scenery; the cockpit's own near plane is 3 cm)
        gl_Position = vec4((2.0 * uCtr.x / uSize.x - 1.0) * f + 2.0 * uF * (r * uRoll.x + u * uRoll.y) / uSize.x,
                           (1.0 - 2.0 * uCtr.y / uSize.y) * f + 2.0 * uF * (u * uRoll.x - r * uRoll.y) / uSize.y,
                           (f * (far + near) - 2.0 * far * near) / (far - near), f);   // (uRoll: the cockpit roll, as the ground's)
        if (uShP > 0.5) { vec3 q = w - uSC; gl_Position = vec4(dot(q, uSX), dot(q, uSY), dot(q, uSZ), 1.0); }   // (drawn as the sun sees it, into the shadow map: 225)
      }`));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `
      ${wash ? '#define WASH 1' : ''}
      precision ${hp} float;
      varying vec3 vN; varying vec3 vP; varying vec4 vMc; varying vec4 vMp; varying float vG;
      uniform vec3 uCam; uniform vec3 uSun; uniform vec3 uNight; uniform float uAlpha; uniform vec3 uClip; uniform vec3 uClip2; uniform float uSunK; uniform vec2 uAmb;
      uniform vec3 uFC;
      ${hp === 'highp' ? `uniform vec3 uFx; uniform vec3 uRx; uniform vec3 uUx; uniform vec4 uW; uniform float uKon; varying vec4 vB; ${DIRT_GLSL}` : ''}
      ${ND ? `uniform vec4 uD0[${ND}]; uniform vec4 uD1[${ND}]; uniform vec4 uD2[${ND}]; uniform float uDn; uniform vec4 uDB; uniform vec4 uDZ; uniform vec4 uDG; uniform vec4 uDW;
      ${DENT_KEEP_GLSL}
      float dH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float dNo(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(dH(i), dH(i + vec2(1.0, 0.0)), f.x), mix(dH(i + vec2(0.0, 1.0)), dH(i + 1.0), f.x), f.y); }
      // cracks in a pane: a star of jagged lines and broken rings round a point, spreading as lv goes to 1
      float dCrack(vec2 g, float lv) {
        float r = length(g), a = atan(g.y, g.x) / 6.2832 + 0.5, ai = a * 13.0 + 0.5 * dNo(g * 9.0) + 0.25 * dNo(g * 31.0);
        float l = abs(fract(ai) - 0.5) * r * 0.483, rr = r * 8.0 + 0.7 * dNo(vec2(floor(ai + 0.5) * 3.7, r * 3.0)), g2 = abs(fract(rr) - 0.5) / 8.0;
        float c = (1.0 - smoothstep(0.0015, 0.0055, l)) + (1.0 - smoothstep(0.0015, 0.0045, g2)) * step(0.4, dH(vec2(floor(ai + 0.5), floor(rr)))) * (1.0 - smoothstep(0.1, 0.55, r));
        return clamp(c, 0.0, 1.0) * (1.0 - smoothstep(0.25 + lv * 0.6, 0.45 + lv * 1.1, r));
      }` : ''}
      ${hp === 'highp' ? SHADOW_GLSL : 'uniform float uShK; float shadowVis(vec3 l, vec3 n, float d) { return 1.0; }'}
      void main() {
        // (from a smooth cabin's seat, 245: the glass is gone, and so is everything inside the cabin: from its back wall, uClip2.x,
        // to the foot of the windshield, uClip.y, across to the doors' skins, uClip.z; the windshield's frame ahead of that too)
        if (uClip.x > 0.5 && ((vG > 0.5 && abs(vP.y) < uClip.z + 0.05) || (abs(vP.y) < uClip.z + (vP.z > uClip2.y + 0.05 ? 0.045 : 0.0) && vP.x > uClip2.x && (vP.x < uClip.y || (vP.x < uClip.y + 0.5 && vP.z > uClip2.y + 0.1))))) discard;
        vec3 N = normalize(vN), V = normalize(uCam - vP);
        float nv = dot(N, V);
        vec4 mc = vMc, mp = vMp;
        ${ND ? `if (uDn > 0.5 && vB.w > -0.5) {
          vec3 b = vB.xyz, nC = vec3(dot(N, uFx), dot(N, uRx), dot(N, uUx)), n0 = nC, gr = vec3(0.0); float dm = 0.0, sc = 0.0, dl = 0.0;   // (dl: how deep it was at a lamp when it happened, unless the lamps were replaced)
          for (int i = 0; i < ${ND}; i++) {
            if (float(i) >= uDn) break;
            vec3 q = (b - uD0[i].xyz) * uD2[i].xyz; float k = 1.0 - dot(q, q);
            if (k > 0.0) {
              float pk = uD2[i].w, m = floor(pk), kp = m < 1.0 ? 1.0 : dKeep(b, m);
              dl += k * k * uD1[i].w / (1.0 - (pk - m) / 0.96) * (1.0 - dBit(m, b.x > 0.0 ? 0.0009765625 : 0.00048828125));
              gr -= 4.0 * k * kp * q * uD2[i].xyz * dot(n0, uD1[i].xyz); dm += k * k * kp * uD1[i].w; sc = max(sc, k * k * kp * uD0[i].w);
            }
          }
          float mi = floor(vB.w + 0.5); bool lamp = (mi > 5.5 && mi < 9.5) || (mi > 10.5 && mi < 12.5) || mi > 37.5 && mi < 45.5, glass = mi > 1.5 && mi < 2.5;
          // the metal's folds and creases
          vec3 c1 = cos(b * vec3(23.0, 19.0, 27.0) + sin(b.zxy * vec3(13.0, 9.0, 11.0)) * 2.2), c2 = cos(b.yzx * 41.0 + sin(b * 17.0) * 2.0);
          nC += -gr + (c1 * 0.75 + c2 * 0.5) * min(0.26, dm * 1.5);
          N = normalize(uFx * nC.x + uRx * nC.y + uUx * nC.z); nv = dot(N, V);
          if (lamp && dl > 0.042) { float s = dNo(vec2(b.y * 70.0 + b.x * 95.0 + b.z * 30.0, b.z * 110.0 - b.y * 25.0)); mc = vec4(vec3(0.045) + smoothstep(0.76, 0.84, s) * vec3(0.5, 0.52, 0.55), 0.0); mp = vec4(0.03, 0.2, 0.2, 30.0); }
          else if (glass) {
            bool sd = abs(n0.y) > 0.62; float lv = sd ? (b.y < 0.0 ? uDG.z : uDG.w) : b.x > uDW.x ? uDG.x : uDG.y;
            if (lv > 0.02) {
              vec2 g = sd ? vec2(b.x - uDW.x + 0.1, (b.z - uDW.z) * 1.2) : vec2(b.y - (b.x > uDW.x ? -0.28 : 0.2) * uDW.w, (b.z - uDW.z) * 1.3);
              float k = max(dCrack(g, lv), dCrack(g + vec2(0.62, 0.1), max(0.0, lv - 0.45) * 1.4) * step(0.45, lv));
              mc.rgb = mix(mc.rgb, vec3(0.78, 0.82, 0.85), k * 0.85) + 0.05 * lv; mc.w = mix(mc.w, 0.35, k); mp.xy *= 1.0 - 0.6 * k;
            }
          } else {
            // paint scraped to primer, and to bare metal in the middle of it, in streaks along the car
            float st = dNo(vec2(b.x * 3.0 + b.y * 4.0, b.z * 46.0)) * 0.6 + dNo(vec2(b.x * 14.0 + b.y * 17.0, b.z * 90.0)) * 0.4, m = smoothstep(0.8 - 0.55 * sc, 0.88 - 0.5 * sc, st) * smoothstep(0.03, 0.12, sc);
            vec3 to = mix(vec3(0.4, 0.39, 0.37), vec3(0.66, 0.66, 0.65), smoothstep(0.62, 0.8, st) * sc);
            mc.rgb = mix(mc.rgb, to, m * 0.9); mp = mix(mp, vec4(0.05, 0.2, 0.25, 18.0), m); mc.rgb *= 1.0 - min(0.4, dm * 1.5);
          }
          // no bumper: the steel beam behind it, and the dark
          if ((uDB.x > 1.5 && b.x > uDZ.x - 0.26 && b.z < uDZ.z) || (uDB.z > 1.5 && b.x < uDZ.y + 0.26 && b.z < uDZ.w)) {
            float h = b.z / (b.x > 0.0 ? uDZ.z : uDZ.w), bar = step(0.55, h) * step(h, 0.8) * step(abs(b.y), 0.72 * uDW.w);
            mc = vec4(mix(vec3(0.07), vec3(0.42, 0.43, 0.43), bar) * (0.8 + 0.4 * dNo(b.yz * 20.0)), 0.0); mp = vec4(0.02, 0.1, 0.1 + 0.3 * bar, 14.0);
          }
        }` : ''}
        if (nv < 0.0) { N = -N; nv = -nv; }
        ${hp === 'highp' ? `if (uKon > 0.5 && (vB.w > -0.5 || vB.w < -1.5)) {   // mud, dust, snow, rain (193)
          float mi = floor(vB.w + 0.5), kd = mi < -1.5 ? 3.0 : mi > 1.5 && mi < 2.5 ? 1.0 : (mi > 5.5 && mi < 9.5) || (mi > 10.5 && mi < 12.5) || (mi > 37.5 && mi < 45.5) ? 2.0 : 0.0;
          if (!((mi > 18.5 && mi < 19.5) || (mi > 26.5 && mi < 27.5 && vB.z < uK[4].w * 0.88))) {   // (not on the seats, but on a soft top)
            carDirt(vB.xyz + (kd > 2.5 ? vec3(0.0, floor(uW.x * 3.0) * 7.0, 0.0) : vec3(0.0)), vec3(dot(N, uFx), dot(N, uRx), dot(N, uUx)), kd, !(mi > -0.5 && (mi < 0.5 || (mi > 3.5 && mi < 4.5) || (mi > 28.5 && mi < 37.5))), length(uCam - vP), mc, mp, N);
            nv = max(0.0, dot(N, V));
          }
        }` : ''}
        float dif = max(0.0, dot(N, uSun));
        float vis = 1.0;
        if (uShK > 0.0 && dif > 0.0) { vec3 q = vP - uFC; vis = shadowVis(vec3(dot(q, uFX), dot(q, uFY), dot(q, uFZ)), N, dif); dif *= vis; }   // (another thing's shadow: 225)
        float sp = pow(max(0.0, dot(N, normalize(uSun + V))), mp.w) * vis;
        float g = 1.0 - nv; g = g * g * g;
        vec3 R = reflect(-V, N);
        vec3 env = R.z > 0.0 ? mix(vec3(0.816, 0.847, 0.878), vec3(0.463, 0.62, 0.831), clamp(R.z * 1.6, 0.0, 1.0)) : vec3(0.275, 0.282, 0.251);
        float shd = mc.w + (1.0 - mc.w) * (uAmb.x + uAmb.y * N.z + 0.52 * dif * uSunK);   // (ambient: outside 0.46 + 0.16 up; in the cab, light from all the windows, more even)
        float rf = min(0.95, mp.x + mp.y * g);
        vec3 c = mc.rgb * shd * (1.0 - rf) + env * rf + mp.z * sp;
        if (mc.w < 0.7) c *= uNight;
        gl_FragColor = vec4(c * uAlpha, uAlpha);
      }`));
    gl.bindAttribLocation(prog, 0, 'aP'); gl.bindAttribLocation(prog, 1, 'aN'); gl.bindAttribLocation(prog, 2, 'aM');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    const U = k => gl.getUniformLocation(prog, k);
    const Q = wash ? {} : CELG; Q.loc = {};
    for (const k of ['uCam', 'uCS', 'uF', 'uCtr', 'uSize', 'uRoll', 'uO', 'uFx', 'uRx', 'uUx', 'uPt', 'uWheel', 'uW', 'uSide', 'uTr', 'uWdz', 'uPod', 'uNF', 'uRot', 'uPiv', 'uClip', 'uClip2', 'uSunK', 'uAmb', 'uMc', 'uMp', 'uSun', 'uNight', 'uAlpha', 'uShP', 'uSC', 'uSX', 'uSY', 'uSZ', 'uFC', 'uDn', 'uDB', 'uDZ', 'uDG', 'uDW', 'uD0', 'uD1', 'uD2', 'uKon', 'uK', 'uRs']) Q.loc[k] = U(k);
    if (wash) { Q.prog = prog; Q.loc.sh = shadowLocs(gl, prog); return Q; }
    CELG.loc.sh = hp === 'highp' ? shadowLocs(gl, prog) : {uShK: U('uShK')};
    CELG.prog = prog;
    SMG.uint = (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) || !!gl.getExtension('OES_element_index_uint');
    CELG.ok = true;
  } catch (e) { if (wash) throw e; console.warn('Smooth bodies unavailable:', e.message); CELG.ok = false; }
  return CELG.ok;
}
function celgInit() { return smInit(); }   // (the old name, used by the Celica's cockpit and box model)
// A packed mesh onto the chip: interleaved 7 floats a vertex, and its indices (null if they need 32 bits and the chip can't)
function smUpload(m) {
  const gl = GLT.gl, n = m.nVerts, big = m.indices instanceof Uint32Array;
  if (big && !SMG.uint) return null;
  const V = new Float32Array(n * 7), P = m.positions, N = m.normals, M = m.materials;
  for (let i = 0; i < n; i++) { const o = i * 7; V[o] = P[i * 3]; V[o + 1] = P[i * 3 + 1]; V[o + 2] = P[i * 3 + 2]; V[o + 3] = N[i * 3]; V[o + 4] = N[i * 3 + 1]; V[o + 5] = N[i * 3 + 2]; V[o + 6] = M[i]; }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.indices, gl.STATIC_DRAW);
  return {vb, ib, type: big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, sz: big ? 4 : 2, m, n: m.indices.length};
}
// A car's body on the chip at a level of detail: built now (now), or queued for an idle moment (null until then)
function smBody(id, lod, now) {
  const key = id + ':' + lod;
  let b = SMG.bodies.get(key);
  if (b !== undefined) return b;
  if (now || SM_MESH.has(key)) { b = smSafe(key, () => smUpload(smoothMeshFor(id, lod))); SMG.bodies.set(key, b); return b; }
  smoothPrebuild(id, lod);
  return null;
}
// A mesh build that throws (a malformed car.smooth) leaves that car as boxes, with a warning, instead of stopping
// every frame
function smSafe(key, fn) {
  try { return fn(); } catch (e) { console.warn(`Smooth body ${key} failed, drawn as boxes:`, e && e.message); return null; }
}
// Ask for a car's meshes to be built in idle moments (both levels if lod is left out, the far one first)
function smoothPrebuild(id, lod) {
  if (!smoothCapable(id)) return;
  for (const l of lod == null ? [1, 0] : [lod]) { const key = id + ':' + l; if (!SMG.queued.has(key) && !SMG.bodies.has(key)) { SMG.queued.add(key); SMG.queue.push([id, l]); } }
}
// Build queued meshes for up to ms milliseconds, a piece at a time
function smIdle(ms) {
  const t0 = performance.now();
  while (performance.now() - t0 < ms) {
    if (!SMG.building) {
      const q = SMG.queue.shift();
      if (!q) return;
      const key = q[0] + ':' + q[1];
      if (SMG.bodies.has(key)) { SMG.queued.delete(key); continue; }
      if (SM_MESH.has(key)) { SMG.bodies.set(key, smSafe(key, () => smUpload(SM_MESH.get(key)))); SMG.queued.delete(key); continue; }
      SMG.building = {id: q[0], lod: q[1], key, gen: smGen(q[0], q[1])};
    }
    // one piece; {g} once the mesh is done and uploaded, null if the build threw (the car stays boxes)
    const B = SMG.building, step = smSafe(B.key, () => { const r = B.gen.next(); return r.done ? {g: smUpload(smFinish(B.id, B.lod, r.value))} : {}; });
    if (!step || 'g' in step) { SMG.bodies.set(B.key, step ? step.g : null); SMG.queued.delete(B.key); SMG.building = null; }
  }
}
// The start of a frame (from glcBegin): forget last frame's records, set the cap's distance from last frame's
// candidates, and build meshes in the spare time
function smFrame(on) {
  SMG.n = 0; SMG.nOther = 0; SMG.sorted = false;
  const c = SMG.cand, n = SMG.nCand, cap = SM_CAP();
  for (let i = 1; i < n; i++) { const v = c[i]; let j = i - 1; while (j >= 0 && c[j] > v) { c[j + 1] = c[j]; j--; } c[j + 1] = v; }
  SMG.thr = n > cap ? c[cap - 1] + 1 : Infinity;   // (a meter's grace, so cars at the edge don't flicker)
  SMG.nCand = 0;
  if (!on || SETTINGS.models !== 'real' || !CELG.ok) return;
  if (CFG && CFG.body && !SHOWCASE) smoothPrebuild(CFG.body);
  if (SMG.queue.length || SMG.building) smIdle(LOWG() ? 2.5 : 4);
}
// A wheel style on the chip; the damage patches, a mod's extra parts
function smWheelGpu(style, spokes, lod) {
  const key = style + spokes + ':' + lod;
  let w = SMG.wheels.get(key);
  if (w === undefined) { w = smUpload(smoothWheelMesh(style, spokes, lod)); SMG.wheels.set(key, w); }
  return w;
}
function smDmgGpu(id, plan) {
  const d = smoothDamageMesh(id, plan);
  let g = SMG.dmg.get(d.key);
  if (g === undefined) {
    if (SMG.dmg.size > 12) { for (const v of SMG.dmg.values()) if (v) { GLT.gl.deleteBuffer(v.vb); GLT.gl.deleteBuffer(v.ib); } SMG.dmg.clear(); }
    g = smUpload(d.mesh); if (g) g.cols = d.cols; SMG.dmg.set(d.key, g);
  }
  return g;
}
function smExtraGpu(parts, key) {
  const k = key != null ? 'k:' + key : null;
  let g = k ? SMG.extra.get(k) : SMG.extraW.get(parts);
  if (g === undefined) {
    g = smUpload(smoothExtraMesh(k || parts, parts));
    if (k) { if (SMG.extra.size > 24) { for (const v of SMG.extra.values()) if (v) { GLT.gl.deleteBuffer(v.vb); GLT.gl.deleteBuffer(v.ib); } SMG.extra.clear(); } SMG.extra.set(k, g); } else SMG.extraW.set(parts, g);
  }
  return g;
}
// The material table for a car as drawn: its paint (or damage plan), lamps lit or not, a wheel color of its own;
// kept per car and paint so a frame makes none
function smMatFor(sp, mesh, paint, lit, tail, plan, dmg, hub, glass) {   // (glass: a cosmetic window tint)
  let byCar = SMG.mats.get(sp.id);
  if (!byCar) SMG.mats.set(sp.id, byCar = new Map());
  const pk = (hub ? (plan ? plan.key : paint) + '|' + hub : plan ? plan.key : paint) + (glass ? '|g' + glass : '');
  let e = byCar.get(pk);
  if (!e) { if (byCar.size > 24) byCar.clear(); byCar.set(pk, e = []); }
  const s = (lit ? 1 : 0) | (tail ? 2 : 0);
  return e[s] || (e[s] = smoothMatTable(sp, {paint, hub, glass, lit, tail, dmg: dmg && dmg.cols,
    broken: plan ? mesh.lenses.filter(L => { const md = plan.mods.get(L.i); return md && md.broken; }).map(L => L.slot) : null}));
}
// How far up a car's pop-ups are: your own follow the switch (or the lamps at once, on a car whose switch doesn't
// work them), any other's are up at dusk
function smPop() {
  if (!DRAW_PLAYER || SHOWCASE) return celPop();
  return S.popOn === !!S.lightsOn ? celPop() : S.lightsOn ? 1 : 0;
}
// Record this car for the frame in place of its box model (called by drawModelOf while a WebGL frame is gathered);
// false if it stays boxes. opt (another car's, or CFG for yours): {cosmParts, cosmKey, rideDz, wheelStyle: {style,
// spokes, hub, r, w, track}}
function smoothDrawCar(b, opt) {
  if (!GLC.rec || SETTINGS.models !== 'real' || !smoothCapable(b) || !smInit()) return false;
  const player = DRAW_PLAYER && !SHOWCASE, d = Math.hypot(S.x - CAMX, S.y - CAMY), low = LOWG();
  const lod = d < (low ? SM_NEAR * 0.6 : SM_NEAR) ? 0 : d < (low ? SM_FAR * 0.7 : SM_FAR) ? 1 : -1;   // (Low graphics: the full mesh to 15 m, the reduced to 56 m)
  if (lod < 0) return false;
  const mine = player || SHOWCASE;
  if (!mine) {   // the cap: the nearest few by last frame's distances, the rest stay boxes
    if (SMG.nCand < SMG.cand.length) SMG.cand[SMG.nCand++] = d;
    if (d > SMG.thr || SMG.nOther >= SM_CAP() + 2) return false;
  }
  let body = smBody(b, lod, mine);
  if (!body && lod === 0) body = smBody(b, 1, false);   // (the far mesh while the near one is built)
  if (!body) return false;
  if (!mine) SMG.nOther++;
  const car = CARS[b], m = body.m, sp = m.spec, X = opt || (player ? CFG : null), ws = (X && X.wheelStyle) || null;
  const cp = {x: S.x, y: S.y, hx: Math.cos(S.h), hy: Math.sin(S.h)};
  if (!SHOWCASE) shadowUnder(cp, m.len / 2 + 0.1, 1.0);
  const paint = (SHOWCASE ? SHOW.car.paint : CFG.body === b && CFG.paint) || car.paint;
  const R = RIGID || rigidPlane(b), tr0 = CFG.body === b ? CFG.r : car.r, tr = (ws && ws.r) || tr0;
  const worn = car.shape ? wornCar(player) : null, plan = worn && damagePlan(car, wearSeed(worn), wearBody(worn), paint);
  const dmg = plan && plan.patches.length ? smDmgGpu(b, plan) : null;
  const pop = m.pop ? smPop() : 0;
  const lit = !SHOWCASE && !PARKED_CAR && (DRAW_PLAYER ? ownLightsLit() : NIGHT_CAR && NIGHT_CAR.flash != null ? !!NIGHT_CAR.flash : othersLit() && (!m.pop || pop > 0.85));
  const tail = !SHOWCASE && !PARKED_CAR && (DRAW_PLAYER ? !!S.lightsOn || !!(NIGHT_CAR && NIGHT_CAR.brake) : othersLit() || !!(NIGHT_CAR && NIGHT_CAR.brake));
  // the record (reused frame to frame)
  let c = SMG.recs[SMG.n];
  if (!c) c = SMG.recs[SMG.n] = {o: new Float32Array(3), ob: new Float32Array(3), f: new Float32Array(3), r: new Float32Array(3), u: new Float32Array(3), night: new Float32Array(3), wh: new Float32Array(16 * 6)};
  SMG.n++;
  c.dirt = DIRT.cur ? dirtPack(dirtArr(), DIRT.cur, b, tr, (X && X.rideDz) || 0, 0) : null;   // (193-car-dirt.js)
  c.dent = DENT_ON;   // (crash damage: 143-dents.js, 144-other-dents.js)
  c.gpu = body; c.d = d; c.pt = BODY_PITCH; c.tr = tr; c.alpha = ctx.globalAlpha; c.pop = pop; c.popInfo = m.pop; c.dmg = dmg;
  c.mt = smMatFor(sp, m, paint, lit, tail, plan, dmg, ws && ws.hub, X && X.glass);
  c.o[0] = R.ox + GOX; c.o[1] = R.oy + GOY; c.o[2] = R.oz + LIFT;   // (into the world's frame from a region's)
  c.f[0] = R.fx; c.f[1] = R.fy; c.f[2] = R.fz; c.r[0] = R.rx; c.r[1] = R.ry; c.r[2] = R.rz; c.u[0] = R.ux; c.u[1] = R.uy; c.u[2] = R.uz;
  const dz = (X && X.rideDz) || 0;   // (a ride-height change moves the body, not the wheels)
  c.ob[0] = c.o[0] + R.ux * dz; c.ob[1] = c.o[1] + R.uy * dz; c.ob[2] = c.o[2] + R.uz * dz;
  c.xg = X && X.cosmParts && X.cosmParts.length ? smExtraGpu(X.cosmParts, X.cosmKey) : null;
  // the wheels: spun and steered like the box model's
  const W = sp.wheel;
  c.wg = smWheelGpu((ws && ws.style) || W.style, (ws && ws.spokes) || W.spokes, lod);
  const frontU = m.frontU, [aF, aR, st] = wheelTurns(b, tr0, m.wb), steer = clamp(st, -0.6, 0.6);
  const k = ((ws && ws.w) || W.w) / 0.095, dv = (ws && ws.track) || 0;
  let n = 0;
  for (const w of m.wheels) {
    if (n >= 16) break;
    const v = w.v + w.side * dv, o = n * 6;
    c.wh[o] = w.u; c.wh[o + 1] = v; c.wh[o + 2] = -(w.u === frontU ? aF : aR); c.wh[o + 3] = w.front ? steer : 0; c.wh[o + 4] = w.side * k; c.wh[o + 5] = wheelDz(R, w.u - tr, w.u + tr, v - 0.1, v + 0.1);
    n++;
  }
  c.nW = n;
  if (NIGHT_K !== null) { c.night[0] = 0.34 + NIGHT_K * 0.142; c.night[1] = 0.34 + NIGHT_K * 0.13; c.night[2] = 0.39 + NIGHT_K * 0.118; } else c.night[0] = c.night[1] = c.night[2] = 1;
  return true;
}
// The Celica's old entry points: its box model (140-trees.js) and the title screen call these
function drawCelicaSmooth() { if (!smoothDrawCar('celica')) queued(() => drawShapeModelRaw(CARS.celica)); }
function celgDraw(near, far, cam) { smoothDraw(near, far, cam); }
// Draw the recorded cars whose distance falls in this slice (from glsRender's slice, between its own draws): the
// bodies grouped by mesh, then the wheels grouped by style
function smoothDraw(near, far, cam, shadow) {
  const n = SMG.n, R = SMG.recs;
  if (!n) return;
  let any = false;
  for (let i = 0; i < n; i++) if (R[i].d >= near && R[i].d < far) { any = true; break; }
  if (!any) return;
  if (!SMG.sorted) {   // (by mesh, so each is bound once a slice; insertion sort, no garbage)
    for (let i = 1; i < n; i++) { const v = R[i], key = smGpuId(v.gpu); let j = i - 1; while (j >= 0 && smGpuId(R[j].gpu) > key) { R[j + 1] = R[j]; j--; } R[j + 1] = v; }
    SMG.sorted = true;
  }
  const gl = GLT.gl, L = CELG.loc;
  gl.useProgram(CELG.prog);
  tiltGL(gl, CELG.prog); gl.uniform3f(L.uCam, CAMX, CAMY, CAMZ); gl.uniform2f(L.uCS, cam.c, cam.s); gl.uniform1f(L.uF, F); gl.uniform2f(L.uCtr, cam.cx, cam.cy); gl.uniform2f(L.uSize, cam.w, cam.h);
  gl.uniform2f(L.uRoll, Math.cos(cam.roll || 0), Math.sin(cam.roll || 0));
  gl.uniform3f(L.uSun, Math.cos(SUN.saz) * 0.68, Math.sin(SUN.saz) * 0.68, 0.73);   // (the sun's bearing, following the story's clock: 225)
  gl.uniform2f(L.uNF, 0.5, 2000); gl.uniform3f(L.uClip, 0, 0, 0); gl.uniform1f(L.uSunK, 1); gl.uniform2f(L.uAmb, 0.46, 0.16);
  // the sun's shadows (225): drawn into the map (shadow), or read from it
  gl.uniform1f(L.uShP, shadow ? 1 : 0);
  if (shadow) shadowBox(gl, L.uSC, L.uSX, L.uSY, L.uSZ);
  else { shadowUniforms(gl, L.sh); if (GSH.on) gl.uniform3f(L.uFC, GSH.sc[0], GSH.sc[1], GSH.sc[2]); }
  const attr = () => { gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24); };
  const bind = g => { gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); attr(); };
  const range = (g, grp) => { if (grp[1]) gl.drawElements(gl.TRIANGLES, grp[1], g.type, grp[0] * g.sz); };
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
  let bound = null, mt = null, dent = null, dirt = null;
  smDent(gl, L, null); smDirt(gl, L, null);
  const frame = (c, o) => { gl.uniform3fv(L.uO, o); gl.uniform3fv(L.uFx, c.f); gl.uniform3fv(L.uRx, c.r); gl.uniform3fv(L.uUx, c.u); gl.uniform1f(L.uPt, c.pt);
    if (c.mt !== mt) { mt = c.mt; gl.uniform4fv(L.uMc, mt.mc); gl.uniform4fv(L.uMp, mt.mp); }
    if (c.dent !== dent) smDent(gl, L, dent = c.dent);
    if (c.dirt !== dirt && !shadow) smDirt(gl, L, dirt = c.dirt);
    gl.uniform3fv(L.uNight, c.night); gl.uniform1f(L.uAlpha, c.alpha); gl.uniform1f(L.uTr, c.tr); };
  gl.uniform1f(L.uWheel, 0);
  for (let i = 0; i < n; i++) {
    const c = R[i];
    if (c.d < near || c.d >= far) continue;
    const g = c.gpu, G = g.m.groups;
    frame(c, c.ob);
    if (bound !== g) { bind(g); bound = g; }
    range(g, G.body);
    if (c.dmg) { bind(c.dmg); bound = c.dmg; range(c.dmg, c.dmg.m.groups.body); }
    if (c.xg) { bind(c.xg); bound = c.xg; range(c.xg, c.xg.m.groups.body); }
    if (c.pop > 0.001 && c.popInfo && G.pods[1]) {   // the pop-ups on their way up (or up): the dark pockets, then the pods swung about their hinges
      if (bound !== g) { bind(g); bound = g; }
      range(g, G.pocket);
      gl.uniform1f(L.uWheel, 2); gl.uniform3f(L.uPod, c.popInfo.hu, c.popInfo.hz, -c.popInfo.down * (1 - c.pop));
      range(g, G.pods);
      gl.uniform1f(L.uWheel, 0);
    }
  }
  gl.uniform1f(L.uWheel, 1);
  for (let i = 0; i < n; i++) {
    const c = R[i], g = c.wg;
    if (c.d < near || c.d >= far || !g) continue;
    frame(c, c.o);
    if (bound !== g) { bind(g); bound = g; }
    for (let w = 0; w < c.nW; w++) {
      const o = w * 6;
      gl.uniform4f(L.uW, c.wh[o], c.wh[o + 1], c.wh[o + 2], c.wh[o + 3]); gl.uniform1f(L.uSide, c.wh[o + 4]); gl.uniform1f(L.uWdz, c.wh[o + 5]);
      range(g, g.m.groups.wheel);
    }
  }
  if (dent) smDent(gl, L, null);
  if (dirt) smDirt(gl, L, null);
  gl.uniform1f(L.uWheel, 0); gl.uniform1f(L.uShP, 0); gl.uniform1f(L.sh.uShK, 0);   // (the cockpit and the card pictures use this program too: no shadows there)
  gl.useProgram(GLS.prog);   // (back to the scenery's program; its draws set their own attribute pointers)
}
// A car's dents into the shader (null: none). Whoever sets some puts them away again after, since the cockpit, the card
// pictures and the walk-around garage draw with this program too
function smDent(gl, L, st) {
  if (!L.uDn) return;
  gl.uniform1f(L.uDn, st ? Math.max(1, st.n) : 0);
  if (!st) return;
  const B = st.B;
  gl.uniform4fv(L.uD0, st.a); gl.uniform4fv(L.uD1, st.b); gl.uniform4fv(L.uD2, st.c);
  gl.uniform4f(L.uDB, st.bf, st.sf / B.w, st.br, st.sr / B.w); gl.uniform4f(L.uDZ, B.u1, B.u0, B.zf, B.zr);
  gl.uniform4fv(L.uDG, st.glass); gl.uniform4f(L.uDW, (B.ws + B.rg) / 2, B.ws, (B.belt + B.top) / 2, B.w);
}
// The same for its dirt (193: dirtPack's numbers)
function smDirt(gl, L, a) { if (!L.uKon) return; gl.uniform1f(L.uKon, a ? 1 : 0); if (a) { gl.uniform4fv(L.uK, a); if (a.rust) gl.uniform4fv(L.uRs, a.rust); } }
const smGpuId = g => { let id = SMG.ids.get(g); if (id === undefined) { id = SMG.ids.size; SMG.ids.set(g, id); } return id; };
// The body beyond the glass for a smooth cockpit (its shader already set up from the eye, cut away inside the cabin)
function smoothCabBody(id, paint, pop) {
  const g = smBody(id, 0, true);
  if (!g) return;
  const gl = GLT.gl, L = CELG.loc, m = g.m, mt = smMatFor(m.spec, m, paint, false, false, null, null, null), G = m.groups;
  gl.uniform4fv(L.uMc, mt.mc); gl.uniform4fv(L.uMp, mt.mp); gl.uniform1f(L.uWheel, 0);
  smDent(gl, L, playerDentState());   // (your crumpled hood, through the windshield)
  const dirt = dirtClean(S.dirtS) ? null : dirtPack(dirtArr(), [S.dirtS, 1], id, CFG.r); smDirt(gl, L, dirt);   // (and what is on it)
  gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);
  gl.drawElements(gl.TRIANGLES, G.body[1], g.type, G.body[0] * g.sz);
  if (pop > 0.001 && m.pop && G.pods[1]) {
    gl.drawElements(gl.TRIANGLES, G.pocket[1], g.type, G.pocket[0] * g.sz);
    gl.uniform1f(L.uWheel, 2); gl.uniform3f(L.uPod, m.pop.hu, m.pop.hz, -m.pop.down * (1 - pop));
    gl.drawElements(gl.TRIANGLES, G.pods[1], g.type, G.pods[0] * g.sz);
    gl.uniform1f(L.uWheel, 0);
  }
  smDent(gl, L, null); smDirt(gl, L, null);
}
