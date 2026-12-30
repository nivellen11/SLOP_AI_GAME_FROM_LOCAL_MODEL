import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_META_BONUSES, META_KEY, META_VERSION, ashesForRun, buyUpgrade, bankRun,
  defaultMetaSave, metaBonuses, nextUnlock, nextUpgradeCost, sanitizeMetaSave,
  toggleVow, unlockedBoons, unlockedLanterns,
} from '../src/game/meta.js';

// Meta skeleton (roadmap L-005): pure rules only — main.js owns the
// localStorage read/write, so these tests need no DOM.
test('default save has no Ashes, no ranks, and version 1', () => {
  assert.equal(META_KEY, 'emberlight.meta.v1');
  assert.deepEqual(defaultMetaSave(), {
    version: META_VERSION, ashes: 0,
    upgrades: { 'hardy-heart': 0, 'lantern-focus': 0, 'warm-braziers': 0, 'glass-lantern': 0, 'ember-greed': 0, 'echo-pulse': 0, 'arc-web': 0, 'ember-trail': 0, 'solar-crown': 0, 'glass-bloom': 0, 'comet-heart': 0, 'deep-coat': 0, 'sunpiercer': 0, 'sunburst': 0, 'counterflare': 0, 'sunlance': 0, 'sunshower': 0, 'suntether': 0, 'sunsnipe': 0, 'sunjavelin': 0, 'sunring': 0, 'suncross': 0, 'sunbackdraft': 0, 'sunflank': 0, 'sunarc': 0, 'sunx': 0, 'sunenvelop': 0, 'sunbreaker': 0, 'sunfarfall': 0, 'sunscour': 0, 'suntail': 0, 'sunwake': 0, 'sunpincer': 0, 'sundiamond': 0, 'sunsquare': 0, 'sunhex': 0, 'sunoctagon': 0, 'sunshell': 0, 'sunstar': 0, 'sunrhombus': 0, 'suncrescent': 0, 'suneclipse': 0, 'sundiagonal': 0, 'sunbroadside': 0, 'sunframe': 0, 'sunhexring': 0, 'sunoctring': 0, 'sundecagon': 0, 'sundodecagon': 0, 'suntetradecagon': 0, 'flicker-lantern': 0 },
    vows: { 'faster-dark': false, 'fragile-flame': false },
    runs: 0,
  });
  assert.deepEqual(metaBonuses(null), DEFAULT_META_BONUSES,
    'no save means exactly the pre-meta starting bonuses');
});

test('ashesForRun pays per kill, cleared wave, boss and elite banish', () => {
  assert.equal(ashesForRun({ kills: 10, wavesCleared: 2 }), 20, '10 kills + 2 cleared waves');
  assert.equal(ashesForRun({ kills: 0, wavesCleared: 0, thiefKills: 2 }), 6, 'thief banishes pay 3 Ashes each (L-024)');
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
    upgrades: { 'hardy-heart': 3, 'lantern-focus': 2, 'warm-braziers': 0, 'glass-lantern': 0, 'ember-greed': 0, 'echo-pulse': 0, 'arc-web': 0, 'ember-trail': 0, 'solar-crown': 0, 'glass-bloom': 0, 'comet-heart': 0, 'deep-coat': 0, 'sunpiercer': 0, 'sunburst': 0, 'counterflare': 0, 'sunlance': 0, 'sunshower': 0, 'suntether': 0, 'sunsnipe': 0, 'sunjavelin': 0, 'sunring': 0, 'suncross': 0, 'sunbackdraft': 0, 'sunflank': 0, 'sunarc': 0, 'sunx': 0, 'sunenvelop': 0, 'sunbreaker': 0, 'sunfarfall': 0, 'sunscour': 0, 'suntail': 0, 'sunwake': 0, 'sunpincer': 0, 'sundiamond': 0, 'sunsquare': 0, 'sunhex': 0, 'sunoctagon': 0, 'sunshell': 0, 'sunstar': 0, 'sunrhombus': 0, 'suncrescent': 0, 'suneclipse': 0, 'sundiagonal': 0, 'sunbroadside': 0, 'sunframe': 0, 'sunhexring': 0, 'sunoctring': 0, 'sundecagon': 0, 'sundodecagon': 0, 'suntetradecagon': 0, 'flicker-lantern': 0 },
    vows: { 'faster-dark': false, 'fragile-flame': false },
  }, 'unknown ids dropped, ranks capped, counters floored');
});

