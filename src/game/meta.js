// Meta-progression skeleton (roadmap L-005): Ashes, the soft currency
// banked on every finished run, and the Hearth upgrades they will buy.
// Pure and DOM-free, like daily.js/seed.js: main.js owns the
// localStorage read/write under META_KEY, this module only derives the
// save shape, the earn math, and the starting bonuses a run applies.
//
// The Hearth purchase flow (roadmap L-010) is buyUpgrade()/nextUnlock()
// below, spending Ashes on ranks whose effect metaBonuses() already
// wires into Game.startGame(seed, bonuses).
// Daily runs are exempt from bonuses in main.js — they pass {} — but
// they still bank Ashes, since banking costs the shared challenge
// nothing.
import {
  ASHES_PER_BOSS_BANISH, ASHES_PER_ELITE_BANISH, ASHES_PER_KILL,
  ASHES_PER_THIEF_BANISH, LEGACY_POLYGON_UNLOCKS,
  ASHES_PER_WAVE_CLEARED, EMBER_GREED_SCORE_PER_ASH, META_UPGRADES,
  TRIAL_VOWS,
} from './constants.js';

export const META_KEY = 'emberlight.meta.v1';
export const META_VERSION = 1;

// Starting bonuses for a run with no meta save: exactly today's
// behaviour, so headless callers that pass {} or omit the argument get
// the pre-meta game bit for bit.
export const DEFAULT_META_BONUSES = { maxHpBonus: 0, radiusBonus: 0, brazierRegenMult: 1, drainMult: 1, scoreMult: 1, ashesMult: 1 };

const cleanCount = (v) => (Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);

// Fresh save: no Ashes, no upgrade ranks, no runs banked.
export function defaultMetaSave() {
  return {
    version: META_VERSION,
    ashes: 0,
    // Q08: retired polygon unlock ids keep a slot at 0 so old saves
    // round-trip unchanged through sanitizeMetaSave().
    upgrades: Object.fromEntries([...META_UPGRADES.map(({ id }) => [id, 0]), ...LEGACY_POLYGON_UNLOCKS.map((id) => [id, 0])]),
    vows: Object.fromEntries(TRIAL_VOWS.map(({ id }) => [id, false])),
    runs: 0,
  };
}

// Coerce an untrusted stored value (JSON from localStorage) into a safe
// save: non-objects fall back to a fresh save, unknown upgrade ids are
// dropped, and every counter/rank clamps to a non-negative integer with
// ranks capped at their maxRank — a corrupt or hand-edited save can
// never crash the menu or inflate a bonus.
export function sanitizeMetaSave(save) {
  if (!save || typeof save !== 'object' || Array.isArray(save)) return defaultMetaSave();
  const upgrades = {};
  for (const def of META_UPGRADES) {
    upgrades[def.id] = Math.min(def.maxRank, cleanCount(save.upgrades?.[def.id]));
  }
  // Q08: preserve retired polygon unlock ranks (one-time buys, maxRank 1)
  // instead of dropping them as unknown ids.
  for (const id of LEGACY_POLYGON_UNLOCKS) upgrades[id] = Math.min(1, cleanCount(save.upgrades?.[id]));
  return {
    version: META_VERSION,
    ashes: cleanCount(save.ashes),
    upgrades,
    // Trials vows (L-012): only known ids, only strict true counts — a
    // hand-edited save can never invent a vow or a reward multiplier.
    vows: Object.fromEntries(TRIAL_VOWS.map(({ id }) => [id, save.vows?.[id] === true])),
    runs: cleanCount(save.runs),
  };
}

// Ashes earned by one finished run. wavesCleared is preferred when
// given; otherwise it derives from wave (the wave the run died on, so
// wave 1 means no wave was cleared). Every field clamps like a stored
// counter, so a partial stats object earns only what it can prove.
export function ashesForRun({ kills = 0, wave = 1, wavesCleared, bossKills = 0, eliteKills = 0, thiefKills = 0, score = 0, emberGreedStacks = 0, ashesMult = 1 } = {}) {
  const cleared = wavesCleared === undefined ? Math.max(0, cleanCount(wave) - 1) : cleanCount(wavesCleared);
  // Ember Greed (L-011): a boon held during the run converts the final
  // score into bonus Ashes, sqrt(stacks) like the other boons. No stacks
  // (the default) pays nothing, so every pre-L-011 earn total is unchanged.
  const greed = Math.floor((cleanCount(score) / EMBER_GREED_SCORE_PER_ASH) * Math.sqrt(cleanCount(emberGreedStacks)));
  // Trials vows (L-012): the run's Ashes multiplier applies to the whole
  // earn, floored once at the end; 1 (the default) leaves totals unchanged.
  const mult = Number.isFinite(ashesMult) && ashesMult > 0 ? ashesMult : 1;
  return Math.floor((
    cleanCount(kills) * ASHES_PER_KILL
    + cleared * ASHES_PER_WAVE_CLEARED
    + cleanCount(bossKills) * ASHES_PER_BOSS_BANISH
    + cleanCount(eliteKills) * ASHES_PER_ELITE_BANISH
    + cleanCount(thiefKills) * ASHES_PER_THIEF_BANISH
    + greed
  ) * mult);
}

