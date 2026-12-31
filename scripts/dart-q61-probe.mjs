import { Game } from '../src/game/game.js';

const step = (g, n, input = {}) => { for (let i = 0; i < n; i++) g.update(1 / 60, input); };

function run(policy) {
  const g = new Game(31);
  g.startGame();
  g.spawnQueue = [];
  g.setActiveAttacks([]);
  const e = {
    type: 'dart', x: g.player.x + 120, y: g.player.y, radius: 11,
    hp: 99, maxHp: 99, speed: 90, damage: 1, seed: 0, spawnGrace: 0,
    touchCd: 0, dashHitId: 0, dartPhase: 0, dartTimer: 0.001, dartDx: 1, dartDy: 0,
  };
  g.enemies = [e];
  const startHp = g.player.hp;
  for (let i = 0; i < 180; i++) {
    const input = policy(i) ? { dy: -1 } : {};
    g.update(1 / 60, input);
  }
  return {
    policy, hpLost: startHp - g.player.hp,
    dart: [Math.round(e.x), Math.round(e.y)], player: [Math.round(g.player.x), Math.round(g.player.y)],
  };
}

console.log('stationary        ', run(() => false));
console.log('sidestep wind-up  ', run((i) => i < 36));
console.log('sidestep throughout', run(() => true));
console.log('sidestep after lock', run((i) => i >= 37));
