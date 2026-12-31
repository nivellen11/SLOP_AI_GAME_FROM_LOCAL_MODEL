import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DAILY_KEY, DAILY_VERSION, dailyDateKey, dailySeed,
  defaultDailyRecord, recordDailyResult, sanitizeDailyRecord,
} from '../src/game/daily.js';

// Pure module (roadmap L-003): dates are passed explicitly, so these
// tests are the stubbed-clock tests — no global Date stubbing needed.
const utc = (year, month, day, hour = 12) => new Date(Date.UTC(year, month - 1, day, hour));

test('daily seed is the same for two calls on the same UTC date', () => {
  // Two different times on the same UTC day share one daily...
  assert.equal(dailySeed(utc(2026, 12, 30, 0)), dailySeed(utc(2026, 12, 30, 23)));
  // ...and the hash is pinned, so an accidental algorithm change is loud.
  assert.equal(dailySeed(utc(2026, 12, 30)), 1311144343);
  // Adjacent days hash apart.
  assert.notEqual(dailySeed(utc(2026, 12, 30)), dailySeed(utc(2026, 12, 31)));
  assert.notEqual(dailySeed(utc(2026, 12, 31)), dailySeed(utc(2027, 1, 1)));
  // Seeds stay in the < 2^31 range the browser's random-seed runs use.
  for (let day = 1; day <= 28; day++) {
    const seed = dailySeed(utc(2026, 12, day));
    assert.ok(Number.isInteger(seed) && seed >= 0 && seed < 0x80000000, `seed ${seed} in range`);
  }
});

test('daily date key is UTC, not local time', () => {
  assert.equal(dailyDateKey(utc(2026, 12, 30, 23)), '2026-12-30');
  assert.equal(dailyDateKey(utc(2026, 12, 31, 0)), '2026-12-31');
  assert.equal(dailyDateKey(utc(2027, 1, 5, 12)), '2027-01-05', 'month/day are zero-padded');
});

test('a first daily result starts a streak of 1 and records the best', () => {
  const record = recordDailyResult(null, '2026-12-30', 120, 4);
  assert.deepEqual(record, { version: DAILY_VERSION, date: '2026-12-30', bestScore: 120, bestWave: 4, streak: 1 });
  assert.equal(DAILY_KEY, 'emberlight.daily.v1');
});

test('a same-day result improves the best but never the streak', () => {
  let record = recordDailyResult(null, '2026-12-30', 120, 4);
  record = recordDailyResult(record, '2026-12-30', 90, 6); // lower score, deeper wave
  assert.deepEqual(record, { version: 1, date: '2026-12-30', bestScore: 120, bestWave: 6, streak: 1 },
    'best is a per-day maximum and the streak increments once/day');
  record = recordDailyResult(record, '2026-12-30', 200, 3);
  assert.equal(record.bestScore, 200);
  assert.equal(record.streak, 1, 'a third same-day run still does not extend the streak');
});

test('consecutive days extend the streak and reset the daily best', () => {
  let record = recordDailyResult(null, '2026-12-30', 500, 12);
  record = recordDailyResult(record, '2026-12-31', 40, 2);
  assert.equal(record.streak, 2, 'the next UTC day extends the streak');
  assert.equal(record.bestScore, 40, 'a new day starts its best from this run alone');
  assert.equal(record.bestWave, 2);
  record = recordDailyResult(record, '2027-01-01', 10, 1);
  assert.equal(record.streak, 3, 'streak crosses the year boundary');
});

test('a gap of two or more days restarts the streak at 1', () => {
  const record = recordDailyResult(recordDailyResult(null, '2026-12-30', 100, 3), '2027-01-02', 100, 3);
  assert.equal(record.streak, 1, 'skipping 2026-12-31 breaks the streak');
});

test('a previous record dated after today is preserved, not clobbered', () => {
  // Q60: a clock set back after playing (or a hand-edited future date)
  // must not destroy a better stored daily best or streak.
  const future = recordDailyResult(null, '2027-01-02', 900, 20);
  const back = recordDailyResult(future, '2027-01-01', 100, 3);
  assert.deepEqual(back, { version: 1, date: '2027-01-02', bestScore: 900, bestWave: 20, streak: 1 },
    'playing an earlier date keeps the future record date, best and streak');
  const better = recordDailyResult(future, '2027-01-01', 950, 18);
  assert.equal(better.bestScore, 950, 'a stronger run still improves the preserved best');
  assert.equal(better.bestWave, 20, 'best wave stays the per-day maximum');
  assert.equal(better.date, '2027-01-02');
  assert.equal(better.streak, 1, 'the streak never extends backwards in time');
});

test('corrupt stored records fall back to a fresh streak and best', () => {
  for (const corrupt of [null, undefined, 'nope', 42, [], { date: '2026-02-31', streak: 9 }, { date: 5, bestScore: -4, streak: -1 }]) {
    const record = recordDailyResult(corrupt, '2026-12-30', 10, 1);
    assert.deepEqual(record, { version: 1, date: '2026-12-30', bestScore: 10, bestWave: 1, streak: 1 },
      `corrupt input ${JSON.stringify(corrupt)} starts clean`);
  }
  assert.deepEqual(sanitizeDailyRecord({ date: '2026-12-29', bestScore: 55.9, bestWave: 3, streak: 2 }),
    { version: 1, date: '2026-12-29', bestScore: 55, bestWave: 3, streak: 2 },
    'valid records survive sanitising with counters floored');
  assert.deepEqual(sanitizeDailyRecord(null), defaultDailyRecord());
});

test('recordDailyResult does not mutate its input and rejects bad date keys', () => {
  const previous = recordDailyResult(null, '2026-12-30', 100, 3);
  const snapshot = { ...previous };
  recordDailyResult(previous, '2026-12-31', 50, 2);
  assert.deepEqual(previous, snapshot, 'input record is untouched');
  assert.throws(() => recordDailyResult(null, '30/12/2026', 1, 1), TypeError);
  assert.throws(() => recordDailyResult(null, '2026-02-31', 1, 1), TypeError);
});
