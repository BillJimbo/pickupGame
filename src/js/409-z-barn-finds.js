/* ---------- Story mode: barn finds ---------- */
// Seven good old cars stand forgotten in barns beside the county's back roads (2026-12-30). Someone tells you about one, in
// words, not with a pin; you go and look for the barn; you open the doors, pull the cover off, and talk to whoever owns it.
// The car is dead, so getting it home and running is everything the story had already: the trailer or Ray Lomax
// (409-trailer), finding the fault (409-nonrunners), and the repairs.
//
//   BF_FINDS     the finds: the car as it stands, the spot (as S3_PLACES has it), who tells you and when, the three hints,
//                the owner and the deal, the history on the card, and how the barn looks
//   CAREER.barns {id: {h: day you heard, lv: hints so far (1 to 3), ask: day of the last one, seen, open, off (the cover), told
//                (what the deal turned on), err (the errand: 1 said yes, 2 picked up), uid: your car, run: the day it ran}}. In the
//                story's own save; a save without it has simply found nothing yet. Each step is saved as it happens
//   car.find     the find's id; car.dirt: how dirty it is, as any car's (193): it comes with its years of dust (bfDust), until you wash it; car.promise: never for sale
//   'bf:' + id   its place as a "seller's" spot, so a bought car waits there for a tow like any other (S3_MEETS, DC_XY)
//
// The barns are pads (S3_PLACES, barn: id) and stand there from the start, in every kind of open world drive. Without the rumor
// the doors are chained. Each is a list of flat faces (bfMesh), baked on the graphics chip and painted in order on Classic; the
// doors, the cover and the dust move, so they are drawn each frame.
//
// Prices: set so that a find you restore pays about what the same work on a dead Marketplace car of that value does
// (70 to 75% of the car's price, by a run of 500 of those), with a little more for the search on the two cheap ones.
const BF_DUST = '#a39478', BF_DIM = 3.9, BF_NEW = 1;   // (BF_DIM: how lit a car in a barn is, as NIGHT_K; BF_NEW: whole days between two rumors)
const BF_FINDS = {
  galaxie: {car: {id: 'galaxie63', year: 1963, engine: 38, body: 48, rust: 34, miles: 61200, nr: 'pump'}, dust: 0.5,
    at: {ends: ['rally', 'circuit'], t: 0.676, side: -1}, xy: [1889, 5125], title: "Harlan's Ford", from: 'Bill', scene: 'bill',
    when: () => CAREER.story.vic && CAREER.day >= 3 && CAREER.cars.length > 0,
    tell: [['Bill', "You remember Harlan Pruitt? No, you wouldn't. He bought a Ford in 1963. Brand new. Big red thing, bucket seats."], ['You', 'What happened to it?'],
      ['Bill', "He put it in the barn the winter his knees went, and he shut the doors. That's the last anybody saw of it. Harlan's gone now. Edna still has the place, out past Pintail Lake."], ['You', 'Would she sell it?'],
      ['Bill', "Go and ask. There used to be a blue mailbox. She says the barn isn't locked, it only looks it."]],
    hints: ['Farm country, somewhere out past Pintail Lake. There used to be a blue mailbox by the lane.', "It's south of Pintail Lake, before you get to the old country circuit. The barn stands well back in the trees. Red once, Bill says.",
      "The road from the Rally Stage down past Pintail Lake to the country circuit. It's south of the lake, on the Willow Bend side."],
    owner: {name: 'Edna Pruitt', shirt: '#7a9ab8', pants: '#5a4a5a', skin: '#f0c8a0', hair: '#e8e4dc', tall: 1.58}, ask: 850,
    hello: ['"Oh, there it is. I had forgotten how red it was."', '"Harlan washed it every Sunday. I washed everything else."'],
    pitch: '"I don\'t want it to go for parts. Eight hundred and fifty, and you make it run. He\'d like that."', bye: '"It has waited since 1981, dear. It can wait until you\'re ready."', sold: '"Take me past the lake in it one day. Not fast."',
    story: ['Bought new in Willow Bend in 1963. Parked in the winter of 1981.', 'One owner. The church bulletin on the back seat is from the last Sunday it was out.'],
    ran: [['bill', 'Bill', "That's Harlan's. I'd know that horn anywhere."], ['bill', 'You', 'Edna wants a ride past the lake.'], ['billThink', 'Bill', '...', 1600], ['bill', 'Bill', "Then what are you standing here for?"]],
    look: {roof: 'gambrel', w: 10, d: 12, h: 3.5, rise: 3.9, wall: 'board', col: '#8a4035', trim: '#d2cbbb', top: '#7a7168', door: 'swing', dcol: '#7c372d', face: 0, cu: 5, mark: 'mailbox', trees: 30, pine: 0.15}},
  lc25: {car: {id: 'lc25', year: 1958, engine: 44, body: 42, rust: 40, miles: 88400, nr: 'starter'}, dust: 0.45,
    at: {ends: ['cedar', 'pass'], t: 0.47, side: -1}, xy: [2123, 1535], title: 'Box 212', from: 'Opal', scene: 's3opal',
    when: () => CAREER.story.opal && s3Podium('tr1'),
    tell: [['Opal', 'I was thinking about Box 212. Cyrus Beck. In 1958 he went to the coast for a tractor and came home with a little green truck from Japan.'], ['You', 'A Land Cruiser? In 1958?'],
      ['Opal', 'He met me at the mailbox in it every day for nineteen years. Then one day he walked.'], ['You', 'Is he still up there?'],
      ['Opal', 'He is eighty-eight and he does not answer the telephone. High up, in the big trees, off the Cedar Hollow road. Four mailboxes in a row. Tell him I sent you, dear.']],
    hints: ['Up in the big trees, off a road out of Cedar Hollow. Look for four mailboxes in a row.', 'Between Cedar Hollow and the Mountain Pass. The barn is small and gray, and its door faces along the road, not at it.',
      'The road from Cedar Hollow to the Mountain Pass, about halfway, on the north side.'],
    owner: {name: 'Cyrus Beck', shirt: '#8a5a3a', pants: '#3a4a5a', skin: '#e8b890', hair: '#e8e4dc', hat: '#6a5a3a', tall: 1.7}, ask: 4800, want: {ask: 3000, at: 'mstand', item: 'a crate of peaches', place: 'the Mendes Farm Stand, north of the Beltway'},
    hello: ['"Opal sent you? Then you may as well see it."', '"The man at the dock laughed at me. He isn\'t laughing now. He\'s dead."'],
    pitch: '"Forty-eight hundred. Or bring me a crate of peaches from Carla Mendes\'s stand. I have not had a decent peach since I stopped driving. Do that and it\'s three thousand."', bye: '"I\'m not going anywhere. Neither is that."', got: '"Now THAT is a peach. Three thousand, and we shake on it."', sold: '"Keep it muddy. It gets sad when it\'s clean."',
    story: ['One of the first Land Cruisers in the country, off the boat in 1958.', 'It carried hay, firewood, two calves and, once, a piano. It stopped the day the starter burned out.'],
    ran: [['s3opal', 'Opal', 'I heard it before I saw it. Tappets like a sewing machine.'], ['s3opal', 'You', 'Cyrus says to keep it muddy.'], ['s3opal', 'Opal', 'Then I shall expect to see you on Route 9.']],
    look: {roof: 'gable', w: 8.6, d: 9.6, h: 3, rise: 2.7, wall: 'board', col: '#8b867b', trim: '#6e695f', top: '#5f684c', door: 'slide', dcol: '#7d776b', face: 1, cu: -6, mark: 'boxes', trees: 34, pine: 0.9, high: 6}},
  gn87: {car: {id: 'gn87', year: 1987, engine: 88, body: 84, rust: 6, miles: 6100, nr: 'battery'}, dust: 0.62,
    at: {ends: ['strip', 'short'], t: 0.441, side: 1}, xy: [10748, 5797], title: 'The black Buick', from: 'Ray', scene: 'bfRay',
    when: () => CAREER.story.wheels && s3Podium('rk2'),
    tell: [['Ray', "It's Ray Lomax. You're the kid with the storage unit? I've got one for you, and I don't want anything for it. Much."], ['You', "I'm listening."],
      ['Ray', "1987. I hauled a black Buick with a turbo on it out to a steel shed, at night, in the rain. The fella was getting divorced and he didn't want it on the list. Six thousand miles on it!"], ['You', 'And then?'],
      ['Ray', "And then she got the shed. Donna Kessler. I don't think she's ever looked inside. Out on the plains east of town, by an old gas pump. That's all I remember. It was raining."]],
    hints: ['A steel shed on the plains, far to the east. There is an old gas pump by the road.', "Out where they race: between the drag strip and the Motorsport Park. Low, gray, with a roll-up door.",
      'The road from the drag strip south to the Motorsport Park, about halfway, on the west side.'],
    owner: {name: 'Donna Kessler', shirt: '#b03a5a', pants: '#1b1b1b', skin: '#f0c8a0', hair: '#c8a060', tall: 1.66}, ask: 2600,
    hello: ['"Thirty-nine years. THAT\'S where it went?"', '"He told the judge it was stolen. He cried. I felt bad for him!"'],
    pitch: '"Twenty-six hundred. That\'s what my lawyer cost me. You take it, you drive it past his house, and you rev it."', bye: '"Take your time. I\'ve got a phone call to make first."', sold: '"14 Birch Street. He\'s home by six."',
    story: ['A Grand National with 6,100 miles on it, hidden from a divorce in 1987.', 'Plastic still on the sun visors. All it ever needed was a battery, and somebody to look.'],
    ran: [['bfRay', 'Ray', "I hear the Buick's out. So is he, by the way. On his lawn, in a bathrobe. Donna sent me a picture."], ['bfRay', 'You', 'I only revved it twice.']],
    look: {roof: 'gable', w: 9.4, d: 11.5, h: 3.5, rise: 1.3, wall: 'steel', col: '#a3aaab', trim: '#6f777a', top: '#8e9698', door: 'roll', dcol: '#8a4a34', face: -1, cu: 6, mark: 'pump', trees: 13, pine: 0.05}},
  gtv: {car: {id: 'gtv1750', year: 1969, engine: 40, body: 44, rust: 42, miles: 71800, nr: 'trans'}, dust: 0.48,
    at: {ends: ['ring', 'forest'], t: 0.209, side: 1}, xy: [5571, 3993], title: "Grandma's little Fiat", from: 'June', scene: 'bfJune',
    when: () => s3Won('rk3'),
    tell: [['June', 'Hi! It\'s June Park. I have a homework question for you. One of my fourth graders drew "my grandma\'s car, asleep in the barn."'], ['You', 'Cute.'],
      ['June', "It's orange. Two doors. She says Grandma calls it the little Fiat. But she drew the badge, and she's a careful kid. It's a snake. Eating a person."], ['You', '...That is not a Fiat.'],
      ['June', "No, it isn't, is it? North of Maple Grove, she says, with a white gate and no fence. Show your work."]],
    hints: ['North of Maple Grove. A white gate that stands by itself, with no fence.', "Past the Fairground turn and not as far as Kestrel Ridge. You could walk to Carla Mendes's farm stand from there.",
      'The road north from the Beltway to the Forest Stage. A little way past the Mendes Farm Stand, on the east side.'],
    owner: {name: 'Lorraine Finch', shirt: '#6a8a5a', pants: '#c8b89a', skin: '#e8b890', hair: '#b8b0a4', tall: 1.62}, ask: 4000, truth: 9000,
    hello: ['"Milt\'s little Fiat! Look at it. He was going to fix it when he retired."', '"My granddaughter says it has a snake on it. She has a wonderful imagination."'],
    pitch: '"Milt always said four thousand would be fair for it. It\'s only a Fiat."', pitch2: '"An Alfa Romeo. Well! And you told me, when you didn\'t have to. Milt\'s friend offered him nine thousand once, and he was insulted. I won\'t be. Nine, and I\'ll be glad it\'s you."',
    bye: '"There\'s no hurry. Mind the wasps."', sold: '"I\'ll tell the little one it woke up."',
    story: ['An Alfa Romeo 1750 GTV, brought home from Milan by an engineer in 1969.', 'The gearbox went in 1977. The spare parts are still in the trunk, in Italian newspapers.'],
    ran: b => b.quiet ? [['bfJune', 'June', "Lorraine found out what it was. It was in one of the newspapers. She isn't angry. She just said Milt would have told her."], ['bfJune', 'You', '...'], ['bfJune', 'June', "That one's not on the test. But I'd think about it."]]
      : [['bfJune', 'June', 'You told her what it was. Before you paid for it.'], ['bfJune', 'You', 'Well, yeah.'], ['bfJune', 'June', 'Gold star. A real one. I am putting it on the fridge at school.']],
    look: {roof: 'gable', w: 9, d: 10.6, h: 3.2, rise: 2.8, wall: 'stone', col: '#cfcabc', trim: '#e6e1d3', top: '#8a5140', door: 'swing', dcol: '#4a6650', face: 0, cu: -6, mark: 'gate', trees: 26, pine: 0.25}},
  quattro: {car: {id: 'quattro83', year: 1983, engine: 20, body: 38, rust: 18, miles: 34900, nr: 'engine'}, dust: 0.55,
    at: {ends: ['frost', 'forest'], t: 0.387, side: -1}, xy: [4858, 1321], title: 'Two hundred meters', from: 'Rosa', scene: 's3rosa',
    when: () => s3Podium('ds2'),
    tell: [['Rosa', 'You want to know why I drive all-wheel drive? Ingrid Vale. She read the notes and her brother drove. A white Audi, 1983. I was a kid, on my papá\'s shoulders, and it came through the trees like a building falling over.'], ['You', 'Did they win?'],
      ['Rosa', 'The engine let go two hundred meters from the end. They pushed it. They pushed it over the line! Fourth. And it never ran again.'], ['You', 'Where is it now?'],
      ['Rosa', 'She keeps it. Up in the snow country, in a log barn. Look for the skis. She doesn\'t like visitors, but she likes people who go sideways.']],
    hints: ['A log barn in the high woods, up toward the snow. Look for a pair of skis crossed on a post.', 'Between Frostbite Ridge and the Forest Stage. A steep dark roof, so the snow slides off it.',
      'The road from Frostbite Ridge down to the Forest Stage, nearer the ridge, on the east side.'],
    owner: {name: 'Ingrid Vale', shirt: '#c4302b', pants: '#2a2f38', skin: '#f0c8a0', hair: '#d8d2c4', tall: 1.78}, ask: 9500,
    hello: ['"Rosa talks too much. But she sent me somebody with mud on their boots."', '"Left five, tightens, don\'t cut. I still read it in my sleep."'],
    pitch: '"Nine and a half thousand. It needs an engine, and I will not pretend it doesn\'t. One condition: no museum. It was built to be dirty."', bye: '"Good. Think. Nobody ever crashed from thinking."', sold: '"Two hundred meters. That is all it owes you."',
    story: ['A works-prepared Quattro, 1983. It led the Forest Stage until the last corner but one.', 'Its engine broke 200 meters from the finish. The crew pushed it over the line, fourth.'],
    ran: [['s3rosa', 'Rosa', "It RUNS? I'm not crying. It's dust. It's a gravel truck."], ['s3rosa', 'You', 'Ingrid asked if I had taken it over the line yet.'], ['s3rosa', 'Rosa', 'Then go! Forest Stage, last corner but one. Two hundred meters. This time you drive it.']],
    look: {roof: 'gable', w: 9.2, d: 11, h: 3, rise: 4.2, wall: 'log', col: '#755338', trim: '#4e3826', top: '#42474d', door: 'swing', dcol: '#5d422c', face: 1, cu: -6, mark: 'skis', trees: 34, pine: 0.85}},
  charger: {car: {id: 'charger69', year: 1969, engine: 42, body: 50, rust: 30, miles: 97300, nr: 'trans'}, dust: 0.5,
    at: {ends: ['coyote', 'trail'], t: 0.446, side: 1}, xy: [4802, 8086], title: 'The one that got away', from: 'Hank', scene: 'bfHank',
    when: () => s3Won('ds3'),
    tell: [['Hank', 'Boggs here. Retired. You didn\'t hear this from me.'], ['You', "You're calling me, Hank."],
      ['Hank', "July of 1979. Green Charger, no lights, a hundred and thirty across the southern flats with me behind it. It went over a rise. I went over the same rise. No Charger. Thirty-one years I wore that badge and I lost ONE car."], ['You', 'You want me to arrest it?'],
      ['Hank', "I want to know where it WENT, son. It's out there under a roof. Has to be. There was an old yellow school bus sitting by the road right where I lost it. That's all I ever had."]],
    hints: ['Out on the southern flats, where Hank lost it in 1979. An old yellow school bus sits by the road there.', "It's north of Red Mesa. A long low barn with a rusty tin roof, all one slope.",
      'The long road from Coyote Hills to Boulder Canyon, a little under halfway, on the south side.'],
    owner: {name: 'Junior Cobb', shirt: '#4a5a3a', pants: '#2a3550', skin: '#d9a77a', hair: '#c8c4ba', hat: '#8a3a2a', tall: 1.82}, ask: 26000, want: {ask: 18000, at: 'mbody', item: "Hank's signed statement", place: "Dugan's Body Shop, on the road north from Willow Bend"},
    hello: ['"Hank Boggs sent you? Is he still sore?"', '"I turned in, I shut the doors and I sat right there with my hand on the hood until he quit driving by."'],
    pitch: '"Twenty-six thousand. OR: Hank writes it down that I outran him, fair and square, and signs it. He gets his cruiser fixed at Dugan\'s, and he\'ll leave it there for you. For that, eighteen."', bye: '"She\'s not going anywhere. That was the whole idea."', got: '"\'Fair and square. H. Boggs.\' Ha! I\'m having this framed. Eighteen thousand, and she\'s yours."', sold: '"Turn the lights off over the rise. You\'ll see."',
    story: ['An R/T that ran from the county once a week, and was never caught.', 'Its transmission gave out in this barn on July 14, 1979, thirty seconds after the doors shut.'],
    ran: [['bfHank', 'Hank', 'So THAT is where it went. A BARN. I drove past that bus every day for a week!'], ['bfHank', 'You', 'You can sit in it, if you want.'], ['bfHank', 'Hank', '...Can I run the plate first? For the paperwork.']],
    look: {roof: 'shed', w: 10, d: 11.5, h: 3.3, rise: 1.7, wall: 'board', col: '#a08b6c', trim: '#7d6a50', top: '#94593a', door: 'slide', dcol: '#8c7658', face: 0, cu: 7, mark: 'bus', trees: 12, pine: 0.3}},
  cuda: {car: {id: 'cuda70', year: 1970, engine: 62, body: 66, rust: 14, miles: 9200, nr: 'pump'}, dust: 0.58,
    at: {ends: ['airfield', 'notch'], t: 0.634, side: -1}, xy: [8289, 3828], title: "Teddy's car", from: 'Dex', scene: 'dex',
    when: () => CAREER.cupWon,
    tell: [['Dex', "This isn't a race thing. Can I... My dad had a brother. Teddy. Nobody talks about him."], ['You', 'Okay.'],
      ['Dex', "He bought a car in 1970, the fastest thing they made. He had it one summer. Then he got his draft letter, and he put it in a barn and asked Dad to keep it for him. He didn't come back."], ['You', "I'm sorry, Dex."],
      ['Dex', "Dad pays somebody to mow the lane. He's never opened the doors. I asked him where it was and he left the room. It's up in the woods by Old Notch Road, there's a stone wall. I think somebody should turn the key. I think it should be you."]],
    hints: ['In the hardwoods up by Old Notch Road, the ones that go gold in Fallinter. Behind an old stone wall. Somebody still mows the lane.', 'On the way up to Old Notch Road. A big dark barn on stone footings.',
      'The road from the airfield up to Old Notch Road, a little past halfway. It is on your left as you climb.'],
    owner: {name: 'Vic Dexter', shirt: '#d8ccb0', pants: '#d8ccb0', skin: '#d89a6c', hair: '#cfd0d2', tall: 1.8}, ask: 4400, keep: true,
    hello: ['"I was wondering which of you two it would be."', '"It\'s smaller than I remember."'],
    pitch: '"Teddy paid forty-four hundred for it, new. He counted it out on my father\'s desk. That\'s the price. And you don\'t sell it. Not to me, not to anybody, not ever. You drive it. That\'s the other price."', bye: '"I\'ve waited fifty-six years. I\'ll wait."', sold: '"...Go on. Before I change my mind."',
    story: ["Theodore Dexter's 'Cuda, bought new in May of 1970. A Hemi and a four-speed.", 'He drove it for one summer, 9,200 miles, and left it here in September.'],
    ran: [['dex', 'Dex', 'Dad heard it go by the showroom. He came outside. He never comes outside.'], ['dex', 'You', 'What did he say?'], ['dex', 'Dex', "Nothing. He just stood there till he couldn't hear it anymore. Then he told me about Teddy. All of it. It took all night."], ['dex', 'Dex', 'So. Thanks.']],
    look: {roof: 'gambrel', w: 10.4, d: 12, h: 3.6, rise: 3.8, wall: 'stone', col: '#64382d', trim: '#40332c', top: '#50545a', door: 'slide', dcol: '#54291f', face: 0, cu: -6, mark: 'wall', trees: 36, pine: 0.06, peak: true}}
};
const BF_IDS = Object.keys(BF_FINDS);
const bfOf = id => (CAREER && CAREER.barns && CAREER.barns[id]) || null;   // (null: not heard of)
const bfName = F => { const r = rosterOf(F.car); return `${F.car.year} ${r.name}`; };
const bfFirst = F => F.owner.name.split(' ')[0];
const bfSay = (F, t) => log(`${bfFirst(F)}: ${t}`);
// The car as a listing, the way s3AddCar and the condition bars want it
// Its coat of dust, as a car's dirt is saved (193): d how much, k the color, o all of it settled over the years
const bfDust = share => ({d: Math.round(clamp(62 + 65 * share, 0, 100)), k: BF_DUST.slice(1), o: 100});
const bfOldDust = c => { if (c.dust && !c.dirt) c.dirt = bfDust(c.dust); delete c.dust; };   // (saves from before 2026-12-31 kept the dust as a paler paint: s3GarLoad)
const bfList = F => Object.assign({oil: 5, tread: 8, fuelPct: 0, paint: null, wear: 4000 + F.xy[0]}, F.car, {nr: {k: F.car.nr, s: 4}});
// A bought find stands at a "seller's" place. Not listed with the others, so no Marketplace ad is ever put in a barn
for (const id of BF_IDS) {
  const F = BF_FINDS[id], own = F.owner.name.split(' ').pop();
  Object.defineProperty(S3_MEETS, 'bf:' + id, {value: {at: `the ${own} barn`, barn: id}, enumerable: false});
  DC_XY['bf:' + id] = F.xy;
  const side = F.look.face !== 0;
  S3_PLACES.push(Object.assign({id: 'bf:' + id, name: 'An old barn', w: side ? 46 : 36, d: 62, meet: true, barn: id, lot: [], build: bfSolids}, F.at));
}
const BF = {act: null, puffs: [], card: null, W: null, near: null, t: 0, told: {}, who: {}};

