import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import {
  polygonDistance, regularAxes, inPolygonAnnulus,
  SQUARE_AXES, HEX_AXES, OCTAGON_AXES,
} from '../src/game/game.js';
import {
  SQUARE_COST, SQUARE_COOLDOWN, SQUARE_DAMAGE, SQUARE_FLASH_DURATION,
  HEX_COOLDOWN, OCTAGON_COOLDOWN, FRAME_COST, FRAME_COOLDOWN, FRAME_DAMAGE, FRAME_FLASH_DURATION,
  HEXRING_COOLDOWN, OCTRING_COOLDOWN, DECAGON_COOLDOWN, DODECAGON_COOLDOWN,
  TETRADECAGON_COOLDOWN,
  HEXADECAOGON_COST, HEXADECAOGON_COOLDOWN, HEXADECAOGON_DAMAGE, HEXADECAOGON_FLASH_DURATION,
  POLYGON_RING_COOLDOWN,
} from '../src/game/constants.js';

const at = (x, y, radius = 10) => ({ x, y, radius });
const origin = { x: 0, y: 0 };

test('Q05 polygonDistance: Chebyshev for square, unnormalized diagonal strips for hex/octagon', () => {
  assert.equal(polygonDistance(150, 0, SQUARE_AXES), 150);
  assert.equal(polygonDistance(150, 50, SQUARE_AXES), 150);
  // (100, 100): diagonal strip |dx + dy| = 200, not the normalized 141.42.
  assert.equal(polygonDistance(100, 100, HEX_AXES), 200);
  assert.equal(polygonDistance(100, -100, HEX_AXES), 100, 'hex keeps the anti-diagonal');
  assert.equal(polygonDistance(100, -100, OCTAGON_AXES), 200, 'octagon cuts both diagonals');
});

test('Q05 regularAxes: unit axes at k*PI/count plus rotation, no mutation of shared axes', () => {
  const axes = regularAxes(5);
  assert.equal(axes.length, 5);
  assert.deepEqual(axes[0], { x: 1, y: 0 });
  for (const a of axes) assert.ok(Math.abs(Math.hypot(a.x, a.y) - 1) < 1e-12);
  const rotated = regularAxes(4, Math.PI / 2);
  assert.ok(Math.abs(rotated[0].x) < 1e-12 && Math.abs(rotated[0].y - 1) < 1e-12);
  const before = JSON.stringify(OCTAGON_AXES);
  polygonDistance(3, 4, OCTAGON_AXES);
  assert.equal(JSON.stringify(OCTAGON_AXES), before);
});

const mkEnemy = (g, type, dx, dy, hp = 99) => ({
  type, x: g.player.x + dx, y: g.player.y + dy, radius: type === 'bloom' ? 14 : 13,
  hp, maxHp: hp, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
});

test('Q06 firePolygonRing: one charge debit, cooldown, flash and damage per fire across ring shapes', () => {
  const cases = [
    { run: (g) => g.doSquare(), cd: 'squareCd', cdVal: SQUARE_COOLDOWN, cost: SQUARE_COST, damage: SQUARE_DAMAGE, flash: 'squareFlash', flashVal: SQUARE_FLASH_DURATION, event: 'square', spots: [[180, 0], [0, 180]] },
    { run: (g) => g.doEmberFrame(), cd: 'frameCd', cdVal: FRAME_COOLDOWN, cost: FRAME_COST, damage: FRAME_DAMAGE, flash: 'frameFlash', flashVal: FRAME_FLASH_DURATION, event: 'frame', spots: [[165, 0], [0, 165]] },
    { run: (g) => g.doEmberHexadecagon(), cd: 'hexadecagonCd', cdVal: HEXADECAOGON_COOLDOWN, cost: HEXADECAOGON_COST, damage: HEXADECAOGON_DAMAGE, flash: 'hexadecagonFlash', flashVal: HEXADECAOGON_FLASH_DURATION, event: 'hexadecagon', spots: [[165, 0], [0, 165]] },
  ];
  for (const c of cases) {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    const targets = c.spots.map(([dx, dy]) => mkEnemy(g, 'shade', dx, dy));
    g.enemies.push(...targets);
    assert.equal(c.run(g), true, `${c.event} fires`);
    assert.equal(g.player.charge, 100 - c.cost, `${c.event} debits exactly one cost`);
    assert.equal(g.player[c.cd], c.cdVal, `${c.event} sets its cooldown`);
    assert.equal(g[c.flash], c.flashVal, `${c.event} sets its flash`);
    assert.ok(targets.every((e) => e.hp === 99 - c.damage), `${c.event} damages every in-shape enemy`);
    assert.equal(g.drainEvents().find((e) => e.type === c.event)?.hit, 2, `${c.event} reports two hits`);
  }
});

