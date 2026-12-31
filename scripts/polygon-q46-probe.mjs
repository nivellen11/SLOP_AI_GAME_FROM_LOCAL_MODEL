// Q46 probe (measurement only): fresh seeds 4-6, 180 s each at 60 Hz,
// pulse + polygon family only, after Q45 widened frame/hexring/decagon
// to 220 and octring to 240. Questions: (1) do the Q45 shapes stay
// non-starved off the seeds they were tuned on? (2) is hexadecagon's
// seed-3 0/0/1-style variance rotation luck or a second-order effect
// (its 220 band is the thinnest Euclidean shell of the regularAxes
// annuli: 8 unit axes keep polygonDistance closest to Euclidean
// distance)? Wraps every doEmber* annulus method pre-call, counting
// occupancy on resource-passing steps (pulse on cooldown, charge >=
// cost, family + own cooldown free), on every such call, and
// counterfactual outer widenings. For hexadecagon it also records
// co-occupancy: on its own resource-passing steps, how often another
// annulus is also >=2 (contested window) vs hexadecagon alone.
// Usage: node scripts/polygon-q46-probe.mjs
import { Game, BRAZIERS, polygonDistance, regularAxes, SQUARE_AXES, HEX_AXES, OCTAGON_AXES } from '../src/game/game.js';
import { FRAME_COST, HEXRING_COST, OCTRING_COST, DECAGON_COST, DODECAGON_COST, TETRADECAGON_COST, HEXADECAOGON_COST } from '../src/game/constants.js';

const FAMILY = ['square', 'hex', 'octagon', 'frame', 'hexring', 'octring', 'decagon', 'dodecagon', 'tetradecagon', 'hexadecagon'];
const SHAPES = [
  { name: 'frame', method: 'doEmberFrame', axes: SQUARE_AXES, cost: FRAME_COST, outerKey: 'frameOuter' },
  { name: 'hexring', method: 'doEmberHexring', axes: HEX_AXES, cost: HEXRING_COST, outerKey: 'hexringOuter' },
  { name: 'octring', method: 'doEmberOctring', axes: OCTAGON_AXES, cost: OCTRING_COST, outerKey: 'octringOuter' },
  { name: 'decagon', method: 'doEmberDecagon', axes: regularAxes(5), cost: DECAGON_COST, outerKey: 'decagonOuter' },
  { name: 'dodecagon', method: 'doEmberDodecagon', axes: regularAxes(6), cost: DODECAGON_COST, outerKey: 'dodecagonOuter' },
  { name: 'tetradecagon', method: 'doEmberTetradecagon', axes: regularAxes(7), cost: TETRADECAGON_COST, outerKey: 'tetradecagonOuter' },
  { name: 'hexadecagon', method: 'doEmberHexadecagon', axes: regularAxes(8), cost: HEXADECAOGON_COST, outerKey: 'hexadecagonOuter' },
];
const CF = { outer230: [140, 230], outer240: [140, 240] };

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

for (const seed of [4, 5, 6]) {
  const g = new Game(seed);
  g.startGame();
  g.setActiveAttacks(['pulse', ...FAMILY]);
  const stats = Object.fromEntries(SHAPES.map((s) => [s.name, { calls: 0, resourcePass: 0, resGe2: 0, resCount1: 0, anyGe2: 0, blockedByFamilyCd: 0, cfRes: Object.fromEntries(Object.keys(CF).map((k) => [k, 0])) }]));
  const hexaCo = { freeGe2: 0, freeGe2Contested: 0, freeGe2Alone: 0, contestedBy: Object.fromEntries(SHAPES.filter((s) => s.name !== 'hexadecagon').map((s) => [s.name, 0])) };
  for (const s of SHAPES) {
    const orig = g[s.method];
    g[s.method] = function (...a) {
      const p = g.player;
      if (p.pulseCd > 0 && p.charge >= s.cost) {
        const outer = g.derivedStats()[s.outerKey];
        const st = stats[s.name];
        const c = countBand(g, s.axes, 140, outer);
        st.calls++;
        const free = p.polygonRingCd <= 0 && p[s.name + 'Cd'] <= 0;
        if (free) {
          st.resourcePass++;
          if (c === 1) st.resCount1++;
          else if (c >= 2) st.resGe2++;
          for (const [k, [ci, co]] of Object.entries(CF)) if (countBand(g, s.axes, ci, co) >= 2) st.cfRes[k]++;
          if (s.name === 'hexadecagon' && c >= 2) {
            hexaCo.freeGe2++;
            const others = SHAPES.filter((o) => o.name !== 'hexadecagon' && countBand(g, o.axes, 140, g.derivedStats()[o.outerKey]) >= 2);
            if (others.length) {
              hexaCo.freeGe2Contested++;
              for (const o of others) hexaCo.contestedBy[o.name]++;
            } else hexaCo.freeGe2Alone++;
          }
        } else if (c >= 2 && p.polygonRingCd > 0) st.blockedByFamilyCd++;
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
  console.log(`  hexadecagon co-occupancy: ${JSON.stringify(hexaCo)}`);
}
