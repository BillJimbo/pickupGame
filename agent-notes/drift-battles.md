# Drift battles (branch `agent/drift-battles`)

AI cars that really drift, tandem battles judged on angle, line and closeness, a Test Track mode, a career series, and a side
story with a new rival, Kit Calloway.

## Files
- `src/js/403-drift-battles.js` (new): the drifting driver, the judges, the battle, the Test Track mode, the career series.
- `src/js/409-z-drift-story.js` (new): the story: class, venue, Kit, four battles, four scenes with three pictures.
- Small hooks: `090-physics.js` (no "Ease off the throttle" tip at the drift park), `150-wheels.js` (`dbWheels`),
  `370-test-track-runs.js` (mode `battle`), `400-race-series.js` (`aiPose`, `startEvent`, `eventTick`, `payFor`),
  `403-drift.js` (`driftHud` hands over to `dbHud`), `409-season.js` (two lines: `s3PrizeText`, `s3LapText`),
  `src/index.html` (Drift battle button, `#battlePick`).

## How it works
- **Driver** (`dc...`): `dcPlan()` turns the painted zones into a line, an angle and a curvature round the lap. `dcStep(c, dt, want)`
  runs a two-axle tire model and a driver that kicks the tail out, countersteers and holds it. `DC_HELP` is a small steadying
  hand; without it one bump became a spin. `dcSpeed` is the quickest it can go sideways. About 23 microseconds a step.
- **Judges** (`dj...`): `DJ_WEIGHT` (lead: angle 60%, line 40%; chase: 35%, 20%, closeness 45%). A spin halves the zone, a hit
  costs the one behind 6 marks, leading at a crawl loses marks. `DB_TIE`: within 1.5 marks both runs are driven once more.
- **Battle**: `RX.db`. `dbStart` > `dbLineUp` > `dbTick` > `dbRunOver` > `dbFinish`. The normal finishes sort by time, so
  `dbFinish` gives the winner the earlier time, then swaps the table of times for the marks.
- **Fairness**: a leading rival waits if you drop back; weak rivals lose their slide now and then (`dbLapses`); `dbHelp` is a small
  anti-spin help for the player, in battles only; `dbEase` takes 0.06 off the rival's skill per loss in a row (at most 0.36).
- **Career**: `DB_SERIES` (`driftb`, events `db1`-`db4`, Special), pushed to `SERIES` and `EVENTS`. The prizes are what is paid
  (400 has already halved its own by then). Second place pays 15%, like a drag.
- **Story**: `S3_DRIFT` (`kd1`-`kd4`), "On the side" once the Rookie Cup is won; the last is for Kit's 240SX. `s3VenuePeople` is
  wrapped to put Kit and the car at the tent. `dbStoryFinish` calls the race a strip for a moment, so only the winner is paid.
- **Saves**: no new save key. The only new field is `dbMiss` (losses in a row) on an event's record; missing means 0.
- No new keys and no new `CFG` fields.

## Measured
- AI alone, 3 cars at 3 skills, 2 laps each: no spins, never off the road, 33-38 degrees average in the zones, sideways 75% of a lap.
- The player in these tests is a clumsy keyboard bot (taps, 0.12 s late). Final settings, 10 battles: skill 0.15 won 2 of 2;
  0.3 won 3 of 4; 0.45 in rain lost 2 of 2; 0.65 lost 27 to 57; 0.15 in snow lost 6 to 18. No rival spun or left the road.
- Browser: Test Track, career (`db1`) and story (`kd1`, `kd2` lost twice then won, `kd4`) battles run from start to result, from a
  career save and a story save made by the build this branch started from. No console errors.
- Looked at: WebGL Full, Classic on Low, the 3D cab, chase view, an 812 x 375 touch layout, the tent, the scenes.
- `node tools/build.mjs --check` passes, desktop and phone.

## Not tested, or worth knowing
- No person has played it. Difficulty is tuned on the bot only: the numbers are `skill` in `DB_SERIES` and `S3_DRIFT`, and `DB_LEVELS`.
- Winning Kit's car with room in the unit was not run (with a full unit it pays cash, which was).
- `db2`-`db4`, `kd3`, the champion's cash and the scenes after the first were not played through. Sound was not listened to.
- Several messages at once can cover the score at the top of the screen.
- Hitting walls and the rival damages your own car in the career and the story, as in any race.
- Merging: `agent/trail-story` and `agent/damage2` also touch the story. Overlap is likely only in `409-season.js` (two lines).
