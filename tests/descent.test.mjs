import test from 'node:test';
import assert from 'node:assert/strict';
import { Expedition } from '../src/game/descent.js';
import { ARENA_W, ARENA_H } from '../src/game/constants.js';

test('Descent: walk beyond the viewport and back, camera clamped, pause freezes the walk', () => {
  const run = new Expedition(42);
  const walk = (dx) => {
    for (let i = 0; i < 660; i++) {
      run.update(1 / 60, { dx });
      assert.ok(run.camera.x >= 0 && run.camera.x <= run.floor.width - ARENA_W);
      assert.ok(run.camera.y >= 0 && run.camera.y <= run.floor.height - ARENA_H);
      assert.ok(run.fits(run.player.x, run.player.y));
    }
  };
  assert.equal(run.location, 'Lantern Court');
  walk(1);
  assert.equal(run.location, 'Flooded Archive');
  assert.ok(run.camera.x >= ARENA_W);
  const at = run.player.x;
  run.pause();
  run.update(1 / 60, { dx: -1 });
  assert.equal(run.player.x, at);
  run.resume();
  walk(-1);
  assert.equal(run.camera.x, 0);
  assert.equal(run.location, 'Lantern Court');
  assert.equal(run.player.charge, 100);
  assert.equal(run.wave, 0);
});