// ---- Where things are. A barn has a frame of its own: a across the doors, b into the barn from them, the doors' middle on the
// ground its origin. face: which way they look on the pad (0 at the road, 1 and -1 along it)
function bfFrame(P) {
  if (P.bf) return P.bf;
  const L = BF_FINDS[P.barn].look, f = L.face, vd = P.v0 + (f ? 41 : 44 - L.d * 0.1), ud = f ? L.cu + f * 1 : L.cu;
  const [x, y] = s3World(P, ud, vd), U = [P.hx, P.hy], V = [-P.hy, P.hx], neg = q => [-q[0], -q[1]];
  const A = f === 0 ? U : f === 1 ? V : neg(V), B = f === 0 ? V : f === 1 ? neg(U) : U;
  return (P.bf = {x, y, A, B, ud, vd, f, L, dw: L.door === 'roll' ? 4.4 : 4.6, dh: Math.min(3.2, L.h - 0.15), h: Math.atan2(-B[1], -B[0]), z: null,
    pt: (a, b) => [x + A[0] * a + B[0] * b, y + A[1] * a + B[1] * b], uv: (a, b) => f === 0 ? [ud + a, vd + b] : f === 1 ? [ud - b, vd + a] : [ud + b, vd - a]});
}
const bfPad = id => (s3PadsOf() || []).find(P => P.barn === id) || null;
const bfBase = P => { const G = bfFrame(P); if (G.z === null) { const p = G.pt(0, G.L.d / 2); G.z = elev(p[0], p[1]); } return G.z; };
// A point in the barn's frame
const bfLocal = (P, x, y) => { const G = bfFrame(P), dx = x - G.x, dy = y - G.y; return [dx * G.A[0] + dy * G.A[1], dx * G.B[0] + dy * G.B[1]]; };
// Where its car stands: in the middle, nose to the doors (s3MeetPlace and the drawing)
function bfPlace(id, f) {
  const P = bfPad(id); if (!P) return null;
  const G = bfFrame(P), len = f.u1 - f.u0, b = Math.max(1.5, (G.L.d - 1.9 - len) / 2) + f.u1, p = G.pt(0, b);
  return {x: p[0], y: p[1], h: G.h};
}
const bfOpen = id => { const b = SM3.on && bfOf(id); return !!(b && b.open); };
// The lane from the road to the doors, as a line in the pad's frame, and the ground in front of them
function bfLane(P) {
  if (P.lane) return P.lane;
  const G = bfFrame(P), out = 12;
  P.lane = G.f === 0 ? [[G.ud * 0.2, P.v0 - 1], [G.ud * 0.25, P.v0 + 12], [G.ud, P.v0 + 27], [G.ud, G.vd]] : [[G.ud + G.f * out, P.v0 - 1], [G.ud + G.f * (out + 1.5), P.v0 + 16], [G.ud + G.f * out, G.vd + 9]];
  return P.lane;
}
function bfLaneD(P, u, v) {
  const L = bfLane(P); let d = 1e9;
  for (let i = 1; i < L.length; i++) { const [ax, ay] = L[i - 1], ex = L[i][0] - ax, ey = L[i][1] - ay, t = clamp(((u - ax) * ex + (v - ay) * ey) / (ex * ex + ey * ey), 0, 1); d = Math.min(d, Math.hypot(ax + ex * t - u, ay + ey * t - v)); }
  return d;
}
const bfPadLocal = (P, u, v) => { const G = bfFrame(P), du = u - G.ud, dv = v - G.vd; return G.f === 0 ? [du, dv] : G.f === 1 ? [dv, -du] : [-dv, du]; };
// The ground on a barn's pad: two dirt ruts up the lane, worn earth by the doors, a dark floor inside, grass between (0: the land's own)
function bfSurface(P, u, v) {
  const G = bfFrame(P), [a, b] = bfPadLocal(P, u, v), d = bfLaneD(P, u, v);
  if (Math.abs(a) < G.L.w / 2 + 0.7 && b > -0.1 && b < G.L.d + 0.7) return 7;   // (a little past the walls, so no grass shows inside)
  if (b <= 0 && b > -11 && Math.abs(a) < 3.1 + 0.6 * Math.sin(b * 1.3 + G.ud) - (b < -7 ? (-7 - b) * 0.6 : 0)) return 6;
  if (d > 0.42 && d < 1.45 || d < 2.4 && v < P.v0 + 4) return 6;
  return 0;
}
// Solid: the walls, the closed doors, the back shelf and what stands by the road. (blds is asked for on every step, so the two
// lists, shut and open, are made once)
function bfSolids(P) {
  const G = bfFrame(P), w = G.L.w / 2, d = G.L.d, q = G.dw / 2, t = 0.16, box = (a0, a1, b0, b1, h) => { const c = [G.uv(a0, b0), G.uv(a1, b1)], u = [c[0][0], c[1][0]].sort((x, y) => x - y), v = [c[0][1], c[1][1]].sort((x, y) => x - y); return [u[0], u[1], v[0], v[1], h, '#555555', '#555555', 'barn']; };
  const open = [box(-w, -q, -t, t, 3), box(q, w, -t, t, 3), box(-w - t, -w + t, 0, d, 3), box(w - t, w + t, 0, d, 3), box(-w, w, d - t, d + t, 3), box(-w, w, d - 0.75, d, 1)];
  const L = bfLane(P)[0], M = G.L.mark;
  if (M === 'bus') open.push([L[0] - 15.6, L[0] - 6, P.v0 + 3.4, P.v0 + 5.8, 3, '#c8a030', '#c8a030', 'barn']);
  if (M === 'pump') open.push([L[0] + 5.6, L[0] + 6.3, P.v0 + 2.6, P.v0 + 3.2, 2, '#b04030', '#b04030', 'barn']);
  if (M === 'wall') for (const [a, b] of [[-P.w / 2, L[0] - 3.4], [L[0] + 3.4, P.w / 2]]) open.push([a, b, P.v0 + 2.6, P.v0 + 3.2, 1, '#888888', '#888888', 'barn']);
  const shut = open.concat([box(-q, q, -t, t, 3)]);
  Object.defineProperty(P, 'blds', {get: () => bfOpen(P.barn) ? open : shut, set() {}, enumerable: true, configurable: true});
  return shut;
}
// The trees on a barn's pad: the world's own that stand clear of it (its woods are laid out as if no barn were there, so not one
// tree elsewhere moved), and enough more to hide it from the road. In front of the doors is room to turn a truck and trailer
function bfTrees(list) {
  const PS = (s3PadsOf() || []).filter(P => P.barn); if (!PS.length) return list;
  const clear = (P, u, v, r) => { const [a, b] = bfPadLocal(P, u, v), G = bfFrame(P), L = bfLane(P)[0]; return bfLaneD(P, u, v) > 3.4 + r * 0.6 && !(Math.abs(a) < G.L.w / 2 + 1.6 + r && b > -1 - r && b < G.L.d + 1.4 + r) && !(Math.abs(a) < 9.5 + r * 0.5 && b <= 0 && b > -21) && !(v < P.v0 + 8 && Math.abs(u - L[0]) < 17); };
  const out = list.filter(t => { for (const P of PS) { if (t.cx < P.bb[0] - 6 || t.cx > P.bb[2] + 6 || t.cy < P.bb[1] - 6 || t.cy > P.bb[3] + 6) continue; const q = s3Local(P, t.cx, t.cy), u = q.u, v = q.v; if (Math.abs(u) < P.w / 2 + 3 && v > P.v0 - 2 && v < P.v1 + 3 && !clear(P, u, v, t.r)) return false; } return true; });
  for (const P of PS) {
    const L = BF_FINDS[P.barn].look, rnd = seeded(P.link * 977 + Math.round(P.t * 1000)), own = [];
    for (let k = 0, n = 0; k < 900 && n < L.trees; k++) {
      const u = (rnd() - 0.5) * (P.w + 14), v = P.v0 + 6 + Math.pow(rnd(), 1.25) * (P.d + 4), pine = rnd() < L.pine, [x, y] = s3World(P, u, v);
      const t = makeTree(x, y, pine, rnd, {h: (pine ? 10 + rnd() * 7 : 6.5 + rnd() * 5) + (L.high || 0), peak: L.peak});
      if (!clear(P, u, v, t.r) || own.some(q => Math.hypot(q.cx - x, q.cy - y) < 2.9) || nearLink(x, y, 5) || s3VenueNear(x, y, 7)) continue;
      own.push(t); n++;
    }
    out.push(...own);
  }
  return out;
}

