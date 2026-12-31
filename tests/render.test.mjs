import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Renderer, computeViewport } from '../src/render.js';
import { Game } from '../src/game/game.js';
import { ARENA_DECOR_TORCH_MASK_RADIUS, BRAZIER_BOWL_RADIUS, BRAZIER_COAL_RADIUS, BRAZIER_DUST_MOTE_COUNT, BRAZIER_GLOW_RADIUS, BRAZIER_LIGHT_RADIUS, BRAZIER_LIGHT_STRENGTH, BOSS_ENRAGE_WARNING_BAND, BOSS_SUMMON_RADIUS, BOSS_SUMMON_WARNING, WARDEN_ENRAGE_FRACTION, BRAZIER_SPARK_COUNT, BRAZIER_WARMTH_ALPHA, BRUTE_CHARGE_FACTOR, BRUTE_CHARGE_TIME, DARKNESS_ALPHA, DART_BURST_FACTOR, DART_BURST_TIME, DEEP_COAT_RADIUS, DUST_MOTE_COUNT, DUST_MOTE_MAX_RADIUS, ELITE_RING_OFFSET, LIGHT_HOLE_CORE_FRACTION, LIGHT_HOLE_EDGE_FRACTION, LIGHT_HOLE_MID_FRACTION, LIGHT_HOLE_MID_STRENGTH, MAX_RENDER_DPR, PARTICLE_TRAIL_TIME, PULSE_DEBRIS_COUNT, PULSE_FLASH_DURATION, REDUCED_FX_FLASH_ALPHA, SKITTER_LUNGE_FACTOR, SKITTER_LUNGE_TIME, SOLAR_HALO_RADIUS, SPITTER_RANGE } from '../src/game/constants.js';

// render.js needs only canvas 2D contexts (plus document.createElement for
// the darkness offscreen), so stub both with call-recording fakes — no
// browser needed. This pins the pulse flash ring's radius, which used to
// be hardcoded to the base 130px regardless of Bright Pulse stacks.
function makeCtx() {
  const arcs = [];
  const rotates = [];
  const fillRects = [];
  const ellipses = [];
  const quads = [];
  const segments = [];
  const order = [];
  const gradients = [];
  const images = [];
  const texts = [];
  const alphas = [];
  const ctx = {
    arcs,
    rotates,
    fillRects,
    ellipses,
    quads,
    segments,
    order,
    gradients,
    images,
    texts,
    save() { order.push('save'); },
    restore() { order.push('restore'); },
    translate(x, y) { order.push(`translate(${x},${y})`); },
    scale(x, y) { order.push(`scale(${x},${y})`); },
    beginPath() {},
    moveTo(x, y) { segments.push({ kind: 'moveTo', x, y }); },
    lineTo(x, y) { segments.push({ kind: 'lineTo', x, y }); },
    closePath() {}, stroke() {}, fill() {},
    fillRect(x, y, w, h) { fillRects.push({ x, y, w, h }); },
    strokeRect() {}, clearRect() {},
    drawImage(...args) { order.push('drawImage'); images.push(args); },
    rotate(a) { rotates.push(a); },
    ellipse(x, y, rx, ry) { ellipses.push({ x, y, rx, ry }); },
    quadraticCurveTo(cx, cy, x, y) { quads.push({ cx, cy, x, y }); },
    createRadialGradient(x0, y0, r0, x1, y1, r1) {
      const gradient = {
        x0, y0, r0, x1, y1, r1, stops: [],
        addColorStop(offset, color) { this.stops.push([offset, color]); },
      };
      gradients.push(gradient);
      return gradient;
    },
    arc(x, y, r, start = 0, end = Math.PI * 2) { arcs.push({ x, y, r, start, end }); order.push(`arc:${r}`); },
    fillText(text, x, y) { texts.push({ text, x, y }); },
  };
  // Record every globalAlpha assignment (Q26 reduced-FX cap).
  Object.defineProperty(ctx, 'globalAlpha', {
    get() { return this._globalAlpha ?? 1; },
    set(v) { this._globalAlpha = v; alphas.push(v); },
  });
  ctx.alphas = alphas;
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

test('floor is prerendered once and drawn as a single drawImage before entities', () => {
  // The old drawFloor stroked a uniform 48px grid every frame; the floor
  // is now baked once (varied tiles, cracks, moss, runes, scorch marks,
  // medallion, vignette) so draw() costs one drawImage. Pin the bake and
  // its position: inside the viewport transform, before the player body
  // arc. The viewport transform (translate/scale) now sits between the
  // outer save() and the floor draw.
  const { renderer, mainCtx } = makeRenderer();
  assert.equal(renderer.floor.width, 960, 'floor baked at arena width');
  assert.equal(renderer.floor.height, 600, 'floor baked at arena height');
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.draw(g);
  assert.equal(mainCtx.order[0], 'save', 'draw opens with a save');
  const scaleIdx = mainCtx.order.indexOf('scale(1,1)');
  const floorIdx = mainCtx.order.indexOf('drawImage');
  const bodyIdx = mainCtx.order.indexOf('arc:14');
  assert.ok(scaleIdx >= 0 && floorIdx > scaleIdx, `floor drawn inside the viewport transform, got ${mainCtx.order.slice(0, 6)}`);
  assert.ok(bodyIdx > floorIdx, 'floor drawImage comes before the player body arc');
  assert.equal(mainCtx.order.filter((c) => c === 'drawImage').length, 2,
    'only floor and darkness drawImages per frame');
});

// L-007: full-window letterboxing. computeViewport is a pure fit; the
// renderer must apply it on draw and honour MAX_RENDER_DPR on resize.
test('computeViewport letterboxes the arena without distortion', () => {
  assert.deepEqual(computeViewport(960, 600), { width: 960, height: 600, scale: 1, offsetX: 0, offsetY: 0 },
    'identity at the arena size');
  assert.deepEqual(computeViewport(1920, 600), { width: 1920, height: 600, scale: 1, offsetX: 480, offsetY: 0 },
    'wide canvas: height limits, slack centred horizontally');
  assert.deepEqual(computeViewport(960, 1200), { width: 960, height: 1200, scale: 1, offsetX: 0, offsetY: 300 },
    'tall canvas: width limits, slack centred vertically');
  assert.deepEqual(computeViewport(1920, 1200), { width: 1920, height: 1200, scale: 2, offsetX: 0, offsetY: 0 },
    'exact 8:5 double size scales uniformly');
  assert.deepEqual(computeViewport(0, -10), { width: 960, height: 600, scale: 1, offsetX: 0, offsetY: 0 },
    'non-positive sizes fall back to the arena');
});

test('Renderer.resize sizes the backing store and caps DPR', () => {
  const { renderer } = makeRenderer();
  renderer.resize(1200, 600, 2);
  assert.equal(renderer.canvas.width, 2400, 'backing store is CSS size x DPR');
  assert.equal(renderer.canvas.height, 1200);
  assert.deepEqual(renderer.viewport, { width: 2400, height: 1200, scale: 2, offsetX: 240, offsetY: 0 },
    'viewport letterboxes the device-pixel store');
  renderer.resize(960, 600, 3);
  assert.equal(renderer.canvas.width, 960 * MAX_RENDER_DPR, 'DPR above MAX_RENDER_DPR is capped');
  assert.equal(renderer.viewport.scale, MAX_RENDER_DPR);
  renderer.resize(0, 0);
  assert.deepEqual(renderer.viewport, { width: 960, height: 600, scale: 1, offsetX: 0, offsetY: 0 },
    'non-positive CSS size falls back to the arena');
});

test('draw applies the resized viewport transform before world drawing', () => {
  const { renderer, mainCtx } = makeRenderer();
  renderer.resize(1920, 600, 1); // wide: scale 1, offsetX 480
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.draw(g);
  const translateIdx = mainCtx.order.indexOf('translate(480,0)');
  const floorIdx = mainCtx.order.indexOf('drawImage');
  assert.ok(translateIdx >= 0 && floorIdx > translateIdx,
    `world drawn under the viewport translate, got ${mainCtx.order.slice(0, 6)}`);
});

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

test('pulse flash ring is drawn after the darkness overlay, not dimmed by it', () => {
  // The flash is the player's only visual of how far a pulse reached
  // (iteration 15 pinned its radius), but it was drawn before
  // drawDarkness(): at low charge the lantern hole (90px at 0 charge)
  // is smaller than the pulse radius (130px+), so the outer ring sat
  // under the 88%-opaque darkness and was nearly invisible exactly
  // when the player needed to see where the pulse reached. The flash
  // must be drawn after the darkness drawImage (still inside the shake
  // transform, before restore).
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.pulseFlash = 0.22;
  renderer.draw(g);
  const order = mainCtx.order;
  const drawImageIdx = order.indexOf('drawImage');
  const flashIdx = order.lastIndexOf('arc:130');
  assert.ok(drawImageIdx >= 0, `darkness drawn, got order ${order}`);
  assert.ok(flashIdx > drawImageIdx,
    `flash ring after darkness (flash ${flashIdx} vs drawImage ${drawImageIdx}), got ${order}`);
  assert.ok(flashIdx < order.lastIndexOf('restore'),
    'flash still drawn inside the shake transform, before restore');
  // Control: no flash at all when pulseFlash has expired.
  mainCtx.order.length = 0;
  g.pulseFlash = 0;
  renderer.draw(g);
  assert.ok(!mainCtx.order.includes('arc:130'),
    `expired pulse draws no flash ring, got order ${mainCtx.order}`);
});

test('lance flash beams east from the player at LANCE_RANGE only while playing', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.player.lastDx = 1; g.player.lastDy = 0; g.lanceFlash = 0.18;
  renderer.draw(g);
  assert.ok(mainCtx.segments.some((s) => s.kind === 'lineTo' && s.x === 740 && s.y === 300),
    `beam endpoint at player + 260px east, got ${JSON.stringify(mainCtx.segments.filter((s) => s.kind === 'lineTo'))}`);
  mainCtx.segments.length = 0;
  g.state = 'boon'; // lanceFlash decays only in update(), so it must not draw frozen
  renderer.draw(g);
  assert.ok(!mainCtx.segments.some((s) => s.kind === 'lineTo' && s.x === 740 && s.y === 300),
    'no frozen beam outside playing');
});

test('sunfall flash rings the blast centre at SUNFALL_RADIUS only while playing', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.sunfallX = 640; g.sunfallY = 300; g.sunfallFlash = 0.22;
  renderer.draw(g);
  assert.ok(mainCtx.arcs.some((a) => a.x === 640 && a.y === 300 && a.r === 70),
    `splash ring at the blast centre, got ${JSON.stringify(mainCtx.arcs.filter((a) => a.r === 70))}`);
  mainCtx.arcs.length = 0;
  g.state = 'boon'; // sunfallFlash decays only in update(), so it must not draw frozen
  renderer.draw(g);
  assert.ok(!mainCtx.arcs.some((a) => a.x === 640 && a.y === 300 && a.r === 70),
    'no frozen splash ring outside playing');
});

