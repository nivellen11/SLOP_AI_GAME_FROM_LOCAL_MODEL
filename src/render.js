import { ACOLYTE_AURA_RADIUS, ARENA_DECOR_TORCH_MASK_RADIUS, ARENA_W, ARENA_H, BLOOM_FUSE_TIME, BLOOM_BLAST_PLAYER_RADIUS, BLOOM_BLAST_ENEMY_RADIUS, BOSS_ENRAGE_WARNING_BAND, BOSS_SUMMON_RADIUS, BOSS_SUMMON_WARNING, BRAZIER_BOWL_RADIUS, BRAZIER_COAL_RADIUS, BRAZIER_DUST_MOTE_COUNT, BRAZIER_FLAME_HEIGHT, BRAZIER_GUIDE_FRACTION, BRAZIER_FLAME_INNER_HEIGHT, BRAZIER_GLOW_RADIUS, BRAZIER_LIGHT_RADIUS, BRAZIER_LIGHT_STRENGTH, BRAZIER_RADIUS, BRAZIER_SPARK_COUNT, BRAZIER_SPARK_HEIGHT, BRAZIER_SPARK_SIZE, BRAZIER_WARMTH_ALPHA, DARKNESS_ALPHA, DASH_TIME, DART_BURST_FACTOR, DART_BURST_TIME, DEEP_COAT_RADIUS, DUST_MOTE_COUNT, DUST_MOTE_MAX_ALPHA, DUST_MOTE_MAX_RADIUS, EMBER_LIGHT_RADIUS, EMBER_LIGHT_STRENGTH, ELITE_RING_OFFSET, ELITE_AFFIXES, ENEMY_SKITTER_LEG_LENGTH, SKITTER_LUNGE_FACTOR, SKITTER_LUNGE_TIME, SPITTER_RANGE, BRUTE_CHARGE_FACTOR, BRUTE_CHARGE_TIME, HUSK_ENRAGE_FRACTION, PYRE_ENRAGE_FRACTION, WARDEN_ENRAGE_FRACTION, ENEMY_TYPES, ENEMY_WISP_LENGTH, HURT_BLINK_RATE, LANTERN_DRAW_RADIUS, LANTERN_MAX, LIGHT_HOLE_CORE_FRACTION, LIGHT_HOLE_EDGE_FRACTION, LIGHT_HOLE_EDGE_STRENGTH, LIGHT_HOLE_MID_FRACTION, LIGHT_HOLE_MID_STRENGTH, MAX_RENDER_DPR, NOVA_RING_WIDTH, PARTICLE_MIN_SIZE_FRACTION, PARTICLE_TRAIL_TIME, PLAYER_BOB_AMPLITUDE, PLAYER_BOB_PHASE_PER_PX, PLAYER_RADIUS, PULSE_DEBRIS_COUNT, PULSE_DEBRIS_SIZE, PULSE_FLASH_DURATION, FLARE_FLASH_DURATION, FLARE_RANGE, SPARK_FLASH_DURATION, LASH_FLASH_DURATION, REPRISAL_FLASH_DURATION, LANCE_FLASH_DURATION, LANCE_RANGE, SUNFALL_FLASH_DURATION, TETHER_FLASH_DURATION, SUNSHOT_FLASH_DURATION, RING_FLASH_DURATION, CROSS_FLASH_DURATION, CROSS_RANGE, BACKDRAFT_FLASH_DURATION, BACKDRAFT_RANGE, FLANK_FLASH_DURATION, FLANK_RANGE, ARC_FLASH_DURATION, ARC_RANGE, X_FLASH_DURATION, X_RANGE, ENVELOP_FLASH_DURATION, BREAKER_FLASH_DURATION, FARFALL_FLASH_DURATION, SCOUR_FLASH_DURATION, TAIL_FLASH_DURATION, TAIL_RANGE, WAKE_FLASH_DURATION, WAKE_RANGE, PINCER_FLASH_DURATION, PINCER_RANGE, DIAMOND_FLASH_DURATION, SQUARE_FLASH_DURATION, HEX_FLASH_DURATION, OCTAGON_FLASH_DURATION, SHELL_FLASH_DURATION, SHELL_INNER, STAR_FLASH_DURATION, STAR_RANGE, RHOMBUS_FLASH_DURATION, RHOMBUS_INNER, CRESCENT_FLASH_DURATION, CRESCENT_INNER, CRESCENT_HALF_ANGLE, ECLIPSE_FLASH_DURATION, ECLIPSE_INNER, ECLIPSE_HALF_ANGLE, DIAGONAL_FLASH_DURATION, DIAGONAL_INNER, DIAGONAL_HALF_ANGLE, BROADSIDE_FLASH_DURATION, BROADSIDE_INNER, BROADSIDE_HALF_ANGLE, FRAME_FLASH_DURATION, FRAME_INNER, HEXRING_FLASH_DURATION, HEXRING_INNER, OCTRING_FLASH_DURATION, OCTRING_INNER, DECAGON_FLASH_DURATION, DECAGON_INNER, DODECAGON_FLASH_DURATION, DODECAGON_INNER, TETRADECAGON_FLASH_DURATION, TETRADECAGON_INNER, HEXADECAOGON_FLASH_DURATION, HEXADECAOGON_INNER, REDUCED_FX_FLASH_ALPHA } from './game/constants.js';
import { BRAZIERS } from './game/game.js';

// Every attack-flash field set by the simulation and decayed in update().
// Q26: draw() re-stamps the danger layer after the flash block only when
// one of these is active, so a quiet frame draws each cue exactly once.
const FLASH_FIELDS = ['pulseFlash', 'flareFlash', 'sparkFlash', 'lashFlash', 'reprisalFlash', 'lanceFlash', 'sunfallFlash', 'tetherFlash', 'sunshotFlash', 'ringFlash', 'crossFlash', 'backdraftFlash', 'flankFlash', 'arcFlash', 'xFlash', 'envelopFlash', 'breakerFlash', 'farfallFlash', 'scourFlash', 'tailFlash', 'wakeFlash', 'pincerFlash', 'diamondFlash', 'squareFlash', 'hexFlash', 'octagonFlash', 'shellFlash', 'starFlash', 'rhombusFlash', 'crescentFlash', 'eclipseFlash', 'diagonalFlash', 'broadsideFlash', 'frameFlash', 'hexringFlash', 'octringFlash', 'decagonFlash', 'dodecagonFlash', 'tetradecagonFlash', 'hexadecagonFlash'];
const hasActiveFlash = (game) => FLASH_FIELDS.some((f) => game[f] > 0);

// Deterministic per-tile pseudo-random in [0, 1): the floor is baked once
// from these hashes, so it is varied but stable between loads (no
// Math.random in the prerender).
const tileHash = (x, y, salt = 0) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(salt, 974634211)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// Mix a '#rrggbb' colour toward `target` ('#ffffff' to lighten, '#000000'
// to darken) by `amount` in [0, 1], for enemy body shading. Deterministic:
// the same ENEMY_COLORS entry always shades the same way.
function shadeHex(hex, target, amount) {
  const mix = (a, b) => Math.round(a + (b - a) * amount);
  const r = mix(parseInt(hex.slice(1, 3), 16), parseInt(target.slice(1, 3), 16));
  const g = mix(parseInt(hex.slice(3, 5), 16), parseInt(target.slice(3, 5), 16));
  const b = mix(parseInt(hex.slice(5, 7), 16), parseInt(target.slice(5, 7), 16));
  return `rgb(${r},${g},${b})`;
}

const ENEMY_COLORS = {
  shade: '#232a4a', skitter: '#7a3d1e', brute: '#4a2350', bloom: '#6d2a5a', dart: '#d97b2e', leech: '#2a7a6b', spitter: '#8a6d3b', thief: '#6b4a8a', splitter: '#4a7a9a', splitling: '#6a9ab8', acolyte: '#9a7ad9', warden: '#1a1a2e', husk: '#7a5a12', pyre: '#c1442e',
};

// Ming hero sprite strips (docs/MING_ART_HANDOFF.md stage 1): each PNG is
// 512x128 with four 128x128 frames. Loaded once; the procedural body in
// drawPlayer stays the fallback while an image is loading, on error, and
// wherever `Image` does not exist (headless tests).
const HERO_SPRITES = {
  idle: 'hero_idle.png',
  walk: 'hero_walk_down.png',
  dash: 'hero_dash_right.png',
  pulse: 'hero_light_pulse.png',
};

// Ming sprite maps (docs/MING_ART_HANDOFF.md stages 1-2): every PNG is a
// 512x128 strip of four 128x128 frames. Loaded once per map; null when
// `Image` does not exist (headless tests) or construction fails.
const ENEMY_SPRITES = {
  shade: 'shade_drift.png',
  bloom: 'bloom_pulse.png',
  warden: 'warden_idle.png',
};
const PROP_SPRITES = {
  brazier: 'brazier_flame.png',
  ember: 'ember_twinkle.png',
};

// Ming arena background (stage 3): a single 640x400 scene, not a strip.
// Loaded once; the baked procedural floor in buildFloor stays the fallback
// while it loads, on error, and wherever `Image` does not exist.
function loadArenaSprite() {
  if (typeof Image === 'undefined') return null;
  try {
    const img = new Image();
    img.src = new URL('../assets/ming/arena_8x5.png', import.meta.url).href;
    return img;
  } catch {
    return null;
  }
}

// Decorative torch flame cores in the arena PNG, measured from the file and
// scaled from its 640x400 canvas to arena coordinates (x1.5). They sit
// ~26px from the real BRAZIERS (110px from the edges), so drawing the PNG
// unmasked would show two pairs of fires; maskArenaTorches covers each one.
const ARENA_DECOR_TORCHES = [
  { x: 131, y: 94 }, { x: 827, y: 94 },
  { x: 132, y: 495 }, { x: 828, y: 494 },
];

function loadMingSprites(map) {
  if (typeof Image === 'undefined') return null;
  const sheets = {};
  for (const [key, file] of Object.entries(map)) {
    try {
      const img = new Image();
      img.src = new URL(`../assets/ming/${file}`, import.meta.url).href;
      sheets[key] = img;
    } catch {
      return null;
    }
  }
  return sheets;
}

// Uniform letterbox fit of the ARENA_W x ARENA_H world into a canvas of
// the given (device-pixel) size: the largest uniform scale that fits both
// axes, centred with offsets on the slack axis. All world drawing happens
// in arena coordinates under this transform, so the world never distorts
// when the window is not exactly 8:5 (roadmap L-007). Input uses the same
// fit, in CSS pixels, to map pointer positions back to arena coordinates.
export function computeViewport(width, height) {
  const w = Number.isFinite(width) && width > 0 ? width : ARENA_W;
  const h = Number.isFinite(height) && height > 0 ? height : ARENA_H;
  const scale = Math.min(w / ARENA_W, h / ARENA_H);
  return { width: w, height: h, scale, offsetX: (w - ARENA_W * scale) / 2, offsetY: (h - ARENA_H * scale) / 2 };
}

