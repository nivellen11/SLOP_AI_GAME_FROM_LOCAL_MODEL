import { ARENA_W, ARENA_H, BLOOM_BLAST_PLAYER_RADIUS, BOSS_SUMMON_WARNING, BRAZIER_RADIUS, ENEMY_TYPES, PLAYER_RADIUS } from './game/constants.js';
import { BRAZIERS } from './game/game.js';

const ENEMY_COLORS = {
  shade: '#232a4a', skitter: '#7a3d1e', brute: '#4a2350', bloom: '#6d2a5a', dart: '#d97b2e', warden: '#1a1a2e', husk: '#7a5a12', pyre: '#c1442e',
};

// Draws the world (floor, braziers, pickups, entities, particles) and then a
// darkness overlay with light "holes" punched in it, so the lantern radius is
// the central visual. No DOM here; main.js owns the HUD.
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dark = document.createElement('canvas');
    this.dark.width = ARENA_W;
    this.dark.height = ARENA_H;
    this.dctx = this.dark.getContext('2d');
    this.time = 0;
  }

  draw(game, shake = 0, dt = 1 / 60) {
    const ctx = this.ctx;
    // Advance the animation clock by the real frame time, not a fixed
    // 1/60 per draw: on a 120 Hz display every draw() is ~1/120 s, so a
    // fixed step made flicker, telegraph pulses and the invulnerability
    // blink run twice as fast (and half as fast at 30 Hz). main.js passes
    // its capped frame dt; the 1/60 default keeps headless draws at the
    // simulation step.
    this.time += Number.isFinite(dt) && dt >= 0 ? dt : 1 / 60;
    ctx.save();
    if (shake > 0) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }
    this.drawFloor(ctx);
    this.drawBraziers(ctx, game);
    for (const e of game.embers) this.drawEmber(ctx, e);
    for (const e of game.enemies) this.drawEnemy(ctx, e, game);
    this.drawPlayer(ctx, game);
    for (const p of game.particles) this.drawParticle(ctx, p);
    // Draw the darkness inside the shake transform, before restore: the
    // light holes are punched at the world's (shaken) positions, so drawing
    // the overlay after restore left the lantern hole fixed while the
    // player and enemies jittered around it on a hurt/explode hit.
    this.drawDarkness(game);
    // Only while playing: pulseFlash decays only in Game.update(), which
    // never runs in boon/paused/gameover/menu, so a pulse that clears the
    // last enemy would otherwise leave a frozen ring drawn behind the
    // boon overlay until the next wave. On resume the flash decays and
    // draws normally again.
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
    }
    ctx.restore();
  }

  drawFloor(ctx) {
    ctx.fillStyle = '#141a2e';
    ctx.fillRect(0, 0, ARENA_W, ARENA_H);
    ctx.strokeStyle = 'rgba(120, 140, 200, 0.10)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= ARENA_W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ARENA_H); ctx.stroke(); }
    for (let y = 0; y <= ARENA_H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(ARENA_W, y); ctx.stroke(); }
    ctx.strokeStyle = '#3d4a75';
    ctx.lineWidth = 3;
    ctx.strokeRect(6, 6, ARENA_W - 12, ARENA_H - 12);
  }

  drawBraziers(ctx, game) {
    for (const b of BRAZIERS) {
      const flicker = 1 + 0.12 * Math.sin(this.time * 9 + b.x);
      ctx.beginPath();
      ctx.arc(b.x, b.y, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#2e2a4a';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(b.x, b.y, 10 * flicker, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, 12);
      grad.addColorStop(0, '#fff3b0');
      grad.addColorStop(0.5, '#ffb347');
      grad.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = grad;
      ctx.fill();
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

  drawEmber(ctx, e) {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#ffcf6b';
    ctx.shadowColor = '#ffb347';
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  drawEnemy(ctx, e, game) {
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
    ctx.fillStyle = ENEMY_COLORS[e.type] ?? '#222';
    ctx.fill();
    ctx.strokeStyle = inLight ? '#ffcf6b' : '#8a93c0';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (e.type === 'dart' && e.dartPhase === 1) {
      // Wind-up telegraph: a pulsing ring warns the burst is coming.
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + 5 + 2 * Math.sin(this.time * 12), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 207, 107, 0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (ENEMY_TYPES[e.type]?.boss && typeof e.summonTimer === 'number'
        && e.summonTimer <= BOSS_SUMMON_WARNING) {
      // Summon-warning telegraph: a pulsing ring warns a summon pair is
      // about to appear on the ring around the boss, so the player can
      // step away or pulse instead of meeting the summons at point-blank
      // range. Render-only: game.js still expires summonTimer on its own
      // schedule (a cap-blocked summon keeps warning until it lands).
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + 6 + 3 * Math.sin(this.time * 12), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 90, 106, 0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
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
      ctx.fillStyle = '#ff8ac2';
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6 + this.time * 2;
        ctx.beginPath();
        ctx.arc(e.x + Math.cos(a) * e.radius, e.y + Math.sin(a) * e.radius, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (e.hp < e.maxHp) {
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

  drawPlayer(ctx, game) {
    const p = game.player;
    if (p.invuln > 0 && Math.floor(this.time * 14) % 2 === 0 && p.dashTime <= 0) {
      ctx.globalAlpha = 0.45;
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#e8e2d0';
    ctx.fill();
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = 1;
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
    // lantern radius (7) so it stays fully on-canvas at the arena edges:
    // unclamped, a player at the west edge facing west drew the lantern at
    // x = -4 (over half off-canvas) and at the top edge its top clipped.
    // The clamp keeps it on the facing side (7 < PLAYER_RADIUS, and
    // ARENA_W - 7 > ARENA_W - PLAYER_RADIUS); mid-arena placement is unchanged.
    const lx = Math.max(7, Math.min(ARENA_W - 7, p.x + p.facing * 18));
    const ly = Math.max(7, Math.min(ARENA_H - 7, p.y - 10));
    ctx.beginPath();
    ctx.arc(lx, ly, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3b0';
    ctx.shadowColor = '#ffb347';
    ctx.shadowBlur = 16;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  drawParticle(ctx, p) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  drawDarkness(game) {
    const d = this.dctx;
    d.clearRect(0, 0, ARENA_W, ARENA_H);
    d.globalCompositeOperation = 'source-over';
    d.fillStyle = 'rgba(4, 6, 18, 0.88)';
    d.fillRect(0, 0, ARENA_W, ARENA_H);
    d.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, strength = 1) => {
      const g = d.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(0,0,0,${strength})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = g;
      d.beginPath();
      d.arc(x, y, r, 0, Math.PI * 2);
      d.fill();
    };
    hole(game.player.x, game.player.y, game.lanternRadius());
    for (const b of BRAZIERS) hole(b.x, b.y, 125, 0.9);
    for (const e of game.embers) hole(e.x, e.y, 30, 0.8);
    this.ctx.drawImage(this.dark, 0, 0);
  }
}
