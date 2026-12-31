// Q68 probe: does the skitter wind-up aim line end at the lunge travel
// distance (speed x SKITTER_LUNGE_FACTOR x SKITTER_LUNGE_TIME), or at the
// 130px SKITTER_LUNGE_RANGE trigger distance? Recording fake canvas,
// same pattern as tests/render.test.mjs.
import { Renderer } from '../src/render.js';
import { Game } from '../src/game/game.js';
import { ENEMY_TYPES, SKITTER_LUNGE_FACTOR, SKITTER_LUNGE_RANGE, SKITTER_LUNGE_TIME } from '../src/game/constants.js';

function makeCtx() {
  const segments = [];
  const ctx = {
    segments,
    save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, moveTo() {}, lineTo(x, y) { segments.push({ x, y }); },
    closePath() {}, stroke() {}, fill() {}, fillRect() {}, strokeRect() {},
    clearRect() {}, drawImage() {}, ellipse() {}, quadraticCurveTo() {},
    fillText() {}, arc() {},
    createRadialGradient() { return { addColorStop() {} }; },
  };
  Object.defineProperty(ctx, 'globalAlpha', {
    get() { return this._globalAlpha ?? 1; },
    set(v) { this._globalAlpha = v; },
  });
  return ctx;
}
function makeCanvas() {
  const ctx = makeCtx();
  return { width: 0, height: 0, ctx, getContext: () => ctx };
}
const canvas = makeCanvas();
globalThis.document = { createElement: () => makeCanvas() };
const renderer = new Renderer(canvas);
const g = new Game(1); g.startGame();

const draw = (enemy) => {
  canvas.ctx.segments.length = 0;
  renderer.drawEnemy(canvas.ctx, enemy, g);
  return canvas.ctx.segments;
};

for (const speed of [ENEMY_TYPES.skitter.speed, ENEMY_TYPES.skitter.speed * 1.35]) {
  const winding = draw({
    type: 'skitter', x: 300, y: 300, radius: 9, hp: 99, maxHp: 99, speed,
    damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
    skitterPhase: 1, skitterDx: -1, skitterDy: 0,
  });
  const far = winding.map((s) => Math.hypot(s.x - 300, s.y - 300)).sort((a, b) => b - a)[0] ?? 0;
  const travel = speed * SKITTER_LUNGE_FACTOR * SKITTER_LUNGE_TIME;
  console.log(`speed ${speed}: farthest lineTo ${far.toFixed(2)}px | lunge travel ${travel.toFixed(2)}px | trigger range ${SKITTER_LUNGE_RANGE}px | matches travel? ${Math.abs(far - travel) < 1e-9}`);
}
