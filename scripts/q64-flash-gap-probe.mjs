// Q64 probe: do flare / lash / spark / reprisal fires leave any render
// flash, the way every other attack does? Isolated loadouts (setActiveAttacks),
// non-lethal hp=99 enemies so a kill burst cannot mask the answer.
import { Game } from '../src/game/game.js';

const DT = 1 / 60;
const mk = (g, dx, dy = 0, hp = 99) => ({
  type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp, maxHp: 99,
  speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
});
const fresh = (attacks, { pulseCd = 0 } = {}) => {
  const g = new Game(31);
  g.startGame();
  g.spawnQueue = [];
  g.setActiveAttacks(attacks);
  g.player.pulseCd = pulseCd;
  g.player.charge = 100;
  g.player.invuln = 0;
  return g;
};
const flashOf = (g, field) => g[field];

// Flare: needs pulse on cooldown, >=2 enemies in FLARE_RANGE.
{
  const g = fresh(['flare'], { pulseCd: 1 });
  const a = mk(g, 100), b = mk(g, 120, 20);
  g.enemies.push(a, b);
  g.update(DT, {});
  const fired = g.drainEvents().some((ev) => ev.type === 'flare');
  console.log(`flare: fired=${fired} flareFlash=${flashOf(g, 'flareFlash')} (want >0)`);
}
// Spark: pulse-ready step, no other attacks.
{
  const g = fresh(['spark']);
  g.enemies.push(mk(g, 150), mk(g, 230));
  g.update(DT, {});
  const fired = g.drainEvents().some((ev) => ev.type === 'spark');
  console.log(`spark: fired=${fired} sparkFlash=${flashOf(g, 'sparkFlash')} (want >0)`);
}
// Lash: pulse on cooldown, weakened targets.
{
  const g = fresh(['lash'], { pulseCd: 1 });
  const a = mk(g, 80, 0, 2), b = mk(g, 100, 30, 1);
  g.enemies.push(a, b);
  g.update(DT, {});
  const fired = g.drainEvents().some((ev) => ev.type === 'lash');
  console.log(`lash: fired=${fired} lashFlash=${flashOf(g, 'lashFlash')} (want >0)`);
}
// Reprisal: reactive from hurtPlayer; enemy inside reprisalRadius.
{
  const g = fresh(['reprisal']);
  g.enemies.push(mk(g, 60));
  g.hurtPlayer(1, g.player.x + 60, g.player.y);
  const fired = g.drainEvents().some((ev) => ev.type === 'reprisal');
  console.log(`reprisal: fired=${fired} reprisalFlash=${flashOf(g, 'reprisalFlash')} (want >0)`);
}
// Control: pulse leaves pulseFlash.
{
  const g = fresh(['pulse']);
  g.enemies.push(mk(g, 80));
  g.update(DT, {});
  console.log(`pulse (control): pulseFlash=${flashOf(g, 'pulseFlash')} (want >0)`);
}
