// Q48 probe (measurement only): fresh attack-redundancy run (seeds 1-20,
// 180 s, full loadout) showed 8 ring shapes firing 0 times in 20 seeds
// despite ~1,414 dispatch-eligible epochs each (cross, backdraft, flank,
// emberx, envelop, pincer, diamond, broadside). Diagnose per shape:
// (A) isolation: pulse + that shape only — does its gate ever pass?
// (B) full loadout: wrap its do*() and count steps where it is actually
//     tried (own cooldown free, pulse on cooldown, charge >= cost) vs
//     fires — dispatch starvation by earlier entries, or geometry?
// Usage: node scripts/ring-starvation-q48-probe.mjs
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

function botStep(g) {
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
  } else if (g.enemies.length) {
    const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
    dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
    if (dx === 0) dx = 1;
  }
  g.update(1 / 60, { dx, dy, pulse: true, dash: true });
  g.drainEvents();
}

console.log('--- A: isolation (pulse + shape only), seeds 1-3 ---');
for (const [event, method, cd, cost] of SHAPES) {
  const fires = [];
  for (const seed of [1, 2, 3]) {
    const g = new Game(seed);
    g.startGame();
    g.setActiveAttacks(['pulse', event]);
    for (let i = 0; i < 60 * 180; i++) {
      if (g.state !== 'playing' && g.state !== 'boon') break;
      botStep(g);
    }
    fires.push(g.attackStats[event]?.fires ?? 0);
  }
  console.log(`${event}: isolation fires seeds 1-3 = ${fires.join('/')}`);
}

console.log('--- B: full loadout, dispatch-tried counts, seeds 1-3 ---');
for (const seed of [1, 2, 3]) {
  const g = new Game(seed);
  g.startGame();
  const tried = {}, firedViaWrap = {};
  for (const [event, method, cd, cost] of SHAPES) {
    tried[event] = 0; firedViaWrap[event] = 0;
    const orig = g[method];
    g[method] = function (...a) {
      const p = g.player;
      if (p[cd] <= 0 && p.pulseCd > 0 && p.charge >= cost) tried[event]++;
      const r = orig.call(g, ...a);
      if (r) firedViaWrap[event]++;
      return r;
    };
  }
  for (let i = 0; i < 60 * 180; i++) {
    if (g.state !== 'playing' && g.state !== 'boon') break;
    botStep(g);
  }
  console.log(`seed ${seed} state=${g.state} wave=${g.wave} kills=${g.kills}`);
  for (const [event] of SHAPES) {
    console.log(`  ${event}: tried=${tried[event]} fired=${firedViaWrap[event]} attackStats=${g.attackStats[event]?.fires ?? 0}`);
  }
}
