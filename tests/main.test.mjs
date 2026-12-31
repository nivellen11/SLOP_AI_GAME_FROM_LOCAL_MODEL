import { test } from 'node:test';
import assert from 'node:assert/strict';

// main.js touches the DOM at load time (elements, canvas, localStorage,
// performance, requestAnimationFrame), so stub all of it before importing,
// following the render/input test pattern. The game and frame loop under
// test are the real ones, not fakes.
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
    id,
    children: [],
    style: {},
    textContent: '',
    className: '',
    width: 0,
    height: 0,
    classList: {
      add: (...cs) => cs.forEach((c) => classes.add(c)),
      remove: (...cs) => cs.forEach((c) => classes.delete(c)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (classes.has(c)) classes.delete(c); else classes.add(c);
        } else if (force) classes.add(c); else classes.delete(c);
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
  hidden: false,
  getElementById: (id) => {
    if (!byId.has(id)) byId.set(id, makeElement(id));
    return byId.get(id);
  },
  createElement: (tag) => makeElement(tag),
  addEventListener: (type, fn) => { documentHandlers[type] = fn; },
};
const windowHandlers = {};
globalThis.window = {
  addEventListener: (type, fn) => { windowHandlers[type] = fn; },
};
const storeMap = new Map();
globalThis.localStorage = {
  getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
  setItem: (k, v) => storeMap.set(k, String(v)),
};
let fakeNow = 1000;
globalThis.performance = { now: () => fakeNow };
let rafCallback;
globalThis.requestAnimationFrame = (fn) => { rafCallback = fn; return 1; };

import { dailyDateKey, dailySeed } from '../src/game/daily.js';
import { formatShareText } from '../src/game/seed.js';

const { game, frame, resizeCanvas, toggleFullscreen } = await import('../src/main.js');
assert.equal(typeof rafCallback, 'function', 'main.js schedules its frame loop');

const drive = (frames) => {
  for (let i = 0; i < frames; i++) {
    fakeNow += 1000 / 60;
    frame(fakeNow);
  }
};

test('clearing a wave shows the boon overlay; clicking a card hides it', () => {
  byId.get('start-btn')._handlers.click();
  assert.equal(game.state, 'playing');
  assert.ok(byId.get('menu').classList.contains('hidden'), 'menu hidden once playing');

  drive(10);
  game.spawnQueue = [];
  game.enemies = [];
  for (let i = 0; i < 10 && game.state !== 'boon'; i++) drive(1);
  assert.equal(game.state, 'boon', 'empty spawn queue + no enemies enters boon state');

  // Regression pin: handleEvents used to call renderBoons() on waveclear
  // but never showOverlay('boon'), so the cards were filled while the
  // overlay stayed display:none — only the 1/2/3 keys worked.
  assert.ok(!byId.get('boon').classList.contains('hidden'), 'boon overlay is visible after waveclear');
  const cards = byId.get('boon-cards').children;
  assert.equal(cards.length, 3, 'three boon cards rendered');
  assert.equal(cards.length, game.offeredBoons.length, 'cards match the offered boons');
  for (const card of cards) {
    assert.match(card.className, /boon-card--(common|rare|epic)/, 'card carries its rarity class');
    assert.match(card.innerHTML, />\s*(common|rare|epic)\s*</i, 'card shows its rarity badge');
  }

  cards[0]._handlers.click();
  assert.equal(game.state, 'playing', 'picking a card starts the next wave');
  assert.equal(game.wave, 2);
  assert.ok(byId.get('boon').classList.contains('hidden'), 'boon overlay hides after a choice');
});

test('boon cards show current stack counts so diminishing returns are visible', () => {
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  // Pre-load stacks on every boon: a card for an offered boon must say how
  // many the player already holds, otherwise sqrt-stacking picks are blind.
  game.boonCounts = Object.fromEntries(
    ['wide-lantern', 'steady-flame', 'swift-dash', 'bright-pulse', 'ember-magnet', 'thorn-glow', 'vital-ember', 'heavy-lantern'].map((id) => [id, 2]),
  );
  game.spawnQueue = [];
  game.enemies = [];
  for (let i = 0; i < 10 && game.state !== 'boon'; i++) drive(1);
  assert.equal(game.state, 'boon');
  const cards = byId.get('boon-cards').children;
  assert.equal(cards.length, 3, 'three boon cards rendered');
  for (let i = 0; i < cards.length; i++) {
    assert.ok(cards[i].innerHTML.includes('Already held ×2'),
      `card ${i} shows its stack count, got: ${cards[i].innerHTML}`);
  }
  cards[0]._handlers.click();
  assert.equal(game.state, 'playing', 'picking a card starts the next wave');

  // With no stacks held, no card may claim one.
  game.boonCounts = {};
  game.spawnQueue = [];
  game.enemies = [];
  for (let i = 0; i < 10 && game.state !== 'boon'; i++) drive(1);
  assert.equal(game.state, 'boon');
  for (const card of byId.get('boon-cards').children) {
    assert.ok(!card.innerHTML.includes('Already held'), `no stack claim at 0 stacks, got: ${card.innerHTML}`);
  }
  byId.get('boon-cards').children[0]._handlers.click();
  assert.equal(game.state, 'playing', 'picking a card starts the next wave');
});

test('HUD synergy readout names active synergies only', () => {
  game.boonCounts = { 'thorn-glow': 1 };
  drive(1);
  assert.equal(byId.get('synergy').textContent, '', 'one pair member is not a synergy');
  game.boonCounts['wide-lantern'] = 1;
  drive(1);
  assert.equal(byId.get('synergy').textContent, '✦ Synergy: Sun Aura', 'pair active in HUD');
  game.boonCounts = {};
  drive(1);
  assert.equal(byId.get('synergy').textContent, '', 'readout clears with the pair');
});

test('boss HUD shows live boss HP and clears when no boss is alive', () => {
  // The only boss HP feedback used to be the small bar above the boss,
  // drawn in the world pass and then dimmed to 12% by the darkness
  // overlay whenever the boss is outside the lantern — during a 20+
  // pulse boss fight the player had no always-visible progress. The HUD
  // now carries the same numbers.
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  const bossEl = byId.get('boss');
  game.spawnQueue = [];
  game.enemies = [{
    type: 'warden', x: game.player.x + 200, y: game.player.y, radius: 30,
    hp: 60, maxHp: 60, speed: 0, damage: 2, seed: 0, spawnGrace: 0,
    touchCd: 0, dashHitId: 0,
  }];
  game.player.pulseCd = 99; game.player.flareCd = 99; game.player.sparkCd = 99; game.player.sunshotCd = 99; game.player.breakerCd = 99; // hold auto-attacks so the boss stays full-HP
  drive(1);
  assert.equal(bossEl.textContent, 'Boss · Warden 60/60', 'full-HP boss shown');
  game.enemies[0].hp = 33;
  drive(1);
  assert.equal(bossEl.textContent, 'Boss · Warden 33/60', 'boss HP tracks damage');
  game.enemies = [];
  drive(1);
  assert.equal(bossEl.textContent, '', 'boss readout clears with no boss alive');
  // Emptying the field cleared the wave: pick a card so the next test
  // (which shares this game) starts from 'playing' again.
  if (game.state === 'boon') {
    byId.get('boon-cards').children[0]._handlers.click();
    assert.equal(game.state, 'playing', 'picking a card starts the next wave');
  }
});

test('a dash queued while choosing a boon does not fire on the first step of the next wave', () => {
  // Regression pin: a Shift press queued while state is 'boon', paired with
  // a Digit1 press between frames, transitions to 'playing' inside frame()
  // *before* the fixed-step loop — so the end-of-frame consumeActions()
  // guard never saw the press as stale, and takeAction() fired it on the
  // first step of the new wave. Presses queued while not playing must be
  // dropped before the loop, like presses while paused (iteration 14).
  // (Pulse auto-triggers in the simulation, L-009; only dash is queued.)
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  game.spawnQueue = [];
  game.enemies = [];
  for (let i = 0; i < 10 && game.state !== 'boon'; i++) drive(1);
  assert.equal(game.state, 'boon');
  const waveBefore = game.wave;
  const keydown = (code) => windowHandlers.keydown({ code, preventDefault() {} });
  const keyup = (code) => windowHandlers.keyup({ code });
  keydown('ShiftLeft');
  keydown('Digit1');
  keyup('ShiftLeft');
  keyup('Digit1');
  drive(2);
  assert.equal(game.state, 'playing', 'boon choice starts the next wave');
  assert.equal(game.wave, waveBefore + 1);
  assert.equal(game.player.dashCd, 0, 'stale Shift must not dash on the first step');
  assert.equal(game.player.dashTime, 0, 'stale Shift must not start a dash on the first step');
});

