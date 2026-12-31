import {
  ARENA_W, ARENA_H, PLAYER_RADIUS, PLAYER_SPEED, PLAYER_MAX_HP,
  LANTERN_MAX, LANTERN_DRAIN_PER_SEC, LANTERN_BASE_RADIUS, LANTERN_RADIUS_PER_CHARGE,
  FLICKER_AMPLITUDE, FLICKER_SPEED, FLICKER_BURST_PERIOD, FLICKER_BURST_DURATION, FLICKER_BURST_BONUS,
  PULSE_COST, PULSE_COOLDOWN, PULSE_RADIUS, PULSE_DAMAGE, PULSE_FLASH_DURATION,
  FLARE_COST, FLARE_COOLDOWN, FLARE_RANGE, FLARE_DAMAGE, FLARE_KNOCKBACK, FLARE_HALF_ANGLE,
  FLARE_HALF_ANGLE_PER_STACK, FLARE_FLASH_DURATION,
  SPARK_COST, SPARK_COST_ARC_WEB, SPARK_COOLDOWN, SPARK_RANGE, SPARK_DAMAGE, SPARK_CHAINS, SPARK_CHAIN_RANGE,
  SPARK_CHAIN_RANGE_ARC_WEB,
  SPARK_CHAIN_DAMAGE_MULT, SPARK_KNOCKBACK, SPARK_SPACED_MIN, SPARK_FLASH_DURATION,
  LASH_COST, LASH_COOLDOWN, LASH_RANGE, LASH_MAX_HP, LASH_DAMAGE, LASH_KNOCKBACK, LASH_TARGETS, LASH_FLASH_DURATION,
  REPRISAL_COST, REPRISAL_COOLDOWN, REPRISAL_RADIUS, REPRISAL_RADIUS_PER_STACK, REPRISAL_DAMAGE, REPRISAL_KNOCKBACK, REPRISAL_FLASH_DURATION,
  LANCE_COST, LANCE_COOLDOWN, LANCE_RANGE, LANCE_HALF_WIDTH, LANCE_HALF_WIDTH_PER_STACK, LANCE_DAMAGE, LANCE_KNOCKBACK, LANCE_FLASH_DURATION,
  SUNFALL_COST, SUNFALL_COOLDOWN, SUNFALL_RANGE, SUNFALL_RADIUS, SUNFALL_RADIUS_PER_STACK, SUNFALL_DAMAGE, SUNFALL_KNOCKBACK, SUNFALL_FLASH_DURATION,
  TETHER_COST, TETHER_COOLDOWN, TETHER_RANGE, TETHER_RANGE_PER_STACK, TETHER_PULL, TETHER_PULL_PER_STACK, TETHER_GAP, TETHER_MIN, TETHER_FLASH_DURATION,
  SUNSHOT_COST, SUNSHOT_COOLDOWN, SUNSHOT_RANGE, SUNSHOT_RANGE_PER_STACK, SUNSHOT_DAMAGE, SUNSHOT_KNOCKBACK, SUNSHOT_FLASH_DURATION,
  JAVELIN_COST, JAVELIN_COOLDOWN, JAVELIN_RANGE, JAVELIN_RANGE_PER_STACK, JAVELIN_DAMAGE, JAVELIN_KNOCKBACK, JAVELIN_SPEED, JAVELIN_SPEED_PER_STACK, JAVELIN_RADIUS, JAVELIN_LIFE,
  RING_COST, RING_COOLDOWN, RING_RANGE, RING_RANGE_PER_STACK, RING_MIN, RING_DAMAGE, RING_KNOCKBACK, RING_FLASH_DURATION,
  CROSS_COST, CROSS_COOLDOWN, CROSS_RANGE, CROSS_HALF_WIDTH, CROSS_HALF_WIDTH_PER_STACK, CROSS_MIN, CROSS_DAMAGE, CROSS_KNOCKBACK, CROSS_FLASH_DURATION,
  BACKDRAFT_COST, BACKDRAFT_COOLDOWN, BACKDRAFT_RANGE, BACKDRAFT_HALF_ANGLE, BACKDRAFT_HALF_ANGLE_PER_STACK, BACKDRAFT_MIN, BACKDRAFT_DAMAGE, BACKDRAFT_KNOCKBACK, BACKDRAFT_FLASH_DURATION,
  FLANK_COST, FLANK_COOLDOWN, FLANK_RANGE, FLANK_HALF_ANGLE, FLANK_HALF_ANGLE_PER_STACK, FLANK_MIN, FLANK_DAMAGE, FLANK_KNOCKBACK, FLANK_FLASH_DURATION,
  ARC_COST, ARC_COOLDOWN, ARC_RANGE, ARC_HALF_ANGLE, ARC_HALF_ANGLE_PER_STACK, ARC_MIN, ARC_DAMAGE, ARC_KNOCKBACK, ARC_FLASH_DURATION,
  X_COST, X_COOLDOWN, X_RANGE, X_HALF_WIDTH, X_HALF_WIDTH_PER_STACK, X_MIN, X_DAMAGE, X_KNOCKBACK, X_FLASH_DURATION,
  ENVELOP_COST, ENVELOP_COOLDOWN, ENVELOP_RANGE, ENVELOP_RANGE_PER_STACK, ENVELOP_DAMAGE, ENVELOP_KNOCKBACK, ENVELOP_FLASH_DURATION,
  BREAKER_COST, BREAKER_COOLDOWN, BREAKER_RANGE, BREAKER_MIN_HP, BREAKER_DAMAGE, BREAKER_DAMAGE_PER_STACK, BREAKER_KNOCKBACK, BREAKER_FLASH_DURATION,
  FARFALL_COST, FARFALL_COOLDOWN, FARFALL_RANGE, FARFALL_RADIUS, FARFALL_RADIUS_PER_STACK, FARFALL_MIN, FARFALL_DAMAGE, FARFALL_KNOCKBACK, FARFALL_FLASH_DURATION,
  SCOUR_COST, SCOUR_COOLDOWN, SCOUR_RANGE, SCOUR_RANGE_PER_STACK, SCOUR_MAX_HP, SCOUR_MIN, SCOUR_DAMAGE, SCOUR_KNOCKBACK, SCOUR_FLASH_DURATION,
  TAIL_COST, TAIL_COOLDOWN, TAIL_RANGE, TAIL_HALF_WIDTH, TAIL_HALF_WIDTH_PER_STACK, TAIL_MIN, TAIL_DAMAGE, TAIL_KNOCKBACK, TAIL_FLASH_DURATION,
  WAKE_COST, WAKE_COOLDOWN, WAKE_RANGE, WAKE_HALF_ANGLE, WAKE_HALF_ANGLE_PER_STACK, WAKE_MIN, WAKE_DAMAGE, WAKE_KNOCKBACK, WAKE_FLASH_DURATION,
  PINCER_COST, PINCER_COOLDOWN, PINCER_RANGE, PINCER_HALF_ANGLE, PINCER_HALF_ANGLE_PER_STACK, PINCER_MIN, PINCER_DAMAGE, PINCER_KNOCKBACK, PINCER_FLASH_DURATION,
  DIAMOND_COST, DIAMOND_COOLDOWN, DIAMOND_RANGE, DIAMOND_RANGE_PER_STACK, DIAMOND_MIN, DIAMOND_DAMAGE, DIAMOND_KNOCKBACK, DIAMOND_FLASH_DURATION,
  SQUARE_COST, SQUARE_COOLDOWN, SQUARE_RANGE, SQUARE_RANGE_PER_STACK, SQUARE_MIN, SQUARE_DAMAGE, SQUARE_KNOCKBACK, SQUARE_FLASH_DURATION,
  HEX_COST, HEX_COOLDOWN, HEX_RANGE, HEX_RANGE_PER_STACK, HEX_MIN, HEX_DAMAGE, HEX_KNOCKBACK, HEX_FLASH_DURATION,
  OCTAGON_COST, OCTAGON_COOLDOWN, OCTAGON_RANGE, OCTAGON_RANGE_PER_STACK, OCTAGON_MIN, OCTAGON_DAMAGE, OCTAGON_KNOCKBACK, OCTAGON_FLASH_DURATION,
  SHELL_COST, SHELL_COOLDOWN, SHELL_INNER, SHELL_OUTER, SHELL_OUTER_PER_STACK, SHELL_MIN, SHELL_DAMAGE, SHELL_KNOCKBACK, SHELL_FLASH_DURATION,
  STAR_COST, STAR_COOLDOWN, STAR_RANGE, STAR_HALF_WIDTH, STAR_HALF_WIDTH_PER_STACK, STAR_MIN, STAR_DAMAGE, STAR_KNOCKBACK, STAR_FLASH_DURATION,
  RHOMBUS_COST, RHOMBUS_COOLDOWN, RHOMBUS_INNER, RHOMBUS_OUTER, RHOMBUS_OUTER_PER_STACK, RHOMBUS_MIN, RHOMBUS_DAMAGE, RHOMBUS_KNOCKBACK, RHOMBUS_FLASH_DURATION,
  CRESCENT_COST, CRESCENT_COOLDOWN, CRESCENT_INNER, CRESCENT_OUTER, CRESCENT_OUTER_PER_STACK, CRESCENT_HALF_ANGLE, CRESCENT_MIN, CRESCENT_DAMAGE, CRESCENT_KNOCKBACK, CRESCENT_FLASH_DURATION,
  ECLIPSE_COST, ECLIPSE_COOLDOWN, ECLIPSE_INNER, ECLIPSE_OUTER, ECLIPSE_OUTER_PER_STACK, ECLIPSE_HALF_ANGLE, ECLIPSE_MIN, ECLIPSE_DAMAGE, ECLIPSE_KNOCKBACK, ECLIPSE_FLASH_DURATION,
  DIAGONAL_COST, DIAGONAL_COOLDOWN, DIAGONAL_INNER, DIAGONAL_OUTER, DIAGONAL_OUTER_PER_STACK, DIAGONAL_HALF_ANGLE, DIAGONAL_MIN, DIAGONAL_DAMAGE, DIAGONAL_KNOCKBACK, DIAGONAL_FLASH_DURATION,
  BROADSIDE_COST, BROADSIDE_COOLDOWN, BROADSIDE_INNER, BROADSIDE_OUTER, BROADSIDE_OUTER_PER_STACK, BROADSIDE_HALF_ANGLE, BROADSIDE_MIN, BROADSIDE_DAMAGE, BROADSIDE_KNOCKBACK, BROADSIDE_FLASH_DURATION,
  FRAME_COST, FRAME_COOLDOWN, FRAME_INNER, FRAME_OUTER, FRAME_OUTER_PER_STACK, FRAME_MIN, FRAME_DAMAGE, FRAME_KNOCKBACK, FRAME_FLASH_DURATION,
  HEXRING_COST, HEXRING_COOLDOWN, HEXRING_INNER, HEXRING_OUTER, HEXRING_OUTER_PER_STACK, HEXRING_MIN, HEXRING_DAMAGE, HEXRING_KNOCKBACK, HEXRING_FLASH_DURATION,
  OCTRING_COST, OCTRING_COOLDOWN, OCTRING_INNER, OCTRING_OUTER, OCTRING_OUTER_PER_STACK, OCTRING_MIN, OCTRING_DAMAGE, OCTRING_KNOCKBACK, OCTRING_FLASH_DURATION,
  DECAGON_COST, DECAGON_COOLDOWN, DECAGON_INNER, DECAGON_OUTER, DECAGON_OUTER_PER_STACK, DECAGON_MIN, DECAGON_DAMAGE, DECAGON_KNOCKBACK, DECAGON_FLASH_DURATION,
  DODECAGON_COST, DODECAGON_COOLDOWN, DODECAGON_INNER, DODECAGON_OUTER, DODECAGON_OUTER_PER_STACK, DODECAGON_MIN, DODECAGON_DAMAGE, DODECAGON_KNOCKBACK, DODECAGON_FLASH_DURATION,
  TETRADECAGON_COST, TETRADECAGON_COOLDOWN, TETRADECAGON_INNER, TETRADECAGON_OUTER, TETRADECAGON_OUTER_PER_STACK, TETRADECAGON_MIN, TETRADECAGON_DAMAGE, TETRADECAGON_KNOCKBACK, TETRADECAGON_FLASH_DURATION,
  HEXADECAOGON_COST, HEXADECAOGON_COOLDOWN, HEXADECAOGON_INNER, HEXADECAOGON_OUTER, HEXADECAOGON_OUTER_PER_STACK, HEXADECAOGON_MIN, HEXADECAOGON_DAMAGE, HEXADECAOGON_KNOCKBACK, HEXADECAOGON_FLASH_DURATION,
  POLYGON_RING_COOLDOWN,
  DASH_COOLDOWN, DASH_TIME, DASH_SPEED, DASH_DAMAGE, DASH_KNOCKBACK,
  SHADOW_WALKER_CHARGE_FRACTION, SHADOW_WALKER_SPEED_MULT,
  DASH_TRAIL_DURATION, DASH_TRAIL_DURATION_PER_STACK, DASH_TRAIL_RADIUS,
  DASH_TRAIL_DAMAGE, DASH_TRAIL_SPACING, CONTACT_INVULN,
  CONTACT_TOUCH_CD,
  EMBER_CHARGE_VALUE, BRAZIER_RADIUS, BRAZIER_REGEN, MAGNET_BASE_RADIUS, ENEMY_TYPES,
  WARDEN_HP_PER_EXTRA_BOSS_WAVE, HUSK_HP_PER_EXTRA_BOSS_WAVE, HUSK_KNOCKBACK_RESIST,
  PYRE_HP_PER_EXTRA_BOSS_WAVE,
  ENEMY_HP_TIER_WAVES, ENEMY_HP_PER_TIER,
  BOSS_SUMMON_RADIUS, BOSS_SUMMON_MIN_PLAYER_DIST, BOSS_SUMMON_INTERVAL, MAX_ENEMIES,
  WARDEN_ENRAGE_FRACTION, WARDEN_ENRAGE_SPEED_MULT, WARDEN_ENRAGE_SUMMON_INTERVAL,
  HUSK_ENRAGE_FRACTION, HUSK_ENRAGE_SPEED_MULT, HUSK_ENRAGE_SUMMON_INTERVAL,
  PYRE_ENRAGE_FRACTION, PYRE_ENRAGE_SPEED_MULT, PYRE_ENRAGE_SUMMON_INTERVAL,
  ELITE_CHANCE, ELITE_EMBER_DROPS, ELITE_HP_MULT, ELITE_MIN_WAVE, ELITE_RADIUS_BONUS,
  ELITE_SCORE_MULT, ELITE_AFFIX_IDS, ELITE_SWIFT_MULT, ELITE_ARMORED_MULT,
  ELITE_VAMPIRIC_HEAL, ELITE_VAMPIRIC_MIN_HIT,
  SPAWN_MIN_PLAYER_DIST,
  LIGHT_FEAR_SLOW, LIGHT_FEAR_WEAKEN_PER_TIER, LIGHT_FEAR_SLOW_MAX,
  DART_REST_TIME, DART_WINDUP_TIME, DART_BURST_TIME, DART_WINDUP_FACTOR, DART_BURST_FACTOR,
  LEECH_CONTACT_CHARGE_DRAIN, LEECH_LIGHT_FEAR_MULT,
  SPITTER_RANGE, SPITTER_HOLD_RANGE, SPITTER_WINDUP_TIME, SPITTER_COOLDOWN,
  SPITTER_WINDUP_FACTOR, SPITTER_PROJECTILE_SPEED, SPITTER_PROJECTILE_RADIUS,
  SPITTER_PROJECTILE_DAMAGE, SPITTER_PROJECTILE_LIFE,
  THIEF_STEAL_RADIUS, THIEF_STEAL_COUNT, THIEF_FLEE_TIME, THIEF_FLEE_SPEED_MULT,
  SPLITTER_CHILD_COUNT, SPLITTER_CHILD_OFFSET, ACOLYTE_AURA_RADIUS,
  SKITTER_WOBBLE, SKITTER_WOBBLE_FREQ, SKITTER_SPEED_PULSE,
  SKITTER_LUNGE_RANGE, SKITTER_LUNGE_COOLDOWN, SKITTER_WINDUP_TIME,
  SKITTER_LUNGE_TIME, SKITTER_WINDUP_FACTOR, SKITTER_LUNGE_FACTOR,
  BRUTE_CHARGE_RANGE, BRUTE_CHARGE_COOLDOWN, BRUTE_WINDUP_TIME,
  BRUTE_CHARGE_TIME, BRUTE_RECOVERY_TIME, BRUTE_WINDUP_FACTOR,
  BRUTE_CHARGE_FACTOR, BRUTE_TURN_RATE,
  BLOOM_FUSE_TIME, BLOOM_BLAST_PLAYER_RADIUS, BLOOM_BLAST_ENEMY_RADIUS, BLOOM_BLAST_DAMAGE, BLOOM_CHAIN_MAX_DEPTH,
  WORLD_EVENT_MIN_WAVE, WORLD_EVENT_CHANCE, WORLD_EVENT_IDS,
  FOG_RADIUS_MULT, RESTLESS_SPEED_MULT, RESTLESS_DRAIN_MULT,
  GLASS_LANTERN_CRIT_CHANCE, GLASS_LANTERN_CRIT_MULT, GLASS_LANTERN_CRIT_MAX,
  ECHO_DELAY, ECHO_DELAY_PER_STACK, ECHO_DAMAGE_MULT, ECHO_KNOCKBACK,
  REVERBERATION_MIN_STACKS, REVERBERATION_ECHOES,
  SOLAR_CROWD_MIN, SOLAR_BONUS_DAMAGE,
  GLASS_BLOOM_CHARM_TIME, GLASS_BLOOM_CHARM_PER_STACK,
  COMET_BONUS_DAMAGE, COMET_KNOCKBACK_MULT,
  DEEP_COAT_DURATION, DEEP_COAT_DURATION_PER_STACK, DEEP_COAT_RADIUS, DEEP_COAT_SLOW_MULT,
  SYNERGY_SUN_AURA_THORN_BONUS, SYNERGY_COMET_DASH_BONUS, SYNERGY_GUARDIAN_SLOW_MULT, EMBER_REAPER_MAX_PER_DASH,
  NOVA_MIN_STACKS, NOVA_RING_DPS, NOVA_RING_DURATION,
  SOLAR_HALO_MIN_STACKS, SOLAR_HALO_RADIUS,
  RELIC_SPOTS, RELIC_IDS, SUNSTONE_PULSE_RADIUS_BONUS, WARDING_BELL_INVULN_BONUS,
  RELIC_PICKUP_RADIUS,
} from './constants.js';
import { mulberry32, randRange, pick } from './rng.js';
import { buildWave, isBossWave, bossTypeForWave } from './waves.js';
import { rollBoons } from './boons.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Q05: one parameterized polygon (strip) distance shared by every
// polygon-shaped hit test. A shape is its set of strip axes; the
// distance is the max absolute projection of (dx, dy) on those axes.
// Axis vectors are used verbatim (not normalized): the square/hex/
// octagon strips use the unnormalized diagonal vectors (1, 1) and
// (1, -1), exactly as the original per-shape formulas did, while the
// regular n-gons use unit axes from regularAxes(). Inner/outer edges
// are strict `>` / inclusive `<= outer + e.radius`, preserving the
// original boundaries and body-touching outer edge.
export function regularAxes(count, rotation = 0) {
  const axes = [];
  for (let k = 0; k < count; k++) {
    const a = rotation + (k * Math.PI) / count;
    axes.push({ x: Math.cos(a), y: Math.sin(a) });
  }
  return axes;
}

export function polygonDistance(dx, dy, axes) {
  let d = 0;
  for (const axis of axes) {
    d = Math.max(d, Math.abs(dx * axis.x + dy * axis.y));
  }
  return d;
}

export function inPolygonAnnulus(e, p, axes, inner, outer) {
  const d = polygonDistance(e.x - p.x, e.y - p.y, axes);
  return d > inner && d <= outer + e.radius;
}

// Q11: pure readiness checks shared by the simulation gates and the
// displayed pulse/dash statuses. These read only their arguments - no
// RNG, no mutation, no Game state - so a display read can never change
// what fires. Resource readiness (cooldown + charge) is separate from
// target range: the HUD reports resource readiness, while update()
// additionally requires a live, unshielded target in pulse range.
export function pulseStatus(player) {
  if (player.pulseCd > 0) return 'cooldown';
  if (player.charge < PULSE_COST) return 'charge';
  return 'ready';
}

export const pulseResourceReady = (player) => pulseStatus(player) === 'ready';

export function dashStatus(player) {
  if (player.dashCd > 0 || player.dashTime > 0) return 'cooldown';
  return 'ready';
}

export const dashResourceReady = (player) => dashStatus(player) === 'ready';

export function hasPulseTarget(enemies, player, pulseRadius, isShielded = () => false) {
  return enemies.some((e) => !e.dead && !isShielded(e) && dist(e, player) <= pulseRadius + e.radius);
}

// Strip axes for the axis-aligned shapes. Frame reuses the square
// axes with an inner cutoff; Hexring/Octring reuse the hex/octagon
// axes likewise. Frozen: callers must not mutate shared geometry.
export const SQUARE_AXES = Object.freeze([{ x: 1, y: 0 }, { x: 0, y: 1 }]);
export const HEX_AXES = Object.freeze([...SQUARE_AXES, { x: 1, y: 1 }]);
export const OCTAGON_AXES = Object.freeze([...HEX_AXES, { x: 1, y: -1 }]);
// Q47: doOctagon only. Normalized diagonal axes, so every vertex of the
// band sits at OCTAGON_RANGE from the player instead of the diagonal
// vertices collapsing to range/sqrt(2). OCTAGON_AXES stays unnormalized
// because Octring reuses it with an inner cutoff.
export const OCTAGON_BAND_AXES = Object.freeze([
  { x: 1, y: 0 }, { x: 0, y: 1 },
  { x: Math.SQRT1_2, y: Math.SQRT1_2 }, { x: Math.SQRT1_2, y: -Math.SQRT1_2 },
]);

// Braziers are fixed: four points of safety the player shuttles between.
// The core tension of Emberlight: lantern charge drains, so you must keep
// moving between braziers and ember pickups instead of camping one spot.
export const BRAZIERS = [
  { x: 110, y: 110 }, { x: ARENA_W - 110, y: 110 },
  { x: 110, y: ARENA_H - 110 }, { x: ARENA_W - 110, y: ARENA_H - 110 },
];

// Q04 redundancy measurement: event type -> [family, charge cost].
// Every cost-debiting auto-attack emits exactly one event on a successful
// fire, so emit() can tally fires/hits/charge here without touching the
// individual do*() bodies. `echo` is excluded: it spends no charge and is
// derived from a pulse. `javelin` launches a projectile (its hits land
// later), so its `hit` count stays 0 at launch; `tether` pulls instead of
// hitting, counted via its `pulled` field. Purely observational: no gate,
// cost or cooldown reads this table.
export const ATTACK_TRACKING = {
  pulse: ['pulse', PULSE_COST],
  flare: ['cluster', FLARE_COST], lash: ['cluster', LASH_COST], sunfall: ['cluster', SUNFALL_COST],
  lance: ['single', LANCE_COST], sunshot: ['single', SUNSHOT_COST], javelin: ['single', JAVELIN_COST], breaker: ['single', BREAKER_COST],
  spark: ['other', SPARK_COST], tether: ['other', TETHER_COST], reprisal: ['other', REPRISAL_COST],
  ring: ['ring', RING_COST], cross: ['ring', CROSS_COST], backdraft: ['ring', BACKDRAFT_COST],
  flank: ['ring', FLANK_COST], arc: ['ring', ARC_COST], emberx: ['ring', X_COST],
  envelop: ['ring', ENVELOP_COST], farfall: ['ring', FARFALL_COST], scour: ['ring', SCOUR_COST],
  tail: ['ring', TAIL_COST], wake: ['ring', WAKE_COST], pincer: ['ring', PINCER_COST],
  diamond: ['ring', DIAMOND_COST], square: ['ring', SQUARE_COST], hex: ['ring', HEX_COST],
  octagon: ['ring', OCTAGON_COST], shell: ['ring', SHELL_COST], star: ['ring', STAR_COST],
  rhombus: ['ring', RHOMBUS_COST], crescent: ['ring', CRESCENT_COST], eclipse: ['ring', ECLIPSE_COST],
  diagonal: ['ring', DIAGONAL_COST], broadside: ['ring', BROADSIDE_COST], frame: ['ring', FRAME_COST],
  hexring: ['ring', HEXRING_COST], octring: ['ring', OCTRING_COST], decagon: ['ring', DECAGON_COST],
  dodecagon: ['ring', DODECAGON_COST], tetradecagon: ['ring', TETRADECAGON_COST], hexadecagon: ['ring', HEXADECAOGON_COST],
};

// Q12: names a test may select with setActiveAttacks(). Event names (the
// ATTACK_TRACKING keys) plus 'echo', the pulse-derived nova. Production
// never calls the setter: activeAttacks stays null, meaning all enabled.
export const SELECTABLE_ATTACKS = Object.freeze([...Object.keys(ATTACK_TRACKING), 'echo']);
const SELECTABLE_ATTACK_SET = new Set(SELECTABLE_ATTACKS);

export class Game {
  constructor(seed = 1) {
    this.seed = seed;
    this.rng = mulberry32(seed);
    // Meta-progression bonuses for the next run (roadmap L-005): set by
    // startGame(seed, bonuses) before reset() reads them. Defaults are
    // exactly the pre-meta behaviour, so headless callers omitting the
    // argument get the same run as before.
    this.metaBonuses = { maxHpBonus: 0, radiusBonus: 0, brazierRegenMult: 1, drainMult: 1, scoreMult: 1, ashesMult: 1 };
    // Hearth-unlocked boons for the next run (roadmap L-011): set by
    // startGame(seed, bonuses, unlockedBoons). Empty = the classic pool.
    this.unlockedBoons = new Set();
    // Lantern choice (roadmap L-019): set by startGame() before reset();
    // 'classic' (steady radius) is the default and always available.
    this.lanternId = 'classic';
    this.reset();
  }

