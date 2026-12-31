# Emberlight — Game Design Document

## Current direction — The Descent

[Dungeon design and progression](docs/DESCENT-DESIGN-PL.md) defines the
new expedition. [Q70–Q100](docs/DESCENT.md) is the implementation queue.
The arena rules below describe Classic and the basis for Daily. They do
not limit expedition world size, progression or goals. Features on the
new roadmap remain planned until checked off.

## Identity
- **Name:** Emberlight — Keeper of the Drowning Lanterns
- **Genre:** Top-down 2D arena roguelite / light-survival
- **Platform:** Browser (HTML5 Canvas 2D), desktop keyboard + mouse
- **Visual direction:** Dark, wet stone courtyard in deep indigo; warm gold/orange
  lantern light punched out of near-black darkness. Readability first: light radius
  *is* the central visual and the central resource.

## Original concept
You are a lantern-keeper in a flooded courtyard being drowned by the dark.
Shades hunt in shadow and are slowed — not killed — by light. Your lantern
drains constantly, so camping is suicide: you must shuttle between four
braziers and gather embers dropped by the banished, spending charge on pulses
and dashes. Every wave cleared offers a boon; every fifth wave a Warden rises.

## Core loop
1. Survive a wave of spawning Shades / Skitters / Brutes / Blooms.
2. Keep lantern charge up via braziers (corners) and ember pickups.
3. Use pulse (Space) to clear a ring and dash (Shift) to control space, strike
   through enemies, and survive contact.
4. Clear the wave → choose 1 of 3 boons → next wave, harder and denser.
5. Die → score, wave reached, and banish count are recorded; best score persists.

## Player objectives
- Survive as many waves as possible and score as high as possible.
- No win state in v0.1; depth comes from boon builds and wave escalation.

## Mechanics (current)
| System | Detail |
|---|---|
| Movement | WASD / arrows, 220 px/s, clamped to arena |
| Pulse | Space; costs 14 charge, 2.2 s cooldown, AoE damage + knockback |
| Dash | Shift; 0.18 s burst, brief invulnerability, 2.6 s cooldown; strikes enemies passed through (1 damage + knockback, once per dash); with no movement input, continues in the last walking direction (initially east) |
| Lantern charge | 0–100; drains 2.4/s; radius = 90 + charge·1.7 (+ boon) |
| Braziers | 4 fixed corner glows; +30 charge/s inside radius |
| Embers | Dropped by ~55% of kills; +6 charge, +10 score, magnet radius |
| Enemies in light | 55% slower early on (fear of light), weakening +10 points per 5-wave tier (waves 6–10: 45% slower, 11–15: 35%, 16–20: 25%, 21+: 15%, capped); Thorn Glow boon burns them |
| Contact | Damage + 8 charge loss, 0.9 s invulnerability |
| Boons | 8 classic stackable upgrades, 3 offered between waves (top-row or numpad 1/2/3, or click); at least one damaging boon (Bright Pulse / Thorn Glow) is always offered; Bright Pulse, Thorn Glow, Wide Lantern, Ember Magnet and Heavy Lantern scale with sqrt(stacks) (Steady Flame / Swift Dash exponentially; Vital Ember linear), so the first stack is full value and further stacks diminish. Two more boons — Glass Lantern (pulse crits for double damage) and Ember Greed (score converts to bonus Ashes at game over) — join the pool only after a one-time 🔥 30 Hearth unlock (Daily runs keep the classic eight) |
| Waves | Seeded composition; Skitters ≥2, Brutes ≥3, Blooms ≥4, Darts from wave 6 (1 + ⌊wave/4⌋), boss every 5 (Warden, Husk on %10, Pyre on %15; boss waves keep ~55% of a shuffled add pool, so all types appear); non-boss enemies gain +1 HP per 5-wave tier (waves 1–5 base, 6–10 +1, 11–15 +2, …) |
| World events | From wave 4, a seeded 35% roll gives one wave-long modifier (never stacked; next wave re-rolls): fog surge (lantern radius ×0.8), ember storm (every banish drops an ember), or restless dark (spawns ×1.15 speed, drain ×0.85). Announced on the wave/boss banner and kept in the HUD for the wave |

## Enemy roster
- **Shade** — basic chaser. **Skitter** — fast, zigzagging. **Brute** — slow,
  tanky, 2 damage. **Bloom** — explodes on death, hurting player (within a
  72px ring drawn around it) and neighbours (within 80px).
  **Dart** (waves 6+) — fragile (3 HP base) and fast; periodically winds up
  (slow, pulsing-ring telegraph) then bursts in a locked direction at 2.6×
  speed, ignoring light-fear, so stepping aside during the wind-up is the
  counter-play.
- **Elite** (waves 4+) — a seeded 8% roll on non-boss, non-summon spawns
  makes a larger variant of any normal enemy: 3× HP, +5 radius, 5× score,
  and a guaranteed 2 ember drops on kill, marked by a pulsing gold ring.
  Bosses and boss summons are never elite.
  **Warden** (boss, waves 5/25/35…) — large (60 HP on wave 5, 20 base
  pulses; +30 HP per later Warden wave: 180 on wave 25), periodic shade
  summons (near the boss, not on the arena edge; pulsing warning ring in
  the 0.5 s before a summon).
- **Husk** (boss, waves 10/20/40…) — replaces the Warden every 10th wave
  not taken by the Pyre (wave 30 is a Pyre);
  faster (44 px/s), resists 75% of pulse/dash knockback, periodic
  skitter summons (near the boss, not on the arena edge; pulsing
  warning ring in the 0.5 s before a summon); 75 HP on wave
  10, +30 per later Husk wave (105 on wave 20).
- **Pyre** (boss, waves 15/30/45…) — replaces the Warden/Husk on waves
  divisible by 15; ignores the light-fear slow, periodic exploding-bloom
  summons (near the boss, not on the arena edge; pulsing warning ring in
  the 0.5 s before a summon); 90 HP on wave 15, +30
  per later Pyre wave (120 on wave 30).

## Progression
Boon stacks only during a run, plus Hearth meta-progression between runs:
finished runs bank Ashes (1 per banish, 5 per cleared wave, 25 per boss,
5 per elite banish) that buy permanent starting upgrades at the Hearth
(Hardy Heart +1 HP, Lantern Focus +12 lantern radius, Warm Braziers
×1.15 brazier regen; ranks 1–3 at 🔥 10/25/50). Daily Lantern runs ignore
Hearth bonuses but still bank Ashes. Best score/wave, the Hall of Records
and achievements persist in `localStorage`.

## Design principles
1. Light is weapon, resource, and readability system — never decorative only.
2. One meaningful decision per wave (boon) and one per moment (pulse vs. dash vs. refuel).
3. Danger must be visible before it hurts: spawn grace, enemy health bars, HUD cooldowns.
4. Deterministic seeded logic so balance changes are testable headlessly.

## Current gameplay systems
Menu / playing / paused / boon / game-over states; fixed 60 Hz simulation;
synthesized WebAudio SFX over a sustained low ambient drone; screen shake
(toggleable); mute (M); pause via P/Esc or the HUD pause button.