// Fold one finished run into the stored save (pure: returns a new save,
// never mutates the input). Banking always adds to the Ashes bank and
// counts one finished run, even for a zero-Ashes wave-1 death.
export function bankRun(save, stats = {}) {
  const previous = sanitizeMetaSave(save);
  return {
    ...previous,
    ashes: previous.ashes + ashesForRun(stats),
    runs: previous.runs + 1,
  };
}

// Starting bonuses for a run, derived from the (sanitised) upgrade
// ranks: linear per rank, capped by maxRank. Returns a fresh object on
// every call, so callers cannot mutate a shared default.
const UPGRADES_BY_ID = Object.fromEntries(META_UPGRADES.map((u) => [u.id, u]));

// Ashes cost of the next rank of `id` in `save`, or null when the id is
// unknown or the upgrade is already at maxRank — the two cases where no
// purchase is possible regardless of the Ashes balance.
export function nextUpgradeCost(save, id) {
  const def = UPGRADES_BY_ID[id];
  if (!def) return null;
  const rank = sanitizeMetaSave(save).upgrades[id] ?? 0;
  return rank < def.maxRank ? def.costs[rank] : null;
}

// Buy the next rank of `id` (roadmap L-010): a pure fold like bankRun —
// returns a new save with the cost deducted and the rank raised, or null
// when the purchase is impossible (unknown id, maxed, or not enough
// Ashes), so the caller can show why instead of silently doing nothing.
// The input save is never mutated.
export function buyUpgrade(save, id) {
  const previous = sanitizeMetaSave(save);
  const def = UPGRADES_BY_ID[id];
  if (!def) return null;
  const rank = previous.upgrades[id] ?? 0;
  const cost = rank < def.maxRank ? def.costs[rank] : null;
  if (cost === null || previous.ashes < cost) return null;
  return {
    ...previous,
    ashes: previous.ashes - cost,
    upgrades: { ...previous.upgrades, [id]: rank + 1 },
  };
}

// The cheapest unmaxed next rank across all upgrades — the "next unlock
// in N Ashes" hint on the Hearth screen — or null when everything is
// maxed. Ties keep META_UPGRADES order, so the hint is deterministic.
export function nextUnlock(save) {
  const clean = sanitizeMetaSave(save);
  let best = null;
  for (const def of META_UPGRADES) {
    const rank = clean.upgrades[def.id] ?? 0;
    const cost = rank < def.maxRank ? def.costs[rank] : null;
    if (cost !== null && (best === null || cost < best.cost)) {
      best = { id: def.id, name: def.name, rank: rank + 1, cost };
    }
  }
  return best;
}

export function metaBonuses(save) {
  const { upgrades, vows } = sanitizeMetaSave(save);
  const perRank = (id, field) => (upgrades[id] ?? 0) * (UPGRADES_BY_ID[id]?.[field] ?? 0);
  const bonuses = {
    maxHpBonus: perRank('hardy-heart', 'hpPerRank'),
    radiusBonus: perRank('lantern-focus', 'radiusPerRank'),
    brazierRegenMult: 1 + perRank('warm-braziers', 'brazierRegenPerRank'),
    drainMult: 1, scoreMult: 1, ashesMult: 1,
  };
  // Trials vows (L-012) compose multiplicatively on drain/score/Ashes and
  // additively on starting HP, so two vows stack on every multiplier and
  // Hardy Heart can offset Fragile Flame. Off by default.
  for (const def of TRIAL_VOWS) {
    if (!vows[def.id]) continue;
    bonuses.drainMult *= def.drainMult;
    bonuses.scoreMult *= def.scoreMult;
    bonuses.ashesMult *= def.ashesMult;
    bonuses.maxHpBonus += def.hpDelta;
  }
  return bonuses;
}

// Toggle a Trial vow (roadmap L-012): a pure fold like buyUpgrade —
// returns a new save with the vow flipped, or null for an unknown id, so
// the Hearth can explain instead of silently doing nothing. No cost.
export function toggleVow(save, id) {
  if (!TRIAL_VOWS.some((v) => v.id === id)) return null;
  const previous = sanitizeMetaSave(save);
  return { ...previous, vows: { ...previous.vows, [id]: !previous.vows[id] } };
}

// Boon ids unlocked by Hearth purchases (roadmap L-011): a META_UPGRADES
// entry with a `boon` field at rank >= 1. In META_UPGRADES order; a fresh
// or corrupt save unlocks nothing, so rollBoons() sees today's pool.
export function unlockedBoons(save) {
  const { upgrades } = sanitizeMetaSave(save);
  // Q08: buying any retired per-shape polygon unlock once grants the
  // consolidated `sunpolygon` boon (once, at its META_UPGRADES slot);
  // a fresh or corrupt save unlocks nothing.
  const legacyPolygon = LEGACY_POLYGON_UNLOCKS.some((id) => (upgrades[id] ?? 0) >= 1);
  return META_UPGRADES.filter((def) => def.boon
    && ((upgrades[def.id] ?? 0) >= 1 || (def.boon === 'sunpolygon' && legacyPolygon))).map((def) => def.boon);
}

// Lantern ids unlocked by Hearth purchases (roadmap L-019): a
// META_UPGRADES entry with a `lantern` field at rank >= 1. 'classic' is
// always available and is not an unlock, so a fresh save returns [].
export function unlockedLanterns(save) {
  const { upgrades } = sanitizeMetaSave(save);
  return META_UPGRADES.filter((def) => def.lantern && (upgrades[def.id] ?? 0) >= 1).map((def) => def.lantern);
}
