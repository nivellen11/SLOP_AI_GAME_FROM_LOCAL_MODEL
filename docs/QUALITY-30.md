# Emberlight | Quality 30 and autonomous follow-up

Make the first 15 minutes legible. Players should understand where their
light went, when to risk a trip to a brazier and how a boon changes play.
This queue supersedes P0b, old roadmaps and all pending polygon evolutions.
Keep attacks automatic and dash manual. No new attacks, evolutions, shape
variants, currencies, modes or unrelated features. Merging and pruning count.

## Run one task

1. Pick the first unchecked row in file order. The runner counter resets.
   Fix a broken build or blocking regression first in a separate iteration.
   Keep the same Q ID across retries and small verified partial commits.
2. Reproduce the problem. Record the baseline, expected player benefit and
   check. If already solved, add a missing regression check or supply fresh
   reproducible evidence. Never change balance just to make a diff.
3. Run the gates below and AGENTS.md Definition of Done. Change only that
   row from [ ] to [x] in the verified completion commit. Include Q ID,
   measurements, limitations and any audit in CHANGELOG.md. Update PROGRESS.md.
   Keep personal edits out of commits. Never stage logs, captures or STOP.
4. If a push fails, pause before picking another task until delivery is
   confirmed. For an unresolved blocker, missing queue or no safe useful
   step, report the reason and leave pending work unchecked. For admin-only
   issues follow ADMIN_SUGGESTIONS.md. Q30 is a checkpoint. Continue with
   Q31 in the next session. Pause at Q100, when all rows are checked or
   when no useful safe work remains. Respect the runner deadline and limits.
   **To pause the runner**, create the ignored root file `STOP` if absent
   and end the session. Never remove it or resume the old backlog.

## Evidence required

- Always run `npm run verify`. Keep deterministic tests. Before retiring a
  mechanic, specify its replacement and cover equivalent behavior, saved IDs,
  costs and edge cases. Preserve legacy coverage. Never silence failures.
- UI or rendering changes require real browser checks at 1280×720, 1366×768
  and 1920×1080. Capture affected states, measure bounds and check visibility,
  overlap and focus. No clipping, hiding overflow as a fix or shrinking text
  to fit. Record skipped tests. If the browser is unavailable, the gate is open.
  Distinguish automated measurements from visual review. Read MING_ART_HANDOFF.md
  in this directory before art work.
- For balance or combat changes compare before and after with seeds 1–20,
  180 seconds each at 60 Hz, same movement, dash, boon policy and initial
  bonuses. Record the command and baseline revision. Report paired wave
  wins/ties/losses, deaths, median kills, time below 25% charge and relevant
  trigger counts. Explain tradeoffs. Pure refactors require identical traces.
- At Q10, Q20 and Q30 audit the whole loop from menu through boon, death
  and restart. Include HUD bounds, light economy, build choices, browser
  errors and top remaining risk. Compare to the previous checkpoint.

## 01–03 | Make the arena readable

- [x] Q01 **Fit the live HUD.** Keep HP, charge, dash, pulse, wave and boss
  danger visible. Remove passive timers from the live strip. Assert document
  width ≤ viewport, HUD inside stage and arena unobstructed during combat.
- [x] Q02 **Move detail to pause.** Group relevant abilities and boons by
  purpose. Verify keyboard access, long lists, frozen timers and clean resume.
- [x] Q03 **Protect the viewport.** Exercise resize, fullscreen exit, boss
  banner and longest boon cards. Assert visible controls and correct pointer
  mapping after each transition. Keep these checks in the browser suite.

## 04–08 | Consolidate redundant attacks

- [x] Q04 **Measure redundancy.** Add a repeatable comparison using the
  protocol above. Count opportunities, actual fires, hits, charge and overlap
  by family. Identify candidates and a baseline for later audits.
- [x] Q05 **Share ring geometry.** Replace repeated polygon hit calculations
  with one parameterized implementation. Preserve boundaries, body radius,
  rotation and seeded event traces for every existing shape.
- [x] Q06 **Unify ring execution.** Share target checks, cost, cooldown and
  damage handling. Verify one charge debit per fire and immediate stop on death.
- [x] Q07 **Collapse duplicate triggers.** Give redundant polygon rings one
  active family slot and one cooldown. Keep old IDs readable. Compare charge
  and survival against Q04 and test that aliases cannot fire twice.
- [x] Q08 **Clean the draft.** Consolidate obsolete ring offers into one
  meaningful choice. Map legacy stacks, descriptions and effects consistently.
  Test old data, no duplicate choices and unchanged unrelated unlocks.

## 09–12 | Make automatic combat predictable

- [x] Q09 **Lock priority rules.** Test simultaneous targets, insufficient
  charge, cooldown expiry and lethal reactions. Assert exact firing order,
  skipped costs and at most one winner per exclusive dispatch.
- [x] Q10 **Replace the boolean chain.** Use ordered short-circuit dispatch
  for competing attacks. Preserve independent reactions and Q09 traces.
  Run the first whole-loop audit and record the baseline.
- [x] Q11 **Unify readiness.** Share pure eligibility checks between the
  simulation and displayed statuses. Test range, cost and cooldown boundaries
  without consuming RNG or mutating state during reads.
- [x] Q12 **Isolate combat tests.** Provide a test-only way to select active
  attacks. Replace brittle cooldown suppression in one representative suite.
  Retain full-loadout integration coverage and all behavioral assertions.

## 13–17 | Distinguish builds using existing boons

- [x] Q13 **Guardian.** Make holding enemies at the light boundary viable
  with radius and control boons. Compare contact frequency at equal investment.
- [x] Q14 **Pyromancer.** Tune existing burn and blast interactions for
  clustered enemies. Compare grouped versus isolated damage and cap chain hits.
- [x] Q15 **Shadow Walker.** Give an existing mobility boon a low-light
  tradeoff. Test crossing the threshold both ways and prevent permanent bonuses.
- [x] Q16 **Stormkeeper.** Use existing ranged or tether targeting to reward
  spacing between enemies. Verify deterministic target choice and no repeat hit
  on a single target. No extra projectile or attack type.
- [x] Q17 **Ember Reaper.** Reward committed dash strikes through existing
  ember recovery. Bound gain per dash. Compare misses, single and multi-kills.

## 18–21 | Restore the light economy

- [x] Q18 **Explain spending.** Show the cause of major charge losses without
  adding timers. Test automatic spend, contact and passive drain separately.
- [x] Q19 **Preserve escape choices.** Measure automatic spending near empty.
  Tune low-charge priority if needed. Verify dash remains free at zero charge
  and no deadlock where every attack waits indefinitely.
- [x] Q20 **Check brazier camping.** Compare stationary, corner-camping and
  mobile routes. Tune refill exposure only if camping dominates. Verify a safe
  recovery window and run the second whole-loop audit.
- [x] Q21 **Reward ember routes.** Compare detours against ignoring drops.
  Tune pickup value or attraction to preserve a reason to move. Test charge
  cap, full-charge pickups and interaction with magnet upgrades.

## 22–25 | Give enemies readable counterplay

- [x] Q22 **Skitters.** Telegraph a committed approach so lateral movement
  matters. Test warning before impact and a successful sidestep.
- [x] Q23 **Brutes.** Make heavy pressure punish standing still. Verify a
  readable wind-up, bounded turning and a recovery window for escape.
- [x] Q24 **Blooms.** Align explosion warning, delay and damage radius.
  Test escape at the edge and chain reactions without invisible damage.
- [x] Q25 **Boss pressure.** Address one measured unfair overlap in a boss
  wave. Replay the seed and demonstrate a reachable escape route at normal speed.

## 26–28 | Prioritize danger over spectacle

- [x] Q26 **Effect hierarchy.** Keep enemy tells, projectiles and the player
  legible under overlapping flashes. Check a dense combat frame and reduced FX.
- [x] Q27 **Movement feedback.** Align keeper facing, dash and hurt frames
  with simulation timing. Check diagonal movement, pause and animation recovery.