test('pulse HUD mirrors the charge gate, not only the cooldown', () => {
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  const pulseEl = byId.get('pulse-cd');

  // Charge 0 stays 0 through a step (drain is floored), so the HUD must
  // say how much light is missing instead of "Pulse ready".
  game.player.pulseCd = 0;
  game.player.charge = 0;
  drive(1);
  assert.equal(pulseEl.textContent, 'Pulse needs 14% more light');

  // Cooldown still takes precedence over the charge gate.
  game.player.pulseCd = 1.5;
  game.player.charge = 100;
  drive(1);
  assert.equal(pulseEl.textContent, 'Pulse 1.5s');

  // Ready only when both gates pass.
  game.player.pulseCd = 0;
  game.player.charge = 100;
  drive(1);
  assert.equal(pulseEl.textContent, 'Pulse ready');
});

test('Q18: charge-loss HUD names the last major loss, else steady drain', () => {
  const lossEl = byId.get('charge-loss');
  game.lastChargeLoss = { kind: 'attack', amount: 14, attack: 'pulse', label: 'pulse' };
  drive(1);
  assert.match(lossEl.textContent, /^Last −\d+ \w/, `charge-loss shows a cause: ${lossEl.textContent}`);
  game.lastChargeLoss = null;
  game.enemies = []; game.spawnQueue = [];
  drive(1);
  assert.equal(lossEl.textContent, 'Draining', 'no major loss yet: passive drain is the only cause');
});

test('starting a run blurs the active button so Enter/Space cannot re-trigger it', () => {
  // A clicked button keeps keyboard focus in a browser, and Enter
  // activates a focused button on keydown — so after clicking
  // "Kindle the Lantern", pressing Enter mid-run would re-fire the click
  // and restart the game. startGame() must drop the focus instead.
  const fakeBtn = { blurred: false, blur() { this.blurred = true; } };
  globalThis.document.activeElement = fakeBtn;
  byId.get('start-btn')._handlers.click();
  assert.equal(fakeBtn.blurred, true, 'start blurs the focused button');
  assert.equal(game.state, 'playing', 'run still starts');
  globalThis.document.activeElement = undefined;
});

test('losing window focus pauses a run in play', () => {
  // Alt-tabbing mid-run must not leave the simulation running unattended
  // while the player is away; blur pauses (same path as P/Esc), and a
  // blur outside 'playing' must not pop the pause overlay over a boon
  // choice or the menu.
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  windowHandlers.blur();
  assert.equal(game.state, 'paused', 'blur pauses a run in play');
  assert.ok(!byId.get('pause').classList.contains('hidden'), 'pause overlay shown on blur');
  windowHandlers.blur();
  assert.equal(game.state, 'paused', 'a second blur does not resume or double-pause');
  // Resume via the real handler so the shared game is left playing.
  byId.get('resume-btn')._handlers.click();
  assert.equal(game.state, 'playing', 'resume button restores play');
});

test('hiding the tab pauses a run in play, like window blur', () => {
  // visibilitychange is the reliable signal for a hidden tab: blur is
  // not guaranteed on a tab switch, and requestAnimationFrame stopping
  // only delays the simulation — it does not pause it. Returning to a
  // live field with no warning is the same hazard blur handling fixes.
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  globalThis.document.hidden = true;
  documentHandlers.visibilitychange();
  assert.equal(game.state, 'paused', 'hiding pauses a run in play');
  assert.ok(!byId.get('pause').classList.contains('hidden'), 'pause overlay shown when hidden');
  documentHandlers.visibilitychange();
  assert.equal(game.state, 'paused', 'a repeated hidden event does not resume');
  byId.get('resume-btn')._handlers.click();
  assert.equal(game.state, 'playing', 'resume button restores play');
  globalThis.document.hidden = false;
});

test('pause detail dash total reflects Swift Dash, not the base cooldown', () => {
  // Swift Dash lowers the real dash cap via derivedStats(); the pause
  // detail used to print the base DASH_COOLDOWN (2.6s) regardless, so
  // with stacks it overstated how long the dash would be unavailable.
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  game.boonCounts = { 'swift-dash': 2 };
  game.player.dashCd = 1.0;
  windowHandlers.keydown({ code: 'KeyP', preventDefault() {} });
  windowHandlers.keyup({ code: 'KeyP' });
  drive(1);
  assert.equal(game.state, 'paused', 'P pauses a run in play');
  assert.match(byId.get('pause-detail').innerHTML, /Dash 1\.0s of 1\.1s/, 'pause detail shows the derived 1.1s cap at 2 stacks');
  assert.equal(game.derivedStats().dashCd.toFixed(1), '1.1', 'cap matches derivedStats');
  game.boonCounts = {};
  game.player.dashCd = 0; // leave the shared game clean for the next test
  byId.get('resume-btn')._handlers.click();
  assert.equal(game.state, 'playing', 'resume button restores play');
});

