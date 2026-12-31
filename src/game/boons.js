import { RARITY_WEIGHTS, EPIC_EVERY, LEGACY_POLYGON_UNLOCKS } from './constants.js';

// Q08: the nine per-shape polygon evolutions (Square/Hex/Octagon bands
// and Frame->Hexadecagon thin annuli) are one draft offer now —
// `sunpolygon`, which grows every polygon ring/band outer edge by its
// existing per-stack amount. Legacy ids stay readable: boonById()
// resolves them to the Sunpolygon entry and groupHeldBoons() folds
// their stacks into one entry, so old counts are never dropped.
export const LEGACY_POLYGON_BOONS = new Set(LEGACY_POLYGON_UNLOCKS);

// Boons are chosen 1-of-3 between waves. Stacking is allowed; each entry
// describes how Game.applyBoon() changes derived player stats.
export const BOONS = [
  { id: 'wide-lantern',   icon: '◉', name: 'Wide Lantern',    desc: '+25 lantern radius. Stacks have diminishing returns.', rarity: 'common' },
  { id: 'steady-flame',   icon: '♨', name: 'Steady Flame',    desc: '-30% lantern drain. Your light lasts longer.', rarity: 'common' },
  { id: 'swift-dash',     icon: '➤', name: 'Swift Dash',      desc: '-35% dash cooldown. At 25% light or below, walk 25% faster in the dark.', rarity: 'common' },
  { id: 'bright-pulse',   icon: '✦', name: 'Bright Pulse',    desc: '+40% pulse damage and +20% pulse radius. At 3 stacks evolves into Nova Heart: pulses leave a burning ring.', rarity: 'rare' },
  { id: 'ember-magnet',   icon: '☘', name: 'Ember Magnet',    desc: '+60% ember pickup radius. Stacks have diminishing returns.', rarity: 'common' },
  { id: 'thorn-glow',     icon: '✧', name: 'Thorn Glow',      desc: 'Enemies touching your light take 3 damage/sec. At 3 stacks evolves into Solar Halo: the burn reaches 50px beyond your lantern.', rarity: 'epic' },
  { id: 'vital-ember',    icon: '♥', name: 'Vital Ember',     desc: '+1 max health and heal 2 now.', rarity: 'common' },
  { id: 'heavy-lantern',  icon: '⬢', name: 'Heavy Lantern',   desc: 'Pulse knocks enemies much further back. Stacks have diminishing returns.', rarity: 'rare' },
  // Hearth unlocks (roadmap L-011): `unlock` names the META_UPGRADES entry
  // that must be bought before rollBoons() can offer the boon. The first
  // eight boons carry no `unlock`, so a fresh save offers exactly them.
  // All Hearth unlocks are Epic (roadmap L-013), as are the classic
  // Thorn Glow, so every pool has at least one Epic to guarantee.
  { id: 'glass-lantern',  icon: '◆', name: 'Glass Lantern',   desc: 'Pulses have a 25% chance to critically strike for double damage. Stacks have diminishing returns.', rarity: 'epic', unlock: 'glass-lantern' },
  { id: 'ember-greed',    icon: '✺', name: 'Ember Greed',     desc: 'At game over, earn bonus Ashes from your score: +1 per 100 score, scaled by stacks.', rarity: 'epic', unlock: 'ember-greed' },
  { id: 'echo-pulse',   icon: '◎', name: 'Echo Pulse',       desc: 'Pulses fire a delayed second nova for half damage at the pulse radius. Extra stacks fire it sooner. At 3 stacks evolves into Reverberation: pulses fire two echoes.', rarity: 'epic', unlock: 'echo-pulse' },
  { id: 'arc-web',      icon: '⌁', name: 'Arc Web',          desc: 'Chain Sparks arc to one more enemy per stack, cost less and hop further. Hops jump to the farthest enemy in range, and hops jumping 60px or more deal full damage instead of decaying, so spaced-out enemies take more.', rarity: 'epic', unlock: 'arc-web' },
  { id: 'ember-trail',  icon: '≋', name: 'Ember Trail',      desc: 'Dashes leave a lingering light trail that burns enemies crossing it. Extra stacks lengthen the trail.', rarity: 'epic', unlock: 'ember-trail' },
  { id: 'solar-crown',  icon: '♛', name: 'Solar Crown',      desc: 'Pulses hitting 3 or more enemies deal bonus damage to each of them. Stacks have diminishing returns.', rarity: 'epic', unlock: 'solar-crown' },
  { id: 'glass-bloom',  icon: '❀', name: 'Glass Bloom',      desc: 'Pulses charm blooms for 4s: they flee you, cannot touch you, and their blast spares you. Extra stacks lengthen the charm.', rarity: 'epic', unlock: 'glass-bloom' },
  { id: 'comet-heart',  icon: '☄', name: 'Comet Heart',      desc: 'Dash strikes deal bonus damage and knock enemies back further. Stacks have diminishing returns.', rarity: 'epic', unlock: 'comet-heart' },
  { id: 'deep-coat',    icon: '◍', name: 'Deep Coat',        desc: 'Dashes leave a light puddle at their end that slows enemies standing in it. Extra stacks lengthen the puddle.', rarity: 'epic', unlock: 'deep-coat' },
  { id: 'sunpiercer',   icon: '☀', name: 'Sunpiercer',       desc: 'Solar Lash strikes one more weakened enemy per stack, weakest first.', rarity: 'epic', unlock: 'sunpiercer' },
  { id: 'sunburst',     icon: '✴', name: 'Sunburst',         desc: 'Flare cones widen by 0.12 rad per stack.', rarity: 'epic', unlock: 'sunburst' },
  { id: 'counterflare', icon: '✹', name: 'Counterflare',     desc: 'Ember Reprisal burst radius grows by 25px per stack.', rarity: 'epic', unlock: 'counterflare' },
  { id: 'sunlance',     icon: '➔', name: 'Sunlance',         desc: 'Radiant Lance corridor widens by 8px per stack.', rarity: 'epic', unlock: 'sunlance' },
  { id: 'sunshower',    icon: '☔', name: 'Sunshower',        desc: 'Sunfall splash radius grows by 15px per stack.', rarity: 'epic', unlock: 'sunshower' },
  { id: 'suntether',    icon: '⛓', name: 'Suntether',        desc: 'Lantern Tether range grows by 20px and pull by 8px per stack.', rarity: 'epic', unlock: 'suntether' },
  { id: 'sunsnipe',     icon: '⌖', name: 'Sunsnipe',         desc: 'Sunshot range grows by 30px per stack.', rarity: 'epic', unlock: 'sunsnipe' },
  { id: 'sunjavelin',   icon: '➤', name: 'Sunjavelin',       desc: 'Ember Javelin range grows by 30px and speed by 60 per stack.', rarity: 'epic', unlock: 'sunjavelin' },
  { id: 'sunring',      icon: '◍', name: 'Sunring',           desc: 'Radiant Ring range grows by 20px per stack.', rarity: 'epic', unlock: 'sunring' },
  { id: 'suncross',     icon: '✛', name: 'Suncross',          desc: 'Ember Cross arms widen by 4px per stack.', rarity: 'epic', unlock: 'suncross' },
  { id: 'sunbackdraft', icon: '↩', name: 'Sunbackdraft',      desc: 'Backdraft cone widens by 0.12 rad per stack.', rarity: 'epic', unlock: 'sunbackdraft' },
  { id: 'sunflank',     icon: '↔', name: 'Sunflank',          desc: 'Ember Flank cones widen by 0.12 rad per stack.', rarity: 'epic', unlock: 'sunflank' },
  { id: 'sunarc',       icon: '⌒', name: 'Sunarc',            desc: 'Ember Arc widens by 0.12 rad per stack.', rarity: 'epic', unlock: 'sunarc' },
  { id: 'sunx',         icon: '✕', name: 'Sunx',              desc: 'Ember X arms widen by 4px per stack.', rarity: 'epic', unlock: 'sunx' },
  { id: 'sunenvelop',   icon: '◎', name: 'Sunenvelop',        desc: 'Ember Envelop range grows by 20px per stack.', rarity: 'epic', unlock: 'sunenvelop' },
  { id: 'sunbreaker',   icon: '⚒', name: 'Sunbreaker',        desc: 'Lantern Breaker damage grows by 1 per stack.', rarity: 'epic', unlock: 'sunbreaker' },
  { id: 'sunfarfall',   icon: '✧', name: 'Sunfarfall',        desc: 'Ember Farfall splash radius grows by 15px per stack.', rarity: 'epic', unlock: 'sunfarfall' },
  { id: 'sunscour',     icon: '✦', name: 'Sunscour',          desc: 'Ember Scour range grows by 20px per stack.', rarity: 'epic', unlock: 'sunscour' },
  { id: 'suntail',      icon: '◀', name: 'Suntail',           desc: 'Ember Tail corridor widens by 4px per stack.', rarity: 'epic', unlock: 'suntail' },
  { id: 'sunwake',      icon: '◁', name: 'Sunwake',           desc: 'Ember Wake sector widens by 0.12 rad per stack.', rarity: 'epic', unlock: 'sunwake' },
  { id: 'sunpincer',    icon: '◃', name: 'Sunpincer',         desc: 'Ember Pincer cones widen by 0.12 rad per stack.', rarity: 'epic', unlock: 'sunpincer' },
  { id: 'sundiamond',   icon: '◇', name: 'Sundiamond',        desc: 'Ember Diamond band range grows by 20px per stack.', rarity: 'epic', unlock: 'sundiamond' },
  // Q08: one Sunpolygon offer replaces Sunsquare/Sunhex/Sunoctagon and
  // the six Frame->Tetradecagon thin-annulus evolutions below.
  { id: 'sunpolygon',   icon: '⬟', name: 'Sunpolygon',         desc: 'Every polygon ring and band outer edge grows per stack: bands by 20px, thin annuli by 15px.', rarity: 'epic', unlock: 'sunpolygon' },
  { id: 'sunshell',     icon: '○', name: 'Sunshell',           desc: 'Ember Shell outer edge grows by 15px per stack.', rarity: 'epic', unlock: 'sunshell' },
  { id: 'sunstar',      icon: '✶', name: 'Sunstar',            desc: 'Ember Star spokes widen by 4px per stack.', rarity: 'epic', unlock: 'sunstar' },
  { id: 'sunrhombus',   icon: '◈', name: 'Sunrhombus',         desc: 'Ember Rhombus outer edge grows by 15px per stack.', rarity: 'epic', unlock: 'sunrhombus' },
  { id: 'suncrescent',  icon: '☾', name: 'Suncrescent',        desc: 'Ember Crescent outer edge grows by 15px per stack.', rarity: 'epic', unlock: 'suncrescent' },
  { id: 'suneclipse',   icon: '◐', name: 'Suneclipse',         desc: 'Ember Eclipse outer edge grows by 15px per stack.', rarity: 'epic', unlock: 'suneclipse' },
  { id: 'sundiagonal',  icon: '╲', name: 'Sundiagonal',        desc: 'Ember Diagonal outer edge grows by 15px per stack.', rarity: 'epic', unlock: 'sundiagonal' },
  { id: 'sunbroadside', icon: '⊥', name: 'Sunbroadside',       desc: 'Ember Broadside outer edge grows by 15px per stack.', rarity: 'epic', unlock: 'sunbroadside' },
];