test('sunfall / farfall / scour flashes draw at derived, not base, radii', () => {
  // Q67: the simulation hits at derivedStats().sunfallRadius /
  // farfallRadius / scourRange (Sunshower / Sunfarfall / Sunscour widen
  // them), so the flash outline must use the same values — drawing the
  // base 70/65/220 understated every stacked hit.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.boonCounts = { sunshower: 2, sunfarfall: 2, sunscour: 1 };
  const stats = g.derivedStats();
  assert.equal(stats.sunfallRadius, 100);
  assert.equal(stats.farfallRadius, 95);
  assert.equal(stats.scourRange, 240);
  g.sunfallX = 640; g.sunfallY = 300; g.sunfallFlash = 0.22;
  renderer.draw(g);
  assert.ok(mainCtx.arcs.some((a) => a.x === 640 && a.y === 300 && a.r === stats.sunfallRadius),
    `sunfall ring at derived ${stats.sunfallRadius}, got ${JSON.stringify(mainCtx.arcs.filter((a) => a.x === 640))}`);
  assert.ok(!mainCtx.arcs.some((a) => a.x === 640 && a.y === 300 && a.r === 70), 'no base-radius sunfall ring');
  g.sunfallFlash = 0; mainCtx.arcs.length = 0;
  g.farfallX = 640; g.farfallY = 300; g.farfallFlash = 0.22;
  renderer.draw(g);
  assert.ok(mainCtx.arcs.some((a) => a.x === 640 && a.y === 300 && a.r === stats.farfallRadius),
    `farfall ring at derived ${stats.farfallRadius}, got ${JSON.stringify(mainCtx.arcs.filter((a) => a.x === 640))}`);
  assert.ok(!mainCtx.arcs.some((a) => a.x === 640 && a.y === 300 && a.r === 65), 'no base-radius farfall ring');
  g.farfallFlash = 0; mainCtx.arcs.length = 0;
  g.scourFlash = 0.22;
  renderer.draw(g);
  assert.ok(mainCtx.arcs.some((a) => a.x === g.player.x && a.y === g.player.y && a.r === stats.scourRange),
    `scour ring at derived ${stats.scourRange}`);
  assert.ok(!mainCtx.arcs.some((a) => a.x === g.player.x && a.y === g.player.y && a.r === 220), 'no base-radius scour ring');
});

test('no pulse flash ring is drawn when pulseFlash has expired', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.pulseFlash = 0;
  renderer.draw(g);
  assert.deepEqual(playerArcRadii(mainCtx, g), [14], 'only the player body arc');
});

const makeDart = (dartPhase, dartDx, dartDy) => ({
  type: 'dart', x: 300, y: 300, radius: 11, hp: 99, maxHp: 99, speed: 0,
  damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
  dartPhase, dartTimer: 0.1, dartDx, dartDy,
});

test('dart faces its locked burst direction, not the player, during a burst', () => {
  // Regression pin: the diamond (and eyes) used to rotate toward the
  // player in every phase, so during a burst — which travels along the
  // locked dartDx/dartDy set at wind-up expiry — the shape pointed the
  // wrong way exactly when the player needs to read its path.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = [makeDart(2, -1, 0)]; // bursting west; player is east (480, 300)
  renderer.draw(g);
  assert.ok(mainCtx.rotates.includes(Math.PI) || mainCtx.rotates.includes(-Math.PI),
    `burst diamond points west (locked), got rotates ${mainCtx.rotates}`);
  const eyes = mainCtx.arcs.filter((a) => a.r === 2.5);
  assert.equal(eyes.length, 2, 'two eye arcs drawn');
  assert.ok(eyes.every((a) => a.x < 300), `eyes face the burst direction west, got ${JSON.stringify(eyes)}`);
});

test('lantern is drawn on the dash side while dashing west', () => {
  // Regression pin: facing only changed on the walk branch, so the
  // lantern (drawn at p.x + facing * 18) stayed east during a west dash.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.update(1 / 60, { dx: -1, dash: true }); // dash west
  renderer.draw(g);
  const lantern = mainCtx.arcs.find((a) => a.r === 7);
  assert.ok(lantern, 'lantern arc drawn');
  assert.equal(lantern.x, g.player.x - 18, `lantern west of player, got x=${lantern.x} vs player x=${g.player.x}`);
  assert.equal(lantern.y, g.player.y - 10);
});

test('lantern stays on-canvas at the arena edges', () => {
  // The lantern is drawn at p.x + facing * 18, p.y - 10 with radius 7, so
  // a player at the west edge facing west put its centre at x = -4 (over
  // half the lantern off-canvas) and at the top edge its top clipped 3px.
  // The lantern is the facing indicator, so it must stay fully visible;
  // clamping the centre to the lantern radius keeps it on the facing side
  // (7 < 14, 953 > 946) without changing mid-arena placement.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  const lanternAt = (x, y, facing) => {
    g.player.x = x; g.player.y = y; g.player.facing = facing;
    mainCtx.arcs.length = 0;
    renderer.draw(g);
    const lantern = mainCtx.arcs.find((a) => a.r === 7);
    assert.ok(lantern, `lantern arc drawn at (${x}, ${y})`);
    return { x: lantern.x, y: lantern.y, r: lantern.r };
  };
  assert.deepEqual(lanternAt(14, 300, -1), { x: 7, y: 290, r: 7 },
    'west edge facing west: lantern clamped inside, still west of the player');
  assert.deepEqual(lanternAt(960 - 14, 300, 1), { x: 953, y: 290, r: 7 },
    'east edge facing east: lantern clamped inside, still east of the player');
  assert.deepEqual(lanternAt(480, 14, 1), { x: 498, y: 7, r: 7 },
    'top edge: lantern clamped below the top, still on the facing side');
  assert.deepEqual(lanternAt(480, 300, 1), { x: 498, y: 290, r: 7 },
    'mid-arena lantern placement unchanged');
});

test('bloom draws a blast-radius ring at the player blast radius', () => {
  // A bloom's explosion hurts the player within 72px (strict <) — before
  // this, only its petals marked it as explosive, so killing one next
  // to yourself was a surprise hit. The ring at BLOOM_BLAST_PLAYER_RADIUS
  // makes the blast a visible decision, like the dart wind-up ring.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  const bloom = { type: 'bloom', x: 300, y: 300, radius: 14, hp: 4, maxHp: 4, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [bloom]; g.embers = []; g.particles = [];
  renderer.draw(g);
  assert.ok(mainCtx.arcs.some((a) => a.x === 300 && a.y === 300 && a.r === 72),
    `bloom blast ring at 72px, got arcs ${JSON.stringify(mainCtx.arcs)}`);
  // Control: a shade has no such ring.
  const shade = { type: 'shade', x: 300, y: 300, radius: 13, hp: 3, maxHp: 3, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [shade];
  mainCtx.arcs.length = 0;
  renderer.draw(g);
  assert.ok(!mainCtx.arcs.some((a) => a.r === 72), 'shade draws no blast ring');
});

test('Q24: pending explosion draws pulsing rings at both blast radii plus a shrinking core', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.pendingExplosions = [{ x: 300, y: 300, charmTimer: 0, timer: 0.25, depth: 1 }];
  renderer.draw(g);
  assert.ok(mainCtx.arcs.some((a) => a.x === 300 && a.y === 300 && a.r === 72),
    `pending ring at player radius 72, got arcs ${JSON.stringify(mainCtx.arcs)}`);
  assert.ok(mainCtx.arcs.some((a) => a.x === 300 && a.y === 300 && a.r === 80),
    'pending ring at enemy radius 80');
  assert.ok(mainCtx.arcs.some((a) => a.x === 300 && a.y === 300 && a.r === 41),
    'shrinking core at half fuse (10 + 0.5 * 62)');
  g.pendingExplosions = [];
  mainCtx.arcs.length = 0;
  renderer.draw(g);
  assert.ok(!mainCtx.arcs.some((a) => a.r === 72), 'no pending ring once the fuse has fired');
});

