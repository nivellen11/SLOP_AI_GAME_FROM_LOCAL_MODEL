// Q29 playtest (measurement only, no behaviour change).
// Part A (short comparison): seeds 1-20, 180 s each at 60 Hz.
// Part B (long runs): seeds 1, 7, 42, up to 900 s (15 min) each or death.
// Bot: flee nearest enemy, seek nearest brazier below 25% charge,
// pulse+dash every step; organic boon picks prefer bright-pulse /
// thorn-glow, else first offered (same policy as attack-redundancy).
// Equal spend: every build starts with bright-pulse x2 plus two
// build picks (4 grants). Human observations are NOT collected here;
// this is automation only. Usage: node scripts/playtest-q29.mjs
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
  const picks = {};
  let hurts = 0, emberPickups = 0, lowChargeSeconds = 0, firstBoonSeconds = null, elapsed = 0;
  for (let i = 0; i < maxSeconds * 60; i++) {
    if (g.state === 'boon') {
      if (firstBoonSeconds === null) firstBoonSeconds = Number(elapsed.toFixed(1));
      const pick = ['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id)) ?? g.offeredBoons[0];
      picks[pick] = (picks[pick] ?? 0) + 1;
      g.chooseBoon(pick);
      continue;
    }
    if (g.state !== 'playing') break;
    elapsed += DT;
    const p = g.player;
    if (p.charge < 25) lowChargeSeconds += DT;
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
    for (const ev of g.drainEvents()) {
      if (ev.type === 'hurt') hurts++;
      if (ev.type === 'ember') emberPickups++;
    }
  }
  return {
    seed, survivedSeconds: Number(elapsed.toFixed(1)), firstBoonSeconds,
    finalState: g.state, wave: g.wave, kills: g.kills, score: g.score,
    hurts, emberPickups, lowChargeSeconds: Number(lowChargeSeconds.toFixed(1)), picks,
  };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];

function summarise(label, runs) {
  const dominant = {};
  for (const r of runs) for (const [id, n] of Object.entries(r.picks)) dominant[id] = (dominant[id] ?? 0) + n;
  const top = Object.entries(dominant).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, n]) => `${id}:${n}`).join(' ');
  console.log(`${label}: deaths=${runs.filter((r) => r.finalState === 'gameover').length}/${runs.length} medianWave=${median(runs.map((r) => r.wave))} medianKills=${median(runs.map((r) => r.kills))} medianSurvival=${median(runs.map((r) => r.survivedSeconds))}s medianFirstBoon=${median(runs.map((r) => r.firstBoonSeconds ?? -1))}s medianLowCharge=${median(runs.map((r) => r.lowChargeSeconds))}s totalHurts=${runs.reduce((s, r) => s + r.hurts, 0)} totalEmbers=${runs.reduce((s, r) => s + r.emberPickups, 0)} topPicks=${top}`);
  for (const r of runs) console.log(`  seed=${r.seed} survived=${r.survivedSeconds}s firstBoon=${r.firstBoonSeconds}s state=${r.finalState} wave=${r.wave} kills=${r.kills} score=${r.score} hurts=${r.hurts} embers=${r.emberPickups} lowCharge=${r.lowChargeSeconds}s`);
}

for (const [name, grants] of Object.entries(BUILDS)) {
  summarise(`${name} short(seeds1-20,180s)`, Array.from({ length: 20 }, (_, i) => runSeed(i + 1, grants, 180)));
}
for (const [name, grants] of Object.entries(BUILDS)) {
  summarise(`${name} long(seeds1,7,42,900s)`, [1, 7, 42].map((s) => runSeed(s, grants, 900)));
}