- [x] Q28 **Critical cues.** Prioritize low light, damage and boss warnings
  over repetitive attack sounds. Test burst limits, mute and equivalent visual cues.

## 29–30 | Validate the first 15 minutes

- [x] Q29 **Playtest.** Run the short comparison plus up to 15 minutes each
  on seeds 1, 7 and 42 or until death. Compare all five builds at equal spend.
  Record time to first boon, deaths, low-light time and dominant choices.
  Separate human observations from automation. Rank reproducible issues.
- [x] Q30 **Close the highest-impact issue.** Fixed the top reproducible Q29
  problem (stormkeeper weakest at equal spend) by making Arc Web hops
  target the farthest enemy in range, so the 60px spaced-damage bonus
  fires (probe: median hop 33.9 → 76.0px, ≥60px hops 25.1% → 70.9%;
  full runs deaths 14 → 12, median kills 111 → 126). Final audit in
  `docs/Q30-audit.md`, compared with Q10/Q20, unresolved risks and
  human checks listed; findings carried into Q31.

## 31–100 | Autonomous quality work

Start with the Q30 findings. Keep a single open follow-up row at the end
of this file. The same evidence gates, one-task rule and feature freeze
apply. The goal is a better first run and a fair reason to play again.

1. Read the last audit, recent changelog and outstanding bugs. Identify up
   to three concrete player problems. Reproduce the strongest one before
   editing. Use a seed, input sequence, browser measurement or failing test.
2. Prioritize progress loss and crashes, then unfair deaths, confusing
   decisions, accessibility, build variety and measured performance.
   Break ties by frequency, then smallest safe change. State what the player
   can do or understand afterwards and how to measure it.
3. If the first idea is already solved or needs human feedback, check another
   independent candidate. Never bypass a failed verification, unresolved
   regression or failed push. If none qualifies, report the evidence and
   pause using STOP. No placeholder commits or speculative rewrites.
4. Fix one cause, replay the original case and test a neighboring case.
   Compare the result with baseline. A change that moves the problem to
   another resolution, build or enemy type is incomplete.
5. On success, replace the open row's generic text with a short outcome,
   check it and append exactly one unchecked row with the next sequential
   Q number and the strongest remaining lead, or "Review fresh evidence".
   Do both in the same commit. Never append beyond Q100. Do not advance on
   partial work. At Q40, Q50 and each subsequent multiple of ten repeat
   the whole-loop audit and rank the three most important remaining risks.
   After delivering Q100 create STOP. Never restart numbering.

### Places to look when the audit has no clear winner

Treat these as probes. Only implement changes supported by a finding.

- **First minute:** Can a new player identify the nearest usable brazier,
  understand automatic pulse and recover from low light without guessing?
- **Fair damage:** Replay deaths near spawn, offscreen projectiles, chained
  explosions and boss transitions. Check warning time and viable escape.
- **Choices:** Compare offered upgrades with their actual marginal effect.
  Look for misleading descriptions, dead picks and dominant combinations.
- **Controls:** Test focus loss while moving, stuck dash, key repeats across
  boon selection, pause on tab switch and keyboard-only restart.
- **Accessibility:** Inspect reduced motion, muted play, low contrast and
  color-only warnings. Preserve timing and difficulty across settings.
- **Persistence:** Use isolated test storage for damaged saves, older IDs,
  daily rollover and best scores. Never modify real player data.
- **Run stability:** Replay repeated restarts and crowded late waves. Measure
  frame-time percentiles or retained entities under identical conditions.
  Optimize only a demonstrated bottleneck and preserve simulation traces.

Avoid consecutive cosmetic variants. After two improvements to one area,
probe another area unless a blocking defect remains. Record a short handoff
in PROGRESS.md with the last result, next lead and any human review needed.

- [x] Q31 Stormkeeper still loses paired hurts vs the ember-magnet control
  (12/20 worse after Q30) despite more kills. Reproduce with
  `scripts/stormkeeper-q30-comparison.mjs`, probe whether hop range,
  spaced threshold or charge cost is the next lever, and fix only a
  measured cause. Also collect first human playtest observations if
  a human is available; all Q29–Q30 evidence is automation only.
  **Outcome:** probe showed 64% of spark fires hit once (hits/fire 1.56).
  Spaced-threshold 60→45 alone did nothing; chain range 120 and cost 6→4
  each helped paired hurts, together decisively (deaths 12→6, hurts
  80→57, paired hurts 4 better/12 worse → 11 better/7 worse, hits/fire
  1.91). Scoped both levers to Arc Web only (`SPARK_COST_ARC_WEB` 4,
  `SPARK_CHAIN_RANGE_ARC_WEB` 120), so the ember-magnet control and
  the default-pool baseline are unchanged. No human playtest available;
  all evidence automation only.
- [x] Q32 Long-run ceiling: all 15 Q29 long runs (seeds 1/7/42, up to
  900 s) died, best 476.8 s. Diagnose the dominant late-run death
  cause (charge starvation vs damage pressure) with the Q29 harness,
  fix only a measured cause, and re-compare long-run survival at
  equal spend. No human playtest observations exist yet.
  **Outcome:** charge levers were not the cause (ember 12: median
  208.1s; drain 1.8: 228.1s; HP tier off: 217.4s — all within chaos
  of the 212.5s baseline). The Q29 harness exposed a softlock instead:
  Vampiric elites healed +1 on *every* `damageEnemy` call, including
  per-step Thorn Glow/Nova ticks (~0.05), so light sustained them
  faster than pulse damaged them and a wave never cleared (guardian
  seed 7 stuck on wave 6, 1 elite bloom, 500+ s). `damageEnemy` now
  heals Vampiric elites only on hits >= `ELITE_VAMPIRIC_MIN_HIT` 1
  (post-Armor). After: median 212.5 -> 305.4s, best 476.8 -> 497.7s,
  paired 14 better / 1 tie / 0 worse, all runs reach wave 6-13;
  short-run default pool deaths 10 -> 3. All 15 still die on HP
  attrition (4-6 hurts, no regen) — see Q33.
- [x] Q33 Long-run attrition after Q32: all 15 long runs still die
  (best 497.7s, waves 6-13) after only 4-6 hurts — HP is finite and
  regens only via vital-ember, which the Q29 bot never picks. Test
  whether a sustain pick at equal spend changes long-run survival,
  or whether the flee bot's hurt rate is a bot artefact; fix only a
  measured cause. No human playtest observations exist yet.
  **Outcome:** not a game defect — a bot-policy artefact, now
  evidenced by `scripts/sustain-q33-probe.mjs` (seeds 1/7/42,
  ≤900s, same flee/brazier bot). Vital Ember is offered 38/126
  offers (30%) and usable (hp ≤ maxHp−2) 16/126. Taking it when
  hurt (sustain-organic, 22 picks) lifts median survival
  305.4→372.8s, median wave 10→11, median kills 275→351 (hurts
  76→116: runs live longer and take more hits, then heal). Grant
  variants do not help (sustain-grant median 320.5s; grant2
  211.8s, identical across builds since both build picks are
  replaced) and dash-gating barely moves hurts (76→74), so no
  balance change is justified. Regression test in
  `tests/game.test.mjs` pins Vital Ember +1 maxHp / heal 2,
  capped at the new maxHp (full-HP picks still fill to the new
  max). All 15 still die even with sustain — see Q34. No human
  playtest observations exist yet.
- [x] Q34 Long-run deaths persist even with sustain: sustain-organic
  still dies 15/15 (median 372.8s, waves 7–16). Diagnose whether
  deaths are steady HP attrition or clustered hurt bursts
  (hurts in the final 30s vs total), fix only a measured cause,
  and re-compare long runs at equal spend. No human playtest
  observations exist yet.
  **Outcome:** mostly steady attrition, not bursts. `scripts/burst-q34-probe.mjs`
  (seeds 1/7/42, ≤900s, hurt-source attribution via the `hurtPlayer`
  source point): baseline median 5 hurts, final-30s 2, median interval
  38.5s; only guardian (2/3 runs) clustered (final-30s 4–5, intervals
  1.5–7s, spaced by `CONTACT_INVULN` expiry while surrounded). No
  dominant source (projectile 19/74, skitter 16, shade 12, husk 8).
  A threat-vector flee bot does not fix bursts (median 313.6s vs
  305.4s, hurts 72 vs 74; bursts move to shadowWalker), and
  sustain-organic is steadier (final-30s 2 of median 7). So no balance
  change: end-of-life crowding against finite HP, not an unfair
  burst mechanic. Regression test pins the burst cap (one hit per
  `CONTACT_INVULN` window, exactly −1 HP / −8 charge, next hit only
  after decay). No human playtest observations exist yet.
