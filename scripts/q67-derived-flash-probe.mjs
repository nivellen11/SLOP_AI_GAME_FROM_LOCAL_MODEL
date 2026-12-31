// Q67 probe: do sunfall / farfall / scour flash outlines draw at the
// derived (evolution-scaled) radius the simulation actually hits, or at
// the base constant? Recording fake canvas, same pattern as render tests.
import { Renderer } from '../src/render.js';
import { Game } from '../src/game/game.js';

function makeCtx() {
  const arcs = [];
  const ctx = {
    arcs,
    save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, stroke() {}, fill() {},
    fillRect() {}, strokeRect() {}, clearRect() {},
    drawImage() {}, ellipse() {}, quadraticCurveTo() {}, fillText() {},
    createRadialGradient() { return { addColorStop() {} }; },
    arc(x, y, r) { arcs.push({ x, y, r }); },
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

function drawnRadii(g) {
  canvas.ctx.arcs.length = 0;
  renderer.draw(g);
  return canvas.ctx.arcs.map((a) => a.r);
}

const g = new Game(1); g.startGame();
g.enemies = []; g.embers = []; g.particles = [];
g.boonCounts = { sunshower: 2, sunfarfall: 2, sunscour: 1 };
const want = g.derivedStats();
console.log(`derived: sunfallRadius=${want.sunfallRadius} (base 70), farfallRadius=${want.farfallRadius} (base 65), scourRange=${want.scourRange} (base 220)`);

g.sunfallX = 640; g.sunfallY = 300; g.sunfallFlash = 0.22;
let radii = drawnRadii(g);
console.log(`sunfall flash arcs include ${want.sunfallRadius}? ${radii.includes(want.sunfallRadius)} (flash arc: ${radii.find((r) => r === 70 || r === want.sunfallRadius)})`);
g.sunfallFlash = 0;
g.farfallX = 640; g.farfallY = 300; g.farfallFlash = 0.22;
radii = drawnRadii(g);
console.log(`farfall flash arcs include ${want.farfallRadius}? ${radii.includes(want.farfallRadius)} (flash arc: ${radii.find((r) => r === 65 || r === want.farfallRadius)})`);
g.farfallFlash = 0;
g.scourFlash = 0.22;
radii = drawnRadii(g);
console.log(`scour flash arcs include ${want.scourRange}? ${radii.includes(want.scourRange)} (flash arc: ${radii.find((r) => r === 220 || r === want.scourRange)})`);
