/* ---------- The radio's band: instruments, song compiler and player ---------- */
// Everything is synthesized; no audio files. A song (radio-songs.js) is text: chords, drum patterns and melodies.
// rCompile turns it into a flat, time-sorted list of notes; RadioPlayer schedules that list on any AudioContext, live or
// offline. Plucked, struck and drum sounds are rendered once per pitch into small buffers (rBuf) and replayed, which is
// cheap enough to run under a game; held sounds (strings, steel, horns, synths) are live oscillators.
const R_SR = 44100, R_PC = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
const rNote = s => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); if (!m) throw new Error('bad note ' + s); return 12 * (+m[3] + 1) + R_PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
const rHz = m => 440 * Math.pow(2, (m - 69) / 12);
const R_QUAL = {'': [0, 4, 7], m: [0, 3, 7], 5: [0, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 9: [0, 4, 7, 10, 14],
  maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], m11: [0, 3, 7, 10, 14, 17], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], sus4: [0, 5, 7], sus2: [0, 2, 7], '7sus4': [0, 5, 7, 10], '9sus4': [0, 5, 7, 10, 14],
  13: [0, 4, 7, 10, 14, 21], 69: [0, 4, 7, 9, 14], dim: [0, 3, 6], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], '7b9': [0, 4, 7, 10, 13], '7#9': [0, 4, 7, 10, 15], aug: [0, 4, 8]};
