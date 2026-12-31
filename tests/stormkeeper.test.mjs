import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { boonById } from '../src/game/boons.js';
import { SPARK_CHAINS, SPARK_DAMAGE, SPARK_CHAIN_DAMAGE_MULT, SPARK_SPACED_MIN, SPARK_COST, SPARK_COST_ARC_WEB, SPARK_CHAIN_RANGE, SPARK_CHAIN_RANGE_ARC_WEB } from '../src/game/constants.js';

const DT = 1 / 60;
// Spark-only loadout: pulse is disabled, so a pulse-ready step dispatches
// Chain Spark with no other auto-attack in the way.
function fresh(arcWeb = 0) {
  const g = new Game(31);
  g.startGame();
  g.spawnQueue = [];
  g.setActiveAttacks(['spark']);
  if (arcWeb) g.boonCounts['arc-web'] = arcWeb;
  g.player.pulseCd = 0;
  g.player.charge = 100;
  return g;
}
const mk = (g, dx, dy = 0) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });

test('Stormkeeper: spaced hops deal full damage with Arc Web, clustered hops decay', () => {
  // 80px gaps: after the 12px knockback the hop still jumps 68px >= 60.
  let g = fresh(2);
  const [a, b, c] = [mk(g, 150), mk(g, 230), mk(g, 310)];
  g.enemies.push(a, b, c);
  g.update(DT, {});
  assert.equal(a.hp, 99 - SPARK_DAMAGE, 'primary: full damage');
  assert.equal(b.hp, 99 - SPARK_DAMAGE, 'spaced hop 1: full damage, no decay');
  assert.equal(c.hp, 99 - SPARK_DAMAGE, 'spaced hop 2: full damage, no decay');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'spark' && ev.hit === 3), 'spark emits hit 3');
  // 20px gaps: hops decay as before. Farthest-first (Q30) hits f
  // (190) as hop 1 and e (170) as hop 2, so the decay order flips.
  g = fresh(2);
  const [d, e, f] = [mk(g, 150), mk(g, 170), mk(g, 190)];
  g.enemies.push(d, e, f);
  g.update(DT, {});
  assert.equal(d.hp, 99 - SPARK_DAMAGE, 'primary: full damage');
  assert.equal(f.hp, 99 - SPARK_DAMAGE * SPARK_CHAIN_DAMAGE_MULT, 'clustered hop 1 (farthest): decayed');
  assert.equal(e.hp, 99 - SPARK_DAMAGE * SPARK_CHAIN_DAMAGE_MULT ** 2, 'clustered hop 2: decayed twice');
});

test('Stormkeeper: without Arc Web, spaced hops still decay', () => {
  const g = fresh(0);
  const [a, b] = [mk(g, 150), mk(g, 230)];
  g.enemies.push(a, b);
  g.update(DT, {});
  assert.equal(a.hp, 99 - SPARK_DAMAGE, 'primary: full damage');
  assert.equal(b.hp, 99 - SPARK_DAMAGE * SPARK_CHAIN_DAMAGE_MULT, 'spaced hop decays without Arc Web');
  assert.equal(g.derivedStats().stormkeeper, false, 'no Arc Web: stormkeeper off');
});

test('Stormkeeper: spaced threshold sits at SPARK_SPACED_MIN after knockback', () => {
  assert.equal(SPARK_SPACED_MIN, 60);
  // Primary knockback moves it 12px toward the hop, so a 71px gap leaves
  // a 59px hop (decays) and a 72px gap leaves a 60px hop (full damage).
  let g = fresh(1);
  const [a, b] = [mk(g, 150), mk(g, 221)];
  g.enemies.push(a, b);
  g.update(DT, {});
  assert.equal(b.hp, 99 - SPARK_DAMAGE * SPARK_CHAIN_DAMAGE_MULT, '59px hop: decayed');
  g = fresh(1);
  const [c, d] = [mk(g, 150), mk(g, 222)];
  g.enemies.push(c, d);
  g.update(DT, {});
  assert.equal(d.hp, 99 - SPARK_DAMAGE, '60px hop: full damage');
});

test('Stormkeeper: hop target is deterministic and never repeats a target', () => {
  // North and south candidates are equidistant from the primary; the
  // first scanned (north, pushed first) must win on both runs.
  const run = () => {
    const g = fresh(0);
    const primary = mk(g, 150);
    const north = mk(g, 150, -60);
    const south = mk(g, 150, 60);
    g.enemies.push(primary, north, south);
    g.update(DT, {});
    return { north, south, events: g.drainEvents() };
  };
  for (const { north, south, events } of [run(), run()]) {
    assert.equal(north.hp, 99 - SPARK_DAMAGE * SPARK_CHAIN_DAMAGE_MULT, 'first-scanned equidistant hop wins');
    assert.equal(south.hp, 99, 'losing equidistant candidate untouched');
    assert.ok(events.some((ev) => ev.type === 'spark' && ev.hit === 2), 'exactly one hop, no repeat hit');
  }
  // With more hops than unhit enemies, the chain stops instead of
  // re-hitting a target: two enemies, three hops available.
  const g = fresh(3);
  const [a, b] = [mk(g, 150), mk(g, 170)];
  g.enemies.push(a, b);
  g.update(DT, {});
  assert.equal(a.hp, 99 - SPARK_DAMAGE, 'primary hit once');
  assert.equal(b.hp, 99 - SPARK_DAMAGE * SPARK_CHAIN_DAMAGE_MULT, 'hop hit once, never twice');
  assert.ok(g.drainEvents().some((ev) => ev.type === 'spark' && ev.hit === 2), 'hit count capped by distinct targets');
});

