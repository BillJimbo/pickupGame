/* ---------- washing a car by hand: what its shaders do ---------- */
// The wash (409-wash.js) keeps a small picture of the car's outside, unfolded: how much of the dirt is left at each place, the
// suds on it and how wet it is. The car's shaders are made a second time with WASH defined, and read it there: these pieces go
// into the dirt (193) and the garage's room shader (407). The ones the rest of the game draws with are not changed by it.
//   uWash  the picture, WASH_W by WASH_H: the left side, the right, the top, then the front and the back side by side
//   uWb    [back end, front end, half width, height] of the car    uWo, uWf: where it stands and which way it points
//   uWx    [where the shine is, how wet the floor is, what the first rinse leaves, 1 while only depth is drawn (407)]
const WASH_W = 128, WASH_H = 256, WASH_GLSL = `
  vec3 washP(vec3 w) { vec3 q = w - uWo; return vec3(dot(q.xy, uWf), q.y * uWf.x - q.x * uWf.y, q.z); }
  vec4 washAt(vec3 w, vec3 n) {
    vec3 p = washP(w); float s = clamp((p.x - uWb.x) / (uWb.y - uWb.x), 0.0, 1.0), t = clamp(p.z / uWb.w, 0.0, 1.0), c = clamp(p.y / uWb.z * 0.5 + 0.5, 0.0, 1.0);
    vec2 a = n.z > 0.62 ? vec2(0.5 + s * 127.0, 96.5 + c * 63.0) : abs(n.x) > abs(n.y) ? vec2((n.x > 0.0 ? 0.5 : 64.5) + c * 63.0, 160.5 + t * 47.0) : vec2(0.5 + s * 127.0, (p.y + n.y * 0.3 < 0.0 ? 0.5 : 48.5) + t * 47.0);
    return texture2D(uWash, a / vec2(${WASH_W}.0, ${WASH_H}.0));
  }
  // the suds, over everything else; and the light running along it once it is clean
  void washSuds(vec3 b, vec4 wz, float wk, float n1, float n2, float n3, float n4, inout vec4 mc, inout vec4 mp, inout vec3 N) {
    float cov = 0.0;
    if (wz.y > 0.01) {
      float t = wz.y * 1.3 + (n1 - 0.5) * 0.5 + (n2 - 0.5) * 0.7 + (n3 - 0.5) * 0.35, b1 = kn(b * 62.0), b2 = kn(b * 23.0 + 4.0);
      cov = max(smoothstep(0.4, 0.66, t) * 0.97, smoothstep(0.05, 0.6, wz.y) * 0.45);
      vec3 col = mix(vec3(0.97, 0.985, 1.0), uK[0].x > uK[0].y ? uK[1].rgb * 1.5 + 0.1 : uK[2].rgb, 0.4 * wk * min(1.0, uK[0].x + uK[0].y)) * (0.86 + 0.09 * smoothstep(0.2, 0.8, b2) + 0.09 * smoothstep(0.35, 0.65, b1));
      mc.rgb = mix(mc.rgb, col, cov); mc.w = mix(mc.w, 0.42, cov); mp = mix(mp, vec4(0.0, 0.08, 0.1 + 0.4 * smoothstep(0.7, 0.8, b1), 26.0), cov);
      N = normalize(N + cov * 0.2 * (vec3(b2 + b1, kn(b * 23.0 + 11.0) + b1, 1.0) - 1.0));
    }
    vec3 p = washP(vP); float d = (p.x + 0.55 * p.z - uWx.x) * 3.4, s = exp(-d * d);
    mc.rgb += s * (1.0 - cov) * vec3(0.3, 0.32, 0.34); mp.z += s * 0.5;
  }`;
// In the room's shader: a car's boxes (pattern 30 and up, by what each is made of: DIRT_KIND), and the wet floor round it
const WASH_BOX_GLSL = `if (k >= 30) {
          float kd = float(k - 30); bool trim = kd > 4.5; if (trim) kd = 0.0; k = 0;
          vec2 d = vP.xy - uCar.xy; vec3 b = vec3(dot(d, uCar.zw), d.y * uCar.z - d.x * uCar.w, vP.z), m = vec3(dot(N.xy, uCar.zw), N.y * uCar.z - N.x * uCar.w, N.z);
          if (kd > 2.5 && kd < 3.5) { float ax = abs(b.x - uK[4].x) < abs(b.x - uK[4].y) ? uK[4].x : uK[4].y; b = vec3((b.x - ax) / uK[4].z, b.y, b.z / uK[4].z - 1.0); }
          if (kd > 0.5 && kd < 1.5 && m.z > 0.6) m = vec3(0.7, 0.0, 0.7);
          vec4 mc = vec4(col, 0.0), mp = vec4(0.0, 0.1, 0.3, 30.0);
          carDirt(b, m, kd, trim, length(uCam - vP), mc, mp, N);
          float g = 1.0 - max(0.0, dot(N, V)); col = mc.rgb * (1.0 + (m.z > 0.6 ? 0.35 : 1.5) * mc.w) + mp.y * g * g * g * vec3(0.5, 0.56, 0.62); spec = mp.z; shine = max(8.0, mp.w);
        }`;
const WASH_FLOOR_GLSL = `float wf = uWx.y * (1.0 - smoothstep(2.3, 4.0, length((vP.xy - uRoom * 0.5) * vec2(0.62, 1.0)) + (noise(vP.xy * 1.3) - 0.5) * 1.7));
          col *= 1.0 - 0.42 * wf; spec += 0.9 * wf; shine = mix(shine, 150.0, wf);`;
