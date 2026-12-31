import { test } from 'node:test';
import assert from 'node:assert/strict';

// audio.js touches window.AudioContext only inside unlock(), so stub the
// WebAudio surface before unlocking, following the input/render test
// pattern. The engine under test is the real one, not a fake.
const oscillators = [];
const gains = [];

class FakeGainNode {
  constructor() {
    this.gain = {
      value: 0,
      start: null,
      setValueAtTime(v) { this.start = v; },
      exponentialRampToValueAtTime() {},
    };
    gains.push(this);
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
  const engine = new AudioEngine();
  engine.unlock();
  // Clear after unlock(): unlock() starts the ambient drone, whose
  // sustained oscillators/gain belong to the drone tests below, not to
  // the one-shot cues these tests count.
  oscillators.length = 0;
  gains.length = 0;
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
  engine.ctx.currentTime += 0.1; // past the Q28 repetitive interval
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
  // Scaled by hit count (see next test): hit 3 sits below the hit-1 thud.
  assert.equal(oscillators[1].frequency.start, 144);
  assert.equal(oscillators[1].frequency.end, 52);
  assert.equal(oscillators[1].type, 'triangle');
  // makeEngine() clears after unlock(), so gains[0] is the whoosh and
  // the thud's gain node is gains[1].
  assert.equal(gains[1].gain.start, 0.45, 'hit-3 thud is louder than a single hit');
  assert.equal(oscillators[1].startedAt, oscillators[0].startedAt,
    'thud sounds with the whoosh, not as a delayed echo');
  engine.setMuted(true);
  engine.play('pulse', { hit: 3 });
  assert.equal(oscillators.length, 2, 'muted hit pulse stays silent');
});

test('a Glass Lantern crit adds a bright tick over the pulse thud', () => {
  // doPulse() emits { hit, crit }; a crit > 0 must layer a high square
  // tick on top of whoosh + thud, and crit alone (no hit) must not.
  const engine = makeEngine();
  engine.play('pulse', { hit: 1, crit: 1 });
  assert.equal(oscillators.length, 3, 'whoosh, thud and crit tick');
  assert.equal(oscillators[2].frequency.start, 1200);
  assert.equal(oscillators[2].type, 'square');
  engine.ctx.currentTime += 0.1; // past the Q28 repetitive interval
  engine.play('pulse', { hit: 0, crit: 1 });
  assert.equal(oscillators.length, 4, 'crit without a hit adds no tick');
});