test('metaBonuses scale per rank and cap at maxRank', () => {
  assert.deepEqual(metaBonuses({ upgrades: { 'hardy-heart': 2, 'lantern-focus': 1, 'warm-braziers': 3 } }),
    { maxHpBonus: 2, radiusBonus: 12, brazierRegenMult: 1.45, drainMult: 1, scoreMult: 1, ashesMult: 1 });
  assert.deepEqual(metaBonuses({ upgrades: { 'hardy-heart': 99, 'lantern-focus': 99, 'warm-braziers': 99 } }),
    { maxHpBonus: 3, radiusBonus: 36, brazierRegenMult: 1.45, drainMult: 1, scoreMult: 1, ashesMult: 1 },
    'over-cap stored ranks never stack past maxRank');
  const bonuses = metaBonuses(null);
  bonuses.maxHpBonus = 99;
  assert.equal(DEFAULT_META_BONUSES.maxHpBonus, 0, 'metaBonuses returns a fresh object');
});

test('Trial vows compose multiplicatively and offset Hardy Heart on HP', () => {
  assert.deepEqual(metaBonuses({ vows: { 'faster-dark': true } }),
    { maxHpBonus: 0, radiusBonus: 0, brazierRegenMult: 1, drainMult: 1.25, scoreMult: 1.25, ashesMult: 1.25 });
  assert.deepEqual(metaBonuses({ vows: { 'fragile-flame': true, 'faster-dark': true }, upgrades: { 'hardy-heart': 3 } }),
    { maxHpBonus: 1, radiusBonus: 0, brazierRegenMult: 1, drainMult: 1.25, scoreMult: 1.875, ashesMult: 1.875 },
    'both vows: drain x1.25, score/Ashes x1.25 x1.5, HP +3 - 2');
  assert.deepEqual(metaBonuses({ vows: { 'unknown-vow': true, 'faster-dark': 'yes' } }), DEFAULT_META_BONUSES,
    'unknown ids and non-true values are ignored');
});

test('toggleVow flips one vow without mutating, null for unknown ids', () => {
  const off = defaultMetaSave();
  const on = toggleVow(off, 'fragile-flame');
  assert.equal(on.vows['fragile-flame'], true);
  assert.equal(off.vows['fragile-flame'], false, 'input save untouched');
  assert.equal(toggleVow(on, 'fragile-flame').vows['fragile-flame'], false);
  assert.equal(toggleVow(on, 'no-such-vow'), null);
});

test('ashesForRun applies the run Ashes multiplier, floored once', () => {
  assert.equal(ashesForRun({ kills: 10, wavesCleared: 2, ashesMult: 1.25 }), 25);
  assert.equal(ashesForRun({ kills: 1, wavesCleared: 0, ashesMult: 1.5 }), 1, '1.5 floors to 1');
  assert.equal(ashesForRun({ kills: 10, wavesCleared: 2, ashesMult: 0 }), 20, 'bad multiplier falls back to 1');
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
    upgrades: { 'hardy-heart': 0, 'lantern-focus': 1, 'warm-braziers': 0, 'glass-lantern': 0, 'ember-greed': 0, 'echo-pulse': 0, 'arc-web': 0, 'ember-trail': 0, 'solar-crown': 0, 'glass-bloom': 0, 'comet-heart': 0, 'deep-coat': 0, 'sunpiercer': 0, 'sunburst': 0, 'counterflare': 0, 'sunlance': 0, 'sunshower': 0, 'suntether': 0, 'sunsnipe': 0, 'sunjavelin': 0, 'sunring': 0, 'suncross': 0, 'sunbackdraft': 0, 'sunflank': 0, 'sunarc': 0, 'sunx': 0, 'sunenvelop': 0, 'sunbreaker': 0, 'sunfarfall': 0, 'sunscour': 0, 'suntail': 0, 'sunwake': 0, 'sunpincer': 0, 'sundiamond': 0, 'sunsquare': 0, 'sunhex': 0, 'sunoctagon': 0, 'sunshell': 0, 'sunstar': 0, 'sunrhombus': 0, 'suncrescent': 0, 'suneclipse': 0, 'sundiagonal': 0, 'sunbroadside': 0, 'sunframe': 0, 'sunhexring': 0, 'sunoctring': 0, 'sundecagon': 0, 'sundodecagon': 0, 'suntetradecagon': 0, 'flicker-lantern': 0 },
    vows: { 'faster-dark': false, 'fragile-flame': false },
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
  assert.equal(nextUnlock({ upgrades: { 'hardy-heart': 99, 'lantern-focus': 99, 'warm-braziers': 99, 'glass-lantern': 99, 'ember-greed': 99, 'echo-pulse': 99, 'arc-web': 99, 'ember-trail': 99, 'solar-crown': 99, 'glass-bloom': 99, 'comet-heart': 99, 'deep-coat': 99, 'sunpiercer': 99, 'sunburst': 99, 'counterflare': 99, 'sunlance': 99, 'sunshower': 99, 'suntether': 99, 'sunsnipe': 99, 'sunjavelin': 99, 'sunring': 99, 'suncross': 99, 'sunbackdraft': 99, 'sunflank': 99, 'sunarc': 99, 'sunx': 99, 'sunenvelop': 99, 'sunbreaker': 99, 'sunfarfall': 99, 'sunscour': 99, 'suntail': 99, 'sunwake': 99, 'sunpincer': 99, 'sundiamond': 99, 'sunsquare': 99, 'sunhex': 99, 'sunoctagon': 99, 'sunshell': 99, 'sunstar': 99, 'sunrhombus': 99, 'suncrescent': 99, 'suneclipse': 99, 'sundiagonal': 99, 'sunbroadside': 99, 'sunframe': 99, 'sunhexring': 99, 'sunoctring': 99, 'sundecagon': 99, 'sundodecagon': 99, 'suntetradecagon': 99, 'flicker-lantern': 99 } }), null,
    'all maxed (ranks clamped) means no next unlock');
  assert.deepEqual(nextUnlock('corrupt'), nextUnlock(null), 'corrupt saves fall back like the other rules');
});

