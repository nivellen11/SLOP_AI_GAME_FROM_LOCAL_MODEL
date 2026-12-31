// Q48 bisect (measurement only): pulse+cross fires 2/2/1 isolated, 0 in
// full loadout. Add one other attack at a time, seeds 1-3, 180 s.
import { Game, BRAZIERS } from '../src/game/game.js';

function botStep(g) {
  if (g.state === 'boon') {
    g.chooseBoon(['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0]);
    return;
  }
  if (g.state !== 'playing') return;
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
  g.update(1 / 60, { dx, dy, pulse: true, dash: true });
  g.drainEvents();
}

for (const extra of [null, 'flare', 'lash', 'sunfall', 'sunshot', 'javelin', 'breaker', 'ring', 'farfall', 'spark']) {
  const fires = [];
  for (const seed of [1, 2, 3]) {
    const g = new Game(seed);
    g.startGame();
    g.setActiveAttacks(['pulse', 'cross', ...(extra ? [extra] : [])]);
    for (let i = 0; i < 60 * 180; i++) {
      if (g.state !== 'playing' && g.state !== 'boon') break;
      botStep(g);
    }
    fires.push(g.attackStats.cross?.fires ?? 0);
  }
  console.log(`pulse+cross${extra ? '+' + extra : ''}: cross fires seeds 1-3 = ${fires.join('/')}`);
}
