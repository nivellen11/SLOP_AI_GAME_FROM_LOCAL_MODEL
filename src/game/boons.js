import { shuffle } from './rng.js';

// Boons are chosen 1-of-3 between waves. Stacking is allowed; each entry
// describes how Game.applyBoon() changes derived player stats.
export const BOONS = [
  { id: 'wide-lantern',   icon: '◉', name: 'Wide Lantern',    desc: '+25 lantern radius. Stacks have diminishing returns.' },
  { id: 'steady-flame',   icon: '♨', name: 'Steady Flame',    desc: '-30% lantern drain. Your light lasts longer.' },
  { id: 'swift-dash',     icon: '➤', name: 'Swift Dash',      desc: '-35% dash cooldown. Slip through the dark faster.' },
  { id: 'bright-pulse',   icon: '✦', name: 'Bright Pulse',    desc: '+40% pulse damage and +20% pulse radius. Stacks have diminishing returns.' },
  { id: 'ember-magnet',   icon: '☘', name: 'Ember Magnet',    desc: '+60% ember pickup radius. Stacks have diminishing returns.' },
  { id: 'thorn-glow',     icon: '✧', name: 'Thorn Glow',      desc: 'Enemies touching your light take 3 damage/sec. Stacks have diminishing returns.' },
  { id: 'vital-ember',    icon: '♥', name: 'Vital Ember',     desc: '+1 max health and heal 2 now.' },
  { id: 'heavy-lantern',  icon: '⬢', name: 'Heavy Lantern',   desc: 'Pulse knocks enemies much further back. Stacks have diminishing returns.' },
  // Hearth unlocks (roadmap L-011): `unlock` names the META_UPGRADES entry
  // that must be bought before rollBoons() can offer the boon. The first
  // eight boons carry no `unlock`, so a fresh save offers exactly them.
  { id: 'glass-lantern',  icon: '◆', name: 'Glass Lantern',   desc: 'Pulses have a 25% chance to critically strike for double damage. Stacks have diminishing returns.', unlock: 'glass-lantern' },
  { id: 'ember-greed',    icon: '✺', name: 'Ember Greed',     desc: 'At game over, earn bonus Ashes from your score: +1 per 100 score, scaled by stacks.', unlock: 'ember-greed' },
  { id: 'echo-pulse',   icon: '◎', name: 'Echo Pulse',       desc: 'Pulses fire a delayed second nova for half damage at the pulse radius. Extra stacks fire it sooner.', unlock: 'echo-pulse' },
  { id: 'arc-web',      icon: '⌁', name: 'Arc Web',          desc: 'Chain Sparks arc to one more enemy per stack.', unlock: 'arc-web' },
  { id: 'ember-trail',  icon: '≋', name: 'Ember Trail',      desc: 'Dashes leave a lingering light trail that burns enemies crossing it. Extra stacks lengthen the trail.', unlock: 'ember-trail' },
];

export function boonById(id) {
  return BOONS.find((b) => b.id === id) ?? null;
}

// Only these two boons directly increase damage dealt. (Heavy Lantern
// only adds knockback; Swift Dash only enables more dash strikes.)
const DAMAGING_BOONS = ['bright-pulse', 'thorn-glow'];

export function rollBoons(rng, count = 3, unlocked = []) {
  // Unlock-gated boons (L-011) enter the pool only when the caller passes
  // their unlock id (an array or a Set). Filtering before the shuffle
  // keeps a fresh save's pool — and its RNG consumption — exactly as
  // before: the same eight boons in the same order.
  const unlockedIds = unlocked instanceof Set ? [...unlocked] : [...(unlocked ?? [])];
  const pool = BOONS.filter((b) => !b.unlock || unlockedIds.includes(b.unlock));
  const size = Math.max(1, Math.min(count, pool.length));
  const rolled = shuffle(rng, pool).slice(0, size).map((b) => b.id);
  // Guarantee a damaging option when the player is choosing between at
  // least two boons: an unmodified shuffle offered none in ~36% of
  // 3-boon rolls, forcing a survival pick regardless of build. Swap one
  // damaging boon in for the last pick of a damage-less roll, leaving
  // every other roll (including both-damaging ones) untouched.
  if (size >= 2 && !rolled.some((id) => DAMAGING_BOONS.includes(id))) {
    rolled[rolled.length - 1] = DAMAGING_BOONS[Math.floor(rng() * DAMAGING_BOONS.length)];
  }
  return rolled;
}