  reset() {
    this.state = 'menu'; // menu | playing | paused | boon | gameover
    this.time = 0;
    this.tick = 0;
    this.score = 0;
    this.kills = 0;
    this.wave = 0;
    this.enemies = [];
    this.embers = [];
    this.particles = [];
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.events = [];
    // Q04: per-attack { family, fires, hits, charge } tallies, reset with
    // the run and filled only by emit() on successful fires.
    this.attackStats = {};
    // Q18: charge-loss attribution, reset with the run. `chargeLedger`
    // totals every actual loss by cause; `lastChargeLoss` names the most
    // recent discrete (attack/contact) loss for the HUD. Passive drain is
    // continuous and tiny per tick, so it fills the ledger only and never
    // overwrites a major loss.
    this.chargeLedger = { attack: 0, contact: 0, drain: 0 };
    this.lastChargeLoss = null;
    // Q12 test-only attack selection: null = every attack enabled (the
    // production default, restored on every reset/startGame).
    this.activeAttacks = null;
    this.offeredBoons = [];
    this.boonCounts = {};
    this.event = null; // world event id for the current wave, or null
    this.pulseFlash = 0;
    this.flareFlash = 0; // Flare cone flash (render only, decays in update())
    this.flareDx = 1; this.flareDy = 0; // aim axis of the last Flare (render only)
    this.sparkFlash = 0; // Chain Spark polyline flash (render only, decays in update())
    this.sparkTrail = []; // {x, y} waypoints of the last chain, player first (render only)
    this.lashFlash = 0; // Solar Lash hit-ring flash (render only, decays in update())
    this.lashFlashPoints = []; // {x, y} of the last Lash targets (render only)
    this.reprisalFlash = 0; // Ember Reprisal burst flash (render only, decays in update())
    this.lanceFlash = 0; // Radiant Lance beam flash (render only, decays in update())
    this.sunfallFlash = 0; // Sunfall splash flash (render only, decays in update())
    this.sunfallX = 0; this.sunfallY = 0; // centre of the last Sunfall blast
    this.tetherFlash = 0; // Lantern Tether ring flash (render only, decays in update())
    this.sunshotFlash = 0; // Sunshot tracer flash (render only, decays in update())
    this.ringFlash = 0; // Radiant Ring annulus flash (render only, decays in update())
    this.crossFlash = 0; // Ember Cross plus flash (render only, decays in update())
    this.crossDx = 1; this.crossDy = 0; // axis of the last Ember Cross (render only)
    this.backdraftFlash = 0; // Backdraft cone flash (render only, decays in update())
    this.backdraftDx = -1; this.backdraftDy = 0; // rear axis of the last Backdraft (render only)
    this.flankFlash = 0; // Ember Flank cone flash (render only, decays in update())
    this.flankDx = 1; this.flankDy = 0; // movement axis of the last Ember Flank (render only)
    this.arcFlash = 0; // Ember Arc sector flash (render only, decays in update())
    this.arcDx = 1; this.arcDy = 0; // facing axis of the last Ember Arc (render only)
    this.xFlash = 0; // Ember X diagonal flash (render only, decays in update())
    this.xDx = 1; this.xDy = 0; // movement axis of the last Ember X (render only)
    this.envelopFlash = 0; // Ember Envelop band flash (render only, decays in update())
    this.breakerFlash = 0; // Lantern Breaker strike flash (render only, decays in update())
    this.breakerX = 0; this.breakerY = 0; // target position of the last Lantern Breaker
    this.farfallFlash = 0; // Ember Farfall splash flash (render only, decays in update())
    this.farfallX = 0; this.farfallY = 0; // blast centre of the last Ember Farfall
    this.scourFlash = 0; // Ember Scour ring flash (render only, decays in update())
    this.tailFlash = 0; // Ember Tail rear-corridor flash (render only, decays in update())
    this.wakeFlash = 0; // Ember Wake rear-sector flash (render only, decays in update())
    this.wakeDx = -1; this.wakeDy = 0; // rear axis of the last Ember Wake (render only)
    this.pincerFlash = 0; // Ember Pincer twin-cone flash (render only, decays in update())
    this.pincerDx = 1; this.pincerDy = 0; // forward axis of the last Ember Pincer (render only)
    this.diamondFlash = 0; // Ember Diamond band flash (render only, decays in update())
    this.squareFlash = 0; // Ember Square band flash (render only, decays in update())
    this.hexFlash = 0; // Ember Hex band flash (render only, decays in update())
    this.octagonFlash = 0; // Ember Octagon band flash (render only, decays in update())
    this.shellFlash = 0; // Ember Shell annulus flash (render only, decays in update())
    this.starFlash = 0; // Ember Star spoke flash (render only, decays in update())
    this.rhombusFlash = 0; // Ember Rhombus ring flash (render only, decays in update())
    this.crescentFlash = 0; // Ember Crescent sector flash (render only, decays in update())
    this.crescentDx = 1; this.crescentDy = 0; // facing axis of the last Ember Crescent (render only)
    this.eclipseFlash = 0; // Ember Eclipse sector flash (render only, decays in update())
    this.eclipseDx = -1; this.eclipseDy = 0; // rear axis of the last Ember Eclipse (render only)
    this.diagonalFlash = 0; // Ember Diagonal sector flash (render only, decays in update())
    this.diagonalDx = 1; this.diagonalDy = 0; // movement axis of the last Ember Diagonal (render only)
    this.broadsideFlash = 0; // Ember Broadside sector flash (render only, decays in update())
    this.broadsideDx = 1; this.broadsideDy = 0; // movement axis of the last Ember Broadside (render only)
    this.frameFlash = 0; // Ember Frame ring flash (render only, decays in update())
    this.hexringFlash = 0; // Ember Hexring ring flash (render only, decays in update())
    this.octringFlash = 0; // Ember Octring ring flash (render only, decays in update())
    this.decagonFlash = 0; // Ember Decagon ring flash (render only, decays in update())
    this.dodecagonFlash = 0; // Ember Dodecagon ring flash (render only, decays in update())
    this.tetradecagonFlash = 0; // Ember Tetradecagon ring flash (render only, decays in update())
    this.hexadecagonFlash = 0; // Ember Hexadecagon ring flash (render only, decays in update())
    this.starDx = 1; this.starDy = 0; // movement axis of the last Ember Star (render only)
    this.sunshotX = 0; this.sunshotY = 0; // target position of the last Sunshot
    this.pendingEcho = 0; // seconds until a scheduled Echo Pulse nova fires
    this.pendingEchoCount = 0; // novas still to fire for the current pulse
    this.trail = []; // Ember Trail (L-059) segments: {x, y, life, hit:Set, fresh}
    this.puddles = []; // Deep Coat (L-014) light puddles: {x, y, life, maxLife}
    this.rings = []; // Nova Heart (L-017) burning rings: {x, y, radius, life, maxLife}
    this.blastChainDepth = 0; // Q14: nesting depth of explode() (0 = root kill)
    this.pendingExplosions = []; // Q24: {x, y, charmTimer, timer, depth} fuses set by a bloom/elite death
    this.projectiles = []; // Spitter (L-023) shots: {x, y, vx, vy, life, radius, damage}
    this.javelins = []; // Ember Javelin shots: {x, y, vx, vy, life, radius, damage, knockback}
    this.relics = []; // Relics v1 (L-018) unpicked: {id, x, y, radius}
    this.ownedRelics = new Set(); // picked relic ids, for the whole run
    this.placeRelics();
    this.player = {
      x: ARENA_W / 2, y: ARENA_H / 2, radius: PLAYER_RADIUS,
      hp: Math.max(2, PLAYER_MAX_HP + this.metaBonuses.maxHpBonus), maxHp: Math.max(2, PLAYER_MAX_HP + this.metaBonuses.maxHpBonus),
      charge: LANTERN_MAX, pulseCd: 0, dashCd: 0, flareCd: 0, sparkCd: 0, lashCd: 0, reprisalCd: 0, lanceCd: 0, sunfallCd: 0, tetherCd: 0, sunshotCd: 0, javelinCd: 0, ringCd: 0, crossCd: 0, backdraftCd: 0, flankCd: 0, arcCd: 0, xCd: 0, envelopCd: 0, breakerCd: 0, farfallCd: 0, scourCd: 0, tailCd: 0, wakeCd: 0, pincerCd: 0, diamondCd: 0, squareCd: 0, hexCd: 0, octagonCd: 0, shellCd: 0, starCd: 0, rhombusCd: 0, crescentCd: 0, eclipseCd: 0, diagonalCd: 0, broadsideCd: 0, frameCd: 0, hexringCd: 0, octringCd: 0, decagonCd: 0, dodecagonCd: 0, tetradecagonCd: 0, hexadecagonCd: 0, polygonRingCd: 0, invuln: 0, polygonCursor: 0,
      dashTime: 0, dashDx: 1, dashDy: 0, dashId: 0, facing: 1, lastDx: 1, lastDy: 0,
      trailDist: 0, // distance travelled since the last Ember Trail segment
      dashEmberBonus: 0, // Q17 Ember Reaper: bonus embers granted by the current dash
    };
  }

  // Place both relics on distinct seeded edge midpoints. A hash seeded
  // from the run seed (not this.rng) keeps placement deterministic
  // without shifting the spawn/drop/boon RNG stream.
  placeRelics() {
    const spots = [...RELIC_SPOTS];
    const pickRng = mulberry32((this.seed ^ 0x9e3779b9) >>> 0);
    for (let i = spots.length - 1; i > 0; i--) {
      const j = Math.floor(pickRng() * (i + 1));
      [spots[i], spots[j]] = [spots[j], spots[i]];
    }
    this.relics = RELIC_IDS.map((id, i) => ({
      id, x: spots[i].x, y: spots[i].y, radius: RELIC_PICKUP_RADIUS,
    }));
  }

  derivedStats() {
    const c = this.boonCounts;
    const n = (id) => c[id] ?? 0;
    // Q08: a polygon shape's growth stacks count its retired per-shape
    // boon plus the consolidated Sunpolygon, so legacy stacks keep
    // their exact effect and one draft pick grows every shape.
    const poly = (legacyId) => n(legacyId) + n('sunpolygon');
    // Damage boons scale with sqrt(stacks), not linearly: the first stack
    // keeps its full advertised value, but stacking one damaging boon to
    // 10+ (possible because a damaging boon is guaranteed every wave)
    // must not trivialise late waves. Linear stacking gave Thorn Glow
    // 39 dps at 13 stacks and Bright Pulse 9 damage / 260 radius at 5.
    return {
      // Wide Lantern / Ember Magnet / Heavy Lantern scale with sqrt(stacks)
      // like the damaging boons: linear stacking gave 9 stacks +225 lantern
      // radius (near-whole-arena light, defeating light-fear), a 358px
      // ember vacuum, and 8.2x knockback. First stack keeps full value.
      // Vital Ember stays linear (discrete HP), as do the already-exponential
      // Steady Flame / Swift Dash.
      // Meta (L-005) radius is a flat starting bonus under the boon's
      // sqrt stacking; it is set by startGame() and never changes mid-run.
      radiusBonus: this.metaBonuses.radiusBonus + 25 * Math.sqrt(n('wide-lantern')),
      drainMult: Math.pow(0.7, n('steady-flame')),
      dashCd: Math.max(0.8, DASH_COOLDOWN * Math.pow(0.65, n('swift-dash'))),
      // Q15 Shadow Walker: any Swift Dash stack enables the low-light
      // walk bonus; update() applies it only while charge is at or below
      // the threshold, so the bonus never latches or persists.
      shadowWalker: n('swift-dash') > 0,
      pulseDamage: PULSE_DAMAGE * (1 + 0.4 * Math.sqrt(n('bright-pulse'))),
      pulseRadius: PULSE_RADIUS * (1 + 0.2 * Math.sqrt(n('bright-pulse')))
        + (this.ownedRelics?.has('sunstone') ? SUNSTONE_PULSE_RADIUS_BONUS : 0),
      magnetRadius: MAGNET_BASE_RADIUS * (1 + 0.6 * Math.sqrt(n('ember-magnet'))),
      // Sun Aura synergy (L-015): Thorn Glow + Wide Lantern, flat bonus.
      thornDps: 3 * Math.sqrt(n('thorn-glow'))
        + (n('thorn-glow') > 0 && n('wide-lantern') > 0 ? SYNERGY_SUN_AURA_THORN_BONUS : 0),
      knockbackMult: 1 + 0.8 * Math.sqrt(n('heavy-lantern')),
      // Glass Lantern (L-011): pulse crit chance scales with sqrt(stacks)
      // and caps at GLASS_LANTERN_CRIT_MAX; no stack means no roll is
      // drawn in doPulse(), preserving seeded RNG streams for other runs.
      pulseCritChance: Math.min(GLASS_LANTERN_CRIT_MAX, GLASS_LANTERN_CRIT_CHANCE * Math.sqrt(n('glass-lantern'))),
      pulseCritMult: GLASS_LANTERN_CRIT_MULT,
      // Echo Pulse (L-057): 0 delay means no echo; stacks shorten the
      // delay compounding, but never below one stack's full effect.
      echoDelay: n('echo-pulse') > 0 ? ECHO_DELAY * Math.pow(ECHO_DELAY_PER_STACK, n('echo-pulse') - 1) : 0,
      echoDamageMult: ECHO_DAMAGE_MULT,
      // Reverberation (L-017): 0 without a stack; 1 below the threshold;
      // REVERBERATION_ECHOES at/above it.
      echoCount: n('echo-pulse') === 0 ? 0
        : n('echo-pulse') >= REVERBERATION_MIN_STACKS ? REVERBERATION_ECHOES : 1,
      // Arc Web (L-058): each stack adds one Chain Spark chain hop.
      sparkChains: SPARK_CHAINS + n('arc-web'),
      // Stormkeeper (Q16): any Arc Web stack enables spaced-hop damage.
      stormkeeper: n('arc-web') > 0,
      // Ember Reaper (Q17): Comet Heart + Ember Magnet together reap
      // guaranteed embers from dash kills (see the dash strike loop).
      emberReaper: n('comet-heart') > 0 && n('ember-magnet') > 0,
      // Ember Trail (L-059): 0 without a stack means dashes drop no
      // segments; extra stacks lengthen them compounding.
      dashTrailDuration: n('ember-trail') > 0
        ? DASH_TRAIL_DURATION * Math.pow(DASH_TRAIL_DURATION_PER_STACK, n('ember-trail') - 1) : 0,
      // Solar Crown (L-014): 0 without a stack means crowd pulses deal
      // only their normal damage; stacks scale with sqrt like damage boons.
      solarBonusDamage: SOLAR_BONUS_DAMAGE * Math.sqrt(n('solar-crown')),
      // Glass Bloom (L-014): 0 without a stack means pulses never charm;
      // extra stacks lengthen the charm compounding, like Echo Pulse.
      glassBloomCharmTime: n('glass-bloom') > 0
        ? GLASS_BLOOM_CHARM_TIME * Math.pow(GLASS_BLOOM_CHARM_PER_STACK, n('glass-bloom') - 1) : 0,
      // Comet Heart (L-014): 0 bonus / x1 knockback without a stack; bonus
      // damage scales with sqrt like other damage boons, knockback compounds.
      // Comet Dash synergy (L-015): Comet Heart + Swift Dash, flat bonus.
      cometBonusDamage: COMET_BONUS_DAMAGE * Math.sqrt(n('comet-heart'))
        + (n('comet-heart') > 0 && n('swift-dash') > 0 ? SYNERGY_COMET_DASH_BONUS : 0),
      cometKnockbackMult: n('comet-heart') > 0 ? Math.pow(COMET_KNOCKBACK_MULT, n('comet-heart')) : 1,
      // Deep Coat (L-014): 0 without a stack means dashes leave no puddle;
      // extra stacks lengthen the puddle compounding, like Glass Bloom.
      deepCoatDuration: n('deep-coat') > 0
        ? DEEP_COAT_DURATION * Math.pow(DEEP_COAT_DURATION_PER_STACK, n('deep-coat') - 1) : 0,
      // Nova Heart (L-017): 0 below NOVA_MIN_STACKS Bright Pulse stacks;
      // at/above it every pulse leaves a burning ring.
      novaRingDps: n('bright-pulse') >= NOVA_MIN_STACKS ? NOVA_RING_DPS : 0,
      // Solar Halo (L-017): 0 below SOLAR_HALO_MIN_STACKS Thorn Glow
      // stacks; at/above it the Thorn Glow burn extends past the lantern.
      thornHaloRadius: n('thorn-glow') >= SOLAR_HALO_MIN_STACKS ? SOLAR_HALO_RADIUS : 0,
      // Sunpiercer: each stack adds one more weakened Lash target.
      lashTargets: LASH_TARGETS + n('sunpiercer'),
      // Sunburst: each stack widens the Flare cone by a fixed angle.
      flareHalfAngle: FLARE_HALF_ANGLE + FLARE_HALF_ANGLE_PER_STACK * n('sunburst'),
      // Counterflare: each stack widens the Ember Reprisal burst by a fixed radius.
      reprisalRadius: REPRISAL_RADIUS + REPRISAL_RADIUS_PER_STACK * n('counterflare'),
      // Sunlance: each stack widens the Radiant Lance corridor by a fixed half-width.
      lanceHalfWidth: LANCE_HALF_WIDTH + LANCE_HALF_WIDTH_PER_STACK * n('sunlance'),
      // Sunshower: each stack widens the Sunfall splash by a fixed radius.
      sunfallRadius: SUNFALL_RADIUS + SUNFALL_RADIUS_PER_STACK * n('sunshower'),
      // Suntether: each stack widens the Tether range and strengthens its pull.
      tetherRange: TETHER_RANGE + TETHER_RANGE_PER_STACK * n('suntether'),
      tetherPull: TETHER_PULL + TETHER_PULL_PER_STACK * n('suntether'),
      // Sunsnipe: each stack extends the Sunshot snipe range.
      sunshotRange: SUNSHOT_RANGE + SUNSHOT_RANGE_PER_STACK * n('sunsnipe'),
      // Sunjavelin: each stack extends the Javelin range and speed.
      javelinRange: JAVELIN_RANGE + JAVELIN_RANGE_PER_STACK * n('sunjavelin'),
      javelinSpeed: JAVELIN_SPEED + JAVELIN_SPEED_PER_STACK * n('sunjavelin'),
      // Sunring: each stack extends the Radiant Ring band's outer range.
      ringRange: RING_RANGE + RING_RANGE_PER_STACK * n('sunring'),
      // Suncross: each stack widens the Ember Cross arms by a fixed half-width.
      crossHalfWidth: CROSS_HALF_WIDTH + CROSS_HALF_WIDTH_PER_STACK * n('suncross'),
      // Sunbackdraft: each stack widens the Backdraft rear cone.
      backdraftHalfAngle: BACKDRAFT_HALF_ANGLE + BACKDRAFT_HALF_ANGLE_PER_STACK * n('sunbackdraft'),
      // Sunflank: each stack widens the Ember Flank side cones.
      flankHalfAngle: FLANK_HALF_ANGLE + FLANK_HALF_ANGLE_PER_STACK * n('sunflank'),
      // Sunarc: each stack widens the Ember Arc front sector.
      arcHalfAngle: ARC_HALF_ANGLE + ARC_HALF_ANGLE_PER_STACK * n('sunarc'),
      // Sunx: each stack widens the Ember X arms by a fixed half-width.
      xHalfWidth: X_HALF_WIDTH + X_HALF_WIDTH_PER_STACK * n('sunx'),
      // Sunenvelop: each stack extends the Envelop band's outer range.
      envelopRange: ENVELOP_RANGE + ENVELOP_RANGE_PER_STACK * n('sunenvelop'),
      // Sunbreaker: each stack adds damage to the Lantern Breaker strike.
      breakerDamage: BREAKER_DAMAGE + BREAKER_DAMAGE_PER_STACK * n('sunbreaker'),
      // Sunfarfall: each stack widens the Ember Farfall splash.
      farfallRadius: FARFALL_RADIUS + FARFALL_RADIUS_PER_STACK * n('sunfarfall'),
      // Sunscour: each stack extends the Ember Scour band's outer range.
      scourRange: SCOUR_RANGE + SCOUR_RANGE_PER_STACK * n('sunscour'),
      // Suntail: each stack widens the Ember Tail rear corridor.
      tailHalfWidth: TAIL_HALF_WIDTH + TAIL_HALF_WIDTH_PER_STACK * n('suntail'),
      // Sunwake: each stack widens the Ember Wake rear sector.
      wakeHalfAngle: WAKE_HALF_ANGLE + WAKE_HALF_ANGLE_PER_STACK * n('sunwake'),
      // Sunpincer: each stack widens both Ember Pincer cones.
      pincerHalfAngle: PINCER_HALF_ANGLE + PINCER_HALF_ANGLE_PER_STACK * n('sunpincer'),
      // Sundiamond: each stack extends the Ember Diamond band's outer range.
      diamondRange: DIAMOND_RANGE + DIAMOND_RANGE_PER_STACK * n('sundiamond'),
      // Q08 Sunpolygon: each stack (legacy Sunsquare + Sunpolygon)
      // extends the Ember Square band's outer range.
      squareRange: SQUARE_RANGE + SQUARE_RANGE_PER_STACK * poly('sunsquare'),
      // Q08 Sunpolygon: legacy Sunhex + Sunpolygon stacks.
      hexRange: HEX_RANGE + HEX_RANGE_PER_STACK * poly('sunhex'),
      // Q08 Sunpolygon: legacy Sunoctagon + Sunpolygon stacks.
      octagonRange: OCTAGON_RANGE + OCTAGON_RANGE_PER_STACK * poly('sunoctagon'),
      // Sunshell: each stack extends the Ember Shell annulus's outer range.
      shellOuter: SHELL_OUTER + SHELL_OUTER_PER_STACK * n('sunshell'),
      // Sunstar: each stack widens every Ember Star spoke.
      starHalfWidth: STAR_HALF_WIDTH + STAR_HALF_WIDTH_PER_STACK * n('sunstar'),
      // Sunrhombus: each stack extends the Ember Rhombus ring's outer range.
      rhombusOuter: RHOMBUS_OUTER + RHOMBUS_OUTER_PER_STACK * n('sunrhombus'),
      // Suncrescent: each stack extends the Ember Crescent sector's outer range.
      crescentOuter: CRESCENT_OUTER + CRESCENT_OUTER_PER_STACK * n('suncrescent'),
      // Suneclipse: each stack extends the Ember Eclipse sector's outer range.
      eclipseOuter: ECLIPSE_OUTER + ECLIPSE_OUTER_PER_STACK * n('suneclipse'),
      // Sundiagonal: each stack extends the Ember Diagonal sectors' outer range.
      diagonalOuter: DIAGONAL_OUTER + DIAGONAL_OUTER_PER_STACK * n('sundiagonal'),
      // Sunbroadside: each stack extends the Ember Broadside sectors' outer range.
      broadsideOuter: BROADSIDE_OUTER + BROADSIDE_OUTER_PER_STACK * n('sunbroadside'),
      // Q08 Sunpolygon: legacy Sunframe + Sunpolygon stacks.
      frameOuter: FRAME_OUTER + FRAME_OUTER_PER_STACK * poly('sunframe'),
      // Q08 Sunpolygon: legacy Sunhexring + Sunpolygon stacks.
      hexringOuter: HEXRING_OUTER + HEXRING_OUTER_PER_STACK * poly('sunhexring'),
      // Q08 Sunpolygon: legacy Sunoctring + Sunpolygon stacks.
      octringOuter: OCTRING_OUTER + OCTRING_OUTER_PER_STACK * poly('sunoctring'),
      // Q08 Sunpolygon: legacy Sundecagon + Sunpolygon stacks.
      decagonOuter: DECAGON_OUTER + DECAGON_OUTER_PER_STACK * poly('sundecagon'),
      // Q08 Sunpolygon: legacy Sundodecagon + Sunpolygon stacks.
      dodecagonOuter: DODECAGON_OUTER + DODECAGON_OUTER_PER_STACK * poly('sundodecagon'),
      // Q08 Sunpolygon: legacy Suntetradecagon + Sunpolygon stacks.
      tetradecagonOuter: TETRADECAGON_OUTER + TETRADECAGON_OUTER_PER_STACK * poly('suntetradecagon'),
      // Q08 Sunpolygon: no legacy boon existed; Sunpolygon stacks only
      // (the phantom 'sunhexadecagon' count still counts if present).
      hexadecagonOuter: HEXADECAOGON_OUTER + HEXADECAOGON_OUTER_PER_STACK * poly('sunhexadecagon'),
    };
  }

  lanternRadius() {
    let radius = LANTERN_BASE_RADIUS + this.player.charge * LANTERN_RADIUS_PER_CHARGE + this.derivedStats().radiusBonus;
    // Flicker lantern (L-019): breathe sinusoidally and burst out for a
    // short window each period, as a pure function of this.time (no RNG
    // draw, so seeded spawn/drop/boon streams are unchanged).
    if (this.lanternId === 'flicker') {
      radius *= 1 + FLICKER_AMPLITUDE * Math.sin(this.time * FLICKER_SPEED);
      if (this.time % FLICKER_BURST_PERIOD < FLICKER_BURST_DURATION) radius += FLICKER_BURST_BONUS;
    }
    // Fog surge shrinks the whole lantern (boon bonus included): the light
    // hole, light-fear slow and Thorn Glow all read this radius, so they
    // all follow the fog instead of drifting out of sync.
    return this.event === 'fog-surge' ? radius * FOG_RADIUS_MULT : radius;
  }

  // Keep every enemy inside the arena: knockback, separation pushes, and
  // dart bursts all move enemies directly, and an enemy pushed past an
  // edge used to vanish from the canvas while still dealing Thorn Glow
  // and contact damage — the enemy-side version of the player knockback
  // bug fixed in iteration 0.
  clampEnemy(e) {
    e.x = clamp(e.x, e.radius, ARENA_W - e.radius);
    e.y = clamp(e.y, e.radius, ARENA_H - e.radius);
  }