test('HUD shows enemies remaining, including those still queued to spawn', () => {
  // The spawn queue is invisible in the world (enemies appear on arena
  // edges, and only in light), so clearing the visible field gave no way
  // to tell whether the wave was about to end or more enemies were still
  // coming — the same always-visible-progress gap the boss HP readout
  // closed for boss fights.
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  const remainingEl = byId.get('remaining');
  const mk = (x, y) => ({ type: 'shade', x, y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  game.enemies = [mk(game.player.x + 200, game.player.y), mk(game.player.x - 200, game.player.y)];
  game.spawnQueue = ['shade', 'skitter', 'brute'];
  drive(1);
  assert.equal(remainingEl.textContent, 'Remaining 5', 'field enemies plus queued spawns');
  game.enemies = [];
  drive(1);
  assert.equal(remainingEl.textContent, 'Remaining 3', 'queued spawns still count once the field is empty');
  game.spawnQueue = [];
  for (let i = 0; i < 10 && game.state !== 'boon'; i++) drive(1);
  assert.equal(remainingEl.textContent, 'Remaining 0', 'readout reaches zero on wave clear');
  // Emptying the field cleared the wave: pick a card so the shared game
  // is left in 'playing' again.
  if (game.state === 'boon') {
    byId.get('boon-cards').children[0]._handlers.click();
    assert.equal(game.state, 'playing', 'picking a card starts the next wave');
  }
});

const queueDash = () => {
  windowHandlers.keydown({ code: 'ShiftLeft', preventDefault() {} });
  windowHandlers.keyup({ code: 'ShiftLeft' });
};

test('a dash queued while paused does not fire when the resume button is clicked', () => {
  // Regression pin: frame()'s wasPlaying guard only covers transitions
  // made inside a frame (P/Esc, Enter, boon digit). The resume *button*
  // transitions between frames, so a Shift queued while paused arrived at
  // a frame that already saw state 'playing' and fired on the first step.
  // (Pulse auto-triggers in the simulation, L-009; only dash is queued.)
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  windowHandlers.blur();
  assert.equal(game.state, 'paused', 'blur pauses a run in play');
  queueDash();
  byId.get('resume-btn')._handlers.click();
  assert.equal(game.state, 'playing', 'resume button restores play');
  drive(2);
  assert.equal(game.player.dashCd, 0, 'stale Shift must not dash on the first step after resume');
  assert.equal(game.player.dashTime, 0, 'stale Shift must not start a dash on the first step after resume');
});

test('a dash queued while paused does not fire when a restart button is clicked', () => {
  // Same between-frame hole via startGame(): a Shift queued while paused,
  // then a Restart click, used to fire on the first step of the fresh run.
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  windowHandlers.blur();
  assert.equal(game.state, 'paused', 'blur pauses a run in play');
  queueDash();
  byId.get('restart-btn')._handlers.click();
  assert.equal(game.state, 'playing', 'restart button starts a fresh run');
  drive(2);
  assert.equal(game.player.dashCd, 0, 'stale Shift must not dash on the first step of the new run');
  assert.equal(game.player.dashTime, 0, 'stale Shift must not start a dash on the first step of the new run');
});

test('a wave clear mid-frame does not burst steps on the next frame into play', () => {
  // Regression pin: the fixed-step loop breaks as soon as a step leaves
  // 'playing' (wave clear / death), but it used to leave `accumulator`
  // at >= STEP. That stale time then burst into up to 3 steps on the
  // first frame back in play (a 50ms frame clearing the wave left 2
  // extra steps for the next 1/60 frame). The leftover belonged to the
  // finished state and must be dropped.
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  game.spawnQueue = [];
  game.enemies = [];
  const tBefore = game.time;
  fakeNow += 50; // dt capped at 0.05: three steps' worth, wave clears on step 1
  frame(fakeNow);
  assert.equal(game.state, 'boon', 'wave clears on the first step');
  assert.equal(Math.round((game.time - tBefore) * 60), 1, 'only one step ran');
  byId.get('boon-cards').children[0]._handlers.click();
  assert.equal(game.state, 'playing', 'picking a card starts the next wave');
  const t0 = game.time;
  fakeNow += 1000 / 60;
  frame(fakeNow);
  assert.equal(Math.round((game.time - t0) * 60), 1,
    'next 1/60 frame runs exactly one step, not the stale accumulator burst');
});

test('settings buttons blur the active button so Enter/Space cannot re-trigger them', () => {
  // The menu settings buttons stay visible and focused after a click
  // (unlike Start/Restart, whose overlay hides and whose handler blurs),
  // so Enter (keydown activation) or Space (keyup activation) would
  // re-fire the click instead of starting a run or queuing a pulse.
  // Clicking either setting must drop the focus, as startGame() does.
  const fakeBtn = { blurred: false, blur() { this.blurred = true; } };
  globalThis.document.activeElement = fakeBtn;
  const muteTextBefore = byId.get('mute-btn').textContent;
  byId.get('mute-btn')._handlers.click();
  assert.equal(fakeBtn.blurred, true, 'mute click blurs the focused button');
  assert.notEqual(byId.get('mute-btn').textContent, muteTextBefore, 'mute still toggles');
  fakeBtn.blurred = false;
  byId.get('mute-btn')._handlers.click(); // restore the original setting
  assert.equal(fakeBtn.blurred, true, 'second mute click also blurs');
  assert.equal(byId.get('mute-btn').textContent, muteTextBefore, 'mute restored');
  const shakeTextBefore = byId.get('shake-btn').textContent;
  byId.get('shake-btn')._handlers.click();
  assert.equal(fakeBtn.blurred, true, 'shake click blurs the focused button');
  assert.notEqual(byId.get('shake-btn').textContent, shakeTextBefore, 'shake still toggles');
  byId.get('shake-btn')._handlers.click(); // restore the original setting
  assert.equal(byId.get('shake-btn').textContent, shakeTextBefore, 'shake restored');
  const fxTextBefore = byId.get('fx-btn').textContent;
  byId.get('fx-btn')._handlers.click();
  assert.equal(fakeBtn.blurred, true, 'effects click blurs the focused button');
  assert.notEqual(byId.get('fx-btn').textContent, fxTextBefore, 'effects still toggles');
  byId.get('fx-btn')._handlers.click(); // restore the original setting
  assert.equal(byId.get('fx-btn').textContent, fxTextBefore, 'effects restored');
  globalThis.document.activeElement = undefined;
});

test('a dash queued while choosing a boon does not fire when a card is clicked', () => {
  // Same between-frame hole via the boon-card click: a Shift queued while
  // state is 'boon', then a card click, used to fire on the first step of
  // the next wave (the keyboard path was fixed in iteration 57).
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  game.spawnQueue = [];
  game.enemies = [];
  for (let i = 0; i < 10 && game.state !== 'boon'; i++) drive(1);
  assert.equal(game.state, 'boon');
  const waveBefore = game.wave;
  queueDash();
  byId.get('boon-cards').children[0]._handlers.click();
  assert.equal(game.state, 'playing', 'picking a card starts the next wave');
  assert.equal(game.wave, waveBefore + 1);
  drive(2);
  assert.equal(game.player.dashCd, 0, 'stale Shift must not dash on the first step');
  assert.equal(game.player.dashTime, 0, 'stale Shift must not start a dash on the first step');
});

test('game over persists the best wave, and a shorter run does not lower it', () => {
  // GAME_DESIGN.md promises "Best score/wave persist in localStorage", but
  // the gameover handler only ever stored the best score. The best wave
  // must be persisted on death, shown in the final stats and in the HUD,
  // and kept as a maximum across runs.
  const killPlayerAtWave = (wave) => {
    byId.get('start-btn')._handlers.click();
    assert.equal(game.state, 'playing', 'fresh run starts');
    game.wave = wave;
    game.player.hp = 1;
    game.player.invuln = 0;
    game.player.dashTime = 0;
    game.player.pulseCd = 99; // hold the auto-pulse (L-009) so contact kills, not a knockback
    game.spawnQueue = ['shade'];
    game.enemies = [{
      type: 'shade', x: game.player.x, y: game.player.y, radius: 13, hp: 99,
      maxHp: 99, speed: 58, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
    }];
    for (let i = 0; i < 10 && game.state !== 'gameover'; i++) drive(1);
    assert.equal(game.state, 'gameover', `contact ends the run on wave ${wave}`);
  };

  killPlayerAtWave(7);
  assert.equal(JSON.parse(localStorage.getItem('emberlight.bestWave')), 7,
    'best wave stored on game over');
  assert.ok(byId.get('final-stats').textContent.includes('Best wave 7'),
    `final stats show the best wave, got: ${byId.get('final-stats').textContent}`);

  // A shorter run leaves the stored best wave untouched...
  killPlayerAtWave(3);
  assert.equal(JSON.parse(localStorage.getItem('emberlight.bestWave')), 7,
    'a shorter run does not lower the stored best wave');
  assert.ok(byId.get('final-stats').textContent.includes('Best wave 7'),
    'final stats still show the stored best wave');

  // ...and the next run's HUD shows it.
  byId.get('restart-btn-2')._handlers.click();
  assert.equal(game.state, 'playing', 'restart from game over starts a new run');
  drive(1);
  assert.equal(byId.get('best-wave').textContent, 'Best wave 7', 'HUD shows the stored best wave');
});

test('numpad 1/2/3 choose a boon, like the top-row number keys', () => {
  // frame() matched only Digit1-3: e.code distinguishes the numpad, so
  // Numpad1-3 fell through silently and numpad players had to reach for
  // the top row or the mouse to pick a boon.
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  game.spawnQueue = [];
  game.enemies = [];
  for (let i = 0; i < 10 && game.state !== 'boon'; i++) drive(1);
  assert.equal(game.state, 'boon');
  const waveBefore = game.wave;
  const offered = [...game.offeredBoons];
  const keydown = (code) => windowHandlers.keydown({ code, preventDefault() {} });
  const keyup = (code) => windowHandlers.keyup({ code });

  // Control: an unmapped numpad key must not pick anything.
  keydown('Numpad4'); keyup('Numpad4');
  drive(1);
  assert.equal(game.state, 'boon', 'Numpad4 picks no boon');
  assert.equal(game.wave, waveBefore);

  keydown('Numpad2'); keyup('Numpad2');
  drive(1);
  assert.equal(game.state, 'playing', 'Numpad2 starts the next wave');
  assert.equal(game.wave, waveBefore + 1, 'Numpad2 chose the second offer');
  assert.equal(game.boonCounts[offered[1]] ?? 0, 1, 'second offered boon was applied');
});

test('a new wave banner cancels the previous banner hide timer', () => {
  // Wave/boss banners hide via setTimeout, but the timers were untracked:
  // a banner scheduled by a previous run (e.g. a restart within the
  // 1400 ms window) fired after the new banner appeared and hid it
  // early. Showing a banner must cancel the pending hide of the old one.
  const scheduled = [];
  let nextId = 0;
  const realSetTimeout = globalThis.setTimeout;
  const realClearTimeout = globalThis.clearTimeout;
  globalThis.setTimeout = (cb, ms) => {
    const entry = { id: ++nextId, ms, cb, cleared: false };
    scheduled.push(entry);
    return entry.id;
  };
  globalThis.clearTimeout = (id) => {
    const entry = scheduled.find((e) => e.id === id);
    if (entry) entry.cleared = true;
  };
  try {
    byId.get('start-btn')._handlers.click();
    assert.equal(game.state, 'playing', 'fresh run starts');
    drive(1); // drains the 'wave' event -> first banner + hide timer
    assert.equal(scheduled.length, 1, 'first wave banner schedules a hide');
    assert.equal(scheduled[0].ms, 1400, 'wave banner lasts 1400 ms');
    assert.equal(byId.get('wave-banner').style.animationDuration, '1400ms',
      'banner animation spans the same lifetime as the hide timer');
    assert.equal(byId.get('wave-banner').style.animation, '',
      'banner animation is re-applied so it (re)starts on show');
    assert.ok(!byId.get('wave-banner').classList.contains('hidden'), 'first banner shown');

    // Force no world-event roll (rng >= WORLD_EVENT_CHANCE) so the boss
    // banner text below stays the plain form; world-event banner suffixes
    // are pinned by their own test.
    game.rng = () => 0.99;
    game.startWave(5); // a boss banner appears before the first hide fires
    drive(1);
    assert.equal(scheduled.length, 2, 'boss banner schedules its own hide');
    assert.equal(scheduled[1].ms, 1800, 'boss banner lasts 1800 ms');
    assert.equal(byId.get('wave-banner').style.animationDuration, '1800ms',
      'replacement boss banner restarts the animation at its own lifetime');
    assert.ok(scheduled[0].cleared,
      'previous banner hide timer is cancelled when a new banner shows');
    assert.equal(byId.get('wave-banner').textContent, '⚠ The Warden rises — Wave 5 ⚠');
    assert.ok(!byId.get('wave-banner').classList.contains('hidden'), 'new banner still shown');
  } finally {
    globalThis.setTimeout = realSetTimeout;
    globalThis.clearTimeout = realClearTimeout;
  }
});

test('numpad Enter starts a run like top-row Enter, and neither restarts mid-run', () => {
  // Same e.code gap as the numpad boon keys (iteration 77): frame()
  // matched only 'Enter', so NumpadEnter on the menu/game-over screen
  // silently did nothing and numpad users had to reach for the top row.
  const keydown = (code) => windowHandlers.keydown({ code, preventDefault() {} });
  const keyup = (code) => windowHandlers.keyup({ code });

  game.state = 'menu';
  keydown('NumpadEnter'); keyup('NumpadEnter');
  drive(1);
  assert.equal(game.state, 'playing', 'NumpadEnter starts a run from the menu');
  assert.equal(game.wave, 1, 'NumpadEnter started a fresh run');

  // Control: Enter mid-run must not restart the run.
  const waveMidRun = game.wave;
  keydown('NumpadEnter'); keyup('NumpadEnter');
  drive(1);
  assert.equal(game.state, 'playing', 'NumpadEnter mid-run does not leave play');
  assert.equal(game.wave, waveMidRun, 'NumpadEnter mid-run does not restart');

  // Top-row Enter still works, from the game-over state.
  game.state = 'gameover';
  keydown('Enter'); keyup('Enter');
  drive(1);
  assert.equal(game.state, 'playing', 'top-row Enter still starts a run');
  assert.equal(game.wave, 1, 'top-row Enter started a fresh run');
});

test('HUD pause button pauses a run in play, and only pauses', () => {
  // Pause was P/Esc only and the HUD had pointer-events:none, so a
  // mouse-only player could not pause mid-run. The HUD pause button must
  // pause (showing the pause overlay), must not resume when clicked again
  // while paused, and must blur the focused button like the other
  // transitions into/out of 'playing'.
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  const fakeBtn = { blurred: false, blur() { this.blurred = true; } };
  globalThis.document.activeElement = fakeBtn;
  byId.get('pause-btn')._handlers.click();
  assert.equal(game.state, 'paused', 'pause button pauses a run in play');
  assert.equal(fakeBtn.blurred, true, 'pause button blurs the focused button');
  assert.ok(!byId.get('pause').classList.contains('hidden'), 'pause overlay shown');
  byId.get('pause-btn')._handlers.click();
  assert.equal(game.state, 'paused', 'pause button does not resume a paused run');
  globalThis.document.activeElement = undefined;
  byId.get('resume-btn')._handlers.click();
  assert.equal(game.state, 'playing', 'Resume button still restores play');
});

test('Q02: pause shows grouped boons and a frozen ability snapshot, focuses Resume', () => {
  // Detail lives in pause, not the live HUD: held boons grouped by
  // purpose, pulse/dash snapshot frozen at pause time, and focus on
  // Resume so Enter/Space resumes without a mouse.
  assert.equal(game.state, 'playing', 'previous test left a run in play');
  game.boonCounts = { 'wide-lantern': 2, 'swift-dash': 1, 'thorn-glow': 1, sunburst: 3, 'no-such-boon': 5 };
  game.player.pulseCd = 1.7; game.player.dashCd = 0.4; game.player.charge = 50; game.player.hp = 3;
  windowHandlers.blur();
  assert.equal(game.state, 'paused', 'blur pauses');
  const detail = byId.get('pause-detail').innerHTML;
  assert.ok(detail.includes('Lantern &amp; pulse') || detail.includes('Lantern & pulse'), 'lantern group shown');
  assert.ok(detail.includes('Dash &amp; movement') || detail.includes('Dash & movement'), 'dash group shown');
  assert.ok(detail.includes('Burns &amp; pickups') || detail.includes('Burns & pickups'), 'burn group shown');
  assert.ok(detail.includes('Auto-attack evolutions') && detail.includes('Sunburst') && detail.includes('×3'), 'evolution group with stacks');
  assert.ok(!detail.includes('no-such-boon'), 'unknown boon ids are skipped');
  assert.ok(detail.includes('Pulse 1.7s') && detail.includes('Dash 0.4s'), 'ability timers snapshot at pause');
  assert.equal(globalThis.document.activeElement, byId.get('resume-btn'), 'focus moves to Resume');
  // Frozen: frames while paused must not re-render or advance the snapshot.
  drive(30);
  assert.equal(byId.get('pause-detail').innerHTML, detail, 'pause detail unchanged while paused');
  assert.equal(game.player.pulseCd, 1.7, 'simulation timers frozen while paused');
  byId.get('resume-btn')._handlers.click();
  assert.equal(game.state, 'playing', 'Resume restores play');
});

test('Q02: pause with no boons shows the empty-build hint, not groups', () => {
  assert.equal(game.state, 'playing');
  game.boonCounts = {};
  windowHandlers.blur();
  assert.equal(game.state, 'paused');
  const detail = byId.get('pause-detail').innerHTML;
  assert.ok(detail.includes('No boons yet'), 'empty-build hint shown');
  assert.ok(!detail.includes('Lantern') && !detail.includes('evolutions'), 'no empty boon groups rendered');
  byId.get('resume-btn')._handlers.click();
  assert.equal(game.state, 'playing', 'Resume restores play');
});

test('gamepad stick moves the player through the real frame loop', () => {
  byId.get('start-btn')._handlers.click();
  assert.equal(game.state, 'playing');
  const startX = game.player.x;
  const savedNavigator = globalThis.navigator;
  // Node's global navigator is getter-only, so define it instead of assigning.
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true, writable: true,
    value: { getGamepads: () => [{ connected: true, axes: [1, 0], buttons: [] }] },
  });
  try {
    drive(10);
  } finally {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, writable: true, value: savedNavigator });
  }
  assert.ok(game.player.x > startX, `stick east moved the player (${startX} -> ${game.player.x})`);
});

