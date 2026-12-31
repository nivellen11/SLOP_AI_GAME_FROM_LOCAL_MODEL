import test from 'node:test';
import assert from 'node:assert/strict';
import { Expedition } from '../src/game/descent.js';
import { ARENA_W, ARENA_H, DESCENT_TILE as TILE, DASH_TIME } from '../src/game/constants.js';

test('Descent: both branches meet at the tide compass and can be retraced', () => {
  for (const sign of [-1, 1]) {
    const g = new Expedition(42);
    const { forkX, marker } = g.floor;
    function walkTo(x, y) {
      for (let i = 0; i < 600; i++) {
        const dx = x - g.player.x, dy = y - g.player.y;
        if (Math.hypot(dx, dy) < 4) return;
        g.update(1 / 60, { dx, dy });
        assert.ok(g.fits(g.player.x, g.player.y));
      }
      assert.fail(`Unreachable ${x},${y} from ${g.player.x},${g.player.y}`);
    }
    const y = marker.y + sign * 5 * TILE;
    walkTo(forkX - TILE, marker.y);
    walkTo(forkX - TILE, y);
    walkTo(g.floor.bell.x, y);
    assert.equal(g.location, sign === -1 ? 'Broken Bell' : 'Lockwater Canal');
    walkTo(marker.x, y);
    walkTo(marker.x, marker.y);
    assert.equal(g.location, 'Tide Compass');
    walkTo(marker.x, y);
    walkTo(forkX - TILE, y);
    assert.equal(g.location, 'Flooded Archive');
  }
});

test('Descent: fork wall blocks straight dashes and allows sliding into a branch', () => {
  for (const dash of [false, true]) {
    const g = new Expedition(1);
    const { forkX, marker } = g.floor;
    const p = g.player;
    p.x = forkX - p.radius - 1;
    g.update(DASH_TIME, { dx: 1, dy: -1, dash });
    assert.ok(p.x + p.radius < forkX && p.y < marker.y);
    for (let i = 0; i < 30; i++) g.update(1 / 60, { dx: 1 });
    assert.ok(p.x + p.radius < forkX);
    for (let i = 0; i < 70; i++) g.update(1 / 60, { dx: 1, dy: -1 });
    assert.ok(p.x > forkX && g.fits(p.x, p.y));
  }
  const g = new Expedition(3);
  g.player.x = g.floor.forkX - g.player.radius - 1;
  g.update(DASH_TIME, { dx: 1, dash: true });
  assert.ok(g.player.x < g.floor.forkX);
});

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
