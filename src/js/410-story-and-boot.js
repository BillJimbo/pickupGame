/* ---------- the story ---------- */
// Story beats: short cutscenes (played by playIntro) at milestones in the career. Each beat has a trigger (due), its
// lines and scenes, and sometimes a gift the first time it plays (reward). CAREER.story records the beats already seen.
// One due beat plays each time you come back to the career (careerGo), so a big jump never plays three at once. Saves
// from before the story existed mark what they have already passed as seen, without playing it (storyInit). The Home
// tab lists the chapters seen, each with a Replay button.
const V_BILL = {pitch: 0.5, rate: 0.86}, V_YOU = {pitch: 1.3, rate: 1.05}, V_GINO = {pitch: 0.8, rate: 1.12}, V_DEX = {pitch: 1.05, rate: 1.18}, V_MOM = {pitch: 1.5, rate: 1.0};
const say = (scene, who, text, extra = {}) => Object.assign({scene, who, text,
  voice: {Bill: V_BILL, You: V_YOU, Gino: V_GINO, Dex: V_DEX, Mom: V_MOM}[who]}, extra);
const evWon = id => ((((CAREER && CAREER.events) || {})[id]) || {}).wins > 0;
const evRun = id => ((((CAREER && CAREER.events) || {})[id]) || {}).runs > 0;
const STORY = [
  {id: 'firstRun', title: 'Bill\'s nephew', due: () => Object.values(CAREER.jobs || {}).some(r => r.runs > 0), steps: [
    say('gino', 'Gino', "So you're Bill's nephew. The pizzas got there, and they were still warm. That's more than my last driver ever managed."),
    say('gino', 'You', 'Is that good?'),
    say('gino', 'Gino', "Kid, in this business that's a miracle. Come back tomorrow. The farms order lunch every day, rain or shine."),
    {scene: 'gino', who: '', text: 'Each delivery pays once a day: medals for speed, and tips for pizzas that arrive in one piece.'}]},
  {id: 'letter', title: 'Gino\'s letter', due: () => CAREER.recommended, steps: [
    say('gino', 'Gino', 'Hey, maniac, come here. You know what my customers call you? The Pizza Rocket.'),
    say('gino', 'You', "I'll take it."),
    say('gino', 'Gino', "My cousin Sal runs the races out at the club track. He owes me money, so he owes me a favor. Here, take this to him."),
    {scene: 'letter', who: '', text: "Gino's letter: reputation level 1. The Three-Wheeler Scramble is open in the Races tab."},
    say('bill', 'Bill', "A racing letter? From Gino? Huh. Well, the Three-Wheeler Scramble takes anybody crazy enough. Take the ATC."),
    say('billThink', 'Bill', 'And kid... win it, and maybe I\'ll have something for you.')]},
  // Bill's Celica (the gift for both Scramble rounds); a save that already has it never gets a second one
  {id: 'celica', title: 'You deserve this', due: () => atcWon(), seen: () => CAREER.celicaGift, steps: GIFT_STEPS, reward: () => { if (!CAREER.celicaGift) giveCelica(); }, after: 'garage'},
  {id: 'firstBuy', title: 'Four wheels', due: () => CAREER.bought, steps: [
    say('bill', 'Bill', 'Well, look at that. Four wheels, and the title in your own name.'),
    {scene: 'billThink', who: 'Bill', text: '...', hold: 2200},
    say('bill', 'Bill', "It's got character. That's what we call rust around here. Bring it by the shop and I'll show you what a wrench is for.")]},
  {id: 'dex', title: 'Dex', due: () => (CAREER.story.celica || CAREER.celicaGift) && Object.keys(CAREER.events || {}).some(id => !/^atc/.test(id) && evRun(id)), steps: [
    say('dex', 'Dex', 'Nice ride. Did your uncle pick it out for you?'),
    say('dex', 'You', 'Who are you?'),
    say('dex', 'Dex', "Dex. I've won the Friday Night Drags eleven weeks running. Ask anybody."),
    say('dex', 'Dex', 'Come down to the strip sometime. I could use the easy money.'),
    {scene: 'dex', who: '', text: 'Dex runs the Friday Night Drags. Beat him over the quarter mile or the half.'}]},
  {id: 'dexDrag', title: 'Twelve weeks', due: () => CAREER.story.dex && (evWon('drag1') || evWon('drag2')), steps: [
    say('dexMad', 'Dex', 'That was a jump start. Had to be. My clutch slipped. The light was weird.'),
    say('dexMad', 'You', 'Eleven weeks running, huh?'),
    say('dexMad', 'Dex', "This one doesn't count. You'll see me again, Pizza Rocket. Everybody moves up eventually.")]},
  {id: 'mom', title: 'Mom calls', due: () => CAREER.day >= 8, steps: [
    say('phone', 'Mom', "Honey? It's Mom. Your uncle says you're racing cars now?!"),
    say('phone', 'You', 'Delivering pizzas, mostly. And yeah, some racing.'),
    say('phone', 'Mom', "Are you eating? You're not eating. I can hear it in your voice."),
    say('phone', 'You', "I'm fine, Mom. I even paid my own rent this month."),
    say('phone', 'Mom', "...Well. I'm proud of you. I put a little something in the mail. Don't spend it all on tires."),
    {scene: 'phone', who: '', text: 'Mom sent $250.'}], reward: () => { CAREER.money += 250; }},
  {id: 'ginoGo', title: 'Six for six', due: () => CAREER.ginoGift, steps: [
    say('gino', 'Gino', 'Six routes, six golds. Nobody does that. Nobody!'),
    say('gino', 'Gino', "Take the shop's Go. Ninety-five years old and she's never dropped a pie. And I need you downtown: I'm opening a third shop on Main Street."),
    {scene: 'ginogo', who: '', text: "Gino's Mazda-Go is in your garage, and three downtown deliveries are open."}]},
  {id: 'amateur', title: 'Word gets around', due: () => repLevel() >= 2, steps: [
    say('bill', 'Bill', 'Sal called. Says the Amateur fellas want you in their races. Real cars, real money.'),
    say('bill', 'You', 'Real cars like your pickup?'),
    say('bill', 'Bill', "Ha! Mine's got three hundred thousand miles on it. It's the realest car there is."),
    say('billThink', 'Bill', 'Just look after your engine, kid. A money shift costs money.')]},
  {id: 'billPast', title: 'Bill\'s trophy', due: () => repLevel() >= 2 && SERIES.some(se => se.cat === 'amateur' && se.events.some(ev => evWon(ev.id))), steps: [
    say('trophy', 'Bill', 'Hand me that box off the top shelf. No, the dusty one.'),
    say('trophy', 'Bill', "Nineteen seventy-eight. County Fair Hillclimb. Second place, behind a fella in a little coupe with no muffler."),
    say('trophy', 'You', 'You raced?'),
    say('trophy', 'Bill', "One summer. Then the money ran out and the truck needed a clutch. You've already gone further than I ever did, kid.")]},
  {id: 'pro', title: 'The big leagues', due: () => repLevel() >= 3, steps: [
    say('dex', 'Dex', 'Professional, huh. So they let anybody in now.'),
    say('dex', 'You', 'They let you in.'),
    say('dexMad', 'Dex', "...Fine. Corvette Cup, Speedway, whatever. I'll be there. And this time I'm bringing a real car."),
    say('bill', 'Bill', "That boy's all mouth. Beat him clean, and don't bend anything I'll have to fix.")]},
  {id: 'champ', title: 'Champion', due: () => SERIES.some(se => se.cat === 'pro' && (CAREER.cups || {})[se.id]), steps: [
    say('trophy2', 'Bill', 'Well, would you look at that. Makes mine look like a thimble.'),
    say('trophy2', 'You', 'Put it next to yours. They belong together.'),
    {scene: 'billThink', who: 'Bill', text: '...', hold: 2200},
    say('bill', 'Bill', 'Your mom called. She wants you home for Sunday dinner. Said to bring the trophy. And the car.'),
    {scene: 'end', who: '', text: 'From a borrowed three-wheeler and $0 to a Professional championship. The story continues...'}]}
];
const storySeen = b => !!(CAREER.story && CAREER.story[b.id]) || !!(b.seen && b.seen());
// Saves from before the story: everything already passed counts as seen, so nothing old plays out of the blue
function storyInit() {
  if (CAREER.story) return;
  CAREER.story = {};
  if (CAREER.bought === undefined) CAREER.bought = CAREER.cars.some(c => !['atc110', 'celica91', 'ginogo'].includes(c.id));
  if (CAREER.introSeen !== false) for (const b of STORY) { try { if (b.due()) CAREER.story[b.id] = true; } catch (e) {} }
}
function storyDue() {
  if (!CAREER) return null;
  storyInit();
  return STORY.find(b => !storySeen(b) && (() => { try { return b.due(); } catch (e) { return false; } })()) || null;
}
// Back to the career: a due story beat plays first (with its gift), then the tab you were headed for
function careerGo(tab = 'home') {
  const b = storyDue();
  if (!b) return showCareer(tab);
  CAREER.story[b.id] = true;
  if (b.reward) b.reward();
  careerSave();
  playIntro(() => showCareer(b.after || tab), b.steps);
}
function replayStory(id) {
  const b = id === 'intro' ? {steps: INTRO_STEPS} : STORY.find(x => x.id === id);
  if (b) playIntro(() => showCareer('home'), b.steps);
}
// The Home tab's list of chapters seen so far
function storyCard() {
  storyInit();
  const seen = [{id: 'intro', title: 'Kicked out'}].concat(STORY.filter(storySeen));
  return `<div class="cr-card" style="margin-top:14px"><div class="cr-row"><h3>Story</h3><span class="tier">${seen.length} / ${STORY.length + 1} CHAPTERS</span></div>
    <div class="set-chips" style="flex-wrap:wrap;margin-top:8px">${seen.map((b, i) => `<button type="button" class="cr-btn ghost" data-act="story" data-story="${b.id}">${i + 1}. ${b.title}</button>`).join('')}</div>
    ${seen.length <= STORY.length ? '<p class="sub" style="margin-top:8px">More chapters unlock as your career goes on.</p>' : ''}</div>`;
}

