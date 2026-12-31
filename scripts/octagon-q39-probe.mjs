// Q39 probe (measurement only): why does Octagon never fire in live bot
// play after the Q38 dispatch rotation? Wraps the family do*() methods
// so occupancy is measured at dispatch time (after player movement and
// any pulse, before enemy movement) with the exact resource gates.
// Seeds 1-3, 180 s each at 60 Hz, pulse + polygon-family only, same bot
// as the Q38 probe. Usage: node scripts/octagon-q39-probe.mjs
import { Game, BRAZIERS, polygonDistance, SQUARE_AXES, HEX_AXES, OCTAGON_AXES } from '../src/game/game.js';
import { OCTAGON_COST, PULSE_COST } from '../src/game/constants.js';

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
  const stats = {};
  for (const name of FAMILY) stats[name] = { calls: 0, resourcePass: 0, count0: 0, count1: 0, ge2: 0 };
  const octExtra = { normGe2OnPass: 0, normCount1OnPass: 0, annulusGe2OnPass: 0, diagGe2OnPass: 0 };
  const wrap = {
    square: () => countBand(g, SQUARE_AXES, g.derivedStats().squareRange, Math.SQRT2),
    hex: () => countBand(g, HEX_AXES, g.derivedStats().hexRange, Math.SQRT2),
    octagon: () => countBand(g, OCTAGON_AXES, g.derivedStats().octagonRange, 1),
  };
  for (const [name, orig] of Object.entries({ square: g.doSquare, hex: g.doHex, octagon: g.doOctagon })) {
    g[name === 'square' ? 'doSquare' : name === 'hex' ? 'doHex' : 'doOctagon'] = function (...a) {
      const s = stats[name]; s.calls++;
      const p = g.player, cdKey = name + 'Cd';
      if (p.polygonRingCd <= 0 && p[cdKey] <= 0 && p.pulseCd > 0 && p.charge >= OCTAGON_COST) {
        s.resourcePass++;
        const c = wrap[name]();
        if (c === 0) s.count0++; else if (c === 1) s.count1++; else s.ge2++;
        if (name === 'octagon') {
          const ds = g.derivedStats();
          if (countBand(g, NORM_OCT_AXES, ds.octagonRange, 1) >= 2) octExtra.normGe2OnPass++;
          if (countBand(g, NORM_OCT_AXES, ds.octagonRange, 1) === 1) octExtra.normCount1OnPass++;
          const annulus = g.enemies.filter((e) => !e.dead && Math.hypot(e.x - p.x, e.y - p.y) > ds.pulseRadius + e.radius && Math.hypot(e.x - p.x, e.y - p.y) <= ds.octagonRange + e.radius).length;
          if (annulus >= 2) octExtra.annulusGe2OnPass++;
          // Diagonal-lobe occupancy: enemies whose angle is within 30 deg of a diagonal
          const diag = g.enemies.filter((e) => {
            if (e.dead) return false;
            const d = Math.hypot(e.x - p.x, e.y - p.y);
            if (d <= ds.pulseRadius + e.radius || d > ds.octagonRange + e.radius) return false;
            const a = Math.abs(((Math.atan2(e.y - p.y, e.x - p.x) * 180 / Math.PI) % 90 + 90) % 90);
            return Math.min(a, 90 - a) >= 30;
          }).length;
          if (diag >= 2) octExtra.diagGe2OnPass++;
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
  console.log(`  dispatch: square=${JSON.stringify(stats.square)} hex=${JSON.stringify(stats.hex)} octagon=${JSON.stringify(stats.octagon)}`);
  console.log(`  octagon resourcePass extras: normGe2=${octExtra.normGe2OnPass} normCount1=${octExtra.normCount1OnPass} annulusGe2=${octExtra.annulusGe2OnPass} diagGe2=${octExtra.diagGe2OnPass} (PULSE_COST=${PULSE_COST})`);
}
