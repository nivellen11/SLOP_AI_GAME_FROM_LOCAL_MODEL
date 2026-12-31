// Q36 probe (measurement only): are simultaneous/overlapping wind-ups
// from opposing directions dodgeable at normal speed? Isolated spitters
// with different dodge policies, simultaneous and staggered starts.
// No game-logic changes.
import { Game } from '../src/game/game.js';
import { ARENA_W, ARENA_H, PLAYER_SPEED } from '../src/game/constants.js';

const DT = 1 / 60;
const POS = {
  singleE: [[680, 300]],
  doubleEW: [[680, 300], [280, 300]],
  tripleEWN: [[680, 300], [280, 300], [480, 100]],
  tripleEWS: [[680, 300], [280, 300], [480, 500]],
  quad: [[680, 300], [280, 300], [480, 100], [480, 500]],
};

function isolated(positions, mode, seconds = 12, stagger = 0) {
  const g = new Game(41); g.startGame(); g.spawnQueue = [];
  g.setActiveAttacks([]);
  g.player.hp = 99; g.player.maxHp = 99;
  g.enemies = positions.map(([x, y], i) => ({
    type: 'spitter', x, y, radius: 12, hp: 99, maxHp: 99, speed: 46,
    damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
    spitPhase: 0, spitTimer: 0.001 + i * stagger, spitDx: 1, spitDy: 0,
  }));
  let fires = 0, hits = 0, projHits = 0, contactHits = 0;
  const origHurt = g.hurtPlayer.bind(g);
  g.hurtPlayer = (a, x, y, extra) => {
    const landed = origHurt(a, x, y, extra);
    if (landed) {
      hits++;
      if (g.projectiles.some((pr) => Math.hypot(pr.x - x, pr.y - y) < 1)) projHits++;
      else if (g.enemies.some((e) => Math.hypot(e.x - x, e.y - y) < 1)) contactHits++;
      else console.log(`    hit? at (${Math.round(x)},${Math.round(y)}) player (${Math.round(g.player.x)},${Math.round(g.player.y)})`);
    }
    return landed;
  };
  const start = { x: g.player.x, y: g.player.y };
  const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  for (let i = 0; i < seconds * 60 && g.state === 'playing'; i++) {
    const winding = g.enemies.filter((e) => e.spitPhase === 1);
    let input = { dx: 0, dy: 0, pulse: false, dash: false };
    if (winding.length) {
      if (mode === 'south') input = { dx: 0, dy: 1, pulse: false, dash: false };
      else if (mode === 'diagSE') input = { dx: 1, dy: 1, pulse: false, dash: false };
      else if (mode === 'diagSE-return') input = { dx: 1, dy: 1, pulse: false, dash: false };
      else if (mode === 'off-axis-aware') {
        // Like off-axis-central, but also scores clearance from every
        // live projectile's path over the wind-up duration.
        let best = DIRS[0], bestKey = null;
        for (const [dx, dy] of DIRS) {
          const len = Math.hypot(dx, dy);
          const step = PLAYER_SPEED * 0.7;
          const nx = Math.min(ARENA_W - g.player.radius, Math.max(g.player.radius, g.player.x + (dx / len) * step));
          const ny = Math.min(ARENA_H - g.player.radius, Math.max(g.player.radius, g.player.y + (dy / len) * step));
          const lateral = Math.min(...winding.map((e) => Math.abs((nx - e.x) * e.spitDy - (ny - e.y) * e.spitDx)));
          let clearance = Infinity;
          for (const pr of g.projectiles) {
            const tx = pr.vx * 0.7, ty = pr.vy * 0.7;
            const segLen2 = tx * tx + ty * ty;
            const t = segLen2 ? Math.max(0, Math.min(1, ((nx - pr.x) * tx + (ny - pr.y) * ty) / segLen2)) : 0;
            clearance = Math.min(clearance, Math.hypot(nx - (pr.x + tx * t), ny - (pr.y + ty * t)));
          }
          const score = Math.min(lateral, clearance);
          const centreD = -Math.hypot(nx - ARENA_W / 2, ny - ARENA_H / 2);
          const key = [score, centreD];
          if (!bestKey || key[0] > bestKey[0] + 1e-9 || (Math.abs(key[0] - bestKey[0]) <= 1e-9 && key[1] > bestKey[1])) { bestKey = key; best = [dx, dy]; }
        }
        input = { dx: best[0], dy: best[1], pulse: false, dash: false };
      }
      else if (mode === 'off-axis-central') {
        // Wall-aware: simulate the wind-up displacement with arena
        // clamping, score actual perpendicular distance from every
        // locked aim line, tie-break toward the arena centre.
        let best = DIRS[0], bestKey = null;
        for (const [dx, dy] of DIRS) {
          const len = Math.hypot(dx, dy);
          const step = PLAYER_SPEED * 0.7;
          const nx = Math.min(ARENA_W - g.player.radius, Math.max(g.player.radius, g.player.x + (dx / len) * step));
          const ny = Math.min(ARENA_H - g.player.radius, Math.max(g.player.radius, g.player.y + (dy / len) * step));
          const lateral = Math.min(...winding.map((e) => Math.abs((nx - e.x) * e.spitDy - (ny - e.y) * e.spitDx)));
          const centreD = -Math.hypot(nx - ARENA_W / 2, ny - ARENA_H / 2);
          const key = [lateral, centreD];
          if (!bestKey || key[0] > bestKey[0] + 1e-9 || (Math.abs(key[0] - bestKey[0]) <= 1e-9 && key[1] > bestKey[1])) { bestKey = key; best = [dx, dy]; }
        }
        input = { dx: best[0], dy: best[1], pulse: false, dash: false };
      }
      else if (mode === 'off-axis') {
        // Pick the 8-way direction whose lateral displacement from every
        // locked aim line is largest (min over winding spitters).
        let best = DIRS[0], bestScore = -1;
        for (const [dx, dy] of DIRS) {
          const len = Math.hypot(dx, dy);
          const ux = dx / len, uy = dy / len;
          const score = Math.min(...winding.map((e) => Math.abs(ux * e.spitDy - uy * e.spitDx)));
          if (score > bestScore) { bestScore = score; best = [dx, dy]; }
        }
        input = { dx: best[0], dy: best[1], pulse: false, dash: false };
      }
    } else if (mode === 'diagSE-return' && g.projectiles.length === 0) {
      input = { dx: Math.sign(start.x - g.player.x), dy: Math.sign(start.y - g.player.y), pulse: false, dash: false };
    } else if ((mode === 'off-axis' || mode === 'off-axis-central' || mode === 'off-axis-aware') && g.projectiles.length === 0) {
      input = { dx: Math.sign(start.x - g.player.x), dy: Math.sign(start.y - g.player.y), pulse: false, dash: false };
    }
    g.update(DT, input);
    for (const ev of g.drainEvents()) if (ev.type === 'spit') fires++;
  }
  return { fires, hits, projHits, contactHits, hp: g.player.hp, finalPos: [Math.round(g.player.x), Math.round(g.player.y)] };
}

