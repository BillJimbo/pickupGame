/* ---------- Two wheels: the story's dirt bike races ---------- */
// A second ladder beside the season's (409-season.js), open from your first podium on three wheels: a scramble for trail
// bikes at the Fairground, then motocross at Quarry Hill (045), an enduro over the foothills, a hare scramble through the
// woods, and the Quarry Hill National, which has a trophy of its own. It does not count toward the County Cup's four (Vic's
// bet is about cars), but it pays, and Bill used to ride. The rivals: Casey, Hank's granddaughter, and Moose, who is large.
Object.assign(S3_CLASS, {
  trail: {rule: 'Motorcycles up to 20 hp', ok: c => isBike(rosterOf(c).body) && carHp(c) <= 20, why: c => !isBike(rosterOf(c).body) ? 'Two wheels only' : `Yours makes ${carHp(c)} hp: the limit is 20`},
  moto: {rule: 'Dirt bikes only', ok: c => isBike(rosterOf(c).body) && !!CARS[rosterOf(c).body].dirtBike, why: c => isBike(rosterOf(c).body) ? 'Dirt bikes only: that one is a road bike' : 'Dirt bikes only'}
});
// The fields: bikes about as strong as yours, so a 1973 two-stroke races old iron and a new 450 races new ones
const s3BikeNear = (lo, hi, test) => r => { const c = CAREER_CAR, h = c && isBike(rosterOf(c).body) ? carHp(c) : 0; return isBike(r.body) && test(r) && (!h || r.hp >= h * lo && r.hp <= h * hi); };
Object.assign(S3_POOL, {
  trail: s3BikeNear(0.6, 1.7, r => r.hp <= 20 && !['cub50', 'grom14'].includes(r.body)),
  moto: s3BikeNear(0.72, 1.45, r => !!CARS[r.body].dirtBike)
});
Object.assign(S3_CAST, {
  casey: {name: 'Casey Boggs', paint: '#3fae2a', who: "Hank's granddaughter, nineteen. He chases people for a living. She got good at the other half.",
    pre: ['Grandpa says I have to be home by nine. So, quickly.', 'The big double: all of it or none of it. There is no some of it.', 'Nice bike. Is it on purpose?'], pass: ['Braap!', 'Catch me if you can!', 'Outside line!'],
    passed: ['Oh, it is ON.', 'Okay, okay! Nice!', 'I let you have that one.'], hit: ["I'm telling Grandpa!", 'Elbows! I like it.'], won: 'You roll the doubles. Stop rolling the doubles.', lost: 'Do NOT tell my grandpa.'},
  moose: {name: 'Moose', paint: '#c6262e', who: 'Six foot seven, bakes for the church sale, and owns the smallest and the largest bikes in the county.',
    pre: ['Hi! I made muffins. They are for after.', 'If you hear me land, that is normal.'], pass: ['Excuse me!', 'Coming through, sorry!'],
    passed: ['Good for you!', 'Lovely line, that.'], hit: ['Oh gosh. Sorry. Are you all right?', 'That was my fault! Probably!'], won: 'Muffin?', lost: 'That was wonderful. Muffin?'}
});
S3_VENUES.mx = {name: 'Quarry Hill', col: '#d8591e'}; S3_VENUES.coyote = {name: 'Coyote Hills bike park', col: '#c07a2a'};
const S3_MX = [
  {id: 'mx1', mx: 1, name: 'Trail Bike Scramble', map: 'dirt', laps: 3, fee: 25, prize: 350, cls: 'trail', skill: 0.66, need: 's3t1', cast: [s3Who('moose', 'ct70')], blurb: 'Three laps of the Fairground on farm bikes, postal bikes and one very small bike under one very large man.'},
  {id: 'mx2', mx: 2, name: 'Quarry Hill Novice', map: 'mx', laps: 3, fee: 60, prize: 700, cls: 'moto', skill: 0.55, need: 's3t1', cast: [s3Who('casey', 'kx250', null, -0.03)], blurb: 'Three laps of motocross: tabletops, doubles, and berms to lean on. Roll the doubles until you are sure.'},
  {id: 'mx3', mx: 3, name: 'Foothill Enduro', map: 'rallyR', laps: 2, fee: 90, prize: 1100, cls: 'moto', skill: 0.7, need: 'mx2', cast: [s3Who('casey', 'kx250'), s3Who('moose', 'cr500', null, -0.03)], blurb: 'Two laps of the rally road, run backward so nobody can say they know it.'},
  {id: 'mx4', mx: 4, name: 'Fall Hare Scramble', map: 'forestR', laps: 1, fee: 120, prize: 1500, cls: 'moto', skill: 0.7, need: 'mx3', cast: [s3Who('casey', 'kx250')], blurb: 'One long lap through the woods, between the trees and the people standing next to them.'},
  {id: 'mx5', mx: 5, name: 'Quarry Hill National', map: 'mx', laps: 5, fee: 200, prize: 3500, cls: 'moto', skill: 0.66, need: 'mx4', cast: [s3Who('casey', 'crf450', '#3fae2a'), s3Who('moose', 'cr500'), s3Who('dex', 'ktm450')], blurb: 'Five laps for the only trophy in the county shaped like a boot. Dex has bought the most expensive bike there is.'},
  {id: 'mx6', mx: 6, name: 'Coyote Hills Open', map: 'coyote', laps: 2, fee: 110, prize: 1400, cls: 'moto', skill: 0.66, need: 'mx3', cast: [s3Who('casey', 'kx250'), s3Who('moose', 'cr500', null, -0.03)], blurb: 'Two laps of the bike park out where the farms run into the badlands. Casey has been riding it since she was tall enough to reach the pegs.'},
  {id: 'du_casey', duel: 'casey', name: 'Casey, winner keeps', map: 'mx', laps: 3, fee: 600, cls: 'moto', skill: 0.74, need: 'mx5', needWin: true, cast: [s3Who('casey', 'kx250')], blurb: '"I have a new one coming anyway. Three laps. Beat me and the green one is yours."'}
].map(s3MakeRace);
S3_RACES.push(...S3_MX);
const s3MxOpen = () => S3_MX.some(e => e.mx && s3RaceOpen(e));
// The next one worth riding: a podium where that opens something, a win in the National
const s3MxNext = () => S3_MX.find(e => e.mx && s3RaceOpen(e) && (e.mx === 5 ? !s3Won(e.id) : !s3Podium(e.id))) || null;

