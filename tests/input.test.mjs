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
  const input = new Input({ addEventListener: () => {} });
  const keydown = (code) => handlers.keydown({ code, preventDefault() {} });
  const keyup = (code) => handlers.keyup({ code });
  const blur = () => handlers.blur();
  const setVisibility = (state) => {
    globalThis.document.visibilityState = state;
    docHandlers.visibilitychange?.();
  };
  return { input, keydown, keyup, blur, setVisibility };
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

test('pulse/dash presses queue as actions, not frame-level presses', () => {
  const { input, keydown } = makeInput();
  keydown('Space');
  assert.equal(input.wasPressed('Space'), false, 'Space is not a frame-level press');
  assert.equal(input.takeAction('Space'), true, 'queued pulse is delivered once');
  assert.equal(input.takeAction('Space'), false, 'one press fires in exactly one step');
});

test('an action press survives consume() when no sim step runs that frame', () => {
  // Regression pin: main.js used to call input.consume() every frame, so a
  // Space press arriving on a sub-step frame (routine at 120 Hz) was
  // cleared before any fixed 60 Hz step could see it.
  const { input, keydown } = makeInput();
  keydown('Space');
  input.consume(); // a frame with no step: frame-level set only
  assert.equal(input.takeAction('Space'), true, 'press is still queued for the next step');
  assert.equal(input.takeAction('Space'), false);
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
  keydown('Space');
  keydown('Space'); // auto-repeat without keyup
  assert.equal(input.takeAction('Space'), true);
  assert.equal(input.takeAction('Space'), false, 'auto-repeat is not a second press');
  keyup('Space');
  keydown('Space');
  assert.equal(input.takeAction('Space'), true, 're-press after release queues again');
});

test('consumeActions() drops queued actions (pause/boon guard)', () => {
  const { input, keydown } = makeInput();
  keydown('Space');
  keydown('ShiftLeft');
  input.consumeActions();
  assert.equal(input.takeAction('Space'), false);
  assert.equal(input.takeAction('ShiftLeft', 'ShiftRight'), false);
});

test('window blur clears held keys and queued presses (missed keyup)', () => {
  // Alt-tabbing while holding a movement key sends the keyup to the other
  // window, so without a blur handler the key stays stuck and the player
  // drifts into enemies on return; a queued pulse would fire stale too.
  const { input, keydown, blur } = makeInput();
  keydown('KeyD');
  keydown('ArrowUp');
  keydown('Space');
  keydown('KeyP');
  assert.equal(input.dx, 1, 'KeyD held before blur');
  assert.equal(input.dy, -1, 'ArrowUp held before blur');
  blur();
  assert.equal(input.dx, 0, 'blur releases held movement keys');
  assert.equal(input.dy, 0, 'blur releases held movement keys');
  assert.equal(input.wasPressed('KeyP'), false, 'blur drops frame-level presses');
  assert.equal(input.takeAction('Space'), false, 'blur drops queued actions');
  keydown('KeyD');
  assert.equal(input.dx, 1, 'input still works for fresh presses after blur');
});

test('hiding the tab clears held keys and queued presses, like blur', () => {
  // Tab switches stop requestAnimationFrame but do not guarantee a window
  // blur; without a visibilitychange handler a held key and a queued
  // pulse survive into the resumed run, exactly as with a missed keyup.
  const { input, keydown, setVisibility } = makeInput();
  keydown('KeyD');
  keydown('Space');
  keydown('KeyP');
  assert.equal(input.dx, 1, 'KeyD held before hiding');
  setVisibility('hidden');
  assert.equal(input.dx, 0, 'hiding releases held movement keys');
  assert.equal(input.wasPressed('KeyP'), false, 'hiding drops frame-level presses');
  assert.equal(input.takeAction('Space'), false, 'hiding drops queued actions');
  // Becoming visible again must not clear fresh input.
  keydown('KeyD');
  setVisibility('visible');
  assert.equal(input.dx, 1, 'visibility return does not clear fresh presses');
});