test('achievements unlock on wave, boss, elite and century kills, persist and toast', () => {
  // Achievements are presentation/persistence only (like best score): no
  // simulation change, but the list must persist across runs, render on
  // both the menu and game-over overlays, and toast once per unlock.
  const stored = () => JSON.parse(localStorage.getItem('emberlight.achievements') ?? '[]');
  localStorage.setItem('emberlight.achievements', JSON.stringify([]));
  byId.get('start-btn')._handlers.click();
  assert.equal(game.state, 'playing', 'fresh run starts');
  assert.deepEqual(stored(), [], 'starting a run does not unlock anything');

  game.startWave(10); // a boss wave: reaching wave 10, not 20/30 yet
  drive(1);
  assert.ok(stored().includes('wave-10'), 'wave 10 unlocks wave-10');
  assert.ok(!stored().includes('wave-20'), 'wave 10 does not unlock wave-20');
  const toast = byId.get('achievement-toast');
  assert.ok(!toast.classList.contains('hidden'), 'unlock shows the toast');
  assert.ok(toast.textContent.includes('Deep into the Dark'),
    `toast names the achievement, got: ${toast.textContent}`);
  assert.ok(byId.get('achievements-menu').textContent.includes('Deep into the Dark'),
    'menu lists the unlocked achievement');
  assert.ok(byId.get('achievements-gameover').textContent.includes('Deep into the Dark'),
    'game-over overlay lists the same achievement');

  // Duplicate wave events do not duplicate the stored id or re-toast.
  game.startWave(10);
  drive(1);
  assert.equal(stored().filter((id) => id === 'wave-10').length, 1, 'unlock is idempotent');

  const kill = (enemy) => {
    // Keep one spawn queued so the step does not wave-clear (which would
    // unlock 'untouched' and overwrite the toast under test).
    game.spawnQueue = ['shade'];
    game.enemies = [enemy];
    game.damageEnemy(enemy, 999);
    drive(1);
  };
  const mk = (type, elite = false) => ({
    type, x: game.player.x + 200, y: game.player.y, radius: 30, hp: 999, maxHp: 999,
    speed: 0, damage: 2, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, elite,
  });
  kill(mk('warden'));
  assert.ok(stored().includes('warden-slayer'), 'banishing a Warden unlocks warden-slayer');
  assert.ok(toast.textContent.includes('Warden Slayer'), 'toast names the boss achievement');

  kill(mk('shade', true));
  assert.ok(stored().includes('elite-slayer'), 'banishing an elite unlocks elite-slayer');

  game.kills = 99;
  kill(mk('shade'));
  assert.ok(stored().includes('century'), 'the 100th kill of a run unlocks century');
});