// The story's scenes, drawn flat like the intro's (u = one pixel at 720 lines)
function sceneKit(g, W, H) {
  const u = H / 720;
  return {u, cx: W / 2,
    R: (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); },
    rr: (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); },
    circle: (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); },
    ell: (x, y, rx, ry, a, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); g.fill(); },
    poly: (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); },
    text: (s, x, y, size, c, font = '"Barlow Condensed", Impact, sans-serif', weight = 700, align = 'center') => {
      g.fillStyle = c; g.font = `${weight} ${Math.round(size * u)}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }};
}
// A title card over a spotlit stage (the Mazda-Go, the ending)
function spotStage(g, W, H, K, title, sub) {
  const {u, cx, R} = K;
  R(0, 0, W, H, '#141312');
  const spot = g.createRadialGradient(cx, H * 0.78, 20 * u, cx, H * 0.78, 420 * u); spot.addColorStop(0, 'rgba(255,240,200,0.45)'); spot.addColorStop(1, 'rgba(255,240,200,0)');
  R(0, 0, W, H, spot);
  if (title) K.text(title, cx, H * 0.11, 56, '#f2eee4');
  if (sub) K.text(sub, cx, H * 0.11 + 54 * u, 22, '#e8c84a', '"IBM Plex Mono", monospace', 500);
}
const STORY_SCENES = {
  // Gino's shop: tiled wall with the Italian stripe, a brick oven glowing, the menu board, Gino behind the counter
  gino(g, W, H, t) {
    const K = sceneKit(g, W, H), {u, cx, R, rr, circle, ell, poly} = K, fy = H * 0.68;
    R(0, 0, W, fy, '#ece0c4');
    g.strokeStyle = 'rgba(120,100,70,0.18)'; g.lineWidth = 1.5 * u;
    for (let y = 0; y < fy; y += 26 * u) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (let y = 0; y < fy; y += 26 * u) for (let x = (Math.round(y / (26 * u)) % 2) * 26 * u; x < W; x += 52 * u) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 26 * u); g.stroke(); }
    R(0, H * 0.4, W, 10 * u, '#2f7a3a'); R(0, H * 0.4 + 10 * u, W, 10 * u, '#f2eee4'); R(0, H * 0.4 + 20 * u, W, 10 * u, '#b8231f');
    // The oven: a brick dome with a glowing mouth that flickers
    const ox = W * 0.16, oy = H * 0.5;
    ell(ox, oy, 150 * u, 130 * u, 0, '#8a3f26');
    for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const a = Math.PI + j / 7 * Math.PI, r = (40 + i * 18) * u; R(ox + Math.cos(a) * r * 1.15 - 9 * u, oy + Math.sin(a) * r - 4 * u, 18 * u, 8 * u, i % 2 ? '#9a4a2c' : '#7a3420'); }
    const fl = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 5.3);
    ell(ox, oy + 30 * u, 70 * u, 50 * u, 0, '#2a120a');
    const glow = g.createRadialGradient(ox, oy + 50 * u, 4 * u, ox, oy + 50 * u, 90 * u); glow.addColorStop(0, `rgba(255,170,60,${fl})`); glow.addColorStop(1, 'rgba(255,120,30,0)');
    R(ox - 120 * u, oy - 40 * u, 240 * u, 180 * u, glow);
    // The menu board
    rr(W * 0.62, H * 0.07, W * 0.32, H * 0.28, 6 * u, '#2a2a28'); rr(W * 0.625, H * 0.08, W * 0.31, H * 0.26, 4 * u, '#1d201e');
    K.text("GINO'S PIZZA", W * 0.78, H * 0.12, 30, '#e8c84a');
    [['Cheese', '7.99'], ['Pepperoni', '8.99'], ['The Farmhand', '11.49'], ['Barn Dance Special', '13.99']].forEach(([a, b], i) => {
      K.text(a, W * 0.64, H * 0.17 + i * 22 * u, 17, '#f2eee4', '"IBM Plex Mono", monospace', 500, 'left');
      K.text(b, W * 0.92, H * 0.17 + i * 22 * u, 17, '#f2eee4', '"IBM Plex Mono", monospace', 500, 'right'); });
    // Gino: white shop shirt and apron, red cap, black hair and a big black mustache
    const bx = cx + 40 * u, top = H * 0.17, skin = '#e0ae86', skinD = '#c48e68';
    rr(bx - 150 * u, top + 190 * u, 300 * u, H, 70 * u, '#f4f2ec');
    rr(bx - 100 * u, top + 230 * u, 200 * u, H, 16 * u, '#e6e2d8'); R(bx - 100 * u, top + 230 * u, 200 * u, 8 * u, '#b8231f');
    K.text("GINO'S", bx, top + 280 * u, 28, '#b8231f');
    R(bx - 40 * u, top + 150 * u, 80 * u, 60 * u, skinD);
    circle(bx, top + 92 * u, 90 * u, skin);
    circle(bx - 90 * u, top + 98 * u, 17 * u, skinD); circle(bx + 90 * u, top + 98 * u, 17 * u, skinD);
    ell(bx - 82 * u, top + 70 * u, 14 * u, 30 * u, 0, '#2a2220'); ell(bx + 82 * u, top + 70 * u, 14 * u, 30 * u, 0, '#2a2220');
    g.fillStyle = '#c4161c'; g.beginPath(); g.ellipse(bx, top + 40 * u, 94 * u, 68 * u, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#9a1012'; g.beginPath(); g.ellipse(bx, top + 46 * u, 108 * u, 17 * u, 0, 0, Math.PI); g.fill();
    K.text('G', bx, top + 10 * u, 34, '#f2eee4');
    rr(bx - 52 * u, top + 66 * u, 38 * u, 11 * u, 5 * u, '#1e1816'); rr(bx + 14 * u, top + 66 * u, 38 * u, 11 * u, 5 * u, '#1e1816');
    const blink = (t % 4) < 0.12 ? 0.2 : 1;
    ell(bx - 33 * u, top + 90 * u, 7 * u, 7 * u * blink, 0, '#2a2420'); ell(bx + 33 * u, top + 90 * u, 7 * u, 7 * u * blink, 0, '#2a2420');
    rr(bx - 9 * u, top + 94 * u, 18 * u, 36 * u, 9 * u, skinD);
    ell(bx - 32 * u, top + 138 * u, 42 * u, 17 * u, -0.2, '#1e1816'); ell(bx + 32 * u, top + 138 * u, 42 * u, 17 * u, 0.2, '#1e1816');
    g.strokeStyle = '#7a3a2a'; g.lineWidth = 4 * u; g.beginPath(); g.arc(bx, top + 150 * u, 20 * u, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    // The counter in front, a pizza box on it under his hands
    rr(0, fy - 12 * u, W, 24 * u, 4 * u, '#8a5a32');
    R(0, fy + 12 * u, W, H - fy, '#b8231f'); for (let x = 0; x < W; x += 80 * u) R(x, fy + 12 * u, 4 * u, H, '#9a1d1a');
    poly([[bx - 130 * u, fy - 10 * u], [bx + 130 * u, fy - 10 * u], [bx + 110 * u, fy - 46 * u], [bx - 110 * u, fy - 46 * u]], '#d9c8a4');
    g.strokeStyle = '#8a7650'; g.lineWidth = 3 * u; g.stroke();
    R(bx - 130 * u, fy - 12 * u, 260 * u, 6 * u, '#d8d4c8'); K.text("GINO'S · HOT", bx, fy - 28 * u, 16, '#b8231f');
    circle(bx - 150 * u, fy - 22 * u, 28 * u, skin); circle(bx + 150 * u, fy - 22 * u, 28 * u, skin);
  },
  // Gino's letter on the shop table, a grease spot and a slice at the corner
  letter(g, W, H) {
    const K = sceneKit(g, W, H), {u, cx, R, circle, poly} = K;
    R(0, 0, W, H, '#6a4528'); for (let y = 0; y < H; y += 60 * u) { R(0, y, W, 2 * u, 'rgba(0,0,0,0.25)'); R(0, y + 20 * u, W, 1 * u, 'rgba(255,220,170,0.08)'); }
    g.save(); g.translate(cx, H * 0.42); g.rotate(-0.04);
    R(-250 * u + 8 * u, -250 * u + 10 * u, 500 * u, 500 * u, 'rgba(0,0,0,0.35)');
    R(-250 * u, -250 * u, 500 * u, 500 * u, '#f6f0e0');
    K.text("GINO'S PIZZA", 0, -210 * u, 34, '#b8231f'); R(-200 * u, -186 * u, 400 * u, 3 * u, '#2f7a3a');
    ['Sal,', 'This kid drives like a maniac', 'but never drops a pizza.', 'Let \'em race. We\'re even', 'on the money you owe me.', '', '                    Gino']
      .forEach((s, i) => K.text(s, -200 * u, -140 * u + i * 44 * u, 27, '#2a2a5a', 'Georgia, serif', 'italic 400', 'left'));
    g.fillStyle = 'rgba(190,140,60,0.22)'; g.beginPath(); g.ellipse(150 * u, 170 * u, 46 * u, 34 * u, 0.4, 0, Math.PI * 2); g.fill();
    g.restore();
    // A slice of pizza on a paper plate, bottom right
    circle(W * 0.84, H * 0.8, 110 * u, '#ebe6da');
    poly([[W * 0.84 - 80 * u, H * 0.8 - 40 * u], [W * 0.84 + 70 * u, H * 0.8 - 60 * u], [W * 0.84 + 10 * u, H * 0.8 + 80 * u]], '#e8b84a');
    poly([[W * 0.84 - 80 * u, H * 0.8 - 40 * u], [W * 0.84 + 70 * u, H * 0.8 - 60 * u], [W * 0.84 + 66 * u, H * 0.8 - 48 * u], [W * 0.84 - 76 * u, H * 0.8 - 28 * u]], '#b8742c');
    for (const [dx, dy] of [[-20, -20], [20, -26], [0, 18]]) circle(W * 0.84 + dx * u, H * 0.8 + dy * u, 13 * u, '#b8231f');
  },
  // Dex at night under a sodium lamp, leaning on his black coupe; dexMad: glasses up, scowling, fists down
  dex(g, W, H, t, mad) {
    const K = sceneKit(g, W, H), {u, cx, R, rr, circle, ell, poly} = K, gy = H * 0.72;
    const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#0a0e1e'); sky.addColorStop(1, '#2a2440');
    R(0, 0, W, gy, sky);
    for (let i = 0; i < 40; i++) { const x = (i * 197.3) % W, h = (60 + (i * 53) % 160) * u; R(x, gy - h, 46 * u, h, '#141422');
      for (let j = 0; j < 6; j++) if ((i * 7 + j * 3) % 5 === 0) R(x + 8 * u + (j % 3) * 12 * u, gy - h + 14 * u + Math.floor(j / 3) * 20 * u, 6 * u, 8 * u, '#d8b86a'); }
    R(0, gy, W, H - gy, '#26262a');
    for (let x = -W; x < W * 2; x += 180 * u) poly([[x, H], [x + 8 * u, H], [x + 8 * u + (x - cx) * 0.3, gy], [x + (x - cx) * 0.3, gy]], 'rgba(230,220,180,0.35)');
    // The lamp
    R(W * 0.12, H * 0.1, 10 * u, gy - H * 0.1, '#3a3a3e'); rr(W * 0.12 - 10 * u, H * 0.09, 70 * u, 12 * u, 4 * u, '#3a3a3e');
    const lamp = g.createRadialGradient(W * 0.12 + 50 * u, H * 0.11, 4 * u, W * 0.12 + 50 * u, H * 0.11, 520 * u); lamp.addColorStop(0, 'rgba(255,170,80,0.55)'); lamp.addColorStop(1, 'rgba(255,170,80,0)');
    R(0, 0, W, H, lamp);
    // His car: a low black coupe with a wing and purple underglow
    const k = 1.25 * u, x0 = cx + 140 * u, by = gy + 40 * u;
    const ug = g.createRadialGradient(x0, by + 10 * u, 10 * u, x0, by + 10 * u, 340 * u); ug.addColorStop(0, 'rgba(170,80,255,0.55)'); ug.addColorStop(1, 'rgba(170,80,255,0)'); R(x0 - 400 * u, by - 60 * u, 800 * u, 160 * u, ug);
    poly([[x0 - 280 * k, by - 30 * k], [x0 + 270 * k, by - 30 * k], [x0 + 285 * k, by - 70 * k], [x0 + 200 * k, by - 92 * k], [x0 - 270 * k, by - 98 * k]], '#121214');
    poly([[x0 - 170 * k, by - 96 * k], [x0 + 70 * k, by - 92 * k], [x0 + 5 * k, by - 150 * k], [x0 - 130 * k, by - 152 * k]], '#2a3448');
    R(x0 - 275 * k, by - 110 * k, 70 * k, 8 * k, '#121214'); R(x0 - 255 * k, by - 104 * k, 8 * k, 14 * k, '#121214'); R(x0 - 220 * k, by - 104 * k, 8 * k, 14 * k, '#121214');
    poly([[x0 - 280 * k, by - 96 * k], [x0 + 200 * k, by - 90 * k], [x0 + 200 * k, by - 86 * k], [x0 - 280 * k, by - 92 * k]], 'rgba(255,190,120,0.45)');
    for (const x of [x0 - 180 * k, x0 + 175 * k]) { circle(x, by - 30 * k, 40 * k, '#0c0c0c'); circle(x, by - 30 * k, 27 * k, '#8a8e96'); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; circle(x + Math.cos(a) * 16 * k, by - 30 * k + Math.sin(a) * 16 * k, 5 * k, '#3a3d42'); } }
    rr(x0 + 262 * k, by - 66 * k, 22 * k, 10 * k, 2 * k, '#f6f0d6');
    // Dex: bleached spiky hair, shades, black leather jacket over a white tee, jeans
    const dx = cx - 170 * u, top = H * 0.2, skin = '#e8b996', skinD = '#cc9a76', jacket = '#1a1a1c';
    rr(dx - 60 * u, top + 330 * u, 50 * u, H, 14 * u, '#2e4a78'); rr(dx + 10 * u, top + 330 * u, 50 * u, H, 14 * u, '#29426c');
    rr(dx - 110 * u, top + 150 * u, 220 * u, 210 * u, 50 * u, jacket);
    poly([[dx - 40 * u, top + 150 * u], [dx + 40 * u, top + 150 * u], [dx + 22 * u, top + 300 * u], [dx - 22 * u, top + 300 * u]], '#efece4');
    poly([[dx - 40 * u, top + 150 * u], [dx - 10 * u, top + 150 * u], [dx - 30 * u, top + 230 * u]], '#2a2a2e'); poly([[dx + 40 * u, top + 150 * u], [dx + 10 * u, top + 150 * u], [dx + 30 * u, top + 230 * u]], '#2a2a2e');
    if (!mad) { rr(dx - 120 * u, top + 220 * u, 240 * u, 56 * u, 28 * u, '#232326'); circle(dx - 92 * u, top + 246 * u, 22 * u, skin); circle(dx + 92 * u, top + 238 * u, 22 * u, skin); }
    else { rr(dx - 150 * u, top + 160 * u, 48 * u, 190 * u, 22 * u, jacket); rr(dx + 102 * u, top + 160 * u, 48 * u, 190 * u, 22 * u, jacket); circle(dx - 126 * u, top + 360 * u, 25 * u, skin); circle(dx + 126 * u, top + 360 * u, 25 * u, skin); }
    R(dx - 26 * u, top + 110 * u, 52 * u, 50 * u, skinD);
    ell(dx, top + 70 * u, 64 * u, 74 * u, 0, skin);
    for (let i = 0; i < 7; i++) { const x = dx - 66 * u + i * 22 * u; poly([[x, top + 30 * u], [x + 24 * u, top + 30 * u], [x + 10 * u + (i - 3) * 4 * u, top - 34 * u - (i % 2) * 14 * u]], '#efe0a0'); }
    rr(dx - 66 * u, top + 10 * u, 132 * u, 28 * u, 12 * u, '#efe0a0');
    if (!mad) { rr(dx - 56 * u, top + 56 * u, 112 * u, 26 * u, 10 * u, '#0a0a0c'); R(dx - 44 * u, top + 60 * u, 30 * u, 4 * u, 'rgba(255,255,255,0.35)');
      g.strokeStyle = '#7a3a2a'; g.lineWidth = 4 * u; g.beginPath(); g.moveTo(dx - 20 * u, top + 112 * u); g.quadraticCurveTo(dx + 6 * u, top + 118 * u, dx + 28 * u, top + 102 * u); g.stroke(); }
    else { rr(dx - 56 * u, top + 22 * u, 112 * u, 22 * u, 10 * u, '#0a0a0c');
      rr(dx - 44 * u, top + 58 * u, 30 * u, 7 * u, 3 * u, '#6a5a30'); rr(dx + 14 * u, top + 58 * u, 30 * u, 7 * u, 3 * u, '#6a5a30');
      g.save(); g.translate(dx - 29 * u, top + 54 * u); g.rotate(0.3); R(-18 * u, -3 * u, 36 * u, 6 * u, '#a08a50'); g.restore();
      g.save(); g.translate(dx + 29 * u, top + 54 * u); g.rotate(-0.3); R(-18 * u, -3 * u, 36 * u, 6 * u, '#a08a50'); g.restore();
      circle(dx - 28 * u, top + 72 * u, 6 * u, '#2a2420'); circle(dx + 28 * u, top + 72 * u, 6 * u, '#2a2420');
      g.strokeStyle = '#7a3a2a'; g.lineWidth = 4 * u; g.beginPath(); g.arc(dx, top + 124 * u, 18 * u, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
    rr(dx - 6 * u, top + 70 * u, 12 * u, 26 * u, 6 * u, skinD);
  },
  dexMad(g, W, H, t) { STORY_SCENES.dex(g, W, H, t, true); },
  // Your little apartment at night: Mom on the phone, a ramen cup, the rent envelope stamped PAID
  phone(g, W, H, t) {
    const K = sceneKit(g, W, H), {u, cx, R, rr, circle, ell} = K, ty = H * 0.74;
    R(0, 0, W, ty, '#38404e');
    rr(W * 0.62, H * 0.1, W * 0.28, H * 0.42, 6 * u, '#20242c'); R(W * 0.632, H * 0.12, W * 0.256, H * 0.38, '#101830');
    circle(W * 0.82, H * 0.2, 26 * u, '#e8e4c8'); circle(W * 0.83, H * 0.195, 22 * u, '#101830');
    for (let i = 0; i < 12; i++) R(W * 0.64 + (i * 47 % (W * 0.24)), H * 0.38 + (i * 31 % 50) * u, 18 * u, H * 0.12, '#1a2238');
    R(W * 0.632 + W * 0.126, H * 0.12, 6 * u, H * 0.38, '#20242c');
    const lampG = g.createRadialGradient(W * 0.2, H * 0.6, 10 * u, W * 0.2, H * 0.6, 420 * u); lampG.addColorStop(0, 'rgba(255,210,140,0.35)'); lampG.addColorStop(1, 'rgba(255,210,140,0)');
    R(0, 0, W, H, lampG);
    R(0, ty, W, H - ty, '#6a4a2e'); R(0, ty, W, 8 * u, '#7e5a38');
    // The ramen cup and the rent envelope
    rr(W * 0.14, ty - 90 * u, 80 * u, 92 * u, 8 * u, '#f2eee4'); R(W * 0.14, ty - 70 * u, 80 * u, 22 * u, '#c4161c');
    g.save(); g.translate(W * 0.75, ty + 50 * u); g.rotate(0.08); R(-110 * u, -50 * u, 220 * u, 110 * u, '#e9e2cc');
    g.strokeStyle = '#2f9a3a'; g.lineWidth = 5 * u; g.strokeRect(-70 * u, -26 * u, 140 * u, 52 * u); K.text('RENT PAID', 0, 0, 28, '#2f9a3a'); g.restore();
    // The phone in your hand: Mom's call, the timer running, sound waves pulsing
    const px = cx - 30 * u, py = H * 0.12;
    circle(px + 10 * u, py + 440 * u, 70 * u, '#e2b48e'); rr(px - 70 * u, py + 400 * u, 160 * u, H, 50 * u, '#4a6a8a');
    rr(px - 110 * u, py, 220 * u, 420 * u, 30 * u, '#16161a'); rr(px - 98 * u, py + 18 * u, 196 * u, 384 * u, 20 * u, '#22345a');
    circle(px, py + 120 * u, 50 * u, '#e8a0a8'); K.text('M', px, py + 120 * u, 50, '#fff');
    K.text('Mom', px, py + 210 * u, 40, '#f2eee4');
    const s = Math.floor(t) % 60; K.text(`0:${String(s).padStart(2, '0')}`, px, py + 252 * u, 20, '#a8b8d8', '"IBM Plex Mono", monospace', 500);
    rr(px - 36 * u, py + 320 * u, 72 * u, 72 * u, 36 * u, '#d03030'); R(px - 18 * u, py + 352 * u, 36 * u, 8 * u, '#fff');
    g.strokeStyle = 'rgba(232,200,74,0.8)'; g.lineWidth = 4 * u;
    for (let i = 0; i < 3; i++) { const a = ((t * 1.5 + i / 3) % 1); g.globalAlpha = 1 - a; g.beginPath(); g.arc(px + 110 * u, py + 60 * u, (20 + a * 70) * u, -0.7, 0.7); g.stroke(); }
    g.globalAlpha = 1;
  },
  // Bill's shelf: his old trophy and a faded photo of him with the car; trophy2 adds yours beside it, bigger and gold
  trophy(g, W, H, t, mine) {
    const K = sceneKit(g, W, H), {u, cx, R, rr, circle, ell, poly} = K, sy = H * 0.62;
    const wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#2c3036'); wall.addColorStop(1, '#3e4248'); R(0, 0, W, H, wall);
    for (let y = 30 * u; y < H; y += 46 * u) for (let x = ((y / (46 * u)) % 2) * 50 * u - 50 * u; x < W; x += 100 * u) { g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2 * u; g.strokeRect(x, y, 100 * u, 46 * u); }
    const lamp = g.createRadialGradient(cx, H * 0.3, 10 * u, cx, H * 0.3, 520 * u); lamp.addColorStop(0, 'rgba(255,225,160,0.45)'); lamp.addColorStop(1, 'rgba(255,225,160,0)'); R(0, 0, W, H, lamp);
    rr(W * 0.08, sy, W * 0.84, 22 * u, 3 * u, '#6a4a2c'); R(W * 0.08, sy + 22 * u, W * 0.84, 8 * u, '#3e2a18');
    // Oil cans and a box of spark plugs at the ends
    rr(W * 0.11, sy - 110 * u, 60 * u, 110 * u, 6 * u, '#c8a024'); K.text('OIL', W * 0.11 + 30 * u, sy - 60 * u, 18, '#2a2420');
    rr(W * 0.17, sy - 80 * u, 60 * u, 80 * u, 6 * u, '#2a6aa8'); rr(W * 0.82, sy - 50 * u, 80 * u, 50 * u, 4 * u, '#d8d4c8'); K.text('PLUGS', W * 0.82 + 40 * u, sy - 25 * u, 16, '#b8231f');
    // The photo: Bill young, a mustache already, beside a little hillclimb car, all gone sepia
    const fx = W * 0.27, fw = 210 * u, fh = 160 * u;
    g.save(); g.translate(fx + fw / 2, sy - fh / 2 - 10 * u); g.rotate(-0.06);
    R(-fw / 2, -fh / 2, fw, fh, '#4a3020'); R(-fw / 2 + 12 * u, -fh / 2 + 12 * u, fw - 24 * u, fh - 24 * u, '#c8a878');
    R(-fw / 2 + 12 * u, 20 * u, fw - 24 * u, fh / 2 - 32 * u, '#a88858');
    poly([[-80 * u, 30 * u], [20 * u, 30 * u], [26 * u, 6 * u], [-10 * u, 0], [-60 * u, -4 * u]], '#6a4a30'); circle(-60 * u, 32 * u, 12 * u, '#3a2818'); circle(4 * u, 32 * u, 12 * u, '#3a2818');
    rr(40 * u, -30 * u, 30 * u, 70 * u, 10 * u, '#5a4030'); circle(55 * u, -42 * u, 16 * u, '#b08860'); R(44 * u, -38 * u, 22 * u, 5 * u, '#5a4030');
    g.restore();
    // Bill's trophy: a small cup on a wooden plinth, the silver gone dull
    const trophyAt = (x, s, metal, shine, plaque) => {
      rr(x - 60 * s, sy - 50 * s, 120 * s, 50 * s, 4 * s, '#3e2a18'); rr(x - 46 * s, sy - 40 * s, 92 * s, 22 * s, 3 * s, '#c8b070');
      K.text(plaque, x, sy - 29 * s, 11 * s / u, '#2a2420', '"IBM Plex Mono", monospace', 600);
      R(x - 10 * s, sy - 100 * s, 20 * s, 50 * s, metal); rr(x - 34 * s, sy - 60 * s, 68 * s, 12 * s, 4 * s, metal);
      poly([[x - 70 * s, sy - 230 * s], [x + 70 * s, sy - 230 * s], [x + 40 * s, sy - 130 * s], [x + 18 * s, sy - 100 * s], [x - 18 * s, sy - 100 * s], [x - 40 * s, sy - 130 * s]], metal);
      g.strokeStyle = metal; g.lineWidth = 10 * s; g.beginPath(); g.arc(x - 72 * s, sy - 190 * s, 26 * s, 0.5 * Math.PI, 1.5 * Math.PI); g.stroke(); g.beginPath(); g.arc(x + 72 * s, sy - 190 * s, 26 * s, -0.5 * Math.PI, 0.5 * Math.PI); g.stroke();
      poly([[x - 50 * s, sy - 226 * s], [x - 30 * s, sy - 226 * s], [x - 20 * s, sy - 130 * s], [x - 30 * s, sy - 130 * s]], shine);
    };
    trophyAt(W * 0.52, 0.72 * u, '#9a968a', 'rgba(255,255,255,0.18)', '1978 HILLCLIMB 2ND');
    if (mine) { const k = 1.15 * u, gl = 0.5 + 0.3 * Math.sin(t * 2);
      const halo = g.createRadialGradient(W * 0.7, sy - 160 * k, 10 * u, W * 0.7, sy - 160 * k, 260 * u); halo.addColorStop(0, `rgba(255,220,100,${gl * 0.45})`); halo.addColorStop(1, 'rgba(255,220,100,0)'); R(0, 0, W, H, halo);
      trophyAt(W * 0.7, k, '#e0b030', 'rgba(255,250,210,0.55)', typeof mine === 'string' ? mine : 'PRO CHAMPION'); }
  },
  trophy2(g, W, H, t) { STORY_SCENES.trophy(g, W, H, t, true); },
  // Gino's Mazda-Go under the spotlight: red three-wheeler with the white pizza box, red lid, green band
  ginogo(g, W, H) {
    const K = sceneKit(g, W, H), {u, cx, R, rr, circle, poly} = K;
    spotStage(g, W, H, K, '1931 MAZDA-GO', "Gino's delivery wagon");
    const gy = H * 0.82, k = 1.15 * u;
    const wheel = (x, r) => { circle(x, gy - r, r, '#151413'); circle(x, gy - r, r * 0.55, '#b8231f'); circle(x, gy - r, r * 0.18, '#d8d4c8'); };
    wheel(cx - 190 * k, 62 * k); wheel(cx + 210 * k, 62 * k);
    rr(cx - 300 * k, gy - 150 * k, 250 * k, 26 * k, 6 * k, '#7a4a26');   // the bed
    rr(cx - 290 * k, gy - 290 * k, 220 * k, 142 * k, 8 * k, '#f4f2ec'); R(cx - 290 * k, gy - 300 * k, 220 * k, 22 * k, '#c4161c'); R(cx - 290 * k, gy - 210 * k, 220 * k, 16 * k, '#2f7a3a');
    K.text("GINO'S", cx - 180 * k, gy - 245 * k, 34 * k / u, '#b8231f');
    rr(cx - 60 * k, gy - 160 * k, 150 * k, 60 * k, 14 * k, '#c4161c');            // engine cover and tank
    rr(cx - 50 * k, gy - 215 * k, 110 * k, 26 * k, 10 * k, '#1a1918');            // the saddle
    g.strokeStyle = '#2a2826'; g.lineWidth = 12 * k; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx + 90 * k, gy - 130 * k); g.lineTo(cx + 210 * k, gy - 62 * k); g.stroke();
    g.beginPath(); g.moveTo(cx + 120 * k, gy - 130 * k); g.lineTo(cx + 160 * k, gy - 290 * k); g.lineTo(cx + 120 * k, gy - 300 * k); g.stroke();
    poly([[cx + 150 * k, gy - 140 * k], [cx + 270 * k, gy - 110 * k], [cx + 265 * k, gy - 130 * k], [cx + 160 * k, gy - 160 * k]], '#c4161c');   // front fender
    circle(cx + 182 * k, gy - 250 * k, 18 * k, '#d8d4c8'); circle(cx + 186 * k, gy - 250 * k, 12 * k, '#fff6d6');
  },
  end(g, W, H, t) {
    const K = sceneKit(g, W, H), {u, cx, R} = K;
    R(0, 0, W, H, '#0c0b0a');
    for (let i = 0; i < 90; i++) { const x = (i * 211.7) % W, y = (i * 97.3) % (H * 0.7), a = 0.3 + 0.5 * Math.abs(Math.sin(t * 0.8 + i)); R(x, y, 2 * u, 2 * u, `rgba(255,250,230,${a})`); }
    K.text('@GAME_CAPS@', cx, H * 0.34, 92, '#e8c84a');
    K.text('Champion', cx, H * 0.34 + 80 * u, 30, '#f2eee4', '"IBM Plex Mono", monospace', 500);
  }
};
// Ground paint: the start and finish line, and on the strip the lane line and the quarter-mile mark
// ---------- The racing line (Settings > Racing line, or G while driving) ----------
// A driving line painted on the road ahead like Gran Turismo's: green where you can stay flat out, yellow where you
// should lift and coast (just before a braking zone, or holding a steady speed through a long bend), red where you
// need to be braking. The path is worked out once per map: the road's centerline relaxed toward the smoothest line
// the road allows (least curvature, so it swings wide, clips the apex and runs out wide again), kept a car's width
// inside the edges. The colors are worked out every frame from your car and your speed: the fastest speed the bend
// allows at each point (from the car's grip, sqrt(grip x g / curvature)), the braking envelope worked back from each
// bend (at 80% of the car's braking, so keyboard stops make it), and your own speed carried forward along the line
// as if you stayed flat out, so the red starts exactly where you would have to brake at the speed you are doing.
const RL = {key: null, n: 0, ds: 2, x: null, y: null, vk: null, envKey: null, envF: null, envB: null, col: null};
const lineless = k => k === 'lot' || k === 'suburb' || k === 'willow' || k === 'city' || k === 'strip' || k === 'trail' || isOffMap(k) || k === 'freeway' || (NIGHT_WORLD && k === 'night');
// In the open world: the line of the track region the car is in (none on the county roads or in the towns)
const worldLineRegion = () => { const C = WORLD && WORLD.ctx; return C && C !== WORLD.link && C.kind && !lineless(C.kind) ? C : null; };
const hasRacingLine = () => isWorld() ? !!worldLineRegion() : !(lineless(MAP_KIND) || isFreewayMap());
const racingLineOn = () => SETTINGS.line !== 'off' && hasRacingLine() && LESSON === null && RACE === null && !STUDIO && !cineNow();   // (not in a Studio replay or photo, or a race's films)
function buildRacingLine() {
  const L = ROUTE_LEN, loop = !ROUTE_OPEN, night = isNightMap();
  const half = u => Math.max(0.3, (night ? nightHw(u) : CFG.RW) - 1.25);   // how far the line may stray from the center
  // Solve coarse to fine (40, 20, 10, 5 m between points): each level relaxes the offsets toward the least-curvature
  // line, (-p[i-2] + 4p[i-1] + 4p[i+1] - p[i+2]) / 6, a step that spreads slowly, so the coarse levels set the big shape
  let prev = null;
  for (const D of [40, 20, 10, 5]) {
    const n = Math.max(8, Math.round(L / D)), d = L / n, m = loop ? n : n + 1;
    const cx = new Float64Array(m), cy = new Float64Array(m), nx = new Float64Array(m), ny = new Float64Array(m), hw = new Float64Array(m), o = new Float64Array(m);
    for (let i = 0; i < m; i++) {
      const p = pointAt(Math.min(L - 0.01, i * d));
      cx[i] = p.x; cy[i] = p.y; nx[i] = -p.dy; ny[i] = p.dx; hw[i] = half(i * d);
      if (prev) { const f = i * d / prev.d, k = Math.floor(f), t = f - k, a = prev.o[Math.min(k, prev.o.length - 1) % prev.o.length], b = prev.o[Math.min(k + 1, prev.o.length - 1) % prev.o.length];
        o[i] = clamp(a + (b - a) * t, -hw[i], hw[i]); }
    }
    const at = j => loop ? ((j % m) + m) % m : clamp(j, 0, m - 1);
    const iters = D === 5 ? 260 : 160;
    for (let it = 0; it < iters; it++) for (let i = loop ? 0 : 2; i < (loop ? m : m - 2); i++) {
      const a = at(i - 2), b = at(i - 1), c = at(i + 1), e = at(i + 2);
      const tx = (-(cx[a] + nx[a] * o[a]) + 4 * (cx[b] + nx[b] * o[b]) + 4 * (cx[c] + nx[c] * o[c]) - (cx[e] + nx[e] * o[e])) / 6;
      const ty = (-(cy[a] + ny[a] * o[a]) + 4 * (cy[b] + ny[b] * o[b]) + 4 * (cy[c] + ny[c] * o[c]) - (cy[e] + ny[e] * o[e])) / 6;
      const want = (tx - cx[i]) * nx[i] + (ty - cy[i]) * ny[i];
      o[i] = clamp(o[i] + 0.5 * (want - o[i]), -hw[i], hw[i]);
    }
    prev = {d, o};
  }
  // The line every 2 m along the road, and its curvature (from points 6 m either side, so it is smooth)
  const ds = RL.ds, n = loop ? Math.floor(L / ds) : Math.floor(L / ds) + 1;
  const X = new Float32Array(n), Y = new Float32Array(n), K = new Float32Array(n), G = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = Math.min(L - 0.01, i * ds), f = u / prev.d, k = Math.floor(f), t = f - k, m = prev.o.length;
    const a = prev.o[loop ? k % m : Math.min(k, m - 1)], b = prev.o[loop ? (k + 1) % m : Math.min(k + 1, m - 1)];
    const q = roadside(u, a + (b - a) * t); X[i] = q.x; Y[i] = q.y;
  }
  const at = j => loop ? ((j % n) + n) % n : clamp(j, 0, n - 1);
  for (let i = 0; i < n; i++) {
    const a = at(i - 3), c = at(i + 3), ax = X[i] - X[a], ay = Y[i] - Y[a], bx = X[c] - X[i], by = Y[c] - Y[i];
    const cr = ax * by - ay * bx, la = Math.hypot(ax, ay), lb = Math.hypot(bx, by), lc = Math.hypot(X[c] - X[a], Y[c] - Y[a]);
    K[i] = la && lb && lc ? 2 * Math.abs(cr) / (la * lb * lc) : 0;
    G[i] = Math.hypot(X[at(i + 1)] - X[i], Y[at(i + 1)] - Y[i]) || ds;   // the real distance to the next point (shorter inside a bend)
  }
  const K2 = new Float32Array(n);   // smoothed over about 20 m, so a noisy sample does not punch a hole in the speeds
  for (let i = 0; i < n; i++) { let a = 0, w = 0; for (let j = -5; j <= 5; j++) { const q = 6 - Math.abs(j); a += K[at(i + j)] * q; w += q; } K2[i] = a / w; }
  // ...then each point takes the tightest of its neighbors within 10 m, so the smoothing never softens a bend's apex
  const K3 = new Float32Array(n);
  for (let i = 0; i < n; i++) { let m = 0; for (let j = -5; j <= 5; j++) m = Math.max(m, K2[at(i + j)]); K3[i] = m; }
  Object.assign(RL, {n, loop, X, Y, K: K3, G, P: null, grade: null, planKey: null, envKey: null, col: new Uint8Array(n)});
}
// What the car can do right now: cornering grip, braking, its power and its top speed in top gear
function racingLimits() {
  const hot = tireLine(), sg = surfGrip() * hot, bank = MAP_KIND === 'oval' || MAP_KIND === 'ovalR' ? 1.45 : 1;
  let lat = 9.81 * Math.min(CFG.muF, CFG.muR) * sg * 0.68 * bank;   // (0.68 since the front-grip handicap went: cars now hold about 0.9 of their tires' grip)   // (a margin under the limit, for a person on a keyboard: skid pad bots held 0.71-0.97 of it)
  if (CFG.trikeTips) lat = Math.min(lat, (CFG.tipAccel || 8) * 0.8);   // three-wheelers and the bike lean over long before the tires go
  const brake = brakeBase() * hot * Math.max(CFG.studs ? sg : 0, Math.min(1, sg / hot + 0.1)) * (CFG.horse ? 0.45 : 1) * (CFG.brakeMul || 1) * (CFG.brakes ? CFG.brakes.bite : 1) * 0.8;
  let vTop = 90;
  if (CFG.horse) vTop = CFG.horse.vTop;
  else if (CFG.ratios && CFG.fd && CFG.r) {
    const rs = Object.keys(CFG.ratios).filter(k => k !== 'R').map(k => CFG.ratios[k]).filter(x => x > 0);
    if (rs.length) vTop = CFG.redline * 2 * Math.PI / 60 * CFG.r / (Math.min(...rs) * CFG.fd * (S.low ? 1 : 1));
  }
  const share = CFG.drive === 'awd' ? 1 : CFG.drive === 'front' ? CFG.b / CFG.wb : 1 - CFG.b / CFG.wb;
  const P = (CFG.hpEst || 100) * 745.7 * 0.82 * (S.heatMul || 1), m = CFG.mass + (S.trailerKg || 0);
  return {lat, brake, vTop, trac: 9.81 * Math.min(CFG.muF, CFG.muR) * sg * share * 0.95, P, m, sg};
}
// The braking envelopes: the fastest you can be at each point and still make every bend after it, driving forward
// along the route (envF) and the other way round (envB, for a free drive the wrong way)
function racingEnvelope(lim) {
  const key = [MAP_KIND, lim.lat.toFixed(2), lim.brake.toFixed(2), lim.vTop.toFixed(1)].join();
  if (RL.envKey === key) return;
  const n = RL.n, F = new Float32Array(n), B = new Float32Array(n), vk = new Float32Array(n);
  for (let i = 0; i < n; i++) vk[i] = Math.min(lim.vTop, Math.sqrt(lim.lat / Math.max(RL.K[i], 1e-5)));
  F.set(vk); B.set(vk);
  const passes = RL.loop ? 2 : 1;   // (a loop: twice round, so the bends just past the line reach back over it)
  for (let p = 0; p < passes; p++) for (let j = n - 1; j >= 0; j--) {
    const nx = j + 1 < n ? j + 1 : RL.loop ? 0 : -1;
    if (nx >= 0) F[j] = Math.min(F[j], Math.sqrt(F[nx] * F[nx] + 2 * lim.brake * RL.G[j]));
  }
  for (let p = 0; p < passes; p++) for (let j = 0; j < n; j++) {
    const pv = j - 1 >= 0 ? j - 1 : RL.loop ? n - 1 : -1;
    if (pv >= 0) B[j] = Math.min(B[j], Math.sqrt(B[pv] * B[pv] + 2 * lim.brake * RL.G[pv]));
  }
  Object.assign(RL, {envKey: key, envF: F, envB: B, vk});
}
// What the colors go by: a plan a person on a keyboard can drive. racingEnvelope brakes at 80% all the way into the bend,
// which is right for timing a lap but not for advice: the key is all or nothing, and with the tires turning too a car
// without ABS locks its front wheels and goes straight on. So here braking and cornering share the grip (planBrake: how
// much of the braking is left at a share c of the cornering grip), which ends the braking before the turn-in, and the
// road's rise and fall counts. RL.pF, RL.pB: the fastest at each point going forward / backward along the route
const PLAN = {abs: [0.2, 0.45], not: [0.2, 0.4], lat: 0.9, react: 0.28, coast: 0.7, over: [1, 1.18]};
// (abs, not: with and without ABS, braking falls from all of it to none between these shares; lat: the corner speed aimed for,
// as a share of racingLimits' cornering; coast: how much of the slowing from lifting off is counted on; over: how far past the
// plan you may be in a bend before it goes red, from a gentle bend, where the brakes still work, to a hard one)
const planBrake = c => { const q = CFG.abs || CFG.trikeTips || CFG.horse ? PLAN.abs : PLAN.not; return clamp((q[1] - c) / (q[1] - q[0]), 0, 1); };
function racingPlan(lim) {
  const n = RL.n, loop = RL.loop, at = i => loop ? ((i % n) + n) % n : clamp(i, 0, n - 1);
  if (!RL.grade || RL.gradeOf !== LOC) {   // the slope along the line, over 12 m (a track has other heights in the open world)
    const z = new Float32Array(n); for (let i = 0; i < n; i++) z[i] = elev(RL.X[i], RL.Y[i]);
    RL.grade = new Float32Array(n); RL.gradeOf = LOC; RL.planKey = null;
    for (let i = 0; i < n; i++) { let d = 0; for (let k = -3; k < 3; k++) d += RL.G[at(i + k)]; RL.grade[i] = clamp((z[at(i + 3)] - z[at(i - 3)]) / Math.max(d, 1), -0.25, 0.25); }
  }
  // (hot brakes: the colors come earlier as they fade, in steps, so the plan is not worked out again every frame: 095)
  const fade = brakeLine(), key = [RL.envKey, !!CFG.abs, CFG.dragMul, fade].join();
  if (RL.planKey === key) return;
  const pk = new Float32Array(n), F = new Float32Array(n), B = new Float32Array(n), full = lim.lat / 0.68, lat = lim.lat * PLAN.lat;
  for (let i = 0; i < n; i++) pk[i] = Math.min(lim.vTop, Math.sqrt(lat / Math.max(RL.K[i], 1e-5)));
  F.set(pk); B.set(pk);
  // the speed at a point from the speed at the next one along: braking with what the bend leaves, or just lifting off
  const back = (v, i, up) => { const v2 = v * v, dec = lim.brake * fade * planBrake(v2 * RL.K[i] / full) + PLAN.coast * (0.5 + 0.00035 * (CFG.dragMul || 1) * v2) + 9.81 * up; return Math.sqrt(v2 + 2 * Math.max(0, dec) * RL.G[i]); };
  for (let p = 0; p < (loop ? 2 : 1); p++) {
    for (let j = n - 1; j >= 0; j--) if (loop || j + 1 < n) F[j] = Math.min(F[j], back(F[at(j + 1)], j, RL.grade[j]));
    for (let j = 0; j < n; j++) if (loop || j > 0) B[j] = Math.min(B[j], back(B[at(j - 1)], at(j - 1), -RL.grade[j]));
  }
  Object.assign(RL, {planKey: key, pF: F, pB: B, pk});
}
const RL_CACHE = new Map();
const RL_COLS = [[60, 214, 76], [244, 208, 52], [238, 62, 46]];   // green, yellow, red
// Have the line for the map you are on ready in RL (also what a cut corner is measured against: 402)
function ensureRacingLine() {
  const key = MAP_KIND + ':' + CFG.RW + ':' + ROUTE_LEN.toFixed(1);
  if (RL.key !== key) {   // (each track's line is kept, so driving between the open world's tracks never rebuilds one)
    if (RL.key) RL_CACHE.set(RL.key, Object.assign({}, RL));
    const c = RL_CACHE.get(key);
    if (c) Object.assign(RL, c); else { RL.key = key; buildRacingLine(); }
    RL.key = key;
  }
}
function drawRacingLine(dt) {
  ensureRacingLine();
  if (!RL.n) return;
  const lim = racingLimits(); racingEnvelope(lim); racingPlan(lim);
  const n = RL.n, u = nearestArc(S.x, S.y), p = pointAt(u);
  const dir = Math.cos(S.h) * p.dx + Math.sin(S.h) * p.dy >= 0 || Math.abs(S.v) < 0.5 && !RL.back ? 1 : -1;
  RL.back = dir < 0;
  const env = dir > 0 ? RL.pF : RL.pB, i0 = Math.round(u / RL.ds);
  // Carry your speed forward along the line. Green: flat out (speed grows by the car's power, held by traction, less the
  // drag). Red: over the envelope, so braking (speed falls along it). Yellow: at the limit of a long bend, holding it
  const N = Math.min(260, Math.round(Math.max(120, Math.abs(S.v) * 8) / RL.ds)), st = [];   // (eight seconds ahead, up to 520 m)
  const step = (i, k) => RL.loop ? ((i + k) % n + n) % n : clamp(i + k, 0, n - 1);
  let vp = Math.abs(S.v);
  for (let j = 0; j <= N; j++) {
    let i = i0 + dir * j;
    if (RL.loop) i = ((i % n) + n) % n; else if (i < 0 || i >= n) break;
    const nx = RL.loop ? ((i + dir) % n + n) % n : i + dir, dd = RL.G[dir > 0 ? i : Math.max(0, i - 1)];
    const e = env[i], en = nx >= 0 && nx < n ? env[nx] : e;
    // (in a bend the tires are busy cornering, so there is less grip left to put the power down: the friction circle)
    const use = Math.min(0.98, vp * vp * RL.K[i] / (lim.lat / 0.75));
    const a = Math.min(lim.trac * Math.sqrt(1 - use * use), lim.P / (lim.m * Math.max(vp, 3))) - (0.15 + 0.00035 * (CFG.dragMul || 1) * vp * vp) - 9.81 * dir * RL.grade[i];
    const vAcc = vp >= lim.vTop ? vp : Math.sqrt(Math.max(0, vp * vp + 2 * a * dd));
    let s;
    if (vp >= e - 0.3) {   // on (or over) the envelope: braking if a bend ahead is what holds it down, holding if this bend is
      // (so is a bend that tightens, where over the next 16 m the speed has to fall by more than lifting off gives)
      // Already turning and a little too fast is yellow, not red: the tires hold it if you lift, and a stab of the brake
      // would take the steering away. Red there only when it is well past what the bend takes
      const ef = env[step(i, dir * 8)], drop = (e * e - ef * ef) / 32, c = e * e * RL.K[i] / (lim.lat / 0.68), turning = planBrake(c) < 0.5;
      s = turning ? vp > e * (PLAN.over[0] + (PLAN.over[1] - PLAN.over[0]) * clamp(vp * vp * RL.K[i] / (lim.lat / 0.68) / (CFG.abs ? 1.6 : 1) * 5 - 1.5, 0, 1)) + 0.7 ? 2 : 1 : vp > e + 1 || e < RL.pk[i] - 0.5 || drop > 0.6 + 0.00035 * (CFG.dragMul || 1) * e * e ? 2 : 1;
      vp = Math.min(vAcc, Math.max(en, Math.sqrt(Math.max(0, vp * vp - 2 * lim.brake * dd))));
    } else {   // below it: flat out, unless the car has more power than the cornering tires can put down (feed it in: yellow)
      s = use > 0.65 && lim.P / (lim.m * Math.max(vp, 3)) > lim.trac * Math.sqrt(1 - use * use) * 1.35 ? 1 : 0;
      vp = Math.min(vAcc, en);
    }
    st.push(s);
  }
  // Runs shorter than 6 m take the color before them, so the line does not flicker
  for (let j = 1; j < st.length; j++) if (st[j] !== st[j - 1]) { let k = j; while (k < st.length && st[k] === st[j]) k++; if (k - j < 3 && k < st.length) for (let q = j; q < k; q++) st[q] = st[j - 1]; }
  // One long stop stays one red: a yellow gap of up to 12 m inside it is filled
  for (let j = 1, r = -9; j < st.length; j++) if (st[j] === 2) { if (r >= 0 && j - r > 1 && j - r <= 7 && !st.slice(r + 1, j).includes(0)) st.fill(2, r + 1, j); r = j; }
  // A person needs a moment: the red begins that much sooner (seeing it, and half of the pedal's travel, 3 a second)
  const lead = PLAN.react + 0.17 * 100 / (SETTINGS.brakeRate || 100);
  for (let j = 1; j < st.length; j++) if (st[j] === 2 && st[j - 1] !== 2) for (let k = j - 1, m = Math.round(Math.max(Math.abs(S.v), 5) * lead / RL.ds); k >= Math.max(0, j - m); k--) st[k] = 2;
  // Lift a moment before every braking zone: the half second of road before the red goes yellow
  for (let j = 1; j < st.length; j++) if (st[j] === 2 && st[j - 1] !== 2) {
    const back = Math.round(Math.max(4, Math.abs(S.v) * 0.45) / RL.ds);
    for (let k = j - 1; k >= Math.max(0, j - back) && st[k] === 0; k--) st[k] = 1;
  }
  linePaint(st, u, dir, dt);   // a smooth copy of the line, its colors eased (364)
}
function drawEventMarks() {
  if (RX.kind === 'strip') {
    // the start, the finish (a wide line) and, on a half-mile run, a thin mark at the quarter; the center dashes run on past
    lotPaint(0, -5, 0, 5, 0.5, '#e8c84a'); lotPaint(RX.target, -5, RX.target, 5, 1.2);
    if (RX.target > QUARTER + 1) lotPaint(QUARTER, -5, QUARTER, 5, 0.3);
    for (let x = 0; x < RX.target + 200; x += 12) if (Math.abs(x - CAMX) < 260) lotPaint(x, 0, x + 6, 0, 0.2);
  } else {
    for (const u of ROUTE_OPEN ? [RX.u0, RX.uEnd] : [0.5]) {   // the start line (and on a point-to-point road, the finish)
      const a = roadside(u, -CFG.RW), b = roadside(u, CFG.RW);
      if (Math.hypot(a.x - CAMX, a.y - CAMY) < 300) lotPaint(a.x, a.y, b.x, b.y, 1.0);
    }
    // The checkpoint gates: the one you need next painted bright yellow, the others faint
    RX.cps.forEach((cu, k) => {
      const next = RX.lap >= 0 && k === RX.cpNext, c0 = roadside(cu, -CFG.RW), c1 = roadside(cu, CFG.RW);
      if (Math.hypot(c0.x - CAMX, c0.y - CAMY) < 220) lotPaint(c0.x, c0.y, c1.x, c1.y, next ? 0.8 : 0.4, next ? '#f0c040' : 'rgba(240,192,64,0.35)');
    });
  }
}
function addEventItems(items, dist) {
  // The ghost: the recorded car, see-through, where it was at this moment of its run
  if (RX.ghost) {
    const g = ghostPose(RX.ghost, Math.max(0, RX.t)), d = dist(g.x, g.y);
    if (d < 350 && d > 1.5 && !hiddenByTerrain(g.x, g.y)) glcItem(items, d, g.x, g.y, () => { const a = ctx.globalAlpha; ctx.globalAlpha = 0.42; RIDE = g.tilt || g.wh ? {oz: elev(g.x, g.y) + g.hz, gu: g.gu || 0, gv: 0, tilt: g.tilt || 0, tv: g.tv || 0, wh: g.wh || 0} : g.hz > 0.02 ? {oz: elev(g.x, g.y) + Math.max(0, g.hz), gu: g.gu, gv: 0} : null; FLAME_CAR = RX.ghost; drawOther(RX.ghost.car, g.x, g.y, g.h, RX.ghost.paint || CARS[RX.ghost.car].paint, cosmOpt(RX.ghost.car, RX.ghost.mods)); FLAME_CAR = null; RIDE = null; ctx.globalAlpha = a; });
  }
  // Gate posts either side of each checkpoint, with a flag on top: yellow for the next one, gray for the rest
  if (RX.cps) RX.cps.forEach((cu, k) => {
    const next = RX.lap >= 0 && k === RX.cpNext;
    for (const side of [-1, 1]) {
      const q = roadside(cu, side * (CFG.RW + 1.2)), d = dist(q.x, q.y);
      if (d > 220 || hiddenByTerrain(q.x, q.y)) continue;
      const cp = {x: q.x, y: q.y, hx: q.dx, hy: q.dy}, col = next ? '#f0c040' : '#8a8478';
      glcItem(items, d, q.x, q.y, () => { drawBox(cp, -0.08, 0.08, -0.08, 0.08, 0, 2.4, '#d8d4c8', '#e8e4da', '#b8b4a8', null);
        drawBox(cp, -0.05, 0.05, side > 0 ? -0.75 : 0.05, side > 0 ? -0.05 : 0.75, 1.9, 2.35, col, tint(col, 0.1), tint(col, -0.15), null); });
    }
  });
  for (const ai of RX.ais) {
    const p = aiPose(ai), d = dist(p.x, p.y);
    if (d < 350 && !(GLC.on ? false : hiddenByTerrain(p.x, p.y))) glcItem(items, d, p.x, p.y, () => { if (ai.hz > 0.02) RIDE = {oz: elev(p.x, p.y) + ai.hz, gu: ai.gu || 0, gv: 0}; DENT_CAR = ai; drawOther(ai.body, p.x, p.y, p.h, ai.paint); RIDE = null; });
  }
}
// Racing in the current car
function careerEvent(i) {
  const car = CAREER.cars.find(c => c.uid === CAREER.current);
  if (!car) return;
  CAREER_CAR = car; LESSON = null; RACE = null; EVT = i; TT_MAP = 'circuit';
  chooseCar(rosterOf(car).body);
}
// The Races tab: one card per series, with its rule, whether your car can enter, and a row per event
// Gino's letter and your reputation: the card above the race categories
function repCard() {
  const n = medalCounts(), lv = repLevel(), pts = CAREER.rep || 0, next = REP_LEVELS[lv + 1];
  const bar = (have, need, label) => `<span style="margin-right:14px"><b style="color:${have >= need ? 'var(--ok)' : 'inherit'}">${Math.min(have, need)} / ${need}</b> ${label}</span>`;
  return `<div class="cr-card"><div class="cr-row"><h3>Reputation level ${lv}</h3><span class="tier">${CAREER.recommended ? `${pts} POINTS` : 'NO LETTER YET'}</span></div>
    ${CAREER.recommended
      ? `<div class="sub">${next !== undefined ? `${next - pts} more points to level ${lv + 1}. Podium finishes earn points, more in the higher categories.` : 'Top level. Every category is open.'}</div>`
      : `<div class="note">You need a recommendation from Gino before any track will let you race. Earn one of these in deliveries (each job counts once, by your best time):</div>
         <div class="sub">${bar(n.bronze, 6, 'bronze or better')}${bar(n.silver, 4, 'silver or better')}${bar(n.gold, 3, 'gold')}</div>`}</div>`;
}
// A medal for your best finish in a race: gold for a win, silver for second, bronze for third (a ribbon and a disc
// with the place on it). Nothing below the podium.
function medalIcon(place) {
  const col = ['#e0b13a', '#c4c8cc', '#b8743e'][place - 1];
  if (!col) return '';
  return `<svg class="medal" viewBox="0 0 17 22" aria-label="${['Gold', 'Silver', 'Bronze'][place - 1]} medal"><path d="M3 0h4l2 6H5zM10 0h4l-2 6H8z" fill="#3b5fa8"/>` +
    `<circle cx="8.5" cy="14" r="7" fill="${col}" stroke="${tint(col, -0.3)}" stroke-width="1.2"/>` +
    `<text x="8.5" y="17.4" font-size="9" font-weight="700" text-anchor="middle" fill="${tint(col, -0.55)}" font-family="Arial,sans-serif">${place}</text></svg>`;
}
function seriesCard(se, cur, recs, open) {
  const r = cur && rosterOf(cur), can = open && cur && se.ok(cur, r);
  const rows = se.events.map(ev => {
    const i = EVENTS.findIndex(e => e.id === ev.id), rec = recs[ev.id], today = rec && rec.paidDay === CAREER.day;
    if (ev.eco) return `<div class="item"><span><b>${rec && rec.best ? medalIcon(rec.best) : ''}${ev.name}</b><small>${mapLabel(ev)} · inside ${fmtClock(ecoLimit(ev))} · gold ${ev.eco[0]}, silver ${ev.eco[1]}, bronze ${ev.eco[2]} mpg · gold pays ${fmt$(ev.prize)}${rec && rec.mpg ? ` · best ${rec.mpg > 999 ? '999+' : rec.mpg.toFixed(1)} mpg` : ''}${today ? ' · paid today' : ''}</small></span>
      <button class="cr-btn" data-act="event" data-i="${i}"${can ? '' : ' disabled'}>Drive</button></div>`;
    return `<div class="item"><span><b>${rec && rec.best ? medalIcon(rec.best) : ''}${ev.name}</b><small>${mapLabel(ev)} · win ${fmt$(ev.prize)}${rec && rec.best ? ` · best ${ordinal(rec.best)}${rec.wins ? `, ${rec.wins} ${rec.wins === 1 ? 'win' : 'wins'}` : ''}` : ''}${today ? ' · paid today' : ''}</small></span>
      <button class="cr-btn" data-act="event" data-i="${i}"${can ? '' : ' disabled'}>Race</button></div>`;
  }).join('');
  const got = se.events.filter(ev => recs[ev.id] && recs[ev.id].best && recs[ev.id].best <= 3).length;
  // The rule once, then whether you can enter (a car that does not qualify just says so: the rule above says why)
  const scrambleLock = !open && CAREER.recommended && repLevel() >= catOf(se).level;   // a Beginner series waiting on the Scramble
  const entry = !open ? (!CAREER.recommended ? 'You need Gino\'s recommendation first.' : scrambleLock ? '<b>Locked:</b> win both Three-Wheeler Scramble rounds to open this.' : 'Your reputation is not high enough yet.')
    : !cur ? 'Buy a car first.' : can ? `Your ${carTitle(cur)} can enter.` : `Your ${carTitle(cur)} does not qualify.`;
  // Your current car can't enter, but another one in your garage can: say so, with a button to switch to it
  const others = open && cur && !can ? CAREER.cars.filter(c => c.uid !== cur.uid && se.ok(c, rosterOf(c))) : [];
  const swap = others.length ? `<div class="cr-row" style="background:rgba(149,196,110,.08);border:1px solid rgba(149,196,110,.35);border-radius:3px;padding:6px 8px">
      <span class="sub" style="color:var(--ok)">Your ${carTitle(others[0])}${others.length > 1 ? ` (and ${others.length - 1} more in your garage)` : ', in your garage,'} can enter.</span>
      <button class="cr-btn ghost" data-act="current" data-uid="${others[0].uid}">Use it</button></div>` : '';
  const start = se.id === 'atc' && open && !atcWon();   // the Scramble, still to win: the place to start
  return `<div class="cr-card cr-shop"${start ? ' style="border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)"' : ''}><div class="cr-row"><h3>${se.name}</h3><span class="tier"${start ? ' style="color:var(--accent);border-color:var(--accent)"' : ''}>${start ? 'START HERE' : `${got} / ${se.events.length} MEDALS`}</span></div>
    <div class="sub">${se.rule}</div>
    <div class="sub" style="color:${can ? 'var(--ok)' : scrambleLock ? 'var(--accent)' : 'var(--dim)'}">${entry}</div>${swap}
    ${se.reward ? `<div class="sub">${(CAREER.cups || {})[se.id] ? `Champion's prize won: <b style="color:var(--ok)">${rewardText(se)}</b>` : 'Win every round for a champion\'s prize.'}</div>` : se.id === 'atc' ? `<div class="sub">Win both rounds and Uncle Bill has a surprise for you.</div>` : ''}${rows}</div>`;
}
// Starting a delivery run in the current car
function careerRace(i) {
  const car = CAREER.cars.find(c => c.uid === CAREER.current);
  if (!car) return;
  CAREER_CAR = car; LESSON = null; RACE = i; EVT = null; TT_MAP = 'circuit';
  chooseCar(rosterOf(car).body);
}