- [x] Q35 Spitter projectiles are the largest single hurt source
  (19/74 baseline, 33/115 sustain-organic) despite a 0.7s locked
  wind-up telegraph. Measure whether multi-spitter bursts are
  dodgeable at normal speed or density-driven (spitters scale
  1+floor(wave/6) from wave 8), fix only a measured cause, and
  re-compare long runs at equal spend. No human playtest
  observations exist yet.
  **Outcome:** not density and not undodgeable. `scripts/spitter-q35-probe.mjs`
  (seeds 1/7/42, ≤900s): 53 fires, 19 projectile hits (36% hit rate),
  37/53 fires with one spitter alive and all 19 hits with exactly one
  live projectile at hit (`CONTACT_INVULN` caps simultaneous shots).
  Isolated (attacks disabled): stationary takes 4/4 single-spitter
  shots; sidestep-during-wind-up-then-return dodges 0/4 (single) and
  0/8 (double) — long-run hits are the flee-nearest-enemy bot never
  reacting to wind-ups. The measured defect was the telegraph itself:
  the spitter aim line was hardcoded to 90px while skitter/brute use
  their full range constants and spitters fire from up to 240px, so
  the line understated the shot by up to ~160px. Render-only fix:
  aim line now runs `SPITTER_RANGE` (240px), like its siblings.
  Long-run probe re-run is byte-identical (render-only). Render test
  pins the 240px endpoint; game test pins sidestep dodges / standing
  still gets hit. Browser screenshots at 1280×720, 1366×768 and
  1920×1080 stage a wind-up at 240px with the full line reaching the
  player, 0 page errors. No human playtest observations exist yet.
- [x] Q36 Three-spitter surround: in the Q35 isolated probe, the
  sidestep-then-return dodge that cleared single (0/4) and double
  (0/8) shots still took 4/12 hits against three spitters (E/W/N)
  firing from ~200px. Measure whether simultaneous/overlapping
  wind-ups from opposing directions are dodgeable at normal speed
  or whether the dodge window closes, fix only a measured cause,
  and re-compare long runs at equal spend. No human playtest
  observations exist yet.
  **Outcome:** dodgeable — the failures were probe-policy artefacts,
  not a closed window. `scripts/spitter-q36-probe.mjs`: a pure south
  sidestep stays on the north spitter's vertical line, and
  wind-up-only dodges drift into corners and step onto still-live
  shots (traced: dodging a new wind-up SW crossed a previous shot's
  line). A wall-aware dodge scoring clearance from every locked aim
  line *and* every live projectile path clears simultaneous triple
  0/12, E/W/S 0/12, quad 0/16 and staggered (0.9s) triple 0/12
  (stationary takes 4/12). No balance/render change: long-run
  re-check (`spitter-q35-probe.mjs`) is identical to the Q35
  after-run (median 305.4s, wave 10, kills 275, fires 53, projHits
  19; only 1 hit with 3 spitters alive). Regression test in
  `tests/game.test.mjs` pins both patterns. No human playtest
  observations exist yet.
- [x] Q37 First-minute brazier legibility: a new player must be able
  to identify the nearest usable brazier and recover from low light
  without guessing (Q30 audit human check, still unmeasured).
  Measure brazier visibility/indication and first-boon timing in
  the browser at 1280×720, 1366×768 and 1920×1080 plus headless
  first-minute runs; fix only a measured legibility defect. No
  human playtest observations exist yet.
  **Outcome:** headless probe `scripts/brazier-q37-probe.mjs`
  (seeds 1/7/42, 60 s, flee-only bot): charge crosses ≤25% at a
  median 14.3 s — before the median first boon at 23.8 s — with the
  nearest brazier 415.9 px from the centre spawn and no directional
  cue (light holes show all four corners symmetrically). Render-only
  fix: below `BRAZIER_GUIDE_FRACTION` 0.25, outside every refuel
  ring, `drawBrazierGuide()` highlights the nearest brazier's refuel
  ring and points a pulsing arrow at the lantern toward it, drawn
  after the darkness. Render test pins guide on/off and the arrow
  direction; browser test stages low charge at 1280×720, 1366×768
  and 1920×1080 (HUD <25%, non-trivial screenshots, 0 page errors).
  No simulation change: probe re-run identical. `npm run verify`
  581/581, 0 skipped. No human playtest observations exist yet.
- [x] Q38 Review fresh evidence: re-read the last audit, recent
  changelog and outstanding bugs; identify up to three concrete
  player problems, reproduce the strongest one before editing, and
  fix only a measured cause. No human playtest observations exist
  yet. **Outcome:** strongest measured defect: the ten
  `firePolygonRing` shapes starve under fixed dispatch order + the
  shared `polygonRingCd`. Square's Chebyshev band (195) is a strict
  superset of Hex's (190) and Octagon's (185), so Square claimed
  every family window: probe `scripts/polygon-rotation-q38-probe.mjs`
  (seeds 1–3, 180 s, pulse + family only) had hex/octagon/dodecagon/
  tetradecagon/hexadecagon at 0 fires; Hex's gate passed 161×
  pre-step in seed 1, 156 blocked solely by `polygonRingCd`. Fix:
  rotate the family shapes round-robin by `player.polygonCursor`
  (advances only on a family fire); family cooldown and all other
  dispatch order unchanged. After: hex 2/2/0, dodecagon 1/0/0,
  tetradecagon 1/0/0, hexadecagon 1/0/0, family totals unchanged
  (19/17/14 vs 19/17/20). Octagon still 0/3 — measured cause is
  band occupancy, not dispatch: its gate passed 0× on 1,937 of its
  own turns (cardinal-only band rarely holds ≥2 enemies); pin test
  proves it fires via dispatch when its gate passes. `npm run
  verify` 582/582, 0 skipped. No human playtest observations exist
  yet.
- [x] Q39 Review fresh evidence: strongest remaining lead — Octagon
  never has ≥2 targets in its cardinal-only band in live bot play
  (0 gate passes on 1,937 own turns across seeds 1–3). Measure
  whether pulse timing or band geometry starves it, reproduce
  before editing, and fix only a measured cause. No human playtest
  observations exist yet.
  **Outcome:** pulse timing ruled out — a dispatch-time instrumented
  probe (`scripts/octagon-q39-probe.mjs`, seeds 1–3, 180 s, pulse +
  family only) saw 1,573–2,087 resource-passing octagon chances per
  run but count≥2 never and count=1 only 6–21× (square: 262–442×).
  Cause is band geometry: both diagonal strips cut the diagonal
  vertices to 185/√2 ≈ 131px, on the 130px pulse circle, so the
  band is cardinal wedges only (normalized-diagonal counterfactual
  still gave only 0–2 ≥2 steps). Smallest all-seed lever:
  `OCTAGON_RANGE` 185 → 220 (210 gave 1/1/0 fires). After: octagon
  fires 3/1/1, family totals 22/17/14 (was 19/17/14), count=1
  54–231×. Pin test in `tests/polygon.test.mjs`; six isolating
  fixtures re-placed/silenced for the wider band. `npm run verify`
  583/583, 0 skipped. No human playtest observations exist yet.
