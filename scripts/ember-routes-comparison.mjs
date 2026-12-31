// Q21 ember-routes measurement (no behaviour change in this script).
// Protocol: seeds 1-20, 180 s each at 60 Hz, same boon policy (prefer
// bright-pulse/thorn-glow) and pulse+dash every step for both routes.
// Only the movement policy differs:
//   ignore - the smoke-test bot: flee the nearest enemy, seek the
//            nearest brazier only below 25% charge. Embers are picked
//            up only incidentally, inside the magnet radius.
//   detour - same, but when an ember is on the field it heads for the
//            nearest ember instead of fleeing (brazier still wins
//            below 25% charge). The extreme detour: every ember is
//            chased wherever it fell.
// Metrics: deaths, median wave/kills, median time below 25% charge,
// median distance travelled, median hurt events, median ember pickups
// and median charge wasted on pickups that hit the LANTERN_MAX cap
// (pre-step charge + EMBER_CHARGE_VALUE - 100, when positive), plus
// paired wave wins/ties/losses vs ignore. If detouring does not beat
// ignoring, ember value/attraction needs a tune; if it already wins,
// pin the current values instead. Usage:
//   node scripts/ember-routes-comparison.mjs
import { Game, BRAZIERS } from '../src/game/game.js';
import { LANTERN_MAX, EMBER_CHARGE_VALUE } from '../src/game/constants.js';

const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);
const STEPS = 60 * 180;
const LOW = 25;

const nearestBrazier = (p) => BRAZIERS.reduce((a, c) =>
  Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);

const inputFor = (policy, g) => {
  const p = g.player;
  if (p.charge < LOW) {
    const b = nearestBrazier(p);
    return { dx: Math.sign(b.x - p.x), dy: Math.sign(b.y - p.y), pulse: true, dash: true };
  }
  if (policy === 'detour' && g.embers.length) {
    const e = g.embers.reduce((a, c) =>
      Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
    if (Math.hypot(e.x - p.x, e.y - p.y) > 1) {
      return { dx: Math.sign(e.x - p.x), dy: Math.sign(e.y - p.y), pulse: true, dash: true };
    }
  }
  const nearest = g.enemies.filter((e) => !e.dead)
    .sort((a, c) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(c.x - p.x, c.y - p.y))[0];
  let dx = nearest ? Math.sign(p.x - nearest.x) : 0;
  let dy = nearest ? Math.sign(p.y - nearest.y) : 0;
  if (dx === 0) dx = 1;
  return { dx, dy, pulse: true, dash: true };
};

function runSeed(policy, seed) {
  const g = new Game(seed);
  g.startGame();
  let lowSeconds = 0, distance = 0, hurts = 0, pickups = 0, capWaste = 0;
  for (let i = 0; i < STEPS; i++) {
    if (g.state === 'boon') {
      const pick = ['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0];
      g.chooseBoon(pick);
      continue;
    }
    if (g.state !== 'playing') break;
    const p = g.player;
    const before = { x: p.x, y: p.y };
    const chargeBefore = p.charge;
    if (p.charge < LOW) lowSeconds += 1 / 60;
    g.update(1 / 60, inputFor(policy, g));
    distance += Math.hypot(p.x - before.x, p.y - before.y);
    const events = g.drainEvents();
    hurts += events.filter((e) => e.type === 'hurt').length;
    const got = events.filter((e) => e.type === 'ember').length;
    if (got) {
      pickups += got;
      capWaste += Math.max(0, chargeBefore + EMBER_CHARGE_VALUE * got - LANTERN_MAX);
    }
  }
  return { seed, deaths: g.state === 'gameover' ? 1 : 0, kills: g.kills, wave: g.wave,
    lowSeconds: Number(lowSeconds.toFixed(1)), distance: Math.round(distance), hurts,
    pickups, capWaste: Math.round(capWaste), finalCharge: Math.round(g.player.charge),
    finalState: g.state };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const results = {};
for (const policy of ['ignore', 'detour']) {
  const runs = SEEDS.map((s) => runSeed(policy, s));
  results[policy] = runs;
  console.log(`${policy}: deaths=${runs.reduce((s, r) => s + r.deaths, 0)}/20 medianWave=${median(runs.map((r) => r.wave))} medianKills=${median(runs.map((r) => r.kills))} medianLow=${median(runs.map((r) => r.lowSeconds))}s medianDistance=${median(runs.map((r) => r.distance))}px medianHurts=${median(runs.map((r) => r.hurts))} medianPickups=${median(runs.map((r) => r.pickups))} medianCapWaste=${median(runs.map((r) => r.capWaste))}`);
}
const paired = results.ignore.map((m, i) => {
  const r = results.detour[i];
  return r.wave > m.wave ? 'W' : r.wave < m.wave ? 'L' : 'T';
});
console.log(`paired vs ignore detour: W=${paired.filter((x) => x === 'W').length} T=${paired.filter((x) => x === 'T').length} L=${paired.filter((x) => x === 'L').length} (${paired.join(',')})`);
console.log(`EMBER_CHARGE_VALUE=${EMBER_CHARGE_VALUE} LANTERN_MAX=${LANTERN_MAX} (one ember = ${EMBER_CHARGE_VALUE / 14} of a pulse)`);