// ---- The barn, as flat faces: {p: corners in the world, c: [r, g, b], n: which way it looks, l: 0 inside, 1 a thing inside, 2 outside}
const BF_SUN = [SUN_V[0], SUN_V[1]];
const bfLit = (c, k) => { const q = glsCol(c); return [clamp(q[0] * k, 0, 255) | 0, clamp(q[1] * k, 0, 255) | 0, clamp(q[2] * k, 0, 255) | 0]; };
// A maker of faces in a frame: pt(a, b) to the world, A and B its axes, z its height
function bfMaker(out, G, z) {
  const face = (l, pts, n, col, k = 1) => {
    const nx = G.A[0] * n[0] + G.B[0] * n[1], ny = G.A[1] * n[0] + G.B[1] * n[1], lit = l === 2 ? 0.7 + 0.32 * Math.max(0, nx * BF_SUN[0] + ny * BF_SUN[1]) + 0.3 * Math.max(0, n[2]) : 0.62 + 0.18 * Math.max(0, n[2]);
    out.push({p: pts.map(([a, b, h]) => { const q = G.pt(a, b); return [q[0], q[1], z + h]; }), c: bfLit(col, lit * k), n: [nx, ny, n[2]], l});
  };
  const box = (l, a0, a1, b0, b1, z0, z1, col, top = col, under = false) => {
    face(l, [[a0, b0, z0], [a1, b0, z0], [a1, b0, z1], [a0, b0, z1]], [0, -1, 0], col); face(l, [[a0, b1, z0], [a1, b1, z0], [a1, b1, z1], [a0, b1, z1]], [0, 1, 0], col);
    face(l, [[a0, b0, z0], [a0, b1, z0], [a0, b1, z1], [a0, b0, z1]], [-1, 0, 0], col); face(l, [[a1, b0, z0], [a1, b1, z0], [a1, b1, z1], [a1, b0, z1]], [1, 0, 0], col);
    face(l, [[a0, b0, z1], [a1, b0, z1], [a1, b1, z1], [a0, b1, z1]], [0, 0, 1], top); if (under) face(l, [[a0, b0, z0], [a1, b0, z0], [a1, b1, z0], [a0, b1, z0]], [0, 0, -1], col);
  };
  return {face, box};
}
// The roof's outline across the barn: [a, height] from one eave to the other
function bfRoof(L) {
  const w = L.w / 2, h = L.h, r = L.rise;
  return L.roof === 'gambrel' ? [[-w, h], [-w * 0.62, h + r * 0.62], [0, h + r], [w * 0.62, h + r * 0.62], [w, h]] : L.roof === 'shed' ? [[-w, h], [w, h + r]] : [[-w, h], [0, h + r], [w, h]];
}
const bfRoofZ = (R, a) => { for (let i = 1; i < R.length; i++) if (a <= R[i][0] + 1e-6) { const t = (a - R[i - 1][0]) / (R[i][0] - R[i - 1][0]); return R[i - 1][1] + (R[i][1] - R[i - 1][1]) * t; } return R[R.length - 1][1]; };
function bfMesh(P) {
  if (P.mesh) return P.mesh;
  const G = bfFrame(P), L = G.L, z = bfBase(P), out = [], M = bfMaker(out, G, z), rnd = seeded(P.link * 71 + 5), w = L.w / 2, d = L.d, q = G.dw / 2, R = bfRoof(L), inner = '#5d4c3a', C = c => glsCol(c), mixc = (a, b, t) => { const x = C(a), y = C(b); return [0, 1, 2].map(i => x[i] + (y[i] - x[i]) * t); };
  // a wall: strips along s, from the ground to top(s), with the doorway left out. at(s, o): the point, o out from the wall
  const wall = (at, n, s0, s1, top, keys, door) => {
    const st = L.wall, step = st === 'steel' ? 0.42 : 0.46, cut = (z0, z1fn, l, step, col, o) => {
      const S = keys.filter(k => k > s0 && k < s1).concat([s0, s1]); for (let s = s0 + step; s < s1 - 0.1; s += step) if (!S.some(k => Math.abs(k - s) < 0.12)) S.push(s); S.sort((a, b) => a - b);
      for (let i = 1; i < S.length; i++) {
        const a = S[i - 1], b = S[i], m = (a + b) / 2, lo = door && m > -q && m < q ? Math.max(z0, G.dh) : z0, ta = z1fn(a), tb = z1fn(b); if (Math.max(ta, tb) <= lo + 0.02) continue;
        const A = at(a, o), B = at(b, o); M.face(l, [[...A, lo], [...B, lo], [...B, Math.max(lo, tb)], [...A, Math.max(lo, ta)]], n, col(i, m), 1);
      }
    };
    cut(-0.6, s => top(s) + 0.05, 0, 1.25, () => mixc(inner, '#3a3026', rnd() * 0.5), -0.08);   // the inside
    if (st !== 'steel') for (let s = s0 + 0.5 + rnd(); s < s1 - 0.4; s += 0.7 + rnd() * 1.3) if (!door || Math.abs(s) > q + 0.3) { const lo = st === 'stone' ? 1.4 : 0.3 + rnd() * 0.8, hi = Math.min(top(s) - 0.4, lo + 1 + rnd() * 2.4), A = at(s, -0.1), B = at(s + 0.012 + rnd() * 0.016, -0.1); if (hi > lo) M.face(0, [[...A, lo], [...B, lo], [...B, hi], [...A, hi]], n, '#fff6dc', 1.7); }   // (daylight between the boards)
    const plank = i => mixc(L.col, rnd() < 0.18 ? '#8d8578' : rnd() < 0.5 ? '#ffffff' : '#000000', rnd() < 0.1 ? 0.3 : rnd() * 0.09), steel = i => mixc(L.col, i % 2 ? '#ffffff' : '#000000', 0.08 + rnd() * 0.04);
    const low = st === 'log' ? L.h : st === 'stone' ? 1.25 : -0.6;
    if (st === 'log') for (let r = 0, h = -0.3; h < L.h - 0.05; r++, h += 0.34) {
      const parts = door ? h + 0.17 < G.dh ? [[s0, -q], [q, s1]] : [[s0, s1]] : [[s0, s1]], c = mixc(L.col, r % 2 ? '#2a1c10' : '#c8a070', 0.1 + rnd() * 0.12);
      for (const [a, b] of parts) { const A = at(a, 0.02), B = at(b, 0.02), A1 = at(a, 0.1), B1 = at(b, 0.1); M.face(2, [[...A, h], [...B, h], [...B1, h + 0.17], [...A1, h + 0.17]], [n[0], n[1], -0.35], c, 0.8); M.face(2, [[...A1, h + 0.17], [...B1, h + 0.17], [...B, h + 0.34], [...A, h + 0.34]], [n[0], n[1], 0.35], c); }
    }
    if (st === 'stone') for (let r = 0, h = -0.4; h < 1.24; r++, h += 0.33) for (let s = s0 - (r % 2) * 0.35; s < s1; s += 0.72) {
      const a = Math.max(s0, s), b = Math.min(s1, s + 0.72); if (b - a < 0.05) continue; let a1 = a, b1 = b;
      if (door) { if (a >= -q && b <= q) continue; if (a < -q && b > -q) b1 = -q; if (a < q && b > q) a1 = q; }
      const g = 104 + rnd() * 44, A = at(a1, 0.05), B = at(b1, 0.05); M.face(2, [[...A, h], [...B, h], [...B, h + 0.33], [...A, h + 0.33]], n, [g, g * 0.97, g * 0.9]);
    }
    cut(low, top, 2, step, st === 'steel' ? steel : plank, 0);
    if (st === 'steel') for (let s = s0 + 0.6; s < s1 - 0.4; s += 0.9 + rnd() * 1.4) if (!(door && Math.abs(s) < q + 0.3)) { const h = 0.3 + rnd() * 0.8, A = at(s, 0.02), B = at(s + 0.3 + rnd() * 0.3, 0.02); M.face(2, [[...A, -0.5], [...B, -0.5], [...B, h], [...A, h * 0.7]], n, [122, 74, 48]); }   // (rust, up from the ground)
  };
  const keys = R.map(p => p[0]).concat([-q, q]), rz = a => bfRoofZ(R, a);
  wall((s, o) => [s, -o], [0, -1, 0], -w, w, rz, keys, true); wall((s, o) => [s, d + o], [0, 1, 0], -w, w, rz, keys, false);
  wall((s, o) => [-w - o, s], [-1, 0, 0], 0, d, () => rz(-w), [], false); wall((s, o) => [w + o, s], [1, 0, 0], 0, d, () => rz(w), [], false);
  // the inner walls look in, not out (their normals are for Classic, which leaves out what faces away)
  for (const f of out) if (f.l === 0) f.n = f.n.map(v => -v);
  // the roof, in patches, some rusted or mossy, a little past the walls all round; its underside dark
  const ov = 0.45, N = 6;
  for (let i = 1; i < R.length; i++) {
    let [a0, h0] = R[i - 1], [a1, h1] = R[i]; const s = (h1 - h0) / (a1 - a0); if (i === 1) { a0 -= ov; h0 -= ov * s; } if (i === R.length - 1) { a1 += ov; h1 += ov * s; }
    const l = Math.hypot(a1 - a0, h1 - h0), n = [-(h1 - h0) / l, 0, (a1 - a0) / l], rust = L.wall === 'steel' || L.roof === 'shed';
    for (let k = 0; k < N; k++) {
      const b0 = -ov + (d + 2 * ov) * k / N, b1 = -ov + (d + 2 * ov) * (k + 1) / N, m = rust ? 3 : 2;
      for (let j = 0; j < m; j++) { const t0 = j / m, t1 = (j + 1) / m, p = t => [a0 + (a1 - a0) * t, h0 + (h1 - h0) * t + 0.1]; const [x0, y0] = p(t0), [x1, y1] = p(t1); M.face(2, [[x0, b0, y0], [x1, b0, y1], [x1, b1, y1], [x0, b1, y0]], n, mixc(L.top, rnd() < 0.3 ? (rust ? '#7a4a2e' : '#50583c') : rnd() < 0.5 ? '#ffffff' : '#000000', rnd() < 0.25 ? 0.24 : 0.05 * rnd())); }
    }
    M.face(0, [[a0, -ov, h0], [a1, -ov, h1], [a1, d + ov, h1], [a0, d + ov, h0]], n.map(v => -v), '#33291f');
    for (const [b, s2] of [[-ov - 0.02, -1], [d + ov + 0.02, 1]]) M.face(2, [[a0, b, h0 - 0.14], [a1, b, h1 - 0.14], [a1, b, h1 + 0.12], [a0, b, h0 + 0.12]], [0, s2, 0], L.trim);
  }
  // a door frame, corner posts, and over the doors a hay door or a vent
  const T = (a0, a1, z0, z1, col, o = 0.09) => { M.face(2, [[a0, -o, z0], [a1, -o, z0], [a1, -o, z1], [a0, -o, z1]], [0, -1, 0], col); };
  T(-q - 0.2, -q, -0.5, G.dh + 0.18, L.trim); T(q, q + 0.2, -0.5, G.dh + 0.18, L.trim); T(-q - 0.2, q + 0.2, G.dh, G.dh + 0.2, L.trim, 0.1);
  if (L.wall !== 'log' && L.wall !== 'stone') for (const s of [-1, 1]) T(Math.min(s * w, s * (w - 0.2)), Math.max(s * w, s * (w - 0.2)), -0.5, rz(s * w) - 0.02, L.trim);
  if (L.roof !== 'shed' && L.rise > 2) { const c = G.dh + 0.85; T(-0.75, 0.75, c, c + 1.35, L.trim); T(-0.62, 0.62, c + 0.12, c + 1.23, L.dcol, 0.11); if (L.roof === 'gambrel') M.box(2, -0.07, 0.07, -1.2, 0, c + 2, c + 2.14, L.trim, L.trim, true); }
  for (const s of [-1, 1]) for (const b of [d * 0.3, d * 0.68]) if (L.wall !== 'steel') { const x = s * (w + 0.05), pane = (b0, b1, z0, z1, col, o) => M.face(2, [[x + s * o, b0, z0], [x + s * o, b1, z0], [x + s * o, b1, z1], [x + s * o, b0, z1]], [s, 0, 0], col); pane(b - 0.55, b + 0.55, 1.35, 2.25, L.trim, 0.03); pane(b - 0.45, b + 0.45, 1.43, 2.17, '#22262a', 0.05); }
  // inside: a shelf of tins and a few tires along the back, straw, a bench, an old sign
  M.box(1, -w + 0.3, w - 0.3, d - 0.62, d - 0.12, 0.78, 0.86, '#6a4f36', '#7a5d40'); for (const a of [-w + 0.4, 0, w - 0.5]) M.box(1, a, a + 0.1, d - 0.6, d - 0.14, 0, 0.78, '#5a432e');
  for (let i = 0, a = -w + 0.6; a < w - 0.7; i++, a += 0.38 + rnd() * 0.5) { const s = 0.16 + rnd() * 0.18, h = 0.16 + rnd() * 0.24; M.box(1, a, a + s, d - 0.5, d - 0.5 + s, 0.86, 0.86 + h, ['#8a3a2a', '#3a5a6a', '#8a7a3a', '#5a5a56', '#a08a6a'][i % 5]); }
  M.face(1, [[-1.2, d - 0.1, 1.7], [1.2, d - 0.1, 1.7], [1.2, d - 0.1, 2.35], [-1.2, d - 0.1, 2.35]], [0, -1, 0], '#8a3228'); M.face(1, [[-0.95, d - 0.12, 1.92], [0.95, d - 0.12, 1.92], [0.95, d - 0.12, 2.12], [-0.95, d - 0.12, 2.12]], [0, -1, 0], '#d8cfb8');
  if (L.wall === 'steel') for (const [a, b, n] of [[-w + 0.6, d - 1.6, 4], [w - 0.7, d - 2.1, 3], [w - 0.7, 1.6, 2]]) for (let i = 0; i < n; i++) M.box(1, a - 0.33, a + 0.33, b - 0.33, b + 0.33, i * 0.22, i * 0.22 + 0.2, '#242322', '#302f2e');
  else for (const [a, b, h] of [[-w + 0.75, d - 1.5, 0], [-w + 0.75, d - 2.7, 0], [-w + 0.8, d - 2, 0.5], [w - 0.75, d - 1.6, 0], [w - 0.75, 1.5, 0]]) M.box(1, a - 0.5, a + 0.5, b - 0.55, b + 0.55, h, h + 0.5, '#b0924c', '#c4a65c');
  P.mesh = {out, marks: bfMarks(P)};
  return P.mesh;
}
// What stands by the road at the end of the lane: the thing the rumor tells you to look for
function bfMarks(P) {
  const out = [], G = {A: [P.hx, P.hy], B: [-P.hy, P.hx], pt: (u, v) => s3World(P, u, v)}, L = bfLane(P)[0], u = L[0], v = P.v0, p = s3World(P, u, v + 3), M = bfMaker(out, G, elev(p[0], p[1])), K = BF_FINDS[P.barn].look.mark, box = (...a) => M.box(2, ...a), rnd = seeded(P.link + 31);
  if (K === 'mailbox') { box(u + 3.3, u + 3.42, v + 1.7, v + 1.82, -0.4, 1.05, '#6e5a42'); box(u + 3.14, u + 3.58, v + 1.35, v + 2.1, 1.05, 1.42, '#2f6fb0', '#4a88c4'); box(u + 3.58, u + 3.62, v + 1.9, v + 1.96, 1.25, 1.7, '#b0281e'); }
  if (K === 'boxes') { box(u + 3.2, u + 5.9, v + 1.75, v + 1.87, 0.92, 1.04, '#6e5a42'); for (const a of [3.35, 5.65]) box(u + a, u + a + 0.12, v + 1.75, v + 1.87, -0.4, 0.95, '#6e5a42'); ['#8a8d90', '#4a5a4a', '#b8b4a8', '#7a3a2e'].forEach((c, i) => box(u + 3.3 + i * 0.66, u + 3.72 + i * 0.66, v + 1.5, v + 2.15, 1.04, 1.38, c)); }
  if (K === 'pump') { box(u + 5.6, u + 6.3, v + 2.6, v + 3.2, -0.3, 0.2, '#8a8780'); box(u + 5.68, u + 6.22, v + 2.68, v + 3.12, 0.2, 1.55, '#a8382a', '#c4c0b4'); box(u + 5.74, u + 6.16, v + 2.63, v + 3.17, 1.0, 1.4, '#dcd6c4'); box(u + 5.76, u + 6.14, v + 2.72, v + 3.08, 1.55, 1.98, '#e4ddc6', '#cfc8b0'); }
  if (K === 'gate') { for (const a of [-2.7, 2.6]) box(u + a, u + a + 0.16, v + 2.2, v + 2.36, -0.4, 1.6, '#e6e2d6'); for (const h of [0.35, 0.7, 1.05, 1.36]) box(u + 2.76, u + 2.84, v + 2.36, v + 6.6, h, h + 0.11, '#e6e2d6'); for (const b of [2.4, 4.4, 6.5]) box(u + 2.76, u + 2.86, v + b, v + b + 0.12, 0.25, 1.52, '#dad5c8'); }
  if (K === 'skis') { box(u + 3.3, u + 3.44, v + 1.7, v + 1.84, -0.4, 2.0, '#5a4430'); for (const s of [-1, 1]) M.face(2, [[u + 3.37 - s * 0.62, v + 1.66 - s * 0.01, 0.75], [u + 3.37 - s * 0.5, v + 1.66 - s * 0.01, 0.7], [u + 3.37 + s * 0.62, v + 1.66 - s * 0.01, 2.35], [u + 3.37 + s * 0.5, v + 1.66 - s * 0.01, 2.4]], [0, -1, 0], s > 0 ? '#c8402e' : '#d8a02e'), M.face(2, [[u + 3.37 - s * 0.62, v + 1.88, 0.75], [u + 3.37 - s * 0.5, v + 1.88, 0.7], [u + 3.37 + s * 0.62, v + 1.88, 2.35], [u + 3.37 + s * 0.5, v + 1.88, 2.4]], [0, 1, 0], '#a8382a'); }
  if (K === 'bus') {   // up on blocks beside the lane, the paint gone chalky
    const a = u - 15.6, b = u - 6, y = '#c9a440'; box(a, b - 1.7, v + 3.4, v + 5.8, 0.55, 2.9, y, '#d8cfae'); box(b - 1.7, b, v + 3.6, v + 5.6, 0.55, 1.6, y, '#b8943a'); box(a - 0.03, b - 1.65, v + 3.36, v + 5.84, 1.0, 1.12, '#2a2825');
    for (let i = 0; i < 9; i++) for (const [s, n] of [[v + 3.33, -1], [v + 5.87, 1]]) M.face(2, [[a + 0.35 + i * 0.83, s, 1.6], [a + 1.0 + i * 0.83, s, 1.6], [a + 1.0 + i * 0.83, s, 2.35], [a + 0.35 + i * 0.83, s, 2.35]], [0, n, 0], i % 4 === 2 ? '#8a8576' : '#262c30');
    M.face(2, [[b - 1.67, v + 3.7, 1.65], [b - 1.67, v + 5.5, 1.65], [b - 1.67, v + 5.5, 2.5], [b - 1.67, v + 3.7, 2.5]], [1, 0, 0], '#262c30'); for (const e of [a + 1.4, b - 1.1]) box(e, e + 0.5, v + 3.5, v + 5.7, -0.4, 0.55, '#7c776c');
  }
  if (K === 'wall') for (const [a, b] of [[-P.w / 2, u - 3.4], [u + 3.4, P.w / 2]]) for (let r = 0; r < 3; r++) for (let s = a + (r % 2) * 0.3; s < b - 0.2; s += 0.7) { const e = Math.min(b, s + 0.68), g = 112 + rnd() * 40, i = r * 0.05; box(s, e, v + 2.6 + i, v + 3.2 - i, -0.4 + r * 0.4 + (r ? 0 : 0), r * 0.4 + 0.02 + rnd() * 0.06, [g, g * 0.98, g * 0.92], [g * 1.08, g * 1.08, g]); }
  return {out, x: p[0], y: p[1]};
}
// The doors, k of the way open (0 to 1): two that swing out, one on a rail, or one that rolls up
function bfDoor(P, k) {
  k = Math.round(k * 80) / 80; if (P.doorK === k) return P.doorF;
  const G = bfFrame(P), L = G.L, out = [], z = bfBase(P), M = bfMaker(out, G, z), q = G.dw / 2, H = G.dh, rnd = seeded(P.link + 3), C = glsCol(L.dcol), pl = () => { const t = 0.9 + rnd() * 0.18; return C.map(v => v * t); };
  if (L.door === 'roll') {
    const lo = H * k; for (let h = lo; h < H - 0.02; h += 0.3) { const e = Math.min(H, h + 0.3), c = pl(); M.face(2, [[-q, -0.02, h], [q, -0.02, h], [q, -0.05, h + 0.15 > e ? e : h + 0.15], [-q, -0.05, h + 0.15 > e ? e : h + 0.15]], [0, -1, 0], c, 0.9); if (h + 0.15 < e) M.face(2, [[-q, -0.05, h + 0.15], [q, -0.05, h + 0.15], [q, -0.02, e], [-q, -0.02, e]], [0, -1, 0], c); }
    M.face(0, [[-q, 0, lo], [q, 0, lo], [q, 0, H], [-q, 0, H]], [0, 1, 0], '#4a4038'); M.box(2, -q, q, -0.1, 0.3, H, H + 0.42, '#6f777a', '#7f878a', true);
  } else {
    // a leaf: planks between s0 and s1 along a direction (ca, cb) from its hinge, a frame and a brace on the outside
    const leaf = (ha, hb, ca, cb, len) => {
      const n = 5, at = (s, o) => [ha + ca * s + cb * o, hb + cb * s - ca * o], nn = [cb, -ca, 0], neg = nn.map(v => -v), W = Math.abs(len), g = len < 0 ? -1 : 1;
      const f = (s0, s1, z0, z1, o, col, s) => { const A = at(s0, o * s), B = at(s1, o * s); M.face(2, [[...A, z0], [...B, z0], [...B, z1], [...A, z1]], s > 0 ? nn : neg, col); };
      for (let i = 0; i < n; i++) { const a = g * W * i / n, b = g * W * (i + 1) / n, c = pl(); f(a, b, 0.05, H, 0.03, c, 1); f(a, b, 0.05, H, 0.03, c.map(v => v * 0.7), -1); }
      for (const [z0, z1] of [[0.12, 0.3], [H * 0.48, H * 0.48 + 0.16], [H - 0.26, H - 0.08]]) f(0, g * W, z0, z1, 0.06, L.trim, 1);
      for (const [z0, z1] of [[0.3, H * 0.48], [H * 0.48 + 0.16, H - 0.26]]) { const A = at(g * 0.08, 0.055), B = at(g * (W - 0.08), 0.055); M.face(2, [[...A, z0], [...A, z0 + 0.2], [...B, z1], [...B, z1 - 0.2]], nn, L.trim); }
    };
    if (L.door === 'swing') { const t = 1.92 * k; leaf(-q, -0.05, Math.cos(t), -Math.sin(t), q); leaf(q, -0.05, Math.cos(t), Math.sin(t), -q); }
    else { const s = (G.dw + 0.15) * k * (L.w / 2 - q < 2.2 ? 1 : 1); leaf(-q + s, -0.16, 1, 0, G.dw); M.box(2, -q - 0.1, q + G.dw + 0.3, -0.24, -0.1, H + 0.02, H + 0.12, '#4a4844', '#5a5854', true); }
  }
  P.doorK = k; return (P.doorF = out);
}
// The cover over the car, k of the way off: a cloth that follows the car's roofline, dragged off over the tail into a heap
function bfCloth(P, body, k) {
  k = Math.round(k * 90) / 90; if (P.clothK === k) return P.clothF;
  const f = wkFoot(body), pos = bfPlace(P.barn, f), c = Math.cos(pos.h), s = Math.sin(pos.h), sh = CARS[body].shape || CARS[body].sideShape, ps = sh.parts, z = elev(pos.x, pos.y), NU = 22, NV = 10, len = f.u1 - f.u0 + 0.3, u0 = f.u0 - 0.15;
  if (!P.prof) {   // the height over each part of the car, eased so the cloth hangs between the high points
    let H = Array.from({length: NU + 1}, (_, i) => { const u = u0 + len * i / NU; let h = 0.5; for (const p of ps) if (p[1] < u + 0.16 && p[2] > u - 0.16 && Math.abs(p[3]) < 1.05) h = Math.max(h, Math.min(p[6], 2.1)); return h; });
    for (let r = 0; r < 3; r++) H = H.map((h, i) => Math.max(h - 0.02, ((H[i - 1] || h) + h * 2 + (H[i + 1] || h)) / 4)); P.prof = H;
  }
  const top = u => { const t = clamp((u - u0) / len, 0, 1) * NU, i = Math.min(NU - 1, t | 0); return P.prof[i] + (P.prof[i + 1] - P.prof[i]) * (t - i); };
  const w = f.w + 0.06, e = k * k * (3 - 2 * k), out = [], pt = (i, j) => {
    const t = i / NU, a = j / NV * 2 - 1, ed = Math.abs(a), u = u0 + len * t - e * (len * t * 0.86 + 1.05), on = smooth01(u0 - 0.25, u0 + 0.35, u), rip = 0.03 * Math.sin(i * 1.9 + j * 1.3) + 0.02 * Math.sin(i * 0.7 - j * 2.1);
    const over = (top(u) + 0.045) * (1 - 0.22 * Math.pow(ed, 4)) + rip + 0.35 * Math.sin(Math.PI * e) * smooth01(0.55, 1, t) * (1 - ed * 0.5), heap = (0.12 + 0.36 * Math.sin(Math.PI * clamp((u0 - u) / 1.1, 0, 1)) * (0.6 + 0.4 * Math.sin(i * 2.3 + j))) * (1 - 0.6 * ed);
    const h = ed > 0.99 ? on * (0.1 + 0.05 * Math.sin(i * 1.3)) + 0.02 : heap + (over - heap) * on, v = a * (ed > 0.99 ? w + 0.13 : w * (0.94 + 0.06 * ed)) * (1 - 0.12 * e * (1 - on)) * (t < 0.04 || t > 0.96 ? 0.9 : 1);
    return [pos.x + c * u - s * v, pos.y + s * u + c * v, z + Math.max(0.03, h)];
  };
  const G2 = []; for (let i = 0; i <= NU; i++) { G2.push([]); for (let j = 0; j <= NV; j++) G2[i].push(pt(i, j)); }
  const q4 = (a, b, d2, e2, col) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = e2[0] - a[0], vy = e2[1] - a[1], vz = e2[2] - a[2]; let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l); if (n[2] < 0) n = n.map(v => -v);
    const front = -(n[0] * c + n[1] * s);   // (the doorway's light falls on what looks that way)
    out.push({p: [a, b, d2, e2], c: bfLit(col, 0.5 + 0.34 * n[2] + 0.2 * Math.max(0, -front)), n, l: 1});
  };
  const cols = ['#9c917c', '#968b76', '#a2977f', '#8f8470'];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) q4(G2[i][j], G2[i + 1][j], G2[i + 1][j + 1], G2[i][j + 1], cols[(i * 3 + j * 5) % 11 === 0 ? 3 : (i + j) % 3]);
  for (const i of [0, NU]) { const lo = G2[i].map(p => [p[0], p[1], z + 0.04]); for (let j = 0; j < NV; j++) q4(G2[i][j], G2[i][j + 1], lo[j + 1], lo[j], '#857a67'); }   // (down over the nose and the tail)
  P.clothK = k; return (P.clothF = out);
}

