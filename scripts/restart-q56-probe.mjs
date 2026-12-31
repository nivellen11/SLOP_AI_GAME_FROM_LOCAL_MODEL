// Q56 restart-integrity probe (measurement only).
// Play a dirty run (boons taken, entities spawned, cooldowns hot),
// restart the SAME Game instance with the same seed, then diff a
// snapshot against a fresh Game(seed) started identically: any field
// that survives restart but not construction is a leak. Usage:
// node scripts/restart-q56-probe.mjs
import { Game, BRAZIERS } from '../src/game/game.js';

const DT = 1 / 60;

function dirtyRun(g) {
  g.startGame(42);
  for (let i = 0; i < 150 * 60; i++) {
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
  const p = g.player;
  return {
    state: g.state, time: g.time, tick: g.tick, score: g.score, kills: g.kills,
    wave: g.wave, enemies: g.enemies.length, embers: g.embers.length,
    particles: g.particles.length, spawnQueue: g.spawnQueue.length,
    spawnTimer: g.spawnTimer, attackStats: Object.keys(g.attackStats).sort(),
    chargeLedger: g.chargeLedger, lastChargeLoss: g.lastChargeLoss,
    activeAttacks: g.activeAttacks, offeredBoons: g.offeredBoons,
    boonCounts: g.boonCounts, event: g.event,
    player: JSON.parse(JSON.stringify(p)),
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

const dirty = dirtyRun(new Game(42));
console.log('dirty end:', dirty.state, 'wave', dirty.wave, 'kills', dirty.kills, 'boons', JSON.stringify(dirty.boonCounts));
dirty.startGame(42);
const restarted = snapshot(dirty);
const fresh = new Game(42);
fresh.startGame(42);
const baseline = snapshot(fresh);
const keys = new Set([...Object.keys(restarted), ...Object.keys(baseline)]);
let diffs = 0;
for (const k of keys) {
  const a = JSON.stringify(restarted[k]), b = JSON.stringify(baseline[k]);
  if (a !== b) { diffs++; console.log('DIFF', k, 'restarted=', a, 'fresh=', b); }
}
console.log(diffs === 0 ? 'PASS: restart snapshot identical to fresh start' : `FAIL: ${diffs} differing field(s)`);
