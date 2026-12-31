import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { boonById } from '../src/game/boons.js';
import { LANTERN_MAX, PLAYER_SPEED, SHADOW_WALKER_CHARGE_FRACTION, SHADOW_WALKER_SPEED_MULT } from '../src/game/constants.js';

const DT = 1 / 60;
// Walk east for `steps` from the centre with charge pinned before the
// segment. Drain is 2.4/s (0.04/step), so charges chosen here stay on
// their intended side of the threshold for the whole segment.
function walkEast({ grants = [], charge = 20, steps = 6 } = {}) {
  const g = new Game(7);
  g.startGame();
  g.wave = 1;
  g.enemies = [];
  g.setActiveAttacks([]);
  for (const id of grants) g.applyBoon(id);
  g.player.x = 480;
  g.player.y = 300;
  g.player.charge = charge;
  const x0 = g.player.x;
  for (let i = 0; i < steps; i++) g.update(DT, { dx: 1, dy: 0 });
  return g.player.x - x0;
}

const normal = PLAYER_SPEED * DT * 6;
const fast = normal * SHADOW_WALKER_SPEED_MULT;

test('Shadow Walker: Swift Dash walks faster only at low light', () => {
  assert.ok(Math.abs(walkEast({ charge: 20 }) - normal) < 1e-6, 'no Swift Dash: low light unchanged');
  assert.ok(Math.abs(walkEast({ grants: ['swift-dash'], charge: 20 }) - fast) < 1e-6, 'Swift Dash at low light: bonus applies');
  assert.ok(Math.abs(walkEast({ grants: ['swift-dash'], charge: 80 }) - normal) < 1e-6, 'Swift Dash at full-ish light: no bonus');
  assert.ok(Math.abs(walkEast({ charge: 80 }) - normal) < 1e-6, 'no Swift Dash at full-ish light: unchanged');
});

test('Shadow Walker: threshold sits at 25% of max charge', () => {
  assert.equal(SHADOW_WALKER_CHARGE_FRACTION * LANTERN_MAX, 25);
  // One step (0.1s segments would drain across the line): charge is
  // drained 0.04 before movement, so 25.0 lands below the threshold
  // and 25.05 lands above it on the first step.
  const oneStep = PLAYER_SPEED * DT;
  const low = walkEast({ grants: ['swift-dash'], charge: 25, steps: 1 });
  const high = walkEast({ grants: ['swift-dash'], charge: 25.05, steps: 1 });
  assert.ok(Math.abs(low - oneStep * SHADOW_WALKER_SPEED_MULT) < 1e-6, 'charge 25: bonus');
  assert.ok(Math.abs(high - oneStep) < 1e-6, 'charge 25.05: no bonus');
});

test('Shadow Walker: crossing the threshold both ways toggles speed immediately', () => {
  const g = new Game(7);
  g.startGame();
  g.wave = 1;
  g.enemies = [];
  g.setActiveAttacks([]);
  g.applyBoon('swift-dash');
  g.player.x = 480;
  g.player.y = 300;
  const segments = [];
  for (const charge of [20, 80, 20]) {
    g.player.charge = charge;
    const x0 = g.player.x;
    for (let i = 0; i < 6; i++) g.update(DT, { dx: 1, dy: 0 });
    segments.push(g.player.x - x0);
  }
  assert.ok(Math.abs(segments[0] - fast) < 1e-6, 'low: fast');
  assert.ok(Math.abs(segments[1] - normal) < 1e-6, 'refuelled: bonus gone on the next segment (no latch)');
  assert.ok(Math.abs(segments[2] - fast) < 1e-6, 'low again: bonus returns');
  assert.equal(g.derivedStats().shadowWalker, true, 'enablement is a boon property, not a latched state');
});

test('Shadow Walker: extra Swift Dash stacks do not deepen the walk bonus', () => {
  assert.ok(Math.abs(walkEast({ grants: ['swift-dash', 'swift-dash'], charge: 20 }) - fast) < 1e-6, 'two stacks: still one 1.25x bonus');
});

test('Shadow Walker: dash speed itself is unchanged at low light', () => {
  const dashDistance = (grants) => {
    const g = new Game(7);
    g.startGame();
    g.wave = 1;
      g.enemies = [];
    g.setActiveAttacks([]);
    for (const id of grants) g.applyBoon(id);
    g.player.x = 480;
    g.player.y = 300;
    g.player.charge = 20;
    // 11 steps is exactly the dash (0.18s at 60Hz, moving on the step
    // dashTime crosses <= 0); a 12th step would walk, where the bonus
    // legitimately applies.
    for (let i = 0; i < 11; i++) g.update(DT, { dx: 1, dy: 0, dash: i === 0 });
    return g.player.x - 480;
  };
  assert.ok(Math.abs(dashDistance(['swift-dash']) - dashDistance([])) < 1e-6, 'dash travels the same distance with or without the bonus');
  assert.ok(Math.abs(dashDistance([]) - 11 * 620 * DT) < 1e-6, 'dash distance is DASH_SPEED * dash duration, unmodified');
});

test('Shadow Walker: Swift Dash description states the low-light tradeoff', () => {
  assert.match(boonById('swift-dash').desc, /25% light or below/);
});