// ---- Drawing
// A face on the 2D canvas, cut off at the eye so walls you stand beside stay whole
function bfPaint(f) {
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), Q = f.p.map(p => { const dx = p[0] - CAMX, dy = p[1] - CAMY; const f0 = dx * c + dy * s, u = p[2] - CAMZ; return [f0 * CPC + u * CPS, dy * c - dx * s, u * CPC - f0 * CPS]; }), N = 0.25, R = [];
  for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; if (a[0] >= N) R.push(a); if ((a[0] >= N) !== (b[0] >= N)) { const t = (N - a[0]) / (b[0] - a[0]); R.push([N, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); } }
  if (R.length > 2) seamFill(R.map(q => [VW / 2 + q[1] * F / q[0], HOR - q[2] * F / q[0]]), `rgb(${f.c[0] | 0},${f.c[1] | 0},${f.c[2] | 0})`);
}
const bfFaces = f => { const p = f.p[0]; return f.n[0] * (CAMX - p[0]) + f.n[1] * (CAMY - p[1]) + f.n[2] * (CAMZ - p[2]) > 0; };
const bfFar = f => { let x = 0, y = 0, z = 0; for (const p of f.p) { x += p[0]; y += p[1]; z += p[2]; } const n = f.p.length; return Math.hypot(x / n - CAMX, y / n - CAMY, z / n - CAMZ); };
const bfPut = list => { for (const f of list) glcPoly(f.p, f.c); };
// Baked with the world's scenery (s3Bake)
function bfBake(B, P) {
  const M = bfMesh(P), G = bfFrame(P), m = G.pt(0, G.L.d / 2);
  B.obj(m[0], m[1], LOWG() ? 260 : 399); for (const f of M.out) B.poly(f.p, f.c);
  B.obj(M.marks.x, M.marks.y, 330); for (const f of M.marks.out) B.poly(f.p, f.c);
}
// How far open the doors are and how far off the cover is, now
const bfDoorK = id => BF.act && BF.act.kind === 'door' && BF.act.id === id ? smooth01(0.15, 2.3, BF.act.t) : bfOpen(id) ? 1 : 0;
const bfClothK = id => { const A = BF.act; if (A && A.kind === 'tarp' && A.id === id) return clamp((A.t - 0.35) / 2.1, 0, 1); const b = SM3.on && bfOf(id); return b && b.off ? 1 : 0; };
// Is the car still standing there: not yours yet, or yours and waiting for a tow
const bfHere = id => { const b = SM3.on && bfOf(id); if (!b || !b.uid) return true; const c = CAREER.cars.find(q => q.uid === b.uid); return !!(c && c.at === 'tow' && c.spot === 'bf:' + id); };
const bfPaintOf = F => rustPaint(rosterOf(F.car).paint, F.car.rust);
function bfDrawCar(id) {
  const F = BF_FINDS[id], body = rosterOf(F.car).body, p = bfPlace(id, wkFoot(body)), was = NIGHT_K; if (!F.look1) F.look1 = Object.assign(bfList(F), {dirt: bfDust(F.dust)});
  if (NIGHT_K === null) NIGHT_K = BF_DIM;   // (indoors: 409-trailer's hlDraw does the same for one that is yours)
  PARKED_CAR = 'empty'; WEAR_CAR = F.look1; drawOther(body, p.x, p.y, p.h, bfPaintOf(F)); WEAR_CAR = null; PARKED_CAR = false; NIGHT_K = was;
}
function bfItems(P, items, dist, glS) {
  const id = P.barn, F = BF_FINDS[id], G = bfFrame(P), m = G.pt(0, G.L.d / 2), d = dist(m[0], m[1]); if (d > (LOWG() ? 260 : 399)) return;
  const k = bfDoorK(id), ck = bfClothK(id), body = rosterOf(F.car).body, b = SM3.on && bfOf(id), mine = b && b.uid, show = k > 0 && d < 140, car = show && bfHere(id), dc = G.pt(0, 0), pos = bfPlace(id, wkFoot(body));
  if (GLC.on) {
    glcItem(items, dist(dc[0], dc[1]), dc[0], dc[1], () => bfPut(bfDoor(P, k)));
    if (car && ck > 0 && !mine) glcItem(items, dist(pos.x, pos.y), pos.x, pos.y, () => bfDrawCar(id));
    if (car && ck === 0 && d < 60 && SETTINGS.models === 'real' && smoothCapable(body) && smInit()) smBody(body, 0, false);   // (Realistic: its smooth body is made while it is still covered, so it does not come out in blocks)
    if (car || ck >= 1 && show) glcItem(items, dist(pos.x, pos.y) + 0.2, pos.x, pos.y, () => bfPut(bfCloth(P, body, ck)));
    if (show && d < 60) glcItem(items, d, m[0], m[1], () => bfLight(P, k));
    if (show && d < 30) glcItem(items, d - 3, m[0], m[1], () => bfMotes(P, k));
  }
  if (!glS) {   // Classic: what is behind first. The inside faces, then what is in there, then the outside ones
    items.push({d, fn: () => {
      const M = bfMesh(P), see = M.out.filter(bfFaces), door = bfDoor(P, k), [ca, cb] = bfLocal(P, CAMX, CAMY), inside = Math.abs(ca) < G.L.w / 2 && cb > 0 && cb < G.L.d, order = l => l.map(f => [bfFar(f), f]).sort((x, y) => y[0] - x[0]).forEach(q => bfPaint(q[1]));
      if (inside) door.filter(bfFaces).forEach(bfPaint);
      if (k > 0) { order(see.filter(f => f.l === 0)); order(see.filter(f => f.l === 1)); } else order(see.filter(f => f.l === 0 && f.n[2] < -0.1));   // (shut: just the eaves, from below)
      if (!GLC.on && k > 0) {
        const c = Math.cos(pos.h), s = Math.sin(pos.h), behind = ck > 0.3 && (CAMX - pos.x) * c + (CAMY - pos.y) * s > -1.6, cloth = () => { if (car || ck >= 1) order(bfCloth(P, body, ck)); };   // (once it is sliding off over the tail, the car is in front of it, seen from the doors)
        if (behind) cloth(); if (car && ck > 0) bfDrawCar(id); if (!behind) cloth();
      }
      if (!inside) { see.filter(f => f.l === 2).forEach(bfPaint); door.filter(bfFaces).forEach(bfPaint); }
    }});
    const Q = bfMesh(P).marks; items.push({d: dist(Q.x, Q.y), fn: () => Q.out.filter(bfFaces).map(f => [bfFar(f), f]).sort((x, y) => y[0] - x[0]).forEach(q => bfPaint(q[1]))});
  }
  const w = bfWho(id); if (w && d < 130) { const me = WK.on ? WK : S; if (Math.hypot(me.x - w.x, me.y - w.y) < 14) w.h += wrapA(Math.atan2(me.y - w.y, me.x - w.x) - w.h) * 0.08; w.lod = d > 45; glcItem(items, dist(w.x, w.y), w.x, w.y, () => drawPed(w)); }
}
// Is the camera under a barn's roof? (no rain in there: 220; and it drums on the roof: 070)
function bfUnder() {
  if (!WK.on || MAP_KIND !== 'world' || !WORLD || !WORLD.pads) return false;
  const P = padAt(CAMX, CAMY); if (!P || !P.barn) return false;
  const [a, b] = bfLocal(P, CAMX, CAMY), L = bfFrame(P).L; return Math.abs(a) < L.w / 2 && b > 0 && b < L.d;
}
// The owner, by the doors once the cover is off, for as long as the car is there
function bfWho(id) {
  const b = SM3.on && bfOf(id); if (!b || !b.off || !bfHere(id) || BF.act && BF.act.id === id) return null;
  const P = bfPad(id); if (!P) return null;
  if (P.who) return P.who;
  const G = bfFrame(P), q = G.pt(-1.75, -1.1); return (P.who = Object.assign({ph: 0, stop: 1, cheer: 0, pants: '#2a3550', hat: null}, BF_FINDS[id].owner, {x: q[0], y: q[1], h: G.h + Math.PI * 0.8}));
}
// The light that comes in with the doors open: daylight across the floor, or at night the lamp over the shelf
const bfDay = () => { const M = todMixNow(); return M ? (M.k1 === 'night' ? 0 : 1 - M.w) + (M.k2 === 'night' ? 0 : M.w) : todNow() === 'night' ? 0 : 1; };
function bfLight(P, k) {
  const G = bfFrame(P), day = bfDay(), z = bfBase(P), cp = {x: G.x, y: G.y, hx: -G.B[0], hy: -G.B[1]}, was = ctx.globalAlpha;   // (its u axis points out of the doors)
  for (let i = 0; i < 16; i++) { const w = G.dw / 2 * (0.9 + i * 0.022); ctx.globalAlpha = was * k * (0.018 + 0.02 * day); drawBox(cp, -0.5 - i * 0.44, 0, -w, w, 0.01, 0.012 + i * 0.0012, '#ffeccc', '#ffeccc', '#ffeccc', null); }
  ctx.globalAlpha = was;
}
// At night: the open barn you are at, how far it is open, and what of the picture its lamp lights (everything but the doorway
// from inside, only the doorway from outside). Drawn over the picture like the street lamps' pools (366)
function bfLit1() {
  if (MAP_KIND !== 'world' || !SM3.on || !CAREER || !CAREER.barns || !WORLD || !WORLD.pads || !isDark()) return null;
  for (const id in CAREER.barns) {
    const F = BF_FINDS[id]; if (!F || Math.abs(F.xy[0] - CAMX) > 90 || Math.abs(F.xy[1] - CAMY) > 90) continue;
    const P = bfPad(id), k = P ? bfDoorK(id) : 0; if (k < 0.03) continue;
    const G = bfFrame(P), [a, b] = bfLocal(P, CAMX, CAMY), inside = Math.abs(a) < G.L.w / 2 && b > 0 && b < G.L.d, z = bfBase(P), q = G.dw / 2 * (G.L.door === 'roll' ? 1 : k), top = G.L.door === 'roll' ? G.dh * k : G.dh;
    if (!inside && b > 0) return null;
    const pt = (u, v, h) => { const p = G.pt(u, v), e = elev(p[0], p[1]); return proj(p[0], p[1], z + h - e); };
    return {P, G, k, inside, z, a, b, pt, door: [pt(-q, 0, 0), pt(q, 0, 0), pt(q, 0, top), pt(-q, 0, top)]};
  }
  return null;
}
function bfLampLight() {
  const B = bfLit1(); if (!B) return;
  const D = B.door.every(Boolean), in1 = B.inside || !D && B.b > -4 && Math.abs(B.a) < 4;   // (in the doorway some of it is behind you: all of the picture, then)
  const c = B.pt(0, B.G.L.d - 0.9, 2.4) || B.pt(0, B.G.L.d * 0.5, 0.9) || [VW / 2, VH * 0.4]; if (!in1 && !D) return;
  ctx.save(); ctx.beginPath();
  if (in1) ctx.rect(-20, -20, VW + 40, VH + 40); else { B.door.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); }
  ctx.clip();
  const l = B.G.pt(0, B.G.L.d), R = Math.max(40, 9 * F / Math.max(3, Math.hypot(CAMX - l[0], CAMY - l[1]))), g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], R), col = k => `rgb(${[170, 140, 84].map(v => Math.round(v * k * B.k))})`;   // (dodging brightens each color by 1 / (1 - it): red 3 times, green 2.2, blue 1.5)
  g.addColorStop(0, col(1)); g.addColorStop(0.35, col(0.95)); g.addColorStop(0.75, col(0.78)); g.addColorStop(1, col(0.55));
  ctx.globalCompositeOperation = 'color-dodge'; ctx.fillStyle = g; ctx.fillRect(-20, -20, VW + 40, VH + 40); ctx.restore(); bfLampGlow();
}
function bfLampGlow() {
  const B = bfLit1(); if (!B) return; const b1 = B.G.L.d - 0.9, t = B.inside ? 0 : -B.b / (b1 - B.b), h = CAMZ - B.z + (2.62 - CAMZ + B.z) * t;
  if (!B.inside && (Math.abs(B.a * (1 - t)) > B.G.dw / 2 || h > B.G.dh * (B.G.L.door === 'roll' ? B.k : 1))) return;
  const p = B.G.pt(0, b1); LAMP_Q.push({x: p[0], y: p[1], z: B.z + 2.62 - elev(p[0], p[1]), rad: 0.55, r: 255, g: 196, b: 120, a: 0.9 * B.k});
}
// Dust: specks hanging in the light from the doors, and clouds off the cover
function bfMotes(P, k) {
  const G = bfFrame(P), z = bfBase(P), t = performance.now() / 1000;
  for (let i = 0; i < 46; i++) { const a = ((i * 0.618) % 1 - 0.5) * 4.4 + 0.25 * Math.sin(t * 0.21 + i), b = ((i * 0.377 + t * 0.006) % 1) * G.L.d * 0.8 + 0.2, h = 0.3 + ((i * 0.733 + t * 0.011) % 1) * 2.5, p = G.pt(a, b), q = Math.hypot(p[0] - CAMX, p[1] - CAMY); if (q > 0.8) glcDisc(p[0], p[1], z + h, 0.008 + (i % 4) * 0.003, 255, 240, 205, 0.5 * k, 0.12 * k); }
  for (const f of BF.puffs) { const u = f.t / f.life; glcDisc(f.x, f.y, f.z, f.r * (0.5 + 1.5 * Math.sqrt(u)), 186, 172, 146, 0.2 * (1 - u) * Math.min(1, u * 9), 0); }
}
function bfPuff(x, y, z, r, v, life) { if (BF.puffs.length < 90) BF.puffs.push({x, y, z, r, life, t: 0, vx: (Math.random() - 0.5) * v, vy: (Math.random() - 0.5) * v, vz: Math.random() * v * 0.5}); }

