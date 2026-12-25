# Eight Japanese cars (agent/cars-japan)

One `defineCar` file each under `src/js/025-cars/`: `silvia/silvia15` (Silvia Spec-R S15), `fairlady-z/z33` (350Z), `lancer/evo6`
(Lancer Evolution VI), `misc-honda/s2000`, `integra/integra97` (Integra Type R, American four-lamp front), `rx-8/rx8`,
`chaser/jzx100` (Chaser Tourer V) and `gr86/gr86`. Each has a box model (117-142 boxes), its own `smooth` body, `cab3d`, cabin line,
engine swaps both ways, and `traffic` and `parked` on.

## Changes outside the car files
- `defineCar` takes two optional fields (commit fccc3f1): `cabin` (goes to `CABIN`, 241) and `badge: [make, svg]` (to `MAKE_BADGE`, 310).
  cars-euro and cars-muscle describe their own versions of the same hooks in the shared notes folder: settle on one when merging.
- `404-tops.js`: a `defineTops('s2000', ...)` entry (soft top up).
- Mitsubishi is the only new make; its badge is our own drawing (a mountain ridge in a ring).

## Measured
Scripted `physics(1/120)`: a manual launch on the airfield (0.42 s shifts, launch at 5,500 rpm), and a 61 m skidpad on the training
lot. The pad bot reads about 2.7% above the game's own target on known cars (Miata, S13, R34), and the game aims for the real figure plus
5%, so "aim" x 1.08 is what it should read. "Real" is a magazine figure found by search, or marked: (m) from memory, not looked up;
(e) an estimate, no test found.

| Car | 0-60 | real | quarter mile | real | pad bot | aim, real g |
|---|---|---|---|---|---|---|
| Silvia S15 | 6.0 | 5.5-6 (e) | 14.7 at 103 | about 14.3 (e) | 0.947 | 0.88 (e) |
| 350Z | 5.4 | 5.4 CR, 6.6 MotorWeek | 14.1 at 106 | 14.0 CR, 15.2 MotorWeek | 0.948 | 0.88 (m) |
| Evo VI | 6.3 | 4.4 (0-62, Autocar) to 5.0 | 14.4 at 105 | 14.4 at 110 | 0.986 | 0.92 (e) |
| S2000 | 5.8 | 5.2 MT, 5.8 C/D, 6.5 MotorWeek | 14.4 at 102 | 13.8, 14.4, 14.9 | 0.981 | 0.90 (m); MT 0.96 |
| Integra Type R | 6.6 | 6.6 MT (6.2-7.0) | 15.2 at 96 | 15.1 at 94 MT | 0.945 | 0.88 (e); MT 0.92 for a 1998 |
| RX-8 | 6.0 | 5.9 (m), 6.7 CR | 14.5 at 99 | 14.5 (m), 15.2 CR | 0.974 | 0.90 (m) |
| Chaser JZX100 | 6.1 | about 6 (e) | 14.7 at 105 | about 14.3 (e) | 0.910 | 0.84 (e) |
| GR86 | 5.5 | 5.4 | 14.3 at 102 | 13.9 at 101 | 1.031 | 0.95 Edmunds (automatic), 0.98 on a manual |

- **The Evo is 1.3 s or more slow to 60.** Its power, gearing and grip are the published ones; the turbo and launch model is the
  likely cause, which is the drivetrain agent's job. Nothing was tuned to hide it.
- The Chaser's final drive is 3.727 from two parts and spec listings; some sources say 3.909. Its weight (1,460 kg) is from memory.

## Choices
- The rotary RX-8 uses the `k20` engine voice, as the two RX-7s do (there is no rotary voice), and `cyl: 4`.
- The S15 comes with the Aero wing. The S2000 seats are part kind `xb` with `car.cols` (red leather).
- The Evo and S2000 have no automatic option, as in real life. The Type R never had one either; its `autoBox` is the plain Integra's.
- On a white car a lamp needs a dark surround (trim patch under it) or it vanishes.
- `cab3d`: no rear glass box may be taller than the windshield pane, or `cabGeom` takes it for the windshield.

## Checked
`car-check` passes on all eight; its one warning ("damagePlan not run: 140-trees.js did not load") also appears on `wrc99`.
`build --check` passes (180 cars). Seen in the game from front, side, rear and cockpit in Retro and Realistic. Every engine swap in and
out drives for two seconds. Soft top seen in both models. The Classic renderer (S2000, RX-8 and Silvia only) draws some boxes in the wrong order, the same as it
does on the Miata, WRC99 and FD.

## Not tested
Damage on these cars, the automatics' times, how they sound, night lamps, touch controls, Graphics on Low, AI racing, and
traffic and parked use beyond being in the lists.
