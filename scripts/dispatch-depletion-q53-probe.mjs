// Q53 probe (measurement only): dispatch-time gate occupancy for all
// eight zero-fire ring shapes in the full loadout, seeds 1-20, 180 s
// at 60 Hz, attack-redundancy bot/policy (flee nearest enemy, seek
// nearest brazier below 25% charge, pulse+dash every step, prefer
// bright-pulse/thorn-glow). Two views per shape:
//  - dispatch-time: wrapper around each do*() snapshots the real gate
//    count exactly as dispatch sees it (only when dispatch reaches it:
//    no earlier between-pulse fire that step, pulseCd>0, active).
//  - pre-step (proxy): same gate evaluated before update(), on the
//    pre-movement state, when cd<=0, pulseCd>0 and charge>=7. Enemies
//    move <1px/step, so a pre-step pass the dispatch-time view never
//    sees is occupancy earlier fires / movement consumed that step.
// A shape with abundant pre-step passes but zero dispatch passes is
// dispatch-depleted; a shape capping below its gate in BOTH views is
// a density/geometry limit, not dispatch. Fires (attackStats) must
// equal dispatch passes if the replicated gates match game.js.
// Usage: node scripts/dispatch-depletion-q53-probe.mjs
import { Game, BRAZIERS } from '../src/game/game.js';
import {
  CROSS_RANGE, BACKDRAFT_RANGE, FLANK_RANGE, X_RANGE, PINCER_RANGE,
  DIAMOND_RANGE, BROADSIDE_INNER, CROSS_MIN, BACKDRAFT_MIN, FLANK_MIN,
  X_MIN, PINCER_MIN, DIAMOND_MIN, BROADSIDE_MIN, BROADSIDE_HALF_ANGLE,
} from '../src/game/constants.js';

const SHAPES = [
  ['cross', 'doEmberCross', 'crossCd', CROSS_MIN],
  ['backdraft', 'doBackdraft', 'backdraftCd', BACKDRAFT_MIN],
  ['flank', 'doEmberFlank', 'flankCd', FLANK_MIN],
  ['emberx', 'doEmberX', 'xCd', X_MIN],
  ['envelop', 'doEmberEnvelop', 'envelopCd', 4],
  ['pincer', 'doPincer', 'pincerCd', PINCER_MIN],
  ['diamond', 'doDiamond', 'diamondCd', DIAMOND_MIN],
  ['broadside', 'doEmberBroadside', 'broadsideCd', BROADSIDE_MIN],
];
const COST = 7; // all eight share cost 7 (constants.js)

function countGate(g, id, enemies) {
  const s = g.derivedStats();
  const p = g.player;
  const { x, y, lastDx, lastDy } = p;
  const len = Math.hypot(lastDx, lastDy) || 1;
  const ux = lastDx / len, uy = lastDy / len;
  const px = -uy, py = ux;
  const d = (e) => Math.hypot(e.x - x, e.y - y);
  const beyond = (e) => d(e) > s.pulseRadius + e.radius;
  const inBand = (e, out) => beyond(e) && d(e) <= out + e.radius;
  const live = enemies.filter((e) => !e.dead);
  switch (id) {
    case 'cross': return live.filter((e) => beyond(e) && (
      (Math.abs((e.x - x) * ux + (e.y - y) * uy) <= CROSS_RANGE + e.radius &&
       Math.abs((e.x - x) * uy - (e.y - y) * ux) <= s.crossHalfWidth + e.radius) ||
      (Math.abs((e.x - x) * uy - (e.y - y) * ux) <= CROSS_RANGE + e.radius &&
       Math.abs((e.x - x) * ux + (e.y - y) * uy) <= s.crossHalfWidth + e.radius))).length;
    case 'backdraft': return live.filter((e) => inBand(e, BACKDRAFT_RANGE) &&
      ((e.x - x) * -ux + (e.y - y) * -uy) / d(e) >= Math.cos(s.backdraftHalfAngle)).length;
    case 'flank': return live.filter((e) => inBand(e, FLANK_RANGE) &&
      Math.abs(((e.x - x) * px + (e.y - y) * py) / d(e)) >= Math.cos(s.flankHalfAngle)).length;
    case 'emberx': {
      const d1x = (ux - uy) / Math.SQRT2, d1y = (uy + ux) / Math.SQRT2;
      const d2x = (ux + uy) / Math.SQRT2, d2y = (uy - ux) / Math.SQRT2;
      return live.filter((e) => { if (!beyond(e)) return false;
        const a1 = (e.x - x) * d1x + (e.y - y) * d1y, a2 = (e.x - x) * d2x + (e.y - y) * d2y;
        return (Math.abs(a1) <= X_RANGE + e.radius && Math.abs(a2) <= s.xHalfWidth + e.radius) ||
               (Math.abs(a2) <= X_RANGE + e.radius && Math.abs(a1) <= s.xHalfWidth + e.radius); }).length;
    }
    case 'envelop': {
      const quads = new Set();
      for (const e of live) {
        if (!inBand(e, s.envelopRange)) continue;
        const a = (e.x - x) * ux + (e.y - y) * uy, b = (e.x - x) * px + (e.y - y) * py;
        if (a !== 0 && b !== 0) quads.add((a > 0 ? 1 : 0) * 2 + (b > 0 ? 1 : 0));
      }
      return quads.size;
    }
    case 'pincer': return live.filter((e) => inBand(e, PINCER_RANGE) &&
      Math.abs(((e.x - x) * ux + (e.y - y) * uy) / d(e)) >= Math.cos(s.pincerHalfAngle)).length;
    case 'diamond': return live.filter((e) => inBand(e, s.diamondRange) &&
      Math.abs(e.x - x) + Math.abs(e.y - y) <= s.diamondRange + e.radius).length;
    case 'broadside': return live.filter((e) => d(e) > BROADSIDE_INNER &&
      d(e) <= s.broadsideOuter + e.radius &&
      Math.abs((e.x - x) * px + (e.y - y) * py) / d(e) >= Math.cos(BROADSIDE_HALF_ANGLE)).length;
    default: throw new Error(`unknown shape ${id}`);
  }
}

