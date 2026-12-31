// Q47 probe (measurement only): seeds 4-6, 180 s each at 60 Hz,
// pulse + polygon-family only, after Q43 set OCTAGON_RANGE=240 (hex 220).
// Octagon fired 0/0/2 on fresh seeds 4-6 (vs 3/1/3 on seeds 1-3).
// Wraps square/hex/octagon like Q43, counting octagon occupancy on
// resource-passing steps (pulse on cooldown, charge >= cost, family +
// own cooldown free) and on every call, plus counterfactual wider
// ranges and normalized diagonal axes, and whether octagon was the
// rotation head (polygonCursor pointing at it) at call time.
// Usage: node scripts/octagon-q47-probe.mjs
import { Game, BRAZIERS, polygonDistance, SQUARE_AXES, HEX_AXES, OCTAGON_AXES, OCTAGON_BAND_AXES } from '../src/game/game.js';
import { OCTAGON_COST } from '../src/game/constants.js';

const FAMILY = ['square', 'hex', 'octagon', 'frame', 'hexring', 'octring', 'decagon', 'dodecagon', 'tetradecagon', 'hexadecagon'];
const NORM_OCT_AXES = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: Math.SQRT1_2, y: Math.SQRT1_2 }, { x: Math.SQRT1_2, y: -Math.SQRT1_2 }];

function countBand(g, axes, range, outerScale) {
  const p = g.player, pulseR = g.derivedStats().pulseRadius;
  let n = 0;
  for (const e of g.enemies) {
    if (e.dead) continue;
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    if (d <= pulseR + e.radius || d > range * outerScale + e.radius) continue;
    if (polygonDistance(e.x - p.x, e.y - p.y, axes) <= range + e.radius) n++;
  }
  return n;
}

for (const seed of [4, 5, 6]) {
  const g = new Game(seed);
  g.startGame();
  g.setActiveAttacks(['pulse', ...FAMILY]);
  const oct = { resourcePass: 0, resGe2: 0, resCount1: 0, anyCall: 0, anyGe2: 0, anyCount1: 0,
    blockedGe2: 0, blockedByFamilyCd: 0, blockedByOwnCd: 0, hexGe2OctLt2: 0,
    headCalls: 0, headResGe2: 0, nonHeadResGe2: 0 };
  const extra = { r250: 0, r260: 0, r280: 0, norm240: 0, norm260: 0 };
  const resExtra = { r250: 0, r260: 0, r280: 0, norm240: 0, norm260: 0 };
  const wrap = {
    square: () => countBand(g, SQUARE_AXES, g.derivedStats().squareRange, Math.SQRT2),
    hex: () => countBand(g, HEX_AXES, g.derivedStats().hexRange, Math.SQRT2),
    octagon: () => countBand(g, OCTAGON_BAND_AXES, g.derivedStats().octagonRange, 1),
  };
  for (const [name, key] of Object.entries({ square: 'doSquare', hex: 'doHex', octagon: 'doOctagon' })) {
    const orig = g[key];
    g[key] = function (...a) {
      const p = g.player;
      if (p.pulseCd > 0 && p.charge >= OCTAGON_COST) {
        const c = wrap[name]();
        if (name === 'octagon') {
          oct.anyCall++;
          if (c === 1) oct.anyCount1++; else if (c >= 2) oct.anyGe2++;
          const free = p.polygonRingCd <= 0 && p.octagonCd <= 0;
          if (free) {
            oct.resourcePass++;
            if (c === 1) oct.resCount1++; else if (c >= 2) {
              oct.resGe2++;
              if (p.polygonCursor % 10 === 2) oct.headResGe2++; else oct.nonHeadResGe2++;
            }
          } else if (c >= 2) {
            oct.blockedGe2++;
            if (p.polygonRingCd > 0) oct.blockedByFamilyCd++;
            if (p.octagonCd > 0) oct.blockedByOwnCd++;
          }
          if (p.polygonCursor % 10 === 2) oct.headCalls++;
          for (const [k, fn] of Object.entries({ r250: () => countBand(g, OCTAGON_AXES, 250, 1), r260: () => countBand(g, OCTAGON_AXES, 260, 1), r280: () => countBand(g, OCTAGON_AXES, 280, 1), norm240: () => countBand(g, NORM_OCT_AXES, 240, 1), norm260: () => countBand(g, NORM_OCT_AXES, 260, 1) })) {
            if (fn() >= 2) extra[k]++;
            if (free && fn() >= 2) resExtra[k]++;
          }
        } else if (name === 'hex' && c >= 2 && wrap.octagon() < 2) oct.hexGe2OctLt2++;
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
  console.log(`  octagon: ${JSON.stringify(oct)}`);
  console.log(`  counterfactual ge2 (any call): ${JSON.stringify(extra)}`);
  console.log(`  counterfactual ge2 (resourcePass only): ${JSON.stringify(resExtra)}`);
}