- [x] Q40 Whole-loop audit (Q40 checkpoint): re-audit menu → play →
  boon → death → restart against the Q30 audit (HUD bounds, light
  economy, build choices, browser errors at 1280×720, 1366×768 and
  1920×1080, top remaining risks). Rank the three most important
  remaining risks and carry the strongest into Q41. No human
  playtest observations exist yet.
  **Outcome:** audit in `docs/Q40-audit.md`, measurement-only.
  Default pool (seeds 1–20 × 180 s): deaths 5/20, median kills
  128, wave 6, low-charge 48.5 s (ring fires 578, conversion
  0.0135). Short builds: deaths 0–4/20 in all five (guardian
  0/20, stormkeeper 4/20, kills 127–132) — the Q29 stormkeeper
  deficit is closed at 180 s. Browser: 8 tests ok at all three
  viewports, 0 page errors; `npm run verify` 583/583, 0 skipped.
  Caveat recorded: Q30 audit-text figures are not reproducible
  from the HEAD baseline or a fresh run. Top risks: (1) long-run
  ceiling unmeasured since Q32, (2) hex weakest family shape,
  (3) no human playtest. No human playtest observations exist yet.
- [x] Q41 Long-run ceiling re-check: re-run seeds 1, 7 and 42 up to
  900 s at equal spend (`scripts/playtest-q29.mjs` long part) after
  Q31/Q38/Q39, compare survival, waves and hurts with Q29/Q33
  (all 15 died, median 305.4 s baseline / 372.8 s sustain-organic),
  diagnose the dominant remaining death cause, and fix only a
  measured cause. No human playtest observations exist yet.
  **Outcome:** no build survives 900 s, but the ceiling is a bot
  artefact, not a game defect. Fresh baseline (`scripts/longrun-q41-probe.mjs`,
  seeds 1/7/42 × 900 s): 15/15 deaths, median 309.1 s (Q32: 305.4 s),
  wave 10, kills 290, median hurts 5 — essentially unchanged by
  Q31/Q38/Q39. 65/71 hurts land at charge <25, and a threat-first
  variant (flee when an enemy is <70 px instead of chasing a brazier)
  lifts median survival to 425.7 s, kills 386, wave 12, 14/15 paired
  seeds better, yet still 15/15 deaths with more total hurts (79):
  the bot's brazier-chase override, not unfair damage, ends runs.
  Low-charge attack unlocking was already tested worse at Q19, and
  the player has a free dash at 220 px/s vs ≤44 px/s husks/brutes
  (Q37 guide already points to the brazier). No balance change.
  Regression test in `tests/game.test.mjs` pins the escape: at
  charge 10 a dash + walk west avoids a husk entirely while standing
  still takes -2 hits. No human playtest observations exist yet.
- [x] Q42 Hex is the weakest polygon-family shape: after rotation
  (Q38) and the octagon fix (Q39) it still fires only 0–2× per seed
  in live bot play. Measure whether band geometry or dispatch
  starvation causes it (dispatch-time probe like Q39), reproduce
  before editing, and fix only a measured cause. No human playtest
  observations exist yet.
  **Outcome:** dispatch is equal (resourcePass ~1,700/seed, same as
  Square/Octagon; hex ge2 == fires 0/2/0), so starvation is band
  geometry: 190 put the diagonal vertex at ~134px, on the 130px
  pulse circle, and the cardinal edge below Square's 195. Counterfactuals
  on resource-passing steps: normalizing the diagonal axis alone gave
  only 0/3/1 ≥2 chances; range 210 gave 18/25/19 and 220 gave
  41/50/37. `HEX_RANGE` 190 → 220 (diagonal vertex ~156px, as Q39
  did for Octagon). After: hex fires 5/2/6, family totals 16/16/18
  (was 22/17/14). Pin test in `tests/polygon.test.mjs`; three
  isolating fixtures re-placed/silenced for the wider band.
  `npm run verify` 585/585, 0 skipped. No human playtest
  observations exist yet.
- [x] Q43 Re-measure Octagon after the Q42 hex widening: the post-Q42
  probe had octagon at 0/0/0 fires (Q39 after-run: 3/1/1), with 0
  dispatch-time ≥2 chances. Measure whether hex's wider band now
  crowds octagon out via the shared family cooldown or whether its
  band geometry regressed, and fix only a measured cause. No human
  playtest observations exist yet.
  **Outcome:** both — hex at 220 made octagon a strict subset, so
  every cooldown-free window was claimed by a superset shape: new
  `scripts/octagon-q43-probe.mjs` found all 117–363 ≥2 occupancies
  while `polygonRingCd > 0` and 0 on cooldown-free steps (dispatch
  turns equal, ~1,700/seed). Normalizing diagonals would desync
  render.js's `r/2, r/2` vertices, so `OCTAGON_RANGE` 220 → 240
  (235 still left seed 1 at 0). After: octagon fires 3/1/3 (was
  0/0/0), family totals 15/17/18 (was 16/16/18). Pin test in
  `tests/polygon.test.mjs`; six isolating fixtures re-placed or
  silenced for the wider band. `npm run verify` 586/586, 0 skipped.
  No human playtest observations exist yet.
- [x] Q44 Review fresh evidence: the post-Q43 probe has hexadecagon
  at 0/0/0 and dodecagon/tetradecagon at 0–1 fires per seed, while
  square/hex/octagon/frame/hexring/decagon fire 1–5×. Measure
  whether the thin-annulus geometry (inner 140, outer 190 for all
  three) or dispatch starvation causes it with a dispatch-time
  probe, reproduce before editing, and fix only a measured cause.
  No human playtest observations exist yet.
  **Outcome:** geometry, not dispatch. `scripts/hexadecagon-q44-probe.mjs`
  (seeds 1–3, 180 s, pulse + family only): dispatch equal
  (1,137–1,925 resource-passing steps/seed for all four shapes);
  ≥2 occupancies clustered during cooldown (1,181–1,624 `anyGe2`)
  but resource-passing ≥2 was 0–2 (hexadecagon 0/0/0). Inner-edge
  lowering gave 0–3 chances; outer 210 gave 5–23, 220 gave 17–47.
  Staged widening was whack-a-mole (hexadecagon 220 alone dropped
  tetradecagon to 0/0/1); uniform 220 lets rotation distribute.
  `DODECAGON_OUTER`/`TETRADECAGON_OUTER`/`HEXADECAGON_OUTER` 190 →
  220. After: dodecagon 3/3/3, tetradecagon 3/2/3, hexadecagon
  3/1/1 (was 0/0/1, 0/0/1, 0/0/0), family totals 16/16/17 (was
  15/17/18). Pin test in `tests/polygon.test.mjs`; fifteen fixtures
  re-placed/silenced. `npm run verify` 587/587, 0 skipped. No human
  playtest observations exist yet.
- [x] Q45 Review fresh evidence: re-read the last audit, recent
  changelog and outstanding bugs; identify up to three concrete
  player problems, reproduce the strongest one before editing, and
  fix only a measured cause. No human playtest observations exist
  yet. Strongest measured problem: the four remaining thin annuli
  (frame/hexring/octring/decagon) at outer 190, same defect Q44
  fixed. Dispatch-time probe (`scripts/polygon-q45-probe.mjs`,
  seeds 1-3, 180 s, pulse + family only): dispatch equal (~1,260-1,330
  resource-passing steps/seed for all six probed shapes) but
  resource-passing >=2 was 0-2 for the 190 shapes (frame 0/1/0,
  octring 0/0/0 fires) vs 3-4 for the 220 controls; >=2 occupancies
  clustered during cooldown. Uniform 220 lifted frame 0/1/0 -> 4/3/5,
  hexring 1/1/1 -> 3/4/3, decagon 1/2/1 -> 5/2/4, but octring stayed
  0/2/1 (strict subset of Hexring at equal outer, as Octagon of Hex
  in Q43), so octring alone went 190 -> 240: 1/3/2. Family totals
  22/18/20 (was 16/16/17). Pin test in `tests/polygon.test.mjs`;
  fourteen fixtures re-placed/silenced. `npm run verify` 588/588,
  0 skipped. No human playtest observations exist yet.