function runSeed(seed) {
  const g = new Game(seed);
  g.startGame();
  const disp = {};
  for (const [id, , cd, min] of SHAPES) {
    disp[id] = { calls: 0, resourcePass: 0, passes: 0, max: 0, dist: {}, min };
  }
  for (const [id, method, cd] of SHAPES) {
    const orig = g[method];
    g[method] = function (...a) {
      const st = disp[id];
      st.calls++;
      const p = g.player;
      if (p[cd] <= 0 && p.pulseCd > 0 && p.charge >= COST) {
        st.resourcePass++;
        const c = countGate(g, id, g.enemies);
        st.dist[c] = (st.dist[c] ?? 0) + 1;
        if (c > st.max) st.max = c;
        if (c >= st.min) st.passes++;
      }
      return orig.call(g, ...a);
    };
  }
  const pre = {};
  for (const [id] of SHAPES) pre[id] = { resourcePass: 0, passes: 0, max: 0 };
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
    if (p.pulseCd > 0 && p.charge >= COST) {
      const snap = g.enemies.map((e) => ({ ...e }));
      for (const [id, , cd, min] of SHAPES) {
        if (p[cd] > 0) continue;
        const st = pre[id];
        st.resourcePass++;
        const c = countGate(g, id, snap);
        if (c > st.max) st.max = c;
        if (c >= min) st.passes++;
      }
    }
    g.update(1 / 60, { dx, dy, pulse: true, dash: true });
    g.drainEvents();
  }
  return { seed, state: g.state, wave: g.wave, kills: g.kills, disp, pre,
    fires: Object.fromEntries(SHAPES.map(([id]) => [id, g.attackStats[id]?.fires ?? 0])) };
}

const runs = Array.from({ length: 20 }, (_, i) => i + 1).map(runSeed);
console.log('per-seed eight fires:', runs.map((r) => `${r.seed}:${Object.values(r.fires).reduce((a, b) => a + b, 0)}/${r.kills}${r.state === 'gameover' ? 'D' : ''}`).join(' '));
console.log(`summary: deaths=${runs.filter((r) => r.state === 'gameover').length} medianKills=${[...runs.map((r) => r.kills)].sort((a, b) => a - b)[10]} medianWave=${[...runs.map((r) => r.wave)].sort((a, b) => a - b)[10]}`);
for (const [id] of SHAPES) {
  const tot = (k) => runs.reduce((s, r) => s + r.disp[id][k], 0);
  const preTot = (k) => runs.reduce((s, r) => s + r.pre[id][k], 0);
  const dist = {};
  for (const r of runs) for (const [c, n] of Object.entries(r.disp[id].dist)) dist[c] = (dist[c] ?? 0) + n;
  console.log(`${id}: fires=${runs.reduce((s, r) => s + r.fires[id], 0)} dispatch calls=${tot('calls')} resourcePass=${tot('resourcePass')} passes=${tot('passes')} max=${Math.max(...runs.map((r) => r.disp[id].max))} dist=${JSON.stringify(dist)} | pre-step resourcePass=${preTot('resourcePass')} passes=${preTot('passes')} max=${Math.max(...runs.map((r) => r.pre[id].max))}`);
}
