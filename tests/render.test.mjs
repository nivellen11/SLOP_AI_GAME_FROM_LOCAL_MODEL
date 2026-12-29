import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Renderer } from '../src/render.js';
import { Game } from '../src/game/game.js';

// render.js needs only canvas 2D contexts (plus document.createElement for
// the darkness offscreen), so stub both with call-recording fakes — no
// browser needed. This pins the pulse flash ring's radius, which used to
// be hardcoded to the base 130px regardless of Bright Pulse stacks.
function makeCtx() {
  const arcs = [];
  const gradient = { addColorStop() {} };
  const ctx = {
    arcs,
    save() {}, restore() {}, translate() {}, beginPath() {},
    moveTo() {}, lineTo() {}, stroke() {}, fill() {}, fillRect() {},
    strokeRect() {}, clearRect() {}, drawImage() {},
    createRadialGradient: () => gradient,
    arc(x, y, r) { arcs.push({ x, y, r }); },
  };
  return ctx;
}

function makeCanvas() {
  const ctx = makeCtx();
  return { width: 0, height: 0, ctx, getContext: () => ctx };
}

function makeRenderer() {
  const canvas = makeCanvas();
  globalThis.document = { createElement: () => makeCanvas() };
  const renderer = new Renderer(canvas);
  return { renderer, mainCtx: canvas.ctx };
}

// Arc radii drawn centred on the player: the body (14px) plus, while a
// pulse flash is active, the flash ring itself.
const playerArcRadii = (ctx, game) =>
  ctx.arcs.filter((a) => a.x === game.player.x && a.y === game.player.y).map((a) => a.r);

test('pulse flash ring uses the base pulse radius with no Bright Pulse stacks', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.pulseFlash = 0.22;
  renderer.draw(g);
  assert.ok(playerArcRadii(mainCtx, g).includes(130), 'flash ring at base 130px');
});

test('pulse flash ring grows with Bright Pulse stacks', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  for (let i = 0; i < 4; i++) g.applyBoon('bright-pulse');
  assert.equal(g.derivedStats().pulseRadius, 182, '4 stacks: 182px pulse radius');
  g.pulseFlash = 0.22;
  renderer.draw(g);
  const radii = playerArcRadii(mainCtx, g);
  assert.ok(radii.includes(182), `flash ring at stacked 182px, got ${radii}`);
  assert.ok(!radii.includes(130), 'flash ring must not stay at the base radius');
});

test('no pulse flash ring is drawn when pulseFlash has expired', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.pulseFlash = 0;
  renderer.draw(g);
  assert.deepEqual(playerArcRadii(mainCtx, g), [14], 'only the player body arc');
});