test('untouched achievement needs a damage-free wave clear', () => {
  localStorage.setItem('emberlight.achievements', JSON.stringify([]));
  const stored = () => JSON.parse(localStorage.getItem('emberlight.achievements') ?? '[]');
  byId.get('start-btn')._handlers.click();
  assert.equal(game.state, 'playing', 'fresh run starts');
  drive(1); // drain the wave 1 event, resetting the damage flag
  game.player.hp = 6;
  game.player.invuln = 0;
  game.player.dashTime = 0;
  assert.equal(game.hurtPlayer(1, game.player.x + 10, game.player.y), true, 'hit lands');
  drive(1);
  game.spawnQueue = [];
  game.enemies = [];
  for (let i = 0; i < 10 && game.state !== 'boon'; i++) drive(1);
  assert.equal(game.state, 'boon', 'damaged wave still clears');
  assert.ok(!stored().includes('untouched'), 'a wave taken damage does not unlock untouched');

  byId.get('boon-cards').children[0]._handlers.click();
  assert.equal(game.state, 'playing', 'boon pick starts the next wave');
  game.spawnQueue = [];
  game.enemies = [];
  for (let i = 0; i < 10 && game.state !== 'boon'; i++) drive(1);
  assert.equal(game.state, 'boon', 'clean wave clears');
  assert.ok(stored().includes('untouched'), 'a damage-free wave clear unlocks untouched');
  byId.get('boon-cards').children[0]._handlers.click();
  assert.equal(game.state, 'playing', 'left in play for later tests');
});

test('a world event is appended to the wave/boss banner and shown in the HUD', () => {
  // startWave() emits 'event' before 'wave'/'boss'; handleEvents() must put
  // the event on that same banner (not overwrite it with a second banner),
  // and updateHUD() must keep it visible for the whole wave.
  byId.get('start-btn')._handlers.click();
  assert.equal(game.state, 'playing', 'fresh run starts');
  const rolls = (values) => { let i = 0; return () => values[i++ % values.length]; };

  game.rng = rolls([0, 0.5]); // below chance, second pick: ember-storm
  game.startWave(4);
  drive(1);
  assert.equal(game.event, 'ember-storm', 'stubbed roll picks ember-storm');
  assert.equal(byId.get('wave-banner').textContent,
    'Wave 4 · 🔥 Ember storm: every banish drops an ember',
    'event is appended to the wave banner');
  assert.equal(byId.get('event').textContent,
    '🔥 Ember storm: every banish drops an ember', 'HUD keeps the event visible');

  game.rng = rolls([0, 0]); // below chance, first pick: fog-surge
  game.startWave(5);
  drive(1);
  assert.equal(byId.get('wave-banner').textContent,
    '⚠ The Warden rises — Wave 5 ⚠ · 🌫 Fog surge: lantern shrunk',
    'event is appended to the boss banner too');
  assert.equal(byId.get('event').textContent, '🌫 Fog surge: lantern shrunk');

  game.event = null;
  drive(1);
  assert.equal(byId.get('event').textContent, '', 'HUD readout clears when the event ends');
});

test('Daily Lantern starts today\'s UTC-seeded run and shows seed and streak', () => {
  // The daily is the one seeded run shared by every player today: the
  // button must start Game with dailySeed(new Date()) (not a random
  // seed), and the menu/HUD must show today's seed and stored streak.
  localStorage.setItem('emberlight.daily.v1', JSON.stringify(null));
  byId.get('daily-btn')._handlers.click();
  assert.equal(game.state, 'playing', 'daily button starts a run');
  assert.equal(game.seed, dailySeed(new Date()), 'run uses today\'s UTC seed');
  assert.equal(game.wave, 1, 'daily run starts at wave 1');
  assert.ok(byId.get('menu').classList.contains('hidden'), 'menu hidden once playing');
  const today = dailyDateKey(new Date());
  assert.ok(byId.get('daily-info').textContent.includes(`seed ${dailySeed(new Date())}`),
    `menu shows today's seed, got: ${byId.get('daily-info').textContent}`);
  assert.ok(byId.get('daily-info').textContent.includes(today), 'menu shows today\'s date');
  assert.ok(byId.get('daily').textContent.includes(`Daily ${today}`),
    `HUD shows the daily readout, got: ${byId.get('daily').textContent}`);
  assert.ok(byId.get('daily').textContent.includes(`streak ${0}`), 'HUD shows the stored streak');
});

test('daily game over records daily best and streak once per day', () => {
  // Two daily runs ending on the same UTC day: the first records a
  // streak of 1, the second may only improve today's best — the streak
  // must not count runs, it counts days.
  localStorage.setItem('emberlight.daily.v1', 'null');
  const killDailyRun = () => {
    byId.get('daily-btn')._handlers.click();
    assert.equal(game.state, 'playing', 'daily run starts');
    game.wave = 3;
    game.player.hp = 1;
    game.player.invuln = 0;
    game.player.dashTime = 0;
    game.player.pulseCd = 99; // hold the auto-pulse (L-009) so contact kills, not a knockback
    game.spawnQueue = ['shade'];
    game.enemies = [{
      type: 'shade', x: game.player.x, y: game.player.y, radius: 13, hp: 99,
      maxHp: 99, speed: 58, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
    }];
    for (let i = 0; i < 10 && game.state !== 'gameover'; i++) drive(1);
    assert.equal(game.state, 'gameover', 'contact ends the daily run');
    return game.score;
  };
  const today = dailyDateKey(new Date());
  const firstScore = killDailyRun();
  const first = JSON.parse(localStorage.getItem('emberlight.daily.v1'));
  assert.deepEqual(first, { version: 1, date: today, bestScore: firstScore, bestWave: 3, streak: 1 },
    'first daily game over records today\'s best and a streak of 1');
  assert.ok(byId.get('final-stats').textContent.includes(`Daily ${today} best ${firstScore} · streak 1`),
    `final stats show the daily record, got: ${byId.get('final-stats').textContent}`);

  const secondScore = killDailyRun();
  const second = JSON.parse(localStorage.getItem('emberlight.daily.v1'));
  assert.equal(second.streak, 1, 'a second same-day run does not extend the streak');
  assert.equal(second.bestWave, 3, 'daily best wave is a per-day maximum');
  assert.equal(second.bestScore, Math.max(firstScore, secondScore), 'daily best score is a per-day maximum');
});

