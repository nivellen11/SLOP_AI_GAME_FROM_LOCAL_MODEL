// Q65 probe: exhaustive audio audit — every event type emitted by
// src/game/game.js via this.emit('…') plus every type main.js calls
// audio.play('…') with (achievement, hearth, lowcharge). The Q62 probe
// sampled only 14 types; this list is the full set (60). A fresh engine
// per event (unlock resets the Q28 throttle clock) so the throttle
// cannot mask a missing case.
const oscillators = [];
class FakeGainNode {
  constructor() { this.gain = { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }; }
  connect(target) { return target; }
}
class FakeOscillatorNode {
  constructor() { this.frequency = { setValueAtTime() {}, exponentialRampToValueAtTime() {} }; }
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

const EVENTS = [
  'start', 'event', 'boss', 'wave', 'boon', 'evolution', 'steal', 'split',
  'kill', 'explode', 'hurt', 'gameover', 'reprisal', 'pulse', 'echo',
  'flare', 'spark', 'lash', 'lance', 'sunfall', 'tether', 'sunshot',
  'javelin', 'ring', 'cross', 'backdraft', 'flank', 'arc', 'emberx',
  'envelop', 'breaker', 'farfall', 'scour', 'tail', 'wake', 'pincer',
  'diamond', 'square', 'hex', 'octagon', 'shell', 'star', 'rhombus',
  'crescent', 'eclipse', 'diagonal', 'broadside', 'frame', 'hexring',
  'octring', 'decagon', 'dodecagon', 'tetradecagon', 'hexadecagon',
  'dash', 'dashhit', 'enrage', 'spit', 'trail', 'ember', 'relic',
  'waveclear', 'achievement', 'hearth', 'lowcharge',
];
let silent = 0;
for (const ev of EVENTS) {
  const engine = new AudioEngine();
  engine.unlock();
  oscillators.length = 0; // drop the ambient drone oscillators
  engine.play(ev, { hit: 2, count: 2, id: 'nova-heart', wave: 5 });
  console.log(`${ev}: ${oscillators.length} oscillator(s)`);
  if (oscillators.length === 0) silent += 1;
}
console.log(`silent events: ${silent}/${EVENTS.length}`);