// Draws the world (floor, braziers, pickups, entities, particles) and then a
// darkness overlay with light "holes" punched in it, so the lantern radius is
// the central visual. No DOM here; main.js owns the HUD.
import { drawChamber, drawExpedition } from './descent-view.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dark = document.createElement('canvas');
    this.dark.width = ARENA_W;
    this.dark.height = ARENA_H;
    this.dctx = this.dark.getContext('2d');
    // Bake the courtyard floor once: varied stone tiles, cracks, moss,
    // runes, scorch marks and a vignette, instead of stroking a uniform
    // grid every frame. draw() then costs a single drawImage.
    this.floor = document.createElement('canvas');
    this.floor.width = ARENA_W;
    this.floor.height = ARENA_H;
    this.buildFloor(this.floor.getContext('2d'));
    this.time = 0;
    // Q26: reduced-FX flag set by main.js from the persisted setting;
    // caps the post-darkness flash block at REDUCED_FX_FLASH_ALPHA.
    this.reducedFx = false;
    // Full-window viewport (roadmap L-007): identity until main.js calls
    // resize() with the canvas's CSS size and devicePixelRatio. The
    // darkness/floor offscreen canvases stay at arena size regardless.
    this.viewport = computeViewport(ARENA_W, ARENA_H);
    // Render-only walk-bob state: the previous draw's player position and
    // the bob phase advanced from the distance travelled between draws.
    // The simulation has no "moving" flag, and lastDx/lastDy persist
    // while idle, so movement is read from position change here instead.
    this._bobPhase = 0;
    this._prevPlayer = null;
    this.heroSprites = loadMingSprites(HERO_SPRITES);
    this.enemySprites = loadMingSprites(ENEMY_SPRITES);
    this.propSprites = loadMingSprites(PROP_SPRITES);
    this.arenaSprite = loadArenaSprite();
  }

  // Resize the backing store to the canvas's CSS size at `dpr` and
  // recompute the letterbox viewport. Called by main.js on load, on
  // window resize and on fullscreenchange; a non-positive CSS size
  // (headless stubs) falls back to the arena size so draws still work.
  resize(cssWidth, cssHeight, dpr = 1) {
    const w = Number.isFinite(cssWidth) && cssWidth > 0 ? cssWidth : ARENA_W;
    const h = Number.isFinite(cssHeight) && cssHeight > 0 ? cssHeight : ARENA_H;
    // Cap at MAX_RENDER_DPR: a 3x+ display would only multiply the
    // darkness-overlay fill cost for no visible gain.
    const ratio = Math.min(Number.isFinite(dpr) && dpr > 0 ? dpr : 1, MAX_RENDER_DPR);
    this.viewport = computeViewport(Math.round(w * ratio), Math.round(h * ratio));
    this.canvas.width = this.viewport.width;
    this.canvas.height = this.viewport.height;
  }

  draw(game, shake = 0, dt = 1 / 60) {
    const ctx = this.ctx;
    // Advance the animation clock by the real frame time, not a fixed
    // 1/60 per draw: on a 120 Hz display every draw() is ~1/120 s, so a
    // fixed step made flicker, telegraph pulses and the invulnerability
    // blink run twice as fast (and half as fast at 30 Hz). main.js passes
    // its capped frame dt; the 1/60 default keeps headless draws at the
    // simulation step.
    // Q27: freeze the clock while paused — the simulation is frozen, so
    // idle frames, telegraph pulses and flame flicker must resume from
    // the pause point instead of jumping by the paused wall time.
    if (game.state !== 'paused') this.time += Number.isFinite(dt) && dt >= 0 ? dt : 1 / 60;
    // Letterbox the world into the (possibly larger) backing store at a
    // uniform scale; the slack bars are painted in the page background
    // colour so a non-8:5 window shows bars, not a stretched arena.
    // Everything below draws in arena coordinates under this transform.
    ctx.save();
    ctx.fillStyle = '#0b0f1e';
    ctx.fillRect(0, 0, this.viewport.width, this.viewport.height);
    ctx.translate(this.viewport.offsetX, this.viewport.offsetY);
    ctx.scale(this.viewport.scale, this.viewport.scale);
    if (game.floor && !game.inCombat) {
      drawExpedition(ctx, game, this);
      ctx.restore();
      return;
    }
    ctx.save();
    if (shake > 0) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }
    if (game.inCombat) drawChamber(ctx);
    else this.drawFloor(ctx);
    this.drawBraziers(ctx, game);
    // Deep Coat puddles: faint gold pools on the ground under enemies,
    // fading as life runs out (drawn before the darkness, like the floor).
    for (const pud of game.puddles ?? []) {
      const fade = pud.maxLife > 0 ? Math.max(0, Math.min(1, pud.life / pud.maxLife)) : 0;
      ctx.beginPath();
      ctx.arc(pud.x, pud.y, DEEP_COAT_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 207, 107, ${0.18 * fade})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 207, 107, ${0.5 * fade})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Nova Heart burning rings: a fading gold annulus at the ring's
    // radius, drawn before the darkness like the puddles.
    for (const ring of game.rings ?? []) {
      const fade = ring.maxLife > 0 ? Math.max(0, Math.min(1, ring.life / ring.maxLife)) : 0;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 140, 60, ${0.7 * fade})`;
      ctx.lineWidth = NOVA_RING_WIDTH * fade + 1;
      ctx.stroke();
    }
    // Solar Halo (L-017): faint gold ring marking the Thorn Glow burn
    // reach beyond the lantern hole, drawn before the darkness.
    const haloRadius = game.derivedStats ? game.derivedStats().thornHaloRadius : 0;
    if (haloRadius > 0) {
      ctx.beginPath();
      ctx.arc(game.player.x, game.player.y, game.lanternRadius() + haloRadius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 207, 107, 0.45)';
      if (ctx.setLineDash) ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.stroke();
      if (ctx.setLineDash) ctx.setLineDash([]);
    }
    for (const r of game.relics ?? []) this.drawRelic(ctx, r);
    for (const e of game.embers) this.drawEmber(ctx, e);
    for (const e of game.enemies) this.drawEnemy(ctx, e, game);
    for (const entry of game.pendingExplosions ?? []) this.drawPendingExplosion(ctx, entry);
    for (const proj of game.projectiles ?? []) this.drawProjectile(ctx, proj);
    for (const jav of game.javelins ?? []) this.drawJavelin(ctx, jav);
    this.drawPlayer(ctx, game);
    for (const p of game.particles) this.drawParticle(ctx, p);
    // Draw the darkness inside the shake transform, before restore: the
    // light holes are punched at the world's (shaken) positions, so drawing
    // the overlay after restore left the lantern hole fixed while the
    // player and enemies jittered around it on a hurt/explode hit.
    this.drawDarkness(game);
    // Warmth and dust ride on top of the overlay (the destination-out
    // holes can only erase darkness, not tint it), still inside the shake
    // transform. Both are pure functions of the animation clock, so they
    // freeze and resume with it like the flame flicker.
    this.drawBrazierWarmth(ctx);
    this.drawBrazierGuide(ctx, game);
    this.drawDustMotes(ctx, game);
    // Only while playing: pulseFlash decays only in Game.update(), which
    // never runs in boon/paused/gameover/menu, so a pulse that clears the
    // last enemy would otherwise leave a frozen ring drawn behind the
    // boon overlay until the next wave. On resume the flash decays and
    // draws normally again.
    // Q26: the whole flash block below (pulse through hexadecagon) is one
    // feedback layer. Reduced FX caps it at one globalAlpha so many
    // overlapping flashes cannot saturate into an opaque gold tangle;
    // drawPulseDebris restores this same cap, not 1, at its end.
    ctx.globalAlpha = this.reducedFx ? REDUCED_FX_FLASH_ALPHA : 1;
    if (game.state === 'playing' && game.pulseFlash > 0) {
      // Draw the flash AFTER the darkness (still inside the shake
      // transform): the flash is the player's only visual of how far a
      // pulse reached, and at low charge the lantern hole (90px at 0
      // charge) is smaller than the pulse radius (130px+), so drawing it
      // before the overlay left the outer ring under 88%-opaque darkness
      // and nearly invisible. Use the real pulse radius (Bright Pulse
      // stacks grow it), not the base PULSE_RADIUS, so it must not
      // understate stacked range either.
      ctx.beginPath();
      ctx.arc(game.player.x, game.player.y, game.derivedStats().pulseRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 207, 107, ${game.pulseFlash * 3})`;
      ctx.lineWidth = 3;
      ctx.stroke();
      this.drawPulseDebris(ctx, game);
    }
    // Flare cone: same playing-only / after-darkness rules, a wedge along
    // the aim recorded by doFlare() at the derived half-angle.
    if (game.state === 'playing' && game.flareFlash > 0) {
      const halfAngle = game.derivedStats().flareHalfAngle;
      const a0 = Math.atan2(game.flareDy, game.flareDx) - halfAngle;
      ctx.beginPath();
      ctx.moveTo(game.player.x, game.player.y);
      ctx.arc(game.player.x, game.player.y, FLARE_RANGE, a0, a0 + halfAngle * 2);
      ctx.closePath();
      ctx.strokeStyle = `rgba(255, 207, 107, ${game.flareFlash / FLARE_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Chain Spark: same playing-only / after-darkness rules, a polyline
    // through the waypoints recorded by doSpark() (player first).
    if (game.state === 'playing' && game.sparkFlash > 0 && game.sparkTrail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(game.sparkTrail[0].x, game.sparkTrail[0].y);
      for (const pt of game.sparkTrail.slice(1)) ctx.lineTo(pt.x, pt.y);
      ctx.strokeStyle = `rgba(150, 220, 255, ${game.sparkFlash / SPARK_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Solar Lash: same playing-only / after-darkness rules, a ring at
    // each target position recorded by doLash().
    if (game.state === 'playing' && game.lashFlash > 0) {
      for (const pt of game.lashFlashPoints) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 16, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 180, 90, ${game.lashFlash / LASH_FLASH_DURATION})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    // Ember Reprisal: same playing-only / after-darkness rules, a ring
    // at the derived reprisalRadius around the player.
    if (game.state === 'playing' && game.reprisalFlash > 0) {
      ctx.beginPath();
      ctx.arc(game.player.x, game.player.y, game.derivedStats().reprisalRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 207, 107, ${game.reprisalFlash / REPRISAL_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Radiant Lance beam: same playing-only / after-darkness rules as the
    // pulse ring (lanceFlash decays only in Game.update()), drawn along
    // lastDx/lastDy at the real LANCE_RANGE so it reads as the corridor
    // the simulation hit.
    if (game.state === 'playing' && game.lanceFlash > 0) {
      const len = Math.hypot(game.player.lastDx, game.player.lastDy) || 1;
      const ux = game.player.lastDx / len, uy = game.player.lastDy / len;
      ctx.beginPath();
      ctx.moveTo(game.player.x, game.player.y);
      ctx.lineTo(game.player.x + ux * LANCE_RANGE, game.player.y + uy * LANCE_RANGE);
      ctx.strokeStyle = `rgba(255, 230, 150, ${game.lanceFlash / LANCE_FLASH_DURATION})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    // Sunfall splash: same playing-only / after-darkness rules as the
    // lance beam (sunfallFlash decays only in Game.update()), drawn as a
    // ring at the derived sunfallRadius (Sunshower widens it) around the
    // blast centre recorded by doSunfall().
    if (game.state === 'playing' && game.sunfallFlash > 0) {
      ctx.beginPath();
      ctx.arc(game.sunfallX, game.sunfallY, game.derivedStats().sunfallRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 207, 107, ${game.sunfallFlash / SUNFALL_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Lantern Tether: same playing-only / after-darkness rules, drawn as
    // a ring at the real TETHER_RANGE around the player.
    if (game.state === 'playing' && game.tetherFlash > 0) {
      ctx.beginPath();
      ctx.arc(game.player.x, game.player.y, game.derivedStats().tetherRange, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(150, 220, 255, ${game.tetherFlash / TETHER_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Sunshot tracer: same playing-only / after-darkness rules, a line
    // from the player to the target recorded by doSunshot().
    if (game.state === 'playing' && game.sunshotFlash > 0) {
      ctx.beginPath();
      ctx.moveTo(game.player.x, game.player.y);
      ctx.lineTo(game.sunshotX, game.sunshotY);
      ctx.strokeStyle = `rgba(255, 180, 90, ${game.sunshotFlash / SUNSHOT_FLASH_DURATION})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Radiant Ring: same playing-only / after-darkness rules, an
    // annulus outline at the derived ringRange (Sunring widens it).
    if (game.state === 'playing' && game.ringFlash > 0) {
      ctx.beginPath();
      ctx.arc(game.player.x, game.player.y, game.derivedStats().ringRange, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.ringFlash / RING_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Cross: same playing-only / after-darkness rules, both arms
    // along the axis recorded by doEmberCross().
    if (game.state === 'playing' && game.crossFlash > 0) {
      const ux = game.crossDx, uy = game.crossDy;
      ctx.beginPath();
      ctx.moveTo(game.player.x - ux * CROSS_RANGE, game.player.y - uy * CROSS_RANGE);
      ctx.lineTo(game.player.x + ux * CROSS_RANGE, game.player.y + uy * CROSS_RANGE);
      ctx.moveTo(game.player.x - uy * CROSS_RANGE, game.player.y + ux * CROSS_RANGE);
      ctx.lineTo(game.player.x + uy * CROSS_RANGE, game.player.y - ux * CROSS_RANGE);
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.crossFlash / CROSS_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Backdraft: same playing-only / after-darkness rules, a wedge along
    // the rear axis recorded by doBackdraft().
    if (game.state === 'playing' && game.backdraftFlash > 0) {
      const halfAngle = game.derivedStats().backdraftHalfAngle;
      const a0 = Math.atan2(game.backdraftDy, game.backdraftDx) - halfAngle;
      ctx.beginPath();
      ctx.moveTo(game.player.x, game.player.y);
      ctx.arc(game.player.x, game.player.y, BACKDRAFT_RANGE, a0, a0 + halfAngle * 2);
      ctx.closePath();
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.backdraftFlash / BACKDRAFT_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Flank: same playing-only / after-darkness rules, two wedges
    // along both perpendiculars of the movement axis recorded by
    // doEmberFlank().
    if (game.state === 'playing' && game.flankFlash > 0) {
      const halfAngle = game.derivedStats().flankHalfAngle;
      const px = -game.flankDy, py = game.flankDx;
      ctx.beginPath();
      for (const [sx, sy] of [[px, py], [-px, -py]]) {
        const a0 = Math.atan2(sy, sx) - halfAngle;
        ctx.moveTo(game.player.x, game.player.y);
        ctx.arc(game.player.x, game.player.y, FLANK_RANGE, a0, a0 + halfAngle * 2);
        ctx.closePath();
      }
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.flankFlash / FLANK_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Arc: same playing-only / after-darkness rules, a forward
    // sector along the facing axis recorded by doEmberArc().
    if (game.state === 'playing' && game.arcFlash > 0) {
      const halfAngle = game.derivedStats().arcHalfAngle;
      const a0 = Math.atan2(game.arcDy, game.arcDx) - halfAngle;
      ctx.beginPath();
      ctx.moveTo(game.player.x, game.player.y);
      ctx.arc(game.player.x, game.player.y, ARC_RANGE, a0, a0 + halfAngle * 2);
      ctx.closePath();
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.arcFlash / ARC_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember X: same playing-only / after-darkness rules, both diagonal
    // arms at 45 degrees to the movement axis recorded by doEmberX().
    if (game.state === 'playing' && game.xFlash > 0) {
      const ux = game.xDx, uy = game.xDy;
      const d1x = (ux - uy) / Math.SQRT2, d1y = (uy + ux) / Math.SQRT2;
      const d2x = (ux + uy) / Math.SQRT2, d2y = (uy - ux) / Math.SQRT2;
      ctx.beginPath();
      ctx.moveTo(game.player.x - d1x * X_RANGE, game.player.y - d1y * X_RANGE);
      ctx.lineTo(game.player.x + d1x * X_RANGE, game.player.y + d1y * X_RANGE);
      ctx.moveTo(game.player.x - d2x * X_RANGE, game.player.y - d2y * X_RANGE);
      ctx.lineTo(game.player.x + d2x * X_RANGE, game.player.y + d2y * X_RANGE);
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.xFlash / X_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Envelop: same playing-only / after-darkness rules, the outer
    // edge of the band recorded by doEmberEnvelop().
    if (game.state === 'playing' && game.envelopFlash > 0) {
      ctx.beginPath();
      ctx.arc(game.player.x, game.player.y, game.derivedStats().envelopRange, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.envelopFlash / ENVELOP_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Lantern Breaker: same playing-only / after-darkness rules, a ring
    // at the struck enemy recorded by doLanternBreaker().
    if (game.state === 'playing' && game.breakerFlash > 0) {
      ctx.beginPath();
      ctx.arc(game.breakerX, game.breakerY, 26, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 180, 90, ${game.breakerFlash / BREAKER_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Farfall: same playing-only / after-darkness rules as the
    // Sunfall splash, a ring at the derived farfallRadius (Sunfarfall
    // widens it) around the blast centre recorded by doFarfall().
    if (game.state === 'playing' && game.farfallFlash > 0) {
      ctx.beginPath();
      ctx.arc(game.farfallX, game.farfallY, game.derivedStats().farfallRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 207, 107, ${game.farfallFlash / FARFALL_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Scour: same playing-only / after-darkness rules, a ring at
    // the derived scourRange (Sunscour widens it) around the player,
    // whose wounded enemies it scours.
    if (game.state === 'playing' && game.scourFlash > 0) {
      ctx.beginPath();
      ctx.arc(game.player.x, game.player.y, game.derivedStats().scourRange, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 207, 107, ${game.scourFlash / SCOUR_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Tail: same playing-only / after-darkness rules, a line from
    // the player along the rear axis (-lastDx/-lastDy) at TAIL_RANGE,
    // the corridor the simulation hit.
    if (game.state === 'playing' && game.tailFlash > 0) {
      const len = Math.hypot(game.player.lastDx, game.player.lastDy) || 1;
      const ux = -game.player.lastDx / len, uy = -game.player.lastDy / len;
      ctx.beginPath();
      ctx.moveTo(game.player.x, game.player.y);
      ctx.lineTo(game.player.x + ux * TAIL_RANGE, game.player.y + uy * TAIL_RANGE);
      ctx.strokeStyle = `rgba(255, 230, 150, ${game.tailFlash / TAIL_FLASH_DURATION})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    // Ember Wake: same playing-only / after-darkness rules, a wedge along
    // the rear axis recorded by doWake(), opening at its half-angle.
    if (game.state === 'playing' && game.wakeFlash > 0) {
      const halfAngle = game.derivedStats().wakeHalfAngle;
      const a0 = Math.atan2(game.wakeDy, game.wakeDx) - halfAngle;
      ctx.beginPath();
      ctx.moveTo(game.player.x, game.player.y);
      ctx.arc(game.player.x, game.player.y, WAKE_RANGE, a0, a0 + halfAngle * 2);
      ctx.closePath();
      ctx.strokeStyle = `rgba(255, 230, 150, ${game.wakeFlash / WAKE_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Pincer: same playing-only / after-darkness rules, two wedges
    // along the forward axis recorded by doPincer() and its rear axis,
    // opening at the derived half-angle.
    if (game.state === 'playing' && game.pincerFlash > 0) {
      const halfAngle = game.derivedStats().pincerHalfAngle;
      for (const axis of [[game.pincerDx, game.pincerDy], [-game.pincerDx, -game.pincerDy]]) {
        const a0 = Math.atan2(axis[1], axis[0]) - halfAngle;
        ctx.beginPath();
        ctx.moveTo(game.player.x, game.player.y);
        ctx.arc(game.player.x, game.player.y, PINCER_RANGE, a0, a0 + halfAngle * 2);
        ctx.closePath();
        ctx.strokeStyle = `rgba(255, 230, 150, ${game.pincerFlash / PINCER_FLASH_DURATION})`;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
    // Ember Diamond: same playing-only / after-darkness rules, a rotated
    // square (Manhattan band) at the derived range around the player.
    if (game.state === 'playing' && game.diamondFlash > 0) {
      const r = game.derivedStats().diamondRange;
      ctx.beginPath();
      ctx.moveTo(game.player.x, game.player.y - r);
      ctx.lineTo(game.player.x + r, game.player.y);
      ctx.lineTo(game.player.x, game.player.y + r);
      ctx.lineTo(game.player.x - r, game.player.y);
      ctx.closePath();
      ctx.strokeStyle = `rgba(255, 230, 150, ${game.diamondFlash / DIAMOND_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Square: same playing-only / after-darkness rules, an
    // axis-aligned square at the derived range around the player.
    if (game.state === 'playing' && game.squareFlash > 0) {
      const r = game.derivedStats().squareRange;
      ctx.beginPath();
      ctx.rect(game.player.x - r, game.player.y - r, r * 2, r * 2);
      ctx.strokeStyle = `rgba(255, 230, 150, ${game.squareFlash / SQUARE_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Hex: same playing-only / after-darkness rules, a hexagon at
    // the derived range around the player — the square with its diagonal
    // corners cut off, vertices on the cardinal and anti-diagonal axes.
    if (game.state === 'playing' && game.hexFlash > 0) {
      const r = game.derivedStats().hexRange, px = game.player.x, py = game.player.y;
      ctx.beginPath();
      ctx.moveTo(px + r, py);
      ctx.lineTo(px + r, py - r);
      ctx.lineTo(px, py - r);
      ctx.lineTo(px - r, py);
      ctx.lineTo(px - r, py + r);
      ctx.lineTo(px, py + r);
      ctx.closePath();
      ctx.strokeStyle = `rgba(255, 230, 150, ${game.hexFlash / HEX_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Octagon: same playing-only / after-darkness rules, an
    // octagon at the derived range around the player — the hexagon with
    // its remaining anti-diagonal corners cut off, vertices on the
    // cardinal axes.
    if (game.state === 'playing' && game.octagonFlash > 0) {
      const r = game.derivedStats().octagonRange, px = game.player.x, py = game.player.y, q = r * Math.SQRT1_2;
      ctx.beginPath();
      ctx.moveTo(px + r, py);
      ctx.lineTo(px + q, py + q);
      ctx.lineTo(px, py + r);
      ctx.lineTo(px - q, py + q);
      ctx.lineTo(px - r, py);
      ctx.lineTo(px - q, py - q);
      ctx.lineTo(px, py - r);
      ctx.lineTo(px + q, py - q);
      ctx.closePath();
      ctx.strokeStyle = `rgba(255, 230, 150, ${game.octagonFlash / OCTAGON_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Shell: same playing-only / after-darkness rules, a thin
    // annulus between SHELL_INNER and the derived outer range.
    if (game.state === 'playing' && game.shellFlash > 0) {
      const outer = game.derivedStats().shellOuter, px = game.player.x, py = game.player.y;
      ctx.beginPath();
      ctx.arc(px, py, SHELL_INNER, 0, Math.PI * 2);
      ctx.arc(px, py, outer, 0, Math.PI * 2, true);
      ctx.strokeStyle = `rgba(255, 230, 150, ${game.shellFlash / SHELL_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Star: same playing-only / after-darkness rules, three axes
    // 60 degrees apart from the movement axis recorded by doStar().
    if (game.state === 'playing' && game.starFlash > 0) {
      const base = Math.atan2(game.starDy, game.starDx), px = game.player.x, py = game.player.y;
      ctx.beginPath();
      for (const off of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
        const a = base + off;
        ctx.moveTo(px - Math.cos(a) * STAR_RANGE, py - Math.sin(a) * STAR_RANGE);
        ctx.lineTo(px + Math.cos(a) * STAR_RANGE, py + Math.sin(a) * STAR_RANGE);
      }
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.starFlash / STAR_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Rhombus: same playing-only / after-darkness rules, two
    // Manhattan diamond outlines at the inner and derived outer ranges.
    if (game.state === 'playing' && game.rhombusFlash > 0) {
      const outer = game.derivedStats().rhombusOuter, px = game.player.x, py = game.player.y;
      ctx.beginPath();
      for (const r of [RHOMBUS_INNER, outer]) {
        ctx.moveTo(px + r, py);
        ctx.lineTo(px, py + r);
        ctx.lineTo(px - r, py);
        ctx.lineTo(px, py - r);
        ctx.closePath();
      }
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.rhombusFlash / RHOMBUS_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Crescent: same playing-only / after-darkness rules, two
    // forward sector outlines at the inner and derived outer ranges
    // along the facing axis recorded by doEmberCrescent().
    if (game.state === 'playing' && game.crescentFlash > 0) {
      const outer = game.derivedStats().crescentOuter;
      const a0 = Math.atan2(game.crescentDy, game.crescentDx) - CRESCENT_HALF_ANGLE;
      ctx.beginPath();
      for (const r of [CRESCENT_INNER, outer]) {
        ctx.moveTo(game.player.x, game.player.y);
        ctx.arc(game.player.x, game.player.y, r, a0, a0 + CRESCENT_HALF_ANGLE * 2);
        ctx.closePath();
      }
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.crescentFlash / CRESCENT_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Eclipse: same playing-only / after-darkness rules, two rear
    // sector outlines at the inner and derived outer ranges along the
    // rear axis recorded by doEmberEclipse().
    if (game.state === 'playing' && game.eclipseFlash > 0) {
      const outer = game.derivedStats().eclipseOuter;
      const a0 = Math.atan2(game.eclipseDy, game.eclipseDx) - ECLIPSE_HALF_ANGLE;
      ctx.beginPath();
      for (const r of [ECLIPSE_INNER, outer]) {
        ctx.moveTo(game.player.x, game.player.y);
        ctx.arc(game.player.x, game.player.y, r, a0, a0 + ECLIPSE_HALF_ANGLE * 2);
        ctx.closePath();
      }
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.eclipseFlash / ECLIPSE_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Diagonal: same playing-only / after-darkness rules, four
    // diagonal sector outlines at the inner and derived outer ranges,
    // on the two axes 45 degrees either side of the movement axis
    // recorded by doEmberDiagonal().
    if (game.state === 'playing' && game.diagonalFlash > 0) {
      const outer = game.derivedStats().diagonalOuter;
      const len = Math.hypot(game.diagonalDx, game.diagonalDy) || 1;
      const ux = game.diagonalDx / len, uy = game.diagonalDy / len;
      const axes = [
        Math.atan2((uy + ux) / Math.SQRT2, (ux - uy) / Math.SQRT2),
        Math.atan2((uy - ux) / Math.SQRT2, (ux + uy) / Math.SQRT2),
      ];
      ctx.beginPath();
      for (const base of axes) {
        for (const centre of [base, base + Math.PI]) {
          for (const r of [DIAGONAL_INNER, outer]) {
            ctx.moveTo(game.player.x, game.player.y);
            ctx.arc(game.player.x, game.player.y, r, centre - DIAGONAL_HALF_ANGLE, centre + DIAGONAL_HALF_ANGLE);
            ctx.closePath();
          }
        }
      }
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.diagonalFlash / DIAGONAL_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Broadside: same playing-only / after-darkness rules, two
    // perpendicular sector outlines at the inner and derived outer
    // ranges, on the perpendicular axis of the movement axis recorded
    // by doEmberBroadside().
    if (game.state === 'playing' && game.broadsideFlash > 0) {
      const outer = game.derivedStats().broadsideOuter;
      const len = Math.hypot(game.broadsideDx, game.broadsideDy) || 1;
      const ux = game.broadsideDx / len, uy = game.broadsideDy / len;
      const base = Math.atan2(ux, -uy);
      ctx.beginPath();
      for (const centre of [base, base + Math.PI]) {
        for (const r of [BROADSIDE_INNER, outer]) {
          ctx.moveTo(game.player.x, game.player.y);
          ctx.arc(game.player.x, game.player.y, r, centre - BROADSIDE_HALF_ANGLE, centre + BROADSIDE_HALF_ANGLE);
          ctx.closePath();
        }
      }
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.broadsideFlash / BROADSIDE_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Frame: same playing-only / after-darkness rules, two square
    // outlines at the inner and derived outer Chebyshev ranges.
    if (game.state === 'playing' && game.frameFlash > 0) {
      const outer = game.derivedStats().frameOuter, px = game.player.x, py = game.player.y;
      ctx.beginPath();
      for (const r of [FRAME_INNER, outer]) {
        ctx.rect(px - r, py - r, r * 2, r * 2);
      }
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.frameFlash / FRAME_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Hexring: same playing-only / after-darkness rules, hexagon
    // outlines at the inner and derived outer hex ranges.
    if (game.state === 'playing' && game.hexringFlash > 0) {
      const outer = game.derivedStats().hexringOuter, px = game.player.x, py = game.player.y;
      ctx.beginPath();
      for (const r of [HEXRING_INNER, outer]) {
        ctx.moveTo(px + r, py);
        ctx.lineTo(px + r, py - r);
        ctx.lineTo(px, py - r);
        ctx.lineTo(px - r, py);
        ctx.lineTo(px - r, py + r);
        ctx.lineTo(px, py + r);
        ctx.closePath();
      }
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.hexringFlash / HEXRING_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Octring: same playing-only / after-darkness rules, octagon
    // outlines at the inner and derived outer octring ranges.
    if (game.state === 'playing' && game.octringFlash > 0) {
      const outer = game.derivedStats().octringOuter, px = game.player.x, py = game.player.y;
      ctx.beginPath();
      for (const r of [OCTRING_INNER, outer]) {
        ctx.moveTo(px + r, py);
        ctx.lineTo(px + r / 2, py + r / 2);
        ctx.lineTo(px, py + r);
        ctx.lineTo(px - r / 2, py + r / 2);
        ctx.lineTo(px - r, py);
        ctx.lineTo(px - r / 2, py - r / 2);
        ctx.lineTo(px, py - r);
        ctx.lineTo(px + r / 2, py - r / 2);
        ctx.closePath();
      }
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.octringFlash / OCTRING_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Decagon: same playing-only / after-darkness rules, decagon
    // outlines at the inner and derived outer decagon ranges.
    if (game.state === 'playing' && game.decagonFlash > 0) {
      const outer = game.derivedStats().decagonOuter, px = game.player.x, py = game.player.y;
      ctx.beginPath();
      for (const r of [DECAGON_INNER, outer]) {
        for (let k = 0; k < 10; k++) {
          const a = Math.PI / 10 + k * Math.PI / 5;
          const vx = px + r * Math.cos(a), vy = py + r * Math.sin(a);
          if (k === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
      }
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.decagonFlash / DECAGON_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Dodecagon: same playing-only / after-darkness rules, dodecagon
    // outlines at the inner and derived outer dodecagon ranges.
    if (game.state === 'playing' && game.dodecagonFlash > 0) {
      const outer = game.derivedStats().dodecagonOuter, px = game.player.x, py = game.player.y;
      ctx.beginPath();
      for (const r of [DODECAGON_INNER, outer]) {
        for (let k = 0; k < 12; k++) {
          const a = Math.PI / 12 + k * Math.PI / 6;
          const vx = px + r * Math.cos(a), vy = py + r * Math.sin(a);
          if (k === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
      }
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.dodecagonFlash / DODECAGON_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Tetradecagon: same playing-only / after-darkness rules, tetradecagon
    // outlines at the inner and derived outer tetradecagon ranges.
    if (game.state === 'playing' && game.tetradecagonFlash > 0) {
      const outer = game.derivedStats().tetradecagonOuter, px = game.player.x, py = game.player.y;
      ctx.beginPath();
      for (const r of [TETRADECAGON_INNER, outer]) {
        for (let k = 0; k < 14; k++) {
          const a = Math.PI / 14 + k * Math.PI / 7;
          const vx = px + r * Math.cos(a), vy = py + r * Math.sin(a);
          if (k === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
      }
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.tetradecagonFlash / TETRADECAGON_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Ember Hexadecagon: same playing-only / after-darkness rules, hexadecagon
    // outlines at the inner and derived outer hexadecagon ranges.
    if (game.state === 'playing' && game.hexadecagonFlash > 0) {
      const outer = game.derivedStats().hexadecagonOuter, px = game.player.x, py = game.player.y;
      ctx.beginPath();
      for (const r of [HEXADECAOGON_INNER, outer]) {
        for (let k = 0; k < 16; k++) {
          const a = Math.PI / 16 + k * Math.PI / 8;
          const vx = px + r * Math.cos(a), vy = py + r * Math.sin(a);
          if (k === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
      }
      ctx.strokeStyle = `rgba(255, 220, 140, ${game.hexadecagonFlash / HEXADECAOGON_FLASH_DURATION})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Q26 danger layer: flashes above are feedback, not danger. When any
    // flash is active, re-stamp the cues the player must not lose under
    // them — enemy telegraphs/eyes/blast rings, pending explosions,
    // projectiles and javelins, and the player (body + lantern) — on top
    // of the flashes, still inside the shake transform. Bodies, HP bars
    // and particles keep their first (pre-darkness) draw.
    if (game.state === 'playing' && hasActiveFlash(game)) {
      for (const e of game.enemies) this.drawEnemy(ctx, e, game, true);
      for (const entry of game.pendingExplosions ?? []) this.drawPendingExplosion(ctx, entry);
      for (const proj of game.projectiles ?? []) this.drawProjectile(ctx, proj);
      for (const jav of game.javelins ?? []) this.drawJavelin(ctx, jav);
      this.drawPlayer(ctx, game);
    }
    ctx.restore();
    ctx.restore();
  }

  // Prerendered once in the constructor: 40px stone tiles with per-tile
  // shade variation and bevel, plus sparse deterministic details (cracks,
  // moss, faint runes, pebbles, stains), a central medallion, scorched
  // ground under each brazier, a raised wall border, and a vignette.
  // All detail alphas stay low so the lantern light still reads first.
  buildFloor(c) {
    const TILE = 40;
    for (let ty = 0; ty < ARENA_H / TILE; ty++) {
      for (let tx = 0; tx < ARENA_W / TILE; tx++) {
        const x = tx * TILE, y = ty * TILE;
        const v = tileHash(tx, ty);
        let r = 18 + 12 * v, g = 25 + 14 * v, b = 46 + 20 * v;
        if (tileHash(tx, ty, 1) < 0.08) { r += 8; g += 6; b -= 6; } // warm stone
        c.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
        c.fillRect(x, y, TILE, TILE);
        // Bevel: light top/left, dark bottom/right, for slab depth.
        c.fillStyle = 'rgba(180, 200, 255, 0.06)';
        c.fillRect(x, y, TILE, 1); c.fillRect(x, y, 1, TILE);
        c.fillStyle = 'rgba(0, 0, 0, 0.28)';
        c.fillRect(x, y + TILE - 1, TILE, 1); c.fillRect(x + TILE - 1, y, 1, TILE);
        if (tileHash(tx, ty, 2) < 0.14) { // crack: short dark polyline
          c.beginPath();
          let px = x + 6 + tileHash(tx, ty, 3) * (TILE - 12);
          let py = y + 6 + tileHash(tx, ty, 4) * (TILE - 12);
          c.moveTo(px, py);
          for (let s = 0; s < 3; s++) {
            px += (tileHash(tx, ty, 5 + s) - 0.5) * 16;
            py += (tileHash(tx, ty, 8 + s) - 0.5) * 16;
            c.lineTo(px, py);
          }
          c.strokeStyle = 'rgba(5, 8, 18, 0.55)'; c.lineWidth = 1; c.stroke();
        }
        if (tileHash(tx, ty, 11) < 0.10) { // moss blotches
          c.fillStyle = 'rgba(96, 150, 120, 0.16)';
          for (let s = 0; s < 3; s++) {
            c.beginPath();
            c.arc(x + 8 + tileHash(tx, ty, 12 + s) * (TILE - 16),
              y + 8 + tileHash(tx, ty, 15 + s) * (TILE - 16), 5 + tileHash(tx, ty, 18 + s) * 5, 0, Math.PI * 2);
            c.fill();
          }
        }
        if (tileHash(tx, ty, 23) < 0.07) { // faint rune ring
          const cx = x + TILE / 2, cy = y + TILE / 2;
          c.beginPath(); c.arc(cx, cy, 10 + tileHash(tx, ty, 24) * 3, 0, Math.PI * 2);
          c.strokeStyle = 'rgba(255, 207, 107, 0.12)'; c.lineWidth = 1; c.stroke();
          c.beginPath(); c.moveTo(cx, cy - 10); c.lineTo(cx, cy + 10); c.stroke();
        }
        if (tileHash(tx, ty, 25) < 0.08) { // damp stain
          const cx = x + TILE / 2, cy = y + TILE / 2, r = 14 + tileHash(tx, ty, 26) * 8;
          const g = c.createRadialGradient(cx, cy, 0, cx, cy, r);
          g.addColorStop(0, 'rgba(0, 0, 0, 0.18)'); g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
        }
        const pebbles = Math.floor(tileHash(tx, ty, 27) * 3); // 0-2 pebbles
        for (let s = 0; s < pebbles; s++) {
          c.beginPath();
          c.arc(x + 6 + tileHash(tx, ty, 28 + s) * (TILE - 12),
            y + 6 + tileHash(tx, ty, 31 + s) * (TILE - 12), 1.5 + tileHash(tx, ty, 34 + s) * 1.5, 0, Math.PI * 2);
          c.fillStyle = s % 2 ? 'rgba(200, 210, 240, 0.10)' : 'rgba(0, 0, 0, 0.25)';
          c.fill();
        }
      }
    }
    // Central medallion where the keeper spawns.
    const cx = ARENA_W / 2, cy = ARENA_H / 2;
    c.beginPath(); c.arc(cx, cy, 54, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255, 207, 107, 0.13)'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(cx, cy, 40, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(140, 160, 220, 0.14)'; c.lineWidth = 1; c.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40);
      c.lineTo(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54);
      c.stroke();
    }
    // Scorched ground and ash specks under each brazier.
    for (const b of BRAZIERS) {
      const g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, 58);
      g.addColorStop(0, 'rgba(6, 6, 12, 0.35)'); g.addColorStop(1, 'rgba(6, 6, 12, 0)');
      c.fillStyle = g; c.beginPath(); c.arc(b.x, b.y, 58, 0, Math.PI * 2); c.fill();
      for (let s = 0; s < 8; s++) {
        const a = tileHash(b.x, b.y, s) * Math.PI * 2;
        const d = 12 + tileHash(b.x, b.y, 10 + s) * 36;
        c.beginPath();
        c.arc(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, 1.5 + tileHash(b.x, b.y, 20 + s) * 1.5, 0, Math.PI * 2);
        c.fillStyle = 'rgba(220, 220, 230, 0.10)'; c.fill();
      }
    }
    // Raised wall border with corner blocks.
    c.fillStyle = '#0a0f20';
    c.lineWidth = 7; c.strokeRect(3.5, 3.5, ARENA_W - 7, ARENA_H - 7);
    c.strokeStyle = '#4a5a8c'; c.lineWidth = 2;
    c.strokeRect(8, 8, ARENA_W - 16, ARENA_H - 16);
    for (const [bx, by] of [[8, 8], [ARENA_W - 20, 8], [8, ARENA_H - 20], [ARENA_W - 20, ARENA_H - 20]]) {
      c.fillStyle = '#2a3558'; c.fillRect(bx, by, 12, 12);
      c.fillStyle = 'rgba(180, 200, 255, 0.12)'; c.fillRect(bx, by, 12, 1);
    }
    // Vignette: darken the corners so the light holes carry the focus.
    const vg = c.createRadialGradient(cx, cy, ARENA_W * 0.32, cx, cy, ARENA_W * 0.62);
    vg.addColorStop(0, 'rgba(2, 3, 10, 0)'); vg.addColorStop(1, 'rgba(2, 3, 10, 0.42)');
    c.fillStyle = vg; c.fillRect(0, 0, ARENA_W, ARENA_H);
  }

  drawFloor(ctx) {
    const arena = this.arenaSprite;
    if (arena && arena.complete && arena.naturalWidth) {
      // Ming arena as the lowest layer, stretched uniformly to the arena
      // (its 640x400 scene is the same 8:5 fit). The baked procedural
      // floor is hidden underneath and stays the fallback. Decorative
      // torches are masked before drawBraziers draws the real ones.
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(arena, 0, 0, ARENA_W, ARENA_H);
      ctx.restore();
      this.maskArenaTorches(ctx);
      return;
    }
    ctx.drawImage(this.floor, 0, 0);
  }

  // Cover each decorative torch baked into the arena PNG with a dark
  // radial patch opaque at the flame core and fading to nothing at the
  // mask radius, so the surrounding stone tiles stay visible. The real
  // braziers draw afterwards, on top of the patch.
  maskArenaTorches(ctx) {
    for (const t of ARENA_DECOR_TORCHES) {
      const mask = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, ARENA_DECOR_TORCH_MASK_RADIUS);
      mask.addColorStop(0, 'rgba(17, 20, 46, 1)');
      mask.addColorStop(0.6, 'rgba(17, 20, 46, 1)');
      mask.addColorStop(1, 'rgba(17, 20, 46, 0)');
      ctx.beginPath();
      ctx.arc(t.x, t.y, ARENA_DECOR_TORCH_MASK_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = mask;
      ctx.fill();
    }
  }

  drawBraziers(ctx, game, fires = BRAZIERS) {
    for (const b of fires) {
      // Per-brazier phase so the four flames do not flicker in lockstep.
      const phase = (b.x + b.y * 2) * 0.021;
      // Two harmonics: the slow sway reads as heat shimmer, the fast one
      // as flame flicker. Both are functions of the real animation clock.
      const flicker = 1 + 0.12 * Math.sin(this.time * 9 + phase)
        + 0.05 * Math.sin(this.time * 17.3 + phase * 1.7);
      // Ember glow pool on the ground around the bowl.
      const pool = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, BRAZIER_GLOW_RADIUS * flicker);
      pool.addColorStop(0, 'rgba(255, 179, 71, 0.28)');
      pool.addColorStop(0.55, 'rgba(255, 140, 46, 0.12)');
      pool.addColorStop(1, 'rgba(255, 120, 40, 0)');
      ctx.beginPath();
      ctx.arc(b.x, b.y, BRAZIER_GLOW_RADIUS * flicker, 0, Math.PI * 2);
      ctx.fillStyle = pool;
      ctx.fill();
      // Ground shadow, offset so the bowl reads as raised above the floor.
      ctx.beginPath();
      ctx.ellipse(b.x + 3, b.y + 5, BRAZIER_BOWL_RADIUS + 1, 9, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fill();
      // Stone bowl: outer body, lit top rim, dark coal bed.
      ctx.beginPath();
      ctx.arc(b.x, b.y, BRAZIER_BOWL_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = '#2e3352';
      ctx.fill();
      ctx.strokeStyle = '#5a6a9e';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(b.x, b.y, BRAZIER_BOWL_RADIUS, Math.PI * 1.05, Math.PI * 1.85);
      ctx.strokeStyle = 'rgba(180, 200, 255, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Tripod legs drawn over the rim (not under it, where the bowl
      // body would cover them entirely): feet at south and the two
      // upper sides, straddling the bowl edge.
      for (const a of [Math.PI / 2, -Math.PI / 6, -5 * Math.PI / 6]) {
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(a) * (BRAZIER_BOWL_RADIUS - 2),
          b.y + Math.sin(a) * (BRAZIER_BOWL_RADIUS - 2), 5, 0, Math.PI * 2);
        ctx.fillStyle = '#46527a';
        ctx.fill();
        ctx.strokeStyle = '#1c2038';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(b.x, b.y, BRAZIER_COAL_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = '#14101e';
      ctx.fill();
      // Glowing coals in the bed, brightening with the flicker.
      const coalAlpha = 0.75 + 0.25 * flicker;
      for (const [ox, oy, coalColor] of [[-4, 2, '#ff7a2e'], [4, 1, '#ffb347'], [0, -4, '#ff9a3d']]) {
        ctx.beginPath();
        ctx.arc(b.x + ox, b.y + oy, 3, 0, Math.PI * 2);
        ctx.globalAlpha = coalAlpha;
        ctx.fillStyle = coalColor;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Flame: the Ming brazier strip (stage 2) anchored by its base at
      // the coal bed, sized by the same flicker as the procedural flames;
      // two procedural tongues as the fallback. Bowl, coals, sparks and
      // the refuel ring below are unchanged either way.
      const flameFrame = (Math.floor(this.time * 4) + Math.floor(phase * 10)) % 4;
      const flameSize = 40 * flicker;
      if (!this.drawMingSprite(ctx, this.propSprites?.brazier, flameFrame,
        b.x - flameSize / 2, b.y - 2 - flameSize, flameSize, flameSize)) {
        // Two flame tongues: a tall outer flame and a smaller, brighter
        // inner one swaying on a different phase, so the fire reads as
        // layered rather than a single pulsing disc.
        this.drawFlameTongue(ctx, b.x, b.y - 2,
          BRAZIER_FLAME_HEIGHT * flicker, 10,
          2.5 * Math.sin(this.time * 6.3 + phase),
          ['#ff8c2e', '#ffb347', 'rgba(255, 120, 40, 0)']);
        const innerFlicker = 1 + 0.1 * Math.sin(this.time * 11 + phase * 2);
        this.drawFlameTongue(ctx, b.x, b.y - 2,
          BRAZIER_FLAME_INNER_HEIGHT * innerFlicker, 6,
          1.8 * Math.sin(this.time * 7.9 + phase + 1.3),
          ['#fff3b0', '#ffd76a', 'rgba(255, 179, 71, 0)']);
      }
      // Ember sparks rising off the flame, fading as they climb: a short
      // upward streak with a head dot, not a static speck. Their positions
      // are a pure function of the animation clock (no RNG), so a paused
      // frame freezes them instead of popping.
      for (let i = 0; i < BRAZIER_SPARK_COUNT; i++) {
        const progress = (this.time * 0.55 + i * 0.21 + phase * 0.11) % 1;
        const x = b.x + (i - 2) * 3 + Math.sin(this.time * 5 + phase + i * 2) * 2;
        const y = b.y - 2 - progress * BRAZIER_SPARK_HEIGHT;
        ctx.globalAlpha = (1 - progress) * 0.9;
        ctx.strokeStyle = '#ffcf6b';
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y + 3);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, BRAZIER_SPARK_SIZE, 0, Math.PI * 2);
        ctx.fillStyle = '#ffcf6b';
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Refuel-radius telegraph: game.js refuels only within
      // BRAZIER_RADIUS + PLAYER_RADIUS (strict <), but the flame above
      // and the 125px darkness glow say nothing about that boundary —
      // standing in the glow but outside it refuelled nothing. The ring
      // at the real boundary makes the zone readable, like the bloom
      // blast ring; its edge is safe, matching the strict <.
      ctx.beginPath();
      ctx.arc(b.x, b.y, BRAZIER_RADIUS + PLAYER_RADIUS, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 207, 107, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // One flame tongue: a teardrop from (x, y) rising `height` with a
  // horizontal sway at the tip, filled with a warm radial gradient.
  drawFlameTongue(ctx, x, y, height, width, sway, stops) {
    ctx.beginPath();
    ctx.moveTo(x - width * 0.55, y);
    ctx.quadraticCurveTo(x - width * 0.75, y - height * 0.55, x + sway, y - height);
    ctx.quadraticCurveTo(x + width * 0.75, y - height * 0.55, x + width * 0.55, y);
    ctx.closePath();
    const grad = ctx.createRadialGradient(x, y - height * 0.25, 0, x, y - height * 0.25, height);
    grad.addColorStop(0, stops[0]);
    grad.addColorStop(0.55, stops[1]);
    grad.addColorStop(1, stops[2]);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  // One Ming strip frame at dest (dx, dy, dw, dh), pixelated and inside
  // save/restore so no smoothing/transform leaks. Returns false (draw
  // nothing) when the sheet is missing or not loaded yet, so callers fall
  // back to their procedural layer.
  drawMingSprite(ctx, sheet, frame, dx, dy, dw, dh, flip = false) {
    if (!sheet || !sheet.complete || !sheet.naturalWidth) return false;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (flip) {
      ctx.translate(dx + dw, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(sheet, frame * 128, 0, 128, 128, -dw, 0, dw, dh);
    } else {
      ctx.drawImage(sheet, frame * 128, 0, 128, 128, dx, dy, dw, dh);
    }
    ctx.restore();
    return true;
  }

  drawEmber(ctx, e) {
    // Twinkle strip (stage 2), phase from position so embers do not pulse
    // in lockstep; procedural glowing dot as the fallback.
    const frame = (Math.floor(this.time * 4) + Math.floor((e.x + e.y) / 13)) % 4;
    if (this.drawMingSprite(ctx, this.propSprites?.ember, frame, e.x - 10, e.y - 10, 20, 20)) return;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#ffcf6b';
    ctx.shadowColor = '#ffb347';
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Relics (L-018): a glowing diamond (Sunstone, gold) or bell shape
  // (Warding Bell, silver-blue) with a soft halo, before the darkness so
  // it reads as a findable object in the dark corners.
  drawRelic(ctx, r) {
    const sunstone = r.id === 'sunstone';
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius + 6, 0, Math.PI * 2);
    ctx.fillStyle = sunstone ? 'rgba(255, 207, 107, 0.18)' : 'rgba(160, 200, 255, 0.16)';
    ctx.fill();
    ctx.beginPath();
    if (sunstone) {
      ctx.moveTo(r.x, r.y - r.radius); ctx.lineTo(r.x + r.radius, r.y);
      ctx.lineTo(r.x, r.y + r.radius); ctx.lineTo(r.x - r.radius, r.y);
    } else {
      // Straight segments only: a quadratic curve here would pollute the
      // pinned brazier flame-curve count in the render tests.
      ctx.moveTo(r.x - r.radius, r.y + r.radius);
      ctx.lineTo(r.x - r.radius, r.y - r.radius * 0.4);
      ctx.lineTo(r.x, r.y - r.radius * 1.4);
      ctx.lineTo(r.x + r.radius, r.y - r.radius * 0.4);
      ctx.lineTo(r.x + r.radius, r.y + r.radius);
      ctx.closePath();
    }
    ctx.fillStyle = sunstone ? '#ffcf6b' : '#bcd6ff';
    ctx.shadowColor = sunstone ? '#ffb347' : '#7fb0ff';
    ctx.shadowBlur = 14;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Q24: a killed bloom's fuse. Pulsing ring at the exact player
  // blast radius (strict <, so the edge is safe) plus a shrinking
  // core showing the fuse draining, and a faint enemy-radius ring
  // so chain reach reads before any damage lands.
  drawPendingExplosion(ctx, entry) {
    const frac = Math.max(0, Math.min(1, entry.timer / BLOOM_FUSE_TIME));
    const pulse = 0.65 + 0.35 * Math.sin(this.time * 18);
    ctx.beginPath();
    ctx.arc(entry.x, entry.y, BLOOM_BLAST_ENEMY_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 138, 194, ${0.3 * pulse})`;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(entry.x, entry.y, BLOOM_BLAST_PLAYER_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 138, 194, ${0.9 * pulse})`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(entry.x, entry.y, 10 + frac * (BLOOM_BLAST_PLAYER_RADIUS - 10), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 138, 194, ${0.25 * pulse})`;
    ctx.fill();
  }
  // telegraphsOnly (Q26 danger re-stamp): draw only the telegraph rings,
  // aim lines, eyes, elite/boss markers and bloom blast ring — no shadow,
  // body, sprite, details or HP bar — so the cues can be re-stamped over
  // attack flashes without duplicating the body.
  drawEnemy(ctx, e, game, telegraphsOnly = false) {
    const inLight = Math.hypot(e.x - game.player.x, e.y - game.player.y) < game.lanternRadius();
    // Face the locked burst direction while bursting (the dart travels
    // along dartDx/dartDy, not toward the player, once the wind-up locks
    // it); in every other phase the dart chases the player, so face that.
    const bursting = e.type === 'dart' && e.dartPhase === 2
      && typeof e.dartDx === 'number' && typeof e.dartDy === 'number';
    const faceDx = bursting ? e.dartDx : game.player.x - e.x;
    const faceDy = bursting ? e.dartDy : game.player.y - e.y;
    // An enemy exactly on the player has no facing vector: `hypot || 1`
    // used to leave both eye offsets at zero, collapsing the eyes onto
    // the body centre. Fall back to facing east — the deterministic
    // fallback the simulation uses for coincident enemies — so the eyes
    // stay a distinct side-by-side pair. (Also covers a bursting dart
    // with a zero locked direction.)
    const faceLenRaw = Math.hypot(faceDx, faceDy);
    const faceLen = faceLenRaw > 0 ? faceLenRaw : 1;
    const unitFaceX = faceLenRaw > 0 ? faceDx / faceLen : 1;
    const unitFaceY = faceLenRaw > 0 ? faceDy / faceLen : 0;
    const perpUnitX = -unitFaceY;
    const perpUnitY = unitFaceX;
    let spriteDrawn = false;
    if (!telegraphsOnly) {
    // Ground shadow under the body, so enemies sit on the floor instead
    // of floating flat on it.
    ctx.beginPath();
    ctx.ellipse(e.x + 2, e.y + e.radius * 0.45, e.radius * 0.9, e.radius * 0.35, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fill();
    // Ming sprite (stage 2) replaces the shaded body + per-type details
    // for shade/bloom/warden only; telegraphs, eyes, charm/elite rings
    // and the HP bar below stay, and species without a strip (dart, ...)
    // keep the procedural body. Centred on the enemy, sized from the
    // existing radius (transparent margins), flipped when facing west.
    const spriteFrame = (Math.floor(this.time * 3) + Math.floor((e.x + e.y) / 37)) % 4;
    spriteDrawn = this.drawMingSprite(ctx, this.enemySprites?.[e.type], spriteFrame,
      e.x - e.radius * 2, e.y - e.radius * 2, e.radius * 4, e.radius * 4, unitFaceX < 0);
    if (!spriteDrawn) {
    ctx.beginPath();
    if (e.type === 'dart') {
      // Diamond pointing the way the dart is actually travelling, so its
      // burst direction reads.
      const angle = Math.atan2(faceDy, faceDx);
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(angle);
      ctx.moveTo(e.radius, 0);
      ctx.lineTo(0, e.radius * 0.6);
      ctx.lineTo(-e.radius, 0);
      ctx.lineTo(0, -e.radius * 0.6);
      ctx.closePath();
      ctx.restore();
    } else {
      ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
    }
    // Radial shading on the same path as before (one arc/diamond): bright
    // toward the lantern, dark at the rim, instead of a flat fill. The
    // gradient centre follows the facing vector, so the light side is the
    // side the enemy is heading toward.
    const bodyColor = ENEMY_COLORS[e.type] ?? '#222';
    const bodyGrad = ctx.createRadialGradient(
      e.x + unitFaceX * e.radius * 0.35, e.y + unitFaceY * e.radius * 0.35, 0,
      e.x, e.y, e.radius);
    bodyGrad.addColorStop(0, shadeHex(bodyColor, '#ffffff', 0.35));
    bodyGrad.addColorStop(0.55, bodyColor);
    bodyGrad.addColorStop(1, shadeHex(bodyColor, '#000000', 0.45));
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = inLight ? '#ffcf6b' : '#8a93c0';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (inLight) {
      // Rim light on the lantern-facing edge only, brighter than the
      // full outline above: the enemy reads as lit from the lantern side.
      const facingAngle = Math.atan2(unitFaceY, unitFaceX);
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius, facingAngle - 0.9, facingAngle + 0.9);
      ctx.strokeStyle = '#ffe9a8';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    this.drawEnemyDetails(ctx, e, unitFaceX, unitFaceY, perpUnitX, perpUnitY);
    } // end procedural body/details (Ming sprite replaces them when loaded)
    } // end full body (skipped on a telegraphs-only re-stamp)
    if (e.type === 'dart' && e.dartPhase === 1) {
      // Wind-up telegraph: a pulsing ring warns the burst is coming.
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + 5 + 2 * Math.sin(this.time * 12), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 207, 107, 0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Aim line along the current tracking direction, like the brute's
      // current-aim line: the burst locks toward the player only when the
      // wind-up expires, so a stale dartDx/dartDy from the previous burst
      // must not be drawn — the line follows the player until the lock.
      // Length is the burst travel distance (speed x factor x time).
      let aimX = game.player.x - e.x, aimY = game.player.y - e.y;
      if (Math.hypot(aimX, aimY) === 0 && typeof e.dartDx === 'number' && typeof e.dartDy === 'number') {
        aimX = e.dartDx; aimY = e.dartDy; // coincident: the lock keeps this direction
      }
      const aimLen = Math.hypot(aimX, aimY);
      const burstLen = (e.speed ?? 0) * DART_BURST_FACTOR * DART_BURST_TIME;
      if (aimLen > 0 && burstLen > 0) {
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + (aimX / aimLen) * burstLen, e.y + (aimY / aimLen) * burstLen);
        ctx.strokeStyle = 'rgba(255, 207, 107, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    if (e.type === 'spitter' && e.spitPhase === 1) {
      // Wind-up telegraph: a pulsing ring plus a faint aim line along
      // the locked direction, so the shot's line is readable before it
      // fires (the aim is locked at wind-up start, not tracked).
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + 5 + 2 * Math.sin(this.time * 12), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 207, 107, 0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (typeof e.spitDx === 'number' && typeof e.spitDy === 'number') {
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + e.spitDx * SPITTER_RANGE, e.y + e.spitDy * SPITTER_RANGE);
        ctx.strokeStyle = 'rgba(255, 207, 107, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    if (e.type === 'skitter' && e.skitterPhase === 1) {
      // Wind-up telegraph: a pulsing ring plus a faint aim line along the
      // locked lunge direction, so the line the lunge will travel reads
      // before it launches (the aim is locked at wind-up entry).
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + 5 + 2 * Math.sin(this.time * 12), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 207, 107, 0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (typeof e.skitterDx === 'number' && typeof e.skitterDy === 'number') {
        // Length is the lunge travel distance (speed x factor x time),
        // like the dart's burst line: SKITTER_LUNGE_RANGE is the trigger
        // distance, so using it overstated a base-speed lunge by ~23px
        // and understated a Swift elite's.
        const lungeLen = (e.speed ?? 0) * SKITTER_LUNGE_FACTOR * SKITTER_LUNGE_TIME;
        if (lungeLen > 0) {
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(e.x + e.skitterDx * lungeLen, e.y + e.skitterDy * lungeLen);
          ctx.strokeStyle = 'rgba(255, 207, 107, 0.35)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    if (e.type === 'brute' && e.brutePhase === 1) {
      // Wind-up telegraph: a pulsing ring plus a faint aim line along the
      // current (bounded-turning) aim, so the charge line reads before it
      // locks when the wind-up ends.
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + 5 + 2 * Math.sin(this.time * 12), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 207, 107, 0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (typeof e.bruteDx === 'number' && typeof e.bruteDy === 'number') {
        // Length is the charge travel distance (speed x factor x time),
        // like the dart/skitter lines: BRUTE_CHARGE_RANGE is the trigger
        // distance, so using it understated a Swift elite's charge by
        // ~28px (80.33 vs 60) and overstated a slow spawn's.
        const chargeLen = (e.speed ?? 0) * BRUTE_CHARGE_FACTOR * BRUTE_CHARGE_TIME;
        if (chargeLen > 0) {
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(e.x + e.bruteDx * chargeLen, e.y + e.bruteDy * chargeLen);
          ctx.strokeStyle = 'rgba(255, 207, 107, 0.35)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    if (ENEMY_TYPES[e.type]?.boss && typeof e.summonTimer === 'number'
        && e.summonTimer <= BOSS_SUMMON_WARNING) {
      // Summon-warning telegraph: a pulsing ring at the exact spawn
      // locus (BOSS_SUMMON_RADIUS from the boss centre) warns a summon
      // pair is about to appear there, so the player can step out of
      // the spawn ring instead of meeting the summons at point-blank
      // range. Render-only: game.js still expires summonTimer on its own
      // schedule (a cap-blocked summon keeps warning until it lands).
      ctx.beginPath();
      ctx.arc(e.x, e.y, BOSS_SUMMON_RADIUS + 3 * Math.sin(this.time * 12), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 90, 106, 0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    const enrageFraction = e.type === 'warden' ? WARDEN_ENRAGE_FRACTION
      : e.type === 'husk' ? HUSK_ENRAGE_FRACTION
      : e.type === 'pyre' ? PYRE_ENRAGE_FRACTION : null;
    if (enrageFraction !== null && !e.enraged && e.maxHp > 0
        && e.hp > e.maxHp * enrageFraction && e.hp <= e.maxHp * (enrageFraction + BOSS_ENRAGE_WARNING_BAND)) {
      // Pre-enrage warning: an amber ring while the boss is within the
      // warning band above its enrage fraction, so the speed/summon
      // surge is readable before it happens. Render-only.
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + 8 + 2 * Math.sin(this.time * 12), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 180, 60, 0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if ((e.type === 'warden' || e.type === 'husk' || e.type === 'pyre') && e.enraged) {
      // Enrage telegraph (L-026): a steady red ring marks the faster,
      // faster-summing boss, distinct from the summon-warning pulse.
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + 4, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 60, 60, 0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (e.type === 'acolyte') {
      // Pulse-shield aura (L-025): a faint violet ring at the exact
      // ACOLYTE_AURA_RADIUS, so allies inside it read as pulse-shielded
      // before a pulse is spent on them. Render-only, like the other
      // telegraph rings; the simulation still measures centre distance.
      ctx.beginPath();
      ctx.arc(e.x, e.y, ACOLYTE_AURA_RADIUS, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(176, 140, 255, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    if (e.elite) {
      // Elite marker: a pulsing gold ring just outside the body, so a
      // tougher, higher-value enemy reads before contact — like the dart
      // and boss telegraphs, but render-only (the simulation is unchanged).
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + ELITE_RING_OFFSET + 1.5 * Math.sin(this.time * 6), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 207, 107, 0.95)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Affix badge (L-027): a small letter disc above the elite ring so
      // Swift/Armored/Vampiric/Explosive read before contact. Render-only;
      // unknown affix ids draw no badge.
      const badge = e.affix ? ELITE_AFFIXES[e.affix] : null;
      if (badge) {
        const by = e.y - e.radius - ELITE_RING_OFFSET - 12;
        ctx.beginPath();
        ctx.arc(e.x, by, 7, 0, Math.PI * 2);
        ctx.fillStyle = { swift: '#7ec8ff', armored: '#b9c2d0', vampiric: '#ff5a6a', explosive: '#ffb347' }[e.affix] ?? '#ffb347';
        ctx.fill();
        ctx.fillStyle = '#1a1420';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(e.affix[0].toUpperCase(), e.x, by + 0.5);
      }
    }
    // Eyes face the way the enemy travels (the player, or a bursting
    // dart's locked direction) so threat direction reads at a glance:
    // both sit forward of the body, separated perpendicular to the facing
    // vector. (Separating them always on x put one eye ahead and one
    // behind for east/west-facing enemies.)
    const ex = unitFaceX * e.radius * 0.45, ey = unitFaceY * e.radius * 0.45;
    const perpX = -unitFaceY * 3, perpY = unitFaceX * 3;
    ctx.fillStyle = '#ff5a6a';
    ctx.beginPath(); ctx.arc(e.x + ex - perpX, e.y + ey - perpY, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(e.x + ex + perpX, e.y + ey + perpY, 2.5, 0, Math.PI * 2); ctx.fill();
    if (e.type === 'bloom') {
      // Blast-radius telegraph: a faint ring at the player blast radius
      // (explode() uses a strict <, so the ring edge is safe), so pulsing
      // or dashing through a bloom next to the player reads as a choice.
      ctx.beginPath();
      ctx.arc(e.x, e.y, BLOOM_BLAST_PLAYER_RADIUS, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 138, 194, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
      // Glass Bloom charm: a gold ring marks a friendly bloom (flees,
      // cannot touch, blast spares the player) until the charm expires.
      if ((e.charmTimer ?? 0) > 0) {
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 4, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffd94d';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if (!telegraphsOnly && !spriteDrawn) {
        ctx.fillStyle = '#ff8ac2';
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 * i) / 6 + this.time * 2;
          ctx.beginPath();
          ctx.arc(e.x + Math.cos(a) * e.radius, e.y + Math.sin(a) * e.radius, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    if (!telegraphsOnly && e.hp < e.maxHp) {
      // Above the body, unless that would clip off the top edge: enemies
      // are clamped to y >= radius, so a damaged enemy at the top edge
      // drew its bar at y = -8, entirely off-canvas. Draw below the body
      // there instead; at the bottom edge the above-body bar still fits.
      const barY = e.y - e.radius - 8 < 0 ? e.y + e.radius + 4 : e.y - e.radius - 8;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(e.x - e.radius, barY, e.radius * 2, 4);
      ctx.fillStyle = '#ffcf6b';
      ctx.fillRect(e.x - e.radius, barY, (e.radius * 2) * (e.hp / e.maxHp), 4);
    }
  }

  drawJavelin(ctx, jav) {
    // Player Ember Javelin: a longer, brighter streak than a spitter
    // shot, so its travel direction and friendly origin read at a glance.
    const len = Math.hypot(jav.vx, jav.vy) || 1;
    ctx.beginPath();
    ctx.moveTo(jav.x - (jav.vx / len) * 18, jav.y - (jav.vy / len) * 18);
    ctx.lineTo(jav.x, jav.y);
    ctx.strokeStyle = 'rgba(255, 200, 90, 0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(jav.x, jav.y, jav.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe9a8';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(jav.x, jav.y, jav.radius * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  drawProjectile(ctx, proj) {
    // Spitter shot: a glowing ember orb with a short velocity streak,
    // like simulation particles, so its travel direction reads.
    const len = Math.hypot(proj.vx, proj.vy) || 1;
    ctx.beginPath();
    ctx.moveTo(proj.x - (proj.vx / len) * 14, proj.y - (proj.vy / len) * 14);
    ctx.lineTo(proj.x, proj.y);
    ctx.strokeStyle = 'rgba(255, 207, 107, 0.7)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd94d';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(proj.x, proj.y, proj.radius * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3c4';
    ctx.fill();
  }

  // Per-type silhouette details, drawn after the shaded body but before
  // the telegraph rings and eyes, so threat direction and warnings stay
  // on top. All offsets scale with e.radius; sway/scuttle is a function
  // of the animation clock (and the enemy's seed phase), never RNG.
  drawEnemyDetails(ctx, e, fx, fy, px, py) {
    const r = e.radius;
    const seed = e.seed ?? 0;
    const point = (forward, side) => ({
      x: e.x + fx * forward + px * side,
      y: e.y + fy * forward + py * side,
    });
    if (e.type === 'shade') {
      // Wisps trailing behind the body, swaying with the clock.
      for (let i = -1; i <= 1; i++) {
        const sway = Math.sin(this.time * 3 + seed + i * 1.3) * 3;
        const base = point(-r * 0.7, i * r * 0.35);
        const tip = point(-(r + ENEMY_WISP_LENGTH), i * r * 0.55 + sway);
        const mid = point(-r * 1.05, i * r * 0.45 + sway * 0.5);
        ctx.beginPath();
        ctx.moveTo(base.x, base.y);
        ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y);
        ctx.strokeStyle = 'rgba(150, 170, 230, 0.55)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else if (e.type === 'skitter') {
      // Four legs, scuttling side to side with the clock.
      for (const side of [-1, 1]) {
        for (const front of [-1, 1]) {
          const base = point(front * r * 0.55, side * r * 0.6);
          const foot = point(front * r * 0.55 + front * 2,
            side * (r + ENEMY_SKITTER_LEG_LENGTH) + Math.sin(this.time * 18 + seed + side * 2 + front) * 1.5);
          ctx.beginPath();
          ctx.moveTo(base.x, base.y);
          ctx.lineTo(foot.x, foot.y);
          ctx.strokeStyle = '#4a2712';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    } else if (e.type === 'brute' || e.type === 'husk') {
      // Bone horns curving out from the head's sides; the Husk's are
      // larger and gold-toned, the Brute's bone-coloured.
      const reach = e.type === 'husk' ? 11 : 7;
      const color = e.type === 'husk' ? '#c9a227' : '#d8cbb0';
      for (const side of [-1, 1]) {
        const base = point(r * 0.35, side * r * 0.55);
        const tip = point(r * 0.55, side * (r + reach));
        const mid = point(r * 0.1, side * (r + reach + 2));
        ctx.beginPath();
        ctx.moveTo(base.x, base.y);
        ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y);
        ctx.strokeStyle = color;
        ctx.lineWidth = e.type === 'husk' ? 4 : 3.5;
        ctx.stroke();
      }
    } else if (e.type === 'bloom') {
      // Glowing petal halos behind the petal dots drawn after the eyes,
      // plus a bright core, so the bloom reads as charged before it dies.
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6 + this.time * 2;
        ctx.beginPath();
        ctx.arc(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, r * 0.5, 0, Math.PI * 2);
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = '#ff8ac2';
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(e.x, e.y, r * 0.38, 0, Math.PI * 2);
      ctx.fillStyle = '#ffb3d9';
      ctx.fill();
    } else if (e.type === 'dart') {
      // Facet seams: tip to centre and centre to each side vertex, so
      // the diamond reads as a shard, not a flat kite.
      const tip = point(r, 0);
      const rear = point(-r, 0);
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y);
      ctx.lineTo(e.x, e.y);
      ctx.lineTo(rear.x, rear.y);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
      for (const side of [-1, 1]) {
        const vertex = point(0, side * r * 0.6);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(vertex.x, vertex.y);
        ctx.stroke();
      }
    } else if (e.type === 'leech') {
      // Forward maw: a pale mouth arc with two fangs, so the charge
      // drain reads on approach, not only on the contact hit.
      const mouth = point(r * 0.55, 0);
      ctx.beginPath();
      ctx.arc(mouth.x, mouth.y, r * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = '#cfe8dd';
      ctx.fill();
      for (const side of [-1, 1]) {
        const fang = point(r * 0.95, side * r * 0.28);
        const tip = point(r * 0.45, side * r * 0.28);
        ctx.beginPath();
        ctx.moveTo(fang.x, fang.y);
        ctx.lineTo(tip.x, tip.y);
        ctx.strokeStyle = '#e8f5ef';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else if (e.type === 'spitter') {
      // Forward muzzle: a dark barrel with a glowing tip, so the
      // firing direction reads before the wind-up begins.
      const tip = point(r * 1.15, 0);
      const base = point(r * 0.35, 0);
      ctx.beginPath();
      ctx.moveTo(base.x, base.y);
      ctx.lineTo(tip.x, tip.y);
      ctx.strokeStyle = '#3a2f18';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd94d';
      ctx.fill();
    } else if (e.type === 'thief') {
      // Hood point forward and a rear pouch (bigger while carrying a
      // hoard), so the snatcher reads as a carrier, not a chaser.
      const tip = point(r * 1.15, 0);
      const base = point(-r * 0.4, 0);
      ctx.beginPath();
      ctx.moveTo(base.x, base.y - r * 0.45);
      ctx.lineTo(tip.x, tip.y);
      ctx.lineTo(base.x, base.y + r * 0.45);
      ctx.closePath();
      ctx.fillStyle = '#8a6fb5';
      ctx.fill();
      const pouch = point(-r * 0.75, 0);
      ctx.beginPath();
      ctx.arc(pouch.x, pouch.y, r * (0.35 + 0.06 * Math.min(e.hoard ?? 0, 3)), 0, Math.PI * 2);
      ctx.fillStyle = '#ffcf6b';
      ctx.fill();
    } else if (e.type === 'splitter') {
      // Two seam lobes either side of the body, so the burst into two
      // children reads before it happens.
      for (const side of [-1, 1]) {
        const p = point(-r * 0.55, side * r * 0.55);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = '#6a9ab8';
        ctx.fill();
      }
    } else if (e.type === 'splitling') {
      // Small child: a single pale notch on the forward edge.
      const p = point(r * 0.8, 0);
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#d9ecf7';
      ctx.fill();
    } else if (e.type === 'acolyte') {
      // Inner halo: a pale violet disc with a bright core, so the aura
      // caster reads as a shield source, not just another chaser.
      ctx.beginPath();
      ctx.arc(e.x, e.y, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(216, 195, 255, 0.85)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(e.x, e.y, r * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    } else if (e.type === 'warden') {
      // Gold crown spikes along the forward edge.
      for (let i = -1; i <= 1; i++) {
        const centre = i * r * 0.42;
        const baseA = point(r * 0.6, centre - 4);
        const baseB = point(r * 0.6, centre + 4);
        const tip = point(r + 9, centre);
        ctx.beginPath();
        ctx.moveTo(baseA.x, baseA.y);
        ctx.lineTo(baseB.x, baseB.y);
        ctx.lineTo(tip.x, tip.y);
        ctx.closePath();
        ctx.fillStyle = '#ffcf6b';
        ctx.fill();
        ctx.strokeStyle = '#8a6a2e';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    } else if (e.type === 'pyre') {
      // Two flame tongues rising off the shoulders, the boss's fire
      // reading at a glance even in darkness.
      for (const side of [-1, 1]) {
        const base = point(-r * 0.2, side * r * 0.35);
        this.drawFlameTongue(ctx, base.x, base.y - r * 0.4, r * 0.85, 8,
          2.5 * Math.sin(this.time * 7 + seed + side * 2),
          ['#ff8c2e', '#ffb347', 'rgba(255, 120, 40, 0)']);
      }
    }
  }

  drawPlayer(ctx, game) {
    const p = game.player;
    // Walk bob (render-only): advance the phase by the distance travelled
    // since the last draw and bob the body vertically. A jump of over
    // 40px is a teleport (new run / test repositioning, not movement at
    // up to 620px/s over one capped frame), so reset the phase there.
    // Dashing suppresses the bob — the dash trail below reads instead.
    let bobY = 0;
    let movedThisDraw = false;
    if (this._prevPlayer) {
      const moved = Math.hypot(p.x - this._prevPlayer.x, p.y - this._prevPlayer.y);
      if (moved > 40) {
        this._bobPhase = 0;
      } else if (moved > 0.001 && p.dashTime <= 0) {
        movedThisDraw = true;
        this._bobPhase += Math.min(moved, 5) * PLAYER_BOB_PHASE_PER_PX;
        bobY = Math.sin(this._bobPhase) * PLAYER_BOB_AMPLITUDE;
      }
    }
    this._prevPlayer = { x: p.x, y: p.y };
    const bodyY = p.y + bobY;
    if (p.dashTime > 0 && (p.dashDx || p.dashDy)) {
      // Dash trail: fading ghost ellipses behind the dash direction,
      // drawn under the body. Only while dashing; the simulation's
      // particles are untouched.
      const len = Math.hypot(p.dashDx, p.dashDy) || 1;
      for (let i = 1; i <= 3; i++) {
        ctx.globalAlpha = 0.22 - i * 0.05;
        ctx.beginPath();
        ctx.ellipse(p.x - (p.dashDx / len) * i * 12, p.y - (p.dashDy / len) * i * 12,
          13, 12, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#ffb347';
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // Q27: blink phase from remaining invulnerability, not the wall
    // clock — invuln only decays in Game.update(), so the blink freezes
    // with the simulation on pause and resumes where it left off.
    if (p.invuln > 0 && Math.floor(p.invuln * HURT_BLINK_RATE) % 2 === 0 && p.dashTime <= 0) {
      ctx.globalAlpha = 0.45;
    }
    const spriteDrawn = this.drawHeroSprite(ctx, p, game, movedThisDraw);
    if (!spriteDrawn) {
    // Ground shadow, then the cloak: a deep slate ellipse under the body
    // with a gold hem trim, so the keeper reads as a cloaked figure
    // rather than a plain disc. The cloak and hem are offset below the
    // body centre, leaving the body arc itself at (p.x, bodyY).
    ctx.beginPath();
    ctx.ellipse(p.x + 3, bodyY + 5, 14, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(p.x, bodyY + 3, 17, 16, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#2a3450';
    ctx.fill();
    ctx.strokeStyle = '#4a5a8c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x, bodyY + 3, 15, Math.PI * 0.15, Math.PI * 0.85);
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Body with a top-left light gradient (shading/highlight), hood and
    // face, keeping the cream-and-gold identity of the old disc.
    const bodyGrad = ctx.createRadialGradient(p.x - 5, bodyY - 5, 0, p.x + 5, bodyY + 5, 16);
    bodyGrad.addColorStop(0, '#f4ecd6');
    bodyGrad.addColorStop(0.55, '#d9cfae');
    bodyGrad.addColorStop(1, '#a08d68');
    ctx.beginPath();
    ctx.arc(p.x, bodyY, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x, bodyY - 4, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#3d4d7a';
    ctx.fill();
    ctx.strokeStyle = '#5a6a9e';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x - 3, bodyY - 6, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#fff8e0';
    ctx.fill();
    ctx.globalAlpha = 1;
    } // end procedural body (Ming sprite replaces it when loaded)
    if (game.embers.length > 0) {
      // Magnet-pull telegraph: embers are drawn toward the player only
      // within derivedStats().magnetRadius (strict < in update()), and
      // Ember Magnet stacks grow that radius past the lantern hole
      // (123.2px at 4 stacks vs 90px at zero charge), so without this ring
      // embers were vacuumed in from outside the visible light. Like the
      // brazier/bloom rings it is drawn before the darkness overlay and
      // only while embers exist to be pulled; its edge is safe, matching
      // the strict <.
      ctx.beginPath();
      ctx.arc(p.x, p.y, game.derivedStats().magnetRadius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 207, 107, 0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // Lantern held to the side, facing direction. Clamp its centre to the
    // lantern radius (LANTERN_DRAW_RADIUS) so it stays fully on-canvas at
    // the arena edges: unclamped, a player at the west edge facing west
    // drew the lantern at x = -4 (over half off-canvas) and at the top
    // edge its top clipped. The clamp keeps it on the facing side
    // (7 < PLAYER_RADIUS, and ARENA_W - 7 > ARENA_W - PLAYER_RADIUS);
    // mid-arena placement is unchanged. Not bobbed: the lantern marks
    // facing, so it stays fixed relative to the simulation position.
    const lx = Math.max(LANTERN_DRAW_RADIUS, Math.min(ARENA_W - LANTERN_DRAW_RADIUS, p.x + p.facing * 18));
    const ly = Math.max(LANTERN_DRAW_RADIUS, Math.min(ARENA_H - LANTERN_DRAW_RADIUS, p.y - 10));
    // Warm halo, then the glowing core, then cage bars and a handle cap
    // over it: a held lantern, not a dot.
    const halo = ctx.createRadialGradient(lx, ly, 0, lx, ly, 16);
    halo.addColorStop(0, 'rgba(255, 179, 71, 0.35)');
    halo.addColorStop(1, 'rgba(255, 140, 46, 0)');
    ctx.beginPath();
    ctx.arc(lx, ly, 16, 0, Math.PI * 2);
    ctx.fillStyle = halo;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lx, ly, LANTERN_DRAW_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3b0';
    ctx.shadowColor = '#ffb347';
    ctx.shadowBlur = 16;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#8a6a2e';
    ctx.lineWidth = 1.5;
    for (const off of [-3.5, 0, 3.5]) {
      ctx.beginPath();
      ctx.moveTo(lx + off, ly - LANTERN_DRAW_RADIUS);
      ctx.lineTo(lx + off, ly + LANTERN_DRAW_RADIUS);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(lx, ly, 8, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  // Ming hero strip for the current pose (dash > pulse > walk > idle).
  // Returns true when a loaded frame was drawn (feet anchored at p.y + 16,
  // the cloak bottom, so frames do not bob), false to fall back to the
  // procedural body. Pixelated, inside save/restore so no smoothing or
  // transform state leaks to the lantern/magnet drawing that follows.
  drawHeroSprite(ctx, p, game, movedThisDraw) {
    const sheets = this.heroSprites;
    if (!sheets) return false;
    let key = 'idle';
    let frame = Math.floor(this.time * 3) % 4;
    let flip = (p.lastDx || p.facing) < 0;
    if (p.dashTime > 0 && (p.dashDx || p.dashDy)) {
      key = 'dash';
      frame = Math.min(3, Math.floor(Math.max(0, 1 - p.dashTime / DASH_TIME) * 4));
      // Q27: flip on facing (set from the horizontal dash component, or
      // preserved for vertical dashes), not raw dashDx — a vertical dash
      // after walking west must draw west, like the lantern.
      flip = p.facing < 0;
    } else if (game.pulseFlash > 0) {
      key = 'pulse';
      frame = Math.min(3, Math.floor(Math.max(0, 1 - game.pulseFlash / PULSE_FLASH_DURATION) * 4));
    } else if (movedThisDraw) {
      key = 'walk';
      frame = Math.floor(this._bobPhase / (Math.PI / 2)) % 4;
    }
    const sheet = sheets[key];
    if (!sheet || !sheet.complete || !sheet.naturalWidth) return false;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(p.x, p.y + 16);
    ctx.scale(flip ? -1 : 1, 1);
    ctx.drawImage(sheet, frame * 128, 0, 128, 128, -24, -48, 48, 48);
    ctx.restore();
    return true;
  }

  drawParticle(ctx, p) {
    // A spark, not a dot: a streak from a tail offset backwards along the
    // velocity (so death bursts and dash strikes read as flying embers),
    // shrinking to PARTICLE_MIN_SIZE_FRACTION as life runs out, with a
    // brightened core. Purely render-side: the particle's fields and the
    // simulation update rule are unchanged.
    const progress = p.maxLife > 0 ? Math.max(0, Math.min(1, p.life / p.maxLife)) : 0;
    const radius = p.size * (PARTICLE_MIN_SIZE_FRACTION + (1 - PARTICLE_MIN_SIZE_FRACTION) * progress);
    ctx.globalAlpha = progress;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(1, radius);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x - p.vx * PARTICLE_TRAIL_TIME, p.y - p.vy * PARTICLE_TRAIL_TIME);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = shadeHex(p.color, '#ffffff', 0.45);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Shockwave debris riding the pulse flash ring: deterministic sparks on
  // an ease-out expanding ring at the real pulse radius, a pure function
  // of pulseFlash (no RNG, so a paused frame freezes them). Drawn with the
  // flash, after the darkness and only while playing.
  drawPulseDebris(ctx, game) {
    const progress = Math.max(0, Math.min(1, 1 - game.pulseFlash / PULSE_FLASH_DURATION));
    const ease = 1 - (1 - progress) ** 2;
    const radius = game.derivedStats().pulseRadius * ease;
    for (let i = 0; i < PULSE_DEBRIS_COUNT; i++) {
      const angle = (i / PULSE_DEBRIS_COUNT) * Math.PI * 2 + tileHash(i, 7) * 0.35;
      const r = radius * (0.85 + tileHash(i, 13) * 0.15);
      ctx.globalAlpha = (1 - progress) * 0.9;
      ctx.beginPath();
      ctx.arc(game.player.x + Math.cos(angle) * r, game.player.y + Math.sin(angle) * r,
        PULSE_DEBRIS_SIZE + tileHash(i, 19) * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? '#ffb347' : '#ffcf6b';
      ctx.fill();
    }
    // Restore the flash-block cap (Q26), not unconditionally 1, so the
    // flashes after the pulse stay capped under reduced FX.
    ctx.globalAlpha = this.reducedFx ? REDUCED_FX_FLASH_ALPHA : 1;
  }

  drawDarkness(game) {
    const d = this.dctx;
    d.clearRect(0, 0, ARENA_W, ARENA_H);
    d.globalCompositeOperation = 'source-over';
    d.fillStyle = `rgba(4, 6, 18, ${DARKNESS_ALPHA})`;
    d.fillRect(0, 0, ARENA_W, ARENA_H);
    d.globalCompositeOperation = 'destination-out';
    // Multi-stop falloff: full strength out to the core fraction, then a
    // soft shoulder (mid, then a faint edge) instead of one linear ramp,
    // so the lantern edge feathers into the dark rather than cutting off.
    // The hole radius and the simulation's light rules are unchanged.
    const hole = (x, y, r, strength = 1) => {
      const g = d.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(0,0,0,${strength})`);
      g.addColorStop(LIGHT_HOLE_CORE_FRACTION, `rgba(0,0,0,${strength})`);
      g.addColorStop(LIGHT_HOLE_MID_FRACTION, `rgba(0,0,0,${strength * LIGHT_HOLE_MID_STRENGTH})`);
      g.addColorStop(LIGHT_HOLE_EDGE_FRACTION, `rgba(0,0,0,${strength * LIGHT_HOLE_EDGE_STRENGTH})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = g;
      d.beginPath();
      d.arc(x, y, r, 0, Math.PI * 2);
      d.fill();
    };
    hole(game.player.x, game.player.y, game.lanternRadius());
    for (const b of BRAZIERS) hole(b.x, b.y, BRAZIER_LIGHT_RADIUS, BRAZIER_LIGHT_STRENGTH);
    for (const e of game.embers) hole(e.x, e.y, EMBER_LIGHT_RADIUS, EMBER_LIGHT_STRENGTH);
    this.ctx.drawImage(this.dark, 0, 0);
  }

  // Faint warm tint over each brazier's light hole, drawn on the main
  // canvas after the darkness overlay (destination-out holes cannot tint
  // the floor). Subtle and flickering with the flame's phase, so a
  // brazier reads as heat, not just a hole in the dark.
  drawBrazierWarmth(ctx) {
    for (const b of BRAZIERS) {
      const phase = (b.x + b.y * 2) * 0.021;
      const alpha = BRAZIER_WARMTH_ALPHA * (1 + 0.15 * Math.sin(this.time * 9 + phase));
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, BRAZIER_LIGHT_RADIUS);
      g.addColorStop(0, `rgba(255, 150, 60, ${alpha})`);
      g.addColorStop(0.5, `rgba(255, 120, 40, ${alpha * 0.5})`);
      g.addColorStop(1, 'rgba(255, 120, 40, 0)');
      ctx.beginPath();
      ctx.arc(b.x, b.y, BRAZIER_LIGHT_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    }
  }

  // Q37 low-charge brazier guide: when charge drops below the HUD
  // low-light line and the player is not already inside a refuel ring,
  // highlight the nearest brazier's refuel ring and point an arrow at
  // the lantern toward it, so recovery is not a guess between the four
  // corners. Drawn after the darkness (like the warmth) so it reads in
  // the dark; the pulse is a function of the animation clock, so it
  // freezes with the simulation on pause. Render-only: the refuel rule
  // (strict < BRAZIER_RADIUS + PLAYER_RADIUS) is unchanged.
  drawBrazierGuide(ctx, game) {
    if (game.state !== 'playing' || game.player.charge >= BRAZIER_GUIDE_FRACTION * LANTERN_MAX) return;
    const p = game.player;
    const inside = BRAZIERS.some((b) => Math.hypot(b.x - p.x, b.y - p.y) < BRAZIER_RADIUS + p.radius);
    if (inside) return;
    const b = BRAZIERS.reduce((a, c) =>
      Math.hypot(a.x - p.x, a.y - p.y) <= Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
    const pulse = 0.55 + 0.35 * Math.sin(this.time * 6);
    ctx.beginPath();
    ctx.arc(b.x, b.y, BRAZIER_RADIUS + p.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 207, 107, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    const dx = b.x - p.x, dy = b.y - p.y;
    const len = Math.hypot(dx, dy) || 1;
    const off = LANTERN_DRAW_RADIUS + 10;
    ctx.save();
    ctx.translate(p.x + (dx / len) * off, p.y + (dy / len) * off);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.moveTo(7, 0); ctx.lineTo(-4, -5); ctx.lineTo(-4, 5); ctx.closePath();
    ctx.fillStyle = '#ffcf6b';
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // Dust motes drifting inside the lantern and brazier light holes: a
  // pure function of the animation clock and per-mote hashes (no RNG),
  // orbiting slowly around their light source and bobbing faintly, so
  // the holes read as lit air rather than flat cut-outs. Drawn after the
  // darkness overlay, in tiny radii, so they sit on top of the light.
  drawDustMotes(ctx, game) {
    const fields = [{ x: game.player.x, y: game.player.y, r: game.lanternRadius(), count: DUST_MOTE_COUNT, salt: 41 }];
    for (const [i, b] of BRAZIERS.entries()) {
      fields.push({ x: b.x, y: b.y, r: BRAZIER_LIGHT_RADIUS, count: BRAZIER_DUST_MOTE_COUNT, salt: 97 + i * 23 });
    }
    for (const field of fields) {
      for (let i = 0; i < field.count; i++) {
        const baseAngle = tileHash(i, field.salt) * Math.PI * 2;
        const radial = 0.15 + 0.6 * tileHash(i, field.salt + 19);
        const phase = tileHash(i, field.salt + 37) * Math.PI * 2;
        const angle = baseAngle + this.time * (0.08 + 0.12 * tileHash(i, field.salt + 53));
        const dist = field.r * radial * (1 + 0.08 * Math.sin(this.time * 0.7 + phase));
        const x = field.x + Math.cos(angle) * dist + Math.sin(this.time * 0.9 + phase) * 2;
        const y = field.y + Math.sin(angle) * dist + Math.cos(this.time * 0.7 + phase) * 2;
        const twinkle = 0.5 + 0.5 * Math.sin(this.time * 1.3 + phase);
        ctx.globalAlpha = DUST_MOTE_MAX_ALPHA * (0.35 + 0.65 * twinkle);
        ctx.beginPath();
        ctx.arc(x, y, 0.7 + (DUST_MOTE_MAX_RADIUS - 0.7) * tileHash(i, field.salt + 71), 0, Math.PI * 2);
        ctx.fillStyle = 'rgb(255, 230, 180)';
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
}
