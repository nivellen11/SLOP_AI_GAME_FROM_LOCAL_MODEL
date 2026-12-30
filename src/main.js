import { Game } from './game/game.js';
import { Renderer } from './render.js';
import { AudioEngine } from './audio.js';
import { Input } from './input.js';
import { ARENA_W, ARENA_H, PULSE_COST, FLARE_COST, SPARK_COST, LASH_COST, REPRISAL_COST, LANCE_COST, SUNFALL_COST, TETHER_COST, SUNSHOT_COST, JAVELIN_COST, RING_COST, CROSS_COST, BACKDRAFT_COST, FLANK_COST, ARC_COST, X_COST, ENVELOP_COST, BREAKER_COST, FARFALL_COST, SCOUR_COST, TAIL_COST, WAKE_COST, PINCER_COST, DIAMOND_COST, SQUARE_COST, HEX_COST, OCTAGON_COST, SHELL_COST, STAR_COST, RHOMBUS_COST, CRESCENT_COST, ECLIPSE_COST, DIAGONAL_COST, BROADSIDE_COST, FRAME_COST, HEXRING_COST, OCTRING_COST, DECAGON_COST, DODECAGON_COST, TETRADECAGON_COST, HEXADECAOGON_COST, ENEMY_TYPES, META_UPGRADES, TRIAL_VOWS } from './game/constants.js';
import { activeSynergies, boonById, synergyCompletes } from './game/boons.js';
import { DAILY_KEY, dailyDateKey, dailySeed, recordDailyResult, sanitizeDailyRecord } from './game/daily.js';
import { MAX_SEED, formatShareText, parseSeed } from './game/seed.js';
import { META_KEY, ashesForRun, buyUpgrade, bankRun, metaBonuses, nextUnlock, nextUpgradeCost, sanitizeMetaSave, toggleVow, unlockedBoons, unlockedLanterns } from './game/meta.js';
import { RECORDS_KEY, addRecord, formatRecords, qualifiesForRecords } from './game/records.js';

const canvas = document.getElementById('game');

const $ = (id) => document.getElementById(id);
const els = {
  hud: $('hud'), hp: $('hp'), charge: $('charge'), chargeFill: $('charge-fill'),
  wave: $('wave'), score: $('score'), kills: $('kills'), best: $('best'), bestWave: $('best-wave'),
  daily: $('daily'), vow: $('vow'),
  pulseCd: $('pulse-cd'), dashCd: $('dash-cd'), flareCd: $('flare-cd'), sparkCd: $('spark-cd'), lashCd: $('lash-cd'), reprisalCd: $('reprisal-cd'), lanceCd: $('lance-cd'), sunfallCd: $('sunfall-cd'), tetherCd: $('tether-cd'), sunshotCd: $('sunshot-cd'), javelinCd: $('javelin-cd'), ringCd: $('ring-cd'), crossCd: $('cross-cd'), backdraftCd: $('backdraft-cd'), flankCd: $('flank-cd'), arcCd: $('arc-cd'), xCd: $('emberx-cd'), envelopCd: $('envelop-cd'), breakerCd: $('breaker-cd'), farfallCd: $('farfall-cd'), scourCd: $('scour-cd'), tailCd: $('tail-cd'), wakeCd: $('wake-cd'), pincerCd: $('pincer-cd'), diamondCd: $('diamond-cd'), squareCd: $('square-cd'), hexCd: $('hex-cd'), octagonCd: $('octagon-cd'), shellCd: $('shell-cd'), starCd: $('star-cd'), rhombusCd: $('rhombus-cd'), crescentCd: $('crescent-cd'), eclipseCd: $('eclipse-cd'), diagonalCd: $('diagonal-cd'), broadsideCd: $('broadside-cd'), frameCd: $('frame-cd'), hexringCd: $('hexring-cd'), octringCd: $('octring-cd'), decagonCd: $('decagon-cd'), dodecagonCd: $('dodecagon-cd'), tetradecagonCd: $('tetradecagon-cd'), hexadecagonCd: $('hexadecagon-cd'), boss: $('boss'), remaining: $('remaining'), event: $('event'), synergy: $('synergy'), relics: $('relics'),
  menu: $('menu'), pause: $('pause'), boon: $('boon'), gameover: $('gameover'),
  boonCards: $('boon-cards'), finalStats: $('final-stats'), waveBanner: $('wave-banner'),
  muteBtn: $('mute-btn'), shakeBtn: $('shake-btn'), fullscreenBtn: $('fullscreen-btn'), lanternBtn: $('lantern-btn'), stage: $('stage'),
  achievementToast: $('achievement-toast'), achievementsMenu: $('achievements-menu'),
  achievementsGameover: $('achievements-gameover'), dailyInfo: $('daily-info'), metaInfo: $('meta-info'),
  hearth: $('hearth'), hearthBalance: $('hearth-balance'), hearthList: $('hearth-list'),
  hearthNext: $('hearth-next'), hearthMessage: $('hearth-message'), hearthBackBtn: $('hearth-back-btn'),
  seedForm: $('seed-form'), seedInput: $('seed-input'), seedMessage: $('seed-message'),
  shareText: $('share-text'), shareFeedback: $('share-feedback'),
  recordsBtn: $('records-btn'), recordsMenu: $('records-menu'), recordsGameover: $('records-gameover'),
};

const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};

const settings = {
  muted: store.get('emberlight.muted', false),
  shake: store.get('emberlight.shake', true),
};

// Exported (with frame below) so tests/main.test.mjs can drive the real
// frame loop headlessly; production code uses the same bindings.
export const game = new Game(20261229);
const renderer = new Renderer(canvas);
const audio = new AudioEngine();
const input = new Input(canvas);
audio.setMuted(settings.muted);

// Full-window canvas (roadmap L-007): the backing store follows the
// canvas's CSS size (clientWidth/Height, falling back to its bounding
// rect, then the arena size for headless stubs) at the device pixel
// ratio, which Renderer.resize caps at MAX_RENDER_DPR. The 960x600
// world is letterboxed into that store by the renderer, so the
// simulation bounds never change. Exported so tests/main.test.mjs can
// drive the real sizing path headlessly.
export function resizeCanvas() {
  const rect = typeof canvas.getBoundingClientRect === 'function' ? canvas.getBoundingClientRect() : null;
  renderer.resize(
    canvas.clientWidth || rect?.width || ARENA_W,
    canvas.clientHeight || rect?.height || ARENA_H,
    window.devicePixelRatio ?? 1,
  );
}

function updateFullscreenUI() {
  els.fullscreenBtn.textContent = document.fullscreenElement ? '⛶ Exit fullscreen (F)' : '⛶ Fullscreen (F)';
}

// Toggle fullscreen on the stage (not the whole document) so the page
// header drops out and the stage — canvas + overlays — fills the
// window. A denied request is swallowed: the game stays playable at
// the window size, as before.
export function toggleFullscreen() {
  const request = document.fullscreenElement
    ? document.exitFullscreen?.()
    : els.stage?.requestFullscreen?.() ?? document.documentElement?.requestFullscreen?.();
  if (request?.catch) request.catch(() => { /* fullscreen denied: keep playing */ });
  updateFullscreenUI();
}

resizeCanvas();

let shake = 0;
let lastTime = performance.now();
let accumulator = 0;
const STEP = 1 / 60;
// Pending wave/boss banner hide. Tracked so a new banner cancels the
// previous hide instead of letting it fire (e.g. on a restart within the
// banner window) and hide the fresh banner early.
let bannerTimeout = null;
// World-event label pending for the next wave/boss banner: startWave()
// emits 'event' before 'wave'/'boss', so handleEvents() appends this to
// that banner instead of overwriting it with a second banner.
let pendingEvent = '';
const WORLD_EVENT_LABELS = {
  'fog-surge': '🌫 Fog surge: lantern shrunk',
  'ember-storm': '🔥 Ember storm: every banish drops an ember',
  'restless-dark': '👁 Restless dark: enemies faster, drain slower',
};

