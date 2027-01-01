// The Classic renderer paints a model's boxes from far to near, judging each by its nearest point (drawBox, 140). On a
// car with a flat face that goes wrong: seen from a corner, the full-width hood has a nearer point than the lamp standing
// in front of it, so the lamp was painted over. A car whose shape has `ordered: true` (offKit's finish sets it) gets a true
// order instead: any two boxes are parted by a flat plane between them, and the one on the camera's side goes last.
// Two that cut into each other count as parted along the direction they overlap least. WebGL has a depth buffer and never
// comes here.
const CLASSIC_ORD = new Map();   // the last order worked out for each car, and where the camera was for it
// Which of two boxes is nearer the camera (c: its place along u, v, z): above 0 the second, below 0 the first, 0 neither
// hides the other; 2 where it is certain, 1 where the two cut into each other and it is the likelier way round
function boxInFront(a, b, c) {
  let best = -1e9, res = 0, more = false, less = false;
  for (let k = 0; k < 3; k++) {
    const a0 = a[1 + 2 * k], a1 = a[2 + 2 * k], b0 = b[1 + 2 * k], b1 = b[2 + 2 * k], at = c[k];
    // the faces turned to the camera along this direction: does the second box's stand out past the first's, or fall short?
    const d = at > a1 && at > b1 ? b1 - a1 : at < a0 && at < b0 ? a0 - b0 : 0;
    if (d > 0.001) more = true; else if (d < -0.001) less = true;
    const up = b0 - a1, dn = a0 - b1, gap = Math.max(up, dn);   // (above zero: parted along this direction)
    if (gap < best) continue;
    const s = up >= dn ? 1 : -1, lo = s > 0 ? a1 : b1, hi = s > 0 ? b0 : a0, r = at >= Math.max(lo, hi) ? s : at <= Math.min(lo, hi) ? -s : 0;
    if (gap > best + 1e-6 || !res) { best = gap; res = r; }
  }
  if (best > -0.012) return res * 2;
  if (!less) return 2;   // cut into each other, and the second covers the first from here (or they are level: the later part wins, as in WebGL)
  if (!more) return -2;
  return res;
}
// Every box left waits for another, so some of them hide each other in a ring: follow the waiting back from any of them
// (along the certain pairs while there are any) until it comes round, and let go the farthest box of that ring, or one
// only a guess holds back. A box that merely waits behind the ring must go on waiting.
function ringBreak(done, wait, sure, under, near) {
  let i = done.indexOf(0); const seen = new Map(), path = [];
  while (!seen.has(i)) { seen.set(i, path.length); path.push(i); let to = -1; for (const q of under[i]) { if (done[q >> 1]) continue; to = q >> 1; if (q & 1) break; } i = to; }
  const ring = path.slice(seen.get(i));
  return ring.reduce((a, b) => !!sure[a] !== !!sure[b] ? (sure[b] ? a : b) : near[b] > near[a] ? b : a);
}
// The parts' sort keys for a camera at (cu, cv, cz) in the car's frame, the far ones highest; null when it is not worth it
function classicKeys(car, parts, cu, cv, cz) {
  const ck = COSM_DRAW && COSM_DRAW.cosmParts ? COSM_DRAW.cosmKey || 'x' : '';   // (any car with cosmetic parts on gets it too: lamps and bars on the nose were painted over)
  if (!car.shape.ordered && !ck || GLC.rec || GLS_REC || !MODEL_Q || Math.hypot(cu, cv) > 28) return null;
  const old = CLASSIC_ORD.get(car.body), n = parts.length;
  if (old && old.n === n && old.ck === ck && Math.hypot(cu - old.cu, cv - old.cv, cz - old.cz) < 0.12) return old.keys;
  const c = [cu, cv, cz], wait = new Int32Array(n), sure = new Int32Array(n), over = Array.from({length: n}, () => []), under = Array.from({length: n}, () => []), near = parts.map(p => Math.hypot(cu - clamp(cu, p[1], p[2]), cv - clamp(cv, p[3], p[4]), cz - clamp(cz, p[5], p[6])));
  // How a box looks from here: its bearing either side and up and down, so that boxes well apart on the screen are left alone
  const D = Math.hypot(cu, cv) || 1, fx = -cu / D, fy = -cv / D;
  const see = parts.map(p => { let a = 9, b = -9, e = 9, f = -9; for (let i = 0; i < 8; i++) { const x = p[1 + (i & 1)] - cu, y = p[3 + (i >> 1 & 1)] - cv, d = Math.max(0.2, x * fx + y * fy), s = (y * fx - x * fy) / d, h = (p[5 + (i >> 2)] - cz) / d; a = Math.min(a, s); b = Math.max(b, s); e = Math.min(e, h); f = Math.max(f, h); } return [a, b, e, f]; });
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const p = see[i], q = see[j]; if (p[0] >= q[1] || q[0] >= p[1] || p[2] >= q[3] || q[2] >= p[3]) continue;
    const r = boxInFront(parts[i], parts[j], c);
    if (!r) continue;
    const f = r > 0 ? j : i, h = r > 0 ? i : j, s = Math.abs(r) > 1 ? 1 : 0; over[h].push(f * 2 + s); under[f].push(h * 2 + s); wait[f]++; sure[f] += s;
  }
  // Paint whatever has nothing left behind it, the farthest first; when every box left waits for another, ringBreak picks one
  const keys = new Float64Array(n), done = new Uint8Array(n);
  let ready = []; for (let i = 0; i < n; i++) if (!wait[i]) ready.push(i);
  for (let k = 0; k < n; k++) {
    let at = -1;
    if (ready.length) { for (let q = 0; q < ready.length; q++) if (at < 0 || near[ready[q]] > near[ready[at]]) at = q; const i = ready[at]; ready[at] = ready[ready.length - 1]; ready.pop(); at = i; }
    else at = ringBreak(done, wait, sure, under, near);
    done[at] = 1; keys[at] = (n - k) * 1000;
    for (const q of over[at]) { const j = q >> 1; sure[j] -= q & 1; if (--wait[j] === 0 && !done[j]) ready.push(j); }
  }
  CLASSIC_ORD.set(car.body, {n, ck, cu, cv, cz, keys});
  return keys;
}
