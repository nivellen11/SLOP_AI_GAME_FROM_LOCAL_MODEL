// Q30 diagnostic (measurement only): does the Stormkeeper spaced-hop
// bonus ever trigger under realistic flee-bot play? Spark-only loadout,
// flee nearest enemy / brazier below 25%, seeds 1-20 x 180s at 60Hz,
// Arc Web x2. Wraps damageEnemy: with only spark active every call is
// a spark hit; consecutive calls within one update() are one chain,
// and hypot(knockDx, knockDy) is the hop distance exactly as doSpark
// measures it (previous target post-knockback, target pre-knockback).
// Usage: node scripts/stormkeeper-q30-probe.mjs
import { Game, BRAZIERS } from '../src/game/game.js';

const DT = 1 / 60;
const hopDistances = [];
let sparkFires = 0, hopCount = 0, fullDamageHops = 0;

for (let seed = 1; seed <= 20; seed++) {
  const g = new Game(seed);
  g.startGame();
  g.setActiveAttacks(['spark']);
  g.boonCounts['arc-web'] = 2;
  const orig = g.damageEnemy.bind(g);
  let batch = [];
  // Spark calls pass SPARK_KNOCKBACK (12, knockbackMult 1 here); dash
  // strikes pass DASH_KNOCKBACK 30 and would contaminate the chain.
  g.damageEnemy = (enemy, amount, knockDx = 0, knockDy = 0, knockForce = 0) => {
    if (knockForce === 12) batch.push({ amount, d: Math.hypot(knockDx, knockDy) });
    return orig(enemy, amount, knockDx, knockDy, knockForce);
  };
  for (let i = 0; i < 180 * 60; i++) {
    if (g.state === 'boon') { g.chooseBoon(g.offeredBoons[0]); continue; }
    if (g.state !== 'playing') break;
    const p = g.player;
    let dx = 0, dy = 0;
    if (p.charge < 25) {
      const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
      dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
    } else if (g.enemies.length) {
      const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
      dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
      if (dx === 0) dx = 1;
    }
    batch = [];
    g.update(DT, { dx, dy, pulse: true, dash: true });
    if (batch.length) {
      sparkFires++;
      for (const h of batch.slice(1)) {
        hopCount++;
        hopDistances.push(h.d);
        if (h.amount === 2) fullDamageHops++;
      }
    }
    g.drainEvents();
  }
}
hopDistances.sort((a, b) => a - b);
const frac = (t) => `${(100 * hopDistances.filter((d) => d >= t).length / hopCount).toFixed(1)}%`;
console.log(`sparkFires=${sparkFires} hops=${hopCount} fullDamageHops=${fullDamageHops}`);
console.log(`hop distance: min=${hopDistances[0].toFixed(1)} p25=${hopDistances[Math.floor(hopDistances.length * 0.25)].toFixed(1)} median=${hopDistances[Math.floor(hopDistances.length / 2)].toFixed(1)} p75=${hopDistances[Math.floor(hopDistances.length * 0.75)].toFixed(1)} max=${hopDistances[hopDistances.length - 1].toFixed(1)}`);
console.log(`fraction >=60px (current threshold): ${frac(60)}; >=45px: ${frac(45)}; >=40px: ${frac(40)}; >=35px: ${frac(35)}; >=30px: ${frac(30)}`);
