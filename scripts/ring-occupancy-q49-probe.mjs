// Q49 occupancy probe: pre-dispatch gate occupancy in the real
// full-loadout trajectory vs pulse+shape isolation, under crowd
// bots (hold / approach-centroid). Snapshots are taken before
// update() (enemies move <1px/step, negligible vs 16px half-widths);
// gates replicate src/game/game.js predicates exactly using
// derivedStats(). A pass here means the gate would have fired had
// dispatch reached it that step. Usage: node scripts/ring-occupancy-q49-probe.mjs
import { Game, BRAZIERS } from '../src/game/game.js';
import {
  CROSS_RANGE, BACKDRAFT_RANGE, BACKDRAFT_HALF_ANGLE, FLANK_RANGE,
  FLANK_HALF_ANGLE, X_RANGE, ENVELOP_RANGE, PINCER_RANGE,
  PINCER_HALF_ANGLE, DIAMOND_RANGE, BROADSIDE_INNER, BROADSIDE_OUTER,
  BROADSIDE_HALF_ANGLE, CROSS_MIN, BACKDRAFT_MIN, FLANK_MIN, X_MIN,
  PINCER_MIN, DIAMOND_MIN, BROADSIDE_MIN,
} from '../src/game/constants.js';

const SHAPES = [
  ['cross', 'doEmberCross', 'crossCd'], ['backdraft', 'doBackdraft', 'backdraftCd'],
  ['flank', 'doEmberFlank', 'flankCd'], ['emberx', 'doEmberX', 'xCd'],
  ['envelop', 'doEmberEnvelop', 'envelopCd'], ['pincer', 'doPincer', 'pincerCd'],
  ['diamond', 'doDiamond', 'diamondCd'], ['broadside', 'doEmberBroadside', 'broadsideCd'],
];
const MIN = { cross: CROSS_MIN, backdraft: BACKDRAFT_MIN, flank: FLANK_MIN, emberx: X_MIN, pincer: PINCER_MIN, diamond: DIAMOND_MIN, broadside: BROADSIDE_MIN };
const APPROACH_STOP = 170;

function gatesPass(g, snap) {
  const s = g.derivedStats();
  const { x, y, lastDx, lastDy, enemies } = snap;
  const len = Math.hypot(lastDx, lastDy) || 1;
  const ux = lastDx / len, uy = lastDy / len;
  const px = -uy, py = ux;
  const d = (e) => Math.hypot(e.x - x, e.y - y);
  const beyond = (e) => d(e) > s.pulseRadius + e.radius;
  const inBand = (e, out) => beyond(e) && d(e) <= out + e.radius;
  const out = {};
  out.cross = enemies.filter((e) => beyond(e) && (((Math.abs((e.x - x) * ux + (e.y - y) * uy) <= CROSS_RANGE + e.radius) && (Math.abs((e.x - x) * uy - (e.y - y) * ux) <= s.crossHalfWidth + e.radius)) || ((Math.abs((e.x - x) * uy - (e.y - y) * ux) <= CROSS_RANGE + e.radius) && (Math.abs((e.x - x) * ux + (e.y - y) * uy) <= s.crossHalfWidth + e.radius)))).length;
  out.backdraft = enemies.filter((e) => inBand(e, BACKDRAFT_RANGE) && ((e.x - x) * -ux + (e.y - y) * -uy) / d(e) >= Math.cos(s.backdraftHalfAngle)).length;
  out.flank = enemies.filter((e) => inBand(e, FLANK_RANGE) && Math.abs(((e.x - x) * px + (e.y - y) * py) / d(e)) >= Math.cos(s.flankHalfAngle)).length;
  const d1x = (ux - uy) / Math.SQRT2, d1y = (uy + ux) / Math.SQRT2, d2x = (ux + uy) / Math.SQRT2, d2y = (uy - ux) / Math.SQRT2;
  out.emberx = enemies.filter((e) => { if (!beyond(e)) return false; const a1 = (e.x - x) * d1x + (e.y - y) * d1y, a2 = (e.x - x) * d2x + (e.y - y) * d2y; return (Math.abs(a1) <= X_RANGE + e.radius && Math.abs(a2) <= s.xHalfWidth + e.radius) || (Math.abs(a2) <= X_RANGE + e.radius && Math.abs(a1) <= s.xHalfWidth + e.radius); }).length;
  const quads = new Set();
  for (const e of enemies) {
    if (!inBand(e, s.envelopRange)) continue;
    const a = (e.x - x) * ux + (e.y - y) * uy, b = (e.x - x) * px + (e.y - y) * py;
    if (a !== 0 && b !== 0) quads.add((a > 0 ? 1 : 0) * 2 + (b > 0 ? 1 : 0));
  }
  out.envelop = quads.size;
  out.pincer = enemies.filter((e) => inBand(e, PINCER_RANGE) && Math.abs(((e.x - x) * ux + (e.y - y) * uy) / d(e)) >= Math.cos(s.pincerHalfAngle)).length;
  out.diamond = enemies.filter((e) => inBand(e, s.diamondRange) && Math.abs(e.x - x) + Math.abs(e.y - y) <= s.diamondRange + e.radius).length;
  out.broadside = enemies.filter((e) => d(e) > BROADSIDE_INNER && d(e) <= s.broadsideOuter + e.radius && Math.abs((e.x - x) * px + (e.y - y) * py) / d(e) >= Math.cos(BROADSIDE_HALF_ANGLE)).length;
  return out;
}

