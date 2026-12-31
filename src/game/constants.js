export const ARENA_W = 960;
export const ARENA_H = 600;

export const DESCENT_TILE = 48;
export const DESCENT_REVEAL_COST = 20;
export const DESCENT_REACH = 55;
export const DESCENT_NOTICE_TIME = 3;
export const DESCENT_ENTRY_DELAY = 0.8;
export const DESCENT_CHAMBERS = [
  { id: 'scriptorium', title: 'The Scriptorium', tile: [50, 3], wave: 1, enemies: ['shade', 'shade', 'shade', 'shade'] },
];
export const COURTYARD = {
  cols: 68, rows: 17, start: [7, 8], hearth: [6, 8], arch: [16, 8],
  archiveX: 29, forkX: 47, junctionX: 60, bell: [53, 5], marker: [63, 8],
  secret: [47, 8], cache: [49, 8],
  rooms: [
    [1, 2, 15, 13], [16, 7, 13, 3], [29, 2, 18, 13],
    [47, 2, 13, 3], [47, 12, 13, 3], [60, 2, 7, 13],
    [48, 7, 3, 3],
  ],
};

export const PLAYER_RADIUS = 14;
export const PLAYER_SPEED = 220;
export const PLAYER_MAX_HP = 6;

export const LANTERN_MAX = 100;
export const LANTERN_DRAIN_PER_SEC = 2.4; // base drain; braziers/embers restore it
export const LANTERN_BASE_RADIUS = 90;
export const LANTERN_RADIUS_PER_CHARGE = 1.7;

// Flicker lantern (roadmap L-019): an unlockable lantern whose radius
// breathes sinusoidally by +/-FLICKER_AMPLITUDE and bursts out by
// FLICKER_BURST_BONUS for FLICKER_BURST_DURATION every
// FLICKER_BURST_PERIOD seconds. Pure function of Game.time — no RNG
// draw — so seeded runs stay reproducible; fog surge still shrinks it.
export const FLICKER_AMPLITUDE = 0.12;
export const FLICKER_SPEED = 2.4;
export const FLICKER_BURST_PERIOD = 6;
export const FLICKER_BURST_DURATION = 0.8;
export const FLICKER_BURST_BONUS = 30;

export const PULSE_COST = 14;
export const PULSE_COOLDOWN = 2.2;
export const PULSE_RADIUS = 130;
export const PULSE_DAMAGE = 3;

// Echo Pulse boon (roadmap L-057): a pulse schedules a second delayed
// nova at the pulse radius, dealing ECHO_DAMAGE_MULT of pulse damage with
// half the knockback, at enemies' current positions when it fires. No
// extra charge or cooldown. First stack uses ECHO_DELAY; extra stacks
// shorten it by ECHO_DELAY_PER_STACK (compounding, like Steady Flame).
export const ECHO_DELAY = 0.35;
export const ECHO_DELAY_PER_STACK = 0.85;
export const ECHO_DAMAGE_MULT = 0.5;
export const ECHO_KNOCKBACK = 23;

// Reverberation evolution (roadmap L-017, third evolution): Echo Pulse
// evolves at REVERBERATION_MIN_STACKS stacks — a pulse schedules
// REVERBERATION_ECHOES delayed novas instead of one, spaced by the
// (stack-shortened) echo delay. Each echo still deals ECHO_DAMAGE_MULT
// of pulse damage. No charge, cooldown, or RNG draw; below the
// threshold Echo Pulse is unchanged.
export const REVERBERATION_MIN_STACKS = 3;
export const REVERBERATION_ECHOES = 2;

// Solar Crown boon (roadmap L-014): a pulse that hits at least
// SOLAR_CROWD_MIN enemies deals SOLAR_BONUS_DAMAGE extra damage to each
// enemy it hit (sqrt-scaled per stack in derivedStats). The bonus pass
// runs after the main pulse loop, so it only lands while still playing
// and skips enemies the main pass already killed.
export const SOLAR_CROWD_MIN = 3;
export const SOLAR_BONUS_DAMAGE = 1;

// Glass Bloom boon (roadmap L-014): a pulse that hits a surviving bloom
// charms it for GLASS_BLOOM_CHARM_TIME — it flees the player, cannot
// touch, and its death blast spares the player (still hurts enemies).
// Extra stacks lengthen the charm by GLASS_BLOOM_CHARM_PER_STACK
// compounding. Echo/flare/spark/dash hits do not charm: it is a pulse
// property, like Glass Lantern crits.
export const GLASS_BLOOM_CHARM_TIME = 4;
export const GLASS_BLOOM_CHARM_PER_STACK = 1.25;

// Comet Heart boon (roadmap L-014): dash strikes deal
// COMET_BONUS_DAMAGE extra damage (sqrt-scaled per stack in derivedStats)
// and COMET_KNOCKBACK_MULT knockback per stack, compounding. Unlike Ember
// Trail, nothing lingers: the dash itself becomes a heavier strike.
export const COMET_BONUS_DAMAGE = 1;
export const COMET_KNOCKBACK_MULT = 1.3;

// Nova Heart evolution (roadmap L-017): Bright Pulse evolves at
// NOVA_MIN_STACKS stacks — every pulse leaves a burning ring anchored at
// the pulse origin for NOVA_RING_DURATION, burning enemies inside its
// radius for NOVA_RING_DPS. The roadmap pairs this with the Sunstone
// relic (L-018); until relics exist the stack threshold alone triggers
// it, so the evolution is reachable in every run. Below the threshold
// pulses behave as before. No charge, cooldown, or RNG draw.
export const NOVA_MIN_STACKS = 3;
export const NOVA_RING_DPS = 2;
export const NOVA_RING_DURATION = 1.2;
export const NOVA_RING_WIDTH = 18; // render-only annulus band width

// Relics v1 (roadmap L-018): two one-time pickups placed on dark edge
// midpoints (away from the corner braziers and the centre spawn). Placement
// is derived from the run seed with a separate hash, never from the run
// RNG, so seeded spawn/boon streams are unchanged. Sunstone widens the
// pulse; Warding Bell lengthens the invulnerability after a landed hit.
export const RELIC_SPOTS = [
  { x: 60, y: ARENA_H / 2 }, { x: ARENA_W - 60, y: ARENA_H / 2 },
  { x: ARENA_W / 2, y: 60 }, { x: ARENA_W / 2, y: ARENA_H - 60 },
];
export const RELIC_IDS = ['sunstone', 'warding-bell'];
export const SUNSTONE_PULSE_RADIUS_BONUS = 25;
export const WARDING_BELL_INVULN_BONUS = 0.6;
export const RELIC_PICKUP_RADIUS = 10; // plus PLAYER_RADIUS, like embers

// Solar Halo evolution (roadmap L-017, second evolution): Thorn Glow
// evolves at SOLAR_HALO_MIN_STACKS stacks - the passive burn reaches
// SOLAR_HALO_RADIUS beyond the lantern radius at the normal thorn dps.
// Only the burn extends: light-fear still follows the lantern radius,
// and the halo burns only enemies (never the player). No charge,
// cooldown, or RNG draw; below the threshold Thorn Glow is unchanged.
export const SOLAR_HALO_MIN_STACKS = 3;
export const SOLAR_HALO_RADIUS = 50;

// Synergies (roadmap L-015): pairs of boons held together grant a bonus
// via derivedStats(). Sun Aura (Thorn Glow + Wide Lantern) adds flat
// thorn damage; Comet Dash (Comet Heart + Swift Dash) adds flat dash-strike
// bonus damage. One stack of each is enough; extra stacks do not scale it.
export const SYNERGY_SUN_AURA_THORN_BONUS = 1;
export const SYNERGY_COMET_DASH_BONUS = 0.5;
// Guardian synergy (Q13): Wide Lantern (radius) + Heavy Lantern
// (knockback/control) together strengthen the light-fear slow inside
// the lantern, so enemies held at the light boundary close more
// slowly and pulse/knockback can push them back before contact.
// One stack of each is enough; either alone leaves the slow unchanged.
export const SYNERGY_GUARDIAN_SLOW_MULT = 0.8;
// Ember Reaper synergy (Q17): Comet Heart (dash damage) + Ember Magnet
// (pickup radius) together guarantee an ember drop on dash kills, so a
// committed dash through enemies refuels through the existing ember
// system. Bounded: at most EMBER_REAPER_MAX_PER_DASH bonus embers per
// dash, and only when the kill's normal drop roll dropped nothing, so a
// dash kill never yields two embers and elites keep their own drops.
export const EMBER_REAPER_MAX_PER_DASH = 2;

// Deep Coat boon (roadmap L-014): a dash leaves one lingering light puddle
// at its end, slowing enemies standing in it to DEEP_COAT_SLOW_MULT of
// their speed (Pyre and bursting darts ignore it, like light-fear).
// Unlike Ember Trail, the puddle deals no damage and covers a single spot
// instead of a path; extra stacks lengthen it by
// DEEP_COAT_DURATION_PER_STACK compounding. No stack means no puddle.
export const DEEP_COAT_DURATION = 3;
export const DEEP_COAT_DURATION_PER_STACK = 1.25;
export const DEEP_COAT_RADIUS = 55;
export const DEEP_COAT_SLOW_MULT = 0.5;

// Flare (roadmap L-056): a cone auto-fired into the densest pair of
// enemies within range, only while the pulse is on cooldown, so it fills
// the gap between pulses instead of competing with them. Requires at
// least two enemies in range; the cone aims at the midpoint of the
// closest pair and hits enemies within FLARE_HALF_ANGLE of that axis.
export const FLARE_COST = 8;
export const FLARE_COOLDOWN = 3.2;
export const FLARE_RANGE = 190;
export const FLARE_DAMAGE = 2;
export const FLARE_KNOCKBACK = 20;
export const FLARE_HALF_ANGLE = 0.52; // radians either side of the cone axis
export const FLARE_HALF_ANGLE_PER_STACK = 0.12; // Sunburst: +cone width per stack
export const FLARE_FLASH_DURATION = 0.22; // render.js cone flash value (Q64)

// Chain Spark (roadmap L-058): a single-target auto-attack that arcs to
// neighbouring enemies. The primary target is the nearest living enemy
// within SPARK_RANGE; each chain hop hits the nearest unhit living enemy
// within SPARK_CHAIN_RANGE of the previous target, for SPARK_CHAINS hops
// (plus one per Arc Web stack). Chain damage decays by
// SPARK_CHAIN_DAMAGE_MULT per hop. Fires on a pulse-ready step when no
// pulse fired (enemy just outside pulse radius), so it fills the gap
// between pulses like Flare but by chain targeting, not a cone.
export const SPARK_COST = 6;
// Stormkeeper (Q31): with any Arc Web stack, Chain Spark costs less and
// hops further, so the chain reaches spaced enemies instead of dying
// on clustered ones (baseline probe: 64% of fires hit only once).
// Base spark (no Arc Web) keeps SPARK_COST / SPARK_CHAIN_RANGE.
export const SPARK_COST_ARC_WEB = 4;
export const SPARK_CHAIN_RANGE_ARC_WEB = 120;
export const SPARK_COOLDOWN = 2.4;
export const SPARK_RANGE = 170;
export const SPARK_DAMAGE = 2;
export const SPARK_CHAINS = 1;
export const SPARK_CHAIN_RANGE = 90;
export const SPARK_CHAIN_DAMAGE_MULT = 0.75;
export const SPARK_KNOCKBACK = 12;
// Stormkeeper (Q16): with at least one Arc Web stack, a Chain Spark hop
// that jumps at least this far from the previous target deals full
// SPARK_DAMAGE instead of decayed damage, so keeping enemies spaced
// rewards the chain; hops shorter than this still decay as before.
export const SPARK_SPACED_MIN = 60;
export const SPARK_FLASH_DURATION = 0.22; // render.js chain flash value (Q64)