// Mods, fitted in the Test Track garage. They never apply in the driving school, which always uses a stock pickup.
// Tuning parts in tiers, like the forced induction: 0 is stock, then three steps up. Saved as the tier number
// (older saves stored true, which reads as tier 1). price is per tier 1 car; tier 2 and 3 cars pay more.
// diy: a job with no parts in it (taking weight out, changing the mixture, timing or map). In the story it is free if you
// have the tools and the skill (2026-12-29, the user); Bill still charges its price in the older menu career (partIsDiy, 409-diy.js).
const PART_TIERS = {
  exhaust: {name: 'Exhaust', icon: 'exhaust', tiers: [
    {name: 'Stock muffler', stat: 'Factory', note: 'Quiet, restrictive, and probably held on with a coat hanger.'},
    {name: 'Sport exhaust', stat: '+5% power', note: 'A louder note and a few pops on the overrun.', price: 450, tq: 1.05},
    {name: 'Racing exhaust', stat: '+9% power', note: 'Free-flowing headers and a big-bore back box. It crackles off the throttle.', price: 950, tq: 1.09},
    {name: 'Straight pipe', stat: '+12% power', note: 'No muffler at all. The neighbors will hate it.', price: 1500, tq: 1.12}]},
  // Engine tuning: more power and a higher rev limit (or governor, on a diesel). An engine with no limiter at all (the
  // carbureted 22R) has no ECU to tune, so there it is ignition timing and stiffer valve springs: the valves float later.
  ecu: {name: 'ECU tuning', icon: 'chip', tiers: [
    {name: 'Stock ECU', stat: 'Factory', note: 'Tuned for emissions and economy, with a cautious rev limit.'},
    {name: 'Street chip', stat: '+4% power, +300 rpm', note: 'The factory chip reflashed: sharper timing and fuel, and a higher limiter.', price: 350, diy: true, tq: 1.04, revs: 300},
    {name: 'Performance tune', stat: '+7% power, +600 rpm', note: 'The whole fuel and spark map redone, one test pull at a time. It pulls harder and keeps pulling.', price: 900, diy: true, tq: 1.07, revs: 600},
    {name: 'Standalone ECU', stat: '+10% power, +900 rpm', note: 'A race computer that runs everything. Rev it to the moon.', price: 1800, tq: 1.1, revs: 900}]},
  // Cooling: lowers the temperature the engine settles at (cool, in C) and lets it shed heat faster once you ease off
  // (tau scales the cool-down time). Combustion engines only.
  cooling: {name: 'Cooling', icon: 'radiator', tiers: [
    {name: 'Stock radiator', stat: 'Factory', note: 'The original radiator, as tired as the rest of the car. Half its fins are folded flat.'},
    {name: 'Aluminum radiator', stat: 'Runs 8 °C cooler', note: 'A fresh two-core aluminum radiator and new hoses. Cools down quicker too.', price: 250, cool: 8, tau: 0.85},
    {name: 'Radiator, oil cooler and fans', stat: 'Runs 16 °C cooler', note: 'Adds an oil cooler, electric fans that pull air at a standstill, and a cooler thermostat.', price: 650, cool: 16, tau: 0.7},
    {name: 'Race cooling', stat: 'Runs 24 °C cooler', note: 'A huge core, oil cooler, high-flow water pump and a vented hood. It shrugs off the limiter.', price: 1500, cool: 24, tau: 0.55}]},
  // Nitrous: a wet kit and a 10 lb bottle. Hold X at full throttle above 3,000 rpm in gear and it adds its shot (hp) on
  // top of everything else. secs is how long the bottle lasts at that shot; it is filled at the start of every drive.
  // A shot over half the engine's own power makes it detonate a little while it sprays (see nosStep).
  nitrous: {name: 'Nitrous', icon: 'nitrous', tiers: [
    {name: 'No nitrous', stat: 'None', note: 'Just air and fuel.'},
    {name: '50 shot', stat: '+50 hp on the button', note: 'A small wet kit and a 10 lb bottle. Hold {k:x} at full throttle above 3,000 rpm. About 30 seconds of spray.', price: 700, shot: 50, secs: 30},
    {name: '100 shot', stat: '+100 hp on the button', note: 'Bigger jets. A real kick in the back, and about 20 seconds of it. Hard on small engines.', price: 1300, shot: 100, secs: 20},
    {name: '150 shot', stat: '+150 hp on the button', note: 'Huge jets and a purge valve. About 14 seconds a bottle. A little four will detonate itself to bits.', price: 2100, shot: 150, secs: 14}]},
  flywheel: {name: 'Flywheel', icon: 'flywheel', tiers: [
    {name: 'Stock flywheel', stat: 'Factory', note: 'Heavy and forgiving. It smooths out sloppy clutch work.'},
    {name: 'Lightened flywheel', stat: 'Revs 35% quicker', note: 'Machined down a little. Snappier, still easy to drive.', price: 300, rev: 1.35, idle: 0.85},
    {name: 'Chromoly flywheel', stat: 'Revs 70% quicker', note: 'Much lighter. Quicker shifts, and easier to stall.', price: 650, rev: 1.7, idle: 0.7},
    {name: 'Racing aluminum', stat: 'Revs 130% quicker', note: 'Featherweight. The revs fly, and so do the stalls.', price: 1100, rev: 2.3, idle: 0.55}]},
  // Road tires: grip is the gain on pavement only; loose is what is left off it (grass, dirt, the frozen trails) as a share of the
  // stock tire, less with less tread (2026-12-30: the pavement gain used to count there too, so slicks beat all-terrains)
  tyres: {name: 'Tires', icon: 'tyre', tiers: [
    {name: 'Budget tires', stat: 'Factory grip', note: 'Whatever was cheapest at the time. Hard as rocks.'},
    {name: 'Sport tires', stat: '+10% grip on pavement', note: 'A proper performance road tire.', price: 450, grip: 1.1, loose: 0.97},
    {name: 'Semi-slicks', stat: '+20% grip on pavement', note: 'Barely any tread. A little weak until they are warm, then brilliant. Legal-ish.', price: 900, grip: 1.2, loose: 0.92},
    {name: 'Racing slicks', stat: '+30% grip on pavement', note: 'No tread at all. They slide about until a few corners have warmed them up. Do not get caught in the rain.', price: 1600, grip: 1.3, loose: 0.85},
    // (2026-12-31, for real wheelies: dragMu is the pull in a straight line when warm, in g on the driven tires; 090's launchBite)
    {name: 'Drag slicks', stat: 'More than twice the grip off the line, only +5% in corners', note: 'Tall, soft and wrinkled, made for one thing: launching straight. Do a burnout first, they are no good cold. They wallow in corners and are hopeless in the rain. With enough power and short enough gears they will pick the front wheels up.', price: 2400, grip: 1.05, loose: 0.78, dragMu: 2.95}]},
  // Dirt tires: how the car copes off the pavement (on grass and dirt). offGrip is the share of its grip it keeps there,
  // offDrag how hard the soft ground holds it back (m/s/s), road the small price paid on pavement. Stock road tread keeps
  // 62% (a street tire on loose gravel) and drags 1.2.
  dirt: {name: 'Dirt tires', icon: 'dirt', tiers: [
    {name: 'Road tread', stat: 'Factory', note: 'Made for pavement. On grass and dirt it slides about and digs in.'},
    {name: 'All-terrain', stat: 'Dirt grip +25%, road -3%', note: 'Chunkier tread that still behaves on the road. Bogs down less off it.', price: 400, offGrip: 0.77, offDrag: 0.75, road: 0.97},
    {name: 'Mud-terrain', stat: 'Dirt grip +35%, road -8%', note: 'Big open lugs that claw through anything. Vague and squirmy on pavement.', price: 750, offGrip: 0.84, offDrag: 0.5, road: 0.92},
    {name: 'Rally gravel', stat: 'Dirt grip +40%, road -4%', note: 'Narrow, tall and tough, made to drift on loose stuff. The best of both.', price: 1300, offGrip: 0.88, offDrag: 0.4, road: 0.96}]},
  // Winter tires (2026-12-30, the user: "we should also add studded winter tires"): soft rubber that stays soft in the cold, then
  // with carbide studs, then the long spikes of ice racing. road is the grip kept on dry pavement; snow the grip on packed snow,
  // as a share of the car's own dry grip (an all-terrain is about 0.49); top the cap on Frostbite Ridge's packed trail (0.7 for
  // any other tire); ice the share kept on ice (OFF_FEEL's 0.42 for any other tire); wet the share in the rain. Studs hold where nothing else does and skate on bare pavement, more so the longer they are.
  winter: {name: 'Winter tires', icon: 'snowtire', tiers: [
    {name: 'All-season tread', stat: 'Factory', note: 'Fine until it snows. Then it is a sled.'},
    {name: 'Winter tires', stat: 'Snow grip +40 to 75%, ice grip x2, dry road -6%', note: 'Soft rubber full of little slits that bite into snow. No studs, so they stay quiet and civil on the road, but drive hard on a dry one and they soon go greasy. A sports car gives up more, about 15%.', price: 380, road: 0.94, snow: 0.6, top: 0.86, ice: 0.52, wet: 0.77, wear: 1.2, offGrip: 0.7, offDrag: 0.95},
    {name: 'Studded winter tires', stat: 'Snow grip +50 to 90%, ice grip x3, dry road -12%', note: 'A hundred carbide studs in each tire. They dig into ice where nothing else will, and slip on dry pavement: leave more room to stop.', price: 520, road: 0.88, snow: 0.66, top: 0.98, ice: 0.82, wet: 0.7, wear: 1.35, offGrip: 0.74, offDrag: 0.85},
    {name: 'Ice racing studs', stat: 'Snow grip +70 to 110%, ice grip x4, dry road -27%', note: 'Long steel spikes, made for racing on frozen lakes. Ice stops mattering. On bare pavement it is like driving on marbles, and it ruins them.', price: 950, road: 0.72, snow: 0.73, top: 1.25, ice: 1.05, wet: 0.55, wear: 2.6, offGrip: 0.8, offDrag: 0.6}]},
  // Suspension: stiff (how quickly the tires build up cornering force: sharper turn-in), grip (the tires kept flat on the
  // road), cg (how much weight shifts forward under braking, so the
  // rear stays planted; power still squats it onto the rear wheels as before), pitch (how far the body dives and squats, as you see it) and dirt (stiff springs skip over rough ground:
  // grip off the road, which about cancels the grip gain there)
  suspension: {name: 'Suspension', icon: 'spring', tiers: [
    {name: 'Stock suspension', stat: 'Factory', note: 'Soft, tired and wallowy. It dives under braking and leans on its door handles. Best on rough dirt, though.'},
    {name: 'Sport springs', stat: '+5% grip, 15% less weight shift', note: 'Lowered springs and fresh dampers. Sharper turn-in and less nose dive. A little skittish on dirt.', price: 700, stiff: 1.2, grip: 1.05, cg: 0.85, pitch: 0.7, dirt: 0.96},
    {name: 'Coilovers', stat: '+10% grip, 30% less weight shift', note: 'Adjustable height and damping. Flat, keen and planted under braking. Bounces about on dirt.', price: 1500, stiff: 1.4, grip: 1.1, cg: 0.7, pitch: 0.5, dirt: 0.91},
    {name: 'Racing suspension', stat: '+15% grip, 45% less weight shift', note: 'Rose joints and stiff springs. Every bump comes through the seat, and it skips across dirt like a stone.', price: 2800, stiff: 1.6, grip: 1.15, cg: 0.55, pitch: 0.35, dirt: 0.86}]},
  // Brakes (2026-12-31, the user: "add brake heat and brake mods/upgrades"): how much heat they take before they fade. What each
  // stage does is BRAKE_STAGE (095); names, notes and figures go by what the car came with, drums or discs (brakeTiers)
  brakes: {name: 'Brakes', icon: 'brakes', tiers: [
    {name: 'Factory brakes', stat: 'Factory', note: ''},
    {name: 'Performance pads and fluid', stat: '', note: 'Tougher pads, and fluid that does not boil. They take more heat before they fade.', price: 250},
    {name: 'Big vented discs', stat: '', note: 'Wider discs with cooling vanes and four-piston calipers. They hold 35% more heat and shed it 35% faster.', price: 950},
    {name: 'Racing brakes and ducts', stat: '', note: 'Race discs, calipers and pads, with ducts feeding them air. They hold 65% more heat and cool twice as fast. The pads are weak until a few hard stops warm them up.', price: 2200}]},
  // Weight reduction: out with the rear seats, carpet and sound deadening, then lightweight panels and glass, then a
  // stripped race shell with a cage. mass is the share of the car's weight left (yaw inertia shrinks with it).
  weight: {name: 'Weight reduction', icon: 'weight', tiers: [
    {name: 'Stock weight', stat: 'Factory', note: 'Every speaker, carpet and seat it left the factory with.'},
    {name: 'Stripped interior', stat: '-5% weight', note: 'Rear seats, carpet, sound deadening and the spare wheel out. Road noise pours in, and it is quicker everywhere.', price: 400, diy: true, mass: 0.95},
    {name: 'Lightweight panels', stat: '-10% weight', note: 'A fibreglass hood and trunk lid, plastic side windows and thin glass. It flexes, it rattles, it flies.', price: 1400, mass: 0.9},
    {name: 'Race shell', stat: '-15% weight', note: 'Everything you can unbolt, gone. One bucket seat, a cage and a fire extinguisher.', price: 3200, mass: 0.85}]},
  // Gearing: stage 1 makes the final drive adjustable (a shorter one pulls harder in every gear and tops out sooner);
  // stage 2 adds closer ratios, which shrink the drop in revs between gears; stage 3 lets every gear be set by hand.
  transmission: {name: 'Gearing', icon: 'gearbox', tiers: [
    {name: 'Stock gearing', stat: 'Factory ratios', note: 'Long gears, picked for fuel economy and quiet cruising.'},
    {name: 'Adjustable final drive', stat: 'Set the final drive', note: 'Shorter for acceleration, taller for top speed. Starts 12% shorter.', price: 500, fd: 1.12},
    {name: 'Close-ratio gears', stat: 'Gears 15% closer', note: 'Smaller drops in revs between gears, and an adjustable final drive.', price: 1600, close: 0.85, fd: 1.06},
    {name: 'Racing transmission', stat: 'Fully adjustable', note: 'Set every gear and the final drive yourself, Gran Turismo style.', price: 3500, close: 0.85, fd: 1.08, custom: true}]},
  // Towing (2026-12-30, the user: "how can i increase towing capacity"): only for what has a hitch (hlTows, 409-trailer.js, which
  // also uses the numbers). tow raises the limit; hold: how much of the trailer's shove and sway is left; sag: how far the
  // tail sinks; cool: C off the engine while pulling. stat is filled in with the truck's own limit in pounds (towTiers)
  tow: {name: 'Tow package', icon: 'tow', tiers: [
    {name: 'Factory hitch', stat: '', note: 'A ball on the bumper and good intentions.', tow: 1, hold: 1, sag: 1, cool: 0},
    {name: 'Heavy-duty hitch', stat: '', note: 'A frame-mounted receiver and a hitch that spreads the weight over both axles. The trailer pushes the truck about less.', price: 300, tow: 1.15, hold: 0.85, sag: 0.85, cool: 0},
    {name: 'Hitch and rear springs', stat: '', note: 'Adds helper springs at the back. The tail stops sagging, and it takes more speed to start a sway.', price: 600, tow: 1.2, hold: 0.7, sag: 0.4, cool: 0},
    {name: 'Hitch, springs and cooler', stat: '', note: 'Adds a transmission cooler, so long climbs with a load run about 10 °C cooler.', price: 950, tow: 1.25, hold: 0.7, sag: 0.4, cool: 10}]},
  // Wheelie bars for rear-drive cars (2026-12-31, the user: "add wheelie bars"; the ATC has its own, ATC_PARTS). ang: how far up the nose
  // is, in radians, when the casters touch the road; out: how far past the tail they sit, in meters (097). A longer bar takes
  // less weight off the rear tires to hold the nose down. Older saves have none: a missing part is stage 0
  wheelie: {name: 'Wheelie bar', icon: 'wbar', tiers: [
    {name: 'No bar', stat: 'None', note: 'Most cars never need one. If the front wheels come up, only the tail on the road stops them.'},
    {name: 'Short wheelie bar', stat: 'Stops wheelies at 9 degrees', note: 'Two tubes and a pair of casters just past the bumper. The nose still comes up for the crowd, and the tail stays off the road. Leaning on it takes weight off the rear tires.', price: 280, ang: 0.157, out: 0.25, kg: 9},
    {name: 'Drag wheelie bar', stat: 'Stops wheelies at 6 degrees', note: 'Longer, braced and set lower. It catches the nose sooner and steals less grip from the rear tires.', price: 620, ang: 0.105, out: 0.65, kg: 14},
    {name: 'Long drag bar', stat: 'Stops wheelies at 3 degrees', note: 'A yard of chromoly behind the bumper. The front tires only skim up, so the power goes into going forward. Mind it when you park.', price: 1150, ang: 0.052, out: 1.05, kg: 19}]}
};
// The gears a car runs with its transmission part: stock, a shorter final drive, closer ratios (each gear pulled toward
// top gear: ratio' = top x (ratio / top)^close). A hand-set final drive (m.gearTune.fd) counts from stage 1, hand-set
// gears (m.gearTune.r) only with the racing transmission, and only on a box with as many gears as the one they were set on.
function gearSet(id, m) {
  const C = CARS[id], t = PART_TIERS.transmission.tiers[tierOf(m && m.transmission)], B = baseRatios(id, boxOf(id, m)), n = Object.keys(B).length - 1;
  const top = B[n], ratios = {};
  for (let g = 1; g <= n; g++) ratios[g] = +(top * Math.pow(B[g] / top, t.close || 1)).toFixed(3);
  let fd = +(C.fd * (t.fd || 1)).toFixed(3);
  const tune = m && m.gearTune;
  if (tune && tierOf(m.transmission) && tune.fd) fd = tune.fd;
  if (tune && t.custom && tune.r && Object.keys(tune.r).length === n) for (let g = 1; g <= n; g++) ratios[g] = tune.r[g] ?? ratios[g];
  return {fd, ratios, n};
}
const PART_CATS = Object.keys(PART_TIERS);
// Tires are three kinds in the save (road 'tyres', 'dirt' and 'winter', each stock or a stage) but one menu: eleven sets,
// one on the car at a time. Putting one on takes the other kinds off, and each set keeps its own wear (310).
const TIRE_CATS = ['tyres', 'dirt', 'winter'];
const TIRE_GROUPS = {tyres: 'Road', dirt: 'Dirt', winter: 'Winter'};
const fitTires = (parts, cat, n) => { for (const c of TIRE_CATS) parts[c] = c === cat ? n : 0; };   // (n 0: back to stock)
const tireCatsFor = (id, eng) => partCatsFor(id, eng).filter(c => TIRE_CATS.includes(c));
// The sets the menu offers this car: stock first, then each kind's stages (the ATC only has its balloon tires)
const tireSetsFor = (id, eng) => tireCatsFor(id, eng).flatMap((cat, i) => partTiersFor(cat, id, eng).tiers.map((t, n) => ({cat, n, key: n ? cat + ':' + n : 'stock', t, icon: partTiersFor(cat, id, eng).icon})).slice(i ? 1 : 0));
// What each set does on this car, for the cards: grip on a dry road, in the rain, on dirt, snow and ice, read from the
// numbers applyMods sets for driving, so the menu can't disagree with the road. CFG is loaded for a moment, then put back.
const TIRE_SURF = [['dry', 'Dry'], ['wet', 'Rain'], ['dirt', 'Dirt'], ['snow', 'Snow'], ['ice', 'Ice']];
function tireFigures(id, parts) {
  const snap = Object.assign({}, CFG), keepNext = $('next').textContent;
  try {
    const sets = tireSetsFor(id, parts.engine).map(set => {
      const m = Object.assign({}, parts); fitTires(m, set.cat, set.n);
      applyCarDefaults(id, m.engine); applyMods(id, m);
      const dry = Math.min(CFG.muF, CFG.muR);
      // (ice is the frozen trails' ice, 175, where a tire's snow figure counts too)
      return Object.assign(set, {dry, wet: dry * CFG.wetGrip, dirt: dry * CFG.dirtGrip * CFG.looseMul * (CFG.suspDirt || 1), snow: dry * CFG.snowGrip, ice: dry * CFG.looseMul * (CFG.iceGrip || OFF_FEEL.ice[0]) * frostSnow()});
    });
    const best = {}; for (const [k] of TIRE_SURF) best[k] = Math.max(...sets.map(q => q[k]));
    return {sets, best};
  } finally {
    for (const k of Object.keys(CFG)) if (!(k in snap)) delete CFG[k];
    Object.assign(CFG, snap); $('next').textContent = keepNext;
  }
}
// One set's five bars, each against the best set on that surface (100)
const tireBars = (set, best) => `<span class="tire-bars">${TIRE_SURF.map(([k, name]) => { const v = Math.round(set[k] / best[k] * 100);
  return `<span>${name}</span><i${v >= 100 ? ' class="top"' : ''}><u style="width:${v}%"></u></i><em>${v}</em>`; }).join('')}</span>`;