export function boonById(id) {
  // Q08: retired per-shape polygon ids resolve to the consolidated
  // Sunpolygon entry so old ids stay readable wherever they surface.
  if (LEGACY_POLYGON_BOONS.has(id)) return BOONS.find((b) => b.id === 'sunpolygon') ?? null;
  return BOONS.find((b) => b.id === id) ?? null;
}

// Pause detail (Q02): group held boons by purpose so the player can see
// what the build does at a glance, instead of a flat stack list. Pure and
// DOM-free: returns [{ id, title, items: [{ boon, stacks }] }] in a fixed
// order, skipping empty groups and unknown ids. Every `sun*` boon is an
// auto-attack evolution; the rest map by prefix / explicit id.
const BOON_GROUPS = [
  { id: 'lantern', title: 'Lantern & pulse', ids: new Set(['wide-lantern', 'steady-flame', 'bright-pulse', 'heavy-lantern', 'glass-lantern', 'echo-pulse', 'solar-crown', 'glass-bloom']) },
  { id: 'dash', title: 'Dash & movement', ids: new Set(['swift-dash', 'comet-heart', 'ember-trail', 'deep-coat']) },
  { id: 'burn', title: 'Burns & pickups', ids: new Set(['thorn-glow', 'ember-magnet']) },
  { id: 'survival', title: 'Survival & rewards', ids: new Set(['vital-ember', 'ember-greed']) },
];
export const BOON_GROUP_TITLES = Object.fromEntries(BOON_GROUPS.map((g) => [g.id, g.title]));

