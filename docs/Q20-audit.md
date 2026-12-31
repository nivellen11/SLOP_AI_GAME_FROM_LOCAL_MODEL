# Q20 whole-loop audit — 2026-12-31 (second checkpoint; compares Q10)

Scope: menu → play → boon → game over / restart, plus the brazier-camping
measurement that landed with this audit. Measurement-only: no balance,
simulation, rendering, or UI change. Q10's baseline is the comparator.

## Loop coverage (headless + browser, all in `npm run verify`)

- `tests/game.test.mjs`: wave clear → boon offer → choosing a boon
  starts the next wave; game over at zero HP; 180-second multi-seed
  smoke runs end in `playing` or `gameover`, never stuck; invariant
  fuzz across menu/playing/paused/boon/gameover states.
- `tests/browser.test.mjs` (Chrome present, 0 skipped in verify):
  menu → play → pulse/dash → pause/resume with no page errors;
  Q01 HUD fit, Q02 pause detail, Q03 resize/fullscreen/pointer
  mapping at 1280×720, 1366×768 and 1920×1080. No browser errors
  observed; no rendering changed this iteration, so no new
  screenshots — this is automated measurement, not visual review.
- `tests/brazier-camping.test.mjs` (Q20): 4/4 — 1 s inside a brazier
  refuels `BRAZIER_REGEN − LANTERN_DRAIN_PER_SEC` (27.6/s, plus one
  clamped drain step from 0); 0 → full in 218 steps (~3.62 s) and
  never above `LANTERN_MAX`; just outside the ring charge only
  drains; contact inside a brazier still hurts (no safety bubble).

## Brazier camping (scripts/brazier-camping-comparison.mjs)

Seeds 1–20 × 180 s @ 60 Hz, same boon policy and pulse+dash every
step; only movement differs.

| route | deaths | median wave | median kills | median <25% | median in brazier | median travel | median hurts |
|---|---|---|---|---|---|---|---|
| stationary | 20/20 | 1 | 5 | 15.2 s | 0 s | 532 px | 6 |
| corner-camp | 3/20 | 6 | 127 | 0 s | 167.6 s | 44,642 px | 0 |
| mobile (smoke bot) | 7/20 | 6 | 127 | 53.6 s | 56.0 s | 26,891 px | 5 |

Paired waves vs mobile: stationary 0W/0T/20L; corner-camp 7W/7T/6L.
Corner-camping survives better purely by never running low — it
dashes constantly (44,642 px) and enemies spawn on arena edges with
a minimum player distance, so the corner is not a spawn-distance
artifact. It does not dominate on progression (kills/wave tied),
and sitting still at a brazier dies 20/20, so refill exposure is
real. Decision: no tuning of `BRAZIER_REGEN`; the Q19 escape window
(0 → full in ~3.62 s, dash free at 0) is preserved.

## Light economy / dispatch baseline

`node scripts/attack-redundancy.mjs` (seeds 1–20 × 180 s @ 60 Hz,
same bot, dash, boon policy and no-unlock pool) — identical to the
Q10/Q04 baseline (pulse 622/700/8,708; cluster 659/1,005/3,802;
single 1,234/809/8,728; other 600/989/3,600; ring 572/1,233/4,004;
deaths 7, median kills 127, wave 6, low-charge 53.6 s). The
regenerated `docs/Q04-baseline.json` only churned line endings and
was restored from HEAD, not kept.

## Build choices

No build-choice change. Q13–Q17 synergies (Guardian, Pyromancer,
Shadow Walker, Stormkeeper, Ember Reaper) remain as shipped; Q18
charge-loss attribution and Q19 escape guarantees are unchanged.

## Top remaining risk

Unchanged from Q10 and still open: the between-pulse chain starves
late entries (ring conversion 0.0127, 61,456 overlap steps), and
the mobile bot still spends a median 53.6 s below 25% charge — but
Q20 shows the pressure is not relieved by camping, so the lever is
ember routes (Q21) and enemy readability (Q22–Q25), not refill
rates. No browser errors observed.

## Limitations

No human playtest; bot routes are proxies for human camping.
Browser evidence is automated measurement, not visual review. No
rendering changed, so no new screenshots.
