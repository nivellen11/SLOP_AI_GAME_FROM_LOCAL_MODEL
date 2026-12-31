// Q59 probe: first-run settings vs OS prefers-reduced-motion.
// Usage: node scripts/reduced-motion-q59-probe.mjs <os-reduce|os-no-preference|stored-wins>
// Prints the three settings button labels as main.js sets them at import.
const mode = process.argv[2] ?? 'os-reduce';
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
const reduce = mode === 'os-reduce';
globalThis.window = {
  addEventListener: () => {},
  matchMedia: (q) => ({ media: q, matches: q === '(prefers-reduced-motion: reduce)' && reduce, addEventListener() {}, removeEventListener() {} }),
};
const storeMap = new Map();
if (mode === 'stored-wins') {
  // Player explicitly chose full motion despite OS reduce.
  storeMap.set('emberlight.shake', JSON.stringify(true));
  storeMap.set('emberlight.reducedFx', JSON.stringify(false));
}
globalThis.localStorage = {
  getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
  setItem: (k, v) => storeMap.set(k, String(v)),
};
globalThis.performance = { now: () => 1000 };
globalThis.requestAnimationFrame = () => 1;
await import('../src/main.js');
console.log(`mode=${mode}`);
console.log(`mute=${byId.get('mute-btn').textContent}`);
console.log(`shake=${byId.get('shake-btn').textContent}`);
console.log(`fx=${byId.get('fx-btn').textContent}`);