- [x] Q46 Re-measure the polygon family after Q45 on fresh seeds
  (4-6, 180 s, pulse + family only): confirm frame/hexring/octring/
  decagon stay non-starved and check whether hexadecagon 0/0/1 is
  rotation variance or a second-order subset effect before any
  further widening.
  **Outcome:** no balance change — rotation variance in a
  cooldown-saturated family. `scripts/polygon-q46-probe.mjs`
  (seeds 4-6): every annulus fires every seed (frame 3/3/3,
  hexring 4/2/3, octring 2/1/1, decagon 2/3/3, dodecagon 2/3/1,
  tetradecagon 2/3/1, hexadecagon 2/2/1; family totals 20/20/18,
  cf. Q45 seeds 1-3: 22/18/20). Occupancy is abundant
  (`anyGe2` ~1,300-2,200/shape) but the 4.5 s shared
  `polygonRingCd` throttles free windows to 1-4 `resGe2` per shape,
  and every free chance converts (`resGe2` == fires); hexadecagon's
  free chances were 100% contested by other annuli, like every other
  shape's. Widening hexadecagon alone would only steal contested
  fires (Q44 whack-a-mole precedent), so no outer edge moved.
  Pin test in `tests/polygon.test.mjs` walks all ten shapes through
  one contested spot in cursor order. `npm run verify` 589/589,
  0 skipped. No human playtest observations exist yet.
- [x] Q47 Review fresh evidence: octagon fired 0/0/2 on Q46's fresh
  seeds 4-6 (seeds 1-3 post-Q43: 3/1/3). Measure with a
  dispatch-time probe whether octagon's free-window >=2 chances are
  absent (band geometry) or present-but-lost in rotation
  (dispatch), reproduce before editing, and fix only a measured
  cause. No human playtest observations exist yet.
  **Outcome:** geometry, not dispatch. `scripts/octagon-q47-probe.mjs`
  (seeds 4-6, 180 s, pulse + family only): 431-1,570 resource-passing
  turns but `resGe2` 0/0/2 (fires 0/0/2; all 411-746 `anyGe2`
  occupancies cooldown-blocked); r250/r260 counterfactuals still
  gave 0, normalized diagonals at 240 gave 27/7/38. `doOctagon` now
  uses normalized `OCTAGON_BAND_AXES` (Octring keeps `OCTAGON_AXES`)
  and `render.js` draws diagonal vertices at `r*SQRT1_2`. After:
  octagon 6/4/5 (seeds 4-6) and 1/2/3 (seeds 1-3), `resGe2` == fires
  on all six seeds. Pin test in `tests/polygon.test.mjs`; `npm run
  verify` 590/590, 0 skipped. No human playtest observations exist
  yet.
- [x] Q48 Review fresh evidence: re-read the last audit, recent
  changelog and outstanding bugs; identify up to three concrete
  player problems, reproduce the strongest one before editing, and
  fix only a measured cause. No human playtest observations exist
  yet.
  **Outcome:** measurement-only — no balance change. Fresh
  `attack-redundancy` run (seeds 1–20 × 180 s, full loadout, post
  Q38–Q47): deaths 6, median kills 126, wave 6; ring family 532
  fires / 41,011 opportunities. Eight non-polygon ring shapes fired
  0 times in 20 seeds (cross, backdraft, flank, emberx, envelop,
  pincer, diamond, broadside) despite ~1,414 eligible epochs each.
  Dispatch-time probe `scripts/ring-starvation-q48-probe.mjs`:
  each was tried ~2,600–2,800 times per seed in the full loadout
  with its gate never passing, but pulse+shape alone fires 1–7×
  (seeds 1–3; envelop 0/0/0 even isolated — its four-quadrant gate
  needs a surround the flee bot never makes). Bisect
  `scripts/cross-bisect-q48.mjs`: no single added attack suppresses
  cross — full-loadout crowd thinning is cumulative, not one
  dispatch/geometry defect, so widening eight shapes would repeat
  the Q44 whack-a-mole. Pin test in `tests/isolation.test.mjs`
  (live-bot isolation, cross + backdraft, seed 1). `npm run verify`
  see CHANGELOG. No human playtest observations exist yet.
- [x] Q49 Full-loadout ring starvation is cumulative crowd thinning
  under the flee bot, or real geometry? Test the eight zero-fire
  ring shapes (Q48) under a crowd-preserving, non-flee bot (hold
  position / approach the cluster, same seeds 1–3, 180 s, full
  loadout and pulse+shape): if they fire, the Q48 zeros are a bot
  artefact and no change is made; if they still do not, measure
  per-shape gate occupancy and fix only a demonstrated cause.
  Envelop (0/0/0 even isolated) is the first case: can any
  non-flee bot get all four quadrants occupied? No human playtest
  observations exist yet.
  **Outcome:** measurement-only — no balance change. Crowd bots do
  not rescue the full loadout: hold and approach both give 0 fires
  for all eight shapes on seeds 1–3 (`scripts/ring-crowd-q49-probe.mjs`),
  while pulse+shape isolation fires most (hold: envelop 1/0/1,
  approach: envelop 0/0/0, broadside 7/5/3). Pre-dispatch gate
  occupancy (`scripts/ring-occupancy-q49-probe.mjs`, seed 1) is
  0–2 passes over 1,729 (hold) / 6,036 (approach) resource-passing
  steps, maxCount ≤1 for five shapes — pulse (3 dmg vs HP 2–6)
  one-shots plus ~1 s spawn trickle keep outer-band density at ≤1,
  so the MIN=2 narrow-band gate at pulseCd>0 fails before dispatch
  is even reached. Widening/MIN changes for eight shapes would be
  unmeasured whack-a-mole (Q44/Q48 precedent). Pin test in
  `tests/isolation.test.mjs`: backdraft, pincer, diamond and
  broadside fire in hold-bot isolation on every seed 1–3.
  `npm run verify` 592/592, 0 skipped. No human playtest
  observations exist yet.
- [x] Q50 Whole-loop audit (Q50 checkpoint): re-audit menu → play →
  boon → death → restart against the Q40 audit (HUD bounds, light
  economy, build choices, browser errors at 1280×720, 1366×768 and
  1920×1080, top remaining risks). Rank the three most important
  remaining risks and carry the strongest into Q51. No human
  playtest observations exist yet.
  **Outcome:** audit in `docs/Q50-audit.md`, measurement-only.
  Default pool (seeds 1–20 × 180 s): deaths 6/20, median kills
  126, wave 6, low-charge 51.4 s; ring 532 fires / 41,011
  opportunities (conversion 0.013) — identical to Q48, since
  Q48/Q49 were measurement-only, and chaotically below Q40's
  fresh ring 578 (polygon widening does not lift full-loadout
  ring fires). Short builds: deaths 0–4/20, median wave 6–7,
  kills 127–132, first boon ~21 s, low-charge 46.3–54.9 s;
  stormkeeper deficit stays closed (2/20). Browser: 592/592,
  0 skipped, 0 page errors at all three viewports. Top risks:
  (1) eight non-polygon rings still 0 fires in the full loadout,
  (2) no human playtest, (3) long-run ceiling unmeasured since
  Q41. No human playtest observations exist yet.
- [x] Q51 Eight non-polygon ring shapes (cross, backdraft, flank,
  emberx, envelop, pincer, diamond, broadside) still fire 0
  times in 20 full-loadout seeds (Q48/Q49: gates work in
  isolation; crowd thinning keeps outer-band density at ≤1).
  Paired-test one uniform lever for the eight only (shared
  MIN or shared outer-band geometry) on seeds 1–20 × 180 s,
  same bot/policy, before any balance change; change only if
  paired evidence lifts fires without stealing live shapes'
  fires, otherwise record no safe change. No human playtest
  observations exist yet.
  **Outcome:** measurement-only — no balance change. Uniform
  outer → 220 for all eight (`scripts/ring-eight-q51-probe.mjs`,
  seeds 1–20 × 180 s, same bot/policy) lifted fires 0 → 56
  (7 of 8 shapes; envelop still 0) but stole from live shapes:
  other-attack fires 3,446 → 3,259, ring family 532 → 484,
  pulse/single/cluster all down, deaths 6 → 7, median kills
  126 → 124 (per-seed better 4 / worse 3 / tied 13). Widening
  displaces polygon rings 1:1 rather than adding damage, so
  constants were reverted. Pin test in `tests/isolation.test.mjs`:
  flank and emberx fire in live-bot isolation (envelop 0/0/0
  even isolated — see Q52). `npm run verify` see CHANGELOG.
  No human playtest observations exist yet.
