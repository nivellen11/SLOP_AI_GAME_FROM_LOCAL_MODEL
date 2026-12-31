// Q33 probe (measurement only): does a sustain pick at equal spend
// change long-run survival, or is HP attrition a flee-bot artefact?
// Variants (all seeds 1/7/42, up to 900s, same flee/brazier bot):
//   baseline       Q29 grants + organic policy bright-pulse/thorn-glow.
//   sustain-grant  Replace second build pick with vital-ember (+1 maxHp;
//                  initial heal is capped at full HP, so only maxHp counts).
//   sustain-grant2 Replace both build picks with vital-ember x2 (maxHp 8).
//   sustain-organic Baseline grants; take vital-ember when offered and
//                  hp <= maxHp-2 (heal usable), else Q29 policy.
//   dash-gated     Baseline, but dash only when nearest enemy < 40px.
// Usage: node scripts/sustain-q33-probe.mjs [variant...]  (default: all)
import { Game, BRAZIERS } from '../src/game/game.js';

const DT = 1 / 60;
const BUILDS = {
  guardian: ['bright-pulse', 'bright-pulse', 'wide-lantern', 'heavy-lantern'],
  pyromancer: ['bright-pulse', 'bright-pulse', 'thorn-glow', 'thorn-glow'],
  shadowWalker: ['bright-pulse', 'bright-pulse', 'swift-dash', 'swift-dash'],
  stormkeeper: ['bright-pulse', 'bright-pulse', 'arc-web', 'arc-web'],
  emberReaper: ['bright-pulse', 'bright-pulse', 'comet-heart', 'ember-magnet'],
};

function runSeed(seed, grants, policy, maxSeconds, dashGated, stats = null) {
  const g = new Game(seed);
  g.startGame();
  for (const id of grants) g.applyBoon(id);
  let hurts = 0, elapsed = 0, vitalPicks = 0;
  for (let i = 0; i < maxSeconds * 60; i++) {
    if (g.state === 'boon') {
      if (stats) {
        stats.offers++;
        if (g.offeredBoons.includes('vital-ember')) {
          stats.vitalOffers++;
          if (g.player.hp <= g.player.maxHp - 2) stats.usableVitalOffers++;
        }
      }
      const pick = policy(g) ?? g.offeredBoons[0];
      if (pick === 'vital-ember') vitalPicks++;
      g.chooseBoon(pick);
      continue;
    }
    if (g.state !== 'playing') break;
    elapsed += DT;
    const p = g.player;
    let dx = 0, dy = 0, nearest = Infinity;
    if (p.charge < 25) {
      const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
      dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
    } else if (g.enemies.length) {
      const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
      nearest = Math.hypot(e.x - p.x, e.y - p.y);
      dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
      if (dx === 0) dx = 1;
    }
    g.update(DT, { dx, dy, pulse: true, dash: !dashGated || nearest < 40 });
    for (const ev of g.drainEvents()) if (ev.type === 'hurt') hurts++;
  }
  return { seed, survived: +elapsed.toFixed(1), state: g.state, wave: g.wave, kills: g.kills, hurts, vitalPicks };
}

const basePolicy = (g) => ['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id));
const organicSustain = (g) => (g.offeredBoons.includes('vital-ember') && g.player.hp <= g.player.maxHp - 2
  ? 'vital-ember' : basePolicy(g));

const VARIANTS = {
  'baseline': (grants) => ({ grants, policy: basePolicy, dashGated: false }),
  'sustain-grant': (grants) => ({ grants: [...grants.slice(0, 3), 'vital-ember'], policy: basePolicy, dashGated: false }),
  'sustain-grant2': (grants) => ({ grants: [...grants.slice(0, 2), 'vital-ember', 'vital-ember'], policy: basePolicy, dashGated: false }),
  'sustain-organic': (grants) => ({ grants, policy: organicSustain, dashGated: false }),
  'dash-gated': (grants) => ({ grants, policy: basePolicy, dashGated: true }),
  // Measurement only: baseline bot, but tally Vital Ember offers.
  'offer-rate': (grants) => ({ grants, policy: basePolicy, dashGated: false, offerStats: true }),
};

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const wanted = process.argv.slice(2);
for (const [vname, make] of Object.entries(VARIANTS)) {
  if (wanted.length && !wanted.includes(vname)) continue;
  const all = [];
  for (const [name, grants] of Object.entries(BUILDS)) {
    const { grants: g2, policy, dashGated, offerStats } = make(grants);
    const stats = offerStats ? { offers: 0, vitalOffers: 0, usableVitalOffers: 0 } : null;
    const runs = [1, 7, 42].map((s) => runSeed(s, g2, policy, 900, dashGated, stats));
    if (stats) console.log(`${vname} ${name}: offers=${stats.offers} vitalOffers=${stats.vitalOffers} usableVitalOffers=${stats.usableVitalOffers}`);
    all.push(...runs);
    console.log(`${vname} ${name}: medianSurvival=${median(runs.map((r) => r.survived))}s deaths=${runs.filter((r) => r.state === 'gameover').length}/3 medianWave=${median(runs.map((r) => r.wave))} medianKills=${median(runs.map((r) => r.kills))} totalHurts=${runs.reduce((s, r) => s + r.hurts, 0)} vitalPicks=${runs.reduce((s, r) => s + r.vitalPicks, 0)} | ${runs.map((r) => `s${r.seed}=${r.survived}s/w${r.wave}/h${r.hurts}`).join(' ')}`);
  }
  console.log(`${vname} ALL: medianSurvival=${median(all.map((r) => r.survived))}s deaths=${all.filter((r) => r.state === 'gameover').length}/${all.length} medianWave=${median(all.map((r) => r.wave))} medianKills=${median(all.map((r) => r.kills))} totalHurts=${all.reduce((s, r) => s + r.hurts, 0)}`);
}
