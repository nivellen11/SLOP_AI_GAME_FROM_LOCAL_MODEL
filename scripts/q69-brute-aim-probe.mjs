// Q69 probe: does the brute wind-up aim line end at the charge travel
// distance (speed x BRUTE_CHARGE_FACTOR x BRUTE_CHARGE_TIME), or at the
// 60px BRUTE_CHARGE_RANGE trigger distance? Recording fake canvas,
// same pattern as scripts/q68-skitter-aim-probe.mjs.
import { Renderer } from '../src/render.js';
import { Game } from '../src/game/game.js';
import { BRUTE_CHARGE_FACTOR, BRUTE_CHARGE_RANGE, BRUTE_CHARGE_TIME, ENEMY_TYPES } from '../src/game/constants.js';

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

for (const [label, speed] of [
  ['base', ENEMY_TYPES.brute.speed],
  ['spawn 0.9x', ENEMY_TYPES.brute.speed * 0.9],
  ['spawn 1.1x', ENEMY_TYPES.brute.speed * 1.1],
  ['Swift elite', ENEMY_TYPES.brute.speed * 1.35],
  ['Swift elite 1.1x', ENEMY_TYPES.brute.speed * 1.35 * 1.1],
]) {
  const winding = draw({
    type: 'brute', x: 300, y: 300, radius: 22, hp: 99, maxHp: 99, speed,
    damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
    brutePhase: 1, bruteDx: -1, bruteDy: 0,
  });
  const far = winding.map((s) => Math.hypot(s.x - 300, s.y - 300)).sort((a, b) => b - a)[0] ?? 0;
  const travel = speed * BRUTE_CHARGE_FACTOR * BRUTE_CHARGE_TIME;
  console.log(`${label} speed ${speed.toFixed(2)}: farthest lineTo ${far.toFixed(2)}px | charge travel ${travel.toFixed(2)}px | trigger range ${BRUTE_CHARGE_RANGE}px | matches travel? ${Math.abs(far - travel) < 1e-9}`);
}
