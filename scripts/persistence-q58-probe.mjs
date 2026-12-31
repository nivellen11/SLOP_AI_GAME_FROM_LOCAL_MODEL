// Q58 probe: damaged/legacy localStorage values for the ad-hoc reads in
// main.js (best/bestWave/settings), which unlike meta/records/daily are
// not sanitized. Run: node scripts/persistence-q58-probe.mjs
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
const documentHandlers = {};
globalThis.document = {
  hidden: false, activeElement: undefined,
  getElementById: (id) => { if (!byId.has(id)) byId.set(id, makeElement(id)); return byId.get(id); },
  createElement: (tag) => makeElement(tag),
  addEventListener: (type, fn) => { documentHandlers[type] = fn; },
};
const windowHandlers = {};
globalThis.window = { addEventListener: (type, fn) => { windowHandlers[type] = fn; } };
const storeMap = new Map();
// Damaged saves: JSON strings that parse to non-boolean / non-count types.
storeMap.set('emberlight.muted', JSON.stringify('false')); // string: truthy
storeMap.set('emberlight.shake', JSON.stringify('false')); // string: truthy
storeMap.set('emberlight.reducedFx', JSON.stringify('false')); // string: truthy
storeMap.set('emberlight.best', JSON.stringify('abc')); // non-numeric
storeMap.set('emberlight.bestWave', JSON.stringify(-5)); // negative count
globalThis.localStorage = {
  getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
  setItem: (k, v) => storeMap.set(k, String(v)),
};
let fakeNow = 1000;
globalThis.performance = { now: () => fakeNow };
globalThis.requestAnimationFrame = () => 1;

const { game, frame } = await import('../src/main.js');
const drive = (n) => { for (let i = 0; i < n; i++) { fakeNow += 1000 / 60; frame(fakeNow); } };

console.log('initial settings UI (all stored as string "false"):');
console.log('  muteBtn :', byId.get('mute-btn').textContent);
console.log('  shakeBtn:', byId.get('shake-btn').textContent);
console.log('  fxBtn   :', byId.get('fx-btn').textContent);

byId.get('start-btn')._handlers.click();
drive(1);
console.log('HUD after start: best =', JSON.stringify(byId.get('best').textContent),
  '| best-wave =', JSON.stringify(byId.get('best-wave').textContent));

// Force a game over with a known score.
game.score = 1234; game.wave = 3;
game.player.hp = 1; game.player.invuln = 0; game.player.dashTime = 0; game.player.pulseCd = 99;
game.spawnQueue = ['shade'];
game.enemies = [{ type: 'shade', x: game.player.x, y: game.player.y, radius: 13, hp: 99, maxHp: 99, speed: 58, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 }];
for (let i = 0; i < 10 && game.state !== 'gameover'; i++) drive(1);
console.log('state:', game.state);
console.log('final-stats:', byId.get('final-stats').textContent);
console.log('stored best    :', storeMap.get('emberlight.best'));
console.log('stored bestWave:', storeMap.get('emberlight.bestWave'));
