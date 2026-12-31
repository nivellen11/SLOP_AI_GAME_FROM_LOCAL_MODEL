import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { BLOOM_FUSE_TIME, BLOOM_BLAST_PLAYER_RADIUS, BLOOM_BLAST_ENEMY_RADIUS } from '../src/game/constants.js';

const mk = (type, x, y, hp) => ({ type, x, y, radius: type === 'bloom' ? 14 : 13, hp, maxHp: hp, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });

function setup() {
  const g = new Game(95); g.startGame(); g.spawnQueue = [];
  g.player.x = 480; g.player.y = 300; g.player.charge = 0; g.player.pulseCd = 99;
  g.player.invuln = 0; g.player.dashTime = 0;
  return g;
}

// Step until the pending fuses have all fired (each fuse is BLOOM_FUSE_TIME).
const burn = (g, steps = 40) => { for (let i = 0; i < steps; i++) g.update(1 / 60, {}); };

test('Q24: fuse duration is pinned and no damage lands before it fires', () => {
  assert.equal(BLOOM_FUSE_TIME, 0.5);
  const g = setup();
  const bloom = mk('bloom', g.player.x + 10, g.player.y, 1);
  g.enemies = [bloom];
  g.damageEnemy(bloom, 1);
  assert.ok(bloom.dead, 'bloom dies immediately');
  assert.equal(g.pendingExplosions.length, 1, 'death schedules one fuse');
  assert.equal(g.pendingExplosions[0].timer, BLOOM_FUSE_TIME);
  assert.equal(g.player.hp, g.player.maxHp, 'no blast damage on the kill step');
  assert.equal(g.drainEvents().filter((e) => e.type === 'explode').length, 0, 'no explode event before the fuse');
  burn(g, 20); // 1/3 s: still fusing
  assert.equal(g.player.hp, g.player.maxHp, 'still no damage mid-fuse');
  assert.equal(g.pendingExplosions.length, 1, 'fuse still pending');
  burn(g, 20); // past 0.5 s total
  assert.equal(g.player.hp, g.player.maxHp - 1, 'blast lands when the fuse fires');
  assert.equal(g.pendingExplosions.length, 0, 'fuse consumed');
});

test('Q24: stepping out of the blast radius during the fuse escapes the blast', () => {
  const g = setup();
  const bloom = mk('bloom', g.player.x + 10, g.player.y, 1);
  g.enemies = [bloom];
  g.damageEnemy(bloom, 1);
  for (let i = 0; i < 35; i++) g.update(1 / 60, { dx: 1, dy: 0 }); // walk east, away from the blast
  assert.ok(Math.abs(g.player.x - bloom.x) > BLOOM_BLAST_PLAYER_RADIUS, 'player outran the blast radius');
  assert.equal(g.player.hp, g.player.maxHp, 'escaped: no blast damage');
  assert.equal(g.pendingExplosions.length, 0, 'fuse still fired, just harmlessly');
});

test('Q24: standing still inside the radius takes the blast at fire time', () => {
  const g = setup();
  const bloom = mk('bloom', g.player.x + 10, g.player.y, 1);
  g.enemies = [bloom];
  g.damageEnemy(bloom, 1);
  burn(g);
  assert.equal(g.player.hp, g.player.maxHp - 1, 'stationary player is hit');
});

test('Q24: chains unfold one fuse at a time, each warning before its damage', () => {
  const g = setup();
  const a = mk('bloom', 200, 200, 1);
  const b = mk('bloom', 240, 200, 3); // 40px from A: inside A's blast
  const c = mk('shade', 320, 200, 99); // 80px from B: outside B's blast? no, 80 is strict-safe; use 75 below
  c.x = 315; // 75px from B: inside B's blast, 115px from A
  g.enemies = [a, b, c];
  g.damageEnemy(a, 1);
  burn(g, 35); // A's fuse only
  assert.ok(b.dead, 'A blast kills B');
  assert.equal(g.pendingExplosions.length, 1, 'B gets its own fuse, not an instant chain');
  assert.equal(c.hp, 99, 'no invisible damage: C untouched until B fires');
  burn(g, 35); // B's fuse
  assert.equal(c.hp, 96, 'B blast damages C after its warning window');
  assert.equal(g.pendingExplosions.length, 0, 'no fuses left');
});

test('Q24: blast radii still align with the warning rings (strict <)', () => {
  assert.equal(BLOOM_BLAST_PLAYER_RADIUS, 72);
  assert.equal(BLOOM_BLAST_ENEMY_RADIUS, 80);
  const g = setup();
  const edge = mk('bloom', g.player.x + BLOOM_BLAST_PLAYER_RADIUS, g.player.y, 1);
  g.enemies = [edge];
  g.damageEnemy(edge, 1);
  burn(g);
  assert.equal(g.player.hp, g.player.maxHp, 'player exactly at the ring edge is safe');
});