// Solar Lash: a finisher auto-attack that fires between pulses (pulse on
// cooldown, like Flare) at the weakest living enemy within LASH_RANGE
// whose HP is at most LASH_MAX_HP. It fills the mop-up gap Flare (needs a
// pair) and Spark (pulse-ready only) leave: a single weakened enemy is
// finished instead of waiting for the next pulse. No RNG draw.
export const LASH_COST = 4;
export const LASH_COOLDOWN = 1.8;
export const LASH_RANGE = 150;
export const LASH_MAX_HP = 2;
export const LASH_DAMAGE = 2;
export const LASH_KNOCKBACK = 10;
// Sunpiercer boon: base target count; each stack adds one more weakened
// target (next weakest). No stack means the single-target finisher.
export const LASH_TARGETS = 1;
export const LASH_FLASH_DURATION = 0.22; // render.js hit-ring flash value (Q64)

// Ember Reprisal: a reactive auto-attack fired from hurtPlayer() on a
// landed hit (contact, projectile, bloom blast) — the only attack whose
// trigger is being struck, so it punishes the attacker instead of filling
// a gap between pulses. A radial burst around the player; requires at
// least one living enemy in range so a hit taken with nothing nearby
// wastes no charge. No RNG draw.
export const REPRISAL_COST = 6;
export const REPRISAL_COOLDOWN = 5;
export const REPRISAL_RADIUS = 130;
export const REPRISAL_RADIUS_PER_STACK = 25; // Counterflare: +burst radius per stack
export const REPRISAL_DAMAGE = 2;
export const REPRISAL_KNOCKBACK = 25;
export const REPRISAL_FLASH_DURATION = 0.22; // render.js burst flash value (Q64)

// Radiant Lance: a linear auto-attack fired on a pulse-ready step when
// no pulse and no Chain Spark fired (an enemy in the corridor but beyond
// SPARK_RANGE, or Spark on cooldown), along the player's last movement
// direction (lastDx/lastDy, initially east). It hits every living enemy
// whose body touches the corridor — projection 0..LANCE_RANGE along the
// axis and perpendicular distance within LANCE_HALF_WIDTH — unlike the
// radial pulse/reprisal, the cone flare, and the chain spark. Not
// pulse-family: acolyte-shielded enemies take it like Flare and Spark.
// No RNG draw.
export const LANCE_COST = 8;
export const LANCE_COOLDOWN = 4;
export const LANCE_RANGE = 260;
export const LANCE_HALF_WIDTH = 18;
export const LANCE_HALF_WIDTH_PER_STACK = 8; // Sunlance: +corridor width per stack
export const LANCE_DAMAGE = 2;
export const LANCE_KNOCKBACK = 22;
export const LANCE_FLASH_DURATION = 0.18; // render.js beam flash value

// Sunfall: an enemy-centred splash auto-attack fired between pulses
// (pulse on cooldown, no Flare/Lash fired this step) at the nearest living
// enemy beyond the pulse radius but within SUNFALL_RANGE, and only when
// at least two living enemies crowd its SUNFALL_RADIUS splash. Unlike the
// player-centred radial attacks, the blast is centred on that enemy, so
// it hits a mid-range cluster the pulse cannot reach and Flare's cone
// may miss. Not pulse-family: acolyte-shielded enemies take it like
// Flare and Spark. No RNG draw.
export const SUNFALL_COST = 7;
export const SUNFALL_COOLDOWN = 3.5;
export const SUNFALL_RANGE = 210;
export const SUNFALL_RADIUS = 70;
export const SUNFALL_RADIUS_PER_STACK = 15; // Sunshower: +splash radius per stack
export const SUNFALL_DAMAGE = 2;
export const SUNFALL_KNOCKBACK = 22;
export const SUNFALL_FLASH_DURATION = 0.22; // render.js splash flash value

// Lantern Tether: a positioning auto-attack fired between pulses (pulse
// on cooldown, no Flare/Lash/Sunfall fired this step) when at least
// TETHER_MIN living enemies are within TETHER_RANGE. It pulls each such
// enemy TETHER_PULL px toward the player, stopping TETHER_GAP px short
// of touch range so the pull itself never causes a contact hit. No
// damage, so no acolyte-shield interaction and no RNG draw.
export const TETHER_COST = 6;
export const TETHER_COOLDOWN = 4;
export const TETHER_RANGE = 190;
export const TETHER_RANGE_PER_STACK = 20; // Suntether: +range per stack
export const TETHER_PULL = 42;
export const TETHER_PULL_PER_STACK = 8; // Suntether: +pull per stack
export const TETHER_GAP = 4;
export const TETHER_MIN = 2;
export const TETHER_FLASH_DURATION = 0.25; // render.js ring flash value

// Sunshot: a long-range snipe auto-attack fired between pulses (pulse on
// cooldown, no Flare/Lash/Sunfall/Tether fired this step) at the farthest
// living enemy beyond the pulse radius but within SUNSHOT_RANGE — past
// Sunfall's 210px and Tether's 190px, and omnidirectional, unlike the
// movement-axis Radiant Lance. Not pulse-family: acolyte-shielded
// enemies take it like Flare and Spark. No RNG draw.
export const SUNSHOT_COST = 7;
export const SUNSHOT_COOLDOWN = 3.5;
export const SUNSHOT_RANGE = 280;
export const SUNSHOT_RANGE_PER_STACK = 30; // Sunsnipe: +range per stack
export const SUNSHOT_DAMAGE = 3;
export const SUNSHOT_KNOCKBACK = 18;
export const SUNSHOT_FLASH_DURATION = 0.2; // render.js tracer flash value

// Ember Javelin: the first travelling projectile auto-attack. Fired
// between pulses (pulse on cooldown, no earlier auto-attack fired this
// step) at the nearest living enemy beyond the pulse radius but within
// JAVELIN_RANGE; unlike the instant Sunshot/Lance hits it travels at
// JAVELIN_SPEED, so an enemy that moves can dodge it and it hits the
// first living enemy it touches. Life covers the full range plus an
// enemy radius. Not pulse-family: acolyte-shielded enemies take it.
// No RNG draw.
export const JAVELIN_COST = 6;
export const JAVELIN_COOLDOWN = 3;
export const JAVELIN_RANGE = 230;
export const JAVELIN_RANGE_PER_STACK = 30; // Sunjavelin: +range per stack
export const JAVELIN_DAMAGE = 2;
export const JAVELIN_KNOCKBACK = 20;
export const JAVELIN_SPEED = 460;
export const JAVELIN_SPEED_PER_STACK = 60; // Sunjavelin: +speed per stack, so JAVELIN_LIFE still covers the extended range
export const JAVELIN_RADIUS = 6;
export const JAVELIN_LIFE = 0.6;

// Radiant Ring: an annulus auto-attack fired between pulses (pulse on
// cooldown, no earlier auto-attack fired this step). Unlike the pulse /
// Reprisal discs it hits only the band beyond the pulse radius out to
// RING_RANGE, and only when at least RING_MIN living enemies crowd that
// band — a ring of approaching enemies the pulse cannot yet reach and
// the single-target snipes cannot clear together. Not pulse-family:
// acolyte-shielded enemies take it like Flare and Spark. No RNG draw.
export const RING_COST = 7;
export const RING_COOLDOWN = 4;
export const RING_RANGE = 205;
export const RING_RANGE_PER_STACK = 20; // Sunring: +range per stack
export const RING_MIN = 2;
export const RING_DAMAGE = 2;
export const RING_KNOCKBACK = 24;
export const RING_FLASH_DURATION = 0.22; // render.js ring flash value

// Ember Cross: a plus-shaped auto-attack fired between pulses (pulse on
// cooldown, no earlier auto-attack fired this step). Unlike the one-way
// Radiant Lance beam it runs both ways along the last movement axis and
// both ways along the perpendicular, and only when at least CROSS_MIN
// living enemies touch an arm — a crossroads cluster the line, annulus
// and splash shapes all miss. Not pulse-family: acolyte-shielded enemies
// take it like Flare and Spark. No RNG draw.
export const CROSS_COST = 7;
export const CROSS_COOLDOWN = 4.5;
export const CROSS_RANGE = 175;
export const CROSS_HALF_WIDTH = 16;
export const CROSS_HALF_WIDTH_PER_STACK = 4; // Suncross: +half-width per stack
export const CROSS_MIN = 2;
export const CROSS_DAMAGE = 2;
export const CROSS_KNOCKBACK = 24;
export const CROSS_FLASH_DURATION = 0.22; // render.js cross flash value

// Backdraft: a rear-cone auto-attack fired between pulses (pulse on
// cooldown, no earlier auto-attack fired this step). Unlike the forward
// Flare cone it aims opposite the last movement direction, so enemies
// closing from behind take it while the player advances; it hits only
// beyond the pulse radius out to BACKDRAFT_RANGE and only when at least
// BACKDRAFT_MIN living enemies crowd the cone. Not pulse-family:
// acolyte-shielded enemies take it like Flare and Spark. No RNG draw.
export const BACKDRAFT_COST = 7;
export const BACKDRAFT_COOLDOWN = 4;
export const BACKDRAFT_RANGE = 180;
export const BACKDRAFT_HALF_ANGLE = 0.6;
export const BACKDRAFT_HALF_ANGLE_PER_STACK = 0.12;
export const BACKDRAFT_MIN = 2;
export const BACKDRAFT_DAMAGE = 2;
export const BACKDRAFT_KNOCKBACK = 24;
export const BACKDRAFT_FLASH_DURATION = 0.22; // render.js backdraft flash value

// Ember Flank: a two-cone auto-attack fired between pulses (pulse on
// cooldown, no earlier auto-attack fired this step). Unlike the forward
// Flare cone and the rear Backdraft cone it fires both lateral cones
// perpendicular to the last movement direction, so enemies closing
// from the sides take it while the player advances; it hits only
// beyond the pulse radius out to FLANK_RANGE and only when at least
// FLANK_MIN living enemies crowd either side cone. Not pulse-family:
// acolyte-shielded enemies take it like Flare and Spark. No RNG draw.
export const FLANK_COST = 7;
export const FLANK_COOLDOWN = 4;
export const FLANK_RANGE = 180;
export const FLANK_HALF_ANGLE = 0.55;
export const FLANK_HALF_ANGLE_PER_STACK = 0.12;
export const FLANK_MIN = 2;
export const FLANK_DAMAGE = 2;
export const FLANK_KNOCKBACK = 24;
export const FLANK_FLASH_DURATION = 0.22; // render.js flank flash value

// Ember Arc auto-attack (P0b direction, iteration 166): a forward
// annular sector, fired between pulses (pulse on cooldown, no earlier
// auto-attack fired this step). Unlike the forward Flare cone it covers
// only beyond the pulse radius out to ARC_RANGE, and unlike the full
// Radiant Ring annulus it faces only along the last movement direction
// within ARC_HALF_ANGLE; it fires only when at least ARC_MIN living
// enemies crowd that front arc. Not pulse-family: acolyte-shielded
// enemies take it like Flare and Spark. No RNG draw.
export const ARC_COST = 7;
export const ARC_COOLDOWN = 4;
export const ARC_RANGE = 200;
export const ARC_HALF_ANGLE = 0.85;
export const ARC_HALF_ANGLE_PER_STACK = 0.12;
export const ARC_MIN = 2;
export const ARC_DAMAGE = 2;
export const ARC_KNOCKBACK = 24;
export const ARC_FLASH_DURATION = 0.22; // render.js arc flash value

// Ember X: a diagonal-cross auto-attack fired between pulses (pulse on
// cooldown, no earlier auto-attack fired this step). Like Ember Cross it
// runs both ways along two axes beyond the pulse radius, but the axes
// are the diagonals at 45 degrees to the last movement direction, so
// clusters in the diagonal gaps the plus arms miss take it. It fires
// only when at least X_MIN living enemies touch an arm. Not pulse-family:
// acolyte-shielded enemies take it like Flare and Spark. No RNG draw.
export const X_COST = 7;
export const X_COOLDOWN = 4.5;
export const X_RANGE = 175;
export const X_HALF_WIDTH = 16;
export const X_HALF_WIDTH_PER_STACK = 4; // Sunx: +half-width per stack
export const X_MIN = 2;
export const X_DAMAGE = 2;
export const X_KNOCKBACK = 24;
export const X_FLASH_DURATION = 0.22; // render.js x flash value

