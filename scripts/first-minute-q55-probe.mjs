// Q55 first-minute probe (measurement only, outside the ring family).
// Standard smoke-test bot (flee nearest enemy, seek nearest brazier
// below 25% charge, pulse+dash every step, first boon offered),
// default pool, seeds 1-20 x 60 s at 60 Hz. Samples pulseStatus per
// step (ready/cooldown/charge-gated), steps at charge 0, time below
// 25%, first boon (wave-1 clear) and deaths. A flee-only variant with
// no brazier seeking was also measured (charge-gated ~63%, 12/20
// deaths) — that is the missing brazier policy, not the game.
// Usage: node scripts/first-minute-q55-probe.mjs
import { Game, pulseStatus, BRAZIERS } from '../src/game/game.js';

const DT = 1 / 60;

function runSeed(seed, maxSeconds = 60) {
  const g = new Game(seed);
  g.startGame();
  let elapsed = 0, firstBoon = null, status = { ready: 0, cooldown: 0, charge: 0 };
  let zeroChargeSteps = 0, lowSteps = 0, minCharge = Infinity, embers = 0, pulses = 0;
  for (let i = 0; i < maxSeconds * 60; i++) {
    if (g.state === 'boon') {
      if (firstBoon === null) firstBoon = Number(elapsed.toFixed(1));
      g.chooseBoon(g.offeredBoons[0]);
      continue;
    }
    if (g.state !== 'playing') break;
    elapsed += DT;
    const p = g.player;
    status[pulseStatus(p)]++;
    if (p.charge <= 0) zeroChargeSteps++;
    if (p.charge < 25) lowSteps++;
    minCharge = Math.min(minCharge, p.charge);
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
    for (const ev of g.drainEvents()) {
      if (ev.type === 'ember') embers++;
      if (ev.type === 'pulse') pulses++;
    }
  }
  return {
    seed, firstBoon, wave: g.wave, state: g.state,
    readyPct: Number((100 * status.ready / 3600).toFixed(1)),
    cdPct: Number((100 * status.cooldown / 3600).toFixed(1)),
    chargePct: Number((100 * status.charge / 3600).toFixed(1)),
    zeroChargeSteps, lowSeconds: Number((lowSteps * DT).toFixed(1)),
    minCharge: Number(minCharge.toFixed(1)), embers, pulses,
  };
}

const runs = Array.from({ length: 20 }, (_, i) => runSeed(i + 1));
for (const r of runs) console.log(JSON.stringify(r));
const med = (k) => [...runs.map((r) => r[k]).filter((v) => v !== null && v !== undefined)].sort((a, b) => a - b)[Math.floor(runs.length / 2)];
console.log(`median firstBoon=${med('firstBoon')}s ready=${med('readyPct')}% cd=${med('cdPct')}% chargeGated=${med('chargePct')}% low=${med('lowSeconds')}s min=${med('minCharge')} embers=${med('embers')} pulses=${med('pulses')}`);
console.log(`deaths=${runs.filter((r) => r.state === 'gameover').length} noBoon=${runs.filter((r) => r.firstBoon === null).length} zeroChargeRuns=${runs.filter((r) => r.zeroChargeSteps > 0).length}`);
