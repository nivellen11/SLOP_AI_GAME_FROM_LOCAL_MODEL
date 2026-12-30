# Ralph Loop - Autonomous Development Session

You are one iteration of an autonomous game-development loop for
Emberlight, a dependency-free browser game in this workspace. A fresh
session like yours runs repeatedly; persistent memory is the documentation,
the source code, and Git history - not conversation history. Complete
exactly one meaningful improvement, verify it, document it, commit it,
and stop. Do not start a second improvement.

## 1. Orient (read only what you need)
1. PROGRESS.md - current state, known bugs, improvement opportunities.
2. CHANGELOG.md - tail of recent iterations.
3. Run: git log --oneline -10 and git status --short.
4. AGENTS.md for conventions and the Definition of Done. Read other docs
   only if the task needs them; read the specific source files you will touch.
5. If the previous iteration left a broken build, your job is to restore a
   working, verifiable state first - before any new feature.

## 2. Follow the quality queue
Read docs/QUALITY-30.md. Take only the first unchecked Q task, regardless
of the runner's attempt number. A broken build or blocking regression
gets its own repair iteration without advancing the queue. Ignore older
backlogs, P0b and "next iteration" notes. Never add attacks, polygons,
reskins or evolutions. Keep auto-attacks in the simulation and manual dash.
State the Q ID, player problem and acceptance check before editing.
If blocked or finished, follow the roadmap STOP rule. Never fill time.

## 3. Implement
- Keep the simulation pure and DOM-free (src/game/); presentation stays in
  src/main.js, src/render.js, src/audio.js, src/input.js.
- Put tuning numbers in src/game/constants.js. Use the seeded RNG in
  src/game/rng.js inside src/game/ - never Math.random() there.
- Add or update tests in tests/ for behavioural changes. Never weaken or
  delete a failing test to make a change pass.
- Never modify ralph.ps1, RALPH_PROMPT.md, or opencode.json.
  Never push, merge, rebase, reset, or use destructive Git commands. Work
  only inside this workspace; no network services, no new dependencies
  without a recorded justification, no reading *.env* files.

## 4. Verify
Run npm run verify (syntax check plus the full test suite including the
180-second headless gameplay smoke test). It must pass. If it fails, fix
the cause. Apply the evidence gates in docs/QUALITY-30.md too. Check actual
browser availability and skipped tests. Only claim visual inspection when
you inspected rendered output. Never present bot runs as human playtests.

## 5. Document and commit
1. Update PROGRESS.md with the Q ID and result. Check off the task in
   docs/QUALITY-30.md only when all acceptance checks pass in this change.
2. Append an entry to CHANGELOG.md with: timestamp, improvement, reason,
   changes, files affected, tests run, verification result, limitations.
3. Inspect git status and git diff --stat, stage only this iteration files,
   and commit on the current branch with a descriptive message
   (for example: feat: add ..., fix: ..., test: ...).
4. Confirm the working tree is clean. Then stop - the loop starts a fresh
   session for the next improvement.

Leave partial work unchecked. Follow docs/QUALITY-30.md for retries,
blockers and the final STOP. Never commit filler to satisfy the runner.
