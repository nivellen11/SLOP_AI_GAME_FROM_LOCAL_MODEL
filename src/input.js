import { ARENA_W, ARENA_H } from './game/constants.js';

// Tracks held keys and pointer position. Edge-triggered actions (pulse/dash)
// are consumed by main.js, which diffs `pressed` against the previous frame.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = { x: ARENA_W / 2, y: ARENA_H / 2 };
    this.pressed = new Set(); // keys pressed since last consume()
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) / r.width) * ARENA_W;
      this.mouse.y = ((e.clientY - r.top) / r.height) * ARENA_H;
    });
    window.addEventListener('keydown', (e) => {
      if (!this.keys.has(e.code)) this.pressed.add(e.code);
      this.keys.add(e.code);
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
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

  consume() {
    this.pressed.clear();
  }
}