// Ember Envelop: an encirclement auto-attack fired between pulses (pulse
// on cooldown, no earlier auto-attack fired this step). Unlike every
// other auto-attack it keys on spatial distribution, not a shape or a
// target count: it fires only when at least one living enemy lies in
// each of the four quadrants around the player (relative to the last
// movement direction) in the band beyond the pulse radius out to
// ENVELOP_RANGE, then damages every living enemy in that band. Not
// pulse-family: acolyte-shielded enemies take it like Flare and Spark.
// No RNG draw.
export const ENVELOP_COST = 7;
export const ENVELOP_COOLDOWN = 5;
export const ENVELOP_RANGE = 210;
export const ENVELOP_RANGE_PER_STACK = 20; // Sunenvelop: each stack extends the band
export const ENVELOP_DAMAGE = 2;
export const ENVELOP_KNOCKBACK = 26;
export const ENVELOP_FLASH_DURATION = 0.22; // render.js envelop flash value

// Lantern Breaker: a heavy single-target auto-attack fired between
// pulses (pulse on cooldown, no earlier auto-attack fired this step).
// Unlike every other auto-attack it keys on toughness, not shape or
// target count: it strikes the highest-HP living enemy (at least
// BREAKER_MIN_HP) in the band beyond the pulse radius out to
// BREAKER_RANGE for BREAKER_DAMAGE, ties broken by nearest. Not
// pulse-family: acolyte-shielded enemies take it like Flare and
// Spark. No RNG draw.
export const BREAKER_COST = 9;
export const BREAKER_COOLDOWN = 5;
export const BREAKER_RANGE = 210;
export const BREAKER_MIN_HP = 3;
export const BREAKER_DAMAGE = 4;
export const BREAKER_DAMAGE_PER_STACK = 1; // Sunbreaker: each stack adds damage
export const BREAKER_KNOCKBACK = 30;
export const BREAKER_FLASH_DURATION = 0.22; // render.js breaker flash value

// Ember Farfall: an enemy-centred splash auto-attack fired between
// pulses (pulse on cooldown, no earlier auto-attack fired this step).
// Unlike Sunfall, which centres on the nearest enemy beyond the pulse
// radius, it centres on the farthest living enemy in that band out to
// FARFALL_RANGE, and only when at least FARFALL_MIN living enemies
// crowd its FARFALL_RADIUS splash — a distant cluster the pulse,
// Sunfall and the single-target snipes cannot reach together. Not
// pulse-family: acolyte-shielded enemies take it like Flare and Spark.
// No RNG draw.
export const FARFALL_COST = 7;
export const FARFALL_COOLDOWN = 4;
export const FARFALL_RANGE = 260;
export const FARFALL_RADIUS = 65;
export const FARFALL_RADIUS_PER_STACK = 15; // Sunfarfall: +splash radius per stack
export const FARFALL_MIN = 2;
export const FARFALL_DAMAGE = 2;
export const FARFALL_KNOCKBACK = 22;
export const FARFALL_FLASH_DURATION = 0.22; // render.js splash flash value

// Ember Scour: a wounded-enemy finisher fired between pulses (pulse on
// cooldown, no earlier auto-attack fired this step). Unlike Lash, which
// strikes only the weakest enemy within LASH_RANGE, it scours every
// living enemy at or below SCOUR_MAX_HP in the band beyond the pulse
// radius out to SCOUR_RANGE — and only when at least SCOUR_MIN such
// enemies are wounded, so it never spends charge on a single finish
// Lash already owns. Not pulse-family: acolyte-shielded enemies take
// it like Flare and Spark. No RNG draw.
export const SCOUR_COST = 7;
export const SCOUR_COOLDOWN = 4.5;
export const SCOUR_RANGE = 220;
export const SCOUR_RANGE_PER_STACK = 20; // Sunscour: +range per stack
export const SCOUR_MAX_HP = 2;
export const SCOUR_MIN = 2;
export const SCOUR_DAMAGE = 2;
export const SCOUR_KNOCKBACK = 22;
export const SCOUR_FLASH_DURATION = 0.22; // render.js scour flash value

// Ember Tail: a rear-corridor auto-attack fired between pulses (pulse on
// cooldown, no earlier auto-attack fired this step). Like Radiant Lance it
// is a corridor, but it runs opposite the last movement direction and
// only beyond the pulse radius, so enemies closing from behind in a line
// take it while the player advances; it fires only when at least
// TAIL_MIN living enemies touch the corridor. Unlike the wide rear
// Backdraft cone it is narrow, so flankers just off the rear axis miss
// it. Not pulse-family: acolyte-shielded enemies take it like Flare and
// Spark. No RNG draw.
export const TAIL_COST = 7;
export const TAIL_COOLDOWN = 4.5;
export const TAIL_RANGE = 200;
export const TAIL_HALF_WIDTH = 16;
export const TAIL_HALF_WIDTH_PER_STACK = 4; // Suntail: +corridor width per stack
export const TAIL_MIN = 2;
export const TAIL_DAMAGE = 2;
export const TAIL_KNOCKBACK = 24;
export const TAIL_FLASH_DURATION = 0.22; // render.js tail flash value

// Ember Wake: a rear half-sector annulus fired between pulses (pulse on
// cooldown, no earlier auto-attack fired this step). Like Ember Arc it is
// a sector band beyond the pulse radius, but it faces the rear axis
// (-lastDx/-lastDy) and opens wide (WAKE_HALF_ANGLE), so it covers a
// broad fan behind the player where Backdraft's narrow cone and Tail's
// line miss; it fires only when at least WAKE_MIN living enemies crowd
// it. Not pulse-family: acolyte-shielded enemies take it like Flare and
// Spark. No RNG draw.
export const WAKE_COST = 7;
export const WAKE_COOLDOWN = 4.5;
export const WAKE_RANGE = 190;
export const WAKE_HALF_ANGLE = 1.2;
export const WAKE_HALF_ANGLE_PER_STACK = 0.12; // Sunwake: +sector angle per stack
export const WAKE_MIN = 2;
export const WAKE_DAMAGE = 2;
export const WAKE_KNOCKBACK = 24;
export const WAKE_FLASH_DURATION = 0.22; // render.js wake flash value

// Ember Pincer: twin cones along the last movement direction, both ways.
// Unlike Flare (forward only, aimed at a pair) and Backdraft (rear only)
// it opens forward and rear at once, at a moderate PINCER_HALF_ANGLE, in
// the band beyond the pulse radius out to PINCER_RANGE; it fires only
// when at least PINCER_MIN living enemies crowd the two cones combined,
// so one enemy ahead and one behind trigger it where neither single cone
// would. Not pulse-family: acolyte-shielded enemies take it like Flare
// and Spark. No RNG draw.
export const PINCER_COST = 7;
export const PINCER_COOLDOWN = 4.5;
export const PINCER_RANGE = 185;
export const PINCER_HALF_ANGLE = 0.5;
export const PINCER_HALF_ANGLE_PER_STACK = 0.12; // Sunpincer: +cone angle per stack
export const PINCER_MIN = 2;
export const PINCER_DAMAGE = 2;
export const PINCER_KNOCKBACK = 24;
export const PINCER_FLASH_DURATION = 0.22; // render.js pincer flash value

// Ember Diamond: a rotated-square (Manhattan-distance) band beyond the
// pulse radius out to DIAMOND_RANGE. Unlike the circular Ring annulus its
// outer edge reaches DIAMOND_RANGE on the cardinal axes but only
// DIAMOND_RANGE / sqrt(2) diagonally, so it covers axis-aligned crowds
// the round band wastes reach on. It fires only when at least DIAMOND_MIN
// living enemies fall inside it. Not pulse-family: acolyte-shielded
// enemies take it like Flare and Spark. No RNG draw.
export const DIAMOND_COST = 7;
export const DIAMOND_COOLDOWN = 4.5;
export const DIAMOND_RANGE = 200;
export const DIAMOND_RANGE_PER_STACK = 20; // Sundiamond: +band range per stack
export const DIAMOND_MIN = 2;
export const DIAMOND_DAMAGE = 2;
export const DIAMOND_KNOCKBACK = 24;
export const DIAMOND_FLASH_DURATION = 0.22; // render.js diamond flash value

// Ember Square: an axis-aligned square (Chebyshev-distance) band beyond
// the pulse radius out to SQUARE_RANGE. Unlike the rotated-square
// Diamond its outer edge reaches SQUARE_RANGE on the diagonals as well
// as the cardinal axes, so it covers corner crowds the Manhattan band
// misses. It fires only when at least SQUARE_MIN living enemies fall
// inside it. Not pulse-family: acolyte-shielded enemies take it like
// Flare and Spark. No RNG draw.
export const SQUARE_COST = 7;
export const SQUARE_COOLDOWN = 4.5;
export const SQUARE_RANGE = 195;
export const SQUARE_RANGE_PER_STACK = 20; // Sunsquare: +band range per stack
export const SQUARE_MIN = 2;
export const SQUARE_DAMAGE = 2;
export const SQUARE_KNOCKBACK = 24;
export const SQUARE_FLASH_DURATION = 0.22; // render.js square flash value

// Ember Hex: a hexagon (three-strip) band beyond the pulse radius out to
// HEX_RANGE. An enemy is inside when |dx|, |dy| and |dx + dy| all fall
// within HEX_RANGE: the Square with its corners cut off, so it reaches
// full range on the cardinal and anti-diagonal axes but misses the
// diagonal corners the Square covers. It fires only when at least HEX_MIN
// living enemies fall inside it. Not pulse-family: acolyte-shielded
// enemies take it like Flare and Spark. No RNG draw. Evolution: Sunhex
// (HEX_RANGE_PER_STACK pre-wired, like Sunsquare was).
// Q42: 190 put the diagonal vertex at 190/sqrt(2) ~= 134px, on the 130px
// pulse circle, and the cardinal edge below Square's 195, so the band
// held >=2 enemies on only 0/2/0 dispatch-time chances (seeds 1-3);
// normalizing the diagonal axis alone gave only 0/3/1. 220 lifts the
// diagonal vertex to ~156px (as Q39 did for Octagon) and restores
// firing without touching the strip geometry or the family cooldown.
export const HEX_COST = 7;
export const HEX_COOLDOWN = 4.5;
export const HEX_RANGE = 220;
export const HEX_RANGE_PER_STACK = 20; // Sunhex: +band range per stack
export const HEX_MIN = 2;
export const HEX_DAMAGE = 2;
export const HEX_KNOCKBACK = 24;
export const HEX_FLASH_DURATION = 0.22; // render.js hex flash value

// Ember Octagon: an octagon (four-strip) band beyond the pulse radius out
// to OCTAGON_RANGE. An enemy is inside when |dx|, |dy|, |dx + dy| and
// |dx - dy| all fall within OCTAGON_RANGE: the Hex with its remaining
// anti-diagonal corners cut off, so it reaches full range only on the
// cardinal axes. It fires only when at least OCTAGON_MIN living enemies
// fall inside it. Not pulse-family: acolyte-shielded enemies take it like
// Flare and Spark. No RNG draw. Evolution: Sunoctagon
// (OCTAGON_RANGE_PER_STACK pre-wired, like Sunhex was).
// Q39: 185 put the diagonal vertices at 185/sqrt(2) ~= 131px, on the
// 130px pulse circle, so the band was cardinal wedges only and never
// held >=2 enemies in live play (0 fires, seeds 1-3). 220 lifts the
// diagonal vertices to ~156px and restores firing in all three seeds
// without touching the strip geometry or the family cooldown.
// Q43: Q42 widened HEX_RANGE to 220, making the octagon band a strict
// subset of hex's (extra anti-diagonal strip at the same range), so
// every cooldown-free window was claimed by a superset shape: all
// 117-363 >=2 occupancies landed while polygonRingCd > 0 and 0 on
// cooldown-free steps. 235 still left seed 1 at 0 fires; 240 breaks
// the subset on the cardinal axes and fires 3/1/3 (was 0/0/0).
// Q47: on fresh seeds 4-6 the unnormalized diagonal strips still
// starved free windows (0/0/2 fires, 431-1,570 resource-passing turns,
// all >=2 occupancies cooldown-blocked; r250/r260 counterfactuals
// still gave 0). doOctagon now uses normalized diagonal axes
// (OCTAGON_BAND_AXES, Octring keeps OCTAGON_AXES) and render.js draws
// the diagonal vertices at r*SQRT1_2 to match; range stays 240.
export const OCTAGON_COST = 7;
export const OCTAGON_COOLDOWN = 4.5;
export const OCTAGON_RANGE = 240;
export const OCTAGON_RANGE_PER_STACK = 20; // Sunoctagon: +band range per stack
export const OCTAGON_MIN = 2;
export const OCTAGON_DAMAGE = 2;
export const OCTAGON_KNOCKBACK = 24;
export const OCTAGON_FLASH_DURATION = 0.22; // render.js octagon flash value

