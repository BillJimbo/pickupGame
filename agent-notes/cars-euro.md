# Eight European cars (agent/cars-euro)

One `defineCar` file each under `src/js/025-cars/`: `bmw-m3/e30m3`, `bmw-m3/e36m3`, `bmw-m3/e46m3`, `bmw-m5/e39m5`,
`misc-porsche/p944t`, `misc-audi/quattro83`, `misc-volvo/volvo242t`, `misc-mercedes/merc190e`. Each has a box model (119-162 boxes),
its own `smooth` body, `cab3d`, cabin line and engine swaps. All are in `traffic` and `parked` except the E30, which is too rare.

## Changes outside the car files
Only the `cabin` and `badge` fields of `defineCar`, taken exactly from agent/cars-japan (fccc3f1: 020, 241, 310). This branch's
own first version of them is gone, so the two branches have the same three files.
Badges, all our own drawings: BMW (twin grille; replaces the old roundel lookalike, so the R 1250 GS gets it too), Audi (four
driven wheels), Volvo (a flying brick), Mercedes-Benz (an upright grille).

## Measured
Same bots as cars-japan: a manual launch on the airfield (0.42 s shifts) and a 61 m skidpad. The game aims for the real grip plus 5%
and the pad bot reads 2.7% high, so "aim" is the real figure x 1.08. (m) = from memory, not looked up; (e) = an estimate, no test
found. The looked-up figures come from search summaries that mostly quote the magazines secondhand (forums, spec databases).

| Car | 0-60 | real | quarter mile | real | pad bot | aim, real g |
|---|---|---|---|---|---|---|
| M3 E30 | 7.1 | 6.9 C/D, 7.1 R&T | 15.4 at 94 | 15.2 at 92 C/D, 15.4 at 91 R&T | 0.900 | 0.89, 0.82 R&T |
| M3 E36 | 6.4 | 5.6 C/D, 5.9 | 14.8 at 99 | 14.3 at 98 C/D | 0.916 | 0.93, 0.86 C/D |
| M3 E46 | 5.2 | 4.8 (KBB), 5.0 MotorWeek, 5.3 Edmunds | 13.8 at 107 | 13.5 at 107 MotorWeek | 0.947 | 0.95, 0.87-0.89 |
| M5 E39 | 5.3 | 4.8 | 13.9 at 108 | 13.3 at 108 C/D | 0.917 | 0.92-0.98, 0.85 (estimate) to 0.91 |
| 944 Turbo | 7.0 | 6.0 R&T | 15.5 at 99 | 14.6 at 97.5 R&T | 0.945 | 0.97, 0.90 R&T |
| Quattro (Euro, 197 hp) | 7.7 | about 7 (m); US 160 hp car 7.8-7.9 | 15.8 at 94 | US car 15.8-16.1 at 85-86 | 0.880 | 0.88, 0.81 (e) |
| 242 Turbo | 8.6 | 8.6 (a database entry) | 16.6 at 86 | not found | 0.843 | 0.83, 0.77 (e) |
| 190E 2.5-16 | 6.4 | 0-62 7.5 (factory) | 15.2 at 96 | not found | 0.877 | 0.88, 0.81 (e) |

- **The 944 Turbo is a second slow to 60, the quattro about 0.7 s, the E36 0.5-0.8 s.** Trap speeds are right or high, so power and weight
  are fine and the time is lost at the start: launch and turbo spool, the drivetrain agent's job. Nothing was tuned to hide it.
- The 190E is quicker than the factory figure, which was conservative and is to 62 mph, not 60.
- Specs looked up: the 190E's gears, axle, torque and size; the M5's 3.15 axle, power and weight; the 944's times. The rest of the
  gearing, weights and dimensions are from memory; the searches did not confirm them.

## Choices
- The Quattro is the European car (the 160 hp US one is the only one with published US tests). The 242 is the intercooled 1984 US car;
  its four-speed with overdrive plays as a five-speed. The 190E is the 204 PS car without a catalyst.
- The 190E's real gearbox is a dogleg (first down and left). The game has no such gate and adding one means editing the shared
  `GATES`, so it uses `l5`.
- Voices: `i6na` for the two sixes, `sbc` for the M5 (the game picks `flat8` only above 7,500 rpm), `audi5` for the Quattro.
- Smooth bodies: a blunt nose tip draws as dark underbody (`smGen`'s bottom rows close up there), so the E36, E46, M5 and 944 start
  their decals with a paint patch over it. Two lamp patches on top of each other need different `off` values or they flicker. On a very
  square tail (tail power 5 or more) a patch across the middle stretches: make plates and badges `parts` boxes.

## Checked
`car-check` passes on all eight; its one warning ("damagePlan not run: 140-trees.js did not load") is the tool's, and `damagePlan`
runs on all eight in the game. `build --check` passes (180 cars). Front, side, rear, cockpit and night front seen for each in the game,
the outside views in Retro and Realistic. All 23 swaps drive for two seconds. Low graphics seen on the last four.
Classic renderer seen on the four BMWs: some boxes draw in the wrong order and hide the lamps, as cars-japan found on older cars.

## Not tested
Crash damage in play, the automatics' times, how they sound, touch controls, AI racing, traffic beyond being in the lists.
