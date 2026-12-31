import test from 'node:test';
import assert from 'node:assert/strict';
import { Expedition } from '../src/game/descent.js';
import { ARENA_W, ARENA_H, DESCENT_TILE as TILE, DASH_TIME } from '../src/game/constants.js';

test('Descent: return to the brazier, light the reflection and claim one memory', () => {
  const g = new Expedition(17);
  const { secret, cache } = g.floor;
  const walk = (dx, steps) => {
    for (let i = 0; i < steps; i++) g.update(1 / 60, { dx });
  };
  assert.equal(g.seesReflection, false);
  assert.equal(g.interact(), false);
  walk(1, 40); // Leave the starting brazier's refill radius before draining.
  g.player.charge = 0;
  walk(1, 500);
  assert.equal(g.seesReflection, true);
  assert.equal(g.fits(secret.x, secret.y), false);
  assert.match(g.prompt, /20 more light/);
  assert.equal(g.interact(), false);
  assert.equal(g.player.charge, 0);
  walk(-1, 530);
  assert.equal(g.player.charge, 100);
  walk(1, 540);
  g.pause();
  assert.equal(g.interact(), false);
  g.resume();
  assert.match(g.prompt, /Reveal · 20 light/);
  assert.ok(g.interact());
  assert.equal(g.player.charge, 80);
  assert.equal(g.fits(secret.x, secret.y), true);
  assert.equal(g.seesReflection, false);
  assert.equal(g.interact(), false);
  walk(1, 37);
  assert.ok(g.near(cache));
  assert.equal(g.location, 'Mirror Crypt');
  assert.ok(g.interact());
  assert.deepEqual([...g.memories], ['The Drowned Scribe']);
  assert.equal(g.player.charge, 100);
  g.player.charge = 10;
  walk(-1, 50);
  walk(1, 50);
  assert.equal(g.interact(), false);
  assert.equal(g.player.charge, 10);
  assert.equal(new Expedition(17).memories.size, 0);
});

test('Descent: exact reveal cost works only inside lantern range on the archive side', () => {
  const g = new Expedition(5);
  g.player.charge = 20;
  g.player.x = g.floor.secret.x - g.lanternRadius() - 1;
  assert.equal(g.interact(), false);
  g.player.x += 1;
  assert.ok(g.interact());
  assert.equal(g.player.charge, 0);
});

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