test('seed form starts the typed seed, accepts a share line, rejects bad input', () => {
  // L-004: "Play a seed" must start Game with exactly the parsed seed —
  // not a random one, and not a run at all for garbage input. The form
  // submits on Enter, and the keyboard Enter path must not double-start.
  const stateBefore = game.state;
  byId.get('seed-input').value = 'not-a-seed';
  byId.get('seed-form')._handlers.submit({ preventDefault() {} });
  assert.equal(game.state, stateBefore, 'invalid seed starts no run');
  assert.ok(byId.get('seed-message').textContent.includes('0 to 2147483647'),
    `invalid seed explains the range, got: ${byId.get('seed-message').textContent}`);

  byId.get('seed-input').value = ' 424242 ';
  byId.get('seed-form')._handlers.submit({ preventDefault() {} });
  assert.equal(game.state, 'playing', 'valid seed starts a run');
  assert.equal(game.seed, 424242, 'run uses the typed seed');
  assert.equal(game.wave, 1, 'seed run starts at wave 1');
  assert.equal(byId.get('seed-message').textContent, '', 'valid seed clears the message');

  const shareLine = formatShareText({ seed: 777, wave: 5, score: 900, kills: 30, boonCounts: {} });
  byId.get('seed-input').value = shareLine;
  byId.get('seed-form')._handlers.submit({ preventDefault() {} });
  assert.equal(game.state, 'playing');
  assert.equal(game.seed, 777, 'a pasted share line starts its seed');
});

test('game over shows the seed and share text; the share button copies it', () => {
  // The seed is only replayable if it is shown: final stats carry it and
  // the share line (seed/wave/score/build) is what the button copies.
  const killRun = () => {
    byId.get('start-btn')._handlers.click();
    assert.equal(game.state, 'playing', 'fresh run starts');
    game.wave = 3;
    game.player.hp = 1;
    game.player.invuln = 0;
    game.player.dashTime = 0;
    game.player.pulseCd = 99; // hold the auto-pulse (L-009) so contact kills, not a knockback
    game.spawnQueue = ['shade'];
    game.enemies = [{
      type: 'shade', x: game.player.x, y: game.player.y, radius: 13, hp: 99,
      maxHp: 99, speed: 58, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
    }];
    for (let i = 0; i < 10 && game.state !== 'gameover'; i++) drive(1);
    assert.equal(game.state, 'gameover', 'contact ends the run');
  };
  killRun();
  assert.ok(byId.get('final-stats').textContent.includes(`Seed ${game.seed}`),
    `final stats show the run seed, got: ${byId.get('final-stats').textContent}`);
  const expected = formatShareText({
    seed: game.seed, wave: game.wave, score: game.score, kills: game.kills, boonCounts: game.boonCounts,
  });
  assert.equal(byId.get('share-text').textContent, expected, 'share line shows seed/wave/score/build');

  const savedNavigator = globalThis.navigator;
  const copied = [];
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true, writable: true,
    value: { clipboard: { writeText: (text) => { copied.push(text); return Promise.resolve(); } } },
  });
  try {
    byId.get('share-btn')._handlers.click();
  } finally {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, writable: true, value: savedNavigator });
  }
  assert.deepEqual(copied, [expected], 'share button copies the share line');
  assert.equal(byId.get('share-feedback').textContent, 'Copying…', 'copy is acknowledged');
});

test('game over banks Ashes under emberlight.meta.v1 and shows the banked count', () => {
  // L-005: every finished run banks Ashes (kills + cleared waves +
  // boss/elite banishes), the menu shows the banked total, and a
  // normal run takes meta bonuses while a Daily run takes none.
  localStorage.setItem('emberlight.meta.v1', 'null');
  byId.get('start-btn')._handlers.click();
  assert.equal(game.state, 'playing', 'fresh run starts');
  assert.equal(byId.get('meta-info').textContent, '🔥 Ashes banked: 0',
    'startGame re-renders the banked count from the cleared save');
  game.kills = 10;
  game.wave = 3; // two waves cleared
  game.player.hp = 1;
  game.player.invuln = 0;
  game.player.dashTime = 0;
  game.player.pulseCd = 99; // hold the auto-pulse (L-009) so contact kills, not a knockback
  game.spawnQueue = ['shade'];
  game.enemies = [{
    type: 'shade', x: game.player.x, y: game.player.y, radius: 13, hp: 99,
    maxHp: 99, speed: 58, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
  }];
  for (let i = 0; i < 10 && game.state !== 'gameover'; i++) drive(1);
  assert.equal(game.state, 'gameover', 'contact ends the run');
  // 10 kills * 1 + 2 cleared waves * 5 = 20 Ashes, first finished run.
  assert.deepEqual(JSON.parse(localStorage.getItem('emberlight.meta.v1')), {
    version: 1, ashes: 20,
    upgrades: { 'hardy-heart': 0, 'lantern-focus': 0, 'warm-braziers': 0, 'glass-lantern': 0, 'ember-greed': 0, 'echo-pulse': 0, 'arc-web': 0, 'ember-trail': 0, 'solar-crown': 0, 'glass-bloom': 0, 'comet-heart': 0, 'deep-coat': 0, 'sunpiercer': 0, 'sunburst': 0, 'counterflare': 0, 'sunlance': 0, 'sunshower': 0, 'suntether': 0, 'sunsnipe': 0, 'sunjavelin': 0, 'sunring': 0, 'suncross': 0, 'sunbackdraft': 0, 'sunflank': 0, 'sunarc': 0, 'sunx': 0, 'sunenvelop': 0, 'sunbreaker': 0, 'sunfarfall': 0, 'sunscour': 0, 'suntail': 0, 'sunwake': 0, 'sunpincer': 0, 'sundiamond': 0, 'sunsquare': 0, 'sunhex': 0, 'sunoctagon': 0, 'sunshell': 0, 'sunstar': 0, 'sunrhombus': 0, 'suncrescent': 0, 'suneclipse': 0, 'sundiagonal': 0, 'sunbroadside': 0, 'sunpolygon': 0, 'sunframe': 0, 'sunhexring': 0, 'sunoctring': 0, 'sundecagon': 0, 'sundodecagon': 0, 'suntetradecagon': 0, 'flicker-lantern': 0 },
    vows: { 'faster-dark': false, 'fragile-flame': false }, runs: 1,
  }, 'game over banks the earn math under META_KEY');
  assert.ok(byId.get('final-stats').textContent.includes('+20 Ashes (banked 20)'),
    `final stats report the banked Ashes, got: ${byId.get('final-stats').textContent}`);
  assert.equal(byId.get('meta-info').textContent, '🔥 Ashes banked: 20');

  // A stored Hardy Heart rank raises the next normal run's HP, but a
  // Daily run stays bonus-free even with the same save.
  localStorage.setItem('emberlight.meta.v1', JSON.stringify({
    version: 1, ashes: 20, upgrades: { 'hardy-heart': 2, 'lantern-focus': 0, 'warm-braziers': 0 }, runs: 1,
  }));
  byId.get('restart-btn-2')._handlers.click();
  assert.equal(game.player.maxHp, 8, 'normal run takes the meta HP bonus');
  byId.get('daily-btn')._handlers.click();
  assert.equal(game.player.maxHp, 6, 'Daily run takes no meta bonuses');
});