const tierOf = v => v === true ? 1 : (v | 0);
// Electric cars (the EV1) have no exhaust or flywheel, and in place of ECU tuning they get motor overclocking: like a
// tune but far stronger, with a higher governor (revs: motor rpm, about 161 per mph), and the motor wears while it works
// that hard (wear: engine health lost per second at full power). Saved in the same 'ecu' slot.
// A horse's "tuning" (the 'ecu' save slot, like the EV1's overclocking): steroids. More power and pace and more wind,
// but the horse's health (S.health, its "engine") wears while it gallops on them, faster the stronger the stage
const STEROIDS = {name: 'Steroids', icon: 'syringe', tiers: [
  {name: 'Clean', stat: 'Oats and hay', note: 'Nothing in the feed bucket but feed. The horse lasts forever.'},
  {name: 'A little something', stat: '+15% power, +2 mph, +10% wind', note: 'A vet who does not ask questions. Quicker off the mark, and it wears the horse a little at a gallop.', price: 600, tq: 1.15, vAdd: 0.9, stam: 1.1, wear: 0.02},
  {name: 'Anabolic cycle', stat: '+35% power, +4 mph, +25% wind', note: 'A proper course of it. Visibly more horse, and it takes its toll every time you let it run.', price: 1500, tq: 1.35, vAdd: 1.8, stam: 1.25, wear: 0.06},
  {name: 'Racetrack special', stat: '+60% power, +7 mph, +40% wind', note: 'The stuff that gets trainers banned. A rocket of a horse that will not last long.', price: 3500, tq: 1.6, vAdd: 3.1, stam: 1.4, wear: 0.15}]};
