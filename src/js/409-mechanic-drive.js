/* ---------- Mechanic games: lining up a transmission or an engine, finding a dead car's fault ---------- */
// Two of the games of 409-mechanic.js, made as those in 409-mechanic-body.js are (its head says how).
const MG_DRIVE = {
  // ---- The input shaft into the clutch. Up and down is the height, left and right the tilt; push once the two center lines are one.
  // Halfway in it meets the splines: then left and right turns the shaft until the teeth drop in. z is how far in it is, 0 to 1
  line: {
    aim: 'raise and tilt it', work: 'push it in', btn: 'Hold to push', key: 0.32, SPL: 0.5, TEETH: 10,
    good: 'It slid home without a scrape.', fair: 'It went in, with some words.', bad: 'Forced in',
    start(D) {
      const s = () => Math.random() < 0.5 ? -1 : 1;
      MG.g = {D, z: 0, dy: 0, tilt: 0, oy: s() * (0.14 + Math.random() * 0.14), ot: s() * (0.035 + Math.random() * 0.04), bind: 0, phi: 0, phi0: 0.13 + Math.random() * 0.36, ph: 'in', t: 0, creak: 0, eng: D.what === 'engine'};
      mgSay(`Get the two center lines to meet, then push.`);
    },
    off() { const G = MG.g, w = G.ph === 'in' ? 0.012 * Math.sin(G.t * 0.9) * G.z * 2 : 0; return [G.dy - G.oy - w, G.tilt - G.ot]; },
    ok() { const [a, b] = this.off(); return Math.abs(a) < 0.04 && Math.abs(b) < 0.02; },
    turn() { const G = MG.g, p = 2 * Math.PI / this.TEETH, e = ((G.phi + G.phi0) % p + p * 1.5) % p - p / 2; return e; },   // how far the teeth are from the gaps
    step(dt, press, fresh) {
      const G = MG.g, [ax, ay] = mgToU(), k = 1 - Math.exp(-dt * 7); G.t += dt;
      if (G.done) { G.done -= dt; if (G.done <= 0) mgNextStage([G.bind < 0.6 ? 1 : G.bind < 1.8 ? 0.8 : 0.45]); return; }
      if (G.ph === 'in') { G.dy += (clamp(ay, -1, 1) * 0.5 - G.dy) * k; G.tilt += (clamp(ax / MGX, -1, 1) * 0.14 - G.tilt) * k; }
      else if (G.ph === 'spline') G.phi += ((ax - G.x0) * 0.5 - G.phi) * k;
      if (!press) { G.held = false; return; }
      const stuck = say => { G.bind += dt; G.creak -= dt; if (G.creak <= 0) { mgCreak(0.8); padBuzz(0.2, 0.5, 60); G.creak = 0.22 + Math.random() * 0.15; } if (!(MG.sayT > 0) || !MG.sayBad) mgSay(say, true); if (G.bind > 1.8 && !G.hurt) { G.hurt = 1; MG.waste += 14; mgSay('That was the pilot bearing. Ease off and line it up.', true); } };
      if (G.ph === 'in') {
        if (fresh) mgPlay('seat', 0.16, 0, 0.7);
        if (!this.ok()) return stuck(Math.abs(this.off()[0]) >= 0.04 ? 'It binds: the height is off.' : 'It binds: it is tilted.');
        G.z += dt * 0.42; G.tick = (G.tick || 0) - dt; if (G.tick <= 0) { mgPlay('slip', 0.05, 0, 0.7); G.tick = 0.09; }
        if (G.z >= this.SPL) { G.z = this.SPL; G.ph = 'spline'; G.x0 = ax; G.need = true; mgPlay('seat', 0.4, 0, 0.8); MG.sayBad = false; mgSay('Teeth on teeth. Turn the shaft left or right till they line up, then push.'); }
      } else if (G.ph === 'spline') {
        if (G.need && !fresh) return; G.need = false;   // (let go first, then push again)
        if (Math.abs(this.turn()) > 0.075) return stuck('Teeth on teeth: turn it a little.');
        G.ph = 'home'; for (let i = 0; i < 6; i++) mgPlay('slip', 0.12, i * 0.035, 1.1);
      } else {
        G.z += dt * 1.3; if (G.z >= 1) { G.z = 1; G.done = 1; MG.sayBad = false; mgPlay('home', 0.6); padBuzz(1, 0.5, 90); mgSay('Home.'); }
      }
    },
    info() { const G = MG.g; return G.ph === 'in' ? 'line it up' : G.ph === 'spline' ? 'turn the splines' : 'push it home'; },
    // The engine's back end, x to the left of its face at 0; and the transmission, from its bellhousing's face at 0 to the right
    engine(g, U, hung) {
      const rr = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x * U, y * U, w * U, h * U, r * U); g.fill(); }, V = (a, b, y0, y1) => { const q = g.createLinearGradient(0, y0 * U, 0, y1 * U); q.addColorStop(0, a); q.addColorStop(0.3, b); q.addColorStop(1, a); return q; };
      if (hung) { g.strokeStyle = '#8c9096'; g.lineWidth = U * 0.03; for (const x of [-1.25, -0.4]) { g.setLineDash([U * 0.055, U * 0.025]); g.beginPath(); g.moveTo(x * U, -0.62 * U); g.lineTo(-0.82 * U, -2.4 * U); g.stroke(); } g.setLineDash([]); }
      rr(-1.55, -0.68, 1.35, 0.24, 0.05, V('#6d1f1c', '#b43a33', -0.68, -0.44)); for (let i = 0; i < 6; i++) rr(-1.45 + i * 0.21, -0.64, 0.12, 0.035, 0.015, 'rgba(255,255,255,0.14)');   // the valve cover
      rr(-1.6, -0.46, 1.48, 0.3, 0.03, V('#6d7176', '#b7bbc0', -0.46, -0.16)); rr(-1.6, -0.17, 1.52, 0.62, 0.03, V('#35383c', '#6b6f75', -0.17, 0.45)); for (let i = 0; i < 4; i++) { mgDisc(g, (-1.38 + i * 0.32) * U, 0.02 * U, 0.075 * U, '#2c2e32'); mgDisc(g, (-1.38 + i * 0.32) * U, 0.02 * U, 0.06 * U, '#84888e'); }   // the head, the block and its core plugs
      rr(-1.5, 0.44, 1.3, 0.26, 0.06, V('#191a1c', '#3c3f44', 0.44, 0.7)); rr(-0.68, 0.2, 0.3, 0.21, 0.03, V('#8f8b7f', '#e6e2d6', 0.2, 0.41)); rr(-0.4, 0.22, 0.06, 0.17, 0.01, '#54575c');
      rr(-0.12, -0.52, 0.12, 1.04, 0.02, V('#4b4e53', '#a9adb3', -0.52, 0.52));   // the back plate
      rr(0, -0.43, 0.07, 0.86, 0.012, V('#3d4044', '#9da1a7', -0.43, 0.43)); g.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = -0.42; y < 0.42; y += 0.03) g.fillRect(0, y * U, 0.07 * U, 1.3);   // the flywheel's teeth
      rr(0.07, -0.33, 0.13, 0.66, 0.03, V('#2f3135', '#777b81', -0.33, 0.33)); rr(0.2, -0.2, 0.05, 0.4, 0.02, V('#54575c', '#c9ccd0', -0.2, 0.2));   // the pressure plate and its fingers
      rr(0.19, -0.062, 0.075, 0.124, 0.01, '#0b0c0d');   // the hub's hole
    },
    gearbox(g, U, fixed) {
      const V = (a, b, y0, y1) => { const q = g.createLinearGradient(0, y0 * U, 0, y1 * U); q.addColorStop(0, a); q.addColorStop(0.28, b); q.addColorStop(1, a); return q; }, G = MG.g;
      const sh = (x0, x1, r, c) => { g.fillStyle = c; g.fillRect(x0 * U, -r * U, (x1 - x0) * U, r * 2 * U); };
      sh(-0.26, 0.5, 0.055, V('#5b5f65', '#eef0f2', -0.055, 0.055)); sh(-0.33, -0.26, 0.028, V('#5b5f65', '#eef0f2', -0.028, 0.028));   // the input shaft: its pilot tip, the splines
      const p = 2 * Math.PI / this.TEETH; g.fillStyle = 'rgba(20,22,25,0.65)'; for (let i = 0; i < this.TEETH; i++) { const a = i * p + G.phi; if (Math.cos(a) > 0) g.fillRect(-0.24 * U, Math.sin(a) * 0.05 * U - 1, 0.2 * U, Math.max(1.5, Math.cos(a) * 0.012 * U)); }
      g.fillStyle = V('#4c5055', '#bcc0c5', -0.52, 0.52); g.beginPath(); g.moveTo(0.06 * U, -0.52 * U); g.lineTo(0.16 * U, -0.52 * U); g.quadraticCurveTo(0.42 * U, -0.46 * U, 0.52 * U, -0.27 * U); g.lineTo(1.3 * U, -0.25 * U); g.lineTo(1.36 * U, -0.13 * U); g.lineTo(2.3 * U, -0.1 * U); g.lineTo(2.3 * U, 0.1 * U); g.lineTo(1.36 * U, 0.13 * U); g.lineTo(1.3 * U, 0.3 * U); g.lineTo(0.52 * U, 0.32 * U); g.quadraticCurveTo(0.42 * U, 0.46 * U, 0.16 * U, 0.52 * U); g.lineTo(0.06 * U, 0.52 * U); g.closePath(); g.globalAlpha = 1; g.fill();
      g.strokeStyle = 'rgba(15,17,20,0.5)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#17181a'; g.beginPath(); g.moveTo(0.06 * U, -0.4 * U); g.lineTo(0.17 * U, -0.4 * U); g.quadraticCurveTo(0.33 * U, -0.3 * U, 0.36 * U, -0.12 * U); g.lineTo(0.36 * U, 0.12 * U); g.quadraticCurveTo(0.33 * U, 0.3 * U, 0.17 * U, 0.4 * U); g.lineTo(0.06 * U, 0.4 * U); g.closePath(); g.fill();   // cut open, to see in
      sh(-0.02, 0.37, 0.055, V('#5b5f65', '#eef0f2', -0.055, 0.055)); sh(0.2, 0.36, 0.09, V('#33363a', '#8f9399', -0.09, 0.09));
      g.strokeStyle = 'rgba(20,22,26,0.4)'; g.lineWidth = U * 0.014; for (const x of [0.62, 0.78, 0.94, 1.1, 1.24]) { g.beginPath(); g.moveTo(x * U, -0.24 * U); g.lineTo(x * U, 0.29 * U); g.stroke(); }
      g.fillStyle = V('#3f4247', '#8d9197', -0.4, -0.24); g.fillRect(0.72 * U, -0.33 * U, 0.4 * U, 0.09 * U); g.fillStyle = '#2a2c2f'; g.fillRect(0.9 * U, -0.5 * U, 0.045 * U, 0.18 * U);   // the shift tower
      for (const y of [-0.47, 0.47]) { g.fillStyle = '#d0d3d6'; g.fillRect(0.0 * U, y * U - U * 0.018, 0.17 * U, U * 0.036); }
    },
    draw(g) {
      const G = MG.g, U = MG.U, X = MG.cx - 0.25 * U, Y = MG.cy - 0.05 * U, gap = 0.62 * (1 - G.z), eng = G.eng; mgBack(g);
      const wob = G.ph === 'in' ? 0.012 * Math.sin(G.t * 0.9) * G.z * 2 : 0;
      // which half moves: the transmission on its jack, or the engine on the hoist. The other sits where it sits
      const fix = [G.oy + wob, G.ot], mov = [G.dy, G.tilt], E = eng ? mov : fix, B = eng ? fix : mov;
      const put = (o, dx, f) => { g.save(); g.translate(X, Y + o[0] * U); g.rotate(o[1]); g.translate(dx * U, 0); f(); g.restore(); };
      if (!eng) { put(B, 0.24 + gap, () => { g.fillStyle = '#1c1e21'; g.fillRect(0.5 * U, 0.3 * U, 0.75 * U, 0.05 * U); });   // the jack: a saddle, the ram, the wheeled foot
        const jx = X + (1.12 + gap) * U, jy = Y + (B[0] + 0.34 + Math.sin(B[1]) * (1.12 + gap)) * U; g.fillStyle = '#a9adb3'; g.fillRect(jx - 0.04 * U, jy, 0.08 * U, VH - jy); g.fillStyle = '#a32a22'; g.fillRect(jx - 0.075 * U, jy + 0.3 * U, 0.15 * U, VH); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(jx - 0.06 * U, jy + 0.3 * U, 0.03 * U, VH); }
      put(B, 0.24 + (eng ? 0 : gap), () => this.gearbox(g, U));
      put(E, eng ? -gap : 0, () => { g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = U * 0.05; this.engine(g, U, eng); });
      // the two center lines: green when they are one
      if (!G.done && G.ph === 'in') { const [a, b] = this.off(), L = (o, dx, c) => { g.save(); g.translate(X + dx * U, Y + o[0] * U); g.rotate(o[1]); g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 5; g.setLineDash([U * 0.09, U * 0.025, U * 0.02, U * 0.025]); g.beginPath(); g.moveTo(-1.9 * U, 0); g.lineTo(2.4 * U, 0); g.stroke(); g.strokeStyle = c; g.lineWidth = 2.5; g.stroke(); g.restore(); }, ok = this.ok(); L(fix, 0, ok ? '#9fd08a' : '#d8d5ce'); L(mov, 0, ok ? '#9fd08a' : '#e0b72a'); }
      // the splines, looking down the shaft
      if (G.ph !== 'in' && !MG.end) {
        const x = MG.cx + 0.98 * U, y = MG.cy - 0.52 * U, R = 0.36 * U, n = this.TEETH, e = Math.abs(this.turn()) <= 0.075, q = 2 * Math.PI / n; mgDisc(g, x, y, R * 1.2, 'rgba(12,14,16,0.88)'); mgEdge(g, x, y, R * 1.2, 2, e ? '#9fd08a' : '#e0b72a');
        g.save(); g.translate(x, y); mgDisc(g, 0, 0, R, '#6e7277'); const ring = (r0, r1, w, f, a0) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < n; i++) { const a = a0 + i * q; for (const [s, r] of [[-0.5 + w, r0], [-w * 0.8, r1], [w * 0.8, r1], [0.5 - w, r0]]) g.lineTo(Math.cos(a + s * q) * r, Math.sin(a + s * q) * r); } g.closePath(); g.fill(); };
        ring(R * 0.6, R * 0.82, 0.24, '#0d0e10', 0); g.save(); if (G.ph === 'spline') { g.globalAlpha = 0.95; } ring(R * 0.57, R * 0.77, 0.21, e ? '#cfe8c4' : '#e6e8ea', this.turn()); g.restore(); mgDisc(g, 0, 0, R * 0.4, '#a4a8ae'); mgDisc(g, 0, 0, R * 0.12, '#3b3e42'); g.restore();
      }
    }
  },

  // ---- What is wrong with it? A meter, a gauge and a wrench on five places; then say what it is. The battery comes first: with
  // a flat one nothing else can be tested, and a starter or a pump looks dead that is not
  meter: {
    aim: 'pick a place or an answer', work: 'test it, or choose', btn: 'Hold to test', key: 0.9,
    good: 'Right the first time.', fair: 'Found, after a wrong guess.', bad: 'Found, the long way round',
    PTS: [['battery', -1.12, -0.42, 'Battery'], ['starter', -0.66, 0.42, 'Starter, key turned'], ['fuel', -0.02, -0.28, 'Fuel pressure'], ['crank', -0.35, 0.72, 'Turn the engine by hand'], ['oil', 0.42, 0.42, 'Transmission oil']],
    ANS: [['battery', 'Battery'], ['starter', 'Starter'], ['pump', 'Fuel pump'], ['trans', 'Transmission'], ['engine', 'Engine']],
    start() {
      const k = MG.W.car.nr.k, old = (MG.W.car.year || 1990) < 1986, flat = k === 'battery';
      MG.g = {k, hot: null, t: 0, seen: {}, wrong: {}, read: ['----', 'Pick a place and hold to test it.'], R: {
        battery: flat ? ['4.1 V', 'Flat. A good one reads 12.6.'] : ['12.6 V', 'A good battery.'],
        starter: flat ? ['3.8 V', 'No power reaches it, so this proves nothing.'] : k === 'starter' ? ['12.3 V', 'It has full power, and only clicks.'] : k === 'engine' ? ['10.2 V', 'It strains, and the engine will not turn.'] : ['11.4 V', 'It spins the engine over.'],
        fuel: flat ? ['0 psi', 'No power for the pump, so this proves nothing.'] : k === 'pump' ? ['0 psi', 'The pump has power and gives nothing.'] : [old ? '6 psi' : '43 psi', 'Good fuel pressure.'],
        crank: k === 'engine' ? ['STUCK', 'A clank, and it stops hard.'] : ['TURNS', 'Smooth, all the way round.'],
        oil: k === 'trans' ? ['METAL', 'Full of glitter. That is ground-up gears.'] : ['CLEAN', 'No metal in it.']}};
      mgSay(`"${dcSay(MG.W.car)}" Test things, then say what is wrong.`);
    },
    ansAt: i => [1.22, -0.5 + i * 0.235],
    step(dt, press, fresh) {
      const G = MG.g, [x, y] = mgToU();
      if (G.done) { G.done -= dt; if (G.done <= 0) mgNextStage([Math.max(0.3, 1 - 0.3 * Object.keys(G.wrong).length)]); return; }
      if (!(press && G.t > 0)) {   // the nearest thing to the aim: the answers are the column on the right
        let b = null, bd = 1e9; this.PTS.forEach((p, i) => { const d = Math.hypot(p[1] - x, p[2] - y); if (d < bd) { bd = d; b = 'p' + i; } }); if (x > 0.8) { bd = 1e9; this.ANS.forEach((a, i) => { const d = Math.abs(this.ansAt(i)[1] - y); if (d < bd) { bd = d; b = 'a' + i; } }); } G.hot = b;
      }
      const i = +G.hot[1], ans = G.hot[0] === 'a';
      if (!press) { G.t = 0; return; } if (fresh) G.live = true; if (!G.live) return;
      if (ans) {
        G.live = false; const id = this.ANS[i][0]; if (G.wrong[id]) return;
        if (id === G.k) { G.done = 0.9; G.right = id; mgPlay('seat', 0.35); mgSay(`${DC_FAULTS[id].name}. That is it.`); }
        else { G.wrong[id] = 1; MG.waste += 8; mgPlay('crack', 0.25); mgSay(`You try that, and it is no better. ${fmt$(8)} wasted. Test some more.`, true); }
        return;
      }
      const id = this.PTS[i][0]; if (!G.t) { mgPlay('pawl', 0.35, 0, 0.8); if (id === 'crank') mgPlay('seat', 0.3); G.read = ['. . .', this.PTS[i][3]]; } G.t += dt;
      if (id === 'crank' && Math.random() < dt * 9) mgCreak(0.3);
      if (G.t > 0.7) { G.t = 0; G.live = false; G.seen[id] = 1; G.read = G.R[id]; if (id === 'starter' && G.k !== 'battery') mgPlay('click', 0.4, 0, 0.6); if (id === 'crank' && G.k === 'engine') mgPlay('home', 0.55, 0, 1.2); }
    },
    info() { return `${Object.keys(MG.g.seen).length} of 5 tested`; },
    still(g) {   // under the hood, from above
      const U = MG.U, X = MG.cx, Y = MG.cy, rr = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(X + x * U, Y + y * U, w * U, h * U, r * U); g.fill(); }, S = (x, y, w, h, a, b) => { const q = g.createLinearGradient(X + x * U, Y + y * U, X + (x + w) * U, Y + (y + h) * U); q.addColorStop(0, a); q.addColorStop(1, b); return q; }, c = mgRgb(mgCarCol()), col = k => `rgb(${c.map(v => v * k | 0)})`;
      mgBack(g); rr(-1.75, -1.3, 2.62, 2.7, 0.12, col(0.75)); rr(-1.68, -1.3, 2.48, 2.7, 0.1, S(-1.6, -1, 2.4, 2, col(1), col(0.55))); rr(-1.5, -0.86, 2.14, 1.75, 0.07, '#0d0e10'); rr(-1.46, -0.82, 2.06, 1.67, 0.06, S(-1.46, -0.82, 2, 1.6, '#2b2d30', '#131416'));
      rr(-1.0, 0.84, 1.3, 0.09, 0.02, '#26282b'); for (let i = 0; i < 40; i++) rr(-0.98 + i * 0.032, 0.85, 0.008, 0.07, 0, '#6a6e73');   // the radiator, at the front
      const hose = (p, w) => { for (const [cc, k] of [['#08090a', 1.25], ['#2c2e31', 1], ['rgba(255,255,255,0.10)', 0.25]]) { g.strokeStyle = cc; g.lineWidth = w * k * U; g.lineCap = 'round'; g.beginPath(); g.moveTo(X + p[0] * U, Y + p[1] * U); g.bezierCurveTo(X + p[2] * U, Y + p[3] * U, X + p[4] * U, Y + p[5] * U, X + p[6] * U, Y + p[7] * U); g.stroke(); } g.lineCap = 'butt'; };
      hose([0.1, 0.55, 0.35, 0.6, 0.3, 0.75, 0.15, 0.86], 0.07); hose([-0.55, -0.6, -0.9, -0.8, -1.2, -0.75, -1.4, -0.6], 0.045);
      rr(-0.62, -0.7, 0.74, 1.28, 0.05, 'rgba(0,0,0,0.6)'); rr(-0.66, -0.74, 0.74, 1.28, 0.05, S(-0.66, -0.74, 0.7, 1.2, '#9a9ea4', '#565a60')); rr(-0.58, -0.68, 0.36, 1.16, 0.06, S(-0.58, -0.68, 0.36, 1.1, '#c23c33', '#701e19')); for (let i = 0; i < 5; i++) rr(-0.53, -0.58 + i * 0.22, 0.26, 0.02, 0.01, 'rgba(255,255,255,0.18)'); mgDisc(g, X - 0.4 * U, Y + 0.38 * U, 0.06 * U, '#1b1c1e');   // the engine: its cover, the filler cap
      rr(-0.1, -0.64, 0.05, 1.06, 0.02, S(-0.1, -0.6, 0.06, 0, '#8b8f95', '#dcdee1')); for (let i = 0; i < 4; i++) { rr(-0.14, -0.56 + i * 0.27, 0.13, 0.055, 0.015, '#23272c'); rr(-0.03, -0.55 + i * 0.27, 0.22, 0.05, 0.02, S(0, 0, 0.2, 0.05, '#aeb2b7', '#70747a')); } rr(0.17, -0.62, 0.16, 1.02, 0.06, S(0.17, -0.6, 0.16, 1, '#b9bdc2', '#6b6f75'));   // the fuel rail, the intake
      mgDisc(g, X - 0.02 * U, Y - 0.28 * U, 0.055 * U, '#b08d4a'); mgDisc(g, X - 0.02 * U, Y - 0.28 * U, 0.03 * U, '#4c3a1a');   // the test port
      rr(-1.36, -0.62, 0.48, 0.42, 0.03, 'rgba(0,0,0,0.6)'); rr(-1.38, -0.65, 0.48, 0.42, 0.03, S(-1.38, -0.65, 0.48, 0.42, '#3a3d42', '#17181a')); rr(-1.35, -0.62, 0.42, 0.06, 0.01, '#c9b23a'); for (const [x, k] of [[-1.28, '#b5251f'], [-1.0, '#1c1d1f']]) { mgDisc(g, X + x * U, Y - 0.44 * U, 0.055 * U, k); mgDisc(g, X + x * U, Y - 0.44 * U, 0.032 * U, '#b9bcc0'); }   // the battery
      g.strokeStyle = '#8f1d18'; g.lineWidth = U * 0.028; g.beginPath(); g.moveTo(X - 1.28 * U, Y - 0.42 * U); g.bezierCurveTo(X - 1.45 * U, Y + 0.1 * U, X - 1.1 * U, Y + 0.3 * U, X - 0.8 * U, Y + 0.38 * U); g.stroke();
      rr(-0.94, 0.33, 0.36, 0.17, 0.07, S(-0.9, 0.33, 0, 0.17, '#a4a8ad', '#3b3e42')); rr(-0.86, 0.24, 0.22, 0.1, 0.04, S(-0.86, 0.24, 0, 0.1, '#c4b07a', '#6a5a33'));   // the starter and its solenoid
      mgDisc(g, X - 0.35 * U, Y + 0.68 * U, 0.13 * U, '#1d1f22'); mgDisc(g, X - 0.35 * U, Y + 0.68 * U, 0.115 * U, mgSheen(g, U * 0.1, '#7e8288', '#34373b')); mgEdge(g, X - 0.35 * U, Y + 0.68 * U, 0.085 * U, 2, '#1b1c1e'); mgDisc(g, X - 0.35 * U, Y + 0.68 * U, 0.03 * U, '#c9ccd0');   // the crank pulley
      rr(0.3, 0.28, 0.24, 0.28, 0.03, 'rgba(0,0,0,0.5)'); rr(0.3, 0.26, 0.24, 0.28, 0.03, 'rgba(190,200,205,0.32)'); rr(0.32, 0.36, 0.2, 0.16, 0.02, '#8c2f22'); rr(0.33, 0.27, 0.03, 0.25, 0.01, 'rgba(255,255,255,0.35)');   // a jar of what came out of the transmission
      mgGrain(g);
    },
    draw(g) {
      const G = MG.g, U = MG.U, X = MG.cx, Y = MG.cy, key = 'm|' + VW + '|' + VH + '|' + DPR;
      if (!MG.pic || MG.picKey !== key) { const c = document.createElement('canvas'); c.width = Math.round(VW * DPR); c.height = Math.round(VH * DPR); const q = c.getContext('2d'); q.setTransform(DPR, 0, 0, DPR, 0, 0); this.still(q); MG.pic = c; MG.picKey = key; }
      g.drawImage(MG.pic, 0, 0, VW, VH); if (MG.end) return;
      const F = (n, w = 600) => { g.font = `${w} ${Math.round(n)}px "Barlow Condensed", system-ui, sans-serif`; }, fs = Math.max(13, U * 0.055); g.textBaseline = 'middle';
      if (G.seen.oil && G.k === 'trans') { const r = seeded(9); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,240,190,${0.4 + 0.5 * Math.abs(Math.sin(MG.t * 2 + i))})`; g.fillRect(X + (0.33 + r() * 0.17) * U, Y + (0.37 + r() * 0.13) * U, 2, 2); } }
      this.PTS.forEach((p, i) => { const x = X + p[1] * U, y = Y + p[2] * U, hot = G.hot === 'p' + i, done = G.seen[p[0]]; g.strokeStyle = 'rgba(0,0,0,0.65)'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, U * 0.075, 0, 7); g.stroke(); g.strokeStyle = hot ? '#ffffff' : done ? '#9fd08a' : '#e0b72a'; g.lineWidth = hot ? 3.5 : 2; g.stroke();
        if (hot && G.t) { g.strokeStyle = '#e0b72a'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, U * 0.1, -Math.PI / 2, -Math.PI / 2 + G.t / 0.7 * Math.PI * 2); g.stroke(); }
        F(fs); g.textAlign = 'center'; const w = g.measureText(p[3]).width + 14, ty = y + (p[2] > 0.6 ? 0 : -U * 0.125), tx = p[2] > 0.6 ? x + U * 0.1 + w / 2 : clamp(x, w / 2 + 4, VW); g.fillStyle = 'rgba(12,14,16,0.82)'; g.fillRect(tx - w / 2, ty - fs * 0.7, w, fs * 1.4); g.fillStyle = hot ? '#fff' : done ? '#9fd08a' : '#d8d5ce'; g.fillText(p[3], tx, ty + 1); });
      // the answers
      const [ax] = this.ansAt(0), w = 0.62 * U, h = 0.185 * U; F(fs * 1.15); g.textAlign = 'center'; g.fillStyle = 'rgba(12,14,16,0.88)'; g.fillRect(X + ax * U - w / 2 - 8, Y - 0.78 * U, w + 16, 1.36 * U); g.fillStyle = '#e0b72a'; g.fillText('What is it?', X + ax * U, Y - 0.69 * U);
      this.ANS.forEach((a, i) => { const y = Y + this.ansAt(i)[1] * U, hot = G.hot === 'a' + i, no = G.wrong[a[0]], yes = G.right === a[0]; g.fillStyle = yes ? '#4f7a3f' : no ? '#1a1c1f' : hot ? '#e0b72a' : '#2b3036'; g.beginPath(); g.roundRect(X + ax * U - w / 2, y - h / 2, w, h, 4); g.fill(); g.fillStyle = no ? '#6d6a64' : hot && !yes ? '#1a140c' : '#e8e6e0'; g.fillText(a[1], X + ax * U, y + 1); if (no) g.fillRect(X + ax * U - w * 0.32, y, w * 0.64, 1.5); });
      // the meter: a yellow one, its reading, and what that means under it
      const side = Y + 0.63 * U > VH - 0.42 * U - 50, M = side ? Math.min(U, (VW - X - 1.56 * U - 8) / 0.86) : U, mw = 0.86 * M, mx = side ? X + 1.56 * U : clamp(X + 1.22 * U - mw / 2, 8, VW - mw - 8), my = side ? Y - 0.72 * U : Y + 0.63 * U, mh = 0.4 * M;   // (a low screen: beside the answers, not under them)
      g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.roundRect(mx + 4, my + 6, mw, mh, M * 0.04); g.fill(); g.fillStyle = '#d9a11c'; g.beginPath(); g.roundRect(mx, my, mw, mh, M * 0.04); g.fill(); g.fillStyle = '#1f2124'; g.beginPath(); g.roundRect(mx + M * 0.025, my + M * 0.025, mw - M * 0.05, mh - M * 0.05, M * 0.025); g.fill(); g.fillStyle = '#a9b89a'; g.beginPath(); g.roundRect(mx + M * 0.05, my + M * 0.045, mw - M * 0.1, M * 0.17, 4); g.fill();
      g.fillStyle = '#1b2417'; g.font = `600 ${Math.round(M * 0.125)}px "IBM Plex Mono", monospace`; g.textAlign = 'right'; g.fillText(G.read[0], mx + mw - M * 0.08, my + M * 0.137);
      g.textAlign = 'center'; let s = Math.max(12, M * 0.05); F(s, 500); g.fillStyle = '#e8e6e0'; const words = G.read[1].split(' '), L = ['']; for (const t of words) { const k = L.length - 1; if (g.measureText(L[k] + ' ' + t).width > mw - M * 0.09) L.push(t); else L[k] = (L[k] + ' ' + t).trim(); } L.slice(0, 2).forEach((t, i) => g.fillText(t, mx + mw / 2, my + M * (L.length > 1 ? 0.262 : 0.29) + i * s * 1.15));
      // the probe
      const px = MG.x, py = MG.y; if (G.hot[0] === 'p') { g.lineCap = 'round'; g.strokeStyle = '#8f1d18'; g.lineWidth = U * 0.012; g.beginPath(); g.moveTo(px + U * 0.17, py + U * 0.17); g.bezierCurveTo(px + U * 0.5, py + U * 0.5, mx - U * 0.2, my + U * 0.3, mx + U * 0.05, my + mh * 0.8); g.stroke(); g.strokeStyle = '#d23a30'; g.lineWidth = U * 0.04; g.beginPath(); g.moveTo(px + U * 0.05, py + U * 0.05); g.lineTo(px + U * 0.17, py + U * 0.17); g.stroke(); g.lineCap = 'butt'; }
      g.strokeStyle = '#eceef0'; g.lineWidth = 3; g.beginPath(); g.moveTo(px, py); g.lineTo(px + U * 0.05, py + U * 0.05); g.stroke(); g.textBaseline = 'top';
    }
  }
};
