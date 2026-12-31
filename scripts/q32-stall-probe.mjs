// Q32 stall probe: guardian seed 7, HP_PER_TIER currently 0 (ablation).
// Log every 10 s from t=200 to find why wave 6 does not clear.
import { Game, BRAZIERS } from '../src/game/game.js';
const DT = 1 / 60;
const g = new Game(7);
g.startGame();
for (const id of ['bright-pulse', 'bright-pulse', 'wide-lantern', 'heavy-lantern']) g.applyBoon(id);
let elapsed = 0, lastLog = -1;
for (let i = 0; i < 900 * 60; i++) {
  if (g.state === 'boon') {
    const pick = ['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0];
    console.log(`boon at ${elapsed.toFixed(1)}s wave=${g.wave} pick=${pick}`);
    g.chooseBoon(pick); continue;
  }
  if (g.state !== 'playing') break;
  elapsed += DT;
  const p = g.player;
  let dx = 0, dy = 0;
  if (p.charge < 25) {
    const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
    dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
  } else if (g.enemies.length) {
    const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
    dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
    if (dx === 0) dx = 1;
  }
  g.update(DT, { dx, dy, pulse: true, dash: true });
  g.drainEvents();
  if (elapsed >= 200 && Math.floor(elapsed / 10) > lastLog) {
    lastLog = Math.floor(elapsed / 10);
    console.log(`t=${elapsed.toFixed(0)} state=${g.state} wave=${g.wave} queue=${g.spawnQueue.length} kills=${g.kills} hp=${p.hp} charge=${Math.round(p.charge)} pulseCd=${p.pulseCd?.toFixed(2)} pos=(${Math.round(p.x)},${Math.round(p.y)}) enemies=${g.enemies.map((e) => `${e.type}:hp${Math.round(e.hp)}/${e.maxHp}@(${Math.round(e.x)},${Math.round(e.y)})${e.elite ? 'E' : ''}`).join(' ')}`);
  }
}
console.log(`end t=${elapsed.toFixed(1)} state=${g.state} wave=${g.wave} kills=${g.kills}`);