// Ember Shell: a thin annulus between SHELL_INNER and the derived
// SHELL_OUTER — unlike Radiant Ring's full annulus from the pulse
// radius, enemies closer than SHELL_INNER are spared. It fires only
// when at least SHELL_MIN living enemies crowd the shell. Not
// pulse-family: acolyte-shielded enemies take it like Flare and
// Spark. No RNG draw. Evolution: Sunshell (SHELL_OUTER_PER_STACK
// pre-wired, like Sunoctagon was).
export const SHELL_COST = 7;
export const SHELL_COOLDOWN = 4.5;
export const SHELL_INNER = 140;
export const SHELL_OUTER = 175;
export const SHELL_OUTER_PER_STACK = 15; // Sunshell: +shell outer range per stack
export const SHELL_MIN = 2;
export const SHELL_DAMAGE = 2;
export const SHELL_KNOCKBACK = 24;
export const SHELL_FLASH_DURATION = 0.22; // render.js shell flash value

// Ember Star: six spokes on three axes 60 degrees apart, relative to
// the last movement direction, beyond the pulse radius out to
// STAR_RANGE. An enemy is hit when its body touches any spoke (within
// derivedStats().starHalfWidth). It fires only when at least STAR_MIN
// living enemies touch a spoke. Not pulse-family: acolyte-shielded
// enemies take it like Flare and Spark. No RNG draw. Evolution:
// Sunstar (STAR_HALF_WIDTH_PER_STACK pre-wired, like Sunshell was).
export const STAR_COST = 7;
export const STAR_COOLDOWN = 4.5;
export const STAR_RANGE = 190;
export const STAR_HALF_WIDTH = 16;
export const STAR_HALF_WIDTH_PER_STACK = 4; // Sunstar: +spoke half-width per stack
export const STAR_MIN = 2;
export const STAR_DAMAGE = 2;
export const STAR_KNOCKBACK = 24;
export const STAR_FLASH_DURATION = 0.22; // render.js star flash value

// Ember Rhombus: a thin Manhattan annulus — an enemy is hit when its
// Manhattan distance falls between RHOMBUS_INNER and the derived
// RHOMBUS_OUTER — unlike Ember Shell's Euclidean annulus and Ember
// Diamond's Euclidean-inner/Manhattan-outer band. It fires only when at
// least RHOMBUS_MIN living enemies crowd the ring. Not pulse-family: hits
// acolyte-shielded enemies like Flare and Spark. No RNG draw. Evolution:
// Sunrhombus (RHOMBUS_OUTER_PER_STACK pre-wired, like Sunstar was).
export const RHOMBUS_COST = 7;
export const RHOMBUS_COOLDOWN = 4.5;
export const RHOMBUS_INNER = 140;
export const RHOMBUS_OUTER = 190;
export const RHOMBUS_OUTER_PER_STACK = 15; // Sunrhombus: +ring outer range per stack
export const RHOMBUS_MIN = 2;
export const RHOMBUS_DAMAGE = 2;
export const RHOMBUS_KNOCKBACK = 24;
export const RHOMBUS_FLASH_DURATION = 0.22; // render.js rhombus flash value

// Ember Crescent: a forward thin Euclidean annulus sector — an enemy is
// hit when its Euclidean distance falls between CRESCENT_INNER and the
// derived CRESCENT_OUTER and it lies within CRESCENT_HALF_ANGLE of the
// last movement direction. Unlike Ember Shell's full thin annulus it
// covers only the front, and unlike Ember Arc's sector it spares the
// inner band the pulse already covers. It fires only when at least
// CRESCENT_MIN living enemies crowd the crescent. Not pulse-family:
// hits acolyte-shielded enemies like Flare and Spark. No RNG draw.
// Evolution: Suncrescent (CRESCENT_OUTER_PER_STACK pre-wired, like
// Sunrhombus was).
export const CRESCENT_COST = 7;
export const CRESCENT_COOLDOWN = 4.5;
export const CRESCENT_INNER = 140;
export const CRESCENT_OUTER = 190;
export const CRESCENT_OUTER_PER_STACK = 15; // Suncrescent: +crescent outer range per stack
export const CRESCENT_HALF_ANGLE = 0.85;
export const CRESCENT_MIN = 2;
export const CRESCENT_DAMAGE = 2;
export const CRESCENT_KNOCKBACK = 24;
export const CRESCENT_FLASH_DURATION = 0.22; // render.js crescent flash value

// Ember Eclipse: a rear thin Euclidean annulus sector — an enemy is
// hit when its Euclidean distance falls between ECLIPSE_INNER and the
// derived ECLIPSE_OUTER and it lies within ECLIPSE_HALF_ANGLE of the
// rear axis (opposite the last movement direction). The rear mirror of
// Ember Crescent: unlike the forward Crescent it covers only the back,
// and unlike Ember Wake's wide rear fan it spares the inner band the
// pulse already covers. It fires only when at least ECLIPSE_MIN living
// enemies crowd the eclipse. Not pulse-family: hits acolyte-shielded
// enemies like Flare and Spark. No RNG draw.
// Evolution: Suneclipse (ECLIPSE_OUTER_PER_STACK pre-wired, like
// Suncrescent was).
export const ECLIPSE_COST = 7;
export const ECLIPSE_COOLDOWN = 4.5;
export const ECLIPSE_INNER = 140;
export const ECLIPSE_OUTER = 190;
export const ECLIPSE_OUTER_PER_STACK = 15; // Suneclipse: +eclipse outer range per stack
export const ECLIPSE_HALF_ANGLE = 0.85;
export const ECLIPSE_MIN = 2;
export const ECLIPSE_DAMAGE = 2;
export const ECLIPSE_KNOCKBACK = 24;
export const ECLIPSE_FLASH_DURATION = 0.22; // render.js eclipse flash value

// Ember Diagonal: four thin Euclidean annulus sectors on the two diagonal
// axes (45 degrees either side of the last movement direction) — an enemy
// is hit when its Euclidean distance falls between DIAGONAL_INNER and the
// derived DIAGONAL_OUTER and its projection on either diagonal axis
// reaches at least cos(DIAGONAL_HALF_ANGLE) of that distance. Unlike
// Ember X's diagonal arms it spares the inner band the pulse already
// covers, and unlike Shell's full annulus it spares the cardinal and
// perpendicular directions. The half-angle stays narrow (0.5 rad) so the
// four sectors do not merge into a full annulus. It fires only when at
// least DIAGONAL_MIN living enemies crowd the diagonals. Not
// pulse-family: hits acolyte-shielded enemies like Flare and Spark.
// No RNG draw. Evolution: Sundiagonal (DIAGONAL_OUTER_PER_STACK
// pre-wired, like Suneclipse was).
export const DIAGONAL_COST = 7;
export const DIAGONAL_COOLDOWN = 4.5;
export const DIAGONAL_INNER = 140;
export const DIAGONAL_OUTER = 190;
export const DIAGONAL_OUTER_PER_STACK = 15; // Sundiagonal: +diagonal outer range per stack
export const DIAGONAL_HALF_ANGLE = 0.5;
export const DIAGONAL_MIN = 2;
export const DIAGONAL_DAMAGE = 2;
export const DIAGONAL_KNOCKBACK = 24;
export const DIAGONAL_FLASH_DURATION = 0.22; // render.js diagonal flash value

// Ember Broadside: two thin Euclidean annulus sectors on the axis
// perpendicular to the last movement direction (90 degrees either side
// of travel) — an enemy is hit when its Euclidean distance falls
// between BROADSIDE_INNER and the derived BROADSIDE_OUTER and its
// absolute projection on the perpendicular axis reaches at least
// cos(BROADSIDE_HALF_ANGLE) of that distance. Unlike Ember Flank's
// side cones it spares the inner band the pulse already covers, and
// unlike Ember Diagonal it spares the diagonal directions. The
// half-angle stays narrow (0.5 rad) so the two sectors do not merge
// into a full annulus. It fires only when at least BROADSIDE_MIN
// living enemies crowd the perpendicular. Not pulse-family: hits
// acolyte-shielded enemies like Flare and Spark. No RNG draw.
// Evolution: Sunbroadside (BROADSIDE_OUTER_PER_STACK pre-wired, like
// Sundiagonal was).
export const BROADSIDE_COST = 7;
export const BROADSIDE_COOLDOWN = 4.5;
export const BROADSIDE_INNER = 140;
export const BROADSIDE_OUTER = 190;
export const BROADSIDE_OUTER_PER_STACK = 15; // Sunbroadside: +broadside outer range per stack
export const BROADSIDE_HALF_ANGLE = 0.5;
export const BROADSIDE_MIN = 2;
export const BROADSIDE_DAMAGE = 2;
export const BROADSIDE_KNOCKBACK = 24;
export const BROADSIDE_FLASH_DURATION = 0.22; // render.js broadside flash value

// Ember Frame: a thin Chebyshev (square) annulus — an enemy is hit when
// its Chebyshev distance (max of |dx| and |dy|) falls between
// FRAME_INNER and the derived FRAME_OUTER. Unlike Ember Shell's Euclidean
// thin annulus a diagonal enemy can be hit at a Euclidean distance well
// beyond FRAME_OUTER (a corner reaches FRAME_OUTER * sqrt(2)), and unlike
// Ember Square's full band it spares the inner band the pulse already
// covers. It fires only when at least FRAME_MIN living enemies crowd the
// frame. Not pulse-family: hits acolyte-shielded enemies like Flare and
// Spark. No RNG draw. Evolution: Sunframe (FRAME_OUTER_PER_STACK
// pre-wired, like Sunbroadside was).
export const FRAME_COST = 7;
export const FRAME_COOLDOWN = 4.5;
export const FRAME_INNER = 140;
// Q45: widened 190 -> 220 (dispatch-time probe: the 140-190 annulus
// almost never held >=2 at a family-cooldown-free window).
export const FRAME_OUTER = 220;
export const FRAME_OUTER_PER_STACK = 15; // Sunframe: +frame outer range per stack
export const FRAME_MIN = 2;
export const FRAME_DAMAGE = 2;
export const FRAME_KNOCKBACK = 24;
export const FRAME_FLASH_DURATION = 0.22; // render.js frame flash value

