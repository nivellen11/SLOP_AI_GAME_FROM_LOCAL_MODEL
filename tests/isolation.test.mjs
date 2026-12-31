import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, BRAZIERS, SELECTABLE_ATTACKS, ATTACK_TRACKING } from '../src/game/game.js';
import { FLARE_COST, FLARE_DAMAGE, LANCE_COST, PULSE_COST, REPRISAL_COST, REPRISAL_DAMAGE, REPRISAL_COOLDOWN, LANTERN_DRAIN_PER_SEC } from '../src/game/constants.js';

// Q12 attack isolation: setActiveAttacks() restricts dispatch by event
// name, so a test needs no `*Cd = 99` enumeration to keep stray attacks
// out. The default (no call) and every startGame() keep the full loadout;
// disabled attacks spend no charge and set no cooldown.
const DT = 1 / 60;
const DRAIN = LANTERN_DRAIN_PER_SEC * DT;
const fresh = (attacks, { pulseCd = 1, charge = 100 } = {}) => {
  const g = new Game(31);
  g.startGame();
  g.spawnQueue = [];
  if (attacks !== undefined) g.setActiveAttacks(attacks);
  g.player.pulseCd = pulseCd;
  g.player.charge = charge;
  return g;
};
const mk = (g, dx, dy = 0, hp = 99) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
const types = (g) => g.drainEvents().map((e) => e.type);
const chargeAfter = (start, ...costs) => start - DRAIN - costs.reduce((a, b) => a + b, 0);
const close = (actual, expected, msg) => assert.ok(Math.abs(actual - expected) < 1e-6, `${msg}: expected ${expected}, got ${actual}`);

test('Q12 default loadout fires with no cooldown suppression', () => {
  const g = fresh(undefined, { pulseCd: 1 });
  assert.equal(g.activeAttacks, null, 'default: all attacks enabled');
  assert.ok(g.isAttackActive('flare') && g.isAttackActive('hexadecagon') && g.isAttackActive('echo'));
  g.enemies.push(mk(g, 160, -10), mk(g, 160, 10));
  g.update(DT, {});
  assert.ok(types(g).includes('flare'), 'flare fires in the full loadout');
  close(g.player.charge, chargeAfter(100, FLARE_COST), 'only the flare debit');
});

test('Q12 only the selected between-pulse attack fires', () => {
  // Flare, lash and sunfall are all eligible here; selecting flare alone
  // must silence the other two (and every ring attack) at Cd 0.
  const g = fresh(['flare'], { pulseCd: 1 });
  const a = mk(g, 160, -10), b = mk(g, 160, 10), weak = mk(g, 160, 0, 1);
  g.enemies.push(a, b, weak);
  g.update(DT, {});
  assert.deepEqual(types(g).filter((t) => ['flare', 'lash', 'sunfall', 'ring', 'cross'].includes(t)), ['flare']);
  assert.equal(weak.hp, 1 - FLARE_DAMAGE, 'flare only: no lash stack on the weakened enemy');
  assert.equal(g.player.lashCd, 0, 'disabled lash sets no cooldown');
  assert.equal(g.player.sunfallCd, 0, 'disabled sunfall sets no cooldown');
  close(g.player.charge, chargeAfter(100, FLARE_COST), 'only the flare debit');
});

test('Q12 a disabled spark does not block an active lance', () => {
  const g = fresh(['lance'], { pulseCd: 0 });
  const target = mk(g, 180, 0);
  g.enemies.push(target);
  g.update(DT, {});
  assert.deepEqual(types(g).filter((t) => ['pulse', 'spark', 'lance'].includes(t)), ['lance'], 'disabled pulse and spark yield to lance');
  assert.equal(target.hp, 97, 'lance damage only');
  assert.equal(g.player.pulseCd, 0, 'disabled pulse sets no cooldown');
  assert.equal(g.player.sparkCd, 0, 'disabled spark sets no cooldown');
  close(g.player.charge, chargeAfter(100, LANCE_COST), 'only the lance debit');
});

