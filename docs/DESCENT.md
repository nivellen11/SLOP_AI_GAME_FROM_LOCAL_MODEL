# Emberlight | The Descent | Q70–Q100

## Contract for each fresh Ralph session

This is the sole queue. Design and research are complete. The English tasks
below are self-contained. [Design rationale in Polish](DESCENT-DESIGN-PL.md).
Read lines 1–60 and locate the first unchecked row with a targeted search.
Read its section in a separate window. Ship that row only. Never
generate a lead, renumber, reorder, change criteria or resume old roadmaps.

- **Show a change in play.** Begin with a short input → visible result.
  Implement, connect to the real menu/game and verify that path. No credit
  for scaffolding, a mock, a test, a report, a palette swap or a hidden flag.
  A large row can span sessions. Keep the ID open until playable. Prefer
  small edits across necessary files. Leave unrelated user changes untouched.
- **Frozen:** all ring/polygon work including analysis, reachability, ranges,
  rotation, consolidation, removal, balance and probes. No attack variants,
  player attack redesign, research, recurring audits, benchmarks, seed sweeps,
  new diagnostic scripts or one-off patch files. Do not run attack-redundancy
  or touch Q04-baseline.json. Keep existing attacks automatic and dash manual.
  Ignore prior measurement quotas and Q60 catch-up. The owner review after
  Q69 is the handoff. No cleanup of other people's uncommitted files.
- **Checks:** add focused behavioral coverage to shared dungeon tests. Use
  fixed cases for the affected mechanic. Exercise the changed path in the
  existing browser harness on loopback at 1366×768. For camera/menu/layout
  changes also check 1280×720 and 1920×1080. Assert actual game outcomes.
  Run npm run verify before completion. Preserve existing tests and old saves.
  No repeated comparisons unless diagnosing an actual regression. Never claim
  human play or visual inspection on the strength of a bot or DOM bounds.
- **Finish:** tick just the row ID checkbox. Keep the PROGRESS.md handoff to
  three lines at the top. One concise CHANGELOG.md entry with ID, reason,
  files, demo inputs, checks and limitations. No generated reports. Follow
  AGENTS.md for commit and push. Stop this session after delivery. If blocked
  after the two-strikes process, a push fails, queue is missing/exhausted or
  Q100 is delivered, report why and create ignored root STOP if absent.
  Never remove STOP. No filler. Repair a blocking regression before continuing.

## Integration rules

- Add a real **Descend** entry beside Classic and Daily. Preserve existing
  startGame defaults, Arena button IDs, seed replay, Hearth, score and Daily.
  Expedition has separate state, records and checkpoint. No arena rewards,
  bonuses or daily streak writes. English game copy. Respect existing settings.
- Use the existing Canvas and seeded pure simulation. Keep floor graph, tiles,
  collision and discovery in small DOM-free modules under src/game. Put tuning
  in constants.js. Justify new modules once. Read MING_ART_HANDOFF.md for art.
  Reuse keeper, enemies and props. Draw modular stone, water and arches with
  Canvas. Never tile the full courtyard PNG or require missing local assets.
- Keep the 960×600 logical view. Walk continuously in world space with a
  clamped camera. Render only visible terrain. HUD stays in screen space.
  Embed existing combat in sealed, unobstructed 960×600 chambers with a
  local origin. Convert position on entry/exit. One player and run economy.
  Keep classic arena clamps, corner braziers and automatic next wave out of
  exploration. Avoid a rewrite of Game. Freeze the camera to the chamber in
  battle. Never let a hazard, spawn queue or projectile cross a closed door.
- Movement discovers places. Use one contextual interact action (E / gamepad
  confirm) at marked objects. One press per action, ignore held inputs,
  consume dialog confirmation before returning to play. No passive drain in
  exploration. Existing drain during fights. Light costs require confirmation.
  Safe return to a free refill must always be possible outside battle.

## Q70–Q74 | First playable expedition

- [x] Q70 **Walk out of the arena.** Descend starts at a lit brazier in
  a fixed courtyard. Walk east through an arch into a flooded archive at
  least one viewport away. Follow the keeper smoothly past the old boundary,
  show a room title and return west without a cut. Pause, resume and return
  to menu work. Check camera bounds and a fresh Classic start.
- [x] Q71 **Choose a route.** Add a north spur past a broken bell and a
  south spur along a canal. Solid wall tiles shape corridors. Walk and dash
  slide along corners without tunneling. Join both paths behind the archive.
  Verify both routes reach the same landmark and the wall blocks shortcuts.
- [ ] Q72 **Find the reflected arch.** Place a visible cache behind bars.
  Draw an arch reflected in water only near the secret wall. In lantern
  range show “Reveal · 20 light”. E opens a real passage once. Low light
  shows the shortfall. Return to the free brazier and retry. The cache
  grants a one-time light refill and a named memory for this run.
