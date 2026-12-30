import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { activeSynergies, synergyCompletes } from '../src/game/boons.js';
import { SYNERGY_GUARDIAN_SLOW_MULT } from '../src/game/constants.js';

const step = (g, n, input = {}) => { for (let i = 0; i < n; i++) g.update(1 / 60, input); };

test('Guardian: light-fear slow strengthens only with both radius and control boons', () => {
  const g = new Game(19);
  assert.ok(Math.abs(g.lightSlowFactor() - 0.45) < 1e-9, 'no boons: base slow');
  g.applyBoon('wide-lantern');
  assert.ok(Math.abs(g.lightSlowFactor() - 0.45) < 1e-9, 'radius alone: unchanged');
  g.applyBoon('heavy-lantern');
  assert.ok(Math.abs(g.lightSlowFactor() - 0.45 * SYNERGY_GUARDIAN_SLOW_MULT) < 1e-9, 'both: strengthened');
  const onlyHeavy = new Game(19);
  onlyHeavy.applyBoon('heavy-lantern');
  assert.ok(Math.abs(onlyHeavy.lightSlowFactor() - 0.45) < 1e-9, 'control alone: unchanged');
  const stacked = new Game(19);
  stacked.applyBoon('wide-lantern'); stacked.applyBoon('wide-lantern'); stacked.applyBoon('heavy-lantern');
  assert.ok(Math.abs(stacked.lightSlowFactor() - 0.45 * SYNERGY_GUARDIAN_SLOW_MULT) < 1e-9, 'extra stacks do not deepen the synergy');
});

test('Guardian: strengthened slow applies on top of wave-tier weakening and cap', () => {
  const g = new Game(19);
  g.applyBoon('wide-lantern'); g.applyBoon('heavy-lantern');
  g.wave = 6;
  assert.ok(Math.abs(g.lightSlowFactor() - 0.55 * SYNERGY_GUARDIAN_SLOW_MULT) < 1e-9);
  g.wave = 41;
  assert.ok(Math.abs(g.lightSlowFactor() - 0.85 * SYNERGY_GUARDIAN_SLOW_MULT) < 1e-9, 'tier cap still applies before the multiplier');
});

test('Guardian: an enemy in the lantern closes more slowly with both boons', () => {
  const displacement = (grants) => {
    const g = new Game(20);
    g.startGame(); g.wave = 1; g.spawnQueue = [];
    g.setActiveAttacks([]);
    for (const id of grants) g.applyBoon(id);
    const e = { type: 'shade', x: g.player.x + 80, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 100, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 };
    g.enemies = [e];
    step(g, 30);
    return 80 - Math.abs(e.x - g.player.x);
  };
  assert.ok(Math.abs(displacement([]) - 22.5) < 1e-6, 'base: 100 * 0.45 * 0.5s');
  assert.ok(Math.abs(displacement(['wide-lantern', 'heavy-lantern']) - 22.5 * SYNERGY_GUARDIAN_SLOW_MULT) < 1e-6, 'Guardian: 20% slower close');
});

test('Guardian: synergy is registered and completes only on the second boon', () => {
  assert.deepEqual(activeSynergies({ 'wide-lantern': 1 }).map((s) => s.id), []);
  assert.ok(activeSynergies({ 'wide-lantern': 1, 'heavy-lantern': 1 }).some((s) => s.id === 'guardian'));
  assert.equal(synergyCompletes({ 'wide-lantern': 1 }, 'heavy-lantern')?.id, 'guardian');
  assert.equal(synergyCompletes({ 'heavy-lantern': 1 }, 'wide-lantern')?.id, 'guardian');
  assert.equal(synergyCompletes({}, 'wide-lantern'), null);
  assert.equal(synergyCompletes({ 'wide-lantern': 1, 'heavy-lantern': 1 }, 'wide-lantern'), null, 'already held: not a completion');
});