// Boom's version: energy drinks in the same slot. Quicker, faster and longer-winded, and they wear him out at a sprint
const BOOM_FUEL = {name: 'Energy drinks', icon: 'can', tiers: [
  {name: 'Water', stat: 'Just water', note: 'A bottle of water and a good night\'s sleep. Boom lasts forever.'},
  {name: 'Sports drink', stat: '+15% power, +3 mph, +10% breath', note: 'Electrolytes. A little quicker off the mark, and a long sprint tires him a little.', price: 400, tq: 1.15, vAdd: 1.3, stam: 1.1, wear: 0.02},
  {name: 'Energy drink', stat: '+35% power, +6 mph, +25% breath', note: 'The tall can. He fizzes with it, and it takes its toll every time he flat-out sprints.', price: 1100, tq: 1.35, vAdd: 2.7, stam: 1.25, wear: 0.06},
  {name: 'Triple espresso', stat: '+60% power, +10 mph, +40% breath', note: 'Three shots and no sleep. A blue blur that will not last long.', price: 2600, tq: 1.6, vAdd: 4.5, stam: 1.4, wear: 0.15}]};
const OVERCLOCK = {name: 'Motor overclocking', icon: 'chip', tiers: [
  {name: 'Stock controller', stat: 'Factory', note: 'Gentle on the motor and the battery. Governed to 80 mph.'},
  {name: 'Controller reflash', stat: '+25% power, +10 mph', note: 'More current to the motor and a higher governor. The windings run warm and wear slowly.', price: 1200, diy: true, tq: 1.25, revs: 1600, wear: 0.02},
  {name: 'Overclocked inverter', stat: '+50% power, +20 mph', note: 'Bigger switches and heavier cables in the inverter, then pushed well past its rating. The motor wears steadily under power.', price: 3000, tq: 1.5, revs: 3200, wear: 0.06},
  {name: 'Full overclock', stat: '+90% power, +35 mph', note: 'Everything the windings can take and then some. It eats the motor while you use it.', price: 6000, tq: 1.9, revs: 5600, wear: 0.15}]};
// Engines with no ECU tune differently: a carbureted one gets jets, timing, a bigger carb and then race carbs; one on
// mechanical injection (Bosch CIS, or a diesel's injection pump) gets its mixture and timing, then the head and cam.
// The same gains and rev rises as ECU tuning, kept in the same 'ecu' save slot.
const CARB_TUNE = {name: 'Carb tuning', icon: 'carb', tiers: [
  {name: 'Stock carburetor', stat: 'Factory', note: 'Set up for smog and economy, and a little out of tune after all these years.'},
  {name: 'Rejet and timing', stat: '+4% power, +300 rpm', note: 'The jets drilled out a size, a richer mixture and more ignition advance. A proper tune-up with a drill bit and a timing light.', price: 300, diy: true, tq: 1.04, revs: 300},
  {name: 'Bigger carb and intake', stat: '+7% power, +600 rpm', note: 'A bigger carburetor on a high-rise intake manifold. It breathes, and it drinks.', price: 800, tq: 1.07, revs: 600},
  {name: 'Race carbs and a hot cam', stat: '+10% power, +900 rpm', note: 'Twin carbs (or dual quads on a V8), a lumpy cam and stiffer valve springs. Rough at idle, wild up top.', price: 1600, tq: 1.1, revs: 900}]};
const MECH_TUNE = {name: 'Injection tuning', icon: 'carb', tiers: [
  {name: 'Stock injection', stat: 'Factory', note: 'Mechanical fuel injection, set up at the factory and left alone since.'},
  {name: 'Mixture and timing', stat: '+4% power, +300 rpm', note: 'The fuel mixture (or the diesel pump\'s fuel screw) turned up and the timing advanced.', price: 300, diy: true, tq: 1.04, revs: 300},
  {name: 'Ported head and cam', stat: '+7% power, +600 rpm', note: 'A ported head, a sportier cam and the fuel turned up to match.', price: 800, tq: 1.07, revs: 600},
  {name: 'Full race head', stat: '+10% power, +900 rpm', note: 'Big valves, a hot cam and the injection reworked to feed it. Loud and thirsty.', price: 1600, tq: 1.1, revs: 900}]};
