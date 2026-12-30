// Q13 Guardian measurement (no behaviour change in this script).
// Protocol: seeds 1-20, 180 s each at 60 Hz. Stationary holder bot:
// no movement (hold the lantern, let pulse/auto-attacks work) except
// seeking the nearest brazier below 25% charge; pulse+dash every step.
// Equal investment: both builds get bright-pulse x2 for damage parity
// plus two more picks — Guardian gets wide-lantern + heavy-lantern
// (radius + knockback/control), the control gets steady-flame +
// ember-magnet (neither widens light nor adds knockback). Boon offers
// during the run take the first offered pick that is not
// wide/heavy-lantern (when any other exists), so organic picks never
// complete Guardian in the control build.
// Usage: node scripts/guardian-comparison.mjs
import { Game, BRAZIERS } from '../src/game/game.js';

const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);
const STEPS = 60 * 180;

function runSeed(seed, grants) {
  const g = new Game(seed);
  g.startGame();
  for (const id of grants) g.applyBoon(id);
  let hurts = 0, lowChargeSeconds = 0;
  for (let i = 0; i < STEPS; i++) {
    // Organic picks must not complete Guardian in the control build:
    // take the first offered pick that is not wide/heavy-lantern when
    // any other pick exists, so only the initial grants differ.
    if (g.state === 'boon') {
      const pick = g.offeredBoons.find((id) => id !== 'wide-lantern' && id !== 'heavy-lantern') ?? g.offeredBoons[0];
      g.chooseBoon(pick);
      continue;
    }
    if (g.state !== 'playing') break;
    const p = g.player;
    if (p.charge < 25) lowChargeSeconds += 1 / 60;
    let dx = 0, dy = 0;
    if (p.charge < 25) {
      const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
      dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
    }
    g.update(1 / 60, { dx, dy, pulse: true, dash: true });
    for (const ev of g.drainEvents()) if (ev.type === 'hurt') hurts++;
  }
  return { seed, hurts, kills: g.kills, wave: g.wave, finalState: g.state, lowChargeSeconds: Number(lowChargeSeconds.toFixed(1)) };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const BUILDS = {
  control: ['bright-pulse', 'bright-pulse', 'steady-flame', 'ember-magnet'],
  guardian: ['bright-pulse', 'bright-pulse', 'wide-lantern', 'heavy-lantern'],
};
for (const [name, grants] of Object.entries(BUILDS)) {
  const runs = SEEDS.map((s) => runSeed(s, grants));
  console.log(`${name}: totalHurts=${runs.reduce((s, r) => s + r.hurts, 0)} medianHurts=${median(runs.map((r) => r.hurts))} deaths=${runs.filter((r) => r.finalState === 'gameover').length} medianKills=${median(runs.map((r) => r.kills))} medianWave=${median(runs.map((r) => r.wave))} medianLowCharge=${median(runs.map((r) => r.lowChargeSeconds))}s`);
  console.log(`  perSeedHurts=${runs.map((r) => r.hurts).join(',')}`);
}
const c = SEEDS.map((s) => runSeed(s, BUILDS.control));
const gu = SEEDS.map((s) => runSeed(s, BUILDS.guardian));
console.log(`paired hurts guardian<control: ${gu.filter((r, i) => r.hurts < c[i].hurts).length}, ties: ${gu.filter((r, i) => r.hurts === c[i].hurts).length}, guardian worse: ${gu.filter((r, i) => r.hurts > c[i].hurts).length}`);