export function groupHeldBoons(counts) {
  // Q08: fold retired per-shape polygon stacks into one Sunpolygon
  // entry before lookup, so a run holding e.g. sunframe + sunhexring
  // shows a single Sunpolygon ×2 instead of two duplicate names.
  const folded = {};
  for (const [id, n] of Object.entries(counts ?? {})) {
    if ((n ?? 0) > 0) folded[LEGACY_POLYGON_BOONS.has(id) ? 'sunpolygon' : id] = (folded[LEGACY_POLYGON_BOONS.has(id) ? 'sunpolygon' : id] ?? 0) + n;
  }
  const held = Object.entries(folded)
    .map(([id, stacks]) => ({ boon: boonById(id), stacks }))
    .filter((entry) => entry.boon);
  const byGroup = new Map(BOON_GROUPS.map((g) => [g.id, []]));
  const evolutions = [];
  const other = [];
  for (const entry of held) {
    const group = BOON_GROUPS.find((g) => g.ids.has(entry.boon.id));
    if (group) byGroup.get(group.id).push(entry);
    else if (entry.boon.id.startsWith('sun')) evolutions.push(entry);
    else other.push(entry);
  }
  const groups = BOON_GROUPS
    .filter((g) => byGroup.get(g.id).length)
    .map((g) => ({ id: g.id, title: g.title, items: byGroup.get(g.id) }));
  if (evolutions.length) groups.push({ id: 'evolutions', title: 'Auto-attack evolutions', items: evolutions });
  if (other.length) groups.push({ id: 'other', title: 'Other boons', items: other });
  return groups;
}

