import { ARENA_W, ARENA_H } from './game/constants.js';

// Tracks held keys and pointer position. Frame-level actions (pause, mute,
// boon choice, start) are edge-triggered and consumed by main.js each frame
// via wasPressed()/consume(). Simulation actions (pulse/dash) are queued
// separately and delivered with takeAction(): main.js only feeds them to a
// fixed 60 Hz step, and a frame may run no step at all on a >60 Hz display,
// so a pulse/dash press must survive consume() until a step actually
// consumes it — clearing it every frame dropped roughly half of all
// pulse/dash presses at 120 Hz.
const ACTION_CODES = ['Space', 'ShiftLeft', 'ShiftRight'];

export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = { x: ARENA_W / 2, y: ARENA_H / 2 };
    this.pressed = new Set(); // frame-level keys pressed since last consume()
    this.actionPressed = new Set(); // pulse/dash presses awaiting a sim step
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) / r.width) * ARENA_W;
      this.mouse.y = ((e.clientY - r.top) / r.height) * ARENA_H;
    });
    window.addEventListener('keydown', (e) => {
      if (!this.keys.has(e.code)) {
        (ACTION_CODES.includes(e.code) ? this.actionPressed : this.pressed).add(e.code);
      }
      this.keys.add(e.code);
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    // Alt-tabbing while holding a key sends the keyup to the other window,
    // so without this the key stays stuck in `keys` and the player drifts
    // into enemies on return. Blur drops every held/queued press; main.js
    // also pauses on blur.
    const clearInput = () => {
      this.keys.clear();
      this.pressed.clear();
      this.actionPressed.clear();
    };
    window.addEventListener('blur', clearInput);
    // A hidden tab stops requestAnimationFrame but does not guarantee a
    // window blur on a tab switch, so clear the same way when the tab
    // hides (main.js also pauses then); becoming visible must not drop
    // fresh input, so only the hidden transition clears.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') clearInput();
    });
  }

  get dx() {
    return (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0)
         - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);
  }

  get dy() {
    return (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0)
         - (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0);
  }

  wasPressed(...codes) {
    return codes.some((c) => this.pressed.has(c));
  }

  // Deliver a queued simulation action exactly once: remove it so the
  // next fixed step in the same frame does not fire it again, and leave
  // it queued if no step runs this frame.
  takeAction(...codes) {
    const hit = codes.some((c) => this.actionPressed.has(c));
    for (const c of codes) this.actionPressed.delete(c);
    return hit;
  }

  consume() {
    this.pressed.clear();
  }

  // Drop queued pulse/dash presses (e.g. when the game leaves 'playing'),
  // so a press made while paused or choosing a boon never fires on resume.
  consumeActions() {
    this.actionPressed.clear();
  }
}
