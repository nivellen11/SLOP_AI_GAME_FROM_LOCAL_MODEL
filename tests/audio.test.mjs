import { test } from 'node:test';
import assert from 'node:assert/strict';

// audio.js touches window.AudioContext only inside unlock(), so stub the
// WebAudio surface before unlocking, following the input/render test
// pattern. The engine under test is the real one, not a fake.
const oscillators = [];

class FakeGainNode {
  constructor() {
    this.gain = {
      value: 0,
      setValueAtTime() {},
      exponentialRampToValueAtTime() {},
    };
  }
  connect(target) { this._target = target; return this; }
}

class FakeOscillatorNode {
  constructor() {
    this.type = '';
    this.frequency = {
      start: null,
      end: null,
      setValueAtTime(v) { this.start = v; },
      exponentialRampToValueAtTime(v) { this.end = v; },
    };
    this.startedAt = null;
    this.stoppedAt = null;
  }
  connect(target) { this._target = target; return target; }
  start(t) { this.startedAt = t; oscillators.push(this); }
  stop(t) { this.stoppedAt = t; }
}

class FakeAudioContext {
  constructor() {
    this.currentTime = 1;
    this.state = 'running';
    this.destination = {};
  }
  createGain() { return new FakeGainNode(); }
  createOscillator() { return new FakeOscillatorNode(); }
  resume() {}
}

globalThis.window = { AudioContext: FakeAudioContext };

const { AudioEngine } = await import('../src/audio.js');

const makeEngine = () => {
  oscillators.length = 0;
  const engine = new AudioEngine();
  engine.unlock();
  return engine;
};

test('play() is silent before unlock() creates a context', () => {
  const engine = new AudioEngine();
  engine.play('wave');
  engine.play('start');
  assert.equal(oscillators.length, 0, 'no oscillators without an AudioContext');
});

test('a new wave plays a rising sine cue', () => {
  // Regression pin: startWave() emits 'wave' for every non-boss wave and
  // handleEvents() forwards every event to audio.play(), but the switch
  // had no 'wave' case, so wave starts were silent (only the banner).
  const engine = makeEngine();
  engine.play('wave');
  assert.equal(oscillators.length, 1, 'one oscillator for the wave cue');
  assert.equal(oscillators[0].frequency.start, 300);
  assert.equal(oscillators[0].frequency.end, 420);
  assert.equal(oscillators[0].type, 'sine');
  assert.equal(oscillators[0].startedAt, 1, 'starts at the context clock');
});

test('starting a run plays a two-note motif', () => {
  // Same gap for startGame()'s 'start' event: the run opened silently.
  const engine = makeEngine();
  engine.play('start');
  assert.equal(oscillators.length, 2, 'two notes in the start motif');
  assert.deepEqual(oscillators.map((o) => o.frequency.start), [262, 392]);
  assert.ok(oscillators[1].startedAt > oscillators[0].startedAt,
    'second note is delayed, not simultaneous');
});

test('muted and unknown events produce no sound', () => {
  const engine = makeEngine();
  engine.setMuted(true);
  engine.play('wave');
  engine.play('start');
  assert.equal(oscillators.length, 0, 'muted engine stays silent');
  engine.setMuted(false);
  engine.play('no-such-event');
  assert.equal(oscillators.length, 0, 'unknown events stay silent');
});