// Synergy pairs (roadmap L-015): holding every boon in a pair activates
// the named synergy; the bonus itself lives in Game.derivedStats() via
// the SYNERGY_* constants. One stack of each is enough.
export const SYNERGIES = [
  { id: 'sun-aura',   name: 'Sun Aura',   boons: ['thorn-glow', 'wide-lantern'],   desc: 'Thorn Glow burns +1 damage/sec.' },
  { id: 'comet-dash', name: 'Comet Dash', boons: ['comet-heart', 'swift-dash'],    desc: 'Dash strikes deal +0.5 bonus damage.' },
  { id: 'guardian',   name: 'Guardian',   boons: ['wide-lantern', 'heavy-lantern'], desc: 'Enemies inside your lantern move 20% slower.' },
  { id: 'ember-reaper', name: 'Ember Reaper', boons: ['comet-heart', 'ember-magnet'], desc: 'Dash kills always drop an ember, up to 2 bonus embers per dash.' },
];

export function activeSynergies(counts) {
  return SYNERGIES.filter((s) => s.boons.every((id) => (counts[id] ?? 0) > 0));
}

// The synergy picking `id` would newly complete, or null: true when the
// pick takes the last missing pair member from inactive to active.
export function synergyCompletes(counts, id) {
  return SYNERGIES.find((s) => s.boons.includes(id)
    && (counts[id] ?? 0) === 0
    && s.boons.every((other) => other === id || (counts[other] ?? 0) > 0)) ?? null;
}

// Only these two boons directly increase damage dealt. (Heavy Lantern
// only adds knockback; Swift Dash only enables more dash strikes.)
const DAMAGING_BOONS = ['bright-pulse', 'thorn-glow'];

function pickUnused(rng, candidates, rolled) {
  const free = candidates.filter((id) => !rolled.includes(id));
  return free[Math.floor(rng() * free.length)];
}

// Weighted sampling without replacement (Efraimidis–Spirakis keys):
// one RNG draw per pool member, sorted by key, first `size` win. Common
// boons win more often than Epic ones; distinctness is structural.
function weightedRoll(rng, pool, size) {
  return [...pool]
    .map((b) => ({ id: b.id, key: Math.pow(rng(), 1 / (RARITY_WEIGHTS[b.rarity] ?? 1)) }))
    .sort((a, b) => b.key - a.key)
    .slice(0, size)
    .map((entry) => entry.id);
}

export function rollBoons(rng, count = 3, unlocked = [], draft = 1) {
  // Unlock-gated boons (L-011) enter the pool only when the caller passes
  // their unlock id (an array or a Set). Filtering before the roll keeps
  // a fresh save's pool to the classic eight.
  const unlockedIds = unlocked instanceof Set ? [...unlocked] : [...(unlocked ?? [])];
  const pool = BOONS.filter((b) => !b.unlock || unlockedIds.includes(b.unlock));
  const size = Math.max(1, Math.min(count, pool.length));
  const rolled = weightedRoll(rng, pool, size);
  if (size < 2) return rolled;
  // Every EPIC_EVERY-th draft guarantees one Epic slot: swap one in for
  // the last pick of an Epic-less roll, leaving other rolls untouched.
  const epics = pool.filter((b) => b.rarity === 'epic').map((b) => b.id);
  if (epics.length && draft % EPIC_EVERY === 0 && !rolled.some((id) => epics.includes(id))) {
    rolled[rolled.length - 1] = pickUnused(rng, epics, rolled.slice(0, -1));
  }
  // Guarantee a damaging option: an unweighted roll offered none in
  // ~36% of 3-boon rolls, forcing a survival pick regardless of build.
  // Replace the last non-Epic pick so the Epic guarantee above stands.
  if (!rolled.some((id) => DAMAGING_BOONS.includes(id))) {
    let idx = [...rolled].reverse().findIndex((id) => !epics.includes(id));
    if (idx < 0) idx = 0; // all-Epic roll: still leaves an Epic behind
    const slot = rolled.length - 1 - idx;
    rolled[slot] = pickUnused(rng, DAMAGING_BOONS, rolled.filter((_, i) => i !== slot));
  }
  return rolled;
}
