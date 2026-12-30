import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_META_BONUSES, META_KEY, META_VERSION, ashesForRun, buyUpgrade, bankRun,
  defaultMetaSave, metaBonuses, nextUnlock, nextUpgradeCost, sanitizeMetaSave,
} from '../src/game/meta.js';

// Meta skeleton (roadmap L-005): pure rules only — main.js owns the
// localStorage read/write, so these tests need no DOM.
test('default save has no Ashes, no ranks, and version 1', () => {
  assert.equal(META_KEY, 'emberlight.meta.v1');
  assert.deepEqual(defaultMetaSave(), {
    version: META_VERSION, ashes: 0,
    upgrades: { 'hardy-heart': 0, 'lantern-focus': 0, 'warm-braziers': 0 },
    runs: 0,
  });
  assert.deepEqual(metaBonuses(null), DEFAULT_META_BONUSES,
    'no save means exactly the pre-meta starting bonuses');
});

test('ashesForRun pays per kill, cleared wave, boss and elite banish', () => {
  assert.equal(ashesForRun({ kills: 10, wavesCleared: 2 }), 20, '10 kills + 2 cleared waves');
  assert.equal(ashesForRun({ kills: 0, wavesCleared: 0, bossKills: 1, eliteKills: 1 }), 30,
    'boss 25 + elite 5');
  // Without wavesCleared, the death wave counts as unfinished.
  assert.equal(ashesForRun({ kills: 5, wave: 1 }), 5, 'died on wave 1: no cleared wave');
  assert.equal(ashesForRun({ kills: 5, wave: 4 }), 20, 'died on wave 4: 3 cleared waves');
  assert.equal(ashesForRun({}), 0);
  assert.equal(ashesForRun({ kills: -3, wave: 0, bossKills: NaN }), 0, 'bad counts clamp to zero');
});

test('bankRun adds Ashes and counts runs without mutating its input', () => {
  const first = bankRun(null, { kills: 10, wavesCleared: 2 });
  assert.deepEqual(first, { ...defaultMetaSave(), ashes: 20, runs: 1 });
  const snapshot = { ...first, upgrades: { ...first.upgrades } };
  const second = bankRun(first, { kills: 0, wavesCleared: 0 });
  assert.equal(second.ashes, 20, 'a zero-Ashes run banks nothing extra');
  assert.equal(second.runs, 2, 'but still counts as a finished run');
  assert.deepEqual(first, snapshot, 'input save is untouched');
});

test('corrupt saves fall back and ranks clamp to maxRank', () => {
  for (const corrupt of [null, undefined, 'nope', 42, [], { ashes: -5, runs: -1 }]) {
    assert.deepEqual(sanitizeMetaSave(corrupt), defaultMetaSave(),
      `corrupt input ${JSON.stringify(corrupt)} starts clean`);
  }
  const clean = sanitizeMetaSave({
    version: 99, ashes: 12.9, runs: 3.2,
    upgrades: { 'hardy-heart': 99, 'lantern-focus': 2, 'unknown-upgrade': 5, 'warm-braziers': -1 },
  });
  assert.deepEqual(clean, {
    version: META_VERSION, ashes: 12, runs: 3,
    upgrades: { 'hardy-heart': 3, 'lantern-focus': 2, 'warm-braziers': 0 },
  }, 'unknown ids dropped, ranks capped, counters floored');
});

test('metaBonuses scale per rank and cap at maxRank', () => {
  assert.deepEqual(metaBonuses({ upgrades: { 'hardy-heart': 2, 'lantern-focus': 1, 'warm-braziers': 3 } }),
    { maxHpBonus: 2, radiusBonus: 12, brazierRegenMult: 1.45 });
  assert.deepEqual(metaBonuses({ upgrades: { 'hardy-heart': 99, 'lantern-focus': 99, 'warm-braziers': 99 } }),
    { maxHpBonus: 3, radiusBonus: 36, brazierRegenMult: 1.45 },
    'over-cap stored ranks never stack past maxRank');
  const bonuses = metaBonuses(null);
  bonuses.maxHpBonus = 99;
  assert.equal(DEFAULT_META_BONUSES.maxHpBonus, 0, 'metaBonuses returns a fresh object');
});

test('nextUpgradeCost escalates per rank and is null when maxed or unknown', () => {
  assert.equal(nextUpgradeCost(null, 'hardy-heart'), 10, 'fresh save: first rank costs 10');
  assert.equal(nextUpgradeCost({ ashes: 99, upgrades: { 'hardy-heart': 1 } }, 'hardy-heart'), 25);
  assert.equal(nextUpgradeCost({ ashes: 99, upgrades: { 'hardy-heart': 2 } }, 'hardy-heart'), 50);
  assert.equal(nextUpgradeCost({ ashes: 99, upgrades: { 'hardy-heart': 3 } }, 'hardy-heart'), null, 'maxed');
  assert.equal(nextUpgradeCost(null, 'no-such-upgrade'), null, 'unknown id');
});

test('buyUpgrade deducts, raises rank, and rejects maxed, unknown and unaffordable buys', () => {
  const rich = { ...defaultMetaSave(), ashes: 100 };
  const bought = buyUpgrade(rich, 'lantern-focus');
  assert.deepEqual(bought, {
    version: META_VERSION, ashes: 90, runs: 0,
    upgrades: { 'hardy-heart': 0, 'lantern-focus': 1, 'warm-braziers': 0 },
  }, 'buy deducts the rank-1 cost and raises only that upgrade');
  assert.equal(rich.ashes, 100, 'input save is untouched');
  assert.equal(buyUpgrade({ ...defaultMetaSave(), ashes: 9 }, 'hardy-heart'), null, 'insufficient Ashes');
  assert.equal(buyUpgrade({ ...defaultMetaSave(), ashes: 100, upgrades: { 'hardy-heart': 3 } }, 'hardy-heart'), null, 'maxed');
  assert.equal(buyUpgrade(rich, 'no-such-upgrade'), null, 'unknown id');
  // Escalating: the second rank costs 25, not another 10.
  assert.equal(buyUpgrade(bought, 'lantern-focus').ashes, 65);
});

test('nextUnlock picks the cheapest unmaxed rank, or null when all maxed', () => {
  assert.deepEqual(nextUnlock(null), { id: 'hardy-heart', name: 'Hardy Heart', rank: 1, cost: 10 },
    'fresh save: first upgrade in table order at the shared first-rank cost');
  assert.deepEqual(nextUnlock({ upgrades: { 'hardy-heart': 1 } }),
    { id: 'lantern-focus', name: 'Lantern Focus', rank: 1, cost: 10 },
    'a raised upgrade drops out of the cheapest hint');
  assert.deepEqual(nextUnlock({ upgrades: { 'hardy-heart': 3, 'lantern-focus': 2, 'warm-braziers': 1 } }),
    { id: 'warm-braziers', name: 'Warm Braziers', rank: 2, cost: 25 },
    'cheapest remaining rank wins over a pricier later rank of another upgrade');
  assert.equal(nextUnlock({ upgrades: { 'hardy-heart': 99, 'lantern-focus': 99, 'warm-braziers': 99 } }), null,
    'all maxed (ranks clamped) means no next unlock');
  assert.deepEqual(nextUnlock('corrupt'), nextUnlock(null), 'corrupt saves fall back like the other rules');
});
