# Q40 whole-loop audit — 2026-12-31 (fourth checkpoint; compares Q10/Q20/Q30)

Scope: menu → play → boon → game over / restart, plus fresh
default-pool and equal-spend build measurements. Measurement-only:
no balance, simulation, rendering, or UI change. Q30 is the
comparator; Q29/Q33 long-run results are the ceiling baseline.

## Default pool — `scripts/attack-redundancy.mjs`

Seeds 1–20 × 180 s @ 60 Hz, smoke-bot policy, default bonuses.
Fresh run (authoritative for this audit):

| family | fires | opportunities | hits | conversion | overlap steps |
|---|---|---|---|---|---|
| pulse | 612 | 571 | 674 | 1.0718 | 0 |
| cluster | 664 | 3,185 | 962 | 0.2085 | 44,657 |
| single | 1,254 | 3,025 | 828 | 0.4145 | 34,664 |
| other | 583 | 1,054 | 954 | 0.5531 | 0 |
| ring | 578 | 42,943 | 1,244 | 0.0135 | 62,336 |

Summary: deaths 5/20, median wave 6, median kills 128,
median <25% charge 48.5 s. Regenerated baseline file restored
from HEAD, not kept (as in Q20/Q25/Q30).

Comparison note: the HEAD `docs/Q04-baseline.json` (last
regenerated at Q04) gives deaths 8, kills 127, wave 6,
low-charge 53.3 s; pulse 616/571/700; ring 603/44,432/1,272.
The Q30 audit text quoted different figures (pulse 592/657/8,288;
ring 536/1,139/3,752; deaths 10, kills 126, low-charge 48.0 s)
that match neither the baseline file nor a fresh run — those
numbers are not reproducible and should not be used as a
comparator. The drift from the Q04 file is small and in the
direction expected from Q32 (Vampiric gate), Q38 (rotation)
and Q39 (octagon range). Pulse conversion >1 (612 fires vs
571 opportunity epochs) is a pre-existing sampling caveat in
the probe, not a game defect: epochs are counted on
cooldown-ready transitions, so a fire can be missed when the
previous sample was already ready.

## Build choices — `scripts/audit-q40.mjs`

Short only: seeds 1–20 × 180 s @ 60 Hz, Q29 equal-spend grants,
same flee/brazier bot and organic pick preference.

| build | deaths | median wave | median kills | median first boon | median <25% | total hurts |
|---|---|---|---|---|---|---|
| guardian | 0/20 | 6 | 130 | 21.8 s | 48.4 s | 19 |
| pyromancer | 0/20 | 7 | 128 | 21.0 s | 46.9 s | 26 |
| shadowWalker | 3/20 | 7 | 130 | 21.0 s | 56.7 s | 43 |
| stormkeeper | 4/20 | 7 | 132 | 20.0 s | 52.3 s | 53 |
| emberReaper | 3/20 | 6 | 127 | 20.9 s | 46.9 s | 36 |

Versus Q29 short (guardian 4/20 deaths, 129 kills; stormkeeper
14/20, 111 kills), every build now survives the short run far
better — stormkeeper's Q29–Q31 deficit is closed at this
duration. Dominant organic picks remain bright-pulse/thorn-glow
(47–59 each per build), which reflects the bot's forced
preference, not player choice. Low-charge time is unchanged
(~47–57 s), first boon ~20–22 s in every build.

## Loop coverage (headless + browser, all in `npm run verify`)

- `npm run verify`: 583/583 pass, 0 fail, 0 skipped. Chrome
  present, so the browser suite ran (8 browser tests ok):
  menu → play → pulse/dash → pause/resume; boon → natural
  game over → restart; keyboard start and boon picks; Q01 HUD
  fit, Q02 pause detail, Q18 charge-loss cause, Q03 resize /
  fullscreen exit / boss banner / longest boon cards, Q37
  low-charge guide — all at 1280×720, 1366×768 and
  1920×1080 where applicable, 0 page errors.
- No rendering or UI changed this iteration, so no new
  screenshots — automated measurement only, not visual review.

## Top remaining risks

1. **Long-run ceiling unmeasured since Q32.** Last long evidence
   (Q29/Q33, ≤900 s, seeds 1/7/42): all 15 runs died, median
   305.4 s baseline / 372.8 s sustain-organic. Q31/Q38/Q39
   changed combat since then; whether any build now survives
   15 minutes at equal spend is unknown. Strongest lead → Q41.
2. **Hex remains the weakest family shape** (0–2 fires per seed
   in the Q39 probe, after rotation and the octagon fix) —
   same starvation class as octagon, smaller effect.
3. **No human playtest observations exist.** Every build-choice
   and dominant-pick number is bot-shaped (forced
   bright-pulse/thorn-glow preference); first-minute feel,
   farthest-hop readability and low-charge guide feel still
   need a human check.

## Limitations

Automation only; browser evidence is automated measurement, not
visual review. Long runs (900 s) were not re-run in this
audit — that is the Q41 task, not a finding hidden here.
