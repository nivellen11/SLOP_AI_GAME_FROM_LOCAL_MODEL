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

test('a pulse that hits nothing plays only the whoosh', () => {
  // doPulse() emits { hit } on every pulse; with no hit data (or hit 0)
  // the cue must stay the plain sweep, so a connecting pulse is
  // distinguishable by ear from a whiffed one.
  const engine = makeEngine();
  engine.play('pulse');
  assert.equal(oscillators.length, 1, 'one oscillator for a pulse with no hit data');
  assert.equal(oscillators[0].frequency.start, 420);
  assert.equal(oscillators[0].frequency.end, 90);
  engine.play('pulse', { hit: 0 });
  assert.equal(oscillators.length, 2, 'hit 0 adds no thud');
});

test('a pulse that hits enemies adds a simultaneous thud', () => {
  // handleEvents() forwards the whole event, so doPulse()'s hit count
  // reaches play(); a hit > 0 must layer a low thud on the whoosh
  // instead of sounding identical to a miss.
  const engine = makeEngine();
  engine.play('pulse', { hit: 3 });
  assert.equal(oscillators.length, 2, 'whoosh plus thud when the pulse connects');
  assert.equal(oscillators[1].frequency.start, 180);
  assert.equal(oscillators[1].frequency.end, 60);
  assert.equal(oscillators[1].type, 'triangle');
  assert.equal(oscillators[1].startedAt, oscillators[0].startedAt,
    'thud sounds with the whoosh, not as a delayed echo');
  engine.setMuted(true);
  engine.play('pulse', { hit: 3 });
  assert.equal(oscillators.length, 2, 'muted hit pulse stays silent');
});

test('a dash strike plays a short high tick, distinct from the dash whoosh', () => {
  // The dash-strike loop emits 'dashhit' per struck enemy (doDash()'s
  // 'dash' fires before any strike), so a connecting dash must sound
  // different from a dash through empty air — a bright tick, unlike the
  // rising dash sweep and the pulse's low thud.
  const engine = makeEngine();
  engine.play('dashhit', { enemyType: 'shade', x: 400, y: 300 });
  assert.equal(oscillators.length, 1, 'one oscillator for a dash strike');
  assert.equal(oscillators[0].frequency.start, 900);
  assert.equal(oscillators[0].frequency.end, 250);
  assert.equal(oscillators[0].type, 'square');
  assert.equal(oscillators[0].startedAt, 1, 'starts at the context clock');
  engine.setMuted(true);
  engine.play('dashhit', { enemyType: 'shade', x: 400, y: 300 });
  assert.equal(oscillators.length, 1, 'muted dash strike stays silent');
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
