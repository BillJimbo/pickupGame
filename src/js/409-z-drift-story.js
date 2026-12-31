/* ---------- drift battles in the story: Smokehouse Drift Park and Kit Calloway ---------- */
// On the side, once the Rookie Cup is won: a tent at the drift park, three battles you can run as often as you like and one
// for Kit's own car. The battles are 403-drift-battles.js; the rest is the season's own machinery (409-season.js), which
// this only adds to: a class, a regular, a venue, races and scenes. Nothing new is saved but each race's record.
S3_CLASS.drift = {rule: 'Rear-wheel drive, four wheels', ok: c => dbCanEnter(rosterOf(c)),
  why: c => s3Four(rosterOf(c).body) ? 'Yours does not drive the back wheels alone' : 'Four wheels and a roof, please'};
S3_POOL.drift = () => false;   // (one rival, picked by dbRival)
S3_VENUES.drift = {name: 'the Drift park', col: '#7a1f2e'};
S3_CAST.kit = {name: 'Kit Calloway', paint: '#5a1420', who: 'Runs the smoker on the night shift. Learned to slide in the empty park, waiting on brisket.',
  look: {shirt: '#e6e0d2', hair: '#2a1a14', skin: '#a8744e', tall: 1.7},
  pre: ['Twelve hours on the brisket. I have all night.', 'Stay on my door. If you can see my plate you\'re too far back.', 'The wall is only scary the first time.'],
  pass: ['Coming by. Don\'t mind the smoke.', 'Low and slow is for ribs!'], passed: ['Hey, it\'s a dance, not a race!', 'You\'re supposed to follow me!'],
  hit: ['That\'s my good fender!', 'Close is good. That was too close.'], won: 'Needs more time on the heat. Come back tomorrow.', lost: 'Now that was cooked all the way through.'};

const S3_DRIFT = [
  {id: 'kd1', name: 'Open evening', fee: 40, prize: 350, skill: 0.15, need: 'rk3', needWin: true,
    blurb: 'Whoever turns up, two at a time. One run in front, one run behind, and three judges on a picnic table.'},
  {id: 'kd2', name: 'One hand on the wheel', fee: 80, prize: 700, skill: 0.3, need: 'kd1', needWin: true, cast: [s3Who('kit', 's13')],
    blurb: 'Kit, taking it easy between two racks of ribs. The other hand has a sandwich in it.'},
  {id: 'kd3', name: 'Before the bread comes', fee: 120, prize: 1200, skill: 0.48, need: 'kd2', needWin: true, cast: [s3Who('kit', 's13')],
    blurb: 'Kit with both hands on the wheel, and until the bakery van comes to settle it.'},
  {id: 'kd4', name: 'Kit\'s keys', fee: 400, prize: 0, skill: 0.66, need: 'kd3', needWin: true, duel: 'kit', cast: [s3Who('kit', 's13')],
    blurb: '"I\'ve got another shell behind the woodpile. Beat me flat out and this one ought to be yours."'}
].map(e => {
  s3MakeRace(Object.assign(e, {side: true, drift: true, map: 'drift', laps: 1, cls: 'drift', say: dbKitSay}));
  if (!e.duel) e.series.name = 'Drift battles';
  return e;
});
S3_RACES.push(...S3_DRIFT);
// Before the first run: what they have to say, and what it pays
function dbKitSay(ai) {
  const C = ai.cast && S3_CAST[ai.cast];
  return `${C ? `<p><b>${ai.name}</b>: <i>"${s3Pick(C.pre)}"</i></p>` : ''}<p>${s3PrizeText(RX.ev)}.</p>`;
}
// The result goes through the season's finish. It pays a drag race's way, all to the winner, so it is told this was one
function dbStoryFinish() { RX.kind = 'strip'; s3FinishRace(); RX.kind = 'circuit'; }

// Kit is always at the park, leaning on the 240 by the tent (until you have won it). s3VenuePeople lists who is at a
// tent, and starts its list again when your next race changes
const dbVenuePeople = s3VenuePeople;
s3VenuePeople = F => {
  const list = dbVenuePeople(F);
  if (F.k !== 'drift') return list;
  const own = s3Won('kd4');
  if (F.kit === list && F.kitOwn === own) return list;
  F.kit = list; F.kitOwn = own;
  const at = (u, v) => [F.x + F.hx * u - F.hy * v * F.side, F.y + F.hy * u + F.hx * v * F.side], v0 = F.rw + 2.5, h = Math.atan2(F.hy, F.hx);
  if (!list.some(p => p.kit)) { const [x, y] = at(-4.6, v0 + 1); list.push(Object.assign({kit: true, x, y, h: h - Math.PI / 2 * F.side, ph: 0, stop: 1, cheer: 0, pants: '#2a2c33', hat: '#7a1f2e'}, S3_CAST.kit.look)); }
  const [x, y] = at(-8, v0 + 3.4); F.cars = own ? [] : [{x, y, h, body: 's13', paint: S3_CAST.kit.paint}];
  return list;
};

