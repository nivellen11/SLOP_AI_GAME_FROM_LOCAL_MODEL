// Q14 Pyromancer measurement (deterministic, no RNG draws after setup).
// Kills one bloom by burn-like damage and counts what the blast chain
// reaches: grouped blooms spaced 50px apart (inside BLOOM_BLAST_ENEMY_RADIUS)
// chain into each other; isolated blooms spaced 200px apart cannot.
// A shade 50px past the last bloom only takes damage if the chain
// propagates through every bloom. Reports explosions, kills and shade HP
// lost for both layouts, so a chain cap can be judged against the
// uncapped baseline. Usage: node scripts/pyromancer-comparison.mjs
import { Game } from '../src/game/game.js';

function mk(type, x, y, hp) {
  return { type, x, y, radius: type === 'bloom' ? 14 : 13, hp, maxHp: hp, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
}

function run(layout) {
  const g = new Game(95); g.startGame(); g.spawnQueue = [];
  g.player.x = 480; g.player.y = 300; g.player.invuln = 99; // isolate chain damage from player hits
  const xs = layout === 'grouped' ? [100, 150, 200, 250, 300, 350, 400, 450] : [60, 260, 460, 660, 860];
  const blooms = xs.map((x, i) => mk('bloom', x, 150, i === 0 ? 1 : 3));
  const shade = mk('shade', xs[xs.length - 1] + 50, 150, 99);
  g.enemies = [...blooms, shade];
  g.damageEnemy(blooms[0], 1); // burn-like kill of the first bloom
  return {
    layout,
    blooms: blooms.length,
    explosions: g.drainEvents().filter((e) => e.type === 'explode').length,
    kills: g.kills,
    shadeDamage: 99 - shade.hp,
    bloomsDead: blooms.filter((b) => b.dead).length,
  };
}

for (const layout of ['grouped', 'isolated']) console.log(JSON.stringify(run(layout)));
