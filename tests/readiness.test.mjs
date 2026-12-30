import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, pulseStatus, pulseResourceReady, dashStatus, dashResourceReady, hasPulseTarget } from '../src/game/game.js';
import { PULSE_COST, PULSE_COOLDOWN, LANTERN_DRAIN_PER_SEC } from '../src/game/constants.js';

// Q11: the pure readiness checks shared by the simulation gates and the
// displayed statuses. Boundaries are exact: cooldown 0 / charge == cost /
// range == radius + body radius are ready; one epsilon past is not.
const DT = 1 / 60;
const DRAIN = LANTERN_DRAIN_PER_SEC * DT;

test('Q11 pulseStatus: cooldown beats charge, charge == cost is ready', () => {
  assert.equal(pulseStatus({ pulseCd: 0.001, charge: 100 }), 'cooldown');
  assert.equal(pulseStatus({ pulseCd: PULSE_COOLDOWN, charge: 0 }), 'cooldown');
  assert.equal(pulseStatus({ pulseCd: 0, charge: PULSE_COST }), 'ready');
  assert.equal(pulseStatus({ pulseCd: 0, charge: PULSE_COST - 0.001 }), 'charge');
  assert.equal(pulseStatus({ pulseCd: 0, charge: 0 }), 'charge');
  assert.equal(pulseResourceReady({ pulseCd: 0, charge: PULSE_COST }), true);
  assert.equal(pulseResourceReady({ pulseCd: 0.001, charge: PULSE_COST }), false);
});

test('Q11 dashStatus: dashing counts as cooldown even if dashCd decayed', () => {
  assert.equal(dashStatus({ dashCd: 0.001, dashTime: 0 }), 'cooldown');
  assert.equal(dashStatus({ dashCd: 0, dashTime: 0.1 }), 'cooldown');
  assert.equal(dashStatus({ dashCd: 0, dashTime: 0 }), 'ready');
  assert.equal(dashResourceReady({ dashCd: 0, dashTime: 0 }), true);
  assert.equal(dashResourceReady({ dashCd: 0, dashTime: 0.1 }), false);
});

test('Q11 hasPulseTarget: exact range edge, dead and shielded excluded', () => {
  const p = { x: 480, y: 300 };
  const at = (dx, extra = {}) => ({ x: p.x + dx, y: p.y, radius: 13, dead: false, ...extra });
  assert.equal(hasPulseTarget([at(80)], p, 67), true, 'dist == pulseRadius + radius');
  assert.equal(hasPulseTarget([at(80.001)], p, 67), false, 'one epsilon past the edge');
  assert.equal(hasPulseTarget([at(0, { dead: true })], p, 67), false);
  assert.equal(hasPulseTarget([at(10)], p, 67, () => true), false, 'shielded target');
  assert.equal(hasPulseTarget([at(10)], p, 67), true, 'default predicate is unshielded');
  assert.equal(hasPulseTarget([], p, 67), false);
});

test('Q11 readiness reads do not mutate frozen inputs', () => {
  const player = Object.freeze({ pulseCd: 0, dashCd: 0, dashTime: 0, charge: PULSE_COST, x: 10, y: 10 });
  const enemies = Object.freeze([Object.freeze({ x: 20, y: 10, radius: 13, dead: false })]);
  const before = JSON.stringify({ player, enemies });
  assert.equal(pulseStatus(player), 'ready');
  assert.equal(dashStatus(player), 'ready');
  assert.equal(hasPulseTarget(enemies, player, 67), true);
  assert.equal(JSON.stringify({ player, enemies }), before, 'reads leave inputs untouched');
});

const fresh = ({ charge = 100, pulseCd = 0 } = {}) => {
  const g = new Game(31);
  g.startGame();
  g.spawnQueue = [];
  for (const k of Object.keys(g.player)) if (k.endsWith('Cd')) g.player[k] = 99;
  g.player.pulseCd = pulseCd;
  g.player.dashCd = 0;
  g.player.dashTime = 0;
  g.player.charge = charge;
  return g;
};
const mk = (g, dx, hp = 99) => ({ type: 'shade', x: g.player.x + dx, y: g.player.y, radius: 13, hp, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });

test('Q11 update fires the pulse at exactly pulseRadius + body radius', () => {
  const g = fresh();
  const edge = g.derivedStats().pulseRadius + 13;
  g.enemies.push(mk(g, edge));
  g.update(DT, {});
  assert.ok(g.drainEvents().some((e) => e.type === 'pulse'), 'enemy on the edge is a pulse target');
});

test('Q11 update skips the pulse one epsilon past the range edge', () => {
  const g = fresh();
  g.enemies.push(mk(g, g.derivedStats().pulseRadius + 13.001));
  g.update(DT, {});
  assert.ok(!g.drainEvents().some((e) => e.type === 'pulse'), 'out-of-range enemy must not trigger the pulse');
});

test('Q11 update pulse charge boundary: at cost after drain fires, below does not', () => {
  const setup = (charge) => {
    const g = fresh({ charge });
    g.enemies.push(mk(g, 60));
    g.update(DT, {});
    return g;
  };
  assert.ok(setup(PULSE_COST + DRAIN + 0.001).drainEvents().some((e) => e.type === 'pulse'));
  assert.ok(!setup(PULSE_COST + DRAIN - 0.001).drainEvents().some((e) => e.type === 'pulse'));
});

test('Q11 doDash gate uses the shared readiness check', () => {
  const g = fresh();
  assert.equal(g.doDash(1, 0), true);
  const g2 = fresh();
  g2.player.dashCd = 0;
  g2.player.dashTime = 0.1;
  assert.equal(g2.doDash(1, 0), false, 'still dashing is not ready');
  assert.equal(g2.player.dashTime, 0.1, 'failed gate leaves dash state untouched');
});
