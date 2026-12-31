// Q57: boss transitions, forced waves 5/10/15 (seeds 1-20, flee/brazier
// bot like boss-death-probe, 180 s cap). Records boss spawn distance to
// the player, hurts within 1 s of a boss spawn, enrage timing, summons,
// boss-present hurts and deaths. Waves 10/15 are never reached by the
// natural 180 s bot, so they are forced via startWave().
import { Game, BRAZIERS } from '../src/game/game.js';

const BOSS_TYPES = ['warden', 'husk', 'pyre'];
for (const wave of [5, 10, 15]) {
  let deaths = 0, bossSpawnClose = 0, spawnHurts = 0, enrages = 0, summons = 0;
  let bossPresentHurts = 0, totalHurts = 0, cleared = 0, spawnDists = [];
  for (let seed = 1; seed <= 20; seed++) {
    const g = new Game(seed);
    g.startGame();
    g.startWave(wave);
    let lastBossSpawnT = -99, bossSeen = false, enragedSeen = false;
    const before = { kills: 0 };
    for (let i = 0; i < 60 * 180; i++) {
      if (g.state === 'boon') { g.chooseBoon(g.offeredBoons[0]); break; }
      if (g.state !== 'playing') break;
      const p = g.player;
      const bossNow = g.enemies.find((e) => BOSS_TYPES.includes(e.type) && !e.dead);
      if (bossNow && !bossSeen) {
        bossSeen = true;
        const d = Math.hypot(bossNow.x - p.x, bossNow.y - p.y);
        spawnDists.push(Number(d.toFixed(1)));
        if (d < 160) bossSpawnClose++;
        lastBossSpawnT = g.time;
      }
      if (bossNow && bossNow.enraged && !enragedSeen) { enragedSeen = true; enrages++; }
      const hpBefore = p.hp;
      const summonBefore = g.enemies.length;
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
      if (g.enemies.length > summonBefore && bossNow) summons += g.enemies.length - summonBefore;
      if (p.hp < hpBefore) {
        totalHurts++;
        if (bossNow) bossPresentHurts++;
        if (g.time - lastBossSpawnT <= 1) spawnHurts++;
      }
    }
    if (g.state === 'gameover') deaths++;
    if (g.state === 'boon') cleared++;
    void before;
  }
  spawnDists.sort((a, b) => a - b);
  console.log(`wave ${wave}: deaths ${deaths}/20 cleared ${cleared} bossSpawnClose(<160) ${bossSpawnClose} minSpawnDist ${spawnDists[0]} medianSpawnDist ${spawnDists[10]} hurtsWithin1sOfSpawn ${spawnHurts} enrages ${enrages} summons ${summons} bossPresentHurts ${bossPresentHurts}/${totalHurts}`);
}
