// Q04 redundancy baseline (measurement only, no behaviour change).
// Protocol from docs/QUALITY-30.md: seeds 1-20, 180 simulated seconds
// each at 60 Hz, the headless smoke test's movement/dash/boon policy
// (flee the nearest enemy, seek the nearest brazier below 25% charge,
// pulse+dash every step, prefer bright-pulse/thorn-glow), default
// bonuses. Fires/hits/charge come from Game.attackStats (filled by
// emit()); opportunities are sampled pre-step from public player state:
// cooldown ready + charge >= cost, plus pulse on cooldown for
// between-pulse attacks (target-geometry gates are NOT reimplemented
// here, so conversion = fires/opportunities understates eligibility
// when no targets are present). An opportunity is counted once per
// cooldown-ready epoch (ready now, not ready at the previous sample),
// not once per eligible step, so conversion stays <= 1. Overlap =
// steps with >=2 dispatch-
// eligible attacks of the same family (they contend for one exclusive
// dispatch slot per step). Usage: node scripts/attack-redundancy.mjs
// Writes docs/Q04-baseline.json and prints a per-family summary.
import { writeFileSync } from 'node:fs';
import { Game, BRAZIERS, ATTACK_TRACKING } from '../src/game/game.js';
import {
  PULSE_COST, FLARE_COST, LASH_COST, LANCE_COST, SUNFALL_COST,
  TETHER_COST, SUNSHOT_COST, JAVELIN_COST, RING_COST, CROSS_COST, BACKDRAFT_COST,
  FLANK_COST, ARC_COST, X_COST, ENVELOP_COST, BREAKER_COST, FARFALL_COST,
  SCOUR_COST, TAIL_COST, WAKE_COST, PINCER_COST, DIAMOND_COST, SQUARE_COST,
  HEX_COST, OCTAGON_COST, SHELL_COST, STAR_COST, RHOMBUS_COST, CRESCENT_COST,
  ECLIPSE_COST, DIAGONAL_COST, BROADSIDE_COST, FRAME_COST, HEXRING_COST,
  OCTRING_COST, DECAGON_COST, DODECAGON_COST, TETRADECAGON_COST, HEXADECAOGON_COST,
} from '../src/game/constants.js';

// Event type -> [cooldown field, cost, requires pulse on cooldown].
// Mirrors the gates in Game.update()/do*(); reprisal is hurt-triggered,
// not dispatched, so it has no opportunity count. echo is derived.
const DISPATCH = {
  pulse: ['pulseCd', PULSE_COST, false],
  flare: ['flareCd', FLARE_COST, true], lash: ['lashCd', LASH_COST, true],
  lance: ['lanceCd', LANCE_COST, true], sunfall: ['sunfallCd', SUNFALL_COST, true],
  tether: ['tetherCd', TETHER_COST, true], sunshot: ['sunshotCd', SUNSHOT_COST, true],
  javelin: ['javelinCd', JAVELIN_COST, true], ring: ['ringCd', RING_COST, true],
  cross: ['crossCd', CROSS_COST, true], backdraft: ['backdraftCd', BACKDRAFT_COST, true],
  flank: ['flankCd', FLANK_COST, true], arc: ['arcCd', ARC_COST, true],
  emberx: ['xCd', X_COST, true], envelop: ['envelopCd', ENVELOP_COST, true],
  breaker: ['breakerCd', BREAKER_COST, true], farfall: ['farfallCd', FARFALL_COST, true],
  scour: ['scourCd', SCOUR_COST, true], tail: ['tailCd', TAIL_COST, true],
  wake: ['wakeCd', WAKE_COST, true], pincer: ['pincerCd', PINCER_COST, true],
  diamond: ['diamondCd', DIAMOND_COST, true], square: ['squareCd', SQUARE_COST, true],
  hex: ['hexCd', HEX_COST, true], octagon: ['octagonCd', OCTAGON_COST, true],
  shell: ['shellCd', SHELL_COST, true], star: ['starCd', STAR_COST, true],
  rhombus: ['rhombusCd', RHOMBUS_COST, true], crescent: ['crescentCd', CRESCENT_COST, true],
  eclipse: ['eclipseCd', ECLIPSE_COST, true], diagonal: ['diagonalCd', DIAGONAL_COST, true],
  broadside: ['broadsideCd', BROADSIDE_COST, true], frame: ['frameCd', FRAME_COST, true],
  hexring: ['hexringCd', HEXRING_COST, true], octring: ['octringCd', OCTRING_COST, true],
  decagon: ['decagonCd', DECAGON_COST, true], dodecagon: ['dodecagonCd', DODECAGON_COST, true],
  tetradecagon: ['tetradecagonCd', TETRADECAGON_COST, true], hexadecagon: ['hexadecagonCd', HEXADECAOGON_COST, true],
};

