// Q43 probe (measurement only): after Q42 widened HEX_RANGE to 220
// (== OCTAGON_RANGE), octagon fell to 0/0/0 fires. Is that (a) hex
// crowding octagon out via the shared polygonRingCd, or (b) octagon's
// band now being a strict subset of hex's (extra anti-diagonal strip
// at the same range) with too few >=2 occupancies? Wraps the family
// do*() methods like the Q39/Q42 probes, counting octagon occupancy
// both on resource-passing steps (cds free) and on every pulse-on-
// cooldown / charge-passing call regardless of cooldowns, plus
// counterfactual wider ranges and normalized diagonal axes.
// Seeds 1-3, 180 s each at 60 Hz, pulse + polygon-family only.
// Usage: node scripts/octagon-q43-probe.mjs
import { Game, BRAZIERS, polygonDistance, SQUARE_AXES, HEX_AXES, OCTAGON_AXES } from '../src/game/game.js';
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

for (const seed of [1, 2, 3]) {
  const g = new Game(seed);
  g.startGame();
  g.setActiveAttacks(['pulse', ...FAMILY]);
  const oct = { resourcePass: 0, resGe2: 0, resCount1: 0, anyCall: 0, anyGe2: 0, anyCount1: 0,
    blockedGe2: 0, blockedByFamilyCd: 0, blockedByOwnCd: 0, hexGe2OctLt2: 0 };
  const extra = { r235: 0, r240: 0, r250: 0, r260: 0, norm220: 0, norm235: 0, norm240: 0 };
  const resExtra = { r235: 0, r240: 0, r250: 0, r260: 0, norm220: 0, norm235: 0, norm240: 0 };
  const wrap = {
    square: () => countBand(g, SQUARE_AXES, g.derivedStats().squareRange, Math.SQRT2),
    hex: () => countBand(g, HEX_AXES, g.derivedStats().hexRange, Math.SQRT2),
    octagon: () => countBand(g, OCTAGON_AXES, g.derivedStats().octagonRange, 1),
  };
  for (const [name, orig] of Object.entries({ square: g.doSquare, hex: g.doHex, octagon: g.doOctagon })) {
    const key = name === 'square' ? 'doSquare' : name === 'hex' ? 'doHex' : 'doOctagon';
    g[key] = function (...a) {
      const p = g.player;
      if (p.pulseCd > 0 && p.charge >= OCTAGON_COST) {
        const c = wrap[name]();
        if (name === 'octagon') {
          oct.anyCall++;
          if (c === 1) oct.anyCount1++; else if (c >= 2) oct.anyGe2++;
          if (p.polygonRingCd <= 0 && p.octagonCd <= 0) {
            oct.resourcePass++;
            if (c === 1) oct.resCount1++; else if (c >= 2) oct.resGe2++;
          } else if (c >= 2) {
            oct.blockedGe2++;
            if (p.polygonRingCd > 0) oct.blockedByFamilyCd++;
            if (p.octagonCd > 0) oct.blockedByOwnCd++;
          }
          // Counterfactuals on every pulse-on-cooldown call (cds ignored).
          if (countBand(g, OCTAGON_AXES, 235, 1) >= 2) extra.r235++;
          if (countBand(g, OCTAGON_AXES, 240, 1) >= 2) extra.r240++;
          if (countBand(g, OCTAGON_AXES, 250, 1) >= 2) extra.r250++;
          if (countBand(g, OCTAGON_AXES, 260, 1) >= 2) extra.r260++;
          if (countBand(g, NORM_OCT_AXES, 220, 1) >= 2) extra.norm220++;
          if (countBand(g, NORM_OCT_AXES, 235, 1) >= 2) extra.norm235++;
          if (countBand(g, NORM_OCT_AXES, 240, 1) >= 2) extra.norm240++;
          if (p.polygonRingCd <= 0 && p.octagonCd <= 0) {
            if (countBand(g, OCTAGON_AXES, 235, 1) >= 2) resExtra.r235++;
            if (countBand(g, OCTAGON_AXES, 240, 1) >= 2) resExtra.r240++;
            if (countBand(g, OCTAGON_AXES, 250, 1) >= 2) resExtra.r250++;
            if (countBand(g, OCTAGON_AXES, 260, 1) >= 2) resExtra.r260++;
            if (countBand(g, NORM_OCT_AXES, 220, 1) >= 2) resExtra.norm220++;
            if (countBand(g, NORM_OCT_AXES, 235, 1) >= 2) resExtra.norm235++;
            if (countBand(g, NORM_OCT_AXES, 240, 1) >= 2) resExtra.norm240++;
          }
        } else if (name === 'hex' && c >= 2 && wrap.octagon() < 2) {
          oct.hexGe2OctLt2++;
        }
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
  console.log(`  octagon counterfactual ge2 (any pulse-on-cd call): r235=${extra.r235} r240=${extra.r240} r250=${extra.r250} r260=${extra.r260} norm220=${extra.norm220} norm235=${extra.norm235} norm240=${extra.norm240}`);
  console.log(`  octagon counterfactual ge2 (resourcePass only): r235=${resExtra.r235} r240=${resExtra.r240} r250=${resExtra.r250} r260=${resExtra.r260} norm220=${resExtra.norm220} norm235=${resExtra.norm235} norm240=${resExtra.norm240}`);
}
