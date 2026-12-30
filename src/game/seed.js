// Run seeds (roadmap L-004): the integer every run is seeded with —
// random starts draw from [0, MAX_SEED], daily runs hash into the same
// range. Pure and DOM-free, like daily.js: main.js owns the menu input
// and clipboard, this module only parses user-supplied seeds and formats
// the share line shown on game over.
import { BOONS } from './boons.js';

// Largest seed the browser ever generates: Math.floor(Math.random() *
// 0x80000000) and dailySeed's & 0x7fffffff mask both stay below 2^31.
export const MAX_SEED = 0x7fffffff;

const inRange = (n) => Number.isInteger(n) && n >= 0 && n <= MAX_SEED;

// Parse a seed from user input: a bare decimal integer (as typed or as a
// number) or a share line produced by formatShareText(). Returns the
// integer seed, or null for anything else — empty, signed, decimal, hex,
// out-of-range, or text with no "seed N" — so callers can reject the input
// without starting a run.
export function parseSeed(input) {
  if (typeof input === 'number') return inRange(input) ? input : null;
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^\d+$/.test(trimmed)) {
    const n = Number(trimmed);
    return inRange(n) ? n : null;
  }
  const match = /\bseed\s*[:#-]?\s*(\d+)/i.exec(trimmed);
  if (match) {
    const n = Number(match[1]);
    return inRange(n) ? n : null;
  }
  return null;
}

// One-line summary of a finished run for sharing: seed, wave, score,
// banishes, and the build. The build lists boons in canonical BOONS
// order (not acquisition order) so the same run always formats the same,
// with "×N" for stacks; unknown ids and non-positive counts are dropped.
export function formatShareText({ seed, wave, score, kills = 0, boonCounts = {} }) {
  const build = BOONS
    .map((boon) => ({ name: boon.name, count: Math.floor(boonCounts[boon.id] ?? 0) }))
    .filter(({ count }) => count > 0)
    .map(({ name, count }) => (count > 1 ? `${name} ×${count}` : name));
  return `Emberlight — seed ${seed} · wave ${wave} · score ${score} · ${kills} banished · Build: ${build.join(', ') || 'none'}`;
}
