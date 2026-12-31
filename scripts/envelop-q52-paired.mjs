// Q52 paired lever test (measurement only): Envelop's 4-quadrant gate
// vs a 3-quadrant gate. Seeds 1-20, 180s each at 60Hz, same
// attack-redundancy bot/policy as scripts/ring-eight-q51-probe.mjs.
// Run at HEAD (gate 4) and once after relaxing the gate to 3
// quadrants, then compare envelop fires vs other-attack fires
// (stealing check), deaths, median kills/wave, low-charge.
// Usage: node scripts/envelop-q52-paired.mjs
import { Game, BRAZIERS, ATTACK_TRACKING } from '../src/game/game.js';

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
  let otherFires = 0, otherCharge = 0;
  const otherByFamily = {};
  for (const [id, s] of Object.entries(g.attackStats)) {
    if (id === 'envelop') continue;
    otherFires += s.fires ?? 0; otherCharge += s.charge ?? 0;
    const fam = ATTACK_TRACKING[id]?.[0] ?? 'other';
    otherByFamily[fam] = (otherByFamily[fam] ?? 0) + (s.fires ?? 0);
  }
  return { seed, finalState: g.state, wave: g.wave, kills: g.kills,
    lowChargeSeconds: Number(lowChargeSeconds.toFixed(1)),
    envelop: g.attackStats.envelop ?? { fires: 0, hits: 0, charge: 0 },
    otherFires, otherCharge, otherByFamily };
}

const runs = SEEDS.map(runSeed);
const byFamily = runs.reduce((acc, r) => {
  for (const [fam, n] of Object.entries(r.otherByFamily)) acc[fam] = (acc[fam] ?? 0) + n;
  return acc;
}, {});
console.log('envelop:', JSON.stringify({
  fires: runs.reduce((s, r) => s + (r.envelop.fires ?? 0), 0),
  hits: runs.reduce((s, r) => s + (r.envelop.hits ?? 0), 0),
  charge: runs.reduce((s, r) => s + (r.envelop.charge ?? 0), 0),
  seedsWithFires: runs.filter((r) => (r.envelop.fires ?? 0) > 0).length,
}));
console.log('other attacks fires:', runs.reduce((s, r) => s + r.otherFires, 0), 'charge:', runs.reduce((s, r) => s + r.otherCharge, 0));
console.log('other by family:', JSON.stringify(byFamily));
console.log('summary:', JSON.stringify({
  deaths: runs.filter((r) => r.finalState === 'gameover').length,
  medianKills: median(runs.map((r) => r.kills)),
  medianWave: median(runs.map((r) => r.wave)),
  medianLowChargeSeconds: median(runs.map((r) => r.lowChargeSeconds)),
}));
console.log('per-seed envelop/kills:', runs.map((r) => `${r.seed}:${r.envelop.fires ?? 0}/${r.kills}${r.finalState === 'gameover' ? 'D' : ''}`).join(' '));