const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);
const STEPS = 60 * 180;
const LOW_CHARGE = 25;

function runSeed(seed) {
  const g = new Game(seed);
  g.startGame();
  const opportunities = {}; // id -> dispatch-eligible pre-step count
  const overlapSteps = {}; // family -> steps with >=2 eligible of that family
  const eligibleByFamily = {};
  let prevReady = new Set();
  let lowChargeSeconds = 0;
  for (let i = 0; i < STEPS; i++) {
    if (g.state === 'boon') {
      const pick = ['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0];
      g.chooseBoon(pick);
      continue;
    }
    if (g.state !== 'playing') break;
    const p = g.player;
    if (p.charge < LOW_CHARGE) lowChargeSeconds += 1 / 60;
    const perFamily = {};
    const readyNow = new Set();
    for (const [id, [cd, cost, pulseGated]] of Object.entries(DISPATCH)) {
      if (p[cd] <= 0 && p.charge >= cost && (!pulseGated || p.pulseCd > 0)) {
        readyNow.add(id);
        if (!prevReady.has(id)) opportunities[id] = (opportunities[id] ?? 0) + 1;
        const family = ATTACK_TRACKING[id][0];
        perFamily[family] = (perFamily[family] ?? 0) + 1;
      }
    }
    prevReady = readyNow;
    for (const [family, count] of Object.entries(perFamily)) {
      if (count >= 2) overlapSteps[family] = (overlapSteps[family] ?? 0) + 1;
      eligibleByFamily[family] = (eligibleByFamily[family] ?? 0) + count;
    }
    let dx = 0, dy = 0;
    if (p.charge < LOW_CHARGE) {
      const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
      dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
    } else if (g.enemies.length) {
      const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
      dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
      if (dx === 0) dx = 1;
    }
    g.update(1 / 60, { dx, dy, pulse: true, dash: true });
  }
  return {
    seed, finalState: g.state, wave: g.wave, kills: g.kills, score: g.score,
    lowChargeSeconds: Number(lowChargeSeconds.toFixed(1)),
    opportunities, overlapSteps, eligibleByFamily, attackStats: g.attackStats,
  };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];

const runs = SEEDS.map(runSeed);
const families = [...new Set(Object.values(ATTACK_TRACKING).map(([f]) => f))];
const byFamily = {};
for (const family of families) {
  const ids = Object.entries(ATTACK_TRACKING).filter(([, [f]]) => f === family).map(([id]) => id);
  const agg = { attacks: {}, fires: 0, hits: 0, charge: 0, opportunities: 0 };
  for (const id of ids) {
    const fires = runs.reduce((s, r) => s + (r.attackStats[id]?.fires ?? 0), 0);
    const hits = runs.reduce((s, r) => s + (r.attackStats[id]?.hits ?? 0), 0);
    const charge = runs.reduce((s, r) => s + (r.attackStats[id]?.charge ?? 0), 0);
    const opps = runs.reduce((s, r) => s + (r.opportunities[id] ?? 0), 0);
    agg.attacks[id] = { fires, hits, charge, opportunities: opps, conversion: opps ? Number((fires / opps).toFixed(4)) : null };
    agg.fires += fires; agg.hits += hits; agg.charge += charge; agg.opportunities += opps;
  }
  agg.overlapSteps = runs.reduce((s, r) => s + (r.overlapSteps[family] ?? 0), 0);
  agg.conversion = agg.opportunities ? Number((agg.fires / agg.opportunities).toFixed(4)) : null;
  byFamily[family] = agg;
}
const result = {
  task: 'Q04', seeds: SEEDS, secondsPerSeed: 180, hz: 60,
  policy: 'smoke-test bot: flee nearest enemy, brazier below 25% charge, pulse+dash every step, prefer bright-pulse/thorn-glow; default bonuses',
  runs, byFamily,
  summary: {
    deaths: runs.filter((r) => r.finalState === 'gameover').length,
    medianKills: median(runs.map((r) => r.kills)),
    medianWave: median(runs.map((r) => r.wave)),
    medianLowChargeSeconds: median(runs.map((r) => r.lowChargeSeconds)),
  },
};
writeFileSync(new URL('../docs/Q04-baseline.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
for (const [family, agg] of Object.entries(byFamily)) {
  console.log(`${family}: fires=${agg.fires} hits=${agg.hits} charge=${agg.charge} opportunities=${agg.opportunities} conversion=${agg.conversion} overlapSteps(>=2 eligible)=${agg.overlapSteps}`);
}
console.log(JSON.stringify(result.summary));
console.log('wrote docs/Q04-baseline.json');
