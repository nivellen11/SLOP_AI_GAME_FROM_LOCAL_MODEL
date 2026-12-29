# Changelog — Emberlight

Append-only history. Newest entries at the bottom.

## Iteration 0 — Initialization — 2026-12-29
- **Selected improvement:** Establish the project, a minimal playable game,
  and the autonomous Ralph Loop infrastructure.
- **Reason:** Empty workspace; no game, docs, runner, or verification existed.
- **Changes implemented:**
  - Game concept **Emberlight**: top-down lantern-keeper roguelite where
    lantern charge drains and must be refuelled at braziers/embers.
  - Pure seeded simulation (`src/game/`), Canvas 2D rendering with a
    darkness/light-hole overlay, DOM HUD/overlays, synthesized WebAudio SFX.
  - Waves with 5 enemy types, boss every 5 waves, 8 stackable boons.
  - Tests: 13 unit/smoke tests; `npm run verify` (syntax + tests).
  - Documentation: `AGENTS.md`, `GAME_DESIGN.md`, `ARCHITECTURE.md`,
    `PROGRESS.md`, `README.md`, `RALPH_PROMPT.md`; `opencode.json` permissions.
  - `ralph.ps1` runner (PowerShell 5.1 compatible).
- **Files affected:** All initial files (see `git log`).
- **Tests executed:** `npm run verify`; local HTTP serve + fetch of
  `index.html`, `src/main.js`, `src/game/game.js`.
- **Verification results:** 13/13 tests pass. During baseline testing the
  suite caught and fixed two real bugs (boon rolls returning objects instead
  of IDs; knockback pushing the player outside the arena). No browser
  available, so no visual/screenshot verification was performed or claimed.
- **Remaining limitations:** No Playwright/browser verification; balance
  unvalidated by human play; mouse aim unused.
- **Git commit:** Initial baseline commit on `main`, then branch `ralph`.

## Iteration 1 — Dash strikes enemies — 2026-12-29
- **Selected improvement:** Dashing through an enemy now strikes it
  (1 damage + knockback, once per dash), giving dash a combat use instead
  of only escaping.
- **Reason:** A headless probe with a competent bot (6 seeds, 600 simulated
  seconds each) showed pacing is pulse-cooldown-bound — the bot pulsed on
  essentially every cooldown — and dash never damaged anything, so the
  dash decision was always purely retreat. A strike makes dashing into a
  cluster a real choice against pulsing or retreating, using existing
  damage/knockback systems.
- **Changes implemented:**
  - `DASH_DAMAGE` (1) and `DASH_KNOCKBACK` (30) tuning constants.
  - Per-dash hit tracking (`player.dashId`, `enemy.dashHitId`) so a dash
    strikes each enemy at most once, however long they overlap; knockback
    scales with the existing Heavy Lantern multiplier. Dash invulnerability
    already shields the player from the struck enemy's contact hit.
  - Three new tests: strike once per dash (incl. knockback direction),
    no strike on enemies behind the dash, second dash strikes again and
    can kill. Menu control hint and design docs updated.
- **Files affected:** `src/game/constants.js`, `src/game/game.js`,
  `tests/game.test.mjs`, `index.html`, `GAME_DESIGN.md`, `PROGRESS.md`,
  `CHANGELOG.md`.
- **Tests executed:** `npm test` (16/16) and full `npm run verify`
  (syntax check + 16 tests incl. the 180-second headless smoke test).
- **Verification results:** Pass. The probe bot's results were unchanged
  for 4/6 seeds — it only dashes in retreat, so the strike requires
  dashing into enemies by design; seed 3, which died on wave 5 before,
  cleared it after the change. No browser is available, so no visual
  verification was performed or claimed.
- **Remaining limitations:** No browser/screenshot verification; dash-strike
  damage is unvalidated by human feel and may need tuning (see PROGRESS.md
  opportunity 7). The pre-existing uncommitted fix to `ralph.ps1` was
  left untouched and uncommitted.