const fuelOf = (id, eng) => CARS[id] ? effCar(id, eng).fuel : null;
const isElectric = (id, eng) => !!(CARS[id] && effCar(id, eng).electric);
// The ATC110 has parts of its own, all cheap: a pipe, carb and big-bore kits, a lighter flywheel, balloon tires for
// different ground (grip is the pavement grip; offGrip/offDrag how it does in the dirt), and sprockets. It has no
// suspension (the balloon tires are the suspension), no radiator and no separate dirt tires.
const ATC_PARTS = {
  exhaust: {name: 'Exhaust pipe', icon: 'exhaust', tiers: [
    {name: 'Stock muffler', stat: 'Factory', note: 'Quiet enough for the neighbors, spark arrestor and all.'},
    {name: 'Spark arrestor out', stat: '+6% power, louder', note: 'Pull the baffle. Free power, and the whole valley hears it.', price: 40, diy: true, tq: 1.06},
    {name: 'Aftermarket pipe', stat: '+12% power', note: 'A chrome pipe out of the back of a dirt-bike magazine.', price: 120, tq: 1.12},
    {name: 'Expansion chamber', stat: '+18% power', note: 'Tuned for the top end. It howls like a two-stroke wishes it could.', price: 260, tq: 1.18}]},
  ecu: {name: 'Carb and big bore', icon: 'engine', tiers: [
    {name: 'Stock 105cc', stat: 'Factory', note: 'The little single as Honda built it. Unkillable.'},
    {name: 'Rejet and open airbox', stat: '+8% power', note: 'The jet drilled out a size and holes cut in the airbox lid. It breathes.', price: 60, diy: true, tq: 1.08},
    {name: '125cc big-bore kit', stat: '+25% power', note: 'A bigger barrel and piston. Same trike, more shove.', price: 180, tq: 1.25},
    {name: '145cc stroker and hot cam', stat: '+45% power', note: 'Stroker crank, hot cam and a big carb. A farm toy no more.', price: 380, tq: 1.45}]},
  flywheel: {name: 'Flywheel', icon: 'flywheel', tiers: [
    {name: 'Stock flywheel', stat: 'Factory', note: 'Heavy, to keep the single chugging over rocks.'},
    {name: 'Shaved flywheel', stat: 'Revs 35% quicker', note: 'A few ounces off on Bill\'s lathe.', price: 50, rev: 1.35, idle: 0.85},
    {name: 'Lightweight flywheel', stat: 'Revs 70% quicker', note: 'Snappy. The clutch bites with a bang.', price: 120, rev: 1.7, idle: 0.7},
    {name: 'Racing flywheel', stat: 'Revs twice as quick', note: 'For the drag strip at the county fair.', price: 220, rev: 2.1, idle: 0.55}]},
  tyres: {name: 'Balloon tires', icon: 'dirt', tiers: [
    {name: 'Stock balloons', stat: 'Factory', note: 'Fat, soft and low pressure. Float over grass and dirt.'},
    {name: 'Street turf tires', stat: 'Pavement grip +12%', note: 'Shallow tread for pavement. They grip instead of sliding, and that grip is enough to lift a wheel and roll it in a hard turn. Worse in the dirt.', price: 70, grip: 1.12, offGrip: 0.85, offDrag: 0.35, roll: 1.15},
    {name: 'ITP knobbies', stat: 'Dirt grip +5%', note: 'Big knobs that dig in and hold it over in turns. A touch squirmy on the road.', price: 110, grip: 0.97, offGrip: 1.0, offDrag: 0.25, roll: 1.08},
    {name: 'Paddle tires', stat: 'Dirt grip +10%, road -10%', note: 'Scoops on the rear for sand and mud. They bite hard enough in the dirt to tip it over. Hilarious on pavement.', price: 160, grip: 0.9, offGrip: 1.05, offDrag: 0.18, roll: 1.12}]},
  transmission: {name: 'Sprockets and gears', icon: 'gearbox', tiers: [
    {name: 'Stock sprockets', stat: 'Factory gearing', note: 'Low enough to climb a barn ramp in first.'},
    {name: 'Adjustable rear sprocket', stat: 'Set the final drive', note: 'Swap the rear sprocket: shorter for pulling, taller for speed.', price: 40, fd: 1.12},
    {name: 'Close-ratio gear set', stat: 'Gears 15% closer', note: 'Closer steps through the four speeds.', price: 150, close: 0.85, fd: 1.06},
    {name: 'Full gear tune', stat: 'Fully adjustable', note: 'Every gear set by hand, Gran Turismo style.', price: 300, close: 0.85, fd: 1.08, custom: true}]},
  // A wheelie bar: tubes off the rear carrier back to a pair of little casters, set so they touch the ground just as the
  // nose reaches ang (radians); then it rides on them (wheelieStep), so it can never loop. ang 50 degrees is a tall hoop
  // that still lets big wheelies happen, 28 a proper bar, 10 a long drag bar that only lets the front skim up.
  wheelie: {name: 'Wheelie bar', icon: 'wbar', tiers: [
    {name: 'No bar', stat: 'Factory', note: 'Nothing behind the rear fender. Too much throttle in first and it goes over backward.'},
    {name: 'Anti-flip hoop', stat: 'Stops wheelies at 50 degrees', note: 'A tall chrome hoop off the carrier. Wheelie all you like: past 50 degrees it rides on its casters and never loops.', price: 45, ang: 0.87, du: -0.55},
    {name: 'Wheelie bar', stat: 'Stops wheelies at 28 degrees', note: 'A proper bar with two casters behind the fender. The front still comes up, but not far.', price: 90, ang: 0.49, du: -0.85},
    {name: 'Long drag bar', stat: 'Stops wheelies at 10 degrees', note: 'A long bar off the back for the county fair drags: the front only skims up, so it launches flat.', price: 150, ang: 0.17, du: -1.25}]},
  // Not a part: Uncle Bill showing you how to ride it. stab divides the lean a turn puts on it, tip moves the rollover point
  // (degrees on the roll gauge) further out, wh is the chance you catch a wheelie just before it loops. Maxed, it almost never goes over.
  stability: {name: 'Stability training', icon: 'wrench', tiers: [
    {name: 'Self-taught', stat: 'No training', note: 'You ride it the way you figured out in the yard.'},
    {name: 'Lean into it', stat: 'Hang off the inside: 2.4% more cornering before it lifts', note: 'Bill shows you how to hang your weight off the inside in a turn.', price: 60, stab: 1.12, tip: 2},
    {name: 'Bill\'s back forty', stat: 'Leans 20% less, tips 5 degrees later, saves some wheelies', note: 'An afternoon in Bill\'s field: shift your weight, feather the throttle, dab the brake to bring the front down.', price: 150, stab: 1.25, tip: 5, wh: 0.5},
    {name: 'Old hillclimber\'s tricks', stat: 'Leans 31% less, tips 10 degrees later, catches wheelies', note: 'The stuff Bill learned the hard way in \'78. It almost never goes over now.', price: 300, stab: 1.45, tip: 10, wh: 1}]}
};
const isAtc = id => id === 'atc110';
// The wheelie bar's boxes in the ATC's own frame: two chrome tubes from the carrier's back bar (u -0.74, 0.5 m up)
// narrowing back to an axle with a black caster on each end. The frame lifts about the rear tires' contact (u -0.51 on the
// ground), so a caster du behind it at height z touches the ground when z cos(a) + du sin(a) = its radius.
function wheelieBarParts(ang, du) {
  const rb = 0.05, uE = -0.51 + du, zE = (rb - du * Math.sin(ang)) / Math.cos(ang), u0 = -0.74, z0 = 0.5, n = 6, P = [];
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, ua = u0 + (uE - u0) * t0, ub = u0 + (uE - u0) * t1, za = z0 + (zE - z0) * t0, zb = z0 + (zE - z0) * t1;
    const v = 0.22 - 0.09 * (t0 + t1) / 2, ul = Math.min(ua, ub) - 0.01, uh = Math.max(ua, ub) + 0.01, zl = Math.min(za, zb) - 0.016, zh = Math.max(za, zb) + 0.016;
    for (const s of [-1, 1]) P.push(['c', ul, uh, s * v - 0.016, s * v + 0.016, zl, zh]);
  }
  P.push(['c', uE - 0.018, uE + 0.018, -0.15, 0.15, zE - 0.018, zE + 0.018]);   // the axle across
  for (const s of [-1, 1]) P.push(['k', uE - rb, uE + rb, s * 0.15 - (s > 0 ? 0 : 0.035), s * 0.15 + (s > 0 ? 0.035 : 0), zE - rb, zE + rb]);   // the casters
  return P;
}
for (const t of ATC_PARTS.wheelie.tiers) if (t.ang) t.parts = wheelieBarParts(t.ang, t.du);
// A motorcycle has no carpet to strip and no coilovers off a car's shelf: the same gains under the names and prices of the
// bike shop, and no "dirt tires" category for a motocrosser, which comes on knobbies.
const isBike = id => !!(CARS[id] && CARS[id].shape && CARS[id].shape.bike);
const bikeTiers = (cat, name, rows) => ({name, icon: PART_TIERS[cat].icon, tiers: PART_TIERS[cat].tiers.slice(0, rows.length).map((t, i) => Object.assign({}, t, {name: rows[i][0], note: rows[i][1]}, t.price ? {price: rows[i][2]} : {}))});
const BIKE_PARTS = {
  exhaust: bikeTiers('exhaust', 'Exhaust', [['Stock exhaust', 'Quiet, heavy and approved by somebody.'], ['Slip-on muffler', 'A lighter can on the stock header. Twenty minutes with an Allen key.', 140], ['Full system', 'Header and can, tuned for the top end, and the carbs or the computer set up to match.', 380], ['Open race pipe', 'A header and a megaphone. The neighbors will know when you leave and when you get back.', 620]]),
  weight: bikeTiers('weight', 'Weight reduction', [['Stock weight', 'Every bracket, guard and reflector it left the factory with.'], ['Stripped', 'Passenger pegs, reflectors, tool kit, plate hanger and stands off.', 60], ['Light parts', 'A lithium battery, aluminum bars and sprockets, titanium bolts.', 450], ['Works bike', 'Magnesium covers, a carbon subframe and a very small seat.', 1400]]),
  transmission: bikeTiers('transmission', 'Gearing', [['Stock sprockets', 'Factory gearing.'], ['Sprocket set', 'A tooth off the front or three on the back: shorter for pulling, taller for speed. Starts 12% shorter.', 70], ['Close-ratio gears', 'Smaller drops in revs between gears, and any sprockets you like.', 480], ['Race gear cluster', 'Every gear and the final drive set by hand.', 1100]]),
  suspension: bikeTiers('suspension', 'Suspension', [['Stock suspension', 'Set up for somebody lighter who rides slower.'], ['Springs and oil', 'Springs for your weight and fresh fork oil. Sharper turn-in, less dive.', 160], ['Revalved', 'New valving front and rear, set up at the track.', 420], ['Race fork and shock', 'The good stuff, with more clickers than you have fingers.', 1200]]),
  tyres: bikeTiers('tyres', 'Tires', [['Stock tires', 'Whatever came on it, squared off in the middle.'], ['Sport tires', 'Rounder, softer, stickier.', 180], ['Track-day tires', 'Barely grooved. They want to be warm.', 320], ['Race slicks', 'No tread at all. Slippery until a few corners have warmed them up. Do not get caught in the rain.', 480]]),
  winter: bikeTiers('winter', 'Winter tires', [['Stock tires', 'Two wheels and snow. Good luck.'], ['Winter tires', 'Soft blocks full of slits. You still want both feet ready.', 130], ['Studded tires', 'Carbide studs down the middle and the shoulders. It leans on snow.', 180], ['Ice racing studs', 'Hundreds of steel screws a tire, as raced on frozen lakes. Keep them off the pavement, and off your leg.', 290]]),
  dirt: bikeTiers('dirt', 'Dirt tires', [['Stock tires', 'Made for the ground it was made for.'], ['Dual-sport tires', 'Blocks that still behave on the road.', 110], ['Knobbies', 'Tall soft knobs that dig in and hook up.', 160], ['Desert race tires', 'Stiff sidewalls and spaced-out knobs. The best of both.', 260]])
};
const towTiers = id => (towTiers.M || (towTiers.M = {}))[id] || (towTiers.M[id] = Object.assign({}, PART_TIERS.tow, {tiers: PART_TIERS.tow.tiers.map((t, n) => Object.assign({}, t, {stat: `Pulls ${hlLb(hlCap(id) * t.tow)}${n ? ` (+${Math.round(t.tow * 100 - 100)}%)` : ''}, trailer included`}))}));
// The brakes' cards, for this car: what it has now, and how many hard stops in a row each stage is good for (brakeStops, 095)
function brakeTiers(id) {
  const M = brakeTiers.M || (brakeTiers.M = {}); if (M[id]) return M[id];
  const [f, r] = brakeKindOf(id), bike = isBike(id), drums = f === 'drum', g = (CARS[id].grip || [0, 0.95])[1];
  const ft = n => Math.round(26.82 ** 2 / (2 * 0.95 * 9.81 * g * (CARS[id].brakeMul || 1)) * 3.28084 * (1 - 1 / brakeSpec(id, n).bite));
  const name = [null, drums ? 'Heavy-duty shoes and fluid' : null, drums ? 'Disc brake conversion' : bike ? 'Bigger discs' : f === 'ceramic' ? 'Bigger ceramic discs' : r === 'drum' ? 'Big discs, front and rear' : null, bike ? 'Race discs and calipers' : null];
  const note = [drums ? 'Drums all round. Fine around town, but they hold their heat: a few hard stops in a row and they fade.' : `${BRAKE_KINDS[f].name[0].toUpperCase() + BRAKE_KINDS[f].name.slice(1)} ${r === f ? 'front and rear' : 'in front, ' + BRAKE_KINDS[r].name + ' behind'}. ${f === 'big' || f === 'ceramic' ? 'Made to be used hard.' : 'Plenty for the road. Hard laps and long steep hills will find their limit.'}`,
    drums ? 'Harder linings and fresh fluid. Still drums, but good for a few more hard stops.' : null,
    drums ? 'The drums come off and vented discs go on, with calipers to match. Shorter stops, and they shake off the heat.' : bike ? 'Larger discs and stiffer calipers. They hold 35% more heat and shed it 35% faster.' : r === 'drum' ? 'Wider vented discs in front, and discs in place of the rear drums. They hold more heat and shed it faster.' : null,
    bike ? 'Race discs, calipers and pads. They hold 65% more heat and cool twice as fast. The pads are weak until a few hard stops warm them up.' : null];
  return M[id] = Object.assign({}, PART_TIERS.brakes, {tiers: PART_TIERS.brakes.tiers.map((t, n) => {
    const q = brakeStops(id, n), few = q.n > 20 ? '20+' : q.n;
    return Object.assign({}, t, name[n] ? {name: name[n]} : {}, note[n] ? {note: note[n]} : {}, n ? {price: bike ? [0, 60, 280, 750][n] : t.price} : {},
      {stat: `Good for ${few} hard stop${q.n === 1 ? '' : 's'} in a row from ${q.mph} mph${n && ft(n) > 0 ? `, 60-0 ${ft(n)} ft shorter${n > 2 ? ' once warm' : ''}` : ''}`});
  })});
}
const partCatsFor = (id, eng) => { const L = partCatsAll(id, eng); return L.filter(c => (c !== 'tow' || hlTows(id)) && (c !== 'wheelie' || isAtc(id) || barFits(id))); };
const partCatsAll = (id, eng) => CARS[id] && CARS[id].horse ? ['ecu'] : isAtc(id) ? Object.keys(ATC_PARTS)
  : isElectric(id, eng) ? PART_CATS.filter(c => c !== 'exhaust' && c !== 'flywheel' && c !== 'cooling' && c !== 'nitrous')
  : CARS[id] && CARS[id].rearAssist ? PART_CATS.filter(c => c !== 'nitrous') : PART_CATS;   // (Greta's X button is her rear motor)
const partTiersFor = (cat, id, eng) => cat === 'tow' ? towTiers(id) : cat === 'wheelie' && barFits(id) ? barTiers(id) : cat === 'brakes' && CARS[id].r && !CARS[id].horse ? brakeTiers(id) : isAtc(id) && ATC_PARTS[cat] ? ATC_PARTS[cat] : isBike(id) && BIKE_PARTS[cat] ? BIKE_PARTS[cat] : cat === 'ecu' && CARS[id] && CARS[id].horse ? (CARS[id].horse.biped ? BOOM_FUEL : STEROIDS) : cat === 'ecu' && isElectric(id, eng) ? OVERCLOCK
  : cat === 'ecu' && fuelOf(id, eng) ? (fuelOf(id, eng) === 'carb' ? CARB_TUNE : MECH_TUNE) : PART_TIERS[cat];
// The names of the tuning parts fitted, for the garage cards and the trial sheet
function tierNames(m, id) { return partCatsFor(id, m.engine).filter(c => tierOf(m[c])).map(c => partTiersFor(c, id, m.engine).tiers[tierOf(m[c])].name); }
let MODS = (() => { try { return JSON.parse(localStorage.getItem('pt-mods')) || {}; } catch (e) { return {}; } })();
const modsFor = id => MODS[id] || (MODS[id] = {});
// Forced induction options. The Ram already has a factory turbo, so its choices build on that.
const FI_PETROL = [
  ['none', 'Naturally aspirated', 'As it left the factory.'],
  ['turbo', 'Turbo', 'Up to 7 psi once it spools, with a whistle and a blow-off valve.'],
  ['twin', 'Twin turbo', 'Two smaller turbos: they spool sooner and quicker, 9 psi, two whistles and a blow-off valve.'],
  ['sc', 'Supercharger', 'Belt-driven: boost comes with the revs straight away, no lag, with a whine.'],
  ['twincharge', 'Twincharger', 'A supercharger for the low revs and a turbo up top: boost everywhere, 10 psi.']
];
const FI_DIESEL = [
  ['none', 'Factory turbo', 'The stock Holset turbo, about 30 psi.'],
  ['turbo', 'Bigger turbo and tune', 'About 30% more torque and up to 40 psi, with a blow-off valve.'],
  ['twin', 'Compound turbos', 'Two turbos in series: about 45% more torque, up to 55 psi and quicker spool.'],
  ['twincharge', 'Twin-charged', 'A supercharger fills in the turbo lag down low, keeping the factory turbo up top.']
];
// Gas cars that came with turbos from the factory build on what they have
const FI_FACTORY = [
  ['none', 'Factory turbo', 'As it left the factory.'],
  ['turbo', 'Boost tune', 'Turned-up boost, a bigger intercooler and a tune: about 25% more power.'],
  ['twin', 'Big single turbo', 'About 60% more power, but it comes in late and all at once.'],
  ['twincharge', 'Twin-charged', 'A supercharger fills in below the turbo, so there is shove everywhere.']
];
// A car that came supercharged (stockSC) can turn its blower faster
const FI_BLOWN = [
  ['none', 'Factory supercharger', 'As it left the factory.'],
  ['sc', 'Smaller pulley and tune', 'The blower spins faster for 3 psi more, with fuel and spark to match: about 15% more power.']
];
// A diesel without a turbo (the Rabbit Pickup's 1.6) can have one fitted, as VW did for the turbodiesel
const FI_DIESEL_NA = [
  ['none', 'Naturally aspirated', 'As it left the factory: slow, steady and fifty miles to the gallon.'],
  ['turbo', 'Turbo conversion', 'The turbodiesel head, a small turbo and more fuel: about 40% more torque, and more smoke.']
];
// Which forced induction list applies depends on the engine fitted: turbodiesel, non-turbo diesel, factory turbo gas,
// or naturally aspirated gas
const FI_ELECTRIC = [['none', 'Electric', 'No engine to boost: the motor makes full torque from a standstill.']];
const FI_HORSE = [['none', 'Horse', 'No engine to boost: just hooves, heart and whatever is in the feed bucket (see Steroids).']];
const fiKindFor = (id, eng) => { const c = effCar(id, eng); return c.horse ? 'horse' : c.electric ? 'electric' : c.diesel ? (c.stockTurbo ? 'diesel' : 'dieselNA') : c.stockTurbo ? 'factory' : c.stockSC ? 'blown' : 'petrol'; };
const fiListFor = (id, eng) => ({diesel: FI_DIESEL, dieselNA: FI_DIESEL_NA, factory: FI_FACTORY, blown: FI_BLOWN, petrol: FI_PETROL, electric: FI_ELECTRIC, horse: FI_HORSE})[fiKindFor(id, eng)];
const fiPricesFor = (id, eng) => ({diesel: PART_PRICES.fiDiesel, dieselNA: PART_PRICES.fiDieselNA, factory: PART_PRICES.fiFactory, blown: PART_PRICES.fiBlown, petrol: PART_PRICES.fi, electric: {}, horse: {}})[fiKindFor(id, eng)];
const fiOf = m => m.fi || (m.turbo ? 'turbo' : 'none');   // older saves stored a turbo tick box
function saveMods() { saveWrite('pt-mods', JSON.stringify(MODS)); refreshModCounts(); }
// How many mods a Test Track car has fitted (swaps, forced induction, part stages), shown on its Mods button
function modCount(id, m) {
  return (m.engine && m.engine !== id ? 1 : 0) + (m.box && m.box !== factoryBox(id) ? 1 : 0) + (fiOf(m) !== 'none' ? 1 : 0) +
    partCatsFor(id, m.engine).filter(c => tierOf(m[c])).length;
}
function refreshModCounts() {
  document.querySelectorAll('#garage [data-modcar]').forEach(box => {
    const n = modCount(box.dataset.modcar, ttMods(box.dataset.modcar)), el = box.parentElement.querySelector('.tt-modn');
    if (el) { el.textContent = n ? n + ' fitted' : 'stock'; el.classList.toggle('on', n > 0); }
  });
}
// Test Track paint: a row of swatches on each card (PAINTS, the factory color first), kept with the car's mods as
// MODS[id].paint and put on the car by applyMods. Not for the horse or Boom (a coat and fur, not paint).
const cardPaint = id => CARS[id].paint || (CARS[id].sideShape || {}).paint || '#888888';
const paintable = id => !!CARS[id] && id !== 'horse' && id !== 'boom';
function buildPaintRows() {
  document.querySelectorAll('#garage .car-card').forEach(card => {
    const btn = card.querySelector('[data-car]'), det = card.querySelector('details');
    if (!btn || !det || card.querySelector('.tt-paint') || !paintable(btn.dataset.car)) return;
    const id = btn.dataset.car;
    det.insertAdjacentHTML('beforebegin', paintRowHtml(id));   // (395-car-browser.js; the browser's cards come with theirs)
    paintCard(id);
  });
}
// Recolor a card's picture: every card is drawn from its parts list (sideSvg), so it is just drawn again in the new color.
// data-fill is what a locked card's silhouette puts back.
function paintCard(id) {
  const row = document.querySelector(`#garage [data-paintcar="${id}"]`), card = row && row.closest('.car-card');
  if (!card) return;
  const col = (MODS[id] || {}).paint || null, svg = card.querySelector(':scope > svg'), locked = card.classList.contains('locked');   // (the picture: the star and wrench are svgs too)
  svg.outerHTML = sideSvg(cosmView(id, ttMods(id), col || cardPaint(id)));   // (with its cosmetic parts on)
  if (locked) card.querySelectorAll(':scope > svg [fill]').forEach(el => { el.dataset.fill = el.getAttribute('fill'); el.setAttribute('fill', '#000'); });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-paint]'), row = b && b.closest('[data-paintcar]');
  if (!row) return;
  const id = row.dataset.paintcar, m = modsFor(id);
  if (b.dataset.paint) m.paint = b.dataset.paint; else delete m.paint;
  saveMods();
  row.querySelectorAll('.sw').forEach(x => x.classList.toggle('on', x === b));
  paintCard(id);
});
const TT_INFO = new Set();   // which part rows have their details open ("car:category")
const ttChip = (id, cat, n, t, on) => { const open = partUnlocked(id, cat, n);
  return `<button type="button" class="t${n}${on ? ' on' : ''}" data-tier="${cat}:${n}" title="${t.name}: ${open ? t.stat : 'locked, buy it in the career'}"${open ? '' : ' disabled'}>${n ? n : 'S'}</button>`; };
