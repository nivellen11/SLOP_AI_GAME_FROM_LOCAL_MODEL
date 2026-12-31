import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { SKITTER_LUNGE_RANGE, SKITTER_LUNGE_TIME, SKITTER_WINDUP_TIME } from '../src/game/constants.js';

const step = (g, n, input = {}) => { for (let i = 0; i < n; i++) g.update(1 / 60, input); };

// A skitter due east of the player, already inside lunge range with an
// expired cooldown, so the next step enters the wind-up.
function armedSkitter(distance = 100, seed = 33) {
  const g = new Game(seed);
  g.startGame(); g.wave = 1; g.spawnQueue = [];
  g.setActiveAttacks([]);
  const e = {
    type: 'skitter', x: g.player.x + distance, y: g.player.y, radius: 9,
    hp: 99, maxHp: 99, speed: 100, damage: 1, seed: 0, spawnGrace: 0,
    touchCd: 0, dashHitId: 0, skitterPhase: 0, skitterTimer: 0, skitterDx: 1, skitterDy: 0,
  };
  g.enemies = [e];
  return { g, e };
}

test('skitter winds up before impact and locks the aim at the player', () => {
  const { g, e } = armedSkitter(120);
  const hpBefore = g.player.hp;
  g.update(1 / 60, {});
  assert.equal(e.skitterPhase, 1, 'in range with expired cooldown: wind-up starts');
  assert.ok(Math.abs(e.skitterDx + 1) < 1e-9 && Math.abs(e.skitterDy) < 1e-9,
    'aim locked toward the player (west)');
  assert.equal(g.player.hp, hpBefore, 'no impact on the warning step');
  assert.ok(Math.hypot(e.x - g.player.x, e.y - g.player.y) > e.radius + g.player.radius,
    'skitter still out of contact range during the wind-up');
});

test('skitter does not wind up beyond lunge range', () => {
  const { g, e } = armedSkitter(SKITTER_LUNGE_RANGE + 70);
  step(g, 10);
  assert.equal(e.skitterPhase, 0, 'still approaching beyond range');
});

test('a stationary player is hit by the locked lunge', () => {
  const { g, e } = armedSkitter(100);
  const hpBefore = g.player.hp;
  // Step through wind-up and lunge; the player never moves.
  let guard = 0;
  do { g.update(1 / 60, {}); } while (e.skitterPhase !== 0 && ++guard < 120);
  assert.ok(guard < 120, 'lunge cycle completes');
  assert.ok(g.player.hp < hpBefore, 'lunge reaches a stationary player');
});

test('stepping laterally during the wind-up dodges the locked lunge', () => {
  const { g, e } = armedSkitter(100);
  const hpBefore = g.player.hp;
  const yBefore = e.y;
  g.update(1 / 60, {}); // enter wind-up, aim locks west
  assert.equal(e.skitterPhase, 1);
  g.player.y += 60; // sidestep perpendicular to the locked line
  let guard = 0;
  while (e.skitterPhase !== 0 && guard++ < 120) g.update(1 / 60, {});
  assert.ok(guard < 120, 'lunge cycle completes after sidestep');
  assert.equal(g.player.hp, hpBefore, 'sidestepped player takes no lunge hit');
  assert.ok(Math.abs(e.y - yBefore) < 10,
    'skitter travelled the locked straight line, not the new player position');
});

test('wind-up then lunge lasts the configured durations', () => {
  const { g, e } = armedSkitter(120);
  g.update(1 / 60, {});
  assert.equal(e.skitterPhase, 1);
  let windupSteps = 0;
  while (e.skitterPhase === 1 && windupSteps < 120) { g.update(1 / 60, {}); windupSteps++; }
  assert.equal(e.skitterPhase, 2, 'wind-up transitions to lunge');
  assert.ok(Math.abs(windupSteps / 60 - SKITTER_WINDUP_TIME) <= 1 / 60 + 1e-9,
    `wind-up lasted ~${SKITTER_WINDUP_TIME}s (got ${windupSteps} steps)`);
  let lungeSteps = 0;
  while (e.skitterPhase === 2 && lungeSteps < 120) { g.update(1 / 60, {}); lungeSteps++; }
  assert.equal(e.skitterPhase, 0, 'lunge returns to approach');
  assert.ok(Math.abs(lungeSteps / 60 - SKITTER_LUNGE_TIME) <= 1 / 60 + 1e-9,
    `lunge lasted ~${SKITTER_LUNGE_TIME}s (got ${lungeSteps} steps)`);
});
