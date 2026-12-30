# Architecture

## Stack
- **Runtime:** Browser, no build step, no runtime dependencies. ES modules.
- **Rendering:** Canvas 2D (`src/render.js`), darkness overlay via an offscreen canvas.
- **Logic:** Pure, DOM-free simulation in `src/game/` — testable in Node.
- **Tests:** Node's built-in test runner (`node --test`), no test framework needed.
- **Serving:** `python -m http.server 8000 --bind 127.0.0.1` (loopback only).

## Directory structure
```
index.html            Entry point, HUD and overlay markup
styles.css            Presentation, responsive stage, overlays
src/main.js           Browser bootstrap: loop, HUD wiring, events -> audio/UI
src/input.js          Keyboard + pointer state (edge detection for pulse/dash)
src/render.js         Canvas rendering + darkness/light-hole overlay
src/audio.js          Synthesized WebAudio SFX (lazy init on first gesture)
src/game/
  constants.js        All tuning numbers in one place
  rng.js              Seeded mulberry32 RNG + helpers
  waves.js            Deterministic wave composition (boss every 5)
  boons.js            Boon definitions and seeded 1-of-3 rolls
  game.js             Game class: state machine, update, combat, spawning
tests/game.test.mjs   Unit + 180-second headless gameplay smoke tests
scripts/check-syntax.mjs  node --check for every JS module
scripts/verify.mjs    Syntax check + full test suite (used by ralph.ps1)
opencode.json         Project-level permission rules (see AGENTS.md)
ralph.ps1             Autonomous loop runner (read-only during iterations)
```

## Major components
- `Game` (`src/game/game.js`) owns all mutable run state and emits plain
  `{ type, ... }` events (`pulse`, `hurt`, `waveclear`, `gameover`, …).
  Rendering, audio, and HUD consume events; they never mutate the simulation.
- `Renderer` draws floor → braziers → pickups → enemies → player → particles,
  then draws the darkness canvas (filled dark, `destination-out` radial holes
  for player/braziers/embers), then the pulse flash ring on top of the
  darkness (still inside the shake transform) so its range reads at low
  charge. The lantern radius is therefore both the mechanic and the picture.
- `main.js` runs a fixed 60 Hz accumulator loop, translates input into the
  `update(dt, input)` shape, and handles overlays/boon cards/keyboard UI.

## Game state management
States: `menu | playing | paused | boon | gameover`. `Game.update()` is a
no-op outside `playing`; UI transitions happen through explicit methods
(`startGame`, `pause`, `resume`, `chooseBoon`, `applyBoon`).

## Input handling
`Input` tracks held keys (movement, polled) and a `pressed` set cleared each
frame (edge-triggered pulse/dash/pause/mute/boon selection). Mouse is tracked
for aim position; current combat is radial, so aim is not yet load-bearing.

## Physics and collision
No physics engine. Movement is direct velocity integration with arena clamping.
Collisions are circle–circle distance checks. Enemy separation is a light
O(n²) pairwise push (enemy count is bounded in practice; watch this if waves
grow much larger). Enemy light-fear slows enemies inside the lantern radius.

## Asset management
There are no external assets: all visuals are drawn primitives/gradients and
all audio is synthesized. This keeps the project dependency-free and offline.

## Performance considerations
- Fixed timestep with dt clamp (0.05 s) prevents spiral-of-death.
- Single offscreen darkness canvas reused per frame; no per-frame allocations
  of canvases or gradients beyond the light holes.
- Target: 60 fps at 960×600 logical resolution; measured headless (logic
  only) via the smoke test, not yet profiled in a real browser.

## Important technical decisions
1. **Zero dependencies** — nothing to install, so every Ralph iteration can
   verify offline. Revisit only if a feature truly needs a library.
2. **Pure simulation separate from rendering** — enables Node tests and the
   headless smoke test without a browser.
3. **Seeded RNG everywhere** — wave composition and boon rolls are reproducible,
   which makes balance regressions detectable.
4. **No local build** — `index.html` + modules serve directly; `npm run verify`
   is the build-equivalent gate.