// Achievements: persistent (localStorage, like best score/wave) and purely
// presentational — no gameplay effect. Evaluated in handleEvents() from
// simulation events the game already emits (wave/boss/kill/hurt/waveclear);
// the simulation itself knows nothing about them.
const ACHIEVEMENTS = [
  { id: 'wave-10', name: 'Deep into the Dark', desc: 'Reach wave 10' },
  { id: 'wave-20', name: 'Night Deepens', desc: 'Reach wave 20' },
  { id: 'wave-30', name: 'Keeper of the Deep Night', desc: 'Reach wave 30' },
  { id: 'warden-slayer', name: 'Warden Slayer', desc: 'Banish the Warden' },
  { id: 'husk-slayer', name: 'Husk Breaker', desc: 'Banish the Husk' },
  { id: 'pyre-slayer', name: 'Pyre Quencher', desc: 'Banish the Pyre' },
  { id: 'elite-slayer', name: 'Elite Hunter', desc: 'Banish an elite enemy' },
  { id: 'century', name: 'Century of Light', desc: 'Banish 100 enemies in one run' },
  { id: 'untouched', name: 'Untouched', desc: 'Clear a wave without taking damage' },
];
const ACHIEVEMENT_KEY = 'emberlight.achievements';
let waveDamaged = false; // any hurt landed since the current wave started
let achievementTimeout = null;

function loadAchievements() {
  // Read fresh from storage on every use (not a cached Set): a stored
  // value that is not an array of known ids counts as no achievements,
  // and tests/main can reset the list by writing the key directly.
  const raw = store.get(ACHIEVEMENT_KEY, []);
  return Array.isArray(raw) ? raw.filter((id) => ACHIEVEMENTS.some((a) => a.id === id)) : [];
}

function renderAchievements() {
  const unlocked = new Set(loadAchievements());
  const text = ACHIEVEMENTS.filter((a) => unlocked.has(a.id))
    .map((a) => `${a.name} — ${a.desc}`).join(' · ')
    || 'No achievements yet — banish bosses, reach deep waves, clear a wave untouched.';
  els.achievementsMenu.textContent = text;
  els.achievementsGameover.textContent = text;
}

function showAchievementToast(def) {
  if (achievementTimeout !== null) clearTimeout(achievementTimeout);
  els.achievementToast.textContent = `✦ Achievement: ${def.name} — ${def.desc}`;
  els.achievementToast.classList.remove('hidden');
  achievementTimeout = setTimeout(() => {
    achievementTimeout = null;
    els.achievementToast.classList.add('hidden');
  }, 2600);
}

function unlockAchievement(id) {
  const def = ACHIEVEMENTS.find((a) => a.id === id);
  if (!def) return;
  const unlocked = loadAchievements();
  if (unlocked.includes(id)) return; // idempotent: one toast, one stored id
  unlocked.push(id);
  store.set(ACHIEVEMENT_KEY, unlocked);
  renderAchievements();
  audio.play('achievement');
  showAchievementToast(def);
}

// Daily Lantern (roadmap L-003): the UTC date key of the run in progress
// when it was started from the menu's Daily button, else null. Daily runs
// go through the plain startGame(seed) path with no meta bonuses, so the
// shared challenge stays identical for every player; they still bank
// Ashes on game over, like any finished run.
let dailyDate = null;
// Boss/elite banishes in the run in progress, counted from kill events
// for the Ashes earn math (game.kills alone cannot split them). Reset
// on every startGame().
let runBossKills = 0;
let runEliteKills = 0;
let runThiefKills = 0;
// Trial vows active for the run in progress (L-012): captured at start,
// because the game-over handler must bank with this run's Ashes multiplier
// even if the saved vows changed before the run ended.
let runAshesMult = 1;
let runVowNames = [];

// Meta-progression (roadmap L-005): the banked Ashes and Hearth upgrade
// ranks, persisted under META_KEY by the pure rules in src/game/meta.js.
// Ashes bank on game over and the count shows on the menu; the Hearth
// purchase flow (L-010) is openHearth()/buyHearthUpgrade() below.
function loadMeta() {
  return sanitizeMetaSave(store.get(META_KEY, null));
}

function renderMetaInfo() {
  els.metaInfo.textContent = `🔥 Ashes banked: ${loadMeta().ashes}`;
}

// Lantern choice (roadmap L-019): persisted selection, validated against
// the unlocked lanterns so a stored 'flicker' from a save that no longer
// unlocks it (or any corrupt value) falls back to classic. Daily runs
// always use classic (see startGame), so this only affects normal runs.
const LANTERN_KEY = 'emberlight.lantern.v1';
function selectedLantern() {
  const wanted = store.get(LANTERN_KEY, 'classic');
  return wanted === 'flicker' && unlockedLanterns(loadMeta()).includes('flicker') ? 'flicker' : 'classic';
}
function updateLanternUI() {
  els.lanternBtn.textContent = `🏮 Lantern: ${selectedLantern() === 'flicker' ? 'Flicker' : 'Classic'}${unlockedLanterns(loadMeta()).includes('flicker') ? ' (tap to switch)' : ' (Flicker unlocks at the Hearth)'}`;
}

// Hearth (roadmap L-010): the menu-adjacent purchase screen for the
// L-005 upgrades. Pure rules live in src/game/meta.js (buyUpgrade /
// nextUnlock); this only renders and persists. The game state stays
// 'menu' while the Hearth is open, so hearthOpen guards the Enter-start
// path in frame() from starting a run over the shop.
let hearthOpen = false;
let hearthFocusIndex = 0; // 0..META_UPGRADES.length-1 are buy buttons; last is Back
let hearthButtons = [];

function hearthFocus(i) {
  const count = hearthButtons.length;
  if (!count) return;
  hearthFocusIndex = ((i % count) + count) % count;
  hearthButtons[hearthFocusIndex]?.focus?.();
}

function buyHearthUpgrade(id) {
  const save = loadMeta();
  const bought = buyUpgrade(save, id);
  if (bought) {
    store.set(META_KEY, bought);
    renderMetaInfo();
    const rank = bought.upgrades[id];
    const def = META_UPGRADES.find((u) => u.id === id);
    els.hearthMessage.textContent = (def?.boon || def?.lantern)
      ? `${def.name} unlocked — ${def.desc} · 🔥 ${bought.ashes} left`
      : `${def?.name ?? id} raised to rank ${rank} · 🔥 ${bought.ashes} left`;
    audio.play('hearth');
    renderHearth();
    updateLanternUI();
    return;
  }
  // buyUpgrade() returned null: say which gate stopped it, so a dead
  // click never reads as a shop bug.
  const cost = nextUpgradeCost(save, id);
  els.hearthMessage.textContent = cost === null
    ? 'That upgrade is already at max rank.'
    : `Not enough Ashes — next rank costs 🔥 ${cost} (you have 🔥 ${save.ashes}).`;
  renderHearth();
}

function toggleHearthVow(id) {
  const toggled = toggleVow(loadMeta(), id);
  if (!toggled) return;
  store.set(META_KEY, toggled);
  const def = TRIAL_VOWS.find((v) => v.id === id);
  els.hearthMessage.textContent = `${def?.name ?? id} ${toggled.vows[id] ? 'vowed — harder runs, richer rewards' : 'relinquished'} · 🔥 ${toggled.ashes} left`;
  audio.play('hearth');
  renderHearth();
}

