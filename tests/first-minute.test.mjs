import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, BRAZIERS, pulseStatus } from '../src/game/game.js';

// Q55: fresh evidence outside the ring family — the first minute.
// Measurement-only probe (scripts/first-minute-q55-probe.mjs), standard
// smoke-test bot (flee nearest enemy, seek nearest brazier below 25%
// charge, pulse+dash every step, first boon offered), seeds 1-20 x
// 60 s at 60 Hz, default pool: first boon 11.0-26.0 s (median 20.3),
// every seed reaches wave 3, 0 deaths, pulse charge-gated median 0.4%
// (max 2.6%), at most 6 steps at charge 0, 6-10 pulses per run.
// A flee-only variant with no brazier seeking measured charge-gated
// ~63% with 12/20 deaths — that is the missing brazier policy, not
// the game, so no balance change was made. This test pins the healthy
// first-minute invariants with margin over the measured values.
const DT = 1 / 60;

function runSeed(seed, maxSeconds = 60) {
  const g = new Game(seed);
  g.startGame();
  let elapsed = 0, firstBoon = null, chargeGated = 0, zeroChargeSteps = 0, pulses = 0;
  for (let i = 0; i < maxSeconds * 60; i++) {
    if (g.state === 'boon') {
      if (firstBoon === null) firstBoon = Number(elapsed.toFixed(1));
      g.chooseBoon(g.offeredBoons[0]);
      continue;
    }
    if (g.state !== 'playing') break;
    elapsed += DT;
    const p = g.player;
    if (pulseStatus(p) === 'charge') chargeGated++;
    if (p.charge <= 0) zeroChargeSteps++;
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
    for (const ev of g.drainEvents()) if (ev.type === 'pulse') pulses++;
  }
  return { seed, firstBoon, wave: g.wave, state: g.state, chargeGatedPct: 100 * chargeGated / 3600, zeroChargeSteps, pulses };
}

test('Q55 first minute: wave 1 clears, charge rarely gates the pulse, no deaths', () => {
  const runs = Array.from({ length: 20 }, (_, i) => runSeed(i + 1));
  for (const r of runs) {
    assert.equal(r.state, 'playing', `seed ${r.seed}: still playing at 60 s`);
    assert.ok(r.firstBoon !== null && r.firstBoon <= 30, `seed ${r.seed}: first boon at ${r.firstBoon}s`);
    assert.ok(r.wave >= 3, `seed ${r.seed}: wave ${r.wave} by 60 s`);
    assert.ok(r.chargeGatedPct <= 5, `seed ${r.seed}: charge-gated ${r.chargeGatedPct.toFixed(1)}%`);
    assert.ok(r.zeroChargeSteps <= 30, `seed ${r.seed}: ${r.zeroChargeSteps} zero-charge steps`);
    assert.ok(r.pulses >= 4, `seed ${r.seed}: ${r.pulses} pulses`);
  }
  const sorted = [...runs.map((r) => r.firstBoon)].sort((a, b) => a - b);
  assert.ok(sorted[Math.floor(sorted.length / 2)] <= 25, 'median first boon within 25 s');
});
