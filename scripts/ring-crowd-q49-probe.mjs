// Q49 probe (measurement only): Q48 found eight ring shapes at 0 fires
// in 20 full-loadout seeds under the flee bot, while pulse+shape
// isolation fired 1-7x (envelop 0/0/0). Test whether a crowd-preserving,
// non-flee bot changes that: hold position, or approach the enemy
// centroid until ~170px away, then hold. Same seeds 1-3, 180s, same
// brazier escape at charge <25 and boon policy as Q48. Reports
// dispatch-tried (own cd free, pulse on cooldown, charge >= cost)
// vs fires, so gate occupancy separates from dispatch starvation.
// Usage: node scripts/ring-crowd-q49-probe.mjs
import { Game, BRAZIERS } from '../src/game/game.js';

const SHAPES = [
  ['cross', 'doEmberCross', 'crossCd', 7],
  ['backdraft', 'doBackdraft', 'backdraftCd', 7],
  ['flank', 'doEmberFlank', 'flankCd', 7],
  ['emberx', 'doEmberX', 'xCd', 7],
  ['envelop', 'doEmberEnvelop', 'envelopCd', 7],
  ['pincer', 'doPincer', 'pincerCd', 7],
  ['diamond', 'doDiamond', 'diamondCd', 7],
  ['broadside', 'doEmberBroadside', 'broadsideCd', 7],
];
const APPROACH_STOP = 170;

function step(g, mode) {
  if (g.state === 'boon') {
    g.chooseBoon(['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0]);
    return;
  }
  if (g.state !== 'playing') return;
  const p = g.player;
  let dx = 0, dy = 0;
  if (p.charge < 25) {
    const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
    dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
  } else if (mode === 'approach' && g.enemies.length) {
    const cx = g.enemies.reduce((s, e) => s + e.x, 0) / g.enemies.length;
    const cy = g.enemies.reduce((s, e) => s + e.y, 0) / g.enemies.length;
    if (Math.hypot(cx - p.x, cy - p.y) >= APPROACH_STOP) {
      dx = Math.sign(cx - p.x); dy = Math.sign(cy - p.y);
    }
  }
  g.update(1 / 60, { dx, dy, pulse: true, dash: false });
  g.drainEvents();
}

function wrap(g) {
  const tried = {}, fired = {};
  for (const [event, method, cd, cost] of SHAPES) {
    tried[event] = 0; fired[event] = 0;
    const orig = g[method];
    g[method] = function (...a) {
      const p = g.player;
      if (p[cd] <= 0 && p.pulseCd > 0 && p.charge >= cost) tried[event]++;
      const r = orig.call(g, ...a);
      if (r) fired[event]++;
      return r;
    };
  }
  return { tried, fired };
}

for (const mode of ['hold', 'approach']) {
  console.log(`=== ${mode} ===`);
  console.log('-- isolation (pulse + shape only) --');
  for (const [event, method] of SHAPES) {
    const cells = [];
    for (const seed of [1, 2, 3]) {
      const g = new Game(seed);
      g.startGame();
      g.setActiveAttacks(['pulse', event]);
      const { tried, fired } = wrap(g);
      for (let i = 0; i < 60 * 180; i++) {
        if (g.state !== 'playing' && g.state !== 'boon') break;
        step(g, mode);
      }
      cells.push(`${fired[event]}(tried ${tried[event]}, ${g.state} w${g.wave} k${g.kills})`);
    }
    console.log(`${event}: fires seeds 1-3 = ${cells.join(' | ')}`);
  }
  console.log('-- full loadout --');
  for (const seed of [1, 2, 3]) {
    const g = new Game(seed);
    g.startGame();
    const { tried, fired } = wrap(g);
    for (let i = 0; i < 60 * 180; i++) {
      if (g.state !== 'playing' && g.state !== 'boon') break;
      step(g, mode);
    }
    console.log(`seed ${seed} state=${g.state} wave=${g.wave} kills=${g.kills}`);
    for (const [event] of SHAPES) {
      console.log(`  ${event}: tried=${tried[event]} fired=${fired[event]} attackStats=${g.attackStats[event]?.fires ?? 0}`);
    }
  }
}
