// Q30 Stormkeeper comparison: same bot and grants as Q29 Part A
// (flee nearest enemy, seek nearest brazier below 25% charge,
// pulse+dash every step, organic picks prefer bright-pulse/thorn-glow),
// seeds 1-20, 180 s each at 60 Hz. Stormkeeper (bright-pulse x2 +
// arc-web x2) vs control (bright-pulse x2 + ember-magnet x2).
// Usage: node scripts/stormkeeper-q30-comparison.mjs
import { Game, BRAZIERS } from '../src/game/game.js';

const DT = 1 / 60;
const BUILDS = {
  control: ['bright-pulse', 'bright-pulse', 'ember-magnet', 'ember-magnet'],
  stormkeeper: ['bright-pulse', 'bright-pulse', 'arc-web', 'arc-web'],
};

function runSeed(seed, grants) {
  const g = new Game(seed);
  g.startGame();
  for (const id of grants) g.applyBoon(id);
  let hurts = 0, lowChargeSeconds = 0;
  for (let i = 0; i < 180 * 60; i++) {
    if (g.state === 'boon') {
      const pick = ['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0];
      g.chooseBoon(pick);
      continue;
    }
    if (g.state !== 'playing') break;
    const p = g.player;
    if (p.charge < 25) lowChargeSeconds += DT;
    let dx = 0, dy = 0;
    if (p.charge < 25) {
      const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
      dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
    } else if (g.enemies.length) {
      const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
      dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
      if (dx === 0) dx = 1;
    }
    g.update(DT, { dx, dy, pulse: true, dash: true });
    for (const ev of g.drainEvents()) if (ev.type === 'hurt') hurts++;
  }
  return { seed, hurts, kills: g.kills, wave: g.wave, finalState: g.state, lowChargeSeconds: Number(lowChargeSeconds.toFixed(1)) };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const results = {};
for (const [name, grants] of Object.entries(BUILDS)) {
  results[name] = Array.from({ length: 20 }, (_, i) => runSeed(i + 1, grants));
  const runs = results[name];
  console.log(`${name}: deaths=${runs.filter((r) => r.finalState === 'gameover').length}/20 medianWave=${median(runs.map((r) => r.wave))} medianKills=${median(runs.map((r) => r.kills))} medianLowCharge=${median(runs.map((r) => r.lowChargeSeconds))}s totalHurts=${runs.reduce((s, r) => s + r.hurts, 0)}`);
}
console.log(`paired wave stormkeeper>control: ${results.stormkeeper.filter((r, i) => r.wave > results.control[i].wave).length}, ties: ${results.stormkeeper.filter((r, i) => r.wave === results.control[i].wave).length}, worse: ${results.stormkeeper.filter((r, i) => r.wave < results.control[i].wave).length}`);
console.log(`paired kills stormkeeper>control: ${results.stormkeeper.filter((r, i) => r.kills > results.control[i].kills).length}, ties: ${results.stormkeeper.filter((r, i) => r.kills === results.control[i].kills).length}, worse: ${results.stormkeeper.filter((r, i) => r.kills < results.control[i].kills).length}`);
console.log(`paired hurts stormkeeper<control: ${results.stormkeeper.filter((r, i) => r.hurts < results.control[i].hurts).length}, ties: ${results.stormkeeper.filter((r, i) => r.hurts === results.control[i].hurts).length}, worse: ${results.stormkeeper.filter((r, i) => r.hurts > results.control[i].hurts).length}`);