- [ ] Q73 **Fight for the archive.** A marked, optional chamber seals only
  after safe entry. Fight one short existing Shade encounter. Show the exit
  reopening when spawn queue, enemies and delayed hazards are empty. Return
  to exploration with correct HP and light. Death shows depth and retry.
  Re-entry cannot restart a cleared fight. Do not auto-launch another wave.
- [ ] Q74 **Take a gift back into the world.** On first clear offer three
  existing boons. Pick one with mouse or keyboard, resume at the same door
  and show the effect in a second chamber on the other route. No repeated
  draft on revisiting, pausing or holding confirm. No arena score changes.

## Q75–Q80 | A walkable procedural dungeon

- [ ] Q75 **Wake two of three beacons.** Add three distinct optional routes
  to the fixed floor. One quiet shrine and two guarded beacons. Give the
  entrance a sign and the gate two visible sockets. Any two unique lights
  open the gate to a sanctuary. The third restores 25 light once. Show 0/2
  through 2/2. Test all pairs, repeated visits and an empty lantern.
- [ ] Q76 **Change the path by seed.** Generate a connected objective graph
  before placement. Physically rearrange the fork, three branches, loop,
  secret spur, gate and sanctuary using compatible room sockets. Distinct
  seeds must change walkable paths. Derive layout RNG from run seed, depth
  and generator version independently of combat, loot and drawing. Show seed.
- [ ] Q77 **Give rooms recognizable shapes.** Add a bridge over floodwater,
  a U-shaped gallery and a split nave as traversable templates. Match door
  widths, rotate exits and preserve player clearance. Validate generated
  walkable tiles with the gate closed then open, excluding secrets. Bound
  retries and use the known playable Q75 floor on failure. Test a forced
  failure, two distinct layouts and identical seed replay.
- [ ] Q78 **Map only what I discover.** Fog hides unseen branches. Show a
  compact visited map and larger pause map with current position, exits,
  cleared rooms, active beacons and known locked gate. Never leak secrets.
  Return to a junction and navigate to a previously visited shrine by map.
- [ ] Q79 **Open a shortcut.** Let the far side of the gallery unlock a
  portcullis back to the entrance. Show both ends before opening, update
  collision, light and map together. Walk the shorter route both ways.
  Verify it never bypasses the two-beacon gate.
- [ ] Q80 **Descend indefinitely.** At the sanctuary explicitly confirm the
  one-way stairs. Warn about visible unfinished places only. Generate the
  next floor, retain build, HP, light and memories, discard departed entities
  and maps. Show depth and a new title. Test 1→2→3 and 1000→1001. Bound
  enemies, active objects and wave budget independently of absolute depth.

## Q81–Q85 | Different depths and a reason to return

- [ ] Q81 **Flooded Archive · Warden.** Put a mandatory encounter between
  gate and sanctuary on depths 1, 4, 7… Reuse the Warden and its summons.
  Show the seal on approach, warn before entry, leave clear escape lanes
  during summons and drop one existing relic on victory. Ensure it can
  actually be collected before leaving. Mark the cleared gate permanently.
- [ ] Q82 **Root Vault · Husk.** On depths 2, 5, 8… use winding root bridges
  and a dead tree landmark. A lever retracts brambles across a side path.
  Use the existing Husk with a clearly warned close-range pressure phase.
  Demonstrate retreat during the tell, one reward and access to the stairs.
- [ ] Q83 **Ash Foundry · Pyre.** On depths 3, 6, 9… add furnaces and timed
  crossing vents with a visible warning and safe waiting bays. Leave a
  longer safe bypass. Use the existing Pyre as chapter guardian. Make safe
  positions readable through flash effects. Test vent timing and boss clear.
- [ ] Q84 **Bring the flame home.** Every third sanctuary offers Return
  with the Flame (victory) or Go Deeper (continue intact). Preview stakes
  and require confirmation. Summarize route, guardians, discoveries and
  depth on victory or death. Retry and menu work. Test 3→4 and a win at 6.
- [ ] Q85 **Change the next cycle.** After floor 3, draw one visible rule
  per floor without immediate repeats. Rising Water closes only an optional
  shortcut. Procession moves a rest shrine between two safe niches. Show
  the rule at entry, reflect it on the map and preserve the free start fire.
  Keep the main route accessible and clear the rule on leaving.

## Q86–Q90 | Secrets and character progression

- [ ] Q86 **Read the bell relief.** A carved sequence of three silhouettes
  matches three playable bells. Show shape and sound on activation. Correct
  order opens an extra return shortcut. Wrong order resets with feedback,
  no damage. Solve while muted. Never gate mandatory routes on this puzzle.
