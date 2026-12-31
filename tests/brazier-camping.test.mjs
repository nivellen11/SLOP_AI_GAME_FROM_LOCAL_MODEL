import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, BRAZIERS } from '../src/game/game.js';
import { BRAZIER_RADIUS, BRAZIER_REGEN, LANTERN_DRAIN_PER_SEC, LANTERN_MAX } from '../src/game/constants.js';

// Q20: brazier camping (scripts/brazier-camping-comparison.mjs, seeds
// 1-20 x 180 s). Stationary sitting dies 20/20 (median wave 1, 5 kills);
// corner-camping to a refuel ring every step survives better (3 deaths,
// 0 s below 25%) but ties mobile on progression (median wave 6, 127
// kills; paired waves 7W/7T/6L) and travels 44,642px — it is a
// dash-spam full-charge loop, not a safe haven. So refill exposure is
// not tuned: BRAZIER_REGEN stays, and these tests pin the safe
// recovery window (0 -> full in ~3.62 s net of drain) and that a
// brazier grants no invulnerability bubble.
const DT = 1 / 60;
const NET_RATE = BRAZIER_REGEN - LANTERN_DRAIN_PER_SEC;
const close = (actual, expected, msg) => assert.ok(Math.abs(actual - expected) < 1e-6, `${msg}: expected ${expected}, got ${actual}`);

const mk = (g, dx, dy, hp = 99) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
const atBrazier = (charge) => {
  const g = new Game(31);
  g.startGame();
  g.setActiveAttacks([]);
  g.player.x = BRAZIERS[0].x; g.player.y = BRAZIERS[0].y;
  g.player.charge = charge;
  // Stationary blocker far away keeps the wave open (clearing the queue
  // would end the wave and park the game in the boon state).
  g.enemies.push(mk(g, 400, 0));
  return g;
};

test('Q20 safe recovery window: 1 s inside a brazier refuels net of drain', () => {
  const g = atBrazier(0);
  for (let i = 0; i < 60; i++) g.update(DT, {});
  // First step: drain clamps at the 0 floor before regen runs, so it nets
  // +BRAZIER_REGEN*DT instead of NET_RATE*DT — one extra drain step.
  close(g.player.charge, NET_RATE + LANTERN_DRAIN_PER_SEC * DT, 'one second at a brazier');
});

test('Q20 safe recovery window: empty to full inside ~3.62 s, never above max', () => {
  const g = atBrazier(0);
  const fullIn = Math.ceil(LANTERN_MAX / NET_RATE / DT);
  assert.ok(fullIn <= 60 * 4, `0-to-full takes ${fullIn} steps (<= 4 s)`);
  for (let i = 0; i < fullIn; i++) {
    g.update(DT, {});
    assert.ok(g.player.charge <= LANTERN_MAX, `charge ${g.player.charge} exceeds max`);
  }
  assert.equal(g.player.charge, LANTERN_MAX, 'reaches full charge inside the window');
});

test('Q20 outside the refuel ring charge only drains', () => {
  const g = atBrazier(50);
  g.player.x = BRAZIERS[0].x + BRAZIER_RADIUS + g.player.radius + 1;
  g.update(DT, {});
  close(g.player.charge, 50 - LANTERN_DRAIN_PER_SEC * DT, 'one step outside the ring');
});

test('Q20 a brazier grants no safety bubble: contact still hurts inside it', () => {
  const g = atBrazier(50);
  const hpBefore = g.player.hp;
  g.enemies.push(mk(g, 10, 0));
  g.update(DT, {});
  assert.ok(g.player.hp < hpBefore, `contact inside a brazier hurts (hp ${hpBefore} -> ${g.player.hp})`);
});
