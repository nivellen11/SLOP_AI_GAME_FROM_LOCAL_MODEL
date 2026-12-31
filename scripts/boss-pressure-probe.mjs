// Q25 probe (measurement only): boss-wave pressure on seeds 1-20.
// Fresh Game per boss wave (5 Warden / 10 Husk / 15 Pyre), flee-nearest /
// brazier-below-25% bot, pulse+dash every step, 120 s at 60 Hz. Records
// summon spawn distances (esp. when the boss is close), hurt events with
// the pre-step threat cluster, and deaths. Usage: node scripts/boss-pressure-probe.mjs
import { Game, BRAZIERS } from '../src/game/game.js';

const median = (xs) => (xs.length ? [...xs].sort((a, b) => a - b)[xs.length >> 1] : null);
const MIN = 80; // BOSS_SUMMON_MIN_PLAYER_DIST

function run(wave, seed) {
  const g = new Game(seed);
  g.startGame();
  g.startWave(wave);
  const origSpawn = g.spawnEnemy.bind(g);
  const summons = []; // {type, playerDist, bossDist}
  g.spawnEnemy = (type, near = null, ...rest) => {
    const before = g.enemies.length;
    origSpawn(type, near, ...rest);
    if (near && g.enemies.length > before) {
      const e = g.enemies[g.enemies.length - 1];
      summons.push({ type, playerDist: Math.hypot(e.x - g.player.x, e.y - g.player.y), bossDist: Math.hypot(e.x - near.x, e.y - near.y) });
    }
  };
  let hurts = 0, hurtInCluster = 0, hurtBossClose = 0, deaths = 0;
  let steps = 0;
  for (let i = 0; i < 60 * 120; i++) {
    if (g.state === 'boon') { g.chooseBoon(g.offeredBoons[0]); continue; }
    if (g.state !== 'playing') break;
    const p = g.player;
    const preNear = g.enemies.filter((e) => !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 70).length;
    const boss = g.enemies.find((e) => e.type === 'warden' || e.type === 'husk' || e.type === 'pyre');
    const bossDist = boss ? Math.hypot(boss.x - p.x, boss.y - p.y) : Infinity;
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
    steps++;
    for (const ev of g.drainEvents()) {
      if (ev.type === 'hurt') {
        hurts++;
        if (preNear >= 2) hurtInCluster++;
        if (bossDist < 100) hurtBossClose++;
      }
    }
  }
  if (g.state === 'gameover') deaths = 1;
  return { wave, seed, finalState: g.state, steps, hurts, hurtInCluster, hurtBossClose, deaths,
    summons: summons.length,
    summonBelowMin: summons.filter((s) => s.playerDist < MIN).length,
    summonBelow60: summons.filter((s) => s.playerDist < 60).length,
    summonMinDist: summons.length ? Math.min(...summons.map((s) => s.playerDist)) : null,
    summonMedianDist: median(summons.map((s) => s.playerDist)),
    closeBossSummons: summons.filter((s) => s.playerDist < MIN).length,
    kills: g.kills };
}

for (const wave of [5, 10, 15]) {
  const runs = Array.from({ length: 20 }, (_, i) => run(wave, i + 1));
  const sum = (k) => runs.reduce((s, r) => s + r[k], 0);
  console.log(`wave ${wave}: deaths ${sum('deaths')}/20 hurts ${sum('hurts')} (cluster>=2 threats ${sum('hurtInCluster')}, boss<100px ${sum('hurtBossClose')}) summons ${sum('summons')} below80 ${sum('summonBelowMin')} below60 ${sum('summonBelow60')} worstDist ${Math.min(...runs.map((r) => r.summonMinDist ?? Infinity))?.toFixed(1)} medianDist ${median(runs.flatMap((r) => []) ) ?? ''} kills median ${median(runs.map((r) => r.kills))} steps median ${median(runs.map((r) => r.steps))}`);
}