- [x] Q52 Envelop is the one eight-shape that fires 0 times even
  in pulse+shape isolation (live-bot 0/0/0, approach 0/0/0,
  hold 1/0/1) — its four-quadrant gate needs an enemy in each
  quadrant beyond the pulse. Measure whether any reachable
  crowd geometry fills all four quadrants (probe quadrant
  occupancy pre-dispatch in isolation under hold / flee /
  approach bots) and fix only a demonstrated cause; do not
  widen or relax the gate blindly (Q51: widening steals from
  live ring shapes). No human playtest observations exist yet.
  **Outcome:** measurement-only — no balance change. Dispatch-time
  probe `scripts/envelop-q52-probe.mjs` (pulse+envelop isolation,
  seeds 1–3, 180 s): quad4 == fires (hold 1/0/1, flee 0/0/0,
  approach 0/0/0); quad3 steps were 16–166/run, outer 220/260
  counterfactuals gave 0 quad4 under flee/approach, no-inner gave
  11–49 (overlap with pulse). In the full loadout dispatch-time
  occupancy caps at 2 quadrants (30/6/0 steps, never 3+) — earlier
  attacks deplete the band before envelop's turn. Relaxing the gate
  to 3 quadrants (`scripts/envelop-q52-paired.mjs`, seeds 1–20)
  lifted isolation fires but left the full loadout byte-identical
  (envelop 0, other fires 3,446, deaths 6, median kills 126), so
  the gate change was reverted. Pin test in
  `tests/isolation.test.mjs`: envelop fires in hold-bot isolation
  (seed 1). `npm run verify` 594/594, 0 skipped. No human
  playtest observations exist yet.
- [x] Q53 Full-loadout dispatch depletion: Q52 showed envelop's
  dispatch-time occupancy caps at 2 quadrants because earlier
  attacks deplete the band before its turn. Measure
  dispatch-time gate occupancy for all eight zero-fire shapes
  (not just envelop) in the full loadout — if every shape caps
  below its gate at dispatch, the cause is shared dispatch
  depletion, not per-shape geometry; only then test one
  dispatch-order change with a paired stealing check. No human
  playtest observations exist yet.
  **Outcome:** not dispatch depletion — band density. Dispatch-time
  probe `scripts/dispatch-depletion-q53-probe.mjs` (seeds 1–20 ×
  180 s, full loadout, flee bot): every shape was called ~71k
  times (~53k resource-passing) yet passes = 0 for all eight,
  max count 1 (envelop max 2 quadrants); the pre-step proxy also
  caps below the gate (0–17 passes per shape over 20 seeds, max
  1–4). Earlier fires do not consume the step — dispatch reaches
  the shapes constantly; the outer band simply holds ≤1 enemy at
  pulseCd>0 (pulse one-shots + ~1 s spawn trickle, as Q49 found).
  So no dispatch-order change was tested, per the conditional.
  Pin test in `tests/isolation.test.mjs`: all eight are reached
  by dispatch ≥500× on seed 1 (reachability only). `npm run
  verify` see CHANGELOG. No human playtest observations exist
  yet.
- [x] Q54 Review fresh evidence: the eight non-polygon rings are
  density-starved in both dispatch-time and pre-step views
  (Q53), and widening/gate relaxations steal from live shapes
  (Q51/Q52). Identify up to three concrete player problems,
  reproduce the strongest one before editing, and fix only a
  measured cause; do not re-attempt a uniform widening or a
  dispatch reorder without new evidence. No human playtest
  observations exist yet.
  **Outcome:** measurement-only — no balance change. Fresh
  `attack-redundancy` (seeds 1–20 × 180 s) showed the two
  rear-facing rings Q48–Q53 had not probed — tail and wake —
  fire only 1× each, worse than every polygon shape. Dispatch-
  time probe `scripts/tail-wake-q54-probe.mjs` (seeds 1–3):
  isolation fires tail 2/4/4, wake 11/10/13, but full-loadout
  pre-step occupancy also caps at ≤1 (passes 0–1, max 1–2),
  so it is rear-band density, not dispatch. Paired MIN 2→1
  (`scripts/tail-wake-q54-paired.mjs`, seeds 1–20) lifted
  tail+wake 2→183 fires but stole ~1:1 from live attacks
  (other 3,444→3,259; pulse 565→528, single 1,155→1,059,
  ring 530→472; deaths 6→10, median kills 126→120) —
  constants reverted. Pin test in `tests/isolation.test.mjs`:
  tail and wake fire in live-bot isolation on seed 1.
  `npm run verify` see CHANGELOG. No human playtest
  observations exist yet.
- [x] Q55 Review fresh evidence outside the ring family: probe
  a non-ring area first (first minute, boon-choice legibility,
  fair damage, or controls), reproduce the strongest concrete
  player problem, and fix only a measured cause. Do not
  re-attempt ring widening, MIN or dispatch-order levers
  without new evidence (Q51–Q54: all steal or are no-ops).
  No human playtest observations exist yet.
  **Outcome:** measurement-only — the first minute is healthy
  with the standard bot; no balance change. Probe
  `scripts/first-minute-q55-probe.mjs` (flee nearest enemy,
  seek brazier below 25% charge, pulse+dash every step, first
  boon offered; seeds 1–20 × 60 s): first boon 11.0–26.0 s
  (median 20.3), every seed reaches wave 3, 0 deaths, pulse
  charge-gated median 0.4% (max 2.6%), at most 6 steps at
  charge 0, 6–10 pulses/run. A flee-only variant with no
  brazier seeking measured charge-gated ~63% with 12/20
  deaths — the missing brazier policy, not the game. Pin
  test in `tests/first-minute.test.mjs`. `npm run verify`
  see CHANGELOG. No human playtest observations exist yet.
- [x] Q56 Review fresh evidence outside the ring family: restart
  integrity and boon-draft distribution. Reproduce the strongest
  concrete player problem (state leaking into the next run, or a
  draft invariant failing) and fix only a measured cause. No human
  playtest observations exist yet.
  **Outcome:** measurement-only — no balance or simulation change.
  Restart probe `scripts/restart-q56-probe.mjs`: after a dirty
  150 s run (wave 5, 98 kills, four boon stacks), `startGame(42)`
  on the same instance matched a fresh `Game(42)` snapshot exactly,
  RNG position included. Draft audit `scripts/boon-draft-q56-probe.mjs`
  (2,000 rolls per pool): 0 dupes, 0 bad sizes, damaging guarantee
  and epic guarantee on every EPIC_EVERY-th draft held — invariants
  already pinned in `tests/game.test.mjs`; the only notable figure
  is bright-pulse/thorn-glow in ~54% of fresh-pool drafts, which is
  the damaging guarantee working as designed. Pin test in
  `tests/restart.test.mjs` (120 s dirty run, snapshot equality).
  `npm run verify` 598/598, 0 skipped. No human playtest
  observations exist yet.
- [x] Q57 Review fresh evidence: fair damage / boss transitions
  (wave 5/10/15 boss spawn, enrage overlap, death-while-boss-alive).
  Reproduce the strongest concrete unfair-death case before editing;
  fix only a measured cause. Do not re-attempt ring levers without
  new evidence (Q51–Q56). No human playtest observations exist yet.
  **Outcome:** measurement-only — no balance or simulation change.
  Forced waves 5/10/15 (`scripts/boss-q57-probe.mjs`, seeds 1–20):
  boss spawn distance never below 196 px (median 467–713), 0
  first-second boss-nearest hurts (`scripts/boss-q57-probe2.mjs`);
  hurt totals on forced 10/15 (110/109) match non-boss controls 9/14
  (113/113), so forced-wave deaths are add density, not boss-specific.
  Enrage+summon same step 0/15 in natural wave-5 play (re-ran
  `scripts/boss-enrage-overlap-probe.mjs`). Lone-boss flee probe
  (`scripts/boss-alone-q57-probe.mjs`) showed corner-pinning was a
  bot artefact; speed math (player 220 vs boss 36–48, enraged ≤72)
  and the new pin test prove a lone boss cannot catch a fleeing
  player in open space. Pin tests in `tests/boss-transitions.test.mjs`:
  spawn ≥ `SPAWN_MIN_PLAYER_DIST` for all three bosses, seeds 1–20,
  centre + corners; `startWave` clears projectiles/javelins and
  queues the right boss; enraged lone boss never contacts a fleeing
  player. `npm run verify` see CHANGELOG. No human playtest
  observations exist yet.