// Ember Hexring: a thin hexagonal annulus — an enemy is hit when its
// hex distance (max of |dx|, |dy| and |dx + dy|) falls between
// HEXRING_INNER and the derived HEXRING_OUTER. Like Ember Hex's outer
// edge this cuts the diagonal corners a Square covers, but unlike Hex's
// full band it spares the inner band the pulse already covers, and
// unlike Ember Frame's Chebyshev annulus the anti-diagonal corners are
// cut off too. It fires only when at least HEXRING_MIN living enemies
// crowd the ring. Not pulse-family: hits acolyte-shielded enemies like
// Flare and Spark. No RNG draw. Evolution: Sunhexring
// (HEXRING_OUTER_PER_STACK pre-wired, like Sunframe was).
export const HEXRING_COST = 7;
export const HEXRING_COOLDOWN = 4.5;
export const HEXRING_INNER = 140;
// Q45: widened 190 -> 220 (same measured thin-annulus cause as Frame).
export const HEXRING_OUTER = 220;
export const HEXRING_OUTER_PER_STACK = 15; // Sunhexring: +hexring outer range per stack
export const HEXRING_MIN = 2;
export const HEXRING_DAMAGE = 2;
export const HEXRING_KNOCKBACK = 24;
export const HEXRING_FLASH_DURATION = 0.22; // render.js hexring flash value
export const OCTRING_COST = 7;
export const OCTRING_COOLDOWN = 4.5;
export const OCTRING_INNER = 140;
// Q45: widened 190 -> 240 (190->220 left octring 0/2/1: at equal outer
// it is a strict subset of Hexring, as Octagon was of Hex in Q43).
export const OCTRING_OUTER = 240;
export const OCTRING_OUTER_PER_STACK = 15; // Sunoctring: +octring outer range per stack
export const OCTRING_MIN = 2;
export const OCTRING_DAMAGE = 2;
export const OCTRING_KNOCKBACK = 24;
export const OCTRING_FLASH_DURATION = 0.22; // render.js octring flash value

// Ember Decagon: a thin decagonal annulus — an enemy is hit when its
// decagon distance (the max projection on five axes 36 degrees apart)
// falls between DECAGON_INNER and the derived DECAGON_OUTER. Like
// Ember Octring's outer edge this cuts both diagonal corners a Square
// covers, but unlike Octring's four strips the extra 36-degree axes
// keep near-diagonal points (e.g. (110,110)) inside the ring. It
// spares the inner band the pulse already covers and fires only when
// at least DECAGON_MIN living enemies crowd the ring. Not pulse-family:
// hits acolyte-shielded enemies like Flare and Spark. No RNG draw.
// Evolution: Sundecagon (DECAGON_OUTER_PER_STACK pre-wired).
export const DECAGON_COST = 7;
export const DECAGON_COOLDOWN = 4.5;
export const DECAGON_INNER = 140;
// Q45: widened 190 -> 220 (same measured thin-annulus cause as Frame).
export const DECAGON_OUTER = 220;
export const DECAGON_OUTER_PER_STACK = 15; // Sundecagon: +decagon outer range per stack
export const DECAGON_MIN = 2;
export const DECAGON_DAMAGE = 2;
export const DECAGON_KNOCKBACK = 24;
export const DECAGON_FLASH_DURATION = 0.22; // render.js decagon flash value

// Ember Dodecagon: a thin dodecagonal annulus — an enemy is hit when
// its dodecagon distance (the max projection on six axes 30 degrees
// apart) falls between DODECAGON_INNER and the derived DODECAGON_OUTER.
// The extra 30-degree axes pull the diagonal in: points just inside
// the Decagon's inner edge along a diagonal (e.g. (101,101), dec
// distance ~141) fall below DODECAGON_INNER here, while the
// body-touching outer edge still cuts both diagonal corners. It
// spares the inner band the pulse already covers and fires only when
// at least DODECAGON_MIN living enemies crowd the ring. Not
// pulse-family: hits acolyte-shielded enemies like Flare and Spark.
// No RNG draw. Evolution: Sundodecagon (DODECAGON_OUTER_PER_STACK
// pre-wired).
export const DODECAGON_COST = 7;
export const DODECAGON_COOLDOWN = 4.5;
export const DODECAGON_INNER = 140;
// Q44: widened 190 -> 220 (dispatch-time probe: the 140-190 annulus
// almost never held >=2 at a family-cooldown-free window).
export const DODECAGON_OUTER = 220;
export const DODECAGON_OUTER_PER_STACK = 15; // Sundodecagon: +dodecagon outer range per stack
export const DODECAGON_MIN = 2;
export const DODECAGON_DAMAGE = 2;
export const DODECAGON_KNOCKBACK = 24;
export const DODECAGON_FLASH_DURATION = 0.22; // render.js dodecagon flash value

// Ember Tetradecagon: a thin tetradecagonal annulus — an enemy is hit
// when its tetradecagon distance (the max projection on seven axes
// 180/7 degrees apart) falls between TETRADECAGON_INNER and the
// derived TETRADECAGON_OUTER. The extra 180/7-degree axes pull the
// diagonal in further: points just inside the Dodecagon's inner edge
// along a diagonal (e.g. (101,101), dodec distance ~138) fall inside
// TETRADECAGON_INNER here, while the body-touching outer edge still
// cuts both diagonal corners. It spares the inner band the pulse
// already covers and fires only when at least TETRADECAGON_MIN living
// enemies crowd the ring. Not pulse-family: hits acolyte-shielded
// enemies like Flare and Spark. No RNG draw. Evolution:
// Suntetradecagon (TETRADECAGON_OUTER_PER_STACK pre-wired).
export const TETRADECAGON_COST = 7;
export const TETRADECAGON_COOLDOWN = 4.5;
export const TETRADECAGON_INNER = 140;
// Q44: widened 190 -> 220 (210 left tetradecagon at 0/0/1 once the
// hexadecagon widening crowded it; same measured thin-annulus cause).
export const TETRADECAGON_OUTER = 220;
export const TETRADECAGON_OUTER_PER_STACK = 15; // Suntetradecagon: +tetradecagon outer range per stack
export const TETRADECAGON_MIN = 2;
export const TETRADECAGON_DAMAGE = 2;
export const TETRADECAGON_KNOCKBACK = 24;
export const TETRADECAGON_FLASH_DURATION = 0.22; // render.js tetradecagon flash value

// Ember Hexadecagon: a thin hexadecagonal annulus — an enemy is hit
// when its hexadecagon distance (the max projection on eight axes
// 22.5 degrees apart) falls between HEXADECAOGON_INNER and the
// derived HEXADECAOGON_OUTER. The denser axes pull points between
// the Tetradecagon's axes further in: a point at 33.75 degrees, e.g.
// (118,79), sits just inside TETRADECAGON_INNER yet below the
// hexadecagon inner edge, while the body-touching outer edge still
// cuts both diagonal corners. It spares the inner band the pulse
// already covers and fires only when at least HEXADECAOGON_MIN living
// enemies crowd the ring. Not pulse-family: hits acolyte-shielded
// enemies like Flare and Spark. No RNG draw. Evolution:
// Sunhexadecagon (HEXADECAOGON_OUTER_PER_STACK pre-wired).
export const HEXADECAOGON_COST = 7;
export const HEXADECAOGON_COOLDOWN = 4.5;
export const HEXADECAOGON_INNER = 140;
// Q44: widened 190 -> 220 (210 still left seeds 2-3 at 0 fires; densest
// axes give the smallest annulus area, so it needs the extra step).
export const HEXADECAOGON_OUTER = 220;
export const HEXADECAOGON_OUTER_PER_STACK = 15; // Sunhexadecagon: +hexadecagon outer range per stack
export const HEXADECAOGON_MIN = 2;
export const HEXADECAOGON_DAMAGE = 2;
export const HEXADECAOGON_KNOCKBACK = 24;
export const HEXADECAOGON_FLASH_DURATION = 0.22; // render.js hexadecagon flash value

// Q07: the ten polygon-ring shapes (Square, Hex, Octagon, Frame, Hexring,
// Octring, Decagon, Dodecagon, Tetradecagon, Hexadecagon) share one active
// family slot: any fire starts this single cooldown for all of them. The
// per-shape *_COOLDOWN constants above stay readable legacy aliases and
// must all equal this value; firePolygonRing mirrors the family cooldown
// into the firing shape's own field so old IDs remain inspectable.
export const POLYGON_RING_COOLDOWN = 4.5;

// Q08: the ten per-shape polygon evolution unlocks (Square/Hex/Octagon
// bands and the Frame->Hexadecagon thin annuli) are retired from the
// draft and the Hearth in favour of one `sunpolygon` offer. These ids
// are no longer META_UPGRADES entries, but old saves keep their ranks:
// sanitizeMetaSave() preserves them (maxRank 1) and unlockedBoons()
// maps any one of them to the unified `sunpolygon` unlock, so buying
// any legacy shape once still grants the consolidated boon.
export const LEGACY_POLYGON_UNLOCKS = ['sunsquare', 'sunhex', 'sunoctagon', 'sunframe', 'sunhexring', 'sunoctring', 'sundecagon', 'sundodecagon', 'suntetradecagon'];

export const DASH_COOLDOWN = 2.6;
export const DASH_TIME = 0.18;
export const DASH_SPEED = 620;
// Shadow Walker (Q15): a Swift Dash holder walks faster only while the
// lantern is at or below this charge fraction, trading a smaller light
// hole (radius follows charge) and scarce attack charge for speed. The
// bonus is recomputed from current charge every step - no stored state,
// so refuelling above the threshold removes it immediately. Dash speed
// itself is unchanged.
export const SHADOW_WALKER_CHARGE_FRACTION = 0.25;
export const SHADOW_WALKER_SPEED_MULT = 1.25;
export const DASH_DAMAGE = 1;
export const DASH_KNOCKBACK = 30;

// Ember Trail boon (roadmap L-059): a dash drops lingering light segments
// along its path, each burning an enemy standing on it once for
// DASH_TRAIL_DAMAGE. Segments are dropped every DASH_TRAIL_SPACING px and
// last DASH_TRAIL_DURATION; extra stacks lengthen them by
// DASH_TRAIL_DURATION_PER_STACK compounding. No stack means no segments,
// so existing runs are unchanged.
export const DASH_TRAIL_DURATION = 1.6;
export const DASH_TRAIL_DURATION_PER_STACK = 1.25;
export const DASH_TRAIL_RADIUS = 32;
export const DASH_TRAIL_DAMAGE = 1;
export const DASH_TRAIL_SPACING = 28;

// Boon rarity (roadmap L-013): weights for the weighted-without-replacement
// roll in boons.js; every EPIC_EVERY-th draft guarantees one Epic slot.
export const RARITY_WEIGHTS = { common: 3, rare: 2, epic: 1 };
export const EPIC_EVERY = 5;

export const CONTACT_INVULN = 0.9;
// Per-enemy contact cooldown, set only when a hit actually lands (see
// hurtPlayer()'s return value): a hit blocked by invulnerability or a
// dash must not consume it, or the enemy's next hit is delayed past
// the shield's expiry.
export const CONTACT_TOUCH_CD = 0.6;
// Q21: 6 -> 8. At 6 a blind detour doubled pickups (71 vs 33) yet died
// more (16 vs 12) with no wave gain; at 8 detour wins paired waves
// 11W/5T/4L (median wave 7 vs 6). 10 helped deaths but paired waves
// only 7W/8T/5L and wasted a median 32 charge on the cap. Magnet
// radius (56) is unchanged: widening it to 72 shrank the pickup gap
// and erased the detour advantage.
export const EMBER_CHARGE_VALUE = 8;
export const BRAZIER_RADIUS = 72;
export const BRAZIER_REGEN = 30; // charge per second inside a brazier
// Q37: below this charge fraction (the HUD .low / lowcharge threshold)
// the renderer guides the player to the nearest brazier — an arrow at
// the lantern plus a highlighted refuel ring — so recovery is not
// guesswork between the four symmetric corners. Render-only.
export const BRAZIER_GUIDE_FRACTION = 0.25;

// Render-only brazier dressing (render.js): a stone tripod bowl with a
// flickering two-tongue flame and a warm glow pool, instead of a flat
// glowing dot. The refuel boundary stays BRAZIER_RADIUS + PLAYER_RADIUS;
// these numbers only size the drawing.
export const BRAZIER_BOWL_RADIUS = 18;
export const BRAZIER_COAL_RADIUS = 13;
export const BRAZIER_GLOW_RADIUS = 36;
export const BRAZIER_FLAME_HEIGHT = 24;
export const BRAZIER_FLAME_INNER_HEIGHT = 14;
export const BRAZIER_SPARK_COUNT = 5;
export const BRAZIER_SPARK_HEIGHT = 20;
export const BRAZIER_SPARK_SIZE = 1.6;
// Ming arena (docs/MING_ART_HANDOFF.md stage 3, render.js): the arena PNG
// bakes its own corner torches ~26px from the real BRAZIERS positions; the
// mask radius hides each decorative flame and its glow (render-only).
export const ARENA_DECOR_TORCH_MASK_RADIUS = 50;
export const MAGNET_BASE_RADIUS = 56;

