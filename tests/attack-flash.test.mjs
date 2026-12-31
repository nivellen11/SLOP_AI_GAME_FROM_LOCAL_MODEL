import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { Renderer } from '../src/render.js';
import {
  FLARE_FLASH_DURATION, FLARE_RANGE, LASH_FLASH_DURATION, SPARK_FLASH_DURATION,
  REPRISAL_FLASH_DURATION,
} from '../src/game/constants.js';

const DT = 1 / 60;
const mk = (g, dx, dy = 0, hp = 99) => ({
  type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp, maxHp: 99,
  speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
});
const fresh = (attacks, { pulseCd = 0 } = {}) => {
  const g = new Game(31);
  g.startGame();
  g.spawnQueue = [];
  g.setActiveAttacks(attacks);
  g.player.pulseCd = pulseCd;
  g.player.charge = 100;
  g.player.invuln = 0;
  return g;
};
const decayAll = (g) => {
  // Disable attacks and keep the field non-empty: clearing it would end
  // the wave and leave 'playing', where flash decay runs.
  g.setActiveAttacks([]);
  for (let i = 0; i < 15; i++) g.update(DT, {});
};

test('Q64: flare, spark, lash and reprisal fires set a decaying flash with recorded geometry', () => {
  let g = fresh(['flare'], { pulseCd: 1 });
  g.enemies.push(mk(g, 100), mk(g, 120, 20));
  g.update(DT, {});
  assert.equal(g.flareFlash, FLARE_FLASH_DURATION, 'flare sets flareFlash');
  assert.ok(Math.abs(Math.hypot(g.flareDx, g.flareDy) - 1) < 1e-9, 'flare aim is a unit vector');
  assert.ok(g.flareDy > 0, 'flare aims at the pair midpoint (south-east of the player)');
  decayAll(g);
  assert.equal(g.flareFlash, 0, 'flareFlash decays in update()');

  g = fresh(['spark']);
  g.enemies.push(mk(g, 150), mk(g, 230));
  g.update(DT, {});
  assert.equal(g.sparkFlash, SPARK_FLASH_DURATION, 'spark sets sparkFlash');
  assert.equal(g.sparkTrail.length, 3, 'spark trail: player + primary + hop');
  assert.deepEqual(g.sparkTrail[0], { x: g.player.x, y: g.player.y }, 'spark trail starts at the player');
  decayAll(g);
  assert.equal(g.sparkFlash, 0, 'sparkFlash decays in update()');

  g = fresh(['lash'], { pulseCd: 1 });
  g.boonCounts['sunpiercer'] = 1; // two targets (base LASH_TARGETS is 1)
  g.enemies.push(mk(g, 80, 0, 2), mk(g, 100, 30, 1));
  g.update(DT, {});
  assert.equal(g.lashFlash, LASH_FLASH_DURATION, 'lash sets lashFlash');
  assert.equal(g.lashFlashPoints.length, 2, 'lash records both target positions');
  // Finisher kills clear the wave in the firing step itself (state 'boon',
  // where flash decay correctly stops); restore play with a survivor.
  g.state = 'playing';
  g.enemies.push(mk(g, 200));
  decayAll(g);
  assert.equal(g.lashFlash, 0, 'lashFlash decays in update()');

  g = fresh(['reprisal']);
  g.enemies.push(mk(g, 60));
  g.hurtPlayer(1, g.player.x + 60, g.player.y);
  assert.equal(g.reprisalFlash, REPRISAL_FLASH_DURATION, 'reprisal sets reprisalFlash');
  decayAll(g);
  assert.equal(g.reprisalFlash, 0, 'reprisalFlash decays in update()');
});

test('Q64: the four flashes draw post-darkness outlines while active', () => {
  const makeCtx = () => {
    const arcs = []; const segments = [];
    const ctx = {
      arcs, segments,
      save() {}, restore() {}, translate() {}, scale() {}, beginPath() {},
      moveTo(x, y) { segments.push({ kind: 'moveTo', x, y }); },
      lineTo(x, y) { segments.push({ kind: 'lineTo', x, y }); },
      closePath() {}, stroke() {}, fill() {},
      fillRect() {}, strokeRect() {}, clearRect() {},
      drawImage() {}, rotate() {}, ellipse() {}, quadraticCurveTo() {},
      createRadialGradient() { return { addColorStop() {} }; },
      arc(x, y, r, start = 0, end = Math.PI * 2) { arcs.push({ x, y, r, start, end }); },
      fillText() {},
    };
    Object.defineProperty(ctx, 'globalAlpha', {
      get() { return this._globalAlpha ?? 1; }, set(v) { this._globalAlpha = v; },
    });
    return ctx;
  };
  const ctx = makeCtx();
  const canvas = { width: 0, height: 0, ctx, getContext: () => ctx };
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => makeCtx() }) };
  const renderer = new Renderer(canvas);
  const g = new Game(1); g.startGame();
  g.state = 'playing';
  const px = g.player.x, py = g.player.y;

  g.flareFlash = FLARE_FLASH_DURATION; g.flareDx = 1; g.flareDy = 0;
  ctx.arcs.length = 0; renderer.draw(g);
  assert.ok(ctx.arcs.some((a) => a.x === px && a.y === py && a.r === FLARE_RANGE && a.start < 0 && a.end > 0),
    'flare draws a cone wedge of FLARE_RANGE along the recorded aim');

  g.flareFlash = 0;
  g.sparkFlash = SPARK_FLASH_DURATION; g.sparkTrail = [{ x: px, y: py }, { x: px + 150, y: py }];
  ctx.segments.length = 0; renderer.draw(g);
  assert.ok(ctx.segments.some((s) => s.kind === 'lineTo' && s.x === px + 150 && s.y === py),
    'spark draws a polyline through the recorded trail');
  g.sparkFlash = 0;

  g.lashFlash = LASH_FLASH_DURATION; g.lashFlashPoints = [{ x: px + 80, y: py }];
  ctx.arcs.length = 0; renderer.draw(g);
  assert.ok(ctx.arcs.some((a) => a.x === px + 80 && a.y === py && a.r === 16),
    'lash draws a hit ring at each recorded target');
  g.lashFlash = 0;

  g.reprisalFlash = REPRISAL_FLASH_DURATION;
  ctx.arcs.length = 0; renderer.draw(g);
  assert.ok(ctx.arcs.some((a) => a.x === px && a.y === py && a.r === g.derivedStats().reprisalRadius),
    'reprisal draws a ring at the derived reprisalRadius');
});
