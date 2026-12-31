import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { PULSE_COST, FLARE_COST, FLARE_COOLDOWN, LASH_COST, LASH_COOLDOWN, SPARK_COST, SPARK_COOLDOWN, LANCE_COST, LANCE_COOLDOWN, SUNFALL_COST, SUNFALL_COOLDOWN, TETHER_COST, TETHER_COOLDOWN, LANTERN_DRAIN_PER_SEC } from '../src/game/constants.js';

// Q09 priority locks: the pulse-cooldown chain (pulse > flare > lash >
// sunfall > ... > spark/lance on pulse-ready steps) and the pulse-ready
// pair (spark > lance) are exclusive — at most one winner per group per
// step, losers spend no charge and set no cooldown. Tether is the one
// documented exception: it may co-fire with sunfall, never with a lethal
// step. Q12: each test selects only the attacks under test with
// setActiveAttacks(), so no other attack can mask an assertion and no
// `*Cd = 99` enumeration is needed — every other cooldown stays at 0 and
// its attack is simply not dispatched.
const DT = 1 / 60;
const DRAIN = LANTERN_DRAIN_PER_SEC * DT;
const fresh = ({ attacks = ['pulse', 'flare', 'lash', 'sunfall', 'tether', 'sunshot', 'spark', 'lance'], pulseCd = 1, charge = 100 } = {}) => {
  const g = new Game(31);
  g.startGame();
  g.spawnQueue = [];
  g.setActiveAttacks(attacks);
  g.player.pulseCd = pulseCd;
  g.player.charge = charge;
  return g;
};
const mk = (g, dx, dy, hp = 99, type = 'shade') => ({ type, x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
const types = (g) => g.drainEvents().map((e) => e.type);
const chargeAfter = (start, ...costs) => start - DRAIN - costs.reduce((a, b) => a + b, 0);
const close = (actual, expected, msg) => assert.ok(Math.abs(actual - expected) < 1e-6, `${msg}: expected ${expected}, got ${actual}`);

test('Q09 pulse outranks flare and lash on a simultaneous target', () => {
  const g = fresh({ attacks: ['pulse', 'flare', 'lash'], pulseCd: 0 });
  g.player.flareCd = 0; g.player.lashCd = 0;
  const a = mk(g, 60, -10), b = mk(g, 60, 10), weak = mk(g, 60, 0, 1);
  g.enemies.push(a, b, weak);
  g.update(DT, {});
  assert.deepEqual(types(g).filter((t) => ['pulse', 'flare', 'lash'].includes(t)), ['pulse']);
  assert.equal(a.hp, 96, 'pulse damage only, no flare stack');
  assert.equal(weak.hp, -2, 'pulse damage only, no lash stack');
  assert.ok(g.player.pulseCd > 0, 'pulse sets its cooldown');
  assert.equal(g.player.flareCd, 0, 'flare spent no cooldown');
  assert.equal(g.player.lashCd, 0, 'lash spent no cooldown');
  close(g.player.charge, chargeAfter(100, PULSE_COST), 'only the pulse debit');
});

test('Q09 flare outranks lash and sunfall when all three are eligible', () => {
  const g = fresh({ attacks: ['flare', 'lash', 'sunfall'], pulseCd: 1 });
  g.player.flareCd = 0; g.player.lashCd = 0; g.player.sunfallCd = 0;
  g.enemies.push(mk(g, 160, -10), mk(g, 160, 10), mk(g, 160, 0, 1));
  g.update(DT, {});
  assert.deepEqual(types(g).filter((t) => ['flare', 'lash', 'sunfall'].includes(t)), ['flare']);
  assert.equal(g.player.lashCd, 0, 'lash spent no cooldown');
  assert.equal(g.player.sunfallCd, 0, 'sunfall spent no cooldown');
  close(g.player.charge, chargeAfter(100, FLARE_COST), 'only the flare debit');
});

test('Q09 insufficient charge falls through to a cheaper later attack', () => {
  // Charge covers lash (4) but not flare (8): flare must spend nothing.
  const g = fresh({ attacks: ['flare', 'lash'], pulseCd: 1, charge: 6 });
  g.player.flareCd = 0; g.player.lashCd = 0;
  g.enemies.push(mk(g, 60, -10), mk(g, 60, 10), mk(g, 100, 0, 1));
  g.update(DT, {});
  assert.deepEqual(types(g).filter((t) => ['flare', 'lash'].includes(t)), ['lash']);
  assert.equal(g.player.flareCd, 0, 'unaffordable flare sets no cooldown');
  close(g.player.lashCd, LASH_COOLDOWN, 'lash fires and cools down');
  close(g.player.charge, chargeAfter(6, LASH_COST), 'only the lash debit');
});

test('Q09 flare fires just above its cost and falls through just below it', () => {
  const setup = (charge) => {
    const g = fresh({ attacks: ['flare', 'lash'], pulseCd: 1, charge });
    g.player.flareCd = 0; g.player.lashCd = 0;
    g.enemies.push(mk(g, 60, -10), mk(g, 60, 10), mk(g, 100, 0, 1));
    g.update(DT, {});
    return g;
  };
  const above = setup(FLARE_COST + DRAIN + 0.001);
  assert.ok(types(above).includes('flare'), 'charge just above cost fires flare');
  assert.ok(!types(above).includes('lash'), 'lash does not stack after flare');
  const below = setup(FLARE_COST + DRAIN - 0.001);
  assert.deepEqual(types(below).filter((t) => ['flare', 'lash'].includes(t)), ['lash'], 'just below cost falls through to lash');
  close(below.player.flareCd, 0, 'flare spent nothing below cost');
});

test('Q09 cooldown expiry at exactly one step decides the winner', () => {
  const setup = (flareCd) => {
    const g = fresh({ attacks: ['flare', 'lash'], pulseCd: 1 });
    g.player.flareCd = flareCd; g.player.lashCd = 0;
    g.enemies.push(mk(g, 60, -10), mk(g, 60, 10), mk(g, 100, 0, 1));
    g.update(DT, {});
    return g;
  };
  const expired = setup(DT);
  assert.deepEqual(types(expired).filter((t) => ['flare', 'lash'].includes(t)), ['flare'], 'cooldown reaching 0 this step fires');
  close(expired.player.flareCd, FLARE_COOLDOWN, 'firing flare restarts its cooldown');
  const pending = setup(DT + 0.01);
  assert.deepEqual(types(pending).filter((t) => ['flare', 'lash'].includes(t)), ['lash'], 'cooldown still above 0 falls through');
  close(pending.player.flareCd, 0.01, 'pending flare cooldown only decayed');
});

test('Q09 pulse cooldown expiring this step lets the pulse win', () => {
  const setup = (pulseCd) => {
    const g = fresh({ attacks: ['pulse'], pulseCd });
    g.enemies.push(mk(g, 60, 0));
    g.update(DT, {});
    return g;
  };
  assert.ok(types(setup(DT)).includes('pulse'), 'pulseCd == dt decays to 0 and fires');
  const pending = setup(DT + 0.01);
  assert.ok(!types(pending).includes('pulse'), 'pulseCd still above 0 does not fire');
  close(pending.player.charge, chargeAfter(100), 'no debit while the pulse is pending');
});

test('Q09 spark outranks lance on a pulse-ready step', () => {
  const g = fresh({ attacks: ['spark', 'lance'], pulseCd: 0 });
  g.player.sparkCd = 0; g.player.lanceCd = 0;
  const target = mk(g, 180, 0);
  g.enemies.push(target);
  g.update(DT, {});
  assert.deepEqual(types(g).filter((t) => ['pulse', 'spark', 'lance'].includes(t)), ['spark']);
  assert.equal(target.hp, 97, 'spark damage only');
  assert.equal(g.player.lanceCd, 0, 'lance spent no cooldown');
  close(g.player.charge, chargeAfter(100, SPARK_COST), 'only the spark debit');
});

test('Q09 lance fires when spark is on cooldown or out of range', () => {
  const cooled = fresh({ attacks: ['spark', 'lance'], pulseCd: 0 });
  cooled.player.sparkCd = 1; cooled.player.lanceCd = 0;
  cooled.enemies.push(mk(cooled, 180, 0));
  cooled.update(DT, {});
  assert.deepEqual(types(cooled).filter((t) => ['spark', 'lance'].includes(t)), ['lance'], 'spark on cooldown yields to lance');
  const far = fresh({ attacks: ['spark', 'lance'], pulseCd: 0 });
  far.player.sparkCd = 0; far.player.lanceCd = 0;
  far.enemies.push(mk(far, 240, 0));
  far.update(DT, {});
  assert.deepEqual(types(far).filter((t) => ['spark', 'lance'].includes(t)), ['lance'], 'target beyond spark range yields to lance');
  assert.equal(far.player.sparkCd, 0, 'out-of-range spark spends nothing');
  close(far.player.charge, chargeAfter(100, LANCE_COST), 'only the lance debit');
});

test('Q09 tether co-fires with sunfall but never after a lethal sunfall', () => {
  // Non-lethal: sunfall's splash and tether's pull are independent, so
  // both may fire and both debits land; sunshot stays gated by either.
  const calm = fresh({ attacks: ['pulse', 'sunfall', 'tether', 'sunshot'], pulseCd: 1 });
  calm.player.sunfallCd = 0; calm.player.tetherCd = 0; calm.player.sunshotCd = 0;
  calm.enemies.push(mk(calm, 160, 0), mk(calm, 180, 0));
  calm.update(DT, {});
  assert.deepEqual(types(calm).filter((t) => ['sunfall', 'tether', 'sunshot'].includes(t)), ['sunfall', 'tether']);
  assert.equal(calm.player.sunshotCd, 0, 'sunshot gated by sunfall and tether');
  close(calm.player.charge, chargeAfter(100, SUNFALL_COST, TETHER_COST), 'both debits land');

  // Lethal (Q24): sunfall's splash kills an inner bloom whose fuse
  // reaches a 1-HP player. The kill itself is not lethal yet: the step
  // continues with a fuse pending, and only the fuse-firing step ends
  // the run, dispatching no attack.
  const lethal = fresh({ attacks: ['pulse', 'sunfall', 'tether'], pulseCd: 1 });
  lethal.player.hp = 1; lethal.player.sunfallCd = 0; lethal.player.tetherCd = 0;
  const farShade = mk(lethal, 160, 0);
  lethal.enemies.push(mk(lethal, 145, 0), mk(lethal, 70, 0, 1, 'bloom'), farShade);
  lethal.update(DT, {});
  assert.equal(lethal.state, 'playing', 'fuse delays the explosion');
  assert.ok(types(lethal).includes('sunfall'), 'the sunfall itself fires');
  assert.equal(lethal.pendingExplosions.length, 1, 'killed bloom schedules one fuse');
  lethal.player.charge = 0; // hold attacks off during the fuse
  for (let i = 0; i < 30; i++) lethal.update(DT, {}); // 31st decrement fires the fuse
  lethal.drainEvents(); // clear fuse-window events
  lethal.update(DT, {}); // fuse fires
  assert.equal(lethal.state, 'gameover', 'bloom blast ends the run when the fuse fires');
  assert.ok(types(lethal).includes('explode'), 'fuse fires on this step');
  assert.deepEqual(types(lethal).filter((t) => ['pulse', 'sunfall', 'tether', 'sunshot'].includes(t)), [],
    'the fuse-firing step dispatches no attack');
  assert.equal(farShade.hp, 97, 'far shade takes sunfall splash (2) during the fuse, no blast (90px > 80px)');
});

test('Q09 a lethal pulse stops the step before flare, lash and later enemies', () => {
  const g = fresh({ attacks: ['pulse', 'flare', 'lash'], pulseCd: 0 });
  g.player.hp = 1; g.player.flareCd = 0; g.player.lashCd = 0;
  // 20px: pulse knockback carries the bloom to 66px, still inside the
  // 72px blast radius, so its fuse is lethal (Q24).
  const bloom = mk(g, 20, 0, 1, 'bloom');
  const bystander = mk(g, 60, 20, 99);
  g.enemies.push(bloom, bystander);
  g.update(DT, {});
  assert.equal(g.state, 'playing', 'fuse delays the explosion');
  assert.deepEqual(types(g).filter((t) => ['pulse', 'flare', 'lash'].includes(t)), ['pulse'], 'pulse is the only winner');
  assert.equal(g.pendingExplosions.length, 1, 'killed bloom schedules one fuse');
  g.player.charge = 0; // hold flare/lash off during the fuse
  for (let i = 0; i < 30; i++) g.update(DT, {}); // 31st decrement fires the fuse
  g.drainEvents(); // clear fuse-window events
  g.update(DT, {}); // fuse fires
  assert.equal(g.state, 'gameover', 'bloom blast ends the run when the fuse fires');
  assert.ok(types(g).includes('explode'), 'fuse fires on this step');
  assert.deepEqual(types(g).filter((t) => ['pulse', 'flare', 'lash'].includes(t)), [],
    'the fuse-firing step dispatches no attack');
  assert.equal(bystander.hp, 93, 'bystander takes pulse (3) plus blast (3)');
  assert.equal(g.player.flareCd, 0, 'flare spends nothing after death');
  assert.equal(g.player.lashCd, 0, 'lash spends nothing after death');
});
