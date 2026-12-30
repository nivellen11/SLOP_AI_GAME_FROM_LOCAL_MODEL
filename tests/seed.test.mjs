import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { MAX_SEED, formatShareText, parseSeed } from '../src/game/seed.js';

// Pure module (roadmap L-004): seeds are the only thing that makes two
// runs the same, so parsing and share-text formatting are pinned here,
// without the DOM harness main.js needs.
test('parseSeed accepts numbers and bare decimal strings in range', () => {
  assert.equal(MAX_SEED, 2147483647);
  assert.equal(parseSeed(0), 0);
  assert.equal(parseSeed(424242), 424242);
  assert.equal(parseSeed(MAX_SEED), MAX_SEED);
  assert.equal(parseSeed('0'), 0);
  assert.equal(parseSeed('  424242\n'), 424242, 'surrounding whitespace is trimmed');
  assert.equal(parseSeed('00042'), 42, 'leading zeros parse as the same seed');
});

test('parseSeed rejects out-of-range and non-decimal input', () => {
  for (const bad of [-1, 1.5, NaN, Infinity, MAX_SEED + 1, null, undefined, true, {}, []]) {
    assert.equal(parseSeed(bad), null, `${JSON.stringify(bad)} is not a seed`);
  }
  for (const bad of ['', '   ', '-1', '+1', '1.5', '0x2a', '42abc', 'abc42', 'seed', 'seed:']) {
    assert.equal(parseSeed(bad), null, `${JSON.stringify(bad)} is not a seed`);
  }
});

test('parseSeed extracts the seed from a share line', () => {
  assert.equal(parseSeed('Emberlight — seed 424242 · wave 7 · score 1200'), 424242);
  assert.equal(parseSeed('SEED: 7'), 7);
  assert.equal(parseSeed('seed#99'), 99);
  assert.equal(parseSeed('seed 2147483648'), null, 'an out-of-range share seed is rejected');
  assert.equal(parseSeed('wave 7 · score 1200'), null, 'no seed field, no seed');
});

test('formatShareText lists the build in canonical order with stack counts', () => {
  assert.equal(
    formatShareText({ seed: 424242, wave: 7, score: 1200, kills: 42, boonCounts: { 'thorn-glow': 2, 'bright-pulse': 1 } }),
    'Emberlight — seed 424242 · wave 7 · score 1200 · 42 banished · Build: Bright Pulse, Thorn Glow ×2',
    'canonical BOONS order, not acquisition order');
  assert.equal(
    formatShareText({ seed: 1, wave: 1, score: 0, kills: 0, boonCounts: {} }),
    'Emberlight — seed 1 · wave 1 · score 0 · 0 banished · Build: none');
  assert.equal(
    formatShareText({ seed: 1, wave: 2, score: 10, kills: 1, boonCounts: { 'no-such-boon': 3, 'vital-ember': 0, 'swift-dash': -1 } }),
    'Emberlight — seed 1 · wave 2 · score 10 · 1 banished · Build: none',
    'unknown ids and non-positive counts are dropped');
});

test('a parsed share seed reproduces the identical wave-1 run', () => {
  // The roadmap's L-004 pin: the seed shown on game over, pasted back
  // into "Play a seed", must replay the run — wave-1 composition, then
  // the seed-driven spawn positions/speeds. (Wave composition itself is
  // seeded by wave number in buildWave; the run seed drives spawnEnemy.)
  const spawns = (g) => {
    const out = [];
    for (let i = 0; i < 5; i++) {
      g.spawnEnemy(['shade', 'skitter', 'brute'][i % 3]);
      const e = g.enemies.at(-1);
      out.push([e.x, e.y, e.speed, e.seed]);
    }
    return out;
  };
  const exported = parseSeed(formatShareText({ seed: 424242, wave: 7, score: 1200, kills: 42, boonCounts: {} }));
  assert.equal(exported, 424242, 'share text round-trips to its seed');
  const a = new Game(1); a.startGame(exported);
  const b = new Game(999); b.startGame(parseSeed('424242'));
  assert.equal(a.seed, 424242);
  assert.deepEqual(b.spawnQueue, a.spawnQueue, 'same seed, same wave-1 composition');
  const aSpawns = spawns(a);
  assert.deepEqual(spawns(b), aSpawns, 'same seed, same first spawns');
  const c = new Game(1); c.startGame(parseSeed('424243'));
  assert.notDeepEqual(spawns(c), aSpawns, 'a different seed diverges');
});
