// Q17 Ember Reaper measurement.
// Part 1 (full runs): seeds 1-20, 180 s each at 60 Hz. Bot flees the
// nearest enemy, seeks the nearest brazier below 25% charge, dashes every
// step. Equal investment: both builds take bright-pulse x2 + comet-heart
// (same dash damage); the reaper build adds ember-magnet (completing the
// synergy) and the control adds steady-flame instead.
// Part 2 (probe): deterministic dash through hp=1 shades with the normal
// drop roll suppressed (rng = 0.99) - miss / single kill / multi-kill.
// Usage: node scripts/ember-reaper-comparison.mjs
import { Game, BRAZIERS } from '../src/game/game.js';

const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);
const STEPS = 60 * 180;
const DT = 1 / 60;

function runSeed(seed, grants) {
  const g = new Game(seed);
  g.startGame();
  for (const id of grants) g.applyBoon(id);
  let hurts = 0, emberPickups = 0, lowChargeSeconds = 0;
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
    for (const ev of g.drainEvents()) {
      if (ev.type === 'hurt') hurts++;
      if (ev.type === 'ember') emberPickups++;
    }
  }
  return { seed, hurts, emberPickups, kills: g.kills, wave: g.wave, finalState: g.state, lowChargeSeconds: Number(lowChargeSeconds.toFixed(1)) };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const BUILDS = {
  control: ['bright-pulse', 'bright-pulse', 'comet-heart', 'steady-flame'],
  emberReaper: ['bright-pulse', 'bright-pulse', 'comet-heart', 'ember-magnet'],
};
const results = {};
for (const [name, grants] of Object.entries(BUILDS)) {
  results[name] = SEEDS.map((s) => runSeed(s, grants));
  const runs = results[name];
  console.log(`${name}: totalHurts=${runs.reduce((s, r) => s + r.hurts, 0)} deaths=${runs.filter((r) => r.finalState === 'gameover').length} medianKills=${median(runs.map((r) => r.kills))} medianWave=${median(runs.map((r) => r.wave))} medianLowCharge=${median(runs.map((r) => r.lowChargeSeconds))}s totalEmberPickups=${runs.reduce((s, r) => s + r.emberPickups, 0)}`);
}
console.log(`paired kills emberReaper>control: ${results.emberReaper.filter((r, i) => r.kills > results.control[i].kills).length}, ties: ${results.emberReaper.filter((r, i) => r.kills === results.control[i].kills).length}, emberReaper worse: ${results.emberReaper.filter((r, i) => r.kills < results.control[i].kills).length}`);
console.log(`paired lowCharge emberReaper<control: ${results.emberReaper.filter((r, i) => r.lowChargeSeconds < results.control[i].lowChargeSeconds).length}, ties: ${results.emberReaper.filter((r, i) => r.lowChargeSeconds === results.control[i].lowChargeSeconds).length}, emberReaper worse: ${results.emberReaper.filter((r, i) => r.lowChargeSeconds > results.control[i].lowChargeSeconds).length}`);

function probe(grants, hp, count) {
  const g = new Game(31);
  g.startGame();
  g.spawnQueue = [];
  g.setActiveAttacks([]);
  g.rng = () => 0.99;
  for (const id of grants) g.applyBoon(id);
  g.player.x = 480; g.player.y = 300; g.player.charge = 100;
  for (let i = 0; i < count; i++) {
    g.enemies.push({ type: 'shade', x: g.player.x + 10, y: g.player.y, radius: 13, hp, maxHp: hp, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  }
  g.update(DT, { dx: 1, dy: 0, dash: true });
  return { kills: g.kills, embers: g.embers.length };
}
console.log(`probe miss (hp 99): ${JSON.stringify(probe(['comet-heart', 'ember-magnet'], 99, 1))} (expected kills 0, embers 0)`);
console.log(`probe single kill: reaper ${JSON.stringify(probe(['comet-heart', 'ember-magnet'], 1, 1))} vs control ${JSON.stringify(probe(['comet-heart'], 1, 1))} (expected 1 ember vs 0)`);
console.log(`probe multi-kill (4): reaper ${JSON.stringify(probe(['comet-heart', 'ember-magnet'], 1, 4))} (expected kills 4, embers capped at 2)`);
