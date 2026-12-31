// Q31 Stormkeeper probe: why does stormkeeper take more hurts than the
// ember-magnet control despite more kills? Counts spark fires and hits
// per fire (chain utilization), pulse fires, ember pickups and hurts for
// both builds, seeds 1-20, 180 s each at 60 Hz, same bot/grants as
// scripts/stormkeeper-q30-comparison.mjs.
// Usage: node scripts/stormkeeper-q31-probe.mjs
import { Game, BRAZIERS } from '../src/game/game.js';
import { SPARK_COST, SPARK_COST_ARC_WEB } from '../src/game/constants.js';

const DT = 1 / 60;
const BUILDS = {
  control: ['bright-pulse', 'bright-pulse', 'ember-magnet', 'ember-magnet'],
  stormkeeper: ['bright-pulse', 'bright-pulse', 'arc-web', 'arc-web'],
};

function runSeed(seed, grants) {
  const g = new Game(seed);
  g.startGame();
  for (const id of grants) g.applyBoon(id);
  const c = { sparkFires: 0, sparkHits: 0, sparkHit1: 0, pulseFires: 0, pulseHits: 0, embers: 0, hurts: 0, lowCharge: 0 };
  for (let i = 0; i < 180 * 60; i++) {
    if (g.state === 'boon') {
      const pick = ['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0];
      g.chooseBoon(pick);
      continue;
    }
    if (g.state !== 'playing') break;
    const p = g.player;
    if (p.charge < 25) c.lowCharge += DT;
    let dx = 0, dy = 0;
    if (p.charge < 25) {
      const b = BRAZIERS.reduce((a, cc) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(cc.x - p.x, cc.y - p.y) ? a : cc);
      dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
    } else if (g.enemies.length) {
      const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
      dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
      if (dx === 0) dx = 1;
    }
    g.update(DT, { dx, dy, pulse: true, dash: true });
    for (const ev of g.drainEvents()) {
      if (ev.type === 'spark') { c.sparkFires++; c.sparkHits += ev.hit; if (ev.hit === 1) c.sparkHit1++; }
      else if (ev.type === 'pulse') { c.pulseFires++; c.pulseHits += ev.hit; }
      else if (ev.type === 'ember') c.embers++;
      else if (ev.type === 'hurt') c.hurts++;
    }
  }
  return { ...c, kills: g.kills, wave: g.wave, finalState: g.state, lowCharge: Number(c.lowCharge.toFixed(1)) };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
for (const [name, grants] of Object.entries(BUILDS)) {
  const runs = Array.from({ length: 20 }, (_, i) => runSeed(i + 1, grants));
  const tot = (k) => runs.reduce((s, r) => s + r[k], 0);
  console.log(`${name}: deaths=${runs.filter((r) => r.finalState === 'gameover').length}/20 kills=${tot('kills')} hurts=${tot('hurts')} medianWave=${median(runs.map((r) => r.wave))} medianLowCharge=${median(runs.map((r) => r.lowCharge))}s`);
  const unitCost = grants.includes('arc-web') ? SPARK_COST_ARC_WEB : SPARK_COST;
  console.log(`  spark fires=${tot('sparkFires')} hits=${tot('sparkHits')} hits/fire=${(tot('sparkHits') / Math.max(1, tot('sparkFires'))).toFixed(2)} hit1-only=${tot('sparkHit1')} (${Math.round(100 * tot('sparkHit1') / Math.max(1, tot('sparkFires')))}%) charge-on-spark=${tot('sparkFires') * unitCost}`);
  console.log(`  pulse fires=${tot('pulseFires')} hits=${tot('pulseHits')} embers=${tot('embers')}`);
}
