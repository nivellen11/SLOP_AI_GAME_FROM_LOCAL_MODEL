// Q51 paired lever test (measurement only): the eight non-polygon ring
// shapes that fired 0 times in 20 full-loadout seeds (Q48/Q49). Runs
// seeds 1-20, 180 s each at 60 Hz, with the attack-redundancy bot/policy
// (flee nearest enemy, seek nearest brazier below 25% charge, pulse+dash
// every step, prefer bright-pulse/thorn-glow, default bonuses). Run once
// at HEAD constants (baseline) and once after applying the uniform
// lever (all eight outer ranges -> 220) and compare paired: eight-shape
// fires/hits/charge vs every other attack's fires (stealing check),
// deaths, median kills/wave and low-charge time.
// Usage: node scripts/ring-eight-q51-probe.mjs
import { Game, BRAZIERS, ATTACK_TRACKING } from '../src/game/game.js';

const EIGHT = ['cross', 'backdraft', 'flank', 'emberx', 'envelop', 'pincer', 'diamond', 'broadside'];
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
  const eight = Object.fromEntries(EIGHT.map((id) => [id, {
    fires: g.attackStats[id]?.fires ?? 0, hits: g.attackStats[id]?.hits ?? 0, charge: g.attackStats[id]?.charge ?? 0,
  }]));
  let otherFires = 0, otherCharge = 0;
  const otherByFamily = {};
  for (const [id, s] of Object.entries(g.attackStats)) {
    if (EIGHT.includes(id)) continue;
    otherFires += s.fires ?? 0; otherCharge += s.charge ?? 0;
    const fam = ATTACK_TRACKING[id]?.[0] ?? 'other';
    otherByFamily[fam] = (otherByFamily[fam] ?? 0) + (s.fires ?? 0);
  }
  return { seed, finalState: g.state, wave: g.wave, kills: g.kills,
    lowChargeSeconds: Number(lowChargeSeconds.toFixed(1)), eight, otherFires, otherCharge, otherByFamily };
}

const runs = SEEDS.map(runSeed);
const eightTotals = Object.fromEntries(EIGHT.map((id) => [id, {
  fires: runs.reduce((s, r) => s + r.eight[id].fires, 0),
  hits: runs.reduce((s, r) => s + r.eight[id].hits, 0),
  charge: runs.reduce((s, r) => s + r.eight[id].charge, 0),
  seedsWithFires: runs.filter((r) => r.eight[id].fires > 0).length,
}]));
const eightFires = Object.values(eightTotals).reduce((s, t) => s + t.fires, 0);
console.log('eight:', JSON.stringify(eightTotals));
console.log('eight total fires:', eightFires);
console.log('other attacks fires:', runs.reduce((s, r) => s + r.otherFires, 0),
  'charge:', runs.reduce((s, r) => s + r.otherCharge, 0));
console.log('summary:', JSON.stringify({
  deaths: runs.filter((r) => r.finalState === 'gameover').length,
  medianKills: median(runs.map((r) => r.kills)),
  medianWave: median(runs.map((r) => r.wave)),
  medianLowChargeSeconds: median(runs.map((r) => r.lowChargeSeconds)),
}));
console.log('other by family:', JSON.stringify(Object.fromEntries(
  Object.entries(Object.keys(runs[0].otherByFamily).length ? runs.reduce((acc, r) => {
    for (const [fam, n] of Object.entries(r.otherByFamily)) acc[fam] = (acc[fam] ?? 0) + n;
    return acc;
  }, {}) : {}).map(([k, v]) => [k, v]))));
console.log('per-seed eight fires / kills:', runs.map((r) => `${r.seed}:${EIGHT.reduce((s, id) => s + r.eight[id].fires, 0)}/${r.kills}${r.finalState === 'gameover' ? 'D' : ''}`).join(' '));