// ---- Opening the doors and pulling the cover off. Once a frame (300); nothing to do unless something is moving
function bfFrameStep(dt) {
  for (let i = BF.puffs.length; i--;) { const p = BF.puffs[i]; p.t += dt; const k = Math.exp(-dt * 1.4); p.vx *= k; p.vy *= k; p.vz *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.t > p.life) BF.puffs.splice(i, 1); }
  const A = BF.act; if (!A) return;
  if (!SM3.on || !WK.on || MAP_KIND !== 'world' || !bfOf(A.id)) { bfOver(); return; }
  const t0 = A.t; A.t += dt; const P = bfPad(A.id), G = bfFrame(P), z = bfBase(P), was = t => t0 < t && A.t >= t;
  if (A.kind === 'door') {
    if (AU && Math.random() < dt * 9 && A.t < 2.1) G.L.door === 'roll' ? burst(0.05, 700 + Math.random() * 900, 2, 0.16) : burst(0.07 + Math.random() * 0.08, 300 + 240 * A.t + Math.random() * 60, 14, 0.5);   // rattling up, or a dry hinge
    if (was(0.3)) for (let i = 0; i < 10; i++) { const p = G.pt((Math.random() - 0.5) * 4, 0.6); bfPuff(p[0], p[1], z + Math.random() * 2, 0.5, 0.9, 3.5); }
    if (A.t > 2.4) { BF.act = null; if (AU) sfx('clunk'); log(bfFirst(BF_FINDS[A.id]) === 'Vic' ? 'Something long and low, under a canvas cover. Nobody has been in here for fifty-six years.' : "Something is standing in there under a cover, and it isn't a tractor."); }
    return;
  }
  // the cover
  if (AU) { if (was(0.4)) burst(1.1, 700, 0.6, 0.32, 'bandpass'); if (was(1.1)) burst(0.9, 1100, 0.5, 0.26, 'bandpass'); if (was(2.3)) burst(0.22, 160, 0.8, 0.6, 'lowpass'); }
  if (A.t > 0.4 && A.t < 2.6 && Math.random() < dt * 34) { const f = wkFoot(rosterOf(BF_FINDS[A.id].car).body), o = bfPlace(A.id, f), u = f.u1 - (f.u1 - f.u0) * clamp((A.t - 0.4) / 2, 0, 1) + Math.random() * 0.5, v = (Math.random() - 0.5) * f.w * 2.2, c = Math.cos(o.h), s = Math.sin(o.h); bfPuff(o.x + c * u - s * v, o.y + s * u + c * v, z + 0.7 + Math.random() * 0.9, 0.45 + Math.random() * 0.4, 1.3, 2.6 + Math.random() * 2); }
  if (was(1.7)) { BF.card = {id: A.id, t: 0}; $('log').style.visibility = 'hidden'; if (AU) sfx('ding'); }   // (messages wait: on a phone they sit on top of the name)
  if (A.t > 9.5) bfActEnd();
}
const bfOver = () => { BF.act = null; BF.card = null; $('log').style.visibility = ''; };
function bfActEnd() {
  const A = BF.act; if (!A || A.kind !== 'tarp') return;
  bfOver(); const P = bfPad(A.id), G = bfFrame(P), F = BF_FINDS[A.id], p = G.pt(1.2, -0.7), c = bfPlace(A.id, wkFoot(rosterOf(F.car).body));
  WK.x = p[0]; WK.y = p[1]; WK.yaw = Math.atan2(c.y - p[1], c.x - p[0]); WK.pitch = -0.06; WK.keys = {};   // (you are where the camera left off)
  bfSay(F, F.hello[0]);
}
const bfHold = () => !!(BF.act && BF.act.kind === 'tarp');   // (you stand and watch: 409-walk)
// The camera for it: from outside the doors, slowly in and round to the car's front corner. (true: it has been set)
function bfCam() {
  const A = BF.act; if (!A || A.kind !== 'tarp' || !WORLD) return false;
  const P = bfPad(A.id), G = bfFrame(P), body = rosterOf(BF_FINDS[A.id].car).body, o = bfPlace(A.id, wkFoot(body)), e = smooth01(0, 7.5, A.t), z = bfBase(P);
  const p = G.pt(1.35 - 0.25 * e, -2.6 + 1.5 * e), m = [o.x, o.y], k = smooth01(0, 0.9, A.t), fx = A.from.x, fy = A.from.y; CAMX = fx + (p[0] - fx) * k; CAMY = fy + (p[1] - fy) * k;
  const yaw = Math.atan2(m[1] - CAMY, m[0] - CAMX); CAMYAW = A.from.yaw + wrapA(yaw - A.from.yaw) * k; CAMZ = z + WK_EYE + (1.42 - WK_EYE + 0.12 * e) * k; F = VH * (0.85 + 0.13 * e * k);
  walkTilt(A.from.pitch * (1 - k), 0.5 - 0.14 * k); return true;
}