test('Hearth boon unlocks are one-time buys that unlockedBoons() reports', () => {
  // L-011: glass-lantern / ember-greed are maxRank 1 META_UPGRADES entries
  // with a `boon` field. They cost 30 once, then show as maxed — buying
  // them is not a per-rank bonus, and a fresh save unlocks nothing.
  assert.deepEqual(unlockedBoons(null), [], 'fresh save: classic pool only');
  assert.equal(nextUpgradeCost(null, 'glass-lantern'), 30);
  assert.equal(nextUpgradeCost(null, 'ember-greed'), 30);
  assert.equal(nextUpgradeCost(null, 'echo-pulse'), 30, 'Echo Pulse unlock (L-057) is a one-time 30-Ash buy');
  assert.equal(nextUpgradeCost(null, 'arc-web'), 30, 'Arc Web unlock (L-058) is a one-time 30-Ash buy');
  assert.equal(nextUpgradeCost(null, 'ember-trail'), 30, 'Ember Trail unlock (L-059) is a one-time 30-Ash buy');
  assert.equal(nextUpgradeCost(null, 'solar-crown'), 30, 'Solar Crown unlock (L-014) is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'solar-crown': 1 } }), ['solar-crown']);
  assert.equal(nextUpgradeCost(null, 'glass-bloom'), 30, 'Glass Bloom unlock (L-014) is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'glass-bloom': 1 } }), ['glass-bloom']);
  assert.equal(nextUpgradeCost(null, 'comet-heart'), 30, 'Comet Heart unlock (L-014) is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'comet-heart': 1 } }), ['comet-heart']);
  assert.equal(nextUpgradeCost(null, 'deep-coat'), 30, 'Deep Coat unlock (L-014) is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'deep-coat': 1 } }), ['deep-coat']);
  assert.equal(nextUpgradeCost(null, 'sunpiercer'), 30, 'Sunpiercer unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunpiercer': 1 } }), ['sunpiercer']);
  assert.equal(nextUpgradeCost(null, 'sunburst'), 30, 'Sunburst unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunburst': 1 } }), ['sunburst']);
  assert.equal(nextUpgradeCost(null, 'counterflare'), 30, 'Counterflare unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'counterflare': 1 } }), ['counterflare']);
  assert.equal(nextUpgradeCost(null, 'sunlance'), 30, 'Sunlance unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunlance': 1 } }), ['sunlance']);
  assert.equal(nextUpgradeCost(null, 'sunshower'), 30, 'Sunshower unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunshower': 1 } }), ['sunshower']);
  assert.equal(nextUpgradeCost(null, 'suntether'), 30, 'Suntether unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'suntether': 1 } }), ['suntether']);
  assert.equal(nextUpgradeCost(null, 'sunsnipe'), 30, 'Sunsnipe unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunsnipe': 1 } }), ['sunsnipe']);
  assert.equal(nextUpgradeCost(null, 'sunjavelin'), 30, 'Sunjavelin unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunjavelin': 1 } }), ['sunjavelin']);
  assert.equal(nextUpgradeCost(null, 'sunring'), 30, 'Sunring unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunring': 1 } }), ['sunring']);
  assert.equal(nextUpgradeCost(null, 'suncross'), 30, 'Suncross unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'suncross': 1 } }), ['suncross']);
  assert.equal(nextUpgradeCost(null, 'sunbackdraft'), 30, 'Sunbackdraft unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunbackdraft': 1 } }), ['sunbackdraft']);
  assert.equal(nextUpgradeCost(null, 'sunflank'), 30, 'Sunflank unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunflank': 1 } }), ['sunflank']);
  assert.equal(nextUpgradeCost(null, 'sunarc'), 30, 'Sunarc unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunarc': 1 } }), ['sunarc']);
  assert.equal(nextUpgradeCost(null, 'sunx'), 30, 'Sunx unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunx': 1 } }), ['sunx']);
  assert.equal(nextUpgradeCost(null, 'sunenvelop'), 30, 'Sunenvelop unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunenvelop': 1 } }), ['sunenvelop']);
  assert.equal(nextUpgradeCost(null, 'sunbreaker'), 30, 'Sunbreaker unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunbreaker': 1 } }), ['sunbreaker']);
  assert.equal(nextUpgradeCost(null, 'sunfarfall'), 30, 'Sunfarfall unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunfarfall': 1 } }), ['sunfarfall']);
  assert.equal(nextUpgradeCost(null, 'sunscour'), 30, 'Sunscour unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunscour': 1 } }), ['sunscour']);
  assert.equal(nextUpgradeCost(null, 'suntail'), 30, 'Suntail unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'suntail': 1 } }), ['suntail']);
  assert.equal(nextUpgradeCost(null, 'sunwake'), 30, 'Sunwake unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunwake': 1 } }), ['sunwake']);
  assert.equal(nextUpgradeCost(null, 'sunpincer'), 30, 'Sunpincer unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunpincer': 1 } }), ['sunpincer']);
  assert.equal(nextUpgradeCost(null, 'sundiamond'), 30, 'Sundiamond unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sundiamond': 1 } }), ['sundiamond']);
  assert.equal(nextUpgradeCost(null, 'sunsquare'), 30, 'Sunsquare unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunsquare': 1 } }), ['sunsquare']);
  assert.equal(nextUpgradeCost(null, 'sunhex'), 30, 'Sunhex unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunhex': 1 } }), ['sunhex']);
  assert.equal(nextUpgradeCost(null, 'sunoctagon'), 30, 'Sunoctagon unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunoctagon': 1 } }), ['sunoctagon']);
  assert.equal(nextUpgradeCost(null, 'sunshell'), 30, 'Sunshell unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunshell': 1 } }), ['sunshell']);
  assert.equal(nextUpgradeCost(null, 'sunstar'), 30, 'Sunstar unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunstar': 1 } }), ['sunstar']);
  assert.equal(nextUpgradeCost(null, 'sunrhombus'), 30, 'Sunrhombus unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunrhombus': 1 } }), ['sunrhombus']);
  assert.equal(nextUpgradeCost(null, 'suncrescent'), 30, 'Suncrescent unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'suncrescent': 1 } }), ['suncrescent']);
  assert.equal(nextUpgradeCost(null, 'suneclipse'), 30, 'Suneclipse unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'suneclipse': 1 } }), ['suneclipse']);
  assert.equal(nextUpgradeCost(null, 'sundiagonal'), 30, 'Sundiagonal unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sundiagonal': 1 } }), ['sundiagonal']);
  assert.equal(nextUpgradeCost(null, 'sunbroadside'), 30, 'Sunbroadside unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunbroadside': 1 } }), ['sunbroadside']);
  assert.equal(nextUpgradeCost(null, 'sunframe'), 30, 'Sunframe unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunframe': 1 } }), ['sunframe']);
  assert.equal(nextUpgradeCost(null, 'sunhexring'), 30, 'Sunhexring unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunhexring': 1 } }), ['sunhexring']);
  assert.equal(nextUpgradeCost(null, 'sunoctring'), 30, 'Sunoctring unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sunoctring': 1 } }), ['sunoctring']);
  assert.equal(nextUpgradeCost(null, 'sundecagon'), 30, 'Sundecagon unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sundecagon': 1 } }), ['sundecagon']);
  assert.equal(nextUpgradeCost(null, 'sundodecagon'), 30, 'Sundodecagon unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'sundodecagon': 1 } }), ['sundodecagon']);
  assert.equal(nextUpgradeCost(null, 'suntetradecagon'), 30, 'Suntetradecagon unlock is a one-time 30-Ash buy');
  assert.deepEqual(unlockedBoons({ upgrades: { 'suntetradecagon': 1 } }), ['suntetradecagon']);
  assert.deepEqual(unlockedBoons({ upgrades: { 'echo-pulse': 1 } }), ['echo-pulse']);
  assert.deepEqual(unlockedBoons({ upgrades: { 'arc-web': 1 } }), ['arc-web']);
  assert.deepEqual(unlockedBoons({ upgrades: { 'ember-trail': 1 } }), ['ember-trail']);
  const bought = buyUpgrade({ ...defaultMetaSave(), ashes: 30 }, 'glass-lantern');
  assert.equal(bought.ashes, 0, 'unlock deducts its single cost');
  assert.equal(bought.upgrades['glass-lantern'], 1);
  assert.equal(nextUpgradeCost(bought, 'glass-lantern'), null, 'unlocked boons cannot be bought twice');
  assert.equal(buyUpgrade({ ...defaultMetaSave(), ashes: 999, upgrades: { 'glass-lantern': 1 } }, 'glass-lantern'), null);
  assert.deepEqual(unlockedBoons(bought), ['glass-lantern']);
  assert.deepEqual(
    unlockedBoons({ upgrades: { 'ember-greed': 1, 'glass-lantern': 1, 'hardy-heart': 3 } }),
    ['glass-lantern', 'ember-greed'], 'META_UPGRADES order, ranked upgrades excluded');
  assert.deepEqual(unlockedBoons('corrupt'), [], 'corrupt saves unlock nothing');
  // An unlock grant no starting bonus: metaBonuses only reads the three
  // per-rank upgrades, so unlocking both changes nothing at run start.
  assert.deepEqual(metaBonuses({ upgrades: { 'glass-lantern': 1, 'ember-greed': 1 } }), DEFAULT_META_BONUSES);
});

