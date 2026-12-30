import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Input } from '../src/input.js';

// Input needs only window/canvas event registration, so stub both with
// callback capture and dispatch synthetic key events — no browser needed.
function makeInput() {
  const handlers = {};
  const docHandlers = {};
  globalThis.window = {
    addEventListener: (type, fn) => { handlers[type] = fn; },
  };
  globalThis.document = {
    visibilityState: 'visible',
    addEventListener: (type, fn) => { docHandlers[type] = fn; },
  };
  let pad = null; // { axes, pressedButtons } or null for no gamepad
  // Node's global navigator is getter-only, so define it instead of assigning.
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true, writable: true,
    value: {
      getGamepads: () => (pad
        ? [{ connected: true, axes: pad.axes, buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: pad.pressedButtons.includes(i) })) }]
        : [null]),
    },
  });
  const canvasHandlers = {};
  let canvasRect = { left: 0, top: 0, width: 960, height: 600 };
  const input = new Input({
    addEventListener: (type, fn) => { canvasHandlers[type] = fn; },
    getBoundingClientRect: () => canvasRect,
  });
  const setPad = (next) => { pad = next; };
  const keydown = (code) => handlers.keydown({ code, preventDefault() {} });
  const keyup = (code) => handlers.keyup({ code });
  const blur = () => handlers.blur();
  const pointermove = (clientX, clientY) => canvasHandlers.pointermove?.({ clientX, clientY });
  const setCanvasRect = (rect) => { canvasRect = rect; };
  const setVisibility = (state) => {
    globalThis.document.visibilityState = state;
    docHandlers.visibilitychange?.();
  };
  return { input, keydown, keyup, blur, pointermove, setCanvasRect, setVisibility, setPad };
}

test('frame-level presses are edge-triggered and cleared by consume()', () => {
  const { input, keydown } = makeInput();
  assert.equal(input.wasPressed('KeyP'), false);
  keydown('KeyP');
  assert.equal(input.wasPressed('KeyP'), true);
  input.consume();
  assert.equal(input.wasPressed('KeyP'), false, 'consume() clears frame-level presses');
  keydown('Digit1');
  assert.equal(input.wasPressed('Digit1'), true);
  assert.equal(input.wasPressed('KeyM'), false);
});

test('pointer position inverts the letterbox fit (L-007)', () => {
  // The canvas may be wider/taller than the 8:5 arena; slack bars map
  // outside the arena instead of stretching it, so a client point must
  // be un-letterboxed with the same computeViewport the renderer uses.
  const { input, pointermove, setCanvasRect } = makeInput();
  setCanvasRect({ left: 0, top: 0, width: 1920, height: 600 }); // scale 1, offsetX 480
  pointermove(960, 300);
  assert.equal(input.mouse.x, 480, 'centre of a wide canvas is the arena centre');
  assert.equal(input.mouse.y, 300);
  setCanvasRect({ left: 0, top: 0, width: 960, height: 1200 }); // scale 1, offsetY 300
  pointermove(480, 600);
  assert.deepEqual({ x: input.mouse.x, y: input.mouse.y }, { x: 480, y: 300 },
    'centre of a tall canvas is the arena centre');
  setCanvasRect({ left: 10, top: 20, width: 1920, height: 1200 }); // scale 2
  pointermove(10 + 960, 20 + 600);
  assert.deepEqual({ x: input.mouse.x, y: input.mouse.y }, { x: 480, y: 300 },
    'a doubled canvas still maps its centre to the arena centre');
});

test('dash presses queue as actions, not frame-level presses; Space is inert', () => {
  const { input, keydown } = makeInput();
  keydown('ShiftLeft');
  assert.equal(input.wasPressed('ShiftLeft'), false, 'Shift is not a frame-level press');
  assert.equal(input.takeAction('ShiftLeft', 'ShiftRight'), true, 'queued dash is delivered once');
  assert.equal(input.takeAction('ShiftLeft', 'ShiftRight'), false, 'one press fires in exactly one step');
  // Pulse auto-triggers in the simulation (L-009): Space queues no action.
  // It lands in the frame-level set like any other key, which main.js
  // simply never acts on.
  keydown('Space');
  assert.equal(input.takeAction('Space'), false, 'Space no longer queues a pulse');
});

test('an action press survives consume() when no sim step runs that frame', () => {
  // Regression pin: main.js used to call input.consume() every frame, so a
  // Shift press arriving on a sub-step frame (routine at 120 Hz) was
  // cleared before any fixed 60 Hz step could see it.
  const { input, keydown } = makeInput();
  keydown('ShiftLeft');
  input.consume(); // a frame with no step: frame-level set only
  assert.equal(input.takeAction('ShiftLeft', 'ShiftRight'), true, 'press is still queued for the next step');
  assert.equal(input.takeAction('ShiftLeft', 'ShiftRight'), false);
});

test('a dash press from either Shift key fires once', () => {
  const { input, keydown } = makeInput();
  keydown('ShiftLeft');
  keydown('ShiftRight');
  assert.equal(input.takeAction('ShiftLeft', 'ShiftRight'), true);
  assert.equal(input.takeAction('ShiftLeft', 'ShiftRight'), false, 'both shifts consumed by one dash');
});

test('a held key does not queue repeated actions', () => {
  const { input, keydown, keyup } = makeInput();
  keydown('ShiftLeft');
  keydown('ShiftLeft'); // auto-repeat without keyup
  assert.equal(input.takeAction('ShiftLeft', 'ShiftRight'), true);
  assert.equal(input.takeAction('ShiftLeft', 'ShiftRight'), false, 'auto-repeat is not a second press');
  keyup('ShiftLeft');
  keydown('ShiftLeft');
  assert.equal(input.takeAction('ShiftLeft', 'ShiftRight'), true, 're-press after release queues again');
});