// Render-only particle dressing (render.js): simulation particles draw as
// velocity streaks (tail offset backwards by this many seconds of travel)
// shrinking to this fraction of their size as life runs out, and a pulse
// throws this many deterministic debris sparks on its expanding ring.
// PULSE_FLASH_DURATION is the pulseFlash value doPulse() sets; render.js
// derives the shockwave's expansion progress from it. The simulation is
// otherwise untouched: particles keep the same fields and update rule.
export const PARTICLE_TRAIL_TIME = 0.04;
export const PARTICLE_MIN_SIZE_FRACTION = 0.35;
export const PULSE_FLASH_DURATION = 0.22;
export const PULSE_DEBRIS_COUNT = 14;
export const PULSE_DEBRIS_SIZE = 1.5;

// Render-only keeper dressing (render.js): the lantern is drawn at this
// radius, and the body bobs vertically by this amplitude while the
// player moves, advancing by this phase per pixel travelled. These only
// size the drawing; the simulation is untouched.
export const LANTERN_DRAW_RADIUS = 7;
export const PLAYER_BOB_AMPLITUDE = 2;
export const PLAYER_BOB_PHASE_PER_PX = 0.3;
export const HURT_BLINK_RATE = 14; // toggles per second of remaining invulnerability

// Render-only enemy dressing (render.js): how far a shade's wisps trail
// behind its body and how far a skitter's legs reach past its body.
// The remaining detail offsets scale with the enemy's own radius; the
// simulation is untouched.
export const ENEMY_WISP_LENGTH = 9;
export const ENEMY_SKITTER_LEG_LENGTH = 5;

// Render-only lighting dressing (render.js): the darkness overlay erases
// light holes with a multi-stop falloff — a full-strength core out to
// LIGHT_HOLE_CORE_FRACTION of the hole radius, then a soft shoulder at
// LIGHT_HOLE_MID_FRACTION / LIGHT_HOLE_EDGE_FRACTION before fading to
// nothing at the edge — instead of one linear stop. BRAZIER_LIGHT_RADIUS
// / EMBER_LIGHT_RADIUS size the brazier and ember holes (the lantern hole
// uses the simulation's lanternRadius()). After the overlay, braziers get
// a faint warm tint at the light radius and dust motes drift inside the
// lantern and brazier holes. All render-only; the simulation, the
// lantern radius and the darkness alpha are unchanged.
export const DARKNESS_ALPHA = 0.88;
export const LIGHT_HOLE_CORE_FRACTION = 0.35;
export const LIGHT_HOLE_MID_FRACTION = 0.65;
export const LIGHT_HOLE_MID_STRENGTH = 0.55;
export const LIGHT_HOLE_EDGE_FRACTION = 0.85;
export const LIGHT_HOLE_EDGE_STRENGTH = 0.18;
export const BRAZIER_LIGHT_RADIUS = 125;
export const BRAZIER_LIGHT_STRENGTH = 0.9;
export const EMBER_LIGHT_RADIUS = 30;
export const EMBER_LIGHT_STRENGTH = 0.8;
export const BRAZIER_WARMTH_ALPHA = 0.16;
export const DUST_MOTE_COUNT = 12;
export const BRAZIER_DUST_MOTE_COUNT = 6;
export const DUST_MOTE_MAX_RADIUS = 1.3;
export const DUST_MOTE_MAX_ALPHA = 0.45;

// Q26 reduced FX: when the player enables Reduced effects, every attack
// flash in the post-darkness block is drawn at this globalAlpha cap (the
// per-flash stroke alpha still decays as before), so overlapping flashes
// saturate less and stay under the danger layer re-stamped after them.
// Render-only; the simulation and flash durations are unchanged.
export const REDUCED_FX_FLASH_ALPHA = 0.45;

// Full-window rendering (roadmap L-007): the canvas backing store follows
// the window at devicePixelRatio, capped here so a 3x+ display does not
// multiply the fill cost of the darkness overlay for no visible gain. The
// 960x600 world is letterboxed into it at a uniform scale (see
// Renderer.resize / computeViewport in src/render.js); the simulation
// bounds above are unchanged.
export const MAX_RENDER_DPR = 2;

export const ENEMY_TYPES = {
  shade:   { hp: 3,  speed: 58,  radius: 13, damage: 1, score: 10 },
  skitter: { hp: 2,  speed: 118, radius: 9,  damage: 1, score: 15 },
  brute:   { hp: 12, speed: 34,  radius: 22, damage: 2, score: 40 },
  bloom:   { hp: 4,  speed: 42,  radius: 14, damage: 1, score: 25, explodes: true },
  dart:    { hp: 3,  speed: 90,  radius: 11, damage: 1, score: 20 },
  leech:   { hp: 4,  speed: 70,  radius: 12, damage: 1, score: 30 },
  spitter: { hp: 4,  speed: 46,  radius: 12, damage: 1, score: 25 },
  thief:   { hp: 4,  speed: 78,  radius: 12, damage: 1, score: 35 },
  splitter:{ hp: 6,  speed: 50,  radius: 16, damage: 1, score: 30 },
  splitling:{ hp: 2, speed: 84,  radius: 10, damage: 1, score: 5 },
  acolyte: { hp: 5,  speed: 44,  radius: 13, damage: 1, score: 35 },
  warden:  { hp: 60, speed: 36,  radius: 30, damage: 2, score: 300, boss: true },
  husk:    { hp: 75, speed: 44,  radius: 28, damage: 2, score: 300, boss: true },
  pyre:    { hp: 90, speed: 48,  radius: 30, damage: 2, score: 500, boss: true },
};

// Each boss wave after the first adds this much Warden HP (wave 5: 60,
// wave 10: 90, wave 15: 120, ...), so stacked Bright Pulse does not
// trivialise later Wardens the way it does the first one.
export const WARDEN_HP_PER_EXTRA_BOSS_WAVE = 30;

// Non-warden enemies gain this much HP per tier of ENEMY_HP_TIER_WAVES
// waves (waves 1-5 base, 6-10 +1, 11-15 +2, ...), so late-game stacks of
// Bright Pulse / Thorn Glow do not one-shot everything the way flat HP
// did. Wardens scale separately, above, and are not affected by this.
export const ENEMY_HP_TIER_WAVES = 5;
export const ENEMY_HP_PER_TIER = 1;

// Enemies inside the lantern radius move at this fraction of their speed
// (light-fear). The slow weakens by LIGHT_FEAR_WEAKEN_PER_TIER per
// ENEMY_HP_TIER_WAVES waves (waves 1-5: 0.45, 6-10: 0.55, 11-15: 0.65,
// 16-20: 0.75, 21+: 0.85), capped at LIGHT_FEAR_SLOW_MAX so light never
// stops slowing enemies entirely: late waves must not remain a safe
// bubble that a pulse-and-kite player can hold enemies in indefinitely.
export const LIGHT_FEAR_SLOW = 0.45;
export const LIGHT_FEAR_WEAKEN_PER_TIER = 0.1;
export const LIGHT_FEAR_SLOW_MAX = 0.85;

// Husk (second boss, waves divisible by 10) HP grows by this much per
// extra 10-wave boss after the first (wave 10: 75, wave 20: 105, ...).
// It also takes only this fraction of pulse/dash knockback, so it keeps
// closing distance where a Warden can be held at bay.
export const HUSK_HP_PER_EXTRA_BOSS_WAVE = 30;
export const HUSK_KNOCKBACK_RESIST = 0.25;

// Pyre (third boss, waves divisible by 15) HP grows by this much per
// extra 15-wave boss after the first (wave 15: 90, wave 30: 120, ...).
// Its HP is below the wave-15 Warden's (120) because it ignores the
// light-fear slow and summons exploding blooms, so its pressure comes
// from closing distance in light, not from a longer HP grind.
export const PYRE_HP_PER_EXTRA_BOSS_WAVE = 30;

// Boss waves keep this fraction of the usual add pool (the Warden is added
// on top), so the fight stays readable without discarding whole enemy types.
export const BOSS_WAVE_ADD_FRACTION = 0.55;

// Boss summons appear on a ring this far from the boss, not on the arena
// edge like ordinary spawns: edge-spawned summons took seconds to reach the
// fight and never pressured it. They are re-rolled (up to 8 angles) to stay
// at least BOSS_SUMMON_MIN_PLAYER_DIST from the player, and spawnGrace
// still gives the player a beat before contact can land.
export const BOSS_SUMMON_RADIUS = 60;
export const BOSS_SUMMON_MIN_PLAYER_DIST = 80;
// Edge spawns re-roll up to 12 times to stay at least this far from the
// player so entry is readable (like boss summons); on all-miss the
// furthest try is used, not the last one.
export const SPAWN_MIN_PLAYER_DIST = 160;
// Seconds between a boss's summons, counted from that boss's own spawn
// (per-enemy summonTimer), not from the global tick: a tick-phase check
// summoned a pair on the first step for a boss spawned just before a
// multiple of 240, and made the next boss wait up to 4 s for the same
// first summon.
export const BOSS_SUMMON_INTERVAL = 4;
// Boss enrages (L-026): once a boss's HP falls to its enrage fraction of
// maxHp it enrages exactly once — it moves faster and summons twice as
// often for the rest of the fight. The Warden and Husk use the same
// fraction/multiplier/interval; the Husk's existing knockback resist
// makes its speed surge close distance a pulse cannot hold back, and the
// Pyre's halved bloom summons double its exploding pressure. Non-boss
// enemies never enrage.
export const WARDEN_ENRAGE_FRACTION = 0.5;
export const WARDEN_ENRAGE_SPEED_MULT = 1.5;
export const WARDEN_ENRAGE_SUMMON_INTERVAL = 2;
export const HUSK_ENRAGE_FRACTION = 0.5;
export const HUSK_ENRAGE_SPEED_MULT = 1.5;
export const HUSK_ENRAGE_SUMMON_INTERVAL = 2;
export const PYRE_ENRAGE_FRACTION = 0.5;
export const PYRE_ENRAGE_SPEED_MULT = 1.5;
export const PYRE_ENRAGE_SUMMON_INTERVAL = 2;
// Render-only pre-warning: a boss whose HP is within this fraction above
// its enrage threshold draws an amber ring, so the speed/summon surge is
// readable before it happens instead of only marked by the red ring
// after. The simulation enrages at the fraction itself, unchanged.
export const BOSS_ENRAGE_WARNING_BAND = 0.1;
// Render-only telegraph: render.js pulses a ring around a boss when its
// summonTimer is within this many seconds of expiring, so an incoming
// summon pair is visible before it appears on the 60px ring (like the
// dart wind-up ring). The simulation is unchanged: the timer still
// expires on its own schedule, and a cap-blocked summon keeps warning.
export const BOSS_SUMMON_WARNING = 0.5;
// Hard cap on enemies on the field, enforced for queued wave spawns and
// for boss summons alike. Boss summons fill only the slots actually free,
// so a summon at 29 enemies adds one, not a pair to 31; queued spawns wait
// (timer kept expired, as with a blocked summon) instead of flooding the
// field past the cap when the player is not killing fast enough.
export const MAX_ENEMIES = 30;