function renderHearth() {
  const save = loadMeta();
  els.hearthBalance.textContent = `🔥 Ashes: ${save.ashes} · ${save.runs} runs banked`;
  const next = nextUnlock(save);
  els.hearthNext.textContent = next
    ? `Next unlock: ${next.name} rank ${next.rank} for 🔥 ${next.cost}${save.ashes < next.cost ? ` — earn ${next.cost - save.ashes} more Ashes` : ''}`
    : 'All Hearth upgrades are maxed.';
  els.hearthList.innerHTML = '';
  hearthButtons = [];
  for (const def of META_UPGRADES) {
    const rank = save.upgrades[def.id] ?? 0;
    const cost = nextUpgradeCost(save, def.id);
    const button = document.createElement('button');
    button.className = 'hearth-card';
    button.type = 'button';
    button.textContent = `${def.name} — Rank ${rank}/${def.maxRank}\n${def.desc}\n${cost === null ? (def.boon || def.lantern ? 'UNLOCKED' : 'MAX') : `Buy rank ${rank + 1} · 🔥 ${cost}`}`;
    button.disabled = cost === null || save.ashes < cost;
    button.addEventListener('click', () => { audio.unlock(); buyHearthUpgrade(def.id); });
    els.hearthList.appendChild(button);
    hearthButtons.push(button);
  }
  // Trial vows (L-012): free toggles, not purchases — appended after the
  // upgrades so keyboard/D-pad focus order reaches them before Back.
  for (const def of TRIAL_VOWS) {
    const button = document.createElement('button');
    button.className = 'hearth-card';
    button.type = 'button';
    button.textContent = `Trial: ${def.name} — ${save.vows?.[def.id] ? 'VOWED' : 'not vowed'}\n${def.desc}\nTap to ${save.vows?.[def.id] ? 'relinquish' : 'vow'}`;
    button.addEventListener('click', () => { audio.unlock(); toggleHearthVow(def.id); });
    els.hearthList.appendChild(button);
    hearthButtons.push(button);
  }
  hearthButtons.push(els.hearthBackBtn);
  hearthFocus(hearthFocusIndex);
}

function openHearth() {
  hearthOpen = true;
  hearthFocusIndex = 0;
  renderHearth();
  showOverlay('hearth');
}

function closeHearth() {
  hearthOpen = false;
  showOverlay('menu');
}
// Share line for the most recent game over (roadmap L-004): built in the
// gameover handler and copied by the share button. Empty until a run ends.
let lastShareText = '';

// Hall of Records (roadmap L-006): the top-10 finished runs, persisted
// under RECORDS_KEY by the pure rules in src/game/records.js. Rendered
// into both containers (menu toggle and game over) from the same stored
// table, so they can never disagree.
function renderRecords() {
  const text = formatRecords(store.get(RECORDS_KEY, null));
  els.recordsMenu.textContent = text;
  els.recordsGameover.textContent = text;
}

function renderDailyInfo() {
  const now = new Date();
  const today = dailyDateKey(now);
  const record = sanitizeDailyRecord(store.get(DAILY_KEY, null));
  const playedToday = record.date === today;
  els.dailyInfo.textContent =
    `Daily Lantern · ${today} · seed ${dailySeed(now)} · streak ${record.streak}` +
    (playedToday ? ` · best ${record.bestScore} (wave ${record.bestWave})` : '');
  // The HUD readout only means something mid-daily-run; updateHUD() does
  // not touch it, so this value survives until the next renderDailyInfo().
  // The seed is re-derived from the run's own date key (not "now"), so it
  // stays correct if the UTC day rolls over mid-run.
  const [year, month, day] = (dailyDate ?? '').split('-').map(Number);
  els.daily.textContent = dailyDate
    ? `Daily ${dailyDate} · seed ${dailySeed(new Date(Date.UTC(year, month - 1, day)))} · streak ${record.streak}`
    : '';
}

function showWaveBanner(text, duration) {
  if (bannerTimeout !== null) clearTimeout(bannerTimeout);
  els.waveBanner.textContent = text;
  // The banner-life CSS animation spans exactly this lifetime (fade/slide
  // in, hold, fade out), so keep its duration in step with the hide
  // timer. Re-applying the animation after a forced reflow restarts it
  // when a boss banner replaces a wave banner still on screen (toggling
  // 'hidden' alone would not, since the element never left display).
  els.waveBanner.style.animationDuration = `${duration}ms`;
  els.waveBanner.classList.remove('hidden');
  els.waveBanner.style.animation = 'none';
  void els.waveBanner.offsetWidth;
  els.waveBanner.style.animation = '';
  bannerTimeout = setTimeout(() => {
    bannerTimeout = null;
    els.waveBanner.classList.add('hidden');
  }, duration);
}

function showOverlay(name) {
  for (const el of [els.menu, els.pause, els.boon, els.gameover, els.hearth]) el.classList.add('hidden');
  if (name) $(name).classList.remove('hidden');
  // L-008: the HUD is a layout-flex child of the stage, so showing or
  // hiding it changes the canvas's CSS height. Re-size the backing store
  // only on an actual visibility change (menu <-> anything else), reading
  // the new client height after the class flip forces a reflow; pause /
  // boon / gameover keep the HUD visible, so their stage height is
  // unchanged and no re-size is needed.
  const hudWasHidden = els.hud.classList.contains('hidden');
  els.hud.classList.toggle('hidden', name === 'menu');
  if (els.hud.classList.contains('hidden') !== hudWasHidden) resizeCanvas();
}

function updateSettingsUI() {
  els.muteBtn.textContent = settings.muted ? '🔇 Sound: Off (M)' : '🔊 Sound: On (M)';
  els.shakeBtn.textContent = settings.shake ? 'Screen shake: On' : 'Screen shake: Off';
}

function startGame(seed = Math.floor(Math.random() * 0x80000000), dailyKey = null) {
  // A fresh run must not inherit a dash queued while not playing:
  // the frame() wasPlaying guard only sees transitions made inside a
  // frame, but Start/Restart clicks transition between frames, so such a
  // press used to fire on the first step of the new run.
  input.consumeActions();
  audio.unlock();
  // Drop focus from whichever button started the run: a clicked button
  // stays focused, and Enter activates a focused button on keydown (Space
  // on keyup), so pressing either mid-run would re-fire its click and
  // restart the game. Blurring here covers the start, pause-restart and
  // game-over-restart paths alike.
  document.activeElement?.blur?.();
  // Fresh seed per run: Game.startGame() without one reuses the
  // construction seed, so every page load would replay the same spawn
  // positions, speeds, ember drops and boon rolls. Math.random is fine
  // here — it only chooses the seed; the simulation stays seeded. The
  // Daily Lantern passes today's UTC seed instead, with dailyKey set so
  // the game-over handler can record the daily best/streak.
  dailyDate = dailyKey;
  runBossKills = 0;
  runEliteKills = 0;
  runThiefKills = 0;
  // Meta bonuses and Hearth boon unlocks (L-011) apply to normal (and
  // seed-import) runs only: a Daily run passes {} and no unlocks so the
  // shared seed stays the same challenge for everyone, whatever each
  // player's Hearth looks like.
  const meta = loadMeta();
  const bonuses = dailyKey ? {} : metaBonuses(meta);
  runAshesMult = bonuses.ashesMult ?? 1;
  runVowNames = dailyKey ? [] : TRIAL_VOWS.filter((v) => meta.vows?.[v.id]).map((v) => v.name);
  game.startGame(seed, bonuses, dailyKey ? [] : unlockedBoons(meta), dailyKey ? 'classic' : selectedLantern());
  showOverlay(null);
  updateHUD();
  renderDailyInfo();
  renderMetaInfo();
}

function startDaily() {
  const now = new Date();
  startGame(dailySeed(now), dailyDateKey(now));
}