test('braziers draw a refuel ring at BRAZIER_RADIUS + PLAYER_RADIUS', () => {
  // Refuel is dist < BRAZIER_RADIUS + PLAYER_RADIUS (72 + 14 = 86, strict),
  // but the only visuals were a 16px flame and a 125px darkness glow: a
  // player standing in the glow but outside 86px refuelled nothing. The
  // ring at the real boundary makes the zone readable, like the bloom
  // blast ring; its edge (exactly 86px) is safe, matching the strict <.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.draw(g);
  const ringRadii = mainCtx.arcs.filter((a) => a.r === 86).map((a) => `${a.x},${a.y}`);
  assert.deepEqual(ringRadii.sort(),
    ['110,110', '110,490', '850,110', '850,490'].sort(),
    `one 86px refuel ring per brazier, got ${JSON.stringify(mainCtx.arcs)}`);
  // Control: an enemy at 300,300 draws no such ring around itself.
  const shade = { type: 'shade', x: 300, y: 300, radius: 13, hp: 3, maxHp: 3, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  g.enemies = [shade];
  mainCtx.arcs.length = 0;
  renderer.draw(g);
  assert.ok(!mainCtx.arcs.some((a) => a.x === 300 && a.y === 300 && a.r === 86), 'shade draws no refuel ring');
});

test('low charge guides to the nearest brazier; full charge or inside a ring shows no guide', () => {
  // Q37: charge crosses the 25% low line ~10-15 s in (before the first
  // boon) with the nearest brazier 416px away and no directional cue.
  // Below the line, outside every refuel ring, the guide highlights the
  // nearest brazier and points an arrow at the lantern toward it.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.player.charge = 20; // below BRAZIER_GUIDE_FRACTION * LANTERN_MAX
  renderer.draw(g);
  const rings86 = mainCtx.arcs.filter((a) => a.r === 86);
  assert.equal(rings86.filter((a) => a.x === 110 && a.y === 110).length, 2,
    `nearest (tied-first) brazier gets the guide ring, got ${JSON.stringify(rings86)}`);
  assert.ok(mainCtx.rotates.some((r) => Math.abs(r - Math.atan2(-190, -370)) < 1e-9),
    `arrow rotates toward the nearest brazier, got ${JSON.stringify(mainCtx.rotates)}`);
  mainCtx.arcs.length = 0; mainCtx.rotates.length = 0;
  g.player.charge = 100;
  renderer.draw(g);
  assert.equal(mainCtx.arcs.filter((a) => a.r === 86).length, 4, 'full charge: no guide ring');
  assert.ok(!mainCtx.rotates.some((r) => Math.abs(r - Math.atan2(-190, -370)) < 1e-9), 'full charge: no guide arrow');
  g.player.charge = 20;
  g.player.x = 110; g.player.y = 110; // inside the refuel ring: already refuelling
  mainCtx.arcs.length = 0; mainCtx.rotates.length = 0;
  renderer.draw(g);
  assert.equal(mainCtx.arcs.filter((a) => a.r === 86).length, 4, 'inside a ring: no guide ring');
});

test('braziers draw as stone bowls: tripod legs, coal bed, glow pool, two flame tongues', () => {
  // Braziers used to be a single 16px disc plus a glowing circle, so the
  // four refuel points read as dots. The dressing must show a bowl
  // (outer + coal arcs), three legs and a ground shadow per brazier, a
  // flickering glow pool, and two teardrop flame tongues (two quadratic
  // curves each) — while the 86px refuel ring stays untouched.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.draw(g);
  const centres = ['110,110', '110,490', '850,110', '850,490'];
  for (const key of centres) {
    const [x, y] = key.split(',').map(Number);
    const at = mainCtx.arcs.filter((a) => a.x === x && a.y === y);
    assert.ok(at.some((a) => a.r === BRAZIER_BOWL_RADIUS), `bowl arc at ${key}`);
    assert.ok(at.some((a) => a.r === BRAZIER_COAL_RADIUS), `coal-bed arc at ${key}`);
    assert.ok(at.some((a) => a.r > BRAZIER_GLOW_RADIUS * 0.8 && a.r < BRAZIER_GLOW_RADIUS * 1.2),
      `glow-pool arc at ${key}, got ${JSON.stringify(at)}`);
  }
  // Player shadow/cloak ellipses also exist now; count only the
  // brazier ground shadows (centred on a brazier, ry 9).
  assert.equal(mainCtx.ellipses.filter((e) => e.ry === 9).length, 4,
    'one ground shadow per brazier');
  assert.ok(mainCtx.arcs.filter((a) => a.r === 5).length >= 12,
    'three tripod legs per brazier');
  assert.equal(mainCtx.quads.length, 16,
    'two flame tongues (two quadratic curves each) per brazier');
  // Tongue tips (the end of each tongue's first curve) rise well above
  // the bowl, not a flat disc centred on it.
  const tips = mainCtx.quads.filter((_, i) => i % 2 === 0);
  assert.ok(tips.every((t) => t.y < (t.y < 300 ? 110 : 490) - 12),
    `flame tips rise above the bowl, got ${JSON.stringify(tips)}`);
});

test('brazier flames flicker with the animation clock, not with draw count', () => {
  // Flame height/sway are functions of renderer.time (real frame dt), so
  // advancing time must move the tongue tips; redrawing at the same time
  // must not. A fixed per-draw flicker would run at display refresh rate.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  const tipsAt = (t) => {
    renderer.time = t;
    mainCtx.quads.length = 0;
    renderer.draw(g, 0, 0); // dt 0: clock stays exactly at t
    return mainCtx.quads.filter((_, i) => i % 2 === 0).map((q) => [q.x, q.y]);
  };
  const atZero = tipsAt(0);
  assert.deepEqual(tipsAt(0), atZero, 'same time draws the same flame tips');
  const later = tipsAt(0.5);
  assert.notDeepEqual(later, atZero, 'flame tips move as the clock advances');
  assert.ok(later.some(([x, y], i) => Math.abs(y - atZero[i][1]) > 0.01 || Math.abs(x - atZero[i][0]) > 0.01),
    'at least one flame tip changed height or sway');
});

test('boss draws a summon-warning ring only in the last BOSS_SUMMON_WARNING seconds', () => {
  // Boss summons are danger with no telegraph of their own: a pair
  // appeared on the 60px ring with only spawnGrace as notice. The ring
  // around a boss whose summonTimer is inside the warning window makes
  // the incoming summon readable, like the dart wind-up ring.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  const makeBoss = (summonTimer) => ({
    type: 'warden', x: 300, y: 300, radius: 30, hp: 60, maxHp: 60,
    speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
    summonTimer,
  });
  // The warning ring must sit at the spawn locus (BOSS_SUMMON_RADIUS),
  // not at the boss's body edge: a player standing just outside the
  // body ring was still inside the ring summons materialize on.
  const warningArcs = () => mainCtx.arcs.filter(
    (a) => a.x === 300 && a.y === 300 && a.r >= BOSS_SUMMON_RADIUS - 3 && a.r <= BOSS_SUMMON_RADIUS + 3,
  );
  g.enemies = [makeBoss(BOSS_SUMMON_WARNING)];
  renderer.draw(g);
  assert.ok(warningArcs().length >= 1,
    `warning ring at the warning boundary, got arcs ${JSON.stringify(mainCtx.arcs)}`);
  g.enemies = [makeBoss(BOSS_SUMMON_WARNING / 2)];
  mainCtx.arcs.length = 0;
  renderer.draw(g);
  assert.ok(warningArcs().length >= 1, 'warning ring inside the window');
  g.enemies = [makeBoss(3)];
  mainCtx.arcs.length = 0;
  renderer.draw(g);
  assert.deepEqual(warningArcs(), [], 'no warning ring outside the window');
  // Control: a non-boss with a low timer draws no warning ring.
  g.enemies = [{
    type: 'shade', x: 300, y: 300, radius: 13, hp: 3, maxHp: 3,
    speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
    summonTimer: 0.1,
  }];
  mainCtx.arcs.length = 0;
  renderer.draw(g);
  assert.ok(!mainCtx.arcs.some((a) => a.x === 300 && a.y === 300 && a.r > 13 && a.r <= 22),
    'non-boss draws no summon-warning ring');
});

test('boss draws an amber pre-enrage ring only in the HP band above the enrage fraction', () => {
  // Enrage changed speed and summon interval instantly with only a red
  // ring afterwards; the amber ring warns while HP is within
  // BOSS_ENRAGE_WARNING_BAND above the threshold, so the surge is
  // readable before it happens.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  const makeBoss = (hp, enraged = false) => ({
    type: 'warden', x: 300, y: 300, radius: 30, hp, maxHp: 60,
    speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
    summonTimer: 9, enraged,
  });
  // Amber ring sits at radius + 8 (36..40 with the pulse), outside the
  // enraged red ring's radius + 4, so the two are distinguishable.
  const bandArcs = () => mainCtx.arcs.filter(
    (a) => a.x === 300 && a.y === 300 && a.r >= 36 && a.r <= 40,
  );
  g.enemies = [makeBoss(60 * (WARDEN_ENRAGE_FRACTION + BOSS_ENRAGE_WARNING_BAND))];
  renderer.draw(g);
  assert.ok(bandArcs().length >= 1, 'amber ring at the top of the warning band');
  g.enemies = [makeBoss(60 * (WARDEN_ENRAGE_FRACTION + BOSS_ENRAGE_WARNING_BAND / 2))];
  mainCtx.arcs.length = 0;
  renderer.draw(g);
  assert.ok(bandArcs().length >= 1, 'amber ring inside the warning band');
  g.enemies = [makeBoss(60 * (WARDEN_ENRAGE_FRACTION + BOSS_ENRAGE_WARNING_BAND + 0.05))];
  mainCtx.arcs.length = 0;
  renderer.draw(g);
  assert.deepEqual(bandArcs(), [], 'no amber ring above the warning band');
  g.enemies = [makeBoss(60 * WARDEN_ENRAGE_FRACTION, true)];
  mainCtx.arcs.length = 0;
  renderer.draw(g);
  assert.deepEqual(bandArcs(), [], 'enraged boss draws the red ring only, no amber pre-warning');
});

test('elite draws a gold ring just outside its body; non-elite draws none', () => {
  // Elites carry triple HP and a multiplied score, so they must read as
  // different before contact — the pulsing ring at radius + ELITE_RING_OFFSET
  // (time 0 here, so the pulse term is exactly 0).
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  renderer.time = 0;
  const ringArcs = () => mainCtx.arcs.filter(
    (a) => a.x === 300 && a.y === 300 && a.r === 13 + ELITE_RING_OFFSET);
  renderer.drawEnemy(mainCtx, makeEnemy('shade', { elite: true }), g);
  assert.equal(ringArcs().length, 1, 'elite draws one gold ring at radius + ELITE_RING_OFFSET');
  mainCtx.arcs.length = 0;
  renderer.drawEnemy(mainCtx, makeEnemy('shade', { elite: false }), g);
  assert.deepEqual(ringArcs(), [], 'non-elite draws no gold ring');
  renderer.drawEnemy(mainCtx, makeEnemy('shade'), g); // elite undefined, as hand-built enemies
  assert.deepEqual(ringArcs(), [], 'enemy without an elite flag draws no gold ring');
});

test('elite with an affix draws a letter badge above the ring; plain elites do not', () => {
  // L-027: the affix must read before contact, not just in the simulation.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  renderer.time = 0;
  renderer.drawEnemy(mainCtx, makeEnemy('shade', { elite: true, affix: 'vampiric' }), g);
  assert.deepEqual(mainCtx.texts, [{ text: 'V', x: 300, y: 300 - 13 - ELITE_RING_OFFSET - 12 + 0.5 }],
    'vampiric elite draws its V badge above the ring');
  assert.ok(mainCtx.arcs.some((a) => a.x === 300 && a.y === 300 - 13 - ELITE_RING_OFFSET - 12 && a.r === 7),
    'badge disc drawn at the badge position');
  mainCtx.texts.length = 0;
  renderer.drawEnemy(mainCtx, makeEnemy('shade', { elite: true }), g);
  assert.deepEqual(mainCtx.texts, [], 'elite without an affix draws no badge');
});

test('animation clock advances by real frame dt, defaulting to 1/60', () => {
  // Regression pin: draw() advanced this.time by a fixed 1/60 per call,
  // so on a 120 Hz display flicker, telegraph pulses and the invuln
  // blink ran twice as fast as at 60 Hz. The clock must follow the
  // caller's frame dt (main.js passes its capped dt).
  const { renderer } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.time = 0;
  renderer.draw(g, 0, 0.5);
  assert.equal(renderer.time, 0.5, 'one 0.5s frame advances the clock by 0.5s');
  renderer.draw(g, 0, 0.25);
  assert.equal(renderer.time, 0.75, 'clock accumulates real frame times');
  renderer.draw(g);
  assert.ok(Math.abs(renderer.time - (0.75 + 1 / 60)) < 1e-12, 'omitted dt defaults to 1/60');
  renderer.draw(g, 0, -1);
  assert.ok(Math.abs(renderer.time - (0.75 + 2 / 60)) < 1e-12, 'invalid dt falls back to 1/60');
});

