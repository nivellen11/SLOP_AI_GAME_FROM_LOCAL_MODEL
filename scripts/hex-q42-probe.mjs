// Q42 probe (measurement only): why does Hex fire only 0-2x per seed in
// live bot play after Q38 rotation? Wraps the family do*() methods so
// occupancy is measured at dispatch time (after player movement and any
// pulse, before enemy movement) with the exact resource gates, like the
// Q39 octagon probe. Also counts counterfactual hex bands on the same
// resource-passing steps: wider ranges and a normalized diagonal axis.
// Seeds 1-3, 180 s each at 60 Hz, pulse + polygon-family only, same bot
// as the Q38/Q39 probes. Usage: node scripts/hex-q42-probe.mjs
import { Game, BRAZIERS, polygonDistance, SQUARE_AXES, HEX_AXES, OCTAGON_AXES } from '../src/game/game.js';
import { HEX_COST } from '../src/game/constants.js';

const FAMILY = ['square', 'hex', 'octagon', 'frame', 'hexring', 'octring', 'decagon', 'dodecagon', 'tetradecagon', 'hexadecagon'];
const NORM_HEX_AXES = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: Math.SQRT1_2, y: Math.SQRT1_2 }];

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
  for (const name of FAMILY) stats[name] = { calls: 0, resourcePass: 0, blockedFamilyCd: 0, count0: 0, count1: 0, ge2: 0 };
  const hexExtra = { r210: 0, r220: 0, r230: 0, norm190: 0, norm210: 0, norm220: 0, sqOnlyGe2: 0, sqOnlyCount: 0 };
  const wrap = {
    square: () => countBand(g, SQUARE_AXES, g.derivedStats().squareRange, Math.SQRT2),
    hex: () => countBand(g, HEX_AXES, g.derivedStats().hexRange, Math.SQRT2),
    octagon: () => countBand(g, OCTAGON_AXES, g.derivedStats().octagonRange, 1),
  };
  for (const [name, orig] of Object.entries({ square: g.doSquare, hex: g.doHex, octagon: g.doOctagon })) {
    g[name === 'square' ? 'doSquare' : name === 'hex' ? 'doHex' : 'doOctagon'] = function (...a) {
      const s = stats[name]; s.calls++;
      const p = g.player;
      if (p.polygonRingCd > 0) s.blockedFamilyCd++;
      if (p.polygonRingCd <= 0 && p[name + 'Cd'] <= 0 && p.pulseCd > 0 && p.charge >= HEX_COST) {
        s.resourcePass++;
        const c = wrap[name]();
        if (c === 0) s.count0++; else if (c === 1) s.count1++; else s.ge2++;
        if (name === 'hex') {
          if (countBand(g, HEX_AXES, 210, Math.SQRT2) >= 2) hexExtra.r210++;
          if (countBand(g, HEX_AXES, 220, Math.SQRT2) >= 2) hexExtra.r220++;
          if (countBand(g, HEX_AXES, 230, Math.SQRT2) >= 2) hexExtra.r230++;
          if (countBand(g, NORM_HEX_AXES, 190, Math.SQRT2) >= 2) hexExtra.norm190++;
          if (countBand(g, NORM_HEX_AXES, 210, Math.SQRT2) >= 2) hexExtra.norm210++;
          if (countBand(g, NORM_HEX_AXES, 220, Math.SQRT2) >= 2) hexExtra.norm220++;
          const sq = countBand(g, SQUARE_AXES, g.derivedStats().squareRange, Math.SQRT2);
          if (sq >= 2 && c < 2) hexExtra.sqOnlyGe2++;
          hexExtra.sqOnlyCount += Math.max(0, sq - c);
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
  console.log(`  hex resourcePass counterfactuals ge2: r210=${hexExtra.r210} r220=${hexExtra.r220} r230=${hexExtra.r230} norm190=${hexExtra.norm190} norm210=${hexExtra.norm210} norm220=${hexExtra.norm220} sqOnlyGe2=${hexExtra.sqOnlyGe2} sqOnlyCount=${hexExtra.sqOnlyCount}`);
}