// ---- The scenes
S3_VOICE.Kit = {pitch: 1.15, rate: 0.98};
S3_BEATS.push(
  {id: 'kit', title: 'Kit', due: () => s3Won('rk3'), steps: [
    s3Card('dkPark', 'Smokehouse Drift Park. Ten to five in the morning.'),
    s3Line('dkKit', 'Kit', "You're the one who won the Rookie Cup. I heard you coming. You brake in a straight line."),
    s3Line('dkKit', 'You', 'Is that bad?'),
    s3Line('dkKit', 'Kit', "It's quick. Quick's fine. I'm Kit. I run the smoker over there, nights. Brisket takes twelve hours, and the track's just sitting here."),
    s3Line('dkKit', 'You', 'So you taught yourself.'),
    s3Line('dkSlide', 'Kit', "Bring something that drives the back wheels. You lead one, I lead one. Nobody's timing it. They just want to see you mean it.")]},
  {id: 'kitWon', title: 'Both hands', due: () => s3Won('kd2'), steps: [
    s3Line('dkKit', 'Kit', 'Huh. I dropped my sandwich.'), s3Line('dkKit', 'You', 'You were eating?'),
    s3Line('dkKit', 'Kit', "I've been doing this alone for three years. I'd steer with my knees and talk to the cones."),
    s3Line('dkKit', 'Kit', "Come back when I've had some sleep. I want to see what this looks like with somebody in it.")]},
  {id: 'kitKeys', title: "Kit's keys", due: () => s3Won('kd3'), steps: [
    s3Line('dkPark', 'Kit', "Hear that? People. On the bank. My boss is selling them ribs at five in the morning."),
    s3Line('dkKit', 'Kit', "I built that 240 out of three other ones. The hood's from a car that was on fire."),
    s3Line('dkKit', 'You', "It's a good car."),
    s3Line('dkKit', 'Kit', "It is. So here's the thing. One more, flat out. If you win, you take it, and you keep it sideways. That's the only rule.")]},
  {id: 'kitEnd', title: 'The other shell', due: () => s3Won('kd4'), steps: [
    s3Line('dkSlide', 'Kit', "Okay. Okay! That's what it was supposed to look like."),
    s3Line('dkKit', 'You', 'What are you going to drive now?'),
    s3Line('dkKit', 'Kit', "There's another shell behind the woodpile. No engine, no floor, one door. Give me till Sprummer."),
    s3Card('dkPark', 'The park is open every evening now. There is a sign, and a line for the ribs.')]}
);
// The park before dawn: the brick smokehouse with its stack going, the floodlights, the bank
function dkNight(K, g, W, H, t, gy) {
  const {u, R, poly, circle} = K, sky = g.createLinearGradient(0, 0, 0, gy);
  sky.addColorStop(0, '#0e1424'); sky.addColorStop(0.7, '#2b3350'); sky.addColorStop(1, '#8a5a4e'); R(0, 0, W, gy, sky);
  for (let i = 0; i < 40; i++) R((i * 197.3) % W, (i * 71.9) % (gy * 0.5), 2 * u, 2 * u, 'rgba(240,240,255,0.5)');
  const bx = W * 0.62, bw = 380 * u, bh = 170 * u;
  for (let i = 0; i < 7; i++) { const a = (t * 0.12 + i / 7) % 1; circle(bx + 318 * u + a * 130 * u, gy - bh - 130 * u - a * 170 * u, (12 + a * 44) * u, `rgba(196,190,190,${(0.3 * (1 - a)).toFixed(3)})`); }
  R(bx + 300 * u, gy - bh - 130 * u, 36 * u, 200 * u, '#5a2c22'); R(bx + 296 * u, gy - bh - 136 * u, 44 * u, 12 * u, '#3c1d17');
  R(bx, gy - bh, bw, bh, '#6e382a'); poly([[bx - 14 * u, gy - bh], [bx + bw + 14 * u, gy - bh], [bx + bw - 50 * u, gy - bh - 52 * u], [bx + 50 * u, gy - bh - 52 * u]], '#33343c');
  for (let i = 0; i < 4; i++) R(bx + (30 + i * 90) * u, gy - 104 * u, 50 * u, 46 * u, i === 1 ? '#ffc868' : '#d89440');
  K.text('SMOKEHOUSE', bx + bw / 2, gy - bh + 34 * u, 34, '#f2e4c4');
  for (const x of [W * 0.06, W * 0.5]) { R(x - 3 * u, gy - 330 * u, 6 * u, 330 * u, '#4a4e58'); R(x - 34 * u, gy - 342 * u, 68 * u, 24 * u, '#fff3cc'); const l = g.createRadialGradient(x, gy - 330 * u, 6 * u, x, gy - 330 * u, 230 * u); l.addColorStop(0, 'rgba(255,240,200,0.5)'); l.addColorStop(1, 'rgba(255,240,200,0)'); R(x - 230 * u, gy - 560 * u, 460 * u, 460 * u, l); }
  R(0, gy, W, H - gy, '#2a2a2e'); R(0, gy, W, 5 * u, '#c8c4ba');
}
// Kit's 240: a long low fastback in dark red, the hood another color, a wing
function dkCar(K, x, y, k) {
  const {poly, R} = K, at = p => p.map(([a, b]) => [x + a * k, y - b * k]);
  s3SideCar(K, x, y, k, '#5a1420', [[-226, 30], [-232, 76], [-218, 98], [-120, 104], [84, 96], [196, 80], [228, 58], [226, 30]], [[-158, 100], [-66, 148], [18, 148], [84, 96]], [-140, 146]);
  poly(at([[92, 97], [196, 82], [212, 72], [100, 86]]), '#3a4a40'); poly(at([[-236, 118], [-176, 122], [-176, 115], [-236, 111]]), '#17171a'); R(x - 208 * k, y - 116 * k, 6 * k, 18 * k, '#17171a');
  R(x + 214 * k, y - 66 * k, 14 * k, 8 * k, '#f2ead0'); R(x - 232 * k, y - 82 * k, 9 * k, 12 * k, '#c8362a');
}
Object.assign(S3_SCENES, {
  dkPark(g, W, H, t) { const K = sceneKit(g, W, H), gy = H * 0.7; dkNight(K, g, W, H, t, gy); dkCar(K, W * 0.3, gy + 80 * K.u, 1.2 * K.u); },
  // Kit by the car in a cook's apron, a red bandana, sleeves rolled up
  dkKit(g, W, H, t) {
    const K = sceneKit(g, W, H), {u, cx, R, rr, poly, circle} = K, gy = H * 0.72; dkNight(K, g, W, H, t, gy); dkCar(K, cx + 190 * u, gy + 72 * u, 1.35 * u);
    const x = cx - 190 * u, top = H * 0.19;
    s3Portrait(K, x, top, {coat: '#e6e0d2', shirt: '#2a2c33', skin: '#a8744e', skinD: '#8a5c3c', hair: '#2a1a14', brow: -2});
    rr(x - 74 * u, top + 262 * u, 148 * u, 440 * u, 18 * u, '#3a3c44'); R(x - 62 * u, top + 190 * u, 12 * u, 84 * u, '#3a3c44'); R(x + 50 * u, top + 190 * u, 12 * u, 84 * u, '#3a3c44');   // the apron
    for (const [a, b, r] of [[-30, 330, 15], [26, 372, 10], [-8, 410, 8]]) circle(x + a * u, top + b * u, r * u, 'rgba(122,52,30,0.7)');   // sauce
    poly([[x - 65 * u, top + 62 * u], [x - 62 * u, top + 16 * u], [x - 28 * u, top - 8 * u], [x + 28 * u, top - 8 * u], [x + 62 * u, top + 16 * u], [x + 65 * u, top + 62 * u], [x, top + 38 * u]], '#7a1f2e');   // the bandana
    poly([[x + 60 * u, top + 40 * u], [x + 98 * u, top + 62 * u], [x + 90 * u, top + 78 * u], [x + 62 * u, top + 56 * u]], '#651826');
    s3Smile(K, g, x + 3 * u, top + 118 * u, 22, 14);
  },
  // Two cars sideways nose to tail in their own smoke
  dkSlide(g, W, H, t) {
    const K = sceneKit(g, W, H), {u, cx, circle} = K, gy = H * 0.7; dkNight(K, g, W, H, t, gy);
    const puff = (x, n) => { for (let i = 0; i < n; i++) { const a = (t * 0.5 + i / n) % 1; circle(x - a * 330 * u, gy + (70 - a * 70 - (i % 3) * 12) * u, (18 + a * 62) * u, `rgba(222,220,222,${(0.36 * (1 - a)).toFixed(3)})`); } };
    for (const [x, own] of [[cx - 250 * u, true], [cx + 170 * u, false]]) {
      puff(x - 130 * u, 12); g.save(); g.translate(x, gy + 96 * u + Math.sin(t * 7 + (own ? 1 : 0)) * 2 * u); g.rotate(-0.05);
      if (own) s3SideCar(K, 0, 0, 0.95 * u, '#d8d4c8', [[-214, 30], [-218, 84], [-150, 92], [-120, 100], [92, 96], [204, 80], [212, 30]], [[-122, 96], [-86, 146], [20, 146], [74, 94]], [-134, 138]); else dkCar(K, 0, 0, 0.95 * u);
      g.restore();
    }
  }
});
