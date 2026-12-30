// Seeded RNG (mulberry32). Deterministic so waves and tests are reproducible.
// The returned function stays callable as `rng()` (every existing call site
// relies on that); `getState()`/`setState()` expose the raw 32-bit counter
// as an unsigned integer so a mid-stream position can be saved and restored
// (roadmap L-001, prereq for mid-run saves). The draw sequence itself is
// unchanged: restoring a state reproduces exactly the draws that followed
// the original capture.
export function mulberry32(seed) {
  let a = seed >>> 0;
  const next = function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.getState = () => a >>> 0;
  next.setState = (state) => {
    if (typeof state !== 'number' || !Number.isInteger(state)) {
      throw new TypeError('RNG state must be a finite integer');
    }
    // Normalise through >>> 0, so the signed counter `a` holds the same
    // bit pattern whether the state was saved unsigned (getState) or
    // handed in signed (e.g. -1 for seed -1).
    a = state >>> 0;
  };
  return next;
}

export function randRange(rng, min, max) {
  return min + rng() * (max - min);
}

export function pick(rng, array) {
  return array[Math.floor(rng() * array.length)];
}

export function shuffle(rng, array) {
  const out = [...array];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
