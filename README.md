# 🕯 Emberlight — Keeper of the Drowning Lanterns

A dependency-free browser game. The dark is drowning the courtyard; your
lantern drains without rest. Keep moving between the four braziers, gather
embers, pulse the dark back, and choose a boon after every wave. A Warden
rises every fifth wave.

## Requirements
- Node.js ≥ 20 (tests only — no `npm install` needed; there are no dependencies)
- Python 3 (only for the local dev server)
- OpenCode CLI 2.7.0 + local Ollama with `ollama/muse-glimmer-1.5:latest`
  (only for the autonomous Ralph Loop)

## Run the game
```powershell
npm start
# then open http://127.0.0.1:8000  (loopback only)
```
Or open `index.html` directly — the game uses only relative ES modules.

## Controls
| Key | Action |
|---|---|
| WASD / Arrow keys | Move |
| Space | Lantern pulse (costs charge) |
| Shift | Dash (brief invulnerability) |
| Enter | Start / restart |
| P or Esc | Pause / resume |
| M | Mute |
| 1 / 2 / 3 | Choose a boon between waves |

## Tests & verification
```powershell
npm test          # unit + 180-second headless gameplay smoke tests
npm run check     # syntax-check all JS modules
npm run verify    # syntax check + full tests (acceptance gate)
```

## Autonomous development (Ralph Loop)
`ralph.ps1` runs fresh OpenCode sessions (build agent, local Ollama model),
each supplied `RALPH_PROMPT.md`, making exactly one verified improvement,
documenting it, and committing it — then terminating. The runner verifies
the build/tests itself after each iteration and never counts a failed
verification as success.

**Launch the overnight workflow** (from the project root):
```powershell
.\ralph.ps1 -MaxHours 8 -MaxIterations 100 -IterationTimeoutMinutes 90 -Auto
```
`-Auto` is an explicit opt-in: it passes `--auto` to OpenCode so non-denied
permission requests are auto-approved. Omit it for supervised runs.

**Stop it:** create a `STOP` file in the project root (graceful, after the
current iteration), or press `Ctrl+C` in the runner window. If the runner is
backgrounded, `New-Item STOP` in the project root stops it after the
current iteration.

**Review the results the next morning:**
```powershell
git log --oneline -20          # one commit per successful iteration
Get-Content CHANGELOG.md -Tail 80
Get-Content PROGRESS.md
Get-ChildItem logs\ralph\     # per-iteration logs + final summary
```
Each log under `logs/ralph/` shows what the agent changed, its verification
output, and whether the independent verification passed. A failed iteration
is never recorded as a success.

## Project docs
- `AGENTS.md` — permanent instructions for development agents
- `GAME_DESIGN.md` — living design document
- `ARCHITECTURE.md` — technical architecture
- `PROGRESS.md` — current state snapshot
- `CHANGELOG.md` — append-only iteration history
- `RALPH_PROMPT.md` — prompt supplied to every fresh session
