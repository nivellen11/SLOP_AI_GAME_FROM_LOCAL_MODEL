// Q32 hurt-source attribution (measurement only). Wraps hurtPlayer to
// attribute each landed hit to the nearest enemy/projectile position.
// Same bot/grants as playtest-q29.mjs, long runs seeds 1/7/42.
import { Game, BRAZIERS } from '../src/game/game.js';

const DT = 1 / 60;
const BUILDS = {
  guardian: ['bright-pulse', 'bright-pulse', 'wide-lantern', 'heavy-lantern'],
  pyromancer: ['bright-pulse', 'bright-pulse', 'thorn-glow', 'thorn-glow'],
  shadowWalker: ['bright-pulse', 'bright-pulse', 'swift-dash', 'swift-dash'],
  stormkeeper: ['bright-pulse', 'bright-pulse', 'arc-web', 'arc-web'],
  emberReaper: ['bright-pulse', 'bright-pulse', 'comet-heart', 'ember-magnet'],
};

function runSeed(seed, grants) {
  const g = new Game(seed);
  g.startGame();
  for (const id of grants) g.applyBoon(id);
  const orig = g.hurtPlayer.bind(g);
  const bySource = {};
  let embers = 0, elapsed = 0;
  g.hurtPlayer = (amount, fx, fy, extra) => {
    const before = g.player.hp;
    const ok = orig(amount, fx, fy, extra);
    if (ok && g.player.hp < before) {
      const near = [...g.enemies, ...g.projectiles].reduce((a, c) =>
        (a && Math.hypot(a.x - fx, a.y - fy) <= Math.hypot(c.x - fx, c.y - fy)) ? a : c, null);
      const key = near ? (near.type ?? 'projectile') : 'unknown';
      bySource[key] = (bySource[key] ?? 0) + 1;
    }
    return ok;
  };
  for (let i = 0; i < 900 * 60; i++) {
    if (g.state === 'boon') {
      const pick = ['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0];
      g.chooseBoon(pick); continue;
    }
    if (g.state !== 'playing') break;
    elapsed += DT;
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
    for (const ev of g.drainEvents()) if (ev.type === 'ember') embers++;
  }
  return { seed, survived: +elapsed.toFixed(1), wave: g.wave, kills: g.kills, embers, bySource, finalCharge: Math.round(g.player.charge) };
}

for (const [name, grants] of Object.entries(BUILDS))
  for (const s of [1, 7, 42]) console.log(`${name} seed=${s} ${JSON.stringify(runSeed(s, grants))}`);