function rChord(s) {
  const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(s), pc = n => (R_PC[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? 11 : 0)) % 12;
  if (!m || !R_QUAL[m[2]]) throw new Error('bad chord ' + s);
  const root = pc(m[1]);
  return {name: s, root, iv: R_QUAL[m[2]], pcs: R_QUAL[m[2]].map(i => (root + i) % 12), bass: m[3] ? pc(m[3]) : root};
}
const rUp = (pc, lo) => lo + (((pc - lo) % 12) + 12) % 12;   // the lowest note of that name at or above lo
// Close voicing inside the octave above lo, so chords move by the smallest steps on their own. Full chords leave the root
// (and past five notes the fifth) to the bass
function rVoice(ch, lo, rootless) {
  let iv = ch.iv.slice();
  if (rootless && iv.length >= 4) iv = iv.filter(i => i !== 0);
  if (iv.length >= 5) iv = iv.filter(i => i !== 7);
  return [...new Set(iv.map(i => rUp((ch.root + i) % 12, lo)))].sort((a, b) => a - b);
}
// The same chord on a guitar: each string at its lowest fret (from cap up) that is in the chord, from the bass note up
function rGuitar(ch, cap = 0) {
  const out = []; let on = false;
  for (const s of [40, 45, 50, 55, 59, 64]) {
    if (!on) { const b = rUp(ch.bass, s + cap); if (b - s - cap > 4) continue; out.push(b); on = true; continue; }
    let best = 99; for (const p of ch.pcs) best = Math.min(best, rUp(p, s + cap));
    if (best > out[out.length - 1]) out.push(best);
  }
  return out;
}
function rRand(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

/* ----- from text to notes ----- */
// song: {id, title, by, bpm, meter (beats, 4), sw: [unit, amount] (swing: 8 or 16, and how far the off note is pushed),
//   ch: {channel: {i: instrument, k: kind, g: level, p: pan, r: reverb, d: echo, lo, ...}}, sec: {name: {ch: 'G|C D|...', on: {channel: pattern}, like}}, form: 'I V C ...'}
// kinds: drums  'k:x...x... s:....x...'   comp / pow / bass / strum  one character a sixteenth (- holds, . rests)
//        arp    digits pick chord notes   pad  the whole chord held   walk  a jazz bass   mel  'D5:4 B4:2 -:2|...'   harm  a line above another channel's
function rCompile(song) {
  if (song._c) return song._c;
  const spb = (song.meter || 4) * 4, six = 60 / song.bpm / 4, rnd = rRand(rHash(song.id)), ev = [], marks = [], errs = [];
  const [su, sa] = song.sw || [8, 0];
  const warp = s => { const u = su === 8 ? 4 : 2, b = Math.floor(s / u) * u, x = s - b, h = u / 2, mid = h * (1 + sa * 1); return b + (x <= h ? x * mid / h : mid + (x - h) * (u - mid) / h); };
  const hum = song.hum ?? 0.005;
  const T = (bar, s) => (bar * spb + warp(s)) * six;
  const secOf = n => { const S = song.sec[n]; if (!S) throw new Error(song.id + ': no section ' + n); if (!S.like) return S; const B = secOf(S.like); return {...B, ...S, on: {...B.on, ...S.on}}; };
  let bar0 = 0; const form = song.form.split(/\s+/);
  form.forEach((name, fi) => {
    const S = secOf(name), bars = S.ch.split('|').map(b => b.trim().split(/\s+/).map(rChord)), n = bars.length;
    marks.push({t: bar0 * spb * six, name: S.name || name, bars: n});
    const chordAt = (bar, s) => { const B = bars[Math.min(n - 1, bar)]; return B[Math.min(B.length - 1, Math.floor(s / spb * B.length))]; };
    const nextRoot = (bar, s) => { const B = bars[bar], i = Math.floor(s / spb * B.length); return i + 1 < B.length ? B[i + 1] : bar + 1 < n ? bars[bar + 1][0] : rChord(secOf(form[(fi + 1) % form.length]).ch.split('|')[0].trim().split(/\s+/)[0]); };
    const put = (cn, bar, s, m, len, v, x) => { const t = T(bar0 + bar, s); ev.push({t: Math.max(0, t + (rnd() - 0.5) * 2 * hum + (song.ch[cn].late || 0)), ch: cn, m, d: Math.max(0.03, T(bar0 + bar, s + len) - t), v: v * (0.92 + rnd() * 0.16), ...x}); };
    // a line of text notes: [bar, step, note, length, flags]
    const line = (txt, cn) => {
      const out = [], B = txt.trim().split('|'); 
      for (let b = 0; b < n; b++) {
        let s = 0;
        for (const tok of B[b % B.length].trim().split(/\s+/)) {
          const m = /^([\/>]?)([A-G][#b]?\d|-|~):(\d+)$/.exec(tok); if (!m) { errs.push(`${song.id} ${name} ${cn} bar ${b + 1}: "${tok}"`); continue; }
          const L = +m[3];
          if (m[2] === '~') { if (out.length) out[out.length - 1][3] += L; }
          else if (m[2] !== '-') out.push([b, s, rNote(m[2]), L, m[1]]);
          s += L;
        }
        if (s !== spb) errs.push(`${song.id} ${name} ${cn} bar ${b + 1}: ${s} sixteenths, not ${spb}`);
      }
      return out;
    };
    for (const [cn, pat] of Object.entries(S.on)) {
      if (!pat) continue;
      const C = song.ch[cn]; if (!C) { errs.push(`${song.id} ${name}: no channel ${cn}`); continue; }
      const k = C.k, lo = C.lo || 55, txt = (song.pat && song.pat[pat]) || pat;
      if (k === 'drums') {
        const lanes = p => p.trim().split(/\s+/).map(l => l.split(':')), main = lanes(txt), fill = song.fill && S.fill !== false ? lanes(song.fill) : null;
        for (let b = 0; b < n; b++) {
          const L = fill && b === n - 1 && n > 2 ? fill : main;
          if (b === 0 && S.crash !== false && fi && song.fill) put(cn, b, 0, 'c', 8, 0.75);
          for (const [d, p] of L) for (let s = 0; s < spb; s++) { const q = p[(L === fill ? s : b * spb + s) % p.length]; if (q !== '.') put(cn, b, s, d, 2, q === 'X' ? 1 : q === 'o' ? 0.38 : 0.72); }
        }
        continue;
      }
      if (k === 'mel') { let pv = null; for (const [b, s, m, L, f] of line(txt, cn)) { put(cn, b, s, m, L * (C.leg || 0.94), 0.8 + (s % 8 === 0 ? 0.1 : 0), {sl: f === '/' ? (pv !== null ? pv : m - 2) : f === '>' ? m - 2 : null}); pv = m; } continue; }
      if (k === 'harm') { for (const [b, s, m, L, f] of line((song.pat && song.pat[S.on[pat]]) || S.on[pat], pat)) { const c = chordAt(b, s); let h = m + 3; while (!c.pcs.includes(h % 12)) h++; if (h - m > 9) h = m + 4; put(cn, b, s, h - (C.under ? 12 : 0), L * 0.94, 0.7, {sl: f ? h - 2 : null}); } continue; }
      if (k === 'walk') {
        let last = null;
        for (let b = 0; b < n; b++) for (let q = 0; q < spb; q += 4) {
          const c = chordAt(b, q), nx = nextRoot(b, q), split = bars[b].length > 1, pos = split ? q % 8 / 4 : q / 4, end = split ? pos === 1 : q === spb - 4;
          let m;
          if (pos === 0) m = rUp(c.bass, C.lo || 29);
          else if (end) { const r = rUp(nx.bass, C.lo || 29); m = r + (last > r ? 1 : -1); if (rnd() < 0.3) m = rUp((nx.bass + 7) % 12, C.lo || 29); }
          else { const o = c.pcs.slice(1, 4).map(p => rUp(p, (C.lo || 29) + (pos === 1 ? 2 : 4))); m = o[Math.floor(rnd() * o.length)]; if (m === last) m = o[(o.indexOf(m) + 1) % o.length]; }
          put(cn, b, q, m, 3.8, 0.8); last = m;
          if (rnd() < 0.12) put(cn, b, q + 2, m, 1.2, 0.35);
        }
        continue;
      }
      if (k === 'pad') { for (let b = 0; b < n; b++) { const B = bars[b], w = spb / B.length; if (B.length === 1 && b && bars[b - 1].length === 1 && bars[b - 1][0].name === B[0].name && b % 4) continue; B.forEach((c, i) => { let L = w; if (B.length === 1) while (b + L / spb < n && (b + L / spb) % 4 && bars[b + L / spb].length === 1 && bars[b + L / spb][0].name === c.name) L += spb; for (const m of rVoice(c, lo, C.rl)) put(cn, b, i * w, m, L * 0.98, 0.7); }); } continue; }
      // the step patterns: a character starts a note, - holds it, . is silence
      const p = txt.replace(/\s+/g, '');
      if (p.length % spb && spb % p.length) errs.push(`${song.id} ${name} ${cn}: pattern of ${p.length}`);
      for (let b = 0; b < n; b++) for (let s = 0; s < spb; s++) {
        const at = b * spb + s, q = p[at % p.length]; if (q === '.' || q === '-') continue;
        let L = 1; while (p[(at + L) % p.length] === '-' && L < spb * 2) L++;
        const c = chordAt(b, s), v = /[XDU]/.test(q) ? 0.95 : /[oud]/.test(q) ? 0.55 : 0.75;
        if (k === 'bass') { const r = rUp(c.bass, C.lo || 28); let m = r; if (q === '5') { m = rUp((c.root + (c.iv.find(i => i >= 6 && i <= 8) || 7)) % 12, r); if (m > r + 7) m -= 12; } else if (q === '3') m = rUp(c.pcs[1], r); else if (q === '7') m = rUp((c.root + 10) % 12, r); else if (q === '6') m = rUp((c.root + 9) % 12, r); else if (q === '8') m = r + 12; else if (q === 'a') { const g = rUp(nextRoot(b, s).bass, C.lo || 28); m = g + (r > g ? 1 : -1); } put(cn, b, s, m, L * 0.96, 0.8); }
        else if (k === 'boog') { const r = rUp(c.root, C.lo || 40), six = s % 8 >= 4; put(cn, b, s, r, L * 0.8, v); put(cn, b, s, r + (six ? 9 : 7), L * 0.8, v); }
        else if (k === 'pow') { const r = rUp(c.root, lo); for (const m of q === 'o' ? [r, r + 7] : [r, r + 7, r + 12]) put(cn, b, s, m, q === 'o' ? Math.min(L, 0.9) : L * 0.97, v, {mute: q === 'o'}); }
        else if (k === 'strum') { const G = rGuitar(c, C.cap || 0), up = /[uU]/.test(q), H = up ? G.slice(-4).reverse() : G; H.forEach((m, i) => { put(cn, b, s, m, L, v * (up ? 0.75 : 1) * (1 - i * 0.03)); ev[ev.length - 1].t += i * (up ? 0.007 : 0.011); }); }
        else if (k === 'arp') { const V = C.gtr ? rGuitar(c, C.cap || 0) : rVoice(c, lo, C.rl), i = parseInt(q, 36); put(cn, b, s, V[i % V.length] + 12 * Math.floor(i / V.length), L * (C.leg || 1.8), 0.7 + (s % 8 === 0 ? 0.15 : 0)); }
        else for (const m of rVoice(c, lo, C.rl)) put(cn, b, s, m, L * 0.95, v);
      }
    }
    bar0 += n;
  });
  ev.sort((a, b) => a.t - b.t);
  const len = bar0 * spb * six + (song.tail ?? 2.2);
  return song._c = {ev, len, marks, errs, bars: bar0};
}

/* ----- struck and plucked sounds, rendered to buffers ----- */
function rNorm(a, pk = 0.9) { let m = 1e-9; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i])); const g = pk / m, n = a.length, f = Math.min(400, n >> 2); for (let i = 0; i < n; i++) a[i] *= g; for (let i = 0; i < f; i++) a[n - 1 - i] *= i / f; return a; }
// A plucked string (Karplus-Strong with a fractional delay): t60 the ring, br how bright the pick, soft how fast the top dies, pk where it is picked
function rString(m, o) {
  const f = rHz(m), n = Math.floor(R_SR * o.sec), a = new Float32Array(n), rnd = rRand(m * 7919 + 13), b = o.soft, per = R_SR / f - b, N = Math.floor(per - 0.3), fr = per - N, ap = (1 - fr) / (1 + fr);
  const g = Math.pow(10, -3 / (f * o.t60 * Math.pow(2, (52 - m) / 30))), D = new Float32Array(N), ex = new Float32Array(N); let lp = 0;
  for (let i = 0; i < N; i++) { lp += o.br * ((rnd() * 2 - 1) - lp); ex[i] = lp; }
  const pp = Math.max(1, Math.floor(N * o.pk)); let mean = 0; for (let i = 0; i < N; i++) { D[i] = ex[i] - ex[(i + N - pp) % N]; mean += D[i]; } mean /= N; for (let i = 0; i < N; i++) D[i] -= mean;
  let p = 0, x1 = 0, ax = 0, ay = 0;
  for (let i = 0; i < n; i++) { const x = D[p], y = g * ((1 - b) * x + b * x1); x1 = x; const z = ap * (y - ay) + ax; ax = y; ay = z; D[p] = z; a[i] = x; if (++p === N) p = 0; }
  if (o.body) { let l = 0, h = 0, l2 = 0, h2 = 0; const w1 = 2 * Math.sin(Math.PI * 105 / R_SR), w2 = 2 * Math.sin(Math.PI * 210 / R_SR); for (let i = 0; i < n; i++) { const x = a[i]; h += w1 * (x - l - 0.25 * h); l += w1 * h; h2 += w2 * (x - l2 - 0.3 * h2); l2 += w2 * h2; a[i] = x + o.body * (h * 0.5 + h2 * 0.4); } }
  return rNorm(a);
}
// A sum of decaying partials: [frequency ratio, level, t60]
function rPartials(m, sec, list, att = 0.002) {
  const f = rHz(m), n = Math.floor(R_SR * sec), a = new Float32Array(n);
  for (const [r, g, t] of list) { const w = 2 * Math.PI * f * r / R_SR; if (w > 2.7 || g < 1e-4) continue; const k = 2 * Math.cos(w), d = Math.pow(10, -3 / (t * R_SR)); let y1 = 0, y2 = -Math.sin(w), e = g; for (let i = 0; i < n; i++) { a[i] += y1 * e; const y = k * y1 - y2; y2 = y1; y1 = y; e *= d; } }
  const A = Math.floor(att * R_SR); for (let i = 0; i < A; i++) a[i] *= i / A;
  return rNorm(a);
}
const R_PLUCK = {
  ac: m => rString(m, {sec: 2.2, t60: 3.2, br: 0.62, soft: 0.32, pk: 0.17, body: 1}),
  tele: m => rString(m, {sec: 2.2, t60: 4, br: 0.75, soft: 0.28, pk: 0.09}),
  clean: m => rString(m, {sec: 2.6, t60: 4.5, br: 0.38, soft: 0.4, pk: 0.22}),
  jazzgtr: m => rString(m, {sec: 1.8, t60: 3, br: 0.16, soft: 0.48, pk: 0.33}),
  nylon: m => rString(m, {sec: 1.8, t60: 2.4, br: 0.22, soft: 0.46, pk: 0.27, body: 1.2}),
  elec: m => rString(m, {sec: 3.2, t60: 9, br: 0.6, soft: 0.3, pk: 0.13}),
  mute: m => rString(m, {sec: 0.35, t60: 0.35, br: 0.4, soft: 0.45, pk: 0.13}),
  banjo: m => rString(m, {sec: 0.9, t60: 0.95, br: 0.85, soft: 0.2, pk: 0.08, body: 0.3}),
  bass: m => rString(m, {sec: 2, t60: 3.4, br: 0.2, soft: 0.42, pk: 0.2}),
  upright: m => rString(m, {sec: 1.4, t60: 1.5, br: 0.12, soft: 0.48, pk: 0.3, body: 1.4}),
  harp: m => rString(m, {sec: 2.6, t60: 4, br: 0.3, soft: 0.4, pk: 0.4, body: 0.5}),
  piano: m => {
    const L = [], top = Math.max(3, Math.min(26, Math.floor(7500 / rHz(m)))), T = 9 * Math.pow(2, (48 - m) / 18);
    for (let k = 1; k <= top; k++) { const r = k * Math.sqrt(1 + 0.00035 * k * k), g = Math.pow(k, -1.15) * Math.exp(-k * 0.055 * Math.pow(2, (m - 60) / 24)) * (0.25 + Math.abs(Math.sin(k * Math.PI / 7.6))), t = T / (1 + 0.32 * k); L.push([r * 0.9997, g * 0.6, t], [r * 1.0004, g * 0.42, t * 0.8]); }
    const a = rPartials(m, 3.2, L, 0.003), rnd = rRand(m); let l = 0; for (let i = 0; i < 1800; i++) { l += 0.12 * (rnd() * 2 - 1 - l); a[i] += l * 0.35 * (1 - i / 1800) ** 2; } return a; },
  rhodes: m => { const f = rHz(m), n = Math.floor(R_SR * 2.8), a = new Float32Array(n), w = 2 * Math.PI * f / R_SR; for (let i = 0; i < n; i++) { const t = i / R_SR, e = Math.exp(-t * (1.3 + m / 90)), ix = (0.25 + 1.5 * Math.exp(-t * 5)) * Math.pow(2, (55 - m) / 30); a[i] = e * Math.sin(w * i + ix * Math.sin(w * i)) + 0.11 * Math.exp(-t * 14) * Math.sin(w * 14 * i) * (f < 1200 ? 1 : 0) + 0.1 * e * Math.sin(w * 2 * i); } return rNorm(a); },
  vib: m => rPartials(m, 3, [[1, 1, 5], [3.98, 0.22, 1.1], [9.6, 0.06, 0.3]], 0.002),
  marimba: m => rPartials(m, 1.2, [[1, 1, 1.1 * Math.pow(2, (60 - m) / 20)], [3.93, 0.3, 0.25], [9.2, 0.12, 0.08]], 0.002),
  bell: m => rPartials(m, 2.6, [[1, 1, 3], [2.005, 0.5, 2], [3.01, 0.22, 1.2], [4.2, 0.2, 0.8], [6.8, 0.08, 0.4]], 0.002),
  pluck: m => { const L = []; for (let k = 1; k < Math.min(30, 9000 / rHz(m)); k++) L.push([k * 1.0015, 0.5 / k, 1.6 / (1 + 0.45 * k)], [k * 0.9985, 0.5 / k, 1.6 / (1 + 0.45 * k)]); return rPartials(m, 1.1, L); },
};
// Drums: a body that drops in pitch plus shaped noise. {f0 start pitch, f1 end pitch, fk its fall, bt body t60, n noise level, nt its t60, hp / lp its band, len}
function rDrum(o) {
  const n = Math.floor(R_SR * o.len), a = new Float32Array(n), rnd = rRand(rHash(JSON.stringify(o))); let ph = 0, l1 = 0, l2 = 0, h = 0, h2 = 0; const kl = 1 - Math.exp(-2 * Math.PI * (o.lp || 16000) / R_SR), kh = 1 - Math.exp(-2 * Math.PI * (o.hp || 200) / R_SR);
  const met = o.metal ? [2.0, 3.01, 4.17, 5.43, 6.79, 8.21].map(r => r * o.metal) : null;
  for (let i = 0; i < n; i++) {
    const t = i / R_SR; let y = 0;
    if (o.f0) { ph += 2 * Math.PI * (o.f1 + (o.f0 - o.f1) * Math.exp(-t * o.fk)) / R_SR; y += Math.sin(ph) * Math.pow(10, -3 * t / o.bt) * (o.b ?? 1); }
    if (o.n) { let x = rnd() * 2 - 1; if (met) { let s = 0; for (const f of met) s += Math.sin(2 * Math.PI * f * t) > 0 ? 1 : -1; x = x * 0.55 + s * 0.16; } l1 += kl * (x - l1); l2 += kl * (l1 - l2); h += kh * (l2 - h); h2 += kh * (l2 - h - h2); let e = Math.pow(10, -3 * t / o.nt); if (o.clap) e = t < 0.03 ? Math.pow(10, -3 * (t % 0.011) / 0.03) : Math.pow(10, -3 * (t - 0.03) / o.nt); if (o.sw) e *= Math.min(1, t / o.sw); y += (l2 - h - h2) * e * o.n; }
    a[i] = o.sat ? Math.tanh(y * o.sat) : y;
  }
  return rNorm(a);
}
const R_KITS = {
  rock: {k: {f0: 150, f1: 52, fk: 38, bt: 0.32, n: 0.35, nt: 0.03, hp: 1500, len: 0.4, sat: 1.4}, s: {f0: 260, f1: 185, fk: 40, bt: 0.2, b: 0.7, n: 1.6, nt: 0.26, hp: 900, lp: 9000, len: 0.35, sat: 1.2}},
  brush: {k: {f0: 110, f1: 55, fk: 30, bt: 0.28, n: 0.1, nt: 0.03, hp: 800, len: 0.35}, s: {f0: 220, f1: 190, fk: 30, bt: 0.08, b: 0.25, n: 1.2, nt: 0.22, sw: 0.012, hp: 1300, lp: 7000, len: 0.3}},
  jazz: {k: {f0: 95, f1: 58, fk: 25, bt: 0.3, n: 0.06, nt: 0.03, hp: 700, len: 0.35}, s: {f0: 240, f1: 200, fk: 30, bt: 0.1, b: 0.3, n: 1, nt: 0.24, sw: 0.015, hp: 1100, lp: 6500, len: 0.3}},
  synth: {k: {f0: 190, f1: 46, fk: 34, bt: 0.42, n: 0.3, nt: 0.015, hp: 2000, len: 0.5, sat: 1.6}, s: {f0: 240, f1: 170, fk: 30, bt: 0.24, b: 0.6, n: 2, nt: 0.5, hp: 700, lp: 8500, len: 0.6, sat: 1.3}},
  hop: {k: {f0: 120, f1: 47, fk: 26, bt: 0.4, n: 0.15, nt: 0.02, hp: 700, lp: 3500, len: 0.5, sat: 1.8}, s: {f0: 230, f1: 175, fk: 35, bt: 0.13, b: 0.5, n: 1.6, nt: 0.2, hp: 800, lp: 5500, len: 0.3, sat: 1.4}},
};
const R_DRUMS = {h: {n: 1, nt: 0.07, hp: 6500, metal: 310, len: 0.1}, o: {n: 1, nt: 0.45, hp: 6000, metal: 310, len: 0.45}, r: {n: 1, nt: 1.1, hp: 4800, metal: 420, len: 1.2, f0: 720, f1: 720, fk: 1, bt: 0.35, b: 0.1}, c: {n: 1, nt: 1.9, hp: 3200, metal: 270, len: 2},
  i: {n: 1, nt: 0.24, sw: 0.02, hp: 5200, len: 0.28}, t: {f0: 210, f1: 140, fk: 14, bt: 0.45, n: 0.12, nt: 0.05, len: 0.5}, m: {f0: 160, f1: 100, fk: 14, bt: 0.5, n: 0.12, nt: 0.05, len: 0.55}, f: {f0: 120, f1: 72, fk: 14, bt: 0.6, n: 0.12, nt: 0.05, len: 0.65},
  x: {f0: 900, f1: 840, fk: 40, bt: 0.05, n: 0.5, nt: 0.03, hp: 1800, len: 0.08}, p: {n: 1, nt: 0.22, hp: 900, lp: 5200, clap: 1, len: 0.32}, z: {n: 1, nt: 0.06, sw: 0.02, hp: 5500, len: 0.1}, w: {f0: 420, f1: 300, fk: 22, bt: 0.13, n: 0.08, nt: 0.02, len: 0.18}, y: {f0: 300, f1: 205, fk: 18, bt: 0.2, n: 0.08, nt: 0.03, len: 0.25}};