test('Q06 firePolygonRing: gate failures debit nothing and set no cooldown', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.enemies.push(mkEnemy(g, 'shade', 165, 0), mkEnemy(g, 'shade', 0, 165));
  g.player.frameCd = 1;
  assert.equal(g.doEmberFrame(), false, 'on cooldown');
  assert.equal(g.player.charge, 100);
  g.player.frameCd = 0; g.player.pulseCd = 0;
  assert.equal(g.doEmberFrame(), false, 'pulse ready');
  assert.equal(g.player.charge, 100);
  g.player.pulseCd = 1; g.player.charge = FRAME_COST - 1;
  assert.equal(g.doEmberFrame(), false, 'below cost');
  assert.equal(g.player.charge, FRAME_COST - 1);
  assert.equal(g.frameFlash, 0, 'no flash on a failed gate');
});

test('Q06 firePolygonRing: stops immediately when a lethal bloom explosion ends the run', () => {
  const g = new Game(95); g.startGame(); g.spawnQueue = [];
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0;
  g.player.charge = 100; g.player.pulseCd = 1;
  const bloom = mkEnemy(g, 'bloom', 10, 0, 1);
  const far = mkEnemy(g, 'shade', 120, 0);
  g.enemies = [bloom, far];
  const fired = g.firePolygonRing({ cdKey: 'frameCd', cost: FRAME_COST, cooldown: FRAME_COOLDOWN, damage: FRAME_DAMAGE, knockback: 24, min: 2, flashKey: 'frameFlash', flashDuration: FRAME_FLASH_DURATION, event: 'frame', inShape: () => true });
  assert.equal(fired, true);
  assert.equal(g.state, 'gameover', 'bloom explosion ends the run');
  // One ring debit (FRAME_COST) plus the flat 8-charge hurt drain from
  // the lethal explosion: no second ring debit after death.
  assert.equal(g.player.charge, 100 - FRAME_COST - 8, 'exactly one debit even when the loop stops early');
  assert.equal(far.hp, 99, 'later enemy untouched after death (blast radius not reached)');
});

test('Q07 polygon rings share one family cooldown: an alias cannot fire twice in a window', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.enemies.push(mkEnemy(g, 'shade', 165, 0), mkEnemy(g, 'shade', 0, 165));
  assert.equal(g.doEmberFrame(), true, 'frame fires');
  assert.equal(g.player.polygonRingCd, POLYGON_RING_COOLDOWN, 'fire starts the family cooldown');
  assert.equal(g.player.frameCd, FRAME_COOLDOWN, 'legacy per-shape field still mirrors the fire');
  const chargeAfterFrame = g.player.charge;
  assert.equal(g.doEmberHexadecagon(), false, 'alias blocked by family cooldown even though hexadecagonCd is 0');
  assert.equal(g.player.charge, chargeAfterFrame, 'blocked alias debits nothing');
  assert.equal(g.player.hexadecagonCd, 0, 'blocked alias sets no cooldown');
  g.player.polygonRingCd = 0; // family window expired
  assert.equal(g.doEmberHexadecagon(), true, 'another shape may fire once the family cooldown expires');
  assert.equal(g.player.polygonRingCd, POLYGON_RING_COOLDOWN, 'second fire restarts the family cooldown');
});

test('Q07 legacy per-shape cooldown constants all equal the family cooldown', () => {
  for (const cd of [SQUARE_COOLDOWN, HEX_COOLDOWN, OCTAGON_COOLDOWN, FRAME_COOLDOWN, HEXRING_COOLDOWN, OCTRING_COOLDOWN, DECAGON_COOLDOWN, DODECAGON_COOLDOWN, TETRADECAGON_COOLDOWN, HEXADECAOGON_COOLDOWN]) {
    assert.equal(cd, POLYGON_RING_COOLDOWN);
  }
});

test('Q05 inPolygonAnnulus: strict inner edge, inclusive body-touching outer edge', () => {
  const axes = regularAxes(5);
  assert.equal(inPolygonAnnulus(at(140, 0), origin, axes, 140, 190), false, 'on the inner edge: spared');
  assert.equal(inPolygonAnnulus(at(141, 0), origin, axes, 140, 190), true);
  assert.equal(inPolygonAnnulus(at(200, 0), origin, axes, 140, 190), true, 'outer + radius (190+10): hit');
  assert.equal(inPolygonAnnulus(at(201, 0), origin, axes, 140, 190), false);
  assert.equal(inPolygonAnnulus(at(200, 0, 9), origin, axes, 140, 190), false, 'smaller body: outer + 9 < 200');
});
