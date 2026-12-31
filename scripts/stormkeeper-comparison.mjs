// Q16 Stormkeeper measurement.
// Part 1 (probe): spark-only loadout, three shades in a line. Spaced
// (80px gaps, 68px after knockback) vs clustered (20px gaps), with and
// without Arc Web - isolates the spaced-hop damage rule.
// Part 2 (full runs): seeds 1-20, 180 s each at 60 Hz. Mobile bot: flee
// the nearest enemy, seek the nearest brazier below 25% charge, pulse+
// dash every step, prefer bright-pulse/thorn-glow. Equal investment:
// bright-pulse x2, then Arc Web x2 vs Ember Magnet x2. This compares
// builds, so Arc Web's extra hops are part of the difference; Part 1
// isolates the spacing rule alone.
// Usage: node scripts/stormkeeper-comparison.mjs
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
  control: ['bright-pulse', 'bright-pulse', 'ember-magnet', 'ember-magnet'],
  stormkeeper: ['bright-pulse', 'bright-pulse', 'arc-web', 'arc-web'],
};
const results = {};
for (const [name, grants] of Object.entries(BUILDS)) {
  results[name] = SEEDS.map((s) => runSeed(s, grants));
  const runs = results[name];
  console.log(`${name}: totalHurts=${runs.reduce((s, r) => s + r.hurts, 0)} medianHurts=${median(runs.map((r) => r.hurts))} deaths=${runs.filter((r) => r.finalState === 'gameover').length} medianKills=${median(runs.map((r) => r.kills))} medianWave=${median(runs.map((r) => r.wave))} medianLowCharge=${median(runs.map((r) => r.lowChargeSeconds))}s`);
}
console.log(`paired hurts stormkeeper<control: ${results.stormkeeper.filter((r, i) => r.hurts < results.control[i].hurts).length}, ties: ${results.stormkeeper.filter((r, i) => r.hurts === results.control[i].hurts).length}, stormkeeper worse: ${results.stormkeeper.filter((r, i) => r.hurts > results.control[i].hurts).length}`);
console.log(`paired kills stormkeeper>control: ${results.stormkeeper.filter((r, i) => r.kills > results.control[i].kills).length}, ties: ${results.stormkeeper.filter((r, i) => r.kills === results.control[i].kills).length}, stormkeeper worse: ${results.stormkeeper.filter((r, i) => r.kills < results.control[i].kills).length}`);

function probe(gap, arcWeb) {
  const g = new Game(31);
  g.startGame();
  g.spawnQueue = [];
  g.setActiveAttacks(['spark']);
  if (arcWeb) g.boonCounts['arc-web'] = arcWeb;
  g.player.pulseCd = 0;
  g.player.charge = 100;
  const hp = [150, 150 + gap, 150 + 2 * gap].map((dx) => {
    const e = { type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies.push(e);
    return e;
  });
  g.update(DT, {});
  return hp.map((e) => 99 - e.hp);
}
console.log(`probe spaced(80px) arc-web x2 damage: [${probe(80, 2)}] (expected 2,2,2)`);
console.log(`probe clustered(20px) arc-web x2 damage: [${probe(20, 2)}] (expected 2,1.5,1.125)`);
console.log(`probe spaced(80px) no arc-web damage: [${probe(80, 0)}] (expected 2,1.5)`);