- [ ] Q87 **Read dying light.** Expose one hidden inscription at ≤25 light.
  Offer voluntary dimming to 25 at the stone with exact cost and cancel.
  Reveal a choice of two distinct existing relics once. No stacked duplicate
  reward or forced spending. Show a physical path back to a safe refill.
- [ ] Q88 **Keep a field atlas.** Add a Hearth-accessible expedition journal.
  Save discovered rules, memory names and guardian victories immediately,
  including on runs ending in death. Unfound entries conceal solutions.
  Reopen after reload. Use versioned, validated expedition data and recover
  gracefully from missing, damaged or unavailable storage.
- [ ] Q89 **Choose a calling.** At the first sanctuary pick one for this
  run. Cartographer reveals adjacent room purposes except secrets. Lamplighter
  heals 1 HP on each third beacon. Smuggler may reroll one draft per floor
  for 15 light with cost preview. Show the choice on pause, cap healing,
  disallow unaffordable rerolls and reset the choice on a new run.
- [ ] Q90 **Change the next start.** First reflected arch unlocks Surveyor
  (starting fork mapped, 20 less initial light). First bell puzzle unlocks
  Bell Keeper (first guarded room's reward previewed, one fewer starting HP
  with a floor of one). Offer either or unchanged Keeper. Show tradeoffs
  before starting. Never stack kits or alter Daily, Classic or Hearth perks.

## Q91–Q95 | Places worth exploring

- [ ] Q91 **Meet the ferryman.** Seed a dock on an optional long branch.
  Preview a known destination and a 10-light one-way fare. Accept or walk.
  No charge on cancel or insufficient light. Only land in a visited safe
  room on the same side of the gate. Keep a free walking route.
- [ ] Q92 **Save a stranded keeper.** A lantern flicker leads to an optional
  rescue. Escort the keeper along a cleared walking route to a lit beacon
  for one heal and a named memory. Pause safely if the player leaves or
  fights. Resume at the last safe node. Never obstruct movement or descent.
- [ ] Q93 **Make a bargain at the reliquary.** Preview a guaranteed existing
  relic and the elite guarding it. Commit to one optional harder encounter
  or pass. No cost on decline. Display the exact offered reward after
  victory and prevent repeated collection. Respect the current floor budget.
- [ ] Q94 **Follow a story across floors.** Place three linked fragments:
  wet footprints in the Archive, a bell rope in the Vault, a broken mould
  at the Foundry. Each points to the next landmark. Completing the sequence
  opens a memorial alcove with the missing keeper's name and an atlas ending.
  Persist clues between runs. Never require prior knowledge for a win.
- [ ] Q95 **Make darkness readable.** Walls occlude lantern light, clues
  and room contents. Retain the faint reflection hint and charted route.
  Add distinct arch, water and furnace ambience using existing audio tools
  and equivalent visual tells. Stop loops on pause/menu. Check mute and
  reduced motion. Occlusion cannot conceal a damaging warning.

## Q96–Q100 | A complete expedition

- [ ] Q96 **Rest and resume.** On confirmed descent save the next floor's
  starting state before leaving. Add Continue with depth, seed and calling.
  Restore generation version, RNG state, HP, light, kit, gifts, relics and
  records without re-granting effects. Clear on death/victory. Confirm
  replacement. Handle unsupported saves or failed writes without data loss
  or claiming success. No mid-fight saves.
- [ ] Q97 **Share an expedition.** Copy and enter a versioned dungeon seed
  from pause and results. Explain that route and kit choices can differ.
  Validate input and preserve Continue on cancel. Verify the same initial
  layout and beacon placement after replay with a different atlas.
- [ ] Q98 **Teach through the opening.** Frame the first arch, show the
  corresponding control at the first interactable and let the first brazier
  demonstrate free recovery. Place one guaranteed reflection clue before
  the first boss. Fade learned hints and allow replay from pause. No forced
  tutorial, modal interruption or revelation of the secret solution.
- [ ] Q99 **Remember the journey.** Show an illustrated compact route on
  results with chosen beacons, optional finds, calling and final cause of
  death or rescue. Compare deepest floor and victories to previous local
  records. Keep bounded summaries on deep runs. Repeated menu visits,
  reloads and restarts cannot award the same win twice.
- [ ] Q100 **Make Descend the front door.** Give the title screen a live
  dungeon entrance and primary Descend or Continue action. Preserve explicit
  Classic, Daily, Hearth and settings access. Test a real walk to the first
  fork, secret, fight, boon and stairs. Use deterministic fixtures for
  victory, continuing to floor 4, save/resume and death. Verify Classic and
  Daily still work. Leave a short playable tour in PROGRESS.md, push and
  create STOP. No automatic Q101.