const ttCard = (id, cat, n, t, on, bars = '') => { const open = partUnlocked(id, cat, n);
  return `<button type="button" class="tt-tier t${n}${on ? ' on' : ''}" data-tier="${cat}:${n}"${open ? '' : ' disabled'}>
    <span class="lv">${n ? 'STAGE ' + n : 'STOCK'}${on ? ' · FITTED' : !open ? ' · LOCKED' : ''}</span>
    <b>${t.name}</b><span class="stat">${t.stat || ''}</span>${bars}<small>${kt(t.note || '')}</small></button>`; };
// The Tires row: stock, then each kind's stages, and the cards with every set's grip (worked out only when open)
function ttTireRow(id, m) {
  const cats = tireCatsFor(id, m.engine), sets = tireSetsFor(id, m.engine), onKey = tireSetKey(m), on = sets.find(q => q.key === onKey) || sets[0];
  const shown = TT_INFO.has(id + ':tires'), many = cats.length > 1;
  const chip = q => ttChip(id, q.cat, q.n, q.t, q.key === on.key);
  const more = `<button type="button" class="tt-more${shown ? ' on' : ''}" data-more="tires" title="Compare the sets" aria-expanded="${shown}">i</button>`;
  const chips = many ? `<div>${chip(sets[0])}${more}</div>` + cats.map(c => `<div><em>${TIRE_GROUPS[c]}</em>${sets.filter(q => q.cat === c && q.n).map(chip).join('')}</div>`).join('')
    : sets.map(chip).join('') + more;
  let cards = '';
  if (shown) {
    const {sets: F, best} = tireFigures(id, m), card = q => ttCard(id, q.cat, q.n, q.t, q.key === on.key, tireBars(q, best));
    cards = '<span class="tt-grp">Bars: grip next to the best set on that surface for this car (100).</span>'
      + (many ? card(F[0]) + cats.map(c => `<span class="tt-grp">${TIRE_GROUPS[c]}</span>` + F.filter(q => q.cat === c && q.n).map(card).join('')).join('') : F.map(card).join(''));
  }
  return `<div class="tt-part"><svg class="ic"><use href="#ic-${on.icon}"/></svg><span>${many ? 'Tires' : partTiersFor(cats[0], id, m.engine).name}<small>${on.t.name}</small></span><div class="tt-chips${many ? ' tt-tchips' : ''}">${chips}</div></div>`
    + `<div class="tt-info tt-tires"${shown ? '' : ' hidden'}>${cards}</div>`;
}
function buildModLists(root = document) {   // (root: just the cards inside it, such as a car-browser family just opened)
  root.querySelectorAll('[data-modcar]').forEach(box => {
    const m = ttMods(box.dataset.modcar);
    const car = CARS[box.dataset.modcar];
    const id = box.dataset.modcar, fi = fiOf(m), opts = fiListFor(id, m.engine), grp = 'fi-' + id;
    const swaps = swapsFor(id), boxes = boxesFor(id), bx = boxOf(id, m);
    const boxSel = boxes.length > 1 ? `<div class="lbl">Transmission</div><select data-box style="font:inherit;background:var(--panel);color:inherit;border:1px solid var(--line);padding:4px;margin-bottom:6px">` +
      boxes.map((k, n) => { const open = partUnlocked(id, 'box', k); return `<option value="${k}"${bx === k ? ' selected' : ''}${open ? '' : ' disabled'}>${boxName(id, k)}${n ? (open ? '' : ' (locked)') : ' (factory)'}</option>`; }).join('') + '</select>' : '';
    box.innerHTML = boxSel + (swaps.length > 1 ? `<div class="lbl">Engine</div><select data-engine style="font:inherit;background:var(--panel);color:inherit;border:1px solid var(--line);padding:4px;margin-bottom:6px">` +
      swaps.map(k => { const open = partUnlocked(id, 'engine', k); return `<option value="${k}"${(m.engine || id) === k ? ' selected' : ''}${open ? '' : ' disabled'}>${ENGINES[k].name}${k === id ? ' (original)' : open ? '' : ' (locked)'}</option>`; }).join('') + '</select>' +
      `<small class="tt-spec">${ENGINES[m.engine || id].spec || ''}</small>` : '') +
      (car.thrusters ? `<label><input type="checkbox" data-infair${m.infAir ? ' checked' : ''}><span><b>Infinite air</b><small>The air tank never runs down: thrust, hop and fly as long as you like. Free drives only.</small></span></label>` : '') +
      '<div class="lbl">Forced induction</div>' + opts.map(([v, name, note]) =>
      `<label${partUnlocked(id, 'fi:' + fiKindFor(id, m.engine), v) ? '' : ' class="locked"'}><input type="radio" name="${grp}" data-fi="${v}"${fi === v ? ' checked' : ''}${partUnlocked(id, 'fi:' + fiKindFor(id, m.engine), v) ? '' : ' disabled'}><span><b>${name}</b><small>${note}</small></span></label>`).join('') +
      '<div class="lbl" style="margin-top:6px">Parts</div>' + partCatsFor(id, m.engine).map(cat => {
        if (TIRE_CATS.includes(cat)) return cat === tireCatsFor(id, m.engine)[0] ? ttTireRow(id, m) : '';   // (one row for every kind)
        const P = partTiersFor(cat, id, m.engine), cur = tierOf(m[cat]);
        const shown = TT_INFO.has(id + ':' + cat);
        return `<div class="tt-part"><svg class="ic"><use href="#ic-${P.icon}"/></svg><span>${P.name}</span><div class="tt-chips">` +
          P.tiers.map((t, n) => ttChip(id, cat, n, t, n === cur)).join('') +
          `<button type="button" class="tt-more${shown ? ' on' : ''}" data-more="${cat}" title="What each stage does" aria-expanded="${shown}">i</button></div></div>` +
          // The details, as in Bill's Shop: a card per stage with its name, what it does and the full note; click one to fit it
          `<div class="tt-info"${shown ? '' : ' hidden'}>` + P.tiers.map((t, n) => ttCard(id, cat, n, t, n === cur)).join('') + '</div>';
      }).join('') +
      (tierOf(m.transmission) ? `<div class="tt-gears">${gearPanel(id, m, 'data-gearreset')}</div>` : partCatsFor(id, m.engine).includes('transmission') ? '<div class="sub" style="font-size:11.5px">Gearing stage 1 or up to set the gear ratios.</div>' : '');
    if (tierOf(m.transmission)) gearReadouts(id, m, box);
    if (!DEV) box.insertAdjacentHTML('afterbegin', '<div class="sub" style="font-size:11.5px">Parts unlock as you buy them for this model in the career.</div>');
  });
  buildCosmLists(root);   // and the cosmetic mods panels (405-cosmetics.js)
  refreshModCounts();
}
document.addEventListener('change', e => {
  // Test Track engine swap: a different kind of engine takes different forced induction, so that goes back to stock
  if (e.target.matches('[data-box]')) {
    const id = e.target.closest('[data-modcar]').dataset.modcar, m = modsFor(id);
    m.box = e.target.value === factoryBox(id) ? undefined : e.target.value;
    saveMods(); buildModLists(); return;
  }
  if (e.target.matches('[data-engine]')) {
    const id = e.target.closest('[data-modcar]').dataset.modcar, m = modsFor(id), before = fiKindFor(id, m.engine);
    m.engine = e.target.value === id ? undefined : e.target.value;
    if (fiKindFor(id, m.engine) !== before) m.fi = 'none';
    saveMods(); buildModLists(); return;
  }
  if (e.target.matches('[data-trailer]')) { modsFor(e.target.dataset.trailer).trailer = e.target.checked; saveMods(); return; }
  if (e.target.matches('[data-infair]')) { modsFor(e.target.closest('[data-modcar]').dataset.modcar).infAir = e.target.checked; saveMods(); return; }
  const fi = e.target.closest('[data-fi]');
  if (fi) { const m = modsFor(fi.closest('[data-modcar]').dataset.modcar); m.fi = fi.dataset.fi; delete m.turbo; saveMods(); return; }
});
// Test Track parts: the i button opens or closes a row's details
document.addEventListener('click', e => {
  const b = e.target.closest('[data-more]');
  if (!b) return;
  const key = b.closest('[data-modcar]').dataset.modcar + ':' + b.dataset.more, open = !TT_INFO.has(key);
  if (open) TT_INFO.add(key); else TT_INFO.delete(key);
  if (b.dataset.more === 'tires') return buildModLists();   // (its cards are only worked out when open)
  b.classList.toggle('on', open); b.setAttribute('aria-expanded', open);
  b.closest('.tt-part').nextElementSibling.hidden = !open;
});
// Test Track parts: one chip per tier, stock (S) to 3 (the detail cards fit a stage the same way)
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tier]');
  if (!b) return;
  const box = b.closest('[data-modcar]'), [cat, n] = b.dataset.tier.split(':'), m = modsFor(box.dataset.modcar);
  if (TIRE_CATS.includes(cat)) fitTires(m, cat, Number(n)); else m[cat] = Number(n);
  saveMods();
  if (cat === 'wheelie') cosmRefreshPics(box.dataset.modcar);   // (the one tuning part that shows in the card's picture)
  if (cat === 'transmission' || TIRE_CATS.includes(cat) || b.classList.contains('tt-tier')) { buildModLists(); return; }   // the gearing panel comes and goes; the tire row and cards relabel
  box.querySelectorAll(`.tt-chips [data-tier^="${cat}:"]`).forEach(x => x.classList.toggle('on', x === b));
  const info = b.closest('.tt-part').nextElementSibling;
  if (info && info.classList.contains('tt-info')) buildModLists();
});
// Test Track gearing: sliders, and Reset back to the part's own gearing
document.addEventListener('input', e => {
  const box = e.target.dataset.gear && e.target.closest('[data-modcar]');
  if (box) gearInput(e, box.dataset.modcar, modsFor(box.dataset.modcar), box);
});
document.addEventListener('change', e => { if (e.target.dataset.gear && e.target.closest('[data-modcar]')) saveMods(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gearreset]');
  if (!b) return;
  delete modsFor(b.closest('[data-modcar]').dataset.modcar).gearTune; saveMods(); buildModLists();
});
function applyMods(id, mm) {
  const m = mm || modsFor(id), car = effCar(id, m.engine), EV = !!car.electric;
  let hp = car.hp;
  if (/^#[0-9a-f]{6}$/i.test(m.paint || '')) CFG.paint = m.paint;   // a Test Track paint color (a career car's own paint goes on after)
  const ex = EV ? 0 : tierOf(m.exhaust);   // an electric car has no exhaust or flywheel to fit
  if (ex) { const t = partTiersFor('exhaust', id, m.engine).tiers[ex]; CFG.tqMul *= t.tq; CFG.exhaust = ex; hp *= t.tq; }
  const fi = fiOf(m);
  const turbo = (psi, gain, early, rate) => Object.assign(CFG, {turbo: true, bov: true, boostPsi: psi, boostGain: gain, spoolRate: rate,
    spoolLo: car.spoolLo - early, spoolHi: car.spoolHi - early * 1.7});
  if (car.stockSC) {
    if (fi === 'sc') { CFG.tqMul *= 1.15; CFG.boostPsi = car.boostPsi + 3; hp *= 1.15; }
  } else if (car.stockTurbo && !car.diesel) {
    if (fi === 'turbo') { CFG.tqMul *= 1.25; CFG.boostPsi = car.boostPsi + 5; CFG.bov = true; hp *= 1.25; }
    else if (fi === 'twin') { CFG.tqMul *= 1.6; Object.assign(CFG, {boostPsi: car.boostPsi + 10, bov: true, twin: false, spoolRate: 1.0, spoolLo: car.spoolLo + 700, spoolHi: car.spoolHi + 1000}); hp *= 1.6; }
    else if (fi === 'twincharge' || fi === 'sc') { CFG.tqMul *= 1.3; CFG.sc = true; CFG.bov = true; hp *= 1.3; }
  } else if (car.stockTurbo) {
    if (fi === 'turbo') { CFG.tqMul *= 1.3; CFG.boostPsi = 40; CFG.bov = true; hp *= 1.3; }
    else if (fi === 'twin') { CFG.tqMul *= 1.45; Object.assign(CFG, {boostPsi: 55, bov: true, twin: true, spoolRate: 2, spoolLo: car.spoolLo - 200, spoolHi: car.spoolHi - 300}); hp *= 1.45; }
    else if (fi === 'twincharge' || fi === 'sc') { CFG.tqMul *= 1.2; CFG.sc = true; CFG.bov = true; hp *= 1.2; }
  } else {
    if (fi === 'turbo') { turbo(7, 0.45, 0, 1.3); hp *= 1.4; }
    else if (fi === 'twin') { turbo(9, 0.55, 400, 2.0); CFG.twin = true; hp *= 1.5; }
    else if (fi === 'sc') { Object.assign(CFG, {sc: true, boostPsi: 6, boostGain: 0.35}); hp *= 1.3; }
    else if (fi === 'twincharge') { turbo(10, 0.55, 0, 1.3); CFG.sc = true; hp *= 1.5; }
  }
  const fw = partTiersFor('flywheel', id, m.engine).tiers[tierOf(m.flywheel)], ty = partTiersFor('tyres', id, m.engine).tiers[tierOf(m.tyres)];
  const su = partCatsFor(id, m.engine).includes('suspension') ? PART_TIERS.suspension.tiers[tierOf(m.suspension)] : {};
  if (fw.rev && !EV) { CFG.revMul = fw.rev; CFG.idleTq *= fw.idle; }
  // A set's pavement figure (a road tire's grip, a dirt tire's road) is for pavement: off it looseMul (090) takes it back out,
  // leaving the dirt figure, or for a road tire its loose share
  if (ty.grip && !tierOf(m.dirt) && !tierOf(m.winter)) { CFG.muF *= ty.grip; CFG.muR *= ty.grip; CFG.looseMul = (ty.loose || 1) / ty.grip; if (ty.dragMu) { CFG.dragMu = ty.dragMu; CFG.Ks *= 2; CFG.mw *= 1.5; } }   // one set of tires: dirt tires replace road ones
  const dt = PART_TIERS.dirt.tiers[tierOf(m.dirt)];
  // A machine built for the dirt (the ATC's balloon tires) starts from its own off-road figures
  CFG.dirtGrip = Math.max(dt.offGrip || 0.62, CFG.offGrip || 0); CFG.dirtDrag = Math.min(dt.offDrag ?? 1.2, CFG.offDrag ?? 9);
  if (dt.road) { CFG.muF *= dt.road; CFG.muR *= dt.road; CFG.looseMul = 1 / dt.road; }
  // Winter tires: a fast car gives up more, since its own sticky rubber comes off for them
  const wnt = isAtc(id) || CARS[id].horse ? 0 : tierOf(m.winter), wn = PART_TIERS.winter.tiers[wnt], muOwn = CFG.muR;
  if (wnt) {
    const k = wn.road * clamp(1 - (muOwn - 0.95) * 0.5, 0.8, 1); CFG.muF *= k; CFG.muR *= k;
    CFG.dirtGrip = Math.max(CFG.dirtGrip, wn.offGrip); CFG.dirtDrag = Math.min(CFG.dirtDrag, wn.offDrag);
  }
  if (ty.offGrip) { CFG.dirtGrip = ty.offGrip; CFG.dirtDrag = ty.offDrag; }   // the ATC's balloon tires set their own dirt figures
  CFG.rollMul = ty.roll || 1;   // grippier tires hold on instead of sliding, so a three-wheeler leans further
  const sbt = isAtc(id) ? ATC_PARTS.stability.tiers[tierOf(m.stability)] : {};   // Bill's stability training (the ATC)
  CFG.rollStab = sbt.stab || 1; CFG.tipAt = ROLL_TIP + (sbt.tip || 0); CFG.whSave = sbt.wh || CARS[id].whSave || 0; CFG.whTrim = CARS[id].whTrim || 0;
  CFG.rollHang = 0.035 + ((sbt.stab || 1) - 1) * 0.2 + (sbt.tip || 0) * 0.003;   // how far the rider hangs off the inside (the weight's shift, m): 3.5 cm self-taught, 15.5 with all of Bill's tricks
  // How fast the tread wears (softer compounds faster) and how much grip is left in the rain: a slick has no tread to
  // clear the water, so it is treacherous there; dirt tires and a three-wheeler's balloon tires cope best
  const tt = tierOf(m.tyres), dtt = tierOf(m.dirt), trike = !!(CARS[id].shape && CARS[id].shape.trike);
  CFG.tireWear = dtt ? [1, 1.15, 1.4, 1.8][dtt] : [1, 1.25, 1.7, 2.3, 3.2][tt] * (trike ? 0.8 : 1);
  CFG.wetGrip = dtt ? [0.74, 0.76, 0.8, 0.72][dtt] : trike ? 0.8 : [0.74, 0.8, 0.6, 0.4, 0.34][tt];   // (real wet skidpad tests: a good road tire keeps 75-85% of its dry grip)
  // ...and in snow (the mountain pass), as a share of that tire's own dry grip: chunky off-road tread bites into it best,
  // summer performance rubber goes hard and slides, and a slick is close to hopeless
  CFG.snowGrip = dtt ? [0.38, 0.5, 0.52, 0.5][dtt] : trike ? 0.45 : CFG.snowBase && !tt ? CFG.snowBase : [0.38, 0.25, 0.18, 0.12, 0.1][tt];
  // (a car's own tires are what it came with: an economy car's all-seasons keep about 40% in snow, a sports car's summer
  // performance tires much less, so on packed snow every stock car ends up near 0.3 g)
  if (!dtt && !tt && !trike && !CFG.snowBase) { const mu0 = CARS[id].grip ? CARS[id].grip[1] : 0.95; CFG.snowGrip = clamp(0.38 - (mu0 - 0.9) * 0.6, 0.22, 0.42); }   // (packed snow: about 0.3 g for an all-season tire, 0.2 for a summer one)
  CFG.studs = wnt; CFG.iceGrip = wn.ice || 0; CFG.snowTop = wn.top || 0.7;   // (the frozen trails: offGrip, 175; studs also for the sound, 073)
  if (wnt) { CFG.tireWear = wn.wear; CFG.wetGrip = wn.wet; CFG.snowGrip = clamp(wn.snow * muOwn / CFG.muR, 0.4, 1.1); }
  // How much grip a tire loses once it slides well past its peak: harder, grippier rubber drops off more sharply; chunky
  // dirt tread is more forgiving
  CFG.slideDrop = dtt || wnt ? 0.06 : trike ? 0.06 : [0.08, 0.08, 0.09, 0.1, 0.1][tt];
  if (su.stiff) { CFG.Cf *= su.stiff; CFG.Cr *= su.stiff; }
  if (su.grip) { CFG.muF *= su.grip; CFG.muR *= su.grip; }
  if (CFG.brakes) CFG.brakes = brakeSpec(id, partCatsFor(id, m.engine).includes('brakes') ? tierOf(m.brakes) : 0);   // (095)
  const wt = partCatsFor(id, m.engine).includes('weight') ? PART_TIERS.weight.tiers[tierOf(m.weight)] : {};
  CFG.tire = tireSpec(id, m);   // (096)
  CFG.dirtTire = dtt; CFG.bare = isBike(id) ? 0 : tierOf(m.weight);   // how much of the cabin's carpet and sound deadening is gone (the road noise inside, 073)
  if (wt.mass) { CFG.mass *= wt.mass; CFG.Iz *= wt.mass; }   // lighter: quicker, stops shorter, turns in quicker
  CFG.suspCg = su.cg || 1; CFG.suspPitch = su.pitch || 1; CFG.suspDirt = su.dirt || 1;
  const box = boxOf(id, m);
  applyBox(id, box);   // (first, so the gearing parts work on an aftermarket manual's own gears)
  if (tierOf(m.transmission) && box !== 'auto') { const gs = gearSet(id, m); CFG.fd = gs.fd; Object.assign(CFG.ratios, gs.ratios); }   // a torque-converter automatic keeps its own gears
  // ECU tuning: more power and a higher limit. An engine with no limiter (the 22R) instead revs higher before its valves
  // float with most upgrades: freer breathing (exhaust), a lighter flywheel, the tune (timing and valve springs), and
  // any forced induction (the kits come with stronger valve springs)
  const ecu = partTiersFor('ecu', id, m.engine).tiers[tierOf(m.ecu)];
  if (ecu.tq) { CFG.tqMul *= ecu.tq; hp *= ecu.tq; }
  CFG.overclockWear = ecu.wear || 0;
  if (CFG.horse) CFG.horse = Object.assign({}, CFG.horse, {kW: CFG.horse.kW * (ecu.tq || 1), accel: CFG.horse.accel * Math.sqrt(ecu.tq || 1),
    vTop: CFG.horse.vTop + (ecu.vAdd || 0), stamina: CFG.horse.stamina * (ecu.stam || 1)});   // steroids
  const co = EV ? PART_TIERS.cooling.tiers[0] : PART_TIERS.cooling.tiers[tierOf(m.cooling)];
  CFG.coolDrop = co.cool || 0; CFG.coolTau = co.tau || 1;
  const nos = EV ? PART_TIERS.nitrous.tiers[0] : PART_TIERS.nitrous.tiers[tierOf(m.nitrous)];
  CFG.nosHp = nos.shot || 0; CFG.nosSecs = nos.secs || 0; CFG.nosBase = hp;   // nosBase: the engine's own power, for how hard the shot is on it
  if (CFG.limiter === false) {
    const extra = 100 * tierOf(m.exhaust) + 100 * tierOf(m.flywheel) + 200 * tierOf(m.ecu) + (fi !== 'none' ? 100 : 0);
    CFG.float += extra; CFG.redline += extra;
  } else if (ecu.revs) CFG.redline += ecu.revs;
  CFG.gaugeMax = Math.max(CFG.gaugeMax, Math.ceil((CFG.redline + 600) / 1000) * 1000);   // room on the tach for the new limit
  const fiName = fi !== 'none' ? fiListFor(id, m.engine).find(o => o[0] === (car.stockTurbo && fi === 'sc' ? 'twincharge' : fi)) : null;
  CFG.modNames = (fiName ? [fiName[1]] : []).concat(tierNames(m, id));
  if (m.engine && m.engine !== id && ENGINES[m.engine]) CFG.modNames.unshift(ENGINES[m.engine].name + ' swap');
  if (box !== factoryBox(id)) CFG.modNames.unshift(boxName(id, box) + ' swap');
  // the ATC's wheelie bar: the angle it stops at, and its boxes drawn after the machine's own (as cosmetic parts are)
  { const wb = isAtc(id) ? ATC_PARTS.wheelie.tiers[tierOf(m.wheelie)] : null; CFG.whMax = wb && wb.ang || 0; if (CFG.whMax) { CFG.cosmParts = wb.parts; CFG.cosmKey = 'whbar' + tierOf(m.wheelie); } }
  { const n = barTier(id, m), B = n && barGeom(id, n, (cosmBuild(id, m) || {}).rideDz || 0); if (B) { CFG.barAng = B.ang; CFG.barL = B.L; } }   // (a car's wheelie bar, 097)
  applyCosmetics(id, m);   // the cosmetic parts: aero, stance, wheels, roof and trim (405-cosmetics.js)
  CFG.hpEst = hp;   // rough power with the parts fitted
  if (CFG.modNames.length) CFG.power = `about ${Math.round(hp)} hp`;
}
function chooseCar(id) {
  setMusic(null);   // no music while driving: the engine is the soundtrack
  VIEW = SETTINGS.view; camS = null;   // every drive starts in the camera picked in Settings
  // A ghost race uses the ghost's own car and parts, exactly as it was recorded
  const m = LESSON === null ? (CAREER_CAR ? (CAREER_CAR.parts || {}) : EVT === -1 && DAILY ? DAILY.mods : EVT === -1 && GHOST_RACE && GHOST && id === GHOST.car ? GHOST.mods : ttMods(id)) : null;
  TT_USED = {id, mods: m ? JSON.parse(JSON.stringify(m)) : {}};
  applyCarDefaults(id, m && m.engine);
  if (LESSON === null) applyMods(id, m);
  if (LESSON === null && CAREER_CAR) applyCareerCar(CAREER_CAR);
  buildGate();
  buildTach();
  $('next').textContent = CFG.power;
  THR_HOLD = null; CLU_HOLD = null;
  initAudio();
  $('garage').hidden = true;
  $('career').hidden = true;
  reset();
}
// Out of the Test Track garage and onto the track, behind a loading screen if it is a slow one (015)
function ttDrive(id) {
  const ghost = GHOST_RACE && GHOST && id === GHOST.car, map = ghost ? GHOST.map : TT_MAP;
  loadThen(loadDest(map, {sub: ghost ? 'Ghost race' : 'Test Track', car: id, mods: ghost ? GHOST.mods : ttMods(id), paint: cardPaint(id)}), () => chooseCar(id));
}
// A side view of a roster car for its garage card, drawn from the same parts as the 3D model (front to the right)
// A three-wheeler's rider in its parts list: helmet or cap, jacket, trousers, hands, and the helmet's visor
const riderPart = (q, sh) => ['rh', 'rj', 'rp', 'rs', 'rb', 'rv'].includes(q[0]) || (sh.trike && q[0] === 'g' && q[5] > (sh.gz || 1.2));
function sideSvg(car) {
  const sh = car.shape || car.sideShape, paint = car.paint || sh.paint;   // sideShape: a side view only (the Ram)
  const X = u => (120 + u * 46).toFixed(1), Y = z => (92 - z * 46).toFixed(1);
  const col = {p: paint, bf: paint, s: paint, r: paint, k: '#161413', sk: '#161413', rk: '#161413', i: '#131212', g: car.glass || '#2a3440', rg: car.glass || '#2a3440',   // (glass: a window tint, cosmView)
    c: '#c9c9c4', hl: '#fff6d6', hlt: '#e8e4d0', tl: '#c23a2a', pu: '#1d2630', w: '#e8e4da', rw: '#e8e4da', wd: '#8a5a32', gn: '#1f6a3a',
    rh: (car.rider || {}).hat || '#c4161c', rj: (car.rider || {}).top || '#2c4a7a', rp: (car.rider || {}).legs || '#3a4f6e', rs: (car.rider || {}).hands || '#1a1a1a',
    hc: (car.horse && car.horse.coat) || '#7a4a2a', pp: paint, pl: '#fff6d6', am: '#d68c30', tr: '#5a1712', ks: '#161413', wc: '#a9aaa6', ...BOOM_COLS, ...DECAL_COLS, ...(car.cols || {})};
  const order = ['hc', 'xc', 'p', 'xa', 'xb', 's', 'i', 'g', 'rg', 'r', 'rd', 'rn', 'rk', 'k', 'sk', 'ks', 'dy', 'dw', 'dr', 'dk', 'dn', 'mf', 'db', 'wd', 'c', 'hl', 'hlt', 'tr', 'tl', 'am', 'pu', 'pp', 'pl', 'w', 'rw', 'ft', 'sn', 'bd', 'qb', 'qt', 'gl'];
  const rects = sh.parts.filter(p => p[4] > 0 && !(car.noRider && riderPart(p, sh))).sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]))
    .map(([k, u0, u1, , , z0, z1]) => `<rect x="${X(u0)}" y="${Y(z1)}" width="${((u1 - u0) * 46).toFixed(1)}" height="${Math.max(1, (z1 - z0) * 46).toFixed(1)}" fill="${col[k]}"/>`).join('');
  const wheels = sh.noWheels ? '' : sh.axles.map(u => { const wr = sh.rF && u > 0 ? sh.rF : car.r; return `<circle cx="${X(u)}" cy="${Y(wr)}" r="${(wr * 46).toFixed(1)}" fill="${sh.wheelCol || '#161413'}"/>`
    + (sh.wheelCol ? `<circle cx="${X(u)}" cy="${Y(wr)}" r="${(wr * 46 * 0.82).toFixed(1)}" fill="none" stroke="#2a1a10" stroke-width="2" stroke-dasharray="2 5"/>` : '')
    + (sh.rimSvg ? sh.rimSvg(X(u), Y(wr), wr * 46) : sh.hub ? `<circle fill="${sh.hub}" r="${(wr * 46 * 0.55).toFixed(1)}" cx="${X(u)}" cy="${Y(wr)}"/>` : ''); }).join('');   // wheel covers (written r first, so rigCar's wheel finder skips them); rimSvg: a cosmetic rim's face (cosmView)
  // A vehicle longer than the frame (the Ram) widens it, keeping the card's 240 x 110 shape and the ground in place
  const lo = Math.min(...sh.parts.map(q => q[1])), hi = Math.max(...sh.parts.map(q => q[2]));
  let x0 = Math.min(0, 120 + lo * 46 - 6), w = Math.max(240, 120 + hi * 46 + 6) - x0, h = 110 * w / 240;
  // and anything taller than the frame (a horse and rider) raises its top, widening it to keep the shape
  const zTop = Math.max(...sh.parts.map(q => q[6])), need = 110 - (92 - zTop * 46 - 6);
  if (need > h) { const w2 = need * 240 / 110; x0 -= (w2 - w) / 2; w = w2; h = need; }
  // and something small (Boom) can ask to be shown closer up (shape.cardZoom), centered, the ground kept near the bottom
  let y0 = 110 - h;
  if (sh.cardZoom) {
    let zt = 0; for (const p of sh.parts) if (p[6] > zt) zt = p[6];   // (never so close that a rider's head is cut off)
    const zm = Math.min(sh.cardZoom, 98 / (zt * 46 + 6)); w = 240 / zm; h = 110 / zm; x0 = 120 + (lo + hi) / 2 * 46 - w / 2; y0 = 92 + 12 / zm - h;
  }
  return `<svg viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" aria-hidden="true">${rects}${wheels}</svg>`;
}
// The Test Track / Open World car browser: every roster car with a model, grouped by family (395-car-browser.js
// builds the cards with their stars, paint rows, blurbs and specs)
buildRosterCards();
sortGarage();
cmBuild();   // the car map in front of it (398-car-map.js)
cmRender();
if (!DEV) {
  $('modeTest').querySelector('b + span').textContent = 'The cars you have owned in the story, on any track';
  $('garage').querySelector('h1').insertAdjacentHTML('afterend', '<p class="keys" style="color:var(--dim);font-size:12.5px;margin:-6px 0 12px">Cars and parts unlock as you buy them in the story. The pickup is always here.</p>');
}
for (const [id, car] of Object.entries(CARS)) {   // (a car inside a closed family has no card yet: it gets its specs when built)
  const ul = $('spec-' + id); if (ul) ul.innerHTML = car.specs.map(s => `<li>${kt(s)}</li>`).join('');
}
// The Peterbilt's trailer: a loaded 53-foot dry van, drawn as a car model of its own (added to CARS only after the cards
// are filled in above, so it never gets a card). Its origin is the kingpin, which sits on the tractor's fifth wheel; the
// box runs 1 m ahead of it and 15.2 m behind, the tandem axles 11.8 and 13.1 m back.
CARS.trailer53 = {body: 'trailer53', name: 'Trailer', r: 0.5, paint: '#e9e8e2', specs: [],
  shape: {track: 1.0, tw: 0.14, duals: true, allDuals: true, axles: [-13.1, -11.8], hub: '#c9c9c4', shadowU: -7.1, parts: parts(
    full('p', -15.2, 1.0, 1.29, 1.25, 4.1), full('k', -15.2, 1.0, 1.25, 1.1, 1.25), full('k', -0.3, 0.3, 0.5, 1.12, 1.25),
    sym('k', -1.62, -1.48, 0.72, 0.84, 0.25, 1.1), sym('k', -1.7, -1.4, 0.68, 0.88, 0.2, 0.26),   // landing gear, wound up
    full('k', -13.7, -11.2, 0.5, 0.72, 1.1),                                                           // the tandem slider
    sym('k', -15.24, -15.2, 1.18, 1.3, 1.25, 4.1), full('k', -15.24, -15.2, 1.3, 3.96, 4.1),            // the rear door frame
    sym('c', -15.25, -15.2, 0.02, 0.07, 1.35, 3.92), sym('c', -15.25, -15.2, 0.25, 0.32, 1.5, 3.8),      // the doors' seam and lock rods
    sym('tl', -15.27, -15.2, 0.85, 1.2, 1.12, 1.28), full('k', -15.0, -14.8, 1.1, 0.5, 0.62), sym('k', -15.0, -14.85, 0.9, 1.0, 0.62, 1.1),
    sym('k', -14.42, -14.37, 0.84, 1.24, 0.3, 0.9),                                                    // mud flaps
    sym('am', -7.7, -7.5, 1.29, 1.31, 1.3, 1.42), sym('am', 0.6, 0.8, 1.29, 1.31, 1.3, 1.42),           // side marker lamps
    sym('tl', -15.2, 1.0, 1.29, 1.3, 1.32, 1.42))}};                                                   // a red conspicuity stripe
