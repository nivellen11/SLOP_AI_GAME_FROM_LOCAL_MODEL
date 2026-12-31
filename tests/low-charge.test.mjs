import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, BRAZIERS, dashStatus } from '../src/game/game.js';
import { FLARE_COST, FRAME_COST, LASH_COST, LASH_COOLDOWN, LANTERN_DRAIN_PER_SEC, PULSE_COST, SPARK_COST } from '../src/game/constants.js';

// Q19: preserve escape choices near empty. Baseline (scripts/
// low-charge-comparison.mjs, seeds 1-20 x 180 s): charge 4-13 held a
// median 31.4 s/run and spent 10,285 charge there, yet the
// between-pulse family was gated on pulseCd > 0 — so with pulseCd
// expired but charge below PULSE_COST, every between-pulse attack
// waited until external refuel (only spark/lance could rescue the
// step). No balance change: unlocking lash (deaths 7 -> 10) or the
// whole family (7 -> 13, kills 127 -> 94) on charge-blocked steps
// measured worse in the seeds 1-20 bot, and escape never depends on
// attacks — dash is free and braziers refuel from 0. These tests pin
// that escape guarantee and the spark/lance low-charge rescue.
const DT = 1 / 60;
const DRAIN = LANTERN_DRAIN_PER_SEC * DT;
const fresh = ({ attacks, charge, pulseCd = 0 } = {}) => {
  const g = new Game(31);
  g.startGame();
  g.spawnQueue = [];
  g.setActiveAttacks(attacks);
  g.player.charge = charge;
  g.player.pulseCd = pulseCd;
  return g;
};
const mk = (g, dx, dy, hp = 99) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
const types = (g) => g.drainEvents().map((e) => e.type);
const close = (actual, expected, msg) => assert.ok(Math.abs(actual - expected) < 1e-6, `${msg}: expected ${expected}, got ${actual}`);

test('Q19 lash still fires on pulse-cooldown steps below pulse cost', () => {
  const g = fresh({ attacks: ['pulse', 'flare', 'lash', 'spark', 'lance'], charge: LASH_COST + DRAIN + 1, pulseCd: 1 });
  g.enemies.push(mk(g, 100, 0, 1)); // in pulse and lash range; pulse unaffordable
  g.update(DT, {});
  assert.deepEqual(types(g).filter((t) => ['pulse', 'flare', 'lash', 'spark', 'lance'].includes(t)), ['lash']);
  close(g.player.lashCd, LASH_COOLDOWN, 'lash cools down after firing');
  close(g.player.charge, LASH_COST + DRAIN + 1 - DRAIN - LASH_COST, 'only the lash debit');
});

test('Q19 below the cheapest cost no attack fires, but dash still does', () => {
  // Charge 0-3 buys no attack at all; escape must not depend on one.
  // Unlocking lash (or the whole family) on pulseCd <= 0 steps was
  // measured worse in the seeds 1-20 bot (deaths 7 -> 10 lash-only,
  // 7 -> 13 all), so the pulse-cooldown gate stays.
  const g = fresh({ attacks: ['pulse', 'flare', 'lash', 'spark', 'lance'], charge: LASH_COST - 1 });
  g.enemies.push(mk(g, 100, 0, 1));
  g.update(DT, { dash: true });
  const fired = g.drainEvents().map((e) => e.type); // drainEvents() consumes: read once
  assert.deepEqual(fired.filter((t) => ['pulse', 'flare', 'lash', 'spark', 'lance'].includes(t)), [], 'no attack affordable');
  assert.ok(fired.includes('dash'), 'dash fires at charge below the cheapest attack');
  assert.ok(g.player.charge < LASH_COST, 'dash spent no charge');
});

test('Q19 other between-pulse attacks stay pulse-cooldown gated at low charge', () => {
  // Unlocking the whole family at low charge was measured worse
  // (deaths 7 -> 13, kills 127 -> 94 in the seeds 1-20 bot): cheap
  // rings burn the last charge on low-value hits. Only lash, the
  // cheapest attack, fills a charge-blocked gap.
  const g = fresh({ attacks: ['pulse', 'frame'], charge: FRAME_COST + DRAIN + 1 });
  g.enemies.push(mk(g, 160, 0), mk(g, -160, 0));
  g.update(DT, {});
  assert.deepEqual(types(g).filter((t) => ['pulse', 'frame'].includes(t)), [], 'frame waits for pulse cooldown');
  close(g.player.charge, FRAME_COST + DRAIN + 1 - DRAIN, 'no attack debit');
});

test('Q19 low-charge flare stays gated while spark fills the gap', () => {
  const g = fresh({ attacks: ['flare', 'spark', 'lance'], charge: FLARE_COST + DRAIN + 1 });
  g.player.flareCd = 0; g.player.sparkCd = 0; g.player.lanceCd = 0;
  g.enemies.push(mk(g, 160, -10), mk(g, 160, 10));
  g.update(DT, {});
  assert.deepEqual(types(g).filter((t) => ['flare', 'spark', 'lance'].includes(t)), ['spark']);
  assert.equal(g.player.flareCd, 0, 'flare spent no cooldown');
  close(g.player.charge, FLARE_COST + DRAIN + 1 - DRAIN - SPARK_COST, 'only the spark debit');
});

test('Q19 pulse-affordable steps still block between-pulse attacks', () => {
  const g = fresh({ attacks: ['flare', 'lash'], charge: PULSE_COST + 10 });
  g.player.flareCd = 0; g.player.lashCd = 0;
  g.enemies.push(mk(g, 60, -10), mk(g, 60, 10), mk(g, 100, 0, 1));
  g.update(DT, {});
  assert.deepEqual(types(g).filter((t) => ['flare', 'lash'].includes(t)), [], 'pulse-ready charge keeps the gap closed');
});

test('Q19 dash is free at zero charge', () => {
  assert.equal(dashStatus({ dashCd: 0, dashTime: 0, charge: 0 }), 'ready');
  const g = fresh({ attacks: [], charge: 0 });
  assert.equal(g.doDash(1, 0), true, 'dash fires at zero charge');
  assert.equal(g.player.charge, 0, 'dash spends no charge');
  assert.ok(g.player.dashCd > 0, 'dash still cools down');
});

test('Q19 zero charge is escapable: a brazier refuels from empty', () => {
  const g = fresh({ attacks: [], charge: 0 });
  g.player.x = BRAZIERS[0].x; g.player.y = BRAZIERS[0].y;
  g.enemies.push(mk(g, 400, 0)); // stationary blocker keeps the wave open
  for (let i = 0; i < 30; i++) g.update(DT, {});
  assert.ok(g.player.charge > 10, `brazier refuels from 0 (got ${g.player.charge})`);
});
