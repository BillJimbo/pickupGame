# Eight off-road cars (agent/cars-offroad)

One `defineCar` file each under `src/js/025-cars/`:
`jeep/jeepcj7` (1979 CJ-7 Renegade), `jeep/jkrubicon` (2012 Wrangler Rubicon two-door), `jeep/cherokee93` (1993 Cherokee Sport, XJ),
`misc-ford/bronco72` (1972 Bronco Sport 302), `misc-ford/bronco21` (2021 Bronco Badlands two-door, 2.3 manual),
`misc-ford/raptor11` (2011 F-150 SVT Raptor SuperCab), `misc-chevrolet/k5blazer72` (1972 K5 Blazer CST),
`misc-land-rover/defender90` (1995 NAS Defender 90). Each has a box model, its own `smooth` body, `cab3d`, a cabin line, low range,
swaps (34 pairs with other cars, both ways) and an automatic. New make badges: Jeep and Land Rover, our own drawings.

## Changes outside the car files
- `023-offroad-kit.js` (new): `offKit()`, one set of helpers that lays the same part into the box model and the smooth body: `arch`
  (any wheel opening, with flares), `tube`, `lamp`, `ramp`, `glass`, `axle`, `ifs`, `frame`, `spare`, `top`, `finish`. `K.topB` / `K.topS`
  list the parts of the removable top, ready for a `defineTops` "top off" option. No car has one yet.
- `200-smooth-bodies.js`: `smooth.archProf` (wheel openings that are not round, one outline per axle), and `rise` / `run` for leaning parts.
- `142-classic-order.js` (new) with two lines in `140-trees.js`: a true painting order for the Classic renderer, for cars with
  `shape.ordered` (`finish` sets it). Classic sorts by nearest point, which painted flat hoods over lamps and grilles. About 1.5 ms per
  car within 28 m, reused while the camera holds still beside the car. Any other car can set `ordered: true`. WebGL never uses it.
- `CABIN.cage` takes a color as well as `true` (241, 243): factory cages are black.
- `MAKE_OF` (310): `Land` is Land Rover.
- The `cabin` / `badge` fields of `defineCar` are cars-japan's commit fccc3f1, cherry-picked.
- `.claude/launch.json` in the project folder has a `cars-offroad` entry, port 8793.

## Measured
`physics(1/120)` bots: launch on the airfield (0.42 s shifts), 61 m skidpad on the training lot. The pad bot reads about 2.7% over the game's
own target on known cars (cars-japan found this), and the game aims for the real figure plus 5%, so it should read real x 1.08.
(e) = my estimate, no test found.

| Car | 0-60 | published | quarter mile | published | pad bot | real g |
|---|---|---|---|---|---|---|
| CJ-7 | 10.1 | 10.5-13 (e) | 18.1 at 75 | 17.7-18.5 (e) | 0.666 | 0.62 (e) |
| Wrangler Rubicon | 7.3 | 7.8 MotorWeek; 8.4 | 15.7 at 91 | 15.5 at 88 | 0.694 | 0.60-0.68 |
| Cherokee | 7.8 | 8.5-9 (e); 9.8 listed for a 176 hp 1996 | 16.1 at 91 | none found | 0.779 | 0.73 (e) |
| Bronco 1972 | 12.8 | 14.3-15.5 | 19.6 at 69 | none found | 0.673 | 0.64 (e) |
| Bronco 2021 | 7.2 (from 2nd) | 6.3 for the 2.7 V6 automatic; 2.3 manual not found | 15.5 at 93 | 15.0 at 91 (2.7) | 0.758 | 0.71 (2.7 Sasquatch) |
| Raptor, automatic | **8.75** | 6.6-7.2 | 16.8 at 85 | 15.2 | 0.749 | 0.70 |
| Raptor, manual swap | 7.6 | never sold | 16.3 at 89 | | | |
| K5 Blazer, manual | 10.0 | none found | 18.3 at 78 | | 0.685 | 0.64 (e) |
| K5 Blazer, automatic | 11.2 | 11 (Motor Trend, 3.73 axle) | 18.6 at 73 | 18.7 | | |
| Defender 90 | 9.5 | 10.2-10.3 Car and Driver | 17.3 at 78 | 17.6-17.8 | 0.685 | 0.64 (e) |

- **The Raptor is about 2 s slow to 60** with its factory automatic. Its power, gearing and weight are the published ones; the game's torque
  converter passes 78% (already in CLAUDE.md's follow-ups). Not tuned round, so a fix to automatics will fix it.
- **Trimmed curves:** CJ-7 x 0.88, 1972 Bronco x 0.76, Defender x 0.86. On their full ratings they were well ahead of their road tests. The
  spec text and `hp` still show the rated figures. The Bronco is still quick, because the bot shifts a column three-speed in 0.42 s.
- The other automatics, measured before the final grip and curve figures: Wrangler 7.7, Cherokee 9.2, Bronco 2021 8.1.

**Trails:** a bot (steering to a point ahead, round the listed rocks, braking for bogs and logs) lapped Cedar Hollow, Frostbite Ridge,
Sidewinder Dunes and Blackwater Bayou in all eight cars, in 4H (the Defender in its full-time drive): 32 laps, all complete, never off the
road, no damage, nothing over 96 C. Cedar Hollow took 446-482 s (the built 1985 pickup: 484). Three cars stalled once or twice there. The CJ-7
also lapped it in 4L and with the automatic. The bot is a careful driver (35 mph at most), so this shows they get round, not how they feel flat out.

## Choices
- The Raptor's manual is Bill's conversion (Super Duty ratios); it comes with its automatic. Its bed graphic is our own black blocks.
- The 2021 Bronco's crawler gear is gear 1, so all seven have keys: pull away in 2 on the road. The Blazer's 6.55 first is the same.
- No lettering or logos anywhere. The Defender's 3.54 axles carry the transfer case's 1.22 high ratio in `fd`.
- Fog lamps are plain white boxes: as lamps (`hlt`) they glared like headlights.
- In the Retro cab, `ix.screen` draws a boost readout, so only set it on turbo cars that want one.

## Checked
`car-check` passes on all eight (0 fail). Warnings left: "damagePlan not run: 140-trees.js did not load" (every car gets it on main too; run
in the browser it finds bumpers and patches on all eight), arch gaps, and tires standing outside the body, which the flares cover.
`build --check` passes (180 cars). Seen in the game: front, side, rear and cockpit in Retro and Realistic, night lamps, Classic, Graphics Low
(four cars), three trails, a start with Realistic saved, and the make filter's badges. All 34 swaps drive for two seconds.

## Known faults
- Classic: one front corner of the Cherokee still partly covers its far headlamp from some angles, and a few small trim pieces are painted in the wrong order.

## Not tested
How they sound, real touch input, frame rate in traffic, AI racing in them, story mode dealers and repairs, the open world, rolling over, dents
from real crashes, and the automatics after the last tuning.