test('consumeActions() drops queued actions (pause/boon guard)', () => {
  const { input, keydown } = makeInput();
  keydown('ShiftLeft');
  input.consumeActions();
  assert.equal(input.takeAction('ShiftLeft', 'ShiftRight'), false);
});

test('window blur clears held keys and queued presses (missed keyup)', () => {
  // Alt-tabbing while holding a movement key sends the keyup to the other
  // window, so without a blur handler the key stays stuck and the player
  // drifts into enemies on return; a queued dash would fire stale too.
  const { input, keydown, blur } = makeInput();
  keydown('KeyD');
  keydown('ArrowUp');
  keydown('ShiftLeft');
  keydown('KeyP');
  assert.equal(input.dx, 1, 'KeyD held before blur');
  assert.equal(input.dy, -1, 'ArrowUp held before blur');
  blur();
  assert.equal(input.dx, 0, 'blur releases held movement keys');
  assert.equal(input.dy, 0, 'blur releases held movement keys');
  assert.equal(input.wasPressed('KeyP'), false, 'blur drops frame-level presses');
  assert.equal(input.takeAction('ShiftLeft', 'ShiftRight'), false, 'blur drops queued actions');
  keydown('KeyD');
  assert.equal(input.dx, 1, 'input still works for fresh presses after blur');
});

test('hiding the tab clears held keys and queued presses, like blur', () => {
  // Tab switches stop requestAnimationFrame but do not guarantee a window
  // blur; without a visibilitychange handler a held key and a queued
  // dash survive into the resumed run, exactly as with a missed keyup.
  const { input, keydown, setVisibility } = makeInput();
  keydown('KeyD');
  keydown('ShiftLeft');
  keydown('KeyP');
  assert.equal(input.dx, 1, 'KeyD held before hiding');
  setVisibility('hidden');
  assert.equal(input.dx, 0, 'hiding releases held movement keys');
  assert.equal(input.wasPressed('KeyP'), false, 'hiding drops frame-level presses');
  assert.equal(input.takeAction('ShiftLeft', 'ShiftRight'), false, 'hiding drops queued actions');
  // Becoming visible again must not clear fresh input.
  keydown('KeyD');
  setVisibility('visible');
  assert.equal(input.dx, 1, 'visibility return does not clear fresh presses');
});

test('gamepad stick respects the deadzone and D-pad overrides the stick', () => {
  const { input, setPad } = makeInput();
  setPad({ axes: [0.1, -0.1], pressedButtons: [] });
  input.pollGamepad();
  assert.equal(input.padDx, 0, 'stick below the deadzone counts as centred');
  assert.equal(input.padDy, 0);
  setPad({ axes: [0.5, -0.8], pressedButtons: [] });
  input.pollGamepad();
  assert.equal(input.padDx, 0.5);
  assert.equal(input.padDy, -0.8);
  setPad({ axes: [0, 0], pressedButtons: [14, 12] });
  input.pollGamepad();
  assert.equal(input.padDx, -1, 'D-pad left');
  assert.equal(input.padDy, -1, 'D-pad up');
  setPad(null);
  input.pollGamepad();
  assert.equal(input.padDx, 0, 'no gamepad zeroes movement');
  assert.equal(input.padDy, 0);
  const saved = globalThis.navigator;
  Object.defineProperty(globalThis, 'navigator', { configurable: true, writable: true, value: {} });
  assert.doesNotThrow(() => input.pollGamepad(), 'missing getGamepads is a no-op');
  Object.defineProperty(globalThis, 'navigator', { configurable: true, writable: true, value: saved });
});

test('gamepad buttons: A is frame-level only, B queues dash, Start is a frame-level press', () => {
  const { input, setPad } = makeInput();
  setPad({ axes: [0, 0], pressedButtons: [0] });
  input.pollGamepad();
  assert.equal(input.wasPressed('PadA'), true, 'A is a frame-level press (Hearth activation)');
  assert.equal(input.takeAction('Space'), false, 'A no longer queues a pulse (L-009)');
  input.consume();
  input.pollGamepad(); // still held
  assert.equal(input.wasPressed('PadA'), false, 'held A does not re-fire');
  setPad({ axes: [0, 0], pressedButtons: [] });
  input.pollGamepad();
  setPad({ axes: [0, 0], pressedButtons: [0] });
  input.pollGamepad();
  assert.equal(input.wasPressed('PadA'), true, 're-press after release fires again');
  setPad({ axes: [0, 0], pressedButtons: [1] });
  input.pollGamepad();
  assert.equal(input.takeAction('ShiftLeft', 'ShiftRight'), true, 'B queues a dash');
  setPad({ axes: [0, 0], pressedButtons: [9] });
  input.pollGamepad();
  assert.equal(input.wasPressed('KeyP'), true, 'Start maps to pause');
  assert.equal(input.wasPressed('Enter'), true, 'Start maps to start');
  input.consume();
  input.pollGamepad(); // still held
  assert.equal(input.wasPressed('KeyP'), false, 'held Start does not re-fire');
});

test('blur resets gamepad movement but a held Start does not re-fire', () => {
  const { input, setPad, blur } = makeInput();
  setPad({ axes: [1, 0], pressedButtons: [9] });
  input.pollGamepad();
  assert.equal(input.padDx, 1);
  assert.equal(input.wasPressed('KeyP'), true);
  blur();
  assert.equal(input.padDx, 0, 'blur stops gamepad movement');
  assert.equal(input.wasPressed('KeyP'), false, 'blur drops the Start press');
  input.pollGamepad(); // Start still physically held
  assert.equal(input.wasPressed('KeyP'), false, 'held Start does not re-fire after blur');
});
