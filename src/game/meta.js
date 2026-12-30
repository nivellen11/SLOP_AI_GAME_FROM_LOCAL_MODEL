// Meta-progression skeleton (roadmap L-005): Ashes, the soft currency
// banked on every finished run, and the Hearth upgrades they will buy.
// Pure and DOM-free, like daily.js/seed.js: main.js owns the
// localStorage read/write under META_KEY, this module only derives the
// save shape, the earn math, and the starting bonuses a run applies.
//
// No purchase flow yet (that is L-010, the Hearth screen): the upgrade
// table and metaBonuses() exist so a future shop spends Ashes on ranks
// whose effect is already wired into Game.startGame(seed, bonuses).
// Daily runs are exempt from bonuses in main.js — they pass {} — but
// they still bank Ashes, since banking costs the shared challenge
// nothing.
import {
  ASHES_PER_BOSS_BANISH, ASHES_PER_ELITE_BANISH, ASHES_PER_KILL,
  ASHES_PER_WAVE_CLEARED, META_UPGRADES,
} from './constants.js';

export const META_KEY = 'emberlight.meta.v1';
export const META_VERSION = 1;

// Starting bonuses for a run with no meta save: exactly today's
// behaviour, so headless callers that pass {} or omit the argument get
// the pre-meta game bit for bit.
export const DEFAULT_META_BONUSES = { maxHpBonus: 0, radiusBonus: 0, brazierRegenMult: 1 };

const cleanCount = (v) => (Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);

// Fresh save: no Ashes, no upgrade ranks, no runs banked.
export function defaultMetaSave() {
  return {
    version: META_VERSION,
    ashes: 0,
    upgrades: Object.fromEntries(META_UPGRADES.map(({ id }) => [id, 0])),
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
  return {
    version: META_VERSION,
    ashes: cleanCount(save.ashes),
    upgrades,
    runs: cleanCount(save.runs),
  };
}

// Ashes earned by one finished run. wavesCleared is preferred when
// given; otherwise it derives from wave (the wave the run died on, so
// wave 1 means no wave was cleared). Every field clamps like a stored
// counter, so a partial stats object earns only what it can prove.
export function ashesForRun({ kills = 0, wave = 1, wavesCleared, bossKills = 0, eliteKills = 0 } = {}) {
  const cleared = wavesCleared === undefined ? Math.max(0, cleanCount(wave) - 1) : cleanCount(wavesCleared);
  return cleanCount(kills) * ASHES_PER_KILL
    + cleared * ASHES_PER_WAVE_CLEARED
    + cleanCount(bossKills) * ASHES_PER_BOSS_BANISH
    + cleanCount(eliteKills) * ASHES_PER_ELITE_BANISH;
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

export function metaBonuses(save) {
  const { upgrades } = sanitizeMetaSave(save);
  const perRank = (id, field) => (upgrades[id] ?? 0) * (UPGRADES_BY_ID[id]?.[field] ?? 0);
  return {
    maxHpBonus: perRank('hardy-heart', 'hpPerRank'),
    radiusBonus: perRank('lantern-focus', 'radiusPerRank'),
    brazierRegenMult: 1 + perRank('warm-braziers', 'brazierRegenPerRank'),
  };
}
