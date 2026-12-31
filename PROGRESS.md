# Progress — Emberlight

## Active queue — [The Descent Q70–Q100](docs/DESCENT.md)

Build playable dungeon exploration. First read the contract and first open
row there. The previous Q31–Q100 self-assignment policy is retired.
Q73 delivered. Enter the Scriptorium on the northern route with E.
Survive four Shades to reopen the door or retry from the death screen.
Next Q74 adds a boon choice and a second encounter. Historical notes follow.

Q69 done (2026-12-31): Brute wind-up aim line ran the 60px
`BRUTE_CHARGE_RANGE` trigger distance, not charge travel
(`speed x 3.5 x 0.5` = 53.55–88.36px across spawn 0.9–1.1x and
Swift-elite speeds). Probe `scripts/q69-brute-aim-probe.mjs`:
before flat 60.00px at all speeds; after exact travel at all
five. Render-only fix in `src/render.js` (like the Q61/Q68
dart/skitter lines). Pin test in `tests/render.test.mjs`.
`npm run verify` 615/615, 0 skipped.
Next at handoff: Q70, walk from the courtyard into the flooded archive.
Q68 done (2026-12-31): Skitter wind-up aim line ran the 130px
`SKITTER_LUNGE_RANGE` trigger distance, not lunge travel
(`speed x 2.6 x 0.35s` = 107.38px at base 118, 144.96px for a
Swift elite). Probe `scripts/q68-skitter-aim-probe.mjs`: before
130.00px at both speeds; after exact travel at both. Render-only
fix in `src/render.js` (like the Q61 dart line). Pin test in
`tests/render.test.mjs`. `npm run verify` 615/615, 0 skipped.
Next: Q69 (review fresh evidence).
Q67 done (2026-12-31): Sunfall/farfall/scour flash outlines
ignored evolution stacks — render drew base radii 70/65/220
while the simulation hits at derived sunfallRadius /
farfallRadius / scourRange (100/95/240 at 2/2/1 stacks).
Probe `scripts/q67-derived-flash-probe.mjs`: before, derived
radii absent; after, drawn. Fix in `src/render.js` only
(derivedStats, unused base imports dropped). Pin test in
`tests/render.test.mjs`. `npm run verify` 615/615, 0 skipped.
Next: Q68 (review fresh evidence).
Q66 done (2026-12-31): Pause-detail dash total ignored Swift
Dash - `renderPauseDetail()` printed the base `DASH_COOLDOWN`
(2.6s) while `derivedStats().dashCd` falls to 1.69/1.10/0.80s
at 1/2/4 stacks. Probe `scripts/q66-dash-pause-probe.mjs`:
before "Dash 1.0s of 2.6s" at every level, after 1.7/1.1/0.8s.
Fix in `src/main.js` only (derived cap, unused import dropped).
Pin test in `tests/main.test.mjs`. `npm run verify` 614/614,
0 skipped. Next: Q67 (review fresh evidence).
Q65 done (2026-12-31): Evolution was silent — the Q62 probe sampled
only 14 event types and missed `evolution` (banner only, no audio
case). Exhaustive audit `scripts/q65-audio-audit-probe.mjs` (all 65
emitted/`play()` types): 1/65 silent before, 0/65 after. Fix in
`src/audio.js` only: bright rising arpeggio 587/740/880, unthrottled
like `boon`. Pin test in `tests/audio.test.mjs`. `npm run verify`
613/613, 0 skipped. Next: Q66 (review fresh evidence).
Q64 done (2026-12-31): Attack-flash gap — flare, spark, lash and
reprisal were the only attacks with no post-darkness flash
outline (audio + knockback only, non-kill hits invisible).
Probe `scripts/q64-flash-gap-probe.mjs`: all four fired with
`*Flash` undefined (pulse control 0.22). Fix in
`src/game/game.js` + `src/game/constants.js` + `src/render.js`:
sim records flash + geometry (flare aim, spark trail, lash hit
points, reprisal ring), decaying in `update()`; render draws
cone/polyline/rings/burst post-darkness, in `FLASH_FIELDS`.
Pin tests in `tests/attack-flash.test.mjs`. `npm run verify`
612/612, 0 skipped. Next: Q65 (review fresh evidence).
Q63 done (2026-12-31): Spark ledger cost — Arc Web lowers the
spark debit to 4 but `ATTACK_TRACKING` carried the fixed 6, so the
Q18 ledger, Q04 tally and HUD "Last −6 Spark" overstated every
Arc Web fire by 2. Probe `scripts/spark-ledger-q63-probe.mjs`:
arc-web=1 recorded 6, debited ~4.04 (incl. drain). Fix in
`src/game/game.js` only: `emit()` honours a caller-supplied actual
`cost`, `doSpark()` passes its debited cost. Pin test in
`tests/stormkeeper.test.mjs`. `npm run verify` see CHANGELOG.
Next: Q64 (review fresh evidence).
Q62 done (2026-12-31): Silent audio cues — seven emitted events
(echo, flare, lash, spark, split, steal, trail) had no tone in
`audio.js` (echo/flare/lash/spark were throttled but caseless;
split/steal/trail were in neither). Probe
`scripts/audio-silent-q62-probe.mjs`: 7/14 silent before, 0/14
after. Fix in `src/audio.js` only: one distinct tone each, and
split/steal/trail added to REPETITIVE_EVENTS. Pin tests in
`tests/audio.test.mjs`. `npm run verify` 609/609, 0 skipped.
Next: Q63 (review fresh evidence).
Q61 done (2026-12-31): Dart wind-up aim line. The dart was the
one telegraphed enemy with no direction cue (ring only; burst
locks toward the player only at wind-up expiry). Probe
`scripts/dart-q61-probe.mjs`: stationary -2 HP, sidestep during
wind-up -1 (tracking), sidestep throughout/after lock 0.
Render-only fix in `src/render.js`: wind-up aim line toward the
player, length = speed x DART_BURST_FACTOR x DART_BURST_TIME,
ignoring stale dartDx/dartDy. Pin test in
`tests/render.test.mjs`. `npm run verify` 607/607, 0 skipped.
Next: Q62 (review fresh evidence).
Q60 done (2026-12-31): Daily rollover - a stored record dated
after today is no longer clobbered by a clock-back run. Probe
`scripts/daily-q60-probe.mjs`: before, best 900/wave 20 became
100/3 and streak reset; fix in `src/game/daily.js` only
(`recordDailyResult` preserves future-dated date/streak, best
still improves). Pin test in `tests/daily.test.mjs`.
`npm run verify` see CHANGELOG. Next: Q61 (review fresh evidence).
Q59 done (2026-12-31): First-run settings now seed from the OS
`prefers-reduced-motion` preference. Probe
`scripts/reduced-motion-q59-probe.mjs`: before, `os-reduce` was
identical to `os-no-preference` (shake On, Effects Full). Fix in
`src/main.js` only: guarded `prefersReducedMotion()`; seeded
value (shake off / FX reduced, else shake on / FX full) is both
the absent-key default and the Q58 damaged-value fallback, stored
booleans still win, seed never persisted. Pin tests:
`tests/reduced-motion.test.mjs` (3 scenarios). `npm run verify`
605/605, 0 skipped. Next: Q60 (review fresh evidence).
Q58 done (2026-12-31): Damaged-save coercion in `main.js` (the
pure meta/records/daily modules already sanitize; the ad-hoc
best/settings reads did not). Probe `scripts/persistence-q58-probe.mjs`:
string `"false"` flipped mute/shake/reduced-FX on, HUD showed
`Best abc` / `Best wave -5`, game over printed `Best score NaN`
and stored `null`. Fix: `cleanFlag` for settings, `storedBest`
for best/bestWave at all four read sites. Pin test:
`tests/persistence.test.mjs`. `npm run verify` 602/602, 0 skipped.
Next: Q59 (first-run `prefers-reduced-motion` seeding).
Q57 done (2026-12-31): Measurement-only — fair damage / boss
transitions. Forced waves 5/10/15 (seeds 1–20): boss spawn never
<196 px, 0 first-second boss-nearest hurts; hurt totals on 10/15
(110/109) match non-boss controls 9/14 (113/113), so forced-wave
deaths are add density. Enrage+summon same step 0/15. Pin tests in
`tests/boss-transitions.test.mjs` (spawn ≥160 px, `startWave` clears
shots, enraged lone boss cannot catch a fleeing player).
`npm run verify` see CHANGELOG. Next: Q58 (fresh evidence outside
boss transitions / ring family).
Q56 done (2026-12-31): Measurement-only — restart integrity and
boon-draft distribution, outside the ring family.
`scripts/restart-q56-probe.mjs`: after a dirty 150 s run (wave 5,
98 kills, four boon stacks) `startGame(42)` matched a fresh
`Game(42)` snapshot exactly, RNG position included.
`scripts/boon-draft-q56-probe.mjs` (2,000 rolls/pool): 0 dupes,
damaging and EPIC_EVERY guarantees held (already pinned in
`tests/game.test.mjs`). Pin test: `tests/restart.test.mjs`.
`npm run verify` 598/598, 0 skipped. Next: Q57 (fair damage /
boss transitions).
Q55 done (2026-12-31): Measurement-only — first minute
healthy outside the ring family. `scripts/first-minute-q55-probe.mjs`
(standard bot, seeds 1–20 × 60 s): first boon 11.0–26.0 s
(median 20.3), all seeds reach wave 3, 0 deaths, pulse
charge-gated median 0.4% (max 2.6%), ≤6 zero-charge steps,
6–10 pulses/run. Flee-only variant (no brazier seeking):
charge-gated ~63%, 12/20 deaths — missing brazier policy,
not the game, so no balance change. Pin test:
`tests/first-minute.test.mjs`. `npm run verify` 597/597,
0 skipped. Next: Q56 (first unchecked in QUALITY-30.md).
Q54 done (2026-12-31): Measurement-only — rear rings are
density-starved too. `scripts/tail-wake-q54-probe.mjs`
(seeds 1–3, 180 s): tail/wake fire 1× each in 20 full-loadout
seeds but 2/4/4 and 11/10/13 in pulse+shape isolation; full-
loadout pre-step occupancy also caps at ≤1. Paired MIN 2→1
(`scripts/tail-wake-q54-paired.mjs`, seeds 1–20): tail+wake
2→183 fires but other fires 3,444→3,259, deaths 6→10,
median kills 126→120 — steals ~1:1, constants reverted.
Pin test: tail and wake fire in live-bot isolation, seed 1.
Next: Q55 review fresh evidence outside the ring family
(do not re-attempt ring widening/MIN/dispatch without new
evidence).
Q53 done (2026-12-31): Measurement-only — not dispatch
depletion. `scripts/dispatch-depletion-q53-probe.mjs` (seeds
1–20 × 180 s, full loadout, flee bot): all eight zero-fire
shapes were called ~71k times (~53k resource-passing) with
passes = 0 and max count 1 (envelop max 2 quadrants); the
pre-step proxy also capped at 0–17 passes per shape. Band
density at pulseCd>0, not earlier fires, is the cause, so no
dispatch-order change was tested. Pin test: all eight reached
by dispatch ≥500× on seed 1. Next: Q54 review fresh evidence
(the eight rings are density-starved; do not re-attempt
uniform widening or reorder without new evidence).
Q52 done (2026-12-31): Measurement-only — envelop's four-quadrant
gate is reachable only in isolation (hold 1/0/1, flee/approach 0),
and full-loadout dispatch-time occupancy caps at 2 quadrants
(earlier attacks deplete the band first), so a 3-quadrant gate
was a byte-identical no-op in seeds 1–20 and was reverted. Pin
test: envelop fires in hold-bot isolation, seed 1. Next: Q53
full-loadout dispatch-time occupancy for all eight shapes.
Q51 done (2026-12-31): Measurement-only — uniform outer → 220
for the eight zero-fire rings paired-tested (`scripts/ring-eight-q51-probe.mjs`,
seeds 1–20 × 180 s, same bot/policy): fires 0 → 56 (7 of 8 shapes,
envelop still 0) but other-attack fires 3,446 → 3,259, ring
family 532 → 484, deaths 6 → 7, median kills 126 → 124 (better
4 / worse 3 / tied 13) — widening steals from live shapes, so
constants reverted. Pin test: flank/emberx fire in live-bot
isolation. Next: Q52 envelop four-quadrant gate occupancy.
Q50 done (2026-12-31): Whole-loop audit (measurement-only,
`docs/Q50-audit.md`). Default pool seeds 1–20 × 180 s: deaths
6/20, median kills 126, wave 6, low-charge 51.4 s; ring 532
fires / 41,011 opportunities (0.013) — identical to Q48,
chaotically below Q40's fresh 578. Short builds deaths 0–4/20,
wave 6–7, kills 127–132, first boon ~21 s; stormkeeper stays
closed (2/20). `npm run verify` 592/592, 0 skipped, 0 page
errors at 3 viewports. Top risks: (1) eight non-polygon rings
still 0 fires full-loadout, (2) no human playtest, (3)
long-run ceiling since Q41. Next: Q51 uniform-lever paired
test for the eight rings.
Q49 done (2026-12-31): Measurement-only. Crowd-preserving
bots (hold / approach-centroid, seeds 1–3, 180 s) still give 0
fires for all eight Q48 shapes in the full loadout; pre-dispatch
gate occupancy is 0–2 passes (maxCount ≤1 for five shapes) vs
isolation passes tracking fires — pulse one-shots + ~1 s spawn
trickle keep outer-band density at ≤1, so the MIN=2 narrow-band
gate fails before dispatch. No widening/MIN change (Q44/Q48
whack-a-mole precedent). Pin test: backdraft/pincer/diamond/
broadside fire in hold-bot isolation on seeds 1–3.
`npm run verify` 592/592, 0 skipped. Next: Q50 whole-loop audit.
Q48 done (2026-12-31): Measurement-only. Fresh
`attack-redundancy` (seeds 1–20 × 180 s, full loadout): eight
non-polygon ring shapes fired 0× in 20 seeds (cross, backdraft,
flank, emberx, envelop, pincer, diamond, broadside) despite
~1,414 eligible epochs each. Dispatch-time probe
`scripts/ring-starvation-q48-probe.mjs`: each tried ~2,600–2,800×
per seed, gate never passing, yet pulse+shape alone fires 1–7×
(envelop 0/0/0 even isolated — four-quadrant gate needs a surround
the flee bot never makes); bisect shows no single added attack
suppresses cross — cumulative crowd thinning, not one defect, so
no widening (Q44 whack-a-mole precedent). Pin test in
`tests/isolation.test.mjs`. Next: Q49 (crowd-preserving bot test
to separate bot artefact from geometry).
Q47 done (2026-12-31): Octagon free windows were geometry-starved.
`scripts/octagon-q47-probe.mjs` (seeds 4–6, 180 s, pulse + family
only): octagon got 431–1,570 resource-passing turns but `resGe2` was
0/0/2 (fires 0/0/2; all 411–746 `anyGe2` occupancies were
`polygonRingCd`-blocked), and r250/r260 counterfactuals still gave 0
— unnormalized diagonal strips put the diagonal vertices at
240/√2 ≈ 170px. Normalized-diagonal counterfactual at 240 gave
27/7/38. Fix: `doOctagon` now uses `OCTAGON_BAND_AXES` (normalized
diagonals, every vertex at range); Octring keeps `OCTAGON_AXES`;
`render.js` draws diagonal vertices at `r*SQRT1_2`. After: octagon
6/4/5 on seeds 4–6 and 1/2/3 on seeds 1–3, `resGe2` == fires on all
six seeds; family totals 17/16/21 (was 20/20/18) — seed variance, no
other shape's geometry changed. Pin test in `tests/polygon.test.mjs`;
two diagonal fixtures re-placed/silenced. `npm run verify` 590/590,
0 skipped. Next: Q48 (review fresh evidence).
Q46 done (2026-12-31): Fresh-seed re-measure, measurement-only.
`scripts/polygon-q46-probe.mjs` (seeds 4–6, 180 s, pulse + family
only): all seven annuli fire every seed (frame 3/3/3, hexring 4/2/3,
octring 2/1/1, decagon 2/3/3, dodecagon 2/3/1, tetradecagon 2/3/1,
hexadecagon 2/2/1; family totals 20/20/18 vs Q45 seeds 1–3: 22/18/20).
Occupancy abundant (`anyGe2` ~1,300–2,200/shape) but the 4.5 s shared
`polygonRingCd` leaves only 1–4 free `resGe2` chances per shape, all
converting; hexadecagon's free chances were 100% contested by other
annuli, so 2/2/1 is rotation variance, not a subset/geometry defect —
no widening (Q44 whack-a-mole precedent). Pin test walks all ten
shapes through one contested spot in cursor order. `npm run verify`
589/589, 0 skipped. Next: Q47 (octagon 0/0/2 on fresh seeds 4–6).
Q45 done (2026-12-31): Fresh-evidence review; strongest measured
problem was the four remaining thin annuli (frame/hexring/octring/
decagon) at outer 190. Dispatch-time probe
(`scripts/polygon-q45-probe.mjs`, seeds 1–3, 180 s, pulse + family
only): dispatch equal (~1,260–1,330 resource-passing/seed for all
six probed shapes) but resource-passing ≥2 was 0–2 (frame 0/1/0,
octring 0/0/0 fires) vs 3–4 for the 220 controls. Uniform 220:
frame 4/3/5, hexring 3/4/3, decagon 5/2/4, but octring stayed
0/2/1 (strict subset of Hexring at equal outer, as Octagon of Hex
in Q43) so octring alone went to 240: 1/3/2. Family totals
22/18/20 (was 16/16/17). Pin test in `tests/polygon.test.mjs`;
fourteen fixtures re-placed/silenced. `npm run verify` 588/588,
0 skipped. Next: Q46 (re-measure family on fresh seeds 4–6).
Q44 done (2026-12-31): Thin-annulus outer edge 190 → 220 (all three).
Dispatch-time probe (`scripts/hexadecagon-q44-probe.mjs`, seeds 1–3,
180 s, pulse + family only): dispatch equal (1,137–1,925
resource-passing/seed for all four shapes); ≥2 occupancies clustered
during cooldown (1,181–1,624 `anyGe2`) but resource-passing ≥2 was
0–2 (hexadecagon 0/0/0). Inner-edge lowering did nothing (0–3);
outer 210 gave 5–23, 220 gave 17–47 chances. Staged widening was
whack-a-mole; uniform 220 distributes via rotation. After: dodecagon
3/3/3, tetradecagon 3/2/3, hexadecagon 3/1/1 (was 0/0/1, 0/0/1,
0/0/0), family totals 16/16/17 (was 15/17/18). Pin test in
`tests/polygon.test.mjs`; fifteen fixtures re-placed/silenced.
`npm run verify` 587/587, 0 skipped. Next: Q45 (review fresh evidence).
Q43 done (2026-12-31): Octagon re-measured after hex widening.
`scripts/octagon-q43-probe.mjs` (seeds 1–3, 180 s, pulse + family
only): hex at 220 made octagon a strict subset, so all 117–363
≥2 occupancies landed while `polygonRingCd > 0` and 0 on
cooldown-free steps (dispatch equal, ~1,700/seed). `OCTAGON_RANGE`
220 → 240 (235 left seed 1 at 0; normalization would desync
render.js's r/2 vertices). After: octagon 3/1/3 (was 0/0/0),
family totals 15/17/18 (was 16/16/18). Pin test in
`tests/polygon.test.mjs`; six isolating fixtures re-placed/silenced.
`npm run verify` 586/586, 0 skipped. Next: Q44 (hexadecagon
0/0/0, dodecagon/tetradecagon 0–1 in post-Q43 probe).
Q42 done (2026-12-31): Hex band geometry. Dispatch-time probe
(`scripts/hex-q42-probe.mjs`, seeds 1–3, 180 s, pulse + family only):
dispatch equal (resourcePass ~1,700/seed; hex ge2 == fires 0/2/0);
190 put the diagonal vertex at ~134px, on the 130px pulse circle.
Normalizing the diagonal alone gave 0/3/1 ≥2 chances; range 220 gave
41/50/37. `HEX_RANGE` 190 → 220 (diagonal vertex ~156px, as Q39).
After: hex fires 5/2/6, family totals 16/16/18 (was 22/17/14). Pin
test in `tests/polygon.test.mjs`; three isolating fixtures
re-placed/silenced. `npm run verify` 585/585, 0 skipped. Next: Q43
(octagon 0/0/0 in the post-Q42 probe).
Q41 done (2026-12-31): Long-run ceiling re-check (measurement-only,
`scripts/longrun-q41-probe.mjs`, seeds 1/7/42 × ≤900 s). Baseline
15/15 deaths, median 309.1 s (Q32: 305.4 s), wave 10, kills 290,
median hurts 5 — unchanged by Q31/Q38/Q39. 65/71 hurts land at
charge <25; a threat-first bot (flee when enemy <70 px instead of
chasing a brazier) lifts median to 425.7 s, kills 386, wave 12,
14/15 paired seeds better, yet still 15/15 deaths with more hurts
(79) — the bot's brazier-chase override, not unfair damage.
Low-charge attack unlocking was already tested worse at Q19; free
dash at 220 px/s vs ≤44 px/s husks/brutes plus the Q37 guide mean
no balance change. Regression test pins the low-charge dash escape
from a husk. `npm run verify` 584/584, 0 skipped. Next: Q42 hex
weakest family shape.
Q40 done (2026-12-31): Whole-loop audit (measurement-only,
`docs/Q40-audit.md`). Default pool seeds 1–20 × 180 s: deaths
5/20, median kills 128, wave 6, low-charge 48.5 s; short builds
deaths 0–4/20 (guardian 0/20, stormkeeper 4/20, kills 127–132)
— Q29 stormkeeper deficit closed at 180 s. Browser 8 tests ok
at 3 viewports, 0 page errors; `npm run verify` 583/583, 0
skipped. Q30 audit-text figures found not reproducible from
HEAD baseline or fresh run (recorded in audit). Top risks:
(1) long-run ceiling unmeasured since Q32, (2) hex weakest
family shape, (3) no human playtest. Next: Q41 long-run re-check.
Q39 done (2026-12-31): Octagon band geometry. Dispatch-time
probe (`scripts/octagon-q39-probe.mjs`, seeds 1–3, 180 s, pulse +
family only) ruled out pulse timing: 1,573–2,087 resource-passing
octagon chances/run, count≥2 never, count=1 only 6–21× (square
262–442×). Cause: both diagonal strips cut diagonal vertices to
185/√2 ≈ 131px, on the 130px pulse circle — cardinal wedges only;
normalizing diagonals alone gave only 0–2 ≥2 steps. Fix:
`OCTAGON_RANGE` 185 → 220 (210 gave 1/1/0 fires). After: octagon
3/1/1 fires, family totals 22/17/14 (was 19/17/14). Pin test in
`tests/polygon.test.mjs`; six isolating fixtures re-placed or
silenced for the wider band. `npm run verify` 583/583, 0 skipped.
Next: Q40 whole-loop audit.
Q38 done (2026-12-31): Polygon-family dispatch rotation.
Fresh-evidence review rejected pulse-radius, dead-attack, javelin
accounting, boon-description and synergy candidates (all verified
correct in isolation). Measured defect: fixed dispatch order + the
shared `polygonRingCd` starved the ten `firePolygonRing` shapes —
Square's band (195) is a strict superset of Hex's (190)/Octagon's
(185), so Square claimed every window. Probe
`scripts/polygon-rotation-q38-probe.mjs` (seeds 1–3, 180 s, pulse +
family only): hex/octagon/dodecagon/tetradecagon/hexadecagon 0
fires; Hex's gate passed 161× pre-step, 156 blocked solely by
`polygonRingCd`. Fix: rotate the family shapes round-robin via
`player.polygonCursor` (advances only on a family fire), by name
across their non-contiguous slots; family cooldown and all other
dispatch order unchanged. After: hex 2/2/0, dodecagon/tetradecagon/
hexadecagon fire in seed 1, family totals 19/17/14 (was 19/17/20).
Octagon still 0/3 by band occupancy, not dispatch: its gate passed
0× on 1,937 of its own turns. Pin test in `tests/polygon.test.mjs`
walks square→hex→octagon→frame. `npm run verify` 582/582, 0
skipped. Next: Q39 (octagon band occupancy).
Q37 done (2026-12-31): Low-charge brazier guide. Headless probe
(`scripts/brazier-q37-probe.mjs`, seeds 1/7/42, 60 s, flee-only
bot): charge crosses ≤25% at a median 14.3 s, before the median
first boon at 23.8 s, with the nearest brazier 415.9 px from the
centre spawn and no directional cue. Render-only fix:
`drawBrazierGuide()` highlights the nearest brazier's refuel ring
and points a pulsing arrow at the lantern toward it below
`BRAZIER_GUIDE_FRACTION` 0.25, outside every refuel ring, drawn
after the darkness. Render + browser tests pin it at all three
viewports (0 page errors). Probe re-run identical (simulation
untouched). `npm run verify` 581/581, 0 skipped. Next: Q38
(review fresh evidence).
Q36 done (2026-12-31): Three-spitter surround is dodgeable — the
Q35 sidestep failures were probe-policy artefacts (south sidestep
stays on the north line; wind-up-only dodges drift to corners and
step onto live shots). `scripts/spitter-q36-probe.mjs`: a dodge
scoring clearance from every locked aim line and live projectile
path clears simultaneous triple 0/12, E/W/S 0/12, quad 0/16 and
staggered triple 0/12. No logic/render change; long-run re-check
identical to Q35 (median 305.4s, wave 10, kills 275, fires 53,
projHits 19; only 1 hit with 3 spitters alive). Regression test
in `tests/game.test.mjs`. `npm run verify` 579/579, 0 skipped.
Next: Q38 (review fresh evidence).
Q35 done (2026-12-31): Spitter projectiles are dodgeable, not
density-driven — `scripts/spitter-q35-probe.mjs` (seeds 1/7/42,
≤900s): 53 fires, 19 hits, 37/53 fires with one spitter alive and
all 19 hits with exactly one live projectile. Isolated, a
wind-up sidestep-then-return dodges 0/4 single and 0/8 double
shots (stationary takes 4/4). The measured defect was the
telegraph: the aim line was hardcoded to 90px vs up to 240px
range (skitter/brute use full range constants). Render-only fix:
line now runs `SPITTER_RANGE`; render + game tests pin it;
browser screenshots at 3 viewports show the full line, 0 errors.
Long-run probe re-run identical (render-only). `npm run verify`
578/578, 0 skipped. Next: Q36 (three-spitter surround).
Q34 done (2026-12-31): Long-run deaths are mostly steady HP
attrition, not bursts. `scripts/burst-q34-probe.mjs` (seeds 1/7/42,
≤900s, hurt-source attribution): baseline median 5 hurts, final-30s
2, interval 38.5s; only guardian clustered (final-30s 4–5, spaced
by `CONTACT_INVULN` expiry while surrounded). No dominant source
(projectile 19/74, skitter 16, shade 12, husk 8); a threat-vector
flee bot does not fix bursts (313.6s vs 305.4s, 72 vs 74 hurts) and
sustain-organic is steadier (final-30s 2 of median 7). No balance
change; regression test pins one hit per invulnerability window.
`npm run verify` 576/576, 0 skipped. Next: Q35 (spitter projectile
bursts — largest single hurt source despite wind-up telegraph).
Q33 done (2026-12-31): Long-run attrition was a bot-policy
artefact, not a game defect. `scripts/sustain-q33-probe.mjs`
(seeds 1/7/42, ≤900s): Vital Ember is offered 38/126 offers
(30%), usable 16/126; taking it when hurt (sustain-organic)
lifts median survival 305.4→372.8s, wave 10→11, kills
275→351 (hurts 76→116). Grant variants do not help
(320.5s / 211.8s) and dash-gating barely moves hurts
(76→74), so no balance change. Regression test pins Vital
Ember +1 maxHp / heal 2 capped at new maxHp. All 15 still
die even with sustain — next: Q34 (burst vs attrition).
Q32 done (2026-12-31): Long-run ceiling diagnosed — not charge
(ember 12 / drain 1.8 / HP-tier-off medians 208.1 / 228.1 / 217.4s vs
212.5s baseline) but a Vampiric softlock: `damageEnemy` healed +1 on
every per-step Thorn/Nova DOT tick (~0.05), so light sustained
Vampiric elites faster than pulse damaged them and waves never
cleared (guardian seed 7 stuck on wave 6, 500+ s). Vampiric heal now
requires a hit >= `ELITE_VAMPIRIC_MIN_HIT` 1 (post-Armor). After:
median 212.5 -> 305.4s, best 476.8 -> 497.7s, paired 14 better /
1 tie / 0 worse, waves 6-13; short-run default-pool deaths 10 -> 3.
`npm run verify` 574/574, 0 skipped. Next: Q33 (HP attrition —
all runs still die after 4-6 hurts; sustain pick vs bot artefact).
Q31 done (2026-12-31): Stormkeeper paired-hurts deficit fixed by
scoping two levers to Arc Web only: `SPARK_COST_ARC_WEB` 4 (was 6)
and `SPARK_CHAIN_RANGE_ARC_WEB` 120 (was 90). Baseline probe
(`scripts/stormkeeper-q31-probe.mjs`) showed 64% of spark fires hit
once (hits/fire 1.56); spaced-threshold 60→45 alone did nothing,
range and cost each helped, together deaths 12→6, hurts 80→57,
paired hurts 4 better/12 worse → 11 better/7 worse, hits/fire 1.91.
Control and default-pool aggregates unchanged (scoping). No human
playtest available. `npm run verify` 574/574, 0 skipped. Next: Q32
(long-run ceiling — all Q29 long runs died).
Q30 done (2026-12-31): Stormkeeper fix — Arc Web Chain Spark hops
now target the farthest unhit enemy in range (was nearest), so the
60px spaced-damage bonus fires. Probe (spark-only, seeds 1–20):
median hop 33.9 → 76.0px, ≥60px hops 25.1% → 70.9%. Full Q29-bot
comparison: stormkeeper deaths 14 → 12, median kills 111 → 126,
hurts 87 → 80 (still loses paired hurts 12/20 vs ember-magnet
control — Q31 lead). Final audit in `docs/Q30-audit.md` (Q10/Q20
comparison, unresolved risks, human checks still needed).
`npm run verify` 573/573, 0 skipped. Next: Q31.
Q29 done (2026-12-31): Playtest by automation only — no human
observations collected. New `scripts/playtest-q29.mjs`: five builds
(Q13–Q17) at equal spend (bright-pulse x2 + two build picks), flee/
brazier bot, seeds 1–20 × 180 s and seeds 1/7/42 × up to 900 s.
First boon ~19–23 s in every run. Short: guardian strongest (deaths
4/20, median wave 6, kills 129), stormkeeper weakest (14/20, kills
111); long: all 15 runs died, best 476.8 s (guardian seed 7), median
survival 280.2 s guardian vs 160.8 s stormkeeper; guardian spends
most time below 25% charge (96 s median long). Dominant organic
picks (bright-pulse/thorn-glow) reflect the bot's forced preference,
not player choice. Top reproducible issue for Q30: stormkeeper
underperforms at equal spend. `npm run verify` 572/572, 0 skipped.
Next: Q30.
Q28 done (2026-12-31): Critical cues prioritised over attack sounds.
`src/audio.js` burst-limits the repetitive attack/kill family
(`REPETITIVE_MIN_INTERVAL` 0.09s on the AudioContext clock) and
critical cues (hurt, boss, enrage, lowcharge, gameover) bypass the
throttle and quiet repetitive cues for 0.25s; new `lowcharge`
descending double-beep, fired by `updateHUD()` once per downward
25% crossing (re-arms above 25%) alongside the existing `.low` HUD
class. 3 tests in `tests/audio.test.mjs` pin burst limits, critical
bypass/quiet window and mute; two pre-existing pulse tests advance
the fake clock past the interval (assertions unchanged). Simulation
untouched. `npm run verify` 572/572, 0 skipped (browser suite ran).
Next: Q29.
Q27 done (2026-12-31): Movement feedback aligned with simulation
timing (render-only, `src/game/` untouched). Hurt blink now derives
from remaining `invuln` at `HURT_BLINK_RATE` 14 instead of the wall
clock, so it freezes with the simulation on pause and resumes where
it left off; `draw()` no longer advances `this.time` while paused, so
idle/telegraph/flame animation resumes from the pause point; the
dash sprite flips on `facing` (set by `doDash` from the horizontal
component, preserved for vertical dashes) instead of raw `dashDx`, so
a vertical dash after walking west draws west like the lantern.
Diagonal walk already faced the horizontal component and bobbed by
Euclidean distance — now pinned. 4 tests in `tests/render.test.mjs`
(diagonal facing/bob, invuln blink incl. wall-clock independence,
pause clock freeze/resume, vertical-dash flip; the pre-existing dash
test setup now sets `facing` as `doDash` does). Browser screenshots
at 1280x720, 1366x768 and 1920x1080: diagonal NW walk lantern west,
pause overlay clean, no page errors. `npm run verify` 569/569,
0 skipped. Next: Q28.
Q26 done (2026-12-31): Danger stays on top of attack flashes. The
~30 post-darkness flash blocks were the topmost layer, burying enemy
telegraphs, projectiles and the player under full-brightness gold.
When any flash is active, `draw()` re-stamps the danger cues after
the flash block — enemy telegraphs/eyes/blast rings only (new
`telegraphsOnly` mode in `drawEnemy()`, bodies and HP bars drawn
once), pending explosions, projectiles, javelins and the player —
still inside the shake transform; quiet frames draw each cue once.
A persisted `Effects: Reduced` menu toggle (`emberlight.reducedFx`)
caps the whole flash block at `REDUCED_FX_FLASH_ALPHA` 0.45. Render
tests pin dense-frame re-stamping (and the no-flash control) and the
reduced cap; main and browser tests pin the toggle. Dense combat
frame staged through the real renderer and screenshot-checked at
1280×720, 1366×768 and 1920×1080 — cues legible at all three sizes,
no page errors. `npm run verify` 565/565, 0 skipped. Next: Q27.
Q25 done (2026-12-31): Boss telegraphs aligned with the danger.
Probes (seeds 1–20, flee/brazier bot, 60 Hz): boss-wave hurts were
single-enemy, not multi-contact clusters, and summons almost never
spawned below the 80px minimum (worst 71.7px, wave 10) — so the unfair
overlap was legibility, not placement: the summon-warning ring was
drawn at the boss's body edge (~36px) while summons materialize on
the 60px `BOSS_SUMMON_RADIUS` ring, and enrage (1.5× speed, halved
summons) had no pre-warning and was silent. The warning ring now
draws at `BOSS_SUMMON_RADIUS` ±3; a boss within
`BOSS_ENRAGE_WARNING_BAND` 0.1 of its enrage fraction draws an amber
ring at radius+8; `audio.js` plays a distinct `enrage` roar (forwarded
by `handleEvents()`). Render tests pin the spawn-locus radius and the
amber band (top/inside/above/enraged), audio test pins the cue and
mute. Presentation-only: `attack-redundancy` seeds 1–20 × 180 s
aggregates identical to the Q24 after-run (pulse 592/657/8,288; ring
536/1,139/3,752; deaths 10, median kills 126, wave 6, low-charge
48.0 s; `docs/Q04-baseline.json` restored, not kept).
`npm run verify` 563/563, 0 skipped (browser suite ran). Next: Q26.
Q24 done (2026-12-31): Blooms now fuse — a killed bloom (or explosive
elite) schedules a `pendingExplosions` entry after `BLOOM_FUSE_TIME`
0.5s instead of detonating instantly, ticked at the top of `update()`
before movement/attacks; chained kills get their own fuse, preserving
the Q14 cap, and wave-clear waits for pending fuses. `render.js`
draws a pulsing ring at the exact player radius, a faint enemy-radius
ring and a shrinking core for the whole fuse. 5 tests in
`tests/bloom.test.mjs` pin fuse timing, no pre-fire damage, escape by
walking out, stationary hit, one-fuse-at-a-time chains and strict edge
safety; 1 render test pins the pending rings. Seeds 1–20 × 180s
`attack-redundancy` shifts chaotically vs the clean HEAD baseline
(pulse 615/694/8,610 → 592/657/8,288; ring 523/1,111/3,661 →
536/1,139/3,752; deaths 8 → 10, median kills 123 → 126, wave 6,
low-charge 52.2 → 48.0s; baseline restored, not kept).
`npm run verify` 561/561, 0 skipped. Next: Q25.
Q23 done (2026-12-31): Brutes punish standing still — approach until
within `BRUTE_CHARGE_RANGE` 60 with cooldown expired, grace over and the
player not moving, then wind up 1.5 s at 0.3x speed with the aim
tracking only at `BRUTE_TURN_RATE` 0.6 rad/s, charge 0.5 s at 3.5x speed
along the locked line ignoring light-fear, then recover stationary 1.0 s
before a 2.0 s cooldown (`BRUTE_*` constants; `brutePhase/Timer/Dx/Dy`
on every enemy, lazy init for hand-built ones). Wind-up draws a pulsing
ring plus an aim line in `drawEnemy()`. 6 tests in
`tests/brute.test.mjs` pin stillness-gated entry, no wind-up beyond
range, bounded turning, a stationary hit, a lateral sidestep dodging
the charge, and the wind-up/charge/recovery durations with stationary
recovery; 1 render test pins the telegraph. Seeds 1–20 × 180 s
`attack-redundancy` identical to the clean HEAD baseline (pulse
615/694/8,610; ring 523/1,111/3,661; deaths 8, median kills 123, wave
6, low-charge 52.2 s; baseline restored, not kept) because the moving
bot never triggers the cycle. `npm run verify` 555/555, 0 skipped
(browser suite ran). Next: Q24.
Q22 done (2026-12-31): Skitters now commit — approach with the sine
wobble until within `SKITTER_LUNGE_RANGE` 130 (cooldown expired), then
wind up 0.5 s at 0.3x speed with the aim locked at entry, then lunge
0.35 s at 2.6x speed along the locked line, ignoring light-fear
(`SKITTER_*` constants; `skitterPhase/Timer/Dx/Dy` on every enemy, lazy
init for hand-built ones). Wind-up draws a pulsing ring plus an aim line
in `drawEnemy()`. 5 tests in `tests/skitter.test.mjs` pin warning
before impact, no wind-up beyond range, a stationary player being hit,
a lateral sidestep during the wind-up dodging the locked line, and the
wind-up/lunge durations; 1 render test pins the telegraph. No balance
probe: approach speed is unchanged and wind-up+lunge displacement
(~1.06 speed-seconds) roughly matches the time they replace (~0.85),
so no seeds 1-20 comparison was run. `npm run verify` 548/548, 0
skipped (browser suite ran). Next: Q23.
Q21 done (2026-12-31): Reward ember routes — `EMBER_CHARGE_VALUE` 6 → 8.
`scripts/ember-routes-comparison.mjs` (seeds 1–20 × 180 s, same boon/dash
policy; detour chases nearest ember, ignore flees only): at 6 detour
doubled pickups (71 vs 33) yet died more (16 vs 12), no wave gain
(7W/6T/7L); at 8 detour wins paired waves 11W/5T/4L (median wave 7 vs
6, kills 136 vs 123) — deaths 14 vs 11 and cap waste 8, the tradeoff
of a blind bot chasing death spots. Value 10 paired only 7W/8T/5L with
median cap waste 32; widening `MAGNET_BASE_RADIUS` 56 → 72 shrank the
pickup gap (54 vs 40) and erased the advantage, so attraction is
unchanged. 5 tests in `tests/ember-routes.test.mjs` pin value/cap,
full-charge pickup consumption + score, and magnet attraction with/without
Ember Magnet. `attack-redundancy` (value 8, default bot) shifts
chaotically vs Q04 baseline (deaths 13, median kills 117, wave 6, low
49.4 s; ring 516/1,097/3,612; `docs/Q04-baseline.json` restored, not
kept). `npm run verify` 542/542, 0 skipped. Next: Q22.
Q20 done (2026-12-31): Check brazier camping — measured, no balance
change. `scripts/brazier-camping-comparison.mjs` (seeds 1–20 × 180 s,
same boon/dash policy, movement only differs): stationary dies 20/20
(median wave 1, 5 kills); corner-camp survives better (3 deaths, 0 s
below 25%) but ties mobile on progression (median wave 6, 127 kills;
paired waves 7W/7T/6L) and travels 44,642 px — a dash-spam
full-charge loop, not a safe haven; edge spawns with a minimum player
distance rule out a spawn artifact. So `BRAZIER_REGEN` stays.
`tests/brazier-camping.test.mjs` pins the safe recovery window (net
27.6/s, 0 → full in 218 steps ~3.62 s, clamped, drain-only outside
the ring) and that contact still hurts inside a brazier. Second
whole-loop audit in `docs/Q20-audit.md` (vs Q10): `attack-redundancy`
identical to baseline (ring 572/1,233/4,004; deaths 7, median kills
127, wave 6, low-charge 53.6 s; baseline file restored, not kept).
`npm run verify` 537/537, 0 skipped. Next: Q21.
Q19 done (2026-12-31): Preserve escape choices — measured, no balance
change. `scripts/low-charge-comparison.mjs` (seeds 1-20 x 180 s):
charge 4-13 held a median 31.4 s/run and spent 10,285 charge there
(spark/lance rescue pulseCd-expired steps, 1,596 fires), starved
steps were 2,332/~216k (~1%), dash fired at zero charge (3/1,282),
median 0.2 s at exactly 0. Unlocking lash on charge-blocked steps
worsened the bot (deaths 7 -> 10, kills 127 -> 118); unlocking the
whole between-pulse family worsened it more (7 -> 13, 127 -> 94) —
so the pulse-cooldown gate stays. 7 regression tests in
`tests/low-charge.test.mjs` pin dash free at zero charge (incl. via
`update()` below the cheapest cost), brazier refuel from 0, spark
rescuing a low-charge step while flare stays gated, and lash firing
on pulse-cooldown steps. `attack-redundancy` identical to baseline
(ring 572/1,233/4,004; deaths 7, median kills 127, wave 6, low-charge
53.6 s; stale baseline file restored, not kept). `npm run verify`
533/533. Next: Q20.
Q18 done (2026-12-31): Explain spending — charge losses are now
attributed in the simulation (`chargeLedger` {attack/contact/drain} and
`lastChargeLoss`, filled observationally from `emit()` tracked fires,
`hurtPlayer()` post-clamp deltas and the passive-drain line; drain fills
the ledger only so it never hides a major loss) and shown in a new HUD
`#charge-loss` span next to the charge bar (`Last −14 Pulse`, `Last −8
Hit`, or `Draining` before any major loss) — no new timers. 4 tests in
`tests/charge-spending.test.mjs` separate automatic spend, contact
(incl. leech 20 and the charge floor) and passive drain; 1 main-suite
wiring test and a real-browser test at 1280×720 / 1366×768 / 1920×1080.
`attack-redundancy` seeds 1–20 × 180 s identical to baseline (ring
572/1,233/4,004; deaths 7, median kills 127, wave 6, low-charge 53.6 s;
baseline restored, not kept). `npm run verify` 526/526, 0 skipped.
Next: Q19.
Q17 done (2026-12-31): Ember Reaper — new Comet Heart + Ember Magnet
synergy: dash kills guarantee an ember drop through the existing ember
system (`derivedStats().emberReaper`), but only when the kill's normal
55% drop roll dropped nothing (no double ember, elites keep their own
drops), capped at `EMBER_REAPER_MAX_PER_DASH` 2 bonus embers per dash
(`player.dashEmberBonus`, reset in `doDash()`). Misses and non-lethal
strikes reap nothing. Probe (`scripts/ember-reaper-comparison.mjs`,
rng suppressed): miss 0 embers, single kill 1 vs control 0, 4-kill dash
capped at 2. Full seeds 1–20 × 180 s: emberReaper 70 hurts / 9 deaths /
median kills 125 / wave 6 / 51.4 s low-charge / 879 ember pickups vs
control (Comet Heart + Steady Flame) 86 / 15 / 96 / 6 / 44.0 s / 500 —
low-charge worse than the drain-cutting control, a stated tradeoff.
Q04 `attack-redundancy` identical to baseline (ring 572/1,233/4,004;
deaths 7, median kills 127, wave 6, 53.6 s; baseline restored). 7 new
tests in `tests/ember-reaper.test.mjs`; `npm run verify` 520/520,
0 skipped. Next: Q18.
Q16 done (2026-12-31): Stormkeeper — Arc Web holders' Chain Spark
hops jumping ≥60px (`SPARK_SPACED_MIN`) from the previous target deal
full `SPARK_DAMAGE` instead of decayed (`derivedStats().stormkeeper`,
hop distance measured after knockback); clustered hops and the
no-Arc-Web chain still decay. Targeting unchanged: nearest unhit,
first-scanned tie-break, `hitSet` prevents repeats. Probe
(`scripts/stormkeeper-comparison.mjs`): spaced 80px gaps [2,2,2] vs
clustered 20px [2,1.5,1.125] with Arc Web ×2; full seeds 1–20 × 180 s
stormkeeper 72 hurts / 8 deaths / median kills 125 / wave 6 / 53.0 s
low-charge vs control 66 / 11 / 120 / 6 / 46.9 s (paired kills 12 better /
8 worse). Q04 `attack-redundancy` totals identical to baseline
(ring 572/1,233/4,004; deaths 7, median kills 127, wave 6,
low-charge 53.6 s; baseline restored). 5 new tests in
`tests/stormkeeper.test.mjs`; `npm run verify` 513/513, 0 skipped.
Next: Q17.
Q15 done (2026-12-31): Shadow Walker — Swift Dash holders walk 25%
faster only while charge ≤25% (`SHADOW_WALKER_CHARGE_FRACTION` /
`SHADOW_WALKER_SPEED_MULT`, `derivedStats().shadowWalker` enables it,
`update()` reads post-drain charge each step with no stored flag, so
refuelling removes the bonus immediately; dash speed unchanged).
Probe: 27.500px @20 vs 22.000px @80 and 22.000px without Swift Dash
over 6 steps. Full comparison (`scripts/shadow-walker-comparison.mjs`,
seeds 1–20 × 180 s): shadowWalker 82 hurts / 11 deaths / median kills
107 vs control 75 / 11 / 112 — no survival gain in the dash-spam bot
(walk speed is masked by constant dashing); Q04 `attack-redundancy`
totals identical to baseline. 6 new tests in
`tests/shadow-walker.test.mjs`; `npm run verify` 508/508, 0 skipped.
Next: Q16.
Q14 done (2026-12-31): bloom blast chains capped — `BLOOM_CHAIN_MAX_DEPTH`
3 explosions per root kill (depth tracked by `blastChainDepth` in
`explode()`, gate in `damageEnemy()` for blooms and explosive elites).
Grouped-vs-isolated probe (`scripts/pyromancer-comparison.mjs`): one
burn kill in an 8-bloom line detonated 8 blooms / shade took 3 damage
before, 3 explosions / 4 blooms dead / shade untouched after; isolated
unchanged (1 explosion). `attack-redundancy` seeds 1–20 × 180 s
identical to Q13 baseline (ring 572/1,233/4,004; deaths 7, median
kills 127, wave 6, low-charge 53.6 s). 5 new tests in
`tests/pyromancer.test.mjs`; `npm run verify` 502/502. Next: Q15.
Q13 done (2026-12-31): Guardian synergy — Wide Lantern + Heavy
Lantern (one stack each) strengthen the light-fear slow inside the
lantern by `SYNERGY_GUARDIAN_SLOW_MULT` 0.8 in `lightSlowFactor()`
(either alone unchanged; tier cap still applies first). Registered
in `SYNERGIES`, so HUD/boon-card synergy display is automatic.
Stationary-holder comparison (`scripts/guardian-comparison.mjs`,
seeds 1–20 × 180 s @ 60 Hz, equal initial investment, organic picks
never complete Guardian in the control): guardian 32 hurts / 1 death
/ median kills 133 / median wave 7 vs control 71 / 7 / 126 / 6;
with the multiplier neutralised to 1.0 the guardian build took 36
hurts / 3 deaths, so the slow adds a modest gain on top of the
pre-existing radius+knockback advantage. 4 new tests in
`tests/guardian.test.mjs`; `npm run verify` 497/497, 0 skipped.
Next: Q14.
Q12 done (2026-12-31): test-only attack selection added — exported
`SELECTABLE_ATTACKS` (event names + `echo`) and `Game.setActiveAttacks()` /
`isAttackActive()` gate the pulse pre-check, the between-pulse loop
(entries rekeyed to event names), spark/lance, reprisal and echo.
Default `activeAttacks: null` and every `reset()`/`startGame()` = full
loadout; unknown names throw. `tests/priority.test.mjs` now selects only
the attacks under test (no `*Cd = 99` enumeration, all behavioral
assertions kept; sunshot gate strengthened to Cd staying 0), and new
`tests/isolation.test.mjs` (7 tests) pins disabled-attack spending,
empty selection, RNG-free selection, validation and loadout restore.
Pure refactor: `attack-redundancy` seeds 1–20 × 180 s identical to Q11
(pulse 622/700/8,708; ring 572/1,233/4,004; deaths 7, median kills 127,
wave 6, low-charge 53.6 s; `docs/Q04-baseline.json` restored, not
regenerated). `npm run verify` 493/493, 0 skipped. Next: Q13.
Q11 done (2026-12-31): pure readiness checks are now shared — exported
`pulseStatus`/`dashStatus`/`pulseResourceReady`/`dashResourceReady`/
`hasPulseTarget` in `src/game/game.js` drive `update()`'s pulse gate,
`doPulse()`, `doDash()` and both `src/main.js` displays (HUD + pause),
replacing duplicated cooldown/charge thresholds. 8 new tests in
`tests/readiness.test.mjs` pin cooldown/charge/range boundaries (exact
edge fires, one epsilon past does not), dead/shielded exclusion, and
no-mutation reads on frozen inputs. Pure refactor:
`attack-redundancy` seeds 1–20 × 180 s family totals identical to Q10
(ring 572/1,233/4,004; deaths 7, median kills 127, wave 6,
low-charge 53.6 s; `docs/Q04-baseline.json` restored, not regenerated).
`npm run verify` 486/486. Next: Q12.
Q10 done (2026-12-31): the ~45 boolean-guard dispatch lines are now
two ordered short-circuit loops (`betweenPulse` 37 entries, then
spark > lance) — first fire wins, each `do*()` still rechecks its
own gates, tether still co-fires only with sunfall, and the
flare/lash/sunfall + end-of-chain death guards are preserved.
`attack-redundancy` seeds 1–20 × 180 s byte-identical to Q04/Q08
(ring 572/1,233/4,004; deaths 7, median kills 127, wave 6,
low-charge 53.6 s). First whole-loop audit in `docs/Q10-audit.md`.
`npm run verify` 478/478, 0 skipped (browser suite ran). Next: Q11.
Q09 done (2026-12-31): priority locked by 10 tests in
`tests/priority.test.mjs` (test-only, no simulation change). Pulse >
flare > lash > sunfall on pulse-cooldown steps and spark > lance on
pulse-ready steps: simultaneous targets produce exactly one winner,
losers spend no charge and set no cooldown; insufficient charge falls
through to a cheaper later attack (flare at 8 -> lash at 4) and charge
just above/below cost flips the winner; a cooldown reaching 0 this
step fires, one still above 0 falls through; lethal bloom blasts stop
the step (sunfall death blocks tether, pulse death blocks flare/lash
and later pulse hits — only the blast lands). Tether's documented
co-fire with sunfall is pinned as the one exception. `npm run verify`
478/478. Next: Q10.
Q08 done (2026-12-31): the nine per-shape polygon evolution offers
(Sunsquare/Sunhex/Sunoctagon and the six Frame→Tetradecagon thin-annulus
evolutions) are one draft offer — `sunpolygon` (Epic, unlock
`sunpolygon`), growing every polygon ring/band outer edge by its
existing per-stack amount (bands 20px, thin annuli 15px). Legacy stacks
still count alongside `sunpolygon` in `derivedStats()` (via `poly()`),
`boonById()` resolves legacy ids to Sunpolygon, pause detail folds
legacy stacks into one entry, and old saves keep legacy unlock ranks
(`LEGACY_POLYGON_UNLOCKS`) mapping any one to the `sunpolygon` unlock;
unrelated unlocks unchanged. `attack-redundancy` seeds 1–20 × 180 s
identical before/after (default no-unlock pool; zero-stack stats
unchanged): ring 572 fires / 1,233 hits / 4,004 charge, deaths 7,
median kills 127, wave 6, low-charge 53.6 s. Next: Q09.
Q07 done (2026-12-31): the ten polygon rings now share one family slot
and one cooldown — `player.polygonRingCd` (`POLYGON_RING_COOLDOWN` 4.5 s,
decayed with the other cooldowns) gates every `firePolygonRing` shape,
while each fire still mirrors its legacy per-shape cooldown field so old
IDs stay readable. Aliases cannot fire twice in a window (tested; expiry
allows another shape). Q04 comparison, seeds 1–20 × 180 s: ring 603→572
fires, 1,272→1,233 hits, 4,221→4,004 charge; deaths 8→7, median kills
127 and wave 6 unchanged, low-charge 53.3→53.6 s. Next: Q08.
Q06 done (2026-12-31): one shared `firePolygonRing()` executor now serves
Square/Hex/Octagon and the Frame→Hexadecagon thin annuli — gate (own
cooldown, pulse on cooldown, charge), minimum-crowd target check, single
charge debit, cooldown/flash, stop-on-death loop, damage and event live
once; each `do*()` supplies only its shape predicate. Tests pin exactly
one debit per fire (and none on gate failure) and immediate stop after a
lethal bloom explosion. Pure refactor: `attack-redundancy` seeds 1–20 ×
180 s identical to the Q04 baseline (ring 603 fires / 1,272 hits / 4,221
charge, `docs/Q04-baseline.json` unchanged). Next: Q07.
Q05 done (2026-12-31): one parameterized polygon hit test
(`regularAxes`/`polygonDistance`/`inPolygonAnnulus` in `src/game/game.js`)
now serves Square/Hex/Octagon and the Frame→Hexadecagon thin annuli,
preserving strict inner edges, body-touching outer edges, unnormalized
diagonal strips and rotation 0. Pure refactor: `attack-redundancy`
seeds 1–20 × 180 s traces identical to Q04 baseline (ring 603 fires /
1,272 hits / 4,221 charge, `docs/Q04-baseline.json` unchanged).
Next: Q06.
Q01 done (2026-12-30): the live HUD now shows only pulse/dash timers —
the 40 passive auto-attack chips were removed from `index.html`/`main.js`
and HUD groups wrap inside the stage. Browser-measured: document width
2221px → viewport width at 1280×720, 1366×768 and 1920×1080, HUD
131px → 44px, canvas taller by ~90px, HP/charge/pulse/dash/wave/boss
visible inside the stage and HUD above the canvas.

Q02 done (2026-12-30): the pause overlay now shows a grouped snapshot —
Abilities (pulse/dash), then held boons grouped by purpose (Lantern &
pulse, Dash & movement, Burns & pickups, Survival & rewards,
Auto-attack evolutions) via pure `groupHeldBoons()`. Rendered once on
pause entry only, so timers stay frozen while paused; Resume receives
focus for Enter/Space resume; the detail panel scrolls internally
(max-height 52vh) so Resume/Restart stay visible on long lists.
Browser-measured at 1280×720, 1366×768 and 1920×1080: document width
equals viewport, detail and Resume inside the stage, Enter resumes.

Q04 done (2026-12-31): redundancy baseline measured, no balance change.
`Game.attackStats` (filled by `emit()` from the `ATTACK_TRACKING` table)
plus `scripts/attack-redundancy.mjs` run the smoke-test bot on seeds 1-20
x 180 s @ 60 Hz; baseline in `docs/Q04-baseline.json`. Ring family: 603
fires / 1,272 hits / 4,221 charge over 44,432 cooldown-epoch opportunities
(conversion 0.014) vs pulse 616/700/8,624. Nine late-dispatched rings
(cross, backdraft, flank, emberx, envelop, wake, pincer, diamond,
octagon) fired 0 times despite ~1,550 eligible epochs each — earlier
dispatch starves them; farfall dominates the family (151 fires). Median
kills 127, median wave 6, 8/20 deaths, median 53.3 s below 25% charge.
Next consolidation candidates: Q07 collapses the ring family.
Q03 done (2026-12-30): viewport protection verified, no game fix needed.
A new browser test drives fullscreen enter/exit (label + backing-store
re-size), resizes through 1920×1080 → 1366×768 → 1280×720 asserting
document width, HUD/pause bounds and backing-store size, checks pointer
mapping (canvas centre → arena 480,300; left letterbox edge → x=0) after
each resize, forces the longest-description boon cards (echo-pulse,
thorn-glow, bright-pulse at ×9 stacks) at all three viewports and clicks
the last card after each resize, and checks the Warden boss banner stays
inside the stage with the pause control visible. `input` is now exported
from `src/main.js` so the browser suite can observe pointer mapping.
Next: Q05.

Start at the first unchecked Q item. All older "next iteration" notes,
including Sunhexadecagon, are historical. P0b is closed. No new attacks
or evolutions. The checklist is the single source of task status.
Autonomous follow-ups ended at Q69. The active queue is above.

## Następna praca graficzna zlecona przez właściciela

Zestaw Ming Image 0.2 Design jest gotowy w `assets/ming/`. Przed kolejną pracą graficzną przeczytaj [instrukcję dla Ralph Loop](docs/MING_ART_HANDOFF.md). Wszystkie trzy etapy są ukończone: 1 (animacja bohatera), 2 (przeciwnicy i rekwizyty) i 3 (arena).

## Current playable experience
A complete first run loop: main menu → waves of Shades/Skitters/Brutes/Blooms
(with elite variants from wave 4, plus a boss every 5th wave — Warden, replaced by a Husk on waves
divisible by 10 and by a Pyre on waves divisible by 15) → 1-of-3 boon
choice between waves → game over with score/best
stats. Lantern charge drains constantly; braziers in the corners and
embers refuel it. Pulse fires automatically; dash (Shift) also strikes
enemies it passes through. Pause (P/Esc or the HUD pause button), mute
(M), persistent best
score, best wave, and settings. A menu "Daily Lantern" button starts
the shared UTC-date-seeded run for the day (daily best + streak kept
under `emberlight.daily.v1`); daily runs take the plain seeded path,
with no meta bonuses.

## Implemented
- Ember Hexadecagon, a new auto-attack (iteration 218, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Tetradecagon, between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it hits every living enemy whose
  hexadecagon distance (max projection on eight axes 22.5 degrees
  apart) falls between `HEXADECAOGON_INNER` (140) and the derived
  `HEXADECAOGON_OUTER` (190, body-touching outer edge) — the
  Hexadecagon's eight strips with an inner cutoff, so points between
  the Tetradecagon's axes such as (118,79) fall inside the
  Tetradecagon ring but below the hexadecagon inner edge while both
  diagonal corners are cut off. `HEXADECAOGON_DAMAGE` 2 with
  knockback 24, cost 7, 4.5 s `hexadecagonCd`, fires only with at
  least `HEXADECAOGON_MIN` (2) crowding the ring. Not pulse-family, so
  acolyte-shielded enemies take it like Flare and Spark. No manual
  key, no RNG draw. HUD chip mirrors the gate; two hexadecagon
  outlines draw after the darkness while playing; a distinct
  `hexadecagon` audio cue. `HEXADECAOGON_OUTER_PER_STACK` and
  `derivedStats().hexadecagonOuter` are pre-wired for a
  Sunhexadecagon evolution (cancelled under Quality 30).
- Ember Tetradecagon, a new auto-attack (iteration 216, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Dodecagon, between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it hits every living enemy whose
  tetradecagon distance (max projection on seven axes 180/7 degrees
  apart) falls between `TETRADECAGON_INNER` (140) and the derived
  `TETRADECAGON_OUTER` (190, body-touching outer edge) — the
  Tetradecagon's seven strips with an inner cutoff, so both diagonal
  corners are cut off and diagonal points just inside the Dodecagon's
  inner edge such as (101,101) fall inside the ring (unlike Dodecagon)
  while (140,0) stays below the inner edge. `TETRADECAGON_DAMAGE` 2 with
  knockback 24, cost 7, 4.5 s `tetradecagonCd`, fires only with at
  least `TETRADECAGON_MIN` (2) crowding the ring. Not pulse-family, so
  acolyte-shielded enemies take it like Flare and Spark. No manual
  key, no RNG draw. HUD chip mirrors the gate; two tetradecagon
  outlines draw after the darkness while playing; a distinct
  `tetradecagon` audio cue. `TETRADECAGON_OUTER_PER_STACK` and
  `derivedStats().tetradecagonOuter` are pre-wired for a
  Suntetradecagon evolution (next iteration).
- Suntetradecagon, the Ember Tetradecagon evolution (iteration 217): a Hearth 🔥 30
  Epic boon. Each stack extends the Tetradecagon outer edge by
  `TETRADECAGON_OUTER_PER_STACK` 15px (`derivedStats().tetradecagonOuter`), at the
  same cost, cooldown, damage, knockback and inner edge. No stack means
  the original 190px outer edge; no RNG change; the tetradecagon outlines
  already draw at the derived outer range.
- Sundodecagon, the Ember Dodecagon evolution (iteration 215): a Hearth 🔥 30
  Epic boon. Each stack extends the Dodecagon outer edge by
  `DODECAGON_OUTER_PER_STACK` 15px (`derivedStats().dodecagonOuter`), at the
  same cost, cooldown, damage, knockback and inner edge. No stack means
  the original 190px outer edge; no RNG change; the dodecagon outlines
  already draw at the derived outer range.
- Ember Dodecagon, a new auto-attack (iteration 214, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Decagon, between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it hits every living enemy whose
  dodecagon distance (max projection on six axes 30 degrees apart)
  falls between `DODECAGON_INNER` (140) and the derived
  `DODECAGON_OUTER` (190, body-touching outer edge) — the
  Dodecagon's six strips with an inner cutoff, so both diagonal
  corners are cut off and diagonal points just inside the Decagon's
  inner edge such as (101,101) fall below the inner edge (unlike
  Decagon) while (110,110) stays inside. `DODECAGON_DAMAGE` 2 with
  knockback 24, cost 7, 4.5 s `dodecagonCd`, fires only with at
  least `DODECAGON_MIN` (2) crowding the ring. Not pulse-family, so
  acolyte-shielded enemies take it like Flare and Spark. No manual
  key, no RNG draw. HUD chip mirrors the gate; two dodecagon
  outlines draw after the darkness while playing; a distinct
  `dodecagon` audio cue. `DODECAGON_OUTER_PER_STACK` and
  `derivedStats().dodecagonOuter` are pre-wired for a Sundodecagon
  evolution (next iteration).
- Sundecagon, the Ember Decagon evolution (iteration 213): a Hearth 🔥 30
  Epic boon. Each stack extends the Decagon outer edge by
  `DECAGON_OUTER_PER_STACK` 15px (`derivedStats().decagonOuter`), at the
  same cost, cooldown, damage, knockback and inner edge. No stack means
  the original 190px outer edge; no RNG change; the decagon outlines
  already draw at the derived outer range.
- Ember Decagon, a new auto-attack (iteration 212, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Octring, between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it hits every living enemy whose
  decagon distance (max projection on five axes 36 degrees apart)
  falls between `DECAGON_INNER` (140) and the derived `DECAGON_OUTER`
  (190, body-touching outer edge) — the Decagon's five strips with an
  inner cutoff, so both diagonal corners are cut off (unlike Square)
  while near-diagonal points such as (110,110) stay inside (unlike
  Octring's four strips) and the inner band the pulse covers is
  spared. `DECAGON_DAMAGE` 2 with knockback 24, cost 7, 4.5 s
  `decagonCd`, fires only with at least `DECAGON_MIN` (2) crowding the
  ring. Not pulse-family, so acolyte-shielded enemies take it like
  Flare and Spark. No manual key, no RNG draw. HUD chip mirrors the
  gate; two decagon outlines draw after the darkness while playing; a
  distinct `decagon` audio cue. `DECAGON_OUTER_PER_STACK` and
  `derivedStats().decagonOuter` are pre-wired for a Sundecagon
  evolution (next iteration).
- Sunoctring, the Ember Octring evolution (iteration 211): a Hearth 🔥 30
  Epic boon. Each stack extends the Octring outer edge by
  `OCTRING_OUTER_PER_STACK` 15px (`derivedStats().octringOuter`), at the
  same cost, cooldown, damage, knockback and inner edge. No stack means
  the original 190px outer edge; no RNG change; the octagon outlines
  already draw at the derived outer range.
- Ember Octring, a new auto-attack (iteration 210, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Hexring, between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it hits every living enemy whose oct
  distance (`max(|dx|, |dy|, |dx + dy|, |dx - dy|)`) falls between
  `OCTRING_INNER` (140) and the derived `OCTRING_OUTER` (190,
  body-touching outer edge) — the Octagon's four strips with an inner
  cutoff, so both diagonal corners are cut off (unlike Hexring, which
  keeps the anti-diagonal) and the inner band the pulse covers is
  spared. `OCTRING_DAMAGE` 2 with knockback 24, cost 7, 4.5 s
  `octringCd`, fires only with at least `OCTRING_MIN` (2) crowding the
  ring. Not pulse-family, so acolyte-shielded enemies take it like
  Flare and Spark. No manual key, no RNG draw. HUD chip mirrors the
  gate; two octagon outlines draw after the darkness while playing; a
  distinct `octring` audio cue. `OCTRING_OUTER_PER_STACK` and
  `derivedStats().octringOuter` are pre-wired for a Sunoctring
  evolution (next iteration).
- Sunhexring, the Ember Hexring evolution (iteration 209): a Hearth 🔥 30
  Epic boon. Each stack extends the Hexring outer edge by
  `HEXRING_OUTER_PER_STACK` 15px (`derivedStats().hexringOuter`), at the
  same cost, cooldown, damage, knockback and inner edge. No stack
  means the original 190px outer edge; no RNG change; the hexagon
  outlines already draw at the derived outer range.
- Sunframe, the Ember Frame evolution (iteration 207): a Hearth 🔥 30
  Epic boon. Each stack extends the Frame outer edge by
  `FRAME_OUTER_PER_STACK` 15px (`derivedStats().frameOuter`), at the
  same cost, cooldown, damage, knockback and inner edge. No stack
  means the original 190px outer edge; no RNG change; the square
  outlines already draw at the derived outer range.
- Ember Hexring, a new auto-attack (iteration 208, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Frame, between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it hits every living enemy whose hex
  distance (`max(|dx|, |dy|, |dx + dy|)`) falls between `HEXRING_INNER`
  (140) and the derived `HEXRING_OUTER` (190, body-touching outer edge)
  — the Hex's three strips with an inner cutoff, so diagonal corners
  are cut off (unlike Frame/Square) and the inner band the pulse
  covers is spared. `HEXRING_DAMAGE` 2 with knockback 24, cost 7,
  4.5 s `hexringCd`, fires only with at least `HEXRING_MIN` (2)
  crowding the ring. Not pulse-family, so acolyte-shielded enemies
  take it like Flare and Spark. No manual key, no RNG draw. HUD chip
  mirrors the gate; two hexagon outlines draw after the darkness
  while playing; a distinct `hexring` audio cue.
  `HEXRING_OUTER_PER_STACK` and `derivedStats().hexringOuter` are
  pre-wired for a Sunhexring evolution (next iteration).
- Ember Frame, a new auto-attack (iteration 206, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Broadside, between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it hits every living enemy whose
  Chebyshev distance (`max(|dx|, |dy|)`) falls between `FRAME_INNER`
  (140) and the derived `FRAME_OUTER` (190, body-touching outer edge) —
  a diagonal corner is hit at a Euclidean distance up to
  `FRAME_OUTER * sqrt(2)`, unlike Shell's Euclidean thin annulus and
  Rhombus's Manhattan ring, and unlike Square's full band it spares the
  inner band the pulse covers. `FRAME_DAMAGE` 2 with knockback 24, cost
  7, 4.5 s `frameCd`, fires only with at least `FRAME_MIN` (2) crowding
  the frame. Not pulse-family, so acolyte-shielded enemies take it like
  Flare and Spark. No manual key, no RNG draw. HUD chip mirrors the
  gate; two square outlines draw after the darkness while playing; a
  distinct `frame` audio cue. `FRAME_OUTER_PER_STACK` and
  `derivedStats().frameOuter` are pre-wired for a Sunframe evolution
  (next iteration).
- Sunbroadside, the Ember Broadside evolution (iteration 205): a Hearth 🔥 30
  Epic boon. Each stack extends the Broadside outer edge by
  `BROADSIDE_OUTER_PER_STACK` 15px (`derivedStats().broadsideOuter`), at the
  same cost, cooldown, damage, knockback, inner edge and half-angle. No
  stack means the original 190px outer edge; no RNG change; the sector
  outlines already draw at the derived outer range.
- Ember Broadside, a new auto-attack (iteration 204, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Diagonal, between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it hits every living enemy whose
  Euclidean distance falls between `BROADSIDE_INNER` (140) and the
  derived `BROADSIDE_OUTER` (190, body-touching outer edge) and whose
  absolute projection on the axis perpendicular to
  `lastDx`/`lastDy` (initially north/south) reaches at least
  `cos(BROADSIDE_HALF_ANGLE)` (0.5 rad) of that distance — two thin
  perpendicular annulus sectors, unlike Flank's side cones (no inner
  cutoff) and Diagonal's 45-degree sectors. `BROADSIDE_DAMAGE` 2 with
  knockback 24, cost 7, 4.5 s `broadsideCd`. Not pulse-family, so
  acolyte-shielded enemies take it like Flare and Spark. No manual
  key, no RNG draw. HUD chip mirrors the gate; two perpendicular
  sector outlines draw after the darkness while playing; a distinct
  `broadside` audio cue. `BROADSIDE_OUTER_PER_STACK` and
  `derivedStats().broadsideOuter` are pre-wired for a Sunbroadside
  evolution (next iteration).
- Sundiagonal, the Ember Diagonal evolution (iteration 203): a Hearth 🔥 30
  Epic boon. Each stack extends the Diagonal outer edge by
  `DIAGONAL_OUTER_PER_STACK` 15px (`derivedStats().diagonalOuter`), at the
  same cost, cooldown, damage, knockback, inner edge and half-angle. No
  stack means the original 190px outer edge; no RNG change; the sector
  outlines already draw at the derived outer range.
- Ember Diagonal, a new auto-attack (iteration 202, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Eclipse, between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it hits every living enemy whose
  Euclidean distance falls between `DIAGONAL_INNER` (140) and the
  derived `DIAGONAL_OUTER` (190, body-touching outer edge) and whose
  absolute projection on either diagonal axis (45 degrees either side
  of `lastDx`/`lastDy`, initially east) reaches at least
  `cos(DIAGONAL_HALF_ANGLE)` (0.5 rad) of that distance — four narrow
  diagonal thin-annulus sectors, unlike X's diagonal arms (no inner
  cutoff) and Shell's full annulus (cardinal directions included) —
  when at least `DIAGONAL_MIN` (2) crowd the diagonals.
  `DIAGONAL_DAMAGE` 2 with knockback 24, cost 7, 4.5 s `diagonalCd`.
  Not pulse-family, so acolyte-shielded enemies take it like Flare
  and Spark. No manual key, no RNG draw. HUD chip mirrors the gate;
  four diagonal sector outlines draw after the darkness while
  playing; a distinct `diagonal` audio cue. `DIAGONAL_OUTER_PER_STACK`
  and `derivedStats().diagonalOuter` are pre-wired for a Sundiagonal
  evolution (iteration 203).
- Suneclipse, the Ember Eclipse evolution (iteration 201): a Hearth 🔥 30
  Epic boon. Each stack extends the Eclipse outer edge by
  `ECLIPSE_OUTER_PER_STACK` 15px (`derivedStats().eclipseOuter`), at the
  same cost, cooldown, damage, knockback, inner edge and half-angle. No
  stack means the original 190px outer edge; no RNG change; the sector
  outlines already draw at the derived outer range.
- Ember Eclipse, a new auto-attack (iteration 200, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Crescent, between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it hits every living enemy whose
  Euclidean distance falls between `ECLIPSE_INNER` (140) and the
  derived `ECLIPSE_OUTER` (190, body-touching outer edge) and whose
  projection on the rear axis (`-lastDx`/`-lastDy`, initially west)
  reaches at least `cos(ECLIPSE_HALF_ANGLE)` (0.85 rad) of that
  distance — a rear thin annulus sector, the mirror of Crescent and
  unlike Wake's wide rear fan — when at least `ECLIPSE_MIN` (2) crowd
  it. `ECLIPSE_DAMAGE` 2 with knockback 24, cost 7, 4.5 s `eclipseCd`.
  Not pulse-family, so acolyte-shielded enemies take it like Flare
  and Spark. No manual key, no RNG draw. HUD chip mirrors the gate;
  two rear sector outlines draw after the darkness while playing; a
  distinct `eclipse` audio cue. `ECLIPSE_OUTER_PER_STACK` and
  `derivedStats().eclipseOuter` are pre-wired for a Suneclipse
  evolution (iteration 201).
- Ember Crescent, a new auto-attack (iteration 198, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Rhombus, between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it hits every living enemy whose
  Euclidean distance falls between `CRESCENT_INNER` (140) and the
  derived `CRESCENT_OUTER` (190, body-touching outer edge) and whose
  projection on the last movement direction reaches at least
  `cos(CRESCENT_HALF_ANGLE)` (0.85 rad) of that distance — a forward
  thin annulus sector, unlike Shell's full thin annulus and Arc's
  sector from the pulse radius — when at least `CRESCENT_MIN` (2)
  crowd it. `CRESCENT_DAMAGE` 2 with knockback 24, cost 7, 4.5 s
  `crescentCd`. Not pulse-family, so acolyte-shielded enemies take it
  like Flare and Spark. No manual key, no RNG draw. HUD chip mirrors
  the gate; two forward sector outlines draw after the darkness while
  playing; a distinct `crescent` audio cue. `CRESCENT_OUTER_PER_STACK`
  and `derivedStats().crescentOuter` are pre-wired for a Suncrescent
  evolution (iteration 199).
- Suncrescent, the Ember Crescent evolution (iteration 199): a Hearth 🔥 30
  Epic boon. Each stack extends the Crescent outer edge by
  `CRESCENT_OUTER_PER_STACK` 15px (`derivedStats().crescentOuter`), at the
  same cost, cooldown, damage, knockback, inner edge and half-angle. No
  stack means the original 190px outer edge; no RNG change; the sector
  outlines already draw at the derived outer range.
- Sunrhombus, the Ember Rhombus evolution (iteration 197): a Hearth 🔥 30
  Epic boon. Each stack extends the Rhombus ring's outer edge by
  `RHOMBUS_OUTER_PER_STACK` 15px (`derivedStats().rhombusOuter`), at the
  same cost, cooldown, damage, knockback and inner edge. No stack means
  the original 190px outer edge; no RNG change; the diamond outlines
  already draw at the derived outer range.
- Ember Rhombus, a new auto-attack (iteration 196, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Star, between pulses (pulse on cooldown, no earlier auto-attack
  fired this step), it hits every living enemy whose Manhattan distance
  falls between `RHOMBUS_INNER` (140) and the derived `RHOMBUS_OUTER`
  (190, body-touching outer edge) when at least `RHOMBUS_MIN` (2) crowd
  the ring. Both edges are Manhattan, unlike Shell's Euclidean annulus
  and Diamond's Euclidean-inner/Manhattan-outer band, so a diagonal
  enemy can be hit at a Euclidean distance inside the pulse radius.
  `RHOMBUS_DAMAGE` 2 with knockback 24, cost 7, 4.5 s `rhombusCd`. Not
  pulse-family, so acolyte-shielded enemies take it like Flare and
  Spark. No manual key, no RNG draw. HUD chip mirrors the gate; two
  Manhattan-diamond outlines draw after the darkness while playing; a
  distinct `rhombus` audio cue. `RHOMBUS_OUTER_PER_STACK` and
  `derivedStats().rhombusOuter` are pre-wired for a Sunrhombus
  evolution (next iteration).
- Sunstar, the Ember Star evolution (iteration 195): a Hearth 🔥 30
  Epic boon. Each stack widens each spoke by
  `STAR_HALF_WIDTH_PER_STACK` 4px (`derivedStats().starHalfWidth`),
  at the same cost, cooldown, damage, knockback and range. No stack
  means the original 16px half-width; no RNG change; the spoke flash
  already draws at the derived half-width.
- Ember Star, a new auto-attack (iteration 194, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Shell, between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it sweeps six spokes on three axes
  60 degrees apart relative to the last movement direction, beyond
  the pulse radius out to `STAR_RANGE` (190) within
  `STAR_HALF_WIDTH` (16) — three axes, where Cross has two
  perpendicular axes and X has two diagonals — when at least
  `STAR_MIN` (2) living enemies touch a spoke. `STAR_DAMAGE` 2 with
  knockback 24, cost 7, 4.5 s `starCd`. Not pulse-family, so
  acolyte-shielded enemies take it like Flare and Spark. No manual
  key, no RNG draw. HUD chip mirrors the gate; three spoke lines
  draw after the darkness while playing; a distinct `star` audio
  cue. `STAR_HALF_WIDTH_PER_STACK` and `derivedStats().starHalfWidth`
  are wired to the Sunstar evolution (iteration 195).
- Sunshell, the Ember Shell evolution (iteration 193): a Hearth 🔥 30
  Epic boon. Each stack extends the Shell outer edge by
  `SHELL_OUTER_PER_STACK` 15px (`derivedStats().shellOuter`), at the
  same cost, cooldown, damage, knockback and inner edge. No stack
  means the original 175px outer edge; no RNG change; the annulus
  flash already draws at the derived outer range.
- Ember Shell, a new auto-attack (iteration 192, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Octagon, between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it hits every living enemy whose
  centre distance falls in the thin annulus beyond `SHELL_INNER` (140)
  out to the derived `SHELL_OUTER` (175, body-touching outer edge) —
  unlike Radiant Ring's full annulus from the pulse radius, enemies
  closer than `SHELL_INNER` are spared — when at least `SHELL_MIN` (2)
  crowd it. `SHELL_DAMAGE` 2 with knockback 24, cost 7, 4.5 s
  `shellCd`. Not pulse-family, so acolyte-shielded enemies take it
  like Flare and Spark. No manual key, no RNG draw. HUD chip mirrors
  the gate; a thin-annulus flash draws after the darkness while
  playing; a distinct `shell` audio cue. `SHELL_OUTER_PER_STACK` and
  `derivedStats().shellOuter` are pre-wired for a Sunshell evolution
  (iteration 193).
- Ming arena sprite, stage 3 (iteration 141): `drawFloor` draws the local
  `assets/ming/arena_8x5.png` (640×400, same 8:5 fit) as the lowest layer,
  pixelated, when loaded; the baked procedural floor remains the fallback
  while loading, on error, and where `Image` is absent. The PNG's decorative
  corner torches sit ~26px from the real `BRAZIERS`, so `maskArenaTorches`
  covers each measured flame core with a dark radial patch
  (`ARENA_DECOR_TORCH_MASK_RADIUS` 50) before `drawBraziers` draws the real
  bowls, flames and refuel rings on top — screenshot-verified as one
  brazier per corner. Layer order, viewport transform and darkness are
  unchanged.
- Ming enemies/props sprites, stage 2 (iteration 140): `drawEnemy` draws
  the local `assets/ming/` strips for shade/bloom/warden (centred, 4×
  radius, west-facing flip) replacing only the shaded body + details —
  telegraphs, eyes, charm/elite rings and HP bars stay; species without
  a strip keep the procedural body. `drawEmber` and the brazier flame
  layers use the ember/brazier strips (base-anchored, flicker-sized) with
  the procedural dot/tongues as fallbacks when sheets are unloaded. The
  generic `loadMingSprites()` loads all three maps once; `Image` absence
  keeps every fallback.
- Ming hero sprites, stage 1 (iteration 139): `drawPlayer` draws the local
  `assets/ming/` strips (idle / walk-down / dash-right / light-pulse, four
  128px frames each) when loaded, priority dash > pulse > walk > idle, feet
  anchored at `p.y + 16`, west dashes flipped; the procedural body remains
  the fallback while loading, on error, and where `Image` is absent. The
  lantern, magnet ring, dash trail and invulnerability blink are unchanged.
- Pure, seeded simulation (`src/game/`): waves, boons, enemies with light-fear,
  pulse/dash combat (dashing through an enemy strikes it once per dash),
  braziers, embers, particles, events.
- Canvas rendering with darkness/light-hole overlay, distinct enemy shapes,
  health bars, screen shake, wave/boss banners.
- Synthesized WebAudio SFX (no assets). DOM HUD + menu/pause/boon/game-over
  overlays, responsive layout.
- 375 automated tests (204 game + 10 meta + 7 RNG + 8 daily + 5 seed + 7 records + 12 input-queue + 40 render + 34 main/overlay
  integration tests + 14 audio tests + 11 UI/DOM-CSS contract tests + 3 real-browser smoke tests) including
  a 180-second headless gameplay smoke test, plus 42 runner regression tests
  (`npm run test:ralph`, PowerShell 5.1 and pwsh 7). The browser smoke tests
  (`tests/browser.test.mjs`, `npm run test:browser`) drive the real game
  in headless Chrome via playwright-core (dev-only dependency, no browser
  download; skips cleanly without a Chrome/Edge executable) through
  menu → start → pulse/dash → keyboard and HUD pause/resume, and through a
  boon-card click → natural contact game over at 1 HP → game-over restart,
  and through a keyboard Enter start → Digit2 boon pick → Numpad1 boon pick,
  asserting on the live DOM and failing on any page/console error;
  screenshots land in `%TEMP%\emberlight-browser-test\`.
- The headless smoke test is a progression regression gate, not just a
  crash check: a fleeing bot that pulses/dashes every step, refuels at
  the nearest brazier below 25 charge, and prefers damaging boons must
  reach wave ≥4 with ≥50 kills in 180 s on seeds 123 and 3 (measured
  wave 5, 85–91 kills). The previous direction-cycling bot ended 180 s
  still on wave 1 with 3 kills, so broken pulse/spawn/boon progression
  would have passed undetected.
- An invariant-fuzz gate runs up to 600 s per run under three bot
  strategies (random walk with pulse/dash spam, fleeing damaging build,
  fleeing survival build) on 4 seeds each, asserting after every step:
  player/enemy arena bounds, HP/charge bounds, field cap, dead-enemy
  filtering, dart-phase/grace validity, and monotonic score/kills/wave.
  Sensitivity was verified by temporarily breaking the final dead-filter,
  which the test catches at the first violating step.
- RNG state serialization (roadmap L-001, iteration 103): `mulberry32`
  exposes `getState()`/`setState()` on the still-callable `rng()` function,
  and `Game.getRngState()`/`setRngState()` delegate to it, so a mid-stream
  position can be saved and restored and the next spawns/drops/boon rolls
  repeat exactly. Draw sequence unchanged (pinned values); `setState`
  rejects non-integer states. Unlocks mid-run saves (L-029).
- Pulse/dash presses are queued as simulation actions, not frame-level
  edge triggers: a press arriving on a sub-step frame (routine at 120 Hz)
  survives until a fixed 60 Hz step consumes it, instead of being cleared
  by the per-frame `consume()` before any `update()` could see it. A press
  queued while not playing is also dropped before the fixed-step loop
  when a frame transitions into `playing` (Enter, P/Esc, or a boon
  digit), so it cannot fire on the first step of the new state.
- Queued actions are also dropped by the click handlers that enter
  `playing` between frames (Start/Restart via `startGame()`, Resume, and
  successful boon-card clicks, guarded so a stray click after resume does
  not drop a live press), so a pulse/dash queued while paused or choosing
  a boon cannot fire on the first step after a button transition either —
  the `frame()` guard only sees transitions made inside a frame.
- A step that leaves `playing` mid-frame (wave clear / death) drops the
  leftover fixed-step `accumulator` instead of carrying it into the next
  state: a 50 ms frame clearing the wave used to leave `accumulator >= STEP`,
  bursting up to 3 steps on the first frame back in play.
- Gamepad support (standard mapping, polled once per frame in
  `frame()`): left stick / D-pad move (stick axes below
  `GAMEPAD_DEADZONE` 0.25 count as centred, D-pad overrides the stick
  axis it belongs to), A queues a pulse and B a dash through the same
  action queue as Space/Shift, and Start maps to KeyP + Enter so it
  pauses/resumes or starts a run. Keyboard wins per axis, so a stick
  fills in only where no key is held. Buttons act on rising edges only,
  and a held Start does not re-fire after a blur/hide pause.
- A stationary dash continues in the last walking direction (initially
  east, matching `facing`), not the previous dash's direction — a first
  Shift press used to dash south from the seeded `dashDy: 1`.
- `doDash()` updates `facing` from the resolved dash direction (horizontal
  only, as walking does), so the lantern is drawn on the dash side instead
  of staying on the previous walk side for the dash duration.
- The dash-strike check uses the clamped (final) player position: the
  player is clamped to the arena immediately after dash movement, before
  the strike loop, instead of after it. Dashing west from the west edge
  overshot to x ≈ 3.67 for the strike check, so a shade 24px east (inside
  the 27px strike range from the clamped position) was missed.
- Enemies exactly on the player no longer freeze there: the toward-player
  vector is (0, 0), so the move divided by `hypot || 1` produced (0, 0)
  and contact hit on every invulnerability cycle forever, while a pulse
  damaged but never knocked the enemy away (its knockback direction was
  also (0, 0)). A coincident enemy now drifts east at its light-slowed
  speed (bursting darts keep their locked direction), and a pulse pushes
  a coincident enemy along the player's facing.
- A hit from exactly on the player still knocks the player away:
  `hurtPlayer()` used the same `hypot || 1` fallback, so a contact hit or
  bloom blast from a coincident source produced a (0, 0) knockback and
  left the player overlapped. The knockback now falls back to a
  deterministic east push (matching the coincident-enemy drift), so the
  hit separates the two.
- An enemy exactly on the player still draws two side-by-side eyes:
  `drawEnemy()` used the same `hypot || 1` fallback for facing, so both
  eye offsets collapsed onto the body centre. The render facing now falls
  back to east (as the simulation does), so the eyes stay distinct.
- Movement input is normalised for any non-zero vector, not just
  diagonals: a fractional input such as `{ dx: 0.5 }` walks at full
  speed and records a unit `lastDx/lastDy`, so the next stationary dash
  also travels at full `DASH_SPEED` instead of half speed.
- The pulse HUD mirrors `doPulse()`'s charge gate: with the cooldown
  expired but charge below `PULSE_COST` (14) it shows "Pulse needs N%
  more light" instead of "Pulse ready (Space)".
- Solar Lash, a new auto-attack finisher (iteration 143, continuing the
  P0b direction past L-059): between pulses (pulse on cooldown, no flare
  fired this step), it finishes the weakest living enemy within
  `LASH_RANGE` (150) whose HP is at most `LASH_MAX_HP` (2), for
  `LASH_DAMAGE` (2, cost 4, 1.8 s cooldown), lowest HP then nearest,
  deterministic, no RNG draw. The HUD shows a Lash chip mirroring the
  gate. No manual key.
- Sunpiercer, the Solar Lash evolution (iteration 144): a Hearth 🔥 30
  Epic boon. Each stack adds one more weakened target to a lash
  (`derivedStats().lashTargets = LASH_TARGETS` 1 + stacks), struck
  weakest-first at the same cost/cooldown and stopping mid-lash if a
  lethal bloom blast ends the run. No stack means the original
  single-target finisher; no charge, cooldown, or RNG change.
- Sunburst, the Flare evolution (iteration 145): a Hearth 🔥 30 Epic
  boon. Each stack widens the Flare cone by `FLARE_HALF_ANGLE_PER_STACK`
  (0.12 rad, `derivedStats().flareHalfAngle`), at the same cost,
  cooldown, damage and knockback. No stack means the original cone;
  no RNG change.
- Ember Reprisal, a reactive auto-attack (iteration 146): a landed,
  survived hit (contact, projectile, bloom blast via `hurtPlayer()`)
  fires a radial burst — `REPRISAL_DAMAGE` 2 to every living enemy
  within `REPRISAL_RADIUS` 130, knockback 25 — for `REPRISAL_COST` 6
  on a 5 s `reprisalCd`. The only attack triggered by being struck, so
  it punishes the attacker rather than filling a gap between pulses;
  the cooldown is set before the damage loop (a blast kill cannot
  re-trigger it) and the burst ignores the acolyte shield like Flare
  and Spark. No manual key, no RNG draw. HUD chip mirrors the
  cooldown/charge gate; a distinct `reprisal` audio cue layers on the
  hurt tone.
- Counterflare, the Ember Reprisal evolution (iteration 147): a Hearth
  🔥 30 Epic boon. Each stack widens the Reprisal burst by
  `REPRISAL_RADIUS_PER_STACK` 25px (`derivedStats().reprisalRadius`),
  at the same cost, cooldown, damage and knockback. No stack means the
  original 130px burst; no RNG change.
- Radiant Lance, a new auto-attack (iteration 148, continuing the P0b
  direction past L-059): on a pulse-ready step where no pulse and no
  Chain Spark fired, it beams along the last movement direction
  (`lastDx`/`lastDy`, initially east) — every living enemy whose body
  touches the corridor (projection 0..`LANCE_RANGE` 260, perpendicular
  within `LANCE_HALF_WIDTH` 18) takes `LANCE_DAMAGE` 2 with knockback 22
  along the beam, cost 8, 4 s `lanceCd`. A linear shape none of the
  radial/cone/chain attacks have; it ignores the acolyte shield like
  Flare and Spark. No manual key, no RNG draw. HUD chip mirrors the
  gate; a beam flash draws after the darkness while playing; a distinct
  `lance` audio cue.
- Sunlance, the Radiant Lance evolution (iteration 149): a Hearth 🔥 30
  Epic boon. Each stack widens the Lance corridor by
  `LANCE_HALF_WIDTH_PER_STACK` 8px (`derivedStats().lanceHalfWidth`),
  at the same cost, cooldown, damage and knockback. No stack means the
  original 18px half-width; no RNG change; beam flash is unchanged.
- Sunfall, a new auto-attack (iteration 150, continuing the P0b
  direction past L-059): between pulses (pulse on cooldown, no flare
  or lash fired this step), it bursts at the nearest living enemy
  beyond the pulse radius but within `SUNFALL_RANGE` (210) when at
  least two living enemies crowd its `SUNFALL_RADIUS` (70) splash —
  `SUNFALL_DAMAGE` 2 with knockback 22 away from the blast centre,
  cost 7, 3.5 s cooldown. Enemy-centred, unlike the player-centred
  radial attacks; ignores the acolyte shield like Flare and Spark.
  No manual key, no RNG draw. HUD chip mirrors the gate; a splash
  ring draws after the darkness while playing; a distinct `sunfall`
  audio cue. Evolution: Sunshower (iteration 151).
- Sunshower, the Sunfall evolution (iteration 151): a Hearth 🔥 30
  Epic boon. Each stack widens the Sunfall splash by
  `SUNFALL_RADIUS_PER_STACK` (15px, `derivedStats().sunfallRadius`), at
  the same cost, cooldown, damage and knockback. No stack means the
  original 70px splash; no RNG change; the splash flash still draws at
  the base radius.
- Ember Javelin, a new auto-attack (iteration 156, continuing the P0b
  direction past L-059): between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it launches a travelling projectile at
  the nearest living enemy beyond the pulse radius but within
  `JAVELIN_RANGE` (230) — the first player projectile, unlike every
  instant-hit auto-attack. The javelin travels at `JAVELIN_SPEED` (460)
  for `JAVELIN_LIFE` (0.6 s), hits the first living enemy it touches for
  `JAVELIN_DAMAGE` 2 with knockback 20, cost 6, 3 s cooldown, and is
  spent on contact or expiry. A javelin kill after the dead-filter is
  filtered again so no dead enemy is observable at a step's end. Not
  pulse-family (acolyte shield ignored). No manual key, no RNG draw.
  HUD chip mirrors the gate; the javelin draws as a bright streak
  before the player; a distinct `javelin` audio cue. Evolution:
  Sunjavelin (iteration 157).
- Sunjavelin, the Ember Javelin evolution (iteration 157): a Hearth
  🔥 30 Epic boon (one-time unlock). Each stack extends the Javelin
  range by `JAVELIN_RANGE_PER_STACK` (30px,
  `derivedStats().javelinRange`) and its speed by
  `JAVELIN_SPEED_PER_STACK` (60, `derivedStats().javelinSpeed`), so
  `JAVELIN_LIFE` still covers the extended range; cost, cooldown,
  damage and knockback unchanged. No stack means the original
  230px/460 Javelin; no RNG change.
- Radiant Ring, a new auto-attack (iteration 158, continuing the P0b
  direction past L-059): between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it hits every living enemy in the band
  beyond the pulse radius out to `RING_RANGE` (205) when at least
  `RING_MIN` (2) crowd it — an annulus, unlike the pulse/Reprisal
  discs, the cone, line, chain and enemy-centred splash. `RING_DAMAGE`
  2 with knockback 24 outward, cost 7, 4 s `ringCd`. Not pulse-family,
  so acolyte-shielded enemies take it like Flare and Spark. No manual
  key, no RNG draw. HUD chip mirrors the gate; the annulus flash draws
  after the darkness while playing; a distinct `ring` audio cue.
- Ember Flank, a new auto-attack (iteration 164, continuing the P0b
  direction past L-059): between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it fires two lateral cones perpendicular
  to the last movement direction (`lastDx`/`lastDy`, initially
  north/south) beyond the pulse radius out to `FLANK_RANGE` (180) within
  `FLANK_HALF_ANGLE` (0.55 rad) when at least `FLANK_MIN` (2) living
  enemies crowd the two cones combined — `FLANK_DAMAGE` 2 with knockback
  24, cost 7, 4 s `flankCd`. A side-cone shape none of the forward/rear
  cones, line, cross or annulus attacks have; ignores the acolyte
  shield like Flare and Spark. No manual key, no RNG draw. HUD chip
  mirrors the gate; two wedge flashes draw after the darkness while
  playing; a distinct `flank` audio cue. Evolution: Sunflank
   (iteration 165).
- Sunflank, the Ember Flank evolution (iteration 165): a Hearth 🔥 30
  Epic boon. Each stack widens both Flank side cones by
  `FLANK_HALF_ANGLE_PER_STACK` (0.12 rad, `derivedStats().flankHalfAngle`),
  at the same cost, cooldown, damage and knockback. No stack means the
  original 0.55 rad cones; no RNG change; the wedge flashes now draw at
  the widened angle.
- Ember Arc, a new auto-attack (iteration 166, continuing the P0b
  direction past L-059): between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it sweeps a forward annular sector along
  the last movement direction (`lastDx`/`lastDy`, initially east) beyond
  the pulse radius out to `ARC_RANGE` (200) within `ARC_HALF_ANGLE`
  (0.85 rad) when at least `ARC_MIN` (2) living enemies crowd it —
  `ARC_DAMAGE` 2 with radial knockback 24, cost 7, 4 s `arcCd`. A front
  arc combines the Ring's range band with Flare's facing, excluding
  close range (pulse) and rear/sides (Backdraft/Flank); ignores the
  acolyte shield like Flare and Spark. No manual key, no RNG draw. HUD
  chip mirrors the gate; a sector flash draws after the darkness while
  playing; a distinct `arc` audio cue. Evolution: Sunarc (iteration 167).
- Sunarc, the Ember Arc evolution (iteration 167): a Hearth 🔥 30
  Epic boon. Each stack widens the Arc front sector by
  `ARC_HALF_ANGLE_PER_STACK` (0.12 rad, `derivedStats().arcHalfAngle`),
  at the same cost, cooldown, damage and knockback. No stack means the
  original 0.85 rad sector; no RNG change; the sector flash now draws
  at the widened angle.
- Ember X, a new auto-attack (iteration 168, continuing the P0b
  direction past L-059): between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it sweeps both diagonals at 45 degrees
  to the last movement direction (`lastDx`/`lastDy`, initially east)
  beyond the pulse radius out to `X_RANGE` (175) within `X_HALF_WIDTH`
  (16) when at least `X_MIN` (2) living enemies touch either diagonal —
  `X_DAMAGE` 2 with knockback 24, cost 7, 4.5 s `xCd`. The diagonal
  counterpart of the plus-shaped Ember Cross; ignores the acolyte
  shield like Flare and Spark. No manual key, no RNG draw. HUD chip
  mirrors the gate; two diagonal flashes draw after the darkness while
  playing; a distinct `emberx` audio cue.
- Sunx, the Ember X evolution (iteration 169): a Hearth 🔥 30 Epic
  boon. Each stack widens the X arms by `X_HALF_WIDTH_PER_STACK` (4px,
  `derivedStats().xHalfWidth`), at the same cost, cooldown, damage and
  knockback. No stack means the original 16px half-width; no RNG
  change; the diagonal flash is unchanged.
- Ember Envelop, a new auto-attack (iteration 170, continuing the P0b
  direction past L-059): between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it fires only when at least one living
  enemy lies in each of the four quadrants around the player (relative
  to the last movement direction) in the band beyond the pulse radius
  out to `ENVELOP_RANGE` (210) — a distribution trigger none of the
  count/shape attacks have — then damages every living enemy in that
  band for `ENVELOP_DAMAGE` 2 with radial knockback 26, cost 7, 5 s
  `envelopCd`. Not pulse-family, so acolyte-shielded enemies take it
  like Flare and Spark. No manual key, no RNG draw. HUD chip mirrors
  the gate; a band-edge ring draws after the darkness while playing; a
  distinct `envelop` audio cue. Evolution: Sunenvelop (iteration 171).
- Sunenvelop, the Ember Envelop evolution (iteration 171): a Hearth 🔥 30
  Epic boon. Each stack extends the Envelop band by `ENVELOP_RANGE_PER_STACK`
  (20px, `derivedStats().envelopRange`), at the same cost, cooldown, damage
  and knockback. No stack means the original 210px band; no RNG change;
  the band-edge flash now draws at the widened range.
- Lantern Breaker, a new auto-attack (iteration 172, continuing the P0b
  direction now that every attack has an evolution): between pulses
  (pulse on cooldown, no earlier auto-attack fired this step — the Arc/X/
  Envelop results are now captured so Breaker never double-fires with
  them), it strikes the highest-HP living enemy (at least
  `BREAKER_MIN_HP` 3, ties by nearest) in the band beyond the pulse
  radius out to `BREAKER_RANGE` (210) for `BREAKER_DAMAGE` 4 with
  knockback 30, cost 9, 5 s `breakerCd` — a toughness targeting profile
  no other attack uses. Not pulse-family, so acolyte-shielded enemies
  take it like Flare and Spark. No manual key, no RNG draw. HUD chip
  mirrors the gate; a ring at the struck enemy draws after the darkness
  while playing; a distinct `breaker` audio cue. `BREAKER_DAMAGE_PER_STACK`
  Evolution: Sunbreaker (iteration 173). Also fixed a latent
  leak the new attack's fuzz run exposed: a spitter projectile hit
  triggering Ember Reprisal after the dead-filter could leave a corpse
  observable at a step's end — the projectile pass now re-filters, as
  the javelin pass does.
- Ember Farfall, a new auto-attack (iteration 174, continuing the P0b
  direction now that every attack has an evolution): between pulses
  (pulse on cooldown, no earlier auto-attack fired this step), it
  bursts at the farthest living enemy beyond the pulse radius but
  within `FARFALL_RANGE` (260) when at least `FARFALL_MIN` (2) living
  enemies crowd its `FARFALL_RADIUS` (65) splash — `FARFALL_DAMAGE` 2
  with knockback 22 away from the blast centre, cost 7, 4 s
  `farfallCd`. Enemy-centred like Sunfall but farthest, not nearest;
  ignores the acolyte shield like Flare and Spark. No manual key, no
  RNG draw. HUD chip mirrors the gate; a splash ring draws after the
  darkness while playing; a distinct `farfall` audio cue. Evolution:
  Sunfarfall (iteration 175).
- Ember Scour, a new auto-attack (iteration 176, continuing the P0b
  direction now that every attack has an evolution): between pulses
  (pulse on cooldown, no earlier auto-attack fired this step), it scours
  every living enemy at or below `SCOUR_MAX_HP` (2) in the band beyond
  the pulse radius out to `SCOUR_RANGE` (220) — only when at least
  `SCOUR_MIN` (2) are wounded — for `SCOUR_DAMAGE` (2, knockback 22,
  cost 7, 4.5 s `scourCd`). Unlike Lash's single weakest target it
  finishes several wounded enemies at once, at longer range; ignores
  the acolyte shield like Flare and Spark. No manual key, no RNG draw.
  HUD chip mirrors the gate; a range ring draws after the darkness
  while playing; a distinct `scour` audio cue. Evolution: Sunscour
  (iteration 177).
- Sunscour, the Ember Scour evolution (iteration 177): a Hearth 🔥 30
  Epic boon. Each stack extends the Scour band by
  `SCOUR_RANGE_PER_STACK` (20px, `derivedStats().scourRange`), at the
  same cost, cooldown, damage and knockback. No stack means the
  original 220px band; no RNG change; the range ring still draws at the
  base range.
- Ember Tail, a new auto-attack (iteration 178, continuing the P0b
  direction now that every attack has an evolution): between pulses
  (pulse on cooldown, no earlier auto-attack fired this step), it
  sweeps a narrow rear corridor opposite the last movement direction
  (`-lastDx`/`-lastDy`, initially west) beyond the pulse radius out to
  `TAIL_RANGE` (200) within `TAIL_HALF_WIDTH` (16) when at least
  `TAIL_MIN` (2) living enemies touch it — `TAIL_DAMAGE` 2 with
  knockback 24, cost 7, 4.5 s `tailCd`. The rear counterpart of the
  forward Radiant Lance beam and the narrow counterpart of the wide
  rear Backdraft cone; ignores the acolyte shield like Flare and
  Spark. No manual key, no RNG draw. HUD chip mirrors the gate; a rear
  line draws after the darkness while playing; a distinct `tail` audio
  cue. Evolution: Suntail (iteration 179).
- Suntail, the Ember Tail evolution (iteration 179): a Hearth 🔥 30
  Epic boon. Each stack widens the Tail rear corridor by
  `TAIL_HALF_WIDTH_PER_STACK` (4px, `derivedStats().tailHalfWidth`),
  at the same cost, cooldown, damage, knockback and range. No stack
  means the original 16px half-width; no RNG change; the rear-line
  flash still draws at the base range.
- Ember Wake, a new auto-attack (iteration 180, continuing the P0b
  direction now that every attack has an evolution): between pulses
  (pulse on cooldown, no earlier auto-attack fired this step), it
  sweeps a wide rear half-sector annulus opposite the last movement
  direction (`-lastDx`/`-lastDy`, initially west) beyond the pulse
  radius out to `WAKE_RANGE` (190) within `WAKE_HALF_ANGLE` (1.2 rad)
  when at least `WAKE_MIN` (2) living enemies crowd it — `WAKE_DAMAGE`
  2 with knockback 24, cost 7, 4.5 s `wakeCd`. A broad rear fan where
  Backdraft's narrow cone and Tail's line miss; ignores the acolyte
  shield like Flare and Spark. No manual key, no RNG draw. HUD chip
  mirrors the gate; a rear wedge draws after the darkness while
  playing; a distinct `wake` audio cue. Evolution: Sunwake
  (iteration 181, below).
- Sunwake, the Ember Wake evolution (iteration 181): a Hearth 🔥 30
  Epic boon. Each stack widens the Wake rear sector by
  `WAKE_HALF_ANGLE_PER_STACK` (0.12 rad, `derivedStats().wakeHalfAngle`,
  pre-wired in iteration 180), at the same cost, cooldown, damage,
  knockback and range. No stack means the original 1.2 rad half-angle;
  no RNG change; the rear-wedge flash still draws at the base range.
- Ember Pincer, a new auto-attack (iteration 182, continuing the P0b
  direction now that every attack has an evolution): between pulses
  (pulse on cooldown, no earlier auto-attack fired this step), it opens
  twin cones both ways along the last movement direction
  (`lastDx`/`lastDy`, initially east) beyond the pulse radius out to
  `PINCER_RANGE` (185) within `PINCER_HALF_ANGLE` (0.5 rad) when at
  least `PINCER_MIN` (2) living enemies crowd the two cones combined —
  `PINCER_DAMAGE` 2 with knockback 24, cost 7, 4.5 s `pincerCd`. One
  enemy ahead and one behind trigger it where neither Flare's forward
  cone nor Backdraft's rear cone alone would; ignores the acolyte
  shield like Flare and Spark. No manual key, no RNG draw. HUD chip
  mirrors the gate; two wedges draw after the darkness while playing;
  a distinct `pincer` audio cue. Evolution: Sunpincer
  (iteration 183, below).
- Sunpincer, the Ember Pincer evolution (iteration 183): a Hearth 🔥 30
  Epic boon. Each stack widens both Pincer cones by
  `PINCER_HALF_ANGLE_PER_STACK` (0.12 rad, `derivedStats().pincerHalfAngle`,
  pre-wired in iteration 182), at the same cost, cooldown, damage,
  knockback and range. No stack means the original 0.5 rad half-angle;
  no RNG change; the twin-wedge flash still draws at the widened angle.
- Ember Diamond, a new auto-attack (iteration 184, continuing the P0b
  direction now that every attack has an evolution): between pulses
  (pulse on cooldown, no earlier auto-attack fired this step — dispatched
  last, after Pincer), it hits every living enemy beyond the pulse
  radius whose Manhattan distance falls within `DIAMOND_RANGE` (200) —
  a rotated-square band reaching full range on the cardinal axes but
  only `DIAMOND_RANGE / sqrt(2)` diagonally, unlike the circular Ring
  annulus — when at least `DIAMOND_MIN` (2) fall inside it.
  `DIAMOND_DAMAGE` 2 with knockback 24, cost 7, 4.5 s `diamondCd`. Not
  pulse-family, so acolyte-shielded enemies take it like Flare and
  Spark. No manual key, no RNG draw. HUD chip mirrors the gate; a
  rotated-square flash draws after the darkness while playing; a
  distinct `diamond` audio cue. Evolution: Sundiamond (iteration 185).
- Sundiamond, the Ember Diamond evolution (iteration 185): a Hearth 🔥 30
  Epic boon. Each stack extends the Diamond band by
  `DIAMOND_RANGE_PER_STACK` (20px, `derivedStats().diamondRange`), at the
  same cost, cooldown, damage and knockback. No stack means the original
  200px band; no RNG change; the rotated-square flash still draws at the
  derived range.
- Ember Square, a new auto-attack (iteration 186, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Diamond, between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it hits every living enemy beyond the
  pulse radius whose Chebyshev distance falls within `SQUARE_RANGE`
  (195) — an axis-aligned square reaching full range on the diagonals
  as well as the cardinal axes, unlike the Diamond's Manhattan band —
  when at least `SQUARE_MIN` (2) fall inside it. `SQUARE_DAMAGE` 2 with
  knockback 24, cost 7, 4.5 s `squareCd`. Not pulse-family, so
  acolyte-shielded enemies take it like Flare and Spark. No manual key,
  no RNG draw. HUD chip mirrors the gate; a square flash draws after the
  darkness while playing; a distinct `square` audio cue.
  `SQUARE_RANGE_PER_STACK` and `derivedStats().squareRange` are
  pre-wired for a Sunsquare evolution (iteration 187).
- Sunsquare, the Ember Square evolution (iteration 187): a Hearth 🔥 30
  Epic boon. Each stack extends the Square band by
  `SQUARE_RANGE_PER_STACK` (20px, `derivedStats().squareRange`), at the
  same cost, cooldown, damage and knockback. No stack means the original
  195px band; no RNG change; the square flash already drew at the derived
  range.
- Ember Hex, a new auto-attack (iteration 188, continuing the P0b
  direction): dispatched last, after Square, between pulses (pulse on
  cooldown, no earlier auto-attack fired this step), it hits every living
  enemy beyond the pulse radius whose |dx|, |dy| and |dx + dy| all fall
  within `HEX_RANGE` (190) — a hexagon, the Square with its diagonal
  corners cut off — when at least `HEX_MIN` (2) fall inside it.
  `HEX_DAMAGE` 2 with knockback 24, cost 7, 4.5 s `hexCd`. Not
  pulse-family, so acolyte-shielded enemies take it like Flare and Spark.
  No manual key, no RNG draw. HUD chip mirrors the gate; a hexagon flash
  draws after the darkness while playing; a distinct `hex` audio cue.
  `HEX_RANGE_PER_STACK` and `derivedStats().hexRange` are pre-wired for a
  Sunhex evolution (next iteration).
- Sunhex, the Ember Hex evolution (iteration 189): a Hearth 🔥 30 Epic
  boon. Each stack extends the Hex band by `HEX_RANGE_PER_STACK` (20px,
  `derivedStats().hexRange`), at the same cost, cooldown, damage and
  knockback. No stack means the original 190px band; no RNG change; the
  hexagon flash already draws at the derived range.
- Ember Octagon, a new auto-attack (iteration 190, continuing the P0b
  direction now that every attack has an evolution): dispatched last,
  after Hex, between pulses (pulse on cooldown, no earlier auto-attack
  fired this step — the Hex result is now captured so Octagon never
  double-fires with it), it hits every living enemy beyond the pulse
  radius whose |dx|, |dy|, |dx + dy| and |dx - dy| all fall within
  `OCTAGON_RANGE` (185) — an octagon, the Hex with its remaining
  anti-diagonal corners cut off, reaching full range only on the
  cardinal axes — when at least `OCTAGON_MIN` (2) fall inside it.
  `OCTAGON_DAMAGE` 2 with knockback 24, cost 7, 4.5 s `octagonCd`. Not
  pulse-family, so acolyte-shielded enemies take it like Flare and Spark.
  No manual key, no RNG draw. HUD chip mirrors the gate; an octagon flash
  draws after the darkness while playing; a distinct `octagon` audio cue.
  `OCTAGON_RANGE_PER_STACK` and `derivedStats().octagonRange` are
  pre-wired for a Sunoctagon evolution (next iteration).
- Sunoctagon, the Ember Octagon evolution (iteration 191): a Hearth 🔥 30
  Epic boon. Each stack extends the Octagon band by
  `OCTAGON_RANGE_PER_STACK` (20px, `derivedStats().octagonRange`), at the
  same cost, cooldown, damage and knockback. No stack means the original
  185px band; no RNG change; the octagon flash already draws at the
  derived range.
- Sunfarfall, the Ember Farfall evolution (iteration 175): a Hearth 🔥 30
  Epic boon. Each stack widens the Farfall splash by
  `FARFALL_RADIUS_PER_STACK` (15px, `derivedStats().farfallRadius`), at the
  same cost, cooldown, damage and knockback. No stack means the original
  65px splash; no RNG change; the splash flash still draws at the base
  radius.
- Sunbreaker, the Lantern Breaker evolution (iteration 173): a Hearth 🔥 30
  Epic boon. Each stack adds `BREAKER_DAMAGE_PER_STACK` (1, `derivedStats().breakerDamage`)
  to the Breaker strike, at the same cost, cooldown, range, knockback and
  toughness targeting. No stack means the original 4 damage; no RNG change.
- Sunbackdraft, the Backdraft evolution (iteration 163): a Hearth 🔥 30
  Epic boon. Each stack widens the Backdraft rear cone by
  `BACKDRAFT_HALF_ANGLE_PER_STACK` (0.12 rad, `derivedStats().backdraftHalfAngle`),
  at the same cost, cooldown, damage and knockback. No stack means the
  original 0.6 rad cone; no RNG change; the wedge flash now draws at the
  widened angle.
- Sunring, the Radiant Ring evolution (iteration 159): a Hearth 🔥 30
  Epic boon. Each stack extends the Ring band's outer range by
  `RING_RANGE_PER_STACK` (20px, `derivedStats().ringRange`), at the same
  cost, cooldown, damage and knockback. No stack means the original
  205px band; no RNG change; the annulus flash now draws at the widened
  range.
- Ember Cross, a new auto-attack (iteration 160, continuing the P0b
  direction past L-059): between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it sweeps a plus along the last movement
  direction and its perpendicular, both ways, beyond the pulse radius
  out to `CROSS_RANGE` (175, half-width 16) — unlike the one-way
  Radiant Lance beam. It fires only when at least `CROSS_MIN` (2) living
  enemies touch an arm, dealing `CROSS_DAMAGE` 2 with radial knockback
  24, cost 7, 4.5 s `crossCd`. Not pulse-family, so acolyte-shielded
  enemies take it like Flare and Spark. No manual key, no RNG draw. HUD
  chip mirrors the gate; the plus flash draws after the darkness while
  playing; a distinct `cross` audio cue. Evolution: Suncross (iteration 161).
- Suncross, the Ember Cross evolution (iteration 161): a Hearth 🔥 30
  Epic boon. Each stack widens the Cross arms by
  `CROSS_HALF_WIDTH_PER_STACK` (4px, `derivedStats().crossHalfWidth`),
  at the same cost, cooldown, damage, knockback and range. No stack
  means the original 16px half-width; no RNG change; the plus flash
  is unchanged.
- Backdraft, a new auto-attack (iteration 162, continuing the P0b
  direction past L-059): between pulses (pulse on cooldown, no earlier
  auto-attack fired this step), it fires a cone opposite the last
  movement direction (`lastDx`/`lastDy`, initially west-facing) beyond
  the pulse radius out to `BACKDRAFT_RANGE` (180) within
  `BACKDRAFT_HALF_ANGLE` (0.6 rad) when at least `BACKDRAFT_MIN` (2)
  living enemies crowd it — `BACKDRAFT_DAMAGE` 2 with radial knockback
  24, cost 7, 4 s `backdraftCd`. A rear cone, unlike the forward Flare
  cone, the one-way Lance, or the both-ways Cross; ignores the acolyte
  shield like Flare and Spark. No manual key, no RNG draw. HUD chip
  mirrors the gate; a wedge flash draws after the darkness while
  playing; a distinct `backdraft` audio cue. Evolution: Sunbackdraft
  (iteration 163).
- Sunshot, a new auto-attack (iteration 154, continuing the P0b
  direction past L-059): between pulses (pulse on cooldown, no flare,
  lash, sunfall or tether fired this step), it snipes the farthest
  living enemy beyond the pulse radius but within `SUNSHOT_RANGE` (280),
  for `SUNSHOT_DAMAGE` 3 with knockback 18, cost 7, 3.5 s cooldown.
  Omnidirectional long-range single-target, unlike the movement-axis
  Radiant Lance; not pulse-family, so acolyte-shielded enemies take it
  like Flare and Spark. No manual key, no RNG draw. HUD chip mirrors
  the gate; a tracer line draws after the darkness while playing; a
  distinct `sunshot` audio cue. Evolution: Sunsnipe (iteration 155).
- Sunsnipe, the Sunshot evolution (iteration 155): a Hearth Epic boon
  (one-time 🔥 30 unlock). Each stack extends the Sunshot range by
  `SUNSHOT_RANGE_PER_STACK` (30px, `derivedStats().sunshotRange`), at the
  same cost, cooldown, damage and knockback. No stack means the original
  280px range; no RNG change; the tracer flash is unchanged.
- Suntether, the Lantern Tether evolution (iteration 153): a Hearth 🔥 30
  Epic boon. Each stack widens the Tether range by `TETHER_RANGE_PER_STACK`
  (20px, `derivedStats().tetherRange`) and strengthens the pull by
  `TETHER_PULL_PER_STACK` (8px, `derivedStats().tetherPull`), at the same
  cost, cooldown and touch gap. No stack means the original 190px/42px
  Tether; no RNG change; the flash ring now draws at the widened range.
- Lantern Tether, a new auto-attack (iteration 152, continuing the P0b
  direction past L-059): between pulses (pulse on cooldown, no flare,
  lash or sunfall fired this step), when at least two living enemies
  are within `TETHER_RANGE` (190), it pulls each toward the player by
  up to `TETHER_PULL` (42px), stopping `TETHER_GAP` (4px) short of touch
  range so the pull itself never causes a contact hit, for
  `TETHER_COST` (6) on a 4 s `tetherCd`. No damage, so no acolyte-shield
  interaction; no manual key, no RNG draw. HUD chip mirrors the gate; a
  range ring draws after the darkness while playing; a distinct
  `tether` audio cue.
- Flare, the first new auto-ability (iteration 115, roadmap L-056): when
  the pulse is on cooldown, charge is at least `FLARE_COST` (8), and at
  least two living enemies are within `FLARE_RANGE` (190), the simulation
  fires a cone (half-angle 0.52 rad) aimed at the midpoint of the closest
  enemy pair, dealing `FLARE_DAMAGE` (2) with light knockback and setting
  a 3.2 s `flareCd`. A pulse fired on the same step suppresses flare, so
  a cluster never takes both together; no manual key, no RNG draw. The
  HUD shows a Flare chip mirroring the gate ("Flare ready" / countdown /
  "Flare armed" while the pulse is ready / charge shortfall).
- Ember Trail, a dash-changing upgrade (iteration 118, roadmap L-059):
  a Hearth-unlocked 🔥 30 boon (like Echo Pulse / Arc Web) so the fresh
  pool stays at eight. With ≥1 stack, a dash drops lingering light
  segments every `DASH_TRAIL_SPACING` (28px) along its path; each
  segment burns an enemy standing on it once (`DASH_TRAIL_DAMAGE` 1,
  `DASH_TRAIL_RADIUS` 32, `DASH_TRAIL_DURATION` 1.6s, extra stacks
  lengthen it ×1.25 compounding). A just-dropped segment waits one
  step so the dash strike stays the only hit on its drop step. No
  charge, cooldown, or RNG draw; no stack means no segments.
- Solar Crown, the first L-014 build-defining epic (iteration 121): a
  Hearth-unlocked 🔥 30 boon (Epic, like the other unlocks). A pulse
  hitting at least `SOLAR_CROWD_MIN` (3) enemies deals
  `SOLAR_BONUS_DAMAGE` (1, sqrt-scaled per stack) extra damage to each
  enemy it hit, in a bonus pass after the main pulse loop — only while
  still playing and skipping enemies the main pass already killed. No
  charge, cooldown, or RNG draw; no stack means ordinary pulses. Three
  more L-014 boons remain.
- Glass Bloom, the second L-014 build-defining epic (iteration 122): a
  Hearth-unlocked 🔥 30 boon (Epic). A pulse hitting a surviving bloom
  charms it for `GLASS_BLOOM_CHARM_TIME` (4 s, ×1.25 compounding per
  extra stack): it flees the player, cannot touch (enemy loop and
  post-separation contact both skip charmed blooms), and its death
  blast spares the player while still hurting neighbouring enemies. A
  killed bloom explodes normally; echo/flare/spark/dash hits do not
  charm. No charge, cooldown, or RNG draw; no stack means ordinary
  blooms. A gold ring marks a charmed bloom in render. Two more L-014
  boons remain (Comet Heart, Deep Coat).
- Comet Heart, the third L-014 build-defining epic (iteration 123): a
  Hearth-unlocked 🔥 30 boon (Epic). Dash strikes deal
  `COMET_BONUS_DAMAGE` (1, sqrt-scaled per stack) extra damage and
  `COMET_KNOCKBACK_MULT` (1.3, compounding per stack) knockback, on top
  of Heavy Lantern's multiplier — nothing lingers like Ember Trail, the
  dash itself is the heavier strike. No charge, cooldown, or RNG draw;
  no stack means ordinary dash strikes. One L-014 boon remained
  (Deep Coat).
- Nova Heart, the first evolution (iteration 126, roadmap L-017, stack
  form): Bright Pulse at 3 stacks evolves — every pulse leaves a burning
  ring anchored at the pulse origin (`NOVA_RING_DPS` 2, 1.2 s, pulse
  radius) that burns enemies inside it post-separation. The 3rd stack
  emits one `evolution` event and a "☀ Nova Heart awakens!" banner. The
  roadmap's Sunstone-relic gate is deferred until relics land (L-018),
  so the threshold alone triggers it. No charge, cooldown, or RNG draw.
- Solar Halo, the second L-017 evolution (iteration 127, roadmap L-017):
  Thorn Glow at 3 stacks extends the passive burn `SOLAR_HALO_RADIUS`
  (50px) beyond the lantern radius at the normal thorn dps, in both the
  enemy-loop and post-separation burn passes; light-fear still follows
  the lantern radius alone. One `evolution` event on the threshold pick,
  a dashed gold halo ring in render, and a "Solar Halo awakens!"
  banner. No charge, cooldown, or RNG draw; below 3 stacks Thorn Glow
  is unchanged. (The roadmap brief called this evolution "Sunfire Halo".)
- Reverberation, the third L-017 evolution (iteration 129): Echo Pulse at
  3 stacks schedules two delayed novas per pulse, spaced by the
  stack-shortened echo delay, each at half pulse damage (tracked by
  `pendingEchoCount`; the second is scheduled only if the run is still
  playing after the first). One `evolution` event on the threshold pick
  and a "Reverberation awakens!" banner. No charge, cooldown, or RNG
  draw; below 3 stacks Echo Pulse is unchanged.
- Relics v1 (roadmap L-018): Sunstone and Warding Bell as one-time
  pickups on seeded edge midpoints (placement hashed from the run seed,
  never drawing from the run RNG, so pinned streams are unchanged).
  Touching a relic claims it for the run: Sunstone widens the pulse
  radius by `SUNSTONE_PULSE_RADIUS_BONUS` (25), Warding Bell lengthens
  post-hit invulnerability by `WARDING_BELL_INVULN_BONUS` (0.6 s). A
  `relic` event drives a banner + chime, the relics draw before the
  darkness, and the HUD shows a "Relic:" chip for owned pickups.
- Flicker lantern (iteration 130, roadmap L-019): a Hearth 🔥 30 one-time
  unlock (`flicker-lantern`, `lantern` field like the boon unlocks) whose
  radius breathes ±12% sinusoidally and bursts +30px for 0.8 s every 6 s,
  as a pure function of simulation time (no RNG draw, fog surge still
  shrinks it). `startGame(..., lanternId)` normalises unknown ids to
  'classic'; the menu 🏮 button switches only among unlocked lanterns
  (persisted `emberlight.lantern.v1`) and Daily runs always use classic.
  No stack means the steady classic radius.
- Synergies v1 (iteration 125, roadmap L-015): `SYNERGIES` data table in
  `src/game/boons.js` with `activeSynergies()`/`synergyCompletes()` helpers.
  Two live pairs via `derivedStats()`: Sun Aura (Thorn Glow + Wide Lantern,
  +1 flat thorn dps) and Comet Dash (Comet Heart + Swift Dash, +0.5 flat
  comet bonus damage) — one stack of each is enough, extras do not scale
  the bonus. Boon cards badge "Completes synergy: …" and the HUD shows
  active synergies. No RNG draw, no charge/cooldown.
- Deep Coat, the fourth and final L-014 build-defining epic (iteration 124):
  a Hearth-unlocked 🔥 30 boon (Epic). A dash leaves one light puddle
  (`DEEP_COAT_RADIUS` 55, 3 s ×1.25 compounding per stack) at its clamped
  end position; enemies standing in it move at `DEEP_COAT_SLOW_MULT` (0.5),
  Pyre and bursting darts exempt like light-fear. Unlike Ember Trail the
  puddle deals no damage and covers one spot, not a path. No charge,
  cooldown, or RNG draw; no stack means ordinary dashes. Rendered as a
  fading gold pool before the darkness. L-014 is complete.
- Trials vows (iteration 119, roadmap L-012): two free, toggleable
  Hearth modifiers — Faster Dark (lantern drain ×1.25) and Fragile
  Flame (−2 starting HP, floored at 2) — each multiplying score and
  Ashes (×1.25 / ×1.5, composing multiplicatively with each other and
  additively with Hardy Heart on HP). Pure `toggleVow()` in
  `src/game/meta.js` (sanitised `vows` map, unknown ids → null);
  `metaBonuses()` folds them into `drainMult`/`scoreMult`/`ashesMult`,
  applied in `Game.startGame()` (drain, kill/ember score floored) and
  captured per-run in `main.js` for game-over Ashes banking. Daily
  runs ignore vows. HUD shows the active vow(s) and score multiplier.
- Chain Spark, the second new auto-ability (iteration 117, roadmap
  L-058): on a pulse-ready step where no pulse fired, the simulation
  strikes the nearest living enemy within `SPARK_RANGE` (170) for
  `SPARK_DAMAGE` (2, cost 6, 2.4 s cooldown) and arcs to one neighbour
  within `SPARK_CHAIN_RANGE` (90) of the previous target for 75% damage
  (decaying per hop, no RNG, death-step guards like flare). Its
  evolution is the Hearth-unlocked 🔥 30 boon Arc Web: each stack adds
  one chain hop (`derivedStats().sparkChains`). The HUD shows a Spark
  chip mirroring the gate. No manual key.
- Echo Pulse, the first attack-changing upgrade (iteration 116, roadmap
  L-057): a Hearth-unlocked boon (🔥 30, like Glass Lantern) so the
  classic pool stays at eight. A pulse with ≥1 stack schedules a delayed
  second nova (`ECHO_DELAY` 0.35 s, ×0.85 per extra stack) at the pulse
  radius dealing half pulse damage and half knockback, no charge or
  cooldown cost, hitting enemies at their positions when it fires (so
  knockback out of range protects them). No crit roll, no RNG draw; the
  existing `pulseFlash` ring draws the echo. Fresh-save behaviour
  unchanged until unlocked and picked.
- Pulse auto-triggers in the simulation (iteration 114, roadmap L-009):
  `Game.update()` fires `doPulse()` when the cooldown is ready, charge is
  at least `PULSE_COST`, and a living enemy is within
  `pulseRadius + radius` — no Space or gamepad-A activation, and an
  `input.pulse` field is ignored. `Space` is no longer a queued action
  (Shift/dash is the only one); the HUD reads "Pulse ready" with no key
  hint. Death-step guards preserved. Finished from a half-applied state
  left by truncated prior runs; tests that isolate other mechanics hold
  the auto-pulse with `pulseCd = 99`.
- Boon cards show current stack counts ("Already held ×N") when the
  player already owns the boon, so diminishing-returns picks between a
  fresh boon and a 4th stack are made with the stack count visible.
- Numpad 1/2/3 choose a boon, like the top-row keys: `frame()` matched
  only `Digit1`–`Digit3`, but `e.code` distinguishes the numpad, so
  `Numpad1`–`Numpad3` silently did nothing in a boon choice.
- Numpad Enter starts a run, like top-row Enter: `frame()` matched only
  `Enter`, but `e.code` distinguishes `NumpadEnter`, so it silently did
  nothing on the menu/game-over screen.
- The HUD shows live boss HP ("Boss · Warden 33/60") while a boss is
  alive, so boss-fight progress is always visible — the in-world health
  bar alone dims to 12% under the darkness overlay outside the lantern.
- Game over persists the best wave reached (`emberlight.bestWave`, kept as
  a maximum across runs), shown in the final stats and a "Best wave N" HUD
  readout — the design doc promised best score/wave persistence, but only
  the score was ever stored.
- Achievements v1 (iteration 102, roadmap L-036 partial): 9 persistent
  `emberlight.achievements` unlocks evaluated in `main.js` from existing
  simulation events (reach wave 10/20/30, banish each boss type, elite
  slayer, 100 kills in a run, damage-free wave clear), shown on the menu
  and game-over overlays with a banner-style toast and two-note chime.
  No simulation, tuning, or balance change; dash-only streak and puzzle
  achievements remain for later (no dash-only kill tracking / no puzzles
  exist yet).
- Daily Lantern (iteration 105, roadmap L-003): pure `src/game/daily.js`
  derives a UTC-date seed (pinned FNV-1a hash, < 2³¹) and folds finished
  runs into an `emberlight.daily.v1` record — per-day best score/wave and
  a consecutive-UTC-day streak that increments once per day (gap resets
  to 1, corrupt saves fall back). The menu button starts that seed
  through the plain `startGame(seed)` path (no meta bonuses), with
  today's seed/streak shown on the menu and in the HUD during the run.
- Meta skeleton (iteration 107, roadmap L-005): pure `src/game/meta.js`
  banks Ashes (`emberlight.meta.v1`) on every finished run — 1 per
  banish, 5 per cleared wave, 25 per boss and 5 per elite banish — with
  corrupt-save fallback and ranks capped at 3. `metaBonuses(save)`
  derives starting HP (+1/rank), lantern radius (+12/rank) and brazier
  regen (×1.15/rank) for Hardy Heart / Lantern Focus / Warm Braziers,
  applied via `Game.startGame(seed, bonuses)`; Daily runs pass `{}` (no
  bonuses, still bank Ashes). Menu shows the banked Ashes count and
  game over reports the Ashes earned. A fresh save derives exactly the
  pre-meta starting state.
- Hearth (iteration 109, roadmap L-010): menu-adjacent purchase overlay
  for the three L-005 upgrades, sold at escalating costs (🔥 10/25/50 per
  rank) by the pure `buyUpgrade()` / `nextUnlock()` rules in
  `src/game/meta.js` (failed buys return null and are explained, never
  silently deducted). Cards show rank, effect and next cost; the header
  shows the Ashes balance and the cheapest next unlock (with shortfall).
  Fully keyboard/D-pad navigable: arrows/D-pad move focus, A buys the
  focused card, B returns to the menu; Enter over the Hearth does not
  start a run. Screenshot-verified in headless Chrome. No simulation,
  tuning, or balance change — the upgrades' effects were already live.
- Unlock-pool boons (iteration 110, roadmap L-011): `BOONS` entries gain
  an `unlock` field and `rollBoons(rng, count, unlocked)` filters gated
  boons out before shuffling, so a fresh save offers exactly the classic
  eight with identical RNG consumption. Two one-time 🔥 30 Hearth buys
  (maxRank 1 `META_UPGRADES` entries with a `boon` field, via the existing
  `buyUpgrade()` flow): Glass Lantern (pulse crits for double damage,
  25% chance scaling with sqrt(stacks), capped at 50%, no RNG draw when
  unstacked) and Ember Greed (final score converts to bonus Ashes at game
  over, +1 per 100 score, sqrt-scaled). `unlockedBoons()` derives the
  pool for normal runs; Daily runs keep the classic pool. Screenshot-
  verified in headless Chrome (5 Hearth cards, Glass Lantern buy).
- Hall of Records (iteration 108, roadmap L-006): pure `src/game/records.js`
  keeps a top-10 local table (`emberlight.records.v1`) of finished runs
  ranked by score, then wave, then kills (ties keep insertion order, so a
  full table rejects an exactly-tied 11th run). Every game over inserts
  the run (score/wave/seed/kills/build/date); the game-over screen shows
  the table and flags a run that made it, and a menu "🏆 Hall of Records"
  toggle shows the same table. Corrupt/malformed stored entries fall back
  or drop individually. No simulation, tuning, or balance change.
- Seed display + share/import (iteration 106, roadmap L-004): pure
  `src/game/seed.js` (`parseSeed` accepts a bare decimal seed
  0–2147483647 or a pasted share line; `formatShareText` renders
  seed/wave/score/banishes/build in canonical boon order). The menu has
  a "Play a seed" form (Enter submits it; keyboard Enter no longer
  starts a random run while it is focused, and bad input is rejected
  with a message), and game over shows the seed in the final stats plus
  a share line with a Copy button (clipboard write, with a
  select-the-text fallback). A parsed share seed replays the identical
  wave-1 run (pinned).
- The HUD shows enemies remaining ("Remaining 5") counting both enemies
  on the field and those still in the spawn queue, so clearing the
  visible field no longer leaves the player guessing whether more enemies
  are still coming from the arena edges.
- Enemy health bars stay on-canvas at the top edge: a damaged enemy
  clamped to `y = radius` drew its bar at `y = -8`, entirely off-screen.
  The bar now draws below the body when the above-body position would
  clip (mid-arena and bottom-edge bars are unchanged).
- The lantern stays on-canvas at the arena edges: drawn at `p.x ± 18,
  p.y − 10` with radius 7, a player at the west edge facing west put its
  centre at x = −4 (over half off-canvas) and at the top edge its top
  clipped. The lantern centre is now clamped to the lantern radius, so
  it stays fully visible and on the facing side; mid-arena placement is
  unchanged.
- `hurtPlayer()` clamps `player.hp` at 0, so an overkill hit (2 damage
  at 1 HP) ends the run at exactly 0 instead of −1.
- The boon overlay is actually shown on wave clear (`showOverlay('boon')`
  in the `waveclear` handler), so mouse players can click boon cards; the
  real `frame()` loop is covered headlessly by `tests/main.test.mjs`
  (stubbed DOM), which caught that the cards were filled while the overlay
  stayed `display:none`.
- Contact and Thorn Glow now use the enemy's post-move position: the
  pre-move distance (which correctly sets this step's light-fear speed)
  used to delay a hit by a full step whenever an enemy crossed into
  range during its move. The same final-position rule now covers
  separation: a post-separation contact pass re-checks touch range
  after the separation/clamp passes (the step's last movement), so an
  enemy pushed into touch range by separation hits that step, not the
  next; a lethal post-separation hit ends the step before any spawn or
  ember pickup, like the enemy-loop death guard.
- Thorn Glow likewise burns on the step separation pushes an enemy into
  the lantern: a post-separation pass re-checks light range over the
  pre-loop snapshot (grace respected, fresh summons excluded), skipping
  enemies already burned in the enemy loop via a `thornBurned` set, so
  the burn stays once per step. A lethal post-separation burn (e.g. a
  bloom explosion) stops the pass and the step, like the contact pass.
- The pulse flash ring is drawn at the real `derivedStats().pulseRadius`,
  so it grows with Bright Pulse stacks (182px at 4 stacks) instead of
  always showing the base 130px; pinned by stubbed-canvas render tests.
- The pulse flash ring is drawn after the darkness overlay (still inside
  the shake transform), so at low charge — lantern hole 90px vs pulse
  radius 130px+ — its outer ring is not hidden under the 88%-opaque
  darkness; pinned by a stubbed-canvas draw-order render test.
- The pulse flash ring is drawn only while `playing`: `pulseFlash` decays
  only in `Game.update()`, so a pulse killing the last enemy left a frozen
  ring behind the boon overlay until the next wave; pinned by a
  stubbed-canvas render test (boon/paused draw no ring, playing still does).
- A new wave/boss banner cancels the previous banner's hide timer:
  `setTimeout` hides were untracked, so a banner from a previous run (e.g.
  a restart within the 1400 ms window) fired after the fresh banner
  appeared and hid it early; pinned by a stubbed-timer main test.
- Wave/boss banners fade and slide in (16px rise) and fade out over their
  lifetime instead of appearing and vanishing instantly: a `banner-life`
  CSS animation spans exactly the hide-timer duration (`animationDuration`
  synced from the same argument, restarted by a forced reflow when a boss
  banner replaces a wave banner still on screen), and is disabled under
  `prefers-reduced-motion`.
- Second boss, the Husk (waves 10/20/30…): faster than the Warden, resists
  75% of pulse/dash knockback, and summons skitters instead of shades;
  HP 75 on wave 10, +30 per later Husk wave.
- Non-warden enemy HP grows +1 per 5-wave tier (waves 1–5 base, 6–10 +1,
  11–15 +2, …), so stacked damage boons do not one-shot everything late.
- Damaging boons (Bright Pulse, Thorn Glow) scale with sqrt(stacks):
  first stack at full advertised value, further stacks diminish — at
  9 stacks Thorn Glow is 9 dps (not 27) and Bright Pulse deals 6.6
  (not 13.8), so a damage-only build cannot trivialise late waves.
- Wide Lantern, Ember Magnet and Heavy Lantern also scale with
  sqrt(stacks) (Steady Flame / Swift Dash already diminish
  exponentially; Vital Ember stays linear as discrete HP). At 9 stacks:
  +75 radius (not +225), 156.8px magnet (not 358.4), 3.4x knockback
  (not 8.2x) — first stack still at full advertised value.
- Boon rolls always offer at least one damaging boon (Bright Pulse /
  Thorn Glow) when 3 are offered; previously ~36% of rolls had none.
- Boon rarity (iteration 120, roadmap L-013): every boon carries a
  common/rare/epic rarity (Common 3, Rare 2, Epic 1 weights in
  `RARITY_WEIGHTS`) and rolls are weighted without replacement; every
  5th draft (cleared wave number, passed as `draft` to `rollBoons()`)
  guarantees one Epic slot, without displacing the damaging guarantee.
  Cards show a rarity badge and Rare/Epic styling. Thorn Glow is the
  classic-pool Epic; all Hearth unlocks are Epic.
- Warden HP 60 on wave 5 (20 base pulses), tuned down from 85 after probe
  runs; +30 HP per later boss wave (90/120/150) so stacked Bright Pulse
  does not trivialise wave-10+ Wardens.
- Boss waves keep ~55% of a shuffled add pool (Warden on top), so every
  boss wave mixes shades/skitters/brutes/blooms; trimming the grouped
  list before shuffling used to make wave 5 shade-only and drop
  brutes/blooms from later boss waves.
- Light-fear and Thorn Glow use the lantern radius after a mid-loop hit
  drains charge: `lightR` was computed once before the enemy loop, but
  `hurtPlayer()` drains 8 charge (~13.6px of radius), so later enemies
  stayed slowed and burned in light that no longer reached them. The
  radius is now recomputed per enemy and again in the post-separation
  Thorn Glow pass.
- Light-fear weakens with wave tier: enemies in the lantern move at 45%
  speed on waves 1–5, +10 points per 5-wave tier (55% on waves 6–10,
  65% on 11–15, 75% on 16–20), capped at 85% from wave 21 — early
  waves are unchanged, but the light bubble stops being a safe holding
  pen late.
- Third boss, the Pyre (waves divisible by 15): 90 HP (+30 per extra
  15-wave boss), ignores light-fear slow, summons exploding blooms.
- Lantern Thief (iteration 133, roadmap L-024; waves 10+, 1 + ⌊wave/10⌋):
  a fast snatcher. A landed contact steals up to `THIEF_STEAL_COUNT` (2)
  nearest field embers within `THIEF_STEAL_RADIUS` (90) into its hoard
  (plus the normal 1 HP hit) and the thief flees at `THIEF_FLEE_SPEED_MULT`
  (1.35×) for `THIEF_FLEE_TIME` (1.5 s); on death the hoard drops as embers
  at the death position (fixed offsets, no RNG draw), and each banish pays
  `ASHES_PER_THIEF_BANISH` (3) bonus Ashes. Rendered purple-grey with a
  hood point and a hoard-sized pouch; a `steal` event fires per steal.
  No charge, cooldown, or RNG draw of its own.
- Splitter enemy (iteration 134, roadmap L-025 first half; waves 10+,
  1 + ⌊wave/8⌋): a bloated chaser (hp 6, radius 16) that bursts on death
  into 2 `splitling` children (hp 2, faster, tier-scaled) offset 14px
  either side, with spawn grace; births respect MAX_ENEMIES and only
  happen while playing, children never split. No charge, cooldown, or
  RNG draw of its own. Rendered blue-grey with two seam lobes.
- Acolyte enemy (iteration 135, roadmap L-025 second half; waves 10+,
  1 + ⌊wave/8⌋): a slow chaser (hp 5, speed 44, radius 13) whose aura
  shields *other* living enemies within `ACOLYTE_AURA_RADIUS` (110px,
  centre-to-centre) from pulse-family damage — main pulse and Echo
  Pulse, including knockback and Solar Crown re-damage. The acolyte
  itself is not shielded by its own aura (a second acolyte can shield
  it), and dash strikes, Flare, Chain Spark, Thorn Glow and bloom
  blasts still land, so the counter-play is to kill the acolyte first;
  the auto-pulse trigger likewise ignores shielded-only targets so a
  pulse is never wasted on a shielded crowd. No charge, cooldown, or
  RNG draw of its own. Rendered violet with a pale halo core and a
  faint aura ring at the real radius. L-025 is complete.
- Warden enrage (iteration 136, roadmap L-026 first boss): once a Warden's
  HP falls to `WARDEN_ENRAGE_FRACTION` (0.5) of maxHp it enrages exactly
  once (`enrage` event), moving at `WARDEN_ENRAGE_SPEED_MULT` (1.5×) and
  summoning shades every `WARDEN_ENRAGE_SUMMON_INTERVAL` (2 s, halved).
  Checked in the enemy loop on any HP-loss path. Rendered with a steady
  red ring. No charge, cooldown, or RNG draw.
- Husk enrage (iteration 137, roadmap L-026 second boss): the Husk enrages
  once at `HUSK_ENRAGE_FRACTION` (0.5) of maxHp — 1.5× speed and skitter
  summons every `HUSK_ENRAGE_SUMMON_INTERVAL` (2 s, halved), same shape as
  the Warden but closing distance through its existing knockback resist.
  The `enrage` event now carries `enemyType` (a `type` payload field was
  shadowed by `emit()` putting the event type last). Rendered with the
  same steady red ring. No charge, cooldown, or RNG draw.
- Pyre enrage (iteration 138, roadmap L-026 third boss): the Pyre enrages
  once at `PYRE_ENRAGE_FRACTION` (0.5) of maxHp — 1.5× speed and bloom
  summons every `PYRE_ENRAGE_SUMMON_INTERVAL` (2 s, halved), same shape
  as the Warden/Husk but doubling its exploding-bloom pressure. Rendered
  with the same steady red ring. No charge, cooldown, or RNG draw.
  L-026 is complete.
- Leech enemy (iteration 131, roadmap L-022; waves 6+, 1 + ⌊wave/5⌋): a
  charge-drainer — a landed contact hit costs 1 HP plus `LEECH_CONTACT_CHARGE_DRAIN`
  (12) extra charge beyond `hurtPlayer()`'s flat 8, and its light-fear is
  attenuated (`LEECH_LIGHT_FEAR_MULT` 0.3: 0.835× speed in light on waves 1–5
  instead of 0.45×). Rendered teal with a forward maw/fangs; no charge,
  cooldown, or RNG draw of its own.
- Spitter enemy (iteration 132, roadmap L-023): waves 8+, 1 + ⌊wave/6⌋.
  Keeps its firing band (approaches beyond `SPITTER_RANGE` 240, holds
  between 180 and 240, retreats inside 180), winds up 0.7 s at 0.3×
  speed with a locked aim (pulsing ring + aim line in render), then
  fires one 240 px/s projectile (2 s life, 1 damage) every 2.2 s. A
  pulse destroys projectiles in its radius and a dash sweeps shots
  touching the player; shots leaving the arena or expiring are dropped
  and never carry into the next wave. No charge, cooldown, or RNG draw
  of its own.
- Dart enemy (waves 6+, 1 + ⌊wave/4⌋): cycles rest → wind-up (0.3×
  speed, pulsing-ring telegraph, still light-slowed) → burst (locked
  direction, 2.6× speed, ignores light-fear) → rest. Waves 1–5 are
  unchanged; a first-pick kiting-bot probe (3 seeds × 600 s) went from
  waves 13–16 / no deaths to waves 14–15 with one death on wave 10.
- A dart coincident with the player at wind-up expiry keeps its previous
  non-zero burst direction instead of locking `(0, 0)`: the lock used
  `toPlayer / (hypot || 1)`, so an exact coincidence zeroed the burst
  vector and froze the dart on its burst step.
- Boss summons appear on a 60px ring around the boss (re-rolled to stay
  ≥80px from the player, spawn grace intact) instead of on the arena edge
  like ordinary spawns, so they actually pressure the boss fight.
- Boss summons run on a per-boss `summonTimer` (`BOSS_SUMMON_INTERVAL`,
  4 s from the boss's own spawn), not the global `tick % 240` phase, so
  a boss never summons a pair on its first step just because it spawned
  before a tick multiple; a summon blocked by the 30-enemy field cap
  keeps its expired timer and retries instead of losing the turn.
- Boss summons fill only the slots actually free (`MAX_ENEMIES`, 30):
  a summon at 29 enemies adds one instead of a pair overshooting the
  cap to 31, and a truncated summon resets the timer like a full pair.
- Skitters actually zigzag: their steering is rotated by up to
  `SKITTER_WOBBLE` (0.45 rad) off the straight line to the player on
  the same sine phase as their speed pulsation, preserving speed
  magnitude — previously only the speed pulsed and the path was
  perfectly straight despite the design doc calling them zigzagging.
- A bursting dart faces its locked `dartDx/dartDy` (diamond and eyes),
  not the player: during a burst the dart travels along the direction
  locked at wind-up expiry, so the old player-facing shape pointed the
  wrong way exactly when the player needed to read its path. Wind-up and
  rest still face the player, as the dart chases then.
- Every emitted game event now has an audio cue: `start` (two-note rising
  motif) and `wave` (soft rising sweep) previously fell through
  `AudioEngine.play()`'s switch silently, the only two silent events; pinned
  by the first audio tests (`tests/audio.test.mjs`, stubbed `AudioContext`).
- A connecting pulse sounds different from a whiffed one: `doPulse()` already
  emitted `{ hit }`, but `handleEvents()` forwarded only the event type, so
  every pulse played the same whoosh. `handleEvents()` now forwards the whole
  event and `AudioEngine.play()` layers a low thud on the whoosh when
  `hit > 0` (hit 0 / no data stays whoosh-only); pinned by stubbed-`AudioContext`
  tests.
- A dash strike sounds different from a dash through empty air: the dash
  loop now emits `dashhit` per struck enemy (`doDash()`'s `dash` fires
  before any strike, and a non-lethal strike emitted nothing), and
  `AudioEngine.play()` answers it with a short high tick distinct from the
  rising dash sweep and the pulse thud. Implementing it surfaced an
  `emit()` shadowing bug: spreading the payload after `type` turned every
  `kill` event into one typed by enemy kind (`'shade'`, …), so the `kill`
  audio case never fired either. `emit()` now puts `type` last and the
  enemy kind rides as `enemyType`; pinned by game and audio tests.
- The pulse thud deepens and loudens with the hit count (180-12·hit →
  64-4·hit Hz, volume 0.35 + 0.05 per extra hit, hit count floored and
  capped at 8), so a crowd-clear sounds heavier than a single hit;
  hit 1 keeps the original 168→60 Hz / 0.35 thud. Pinned by
  stubbed-`AudioContext` tests.
- Ambient drone (first piece of improvement opportunity 6): the first
  `unlock()` starts a sustained root + fifth (55 Hz sine / 82.41 Hz
  triangle) through a quiet ambient gain into the master, so the
  courtyard has a low bed under the SFX and `setMuted()` silences it via
  the master gain. `unlock()` now applies a mute set before the context
  existed to the newly created master (one-shot cues check `muted`
  themselves, but the sustained drone would have leaked through it).
  Pinned by stubbed-`AudioContext` tests (starts exactly once, mute
  applied at unlock); not heard in a browser, so no listening quality
  is claimed.
- `npm run verify` gate; `opencode.json` permission rules; this Ralph setup.
- Blooms draw a faint ring at `BLOOM_BLAST_PLAYER_RADIUS` (72px, the
  strict player-blast radius in `explode()`), so killing a bloom next
  to yourself is a visible choice, not a surprise hit; the blast radii
  and damage are now named `BLOOM_BLAST_*` constants instead of literals
  in `explode()`.
- Braziers draw a faint ring at the real refuel boundary
  (`BRAZIER_RADIUS + PLAYER_RADIUS`, 86px, strict `<` in `update()`), so
  standing in the 125px darkness glow but outside the refuel zone no
  longer looks like refuelling; the boundary is pinned by a game test
  (85px refuels, exactly 86px only drains).
- Braziers are drawn as stone tripod bowls (rim highlight, coal bed,
  ground shadow) with a two-tongue flame, ember glow pool and rising
  sparks, flickering/swaying from the real animation clock with
  per-brazier phases; the 86px refuel ring and simulation are unchanged
  (iteration 85, visually verified by before/after headless-Chrome
  screenshots).
- The player draws a faint magnet ring at the real
  `derivedStats().magnetRadius` (56px base, 123.2px at 4 Ember Magnet
  stacks) while embers are on the field, so embers are no longer vacuumed
  in from outside the lantern hole with no warning once stacked magnet
  radius exceeds the lantern radius; like the brazier/bloom rings it is
  drawn before the darkness overlay and its edge is safe, matching the
  strict `<` pull check in `update()`.
- The player draws as a cloaked keeper (iteration 86): a shaded body with
  hood and face highlight, a deep-slate cloak with gold hem and ground
  shadow, and a held lantern with a warm halo, glowing core, cage bars and
  a handle cap — instead of a plain disc with a dot. A render-only walk
  bob offsets the body from the distance travelled between draws (the
  lantern stays fixed at `p.y - 10`), and a dash draws fading ghost
  ellipses behind the dash direction. Render-only: no simulation,
  tuning, or balance behaviour changed, and the pinned body/lantern arcs
  are unchanged when idle.
- Enemies draw with radial body shading, a lantern-facing rim arc in
  light, and per-type silhouettes (iteration 87): shade wisps, skitter
  legs, brute/husk horns, bloom petal glow, dart facets, Warden crown
  and Pyre flame tongues, all under the pinned eyes/telegraphs.
  Render-only; no simulation, tuning, or balance behaviour changed.
- Particles draw with character (iteration 88): simulation particles are
  velocity streaks (tail offset backwards along `vx/vy`) with a
  brightened core that shrinks from full size to 35% as life runs out, so
  death/dash-strike/ember bursts read as flying embers; a pulse throws
  14 deterministic debris sparks on an ease-out expanding ring at the
  real pulse radius, drawn with the flash after the darkness and only
  while playing; brazier sparks are now 5 upward streaks per flame
  instead of 3 dots. Render-side only (plus naming the existing
  `pulseFlash` duration `PULSE_FLASH_DURATION`); particle fields, update
  rule, RNG consumption and balance are unchanged.
- UI design pass (iteration 90): HUD regrouped into one panel with four
  groups (vitals, run, abilities, field) in the original DOM order and
  ids, pause button pinned right; boon cards get a gold icon badge,
  hover/focus lift and aligned footers; menu/pause/boon/game-over share
  one gold-rimmed deep-blue panel treatment, visible `:focus-visible`
  outlines, and a reduced-motion guard. CSS/DOM only plus boon-card
  class names — no handler, text, simulation, or balance behaviour
  changed.
- Darkness/lighting polish (iteration 89): light holes use a five-stop
  falloff (full-strength core to 35% of the radius, then mid/edge
  shoulder stops) instead of one linear ramp, so the lantern edge
  feathers into the dark; braziers draw a faint warm tint over their
  125px light hole after the darkness overlay (destination-out holes
  cannot tint), flickering with the flame phase; and 12 + 6-per-brazier
  deterministic dust motes drift inside the lantern and brazier holes.
  Render-only: hole radii, strengths, darkness alpha (0.88) and the
  simulation are unchanged.
- Dead enemies no longer act in the enemy loop: `update()` iterates a
  snapshot of `enemies` and skips dead ones, so a boss killed by a pulse
  on a summon tick no longer summons shades, dead enemies do not move
  one extra step, and boss summons first act (and lose `spawnGrace`)
  on the step after they spawn. The separation pass after the loop
  likewise skips dead enemies, so a corpse no longer shoves a living
  neighbour by up to ~6.6px on its way out.
- Queued spawns first act on the next step: spawning now runs after the
  enemy loop and separation pass, so a fresh enemy keeps its full
  `spawnGrace` and spawn position (no movement or separation shove on
  its spawn step, as boss summons already had), and no queued spawn is
  consumed on the step the player dies in the enemy loop.
- Boss summons are also not separation-shoved on their spawn step: the
  separation pass now iterates the same pre-loop snapshot as the enemy
  loop instead of the live array, so a summon spawned mid-step keeps
  its exact 60px ring position (and does not shove a neighbour) until
  the next step — previously it could be pushed up to ~4px off the ring.
- Boss summons run last in the boss's own step, after movement, Thorn Glow
  and contact: a boss Thorn Glow kills (or whose contact ends the run) no
  longer summons a pair first — the summon check ran before those checks,
  so a thorn-killed boss with an expired `summonTimer` still spawned two
  shades on its death step.
- Enemy separation actually separates: the push axis was defined
  `b -> a` while `a` was pushed against it and `b` along it, so
  overlapping enemies were pulled *together* (a 10px-apart pair closed to
  2.8px instead of splitting to 18.6px). The axis is now `a -> b`, and a
  coincident pair (`d === 0`, e.g. both clamped into the same arena
  corner) splits on a deterministic horizontal axis instead of being
  skipped forever.
- Boss summons count only living enemies against `MAX_ENEMIES`: the room
  check used `this.enemies.length`, which still held corpses killed by a
  pulse/dash strike this step (filtered only after the enemy loop) or by
  Thorn Glow earlier in the loop, so a boss at a full field summoned
  nothing for a step even though kills had just freed living slots.
- A bloom killed by a lethal blast does not chain another explosion after
  `gameover`: `damageEnemy()` only calls `explode()` while `playing`, so the
  killing bloom's own blast pass still lands but a second bloom killed by
  it cannot damage or score after the run ended (chains while playing are
  unchanged).
- Boss summons keep the furthest ring angle tried when no angle reaches
  `BOSS_SUMMON_MIN_PLAYER_DIST` (80px) — when the boss is within ~50px
  of the player all 8 re-rolls usually fail and the old last-angle
  fallback averaged 60.7px (worst 40px) from the player; best-of-tried
  averages 78.4px (worst 62.9px). A first try meeting the minimum still
  wins immediately, so the common case and RNG consumption are unchanged.
- Edge spawns likewise keep the furthest of their 12 tries when none
  reaches `SPAWN_MIN_PLAYER_DIST` (160px), instead of falling back to
  the last try — a corner-hugging player could otherwise be spawned
  point-blank with only `spawnGrace` for notice. A 10,000-spawn probe
  (corners + centre, 2,000 seeds each) never triggered the all-miss
  fallback (min 160.2px), so the common case and RNG consumption are
  unchanged; the fallback is pinned by a stubbed-RNG test.
- Bosses draw a pulsing red warning ring when their `summonTimer` is
  within `BOSS_SUMMON_WARNING` (0.5 s) of expiring, so an incoming
  summon pair is visible before it appears on the 60px ring — like the
  dart wind-up telegraph, but render-only: the simulation's summon
  schedule is unchanged (a cap-blocked summon keeps warning).
- The render animation clock advances by the real frame `dt` (passed
  from `main.js`'s capped frame time), not a fixed 1/60 per `draw()`,
  so brazier flicker, dart/boss telegraph pulses, bloom petals and the
  invulnerability blink run at the same speed on 30 Hz and 120+ Hz
  displays instead of half/double speed.
- The darkness/light-hole overlay is drawn inside the screen-shake
  transform (before `ctx.restore()`), so the lantern hole shakes with
  the player and enemies instead of staying fixed while they jitter on
  a hurt/explode hit.
- Enemy eyes are separated perpendicular to the facing vector (both still
  offset forward of the body), so an east/west-facing enemy draws a
  side-by-side pair in front like a north/south one, instead of one eye
  ahead and one behind along the facing axis.
- Queued spawns respect `MAX_ENEMIES` (30) like boss summons do: at the
  cap the queued spawn waits with its timer kept expired (reset only on
  an actual spawn) instead of flooding the field past the cap — a
  non-killing player on wave 20 otherwise accumulated all 52 queued
  spawns, now capped at 30 with 22 still queued.
- The enemy loop stops on the step the player dies: a lethal contact (or a
  bloom explosion) sets `state` to `gameover`, and remaining enemies no
  longer move, burn, or summon that step. The post-loop tail stops too:
  separation no longer shoves living enemies and an ember at the player's
  feet no longer scores +10 after death (dead enemies are still filtered
  out that step). The step ends in the dash/pulse phases too: a bloom
  killed by a dash strike or pulse whose explosion is lethal no longer
  lets a same-step pulse fire, a brazier refuel, or the next queued
  spawn consume. The pulse and dash-strike loops themselves also stop
  on a lethal bloom explosion: enemies later in the loop take no pulse
  damage or dash strike after death (the explosion's own blast pass
  still lands — that is the killing bloom's effect, not a later hit).
- Enemies can no longer be pushed outside the arena: `clampEnemy()`
  bounds knockback (pulse/dash strikes via `damageEnemy()`), movement
  (dart bursts), separation pushes, and edge spawns (24px spawn points
  sat inside boss radii of 28–30px). Previously a pulsed shade at the
  left edge went to x = −22 — invisible, yet still dealing Thorn Glow
  and contact damage.
- Thorn Glow respects `spawnGrace`, like contact: the passive burn
  waits until grace expires (checked after its decrement), so a fresh
  spawn in the lantern — boss summons land inside it whenever the boss
  is close — can no longer be killed, or explode as a bloom, before
  its 0.35 s beat. Deliberate pulse/dash presses still hit grace
  enemies.
- Contact `touchCd` is consumed only by a landed hit: `hurtPlayer()`
  now returns whether damage landed, so a contact blocked by
  invulnerability or a dash no longer sets the 0.6 s per-enemy cooldown
  and delays the next hit past the shield's expiry (a dash-blocked hit
  now lands on the first step after the dash, not ~0.42 s later).
- Starting a run blurs the active element (`document.activeElement?.blur?.()`
  in `startGame()`), so a clicked Start/Restart button does not stay
  focused and re-fire its click on Enter (button activation on keydown)
  or Space mid-run, restarting the game. The menu mute/shake buttons
  blur the same way on click: unlike Start/Restart they stay visible
  and focused, so Enter/Space would otherwise re-fire the toggle
  instead of starting a run or queuing a pulse.
- Losing window focus clears all input state and pauses a run in play:
  `Input` drops held keys and queued/frame-level presses on `blur`
  (alt-tabbing while holding a key sends the `keyup` to the other
  window, so the key used to stay stuck and the player drifted into
  enemies on return), and `main.js` pauses via the same `P`/`Esc` path.
  Hiding the tab does the same via `visibilitychange` (blur is not
  guaranteed on a tab switch, and a stopped `requestAnimationFrame`
  only delays the simulation), so the player never returns instantly
  into a live field with a stuck key. Simulation untouched.
- The HUD has a pause button for mouse-only players: pause was P/Esc only
  and the HUD had `pointer-events: none`, so a mouse player could not
  pause mid-run. The button (the HUD's only interactive element) pauses
  only — resuming stays with the Resume button / P / Esc — and drops
  queued pulse/dash presses and focus like the other transitions into
  and out of `playing`.
- Each browser run gets a fresh RNG seed: `Game.startGame(seed)` reseeds
  when a seed is supplied (omitting it keeps the construction seed, so
  headless tests stay reproducible), and `main.js` passes a new seed on
  every start/restart. Previously one fixed `Game(20261229)` was never
  reseeded, so every page load replayed the identical spawn positions,
  speeds, ember drops and boon rolls.
- Elite variants (waves 4+): a seeded 8% roll on non-boss, non-summon
  spawns makes a larger variant of any normal enemy — 3× HP, +5 radius,
  5× score, guaranteed 2 ember drops on kill — marked by a pulsing gold
  ring in render. Bosses, boss summons and waves 1–3 are never elite.
- Elite affixes (iteration 142, roadmap L-027): a naturally rolled elite
  draws one more seeded roll and carries exactly one affix — Swift
  (speed ×1.35), Armored (half damage), Vampiric (heals 1 on a survived
  hit, capped at maxHp), or Explosive (detonates on death like a bloom,
  reusing `explode()`; explosive blooms explode only once). Forced
  `eliteOverride` spawns stay affix-free so tests pin each branch, and
  non-elite streams draw nothing. `ELITE_AFFIXES` in `constants.js` is
  the bestiary-ready name/desc record; render draws a letter badge above
  the elite ring, and kill events carry `affix`.
- World events (from wave 4): a seeded 35% roll per wave gives one
  wave-long modifier, never stacked — fog surge (lantern radius ×0.8,
  via `lanternRadius()` so light-fear/Thorn Glow follow), ember storm
  (every non-elite banish drops an ember), or restless dark (spawn speed
  ×1.15, lantern drain ×0.85). Announced appended to the wave/boss
  banner and kept in a HUD readout for the wave, with a distinct
  falling-sweep audio cue; waves 1–3 are unchanged.
- Hardened Ralph runner: native commands judged by exit code with
  stdout/stderr captured separately (git LF/CRLF warnings no longer abort
  the loop under PowerShell 5.1), bounded start-failure retries,
  iteration-level error recovery, filtered fallback commits that preserve
  work on failure, `.gitattributes` line-ending policy, and accurate
  start/finish/elapsed/interrupted/recovered statistics.

## Visual quality programme (user brief, 2026-12-30)

The game should look like a professional indie title, not a technical
prototype — but gameplay mechanics, readability, and performance stay
fixed. **One visual improvement per iteration**, verified by capturing
before/after screenshots with `node scripts/capture-shots.mjs <outdir>`
(headless Chrome via playwright-core; the read tool can view the PNGs)
and by `npm run verify`. Automated tests passing alone does not count as
visually verified. Palette anchor: deep blue-grey stone, warm gold/ember
light, muted enemy hues; no new dependencies.

Done:
- Pre-rendered detailed stone floor (iteration 84): varied 40px tiles,
  bevels, cracks, moss, faint runes, pebbles, stains, central medallion,
  brazier scorch marks, wall border, vignette — baked once, one drawImage
  per frame.
- Braziers as objects (iteration 85): stone tripod bowl (rim highlight,
  coal bed, ground shadow) with a two-tongue animated flame, ember glow
  pool and rising sparks, all flickering/swaying from the real animation
  clock with per-brazier phases. Refuel ring and simulation unchanged.
- Player as a cloaked keeper (iteration 86): shaded body with hood and
  face highlight, deep-slate cloak with gold hem and ground shadow, held
  lantern with warm halo, cage bars and handle cap; render-only walk bob
  from distance travelled between draws and fading dash-trail ghosts.
  Pinned body/lantern arcs unchanged when idle; simulation unchanged.
- Enemy shading and silhouettes (iteration 87): radial body shading on
  the existing body path (bright toward the lantern, dark at the rim),
  a lantern-facing rim-light arc only while in light, a ground shadow,
  and per-type details under the eyes/telegraphs — shade wisps, skitter
  legs, brute/husk horns, bloom petal glow + core, dart facet seams,
  Warden crown spikes, Pyre flame tongues. Eyes, telegraph rings and
  health bars keep their pinned geometry; simulation unchanged.
- Particles with character (iteration 88): simulation particles as
  velocity streaks with a brightened core shrinking to 35% as they fade,
  14 deterministic debris sparks riding the pulse flash ring, and
  5 upward streak sparks per brazier flame (dash ghost-trail streaks
  already existed from iteration 86). Render-side only; simulation
  particle fields, update rule and RNG consumption unchanged.
- Darkness/lighting polish (iteration 89): five-stop light-hole falloff
  (full-strength core, mid/edge shoulder), a faint flickering warm tint
  over each brazier's light hole drawn after the darkness overlay, and
  deterministic drifting dust motes inside the lantern and brazier
  holes. Render-only; hole radii, strengths and darkness alpha
  unchanged.
- UI design pass (iteration 90): HUD as one grouped panel (vitals /
  run / abilities / field) with every DOM id and handler unchanged,
  boon cards with a gold icon badge and hover/focus lift, and
  consistent gold-on-deep-blue panels for menu/pause/boon/game-over.
  Visually verified by before/after headless-Chrome screenshots for
  menu, HUD/play, pause and game-over; boon cards were pinned
  headlessly (a blind bot died before clearing wave 1, so no live
  boon capture).
- Wave/boss banner animation (iteration 91): `banner-life` fade/slide-in
  and fade-out spanning the existing 1400/1800 ms hide durations, with
  a reflow restart when a boss banner replaces a wave banner still on
  screen and a reduced-motion opt-out. Verified live in headless Chrome
  by sampling computed opacity/transform (0 → 1 by ~194 ms, hold, fade
  to ~0 by 1377 ms); no simulation or timing behaviour changed.

Backlog: complete — every item above is done (banner animation,
iteration 91). Next visual work, if any, should come from a fresh
user brief rather than this programme.

## Quality assessment
Playable baseline, mechanically complete for its scope. Now verified in a
real headless Chrome browser (menu → play → pulse/dash → pause/resume with
screenshots, see the browser smoke test), but not yet play-tested by a
human; balance is plausible but unvalidated by feel.

## Known bugs
None recorded. (The one-step post-death enemy-loop behaviour observed in
iteration 26 was fixed in iteration 27: the enemy loop breaks once
`hurtPlayer()` sets `gameover`; the separation/ember tail on the death
step was stopped in iteration 28; deaths in the dash/pulse phases, the
last unguarded spot, were stopped in iteration 29.)
Bugs found and fixed: the enemy loop kept processing remaining enemies
on the step the player died (a far enemy moved 0.75px, a boss could
summon), fixed in iteration 27; player HP going to −1 on a 2-damage hit at 1 HP
  (`hurtPlayer()` now clamps at 0, fixed in iteration 21), boon rolls returned objects instead of
IDs, knockback could push the player outside the arena, boss waves were
shade-only (type-grouped list trimmed before shuffling; fixed in
iteration 7), knockback/separation/bursts/spawns could push enemies
outside the arena (fixed in iteration 13), pulse/dash presses were
dropped on sub-step frames at >60 Hz displays because `consume()` ran
before any fixed step could see them (fixed in iteration 14), and the
boon overlay never appeared on wave clear (fixed in iteration 16), and
contact/Thorn Glow checked the pre-move distance, delaying hits by a
full step (fixed in iteration 17), and a stationary dash reused the
previous dash direction (or south on the first dash) instead of the
last walking direction (fixed in iteration 18), and the HUD said
"Pulse ready" when charge was below the pulse cost (fixed in
iteration 19), and separation/ember effects still ran on the death
step after the enemy-loop break (fixed in iteration 28), and a
contact blocked by invulnerability or a dash consumed `touchCd`,
delaying the next hit past the shield's expiry (fixed in iteration 31),
  and `facing` did not follow dash direction, so a west dash kept the
  lantern east for the dash duration (fixed in iteration 36).

## Known limitations
- Browser verification is headless-Chrome only via playwright-core (no
  browser download; the test skips where no Chrome/Edge executable exists).
  Screenshots are captured but not diffed or visually inspected by a human;
  human play-testing and real-browser feel checks are still outstanding.
- Mouse aim is tracked but unused; all combat is radial.
- No touch controls. Gamepad support is standard-mapping only (first
  connected pad; no vibration or per-pad remapping).
- Focus-loss handling covers `window` `blur` and tab hiding via
  `visibilitychange` (input clear + auto-pause in both cases).
- Three bosses (Warden/Husk/Pyre) but no endgame.
- Enemy separation is O(n²), now bounded by the `MAX_ENEMIES` (30) field
  cap, which queued spawns as well as boss summons respect.
- Permission rules in `opencode.json` restrict OpenCode, but are not OS
  isolation; `--auto` approves all non-denied asks. See `AGENTS.md`.

## Perf baseline (roadmap L-002, iteration 104)

`node scripts/perf-baseline.mjs [out.json]` measures the shipped game in
headless Chrome (playwright-core, no browser download) at the worst case:
30 enemies (6 each of shade/skitter/brute/bloom/dart), 300 particles,
12 embers, full pulse flash, charge 100. Measured 2026-12-30 on this
machine (Chrome 159.0.8154.113, Node v22.18.0, viewport 1000×760,
canvas 960×600), run twice with near-identical medians/p95:

| Cost | n | mean | median | p95 | max |
|---|---|---|---|---|---|
| Empty-field draw | 100 | 0.146 ms | 0.1 ms | 0.3 ms | 0.5 ms |
| Worst-case draw | 300 | 3.196 ms | 0.6 ms | 0.9 ms | 770.2 ms |
| Worst-case sim step | 300 | 0.061 ms | 0.1 ms | 0.2 ms | 0.8 ms |
| Draw + sim step | 200 | 0.643 ms | 0.6 ms | 0.9 ms | 1.2 ms |
| Live rAF deltas | 180 | 4.166 ms | 4.2 ms | 4.3 ms | 4.3 ms |

The 770 ms draw max is a single first-call outlier (JIT warm-up of the
enemy/particle draw paths, never compiled by the empty-field draws);
median/p95 are the usable figures. CPU cost is ~0.9 ms at p95, leaving
~15.8 ms headroom against a 16.67 ms frame, so the current render/sim
cost is not the perf wall — future work (camera/world growth, shadows)
is gated on re-measuring against this baseline, not on these numbers
alone. Live headless rAF is uncapped (240 fps here), so live deltas
measure the compositor, not the 60 Hz game loop; the CPU timings are
the comparable gate. The probe found and fixed its own hang: the live
sampler gated recording on `deltas.length > 0`, which can never become
true, and an unfinished `${HELPERS}` injection template. No game
behaviour, tuning, or test was changed.

## Technical debt
- `src/main.js` handles HUD, input edges, and overlays in one file; split
  only if it grows substantially.
- No performance profiling in a real browser (headless-CPU baseline now
  recorded above; real-browser frame pacing still unprofiled).

## Recent important decisions
- Zero-dependency vanilla JS + Canvas 2D for offline, install-free verification.
- Pure simulation separated from rendering so logic is Node-testable.
- Seeded RNG for reproducible waves/boons.
- OpenCode v2 `permissions` list (ordered, last match wins) in `opencode.json`.
- Runner native-process handling via `ProcessStartInfo` (`Invoke-CapturedProcess` /
  `Invoke-LoggedProcess`): exit code is the only success criterion, so
  PowerShell 5.1's stderr-as-error behaviour cannot abort an overnight run.
  Recovered from iteration 10's Pyre work, which verified 32/32 but was left
  staged (with probe/snapshot junk) when the old fallback `git add -A` threw
  on a CRLF warning; committed as `479719b`.

## Potential improvement opportunities
1. ~~Playwright/Chromium headless smoke test + screenshot capture~~ — done:
   `tests/browser.test.mjs` (playwright-core + installed Chrome, skips
   without a browser). Boon selection (card click) and game-over restart
   are also covered in the real browser now (iteration 92), as are
   keyboard Enter start and Digit/Numpad boon picks (iteration 97).
2. Balance pass from smoke-test survival data — single-knob probes
   (drain +12%/tier, denser spawning, enemy speed +10%/tier) were all
   noise or counterproductive for a kiting bot, and the structural
   light-fear weakening (iteration 10) only lengthened late waves and
   cost survival bots a wave or two. The damaging kiting bot still
   reaches waves 18–19; the next lever is further structural work
   (e.g. contact pressure, a third boss), not another scalar.
   Shortening `CONTACT_INVULN` 0.9 → 0.4 was probed (6 seeds × 600 s,
   damaging-preferring kiting bot) and came back byte-identical — the bot
   never takes a second contact inside that window — so it was reverted;
   contact pressure would need a range/damage change, not invuln duration.
3. Use mouse aim for a directed pulse variant, or add a second active ability.
4. Touch controls (gamepad support landed in iteration 98).
5. Richer boon interactions (three bosses and a Dart now exist); Dart
   burst pressure is unvalidated by human feel.
6. Music ambience and richer SFX.
7. A kiting bot that only picks damaging boons still survives 600 s
   (waves 14–16 in the iteration-20 probe). A fresh 10-seed × 600 s probe
   in iteration 74 (same flee/refuel-below-25 bot, damaging picks) instead
   died on waves 4–9, so those older survival figures predate the Dart,
   near-boss summons and light-fear weakening and must not be read as
   "too easy" — no balance knob was changed on that basis. Boss summons now spawn near
   the boss, which pressures low-damage builds (first-pick seed 2 died on
   wave 5 instead of surviving to wave 10; survival seed 3 died on wave 8
   instead of 10) but pulse AoE still clears ring summons, so the
   damaging bot's pulse + kiting remains the dominant strategy.
   Dash-strike damage (1) is also still unvalidated by human feel.
8. Minor audit observations from iteration 34 are now resolved: the
   boss-summon cap overshoot at 29 enemies was fixed in iteration 35,
   and `facing` not following dash direction was fixed in iteration 36.
9. Resolved in iteration 49: the `doPulse()` and dash-strike loops now
   stop on a lethal bloom explosion, like the phases that follow them
   (a shade later in the loop takes only the explosion's blast, not
   pulse/dash damage after death). The blast pass inside `explode()`
   itself is unchanged — the killing bloom's own explosion lands as a
   single simultaneous effect.

## Roguelike depth ideas (user brief, 2026-12-30)

Run-variety / depth ideas, added at the user's request. Not yet scoped
or implemented — pick one per iteration, keep the seeded RNG, pure
simulation, and `constants.js` tuning rules, and verify in the real
browser where the change is presentation-facing. Order below is rough
priority, not a commitment.

1. **Procedurally generated maps.** Seeded layout per run instead of
   the fixed courtyard: brazier positions, rubble/ruin obstacles,
   light-blocking pillars, broken walls. Generation must stay
   deterministic from the run seed (same seed → same map) and keep
   spawns/braziers reachable. Pairs naturally with the bigger map below.
2. **Bigger map.** Scale the arena beyond 960×600 with a camera that
   follows the player (render-side viewport; simulation bounds stay in
   `constants.js`). Braziers, spawns and light holes already take world
   coordinates, so this is mostly camera + spawn-distribution work.
   Alternative shape if a camera proves messy: multiple connected
   rooms/zones instead of one large arena.
3. **Findable items (relics/artifacts).** One-time pickups hidden in
   dark corners or dropped by elites, distinct from between-wave boon
   rolls: e.g. a Sunstone (pulse radius), a Dowsing Charm (ember
   magnet), a Warding Bell (contact invulnerability window). Risk/reward:
   they sit in places you would not normally go, and taking one costs
   charge or time.
4. **Random puzzles between waves.** Seeded, solvable-in-seconds
   shrine puzzles: light three braziers in the shown rune order,
   step on rune circles in sequence, or banish a shade while standing
   in the light. Reward: a boon of choice, an ember cache, or score.
   Keep them readable in the dark (telegraphs first, fail state forgiving).
5. **Quests (run-scoped objectives).** One or two active at a time,
   shown in the HUD: banish N brutes, clear a wave without taking a hit,
   gather N embers, reach the far brazier before the wave ends.
   Completion grants a boon pick or score bonus; expiry just fizzles.
6. ~~**Achievements.** Persistent `localStorage` list shown on the menu
   and game-over screen: first boss of each type, reach wave 10/20/30,
   no-damage wave, dash-only kill streak, first 100 kills, clear a
   puzzle flawlessly. No gameplay effect by default; a small
   "achievement" toast in the banner style is enough.~~ — done v1
   iteration 102 (9 achievements incl. elite slayer; dash-only streak
   and puzzle flawless still open, and the roadmap L-036 set of 20 is
   not yet complete).
7. ~~**World events / weather.** Seeded mid-run modifiers: fog surge
   (lantern radius shrinks), ember storm (extra drops), restless dark
   (enemies faster, charge drains slower). One active event at a time,
   announced by the wave banner, never stacked unfairly.~~ — done
   iteration 100 (seeded 35% roll from wave 4, one wave-long modifier,
   banner suffix + HUD readout + audio cue).
8. ~~**Elite enemies.** Rare, larger, glowing variants of existing types
   with more HP and a guaranteed ember/relic drop — reuses enemy code,
   adds target variety to kiting.~~ — done iteration 99 (seeded 8% roll
   from wave 4, 3× HP, +5 radius, 5× score, guaranteed 2 embers, gold ring).
9. **Meta-progression (small, opt-in).** Persistent unlocks between
   runs (e.g. start with +1 HP or a wider lantern after certain
   achievements) so runs compound without breaking the fresh-seed
   identity. Keep it shallow; score/best-wave persistence already exists.
10. **Endgame.** A final boss / endless mode after wave 30 (e.g. the
    Pyre and Warden combined, or scaling "nightfall" waves) so the
    current three-boss rotation has a destination.

## Roadmap 2027 (user brief, 2026-12-30) — research doc, no code changed

`docs/ROADMAP-2027.md` holds the full deep-research brief: Steam/Best-of-2026
and Steam Deck evidence, roguelite meta/buildcraft lessons, the engine
decision (**stay on vanilla Canvas 2D; Godot only as a future native fork,
PixiJS only as a profiled spike** — see its §4), twelve epics (Hearth meta,
buildcraft, bigger world, victory/endgame, enemies, atmosphere/story,
dailies/achievements, staged co-op, accessibility/Deck, Steam business,
tech hardening, live seasons), and a looper-ready backlog (**L-001…L-055**,
one task per iteration, P0 foundations first: RNG state serialization,
perf baseline, Daily Lantern, seed sharing, meta skeleton, Hall of Records).
The depth ideas above are absorbed into its Epics C/D/E; the backlog there
supersedes them. New file justified in CHANGELOG iteration 101 per
`AGENTS.md`. This section records the previous backlog. Use Quality 30 now.
L-007 (full-window canvas + fullscreen) and L-008 (HUD bar must not
cover the playfield) were added as P0 user-brief tasks on 2026-12-30;
both are presentation-only (simulation untouched). L-009 (auto-trigger
pulse, no Space activation) and the P0b attack build-out L-056–L-059
(new auto-abilities and attack-changing upgrades/evolutions, ahead of
P1) were added as user-brief tasks the same day.
L-007 (full-window canvas + fullscreen) is done (iteration 111): the
canvas fills the viewport and its backing store follows the CSS box at
`window.devicePixelRatio` capped at `MAX_RENDER_DPR` (2), with the
960x600 world letterboxed undistorted via `Renderer.resize()` /
`computeViewport()` in `src/render.js`; pointer mapping inverts the
same fit. F or the menu button toggles stage fullscreen (denied
requests swallowed). Presentation only — simulation bounds unchanged;
screenshot-verified at 1000x760, 1280x720, 800x600 and in fullscreen.
L-008 (HUD bar must not cover the playfield) is done (iteration 113):
the HUD is now the stage's first flex-column child and the canvas
flexes below it, so the HUD takes layout space above the playfield
instead of overlaying its top strip; `showOverlay()` re-sizes the
canvas backing store only when HUD visibility actually changes.
Presentation only — simulation untouched; screenshot-verified
before/after at 1000x760, with a real-browser bounding-box pin that
the HUD bottom sits at/above the canvas top.
L-009 (auto-trigger pulse, no Space activation) is done (iteration 114).
L-056 (Flare cone into the densest pair, between pulses) is done
(iteration 115). L-057 (Echo Pulse: pulse fires a delayed second nova,
Hearth-unlocked boon) is done (iteration 116). L-058 (Chain Spark
auto-ability plus its Arc Web evolution) is done (iteration 117).
L-059 (Ember Trail: dashes leave a lingering damaging light trail,
Hearth-unlocked boon) is done (iteration 118). P0b is complete.
L-012 (Trials vows v1: Faster Dark + Fragile Flame) is done
(iteration 119). L-013 (Boon rarity: weighted rolls, Epic every 5th
draft, card badges) is done (iteration 120). L-014 New boons ×4 is done: Solar Crown (121), Glass Bloom (122),
Comet Heart (123) and Deep Coat (124). L-015 Synergies v1 is done
(iteration 125): Sun Aura and Comet Dash pairs. L-017 Evolutions v1 is
done in stack form: Bright Pulse → Nova Heart at 3 stacks (burning
ring per pulse, iteration 126) and Thorn Glow → Solar Halo at 3 stacks
(burn reaches past the lantern, iteration 127); the Sunstone-relic
and Echo Pulse -> Reverberation at 3 stacks (two echoes per pulse,
iteration 129); the Sunstone-relic gate was not retroactively applied,
so all evolutions stay reachable
in every run. L-018 Relics v1 is done: Sunstone and Warding Bell as
seeded dark-corner pickups with HUD chip. L-019 Flicker lantern is
done (iteration 130): Hearth 🔥 30 unlock, breathing/bursting radius
as a pure function of simulation time, menu selection, Daily = classic.
L-022 (Leech enemy) is done (iteration 131): wave 6+ charge-draining
contact hits with attenuated light-fear; see Implemented above.
L-025 is done: Splitter (iteration 134, wave 10+ burst into two
splitlings) and Acolyte (iteration 135, pulse-shield aura — other
enemies within 110px take no pulse/echo damage or knockback).
L-026 is done: Warden enrage (iteration 136), Husk enrage (iteration
137) and Pyre enrage (iteration 138) — all at 50% HP, 1.5× speed, 2 s
summons (shades / skitters / blooms). L-027 (elite affixes) is done
(iteration 142): Swift / Armored / Vampiric / Explosive on naturally
rolled elites, letter badge in render, bestiary data in `constants.js`.

## Agent learning loop (iteration 112)
`AGENT_LESSONS.md` (cross-session lessons, two-strikes rule) and
`ADMIN_SUGGESTIONS.md` (admin requests: tools/libraries/permissions)
are now part of the startup read in `AGENTS.md`, alongside this file.
First lessons seeded from observed environment failures: sandbox git
"dubious ownership" (per-command `git -c safe.directory=...`
workaround) and the pre-existing uncommitted user changes in the
working tree (stage only your own files, by name), and `npm` missing
in the sandbox shell (per-user NVM; escalated run with
`$env:NVM_SYMLINK` prepended to PATH works). Convention only —
no runtime hook enforces it; see the seeded admin request on git
identity/push. Docs-only: no simulation, tuning, or balance change.