// Bill's Elsinore: into your unit when there is a bike spot free
function s3ElsinoreDue() {
  if (CAREER.elsinore !== 'due' || s3Free('elsinore') <= 0) return '';
  CAREER.elsinore = 'given';
  CAREER.cars.push({uid: CAREER.nextUid++, id: 'elsinore', year: 1973, engine: 97, body: 98, rust: 0, oil: 100, miles: 2140, paint: null, label: "(Bill's)", parts: {fi: 'none'}, owned: {}, partsSpent: 0, tread: 100});
  careerSave();
  return "Bill's Elsinore is in your unit.";
}

S3_VOICE.Casey = {pitch: 1.6, rate: 1.16}; S3_VOICE.Moose = {pitch: 0.4, rate: 0.9};
S3_BEATS.push(
  {id: 'casey', title: 'One wheel too many', due: () => s3Podium('s3t1') && CAREER.story.dex, steps: [
    s3Line('s3casey', 'Casey', 'Hey, trike! Good ride. You know that thing has one wheel too many, right?'), s3Line('s3casey', 'You', 'It came that way.'),
    s3Line('s3casey', 'Casey', "I'm Casey. Hank Boggs is my grandpa. He chases people, I outrun them. Come over the river to Quarry Hill sometime. Motocross. We have jumps."),
    s3Line('s3casey', 'You', 'How high?'), s3Line('s3casey', 'Casey', 'Depends how brave you are at the bottom.'),
    s3Card('s3mxcard', 'Dirt bike races are open: small trail bikes at the Fairground, motocross at Quarry Hill. The Marketplace always has a dirt bike, and two bikes fit in your unit beside the cars.')]},
  {id: 'bill74', title: 'Bill, airborne', due: () => s3Run('mx2'), steps: [
    s3Line('bill', 'Bill', "You're limping. And you've got half of Quarry Hill in your ears."), s3Line('bill', 'You', 'I came up short on the double.'),
    s3Line('bill', 'Bill', "Everybody comes up short on the double. I did it in seventy-four, on an Elsinore, in front of four hundred people and your mother."),
    s3Line('bill', 'You', 'You raced motocross?'), s3Line('billThink', 'Bill', '...', {hold: 1800}),
    s3Line('bill', 'Bill', "For one summer. Then I sold the bike and got sensible. Gas brings the nose up in the air, brake drops it. And look where you want to land, not where you're scared of.")]},
  {id: 'mxwin', title: 'Sensible', due: () => s3Won('mx5'), steps: [
    s3Line('s3casey', 'Casey', 'You cleared it EVERY lap. Grandpa took a video. He forgot to press record, but he took it.'),
    s3Line('bill', 'Bill', 'Remember I said I sold that Elsinore?'), s3Line('bill', 'You', 'And got sensible.'),
    s3Line('s3elsinore', 'Bill', "I told your mother I sold it. I've been fixing it up behind the parts washer for fifty years."),
    s3Line('s3elsinore', 'Bill', "It's yours. Don't let her see you on it."),
    s3Card('s3elsinore', "Bill's 1973 Elsinore is yours. If both bike spots are full it waits at the garage until you make room.")], reward: () => { if (!CAREER.elsinore) CAREER.elsinore = 'due'; s3ElsinoreDue(); }}
);