test('dart wind-up ring radius follows accumulated real time, not draw count', () => {
  // The wind-up ring is radius + 5 + 2*sin(time * 12); a single draw
  // with dt = pi/24 must peak it at radius + 7, while a default draw
  // (time 1/60) must give the smaller radius for sin(0.2) - the ring
  // tracks elapsed seconds, not how many frames happened to run.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = [makeDart(1, 1, 0)]; g.embers = []; g.particles = [];
  const ringRadius = () => {
    const arc = mainCtx.arcs.find((a) => a.x === 300 && a.y === 300 && a.r > 11 && a.r <= 18);
    assert.ok(arc, `wind-up ring drawn, got arcs ${JSON.stringify(mainCtx.arcs)}`);
    return arc.r;
  };
  renderer.time = 0;
  renderer.draw(g, 0, Math.PI / 24); // time*12 = pi/2 -> sin = 1
  assert.ok(Math.abs(ringRadius() - 18) < 1e-9, 'ring peaks at radius + 7 when time*12 reaches pi/2');
  renderer.time = 0;
  mainCtx.arcs.length = 0;
  renderer.draw(g); // default dt: time = 1/60
  assert.ok(Math.abs(ringRadius() - (16 + 2 * Math.sin(0.2))) < 1e-9, 'default draw uses 1/60 of elapsed time');
});

test('enemy eyes sit side by side, perpendicular to the facing direction', () => {
  // Regression pin: the eye offset was always +-3 on x, so a west/east-facing
  // enemy got one eye ahead and one behind along the facing axis (a shade
  // at 580 facing west drew eyes at x 571.15 and 577.15, both y=300)
  // instead of a pair side by side in front of the body, as a north/south
  // enemy already had. Both eyes must stay in front (forward offset), but
  // their separation must be perpendicular to the facing vector.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.embers = []; g.particles = [];
  const shade = (x, y) => ({
    type: 'shade', x, y, radius: 13, hp: 3, maxHp: 3, speed: 0,
    damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
  });
  // Due east of the player (480, 300): faces west.
  g.enemies = [shade(580, 300)];
  renderer.draw(g);
  let eyes = mainCtx.arcs.filter((a) => a.r === 2.5);
  assert.equal(eyes.length, 2, 'two eye arcs drawn');
  assert.equal(eyes[0].x, eyes[1].x, 'west-facing eyes share an x');
  assert.ok(Math.abs(eyes[0].x - (580 - 13 * 0.45)) < 1e-9, 'eyes sit in front (west of the body)');
  assert.deepEqual(eyes.map((a) => a.y).sort((a, b) => a - b), [297, 303],
    'west-facing eyes are separated vertically, perpendicular to facing');
  // Control: due north, facing south — already side by side, unchanged.
  mainCtx.arcs.length = 0;
  g.enemies = [shade(480, 200)];
  renderer.draw(g);
  eyes = mainCtx.arcs.filter((a) => a.r === 2.5);
  assert.equal(eyes.length, 2, 'two eye arcs drawn');
  assert.equal(eyes[0].y, eyes[1].y, 'south-facing eyes share a y');
  assert.deepEqual(eyes.map((a) => a.x).sort((a, b) => a - b), [477, 483],
    'south-facing eyes remain separated horizontally');
});

test('enemy exactly on the player still draws two side-by-side eyes', () => {
  // Same zero-vector hole as the simulation fixes (iterations 65/69/72):
  // with the enemy at the player's exact position the facing vector is
  // (0, 0), so `hypot || 1` made both eye offsets zero and the two eyes
  // collapsed onto the body centre. Fall back to facing east (the
  // deterministic fallback the sim uses), so the eyes stay distinct.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.embers = []; g.particles = [];
  g.enemies = [{
    type: 'shade', x: g.player.x, y: g.player.y, radius: 13, hp: 3, maxHp: 3,
    speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
  }];
  renderer.draw(g);
  const eyes = mainCtx.arcs.filter((a) => a.r === 2.5);
  assert.equal(eyes.length, 2, 'two eye arcs drawn');
  assert.ok(Math.abs(eyes[0].x - (g.player.x + 13 * 0.45)) < 1e-9,
    `coincident eyes face east, in front of the body (got ${JSON.stringify(eyes)})`);
  assert.deepEqual(eyes.map((a) => a.y).sort((a, b) => a - b),
    [g.player.y - 3, g.player.y + 3],
    'coincident eyes are separated perpendicular to the fallback facing');
});

test('dart still faces the player during wind-up, before the burst locks', () => {
  // During wind-up the dart crawls toward the player and the lock is not
  // set yet (a stale dartDx from a previous burst must be ignored).
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = [makeDart(1, -1, 0)]; // winding up; player east, stale lock west
  renderer.draw(g);
  assert.ok(mainCtx.rotates.includes(0), `wind-up diamond points at the player (east), got rotates ${mainCtx.rotates}`);
  const eyes = mainCtx.arcs.filter((a) => a.r === 2.5);
  assert.ok(eyes.every((a) => a.x > 300), `wind-up eyes face the player east, got ${JSON.stringify(eyes)}`);
});

test('darkness overlay is drawn inside the shake transform', () => {
  // Regression pin: drawDarkness() ran after ctx.restore(), so the light
  // holes (punched at the player's unshaken position) stayed fixed while
  // the player and enemies jittered under the shake translate — the
  // lantern hole visibly lagged the player on every hurt/explode hit.
  // The darkness drawImage must come after the translate and before the
  // matching restore.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.draw(g, 10, 1 / 60);
  const order = mainCtx.order;
  // The viewport translate(0,0) always opens the draw (L-007); the shake
  // translate is the second one, and the darkness (last drawImage) must
  // come after it, before the matching restore.
  const translates = order.filter((c) => c.startsWith('translate('));
  const drawImageIdx = order.lastIndexOf('drawImage');
  const restoreIdx = order.lastIndexOf('restore');
  assert.ok(translates.length >= 2, `shake translate recorded after the viewport one, got ${translates}`);
  assert.ok(drawImageIdx > order.lastIndexOf('translate('),
    `darkness drawn after the shake translate, got ${order}`);
  assert.ok(drawImageIdx < restoreIdx, `darkness drawn before restore, got ${order}`);
  // Control: with no shake there is only the viewport translate(0,0).
  mainCtx.order.length = 0;
  renderer.draw(g, 0, 1 / 60);
  assert.deepEqual(
    mainCtx.order.filter((c) => c.startsWith('translate(')), ['translate(0,0)'],
    'no shake translate when shake is 0, only the viewport one',
  );
});

test('pulse flash is not drawn outside playing: it would freeze behind the boon overlay', () => {
  // pulseFlash decays only in Game.update(), which runs only while
  // 'playing'. A pulse killing the last enemy sets the flash and enters
  // 'boon' in the same step, so without a state gate the ring would be
  // drawn frozen behind the boon overlay until the next wave starts.
  // The gate must not hide a live flash while playing.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.pulseFlash = 0.22;
  g.state = 'boon';
  renderer.draw(g);
  assert.deepEqual(playerArcRadii(mainCtx, g), [14],
    'no flash ring in boon state, only the player body arc');
  mainCtx.arcs.length = 0;
  g.state = 'paused';
  renderer.draw(g);
  assert.deepEqual(playerArcRadii(mainCtx, g), [14],
    'no flash ring while paused either');
  mainCtx.arcs.length = 0;
  g.state = 'playing';
  renderer.draw(g);
  assert.ok(playerArcRadii(mainCtx, g).includes(130),
    'flash ring still drawn while playing');
});

test('health bar stays on-canvas at the top edge, below instead of above', () => {
  // Enemies clamp to y >= radius, so the above-body bar (y - radius - 8)
  // landed at y = -8 for a damaged enemy at the top edge: entirely
  // off-canvas, no HP feedback at all. The bar must move below the body
  // there, stay above mid-arena, and stay above at the bottom edge.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.embers = []; g.particles = [];
  const shade = (y) => ({
    type: 'shade', x: 480, y, radius: 13, hp: 1, maxHp: 3,
    speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
  });
  // Both bar rects (background 26 wide, foreground hp/maxHp of that)
  // share x and height; the floor fillRect is the only other one.
  const barYs = () => mainCtx.fillRects
    .filter((r) => r.x === 467 && r.h === 4)
    .map((r) => r.y);
  g.enemies = [shade(13)]; // top edge: y === radius
  renderer.draw(g);
  assert.deepEqual(barYs(), [30, 30], 'top-edge bar drawn below the body (13 + 13 + 4)');
  mainCtx.fillRects.length = 0;
  g.enemies = [shade(300)];
  renderer.draw(g);
  assert.deepEqual(barYs(), [279, 279], 'mid-arena bar stays above the body');
  mainCtx.fillRects.length = 0;
  g.enemies = [shade(600 - 13)]; // bottom edge: y === ARENA_H - radius
  renderer.draw(g);
  assert.deepEqual(barYs(), [566, 566], 'bottom-edge bar stays above the body');
});

test('magnet ring shows the real pull radius while embers are on the field', () => {
  // Embers are pulled only within derivedStats().magnetRadius (strict <).
  // With Ember Magnet stacks that radius grows past the lantern hole
  // (123.2px at 4 stacks, vs 90px at zero charge), so embers were vacuumed
  // in from outside the visible light with no warning. A faint ring at the
  // real radius — like the brazier/bloom telegraphs — makes the pull zone
  // readable; it appears only while embers exist to be pulled.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.particles = [];
  g.embers = [{ x: g.player.x + 40, y: g.player.y, radius: 6, value: 6 }];
  renderer.draw(g);
  assert.ok(playerArcRadii(mainCtx, g).includes(56),
    `magnet ring at base 56px, got ${JSON.stringify(playerArcRadii(mainCtx, g))}`);
  // Control: with no embers on the field there is nothing to pull, so no ring.
  g.embers = [];
  mainCtx.arcs.length = 0;
  renderer.draw(g);
  assert.deepEqual(playerArcRadii(mainCtx, g), [14], 'no magnet ring with no embers');
  // Stacked radius: 4 Ember Magnet stacks -> 56 * (1 + 0.6 * 2) = 123.2.
  for (let i = 0; i < 4; i++) g.applyBoon('ember-magnet');
  g.embers = [{ x: g.player.x + 40, y: g.player.y, radius: 6, value: 6 }];
  mainCtx.arcs.length = 0;
  renderer.draw(g);
  const radii = playerArcRadii(mainCtx, g);
  assert.ok(radii.some((r) => Math.abs(r - 123.2) < 1e-9),
    `magnet ring grows with stacks (123.2), got ${JSON.stringify(radii)}`);
  assert.ok(!radii.includes(56), 'magnet ring must not stay at the base radius');
});

