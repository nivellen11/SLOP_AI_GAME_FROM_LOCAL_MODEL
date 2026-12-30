import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = (p) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8');
const html = read('../index.html');
const css = read('../styles.css');
const main = read('../src/main.js');

// UI design pass (iteration 90): CSS/DOM regrouping only. Every HUD id
// and its document order are what updateHUD() and the main tests drive,
// so regrouping must not rename, drop, or reorder them.
test('HUD ids are preserved in order and grouped into four panels', () => {
  const ids = ['hp', 'charge-fill', 'charge', 'wave', 'score', 'kills', 'best', 'best-wave',
    'pulse-cd', 'dash-cd', 'boss', 'remaining', 'pause-btn'];
  const positions = ids.map((id) => html.indexOf(`id="${id}"`));
  assert.ok(positions.every((p) => p >= 0), 'every HUD id still present in index.html');
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b), 'HUD ids keep their original order');
  assert.equal((html.match(/class="hud-group /g) ?? []).length, 4, 'four hud-group panels');
  const hud = html.slice(html.indexOf('id="hud"'), html.indexOf('id="wave-banner"'));
  for (const cls of ['hud-group--vitals', 'hud-group--run', 'hud-group--abilities', 'hud-group--field']) {
    assert.ok(hud.includes(cls), `HUD group ${cls} present`);
  }
});

test('overlays and buttons share one panel treatment', () => {
  assert.match(css, /\.overlay\s*\{[^}]*border: 1px solid/, 'overlays get a gold-rimmed border');
  assert.match(css, /\.overlay h2\s*\{[^}]*letter-spacing/, 'overlay headings share the gold hierarchy');
  assert.match(css, /button:focus-visible\s*\{[^}]*outline: 2px solid var\(--gold\)/, 'keyboard focus is visible');
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/, 'hover lift is disabled for reduced motion');
});

test('wave/boss banner fades and slides in, holds, then fades out', () => {
  // The banner used to appear at full opacity and vanish instantly when
  // its hide timer fired. banner-life spans exactly the hide duration
  // (main.js sets animationDuration from the same duration argument),
  // sliding in from above and fading out at the end.
  assert.match(css, /\.wave-banner\s*\{[^}]*animation: banner-life/, 'banner runs the banner-life animation');
  assert.match(css, /@keyframes banner-life\s*\{[^}]*0%\s*\{[^}]*opacity: 0/, 'banner starts invisible');
  assert.match(css, /@keyframes banner-life[\s\S]*?calc\(-50% - 16px\)/, 'banner slides in from above its rest position');
  assert.match(css, /@keyframes banner-life[\s\S]*?100%\s*\{[^}]*opacity: 0/, 'banner fades out before the hide timer fires');
  assert.ok(main.includes('style.animationDuration = `${duration}ms`'),
    'animation duration is synced with the hide timer duration');
  assert.ok(main.includes('void els.waveBanner.offsetWidth'),
    'showing a banner forces a reflow so a replacement banner restarts the animation');
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.ok(reduced.includes('.wave-banner') && reduced.includes('animation: none'),
    'banner animation is disabled for reduced motion');
});