const R_DLEV = {k: 1, s: 0.75, h: 0.22, o: 0.22, r: 0.24, c: 0.32, i: 0.2, t: 0.6, m: 0.65, f: 0.7, x: 0.4, p: 0.55, z: 0.2, w: 0.45, y: 0.5, '#': 0.6};
const R_BUFS = new Map();   // every rendered sound, oldest first; the oldest go once there are too many
function rSound(kind, m) {
  if (m !== '#') return typeof m === 'string' ? rDrum((R_KITS[kind] || {})[m] || R_DRUMS[m]) : R_PLUCK[kind](m);
  const a = new Float32Array(R_SR * 4), rnd = rRand(77); let l = 0;   // a record's crackle
  for (let i = 0; i < a.length; i++) { l += 0.02 * (rnd() * 2 - 1 - l); a[i] = l * 0.5; if (rnd() < 0.0003) { const g = rnd() ** 3; for (let j = 0; j < 40 && i + j < a.length; j++) a[i + j] += (rnd() * 2 - 1) * g * Math.exp(-j / 9); } }
  return rNorm(a);
}
function rKeep(key, a) {
  const b = new AudioBuffer({length: a.length, sampleRate: R_SR, numberOfChannels: 1}); b.copyToChannel(a, 0);
  R_BUFS.set(key, b); if (R_BUFS.size > 240) R_BUFS.delete(R_BUFS.keys().next().value);
  return b;
}
function rBuf(kind, m) {
  const key = kind + m, b = R_BUFS.get(key);
  if (!b) return rKeep(key, rSound(kind, m));
  R_BUFS.delete(key); R_BUFS.set(key, b); return b;
}
// The same rendering on a thread of its own (a piano note takes about 15 ms, a whole frame of the game): rAsk starts one
// if it is not there yet and says whether it is. The worker is given these functions as text. Where a page allows no
// workers R_WORK is null and rAsk renders on the spot
let R_WORK; const R_ASKED = new Set();
function rWorker() {
  try {
    const src = `const R_SR = ${R_SR}, rHz = ${rHz}, rHash = ${rHash}, R_KITS = ${JSON.stringify(R_KITS)}, R_DRUMS = ${JSON.stringify(R_DRUMS)}, R_PLUCK = {${Object.entries(R_PLUCK).map(([k, f]) => k + ': ' + f).join(',')}};
${[rRand, rNorm, rString, rPartials, rDrum, rSound].join('\n')}
onmessage = e => { const a = rSound(...e.data); postMessage([e.data[0] + e.data[1], a], [a.buffer]); };`;
    const url = URL.createObjectURL(new Blob([src], {type: 'text/javascript'})), w = new Worker(url);
    w.onmessage = e => { R_ASKED.delete(e.data[0]); if (!R_BUFS.has(e.data[0])) rKeep(...e.data); };
    w.onerror = () => { R_WORK = null; R_ASKED.clear(); };
    return w;
  } catch (e) { return null; }
}
function rAsk(kind, m) {
  const key = kind + m; if (R_BUFS.has(key)) { rBuf(kind, m); return true; }
  if (R_WORK === undefined) R_WORK = rWorker();
  if (!R_WORK) { rBuf(kind, m); return true; }
  if (!R_ASKED.has(key)) { R_ASKED.add(key); R_WORK.postMessage([kind, m]); }
  return false;
}