test('player draws as a cloaked keeper with a caged lantern', () => {
  // The player used to be a plain cream circle with a 7px lantern dot.
  // The keeper dressing must show a cloak (ellipse under the body), a
  // hood and face highlight, a gold hem, a warm halo and cage bars over
  // the lantern core — without moving the pinned body/lantern arcs.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.draw(g);
  const p = g.player; // (480, 300), facing east, idle: bob is 0
  assert.ok(mainCtx.ellipses.some((e) => e.x === p.x && e.y === p.y + 3 && e.rx === 17 && e.ry === 16),
    `cloak ellipse under the body, got ${JSON.stringify(mainCtx.ellipses)}`);
  assert.ok(mainCtx.ellipses.some((e) => e.x === p.x + 3 && e.y === p.y + 5 && e.rx === 14 && e.ry === 6),
    'ground shadow under the keeper');
  assert.ok(mainCtx.arcs.some((a) => a.x === p.x && a.y === p.y - 4 && a.r === 9),
    'hood arc above the body centre');
  assert.ok(mainCtx.arcs.some((a) => a.x === p.x - 3 && a.y === p.y - 6 && a.r === 3.5),
    'face highlight');
  assert.ok(mainCtx.arcs.some((a) => a.x === p.x && a.y === p.y + 3 && a.r === 15),
    'cloak hem arc offset below the body centre');
  const lx = p.x + 18, ly = p.y - 10;
  assert.ok(mainCtx.arcs.some((a) => a.x === lx && a.y === ly && a.r === 16),
    'warm halo around the lantern');
  assert.ok(mainCtx.arcs.some((a) => a.x === lx && a.y === ly && a.r === 7),
    'lantern core unchanged at r 7');
  const bars = [];
  for (let i = 0; i + 1 < mainCtx.segments.length; i++) {
    const a = mainCtx.segments[i], b = mainCtx.segments[i + 1];
    if (a.kind === 'moveTo' && b.kind === 'lineTo' && a.x === b.x && a.x >= lx - 4 && a.x <= lx + 4
        && a.y === ly - 7 && b.y === ly + 7) bars.push(a.x);
  }
  assert.ok(bars.length >= 2, `cage bars run through the lantern, got ${JSON.stringify(mainCtx.segments)}`);
});

test('walk bob offsets the body only while the player is moving', () => {
  // Render-only bob from position change between draws: a step east
  // bobs the body off the simulation position, and a redraw with no
  // movement returns the body to p.y exactly. The lantern is not bobbed
  // (its placement is pinned by the lantern tests).
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.draw(g);
  let body = mainCtx.arcs.find((a) => a.r === 14);
  assert.deepEqual({ x: body.x, y: body.y }, { x: g.player.x, y: g.player.y },
    'idle keeper is centred on the simulation position');
  g.update(1 / 60, { dx: 1 });
  mainCtx.arcs.length = 0;
  renderer.draw(g);
  body = mainCtx.arcs.find((a) => a.r === 14);
  assert.equal(body.x, g.player.x, 'bob is vertical only');
  assert.ok(Math.abs(body.y - g.player.y) > 0.5,
    `moving keeper bobs off p.y (body y ${body.y} vs player y ${g.player.y})`);
  const lantern = mainCtx.arcs.find((a) => a.r === 7);
  assert.equal(lantern.y, g.player.y - 10, 'lantern stays at p.y - 10 while bobbing');
  mainCtx.arcs.length = 0;
  renderer.draw(g); // no movement since the last draw
  body = mainCtx.arcs.find((a) => a.r === 14);
  assert.equal(body.y, g.player.y, 'bob settles back to p.y when idle');
});

test('diagonal movement bobs and faces the horizontal component', () => {
  // Q27: diagonal input is normalised in the simulation, so the bob
  // advances by Euclidean distance and facing follows dx, not the
  // vertical component; the lantern stays at p.y - 10.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.draw(g);
  g.update(1 / 60, { dx: -1, dy: 1 });
  assert.equal(g.player.facing, -1, 'southwest step faces west');
  mainCtx.arcs.length = 0;
  renderer.draw(g);
  const body = mainCtx.arcs.find((a) => a.r === 14);
  assert.ok(Math.abs(body.y - g.player.y) > 0.5, 'diagonal step bobs the body');
  const lantern = mainCtx.arcs.find((a) => a.r === 7);
  assert.equal(lantern.x, g.player.x - 18, 'lantern on the west (facing) side');
  assert.equal(lantern.y, g.player.y - 10, 'lantern stays at p.y - 10 on a diagonal');
});

test('hurt blink follows remaining invulnerability, not the wall clock', () => {
  // Q27: the blink used renderer.time, so pausing (invuln frozen) let
  // the blink phase run ahead and resume mid-blink. It must be a
  // function of p.invuln alone: same invuln, same dim state, however
  // much frame time has passed.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  const dimAt = (invuln) => {
    g.player.invuln = invuln; g.player.dashTime = 0;
    mainCtx.alphas.length = 0;
    renderer.drawPlayer(mainCtx, g);
    return mainCtx.alphas.includes(0.45);
  };
  assert.equal(dimAt(0.9), true, 'full invulnerability starts dim');
  assert.equal(dimAt(0.85), false, 'half a blink period later the keeper is bright');
  assert.equal(dimAt(0.45), true, 'blink toggles as invulnerability drains');
  renderer.time = 10.25; // wall clock far ahead: must not change the state
  assert.equal(dimAt(0.9), true, 'blink is independent of renderer.time');
  assert.equal(dimAt(0), false, 'no blink once invulnerability expires');
});

test('animation clock freezes while paused and resumes from the pause point', () => {
  // Q27: draw() runs every frame, including paused ones; advancing
  // this.time there made idle frames, telegraph pulses and the hurt
  // blink jump on resume even though the simulation was frozen.
  const { renderer } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.time = 0;
  renderer.draw(g, 0, 0.25);
  assert.equal(renderer.time, 0.25, 'clock advances while playing');
  g.pause();
  renderer.draw(g, 0, 0.5);
  assert.equal(renderer.time, 0.25, 'clock frozen while paused');
  g.resume();
  renderer.draw(g, 0, 0.25);
  assert.equal(renderer.time, 0.5, 'clock resumes from the pause point, not the wall clock');
});

test('dash sprite flip follows facing, so vertical dashes match the lantern', () => {
  // Q27: the dash sprite flipped on raw dashDx, so a vertical dash
  // after walking west drew east while the lantern (facing) stayed
  // west. Facing is set by doDash from the horizontal component and
  // preserved for vertical dashes, so the flip must read facing.
  const { renderer, mainCtx } = loadedHeroRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.player.dashTime = 0.09; g.player.dashDx = 0; g.player.dashDy = -1; g.player.facing = -1;
  renderer.draw(g, 0, 0);
  assert.equal(heroDraws(mainCtx)[0]?.[0].name, 'dash', 'vertical dash draws the dash pose');
  assert.ok(mainCtx.order.includes('scale(-1,1)'), 'north dash after walking west flips west, like the lantern');
  mainCtx.order.length = 0; mainCtx.images.length = 0;
  g.player.facing = 1;
  renderer.draw(g, 0, 0);
  assert.ok(!mainCtx.order.includes('scale(-1,1)'), 'same vertical dash faces east when facing is east');
});

const makeEnemy = (type, over = {}) => ({
  type, x: 300, y: 300, radius: 13, hp: 99, maxHp: 99, speed: 0,
  damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, ...over,
});

test('enemies draw with radial body shading and a rim arc only in lantern light', () => {
  // Enemies used to be flat fills with a full gold outline in light.
  // The body must now be a 3-stop radial gradient (bright toward the
  // lantern, dark at the rim) centred on the enemy, and the lantern-facing
  // rim must be a partial arc, drawn only when the enemy is in light.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame(); // player at (480, 300)
  const inLight = makeEnemy('shade', { x: 500, y: 300, radius: 13 });
  renderer.drawEnemy(mainCtx, inLight, g);
  const bodyGrad = mainCtx.gradients.find(
    (gr) => gr.x1 === 500 && gr.y1 === 300 && gr.r1 === 13);
  assert.ok(bodyGrad, `body gradient centred on the enemy, got ${JSON.stringify(mainCtx.gradients)}`);
  assert.equal(bodyGrad.stops.length, 3, 'highlight / base / rim stops');
  assert.equal(bodyGrad.stops[1][1], '#232a4a', 'mid stop is the shade colour');
  assert.notEqual(bodyGrad.stops[0][1], bodyGrad.stops[2][1], 'highlight differs from rim shade');
  const rim = mainCtx.arcs.filter((a) => a.x === 500 && a.y === 300 && a.r === 13
    && Math.abs(a.end - a.start - 1.8) < 1e-9);
  assert.equal(rim.length, 1, 'one partial rim-light arc in light');
  // Control: far outside the lantern radius, only the full body arc.
  mainCtx.arcs.length = 0;
  renderer.drawEnemy(mainCtx, makeEnemy('shade', { x: 100, y: 100, radius: 13 }), g);
  assert.ok(!mainCtx.arcs.some((a) => a.x === 100 && a.y === 100 && a.r === 13
    && Math.abs(a.end - a.start - 1.8) < 1e-9), 'no rim arc outside the light');
});

test('enemy details distinguish shade wisps, skitter legs, brute horns and dart facets', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  const draw = (enemy) => {
    mainCtx.quads.length = 0; mainCtx.segments.length = 0; mainCtx.arcs.length = 0;
    renderer.drawEnemy(mainCtx, enemy, g);
    return { quads: [...mainCtx.quads], segments: [...mainCtx.segments], arcs: [...mainCtx.arcs] };
  };
  assert.ok(draw(makeEnemy('shade')).quads.length >= 2, 'shade trails wisps');
  const skitter = draw(makeEnemy('skitter', { radius: 9 }));
  assert.ok(skitter.segments.filter((s) => s.kind === 'lineTo'
    && Math.hypot(s.x - 300, s.y - 300) > 9).length >= 4,
    'skitter feet reach past the body');
  assert.ok(draw(makeEnemy('brute', { radius: 22 })).quads.length >= 2, 'brute draws horns');
  const dart = draw(makeEnemy('dart', { radius: 11, dartPhase: 0 }));
  assert.ok(dart.segments.filter((s) => s.kind === 'lineTo').length >= 3, 'dart draws facet seams');
  assert.equal(dart.arcs.filter((a) => a.r === 2.5).length, 2, 'dart still draws two eyes');
});

test('skitter wind-up draws a telegraph ring and locked aim line', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  const draw = (enemy) => {
    mainCtx.arcs.length = 0; mainCtx.segments.length = 0;
    renderer.drawEnemy(mainCtx, enemy, g);
    return { arcs: [...mainCtx.arcs], segments: [...mainCtx.segments] };
  };
  // Q68: the aim line runs the lunge travel distance (speed x factor x
  // time), not the 130px trigger range — at speed 118 that is 107.38px.
  const lungeLen = 118 * SKITTER_LUNGE_FACTOR * SKITTER_LUNGE_TIME;
  const winding = draw(makeEnemy('skitter', { radius: 9, speed: 118, skitterPhase: 1, skitterDx: -1, skitterDy: 0 }));
  assert.ok(winding.arcs.some((a) => a.x === 300 && a.y === 300 && a.r > 12 && a.r < 17),
    'wind-up telegraph ring around the skitter');
  assert.ok(winding.segments.some((s) => s.kind === 'lineTo' && s.x === 300 - lungeLen && s.y === 300),
    'aim line runs the lunge travel distance along the locked direction');
  const approaching = draw(makeEnemy('skitter', { radius: 9, speed: 118, skitterPhase: 0 }));
  assert.ok(!approaching.segments.some((s) => s.kind === 'lineTo' && s.x === 300 - lungeLen),
    'no aim line while approaching');
});

