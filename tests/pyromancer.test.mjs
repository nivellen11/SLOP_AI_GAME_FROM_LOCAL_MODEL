import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { BLOOM_CHAIN_MAX_DEPTH, BLOOM_BLAST_DAMAGE, BLOOM_BLAST_ENEMY_RADIUS } from '../src/game/constants.js';

const mk = (type, x, y, hp) => ({ type, x, y, radius: type === 'bloom' ? 14 : 13, hp, maxHp: hp, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });

function setup() {
  const g = new Game(95); g.startGame(); g.spawnQueue = [];
  g.player.x = 480; g.player.y = 300; g.player.invuln = 99; // isolate chain damage from player hits
  return g;
}

// Q24: kills start 0.5s fuses, so step until every fuse (root + capped
// chain) has fired; auto-attacks are held off by emptying the charge.
const burn = (g, steps = 125) => {
  g.player.charge = 0; g.player.pulseCd = 99;
  for (let i = 0; i < steps; i++) g.update(1 / 60, {});
};

test('Q14: chain depth cap is pinned', () => {
  assert.equal(BLOOM_CHAIN_MAX_DEPTH, 3);
});

test('Q14: grouped blooms chain, but one kill detonates at most the cap', () => {
  const g = setup();
  const xs = [100, 150, 200, 250, 300, 350, 400, 450]; // 50px apart, inside blast radius
  const blooms = xs.map((x, i) => mk('bloom', x, 150, i === 0 ? 1 : BLOOM_BLAST_DAMAGE));
  const shade = mk('shade', 500, 150, 99);
  g.enemies = [...blooms, shade];
  g.damageEnemy(blooms[0], 1); // burn-like kill of the first bloom
  burn(g);
  assert.equal(g.drainEvents().filter((e) => e.type === 'explode').length, BLOOM_CHAIN_MAX_DEPTH, 'capped at BLOOM_CHAIN_MAX_DEPTH explosions');
  assert.equal(blooms.filter((b) => b.dead).length, BLOOM_CHAIN_MAX_DEPTH + 1, 'the bloom past the cap still dies from the last blast, without detonating');
  assert.ok(blooms.slice(BLOOM_CHAIN_MAX_DEPTH + 1).every((b) => !b.dead), 'blooms past the blast\'s reach survive');
  assert.equal(shade.hp, 99, 'no blast reaches past the cap');
});

test('Q14: isolated blooms do not chain', () => {
  const g = setup();
  const blooms = [60, 260, 460, 660, 860].map((x, i) => mk('bloom', x, 150, i === 0 ? 1 : BLOOM_BLAST_DAMAGE));
  g.enemies = blooms;
  g.damageEnemy(blooms[0], 1);
  burn(g);
  assert.equal(g.drainEvents().filter((e) => e.type === 'explode').length, 1);
  assert.equal(blooms.filter((b) => b.dead).length, 1);
  assert.ok(200 > BLOOM_BLAST_ENEMY_RADIUS, 'spacing is beyond blast reach');
});

test('Q14: short chains still propagate while playing', () => {
  const g = setup();
  const a = mk('bloom', 100, 150, 1);
  const b = mk('bloom', 140, 150, BLOOM_BLAST_DAMAGE);
  const c = mk('shade', 180, 150, 99);
  g.enemies = [a, b, c];
  g.damageEnemy(a, 1);
  burn(g);
  assert.equal(g.drainEvents().filter((e) => e.type === 'explode').length, 2, 'root + one chained explosion');
  assert.equal(c.hp, 99 - BLOOM_BLAST_DAMAGE, 'chained blast from B reaches C');
});

test('Q14: cap resets between independent kills', () => {
  const g = setup();
  const xs = [100, 150, 200, 250, 300, 350, 400, 450];
  const blooms = xs.map((x, i) => mk('bloom', x, 150, i === 0 ? 1 : BLOOM_BLAST_DAMAGE));
  g.enemies = blooms;
  g.damageEnemy(blooms[0], 1);
  burn(g);
  const first = g.drainEvents().filter((e) => e.type === 'explode').length;
  assert.equal(g.blastChainDepth, 0, 'depth unwinds after the chain');
  // A later, independent kill far away explodes normally.
  const lone = mk('bloom', 60, 300, 1); // >80px from every survivor
  g.enemies = [...g.enemies, lone];
  g.damageEnemy(lone, 1);
  burn(g, 35);
  const second = g.drainEvents().filter((e) => e.type === 'explode').length;
  assert.equal(first, BLOOM_CHAIN_MAX_DEPTH);
  assert.equal(second, 1, 'independent kill is not suppressed by the earlier chain');
});
