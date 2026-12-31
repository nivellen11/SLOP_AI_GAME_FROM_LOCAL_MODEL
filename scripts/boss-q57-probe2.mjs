// Q57 v2: hurt attribution around boss spawn. Forced waves 5/10/15 vs
// non-boss controls 4/9/14 (same add-density family, no boss). Records
// hurts in the first 1 s after the boss first appears, split by whether
// the pre-step nearest enemy was the boss, plus total hurts and deaths.
import { Game, BRAZIERS } from '../src/game/game.js';

const BOSS_TYPES = ['warden', 'husk', 'pyre'];
function run(wave) {
  let deaths = 0, firstSecHurts = 0, firstSecBossNearest = 0, totalHurts = 0, bossSeenRuns = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const g = new Game(seed);
    g.startGame();
    g.startWave(wave);
    let firstBossT = -99;
    for (let i = 0; i < 60 * 180; i++) {
      if (g.state === 'boon') break;
      if (g.state !== 'playing') break;
      const p = g.player;
      const bossNow = g.enemies.find((e) => BOSS_TYPES.includes(e.type) && !e.dead);
      const near = g.enemies.filter((e) => !e.dead)
        .map((e) => ({ type: e.type, d: Math.hypot(e.x - p.x, e.y - p.y) }))
        .sort((a, b) => a.d - b.d)[0] ?? null;
      if (bossNow && firstBossT < 0) { firstBossT = g.time; bossSeenRuns++; }
      const hpBefore = p.hp;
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
      g.drainEvents();
      if (p.hp < hpBefore) {
        totalHurts++;
        if (firstBossT >= 0 && g.time - firstBossT <= 1) {
          firstSecHurts++;
          if (near && BOSS_TYPES.includes(near.type)) firstSecBossNearest++;
        }
      }
    }
    if (g.state === 'gameover') deaths++;
  }
  return { deaths, bossSeenRuns, firstSecHurts, firstSecBossNearest, totalHurts };
}
for (const wave of [4, 5, 9, 10, 14, 15]) {
  const r = run(wave);
  console.log(`wave ${wave}: deaths ${r.deaths}/20 bossSeen ${r.bossSeenRuns} firstSecHurts ${r.firstSecHurts} (boss-nearest ${r.firstSecBossNearest}) totalHurts ${r.totalHurts}`);
}
