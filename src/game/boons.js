import { shuffle } from './rng.js';

// Boons are chosen 1-of-3 between waves. Stacking is allowed; each entry
// describes how Game.applyBoon() changes derived player stats.
export const BOONS = [
  { id: 'wide-lantern',   icon: '◉', name: 'Wide Lantern',    desc: '+25 lantern radius. Light pushes the dark back.' },
  { id: 'steady-flame',   icon: '♨', name: 'Steady Flame',    desc: '-30% lantern drain. Your light lasts longer.' },
  { id: 'swift-dash',     icon: '➤', name: 'Swift Dash',      desc: '-35% dash cooldown. Slip through the dark faster.' },
  { id: 'bright-pulse',   icon: '✦', name: 'Bright Pulse',    desc: '+40% pulse damage and +20% pulse radius.' },
  { id: 'ember-magnet',   icon: '☘', name: 'Ember Magnet',    desc: '+60% ember pickup radius.' },
  { id: 'thorn-glow',     icon: '✧', name: 'Thorn Glow',      desc: 'Enemies touching your light take 3 damage/sec.' },
  { id: 'vital-ember',    icon: '♥', name: 'Vital Ember',     desc: '+1 max health and heal 2 now.' },
  { id: 'heavy-lantern',  icon: '⬢', name: 'Heavy Lantern',   desc: 'Pulse knocks enemies much further back.' },
];

export function boonById(id) {
  return BOONS.find((b) => b.id === id) ?? null;
}

export function rollBoons(rng, count = 3) {
  return shuffle(rng, BOONS)
    .slice(0, Math.max(1, Math.min(count, BOONS.length)))
    .map((b) => b.id);
}