/* ----- held sounds: live oscillators ----- */
// w waves, det spread (cents), f / fe filter base and envelope reach (times the note), fd its fall, a / r attack and release, s sustain, vib [rate, cents, delay], br breath, gl glide time
const R_HELD = {
  steel: {w: ['sawtooth', 'triangle'], det: 3, f: 3.5, fe: 2, fd: 0.5, a: 0.05, r: 0.25, s: 0.85, vib: [5.2, 16, 0.25], gl: 0.09},
  fiddle: {w: ['sawtooth', 'sawtooth'], det: 5, f: 5, fe: 1.5, fd: 0.3, a: 0.045, r: 0.1, s: 0.9, vib: [5.8, 20, 0.18], gl: 0.05},
  strings: {w: ['sawtooth', 'sawtooth', 'sawtooth'], det: 14, f: 4, fe: 0, fd: 1, a: 0.35, r: 0.6, s: 1, vib: [4.8, 7, 0.4]},
  organ: {w: ['organ'], det: 0, f: 14, fe: 0, fd: 1, a: 0.012, r: 0.06, s: 1, vib: [6.4, 9, 0]},
  sax: {w: ['sawtooth', 'square'], det: 4, f: 3.2, fe: 2.2, fd: 0.35, a: 0.04, r: 0.12, s: 0.85, vib: [5, 22, 0.3], br: 0.09, gl: 0.045},
  trumpet: {w: ['sawtooth'], det: 0, f: 3, fe: 3.2, fd: 0.25, a: 0.035, r: 0.12, s: 0.85, vib: [5.1, 18, 0.35], br: 0.03, gl: 0.035},
  flute: {w: ['triangle', 'sine'], det: 3, f: 6, fe: 0, fd: 1, a: 0.06, r: 0.14, s: 0.95, vib: [5, 15, 0.2], br: 0.16, gl: 0.03},
  lead: {w: ['sawtooth', 'sawtooth', 'square'], det: 11, f: 3.5, fe: 4, fd: 0.35, a: 0.01, r: 0.22, s: 0.8, vib: [5.5, 14, 0.3], gl: 0.05},
  soft: {w: ['triangle', 'sawtooth'], det: 7, f: 2.6, fe: 1.4, fd: 0.4, a: 0.02, r: 0.25, s: 0.85, vib: [5, 12, 0.3], gl: 0.06},
  pad: {w: ['sawtooth', 'sawtooth'], det: 17, f: 2.6, fe: 2, fd: 2, a: 0.5, r: 0.9, s: 0.9},
  warm: {w: ['triangle', 'triangle'], det: 9, f: 5, fe: 0, fd: 1, a: 0.7, r: 1.2, s: 1},
  brass: {w: ['sawtooth', 'sawtooth'], det: 9, f: 2.5, fe: 5, fd: 0.4, a: 0.03, r: 0.2, s: 0.75},
  sbass: {w: ['sawtooth', 'square'], det: 5, f: 2.5, fe: 7, fd: 0.13, a: 0.004, r: 0.06, s: 0.7},
  sub: {w: ['sine', 'triangle'], det: 0, f: 6, fe: 0, fd: 1, a: 0.008, r: 0.08, s: 0.9, gl: 0.04},
};
// (levels set from offline measurements, so that a lead sits 4-8 dB over the band)
const R_HLEV = {strings: 0.13, organ: 0.17, pad: 0.13, warm: 0.18, brass: 0.17, sbass: 0.27, sub: 0.21, steel: 0.18, fiddle: 0.145, sax: 0.135, trumpet: 0.17, flute: 0.19, lead: 0.17, soft: 0.2};
const R_SLEV = {banjo: 2, tele: 1.5, jazzgtr: 1.7, nylon: 1.5, ac: 1.25, clean: 1.3, bass: 1.6, upright: 1.7, harp: 1.4, piano: 1.35, rhodes: 1.25, vib: 1.3, marimba: 1.3, pluck: 1.4, bell: 1.2};
// What each instrument goes through on its way to the mix: hp / lp cuts, pk [Hz, Q, dB] body peaks, dist drive, trem [rate, depth], cho chorus
const R_AMP = {
  steel: {pk: [[1200, 1.2, 4]], lp: 5200, hp: 150}, fiddle: {pk: [[480, 2, 4], [1250, 2, 4], [2800, 1.5, 3]], hp: 180, lp: 7000}, sax: {pk: [[620, 2, 5], [1500, 2.5, 4]], lp: 5200, hp: 120}, trumpet: {pk: [[1500, 3, 8]], hp: 500, lp: 5200},
  tele: {pk: [[2200, 1, 4]], hp: 120, lp: 7000}, clean: {cho: 1, hp: 100}, elec: {dist: 1, hp: 85, lp: 4300, pk: [[750, 0.8, -3], [2400, 1.2, 5]]}, crunch: {dist: 0.4, hp: 95, lp: 4800, pk: [[1800, 1, 3]]}, solo: {dist: 1.4, hp: 180, lp: 4200, pk: [[1100, 1, 4]]},
  surf: {hp: 160, lp: 5500, trem: [5.5, 0.25], pk: [[2600, 1, 4]]}, rhodes: {trem: [4.6, 0.3], hp: 70, lp: 6500}, vib: {trem: [4.8, 0.35]}, pad: {cho: 1, hp: 140}, strings: {hp: 160, lp: 6500}, organ: {cho: 0.7, hp: 110, lp: 5500}, ac: {hp: 95, pk: [[3500, 0.8, 3]]}, nylon: {hp: 90}, bass: {lp: 2600, hp: 32}, upright: {lp: 2200, hp: 34}, dusty: {lp: 2600, hp: 160, trem: [3.9, 0.15]}, sub: {lp: 900}, lead: {hp: 200}, soft: {hp: 150}, brass: {hp: 160},
};
const R_SAMPLE = {crunch: 'elec', solo: 'elec', surf: 'clean', dusty: 'rhodes'};   // amps that borrow another instrument's strings