test('achievements render on menu and game-over, with a toast and cue', () => {
  // Persistence lives in main.js (like best score/wave): the toast and
  // both overlay lists need real ids in index.html, and the unlock path
  // must persist under its own key and play a cue.
  for (const id of ['achievement-toast', 'achievements-menu', 'achievements-gameover']) {
    assert.ok(html.includes(`id="${id}"`), `index.html has #${id}`);
  }
  assert.ok(main.includes("ACHIEVEMENT_KEY = 'emberlight.achievements'"),
    'main.js defines the persisted achievement key');
  assert.ok(main.includes('store.get(ACHIEVEMENT_KEY') && main.includes('store.set(ACHIEVEMENT_KEY'),
    'main.js loads and persists the achievement list');
  assert.ok(main.includes("audio.play('achievement')"), 'unlocks play the achievement cue');
  assert.match(css, /\.achievement-toast\s*\{/, 'toast is styled');
  assert.match(css, /\.achievements\s*\{/, 'overlay lists are styled');
});

test('Daily Lantern button, menu readout and HUD readout are wired', () => {
  // L-003: the daily seed/streak are presentation over src/game/daily.js;
  // index.html needs the button and both readouts, and main.js must seed
  // the run from the UTC date and record the result under its own key.
  for (const id of ['daily-btn', 'daily-info', 'daily']) {
    assert.ok(html.includes(`id="${id}"`), `index.html has #${id}`);
  }
  assert.ok(main.includes("from './game/daily.js'"), 'main.js imports the pure daily module');
  assert.ok(main.includes("DAILY_KEY, dailyDateKey, dailySeed, recordDailyResult"), 'main.js uses the daily seed and record rules');
  assert.ok(main.includes("$('daily-btn').addEventListener('click'"), 'daily button has a click handler');
  assert.ok(main.includes('function startDaily()'), 'startDaily derives the seed from today\'s UTC date');
  assert.ok(main.includes("store.set(DAILY_KEY, record)"), 'daily game overs persist the daily record');
  assert.match(css, /\.daily-info\s*\{/, 'daily readout is styled');
});

test('seed import and game-over share line are wired', () => {
  // L-004: the menu seed form and the game-over share line are
  // presentation over src/game/seed.js — both need real ids, main.js
  // must parse the input and format/copy the share line, and the CSS
  // must style them like the daily readout.
  for (const id of ['seed-form', 'seed-input', 'seed-btn', 'seed-message', 'share-text', 'share-btn', 'share-feedback']) {
    assert.ok(html.includes(`id="${id}"`), `index.html has #${id}`);
  }
  assert.ok(main.includes("from './game/seed.js'"), 'main.js imports the pure seed module');
  assert.ok(main.includes('MAX_SEED, formatShareText, parseSeed'), 'main.js uses the seed parse/format rules');
  assert.ok(main.includes("els.seedForm.addEventListener('submit'"), 'seed form has a submit handler');
  assert.ok(main.includes("document.activeElement !== els.seedInput"),
    'keyboard Enter does not start a random run while the seed input is focused');
  assert.ok(main.includes("$('share-btn').addEventListener('click'"), 'share button has a click handler');
  assert.ok(main.includes('clipboard.writeText(lastShareText)'), 'share button copies the share line');
  assert.match(css, /\.seed-form\s*\{/, 'seed form is styled');
  assert.match(css, /\.share-text\s*\{/, 'share line is styled');
  assert.match(css, /\.overlay\s*\{[^}]*justify-content: safe center/, 'overlays use safe centering');
  assert.match(css, /\.overlay\s*\{[^}]*overflow-y: auto/, 'tall overlay content scrolls instead of clipping');
});

test('meta Ashes readout and banking are wired', () => {
  // L-005: the banked-Ashes readout lives on the menu, main.js persists
  // under META_KEY via the pure rules in src/game/meta.js, banks on
  // game over, and exempts Daily runs from bonuses (they still bank).
  assert.ok(html.includes('id="meta-info"'), 'index.html has #meta-info');
  assert.ok(main.includes("from './game/meta.js'"), 'main.js imports the pure meta module');
  assert.ok(main.includes('ashesForRun') && main.includes('bankRun(store.get(META_KEY'),
    'game over banks Ashes under META_KEY');
  assert.ok(main.includes('dailyKey ? {} : metaBonuses(meta)'),
    'Daily runs take no meta bonuses; normal runs do');
  assert.ok(main.includes('dailyKey ? [] : unlockedBoons(meta)'),
    'Daily runs keep the classic boon pool; normal runs take Hearth unlocks');
  assert.match(css, /\.meta-info\s*\{/, 'meta readout is styled');
});

test('Hearth overlay, buy cards and purchase flow are wired', () => {
  // L-010: the Hearth is presentation over src/game/meta.js's pure buy
  // rules; index.html needs the button and overlay, main.js must buy
  // through buyUpgrade() under META_KEY, and the CSS must style cards.
  for (const id of ['hearth-btn', 'hearth', 'hearth-balance', 'hearth-list', 'hearth-next', 'hearth-message', 'hearth-back-btn']) {
    assert.ok(html.includes(`id="${id}"`), `index.html has #${id}`);
  }
  assert.ok(html.includes('id="hearth" class="overlay hidden"'), 'hearth overlay starts hidden');
  assert.ok(main.includes('buyUpgrade'), 'buy flow uses the pure buyUpgrade rule');
  assert.ok(main.includes('nextUnlock'), 'next-unlock hint uses the pure rule');
  assert.ok(main.includes("store.set(META_KEY, bought)"), 'successful buys persist under META_KEY');
  assert.ok(main.includes("audio.play('hearth')"), 'a purchase plays the hearth cue');
  assert.ok(main.includes('hearthFocus('), 'D-pad/arrow navigation moves Hearth focus');
  assert.match(css, /\.hearth-card\s*\{/, 'upgrade cards are styled');
  assert.match(css, /\.hearth-list\s*\{/, 'upgrade list is styled');
});

test('Hall of Records is shown on game over and behind a menu toggle', () => {
  // L-006: the top-10 table lives in src/game/records.js; index.html
  // needs the toggle and both containers, and main.js must record each
  // finished run under RECORDS_KEY via the pure ranking.
  for (const id of ['records-btn', 'records-menu', 'records-gameover']) {
    assert.ok(html.includes(`id="${id}"`), `index.html has #${id}`);
  }
  assert.ok(html.includes('id="records-menu" class="records hidden"'),
    'menu records start hidden behind the toggle');
  assert.ok(main.includes("from './game/records.js'"), 'main.js imports the pure records module');
  assert.ok(main.includes('store.set(RECORDS_KEY, addRecord(store.get(RECORDS_KEY'),
    'game over records the run under RECORDS_KEY');
  assert.ok(main.includes("els.recordsBtn.addEventListener('click'"), 'menu toggle has a click handler');
  assert.match(css, /\.records\s*\{[^}]*white-space: pre-line/, 'records render as separate rows');
});

test('full-window canvas and fullscreen toggle are wired (L-007)', () => {
  // The stage fills the viewport (flex height, canvas height 100%) and
  // main.js sizes the backing store on load/resize/fullscreenchange;
  // F and the menu button toggle stage fullscreen with a denied-request
  // fallback. Simulation bounds are untouched — this is presentation.
  assert.ok(html.includes('id="stage"'), 'stage has an id for fullscreen targeting');
  assert.ok(html.includes('id="fullscreen-btn"'), 'fullscreen button is on the menu');
  assert.ok(main.includes('function resizeCanvas()'), 'main.js sizes the canvas from its CSS box');
  assert.ok(main.includes("window.addEventListener('resize', resizeCanvas)"), 'resize re-sizes the backing store');
  assert.ok(main.includes("document.addEventListener('fullscreenchange'"), 'fullscreen changes re-size and refresh the label');
  assert.ok(main.includes('requestFullscreen?.()') && main.includes('exitFullscreen?.()'),
    'fullscreen enters and exits through the Fullscreen API, guarded');
  assert.ok(main.includes("input.wasPressed('KeyF')"), 'F toggles fullscreen');
  assert.match(css, /\.wrap\s*\{[^}]*height:\s*100dvh/, 'wrap fills the viewport height');
  assert.match(css, /\.stage\s*\{[^}]*flex:\s*1/, 'stage takes the remaining viewport height');
  assert.match(css, /canvas\s*\{[^}]*flex:\s*1 1 auto/, 'canvas flexes into the stage below the HUD (L-008)');
  assert.match(css, /\.stage:fullscreen canvas\s*\{[^}]*border:\s*0/, 'fullscreen canvas drops the page frame');
});

test('HUD sits in stage layout flow above the canvas, not over the playfield (L-008)', () => {
  // The HUD used to be an absolute overlay at the top of the stage,
  // covering the arena's top strip whenever a run was in progress.
  // It is now the stage's first flex child and the canvas flexes below
  // it, so showing/hiding the HUD changes the canvas height instead.
  const stageAt = html.indexOf('id="stage"');
  const hudAt = html.indexOf('id="hud"');
  const canvasAt = html.indexOf('<canvas id="game"');
  assert.ok(stageAt >= 0 && hudAt > stageAt && canvasAt > hudAt,
    'HUD precedes the canvas inside the stage');
  assert.match(css, /\.stage\s*\{[^}]*display:\s*flex[^}]*flex-direction:\s*column/,
    'stage is a flex column');
  assert.match(css, /\.hud\s*\{[^}]*flex:\s*0 0 auto/, 'HUD takes its own layout row');
  assert.doesNotMatch(css, /\.hud\s*\{[^}]*position:\s*absolute/, 'HUD is not an absolute overlay');
  const showOverlay = main.slice(main.indexOf('function showOverlay'), main.indexOf('function updateSettingsUI'));
  assert.ok(showOverlay.includes("els.hud.classList.toggle('hidden', name === 'menu')"),
    'HUD still hides only on the menu');
  assert.ok(showOverlay.includes('resizeCanvas()'),
    'a HUD visibility change re-sizes the canvas to its new CSS height');
});

test('Q01: live HUD shows only pulse/dash timers; passive auto-attack timers are gone', () => {
  // The live strip once listed 42 ability chips in one non-wrapping group,
  // overflowing the stage (document width 2221px at 1280/1366/1920). Only
  // the player-driven pulse/dash readouts belong in the live strip; passive
  // auto-attack cooldowns are detail for pause (Q02), not live timers.
  const hud = html.slice(html.indexOf('id="hud"'), html.indexOf('id="wave-banner"'));
  const abilities = hud.slice(hud.indexOf('hud-group--abilities'), hud.indexOf('hud-group--field'));
  assert.deepEqual([...abilities.matchAll(/id="([^"]+)"/g)].map((m) => m[1]), ['pulse-cd', 'dash-cd'],
    'abilities group contains only pulse and dash');
  for (const id of ['hp', 'charge', 'wave', 'boss', 'pulse-cd', 'dash-cd', 'pause-btn']) {
    assert.ok(hud.includes(`id="${id}"`), `live HUD still shows #${id}`);
  }
  assert.ok(!main.includes("els.flareCd") && !main.includes("els.hexadecagonCd"),
    'updateHUD no longer writes passive auto-attack chips');
  assert.match(css, /\.hud-group\s*\{[^}]*flex-wrap:\s*wrap/, 'HUD groups wrap inside the stage instead of overflowing');
  assert.match(css, /\.hud-group\s*\{[^}]*min-width:\s*0/, 'HUD groups may shrink below their content width');
});

test('Q02: pause overlay carries grouped detail, scrollable, rendered only on pause entry', () => {
  const pause = html.slice(html.indexOf('id="pause"'), html.indexOf('id="boon"'));
  assert.ok(pause.includes('id="pause-detail"'), 'pause overlay has a detail container');
  assert.ok(pause.indexOf('id="pause-detail"') < pause.indexOf('id="resume-btn"'), 'detail sits above Resume');
  assert.match(css, /\.pause-detail\s*\{[^}]*overflow-y:\s*auto/, 'long boon lists scroll inside the pause panel');
  assert.match(css, /\.pause-detail\s*\{[^}]*max-height:/, 'detail is height-capped so Resume stays visible');
  assert.ok(main.includes('function renderPauseDetail()'), 'main renders pause detail');
  const togglePause = main.slice(main.indexOf('function togglePause'), main.indexOf('function renderBoons'));
  assert.ok(togglePause.includes('renderPauseDetail()'), 'detail renders on pause entry');
  assert.ok(!main.slice(main.indexOf('function updateHUD'), main.indexOf('export function frame')).includes('renderPauseDetail'),
    'updateHUD does not re-render pause detail every frame');
});

test('boon cards get an icon badge, hover/focus lift, and aligned footers', () => {
  assert.match(css, /\.boon-icon\s*\{[^}]*border-radius: 50%/, 'icon sits in a circular badge');
  assert.match(css, /\.boon-card:hover, \.boon-card:focus-visible/, 'hovered and focused cards lift');
  assert.match(css, /\.boon-desc\s*\{[^}]*flex: 1/, 'description flexes so card footers align');
  assert.ok(main.includes('class="boon-desc"'), 'renderBoons marks the description');
  assert.ok(main.includes('class="boon-stacks"'), 'renderBoons marks the stack count');
  assert.ok(main.includes('class="boon-key"'), 'renderBoons marks the key hint');
  assert.ok(main.includes('Already held ×${stacks}'), 'stack-count text is unchanged');
  assert.match(css, /\.boon-card--epic/, 'Epic cards get a distinct treatment');
  assert.match(css, /\.boon-rarity/, 'rarity badge is styled');
  assert.ok(main.includes('class="boon-rarity"'), 'renderBoons marks the rarity badge');
});