function togglePause() {
  if (game.state === 'playing') { game.pause(); showOverlay('pause'); }
  else if (game.state === 'paused') {
    // Drop presses queued while paused (also covers the frame-level
    // P/Esc path; the frame() guard remains for boon-digit transitions).
    input.consumeActions();
    game.resume(); showOverlay(null);
  }
}

function renderBoons() {
  els.boonCards.innerHTML = '';
  game.offeredBoons.forEach((id, i) => {
    const boon = boonById(id);
    if (!boon) return;
    const card = document.createElement('button');
    card.className = `boon-card boon-card--${boon.rarity ?? 'common'}`;
    // Show held stacks: most boons have diminishing returns, so picking
    // blind between a fresh boon and a 4th stack is a real decision.
    const stacks = game.boonCounts[id] ?? 0;
    const synergy = synergyCompletes(game.boonCounts, id);
    // Class names only (boon-desc / boon-stacks / boon-key) so styles.css
    // can badge the icon, align card footers and lift hovered cards;
    // the text the main tests pin ("Already held ×N") is unchanged.
    card.innerHTML = `<span class="boon-icon">${boon.icon}</span><span class="boon-rarity">${boon.rarity ?? 'common'}</span><strong>${boon.name}</strong><span class="boon-desc">${boon.desc}</span>${stacks ? `<small class="boon-stacks">Already held ×${stacks}</small>` : ''}${synergy ? `<small class="boon-synergy">✦ Completes synergy: ${synergy.name}</small>` : ''}<small class="boon-key">Press ${i + 1}</small>`;
    card.addEventListener('click', () => {
      audio.unlock();
      // Only on a real transition: clearing unconditionally would drop a
      // legitimately queued dash from a stray click after play resumed.
      if (game.chooseBoon(id)) { input.consumeActions(); showOverlay(null); }
    });
    els.boonCards.appendChild(card);
  });
  $('boon-title').textContent = `Wave ${game.wave} cleared — choose a boon`;
}

function handleEvents() {
  for (const ev of game.drainEvents()) {
    // Forward the whole event, not just its type: doPulse()'s { hit }
    // count is what lets audio.js distinguish a connecting pulse from
    // a whiffed one.
    audio.play(ev.type, ev);
    if (ev.type === 'hurt' && settings.shake) shake = Math.max(shake, 10);
    if (ev.type === 'explode' && settings.shake) shake = Math.max(shake, 8);
    if (ev.type === 'gameover') {
      const best = Math.max(store.get('emberlight.best', 0), game.score);
      store.set('emberlight.best', best);
      // Persist the best wave reached as well as the best score (the design
      // doc promises both), so a run that scores poorly but survives long
      // still leaves a record the HUD and next game-over screen can show.
      const bestWave = Math.max(store.get('emberlight.bestWave', 0), game.wave);
      store.set('emberlight.bestWave', bestWave);
      // A daily run also folds into the daily record: once per day the
      // streak may extend, and today's best only ever improves. Normal
      // runs leave the daily record untouched.
      let dailySuffix = '';
      if (dailyDate) {
        const record = recordDailyResult(store.get(DAILY_KEY, null), dailyDate, game.score, game.wave);
        store.set(DAILY_KEY, record);
        dailySuffix = ` · Daily ${dailyDate} best ${record.bestScore} · streak ${record.streak}`;
      }
      // Bank this run's Ashes (roadmap L-005): every finished run earns,
      // including daily runs (they just take no meta bonuses). The wave
      // the run died on counts as unfinished, so wavesCleared is wave-1.
      const runStats = {
        kills: game.kills, wavesCleared: Math.max(0, game.wave - 1),
        bossKills: runBossKills, eliteKills: runEliteKills, thiefKills: runThiefKills,
        // Ember Greed (L-011) converts final score into bonus Ashes.
        score: game.score, emberGreedStacks: game.boonCounts['ember-greed'] ?? 0,
        ashesMult: runAshesMult,
      };
      const ashesEarned = ashesForRun(runStats);
      const meta = bankRun(store.get(META_KEY, null), runStats);
      store.set(META_KEY, meta);
      els.finalStats.textContent =
        `Score ${game.score} · Wave ${game.wave} · ${game.kills} shades banished · Best score ${best} · Best wave ${bestWave}${dailySuffix} · Seed ${game.seed} · +${ashesEarned} Ashes (banked ${meta.ashes})`;
      // The seed is what makes this run replayable: show the share line
      // (seed/wave/score/build) and keep it for the copy button. Seed
      // runs go through the plain startGame(seed) path, so the imported
      // seed replays this exact run.
      lastShareText = formatShareText({
        seed: game.seed, wave: game.wave, score: game.score,
        kills: game.kills, boonCounts: game.boonCounts,
      });
      els.shareText.textContent = lastShareText;
      els.shareFeedback.textContent = '';
      // Record this run in the Hall of Records (roadmap L-006): every
      // finished run is offered, the pure ranking keeps the top 10.
      // qualifiesForRecords runs before the insert so the game-over
      // table can flag a run that made it.
      const recordEntry = {
        score: game.score, wave: game.wave, seed: game.seed, kills: game.kills,
        boonCounts: game.boonCounts, date: dailyDateKey(new Date()),
      };
      const madeTheHall = qualifiesForRecords(store.get(RECORDS_KEY, null), recordEntry);
      store.set(RECORDS_KEY, addRecord(store.get(RECORDS_KEY, null), recordEntry));
      renderRecords();
      if (madeTheHall) {
        els.recordsGameover.textContent = `★ New Hall of Records entry!\n${els.recordsGameover.textContent}`;
      }
      renderAchievements();
      renderDailyInfo();
      renderMetaInfo();
      showOverlay('gameover');
    }
    // renderBoons() only fills the cards; without showOverlay('boon') the
    // overlay stayed hidden and mouse players could not pick a boon (only
    // the 1/2/3 keys, handled in frame(), worked).
    if (ev.type === 'waveclear') {
      if (!waveDamaged) unlockAchievement('untouched');
      renderBoons(); showOverlay('boon');
    }
    if (ev.type === 'hurt') waveDamaged = true;
    if (ev.type === 'kill') {
      // Count boss/elite banishes for the Ashes earn math (L-005); the
      // achievement unlocks below keep their own checks.
      if (ENEMY_TYPES[ev.enemyType]?.boss) runBossKills += 1;
      if (ev.elite) runEliteKills += 1;
      if (ev.enemyType === 'thief') runThiefKills += 1;
      if (ENEMY_TYPES[ev.enemyType]?.boss) unlockAchievement(`${ev.enemyType}-slayer`);
      if (ev.elite) unlockAchievement('elite-slayer');
      if (game.kills >= 100) unlockAchievement('century');
    }
    if (ev.type === 'wave' || ev.type === 'boss') {
      waveDamaged = false;
      for (const threshold of [10, 20, 30]) {
        if (ev.wave >= threshold) unlockAchievement(`wave-${threshold}`);
      }
    }
    if (ev.type === 'event') pendingEvent = WORLD_EVENT_LABELS[ev.id] ? ` · ${WORLD_EVENT_LABELS[ev.id]}` : '';
    if (ev.type === 'wave') { showWaveBanner(`Wave ${ev.wave}${pendingEvent}`, 1400); pendingEvent = ''; }
    if (ev.type === 'boss') {
      showWaveBanner(ev.bossType === 'husk'
        ? `⚠ The Husk stirs — Wave ${ev.wave} ⚠${pendingEvent}`
        : ev.bossType === 'pyre'
          ? `⚠ The Pyre burns — Wave ${ev.wave} ⚠${pendingEvent}`
          : `⚠ The Warden rises — Wave ${ev.wave} ⚠${pendingEvent}`, 1800);
      pendingEvent = '';
    }
    if (ev.type === 'boon') showOverlay(null);
    if (ev.type === 'evolution' && ev.id === 'nova-heart') showWaveBanner('☀ Nova Heart awakens!', 1400);
    if (ev.type === 'evolution' && ev.id === 'solar-halo') showWaveBanner('✧ Solar Halo awakens!', 1400);
    if (ev.type === 'evolution' && ev.id === 'reverberation') showWaveBanner('◎ Reverberation awakens!', 1400);
    if (ev.type === 'relic' && ev.id === 'sunstone') showWaveBanner('☀ Sunstone claimed! Wider pulse.', 1400);
    if (ev.type === 'relic' && ev.id === 'warding-bell') showWaveBanner('🔔 Warding Bell claimed! Longer guard.', 1400);
  }
}

