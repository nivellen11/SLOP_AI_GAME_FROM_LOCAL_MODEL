import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import {
  BRUTE_CHARGE_RANGE, BRUTE_CHARGE_TIME, BRUTE_RECOVERY_TIME, BRUTE_TURN_RATE, BRUTE_WINDUP_TIME,
} from '../src/game/constants.js';

const step = (g, n, input = {}) => { for (let i = 0; i < n; i++) g.update(1 / 60, input); };

// A brute due east of the player, already inside charge range with an
// expired cooldown, so the next step enters the wind-up.
function armedBrute(distance = 55, seed = 33) {
  const g = new Game(seed);
  g.startGame(); g.wave = 1; g.spawnQueue = [];
  g.setActiveAttacks([]);
  const e = {
    type: 'brute', x: g.player.x + distance, y: g.player.y, radius: 22,
    hp: 99, maxHp: 99, speed: 34, damage: 2, seed: 0, spawnGrace: 0,
    touchCd: 0, dashHitId: 0, brutePhase: 0, bruteTimer: 0, bruteDx: 1, bruteDy: 0,
  };
  g.enemies = [e];
  return { g, e };
}

test('brute winds up in range and charges a stationary player', () => {
  const { g, e } = armedBrute(55);
  const hpBefore = g.player.hp;
  g.update(1 / 60, {});
  assert.equal(e.brutePhase, 1, 'in range with expired cooldown: wind-up starts');
  assert.ok(Math.abs(e.bruteDx + 1) < 1e-9 && Math.abs(e.bruteDy) < 1e-9,
    'aim starts toward the player (west)');
  assert.equal(g.player.hp, hpBefore, 'no impact on the warning step');
  let guard = 0;
  while (e.brutePhase !== 0 && ++guard < 240) g.update(1 / 60, {});
  assert.ok(guard < 240, 'charge cycle completes');
  assert.ok(g.player.hp < hpBefore, 'charge reaches a stationary player');
});

test('brute does not wind up beyond charge range', () => {
  const { g, e } = armedBrute(BRUTE_CHARGE_RANGE + 70);
  step(g, 10);
  assert.equal(e.brutePhase, 0, 'still approaching beyond range');
});

test('a moving player never winds a brute up', () => {
  const { g, e } = armedBrute(55);
  step(g, 30, { dx: 1, dy: 0 });
  assert.equal(e.brutePhase, 0, 'movement suppresses the wind-up');
});

test('wind-up aim turns only at the bounded rate', () => {
  const { g, e } = armedBrute(55);
  g.update(1 / 60, {}); // wind-up, aim locked west
  assert.equal(e.brutePhase, 1);
  // Teleport the player due north of the brute: a 90-degree aim change.
  g.player.x = e.x; g.player.y = e.y - 80;
  const dxBefore = e.bruteDx, dyBefore = e.bruteDy;
  g.update(1 / 60, {});
  let turned = Math.abs(Math.atan2(e.bruteDy, e.bruteDx) - Math.atan2(dyBefore, dxBefore));
  if (turned > Math.PI) turned = Math.PI * 2 - turned;
  assert.ok(turned <= BRUTE_TURN_RATE / 60 + 1e-9,
    `one step turns at most BRUTE_TURN_RATE*dt (got ${turned} rad)`);
  assert.ok(e.bruteDx < -0.9, 'aim still mostly west after one step, not snapped north');
});

test('stepping laterally during the wind-up dodges the charge', () => {
  const { g, e } = armedBrute(55);
  const hpBefore = g.player.hp;
  g.update(1 / 60, {}); // enter wind-up, aim west
  assert.equal(e.brutePhase, 1);
  g.player.y += 120; // sidestep perpendicular: beyond the aim's max turn
  let guard = 0;
  while (e.brutePhase !== 0 && guard++ < 240) g.update(1 / 60, {});
  assert.ok(guard < 240, 'charge cycle completes after sidestep');
  assert.equal(g.player.hp, hpBefore, 'sidestepped player takes no charge hit');
});

test('wind-up, charge and recovery last the configured durations', () => {
  const { g, e } = armedBrute(55);
  g.update(1 / 60, {});
  assert.equal(e.brutePhase, 1);
  let windupSteps = 0;
  while (e.brutePhase === 1 && windupSteps < 120) { g.update(1 / 60, {}); windupSteps++; }
  assert.equal(e.brutePhase, 2, 'wind-up transitions to charge');
  assert.ok(Math.abs(windupSteps / 60 - BRUTE_WINDUP_TIME) <= 1 / 60 + 1e-9,
    `wind-up lasted ~${BRUTE_WINDUP_TIME}s (got ${windupSteps} steps)`);

  const xBefore = e.x;
  g.update(1 / 60, {});
  assert.ok(xBefore - e.x > 2.8 * e.speed / 60,
    'charge travels at charge speed, not light-slowed approach speed');
  let chargeSteps = 1;
  while (e.brutePhase === 2 && chargeSteps < 120) { g.update(1 / 60, {}); chargeSteps++; }
  assert.equal(e.brutePhase, 3, 'charge transitions to recovery');
  assert.ok(Math.abs(chargeSteps / 60 - BRUTE_CHARGE_TIME) <= 1 / 60 + 1e-9,
    `charge lasted ~${BRUTE_CHARGE_TIME}s (got ${chargeSteps} steps)`);

  const rx = e.x, ry = e.y;
  let recoverySteps = 0;
  while (e.brutePhase === 3 && recoverySteps < 120) {
    g.update(1 / 60, {});
    recoverySteps++;
    // The step that leaves recovery is already an approach step and may
    // move; every step that stays in recovery must be stationary.
    if (e.brutePhase === 3) {
      assert.ok(Math.abs(e.x - rx) < 1e-9 && Math.abs(e.y - ry) < 1e-9,
        'brute is stationary during recovery (the escape window)');
    }
  }
  assert.equal(e.brutePhase, 0, 'recovery returns to approach');
  assert.ok(Math.abs(recoverySteps / 60 - BRUTE_RECOVERY_TIME) <= 1 / 60 + 1e-9,
    `recovery lasted ~${BRUTE_RECOVERY_TIME}s (got ${recoverySteps} steps)`);
});
