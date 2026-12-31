// Q35 probe (measurement only): are spitter projectiles dodgeable at
// normal speed, or density-driven? (1) Isolated single/multi-spitter
// dodgeability: stationary vs perpendicular sidestep after the wind-up
// locks. (2) Long runs (seeds 1/7/42, up to 900s, Q29/Q34 flee/brazier
// bot): spit fires, projectile hits, and hits by concurrent wind-ups /
// live projectiles at fire and hit time. No game-logic changes.
import { Game, BRAZIERS } from '../src/game/game.js';

const DT = 1 / 60;
const BUILDS = {
  guardian: ['bright-pulse', 'bright-pulse', 'wide-lantern', 'heavy-lantern'],
  pyromancer: ['bright-pulse', 'bright-pulse', 'thorn-glow', 'thorn-glow'],
  shadowWalker: ['bright-pulse', 'bright-pulse', 'swift-dash', 'swift-dash'],
  stormkeeper: ['bright-pulse', 'bright-pulse', 'arc-web', 'arc-web'],
  emberReaper: ['bright-pulse', 'bright-pulse', 'comet-heart', 'ember-magnet'],
};
const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];

// --- 1. Isolated dodgeability -------------------------------------------
function isolated(spitters, mode, seconds = 12) {
  const g = new Game(41); g.startGame(); g.spawnQueue = [];
  g.setActiveAttacks([]); // isolate: no auto-attack knockback/damage
  g.player.hp = 99; g.player.maxHp = 99;
  g.enemies = spitters.map(([x, y]) => ({ type: 'spitter', x, y, radius: 12, hp: 99, maxHp: 99, speed: 46, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, spitPhase: 0, spitTimer: 0.001, spitDx: 1, spitDy: 0 }));
  let fires = 0, hits = 0;
  const origHurt = g.hurtPlayer.bind(g);
  g.hurtPlayer = (a, x, y, extra) => { const landed = origHurt(a, x, y, extra); if (landed) hits++; return landed; };
  const start = { x: g.player.x, y: g.player.y };
  for (let i = 0; i < seconds * 60 && g.state === 'playing'; i++) {
    const winding = g.enemies.some((e) => e.spitPhase === 1);
    let input = { dx: 0, dy: 0, pulse: false, dash: false };
    if (mode === 'sidestep' && winding) input = { dx: 0, dy: 1, pulse: false, dash: false };
    if (mode === 'sidestep-then-return' && winding) input = { dx: 0, dy: 1, pulse: false, dash: false };
    if (mode === 'sidestep-then-return' && !winding && g.projectiles.length === 0) input = { dx: Math.sign(start.x - g.player.x), dy: Math.sign(start.y - g.player.y), pulse: false, dash: false };
    if (mode === 'flee') input = { dx: Math.sign(g.player.x - 480) || 1, dy: Math.sign(g.player.y - 300) || 1, pulse: false, dash: false };
    g.update(DT, input);
    for (const ev of g.drainEvents()) if (ev.type === 'spit') fires++;
  }
  return { fires, hits, hp: g.player.hp, finalPos: [Math.round(g.player.x), Math.round(g.player.y)] };
}
console.log('isolated single spitter @200px east:');
for (const mode of ['stationary', 'sidestep', 'sidestep-then-return', 'flee']) console.log(`  ${mode}:`, isolated([[680, 300]], mode));
console.log('isolated two spitters @200px east+west:');
for (const mode of ['stationary', 'sidestep', 'sidestep-then-return']) console.log(`  ${mode}:`, isolated([[680, 300], [280, 300]], mode));
console.log('isolated three spitters @200px E/W/N:');
for (const mode of ['stationary', 'sidestep', 'sidestep-then-return']) console.log(`  ${mode}:`, isolated([[680, 300], [280, 300], [480, 100]], mode));

