import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { PULSE_COST, FRAME_COST } from '../src/game/constants.js';

const shade = (g, dx, dy) => ({
  type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99,
  maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
});

test('Q04 attackStats: successful fires tally fires/hits/charge, failed gates tally nothing', () => {
  const g = new Game(1); g.startGame(); g.spawnQueue = [];
  g.enemies.push(shade(g, 50, 0));
  assert.equal(g.doPulse(), true);
  assert.deepEqual(g.attackStats.pulse, { family: 'pulse', fires: 1, hits: 1, charge: PULSE_COST });
  assert.equal(g.doPulse(), false, 'pulse on cooldown');
  assert.equal(g.attackStats.pulse.fires, 1, 'failed gate emits no event and adds no tally');

  // Frame: two enemies on the 140-190 Chebyshev band, pulse on cooldown.
  g.player.pulseCd = 1; g.player.charge = 100;
  g.enemies = [shade(g, 160, 0), shade(g, -160, 0)];
  assert.equal(g.doEmberFrame(), true);
  assert.deepEqual(g.attackStats.frame, { family: 'ring', fires: 1, hits: 2, charge: FRAME_COST });
  assert.equal(g.doEmberFrame(), false, 'frame on cooldown');
  assert.equal(g.attackStats.frame.fires, 1);
});

test('Q04 attackStats: reset() clears tallies with the run', () => {
  const g = new Game(1); g.startGame(); g.spawnQueue = [];
  g.enemies.push(shade(g, 50, 0));
  assert.equal(g.doPulse(), true);
  assert.equal(g.attackStats.pulse.fires, 1);
  g.startGame(7);
  assert.deepEqual(g.attackStats, {}, 'a new run starts with empty tallies');
});
