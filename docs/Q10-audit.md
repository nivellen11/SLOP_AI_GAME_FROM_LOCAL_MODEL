# Q10 whole-loop audit — 2026-12-31 (baseline for Q20/Q30)

Scope: menu → play → boon → game over / restart, plus the dispatch
refactor that landed with this audit. Pure refactor: no balance,
rendering, or UI change.

## Loop coverage (headless + browser, all in `npm run verify`)

- `tests/game.test.mjs`: wave clear → boon offer → choosing a boon
  starts the next wave; game over at zero HP; 180-second multi-seed
  smoke runs end in `playing` or `gameover`, never stuck; invariant
  fuzz across menu/playing/paused/boon/gameover states.
- `tests/browser.test.mjs` (Chrome present, 0 skipped in verify):
  menu → play → pulse/dash → pause/resume with no page errors;
  Q01 HUD fit, Q02 pause detail, Q03 resize/fullscreen/pointer
  mapping at 1280×720, 1366×768 and 1920×1080.
- `tests/priority.test.mjs` (Q09): 10/10 — pulse > flare > lash >
  sunfall, charge/cooldown fallthrough, lethal-bloom stop-the-step,
  spark > lance, tether co-fire exception.

## Light economy / dispatch baseline

`node scripts/attack-redundancy.mjs` (seeds 1–20 × 180 s @ 60 Hz,
same bot, dash, boon policy and no-unlock pool), before (HEAD
`5d3602d`) and after the Q10 refactor — byte-identical tallies:

| family | fires | hits | charge | conversion |
|---|---|---|---|---|
| pulse | 622 | 700 | 8,708 | 1.0817 |
| cluster | 659 | 1,005 | 3,802 | 0.2038 |
| single | 1,234 | 809 | 8,728 | 0.3956 |
| other | 600 | 989 | 3,600 | 0.5450 |
| ring | 572 | 1,233 | 4,004 | 0.0127 |

Deaths 7/20, median kills 127, median wave 6, median time below
25% charge 53.6 s — unchanged from the Q04/Q08 baseline.

## Build choices

Boon draft is the Q08 single `sunpolygon` offer for polygon rings;
pause detail groups held boons by purpose (Q02). No build-choice
change in this iteration.

## Top remaining risk

The 37-entry between-pulse chain still starves late entries:
ring conversion 0.0127 with 61,456 overlap steps — earlier dispatch
wins most epochs, so late shapes rarely fire. Q10 makes the order
explicit and short-circuited; whether the order itself should
change is a Q13–Q17 build question, not a refactor. Second risk:
53.6 s median below 25% charge suggests refuel pressure stays
high; Q18–Q21 own that. No browser errors observed.

## Limitations

No human playtest. Browser evidence is automated measurement, not
visual review. No rendering changed, so no new screenshots.
