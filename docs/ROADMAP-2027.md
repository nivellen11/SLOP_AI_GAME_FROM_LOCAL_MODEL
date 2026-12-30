# Emberlight 2027 — Big Roadmap & Research Brief for the Looper Agent

> **Status:** Research and design only. Written 2026-12-30 at the user's request.
> **No game code was changed for this document.** It is a backlog and direction
> brief for future autonomous iterations (the Ralph loop).
> **How to use:** Pick exactly one numbered task (L-###) per iteration, in
> priority order unless `PROGRESS.md` records a regression. Follow `AGENTS.md`:
> one meaningful improvement, `npm run verify` green, docs updated, commit on
> `ralph`, stop. Do not renumber tasks; mark them done in place.
> **Related docs:** `GAME_DESIGN.md` (current design), `ARCHITECTURE.md`
> (current stack), `PROGRESS.md` (state + the earlier "Roguelike depth ideas"
> list, whose items are absorbed into Epics C/D/E below).

---

## 1. TL;DR — the honest big answer

**North star (user's words):** become the best, most-played game of 2027.

**Reality check:** Steam's overall most-played chart is permanently owned by
free live-service giants (Counter-Strike 2, Dota 2, PUBG, Apex — see §3).
No solo-built browser roguelite out-plays them, and pretending otherwise
would poison every design decision. The winnable war — the one actually
being won by games like Emberlight's cousins — is:

> **Be the definitive "one more run" lantern roguelite: the game Steam Deck
> players open for 20 minutes every evening, streamers clip, and friends
> pass a shared seed around.**

That is a real, reachable 2027 target. In 2026 the Steam Deck most-played
chart was *dominated* by roguelikes/roguelites (Slay the Spire 2 at #1,
Megabonk, Balatro, The Binding of Isaac, Brotato, Vampire Survivors, Hades
and Hades II all in the top ranks — §3). Emberlight already belongs to the
winning genre. What it lacks is everything that turns a good 10-minute
arena loop into a 100-hour game:

1. **Meta-progression** — death currently gives you nothing but a best-score
   number. Every hit roguelite makes death *productive* (Hades' Mirror,
   Dead Cells' cells). This is the single biggest missing system.
2. **Buildcraft** — 8 stackable stat boons make one optimal build. Hits offer
   synergies, evolutions, rarities and archetypes players argue about.
3. **A world bigger than one screen** — one fixed 960×600 courtyard, four
   fixed braziers. No exploration, no risk/reward geography, no chapters.
4. **An ending and a reason to chase it** — no win state, no ascension,
   no endgame. Waves just scale until you die.
5. **Atmosphere you can feel** — the light/dark look is already the game's
   identity, but there is no music (one synth drone), no story fragments,
   no hub, no weather beyond 3 wave modifiers, no cosmetic identity.
6. **Retention hooks** — no daily run, no achievements, no seed sharing,
   no leaderboards, no challenges. Nothing brings a player back tomorrow.
7. **A storefront presence** — no Steam page, no demo, no chase for the
   Steam Deck audience that buys exactly this genre.

**Engine verdict (see §4 for the full analysis): do NOT switch engines.**
Stay on vanilla Canvas 2D + pure seeded simulation. It is the entire reason
100 automated iterations could land safely, and a rewrite to Godot would
throw away 189 tests, the deterministic bot gates, and the Ralph loop's
ability to verify anything headlessly. Godot becomes the right answer only
if Emberlight later forks into a native Steam/console project — as a
separate decision, never as a mid-loop migration. The one engine-adjacent
upgrade worth a *timeboxed spike* (outside the loop) is PixiJS for the
renderer, only if profiling proves Canvas 2D is the bottleneck.

**One-sentence strategy:** keep the lantern — the best mechanic in the
game — and build Hades' meta, Vampire Survivors' buildcraft, Slay the
Spire's structure, and a daily-seed habit around it.

---

## 2. What Emberlight is today (audit, 2026-12-30)

Evidence: `GAME_DESIGN.md`, `ARCHITECTURE.md`, `PROGRESS.md`, `src/game/`
(~2,100 lines of tests guard ~1,400 lines of simulation), `git log`.

### Strengths worth protecting at all costs

| Asset | Why it matters |
|---|---|
| **Light = weapon + resource + readability** | A genuinely unique, ownable mechanic. Lantern radius derives from charge (`game.js` `lanternRadius()`), slows enemies in it (light-fear), burns them with Thorn Glow, and *is* the darkness-overlay hole in `render.js`. One number drives mechanic, picture and HUD. This is the brand. |
| **Pure, seeded, DOM-free simulation** (`src/game/`) | 189 tests incl. a 180 s headless bot gate (must reach wave ≥4, ≥50 kills), a 600 s invariant fuzz gate, and real-browser smoke tests. Every balance change is regression-testable. Most indie projects cannot do this; the loop can. |
| **Readable danger** | Telegraphs everywhere: Dart wind-up ring, boss summon rings, Bloom blast ring, brazier refuel ring, magnet ring, pulse ring drawn over darkness. Design principle 3 is already lived, not just written. |
| **Content already planted** | 5 enemy types + elites (wave 4+), 3 bosses (Warden/Husk/Pyre) with summons, wave-long world events since iteration 100, gamepad support, synthesized SFX + ambient drone, screen-shake toggle, responsive UI pass. |
| **Zero dependencies, instant play** | `index.html` + ES modules, no install. For itch.io/web/demo funnel this is a superpower Godot web exports cannot match (single-threaded WASM, big download). |

### Gaps (the roadmap exists to close these)

| Gap | Severity | Evidence |
|---|---|---|
| No meta-progression | **Critical** | `GAME_DESIGN.md`: "Boon stacks only; no meta-progression, levels, or unlocks yet." Only `emberlight.bestScore` / `bestWave` persist (`src/main.js`). |
| No win state / endgame / ascension | **Critical** | "No win state in v0.1" (`GAME_DESIGN.md`); `PROGRESS.md` limitation: "Three bosses but no endgame." |
| Build depth is 8 stat sticks | **High** | `src/game/boons.js`: 8 boons, all "+% to a derived stat" in `derivedStats()`. No synergies, rarities, evolutions, actives, or playstyle forks. |
| One fixed arena, 4 fixed braziers | **High** | `ARENA_W/H = 960×600` (`constants.js`); braziers are the corners. No camera, no obstacles, no light occlusion, no geography decisions. |
| No characters / weapons / starting choices | **High** | One keeper, radial pulse + dash. Mouse aim tracked but unused (`PROGRESS.md` limitation). |
| No retention systems | **High** | No daily/weekly seeded challenge, achievements, challenges, codex, leaderboards, seed sharing — despite the sim being *already seeded and deterministic*, i.e. these are nearly free. |
| No narrative layer | Medium | No lore, hub, NPCs, or death-dialogue. Hades proved death-as-story is the retention engine for this genre. |
| Audio is SFX synth + one drone | Medium | `src/audio.js`: no music, no adaptive layers, no boss stingers beyond cues. Atmosphere task explicitly requested. |
| Enemy roster is 5 chasers + 3 summon bosses | Medium | All non-boss enemies seek the player with a twist. Nothing attacks *charge* (the core resource), splits, shoots, steals, or shields — the interesting design space is untouched. |
| No touch controls | Medium | Keyboard + gamepad only. Deck/touch/handheld audience is the genre's home crowd. |
| Never human-playtested | **High** | `PROGRESS.md`: "not yet play-tested by a human; balance is plausible but unvalidated by feel." Every future feature compounds this risk until a human plays. |
| No distribution surface | **Critical (business)** | Browser-only behind a loopback dev server. No itch.io page, no Steam page/demo, no capsule art, no wishlist funnel. |

Content inventory for scale: **8 boons · 5 enemies · 3 bosses · 3 world
events · 1 arena · 1 keeper · 0 meta systems · 0 endings.**
For comparison, the genre's floor in 2026 is dozens of weapons/relics,
hundreds of hours of unlocks, and a daily challenge. The gap is not talent
or tech — it is *systems*, and systems are exactly what an autonomous loop
builds well, one verified iteration at a time.

---

## 3. What Steam actually says in 2026 (research)

Sources checked 2026-12-30; links in §9. Treat yearly-tier lists as
directional (Valve publishes tiers, not exact figures).

### 3.1 The overall charts are the wrong target

Steam's Best of 2026 "Most Played" Platinum tier is Peak, R.E.P.O.,
Terraria, Cyberpunk 2077, Counter-Strike 2, GTA V, Palworld, Stardew
Valley, Dota 2, Apex Legends… Top Sellers Platinum is CS2, Apex, Marvel
Rivals, Warframe, Path of Exile 2 territory. These are free-to-play live
services and AAA catalog titles. **Lesson: do not chase the overall chart.
Chase the segment chart where a lantern roguelite can actually be #1.**

### 3.2 The segment Emberlight can win: roguelite + Steam Deck

- **Steam Deck Most Played 2026 (Valve's year list):** roguelites took the
  top of the chart — Slay the Spire 2 #1, with Hades II, Megabonk (#7 on
  the year chart), Slay the Spire, Balatro, Mewgenics (#11), Hades, Brotato
  and Vampire Survivors all ranked. Weekly Deck charts through December
  2026 repeat the same names. Valve's own read: players want games they
  can "drop in twenty minutes and pick back up whenever."
- **Best of 2026, Deck Platinum:** Megabonk, Balatro, Slay the Spire,
  Slay the Spire 2, The Binding of Isaac: Rebirth, Hades. Gold: Hades II,
  Brotato, Vampire Survivors, Mewgenics, Dave the Diver.
- **New Releases Platinum 2026:** Slay the Spire 2 is the roguelite
  representative among AAA sequels. GameDiscoverCo's 2026 units-sold
  estimates put **Slay the Spire 2 at #3 overall** — behind two cheap
  co-op party games (Meccha Chameleon, How to Fish) and *ahead of almost
  every AAA release*. That is the size of the prize for a great roguelite.

**Design consequences for Emberlight:**

- **Steam Deck is a primary platform, not a port.** Short resumable runs,
  perfect gamepad (already landed), readable at 1280×800, suspend/resume
  safe, big fonts. Several backlog tasks below exist only for this.
- **Run length sweet spot: 15–40 minutes to a "night" victory**, with
  pause-anywhere and (later) mid-run save/resume. Vampire Survivors and
  Balatro won by fitting into commutes and couch sessions.
- **Controller-first UI** beats mouse-first UI in this segment. Every new
  screen (Hearth, Codex, daily) must be fully navigable with D-pad/stick.

### 3.3 The co-op "friendslop" wave — lucrative, viral, and a trap if early

GameDiscoverCo's 2026 estimates: two-person party games topped units sold;
8 of the top-20 sellers were indie (vs 2 in the same slots in 2025).
PEAK sold ~11M copies in two months at $7.99; R.E.P.O. ~16M estimated;
Lethal Company started the wave. The formula: tiny teams, $5–$10, 2–4
players, streamer clips do the marketing, record concurrent crowds grow
each year (197k in 2023 → 350k in 2026 for the genre's biggest launch).

**Consequences:** co-op is the highest-ceiling *distribution* mechanic in
indies right now — and the highest-cost engineering risk for a solo loop
(netcode, lobbies, desync of a deterministic sim). Roadmap places a
**local co-op** slice in mid-stage P2 and **online co-op only as a late
moonshot**, with Steam Remote Play Together noted as a shortcut that
streams local co-op over the internet with zero netcode (§5, Epic H).
Never let co-op block the single-player meta/core backlog.

### 3.4 The boredom-proofing lessons (why hits retain)

Across 2026 roguelite coverage the same design lessons repeat; each maps
to a roadmap epic:

1. **Make failure productive.** Hades: Darkness buys Mirror upgrades;
   every death advances story and relationships. Dead Cells: cells spent
   between zones buy permanent unlocks; blueprints found in runs expand
   the pool. Pure-loss roguelikes filter to a narrow hardcore audience.
   → **Epic A (meta) + Epic F (death dialogue/codex).**
2. **Combinatorics do the content heavy lifting.** "Build the loop first,
   then let combinatorics carry volume": modular boons/relics/enemies
   recombine into hundreds of runs. Slay the Spire, Isaac and Balatro pair
   RNG with *legible* draft rules — plenty of small decisions, no feel-bad
   randomness. → **Epic B (synergies/evolutions) + Epic E (affixes).**
3. **Tight inputs beat spectacle.** Dash cancel windows and i-frames tuned
   "like instruments" (Dead Cells, Hades II). Emberlight's dash already
   strikes and grants i-frames; Epic B deepens it instead of replacing it.
4. **Number-go-up is a retention drug — carefully.** 1 in 10 Steam
   releases in 2026 carried the Incremental tag (3,543 of ~35,000; up 2.7×
   year over year; idle/incremental was the most-represented genre among
   2025's breakout hits). Emberlight should borrow the *psychology*
   (visible counters, prestige layers, "next unlock in N runs") without
   becoming an idle game. → **Epic A currency + Epic G seasons.**
5. **Daily seeded challenges are the genre's heartbeat.** Spelunky's
   Daily Challenge template (one seed per day for everyone, one attempt,
   leaderboard) is now standard furniture in 2026 roguelites — seeded
   dailies + leaderboards ship in game after game. Emberlight's sim is
   *already* deterministic per seed (`game.js` `startGame(seed)`), so the
   daily is unusually cheap here. → **Epic G, task L-003.**

### 3.5 Discovery is the boss fight nobody tunes

- Steam shipped >35,000 games in 2026 (+~65% YoY). Only 608 of 2025's
  ~20,000 releases reached 1,000 reviews; among breakouts, idle/
  incremental led, then roguelike-adjacent genres.
- Chris Zukowski's 2026 data (How To Market A Game): a free demo's
  Steam discovery widgets generated ~48× more wishlists than YouTube
  Shorts; the strongest predictor of Next Fest wishlists was *pre-existing
  wishlist momentum* (Spearman ~0.8), and demos live >1 month before the
  fest did better. Median demo→wishlist conversion at June 2026 Next Fest
  was ~19%.
- Steam's behavioral filtering suppresses low-quality/AI-slop titles in
  the first days of Next Fest — an autonomous-loop project must clear a
  *quality* bar, not just ship features. Headless tests are necessary,
  not sufficient; human feel passes are a roadmap task (L-040).

**Consequence:** §7 (Steam/business) is not marketing fluff appended to a
game doc — for a 2027 launch it is half the product. But it comes *after*
the core/meta backlog, because wishlists convert on a demo that shows the
meta loop, not on a 10-wave arena.

### 3.6 The 2027 trend bets this roadmap makes

| Bet | Confidence | Where it lands |
|---|---|---|
| Roguelites/roguelites remain top-5 indie genre; Deck keeps setting the design constraints | High | Whole roadmap; Deck checklist L-038 |
| Meta-progression + unlock pools are table stakes, not features | High | Epic A |
| Daily/weekly seeded challenges + leaderboards become expected furniture | High | Epic G |
| Buildcraft (synergies/evolutions/rarities) outranks raw content count | High | Epic B |
| Co-op party chaos keeps printing money at $7.99–$9.99 | High (genre), risky (for us) | Epic H late, Remote Play shortcut |
| Incremental number-go-up psychology leaks into roguelite meta layers | Medium | Epic A/G counters, prestige |
| Bigger worlds/camera/procedural maps replace fixed arenas in top roguelites | Medium | Epic C (staged: camera → layouts → occlusion) |
| Narrative-between-runs (Hades model) remains the retention moat for story-capable teams | Medium | Epic F |
| Cosmetic-only seasons (lantern skins etc.) monetize without pay-to-win backlash | Medium | Epic G cosmetics; business decision needed |
| Switching to a "real" engine early is required to win | **Low — rejected** | §4 |

---

## 4. Engine decision: stay, bridge, or switch? (researched)

**Recommendation: STAY on vanilla Canvas 2D now. Revisit only via a
timeboxed spike or a deliberate native-Steam fork. Never migrate mid-loop.**

### 4.1 The candidates, honestly compared

| Criterion | Vanilla Canvas (current) | PixiJS 8 (renderer only) | Phaser 4 (framework) | Godot 4.7 (GDScript) | Unity 6 |
|---|---|---|---|---|---|
| Keeps pure seeded sim + 189 tests | ✅ unchanged | ✅ sim untouched; port `render.js` only | ⚠️ sim must adapt to Phaser scenes/physics | ❌ full rewrite of sim+render in GDScript | ❌ full rewrite in C# |
| Ralph loop can verify headlessly | ✅ Node tests + headless Chrome today | ✅ same, if sim stays pure | ⚠️ more browser-coupled | ❌ needs Godot headless runs; loop tooling rebuilt | ❌ Editor/build pipeline heavy |
| Agent (LLM) codegen quality | ✅ JS best-trained; loop already proves it | ✅ JS | ✅ JS | ⚠️ GDScript thinner training data | ⚠️ C# fine, Unity APIs churn |
| Web/itch instant play | ✅ 0 KB engine, opens from `index.html` | ✅ ~171 KB gzip, loads fast | ⚠️ ~429 KB gzip | ⚠️ single-threaded WASM export; big first load; C# projects **cannot export to web** in Godot 4 | ❌ WebGL builds huge/slow |
| Native Steam build | ⚠️ needs wrapper (Electron/Tauri/NW.js + Steamworks) | ⚠️ same wrapper | ⚠️ same wrapper | ✅ native export, Steam-ready | ✅ native, mature Steamworks |
| Performance ceiling | ⚠️ CPU Canvas; fine at 30-enemy cap, watch bigger maps/hordes | ✅ GPU-batched, thousands of sprites | ✅ WebGL renderer (Phaser 4, Apr 2026) | ✅ Compatibility renderer on web; Forward+ native | ✅ highest |
| Lighting/shadow features | ⚠️ hand-rolled darkness canvas (already good) | ⚠️ filters/masks, still hand-rolled logic | ⚠️ same | ✅ 2D lights/shadows built in — *but* occlusion redesign cost | ✅ 2D lights built in |
| Animation/tooling (sprites, tilemaps, particle editor) | ❌ code-drawn primitives today | ⚠️ sprite workflow, no editor | ✅ tilemaps/particles built in | ✅ editor, animation trees | ✅ editor, Animator |
| Licensing/cost | ✅ none | ✅ MIT | ✅ MIT | ✅ MIT, no strings | ⚠️ runtime-fee history; terms risk |
| Console later | ❌ wrapper only | ❌ | ❌ | ⚠️ via W4 Games/third parties | ✅ built in |
| Migration cost now | 0 | Days–1 spike (render port) | Weeks | **Months; all content/tests redone** | Months |

Sources: 2026 engine comparisons (Godot 4.7 web-export limits: GDScript-only
web, single-threaded default since 4.3, COOP/COEP needed for threads;
Phaser 4 Apr 2026 WebGL rewrite; PixiJS 8 WebGPU/WebGL with ~171 KB gzip vs
Phaser ~429 KB gzip) — links in §9.

### 4.2 Why switching now would *slow* development (the user's hypothesis, tested)

The hope "a ready engine will speed us up" is true for a human team
starting from zero — editor, tilemaps, animation and particle tools are
real. For *this* project it inverts, for four concrete reasons:

1. **The loop's superpower is the pure sim.** 100 iterations landed safely
   because `src/game/` is DOM-free, seeded, and bot-testable in Node.
   Godot/Unity rewrite that into GDScript/C# inside an editor — the loop
   would spend its next dozens of iterations rebuilding the safety net
   instead of adding meta, buildcraft or worlds. Net: months slower to
   every feature in §5.
2. **Web is a distribution weapon, not a toy.** Zero-install play drives
   demos, itch.io, and wishlist funnels (§3.5). Godot web (WASM,
   single-threaded, Compatibility renderer) is heavier and iframe/portal
   hosts are fussier; Unity WebGL is worse. Native Steam can be reached
   from the browser build with a wrapper when the business case arrives.
3. **The bottleneck is content systems, not rendering.** Meta, synergies,
   dailies, bosses, co-op balance — none of these get faster in Godot.
   The known Canvas risks (hordes, big maps, occluded light) are addressed
   cheaper by spatial hashing, pooling, and *if profiling demands it* a
   PixiJS render port that leaves the sim and tests untouched.
4. **Agent-written GDScript/C# is a quality tax.** The loop writes fluent
   JavaScript today (189 tests, invariants). Rewriting correctness-critical
   gameplay in a less-traveled language for the model raises defect rates
   exactly where determinism matters (RNG streams, fixed-step).

### 4.3 When switching *would* be right — decision triggers

Re-open this decision if **any** trigger fires; until then, stay:

- **T1 — Native-first pivot:** Steam/console becomes the primary platform
  and web demo is dropped. → Fork a Godot 4.7/GDScript project; port
  *design and constants*, not code; keep the web build alive as the demo.
- **T2 — Perf wall:** real-browser profiling (L-002 measurement task) shows
  Canvas 2D cannot hold 60 fps at target horde/map sizes after pooling and
  spatial hashing. → PixiJS 8 render-port spike first (cheapest); Phaser
  only if tilemap/physics tooling is also needed.
- **T3 — Animation ceiling:** sprite/animation needs (frame animation,
  skeletal) exceed code-drawn is acceptable quality *for human-verified
  screenshots*. → Asset pipeline upgrade (§6) inside Canvas/Pixi before
  any engine move; engines don't draw sprites for you.
- **T4 — Online co-op netcode:** rollback netcode proves impractical in
  JS for this loop. → Re-evaluate then (Steam Remote Play may make this
  trigger moot; see Epic H).

**Spike protocol (outside the loop, on a branch, timeboxed):** port
`src/render.js` drawing of one wave to PixiJS; measure fps with 30/100/300
enemies + full particle load on the same machine; keep only if ≥2×
headroom *and* screenshot diff passes `scripts/capture-shots.mjs` review.
Record findings in `PROGRESS.md` either way. **Forbidden:** the looper
must not migrate engines as a routine iteration.

### 4.4 Asset pipeline (assets speed humans *and* agents — with rules)

No runtime dependencies is a project law (`AGENTS.md`); *vendored asset
files* are allowed if licensed and credited. Approved sources, in order:

1. **Kenney (CC0, no attribution required)** — 60,000+ assets incl. 2D
   sprites/UI/audio/fonts; individual packs free at kenney.nl, All-in-1
   bundle ~$19. Best first stop for UI kits, icons, SFX loops, fonts.
2. **itch.io CC0-filtered packs** — per-pack terms; read every license.
3. **OpenGameArt / Freesound (filter CC0)** — audio especially.
4. **Procedural/generated** — keep the synth-audio + code-drawn identity
   where it already works (light holes, particles); generate sprites only
   with clear commercial terms, and record provenance.
5. **Fonts (OFL, bundled locally)** — a display serif/gothic for titles
   + highly legible UI face; never hotlink Google Fonts at runtime if
   offline play is a goal.

**Hard rules for any asset task:** vendor the file in-repo; add entry to
`assets/CREDITS.md` (source URL, license, date, files); run
`npm run verify` + screenshot capture; never add a hotlinked CDN asset;
never use unclear/NoAI-restricted material. First asset wins: Kenney UI +
icon pack for Hearth/Codex screens, a real font, and CC0 rain/thunder/
fire loops layered under the synth drone (Epic F).

---

## 5. Design pillars and the twelve epics

### Pillars (every backlog task must serve at least one)

1. **Light is everything.** Weapon, resource, readability, atmosphere —
   never decoration only (existing principle 1, now with teeth: new
   systems must interact with charge/radius/light-fear, not float beside
   them).
2. **Death is progress.** Every run banks currency, unlocks, lore or
   records. A failed run must still feel like a won evening.
3. **Buildcraft over numbers.** Prefer a synergy/evolution/choice to a
   bigger stat. Players should describe their build in a sentence.
4. **Twenty minutes or two hours.** Default session fits a Deck commute;
   mastery sessions stretch to endless/ascension. Pause and resume must
   never punish.
5. **Readable danger, clip-worthy payoffs.** Telegraphs first (existing
   principle 3); every epic ships one moment a streamer would clip —
   comet dash through a horde ring, brazier save at 1% charge, shared-seed
   race with a friend.
6. **One decision per wave, one per moment** (existing principle 2) —
   meta and co-op add decisions *between* moments, never noise *during*
   them.

### Epic A — The Hearth: meta-progression (the missing core)

*Theme: between runs you return to the Keeper's Hearth, a safe ring of
light in the dark. You spend what the dead left behind. The courtyard
remembers.*

- **Currency: Ashes.** Earned per kill/boss/wave (banked even on death —
  soft meta, Hades-style, *not* Dead Cells' lose-unspent cruelty; our
  audience is the loop's evening player). Displayed everywhere with
  "next unlock in N Ashes" (incremental psychology, §3.4.4).
- **Hearth upgrades (Mirror of Night analogue), shallow and capped:**
  +1 max HP (3 ranks), +starting charge, wider starting lantern, brazier
  regen +%, one revive ("Second Flame", late/expensive). Max ~15 ranks
  total so meta *enables* runs without replacing skill.
- **Unlock pools (Slay the Spire model):** new boons, relics, enemy
  variants and lanterns enter future runs only after purchase/discovery.
  Fresh saves start with today's 8 boons; the pool is the progression.
- **Trials (Hades Heat analogue):** permanent difficulty modifiers vowed
  at the Hearth — Faster Dark (drain+), Hungry Dark (no ember storm),
  Fragile Flame (HP−2, bonus Ashes), etc. Each vow multiplies Ashes/score.
- **Architecture:** pure meta logic in a *new* module `src/game/meta.js`
  (justification recorded here + CHANGELOG: `AGENTS.md` forbids
  `localStorage` in `src/game/`, so persistence stays in `main.js` behind
  the existing storage adapter pattern, keys versioned
  `emberlight.meta.v1`). Sim consumes a `metaBonuses` object at
  `startGame()`; headless tests pass `{}`/defaults. **New-file reason:
  meta is a distinct pure domain (currency, unlocks, trials) that must not
  bloat `game.js`.**

### Epic B — Buildcraft: synergies, evolutions, second active, lanterns

- **Boon rarity + pool growth:** Common/Rare/Epic rolls; Epic boons are
  build-defining (e.g. *Solar Crown*: Thorn Glow also slows; *Comet
  Heart*: dash leaves a damaging fire trail). Guaranteed-damaging roll
  rule (existing) extends: at least one offer matches your top archetype.
- **Synergies (2 boons owned → third effect unlocks):** starters —
  Wide+Thorn = *Sun Aura* (radius dps up), Swift Dash+Heavy = *Comet Dash*
  (dash strike ×damage, bigger knockback), Ember Magnet+Steady Flame =
  *Harvest Lantern* (embers also heal charge ticks). HUD shows active
  synergies; boon cards mark "completes a synergy!"
- **Evolutions (Vampire Survivors model):** at 3 stacks of a boon +
  its paired relic, offer an evolution draft instead of a normal boon:
  Bright Pulse→*Nova Heart* (pulse leaves burning ring), Thorn→*Sunfire
  Halo*, Swift Dash→*Phase Lantern* (dash through enemies refunds charge).
- **Second active ability (mouse aim finally load-bearing):** *Flare* —
  aimed cone burst toward cursor/gamepad direction, costs charge,
  directional knockback. Gives aim a job without breaking radial identity;
  gamepad aims with right stick, falls back to facing.
- **Lanterns (starting-weapon equivalents, unlocked in Epic A):**
  *Flicker Lantern* (radius pulses, burst damage), *Cathedral Lantern*
  (huge radius, slow drain immunity, sluggish pulse), *Sunken Lantern*
  (drains slower near braziers, stronger in fog). One keeper, three
  temperaments — character variety without character art cost.
- **Relics (findable pickups, absorbs old depth idea 3):** one-time
  run-or-bank items in dark corners = risk/reward detours: Sunstone,
  Warding Bell, Dowsing Charm…

### Epic C — A world worth exploring: camera, procedural layouts, occlusion

*Staged deliberately — each stage ships alone and is revertible.*

- **C1 Camera + bigger arena:** world grows to e.g. 1920×1200, render
  viewport follows player (60 Hz sim unchanged; `render.js` gains a
  camera transform; all telegraph rings stay world-space). Spawn
  distribution and brazier spacing re-tuned behind `constants.js`.
- **C2 Seeded layouts:** per-run layout from run seed — brazier positions
  (min-spacing constraints), ruin obstacles (collision circles), spawn
  gates. Same seed ⇒ same map (determinism is a feature: seed sharing,
  Epic G). Reachability invariant tested by bot (all braziers reachable,
  no spawn inside obstacle).
- **C3 Light occlusion (the signature upgrade):** pillars/walls block
  lantern light — darkness holes get shadow wedges. Enemies hide behind
  pillars; light-fear uses *visible* light, not raw radius. Expensive and
  tricky: prototype behind a constant flag, perf-gate it (sprite count,
  shadow segments capped), screenshot-verify. If it fails perf, ship C1+C2
  and keep occlusion as "pillar glow rings" dressing only.
- **C4 Chapters/biomes:** three zones with palettes/floor dressing/enemy
  reskins — Flooded Courtyard → Drowned Cloister → Sunken Cathedral —
  advancing every 10 waves ("descend"). Reuses pre-rendered floor system;
  fog event becomes zone-flavored.

### Epic D — Structure, victory, endgame (give the night a dawn)

- **Nights:** a run = one Night of 30 waves in 3 chapters; wave-30 boss
  **The Drowned King** (Warden+Husk+Pyre fused: phases, summons all three
  add types, ignores light-fear at 50% enrage) guards the Great Lantern.
  Relighting it = victory screen (time, kills, build list, Ashes banked,
  seed — screenshot/share ready).
- **Endless Nightfall:** post-victory scaling (boss affixes, HP tiers
  continue, score multiplier) — current endless survival becomes the
  *reward* mode instead of the only mode.
- **Ascension via Trials (Epic A vows)** as difficulty ladder +score/Ashes
  multipliers; completion records per Trial level (Hades Heat pattern).
- **Mid-run save/resume:** serialize run state (seed + RNG state!). Prereq
  task: make `mulberry32` state explicit/serializable (today closure-based
  in `rng.js` — expose `getState/setState`). localStorage snapshot on
  pause/blur; "Continue Night" on menu. This is the Deck-suspend killer
  feature and only possible because the sim is pure.

### Epic E — Enemies & bosses with teeth

- **New types attacking the core resource (each = 1 iteration + tests):**
  *Leech* — touches drain charge (not HP first); *Lantern Thief* — steals
  embers/charge and flees to corners, kill it to recover + bonus;
  *Spitter* — ranged telegraphed projectile you can pulse-block;
  *Splitter* — splits into 2 skitters on death; *Acolyte* — shields nearby
  enemies from pulse (kill-the-support priority).
- **Affixes (extends elites):** seeded 1-affix roll on elites from wave 10:
  Swift (+speed), Armored (pulse KB resist), Vampiric (heals allies in
  light), Explosive (bloom blast on death). Affix shown in gold-ring style
  + bestiary entry.
- **Boss phases:** enrage/move-set change at 50% HP for Warden/Husk/Pyre;
  distinct telegraphs per phase; boss + 1 affix in Nightfall.
- **Director:** replace flat `buildWave()` lists gradually with a budget
  director (horde surge, quiet beat, brazier-pressure wave) seeded per
  wave — keep `buildWave` outputs for waves 1–5 untouched (validated
  difficulty law).

### Epic F — Atmosphere, story, immersion (the user's "atmosfere")

- **Adaptive music (synth-first, no assets needed):** layers in
  `audio.js` — drone bed (exists) → add sparse piano-ish plucks (triangle
  + decay) in boon/menu, low drum pulse scaling with enemy count/threat,
  boss cluster chords. CC0 loops (rain/fire) layered per §4.4 once
  vendored. All behind mute; every event keeps a cue (existing invariant).
- **Keeper's Log / Codex:** lore fragments awarded by boss kills, first
  elite of each type, victory, daily completion. Menu-accessible codex
  with real writing (short, wet, drowned-cathedral voice). Fragments are
  content an agent can draft well and a human can voice-edit later.
- **Death dialogue:** rotating 1–2 line "echo" on game over referencing
  *this run* (cause of death, boss that killed you, waves survived) —
  Hades' "death is the next scene" at tiny scope. Data already in events.
- **Weather dressing:** rain streak particles + puddle light reflections
  (cheap radial streaks under lantern), dripping audio ticks near
  braziers, fog banks drifting at arena edges in fog-surge waves.
  Render-only, screenshot-gated like the visual programme.
- **Photo mode:** hide HUD, slow-mo/dim options, vignette frames — free
  marketing screenshots for §7, trivial on existing renderer.
- **Seasonal dressing:** All Hallows ember-orange week, Deepwinter frost
  palette swaps behind constants + dates; no content lock-in.

### Epic G — Retention: dailies, achievements, records, seasons

- **Daily Lantern:** date-seeded run (same for everyone, one scored
  attempt/day stored locally; streak counter). Seed derived from UTC date
  in `main.js`, passed to `startGame(seed)` — sim untouched. Weekly
  variant: fixed seed + one world event forced (“Cursed Night”).
- **Seed sharing:** show run seed on game-over/victory; "Play seed" field
  on menu (paste a code). Determinism makes this a feature others need
  netcode for. Share text: seed + wave + build (copy to clipboard).
- **Achievements v1 (local):** ~20 seeded by existing stats (first victory,
  each boss, wave 10/20/30, no-damage wave, 100/1000 kills, daily streak 7,
  evolution obtained…). Banner-style toast (existing banner system) +
  menu list. Steam Achievements later (§7) mirror the same IDs.
- **Hall of Records:** local top-10 runs table (score, wave, seed, build
  icon row) on menu/game-over. Becomes Steam leaderboard payload later.
- **Cosmetics (ethical monetization prep):** lantern skins, cloak hues,
  dash trails, pulse ring styles — unlocked by achievements/dailies
  *or* (business decision, §7) sold cosmetic-only. Zero power, ever.
- **Season track (free):** “Season of Embers” — 30-node reward track of
  cosmetics/Ashes fed by dailies+achievements; resets with seasons.
  Borrows incremental psychology without idle mechanics.

### Epic H — Co-op (staged, with an escape hatch)

- **H1 Local co-op (2P, same device):** second keeper on gamepad P2 (or
  P1-keys/P2-pad), shared camera (C1), **shared charge pool** — one
  lantern-light economy for two keepers: light holes union, braziers
  shared, embers contested. Downed → partner stands in your light 3 s to
  revive. This is *the* unique Emberlight co-op tension: stay together
  for light, split for braziers/embers.
- **H2 Steam Remote Play Together:** if/when on Steam, local co-op streams
  to friends with zero netcode. Explicitly prefer this over building
  online play (§7).
- **H3 Online co-op (moonshot, last):** deterministic lockstep is tempting
  (seeded sim!) but float/RNG-stream discipline + lobby/matchmaking is a
  project-sized risk. Only after H1+H2 prove demand. Decision trigger T4
  (§4.3) applies.

### Epic I — Controls, accessibility, Deck readiness

- **Touch controls:** virtual stick + pulse/dash buttons (existing
  `input.js` abstraction makes this mostly presentation).
- **Remapping + glyphs:** rebindable keys, controller glyphs per device,
  aim-assist toggle for Flare.
- **Accessibility package:** colorblind-safe enemy palette swap, flash/
  shake intensity sliders (extends existing toggle), game-speed assist
  (0.75× sim = slower enemies), high-contrast telegraphs, large-text HUD
  mode. Cheap, high-goodwill, Deck-reviewer-visible.
- **Deck checklist:** 1280×800 native, suspend→resume (blur auto-pause
  exists; resume must not spawn-kill), fan-quiet perf (no per-frame
  allocations), verified-achievements text legibility.

### Epic J — Steam & business (detail in §7)

Steam page, demo build (Night 1 + daily + Hearth preview), Next Fest
timing, pricing, Early Access vs 1.0 choice, Steamworks (achievements,
leaderboards, Cloud, Remote Play, Trading Cards), festival calendar,
capsule art, creator outreach kit (seed-share + photo mode make clips).

### Epic K — Tech hardening (protect the loop's edge)

- **Perf budget enforced by test:** headless frame-time probe at
  MAX_ENEMIES with max particles; spatial-hash separation before any
  horde increase (current O(n²) noted in `ARCHITECTURE.md`).
- **RNG state serialization** (prereq for Epic D saves + H3 lockstep).
- **Save schema versioning:** `emberlight.meta.v1` with migration path;
  corrupt-save fallback to defaults (never crash on old saves).
- **Telemetry (opt-in, privacy-first):** local-only run funnel counters
  (wave reached distribution via bot-gate numbers already); Steam UTM
  for wishlists. No third-party trackers without a business decision.

### Epic L — Live/seasonal/community (post-launch fuel)

Monthly Cursed Night (forced modifier seed), community Seed of the Week
(top Hall-of-Records seed promoted in menu), speedrun mode (timer +
splits at each boss, victory% category), seasonal boss reskins, and —
craziest-but-cheap — **boon JSON mods**: community boon/event definitions
loaded from pasted JSON (pure data + existing draft rules; security:
data-only, no code eval, sandboxed validation in `boons.js` style).

---

## 6. Looper backlog — one task = one iteration

Priority follows `AGENTS.md`: regressions → playable → core gameplay →
feedback/usability → depth → visuals/audio → performance →
maintainability. Within a tier, earlier numbers first. **Every task:**
tuning in `constants.js`; sim stays pure/seeded/DOM-free; waves 1–3
validated difficulty untouched unless the task says otherwise; new tests
in the touched test file; `npm run verify` green; screenshot via
`scripts/capture-shots.mjs` for any presentation change; `PROGRESS.md` +
`CHANGELOG.md` updated; commit on `ralph`. **Forbidden moves (all tasks):**
engine migration (§4.3), new runtime dependencies without recorded
justification, weakening tests, touching `ralph.ps1`/`RALPH_PROMPT.md`/
`opencode.json`.

### P0 — Foundations the epics stand on (do these first, in order)

- ~~**L-001 RNG state serialization.** Expose mulberry32 state
  (`getState`/`setState` in `rng.js`) without changing any existing RNG
  sequence. Tests: save/restore mid-stream ⇒ identical next 100 draws;
  full-suite green unchanged. *Unlocks saves, dailies integrity, H3.*~~ —
  done iteration 103 (plus `Game.getRngState()`/`setRngState()` delegation;
  200/200 tests).
- ~~**L-002 Perf baseline probe.** Headless-Chrome frame-time measurement at
  `MAX_ENEMIES` + max particles + pulse flashes, recorded in `PROGRESS.md`
  (actual ms/fps on this machine). No behavior change. *Gates C3/T2.*~~ —
  done iteration 104 (`scripts/perf-baseline.mjs`: worst-case draw median
  0.6 ms / p95 0.9 ms, sim step p95 0.2 ms, ~15.8 ms headroom vs a 60 Hz
  frame; live headless rAF uncapped at 240 fps, so CPU timings are the gate).
- ~~**L-003 Daily Lantern.** UTC-date seed → `startGame(seed)` from a menu
  "Daily Lantern" button; daily best + streak in `localStorage`
  (`emberlight.daily.v1`); HUD/menu shows today's seed + streak. Meta
  bonuses OFF for daily fairness (documented). Tests: same date ⇒ same
  seed in two calls; streak increments once/day (stubbed clock).~~ —
  done iteration 105 (pure `src/game/daily.js`: pinned FNV-1a UTC seed,
  per-day best + once-per-day streak with corrupt-save fallback; menu
  button + menu/HUD readouts; 211/211 tests).
- ~~**L-004 Seed display + share/import.** Game-over/victory shows seed;
  copy-share text (seed/wave/score/build); menu "Play a seed" input.
  Tests: exported seed reproduces identical wave-1 composition.~~ —
  done iteration 106 (pure `src/game/seed.js`: `parseSeed` bare/share-line
  parsing, `formatShareText` canonical build; menu seed form with
  invalid-input rejection and Enter-submit guard; game-over seed +
  share line + clipboard copy; 219/219 tests).
- ~~**L-005 Meta skeleton (Epic A core, no UI yet).** New pure
  `src/game/meta.js`: Ashes earn/bank rules, save-shape defaults +
  versioning, `metaBonuses(save)` derivation; `main.js` persists
  `emberlight.meta.v1`, banks Ashes on death/victory, shows banked count
  on menu. Bot smoke gate still passes with empty meta. Tests for earn
  math, corrupt-save fallback, bonus stacking caps.~~ — done iteration
  107 (pure `src/game/meta.js`: 1 Ash/kill, 5/cleared wave, 25/boss,
  5/elite, capped 3-rank upgrades deriving HP/radius/brazier-regen
  bonuses via `Game.startGame(seed, bonuses)`; daily exempt from
  bonuses, still banks; menu banked-count readout; 227/227 tests).
- ~~**L-006 Hall of Records.** Top-10 local runs (score/wave/seed/build
  icons/date) persisted, shown on game-over + menu toggle. Tests: insert
  ordering, cap, tie handling, corrupt-data fallback.~~ — done iteration
  108 (pure `src/game/records.js`: score→wave→kills ranking, stable ties,
  `RECORDS_LIMIT` 10, corrupt-entry fallback; game-over insertion with
  "new entry" flag + menu toggle; 236/236 tests).
- **L-007 Full-window canvas + fullscreen (user brief, 2026-12-30).**
  The game must fill the browser window at any size instead of sitting
  in a small fixed 960×600 window: responsive canvas/resize handling,
  world render and pointer mapping (menus, boon cards) correctly scaled
  at every size, plus a Fullscreen API toggle (button + key) with a
  graceful fallback where fullscreen is denied. Presentation only —
  simulation bounds and waves 1–3 unchanged. Screenshot-verified at
  several window sizes incl. fullscreen.
- ~~**L-008 HUD info bar must not cover the game (user brief, 2026-12-30).**
  The information/HUD bar currently obscures part of the playfield:
  restructure it so it never covers gameplay — a transparent/compact
  overlay, or layout space outside the play area — while charge, wave
  and boon readouts stay readable at a glance. Depends on L-007's
  full-window layout. Screenshot-verified in the real browser.~~ - done
  iteration 113 (HUD is the stage's first flex-column child, canvas
  flexes below it; `showOverlay()` re-sizes the canvas on HUD
  visibility changes; before/after screenshots + real-browser
  bounding-box pin, 258/258 tests).
- **L-009 Auto-trigger pulse — no Space activation (user brief, 2026-12-30).**
  Pulse (today: Space / gamepad A) must fire on its own: the trigger
  decision lives inside the pure simulation step (charge ≥ cost,
  cooldown ready, enemies in radius) — deterministic and seeded, never
  in presentation code. Remove Space as the pulse activator (keyboard +
  gamepad queue), update the HUD readout (`Pulse ready (Space)` must
  go), input handling and tests that assume manual pulses; Shift dash
  stays manual mobility. Balance only via `constants.js` (cost/cooldown/
  radius) and recheck the bot gate — waves 1–3 difficulty is validated
  by bot survival, so re-probe before/after and record the numbers.

### P0b — Attack build-out (user brief, 2026-12-30 — do in order right after L-007–L-009, ahead of P1)

Standing direction: every ability auto-triggers on deterministic in-sim
criteria (charge/cooldown/targets in range) — never a manual activation
key, and L-016's manual aimed Flare is superseded by L-056. One task =
one new attack or one attack-changing upgrade/evolution, end to end
(sim in `src/game/`, tuning in `constants.js`, HUD readout, tests,
bot-gate recheck, screenshot). Not reskins: each must change targeting,
timing or area of attacks.

- **L-056 First new auto-ability.** One additional attack with its own
  auto-trigger and charge/cooldown costs — e.g. the Flare cone auto-fired
  into the densest nearby enemy cluster, or orbiting lantern sparks that
  shoot the nearest enemy on an interval. Pick one, ship it complete
  (targeting rule in sim, HUD chip/cooldown readout, tests pinning the
  trigger criteria, bot gate, screenshot).
- **L-057 Attack-changing upgrades v1.** Upgrades/evolutions that
  transform how existing attacks behave — e.g. pulse emits a delayed
  second nova ring, dash leaves a damaging light trail, pulse-fed
  seeking embers on kill. Via boons/Hearth where that fits; fresh-save
  default behavior unchanged until picked. `derivedStats` constants,
  tests per upgrade, bot-gate recheck, screenshot.
- **L-058 Second new auto-ability + its evolution.** A second distinct
  attack pattern (different targeting/timing/area from L-056) plus one
  evolution that upgrades it (stacks or a boon-gated phase-2 behavior).
  Same completeness bar as L-056; document the trigger criteria in
  `PROGRESS.md` next to the other ability rules.
- **L-059 Arsenal expansion III.** One more, picked from the strongest
  remaining gap in `PROGRESS.md` opportunities: a new auto-ability or an
  attack-transforming upgrade for an earlier ability. Must not be a
  reskin or a pure numeric buff. Same completeness bar as L-056.

### P1 — Meta + buildcraft (the retention core)

- ~~**L-010 Hearth screen.** Menu-adjacent overlay: Ashes balance, first 3
  upgrades (HP rank, starting charge, brazier regen), buy flow, "next
  unlock in N" hint. Fully D-pad navigable. Screenshot-verified.
  Depends: L-005.~~ - done iteration 109 (pure `buyUpgrade()` /
  `nextUnlock()` in `src/game/meta.js`, escalating 🔥 10/25/50 costs for
  the three shipped L-005 upgrades — Hardy Heart, Lantern Focus, Warm
  Braziers — with a next-unlock hint and shortfall; arrow/D-pad focus
  navigation, PadA buys, PadB returns; screenshot-verified in headless
  Chrome, 243/243 tests. The roadmap's "starting charge" was not
  implemented: charge already starts at LANTERN_MAX, so a starting-charge
  upgrade would need a max-charge concept instead — deferred, not
  silently substituted.)
- ~~**L-011 Unlock-pool plumbing.** `boons.js` gains `unlock` requirement
  field; `rollBoons` filters by save unlocks (tests pass unlock set);
  2 new boons purchasable at Hearth (e.g. *Glass Lantern* pulse-crit,
  *Ember Greed* score→Ashes). Fresh-save pool = today's 8 exactly.~~ -
  done iteration 110 (boons carry `unlock`; `rollBoons(rng, count,
  unlocked)` filters before shuffling so fresh saves roll byte-identical
  to before; Glass Lantern pulse-crit (25% sqrt-scaled, capped 50%) and
  Ember Greed (score→bonus Ashes at game over) are one-time 🔥 30
  maxRank-1 `META_UPGRADES` entries bought via the existing `buyUpgrade`
  flow; `unlockedBoons()` feeds normal runs, Daily keeps the classic
  pool; screenshot-verified in headless Chrome, 251/251 tests).
- **L-012 Trials vow v1.** Two vows (Faster Dark, Fragile Flame) selectable
  at Hearth, applied via meta bonuses, Ashes/score multipliers shown on
  HUD. Tests: multipliers compose, defaults off. — done iteration 119
  (free Hearth toggles via pure `toggleVow()`; `metaBonuses()` composes
  drain/score/Ashes multipliers and HP delta; Daily runs ignore vows).
- **L-013 Boon rarity.** Common/Rare/Epic weights + card styling/badges;
  Epic slot guaranteed every 5th draft. Distinct from pool filter.
  — done iteration 120 (weighted Efraimidis–Spirakis roll, `RARITY_WEIGHTS`
  3/2/1, `draft` = cleared wave; card badge + Rare/Epic CSS).
- **L-014 New boons ×4 (build-defining epics).** e.g. Solar Crown, Comet
  Heart, Glass Bloom (pulse charms blooms friendly 4 s), Deep Coat
  (dash leaves light puddle). Each with derivedStats constant, tests,
  bot-gate recheck (no auto-pick trivialization).
  - First of four done iteration 121: Solar Crown (Hearth 🔥 30 Epic;
    crowd pulses hitting ≥3 enemies deal sqrt-scaled bonus damage to
    each hit). Second of four done iteration 122: Glass Bloom (Hearth
    🔥 30 Epic; pulses charm surviving blooms for 4 s ×1.25/stack —
    they flee, cannot touch, and their blast spares the player).
    Third of four done iteration 123: Comet Heart (Hearth 30-Ash Epic;
     dash strikes deal sqrt-scaled bonus damage and compounding
     knockback). Fourth of four done iteration 124: Deep Coat (Hearth
     🔥 30 Epic; a dash leaves one 55px light puddle for 3 s ×1.25/stack
     slowing enemies to 50% — Pyre/bursting darts exempt, no damage).
     L-014 complete.
- **L-015 Synergy v1 (pair system).** DONE iteration 125: data table
  `SYNERGIES` in `boons.js` with `activeSynergies()`/`synergyCompletes()`;
  two pairs live (Sun Aura: Thorn Glow + Wide Lantern, +1 thorn dps;
  Comet Dash: Comet Heart + Swift Dash, +0.5 dash bonus damage); boon
  cards badge "Completes synergy"; HUD synergy readout. Effect via
  `derivedStats()`.
- **L-016 Second active: Flare.** Aimed cone (mouse / right-stick /
  facing fallback), charge cost + cooldown constants, input queue parity
  with pulse/dash, gamepad mapping, HUD slot. Bot gate extended (bot may
  ignore Flare; gate must still pass).
- **L-017 Evolutions v1.** One evolution path end-to-end (Bright Pulse →
  Nova Heart at 3 stacks + Sunstone relic owned): draft override rule,
  burning-ring effect, card + toast. Proves the pattern for the rest.
- **L-018 Relics v1.** Two findable relics (Sunstone, Warding Bell) as
  dark-corner pickups with risk placement; pickup/inventory HUD chip.
  Seeded placement by run seed.
- **L-019 Lanterns: Flicker.** DONE iteration 130: Hearth 🔥 30
  `flicker-lantern` unlock; radius breathes ±12% and bursts +30px for
  0.8 s every 6 s as a pure function of simulation time (no RNG draw);
  `startGame(..., lanternId)` (4th param, unknown → classic), menu
  🏮 selection persisted, Daily runs forced classic. Tests pin
  flicker bounds/determinism.

### P2 — World, structure, enemies (depth)

- **L-020 Camera + 1920×1200 world (C1).** Render camera follows player;
  sim bounds via constants; spawn/brazier logic world-space; minimap
  strip showing braziers only (fades with charge). Screenshot + bot gate.
- **L-021 Seeded layouts (C2).** Brazier min-spacing + obstacle circles
  from run seed; collision push-out for player/enemies; reachability
  invariant test (bot reaches every brazier on 20 seeds).
- **L-022 Leech enemy.** DONE iteration 131: waves 6+, 1 + ⌊wave/5⌋;
  landed contact drains `LEECH_CONTACT_CHARGE_DRAIN` (12) extra charge
  plus 1 HP, light-fear attenuated by `LEECH_LIGHT_FEAR_MULT` (0.3);
  teal maw/fangs render. No bestiary overlay exists yet, so the
  `ENEMY_TYPES` definition is the bestiary-ready record.
- **L-023 Spitter enemy.** DONE iteration 132: waves 8+, 1 + ⌊wave/6⌋;
  holds a 180–240px firing band, 0.7s locked-aim wind-up, fires a
  240px/s projectile every 2.2s; pulse destroys shots in radius, dash
  sweeps touching shots. Render: wind-up ring + aim line, muzzle
  detail, glowing projectile streak.
- **L-024 Lantern Thief.** DONE iteration 133: waves 10+, 1 + ⌊wave/10⌋;
  landed contact steals up to 2 nearest field embers within 90px into a
  hoard and flees at 1.35× for 1.5s; death drops the hoard as embers,
  each banish pays 3 bonus Ashes. Purple-grey hood/pouch render, `steal`
  event.
- **L-025 Splitter + Acolyte.** Two types in two iterations if split;
  Acolyte pulse-shield aura with clear visual. Waves 10+.
- **L-026 Boss enrage phases.** DONE: Warden iteration 136, Husk
  iteration 137, Pyre iteration 138 — at 50% HP, 1.5× speed and summons
  every 2 s instead of 4, once only (shades / skitters / blooms).
- **L-027 Elite affixes.** DONE iteration 142: 1-affix seeded roll on
  naturally rolled elites only (Swift ×1.35 speed, Armored half damage,
  Vampiric +1 heal on a survived hit, Explosive detonates via
  `explode()`); forced `eliteOverride` spawns stay affix-free. Letter
  badge in render, `ELITE_AFFIXES` bestiary data, kill events carry
  `affix`.
- **L-028 The Drowned King + victory (Epic D core).** Wave-30 fused boss,
  victory state/screen (stats, build, seed, Ashes), Endless Nightfall
  flag post-victory. Bot gate: victory path probed headlessly (god-build
  test-only seed) without weakening survival gate.
- **L-029 Mid-run save/resume.** Snapshot serialize (uses L-001), Continue
  on menu, corrupt-snapshot fallback. Tests: resume ⇒ identical next-wave
  composition + RNG continuation.
- **L-030 Chapters/biomes dressing (C4).** Zone palettes + floor variants
  every 10 waves, descend banner. Render-only + constants; screenshots.
- **L-031 Light occlusion prototype (C3, gated).** Flag-guarded pillar
  shadows; perf measured vs L-002 baseline; keep only on ≥50 fps at cap
  in headless Chrome + screenshot pass, else revert and record why.

### P3 — Atmosphere, retention polish, platforms

- **L-032 Adaptive music layers.** Boon/menu plucks + threat-scaled drum
  in `audio.js`; every event still cued; mute-safe (existing invariant
  tests extended).
- **L-033 Keeper's Log fragments v1.** Fragment table + award rules
  (bosses, firsts), codex overlay, 8 fragments written in-voice.
- **L-034 Death echo lines.** Run-aware game-over line (killer, wave,
  cause) from existing event data; 6+ rotating templates.
- **L-035 Rain + puddle reflections.** Render-only weather dressing;
  screenshot-gated; fog-surge synergy.
- **L-036 Achievements v1 (local).** 20 achievements, toast on unlock,
  menu list, IDs stable for future Steam mirroring. Persisted in meta v1.
- **L-037 Cosmetics v1.** 3 lantern skins + 2 dash trails, unlock by
  achievement; selection at Hearth; zero power. (Monetization decision
  deferred to §7 — ship earnable-only first.)
- **L-038 Steam Deck checklist pass.** 1280×800 layout audit, suspend/
  resume safety, font-size audit, controller-only navigation sweep of
  every overlay; fix in one iteration per defect found (cap 3).
- **L-039 Touch controls.** Virtual stick + buttons; shown only on touch
  pointers; existing input abstraction reused.
- **L-040 Human playtest report.** *Manual task (not auto-loopable):* a
  human plays 10 runs, records fun/boredom/confusion per wave band in
  `playtest.md`; loop then gets one balance task per recorded defect.
  **Do not skip: §3.5 quality bar.**
- **L-041 Local co-op v1 (Epic H1).** P2 gamepad keeper, shared charge,
  union light holes, downed/revive. Major task — split strictly:
  spawn/input → shared-light economy → revive → balance bot (2P headless
  bot asserts no soft-lock). Requires L-020 camera.
- **L-042 Photo mode.** HUD-hide + vignette frames + slow-mo toggle.

### P4 — Moonshots & business (only after P0–P2 mostly green)

- **L-050 Steam demo cut.** Demo flag: first Night (waves 1–30) + daily +
  Hearth preview, wishlist CTA, no endless. Bundled offline build.
- **L-051 Steamworks integration.** Achievements (mirror L-036 IDs),
  leaderboards (daily + Nightfall), Cloud saves (meta), Remote Play
  Together (needs L-041). Wrapper choice recorded (Electron/Tauri).
- **L-052 Season track.** Free 30-node cosmetics/Ashes track.
- **L-053 Speedrun mode.** Timer + boss splits + victory% seed lock.
- **L-054 Boon JSON mods.** Data-only import with schema validation.
- **L-055 Online co-op spike.** Lockstep determinism audit (float/RNG
  discipline report) — *report first, build only on explicit go.*

**Explicitly not a task:** "switch engine", "add online multiplayer",
"add battle pass MTX", "rewrite render.js wholesale". Each needs a
separate user decision + this doc's triggers (§4.3, §7).

---

## 7. Steam & business brief (for the human, not the loop)

- **Where:** Steam first (genre's money + Deck), itch.io web build as the
  permanent free demo/funnel. Browser build *is* the demo — zero extra
  porting cost is a structural advantage (§4.2).
- **Demo design:** Night 1 complete (victory reachable), Daily Lantern
  live, Hearth with 2 upgrades visible, soft wishlist CTA at victory.
  Zukowski: demos live >1 month pre-fest + pre-built wishlist momentum
  win Next Fest; target ~19% demo→wishlist conversion, build momentum
  (devlogs, clips from co-op/photo mode) for 2+ weeks before any fest.
- **Pricing:** $9.99–$14.99 (friendslop/roguelite sweet spot; VS at $4.99
  is the volume outlier, Balatro $14.99, Hades II $29.99 with 10× content).
  A $100 Steam fee, ~30% Steam cut, regional pricing, launch discount —
  model the full game, not the demo, before choosing Early Access vs 1.0.
  Recommendation posture: **ship 1.0 when Night+meta+daily+co-op-local
  are green; use Early Access only if wishlist momentum demands a live
  roadmap** (Steam players reward visible update cadence — plan
  seasonal Nightfall updates either way, Epic L).
- **Steamworks checklist:** Achievements, Leaderboards (daily/weekly-
  cursed/Nightfall), Steam Cloud (meta + records), Trading Cards,
  Remote Play Together (local co-op L-041 → free online co-op),
  Deck Verified (L-038), Controller-friendly store assets.
- **Tags/capsule:** Roguelike, Roguelite, Survival, Atmospheric, Dark,
  Action Roguelike, Indie, Singleplayer (+Co-op later). Capsule must show
  the *light hole in darkness* — the mechanic is the thumbnail.
- **Trailer beats (30 s):** black screen → lantern kindles → pulse ring
  clears horde → brazier save at low charge → boss telegraph → victory
  relight → "death banks Ashes" meta tease → daily seed card.
- **Honesty:** an agent-built game must be labeled/packaged as such where
  required, human playtested (L-040), and quality-gated (§3.5). Steam
  suppresses slop; this roadmap's test+bot+screenshot gates exist so the
  human-facing bar, not just the suite, is green.

## 8. Metrics, risks, and definition of "winning 2027"

**Measure (existing infra + additions):** bot survival curves per feature
(wave/kills at 180 s/600 s — never let a feature silently trivialize);
frame-time budget (L-002); human playtest notes (L-040); if shipped:
demo completion → wishlist conversion (~19% median benchmark), Deck
session length, daily-return rate (streak persistence), achievement
unlock distribution (tune the wall, not the grind).

**Risks that can kill this roadmap:**

1. **Scope explosion.** 12 epics ≈ years of human work. The loop's defense
   is the backlog order: P0→P1 alone (meta+daily+buildcraft) already makes
   Emberlight a *complete* 2027 indie. Epics C3/H3/L-055 are allowed to
   fail or defer — record and move on.
2. **Determinism debt.** Every new RNG draw can shift seeded streams;
   mitigation already proven: draw-order discipline + pinned-seed tests.
   New systems must declare their RNG consumption point.
3. **Balance without humans.** Bots kite optimally; humans panic, learn,
   style. L-040 is a hard gate before Steam (§7), not a nicety.
4. **Co-op/netcode sinkhole.** Contained by staging (H1→Remote Play→H3
   report-only) and by never blocking P0–P2 on it.
5. **Platform/policy drift.** Steam fees, Deck rules, AI-content labeling
   and asset licenses change; re-check §9 facts before spending money.
6. **The grind temptation.** Incremental psychology (§3.4.4) must stay a
   *confidence* layer (visible counters), never idle waits or paid skips.
   Cosmetics-only monetization, zero power — a stated pillar, not a vibe.

**Definition of winning (realistic, still ambitious):** by end of 2027,
Emberlight is a shipped Steam title (or free itch phenomenon) with a
complete Night, meta Hearth, daily-seed habit, local co-op, Deck
Verified, top-decile reviews for its size, and a community passing seeds
around. "Most played in its genre on Deck" beats "most played overall"
— the first is winnable, the second is Counter-Strike's job.

## 9. Sources (checked 2026-12-30)

- Steam charts & Best of 2026 tiers: [Steam Charts](https://store.steampowered.com/charts),
  [FullCleared: Steam Best of 2026](https://fullcleared.com/news/steam-reveals-its-best-of-2026-games/)
  (Platinum/Gold lists: New Releases, Most Played, Steam Deck, Controller).
- Steam Deck most-played 2026 & weekly Dec 2026: Steam Deck HQ year/week
  rankings (Slay the Spire 2 #1 year chart; Megabonk/Balatro/Vampire
  Survivors/Brotato/Hades II ranks).
- 2026 units/trends: GameDiscoverCo year-end estimates via trade press
  (friendslop co-op topping units, Slay the Spire 2 #3, indies 8/10 in
  ranks 11–20); AUTOMATON Steam-API tag survey (3,543/35,000+ releases
  tagged Incremental, 1-in-10, 2.7× YoY).
- Discovery: Chris Zukowski / How To Market A Game 2026 surveys (demo
  widgets ~48× Shorts wishlists; wishlist momentum Spearman ~0.8; Next
  Fest demo→wishlist median ~19.3%; &gt;1-month demo lead advantage;
  AI-slop temporal suppression at Next Fest).
- Roguelite design lessons: 2026 roguelite roundups + meta-progression
  analyses (Hades Mirror/story-between-deaths, Dead Cells cells/
  blueprints, Slay the Spire unlock pools, "failure must be productive").
- Co-op wave: PEAK ~11M copies/2 months $7.99, R.E.P.O. ~16M est.,
  Lethal Company lineage; record concurrent crowds 197k→350k (2023–26).
- Engines 2026: Godot 4.7 web-export guidance (GDScript-only web,
  single-threaded default, COOP/COEP for threads, Compatibility WebGL2);
  Phaser 4 (Apr 2026 WebGL rewrite, ~429 KB gzip) vs PixiJS 8
  (WebGPU/WebGL, ~171 KB gzip) benchmarks; MIT licensing for Godot/
  Phaser/PixiJS.
- Assets: Kenney CC0 catalog (60,000+ assets, free packs + All-in-1;
  Dec 2026 Steam/itch releases), itch.io per-pack terms, Freesound CC0
  filtering.

*End of roadmap. Next step for the loop: L-001 (or replay §6's P0 order
if any item already landed — check `PROGRESS.md` ledger first).*
