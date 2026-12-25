# damage2: dents on other cars, and panel-by-panel repairs (for `notes/damage-fuel-and-wear.md`)

**Other cars bend too** (`src/js/144-other-dents.js`). Race rivals, open-world and town traffic, the drivers practicing on
the tracks, Midnight City's traffic and parked cars (Downtown, Maple Grove, Willow Bend) dent, hang or lose bumpers, smash
lamps and crack glass where they are hit, by the same code as your car (`addDent` and `dentBreak` in 143 take an optional other car `T`).
- `dentOther(c, nx, ny, sp, u, at)`: (nx, ny) is the way THAT car was pushed. `dentByYou(c, nx, ny, sp, end, at)`: the same when
  you hit it, `end` being which end of your car touched. `at`: its pose, for a racer (`aiPose`), which keeps no x, y itself.
- `DENT_CAR = c` right before `drawOther(...)` draws its dents. Whoever reuses a car object for a new car sets `c.dents = null`.
- Up to 5 dents a car, gone with the next drive (`c.dentRun` against `S.dentRun`). Looks only: their driving is unchanged.
- In Midnight City a rival that hits traffic dents both. Rivals do not touch each other in the game, so they never dent each other.
- Cost: `dentQuad` keeps its tiles per face (`st.faces`), so a frame only places them; another car's tiles get bigger with distance
  (`DENT_CELL`) and its undented ones are merged; nothing past 160 m (96 on Low).

**Repairs a panel at a time** (`src/js/321-panel-repairs.js`). "Crash damage" in Bill's Shop, only on a car with dents: a small
map of the car, a price for each bent panel (`PANEL_JOBS`: 10 body areas, headlights, tail lights, glass), and "Beat it roughly straight".
- A repaired panel is a bit in each dent's `q[10]` (order: `DENT_PANELS`, **never reorder, it is in saves**). `dentKeep` in 143 and
  `dKeep` in 203's shader fade the dent out on that panel: change both together. `q[11]` is the depth as hit, for what it broke.
- Price: the panel's share of `car.dentLoss` at 10% over the Bodywork price, with a minimum, and it gives that share of body
  condition back. So one panel is cheaper than Bodywork and all of them are not. Wear the car was bought with is left to Bodywork.
- Rough: about 30% of the price for 30% of the condition, once per dent. Dents go to 40% depth; scrapes, lamps, glass and lost bumpers stay.
- Career act `panel` (data-kind = panel id or `rough`) through `crApplyJob` and `s3Gate`. In the story you order the panel on
  CrankCase (`panel:<id>`, under Repair kits) and fit it; bumpers and glass need Bolt-ons, lamps Basics, the rest Bodywork. Rough needs
  only Basics and the socket set, and is free in your own unit.

**Measured.** 20 rivals in view with 5 dents each: Retro 1.7 to 3.1 ms a frame, Realistic no slower than clean within noise (one run
+0.5 ms). Own car against `origin/main`: 238,125 numbers (dents, state, tiles) on 129 cars agree within 0.0001, and 3 s of coasting on a
one-sided wreck is identical, with no drift to the side. 129 cars x 4 random wrecks: every repair works, ends straight, and returns exactly the crash's loss.
Checked: save and reload with a part-repaired car, dents in the old 10-number form, real clicks in the career shop, the story from order to fitting.

**Not tested:** a full race or a long drive by hand; holding E in the story's garage (the finish was called directly); touch;
the practice drivers' and Willow Bend's parked cars on screen (same calls as the ones checked); multiplayer rivals, which stay undented.