// ---- What you are looking at on foot: {say, run}, or null
function bfNear(m) { const me = WK.on ? WK : S; for (const P of s3PadsOf() || []) if (P.barn) { const G = bfFrame(P); if (Math.abs(me.x - G.x) < m && Math.abs(me.y - G.y) < m && Math.hypot(me.x - G.x, me.y - G.y) < m) return P; } return null; }
function bfLook() {
  if (!WK.on || !SM3.on || EVT !== null || MAP_KIND !== 'world') return null;
  if (BF.act) return BF.act.kind === 'tarp' && BF.act.t > 3 ? {say: 'go on', run: bfActEnd} : null;
  const P = bfNear(22); if (!P) return null;
  const id = P.barn, F = BF_FINDS[id], G = bfFrame(P), b = bfOf(id), [a, c] = bfLocal(P, WK.x, WK.y), ang = (x, y) => Math.abs(wrapA(Math.atan2(y - WK.y, x - WK.x) - WK.yaw));
  if (!bfOpen(id)) {
    if (c > 0.3 || c < -2.6 || Math.abs(a) > G.dw / 2 + 0.9 || ang(...G.pt(clamp(a, -1, 1), 0.8)) > 1.15) return null;
    return b ? {say: G.L.door === 'roll' ? 'roll up the door' : G.L.door === 'slide' ? 'slide the door open' : 'open the doors', run: () => bfDoOpen(id)} : {say: 'try the doors', run: () => { sfx('knock'); log(s3Pick(['Chained shut. Whoever it belongs to might like to be asked first.', 'A chain and a padlock. There is something big in there, but the gap is too dark to see through.'])); }};
  }
  if (!bfHere(id)) return null;
  const f = wkFoot(rosterOf(F.car).body), o = bfPlace(id, f), dx = WK.x - o.x, dy = WK.y - o.y, hc = Math.cos(o.h), hs = Math.sin(o.h), u = dx * hc + dy * hs, v = -dx * hs + dy * hc, gap = Math.hypot(Math.max(f.u0 - u, 0, u - f.u1), Math.max(Math.abs(v) - f.w, 0));
  const pu = clamp(u, f.u0 + 0.6, f.u1 - 0.6), at = ang(o.x + hc * pu, o.y + hs * pu);
  if (!b.off) return gap < 2.3 && at < 1.1 ? {say: 'pull the cover off', run: () => bfDoPull(id)} : null;
  const w = bfWho(id); if (w && Math.hypot(w.x - WK.x, w.y - WK.y) < 2.6 && ang(w.x, w.y) < 0.8 && ang(w.x, w.y) < at) return {say: `talk to ${bfFirst(F)}`, run: () => bfTalk(id)};
  return !b.uid && gap < 1.6 && at < 1.1 ? {say: 'look it over', run: () => bfCheck(id)} : null;
}
const bfPrompt = () => { const T = bfLook(); return T ? padRoom('E: ' + T.say) : null; };
function bfUse() { const T = bfLook(); if (!T) return !!BF.act; if (copsSayNo()) return true; T.run(); return true; }   // (a chase: 367)
function bfDoOpen(id) { const b = bfOf(id); b.open = 1; b.seen = 1; BF.act = {kind: 'door', id, t: 0}; if (AU) sfx('knock'); careerSave(); }
function bfDoPull(id) { const b = bfOf(id); b.off = CAREER.day; WK.keys = {}; BF.card = null; BF.act = {kind: 'tarp', id, t: 0, from: {x: WK.x, y: WK.y, yaw: WK.yaw, pitch: WK.pitch}}; careerSave(); S3G.t = -1; }
// Round the car before you pay: what it is like, and what is wrong with it
function bfCheck(id) {
  const F = BF_FINDS[id], b = bfOf(id), c = F.car; b.look = 1; careerSave(); sfx('switch');
  log(`${bfName(F)}, ${c.miles.toLocaleString('en-US')} miles. Body ${c.body}%, rust ${c.rust}%, and the tires are finished. ${DC_FAULTS[c.nr].find}`, 'say');
}
addTravelBlock(() => BF.act ? 'Not now. Look at that.' : null);