- [x] Q58 Review fresh evidence outside boss transitions and the ring
  family: probe one unmeasured area (controls / focus loss, pause on
  tab switch, keyboard-only restart, accessibility, or persistence of
  damaged/legacy saves), reproduce the strongest concrete problem,
  and fix only a measured cause. Do not re-attempt ring, boss or
  balance levers without new evidence (Q51–Q57). No human playtest
  observations exist yet.
  **Outcome:** persistence — the pure meta/records/daily modules
  already sanitize, but `main.js`'s ad-hoc reads did not. Probe
  `scripts/persistence-q58-probe.mjs` (damaged saves pre-seeded):
  string `"false"` flipped mute/shake/reduced-FX on, HUD showed
  `Best abc` / `Best wave -5`, and game over printed `Best score
  NaN` then stored `null`. Fix in `main.js` only: `cleanFlag`
  (stored booleans only, else default) for settings and
  `storedBest`/`cleanCount` for best/bestWave at all four read
  sites. After: settings fall back to defaults, HUD `Best 0`, final
  stats `Best score 1234` stored as a number. Pin test:
  `tests/persistence.test.mjs` (fresh import, damaged saves).
  `npm run verify` 602/602, 0 skipped. No human playtest
  observations exist yet.
- [x] Q59 Accessibility: first-run settings ignore the OS
  `prefers-reduced-motion` preference — screen shake defaults on
  and Reduced FX off for every new player (noted while probing
  Q58; no `matchMedia` handling exists anywhere). Probe whether a
  reduced-motion preference should seed the first-run defaults
  (stored settings still win once chosen), fix only a measured
  cause, and pin it. Do not re-attempt ring, boss, balance or
  persistence levers without new evidence (Q51–Q58). No human
  playtest observations exist yet.
  **Outcome:** probe `scripts/reduced-motion-q59-probe.mjs`
  (fresh process per scenario): before, `os-reduce` was identical
  to `os-no-preference` (shake On, Effects Full). Fix in
  `src/main.js` only: `prefersReducedMotion()` guards
  `window.matchMedia`; the seeded value (shake off / FX reduced
  under reduce, else shake on / FX full) is both the absent-key
  default and the Q58 damaged-value fallback, so a stored boolean
  still wins once chosen and the seed is never persisted. After:
  `os-reduce` → shake Off / Effects Reduced; `stored-wins` →
  shake On / Effects Full. Pin tests in
  `tests/reduced-motion.test.mjs` (3 scenarios). `npm run verify`
  605/605, 0 skipped. No human playtest observations exist yet.
- [x] Q60 Review fresh evidence: re-read the last audit, recent
  changelog and outstanding bugs; identify up to three concrete
  player problems, reproduce the strongest one before editing,
  and fix only a measured cause. No human playtest observations
  exist yet. Do not re-attempt ring, boss, balance, persistence
  or reduced-motion levers without new evidence (Q51–Q59).
  **Outcome:** persistence, daily rollover. Probe
  `scripts/daily-q60-probe.mjs`: a stored record dated after
  today (clock set back after playing, or a hand-edited future
  date) was clobbered by a run on the earlier date — best
  900/wave 20 became 100/3 and the streak reset. Fix in
  `src/game/daily.js` only: `recordDailyResult` preserves a
  future-dated previous record's date/streak and only improves
  its best. After: date/streak/best preserved (950 still
  improves bestScore). Pin test in `tests/daily.test.mjs`.
  `npm run verify` see CHANGELOG. No human playtest
  observations exist yet.
- [x] Q61 Review fresh evidence: re-read the last audit, recent
  changelog and outstanding bugs; identify up to three concrete
  player problems, reproduce the strongest one before editing,
  and fix only a measured cause. No human playtest observations
  exist yet. Do not re-attempt ring, boss, balance, persistence
  or reduced-motion levers without new evidence (Q51–Q60).
  **Outcome:** dart wind-up telegraph. The dart is the one
  telegraphed enemy with no direction cue — skitter/spitter/brute
  all draw an aim line, the dart drew only a pulsing ring, and
  its burst locks toward the player only when the wind-up
  expires (it tracks until then). Probe `scripts/dart-q61-probe.mjs`
  (isolated dart, attacks off): stationary loses 2 HP, sidestep
  only during the wind-up still loses 1 (tracking), sidestep
  throughout or after lock loses 0 — dodgeable, but only if the
  player knows which way it will go. Render-only fix in
  `src/render.js`: during wind-up, draw a faint aim line along
  the current tracking direction toward the player, length =
  speed × `DART_BURST_FACTOR` × `DART_BURST_TIME` (the burst
  travel distance), ignoring the stale `dartDx/dartDy` from the
  previous burst (coincident fallback keeps that direction, as
  the lock does). No simulation change: probe re-run identical.
  Pin test in `tests/render.test.mjs`. `npm run verify`
  607/607, 0 skipped. No human playtest observations exist yet.
- [x] Q62 Review fresh evidence: re-read the last audit, recent
  changelog and outstanding bugs; identify up to three concrete
  player problems, reproduce the strongest one before editing,
  and fix only a measured cause. No human playtest observations
  exist yet. Do not re-attempt ring, boss, balance, persistence,
  reduced-motion or dart-telegraph levers without new evidence
  (Q51–Q61).
  **Outcome:** seven emitted events were silent. Probe
  `scripts/audio-silent-q62-probe.mjs` (fake WebAudio, fresh
  engine per event): echo/flare/lash/spark/split/steal/trail
  played 0 oscillators while pulse/ring/kill/dash/spit/explode
  sounded — echo/flare/lash/spark were already in
  REPETITIVE_EVENTS but had no `case`, and split/steal/trail
  were in neither set nor switch, so a thief snatching embers,
  a splitter bursting and the second-nova echo all gave no
  audio feedback. Fix in `src/audio.js` only: one distinct tone
  per event, and split/steal/trail added to REPETITIVE_EVENTS
  so the Q28 burst limit applies. Probe re-run: 0 silent of 14.
  Pin tests in `tests/audio.test.mjs` (distinct frequencies,
  mute, throttle). `npm run verify` 609/609, 0 skipped. No
  human playtest observations exist yet.
- [x] Q63 Review fresh evidence (charge ledger): re-read the Q50
  audit and recent iterations; the fresh lead was the Q18/Q04
  charge accounting, not any barred lever. Probe
  `scripts/spark-ledger-q63-probe.mjs`: spark's cost is the only
  variable one (Arc Web 4 vs base 6), but `ATTACK_TRACKING`
  carries the fixed 6, so with Arc Web the ledger, the Q04 tally
  and the HUD "Last −6 Spark" overstated every fire by 2
  (debited ~4.04 incl. drain, recorded 6). Fix in
  `src/game/game.js` only: `emit()` honours a caller-supplied
  actual `cost` (defaulting to the table value) for both the tally
  and `recordChargeLoss`, and `doSpark()` passes its debited cost.
  Probe re-run: 6/6 and 4/4. Pin test in
  `tests/stormkeeper.test.mjs`. `npm run verify` see CHANGELOG.
  No human playtest observations exist yet.
