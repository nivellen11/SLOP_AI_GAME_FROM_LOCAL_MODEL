import { mulberry32, shuffle } from './rng.js';
import { BOSS_WAVE_ADD_FRACTION } from './constants.js';

// The boss type for wave `n`: a Warden on every 5th wave, replaced by the
// Husk on waves divisible by 10 and by the Pyre on waves divisible by 15
// (so wave 30 is a Pyre, not a Husk), and null on non-boss waves.
export function bossTypeForWave(n) {
  if (!isBossWave(n)) return null;
  if (n % 15 === 0) return 'pyre';
  return n % 10 === 0 ? 'husk' : 'warden';
}

// Returns an ordered spawn list of enemy type ids for wave `n` (1-based).
// Difficulty grows monotonically; every 5th wave is a boss wave.
export function buildWave(n) {
  const rng = mulberry32(n * 1000 + 7);
  const list = [];
  const add = (type, count) => { for (let i = 0; i < count; i++) list.push(type); };

  add('shade', 6 + 2 * n);
  if (n >= 2) add('skitter', 2 + n);
  if (n >= 3) add('brute', Math.floor(n / 2));
  if (n >= 4) add('bloom', 1 + Math.floor(n / 3));
  // Darts join from wave 6, once the basic roster is learned; waves 1-5
  // are unchanged so the early game stays at its validated difficulty.
  if (n >= 6) add('dart', 1 + Math.floor(n / 4));
  // Leeches join with the darts from wave 6, once the basic roster is
  // learned; waves 1-5 are unchanged, as with darts.
  if (n >= 6) add('leech', 1 + Math.floor(n / 5));
  // Spitters join from wave 8, ranged pressure once the melee roster is
  // learned; waves 1-7 are unchanged, as with darts and leeches.
  if (n >= 8) add('spitter', 1 + Math.floor(n / 6));
  // Thieves join from wave 10, once the ranged threat is learned; waves
  // 1-9 are unchanged, as with the dart, leech and spitter gates.
  if (n >= 10) add('thief', 1 + Math.floor(n / 10));
  // Splitters join from wave 10, once the ranged threat is learned;
  // waves 1-9 are unchanged, as with the dart, leech and spitter gates.
  if (n >= 10) add('splitter', 1 + Math.floor(n / 8));
  // Acolytes join with the splitters from wave 10; waves 1-9 are
  // unchanged, as with the dart, leech, spitter, thief and splitter gates.
  if (n >= 10) add('acolyte', 1 + Math.floor(n / 8));
  if (n % 5 === 0) {
    // Boss waves spawn fewer adds so the fight stays readable. Shuffle
    // BEFORE trimming: `list` is grouped by type (all shades, then
    // skitters, ...), so slicing first kept only shades (+1 skitter) and
    // dropped brutes/blooms entirely. Trimming the shuffled pool keeps
    // ~BOSS_WAVE_ADD_FRACTION of every type, then the boss is added on
    // top and shuffled in so it does not always arrive last.
    const trimmed = shuffle(rng, list).slice(0, Math.ceil(list.length * BOSS_WAVE_ADD_FRACTION));
    return shuffle(rng, [...trimmed, bossTypeForWave(n)]);
  }
  return shuffle(rng, list);
}

export function isBossWave(n) {
  return n > 0 && n % 5 === 0;
}
