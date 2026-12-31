# Q30 whole-loop audit — 2026-12-31 (final checkpoint; compares Q10/Q20)

Scope: menu → play → boon → game over / restart, plus the Q29 top
issue (stormkeeper underperforms at equal spend). One balance change
(Arc Web hop targeting), one retained probe and one retained
comparison script.

## The fix (replay of the Q29 case)

Q29 (seeds 1–20 × 180 s, flee/brazier bot): stormkeeper 14/20 deaths,
median wave 6, median kills 111 — weakest of the five builds
(guardian 4/20 deaths, 133 kills). Diagnostic
(`scripts/stormkeeper-q30-probe.mjs`, spark-only, Arc Web ×2):
median hop distance 33.9 px, only 25.1% of hops reached the 60 px
`SPARK_SPACED_MIN` full-damage threshold, because hops targeted the
*nearest* enemy and enemies bunch around a fleeing player.
Fix: with Arc Web, Chain Spark hops jump to the *farthest* unhit
enemy in range (deterministic, first-scanned tie-break; primary
stays nearest). No other build, attack, cost or cooldown changes.

Probe after: median hop 76.0 px, 70.9% of hops ≥ 60 px
(full-damage hops 194 → 414). Full comparison
(`scripts/stormkeeper-q30-comparison.mjs`, Q29 bot/grants):

| build | deaths | median wave | median kills | median <25% | total hurts |
|---|---|---|---|---|---|
| control (ember-magnet ×2) | 9/20 | 6 | 116 | 45.9 s | 70 |
| stormkeeper before | 14/20 | 6 | 111 | 49.5 s | 87 |
| stormkeeper after | 12/20 | 6 | 126 | 50.1 s | 80 |

Paired vs control after: kills 11 better / 9 worse, waves 7/5/8,
hurts 4 better / 4 ties / 12 worse. Improvement on every aggregate
vs its own baseline, but stormkeeper still loses paired hurts —
the spacing bonus now fires, yet extra chain hops cost charge
(spark 6 per fire) and the flee bot does not exploit spacing
deliberately. `attack-redundancy` (no-unlock pool, no Arc Web)
aggregates identical to the Q25 after-run (pulse 592/657/8,288;
ring 536/1,139/3,752; deaths 10, median kills 126, wave 6,
low-charge 48.0 s); regenerated baseline file restored, not kept.

## Loop coverage (headless + browser, all in `npm run verify`)

- `npm run verify`: 573/573, 0 skipped (browser suite ran).
  `tests/game.test.mjs` covers wave clear → boon → game over and
  the 180 s smoke gate; invariant fuzz across all states.
- `tests/browser.test.mjs` (Chrome present): menu → play →
  pulse/dash → pause/resume, HUD/pause/resize/fullscreen/pointer
  mapping at 1280×720, 1366×768 and 1920×1080, no page errors.
  No rendering or UI changed this iteration, so no new
  screenshots — automated measurement only, not visual review.
- `tests/stormkeeper.test.mjs`: 6/6, including farthest-hop
  targeting with and without Arc Web; the L-058 Chain Spark test
  in `tests/game.test.mjs` updated for the new hop order.

## Comparison with Q10 / Q20

- Q10 baseline: deaths 7/20, median kills 127, wave 6, low-charge
  53.6 s (default bot, no-unlock pool). Q20 re-audit: identical
  aggregates, brazier camping tied on progression.
- Q30: default-pool aggregates unchanged (see above, 48.0 s
  low-charge reflects the post-Q24 fuse / post-Q21 ember value
  drift, not this change). Build balance moved: stormkeeper's
  Q29 deficit narrowed (deaths −2, median kills +15) without
  touching guardian/pyromancer/shadow-walker/ember-reaper.
- HUD, light-economy attribution (Q18), escape guarantees (Q19),
  danger hierarchy (Q26–Q28) all unchanged and re-verified by
  the full suite.

## Unresolved risks / human checks still needed

1. Stormkeeper still loses paired hurts vs ember-magnet control
   (12/20 worse) — strongest remaining lead (carried into Q31).
2. All 15 Q29 long runs (seeds 1/7/42, up to 900 s) died; best
   476.8 s. No evidence yet that any build survives 15 minutes
   at equal spend — a long-run ceiling, not yet diagnosed.
3. No human playtest observations exist; every Q29–Q30 number is
   automation with a flee/brazier bot that prefers bright-pulse /
   thorn-glow, so dominant-pick data reflects bot preference.
   A human should check: first-minute brazier legibility,
   whether farthest-hop arcs read as spacing reward, and
   whether the stormkeeper fix feels distinct in play.
4. Farthest-hop targeting can jump over a shielded/clustered
   enemy toward a distant one; no evidence it is unfair, but it
   is the newest targeting change and worth a human look.
