import { DASH_COOLDOWN } from '../src/game/constants.js';
// Minimal DOM stub copied from tests/main.test.mjs (load-time only).
function makeCtx() { return new Proxy({}, { get: (_t, k) => (k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}) }); }
function makeElement(id = '') {
  const classes = new Set();
  const el = { id, children: [], style: {}, textContent: '', className: '', width: 0, height: 0,
    classList: { add: (...cs) => cs.forEach((c) => classes.add(c)), remove: (...cs) => cs.forEach((c) => classes.delete(c)),
      toggle: (c, f) => { if (f === undefined) { classes.has(c) ? classes.delete(c) : classes.add(c); } else if (f) classes.add(c); else classes.delete(c); },
      contains: (c) => classes.has(c) },
    addEventListener: (t, fn) => { (el._handlers ??= {})[t] = fn; }, click: () => el._handlers?.click?.(),
    focus: () => { globalThis.document.activeElement = el; }, blur: () => { if (globalThis.document.activeElement === el) globalThis.document.activeElement = undefined; },
    appendChild: (ch) => { el.children.push(ch); return ch; }, getContext: () => makeCtx(),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 600 }) };
  let innerHTML = '';
  Object.defineProperty(el, 'innerHTML', { get: () => innerHTML, set: (v) => { innerHTML = v; if (v === '') el.children = []; } });
  return el;
}
const byId = new Map(); const windowHandlers = {}; const docHandlers = {};
globalThis.document = { hidden: false, getElementById: (id) => (byId.get(id) ?? byId.set(id, makeElement(id)).get(id)),
  createElement: (t) => makeElement(t), addEventListener: (t, fn) => { docHandlers[t] = fn; } };
globalThis.window = { addEventListener: (t, fn) => { windowHandlers[t] = fn; } };
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
let fakeNow = 1000; globalThis.performance = { now: () => fakeNow };
let raf; globalThis.requestAnimationFrame = (fn) => { raf = fn; return 1; };
const { game, frame } = await import('../src/main.js');
const drive = (n = 1) => { for (let i = 0; i < n; i++) { fakeNow += 1000 / 60; frame(fakeNow); } };
byId.get('start-btn').click();
for (const stacks of [0, 1, 2, 4]) {
  game.boonCounts = stacks ? { 'swift-dash': stacks } : {};
  game.player.dashCd = 1.0;
  windowHandlers.keydown({ code: 'KeyP', preventDefault() {} });
  windowHandlers.keyup({ code: 'KeyP' });
  drive(1);
  const html = byId.get('pause-detail').innerHTML;
  const m = html.match(/Dash ([0-9.]+)s of ([0-9.]+)s/);
  console.log(`swift-dash x${stacks}: derived dashCd=${game.derivedStats().dashCd.toFixed(2)}s base=${DASH_COOLDOWN}s state=${game.state} -> pause shows "${m ? m[0] : '(no cooldown line)'}"`);
  windowHandlers.keydown({ code: 'KeyP', preventDefault() {} });
  windowHandlers.keyup({ code: 'KeyP' });
  drive(1);
}