function updateHUD() {
  const p = game.player;
  els.hp.textContent = '♥'.repeat(Math.max(0, p.hp)) + '♡'.repeat(Math.max(0, p.maxHp - p.hp));
  els.chargeFill.style.width = `${p.charge}%`;
  els.chargeFill.classList.toggle('low', p.charge < 25);
  els.charge.textContent = `${Math.round(p.charge)}% light`;
  els.wave.textContent = `Wave ${game.wave}`;
  els.score.textContent = `Score ${game.score}`;
  els.kills.textContent = `Banished ${game.kills}`;
  els.best.textContent = `Best ${store.get('emberlight.best', 0)}`;
  els.bestWave.textContent = `Best wave ${store.get('emberlight.bestWave', 0)}`;
  // Mirror the auto-pulse gate (roadmap L-009): a pulse with charge
  // below PULSE_COST cannot fire even when the cooldown has expired, so
  // do not call it ready. Pulse fires on its own when an enemy is in
  // range — there is no key to press.
  els.pulseCd.textContent = p.pulseCd > 0
    ? `Pulse ${p.pulseCd.toFixed(1)}s`
    : p.charge < PULSE_COST
      ? `Pulse needs ${Math.ceil(PULSE_COST - p.charge)}% more light`
      : 'Pulse ready';
  els.dashCd.textContent = p.dashCd > 0 ? `Dash ${p.dashCd.toFixed(1)}s` : 'Dash ready (Shift)';
  // Mirror the auto-flare gate (roadmap L-056): flare needs its own
  // cooldown, the pulse on cooldown, and FLARE_COST charge. It fires on
  // its own into a cluster — no key to press.
  els.flareCd.textContent = p.flareCd > 0
    ? `Flare ${p.flareCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Flare armed'
      : p.charge < FLARE_COST
        ? `Flare needs ${Math.ceil(FLARE_COST - p.charge)}% more light`
        : 'Flare ready';
  // Mirror the auto-spark gate (roadmap L-058): spark needs its own
  // cooldown and SPARK_COST charge, and fires on its own into the
  // nearest enemy just outside pulse range — no key to press.
  els.sparkCd.textContent = p.sparkCd > 0
    ? `Spark ${p.sparkCd.toFixed(1)}s`
    : p.charge < SPARK_COST
      ? `Spark needs ${Math.ceil(SPARK_COST - p.charge)}% more light`
      : 'Spark ready';
  // Mirror the auto-lash gate: lash needs its own cooldown, the pulse on
  // cooldown, and LASH_COST charge. It finishes weakened enemies on its
  // own — no key to press.
  els.lashCd.textContent = p.lashCd > 0
    ? `Lash ${p.lashCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Lash armed'
      : p.charge < LASH_COST
        ? `Lash needs ${Math.ceil(LASH_COST - p.charge)}% more light`
        : 'Lash ready';
  // Mirror the auto-reprisal gate: it fires only on a landed hit, so the
  // chip only tracks its cooldown and charge — no key to press.
  els.reprisalCd.textContent = p.reprisalCd > 0
    ? `Reprisal ${p.reprisalCd.toFixed(1)}s`
    : p.charge < REPRISAL_COST
      ? `Reprisal needs ${Math.ceil(REPRISAL_COST - p.charge)}% more light`
      : 'Reprisal ready';
  // Mirror the auto-lance gate: lance needs its own cooldown, a
  // pulse-ready step, and LANCE_COST charge. It beams along the last
  // movement direction on its own — no key to press.
  els.lanceCd.textContent = p.lanceCd > 0
    ? `Lance ${p.lanceCd.toFixed(1)}s`
    : p.pulseCd > 0
      ? 'Lance armed'
      : p.charge < LANCE_COST
        ? `Lance needs ${Math.ceil(LANCE_COST - p.charge)}% more light`
        : 'Lance ready';
  // Mirror the auto-sunfall gate: it fires only between pulses, so the
  // chip is "armed" while the pulse is ready and tracks cooldown/charge
  // otherwise. No key to press.
  els.sunfallCd.textContent = p.sunfallCd > 0
    ? `Sunfall ${p.sunfallCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Sunfall armed'
      : p.charge < SUNFALL_COST
        ? `Sunfall needs ${Math.ceil(SUNFALL_COST - p.charge)}% more light`
        : 'Sunfall ready';
  // Mirror the auto-tether gate: it fires only between pulses, so the
  // chip is "armed" while the pulse is ready and tracks cooldown/charge
  // otherwise. No key to press.
  els.tetherCd.textContent = p.tetherCd > 0
    ? `Tether ${p.tetherCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Tether armed'
      : p.charge < TETHER_COST
        ? `Tether needs ${Math.ceil(TETHER_COST - p.charge)}% more light`
        : 'Tether ready';
  // Mirror the auto-sunshot gate: it fires only between pulses, so the
  // chip is "armed" while the pulse is ready and tracks cooldown/charge
  // otherwise. No key to press.
  els.sunshotCd.textContent = p.sunshotCd > 0
    ? `Sunshot ${p.sunshotCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Sunshot armed'
      : p.charge < SUNSHOT_COST
        ? `Sunshot needs ${Math.ceil(SUNSHOT_COST - p.charge)}% more light`
        : 'Sunshot ready';
  // Mirror the auto-javelin gate: it fires only between pulses, so the
  // chip is "armed" while the pulse is ready and tracks cooldown/charge
  // otherwise. No key to press.
  els.javelinCd.textContent = p.javelinCd > 0
    ? `Javelin ${p.javelinCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Javelin armed'
      : p.charge < JAVELIN_COST
        ? `Javelin needs ${Math.ceil(JAVELIN_COST - p.charge)}% more light`
        : 'Javelin ready';
  // Mirror the auto-ring gate: it fires only between pulses, so the
  // chip is "armed" while the pulse is ready and tracks cooldown/charge
  // otherwise. No key to press.
  els.ringCd.textContent = p.ringCd > 0
    ? `Ring ${p.ringCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Ring armed'
      : p.charge < RING_COST
        ? `Ring needs ${Math.ceil(RING_COST - p.charge)}% more light`
        : 'Ring ready';
  // Mirror the auto-cross gate: it fires only between pulses, so the
  // chip is "armed" while the pulse is ready and tracks cooldown/charge
  // otherwise. No key to press.
  els.crossCd.textContent = p.crossCd > 0
    ? `Cross ${p.crossCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Cross armed'
      : p.charge < CROSS_COST
        ? `Cross needs ${Math.ceil(CROSS_COST - p.charge)}% more light`
        : 'Cross ready';
  // Mirror the auto-backdraft gate: it fires only between pulses, so the
  // chip is "armed" while the pulse is ready and tracks cooldown/charge
  // otherwise. No key to press.
  els.backdraftCd.textContent = p.backdraftCd > 0
    ? `Backdraft ${p.backdraftCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Backdraft armed'
      : p.charge < BACKDRAFT_COST
        ? `Backdraft needs ${Math.ceil(BACKDRAFT_COST - p.charge)}% more light`
        : 'Backdraft ready';
  // Mirror the auto-flank gate: it fires only between pulses, so the
  // chip is "armed" while the pulse is ready and tracks cooldown/charge
  // otherwise. No key to press.
  els.flankCd.textContent = p.flankCd > 0
    ? `Flank ${p.flankCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Flank armed'
      : p.charge < FLANK_COST
        ? `Flank needs ${Math.ceil(FLANK_COST - p.charge)}% more light`
        : 'Flank ready';
  // Mirror the auto-arc gate: it fires only between pulses, so the
  // chip is "armed" while the pulse is ready and tracks cooldown/charge
  // otherwise. No key to press.
  els.arcCd.textContent = p.arcCd > 0
    ? `Arc ${p.arcCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Arc armed'
      : p.charge < ARC_COST
        ? `Arc needs ${Math.ceil(ARC_COST - p.charge)}% more light`
        : 'Arc ready';
  // Mirror the auto-x gate, as with Arc: "armed" while the pulse is
  // ready, cooldown/charge otherwise. No key to press.
  els.xCd.textContent = p.xCd > 0
    ? `X ${p.xCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'X armed'
      : p.charge < X_COST
        ? `X needs ${Math.ceil(X_COST - p.charge)}% more light`
        : 'X ready';
  // Mirror the auto-envelop gate, as with X: "armed" while the pulse is
  // ready, cooldown/charge otherwise. No key to press.
  els.envelopCd.textContent = p.envelopCd > 0
    ? `Envelop ${p.envelopCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Envelop armed'
      : p.charge < ENVELOP_COST
        ? `Envelop needs ${Math.ceil(ENVELOP_COST - p.charge)}% more light`
        : 'Envelop ready';
  // Mirror the auto-breaker gate, as with Envelop: "armed" while the
  // pulse is ready, cooldown/charge otherwise. No key to press.
  els.breakerCd.textContent = p.breakerCd > 0
    ? `Breaker ${p.breakerCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Breaker armed'
      : p.charge < BREAKER_COST
        ? `Breaker needs ${Math.ceil(BREAKER_COST - p.charge)}% more light`
        : 'Breaker ready';
  // Mirror the auto-farfall gate, as with Breaker: "armed" while the
  // pulse is ready, cooldown/charge otherwise. No key to press.
  els.farfallCd.textContent = p.farfallCd > 0
    ? `Farfall ${p.farfallCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Farfall armed'
      : p.charge < FARFALL_COST
        ? `Farfall needs ${Math.ceil(FARFALL_COST - p.charge)}% more light`
        : 'Farfall ready';
  // Mirror the auto-scour gate, as with Farfall. No key to press.
  els.scourCd.textContent = p.scourCd > 0
    ? `Scour ${p.scourCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Scour armed'
      : p.charge < SCOUR_COST
        ? `Scour needs ${Math.ceil(SCOUR_COST - p.charge)}% more light`
        : 'Scour ready';
  // Mirror the auto-tail gate, as with Scour. No key to press.
  els.tailCd.textContent = p.tailCd > 0
    ? `Tail ${p.tailCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Tail armed'
      : p.charge < TAIL_COST
        ? `Tail needs ${Math.ceil(TAIL_COST - p.charge)}% more light`
        : 'Tail ready';
  // Mirror the auto-wake gate, as with Tail. No key to press.
  els.wakeCd.textContent = p.wakeCd > 0
    ? `Wake ${p.wakeCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Wake armed'
      : p.charge < WAKE_COST
        ? `Wake needs ${Math.ceil(WAKE_COST - p.charge)}% more light`
        : 'Wake ready';
  // Mirror the auto-pincer gate, as with Wake. No key to press.
  els.pincerCd.textContent = p.pincerCd > 0
    ? `Pincer ${p.pincerCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Pincer armed'
      : p.charge < PINCER_COST
        ? `Pincer needs ${Math.ceil(PINCER_COST - p.charge)}% more light`
        : 'Pincer ready';
  // Mirror the auto-diamond gate, as with Pincer. No key to press.
  els.diamondCd.textContent = p.diamondCd > 0
    ? `Diamond ${p.diamondCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Diamond armed'
      : p.charge < DIAMOND_COST
        ? `Diamond needs ${Math.ceil(DIAMOND_COST - p.charge)}% more light`
        : 'Diamond ready';
  // Mirror the auto-square gate, as with Diamond. No key to press.
  els.squareCd.textContent = p.squareCd > 0
    ? `Square ${p.squareCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Square armed'
      : p.charge < SQUARE_COST
        ? `Square needs ${Math.ceil(SQUARE_COST - p.charge)}% more light`
        : 'Square ready';
  // Mirror the auto-hex gate, as with Square. No key to press.
  els.hexCd.textContent = p.hexCd > 0
    ? `Hex ${p.hexCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Hex armed'
      : p.charge < HEX_COST
        ? `Hex needs ${Math.ceil(HEX_COST - p.charge)}% more light`
        : 'Hex ready';
  // Mirror the auto-octagon gate, as with Hex. No key to press.
  els.octagonCd.textContent = p.octagonCd > 0
    ? `Octagon ${p.octagonCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Octagon armed'
      : p.charge < OCTAGON_COST
        ? `Octagon needs ${Math.ceil(OCTAGON_COST - p.charge)}% more light`
        : 'Octagon ready';
  // Mirror the auto-shell gate, as with Octagon. No key to press.
  els.shellCd.textContent = p.shellCd > 0
    ? `Shell ${p.shellCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Shell armed'
      : p.charge < SHELL_COST
        ? `Shell needs ${Math.ceil(SHELL_COST - p.charge)}% more light`
        : 'Shell ready';
  // Mirror the auto-star gate, as with Shell. No key to press.
  els.starCd.textContent = p.starCd > 0
    ? `Star ${p.starCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Star armed'
      : p.charge < STAR_COST
        ? `Star needs ${Math.ceil(STAR_COST - p.charge)}% more light`
        : 'Star ready';
  // Mirror the auto-rhombus gate, as with Star. No key to press.
  els.rhombusCd.textContent = p.rhombusCd > 0
    ? `Rhombus ${p.rhombusCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Rhombus armed'
      : p.charge < RHOMBUS_COST
        ? `Rhombus needs ${Math.ceil(RHOMBUS_COST - p.charge)}% more light`
        : 'Rhombus ready';
  // Mirror the auto-crescent gate, as with Rhombus. No key to press.
  els.crescentCd.textContent = p.crescentCd > 0
    ? `Crescent ${p.crescentCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Crescent armed'
      : p.charge < CRESCENT_COST
        ? `Crescent needs ${Math.ceil(CRESCENT_COST - p.charge)}% more light`
        : 'Crescent ready';
  // Mirror the auto-eclipse gate, as with Crescent. No key to press.
  els.eclipseCd.textContent = p.eclipseCd > 0
    ? `Eclipse ${p.eclipseCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Eclipse armed'
      : p.charge < ECLIPSE_COST
        ? `Eclipse needs ${Math.ceil(ECLIPSE_COST - p.charge)}% more light`
        : 'Eclipse ready';
  // Mirror the auto-diagonal gate, as with Eclipse. No key to press.
  els.diagonalCd.textContent = p.diagonalCd > 0
    ? `Diagonal ${p.diagonalCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Diagonal armed'
      : p.charge < DIAGONAL_COST
        ? `Diagonal needs ${Math.ceil(DIAGONAL_COST - p.charge)}% more light`
        : 'Diagonal ready';
  // Mirror the auto-broadside gate, as with Diagonal. No key to press.
  els.broadsideCd.textContent = p.broadsideCd > 0
    ? `Broadside ${p.broadsideCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Broadside armed'
      : p.charge < BROADSIDE_COST
        ? `Broadside needs ${Math.ceil(BROADSIDE_COST - p.charge)}% more light`
        : 'Broadside ready';
  // Mirror the auto-frame gate, as with Broadside. No key to press.
  els.frameCd.textContent = p.frameCd > 0
    ? `Frame ${p.frameCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Frame armed'
      : p.charge < FRAME_COST
        ? `Frame needs ${Math.ceil(FRAME_COST - p.charge)}% more light`
        : 'Frame ready';
  // Mirror the auto-hexring gate, as with Frame. No key to press.
  els.hexringCd.textContent = p.hexringCd > 0
    ? `Hexring ${p.hexringCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Hexring armed'
      : p.charge < HEXRING_COST
        ? `Hexring needs ${Math.ceil(HEXRING_COST - p.charge)}% more light`
        : 'Hexring ready';
  // Mirror the auto-octring gate, as with Hexring. No key to press.
  els.octringCd.textContent = p.octringCd > 0
    ? `Octring ${p.octringCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Octring armed'
      : p.charge < OCTRING_COST
        ? `Octring needs ${Math.ceil(OCTRING_COST - p.charge)}% more light`
        : 'Octring ready';
  // Mirror the auto-decagon gate, as with Octring. No key to press.
  els.decagonCd.textContent = p.decagonCd > 0
    ? `Decagon ${p.decagonCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Decagon armed'
      : p.charge < DECAGON_COST
        ? `Decagon needs ${Math.ceil(DECAGON_COST - p.charge)}% more light`
        : 'Decagon ready';
  // Mirror the auto-dodecagon gate, as with Decagon. No key to press.
  els.dodecagonCd.textContent = p.dodecagonCd > 0
    ? `Dodecagon ${p.dodecagonCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Dodecagon armed'
      : p.charge < DODECAGON_COST
        ? `Dodecagon needs ${Math.ceil(DODECAGON_COST - p.charge)}% more light`
        : 'Dodecagon ready';
  // Mirror the auto-tetradecagon gate, as with Dodecagon. No key to press.
  els.tetradecagonCd.textContent = p.tetradecagonCd > 0
    ? `Tetradecagon ${p.tetradecagonCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Tetradecagon armed'
      : p.charge < TETRADECAGON_COST
        ? `Tetradecagon needs ${Math.ceil(TETRADECAGON_COST - p.charge)}% more light`
        : 'Tetradecagon ready';
  // Mirror the auto-hexadecagon gate, as with Tetradecagon. No key to press.
  els.hexadecagonCd.textContent = p.hexadecagonCd > 0
    ? `Hexadecagon ${p.hexadecagonCd.toFixed(1)}s`
    : p.pulseCd <= 0
      ? 'Hexadecagon armed'
      : p.charge < HEXADECAOGON_COST
        ? `Hexadecagon needs ${Math.ceil(HEXADECAOGON_COST - p.charge)}% more light`
        : 'Hexadecagon ready';
  // Boss HP in the HUD, not only the small in-world bar: that bar is
  // drawn before the darkness overlay, so it dims to 12% whenever the
  // boss is outside the lantern, leaving no always-visible progress
  // during a 20+-pulse boss fight. Math.ceil keeps a fractional
  // (Thorn Glow) HP above 0 from displaying as dead.
  const boss = game.enemies.find((e) => ENEMY_TYPES[e.type]?.boss && !e.dead);
  els.boss.textContent = boss
    ? `Boss · ${boss.type[0].toUpperCase()}${boss.type.slice(1)} ${Math.ceil(boss.hp)}/${boss.maxHp}`
    : '';
  // Enemies remaining includes the spawn queue: queued enemies are
  // invisible until they appear on an arena edge (and only then in light),
  // so without this the player cannot tell whether clearing the visible
  // field ends the wave or more enemies are still coming. updateHUD runs
  // in 'boon' state too, so it reads 0 on wave clear.
  els.remaining.textContent = `Remaining ${game.enemies.length + game.spawnQueue.length}`;
  // The wave banner announces a world event once, but the modifier lasts
  // the whole wave: keep it visible in the HUD so the player can plan
  // around fog/restless dark after the banner fades.
  els.event.textContent = game.event ? WORLD_EVENT_LABELS[game.event] ?? '' : '';
  // Synergies (L-015): name the active pairs so the derivedStats bonus
  // is visible instead of a silent damage change.
  const synergies = activeSynergies(game.boonCounts);
  els.synergy.textContent = synergies.length ? `✦ Synergy: ${synergies.map((s) => s.name).join(' + ')}` : '';
  // Relics (L-018): owned pickups stay visible as a HUD chip.
  const relicNames = { sunstone: '☀ Sunstone', 'warding-bell': '🔔 Warding Bell' };
  const owned = [...(game.ownedRelics ?? [])].map((id) => relicNames[id]).filter(Boolean);
  if (els.relics) els.relics.textContent = owned.length ? `Relic: ${owned.join(' + ')}` : '';
  // Trials vows (L-012): show the active vows and their score multiplier
  // for the whole run, so the reward for the extra danger stays visible.
  els.vow.textContent = runVowNames.length
    ? `Trial: ${runVowNames.join(' + ')} · Score ×${(game.metaBonuses.scoreMult ?? 1).toFixed(2).replace(/\.?0+$/, '')}`
    : '';
}

export function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  // Poll before press handling and stepping so gamepad edges land in
  // the same frame as keyboard presses.
  input.pollGamepad();
  const wasPlaying = game.state === 'playing';

  if (input.wasPressed('KeyM')) {
    settings.muted = !settings.muted;
    store.set('emberlight.muted', settings.muted);
    audio.setMuted(settings.muted);
    updateSettingsUI();
  }
  // F toggles fullscreen (roadmap L-007), except while typing a seed,
  // where the key must stay text input.
  if (input.wasPressed('KeyF') && document.activeElement !== els.seedInput) toggleFullscreen();
  if (input.wasPressed('Escape', 'KeyP') && (game.state === 'playing' || game.state === 'paused')) {
    audio.unlock();
    togglePause();
  }
  // e.code distinguishes the numpad Enter from the top row, so both must
  // be matched — the Enter-only check left NumpadEnter silently doing
  // nothing on the menu/game-over screen (same gap as numpad boon keys).
  // Enter in the seed input submits the seed form instead of starting a
  // random run: only the keyboard Enter (not the form submit) reaches
  // here, and the focused input is the tell.
  if (input.wasPressed('Enter', 'NumpadEnter') && (game.state === 'menu' || game.state === 'gameover')
    && document.activeElement !== els.seedInput && !hearthOpen) startGame();
  if (hearthOpen) {
    // D-pad (Pad*) and arrow keys move the Hearth focus (wrapping); A
    // activates the focused control and B returns to the menu, so the
    // shop is fully navigable without a mouse. Mouse/keyboard users
    // keep the real buttons: arrow moves focus, Enter/Space activate
    // the focused button natively.
    if (input.wasPressed('ArrowUp', 'PadUp')) hearthFocus(hearthFocusIndex - 1);
    if (input.wasPressed('ArrowDown', 'PadDown')) hearthFocus(hearthFocusIndex + 1);
    if (input.wasPressed('PadA')) {
      const focused = hearthButtons[hearthFocusIndex];
      if (focused === els.hearthBackBtn) closeHearth();
      else if (focused) focused.click?.();
    }
    if (input.wasPressed('PadB')) closeHearth();
  }
  if (game.state === 'boon') {
    // e.code distinguishes the top row from the numpad (Digit1 vs
    // Numpad1), so both must be matched — the top-row-only check left
    // numpad 1/2/3 silently doing nothing in a boon choice.
    const boonCodes = [['Digit1', 'Numpad1'], ['Digit2', 'Numpad2'], ['Digit3', 'Numpad3']];
    const idx = boonCodes.findIndex(([a, b]) => input.wasPressed(a, b));
    if (idx >= 0 && game.offeredBoons[idx]) {
      audio.unlock();
      if (game.chooseBoon(game.offeredBoons[idx])) showOverlay(null);
    }
  }

  if (!wasPlaying && game.state === 'playing') {
    // This frame entered 'playing' via Enter, P/Esc, or a boon digit, so a
    // dash queued while not playing (arriving in the same frame as the
    // transition) must not fire on the first step: the guard below only
    // runs after the loop, too late once the state has changed.
    input.consumeActions();
  }
  if (game.state === 'playing') {
    accumulator += dt;
    while (accumulator >= STEP) {
      game.update(STEP, {
        // Keyboard wins per axis; a gamepad stick/D-pad fills in only
        // where no key is held, so both can be combined diagonally.
        dx: input.dx !== 0 ? input.dx : input.padDx,
        dy: input.dy !== 0 ? input.dy : input.padDy,
        // takeAction (not wasPressed): a press survives sub-step frames
        // until a step consumes it, and fires in exactly one step.
        // No pulse field: the pulse auto-triggers inside Game.update()
        // (roadmap L-009); Shift is the only queued simulation action.
        dash: input.takeAction('ShiftLeft', 'ShiftRight'),
      });
      accumulator -= STEP;
      if (game.state !== 'playing') break;
    }
    if (game.state !== 'playing') {
      // A step left 'playing' mid-frame (wave clear / death): any leftover
      // time belonged to the finished state. Dropping it prevents it from
      // bursting into up to 3 steps on the first frame back in play.
      accumulator = 0;
    }
  }
  // A dash queued while not playing must not fire when play resumes.
  if (game.state !== 'playing') input.consumeActions();
  input.consume();
  handleEvents();
  if (game.state === 'playing' || game.state === 'paused' || game.state === 'boon') updateHUD();
  shake = Math.max(0, shake - dt * 30);
  renderer.draw(game, shake, dt);
  requestAnimationFrame(frame);
}

// Losing focus (alt-tab) pauses a run in play, so the simulation does not
// keep running unattended while the player is away; Input clears held
// keys on the same event so no keyup is missed across the switch.
window.addEventListener('blur', () => {
  if (game.state === 'playing') togglePause();
});

// Hiding the tab (switching tabs) also pauses a run in play: blur is not
// guaranteed on a tab switch, and requestAnimationFrame stopping only
// delays the simulation — the player would otherwise return instantly
// into a live field. Input clears held keys on the same event.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state === 'playing') togglePause();
});

// Full-window canvas (roadmap L-007): re-size the backing store when
// the window (or the stage, in fullscreen) changes size.
window.addEventListener('resize', resizeCanvas);
document.addEventListener('fullscreenchange', () => {
  updateFullscreenUI();
  resizeCanvas();
});

$('start-btn').addEventListener('click', startGame);
$('hearth-btn').addEventListener('click', () => {
  audio.unlock();
  // Blur like the settings buttons: a focused Hearth button would
  // re-fire on Enter/Space instead of starting a run on return.
  document.activeElement?.blur?.();
  els.hearthMessage.textContent = '';
  openHearth();
});
els.hearthBackBtn.addEventListener('click', () => {
  document.activeElement?.blur?.();
  closeHearth();
});
$('daily-btn').addEventListener('click', () => { audio.unlock(); startDaily(); });
els.lanternBtn.addEventListener('click', () => {
  document.activeElement?.blur?.();
  if (unlockedLanterns(loadMeta()).includes('flicker')) {
    store.set(LANTERN_KEY, selectedLantern() === 'flicker' ? 'classic' : 'flicker');
  }
  updateLanternUI();
});
// Play a seed (roadmap L-004): a bare seed or a pasted share line. Invalid
// input is rejected with a message and no run starts — silently falling
// back to a random seed would make the typed seed meaningless.
els.seedForm.addEventListener('submit', (e) => {
  e.preventDefault?.();
  const seed = parseSeed(els.seedInput.value);
  if (seed === null) {
    els.seedMessage.textContent = `Enter a seed from 0 to ${MAX_SEED}, or paste a share line.`;
    return;
  }
  els.seedMessage.textContent = '';
  startGame(seed);
});
$('share-btn').addEventListener('click', () => {
  if (!lastShareText) return;
  const clipboard = globalThis.navigator?.clipboard;
  if (!clipboard?.writeText) {
    els.shareFeedback.textContent = 'Copy is unavailable — select the share text above to copy it.';
    return;
  }
  els.shareFeedback.textContent = 'Copying…';
  Promise.resolve(clipboard.writeText(lastShareText)).then(
    () => { els.shareFeedback.textContent = 'Share text copied.'; },
    () => { els.shareFeedback.textContent = 'Copy failed — select the share text above to copy it.'; },
  );
});
$('resume-btn').addEventListener('click', () => {
  audio.unlock();
  // A dash queued while paused must not fire on resume (see startGame):
  // only clear on a genuine paused -> playing transition.
  if (game.state === 'paused') input.consumeActions();
  game.resume(); showOverlay(null);
});
$('pause-btn').addEventListener('click', () => {
  // HUD pause parity for mouse-only players (pause was P/Esc only): the
  // HUD is pointer-events:none except for this button, and the pause
  // overlay covers the stage once shown. Pause only — resuming stays with
  // the Resume button / P / Esc, so a stray click cannot resume a paused
  // run. Drop queued dash presses and blur, as on other transitions
  // into/out of 'playing'.
  if (game.state !== 'playing') return;
  input.consumeActions();
  document.activeElement?.blur?.();
  audio.unlock();
  togglePause();
});
els.recordsBtn.addEventListener('click', () => {
  // Menu toggle for the Hall of Records (L-006): blur first, like the
  // settings buttons, so Enter/Space cannot re-fire the toggle instead
  // of starting a run. Re-render so the toggle always shows the latest
  // table, including runs finished since the menu last rendered.
  document.activeElement?.blur?.();
  renderRecords();
  els.recordsMenu.classList.toggle('hidden');
  els.recordsBtn.setAttribute?.('aria-expanded', String(!els.recordsMenu.classList.contains('hidden')));
});
$('restart-btn').addEventListener('click', () => { audio.unlock(); startGame(); });
$('restart-btn-2').addEventListener('click', () => { audio.unlock(); startGame(); });
els.muteBtn.addEventListener('click', () => {
  // Unlike Start/Restart, this button stays visible and focused after a
  // click, so Enter (keydown activation) or Space (keyup activation)
  // would re-fire the toggle instead of starting a run — drop the
  // focus, as startGame() does.
  document.activeElement?.blur?.();
  settings.muted = !settings.muted;
  store.set('emberlight.muted', settings.muted);
  audio.setMuted(settings.muted);
  updateSettingsUI();
});
els.shakeBtn.addEventListener('click', () => {
  // Same focus trap as the mute button above: drop focus on click so
  // Enter/Space cannot re-fire the toggle.
  document.activeElement?.blur?.();
  settings.shake = !settings.shake;
  store.set('emberlight.shake', settings.shake);
  updateSettingsUI();
});
els.fullscreenBtn.addEventListener('click', () => {
  // Blur like the other settings buttons so Enter/Space cannot re-fire
  // the toggle, then toggle; fullscreenchange updates the label.
  document.activeElement?.blur?.();
  audio.unlock();
  toggleFullscreen();
});

updateSettingsUI();
updateLanternUI();
updateFullscreenUI();
renderAchievements();
renderDailyInfo();
renderMetaInfo();
renderRecords();
showOverlay('menu');
requestAnimationFrame(frame);
