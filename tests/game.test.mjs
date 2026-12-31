import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mulberry32 } from '../src/game/rng.js';
import { buildWave, isBossWave, bossTypeForWave } from '../src/game/waves.js';
import { rollBoons, BOONS, activeSynergies, synergyCompletes, groupHeldBoons } from '../src/game/boons.js';
import { Game, BRAZIERS } from '../src/game/game.js';
import { ARENA_W, ARENA_H, ENEMY_TYPES, BOSS_SUMMON_RADIUS, BOSS_SUMMON_MIN_PLAYER_DIST, BOSS_SUMMON_INTERVAL, MAX_ENEMIES, ELITE_CHANCE, ELITE_EMBER_DROPS, ELITE_HP_MULT, ELITE_MIN_WAVE, ELITE_RADIUS_BONUS, ELITE_SCORE_MULT, ELITE_AFFIX_IDS, ELITE_SWIFT_MULT, ELITE_ARMORED_MULT, ELITE_VAMPIRIC_HEAL, EMBER_CHARGE_VALUE, SKITTER_WOBBLE, SKITTER_WOBBLE_FREQ, SKITTER_SPEED_PULSE, BLOOM_BLAST_PLAYER_RADIUS, BLOOM_BLAST_ENEMY_RADIUS, BLOOM_BLAST_DAMAGE, BRAZIER_RADIUS, PLAYER_RADIUS, PLAYER_SPEED, LANTERN_DRAIN_PER_SEC, WORLD_EVENT_MIN_WAVE, WORLD_EVENT_CHANCE, WORLD_EVENT_IDS, FOG_RADIUS_MULT, RESTLESS_SPEED_MULT, RESTLESS_DRAIN_MULT, ECHO_DELAY, ECHO_DELAY_PER_STACK, SPARK_DAMAGE, SPARK_CHAINS, SPARK_CHAIN_DAMAGE_MULT, DASH_TRAIL_DURATION, DASH_TRAIL_DURATION_PER_STACK, SOLAR_CROWD_MIN, SOLAR_BONUS_DAMAGE, GLASS_BLOOM_CHARM_TIME, GLASS_BLOOM_CHARM_PER_STACK, COMET_BONUS_DAMAGE, COMET_KNOCKBACK_MULT, DASH_DAMAGE, DASH_KNOCKBACK, DEEP_COAT_DURATION, DEEP_COAT_DURATION_PER_STACK, DEEP_COAT_RADIUS, DEEP_COAT_SLOW_MULT, NOVA_MIN_STACKS, NOVA_RING_DPS, NOVA_RING_DURATION, SOLAR_HALO_MIN_STACKS, SOLAR_HALO_RADIUS, REVERBERATION_MIN_STACKS, REVERBERATION_ECHOES, FLICKER_AMPLITUDE, FLICKER_BURST_BONUS, FLICKER_BURST_PERIOD, RELIC_SPOTS, RELIC_IDS, SUNSTONE_PULSE_RADIUS_BONUS, WARDING_BELL_INVULN_BONUS, CONTACT_INVULN, LEECH_CONTACT_CHARGE_DRAIN, LEECH_LIGHT_FEAR_MULT, FLARE_HALF_ANGLE, FLARE_HALF_ANGLE_PER_STACK, SPITTER_RANGE, SPITTER_HOLD_RANGE, SPITTER_WINDUP_TIME, SPITTER_COOLDOWN, SPITTER_PROJECTILE_SPEED, SPITTER_PROJECTILE_DAMAGE, THIEF_STEAL_RADIUS, THIEF_STEAL_COUNT, THIEF_FLEE_TIME, THIEF_FLEE_SPEED_MULT, SPLITTER_CHILD_COUNT, SPLITTER_CHILD_OFFSET, ACOLYTE_AURA_RADIUS, WARDEN_ENRAGE_FRACTION, WARDEN_ENRAGE_SPEED_MULT, WARDEN_ENRAGE_SUMMON_INTERVAL, HUSK_ENRAGE_FRACTION, HUSK_ENRAGE_SPEED_MULT, HUSK_ENRAGE_SUMMON_INTERVAL, PYRE_ENRAGE_FRACTION, PYRE_ENRAGE_SPEED_MULT, PYRE_ENRAGE_SUMMON_INTERVAL, REPRISAL_COST, REPRISAL_COOLDOWN, REPRISAL_RADIUS, REPRISAL_RADIUS_PER_STACK, REPRISAL_DAMAGE, LANCE_HALF_WIDTH, LANCE_HALF_WIDTH_PER_STACK, SUNFALL_RADIUS, SUNFALL_RADIUS_PER_STACK, SUNFALL_DAMAGE, TETHER_COST, TETHER_COOLDOWN, TETHER_RANGE, TETHER_RANGE_PER_STACK, TETHER_PULL, TETHER_PULL_PER_STACK, TETHER_GAP, SUNSHOT_COST, SUNSHOT_COOLDOWN, SUNSHOT_RANGE, SUNSHOT_RANGE_PER_STACK, SUNSHOT_DAMAGE, JAVELIN_COST, JAVELIN_COOLDOWN, JAVELIN_RANGE, JAVELIN_RANGE_PER_STACK, JAVELIN_DAMAGE, JAVELIN_KNOCKBACK, JAVELIN_SPEED, JAVELIN_SPEED_PER_STACK, JAVELIN_RADIUS, JAVELIN_LIFE, RING_COST, RING_COOLDOWN, RING_RANGE, RING_RANGE_PER_STACK, RING_MIN, RING_DAMAGE, RING_KNOCKBACK, RING_FLASH_DURATION, CROSS_COST, CROSS_COOLDOWN, CROSS_RANGE, CROSS_HALF_WIDTH, CROSS_HALF_WIDTH_PER_STACK, CROSS_MIN, CROSS_DAMAGE, CROSS_KNOCKBACK, CROSS_FLASH_DURATION, BACKDRAFT_COST, BACKDRAFT_COOLDOWN, BACKDRAFT_RANGE, BACKDRAFT_HALF_ANGLE, BACKDRAFT_HALF_ANGLE_PER_STACK, BACKDRAFT_MIN, BACKDRAFT_DAMAGE, BACKDRAFT_KNOCKBACK, BACKDRAFT_FLASH_DURATION, FLANK_COST, FLANK_COOLDOWN, FLANK_RANGE, FLANK_HALF_ANGLE, FLANK_HALF_ANGLE_PER_STACK, FLANK_MIN, FLANK_DAMAGE, FLANK_KNOCKBACK, FLANK_FLASH_DURATION, ARC_COST, ARC_COOLDOWN, ARC_RANGE, ARC_HALF_ANGLE, ARC_HALF_ANGLE_PER_STACK, ARC_MIN, ARC_DAMAGE, ARC_KNOCKBACK, ARC_FLASH_DURATION, X_COST, X_COOLDOWN, X_RANGE, X_HALF_WIDTH, X_HALF_WIDTH_PER_STACK, X_MIN, X_DAMAGE, X_KNOCKBACK, X_FLASH_DURATION, ENVELOP_COST, ENVELOP_COOLDOWN, ENVELOP_RANGE, ENVELOP_RANGE_PER_STACK, ENVELOP_DAMAGE, ENVELOP_KNOCKBACK, ENVELOP_FLASH_DURATION, BREAKER_COST, BREAKER_COOLDOWN, BREAKER_RANGE, BREAKER_MIN_HP, BREAKER_DAMAGE, BREAKER_DAMAGE_PER_STACK, BREAKER_KNOCKBACK, BREAKER_FLASH_DURATION, FARFALL_COST, FARFALL_COOLDOWN, FARFALL_RANGE, FARFALL_RADIUS, FARFALL_RADIUS_PER_STACK, FARFALL_MIN, FARFALL_DAMAGE, FARFALL_KNOCKBACK, FARFALL_FLASH_DURATION, SCOUR_COST, SCOUR_COOLDOWN, SCOUR_RANGE, SCOUR_RANGE_PER_STACK, SCOUR_MAX_HP, SCOUR_MIN, SCOUR_DAMAGE, SCOUR_KNOCKBACK, SCOUR_FLASH_DURATION, TAIL_COST, TAIL_COOLDOWN, TAIL_RANGE, TAIL_HALF_WIDTH, TAIL_HALF_WIDTH_PER_STACK, TAIL_MIN, TAIL_DAMAGE, TAIL_KNOCKBACK, TAIL_FLASH_DURATION, WAKE_COST, WAKE_COOLDOWN, WAKE_RANGE, WAKE_HALF_ANGLE, WAKE_HALF_ANGLE_PER_STACK, WAKE_MIN, WAKE_DAMAGE, WAKE_KNOCKBACK, WAKE_FLASH_DURATION, PINCER_COST, PINCER_COOLDOWN, PINCER_RANGE, PINCER_HALF_ANGLE, PINCER_HALF_ANGLE_PER_STACK, PINCER_MIN, PINCER_DAMAGE, PINCER_FLASH_DURATION, DIAMOND_COST, DIAMOND_COOLDOWN, DIAMOND_RANGE, DIAMOND_RANGE_PER_STACK, DIAMOND_MIN, DIAMOND_DAMAGE, DIAMOND_FLASH_DURATION, SQUARE_COST, SQUARE_COOLDOWN, SQUARE_RANGE, SQUARE_RANGE_PER_STACK, SQUARE_MIN, SQUARE_DAMAGE, SQUARE_FLASH_DURATION, HEX_COST, HEX_COOLDOWN, HEX_RANGE, HEX_RANGE_PER_STACK, HEX_MIN, HEX_DAMAGE, HEX_FLASH_DURATION, OCTAGON_COST, OCTAGON_COOLDOWN, OCTAGON_RANGE, OCTAGON_RANGE_PER_STACK, OCTAGON_MIN, OCTAGON_DAMAGE, OCTAGON_FLASH_DURATION, SHELL_COST, SHELL_COOLDOWN, SHELL_INNER, SHELL_OUTER, SHELL_OUTER_PER_STACK, SHELL_MIN, SHELL_DAMAGE, SHELL_FLASH_DURATION, STAR_COST, STAR_COOLDOWN, STAR_RANGE, STAR_HALF_WIDTH, STAR_HALF_WIDTH_PER_STACK, STAR_MIN, STAR_DAMAGE, STAR_FLASH_DURATION, RHOMBUS_COST, RHOMBUS_COOLDOWN, RHOMBUS_INNER, RHOMBUS_OUTER, RHOMBUS_OUTER_PER_STACK, RHOMBUS_MIN, RHOMBUS_DAMAGE, RHOMBUS_FLASH_DURATION, CRESCENT_COST, CRESCENT_COOLDOWN, CRESCENT_INNER, CRESCENT_OUTER, CRESCENT_OUTER_PER_STACK, CRESCENT_HALF_ANGLE, CRESCENT_MIN, CRESCENT_DAMAGE, CRESCENT_FLASH_DURATION, ECLIPSE_COST, ECLIPSE_COOLDOWN, ECLIPSE_INNER, ECLIPSE_OUTER, ECLIPSE_OUTER_PER_STACK, ECLIPSE_HALF_ANGLE, ECLIPSE_MIN, ECLIPSE_DAMAGE, ECLIPSE_FLASH_DURATION, DIAGONAL_COST, DIAGONAL_COOLDOWN, DIAGONAL_INNER, DIAGONAL_OUTER, DIAGONAL_OUTER_PER_STACK, DIAGONAL_HALF_ANGLE, DIAGONAL_MIN, DIAGONAL_DAMAGE, DIAGONAL_KNOCKBACK, DIAGONAL_FLASH_DURATION, BROADSIDE_COST, BROADSIDE_COOLDOWN, BROADSIDE_INNER, BROADSIDE_OUTER, BROADSIDE_OUTER_PER_STACK, BROADSIDE_HALF_ANGLE, BROADSIDE_MIN, BROADSIDE_DAMAGE, BROADSIDE_FLASH_DURATION, FRAME_COST, FRAME_COOLDOWN, FRAME_INNER, FRAME_OUTER, FRAME_OUTER_PER_STACK, FRAME_MIN, FRAME_DAMAGE, FRAME_KNOCKBACK, FRAME_FLASH_DURATION, HEXRING_COST, HEXRING_COOLDOWN, HEXRING_INNER, HEXRING_OUTER, HEXRING_OUTER_PER_STACK, HEXRING_MIN, HEXRING_DAMAGE, HEXRING_KNOCKBACK, HEXRING_FLASH_DURATION, OCTRING_COST, OCTRING_COOLDOWN, OCTRING_INNER, OCTRING_OUTER, OCTRING_OUTER_PER_STACK, OCTRING_MIN, OCTRING_DAMAGE, OCTRING_KNOCKBACK, OCTRING_FLASH_DURATION, DECAGON_COST, DECAGON_COOLDOWN, DECAGON_INNER, DECAGON_OUTER, DECAGON_OUTER_PER_STACK, DECAGON_MIN, DECAGON_DAMAGE, DECAGON_KNOCKBACK, DECAGON_FLASH_DURATION, DODECAGON_COST, DODECAGON_COOLDOWN, DODECAGON_INNER, DODECAGON_OUTER, DODECAGON_OUTER_PER_STACK, DODECAGON_MIN, DODECAGON_DAMAGE, DODECAGON_KNOCKBACK, DODECAGON_FLASH_DURATION, TETRADECAGON_COST, TETRADECAGON_COOLDOWN, TETRADECAGON_INNER, TETRADECAGON_OUTER, TETRADECAGON_OUTER_PER_STACK, TETRADECAGON_MIN, TETRADECAGON_DAMAGE, TETRADECAGON_KNOCKBACK, TETRADECAGON_FLASH_DURATION, HEXADECAOGON_COST, HEXADECAOGON_COOLDOWN, HEXADECAOGON_INNER, HEXADECAOGON_OUTER, HEXADECAOGON_OUTER_PER_STACK, HEXADECAOGON_MIN, HEXADECAOGON_DAMAGE, HEXADECAOGON_KNOCKBACK, HEXADECAOGON_FLASH_DURATION } from '../src/game/constants.js';

const step = (g, n, input = {}) => { for (let i = 0; i < n; i++) g.update(1 / 60, input); };

test('rng is deterministic for a seed', () => {
  const a = mulberry32(42), b = mulberry32(42);
  for (let i = 0; i < 10; i++) assert.equal(a(), b());
  assert.notEqual(mulberry32(1)(), mulberry32(2)());
});

test('waves grow and boss waves occur every 5th wave', () => {
  assert.ok(buildWave(2).length > buildWave(1).length);
  assert.ok(buildWave(10).length >= buildWave(5).length);
  assert.ok(isBossWave(5) && isBossWave(10) && !isBossWave(4));
  assert.ok(buildWave(5).includes('warden'));
  assert.ok(!buildWave(1).includes('warden'));
  assert.deepEqual(buildWave(3), buildWave(3), 'wave composition is seeded');
});

test('boss waves trim a shuffled add pool, keeping every enemy type', () => {
  // Regression pin: buildWave() grouped adds by type and sliced the first
  // 55% before shuffling, so wave 5 was 16 shades + Warden and later boss
  // waves had no brutes/blooms at all. Trimming after shuffling keeps
  // ~55% of the non-boss pool plus exactly one Warden.
  for (const n of [5, 10, 15, 20, 25, 30]) {
    const wave = buildWave(n);
    const count = (t) => wave.filter((x) => x === t).length;
    // Warden on every 5th wave, Husk on waves divisible by 10, Pyre on
    // waves divisible by 15 (wave 30 is a Pyre, not a Husk).
    assert.equal(count(bossTypeForWave(n)), 1, `wave ${n} has exactly one ${bossTypeForWave(n)}`);
    for (const other of ['warden', 'husk', 'pyre']) {
      if (other !== bossTypeForWave(n)) assert.equal(count(other), 0, `wave ${n} has no ${other}`);
    }
    assert.ok(count('shade') > 0, `wave ${n} keeps shades`);
    assert.ok(count('skitter') > 0, `wave ${n} keeps skitters`);
    assert.ok(count('brute') > 0, `wave ${n} keeps brutes`);
    assert.ok(count('bloom') > 0, `wave ${n} keeps blooms`);
    // Fewer adds than the neighbouring non-boss wave would spawn, but not
    // a mono-type wave: total stays within 55%-ish of the full pool.
    assert.ok(wave.length < buildWave(n - 1).length + 1, `wave ${n} has fewer adds than a full wave`);
  }
  assert.deepEqual(buildWave(10), buildWave(10), 'boss wave composition is seeded');
});

test('boon roll returns 3 distinct known boons', () => {
  const rolled = rollBoons(mulberry32(7));
  assert.equal(rolled.length, 3);
  assert.equal(new Set(rolled).size, 3);
  for (const id of rolled) assert.ok(BOONS.some((b) => b.id === id));
});

test('boon rolls always offer a damaging boon', () => {
  // Regression pin: an unmodified shuffle of 8 boons offered neither
  // Bright Pulse nor Thorn Glow in ~36% of 3-boon rolls.
  const damaging = ['bright-pulse', 'thorn-glow'];
  let sawBoth = false;
  let sawNonDamaging = false;
  for (let seed = 0; seed < 500; seed++) {
    const rolled = rollBoons(mulberry32(seed));
    assert.equal(rolled.length, 3);
    assert.equal(new Set(rolled).size, 3, `distinct for seed ${seed}`);
    const hits = rolled.filter((id) => damaging.includes(id));
    assert.ok(hits.length >= 1, `damaging option for seed ${seed}: ${rolled}`);
    if (hits.length === 2) sawBoth = true;
    if (rolled.some((id) => !damaging.includes(id))) sawNonDamaging = true;
  }
  assert.ok(sawBoth, 'both-damaging rolls remain possible');
  assert.ok(sawNonDamaging, 'non-damaging boons remain offerable');
  // A single-offer roll has no choice to guarantee, so it is unrestricted.
  assert.equal(rollBoons(mulberry32(3), 1).length, 1);
});

test('unlock-gated boons join the roll only when unlocked (L-011)', () => {
  // Fresh-save pool is exactly today's eight, byte-identical rolls:
  // filtering before the shuffle must not change RNG consumption.
  for (let seed = 0; seed < 200; seed++) {
    const fresh = rollBoons(mulberry32(seed));
    assert.ok(!fresh.includes('glass-lantern') && !fresh.includes('ember-greed') && !fresh.includes('echo-pulse') && !fresh.includes('arc-web') && !fresh.includes('ember-trail') && !fresh.includes('solar-crown') && !fresh.includes('glass-bloom') && !fresh.includes('comet-heart') && !fresh.includes('deep-coat') && !fresh.includes('sunpiercer') && !fresh.includes('sunburst') && !fresh.includes('counterflare') && !fresh.includes('sunlance') && !fresh.includes('sunshower') && !fresh.includes('suntether') && !fresh.includes('sunsnipe') && !fresh.includes('sunjavelin') && !fresh.includes('sunring') && !fresh.includes('suncross') && !fresh.includes('sunbackdraft') && !fresh.includes('sunflank') && !fresh.includes('sunarc') && !fresh.includes('sunx') && !fresh.includes('sunenvelop') && !fresh.includes('sunbreaker') && !fresh.includes('sunfarfall') && !fresh.includes('sunscour') && !fresh.includes('suntail') && !fresh.includes('sunwake') && !fresh.includes('sunpincer') && !fresh.includes('sundiamond') && !fresh.includes('sunpolygon') && !fresh.includes('sunshell') && !fresh.includes('sunstar') && !fresh.includes('sunrhombus') && !fresh.includes('suncrescent') && !fresh.includes('suneclipse') && !fresh.includes('sundiagonal') && !fresh.includes('sunbroadside') && !fresh.includes('sunsquare') && !fresh.includes('sunframe'),
      `locked boons never roll for seed ${seed}`);
    assert.deepEqual(fresh, rollBoons(mulberry32(seed), 3, []), 'empty unlock list is the classic pool');
    assert.deepEqual(fresh, rollBoons(mulberry32(seed), 3, new Set()), 'empty Set unlock list is the classic pool');
  }
  // Unlocking one boon admits only that one; unlocking both admits both,
  // and the damaging guarantee still holds over the larger pool.
  for (let seed = 0; seed < 500; seed++) {
    const glassOnly = rollBoons(mulberry32(seed), 3, ['glass-lantern']);
    assert.ok(!glassOnly.includes('ember-greed'), `unlocked set is honoured for seed ${seed}`);
    const both = rollBoons(mulberry32(seed), 3, new Set(['glass-lantern', 'ember-greed']));
    assert.ok(both.some((id) => ['bright-pulse', 'thorn-glow'].includes(id)),
      `damaging guarantee survives unlocking for seed ${seed}: ${both}`);
  }
  let sawGlass = false;
  let sawGreed = false;
  for (let seed = 0; seed < 500; seed++) {
    const both = rollBoons(mulberry32(seed), 3, ['glass-lantern', 'ember-greed']);
    if (both.includes('glass-lantern')) sawGlass = true;
    if (both.includes('ember-greed')) sawGreed = true;
  }
  assert.ok(sawGlass && sawGreed, 'both unlocked boons actually roll');
  // BOONS carries the unlock fields; the eight classic boons do not.
  assert.equal(BOONS.filter((b) => !b.unlock).length, 8);
  assert.deepEqual(
    BOONS.filter((b) => b.unlock).map((b) => [b.id, b.unlock]),
    [['glass-lantern', 'glass-lantern'], ['ember-greed', 'ember-greed'], ['echo-pulse', 'echo-pulse'], ['arc-web', 'arc-web'], ['ember-trail', 'ember-trail'], ['solar-crown', 'solar-crown'], ['glass-bloom', 'glass-bloom'], ['comet-heart', 'comet-heart'], ['deep-coat', 'deep-coat'], ['sunpiercer', 'sunpiercer'], ['sunburst', 'sunburst'], ['counterflare', 'counterflare'], ['sunlance', 'sunlance'], ['sunshower', 'sunshower'], ['suntether', 'suntether'], ['sunsnipe', 'sunsnipe'], ['sunjavelin', 'sunjavelin'], ['sunring', 'sunring'], ['suncross', 'suncross'], ['sunbackdraft', 'sunbackdraft'], ['sunflank', 'sunflank'], ['sunarc', 'sunarc'], ['sunx', 'sunx'], ['sunenvelop', 'sunenvelop'], ['sunbreaker', 'sunbreaker'], ['sunfarfall', 'sunfarfall'], ['sunscour', 'sunscour'], ['suntail', 'suntail'], ['sunwake', 'sunwake'], ['sunpincer', 'sunpincer'], ['sundiamond', 'sundiamond'], ['sunpolygon', 'sunpolygon'], ['sunshell', 'sunshell'], ['sunstar', 'sunstar'], ['sunrhombus', 'sunrhombus'], ['suncrescent', 'suncrescent'], ['suneclipse', 'suneclipse'], ['sundiagonal', 'sundiagonal'], ['sunbroadside', 'sunbroadside']]);
});

test('boon rarity: weighted rolls, Epic guaranteed every 5th draft (L-013)', () => {
  assert.ok(BOONS.every((b) => ['common', 'rare', 'epic'].includes(b.rarity)), 'every boon has a rarity');
  assert.ok(BOONS.some((b) => !b.unlock && b.rarity === 'epic'), 'fresh pool has an Epic');
  const epics = (ids) => ids.filter((id) => BOONS.find((b) => b.id === id).rarity === 'epic');
  // Every 5th draft always carries an Epic, fresh and unlocked alike,
  // while keeping 3 distinct picks and a damaging option.
  for (let seed = 0; seed < 300; seed++) {
    for (const unlocked of [[], ['glass-lantern', 'ember-greed', 'echo-pulse']]) {
      const rolled = rollBoons(mulberry32(seed), 3, unlocked, 5);
      assert.equal(new Set(rolled).size, 3, `distinct draft 5 seed ${seed}: ${rolled}`);
      assert.ok(epics(rolled).length >= 1, `Epic on draft 5 seed ${seed}: ${rolled}`);
      assert.ok(rolled.some((id) => ['bright-pulse', 'thorn-glow'].includes(id)), `damaging on draft 5 seed ${seed}: ${rolled}`);
    }
    const draft10 = rollBoons(mulberry32(seed), 3, [], 10);
    assert.ok(epics(draft10).length >= 1, `Epic on draft 10 seed ${seed}: ${draft10}`);
  }
  // Non-guaranteed drafts are not always Epic, and Common wins most often.
  let epicFree = false;
  let epicCount = 0;
  let commonCount = 0;
  for (let seed = 0; seed < 500; seed++) {
    const rolled = rollBoons(mulberry32(seed), 3, [], 1);
    if (!epics(rolled).length) epicFree = true;
    epicCount += epics(rolled).length;
    commonCount += rolled.filter((id) => BOONS.find((b) => b.id === id).rarity === 'common').length;
  }
  assert.ok(epicFree, 'draft 1 is not always Epic');
  assert.ok(commonCount > epicCount, 'Common out-rolls Epic on draft 1');
});

test('Glass Lantern: crit chance scales with sqrt(stacks) and caps', () => {
  const g = new Game(1); g.startGame();
  assert.equal(g.derivedStats().pulseCritChance, 0, 'no stack: no crit, no RNG draw');
  assert.equal(g.derivedStats().pulseCritMult, 2);
  g.boonCounts['glass-lantern'] = 1;
  assert.equal(g.derivedStats().pulseCritChance, 0.25, 'first stack: full 25%');
  g.boonCounts['glass-lantern'] = 4;
  assert.equal(g.derivedStats().pulseCritChance, 0.5, '4 stacks: 50%');
  g.boonCounts['glass-lantern'] = 9;
  assert.equal(g.derivedStats().pulseCritChance, 0.5, '9 stacks: capped at 50%');
});

test('Glass Lantern pulse crit deals double damage and reports crit', () => {
  // A shade has 3 HP: a base pulse (3) kills it either way, so use a
  // brute (12 HP) to prove a crit does 6, not 3, and that the pulse
  // event carries the crit count. Seed search is deterministic: pulse
  // crit rolls are the only RNG draws in doPulse(), so some seed crits.
  let critSeed = -1;
  for (let seed = 0; seed < 200 && critSeed < 0; seed++) {
    const probe = new Game(seed); probe.startGame();
    probe.boonCounts['glass-lantern'] = 1;
    probe.enemies = [{ type: 'brute', x: probe.player.x + 40, y: probe.player.y, radius: 22, hp: 12, maxHp: 12, speed: 34, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }];
    probe.doPulse();
    const ev = probe.drainEvents().find((e) => e.type === 'pulse');
    if (ev && ev.crit === 1) critSeed = seed;
  }
  assert.notEqual(critSeed, -1, 'some seed crits on the first pulse hit');
  const g = new Game(critSeed); g.startGame();
  g.boonCounts['glass-lantern'] = 1;
  g.enemies = [{ type: 'brute', x: g.player.x + 40, y: g.player.y, radius: 22, hp: 12, maxHp: 12, speed: 34, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }];
  const before = g.player.x;
  assert.equal(g.doPulse(), true);
  assert.equal(g.enemies[0].hp, 6, 'crit pulse deals 3 x 2 = 6 damage');
  assert.ok(Math.abs(g.enemies[0].x - (before + 40) - 46) < 1e-9, 'crit still knocks back as usual');
  assert.deepEqual(g.drainEvents().find((e) => e.type === 'pulse'), { type: 'pulse', hit: 1, crit: 1 });
});

test('wave clear rolls boons from the unlocked pool given to startGame', () => {
  // L-011 end-to-end in the sim: clearing wave 1 with unlocks passed to
  // startGame() may offer a locked boon; without them it never can.
  const clearWave1 = (g) => {
    g.spawnQueue = [];
    g.enemies = [];
    g.update(1 / 60, {});
    assert.equal(g.state, 'boon', 'clearing the last enemy opens the boon choice');
    return g.offeredBoons;
  };
  const locked = new Game(42); locked.startGame(42);
  assert.ok(!clearWave1(locked).includes('glass-lantern'), 'no unlocks: glass-lantern not offered');
  const unlocked = new Game(42); unlocked.startGame(42, {}, ['glass-lantern']);
  assert.deepEqual([...unlocked.unlockedBoons], ['glass-lantern']);
  // The unlocked roll differs from the locked one (pool size 9 vs 8),
  // so over seeds it must eventually offer the new boon.
  let saw = false;
  for (let seed = 0; seed < 200 && !saw; seed++) {
    const g = new Game(seed); g.startGame(seed, {}, ['glass-lantern']);
    saw = clearWave1(g).includes('glass-lantern');
  }
  assert.ok(saw, 'an unlocked Glass Lantern is offered on some seed');
});

test('player moves, stays in bounds, and lantern drains', () => {
  const g = new Game(1); g.startGame();
  const x0 = g.player.x, charge0 = g.player.charge;
  step(g, 60, { dx: 1, dy: 0 });
  assert.ok(g.player.x > x0 + 100, 'player moved right');
  assert.ok(g.player.charge < charge0, 'lantern drained');
  step(g, 60 * 30, { dx: 1, dy: 0 });
  assert.ok(g.player.x <= ARENA_W - g.player.radius);
  assert.ok(g.player.y >= g.player.radius && g.player.y <= ARENA_H - g.player.radius);
});

test('pulse damages nearby enemies and costs charge', () => {
  const g = new Game(2); g.startGame();
  const e = { type: 'shade', x: g.player.x + 50, y: g.player.y, radius: 13, hp: 3, maxHp: 3, speed: 58, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0 };
  g.enemies.push(e);
  const charge0 = g.player.charge;
  assert.equal(g.doPulse(), true);
  assert.ok(e.hp < 3);
  assert.ok(g.player.charge < charge0);
  assert.equal(g.doPulse(), false, 'pulse is on cooldown');
});

test('warden falls to 20 base pulses (60 hp / 3 damage)', () => {
  // Balance pin: the first boss must die to a pulse-only player in 20
  // pulses (~44 s at the 2.2 s cooldown), not 29, so a run that has not
  // yet drawn Bright Pulse does not grind. Dash/thorn hits shorten this.
  const g = new Game(11); g.startGame();
  const e = { type: 'warden', x: g.player.x + 50, y: g.player.y, radius: 30, hp: 60, maxHp: 60, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  for (let i = 1; i <= 19; i++) {
    // Pulse knockback would shove the stationary warden out of range;
    // reset it in front of the player to isolate the HP arithmetic.
    e.x = g.player.x + 50; e.y = g.player.y;
    g.player.charge = 100; g.player.pulseCd = 0;
    assert.equal(g.doPulse(), true, `pulse ${i} fires`);
    assert.ok(!e.dead, `warden survives pulse ${i}`);
  }
  e.x = g.player.x + 50; e.y = g.player.y;
  g.player.charge = 100; g.player.pulseCd = 0;
  assert.equal(g.doPulse(), true);
  assert.ok(e.dead, '20th pulse kills the warden');
  assert.equal(g.kills, 1);
});

test('pulse auto-triggers on an in-range enemy with no input (L-009)', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 0;
  const e = { type: 'shade', x: g.player.x + 50, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  g.update(1 / 60, {}); // no pulse field at all
  assert.equal(e.hp, 96, 'auto-pulse damages the in-range enemy');
  assert.ok(g.player.pulseCd > 0, 'auto-pulse sets the cooldown');
  assert.ok(g.player.charge < 100, 'auto-pulse spends PULSE_COST');
});

test('auto-pulse does not fire with no enemy in range, on cooldown, or below PULSE_COST', () => {
  const mk = () => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 0;
    return g;
  };
  // No enemy in range (500px > pulseRadius + radius).
  let g = mk();
  g.enemies.push({ type: 'shade', x: g.player.x + 500, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  g.update(1 / 60, {});
  assert.equal(g.player.pulseCd, 0, 'no auto-pulse with no target');
  assert.ok(g.player.charge > 99, `no PULSE_COST spent with no target (charge ${g.player.charge})`);
  // On cooldown.
  g = mk(); g.player.pulseCd = 1;
  g.enemies.push({ type: 'shade', x: g.player.x + 50, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 99, 'no auto-pulse on cooldown');
  // Below PULSE_COST.
  g = mk(); g.player.charge = 5;
  g.enemies.push({ type: 'shade', x: g.player.x + 50, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 99, 'no auto-pulse below PULSE_COST');
  // An input.pulse field is ignored: no target, still no pulse.
  g = mk();
  g.update(1 / 60, { pulse: true });
  assert.equal(g.player.pulseCd, 0, 'input.pulse no longer activates a pulse');
});

test('flare auto-fires between pulses into the densest pair (L-056)', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1; // pulse on cooldown: flare's window
  const mk = (x, y) => ({ type: 'shade', x, y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const pairA = mk(g.player.x + 60, g.player.y - 10);
  const pairB = mk(g.player.x + 60, g.player.y + 10);
  const lone = mk(g.player.x - 100, g.player.y);
  g.enemies.push(pairA, pairB, lone);
  g.update(1 / 60, {});
  assert.equal(pairA.hp, 97, 'closest pair takes FLARE_DAMAGE');
  assert.equal(pairB.hp, 97, 'closest pair takes FLARE_DAMAGE');
  assert.equal(lone.hp, 99, 'lone enemy outside the cone is untouched');
  assert.ok(g.player.flareCd > 0, 'flare sets its cooldown');
  assert.ok(g.player.charge < 100, 'flare spends FLARE_COST');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'flare' && ev.hit === 2), 'flare emits hit count');
});

test('flare does not fire for a lone enemy, while the pulse is ready, on cooldown, or below FLARE_COST', () => {
  const mk = (x, y) => ({ type: 'shade', x, y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; return g; };
  // Lone enemy: flare needs a pair.
  let g = fresh(); g.player.pulseCd = 1;
  g.enemies.push(mk(g.player.x + 60, g.player.y));
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 99, 'no flare for a single target');
  assert.equal(g.player.flareCd, 0, 'no cooldown spent on a lone enemy');
  // Pulse ready: the pulse takes the step, flare stays armed.
  g = fresh(); g.player.pulseCd = 0;
  g.enemies.push(mk(g.player.x + 50, g.player.y), mk(g.player.x + 60, g.player.y));
  g.update(1 / 60, {});
  assert.equal(g.player.flareCd, 0, 'flare waits for the pulse cooldown');
  assert.ok(g.player.pulseCd > 0, 'pulse fired instead');
  // Flare on cooldown.
  g = fresh(); g.player.pulseCd = 1; g.player.flareCd = 1;
  g.enemies.push(mk(g.player.x + 60, g.player.y - 10), mk(g.player.x + 60, g.player.y + 10));
  g.update(1 / 60, {});
  assert.ok(g.enemies.every((e) => e.hp === 99), 'no flare on cooldown');
  // Below FLARE_COST.
  g = fresh(); g.player.pulseCd = 1; g.player.charge = 5;
  g.enemies.push(mk(g.player.x + 60, g.player.y - 10), mk(g.player.x + 60, g.player.y + 10));
  g.update(1 / 60, {});
  assert.ok(g.enemies.every((e) => e.hp === 99), 'no flare below FLARE_COST');
});

test('Sunburst: each stack widens the Flare cone', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1; // pulse on cooldown: flare's window
    if (stacks > 0) g.boonCounts['sunburst'] = stacks;
    const mk = (x, y) => ({ type: 'shade', x, y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    const pairA = mk(g.player.x + 60, g.player.y - 10);
    const pairB = mk(g.player.x + 60, g.player.y + 10);
    const flank = mk(g.player.x + 60, g.player.y + 44); // 0.633 rad off-axis: outside base cone, inside one widened stack
    g.enemies.push(pairA, pairB, flank);
    return { g, pairA, pairB, flank };
  };
  let { g, pairA, pairB, flank } = setup(0);
  assert.equal(g.derivedStats().flareHalfAngle, FLARE_HALF_ANGLE, 'no stack: base half-angle');
  g.update(1 / 60, {});
  assert.equal(pairA.hp, 97, 'closest pair still takes FLARE_DAMAGE');
  assert.equal(pairB.hp, 97, 'closest pair still takes FLARE_DAMAGE');
  assert.equal(flank.hp, 99, 'flank outside the base cone is untouched');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'flare' && ev.hit === 2), 'flare emits hit 2 without Sunburst');
  ({ g, pairA, pairB, flank } = setup(1));
  assert.equal(g.derivedStats().flareHalfAngle, FLARE_HALF_ANGLE + FLARE_HALF_ANGLE_PER_STACK, 'one stack widens the cone');
  g.update(1 / 60, {});
  assert.equal(flank.hp, 97, 'flank inside the widened cone takes FLARE_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'flare' && ev.hit === 3), 'flare emits hit 3 with Sunburst');
});

test('Solar Lash finishes the weakest weakened enemy between pulses', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1; // pulse on cooldown: lash's window
  g.player.flareCd = 99; // hold flare: a pair in range would pre-empt the lash
  const mk = (dx, hp) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const healthy = mk(60, 99), weak = mk(100, 2), weaker = mk(80, 1);
  g.enemies.push(healthy, weak, weaker);
  g.update(1 / 60, {});
  assert.equal(weaker.hp, -1, 'lowest-HP weakened enemy takes LASH_DAMAGE');
  assert.equal(weak.hp, 2, 'lash hits one target only');
  assert.equal(healthy.hp, 99, 'healthy enemy is untouched');
  assert.ok(g.player.lashCd > 0, 'lash sets its cooldown');
  assert.ok(g.player.charge < 100, 'lash spends LASH_COST');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'lash' && ev.hit === 1), 'lash emits hit count');
});

test('Solar Lash waits while the pulse is ready, on cooldown, or below LASH_COST', () => {
  const mk = (dx, hp) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; return g; };
  let g = fresh(); g.player.pulseCd = 0;
  g.enemies.push(mk(60, 1));
  g.update(1 / 60, {});
  assert.equal(g.player.lashCd, 0, 'lash waits for the pulse cooldown');
  assert.ok(g.player.pulseCd > 0, 'pulse fired instead');
  g = fresh(); g.player.pulseCd = 1; g.player.lashCd = 1;
  g.enemies.push(mk(60, 1));
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 1, 'no lash on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = 3;
  g.enemies.push(mk(60, 1));
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 1, 'no lash below LASH_COST');
  g = fresh(); g.player.pulseCd = 1;
  g.enemies.push(mk(60, 3));
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 3, 'no lash on an enemy above LASH_MAX_HP');
});

test('Radiant Lance beams the corridor ahead and misses off-axis, behind, and beyond range', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 0; // pulse-ready: lance's window
  g.player.sparkCd = 99; // hold Chain Spark: it would pre-empt the beam
  g.player.lastDx = 1; g.player.lastDy = 0; // beam east
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const near = mk(180, 0), far = mk(240, 10), offAxis = mk(200, 60), behind = mk(-180, 0), tooFar = mk(320, 0);
  g.enemies.push(near, far, offAxis, behind, tooFar);
  g.update(1 / 60, {});
  assert.equal(near.hp, 97, 'enemy on the axis takes LANCE_DAMAGE');
  assert.equal(far.hp, 97, 'enemy down the corridor takes LANCE_DAMAGE');
  assert.equal(offAxis.hp, 99, 'enemy off the corridor is untouched');
  assert.equal(behind.hp, 99, 'enemy behind the player is untouched');
  assert.equal(tooFar.hp, 99, 'enemy beyond LANCE_RANGE is untouched');
  assert.ok(g.player.lanceCd > 0, 'lance sets its cooldown');
  assert.ok(g.player.charge < 100, 'lance spends LANCE_COST');
  assert.ok(g.lanceFlash > 0, 'lance sets its render flash');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'lance' && ev.hit === 2), 'lance emits hit count');
});

test('Radiant Lance waits while the pulse is on cooldown, on cooldown, below LANCE_COST, or with nothing in the corridor', () => {
  const mk = (g, dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.sparkCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 1;
  g.enemies.push(mk(g, 180, 0)); // beyond pulse radius, in the east corridor
  g.update(1 / 60, {});
  assert.equal(g.player.lanceCd, 0, 'lance waits for a pulse-ready step');
  g = fresh(); g.player.pulseCd = 0; g.player.lanceCd = 1;
  g.enemies.push(mk(g, 180, 0)); // beyond pulse radius, in the east corridor
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 99, 'no lance on cooldown');
  g = fresh(); g.player.pulseCd = 0; g.player.charge = 7;
  g.enemies.push(mk(g, 180, 0)); // beyond pulse radius, in the east corridor
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 99, 'no lance below LANCE_COST');
  g = fresh(); g.player.pulseCd = 0;
  g.enemies.push(mk(g, 200, 60)); // beyond pulse radius, off the east corridor
  g.update(1 / 60, {});
  assert.equal(g.player.lanceCd, 0, 'lance waits when nothing touches the corridor');
  assert.equal(g.enemies[0].hp, 99, 'off-corridor enemy untouched');
});

test('Sunlance: each stack widens the Radiant Lance corridor', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 0; g.player.sparkCd = 99;
    g.player.lastDx = 1; g.player.lastDy = 0; // beam east
    if (stacks > 0) g.boonCounts['sunlance'] = stacks;
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // 35px off-axis: beyond base half-width + radius (18 + 13 = 31),
    // inside the widened corridor (26 + 13 = 39).
    const side = mk(180, 35);
    g.enemies.push(side);
    return { g, side };
  };
  let { g, side } = setup(0);
  assert.equal(g.derivedStats().lanceHalfWidth, LANCE_HALF_WIDTH, 'no stack: base corridor');
  g.update(1 / 60, {});
  assert.equal(side.hp, 99, 'off-corridor enemy untouched without Sunlance');
  assert.equal(g.player.lanceCd, 0, 'lance waits when nothing touches the corridor');
  ({ g, side } = setup(1));
  assert.equal(g.derivedStats().lanceHalfWidth, LANCE_HALF_WIDTH + LANCE_HALF_WIDTH_PER_STACK, 'one stack widens the corridor');
  g.update(1 / 60, {});
  assert.equal(side.hp, 97, 'enemy inside the widened corridor takes LANCE_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'lance' && ev.hit === 1), 'lance emits hit 1 with Sunlance');
});

test('Sunfall bursts at the nearest enemy and splashes its neighbours', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1; g.player.flareCd = 99; // hold Flare: pair would pre-empt
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const centre = mk(160, 0), near = mk(200, 0), far = mk(330, 0); // beyond pulse radius (130 + 13)
  g.enemies.push(centre, near, far);
  g.update(1 / 60, {});
  assert.equal(centre.hp, 99 - SUNFALL_DAMAGE, 'nearest enemy takes SUNFALL_DAMAGE');
  assert.equal(near.hp, 99 - SUNFALL_DAMAGE, 'enemy within SUNFALL_RADIUS of the centre is splashed');
  assert.equal(far.hp, 99, 'enemy beyond the splash from the centre is untouched');
  assert.ok(g.player.sunfallCd > 0, 'sunfall sets its cooldown');
  assert.ok(g.player.charge < 100, 'sunfall spends SUNFALL_COST');
  assert.equal(g.sunfallX, centre.x, 'flash centres on the blast');
  assert.ok(g.sunfallFlash > 0, 'sunfall sets its render flash');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'sunfall' && ev.hit === 2), 'sunfall emits hit count');
});

test('Sunshower: each stack widens the Sunfall splash', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1; g.player.flareCd = 99; g.player.sunshotCd = 99;
    if (stacks > 0) g.boonCounts['sunshower'] = stacks;
    const mk = (dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // 95px from the centre: beyond base splash + radius (70 + 13 = 83),
    // inside the widened splash (85 + 13 = 98).
    const centre = mk(160), side = mk(255);
    g.enemies.push(centre, side);
    return { g, centre, side };
  };
  let { g, centre, side } = setup(0);
  assert.equal(g.derivedStats().sunfallRadius, SUNFALL_RADIUS, 'no stack: base splash');
  g.update(1 / 60, {});
  assert.equal(g.player.sunfallCd, 0, 'sunfall waits when the pair is outside the base splash');
  assert.equal(side.hp, 99, 'outside-splash enemy untouched without Sunshower');
  ({ g, centre, side } = setup(1));
  assert.equal(g.derivedStats().sunfallRadius, SUNFALL_RADIUS + SUNFALL_RADIUS_PER_STACK, 'one stack widens the splash');
  g.update(1 / 60, {});
  assert.equal(centre.hp, 99 - SUNFALL_DAMAGE, 'centre takes SUNFALL_DAMAGE with Sunshower');
  assert.equal(side.hp, 99 - SUNFALL_DAMAGE, 'enemy inside the widened splash takes SUNFALL_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'sunfall' && ev.hit === 2), 'sunfall emits hit 2 with Sunshower');
});

test('Sunfall waits while the pulse is ready, on cooldown, below SUNFALL_COST, out of range, or alone', () => {
  const mk = (g, dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.sunshotCd = 99; return g; };
  const pair = (g, dx) => g.enemies.push(mk(g, dx), mk(g, dx + 40));
  let g = fresh(); g.player.pulseCd = 0; pair(g, 160);
  g.update(1 / 60, {});
  assert.equal(g.player.sunfallCd, 0, 'sunfall waits while the pulse is ready');
  assert.equal(g.enemies[0].hp, 99, 'pulse-ready pair untouched by sunfall');
  g = fresh(); g.player.pulseCd = 1; g.player.sunfallCd = 1; pair(g, 160);
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 99, 'no sunfall on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = 6; pair(g, 160);
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 99, 'no sunfall below SUNFALL_COST');
  g = fresh(); g.player.pulseCd = 1; pair(g, 240); // beyond SUNFALL_RANGE + radius
  g.update(1 / 60, {});
  assert.equal(g.player.sunfallCd, 0, 'sunfall waits when nothing is in range');
  assert.equal(g.enemies[0].hp, 99, 'out-of-range enemy untouched');
  g = fresh(); g.player.pulseCd = 1;
  g.enemies.push(mk(g, 160)); // alone: no splash neighbour
  g.update(1 / 60, {});
  assert.equal(g.player.sunfallCd, 0, 'sunfall waits for a crowded splash');
  assert.equal(g.enemies[0].hp, 99, 'lone enemy untouched by sunfall');
});

test('Lantern Tether pulls in-range enemies toward the player without touching', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1; g.player.flareCd = 99; g.player.sunfallCd = 99;
  const mk = (dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const near = mk(120), mid = mk(160), far = mk(300); // far beyond TETHER_RANGE + radius
  const px = g.player.x;
  g.enemies.push(near, mid, far);
  g.update(1 / 60, {});
  assert.equal(near.x, px + 120 - TETHER_PULL, 'near enemy pulled TETHER_PULL');
  assert.equal(mid.x, px + 160 - TETHER_PULL, 'mid enemy pulled TETHER_PULL');
  assert.equal(far.x, px + 300, 'out-of-range enemy untouched');
  assert.equal(near.hp, 99, 'tether deals no damage');
  assert.equal(g.player.hp, g.player.maxHp, 'tether never causes a contact hit');
  assert.equal(g.player.tetherCd, TETHER_COOLDOWN, 'tether sets its cooldown');
  assert.ok(g.player.charge <= 100 - TETHER_COST, 'tether spends TETHER_COST');
  assert.ok(g.tetherFlash > 0, 'tether sets its render flash');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'tether' && ev.pulled === 2), 'tether emits pulled count');
});

test('Lantern Tether stops short of touch range for a close enemy', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1; g.player.flareCd = 99; g.player.sunfallCd = 99;
  const mk = (dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const close = mk(40), other = mk(150); // PLAYER_RADIUS 16 + 13 + TETHER_GAP = 33 stop distance
  const px = g.player.x;
  g.enemies.push(close, other);
  g.update(1 / 60, {});
  assert.equal(close.x, px + PLAYER_RADIUS + 13 + TETHER_GAP, 'close enemy stops at the touch gap, not full pull');
  assert.equal(g.player.hp, g.player.maxHp, 'stopped enemy does not hit');
});

test('Lantern Tether waits while the pulse is ready, on cooldown, below TETHER_COST, out of range, or alone', () => {
  const mk = (g, dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.sunfallCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  const pair = (g, dx) => g.enemies.push(mk(g, dx), mk(g, dx + 30));
  let g = fresh(); g.player.pulseCd = 0; pair(g, 150); // beyond pulse radius, inside tether range
  g.update(1 / 60, {});
  assert.equal(g.player.tetherCd, 0, 'tether waits while the pulse is ready');
  assert.equal(g.enemies[0].x, g.player.x + 150, 'pulse-ready pair unmoved');
  g = fresh(); g.player.pulseCd = 1; g.player.tetherCd = 1; pair(g, 120);
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].x, g.player.x + 120, 'no tether on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = TETHER_COST - 1; pair(g, 120);
  g.update(1 / 60, {});
  assert.equal(g.player.tetherCd, 0, 'tether waits below TETHER_COST');
  g = fresh(); g.player.pulseCd = 1; pair(g, TETHER_RANGE + 40); // beyond TETHER_RANGE + radius
  g.update(1 / 60, {});
  assert.equal(g.player.tetherCd, 0, 'tether waits when nothing is in range');
  g = fresh(); g.player.pulseCd = 1;
  g.enemies.push(mk(g, 120)); // alone
  g.update(1 / 60, {});
  assert.equal(g.player.tetherCd, 0, 'tether waits for at least two enemies');
  assert.equal(g.enemies[0].x, g.player.x + 120, 'lone enemy unmoved');
});

test('Suntether: each stack widens the Tether range and strengthens its pull', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1; g.player.flareCd = 99; g.player.sunfallCd = 99; g.player.sunshotCd = 99;
    if (stacks > 0) g.boonCounts['suntether'] = stacks;
    const mk = (dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // 205px: beyond base range + radius (190 + 13 = 203), inside the
    // widened range (210 + 13 = 223) with one stack.
    const far = mk(205), near = mk(120);
    g.enemies.push(far, near);
    return { g, far, near };
  };
  let { g, far, near } = setup(0);
  assert.equal(g.derivedStats().tetherRange, TETHER_RANGE, 'no stack: base range');
  assert.equal(g.derivedStats().tetherPull, TETHER_PULL, 'no stack: base pull');
  g.update(1 / 60, {});
  assert.equal(g.player.tetherCd, 0, 'tether waits: only one enemy in base range');
  assert.equal(far.x, g.player.x + 205, 'out-of-range enemy untouched without Suntether');
  ({ g, far, near } = setup(1));
  assert.equal(g.derivedStats().tetherRange, TETHER_RANGE + TETHER_RANGE_PER_STACK, 'one stack widens the range');
  assert.equal(g.derivedStats().tetherPull, TETHER_PULL + TETHER_PULL_PER_STACK, 'one stack strengthens the pull');
  const px = g.player.x;
  g.update(1 / 60, {});
  assert.equal(far.x, px + 205 - (TETHER_PULL + TETHER_PULL_PER_STACK), 'widened-range enemy pulled by the stronger pull');
  assert.equal(near.x, px + 120 - (TETHER_PULL + TETHER_PULL_PER_STACK), 'in-range enemy pulled by the stronger pull');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'tether' && ev.pulled === 2), 'tether emits pulled 2 with Suntether');
});

test('Sunshot snipes the farthest enemy beyond the pulse radius', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1; g.player.flareCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99;
  const mk = (dx, hp) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const near = mk(200, 99), far = mk(260, 99), out = mk(SUNSHOT_RANGE + 40, 99); // out beyond SUNSHOT_RANGE + radius
  g.enemies.push(near, far, out);
  g.update(1 / 60, {});
  assert.equal(far.hp, 99 - SUNSHOT_DAMAGE, 'farthest in-range enemy hit');
  assert.equal(near.hp, 99, 'nearer enemy untouched');
  assert.equal(out.hp, 99, 'out-of-range enemy untouched');
  assert.equal(g.player.sunshotCd, SUNSHOT_COOLDOWN, 'sunshot sets its cooldown');
  assert.ok(g.player.charge <= 100 - SUNSHOT_COST, 'sunshot spends SUNSHOT_COST');
  assert.ok(g.sunshotFlash > 0, 'sunshot sets its render flash');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'sunshot' && ev.hit === 1), 'sunshot emits hit 1');
});

test('Sunshot waits while the pulse is ready, on cooldown, below SUNSHOT_COST, or within the pulse radius', () => {
  const mk = (g, dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 260));
  g.update(1 / 60, {});
  assert.equal(g.player.sunshotCd, 0, 'sunshot waits while the pulse is ready');
  assert.equal(g.enemies[0].hp, 99, 'pulse-ready enemy untouched');
  g = fresh(); g.player.pulseCd = 1; g.player.sunshotCd = 1; g.enemies.push(mk(g, 260));
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 99, 'no sunshot on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = SUNSHOT_COST - 1; g.enemies.push(mk(g, 260));
  g.update(1 / 60, {});
  assert.equal(g.player.sunshotCd, 0, 'sunshot waits below SUNSHOT_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 120)); // inside pulse radius 130 + 13
  g.update(1 / 60, {});
  assert.equal(g.player.sunshotCd, 0, 'sunshot waits for an enemy beyond the pulse radius');
  assert.equal(g.enemies[0].hp, 99, 'in-pulse-radius enemy untouched');
});

test('Sunsnipe: each stack extends the Sunshot range', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1; g.player.flareCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99;
    if (stacks > 0) g.boonCounts['sunsnipe'] = stacks;
    const mk = (dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    const far = mk(300); // beyond SUNSHOT_RANGE + radius (293), within one stack's range (310 + radius)
    g.enemies.push(far);
    return { g, far };
  };
  let { g, far } = setup(0);
  assert.equal(g.derivedStats().sunshotRange, SUNSHOT_RANGE, 'no stack keeps the base range');
  g.update(1 / 60, {});
  assert.equal(far.hp, 99, 'out-of-range enemy untouched without Sunsnipe');
  assert.equal(g.player.sunshotCd, 0, 'no sunshot fires without Sunsnipe');
  ({ g, far } = setup(1));
  assert.equal(g.derivedStats().sunshotRange, SUNSHOT_RANGE + SUNSHOT_RANGE_PER_STACK, 'one stack extends the range');
  g.update(1 / 60, {});
  assert.equal(far.hp, 99 - SUNSHOT_DAMAGE, 'widened-range enemy hit with Sunsnipe');
  assert.equal(g.player.sunshotCd, SUNSHOT_COOLDOWN, 'sunshot sets its cooldown with Sunsnipe');
});

test('Ember Javelin launches at the nearest enemy beyond the pulse radius and hits on contact', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.octagonCd = 99;; g.player.squareCd = 99; g.player.hexCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99; // Q45: widened family annuli reach the targets
  const mk = (dx, hp) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const near = mk(200, 99), far = mk(260, 99), out = mk(JAVELIN_RANGE + 40, 99);
  g.enemies.push(near, far, out);
  g.update(1 / 60, {});
  assert.equal(g.player.javelinCd, JAVELIN_COOLDOWN, 'javelin sets its cooldown');
  assert.ok(g.player.charge <= 100 - JAVELIN_COST, 'javelin spends JAVELIN_COST');
  assert.equal(g.javelins.length, 1, 'one javelin in flight');
  assert.equal(g.javelins[0].vx, JAVELIN_SPEED, 'javelin travels east at JAVELIN_SPEED');
  assert.equal(g.javelins[0].vy, 0);
  assert.equal(g.javelins[0].radius, JAVELIN_RADIUS);
  assert.equal(near.hp, 99, 'launch alone damages nobody');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'javelin'), 'javelin emits its launch event');
  // Travel: 200px at 460px/s is ~26 steps; step until the javelin is spent.
  for (let i = 0; i < 40 && g.javelins.length > 0; i++) g.update(1 / 60, {});
  assert.equal(g.javelins.length, 0, 'javelin is spent on contact');
  assert.equal(near.hp, 99 - JAVELIN_DAMAGE, 'nearest enemy hit on contact');
  assert.equal(far.hp, 99, 'farthest enemy untouched: first contact only');
  assert.equal(out.hp, 99, 'out-of-range enemy untouched');
});

test('Ember Javelin waits while the pulse is ready, on cooldown, below JAVELIN_COST, or within the pulse radius', () => {
  const mk = (g, dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 200));
  g.update(1 / 60, {});
  assert.equal(g.player.javelinCd, 0, 'javelin waits while the pulse is ready');
  assert.equal(g.javelins.length, 0, 'no javelin launched while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.javelinCd = 1; g.enemies.push(mk(g, 200));
  g.update(1 / 60, {});
  assert.equal(g.javelins.length, 0, 'no javelin on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = JAVELIN_COST - 1; g.enemies.push(mk(g, 200));
  g.update(1 / 60, {});
  assert.equal(g.player.javelinCd, 0, 'javelin waits below JAVELIN_COST');
  assert.equal(g.javelins.length, 0, 'no javelin below JAVELIN_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 120)); // inside pulse radius 130 + 13
  g.update(1 / 60, {});
  assert.equal(g.player.javelinCd, 0, 'javelin waits for an enemy beyond the pulse radius');
  assert.equal(g.javelins.length, 0, 'no javelin for an in-pulse-radius enemy');
});

test('Sunjavelin: each stack extends the Javelin range and speed', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
    if (stacks > 0) g.boonCounts['sunjavelin'] = stacks;
    const far = { type: 'shade', x: g.player.x + 255, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }; // beyond 230 + 13, within one stack's 260 + 13
    g.enemies.push(far);
    return { g, far };
  };
  let { g } = setup(0);
  assert.equal(g.derivedStats().javelinRange, JAVELIN_RANGE, 'no stack keeps the base range');
  assert.equal(g.derivedStats().javelinSpeed, JAVELIN_SPEED, 'no stack keeps the base speed');
  g.update(1 / 60, {});
  assert.equal(g.javelins.length, 0, 'out-of-range enemy not targeted without Sunjavelin');
  ({ g } = setup(1));
  assert.equal(g.derivedStats().javelinRange, JAVELIN_RANGE + JAVELIN_RANGE_PER_STACK, 'one stack extends the range');
  assert.equal(g.derivedStats().javelinSpeed, JAVELIN_SPEED + JAVELIN_SPEED_PER_STACK, 'one stack extends the speed');
  g.update(1 / 60, {});
  assert.equal(g.javelins.length, 1, 'widened-range enemy targeted with Sunjavelin');
  assert.equal(g.javelins[0].vx, JAVELIN_SPEED + JAVELIN_SPEED_PER_STACK, 'javelin flies at the stacked speed');
});

test('Radiant Ring hits every enemy in the band beyond the pulse radius, sparing inside and beyond', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99;
  const mk = (dx, hp) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const inside = mk(120, 99), bandA = mk(160, 99), bandB = mk(-180, 99), out = mk(RING_RANGE + 40, 99);
  g.enemies.push(inside, bandA, bandB, out);
  g.update(1 / 60, {});
  assert.equal(g.player.ringCd, RING_COOLDOWN, 'ring sets its cooldown');
  assert.ok(g.player.charge <= 100 - RING_COST, 'ring spends RING_COST');
  assert.equal(g.ringFlash, RING_FLASH_DURATION, 'ring sets its flash');
  assert.equal(inside.hp, 99, 'enemy inside the pulse radius is spared by the band');
  assert.equal(bandA.hp, 99 - RING_DAMAGE, 'band enemy hit');
  assert.equal(bandB.hp, 99 - RING_DAMAGE, 'second band enemy hit');
  assert.ok(bandA.x > g.player.x + 160, 'band enemy knocked outward');
  assert.equal(out.hp, 99, 'enemy beyond RING_RANGE untouched');
  const ringEv = g.drainEvents().find((ev) => ev.type === 'ring');
  assert.equal(ringEv?.hit, 2, 'ring reports both band hits');
});

test('Radiant Ring waits while the pulse is ready, on cooldown, below RING_COST, or the band is sparse', () => {
  const mk = (g, dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.breakerCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 160), mk(g, -170));
  g.update(1 / 60, {});
  assert.equal(g.player.ringCd, 0, 'ring waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.ringCd = 1; g.enemies.push(mk(g, 160), mk(g, -170));
  g.update(1 / 60, {});
  assert.equal(g.player.ringCd, 1 - 1 / 60, 'ring waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = RING_COST - 1; g.enemies.push(mk(g, 160), mk(g, -170));
  g.update(1 / 60, {});
  assert.equal(g.player.ringCd, 0, 'ring waits below RING_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 160)); // one in band, below RING_MIN
  g.update(1 / 60, {});
  assert.equal(g.player.ringCd, 0, 'ring waits when fewer than RING_MIN enemies crowd the band');
  assert.equal(g.enemies[0].hp, 99, 'lone band enemy untouched');
});

test('Sunring: each stack extends the Radiant Ring range', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99;
    if (stacks > 0) g.boonCounts['sunring'] = stacks;
    const mk = (dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // One enemy beyond the base range, one inside the extended band.
    g.enemies.push(mk(RING_RANGE + RING_RANGE_PER_STACK - 5), mk(160));
    return g;
  };
  const plain = setup(0);
  assert.equal(plain.derivedStats().ringRange, RING_RANGE, 'no stack keeps the base range');
  plain.update(1 / 60, {});
  assert.equal(plain.enemies[0].hp, 99, 'far enemy out of reach without Sunring');
  const stacked = setup(1);
  assert.equal(stacked.derivedStats().ringRange, RING_RANGE + RING_RANGE_PER_STACK, 'one stack extends the range');
  stacked.update(1 / 60, {});
  assert.equal(stacked.enemies[0].hp, 99 - RING_DAMAGE, 'extended band enemy hit with one Sunring stack');
  assert.equal(stacked.enemies[1].hp, 99 - RING_DAMAGE, 'inner band enemy still hit');
});

test('Ember Cross hits enemies on both arms in both directions, sparing off-arm and out-of-range enemies', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const east = mk(150, 0), north = mk(0, -150), west = mk(-150, 0), diag = mk(150, 150), far = mk(CROSS_RANGE + 40, 0);
  g.enemies.push(east, north, west, diag, far);
  g.update(1 / 60, {});
  assert.equal(g.player.crossCd, CROSS_COOLDOWN, 'cross sets its cooldown');
  assert.ok(g.player.charge <= 100 - CROSS_COST, 'cross spends CROSS_COST');
  assert.equal(g.crossFlash, CROSS_FLASH_DURATION, 'cross sets its flash');
  assert.equal(east.hp, 99 - CROSS_DAMAGE, 'east arm enemy hit');
  assert.equal(north.hp, 99 - CROSS_DAMAGE, 'perpendicular arm enemy hit');
  assert.equal(west.hp, 99 - CROSS_DAMAGE, 'west arm enemy hit');
  assert.ok(north.y < g.player.y - 150, 'perpendicular enemy knocked away from the player');
  assert.equal(diag.hp, 99, 'diagonal enemy off both arms is spared');
  assert.equal(far.hp, 99, 'enemy beyond CROSS_RANGE untouched');
  const crossEv = g.drainEvents().find((ev) => ev.type === 'cross');
  assert.equal(crossEv?.hit, 3, 'cross reports all three arm hits');
});

test('Ember Cross waits while the pulse is ready, on cooldown, below CROSS_COST, or fewer than CROSS_MIN touch an arm', () => {
  const mk = (g, dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.breakerCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 150), mk(g, -150));
  g.update(1 / 60, {});
  assert.equal(g.player.crossCd, 0, 'cross waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.crossCd = 1; g.enemies.push(mk(g, 150), mk(g, -150));
  g.update(1 / 60, {});
  assert.equal(g.player.crossCd, 1 - 1 / 60, 'cross waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = CROSS_COST - 1; g.enemies.push(mk(g, 150), mk(g, -150));
  g.update(1 / 60, {});
  assert.equal(g.player.crossCd, 0, 'cross waits below CROSS_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 150)); // one on an arm, below CROSS_MIN
  g.update(1 / 60, {});
  assert.equal(g.player.crossCd, 0, 'cross waits when fewer than CROSS_MIN enemies touch an arm');
  assert.equal(g.enemies[0].hp, 99, 'lone arm enemy untouched');
});

test('Suncross: each stack widens the Ember Cross arms', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.arcCd = 99;
    if (stacks > 0) g.boonCounts['suncross'] = stacks;
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // One enemy on the axis, one 2px beyond the base half-width reach.
    g.enemies.push(mk(150, 0), mk(150, CROSS_HALF_WIDTH + 13 + 2));
    return g;
  };
  const plain = setup(0);
  assert.equal(plain.derivedStats().crossHalfWidth, CROSS_HALF_WIDTH, 'no stack keeps the base half-width');
  plain.update(1 / 60, {});
  assert.equal(plain.enemies[1].hp, 99, 'off-arm enemy out of reach without Suncross');
  const stacked = setup(1);
  assert.equal(stacked.derivedStats().crossHalfWidth, CROSS_HALF_WIDTH + CROSS_HALF_WIDTH_PER_STACK, 'one stack widens the arms');
  stacked.update(1 / 60, {});
  assert.equal(stacked.enemies[0].hp, 99 - CROSS_DAMAGE, 'axis enemy still hit');
  assert.equal(stacked.enemies[1].hp, 99 - CROSS_DAMAGE, 'widened arm reaches the off-arm enemy');
});

test('Backdraft hits rear-cone enemies beyond the pulse, sparing front, wide, close and far enemies', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99;
  // lastDx/lastDy default to east, so the rear cone faces west.
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const west = mk(-150, 0), rearSide = mk(-140, -50), east = mk(150, 0), wide = mk(-100, -100), close = mk(-100, 0), far = mk(-(BACKDRAFT_RANGE + 40), 0);
  g.enemies.push(west, rearSide, east, wide, close, far);
  g.update(1 / 60, {});
  assert.equal(g.player.backdraftCd, BACKDRAFT_COOLDOWN, 'backdraft sets its cooldown');
  assert.ok(g.player.charge <= 100 - BACKDRAFT_COST, 'backdraft spends BACKDRAFT_COST');
  assert.equal(g.backdraftFlash, BACKDRAFT_FLASH_DURATION, 'backdraft sets its flash');
  assert.equal(west.hp, 99 - BACKDRAFT_DAMAGE, 'rear-axis enemy hit');
  assert.ok(west.x < g.player.x - 150, 'rear enemy knocked away from the player');
  assert.equal(rearSide.hp, 99 - BACKDRAFT_DAMAGE, 'in-cone off-axis enemy hit');
  assert.equal(east.hp, 99, 'front enemy spared');
  assert.equal(wide.hp, 99, 'enemy outside the cone angle spared');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius spared');
  assert.equal(far.hp, 99, 'enemy beyond BACKDRAFT_RANGE untouched');
  const backdraftEv = g.drainEvents().find((ev) => ev.type === 'backdraft');
  assert.equal(backdraftEv?.hit, 2, 'backdraft reports both cone hits');
});

test('Backdraft waits while the pulse is ready, on cooldown, below BACKDRAFT_COST, or fewer than BACKDRAFT_MIN crowd the cone', () => {
  const mk = (g, dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.sparkCd = 99; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.breakerCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, -150), mk(g, -160));
  g.update(1 / 60, {});
  assert.equal(g.player.backdraftCd, 0, 'backdraft waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.backdraftCd = 1; g.enemies.push(mk(g, -150), mk(g, -160));
  g.update(1 / 60, {});
  assert.equal(g.player.backdraftCd, 1 - 1 / 60, 'backdraft waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = BACKDRAFT_COST - 1; g.enemies.push(mk(g, -150), mk(g, -160));
  g.update(1 / 60, {});
  assert.equal(g.player.backdraftCd, 0, 'backdraft waits below BACKDRAFT_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, -150)); // one in the cone, below BACKDRAFT_MIN
  g.update(1 / 60, {});
  assert.equal(g.player.backdraftCd, 0, 'backdraft waits when fewer than BACKDRAFT_MIN crowd the cone');
  assert.equal(g.enemies[0].hp, 99, 'lone cone enemy untouched');
});

test('Sunbackdraft: each stack widens the Backdraft rear cone', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99;
    if (stacks > 0) g.boonCounts['sunbackdraft'] = stacks;
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // One enemy on the rear axis, one just outside the base cone (0.65 rad off axis).
    const d = 150, a = 0.65;
    g.enemies.push(mk(-d, 0), mk(-d * Math.cos(a), -d * Math.sin(a)));
    return g;
  };
  const plain = setup(0);
  assert.equal(plain.derivedStats().backdraftHalfAngle, BACKDRAFT_HALF_ANGLE, 'no stack keeps the base half-angle');
  plain.update(1 / 60, {});
  assert.equal(plain.enemies[1].hp, 99, 'wide rear enemy outside the base cone');
  const stacked = setup(1);
  assert.equal(stacked.derivedStats().backdraftHalfAngle, BACKDRAFT_HALF_ANGLE + BACKDRAFT_HALF_ANGLE_PER_STACK, 'one stack widens the cone');
  stacked.update(1 / 60, {});
  assert.equal(stacked.enemies[0].hp, 99 - BACKDRAFT_DAMAGE, 'rear-axis enemy still hit');
  assert.equal(stacked.enemies[1].hp, 99 - BACKDRAFT_DAMAGE, 'widened cone reaches the wide rear enemy');
});

test('Ember Flank hits side-cone enemies beyond the pulse, sparing front, rear, wide, close and far enemies', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99;
  // lastDx/lastDy default to east, so the flank cones face north and south.
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const north = mk(0, -150), south = mk(0, 150), east = mk(150, 0), west = mk(-150, 0), wide = mk(110, 110), close = mk(0, -100), far = mk(0, -(FLANK_RANGE + 40));
  g.enemies.push(north, south, east, west, wide, close, far);
  g.update(1 / 60, {});
  assert.equal(g.player.flankCd, FLANK_COOLDOWN, 'flank sets its cooldown');
  assert.ok(g.player.charge <= 100 - FLANK_COST, 'flank spends FLANK_COST');
  assert.equal(g.flankFlash, FLANK_FLASH_DURATION, 'flank sets its flash');
  assert.equal(north.hp, 99 - FLANK_DAMAGE, 'north side-cone enemy hit');
  assert.ok(north.y < g.player.y - 150, 'side enemy knocked away from the player');
  assert.equal(south.hp, 99 - FLANK_DAMAGE, 'south side-cone enemy hit');
  assert.equal(east.hp, 99, 'front enemy spared');
  assert.equal(west.hp, 99, 'rear enemy spared');
  assert.equal(wide.hp, 99, 'enemy outside the cone angle spared');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius spared');
  assert.equal(far.hp, 99, 'enemy beyond FLANK_RANGE untouched');
  const flankEv = g.drainEvents().find((ev) => ev.type === 'flank');
  assert.equal(flankEv?.hit, 2, 'flank reports both side-cone hits');
});

test('Ember Flank waits while the pulse is ready, on cooldown, below FLANK_COST, or fewer than FLANK_MIN crowd the side cones', () => {
  const mk = (g, dy) => ({ type: 'shade', x: g.player.x, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.sparkCd = 99; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.breakerCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, -150), mk(g, 150));
  g.update(1 / 60, {});
  assert.equal(g.player.flankCd, 0, 'flank waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.flankCd = 1; g.enemies.push(mk(g, -150), mk(g, 150));
  g.update(1 / 60, {});
  assert.equal(g.player.flankCd, 1 - 1 / 60, 'flank waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = FLANK_COST - 1; g.enemies.push(mk(g, -150), mk(g, 150));
  g.update(1 / 60, {});
  assert.equal(g.player.flankCd, 0, 'flank waits below FLANK_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, -150)); // one side-cone enemy, below FLANK_MIN
  g.update(1 / 60, {});
  assert.equal(g.player.flankCd, 0, 'flank waits when fewer than FLANK_MIN crowd the side cones');
  assert.equal(g.enemies[0].hp, 99, 'lone side-cone enemy untouched');
});

test('Sunflank: each stack widens the Ember Flank side cones', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99;
    if (stacks > 0) g.boonCounts['sunflank'] = stacks;
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // One enemy on the north side axis, one just outside the base cone (0.65 rad off axis).
    const d = 150, a = 0.65;
    g.enemies.push(mk(0, -d), mk(d * Math.sin(a), -d * Math.cos(a)));
    return g;
  };
  const plain = setup(0);
  assert.equal(plain.derivedStats().flankHalfAngle, FLANK_HALF_ANGLE, 'no stack keeps the base half-angle');
  plain.update(1 / 60, {});
  assert.equal(plain.enemies[1].hp, 99, 'wide side enemy outside the base cone');
  const stacked = setup(1);
  assert.equal(stacked.derivedStats().flankHalfAngle, FLANK_HALF_ANGLE + FLANK_HALF_ANGLE_PER_STACK, 'one stack widens the cones');
  stacked.update(1 / 60, {});
  assert.equal(stacked.enemies[0].hp, 99 - FLANK_DAMAGE, 'side-axis enemy still hit');
  assert.equal(stacked.enemies[1].hp, 99 - FLANK_DAMAGE, 'widened cone reaches the wide side enemy');
});

test('Ember Arc hits front-arc enemies beyond the pulse, sparing wide, close, rear and far enemies', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99;
  // lastDx/lastDy default to east, so the arc faces east.
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const front = mk(170, 0), frontWide = mk(120, 90), wide = mk(90, 140), close = mk(100, 0), rear = mk(-170, 0), far = mk(ARC_RANGE + 40, 0);
  g.enemies.push(front, frontWide, wide, close, rear, far);
  g.update(1 / 60, {});
  assert.equal(g.player.arcCd, ARC_COOLDOWN, 'arc sets its cooldown');
  assert.ok(g.player.charge <= 100 - ARC_COST, 'arc spends ARC_COST');
  assert.equal(g.arcFlash, ARC_FLASH_DURATION, 'arc sets its flash');
  assert.equal(front.hp, 99 - ARC_DAMAGE, 'front-arc enemy hit');
  assert.ok(front.x > g.player.x + 170, 'front enemy knocked away from the player');
  assert.equal(frontWide.hp, 99 - ARC_DAMAGE, 'enemy inside the arc angle hit');
  assert.equal(wide.hp, 99, 'enemy outside the arc angle spared');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius spared');
  assert.equal(rear.hp, 99, 'rear enemy spared');
  assert.equal(far.hp, 99, 'enemy beyond ARC_RANGE untouched');
  const arcEv = g.drainEvents().find((ev) => ev.type === 'arc');
  assert.equal(arcEv?.hit, 2, 'arc reports both front-arc hits');
});

test('Ember Arc waits while the pulse is ready, on cooldown, below ARC_COST, or fewer than ARC_MIN crowd the arc', () => {
  const mk = (g, dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.sparkCd = 99; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.breakerCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 170), mk(g, 190));
  g.update(1 / 60, {});
  assert.equal(g.player.arcCd, 0, 'arc waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.arcCd = 1; g.enemies.push(mk(g, 170), mk(g, 190));
  g.update(1 / 60, {});
  assert.equal(g.player.arcCd, 1 - 1 / 60, 'arc waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = ARC_COST - 1; g.enemies.push(mk(g, 170), mk(g, 190));
  g.update(1 / 60, {});
  assert.equal(g.player.arcCd, 0, 'arc waits below ARC_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 170)); // one arc enemy, below ARC_MIN
  g.update(1 / 60, {});
  assert.equal(g.player.arcCd, 0, 'arc waits when fewer than ARC_MIN crowd the arc');
  assert.equal(g.enemies[0].hp, 99, 'lone arc enemy untouched');
});

test('Sunarc: each stack widens the Ember Arc front sector', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99;
    if (stacks > 0) g.boonCounts['sunarc'] = stacks;
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Two enemies on the east axis (ARC_MIN), one just outside the base arc (0.91 rad off axis).
    const d = 170, a = 0.91;
    g.enemies.push(mk(d, 0), mk(190, 0), mk(d * Math.cos(a), d * Math.sin(a)));
    return g;
  };
  const plain = setup(0);
  assert.equal(plain.derivedStats().arcHalfAngle, ARC_HALF_ANGLE, 'no stack keeps the base half-angle');
  plain.update(1 / 60, {});
  assert.equal(plain.enemies[0].hp, 99 - ARC_DAMAGE, 'axis enemy still hit');
  assert.equal(plain.enemies[2].hp, 99, 'wide front enemy outside the base arc');
  const stacked = setup(1);
  assert.equal(stacked.derivedStats().arcHalfAngle, ARC_HALF_ANGLE + ARC_HALF_ANGLE_PER_STACK, 'one stack widens the arc');
  stacked.update(1 / 60, {});
  assert.equal(stacked.enemies[2].hp, 99 - ARC_DAMAGE, 'widened arc reaches the wide front enemy');
});

test('Ember X hits diagonal-arm enemies beyond the pulse, sparing axis, close and far enemies', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99;
  // lastDx/lastDy default to east, so the diagonals run NE/SE/SW/NW.
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const d = 120; // distance along a diagonal (point (d,d) is ~169.7 away)
  const se = mk(d, d), ne = mk(d, -d), axis = mk(170, 0), close = mk(70, 70), far = mk(d * 2, d * 2);
  g.enemies.push(se, ne, axis, close, far);
  g.update(1 / 60, {});
  assert.equal(g.player.xCd, X_COOLDOWN, 'x sets its cooldown');
  assert.ok(g.player.charge <= 100 - X_COST, 'x spends X_COST');
  assert.equal(g.xFlash, X_FLASH_DURATION, 'x sets its flash');
  assert.equal(se.hp, 99 - X_DAMAGE, 'south-east diagonal enemy hit');
  assert.equal(ne.hp, 99 - X_DAMAGE, 'north-east diagonal enemy hit');
  assert.equal(axis.hp, 99, 'enemy on the movement axis (Cross arm) spared');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius spared');
  assert.equal(far.hp, 99, 'enemy beyond X_RANGE untouched');
  const xEv = g.drainEvents().find((ev) => ev.type === 'emberx');
  assert.equal(xEv?.hit, 2, 'emberx reports both diagonal hits');
});

test('Ember X waits while the pulse is ready, on cooldown, below X_COST, or fewer than X_MIN touch an arm', () => {
  const mk = (g, dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.breakerCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 120, 120), mk(g, 120, -120));
  g.update(1 / 60, {});
  assert.equal(g.player.xCd, 0, 'x waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.xCd = 1; g.enemies.push(mk(g, 120, 120), mk(g, 120, -120));
  g.update(1 / 60, {});
  assert.equal(g.player.xCd, 1 - 1 / 60, 'x waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = X_COST - 1; g.enemies.push(mk(g, 120, 120), mk(g, 120, -120));
  g.update(1 / 60, {});
  assert.equal(g.player.xCd, 0, 'x waits below X_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 120, 120)); // one arm enemy, below X_MIN
  g.update(1 / 60, {});
  assert.equal(g.player.xCd, 0, 'x waits when fewer than X_MIN touch an arm');
  assert.equal(g.enemies[0].hp, 99, 'lone diagonal enemy untouched');
});

test('Sunx: each stack widens the Ember X diagonal arms', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99;
    if (stacks > 0) g.boonCounts['sunx'] = stacks;
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // One enemy on the SE diagonal (140 along (1,1)/√2), one 31px off it
    // along the NE diagonal: 31 > 16+13 (base, spared) but < 20+13 (stacked).
    const onArm = mk(170 / Math.SQRT2, 170 / Math.SQRT2);
    const onArmNe = mk(170 / Math.SQRT2, -170 / Math.SQRT2);
    const offArm = mk((170 + 31) / Math.SQRT2, (170 - 31) / Math.SQRT2);
    g.enemies.push(onArm, onArmNe, offArm);
    return { g, onArm, offArm };
  };
  let { g, onArm, offArm } = setup(0);
  assert.equal(g.derivedStats().xHalfWidth, X_HALF_WIDTH, 'no stack keeps the base half-width');
  g.update(1 / 60, {});
  assert.equal(onArm.hp, 99 - X_DAMAGE, 'on-arm enemy still hit');
  assert.equal(offArm.hp, 99, 'off-arm enemy outside the base half-width');
  ({ g, onArm, offArm } = setup(1));
  assert.equal(g.derivedStats().xHalfWidth, X_HALF_WIDTH + X_HALF_WIDTH_PER_STACK, 'one stack widens the arms');
  g.update(1 / 60, {});
  assert.equal(offArm.hp, 99 - X_DAMAGE, 'widened arm reaches the off-arm enemy');
});

test('Ember Envelop hits the whole band when all four quadrants are occupied, sparing close and far enemies', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99;
  // lastDx/lastDy default to east: quadrants are NE/SE/SW/NW of the axis.
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const ne = mk(150, 100), se = mk(150, -100), sw = mk(-150, -100), nw = mk(-150, 100);
  const close = mk(60, 60), far = mk(300, 0), axis = mk(190, 0);
  g.enemies.push(ne, se, sw, nw, close, far, axis);
  g.update(1 / 60, {});
  assert.equal(g.player.envelopCd, ENVELOP_COOLDOWN, 'envelop sets its cooldown');
  assert.ok(g.player.charge <= 100 - ENVELOP_COST, 'envelop spends ENVELOP_COST');
  assert.equal(g.envelopFlash, ENVELOP_FLASH_DURATION, 'envelop sets its flash');
  assert.equal(ne.hp, 99 - ENVELOP_DAMAGE, 'north-east quadrant enemy hit');
  assert.equal(se.hp, 99 - ENVELOP_DAMAGE, 'south-east quadrant enemy hit');
  assert.equal(sw.hp, 99 - ENVELOP_DAMAGE, 'south-west quadrant enemy hit');
  assert.equal(nw.hp, 99 - ENVELOP_DAMAGE, 'north-west quadrant enemy hit');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius spared');
  assert.equal(far.hp, 99, 'enemy beyond ENVELOP_RANGE untouched');
  assert.equal(axis.hp, 99 - ENVELOP_DAMAGE, 'on-axis band enemy hit once all quadrants are occupied');
  const ev = g.drainEvents().find((e) => e.type === 'envelop');
  assert.equal(ev?.hit, 5, 'envelop reports every band hit');
});

test('Ember Envelop waits while the pulse is ready, on cooldown, below ENVELOP_COST, or a quadrant is empty', () => {
  const mk = (g, dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.breakerCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.crescentCd = 99; g.player.diagonalCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99; g.player.octringCd = 99; // Q45: octring widened to 240
    return g; };
  const allFour = (g) => [mk(g, 150, 100), mk(g, 150, -100), mk(g, -150, -100), mk(g, -150, 100)];
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(...allFour(g));
  g.update(1 / 60, {});
  assert.equal(g.player.envelopCd, 0, 'envelop waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.envelopCd = 1; g.enemies.push(...allFour(g));
  g.update(1 / 60, {});
  assert.equal(g.player.envelopCd, 1 - 1 / 60, 'envelop waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = ENVELOP_COST - 1; g.enemies.push(...allFour(g));
  g.update(1 / 60, {});
  assert.equal(g.player.envelopCd, 0, 'envelop waits below ENVELOP_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 150, 100), mk(g, 150, -100), mk(g, -150, -100)); // NW quadrant empty
  g.update(1 / 60, {});
  assert.equal(g.player.envelopCd, 0, 'envelop waits when a quadrant is empty');
  assert.equal(g.enemies[0].hp, 99, 'band enemy untouched when a quadrant is empty');
});

test('Sunenvelop: each stack extends the Ember Envelop band range', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99;
    if (stacks > 0) g.boonCounts['sunenvelop'] = stacks;
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Four quadrant enemies at ~180px occupy all quadrants; the on-axis
    // enemy at 225px is beyond ENVELOP_RANGE + 13 (base, spared) but
    // within ENVELOP_RANGE + ENVELOP_RANGE_PER_STACK + 13 (stacked).
    const far = mk(225, 0);
    g.enemies.push(mk(150, 100), mk(150, -100), mk(-150, -100), mk(-150, 100), far);
    return { g, far };
  };
  let { g, far } = setup(0);
  assert.equal(g.derivedStats().envelopRange, ENVELOP_RANGE, 'no stack keeps the base range');
  g.update(1 / 60, {});
  assert.equal(far.hp, 99, 'on-axis enemy beyond the base range spared');
  ({ g, far } = setup(1));
  assert.equal(g.derivedStats().envelopRange, ENVELOP_RANGE + ENVELOP_RANGE_PER_STACK, 'one stack extends the range');
  g.update(1 / 60, {});
  assert.equal(far.hp, 99 - ENVELOP_DAMAGE, 'extended range reaches the on-axis enemy');
});

test('Lantern Breaker strikes the toughest in-band enemy, sparing close, far and weak enemies', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99;
  const mk = (dx, hp) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp, maxHp: hp, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const nearWeak = mk(160, 5), tough = mk(190, 99), far = mk(300, 99), weak = mk(180, BREAKER_MIN_HP - 1), close = mk(60, 99);
  const toughX = tough.x; // knockback moves the target after the strike
  g.enemies.push(nearWeak, tough, far, weak, close);
  g.update(1 / 60, {});
  assert.equal(g.player.breakerCd, BREAKER_COOLDOWN, 'breaker sets its cooldown');
  assert.ok(g.player.charge <= 100 - BREAKER_COST, 'breaker spends BREAKER_COST');
  assert.equal(g.breakerFlash, BREAKER_FLASH_DURATION, 'breaker sets its flash');
  assert.equal(g.breakerX, toughX, 'breaker records the struck target');
  assert.equal(tough.hp, 99 - BREAKER_DAMAGE, 'highest-HP in-band enemy takes BREAKER_DAMAGE');
  assert.equal(nearWeak.hp, 5, 'weaker in-band enemy untouched');
  assert.equal(far.hp, 99, 'enemy beyond BREAKER_RANGE untouched');
  assert.equal(weak.hp, BREAKER_MIN_HP - 1, 'enemy below BREAKER_MIN_HP untouched');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius untouched');
  const ev = g.drainEvents().find((e) => e.type === 'breaker');
  assert.equal(ev?.hit, 1, 'breaker reports one hit');
});

test('Lantern Breaker waits while the pulse is ready, on cooldown, below BREAKER_COST, or no tough enemy is in the band', () => {
  const mk = (g, dx, hp) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp, maxHp: hp, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 180, 99));
  g.update(1 / 60, {});
  assert.equal(g.player.breakerCd, 0, 'breaker waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.breakerCd = 1; g.enemies.push(mk(g, 180, 99));
  g.update(1 / 60, {});
  assert.equal(g.player.breakerCd, 1 - 1 / 60, 'breaker waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = BREAKER_COST - 1; g.enemies.push(mk(g, 180, 99));
  g.update(1 / 60, {});
  assert.equal(g.player.breakerCd, 0, 'breaker waits below BREAKER_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 180, BREAKER_MIN_HP - 1));
  g.update(1 / 60, {});
  assert.equal(g.player.breakerCd, 0, 'breaker waits when no enemy reaches BREAKER_MIN_HP');
});

test('Sunbreaker: each stack adds damage to the Lantern Breaker strike', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99;
    if (stacks > 0) g.boonCounts['sunbreaker'] = stacks;
    const tough = { type: 'shade', x: g.player.x + 180, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies.push(tough);
    return { g, tough };
  };
  let { g, tough } = setup(0);
  assert.equal(g.derivedStats().breakerDamage, BREAKER_DAMAGE, 'no stack keeps the base damage');
  g.update(1 / 60, {});
  assert.equal(tough.hp, 99 - BREAKER_DAMAGE, 'base strike deals BREAKER_DAMAGE');
  ({ g, tough } = setup(1));
  assert.equal(g.derivedStats().breakerDamage, BREAKER_DAMAGE + BREAKER_DAMAGE_PER_STACK, 'one stack adds damage');
  g.update(1 / 60, {});
  assert.equal(tough.hp, 99 - (BREAKER_DAMAGE + BREAKER_DAMAGE_PER_STACK), 'stacked strike deals more damage');
  ({ g, tough } = setup(2));
  g.update(1 / 60, {});
  assert.equal(tough.hp, 99 - (BREAKER_DAMAGE + 2 * BREAKER_DAMAGE_PER_STACK), 'damage scales per stack');
});

test('Ember Farfall splashes the farthest crowded cluster, sparing near, close and out-of-range enemies', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99;
  const mk = (dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const nearA = mk(160), nearB = mk(170), farA = mk(240), farB = mk(250), out = mk(330), close = mk(60);
  const farBX = farB.x; // knockback moves the centre after the splash
  g.enemies.push(nearA, nearB, farA, farB, out, close);
  g.update(1 / 60, {});
  assert.equal(g.player.farfallCd, FARFALL_COOLDOWN, 'farfall sets its cooldown');
  assert.ok(g.player.charge <= 100 - FARFALL_COST, 'farfall spends FARFALL_COST');
  assert.equal(g.farfallFlash, FARFALL_FLASH_DURATION, 'farfall sets its flash');
  assert.equal(g.farfallX, farBX, 'farfall centres on the farthest enemy');
  assert.equal(farA.hp, 99 - FARFALL_DAMAGE, 'enemy within splash of the farthest centre takes damage');
  assert.equal(farB.hp, 99 - FARFALL_DAMAGE, 'farthest centre takes damage');
  assert.equal(nearA.hp, 99, 'nearest cluster untouched (that is Sunfall)');
  assert.equal(nearB.hp, 99, 'nearest cluster untouched (that is Sunfall)');
  assert.equal(out.hp, 99, 'enemy beyond FARFALL_RANGE untouched');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius untouched');
  const ev = g.drainEvents().find((e) => e.type === 'farfall');
  assert.equal(ev?.hit, 2, 'farfall reports two hits');
});

test('Ember Farfall waits while the pulse is ready, on cooldown, below FARFALL_COST, or no far cluster is crowded', () => {
  const mk = (g, dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 240), mk(g, 250));
  g.update(1 / 60, {});
  assert.equal(g.player.farfallCd, 0, 'farfall waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.farfallCd = 1; g.enemies.push(mk(g, 240), mk(g, 250));
  g.update(1 / 60, {});
  assert.equal(g.player.farfallCd, 1 - 1 / 60, 'farfall waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = FARFALL_COST - 1; g.enemies.push(mk(g, 240), mk(g, 250));
  g.update(1 / 60, {});
  assert.equal(g.player.farfallCd, 0, 'farfall waits below FARFALL_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 250));
  g.update(1 / 60, {});
  assert.equal(g.player.farfallCd, 0, 'farfall waits when the farthest enemy has no crowd');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 290), mk(g, 300));
  g.update(1 / 60, {});
  assert.equal(g.player.farfallCd, 0, 'farfall waits when the cluster is beyond FARFALL_RANGE');
});

test('Sunfarfall: each stack widens the Ember Farfall splash', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.reprisalCd = 99;
    if (stacks > 0) g.boonCounts['sunfarfall'] = stacks;
    const mk = (dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // 85px from the centre: beyond base splash + radius (65 + 13 = 78),
    // inside the widened splash (80 + 13 = 93).
    const centre = mk(240), side = mk(325);
    g.enemies.push(centre, side);
    return { g, centre, side };
  };
  let { g, centre, side } = setup(0);
  assert.equal(g.derivedStats().farfallRadius, FARFALL_RADIUS, 'no stack: base splash');
  g.update(1 / 60, {});
  assert.equal(g.player.farfallCd, 0, 'farfall waits when the pair is outside the base splash');
  assert.equal(side.hp, 99, 'outside-splash enemy untouched without Sunfarfall');
  ({ g, centre, side } = setup(1));
  assert.equal(g.derivedStats().farfallRadius, FARFALL_RADIUS + FARFALL_RADIUS_PER_STACK, 'one stack widens the splash');
  g.update(1 / 60, {});
  assert.equal(centre.hp, 99 - FARFALL_DAMAGE, 'centre takes FARFALL_DAMAGE with Sunfarfall');
  assert.equal(side.hp, 99 - FARFALL_DAMAGE, 'enemy inside the widened splash takes FARFALL_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'farfall' && ev.hit === 2), 'farfall emits hit 2 with Sunfarfall');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().farfallRadius, FARFALL_RADIUS + 2 * FARFALL_RADIUS_PER_STACK, 'splash scales per stack');
});

test('Ember Scour damages every wounded enemy beyond the pulse radius, sparing healthy, close and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, hp) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const a = mk(160, 2), b = mk(190, 1), healthy = mk(170, 99), close = mk(60, 1), out = mk(260, 1);
  g.enemies.push(a, b, healthy, close, out);
  g.update(1 / 60, {});
  assert.equal(g.player.scourCd, SCOUR_COOLDOWN, 'scour sets its cooldown');
  assert.ok(g.player.charge <= 100 - SCOUR_COST, 'scour spends SCOUR_COST');
  assert.equal(g.scourFlash, SCOUR_FLASH_DURATION, 'scour sets its flash');
  assert.equal(a.hp, 2 - SCOUR_DAMAGE, 'wounded enemy in band takes SCOUR_DAMAGE');
  assert.equal(b.hp, 1 - SCOUR_DAMAGE, 'weaker wounded enemy in band takes SCOUR_DAMAGE');
  assert.equal(healthy.hp, 99, 'healthy enemy above SCOUR_MAX_HP untouched');
  assert.equal(close.hp, 1, 'wounded enemy inside the pulse radius untouched');
  assert.equal(out.hp, 1, 'wounded enemy beyond SCOUR_RANGE untouched');
  const ev = g.drainEvents().find((e) => e.type === 'scour');
  assert.equal(ev?.hit, 2, 'scour reports two hits');
});

test('Ember Scour waits while the pulse is ready, on cooldown, below SCOUR_COST, or fewer than SCOUR_MIN enemies are wounded', () => {
  const mk = (g, dx, hp) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 160, 2), mk(g, 190, 1));
  g.update(1 / 60, {});
  assert.equal(g.player.scourCd, 0, 'scour waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.scourCd = 1; g.enemies.push(mk(g, 160, 2), mk(g, 190, 1));
  g.update(1 / 60, {});
  assert.equal(g.player.scourCd, 1 - 1 / 60, 'scour waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = SCOUR_COST - 1; g.enemies.push(mk(g, 160, 2), mk(g, 190, 1));
  g.update(1 / 60, {});
  assert.equal(g.player.scourCd, 0, 'scour waits below SCOUR_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 160, 2), mk(g, 190, 99));
  g.update(1 / 60, {});
  assert.equal(g.player.scourCd, 0, 'scour waits with only one wounded enemy');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 260, 2), mk(g, 280, 1));
  g.update(1 / 60, {});
  assert.equal(g.player.scourCd, 0, 'scour waits when the wounded enemies are beyond SCOUR_RANGE');
});

test('Sunscour: each stack extends the Ember Scour range', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.reprisalCd = 99; g.player.octagonCd = 99;; g.player.polygonRingCd = 99; // Q45: widened family annuli reach 235px
    if (stacks > 0) g.boonCounts['sunscour'] = stacks;
    const mk = (dx, hp) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // 235px: beyond base range + radius (220 + 13 = 233), inside one stack (240 + 13 = 253).
    const inner = mk(200, 2), outer = mk(235, 1);
    g.enemies.push(inner, outer);
    return { g, inner, outer };
  };
  let { g, inner, outer } = setup(0);
  assert.equal(g.derivedStats().scourRange, SCOUR_RANGE, 'no stack: base range');
  g.update(1 / 60, {});
  assert.equal(g.player.scourCd, 0, 'scour waits with only one wounded enemy in base range');
  assert.equal(outer.hp, 1, 'wounded enemy beyond SCOUR_RANGE untouched without Sunscour');
  ({ g, inner, outer } = setup(1));
  assert.equal(g.derivedStats().scourRange, SCOUR_RANGE + SCOUR_RANGE_PER_STACK, 'one stack extends the range');
  g.update(1 / 60, {});
  assert.equal(inner.hp, 2 - SCOUR_DAMAGE, 'in-band wounded enemy takes SCOUR_DAMAGE with Sunscour');
  assert.equal(outer.hp, 1 - SCOUR_DAMAGE, 'enemy inside the extended range takes SCOUR_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'scour' && ev.hit === 2), 'scour emits hit 2 with Sunscour');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().scourRange, SCOUR_RANGE + 2 * SCOUR_RANGE_PER_STACK, 'range scales per stack');
});

test('Ember Tail hits enemies in the rear corridor beyond the pulse radius, sparing front, close, off-axis and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const a = mk(-160, 0), b = mk(-190, 5), front = mk(170, 0), close = mk(-60, 0), offAxis = mk(-170, 40), out = mk(-260, 0);
  g.enemies.push(a, b, front, close, offAxis, out);
  g.update(1 / 60, {});
  assert.equal(g.player.tailCd, TAIL_COOLDOWN, 'tail sets its cooldown');
  assert.ok(g.player.charge <= 100 - TAIL_COST, 'tail spends TAIL_COST');
  assert.equal(g.tailFlash, TAIL_FLASH_DURATION, 'tail sets its flash');
  assert.equal(a.hp, 99 - TAIL_DAMAGE, 'rear-corridor enemy takes TAIL_DAMAGE');
  assert.equal(b.hp, 99 - TAIL_DAMAGE, 'second rear-corridor enemy takes TAIL_DAMAGE');
  assert.equal(front.hp, 99, 'front enemy untouched');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius untouched');
  assert.equal(offAxis.hp, 99, 'enemy off the rear axis untouched');
  assert.equal(out.hp, 99, 'enemy beyond TAIL_RANGE untouched');
  const ev = g.drainEvents().find((e) => e.type === 'tail');
  assert.equal(ev?.hit, 2, 'tail reports two hits');
});

test('Ember Tail waits while the pulse is ready, on cooldown, below TAIL_COST, or fewer than TAIL_MIN enemies touch the rear corridor', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, -160), mk(g, -190));
  g.update(1 / 60, {});
  assert.equal(g.player.tailCd, 0, 'tail waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.tailCd = 1; g.enemies.push(mk(g, -160), mk(g, -190));
  g.update(1 / 60, {});
  assert.equal(g.player.tailCd, 1 - 1 / 60, 'tail waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = TAIL_COST - 1; g.enemies.push(mk(g, -160), mk(g, -190));
  g.update(1 / 60, {});
  assert.equal(g.player.tailCd, 0, 'tail waits below TAIL_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, -160));
  g.update(1 / 60, {});
  assert.equal(g.player.tailCd, 0, 'tail waits with only one enemy in the rear corridor');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, -260), mk(g, -280));
  g.update(1 / 60, {});
  assert.equal(g.player.tailCd, 0, 'tail waits when the rear enemies are beyond TAIL_RANGE');
});

test('Suntail: each stack widens the Ember Tail rear corridor', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.rhombusCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99;
    if (stacks > 0) g.boonCounts['suntail'] = stacks;
    const mk = (dy) => ({ type: 'shade', x: g.player.x - 170, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // dy 31: beyond base half-width + radius (16 + 13 = 29), inside one stack (20 + 13 = 33).
    const a = mk(31), b = mk(-31);
    g.enemies.push(a, b);
    return { g, a, b };
  };
  let { g, a, b } = setup(0);
  assert.equal(g.derivedStats().tailHalfWidth, TAIL_HALF_WIDTH, 'no stack: base half-width');
  g.update(1 / 60, {});
  assert.equal(g.player.tailCd, 0, 'tail waits: pair sits off the base corridor');
  assert.equal(a.hp, 99, 'off-corridor enemy untouched without Suntail');
  assert.equal(b.hp, 99, 'off-corridor enemy untouched without Suntail');
  ({ g, a, b } = setup(1));
  assert.equal(g.derivedStats().tailHalfWidth, TAIL_HALF_WIDTH + TAIL_HALF_WIDTH_PER_STACK, 'one stack widens the corridor');
  g.update(1 / 60, {});
  assert.equal(g.player.tailCd, TAIL_COOLDOWN, 'tail fires inside the widened corridor');
  assert.equal(a.hp, 99 - TAIL_DAMAGE, 'enemy inside the widened corridor takes TAIL_DAMAGE');
  assert.equal(b.hp, 99 - TAIL_DAMAGE, 'enemy inside the widened corridor takes TAIL_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'tail' && ev.hit === 2), 'tail emits hit 2 with Suntail');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().tailHalfWidth, TAIL_HALF_WIDTH + 2 * TAIL_HALF_WIDTH_PER_STACK, 'corridor widens per stack');
});

test('Ember Wake hits enemies in the wide rear sector beyond the pulse radius, sparing front, close, off-sector and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const a = mk(-160, 0), b = mk(-140, 90), front = mk(170, 0), close = mk(-60, 0), offSector = mk(-50, 160), out = mk(-260, 0);
  g.enemies.push(a, b, front, close, offSector, out);
  g.update(1 / 60, {});
  assert.equal(g.player.wakeCd, WAKE_COOLDOWN, 'wake sets its cooldown');
  assert.ok(g.player.charge <= 100 - WAKE_COST, 'wake spends WAKE_COST');
  assert.equal(g.wakeFlash, WAKE_FLASH_DURATION, 'wake sets its flash');
  assert.equal(a.hp, 99 - WAKE_DAMAGE, 'rear-sector enemy takes WAKE_DAMAGE');
  assert.equal(b.hp, 99 - WAKE_DAMAGE, 'wide rear-sector enemy takes WAKE_DAMAGE');
  assert.equal(front.hp, 99, 'front enemy untouched');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius untouched');
  assert.equal(offSector.hp, 99, 'enemy outside the rear sector untouched');
  assert.equal(out.hp, 99, 'enemy beyond WAKE_RANGE untouched');
  const ev = g.drainEvents().find((e) => e.type === 'wake');
  assert.equal(ev?.hit, 2, 'wake reports two hits');
});

test('Ember Wake waits while the pulse is ready, on cooldown, below WAKE_COST, or fewer than WAKE_MIN enemies crowd the rear sector', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, -160), mk(g, -190));
  g.update(1 / 60, {});
  assert.equal(g.player.wakeCd, 0, 'wake waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.wakeCd = 1; g.enemies.push(mk(g, -160), mk(g, -190));
  g.update(1 / 60, {});
  assert.equal(g.player.wakeCd, 1 - 1 / 60, 'wake waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = WAKE_COST - 1; g.enemies.push(mk(g, -160), mk(g, -190));
  g.update(1 / 60, {});
  assert.equal(g.player.wakeCd, 0, 'wake waits below WAKE_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, -160));
  g.update(1 / 60, {});
  assert.equal(g.player.wakeCd, 0, 'wake waits with only one enemy in the rear sector');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, -260), mk(g, -280));
  g.update(1 / 60, {});
  assert.equal(g.player.wakeCd, 0, 'wake waits when the rear enemies are beyond WAKE_RANGE');
});

test('Sunwake: each stack widens the Ember Wake rear sector', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.rhombusCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99;
    if (stacks > 0) g.boonCounts['sunwake'] = stacks;
    const mk = (dy) => ({ type: 'shade', x: g.player.x - 49, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // At 1.26 rad off the rear (west) axis: outside the base 1.2 rad
    // half-angle, inside one stack (1.32 rad).
    const a = mk(152), b = mk(-152);
    g.enemies.push(a, b);
    return { g, a, b };
  };
  let { g, a, b } = setup(0);
  assert.equal(g.derivedStats().wakeHalfAngle, WAKE_HALF_ANGLE, 'no stack: base half-angle');
  g.update(1 / 60, {});
  assert.equal(g.player.wakeCd, 0, 'wake waits: pair sits off the base sector');
  assert.equal(a.hp, 99, 'off-sector enemy untouched without Sunwake');
  assert.equal(b.hp, 99, 'off-sector enemy untouched without Sunwake');
  ({ g, a, b } = setup(1));
  assert.equal(g.derivedStats().wakeHalfAngle, WAKE_HALF_ANGLE + WAKE_HALF_ANGLE_PER_STACK, 'one stack widens the sector');
  g.update(1 / 60, {});
  assert.equal(g.player.wakeCd, WAKE_COOLDOWN, 'wake fires inside the widened sector');
  assert.equal(a.hp, 99 - WAKE_DAMAGE, 'enemy inside the widened sector takes WAKE_DAMAGE');
  assert.equal(b.hp, 99 - WAKE_DAMAGE, 'enemy inside the widened sector takes WAKE_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'wake' && ev.hit === 2), 'wake emits hit 2 with Sunwake');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().wakeHalfAngle, WAKE_HALF_ANGLE + 2 * WAKE_HALF_ANGLE_PER_STACK, 'sector widens per stack');
});

test('Ember Pincer hits enemies in both front and rear cones beyond the pulse radius, sparing side, close and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // One ahead and one behind: neither single cone holds PINCER_MIN.
  const front = mk(160, 0), rear = mk(-150, 0), side = mk(0, 170), close = mk(60, 0), out = mk(260, 0);
  g.enemies.push(front, rear, side, close, out);
  g.update(1 / 60, {});
  assert.equal(g.player.pincerCd, PINCER_COOLDOWN, 'pincer sets its cooldown');
  assert.ok(g.player.charge <= 100 - PINCER_COST, 'pincer spends PINCER_COST');
  assert.equal(g.pincerFlash, PINCER_FLASH_DURATION, 'pincer sets its flash');
  assert.equal(front.hp, 99 - PINCER_DAMAGE, 'front-cone enemy takes PINCER_DAMAGE');
  assert.equal(rear.hp, 99 - PINCER_DAMAGE, 'rear-cone enemy takes PINCER_DAMAGE');
  assert.equal(side.hp, 99, 'side enemy untouched');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius untouched');
  assert.equal(out.hp, 99, 'enemy beyond PINCER_RANGE untouched');
  const ev = g.drainEvents().find((e) => e.type === 'pincer');
  assert.equal(ev?.hit, 2, 'pincer reports two hits');
});

test('Ember Pincer waits while the pulse is ready, on cooldown, below PINCER_COST, or fewer than PINCER_MIN enemies crowd both cones', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 160), mk(g, -160));
  g.update(1 / 60, {});
  assert.equal(g.player.pincerCd, 0, 'pincer waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.pincerCd = 1; g.enemies.push(mk(g, 160), mk(g, -160));
  g.update(1 / 60, {});
  assert.equal(g.player.pincerCd, 1 - 1 / 60, 'pincer waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = PINCER_COST - 1; g.enemies.push(mk(g, 160), mk(g, -160));
  g.update(1 / 60, {});
  assert.equal(g.player.pincerCd, 0, 'pincer waits below PINCER_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 160));
  g.update(1 / 60, {});
  assert.equal(g.player.pincerCd, 0, 'pincer waits with only one enemy in a cone');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 0, 170), mk(g, 0, -170));
  g.update(1 / 60, {});
  assert.equal(g.player.pincerCd, 0, 'pincer waits when the pair is off both cones');
});

test('Sunpincer: each stack widens both Ember Pincer cones', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.diagonalCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99;; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; // Q45: widened family annuli reach the pair
    if (stacks > 0) g.boonCounts['sunpincer'] = stacks;
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // At ~0.564 rad off the forward/rear axes: outside the base 0.5 rad
    // half-angle, inside one stack (0.62 rad).
    const front = mk(139, 88), rear = mk(-139, -88);
    g.enemies.push(front, rear);
    return { g, front, rear };
  };
  let { g, front, rear } = setup(0);
  assert.equal(g.derivedStats().pincerHalfAngle, PINCER_HALF_ANGLE, 'no stack: base half-angle');
  g.update(1 / 60, {});
  assert.equal(g.player.pincerCd, 0, 'pincer waits: pair sits off the base cones');
  assert.equal(front.hp, 99, 'off-cone enemy untouched without Sunpincer');
  assert.equal(rear.hp, 99, 'off-cone enemy untouched without Sunpincer');
  ({ g, front, rear } = setup(1));
  assert.equal(g.derivedStats().pincerHalfAngle, PINCER_HALF_ANGLE + PINCER_HALF_ANGLE_PER_STACK, 'one stack widens both cones');
  g.update(1 / 60, {});
  assert.equal(g.player.pincerCd, PINCER_COOLDOWN, 'pincer fires inside the widened cones');
  assert.equal(front.hp, 99 - PINCER_DAMAGE, 'front enemy inside the widened cone takes PINCER_DAMAGE');
  assert.equal(rear.hp, 99 - PINCER_DAMAGE, 'rear enemy inside the widened cone takes PINCER_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'pincer' && ev.hit === 2), 'pincer emits hit 2 with Sunpincer');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().pincerHalfAngle, PINCER_HALF_ANGLE + 2 * PINCER_HALF_ANGLE_PER_STACK, 'cones widen per stack');
});

test('Ember Diamond hits axis-aligned enemies in its Manhattan band beyond the pulse radius, sparing close, diagonal and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // Axis enemies reach the full range; the diagonal (150,150) is inside
  // the circular range but its Manhattan distance (300) is outside the band.
  const east = mk(190, 0), north = mk(0, -190), diag = mk(150, 150), close = mk(60, 0), out = mk(260, 0);
  g.enemies.push(east, north, diag, close, out);
  g.update(1 / 60, {});
  assert.equal(g.player.diamondCd, DIAMOND_COOLDOWN, 'diamond sets its cooldown');
  assert.equal(g.derivedStats().diamondRange, DIAMOND_RANGE, 'no Sundiamond stack: base band range');
  assert.ok(g.player.charge <= 100 - DIAMOND_COST, 'diamond spends DIAMOND_COST');
  assert.equal(g.diamondFlash, DIAMOND_FLASH_DURATION, 'diamond sets its flash');
  assert.equal(east.hp, 99 - DIAMOND_DAMAGE, 'east enemy takes DIAMOND_DAMAGE');
  assert.equal(north.hp, 99 - DIAMOND_DAMAGE, 'north enemy takes DIAMOND_DAMAGE');
  assert.equal(diag.hp, 99, 'diagonal enemy outside the Manhattan band untouched');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius untouched');
  assert.equal(out.hp, 99, 'enemy beyond DIAMOND_RANGE untouched');
  const ev = g.drainEvents().find((e) => e.type === 'diamond');
  assert.equal(ev?.hit, 2, 'diamond reports two hits');
});

test('Ember Diamond waits while the pulse is ready, on cooldown, below DIAMOND_COST, or fewer than DIAMOND_MIN enemies fall inside the band', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 190), mk(g, -190));
  g.update(1 / 60, {});
  assert.equal(g.player.diamondCd, 0, 'diamond waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.diamondCd = 1; g.enemies.push(mk(g, 190), mk(g, -190));
  g.update(1 / 60, {});
  assert.equal(g.player.diamondCd, 1 - 1 / 60, 'diamond waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = DIAMOND_COST - 1; g.enemies.push(mk(g, 190), mk(g, -190));
  g.update(1 / 60, {});
  assert.equal(g.player.diamondCd, 0, 'diamond waits below DIAMOND_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 190));
  g.update(1 / 60, {});
  assert.equal(g.player.diamondCd, 0, 'diamond waits with only one enemy in the band');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 150, 150), mk(g, -150, -150));
  g.update(1 / 60, {});
  assert.equal(g.player.diamondCd, 0, 'diamond waits when the pair is diagonal-only');
});

test('Ember Square hits diagonal enemies in its Chebyshev band beyond the pulse radius, sparing close and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // Diagonals (150,150) are inside the square (Chebyshev 150) though
  // their Manhattan distance (300) is outside the Diamond band.
  const diag = mk(150, 150), corner = mk(-150, 150), close = mk(100, 0), out = mk(220, 0);
  g.enemies.push(diag, corner, close, out);
  g.update(1 / 60, {});
  assert.equal(g.player.squareCd, SQUARE_COOLDOWN, 'square sets its cooldown');
  assert.equal(g.derivedStats().squareRange, SQUARE_RANGE, 'no Sunsquare stack: base band range');
  assert.ok(g.player.charge <= 100 - SQUARE_COST, 'square spends SQUARE_COST');
  assert.equal(g.squareFlash, SQUARE_FLASH_DURATION, 'square sets its flash');
  assert.equal(diag.hp, 99 - SQUARE_DAMAGE, 'diagonal enemy takes SQUARE_DAMAGE');
  assert.equal(corner.hp, 99 - SQUARE_DAMAGE, 'corner enemy takes SQUARE_DAMAGE');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius untouched');
  assert.equal(out.hp, 99, 'enemy beyond SQUARE_RANGE untouched');
  const ev = g.drainEvents().find((e) => e.type === 'square');
  assert.equal(ev?.hit, 2, 'square reports two hits');
});

test('Ember Square waits while the pulse is ready, on cooldown, below SQUARE_COST, or fewer than SQUARE_MIN enemies fall inside the band', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 150, 150), mk(g, -150, -150));
  g.update(1 / 60, {});
  assert.equal(g.player.squareCd, 0, 'square waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.squareCd = 1; g.enemies.push(mk(g, 150, 150), mk(g, -150, -150));
  g.update(1 / 60, {});
  assert.equal(g.player.squareCd, 1 - 1 / 60, 'square waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = SQUARE_COST - 1; g.enemies.push(mk(g, 150, 150), mk(g, -150, -150));
  g.update(1 / 60, {});
  assert.equal(g.player.squareCd, 0, 'square waits below SQUARE_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 150, 150));
  g.update(1 / 60, {});
  assert.equal(g.player.squareCd, 0, 'square waits with only one enemy in the band');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 220, 0), mk(g, -220, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.squareCd, 0, 'square waits when the pair is beyond SQUARE_RANGE');
});

test('Sundiamond: each stack extends the Ember Diamond band', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.octagonCd = 99; g.player.hexCd = 99;
    if (stacks > 0) g.boonCounts['sundiamond'] = stacks;
    g.player.polygonRingCd = 99; // Q44: silence the widened family annuli at 210-215px
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Manhattan distance 215: beyond the base 200 band (+radius) but
    // inside one stack (220) on the cardinal axes.
    const east = mk(215, 0), north = mk(0, -215);
    g.enemies.push(east, north);
    return { g, east, north };
  };
  let { g, east, north } = setup(0);
  assert.equal(g.derivedStats().diamondRange, DIAMOND_RANGE, 'no stack: base band range');
  g.update(1 / 60, {});
  assert.equal(g.player.diamondCd, 0, 'diamond waits: pair sits beyond the base band');
  assert.equal(east.hp, 99, 'out-of-band enemy untouched without Sundiamond');
  assert.equal(north.hp, 99, 'out-of-band enemy untouched without Sundiamond');
  ({ g, east, north } = setup(1));
  assert.equal(g.derivedStats().diamondRange, DIAMOND_RANGE + DIAMOND_RANGE_PER_STACK, 'one stack extends the band');
  g.update(1 / 60, {});
  assert.equal(g.player.diamondCd, DIAMOND_COOLDOWN, 'diamond fires inside the extended band');
  assert.equal(east.hp, 99 - DIAMOND_DAMAGE, 'east enemy inside the extended band takes DIAMOND_DAMAGE');
  assert.equal(north.hp, 99 - DIAMOND_DAMAGE, 'north enemy inside the extended band takes DIAMOND_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'diamond' && ev.hit === 2), 'diamond emits hit 2 with Sundiamond');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().diamondRange, DIAMOND_RANGE + 2 * DIAMOND_RANGE_PER_STACK, 'band extends per stack');
});

test('Sunsquare: each stack extends the Ember Square band', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.diamondCd = 99; g.player.octagonCd = 99; g.player.hexCd = 99;
    if (stacks > 0) g.boonCounts['sunsquare'] = stacks;
    // Q44: silence the widened family annuli at 210px (square itself is
    // family, so block the other shapes individually, not polygonRingCd).
    g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99;
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Chebyshev distance 210: beyond the base 195 band (+radius) but
    // inside one stack (215) on the cardinal axes.
    const east = mk(210, 0), north = mk(0, -210);
    g.enemies.push(east, north);
    return { g, east, north };
  };
  let { g, east, north } = setup(0);
  assert.equal(g.derivedStats().squareRange, SQUARE_RANGE, 'no stack: base band range');
  g.update(1 / 60, {});
  assert.equal(g.player.squareCd, 0, 'square waits: pair sits beyond the base band');
  assert.equal(east.hp, 99, 'out-of-band enemy untouched without Sunsquare');
  assert.equal(north.hp, 99, 'out-of-band enemy untouched without Sunsquare');
  ({ g, east, north } = setup(1));
  assert.equal(g.derivedStats().squareRange, SQUARE_RANGE + SQUARE_RANGE_PER_STACK, 'one stack extends the band');
  g.update(1 / 60, {});
  assert.equal(g.player.squareCd, SQUARE_COOLDOWN, 'square fires inside the extended band');
  assert.equal(east.hp, 99 - SQUARE_DAMAGE, 'east enemy inside the extended band takes SQUARE_DAMAGE');
  assert.equal(north.hp, 99 - SQUARE_DAMAGE, 'north enemy inside the extended band takes SQUARE_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'square' && ev.hit === 2), 'square emits hit 2 with Sunsquare');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().squareRange, SQUARE_RANGE + 2 * SQUARE_RANGE_PER_STACK, 'band extends per stack');
});

test('Ember Hex hits anti-diagonal enemies in its three-strip band beyond the pulse radius, sparing close, diagonal-corner and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // Anti-diagonal (170,-170) is inside the hex (max 170, sum 0) though
  // the diagonal corner (170,170) has |dx + dy| = 340 and is cut off,
  // and (100,0) is inside the pulse radius.
  const anti = mk(170, -170), anti2 = mk(-170, 170), corner = mk(170, 170), close = mk(100, 0), out = mk(240, 0);
  g.enemies.push(anti, anti2, corner, close, out);
  g.update(1 / 60, {});
  assert.equal(g.player.hexCd, HEX_COOLDOWN, 'hex sets its cooldown');
  assert.equal(g.derivedStats().hexRange, HEX_RANGE, 'no Sunhex stack: base band range');
  assert.ok(g.player.charge <= 100 - HEX_COST, 'hex spends HEX_COST');
  assert.equal(g.hexFlash, HEX_FLASH_DURATION, 'hex sets its flash');
  assert.equal(anti.hp, 99 - HEX_DAMAGE, 'anti-diagonal enemy takes HEX_DAMAGE');
  assert.equal(anti2.hp, 99 - HEX_DAMAGE, 'second anti-diagonal enemy takes HEX_DAMAGE');
  assert.equal(corner.hp, 99, 'diagonal-corner enemy cut off by the hex untouched');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius untouched');
  assert.equal(out.hp, 99, 'enemy beyond HEX_RANGE untouched');
  const ev = g.drainEvents().find((e) => e.type === 'hex');
  assert.equal(ev?.hit, 2, 'hex reports two hits');
});

test('Ember Hex waits while the pulse is ready, on cooldown, below HEX_COST, or fewer than HEX_MIN enemies fall inside the band', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 170, -170), mk(g, -170, 170));
  g.update(1 / 60, {});
  assert.equal(g.player.hexCd, 0, 'hex waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.hexCd = 1; g.enemies.push(mk(g, 170, -170), mk(g, -170, 170));
  g.update(1 / 60, {});
  assert.equal(g.player.hexCd, 1 - 1 / 60, 'hex waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = HEX_COST - 1; g.enemies.push(mk(g, 170, -170), mk(g, -170, 170));
  g.update(1 / 60, {});
  assert.equal(g.player.hexCd, 0, 'hex waits below HEX_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 170, -170));
  g.update(1 / 60, {});
  assert.equal(g.player.hexCd, 0, 'hex waits with only one enemy in the band');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 240, 0), mk(g, -240, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.hexCd, 0, 'hex waits when the pair is beyond HEX_RANGE');
});

test('Sunhex: each stack extends the Ember Hex band', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.octagonCd = 99;; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99; // Q45: widened family annuli reach 235px
    if (stacks > 0) g.boonCounts['sunhex'] = stacks;
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Cardinal distance 235: beyond the base 220 band (+radius) but
    // inside one stack (240) on the cardinal axes.
    const east = mk(235, 0), north = mk(0, -235);
    g.enemies.push(east, north);
    return { g, east, north };
  };
  let { g, east, north } = setup(0);
  assert.equal(g.derivedStats().hexRange, HEX_RANGE, 'no stack: base band range');
  g.update(1 / 60, {});
  assert.equal(g.player.hexCd, 0, 'hex waits: pair sits beyond the base band');
  assert.equal(east.hp, 99, 'out-of-band enemy untouched without Sunhex');
  assert.equal(north.hp, 99, 'out-of-band enemy untouched without Sunhex');
  ({ g, east, north } = setup(1));
  assert.equal(g.derivedStats().hexRange, HEX_RANGE + HEX_RANGE_PER_STACK, 'one stack extends the band');
  g.update(1 / 60, {});
  assert.equal(g.player.hexCd, HEX_COOLDOWN, 'hex fires inside the extended band');
  assert.equal(east.hp, 99 - HEX_DAMAGE, 'east enemy inside the extended band takes HEX_DAMAGE');
  assert.equal(north.hp, 99 - HEX_DAMAGE, 'north enemy inside the extended band takes HEX_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'hex' && ev.hit === 2), 'hex emits hit 2 with Sunhex');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().hexRange, HEX_RANGE + 2 * HEX_RANGE_PER_STACK, 'band extends per stack');
});

test('Ember Octagon hits cardinal enemies in its four-strip band beyond the pulse radius, sparing close, diagonal and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // Cardinals (170,0) and (0,-170) reach OCTAGON_RANGE; both diagonals
  // (140,140) / (140,-140) are cut off by |dx + dy| / |dx - dy| (280 >
  // OCTAGON_RANGE + radius), (100,0) is inside the pulse radius, and
  // (260,0) is beyond OCTAGON_RANGE + radius (Q43: 240 + 13).
  const east = mk(170, 0), north = mk(0, -170), diag = mk(140, 140), anti = mk(140, -140), close = mk(100, 0), out = mk(260, 0);
  g.enemies.push(east, north, diag, anti, close, out);
  g.update(1 / 60, {});
  assert.equal(g.player.octagonCd, OCTAGON_COOLDOWN, 'octagon sets its cooldown');
  assert.equal(g.derivedStats().octagonRange, OCTAGON_RANGE, 'no Sunoctagon stack: base band range');
  assert.ok(g.player.charge <= 100 - OCTAGON_COST, 'octagon spends OCTAGON_COST');
  assert.equal(g.octagonFlash, OCTAGON_FLASH_DURATION, 'octagon sets its flash');
  assert.equal(east.hp, 99 - OCTAGON_DAMAGE, 'cardinal enemy takes OCTAGON_DAMAGE');
  assert.equal(north.hp, 99 - OCTAGON_DAMAGE, 'second cardinal enemy takes OCTAGON_DAMAGE');
  assert.equal(diag.hp, 99, 'diagonal enemy cut off by the octagon untouched');
  assert.equal(anti.hp, 99, 'anti-diagonal enemy cut off by the octagon untouched');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius untouched');
  assert.equal(out.hp, 99, 'enemy beyond OCTAGON_RANGE untouched');
  const ev = g.drainEvents().find((e) => e.type === 'octagon');
  assert.equal(ev?.hit, 2, 'octagon reports two hits');
});

test('Ember Octagon waits while the pulse is ready, on cooldown, below OCTAGON_COST, or fewer than OCTAGON_MIN enemies fall inside the band', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 170, 0), mk(g, 0, -170));
  g.update(1 / 60, {});
  assert.equal(g.player.octagonCd, 0, 'octagon waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.octagonCd = 1; g.enemies.push(mk(g, 170, 0), mk(g, 0, -170));
  g.update(1 / 60, {});
  assert.equal(g.player.octagonCd, 1 - 1 / 60, 'octagon waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = OCTAGON_COST - 1; g.enemies.push(mk(g, 170, 0), mk(g, 0, -170));
  g.update(1 / 60, {});
  assert.equal(g.player.octagonCd, 0, 'octagon waits below OCTAGON_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 170, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.octagonCd, 0, 'octagon waits with only one enemy in the band');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 260, 0), mk(g, -260, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.octagonCd, 0, 'octagon waits when the pair is beyond OCTAGON_RANGE + radius (Q43: 240 + 13)');
});

test('Sunoctagon: each stack extends the Ember Octagon band', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99;
    if (stacks > 0) g.boonCounts['sunoctagon'] = stacks;
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Cardinal distance 258: beyond the base 240 band (+radius, Q43)
    // but inside one stack (260) on the cardinal axes.
    const east = mk(258, 0), north = mk(0, -258);
    g.enemies.push(east, north);
    return { g, east, north };
  };
  let { g, east, north } = setup(0);
  assert.equal(g.derivedStats().octagonRange, OCTAGON_RANGE, 'no stack: base band range');
  g.update(1 / 60, {});
  assert.equal(g.player.octagonCd, 0, 'octagon waits: pair sits beyond the base band');
  assert.equal(east.hp, 99, 'out-of-band enemy untouched without Sunoctagon');
  assert.equal(north.hp, 99, 'out-of-band enemy untouched without Sunoctagon');
  ({ g, east, north } = setup(1));
  assert.equal(g.derivedStats().octagonRange, OCTAGON_RANGE + OCTAGON_RANGE_PER_STACK, 'one stack extends the band');
  g.update(1 / 60, {});
  assert.equal(g.player.octagonCd, OCTAGON_COOLDOWN, 'octagon fires inside the extended band');
  assert.equal(east.hp, 99 - OCTAGON_DAMAGE, 'east enemy inside the extended band takes OCTAGON_DAMAGE');
  assert.equal(north.hp, 99 - OCTAGON_DAMAGE, 'north enemy inside the extended band takes OCTAGON_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'octagon' && ev.hit === 2), 'octagon emits hit 2 with Sunoctagon');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().octagonRange, OCTAGON_RANGE + 2 * OCTAGON_RANGE_PER_STACK, 'band extends per stack');
});

test('Ember Shell hits enemies in its thin annulus, sparing too-close and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // (155,0) and (0,-155) sit in the shell (140..175); (130,0) is inside
  // SHELL_INNER (beyond the pulse radius, but spared by the inner edge)
  // and (200,0) is beyond SHELL_OUTER + radius.
  const east = mk(155, 0), north = mk(0, -155), close = mk(130, 0), out = mk(200, 0);
  g.enemies.push(east, north, close, out);
  g.update(1 / 60, {});
  assert.equal(g.player.shellCd, SHELL_COOLDOWN, 'shell sets its cooldown');
  assert.equal(g.derivedStats().shellOuter, SHELL_OUTER, 'no Sunshell stack: base outer range');
  assert.ok(g.player.charge <= 100 - SHELL_COST, 'shell spends SHELL_COST');
  assert.equal(g.shellFlash, SHELL_FLASH_DURATION, 'shell sets its flash');
  assert.equal(east.hp, 99 - SHELL_DAMAGE, 'shell enemy takes SHELL_DAMAGE');
  assert.equal(north.hp, 99 - SHELL_DAMAGE, 'second shell enemy takes SHELL_DAMAGE');
  assert.equal(close.hp, 99, 'enemy inside SHELL_INNER untouched');
  assert.equal(out.hp, 99, 'enemy beyond SHELL_OUTER untouched');
  const ev = g.drainEvents().find((e) => e.type === 'shell');
  assert.equal(ev?.hit, 2, 'shell reports two hits');
});

test('Ember Shell waits while the pulse is ready, on cooldown, below SHELL_COST, or fewer than SHELL_MIN enemies crowd the shell', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 155, 0), mk(g, 0, -155));
  g.update(1 / 60, {});
  assert.equal(g.player.shellCd, 0, 'shell waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.shellCd = 1; g.enemies.push(mk(g, 155, 0), mk(g, 0, -155));
  g.update(1 / 60, {});
  assert.equal(g.player.shellCd, 1 - 1 / 60, 'shell waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = SHELL_COST - 1; g.enemies.push(mk(g, 155, 0), mk(g, 0, -155));
  g.update(1 / 60, {});
  assert.equal(g.player.shellCd, 0, 'shell waits below SHELL_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 155, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.shellCd, 0, 'shell waits with only one enemy in the shell');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 130, 0), mk(g, -130, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.shellCd, 0, 'shell waits when the pair is inside SHELL_INNER');
});

test('Sunshell: each stack extends the Ember Shell outer edge', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.rhombusCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99;
    if (stacks > 0) g.boonCounts['sunshell'] = stacks;
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Distance 195: beyond the base outer edge (175 + radius 13 = 188)
    // but inside one stack (190 + 13 = 203), and past SHELL_INNER.
    const east = mk(195, 0), north = mk(0, -195);
    g.enemies.push(east, north);
    return { g, east, north };
  };
  let { g, east, north } = setup(0);
  assert.equal(g.derivedStats().shellOuter, SHELL_OUTER, 'no Sunshell stack: base outer edge');
  g.update(1 / 60, {});
  assert.equal(g.player.shellCd, 0, 'shell waits: pair sits beyond the base outer edge');
  assert.equal(east.hp, 99, 'out-of-shell enemy untouched without Sunshell');
  assert.equal(north.hp, 99, 'out-of-shell enemy untouched without Sunshell');
  ({ g, east, north } = setup(1));
  assert.equal(g.derivedStats().shellOuter, SHELL_OUTER + SHELL_OUTER_PER_STACK, 'one stack extends the outer edge');
  g.update(1 / 60, {});
  assert.equal(g.player.shellCd, SHELL_COOLDOWN, 'shell fires inside the extended outer edge');
  assert.equal(east.hp, 99 - SHELL_DAMAGE, 'east enemy inside the extended shell takes SHELL_DAMAGE');
  assert.equal(north.hp, 99 - SHELL_DAMAGE, 'north enemy inside the extended shell takes SHELL_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'shell' && ev.hit === 2), 'shell emits hit 2 with Sunshell');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().shellOuter, SHELL_OUTER + 2 * SHELL_OUTER_PER_STACK, 'outer edge extends per stack');
});

test('Ember Star hits enemies on its six spokes, sparing off-spoke, too-close and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // (150,0) lies on the east spoke and (75,129.9) on the 60-degree
  // spoke; (0,-150) is 30 degrees from every spoke, (70,0) is inside
  // the pulse radius, and (210,0) is beyond STAR_RANGE + radius.
  const east = mk(150, 0), angled = mk(75, 129.9), off = mk(0, -150), close = mk(70, 0), out = mk(210, 0);
  g.enemies.push(east, angled, off, close, out);
  g.update(1 / 60, {});
  assert.equal(g.player.starCd, STAR_COOLDOWN, 'star sets its cooldown');
  assert.equal(g.derivedStats().starHalfWidth, STAR_HALF_WIDTH, 'no Sunstar stack: base half-width');
  assert.ok(g.player.charge <= 100 - STAR_COST, 'star spends STAR_COST');
  assert.equal(g.starFlash, STAR_FLASH_DURATION, 'star sets its flash');
  assert.equal(east.hp, 99 - STAR_DAMAGE, 'east spoke enemy takes STAR_DAMAGE');
  assert.equal(angled.hp, 99 - STAR_DAMAGE, '60-degree spoke enemy takes STAR_DAMAGE');
  assert.equal(off.hp, 99, 'off-spoke enemy untouched');
  assert.equal(close.hp, 99, 'enemy inside the pulse radius untouched');
  assert.equal(out.hp, 99, 'enemy beyond STAR_RANGE untouched');
  const ev = g.drainEvents().find((e) => e.type === 'star');
  assert.equal(ev?.hit, 2, 'star reports two hits');
});

test('Ember Star waits while the pulse is ready, on cooldown, below STAR_COST, or fewer than STAR_MIN enemies touch a spoke', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 150, 0), mk(g, 75, 129.9));
  g.update(1 / 60, {});
  assert.equal(g.player.starCd, 0, 'star waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.starCd = 1; g.enemies.push(mk(g, 150, 0), mk(g, 75, 129.9));
  g.update(1 / 60, {});
  assert.equal(g.player.starCd, 1 - 1 / 60, 'star waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = STAR_COST - 1; g.enemies.push(mk(g, 150, 0), mk(g, 75, 129.9));
  g.update(1 / 60, {});
  assert.equal(g.player.starCd, 0, 'star waits below STAR_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 150, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.starCd, 0, 'star waits with only one enemy on a spoke');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 0, -150), mk(g, 0, 150));
  g.update(1 / 60, {});
  assert.equal(g.player.starCd, 0, 'star waits when the pair is off every spoke');
});

test('Sunstar: each stack widens the Ember Star spokes', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.rhombusCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99;
    if (stacks > 0) g.boonCounts['sunstar'] = stacks;
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Perp distance 31 from the east axis: beyond base half-width
    // (16 + radius 13 = 29) but inside one stack (20 + 13 = 33).
    const east = mk(150, 31), west = mk(-150, -31);
    g.enemies.push(east, west);
    return { g, east, west };
  };
  let { g, east, west } = setup(0);
  assert.equal(g.derivedStats().starHalfWidth, STAR_HALF_WIDTH, 'no Sunstar stack: base half-width');
  g.update(1 / 60, {});
  assert.equal(g.player.starCd, 0, 'star waits: pair sits outside the base spokes');
  assert.equal(east.hp, 99, 'off-spoke enemy untouched without Sunstar');
  assert.equal(west.hp, 99, 'off-spoke enemy untouched without Sunstar');
  ({ g, east, west } = setup(1));
  assert.equal(g.derivedStats().starHalfWidth, STAR_HALF_WIDTH + STAR_HALF_WIDTH_PER_STACK, 'one stack widens the spokes');
  g.update(1 / 60, {});
  assert.equal(g.player.starCd, STAR_COOLDOWN, 'star fires inside the widened spokes');
  assert.equal(east.hp, 99 - STAR_DAMAGE, 'east enemy inside the widened spoke takes STAR_DAMAGE');
  assert.equal(west.hp, 99 - STAR_DAMAGE, 'west enemy inside the widened spoke takes STAR_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'star' && ev.hit === 2), 'star emits hit 2 with Sunstar');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().starHalfWidth, STAR_HALF_WIDTH + 2 * STAR_HALF_WIDTH_PER_STACK, 'spokes widen per stack');
});

test('Ember Rhombus hits enemies in its Manhattan ring, sparing inner and out-of-ring ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // (160,0) and (80,80) both have Manhattan distance 160 (the diagonal
  // one's Euclidean distance is only ~113); (130,0) and (60,60) are
  // inside RHOMBUS_INNER, (105,105) and (210,0) are beyond the outer edge.
  const east = mk(160, 0), diag = mk(80, 80), inner = mk(130, 0), innerDiag = mk(60, 60), outDiag = mk(105, 105), out = mk(210, 0);
  g.enemies.push(east, diag, inner, innerDiag, outDiag, out);
  g.update(1 / 60, {});
  assert.equal(g.player.rhombusCd, RHOMBUS_COOLDOWN, 'rhombus sets its cooldown');
  assert.equal(g.derivedStats().rhombusOuter, RHOMBUS_OUTER, 'no Sunrhombus stack: base outer range');
  assert.ok(g.player.charge <= 100 - RHOMBUS_COST, 'rhombus spends RHOMBUS_COST');
  assert.equal(g.rhombusFlash, RHOMBUS_FLASH_DURATION, 'rhombus sets its flash');
  assert.equal(east.hp, 99 - RHOMBUS_DAMAGE, 'east ring enemy takes RHOMBUS_DAMAGE');
  assert.equal(diag.hp, 99 - RHOMBUS_DAMAGE, 'diagonal ring enemy takes RHOMBUS_DAMAGE despite its Euclidean distance');
  assert.equal(inner.hp, 99, 'enemy inside the Manhattan inner edge untouched');
  assert.equal(innerDiag.hp, 99, 'diagonal enemy inside the Manhattan inner edge untouched');
  assert.equal(outDiag.hp, 99, 'diagonal enemy beyond the outer edge untouched');
  assert.equal(out.hp, 99, 'enemy beyond the outer edge untouched');
  const ev = g.drainEvents().find((e) => e.type === 'rhombus');
  assert.equal(ev?.hit, 2, 'rhombus reports two hits');
});

test('Ember Rhombus waits while the pulse is ready, on cooldown, below RHOMBUS_COST, or fewer than RHOMBUS_MIN enemies crowd the ring', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 160, 0), mk(g, 80, 80));
  g.update(1 / 60, {});
  assert.equal(g.player.rhombusCd, 0, 'rhombus waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.rhombusCd = 1; g.enemies.push(mk(g, 160, 0), mk(g, 80, 80));
  g.update(1 / 60, {});
  assert.equal(g.player.rhombusCd, 1 - 1 / 60, 'rhombus waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = RHOMBUS_COST - 1; g.enemies.push(mk(g, 160, 0), mk(g, 80, 80));
  g.update(1 / 60, {});
  assert.equal(g.player.rhombusCd, 0, 'rhombus waits below RHOMBUS_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 160, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.rhombusCd, 0, 'rhombus waits with only one enemy in the ring');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 130, 0), mk(g, 60, 60));
  g.update(1 / 60, {});
  assert.equal(g.player.rhombusCd, 0, 'rhombus waits when the pair is inside the inner edge');
});

test('Sunrhombus: each stack extends the Ember Rhombus outer edge', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
    if (stacks > 0) g.boonCounts['sunrhombus'] = stacks;
    g.player.polygonRingCd = 99; // Q44: silence the widened family annuli at 210px
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Manhattan distance 210: beyond the base outer edge (190 + 13 = 203)
    // but inside one stack (205 + 13 = 218).
    const east = mk(210, 0), diag = mk(105, 105);
    g.enemies.push(east, diag);
    return { g, east, diag };
  };
  let { g, east, diag } = setup(0);
  assert.equal(g.derivedStats().rhombusOuter, RHOMBUS_OUTER, 'no Sunrhombus stack: base outer range');
  g.update(1 / 60, {});
  assert.equal(g.player.rhombusCd, 0, 'rhombus waits: pair sits outside the base outer edge');
  assert.equal(east.hp, 99, 'outer enemy untouched without Sunrhombus');
  assert.equal(diag.hp, 99, 'diagonal outer enemy untouched without Sunrhombus');
  ({ g, east, diag } = setup(1));
  assert.equal(g.derivedStats().rhombusOuter, RHOMBUS_OUTER + RHOMBUS_OUTER_PER_STACK, 'one stack extends the outer edge');
  g.update(1 / 60, {});
  assert.equal(g.player.rhombusCd, RHOMBUS_COOLDOWN, 'rhombus fires inside the extended outer edge');
  assert.equal(east.hp, 99 - RHOMBUS_DAMAGE, 'east enemy inside the extended edge takes RHOMBUS_DAMAGE');
  assert.equal(diag.hp, 99 - RHOMBUS_DAMAGE, 'diagonal enemy inside the extended edge takes RHOMBUS_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'rhombus' && ev.hit === 2), 'rhombus emits hit 2 with Sunrhombus');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().rhombusOuter, RHOMBUS_OUTER + 2 * RHOMBUS_OUTER_PER_STACK, 'outer edge extends per stack');
});

test('Suncrescent: each stack extends the Ember Crescent outer edge', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
    if (stacks > 0) g.boonCounts['suncrescent'] = stacks;
    g.player.polygonRingCd = 99; // Q44: silence the widened family annuli at 210px
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Euclidean distance 210 / ~206: beyond the base outer edge (190 + 13
    // = 203) but inside one stack (205 + 13 = 218), both forward.
    const east = mk(210, 0), angled = mk(200, 50);
    g.enemies.push(east, angled);
    return { g, east, angled };
  };
  let { g, east, angled } = setup(0);
  assert.equal(g.derivedStats().crescentOuter, CRESCENT_OUTER, 'no Suncrescent stack: base outer range');
  g.update(1 / 60, {});
  assert.equal(g.player.crescentCd, 0, 'crescent waits: pair sits outside the base outer edge');
  assert.equal(east.hp, 99, 'outer enemy untouched without Suncrescent');
  assert.equal(angled.hp, 99, 'angled outer enemy untouched without Suncrescent');
  ({ g, east, angled } = setup(1));
  assert.equal(g.derivedStats().crescentOuter, CRESCENT_OUTER + CRESCENT_OUTER_PER_STACK, 'one stack extends the outer edge');
  g.update(1 / 60, {});
  assert.equal(g.player.crescentCd, CRESCENT_COOLDOWN, 'crescent fires inside the extended outer edge');
  assert.equal(east.hp, 99 - CRESCENT_DAMAGE, 'east enemy inside the extended edge takes CRESCENT_DAMAGE');
  assert.equal(angled.hp, 99 - CRESCENT_DAMAGE, 'angled enemy inside the extended edge takes CRESCENT_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'crescent' && ev.hit === 2), 'crescent emits hit 2 with Suncrescent');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().crescentOuter, CRESCENT_OUTER + 2 * CRESCENT_OUTER_PER_STACK, 'outer edge extends per stack');
});

test('Ember Crescent hits enemies in its forward thin annulus, sparing inner, rear, side and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // (165,0) and (150,50) are in the forward annulus (Euclidean ~165/~158,
  // angle < CRESCENT_HALF_ANGLE); (130,0) is inside CRESCENT_INNER,
  // (-165,0) is rearward, (0,165) is sideways (angle > half-angle), and
  // (210,0) is beyond the outer edge (190 + 13 = 203).
  const east = mk(165, 0), angled = mk(150, 50), inner = mk(130, 0), rear = mk(-165, 0), side = mk(0, 165), out = mk(210, 0);
  g.enemies.push(east, angled, inner, rear, side, out);
  g.update(1 / 60, {});
  assert.equal(g.player.crescentCd, CRESCENT_COOLDOWN, 'crescent sets its cooldown');
  assert.equal(g.derivedStats().crescentOuter, CRESCENT_OUTER, 'no Suncrescent stack: base outer range');
  assert.ok(g.player.charge <= 100 - CRESCENT_COST, 'crescent spends CRESCENT_COST');
  assert.equal(g.crescentFlash, CRESCENT_FLASH_DURATION, 'crescent sets its flash');
  assert.equal(east.hp, 99 - CRESCENT_DAMAGE, 'east crescent enemy takes CRESCENT_DAMAGE');
  assert.equal(angled.hp, 99 - CRESCENT_DAMAGE, 'angled crescent enemy takes CRESCENT_DAMAGE');
  assert.equal(inner.hp, 99, 'enemy inside the inner edge untouched');
  assert.equal(rear.hp, 99, 'rear enemy untouched');
  assert.equal(side.hp, 99, 'side enemy outside the half-angle untouched');
  assert.equal(out.hp, 99, 'enemy beyond the outer edge untouched');
  const ev = g.drainEvents().find((e) => e.type === 'crescent');
  assert.equal(ev?.hit, 2, 'crescent reports two hits');
});

test('Ember Crescent waits while the pulse is ready, on cooldown, below CRESCENT_COST, or fewer than CRESCENT_MIN enemies crowd the crescent', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 165, 0), mk(g, 150, 50));
  g.update(1 / 60, {});
  assert.equal(g.player.crescentCd, 0, 'crescent waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.crescentCd = 1; g.enemies.push(mk(g, 165, 0), mk(g, 150, 50));
  g.update(1 / 60, {});
  assert.equal(g.player.crescentCd, 1 - 1 / 60, 'crescent waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = CRESCENT_COST - 1; g.enemies.push(mk(g, 165, 0), mk(g, 150, 50));
  g.update(1 / 60, {});
  assert.equal(g.player.crescentCd, 0, 'crescent waits below CRESCENT_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 165, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.crescentCd, 0, 'crescent waits with only one enemy in the crescent');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 130, 0), mk(g, 120, 20));
  g.update(1 / 60, {});
  assert.equal(g.player.crescentCd, 0, 'crescent waits when the pair is inside the inner edge');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, -165, 0), mk(g, -150, 50));
  g.update(1 / 60, {});
  assert.equal(g.player.crescentCd, 0, 'crescent waits when the pair is rearward');
});

test('Suneclipse: each stack extends the Ember Eclipse outer edge', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
    if (stacks > 0) g.boonCounts['suneclipse'] = stacks;
    g.player.polygonRingCd = 99; // Q44: silence the widened family annuli at 210px
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Euclidean distance 210 / ~206: beyond the base outer edge (190 + 13
    // = 203) but inside one stack (205 + 13 = 218), both rearward.
    const west = mk(-210, 0), angled = mk(-200, 50);
    g.enemies.push(west, angled);
    return { g, west, angled };
  };
  let { g, west, angled } = setup(0);
  assert.equal(g.derivedStats().eclipseOuter, ECLIPSE_OUTER, 'no Suneclipse stack: base outer range');
  g.update(1 / 60, {});
  assert.equal(g.player.eclipseCd, 0, 'eclipse waits: pair sits outside the base outer edge');
  assert.equal(west.hp, 99, 'outer enemy untouched without Suneclipse');
  assert.equal(angled.hp, 99, 'angled outer enemy untouched without Suneclipse');
  ({ g, west, angled } = setup(1));
  assert.equal(g.derivedStats().eclipseOuter, ECLIPSE_OUTER + ECLIPSE_OUTER_PER_STACK, 'one stack extends the outer edge');
  g.update(1 / 60, {});
  assert.equal(g.player.eclipseCd, ECLIPSE_COOLDOWN, 'eclipse fires inside the extended outer edge');
  assert.equal(west.hp, 99 - ECLIPSE_DAMAGE, 'west enemy inside the extended edge takes ECLIPSE_DAMAGE');
  assert.equal(angled.hp, 99 - ECLIPSE_DAMAGE, 'angled enemy inside the extended edge takes ECLIPSE_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'eclipse' && ev.hit === 2), 'eclipse emits hit 2 with Suneclipse');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().eclipseOuter, ECLIPSE_OUTER + 2 * ECLIPSE_OUTER_PER_STACK, 'outer edge extends per stack');
});

test('Ember Eclipse hits enemies in its rear thin annulus, sparing inner, front, side and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // (-165,0) and (-150,50) are in the rear annulus (Euclidean ~165/~158,
  // angle < ECLIPSE_HALF_ANGLE from west); (-130,0) is inside
  // ECLIPSE_INNER, (165,0) is forward, (0,165) is sideways (angle >
  // half-angle), and (-210,0) is beyond the outer edge (190 + 13 = 203).
  const west = mk(-165, 0), angled = mk(-150, 50), inner = mk(-130, 0), front = mk(165, 0), side = mk(0, 165), out = mk(-210, 0);
  g.enemies.push(west, angled, inner, front, side, out);
  g.update(1 / 60, {});
  assert.equal(g.player.eclipseCd, ECLIPSE_COOLDOWN, 'eclipse sets its cooldown');
  assert.equal(g.derivedStats().eclipseOuter, ECLIPSE_OUTER, 'no Suneclipse stack: base outer range');
  assert.ok(g.player.charge <= 100 - ECLIPSE_COST, 'eclipse spends ECLIPSE_COST');
  assert.equal(g.eclipseFlash, ECLIPSE_FLASH_DURATION, 'eclipse sets its flash');
  assert.equal(west.hp, 99 - ECLIPSE_DAMAGE, 'west eclipse enemy takes ECLIPSE_DAMAGE');
  assert.equal(angled.hp, 99 - ECLIPSE_DAMAGE, 'angled eclipse enemy takes ECLIPSE_DAMAGE');
  assert.equal(inner.hp, 99, 'enemy inside the inner edge untouched');
  assert.equal(front.hp, 99, 'front enemy untouched');
  assert.equal(side.hp, 99, 'side enemy outside the half-angle untouched');
  assert.equal(out.hp, 99, 'enemy beyond the outer edge untouched');
  const ev = g.drainEvents().find((e) => e.type === 'eclipse');
  assert.equal(ev?.hit, 2, 'eclipse reports two hits');
});

test('Ember Eclipse waits while the pulse is ready, on cooldown, below ECLIPSE_COST, or fewer than ECLIPSE_MIN enemies crowd the eclipse', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, -165, 0), mk(g, -150, 50));
  g.update(1 / 60, {});
  assert.equal(g.player.eclipseCd, 0, 'eclipse waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.eclipseCd = 1; g.enemies.push(mk(g, -165, 0), mk(g, -150, 50));
  g.update(1 / 60, {});
  assert.equal(g.player.eclipseCd, 1 - 1 / 60, 'eclipse waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = ECLIPSE_COST - 1; g.enemies.push(mk(g, -165, 0), mk(g, -150, 50));
  g.update(1 / 60, {});
  assert.equal(g.player.eclipseCd, 0, 'eclipse waits below ECLIPSE_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, -165, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.eclipseCd, 0, 'eclipse waits with only one enemy in the eclipse');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, -130, 0), mk(g, -120, 20));
  g.update(1 / 60, {});
  assert.equal(g.player.eclipseCd, 0, 'eclipse waits when the pair is inside the inner edge');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 165, 0), mk(g, 150, 50));
  g.update(1 / 60, {});
  assert.equal(g.player.eclipseCd, 0, 'eclipse waits when the pair is forward');
});

test('Sundiagonal: each stack extends the Ember Diagonal outer edge', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99;
    if (stacks > 0) g.boonCounts['sundiagonal'] = stacks;
    g.player.polygonRingCd = 99; // Q44: silence the widened family annuli at ~212px
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Euclidean distance ~212 on the two diagonal axes: beyond the base
    // outer edge (190 + 13 = 203) but inside one stack (205 + 13 = 218).
    const diagA = mk(150, 150), diagB = mk(-150, -150);
    g.enemies.push(diagA, diagB);
    return { g, diagA, diagB };
  };
  let { g, diagA, diagB } = setup(0);
  assert.equal(g.derivedStats().diagonalOuter, DIAGONAL_OUTER, 'no Sundiagonal stack: base outer range');
  g.update(1 / 60, {});
  assert.equal(g.player.diagonalCd, 0, 'diagonal waits: pair sits outside the base outer edge');
  assert.equal(diagA.hp, 99, 'outer enemy untouched without Sundiagonal');
  assert.equal(diagB.hp, 99, 'opposite outer enemy untouched without Sundiagonal');
  ({ g, diagA, diagB } = setup(1));
  assert.equal(g.derivedStats().diagonalOuter, DIAGONAL_OUTER + DIAGONAL_OUTER_PER_STACK, 'one stack extends the outer edge');
  g.update(1 / 60, {});
  assert.equal(g.player.diagonalCd, DIAGONAL_COOLDOWN, 'diagonal fires inside the extended outer edge');
  assert.equal(diagA.hp, 99 - DIAGONAL_DAMAGE, 'diagonal enemy inside the extended edge takes DIAGONAL_DAMAGE');
  assert.equal(diagB.hp, 99 - DIAGONAL_DAMAGE, 'opposite diagonal enemy inside the extended edge takes DIAGONAL_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'diagonal' && ev.hit === 2), 'diagonal emits hit 2 with Sundiagonal');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().diagonalOuter, DIAGONAL_OUTER + 2 * DIAGONAL_OUTER_PER_STACK, 'outer edge extends per stack');
});

test('Ember Diagonal hits enemies in its diagonal thin annulus, sparing inner, cardinal, side and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // (117,117) and (-117,-117) sit on the two diagonal axes (Euclidean
  // ~165); (90,90) is inside DIAGONAL_INNER, (165,0) and (0,165) are
  // cardinal/side (projection ratio 1/sqrt(2) < cos(0.5)), and
  // (150,150) is beyond the outer edge (190 + 13 = 203).
  const diagA = mk(117, 117), diagB = mk(-117, -117), inner = mk(90, 90), front = mk(165, 0), side = mk(0, 165), out = mk(150, 150);
  g.enemies.push(diagA, diagB, inner, front, side, out);
  g.update(1 / 60, {});
  assert.equal(g.player.diagonalCd, DIAGONAL_COOLDOWN, 'diagonal sets its cooldown');
  assert.equal(g.derivedStats().diagonalOuter, DIAGONAL_OUTER, 'no Sundiagonal stack: base outer range');
  assert.ok(g.player.charge <= 100 - DIAGONAL_COST, 'diagonal spends DIAGONAL_COST');
  assert.equal(g.diagonalFlash, DIAGONAL_FLASH_DURATION, 'diagonal sets its flash');
  assert.equal(diagA.hp, 99 - DIAGONAL_DAMAGE, 'diagonal enemy takes DIAGONAL_DAMAGE');
  assert.equal(diagB.hp, 99 - DIAGONAL_DAMAGE, 'opposite diagonal enemy takes DIAGONAL_DAMAGE');
  assert.equal(inner.hp, 99, 'enemy inside the inner edge untouched');
  assert.equal(front.hp, 99, 'cardinal enemy outside the half-angle untouched');
  assert.equal(side.hp, 99, 'side enemy outside the half-angle untouched');
  assert.equal(out.hp, 99, 'enemy beyond the outer edge untouched');
  const ev = g.drainEvents().find((e) => e.type === 'diagonal');
  assert.equal(ev?.hit, 2, 'diagonal reports two hits');
});

test('Ember Diagonal waits while the pulse is ready, on cooldown, below DIAGONAL_COST, or fewer than DIAGONAL_MIN enemies crowd the diagonals', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 117, 117), mk(g, -117, -117));
  g.update(1 / 60, {});
  assert.equal(g.player.diagonalCd, 0, 'diagonal waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.diagonalCd = 1; g.enemies.push(mk(g, 117, 117), mk(g, -117, -117));
  g.update(1 / 60, {});
  assert.equal(g.player.diagonalCd, 1 - 1 / 60, 'diagonal waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = DIAGONAL_COST - 1; g.enemies.push(mk(g, 117, 117), mk(g, -117, -117));
  g.update(1 / 60, {});
  assert.equal(g.player.diagonalCd, 0, 'diagonal waits below DIAGONAL_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 117, 117));
  g.update(1 / 60, {});
  assert.equal(g.player.diagonalCd, 0, 'diagonal waits with only one enemy on the diagonals');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 90, 90), mk(g, -90, -90));
  g.update(1 / 60, {});
  assert.equal(g.player.diagonalCd, 0, 'diagonal waits when the pair is inside the inner edge');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 165, 0), mk(g, -165, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.diagonalCd, 0, 'diagonal waits when the pair is cardinal');
});

test('Ember Broadside hits enemies in its perpendicular thin annulus, sparing inner, cardinal, diagonal and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // (0,165) and (0,-165) sit on the perpendicular axis (Euclidean 165);
  // (0,90) is inside BROADSIDE_INNER, (165,0) is forward (projection
  // ratio 0), (117,117) is diagonal (projection ratio 1/sqrt(2) <
  // cos(0.5)), and (0,212) is beyond the outer edge (190 + 13 = 203).
  const sideA = mk(0, 165), sideB = mk(0, -165), inner = mk(0, 90), front = mk(165, 0), diag = mk(117, 117), out = mk(0, 212);
  g.enemies.push(sideA, sideB, inner, front, diag, out);
  g.update(1 / 60, {});
  assert.equal(g.player.broadsideCd, BROADSIDE_COOLDOWN, 'broadside sets its cooldown');
  assert.equal(g.derivedStats().broadsideOuter, BROADSIDE_OUTER, 'no Sunbroadside stack: base outer range');
  assert.ok(g.player.charge <= 100 - BROADSIDE_COST, 'broadside spends BROADSIDE_COST');
  assert.equal(g.broadsideFlash, BROADSIDE_FLASH_DURATION, 'broadside sets its flash');
  assert.equal(sideA.hp, 99 - BROADSIDE_DAMAGE, 'perpendicular enemy takes BROADSIDE_DAMAGE');
  assert.equal(sideB.hp, 99 - BROADSIDE_DAMAGE, 'opposite perpendicular enemy takes BROADSIDE_DAMAGE');
  assert.equal(inner.hp, 99, 'enemy inside the inner edge untouched');
  assert.equal(front.hp, 99, 'forward enemy outside the half-angle untouched');
  assert.equal(diag.hp, 99, 'diagonal enemy outside the half-angle untouched');
  assert.equal(out.hp, 99, 'enemy beyond the outer edge untouched');
  const ev = g.drainEvents().find((e) => e.type === 'broadside');
  assert.equal(ev?.hit, 2, 'broadside reports two hits');
});

test('Ember Broadside waits while the pulse is ready, on cooldown, below BROADSIDE_COST, or fewer than BROADSIDE_MIN enemies crowd the perpendicular', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 0, 165), mk(g, 0, -165));
  g.update(1 / 60, {});
  assert.equal(g.player.broadsideCd, 0, 'broadside waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.broadsideCd = 1; g.enemies.push(mk(g, 0, 165), mk(g, 0, -165));
  g.update(1 / 60, {});
  assert.equal(g.player.broadsideCd, 1 - 1 / 60, 'broadside waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = BROADSIDE_COST - 1; g.enemies.push(mk(g, 0, 165), mk(g, 0, -165));
  g.update(1 / 60, {});
  assert.equal(g.player.broadsideCd, 0, 'broadside waits below BROADSIDE_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.broadsideCd, 0, 'broadside waits with only one enemy on the perpendicular');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 0, 90), mk(g, 0, -90));
  g.update(1 / 60, {});
  assert.equal(g.player.broadsideCd, 0, 'broadside waits when the pair is inside the inner edge');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 165, 0), mk(g, -165, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.broadsideCd, 0, 'broadside waits when the pair is forward/rear');
});

test('Sunbroadside: each stack extends the Ember Broadside outer edge', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99;; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; // Q45: widened family annuli reach 212px
    if (stacks > 0) g.boonCounts['sunbroadside'] = stacks;
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Perpendicular distance 212: beyond the base outer edge
    // (190 + 13 = 203) but inside one stack (205 + 13 = 218).
    const sideA = mk(0, 212), sideB = mk(0, -212);
    g.enemies.push(sideA, sideB);
    return { g, sideA, sideB };
  };
  let { g, sideA, sideB } = setup(0);
  assert.equal(g.derivedStats().broadsideOuter, BROADSIDE_OUTER, 'no Sunbroadside stack: base outer range');
  g.update(1 / 60, {});
  assert.equal(g.player.broadsideCd, 0, 'broadside waits: pair sits outside the base outer edge');
  assert.equal(sideA.hp, 99, 'outer enemy untouched without Sunbroadside');
  assert.equal(sideB.hp, 99, 'opposite outer enemy untouched without Sunbroadside');
  ({ g, sideA, sideB } = setup(1));
  assert.equal(g.derivedStats().broadsideOuter, BROADSIDE_OUTER + BROADSIDE_OUTER_PER_STACK, 'one stack extends the outer edge');
  g.update(1 / 60, {});
  assert.equal(g.player.broadsideCd, BROADSIDE_COOLDOWN, 'broadside fires inside the extended outer edge');
  assert.equal(sideA.hp, 99 - BROADSIDE_DAMAGE, 'perpendicular enemy inside the extended edge takes BROADSIDE_DAMAGE');
  assert.equal(sideB.hp, 99 - BROADSIDE_DAMAGE, 'opposite perpendicular enemy inside the extended edge takes BROADSIDE_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'broadside' && ev.hit === 2), 'broadside emits hit 2 with Sunbroadside');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().broadsideOuter, BROADSIDE_OUTER + 2 * BROADSIDE_OUTER_PER_STACK, 'outer edge extends per stack');
});

test('Ember Frame hits enemies in its thin Chebyshev annulus, sparing inner and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // (165,0) and (0,165) sit on the frame edges (Chebyshev 165); the
  // corner (165,165) is Euclidean ~233 yet still Chebyshev 165, so it
  // hits where a Euclidean annulus would spare it. (90,90) and (140,0)
  // are inside FRAME_INNER, (235,0) beyond the outer edge (220 + 13).
  const east = mk(165, 0), north = mk(0, 165), corner = mk(165, 165), innerDiag = mk(90, 90), innerEdge = mk(140, 0), out = mk(235, 0);
  g.enemies.push(east, north, corner, innerDiag, innerEdge, out);
  g.update(1 / 60, {});
  assert.equal(g.player.frameCd, FRAME_COOLDOWN, 'frame sets its cooldown');
  assert.equal(g.derivedStats().frameOuter, FRAME_OUTER, 'no Sunframe stack: base outer range');
  assert.ok(g.player.charge <= 100 - FRAME_COST, 'frame spends FRAME_COST');
  assert.equal(g.frameFlash, FRAME_FLASH_DURATION, 'frame sets its flash');
  assert.equal(east.hp, 99 - FRAME_DAMAGE, 'edge enemy takes FRAME_DAMAGE');
  assert.equal(north.hp, 99 - FRAME_DAMAGE, 'perpendicular edge enemy takes FRAME_DAMAGE');
  assert.equal(corner.hp, 99 - FRAME_DAMAGE, 'corner enemy beyond Euclidean outer takes FRAME_DAMAGE');
  assert.equal(innerDiag.hp, 99, 'enemy inside the inner edge untouched');
  assert.equal(innerEdge.hp, 99, 'enemy on the inner edge untouched');
  assert.equal(out.hp, 99, 'enemy beyond the outer edge untouched');
  const ev = g.drainEvents().find((e) => e.type === 'frame');
  assert.equal(ev?.hit, 3, 'frame reports three hits');
});

test('Ember Frame waits while the pulse is ready, on cooldown, below FRAME_COST, or fewer than FRAME_MIN enemies crowd the frame', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.frameCd, 0, 'frame waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.frameCd = 1; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.frameCd, 1 - 1 / 60, 'frame waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = FRAME_COST - 1; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.frameCd, 0, 'frame waits below FRAME_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 165, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.frameCd, 0, 'frame waits with only one enemy in the frame');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 90, 90), mk(g, -90, -90));
  g.update(1 / 60, {});
  assert.equal(g.player.frameCd, 0, 'frame waits when the pair is inside the inner edge');
});

test('Sunframe: each stack extends the Ember Frame outer edge', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
    if (stacks > 0) g.boonCounts['sunframe'] = stacks;
    g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99; // Q45: widened annuli reach 240px
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Chebyshev distance 240: beyond the base outer edge (220 + 13 = 233)
    // but inside one stack (235 + 13 = 248).
    const east = mk(240, 0), north = mk(0, 240);
    g.enemies.push(east, north);
    return { g, east, north };
  };
  let { g, east, north } = setup(0);
  assert.equal(g.derivedStats().frameOuter, FRAME_OUTER, 'no Sunframe stack: base outer range');
  g.update(1 / 60, {});
  assert.equal(g.player.frameCd, 0, 'frame waits: pair sits outside the base outer edge');
  assert.equal(east.hp, 99, 'outer enemy untouched without Sunframe');
  assert.equal(north.hp, 99, 'perpendicular outer enemy untouched without Sunframe');
  ({ g, east, north } = setup(1));
  assert.equal(g.derivedStats().frameOuter, FRAME_OUTER + FRAME_OUTER_PER_STACK, 'one stack extends the outer edge');
  g.update(1 / 60, {});
  assert.equal(g.player.frameCd, FRAME_COOLDOWN, 'frame fires inside the extended outer edge');
  assert.equal(east.hp, 99 - FRAME_DAMAGE, 'edge enemy inside the extended edge takes FRAME_DAMAGE');
  assert.equal(north.hp, 99 - FRAME_DAMAGE, 'perpendicular enemy inside the extended edge takes FRAME_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'frame' && ev.hit === 2), 'frame emits hit 2 with Sunframe');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().frameOuter, FRAME_OUTER + 2 * FRAME_OUTER_PER_STACK, 'outer edge extends per stack');
});

test('Ember Hexring hits enemies in its thin hexagonal annulus, sparing inner, diagonal-corner and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // (165,0) and (0,165) sit on the ring edges (hex distance 165); the
  // anti-diagonal corner (165,-165) is Euclidean ~233 yet still hex
  // 165, so it hits where a Euclidean annulus would spare it. (165,165)
  // is hex 330: the diagonal corner cut off, unlike Frame/Square.
  // (90,0) and (140,0) are inside HEXRING_INNER, (212,0) beyond the
  // outer edge (220 + 13).
  const east = mk(165, 0), north = mk(0, 165), corner = mk(165, -165), diagCorner = mk(165, 165), inner = mk(90, 0), innerEdge = mk(140, 0), out = mk(235, 0);
  g.enemies.push(east, north, corner, diagCorner, inner, innerEdge, out);
  g.update(1 / 60, {});
  assert.equal(g.player.hexringCd, HEXRING_COOLDOWN, 'hexring sets its cooldown');
  assert.equal(g.derivedStats().hexringOuter, HEXRING_OUTER, 'no Sunhexring stack: base outer range');
  assert.ok(g.player.charge <= 100 - HEXRING_COST, 'hexring spends HEXRING_COST');
  assert.equal(g.hexringFlash, HEXRING_FLASH_DURATION, 'hexring sets its flash');
  assert.equal(east.hp, 99 - HEXRING_DAMAGE, 'edge enemy takes HEXRING_DAMAGE');
  assert.equal(north.hp, 99 - HEXRING_DAMAGE, 'perpendicular edge enemy takes HEXRING_DAMAGE');
  assert.equal(corner.hp, 99 - HEXRING_DAMAGE, 'anti-diagonal corner beyond Euclidean outer takes HEXRING_DAMAGE');
  assert.equal(diagCorner.hp, 99, 'diagonal corner cut off by the hex metric untouched');
  assert.equal(inner.hp, 99, 'enemy inside the inner edge untouched');
  assert.equal(innerEdge.hp, 99, 'enemy on the inner edge untouched');
  assert.equal(out.hp, 99, 'enemy beyond the outer edge untouched');
  const ev = g.drainEvents().find((e) => e.type === 'hexring');
  assert.equal(ev?.hit, 3, 'hexring reports three hits');
});

test('Ember Hexring waits while the pulse is ready, on cooldown, below HEXRING_COST, or fewer than HEXRING_MIN enemies crowd the ring', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.hexringCd, 0, 'hexring waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.hexringCd = 1; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.hexringCd, 1 - 1 / 60, 'hexring waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = HEXRING_COST - 1; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.hexringCd, 0, 'hexring waits below HEXRING_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 165, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.hexringCd, 0, 'hexring waits with only one enemy in the ring');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 90, 0), mk(g, 0, 90));
  g.update(1 / 60, {});
  assert.equal(g.player.hexringCd, 0, 'hexring waits when the pair is inside the inner edge');
});

test('Sunhexring: each stack extends the Ember Hexring outer edge', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
    if (stacks > 0) g.boonCounts['sunhexring'] = stacks;
    g.player.octringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99; // Q45: widened annuli reach 240px
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Hex distance 240: beyond the base outer edge (220 + 13 = 233)
    // but inside one stack (235 + 13 = 248).
    const east = mk(240, 0), north = mk(0, 240);
    g.enemies.push(east, north);
    return { g, east, north };
  };
  let { g, east, north } = setup(0);
  assert.equal(g.derivedStats().hexringOuter, HEXRING_OUTER, 'no Sunhexring stack: base outer range');
  g.update(1 / 60, {});
  assert.equal(g.player.hexringCd, 0, 'hexring waits: pair sits outside the base outer edge');
  assert.equal(east.hp, 99, 'outer enemy untouched without Sunhexring');
  assert.equal(north.hp, 99, 'perpendicular outer enemy untouched without Sunhexring');
  ({ g, east, north } = setup(1));
  assert.equal(g.derivedStats().hexringOuter, HEXRING_OUTER + HEXRING_OUTER_PER_STACK, 'one stack extends the outer edge');
  g.update(1 / 60, {});
  assert.equal(g.player.hexringCd, HEXRING_COOLDOWN, 'hexring fires inside the extended outer edge');
  assert.equal(east.hp, 99 - HEXRING_DAMAGE, 'edge enemy inside the extended edge takes HEXRING_DAMAGE');
  assert.equal(north.hp, 99 - HEXRING_DAMAGE, 'perpendicular enemy inside the extended edge takes HEXRING_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'hexring' && ev.hit === 2), 'hexring emits hit 2 with Sunhexring');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().hexringOuter, HEXRING_OUTER + 2 * HEXRING_OUTER_PER_STACK, 'outer edge extends per stack');
});

test('Ember Octring hits enemies in its thin octagonal annulus, sparing inner, diagonal-corner and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // (165,0) and (0,165) sit on the ring edges (oct distance 165).
  // (140,140) is Euclidean ~198 yet oct 280, and (165,-165) is oct
  // 330: both diagonal corners cut off, unlike Hexring (which keeps
  // the anti-diagonal) and Shell (Euclidean band). (90,0) and (140,0)
  // are inside OCTRING_INNER, (255,0) beyond the outer edge (240+13).
  const east = mk(165, 0), north = mk(0, 165), corner = mk(165, -165), diag = mk(140, 140), inner = mk(90, 0), innerEdge = mk(140, 0), out = mk(255, 0);
  g.enemies.push(east, north, corner, diag, inner, innerEdge, out);
  g.update(1 / 60, {});
  assert.equal(g.player.octringCd, OCTRING_COOLDOWN, 'octring sets its cooldown');
  assert.equal(g.derivedStats().octringOuter, OCTRING_OUTER, 'no Sunoctring stack: base outer range');
  assert.ok(g.player.charge <= 100 - OCTRING_COST, 'octring spends OCTRING_COST');
  assert.equal(g.octringFlash, OCTRING_FLASH_DURATION, 'octring sets its flash');
  assert.equal(east.hp, 99 - OCTRING_DAMAGE, 'edge enemy takes OCTRING_DAMAGE');
  assert.equal(north.hp, 99 - OCTRING_DAMAGE, 'perpendicular edge enemy takes OCTRING_DAMAGE');
  assert.equal(corner.hp, 99, 'anti-diagonal corner cut off by the oct metric untouched');
  assert.equal(diag.hp, 99, 'diagonal corner cut off by the oct metric untouched');
  assert.equal(inner.hp, 99, 'enemy inside the inner edge untouched');
  assert.equal(innerEdge.hp, 99, 'enemy on the inner edge untouched');
  assert.equal(out.hp, 99, 'enemy beyond the outer edge untouched');
  const ev = g.drainEvents().find((e) => e.type === 'octring');
  assert.equal(ev?.hit, 2, 'octring reports two hits');
});

test('Ember Octring waits while the pulse is ready, on cooldown, below OCTRING_COST, or fewer than OCTRING_MIN enemies crowd the ring', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.octringCd, 0, 'octring waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.octringCd = 1; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.octringCd, 1 - 1 / 60, 'octring waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = OCTRING_COST - 1; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.octringCd, 0, 'octring waits below OCTRING_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 165, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.octringCd, 0, 'octring waits with only one enemy in the ring');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 90, 0), mk(g, 0, 90));
  g.update(1 / 60, {});
  assert.equal(g.player.octringCd, 0, 'octring waits when the pair is inside the inner edge');
});

test('Sunoctring: each stack extends the Ember Octring outer edge', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
    if (stacks > 0) g.boonCounts['sunoctring'] = stacks;
    g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99; // Q45: widened annuli reach 260px
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Oct distance 260: beyond the base outer edge (240 + 13 = 253)
    // but inside one stack (255 + 13 = 268).
    const east = mk(260, 0), north = mk(0, 260);
    g.enemies.push(east, north);
    return { g, east, north };
  };
  let { g, east, north } = setup(0);
  assert.equal(g.derivedStats().octringOuter, OCTRING_OUTER, 'no Sunoctring stack: base outer range');
  g.update(1 / 60, {});
  assert.equal(g.player.octringCd, 0, 'octring waits: pair sits outside the base outer edge');
  assert.equal(east.hp, 99, 'outer enemy untouched without Sunoctring');
  assert.equal(north.hp, 99, 'perpendicular outer enemy untouched without Sunoctring');
  ({ g, east, north } = setup(1));
  assert.equal(g.derivedStats().octringOuter, OCTRING_OUTER + OCTRING_OUTER_PER_STACK, 'one stack extends the outer edge');
  g.update(1 / 60, {});
  assert.equal(g.player.octringCd, OCTRING_COOLDOWN, 'octring fires inside the extended outer edge');
  assert.equal(east.hp, 99 - OCTRING_DAMAGE, 'edge enemy inside the extended edge takes OCTRING_DAMAGE');
  assert.equal(north.hp, 99 - OCTRING_DAMAGE, 'perpendicular enemy inside the extended edge takes OCTRING_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'octring' && ev.hit === 2), 'octring emits hit 2 with Sunoctring');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().octringOuter, OCTRING_OUTER + 2 * OCTRING_OUTER_PER_STACK, 'outer edge extends per stack');
});

test('Sundecagon: each stack extends the Ember Decagon outer edge', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
    if (stacks > 0) g.boonCounts['sundecagon'] = stacks;
    g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99; // Q44: widened annuli reach 212px
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Dec distance 240: beyond the base outer edge (220 + 13 = 233)
    // but inside one stack (235 + 13 = 248).
    const east = mk(240, 0), north = mk(0, 240);
    g.enemies.push(east, north);
    return { g, east, north };
  };
  let { g, east, north } = setup(0);
  assert.equal(g.derivedStats().decagonOuter, DECAGON_OUTER, 'no Sundecagon stack: base outer range');
  g.update(1 / 60, {});
  assert.equal(g.player.decagonCd, 0, 'decagon waits: pair sits outside the base outer edge');
  assert.equal(east.hp, 99, 'outer enemy untouched without Sundecagon');
  assert.equal(north.hp, 99, 'perpendicular outer enemy untouched without Sundecagon');
  ({ g, east, north } = setup(1));
  assert.equal(g.derivedStats().decagonOuter, DECAGON_OUTER + DECAGON_OUTER_PER_STACK, 'one stack extends the outer edge');
  g.update(1 / 60, {});
  assert.equal(g.player.decagonCd, DECAGON_COOLDOWN, 'decagon fires inside the extended outer edge');
  assert.equal(east.hp, 99 - DECAGON_DAMAGE, 'edge enemy inside the extended edge takes DECAGON_DAMAGE');
  assert.equal(north.hp, 99 - DECAGON_DAMAGE, 'perpendicular enemy inside the extended edge takes DECAGON_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'decagon' && ev.hit === 2), 'decagon emits hit 2 with Sundecagon');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().decagonOuter, DECAGON_OUTER + 2 * DECAGON_OUTER_PER_STACK, 'outer edge extends per stack');
});

test('Sundodecagon: each stack extends the Ember Dodecagon outer edge', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
    if (stacks > 0) g.boonCounts['sundodecagon'] = stacks;
    g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99; // Q44: widened annuli reach 212px
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Dodec distance 235: beyond the base outer edge (Q44: 220 + 13 =
    // 233) but inside one stack (235 + 13 = 248).
    const east = mk(235, 0), north = mk(0, 235);
    g.enemies.push(east, north);
    return { g, east, north };
  };
  let { g, east, north } = setup(0);
  assert.equal(g.derivedStats().dodecagonOuter, DODECAGON_OUTER, 'no Sundodecagon stack: base outer range');
  g.update(1 / 60, {});
  assert.equal(g.player.dodecagonCd, 0, 'dodecagon waits: pair sits outside the base outer edge');
  assert.equal(east.hp, 99, 'outer enemy untouched without Sundodecagon');
  assert.equal(north.hp, 99, 'perpendicular outer enemy untouched without Sundodecagon');
  ({ g, east, north } = setup(1));
  assert.equal(g.derivedStats().dodecagonOuter, DODECAGON_OUTER + DODECAGON_OUTER_PER_STACK, 'one stack extends the outer edge');
  g.update(1 / 60, {});
  assert.equal(g.player.dodecagonCd, DODECAGON_COOLDOWN, 'dodecagon fires inside the extended outer edge');
  assert.equal(east.hp, 99 - DODECAGON_DAMAGE, 'edge enemy inside the extended edge takes DODECAGON_DAMAGE');
  assert.equal(north.hp, 99 - DODECAGON_DAMAGE, 'perpendicular enemy inside the extended edge takes DODECAGON_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'dodecagon' && ev.hit === 2), 'dodecagon emits hit 2 with Sundodecagon');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().dodecagonOuter, DODECAGON_OUTER + 2 * DODECAGON_OUTER_PER_STACK, 'outer edge extends per stack');
});

test('Ember Decagon hits enemies in its thin decagonal annulus, sparing inner, corner and out-of-range ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // (165,0) and (0,165) sit in the ring (dec distance 165 / ~157).
  // (110,110) is dec distance ~154: inside, unlike Octring's four
  // strips. (190,190) and (190,-190) are dec distance ~266: both
  // diagonal corners cut off. (90,0) and (140,0) are inside
  // DECAGON_INNER, (235,0) beyond the outer edge (220 + 13).
  const east = mk(165, 0), north = mk(0, 165), diag = mk(110, 110), corner = mk(190, -190), corner2 = mk(190, 190), inner = mk(90, 0), innerEdge = mk(140, 0), out = mk(235, 0);
  g.enemies.push(east, north, diag, corner, corner2, inner, innerEdge, out);
  g.update(1 / 60, {});
  assert.equal(g.player.decagonCd, DECAGON_COOLDOWN, 'decagon sets its cooldown');
  assert.equal(g.derivedStats().decagonOuter, DECAGON_OUTER, 'no Sundecagon stack: base outer range');
  assert.ok(g.player.charge <= 100 - DECAGON_COST, 'decagon spends DECAGON_COST');
  assert.equal(g.decagonFlash, DECAGON_FLASH_DURATION, 'decagon sets its flash');
  assert.equal(east.hp, 99 - DECAGON_DAMAGE, 'edge enemy takes DECAGON_DAMAGE');
  assert.equal(north.hp, 99 - DECAGON_DAMAGE, 'perpendicular enemy takes DECAGON_DAMAGE');
  assert.equal(diag.hp, 99 - DECAGON_DAMAGE, 'near-diagonal enemy inside the dec metric takes DECAGON_DAMAGE');
  assert.equal(corner.hp, 99, 'anti-diagonal corner cut off by the dec metric untouched');
  assert.equal(corner2.hp, 99, 'diagonal corner cut off by the dec metric untouched');
  assert.equal(inner.hp, 99, 'enemy inside the inner edge untouched');
  assert.equal(innerEdge.hp, 99, 'enemy on the inner edge untouched');
  assert.equal(out.hp, 99, 'enemy beyond the outer edge untouched');
  const ev = g.drainEvents().find((e) => e.type === 'decagon');
  assert.equal(ev?.hit, 3, 'decagon reports three hits');
});

test('Ember Decagon waits while the pulse is ready, on cooldown, below DECAGON_COST, or fewer than DECAGON_MIN enemies crowd the ring', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.decagonCd, 0, 'decagon waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.decagonCd = 1; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.decagonCd, 1 - 1 / 60, 'decagon waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = DECAGON_COST - 1; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.decagonCd, 0, 'decagon waits below DECAGON_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 165, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.decagonCd, 0, 'decagon waits with only one enemy in the ring');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 90, 0), mk(g, 0, 90));
  g.update(1 / 60, {});
  assert.equal(g.player.decagonCd, 0, 'decagon waits when the pair is inside the inner edge');
});

test('Ember Dodecagon hits enemies in its thin dodecagonal annulus, sparing inner, diagonal-inside and corner ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.tetradecagonCd = 99; g.player.hexadecagonCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // (165,0) and (0,165) sit in the ring (dodec distance 165). (110,110)
  // is dodec distance ~150: inside. (101,101) is dec distance ~141
  // but dodec distance ~138: below DODECAGON_INNER, unlike Decagon.
  // (185,185) and (185,-185) are dodec distance ~253: both diagonal
  // corners cut off (Q44: outer edge is now 220 + 13). (90,0) and
  // (140,0) are inside DODECAGON_INNER, (235,0) beyond the outer edge.
  const east = mk(165, 0), north = mk(0, 165), diag = mk(110, 110), decOnly = mk(101, 101), corner = mk(185, -185), corner2 = mk(185, 185), inner = mk(90, 0), innerEdge = mk(140, 0), out = mk(235, 0);
  g.enemies.push(east, north, diag, decOnly, corner, corner2, inner, innerEdge, out);
  g.update(1 / 60, {});
  assert.equal(g.player.dodecagonCd, DODECAGON_COOLDOWN, 'dodecagon sets its cooldown');
  assert.equal(g.derivedStats().dodecagonOuter, DODECAGON_OUTER, 'no Sundodecagon stack: base outer range');
  assert.ok(g.player.charge <= 100 - DODECAGON_COST, 'dodecagon spends DODECAGON_COST');
  assert.equal(g.dodecagonFlash, DODECAGON_FLASH_DURATION, 'dodecagon sets its flash');
  assert.equal(east.hp, 99 - DODECAGON_DAMAGE, 'edge enemy takes DODECAGON_DAMAGE');
  assert.equal(north.hp, 99 - DODECAGON_DAMAGE, 'perpendicular enemy takes DODECAGON_DAMAGE');
  assert.equal(diag.hp, 99 - DODECAGON_DAMAGE, 'near-diagonal enemy inside the dodec metric takes DODECAGON_DAMAGE');
  assert.equal(decOnly.hp, 99, 'diagonal point inside Decagon but below DODECAGON_INNER untouched');
  assert.equal(corner.hp, 99, 'anti-diagonal corner cut off by the dodec metric untouched');
  assert.equal(corner2.hp, 99, 'diagonal corner cut off by the dodec metric untouched');
  assert.equal(inner.hp, 99, 'enemy inside the inner edge untouched');
  assert.equal(innerEdge.hp, 99, 'enemy on the inner edge untouched');
  assert.equal(out.hp, 99, 'enemy beyond the outer edge untouched');
  const ev = g.drainEvents().find((e) => e.type === 'dodecagon');
  assert.equal(ev?.hit, 3, 'dodecagon reports three hits');
});

test('Ember Dodecagon waits while the pulse is ready, on cooldown, below DODECAGON_COST, or fewer than DODECAGON_MIN enemies crowd the ring', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.dodecagonCd, 0, 'dodecagon waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.dodecagonCd = 1; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.dodecagonCd, 1 - 1 / 60, 'dodecagon waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = DODECAGON_COST - 1; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.dodecagonCd, 0, 'dodecagon waits below DODECAGON_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 165, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.dodecagonCd, 0, 'dodecagon waits with only one enemy in the ring');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 90, 0), mk(g, 0, 90));
  g.update(1 / 60, {});
  assert.equal(g.player.dodecagonCd, 0, 'dodecagon waits when the pair is inside the inner edge');
});

test('Ember Tetradecagon hits enemies in its thin tetradecagonal annulus, sparing inner and corner ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.hexadecagonCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // (165,0) and (0,165) sit in the ring (tetra distance 165 and ~161).
  // (110,110) is tetra distance ~155: inside. (101,101) is tetra
  // distance ~142 but dodec distance ~138: inside here, unlike
  // Dodecagon. (165,165) and (165,-165) are tetra distance ~232:
  // both diagonal corners cut off. (90,0) and (140,0) are inside
  // TETRADECAGON_INNER, (212,0) beyond the outer edge (190 + 13).
  const east = mk(165, 0), north = mk(0, 165), diag = mk(110, 110), dodecInside = mk(101, 101), corner = mk(185, -185), corner2 = mk(185, 185), inner = mk(90, 0), innerEdge = mk(140, 0), out = mk(235, 0);
  g.enemies.push(east, north, diag, dodecInside, corner, corner2, inner, innerEdge, out);
  g.update(1 / 60, {});
  assert.equal(g.player.tetradecagonCd, TETRADECAGON_COOLDOWN, 'tetradecagon sets its cooldown');
  assert.equal(g.derivedStats().tetradecagonOuter, TETRADECAGON_OUTER, 'no Suntetradecagon stack: base outer range');
  assert.ok(g.player.charge <= 100 - TETRADECAGON_COST, 'tetradecagon spends TETRADECAGON_COST');
  assert.equal(g.tetradecagonFlash, TETRADECAGON_FLASH_DURATION, 'tetradecagon sets its flash');
  assert.equal(east.hp, 99 - TETRADECAGON_DAMAGE, 'edge enemy takes TETRADECAGON_DAMAGE');
  assert.equal(north.hp, 99 - TETRADECAGON_DAMAGE, 'perpendicular enemy takes TETRADECAGON_DAMAGE');
  assert.equal(diag.hp, 99 - TETRADECAGON_DAMAGE, 'near-diagonal enemy inside the tetra metric takes TETRADECAGON_DAMAGE');
  assert.equal(dodecInside.hp, 99 - TETRADECAGON_DAMAGE, 'diagonal point inside Dodecagon inner edge but inside tetra ring takes damage');
  assert.equal(corner.hp, 99, 'anti-diagonal corner cut off by the tetra metric untouched');
  assert.equal(corner2.hp, 99, 'diagonal corner cut off by the tetra metric untouched');
  assert.equal(inner.hp, 99, 'enemy inside the inner edge untouched');
  assert.equal(innerEdge.hp, 99, 'enemy on the inner edge untouched');
  assert.equal(out.hp, 99, 'enemy beyond the outer edge untouched');
  const ev = g.drainEvents().find((e) => e.type === 'tetradecagon');
  assert.equal(ev?.hit, 4, 'tetradecagon reports four hits');
});

test('Ember Tetradecagon waits while the pulse is ready, on cooldown, below TETRADECAGON_COST, or fewer than TETRADECAGON_MIN enemies crowd the ring', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.tetradecagonCd, 0, 'tetradecagon waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.tetradecagonCd = 1; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.tetradecagonCd, 1 - 1 / 60, 'tetradecagon waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = TETRADECAGON_COST - 1; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.tetradecagonCd, 0, 'tetradecagon waits below TETRADECAGON_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 165, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.tetradecagonCd, 0, 'tetradecagon waits with only one enemy in the ring');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 90, 0), mk(g, 0, 90));
  g.update(1 / 60, {});
  assert.equal(g.player.tetradecagonCd, 0, 'tetradecagon waits when the pair is inside the inner edge');
});

test('Ember Hexadecagon hits enemies in its thin hexadecagonal annulus, sparing inner and corner ones', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
  const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  // (165,0) and (0,165) sit in the ring (hexa distance 165). (110,110)
  // is hexa distance ~155: inside. (118,79) is tetra distance ~141
  // but hexa distance ~139: inside Tetradecagon, below the hexa inner
  // edge. (165,165) and (165,-165) are hexa distance ~232: both
  // diagonal corners cut off. (90,0) and (140,0) are inside
  // HEXADECAOGON_INNER, (212,0) beyond the outer edge (190 + 13).
  const east = mk(165, 0), north = mk(0, 165), diag = mk(110, 110), tetraInside = mk(118, 79), corner = mk(185, -185), corner2 = mk(185, 185), inner = mk(90, 0), innerEdge = mk(140, 0), out = mk(235, 0);
  g.enemies.push(east, north, diag, tetraInside, corner, corner2, inner, innerEdge, out);
  g.update(1 / 60, {});
  assert.equal(g.player.hexadecagonCd, HEXADECAOGON_COOLDOWN, 'hexadecagon sets its cooldown');
  assert.equal(g.derivedStats().hexadecagonOuter, HEXADECAOGON_OUTER, 'no Sunhexadecagon stack: base outer range');
  assert.ok(g.player.charge <= 100 - HEXADECAOGON_COST, 'hexadecagon spends HEXADECAOGON_COST');
  assert.equal(g.hexadecagonFlash, HEXADECAOGON_FLASH_DURATION, 'hexadecagon sets its flash');
  assert.equal(east.hp, 99 - HEXADECAOGON_DAMAGE, 'edge enemy takes HEXADECAOGON_DAMAGE');
  assert.equal(north.hp, 99 - HEXADECAOGON_DAMAGE, 'perpendicular enemy takes HEXADECAOGON_DAMAGE');
  assert.equal(diag.hp, 99 - HEXADECAOGON_DAMAGE, 'near-diagonal enemy inside the hexa metric takes HEXADECAOGON_DAMAGE');
  assert.equal(tetraInside.hp, 99, 'point inside Tetradecagon ring but below hexa inner edge untouched');
  assert.equal(corner.hp, 99, 'anti-diagonal corner cut off by the hexa metric untouched');
  assert.equal(corner2.hp, 99, 'diagonal corner cut off by the hexa metric untouched');
  assert.equal(inner.hp, 99, 'enemy inside the inner edge untouched');
  assert.equal(innerEdge.hp, 99, 'enemy on the inner edge untouched');
  assert.equal(out.hp, 99, 'enemy beyond the outer edge untouched');
  const ev = g.drainEvents().find((e) => e.type === 'hexadecagon');
  assert.equal(ev?.hit, 3, 'hexadecagon reports three hits');
});

test('Ember Hexadecagon waits while the pulse is ready, on cooldown, below HEXADECAOGON_COST, or fewer than HEXADECAOGON_MIN enemies crowd the ring', () => {
  const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.tetradecagonCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; return g; };
  let g = fresh(); g.player.pulseCd = 0; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.hexadecagonCd, 0, 'hexadecagon waits while the pulse is ready');
  g = fresh(); g.player.pulseCd = 1; g.player.hexadecagonCd = 1; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.hexadecagonCd, 1 - 1 / 60, 'hexadecagon waits on cooldown');
  g = fresh(); g.player.pulseCd = 1; g.player.charge = HEXADECAOGON_COST - 1; g.enemies.push(mk(g, 165, 0), mk(g, 0, 165));
  g.update(1 / 60, {});
  assert.equal(g.player.hexadecagonCd, 0, 'hexadecagon waits below HEXADECAOGON_COST');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 165, 0));
  g.update(1 / 60, {});
  assert.equal(g.player.hexadecagonCd, 0, 'hexadecagon waits with only one enemy in the ring');
  g = fresh(); g.player.pulseCd = 1; g.enemies.push(mk(g, 90, 0), mk(g, 0, 90));
  g.update(1 / 60, {});
  assert.equal(g.player.hexadecagonCd, 0, 'hexadecagon waits when the pair is inside the inner edge');
});

test('Suntetradecagon: each stack extends the Ember Tetradecagon outer edge', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.player.flareCd = 99; g.player.lashCd = 99; g.player.sunfallCd = 99; g.player.tetherCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.ringCd = 99; g.player.crossCd = 99; g.player.backdraftCd = 99; g.player.flankCd = 99; g.player.arcCd = 99; g.player.xCd = 99; g.player.envelopCd = 99; g.player.breakerCd = 99; g.player.farfallCd = 99; g.player.scourCd = 99; g.player.tailCd = 99; g.player.wakeCd = 99; g.player.pincerCd = 99; g.player.diamondCd = 99; g.player.squareCd = 99; g.player.hexCd = 99; g.player.octagonCd = 99; g.player.shellCd = 99; g.player.starCd = 99; g.player.rhombusCd = 99; g.player.crescentCd = 99; g.player.eclipseCd = 99; g.player.diagonalCd = 99; g.player.broadsideCd = 99; g.player.frameCd = 99; g.player.hexringCd = 99; g.player.octringCd = 99; g.player.decagonCd = 99; g.player.dodecagonCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99;
    if (stacks > 0) g.boonCounts['suntetradecagon'] = stacks;
    g.player.dodecagonCd = 99; g.player.hexadecagonCd = 99; // Q44: widened annuli reach 212px
    const mk = (dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    // Tetra distance 235: beyond the base outer edge (Q44: 220 + 13 =
    // 233) but inside one stack (235 + 13 = 248).
    const east = mk(235, 0), north = mk(0, 235);
    g.enemies.push(east, north);
    return { g, east, north };
  };
  let { g, east, north } = setup(0);
  assert.equal(g.derivedStats().tetradecagonOuter, TETRADECAGON_OUTER, 'no Suntetradecagon stack: base outer range');
  g.update(1 / 60, {});
  assert.equal(g.player.tetradecagonCd, 0, 'tetradecagon waits: pair sits outside the base outer edge');
  assert.equal(east.hp, 99, 'outer enemy untouched without Suntetradecagon');
  assert.equal(north.hp, 99, 'perpendicular outer enemy untouched without Suntetradecagon');
  ({ g, east, north } = setup(1));
  assert.equal(g.derivedStats().tetradecagonOuter, TETRADECAGON_OUTER + TETRADECAGON_OUTER_PER_STACK, 'one stack extends the outer edge');
  g.update(1 / 60, {});
  assert.equal(g.player.tetradecagonCd, TETRADECAGON_COOLDOWN, 'tetradecagon fires inside the extended outer edge');
  assert.equal(east.hp, 99 - TETRADECAGON_DAMAGE, 'edge enemy inside the extended edge takes TETRADECAGON_DAMAGE');
  assert.equal(north.hp, 99 - TETRADECAGON_DAMAGE, 'perpendicular enemy inside the extended edge takes TETRADECAGON_DAMAGE');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'tetradecagon' && ev.hit === 2), 'tetradecagon emits hit 2 with Suntetradecagon');
  ({ g } = setup(2));
  assert.equal(g.derivedStats().tetradecagonOuter, TETRADECAGON_OUTER + 2 * TETRADECAGON_OUTER_PER_STACK, 'outer edge extends per stack');
});

test('Sunpiercer: each stack adds one more weakened Lash target, weakest first', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1; g.player.flareCd = 99;
    if (stacks > 0) g.boonCounts['sunpiercer'] = stacks;
    const mk = (dx, hp) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    const a = mk(60, 1), b = mk(90, 2), c = mk(70, 2), d = mk(50, 3);
    g.enemies.push(a, b, c, d);
    return { g, a, b, c, d };
  };
  let { g, a, b, c, d } = setup(1); // 2 targets: hp 1, then nearest hp 2 (c at 70)
  g.update(1 / 60, {});
  assert.equal(a.hp, -1, 'weakest target hit');
  assert.equal(c.hp, 0, 'second target is the nearest hp-2 enemy');
  assert.equal(b.hp, 2, 'farther hp-2 enemy untouched with one stack');
  assert.equal(d.hp, 3, 'enemy above LASH_MAX_HP untouched');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'lash' && ev.hit === 2), 'lash emits hit 2');
  ({ g, a, b, c, d } = setup(2)); // 3 targets
  g.update(1 / 60, {});
  assert.equal(b.hp, 0, 'second stack reaches the third weakened enemy');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'lash' && ev.hit === 3), 'lash emits hit 3');
});

test('Ember Reprisal bursts on a landed hit and gates on cooldown, charge, range, survival', () => {
  const mk = (g, dx, hp = 99) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp, maxHp: hp, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const fresh = () => { const g = new Game(31); g.startGame(); g.spawnQueue = []; g.enemies = []; g.player.charge = 100; g.player.invuln = 0; g.player.dashTime = 0; return g; };
  // Landed hit: attacker and neighbour in range take REPRISAL_DAMAGE,
  // a far enemy does not; charge and cooldown are consumed.
  let g = fresh();
  const attacker = mk(g, 60), neighbour = mk(g, 100), far = mk(g, REPRISAL_RADIUS + 40);
  g.enemies.push(attacker, neighbour, far);
  assert.equal(g.hurtPlayer(1, attacker.x, attacker.y), true);
  assert.equal(attacker.hp, 99 - REPRISAL_DAMAGE, 'attacker takes the burst');
  assert.equal(neighbour.hp, 99 - REPRISAL_DAMAGE, 'neighbour in radius takes the burst');
  assert.equal(far.hp, 99, 'enemy beyond REPRISAL_RADIUS is untouched');
  assert.equal(g.player.reprisalCd, REPRISAL_COOLDOWN, 'reprisal sets its cooldown');
  assert.equal(g.player.charge, 100 - 8 - REPRISAL_COST, 'hurt drain plus reprisal cost');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'reprisal' && ev.hit === 2), 'reprisal emits hit count');
  // On cooldown: a second landed hit bursts nothing.
  g.player.invuln = 0;
  assert.equal(g.hurtPlayer(1, attacker.x, attacker.y), true);
  assert.equal(attacker.hp, 99 - REPRISAL_DAMAGE, 'no second burst on cooldown');
  assert.equal(g.player.reprisalCd, REPRISAL_COOLDOWN, 'cooldown not reset by a blocked burst');
  // Below cost: no burst, no cooldown.
  g = fresh(); g.player.charge = 8 + REPRISAL_COST - 1; // hurt drain leaves < REPRISAL_COST
  const near = mk(g, 60); g.enemies.push(near);
  g.hurtPlayer(1, near.x, near.y);
  assert.equal(near.hp, 99, 'no burst below REPRISAL_COST');
  assert.equal(g.player.reprisalCd, 0, 'no cooldown when the gate fails');
  // Nothing in range: a hit with no enemy nearby wastes no charge.
  g = fresh(); g.hurtPlayer(1, g.player.x + 200, g.player.y);
  assert.equal(g.player.charge, 92, 'no burst cost when nothing is in range');
  assert.equal(g.player.reprisalCd, 0, 'no cooldown when nothing is in range');
  // Lethal hit: the run ends, no burst.
  g = fresh(); g.player.hp = 1;
  const killer = mk(g, 60); g.enemies.push(killer);
  g.hurtPlayer(1, killer.x, killer.y);
  assert.equal(g.state, 'gameover', 'lethal hit ends the run');
  assert.equal(killer.hp, 99, 'no burst on a lethal hit');
});

test('Counterflare: each stack widens the Ember Reprisal burst', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = []; g.enemies = [];
    g.player.charge = 100; g.player.invuln = 0; g.player.dashTime = 0;
    if (stacks > 0) g.boonCounts['counterflare'] = stacks;
    const mk = (dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    const attacker = mk(60);
    // 140px out: beyond the base burst after the hurt knockback pushes
    // the player away, inside the burst with one widened stack.
    const outer = mk(140);
    g.enemies.push(attacker, outer);
    return { g, attacker, outer };
  };
  let { g, attacker, outer } = setup(0);
  assert.equal(g.derivedStats().reprisalRadius, REPRISAL_RADIUS, 'no stack: base burst radius');
  g.hurtPlayer(1, attacker.x, attacker.y);
  assert.equal(attacker.hp, 99 - REPRISAL_DAMAGE, 'attacker still takes the burst');
  assert.equal(outer.hp, 99, 'outer enemy outside the base burst is untouched');
  ({ g, attacker, outer } = setup(1));
  assert.equal(g.derivedStats().reprisalRadius, REPRISAL_RADIUS + REPRISAL_RADIUS_PER_STACK, 'one stack widens the burst');
  g.hurtPlayer(1, attacker.x, attacker.y);
  assert.equal(outer.hp, 99 - REPRISAL_DAMAGE, 'outer enemy inside the widened burst takes damage');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'reprisal' && ev.hit === 2), 'reprisal emits hit 2 with Counterflare');
});

test('Chain Spark: chains to one neighbour, Arc Web adds hops (L-058)', () => {
  const setup = (arcWeb) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 0;
    if (arcWeb) g.boonCounts['arc-web'] = arcWeb;
    const mk = (dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    const a = mk(150), b = mk(200), c = mk(250);
    g.enemies.push(a, b, c);
    return { g, a, b, c };
  };
  let { g, a, b, c } = setup(0);
  assert.equal(g.derivedStats().sparkChains, SPARK_CHAINS, 'no stack: base chain count');
  g.update(1 / 60, {});
  assert.equal(a.hp, 99 - SPARK_DAMAGE, 'nearest enemy takes full spark damage');
  assert.equal(b.hp, 99 - SPARK_DAMAGE * SPARK_CHAIN_DAMAGE_MULT, 'chain takes decayed damage');
  assert.equal(c.hp, 99, 'one chain hop only without Arc Web');
  assert.ok(g.player.sparkCd > 0 && g.player.charge < 100, 'spark sets cooldown and spends charge');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'spark' && ev.hit === 2), 'spark emits hit count');
  // Arc Web: +1 hop per stack, so all three are hit. Farthest-first
  // (Q30): the knocked-back primary sits at +162, so c (88px) hops
  // first with full spaced damage and b (62px from c) follows, also
  // spaced, instead of the old nearest-first decay order.
  ({ g, a, b, c } = setup(1));
  assert.equal(g.derivedStats().sparkChains, SPARK_CHAINS + 1, 'one Arc Web stack adds a hop');
  g.update(1 / 60, {});
  assert.equal(c.hp, 99 - SPARK_DAMAGE, 'farthest hop first: full spaced damage');
  assert.equal(b.hp, 99 - SPARK_DAMAGE, 'second hop also spaced: full damage');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'spark' && ev.hit === 3), 'two hops hit three enemies');
});

test('Chain Spark does not fire on cooldown, below SPARK_COST, out of range, or on a pulse step', () => {
  const fresh = () => {
    const g = new Game(31); g.startGame(); g.spawnQueue = []; g.player.charge = 100; g.player.pulseCd = 0;
    g.player.lanceCd = 99; // hold Radiant Lance: it would beam the 150px target
    g.mk = (dx) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    return g;
  };
  const mk = (g, dx) => g.mk(dx);
  let g = fresh(); g.player.sparkCd = 1; g.enemies.push(mk(g, 150));
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 99, 'no spark on cooldown');
  g = fresh(); g.player.charge = 5; g.enemies.push(mk(g, 150));
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 99, 'no spark below SPARK_COST');
  assert.equal(g.player.sparkCd, 0, 'no cooldown spent below cost');
  g = fresh(); g.enemies.push(mk(g, 500));
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 99, 'no spark out of range');
  g = fresh(); g.enemies.push(mk(g, 50));
  g.update(1 / 60, {});
  assert.equal(g.enemies[0].hp, 96, 'pulse fires instead on a pulse-ready in-range step');
  assert.equal(g.player.sparkCd, 0, 'spark does not fire on the pulse step');
});

test('Echo Pulse: delay scales with stacks, 0 without a stack (L-057)', () => {
  const g = new Game(1); g.startGame();
  assert.equal(g.derivedStats().echoDelay, 0, 'no stack: no echo');
  assert.equal(g.derivedStats().echoDamageMult, 0.5);
  g.boonCounts['echo-pulse'] = 1;
  assert.equal(g.derivedStats().echoDelay, ECHO_DELAY, 'first stack: full delay');
  g.boonCounts['echo-pulse'] = 4;
  assert.ok(Math.abs(g.derivedStats().echoDelay - ECHO_DELAY * Math.pow(ECHO_DELAY_PER_STACK, 3)) < 1e-9,
    'extra stacks shorten the delay compounding');
});

test('Reverberation: Echo Pulse evolves at 3 stacks into two echoes (L-017)', () => {
  assert.equal(new Game(1).derivedStats().echoCount, 0, 'fresh game: no echo');
  const g2 = new Game(1); g2.boonCounts['echo-pulse'] = 2;
  assert.equal(g2.derivedStats().echoCount, 1, 'below threshold: one echo');
  const g3 = new Game(1); g3.boonCounts['echo-pulse'] = 3;
  assert.equal(g3.derivedStats().echoCount, REVERBERATION_ECHOES, 'at threshold: two echoes');
  // Evolution event fires exactly once, on the threshold pick.
  const ge = new Game(5); ge.startGame();
  for (let i = 0; i < 4; i++) {
    ge.applyBoon('echo-pulse');
    const evos = ge.drainEvents().filter((e) => e.type === 'evolution');
    assert.equal(evos.length, i === REVERBERATION_MIN_STACKS - 1 ? 1 : 0, `pick ${i + 1}: evolution event`);
    if (evos.length) assert.equal(evos[0].id, 'reverberation');
  }
  // Behavioural: pulse + two echoes deal 3 + 1.5 + 1.5.
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 0;
  g.boonCounts['echo-pulse'] = 3;
  const e = { type: 'shade', x: g.player.x + 50, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  assert.equal(g.doPulse(), true);
  g.player.pulseCd = 99; g.player.flareCd = 99; // isolate the echoes
  step(g, 50); // 0.83 s > two echo delays at 3 stacks (2 * 0.35 * 0.85^2)
  assert.equal(e.hp, 93, 'pulse plus two echoes deal 3 + 1.5 + 1.5');
  assert.equal(g.drainEvents().filter((ev) => ev.type === 'echo').length, 2, 'two echo novas fired');
  assert.equal(g.pendingEcho, 0, 'echo schedule exhausted');
});

test('Echo Pulse: a pulse fires a delayed half-damage nova; no stack, no echo (L-057)', () => {
  const mk = () => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 0;
    const e = { type: 'shade', x: g.player.x + 50, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies.push(e);
    return { g, e };
  };
  // With a stack: pulse takes 3, the echo takes 1.5 more after the delay.
  let { g, e } = mk();
  g.boonCounts['echo-pulse'] = 1;
  assert.equal(g.doPulse(), true);
  assert.equal(e.hp, 96, 'pulse deals PULSE_DAMAGE');
  const chargeAfterPulse = g.player.charge;
  g.player.pulseCd = 99; g.player.flareCd = 99; // isolate the echo
  step(g, 30); // 0.5 s > ECHO_DELAY
  assert.equal(e.hp, 94.5, 'echo deals half pulse damage');
  assert.ok(g.player.charge > chargeAfterPulse - 2, 'echo costs no charge (only drain)');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'echo' && ev.hit === 1), 'echo emits hit count');
  // Without a stack the same window deals nothing more.
  ({ g, e } = mk());
  assert.equal(g.doPulse(), true);
  g.player.pulseCd = 99; g.player.flareCd = 99;
  step(g, 30);
  assert.equal(e.hp, 96, 'no stack: pulse only');
});

test('Echo Pulse: hits current positions, so knockback out of range protects (L-057)', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 0;
  g.boonCounts['echo-pulse'] = 1;
  const e = { type: 'shade', x: g.player.x + 140, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  assert.equal(g.doPulse(), true, 'pulse still reaches 140px');
  assert.equal(e.hp, 96);
  assert.ok(Math.abs(e.x - g.player.x) > 130 + 13, 'knockback pushed the enemy out of range');
  g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sunshotCd = 99; g.player.javelinCd = 99; g.player.breakerCd = 99; // hold Javelin/Breaker: isolate the echo
  step(g, 30);
  assert.equal(e.hp, 96, 'echo misses an enemy knocked out of range');
});

test('Ember Trail: duration scales with stacks, 0 without a stack (L-059)', () => {
  const g = new Game(1); g.startGame();
  assert.equal(g.derivedStats().dashTrailDuration, 0, 'no stack: no trail');
  g.boonCounts['ember-trail'] = 1;
  assert.equal(g.derivedStats().dashTrailDuration, DASH_TRAIL_DURATION, 'first stack: full duration');
  g.boonCounts['ember-trail'] = 3;
  assert.ok(Math.abs(g.derivedStats().dashTrailDuration - DASH_TRAIL_DURATION * Math.pow(DASH_TRAIL_DURATION_PER_STACK, 2)) < 1e-9,
    'extra stacks lengthen the trail compounding');
});

test('Solar Crown: crowd pulses deal bonus damage, small pulses do not (L-014)', () => {
  const setup = (stacks, count) => {
    const g = new Game(7); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 0;
    if (stacks > 0) g.boonCounts['solar-crown'] = stacks;
    const enemies = [];
    for (let i = 0; i < count; i++) {
      const e = { type: 'shade', x: g.player.x + 40 + i * 20, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
      g.enemies.push(e); enemies.push(e);
    }
    return { g, enemies };
  };
  // No stack: a crowd pulse deals only base pulse damage (3).
  let { g, enemies } = setup(0, SOLAR_CROWD_MIN);
  assert.equal(g.doPulse(), true);
  assert.ok(enemies.every((e) => e.hp === 96), 'no stack: base damage only');
  // Below the crowd threshold: no bonus even with a stack.
  ({ g, enemies } = setup(1, SOLAR_CROWD_MIN - 1));
  g.doPulse();
  assert.ok(enemies.every((e) => e.hp === 96), 'below threshold: base damage only');
  // At the threshold with one stack: base + SOLAR_BONUS_DAMAGE.
  ({ g, enemies } = setup(1, SOLAR_CROWD_MIN));
  g.doPulse();
  assert.ok(enemies.every((e) => e.hp === 96 - SOLAR_BONUS_DAMAGE), 'crowd pulse: bonus damage on each hit');
  // Two stacks: sqrt-scaled bonus, and derivedStats matches.
  ({ g, enemies } = setup(2, SOLAR_CROWD_MIN));
  assert.ok(Math.abs(g.derivedStats().solarBonusDamage - SOLAR_BONUS_DAMAGE * Math.sqrt(2)) < 1e-9);
  g.doPulse();
  assert.ok(enemies.every((e) => e.hp === 96 - SOLAR_BONUS_DAMAGE * Math.sqrt(2)), 'bonus scales with sqrt(stacks)');
  // No stack derives 0.
  assert.equal(new Game(1).derivedStats().solarBonusDamage, 0, 'fresh game: no solar bonus');
});

test('Glass Bloom: pulses charm surviving blooms; charmed blooms flee, spare the player (L-014)', () => {
  const setup = (stacks, bloomHp = 99) => {
    const g = new Game(11); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 0; g.player.flareCd = 99; g.player.sparkCd = 99;
    if (stacks > 0) g.boonCounts['glass-bloom'] = stacks;
    const bloom = { type: 'bloom', x: g.player.x + 60, y: g.player.y, radius: 14, hp: bloomHp, maxHp: bloomHp, speed: 60, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, charmTimer: 0 };
    g.enemies.push(bloom);
    return { g, bloom };
  };
  // Charm time: 0 without a stack, base at one, compounding per stack.
  assert.equal(new Game(1).derivedStats().glassBloomCharmTime, 0, 'fresh game: no charm');
  let { g, bloom } = setup(1);
  assert.equal(g.derivedStats().glassBloomCharmTime, GLASS_BLOOM_CHARM_TIME);
  assert.equal(g.doPulse(), true);
  assert.equal(bloom.charmTimer, GLASS_BLOOM_CHARM_TIME, 'pulse charms a surviving bloom');
  assert.equal(bloom.hp, 96, 'pulse damage still lands');
  // No stack: no charm.
  ({ g, bloom } = setup(0));
  g.doPulse();
  assert.equal(bloom.charmTimer, 0, 'no stack: pulse does not charm');
  // A killed bloom is never charmed (it explodes normally).
  ({ g, bloom } = setup(1, 3));
  g.doPulse();
  assert.ok(bloom.dead && !bloom.charmTimer, 'killed bloom explodes uncharmed');
  // Stacks compound the charm duration.
  ({ g, bloom } = setup(2));
  assert.ok(Math.abs(g.derivedStats().glassBloomCharmTime - GLASS_BLOOM_CHARM_TIME * GLASS_BLOOM_CHARM_PER_STACK) < 1e-9);
  g.doPulse();
  assert.equal(bloom.charmTimer, GLASS_BLOOM_CHARM_TIME * GLASS_BLOOM_CHARM_PER_STACK);
  // Charmed bloom flees (east of the player, moves further east) and
  // charm ticks down; an uncharmed one approaches.
  const flee = setup(0); flee.bloom.charmTimer = 1; flee.g.player.pulseCd = 99;
  const before = flee.bloom.x;
  flee.g.update(1 / 60, {});
  assert.ok(flee.bloom.x > before, 'charmed bloom flees the player');
  assert.ok(flee.bloom.charmTimer < 1, 'charm ticks down');
  const chase = setup(0); chase.g.player.pulseCd = 99;
  const chaseBefore = chase.bloom.x;
  chase.g.update(1 / 60, {});
  assert.ok(chase.bloom.x < chaseBefore, 'uncharmed bloom approaches');
  // Charmed bloom on top of the player deals no contact damage.
  const touch = setup(0);
  touch.bloom.x = touch.g.player.x; touch.bloom.charmTimer = 1; touch.g.player.pulseCd = 99;
  touch.g.update(1 / 60, {});
  assert.equal(touch.g.player.hp, touch.g.player.maxHp, 'charmed bloom cannot touch');
  // A charmed blast spares the player but still hurts neighbouring enemies.
  const blast = setup(0);
  blast.bloom.charmTimer = 1; blast.g.player.invuln = 0; blast.g.player.dashTime = 0;
  const neighbour = { type: 'shade', x: blast.bloom.x + 30, y: blast.bloom.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  blast.g.enemies.push(neighbour);
  blast.g.explode(blast.bloom);
  assert.equal(blast.g.player.hp, blast.g.player.maxHp, 'charmed blast spares the player');
  assert.ok(neighbour.hp < 99, 'charmed blast still hurts enemies');
});

test('Comet Heart: dash strikes deal bonus damage and knockback (L-014)', () => {
  const setup = (stacks) => {
    const g = new Game(13); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99;
    if (stacks > 0) g.boonCounts['comet-heart'] = stacks;
    const e = { type: 'shade', x: g.player.x + 20, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies.push(e);
    return { g, e, startX: e.x };
  };
  // Fresh game derives no bonus and x1 knockback.
  assert.equal(new Game(1).derivedStats().cometBonusDamage, 0);
  assert.equal(new Game(1).derivedStats().cometKnockbackMult, 1);
  // No stack: plain dash strike (DASH_DAMAGE, DASH_KNOCKBACK east).
  let { g, e, startX } = setup(0);
  g.update(1 / 60, { dx: 1, dy: 0, dash: true });
  assert.equal(e.hp, 99 - DASH_DAMAGE, 'no stack: base dash damage');
  assert.ok(Math.abs(e.x - (startX + DASH_KNOCKBACK)) < 1e-9, 'no stack: base knockback');
  // One stack: +COMET_BONUS_DAMAGE and xCOMET_KNOCKBACK_MULT knockback.
  ({ g, e, startX } = setup(1));
  assert.equal(g.derivedStats().cometBonusDamage, COMET_BONUS_DAMAGE);
  assert.equal(g.derivedStats().cometKnockbackMult, COMET_KNOCKBACK_MULT);
  g.update(1 / 60, { dx: 1, dy: 0, dash: true });
  assert.equal(e.hp, 99 - DASH_DAMAGE - COMET_BONUS_DAMAGE, 'one stack: bonus damage');
  assert.ok(Math.abs(e.x - (startX + DASH_KNOCKBACK * COMET_KNOCKBACK_MULT)) < 1e-9, 'one stack: bonus knockback');
  // Two stacks: sqrt-scaled damage, compounding knockback.
  ({ g, e, startX } = setup(2));
  assert.ok(Math.abs(g.derivedStats().cometBonusDamage - COMET_BONUS_DAMAGE * Math.sqrt(2)) < 1e-9);
  assert.ok(Math.abs(g.derivedStats().cometKnockbackMult - Math.pow(COMET_KNOCKBACK_MULT, 2)) < 1e-9);
  g.update(1 / 60, { dx: 1, dy: 0, dash: true });
  assert.ok(Math.abs(e.hp - (99 - DASH_DAMAGE - COMET_BONUS_DAMAGE * Math.sqrt(2))) < 1e-9, 'bonus damage scales with sqrt(stacks)');
  assert.ok(Math.abs(e.x - (startX + DASH_KNOCKBACK * Math.pow(COMET_KNOCKBACK_MULT, 2))) < 1e-9, 'knockback compounds per stack');
});

test('Deep Coat: a dash leaves one light puddle that slows enemies (L-014)', () => {
  const setup = (stacks) => {
    const g = new Game(17); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99;
    if (stacks > 0) g.boonCounts['deep-coat'] = stacks;
    // Parked enemy keeps the wave (and thus the dash) alive: an empty
    // spawnQueue plus no enemies would clear the wave on the first step.
    g.enemies.push({ type: 'shade', x: g.player.x + 400, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    return g;
  };
  // Fresh game derives no puddle; stacks lengthen it compounding.
  assert.equal(new Game(1).derivedStats().deepCoatDuration, 0);
  let g = setup(1);
  assert.equal(g.derivedStats().deepCoatDuration, DEEP_COAT_DURATION);
  g = setup(2);
  assert.ok(Math.abs(g.derivedStats().deepCoatDuration - DEEP_COAT_DURATION * DEEP_COAT_DURATION_PER_STACK) < 1e-9);
  // No stack: a dash leaves nothing behind.
  g = setup(0);
  g.update(1 / 60, { dx: 1, dy: 0, dash: true });
  step(g, 15);
  assert.equal(g.puddles.length, 0, 'no stack: dash leaves no puddle');
  // One stack: exactly one puddle at the dash end, lasting its duration.
  g = setup(1);
  g.update(1 / 60, { dx: 1, dy: 0, dash: true });
  step(g, 15);
  assert.equal(g.puddles.length, 1, 'a dash leaves exactly one puddle');
  assert.equal(g.puddles[0].maxLife, DEEP_COAT_DURATION);
  const puddle = { ...g.puddles[0] };
  // An enemy standing in the puddle (beyond the lantern, charge 0) moves
  // at DEEP_COAT_SLOW_MULT of its speed; a Pyre in the same spot does not.
  // The player steps away first: on the puddle it would sit exactly on
  // the enemies, and coincident enemies drift east instead of chasing.
  g.player.x -= 200;
  g.player.charge = 0;
  const shade = { type: 'shade', x: puddle.x, y: puddle.y, radius: 13, hp: 99, maxHp: 99, speed: 100, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(shade);
  // Offset 30px (still inside the puddle, radii sum 26, so no separation shove).
  const pyre = { type: 'pyre', x: puddle.x + 30, y: puddle.y, radius: 13, hp: 99, maxHp: 99, speed: 100, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(pyre);
  const shadeX = shade.x, pyreX = pyre.x;
  g.update(1 / 60, {});
  assert.ok(Math.abs((shadeX - shade.x) - 100 * DEEP_COAT_SLOW_MULT / 60) < 1e-9, 'puddle slows a shade');
  assert.ok(Math.abs((pyreX - pyre.x) - 100 / 60) < 1e-9, 'Pyre ignores the puddle');
  // Puddles expire after their duration (parked enemy keeps the wave alive).
  step(g, Math.ceil(DEEP_COAT_DURATION * 60) + 30);
  assert.equal(g.puddles.length, 0, 'puddle expires after its duration');
});

test('Nova Heart: Bright Pulse evolves at 3 stacks and leaves a burning ring (L-017)', () => {
  assert.equal(new Game(1).derivedStats().novaRingDps, 0, 'fresh game: no ring');
  const g2 = new Game(1); g2.boonCounts['bright-pulse'] = 2;
  assert.equal(g2.derivedStats().novaRingDps, 0, 'below threshold: no ring');
  const g3 = new Game(1); g3.boonCounts['bright-pulse'] = 3;
  assert.equal(g3.derivedStats().novaRingDps, NOVA_RING_DPS, 'at threshold: burning ring');
  // Evolution event fires exactly once, on the threshold pick.
  const ge = new Game(5); ge.startGame();
  for (let i = 0; i < 4; i++) {
    ge.applyBoon('bright-pulse');
    const evos = ge.drainEvents().filter((e) => e.type === 'evolution');
    assert.equal(evos.length, i === NOVA_MIN_STACKS - 1 ? 1 : 0, `pick ${i + 1}: evolution event`);
    if (evos.length) assert.equal(evos[0].id, 'nova-heart');
  }
  // Below threshold a pulse leaves no ring; at threshold it does, and the
  // ring burns an enemy standing inside it, then expires.
  const setup = (stacks) => {
    const g = new Game(23); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.flareCd = 99; g.player.sparkCd = 99;
    if (stacks > 0) g.boonCounts['bright-pulse'] = stacks;
    const e = { type: 'shade', x: g.player.x + 40, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies.push(e);
    // Parked far enemy so the wave survives the pulse and ring.
    g.enemies.push({ type: 'shade', x: g.player.x + 400, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    return { g, e };
  };
  let { g, e } = setup(2);
  g.update(1 / 60, {});
  assert.equal(g.rings.length, 0, 'below threshold: pulse leaves no ring');
  ({ g, e } = setup(3));
  const before = e.hp;
  g.update(1 / 60, {});
  assert.equal(g.rings.length, 1, 'at threshold: pulse leaves one ring');
  assert.equal(g.rings[0].maxLife, NOVA_RING_DURATION);
  assert.ok(e.hp < before, 'pulse hit the enemy');
  // One more step: ring burn (dps * dt) on top of no further pulse.
  const afterPulse = e.hp;
  g.update(1 / 60, {});
  assert.ok(Math.abs(afterPulse - e.hp - NOVA_RING_DPS / 60) < 1e-9, 'ring burns dps * dt per step');
  step(g, Math.ceil(NOVA_RING_DURATION * 60) + 2);
  assert.equal(g.rings.length, 0, 'ring expires after its duration');
});

test('Solar Halo: Thorn Glow evolves at 3 stacks and the burn reaches past the lantern (L-017)', () => {
  assert.equal(new Game(1).derivedStats().thornHaloRadius, 0, 'fresh game: no halo');
  const g2 = new Game(1); g2.boonCounts['thorn-glow'] = 2;
  assert.equal(g2.derivedStats().thornHaloRadius, 0, 'below threshold: no halo');
  const g3 = new Game(1); g3.boonCounts['thorn-glow'] = 3;
  assert.equal(g3.derivedStats().thornHaloRadius, SOLAR_HALO_RADIUS, 'at threshold: halo extends the burn');
  // Evolution event fires exactly once, on the threshold pick.
  const ge = new Game(5); ge.startGame();
  for (let i = 0; i < 4; i++) {
    ge.applyBoon('thorn-glow');
    const evos = ge.drainEvents().filter((e) => e.type === 'evolution');
    assert.equal(evos.length, i === SOLAR_HALO_MIN_STACKS - 1 ? 1 : 0, `pick ${i + 1}: evolution event`);
    if (evos.length) assert.equal(evos[0].id, 'solar-halo');
  }
  // Lantern radius at full charge is 260; a parked enemy at +285 is
  // outside the lantern but inside lantern + halo, so it burns only
  // with 3 stacks.
  const setup = (stacks) => {
    const g = new Game(23); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99; g.player.sunshotCd = 99;
    g.boonCounts['thorn-glow'] = stacks;
    const e = { type: 'shade', x: g.player.x + 285, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies.push(e);
    return { g, e };
  };
  let { g, e } = setup(2);
  g.update(1 / 60, {});
  assert.equal(e.hp, 99, 'below threshold: no burn beyond the lantern');
  ({ g, e } = setup(3));
  g.update(1 / 60, {});
  assert.ok(e.hp < 99, 'at threshold: halo burns beyond the lantern radius');
});

test('Ember Trail: a dash drops segments that burn a standing enemy once each (L-059)', () => {
  const setup = (stacks) => {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99;
    if (stacks > 0) g.boonCounts['ember-trail'] = stacks;
    // Parked far off the dash path so the dash (and its strikes) never
    // touch it; the test places it on a segment only after the dash.
    const e = { type: 'shade', x: g.player.x + 400, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies.push(e);
    return { g, e };
  };
  // No stack: the dash leaves nothing behind.
  let { g } = setup(0);
  g.update(1 / 60, { dx: 1, dy: 0, dash: true });
  step(g, 15);
  assert.equal(g.trail.length, 0, 'no stack: dash drops no segments');
  // One stack: segments appear along the dash path, then burn an enemy
  // placed on one — once per segment, so further steps on it do nothing.
  ({ g } = setup(1));
  g.update(1 / 60, { dx: 1, dy: 0, dash: true });
  step(g, 15);
  assert.ok(g.trail.length >= 2, `dash drops segments, got ${g.trail.length}`);
  const e = g.enemies[0];
  e.x = g.trail[0].x; e.y = g.trail[0].y; e.hp = 99;
  const before = e.hp;
  g.update(1 / 60, {});
  assert.ok(e.hp < before, 'trail burns an enemy standing on a segment');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'trail' && ev.hit >= 1), 'trail emits its hit count');
  const burned = e.hp;
  step(g, 10);
  assert.equal(e.hp, burned, 'once per segment: standing on the trail does not re-burn');
  step(g, 120);
  assert.equal(g.trail.length, 0, 'segments expire after their duration');
});

test('warden HP scales by +30 per boss wave after the first', () => {
  const g = new Game(12);
  for (const [wave, hp] of [[5, 60], [10, 90], [15, 120], [20, 150]]) {
    g.startWave(wave);
    g.spawnEnemy('warden');
    const w = g.enemies.at(-1);
    assert.equal(w.type, 'warden');
    assert.equal(w.hp, hp, `wave ${wave} warden hp`);
    assert.equal(w.maxHp, hp, `wave ${wave} warden maxHp`);
  }
  // Non-warden types scale only by the 5-wave tier rule (wave 10: +1),
  // not by the Warden's +30 per boss wave. Explicitly non-elite: from
  // wave 4 a seeded roll may make a spawn elite (see the elite tests).
  g.startWave(10);
  g.spawnEnemy('shade', null, false);
  assert.equal(g.enemies.at(-1).hp, 4, 'wave 10 shade is base 3 + 1 tier HP');
});

test('bossTypeForWave alternates Warden, Husk and Pyre on boss waves', () => {
  assert.equal(bossTypeForWave(4), null);
  assert.equal(bossTypeForWave(5), 'warden');
  assert.equal(bossTypeForWave(10), 'husk');
  assert.equal(bossTypeForWave(15), 'pyre');
  assert.equal(bossTypeForWave(20), 'husk');
  assert.equal(bossTypeForWave(25), 'warden');
  assert.equal(bossTypeForWave(30), 'pyre', 'waves divisible by 15 are Pyre, not Husk');
  assert.equal(bossTypeForWave(45), 'pyre');
});

test('husk HP scales by +30 per 10-wave boss after the first', () => {
  const g = new Game(16);
  for (const [wave, hp] of [[10, 75], [20, 105], [30, 135]]) {
    g.startWave(wave);
    g.spawnEnemy('husk');
    const h = g.enemies.at(-1);
    assert.equal(h.type, 'husk');
    assert.equal(h.hp, hp, `wave ${wave} husk hp`);
    assert.equal(h.maxHp, hp, `wave ${wave} husk maxHp`);
  }
});

test('pyre HP scales by +30 per 15-wave boss after the first', () => {
  const g = new Game(21);
  for (const [wave, hp] of [[15, 90], [30, 120], [45, 150]]) {
    g.startWave(wave);
    g.spawnEnemy('pyre');
    const p = g.enemies.at(-1);
    assert.equal(p.type, 'pyre');
    assert.equal(p.hp, hp, `wave ${wave} pyre hp`);
    assert.equal(p.maxHp, hp, `wave ${wave} pyre maxHp`);
  }
});

test('pyre summons blooms every 4 seconds like the other bosses', () => {
  const g = new Game(22); g.startGame();
  g.enemies = [{
    type: 'pyre', x: g.player.x + 200, y: g.player.y, radius: 30,
    hp: 90, maxHp: 90, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001,
  }];
  step(g, 1, {});
  assert.equal(g.enemies.filter((e) => e.type === 'bloom').length, 2, 'pyre summoned two blooms');
});

test('pyre ignores the light-fear slow but still takes thorn damage', () => {
  // Behavioural pin: at 100 px/s, 100px away, 0.5s in full light closes
  // 50px at full speed (Pyre) vs 22.5px at 0.45x (shade on wave 1).
  const displacement = (type) => {
    const g = new Game(23); g.startGame(); g.wave = 1;
    g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only movement speed is measured
    g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
    const e = { type, x: g.player.x + 100, y: g.player.y, radius: type === 'pyre' ? 30 : 13, hp: 99, maxHp: 99, speed: 100, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies.push(e);
    step(g, 30);
    return 100 - (e.x - g.player.x);
  };
  assert.ok(Math.abs(displacement('pyre') - 50) < 1e-6, 'pyre moves at full speed in light');
  assert.ok(Math.abs(displacement('shade') - 22.5) < 1e-6, 'shade still slowed in light');
  // Light immunity is only about movement: Thorn Glow still burns it.
  const g = new Game(24); g.startGame(); g.wave = 1; g.applyBoon('thorn-glow');
  g.player.pulseCd = 99; // hold the auto-pulse so only Thorn Glow damages it
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.enemies.push({ type: 'pyre', x: g.player.x + 50, y: g.player.y, radius: 30, hp: 99, maxHp: 99, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  step(g, 60);
  assert.ok(g.enemies[0].hp < 99, 'thorn glow damages a pyre in light');
});

test('husk summons skitters every 4 seconds like the warden summons shades', () => {
  const g = new Game(17); g.startGame();
  g.enemies = [{
    type: 'husk', x: g.player.x + 200, y: g.player.y, radius: 28,
    hp: 75, maxHp: 75, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001,
  }];
  step(g, 1, {});
  assert.equal(g.enemies.filter((e) => e.type === 'skitter').length, 2, 'husk summoned two skitters');
});

test('boss summons run on a per-boss timer, not the global tick phase', () => {
  // Regression pin: summons fired on `tick % 240 === 0`, so a boss that
  // spawned on the step making tick a multiple of 240 summoned a pair on
  // its very first step, while a boss spawned a step later waited ~4 s.
  // A fresh boss must wait BOSS_SUMMON_INTERVAL from its own spawn.
  const g = new Game(99); g.startGame(); g.spawnQueue = []; g.enemies = [];
  g.tick = 239; // next update makes tick 240: the old code summoned here
  g.spawnEnemy('warden');
  const warden = g.enemies.at(-1);
  assert.equal(warden.summonTimer, BOSS_SUMMON_INTERVAL, 'fresh boss waits a full interval');
  g.update(1 / 60, {});
  assert.equal(g.enemies.length, 1, 'no summon on the boss spawn step, tick phase or not');
  warden.summonTimer = 0.02;
  step(g, 1);
  assert.equal(g.enemies.length, 1, 'timer not yet expired');
  step(g, 1);
  assert.equal(g.enemies.filter((e) => e.type === 'shade').length, 2, 'summons when the boss timer expires');
  assert.ok(Math.abs(warden.summonTimer - BOSS_SUMMON_INTERVAL) < 1e-9, 'timer resets for the next interval');
});

test('warden enrages once at half HP and summons on the halved interval', () => {
  const make = (hp) => {
    const g = new Game(99); g.startGame(); g.spawnQueue = [];
    g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99; // isolate the enrage check from auto-attacks
    const w = { type: 'warden', x: g.player.x + 200, y: g.player.y, radius: 30, hp, maxHp: 60, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 };
    g.enemies = [w];
    return { g, w };
  };
  const above = make(31);
  step(above.g, 1);
  assert.equal(above.w.enraged, undefined, 'above the fraction: no enrage');
  const at = make(30);
  step(at.g, 1);
  assert.equal(at.w.enraged, true, 'at WARDEN_ENRAGE_FRACTION: enraged');
  assert.equal(at.g.events.filter((e) => e.type === 'enrage').length, 1, 'one enrage event');
  assert.equal(at.g.enemies.filter((e) => e.type === 'shade').length, 2, 'enraged summon lands');
  assert.ok(Math.abs(at.w.summonTimer - WARDEN_ENRAGE_SUMMON_INTERVAL) < 1e-9, 'enraged summon resets to the halved interval');
  step(at.g, 1);
  assert.equal(at.g.events.filter((e) => e.type === 'enrage').length, 1, 'enrage fires exactly once');
  const full = make(60);
  step(full.g, 1);
  assert.ok(Math.abs(full.w.summonTimer - BOSS_SUMMON_INTERVAL) < 1e-9, 'calm warden keeps the normal interval');
});

test('husk enrages once at half HP and summons skitters on the halved interval', () => {
  const make = (hp) => {
    const g = new Game(99); g.startGame(); g.spawnQueue = [];
    g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99; // isolate the enrage check from auto-attacks
    const h = { type: 'husk', x: g.player.x + 200, y: g.player.y, radius: 28, hp, maxHp: 75, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 };
    g.enemies = [h];
    return { g, h };
  };
  const above = make(38); // 38 > 75 * 0.5
  step(above.g, 1);
  assert.equal(above.h.enraged, undefined, 'above the fraction: no enrage');
  assert.ok(Math.abs(above.h.summonTimer - BOSS_SUMMON_INTERVAL) < 1e-9, 'calm husk keeps the normal interval');
  const at = make(37); // 37 <= 75 * 0.5
  step(at.g, 1);
  assert.equal(at.h.enraged, true, 'at HUSK_ENRAGE_FRACTION: enraged');
  assert.equal(at.g.events.filter((e) => e.type === 'enrage').length, 1, 'one enrage event');
  assert.equal(at.g.events.find((e) => e.type === 'enrage').enemyType, 'husk', 'enrage event carries the boss kind');
  assert.equal(at.g.enemies.filter((e) => e.type === 'skitter').length, 2, 'enraged summon lands skitters');
  assert.ok(Math.abs(at.h.summonTimer - HUSK_ENRAGE_SUMMON_INTERVAL) < 1e-9, 'enraged summon resets to the halved interval');
  step(at.g, 1);
  assert.equal(at.g.events.filter((e) => e.type === 'enrage').length, 1, 'enrage fires exactly once');
});

test('pyre enrages once at half HP and summons blooms on the halved interval', () => {
  const make = (hp) => {
    const g = new Game(99); g.startGame(); g.spawnQueue = [];
    g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99; // isolate the enrage check from auto-attacks
    const p = { type: 'pyre', x: g.player.x + 200, y: g.player.y, radius: 30, hp, maxHp: 90, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 };
    g.enemies = [p];
    return { g, p };
  };
  const above = make(46); // 46 > 90 * 0.5
  step(above.g, 1);
  assert.equal(above.p.enraged, undefined, 'above the fraction: no enrage');
  assert.ok(Math.abs(above.p.summonTimer - BOSS_SUMMON_INTERVAL) < 1e-9, 'calm pyre keeps the normal interval');
  const at = make(45); // 45 <= 90 * 0.5
  step(at.g, 1);
  assert.equal(at.p.enraged, true, 'at PYRE_ENRAGE_FRACTION: enraged');
  assert.equal(at.g.events.filter((e) => e.type === 'enrage').length, 1, 'one enrage event');
  assert.equal(at.g.events.find((e) => e.type === 'enrage').enemyType, 'pyre', 'enrage event carries the boss kind');
  assert.equal(at.g.enemies.filter((e) => e.type === 'bloom').length, 2, 'enraged summon lands blooms');
  assert.ok(Math.abs(at.p.summonTimer - PYRE_ENRAGE_SUMMON_INTERVAL) < 1e-9, 'enraged summon resets to the halved interval');
  step(at.g, 1);
  assert.equal(at.g.events.filter((e) => e.type === 'enrage').length, 1, 'enrage fires exactly once');
});

test('enraged warden moves at WARDEN_ENRAGE_SPEED_MULT', () => {
  const make = (hp) => {
    const g = new Game(99); g.startGame(); g.spawnQueue = [];
    g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99; // isolate speed from auto-attacks
    const w = { type: 'warden', x: g.player.x + 300, y: g.player.y, radius: 30, hp, maxHp: 60, speed: 60, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 99 };
    g.enemies = [w];
    return { g, w, x0: w.x };
  };
  const calm = make(31);
  step(calm.g, 1);
  assert.ok(Math.abs(calm.x0 - calm.w.x - 1) < 1e-9, 'calm warden moves at base speed');
  const enraged = make(30);
  step(enraged.g, 1);
  assert.ok(Math.abs(enraged.x0 - enraged.w.x - WARDEN_ENRAGE_SPEED_MULT) < 1e-9, 'enraged warden moves faster');
});

test('enraged husk moves at HUSK_ENRAGE_SPEED_MULT', () => {
  const make = (hp) => {
    const g = new Game(99); g.startGame(); g.spawnQueue = [];
    g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99; // isolate speed from auto-attacks
    const h = { type: 'husk', x: g.player.x + 300, y: g.player.y, radius: 28, hp, maxHp: 75, speed: 60, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 99 };
    g.enemies = [h];
    return { g, h, x0: h.x };
  };
  const calm = make(38);
  step(calm.g, 1);
  assert.ok(Math.abs(calm.x0 - calm.h.x - 1) < 1e-9, 'calm husk moves at base speed');
  const enraged = make(37);
  step(enraged.g, 1);
  assert.ok(Math.abs(enraged.x0 - enraged.h.x - HUSK_ENRAGE_SPEED_MULT) < 1e-9, 'enraged husk moves faster');
});

test('enraged pyre moves at PYRE_ENRAGE_SPEED_MULT', () => {
  const make = (hp) => {
    const g = new Game(99); g.startGame(); g.spawnQueue = [];
    g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99; // isolate speed from auto-attacks
    const p = { type: 'pyre', x: g.player.x + 300, y: g.player.y, radius: 30, hp, maxHp: 90, speed: 60, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 99 };
    g.enemies = [p];
    return { g, p, x0: p.x };
  };
  const calm = make(46);
  step(calm.g, 1);
  assert.ok(Math.abs(calm.x0 - calm.p.x - 1) < 1e-9, 'calm pyre moves at base speed');
  const enraged = make(45);
  step(enraged.g, 1);
  assert.ok(Math.abs(enraged.x0 - enraged.p.x - PYRE_ENRAGE_SPEED_MULT) < 1e-9, 'enraged pyre moves faster');
});

test('a summon blocked by the field cap retries instead of losing its turn', () => {
  const g = new Game(99); g.startGame(); g.spawnQueue = [];
  const boss = { type: 'warden', x: g.player.x + 200, y: g.player.y, radius: 30, hp: 9999, maxHp: 9999, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 };
  const fillers = Array.from({ length: 30 }, (_, i) => ({ type: 'shade', x: 100 + (i % 6) * 60, y: 100 + Math.floor(i / 6) * 60, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }));
  g.enemies = [boss, ...fillers];
  step(g, 1);
  assert.equal(g.enemies.length, 31, 'cap blocks the summon');
  assert.ok(boss.summonTimer <= 0, 'blocked summon keeps an expired timer so it retries');
  g.enemies = [boss];
  step(g, 1);
  assert.equal(g.enemies.filter((e) => e.type === 'shade').length, 2, 'retried summon lands once there is room');
});

test('a boss summon with one slot of field room spawns one, not two', () => {
  // Regression pin: the cap check was `length < 30` before spawning a
  // pair, so a summon at 29 enemies overshot the cap to 31. A truncated
  // summon still counts as a summon (timer resets), so the pair does
  // not trickle out one step later.
  const g = new Game(99); g.startGame(); g.spawnQueue = [];
  const boss = { type: 'warden', x: g.player.x + 200, y: g.player.y, radius: 30, hp: 9999, maxHp: 9999, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 };
  const fillers = Array.from({ length: 28 }, (_, i) => ({ type: 'shade', x: 100 + (i % 6) * 60, y: 100 + Math.floor(i / 6) * 60, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }));
  g.enemies = [boss, ...fillers];
  assert.equal(g.enemies.length, 29, 'precondition: one slot below the cap');
  step(g, 1);
  assert.equal(g.enemies.length, 30, 'summon fills the last slot without overshooting the cap');
  assert.equal(g.enemies.filter((e) => e.type === 'shade').length, 29, 'exactly one summon landed');
  assert.ok(Math.abs(boss.summonTimer - BOSS_SUMMON_INTERVAL) < 1e-9, 'truncated summon resets the timer');
});

test('pulse-killed corpses do not block a boss summon', () => {
  // Regression pin: the summon room check used this.enemies.length, which
  // still holds corpses killed by a pulse this step (they are filtered
  // only after the enemy loop), so a boss at a full field summoned
  // nothing even though two pulse kills had just freed living slots.
  // The cap counts living enemies, not array slots.
  const g = new Game(99); g.startGame(); g.spawnQueue = [];
  const boss = { type: 'warden', x: g.player.x + 200, y: g.player.y, radius: 30, hp: 9999, maxHp: 9999, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 };
  const victims = [
    { type: 'shade', x: g.player.x + 50, y: g.player.y, radius: 13, hp: 1, maxHp: 1, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 },
    { type: 'shade', x: g.player.x - 50, y: g.player.y, radius: 13, hp: 1, maxHp: 1, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 },
  ];
  const fillers = [];
  // Boss + 2 victims + 27 fillers = 30: the field starts at the cap.
  for (const [x, count] of [[30, 14], [ARENA_W - 30, 13]]) {
    for (let k = 0; k < count; k++) {
      fillers.push({ type: 'shade', x, y: 30 + k * 50, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    }
  }
  g.enemies = [boss, ...victims, ...fillers];
  assert.equal(g.enemies.length, 30, 'precondition: field at the cap');
  g.player.charge = 100; g.player.pulseCd = 0;
  assert.equal(g.doPulse(), true);
  assert.ok(victims.every((v) => v.dead), 'pulse kills the two victims');
  g.update(1 / 60, {});
  const summons = g.enemies.filter((e) => e.type === 'shade' && !victims.includes(e) && !fillers.includes(e));
  assert.equal(summons.length, 2, 'boss summons into the slots freed by the pulse');
  assert.equal(g.enemies.length, 30, 'living field back at, not over, the cap');
  assert.ok(Math.abs(boss.summonTimer - BOSS_SUMMON_INTERVAL) < 1e-9, 'successful summon resets the timer');
});

test('a thorn-killed corpse earlier in the loop does not block a boss summon', () => {
  // Same cap accounting, via Thorn Glow: the victim dies before the boss
  // is processed in the same enemy loop, so counting array length (30,
  // corpse included) blocks the summon even though only 29 enemies are
  // alive when the boss's turn comes. Room must count the living only.
  const g = new Game(99); g.startGame(); g.spawnQueue = []; g.applyBoon('thorn-glow');
  const victim = { type: 'shade', x: g.player.x + 50, y: g.player.y, radius: 13, hp: 0.04, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const boss = { type: 'warden', x: g.player.x + 200, y: g.player.y, radius: 30, hp: 9999, maxHp: 9999, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 };
  const fillers = [];
  for (const x of [30, ARENA_W - 30]) {
    for (let k = 0; k < 14; k++) {
      fillers.push({ type: 'shade', x, y: 30 + k * 50, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
    }
  }
  g.enemies = [victim, boss, ...fillers];
  assert.equal(g.enemies.length, 30, 'precondition: field at the cap');
  g.update(1 / 60, {});
  assert.ok(victim.dead, 'thorn glow kills the victim first in the loop');
  const summons = g.enemies.filter((e) => e.type === 'shade' && e !== victim && !fillers.includes(e));
  assert.equal(summons.length, 1, 'boss summons the one free living slot');
  assert.equal(g.enemies.length, 30, 'living field back at, not over, the cap');
  assert.ok(Math.abs(boss.summonTimer - BOSS_SUMMON_INTERVAL) < 1e-9, 'successful summon resets the timer');
});

test('boss summons appear on a ring around the boss, away from the player', () => {
  // Regression pin: summons used spawnEnemy()'s edge logic, so they arrived
  // seconds later from 160px+ away and never pressured the boss fight.
  // Now they spawn BOSS_SUMMON_RADIUS from the boss, re-rolled to stay at
  // least BOSS_SUMMON_MIN_PLAYER_DIST from the player (boss 70px from the
  // player here, so angles toward the player must be rejected).
  const g = new Game(77); g.startGame(); g.spawnQueue = [];
  const boss = {
    type: 'warden', x: g.player.x, y: g.player.y - 70, radius: 30,
    hp: 9999, maxHp: 9999, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001,
  };
  g.enemies = [boss];
  step(g, 1, {});
  const shades = g.enemies.filter((e) => e.type === 'shade');
  assert.equal(shades.length, 2, 'warden summoned two shades');
  for (const s of shades) {
    const dBoss = Math.hypot(s.x - boss.x, s.y - boss.y);
    assert.ok(dBoss >= 50 && dBoss <= BOSS_SUMMON_RADIUS + 1, `summon on the ring (got ${dBoss})`);
    assert.ok(Math.hypot(s.x - g.player.x, s.y - g.player.y) >= BOSS_SUMMON_MIN_PLAYER_DIST,
      'summon kept away from the player');
  }
});

test('boss summons keep the furthest angle tried when no ring point reaches the player minimum', () => {
  // Regression pin: when the boss is 20px from the player, only the exact
  // far ring point reaches BOSS_SUMMON_MIN_PLAYER_DIST (80), so all 8
  // re-rolls almost always fail and the fallback used the last random
  // angle — mean 60.7px from the player, worst 40px, over 200 seeds.
  // The fallback must use the furthest angle tried (mean 78.4, worst
  // 62.9 after the fix). A first try meeting the minimum still wins
  // immediately, so this only changes the all-fail fallback.
  let total = 0, sum = 0, worst = Infinity;
  for (let seed = 0; seed < 200; seed++) {
    const g = new Game(seed); g.startGame(); g.spawnQueue = [];
    g.enemies = [{
      type: 'warden', x: g.player.x + 20, y: g.player.y, radius: 30,
      hp: 9999, maxHp: 9999, speed: 0, damage: 2, seed: 0, spawnGrace: 0,
      touchCd: 0, dashHitId: 0, summonTimer: 0.001,
    }];
    g.player.invuln = 10; // isolate spawn placement from contact knockback
    g.update(1 / 60, {});
    for (const e of g.enemies.slice(1)) {
      const d = Math.hypot(e.x - g.player.x, e.y - g.player.y);
      total++; sum += d; worst = Math.min(worst, d);
    }
  }
  assert.equal(total, 400, 'two summons per seed');
  assert.ok(worst >= 60, `furthest-tried fallback keeps summons off the player (worst ${worst.toFixed(1)}px)`);
  assert.ok(sum / total > 70, `furthest-tried fallback averages well beyond the last-angle fallback (mean ${(sum / total).toFixed(1)}px)`);
});

test('boss summons near a wall stay inside the arena', () => {
  const g = new Game(78); g.startGame(); g.spawnQueue = [];
  g.enemies = [{
    type: 'husk', x: 35, y: 35, radius: 28,
    hp: 9999, maxHp: 9999, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001,
  }];
  step(g, 1, {});
  const skitters = g.enemies.filter((e) => e.type === 'skitter');
  assert.equal(skitters.length, 2, 'husk summoned two skitters');
  for (const s of skitters) {
    assert.ok(s.x >= s.radius && s.x <= ARENA_W - s.radius, 'summon x in bounds');
    assert.ok(s.y >= s.radius && s.y <= ARENA_H - s.radius, 'summon y in bounds');
  }
});

test('husk resists pulse knockback (quarter of a warden\u2019s displacement)', () => {
  const displace = (type) => {
    const g = new Game(18); g.startGame();
    const e = {
      type, x: g.player.x + 50, y: g.player.y, radius: type === 'husk' ? 28 : 30,
      hp: 200, maxHp: 200, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
    };
    g.enemies.push(e);
    const before = e.x;
    assert.equal(g.doPulse(), true);
    return e.x - before;
  };
  // doPulse applies 46 knockback; the Husk takes 25% of it.
  assert.ok(Math.abs(displace('warden') - 46) < 1e-9, 'warden takes full pulse knockback');
  assert.ok(Math.abs(displace('husk') - 46 * 0.25) < 1e-9, 'husk takes quarter pulse knockback');
});

test('non-warden enemy HP grows +1 per 5-wave tier', () => {
  // Waves 1-5 use base HP; each later block of five adds 1 HP, so a
  // base 3-damage pulse needs two hits on a shade from wave 11 on.
  const g = new Game(13);
  const cases = [
    [1, 'shade', 3], [5, 'shade', 3], [6, 'shade', 4], [10, 'shade', 4],
    [11, 'shade', 5], [15, 'shade', 5], [16, 'shade', 6],
    [1, 'brute', 12], [6, 'brute', 13], [11, 'brute', 14], [16, 'brute', 15],
    [5, 'skitter', 2], [6, 'skitter', 3],
    [5, 'bloom', 4], [11, 'bloom', 6],
  ];
  for (const [wave, type, hp] of cases) {
    g.startWave(wave);
    // Explicitly non-elite: from wave 4 a seeded roll may make a spawn
    // elite (triple HP), which would mask the tier rule pinned here.
    g.spawnEnemy(type, null, false);
    const e = g.enemies.at(-1);
    assert.equal(e.hp, hp, `${type} hp on wave ${wave}`);
    assert.equal(e.maxHp, hp, `${type} maxHp on wave ${wave}`);
  }
});

test('darts appear from wave 6, not before', () => {
  assert.ok(!buildWave(1).includes('dart'), 'no darts on wave 1');
  assert.ok(!buildWave(5).includes('dart'), 'no darts on wave 5');
  const count = (n) => buildWave(n).filter((x) => x === 'dart').length;
  assert.equal(count(6), 2, 'wave 6: 1 + floor(6/4) darts');
  assert.equal(count(9), 3, 'wave 9: 1 + floor(9/4) darts');
  assert.equal(count(12), 4, 'wave 12: 1 + floor(12/4) darts');
  assert.deepEqual(buildWave(6), buildWave(6), 'dart composition is seeded');
});

test('dart HP follows the non-boss tier rule', () => {
  const g = new Game(30);
  g.startWave(1);
  g.spawnEnemy('dart', null, false);
  assert.equal(g.enemies.at(-1).hp, 3, 'wave 1 dart is base 3 HP');
  g.startWave(6);
  // Explicitly non-elite, as in the tier test above.
  g.spawnEnemy('dart', null, false);
  assert.equal(g.enemies.at(-1).hp, 4, 'wave 6 dart is base 3 + 1 tier HP');
});

test('leeches appear from wave 6, not before', () => {
  assert.ok(!buildWave(1).includes('leech'), 'no leeches on wave 1');
  assert.ok(!buildWave(5).includes('leech'), 'no leeches on wave 5');
  const count = (n) => buildWave(n).filter((x) => x === 'leech').length;
  assert.equal(count(6), 2, 'wave 6: 1 + floor(6/5) leeches');
  assert.equal(count(11), 3, 'wave 11: 1 + floor(11/5) leeches (non-boss wave: boss trims are shuffle-dependent)');
  assert.deepEqual(buildWave(6), buildWave(6), 'leech composition is seeded');
});

test('leech HP follows the non-boss tier rule', () => {
  const g = new Game(31);
  g.startWave(1);
  g.spawnEnemy('leech', null, false);
  assert.equal(g.enemies.at(-1).hp, 4, 'wave 1 leech is base 4 HP');
  g.startWave(6);
  g.spawnEnemy('leech', null, false);
  assert.equal(g.enemies.at(-1).hp, 5, 'wave 6 leech is base 4 + 1 tier HP');
});

test('leech contact drains extra charge beyond the flat hit cost', () => {
  const contact = (type) => {
    const g = new Game(32); g.startGame(); g.spawnQueue = [];
    g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99; g.player.reprisalCd = 99; // hold Reprisal: isolate the leech drain
    g.player.hp = 6; g.player.charge = 100; g.player.invuln = 0;
    g.enemies = [{ type, x: g.player.x, y: g.player.y, radius: 12, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }];
    step(g, 1);
    return { hp: g.player.hp, charge: g.player.charge };
  };
  const shade = contact('shade');
  assert.equal(shade.hp, 5, 'shade contact costs 1 HP');
  assert.ok(shade.charge > 90, `shade contact drains only the flat 8 (got ${shade.charge})`);
  const leech = contact('leech');
  assert.equal(leech.hp, 5, 'leech contact costs 1 HP like any enemy');
  assert.ok(leech.charge < 90, `leech contact drains the extra ${LEECH_CONTACT_CHARGE_DRAIN} (got ${leech.charge})`);
  assert.ok(Math.abs((shade.charge - leech.charge) - LEECH_CONTACT_CHARGE_DRAIN) < 0.01, 'leech drains exactly the extra constant');
});

test('leech light-fear is attenuated, not full', () => {
  const displacement = (type) => {
    const g = new Game(33); g.startGame(); g.wave = 1;
    g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99;
    g.enemies = [{ type, x: g.player.x + 80, y: g.player.y, radius: 12, hp: 99, maxHp: 99, speed: 100, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }];
    step(g, 30);
    return 80 - (g.enemies[0].x - g.player.x);
  };
  assert.ok(Math.abs(displacement('shade') - 22.5) < 1e-6, 'shade at full 0.45 light slow');
  const leechFactor = 1 - (1 - 0.45) * LEECH_LIGHT_FEAR_MULT;
  assert.ok(Math.abs(displacement('leech') - 50 * leechFactor) < 0.01, `leech at attenuated ${leechFactor}x`);
});

test('spitters appear from wave 8, not before', () => {
  assert.ok(!buildWave(7).includes('spitter'), 'no spitters on wave 7');
  const count = (n) => buildWave(n).filter((x) => x === 'spitter').length;
  assert.equal(count(8), 2, 'wave 8: 1 + floor(8/6) spitters');
  assert.equal(count(12), 3, 'wave 12: 1 + floor(12/6) spitters');
  assert.deepEqual(buildWave(8), buildWave(8), 'spitter composition is seeded');
});

test('spitter HP follows the non-boss tier rule', () => {
  const g = new Game(40);
  g.startWave(1);
  g.spawnEnemy('spitter', null, false);
  assert.equal(g.enemies.at(-1).hp, 4, 'wave 1 spitter is base 4 HP');
  g.startWave(8);
  g.spawnEnemy('spitter', null, false);
  assert.equal(g.enemies.at(-1).hp, 5, 'wave 8 spitter is base 4 + 1 tier HP');
});

test('spitter waits, winds up with locked aim, and fires one projectile', () => {
  const g = new Game(41); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99;
  const e = { type: 'spitter', x: g.player.x + 200, y: g.player.y, radius: 12, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, spitPhase: 0, spitTimer: 0.001, spitDx: 1, spitDy: 0 };
  g.enemies = [e];
  step(g, 1);
  assert.equal(e.spitPhase, 1, 'expired cooldown inside range enters wind-up');
  assert.ok(Math.abs(e.spitTimer - SPITTER_WINDUP_TIME) < 1e-9, `wind-up lasts ${SPITTER_WINDUP_TIME}s`);
  assert.equal(e.spitDx, -1, 'aim locks toward the player at wind-up start');
  assert.equal(e.spitDy, 0);
  assert.equal(g.projectiles.length, 0, 'no projectile during the wind-up');
  e.spitTimer = 0.001;
  step(g, 1);
  assert.equal(e.spitPhase, 0, 'expired wind-up returns to waiting');
  assert.ok(Math.abs(e.spitTimer - SPITTER_COOLDOWN) < 1e-9, `cooldown restarts at ${SPITTER_COOLDOWN}s`);
  assert.equal(g.projectiles.length, 1, 'wind-up expiry fires one projectile');
  assert.ok(Math.abs(g.projectiles[0].vx + SPITTER_PROJECTILE_SPEED) < 1e-9, 'projectile travels along the locked aim');
  assert.equal(g.projectiles[0].damage, SPITTER_PROJECTILE_DAMAGE);
});

test('spitter holds position inside its firing band and retreats when too close', () => {
  const hold = (dx) => {
    const g = new Game(42); g.startGame(); g.spawnQueue = []; g.wave = 1;
    g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99;
    g.enemies = [{ type: 'spitter', x: g.player.x + dx, y: g.player.y, radius: 12, hp: 99, maxHp: 99, speed: 100, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, spitPhase: 0, spitTimer: 99, spitDx: 1, spitDy: 0 }];
    step(g, 1);
    return g.enemies[0].x;
  };
  const inBand = (SPITTER_HOLD_RANGE + SPITTER_RANGE) / 2;
  // Player starts at ARENA_W / 2 = 480; speed 100 in light is slowed, but
  // a holding spitter does not move at all.
  assert.equal(hold(inBand), 480 + inBand, 'inside the band the spitter holds position');
  assert.ok(hold(50) > 480 + 50, 'closer than the hold range it retreats');
  assert.ok(hold(SPITTER_RANGE + 100) < 480 + SPITTER_RANGE + 100, 'beyond range it approaches');
});

test('spitter projectile damages the player; pulse and dash destroy projectiles', () => {
  const setup = () => {
    const g = new Game(43); g.startGame(); g.spawnQueue = [];
    g.player.pulseCd = 0; g.player.flareCd = 99; g.player.sparkCd = 99;
    g.player.hp = 5; g.player.invuln = 0;
    g.projectiles = [{ x: g.player.x + 15, y: g.player.y, vx: -240, vy: 0, life: 2, radius: 7, damage: 1 }];
    g.enemies = [];
    return g;
  };
  const hit = setup(); hit.player.pulseCd = 99; step(hit, 1);
  assert.equal(hit.player.hp, 4, 'projectile contact costs 1 HP');
  assert.equal(hit.projectiles.length, 0, 'a hitting projectile is consumed');
  const pulsed = setup(); pulsed.enemies = [{ type: 'shade', x: pulsed.player.x + 100, y: pulsed.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }];
  step(pulsed, 1);
  assert.equal(pulsed.projectiles.length, 0, 'pulse destroys a projectile in range');
  const dashed = setup(); dashed.player.pulseCd = 99; dashed.player.dashTime = 0; dashed.player.dashCd = 0;
  dashed.update(1 / 60, { dash: true });
  assert.equal(dashed.projectiles.length, 0, 'dash sweeps a projectile touching the player');
  assert.equal(dashed.player.hp, 5, 'dash-blocked projectile does not damage');
});

test('spitter shot is dodgeable: sidestepping during the wind-up misses, standing still does not', () => {
  const run = (sidestep) => {
    const g = new Game(41); g.startGame(); g.spawnQueue = [];
    g.setActiveAttacks([]); // isolate: no auto-attack knockback/damage
    g.player.hp = 99; g.player.maxHp = 99;
    g.enemies = [{ type: 'spitter', x: g.player.x + 200, y: g.player.y, radius: 12, hp: 99, maxHp: 99, speed: 46, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, spitPhase: 0, spitTimer: 0.001, spitDx: 1, spitDy: 0 }];
    const start = { x: g.player.x, y: g.player.y };
    let fires = 0;
    for (let i = 0; i < 12 * 60 && g.state === 'playing'; i++) {
      const winding = g.enemies.some((e) => e.spitPhase === 1);
      let input = {};
      if (sidestep && winding) input = { dx: 0, dy: 1 }; // leave the locked line
      else if (sidestep && g.projectiles.length === 0) input = { dx: Math.sign(start.x - g.player.x), dy: Math.sign(start.y - g.player.y) }; // re-centre before the next wind-up
      g.update(1 / 60, input);
      for (const ev of g.drainEvents()) if (ev.type === 'spit') fires++;
    }
    return { fires, hp: g.player.hp };
  };
  const still = run(false);
  assert.ok(still.fires >= 3, `stationary run sees repeated shots (${still.fires})`);
  assert.ok(still.hp < 99, 'standing still in the locked line gets hit');
  const dodged = run(true);
  assert.equal(dodged.fires, still.fires, 'same shot schedule when sidestepping');
  assert.equal(dodged.hp, 99, 'sidestepping during each wind-up dodges every shot');
});

test('three-spitter surround is dodgeable: simultaneous and staggered wind-ups clear with off-axis dodges that also avoid live projectiles', () => {
  // Q36: a pure south sidestep stays on the north spitter's line and
  // corner-drifting dodges step onto still-live shots, but a dodge that
  // maximises clearance from every locked aim line *and* every live
  // projectile path clears both patterns at normal speed.
  const run = (stagger, seconds) => {
    const g = new Game(41); g.startGame(); g.spawnQueue = [];
    g.setActiveAttacks([]); // isolate: no auto-attack knockback/damage
    g.player.hp = 99; g.player.maxHp = 99;
    const mk = ([x, y], i) => ({ type: 'spitter', x, y, radius: 12, hp: 99, maxHp: 99, speed: 46, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, spitPhase: 0, spitTimer: 0.001 + i * stagger, spitDx: 1, spitDy: 0 });
    g.enemies = [[g.player.x + 200, g.player.y], [g.player.x - 200, g.player.y], [g.player.x, g.player.y - 200]].map(mk);
    const start = { x: g.player.x, y: g.player.y };
    let fires = 0;
    for (let i = 0; i < seconds * 60 && g.state === 'playing'; i++) {
      const winding = g.enemies.filter((e) => e.spitPhase === 1);
      let input = {};
      if (winding.length) {
        let best = [1, 0], bestKey = null;
        for (const [dx, dy] of [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]) {
          const len = Math.hypot(dx, dy), step = PLAYER_SPEED * SPITTER_WINDUP_TIME;
          const nx = Math.min(ARENA_W - g.player.radius, Math.max(g.player.radius, g.player.x + (dx / len) * step));
          const ny = Math.min(ARENA_H - g.player.radius, Math.max(g.player.radius, g.player.y + (dy / len) * step));
          const lateral = Math.min(...winding.map((e) => Math.abs((nx - e.x) * e.spitDy - (ny - e.y) * e.spitDx)));
          let clearance = Infinity;
          for (const pr of g.projectiles) {
            const tx = pr.vx * SPITTER_WINDUP_TIME, ty = pr.vy * SPITTER_WINDUP_TIME;
            const t = Math.max(0, Math.min(1, ((nx - pr.x) * tx + (ny - pr.y) * ty) / (tx * tx + ty * ty)));
            clearance = Math.min(clearance, Math.hypot(nx - (pr.x + tx * t), ny - (pr.y + ty * t)));
          }
          const key = [Math.min(lateral, clearance), -Math.hypot(nx - ARENA_W / 2, ny - ARENA_H / 2)];
          if (!bestKey || key[0] > bestKey[0] + 1e-9 || (Math.abs(key[0] - bestKey[0]) <= 1e-9 && key[1] > bestKey[1])) { bestKey = key; best = [dx, dy]; }
        }
        input = { dx: best[0], dy: best[1] };
      } else if (g.projectiles.length === 0) {
        input = { dx: Math.sign(start.x - g.player.x), dy: Math.sign(start.y - g.player.y) };
      }
      g.update(1 / 60, input);
      for (const ev of g.drainEvents()) if (ev.type === 'spit') fires++;
    }
    return { fires, hp: g.player.hp };
  };
  const simultaneous = run(0, 12);
  assert.ok(simultaneous.fires >= 11, `simultaneous triple fires (${simultaneous.fires})`);
  assert.equal(simultaneous.hp, 99, 'simultaneous triple surround is dodgeable');
  const staggered = run(0.9, 15);
  assert.ok(staggered.fires >= 11, `staggered triple fires (${staggered.fires})`);
  assert.equal(staggered.hp, 99, 'staggered (overlapping) triple surround is dodgeable');
});

test('thieves appear from wave 10, not before', () => {
  assert.ok(!buildWave(9).includes('thief'), 'no thieves on wave 9');
  const count = (n) => buildWave(n).filter((x) => x === 'thief').length;
  assert.equal(count(11), 2, 'wave 11: 1 + floor(11/10) thieves (non-boss wave: boss trims are shuffle-dependent)');
  assert.deepEqual(buildWave(11), buildWave(11), 'thief composition is seeded');
});

test('thief HP follows the non-boss tier rule', () => {
  const g = new Game(51);
  g.startWave(1);
  g.spawnEnemy('thief', null, false);
  assert.equal(g.enemies.at(-1).hp, 4, 'wave 1 thief is base 4 HP');
  g.startWave(11);
  g.spawnEnemy('thief', null, false);
  assert.equal(g.enemies.at(-1).hp, 6, 'wave 11 thief is base 4 + 2 tier HP');
});

test('thief contact steals nearby embers and then flees from the player', () => {
  const g = new Game(52); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99;
  g.player.hp = 6; g.player.charge = 100; g.player.invuln = 0;
  const thief = { type: 'thief', x: g.player.x + 10, y: g.player.y, radius: 12, hp: 99, maxHp: 99, speed: 100, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, hoard: 0, thiefFleeTimer: 0 };
  g.enemies = [thief];
  // Three embers in steal range (nearest two must go), one just outside.
  g.embers = [
    { x: thief.x + 10, y: thief.y, radius: 6, value: EMBER_CHARGE_VALUE },
    { x: thief.x + 30, y: thief.y, radius: 6, value: EMBER_CHARGE_VALUE },
    { x: thief.x + 50, y: thief.y, radius: 6, value: EMBER_CHARGE_VALUE },
    { x: thief.x + THIEF_STEAL_RADIUS + 20, y: thief.y, radius: 6, value: EMBER_CHARGE_VALUE },
  ];
  step(g, 1);
  assert.equal(g.player.hp, 5, 'stealing contact still costs 1 HP');
  assert.equal(thief.hoard, THIEF_STEAL_COUNT, 'at most THIEF_STEAL_COUNT embers are stolen');
  assert.ok(g.embers.every((ember) => ember.x !== thief.x + 10 || ember.taken), 'nearest ember is taken');
  assert.equal(thief.thiefFleeTimer, THIEF_FLEE_TIME, `steal sets the ${THIEF_FLEE_TIME}s flee timer (set after this step's tick)`);
  // Next step: fleeing thief moves away from the player at the flee mult.
  const before = thief.x;
  step(g, 1);
  assert.ok(thief.x > before, 'fleeing thief moves away from the player (east, since it is east of the player)');
});

test('thief death drops its hoard as embers', () => {
  const g = new Game(53); g.startGame(); g.spawnQueue = [];
  const thief = { type: 'thief', x: g.player.x + 100, y: g.player.y, radius: 12, hp: 1, maxHp: 1, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, hoard: 2, thiefFleeTimer: 0 };
  g.enemies = [thief];
  g.embers = [];
  g.rng = () => 0.99; // above the 55% drop roll, so only the hoard drop shows
  g.damageEnemy(thief, 1);
  assert.equal(thief.dead, true);
  assert.equal(g.embers.length, 2, 'hoard of 2 drops two embers on death');
  assert.ok(g.embers.every((ember) => ember.value === EMBER_CHARGE_VALUE), 'hoard embers carry the standard charge value');
  // A thief that never stole drops nothing extra.
  const clean = { type: 'thief', x: g.player.x, y: g.player.y, radius: 12, hp: 1, maxHp: 1, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, hoard: 0, thiefFleeTimer: 0 };
  g.enemies = [clean];
  g.embers = [];
  g.damageEnemy(clean, 1);
  assert.equal(g.embers.length, 0, 'empty hoard drops no embers');
});

test('splitters appear from wave 10, not before', () => {
  assert.ok(!buildWave(9).includes('splitter'), 'no splitters on wave 9');
  const count = (n) => buildWave(n).filter((x) => x === 'splitter').length;
  assert.equal(count(11), 2, 'wave 11: 1 + floor(11/8) splitters (non-boss wave)');
  assert.deepEqual(buildWave(11), buildWave(11), 'splitter composition is seeded');
});

test('splitter HP follows the non-boss tier rule', () => {
  const g = new Game(61);
  g.startWave(1);
  g.spawnEnemy('splitter', null, false);
  assert.equal(g.enemies.at(-1).hp, 6, 'wave 1 splitter is base 6 HP');
  g.startWave(11);
  g.spawnEnemy('splitter', null, false);
  assert.equal(g.enemies.at(-1).hp, 8, 'wave 11 splitter is base 6 + 2 tier HP');
});

test('a splitter bursts into two splitlings on death', () => {
  const g = new Game(62); g.startGame(); g.spawnQueue = [];
  const splitter = { type: 'splitter', x: g.player.x + 100, y: g.player.y, radius: 16, hp: 1, maxHp: 1, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [splitter];
  g.rng = () => 0.99; // above the 55% drop roll
  g.damageEnemy(splitter, 1);
  assert.equal(splitter.dead, true);
  const children = g.enemies.filter((e) => e.type === 'splitling');
  assert.equal(children.length, SPLITTER_CHILD_COUNT, 'death spawns two splitlings');
  assert.deepEqual(children.map((c) => c.x).sort((a, b) => a - b), [splitter.x - SPLITTER_CHILD_OFFSET, splitter.x + SPLITTER_CHILD_OFFSET], 'children sit on either side of the corpse');
  assert.ok(children.every((c) => c.spawnGrace === 0.35 && c.hp === ENEMY_TYPES.splitling.hp && !c.elite), 'children get grace, base HP, no elite flag');
  // Children never split again.
  const before = g.enemies.length;
  g.damageEnemy(children[0], 99);
  assert.equal(g.enemies.length, before, 'killing a splitling spawns nothing');
});

test('a split respects MAX_ENEMIES', () => {
  const g = new Game(63); g.startGame(); g.spawnQueue = [];
  const splitter = { type: 'splitter', x: g.player.x + 100, y: g.player.y, radius: 16, hp: 1, maxHp: 1, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const filler = Array.from({ length: MAX_ENEMIES - 1 }, () => ({ type: 'shade', x: 400, y: 400, radius: 13, hp: 9, maxHp: 9, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }));
  g.enemies = [splitter, ...filler];
  g.rng = () => 0.99;
  g.damageEnemy(splitter, 1);
  assert.equal(g.enemies.filter((e) => e.type === 'splitling').length, 1, 'only one free slot, so only one child');
  assert.equal(g.enemies.filter((e) => !e.dead).length, MAX_ENEMIES, 'field never exceeds the cap');
});

test('acolytes appear from wave 10, not before', () => {
  assert.ok(!buildWave(9).includes('acolyte'), 'no acolytes on wave 9');
  const count = (n) => buildWave(n).filter((x) => x === 'acolyte').length;
  assert.equal(count(11), 2, 'wave 11: 1 + floor(11/8) acolytes (non-boss wave)');
  assert.deepEqual(buildWave(11), buildWave(11), 'acolyte composition is seeded');
});

test('acolyte HP follows the non-boss tier rule', () => {
  const g = new Game(61);
  g.startWave(1);
  g.spawnEnemy('acolyte', null, false);
  assert.equal(g.enemies.at(-1).hp, 5, 'wave 1 acolyte is base 5 HP');
  g.startWave(11);
  g.spawnEnemy('acolyte', null, false);
  assert.equal(g.enemies.at(-1).hp, 7, 'wave 11 acolyte is base 5 + 2 tier HP');
});

test('an acolyte aura shields other enemies, never itself', () => {
  const g = new Game(64); g.startGame(); g.spawnQueue = [];
  const acolyte = { type: 'acolyte', x: 300, y: 300, radius: 13, hp: 5, maxHp: 5, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const shade = { type: 'shade', x: 350, y: 300, radius: 13, hp: 3, maxHp: 3, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [acolyte, shade];
  assert.equal(g.isPulseShielded(shade), true, 'shade 50px from an acolyte is shielded');
  assert.equal(g.isPulseShielded(acolyte), false, 'an acolyte is not shielded by its own aura');
  shade.x = 300 + ACOLYTE_AURA_RADIUS + 1;
  assert.equal(g.isPulseShielded(shade), false, 'just outside the aura radius is unshielded');
  shade.x = 300 + ACOLYTE_AURA_RADIUS;
  assert.equal(g.isPulseShielded(shade), true, 'exactly at the aura radius is shielded (<=)');
  acolyte.dead = true;
  assert.equal(g.isPulseShielded(shade), false, 'a dead acolyte shields nothing');
});

test('a pulse and an echo spare shielded enemies but hit the acolyte', () => {
  const setup = () => {
    const g = new Game(65); g.startGame(); g.spawnQueue = [];
    g.player.x = 480; g.player.y = 300; g.player.charge = 100; g.player.pulseCd = 0;
    g.rng = () => 0.99; // suppress ember-drop rolls on the acolyte kill
    const acolyte = { type: 'acolyte', x: 580, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    const shade = { type: 'shade', x: 530, y: 300, radius: 13, hp: 3, maxHp: 3, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies = [acolyte, shade];
    return { g, acolyte, shade };
  };
  let { g, acolyte, shade } = setup();
  assert.equal(g.doPulse(), true);
  assert.equal(shade.hp, 3, 'shielded shade takes no pulse damage');
  assert.equal(shade.x, 530, 'shielded shade takes no pulse knockback');
  assert.equal(acolyte.hp, 96, 'the acolyte itself takes full pulse damage');
  assert.equal(g.events.at(-1).hit, 1, 'only the unshielded acolyte counts as a pulse hit');
  ({ g, acolyte, shade } = setup());
  g.doEcho();
  assert.equal(shade.hp, 3, 'shielded shade takes no echo damage');
  assert.ok(acolyte.hp < 99, 'the acolyte takes echo damage');
});

test('the auto-pulse trigger ignores shielded-only targets', () => {
  const g = new Game(66); g.startGame(); g.spawnQueue = [];
  g.player.x = 480; g.player.y = 300; g.player.charge = 100; g.player.pulseCd = 0;
  g.player.flareCd = 99; g.player.sparkCd = 99; g.player.lanceCd = 99; // hold lance: it ignores the shield
  // Shade is in pulse range (110px) but 110px from an acolyte that is
  // 220px from the player, so the only in-range target is shielded.
  g.enemies = [
    { type: 'shade', x: 590, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 },
    { type: 'acolyte', x: 700, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 },
  ];
  g.update(1 / 60);
  assert.equal(g.player.pulseCd, 0, 'pulse does not fire on a shielded-only target');
  assert.ok(Math.abs(g.player.charge - 99.96) < 1e-9, 'charge only drains, no PULSE_COST spent');
  assert.equal(g.enemies[0].hp, 99, 'shielded shade is untouched');
});

test('a dash strike still hits a shielded enemy', () => {
  const g = new Game(67); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99;
  g.enemies = [
    { type: 'shade', x: g.player.x + 20, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 },
    { type: 'acolyte', x: g.player.x + 90, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 },
  ];
  assert.equal(g.isPulseShielded(g.enemies[0]), true, 'shade is inside the acolyte aura');
  g.update(1 / 60, { dx: 1, dy: 0, dash: true });
  assert.equal(g.enemies[0].hp, 99 - DASH_DAMAGE, 'dash ignores the pulse shield');
});

test('elite spawns are larger, tougher and flagged; bosses and early waves never elite', () => {
  const g = new Game(31);
  g.startWave(ELITE_MIN_WAVE);
  g.spawnEnemy('shade', null, true);
  const elite = g.enemies.at(-1);
  assert.equal(elite.elite, true, 'forced elite is flagged');
  assert.equal(elite.hp, 3 * ELITE_HP_MULT, 'elite shade carries triple base HP');
  assert.equal(elite.maxHp, elite.hp, 'elite maxHp follows hp');
  assert.equal(elite.radius, ENEMY_TYPES.shade.radius + ELITE_RADIUS_BONUS, 'elite is larger');
  g.spawnEnemy('shade', null, false);
  assert.equal(g.enemies.at(-1).elite, false, 'forced non-elite is flagged');
  assert.equal(g.enemies.at(-1).hp, 3, 'non-elite keeps base HP');
  assert.equal(g.enemies.at(-1).radius, ENEMY_TYPES.shade.radius, 'non-elite keeps base radius');
  // Bosses are never elite, even when forced.
  g.spawnEnemy('warden', null, true);
  assert.equal(g.enemies.at(-1).elite, false, 'boss ignores the elite override');
  assert.equal(g.enemies.at(-1).hp, 60, 'boss HP unchanged by elite flag');
  // The seeded roll: a stubbed rng below ELITE_CHANCE makes an elite,
  // one above it does not — and neither applies before ELITE_MIN_WAVE
  // or to boss summons.
  g.rng = () => 0;
  g.startWave(ELITE_MIN_WAVE);
  g.spawnEnemy('shade');
  assert.equal(g.enemies.at(-1).elite, true, 'rng below chance rolls elite from the min wave');
  g.rng = () => 0.5;
  g.spawnEnemy('shade');
  assert.equal(g.enemies.at(-1).elite, false, 'rng above chance stays normal');
  g.rng = () => 0;
  g.startWave(ELITE_MIN_WAVE - 1);
  g.spawnEnemy('shade');
  assert.equal(g.enemies.at(-1).elite, false, 'no elites before the min wave');
  g.startWave(ELITE_MIN_WAVE);
  g.spawnEnemy('shade', { x: 300, y: 300 });
  assert.equal(g.enemies.at(-1).elite, false, 'boss summons are never elite');
  // Elite spawns still land inside the arena (radius-aware clamp).
  const g2 = new Game(32); g2.startWave(6);
  for (const type of ['shade', 'skitter', 'brute', 'bloom', 'dart']) {
    g2.spawnEnemy(type, null, true);
    const e = g2.enemies.at(-1);
    assert.ok(e.x >= e.radius && e.x <= ARENA_W - e.radius, `elite ${type} spawn x in bounds`);
    assert.ok(e.y >= e.radius && e.y <= ARENA_H - e.radius, `elite ${type} spawn y in bounds`);
  }
});

test('elite kill scores ELITE_SCORE_MULT x and always drops ELITE_EMBER_DROPS embers', () => {
  const kill = (elite) => {
    const g = new Game(33); g.startGame(); g.embers = [];
    const e = {
      type: 'shade', x: g.player.x + 200, y: g.player.y, radius: elite ? 18 : 13,
      hp: 1, maxHp: 1, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0,
      dashHitId: 0, elite,
    };
    g.rng = () => 0.99; // burst rolls; above the 55% drop roll, so a plain kill drops nothing
    const score0 = g.score;
    g.damageEnemy(e, 1);
    return { g, e, gained: g.score - score0 };
  };
  const eliteKill = kill(true);
  assert.ok(eliteKill.e.dead, 'elite dies to the hit');
  assert.equal(eliteKill.gained, ENEMY_TYPES.shade.score * ELITE_SCORE_MULT, 'elite score is multiplied');
  assert.equal(eliteKill.g.embers.length, ELITE_EMBER_DROPS, 'elite always drops its embers');
  assert.ok(eliteKill.g.embers.every((m) => m.value === EMBER_CHARGE_VALUE), 'elite embers carry charge');
  const kills = eliteKill.g.drainEvents().filter((ev) => ev.type === 'kill');
  assert.equal(kills.length, 1, 'one kill event');
  assert.equal(kills[0].elite, true, 'kill event reports the elite flag');
  const plainKill = kill(false);
  assert.equal(plainKill.gained, ENEMY_TYPES.shade.score, 'plain kill scores base value');
  assert.equal(plainKill.g.embers.length, 0, 'plain kill with rng 0.99 drops no ember (55% roll)');
  assert.equal(plainKill.g.drainEvents().find((ev) => ev.type === 'kill').elite, false, 'plain kill reports non-elite');
});

test('elite affixes: seeded roll on natural elites only; swift/armored/vampiric/explosive effects', () => {
  // Forced elites stay affix-free (no draw), natural elites draw one more
  // seeded roll in ELITE_AFFIX_IDS order, non-elites draw nothing.
  const g = new Game(31); g.startWave(ELITE_MIN_WAVE);
  g.spawnEnemy('shade', null, true);
  assert.equal(g.enemies.at(-1).affix, null, 'forced elite has no affix');
  g.rng = () => 0; // elite roll, then affix index 0
  g.spawnEnemy('shade');
  assert.equal(g.enemies.at(-1).affix, 'swift', 'rng 0 rolls the first affix');
  g.rng = () => 0.99; // elite roll fails (0.99 >= ELITE_CHANCE)
  g.spawnEnemy('shade');
  assert.equal(g.enemies.at(-1).affix, null, 'non-elite has no affix');

  const mk = (affix, over = {}) => {
    const game = new Game(34); game.startGame(); game.embers = [];
    const e = {
      type: 'shade', x: game.player.x + 200, y: game.player.y, radius: 18,
      hp: 10, maxHp: 10, speed: 0, damage: 1, seed: 0, spawnGrace: 0,
      touchCd: 0, dashHitId: 0, elite: true, affix, ...over,
    };
    game.enemies.push(e);
    return { game, e };
  };
  // Armored halves incoming damage; swift is a spawn-time speed mult
  // (pinned by ratio against a forced non-elite twin below).
  let { game, e } = mk('armored');
  game.damageEnemy(e, 4);
  assert.equal(e.hp, 10 - 4 * ELITE_ARMORED_MULT, 'armored halves damage');
  // Vampiric heals ELITE_VAMPIRIC_HEAL on a survived hit, capped at maxHp,
  // but not on a killing blow.
  ({ game, e } = mk('vampiric'));
  game.damageEnemy(e, 3);
  assert.equal(e.hp, 10 - 3 + ELITE_VAMPIRIC_HEAL, 'vampiric heals on a survived hit');
  game.damageEnemy(e, 100);
  assert.ok(e.dead, 'lethal hit kills despite vampiric');
  // Q32: per-step DOT ticks (thornDps * dt ~ 0.05) must not heal, or
  // light alone sustains a Vampiric elite and the wave never clears.
  // A minimum hit (>= ELITE_VAMPIRIC_MIN_HIT) still heals.
  ({ game, e } = mk('vampiric'));
  game.damageEnemy(e, 0.05);
  assert.equal(e.hp, 10 - 0.05, 'vampiric does not heal on a DOT tick');
  game.damageEnemy(e, 1);
  assert.equal(e.hp, 10 - 0.05 - 1 + ELITE_VAMPIRIC_HEAL, 'vampiric heals on a minimum hit');
  // Explosive detonates on death like a bloom: hurts the player in range
  // and neighbouring enemies; a plain elite does not.
  ({ game, e } = mk('explosive', { hp: 1, maxHp: 1, x: game.player.x + 40, y: game.player.y }));
  const neighbour = { type: 'shade', x: game.player.x + 60, y: game.player.y, radius: 13, hp: 5, maxHp: 5, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, elite: false, affix: null };
  game.enemies.push(neighbour);
  const hp0 = game.player.hp;
  game.damageEnemy(e, 1);
  assert.equal(game.pendingExplosions.length, 1, 'explosive death starts a fuse (Q24)');
  for (let i = 0; i < 35; i++) game.update(1 / 60, {});
  assert.ok(game.player.hp < hp0, 'explosive death hurts the player in range');
  assert.ok(neighbour.hp < 5, 'explosive death damages neighbours');
  assert.ok(game.drainEvents().some((ev) => ev.type === 'explode'), 'explosive death emits explode');
  ({ game, e } = mk(null, { hp: 1, maxHp: 1, x: game.player.x + 40, y: game.player.y }));
  const hpBefore = game.player.hp;
  game.damageEnemy(e, 1);
  assert.equal(game.player.hp, hpBefore, 'affix-free elite death is quiet');
  // Kill events carry the affix.
  ({ game, e } = mk('swift', { hp: 1, maxHp: 1 }));
  game.damageEnemy(e, 1);
  assert.equal(game.drainEvents().find((ev) => ev.type === 'kill').affix, 'swift', 'kill event reports the affix');
  // Swift: same seed, forced elite-free twin vs natural swift elite —
  // the swift speed exceeds the base draw's un-multiplied speed.
  const g2 = new Game(35); g2.startWave(ELITE_MIN_WAVE);
  g2.spawnEnemy('shade', null, false);
  const baseSpeed = g2.enemies.at(-1).speed;
  g2.rng = () => 0; // elite + swift; speed draw 0.9 factor
  g2.spawnEnemy('shade');
  assert.ok(Math.abs(g2.enemies.at(-1).speed - ENEMY_TYPES.shade.speed * 0.9 * ELITE_SWIFT_MULT) < 1e-9,
    'swift elite speed is the base draw times ELITE_SWIFT_MULT');
  assert.ok(baseSpeed > 0, 'twin spawned');
});

test('dart cycles rest -> wind-up -> burst -> rest, locking burst direction', () => {
  const g = new Game(31); g.startGame();
  const e = {
    type: 'dart', x: g.player.x + 200, y: g.player.y, radius: 11,
    hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0,
    dashHitId: 0, dartPhase: 0, dartTimer: 0.001, dartDx: 1, dartDy: 0,
  };
  g.enemies.push(e);
  step(g, 1);
  assert.equal(e.dartPhase, 1, 'expired rest enters wind-up');
  assert.ok(Math.abs(e.dartTimer - 0.6) < 1e-9, 'wind-up lasts 0.6s');
  e.dartTimer = 0.001;
  step(g, 1);
  assert.equal(e.dartPhase, 2, 'expired wind-up enters burst');
  assert.ok(Math.abs(e.dartTimer - 0.3) < 1e-9, 'burst lasts 0.3s');
  assert.equal(e.dartDx, -1, 'burst locks toward the player at burst start');
  assert.equal(e.dartDy, 0);
  e.dartTimer = 0.001;
  step(g, 1);
  assert.equal(e.dartPhase, 0, 'expired burst returns to rest');
});

test('dart coincident with the player keeps its previous burst direction', () => {
  // Regression pin: locking used to divide by `d` with a `|| 1` fallback,
  // so a dart exactly on the player locked dartDx/dartDy = (0, 0) and
  // froze on its burst instead of moving. With no toward-player vector
  // the previous (non-zero) direction must be kept, and the burst must
  // travel along it (90 * 2.6 / 60 = 3.9 px this step, light ignored).
  const g = new Game(34); g.startGame();
  g.player.invuln = 10; // block the contact hit so the coincidence persists to the lock
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so the burst position is the dart's own
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  const e = {
    type: 'dart', x: g.player.x, y: g.player.y, radius: 11,
    hp: 99, maxHp: 99, speed: 90, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0,
    dashHitId: 0, dartPhase: 1, dartTimer: 0.001, dartDx: -1, dartDy: 0,
  };
  g.enemies.push(e);
  step(g, 1);
  assert.equal(e.dartPhase, 2, 'expired wind-up enters burst');
  assert.equal(e.dartDx, -1, 'coincident lock keeps the previous direction, not (0, 0)');
  assert.equal(e.dartDy, 0);
  assert.ok(Math.abs((g.player.x - e.x) - 3.9) < 1e-9,
    `burst moves along the kept direction, got x=${e.x} vs player ${g.player.x}`);
});

test('dart wind-up crawls in light but its burst ignores light-fear', () => {
  // At 100 px/s, 200px away for 0.2s in full light (short enough that
  // neither phase reaches the player): wind-up closes
  // 100 * 0.3 (wind-up) * 0.45 (light) * 0.2 = 2.7px, while a burst
  // closes 100 * 2.6 * 0.2 = 52px — the light slow does not apply.
  const displacement = (dartPhase) => {
    const g = new Game(32); g.startGame(); g.wave = 1;
    const e = {
      type: 'dart', x: g.player.x + 200, y: g.player.y, radius: 11,
      hp: 99, maxHp: 99, speed: 100, damage: 1, seed: 0, spawnGrace: 0,
      touchCd: 0, dashHitId: 0, dartPhase, dartTimer: 10, dartDx: -1, dartDy: 0,
    };
    g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99; g.player.sunshotCd = 99; g.player.breakerCd = 99; // hold auto-attacks so only the dart moves
    g.enemies.push(e);
    step(g, 12);
    return 200 - (e.x - g.player.x);
  };
  assert.ok(Math.abs(displacement(1) - 2.7) < 1e-6, 'wind-up is slowed by light-fear');
  assert.ok(Math.abs(displacement(2) - 52) < 1e-6, 'burst ignores light-fear');
});

test('skitter steers by a sine wobble off the straight line to the player', () => {
  // At phase pi/2 the wobble is maximal: a skitter due south of the player
  // (toward-player vector (0, -1)) moves by one step rotated by
  // +SKITTER_WOBBLE, and the speed pulsation is also at its peak, so the
  // step is speed * (1 + SKITTER_SPEED_PULSE) * lightSlow * dt. A shade in
  // the same spot moves straight north. Rotation preserves the step's
  // magnitude: only the path changes, not the pace.
  const setup = (type) => {
    const g = new Game(33); g.startGame(); g.wave = 1; g.spawnQueue = [];
    const e = { type, x: g.player.x, y: g.player.y + 200, radius: type === 'skitter' ? 9 : 13, hp: 99, maxHp: 99, speed: 100, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies = [e];
    g.time = Math.PI / (2 * SKITTER_WOBBLE_FREQ) - 1 / 60; // update() adds one step first, landing the phase at pi/2
    g.update(1 / 60, {});
    return { g, e };
  };
  const stepDist = 100 * (1 + SKITTER_SPEED_PULSE) * 0.45 / 60; // 200px < lantern radius at full charge
  const skit = setup('skitter');
  assert.ok(Math.abs(skit.e.x - skit.g.player.x - stepDist * Math.sin(SKITTER_WOBBLE)) < 1e-9,
    'skitter veers sideways by sin(wobble) of its step');
  assert.ok(Math.abs((skit.e.y - skit.g.player.y) - (200 - stepDist * Math.cos(SKITTER_WOBBLE))) < 1e-9,
    'skitter still closes distance by cos(wobble) of its step');
  const shade = setup('shade');
  assert.equal(shade.e.x, shade.g.player.x, 'shade moves straight at the player');
  assert.ok(Math.abs((shade.e.y - shade.g.player.y) - (200 - 100 * 0.45 / 60)) < 1e-9);
});

test('skitter path deviates from a straight line over time, shades do not', () => {
  // The documented "zigzagging" skitter previously only pulsed its speed
  // and travelled in a straight line; over one second it must actually
  // leave the player axis while still closing the gap at about the same rate.
  const path = (type) => {
    const g = new Game(34); g.startGame(); g.wave = 1; g.spawnQueue = [];
    const e = { type, x: g.player.x, y: g.player.y + 200, radius: type === 'skitter' ? 9 : 13, hp: 99, maxHp: 99, speed: 100, damage: 1, seed: 1.3, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies = [e];
    step(g, 60);
    return { lateral: Math.abs(e.x - g.player.x), distance: Math.hypot(e.x - g.player.x, e.y - g.player.y) };
  };
  const skit = path('skitter');
  assert.ok(skit.lateral > 3, `skitter leaves the straight line (got ${skit.lateral}px)`);
  assert.ok(skit.distance < 200, 'skitter still closes distance');
  assert.equal(path('shade').lateral, 0, 'shade stays on the straight line');
});

test('light-fear slow weakens by wave tier, capped at 0.85', () => {
  // Waves 1-5 keep the validated 0.45 slow; each later 5-wave tier adds
  // 0.10, capped so enemies never move in light as fast as in darkness.
  const g = new Game(19);
  const cases = [[1, 0.45], [5, 0.45], [6, 0.55], [10, 0.55], [11, 0.65], [15, 0.65], [16, 0.75], [20, 0.75], [21, 0.85], [26, 0.85], [41, 0.85]];
  for (const [wave, factor] of cases) {
    g.wave = wave;
    assert.ok(Math.abs(g.lightSlowFactor() - factor) < 1e-9, `wave ${wave} light slow ${factor}`);
  }
});

test('enemies in the lantern move slower early than late', () => {
  // Behavioural pin: a 100 px/s enemy 80px away for 0.5s in full light
  // closes 22.5px on wave 1 (0.45) but 37.5px on wave 16 (0.75).
  const displacement = (wave) => {
    const g = new Game(20); g.startGame(); g.wave = wave;
    g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only the light slow is measured
    g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
    const e = { type: 'shade', x: g.player.x + 80, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 100, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies.push(e);
    step(g, 30);
    return 80 - (e.x - g.player.x);
  };
  assert.ok(Math.abs(displacement(1) - 22.5) < 1e-6, 'wave 1 displacement at 0.45x');
  assert.ok(Math.abs(displacement(16) - 37.5) < 1e-6, 'wave 16 displacement at 0.75x');
});

test('brazier refuels the lantern', () => {
  const g = new Game(3); g.startGame();
  g.player.x = BRAZIERS[0].x; g.player.y = BRAZIERS[0].y; g.player.charge = 20;
  step(g, 60);
  assert.ok(g.player.charge > 20 + 20, 'charge rose near a brazier');
});

test('brazier refuel boundary is strict at BRAZIER_RADIUS + PLAYER_RADIUS', () => {
  // Pins the number render.js draws its refuel ring at: 85px from a
  // brazier refuels (regen far outweighs drain), exactly 86px does not —
  // the player only drains there. A stationary speed-0 shade keeps the
  // wave from clearing while the player stands still.
  const mk = (dist) => {
    const g = new Game(3); g.startGame();
    g.spawnQueue = [];
    g.enemies = [{ type: 'shade', x: ARENA_W - 40, y: ARENA_H - 40, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }];
    g.player.x = BRAZIERS[0].x + dist; g.player.y = BRAZIERS[0].y; g.player.charge = 20;
    step(g, 30);
    return g.player.charge;
  };
  assert.equal(BRAZIER_RADIUS + PLAYER_RADIUS, 86, 'refuel radius the ring must match');
  assert.ok(mk(85) > 20, '85px: inside the ring, charge rose');
  assert.ok(mk(86) < 20, 'exactly 86px: on the ring edge, only drain applies');
});

test('meta bonuses raise starting HP, lantern radius and brazier regen', () => {
  // L-005: startGame(seed, bonuses) applies the Hearth bonuses at reset;
  // omitting them (or passing {}) keeps the pre-meta starting state.
  const plain = new Game(3); plain.startGame();
  assert.equal(plain.player.maxHp, 6, 'no bonuses: base HP');
  const baseRadius = plain.lanternRadius();

  const g = new Game(3);
  g.startGame(undefined, { maxHpBonus: 2, radiusBonus: 24, brazierRegenMult: 1.45 });
  assert.equal(g.player.maxHp, 8, 'Hardy Heart ranks add starting HP');
  assert.equal(g.player.hp, 8, 'player starts at full bonus HP');
  assert.ok(Math.abs(g.lanternRadius() - (baseRadius + 24)) < 1e-9, 'Lantern Focus widens the starting lantern');

  // Warm Braziers: 1.45x regen at a brazier, same as the bonus says.
  const mk = (bonuses) => {
    const run = new Game(3); run.startGame(undefined, bonuses);
    run.spawnQueue = [];
    run.enemies = [{ type: 'shade', x: ARENA_W - 40, y: ARENA_H - 40, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }];
    run.player.x = BRAZIERS[0].x; run.player.y = BRAZIERS[0].y; run.player.charge = 20;
    step(run, 30);
    return run.player.charge;
  };
  assert.ok(mk({ brazierRegenMult: 1.45 }) > mk({}), 'bonus regen refuels faster than base regen');

  const bad = new Game(3); bad.startGame(undefined, { maxHpBonus: -99, radiusBonus: NaN, brazierRegenMult: 0 });
  assert.equal(bad.player.maxHp, 2, 'HP bonus floors at 2 HP (Fragile Flame allows negative, not below the floor)');
  assert.ok(Math.abs(bad.lanternRadius() - baseRadius) < 1e-9, 'NaN radius bonus adds nothing');
});

test('Trial vows drain faster, cost HP and multiply score (L-012)', () => {
  const mk = (bonuses) => {
    const run = new Game(3); run.startGame(undefined, bonuses);
    run.spawnQueue = []; run.enemies = []; run.player.x = ARENA_W / 2; run.player.y = ARENA_H / 2;
    return run;
  };
  const plain = mk({}); const fast = mk({ drainMult: 1.25 });
  const c0 = plain.player.charge, f0 = fast.player.charge;
  step(plain, 6); step(fast, 6);
  assert.ok(f0 - fast.player.charge > c0 - plain.player.charge, 'drainMult 1.25 drains more per step');
  assert.equal(mk({ maxHpBonus: -2 }).player.maxHp, 4, 'Fragile Flame: 6 - 2 HP');
  assert.equal(mk({ maxHpBonus: -2, drainMult: 1, scoreMult: 1.5, ashesMult: 1.5 }).metaBonuses.scoreMult, 1.5);
  // Kill score: a shade worth 10 floors to 12 at x1.25, 15 at x1.5.
  const killScore = (scoreMult) => {
    const run = mk({ scoreMult });
    run.spawnQueue = []; run.enemies = [];
    run.player.pulseCd = 99; run.player.flareCd = 99; run.player.sparkCd = 99;
    run.damageEnemy({ type: 'shade', x: 10, y: 10, radius: 13, hp: 1, maxHp: 1, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }, 5, 0, 0);
    return run.score;
  };
  assert.equal(killScore(1), 10);
  assert.equal(killScore(1.25), 12);
  assert.equal(killScore(1.5), 15);
});

test('dash grants movement and a cooldown', () => {
  const g = new Game(4); g.startGame();
  const x0 = g.player.x;
  assert.equal(g.doDash(1, 0), true);
  step(g, 12, {});
  assert.ok(g.player.x > x0 + 40, 'dashed right');
  assert.ok(g.player.dashCd > 0);
});

test('first stationary dash goes east, matching the initial facing', () => {
  // Regression pin: reset() seeded dashDy: 1, so a first Shift press with
  // no movement input dashed south despite facing east (facing: 1).
  const g = new Game(4); g.startGame();
  const x0 = g.player.x, y0 = g.player.y;
  assert.equal(g.doDash(0, 0), true);
  step(g, 12, {});
  assert.ok(g.player.x > x0 + 40, 'dashed east');
  assert.ok(Math.abs(g.player.y - y0) < 2, 'did not drift south');
});

test('stationary dash uses last movement direction, not the previous dash', () => {
  // Regression pin: doDash(0, 0) reused the previous dash direction, so
  // walking north, dashing east, then pressing Shift standing still
  // dashed east again instead of continuing north.
  const g = new Game(4); g.startGame();
  step(g, 6, { dy: -1 }); // walk north
  const x0 = g.player.x, y0 = g.player.y;
  g.update(1 / 60, { dash: true }); // stationary dash: should go north
  step(g, 12, {});
  assert.ok(g.player.y < y0 - 40, 'dashed north after walking north');
  assert.ok(Math.abs(g.player.x - x0) < 2, 'did not drift east');
  // An explicit east dash must not become the stationary fallback.
  g.player.dashCd = 0;
  assert.equal(g.doDash(1, 0), true);
  step(g, 12, {});
  g.player.dashCd = 0;
  const x1 = g.player.x, y1 = g.player.y;
  g.update(1 / 60, { dash: true });
  step(g, 12, {});
  assert.ok(g.player.y < y1 - 40, 'stationary dash still goes north, not east');
  assert.ok(Math.abs(g.player.x - x1) < 2, 'did not drift east');
});

test('fractional movement input walks at full speed and records a unit direction', () => {
  // Regression pin: update() only normalised when len > 1, so { dx: 0.5 }
  // walked at half speed and stored lastDx: 0.5, corrupting the next
  // stationary dash. Input is a direction, so any non-zero vector is unit.
  const dummy = (g) => [{ type: 'shade', x: 100, y: 100, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }];
  const g = new Game(4); g.startGame(); g.spawnQueue = []; g.enemies = dummy(g);
  const x0 = g.player.x;
  step(g, 60, { dx: 0.5, dy: 0 }); // 1 second east
  assert.ok(Math.abs(g.player.x - x0 - 220) < 1e-6, 'fractional dx walks at full PLAYER_SPEED');
  assert.equal(g.player.lastDx, 1);
  assert.equal(g.player.lastDy, 0);
  const diag = new Game(4); diag.startGame(); diag.spawnQueue = []; diag.enemies = dummy(diag);
  diag.update(1 / 60, { dx: 0.3, dy: 0.4 }); // length 0.5 -> (0.6, 0.8)
  assert.ok(Math.abs(diag.player.lastDx - 0.6) < 1e-12, 'fractional diagonal normalised');
  assert.ok(Math.abs(diag.player.lastDy - 0.8) < 1e-12, 'fractional diagonal normalised');
});

test('stationary dash after a fractional walk goes at full dash speed', () => {
  // Companion pin: the half-speed lastDx recorded before the fix made the
  // stationary dash travel at 0.5 * DASH_SPEED. The dash lasts 11 steps
  // (DASH_TIME 0.18s at 60 Hz), so full speed moves 11 * 620 / 60 px.
  const g = new Game(4); g.startGame(); g.spawnQueue = [];
  g.enemies = [{ type: 'shade', x: 100, y: 100, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }];
  step(g, 6, { dx: 0.5, dy: 0 }); // fractional walk east
  g.player.dashCd = 0;
  const x1 = g.player.x, y1 = g.player.y;
  g.update(1 / 60, { dash: true }); // stationary dash: should go east at full speed
  assert.equal(g.player.dashDx, 1);
  assert.equal(g.player.dashDy, 0);
  step(g, 11, {});
  assert.ok(Math.abs(g.player.x - x1 - 11 * 620 / 60) < 1e-6, 'stationary dash travels at full DASH_SPEED');
  assert.ok(Math.abs(g.player.y - y1) < 1e-9, 'did not drift');
});

test('dash updates facing from the dash direction, not the previous walk', () => {
  // Regression pin: facing was only updated on the walk branch, so a
  // west dash kept the lantern east (facing: 1) for the whole dash.
  const g = new Game(4); g.startGame();
  assert.equal(g.player.facing, 1, 'starts facing east');
  assert.equal(g.doDash(-1, 0), true);
  assert.equal(g.player.facing, -1, 'west dash faces west immediately');
  const x0 = g.player.x;
  step(g, 12, {});
  assert.ok(g.player.x < x0 - 40, 'dashed west');
  assert.equal(g.player.facing, -1, 'facing stays west after the dash');
  // A vertical dash leaves facing unchanged, mirroring the walk rule.
  g.player.dashCd = 0;
  assert.equal(g.doDash(0, -1), true);
  assert.equal(g.player.facing, -1, 'north dash keeps the last horizontal facing');
  step(g, 12, {}); // let the dash finish before the next one
  // A stationary dash follows lastDx/lastDy, and facing follows it too.
  g.player.dashCd = 0;
  step(g, 6, { dx: -1 }); // walk west (lastDx: -1)
  assert.equal(g.doDash(1, 0), true); // explicit east dash
  step(g, 12, {}); // let the dash finish before the next one
  g.player.dashCd = 0;
  g.update(1 / 60, { dash: true }); // stationary: back west
  assert.equal(g.player.dashDx, -1);
  assert.equal(g.player.facing, -1, 'stationary dash faces the fallback direction');
});

test('dash strikes enemies it passes through, once per dash', () => {
  const g = new Game(4); g.startGame();
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only the dash strike damages
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.lashCd = 99; // hold Solar Lash: it would finish the 2-HP enemy
  const e = { type: 'shade', x: g.player.x + 5, y: g.player.y, radius: 13, hp: 3, maxHp: 3, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  const x0 = e.x;
  assert.equal(g.doDash(1, 0), true);
  step(g, 12, {});
  assert.equal(e.hp, 2, 'struck exactly once despite overlapping the whole dash');
  assert.ok(e.x > x0, 'knocked along the dash direction');
});

test('dash strike emits a dashhit event once per dash, not for enemies behind', () => {
  // Feedback pin: doDash() emits 'dash' before any strike happens, and a
  // non-lethal strike emitted nothing at all (only a killing strike got a
  // 'kill'), so a dash through an enemy sounded identical to a dash
  // through empty air. Each struck enemy must emit exactly one 'dashhit'
  // (the dashHitId once-per-dash rule), and a second dash emits again.
  const g = new Game(4); g.startGame(); g.drainEvents();
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only dash strikes count
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.sunshotCd = 99; // hold Sunshot: it would hit the enemy once the dash carries the player away
  g.player.breakerCd = 99; // hold Breaker: it would hit the tough enemy in its band
  const e = { type: 'shade', x: g.player.x + 5, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  assert.equal(g.doDash(1, 0), true);
  g.drainEvents(); // drop the 'dash' start cue; only strike events count below
  step(g, 12, {});
  const first = g.drainEvents().filter((ev) => ev.type === 'dashhit');
  assert.equal(first.length, 1, 'one dashhit despite overlapping the whole dash');
  assert.equal(first[0].enemyType, 'shade', 'enemy kind rides as enemyType, not the event type');
  assert.equal(e.hp, 98);
  // An enemy behind the dash is not struck and emits no dashhit.
  e.x = g.player.x - 40; e.y = g.player.y;
  g.player.dashCd = 0;
  assert.equal(g.doDash(1, 0), true);
  g.drainEvents();
  step(g, 12, {});
  assert.equal(g.drainEvents().filter((ev) => ev.type === 'dashhit').length, 0,
    'enemy behind the dash emits no dashhit');
  assert.equal(e.hp, 98, 'enemy behind the dash is untouched');
  // A second dash through the enemy emits a fresh dashhit.
  e.x = g.player.x + 5; e.y = g.player.y;
  g.player.dashCd = 0;
  assert.equal(g.doDash(1, 0), true);
  g.drainEvents();
  step(g, 12, {});
  assert.equal(g.drainEvents().filter((ev) => ev.type === 'dashhit').length, 1,
    'second dash strikes (and emits) again');
  assert.equal(e.hp, 97);
});

test('kill events keep their event type, with the enemy kind as enemyType', () => {
  // Regression pin for the emit() shadowing found by the dashhit work:
  // damageEnemy() emitted { type: enemy.type }, and emit() spread the
  // payload after `type`, so every kill arrived as an event typed
  // 'shade'/'skitter' and the audio 'kill' case never fired. The event
  // type must survive; the enemy kind is carried as enemyType.
  const g = new Game(4); g.startGame(); g.drainEvents();
  const e = { type: 'shade', x: 200, y: 200, radius: 13, hp: 1, maxHp: 3, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  g.damageEnemy(e, 1);
  const kills = g.drainEvents().filter((ev) => ev.type === 'kill');
  assert.equal(kills.length, 1, 'exactly one kill event');
  assert.equal(kills[0].enemyType, 'shade');
  assert.equal(kills[0].x, e.x);
  assert.equal(kills[0].y, e.y);
});

test('dash does not strike enemies behind it', () => {
  const g = new Game(4); g.startGame();
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only the dash strike can damage
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.sunshotCd = 99; // hold Sunshot: it would hit the enemy once the dash carries the player away
  g.player.breakerCd = 99; // hold Breaker: hp 3 meets its minimum and the dash carries it into its band
  const e = { type: 'shade', x: g.player.x - 40, y: g.player.y, radius: 13, hp: 3, maxHp: 3, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  assert.equal(g.doDash(1, 0), true);
  step(g, 12, {});
  assert.equal(e.hp, 3, 'enemy behind the dash is untouched');
});

test('dash strike uses the clamped (final) player position at an arena edge', () => {
  // Regression pin: the dash-strike check ran at the pre-clamp position.
  // Dashing west from x = PLAYER_RADIUS (14) overshoots to x ≈ 3.67 for
  // the strike check, so a shade 24px east — inside the 14+13 = 27
  // strike range from the clamped position — was missed. The strike
  // must use the step's final (clamped) position, like contact and
  // Thorn Glow use the post-move position.
  const g = new Game(4); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only the dash strike damages
  g.player.flareCd = 99; // hold the auto-flare (L-056): two enemies in range would fire it
  g.player.x = PLAYER_RADIUS; g.player.y = 300;
  const near = { type: 'shade', x: 38, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const far = { type: 'shade', x: 60, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(near, far);
  assert.equal(g.doDash(-1, 0), true);
  g.update(1 / 60, {});
  assert.equal(g.player.x, PLAYER_RADIUS, 'player stays clamped at the edge');
  assert.equal(near.hp, 98, 'enemy in range of the clamped position is struck');
  assert.equal(far.hp, 99, 'enemy outside strike range of the clamped position is not');
});

test('a second dash strikes again and can kill', () => {
  const g = new Game(4); g.startGame();
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only dash strikes damage
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.lashCd = 99; // hold Solar Lash: it would finish the 1-HP enemy
  const e = { type: 'skitter', x: g.player.x + 5, y: g.player.y, radius: 9, hp: 2, maxHp: 2, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  assert.equal(g.doDash(1, 0), true);
  step(g, 12, {});
  assert.equal(e.hp, 1, 'first dash leaves 1 hp');
  e.x = g.player.x + 5; e.y = g.player.y; // back in front of the player
  g.player.dashCd = 0;
  assert.equal(g.doDash(1, 0), true);
  step(g, 12, {});
  assert.ok(e.dead, 'second dash kills');
  assert.equal(g.kills, 1);
});

test('contact damage respects invulnerability', () => {
  const g = new Game(5); g.startGame();
  const hp0 = g.player.hp;
  g.hurtPlayer(1, g.player.x - 10, g.player.y);
  assert.equal(g.player.hp, hp0 - 1);
  g.hurtPlayer(1, g.player.x - 10, g.player.y);
  assert.equal(g.player.hp, hp0 - 1, 'invulnerable immediately after a hit');
});

test('Q41: low-charge player dashes away from a husk without a second hit', () => {
  // Long-run probe (scripts/longrun-q41-probe.mjs): 65/71 baseline hurts
  // land at charge < 25, and a flee-to-brazier bot takes repeated -2 husk
  // hits 0.9 s apart. This pins the human escape the bot lacks: at charge
  // 10 (pulse unaffordable) a west dash + walk escapes the husk (speed
  // 44 vs player 220) with no hit, while standing still takes -2 hits.
  const make = () => {
    const g = new Game(141); g.startGame(); g.spawnQueue = [];
    g.player.x = 480; g.player.y = 300; g.player.hp = 6; g.player.charge = 10;
    g.player.invuln = 0; g.player.dashTime = 0; g.player.dashCd = 0;
    g.player.pulseCd = 99; g.player.flareCd = 99; g.player.sparkCd = 99;
    g.player.sunshotCd = 99; g.player.polygonRingCd = 99; g.player.reprisalCd = 99;
    g.enemies = [{ type: 'husk', x: 520, y: 300, radius: 28, hp: 9999, maxHp: 9999, speed: 44, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 99 }];
    return g;
  };
  const escape = make();
  escape.update(1 / 60, { dx: -1, dy: 0, dash: true });
  step(escape, 60, { dx: -1, dy: 0 });
  assert.equal(escape.player.hp, 6, 'dash + walk west escapes the husk at low charge');
  assert.ok(520 - escape.player.x > 60, 'player opened real distance from the husk');
  const still = make();
  step(still, 90, {});
  assert.ok(still.player.hp <= 4, `standing still takes husk hits (hp ${still.player.hp})`);
});

test('contact hits on the step an enemy moves into range', () => {
  // Regression pin: contact used the pre-move distance, so an enemy that
  // crossed into the player during a step did not hurt until the next
  // step. At +29px (contact range 14+13=27) closing 2.25px in one step
  // (300 px/s * 0.45 light slow / 60) enters range this step.
  const g = new Game(44); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only contact is measured
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.enemies.push({ type: 'shade', x: g.player.x + 29, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 300, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  g.update(1 / 60, {});
  assert.equal(g.player.hp, 5, 'enemy entering contact range hurts on the same step');
  g.update(1 / 60, {});
  assert.equal(g.player.hp, 5, 'no second hit while invulnerable');
});

test('contact blocked by invulnerability does not consume touchCd', () => {
  // Regression pin: the contact check set e.touchCd = 0.6 even when
  // hurtPlayer() was blocked by invuln, so the enemy could not hit again
  // until touchCd expired (~0.6 s) instead of as soon as invuln did.
  // touchCd is a cooldown for a landed hit, not for an attempt.
  const g = new Game(46); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only contact is measured
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  const e = { type: 'shade', x: g.player.x + 20, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  g.player.invuln = 0.05; // expires after three steps
  step(g, 1);
  assert.equal(g.player.hp, 6, 'invulnerable player takes no damage');
  assert.equal(e.touchCd, 0, 'blocked contact does not consume touchCd');
  step(g, 3); // invuln expires on the third of these steps
  assert.equal(g.player.hp, 5, 'hit lands as soon as invulnerability expires');
  assert.ok(Math.abs(e.touchCd - 0.6) < 1e-9, 'a landed hit does consume touchCd');
});

test('contact blocked by a dash does not consume touchCd', () => {
  // Same defect via the dash shield: dash invulnerability lasts 0.18 s
  // but touchCd lasted 0.6 s, so an enemy overlapped during a dash
  // could not hurt the player for ~0.42 s after the dash ended.
  const g = new Game(47); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only contact is measured
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  const e = { type: 'shade', x: g.player.x + 20, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  g.player.dashTime = 0.05; // still dashing after one step's decrement
  step(g, 1);
  assert.equal(g.player.hp, 6, 'dashing player takes no contact damage');
  assert.equal(e.touchCd, 0, 'dash-blocked contact does not consume touchCd');
  g.player.dashTime = 0; // dash over, enemy still overlapping
  step(g, 1);
  assert.equal(g.player.hp, 5, 'hit lands on the first step after the dash');
});

test('thorn glow uses the post-move position', () => {
  // Lantern radius at full charge is 90 + 100*1.7 = 260. An enemy at
  // +262px moves 16.7px in one step at 1000 px/s (darkness, full speed)
  // into the light: Thorn Glow must burn it this step, not next.
  const g = new Game(45); g.startGame(); g.spawnQueue = []; g.applyBoon('thorn-glow');
  g.player.lanceCd = 99; // hold Radiant Lance: its knockback would push the enemy back out
  const e = { type: 'shade', x: g.player.x + 262, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 1000, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  g.update(1 / 60, {});
  assert.ok(e.x - g.player.x < 260, 'enemy moved into the lantern radius');
  assert.ok(e.hp < 99, 'thorn glow applies on the step it enters the light');
});

test('thorn glow and light-fear use the lantern radius after a hit drains charge', () => {
  // Regression pin: lightR was computed once before the enemy loop, but
  // hurtPlayer() drains 8 charge (-13.6px of radius). A hitter at +25px
  // knocks the player west 14px and shrinks the lantern from 260px to
  // ~246.3px; a second shade at +240px is 254px away after the knockback —
  // inside the stale 260px radius (so it burned and crawled at the
  // light-fear slow) but outside the fresh one. Both the speed slow and
  // the Thorn Glow check must use the post-hit radius for later enemies.
  const g = new Game(98); g.startGame(); g.spawnQueue = []; g.applyBoon('thorn-glow');
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only thorn/contact act
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.sunshotCd = 99; // hold Sunshot: it would hit B at 240px
  g.player.x = 480; g.player.y = 300; g.player.charge = 100; g.player.hp = 6; g.player.invuln = 0;
  const a = { type: 'shade', x: 505, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const b = { type: 'shade', x: 720, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 58, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [a, b];
  g.update(1 / 60, {});
  assert.equal(g.player.hp, 5, 'hitter lands its contact hit');
  assert.ok(g.lanternRadius() < 260, `lantern shrinks after the charge drain (got ${g.lanternRadius()})`);
  assert.equal(b.hp, 99, 'B is outside the fresh lantern radius and must not burn');
  assert.ok(Math.abs(b.x - (720 - 58 / 60)) < 1e-9,
    `B moves at full speed, not the light-fear slow (got x ${b.x})`);
});

test('thorn glow does not burn during spawnGrace, like contact', () => {
  // Regression pin: spawnGrace gated contact only, so the passive Thorn
  // Glow burned a freshly spawned enemy on its first acting step — a
  // probe showed 4-stack Thorn Glow killing a grace skitter before its
  // 0.35s grace expired, and boss summons land inside the lantern 100%
  // of the time when the boss is 100px away. Grace is the player's beat
  // before any uninvited effect lands; deliberate pulse/dash presses
  // still hit grace enemies (see the pulse control below).
  const g = new Game(45); g.startGame(); g.spawnQueue = []; g.applyBoon('thorn-glow');
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only thorn/contact act
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  const e = { type: 'shade', x: g.player.x + 50, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0.35, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  g.update(1 / 60, {});
  assert.equal(e.hp, 99, 'no thorn damage while spawnGrace remains');
  assert.ok(Math.abs(e.spawnGrace - (0.35 - 1 / 60)) < 1e-9, 'grace burns this step');
  e.spawnGrace = 0;
  g.update(1 / 60, {});
  assert.ok(Math.abs(e.hp - (99 - 3 / 60)) < 1e-9, 'thorn burns once grace has expired');
  // Control: a deliberate pulse still damages a grace enemy immediately.
  const g2 = new Game(45); g2.startGame(); g2.spawnQueue = [];
  const e2 = { type: 'shade', x: g2.player.x + 50, y: g2.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0.35, touchCd: 0, dashHitId: 0 };
  g2.enemies.push(e2);
  assert.equal(g2.doPulse(), true, 'pulse fires on a grace enemy');
  assert.equal(e2.hp, 96, 'pulse damage is not gated by spawnGrace');
});

test('thorn glow cannot kill a grace enemy before grace expires', () => {
  // Stronger pin than the single-step check: at 4 stacks (6 dps) the
  // probe killed a 2-HP skitter in 20 grace steps; it must survive
  // every grace step and only die after grace expires.
  const g = new Game(45); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only thorn glow acts
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.lashCd = 99; // hold Solar Lash: it would finish the 2-HP skitter
  for (let i = 0; i < 4; i++) g.applyBoon('thorn-glow');
  const e = { type: 'skitter', x: g.player.x + 50, y: g.player.y, radius: 9, hp: 2, maxHp: 2, speed: 0, damage: 1, seed: 0, spawnGrace: 0.35, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  while (e.spawnGrace > 0) {
    g.update(1 / 60, {});
    // Grace is checked after its decrement, as in the contact check: the
    // step that takes grace to <= 0 may burn, but every step that ends
    // still in grace must not.
    if (e.spawnGrace > 0) {
      assert.ok(!e.dead, `skitter survives grace step (grace ${e.spawnGrace.toFixed(3)})`);
      assert.equal(e.hp, 2, 'skitter takes no thorn damage during grace');
    }
  }
  let steps = 0;
  while (!e.dead && steps < 60) { g.update(1 / 60, {}); steps++; }
  assert.ok(e.dead, 'skitter still dies to thorn glow once grace expires');
});

test('thorn glow burns on the step separation pushes an enemy into the light', () => {
  // Separation is the last movement of a step but ran after the enemy
  // loop's Thorn Glow check, so an enemy pushed into the lantern by
  // separation did not burn until the next step — the same final-position
  // issue iteration 17 fixed for movement and iteration 59 for contact.
  // A at 741 is 261px from the player (just outside the 260px lantern at
  // full charge); B at 747 overlaps it by 6px, so separation pushes A
  // west by ((26 - 6) / 2) * 0.6 = 6px to 735 (255px, inside the light).
  const g = new Game(98); g.startGame(); g.spawnQueue = []; g.applyBoon('thorn-glow');
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only thorn/separation act
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.sunshotCd = 99; // hold Sunshot: it would hit A/B at ~261px
  g.player.farfallCd = 99; // hold Farfall: it would splash A/B at ~261px
  g.player.x = 480; g.player.y = 300; g.player.charge = 100;
  const a = { type: 'shade', x: 741, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const b = { type: 'shade', x: 747, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [a, b];
  g.update(1 / 60, {});
  assert.ok(Math.abs(a.x - 735) < 1e-9, `separation pushes A into the light (got ${a.x})`);
  assert.ok(Math.abs(a.hp - (99 - 3 / 60)) < 1e-9,
    `thorn glow burns on the separation step (hp ${a.hp})`);
  // Control: an enemy already in the light must burn exactly once per
  // step, not once in the loop and again in the post-separation pass.
  const g2 = new Game(98); g2.startGame(); g2.spawnQueue = []; g2.applyBoon('thorn-glow');
  g2.player.pulseCd = 99; // hold the auto-pulse (L-009) so only thorn glow burns
  g2.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g2.player.farfallCd = 99; // hold Farfall alongside the pulse hold
  g2.player.x = 480; g2.player.y = 300; g2.player.charge = 100;
  const solo = { type: 'shade', x: 530, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g2.enemies = [solo];
  g2.update(1 / 60, {});
  assert.ok(Math.abs(solo.hp - (99 - 3 / 60)) < 1e-9,
    `enemy in the light burns once per step, not twice (hp ${solo.hp})`);
});

test('clearing a wave offers boons; choosing one starts the next wave', () => {
  const g = new Game(6); g.startGame();
  g.spawnQueue = []; g.enemies = [];
  step(g, 1);
  assert.equal(g.state, 'boon');
  assert.equal(g.offeredBoons.length, 3);
  const chosen = g.offeredBoons[0];
  const before = g.boonCounts[chosen] ?? 0;
  assert.equal(g.chooseBoon(chosen), true);
  assert.equal(g.state, 'playing');
  assert.equal(g.wave, 2);
  assert.equal(g.boonCounts[chosen], before + 1);
  assert.equal(g.chooseBoon('wide-lantern'), false, 'cannot choose outside boon state');
});

test('boons change derived stats', () => {
  const g = new Game(8);
  const base = g.lanternRadius();
  g.applyBoon('wide-lantern');
  assert.ok(g.lanternRadius() > base + 20);
  g.applyBoon('steady-flame');
  assert.ok(g.derivedStats().drainMult < 1);
});

test('damaging boons have diminishing returns when stacked', () => {
  // Regression pin: linear stacking let a damage-only build reach
  // Thorn Glow 39 dps at 13 stacks and Bright Pulse 9 damage / 260
  // radius at 5 stacks, trivialising late waves. sqrt(stacks) keeps
  // the first stack at its full advertised value and shrinks each
  // further stack's marginal gain.
  const g = new Game(14);
  assert.equal(g.derivedStats().thornDps, 0);
  assert.equal(g.derivedStats().pulseDamage, 3);
  assert.equal(g.derivedStats().pulseRadius, 130);
  g.applyBoon('thorn-glow');
  assert.equal(g.derivedStats().thornDps, 3, 'first Thorn Glow stack: full 3 dps');
  g.applyBoon('bright-pulse');
  assert.ok(Math.abs(g.derivedStats().pulseDamage - 4.2) < 1e-9, 'first Bright Pulse stack: +40% damage');
  assert.ok(Math.abs(g.derivedStats().pulseRadius - 156) < 1e-9, 'first Bright Pulse stack: +20% radius');
  for (let i = 0; i < 3; i++) { g.applyBoon('thorn-glow'); g.applyBoon('bright-pulse'); }
  // 4 stacks: thorn 3*sqrt(4)=6 (not 12); pulse 3*(1+0.4*2)=5.4 (not 7.8), radius 130*1.4=182 (not 234).
  assert.ok(Math.abs(g.derivedStats().thornDps - 6) < 1e-9, '4 Thorn Glow stacks: 6 dps');
  assert.ok(Math.abs(g.derivedStats().pulseDamage - 5.4) < 1e-9, '4 Bright Pulse stacks: 5.4 damage');
  assert.ok(Math.abs(g.derivedStats().pulseRadius - 182) < 1e-9, '4 Bright Pulse stacks: 182 radius');
  for (let i = 0; i < 5; i++) { g.applyBoon('thorn-glow'); g.applyBoon('bright-pulse'); }
  // 9 stacks: thorn 9 (not 27); pulse 6.6 (not 13.8).
  assert.ok(Math.abs(g.derivedStats().thornDps - 9) < 1e-9, '9 Thorn Glow stacks: 9 dps');
  assert.ok(Math.abs(g.derivedStats().pulseDamage - 6.6) < 1e-9, '9 Bright Pulse stacks: 6.6 damage');
  // Marginal gains shrink: stacks 5-9 add less than stacks 1-4 did.
  assert.ok(g.derivedStats().thornDps - 6 < 6 - 0, 'thorn marginal gain shrinks with stacks');
});

test('Q33: Vital Ember heals 2 and raises maxHp, capped at the new maxHp', () => {
  // Sustain evidence (scripts/sustain-q33-probe.mjs): taking Vital Ember
  // when hurt is the only HP recovery, and it extends long runs. Pin the
  // advertised effect so a future refactor cannot silently gut it.
  const g = new Game(33);
  assert.equal(g.player.hp, 6);
  assert.equal(g.player.maxHp, 6);
  g.player.hp = 3; // hurt: heal 2, maxHp 6 -> 7, hp 3 -> 5
  g.applyBoon('vital-ember');
  assert.equal(g.player.maxHp, 7);
  assert.equal(g.player.hp, 5);
  // At full HP the heal still fills to the new maxHp (6+2 capped at 7),
  // so an early pick is not wasted; a second stack heals again.
  const full = new Game(33);
  full.applyBoon('vital-ember');
  assert.equal(full.player.maxHp, 7);
  assert.equal(full.player.hp, 7);
  full.player.hp = 2;
  full.applyBoon('vital-ember');
  assert.equal(full.player.maxHp, 8);
  assert.equal(full.player.hp, 4);
});

test('non-damaging boons have diminishing returns when stacked', () => {
  // Regression pin: linear Wide Lantern / Ember Magnet / Heavy Lantern
  // gave 9 stacks +225 lantern radius, a 358px ember vacuum, and 8.2x
  // knockback. sqrt(stacks) keeps the first stack at its full advertised
  // value and shrinks each further stack's marginal gain. Steady Flame /
  // Swift Dash already diminish exponentially; Vital Ember stays linear
  // (discrete HP), so only these three change here.
  const g = new Game(15);
  assert.equal(g.derivedStats().radiusBonus, 0);
  assert.equal(g.derivedStats().magnetRadius, 56);
  assert.equal(g.derivedStats().knockbackMult, 1);
  g.applyBoon('wide-lantern');
  g.applyBoon('ember-magnet');
  g.applyBoon('heavy-lantern');
  assert.equal(g.derivedStats().radiusBonus, 25, 'first Wide Lantern stack: full +25');
  assert.ok(Math.abs(g.derivedStats().magnetRadius - 89.6) < 1e-9, 'first Ember Magnet stack: +60%');
  assert.ok(Math.abs(g.derivedStats().knockbackMult - 1.8) < 1e-9, 'first Heavy Lantern stack: 1.8x');
  for (let i = 0; i < 3; i++) { g.applyBoon('wide-lantern'); g.applyBoon('ember-magnet'); g.applyBoon('heavy-lantern'); }
  // 4 stacks: radius 25*2=50 (not 100); magnet 56*(1+0.6*2)=123.2 (not 200.8);
  // knockback 1+0.8*2=2.6 (not 4.2).
  assert.equal(g.derivedStats().radiusBonus, 50, '4 Wide Lantern stacks: +50');
  assert.ok(Math.abs(g.derivedStats().magnetRadius - 123.2) < 1e-9, '4 Ember Magnet stacks: 123.2px');
  assert.ok(Math.abs(g.derivedStats().knockbackMult - 2.6) < 1e-9, '4 Heavy Lantern stacks: 2.6x');
  for (let i = 0; i < 5; i++) { g.applyBoon('wide-lantern'); g.applyBoon('ember-magnet'); g.applyBoon('heavy-lantern'); }
  // 9 stacks: radius 25*3=75 (not 225); magnet 56*(1+0.6*3)=156.8 (not 358.4);
  // knockback 1+0.8*3=3.4 (not 8.2).
  assert.equal(g.derivedStats().radiusBonus, 75, '9 Wide Lantern stacks: +75');
  assert.ok(Math.abs(g.derivedStats().magnetRadius - 156.8) < 1e-9, '9 Ember Magnet stacks: 156.8px');
  assert.ok(Math.abs(g.derivedStats().knockbackMult - 3.4) < 1e-9, '9 Heavy Lantern stacks: 3.4x');
});

test('game over at zero hp', () => {
  const g = new Game(9); g.startGame();
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0;
  g.hurtPlayer(1, g.player.x - 10, g.player.y);
  assert.equal(g.state, 'gameover');
  assert.equal(g.player.hp, 0);
});

test('overkill damage clamps hp at zero', () => {
  // Regression pin: a 2-damage hit (brute/boss) at 1 HP took hp to -1
  // instead of 0. The game-over path was unaffected, but the raw value
  // (and the hurt event's hp payload) must never go negative.
  const g = new Game(9); g.startGame();
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0;
  g.hurtPlayer(2, g.player.x - 10, g.player.y);
  assert.equal(g.player.hp, 0);
  assert.equal(g.state, 'gameover');
  const hurt = g.drainEvents().find((e) => e.type === 'hurt');
  assert.ok(hurt, 'hurt event emitted');
  assert.equal(hurt.hp, 0, 'hurt event reports clamped hp');
});

test('ember pickup restores charge and score', () => {
  const g = new Game(10); g.startGame();
  g.player.charge = 10;
  g.embers.push({ x: g.player.x, y: g.player.y, radius: 6, value: 6 });
  step(g, 2);
  assert.ok(g.player.charge > 10);
  assert.ok(g.score >= 10);
  assert.equal(g.embers.length, 0);
});

test('pulse knockback cannot push an enemy outside the arena', () => {
  // Regression pin: a shade at the left spawn edge (x=24) pulsed from the
  // right took 46px of knockback to x=-22 — off the canvas, yet still
  // dealing Thorn Glow / contact damage. It now clamps at its radius.
  const g = new Game(41); g.startGame();
  const e = { type: 'shade', x: 24, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies.push(e);
  g.player.x = 74; // 50px to the right, so knockback pushes the enemy left
  assert.equal(g.doPulse(), true);
  assert.ok(e.hp < 99, 'pulse still damages the clamped enemy');
  assert.equal(e.x, 13, 'knockback clamps at the arena edge');
  assert.ok(e.y >= e.radius && e.y <= ARENA_H - e.radius);
});

test('separation pushes and dart bursts cannot push enemies outside the arena', () => {
  const g = new Game(42); g.startGame();
  // Two overlapping shades at the left edge: separation pushes one out.
  g.enemies = [
    { type: 'shade', x: 13, y: 100, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 },
    { type: 'shade', x: 15, y: 100, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 },
  ];
  step(g, 1);
  for (const e of g.enemies) {
    assert.ok(e.x >= e.radius && e.x <= ARENA_W - e.radius, 'separation keeps x in bounds');
    assert.ok(e.y >= e.radius && e.y <= ARENA_H - e.radius, 'separation keeps y in bounds');
  }
  // A dart bursting left from x=20 would travel to x=-32 in 0.2s.
  const dart = { type: 'dart', x: 20, y: 100, radius: 11, hp: 99, maxHp: 99, speed: 100, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, dartPhase: 2, dartTimer: 10, dartDx: -1, dartDy: 0 };
  g.enemies = [dart];
  step(g, 12);
  assert.equal(dart.x, 11, 'burst movement clamps at the arena edge');
});

test('spawned enemies are always inside the arena', () => {
  // Edge spawns at 24px sit inside boss radii (28-30px); spawning used to
  // place large enemies partly off-canvas before their first move.
  const g = new Game(43); g.startWave(6);
  for (const type of Object.keys(ENEMY_TYPES)) {
    for (let i = 0; i < 50; i++) {
      g.spawnEnemy(type);
      const e = g.enemies.at(-1);
      assert.ok(e.x >= e.radius && e.x <= ARENA_W - e.radius, `${type} spawn x in bounds`);
      assert.ok(e.y >= e.radius && e.y <= ARENA_H - e.radius, `${type} spawn y in bounds`);
    }
  }
});

test('edge spawn keeps the furthest try when no try reaches the player minimum', () => {
  // Regression pin: edge spawns re-roll up to 12 times to stay >=160px
  // from the player, but on all-miss the old code fell back to the LAST
  // try — when the player hugged a corner, that could be ~19px away,
  // point-blank with only spawnGrace for notice (boss summons already
  // keep the furthest angle tried, iteration 52). Stub the RNG so every
  // try lands on the top edge near the player: try 1 at x=30, try 2 at
  // x=170 (156px away — still a miss, but the furthest), then x=30 again.
  // The spawn must be the furthest try, not the last.
  const g = new Game(1); g.startGame();
  g.enemies = []; g.spawnQueue = ['shade']; g.spawnTimer = 0;
  g.player.x = 14; g.player.y = 14;
  const seq = [0.1, 0, 0.1, 140 / 900, ...Array.from({ length: 10 }, () => [0.1, 0]).flat()];
  let i = 0;
  g.rng = () => (i < seq.length ? seq[i++] : 0.5);
  g.update(1 / 60, {});
  assert.equal(g.enemies.length, 1, 'one queued shade spawned');
  const e = g.enemies[0];
  assert.ok(Math.abs(e.x - 170) < 1e-9 && e.y === 24,
    `spawn uses the furthest try (170, 24), not the last (30, 24): got (${e.x}, ${e.y})`);
  assert.ok(Math.hypot(e.x - 14, e.y - 14) > 150, 'spawn is not point-blank');
  // Control: a first try meeting the minimum still wins immediately.
  const g2 = new Game(1); g2.startGame();
  g2.enemies = []; g2.spawnQueue = ['shade']; g2.spawnTimer = 0;
  g2.player.x = 14; g2.player.y = 14;
  const seq2 = [0.1, 570 / 900]; // top edge, x=600 — well away
  let j = 0;
  g2.rng = () => (j < seq2.length ? seq2[j++] : 0.5);
  g2.update(1 / 60, {});
  assert.equal(g2.enemies[0].x, 600, 'first successful try is used, unchanged');
});

test('dead enemies do not act in the enemy loop: no summons, no movement', () => {
  // Regression pin: the enemy loop processed every enemy in this.enemies
  // without skipping dead ones, so a Warden killed by a pulse with an
  // expired summonTimer still summoned two shades, and a dead shade
  // moved one extra step toward the player.
  const g = new Game(99); g.startGame(); g.spawnQueue = [];
  const warden = { type: 'warden', x: g.player.x + 50, y: g.player.y, radius: 30, hp: 3, maxHp: 60, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 };
  g.enemies = [warden];
  assert.equal(g.doPulse(), true);
  assert.ok(warden.dead, 'pulse kills the warden');
  g.update(1 / 60, {});
  assert.equal(g.enemies.length, 0, 'dead boss summons nothing and is filtered out');

  // A dead enemy must not move in the enemy loop either: pulse knockback
  // puts the shade at +96; one update must leave it there.
  const g2 = new Game(99); g2.startGame(); g2.spawnQueue = [];
  const shade = { type: 'shade', x: g2.player.x + 50, y: g2.player.y, radius: 13, hp: 3, maxHp: 3, speed: 600, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g2.enemies = [shade];
  assert.equal(g2.doPulse(), true);
  assert.ok(shade.dead, 'pulse kills the shade');
  assert.equal(shade.x - g2.player.x, 96, 'knockback position before the update');
  g2.update(1 / 60, {});
  assert.equal(shade.x - g2.player.x, 96, 'dead shade does not move in the enemy loop');
});

test('separation does not shove living enemies off dead ones', () => {
  // Regression pin: iteration 25 made the enemy loop skip dead enemies,
  // but the separation pass after it still iterated the live array, so a
  // corpse overlapping a living enemy pushed the living one by up to
  // ~6.6px on the step the corpse was filtered out. Dead enemies must not
  // act — including by moving other enemies.
  // A pre-dead enemy overlapping a living one: the living one stays put.
  const g = new Game(98); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only separation acts
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  const dead = { type: 'shade', x: 100, y: 100, radius: 13, hp: 0, maxHp: 3, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, dead: true };
  const live = { type: 'shade', x: 104, y: 100, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [dead, live];
  g.update(1 / 60, {});
  assert.equal(live.x, 104, 'dead enemy does not push a living neighbour');
  assert.equal(g.enemies.length, 1, 'dead enemy filtered out');

  // An enemy killed by Thorn Glow during the enemy loop is still in the
  // array when separation runs in the same step; it must not push the
  // living neighbour it overlaps (victim hp 0.04 < one step of 3 dps).
  const g2 = new Game(98); g2.startGame(); g2.spawnQueue = [];
  g2.player.pulseCd = 99; // hold the auto-pulse (L-009) so only thorn glow kills
  g2.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g2.applyBoon('thorn-glow');
  const victim = { type: 'shade', x: g2.player.x + 50, y: g2.player.y, radius: 13, hp: 0.04, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const neighbour = { type: 'shade', x: g2.player.x + 54, y: g2.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g2.enemies = [victim, neighbour];
  g2.update(1 / 60, {});
  assert.ok(victim.dead, 'thorn glow kills the victim in the enemy loop');
  assert.equal(neighbour.x - g2.player.x, 54, 'living neighbour is not shoved by the corpse');
  assert.equal(g2.enemies.length, 1, 'only the living enemy remains');
});

test('coincident enemies separate instead of stacking forever', () => {
  // The separation pass guarded on `d > 0`, so two enemies at exactly the
  // same point (e.g. both clamped into the same arena corner by pulse
  // knockback) never separated: the pass skipped the pair every step and
  // they stayed stacked into one blob. A coincident pair must split
  // along a deterministic axis (the earlier enemy west, the later east),
  // preserving the pair's midpoint, and keep separating while overlapped.
  const g = new Game(98); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only separation acts
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.tetherCd = 99; // hold Lantern Tether: its pull would move the pair
  g.player.x = 480; g.player.y = 300; // 80px away: no contact, no knockback
  const a = { type: 'shade', x: 400, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const b = { type: 'shade', x: 400, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [a, b];
  g.update(1 / 60, {});
  // min = 26, so each moves ((26 - 0) / 2) * 0.6 = 7.8px off the shared point.
  assert.ok(Math.abs(a.x - 392.2) < 1e-6, `first enemy moves west (got ${a.x})`);
  assert.ok(Math.abs(b.x - 407.8) < 1e-6, `second enemy moves east (got ${b.x})`);
  assert.equal(a.y, 300); assert.equal(b.y, 300);
  assert.ok(Math.abs((a.x + b.x) / 2 - 400) < 1e-9, 'midpoint preserved');
  g.update(1 / 60, {});
  assert.ok(b.x - a.x > 15.6, `pair keeps separating while overlapped (gap ${b.x - a.x})`);

  // A non-coincident overlapping pair must split apart too: the push axis
  // used to point from the later enemy to the earlier one while the pushes
  // still ran against/along it, pulling a 10px-apart pair to 2.8px instead
  // of 18.6px. Here each moves ((26 - 10) / 2) * 0.6 = 4.8px away.
  const g2 = new Game(98); g2.startGame(); g2.spawnQueue = [];
  g2.player.pulseCd = 99; // hold the auto-pulse (L-009) so only separation acts
  g2.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g2.player.tetherCd = 99; // hold Lantern Tether: its pull would move the pair
  g2.player.x = 480; g2.player.y = 300;
  const c = { type: 'shade', x: 400, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const d2 = { type: 'shade', x: 410, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g2.enemies = [c, d2];
  g2.update(1 / 60, {});
  assert.ok(Math.abs(c.x - 395.2) < 1e-6, `first enemy moves away west (got ${c.x})`);
  assert.ok(Math.abs(d2.x - 414.8) < 1e-6, `second enemy moves away east (got ${d2.x})`);
});

test('contact lands on the step separation pushes an enemy into touch range', () => {
  // Separation is the last movement of a step but ran after the enemy
  // loop's contact check, so an enemy pushed into touch range by
  // separation hit a full step late (the same final-position issue
  // iteration 17 fixed for movement). A at 28px from the player is
  // outside the strict <27 contact range and B at 34px is harmless, but
  // their 6px overlap pushes A west by ((26 - 6) / 2) * 0.6 = 6px, to
  // 22px — the hit must land on this step, not the next.
  const g = new Game(98); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only separation/contact act
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.reprisalCd = 99; // hold Ember Reprisal: a burst would knock A off its separation position
  g.player.tetherCd = 99; // hold Lantern Tether: its pull would move A before separation
  g.player.x = 480; g.player.y = 300; g.player.hp = 6; g.player.invuln = 0;
  const a = { type: 'shade', x: 508, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const b = { type: 'shade', x: 514, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [a, b];
  g.update(1 / 60, {});
  assert.ok(Math.abs(a.x - 502) < 1e-6, `separation pushes A into touch range (got ${a.x})`);
  assert.ok(Math.abs(b.x - 520) < 1e-6, `separation pushes B east (got ${b.x})`);
  assert.equal(g.player.hp, 5, 'contact lands on the separation step');
  g.update(1 / 60, {});
  assert.equal(g.player.hp, 5, 'no second hit during invulnerability');
});

test('boss summons first act on the next step, not their spawn step', () => {
  // The enemy loop used to iterate the live array, so summons pushed by
  // a boss were visited in the same step: they moved off the summon
  // ring and burned a step of spawnGrace before ever being rendered.
  const g = new Game(99); g.startGame(); g.spawnQueue = [];
  const boss = { type: 'warden', x: g.player.x + 200, y: g.player.y, radius: 30, hp: 9999, maxHp: 9999, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 };
  g.enemies = [boss];
  g.update(1 / 60, {});
  const shades = g.enemies.filter((e) => e.type === 'shade');
  assert.equal(shades.length, 2, 'warden summoned two shades');
  for (const s of shades) {
    assert.ok(Math.abs(Math.hypot(s.x - boss.x, s.y - boss.y) - 60) < 1e-9,
      'summon stays on the 60px ring until next step');
    assert.equal(s.spawnGrace, 0.35, 'summon keeps its full spawnGrace');
  }
});

test('boss summons are not separation-shoved on their spawn step', () => {
  // Summons are pushed onto this.enemies during the enemy loop, so the
  // post-loop separation pass used to include them: a summon landing
  // within a radius sum of a pre-existing enemy (or of the other
  // summon) was pushed off the 60px ring on its spawn step, and the
  // neighbour was shoved too — the same "spawns act on their spawn
  // step" hole iteration 37 closed for queued spawns. Separation must
  // only move enemies that were on the field when the step began.
  const g = new Game(4); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only separation acts
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.tetherCd = 99; // hold Lantern Tether: its pull would move the filler
  g.player.invuln = 10; // isolate separation: no contact knockback
  const boss = { type: 'warden', x: 480, y: 300, radius: 30, hp: 9999, maxHp: 9999, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 };
  // 50px east of the boss: clear of the boss (30+13 < 50) but within
  // reach of a summon on the 60px ring (13+13 = 26).
  const filler = { type: 'shade', x: 530, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [boss, filler];
  g.player.x = 480; g.player.y = 300; // every ring point is <80px away, so all 8 re-rolls fail deterministically
  g.update(1 / 60, {});
  const summons = g.enemies.filter((e) => e !== boss && e !== filler);
  assert.equal(summons.length, 2, 'warden summoned two shades');
  for (const s of summons) {
    assert.ok(Math.abs(Math.hypot(s.x - boss.x, s.y - boss.y) - 60) < 1e-9,
      `summon stays on the 60px ring until next step (got ${Math.hypot(s.x - boss.x, s.y - boss.y)})`);
    assert.equal(s.spawnGrace, 0.35, 'summon keeps its full spawnGrace');
  }
  assert.equal(filler.x, 530, 'pre-existing enemy is not shoved by a fresh summon');
  assert.equal(filler.y, 300);
});

test('enemies after a lethal contact do not move on the death step', () => {
  // Regression pin: iteration 26 recorded that the enemy loop kept
  // processing remaining enemies on the one step the player dies — a far
  // enemy still moved (100 px/s in light: 100 * 0.45 / 60 = 0.75px) and a
  // boss could still summon. Once hurtPlayer() ends the run, the loop
  // must stop.
  const g = new Game(97); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only contact can end the run
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.tetherCd = 99; // hold Lantern Tether: its pull would move the far enemy
  g.player.sunshotCd = 99; // hold Sunshot: its knockback would move the far enemy
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0;
  const killer = { type: 'shade', x: g.player.x + 20, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const far = { type: 'shade', x: g.player.x + 200, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 100, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [killer, far];
  const farX0 = far.x;
  g.update(1 / 60, {});
  assert.equal(g.state, 'gameover', 'lethal contact ends the run');
  assert.equal(g.player.hp, 0);
  assert.equal(far.x, farX0, 'enemy later in the loop does not move after the player dies');
});

test('a boss does not summon on the step the player dies', () => {
  // Same death-step guard as above, via the summon branch: the boss's
  // summonTimer is expired, but the killer is first in the loop, so the boss must
  // not be processed at all on this step.
  const g = new Game(96); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only contact can end the run
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0;
  const killer = { type: 'shade', x: g.player.x + 20, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const boss = { type: 'warden', x: g.player.x + 200, y: g.player.y, radius: 30, hp: 9999, maxHp: 9999, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 };
  g.enemies = [killer, boss];
  g.update(1 / 60, {});
  assert.equal(g.state, 'gameover', 'lethal contact ends the run');
  assert.equal(g.enemies.length, 2, 'boss summoned nothing on the death step');
});

test('a boss killed by Thorn Glow does not summon on its death step', () => {
  // Regression pin: the summon check ran before movement/Thorn Glow, so a
  // boss whose hp fell to one step of Thorn Glow (3 dps * 1/60 = 0.05)
  // with an expired summonTimer still spawned a pair first. Dead enemies
  // do not act, including by summoning; the summon check now runs last
  // in the enemy's step, after Thorn Glow and contact.
  const g = new Game(99); g.startGame(); g.spawnQueue = []; g.applyBoon('thorn-glow');
  const boss = { type: 'warden', x: g.player.x + 50, y: g.player.y, radius: 30, hp: 0.04, maxHp: 60, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 };
  g.enemies = [boss];
  g.update(1 / 60, {});
  assert.ok(boss.dead, 'thorn glow kills the boss this step');
  assert.equal(g.enemies.length, 0, 'thorn-killed boss summoned nothing and is filtered out');
  // Control: a boss that survives the same step still summons.
  const g2 = new Game(99); g2.startGame(); g2.spawnQueue = []; g2.applyBoon('thorn-glow');
  g2.enemies = [{ type: 'warden', x: g2.player.x + 50, y: g2.player.y, radius: 30, hp: 99, maxHp: 99, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 }];
  g2.update(1 / 60, {});
  assert.equal(g2.enemies.length, 3, 'living boss still summons its pair');
});

test('a boss whose contact ends the run does not summon on that step', () => {
  // Companion pin via the boss's own contact hit (the previous test has
  // a different enemy kill the player first). The summon check now runs
  // after contact, so a lethal contact ends the step before any summon;
  // a non-lethal contact still summons, as before.
  const g = new Game(96); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only contact acts
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0;
  g.enemies = [{ type: 'warden', x: g.player.x + 20, y: g.player.y, radius: 30, hp: 9999, maxHp: 9999, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 }];
  g.update(1 / 60, {});
  assert.equal(g.state, 'gameover', 'boss contact ends the run');
  assert.equal(g.enemies.length, 1, 'boss summoned nothing on the death step');
  const g2 = new Game(96); g2.startGame(); g2.spawnQueue = [];
  g2.player.pulseCd = 99; // hold the auto-pulse (L-009) so only contact acts
  g2.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g2.player.hp = 6; g2.player.invuln = 0; g2.player.dashTime = 0;
  g2.enemies = [{ type: 'warden', x: g2.player.x + 20, y: g2.player.y, radius: 30, hp: 9999, maxHp: 9999, speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, summonTimer: 0.001 }];
  g2.update(1 / 60, {});
  assert.equal(g2.player.hp, 4, 'non-lethal contact still lands');
  assert.equal(g2.enemies.length, 3, 'boss still summons after a non-lethal contact');
});

test('ember is not collected on the step the player dies', () => {
  // Regression pin: iteration 27 stopped the enemy loop on the death
  // step, but the ember tail after it still ran, so an ember at the
  // player's feet scored +10 and refuelled after the run had ended.
  const g = new Game(95); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only contact can end the run
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0;
  const killer = { type: 'shade', x: g.player.x + 20, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [killer];
  g.embers = [{ x: g.player.x, y: g.player.y, radius: 6, value: 6 }];
  const score0 = g.score;
  g.update(1 / 60, {});
  assert.equal(g.state, 'gameover', 'lethal contact ends the run');
  assert.equal(g.score, score0, 'no score from an ember collected after death');
  assert.equal(g.embers.length, 1, 'ember remains on the field');
});

test('separation does not move enemies on the step the player dies', () => {
  // Same death-step guard as above, via the separation pass: it ran
  // after the loop broke and shoved overlapping living enemies by
  // ~6.6px even though the run was already over. Dead enemies killed
  // earlier in the step must still be filtered out.
  const g = new Game(94); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only thorn/contact act
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0;
  g.applyBoon('thorn-glow');
  const victim = { type: 'shade', x: g.player.x + 50, y: g.player.y, radius: 13, hp: 0.04, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const killer = { type: 'shade', x: g.player.x + 20, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const a = { type: 'shade', x: 200, y: 200, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  const b = { type: 'shade', x: 204, y: 200, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [victim, killer, a, b];
  g.update(1 / 60, {});
  assert.equal(g.state, 'gameover', 'lethal contact ends the run');
  assert.ok(victim.dead, 'thorn glow kills the victim before the death');
  assert.equal(a.x, 200, 'separation does not shove after death');
  assert.equal(b.x, 204, 'separation does not shove after death');
  assert.equal(g.enemies.length, 3, 'dead victim is still filtered out');
});

test('no spawn or brazier refuel on the step a lethal pulse kills the player', () => {
  // Regression pin: iterations 27-28 ended the step when the player died
  // in the enemy loop, but a bloom killed by the pulse itself exploded
  // onto the player before that loop ran — the step then still spawned
  // the next queued enemy and left the dead bloom unfiltered.
  const g = new Game(95); g.startGame();
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0;
  g.player.charge = 100; g.player.pulseCd = 0;
  g.enemies = [
    { type: 'bloom', x: g.player.x + 10, y: g.player.y, radius: 14, hp: 1, maxHp: 4, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 },
    { type: 'shade', x: g.player.x + 50, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 },
  ];
  g.spawnQueue = ['skitter']; g.spawnTimer = 0.6; // expires only after the fuse fires
  g.update(1 / 60, {}); // auto-pulse fires (bloom in range), fuse pending (Q24)
  assert.equal(g.state, 'playing', 'fuse delays the explosion');
  assert.equal(g.pendingExplosions.length, 1, 'killed bloom schedules one fuse');
  for (let i = 0; i < 35; i++) g.update(1 / 60, {});
  assert.equal(g.state, 'gameover', 'bloom explosion ends the run');
  assert.deepEqual(g.enemies.map((e) => e.type), ['shade'], 'no spawn after death; dead bloom filtered');
  assert.equal(g.spawnQueue.length, 1, 'queued spawn is not consumed after death');
});

test('a dash strike schedules a fuse instead of killing the player instantly', () => {
  // Q24: on the dash's final step dashTime crosses <= 0, but the struck
  // bloom now starts a 0.5s fuse instead of exploding in the same step,
  // so the run survives the strike itself and only ends when the fuse
  // fires on a later step.
  const g = new Game(95); g.startGame();
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0.01;
  g.player.dashDx = 1; g.player.dashDy = 0; g.player.dashId = 1;
  g.player.charge = 100; g.player.pulseCd = 0;
  const far = { type: 'shade', x: g.player.x + 100, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [
    { type: 'bloom', x: g.player.x + 10, y: g.player.y, radius: 14, hp: 1, maxHp: 4, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 },
    far,
  ];
  g.spawnQueue = [];
  g.update(1 / 60, {}); // dash strike kills the bloom; fuse pending
  assert.equal(g.state, 'playing', 'fuse delays the explosion');
  assert.equal(g.pendingExplosions.length, 1, 'struck bloom schedules one fuse');
  assert.ok(far.hp <= 96, 'far shade may be pulsed while the fuse is pending');
  for (let i = 0; i < 35; i++) g.update(1 / 60, {});
  assert.equal(g.state, 'gameover', 'bloom explosion ends the run');
  assert.deepEqual(g.enemies.map((e) => e.type), ['shade'], 'dead bloom filtered');
});

test('pulse loop stops after a lethal bloom explosion instead of hitting later enemies', () => {
  // Regression pin: iterations 27-29 ended the step when the player died,
  // but doPulse()'s own loop kept hitting enemies later in the array after
  // a killed bloom exploded lethally, so a shade later in the pulse took
  // explosion + pulse damage (99 -> 93) after the run had ended. The
  // explosion's own blast pass still lands (simultaneous blast, as the
  // dash test above pins); only the remaining pulse hits must stop.
  const g = new Game(95); g.startGame(); g.spawnQueue = [];
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0;
  g.player.charge = 100; g.player.pulseCd = 0;
  const far = { type: 'shade', x: g.player.x + 120, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [
    { type: 'bloom', x: g.player.x + 10, y: g.player.y, radius: 14, hp: 1, maxHp: 4, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 },
    far,
  ];
  g.update(1 / 60, {}); // auto-pulse fires (bloom in range), fuse pending (Q24)
  assert.equal(g.state, 'playing', 'fuse delays the explosion');
  const hpAfterPulse = far.hp;
  assert.ok(hpAfterPulse < 99, 'pulse loop continues while the fuse is pending');
  g.player.charge = 0; // hold off further auto-attacks during the fuse
  for (let i = 0; i < 35; i++) g.update(1 / 60, {});
  assert.equal(g.state, 'gameover', 'bloom explosion ends the run');
  assert.equal(far.hp, hpAfterPulse, 'far shade is 110px from the bloom: outside the 80px blast, pulse damage only');
  assert.equal(g.kills, 1, 'only the bloom scores a kill');
});

test('a bloom killed by a lethal blast does not chain another explosion', () => {
  // Regression pin: explode()'s blast pass still lands after a lethal
  // hit (simultaneous), but a second bloom killed by that blast used to
  // explode again, damaging and scoring after gameover. A at +10 explodes
  // onto the 1-HP player; B at +40 (30px from A) dies from A's blast;
  // C at +100 is 90px from A (outside A's blast) but 60px from B, so
  // only a chained explosion from B could reach it.
  const mk = (type, x, y, hp) => ({ type, x, y, radius: type === 'bloom' ? 14 : 13, hp, maxHp: hp, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const g = new Game(95); g.startGame(); g.spawnQueue = [];
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0;
  const a = mk('bloom', g.player.x + 10, g.player.y, 1);
  const b = mk('bloom', g.player.x + 40, g.player.y, 3);
  const c = mk('shade', g.player.x + 100, g.player.y, 99);
  g.enemies = [a, b, c];
  g.damageEnemy(a, 1);
  assert.equal(g.state, 'playing', 'fuse delays the explosion');
  assert.equal(g.pendingExplosions.length, 1, 'only A is fusing');
  g.player.charge = 0; g.player.pulseCd = 99; // hold auto-attacks: only the fuse should act
  for (let i = 0; i < 35; i++) g.update(1 / 60, {});
  assert.equal(g.state, 'gameover', 'lethal explosion ends the run');
  assert.ok(b.dead, 'B dies from the killing bloom\'s blast');
  assert.equal(c.hp, 99, 'no chained explosion from B after death');
  assert.equal(g.drainEvents().filter((e) => e.type === 'explode').length, 1, 'only the killing bloom explodes');
});

test('bloom chains still propagate while the run is playing', () => {
  // Control for the lethal-chain guard: with the player surviving,
  // B's blast must still reach C (same geometry as above), so the
  // guard stops only post-death chains, not chaining itself.
  const mk = (type, x, y, hp) => ({ type, x, y, radius: type === 'bloom' ? 14 : 13, hp, maxHp: hp, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const g = new Game(95); g.startGame(); g.spawnQueue = [];
  g.player.reprisalCd = 99; // hold Ember Reprisal: a burst on the blast hit would damage C directly
  const a = mk('bloom', g.player.x + 10, g.player.y, 1);
  const b = mk('bloom', g.player.x + 40, g.player.y, 3);
  const c = mk('shade', g.player.x + 100, g.player.y, 99);
  g.enemies = [a, b, c];
  g.player.charge = 0; g.player.pulseCd = 99; // hold auto-attacks: only fuses should damage C
  g.damageEnemy(a, 1);
  for (let i = 0; i < 70; i++) g.update(1 / 60, {}); // A fuse, then B fuse
  assert.equal(g.state, 'playing', 'player survives the first blast');
  assert.ok(b.dead, 'B dies from A\'s blast');
  assert.equal(c.hp, 96, 'chained explosion from B damages C while playing');
});

test('dash-strike loop stops after a lethal bloom explosion instead of striking later enemies', () => {
  // Same within-loop hole as the pulse test, via the dash-strike phase:
  // on the dash's final step the struck bloom explodes lethally, and the
  // loop then struck a shade in range (blast 3 + dash strike 1 = 95)
  // instead of ending the step. The blast itself still lands (96), but
  // the shade must not be marked as dash-struck.
  const g = new Game(95); g.startGame(); g.spawnQueue = [];
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0.01; g.player.pulseCd = 99;
  g.player.dashDx = 1; g.player.dashDy = 0; g.player.dashId = 1;
  const shade = { type: 'shade', x: g.player.x + 20, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [
    { type: 'bloom', x: g.player.x + 10, y: g.player.y, radius: 14, hp: 1, maxHp: 4, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 },
    shade,
  ];
  g.update(1 / 60, {});
  assert.equal(g.state, 'playing', 'fuse delays the explosion');
  assert.equal(g.pendingExplosions.length, 1, 'struck bloom schedules one fuse');
  assert.equal(shade.hp, 98, 'dash loop strikes the shade while the fuse is pending');
  g.player.charge = 0; // hold off further auto-attacks during the fuse
  for (let i = 0; i < 35; i++) g.update(1 / 60, {});
  assert.equal(g.state, 'gameover', 'bloom explosion ends the run');
  assert.equal(shade.hp, 95, 'shade takes dash strike (1) plus explosion damage (3)');
});

test('startGame(seed) reseeds the RNG: the same seed reproduces the same spawns', () => {
  // Regression pin: main.js constructed one Game(20261229) and
  // startGame() never reseeded it, so every page load replayed the
  // identical spawn positions, speeds, ember drops and boon rolls.
  // Reseeding on start makes the run depend on the seed, not on how
  // much RNG the previous run happened to consume.
  const spawns = (g) => {
    const out = [];
    for (let i = 0; i < 5; i++) {
      g.spawnEnemy(['shade', 'skitter', 'brute'][i % 3]);
      const e = g.enemies.at(-1);
      out.push([e.x, e.y, e.speed, e.seed]);
    }
    return out;
  };
  const a = new Game(1); a.startGame(42);
  const b = new Game(999); b.startGame(42); // construction seed must not matter
  assert.deepEqual(spawns(b), spawns(a), 'same startGame seed, same spawn sequence');
  assert.equal(a.seed, 42, 'seed recorded on the game');
});

test('startGame with different seeds diverges, and restarting with a seed reproduces', () => {
  const firstSpawn = (g) => {
    g.spawnEnemy('shade');
    const e = g.enemies[0];
    return [e.x, e.y, e.speed];
  };
  const a = new Game(1); a.startGame(42);
  const b = new Game(1); b.startGame(43);
  assert.notDeepEqual(firstSpawn(b), firstSpawn(a), 'different seeds, different first spawn');

  // Consume RNG, then restart with the same seed: the next run must
  // replay the seed's sequence from the top, not continue it.
  const g = new Game(7); g.startGame(42);
  for (let i = 0; i < 3; i++) g.spawnEnemy('shade');
  g.startGame(42);
  const fresh = new Game(7); fresh.startGame(42);
  assert.deepEqual(firstSpawn(g), firstSpawn(fresh), 'restart with same seed reproduces the fresh run');
});

test('queued spawn first acts on the next step, keeping full spawnGrace', () => {
  // Regression pin: queued spawns ran before the enemy loop, so a fresh
  // enemy lost a step of spawnGrace and moved off its spawn position on
  // its very first step. Boss summons were pinned to first act on the
  // next step (iteration 25); queued spawns must follow the same rule.
  const seed = 88;
  const g = new Game(seed); g.startGame();
  g.spawnQueue = ['shade']; g.spawnTimer = 0.01; g.enemies = [];
  // A twin game spawning directly consumes the same RNG sequence, so its
  // shade is exactly where the queued spawn should land untouched.
  const ref = new Game(seed); ref.startGame(); ref.spawnEnemy('shade');
  const expected = ref.enemies[0];
  g.update(1 / 60, {});
  assert.equal(g.enemies.length, 1, 'queued spawn landed');
  assert.equal(g.enemies[0].x, expected.x, 'spawn position unchanged on the spawn step');
  assert.equal(g.enemies[0].y, expected.y, 'spawn position unchanged on the spawn step');
  assert.equal(g.enemies[0].spawnGrace, 0.35, 'full spawnGrace kept until the next step');
  const spawnX = g.enemies[0].x, spawnY = g.enemies[0].y;
  g.update(1 / 60, {});
  assert.ok(Math.hypot(g.enemies[0].x - spawnX, g.enemies[0].y - spawnY) > 0,
    'enemy moves from the next step on');
  assert.ok(Math.abs(g.enemies[0].spawnGrace - (0.35 - 1 / 60)) < 1e-9, 'grace burns from the next step');
});

test('no queued spawn is consumed on the step the player dies in the enemy loop', () => {
  // Companion pin: spawning used to run before the enemy loop, so a
  // lethal contact still consumed the queued spawn (and added an enemy)
  // on the death step. The step must end before spawning, as it does for
  // deaths in the dash/pulse phases (iteration 29).
  const g = new Game(87); g.startGame();
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only contact can end the run
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0;
  g.enemies = [{
    type: 'shade', x: g.player.x + 20, y: g.player.y, radius: 13,
    hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0,
    touchCd: 0, dashHitId: 0,
  }];
  g.spawnQueue = ['skitter']; g.spawnTimer = 0.01;
  g.update(1 / 60, {});
  assert.equal(g.state, 'gameover', 'lethal contact ends the run');
  assert.equal(g.enemies.length, 1, 'no enemy spawned on the death step');
  assert.deepEqual(g.spawnQueue, ['skitter'], 'queued spawn not consumed after death');
});

test('queued spawns wait at MAX_ENEMIES instead of flooding the field', () => {
  // Regression pin: MAX_ENEMIES was enforced only for boss summons, so a
  // player who was not killing fast enough accumulated every queued
  // spawn (all 52 on wave 20 in a probe) and the O(n^2) separation pass
  // grew with it. The queued spawn must wait at the cap, keeping its
  // expired timer, and land once a slot frees up.
  const g = new Game(87); g.startGame(); g.spawnQueue = [];
  const fillers = Array.from({ length: 30 }, (_, i) => ({ type: 'shade', x: 100 + (i % 6) * 60, y: 100 + Math.floor(i / 6) * 60, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }));
  g.enemies = fillers;
  g.spawnQueue = ['skitter']; g.spawnTimer = 0.01;
  g.update(1 / 60, {});
  assert.equal(g.enemies.length, 30, 'no spawn past the cap');
  assert.deepEqual(g.spawnQueue, ['skitter'], 'queued spawn is not consumed at the cap');
  assert.ok(g.spawnTimer <= 0, 'blocked spawn keeps its expired timer so it retries');
  g.enemies.pop(); // one slot frees up
  g.update(1 / 60, {});
  assert.equal(g.enemies.length, 30, 'held spawn lands once there is room');
  assert.equal(g.enemies.at(-1).type, 'skitter');
  assert.deepEqual(g.spawnQueue, [], 'queue drains after the held spawn lands');
  assert.ok(g.spawnTimer > 0, 'timer resets only on an actual spawn');
});

test('queued spawn below MAX_ENEMIES still spawns on schedule', () => {
  // Control for the cap guard: 29 enemies leaves one slot, so an expired
  // timer spawns immediately (as it did before the guard existed).
  const g = new Game(87); g.startGame(); g.spawnQueue = [];
  const fillers = Array.from({ length: 29 }, (_, i) => ({ type: 'shade', x: 100 + (i % 6) * 60, y: 100 + Math.floor(i / 6) * 60, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }));
  g.enemies = fillers;
  g.spawnQueue = ['skitter']; g.spawnTimer = 0.01;
  g.update(1 / 60, {});
  assert.equal(g.enemies.length, 30, 'spawn lands at 29 enemies');
  assert.equal(g.enemies.at(-1).type, 'skitter');
});

test('bloom blast radii are strict and deal 3 damage to neighbours', () => {
  // The blast radii used to be hardcoded 72/80 in explode() with no test
  // pinning them; render.js draws its telegraph ring at the player
  // radius, so the constants and the strict-< boundaries must stay in
  // step. Player at 71px is hurt, at exactly 72px is safe.
  assert.equal(BLOOM_BLAST_PLAYER_RADIUS, 72);
  assert.equal(BLOOM_BLAST_ENEMY_RADIUS, 80);
  assert.equal(BLOOM_BLAST_DAMAGE, 3);
  const mkBloom = (g, x, y) => ({ type: 'bloom', x, y, radius: 14, hp: 1, maxHp: 4, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  for (const [dist, hpAfter] of [[71, 5], [72, 6]]) {
    const g = new Game(1); g.startGame();
    const bloom = mkBloom(g, g.player.x + dist, g.player.y);
    g.enemies = [bloom];
    g.damageEnemy(bloom, 1);
    assert.ok(bloom.dead, `bloom dies at player distance ${dist}`);
    g.player.charge = 0; g.player.pulseCd = 99;
    for (let i = 0; i < 35; i++) g.update(1 / 60, {});
    assert.equal(g.player.hp, hpAfter, `player at ${dist}px from the blast`);
  }
  // Enemy at 79px takes the full 3 damage, at exactly 80px is untouched.
  // The player is kept far away (arena centre vs. blast at 200,200).
  for (const [dist, hpAfter] of [[79, 96], [80, 99]]) {
    const g = new Game(1); g.startGame();
    const bloom = mkBloom(g, 200, 200);
    const other = { type: 'shade', x: 200 + dist, y: 200, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies = [bloom, other];
    g.damageEnemy(bloom, 1);
    g.player.charge = 0; g.player.pulseCd = 99;
    for (let i = 0; i < 35; i++) g.update(1 / 60, {});
    assert.equal(other.hp, hpAfter, `neighbour at ${dist}px from the blast`);
  }
});

test('headless smoke: 180 simulated seconds progress through waves, never crash', () => {
  // Regression gate, not just a crash check: the old direction-cycling bot
  // ended 180 s still on wave 1 with 3 kills, so a broken pulse, spawn
  // queue, or boon loop would have passed. A fleeing bot that pulses and
  // dashes every step (both gated by cooldown/charge in update()), refuels
  // at the nearest brazier when light runs low, and prefers damaging
  // boons reaches wave 5 with 85+ kills in 180 s on both seeds below.
  // The thresholds leave margin for minor tuning while still failing if
  // core progression breaks.
  const runBot = (seed) => {
    const g = new Game(seed); g.startGame();
    for (let i = 0; i < 60 * 180; i++) {
      if (g.state === 'boon') {
        const pick = ['bright-pulse', 'thorn-glow']
          .find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0];
        g.chooseBoon(pick);
        continue;
      }
      if (g.state !== 'playing') break;
      let dx = 0, dy = 0;
      if (g.player.charge < 25) {
        const b = BRAZIERS.reduce((a, c) =>
          Math.hypot(a.x - g.player.x, a.y - g.player.y) < Math.hypot(c.x - g.player.x, c.y - g.player.y) ? a : c);
        dx = Math.sign(b.x - g.player.x); dy = Math.sign(b.y - g.player.y);
      } else if (g.enemies.length) {
        const e = g.enemies.reduce((a, b) =>
          Math.hypot(a.x - g.player.x, a.y - g.player.y) < Math.hypot(b.x - g.player.x, b.y - g.player.y) ? a : b);
        dx = Math.sign(g.player.x - e.x); dy = Math.sign(g.player.y - e.y);
        if (dx === 0) dx = 1;
      }
      g.update(1 / 60, { dx, dy, pulse: true, dash: true });
      assert.ok(Number.isFinite(g.player.x) && Number.isFinite(g.player.y));
      assert.ok(Number.isFinite(g.score));
    }
    return g;
  };
  for (const seed of [123, 3]) {
    const g = runBot(seed);
    assert.ok(['playing', 'gameover'].includes(g.state),
      `seed ${seed}: run ends in play or game over, not stuck in ${g.state}`);
    assert.ok(g.wave >= 4, `seed ${seed}: bot progresses past wave 1 (wave ${g.wave})`);
    assert.ok(g.kills >= 50, `seed ${seed}: bot banishes enemies (kills ${g.kills})`);
    assert.ok(g.score > 0, `seed ${seed}: kills score points`);
  }
});

test('an enemy exactly on the player moves away instead of freezing on them', () => {
  // Regression pin: with the enemy at the player's exact position the
  // toward-player vector is (0, 0), so the move divided by `hypot || 1`
  // produced (0, 0) and the enemy never left — contact hit on a 0.9 s
  // invulnerability cycle forever, unpushable by movement. A coincident
  // enemy now drifts east (the deterministic fallback, as for the dart
  // burst lock and coincident separation) instead of freezing.
  const g = new Game(1); g.startGame(); g.spawnQueue = [];
  g.player.pulseCd = 99; // hold the auto-pulse (L-009) so only drift/contact act
  g.player.flareCd = 99; // hold the auto-flare (L-056) alongside the pulse hold
  const px = g.player.x, py = g.player.y;
  const e = { type: 'shade', x: px, y: py, radius: 13, hp: 99, maxHp: 99, speed: 58, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [e];
  step(g, 1);
  assert.ok(e.x > px, `coincident enemy moves east, got x=${e.x} from ${px}`);
  assert.equal(e.y, py, 'fallback drift is purely horizontal');
  assert.equal(g.player.hp, 5, 'the step still lands its contact hit');
});

test('a pulse knocks an enemy exactly on the player away in the facing direction', () => {
  // Same zero-vector hole in doPulse(): the knockback direction was
  // (e.x - p.x, e.y - p.y) = (0, 0), so damageEnemy skipped the knockback
  // and the enemy stayed on top of the player. The pulse now pushes a
  // coincident enemy along the player's facing, like a normal radial
  // knockback with a defined direction.
  for (const facing of [1, -1]) {
    const g = new Game(1); g.startGame();
    g.player.facing = facing;
    const e = { type: 'shade', x: g.player.x, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies = [e];
    assert.equal(g.doPulse(), true);
    assert.equal(e.hp, 96, 'pulse still damages the coincident enemy');
    assert.equal(e.x, g.player.x + facing * 46, `knockback follows facing ${facing}`);
    assert.equal(e.y, g.player.y, 'knockback is horizontal for a coincident enemy');
  }
});

test('a hit from exactly on the player still knocks the player away', () => {
  // Same zero-vector hole as the coincident enemy/pulse fixes: hurtPlayer()
  // divided the player-minus-source vector by `hypot || 1`, so a source at
  // the player's exact position produced a (0, 0) knockback and the player
  // stayed overlapped. The knockback now falls back to a deterministic
  // east push (matching the coincident-enemy drift), so the hit still
  // separates the two instead of leaving them on top of each other.
  const g = new Game(1); g.startGame(); g.spawnQueue = [];
  const px = g.player.x, py = g.player.y;
  assert.equal(g.hurtPlayer(1, px, py), true, 'coincident hit still lands');
  assert.equal(g.player.hp, 5, 'coincident hit still damages');
  assert.equal(g.player.x, px + 14, 'player is knocked east 14px');
  assert.equal(g.player.y, py, 'fallback knockback is purely horizontal');
});

test('a bloom blast from exactly on the player still knocks the player away', () => {
  // The explode() path calls hurtPlayer() with the bloom's position, so a
  // bloom killed on top of the player hit the same zero-vector hole: the
  // blast damaged but never pushed the player out from under the blast.
  const g = new Game(1); g.startGame(); g.spawnQueue = [];
  g.player.invuln = 0; g.player.dashTime = 0;
  const px = g.player.x, py = g.player.y;
  const bloom = { type: 'bloom', x: px, y: py, radius: 14, hp: 1, maxHp: 4, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [bloom];
  g.damageEnemy(bloom, 1);
  assert.ok(bloom.dead, 'bloom dies');
  g.player.charge = 0; g.player.pulseCd = 99;
  for (let i = 0; i < 35; i++) g.update(1 / 60, {});
  assert.equal(g.player.hp, 5, 'blast still damages the player');
  assert.equal(g.player.x, px + 14, 'blast knockback falls back east like contact');
  assert.equal(g.player.y, py, 'fallback knockback is purely horizontal');
});

test('invariant fuzz: bounds, cap, dead-filter and monotonic counters hold under three bot strategies', () => {
  // The smoke test above only checks finite player/score on two seeds with
  // one bot; most of the defects fixed in iterations 25-70 were invariant
  // violations (dead enemies acting, field-cap overshoot, off-arena pushes,
  // post-death effects) that a single strategy rarely triggers. This gate
  // runs up to 600 s per run under three different strategies — a random
  // walk with pulse/dash spam and random boons, a fleeing damaging build,
  // and a fleeing survival build that never pulses/dashes — and asserts the
  // simulation invariants after every step, with seed/strategy/step in the
  // failure message so a regression points at its first violating step.
  const strategies = {
    random: {
      boon: (g, rnd) => g.offeredBoons[Math.floor(rnd() * g.offeredBoons.length)],
      input: (g, rnd) => ({
        dx: rnd() < 0.5 ? (rnd() < 0.5 ? -1 : 1) : 0,
        dy: rnd() < 0.5 ? (rnd() < 0.5 ? -1 : 1) : 0,
        pulse: rnd() < 0.3,
        dash: rnd() < 0.3,
      }),
    },
    damaging: {
      boon: (g) => ['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0],
      input: (g) => {
        let dx = 0, dy = 0;
        if (g.player.charge < 25) {
          const b = BRAZIERS.reduce((a, c) =>
            Math.hypot(a.x - g.player.x, a.y - g.player.y) < Math.hypot(c.x - g.player.x, c.y - g.player.y) ? a : c);
          dx = Math.sign(b.x - g.player.x); dy = Math.sign(b.y - g.player.y);
        } else if (g.enemies.length) {
          const e = g.enemies.reduce((a, b) =>
            Math.hypot(a.x - g.player.x, a.y - g.player.y) < Math.hypot(b.x - g.player.x, b.y - g.player.y) ? a : b);
          dx = Math.sign(g.player.x - e.x); dy = Math.sign(g.player.y - e.y);
          if (dx === 0) dx = 1;
        }
        return { dx, dy, pulse: true, dash: true };
      },
    },
    survival: {
      boon: (g) => ['wide-lantern', 'steady-flame', 'vital-ember'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0],
      input: (g) => {
        let dx = 0, dy = 0;
        if (g.player.charge < 40) {
          const b = BRAZIERS.reduce((a, c) =>
            Math.hypot(a.x - g.player.x, a.y - g.player.y) < Math.hypot(c.x - g.player.x, c.y - g.player.y) ? a : c);
          dx = Math.sign(b.x - g.player.x); dy = Math.sign(b.y - g.player.y);
        } else if (g.enemies.length) {
          const e = g.enemies.reduce((a, b) =>
            Math.hypot(a.x - g.player.x, a.y - g.player.y) < Math.hypot(b.x - g.player.x, b.y - g.player.y) ? a : b);
          dx = Math.sign(g.player.x - e.x); dy = Math.sign(g.player.y - e.y);
          if (dx === 0) dx = 1;
        }
        return { dx, dy, pulse: false, dash: false };
      },
    },
  };
  const allowedStates = ['menu', 'playing', 'paused', 'boon', 'gameover'];
  for (const [name, strat] of Object.entries(strategies)) {
    for (const seed of [1, 7, 42, 123]) {
      const g = new Game(seed * 7919);
      g.startGame();
      let rngState = seed * 2654435761 >>> 0;
      const rnd = () => { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; };
      let lastScore = 0, lastKills = 0, lastWave = 0;
      for (let t = 0; t < 60 * 600 && g.state !== 'gameover'; t++) {
        const where = `${name} seed ${seed} step ${t}`;
        if (g.state === 'boon') {
          assert.equal(g.offeredBoons.length, 3, `${where}: boon offer has 3 picks`);
          assert.equal(new Set(g.offeredBoons).size, 3, `${where}: boon picks are distinct`);
          const pick = strat.boon(g, rnd);
          assert.ok(g.offeredBoons.includes(pick), `${where}: bot pick is offered`);
          assert.equal(g.chooseBoon(pick), true, `${where}: offered boon is accepted`);
          continue;
        }
        if (g.state !== 'playing') continue;
        g.update(1 / 60, strat.input(g, rnd));
        const p = g.player;
        assert.ok(allowedStates.includes(g.state), `${where}: state ${g.state}`);
        assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.hp) && Number.isFinite(p.charge), `${where}: player fields finite`);
        assert.ok(p.x >= p.radius - 1e-9 && p.x <= ARENA_W - p.radius + 1e-9, `${where}: player x ${p.x}`);
        assert.ok(p.y >= p.radius - 1e-9 && p.y <= ARENA_H - p.radius + 1e-9, `${where}: player y ${p.y}`);
        assert.ok(p.hp >= 0 && p.hp <= p.maxHp, `${where}: player hp ${p.hp}/${p.maxHp}`);
        assert.ok(p.charge >= 0 && p.charge <= 100, `${where}: charge ${p.charge}`);
        assert.ok(p.pulseCd >= 0 && p.dashCd >= 0 && p.invuln >= 0, `${where}: cooldowns ${p.pulseCd}/${p.dashCd}/${p.invuln}`);
        assert.ok(p.dashTime >= -1 / 60 - 1e-9, `${where}: dashTime ${p.dashTime} (may cross <= 0 by one step)`);
        assert.ok(g.pulseFlash >= 0, `${where}: pulseFlash ${g.pulseFlash}`);
        assert.ok(g.enemies.length <= MAX_ENEMIES, `${where}: field ${g.enemies.length} over cap`);
        for (const e of g.enemies) {
          assert.ok(!e.dead, `${where}: dead enemy ${e.type} left in array`);
          assert.ok(e.hp > 0, `${where}: enemy ${e.type} hp ${e.hp} <= 0 but not dead`);
          assert.ok(Number.isFinite(e.x) && Number.isFinite(e.y) && Number.isFinite(e.hp), `${where}: enemy ${e.type} fields finite`);
          assert.ok(e.x >= e.radius - 1e-9 && e.x <= ARENA_W - e.radius + 1e-9, `${where}: enemy ${e.type} x ${e.x}`);
          assert.ok(e.y >= e.radius - 1e-9 && e.y <= ARENA_H - e.radius + 1e-9, `${where}: enemy ${e.type} y ${e.y}`);
          assert.ok([0, 1, 2].includes(e.dartPhase), `${where}: dartPhase ${e.dartPhase}`);
          assert.ok(e.spawnGrace <= 0.35 + 1e-9, `${where}: spawnGrace ${e.spawnGrace}`);
        }
        assert.ok(g.score >= lastScore, `${where}: score decreased`);
        assert.ok(g.kills >= lastKills, `${where}: kills decreased`);
        assert.ok(g.wave >= lastWave, `${where}: wave decreased`);
        lastScore = g.score; lastKills = g.kills; lastWave = g.wave;
      }
    }
  }
});

test('world events roll only from the min wave, one per wave, and emit before the wave banner', () => {
  // Stubbed rng sequences pin each branch without hunting for a lucky seed:
  // below WORLD_EVENT_CHANCE rolls, at/above it does not, and the pick draw
  // selects WORLD_EVENT_IDS[floor(r * 3)].
  const rolls = (values) => { let i = 0; return () => values[i++ % values.length]; };
  const g = new Game(41);
  g.rng = () => 0; // below chance, first pick
  g.startWave(WORLD_EVENT_MIN_WAVE - 1);
  assert.equal(g.event, null, 'no world event before the min wave');
  assert.ok(!g.drainEvents().some((ev) => ev.type === 'event'), 'no event emitted before the min wave');

  g.rng = rolls([0, 0.5]); // below chance, second pick
  g.startWave(WORLD_EVENT_MIN_WAVE);
  assert.equal(g.event, 'ember-storm', 'pick draw selects the second event id');
  const evs = g.drainEvents();
  assert.deepEqual(evs[0], { id: 'ember-storm', wave: WORLD_EVENT_MIN_WAVE, type: 'event' },
    'event event is emitted first, with id and wave');
  assert.equal(evs[1].type, 'wave', 'wave event follows the event event');

  g.rng = () => WORLD_EVENT_CHANCE; // not below chance
  g.startWave(WORLD_EVENT_MIN_WAVE + 1);
  assert.equal(g.event, null, 'a roll at the chance threshold clears the previous event');
  assert.ok(!g.drainEvents().some((ev) => ev.type === 'event'), 'no event emitted at the threshold');

  g.rng = rolls([0, 0.99]); // below chance, last pick
  g.startWave(10);
  assert.equal(g.event, 'restless-dark', 'pick draw selects the last event id');
});

test('world event effects: fog shrinks the lantern, restless dark speeds spawns and slows drain, ember storm always drops', () => {
  const g = new Game(42);
  g.startGame();
  const clear = g.lanternRadius();
  g.event = 'fog-surge';
  assert.ok(Math.abs(g.lanternRadius() - clear * FOG_RADIUS_MULT) < 1e-9,
    'fog surge scales lanternRadius() by FOG_RADIUS_MULT');
  g.event = null;
  assert.equal(g.lanternRadius(), clear, 'clearing the event restores the lantern radius');

  // rng 0.5 makes randRange(0.9, 1.1) exactly 1.0, so spawn speed is the
  // base speed times only the restless-dark multiplier.
  g.rng = () => 0.5;
  g.event = 'restless-dark';
  g.spawnEnemy('shade', null, false);
  assert.ok(Math.abs(g.enemies.at(-1).speed - ENEMY_TYPES.shade.speed * RESTLESS_SPEED_MULT) < 1e-9,
    'restless-dark spawn speed is scaled');
  g.event = null;
  g.spawnEnemy('shade', null, false);
  assert.ok(Math.abs(g.enemies.at(-1).speed - ENEMY_TYPES.shade.speed) < 1e-9,
    'clearing the event restores spawn speed');

  // Drain: one step with no enemies/queue still drains (and then clears the
  // wave, which is fine — the drain already happened).
  const drained = (event) => {
    const gg = new Game(43); gg.startGame(); gg.spawnQueue = []; gg.enemies = [];
    gg.player.charge = 100; gg.event = event; gg.update(1 / 60);
    return gg.player.charge;
  };
  assert.ok(Math.abs(drained('restless-dark') - (100 - LANTERN_DRAIN_PER_SEC * RESTLESS_DRAIN_MULT / 60)) < 1e-9,
    'restless-dark slows the lantern drain');
  assert.ok(Math.abs(drained(null) - (100 - LANTERN_DRAIN_PER_SEC / 60)) < 1e-9,
    'no event drains at the base rate');

  // Ember storm: a plain kill drops even when the drop roll would miss.
  const gg = new Game(44); gg.startGame(); gg.embers = []; gg.event = 'ember-storm';
  gg.rng = () => 0.99;
  gg.damageEnemy({ type: 'shade', x: gg.player.x + 200, y: gg.player.y, radius: 13, hp: 1, maxHp: 1, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, elite: false }, 1);
  assert.equal(gg.embers.length, 1, 'ember storm drops an ember despite a 0.99 drop roll');
});

test('Synergies (L-015): Sun Aura and Comet Dash bonuses via derivedStats', () => {
  const g = new Game(1); g.startGame();
  assert.equal(g.derivedStats().thornDps, 0, 'no thorn: no dps');
  assert.equal(g.derivedStats().cometBonusDamage, 0, 'no comet: no bonus');
  g.boonCounts['thorn-glow'] = 1;
  assert.equal(g.derivedStats().thornDps, 3, 'thorn alone: base only');
  g.boonCounts['wide-lantern'] = 1;
  assert.equal(g.derivedStats().thornDps, 4, 'Sun Aura: +1 flat');
  g.boonCounts['wide-lantern'] = 9;
  assert.equal(g.derivedStats().thornDps, 4, 'extra stacks do not scale the synergy');
  g.boonCounts['comet-heart'] = 1;
  assert.equal(g.derivedStats().cometBonusDamage, 1, 'comet alone: base only');
  g.boonCounts['swift-dash'] = 1;
  assert.equal(g.derivedStats().cometBonusDamage, 1.5, 'Comet Dash: +0.5 flat');
});

test('Synergies (L-015): activeSynergies and synergyCompletes', () => {
  assert.deepEqual(activeSynergies({}), []);
  assert.deepEqual(activeSynergies({ 'thorn-glow': 1 }), []);
  assert.deepEqual(activeSynergies({ 'thorn-glow': 1, 'wide-lantern': 2 }).map((s) => s.id), ['sun-aura']);
  assert.equal(synergyCompletes({}, 'thorn-glow'), null, 'first pair member completes nothing');
  assert.equal(synergyCompletes({ 'thorn-glow': 1 }, 'wide-lantern')?.id, 'sun-aura');
  assert.equal(synergyCompletes({ 'thorn-glow': 1, 'wide-lantern': 1 }, 'thorn-glow'), null, 'already active');
  assert.equal(synergyCompletes({ 'comet-heart': 1 }, 'swift-dash')?.id, 'comet-dash');
  assert.equal(synergyCompletes({ 'swift-dash': 1 }, 'comet-heart')?.id, 'comet-dash');
});

test('Q02: groupHeldBoons groups held boons by purpose, skips empty/unknown', () => {
  assert.deepEqual(groupHeldBoons({}), [], 'no boons, no groups');
  const groups = groupHeldBoons({ 'wide-lantern': 2, 'swift-dash': 1, 'thorn-glow': 1, sunburst: 3, 'vital-ember': 1, 'no-such-boon': 4, 'ember-magnet': 0 });
  assert.deepEqual(groups.map((g) => g.id), ['lantern', 'dash', 'burn', 'survival', 'evolutions'], 'fixed purpose order, zero stacks skipped');
  assert.deepEqual(groups[0].items.map((i) => [i.boon.id, i.stacks]), [['wide-lantern', 2]]);
  assert.deepEqual(groups[4].items.map((i) => i.boon.id), ['sunburst'], 'sun* boons are evolutions');
  assert.deepEqual(groupHeldBoons(null), [], 'null counts are safe');
});

test('Relics v1: seeded distinct placement, pickup, Sunstone pulse bonus, Bell guard (L-018)', () => {
  const g = new Game(42); g.startGame();
  assert.equal(g.relics.length, 2, 'two relics placed');
  assert.deepEqual(g.relics.map((r) => r.id).sort(), [...RELIC_IDS].sort());
  assert.notEqual(g.relics[0].x * 1000 + g.relics[0].y, g.relics[1].x * 1000 + g.relics[1].y, 'distinct spots');
  for (const r of g.relics) assert.ok(RELIC_SPOTS.some((s) => s.x === r.x && s.y === r.y), 'on a relic spot');
  // Same seed re-places identically (and startGame() reseeds the run RNG).
  const again = new Game(42); again.startGame();
  assert.deepEqual(again.relics, g.relics, 'placement is deterministic by seed');
  assert.equal(new Game(42).derivedStats().pulseRadius, new Game(43).derivedStats().pulseRadius, 'no bonus before pickup');
  const basePulse = new Game(42).derivedStats().pulseRadius;
  // Pick up the Sunstone by standing on it; it leaves the field and widens pulses.
  const sun = g.relics.find((r) => r.id === 'sunstone');
  g.spawnQueue = []; g.player.x = sun.x; g.player.y = sun.y;
  g.enemies = [{ type: 'shade', x: 480, y: 100, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }];
  g.drainEvents();
  g.update(1 / 60, {});
  assert.ok(g.ownedRelics.has('sunstone'), 'Sunstone owned after touching it');
  assert.equal(g.relics.length, 1, 'picked relic leaves the field');
  assert.equal(g.drainEvents().some((e) => e.type === 'relic' && e.id === 'sunstone'), true, 'relic event emitted');
  assert.equal(g.derivedStats().pulseRadius, basePulse + SUNSTONE_PULSE_RADIUS_BONUS, 'Sunstone widens pulse radius');
  // Warding Bell lengthens the post-hit invulnerability window.
  g.ownedRelics.add('warding-bell');
  g.player.invuln = 0; g.player.dashTime = 0;
  assert.equal(g.hurtPlayer(1, g.player.x + 10, g.player.y), true);
  assert.ok(Math.abs(g.player.invuln - (CONTACT_INVULN + WARDING_BELL_INVULN_BONUS)) < 1e-9, 'Bell extends invuln');
});

test('Flicker lantern (L-019): deterministic breathe + burst, classic unchanged', () => {
  const classic = new Game(7); classic.startGame(7);
  const flicker = new Game(7); flicker.startGame(7, {}, [], 'flicker');
  assert.equal(flicker.lanternId, 'flicker');
  assert.equal(new Game(7).lanternId, 'classic', 'constructor default');
  assert.equal((() => { const g = new Game(7); g.startGame(7, {}, [], 'bogus'); return g.lanternId; })(), 'classic', 'unknown id falls back');
  // At time 0 the burst window is open, so Flicker exceeds classic.
  assert.ok(flicker.lanternRadius() > classic.lanternRadius(), 'burst at t=0 adds radius');
  // Pure function of time: same time, same radius, and the RNG stream is
  // untouched (identical first spawn queue draw count via equal time 0).
  assert.equal(flicker.lanternRadius(), flicker.lanternRadius(), 'deterministic at fixed time');
  const base = classic.lanternRadius();
  for (let t = 0; t < FLICKER_BURST_PERIOD * 2; t += 0.1) {
    flicker.time = t;
    const r = flicker.lanternRadius();
    const inBurst = (t % FLICKER_BURST_PERIOD) < 0.8;
    assert.ok(r >= base * (1 - FLICKER_AMPLITUDE) - 1e-9, `radius below flicker floor at t=${t}: ${r}`);
    assert.ok(r <= base * (1 + FLICKER_AMPLITUDE) + (inBurst ? FLICKER_BURST_BONUS : 0) + 1e-9, `radius above flicker ceiling at t=${t}: ${r}`);
    if (!inBurst) assert.ok(r <= base * (1 + FLICKER_AMPLITUDE) + 1e-9);
  }
  flicker.time = 0; classic.time = 0;
  assert.ok(Math.abs(classic.lanternRadius() - base) < 1e-9, 'classic radius is steady');
});