test('ashesForRun pays Ember Greed bonus Ashes from score, sqrt-scaled', () => {
  // L-011: +1 Ash per 100 score per stack, sqrt(stacks) like other boons.
  assert.equal(ashesForRun({ kills: 0, wavesCleared: 0, score: 1000 }), 0, 'no stacks pays nothing');
  assert.equal(ashesForRun({ kills: 0, wavesCleared: 0, score: 1000, emberGreedStacks: 1 }), 10);
  assert.equal(ashesForRun({ kills: 0, wavesCleared: 0, score: 1000, emberGreedStacks: 4 }), 20, '4 stacks: sqrt = x2');
  assert.equal(ashesForRun({ kills: 0, wavesCleared: 0, score: 999, emberGreedStacks: 1 }), 9, 'score floors per 100');
  assert.equal(ashesForRun({ kills: 10, wavesCleared: 2, score: 500, emberGreedStacks: 1 }), 25,
    'greed stacks on top of the usual earn math');
  assert.equal(ashesForRun({ kills: 0, wavesCleared: 0, score: -5, emberGreedStacks: -1 }), 0, 'bad values clamp');
});

test('unlockedLanterns (L-019): Flicker unlock only, classic is not an unlock', () => {
  assert.deepEqual(unlockedLanterns(null), []);
  assert.deepEqual(unlockedLanterns({ upgrades: { 'flicker-lantern': 1 } }), ['flicker']);
  assert.deepEqual(unlockedLanterns({ upgrades: { 'glass-lantern': 1 } }), [], 'boon unlocks do not unlock lanterns');
  assert.equal(nextUpgradeCost(null, 'flicker-lantern'), 30, 'one-time 30-Ash buy');
  const bought = buyUpgrade({ ...defaultMetaSave(), ashes: 30 }, 'flicker-lantern');
  assert.deepEqual(unlockedLanterns(bought), ['flicker']);
  assert.equal(nextUpgradeCost(bought, 'flicker-lantern'), null, 'cannot be bought twice');
  assert.deepEqual(metaBonuses({ upgrades: { 'flicker-lantern': 1 } }), DEFAULT_META_BONUSES, 'lantern unlock grants no starting bonus');
});