  // Fraction of enemy speed inside the lantern radius, weakening with
  // wave tier so the light bubble stops being a safe holding pen late.
  lightSlowFactor() {
    const tier = Math.max(0, Math.floor((this.wave - 1) / ENEMY_HP_TIER_WAVES));
    let factor = Math.min(LIGHT_FEAR_SLOW_MAX, LIGHT_FEAR_SLOW + tier * LIGHT_FEAR_WEAKEN_PER_TIER);
    // Guardian synergy (Q13): radius (Wide Lantern) + control (Heavy
    // Lantern) strengthen the slow inside the lantern only; either
    // boon alone leaves the tier factor unchanged.
    if ((this.boonCounts?.['wide-lantern'] ?? 0) > 0 && (this.boonCounts?.['heavy-lantern'] ?? 0) > 0) {
      factor *= SYNERGY_GUARDIAN_SLOW_MULT;
    }
    return factor;
  }

  startGame(seed, metaBonuses, unlockedBoons = [], lanternId = 'classic') {
    // Reseed only when a seed is supplied: the browser passes a fresh one
    // on every start so no two page-load runs replay the same spawn
    // positions, speeds, ember drops and boon rolls, while headless
    // callers that omit it keep the construction seed (reproducible).
    if (seed !== undefined) { this.seed = seed; this.rng = mulberry32(seed); }
    // Meta bonuses (roadmap L-005) are set before reset() so the starting
    // HP/radius/regen read them. Normalise defensively: omitted or
    // malformed values fall back to the no-bonus defaults, so a bad
    // caller can never grant negative HP or a dead lantern.
    const b = metaBonuses ?? {};
    const mult = (v) => Number.isFinite(v) && v > 0 ? v : 1;
    this.metaBonuses = {
      // Fragile Flame (L-012) makes maxHpBonus negative: allow down to -4
      // so starting HP never drops below the 2 HP floor in reset().
      maxHpBonus: Number.isFinite(b.maxHpBonus) ? Math.max(-4, Math.floor(b.maxHpBonus)) : 0,
      radiusBonus: Number.isFinite(b.radiusBonus) ? Math.max(0, b.radiusBonus) : 0,
      brazierRegenMult: mult(b.brazierRegenMult),
      drainMult: mult(b.drainMult),
      scoreMult: mult(b.scoreMult),
      ashesMult: mult(b.ashesMult),
    };
    // Normalise to a Set of known unlock ids before reset(); unknown ids
    // are harmless (rollBoons only matches `unlock` fields), and an
    // omitted argument keeps the classic eight-boon pool.
    this.unlockedBoons = new Set(unlockedBoons instanceof Set ? unlockedBoons : (unlockedBoons ?? []));
    // Lantern choice (L-019): only 'classic' and 'flicker' exist; any
    // other value falls back to classic so a bad caller cannot invent a
    // lantern. main.js only passes unlocked ids.
    this.lanternId = lanternId === 'flicker' ? 'flicker' : 'classic';
    this.reset();
    this.state = 'playing';
    this.startWave(1);
    this.emit('start');
  }

  // RNG-state accessors for mid-run snapshots (roadmap L-001): capture the
  // run RNG's position with getRngState() and restore it with
  // setRngState() so the next spawns, drops and boon rolls repeat exactly.
  // Delegates to the current rng, so startGame() reseeding stays correct.
  getRngState() { return this.rng.getState(); }
  setRngState(state) { this.rng.setState(state); }

  // Q12 test-only: restrict dispatch to the named attacks (event names,
  // see SELECTABLE_ATTACKS). Inactive attacks never fire, so a test need
  // not hold every other cooldown at 99; disabled attacks spend no
  // charge and set no cooldown. Throws on unknown names so a typo fails
  // loudly instead of silently disabling everything. Production code
  // never calls this, and reset() restores the all-enabled default.
  setActiveAttacks(names) {
    if (!Array.isArray(names)) throw new TypeError('setActiveAttacks expects an array of attack names');
    for (const name of names) {
      if (!SELECTABLE_ATTACK_SET.has(name)) throw new Error(`unknown attack: ${name}`);
    }
    this.activeAttacks = new Set(names);
    return this;
  }

  isAttackActive(name) {
    return this.activeAttacks === null || this.activeAttacks.has(name);
  }

  // Roll this wave's world event (see constants.js): at most one, replaced
  // on every startWave, so events never stack. Emitted before the wave/boss
  // event so main.js can append the event to the wave banner instead of
  // overwriting it with a second banner in the same frame.
  rollWorldEvent(n) {
    this.event = null;
    if (n < WORLD_EVENT_MIN_WAVE || this.rng() >= WORLD_EVENT_CHANCE) return;
    this.event = WORLD_EVENT_IDS[Math.floor(this.rng() * WORLD_EVENT_IDS.length)];
    this.emit('event', { id: this.event, wave: n });
  }

  startWave(n) {
    this.projectiles = []; // leftover spitter shots do not carry into the next wave
    this.javelins = []; // in-flight javelins do not carry into the next wave
    this.wave = n;
    this.spawnQueue = buildWave(n);
    this.spawnTimer = 0.5;
    this.rollWorldEvent(n);
    this.emit(isBossWave(n) ? 'boss' : 'wave', { wave: n, bossType: bossTypeForWave(n) });
  }

