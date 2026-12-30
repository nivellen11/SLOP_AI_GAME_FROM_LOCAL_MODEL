import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mulberry32 } from '../src/game/rng.js';
import { Game } from '../src/game/game.js';

// L-001: mulberry32 state serialization. The callable rng() API and its
// draw sequence are unchanged; getState/setState only expose the counter.

test('rng draw sequence is unchanged (pinned values)', () => {
  const rng = mulberry32(42);
  assert.deepEqual(
    Array.from({ length: 10 }, () => rng()),
    [
      0.6011037519201636, 0.44829055899754167, 0.8524657934904099,
      0.6697340414393693, 0.17481389874592423, 0.5265925421845168,
      0.2732279943302274, 0.6247446539346129, 0.8654746483080089,
      0.4723170551005751,
    ],
  );
  const one = mulberry32(1);
  assert.deepEqual(
    Array.from({ length: 3 }, () => one()),
    [0.6270739405881613, 0.002735721180215478, 0.5274470399599522],
  );
});

test('getState before the first draw returns seed >>> 0', () => {
  assert.equal(mulberry32(42).getState(), 42);
  assert.equal(mulberry32(-1).getState(), 4294967295);
  assert.equal(mulberry32(4294967297).getState(), 1);
  assert.equal(mulberry32(0).getState(), 0);
});

test('save/restore mid-stream reproduces the next 100 draws', () => {
  for (const seed of [0, 1, 42, 20261229, -7]) {
    for (const advance of [0, 1, 7, 100]) {
      const reference = mulberry32(seed);
      for (let i = 0; i < advance; i++) reference();

      const saved = mulberry32(seed);
      for (let i = 0; i < advance; i++) saved();
      const state = saved.getState();
      assert.ok(Number.isInteger(state) && state >= 0 && state <= 4294967295,
        'state is a JSON-safe unsigned 32-bit integer');

      // Restoring into a differently-seeded stream, and into the same one,
      // both reproduce the reference's next 100 draws exactly.
      const restoredOther = mulberry32(999999);
      restoredOther.setState(state);
      const restoredSame = mulberry32(seed);
      for (let i = 0; i < advance; i++) restoredSame();
      restoredSame.setState(state);

      for (let i = 0; i < 100; i++) {
        const expected = reference();
        assert.equal(restoredOther(), expected, `seed ${seed} advance ${advance} draw ${i}`);
        assert.equal(restoredSame(), expected, `seed ${seed} advance ${advance} draw ${i}`);
      }
    }
  }
});

test('restoring the same state twice rewinds to the same draws', () => {
  const rng = mulberry32(123);
  for (let i = 0; i < 5; i++) rng();
  const state = rng.getState();
  const firstPass = Array.from({ length: 10 }, () => rng());
  rng.setState(state);
  assert.deepEqual(Array.from({ length: 10 }, () => rng()), firstPass);
});

test('setState accepts signed integers and normalises them', () => {
  const signed = mulberry32(1);
  signed.setState(-1);
  const unsigned = mulberry32(4294967295);
  for (let i = 0; i < 10; i++) assert.equal(signed(), unsigned());
});

test('setState rejects non-integer states', () => {
  const rng = mulberry32(42);
  for (const bad of [NaN, Infinity, -Infinity, 1.5, '42', null, undefined, {}]) {
    assert.throws(() => rng.setState(bad), TypeError, `rejects ${String(bad)}`);
  }
  // A rejected setState leaves the stream untouched.
  const untouched = mulberry32(42);
  assert.equal(rng(), untouched());
});

test('Game rng state round-trips the next spawns', () => {
  const source = new Game(42);
  source.startGame();
  assert.equal(source.getRngState(), 42, 'wave 1 consumes no run-RNG draws');
  for (let i = 0; i < 3; i++) source.spawnEnemy('shade');
  const state = source.getRngState();

  const snapshot = (game, count) => {
    const start = game.enemies.length;
    for (let i = 0; i < count; i++) game.spawnEnemy('shade');
    return game.enemies.slice(start).map((e) => [e.x, e.y, e.speed, e.seed, e.hp]);
  };
  const expected = snapshot(source, 5);

  const restored = new Game(999999);
  restored.startGame();
  restored.setRngState(state);
  assert.deepEqual(snapshot(restored, 5), expected,
    'restored Game spawns the same enemies as the uninterrupted run');
});
