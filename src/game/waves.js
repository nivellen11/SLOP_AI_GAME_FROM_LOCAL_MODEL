import { mulberry32, shuffle } from './rng.js';

// Returns an ordered spawn list of enemy type ids for wave `n` (1-based).
// Difficulty grows monotonically; every 5th wave is a Warden boss wave.
export function buildWave(n) {
  const rng = mulberry32(n * 1000 + 7);
  const list = [];
  const add = (type, count) => { for (let i = 0; i < count; i++) list.push(type); };

  add('shade', 6 + 2 * n);
  if (n >= 2) add('skitter', 2 + n);
  if (n >= 3) add('brute', Math.floor(n / 2));
  if (n >= 4) add('bloom', 1 + Math.floor(n / 3));
  if (n % 5 === 0) {
    add('warden', 1);
    // Boss waves spawn fewer adds so the fight stays readable.
    return shuffle(rng, list.slice(0, Math.ceil(list.length * 0.55)).concat('warden'));
  }
  return shuffle(rng, list);
}

export function isBossWave(n) {
  return n > 0 && n % 5 === 0;
}
