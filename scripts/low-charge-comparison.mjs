// Q19 low-charge measurement (no behaviour change in this script).
// Protocol: seeds 1-20, 180 s each at 60 Hz, the smoke-test bot (flee
// the nearest enemy, seek the nearest brazier below 25% charge,
// pulse+dash every step, prefer bright-pulse/thorn-glow), default
// bonuses. Buckets charge by the pre-step value: attack charge debits
// (chargeLedger.attack delta) are attributed to the bucket the player
// was in when the step ran, and "starved steps" are steps with a living
// enemy, pulse cooldown expired, charge in [LASH_COST, PULSE_COST) but
// no tracked attack event at all — the between-pulse family is gated
// on pulseCd > 0, so only spark/lance can rescue those steps.
// Usage: node scripts/low-charge-comparison.mjs
import { Game, BRAZIERS, ATTACK_TRACKING } from '../src/game/game.js';
import { LASH_COST, PULSE_COST } from '../src/game/constants.js';

const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);
const STEPS = 60 * 180;
const LOW = 25;

function bucket(charge) {
  if (charge < LASH_COST) return 'belowCheapest';
  if (charge < PULSE_COST) return 'pulseStarved';
  if (charge < LOW) return 'low';
  return 'normal';
}

function runSeed(seed) {
  const g = new Game(seed);
  g.startGame();
  const spend = { belowCheapest: 0, pulseStarved: 0, low: 0, normal: 0 };
  const fires = { belowCheapest: 0, pulseStarved: 0, low: 0, normal: 0 };
  let starvedSteps = 0, lowSeconds = 0, starvedSeconds = 0, emptySeconds = 0;
  let dashAtZero = 0, dashes = 0;
  for (let i = 0; i < STEPS; i++) {
    if (g.state === 'boon') {
      const pick = ['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0];
      g.chooseBoon(pick);
      continue;
    }
    if (g.state !== 'playing') break;
    const p = g.player;
    const preCharge = p.charge;
    const preLedger = g.chargeLedger.attack;
    if (preCharge < LOW) lowSeconds += 1 / 60;
    if (preCharge < PULSE_COST) starvedSeconds += 1 / 60;
    if (preCharge === 0) emptySeconds += 1 / 60;
    let dx = 0, dy = 0;
    const nearest = g.enemies.filter((e) => !e.dead).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (nearest) { dx = Math.sign(p.x - nearest.x); dy = Math.sign(p.y - nearest.y); }
    if (preCharge < LOW) {
      const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
      dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
    }
    g.update(1 / 60, { dx, dy, pulse: true, dash: true });
    const events = g.drainEvents();
    const attackEvents = events.filter((e) => ATTACK_TRACKING[e.type]);
    const b = bucket(preCharge);
    spend[b] += g.chargeLedger.attack - preLedger;
    fires[b] += attackEvents.length;
    if (events.some((e) => e.type === 'dash')) { dashes++; if (preCharge === 0) dashAtZero++; }
    if (preCharge >= LASH_COST && preCharge < PULSE_COST && p.pulseCd <= 0
      && g.enemies.some((e) => !e.dead) && attackEvents.length === 0) starvedSteps++;
  }
  return { seed, spend, fires, starvedSteps, lowSeconds: Number(lowSeconds.toFixed(1)), starvedSeconds: Number(starvedSeconds.toFixed(1)), emptySeconds: Number(emptySeconds.toFixed(1)), dashAtZero, dashes, kills: g.kills, wave: g.wave, finalState: g.state };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const runs = SEEDS.map(runSeed);
const total = (key) => runs.reduce((s, r) => s + r[key], 0);
for (const k of ['belowCheapest', 'pulseStarved', 'low', 'normal']) {
  console.log(`bucket ${k}: spend=${runs.reduce((s, r) => s + r.spend[k], 0)} fires=${runs.reduce((s, r) => s + r.fires[k], 0)}`);
}
console.log(`starvedSteps=${total('starvedSteps')} medianLow=${median(runs.map((r) => r.lowSeconds))}s medianStarved=${median(runs.map((r) => r.starvedSeconds))}s medianEmpty=${median(runs.map((r) => r.emptySeconds))}s dashAtZero=${total('dashAtZero')}/${total('dashes')} deaths=${runs.filter((r) => r.finalState === 'gameover').length} medianKills=${median(runs.map((r) => r.kills))} medianWave=${median(runs.map((r) => r.wave))}`);
console.log(`perSeedStarved=${runs.map((r) => r.starvedSteps).join(',')}`);
