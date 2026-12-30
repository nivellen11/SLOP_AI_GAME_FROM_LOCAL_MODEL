# AGENTS.md — Emberlight autonomous development manual

## Project overview
Emberlight is a dependency-free browser game (HTML5 Canvas 2D): a top-down
lantern-keeper roguelite where lantern charge is a draining resource, braziers
refuel it, and boons are chosen between waves. Full design: `GAME_DESIGN.md`.
Architecture: `ARCHITECTURE.md`. Current state: `PROGRESS.md`. History:
`CHANGELOG.md`.

## Technology stack
- Node.js ≥ 20 (tests, syntax checks, verification only)
- Browser ES modules, Canvas 2D — **no build step, no runtime dependencies**
- Python 3 (only to serve the game on loopback during manual play)
- Git (local only; never push)

## Directory structure
See `ARCHITECTURE.md`. Simulation lives in `src/game/` (pure, DOM-free);
presentation in `src/main.js`, `src/render.js`, `src/audio.js`, `src/input.js`;
tests in `tests/`; verification in `scripts/`.

## Coding conventions
- ES modules, 2-space indent, single quotes, semicolons.
- All tuning numbers go in `src/game/constants.js` — do not scatter magic
  numbers in game logic.
- Game logic must not touch `document`, `window`, or `localStorage`.
  UI/audio concerns stay in `src/main.js` / `src/audio.js`.
- Deterministic behaviour: use the seeded RNG (`src/game/rng.js`), never
  `Math.random()` inside `src/game/` (render shake may use it).
- Keep functions small; prefer extending existing modules over new files.
  A new file needs a reason recorded in `CHANGELOG.md`.

## Development commands
```powershell
npm test          # unit + headless smoke tests
npm run check     # syntax-check all JS modules
npm run verify    # syntax check + full tests (the acceptance gate)
npm start         # serve on http://127.0.0.1:8000 (loopback only)
```

## Definition of Done
An iteration is done only when:
1. `npm run verify` passes.
2. The game still boots and is playable (menu → play → boon → game over path
   exercised at least by the headless smoke test).
3. `PROGRESS.md` and `CHANGELOG.md` are updated.
4. Changes are committed on the `ralph` branch with a descriptive message,
   and the working tree is clean.

## Game design principles
1. Light is weapon, resource, and readability system.
2. One meaningful decision per wave (boon) and per moment (pulse/dash/refuel).
3. Danger visible before it hurts. Deterministic, testable balance changes.
4. Polish and depth over disconnected feature count.

## Autonomous development rules
- Read `PROGRESS.md` + `CHANGELOG.md` tail + `git log --oneline -10` first.
- Pick **exactly one** meaningful improvement, implement, verify, document,
  commit, stop. Do not start the next improvement.
- **Active queue:** read [Quality 30](docs/QUALITY-30.md) and take the first
  unchecked Q task. Only a broken build or blocking regression takes precedence.
  Follow its evidence, audit and STOP rules. P0b and historical next steps are retired.
- Keep deterministic auto-attacks (no Space activation) and manual dash.
  Freeze new attacks, polygon variants and evolutions. Consolidate mechanics
  and improve decisions about light, movement and risk. Never invent filler.
- Never weaken or delete a failing test to make a change pass; fix the code
  or record the blocker honestly.
- **Never modify `ralph.ps1`, `RALPH_PROMPT.md`, or `opencode.json`** during
  an iteration (also enforced by permission denies). Never push, merge,
  rebase, or reset. Never commit secrets or logs.

## Security restrictions
- Work only inside this workspace. No network services; dev server binds
  `127.0.0.1` only. No package installs from untrusted registries — the
  project currently has zero dependencies; adding one needs justification.
- Never read `*.env*` files or access credentials. No OS/global config
  changes, no admin, no telemetry.
- `opencode.json` is the enforcement layer (ordered permission rules, last
  match wins); these instructions are guidance, not isolation. See
  `PROGRESS.md` limitations.
