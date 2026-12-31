// Q62 probe: which emitted game events produce no audio cue?
// Mirrors the fake WebAudio harness in tests/audio.test.mjs. A fresh
// engine per event (advance the clock past REPETITIVE_MIN_INTERVAL by
// unlocking a new engine, which resets lastRepetitiveAt) so the Q28
// throttle cannot mask a missing case.
const oscillators = [];
class FakeGainNode {
  constructor() { this.gain = { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }; }
  connect(target) { return target; }
}
class FakeOscillatorNode {
  constructor() {
    this.frequency = { setValueAtTime() {}, exponentialRampToValueAtTime() {} };
  }
  connect(target) { return target; }
  start() { oscillators.push(this); }
  stop() {}
}
class FakeAudioContext {
  constructor() { this.currentTime = 1; this.state = 'running'; this.destination = {}; }
  createGain() { return new FakeGainNode(); }
  createOscillator() { return new FakeOscillatorNode(); }
  resume() {}
}
globalThis.window = { AudioContext: FakeAudioContext };
const { AudioEngine } = await import('../src/audio.js');

const EVENTS = ['echo', 'flare', 'lash', 'spark', 'split', 'steal', 'trail',
  'pulse', 'ring', 'kill', 'ember', 'dash', 'spit', 'explode'];
let silent = 0;
for (const ev of EVENTS) {
  const engine = new AudioEngine();
  engine.unlock();
  oscillators.length = 0; // drop the ambient drone oscillators
  engine.play(ev, { hit: 2, count: 2 });
  console.log(`${ev}: ${oscillators.length} oscillator(s)`);
  if (oscillators.length === 0) silent += 1;
}
console.log(`silent events: ${silent}/${EVENTS.length}`);