test('game over records the run in the Hall of Records, ranked, with a menu toggle', () => {
  // L-006: every finished run is offered to the top-10 table under
  // RECORDS_KEY (score/wave/seed/kills/build/date), the game-over
  // screen shows it and flags a run that made it, and the menu toggle
  // shows the same table.
  const killRun = ({ score, wave, kills, boonCounts }) => {
    byId.get('start-btn')._handlers.click();
    assert.equal(game.state, 'playing', 'fresh run starts');
    game.score = score;
    game.wave = wave;
    game.kills = kills;
    game.boonCounts = boonCounts;
    game.player.hp = 1;
    game.player.invuln = 0;
    game.player.dashTime = 0;
    game.player.pulseCd = 99; // hold the auto-pulse (L-009) so contact kills, not a knockback
    game.spawnQueue = ['shade'];
    game.enemies = [{
      type: 'shade', x: game.player.x, y: game.player.y, radius: 13, hp: 99,
      maxHp: 99, speed: 58, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
    }];
    for (let i = 0; i < 10 && game.state !== 'gameover'; i++) drive(1);
    assert.equal(game.state, 'gameover', 'contact ends the run');
  };

  localStorage.setItem('emberlight.records.v1', 'null');
  killRun({ score: 1234, wave: 3, kills: 5, boonCounts: { 'bright-pulse': 2, 'wide-lantern': 1 } });
  const first = JSON.parse(localStorage.getItem('emberlight.records.v1'));
  assert.deepEqual(first, {
    version: 1,
    entries: [{
      score: 1234, wave: 3, seed: game.seed, kills: 5,
      boonCounts: { 'bright-pulse': 2, 'wide-lantern': 1 }, date: dailyDateKey(new Date()),
    }],
  }, 'first finished run is recorded with seed, build and date');
  assert.ok(byId.get('records-gameover').textContent.includes('#1 Score 1234 · Wave 3'),
    `game-over table shows the run, got: ${byId.get('records-gameover').textContent}`);
  assert.ok(byId.get('records-gameover').textContent.includes('✦ ×2'),
    'game-over table shows the build as icons');
  assert.ok(byId.get('records-gameover').textContent.includes('★ New Hall of Records entry!'),
    'a run that makes the table is flagged on game over');

  killRun({ score: 100, wave: 2, kills: 1, boonCounts: {} });
  const second = JSON.parse(localStorage.getItem('emberlight.records.v1'));
  assert.deepEqual(second.entries.map((e) => e.score), [1234, 100],
    'the lower run ranks behind the earlier leader');
  assert.ok(byId.get('records-menu').textContent.indexOf('#1 Score 1234')
    < byId.get('records-menu').textContent.indexOf('#2 Score 100'),
    'menu table is ranked the same way');

  // The menu toggle hides the table again on a second click. (The stub
  // elements do not parse the HTML class attribute, so set the initial
  // hidden state the markup declares — pinned by tests/ui.test.mjs.)
  byId.get('records-menu').classList.add('hidden');
  assert.ok(byId.get('records-menu').classList.contains('hidden'), 'records hidden until toggled');
  byId.get('records-btn')._handlers.click();
  assert.ok(!byId.get('records-menu').classList.contains('hidden'), 'toggle shows the records');
  byId.get('records-btn')._handlers.click();
  assert.ok(byId.get('records-menu').classList.contains('hidden'), 'toggle hides the records again');
});

test('Hearth buys upgrades with banked Ashes and explains a failed buy', () => {
  // L-010: the Hearth is the first spend for Ashes. A buy deducts the
  // escalating cost and raises the rank in the persisted meta save; an
  // unaffordable buy changes nothing and says why.
  localStorage.setItem('emberlight.meta.v1', JSON.stringify({
    version: 1, ashes: 15, upgrades: { 'hardy-heart': 0, 'lantern-focus': 0, 'warm-braziers': 0 }, runs: 2,
  }));
  byId.get('hearth-btn')._handlers.click();
  assert.ok(!byId.get('hearth').classList.contains('hidden'), 'hearth overlay shows');
  assert.ok(byId.get('menu').classList.contains('hidden'), 'menu hides behind the hearth');
  assert.equal(byId.get('hearth-balance').textContent, '🔥 Ashes: 15 · 2 runs banked');
  assert.ok(byId.get('hearth-next').textContent.includes('Hardy Heart rank 1 for 🔥 10'),
    `next-unlock hint names the cheapest rank, got: ${byId.get('hearth-next').textContent}`);
  const cards = byId.get('hearth-list').children;
  assert.equal(cards.length, 45, 'Q08: 43 META_UPGRADES cards (nine legacy polygon unlocks replaced by Sunpolygon) + 2 Trial vow toggles');
  assert.ok(cards[0].textContent.includes('Hardy Heart') && cards[0].textContent.includes('🔥 10'),
    `first card shows the name and rank-1 cost, got: ${cards[0].textContent}`);
  assert.ok(cards[3].textContent.includes('Glass Lantern') && cards[3].textContent.includes('🔥 30'),
    `fourth card is the Glass Lantern unlock, got: ${cards[3].textContent}`);
  assert.equal(cards[0].disabled, false, 'affordable card is enabled');

  cards[0]._handlers.click();
  assert.deepEqual(JSON.parse(localStorage.getItem('emberlight.meta.v1')), {
    version: 1, ashes: 5, runs: 2,
    upgrades: { 'hardy-heart': 1, 'lantern-focus': 0, 'warm-braziers': 0, 'glass-lantern': 0, 'ember-greed': 0, 'echo-pulse': 0, 'arc-web': 0, 'ember-trail': 0, 'solar-crown': 0, 'glass-bloom': 0, 'comet-heart': 0, 'deep-coat': 0, 'sunpiercer': 0, 'sunburst': 0, 'counterflare': 0, 'sunlance': 0, 'sunshower': 0, 'suntether': 0, 'sunsnipe': 0, 'sunjavelin': 0, 'sunring': 0, 'suncross': 0, 'sunbackdraft': 0, 'sunflank': 0, 'sunarc': 0, 'sunx': 0, 'sunenvelop': 0, 'sunbreaker': 0, 'sunfarfall': 0, 'sunscour': 0, 'suntail': 0, 'sunwake': 0, 'sunpincer': 0, 'sundiamond': 0, 'sunsquare': 0, 'sunhex': 0, 'sunoctagon': 0, 'sunshell': 0, 'sunstar': 0, 'sunrhombus': 0, 'suncrescent': 0, 'suneclipse': 0, 'sundiagonal': 0, 'sunbroadside': 0, 'sunpolygon': 0, 'sunframe': 0, 'sunhexring': 0, 'sunoctring': 0, 'sundecagon': 0, 'sundodecagon': 0, 'suntetradecagon': 0, 'flicker-lantern': 0 },
    vows: { 'faster-dark': false, 'fragile-flame': false },
  }, 'buy deducts 10 Ashes and raises Hardy Heart to rank 1');
  assert.ok(byId.get('hearth-message').textContent.includes('rank 1'),
    'buy confirms the new rank');
  assert.equal(byId.get('meta-info').textContent, '🔥 Ashes banked: 5', 'menu readout follows the buy');

  // Rank 2 costs 25 but only 5 Ashes remain: no purchase, and the reason
  // is shown instead of a dead click. The cheapest rank (Lantern Focus
  // rank 1, 🔥 10) is also short by 5, so the hint shows that shortfall.
  byId.get('hearth-list').children[0]._handlers.click();
  assert.equal(JSON.parse(localStorage.getItem('emberlight.meta.v1')).ashes, 5,
    'unaffordable buy deducts nothing');
  assert.equal(JSON.parse(localStorage.getItem('emberlight.meta.v1')).upgrades['hardy-heart'], 1,
    'unaffordable buy raises no rank');
  assert.ok(byId.get('hearth-message').textContent.includes('costs 🔥 25'),
    `failed buy explains the shortfall, got: ${byId.get('hearth-message').textContent}`);
  assert.ok(byId.get('hearth-next').textContent.includes('earn 5 more Ashes'),
    'next-unlock hint shows the shortfall to the cheapest rank');

  byId.get('hearth-back-btn')._handlers.click();
  assert.ok(byId.get('hearth').classList.contains('hidden'), 'back hides the hearth');
  assert.ok(!byId.get('menu').classList.contains('hidden'), 'back returns to the menu');
  localStorage.setItem('emberlight.meta.v1', 'null');
});

