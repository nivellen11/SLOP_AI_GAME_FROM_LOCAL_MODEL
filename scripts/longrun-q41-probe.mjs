// Q41 probe (measurement only): long-run ceiling re-check after Q31/Q38/Q39.
// Same Q29 equal-spend grants, seeds 1/7/42, up to 900 s at 60 Hz. Variants
// differ only in the bot's low-charge movement, to test whether deaths
// are brazier-chase artefacts or steady HP attrition:
//   baseline    flee nearest enemy; seek nearest brazier when charge < 25.
//   threat-first seek brazier only when charge < 25 AND nearest enemy > 70px,
//               else flee nearest (dash always on).
//   low10       brazier-seek threshold 10 instead of 25.
// Usage: node scripts/longrun-q41-probe.mjs [variant...] (default: all)
import { Game, BRAZIERS } from '../src/game/game.js';

const DT = 1 / 60;
const BUILDS = {
  guardian: ['bright-pulse', 'bright-pulse', 'wide-lantern', 'heavy-lantern'],
  pyromancer: ['bright-pulse', 'bright-pulse', 'thorn-glow', 'thorn-glow'],
  shadowWalker: ['bright-pulse', 'bright-pulse', 'swift-dash', 'swift-dash'],
  stormkeeper: ['bright-pulse', 'bright-pulse', 'arc-web', 'arc-web'],
  emberReaper: ['bright-pulse', 'bright-pulse', 'comet-heart', 'ember-magnet'],
};

function nearestEnemy(g) {
  return g.enemies.reduce((a, b) => Math.hypot(a.x - g.player.x, a.y - g.player.y) < Math.hypot(b.x - g.player.x, b.y - g.player.y) ? a : b);
}

function runSeed(seed, grants, mode, maxSeconds = 900) {
  const g = new Game(seed);
  g.startGame();
  for (const id of grants) g.applyBoon(id);
  let hurts = 0, lowChargeHurts = 0, elapsed = 0;
  const hurtTimes = [];
  for (let i = 0; i < maxSeconds * 60; i++) {
    if (g.state === 'boon') {
      const pick = ['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0];
      g.chooseBoon(pick);
      continue;
    }
    if (g.state !== 'playing') break;
    elapsed += DT;
    const p = g.player;
    const seekThreshold = mode === 'low10' ? 10 : 25;
    const enemy = g.enemies.length ? nearestEnemy(g) : null;
    const enemyDist = enemy ? Math.hypot(enemy.x - p.x, enemy.y - p.y) : Infinity;
    let dx = 0, dy = 0;
    const seekBrazier = p.charge < seekThreshold && (mode !== 'threat-first' || enemyDist > 70);
    if (seekBrazier) {
      const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
      dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
    } else if (enemy) {
      dx = Math.sign(p.x - enemy.x); dy = Math.sign(p.y - enemy.y);
      if (dx === 0) dx = 1;
    }
    const chargeBefore = p.charge;
    g.update(DT, { dx, dy, pulse: true, dash: true });
    for (const ev of g.drainEvents()) {
      if (ev.type === 'hurt') { hurts++; hurtTimes.push(+elapsed.toFixed(1)); if (chargeBefore < 25) lowChargeHurts++; }
    }
  }
  const final10 = hurtTimes.filter((t) => t > elapsed - 10).length;
  return { seed, survived: +elapsed.toFixed(1), state: g.state, wave: g.wave, kills: g.kills, hurts, lowChargeHurts, final10 };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const wanted = process.argv.slice(2);
for (const mode of ['baseline', 'threat-first', 'low10']) {
  if (wanted.length && !wanted.includes(mode)) continue;
  const all = [];
  for (const [name, grants] of Object.entries(BUILDS)) {
    const runs = [1, 7, 42].map((s) => runSeed(s, grants, mode));
    all.push(...runs);
    console.log(`${mode} ${name}: medianSurvival=${median(runs.map((r) => r.survived))}s deaths=${runs.filter((r) => r.state === 'gameover').length}/3 medianWave=${median(runs.map((r) => r.wave))} medianKills=${median(runs.map((r) => r.kills))} totalHurts=${runs.reduce((s, r) => s + r.hurts, 0)} lowChHurts=${runs.reduce((s, r) => s + r.lowChargeHurts, 0)} | ${runs.map((r) => `s${r.seed}=${r.survived}s/w${r.wave}/h${r.hurts}/lc${r.lowChargeHurts}/f10${r.final10}`).join(' ')}`);
  }
  console.log(`${mode} ALL: medianSurvival=${median(all.map((r) => r.survived))}s deaths=${all.filter((r) => r.state === 'gameover').length}/${all.length} medianWave=${median(all.map((r) => r.wave))} medianKills=${median(all.map((r) => r.kills))} totalHurts=${all.reduce((s, r) => s + r.hurts, 0)} lowChHurts=${all.reduce((s, r) => s + r.lowChargeHurts, 0)} medianFinal10=${median(all.map((r) => r.final10))}`);
}
