// Q20 brazier-camping measurement (no behaviour change in this script).
// Protocol: seeds 1-20, 180 s each at 60 Hz, same boon policy (prefer
// bright-pulse/thorn-glow) and pulse+dash every step for all three
// routes. Only the movement policy differs:
//   stationary  - never moves (dx=dy=0); dash has no direction to spend.
//   corner-camp - seeks the nearest brazier every step, i.e. sits inside
//                 a refuel ring whenever one is reachable.
//   mobile      - the smoke-test bot: flees the nearest enemy, seeks the
//                 nearest brazier only below 25% charge.
// Metrics: deaths, median wave/kills, median time below 25% charge,
// median time inside a brazier ring, median distance travelled, median
// hurt events, and paired wave wins/ties/losses vs mobile. If
// corner-camping does not dominate mobile on survival/kills, no
// refill-exposure tuning is justified. Usage:
//   node scripts/brazier-camping-comparison.mjs
import { Game, BRAZIERS } from '../src/game/game.js';
import { BRAZIER_RADIUS, PLAYER_RADIUS, LANTERN_MAX } from '../src/game/constants.js';

const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);
const STEPS = 60 * 180;
const LOW = 25;

const nearestBrazier = (p) => BRAZIERS.reduce((a, c) =>
  Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
const inBrazier = (p) => BRAZIERS.some((b) => Math.hypot(b.x - p.x, b.y - p.y) < BRAZIER_RADIUS + p.radius);

const inputFor = (policy, g) => {
  const p = g.player;
  if (policy === 'stationary') return { dx: 0, dy: 0, pulse: true, dash: true };
  const b = nearestBrazier(p);
  if (policy === 'corner-camp') return { dx: Math.sign(b.x - p.x), dy: Math.sign(b.y - p.y), pulse: true, dash: true };
  const nearest = g.enemies.filter((e) => !e.dead)
    .sort((a, c) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(c.x - p.x, c.y - p.y))[0];
  let dx = nearest ? Math.sign(p.x - nearest.x) : 0;
  let dy = nearest ? Math.sign(p.y - nearest.y) : 0;
  if (p.charge < LOW) { dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y); }
  return { dx, dy, pulse: true, dash: true };
};

function runSeed(policy, seed) {
  const g = new Game(seed);
  g.startGame();
  let lowSeconds = 0, brazierSeconds = 0, distance = 0, hurts = 0, emptySeconds = 0;
  for (let i = 0; i < STEPS; i++) {
    if (g.state === 'boon') {
      const pick = ['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0];
      g.chooseBoon(pick);
      continue;
    }
    if (g.state !== 'playing') break;
    const p = g.player;
    const before = { x: p.x, y: p.y };
    if (p.charge < LOW) lowSeconds += 1 / 60;
    if (p.charge === 0) emptySeconds += 1 / 60;
    if (inBrazier(p)) brazierSeconds += 1 / 60;
    g.update(1 / 60, inputFor(policy, g));
    distance += Math.hypot(p.x - before.x, p.y - before.y);
    hurts += g.drainEvents().filter((e) => e.type === 'hurt').length;
  }
  return { seed, deaths: g.state === 'gameover' ? 1 : 0, kills: g.kills, wave: g.wave,
    lowSeconds: Number(lowSeconds.toFixed(1)), brazierSeconds: Number(brazierSeconds.toFixed(1)),
    distance: Math.round(distance), hurts, emptySeconds: Number(emptySeconds.toFixed(1)),
    finalCharge: Math.round(g.player.charge), finalState: g.state };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const results = {};
for (const policy of ['stationary', 'corner-camp', 'mobile']) {
  const runs = SEEDS.map((s) => runSeed(policy, s));
  results[policy] = runs;
  console.log(`${policy}: deaths=${runs.reduce((s, r) => s + r.deaths, 0)}/20 medianWave=${median(runs.map((r) => r.wave))} medianKills=${median(runs.map((r) => r.kills))} medianLow=${median(runs.map((r) => r.lowSeconds))}s medianBrazier=${median(runs.map((r) => r.brazierSeconds))}s medianEmpty=${median(runs.map((r) => r.emptySeconds))}s medianDistance=${median(runs.map((r) => r.distance))}px medianHurts=${median(runs.map((r) => r.hurts))}`);
}
for (const policy of ['stationary', 'corner-camp']) {
  const paired = results.mobile.map((m, i) => {
    const r = results[policy][i];
    return r.wave > m.wave ? 'W' : r.wave < m.wave ? 'L' : 'T';
  });
  console.log(`paired vs mobile ${policy}: W=${paired.filter((x) => x === 'W').length} T=${paired.filter((x) => x === 'T').length} L=${paired.filter((x) => x === 'L').length} (${paired.join(',')})`);
}
console.log(`LANTERN_MAX=${LANTERN_MAX} netRefillAtBrazier=BRAZIER_REGEN(30)-LANTERN_DRAIN_PER_SEC(2.4)=27.6/s -> 0-to-full ~${(LANTERN_MAX / 27.6).toFixed(2)}s`);
