import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { ARENA_W, ARENA_H, ENEMY_TYPES, SPAWN_MIN_PLAYER_DIST } from '../src/game/constants.js';

// Q57: boss transitions are fair — spawns never land point-blank, a wave
// change drops in-flight shots, and a lone boss (even enraged) cannot
// catch a player walking away in open space. Measurement-only iteration:
// scripts/boss-q57-probe.mjs (forced waves 5/10/15, min spawn distance
// 196-286 px, 0 first-second boss-nearest hurts) and
// scripts/boss-alone-q57-probe.mjs (corner-pinning was a bot artefact;
// speed math: player 220 vs boss 36-48, enraged 54-72).

test('boss spawns stay at least SPAWN_MIN_PLAYER_DIST from the player', () => {
  const spots = [
    [ARENA_W / 2, ARENA_H / 2],
    [14, 14], [ARENA_W - 14, ARENA_H - 14],
    [ARENA_W - 14, 14], [14, ARENA_H - 14],
  ];
  for (const type of ['warden', 'husk', 'pyre']) {
    for (let seed = 1; seed <= 20; seed++) {
      for (const [px, py] of spots) {
        const g = new Game(seed);
        g.startGame();
        g.player.x = px; g.player.y = py;
        g.spawnEnemy(type);
        const boss = g.enemies[g.enemies.length - 1];
        assert.ok(
          Math.hypot(boss.x - px, boss.y - py) >= SPAWN_MIN_PLAYER_DIST,
          `${type} seed ${seed} at (${px},${py}): spawn distance ${Math.hypot(boss.x - px, boss.y - py).toFixed(1)} < ${SPAWN_MIN_PLAYER_DIST}`,
        );
      }
    }
  }
});

test('startWave clears in-flight projectiles and javelins and queues the boss', () => {
  for (const [wave, boss] of [[5, 'warden'], [10, 'husk'], [15, 'pyre']]) {
    const g = new Game(3);
    g.startGame();
    g.projectiles = [{ x: 1, y: 1 }];
    g.javelins = [{ x: 2, y: 2 }];
    g.startWave(wave);
    assert.equal(g.projectiles.length, 0, `wave ${wave} clears projectiles`);
    assert.equal(g.javelins.length, 0, `wave ${wave} clears javelins`);
    assert.equal(g.spawnTimer, 0.5, `wave ${wave} first spawn after 0.5 s`);
    assert.ok(g.spawnQueue.includes(boss), `wave ${wave} queue contains ${boss}`);
  }
});

test('a lone enraged boss cannot catch a player walking away in open space', () => {
  for (const type of ['warden', 'husk', 'pyre']) {
    const g = new Game(1);
    g.startGame();
    g.spawnQueue = [];
    g.setActiveAttacks([]);
    const def = ENEMY_TYPES[type];
    g.enemies = [{
      type, x: g.player.x, y: g.player.y, radius: def.radius,
      hp: 10, maxHp: def.hp, speed: def.speed, damage: def.damage,
      seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
      summonTimer: 99, enraged: true,
    }];
    g.player.x = ARENA_W / 2 + 100; g.player.y = ARENA_H / 2;
    const hpBefore = g.player.hp;
    for (let i = 0; i < 60 * 5; i++) g.update(1 / 60, { dx: 1, dy: 0, pulse: true, dash: false });
    assert.equal(g.player.hp, hpBefore, `${type} (enraged, ${def.speed * 1.5} px/s) never contacts a fleeing player`);
    assert.ok(g.player.x > ARENA_W / 2 + 200, `${type}: player stayed ahead`);
  }
});
