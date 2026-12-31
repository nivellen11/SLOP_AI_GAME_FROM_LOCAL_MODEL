import { test } from 'node:test';
import assert from 'node:assert/strict';

// Q58: main.js's ad-hoc localStorage reads (best/bestWave/settings) were
// unsanitized, unlike meta/records/daily. Damaged saves (string "false",
// "abc", negative counts) flipped settings on, showed "Best abc", and
// poisoned the game-over best into NaN -> stored as null. Settings are
// read once at import, so this file pre-seeds the store before importing.
function makeCtx() {
  return {
    save() {}, restore() {}, translate() {}, scale() {}, beginPath() {}, moveTo() {},
    lineTo() {}, closePath() {}, stroke() {}, fill() {}, fillRect() {},
    strokeRect() {}, clearRect() {}, drawImage() {}, arc() {},
    ellipse() {}, quadraticCurveTo() {}, rotate() {},
    createRadialGradient: () => ({ addColorStop() {} }),
  };
}
function makeElement(id = '') {
  const classes = new Set();
  const el = {
    id, children: [], style: {}, textContent: '', className: '', width: 0, height: 0,
    classList: {
      add: (...cs) => cs.forEach((c) => classes.add(c)),
      remove: (...cs) => cs.forEach((c) => classes.delete(c)),
      toggle: (c, force) => {
        if (force === undefined) { if (classes.has(c)) classes.delete(c); else classes.add(c); }
        else if (force) classes.add(c); else classes.delete(c);
      },
      contains: (c) => classes.has(c),
    },
    addEventListener: (type, fn) => { (el._handlers ??= {})[type] = fn; },
    click: () => { el._handlers?.click?.(); },
    focus: () => { globalThis.document.activeElement = el; },
    blur: () => { if (globalThis.document.activeElement === el) globalThis.document.activeElement = undefined; },
    appendChild: (child) => { el.children.push(child); return child; },
    getContext: () => makeCtx(),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 600 }),
  };
  let innerHTML = '';
  Object.defineProperty(el, 'innerHTML', {
    get: () => innerHTML,
    set: (v) => { innerHTML = v; if (v === '') el.children = []; },
  });
  return el;
}
const byId = new Map();
globalThis.document = {
  hidden: false, activeElement: undefined,
  getElementById: (id) => { if (!byId.has(id)) byId.set(id, makeElement(id)); return byId.get(id); },
  createElement: (tag) => makeElement(tag),
  addEventListener: () => {},
};
globalThis.window = { addEventListener: () => {} };
const storeMap = new Map();
storeMap.set('emberlight.muted', JSON.stringify('false'));
storeMap.set('emberlight.shake', JSON.stringify('false'));
storeMap.set('emberlight.reducedFx', JSON.stringify('false'));
storeMap.set('emberlight.best', JSON.stringify('abc'));
storeMap.set('emberlight.bestWave', JSON.stringify(-5));
globalThis.localStorage = {
  getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
  setItem: (k, v) => storeMap.set(k, String(v)),
};
let fakeNow = 1000;
globalThis.performance = { now: () => fakeNow };
globalThis.requestAnimationFrame = () => 1;

const { game, frame } = await import('../src/main.js');
const drive = (n) => { for (let i = 0; i < n; i++) { fakeNow += 1000 / 60; frame(fakeNow); } };

test('damaged settings/best saves coerce to defaults instead of truthy/NaN', () => {
  assert.match(byId.get('mute-btn').textContent, /Sound: On/, 'string "false" is not a boolean: mute falls back to off');
  assert.match(byId.get('shake-btn').textContent, /Screen shake: On/, 'non-boolean shake falls back to its default (on)');
  assert.match(byId.get('fx-btn').textContent, /Effects: Full/, 'string "false" is not a boolean: reduced FX falls back to off');

  byId.get('start-btn')._handlers.click();
  drive(1);
  assert.equal(byId.get('best').textContent, 'Best 0', 'non-numeric stored best clamps to 0');
  assert.equal(byId.get('best-wave').textContent, 'Best wave 0', 'negative stored best wave clamps to 0');

  game.score = 1234; game.wave = 3;
  game.player.hp = 1; game.player.invuln = 0; game.player.dashTime = 0; game.player.pulseCd = 99;
  game.spawnQueue = ['shade'];
  game.enemies = [{ type: 'shade', x: game.player.x, y: game.player.y, radius: 13, hp: 99, maxHp: 99, speed: 58, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }];
  for (let i = 0; i < 10 && game.state !== 'gameover'; i++) drive(1);
  assert.equal(game.state, 'gameover');
  assert.match(byId.get('final-stats').textContent, /Best score 1234/, 'damaged stored best must not poison the new best into NaN');
  assert.equal(JSON.parse(localStorage.getItem('emberlight.best')), 1234, 'best stored as a number, not null');
  assert.equal(JSON.parse(localStorage.getItem('emberlight.bestWave')), 3);
});