for (const [name, pos] of Object.entries(POS)) {
  console.log(`isolated ${name}:`);
  for (const mode of ['stationary', 'south', 'diagSE', 'diagSE-return', 'off-axis', 'off-axis-central'])
    console.log(`  ${mode}:`, isolated(pos, mode));
}
console.log('triple E/W/N staggered 0.9s (off-axis / off-axis-central / off-axis-aware / diagSE-return):');
console.log('  off-axis:', isolated(POS.tripleEWN, 'off-axis', 15, 0.9));
console.log('  off-axis-central:', isolated(POS.tripleEWN, 'off-axis-central', 15, 0.9));
console.log('  off-axis-aware:', isolated(POS.tripleEWN, 'off-axis-aware', 15, 0.9));
console.log('  diagSE-return:', isolated(POS.tripleEWN, 'diagSE-return', 15, 0.9));
console.log('triple E/W/S simultaneous (off-axis-central / off-axis-aware):');
console.log('  off-axis-central:', isolated(POS.tripleEWS, 'off-axis-central'));
console.log('  off-axis-aware:', isolated(POS.tripleEWS, 'off-axis-aware'));
console.log('quad simultaneous (off-axis-aware):');
console.log('  off-axis-aware:', isolated(POS.quad, 'off-axis-aware'));
