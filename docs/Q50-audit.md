# Q50 whole-loop audit — 2026-12-31 (Q50 checkpoint; compares Q40)

Scope: menu → play → boon → game over / restart, plus fresh
default-pool and equal-spend build measurements. Measurement-only:
no balance, simulation, rendering, or UI change. Q40 is the
comparator; Q41–Q49 are the interval under audit.

## Default pool — `scripts/attack-redundancy.mjs`

Seeds 1–20 × 180 s @ 60 Hz, smoke-bot policy, default bonuses.
Fresh run (authoritative for this audit); regenerated
`docs/Q04-baseline.json` restored from HEAD, not kept.

| family | fires | opportunities | hits | conversion |
|---|---|---|---|---|
| pulse | 565 | 548 | 627 | 1.031 |
| cluster | 598 | 2,984 | 930 | 0.2004 |
| single | 1,155 | 2,980 | 760 | 0.3876 |
| other | 596 | 1,042 | 1,021 | 0.572 |
| ring | 532 | 41,011 | 1,139 | 0.013 |

Summary: deaths 6/20, median wave 6, median kills 126,
median <25% charge 51.4 s. Byte-identical to the fresh Q48 run
(ring 532 / 41,011, deaths 6, kills 126, wave 6, low-charge
51.4 s), as expected: Q48/Q49 were measurement-only and no
simulation change landed after Q47. Against Q40's fresh run
(pulse 612/571/674, ring 578/42,943/1,244, deaths 5, kills 128,
low-charge 48.5 s) the Q42–Q47 polygon widening moved the full
loadout only chaotically — ring fires down 578→532, not up —
consistent with Q48/Q49: in the full loadout, crowd thinning
keeps outer-band density at ≤1, so widening individual shapes
steals contested windows instead of creating fires. Pulse
conversion >1 is the same pre-existing epoch-sampling caveat
recorded at Q40, not a defect.

## Build choices — `scripts/audit-q50.mjs`

Short only: seeds 1–20 × 180 s @ 60 Hz, Q29 equal-spend grants,
same flee/brazier bot and organic pick preference as Q40.

| build | deaths | median wave | median kills | median first boon | median <25% | total hurts | total embers |
|---|---|---|---|---|---|---|---|
| guardian | 0/20 | 6 | 132 | 21.2 s | 52.4 s | 26 | 617 |
| pyromancer | 1/20 | 7 | 127 | 21.0 s | 46.3 s | 36 | 749 |
| shadowWalker | 4/20 | 7 | 130 | 21.3 s | 54.9 s | 50 | 686 |
| stormkeeper | 2/20 | 7 | 131 | 20.6 s | 51.1 s | 34 | 672 |
| emberReaper | 3/20 | 7 | 128 | 20.4 s | 46.8 s | 36 | 991 |

Versus Q40 short: every median wave/kills and first boon
(~20.4–21.3 s) is unchanged; low-charge time is unchanged
(46.3–54.9 s). Deaths shuffled within noise (guardian 0/20
again, pyromancer 0→1, shadowWalker 3→4, stormkeeper 4→2 —
the Q29–Q31 stormkeeper deficit stays closed). Total hurts
rose for guardian (19→26), pyromancer (26→36) and shadowWalker
(43→50) and fell for stormkeeper (53→34); with kills/waves
flat this is bot-path chaos from the Q42–Q47 geometry changes,
not a measured regression — no single build's paired record
supports a balance change. Dominant organic picks remain
bright-pulse/thorn-glow (53–65 per build), which reflects the
bot's forced preference, not player choice. ShadowWalker is
now the weakest build on deaths/hurts, but Q15 already showed
its low-charge speed bonus is masked by constant dashing in
this bot; that is a bot-shape caveat, not new evidence.

## Loop coverage (headless + browser, all in `npm run verify`)

- `npm run verify`: 592/592 pass, 0 fail, 0 skipped, 0 cancelled.
  Browser suite ran (Chrome present): menu → play → pulse/dash →
  pause/resume; boon → natural game over → restart; keyboard
  start and boon picks; Q01 HUD fit, Q02 pause detail, Q18
  charge-loss cause, Q03 resize / fullscreen exit / boss banner /
  longest boon cards, Q37 low-charge guide — all at 1280×720,
  1366×768 and 1920×1080 where applicable, 0 page errors.
- No rendering or UI changed this iteration, so no new
  screenshots — automated measurement only, not visual review.

## Top remaining risks

1. **Eight non-polygon ring shapes still fire 0 times in the
   full loadout** (Q48/Q49; ring conversion 0.013 in this
   audit). Q42–Q47 fixed the polygon family shape-by-shape,
   but the same crowd-thinning mechanism leaves cross,
   backdraft, flank, emberx, envelop, pincer, diamond and
   broadside dead in real play — only isolation proves their
   gates work. Strongest lead → Q51: paired-test one uniform
   lever for the eight before any balance change.
2. **No human playtest observations exist.** Every build,
   dominant-pick and first-minute number is bot-shaped
   (forced bright-pulse/thorn-glow preference, flee/brazier
   policy). First-minute feel, low-charge guide feel and
   build-choice legibility still need a human check.
3. **Long-run ceiling still unmeasured since Q41** (15/15
   deaths, median 309.1 s, judged a brazier-chase bot
   artefact). Q42–Q47 touched only ring geometry, which Q48
   showed does not move full-loadout aggregates, so no new
   long-run claim is made here either.

## Limitations

Automation only; browser evidence is automated measurement,
not visual review. No 900 s long runs were re-run in this
audit — that is risk 3, not a finding hidden here. Per-shape
ring detail lives only in the regenerated baseline file,
which was restored from HEAD per precedent, so this audit
cites the family aggregate plus the Q48/Q49 per-shape probes.
