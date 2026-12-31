// Q32 diagnosis (measurement only): why do long runs die?
// Same bot / equal-spend builds as scripts/playtest-q29.mjs, plus death
// context: final charge, charge ledger, hurt timing, low-charge share
// of the last 60 s, enemies alive and brazier distance at death.
// Usage: node scripts/q32-diagnose.mjs
import { Game, BRAZIERS } from '../src/game/game.js';

const DT = 1 / 60;
const BUILDS = {
  guardian: ['bright-pulse', 'bright-pulse', 'wide-lantern', 'heavy-lantern'],
  pyromancer: ['bright-pulse', 'bright-pulse', 'thorn-glow', 'thorn-glow'],
  shadowWalker: ['bright-pulse', 'bright-pulse', 'swift-dash', 'swift-dash'],
  stormkeeper: ['bright-pulse', 'bright-pulse', 'arc-web', 'arc-web'],
  emberReaper: ['bright-pulse', 'bright-pulse', 'comet-heart', 'ember-magnet'],
};

function runSeed(seed, grants, maxSeconds) {
  const g = new Game(seed);
  g.startGame();
  for (const id of grants) g.applyBoon(id);
  let hurts = 0, elapsed = 0, lowCharge = 0, lowChargeLast60 = 0;
  const hurtTimes = [];
  const samples = []; // every 5 s: {t, charge, hp, wave, enemies}
  for (let i = 0; i < maxSeconds * 60; i++) {
    if (g.state === 'boon') {
      const pick = ['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0];
      g.chooseBoon(pick);
      continue;
    }
    if (g.state !== 'playing') break;
    elapsed += DT;
    const p = g.player;
    if (p.charge < 25) {
      lowCharge += DT;
      if (elapsed > maxSeconds - 0) lowChargeLast60 += DT; // refined below from samples
    }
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
    for (const ev of g.drainEvents()) if (ev.type === 'hurt') { hurts++; hurtTimes.push(elapsed); }
    if (Math.abs(elapsed % 5) < DT / 2) samples.push({ t: +elapsed.toFixed(1), charge: Math.round(p.charge), hp: p.hp, wave: g.wave, enemies: g.enemies.length });
  }
  const last60 = samples.filter((s) => s.t > elapsed - 60);
  const lowLast60 = last60.filter((s) => s.charge < 25).length;
  const p = g.player;
  const nearestBrazier = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
  return {
    seed, survived: +elapsed.toFixed(1), state: g.state, wave: g.wave, kills: g.kills,
    hurts, finalCharge: Math.round(p.charge), finalHp: p.hp, lowCharge: +lowCharge.toFixed(1),
    ledger: { ...g.chargeLedger }, enemiesAtDeath: g.enemies.length,
    brazierDistAtDeath: Math.round(Math.hypot(nearestBrazier.x - p.x, nearestBrazier.y - p.y)),
    lowLast60: `${lowLast60}/${last60.length}`, lastSamples: samples.slice(-4),
    hurtBurstLast30: hurtTimes.filter((t) => t > elapsed - 30).length,
  };
}

for (const [name, grants] of Object.entries(BUILDS)) {
  for (const s of [1, 7, 42]) {
    const r = runSeed(s, grants, 900);
    console.log(`${name} seed=${s} survived=${r.survived}s state=${r.state} wave=${r.wave} kills=${r.kills} hurts=${r.hurts} finalCharge=${r.finalCharge} finalHp=${r.finalHp} lowCharge=${r.lowCharge}s ledger=${JSON.stringify(r.ledger)} enemies=${r.enemiesAtDeath} brazierDist=${r.brazierDistAtDeath} lowLast60=${r.lowLast60} hurtsLast30=${r.hurtBurstLast30} last=${JSON.stringify(r.lastSamples)}`);
  }
}