// Elite variants: from ELITE_MIN_WAVE, a seeded ELITE_CHANCE roll on each
// non-boss, non-summon spawn makes a larger, tougher variant of any normal
// enemy (x ELITE_HP_MULT HP, +ELITE_RADIUS_BONUS radius, x ELITE_SCORE_MULT
// score, guaranteed ELITE_EMBER_DROPS embers on kill). Bosses and boss
// summons are never elite, and waves 1-3 stay at their validated difficulty.
// Render-only: ELITE_RING_OFFSET sizes the pulsing gold ring drawEnemy()
// draws around an elite; the simulation is otherwise unchanged.
export const ELITE_MIN_WAVE = 4;
export const ELITE_CHANCE = 0.08;
export const ELITE_HP_MULT = 3;
export const ELITE_RADIUS_BONUS = 5;
export const ELITE_SCORE_MULT = 5;
export const ELITE_EMBER_DROPS = 2;
export const ELITE_RING_OFFSET = 4;

// Elite affixes (L-027): a naturally rolled elite (not a forced
// eliteOverride spawn) draws one more seeded roll and carries exactly one
// affix, in ELITE_AFFIX_IDS order. Forced spawns get affix null so tests
// can pin each branch without hunting for a lucky seed. Swift speeds the
// spawn, Armored halves incoming damage, Vampiric heals on a survived hit,
// and Explosive detonates on death like a bloom (blooms already explode,
// so an explosive bloom explodes only once). ELITE_AFFIXES is the
// bestiary-ready record (name/desc) alongside ENEMY_TYPES.
export const ELITE_AFFIX_IDS = ['swift', 'armored', 'vampiric', 'explosive'];
export const ELITE_AFFIXES = {
  swift: { name: 'Swift', desc: 'Moves faster.' },
  armored: { name: 'Armored', desc: 'Takes half damage.' },
  vampiric: { name: 'Vampiric', desc: 'Heals on a hit it survives.' },
  explosive: { name: 'Explosive', desc: 'Detonates on death like a bloom.' },
};
export const ELITE_SWIFT_MULT = 1.35;
export const ELITE_ARMORED_MULT = 0.5;
export const ELITE_VAMPIRIC_HEAL = 1;
// Minimum (post-Armor) hit damage for a Vampiric elite to heal: a
// per-step DOT tick (thornDps * dt, ~0.05) is not a hit it "survives"
// in any meaningful sense. Without this floor every tick healed +1,
// so Thorn Glow / Nova rings healed Vampiric elites faster than pulse
// damaged them and a wave could never clear (Q32).
export const ELITE_VAMPIRIC_MIN_HIT = 1;

// Bloom death blast (explode()): a killed bloom does not detonate
// instantly. damageEnemy() schedules a pending explosion after
// BLOOM_FUSE_TIME; render.js draws a pulsing ring at the player radius
// (plus a shrinking core) for the whole fuse, so killing a bloom near
// yourself is a visible, escapable choice, not a surprise hit. When the
// fuse fires, explode() hurts the player within
// BLOOM_BLAST_PLAYER_RADIUS and damages neighbouring enemies within
// BLOOM_BLAST_ENEMY_RADIUS (strict <), measured at fire time.
export const BLOOM_FUSE_TIME = 0.5;
export const BLOOM_BLAST_PLAYER_RADIUS = 72;
export const BLOOM_BLAST_ENEMY_RADIUS = 80;
export const BLOOM_BLAST_DAMAGE = 3;
// Q14 Pyromancer: a blast that kills a bloom detonates it, and that
// blast can kill another bloom, so chains recurse. Cap the nesting:
// one root kill detonates at most BLOOM_CHAIN_MAX_DEPTH blooms
// (depths 1..BLOOM_CHAIN_MAX_DEPTH inside explode()). Blasts still
// land past the cap (a capped bloom dies from its neighbour's blast,
// it just does not detonate further), so clusters are still rewarded
// — the chain just cannot wipe a whole screen from one burn kill.
export const BLOOM_CHAIN_MAX_DEPTH = 3;

// Dart (from wave 6): a fast, fragile chaser that periodically winds up
// (slow, telegraphed) and then bursts in a locked direction at
// DART_BURST_FACTOR x speed. The burst ignores the light-fear slow, so a
// player holding enemies in the lantern bubble cannot stall a burst; the
// wind-up is the counter-play (step aside while it crawls, then pulse).
// Between bursts the dart moves at normal speed for DART_REST_TIME.
export const DART_REST_TIME = 1.2;
export const DART_WINDUP_TIME = 0.6;
export const DART_BURST_TIME = 0.3;
export const DART_WINDUP_FACTOR = 0.3;
export const DART_BURST_FACTOR = 2.6;

// Leech (from wave 6): a charge-drainer. A landed contact hit costs the
// player this much extra charge on top of hurtPlayer()'s flat 8 and the
// normal HP damage, so holding a leech in the lantern is expensive. Its
// light-fear is only partly effective: in light it keeps
// 1 - (1 - lightSlowFactor) * LEECH_LIGHT_FEAR_MULT of its speed (0.835x
// on waves 1-5 instead of 0.45x) — immune-ish, not immune, so light
// still helps. No cooldown, charge cost, or RNG draw of its own.
export const LEECH_CONTACT_CHARGE_DRAIN = 12;
export const LEECH_LIGHT_FEAR_MULT = 0.3;

// Spitter (from wave 8): keeps its distance and fires a ranged projectile.
// It approaches until SPITTER_RANGE, retreats inside SPITTER_HOLD_RANGE,
// and between shots waits SPITTER_COOLDOWN; inside range it winds up
// (slow, locked aim) for SPITTER_WINDUP_TIME, then fires one projectile
// at SPITTER_PROJECTILE_SPEED that travels SPITTER_PROJECTILE_LIFE.
// Pulse and dash destroy projectiles in range, so the wind-up is the
// counter-play: clear the shot, or step out of the locked line.
export const SPITTER_RANGE = 240;
export const SPITTER_HOLD_RANGE = 180;
export const SPITTER_WINDUP_TIME = 0.7;
export const SPITTER_COOLDOWN = 2.2;
export const SPITTER_WINDUP_FACTOR = 0.3;
export const SPITTER_PROJECTILE_SPEED = 240;
export const SPITTER_PROJECTILE_RADIUS = 7;
export const SPITTER_PROJECTILE_DAMAGE = 1;
export const SPITTER_PROJECTILE_LIFE = 2.0;

// Thief (from wave 10): a fast snatcher. A landed contact hit steals up to
// THIEF_STEAL_COUNT nearest field embers within THIEF_STEAL_RADIUS of the
// thief (into its hoard) and the thief flees away from the player at
// THIEF_FLEE_SPEED_MULT for THIEF_FLEE_TIME; on death the hoard drops as
// embers at the death position, so killing it before it escapes pays back
// what it took. No cooldown, charge cost, or RNG draw of its own (the
// hoard drop uses fixed deterministic offsets, not the run RNG).
export const THIEF_STEAL_RADIUS = 90;
export const THIEF_STEAL_COUNT = 2;
export const THIEF_FLEE_TIME = 1.5;
export const THIEF_FLEE_SPEED_MULT = 1.35;

// Splitter (from wave 10): a bloated chaser that bursts on death into
// SPLITTER_CHILD_COUNT splitlings, offset SPLITTER_CHILD_OFFSET px either
// side. Children are ordinary non-elite chasers (tier-scaled HP like any
// non-boss type) and never split again; births respect MAX_ENEMIES, and
// a death outside `playing` splits nothing. No RNG draw of its own.
export const SPLITTER_CHILD_COUNT = 2;
export const SPLITTER_CHILD_OFFSET = 14;

// Acolyte (from wave 10): a slow chaser whose aura shields *other* living
// enemies within ACOLYTE_AURA_RADIUS (centre-to-centre) from pulse-family
// damage — the main pulse and Echo Pulse, including knockback. The acolyte
// itself is not shielded by its own aura (another acolyte can shield it),
// and dash strikes, flare, chain spark, Thorn Glow and bloom blasts still
// land, so the counter-play is to kill the acolyte with those first. The
// auto-pulse trigger likewise ignores shielded-only targets, so a pulse is
// never wasted on a shielded crowd. No charge, cooldown, or RNG draw.
export const ACOLYTE_AURA_RADIUS = 110;

// Skitter zigzag: its steering is rotated by up to SKITTER_WOBBLE radians
// off the straight line to the player, oscillating on the same sine phase
// as its speed pulsation. The rotation preserves speed magnitude, so the
// wobble changes the path (unpredictable intercept, harder to kite) without
// changing how fast a skitter closes distance.
export const SKITTER_WOBBLE = 0.45;
export const SKITTER_WOBBLE_FREQ = 7;
export const SKITTER_SPEED_PULSE = 0.35;

// Skitter lunge cycle (Q22): approach with the sine wobble above until
// within SKITTER_LUNGE_RANGE, then wind up (slow, aim locked at entry)
// and lunge in a straight locked line at SKITTER_LUNGE_FACTOR x speed,
// ignoring light-fear. The wind-up is the counter-play: step laterally
// during it and the lunge passes through the vacated spot. After a lunge
// the skitter waits SKITTER_LUNGE_COOLDOWN before it may wind up again.
export const SKITTER_LUNGE_RANGE = 130;
export const SKITTER_LUNGE_COOLDOWN = 1.2;
export const SKITTER_WINDUP_TIME = 0.5;
export const SKITTER_LUNGE_TIME = 0.35;
export const SKITTER_WINDUP_FACTOR = 0.3;
export const SKITTER_LUNGE_FACTOR = 2.6;

// Brute charge cycle (Q23): approach until within BRUTE_CHARGE_RANGE, then
// wind up (slow, aim tracks the player but only at BRUTE_TURN_RATE rad/s,
// so a lateral sidestep outruns the aim), charge in a straight locked
// line at BRUTE_CHARGE_FACTOR x speed ignoring light-fear, then recover
// stationary for BRUTE_RECOVERY_TIME — the escape window. After recovery
// the brute waits BRUTE_CHARGE_COOLDOWN before it may wind up again.
export const BRUTE_CHARGE_RANGE = 60;
export const BRUTE_CHARGE_COOLDOWN = 2.0;
export const BRUTE_WINDUP_TIME = 1.5;
export const BRUTE_CHARGE_TIME = 0.5;
export const BRUTE_RECOVERY_TIME = 1.0;
export const BRUTE_WINDUP_FACTOR = 0.3;
export const BRUTE_CHARGE_FACTOR = 3.5;
export const BRUTE_TURN_RATE = 0.6;

// World events: from WORLD_EVENT_MIN_WAVE, each wave rolls once (seeded)
// for a chance of one modifier for that wave only — never stacked, and the
// next wave re-rolls, so an event is a wave-long condition, not a buff that
// accumulates. Fog surge shrinks the lantern radius (lanternRadius(), so the
// light hole, light-fear and Thorn Glow all follow), ember storm makes every
// non-elite kill drop an ember, and restless dark speeds spawns up while
// slowing the lantern drain. Waves 1-3 stay at their validated behaviour.
export const WORLD_EVENT_MIN_WAVE = 4;
export const WORLD_EVENT_CHANCE = 0.35;
export const WORLD_EVENT_IDS = ['fog-surge', 'ember-storm', 'restless-dark'];
export const FOG_RADIUS_MULT = 0.8;
export const RESTLESS_SPEED_MULT = 1.15;
export const RESTLESS_DRAIN_MULT = 0.85;

// Gamepad input (src/input.js): left-stick axes below this magnitude count
// as centred, so stick drift does not walk the player. Standard button
// mapping: 0 (A) frame-level only (Hearth activation), 1 (B) dash,
// 9 (Start) pause/start, 12-15 D-pad. Pulse auto-triggers inside the
// simulation (roadmap L-009), so no button activates it.
// Presentation-only; the simulation sees the same dx/dy and queued
// dash action as keyboard input.
export const GAMEPAD_DEADZONE = 0.25;