// ---- The deal
function bfPrice(id) { const F = BF_FINDS[id], b = bfOf(id); return F.want && b.err === 2 ? F.want.ask : F.truth && b.told ? F.truth : F.ask; }
function bfTalk(id, say) {
  const F = BF_FINDS[id], b = bfOf(id); if (!b || !b.off) return s3MeetClose();
  if (b.uid) { const c = CAREER.cars.find(q => q.uid === b.uid); if (c && c.spot) return dcSoldTalk(c, null); return s3MeetClose(); }
  const p = bfPrice(id), short = p - CAREER.money, r = rosterOf(F.car), c = F.car, W = F.want, btn = (k, t, ghost, off) => `<button type="button" class="cr-btn${ghost ? ' ghost' : ''}" data-s3mt="bf-${k}" data-id="${id}"${off ? ' disabled' : ''}>${t}</button>`;
  const line = say || (W && b.err === 2 ? F.got : F.truth && b.told ? F.pitch2 : F.pitch), rows = [btn('buy', short > 0 ? `You need ${fmt$(short)} more` : F.keep ? `Shake on it: ${fmt$(p)}, and never sell it` : F.truth && !b.told ? `Pay ${fmt$(p)} and say nothing` : `Buy it for ${fmt$(p)}`, F.truth && !b.told, short > 0)];
  if (F.truth && !b.told) rows.unshift(btn('tell', "Tell her what it is"));
  if (W && !b.err) rows.push(btn('err', `Fetch ${W.item}`, true));
  s3MeetOpen(F.owner.name, `<p style="font-style:italic">${line}</p>
    <div class="cr-card" style="text-align:left"><h3>${bfName(F)}</h3><div class="sub">${c.miles.toLocaleString('en-US')} miles · ${r.hp} hp · ${r.drive}</div>
      <div class="sub" style="color:#e2552f;font-weight:700">DOES NOT RUN${b.look ? `: ${DC_FAULTS[c.nr].name.toLowerCase()}` : ''}</div>
      <div class="cr-row"><span class="cr-price">${fmt$(p)}</span><span class="sub">You have ${fmt$(CAREER.money)}.</span></div></div>
    <div class="cr-row" style="justify-content:flex-start;flex-wrap:wrap;gap:8px;margin-top:8px">${rows.join('')}</div>${W && b.err === 1 ? `<p class="sub">${W.item.replace(/^./, q => q.toUpperCase())}: pick it up at ${W.place}. It's on your map.</p>` : ''}<div style="height:12px"></div>`,
    'Not yet', () => { s3MeetClose(); bfSay(F, F.bye); });
  $('overlay').querySelector('.lbl').textContent = 'Barn find';
}
$('ovB').addEventListener('click', ev => {
  const e = ev.target.closest('[data-s3mt^="bf-"]'); if (!e || e.disabled || !SM3.on || !SM3.talk) return;
  const k = e.dataset.s3mt.slice(3), id = e.dataset.id, F = BF_FINDS[id], b = bfOf(id); if (!b || b.uid) return s3MeetClose();
  if (copsSayNo()) return s3MeetClose();
  if (k === 'tell' && F.truth) { b.told = 1; careerSave(); sfx('ding'); return bfTalk(id); }
  if (k === 'err' && F.want && !b.err) { b.err = 1; careerSave(); s3MeetClose(); log(`Pick up ${F.want.item} at ${F.want.place}. It's on your map ({k:map}).`, 'ok'); return; }
  if (k === 'buy') bfBuy(id);
});
// Bought: one step, then the save. It stands where it stood until you fetch it or send Ray, however full your garage is
function bfBuy(id) {
  const F = BF_FINDS[id], b = bfOf(id), p = bfPrice(id); if (!b || b.uid || !b.off || CAREER.money < p) return null;
  const l = bfList(F), c = s3AddCar(l, 'barn');
  CAREER.money -= p; c.nr = Object.assign({}, l.nr, b.look ? {known: 1} : {}); c.at = 'tow'; c.spot = 'bf:' + id; c.find = id; c.dirt = bfDust(F.dust); if (F.keep) c.promise = "You gave Vic your word: Teddy's 'Cuda is not for sale";
  if (CAREER.current === c.uid) CAREER.current = null;
  if (F.truth && !b.told) b.quiet = 1; b.uid = c.uid; b.day = CAREER.day; careerSave(); S3G.t = -1; sfx('ding');
  dcSoldTalk(c, null); const q = $('ovB').querySelector('p'); if (q) q.insertAdjacentHTML('beforebegin', `<p style="font-style:italic">${F.sold}</p>`);
  $('overlay').querySelector('.lbl').textContent = 'Barn find'; $('overlay').querySelector('h2').textContent = F.owner.name;
  return c;
}
// It runs (dcFixed): whoever told you hears of it (its scene, next time you are home)
function bfRuns(car) { const b = bfOf(car.find); if (b && !b.run) b.run = CAREER.day; }

// ---- The search
const BF_R = [0, 0, 950, 380];   // how wide a circle the map has at each hint (none for the first)
const bfOut = () => BF_IDS.filter(id => { const b = bfOf(id); return b && !b.off; });   // (heard of, not found)
// The next rumor: a day after the last, and never more than two unfound at a time (so an old save far into the story hears of
// them one by one too)
function bfDue(id) {
  if (bfOf(id) || !BF_FINDS[id].when()) return false;
  const L = BF_IDS.map(bfOf).filter(Boolean);
  return bfOut().length < 2 && !L.some(b => CAREER.day <= b.h + BF_NEW - 1 || b.off && CAREER.day <= b.off);
}
function bfHear(id) { (CAREER.barns || (CAREER.barns = {}))[id] = {h: CAREER.day, lv: 1, ask: CAREER.day}; }
const bfCanAsk = b => b.lv < 3 && !b.seen && CAREER.day > b.ask;
function bfAsk(id) { const b = bfOf(id); if (!b || !bfCanAsk(b)) return false; b.lv++; b.ask = CAREER.day; careerSave(); return true; }
// The circle: the barn is somewhere in it, off to one side
function bfRing(id) {
  const b = bfOf(id), F = BF_FINDS[id]; if (!b || b.lv < 2 || b.seen) return null;
  const R = BF_R[b.lv], a = (F.xy[0] * 7 + F.xy[1] * 3 + b.lv * 40) % 6.28; return {x: F.xy[0] + Math.cos(a) * R * 0.5, y: F.xy[1] + Math.sin(a) * R * 0.5, R};
}
// Out in the world, driving or walking (s3WorldStep, wkStep): the feel of being close, the first sight of the barn, the errand
function bfStep() {
  if (!SM3.on || !CAREER || !CAREER.barns || EVT !== null || MAP_KIND !== 'world' || (S.hz || 0) > 1.2) return;
  if ((BF.t = (BF.t + 1) % 12)) return;
  if (BF.W !== CAREER) { BF.W = CAREER; BF.told = {}; }
  const me = WK.on ? WK : S;
  for (const id in CAREER.barns) {
    const F = BF_FINDS[id], b = CAREER.barns[id]; if (!F) continue;
    if (!b.seen) {
      const d = Math.hypot(me.x - F.xy[0], me.y - F.xy[1]); if (d > 420) { if (d > 700) BF.told[id] = 0; continue; }
      const P = bfPad(id), G = P && bfFrame(P); if (!G) continue;
      const q = s3Local(P, me.x, me.y), on = padAt(me.x, me.y) === P;
      if (on && q.v > P.v0 + 9 || Math.hypot(me.x - G.x, me.y - G.y) < 24) { b.seen = 1; careerSave(); sfx('ding'); log(`A barn, back in the trees. This has to be ${F.title.replace(/^The /, 'the ')}. It is on your map now.${WK.on ? '' : ' Stop and press {k:enter} to get out.'}`, 'ok'); }
      else if (!BF.told[id] && d < 260) { BF.told[id] = 1; log(s3Pick([`This looks like what ${F.from} was talking about. Slow down and watch the side of the road.`, `Something about this road sounds like ${F.from}'s story. Keep your eyes open.`])); }
    }
    if (F.want && b.err === 1) {
      const P = padAt(me.x, me.y); if (P && P.id === F.want.at && (WK.on || Math.abs(S.v) < 1.5)) { b.err = 2; careerSave(); sfx('ding'); log(`You pick up ${F.want.item}${id === 'charger' ? ' at the counter. The handwriting is very small and very angry' : ' off the stand, and leave the money in the tin'}. Take it back to ${bfFirst(F)}.`, 'ok'); }
    }
  }
}

// ---- Where you can read them again: Your Season on the computer, and Rumors on the pause screen and the phone's menu
function bfRowsHtml(pc) {
  const L = BF_IDS.filter(bfOf); if (!L.length) return '';
  const todo = L.filter(id => !bfOf(id).uid), done = L.filter(id => bfOf(id).uid);
  const card = id => {
    const F = BF_FINDS[id], b = bfOf(id), W = F.want, ask = bfCanAsk(b);
    const state = b.off ? `You found it: ${bfName(F)}. ${F.owner.name} is asking ${fmt$(bfPrice(id))}.${W && b.err === 1 ? ` Or fetch ${W.item} from ${W.place}.` : W && b.err === 2 ? ` You have ${W.item}.` : ''}` : b.seen ? 'You have found the barn. It is on your map. Go and open it.' : b.lv >= 2 ? 'The circle on the map is where to look.' : '';
    const foot = b.off || b.seen ? '' : ask ? `<button type="button" class="cr-btn ghost" data-bf="${id}">Ask ${F.from} again</button>` : `<span class="sub">${b.lv >= 3 ? `That is all ${F.from} knows.` : `Ask ${F.from} again tomorrow if you can't find it.`}</span>`;
    return `<div class="cr-card bf-card"><h3>${F.title}</h3><div class="sub">${F.from} told you on ${s3Date(b.h)}</div>${b.off ? '' : F.hints.slice(0, b.lv).map(h => `<p>${h}</p>`).join('')}${state ? `<p class="bf-now">${state}</p>` : ''}${foot ? `<div class="cr-row">${foot}</div>` : ''}</div>`;
  };
  const kept = done.map(id => { const F = BF_FINDS[id], b = bfOf(id), c = CAREER.cars.find(q => q.uid === b.uid); return `<div class="pp-row"><div><b>${bfName(F)}</b><div class="sub">${F.story.join(' ')}</div></div><span class="sub">${!c ? 'Sold' : c.spot ? 'Waiting for a tow' : c.nr ? "Doesn't run yet" : 'Running'}</span></div>`; }).join('');
  return (todo.length ? `<div class="cr-list">${todo.map(card).join('')}</div>` : pc ? '' : '<p>Nothing new. People talk when they see you around.</p>') + (kept ? `<h4 class="bs-h" style="color:#ffe48a;margin-top:12px">Found</h4>${kept}` : '');
}
const bfJournal = () => { const h = bfRowsHtml(true); return h ? `<h4 class="bs-h" style="color:#ffe48a;margin-top:14px">Rumors</h4>${h}` : ''; };
const bfAny = () => SM3.on && !!CAREER && BF_IDS.some(bfOf);
const bfMenuOn = () => bfAny() && EVT === null && RACE === null && MAP_KIND === 'world';
function bfShow() {
  pauseHold(); PAUSE.ask = 'rumors'; PAUSE.t0 = performance.now();
  $('pause').innerHTML = `<div class="pz-card bf-pause" role="dialog" aria-label="Rumors"><div class="lbl">${netEsc(pauseMode())}</div><h2>Rumors</h2><div class="bf-list">${bfRowsHtml(false)}</div><div class="pz-menu"><button type="button" data-pz="go">Close</button></div></div>`;
  $('pause').hidden = false; $('pause').querySelector('[data-pz]').focus({preventScroll: true});
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-bf]'); if (!b || !SM3.on || !CAREER) return;
  if (!bfAsk(b.dataset.bf)) return; sfx('ding');
  if (b.closest('#s3pc')) s3PcRender(`${BF_FINDS[b.dataset.bf].from} thinks about it, and remembers a little more. There is a circle on your map.`); else bfShow();
});