- [x] Q64 Review fresh evidence: re-read the last audit, recent
  changelog and outstanding bugs; identify up to three concrete
  player problems, reproduce the strongest one before editing,
  and fix only a measured cause. No human playtest observations
  exist yet. Do not re-attempt ring, boss, balance, persistence,
  reduced-motion, dart-telegraph, silent-audio-cue or
  spark-ledger levers without new evidence (Q51–Q63).
  **Outcome:** flash-feedback gap. Every attack except four had a
  post-darkness flash outline in `render.js`; flare, spark, lash
  and reprisal fires gave audio (Q62) and knockback only, so a
  non-kill hit was invisible under the darkness overlay. Probe
  `scripts/q64-flash-gap-probe.mjs` (isolated loadouts): all
  four fired with `*Flash` undefined, pulse control 0.22. Fix:
  sim records `flareFlash`+aim, `sparkFlash`+trail waypoints,
  `lashFlash`+hit points and `reprisalFlash` (all decaying in
  `update()`, durations in `constants.js`); render draws the
  cone, chain polyline, hit rings and burst ring post-darkness,
  all listed in `FLASH_FIELDS`. Echo already reuses `pulseFlash`.
  Pin tests in `tests/attack-flash.test.mjs` (fire, geometry,
  decay, drawing). `npm run verify` 612/612, 0 skipped.
  No human playtest observations exist yet.
- [x] Q65 Review fresh evidence: re-read the last audit, recent
  changelog and outstanding bugs; identify up to three concrete
  player problems, reproduce the strongest one before editing,
  and fix only a measured cause. No human playtest observations
  exist yet. Do not re-attempt ring, boss, balance, persistence,
  reduced-motion, dart-telegraph, silent-audio-cue,
  spark-ledger or attack-flash levers without new evidence
  (Q51–Q64).
  **Outcome:** evolution was silent — the Q62 probe sampled only
  14 of 65 event types and missed `evolution`, emitted on the 3rd
  stack of Bright Pulse / Thorn Glow / Echo Pulse. Exhaustive
  audit `scripts/q65-audio-audit-probe.mjs` (every `this.emit()`
  type plus `achievement`/`hearth`/`lowcharge`): 1/65 silent
  before (evolution: 0 oscillators), 0/65 after. Fix in
  `src/audio.js` only: bright rising arpeggio 587/740/880, in
  neither REPETITIVE nor CRITICAL set, so every evolution sounds
  like `boon` does and mute still silences it. Pin test in
  `tests/audio.test.mjs`. `npm run verify` 613/613, 0 skipped.
  No human playtest observations exist yet.
- [x] Q66 Review fresh evidence: re-read the last audit, recent
  changelog and outstanding bugs; identify up to three concrete
  player problems, reproduce the strongest one before editing,
  and fix only a measured cause. No human playtest observations
  exist yet. Do not re-attempt ring, boss, balance, persistence,
  reduced-motion, dart-telegraph, silent-audio-cue,
  spark-ledger, attack-flash or evolution-cue levers without new
  evidence (Q51-Q65).
  **Outcome:** pause-detail dash total ignored Swift Dash.
  `renderPauseDetail()` printed the base `DASH_COOLDOWN` (2.6s)
  as the "of" total, while `derivedStats().dashCd` actually
  falls to 1.69/1.10/0.80s at 1/2/4 stacks (pulse has no such
  modifier, so only dash was wrong). Probe
  `scripts/q66-dash-pause-probe.mjs` (DOM-stubbed `main.js`,
  synthetic P + keyup): before, every stack level showed
  "Dash 1.0s of 2.6s"; after, 1.7/1.1/0.8s. Fix in
  `src/main.js` only: use `game.derivedStats().dashCd` for the
  total and drop the now-unused `DASH_COOLDOWN` import. Pin test
  in `tests/main.test.mjs`. `npm run verify` 614/614, 0 skipped.
  No human playtest observations exist yet.
- [x] Q67 Review fresh evidence: re-read the last audit, recent
  changelog and outstanding bugs; identify up to three concrete
  player problems, reproduce the strongest one before editing,
  and fix only a measured cause. No human playtest observations
  exist yet. Do not re-attempt ring, boss, balance, persistence,
  reduced-motion, dart-telegraph, silent-audio-cue,
  spark-ledger, attack-flash, evolution-cue or pause-dash-total
  levers without new evidence (Q51-Q66).
  **Outcome:** three flash outlines understated stacked range.
  The simulation hits sunfall/farfall/scour at derived radii
  (`derivedStats().sunfallRadius`/`farfallRadius`/`scourRange`,
  +15/+15/+20 per Sunshower/Sunfarfall/Sunscour stack), but
  `src/render.js` drew the base `SUNFALL_RADIUS` 70,
  `FARFALL_RADIUS` 65 and `SCOUR_RANGE` 220 — every other
  flash already used its derived value. Probe
  `scripts/q67-derived-flash-probe.mjs` (2/2/1 stacks):
  derived 100/95/240, before drawn 70/65/220, after drawn
  100/95/240. Render-only fix in `src/render.js`; pin test in
  `tests/render.test.mjs`. `npm run verify` 615/615, 0 skipped.
  No human playtest observations exist yet.
- [x] Q68 Review fresh evidence: re-read the last audit, recent
  changelog and outstanding bugs; identify up to three concrete
  player problems, reproduce the strongest one before editing,
  and fix only a measured cause. No human playtest observations
  exist yet. Do not re-attempt ring, boss, balance, persistence,
  reduced-motion, dart-telegraph, silent-audio-cue,
  spark-ledger, attack-flash, evolution-cue, pause-dash-total
  or derived-flash-radius levers without new evidence
  (Q51-Q67).
  **Outcome:** the skitter wind-up aim line ran the 130px
  `SKITTER_LUNGE_RANGE` *trigger* distance, not the lunge travel
  distance (`speed x SKITTER_LUNGE_FACTOR x SKITTER_LUNGE_TIME`):
  probe `scripts/q68-skitter-aim-probe.mjs` drew 130.00px at both
  speed 118 (travel 107.38px, overstated by 22.6px) and Swift-elite
  speed 159.3 (travel 144.96px, understated by 15px). Brute's line
  (60 vs 59.5px charge travel) and the dart's Q61 line already
  used locked-phase travel. Render-only fix in `src/render.js`:
  aim line now runs `(e.speed ?? 0) * SKITTER_LUNGE_FACTOR *
  SKITTER_LUNGE_TIME`, guarded like the dart's; pin test in
  `tests/render.test.mjs`. `npm run verify` 615/615, 0 skipped.
  No human playtest observations exist yet.
- [x] Q69 Review fresh evidence: re-read the last audit, recent
  changelog and outstanding bugs; identify up to three concrete
  player problems, reproduce the strongest one before editing,
  and fix only a measured cause. No human playtest observations
  exist yet. Do not re-attempt ring, boss, balance, persistence,
  reduced-motion, dart-telegraph, silent-audio-cue,
  spark-ledger, attack-flash, evolution-cue, pause-dash-total,
  derived-flash-radius or skitter-aim-line levers without new
  evidence (Q51-Q68).
  **Outcome:** brute wind-up aim line used the trigger range, not
  charge travel (the neighboring case Q68 dismissed at base
  speed only: 60px vs 59.5px). Probe
  `scripts/q69-brute-aim-probe.mjs`: before, flat 60.00px at
  every speed while real travel `speed x 3.5 x 0.5` spans
  53.55–88.36px (Swift elite 1.1x understated by 28.36px).
  Render-only fix in `src/render.js`: line now runs
  `(e.speed ?? 0) * BRUTE_CHARGE_FACTOR * BRUTE_CHARGE_TIME`,
  guarded like the dart/skitter lines; pin test in
  `tests/render.test.mjs` (base + Swift). `npm run verify`
  615/615, 0 skipped. No human playtest observations exist yet.
- [ ] Q70 Review fresh evidence: re-read the last audit, recent
  changelog and outstanding bugs; identify up to three concrete
  player problems, reproduce the strongest one before editing,
  and fix only a measured cause. No human playtest observations
  exist yet. Do not re-attempt ring, boss, balance, persistence,
  reduced-motion, dart-telegraph, silent-audio-cue,
  spark-ledger, attack-flash, evolution-cue, pause-dash-total,
  derived-flash-radius, skitter-aim-line or brute-aim-line
  levers without new evidence (Q51-Q69).
