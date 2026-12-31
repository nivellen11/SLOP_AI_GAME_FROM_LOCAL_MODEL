// Q57 v3: lone-boss dodgeability. Boss only (spawnQueue cleared, attacks
// disabled so the boss cannot die), seeds 1-10, 60 s. Flee-nearest bot
// with dash on vs stationary control. Any hurt on the flee bot would
// mean boss speed/contact pressure beats normal movement.
import { Game, BRAZIERS } from '../src/game/game.js';

function run(wave, move) {
  let hurts = 0, enragedRuns = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const g = new Game(seed);
    g.startGame();
    g.startWave(wave);
    g.setActiveAttacks([]);
    // Spawn the boss directly and drop the add queue once, so only the
    // boss (plus its own summons, which the loop below also removes)
    // ever acts.
    g.spawnQueue = [];
    g.spawnEnemy(wave === 5 ? 'warden' : wave === 10 ? 'husk' : 'pyre');
    let enraged = false;
    for (let i = 0; i < 60 * 60; i++) {
      if (g.state !== 'playing') break;
      g.enemies = g.enemies.filter((e) => ['warden', 'husk', 'pyre'].includes(e.type));
      const p = g.player;
      const hpBefore = p.hp;
      if (g.enemies.some((e) => e.enraged)) enraged = true;
      let dx = 0, dy = 0;
      if (move && g.enemies.length) {
        const e = g.enemies[0];
        dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
        if (dx === 0) dx = 1;
        // Wall-slide: drop the axis that would push into a wall so the
        // bot runs along it instead of pinning in the corner.
        if (p.x <= p.radius + 4 && dx < 0) dx = 0;
        if (p.x >= 960 - p.radius - 4 && dx > 0) dx = 0;
        if (p.y <= p.radius + 4 && dy < 0) dy = 0;
        if (p.y >= 600 - p.radius - 4 && dy > 0) dy = 0;
        // Corner: both axes blocked — run along the wall instead of stopping.
        if (dx === 0 && dy === 0) dx = p.x <= p.radius + 4 ? 1 : -1;
      }
      g.update(1 / 60, { dx, dy, pulse: true, dash: move });
      if (p.hp < hpBefore) hurts++;
      g.drainEvents();
    }
    if (enraged) enragedRuns++;
  }
  return { hurts, enragedRuns };
}
for (const wave of [5, 10, 15]) {
  const flee = run(wave, true);
  const still = run(wave, false);
  console.log(`wave ${wave}: flee+dash hurts ${flee.hurts}/10 runs (enraged ${flee.enragedRuns}); stationary hurts ${still.hurts}/10`);
}