test('Q12 an empty selection disables every dispatched attack', () => {
  const g = fresh([], { pulseCd: 0 });
  g.enemies.push(mk(g, 60, 0));
  g.update(DT, {});
  assert.deepEqual(types(g).filter((t) => ['pulse', 'flare', 'spark', 'lance'].includes(t)), [], 'nothing fires with an empty selection');
  assert.equal(g.player.pulseCd, 0, 'pulse sets no cooldown when disabled');
  close(g.player.charge, chargeAfter(100), 'no attack debit, only passive drain');
});

test('Q12 disabled reprisal bursts nothing on a landed hit', () => {
  const setup = (attacks) => {
    const g = new Game(31);
    g.startGame();
    g.spawnQueue = [];
    g.enemies = [];
    if (attacks !== undefined) g.setActiveAttacks(attacks);
    g.player.charge = 100;
    g.player.invuln = 0;
    g.player.dashTime = 0;
    const near = mk(g, 60);
    g.enemies.push(near);
    return { g, near };
  };
  let { g, near } = setup(['pulse']);
  assert.equal(g.hurtPlayer(1, near.x, near.y), true);
  assert.equal(near.hp, 99, 'disabled reprisal damages nothing');
  assert.equal(g.player.reprisalCd, 0, 'disabled reprisal sets no cooldown');
  assert.equal(g.player.charge, 92, 'hurt drain only, no reprisal cost');
  ({ g, near } = setup(undefined));
  assert.equal(g.hurtPlayer(1, near.x, near.y), true);
  assert.equal(near.hp, 99 - REPRISAL_DAMAGE, 'full loadout bursts as before');
  assert.equal(g.player.reprisalCd, REPRISAL_COOLDOWN, 'full loadout sets the cooldown');
  assert.equal(g.player.charge, 100 - 8 - REPRISAL_COST, 'hurt drain plus reprisal cost');
});

test('Q12 setActiveAttacks validates names and consumes no RNG', () => {
  const g = fresh(undefined);
  assert.throws(() => g.setActiveAttacks(['flre']), /unknown attack: flre/, 'typo fails loudly');
  assert.throws(() => g.setActiveAttacks('flare'), TypeError, 'non-array fails loudly');
  assert.equal(g.activeAttacks, null, 'a rejected call changes nothing');
  const before = g.getRngState();
  assert.equal(g.setActiveAttacks(['flare']), g, 'setter is chainable');
  assert.equal(g.getRngState(), before, 'selection draws no RNG');
  assert.ok(g.isAttackActive('flare') && !g.isAttackActive('lash'));
  assert.equal(SELECTABLE_ATTACKS.length, Object.keys(ATTACK_TRACKING).length + 1, 'every tracked attack plus echo is selectable');
  for (const name of ['pulse', 'ring', 'breaker', 'hexadecagon', 'echo']) {
    assert.ok(SELECTABLE_ATTACKS.includes(name), `${name} is selectable`);
  }
});