/* ----- the player ----- */
// Each song's level, measured so that they all sound about as loud
const R_GAIN = {gravel: 1.14, fairwaltz: 1.38, tailgate: 1.12, badroad: 1, burnlot: 0.94, sodium: 0.97, exit24: 1.05, chrome: 0.92, lotmoon: 1.03, ginos2am: 1.32, rosabossa: 1.1, cornerstore: 1.1, raindelay: 1.2, firstfrost: 1.5, notchair: 1.4, fieldnotes: 1.25,
  'id-cedar': 1.25, 'id-anvil': 1.2, 'id-midnight': 1.4, 'id-blue': 1.25, 'id-low': 1.6, 'id-foot': 1.8};
class RadioPlayer {
  constructor(c, out) {
    this.c = c; this.out = out; this.song = null; this.live = new Set(); this.lfos = []; this.off = {}; this.lev = {};
    const sr = c.sampleRate, n = sr * 2.4 | 0, ir = new AudioBuffer({length: n, sampleRate: sr, numberOfChannels: 2});   // (a reverb's sound has to match the context's rate)
    for (let ch = 0; ch < 2; ch++) { const a = ir.getChannelData(ch), rnd = rRand(5 + ch); let l = 0; for (let i = 0; i < n; i++) { const t = i / sr; l += (0.75 - 0.6 * i / n) * (rnd() * 2 - 1 - l); a[i] = t < 0.012 ? 0 : l * Math.pow(10, -3 * t / 2.1); } }
    this.ir = ir;
  }
  // Start a song at a point in it. Everything it needs hangs off this.bus, so a stop drops the lot
  play(song, from = 0, at = this.c.currentTime + 0.08) {
    this.stop(); const c = this.c, S = this.song = song, C = this.comp = rCompile(song);
    this.t0 = at - from; this.i = 0; while (this.i < C.ev.length && C.ev[this.i].t < from) this.i++;
    const bus = this.bus = c.createGain(); bus.gain.value = 1; 
    const mix = c.createGain(); mix.gain.value = (R_GAIN[S.id] || 1) * 0.55; const cmp = c.createDynamicsCompressor(); cmp.threshold.value = -16; cmp.ratio.value = 3; cmp.attack.value = 0.012; cmp.release.value = 0.2; cmp.knee.value = 8;
    mix.connect(cmp); cmp.connect(bus); bus.connect(this.out);
    this.duck = c.createGain(); this.duck.connect(mix);
    const rev = this.rev || this.reverb(); this.rev = null; const rg = c.createGain(); rg.gain.value = S.rev ?? 0.5; rev.connect(rg); rg.connect(mix);
    const bt = 60 / S.bpm, dl = c.createDelay(2), dg = c.createGain(), fb = c.createGain(), df = c.createBiquadFilter(); dl.delayTime.value = bt * (S.echo || 0.75); fb.gain.value = 0.34; df.frequency.value = 2600; dg.gain.value = 0.6; dl.connect(df); df.connect(fb); fb.connect(dl); df.connect(dg); dg.connect(mix);
    this.chs = {}; this.lfos = [];
    for (const [cn, d] of Object.entries(S.ch)) {
      const inp = c.createGain(); let x = inp; const A = R_AMP[d.amp || d.i] || {}, to = nd => { x.connect(nd); x = nd; };
      const bq = (type, f, q, g) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; if (g) b.gain.value = g; to(b); };
      if (A.dist) { const g = c.createGain(); g.gain.value = 1 + A.dist * 5; to(g); const w = c.createWaveShaper(), cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const v = (i - 512) / 512 * 4; cv[i] = Math.tanh(v + 0.18) - Math.tanh(0.18); } w.curve = cv; w.oversample = '2x'; const p = c.createGain(); p.gain.value = 0.25; to(p); to(w); const q = c.createGain(); q.gain.value = A.dist < 1 ? 0.45 : 0.32; to(q); }
      if (A.hp || d.hp) bq('highpass', d.hp || A.hp, 0.7); for (const [f, q, g] of A.pk || []) bq('peaking', f, q, g); if (A.lp || d.lp) bq('lowpass', d.lp || A.lp, 0.7);
      if (A.trem) { const g = c.createGain(), o = c.createOscillator(), og = c.createGain(); g.gain.value = 1 - A.trem[1] / 2; o.frequency.value = A.trem[0]; og.gain.value = A.trem[1] / 2; o.connect(og); og.connect(g.gain); o.start(); this.lfos.push(o); to(g); }
      const lev = c.createGain(), pan = c.createStereoPanner(); lev.gain.value = this.level(cn); pan.pan.value = d.p || 0;
      x.connect(lev); lev.connect(pan);
      if (A.cho) for (const sgn of [-1, 1]) { const dy = c.createDelay(0.05), o = c.createOscillator(), og = c.createGain(), pn = c.createStereoPanner(), wg = c.createGain(); dy.delayTime.value = 0.011 + sgn * 0.002; o.frequency.value = 0.6 + sgn * 0.13; og.gain.value = 0.0021; o.connect(og); og.connect(dy.delayTime); pn.pan.value = sgn * 0.8; wg.gain.value = 0.45 * A.cho; lev.connect(dy); dy.connect(wg); wg.connect(pn); pn.connect(d.pu ? this.duck : mix); o.start(); this.lfos.push(o); }
      pan.connect(d.pu ? this.duck : mix);
      if (d.r) { const g = c.createGain(); g.gain.value = d.r; pan.connect(g); g.connect(rev); }
      if (d.d) { const g = c.createGain(); g.gain.value = d.d; pan.connect(g); g.connect(dl); }
      this.chs[cn] = {inp, lev, d};
    }
    this.end = this.t0 + C.len;
    // Coming in part way: notes that are still sounding join in, so a long chord is not missed
    if (from > 0) for (let j = 0; j < this.i; j++) { const e = C.ev[j], left = e.t + e.d - from; if (left > 0.25 && typeof e.m === 'number') this.note({...e, d: left}, at); }
    this.tick();
  }
  level(cn) { return this.off[cn] ? 0 : (this.song.ch[cn].g ?? 1) * (this.lev[cn] ?? 1); }
  relevel() { if (this.song) for (const cn in this.chs) this.chs[cn].lev.gain.setTargetAtTime(this.level(cn), this.c.currentTime, 0.02); }
  stop(fade = 0.04) {
    if (!this.bus) return; const b = this.bus, t = this.c.currentTime, L = [...this.live, ...this.lfos]; this.bus = null; this.song = null; this.live = new Set();
    b.gain.setTargetAtTime(0, t, fade / 3); for (const n of L) { try { n.stop(t + fade + 0.02); } catch (e) {} }
    if (this.c instanceof AudioContext) setTimeout(() => b.disconnect(), fade * 1000 + 100);
  }
  get pos() { return this.song ? this.c.currentTime - this.t0 : 0; }
  // Hand the notes of the next moments to the audio clock, and render the sounds a few seconds ahead, a little at a time
  tick(ahead = 1.6) {
    if (!this.song) return; const E = this.comp.ev, now = this.c.currentTime;
    while (this.i < E.length && this.t0 + E[this.i].t < now + ahead) { const e = E[this.i++], t = this.t0 + e.t; if (t > now - 0.05) this.note(e, Math.max(now, t)); }
    if (ahead < 5) { const T = performance.now(); for (let j = this.i; j < E.length && this.t0 + E[j].t < now + 9 && performance.now() - T < 5; j++) { const q = this.need(E[j], this.song); if (q) rAsk(q[0], q[1]); } }
  }
  // Get ready to play a song from a point in it: its first seconds of sounds and a reverb. True once all are there
  ready(song, from) {
    if (!this.rev) { this.rev = this.reverb(); return false; }
    const T = performance.now(); let all = true;
    for (const e of rCompile(song).ev) {
      if (e.t > from + 3) break; if (e.t + e.d < from - 0.1 && e.t < from - 0.1) continue;
      const q = this.need(e, song); if (q && !rAsk(q[0], q[1])) all = false;
      if (performance.now() - T > 5) return false;
    }
    return all;
  }
  reverb() { const r = this.c.createConvolver(); r.buffer = this.ir; return r; }
  // Which rendered sound a note plays, and how fast (every other key is rendered, the one above it played a little faster)
  need(e, song) {
    const d = song.ch[e.ch]; if (typeof e.m === 'string') return [e.m === '#' || !(R_KITS[d.i] || {})[e.m] ? '' : d.i, e.m, 1];
    const i = R_SAMPLE[d.i] || d.i; if (!R_PLUCK[i]) return null;
    const m = e.m & ~1; return [e.mute ? 'mute' : i, m, Math.pow(2, (e.m - m) / 12)];
  }
  sound(e) { const q = this.need(e, this.song); return q && [rBuf(q[0], q[1]), q[2]]; }
  note(e, t) {
    const c = this.c, ch = this.chs[e.ch], d = ch.d, g = c.createGain(), smp = this.sound(e), keep = n => { this.live.add(n); n.onended = () => { this.live.delete(n); }; };
    g.connect(ch.inp);
    if (smp) {
      const s = c.createBufferSource(); s.buffer = smp[0]; s.playbackRate.value = smp[1]; const v = e.v * (typeof e.m === 'string' ? (R_DLEV[e.m] ?? 0.5) : 0.5 * (R_SLEV[R_SAMPLE[d.i] === 'rhodes' ? 'rhodes' : d.i] || 1));
      if (typeof e.m === 'number' && e.v < 0.65 && !d.dark) { const f = c.createBiquadFilter(); f.frequency.value = 1200 + 5000 * e.v; s.connect(f); f.connect(g); } else s.connect(g);
      if (e.sl) { s.detune.setValueAtTime(Math.max(-300, Math.min(300, (e.sl - e.m) * 100)), t); s.detune.linearRampToValueAtTime(0, t + 0.09); }
      g.gain.setValueAtTime(v, t);
      s.start(t);
      if (typeof e.m === 'number') { g.gain.setValueAtTime(v, t + e.d); g.gain.setTargetAtTime(0, t + e.d, d.rel || 0.07); s.stop(t + e.d + (d.rel || 0.07) * 6); }
      keep(s);
      if (e.m === 'k' && this.song.pump) { const p = this.duck.gain; p.setTargetAtTime(1 - this.song.pump, t, 0.006); p.setTargetAtTime(1, t + 0.07, 0.09); }
      return;
    }
    const I = R_HELD[d.i], f = rHz(e.m), v = e.v * (R_HLEV[d.i] || 0.25), end = t + Math.max(e.d, I.a * 0.8), stop = end + I.r * 5, flt = c.createBiquadFilter(), n = I.w.length;
    const top = x => Math.min(15000, Math.max(60, x)); flt.Q.value = d.q || 0.8;
    flt.frequency.setValueAtTime(top(f * (I.f + I.fe * e.v)), t); if (I.fe) flt.frequency.setTargetAtTime(top(f * I.f), t, I.fd);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + I.a); g.gain.setTargetAtTime(v * I.s, t + I.a, 0.2); g.gain.setTargetAtTime(0, end, I.r);
    flt.connect(g);
    let vib = null; if (I.vib) { const o = c.createOscillator(); vib = c.createGain(); o.frequency.value = I.vib[0]; vib.gain.setValueAtTime(0, t); vib.gain.setTargetAtTime(I.vib[1], t + I.vib[2], 0.15); o.connect(vib); o.start(t); o.stop(stop); keep(o); }
    I.w.forEach((w, i) => {
      const o = c.createOscillator(); if (w === 'organ') o.setPeriodicWave(this.organ || (this.organ = c.createPeriodicWave(new Float32Array(9), new Float32Array([0, 1, 0.8, 0.55, 0.4, 0, 0.18, 0, 0.12])))); else o.type = w;
      if (e.sl && I.gl) { o.frequency.setValueAtTime(rHz(e.sl), t); o.frequency.setTargetAtTime(f, t + 0.01, I.gl / 2.5); } else o.frequency.setValueAtTime(f, t);
      o.detune.value = n > 1 ? (i / (n - 1) * 2 - 1) * I.det : 0; if (vib) vib.connect(o.detune); o.connect(flt); o.start(t); o.stop(stop); keep(o);
    });
    if (I.br) { const s = c.createBufferSource(), b = c.createBiquadFilter(), bg = c.createGain(); if (!this.air) { const a = new Float32Array(R_SR), rnd = rRand(9); for (let i = 0; i < R_SR; i++) a[i] = rnd() * 2 - 1; this.air = new AudioBuffer({length: R_SR, sampleRate: R_SR, numberOfChannels: 1}); this.air.copyToChannel(a, 0); } s.buffer = this.air; s.loop = true; b.type = 'bandpass'; b.frequency.value = Math.min(6000, f * 3); b.Q.value = 0.8; bg.gain.value = I.br * 3; s.connect(b); b.connect(bg); bg.connect(g); s.start(t, (t * 7.3) % 0.9); s.stop(stop); keep(s); }
  }
}
// A whole song (or a stretch of it) as audio, faster than real time
async function rRender(song, from = 0, dur = 0) {
  const C = rCompile(song); dur = Math.min(dur || C.len, C.len - from);
  const c = new OfflineAudioContext(2, Math.ceil(dur * R_SR), R_SR), P = new RadioPlayer(c, c.destination); P.play(song, from, 0); P.tick(1e9);
  return c.startRendering();
}