// --- 2. Long runs ---------------------------------------------------------
function runSeed(seed, grants, maxSeconds) {
  const g = new Game(seed); g.startGame();
  for (const id of grants) g.applyBoon(id);
  const fires = [], projHits = [], allHits = [];
  let elapsed = 0;
  const origHurt = g.hurtPlayer.bind(g);
  g.hurtPlayer = (amount, fx, fy, extra) => {
    const before = { t: +elapsed.toFixed(1), wave: g.wave, hp: g.player.hp, charge: Math.round(g.player.charge), windups: g.enemies.filter((e) => e.type === 'spitter' && e.spitPhase === 1).length, projs: g.projectiles.length, spitters: g.enemies.filter((e) => e.type === 'spitter' && !e.dead).length };
    const landed = origHurt(amount, fx, fy, extra);
    if (landed) {
      allHits.push({ ...before, hpDrop: before.hp - g.player.hp });
      const projAt = g.projectiles.map((pr) => ({ d: Math.hypot(pr.x - fx, pr.y - fy) })).sort((a, b) => a.d - b.d)[0];
      if (projAt && projAt.d < 6) projHits.push({ ...before, hpDrop: before.hp - g.player.hp });
    }
    return landed;
  };
  for (let i = 0; i < maxSeconds * 60; i++) {
    if (g.state === 'boon') { g.chooseBoon(['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0]); continue; }
    if (g.state !== 'playing') break;
    elapsed += DT;
    const p = g.player;
    let dx = 0, dy = 0;
    if (p.charge < 25) {
      const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
      dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
    } else if (g.enemies.length) {
      const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
      dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y); if (dx === 0) dx = 1;
    }
    g.update(DT, { dx, dy, pulse: true, dash: true });
    for (const ev of g.drainEvents()) if (ev.type === 'spit') fires.push({ t: +elapsed.toFixed(1), wave: g.wave, windups: g.enemies.filter((e) => e.type === 'spitter' && e.spitPhase === 1).length, projs: g.projectiles.length, spitters: g.enemies.filter((e) => e.type === 'spitter' && !e.dead).length });
  }
  return { seed, survived: +elapsed.toFixed(1), wave: g.wave, kills: g.kills, fires, projHits, allHits };
}
const wanted = process.argv.slice(2);
const all = [];
for (const [name, grants] of Object.entries(BUILDS)) {
  const runs = [1, 7, 42].map((s) => runSeed(s, grants, 900));
  all.push(...runs);
  for (const r of runs) console.log(`  ${name} s${r.seed}: ${r.survived}s w${r.wave} kills${r.kills} fires=${r.fires.length} projHits=${r.projHits.length} allHits=${r.allHits.length}`);
  console.log(`  ${name}: median fires=${median(runs.map((r) => r.fires.length))} projHits=${median(runs.map((r) => r.projHits.length))} allHits=${median(runs.map((r) => r.allHits.length))}`);
}
const totFires = all.reduce((n, r) => n + r.fires.length, 0);
const totProj = all.reduce((n, r) => n + r.projHits.length, 0);
const totAll = all.reduce((n, r) => n + r.allHits.length, 0);
console.log(`ALL: medianSurvival=${median(all.map((r) => r.survived))}s medianWave=${median(all.map((r) => r.wave))} medianKills=${median(all.map((r) => r.kills))}`);
console.log(`ALL fires=${totFires} projHits=${totProj} allHits=${totAll} projHitRate=${totFires ? (totProj / totFires).toFixed(3) : 'n/a'}`);
console.log(`projHits by live projectiles at hit: ${JSON.stringify(all.flatMap((r) => r.projHits).reduce((m, h) => (m[h.projs] = (m[h.projs] ?? 0) + 1, m), {}))}`);
console.log(`projHits by spitters alive at hit: ${JSON.stringify(all.flatMap((r) => r.projHits).reduce((m, h) => (m[h.spitters] = (m[h.spitters] ?? 0) + 1, m), {}))}`);
console.log(`fires by spitters alive at fire: ${JSON.stringify(all.flatMap((r) => r.fires).reduce((m, h) => (m[h.spitters] = (m[h.spitters] ?? 0) + 1, m), {}))}`);
console.log(`projHits by wave: ${JSON.stringify(all.flatMap((r) => r.projHits).reduce((m, h) => (m[h.wave] = (m[h.wave] ?? 0) + 1, m), {}))}`);
