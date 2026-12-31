// Q44 probe (measurement only): post-Q43 fires are decagon 1-5/seed but
// dodecagon/tetradecagon 0-1 and hexadecagon 0/0/0, all thin annuli at
// inner 140 / outer 190. Is that (a) dispatch starvation via the shared
// polygonRingCd, or (b) band geometry — more axes pull the polygon ring
// toward a circle, shrinking its area and thinning its diagonal reach?
// Wraps doEmberDecagon/Dodecagon/Tetradecagon/Hexadecagon pre-call,
// counting occupancy on resource-passing steps (pulse on cooldown,
// charge >= cost, family + own cooldown free) and on every such call
// regardless of cooldowns, plus counterfactual inner/outer widenings.
// Seeds 1-3, 180 s each at 60 Hz, pulse + polygon-family only.
// Usage: node scripts/hexadecagon-q44-probe.mjs
import { Game, BRAZIERS, polygonDistance, regularAxes } from '../src/game/game.js';
import { DECAGON_COST, DODECAGON_COST, TETRADECAGON_COST, HEXADECAOGON_COST } from '../src/game/constants.js';

const FAMILY = ['square', 'hex', 'octagon', 'frame', 'hexring', 'octring', 'decagon', 'dodecagon', 'tetradecagon', 'hexadecagon'];
const SHAPES = [
  { name: 'decagon', method: 'doEmberDecagon', count: 5, cost: DECAGON_COST, outerKey: 'decagonOuter' },
  { name: 'dodecagon', method: 'doEmberDodecagon', count: 6, cost: DODECAGON_COST, outerKey: 'dodecagonOuter' },
  { name: 'tetradecagon', method: 'doEmberTetradecagon', count: 7, cost: TETRADECAGON_COST, outerKey: 'tetradecagonOuter' },
  { name: 'hexadecagon', method: 'doEmberHexadecagon', count: 8, cost: HEXADECAOGON_COST, outerKey: 'hexadecagonOuter' },
];
const CF = { outer200: [140, 200], outer210: [140, 210], outer220: [140, 220], inner130: [130, 190], inner120: [120, 190], both130_210: [130, 210], both120_220: [120, 220] };

function countBand(g, axes, inner, outer) {
  const p = g.player;
  let n = 0;
  for (const e of g.enemies) {
    if (e.dead) continue;
    const d = polygonDistance(e.x - p.x, e.y - p.y, axes);
    if (d > inner && d <= outer + e.radius) n++;
  }
  return n;
}

for (const seed of [1, 2, 3]) {
  const g = new Game(seed);
  g.startGame();
  g.setActiveAttacks(['pulse', ...FAMILY]);
  const stats = Object.fromEntries(SHAPES.map((s) => [s.name, { calls: 0, resourcePass: 0, resGe2: 0, resCount1: 0, anyGe2: 0, blockedGe2: 0, blockedByFamilyCd: 0, blockedByOwnCd: 0, cfRes: Object.fromEntries(Object.keys(CF).map((k) => [k, 0])) }]));
  for (const s of SHAPES) {
    const orig = g[s.method];
    const axes = regularAxes(s.count);
    g[s.method] = function (...a) {
      const p = g.player;
      if (p.pulseCd > 0 && p.charge >= s.cost) {
        const outer = g.derivedStats()[s.outerKey];
        const st = stats[s.name];
        const c = countBand(g, axes, 140, outer);
        st.calls++;
        if (c === 1) st.resCount1 = st.resCount1; // counted below only on resourcePass
        const free = p.polygonRingCd <= 0 && p[s.name + 'Cd'] <= 0;
        if (free) {
          st.resourcePass++;
          if (c === 1) st.resCount1++;
          else if (c >= 2) st.resGe2++;
          for (const [k, [ci, co]] of Object.entries(CF)) if (countBand(g, axes, ci, co) >= 2) st.cfRes[k]++;
        } else if (c >= 2) {
          st.blockedGe2++;
          if (p.polygonRingCd > 0) st.blockedByFamilyCd++;
          if (p[s.name + 'Cd'] > 0) st.blockedByOwnCd++;
        }
        if (c >= 2) st.anyGe2++;
      }
      return orig.call(g, ...a);
    };
  }
  for (let i = 0; i < 60 * 180; i++) {
    if (g.state === 'boon') {
      g.chooseBoon(['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0]);
      continue;
    }
    if (g.state !== 'playing') break;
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
  const fires = Object.fromEntries(FAMILY.map((n) => [n, g.attackStats[n]?.fires ?? 0]));
  console.log(`seed ${seed} state=${g.state} wave=${g.wave} kills=${g.kills} familyTotal=${FAMILY.reduce((s, n) => s + fires[n], 0)}`, fires);
  for (const s of SHAPES) console.log(`  ${s.name}: ${JSON.stringify(stats[s.name])}`);
}