// ---- The pictures
// A bike side on, from its own model: the same drawing as its card, loaded once as an image
const S3_BIKEPIC = {};
function s3BikePic(id, rider) {
  const k = id + (rider ? 'r' : '');
  if (!S3_BIKEPIC[k]) {
    const im = S3_BIKEPIC[k] = new Image();
    let s = sideSvg(rider ? CARS[id] : Object.assign({}, CARS[id], {noRider: true})); if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    s = s.replace('<svg', '<svg width="960" height="480"'); im.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(s);
  }
  return S3_BIKEPIC[k];
}
function s3QuarryScene(g, W, H, t) {
  const K = sceneKit(g, W, H), {u, cx, R, rr, circle, ell, poly} = K, gy = H * 0.66;
  const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#5f8fc8'); sky.addColorStop(1, '#e8dcc0'); R(0, 0, W, gy, sky);
  poly([[0, gy], [0, gy - 90 * u], [W * 0.2, gy - 130 * u], [W * 0.45, gy - 70 * u], [W * 0.7, gy - 120 * u], [W, gy - 80 * u], [W, gy]], '#6a7f5a');
  // the big double: two dirt humps, a rider crossing the gap every few seconds
  const lip = [cx + 60 * u, gy - 120 * u];
  poly([[cx - 260 * u, gy + 20 * u], [cx - 40 * u, gy - 60 * u], lip, [cx + 80 * u, gy + 20 * u]], '#8a5f3a'); poly([[cx + 330 * u, gy + 20 * u], [cx + 350 * u, gy - 118 * u], [cx + 560 * u, gy - 20 * u], [cx + 620 * u, gy + 20 * u]], '#8a5f3a');
  R(0, gy, W, H - gy, '#94683f'); for (let i = 0; i < 70; i++) ell((i * 211.3) % W, gy + 14 * u + ((i * 57.7) % (H - gy)), 10 * u, 3 * u, 0, i % 2 ? '#a87a4c' : '#7a5230');
  const q = (t % 3.4) / 1.5;
  if (q < 1) { const x = lip[0] + q * 330 * u, y = lip[1] - 30 * u - 190 * u * 4 * q * (1 - q) * 0.5, im = s3BikePic('kx250', true); if (im.complete && im.naturalWidth) { g.save(); g.translate(x, y); g.rotate((q - 0.4) * 0.5); g.drawImage(im, -190 * u, -110 * u, 380 * u, 190 * u); g.restore(); } }
  for (const [x, c] of [[cx + 52 * u, '#e8c21e'], [cx + 346 * u, '#ee6a12']]) { R(x, gy - 210 * u, 4 * u, 100 * u, '#e8e4da'); poly([[x + 4 * u, gy - 208 * u], [x + 54 * u, gy - 196 * u], [x + 4 * u, gy - 180 * u]], c); }
  // Casey: a green jersey, red hair in a tail, goggles pushed up, mud
  const x = cx - 260 * u, top = H * 0.19;
  poly([[x + 44 * u, top + 30 * u], [x + 92 * u, top + 50 * u + Math.sin(t * 2) * 4 * u], [x + 104 * u, top + 150 * u], [x + 80 * u, top + 160 * u], [x + 58 * u, top + 90 * u]], '#a8421e');
  s3Portrait(K, x, top, {coat: '#3fae2a', shirt: '#f0f0ea', skin: '#e8bc9a', skinD: '#c8966e', hair: '#a8421e', brow: -3});
  poly([[x - 118 * u, top + 300 * u], [x + 118 * u, top + 300 * u], [x + 118 * u, top + 352 * u], [x - 118 * u, top + 352 * u]], '#f0f0ea'); K.text('21', x, top + 326 * u, 46, '#161616');
  g.fillStyle = '#a8421e'; g.beginPath(); g.ellipse(x, top + 44 * u, 66 * u, 58 * u, 0, Math.PI, 0); g.fill(); poly([[x - 66 * u, top + 42 * u], [x - 52 * u, top + 42 * u], [x - 58 * u, top + 84 * u]], '#a8421e'); poly([[x + 66 * u, top + 42 * u], [x + 52 * u, top + 42 * u], [x + 58 * u, top + 84 * u]], '#a8421e');
  rr(x - 58 * u, top + 2 * u, 116 * u, 34 * u, 16 * u, '#161616'); rr(x - 48 * u, top + 8 * u, 96 * u, 22 * u, 10 * u, '#6aa8c8');
  for (const [a, b, r] of [[-34, 104, 4], [28, 112, 5], [40, 96, 3], [-18, 122, 3], [60, 230, 8], [-70, 260, 9], [30, 390, 11]]) circle(x + a * u, top + b * u, r * u, 'rgba(110,72,40,0.8)');
  s3Smile(K, g, x + 2 * u, top + 116 * u, 26, 22);
  circle(x + 125 * u, top + 438 * u, 25 * u, '#161616'); circle(x - 125 * u, top + 438 * u, 25 * u, '#161616');   // gloves
}
Object.assign(S3_SCENES, {
  s3casey: s3QuarryScene,
  s3mxcard(g, W, H, t) {
    const K = sceneKit(g, W, H), {u, cx, R} = K; R(0, 0, W, H, '#100f0e');
    const s = 34 * u, off = (t * 12 * u) % (s * 2); for (let i = -2; i < W / s + 2; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) R(i * s + off, H * 0.09 + j * s, s, s, 'rgba(242,238,228,0.10)');
    K.text('ON THE SIDE', cx, H * 0.27, 26, '#e8c84a', '"IBM Plex Mono", monospace', 500); K.text('TWO WHEELS', cx, H * 0.36, 78, '#f2eee4');
    const spot = g.createRadialGradient(cx, H * 0.66, 10 * u, cx, H * 0.66, 420 * u); spot.addColorStop(0, 'rgba(200,150,95,0.55)'); spot.addColorStop(1, 'rgba(200,150,95,0)'); R(0, H * 0.4, W, H * 0.6, spot);
    const im = s3BikePic('crf450', true); if (im.complete && im.naturalWidth) g.drawImage(im, cx - 330 * u, H * 0.42, 660 * u, 330 * u);
  },
  s3elsinore(g, W, H, t) {
    const K = sceneKit(g, W, H), {u, cx, R, poly} = K, gy = H * 0.72; s3GarageWall(K, g, W, H, gy);
    const spot = g.createRadialGradient(cx, H * 0.2, 10 * u, cx, gy, 520 * u); spot.addColorStop(0, 'rgba(255,238,195,0.6)'); spot.addColorStop(1, 'rgba(255,238,195,0)'); R(0, 0, W, H, spot);
    poly([[cx - 60 * u, H * 0.14], [cx + 60 * u, H * 0.14], [cx + 22 * u, H * 0.095], [cx - 22 * u, H * 0.095]], '#2f5a3a'); K.ell(cx, gy + 22 * u, 290 * u, 14 * u, 0, 'rgba(0,0,0,0.45)');
    const im = s3BikePic('elsinore'); if (im.complete && im.naturalWidth) g.drawImage(im, cx - 460 * u, gy + 52 * u - 460 * u * 0.94, 920 * u, 460 * u);
    K.text('1973 ELSINORE 250', cx, H * 0.2, 50, '#f2eee4'); K.text("Bill's", cx, H * 0.2 + 42 * u, 22, '#e8c84a', '"IBM Plex Mono", monospace', 500);
  }
});