test('brute wind-up draws a telegraph ring and aim line', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  const draw = (enemy) => {
    mainCtx.arcs.length = 0; mainCtx.segments.length = 0;
    renderer.drawEnemy(mainCtx, enemy, g);
    return { arcs: [...mainCtx.arcs], segments: [...mainCtx.segments] };
  };
  // Q69: the aim line runs the charge travel distance (speed x factor x
  // time), not the 60px trigger range — at speed 34 that is 59.5px, at
  // Swift-elite speed 45.9 it is 80.33px.
  const chargeLen = 34 * BRUTE_CHARGE_FACTOR * BRUTE_CHARGE_TIME;
  const winding = draw(makeEnemy('brute', { radius: 22, speed: 34, brutePhase: 1, bruteDx: -1, bruteDy: 0 }));
  assert.ok(winding.arcs.some((a) => a.x === 300 && a.y === 300 && a.r > 25 && a.r < 30),
    'wind-up telegraph ring around the brute');
  assert.ok(winding.segments.some((s) => s.kind === 'lineTo' && s.x === 300 - chargeLen && s.y === 300),
    'aim line runs the charge travel distance along the current aim');
  const swiftLen = 34 * 1.35 * BRUTE_CHARGE_FACTOR * BRUTE_CHARGE_TIME;
  const swift = draw(makeEnemy('brute', { radius: 22, speed: 34 * 1.35, brutePhase: 1, bruteDx: -1, bruteDy: 0 }));
  assert.ok(swift.segments.some((s) => s.kind === 'lineTo' && s.x === 300 - swiftLen && s.y === 300),
    'Swift-elite aim line runs its longer charge travel');
  const charging = draw(makeEnemy('brute', { radius: 22, speed: 34, brutePhase: 2, bruteDx: -1, bruteDy: 0 }));
  assert.ok(!charging.segments.some((s) => s.kind === 'lineTo' && s.x === 300 - chargeLen),
    'no aim line once the charge is locked');
});

test('spitter wind-up draws a telegraph ring and aim line to full range', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  const draw = (enemy) => {
    mainCtx.arcs.length = 0; mainCtx.segments.length = 0;
    renderer.drawEnemy(mainCtx, enemy, g);
    return { arcs: [...mainCtx.arcs], segments: [...mainCtx.segments] };
  };
  const winding = draw(makeEnemy('spitter', { radius: 12, spitPhase: 1, spitDx: -1, spitDy: 0 }));
  assert.ok(winding.arcs.some((a) => a.x === 300 && a.y === 300 && a.r > 14 && a.r < 19),
    'wind-up telegraph ring around the spitter');
  assert.ok(winding.segments.some((s) => s.kind === 'lineTo' && s.x === 300 - SPITTER_RANGE && s.y === 300),
    'aim line runs the full SPITTER_RANGE, not a truncated 90px stub');
  const waiting = draw(makeEnemy('spitter', { radius: 12, spitPhase: 0 }));
  assert.ok(!waiting.segments.some((s) => s.kind === 'lineTo' && s.x === 300 - SPITTER_RANGE),
    'no aim line while waiting');
});

test('dart wind-up draws a telegraph ring and current-aim line, not the stale burst direction', () => {
  // The burst locks toward the player only when the wind-up expires, so
  // during wind-up the line must track the player (east, from 300,300 to
  // the 480,300 start) for the burst travel distance, ignoring the
  // previous burst's dartDx/dartDy.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  const draw = (enemy) => {
    mainCtx.arcs.length = 0; mainCtx.segments.length = 0;
    renderer.drawEnemy(mainCtx, enemy, g);
    return { arcs: [...mainCtx.arcs], segments: [...mainCtx.segments] };
  };
  const burstLen = 90 * DART_BURST_FACTOR * DART_BURST_TIME;
  const winding = draw(makeEnemy('dart', { radius: 11, speed: 90, dartPhase: 1, dartDx: -1, dartDy: 0 }));
  assert.ok(winding.arcs.some((a) => a.x === 300 && a.y === 300 && a.r > 14 && a.r < 19),
    'wind-up telegraph ring around the dart');
  assert.ok(winding.segments.some((s) => s.kind === 'lineTo' && Math.abs(s.x - (300 + burstLen)) < 1e-9 && s.y === 300),
    'aim line tracks the player for the burst travel distance');
  assert.ok(!winding.segments.some((s) => s.kind === 'lineTo' && Math.abs(s.x - (300 - burstLen)) < 1e-9 && s.y === 300),
    'aim line ignores the stale previous-burst direction');
  const resting = draw(makeEnemy('dart', { radius: 11, speed: 90, dartPhase: 0, dartDx: -1, dartDy: 0 }));
  assert.ok(!resting.segments.some((s) => s.kind === 'lineTo' && Math.abs(s.x - (300 + burstLen)) < 1e-9 && s.y === 300),
    'no aim line while resting');
  const bursting = draw(makeEnemy('dart', { radius: 11, speed: 90, dartPhase: 2, dartDx: -1, dartDy: 0 }));
  assert.ok(!bursting.segments.some((s) => s.kind === 'lineTo' && Math.abs(s.x - (300 + burstLen)) < 1e-9 && s.y === 300),
    'no aim line once the burst is locked');
});

test('bloom, warden, husk and pyre details keep eyes and telegraphs intact', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  const draw = (enemy) => {
    mainCtx.quads.length = 0; mainCtx.segments.length = 0; mainCtx.arcs.length = 0;
    renderer.drawEnemy(mainCtx, enemy, g);
    return { quads: [...mainCtx.quads], segments: [...mainCtx.segments], arcs: [...mainCtx.arcs] };
  };
  const bloom = draw(makeEnemy('bloom', { radius: 14 }));
  assert.equal(bloom.arcs.filter((a) => a.r === 4).length, 6, 'bloom petals unchanged');
  assert.equal(bloom.arcs.filter((a) => a.r > 6 && a.r < 8).length, 6, 'bloom petal glow halos (r 7; core is r 5.32)');
  assert.ok(bloom.arcs.some((a) => a.r === 72), 'bloom blast ring unchanged');
  assert.equal(bloom.arcs.filter((a) => a.r === 2.5).length, 2, 'bloom still draws two eyes');
  const warden = draw(makeEnemy('warden', { radius: 30, hp: 60, maxHp: 60 }));
  assert.ok(warden.segments.filter((s) => Math.hypot(s.x - 300, s.y - 300) > 30).length >= 3,
    'warden crown spikes reach past the body');
  assert.equal(warden.arcs.filter((a) => a.r === 2.5).length, 2, 'warden still draws two eyes');
  assert.ok(draw(makeEnemy('husk', { radius: 28 })).quads.length >= 2, 'husk draws horns');
  assert.ok(draw(makeEnemy('pyre', { radius: 30 })).quads.length >= 4, 'pyre draws flame tongues');
});

test('shade wisps sway with the animation clock, not with draw count', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  const wispTipsAt = (t) => {
    renderer.time = t;
    mainCtx.quads.length = 0;
    renderer.drawEnemy(mainCtx, makeEnemy('shade'), g);
    return mainCtx.quads.map((q) => [q.x, q.y]);
  };
  assert.deepEqual(wispTipsAt(0), wispTipsAt(0), 'same time draws the same wisps');
  assert.notDeepEqual(wispTipsAt(0.5), wispTipsAt(0), 'wisp tips move as the clock advances');
});

test('particles draw as velocity streaks that shrink as they fade', () => {
  // Simulation particles used to be plain constant-size dots, so a death
  // burst read as a spray of circles, not sparks. A particle must now draw
  // a streak from a tail offset backwards along its velocity, with a head
  // radius that shrinks from its full size to a fraction as life runs out.
  const { renderer, mainCtx } = makeRenderer();
  const halfLife = { x: 200, y: 200, vx: 100, vy: 0, life: 0.4, maxLife: 0.8, color: '#ffb347', size: 4 };
  renderer.drawParticle(mainCtx, halfLife);
  const streak = mainCtx.segments;
  assert.equal(streak.length, 2, 'one tail-to-head segment per particle');
  assert.deepEqual(streak[0], { kind: 'moveTo', x: 200 - 100 * PARTICLE_TRAIL_TIME, y: 200 },
    'tail sits backwards along the velocity');
  assert.deepEqual(streak[1], { kind: 'lineTo', x: 200, y: 200 }, 'head at the particle position');
  const head = mainCtx.arcs.find((a) => a.x === 200 && a.y === 200);
  assert.ok(Math.abs(head.r - 4 * (0.35 + 0.65 * 0.5)) < 1e-9,
    `half-life head shrinks to 67.5% of size, got r=${head.r}`);
  // Fresh and spent controls: full size at birth, floor fraction at expiry.
  mainCtx.arcs.length = 0; mainCtx.segments.length = 0;
  renderer.drawParticle(mainCtx, { ...halfLife, life: 0.8 });
  assert.equal(mainCtx.arcs.find((a) => a.x === 200).r, 4, 'fresh particle at full size');
  mainCtx.arcs.length = 0;
  renderer.drawParticle(mainCtx, { ...halfLife, life: 0 });
  assert.ok(Math.abs(mainCtx.arcs.find((a) => a.x === 200).r - 4 * 0.35) < 1e-9,
    'expired particle at the size floor, not zero');
});

test('pulse shockwave debris expands with the pulse flash, only while playing', () => {
  // The flash ring alone read as a flat outline. Deterministic debris on
  // the expanding ring (a pure function of pulseFlash) must ride it out
  // from the player, and must not freeze behind the boon overlay.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  const debrisAt = () => mainCtx.arcs.filter((a) => a.r >= 1.5 && a.r < 4
    && Math.hypot(a.x - g.player.x, a.y - g.player.y) > 82
    && Math.hypot(a.x - g.player.x, a.y - g.player.y) < 98);
  g.pulseFlash = PULSE_FLASH_DURATION / 2; // progress 0.5, ease-out 0.75 -> 82.9..97.5px at base radius
  renderer.draw(g);
  assert.equal(debrisAt().length, PULSE_DEBRIS_COUNT,
    `debris rides the half-expanded ring, got ${JSON.stringify(mainCtx.arcs)}`);
  mainCtx.arcs.length = 0;
  g.pulseFlash = 0;
  renderer.draw(g);
  assert.deepEqual(debrisAt(), [], 'no debris once the flash expires');
  mainCtx.arcs.length = 0;
  g.pulseFlash = PULSE_FLASH_DURATION / 2; g.state = 'boon';
  renderer.draw(g);
  assert.deepEqual(debrisAt(), [], 'no debris frozen behind the boon overlay');
});