function simulate({ mode, seed, isolation }) {
  const g = new Game(seed);
  g.startGame();
  if (isolation) g.setActiveAttacks(['pulse', isolation]);
  const passes = {}, resPass = {}, maxCount = {};
  for (const [event] of SHAPES) { passes[event] = 0; resPass[event] = 0; maxCount[event] = 0; }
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
    } else if (mode === 'approach' && g.enemies.length) {
      const cx = g.enemies.reduce((s, e) => s + e.x, 0) / g.enemies.length;
      const cy = g.enemies.reduce((s, e) => s + e.y, 0) / g.enemies.length;
      if (Math.hypot(cx - p.x, cy - p.y) >= APPROACH_STOP) { dx = Math.sign(cx - p.x); dy = Math.sign(cy - p.y); }
    }
    if (p.pulseCd > 0 && p.charge >= 7) {
      const snap = { x: p.x, y: p.y, lastDx: p.lastDx, lastDy: p.lastDy, enemies: g.enemies.filter((e) => !e.dead).map((e) => ({ ...e })) };
      const counts = gatesPass(g, snap);
      for (const [event, , cd] of SHAPES) {
        if (p[cd] > 0) continue;
        resPass[event]++;
        if (counts[event] > maxCount[event]) maxCount[event] = counts[event];
        if (event === 'envelop' ? counts[event] >= 4 : counts[event] >= MIN[event]) passes[event]++;
      }
    }
    g.update(1 / 60, { dx, dy, pulse: true, dash: false });
    g.drainEvents();
  }
  return { g, passes, resPass, maxCount };
}

for (const mode of ['hold', 'approach']) {
  console.log(`=== ${mode} full loadout, seed 1 ===`);
  const { g, passes, resPass, maxCount } = simulate({ mode, seed: 1 });
  console.log(`state=${g.state} wave=${g.wave} kills=${g.kills}`);
  for (const [event] of SHAPES) console.log(`  ${event}: passes=${passes[event]} resourcePassing=${resPass[event]} maxCount=${maxCount[event]} fires=${g.attackStats[event]?.fires ?? 0}`);
  console.log(`--- ${mode} isolation sanity (passes should track fires) ---`);
  for (const [event] of SHAPES) {
    const r = simulate({ mode, seed: 1, isolation: event });
    console.log(`  ${event}: passes=${r.passes[event]} resourcePassing=${r.resPass[event]} fires=${r.g.attackStats[event]?.fires ?? 0}`);
  }
}
