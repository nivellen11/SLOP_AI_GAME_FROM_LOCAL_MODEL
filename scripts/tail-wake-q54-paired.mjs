// Q54 paired lever test (measurement only): Ember Tail / Ember Wake
// MIN 2 -> 1. Seeds 1-20, 180 s each at 60 Hz, same attack-redundancy
// bot/policy. Run once at HEAD (MIN 2) and once after lowering both
// MINs to 1, then compare tail/wake fires vs every other attack's
// fires (stealing check), deaths, median kills/wave and low-charge.
// Usage: node scripts/tail-wake-q54-paired.mjs
import { Game, BRAZIERS, ATTACK_TRACKING } from '../src/game/game.js';

const TARGETS = ['tail', 'wake'];
const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);
const STEPS = 60 * 180;
const LOW_CHARGE = 25;
const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];

function runSeed(seed) {
  const g = new Game(seed);
  g.startGame();
  let lowChargeSeconds = 0;
  for (let i = 0; i < STEPS; i++) {
    if (g.state === 'boon') {
      g.chooseBoon(['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0]);
      continue;
    }
    if (g.state !== 'playing') break;
    const p = g.player;
    if (p.charge < LOW_CHARGE) lowChargeSeconds += 1 / 60;
    let dx = 0, dy = 0;
    if (p.charge < LOW_CHARGE) {
      const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
      dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
    } else if (g.enemies.length) {
      const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
      dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
      if (dx === 0) dx = 1;
    }
    g.update(1 / 60, { dx, dy, pulse: true, dash: true });
    g.drainEvents();
  }
  const targets = Object.fromEntries(TARGETS.map((id) => [id, {
    fires: g.attackStats[id]?.fires ?? 0, hits: g.attackStats[id]?.hits ?? 0, charge: g.attackStats[id]?.charge ?? 0,
  }]));
  let otherFires = 0, otherCharge = 0;
  const otherByFamily = {};
  for (const [id, s] of Object.entries(g.attackStats)) {
    if (TARGETS.includes(id)) continue;
    otherFires += s.fires ?? 0; otherCharge += s.charge ?? 0;
    const fam = ATTACK_TRACKING[id]?.[0] ?? 'other';
    otherByFamily[fam] = (otherByFamily[fam] ?? 0) + (s.fires ?? 0);
  }
  return { seed, finalState: g.state, wave: g.wave, kills: g.kills,
    lowChargeSeconds: Number(lowChargeSeconds.toFixed(1)), targets, otherFires, otherCharge, otherByFamily };
}

const runs = SEEDS.map(runSeed);
console.log('targets:', JSON.stringify(Object.fromEntries(TARGETS.map((id) => [id, {
  fires: runs.reduce((s, r) => s + r.targets[id].fires, 0),
  hits: runs.reduce((s, r) => s + r.targets[id].hits, 0),
  charge: runs.reduce((s, r) => s + r.targets[id].charge, 0),
  seedsWithFires: runs.filter((r) => r.targets[id].fires > 0).length,
}]))));
console.log('other attacks fires:', runs.reduce((s, r) => s + r.otherFires, 0),
  'charge:', runs.reduce((s, r) => s + r.otherCharge, 0));
console.log('other by family:', JSON.stringify(runs.reduce((acc, r) => {
  for (const [fam, n] of Object.entries(r.otherByFamily)) acc[fam] = (acc[fam] ?? 0) + n;
  return acc;
}, {})));
console.log('summary:', JSON.stringify({
  deaths: runs.filter((r) => r.finalState === 'gameover').length,
  medianKills: median(runs.map((r) => r.kills)),
  medianWave: median(runs.map((r) => r.wave)),
  medianLowChargeSeconds: median(runs.map((r) => r.lowChargeSeconds)),
}));
console.log('per-seed tail/wake/kills:', runs.map((r) => `${r.seed}:${r.targets.tail.fires}/${r.targets.wake.fires}/${r.kills}${r.finalState === 'gameover' ? 'D' : ''}`).join(' '));