test('brazier sparks rise as streaks, one short line per spark', () => {
  // Brazier sparks used to be plain 1.6px dots. They now streak upward
  // (tail below the head, along the climb) with a head dot, so the flame
  // reads as rising embers rather than static specks.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  renderer.drawBraziers(mainCtx, g);
  // Only sparks use lineTo (flame tongues use moveTo + quadratic curves),
  // so the lineTo count is exactly one streak per spark per brazier.
  assert.equal(mainCtx.segments.filter((s) => s.kind === 'lineTo').length, BRAZIER_SPARK_COUNT * 4,
    'one streak per spark per brazier');
  assert.equal(mainCtx.arcs.filter((a) => a.r === 1.6).length, BRAZIER_SPARK_COUNT * 4,
    'one head dot per spark per brazier');
  let lastMove = null;
  for (const s of mainCtx.segments) {
    if (s.kind === 'moveTo') lastMove = s;
    else assert.ok(lastMove && s.y < lastMove.y, 'every spark streak points upward from its tail');
  }
});

test('dash draws a trail behind the dash direction, and only while dashing', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.draw(g);
  const onDashLine = (e) => e.x >= g.player.x + 12 && Math.abs(e.y - g.player.y) < 1e-9;
  assert.equal(mainCtx.ellipses.filter(onDashLine).length, 0,
    'no trail ellipses while idle');
  g.update(1 / 60, { dx: -1, dash: true }); // dash west: trail trails east
  mainCtx.ellipses.length = 0;
  renderer.draw(g);
  const trail = mainCtx.ellipses.filter(onDashLine);
  assert.equal(trail.length, 3, `three trail ellipses behind a west dash, got ${JSON.stringify(mainCtx.ellipses)}`);
  assert.ok(trail.every((e) => Math.abs(e.y - g.player.y) < 1e-9), 'trail follows the dash line');
});

test('Deep Coat puddles draw a fading pool at the real puddle radius', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.puddles = [{ x: 300, y: 300, life: 2, maxLife: 3 }];
  renderer.draw(g);
  assert.ok(mainCtx.arcs.some((a) => a.x === 300 && a.y === 300 && a.r === DEEP_COAT_RADIUS),
    `puddle pool drawn, got arcs ${JSON.stringify(mainCtx.arcs)}`);
});

test('Nova Heart rings draw an annulus at the ring radius', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.rings = [{ x: 300, y: 300, radius: 175, life: 1, maxLife: 1.2 }];
  renderer.draw(g);
  assert.ok(mainCtx.arcs.some((a) => a.x === 300 && a.y === 300 && a.r === 175),
    `burning ring drawn, got arcs ${JSON.stringify(mainCtx.arcs)}`);
});

test('Solar Halo ring draws at the lantern radius plus the halo reach', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.boonCounts['thorn-glow'] = 3;
  renderer.draw(g);
  assert.ok(mainCtx.arcs.some((a) => a.x === g.player.x && a.y === g.player.y
    && a.r === g.lanternRadius() + SOLAR_HALO_RADIUS),
    `halo ring drawn, got arcs ${JSON.stringify(mainCtx.arcs)}`);
});

test('relics draw a halo and a body at their spot', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.relics = [{ id: 'sunstone', x: 300, y: 300, radius: 10 }];
  renderer.draw(g);
  assert.ok(mainCtx.arcs.some((a) => a.x === 300 && a.y === 300 && a.r === 16), 'relic halo drawn');
  assert.ok(mainCtx.segments.some((s) => s.kind === 'moveTo' && s.x === 300 && s.y === 290)
    && mainCtx.segments.some((s) => s.kind === 'lineTo' && s.x === 310 && s.y === 300),
    'relic diamond body drawn');
});

test('darkness holes use a softer multi-stop falloff than a single linear ramp', () => {
  // A two-stop hole cut off linearly to nothing at the edge, so the
  // lantern edge read as a hard circle. The hole must now hold full
  // strength through the core fraction, then shoulder down through mid
  // and edge stops before fading, at the same radius as before.
  const { renderer } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.draw(g);
  const dctx = renderer.dctx;
  assert.ok(dctx.fillRects.some((r) => r.w === 960 && r.h === 600),
    'darkness base still fills the arena');
  const lanternHole = dctx.gradients.find(
    (gr) => gr.x1 === g.player.x && gr.y1 === g.player.y && gr.r1 === g.lanternRadius());
  assert.ok(lanternHole, `lantern hole gradient at the real lantern radius, got ${JSON.stringify(dctx.gradients)}`);
  assert.equal(lanternHole.stops.length, 5, 'lantern hole has five falloff stops');
  assert.deepEqual(lanternHole.stops.map(([offset]) => offset),
    [0, LIGHT_HOLE_CORE_FRACTION, LIGHT_HOLE_MID_FRACTION, LIGHT_HOLE_EDGE_FRACTION, 1],
    'core plateau, then mid and edge shoulder stops');
  assert.equal(lanternHole.stops[0][1], 'rgba(0,0,0,1)', 'full strength at the centre');
  assert.equal(lanternHole.stops[1][1], 'rgba(0,0,0,1)', 'full strength through the core');
  assert.ok(Math.abs(parseFloat(lanternHole.stops[2][1].slice(lanternHole.stops[2][1].lastIndexOf(',') + 1)) - LIGHT_HOLE_MID_STRENGTH) < 1e-9,
    `mid stop at ${LIGHT_HOLE_MID_STRENGTH} strength`);
  assert.equal(lanternHole.stops[4][1], 'rgba(0,0,0,0)', 'hole still fades to nothing at the edge');
  const brazierHole = dctx.gradients.find((gr) => gr.r1 === BRAZIER_LIGHT_RADIUS);
  assert.ok(brazierHole, 'brazier holes keep the light radius');
  assert.equal(brazierHole.stops.length, 5, 'brazier holes use the same multi-stop falloff');
  assert.equal(brazierHole.stops[0][1], `rgba(0,0,0,${BRAZIER_LIGHT_STRENGTH})`,
    'brazier hole keeps its strength');
});

test('braziers draw a warm tint over their light hole after the darkness', () => {
  // destination-out holes cannot tint, so a brazier's warmth must be a
  // warm radial gradient on the main canvas at the light radius, drawn
  // after the darkness drawImage (inside the shake transform).
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.draw(g);
  const order = mainCtx.order;
  const darknessIdx = order.lastIndexOf('drawImage');
  const warmthIdx = order.indexOf(`arc:${BRAZIER_LIGHT_RADIUS}`);
  assert.ok(darknessIdx >= 0 && warmthIdx > darknessIdx,
    `warmth tint after the darkness overlay, got ${order}`);
  assert.ok(warmthIdx < order.lastIndexOf('restore'), 'warmth tint inside the shake transform');
  assert.equal(mainCtx.arcs.filter((a) => a.r === BRAZIER_LIGHT_RADIUS).length, 4,
    'one warm tint per brazier');
  const warmth = mainCtx.gradients.find((gr) => gr.r1 === BRAZIER_LIGHT_RADIUS);
  assert.ok(warmth, 'warm tint gradient at the light radius');
  assert.ok(warmth.stops[0][1].startsWith('rgba(255, 150, 60,'),
    `warm centre colour, got ${JSON.stringify(warmth.stops)}`);
  assert.ok(parseFloat(warmth.stops[0][1].slice(warmth.stops[0][1].lastIndexOf(',') + 1)) <= BRAZIER_WARMTH_ALPHA * 1.15 + 1e-9,
    'warmth stays faint (base alpha times the flicker peak), never opaque');
  assert.equal(warmth.stops[2][1], 'rgba(255, 120, 40, 0)', 'warmth fades to nothing at the edge');
  assert.equal(DARKNESS_ALPHA, 0.88, 'darkness alpha unchanged by the tint');
});

test('dust motes drift inside the lantern and brazier light holes', () => {
  // Dust must be a pure function of the animation clock (no RNG): same
  // time draws the same motes, advancing the clock moves them, and every
  // mote stays inside a light hole at a sub-1.5px radius so it never
  // collides with the pinned eye/debris/spark radii.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  const motesAt = (t) => {
    renderer.time = t;
    mainCtx.arcs.length = 0;
    renderer.draw(g, 0, 0); // dt 0: clock stays exactly at t
    return mainCtx.arcs.filter((a) => a.r >= 0.7 && a.r <= DUST_MOTE_MAX_RADIUS + 1e-9);
  };
  const atZero = motesAt(0);
  assert.equal(atZero.length, DUST_MOTE_COUNT + BRAZIER_DUST_MOTE_COUNT * 4,
    `one mote set per light source, got ${atZero.length}`);
  const inLight = (a) => Math.hypot(a.x - g.player.x, a.y - g.player.y) <= g.lanternRadius() + 3
    || [[110, 110], [110, 490], [850, 110], [850, 490]]
      .some(([bx, by]) => Math.hypot(a.x - bx, a.y - by) <= BRAZIER_LIGHT_RADIUS + 3);
  assert.ok(atZero.every(inLight), 'every mote stays inside a light hole (bob slack included)');
  assert.deepEqual(motesAt(0), atZero, 'same time draws the same motes');
  assert.notDeepEqual(motesAt(0.5), atZero, 'motes drift as the clock advances');
});

// Ming stage 1: hero strips replace the procedural body only when loaded.
function loadedHeroRenderer() {
  const { renderer, mainCtx } = makeRenderer();
  renderer.heroSprites = {
    idle: { complete: true, naturalWidth: 512, name: 'idle' },
    walk: { complete: true, naturalWidth: 512, name: 'walk' },
    dash: { complete: true, naturalWidth: 512, name: 'dash' },
    pulse: { complete: true, naturalWidth: 512, name: 'pulse' },
  };
  return { renderer, mainCtx };
}
const heroDraws = (ctx) => ctx.images.filter((a) => typeof a[0] === 'object' && a[0] && a[0].name);

test('loaded hero sprite draws idle frame anchored at feet, no procedural body', () => {
  const { renderer, mainCtx } = loadedHeroRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.time = 0; // idle frame 0
  renderer.draw(g, 0, 0);
  const hero = heroDraws(mainCtx);
  assert.equal(hero.length, 1, 'one hero sprite draw per frame');
  assert.equal(hero[0][0].name, 'idle');
  assert.deepEqual(hero[0].slice(1), [0, 0, 128, 128, -24, -48, 48, 48],
    'frame 0, feet at p.y + 16 (translate in order, draw at -24/-48)');
  assert.equal(mainCtx.arcs.filter((a) => a.r === 14 && a.x === g.player.x).length, 0,
    'procedural body arc replaced by the sprite');
});