// Meta-progression (roadmap L-005, src/game/meta.js): Ashes are banked
// soft currency earned on every finished run — death is progress, never
// pure loss — and Hearth upgrades bought with them (purchase flow is
// L-010, src/game/meta.js buyUpgrade()).
// Earn rates are per finished run: every banish, every cleared wave
// (wave - 1 at game over), every boss banish and every elite banish.
// Upgrade effects apply linearly per rank up to maxRank, and meta.js
// clamps stored ranks to maxRank, so a corrupt save cannot stack past
// the cap. Daily runs are exempt from the bonuses (shared challenge),
// but still bank Ashes like any other finished run.
export const ASHES_PER_KILL = 1;
export const ASHES_PER_WAVE_CLEARED = 5;
export const ASHES_PER_BOSS_BANISH = 25;
export const ASHES_PER_ELITE_BANISH = 5;
export const ASHES_PER_THIEF_BANISH = 3;
export const META_UPGRADES = [
  { id: 'hardy-heart', name: 'Hardy Heart', maxRank: 3, hpPerRank: 1, costs: [10, 25, 50], desc: '+1 starting HP per rank' },
  { id: 'lantern-focus', name: 'Lantern Focus', maxRank: 3, radiusPerRank: 12, costs: [10, 25, 50], desc: '+12 lantern radius per rank' },
  { id: 'warm-braziers', name: 'Warm Braziers', maxRank: 3, brazierRegenPerRank: 0.15, costs: [10, 25, 50], desc: '+15% brazier refuel per rank' },
  // Boon unlocks (roadmap L-011): maxRank 1 and a `boon` field instead of a
  // per-rank bonus — buying one adds that boon to the rollBoons() pool for
  // normal (non-Daily) runs. metaBonuses() ignores them (no per-rank fields).
  { id: 'glass-lantern', name: 'Glass Lantern', maxRank: 1, costs: [30], boon: 'glass-lantern', desc: 'Unlocks the Glass Lantern boon: pulses can critically strike for double damage' },
  { id: 'ember-greed', name: 'Ember Greed', maxRank: 1, costs: [30], boon: 'ember-greed', desc: 'Unlocks the Ember Greed boon: score converts to bonus Ashes at game over' },
  { id: 'echo-pulse', name: 'Echo Pulse', maxRank: 1, costs: [30], boon: 'echo-pulse', desc: 'Unlocks the Echo Pulse boon: pulses fire a delayed second nova for half damage' },
  { id: 'arc-web', name: 'Arc Web', maxRank: 1, costs: [30], boon: 'arc-web', desc: 'Unlocks the Arc Web boon: Chain Sparks arc to one more enemy per stack' },
  { id: 'ember-trail', name: 'Ember Trail', maxRank: 1, costs: [30], boon: 'ember-trail', desc: 'Unlocks the Ember Trail boon: dashes leave a lingering light trail that burns enemies' },
  { id: 'solar-crown', name: 'Solar Crown', maxRank: 1, costs: [30], boon: 'solar-crown', desc: 'Unlocks the Solar Crown boon: pulses hitting 3+ enemies deal bonus damage to each' },
  { id: 'glass-bloom', name: 'Glass Bloom', maxRank: 1, costs: [30], boon: 'glass-bloom', desc: 'Unlocks the Glass Bloom boon: pulses charm blooms, making them flee and spare you on death' },
  { id: 'comet-heart', name: 'Comet Heart', maxRank: 1, costs: [30], boon: 'comet-heart', desc: 'Unlocks the Comet Heart boon: dash strikes deal bonus damage and knockback' },
  { id: 'deep-coat', name: 'Deep Coat', maxRank: 1, costs: [30], boon: 'deep-coat', desc: 'Unlocks the Deep Coat boon: dashes leave a light puddle that slows enemies' },
  { id: 'sunpiercer', name: 'Sunpiercer', maxRank: 1, costs: [30], boon: 'sunpiercer', desc: 'Unlocks the Sunpiercer boon: Solar Lash strikes one more weakened enemy per stack' },
  { id: 'sunburst', name: 'Sunburst', maxRank: 1, costs: [30], boon: 'sunburst', desc: 'Unlocks the Sunburst boon: Flare cones widen per stack' },
  { id: 'counterflare', name: 'Counterflare', maxRank: 1, costs: [30], boon: 'counterflare', desc: 'Unlocks the Counterflare boon: Ember Reprisal bursts reach further per stack' },
  { id: 'sunlance', name: 'Sunlance', maxRank: 1, costs: [30], boon: 'sunlance', desc: 'Unlocks the Sunlance boon: Radiant Lance corridors widen per stack' },
  { id: 'sunshower', name: 'Sunshower', maxRank: 1, costs: [30], boon: 'sunshower', desc: 'Unlocks the Sunshower boon: Sunfall splashes reach further per stack' },
  { id: 'suntether', name: 'Suntether', maxRank: 1, costs: [30], boon: 'suntether', desc: 'Unlocks the Suntether boon: Lantern Tether reaches further and pulls harder per stack' },
  { id: 'sunsnipe', name: 'Sunsnipe', maxRank: 1, costs: [30], boon: 'sunsnipe', desc: 'Unlocks the Sunsnipe boon: Sunshot snipes from further away per stack' },
  { id: 'sunjavelin', name: 'Sunjavelin', maxRank: 1, costs: [30], boon: 'sunjavelin', desc: 'Unlocks the Sunjavelin boon: Ember Javelin reaches further and flies faster per stack' },
  { id: 'sunring', name: 'Sunring', maxRank: 1, costs: [30], boon: 'sunring', desc: 'Unlocks the Sunring boon: Radiant Ring reaches further per stack' },
  { id: 'suncross', name: 'Suncross', maxRank: 1, costs: [30], boon: 'suncross', desc: 'Unlocks the Suncross boon: Ember Cross arms widen per stack' },
  { id: 'sunbackdraft', name: 'Sunbackdraft', maxRank: 1, costs: [30], boon: 'sunbackdraft', desc: 'Unlocks the Sunbackdraft boon: Backdraft cone widens per stack' },
  { id: 'sunflank', name: 'Sunflank', maxRank: 1, costs: [30], boon: 'sunflank', desc: 'Unlocks the Sunflank boon: Ember Flank cones widen per stack' },
  { id: 'sunarc', name: 'Sunarc', maxRank: 1, costs: [30], boon: 'sunarc', desc: 'Unlocks the Sunarc boon: Ember Arc widens per stack' },
  { id: 'sunx', name: 'Sunx', maxRank: 1, costs: [30], boon: 'sunx', desc: 'Unlocks the Sunx boon: Ember X arms widen per stack' },
  { id: 'sunenvelop', name: 'Sunenvelop', maxRank: 1, costs: [30], boon: 'sunenvelop', desc: 'Unlocks the Sunenvelop boon: Ember Envelop reaches further per stack' },
  { id: 'sunbreaker', name: 'Sunbreaker', maxRank: 1, costs: [30], boon: 'sunbreaker', desc: 'Unlocks the Sunbreaker boon: Lantern Breaker deals more damage per stack' },
  { id: 'sunfarfall', name: 'Sunfarfall', maxRank: 1, costs: [30], boon: 'sunfarfall', desc: 'Unlocks the Sunfarfall boon: Ember Farfall splash radius grows per stack' },
  { id: 'sunscour', name: 'Sunscour', maxRank: 1, costs: [30], boon: 'sunscour', desc: 'Unlocks the Sunscour boon: Ember Scour reaches further per stack' },
  { id: 'suntail', name: 'Suntail', maxRank: 1, costs: [30], boon: 'suntail', desc: 'Unlocks the Suntail boon: Ember Tail corridor widens per stack' },
  { id: 'sunwake', name: 'Sunwake', maxRank: 1, costs: [30], boon: 'sunwake', desc: 'Unlocks the Sunwake boon: Ember Wake sector widens per stack' },
  { id: 'sunpincer', name: 'Sunpincer', maxRank: 1, costs: [30], boon: 'sunpincer', desc: 'Unlocks the Sunpincer boon: Ember Pincer cones widen per stack' },
  { id: 'sundiamond', name: 'Sundiamond', maxRank: 1, costs: [30], boon: 'sundiamond', desc: 'Unlocks the Sundiamond boon: Ember Diamond band reaches further per stack' },
  // Q08: one Sunpolygon unlock replaces the nine per-shape polygon
  // evolution unlocks (see LEGACY_POLYGON_UNLOCKS above).
  { id: 'sunpolygon', name: 'Sunpolygon', maxRank: 1, costs: [30], boon: 'sunpolygon', desc: 'Unlocks the Sunpolygon boon: every polygon ring and band reaches further per stack' },
  { id: 'sunshell', name: 'Sunshell', maxRank: 1, costs: [30], boon: 'sunshell', desc: 'Unlocks the Sunshell boon: Ember Shell outer edge reaches further per stack' },
  { id: 'sunstar', name: 'Sunstar', maxRank: 1, costs: [30], boon: 'sunstar', desc: 'Unlocks the Sunstar boon: Ember Star spokes widen per stack' },
  { id: 'sunrhombus', name: 'Sunrhombus', maxRank: 1, costs: [30], boon: 'sunrhombus', desc: 'Unlocks the Sunrhombus boon: Ember Rhombus outer edge reaches further per stack' },
  { id: 'suncrescent', name: 'Suncrescent', maxRank: 1, costs: [30], boon: 'suncrescent', desc: 'Unlocks the Suncrescent boon: Ember Crescent outer edge reaches further per stack' },
  { id: 'suneclipse', name: 'Suneclipse', maxRank: 1, costs: [30], boon: 'suneclipse', desc: 'Unlocks the Suneclipse boon: Ember Eclipse outer edge reaches further per stack' },
  { id: 'sundiagonal', name: 'Sundiagonal', maxRank: 1, costs: [30], boon: 'sundiagonal', desc: 'Unlocks the Sundiagonal boon: Ember Diagonal outer edge reaches further per stack' },
  { id: 'sunbroadside', name: 'Sunbroadside', maxRank: 1, costs: [30], boon: 'sunbroadside', desc: 'Unlocks the Sunbroadside boon: Ember Broadside outer edge reaches further per stack' },
  // Lantern unlock (roadmap L-019): like a boon unlock but with a
  // `lantern` field — buying it adds 'flicker' to unlockedLanterns().
  { id: 'flicker-lantern', name: 'Flicker Lantern', maxRank: 1, costs: [30], lantern: 'flicker', desc: 'Unlocks the Flicker lantern: radius breathes and bursts out periodically' },
];

// Trials vows (roadmap L-012): free, toggleable difficulty modifiers set at
// the Hearth. Each multiplies score/Ashes on every run while active and
// composes multiplicatively with the other vow and with upgrade bonuses.
// Faster Dark only speeds the lantern drain; Fragile Flame costs starting
// HP (floored at 2 by Game.startGame). Daily runs ignore vows, like the
// other meta bonuses.
export const TRIAL_VOWS = [
  { id: 'faster-dark', name: 'Faster Dark', drainMult: 1.25, scoreMult: 1.25, ashesMult: 1.25, hpDelta: 0, desc: 'Lantern drains 25% faster · +25% score and Ashes' },
  { id: 'fragile-flame', name: 'Fragile Flame', drainMult: 1, scoreMult: 1.5, ashesMult: 1.5, hpDelta: -2, desc: 'Start with 2 less HP · +50% score and Ashes' },
];

// Glass Lantern boon (L-011): each pulse hit independently crits for
// GLASS_LANTERN_CRIT_MULT damage, with chance scaling with sqrt(stacks)
// like the other boons and capped so stacked Glass Lanterns never crit
// every hit. No crit roll is drawn when the player holds no stack, so
// existing seeded runs are byte-identical.
export const GLASS_LANTERN_CRIT_CHANCE = 0.25;
export const GLASS_LANTERN_CRIT_MULT = 2;
export const GLASS_LANTERN_CRIT_MAX = 0.5;

// Ember Greed boon (L-011): at game over, each EMBER_GREED_SCORE_PER_ASH
// of score earns a bonus Ash, scaled by sqrt(stacks) — a meta-progression
// boon (power for the next run, not this one), so it is applied in
// meta.js ashesForRun() rather than in the simulation's derivedStats().
export const EMBER_GREED_SCORE_PER_ASH = 100;

// Hall of Records (roadmap L-006): how many finished runs the local
// top-runs table keeps. Score ranks first, then wave, then kills.
export const RECORDS_LIMIT = 10;
