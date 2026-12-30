import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RECORDS_LIMIT } from '../src/game/constants.js';
import {
  RECORDS_KEY, RECORDS_VERSION, addRecord, defaultRecords, formatRecord,
  formatRecords, qualifiesForRecords, sanitizeRecords,
} from '../src/game/records.js';

// Hall of Records (roadmap L-006): pure rules only — main.js owns the
// localStorage read/write, so these tests need no DOM.
const entry = (overrides = {}) => ({
  score: 100, wave: 3, seed: 42, kills: 10, boonCounts: {}, date: '2026-12-30', ...overrides,
});

test('default table is empty and version 1; the limit is 10', () => {
  assert.equal(RECORDS_KEY, 'emberlight.records.v1');
  assert.equal(RECORDS_VERSION, 1);
  assert.equal(RECORDS_LIMIT, 10);
  assert.deepEqual(defaultRecords(), { version: RECORDS_VERSION, entries: [] });
});

test('addRecord ranks by score, then wave, then kills', () => {
  let records = null;
  records = addRecord(records, entry({ score: 100, wave: 3, seed: 1 }));
  records = addRecord(records, entry({ score: 300, wave: 2, seed: 2 }));
  records = addRecord(records, entry({ score: 200, wave: 9, seed: 3 }));
  assert.deepEqual(records.entries.map((e) => e.seed), [2, 3, 1], 'score dominates wave');

  // Same score: deeper wave first, then more kills.
  records = addRecord(records, entry({ score: 200, wave: 9, kills: 5, seed: 4 }));
  records = addRecord(records, entry({ score: 200, wave: 10, kills: 1, seed: 5 }));
  assert.deepEqual(records.entries.map((e) => e.seed), [2, 5, 3, 4, 1],
    'wave breaks a score tie, kills break a score+wave tie');
});

test('ties on score/wave/kills keep insertion order, and a full table rejects an equal run', () => {
  let records = null;
  records = addRecord(records, entry({ seed: 11, date: '2026-12-29' }));
  records = addRecord(records, entry({ seed: 22, date: '2026-12-30' }));
  assert.deepEqual(records.entries.map((e) => e.seed), [11, 22],
    'the earlier identical run stays ahead of the later one');

  let full = null;
  for (let seed = 1; seed <= RECORDS_LIMIT; seed++) full = addRecord(full, entry({ seed }));
  assert.equal(full.entries.length, RECORDS_LIMIT);
  assert.equal(qualifiesForRecords(full, entry({ seed: 99 })), false,
    'an 11th run tied on every ranking field ranks 11th, so it does not qualify');
  const after = addRecord(full, entry({ seed: 99 }));
  assert.deepEqual(after, full, 'adding a tied run to a full table changes nothing');
  assert.equal(qualifiesForRecords(full, entry({ seed: 99, kills: 11 })), true,
    'one more kill breaks the tie in the new run\'s favour');
});

test('the table caps at RECORDS_LIMIT, dropping the lowest ranks', () => {
  let records = null;
  for (let score = 1; score <= 12; score++) {
    records = addRecord(records, entry({ score, seed: score }));
  }
  assert.equal(records.entries.length, RECORDS_LIMIT);
  assert.deepEqual(records.entries.map((e) => e.score),
    [12, 11, 10, 9, 8, 7, 6, 5, 4, 3], 'scores 1 and 2 fall off the bottom');

  const snapshot = JSON.parse(JSON.stringify(records));
  addRecord(records, entry({ score: 999, seed: 999 }));
  assert.deepEqual(records, snapshot, 'addRecord never mutates its input table');
});

test('corrupt stored tables fall back, and bad entries drop individually', () => {
  for (const corrupt of [null, undefined, 'nope', 42, [], { entries: 'x' }, { version: 99 }]) {
    assert.deepEqual(sanitizeRecords(corrupt), defaultRecords(),
      `corrupt input ${JSON.stringify(corrupt)} starts empty`);
  }
  const cleaned = sanitizeRecords({
    version: 99,
    entries: [
      entry({ score: 100.9, wave: 3.7, seed: 7, kills: -2,
        boonCounts: { 'bright-pulse': 2.9, 'unknown-boon': 5, 'wide-lantern': 0, 'thorn-glow': -1 } }),
      entry({ score: -1, seed: 8 }),
      entry({ wave: 0, seed: 9 }),
      entry({ seed: 2147483648 }),
      entry({ date: '2026-02-31' }),
      entry({ date: '30/12/2026' }),
      'not-an-entry',
      null,
    ],
  });
  assert.deepEqual(cleaned, {
    version: RECORDS_VERSION,
    entries: [{
      score: 100, wave: 3, seed: 7, kills: 0,
      boonCounts: { 'bright-pulse': 2 }, date: '2026-12-30',
    }],
  }, 'valid entries survive floored; unknown/non-positive boons and bad cores drop');
  assert.deepEqual(addRecord(cleaned, entry({ seed: -1 })), cleaned,
    'an unusable new entry leaves the existing table untouched');
  assert.equal(qualifiesForRecords(cleaned, entry({ seed: -1 })), false);
});

test('formatRecords numbers the table and renders build icons in canonical order', () => {
  assert.equal(formatRecords(null), 'No runs recorded yet — finish a run to claim the first place.');
  const records = addRecord(null, entry({
    score: 1200, wave: 7, seed: 42, kills: 55,
    // Input order is deliberately reversed: the line must use BOONS order.
    boonCounts: { 'heavy-lantern': 1, 'bright-pulse': 2, 'wide-lantern': 1 },
  }));
  assert.equal(formatRecord(records.entries[0], 1),
    '#1 Score 1200 · Wave 7 · Seed 42 · 2026-12-30 · ◉ ✦ ×2 ⬢');
  assert.equal(formatRecords(records), formatRecord(records.entries[0], 1));
  assert.ok(formatRecords(addRecord(records, entry({ score: 50, seed: 1 })))
    .includes('\n#2 Score 50'), 'second rank is numbered after the leader');
  assert.equal(formatRecords(addRecord(null, entry({}))).split('·').at(-1).trim(), '—',
    'a buildless run shows an em dash, not an empty build');
});

test('qualifiesForRecords counts at-or-above entries against the limit', () => {
  assert.equal(qualifiesForRecords(null, entry({})), true, 'an empty table accepts any valid run');
  let records = null;
  for (let seed = 1; seed <= RECORDS_LIMIT - 1; seed++) {
    records = addRecord(records, entry({ score: 100 * seed, seed }));
  }
  assert.equal(qualifiesForRecords(records, entry({ score: 1, seed: 99 })), true,
    'a 9-entry table has one free slot even for the lowest score');
  records = addRecord(records, entry({ score: 1000, seed: 100 }));
  assert.equal(qualifiesForRecords(records, entry({ score: 1, seed: 99 })), false,
    'a full table rejects a run below its bottom entry');
  assert.equal(qualifiesForRecords(records, entry({ score: 1001, seed: 99 })), true,
    'a full table accepts a new leader');
});