test('the pulse thud deepens and loudens with hit count, capped at 8', () => {
  // The hit-3 values are pinned above; this pins the ends of the scale
  // and the cap, so a crowd-clear cannot deepen/louden without bound.
  const thudFor = (hit) => {
    const engine = makeEngine();
    engine.play('pulse', { hit });
    return oscillators[1];
  };
  const thudGainFor = (hit) => {
    const engine = makeEngine();
    engine.play('pulse', { hit });
    return gains.at(-1).gain.start; // last gain node is the thud's
  };
  assert.deepEqual(
    [thudFor(1).frequency.start, thudFor(1).frequency.end, thudGainFor(1)],
    [168, 60, 0.35], 'a single hit keeps the original thud');
  assert.deepEqual(
    [thudFor(2).frequency.start, thudFor(2).frequency.end, thudGainFor(2)],
    [156, 56, 0.4], 'two hits sit between the single-hit and hit-3 thuds');
  assert.deepEqual(
    [thudFor(20).frequency.start, thudFor(20).frequency.end, thudGainFor(20)],
    [84, 32, 0.7], 'hits above 8 clamp to the cap instead of going deeper');
  assert.deepEqual(
    [thudFor(2.9).frequency.start, thudFor(2.9).frequency.end, thudGainFor(2.9)],
    [156, 56, 0.4], 'fractional hit counts floor to a whole hit');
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

test('unlock() starts a sustained ambient drone exactly once', () => {
  // The ambient drone is sustained (no stop), unlike the one-shot cues:
  // a low root + fifth through a quiet ambient gain into the master.
  oscillators.length = 0;
  gains.length = 0;
  const engine = new AudioEngine();
  engine.unlock();
  const drone = oscillators.filter((o) => o.stoppedAt === null);
  assert.equal(drone.length, 2, 'root + fifth sustained oscillators on first unlock');
  assert.deepEqual(drone.map((o) => o.frequency.start), [55, 82.41]);
  assert.deepEqual(drone.map((o) => o.type), ['sine', 'triangle']);
  assert.equal(gains[1].gain.value, 0.06, 'drone sits on its own quiet ambient gain');
  engine.unlock(); // already unlocked: resume path, no second drone
  assert.equal(oscillators.filter((o) => o.stoppedAt === null).length, 2,
    're-unlock does not duplicate the drone');
  engine.play('wave');
  assert.equal(oscillators.length, 3, 'one-shot cues still play alongside the drone');
});

test('unlock() applies a mute set before the context exists', () => {
  // setMuted() before unlock() has no master gain to silence; unlock()
  // must honour the flag when creating it, or a sustained drone (which
  // bypasses play()/tone()'s muted checks) would leak through a mute.
  oscillators.length = 0;
  gains.length = 0;
  const engine = new AudioEngine();
  engine.setMuted(true);
  engine.unlock();
  assert.equal(gains[0].gain.value, 0, 'master gain starts muted');
  engine.setMuted(false);
  assert.equal(gains[0].gain.value, 0.25, 'unmuting restores the master gain');
});

test('a world event plays a low falling sweep, distinct from wave and boss', () => {
  // startWave() emits 'event' for a rolled world event; without a case the
  // wave's rules would change silently behind the banner.
  const engine = makeEngine();
  engine.play('event', { id: 'fog-surge', wave: 4 });
  assert.equal(oscillators.length, 1, 'one oscillator for an event cue');
  assert.equal(oscillators[0].frequency.start, 180);
  assert.equal(oscillators[0].frequency.end, 90);
  assert.equal(oscillators[0].type, 'sawtooth');
  engine.setMuted(true);
  engine.play('event', { id: 'ember-storm', wave: 5 });
  assert.equal(oscillators.length, 1, 'muted event stays silent');
});

test('a boss enrage plays a shorter, higher roar than the boss-arrival cue', () => {
  // game.js emits 'enrage' once per boss when its speed and summon rate
  // surge; without a case the surge was silent, only a red ring.
  const engine = makeEngine();
  engine.play('enrage', { enemyType: 'warden', x: 100, y: 100 });
  assert.equal(oscillators.length, 1, 'one oscillator for the enrage cue');
  assert.equal(oscillators[0].frequency.start, 160);
  assert.equal(oscillators[0].frequency.end, 70);
  assert.equal(oscillators[0].type, 'sawtooth');
  engine.setMuted(true);
  engine.play('enrage', { enemyType: 'pyre', x: 100, y: 100 });
  assert.equal(oscillators.length, 1, 'muted enrage stays silent');
});

test('an achievement unlock plays a two-note rising chime', () => {
  // main.js calls audio.play('achievement') when unlockAchievement() adds
  // a new id; without a case the toast would be silent behind the HUD.
  const engine = makeEngine();
  engine.play('achievement');
  assert.equal(oscillators.length, 2, 'two notes in the achievement chime');
  assert.deepEqual(oscillators.map((o) => o.frequency.start), [784, 1046]);
  assert.ok(oscillators[1].startedAt > oscillators[0].startedAt,
    'second note is delayed, not simultaneous');
  engine.setMuted(true);
  engine.play('achievement');
  assert.equal(oscillators.length, 2, 'muted achievement stays silent');
});

test('a Hearth purchase plays a warm three-note rise', () => {
  // main.js calls audio.play('hearth') from buyHearthUpgrade(), outside
  // the simulation event stream; without a case a purchase would be
  // silent, unlike every other player-facing action.
  const engine = makeEngine();
  engine.play('hearth');
  assert.equal(oscillators.length, 3, 'three notes in the hearth cue');
  assert.deepEqual(oscillators.map((o) => o.frequency.start), [392, 523, 659]);
  engine.setMuted(true);
  engine.play('hearth');
  assert.equal(oscillators.length, 3, 'muted hearth purchase stays silent');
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

test('repetitive attack cues are burst-limited, critical cues are not', () => {
  // A dense frame can fire many auto-attacks per context tick; only the
  // first repetitive cue within the interval may sound. Critical cues
  // (hurt/boss/enrage/lowcharge) bypass the throttle entirely.
  const engine = makeEngine(); // FakeAudioContext.currentTime starts at 1
  engine.play('pulse', { hit: 1 });
  engine.play('pulse', { hit: 1 });
  engine.play('kill');
  engine.play('dashhit');
  assert.equal(oscillators.length, 2, 'burst at one instant: only the first pulse (whoosh+thud) sounds');
  engine.ctx.currentTime = 1.05;
  engine.play('ring');
  assert.equal(oscillators.length, 2, 'still inside the repetitive interval');
  engine.ctx.currentTime = 1.1;
  engine.play('ring');
  assert.equal(oscillators.length, 3, 'repetitive cue sounds again after the interval');
  engine.play('hurt');
  assert.equal(oscillators.length, 4, 'hurt bypasses the repetitive throttle');
  engine.play('boss');
  assert.equal(oscillators.length, 5, 'boss bypasses the repetitive throttle');
});

test('a critical cue briefly quiets repetitive cues, then they resume', () => {
  const engine = makeEngine();
  engine.play('hurt');
  assert.equal(oscillators.length, 1);
  engine.ctx.currentTime = 1.1;
  engine.play('pulse', { hit: 1 });
  assert.equal(oscillators.length, 1, 'attack cue suppressed inside the critical quiet window');
  engine.ctx.currentTime = 1.3;
  engine.play('pulse', { hit: 1 });
  assert.equal(oscillators.length, 3, 'attack cue resumes after the quiet window');
  engine.play('lowcharge');
  assert.equal(oscillators.length, 5, 'lowcharge is critical and bypasses the throttle');
});

test('Q62: echo/flare/lash/spark/split/steal/trail play distinct cues', () => {
  // These seven events are emitted by game.js (and echo/flare/lash/spark
  // were already in REPETITIVE_EVENTS) but the switch had no cases, so
  // every one played silently. Each must sound exactly one oscillator
  // with its own starting frequency, and muted play stays silent.
  const expected = { echo: 1100, flare: 800, lash: 1400, spark: 1200, split: 200, steal: 1000, trail: 300 };
  for (const [ev, start] of Object.entries(expected)) {
    const engine = makeEngine();
    engine.play(ev, { hit: 2, count: 2 });
    assert.equal(oscillators.length, 1, `${ev} plays one cue`);
    assert.equal(oscillators[0].frequency.start, start, `${ev} has its own starting frequency`);
    engine.setMuted(true);
    engine.play(ev, { hit: 2, count: 2 });
    assert.equal(oscillators.length, 1, `muted ${ev} stays silent`);
  }
});

test('Q62: split/steal/trail are burst-limited like other attack cues', () => {
  const engine = makeEngine();
  engine.play('steal', { count: 1 });
  engine.play('steal', { count: 1 });
  engine.play('split', { count: 2 });
  engine.play('trail', { hit: 1 });
  assert.equal(oscillators.length, 1, 'only the first repetitive cue at one instant sounds');
});

test('Q65: evolution plays a distinct unthrottled arpeggio and respects mute', () => {
  // Emitted on the 3rd stack of Bright Pulse / Thorn Glow / Echo Pulse
  // (game.js) with a wave banner in main.js, but the switch had no case,
  // so the biggest build milestone was silent. Like 'boon' it is not
  // repetitive-throttled: a second evolution at the same instant still
  // sounds. Distinct from boon (440 start) and waveclear (523 start).
  const engine = makeEngine();
  engine.play('evolution', { id: 'nova-heart' });
  assert.equal(oscillators.length, 3, 'evolution plays a three-note arpeggio');
  assert.deepEqual(oscillators.map((o) => o.frequency.start), [587, 740, 880]);
  engine.play('evolution', { id: 'solar-halo' });
  assert.equal(oscillators.length, 6, 'evolution is not burst-throttled');
  engine.setMuted(true);
  engine.play('evolution', { id: 'reverberation' });
  assert.equal(oscillators.length, 6, 'muted evolution stays silent');
});

test('lowcharge plays a descending double-beep and respects mute', () => {
  // main.js fires 'lowcharge' once per downward 25% crossing; the HUD
  // .low class is the visual equivalent, so mute must silence only audio.
  const engine = makeEngine();
  engine.play('lowcharge');
  assert.equal(oscillators.length, 2, 'two beeps for the low-light cue');
  assert.deepEqual(oscillators.map((o) => o.frequency.start), [520, 390]);
  assert.ok(oscillators[1].startedAt > oscillators[0].startedAt, 'second beep is delayed');
  engine.setMuted(true);
  engine.play('lowcharge');
  assert.equal(oscillators.length, 2, 'muted lowcharge stays silent');
});
