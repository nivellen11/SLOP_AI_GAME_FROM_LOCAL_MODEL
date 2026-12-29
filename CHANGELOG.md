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