test('Hearth Trial vows toggle free and show in the HUD during a run', () => {
  localStorage.setItem('emberlight.meta.v1', JSON.stringify({ version: 1, ashes: 0, upgrades: {}, vows: {}, runs: 0 }));
  byId.get('hearth-btn')._handlers.click();
  const cards = byId.get('hearth-list').children;
  assert.ok(cards[43].textContent.includes('Trial: Faster Dark') && cards[43].textContent.includes('not vowed'),
    `vow card follows the upgrades, got: ${cards[43].textContent}`);
  cards[43]._handlers.click();
  assert.equal(JSON.parse(localStorage.getItem('emberlight.meta.v1')).vows['faster-dark'], true, 'vow persists');
  assert.ok(byId.get('hearth-message').textContent.includes('Faster Dark vowed'));
  byId.get('hearth-back-btn')._handlers.click();
  byId.get('start-btn')._handlers.click();
  assert.ok(byId.get('vow').textContent.includes('Faster Dark') && byId.get('vow').textContent.includes('Score ×1.25'),
    `HUD shows the active vow and multiplier, got: ${byId.get('vow').textContent}`);
  assert.equal(game.player.maxHp, 6, 'Faster Dark costs no HP');
  assert.ok(game.metaBonuses.drainMult > 1, 'drain multiplier applied to the run');
  game.state = 'menu';
  localStorage.setItem('emberlight.meta.v1', 'null');
});

test('Hearth focus moves with arrows/D-pad and A buys, B returns', () => {
  // The shop must be fully navigable without a mouse: arrow keys (and
  // D-pad rising edges) move focus, PadA activates the focused card,
  // PadB closes. Enter while the Hearth is open must not start a run.
  game.state = 'menu'; // previous test left a run on the game-over screen
  localStorage.setItem('emberlight.meta.v1', JSON.stringify({
    version: 1, ashes: 30, upgrades: { 'hardy-heart': 0, 'lantern-focus': 0, 'warm-braziers': 0 }, runs: 0,
  }));
  byId.get('hearth-btn')._handlers.click();
  const cards = byId.get('hearth-list').children;
  assert.equal(document.activeElement, cards[0], 'opening focuses the first card');
  const keydown = (code) => windowHandlers.keydown({ code, preventDefault() {} });
  const keyup = (code) => windowHandlers.keyup({ code });

  keydown('ArrowDown'); keyup('ArrowDown');
  drive(1);
  assert.equal(document.activeElement, cards[1], 'ArrowDown moves focus to the second card');

  // Enter with the Hearth open must not start a run (state stays menu).
  keydown('Enter'); keyup('Enter');
  drive(1);
  assert.equal(game.state, 'menu', 'Enter over the Hearth starts no run');
  assert.ok(!byId.get('hearth').classList.contains('hidden'), 'Enter leaves the Hearth open');

  // A gamepad press: button 0 (A) on a rising edge activates the
  // focused card — Lantern Focus rank 1 for 🔥 10.
  const savedNavigator = globalThis.navigator;
  const pad = { pressed: false };
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true, writable: true,
    value: { getGamepads: () => [{ connected: true, axes: [0, 0], buttons: [pad, { pressed: false }] }] },
  });
  try {
    pad.pressed = true;
    drive(1);
    assert.equal(JSON.parse(localStorage.getItem('emberlight.meta.v1')).upgrades['lantern-focus'], 1,
      'PadA buys the focused upgrade');
    pad.pressed = false;
    drive(1); // release so B is a fresh rising edge
    // PadDown moves focus, then B (button 1) closes the Hearth.
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true, writable: true,
      value: { getGamepads: () => [{ connected: true, axes: [0, 0], buttons: [{ pressed: false }, { pressed: true }] }] },
    });
    drive(1);
  } finally {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, writable: true, value: savedNavigator });
  }
  assert.ok(byId.get('hearth').classList.contains('hidden'), 'PadB returns to the menu');
  assert.ok(!byId.get('menu').classList.contains('hidden'), 'menu shows again after PadB');
  localStorage.setItem('emberlight.meta.v1', 'null');
});

test('Hearth buys a boon unlock, which then reaches the next normal run', () => {
  // L-011: Glass Lantern is a one-time 🔥 30 buy, not a ranked bonus. The
  // unlock persists in the meta save, the card shows UNLOCKED, and a
  // normal start passes it to Game.startGame() while a Daily run does not.
  game.state = 'menu';
  localStorage.setItem('emberlight.meta.v1', JSON.stringify({
    version: 1, ashes: 30, upgrades: { 'hardy-heart': 0, 'lantern-focus': 0, 'warm-braziers': 0 }, runs: 0,
  }));
  byId.get('hearth-btn')._handlers.click();
  const glassCard = byId.get('hearth-list').children[3];
  assert.ok(glassCard.textContent.includes('Glass Lantern'), 'glass unlock card is fourth');
  glassCard._handlers.click();
  const saved = JSON.parse(localStorage.getItem('emberlight.meta.v1'));
  assert.equal(saved.ashes, 0, 'unlock deducts its single cost');
  assert.equal(saved.upgrades['glass-lantern'], 1, 'unlock sets rank 1');
  assert.ok(byId.get('hearth-message').textContent.includes('Glass Lantern unlocked'),
    `buy confirms the unlock, got: ${byId.get('hearth-message').textContent}`);
  assert.ok(byId.get('hearth-list').children[3].textContent.includes('UNLOCKED'),
    'bought unlock card shows UNLOCKED instead of a cost');
  // A second click is a max-rank rejection, not a double charge.
  byId.get('hearth-list').children[3]._handlers.click();
  assert.equal(JSON.parse(localStorage.getItem('emberlight.meta.v1')).ashes, 0);
  assert.ok(byId.get('hearth-message').textContent.includes('already at max rank'));

  byId.get('hearth-back-btn')._handlers.click();
  byId.get('start-btn')._handlers.click();
  assert.deepEqual([...game.unlockedBoons], ['glass-lantern'],
    'normal run starts with the unlocked boon in its pool');
  byId.get('daily-btn')._handlers.click();
  assert.deepEqual([...game.unlockedBoons], [], 'Daily runs keep the classic pool');
  localStorage.setItem('emberlight.meta.v1', 'null');
});

test('full-window resize sizes the backing store; fullscreen toggles the stage', () => {
  // L-007: main.js must size the canvas from its CSS box at load and on
  // resize (the renderer's letterbox keeps the world undistorted), and
  // F / the button must enter and exit stage fullscreen.
  const canvas = byId.get('game');
  canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 960, height: 600 });
  resizeCanvas();
  assert.equal(canvas.width, 960, 'arena-sized CSS box gives the arena backing store');
  assert.equal(canvas.height, 600);
  canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1920, height: 600 });
  window.devicePixelRatio = 2;
  resizeCanvas();
  assert.equal(canvas.width, 3840, 'wide CSS box at DPR 2 gives a 3840x1200 backing store');
  assert.equal(canvas.height, 1200);
  window.devicePixelRatio = undefined;

  const stage = byId.get('stage');
  let requested = false;
  stage.requestFullscreen = () => { requested = true; globalThis.document.fullscreenElement = stage; return Promise.resolve(); };
  globalThis.document.fullscreenElement = null;
  toggleFullscreen();
  assert.ok(requested, 'fullscreen request goes to the stage');
  assert.ok(byId.get('fullscreen-btn').textContent.includes('Exit fullscreen'), 'label flips while fullscreen');
  let exited = false;
  globalThis.document.exitFullscreen = () => { exited = true; globalThis.document.fullscreenElement = null; return Promise.resolve(); };
  toggleFullscreen();
  assert.ok(exited, 'second toggle exits fullscreen');
  globalThis.document.exitFullscreen = undefined;
  globalThis.document.fullscreenElement = undefined;
});
