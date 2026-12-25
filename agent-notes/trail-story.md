# Route 9: the off-road trails in the story (agent/trail-story, 2026-12-24)

A third ladder in story mode, on the side like the dirt bike races: Cedar Hollow, Blackwater Bayou, Sidewinder Dunes and
Frostbite Ridge, for trucks, SUVs and four-wheel drives. Vic's bet still asks for four trophies.

## What was added
- **`web/src/js/409-trails.js`** (loads after 409-season, before 409-twowheels):
  - `S3_TRAILS`, pushed into `S3_RACES`, all one lap: `tr1` Cedar Hollow Mail Run ($60 entry, $800 prize, up to 250 hp), `tr2` Blackwater
    Bayou Crossing ($90 / $1,200, 250 hp), `tr3` Sidewinder Dunes Dash ($130 / $1,800, 450 hp), `tr4` Route 9 Winter Mail on
    Frostbite Ridge ($250 / $4,000, 450 hp, the trophy), and `du_opal`, the pink-slip duel for Opal's FJ40 ($1,200 stake).
    Each opens with a podium in the one before; `tr1` opens with a podium in the Mall Lot Dash (`rk2`); the duel needs `tr4` won.
  - Classes `rough` / `rougher` (`S3_CLASS`), fields (`S3_POOL`, `s3RoughNear`: trucks and SUVs about as strong as yours).
  - The rival, **Opal Tibbs** (`S3_CAST.opal`): 71, carried the mail on Rural Route 9 for 41 years, a slate-blue 1978 FJ40.
  - Five scenes (`S3_BEATS`: opal, opalBill, opalLate, opalDone, opalKeys) about the one parcel she never delivered; their
    pictures are at the end of the file. The trophy is a brass mailbox on your desk (`s3TrailsTrophy`).
  - Four venues (`S3_VENUES`, new field `cars`: the rivals' cars park behind the tent). `side: -1` where that side is flatter.
  - `s3TentElev` / `S3_SHELF`: a level shelf under each of the four tents, in the open world only (the bayou's verge was
    under water, the ridge's fell away 4 m). The road's height does not change, nor do the trails' own maps.
  - `s3TrailsPage` (RaceDay), `s3TrailsCup` (Your Season), `s3TrNext` (who stands at the tents).
- **Two race fields** any race may use: `pace` (how hard the field pushes on the off-road trails, default 1) and `brass` (the
  line for a first win; it makes the race one that takes a win, not a podium). `ladder` names a race's ladder.

## Lines changed in existing files (all small)
- `409-season.js`: `s3MakeRace` (`ladder`), `s3VenuePeople` (next trail race, a cast member's own `look`, `cars`), the race
  card, results and `rec.miss` (`brass`), and one call each in RaceDay, Your Season and `s3UnitTrophies`.
- `400-race-series.js`, `aiStep`: `pace`, and **racers no longer get stuck**: on trails with things in the road a stopped
  racer always crawls (0.6 m/s/s). Heavy rear-drive trucks used to stop for good on the Dunes' first jump (u 979) and
  sometimes on the grid. This also applies to Test Track races on the trails and Boulder Canyon.
- `360-open-world.js`: `worldElev` calls `s3TentElev`; `worldEnter` keeps the trails' trees and rocks off the tents.

## Choices
- One lap a race: they are 5.5-8 minutes each.
- No new save fields: results are in `CAREER.events[id]` and scenes in `CAREER.story[id]`, like every other story race.
- The gold star ("what next") stays on the season; Route 9 is found through RaceDay, the scenes and the tents.
- The dune and ridge races allow 450 hp so newer trucks may enter; the field follows your power either way.

## Measured
- **Rivals finish**: race logic run without drawing (rivals only, no player), 5 fields for each ladder race and 4 runs of the duel: every rival
  finished every one. Opal: 397 s, 428, 356, 471-481, and 395 in the duel. Dex on the ridge 457-477. Slowest car 584 s.
- **A sensible truck can win** (a steering bot on the real physics, with penalties, damage and contact):

  | Race | Wins | Others |
  |---|---|---|
  | tr1 Cedar Hollow | 1998 Tacoma 385 s | built 4x4 2nd (421), FJ40 3rd (414), '81 Hilux 3rd (414, careful) and 4th (454, off the road a lot) |
  | tr2 Bayou | FJ40 395 s, Tacoma 400 s | '81 Hilux 2nd (436); the 80-series got stuck once at u 1174, and won (435) in another field |
  | tr3 Dunes | 80-series 347 s, '86 Hilux 352, Tacoma 358 | Tacoma driven carefully 2nd (364) |
  | tr4 Ridge | built 4x4 478 s, Tacoma 485 s | 80-series 3rd (482) |
  | Duel | 80-series 395 s | Tacoma on stage 1 dirt tires lost (427) |

  Most had stage 1 dirt tires; the '81 Hilux (tr1) and the built 4x4 had none added. One run per line, so expect the order to vary.
- `elev` cost against origin/main, one after the other: 34 / 31 / 34 ms per 200,000 calls against 33 / 31 / 34.
- `node tools/build.mjs --check` passes (172 cars, desktop and phone).
- In the browser: all scenes and cards, the four tents (WebGL; Cedar and the bayou on Classic, the bayou on Low, the ridge
  with touch controls and its RACES button), entry, start, results, trophy, both computer pages, the duel's car handed over, the
  Fairground and Quarry Hill tents. No errors in the console log the game keeps.
- **Old saves**: one made by origin/main in mid-season and one with the Cup and every race won both load; Opal's first scene plays.

## Not tested
- Nobody has driven a whole race by hand: the difficulty comes from bots.
- Not timed frame by frame beyond `elev`; not tried on a real phone; the voices were not listened to.
- The win and duel results in the browser were made by setting the finish, not by driving there.

## Seen, not changed
- On the desk in the unit, the Quarry Hill boot (y 1.30-1.42) overlaps the third trophy cup (y 1.36) in `s3UnitTrophies`.