test('dash takes sprite priority and flips west; pulse frame follows pulseFlash', () => {
  const { renderer, mainCtx } = loadedHeroRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.player.dashTime = 0.09; g.player.dashDx = -1; g.player.dashDy = 0; g.player.facing = -1; // halfway through DASH_TIME, facing west as doDash() sets it
  renderer.draw(g, 0, 0);
  const dash = heroDraws(mainCtx);
  assert.equal(dash[0][0].name, 'dash');
  assert.equal(dash[0][1], 256, 'mid-dash progress picks frame 2');
  assert.ok(mainCtx.order.includes('scale(-1,1)'), 'west dash flips the right-facing strip');
  g.player.dashTime = 0; g.pulseFlash = 0.11; // halfway through PULSE_FLASH_DURATION
  mainCtx.images.length = 0; mainCtx.order.length = 0;
  renderer.draw(g, 0, 0);
  const pulse = heroDraws(mainCtx);
  assert.equal(pulse[0][0].name, 'pulse');
  assert.equal(pulse[0][1], 256, 'mid-flash picks frame 2');
});

test('unloaded hero sheets fall back to the procedural body', () => {
  const { renderer, mainCtx } = loadedHeroRenderer();
  renderer.heroSprites.idle.complete = false;
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  renderer.draw(g, 0, 0);
  assert.equal(heroDraws(mainCtx).length, 0, 'incomplete sheet is not drawn');
  assert.ok(mainCtx.arcs.some((a) => a.r === 14 && a.x === g.player.x), 'procedural body returns');
});

// Ming stage 2: enemy/prop strips replace silhouettes only when loaded.
function loadedStage2Renderer() {
  const { renderer, mainCtx } = makeRenderer();
  const sheet = (name) => ({ complete: true, naturalWidth: 512, name });
  renderer.enemySprites = { shade: sheet('shade'), bloom: sheet('bloom'), warden: sheet('warden') };
  renderer.propSprites = { brazier: sheet('brazier'), ember: sheet('ember') };
  return { renderer, mainCtx };
}

test('loaded shade sprite replaces the body, keeps eyes and HP bar', () => {
  const { renderer, mainCtx } = loadedStage2Renderer();
  const g = new Game(1); g.startGame();
  const shade = { type: 'shade', x: 300, y: 300, radius: 13, hp: 2, maxHp: 3, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  renderer.drawEnemy(mainCtx, shade, g);
  const draws = mainCtx.images.filter((a) => a[0] && a[0].name === 'shade');
  assert.equal(draws.length, 1, 'one shade sprite draw');
  assert.deepEqual(draws[0].slice(1), [0, 0, 128, 128, 300 - 26, 300 - 26, 52, 52],
    'frame 0, centred on the enemy at 4x radius');
  assert.ok(!mainCtx.arcs.some((a) => a.x === 300 && a.y === 300 && a.r === 13),
    'procedural body arc replaced by the sprite');
  assert.ok(mainCtx.arcs.some((a) => a.r === 2.5), 'eyes still drawn over the sprite');
  assert.ok(mainCtx.fillRects.some((f) => f.w === 26 && f.h === 4), 'HP bar still drawn');
});

test('loaded bloom keeps its blast ring; species without a strip stay procedural', () => {
  const { renderer, mainCtx } = loadedStage2Renderer();
  const g = new Game(1); g.startGame();
  const bloom = { type: 'bloom', x: 300, y: 300, radius: 14, hp: 4, maxHp: 4, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  renderer.drawEnemy(mainCtx, bloom, g);
  assert.equal(mainCtx.images.filter((a) => a[0] && a[0].name === 'bloom').length, 1, 'bloom sprite drawn');
  assert.ok(mainCtx.arcs.some((a) => a.r === 72), 'blast-radius telegraph kept');
  mainCtx.images.length = 0; mainCtx.arcs.length = 0;
  const dart = { type: 'dart', x: 300, y: 300, radius: 12, hp: 2, maxHp: 2, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
  renderer.drawEnemy(mainCtx, dart, g);
  assert.equal(mainCtx.images.length, 0, 'dart has no Ming strip, no sprite draw');
  assert.ok(mainCtx.arcs.some((a) => a.x === 300 && a.y === 300 && a.r === 12), 'procedural dart body drawn');
});

test('loaded ember and brazier flames draw sprites; unloaded sheets fall back', () => {
  const { renderer, mainCtx } = loadedStage2Renderer();
  const g = new Game(1); g.startGame();
  renderer.time = 0;
  renderer.drawEmber(mainCtx, { x: 200, y: 200, radius: 6 });
  assert.equal(mainCtx.images.filter((a) => a[0] && a[0].name === 'ember').length, 1, 'ember sprite drawn');
  renderer.drawBraziers(mainCtx, g);
  assert.equal(mainCtx.images.filter((a) => a[0] && a[0].name === 'brazier').length, 4, 'one flame sprite per brazier');
  renderer.propSprites.ember.complete = false;
  mainCtx.images.length = 0; mainCtx.arcs.length = 0;
  renderer.drawEmber(mainCtx, { x: 200, y: 200, radius: 6 });
  assert.equal(mainCtx.images.length, 0, 'incomplete ember sheet is not drawn');
  assert.ok(mainCtx.arcs.some((a) => a.x === 200 && a.y === 200 && a.r === 6), 'procedural ember dot returns');
});

// Ming stage 3: the arena PNG is the lowest layer, decorative torches masked.
test('loaded arena sprite draws full-arena and masks its four decorative torches', () => {
  const { renderer, mainCtx } = makeRenderer();
  renderer.arenaSprite = { complete: true, naturalWidth: 640, name: 'arena' };
  renderer.drawFloor(mainCtx);
  const arenaDraws = mainCtx.images.filter((a) => a[0] && a[0].name === 'arena');
  assert.equal(arenaDraws.length, 1, 'one arena draw per floor');
  assert.deepEqual(arenaDraws[0].slice(1), [0, 0, 960, 600], 'PNG stretched to the arena');
  assert.equal(mainCtx.images.length, 1, 'baked procedural floor hidden under the PNG');
  const masks = mainCtx.arcs.filter((a) => a.r === ARENA_DECOR_TORCH_MASK_RADIUS);
  assert.equal(masks.length, 4, 'one mask per decorative torch');
  assert.ok(masks.some((a) => a.x === 131 && a.y === 94), 'top-left torch masked at its measured core');
  assert.ok(masks.some((a) => a.x === 828 && a.y === 494), 'bottom-right torch masked at its measured core');
  assert.equal(mainCtx.gradients.length, 4, 'each mask is a radial fade, not a hard disc');
});

test('unloaded arena sprite falls back to the baked procedural floor', () => {
  const { renderer, mainCtx } = makeRenderer();
  renderer.arenaSprite = { complete: false, naturalWidth: 0, name: 'arena' };
  renderer.drawFloor(mainCtx);
  assert.equal(mainCtx.images.length, 1, 'one floor draw');
  assert.equal(mainCtx.images[0][0], renderer.floor, 'procedural bake drawn while the PNG loads');
  assert.equal(mainCtx.arcs.length, 0, 'no torch masks without the PNG');
});

test('Q26: danger cues are re-stamped over overlapping flashes in a dense frame', () => {
  // Dense frame: a dart wind-up telegraph, a pending bloom fuse, an
  // incoming projectile, a javelin and the player, all under a pulse
  // flash plus a ring flash. Each cue must appear again AFTER the last
  // flash arc, so flashes cannot bury the tells/projectiles/player.
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.embers = []; g.particles = [];
  g.enemies = [makeDart(1, 1, 0)]; // wind-up at (300, 300), radius 11
  g.pendingExplosions = [{ x: 350, y: 280, charmTimer: 0, timer: 0.25, depth: 1 }];
  g.projectiles = [{ x: 420, y: 260, vx: -100, vy: 0, radius: 6 }];
  g.javelins = [{ x: 540, y: 340, vx: 100, vy: 0, radius: 5 }];
  g.pulseFlash = 0.22; g.ringFlash = 0.22;
  renderer.draw(g);
  const lastIdx = (pred) => mainCtx.arcs.reduce((acc, a, i) => (pred(a) ? i : acc), -1);
  const flashIdx = lastIdx((a) => a.x === g.player.x && a.y === g.player.y && a.r === 130);
  assert.ok(flashIdx >= 0, 'pulse flash drawn');
  assert.ok(lastIdx((a) => a.x === 300 && a.y === 300 && a.r >= 14 && a.r <= 18) > flashIdx,
    'dart wind-up telegraph re-stamped after the flash');
  assert.ok(lastIdx((a) => a.x === 350 && a.y === 280 && a.r === 72) > flashIdx,
    'pending explosion ring re-stamped after the flash');
  assert.ok(lastIdx((a) => a.x === 420 && a.y === 260 && a.r === 6) > flashIdx,
    'projectile re-stamped after the flash');
  assert.ok(lastIdx((a) => a.x === 540 && a.y === 340 && a.r === 5) > flashIdx,
    'javelin re-stamped after the flash');
  assert.ok(lastIdx((a) => a.x === g.player.x && a.y === g.player.y && a.r === 14) > flashIdx,
    'player body re-stamped after the flash');
  // Control: with no flash active each cue is drawn exactly once.
  mainCtx.arcs.length = 0;
  g.pulseFlash = 0; g.ringFlash = 0;
  renderer.draw(g);
  assert.equal(mainCtx.arcs.filter((a) => a.x === 300 && a.y === 300 && a.r >= 14 && a.r <= 18).length, 1,
    'telegraph drawn once when no flash overlaps');
  assert.equal(mainCtx.arcs.filter((a) => a.x === g.player.x && a.y === g.player.y && a.r === 14).length, 1,
    'player body drawn once when no flash overlaps');
});

test('Q26: reduced FX caps the flash block at REDUCED_FX_FLASH_ALPHA', () => {
  const { renderer, mainCtx } = makeRenderer();
  const g = new Game(1); g.startGame();
  g.enemies = []; g.embers = []; g.particles = [];
  g.pulseFlash = 0.22; g.ringFlash = 0.22;
  renderer.reducedFx = true;
  renderer.draw(g);
  // Wrapper set plus the pulse-debris reset both apply the cap.
  assert.ok(mainCtx.alphas.filter((a) => a === REDUCED_FX_FLASH_ALPHA).length >= 2,
    `flash block capped under reduced FX, got alphas ${JSON.stringify(mainCtx.alphas)}`);
  assert.equal(mainCtx.alphas[mainCtx.alphas.length - 1], 1, 'globalAlpha restored after the flash block');
  renderer.reducedFx = false;
  mainCtx.alphas.length = 0;
  renderer.draw(g);
  assert.equal(mainCtx.alphas.filter((a) => a === REDUCED_FX_FLASH_ALPHA).length, 0,
    'full FX sets no reduced cap');
});