// Q48: fresh attack-redundancy run (seeds 1-20) had eight ring shapes at
// 0 fires in the full loadout (cross/backdraft/flank/emberx/envelop/
// pincer/diamond/broadside) despite ~1,414 eligible epochs each; the
// dispatch-time probe showed each was tried ~2,700 times with its gate
// never passing, while pulse+shape alone fires on the same bot. Pin the
// live-bot isolation side so a gate regression cannot hide behind
// full-loadout crowd thinning.
test('Q48 cross and backdraft fire in live-bot isolation (pulse + shape)', () => {
  for (const event of ['cross', 'backdraft']) {
    const g = new Game(1);
    g.startGame();
    g.setActiveAttacks(['pulse', event]);
    for (let i = 0; i < 60 * 180; i++) {
      if (g.state === 'boon') {
        g.chooseBoon(['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0]);
        continue;
      }
      if (g.state !== 'playing') break;
      const p = g.player;
      let dx = 0, dy = 0;
      if (p.charge < 25) {
        const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
        dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
      } else if (g.enemies.length) {
        const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
        dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
        if (dx === 0) dx = 1;
      }
      g.update(DT, { dx, dy, pulse: true, dash: true });
      g.drainEvents();
    }
    assert.ok((g.attackStats[event]?.fires ?? 0) >= 1, `${event} fires in live-bot isolation`);
  }
});

// Q49: under crowd-preserving hold bot (dx=dy=0 except brazier at
// charge <25, no dash) the eight Q48 zero-fire shapes still fire 0
// times in the full loadout on seeds 1-3, and pre-dispatch gate
// occupancy is 0-2 passes (maxCount <=1 for five shapes) — the
// MIN=2 narrow-band gate at pulseCd>0, not dispatch or the flee bot.
// In pulse+shape isolation the same hold bot fires backdraft,
// pincer, diamond and broadside on every seed; pin that so a gate
// regression cannot hide behind full-loadout crowd thinning.
test('Q49 backdraft, pincer, diamond and broadside fire in hold-bot isolation', () => {
  for (const event of ['backdraft', 'pincer', 'diamond', 'broadside']) {
    for (const seed of [1, 2, 3]) {
      const g = new Game(seed);
      g.startGame();
      g.setActiveAttacks(['pulse', event]);
      for (let i = 0; i < 60 * 180; i++) {
        if (g.state === 'boon') {
          g.chooseBoon(['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0]);
          continue;
        }
        if (g.state !== 'playing') break;
        const p = g.player;
        let dx = 0, dy = 0;
        if (p.charge < 25) {
          const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
          dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
        }
        g.update(DT, { dx, dy, pulse: true, dash: false });
        g.drainEvents();
      }
      assert.ok((g.attackStats[event]?.fires ?? 0) >= 1, `${event} fires in hold-bot isolation (seed ${seed})`);
    }
  }
});

// Q51: paired uniform-outer-220 test on seeds 1-20 lifted the eight
// 0 -> 56 fires but stole from live shapes (ring family 532 -> 484,
// deaths 6 -> 7), so no balance change was made. The remaining two
// eight-shape gates not already pinned (flank, emberx; envelop still
// fires 0/0/0 in live-bot isolation) fire in pulse+shape isolation;
// pin them so a gate regression cannot hide behind crowd thinning.
test('Q51 flank and emberx fire in live-bot isolation (pulse + shape)', () => {
  for (const event of ['flank', 'emberx']) {
    const g = new Game(1);
    g.startGame();
    g.setActiveAttacks(['pulse', event]);
    for (let i = 0; i < 60 * 180; i++) {
      if (g.state === 'boon') {
        g.chooseBoon(['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0]);
        continue;
      }
      if (g.state !== 'playing') break;
      const p = g.player;
      let dx = 0, dy = 0;
      if (p.charge < 25) {
        const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
        dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
      } else if (g.enemies.length) {
        const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
        dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
        if (dx === 0) dx = 1;
      }
      g.update(DT, { dx, dy, pulse: true, dash: true });
      g.drainEvents();
    }
    assert.ok((g.attackStats[event]?.fires ?? 0) >= 1, `${event} fires in live-bot isolation`);
  }
});

// Q52: dispatch-time quadrant occupancy in pulse+envelop isolation
// (seeds 1-3, 180s) caps at 3 quadrants under flee/approach and
// reaches 4 only once in hold seeds 1 and 3; full-loadout dispatch
// caps at 2 (earlier attacks deplete the band first), so relaxing
// the gate to 3 quadrants was a no-op in the full loadout (paired
// seeds 1-20 identical) and was reverted. Pin the one live-bot case
// where the 4-quadrant gate does convert: hold bot, seed 1.
test('Q52 envelop fires in hold-bot isolation on seed 1', () => {
  const g = new Game(1);
  g.startGame();
  g.setActiveAttacks(['pulse', 'envelop']);
  for (let i = 0; i < 60 * 180; i++) {
    if (g.state === 'boon') {
      g.chooseBoon(['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0]);
      continue;
    }
    if (g.state !== 'playing') break;
    const p = g.player;
    let dx = 0, dy = 0;
    if (p.charge < 25) {
      const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
      dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
    }
    g.update(DT, { dx, dy, pulse: true, dash: false });
    g.drainEvents();
  }
  assert.ok((g.attackStats.envelop?.fires ?? 0) >= 1, 'envelop fires in hold-bot isolation (seed 1)');
});

// Q53: dispatch-time probe (seeds 1-20, 180s, full loadout, flee bot)
// reached every zero-fire shape ~71k times (~53k resource-passing),
// yet gate passes were 0 for all eight and the pre-step proxy capped
// at 0-17 passes per shape — band density, not dispatch depletion.
// Pin reachability only (not the undesirable zero): a future change
// that stops dispatch reaching these shapes must fail loudly.
test('Q53 all eight zero-fire shapes are reached by dispatch in the full loadout', () => {
  const methods = {
    cross: 'doEmberCross', backdraft: 'doBackdraft', flank: 'doEmberFlank',
    emberx: 'doEmberX', envelop: 'doEmberEnvelop', pincer: 'doPincer',
    diamond: 'doDiamond', broadside: 'doEmberBroadside',
  };
  const g = new Game(1);
  g.startGame();
  const calls = Object.fromEntries(Object.keys(methods).map((id) => [id, 0]));
  for (const [id, method] of Object.entries(methods)) {
    const orig = g[method];
    g[method] = function (...a) { calls[id]++; return orig.call(g, ...a); };
  }
  for (let i = 0; i < 60 * 180; i++) {
    if (g.state === 'boon') {
      g.chooseBoon(['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0]);
      continue;
    }
    if (g.state !== 'playing') break;
    const p = g.player;
    let dx = 0, dy = 0;
    if (p.charge < 25) {
      const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
      dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
    } else if (g.enemies.length) {
      const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
      dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
      if (dx === 0) dx = 1;
    }
    g.update(DT, { dx, dy, pulse: true, dash: true });
    g.drainEvents();
  }
  for (const [id, n] of Object.entries(calls)) {
    assert.ok(n >= 500, `${id} reached by dispatch ${n} times in full loadout (seed 1)`);
  }
});

// Q54: tail/wake fire only 1x each in 20 full-loadout seeds (MIN=2
// rear-band density caps at <=1 pre-step, as Q49/Q53 found for the
// eight), yet fire 2-4x (tail) and 10-13x (wake) per seed in pulse+
// shape isolation on seeds 1-3. Paired MIN 2->1 lifted them to 183
// fires but stole ~1:1 from live attacks (other 3,444->3,259,
// deaths 6->10), so MIN stayed 2. Pin the isolation side.
test('Q54 tail and wake fire in live-bot isolation (pulse + shape)', () => {
  for (const event of ['tail', 'wake']) {
    const g = new Game(1);
    g.startGame();
    g.setActiveAttacks(['pulse', event]);
    for (let i = 0; i < 60 * 180; i++) {
      if (g.state === 'boon') {
        g.chooseBoon(['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0]);
        continue;
      }
      if (g.state !== 'playing') break;
      const p = g.player;
      let dx = 0, dy = 0;
      if (p.charge < 25) {
        const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
        dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
      } else if (g.enemies.length) {
        const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
        dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
        if (dx === 0) dx = 1;
      }
      g.update(DT, { dx, dy, pulse: true, dash: true });
      g.drainEvents();
    }
    assert.ok((g.attackStats[event]?.fires ?? 0) >= 1, `${event} fires in live-bot isolation`);
  }
});

test('Q12 startGame restores the full loadout', () => {
  const g = fresh(['flare'], { pulseCd: 0 });
  g.startGame();
  assert.equal(g.activeAttacks, null, 'reset clears the test-only restriction');
  g.spawnQueue = [];
  g.enemies.push(mk(g, 60, 0));
  g.update(DT, {});
  assert.ok(types(g).includes('pulse'), 'pulse fires again after startGame');
  close(g.player.charge, chargeAfter(100, PULSE_COST), 'pulse debit in the restored loadout');
});
