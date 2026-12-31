// Q15 Shadow Walker measurement.
// Part 1 (full runs): seeds 1-20, 180 s each at 60 Hz. Mobile bot: flee
// the nearest enemy, seek the nearest brazier below 25% charge, pulse+
// dash every step, prefer bright-pulse/thorn-glow. Equal investment:
// both builds take bright-pulse x2, then Swift Dash vs Ember Magnet.
// Note: this compares builds, so the Swift Dash cooldown reduction is
// part of the difference; Part 2 isolates the walk bonus alone.
// Part 2 (probe): same Swift Dash build, charge 20 vs 80, no dash input
// (so cooldown is irrelevant) - displacement over 6 steps.
// Usage: node scripts/shadow-walker-comparison.mjs
import { Game, BRAZIERS } from '../src/game/game.js';

const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);
const STEPS = 60 * 180;
const DT = 1 / 60;

function runSeed(seed, grants) {
  const g = new Game(seed);
  g.startGame();
  for (const id of grants) g.applyBoon(id);
  let hurts = 0, lowChargeSeconds = 0;
  for (let i = 0; i < STEPS; i++) {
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
      const e = g.enemies.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
      dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
    }
    g.update(DT, { dx, dy, pulse: true, dash: true });
    for (const ev of g.drainEvents()) if (ev.type === 'hurt') hurts++;
  }
  return { seed, hurts, kills: g.kills, wave: g.wave, finalState: g.state, lowChargeSeconds: Number(lowChargeSeconds.toFixed(1)) };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const BUILDS = {
  control: ['bright-pulse', 'bright-pulse', 'ember-magnet'],
  shadowWalker: ['bright-pulse', 'bright-pulse', 'swift-dash'],
};
const results = {};
for (const [name, grants] of Object.entries(BUILDS)) {
  results[name] = SEEDS.map((s) => runSeed(s, grants));
  const runs = results[name];
  console.log(`${name}: totalHurts=${runs.reduce((s, r) => s + r.hurts, 0)} medianHurts=${median(runs.map((r) => r.hurts))} deaths=${runs.filter((r) => r.finalState === 'gameover').length} medianKills=${median(runs.map((r) => r.kills))} medianWave=${median(runs.map((r) => r.wave))} medianLowCharge=${median(runs.map((r) => r.lowChargeSeconds))}s`);
}
console.log(`paired hurts shadowWalker<control: ${results.shadowWalker.filter((r, i) => r.hurts < results.control[i].hurts).length}, ties: ${results.shadowWalker.filter((r, i) => r.hurts === results.control[i].hurts).length}, shadowWalker worse: ${results.shadowWalker.filter((r, i) => r.hurts > results.control[i].hurts).length}`);

function probe(charge, grants) {
  const g = new Game(7);
  g.startGame();
  g.enemies = [];
  g.setActiveAttacks([]);
  for (const id of grants) g.applyBoon(id);
  g.player.x = 480; g.player.y = 300; g.player.charge = charge;
  for (let i = 0; i < 6; i++) g.update(DT, { dx: 1, dy: 0 });
  return g.player.x - 480;
}
console.log(`probe: swift@20=${probe(20, ['swift-dash']).toFixed(3)}px swift@80=${probe(80, ['swift-dash']).toFixed(3)}px none@20=${probe(20, []).toFixed(3)}px (expected 27.500 / 22.000 / 22.000)`);
