import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { EMBER_CHARGE_VALUE, LANTERN_MAX, LANTERN_DRAIN_PER_SEC, MAGNET_BASE_RADIUS } from '../src/game/constants.js';

// Q21 ember routes (scripts/ember-routes-comparison.mjs, seeds 1-20 x
// 180 s). At EMBER_CHARGE_VALUE 6 a blind detour doubled pickups (71 vs
// 33) yet died more (16 vs 12) with no wave gain; at 8 detour wins
// paired waves 11W/5T/4L (median wave 7 vs 6, kills 136 vs 123). Value
// 10 paired only 7W/8T/5L and wasted a median 32 charge on the cap, and
// widening the magnet 56 -> 72 shrank the pickup gap (54 vs 40) and
// erased the advantage. So value is 8 and attraction is unchanged;
// these tests pin the cap, full-charge pickups and magnet interaction.
const DT = 1 / 60;

const mk = (g, dx, dy) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });

// A stationary blocker keeps the wave open so repeated update() steps
// stay in 'playing' (the ember pass runs before the wave-clear check).
const field = (charge) => {
  const g = new Game(31);
  g.startGame();
  g.setActiveAttacks([]);
  g.player.charge = charge;
  g.enemies.push(mk(g, 400, 0));
  return g;
};
const drop = (g, dx, dy) => {
  g.embers.push({ x: g.player.x + dx, y: g.player.y + dy, radius: 6, value: EMBER_CHARGE_VALUE });
};

test('Q21 ember value is 8 and a pickup restores it net of one drain step', () => {
  assert.equal(EMBER_CHARGE_VALUE, 8);
  const g = field(50);
  drop(g, 0, 0);
  const scoreBefore = g.score;
  g.update(DT, {});
  assert.equal(g.embers.length, 0, 'ember consumed');
  assert.ok(Math.abs(g.player.charge - (50 + EMBER_CHARGE_VALUE - LANTERN_DRAIN_PER_SEC * DT)) < 1e-9,
    `charge ${g.player.charge} should be 50 + 8 - one drain step`);
  assert.ok(g.score > scoreBefore, 'pickup scores');
});

test('Q21 charge cap: pickup near full clamps at LANTERN_MAX', () => {
  const g = field(LANTERN_MAX - 4);
  drop(g, 0, 0);
  g.update(DT, {});
  assert.equal(g.embers.length, 0, 'ember consumed');
  assert.equal(g.player.charge, LANTERN_MAX, 'charge never exceeds the cap');
});

test('Q21 full-charge pickup is still consumed and scores (no free hoard)', () => {
  const g = field(LANTERN_MAX);
  drop(g, 0, 0);
  const scoreBefore = g.score;
  g.update(DT, {});
  assert.equal(g.embers.length, 0, 'ember consumed even at full charge');
  assert.equal(g.player.charge, LANTERN_MAX, 'charge stays at the cap');
  assert.ok(g.score > scoreBefore, 'full-charge pickup still scores');
});

test('Q21 base magnet pulls an ember inside MAGNET_BASE_RADIUS, leaves one outside', () => {
  assert.equal(MAGNET_BASE_RADIUS, 56);
  const g = field(50);
  drop(g, 40, 0);
  const insideBefore = Math.hypot(g.embers[0].x - g.player.x, g.embers[0].y - g.player.y);
  g.update(DT, {});
  assert.ok(Math.hypot(g.embers[0].x - g.player.x, g.embers[0].y - g.player.y) < insideBefore,
    'ember inside the magnet radius moves toward the player');
  const h = field(50);
  drop(h, MAGNET_BASE_RADIUS + 1, 0);
  const outsideBefore = Math.hypot(h.embers[0].x - h.player.x, h.embers[0].y - h.player.y);
  h.update(DT, {});
  assert.equal(h.embers.length, 1, 'ember just outside the radius is not collected');
  assert.ok(Math.abs(Math.hypot(h.embers[0].x - h.player.x, h.embers[0].y - h.player.y) - outsideBefore) < 1e-9,
    'ember just outside the magnet radius does not move');
});

test('Q21 Ember Magnet extends attraction: an 80px ember is pulled only with the boon', () => {
  const plain = field(50);
  drop(plain, 80, 0);
  plain.update(DT, {});
  assert.ok(Math.abs(plain.embers[0].x - (plain.player.x + 80)) < 1e-9, 'no boon: 80px ember stays put');

  const g = field(50);
  g.applyBoon('ember-magnet');
  assert.ok(Math.abs(g.derivedStats().magnetRadius - 89.6) < 1e-9, 'first stack: +60%');
  drop(g, 80, 0);
  g.update(DT, {});
  assert.ok(g.embers[0].x < g.player.x + 80, 'with Ember Magnet the 80px ember is pulled in');
  for (let i = 0; i < 120 && g.embers.length; i++) g.update(DT, {});
  assert.equal(g.embers.length, 0, 'attracted ember is eventually collected');
});
