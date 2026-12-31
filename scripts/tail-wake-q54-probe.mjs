// Q54 probe (measurement only): why do Ember Tail and Ember Wake fire
// only ~1 time each in 20 full-loadout seeds (attack-redundancy, fresh
// run) while their gates work in unit tests? Unlike the Q48 eight, these
// face the REAR, so the flee bot should populate them. Two views per
// shape, as in Q53: dispatch-time (wrapper around doTail/doWake, real
// gate count as dispatch sees it) and pre-step (same gate on the
// pre-movement state). Isolation = pulse + shape only (setActiveAttacks);
// full = default loadout. Usage: node scripts/tail-wake-q54-probe.mjs
import { Game, BRAZIERS } from '../src/game/game.js';
import { TAIL_COST, TAIL_MIN, TAIL_RANGE, WAKE_COST, WAKE_MIN, WAKE_RANGE } from '../src/game/constants.js';

function countGate(g, id) {
  const s = g.derivedStats();
  const p = g.player;
  const len = Math.hypot(p.lastDx, p.lastDy) || 1;
  const ux = -p.lastDx / len, uy = -p.lastDy / len;
  const live = g.enemies.filter((e) => !e.dead);
  if (id === 'tail') {
    return live.filter((e) => {
      const along = (e.x - p.x) * ux + (e.y - p.y) * uy;
      const perp = Math.abs((e.x - p.x) * uy - (e.y - p.y) * ux);
      return along > s.pulseRadius - e.radius && along <= TAIL_RANGE + e.radius && perp <= s.tailHalfWidth + e.radius;
    }).length;
  }
  const cosLimit = Math.cos(s.wakeHalfAngle);
  return live.filter((e) => {
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    return d > s.pulseRadius + e.radius && d <= WAKE_RANGE + e.radius &&
      ((e.x - p.x) * ux + (e.y - p.y) * uy) / d >= cosLimit;
  }).length;
}

function runSeed(seed, mode) {
  const g = new Game(seed);
  g.startGame();
  const ids = mode === 'full' ? ['tail', 'wake'] : [mode];
  if (mode !== 'full') g.setActiveAttacks(['pulse', mode]);
  const st = {};
  for (const id of ids) st[id] = { calls: 0, resourcePass: 0, passes: 0, max: 0, dist: {} };
  for (const id of ids) {
    const method = id === 'tail' ? 'doTail' : 'doWake';
    const cd = id === 'tail' ? 'tailCd' : 'wakeCd';
    const orig = g[method];
    g[method] = function (...a) {
      const s = st[id];
      s.calls++;
      const p = g.player;
      if (p[cd] <= 0 && p.pulseCd > 0 && p.charge >= (id === 'tail' ? TAIL_COST : WAKE_COST)) {
        s.resourcePass++;
        const c = countGate(g, id);
        s.dist[c] = (s.dist[c] ?? 0) + 1;
        if (c > s.max) s.max = c;
        if (c >= (id === 'tail' ? TAIL_MIN : WAKE_MIN)) s.passes++;
      }
      return orig.call(g, ...a);
    };
  }
  const pre = {};
  for (const id of ids) pre[id] = { resourcePass: 0, passes: 0, max: 0 };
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
    for (const id of ids) {
      const cd = id === 'tail' ? 'tailCd' : 'wakeCd';
      if (p[cd] <= 0 && p.pulseCd > 0 && p.charge >= (id === 'tail' ? TAIL_COST : WAKE_COST)) {
        pre[id].resourcePass++;
        const c = countGate(g, id);
        if (c > pre[id].max) pre[id].max = c;
        if (c >= (id === 'tail' ? TAIL_MIN : WAKE_MIN)) pre[id].passes++;
      }
    }
    g.update(1 / 60, { dx, dy, pulse: true, dash: true });
  }
  const fires = {};
  for (const id of ids) fires[id] = g.attackStats[id]?.fires ?? 0;
  return { seed, mode, state: g.state, wave: g.wave, kills: g.kills, fires, dispatch: st, pre };
}

for (const mode of ['tail', 'wake', 'full']) {
  for (const seed of [1, 2, 3]) {
    const r = runSeed(seed, mode);
    console.log(JSON.stringify(r));
  }
}
