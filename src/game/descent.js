import { Game } from './game.js';
import {
  ARENA_W, ARENA_H, COURTYARD, DESCENT_TILE as TILE, PLAYER_SPEED,
  DASH_TIME, DASH_SPEED, BRAZIER_RADIUS, LANTERN_MAX,
  DESCENT_REVEAL_COST, DESCENT_REACH, DESCENT_NOTICE_TIME,
  DESCENT_CHAMBERS, DESCENT_ENTRY_DELAY,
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
    secret: point(COURTYARD.secret), cache: point(COURTYARD.cache),
    revealed: false, looted: false,
    chambers: DESCENT_CHAMBERS.map(room => ({ ...room, ...point(room.tile), cleared: false })),
  };
}

export class Expedition extends Game {
  constructor(seed) {
    super(seed);
    this.depth = 1;
    this.floor = courtyard();
    this.encounter = null;
    this.relics = [];
    this.memories = new Set();
    this.notice = '';
    this.noticeTime = 0;
    Object.assign(this.player, this.floor.start);
    this.state = 'playing';
  }

  get inCombat() {
    return this.encounter !== null;
  }

  get camera() {
    return {
      x: clamp(this.player.x - ARENA_W / 2, this.floor.width - ARENA_W),
      y: clamp(this.player.y - ARENA_H / 2, this.floor.height - ARENA_H),
    };
  }

  get location() {
    if (this.inCombat) return this.encounter.room.title;
    if (this.floor.revealed && this.player.x >= this.floor.forkX &&
        this.player.x < this.floor.junctionX && Math.abs(this.player.y - this.floor.secret.y) < TILE * 2) {
      return 'Mirror Crypt';
    }
    if (this.player.x >= this.floor.junctionX) return 'Tide Compass';
    if (this.player.x >= this.floor.forkX) {
      return this.player.y < this.floor.marker.y ? 'Broken Bell' : 'Lockwater Canal';
    }
    if (this.player.x >= this.floor.archiveX) return 'Flooded Archive';
    return this.player.x < this.floor.arch.x ? 'Lantern Court' : 'The Causeway';
  }

  get directions() {
    if (this.inCombat) {
      const count = this.spawnQueue.length + this.enemies.length;
      return count ? `Sealed · ${count} remaining` : 'Sealed · Wait for the blast';
    }
    if (this.prompt) return this.prompt;
    if (this.noticeTime > 0) return this.notice;
    switch (this.location) {
      case 'Mirror Crypt': return this.floor.looted ? '← Return to the archive' : 'Approach the cache →';
      case 'Flooded Archive': return '↑ Broken Bell   ·   ↓ Canal   ·   ← Court';
      case 'Broken Bell': return 'Compass →   ·   ↓ at the bend';
      case 'Lockwater Canal': return 'Compass →   ·   ↑ at the bend';
      case 'Tide Compass': return '← Return via either passage';
      default: return 'Archive →';
    }
  }

  near(point, distance = DESCENT_REACH) {
    return Math.hypot(this.player.x - point.x, this.player.y - point.y) <= distance;
  }

  get seesReflection() {
    const { secret, revealed } = this.floor;
    return !revealed && this.player.x < secret.x && Math.abs(this.player.y - secret.y) <= TILE * 2
      && this.near(secret, this.lanternRadius());
  }

  get interaction() {
    if (this.state !== 'playing' || this.inCombat) return null;
    const room = this.floor.chambers.find(candidate => !candidate.cleared && this.near(candidate));
    if (room) return { id: 'enter', room, label: `Enter ${room.title} · Fight` };
    if (this.seesReflection) {
      const short = Math.ceil(DESCENT_REVEAL_COST - this.player.charge);
      if (short > 0) return { hint: `Need ${short} more light · ← Brazier` };
      return { id: 'reveal', label: `Reveal · ${DESCENT_REVEAL_COST} light` };
    }
    if (this.floor.revealed && !this.floor.looted && this.near(this.floor.cache)) {
      return { id: 'cache', label: 'Open the sunken cache' };
    }
    return null;
  }

  get prompt() {
    const action = this.interaction;
    return action ? action.hint ?? `E / A · ${action.label}` : '';
  }

  notify(message) {
    this.notice = message;
    this.noticeTime = DESCENT_NOTICE_TIME;
  }

  interact() {
    const action = this.interaction;
    if (!action?.id) return false;
    if (action.id === 'enter') {
      this.enterChamber(action.room);
    } else if (action.id === 'reveal') {
      const { x, y } = this.floor.secret;
      this.player.charge -= DESCENT_REVEAL_COST;
      this.floor.tiles[Math.floor(y / TILE)][Math.floor(x / TILE)] = 1;
      this.floor.revealed = true;
      this.notify('The wall parts · Walk east →');
    } else if (action.id === 'cache') {
      this.floor.looted = true;
      this.player.charge = LANTERN_MAX;
      this.memories.add('The Drowned Scribe');
      this.notify('The Drowned Scribe · Light restored');
    }
    return true;
  }

  enterChamber(room) {
    const p = this.player;
    if (this.inCombat || room.cleared || !this.fits(p.x, p.y) || !this.near(room)) return;
    // The sealed room uses the existing combat coordinate system. No
    // exploration movement or stale dash can push the keeper into a spawn.
    const door = { x: p.x, y: p.y };
    Object.assign(p, { x: ARENA_W / 2, y: ARENA_H / 2, dashTime: 0, invuln: DESCENT_ENTRY_DELAY });
    this.encounter = { room, door };
    this.wave = room.wave;
    this.spawnTimer = DESCENT_ENTRY_DELAY;
    this.spawnQueue = [...room.enemies];
    this.emit('sealed', { title: room.title });
  }

  leaveChamber() {
    const { room, door } = this.encounter;
    room.cleared = true;
    Object.assign(this.player, door, { dashTime: 0, invuln: 0 });
    this.encounter = null;
    this.state = 'playing';
    this.offeredBoons = [];
    for (const list of ['projectiles', 'javelins', 'trail', 'puddles', 'rings',
      'particles', 'embers', 'relics', 'sparkTrail', 'lashFlashPoints']) this[list] = [];
    for (const key of Object.keys(this)) {
      if (key.endsWith('Flash')) this[key] = 0;
    }
    this.pendingEcho = 0;
    this.pendingEchoCount = 0;
    this.notify('Seal broken · Passage open');
    this.emit('unsealed', { title: room.title });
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
    if (this.inCombat) {
      super.update(dt, { dx, dy, dash });
      // Game resolves all spawn and fuse queues before reporting a clear.
      if (this.state === 'boon') this.leaveChamber();
      return;
    }
    this.time += dt;
    this.noticeTime = Math.max(0, this.noticeTime - dt);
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
