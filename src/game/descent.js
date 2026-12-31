import { Game } from './game.js';
import {
  ARENA_W, ARENA_H, COURTYARD, DESCENT_TILE as TILE, PLAYER_SPEED,
  DASH_TIME, DASH_SPEED, BRAZIER_RADIUS, LANTERN_MAX,
} from './constants.js';

const clamp = (x, max) => Math.max(0, Math.min(max, x));
const center = (i) => (i + 0.5) * TILE;

export function courtyard() {
  const { cols, rows, rooms, start, hearth, arch, archiveX } = COURTYARD;
  const tiles = Array.from({ length: rows }, () => new Uint8Array(cols));
  for (const [x, y, w, h] of rooms) {
    for (let j = y; j < y + h; j++) tiles[j].fill(1, x, x + w);
  }
  const point = ([x, y]) => ({ x: center(x), y: center(y) });
  return {
    tiles, width: cols * TILE, height: rows * TILE, archiveX: archiveX * TILE,
    start: point(start), hearth: point(hearth), arch: point(arch),
    forkX: COURTYARD.forkX * TILE, junctionX: COURTYARD.junctionX * TILE,
    bell: point(COURTYARD.bell), marker: point(COURTYARD.marker),
  };
}

export class Expedition extends Game {
  constructor(seed) {
    super(seed);
    this.depth = 1;
    this.floor = courtyard();
    Object.assign(this.player, this.floor.start);
    this.state = 'playing';
  }

  get camera() {
    return {
      x: clamp(this.player.x - ARENA_W / 2, this.floor.width - ARENA_W),
      y: clamp(this.player.y - ARENA_H / 2, this.floor.height - ARENA_H),
    };
  }

  get location() {
    if (this.player.x >= this.floor.junctionX) return 'Tide Compass';
    if (this.player.x >= this.floor.forkX) {
      return this.player.y < this.floor.marker.y ? 'Broken Bell' : 'Lockwater Canal';
    }
    if (this.player.x >= this.floor.archiveX) return 'Flooded Archive';
    return this.player.x < this.floor.arch.x ? 'Lantern Court' : 'The Causeway';
  }

  get directions() {
    switch (this.location) {
      case 'Flooded Archive': return '↑ Broken Bell   ·   ↓ Canal   ·   ← Court';
      case 'Broken Bell': return 'Compass →   ·   ↓ at the bend';
      case 'Lockwater Canal': return 'Compass →   ·   ↑ at the bend';
      case 'Tide Compass': return '← Return via either passage';
      default: return 'Archive →';
    }
  }

  fits(x, y) {
    const r = this.player.radius;
    for (const dx of [-r, r]) {
      for (const dy of [-r, r]) {
        if (!this.floor.tiles[Math.floor((y + dy) / TILE)]?.[Math.floor((x + dx) / TILE)]) return false;
      }
    }
    return true;
  }

  update(dt, { dx = 0, dy = 0, dash = false } = {}) {
    if (this.state !== 'playing') return;
    this.time += dt;
    const p = this.player;
    p.dashCd = Math.max(0, p.dashCd - dt);
    const len = Math.hypot(dx, dy);
    if (len && !p.dashTime) {
      p.lastDx = dx / len;
      p.lastDy = dy / len;
      if (dx) p.facing = Math.sign(dx);
    }
    if (dash && !p.dashCd && !p.dashTime) {
      p.dashTime = DASH_TIME;
      p.dashCd = this.derivedStats().dashCd;
      p.dashDx = p.lastDx;
      p.dashDy = p.lastDy;
    }
    const burst = Math.min(dt, p.dashTime);
    const stride = len ? (dt - burst) * PLAYER_SPEED / len : 0;
    const vx = (p.dashDx || 0) * DASH_SPEED * burst + dx * stride;
    const vy = (p.dashDy || 0) * DASH_SPEED * burst + dy * stride;
    p.dashTime -= burst;
    const steps = Math.max(1, Math.ceil(Math.hypot(vx, vy) / p.radius));
    for (let i = 0; i < steps; i++) {
      if (this.fits(p.x + vx / steps, p.y)) p.x += vx / steps;
      if (this.fits(p.x, p.y + vy / steps)) p.y += vy / steps;
    }
    const fire = this.floor.hearth;
    if (Math.hypot(p.x - fire.x, p.y - fire.y) <= BRAZIER_RADIUS) p.charge = LANTERN_MAX;
  }
}
