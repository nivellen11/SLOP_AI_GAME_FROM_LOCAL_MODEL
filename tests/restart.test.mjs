import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, BRAZIERS } from '../src/game/game.js';

// Q56: restart integrity (run stability, outside the ring family).
// Probe scripts/restart-q56-probe.mjs: after a dirty 150 s run (wave 5,
// 98 kills, four boon stacks), startGame(42) on the same instance
// produced a snapshot identical to a fresh Game(42) started with the
// same seed — including RNG position. The boon-draft audit in the
// same probe (2000 rolls per pool) also held every invariant already
// pinned in tests/game.test.mjs, so no balance change was made.
// This test pins the restart-equality invariant with a shorter
// dirty run; if reset() ever drops a field, restart diverges here.
const DT = 1 / 60;

function dirtyRun(g, seconds) {
  g.startGame(42);
  for (let i = 0; i < seconds * 60; i++) {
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
    g.update(DT, { dx, dy, pulse: true, dash: true });
    g.drainEvents();
  }
  return g;
}

function snapshot(g) {
  return {
    state: g.state, time: g.time, tick: g.tick, score: g.score, kills: g.kills,
    wave: g.wave, enemies: g.enemies.length, embers: g.embers.length,
    particles: g.particles.length, spawnQueue: g.spawnQueue.length,
    spawnTimer: g.spawnTimer, attackStats: Object.keys(g.attackStats).sort(),
    chargeLedger: g.chargeLedger, lastChargeLoss: g.lastChargeLoss,
    activeAttacks: g.activeAttacks, offeredBoons: g.offeredBoons,
    boonCounts: g.boonCounts, event: g.event,
    player: JSON.parse(JSON.stringify(g.player)),
    relics: g.relics.map((r) => r.id).sort(),
    ownedRelics: [...g.ownedRelics].sort(),
    trail: g.trail.length, puddles: g.puddles.length, rings: g.rings.length,
    projectiles: g.projectiles.length, javelins: g.javelins.length,
    pendingEcho: g.pendingEcho, pendingEchoCount: g.pendingEchoCount,
    pendingExplosions: g.pendingExplosions.length, blastChainDepth: g.blastChainDepth,
    metaBonuses: g.metaBonuses, lanternId: g.lanternId,
    unlockedBoons: [...g.unlockedBoons].sort(),
    rngState: g.getRngState(),
  };
}

test('Q56 restart: same-seed restart matches a fresh start exactly', () => {
  const dirty = dirtyRun(new Game(42), 120);
  // Sanity: the dirty run really accumulated state to leak.
  assert.ok(dirty.kills > 20, `dirty run kills ${dirty.kills}`);
  assert.ok(Object.keys(dirty.boonCounts).length > 0, 'dirty run took boons');
  dirty.startGame(42);
  const fresh = new Game(42);
  fresh.startGame(42);
  assert.deepEqual(snapshot(dirty), snapshot(fresh));
});