// The story's car trailer (409-trailer.js): an open deck between two pairs of wheels. Its origin is the coupler.
CARS.hauler18 = {body: 'hauler18', name: 'Car trailer', r: 0.34, paint: '#d8692a', specs: [],
  shape: {track: 1.16, tw: 0.1, axles: [-5.4, -4.5], hub: '#c9c9c4', shadowU: -4.2, parts: parts(
    full('k', -7.0, -1.35, 0.98, 0.54, 0.6), sym('p', -7.0, -1.35, 0.97, 1.03, 0.44, 0.64), full('p', -7.02, -6.94, 1.03, 0.44, 0.6), full('p', -1.42, -1.33, 1.03, 0.44, 0.66),
    sym('p', -1.35, -0.95, 0.42, 0.62, 0.44, 0.56), sym('p', -0.95, -0.55, 0.2, 0.44, 0.44, 0.56), full('p', -0.6, -0.12, 0.13, 0.44, 0.56), full('c', -0.16, 0.1, 0.07, 0.42, 0.56),   // the A-frame and coupler
    full('k', -0.72, -0.62, 0.05, 0.1, 0.98), full('k', -0.76, -0.58, 0.09, 0.06, 0.1), full('k', -1.78, -1.45, 0.16, 0.6, 0.84), full('c', -1.72, -1.52, 0.1, 0.66, 0.8),            // the jack and the winch
    sym('p', -5.92, -3.98, 1.03, 1.29, 0.72, 0.77), sym('p', -5.96, -5.9, 1.03, 1.29, 0.5, 0.77), sym('p', -4.0, -3.94, 1.03, 1.29, 0.5, 0.77),                                     // fenders
    sym('tl', -7.05, -7.02, 0.78, 1.0, 0.47, 0.57), sym('am', -1.6, -1.5, 1.03, 1.045, 0.5, 0.56))}};
// The Drive buttons: one listener for them all, as the car browser builds a family's cards when it first opens
$('garage').addEventListener('click', e => {
  const b = e.target.closest('[data-car]');
  if (!b || b.disabled) return;
  if (MP && netOn() && (MP_ROOM.kind === 'race' || ogGame())) { mpPick(b.dataset.car); return; }
  GHOST_RACE = TT_MODE === 'ghost' && !!GHOST;   // in ghost mode, a car from the list races the loaded ghost
  EVT = GHOST_RACE || (ttRunOn() && TT_MODE !== 'online') ? -1 : null; ttDrive(b.dataset.car);   // (online is a free drive)
});
// (no buildModLists() here: the mods panels are filled when the garage opens, showGarage, 41 ms and 10,000 elements
// saved from the load)
applyCarDefaults('pickup');
buildGate();
buildTach();
refreshKeyTexts();   // labels that name keys, in the player's own controls
if (touchOn()) touchApply();
showTitle();
requestAnimationFrame(frame);
loadBooted();
