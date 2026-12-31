import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { activeSynergies, synergyCompletes } from '../src/game/boons.js';
import { EMBER_CHARGE_VALUE, EMBER_REAPER_MAX_PER_DASH, ELITE_EMBER_DROPS } from '../src/game/constants.js';

const DT = 1 / 60;
// Dash east for one step with all auto-attacks disabled. Enemies sit 10px
// east of the player, already inside strike range, so every one is struck
// on the first dash step. rng defaults to 0.99 (above the 55% normal drop
// roll) so Ember Reaper bonus embers are counted exactly.
function fresh(grants, rngValue = 0.99) {
  const g = new Game(31);
  g.startGame();
  g.spawnQueue = [];
  g.setActiveAttacks([]);
  g.rng = () => rngValue;
  for (const id of grants) g.applyBoon(id);
  g.player.x = 480;
  g.player.y = 300;
  g.player.charge = 100;
  g.player.dashCd = 0;
  g.player.dashTime = 0;
  return g;
}
const mk = (g, hp, elite = false) => ({
  type: 'shade', x: g.player.x + 10, y: g.player.y, radius: 13, hp, maxHp: hp,
  speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0, elite,
});

test('Ember Reaper: a dash kill drops an ember only with Comet Heart + Ember Magnet', () => {
  let g = fresh(['comet-heart', 'ember-magnet']);
  assert.equal(g.derivedStats().emberReaper, true);
  g.enemies.push(mk(g, 1));
  g.update(DT, { dx: 1, dy: 0, dash: true });
  assert.equal(g.kills, 1, 'dash strike killed the shade');
  assert.equal(g.embers.length, 1, 'dash kill reaped one ember');
  assert.equal(g.embers[0].value, EMBER_CHARGE_VALUE, 'reaped ember uses the standard charge value');
  assert.equal(g.player.dashEmberBonus, 1);
  // Either boon alone: no synergy, normal drop roll suppressed by rng.
  for (const grants of [['comet-heart'], ['ember-magnet'], []]) {
    g = fresh(grants);
    assert.equal(g.derivedStats().emberReaper, false, `${grants.join('+') || 'none'}: emberReaper off`);
    g.enemies.push(mk(g, 1));
    g.update(DT, { dx: 1, dy: 0, dash: true });
    assert.equal(g.kills, 1);
    assert.equal(g.embers.length, 0, `${grants.join('+') || 'none'}: no reaped ember`);
  }
});

test('Ember Reaper: bonus embers are capped per dash', () => {
  assert.equal(EMBER_REAPER_MAX_PER_DASH, 2);
  const g = fresh(['comet-heart', 'ember-magnet']);
  for (let i = 0; i < 4; i++) g.enemies.push(mk(g, 1));
  g.update(DT, { dx: 1, dy: 0, dash: true });
  assert.equal(g.kills, 4, 'all four shades struck and killed');
  assert.equal(g.embers.length, EMBER_REAPER_MAX_PER_DASH, 'four kills reap at most two embers');
  assert.equal(g.player.dashEmberBonus, EMBER_REAPER_MAX_PER_DASH);
});

test('Ember Reaper: misses and non-lethal strikes reap nothing', () => {
  let g = fresh(['comet-heart', 'ember-magnet']);
  g.enemies.push(mk(g, 99));
  g.update(DT, { dx: 1, dy: 0, dash: true });
  assert.equal(g.kills, 0, 'strike landed but did not kill');
  assert.equal(g.embers.length, 0, 'non-lethal strike reaps nothing');
  g = fresh(['comet-heart', 'ember-magnet']);
  g.update(DT, { dx: 1, dy: 0, dash: true });
  assert.equal(g.embers.length, 0, 'dash through empty air reaps nothing');
});

test('Ember Reaper: a kill whose normal drop fired gets exactly one ember', () => {
  const g = fresh(['comet-heart', 'ember-magnet'], 0); // below the drop roll
  g.enemies.push(mk(g, 1));
  g.update(DT, { dx: 1, dy: 0, dash: true });
  assert.equal(g.kills, 1);
  assert.equal(g.embers.length, 1, 'normal drop fires, so no bonus ember is added on top');
  assert.equal(g.player.dashEmberBonus, 0);
});

test('Ember Reaper: elite dash kills keep their own drops, no bonus', () => {
  const g = fresh(['comet-heart', 'ember-magnet']);
  g.enemies.push(mk(g, 1, true));
  g.update(DT, { dx: 1, dy: 0, dash: true });
  assert.equal(g.kills, 1);
  assert.equal(g.embers.length, ELITE_EMBER_DROPS, 'elite drops unchanged');
  assert.equal(g.player.dashEmberBonus, 0);
});

test('Ember Reaper: the per-dash budget refills on the next dash', () => {
  const g = fresh(['comet-heart', 'ember-magnet']);
  // A distant survivor keeps the wave open so the second dash can run.
  g.enemies.push({ type: 'shade', x: 100, y: 100, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  g.enemies.push(mk(g, 1));
  g.update(DT, { dx: 1, dy: 0, dash: true });
  assert.equal(g.embers.length, 1);
  // Reset the dash gates only; the bonus budget must reset with doDash().
  g.player.dashCd = 0;
  g.player.dashTime = 0;
  g.enemies.push(mk(g, 1));
  g.update(DT, { dx: 1, dy: 0, dash: true });
  assert.equal(g.kills, 2);
  // The first ember may already have been magnet-pulled into the player
  // by the second step, so assert the refilled budget instead of a count.
  assert.equal(g.player.dashEmberBonus, 1, 'second dash reaps again from a fresh budget');
});

test('Ember Reaper: registered as a synergy completing on the second boon', () => {
  assert.ok(activeSynergies({ 'comet-heart': 1, 'ember-magnet': 1 }).some((s) => s.id === 'ember-reaper'));
  assert.equal(activeSynergies({ 'comet-heart': 1 }).length, 0);
  assert.equal(synergyCompletes({ 'ember-magnet': 1 }, 'comet-heart')?.id, 'ember-reaper');
  assert.equal(synergyCompletes({ 'comet-heart': 1 }, 'ember-magnet')?.id, 'ember-reaper');
});
