import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { CONTACT_INVULN, FRAME_COST, LANTERN_DRAIN_PER_SEC, LEECH_CONTACT_CHARGE_DRAIN, PULSE_COST } from '../src/game/constants.js';

const DT = 1 / 60;
const shade = (g, dx, dy) => ({
  type: 'shade', x: g.player.x + dx, y: g.player.y + dy, radius: 13, hp: 99,
  maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
});

test('Q18: automatic spend is attributed to the attack that fired', () => {
  const g = new Game(1); g.startGame(); g.spawnQueue = [];
  g.enemies.push(shade(g, 50, 0));
  assert.equal(g.doPulse(), true);
  assert.equal(g.chargeLedger.attack, PULSE_COST);
  assert.deepEqual(g.lastChargeLoss, { kind: 'attack', amount: PULSE_COST, attack: 'pulse', label: 'pulse' });
  assert.equal(g.chargeLedger.contact, 0);
  assert.equal(g.chargeLedger.drain, 0);
  assert.equal(g.doPulse(), false, 'pulse on cooldown');
  assert.equal(g.chargeLedger.attack, PULSE_COST, 'failed gate spends nothing');

  g.player.pulseCd = 1; g.player.charge = 100;
  g.enemies = [shade(g, 160, 0), shade(g, -160, 0)];
  assert.equal(g.doEmberFrame(), true);
  assert.equal(g.chargeLedger.attack, PULSE_COST + FRAME_COST);
  assert.deepEqual(g.lastChargeLoss, { kind: 'attack', amount: FRAME_COST, attack: 'frame', label: 'frame' });
});

test('Q18: passive drain accrues separately and never overwrites a major loss', () => {
  const g = new Game(7); g.startGame(); g.wave = 1; g.enemies = [];
  // Leave the spawn queue populated: an empty field would end the wave
  // on the first step, before any drain could accrue.
  g.setActiveAttacks([]);
  g.player.charge = 100;
  for (let i = 0; i < 30; i++) g.update(DT, {});
  assert.ok(Math.abs(g.chargeLedger.drain - LANTERN_DRAIN_PER_SEC * 0.5) < 1e-9, `drain ledger ${g.chargeLedger.drain}`);
  assert.equal(g.chargeLedger.attack, 0);
  assert.equal(g.chargeLedger.contact, 0);
  assert.equal(g.lastChargeLoss, null, 'drain alone names no major loss');

  g.enemies.push(shade(g, 50, 0));
  g.player.charge = 100; g.player.pulseCd = 0;
  assert.equal(g.doPulse(), true);
  g.update(DT, {});
  assert.equal(g.lastChargeLoss.kind, 'attack', 'next tick of drain keeps the pulse as last major loss');
  assert.equal(g.lastChargeLoss.attack, 'pulse');
  assert.ok(g.chargeLedger.drain > LANTERN_DRAIN_PER_SEC * 0.5, 'drain still accrues after the fire');
});

test('Q18: contact hits are attributed, including leech drain and the charge floor', () => {
  const g = new Game(3); g.startGame(); g.setActiveAttacks([]);
  g.player.charge = 50;
  assert.equal(g.hurtPlayer(1, g.player.x - 10, g.player.y), true);
  assert.equal(g.player.charge, 42);
  assert.equal(g.chargeLedger.contact, 8);
  assert.deepEqual(g.lastChargeLoss, { kind: 'contact', amount: 8, attack: null, label: 'hit' });

  g.player.invuln = 0; g.player.charge = 50;
  assert.equal(g.hurtPlayer(1, g.player.x - 10, g.player.y, LEECH_CONTACT_CHARGE_DRAIN), true);
  assert.equal(g.player.charge, 30, 'leech costs the base 8 plus its extra drain');
  assert.equal(g.chargeLedger.contact, 8 + 8 + LEECH_CONTACT_CHARGE_DRAIN);
  assert.equal(g.lastChargeLoss.amount, 8 + LEECH_CONTACT_CHARGE_DRAIN);

  g.player.invuln = 0; g.player.charge = 5;
  assert.equal(g.hurtPlayer(1, g.player.x - 10, g.player.y), true);
  assert.equal(g.player.charge, 0);
  assert.equal(g.lastChargeLoss.amount, 5, 'floored hit counts only the charge actually lost');

  const ledgerBefore = g.chargeLedger.contact;
  g.player.invuln = 1;
  assert.equal(g.hurtPlayer(1, g.player.x - 10, g.player.y), false, 'invulnerable: no hit');
  assert.equal(g.chargeLedger.contact, ledgerBefore, 'blocked hit spends nothing');
});

test('Q34: hurt bursts are capped by CONTACT_INVULN, not by hit count', () => {
  // Q34 probe: long-run deaths are mostly steady attrition (median
  // final-30s hurts 2 of 5, intervals tens of seconds); the clustered
  // deaths are hits spaced by invulnerability expiry while surrounded.
  // Pin the cap directly: back-to-back hits land exactly once, set
  // invuln to CONTACT_INVULN, and the next hit lands only after decay.
  const g = new Game(11); g.startGame(); g.setActiveAttacks([]);
  g.player.hp = 6; g.player.charge = 100; g.player.invuln = 0; g.player.dashTime = 0;
  assert.equal(g.hurtPlayer(1, g.player.x - 10, g.player.y), true);
  assert.equal(g.player.hp, 5);
  assert.equal(g.player.charge, 92);
  assert.ok(Math.abs(g.player.invuln - CONTACT_INVULN) < 1e-9, 'landed hit sets invuln to CONTACT_INVULN');
  for (let i = 0; i < 3; i++) {
    assert.equal(g.hurtPlayer(1, g.player.x - 10, g.player.y), false, 'no hit lands inside the invulnerability window');
  }
  assert.equal(g.player.hp, 5, 'burst attempts cost no further HP');
  assert.equal(g.player.charge, 92, 'burst attempts cost no further charge');

  g.enemies.push(shade(g, 400, 0)); // speed-0 shade, far away, keeps the wave open
  for (let i = 0; i < 30; i++) g.update(DT, {});
  assert.ok(g.player.invuln > 0, 'invuln still active mid-window');
  assert.equal(g.hurtPlayer(1, g.player.x - 10, g.player.y), false);
  for (let i = 0; i < 30; i++) g.update(DT, {});
  assert.ok(g.player.invuln <= 0, 'invuln decays through update()');
  assert.equal(g.hurtPlayer(1, g.player.x - 10, g.player.y), true, 'hit lands again once invulnerability expires');
  assert.equal(g.player.hp, 4);
});

test('Q18: reset() clears the ledger and last loss with the run', () => {
  const g = new Game(1); g.startGame(); g.spawnQueue = [];
  g.enemies.push(shade(g, 50, 0));
  assert.equal(g.doPulse(), true);
  g.startGame(7);
  assert.deepEqual(g.chargeLedger, { attack: 0, contact: 0, drain: 0 });
  assert.equal(g.lastChargeLoss, null);
});