test('Stormkeeper: Arc Web hops target the farthest enemy in range', () => {
  // Primary knocked back to 138; near (190, 52px) and far (235, 97px)
  // are both in chain range. With Arc Web the far hop wins first and,
  // being >= 60px, deals full damage; the near enemy follows as hop 2
  // (57px from the knocked-back far target, decayed twice). Without
  // Arc Web only one hop fires, at the near enemy, decayed.
  const g = fresh(1);
  const [primary, near, far] = [mk(g, 150), mk(g, 190), mk(g, 235)];
  g.enemies.push(primary, near, far);
  g.update(DT, {});
  assert.equal(primary.hp, 99 - SPARK_DAMAGE, 'primary: full damage');
  assert.equal(far.hp, 99 - SPARK_DAMAGE, 'farthest hop first: full damage, no decay');
  assert.equal(near.hp, 99 - SPARK_DAMAGE * SPARK_CHAIN_DAMAGE_MULT ** 2, 'near enemy follows as hop 2, decayed twice');
  const g2 = fresh(0);
  const [p2, n2, f2] = [mk(g2, 150), mk(g2, 190), mk(g2, 235)];
  g2.enemies.push(p2, n2, f2);
  g2.update(DT, {});
  assert.equal(n2.hp, 99 - SPARK_DAMAGE * SPARK_CHAIN_DAMAGE_MULT, 'no Arc Web: nearest hop wins, decayed');
  assert.equal(f2.hp, 99, 'no Arc Web: far candidate untouched');
});

test('Stormkeeper (Q31): Arc Web lowers cost and widens hops, base spark unchanged', () => {
  assert.ok(SPARK_COST_ARC_WEB < SPARK_COST, 'Arc Web spark is cheaper');
  assert.ok(SPARK_CHAIN_RANGE_ARC_WEB > SPARK_CHAIN_RANGE, 'Arc Web hops are wider');
  // Charge cost+1: above the Arc Web cost after the passive drain
  // tick, still below the base cost.
  let g = fresh(1);
  g.player.charge = SPARK_COST_ARC_WEB + 1;
  g.enemies.push(mk(g, 150));
  g.update(DT, {});
  assert.ok(g.player.charge < 1.1, 'Arc Web fire debits only the reduced cost (plus passive drain)');
  g = fresh(0);
  g.player.charge = SPARK_COST_ARC_WEB + 1;
  g.enemies.push(mk(g, 150));
  g.update(DT, {});
  assert.ok(g.player.charge > SPARK_COST_ARC_WEB, 'no Arc Web: charge below base cost does not fire (drain only)');
  // Hop at 108px from the knocked-back primary (162): inside the Arc Web
  // range (120 + enemy radius) but outside the base range (90 + radius).
  g = fresh(1);
  const [a, b] = [mk(g, 150), mk(g, 270)];
  g.enemies.push(a, b);
  g.update(DT, {});
  assert.ok(b.hp < 99, 'Arc Web hop reaches 108px');
  g = fresh(0);
  const [c, d] = [mk(g, 150), mk(g, 270)];
  g.enemies.push(c, d);
  g.update(DT, {});
  assert.equal(d.hp, 99, 'base spark hop stops at 90px');
});

test('Stormkeeper: Arc Web description states the spacing reward', () => {
  assert.match(boonById('arc-web').desc, /60px/);
  assert.match(boonById('arc-web').desc, /full damage/);
});

test('Q63: spark ledger and tally record the actual (Arc Web) cost, not the nominal 6', () => {
  // Regression: ATTACK_TRACKING carries the fixed SPARK_COST, so the Q18
  // ledger / HUD "Last −N Spark" and the Q04 tally overstated every
  // Arc Web fire by 2 (recorded 6, debited 4).
  for (const [arcWeb, expected] of [[0, SPARK_COST], [1, SPARK_COST_ARC_WEB]]) {
    const g = fresh(arcWeb);
    g.enemies.push(mk(g, 150));
    g.update(DT, {});
    assert.equal(g.chargeLedger.attack, expected, `arc-web=${arcWeb}: ledger records the debited cost`);
    assert.equal(g.attackStats.spark.charge, expected, `arc-web=${arcWeb}: tally records the debited cost`);
    assert.equal(g.lastChargeLoss.amount, expected, `arc-web=${arcWeb}: HUD last-loss records the debited cost`);
    assert.equal(g.lastChargeLoss.label, 'spark');
  }
});
