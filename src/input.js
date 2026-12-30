import { ARENA_W, ARENA_H, GAMEPAD_DEADZONE } from './game/constants.js';
import { computeViewport } from './render.js';

// Tracks held keys and pointer position. Frame-level actions (pause, mute,
// boon choice, start) are edge-triggered and consumed by main.js each frame
// via wasPressed()/consume(). Simulation actions (dash only — pulse
// auto-triggers inside the simulation, roadmap L-009) are queued separately
// and delivered with takeAction(): main.js only feeds them to a fixed
// 60 Hz step, and a frame may run no step at all on a >60 Hz display, so a
// dash press must survive consume() until a step actually consumes it —
// clearing it every frame dropped roughly half of all dash presses at
// 120 Hz.
const ACTION_CODES = ['ShiftLeft', 'ShiftRight'];

export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = { x: ARENA_W / 2, y: ARENA_H / 2 };
    this.pressed = new Set(); // frame-level keys pressed since last consume()
    this.actionPressed = new Set(); // dash presses awaiting a sim step
    this.padDx = 0; // gamepad movement, refreshed by pollGamepad()
    this.padDy = 0;
    this._padPrevButtons = new Set(); // button indices held on the last poll
    canvas.addEventListener('pointermove', (e) => {
      // Invert the renderer's letterbox fit (CSS pixels here): the canvas
      // may be wider/taller than the 8:5 arena, and the slack bars map
      // outside the arena rather than stretching it.
      const r = canvas.getBoundingClientRect();
      const v = computeViewport(r.width, r.height);
      this.mouse.x = (e.clientX - r.left - v.offsetX) / v.scale;
      this.mouse.y = (e.clientY - r.top - v.offsetY) / v.scale;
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
      this.padDx = 0;
      this.padDy = 0;
      // _padPrevButtons is deliberately kept: a button still held after a
      // blur/hide must not re-fire on the next poll (e.g. Start re-pausing
      // a run main.js just paused); buttons re-arm only on release+press.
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

  // Drop queued dash presses (e.g. when the game leaves 'playing'), so a
  // press made while paused or choosing a boon never fires on resume.
  consumeActions() {
    this.actionPressed.clear();
  }

  // Poll the first connected standard gamepad (called once per frame by
  // main.js, before frame-level handling and stepping). Stick axes below
  // GAMEPAD_DEADZONE count as centred; D-pad buttons override the stick
  // axis they belong to. Buttons act on rising edges only, like keydown
  // without auto-repeat: B queues a dash, and Start adds both KeyP
  // (pause/resume) and Enter (start) — frame()'s state checks make the
  // two mutually exclusive, so Start does exactly one of them. A is
  // frame-level only (PadA, for the Hearth): pulse auto-triggers inside
  // the simulation (roadmap L-009), so no button queues it.
  // D-pad directions and A/B also add Pad* frame-level codes so menus
  // (the Hearth screen) can navigate/activate on rising edges instead
  // of the level-based padDx/padDy movement axes.
  pollGamepad() {
    const pad = typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function'
      ? navigator.getGamepads()?.find((p) => p && p.connected !== false) ?? null
      : null;
    if (!pad) { this.padDx = 0; this.padDy = 0; return; }
    const axes = pad.axes ?? [];
    const buttons = pad.buttons ?? [];
    const pressed = (i) => Boolean(buttons[i]?.pressed);
    const axis = (i) => (Math.abs(axes[i] ?? 0) > GAMEPAD_DEADZONE ? axes[i] : 0);
    this.padDx = pressed(14) || pressed(15) ? (pressed(15) ? 1 : 0) - (pressed(14) ? 1 : 0) : axis(0);
    this.padDy = pressed(12) || pressed(13) ? (pressed(13) ? 1 : 0) - (pressed(12) ? 1 : 0) : axis(1);
    const now = new Set();
    buttons.forEach((b, i) => { if (b?.pressed) now.add(i); });
    if (now.has(0) && !this._padPrevButtons.has(0)) {
      this.pressed.add('PadA');
    }
    if (now.has(1) && !this._padPrevButtons.has(1)) {
      this.actionPressed.add('ShiftLeft');
      this.pressed.add('PadB');
    }
    for (const [index, code] of [[12, 'PadUp'], [13, 'PadDown'], [14, 'PadLeft'], [15, 'PadRight']]) {
      if (now.has(index) && !this._padPrevButtons.has(index)) this.pressed.add(code);
    }
    if (now.has(9) && !this._padPrevButtons.has(9)) {
      this.pressed.add('KeyP');
      this.pressed.add('Enter');
    }
    this._padPrevButtons = now;
  }
}
