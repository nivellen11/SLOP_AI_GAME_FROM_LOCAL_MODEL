// Q37 first-minute brazier legibility probe (measurement only).
// Default pool, no grants. Bot flees nearest enemy only (no brazier
// seeking), pulse+dash every step. Records: spawn->nearest-brazier
// distance, first boon time, first <=25% charge crossing, min charge,
// time inside a refuel ring, and charge at 60 s. Usage: node scripts/brazier-q37-probe.mjs
import { Game, BRAZIERS } from '../src/game/game.js';

const DT = 1 / 60;
const nearestBrazier = (p) => BRAZIERS.reduce((a, c) =>
  Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);

function runSeed(seed, maxSeconds = 60) {
  const g = new Game(seed);
  g.startGame();
  const spawnDist = Math.hypot(nearestBrazier(g.player).x - g.player.x,
    nearestBrazier(g.player).y - g.player.y);
  let firstBoon = null, firstLow = null, minCharge = Infinity, insideSeconds = 0, elapsed = 0;
  for (let i = 0; i < maxSeconds * 60; i++) {
    if (g.state === 'boon') {
      if (firstBoon === null) firstBoon = Number(elapsed.toFixed(1));
      g.chooseBoon(g.offeredBoons[0]);
      continue;
    }
    if (g.state !== 'playing') break;
    elapsed += DT;
    const p = g.player;
    if (p.charge <= 25 && firstLow === null) firstLow = Number(elapsed.toFixed(1));
    minCharge = Math.min(minCharge, p.charge);
    if (BRAZIERS.some((b) => Math.hypot(b.x - p.x, b.y - p.y) < 72 + p.radius)) insideSeconds += DT;
    let dx = 0, dy = 0;
    if (g.enemies.length) {
      const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
      dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
      if (dx === 0) dx = 1;
    }
    g.update(DT, { dx, dy, pulse: true, dash: true });
    g.drainEvents();
  }
  return { seed, spawnDist: Number(spawnDist.toFixed(1)), firstBoon, firstLow,
    minCharge: Number(minCharge.toFixed(1)), insideSeconds: Number(insideSeconds.toFixed(1)),
    finalState: g.state, wave: g.wave, charge60: Number(g.player.charge.toFixed(1)) };
}

const runs = [1, 7, 42].map((s) => runSeed(s));
for (const r of runs) console.log(JSON.stringify(r));
const med = (k) => [...runs.map((r) => r[k]).filter((v) => v !== null)].sort((a, b) => a - b)[1];
console.log(`median firstBoon=${med('firstBoon')}s firstLow=${med('firstLow')}s minCharge=${med('minCharge')} charge60=${med('charge60')}`);
