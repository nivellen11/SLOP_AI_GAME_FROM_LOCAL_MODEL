// Q52 probe (measurement only): Envelop fires 0 times even in
// pulse+shape isolation under flee/approach bots (Q48/Q49). Measure
// dispatch-time quadrant occupancy in isolation (pulse + envelop
// only) under hold / flee / approach bots, seeds 1-3, 180s: how
// often do resource-passing steps (envelopCd<=0, pulseCd>0,
// charge>=cost) have 0-4 quadrants occupied in the real band, and
// would counterfactual bands (no inner cutoff, outer 220) have
// passed? The wrapper snapshots occupancy before doEmberEnvelop
// runs, exactly as dispatch sees it.
// Usage: node scripts/envelop-q52-probe.mjs
import { Game, BRAZIERS } from '../src/game/game.js';
import { ENVELOP_COST, ENVELOP_RANGE } from '../src/game/constants.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function quadrantCount(g, inBand) {
  const p = g.player;
  const len = Math.hypot(p.lastDx, p.lastDy) || 1;
  const ux = p.lastDx / len, uy = p.lastDy / len;
  const vx = -uy, vy = ux;
  const seen = new Set();
  for (const e of g.enemies) {
    if (e.dead || !inBand(e)) continue;
    const along = (e.x - p.x) * ux + (e.y - p.y) * uy;
    const perp = (e.x - p.x) * vx + (e.y - p.y) * vy;
    if (along !== 0 && perp !== 0) seen.add((along > 0 ? 1 : 0) * 2 + (perp > 0 ? 1 : 0));
  }
  return seen.size;
}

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
  } else if ((mode === 'flee' || mode === 'full-flee') && g.enemies.length) {
    const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
    dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
    if (dx === 0) dx = 1;
  } else if (mode === 'approach' && g.enemies.length) {
    const cx = g.enemies.reduce((s, e) => s + e.x, 0) / g.enemies.length;
    const cy = g.enemies.reduce((s, e) => s + e.y, 0) / g.enemies.length;
    if (Math.hypot(cx - p.x, cy - p.y) >= 170) { dx = Math.sign(cx - p.x); dy = Math.sign(cy - p.y); }
  }
  g.update(1 / 60, { dx, dy, pulse: true, dash: mode === 'flee' || mode === 'full-flee' });
  g.drainEvents();
}

function wrap(g, stats) {
  const orig = g.doEmberEnvelop;
  g.doEmberEnvelop = function (...a) {
    stats.calls++;
    const p = g.player;
    if (p.envelopCd <= 0 && p.pulseCd > 0 && p.charge >= ENVELOP_COST) {
      stats.tried++;
      const pulseR = g.derivedStats().pulseRadius;
      const range = g.derivedStats().envelopRange;
      const band = (e) => { const d = dist(e, p); return d > pulseR + e.radius && d <= range + e.radius; };
      const quad = quadrantCount(g, band);
      stats.quadDist[quad] = (stats.quadDist[quad] ?? 0) + 1;
      if (quad === 4) stats.quad4++;
      const noInner = quadrantCount(g, (e) => dist(e, p) <= range + e.radius);
      if (noInner === 4) stats.noInner4++;
      const wide220 = quadrantCount(g, (e) => { const d = dist(e, p); return d > pulseR + e.radius && d <= 220 + e.radius; });
      if (wide220 === 4) stats.wide220_4++;
      const wide260 = quadrantCount(g, (e) => { const d = dist(e, p); return d > pulseR + e.radius && d <= 260 + e.radius; });
      if (wide260 === 4) stats.wide260_4++;
    }
    const r = orig.call(g, ...a);
    if (r) stats.fires++;
    return r;
  };
}

for (const mode of ['hold', 'flee', 'approach', 'full-flee']) {
  console.log(`=== ${mode} (${mode === 'full-flee' ? 'full loadout' : 'isolation pulse+envelop'}) ===`);
  for (const seed of [1, 2, 3]) {
    const g = new Game(seed);
    g.startGame();
    if (mode !== 'full-flee') g.setActiveAttacks(['pulse', 'envelop']);
    const stats = { calls: 0, tried: 0, fires: 0, quadDist: {}, quad4: 0, noInner4: 0, wide220_4: 0, wide260_4: 0 };
    wrap(g, stats);
    for (let i = 0; i < 60 * 180; i++) {
      if (g.state !== 'playing' && g.state !== 'boon') break;
      step(g, mode);
    }
    console.log(`seed ${seed}: fires=${stats.fires} tried=${stats.tried} calls=${stats.calls} quadDist=${JSON.stringify(stats.quadDist)} quad4=${stats.quad4} noInner4=${stats.noInner4} wide220_4=${stats.wide220_4} wide260_4=${stats.wide260_4} state=${g.state} w${g.wave} k${g.kills}`);
  }
}
console.log(`constants: ENVELOP_RANGE=${ENVELOP_RANGE} ENVELOP_COST=${ENVELOP_COST}`);