// ---- On the maps: a circle to look in, the barns you have found, an errand
const BF_COL = '#d8a24a';
function bfDot(x, y, r) {   // a little barn
  ctx.fillStyle = BF_COL; ctx.strokeStyle = '#1a1206'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - r, y + r * 0.8); ctx.lineTo(x - r, y - r * 0.2); ctx.lineTo(x - r * 0.6, y - r * 0.8); ctx.lineTo(x, y - r * 1.1); ctx.lineTo(x + r * 0.6, y - r * 0.8); ctx.lineTo(x + r, y - r * 0.2); ctx.lineTo(x + r, y + r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1a1206'; ctx.fillRect(x - r * 0.36, y, r * 0.72, r * 0.8);
}
function bfRingDraw(x, y, R) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fillStyle = 'rgba(216,162,74,0.16)'; ctx.fill(); ctx.setLineDash([7, 6]); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,214,130,0.9)'; ctx.stroke(); ctx.restore();
}
const bfErrand = () => { if (!SM3.on || !CAREER || !CAREER.barns) return null; for (const id in CAREER.barns) { const F = BF_FINDS[id], b = CAREER.barns[id]; if (F && F.want && b.err === 1 && !b.uid) { const P = (s3PadsOf() || []).find(q => q.id === F.want.at); if (P) return {F, P}; } } return null; };
addMapIcons(() => {
  if (!SM3.on || !CAREER || !CAREER.barns || !WORLD || !WORLD.pads) return [];
  const out = [], E = bfErrand();
  for (const id in CAREER.barns) {
    const F = BF_FINDS[id], b = CAREER.barns[id]; if (!F) continue;
    const C = bfRing(id); if (C) { out.push({id: 'bf:' + id, name: `Rumor: ${F.title}`, cat: 'find', x: C.x, y: C.y, travel: false, sub: F.hints[b.lv - 1], draw: (x, y, r) => { bfRingDraw(x, y, C.R * WM.k); ctx.save(); ctx.fillStyle = '#ffe0a0'; ctx.textAlign = 'center'; ctx.font = `700 ${Math.round(r * 2.2)}px "Barlow Condensed", system-ui, sans-serif`; ctx.fillText('?', x, y + r * 0.75); ctx.restore(); }}); continue; }
    if (b.seen && bfHere(id)) { const P = bfPad(id), G = P && bfFrame(P); if (G && !b.uid) out.push({id: 'bf:' + id, name: b.off ? `${bfName(F)}, in ${F.owner.name}'s barn` : `The barn: ${F.title}`, cat: 'find', x: G.x, y: G.y, travel: false, sub: b.off ? `${F.owner.name} is asking ${fmt$(bfPrice(id))}` : 'Go and look inside', draw: (x, y, r) => bfDot(x, y, r)}); }
  }
  if (E) out.push({id: 'bf:err', name: E.F.want.item.replace(/^./, q => q.toUpperCase()), cat: 'find', x: E.P.cx, y: E.P.cy, sub: `For ${E.F.owner.name}. Stop there to pick it up`, draw: (x, y, r) => s3MeetDotOf(x, y, r * 0.9)});
  return out;
});
function s3MeetDotOf(x, y, r) { ctx.fillStyle = BF_COL; ctx.strokeStyle = '#1a1206'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1a1206'; ctx.font = `700 ${Math.round(r * 1.7)}px "Barlow Condensed", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.fillText('!', x, y + r * 0.62); }
function bfMini(x0, y0, size, k) {   // (the corner map)
  if (!CAREER.barns) return; ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, size, size); ctx.clip();
  const at = (x, y) => [x0 + size / 2 + (x - S.x) * k, y0 + size / 2 + (y - S.y) * k], h = size / 2;
  for (const id in CAREER.barns) { const F = BF_FINDS[id], b = CAREER.barns[id]; if (!F) continue; const C = bfRing(id); if (C) { const [x, y] = at(C.x, C.y); if (Math.abs(x - x0 - h) < h + C.R * k && Math.abs(y - y0 - h) < h + C.R * k) bfRingDraw(x, y, C.R * k); } else if (b.seen && !b.uid) { const P = bfPad(id), G = P && bfFrame(P); if (!G) continue; const [x, y] = at(G.x, G.y); if (Math.abs(x - x0 - h) < h && Math.abs(y - y0 - h) < h) bfDot(x, y, 6); } }
  ctx.restore(); const E = bfErrand(); if (E) { ctx.save(); const [x, y] = at(E.P.cx, E.P.cy); s3MeetDotOf(clamp(x, x0 + 7, x0 + size - 7), clamp(y, y0 + 7, y0 + size - 7), 5.5); ctx.restore(); }
}

// ---- The card as the cover comes off (from s3Hud)
function bfHud(dt = 1 / 60) {
  const C = BF.card; if (!C) return false;
  const now = performance.now(); C.t += Math.min(0.05, (now - (C.at || now)) / 1000); C.at = now;
  const F = BF_FINDS[C.id], k = smooth01(0, 0.7, C.t), s = clamp(Math.min(VW / 900, VH / 560), 0.62, 1.25), y = VH * (touchOn() ? 0.66 : 0.72), g = ctx; g.save(); g.globalAlpha = k; g.textAlign = 'center';
  const G = g.createLinearGradient(0, y - 60 * s, 0, VH); G.addColorStop(0, 'rgba(8,7,5,0)'); G.addColorStop(0.35, 'rgba(8,7,5,0.72)'); G.addColorStop(1, 'rgba(8,7,5,0.86)'); g.fillStyle = G; g.fillRect(0, y - 60 * s, VW, VH);
  g.fillStyle = '#e0b72a'; g.font = `500 ${Math.round(13 * s)}px "IBM Plex Mono", monospace`; g.fillText('B A R N   F I N D', VW / 2, y - 8 * s);
  g.fillStyle = '#f6f1e4'; g.font = `700 ${Math.round(44 * s)}px "Barlow Condensed", Impact, sans-serif`; g.fillText(bfName(F), VW / 2, y + 34 * s, VW * 0.94);
  g.globalAlpha = smooth01(0.6, 1.5, C.t); g.fillStyle = 'rgba(240,234,218,0.92)'; g.font = `500 ${Math.round(16 * s)}px system-ui, sans-serif`; let yy = y + 67 * s;
  for (const line of F.story) { let row = ''; for (const w of line.split(' ')) { if (row && g.measureText(row + ' ' + w).width > Math.min(VW * 0.86, 760 * s)) { g.fillText(row, VW / 2, yy); yy += 21 * s; row = w; } else row += (row ? ' ' : '') + w; } g.fillText(row, VW / 2, yy); yy += 23 * s; }
  g.restore(); return true;
}

// ---- The scenes: each rumor when it is due, and a word once the car runs
S3_VOICE.Opal = S3_VOICE.Opal || {pitch: 1.2, rate: 0.92};
Object.assign(S3_VOICE, {Ray: {pitch: 0.8, rate: 1.12}, June: {pitch: 1.4, rate: 1.1}, Hank: {pitch: 0.6, rate: 0.95}});
for (const id of BF_IDS) {
  const F = BF_FINDS[id], steps = F.tell.map(([who, t]) => s3Line(F.scene, who, t));
  steps.push(s3Card('bfRoad', 'Drive out and look. What you were told is under Rumors on the pause screen, and in Your Season on the computer.'));
  S3_BEATS.push({id: 'bf_' + id, title: F.title, due: () => bfDue(id), steps, reward: () => bfHear(id)});
}
for (const id of BF_IDS) {
  const F = BF_FINDS[id], B = {id: 'bfr_' + id, title: 'It runs: ' + rosterOf(F.car).name, due: () => { const b = bfOf(id); return !!(b && b.run); }};
  const mk = L => L.map(([scene, who, t, hold]) => s3Line(scene, who, t, hold ? {hold} : {}));
  if (typeof F.ran === 'function') Object.defineProperty(B, 'steps', {get: () => mk(F.ran(bfOf(id) || {}))}); else B.steps = mk(F.ran);
  S3_BEATS.push(B);
}
// A call on the phone in your hand: a color, a letter and a name
const bfCall = (name, col) => (g, W, H, t) => {
  const K = sceneKit(g, W, H), {u, cx, R, rr, circle} = K, sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2a3140'); sky.addColorStop(1, '#4a4238'); R(0, 0, W, H, sky);
  for (let i = 0; i < 9; i++) R(W * i / 9, 0, 3 * u, H * 0.74, 'rgba(0,0,0,0.16)'); R(0, H * 0.74, W, H * 0.26, '#5a4430'); R(0, H * 0.74, W, 7 * u, '#6e553c');
  const lamp = g.createRadialGradient(W * 0.2, H * 0.4, 10 * u, W * 0.2, H * 0.4, 460 * u); lamp.addColorStop(0, 'rgba(255,214,150,0.34)'); lamp.addColorStop(1, 'rgba(255,214,150,0)'); R(0, 0, W, H, lamp);
  const px = cx, py = H * 0.1; circle(px + 40 * u, py + 440 * u, 70 * u, '#e2b48e'); rr(px - 40 * u, py + 400 * u, 160 * u, H, 50 * u, '#4a6a8a');
  rr(px - 110 * u, py, 220 * u, 420 * u, 30 * u, '#16161a'); rr(px - 98 * u, py + 18 * u, 196 * u, 384 * u, 20 * u, '#22345a');
  for (let i = 0; i < 3; i++) { const q = (t * 0.5 + i / 3) % 1; g.strokeStyle = `rgba(255,255,255,${0.4 * (1 - q)})`; g.lineWidth = 3 * u; g.beginPath(); g.arc(px, py + 126 * u, (52 + q * 40) * u, 0, 7); g.stroke(); }
  for (let i = 0; i < 4; i++) rr(px + 88 * u, py + (214 + i * 44) * u, 46 * u, 36 * u, 18 * u, '#e2b48e');   // (the fingers round one edge, the thumb over the other)
  g.save(); g.translate(px - 104 * u, py + 330 * u); g.rotate(-0.35); rr(-26 * u, -70 * u, 48 * u, 150 * u, 24 * u, '#e2b48e'); g.restore();
  circle(px, py + 126 * u, 52 * u, col); K.text(name[0], px, py + 128 * u, 54, '#fff'); K.text(name, px, py + 220 * u, 38, '#f2eee4');
  const s = Math.floor(t); K.text(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, px, py + 256 * u, 20, '#a8b4cc', '"IBM Plex Mono", monospace', 500); circle(px, py + 346 * u, 26 * u, '#c4302b');
};
Object.assign(S3_SCENES, {bfRay: bfCall('Ray Lomax', '#d8692a'), bfJune: bfCall('June Park', '#2f8a5a'), bfHank: bfCall('Hank Boggs', '#4a6a9a'),
  bfRoad(g, W, H, t) {   // dusk, a lane off a back road, and a barn with something in it
    const K = sceneKit(g, W, H), {u, cx, R, poly, ell} = K, gy = H * 0.62, sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#1c2440'); sky.addColorStop(0.6, '#7a5468'); sky.addColorStop(1, '#eaa05c'); R(0, 0, W, gy, sky);
    for (let i = 0; i < 40; i++) R((i * 211.7) % W, (i * 57.3) % (gy * 0.4), 2 * u, 2 * u, `rgba(255,250,230,${0.2 + 0.35 * Math.abs(Math.sin(t * 0.7 + i))})`);
    poly([[0, gy], [0, gy - 60 * u], [W * 0.3, gy - 96 * u], [W * 0.62, gy - 40 * u], [W, gy - 84 * u], [W, gy]], '#3a2f3c'); R(0, gy, W, H - gy, '#2a2620');
    const x = cx + 150 * u, k = 1.5 * u, y = gy + 24 * u;
    poly([[-92, 0], [-92, -74], [-58, -124], [0, -146], [58, -124], [92, -74], [92, 0]].map(([a, b]) => [x + a * k, y + b * k]), '#1b1512'); R(x - 30 * k, y - 58 * k, 60 * k, 58 * k, '#2c211a'); R(x - 1.2 * k, y - 58 * k, 2.4 * k, 58 * k, `rgba(255,205,120,${0.75 + 0.2 * Math.sin(t * 1.7)})`);
    const glow = g.createRadialGradient(x, y - 20 * k, 4 * u, x, y - 20 * k, 150 * u); glow.addColorStop(0, 'rgba(255,200,110,0.3)'); glow.addColorStop(1, 'rgba(255,200,110,0)'); R(x - 200 * u, y - 200 * u, 400 * u, 320 * u, glow);
    poly([[x - 26 * k, y], [x + 26 * k, y], [cx - 120 * u, H], [cx - 420 * u, H]], '#4a3d2e'); poly([[x - 6 * k, y], [x + 4 * k, y], [cx - 250 * u, H], [cx - 300 * u, H]], '#2f2a20');
    for (let i = 0; i < 26; i++) { const tx = (i * 0.0397 * 1.7 % 1) * W, h = (70 + (i * 47) % 90) * u; if (Math.abs(tx - x) < 150 * u) continue; ell(tx, gy - h * 0.35, 30 * u, h * 0.62, 0, '#15120f'); R(tx - 3 * u, gy - 10 * u, 6 * u, 34 * u, '#15120f'); }
    K.text('A RUMOR', cx, H * 0.13, 30, '#e8c84a', '"IBM Plex Mono", monospace', 500);
  }});