  applyBoon(id) {
    this.boonCounts[id] = (this.boonCounts[id] ?? 0) + 1;
    if (id === 'vital-ember') {
      this.player.maxHp += 1;
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 2);
    }
    this.emit('boon', { id });
    // Nova Heart (L-017): the pick that reaches the threshold evolves
    // Bright Pulse exactly once (later stacks only grow pulse stats).
    if (id === 'bright-pulse' && this.boonCounts[id] === NOVA_MIN_STACKS) {
      this.emit('evolution', { id: 'nova-heart', from: 'bright-pulse' });
    }
    // Solar Halo (L-017): the pick that reaches the threshold evolves
    // Thorn Glow exactly once (later stacks only grow thorn dps).
    if (id === 'thorn-glow' && this.boonCounts[id] === SOLAR_HALO_MIN_STACKS) {
      this.emit('evolution', { id: 'solar-halo', from: 'thorn-glow' });
    }
    // Reverberation (L-017): the pick that reaches the threshold evolves
    // Echo Pulse exactly once (later stacks only shorten the echo delay).
    if (id === 'echo-pulse' && this.boonCounts[id] === REVERBERATION_MIN_STACKS) {
      this.emit('evolution', { id: 'reverberation', from: 'echo-pulse' });
    }
  }

  chooseBoon(id) {
    if (this.state !== 'boon') return false;
    if (!this.offeredBoons.includes(id)) return false;
    this.applyBoon(id);
    this.offeredBoons = [];
    this.state = 'playing';
    this.startWave(this.wave + 1);
    return true;
  }

  pause() { if (this.state === 'playing') this.state = 'paused'; }
  resume() { if (this.state === 'paused') this.state = 'playing'; }

  drainEvents() {
    const out = this.events;
    this.events = [];
    return out;
  }

  // Q18: record an actual charge loss by cause. `amount` is the real
  // (post-clamp) loss, so a hit at 5% charge counts 5, not the nominal
  // 8. Discrete losses replace `lastChargeLoss`; drain only accrues.
  recordChargeLoss(kind, amount, attack = null) {
    if (!amount || amount <= 0) return;
    this.chargeLedger[kind] = (this.chargeLedger[kind] ?? 0) + amount;
    if (kind !== 'drain') {
      this.lastChargeLoss = { kind, amount, attack, label: attack ?? 'hit' };
    }
  }

  emit(type, data = {}) {
    // type last: a payload field named `type` (kill/dashhit carry the
    // enemy's kind) must not shadow the event type — spreading data
    // second turned every 'kill' into an event typed 'shade'/'skitter',
    // so handleEvents()/audio never saw a 'kill' at all.
    this.events.push({ ...data, type });
    // Q04 tally (observational only, see ATTACK_TRACKING): a failed gate
    // emits nothing, so only actual fires are counted here.
    const tracked = ATTACK_TRACKING[type];
    if (tracked) {
      const entry = this.attackStats[type] ??= { family: tracked[0], fires: 0, hits: 0, charge: 0 };
      entry.fires += 1;
      entry.hits += data.hit ?? data.pulled ?? 0;
      // Every tracked emit follows its charge debit. Most costs are the
      // fixed table value, but spark's varies (Arc Web lowers it), so a
      // caller may pass the actual `cost` debited; default to the table.
      const cost = data.cost ?? tracked[1];
      entry.charge += cost;
      // Q18: record the actual loss for this fire, not the nominal one.
      this.recordChargeLoss('attack', cost, type);
    }
  }

  addParticle(x, y, vx, vy, life, color, size) {
    this.particles.push({ x, y, vx, vy, life, maxLife: life, color, size });
  }

  burst(x, y, count, color, speed = 120) {
    for (let i = 0; i < count; i++) {
      const a = this.rng() * Math.PI * 2;
      const s = speed * (0.3 + this.rng() * 0.7);
      this.addParticle(x, y, Math.cos(a) * s, Math.sin(a) * s, 0.4 + this.rng() * 0.4, color, 2 + this.rng() * 2);
    }
  }

  spawnEnemy(type, near = null, eliteOverride = undefined) {
    const def = ENEMY_TYPES[type];
    // Elite roll, before any position draw: a seeded chance on non-boss,
    // non-summon spawns from ELITE_MIN_WAVE. Bosses are never elite, and
    // boss summons (near != null) keep their previous RNG sequence.
    // eliteOverride forces the outcome (tests pin both branches without
    // hunting for a lucky seed); undefined takes the seeded roll.
    const elite = !def.boss && (eliteOverride !== undefined
      ? eliteOverride
      : !near && this.wave >= ELITE_MIN_WAVE && this.rng() < ELITE_CHANCE);
    // Elite affix (L-027): one more seeded roll, only for a naturally
    // rolled elite — a forced eliteOverride spawn stays affix-free so
    // tests pin affixes explicitly, and non-elite streams draw nothing.
    const affix = elite && eliteOverride === undefined
      ? ELITE_AFFIX_IDS[Math.floor(this.rng() * ELITE_AFFIX_IDS.length)]
      : null;
    const radius = def.radius + (elite ? ELITE_RADIUS_BONUS : 0);
    let x = 0, y = 0;
    if (near) {
      // Boss summon: appear on a ring around the boss (see
      // BOSS_SUMMON_RADIUS), re-rolled to keep a minimum distance from
      // the player so the summon is a threat, not an instant hit. When
      // the boss is close to the player no ring point may reach the
      // minimum (at 20px away only the exact far point does), so all 8
      // re-rolls can fail; fall back to the furthest angle tried, not
      // the last one — the last angle averaged 60.7px from the player
      // (worst 40px) in a 200-seed probe, point-blank for a summon.
      // A try meeting the minimum still wins immediately, so the
      // common case and the RNG consumption are unchanged.
      let bestX = 0, bestY = 0, bestDist = -1;
      for (let tries = 0; tries < 8; tries++) {
        const a = this.rng() * Math.PI * 2;
        x = clamp(near.x + Math.cos(a) * BOSS_SUMMON_RADIUS, radius, ARENA_W - radius);
        y = clamp(near.y + Math.sin(a) * BOSS_SUMMON_RADIUS, radius, ARENA_H - radius);
        const d = Math.hypot(x - this.player.x, y - this.player.y);
        if (d >= BOSS_SUMMON_MIN_PLAYER_DIST) break;
        if (d > bestDist) { bestDist = d; bestX = x; bestY = y; }
      }
      if (bestDist >= 0 && Math.hypot(x - this.player.x, y - this.player.y) < BOSS_SUMMON_MIN_PLAYER_DIST) {
        x = bestX; y = bestY;
      }
    } else {
      // Spawn on an edge, at least SPAWN_MIN_PLAYER_DIST from the player so
      // entry is readable. Keep the furthest try: when the player hugs a
      // corner all 12 tries can miss, and falling back to the last try
      // spawned an enemy point-blank (the same all-miss hole boss summons
      // fixed by keeping the furthest ring angle tried). A try meeting the
      // minimum still wins immediately, so the common case and the RNG
      // consumption are unchanged.
      let bestX = 0, bestY = 0, bestDist = -1;
      for (let tries = 0; tries < 12; tries++) {
        const edge = Math.floor(this.rng() * 4);
        if (edge === 0) { x = randRange(this.rng, 30, ARENA_W - 30); y = 24; }
        else if (edge === 1) { x = randRange(this.rng, 30, ARENA_W - 30); y = ARENA_H - 24; }
        else if (edge === 2) { x = 24; y = randRange(this.rng, 30, ARENA_H - 30); }
        else { x = ARENA_W - 24; y = randRange(this.rng, 30, ARENA_H - 30); }
        const d = Math.hypot(x - this.player.x, y - this.player.y);
        if (d >= SPAWN_MIN_PLAYER_DIST) break;
        if (d > bestDist) { bestDist = d; bestX = x; bestY = y; }
      }
      if (bestDist >= 0 && Math.hypot(x - this.player.x, y - this.player.y) < SPAWN_MIN_PLAYER_DIST) {
        x = bestX; y = bestY;
      }
    }
    // Edge spawn coordinates (24px) sit inside large enemy radii (bosses
    // are 28-30px), so clamp into the arena the same as knockback.
    x = clamp(x, radius, ARENA_W - radius);
    y = clamp(y, radius, ARENA_H - radius);
    // Bosses grow tougher on later boss waves (Wardens per 5 waves, Husks
    // per 10, Pyres per 15); other types gain +1 HP per 5-wave tier
    // instead, so stacked damage boons stay relevant without making early
    // waves harder than the base HP values.
    const baseHp = type === 'warden'
      ? def.hp + Math.max(0, Math.floor(this.wave / 5) - 1) * WARDEN_HP_PER_EXTRA_BOSS_WAVE
      : type === 'husk'
        ? def.hp + Math.max(0, Math.floor(this.wave / 10) - 1) * HUSK_HP_PER_EXTRA_BOSS_WAVE
        : type === 'pyre'
          ? def.hp + Math.max(0, Math.floor(this.wave / 15) - 1) * PYRE_HP_PER_EXTRA_BOSS_WAVE
          : def.hp + Math.max(0, Math.floor((this.wave - 1) / ENEMY_HP_TIER_WAVES)) * ENEMY_HP_PER_TIER;
    // Elites carry triple the tier-scaled HP of their base type.
    const hp = elite ? baseHp * ELITE_HP_MULT : baseHp;
    this.enemies.push({
      type, x, y, radius, hp, maxHp: hp, elite, affix,
      // Restless dark: spawns during the wave move faster. Applied at
      // spawn (all of a wave's enemies spawn during that wave, so the
      // stored speed carries the event without a per-step check).
      speed: def.speed * randRange(this.rng, 0.9, 1.1) * (this.event === 'restless-dark' ? RESTLESS_SPEED_MULT : 1) * (affix === 'swift' ? ELITE_SWIFT_MULT : 1), damage: def.damage,
      seed: this.rng() * Math.PI * 2, spawnGrace: 0.35, touchCd: 0, dashHitId: 0,
      charmTimer: 0, // Glass Bloom (L-014): seconds of charm left on a bloom
      // Dart burst cycle (0 = resting, 1 = winding up, 2 = bursting).
      // Initialised for every enemy so the update loop needs no branching
      // on type presence; only darts advance the cycle.
      dartPhase: 0, dartTimer: DART_REST_TIME, dartDx: 1, dartDy: 0,
      // Spitter shot cycle (0 = waiting/cooldown, 1 = winding up).
      // Initialised for every enemy so the update loop needs no
      // branching on type presence; only spitters advance the cycle.
      spitPhase: 0, spitTimer: SPITTER_COOLDOWN, spitDx: 1, spitDy: 0,
      // Skitter lunge cycle (0 = approaching, 1 = winding up, 2 = lunging).
      // Initialised for every enemy; only skitters advance the cycle.
      skitterPhase: 0, skitterTimer: SKITTER_LUNGE_COOLDOWN, skitterDx: 1, skitterDy: 0,
      // Brute charge cycle (0 = approaching, 1 = winding up, 2 = charging,
      // 3 = recovering). Initialised for every enemy; only brutes advance it.
      brutePhase: 0, bruteTimer: BRUTE_CHARGE_COOLDOWN, bruteDx: 1, bruteDy: 0,
      // Thief hoard (stolen field embers, dropped on death) and the flee
      // timer set by a landed steal. Initialised for every enemy; only
      // thieves use them.
      hoard: 0, thiefFleeTimer: 0,
      // Bosses summon on their own timer from spawn (see
      // BOSS_SUMMON_INTERVAL); non-bosses never summon, so 0 suffices.
      summonTimer: def.boss ? BOSS_SUMMON_INTERVAL : 0,
      enraged: false, // Bosses (L-026): set once at their enrage fraction.
    });
  }

  // A thief's landed contact steal (L-024): remove up to THIEF_STEAL_COUNT
  // nearest untaken field embers within THIEF_STEAL_RADIUS and bank them
  // in the thief's hoard, then set its flee timer so it runs from the
  // player. Only called on a landed hit, like touchCd consumption.
  stealEmbers(thief) {
    const near = this.embers
      .filter((ember) => !ember.taken && dist(ember, thief) < THIEF_STEAL_RADIUS)
      .sort((a, b) => dist(a, thief) - dist(b, thief));
    const stolen = near.slice(0, THIEF_STEAL_COUNT);
    for (const ember of stolen) ember.taken = true;
    thief.hoard = (thief.hoard ?? 0) + stolen.length;
    thief.thiefFleeTimer = THIEF_FLEE_TIME;
    if (stolen.length > 0) this.emit('steal', { x: thief.x, y: thief.y, count: stolen.length });
  }

  // A splitter bursting on death (L-025): spawn up to SPLITTER_CHILD_COUNT
  // splitlings beside the corpse, capped by MAX_ENEMIES like boss summons.
  // Children are appended to the live array, so the enemy loop's snapshot
  // keeps them from acting until the next step; no RNG draw.
  splitSplitter(splitter) {
    const live = this.enemies.filter((e) => !e.dead).length;
    const room = Math.min(SPLITTER_CHILD_COUNT, MAX_ENEMIES - live);
    if (room <= 0) return;
    const def = ENEMY_TYPES.splitling;
    const hp = def.hp + Math.max(0, Math.floor((this.wave - 1) / ENEMY_HP_TIER_WAVES)) * ENEMY_HP_PER_TIER;
    for (let i = 0; i < room; i++) {
      const side = i === 0 ? -1 : 1;
      const x = clamp(splitter.x + side * SPLITTER_CHILD_OFFSET, def.radius, ARENA_W - def.radius);
      const y = clamp(splitter.y, def.radius, ARENA_H - def.radius);
      this.enemies.push({
        type: 'splitling', x, y, radius: def.radius, hp, maxHp: hp, elite: false,
        speed: def.speed, damage: def.damage,
        seed: 0, spawnGrace: 0.35, touchCd: 0, dashHitId: 0,
        charmTimer: 0, dartPhase: 0, dartTimer: DART_REST_TIME, dartDx: 1, dartDy: 0,
        spitPhase: 0, spitTimer: SPITTER_COOLDOWN, spitDx: 1, spitDy: 0,
        skitterPhase: 0, skitterTimer: SKITTER_LUNGE_COOLDOWN, skitterDx: 1, skitterDy: 0,
        brutePhase: 0, bruteTimer: BRUTE_CHARGE_COOLDOWN, bruteDx: 1, bruteDy: 0,
        hoard: 0, thiefFleeTimer: 0, summonTimer: 0,
      });
    }
    this.emit('split', { x: splitter.x, y: splitter.y, count: room });
  }

  // Pulse-shield (L-025): true when another living acolyte stands within
  // ACOLYTE_AURA_RADIUS of `enemy`. The acolyte's own aura never shields
  // itself, so a lone acolyte stays pulse-able; a second acolyte shields
  // the first. Only the pulse family checks this — dash, flare, spark,
  // Thorn Glow and bloom blasts ignore the aura.
  isPulseShielded(enemy) {
    if (!enemy || enemy.dead) return false;
    return this.enemies.some((other) => other !== enemy && !other.dead
      && other.type === 'acolyte' && dist(enemy, other) <= ACOLYTE_AURA_RADIUS);
  }

  damageEnemy(enemy, amount, knockDx = 0, knockDy = 0, knockForce = 0) {
    // Armored elite (L-027): incoming damage is halved.
    if (enemy.affix === 'armored') amount *= ELITE_ARMORED_MULT;
    enemy.hp -= amount;
    // Vampiric elite (L-027): a real hit (>= ELITE_VAMPIRIC_MIN_HIT,
    // post-Armor) it survives heals it, capped at maxHp. Sub-threshold
    // per-step DOT ticks do not heal, so light alone cannot sustain it.
    if (enemy.affix === 'vampiric' && amount >= ELITE_VAMPIRIC_MIN_HIT && enemy.hp > 0 && !enemy.dead) {
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + ELITE_VAMPIRIC_HEAL);
    }
    // The Husk resists knockback, so pulses/dashes cannot hold it at range
    // the way they hold a Warden; its speed does the rest of the closing.
    if (enemy.type === 'husk') knockForce *= HUSK_KNOCKBACK_RESIST;
    if (knockForce > 0 && (knockDx || knockDy)) {
      const len = Math.hypot(knockDx, knockDy) || 1;
      enemy.x += (knockDx / len) * knockForce;
      enemy.y += (knockDy / len) * knockForce;
    }
    this.clampEnemy(enemy);
    if (enemy.hp <= 0 && !enemy.dead) {
      enemy.dead = true;
      this.kills += 1;
      // Trials vows (L-012): score multiplier applies to the whole kill
      // award, floored so score stays integral.
      this.score += Math.floor(ENEMY_TYPES[enemy.type].score * (enemy.elite ? ELITE_SCORE_MULT : 1) * this.metaBonuses.scoreMult);
      this.burst(enemy.x, enemy.y, enemy.type === 'warden' ? 40 : 10, '#ffb347');
      // A bloom killed by a blast after a lethal explosion must not chain
      // another explosion after gameover: the killing bloom's own blast
      // pass still lands (simultaneous, see explode()), but a second
      // explosion would keep damaging and scoring after the run ended.
      // While the run is playing, chains propagate as before.
      // Q14: chains are capped at BLOOM_CHAIN_MAX_DEPTH nested
      // explosions; past the cap the blast still lands but the bloom
      // does not detonate further.
      if (enemy.type === 'bloom' && this.state === 'playing' && this.blastChainDepth < BLOOM_CHAIN_MAX_DEPTH) this.scheduleExplosion(enemy);
      // Explosive elite (L-027): detonates like a bloom, but a bloom
      // already exploded above, so only non-blooms detonate here.
      if (enemy.type !== 'bloom' && enemy.affix === 'explosive' && this.state === 'playing' && this.blastChainDepth < BLOOM_CHAIN_MAX_DEPTH) this.scheduleExplosion(enemy);
      if (enemy.type === 'thief' && (enemy.hoard ?? 0) > 0) {
        // The hoard drops as embers at the death position (fixed offsets,
        // no RNG draw), so a thief killed after a steal pays back.
        for (let i = 0; i < enemy.hoard; i++) {
          const a = i * 2.4;
          this.embers.push({
            x: clamp(enemy.x + Math.cos(a) * 10, 6, ARENA_W - 6),
            y: clamp(enemy.y + Math.sin(a) * 10, 6, ARENA_H - 6),
            radius: 6, value: EMBER_CHARGE_VALUE,
          });
        }
      }
      if (enemy.type === 'splitter' && this.state === 'playing') this.splitSplitter(enemy);
      if (enemy.elite) {
        // Elites always drop ELITE_EMBER_DROPS embers (the second offset
        // so the two do not sit on top of each other), instead of the
        // usual 55% single-drop roll.
        this.embers.push({ x: enemy.x, y: enemy.y, radius: 6, value: EMBER_CHARGE_VALUE });
        for (let i = 1; i < ELITE_EMBER_DROPS; i++) {
          const a = this.rng() * Math.PI * 2;
          this.embers.push({
            x: clamp(enemy.x + Math.cos(a) * 10, 6, ARENA_W - 6),
            y: clamp(enemy.y + Math.sin(a) * 10, 6, ARENA_H - 6),
            radius: 6, value: EMBER_CHARGE_VALUE,
          });
        }
      } else if (this.event === 'ember-storm' || this.rng() < 0.55) {
        // Ember storm: every non-elite kill drops an ember (skipping the
        // drop roll entirely), instead of the usual 55% chance.
        this.embers.push({ x: enemy.x, y: enemy.y, radius: 6, value: EMBER_CHARGE_VALUE });
      }
      this.emit('kill', { enemyType: enemy.type, x: enemy.x, y: enemy.y, elite: !!enemy.elite, affix: enemy.affix ?? null });
    }
  }

  explode(bloom) {
    // Q14: track nesting so damageEnemy() can cap chained detonations.
    this.blastChainDepth += 1;
    try {
      // Bloom death damages the player if close and damages nearby enemies.
      // A Glass Bloom-charmed bloom is friendly: its blast still hurts
      // neighbouring enemies, but never the player.
      if ((bloom.charmTimer ?? 0) <= 0 && dist(bloom, this.player) < BLOOM_BLAST_PLAYER_RADIUS && this.player.invuln <= 0 && this.player.dashTime <= 0) {
        this.hurtPlayer(1, bloom.x, bloom.y);
      }
      for (const other of this.enemies) {
        if (other !== bloom && !other.dead && dist(other, bloom) < BLOOM_BLAST_ENEMY_RADIUS) {
          this.damageEnemy(other, BLOOM_BLAST_DAMAGE);
        }
      }
      this.emit('explode', { x: bloom.x, y: bloom.y });
    } finally {
      this.blastChainDepth -= 1;
    }
  }

  // Q24: a bloom (or explosive elite) death starts a fuse instead of
  // detonating immediately, so the player can step out of the blast
  // radius while the warning ring is up. The snapshot freezes the
  // blast centre and charm state at death; damage is measured at
  // fire time. depth is one past the blast that caused this kill
  // (blastChainDepth is the firing parent's depth inside explode(),
  // 0 for a root kill), preserving the Q14 chain cap.
  scheduleExplosion(enemy) {
    this.pendingExplosions.push({
      x: enemy.x, y: enemy.y, charmTimer: enemy.charmTimer ?? 0,
      timer: BLOOM_FUSE_TIME, depth: this.blastChainDepth + 1,
    });
  }

  // Tick pending fuses (called once per update(), before movement and
  // attacks). Due fuses fire in schedule order; a fuse whose blast
  // kills another bloom schedules that bloom's own fuse, so chains
  // unfold one fuse at a time and stay visible. Restores the outer
  // blastChainDepth so a root fuse leaves it at 0.
  updatePendingExplosions(dt) {
    if (this.pendingExplosions.length === 0) return;
    for (const entry of this.pendingExplosions) entry.timer -= dt;
    const due = this.pendingExplosions.filter((e) => e.timer <= 0);
    this.pendingExplosions = this.pendingExplosions.filter((e) => e.timer > 0);
    for (const entry of due) {
      if (this.state !== 'playing') break;
      const outer = this.blastChainDepth;
      this.blastChainDepth = entry.depth - 1;
      try { this.explode(entry); } finally { this.blastChainDepth = outer; }
      if (this.state !== 'playing') break;
    }
  }

  // Returns whether damage actually landed: false when invulnerability
  // or a dash blocked the hit, so callers (the contact check) can tell
  // a landed hit from a blocked attempt.
  hurtPlayer(amount, fromX = this.player.x, fromY = this.player.y, extraChargeDrain = 0) {
    if (this.player.invuln > 0 || this.player.dashTime > 0) return false;
    this.player.hp = Math.max(0, this.player.hp - amount);
    const chargeBeforeHit = this.player.charge;
    this.player.charge = Math.max(0, this.player.charge - 8 - extraChargeDrain);
    // Q18: contact loss (8 base, + LEECH_CONTACT_CHARGE_DRAIN for leeches),
    // recorded as the actual post-clamp loss.
    this.recordChargeLoss('contact', chargeBeforeHit - this.player.charge);
    this.player.invuln = CONTACT_INVULN + (this.ownedRelics?.has('warding-bell') ? WARDING_BELL_INVULN_BONUS : 0);
    // A source exactly on the player has no away direction: dividing by
    // `hypot || 1` produced a (0, 0) knockback and left the player overlapped
    // with the enemy/bloom. Fall back to a deterministic east push, matching
    // the coincident-enemy drift in the enemy loop.
    const kx = this.player.x - fromX;
    const ky = this.player.y - fromY;
    const len = Math.hypot(kx, ky);
    const pushX = len > 0 ? (kx / len) * 14 : 14;
    const pushY = len > 0 ? (ky / len) * 14 : 0;
    this.player.x = clamp(this.player.x + pushX, this.player.radius, ARENA_W - this.player.radius);
    this.player.y = clamp(this.player.y + pushY, this.player.radius, ARENA_H - this.player.radius);
    this.burst(this.player.x, this.player.y, 8, '#ff5a6a', 100);
    this.emit('hurt', { hp: this.player.hp });
    if (this.player.hp <= 0) {
      this.state = 'gameover';
      this.emit('gameover', { score: this.score, wave: this.wave });
    } else {
      // Ember Reprisal: a landed, survived hit flares the lantern back
      // at everything nearby. doReprisal() rechecks its own gates.
      if (this.isAttackActive('reprisal')) this.doReprisal();
    }
    return true;
  }

  // Ember Reprisal: reactive radial burst fired from hurtPlayer() on a
  // landed, survived hit. The cooldown is set before the damage loop, so
  // a bloom blast from a reprisal kill cannot re-trigger it. Not
  // pulse-family: acolyte-shielded enemies take the burst like Flare
  // and Spark. Returns false without consuming charge or cooldown when
  // the gate fails or nothing living is in range.
  doReprisal() {
    const p = this.player;
    if (p.reprisalCd > 0 || p.charge < REPRISAL_COST) return false;
    const radius = this.derivedStats().reprisalRadius;
    if (!this.enemies.some((e) => !e.dead && dist(e, p) <= radius + e.radius)) return false;
    p.charge -= REPRISAL_COST;
    p.reprisalCd = REPRISAL_COOLDOWN;
    this.reprisalFlash = REPRISAL_FLASH_DURATION;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-burst
      if (dist(e, p) <= radius + e.radius) {
        hit++;
        const knockDx = dist(e, p) > 0 ? e.x - p.x : p.facing;
        const knockDy = dist(e, p) > 0 ? e.y - p.y : 0;
        this.damageEnemy(e, REPRISAL_DAMAGE, knockDx, knockDy, REPRISAL_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('reprisal', { hit });
    return true;
  }

  doPulse() {
    const p = this.player;
    const stats = this.derivedStats();
    if (!pulseResourceReady(p)) return false;
    p.charge -= PULSE_COST;
    p.pulseCd = PULSE_COOLDOWN;
    this.pulseFlash = PULSE_FLASH_DURATION;
    // Spitter projectiles (L-023) are destroyed by a pulse in range,
    // before the enemy loop so a shot cannot hit on the pulse step.
    if (this.projectiles.length > 0) {
      this.projectiles = this.projectiles.filter((proj) => dist(proj, p) > stats.pulseRadius + proj.radius);
    }
    let hit = 0;
    let crit = 0;
    const hitEnemies = [];
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      // A bloom killed here explodes, and a lethal explosion ends the run:
      // later enemies must not take pulse damage after death, just as the
      // phases after this one already stop on a death (see update()).
      // The explosion's own blast pass still lands — that is the kill's
      // effect, not a later hit.
      if (this.state !== 'playing') break;
      const d = dist(e, p);
      // Acolyte aura: a shielded enemy takes no pulse damage or knockback
      // and is not counted as a hit, so Solar Crown cannot re-damage it
      // either (it only re-damages hitEnemies).
      if (d <= stats.pulseRadius + e.radius && !this.isPulseShielded(e)) {
        hit++;
        hitEnemies.push(e);
        // Glass Lantern (L-011): roll per hit only when a stack is held,
        // so unstacked runs draw no extra RNG. A crit doubles the damage
        // and leaves a gold flash particle (no RNG, like the hit itself).
        const isCrit = stats.pulseCritChance > 0 && this.rng() < stats.pulseCritChance;
        if (isCrit) {
          crit++;
          this.addParticle(e.x, e.y, 0, 0, 0.3, '#ffe27a', 4);
        }
        // An enemy exactly on the player has no radial knockback direction
        // ((0, 0) used to skip the knockback entirely and leave it on top
        // of the player); push it along the player's facing instead.
        const knockDx = d > 0 ? e.x - p.x : p.facing;
        const knockDy = d > 0 ? e.y - p.y : 0;
        this.damageEnemy(e, stats.pulseDamage * (isCrit ? stats.pulseCritMult : 1), knockDx, knockDy, 46 * stats.knockbackMult);
        // Glass Bloom (L-014): a surviving bloom hit by a pulse is
        // charmed; a killed one explodes normally (charm never applies).
        if (this.state === 'playing' && !e.dead && e.type === 'bloom' && stats.glassBloomCharmTime > 0) {
          e.charmTimer = stats.glassBloomCharmTime;
        }
      }
    }
    // Solar Crown (L-014): a crowd pulse deals bonus damage to each
    // enemy it hit. Only while still playing (a lethal bloom explosion
    // mid-pulse ends the step) and skipping enemies already killed.
    if (this.state === 'playing' && hit >= SOLAR_CROWD_MIN && stats.solarBonusDamage > 0) {
      for (const e of hitEnemies) {
        if (!e.dead && this.state === 'playing') this.damageEnemy(e, stats.solarBonusDamage);
      }
    }
    // Nova Heart (L-017): a pulse at NOVA_MIN_STACKS+ Bright Pulse stacks
    // leaves a burning ring anchored at the pulse origin. Only while
    // still playing — a lethal bloom explosion ends the step first.
    if (this.state === 'playing' && stats.novaRingDps > 0) {
      this.rings.push({ x: p.x, y: p.y, radius: stats.pulseRadius, life: NOVA_RING_DURATION, maxLife: NOVA_RING_DURATION });
    }
    this.emit('pulse', { hit, crit });
    // Echo Pulse (L-057): schedule the delayed nova(s). Only while still
    // playing — a pulse that ended the run schedules nothing. At
    // REVERBERATION_MIN_STACKS+ stacks stats.echoCount is 2 (Reverberation).
    if (this.state === 'playing' && stats.echoDelay > 0) {
      this.pendingEcho = stats.echoDelay;
      this.pendingEchoCount = stats.echoCount;
    }
    return true;
  }

  // Echo Pulse (roadmap L-057): the delayed second nova scheduled by
  // doPulse(). Same radius as the pulse, half damage and knockback, no
  // charge or cooldown cost, and no Glass Lantern crit roll (crits are a
  // pulse property). Hits enemies at their current positions when it
  // fires, so knockback that pushed an enemy out of range protects it.
  // Sets pulseFlash so the existing ring draws the echo.
  doEcho() {
    const p = this.player;
    const stats = this.derivedStats();
    this.pulseFlash = PULSE_FLASH_DURATION;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-echo
      // Same acolyte aura as doPulse(): echo novas cannot hurt shielded
      // enemies or knock them back.
      if (dist(e, p) <= stats.pulseRadius + e.radius && !this.isPulseShielded(e)) {
        hit++;
        const knockDx = dist(e, p) > 0 ? e.x - p.x : p.facing;
        const knockDy = dist(e, p) > 0 ? e.y - p.y : 0;
        this.damageEnemy(e, stats.pulseDamage * stats.echoDamageMult, knockDx, knockDy, ECHO_KNOCKBACK * stats.knockbackMult);
      }
    }
    this.emit('echo', { hit });
  }

  // Flare (roadmap L-056): auto-fired cone into the densest cluster.
  // The caller (update()) gates on cooldown/charge/pulse-on-cooldown;
  // here the trigger is rechecked and the cone aims at the midpoint of
  // the closest pair of living enemies within FLARE_RANGE (ties keep
  // the first pair scanned — deterministic, no RNG). Needs ≥2 targets:
  // a lone enemy is the pulse's job. Returns false without consuming
  // charge or cooldown when the gate or cluster check fails.
  doFlare() {
    const p = this.player;
    if (p.flareCd > 0 || p.pulseCd <= 0 || p.charge < FLARE_COST) return false;
    const inRange = this.enemies.filter((e) => !e.dead && dist(e, p) <= FLARE_RANGE + e.radius);
    if (inRange.length < 2) return false;
    let pair = null, pairDist = Infinity;
    for (let i = 0; i < inRange.length; i++) {
      for (let j = i + 1; j < inRange.length; j++) {
        const d = dist(inRange[i], inRange[j]);
        if (d < pairDist) { pairDist = d; pair = [inRange[i], inRange[j]]; }
      }
    }
    const aimX = (pair[0].x + pair[1].x) / 2 - p.x;
    const aimY = (pair[0].y + pair[1].y) / 2 - p.y;
    const aimLen = Math.hypot(aimX, aimY) || 1;
    p.charge -= FLARE_COST;
    p.flareCd = FLARE_COOLDOWN;
    this.flareFlash = FLARE_FLASH_DURATION;
    this.flareDx = aimX / aimLen; this.flareDy = aimY / aimLen;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-flare
      const d = dist(e, p);
      if (d > FLARE_RANGE + e.radius) continue;
      const cos = d > 0 ? ((e.x - p.x) * aimX + (e.y - p.y) * aimY) / (d * aimLen) : 1;
      if (Math.acos(clamp(cos, -1, 1)) > this.derivedStats().flareHalfAngle) continue;
      hit++;
      this.damageEnemy(e, FLARE_DAMAGE, e.x - p.x, e.y - p.y, FLARE_KNOCKBACK * this.derivedStats().knockbackMult);
    }
    this.emit('flare', { hit });
    return true;
  }

  // Chain Spark (roadmap L-058): auto-fired single-target attack that
  // arcs to neighbours. The primary is the nearest living enemy within
  // SPARK_RANGE; each hop then hits the nearest unhit living enemy within
  // SPARK_CHAIN_RANGE of the previous target (ties keep the first scanned
  // — deterministic, no RNG), for derivedStats().sparkChains hops, with
  // damage decaying by SPARK_CHAIN_DAMAGE_MULT per hop. The caller
  // (update()) fires it only on a pulse-ready step where no pulse fired,
  // so it fills the just-outside-pulse-radius gap like Flare but by
  // chain targeting. Returns false without consuming charge or cooldown
  // when the gate fails or no enemy is in range.
  doSpark() {
    const p = this.player;
    const web = this.derivedStats().stormkeeper;
    const cost = web ? SPARK_COST_ARC_WEB : SPARK_COST;
    if (p.sparkCd > 0 || p.charge < cost) return false;
    const alive = () => this.enemies.filter((e) => !e.dead);
    const nearest = (from, range, exclude) => {
      let best = null, bestD = Infinity;
      for (const e of alive()) {
        if (exclude.has(e)) continue;
        const d = dist(e, from);
        if (d <= range + e.radius && d < bestD) { best = e; bestD = d; }
      }
      return best;
    };
    // Stormkeeper (Q30): with Arc Web, hops jump to the farthest unhit
    // enemy in range instead of the nearest, so the chain travels
    // through spaced enemies and the SPARK_SPACED_MIN full-damage
    // bonus actually triggers (nearest-hop targeting kept clustered
    // hops at a 33.9px median). Still first-scanned tie-break.
    const farthest = (from, range, exclude) => {
      let best = null, bestD = -Infinity;
      for (const e of alive()) {
        if (exclude.has(e)) continue;
        const d = dist(e, from);
        if (d <= range + e.radius && d > bestD) { best = e; bestD = d; }
      }
      return best;
    };
    const primary = nearest(p, SPARK_RANGE, new Set());
    if (!primary) return false;
    p.charge -= cost;
    p.sparkCd = SPARK_COOLDOWN;
    const hitSet = new Set();
    const trail = [{ x: p.x, y: p.y }];
    let from = p, target = primary, hop = 0;
    let hit = 0;
    while (target) {
      if (this.state !== 'playing') break; // lethal bloom explosion mid-chain
      hit++;
      trail.push({ x: target.x, y: target.y });
      // Stormkeeper (Q16): with Arc Web, a hop jumping at least
      // SPARK_SPACED_MIN from the previous target deals full damage;
      // shorter (clustered) hops decay as before. The primary hop
      // (hop 0, from the player) always deals full damage.
      const spaced = hop > 0 && this.derivedStats().stormkeeper
        && dist(target, from) >= SPARK_SPACED_MIN;
      const damage = spaced ? SPARK_DAMAGE
        : SPARK_DAMAGE * Math.pow(SPARK_CHAIN_DAMAGE_MULT, hop);
      this.damageEnemy(target, damage, target.x - from.x, target.y - from.y, SPARK_KNOCKBACK * this.derivedStats().knockbackMult);
      hitSet.add(target);
      from = target;
      target = hop < this.derivedStats().sparkChains
        ? (web ? farthest(from, SPARK_CHAIN_RANGE_ARC_WEB, hitSet) : nearest(from, SPARK_CHAIN_RANGE, hitSet))
        : null;
      hop++;
    }
    this.sparkFlash = SPARK_FLASH_DURATION;
    this.sparkTrail = trail;
    this.emit('spark', { hit, cost });
    return true;
  }

  // Solar Lash: a finisher auto-attack. The caller (update()) fires it
  // only between pulses — pulse on cooldown — and only when no flare
  // fired this step, so a cluster never takes both together. Targets
  // are the weakest living enemies within LASH_RANGE (lowest HP, ties
  // by nearest, then first scanned — deterministic, no RNG) with HP at
  // most LASH_MAX_HP, up to derivedStats().lashTargets (Sunpiercer
  // adds one per stack). Returns false without consuming charge or
  // cooldown when the gate fails or no weakened enemy is in range.
  doLash() {
    const p = this.player;
    if (p.lashCd > 0 || p.pulseCd <= 0 || p.charge < LASH_COST) return false;
    const targets = this.enemies
      .filter((e) => !e.dead && e.hp <= LASH_MAX_HP && dist(e, p) <= LASH_RANGE + e.radius)
      .sort((a, b) => a.hp - b.hp || dist(a, p) - dist(b, p))
      .slice(0, this.derivedStats().lashTargets);
    if (!targets.length) return false;
    p.charge -= LASH_COST;
    p.lashCd = LASH_COOLDOWN;
    let hit = 0;
    const points = [];
    for (const target of targets) {
      if (this.state !== 'playing') break; // lethal bloom explosion mid-lash
      if (target.dead) continue;
      hit++;
      points.push({ x: target.x, y: target.y });
      this.damageEnemy(target, LASH_DAMAGE, target.x - p.x, target.y - p.y, LASH_KNOCKBACK * this.derivedStats().knockbackMult);
    }
    this.lashFlash = LASH_FLASH_DURATION;
    this.lashFlashPoints = points;
    this.emit('lash', { hit });
    return true;
  }

  // Radiant Lance: a linear auto-attack. The caller (update()) fires it
  // only on a pulse-ready step where no pulse and no spark fired, so it
  // fills the long-range gap past SPARK_RANGE (or Spark's cooldown). The
  // beam runs along lastDx/lastDy (initially east, matching facing); an
  // enemy is hit when its body touches the corridor: projection along
  // the axis within 0..LANCE_RANGE and perpendicular distance within
  // LANCE_HALF_WIDTH. Not pulse-family: acolyte-shielded enemies take
  // it. Returns false without consuming charge or cooldown when the
  // gate fails or nothing touches the corridor.
  doLance() {
    const p = this.player;
    if (p.lanceCd > 0 || p.pulseCd > 0 || p.charge < LANCE_COST) return false;
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const ux = p.lastDx / len, uy = p.lastDy / len;
    const halfWidth = this.derivedStats().lanceHalfWidth;
    const inCorridor = (e) => {
      const along = (e.x - p.x) * ux + (e.y - p.y) * uy;
      const perp = Math.abs((e.x - p.x) * uy - (e.y - p.y) * ux);
      return along >= -e.radius && along <= LANCE_RANGE + e.radius && perp <= halfWidth + e.radius;
    };
    if (!this.enemies.some((e) => !e.dead && inCorridor(e))) return false;
    p.charge -= LANCE_COST;
    p.lanceCd = LANCE_COOLDOWN;
    this.lanceFlash = LANCE_FLASH_DURATION;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-beam
      if (inCorridor(e)) {
        hit++;
        this.damageEnemy(e, LANCE_DAMAGE, ux, uy, LANCE_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('lance', { hit });
    return true;
  }

  // Sunfall: an enemy-centred splash. The caller (update()) fires it only
  // between pulses — pulse on cooldown — and only when no flare or lash
  // fired this step, so it never competes with them. The blast centres on
  // the nearest living enemy beyond the pulse radius but within
  // SUNFALL_RANGE, and only when at least two living enemies crowd its
  // SUNFALL_RADIUS splash; it damages every living enemy in that splash,
  // knocking each away from the centre. Returns false without consuming
  // charge or cooldown when the gate fails or no crowded cluster is in
  // range.
  doSunfall() {
    const p = this.player;
    if (p.sunfallCd > 0 || p.pulseCd <= 0 || p.charge < SUNFALL_COST) return false;
    const pulseR = this.derivedStats().pulseRadius;
    let centre = null, centreD = Infinity;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = dist(e, p);
      if (d > pulseR + e.radius && d <= SUNFALL_RANGE + e.radius && d < centreD) { centre = e; centreD = d; }
    }
    if (!centre) return false;
    const splashR = this.derivedStats().sunfallRadius;
    const crowded = this.enemies.filter((e) => !e.dead && dist(e, centre) <= splashR + e.radius).length >= 2;
    if (!crowded) return false;
    p.charge -= SUNFALL_COST;
    p.sunfallCd = SUNFALL_COOLDOWN;
    this.sunfallX = centre.x; this.sunfallY = centre.y;
    this.sunfallFlash = SUNFALL_FLASH_DURATION;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-splash
      if (dist(e, centre) > splashR + e.radius) continue;
      hit++;
      this.damageEnemy(e, SUNFALL_DAMAGE, e.x - centre.x, e.y - centre.y, SUNFALL_KNOCKBACK * this.derivedStats().knockbackMult);
    }
    this.emit('sunfall', { hit });
    return true;
  }

  // Lantern Tether: a positioning auto-attack fired between pulses when
  // at least TETHER_MIN living enemies are within TETHER_RANGE. Each
  // pulled enemy moves toward the player by at most TETHER_PULL, and
  // never closer than TETHER_GAP beyond touch range, so the pull itself
  // cannot cause a contact hit. No damage: no acolyte-shield check, no
  // death-step guards, no RNG draw. Returns false without consuming
  // charge or cooldown when the gate fails.
  doTether() {
    const p = this.player;
    if (p.tetherCd > 0 || p.pulseCd <= 0 || p.charge < TETHER_COST) return false;
    const { tetherRange, tetherPull } = this.derivedStats();
    const inRange = this.enemies.filter((e) => !e.dead && dist(e, p) <= tetherRange + e.radius);
    if (inRange.length < TETHER_MIN) return false;
    p.charge -= TETHER_COST;
    p.tetherCd = TETHER_COOLDOWN;
    this.tetherFlash = TETHER_FLASH_DURATION;
    let pulled = 0;
    for (const e of inRange) {
      const d = dist(e, p);
      const step = Math.min(tetherPull, d - (e.radius + p.radius) - TETHER_GAP);
      if (d <= 0 || step <= 0) continue;
      e.x -= ((e.x - p.x) / d) * step;
      e.y -= ((e.y - p.y) / d) * step;
      e.x = clamp(e.x, e.radius, ARENA_W - e.radius);
      e.y = clamp(e.y, e.radius, ARENA_H - e.radius);
      pulled++;
    }
    this.emit('tether', { pulled });
    return true;
  }

  // Sunshot: a long-range snipe fired between pulses when no Flare, Lash,
  // Sunfall or Tether fired this step. It targets the farthest living
  // enemy beyond the pulse radius but within the derived sunshotRange.
  // Returns false
  // without consuming charge or cooldown when the gate fails or no such
  // enemy is in range.
  doSunshot() {
    const p = this.player;
    if (p.sunshotCd > 0 || p.pulseCd <= 0 || p.charge < SUNSHOT_COST) return false;
    const pulseR = this.derivedStats().pulseRadius;
    let target = null, targetD = -1;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = dist(e, p);
      if (d > pulseR + e.radius && d <= this.derivedStats().sunshotRange + e.radius && d > targetD) { target = e; targetD = d; }
    }
    if (!target) return false;
    p.charge -= SUNSHOT_COST;
    p.sunshotCd = SUNSHOT_COOLDOWN;
    this.sunshotX = target.x; this.sunshotY = target.y;
    this.sunshotFlash = SUNSHOT_FLASH_DURATION;
    this.damageEnemy(target, SUNSHOT_DAMAGE, target.x - p.x, target.y - p.y, SUNSHOT_KNOCKBACK * this.derivedStats().knockbackMult);
    this.emit('sunshot', { hit: 1 });
    return true;
  }

  // Ember Javelin: a travelling projectile fired between pulses when no
  // earlier auto-attack fired this step. It launches at the nearest
  // living enemy beyond the pulse radius but within JAVELIN_RANGE and
  // travels at JAVELIN_SPEED (see the javelin pass after the enemy loop),
  // hitting the first living enemy it touches. Returns false without
  // consuming charge or cooldown when the gate fails or no such enemy
  // is in range; the launch itself damages nobody.
  doJavelin() {
    const p = this.player;
    if (p.javelinCd > 0 || p.pulseCd <= 0 || p.charge < JAVELIN_COST) return false;
    const pulseR = this.derivedStats().pulseRadius;
    let target = null, targetD = Infinity;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = dist(e, p);
      if (d > pulseR + e.radius && d <= this.derivedStats().javelinRange + e.radius && d < targetD) { target = e; targetD = d; }
    }
    if (!target) return false;
    p.charge -= JAVELIN_COST;
    p.javelinCd = JAVELIN_COOLDOWN;
    const len = targetD || 1;
    this.javelins.push({
      x: p.x, y: p.y,
      vx: ((target.x - p.x) / len) * this.derivedStats().javelinSpeed,
      vy: ((target.y - p.y) / len) * this.derivedStats().javelinSpeed,
      life: JAVELIN_LIFE, radius: JAVELIN_RADIUS,
      damage: JAVELIN_DAMAGE,
      knockback: JAVELIN_KNOCKBACK * this.derivedStats().knockbackMult,
    });
    this.emit('javelin', { x: p.x, y: p.y });
    return true;
  }

  // Radiant Ring: an annulus auto-attack. The caller (update()) fires it
  // only between pulses — pulse on cooldown — and only when no earlier
  // auto-attack fired this step. It hits every living enemy in the band
  // beyond the pulse radius out to the derived ringRange (body-touching,
  // like the pulse), and only when at least RING_MIN enemies crowd that
  // band. Returns false without consuming charge or cooldown when the
  // gate fails or the band is too sparse.
  doRadiantRing() {
    const p = this.player;
    if (p.ringCd > 0 || p.pulseCd <= 0 || p.charge < RING_COST) return false;
    const { pulseRadius: pulseR, ringRange } = this.derivedStats();
    const inBand = (e) => {
      const d = dist(e, p);
      return d > pulseR + e.radius && d <= ringRange + e.radius;
    };
    if (this.enemies.filter((e) => !e.dead && inBand(e)).length < RING_MIN) return false;
    p.charge -= RING_COST;
    p.ringCd = RING_COOLDOWN;
    this.ringFlash = RING_FLASH_DURATION;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-ring
      if (inBand(e)) {
        hit++;
        this.damageEnemy(e, RING_DAMAGE, e.x - p.x, e.y - p.y, RING_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('ring', { hit });
    return true;
  }

  // Ember Cross: a plus-shaped auto-attack. The caller (update()) fires
  // it only between pulses — pulse on cooldown — and only when no
  // earlier auto-attack fired this step. The cross runs both ways along
  // lastDx/lastDy (initially east) and both ways along the perpendicular
  // axis, beyond the pulse radius (the pulse already covers close
  // range); an enemy is hit when its body touches either arm: the
  // along/perp projection of one axis within CROSS_RANGE and the other
  // within the derived crossHalfWidth (Suncross widens it). It fires only
  // when at least CROSS_MIN
  // living enemies touch an arm. Not pulse-family: acolyte-shielded
  // enemies take it. Returns false without consuming charge or cooldown
  // when the gate fails or too few enemies touch an arm.
  doEmberCross() {
    const p = this.player;
    if (p.crossCd > 0 || p.pulseCd <= 0 || p.charge < CROSS_COST) return false;
    const { pulseRadius: pulseR, crossHalfWidth } = this.derivedStats();
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const ux = p.lastDx / len, uy = p.lastDy / len;
    const inArm = (e) => {
      if (dist(e, p) <= pulseR + e.radius) return false;
      const along = (e.x - p.x) * ux + (e.y - p.y) * uy;
      const perp = (e.x - p.x) * uy - (e.y - p.y) * ux;
      const onAxis = Math.abs(along) <= CROSS_RANGE + e.radius && Math.abs(perp) <= crossHalfWidth + e.radius;
      const onPerp = Math.abs(perp) <= CROSS_RANGE + e.radius && Math.abs(along) <= crossHalfWidth + e.radius;
      return onAxis || onPerp;
    };
    if (this.enemies.filter((e) => !e.dead && inArm(e)).length < CROSS_MIN) return false;
    p.charge -= CROSS_COST;
    p.crossCd = CROSS_COOLDOWN;
    this.crossFlash = CROSS_FLASH_DURATION;
    this.crossDx = ux; this.crossDy = uy;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-cross
      if (inArm(e)) {
        hit++;
        this.damageEnemy(e, CROSS_DAMAGE, e.x - p.x, e.y - p.y, CROSS_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('cross', { hit });
    return true;
  }

  // Backdraft: a rear-cone auto-attack. The caller (update()) fires it
  // only between pulses — pulse on cooldown — and only when no earlier
  // auto-attack fired this step. The cone aims opposite lastDx/lastDy
  // (initially west), beyond the pulse radius (the pulse already covers
  // close range) out to BACKDRAFT_RANGE, within BACKDRAFT_HALF_ANGLE of
  // the rear axis. It fires only when at least BACKDRAFT_MIN living
  // enemies crowd the cone. Not pulse-family: acolyte-shielded enemies
  // take it. Returns false without consuming charge or cooldown when
  // the gate fails or too few enemies crowd the cone.
  doBackdraft() {
    const p = this.player;
    if (p.backdraftCd > 0 || p.pulseCd <= 0 || p.charge < BACKDRAFT_COST) return false;
    const { pulseRadius: pulseR } = this.derivedStats();
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const rx = -p.lastDx / len, ry = -p.lastDy / len;
    const cosLimit = Math.cos(this.derivedStats().backdraftHalfAngle);
    const inCone = (e) => {
      const d = dist(e, p);
      if (d <= pulseR + e.radius || d > BACKDRAFT_RANGE + e.radius) return false;
      return ((e.x - p.x) * rx + (e.y - p.y) * ry) / d >= cosLimit;
    };
    if (this.enemies.filter((e) => !e.dead && inCone(e)).length < BACKDRAFT_MIN) return false;
    p.charge -= BACKDRAFT_COST;
    p.backdraftCd = BACKDRAFT_COOLDOWN;
    this.backdraftFlash = BACKDRAFT_FLASH_DURATION;
    this.backdraftDx = rx; this.backdraftDy = ry;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-backdraft
      if (inCone(e)) {
        hit++;
        this.damageEnemy(e, BACKDRAFT_DAMAGE, e.x - p.x, e.y - p.y, BACKDRAFT_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('backdraft', { hit });
    return true;
  }

  // Ember Flank: a two-cone auto-attack. The caller (update()) fires it
  // only between pulses — pulse on cooldown — and only when no earlier
  // auto-attack fired this step. The cones aim along both perpendiculars
  // to lastDx/lastDy (initially north and south), beyond the pulse radius
  // (the pulse already covers close range) out to FLANK_RANGE, within
  // derivedStats().flankHalfAngle of either side axis (Sunflank widens
  // it). It fires only when at least
  // FLANK_MIN living enemies crowd the two cones combined. Not
  // pulse-family: acolyte-shielded enemies take it. Returns false
  // without consuming charge or cooldown when the gate fails or too
  // few enemies crowd the cones.
  doEmberFlank() {
    const p = this.player;
    if (p.flankCd > 0 || p.pulseCd <= 0 || p.charge < FLANK_COST) return false;
    const { pulseRadius: pulseR } = this.derivedStats();
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const ux = p.lastDx / len, uy = p.lastDy / len;
    const px = -uy, py = ux; // one perpendicular; the other is its opposite
    const cosLimit = Math.cos(this.derivedStats().flankHalfAngle);
    const inFlank = (e) => {
      const d = dist(e, p);
      if (d <= pulseR + e.radius || d > FLANK_RANGE + e.radius) return false;
      return Math.abs(((e.x - p.x) * px + (e.y - p.y) * py) / d) >= cosLimit;
    };
    if (this.enemies.filter((e) => !e.dead && inFlank(e)).length < FLANK_MIN) return false;
    p.charge -= FLANK_COST;
    p.flankCd = FLANK_COOLDOWN;
    this.flankFlash = FLANK_FLASH_DURATION;
    this.flankDx = ux; this.flankDy = uy;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-flank
      if (inFlank(e)) {
        hit++;
        this.damageEnemy(e, FLANK_DAMAGE, e.x - p.x, e.y - p.y, FLANK_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('flank', { hit });
    return true;
  }

  // Ember Arc: a forward annular-sector auto-attack. The caller
  // (update()) fires it only between pulses — pulse on cooldown — and
  // only when no earlier auto-attack fired this step. The sector faces
  // along lastDx/lastDy (initially east), beyond the pulse radius
  // (the pulse already covers close range) out to ARC_RANGE, within
  // derivedStats().arcHalfAngle of the facing axis (Sunarc widens it).
  // It fires only when at least
  // ARC_MIN living enemies crowd the arc. Not pulse-family:
  // acolyte-shielded enemies take it. Returns false without consuming
  // charge or cooldown when the gate fails or too few enemies crowd
  // the arc.
  doEmberArc() {
    const p = this.player;
    if (p.arcCd > 0 || p.pulseCd <= 0 || p.charge < ARC_COST) return false;
    const { pulseRadius: pulseR } = this.derivedStats();
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const ux = p.lastDx / len, uy = p.lastDy / len;
    const cosLimit = Math.cos(this.derivedStats().arcHalfAngle);
    const inArc = (e) => {
      const d = dist(e, p);
      if (d <= pulseR + e.radius || d > ARC_RANGE + e.radius) return false;
      return ((e.x - p.x) * ux + (e.y - p.y) * uy) / d >= cosLimit;
    };
    if (this.enemies.filter((e) => !e.dead && inArc(e)).length < ARC_MIN) return false;
    p.charge -= ARC_COST;
    p.arcCd = ARC_COOLDOWN;
    this.arcFlash = ARC_FLASH_DURATION;
    this.arcDx = ux; this.arcDy = uy;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-arc
      if (inArc(e)) {
        hit++;
        this.damageEnemy(e, ARC_DAMAGE, e.x - p.x, e.y - p.y, ARC_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('arc', { hit });
    return true;
  }

  // Ember X: a diagonal-cross auto-attack. The caller (update()) fires
  // it only between pulses — pulse on cooldown — and only when no
  // earlier auto-attack fired this step. The two axes are the diagonals
  // at 45 degrees to lastDx/lastDy (initially east), both ways, beyond
  // the pulse radius (the pulse already covers close range); an enemy
  // is hit when its body touches either diagonal: its projection on one
  // diagonal within X_RANGE and on the other within derivedStats().xHalfWidth
  // (Sunx widens it).
  // It fires only when at least X_MIN living enemies touch an arm. Not
  // pulse-family: acolyte-shielded enemies take it. Returns false
  // without consuming charge or cooldown when the gate fails or too
  // few enemies touch an arm.
  doEmberX() {
    const p = this.player;
    if (p.xCd > 0 || p.pulseCd <= 0 || p.charge < X_COST) return false;
    const { pulseRadius: pulseR } = this.derivedStats();
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const ux = p.lastDx / len, uy = p.lastDy / len;
    // Diagonals: u+v and u-v are perpendicular unit axes.
    const d1x = (ux - uy) / Math.SQRT2, d1y = (uy + ux) / Math.SQRT2;
    const d2x = (ux + uy) / Math.SQRT2, d2y = (uy - ux) / Math.SQRT2;
    const inArm = (e) => {
      if (dist(e, p) <= pulseR + e.radius) return false;
      const a1 = (e.x - p.x) * d1x + (e.y - p.y) * d1y;
      const a2 = (e.x - p.x) * d2x + (e.y - p.y) * d2y;
      const halfWidth = this.derivedStats().xHalfWidth;
      const onD1 = Math.abs(a1) <= X_RANGE + e.radius && Math.abs(a2) <= halfWidth + e.radius;
      const onD2 = Math.abs(a2) <= X_RANGE + e.radius && Math.abs(a1) <= halfWidth + e.radius;
      return onD1 || onD2;
    };
    if (this.enemies.filter((e) => !e.dead && inArm(e)).length < X_MIN) return false;
    p.charge -= X_COST;
    p.xCd = X_COOLDOWN;
    this.xFlash = X_FLASH_DURATION;
    this.xDx = ux; this.xDy = uy;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-x
      if (inArm(e)) {
        hit++;
        this.damageEnemy(e, X_DAMAGE, e.x - p.x, e.y - p.y, X_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('emberx', { hit });
    return true;
  }

  // Ember Envelop: an encirclement auto-attack. The caller (update())
  // fires it only between pulses — pulse on cooldown — and only when no
  // earlier auto-attack fired this step. It fires only when at least one
  // living enemy lies in each of the four quadrants around the player
  // (projections on the last movement axis and its perpendicular, both
  // strictly non-zero) in the band beyond the pulse radius out to
  // derivedStats().envelopRange, then damages every living enemy in that band. Not
  // pulse-family: acolyte-shielded enemies take it. Returns false
  // without consuming charge or cooldown when the gate fails or a
  // quadrant is empty.
  doEmberEnvelop() {
    const p = this.player;
    if (p.envelopCd > 0 || p.pulseCd <= 0 || p.charge < ENVELOP_COST) return false;
    const { pulseRadius: pulseR } = this.derivedStats();
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const ux = p.lastDx / len, uy = p.lastDy / len;
    const vx = -uy, vy = ux; // perpendicular axis
    const range = this.derivedStats().envelopRange;
    const inBand = (e) => {
      const d = dist(e, p);
      return d > pulseR + e.radius && d <= range + e.radius;
    };
    const quadrants = new Set();
    for (const e of this.enemies) {
      if (e.dead || !inBand(e)) continue;
      const along = (e.x - p.x) * ux + (e.y - p.y) * uy;
      const perp = (e.x - p.x) * vx + (e.y - p.y) * vy;
      if (along !== 0 && perp !== 0) quadrants.add((along > 0 ? 1 : 0) * 2 + (perp > 0 ? 1 : 0));
    }
    if (quadrants.size < 4) return false;
    p.charge -= ENVELOP_COST;
    p.envelopCd = ENVELOP_COOLDOWN;
    this.envelopFlash = ENVELOP_FLASH_DURATION;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-envelop
      if (inBand(e)) {
        hit++;
        this.damageEnemy(e, ENVELOP_DAMAGE, e.x - p.x, e.y - p.y, ENVELOP_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('envelop', { hit });
    return true;
  }

  // Lantern Breaker: a heavy single-target auto-attack. The caller
  // (update()) fires it only between pulses — pulse on cooldown — and
  // only when no earlier auto-attack fired this step. It strikes the
  // highest-HP living enemy with at least BREAKER_MIN_HP in the band
  // beyond the pulse radius out to BREAKER_RANGE, ties broken by
  // nearest. Not pulse-family: acolyte-shielded enemies take it.
  // Returns false without consuming charge or cooldown when the gate
  // fails or no tough enemy is in the band.
  doLanternBreaker() {
    const p = this.player;
    if (p.breakerCd > 0 || p.pulseCd <= 0 || p.charge < BREAKER_COST) return false;
    const pulseR = this.derivedStats().pulseRadius;
    let target = null, targetD = Infinity;
    for (const e of this.enemies) {
      if (e.dead || e.hp < BREAKER_MIN_HP) continue;
      const d = dist(e, p);
      if (d > pulseR + e.radius && d <= BREAKER_RANGE + e.radius
        && (!target || e.hp > target.hp || (e.hp === target.hp && d < targetD))) {
        target = e; targetD = d;
      }
    }
    if (!target) return false;
    p.charge -= BREAKER_COST;
    p.breakerCd = BREAKER_COOLDOWN;
    this.breakerX = target.x; this.breakerY = target.y;
    this.breakerFlash = BREAKER_FLASH_DURATION;
    this.damageEnemy(target, this.derivedStats().breakerDamage, target.x - p.x, target.y - p.y, BREAKER_KNOCKBACK * this.derivedStats().knockbackMult);
    this.emit('breaker', { hit: 1 });
    return true;
  }

  // Ember Farfall: an enemy-centred splash. The caller (update()) fires
  // it only between pulses — pulse on cooldown — and only when no
  // earlier auto-attack fired this step. The blast centres on the
  // farthest living enemy beyond the pulse radius but within
  // FARFALL_RANGE (Sunfall centres on the nearest), and only when at
  // least FARFALL_MIN living enemies crowd its splash (widened by
  // Sunfarfall via derivedStats().farfallRadius);
  // it damages every living enemy in that splash, knocking each away
  // from the centre. Not pulse-family: acolyte-shielded enemies take
  // it. Returns false without consuming charge or cooldown when the
  // gate fails or no crowded far cluster is in range.
  doFarfall() {
    const p = this.player;
    if (p.farfallCd > 0 || p.pulseCd <= 0 || p.charge < FARFALL_COST) return false;
    const pulseR = this.derivedStats().pulseRadius;
    let centre = null, centreD = -Infinity;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = dist(e, p);
      if (d > pulseR + e.radius && d <= FARFALL_RANGE + e.radius && d > centreD) { centre = e; centreD = d; }
    }
    if (!centre) return false;
    const splashR = this.derivedStats().farfallRadius;
    const crowded = this.enemies.filter((e) => !e.dead && dist(e, centre) <= splashR + e.radius).length >= FARFALL_MIN;
    if (!crowded) return false;
    p.charge -= FARFALL_COST;
    p.farfallCd = FARFALL_COOLDOWN;
    this.farfallX = centre.x; this.farfallY = centre.y;
    this.farfallFlash = FARFALL_FLASH_DURATION;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-splash
      if (dist(e, centre) > splashR + e.radius) continue;
      hit++;
      this.damageEnemy(e, FARFALL_DAMAGE, e.x - centre.x, e.y - centre.y, FARFALL_KNOCKBACK * this.derivedStats().knockbackMult);
    }
    this.emit('farfall', { hit });
    return true;
  }

  // Ember Scour: a wounded-enemy finisher. The caller (update()) fires it
  // only between pulses — pulse on cooldown — and only when no earlier
  // auto-attack fired this step. Every living enemy at or below
  // SCOUR_MAX_HP in the band beyond the pulse radius out to the
  // Sunscour-scaled range takes SCOUR_DAMAGE, knocked away from the player;
  // it fires only when
  // at least SCOUR_MIN such enemies are wounded. Not pulse-family:
  // acolyte-shielded enemies take it. Returns false without consuming
  // charge or cooldown when the gate fails or too few are wounded.
  doScour() {
    const p = this.player;
    if (p.scourCd > 0 || p.pulseCd <= 0 || p.charge < SCOUR_COST) return false;
    const pulseR = this.derivedStats().pulseRadius;
    const scourR = this.derivedStats().scourRange;
    const wounded = this.enemies.filter((e) => !e.dead && e.hp <= SCOUR_MAX_HP
      && dist(e, p) > pulseR + e.radius && dist(e, p) <= scourR + e.radius);
    if (wounded.length < SCOUR_MIN) return false;
    p.charge -= SCOUR_COST;
    p.scourCd = SCOUR_COOLDOWN;
    this.scourFlash = SCOUR_FLASH_DURATION;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-scour
      if (e.hp > SCOUR_MAX_HP || dist(e, p) <= pulseR + e.radius || dist(e, p) > scourR + e.radius) continue;
      hit++;
      this.damageEnemy(e, SCOUR_DAMAGE, e.x - p.x, e.y - p.y, SCOUR_KNOCKBACK * this.derivedStats().knockbackMult);
    }
    this.emit('scour', { hit });
    return true;
  }

  // Ember Tail: a rear-corridor auto-attack. The caller (update()) fires
  // it only between pulses — pulse on cooldown — and only when no
  // earlier auto-attack fired this step. The corridor runs opposite
  // lastDx/lastDy (initially west, matching facing's rear); an enemy is
  // hit when its body touches the corridor beyond the pulse radius:
  // projection along the rear axis within pulseR..TAIL_RANGE and
  // perpendicular distance within TAIL_HALF_WIDTH. It fires only when
  // at least TAIL_MIN living enemies touch the corridor. Not
  // pulse-family: acolyte-shielded enemies take it. Returns false
  // without consuming charge or cooldown when the gate fails.
  doTail() {
    const p = this.player;
    if (p.tailCd > 0 || p.pulseCd <= 0 || p.charge < TAIL_COST) return false;
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const ux = -p.lastDx / len, uy = -p.lastDy / len;
    const pulseR = this.derivedStats().pulseRadius;
    const halfWidth = this.derivedStats().tailHalfWidth;
    const inCorridor = (e) => {
      const along = (e.x - p.x) * ux + (e.y - p.y) * uy;
      const perp = Math.abs((e.x - p.x) * uy - (e.y - p.y) * ux);
      return along > pulseR - e.radius && along <= TAIL_RANGE + e.radius && perp <= halfWidth + e.radius;
    };
    if (this.enemies.filter((e) => !e.dead && inCorridor(e)).length < TAIL_MIN) return false;
    p.charge -= TAIL_COST;
    p.tailCd = TAIL_COOLDOWN;
    this.tailFlash = TAIL_FLASH_DURATION;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-tail
      if (inCorridor(e)) {
        hit++;
        this.damageEnemy(e, TAIL_DAMAGE, ux, uy, TAIL_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('tail', { hit });
    return true;
  }

  // Ember Wake: a rear half-sector annulus auto-attack. The caller
  // (update()) fires it only between pulses — pulse on cooldown — and
  // only when no earlier auto-attack fired this step. The sector faces
  // the rear axis (-lastDx/-lastDy, initially west) and spans
  // derivedStats().wakeHalfAngle either side of it, beyond the pulse
  // radius and out to WAKE_RANGE — a wide rear fan where Backdraft's
  // narrow cone and Tail's line miss. It fires only when at least
  // WAKE_MIN living enemies crowd the sector. Not pulse-family:
  // acolyte-shielded enemies take it. Returns false without consuming
  // charge or cooldown when the gate fails.
  doWake() {
    const p = this.player;
    if (p.wakeCd > 0 || p.pulseCd <= 0 || p.charge < WAKE_COST) return false;
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const ux = -p.lastDx / len, uy = -p.lastDy / len;
    const pulseR = this.derivedStats().pulseRadius;
    const cosLimit = Math.cos(this.derivedStats().wakeHalfAngle);
    const inWake = (e) => {
      const d = dist(e, p);
      if (d <= pulseR + e.radius || d > WAKE_RANGE + e.radius) return false;
      return ((e.x - p.x) * ux + (e.y - p.y) * uy) / d >= cosLimit;
    };
    if (this.enemies.filter((e) => !e.dead && inWake(e)).length < WAKE_MIN) return false;
    p.charge -= WAKE_COST;
    p.wakeCd = WAKE_COOLDOWN;
    this.wakeFlash = WAKE_FLASH_DURATION;
    this.wakeDx = ux; this.wakeDy = uy;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-wake
      if (inWake(e)) {
        hit++;
        this.damageEnemy(e, WAKE_DAMAGE, e.x - p.x, e.y - p.y, WAKE_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('wake', { hit });
    return true;
  }

  // Ember Pincer: twin cones along the last movement direction, both
  // ways. The caller (update()) fires it only between pulses — pulse on
  // cooldown — and only when no earlier auto-attack fired this step.
  // Each cone spans derivedStats().pincerHalfAngle either side of the
  // forward and rear axes, beyond the pulse radius and out to
  // PINCER_RANGE — forward plus rear at once, where Flare's forward cone
  // and Backdraft's rear cone each need two enemies on one side. It
  // fires only when at least PINCER_MIN living enemies crowd the two
  // cones combined. Not pulse-family: acolyte-shielded enemies take it.
  // Returns false without consuming charge or cooldown when the gate fails.
  doPincer() {
    const p = this.player;
    if (p.pincerCd > 0 || p.pulseCd <= 0 || p.charge < PINCER_COST) return false;
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const ux = p.lastDx / len, uy = p.lastDy / len;
    const pulseR = this.derivedStats().pulseRadius;
    const cosLimit = Math.cos(this.derivedStats().pincerHalfAngle);
    const inPincer = (e) => {
      const d = dist(e, p);
      if (d <= pulseR + e.radius || d > PINCER_RANGE + e.radius) return false;
      const along = ((e.x - p.x) * ux + (e.y - p.y) * uy) / d;
      return Math.abs(along) >= cosLimit;
    };
    if (this.enemies.filter((e) => !e.dead && inPincer(e)).length < PINCER_MIN) return false;
    p.charge -= PINCER_COST;
    p.pincerCd = PINCER_COOLDOWN;
    this.pincerFlash = PINCER_FLASH_DURATION;
    this.pincerDx = ux; this.pincerDy = uy;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-pincer
      if (inPincer(e)) {
        hit++;
        this.damageEnemy(e, PINCER_DAMAGE, e.x - p.x, e.y - p.y, PINCER_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('pincer', { hit });
    return true;
  }

  // Ember Diamond: a rotated-square (Manhattan-distance) band beyond the
  // pulse radius. The caller (update()) fires it only between pulses —
  // pulse on cooldown — and only when no earlier auto-attack fired this
  // step. The inner edge is the usual Euclidean pulse-radius exclusion;
  // the outer edge is Manhattan, so the band reaches DIAMOND_RANGE on the
  // cardinal axes but only DIAMOND_RANGE / sqrt(2) diagonally, unlike the
  // circular Ring annulus. It fires only when at least DIAMOND_MIN living
  // enemies fall inside it. Not pulse-family: acolyte-shielded enemies
  // take it. Returns false without consuming charge or cooldown when the
  // gate fails.
  doDiamond() {
    const p = this.player;
    if (p.diamondCd > 0 || p.pulseCd <= 0 || p.charge < DIAMOND_COST) return false;
    const pulseR = this.derivedStats().pulseRadius;
    const range = this.derivedStats().diamondRange;
    const inDiamond = (e) => {
      const d = dist(e, p);
      if (d <= pulseR + e.radius || d > range + e.radius) return false;
      return Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= range + e.radius;
    };
    if (this.enemies.filter((e) => !e.dead && inDiamond(e)).length < DIAMOND_MIN) return false;
    p.charge -= DIAMOND_COST;
    p.diamondCd = DIAMOND_COOLDOWN;
    this.diamondFlash = DIAMOND_FLASH_DURATION;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-diamond
      if (inDiamond(e)) {
        hit++;
        this.damageEnemy(e, DIAMOND_DAMAGE, e.x - p.x, e.y - p.y, DIAMOND_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('diamond', { hit });
    return true;
  }

  // Q06/Q07: shared execution for every polygon ring/band (Square, Hex,
  // Octagon and the Frame->Hexadecagon thin annuli). The caller supplies
  // only the shape predicate; gate (family + own cooldown, pulse on
  // cooldown, charge), minimum-crowd target check, single charge debit,
  // cooldown and flash, damage loop and event live here exactly once.
  // Q07: the ten shapes share one family slot — firing any one starts
  // `polygonRingCd` (POLYGON_RING_COOLDOWN) for all of them, so aliases
  // cannot fire twice in one window. The firing shape's own cdKey is
  // still mirrored with its legacy `cooldown` (equal to the family
  // value) so old IDs stay readable. The loop stops immediately when a
  // lethal bloom explosion leaves `playing`. Returns false without
  // consuming charge or cooldown on any gate fail.
  firePolygonRing({ cdKey, cost, cooldown, damage, knockback, min, flashKey, flashDuration, event, inShape }) {
    const p = this.player;
    if (p.polygonRingCd > 0 || p[cdKey] > 0 || p.pulseCd <= 0 || p.charge < cost) return false;
    if (this.enemies.filter((e) => !e.dead && inShape(e)).length < min) return false;
    p.charge -= cost;
    p[cdKey] = cooldown;
    p.polygonRingCd = POLYGON_RING_COOLDOWN;
    this[flashKey] = flashDuration;
    const kb = knockback * this.derivedStats().knockbackMult;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-ring
      if (inShape(e)) {
        hit++;
        this.damageEnemy(e, damage, e.x - p.x, e.y - p.y, kb);
      }
    }
    this.emit(event, { hit });
    return true;
  }

  // Ember Square: an axis-aligned square (Chebyshev-distance) band beyond
  // the pulse radius. The caller (update()) fires it only between pulses —
  // pulse on cooldown — and only when no earlier auto-attack fired this
  // step. The inner edge is the usual Euclidean pulse-radius exclusion;
  // the outer edge is Chebyshev, so the band reaches SQUARE_RANGE on the
  // diagonals as well as the cardinal axes, unlike the Diamond's
  // Manhattan band. It fires only when at least SQUARE_MIN living enemies
  // fall inside it. Not pulse-family: acolyte-shielded enemies take it.
  // Returns false without consuming charge or cooldown when the gate fails.
  doSquare() {
    const p = this.player;
    const pulseR = this.derivedStats().pulseRadius;
    const range = this.derivedStats().squareRange;
    const inSquare = (e) => {
      const d = dist(e, p);
      // Outer Euclidean bound is range * sqrt(2): a corner reaches it.
      if (d <= pulseR + e.radius || d > range * Math.SQRT2 + e.radius) return false;
      return polygonDistance(e.x - p.x, e.y - p.y, SQUARE_AXES) <= range + e.radius;
    };
    return this.firePolygonRing({ cdKey: 'squareCd', cost: SQUARE_COST, cooldown: SQUARE_COOLDOWN, damage: SQUARE_DAMAGE, knockback: SQUARE_KNOCKBACK, min: SQUARE_MIN, flashKey: 'squareFlash', flashDuration: SQUARE_FLASH_DURATION, event: 'square', inShape: inSquare });
  }

  // Ember Hex: a hexagon (three-strip) band beyond the pulse radius. The
  // caller (update()) fires it only between pulses — pulse on cooldown —
  // and only when no earlier auto-attack fired this step. The inner edge
  // is the usual Euclidean pulse-radius exclusion; the outer edge is the
  // three strips |dx|, |dy| and |dx + dy|, so the band reaches HEX_RANGE
  // on the cardinal and anti-diagonal axes but cuts off the diagonal
  // corners the Square covers. It fires only when at least HEX_MIN living
  // enemies fall inside it. Not pulse-family: acolyte-shielded enemies
  // take it. Returns false without consuming charge or cooldown when the
  // gate fails.
  doHex() {
    const p = this.player;
    const pulseR = this.derivedStats().pulseRadius;
    const range = this.derivedStats().hexRange;
    const inHex = (e) => {
      const d = dist(e, p);
      // Outer Euclidean bound is range * sqrt(2): an anti-diagonal
      // vertex reaches it.
      if (d <= pulseR + e.radius || d > range * Math.SQRT2 + e.radius) return false;
      return polygonDistance(e.x - p.x, e.y - p.y, HEX_AXES) <= range + e.radius;
    };
    return this.firePolygonRing({ cdKey: 'hexCd', cost: HEX_COST, cooldown: HEX_COOLDOWN, damage: HEX_DAMAGE, knockback: HEX_KNOCKBACK, min: HEX_MIN, flashKey: 'hexFlash', flashDuration: HEX_FLASH_DURATION, event: 'hex', inShape: inHex });
  }

  // Ember Octagon: a regular octagon band beyond the pulse radius.
  // The caller (update()) fires it only between pulses — pulse on
  // cooldown — and only when no earlier auto-attack fired this step. The
  // inner edge is the usual Euclidean pulse-radius exclusion; the outer
  // edge is the four normalized strips of OCTAGON_BAND_AXES, so every
  // vertex (cardinal and diagonal alike) sits at OCTAGON_RANGE.
  // (Q47: the unnormalized strips put the diagonal vertices at
  // range/sqrt(2), so free family windows held >=2 enemies 0/0/2 times
  // on seeds 4-6 while r250/r260 counterfactuals still gave 0.)
  // It fires only when at least OCTAGON_MIN living enemies fall inside
  // it. Not pulse-family: acolyte-shielded enemies take it. Returns false without consuming charge or cooldown when the
  // gate fails.
  doOctagon() {
    const p = this.player;
    const pulseR = this.derivedStats().pulseRadius;
    const range = this.derivedStats().octagonRange;
    const inOctagon = (e) => {
      const d = dist(e, p);
      // All eight vertices are the Euclidean farthest points (range).
      if (d <= pulseR + e.radius || d > range + e.radius) return false;
      return polygonDistance(e.x - p.x, e.y - p.y, OCTAGON_BAND_AXES) <= range + e.radius;
    };
    return this.firePolygonRing({ cdKey: 'octagonCd', cost: OCTAGON_COST, cooldown: OCTAGON_COOLDOWN, damage: OCTAGON_DAMAGE, knockback: OCTAGON_KNOCKBACK, min: OCTAGON_MIN, flashKey: 'octagonFlash', flashDuration: OCTAGON_FLASH_DURATION, event: 'octagon', inShape: inOctagon });
  }

  // Ember Shell: a thin annulus between SHELL_INNER and the derived
  // shellOuter (body-touching outer edge, like Radiant Ring), unlike
  // the Ring's full annulus from the pulse radius — enemies closer
  // than SHELL_INNER are spared. The caller (update()) fires it only
  // between pulses — pulse on cooldown — and only when no earlier
  // auto-attack fired this step. It fires only when at least SHELL_MIN
  // living enemies crowd the shell. Not pulse-family: acolyte-shielded
  // enemies take it. Returns false without consuming charge or
  // cooldown when the gate fails.
  doShell() {
    const p = this.player;
    if (p.shellCd > 0 || p.pulseCd <= 0 || p.charge < SHELL_COST) return false;
    const outer = this.derivedStats().shellOuter;
    const inShell = (e) => {
      const d = dist(e, p);
      return d > SHELL_INNER && d <= outer + e.radius;
    };
    if (this.enemies.filter((e) => !e.dead && inShell(e)).length < SHELL_MIN) return false;
    p.charge -= SHELL_COST;
    p.shellCd = SHELL_COOLDOWN;
    this.shellFlash = SHELL_FLASH_DURATION;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-shell
      if (inShell(e)) {
        hit++;
        this.damageEnemy(e, SHELL_DAMAGE, e.x - p.x, e.y - p.y, SHELL_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('shell', { hit });
    return true;
  }

  // Ember Star: six spokes on three axes 60 degrees apart, relative
  // to lastDx/lastDy (initially east), beyond the pulse radius out to
  // STAR_RANGE. An enemy is hit when its body touches any spoke:
  // projection on the spoke axis within STAR_RANGE and perpendicular
  // distance within derivedStats().starHalfWidth (Sunstar widens it).
  // The caller (update()) fires it only between pulses — pulse on
  // cooldown — and only when no earlier auto-attack fired this step.
  // It fires only when at least STAR_MIN living enemies touch a
  // spoke. Not pulse-family: acolyte-shielded enemies take it.
  // Returns false without consuming charge or cooldown when the gate
  // fails or too few enemies touch a spoke.
  doStar() {
    const p = this.player;
    if (p.starCd > 0 || p.pulseCd <= 0 || p.charge < STAR_COST) return false;
    const pulseR = this.derivedStats().pulseRadius;
    const halfWidth = this.derivedStats().starHalfWidth;
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const base = Math.atan2(p.lastDy, p.lastDx);
    const axes = [0, Math.PI / 3, (2 * Math.PI) / 3].map((off) => {
      const a = base + off;
      return { x: Math.cos(a), y: Math.sin(a) };
    });
    const inStar = (e) => {
      if (dist(e, p) <= pulseR + e.radius) return false;
      return axes.some((axis) => {
        const along = (e.x - p.x) * axis.x + (e.y - p.y) * axis.y;
        const perp = Math.abs((e.x - p.x) * axis.y - (e.y - p.y) * axis.x);
        return Math.abs(along) <= STAR_RANGE + e.radius && perp <= halfWidth + e.radius;
      });
    };
    if (this.enemies.filter((e) => !e.dead && inStar(e)).length < STAR_MIN) return false;
    p.charge -= STAR_COST;
    p.starCd = STAR_COOLDOWN;
    this.starFlash = STAR_FLASH_DURATION;
    this.starDx = p.lastDx / len; this.starDy = p.lastDy / len;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-star
      if (inStar(e)) {
        hit++;
        this.damageEnemy(e, STAR_DAMAGE, e.x - p.x, e.y - p.y, STAR_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('star', { hit });
    return true;
  }

  // Ember Rhombus: a thin Manhattan annulus between RHOMBUS_INNER and the
  // derived rhombusOuter. Unlike Ember Shell's Euclidean annulus and Ember
  // Diamond's Euclidean-inner band, both edges are Manhattan, so a
  // diagonal enemy can be hit at a Euclidean distance inside the pulse
  // radius. The caller (update()) fires it only between pulses — pulse on
  // cooldown — and only when no earlier auto-attack fired this step. It
  // fires only when at least RHOMBUS_MIN living enemies crowd the ring.
  // Not pulse-family: acolyte-shielded enemies take it. Returns false
  // without consuming charge or cooldown when the gate fails.
  doRhombus() {
    const p = this.player;
    if (p.rhombusCd > 0 || p.pulseCd <= 0 || p.charge < RHOMBUS_COST) return false;
    const outer = this.derivedStats().rhombusOuter;
    const inRhombus = (e) => {
      const m = Math.abs(e.x - p.x) + Math.abs(e.y - p.y);
      return m > RHOMBUS_INNER && m <= outer + e.radius;
    };
    if (this.enemies.filter((e) => !e.dead && inRhombus(e)).length < RHOMBUS_MIN) return false;
    p.charge -= RHOMBUS_COST;
    p.rhombusCd = RHOMBUS_COOLDOWN;
    this.rhombusFlash = RHOMBUS_FLASH_DURATION;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-rhombus
      if (inRhombus(e)) {
        hit++;
        this.damageEnemy(e, RHOMBUS_DAMAGE, e.x - p.x, e.y - p.y, RHOMBUS_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('rhombus', { hit });
    return true;
  }

  // Ember Crescent: a forward thin Euclidean annulus sector along
  // lastDx/lastDy (initially east). An enemy is hit when its Euclidean
  // distance falls between CRESCENT_INNER and the derived crescentOuter
  // and its projection on the facing axis reaches at least
  // cos(CRESCENT_HALF_ANGLE) of that distance. The inner edge spares
  // what the pulse covers; the facing spares the rear and sides that
  // Shell's full annulus hits. The caller (update()) fires it only
  // between pulses — pulse on cooldown — and only when no earlier
  // auto-attack fired this step. It fires only when at least
  // CRESCENT_MIN living enemies crowd the crescent. Not pulse-family:
  // acolyte-shielded enemies take it. Returns false without consuming
  // charge or cooldown when the gate fails or too few enemies crowd
  // the crescent.
  doEmberCrescent() {
    const p = this.player;
    if (p.crescentCd > 0 || p.pulseCd <= 0 || p.charge < CRESCENT_COST) return false;
    const outer = this.derivedStats().crescentOuter;
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const ux = p.lastDx / len, uy = p.lastDy / len;
    const cosLimit = Math.cos(CRESCENT_HALF_ANGLE);
    const inCrescent = (e) => {
      const d = dist(e, p);
      if (d <= CRESCENT_INNER || d > outer + e.radius) return false;
      return ((e.x - p.x) * ux + (e.y - p.y) * uy) / d >= cosLimit;
    };
    if (this.enemies.filter((e) => !e.dead && inCrescent(e)).length < CRESCENT_MIN) return false;
    p.charge -= CRESCENT_COST;
    p.crescentCd = CRESCENT_COOLDOWN;
    this.crescentFlash = CRESCENT_FLASH_DURATION;
    this.crescentDx = ux; this.crescentDy = uy;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-crescent
      if (inCrescent(e)) {
        hit++;
        this.damageEnemy(e, CRESCENT_DAMAGE, e.x - p.x, e.y - p.y, CRESCENT_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('crescent', { hit });
    return true;
  }

  // Ember Eclipse: a rear thin Euclidean annulus sector along the rear
  // axis (-lastDx/-lastDy, initially west). An enemy is hit when its
  // Euclidean distance falls between ECLIPSE_INNER and the derived
  // eclipseOuter and its projection on the rear axis reaches at least
  // cos(ECLIPSE_HALF_ANGLE) of that distance. The rear mirror of Ember
  // Crescent: the inner edge spares what the pulse covers and the rear
  // facing spares the front and sides that Crescent and Shell hit. The
  // caller (update()) fires it only between pulses — pulse on cooldown
  // — and only when no earlier auto-attack fired this step. It fires
  // only when at least ECLIPSE_MIN living enemies crowd the eclipse.
  // Not pulse-family: acolyte-shielded enemies take it. Returns false
  // without consuming charge or cooldown when the gate fails or too
  // few enemies crowd the eclipse.
  doEmberEclipse() {
    const p = this.player;
    if (p.eclipseCd > 0 || p.pulseCd <= 0 || p.charge < ECLIPSE_COST) return false;
    const outer = this.derivedStats().eclipseOuter;
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const ux = -p.lastDx / len, uy = -p.lastDy / len;
    const cosLimit = Math.cos(ECLIPSE_HALF_ANGLE);
    const inEclipse = (e) => {
      const d = dist(e, p);
      if (d <= ECLIPSE_INNER || d > outer + e.radius) return false;
      return ((e.x - p.x) * ux + (e.y - p.y) * uy) / d >= cosLimit;
    };
    if (this.enemies.filter((e) => !e.dead && inEclipse(e)).length < ECLIPSE_MIN) return false;
    p.charge -= ECLIPSE_COST;
    p.eclipseCd = ECLIPSE_COOLDOWN;
    this.eclipseFlash = ECLIPSE_FLASH_DURATION;
    this.eclipseDx = ux; this.eclipseDy = uy;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-eclipse
      if (inEclipse(e)) {
        hit++;
        this.damageEnemy(e, ECLIPSE_DAMAGE, e.x - p.x, e.y - p.y, ECLIPSE_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('eclipse', { hit });
    return true;
  }

  // Ember Diagonal: four thin Euclidean annulus sectors on the two
  // diagonal axes 45 degrees either side of lastDx/lastDy (initially
  // east). An enemy is hit when its Euclidean distance falls between
  // DIAGONAL_INNER and the derived diagonalOuter and its absolute
  // projection on either diagonal axis reaches at least
  // cos(DIAGONAL_HALF_ANGLE) of that distance. The inner edge spares
  // what the pulse covers; the narrow half-angle spares the cardinal
  // and perpendicular directions that Shell's full annulus hits. The
  // caller (update()) fires it only between pulses — pulse on
  // cooldown — and only when no earlier auto-attack fired this step.
  // It fires only when at least DIAGONAL_MIN living enemies crowd the
  // diagonals. Not pulse-family: acolyte-shielded enemies take it.
  // Returns false without consuming charge or cooldown when the gate
  // fails or too few enemies crowd the diagonals.
  doEmberDiagonal() {
    const p = this.player;
    if (p.diagonalCd > 0 || p.pulseCd <= 0 || p.charge < DIAGONAL_COST) return false;
    const outer = this.derivedStats().diagonalOuter;
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const ux = p.lastDx / len, uy = p.lastDy / len;
    // Diagonals: u+v and u-v are perpendicular unit axes (as in Ember X).
    const d1x = (ux - uy) / Math.SQRT2, d1y = (uy + ux) / Math.SQRT2;
    const d2x = (ux + uy) / Math.SQRT2, d2y = (uy - ux) / Math.SQRT2;
    const cosLimit = Math.cos(DIAGONAL_HALF_ANGLE);
    const inDiagonal = (e) => {
      const d = dist(e, p);
      if (d <= DIAGONAL_INNER || d > outer + e.radius) return false;
      return Math.abs((e.x - p.x) * d1x + (e.y - p.y) * d1y) / d >= cosLimit
        || Math.abs((e.x - p.x) * d2x + (e.y - p.y) * d2y) / d >= cosLimit;
    };
    if (this.enemies.filter((e) => !e.dead && inDiagonal(e)).length < DIAGONAL_MIN) return false;
    p.charge -= DIAGONAL_COST;
    p.diagonalCd = DIAGONAL_COOLDOWN;
    this.diagonalFlash = DIAGONAL_FLASH_DURATION;
    this.diagonalDx = ux; this.diagonalDy = uy;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-diagonal
      if (inDiagonal(e)) {
        hit++;
        this.damageEnemy(e, DIAGONAL_DAMAGE, e.x - p.x, e.y - p.y, DIAGONAL_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('diagonal', { hit });
    return true;
  }

  // Ember Broadside: two thin Euclidean annulus sectors on the axis
  // perpendicular to lastDx/lastDy (initially north/south). An enemy
  // is hit when its Euclidean distance falls between BROADSIDE_INNER
  // and the derived broadsideOuter and its absolute projection on the
  // perpendicular axis reaches at least cos(BROADSIDE_HALF_ANGLE) of
  // that distance. The inner edge spares what the pulse covers; the
  // narrow half-angle spares the forward/rear and diagonal directions
  // that Flank's cones and Diagonal's sectors hit. The caller
  // (update()) fires it only between pulses — pulse on cooldown —
  // and only when no earlier auto-attack fired this step. It fires
  // only when at least BROADSIDE_MIN living enemies crowd the
  // perpendicular. Not pulse-family: acolyte-shielded enemies take
  // it. Returns false without consuming charge or cooldown when the
  // gate fails or too few enemies crowd the perpendicular.
  doEmberBroadside() {
    const p = this.player;
    if (p.broadsideCd > 0 || p.pulseCd <= 0 || p.charge < BROADSIDE_COST) return false;
    const outer = this.derivedStats().broadsideOuter;
    const len = Math.hypot(p.lastDx, p.lastDy) || 1;
    const ux = p.lastDx / len, uy = p.lastDy / len;
    // Perpendicular axis: (-uy, ux).
    const px = -uy, py = ux;
    const cosLimit = Math.cos(BROADSIDE_HALF_ANGLE);
    const inBroadside = (e) => {
      const d = dist(e, p);
      if (d <= BROADSIDE_INNER || d > outer + e.radius) return false;
      return Math.abs((e.x - p.x) * px + (e.y - p.y) * py) / d >= cosLimit;
    };
    if (this.enemies.filter((e) => !e.dead && inBroadside(e)).length < BROADSIDE_MIN) return false;
    p.charge -= BROADSIDE_COST;
    p.broadsideCd = BROADSIDE_COOLDOWN;
    this.broadsideFlash = BROADSIDE_FLASH_DURATION;
    this.broadsideDx = ux; this.broadsideDy = uy;
    let hit = 0;
    for (const e of [...this.enemies]) {
      if (e.dead) continue;
      if (this.state !== 'playing') break; // lethal bloom explosion mid-broadside
      if (inBroadside(e)) {
        hit++;
        this.damageEnemy(e, BROADSIDE_DAMAGE, e.x - p.x, e.y - p.y, BROADSIDE_KNOCKBACK * this.derivedStats().knockbackMult);
      }
    }
    this.emit('broadside', { hit });
    return true;
  }

  // Ember Frame: a thin Chebyshev (square) annulus between FRAME_INNER
  // and the derived frameOuter. An enemy is hit when its Chebyshev
  // distance (max of |dx| and |dy|) falls in that band, so a diagonal
  // corner is hit at a Euclidean distance beyond the outer edge — unlike
  // Ember Shell's Euclidean annulus, and unlike Ember Square's full band
  // the inner band the pulse covers is spared. The caller (update())
  // fires it only between pulses — pulse on cooldown — and only when no
  // earlier auto-attack fired this step. It fires only when at least
  // FRAME_MIN living enemies crowd the frame. Not pulse-family:
  // acolyte-shielded enemies take it. Returns false without consuming
  // charge or cooldown when the gate fails or too few enemies crowd it.
  doEmberFrame() {
    const p = this.player;
    const outer = this.derivedStats().frameOuter;
    const inFrame = (e) => inPolygonAnnulus(e, p, SQUARE_AXES, FRAME_INNER, outer);
    return this.firePolygonRing({ cdKey: 'frameCd', cost: FRAME_COST, cooldown: FRAME_COOLDOWN, damage: FRAME_DAMAGE, knockback: FRAME_KNOCKBACK, min: FRAME_MIN, flashKey: 'frameFlash', flashDuration: FRAME_FLASH_DURATION, event: 'frame', inShape: inFrame });
  }

  // Ember Hexring: a thin hexagonal annulus between HEXRING_INNER and
  // the derived hexringOuter. An enemy is hit when max(|dx|, |dy|,
  // |dx + dy|) falls in that band - the Hex's three strips with an
  // inner cutoff, so the diagonal corners are cut off and the inner
  // band the pulse covers is spared. The caller (update()) fires it
  // only between pulses - pulse on cooldown - and only when no earlier
  // auto-attack fired this step. Not pulse-family: acolyte-shielded
  // enemies take it. Returns false without consuming charge or
  // cooldown when the gate fails or too few enemies crowd the ring.
  doEmberHexring() {
    const p = this.player;
    const outer = this.derivedStats().hexringOuter;
    const inHexring = (e) => inPolygonAnnulus(e, p, HEX_AXES, HEXRING_INNER, outer);
    return this.firePolygonRing({ cdKey: 'hexringCd', cost: HEXRING_COST, cooldown: HEXRING_COOLDOWN, damage: HEXRING_DAMAGE, knockback: HEXRING_KNOCKBACK, min: HEXRING_MIN, flashKey: 'hexringFlash', flashDuration: HEXRING_FLASH_DURATION, event: 'hexring', inShape: inHexring });
  }

  // Ember Octring: a thin octagonal annulus between OCTRING_INNER and
  // the derived octringOuter. An enemy is hit when
  // max(|dx|, |dy|, |dx + dy|, |dx - dy|) falls in that band - the
  // Octagon's four strips with an inner cutoff, so both diagonal
  // corners are cut off (unlike Hexring, which keeps the
  // anti-diagonal) and the inner band the pulse covers is spared.
  // The caller (update()) fires it only between pulses - pulse on
  // cooldown - and only when no earlier auto-attack fired this step.
  // Not pulse-family: acolyte-shielded enemies take it. Returns false
  // without consuming charge or cooldown when the gate fails or too
  // few enemies crowd the ring.
  doEmberOctring() {
    const p = this.player;
    const outer = this.derivedStats().octringOuter;
    const inOctring = (e) => inPolygonAnnulus(e, p, OCTAGON_AXES, OCTRING_INNER, outer);
    return this.firePolygonRing({ cdKey: 'octringCd', cost: OCTRING_COST, cooldown: OCTRING_COOLDOWN, damage: OCTRING_DAMAGE, knockback: OCTRING_KNOCKBACK, min: OCTRING_MIN, flashKey: 'octringFlash', flashDuration: OCTRING_FLASH_DURATION, event: 'octring', inShape: inOctring });
  }

  // Ember Decagon: a thin decagonal annulus between DECAGON_INNER and
  // the derived decagonOuter. An enemy is hit when the max projection
  // of (dx, dy) on five axes 36 degrees apart falls in that band - the
  // Decagon's five strips with an inner cutoff, so both diagonal
  // corners are cut off (unlike Square) while near-diagonal points
  // stay inside (unlike Octring's four strips) and the inner band the
  // pulse covers is spared. The caller (update()) fires it only
  // between pulses - pulse on cooldown - and only when no earlier
  // auto-attack fired this step. Not pulse-family: acolyte-shielded
  // enemies take it. Returns false without consuming charge or
  // cooldown when the gate fails or too few enemies crowd the ring.
  doEmberDecagon() {
    const p = this.player;
    const outer = this.derivedStats().decagonOuter;
    const axes = regularAxes(5);
    const inDecagon = (e) => inPolygonAnnulus(e, p, axes, DECAGON_INNER, outer);
    return this.firePolygonRing({ cdKey: 'decagonCd', cost: DECAGON_COST, cooldown: DECAGON_COOLDOWN, damage: DECAGON_DAMAGE, knockback: DECAGON_KNOCKBACK, min: DECAGON_MIN, flashKey: 'decagonFlash', flashDuration: DECAGON_FLASH_DURATION, event: 'decagon', inShape: inDecagon });
  }

  // Ember Dodecagon: a thin dodecagonal annulus between DODECAGON_INNER
  // and the derived dodecagonOuter. An enemy is hit when the max
  // projection on six axes 30 degrees apart falls in that band, so
  // both diagonal corners are cut off and diagonal points just
  // inside the Decagon's inner edge fall below DODECAGON_INNER.
  doEmberDodecagon() {
    const p = this.player;
    const outer = this.derivedStats().dodecagonOuter;
    const axes = regularAxes(6);
    const inDodecagon = (e) => inPolygonAnnulus(e, p, axes, DODECAGON_INNER, outer);
    return this.firePolygonRing({ cdKey: 'dodecagonCd', cost: DODECAGON_COST, cooldown: DODECAGON_COOLDOWN, damage: DODECAGON_DAMAGE, knockback: DODECAGON_KNOCKBACK, min: DODECAGON_MIN, flashKey: 'dodecagonFlash', flashDuration: DODECAGON_FLASH_DURATION, event: 'dodecagon', inShape: inDodecagon });
  }

  // Ember Tetradecagon: a thin tetradecagonal annulus between
  // TETRADECAGON_INNER and the derived tetradecagonOuter. An enemy is
  // hit when the max projection on seven axes 180/7 degrees apart
  // falls in that band, so diagonal points just inside the Dodecagon's
  // inner edge (e.g. (101,101)) fall inside TETRADECAGON_INNER here.
  doEmberTetradecagon() {
    const p = this.player;
    const outer = this.derivedStats().tetradecagonOuter;
    const axes = regularAxes(7);
    const inTetradecagon = (e) => inPolygonAnnulus(e, p, axes, TETRADECAGON_INNER, outer);
    return this.firePolygonRing({ cdKey: 'tetradecagonCd', cost: TETRADECAGON_COST, cooldown: TETRADECAGON_COOLDOWN, damage: TETRADECAGON_DAMAGE, knockback: TETRADECAGON_KNOCKBACK, min: TETRADECAGON_MIN, flashKey: 'tetradecagonFlash', flashDuration: TETRADECAGON_FLASH_DURATION, event: 'tetradecagon', inShape: inTetradecagon });
  }

  // Ember Hexadecagon: a thin hexadecagonal annulus between
  // HEXADECAOGON_INNER and the derived hexadecagonOuter. An enemy is
  // hit when the max projection on eight axes 22.5 degrees apart
  // falls in that band, so points between the Tetradecagon's axes
  // (e.g. (118,79)) fall inside TETRADECAGON_INNER but below
  // HEXADECAOGON_INNER here.
  doEmberHexadecagon() {
    const p = this.player;
    const outer = this.derivedStats().hexadecagonOuter;
    const axes = regularAxes(8);
    const inHexadecagon = (e) => inPolygonAnnulus(e, p, axes, HEXADECAOGON_INNER, outer);
    return this.firePolygonRing({ cdKey: 'hexadecagonCd', cost: HEXADECAOGON_COST, cooldown: HEXADECAOGON_COOLDOWN, damage: HEXADECAOGON_DAMAGE, knockback: HEXADECAOGON_KNOCKBACK, min: HEXADECAOGON_MIN, flashKey: 'hexadecagonFlash', flashDuration: HEXADECAOGON_FLASH_DURATION, event: 'hexadecagon', inShape: inHexadecagon });
  }

  doDash(dx, dy) {
    const p = this.player;
    if (!dashResourceReady(p)) return false;
    const len = Math.hypot(dx, dy);
    if (len > 0) {
      p.dashDx = dx / len;
      p.dashDy = dy / len;
    } else {
      // Standing still: continue in the last walking direction (initially
      // east, matching facing), not the previous dash's direction.
      // update() records lastDx/lastDy from movement input, so dashing
      // itself must not redefine them.
      p.dashDx = p.lastDx;
      p.dashDy = p.lastDy;
    }
    // The lantern is drawn on the facing side, so a dash turns the
    // player: horizontal dash direction sets facing, as walking does.
    // A vertical dash (dashDx 0) keeps the last horizontal facing.
    if (p.dashDx !== 0) p.facing = p.dashDx > 0 ? 1 : -1;
    p.dashTime = DASH_TIME;
    p.dashCd = this.derivedStats().dashCd;
    p.dashId += 1; // each dash may strike a given enemy at most once
    p.trailDist = 0; // a new dash starts a fresh Ember Trail segment run
    p.dashEmberBonus = 0; // Q17: a new dash starts a fresh Ember Reaper budget
    this.emit('dash');
    return true;
  }

  update(dt, input = {}) {
    if (this.state !== 'playing') return;
    this.time += dt;
    this.tick += 1;
    const p = this.player;
    const stats = this.derivedStats();

    p.pulseCd = Math.max(0, p.pulseCd - dt);
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.flareCd = Math.max(0, p.flareCd - dt);
    p.sparkCd = Math.max(0, p.sparkCd - dt);
    p.lashCd = Math.max(0, p.lashCd - dt);
    p.reprisalCd = Math.max(0, p.reprisalCd - dt);
    p.lanceCd = Math.max(0, p.lanceCd - dt);
    p.sunfallCd = Math.max(0, p.sunfallCd - dt);
    p.tetherCd = Math.max(0, p.tetherCd - dt);
    p.sunshotCd = Math.max(0, p.sunshotCd - dt);
    p.javelinCd = Math.max(0, p.javelinCd - dt);
    p.ringCd = Math.max(0, p.ringCd - dt);
    p.crossCd = Math.max(0, p.crossCd - dt);
    p.backdraftCd = Math.max(0, p.backdraftCd - dt);
    p.flankCd = Math.max(0, p.flankCd - dt);
    p.arcCd = Math.max(0, p.arcCd - dt);
    p.xCd = Math.max(0, p.xCd - dt);
    p.envelopCd = Math.max(0, p.envelopCd - dt);
    p.breakerCd = Math.max(0, p.breakerCd - dt);
    p.farfallCd = Math.max(0, p.farfallCd - dt);
    p.scourCd = Math.max(0, p.scourCd - dt);
    p.tailCd = Math.max(0, p.tailCd - dt);
    p.wakeCd = Math.max(0, p.wakeCd - dt);
    p.pincerCd = Math.max(0, p.pincerCd - dt);
    p.diamondCd = Math.max(0, p.diamondCd - dt);
    p.squareCd = Math.max(0, p.squareCd - dt);
    p.hexCd = Math.max(0, p.hexCd - dt);
    p.octagonCd = Math.max(0, p.octagonCd - dt);
    p.shellCd = Math.max(0, p.shellCd - dt);
    p.starCd = Math.max(0, p.starCd - dt);
    p.rhombusCd = Math.max(0, p.rhombusCd - dt);
    p.crescentCd = Math.max(0, p.crescentCd - dt);
    p.eclipseCd = Math.max(0, p.eclipseCd - dt);
    p.diagonalCd = Math.max(0, p.diagonalCd - dt);
    p.broadsideCd = Math.max(0, p.broadsideCd - dt);
    p.frameCd = Math.max(0, p.frameCd - dt);
    p.hexringCd = Math.max(0, p.hexringCd - dt);
    p.octringCd = Math.max(0, p.octringCd - dt);
    p.decagonCd = Math.max(0, p.decagonCd - dt);
    p.dodecagonCd = Math.max(0, p.dodecagonCd - dt);
    p.tetradecagonCd = Math.max(0, p.tetradecagonCd - dt);
    p.hexadecagonCd = Math.max(0, p.hexadecagonCd - dt);
    p.polygonRingCd = Math.max(0, p.polygonRingCd - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    this.pulseFlash = Math.max(0, this.pulseFlash - dt);
    this.flareFlash = Math.max(0, this.flareFlash - dt);
    this.sparkFlash = Math.max(0, this.sparkFlash - dt);
    this.lashFlash = Math.max(0, this.lashFlash - dt);
    this.reprisalFlash = Math.max(0, this.reprisalFlash - dt);
    this.lanceFlash = Math.max(0, this.lanceFlash - dt);
    this.sunfallFlash = Math.max(0, this.sunfallFlash - dt);
    this.tetherFlash = Math.max(0, this.tetherFlash - dt);
    this.sunshotFlash = Math.max(0, this.sunshotFlash - dt);
    this.ringFlash = Math.max(0, this.ringFlash - dt);
    this.crossFlash = Math.max(0, this.crossFlash - dt);
    this.backdraftFlash = Math.max(0, this.backdraftFlash - dt);
    this.flankFlash = Math.max(0, this.flankFlash - dt);
    this.arcFlash = Math.max(0, this.arcFlash - dt);
    this.xFlash = Math.max(0, this.xFlash - dt);
    this.envelopFlash = Math.max(0, this.envelopFlash - dt);
    this.breakerFlash = Math.max(0, this.breakerFlash - dt);
    this.farfallFlash = Math.max(0, this.farfallFlash - dt);
    this.scourFlash = Math.max(0, this.scourFlash - dt);
    this.tailFlash = Math.max(0, this.tailFlash - dt);
    this.wakeFlash = Math.max(0, this.wakeFlash - dt);
    this.pincerFlash = Math.max(0, this.pincerFlash - dt);
    this.diamondFlash = Math.max(0, this.diamondFlash - dt);
    this.squareFlash = Math.max(0, this.squareFlash - dt);
    this.hexFlash = Math.max(0, this.hexFlash - dt);
    this.octagonFlash = Math.max(0, this.octagonFlash - dt);
    this.shellFlash = Math.max(0, this.shellFlash - dt);
    this.starFlash = Math.max(0, this.starFlash - dt);
    this.rhombusFlash = Math.max(0, this.rhombusFlash - dt);
    this.crescentFlash = Math.max(0, this.crescentFlash - dt);
    this.eclipseFlash = Math.max(0, this.eclipseFlash - dt);
    this.diagonalFlash = Math.max(0, this.diagonalFlash - dt);
    this.broadsideFlash = Math.max(0, this.broadsideFlash - dt);
    this.frameFlash = Math.max(0, this.frameFlash - dt);
    this.hexringFlash = Math.max(0, this.hexringFlash - dt);
    this.octringFlash = Math.max(0, this.octringFlash - dt);
    this.decagonFlash = Math.max(0, this.decagonFlash - dt);
    this.dodecagonFlash = Math.max(0, this.dodecagonFlash - dt);
    this.tetradecagonFlash = Math.max(0, this.tetradecagonFlash - dt);
    this.hexadecagonFlash = Math.max(0, this.hexadecagonFlash - dt);
    // Echo Pulse (L-057): a scheduled nova fires once its delay lapses.
    const echoDue = this.pendingEcho > 0 && this.pendingEcho <= dt;
    if (this.pendingEcho > 0) this.pendingEcho = Math.max(0, this.pendingEcho - dt);
    // Q24: bloom fuses tick before movement/attacks, so a blast
    // scheduled by the previous step fires at the player's current
    // position and chained fuses get their own warning window.
    this.updatePendingExplosions(dt);
    if (this.state !== 'playing') {
      // A fuse killed the player before movement/attacks: end the step
      // like the enemy-loop death guards (no spawn after death).
      this.enemies = this.enemies.filter((e) => !e.dead);
      return;
    }

    // Lantern always drains; a dark lantern (charge 0) is a real threat.
    // Restless dark slows the drain (its enemies are faster, above) so the
    // event trades pressure for time, not both at once.
    const chargeBeforeDrain = p.charge;
    p.charge = Math.max(0, p.charge - LANTERN_DRAIN_PER_SEC * stats.drainMult * this.metaBonuses.drainMult * (this.event === 'restless-dark' ? RESTLESS_DRAIN_MULT : 1) * dt);
    // Q18: passive drain accrues in the ledger only (see recordChargeLoss).
    this.recordChargeLoss('drain', chargeBeforeDrain - p.charge);

    // Movement (dash overrides walk movement).
    let dx = input.dx ?? 0, dy = input.dy ?? 0;
    const len = Math.hypot(dx, dy);
    // Input is a direction, not a magnitude: normalise any non-zero
    // vector (not just diagonals with len > 1), so a fractional input
    // such as { dx: 0.5 } walks at full speed and lastDx/lastDy stay
    // unit for the stationary-dash fallback in doDash().
    if (len > 0) { dx /= len; dy /= len; }
    // Remember the last movement direction so a stationary dash continues
    // that way (see doDash), even if the dash itself has no input.
    if (len > 0) { p.lastDx = dx; p.lastDy = dy; }
    if (input.dash) this.doDash(dx, dy);
    if (p.dashTime > 0) {
      p.dashTime -= dt;
      p.x += p.dashDx * DASH_SPEED * dt;
      p.y += p.dashDy * DASH_SPEED * dt;
      // Clamp before the strike check: the strike must use the step's
      // final position, not the pre-clamp overshoot past an arena edge
      // (dashing west from x = PLAYER_RADIUS overshot to x ≈ 3.67, so a
      // shade 24px east — inside strike range from the clamped position —
      // was missed). The clamp after this branch covers walking.
      p.x = clamp(p.x, p.radius, ARENA_W - p.radius);
      p.y = clamp(p.y, p.radius, ARENA_H - p.radius);
      // Deep Coat (L-014): the dash's final step leaves one light puddle at
      // the (clamped) end position. dashTime crosses <= 0 only on that step
      // inside this branch, so a dash drops exactly one puddle.
      if (p.dashTime <= 0 && stats.deepCoatDuration > 0) {
        this.puddles.push({ x: p.x, y: p.y, life: stats.deepCoatDuration, maxLife: stats.deepCoatDuration });
      }
      // Ember Trail (L-059): drop a lingering segment along the path
      // every DASH_TRAIL_SPACING px travelled. The trail pass below
      // burns enemies on a segment once per segment; `fresh` holds a
      // just-dropped segment for one step so the dash strike above is
      // the only hit a segment can deal on its drop step.
      if (stats.dashTrailDuration > 0) {
        p.trailDist += DASH_SPEED * dt;
        if (p.trailDist >= DASH_TRAIL_SPACING) {
          p.trailDist -= DASH_TRAIL_SPACING;
          this.trail.push({ x: p.x, y: p.y, life: stats.dashTrailDuration, hit: new Set(), fresh: true });
        }
      }
      // A dash sweeps spitter projectiles (L-023) through, like it
      // strikes enemies: a shot touching the dashing player is destroyed
      // instead of hitting (hurtPlayer() would block the hit anyway,
      // but the shot must not linger past the dash).
      if (this.projectiles.length > 0) {
        this.projectiles = this.projectiles.filter((proj) => dist(proj, p) > proj.radius + p.radius);
      }
      // Dashing through an enemy strikes it, once per dash. The dash's
      // invulnerability already shields the player from its contact hit.
      for (const e of this.enemies) {
        if (e.dead || e.dashHitId === p.dashId) continue;
        // A struck bloom's explosion can be lethal on the dash's final
        // step; later enemies must not be struck after death (same rule
        // as doPulse()'s loop above).
        if (this.state !== 'playing') break;
        if (dist(e, p) < e.radius + p.radius) {
          e.dashHitId = p.dashId;
          const embersBefore = this.embers.length;
          this.damageEnemy(e, DASH_DAMAGE + stats.cometBonusDamage, p.dashDx, p.dashDy, DASH_KNOCKBACK * stats.knockbackMult * stats.cometKnockbackMult);
          // Q17 Ember Reaper: a dash kill guarantees an ember drop, but
          // only when the kill's normal drop roll dropped nothing (so a
          // kill never yields two embers and elites keep their drops),
          // and at most EMBER_REAPER_MAX_PER_DASH bonus embers per dash.
          // Misses and non-lethal strikes grant nothing.
          if (stats.emberReaper && e.dead && this.embers.length === embersBefore && p.dashEmberBonus < EMBER_REAPER_MAX_PER_DASH) {
            p.dashEmberBonus += 1;
            this.embers.push({ x: e.x, y: e.y, radius: 6, value: EMBER_CHARGE_VALUE });
          }
          // doDash()'s 'dash' fires before any strike happens, and a
          // non-lethal strike emitted nothing (only a killing one got a
          // 'kill'), so dashing through an enemy sounded identical to
          // dashing through empty air. Emit per strike, after the damage,
          // mirroring doPulse()'s hit count arriving after its kills.
          this.emit('dashhit', { enemyType: e.type, x: e.x, y: e.y });
        }
      }
    } else if (len > 0) {
      // Q15: Shadow Walker walk bonus, read from post-drain charge each
      // step. No flag is stored, so crossing the threshold in either
      // direction takes effect on the very next step.
      const walkMult = stats.shadowWalker && p.charge <= LANTERN_MAX * SHADOW_WALKER_CHARGE_FRACTION
        ? SHADOW_WALKER_SPEED_MULT : 1;
      p.x += dx * PLAYER_SPEED * walkMult * dt;
      p.y += dy * PLAYER_SPEED * walkMult * dt;
      if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
    }
    p.x = clamp(p.x, p.radius, ARENA_W - p.radius);
    p.y = clamp(p.y, p.radius, ARENA_H - p.radius);

    if (this.state !== 'playing') {
      // A dash strike killed a bloom whose explosion ended the run (on
      // the dash's final step dashTime crosses <= 0, so the explosion
      // can hurt): the step is over, as after the enemy loop below — an
      // auto-pulse must not fire on the same step after death.
      this.enemies = this.enemies.filter((e) => !e.dead);
      return;
    }

    // Pulse fires on its own (roadmap L-009): the trigger decision lives
    // here, in the pure simulation — cooldown ready, charge at least
    // PULSE_COST, and a living enemy within pulseRadius + its radius
    // (the same range doPulse() hits) — not in presentation input.
    // There is no manual pulse activation; doPulse() rechecks the
    // cooldown/charge gates. An input.pulse field, if a caller passes
    // one, is ignored.
    let pulsed = false;
    // Shielded-only targets do not fire the pulse (acolyte aura): a
    // pulse spent on them would hit nothing, so wait for the acolyte
    // to fall to dash/flare/spark/thorn damage first.
    if (this.isAttackActive('pulse') && pulseResourceReady(p) && hasPulseTarget(this.enemies, p, stats.pulseRadius, (e) => this.isPulseShielded(e))) {
      pulsed = this.doPulse();
    }

    if (this.state !== 'playing') {
      // An auto-pulse killed a bloom whose explosion ended the run: do not
      // refuel at a brazier or spawn the next queued enemy after death.
      this.enemies = this.enemies.filter((e) => !e.dead);
      return;
    }
    // Q10 ordered short-circuit dispatch: the between-pulse attacks
    // are tried in priority order and the first one that fires wins
    // the step. Each do*() still rechecks its own cooldown, charge,
    // pulseCd and target gates, so a failed entry falls through to the
    // next one and spends nothing. Tether is the one exception: it may
    // co-fire with sunfall (but with nothing else). Death guards
    // after flare/lash/sunfall and one after the whole chain preserve
    // the pre-Q10 stop-the-step behaviour.
    const betweenPulse = [
      ['flare', () => this.doFlare(), true],
      ['lash', () => this.doLash(), true],
      ['sunfall', () => this.doSunfall(), true],
      ['tether', () => this.doTether()],
      ['sunshot', () => this.doSunshot()],
      ['javelin', () => this.doJavelin()],
      ['ring', () => this.doRadiantRing()],
      ['cross', () => this.doEmberCross()],
      ['backdraft', () => this.doBackdraft()],
      ['flank', () => this.doEmberFlank()],
      ['arc', () => this.doEmberArc()],
      ['emberx', () => this.doEmberX()],
      ['envelop', () => this.doEmberEnvelop()],
      ['breaker', () => this.doLanternBreaker()],
      ['farfall', () => this.doFarfall()],
      ['scour', () => this.doScour()],
      ['tail', () => this.doTail()],
      ['wake', () => this.doWake()],
      ['pincer', () => this.doPincer()],
      ['diamond', () => this.doDiamond()],
      ['square', () => this.doSquare()],
      ['hex', () => this.doHex()],
      ['octagon', () => this.doOctagon()],
      ['shell', () => this.doShell()],
      ['star', () => this.doStar()],
      ['rhombus', () => this.doRhombus()],
      ['crescent', () => this.doEmberCrescent()],
      ['eclipse', () => this.doEmberEclipse()],
      ['diagonal', () => this.doEmberDiagonal()],
      ['broadside', () => this.doEmberBroadside()],
      ['frame', () => this.doEmberFrame()],
      ['hexring', () => this.doEmberHexring()],
      ['octring', () => this.doEmberOctring()],
      ['decagon', () => this.doEmberDecagon()],
      ['dodecagon', () => this.doEmberDodecagon()],
      ['tetradecagon', () => this.doEmberTetradecagon()],
      ['hexadecagon', () => this.doEmberHexadecagon()],
    ];
    // Q38: rotate the ten firePolygonRing shapes round-robin. Their
    // bands nest (Square's Chebyshev band is a strict superset of
    // Hex's/Octagon's), so fixed order + the shared family cooldown
    // let Square claim every window and Hex/Octagon never fire. The
    // cursor advances only when a shape actually fires, so a
    // gate-failing shape keeps first crack on the next step.
    const polygonNames = ['square', 'hex', 'octagon', 'frame', 'hexring', 'octring', 'decagon', 'dodecagon', 'tetradecagon', 'hexadecagon'];
    // The family shapes are not contiguous (shell/star/... sit between
    // octagon and frame), so rotate by name across their actual slots,
    // leaving every non-family entry in place.
    const polySlots = [];
    betweenPulse.forEach((entry, i) => { if (polygonNames.includes(entry[0])) polySlots.push(i); });
    if (polySlots.length) {
      const segment = polySlots.map((i) => betweenPulse[i]);
      const shift = p.polygonCursor % segment.length;
      const rotated = [...segment.slice(shift), ...segment.slice(0, shift)];
      polySlots.forEach((slot, k) => { betweenPulse[slot] = rotated[k]; });
    }
    let firedAny = pulsed;
    let firedOther = pulsed; // any fire except sunfall
    let firedPolygon = null;
    for (const [name, fire, stopOnDeath] of betweenPulse) {
      // Entries are keyed by event name so Q12's isAttackActive() gates
      // them; inactive entries fall through without spending anything.
      if (!this.isAttackActive(name) || (name === 'tether' ? firedOther : firedAny) || p.pulseCd <= 0) continue;
      if (fire()) {
        firedAny = true;
        if (name !== 'sunfall') firedOther = true;
        if (polygonNames.includes(name)) firedPolygon = name;
      }
      if (stopOnDeath && this.state !== 'playing') {
        // A flare, lash or sunfall killed a bloom whose explosion
        // ended the run: stop the step, as before Q10.
        this.enemies = this.enemies.filter((e) => !e.dead);
        return;
      }
    }

    // Q38: hand first crack to the next polygon shape after the one
    // that fired, so each shape gets a turn at the family window.
    if (firedPolygon) p.polygonCursor = (polygonNames.indexOf(firedPolygon) + 1) % polygonNames.length;

    if (this.state !== 'playing') {
      // A sunshot, radiant ring, ember cross or backdraft killed a bloom whose
      // explosion ended the run: same stop-the-step rule as after the
      // auto-pulse above.
      this.enemies = this.enemies.filter((e) => !e.dead);
      return;
    }

    // Pulse-ready dispatch (Q10): spark, then lance, in order, only
    // when no pulse fired this step. Spark fills the
    // just-outside-pulse-radius gap; lance is the long-range beam
    // past it. Each do*() rechecks cooldown/charge and its target
    // gates, so the first fire wins and the second is skipped. A
    // death-ending bloom explosion stops the step after either.
    if (!pulsed && p.pulseCd <= 0) {
      let firedReady = false;
      for (const [name, fire] of [['spark', () => this.doSpark()], ['lance', () => this.doLance()]]) {
        if (firedReady) break;
        if (!this.isAttackActive(name)) continue;
        if (fire()) firedReady = true;
        if (this.state !== 'playing') {
          this.enemies = this.enemies.filter((e) => !e.dead);
          return;
        }
      }
    }

    if (this.state !== 'playing') {
      // A lance killed a bloom whose explosion ended the run: same
      // stop-the-step rule as after the auto-pulse above.
      this.enemies = this.enemies.filter((e) => !e.dead);
      return;
    }

    if (echoDue) {
      // Q12: a disabled echo still consumes its schedule (count handling
      // below) so a stale nova cannot fire after re-enabling.
      if (this.isAttackActive('echo')) this.doEcho();
      if (this.state !== 'playing') {
        // A lethal bloom explosion in the echo ends the step, like the
        // pulse/flare phases above.
        this.enemies = this.enemies.filter((e) => !e.dead);
        return;
      }
      // Reverberation (L-017): schedule the second nova one echo delay
      // after the first; the last echo clears the count.
      if (this.pendingEchoCount > 1) {
        this.pendingEchoCount -= 1;
        this.pendingEcho = stats.echoDelay;
      } else {
        this.pendingEchoCount = 0;
      }
    }

    // Braziers restore charge (scaled by the meta Warm Braziers bonus).
    for (const b of BRAZIERS) {
      if (dist(p, b) < BRAZIER_RADIUS + p.radius) {
        p.charge = Math.min(LANTERN_MAX, p.charge + BRAZIER_REGEN * this.metaBonuses.brazierRegenMult * dt);
      }
    }

    // Iterate a snapshot and skip the dead: enemies killed by a pulse,
    // dash strike or bloom explosion earlier this step must not move or
    // (for a boss) summon, and summons spawned this step first act on
    // the next one (keeping their full spawnGrace and summon ring).
    // The separation pass below uses the same snapshot, so a summon
    // spawned this step is not shoved off its ring by it either.
    const stepEnemies = [...this.enemies];
    // Enemies burned by Thorn Glow in this loop, so the post-separation
    // pass below can burn enemies pushed into the light without burning
    // the ones already in the light twice in one step.
    const thornBurned = new Set();
    for (const e of stepEnemies) {
      // hurtPlayer() may have ended the run on an earlier iteration this
      // step (contact, or a bloom explosion via Thorn Glow): remaining
      // enemies must not move, burn, or summon on the death step.
      if (this.state !== 'playing') break;
      if (e.dead) continue;
      if (e.spawnGrace > 0) e.spawnGrace -= dt;
      if (e.touchCd > 0) e.touchCd -= dt;
      if (e.thiefFleeTimer > 0) e.thiefFleeTimer -= dt;
      // Glass Bloom charm ticks down here (lazy: hand-built enemies may
      // omit charmTimer, which reads as uncharmed).
      if (e.charmTimer > 0) e.charmTimer -= dt;
      const charmed = e.type === 'bloom' && (e.charmTimer ?? 0) > 0;
      // Boss enrage (L-026): checked here, on any HP loss path, so a
      // hand-built boss at or below the fraction enrages on its next step
      // too. Once only.
      const enrageFraction = e.type === 'warden' ? WARDEN_ENRAGE_FRACTION
        : e.type === 'husk' ? HUSK_ENRAGE_FRACTION
        : e.type === 'pyre' ? PYRE_ENRAGE_FRACTION : null;
      if (enrageFraction !== null && !e.enraged && e.hp > 0 && e.maxHp > 0
          && e.hp <= e.maxHp * enrageFraction) {
        e.enraged = true;
        this.emit('enrage', { enemyType: e.type, x: e.x, y: e.y });
      }
      const toPlayer = { x: p.x - e.x, y: p.y - e.y };
      const toPlayerLen = Math.hypot(toPlayer.x, toPlayer.y);
      const d = toPlayerLen || 1;
      // Darts cycle rest -> wind-up (slow, telegraphed) -> burst (locked
      // direction, ignores light-fear) -> rest. Lazy-initialised so
      // hand-built enemy objects still advance the cycle.
      if (e.type === 'dart') {
        if (e.dartPhase === undefined) { e.dartPhase = 0; e.dartTimer = DART_REST_TIME; e.dartDx = 1; e.dartDy = 0; }
        e.dartTimer -= dt;
        if (e.dartPhase === 0 && e.dartTimer <= 0) { e.dartPhase = 1; e.dartTimer = DART_WINDUP_TIME; }
        if (e.dartPhase === 1 && e.dartTimer <= 0) {
          // Lock the burst direction now: the burst is a straight line,
          // so stepping aside during the wind-up is the counter-play.
          // A dart exactly on the player has no toward-player vector
          // (`d` falls back to 1, which used to lock dartDx/dartDy = (0, 0)
          // and freeze the burst); keep the previous non-zero direction
          // instead of zeroing it.
          e.dartPhase = 2; e.dartTimer = DART_BURST_TIME;
          if (Math.hypot(toPlayer.x, toPlayer.y) > 0) {
            e.dartDx = toPlayer.x / d; e.dartDy = toPlayer.y / d;
          }
        }
        if (e.dartPhase === 2 && e.dartTimer <= 0) { e.dartPhase = 0; e.dartTimer = DART_REST_TIME; }
      }
      // Spitters hold their range and fire: waiting (phase 0, timer is
      // the cooldown) inside SPITTER_RANGE enters the wind-up, locking
      // the aim at the player's position then; an expired wind-up fires
      // one projectile along the locked line and restarts the cooldown.
      // Lazy-initialised so hand-built enemy objects still cycle.
      if (e.type === 'spitter') {
        if (e.spitPhase === undefined) { e.spitPhase = 0; e.spitTimer = SPITTER_COOLDOWN; e.spitDx = 1; e.spitDy = 0; }
        if (e.spitPhase === 0) {
          e.spitTimer -= dt;
          if (e.spitTimer <= 0 && e.spawnGrace <= 0 && d <= SPITTER_RANGE + e.radius) {
            e.spitPhase = 1; e.spitTimer = SPITTER_WINDUP_TIME;
            if (toPlayerLen > 0) { e.spitDx = toPlayer.x / d; e.spitDy = toPlayer.y / d; }
          }
        } else if (e.spitPhase === 1) {
          e.spitTimer -= dt;
          if (e.spitTimer <= 0 && this.state === 'playing') {
            this.projectiles.push({
              x: e.x, y: e.y, vx: e.spitDx * SPITTER_PROJECTILE_SPEED,
              vy: e.spitDy * SPITTER_PROJECTILE_SPEED, life: SPITTER_PROJECTILE_LIFE,
              radius: SPITTER_PROJECTILE_RADIUS, damage: SPITTER_PROJECTILE_DAMAGE,
            });
            this.emit('spit', { x: e.x, y: e.y });
            e.spitPhase = 0; e.spitTimer = SPITTER_COOLDOWN;
          }
        }
      }
      // Skitters cycle approach -> wind-up -> lunge (0/1/2): only within
      // SKITTER_LUNGE_RANGE with an expired cooldown does an approach enter
      // the wind-up, locking the aim at the player's position then; the
      // wind-up runs slow along the locked line and the lunge travels
      // straight along it, so stepping aside during the wind-up dodges.
      // Lazy-initialised so hand-built enemy objects still cycle.
      if (e.type === 'skitter') {
        if (e.skitterPhase === undefined) { e.skitterPhase = 0; e.skitterTimer = SKITTER_LUNGE_COOLDOWN; e.skitterDx = 1; e.skitterDy = 0; }
        e.skitterTimer -= dt;
        if (e.skitterPhase === 0 && e.skitterTimer <= 0 && e.spawnGrace <= 0 && d <= SKITTER_LUNGE_RANGE) {
          e.skitterPhase = 1; e.skitterTimer = SKITTER_WINDUP_TIME;
          if (toPlayerLen > 0) { e.skitterDx = toPlayer.x / d; e.skitterDy = toPlayer.y / d; }
        } else if (e.skitterPhase === 1 && e.skitterTimer <= 0) {
          e.skitterPhase = 2; e.skitterTimer = SKITTER_LUNGE_TIME;
        } else if (e.skitterPhase === 2 && e.skitterTimer <= 0) {
          e.skitterPhase = 0; e.skitterTimer = SKITTER_LUNGE_COOLDOWN;
        }
      }
      // Brutes cycle approach -> wind-up -> charge -> recovery (0/1/2/3):
      // only within BRUTE_CHARGE_RANGE with an expired cooldown and a
      // player standing still does an approach enter the wind-up. Unlike the skitter's locked aim, the
      // wind-up aim tracks the player but rotates at most BRUTE_TURN_RATE
      // rad/s, so a lateral sidestep outruns it; the charge locks the aim
      // as it leaves the wind-up and travels straight. Recovery is
      // stationary, the escape window. Lazy-initialised for hand-built
      // enemy objects.
      if (e.type === 'brute') {
        if (e.brutePhase === undefined) { e.brutePhase = 0; e.bruteTimer = BRUTE_CHARGE_COOLDOWN; e.bruteDx = 1; e.bruteDy = 0; }
        e.bruteTimer -= dt;
        // Only a player standing still winds a brute up: movement is the
        // counter-play, so a moving player never triggers the cycle.
        if (e.brutePhase === 0 && e.bruteTimer <= 0 && e.spawnGrace <= 0
            && d <= BRUTE_CHARGE_RANGE && !input.dx && !input.dy) {
          e.brutePhase = 1; e.bruteTimer = BRUTE_WINDUP_TIME;
          if (toPlayerLen > 0) { e.bruteDx = toPlayer.x / d; e.bruteDy = toPlayer.y / d; }
        } else if (e.brutePhase === 1 && e.bruteTimer <= 0) {
          e.brutePhase = 2; e.bruteTimer = BRUTE_CHARGE_TIME;
        } else if (e.brutePhase === 2 && e.bruteTimer <= 0) {
          e.brutePhase = 3; e.bruteTimer = BRUTE_RECOVERY_TIME;
        } else if (e.brutePhase === 3 && e.bruteTimer <= 0) {
          e.brutePhase = 0; e.bruteTimer = BRUTE_CHARGE_COOLDOWN;
        }
        if (e.brutePhase === 1 && toPlayerLen > 0) {
          // Bounded turning: rotate the aim toward the player by at most
          // BRUTE_TURN_RATE * dt this step (shortest angular path).
          let diff = Math.atan2(toPlayer.y, toPlayer.x) - Math.atan2(e.bruteDy, e.bruteDx);
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff <= -Math.PI) diff += Math.PI * 2;
          const applied = Math.max(-BRUTE_TURN_RATE * dt, Math.min(BRUTE_TURN_RATE * dt, diff));
          const angle = Math.atan2(e.bruteDy, e.bruteDx) + applied;
          e.bruteDx = Math.cos(angle); e.bruteDy = Math.sin(angle);
        }
      }
      const inBurst = e.type === 'dart' && e.dartPhase === 2;
      const windingSpit = e.type === 'spitter' && e.spitPhase === 1;
      const windingSkitter = e.type === 'skitter' && e.skitterPhase === 1;
      const lungingSkitter = e.type === 'skitter' && e.skitterPhase === 2;
      const windingBrute = e.type === 'brute' && e.brutePhase === 1;
      const chargingBrute = e.type === 'brute' && e.brutePhase === 2;
      const recoveringBrute = e.type === 'brute' && e.brutePhase === 3;
      // Deep Coat puddles slow like light (pre-move position, like the
      // lantern check below); the Pyre and bursting darts ignore them.
      const inPuddle = this.puddles.some((pud) => dist(e, pud) <= DEEP_COAT_RADIUS + e.radius);
      // Enemies fear light: inside the lantern radius they slow and waver.
      // The slow weakens with wave tier (see lightSlowFactor()). The Pyre
      // does not fear light at all, and a dart's burst punches through
      // light the same way — holding enemies in the bubble cannot stall
      // either, only knockback, damage, or stepping aside can.
      // Recompute per enemy: a contact hit earlier in this loop drains
      // 8 charge (hurtPlayer), shrinking the lantern by ~13.6px, so a
      // radius computed once before the loop kept later enemies slowed
      // and burning Thorn Glow in light that no longer reached them.
      const lightR = this.lanternRadius();
      const inLight = d < lightR;
      // Leeches are only partly light-fearing: attenuate the slow by
      // LEECH_LIGHT_FEAR_MULT instead of taking the full factor.
      const lightSlow = e.type === 'leech'
        ? 1 - (1 - this.lightSlowFactor()) * LEECH_LIGHT_FEAR_MULT
        : this.lightSlowFactor();
      let speed = e.speed
        * ((e.type === 'warden' && e.enraged ? WARDEN_ENRAGE_SPEED_MULT
          : e.type === 'husk' && e.enraged ? HUSK_ENRAGE_SPEED_MULT
          : e.type === 'pyre' && e.enraged ? PYRE_ENRAGE_SPEED_MULT : 1))
        * (e.type === 'dart' ? (e.dartPhase === 1 ? DART_WINDUP_FACTOR : inBurst ? DART_BURST_FACTOR : 1) : 1)
        * (windingSpit ? SPITTER_WINDUP_FACTOR : 1)
        * (windingSkitter ? SKITTER_WINDUP_FACTOR : lungingSkitter ? SKITTER_LUNGE_FACTOR : 1)
        * (recoveringBrute ? 0 : windingBrute ? BRUTE_WINDUP_FACTOR : chargingBrute ? BRUTE_CHARGE_FACTOR : 1)
        * (inLight && e.type !== 'pyre' && !inBurst && !lungingSkitter && !chargingBrute ? lightSlow : 1)
        * (inPuddle && e.type !== 'pyre' && !inBurst ? DEEP_COAT_SLOW_MULT : 1);
      if (e.type === 'skitter' && e.skitterPhase === 0) {
        speed *= 1 + SKITTER_SPEED_PULSE * Math.sin(this.time * SKITTER_WOBBLE_FREQ + e.seed);
      }
      // An enemy exactly on the player has no toward-player vector:
      // toPlayer / d would be (0, 0) and it would freeze on the player,
      // hitting on every invulnerability cycle. Drift east instead
      // (deterministic, as for the dart burst lock and coincident
      // separation); a bursting dart keeps its locked direction.
      let moveX = inBurst ? e.dartDx : (toPlayerLen > 0 ? toPlayer.x / d : 1);
      let moveY = inBurst ? e.dartDy : (toPlayerLen > 0 ? toPlayer.y / d : 0);
      // Spitters keep their firing band: hold position inside the band
      // (the wind-up runs while held), retreat when too close, and
      // approach from beyond SPITTER_RANGE. Uses pre-move `d`, like
      // light-fear and puddle checks.
      if (e.type === 'spitter' && !windingSpit) {
        if (d <= SPITTER_HOLD_RANGE + e.radius) { moveX = -moveX; moveY = -moveY; }
        else if (d <= SPITTER_RANGE + e.radius) speed = 0;
      }
      // A charmed bloom flees instead of approaching.
      if (charmed) { moveX = -moveX; moveY = -moveY; }
      // A thief that just stole runs from the player, faster than chase.
      if (e.type === 'thief' && (e.thiefFleeTimer ?? 0) > 0) {
        moveX = -moveX; moveY = -moveY; speed *= THIEF_FLEE_SPEED_MULT;
      }
      if (windingSkitter || lungingSkitter) {
        // Locked lunge line: the aim locked at wind-up entry, not tracked.
        moveX = e.skitterDx; moveY = e.skitterDy;
      } else if (windingBrute || chargingBrute) {
        // Wind-up aim (bounded turning above) and the locked charge line.
        moveX = e.bruteDx; moveY = e.bruteDy;
      } else if (e.type === 'skitter') {
        // Zigzag: steer by a sine wobble off the straight line to the player
        // (same phase as the speed pulsation above). Rotating the unit move
        // vector preserves speed magnitude, so only the path changes.
        const wobble = SKITTER_WOBBLE * Math.sin(this.time * SKITTER_WOBBLE_FREQ + e.seed);
        const cosW = Math.cos(wobble), sinW = Math.sin(wobble);
        const rx = moveX * cosW - moveY * sinW;
        const ry = moveX * sinW + moveY * cosW;
        moveX = rx; moveY = ry;
      }
      e.x += moveX * speed * dt;
      e.y += moveY * speed * dt;
      this.clampEnemy(e);
      // Contact and Thorn Glow use the post-move position: `d`/`inLight`
      // above are pre-move (they set this step's speed), so checking them
      // here delayed a hit by a full step whenever an enemy crossed into
      // range during the move.
      const dNow = dist(e, p);
      // Thorn Glow is passive, so it respects spawnGrace like contact
      // does: a freshly spawned enemy in the lantern (boss summons land
      // inside it whenever the boss is close) used to take damage — and
      // at 4+ stacks die, or explode as a bloom — before its grace beat
      // expired. Auto-pulses and dash strikes still hit grace enemies;
      // only the automatic burn waits for grace to end.
      // Solar Halo (L-017): the burn (only) extends thornHaloRadius past
      // the lantern; light-fear above still follows lightR alone.
      if (e.spawnGrace <= 0 && dNow < lightR + stats.thornHaloRadius && stats.thornDps > 0) {
        this.damageEnemy(e, stats.thornDps * dt);
        thornBurned.add(e);
      }
      if (!charmed && !e.dead && e.spawnGrace <= 0 && dNow < e.radius + p.radius) {
        // Only a landed hit consumes touchCd: setting it on a hit blocked
        // by invulnerability or a dash delayed the next hit past the
        // shield's expiry (touchCd 0.6 s outlasted the 0.18 s dash).
        if (e.touchCd <= 0 && this.hurtPlayer(e.damage, e.x, e.y, e.type === 'leech' ? LEECH_CONTACT_CHARGE_DRAIN : 0)) {
          e.touchCd = CONTACT_TOUCH_CD;
          if (e.type === 'thief') this.stealEmbers(e);
        }
      }
      // Boss summons run LAST in this enemy's step, after movement,
      // Thorn Glow and contact: a boss Thorn Glow kills this step, or
      // whose contact ends the run, must not summon on its death step.
      // (Summoning before the move let a thorn-killed boss spawn a pair
      // first — dead enemies do not act, including by summoning.)
      // Bosses summon every BOSS_SUMMON_INTERVAL seconds of their own
      // life while the field is not overcrowded: the Warden brings slow
      // shades, the Husk brings fast skitters, and the Pyre brings
      // exploding blooms. A blocked summon keeps its expired timer so it
      // retries next step instead of losing the turn.
      const summon = e.type === 'warden' ? 'shade'
        : e.type === 'husk' ? 'skitter'
        : e.type === 'pyre' ? 'bloom' : null;
      if (summon && !e.dead && this.state === 'playing') {
        // An enraged boss summons on the halved interval; the timer
        // already running keeps its value and the new interval applies
        // from the next reset.
        const summonInterval = e.type === 'warden' && e.enraged
          ? WARDEN_ENRAGE_SUMMON_INTERVAL
          : e.type === 'husk' && e.enraged
            ? HUSK_ENRAGE_SUMMON_INTERVAL
            : e.type === 'pyre' && e.enraged
              ? PYRE_ENRAGE_SUMMON_INTERVAL : BOSS_SUMMON_INTERVAL;
        if (e.summonTimer === undefined) e.summonTimer = summonInterval;
        e.summonTimer -= dt;
        // Fill only the slots actually free among LIVING enemies: the
        // array still holds corpses killed by a pulse/dash strike this
        // step (filtered only after the enemy loop) or by Thorn Glow
        // earlier in this loop, and counting them delayed a summon by a
        // step even when the field had room. Dead are filtered out before
        // the next step, so living + room never exceeds the cap on the
        // field. (Checking `length < MAX_ENEMIES` before a pair also
        // overshot the cap to 31 whenever one slot remained.)
        // A truncated summon still resets the timer; a fully blocked one
        // keeps its expired timer so it retries next step instead.
        let live = 0;
        for (const other of this.enemies) if (!other.dead) live++;
        const room = Math.min(2, MAX_ENEMIES - live);
        if (e.summonTimer <= 0 && room > 0) {
          for (let i = 0; i < room; i++) this.spawnEnemy(summon, e);
          e.summonTimer = summonInterval;
        }
      }
    }
    if (this.state !== 'playing') {
      // The player died during the enemy loop (deaths in the dash/pulse
      // phases return earlier): the step is over. Filter out enemies
      // killed this step so no
      // corpse is rendered, but run neither separation nor ember pickup
      // — separation used to shove living enemies by ~6.6px and an
      // ember at the player's feet scored +10 after the run had ended.
      // Particles freeze too, which matches every later frame: update()
      // returns at the top once the state is no longer 'playing'.
      this.enemies = this.enemies.filter((e) => !e.dead);
      return;
    }
    // Mild separation so enemies do not stack into one blob. Skip dead
    // enemies: they are filtered out below, so a corpse must not shove a
    // living enemy on its way out (the enemy loop above already skips
    // them; this pass used to iterate the live array and push them).
    // Iterate the pre-loop snapshot, not the live array: boss summons
    // pushed during the enemy loop must not be shoved off their summon
    // ring (or shove a neighbour) on their spawn step — separation
    // applies to them from the next step, like movement and grace.
    for (let i = 0; i < stepEnemies.length; i++) {
      for (let j = i + 1; j < stepEnemies.length; j++) {
        const a = stepEnemies[i], b = stepEnemies[j];
        if (a.dead || b.dead) continue;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const min = a.radius + b.radius;
        if (d < min) {
          const push = ((min - d) / 2) * 0.6;
          // Axis from a to b: a moves against it and b along it, so the
          // pair splits apart. (The axis was previously defined b -> a
          // while a/b were still pushed against/along it, so overlapping
          // enemies were pulled together instead of separated.)
          // Coincident enemies (d === 0, e.g. both clamped into the same
          // arena corner by knockback) have no separation direction: fall
          // back to a deterministic horizontal split — the earlier enemy
          // west, the later east — instead of skipping the pair forever.
          const ux = d > 0 ? (b.x - a.x) / d : 1;
          const uy = d > 0 ? (b.y - a.y) / d : 0;
          a.x -= ux * push; a.y -= uy * push;
          b.x += ux * push; b.y += uy * push;
        }
      }
    }
    for (const e of this.enemies) this.clampEnemy(e);
    // Post-separation Thorn Glow: separation (and the clamp above) is the
    // last movement of the step, after the enemy loop's Thorn Glow check,
    // so an enemy pushed into the lantern by separation must burn this
    // step, not next — the same final-position rule as contact below.
    // Only enemies not already burned this step are re-checked, so the
    // burn stays once per step (stats.thornDps * dt) for enemies that
    // were already in the light; grace and the pre-loop snapshot keep
    // fresh spawns and summons out, like the loop's check.
    if (stats.thornDps > 0) {
      // Fresh radius, like the enemy loop: a hit in that loop may have
      // drained charge, so the pre-loop radius would burn enemies the
      // shrunken lantern no longer reaches.
      const lightR = this.lanternRadius();
      for (const e of stepEnemies) {
        if (this.state !== 'playing') break;
        if (e.dead || e.spawnGrace > 0 || thornBurned.has(e)) continue;
        // Solar Halo (L-017): same burn-reach extension as the loop above.
        if (dist(e, p) < lightR + stats.thornHaloRadius) this.damageEnemy(e, stats.thornDps * dt);
      }
    }
    // Ember Trail (L-059): burn enemies standing on a dash-dropped
    // segment, once per enemy per segment (the segment's `hit` set), at
    // their post-separation positions like Thorn Glow above. A fresh
    // segment is marked spent without aging or hitting for one step, so
    // its drop step deals only the dash strike. Lethal bloom explosions
    // break the pass and the contact pass below then stops the step.
    if (this.trail.length > 0) {
      for (const seg of this.trail) {
        if (seg.fresh) { seg.fresh = false; continue; }
        seg.life -= dt;
      }
      let hit = 0;
      for (const seg of this.trail) {
        if (seg.fresh || seg.life <= 0) continue;
        for (const e of [...this.enemies]) {
          if (this.state !== 'playing') break;
          if (e.dead || seg.hit.has(e)) continue;
          if (dist(e, seg) <= DASH_TRAIL_RADIUS + e.radius) {
            seg.hit.add(e);
            hit++;
            this.damageEnemy(e, DASH_TRAIL_DAMAGE);
          }
        }
        if (this.state !== 'playing') break;
      }
      this.trail = this.trail.filter((seg) => seg.life > 0);
      if (hit > 0) this.emit('trail', { hit });
    }
    // Deep Coat (L-014): puddles age after the enemy loop, so a puddle
    // dropped this step first slows enemies on the next step.
    if (this.puddles.length > 0) {
      for (const pud of this.puddles) pud.life -= dt;
      this.puddles = this.puddles.filter((pud) => pud.life > 0);
    }
    // Nova Heart (L-017): burning rings age after the enemy loop and
    // burn enemies inside their radius at their post-separation
    // positions, like Thorn Glow. A ring spawned by this step's pulse
    // burns in this same post-loop pass (only novaDps * dt). Lethal
    // bloom explosions break the pass; the death-step
    // guard after the contact pass still ends the step.
    if (this.rings.length > 0) {
      for (const ring of this.rings) ring.life -= dt;
      this.rings = this.rings.filter((ring) => ring.life > 0);
      const novaDps = this.derivedStats().novaRingDps;
      if (novaDps > 0) {
        for (const ring of this.rings) {
          for (const e of [...this.enemies]) {
            if (this.state !== 'playing') break;
            if (e.dead) continue;
            if (dist(e, ring) <= ring.radius + e.radius) this.damageEnemy(e, novaDps * dt);
          }
          if (this.state !== 'playing') break;
        }
      }
    }
    // Post-separation contact: separation (and the clamp above) is the
    // last movement of the step, after the enemy loop's contact check, so
    // an enemy pushed into touch range by separation must hit this step,
    // not next — the same final-position rule iteration 17 applied to
    // movement. Re-checking is safe: hurtPlayer() is discrete and guarded
    // by invulnerability, and a landed hit sets touchCd, so an enemy
    // already hit this step cannot hit twice. The pre-loop snapshot
    // keeps boss summons (and their spawnGrace) from acting on their
    // spawn step, like separation itself.
    for (const e of stepEnemies) {
      if (this.state !== 'playing') break;
      if (e.dead || e.spawnGrace > 0 || e.touchCd > 0 || (e.charmTimer ?? 0) > 0) continue;
      if (dist(e, p) < e.radius + p.radius && this.hurtPlayer(e.damage, e.x, e.y, e.type === 'leech' ? LEECH_CONTACT_CHARGE_DRAIN : 0)) {
        e.touchCd = CONTACT_TOUCH_CD;
        if (e.type === 'thief') this.stealEmbers(e);
      }
    }
    if (this.state !== 'playing') {
      // A post-separation contact ended the run: the step is over, as
      // after the enemy loop — no spawn or ember pickup after death.
      this.enemies = this.enemies.filter((e) => !e.dead);
      return;
    }
    this.enemies = this.enemies.filter((e) => !e.dead);

    // Spitter projectiles travel after the enemy loop, at their final
    // positions like contact above. A hit ends the step through the
    // same guard as post-separation contact (no spawn/ember after
    // death); shots leaving the arena or expiring are dropped.
    if (this.projectiles.length > 0) {
      for (const proj of this.projectiles) {
        proj.life -= dt;
        proj.x += proj.vx * dt;
        proj.y += proj.vy * dt;
        if (dist(proj, p) < proj.radius + p.radius) {
          proj.life = 0;
          this.hurtPlayer(proj.damage, proj.x, proj.y);
        }
      }
      this.projectiles = this.projectiles.filter((proj) =>
        proj.life > 0 && proj.x >= proj.radius && proj.x <= ARENA_W - proj.radius
        && proj.y >= proj.radius && proj.y <= ARENA_H - proj.radius);
      // A projectile hit can trigger Ember Reprisal, which may kill
      // enemies after the dead-filter above ran — filter again so a
      // dead enemy is never observable at a step's end (as javelins do).
      this.enemies = this.enemies.filter((e) => !e.dead);
      if (this.state !== 'playing') return;
    }

    // Ember Javelins travel after the enemy loop, at their final
    // positions like spitter shots. A javelin hits the first living
    // enemy it touches, then is spent; shots leaving the arena or
    // expiring are dropped. A lethal bloom blast ends the step through
    // the same guard as the projectile pass above (no spawn after death).
    if (this.javelins.length > 0) {
      for (const jav of this.javelins) {
        jav.life -= dt;
        jav.x += jav.vx * dt;
        jav.y += jav.vy * dt;
        for (const e of this.enemies) {
          if (e.dead) continue;
          if (dist(jav, e) < jav.radius + e.radius) {
            jav.life = 0;
            this.damageEnemy(e, jav.damage, jav.vx, jav.vy, jav.knockback);
            break;
          }
        }
      }
      this.javelins = this.javelins.filter((jav) =>
        jav.life > 0 && jav.x >= jav.radius && jav.x <= ARENA_W - jav.radius
        && jav.y >= jav.radius && jav.y <= ARENA_H - jav.radius);
      // A javelin can kill after the dead-filter above ran, so filter
      // again: a dead enemy must never be observable at a step's end.
      this.enemies = this.enemies.filter((e) => !e.dead);
      if (this.state !== 'playing') return;
    }

    // Spawning, after the enemy loop and separation: a queued enemy first
    // acts on the next step, keeping its full spawnGrace and spawn
    // position and no separation shove — the same rule boss summons got
    // in iteration 25. The death-step guard above returns before this,
    // so no spawn is consumed on the step the player dies.
    if (this.spawnQueue.length > 0) {
      this.spawnTimer -= dt;
      // Respect MAX_ENEMIES like boss summons do: at the cap the queued
      // spawn waits and the timer stays expired, so it lands on the first
      // step with room instead of flooding the field past the cap (a
      // non-killing player on wave 20 otherwise accumulates all 52
      // queued spawns). The timer resets only on an actual spawn.
      if (this.spawnTimer <= 0 && this.enemies.length < MAX_ENEMIES) {
        this.spawnEnemy(this.spawnQueue.shift());
        this.spawnTimer = Math.max(0.35, 1.1 - this.wave * 0.06);
      }
    }

    // Embers.
    for (const ember of this.embers) {
      if (dist(ember, p) < stats.magnetRadius) {
        ember.x += (p.x - ember.x) * Math.min(1, 8 * dt);
        ember.y += (p.y - ember.y) * Math.min(1, 8 * dt);
      }
      if (dist(ember, p) < p.radius + ember.radius) {
        ember.taken = true;
        p.charge = Math.min(LANTERN_MAX, p.charge + ember.value);
        this.score += Math.floor(10 * this.metaBonuses.scoreMult);
        this.burst(ember.x, ember.y, 4, '#ffcf6b', 70);
        this.emit('ember', { x: ember.x, y: ember.y });
      }
    }
    this.embers = this.embers.filter((e) => !e.taken);

    // Relics (L-018): one-time pickups on touching, like embers but with
    // no charge/score — the relic itself is the reward, and it persists
    // for the rest of the run (reset() re-places it next run).
    for (const relic of this.relics) {
      if (dist(relic, p) < p.radius + relic.radius) {
        relic.taken = true;
        this.ownedRelics.add(relic.id);
        this.burst(relic.x, relic.y, 12, '#ffcf6b', 90);
        this.emit('relic', { id: relic.id, x: relic.x, y: relic.y });
      }
    }
    this.relics = this.relics.filter((r) => !r.taken);

    for (const part of this.particles) {
      part.life -= dt;
      part.x += part.vx * dt;
      part.y += part.vy * dt;
      part.vx *= 0.92; part.vy *= 0.92;
    }
    this.particles = this.particles.filter((part) => part.life > 0);

    // State is still 'playing' here: the death-step guard above returns
    // before separation/embers, and nothing below it calls hurtPlayer().
    if (this.spawnQueue.length === 0 && this.enemies.length === 0 && this.pendingExplosions.length === 0) {
      this.state = 'boon';
      // One draft per cleared wave, so the cleared wave number is the
      // 1-based draft number (every EPIC_EVERY-th draft guarantees Epic).
      this.offeredBoons = rollBoons(this.rng, 3, this.unlockedBoons, this.wave);
      this.emit('waveclear', { wave: this.wave });
    }
  }
}
