// Q34 probe (measurement only): are long-run deaths steady HP attrition
// or clustered hurt bursts? Records every hurt's timestamp and context
// (wave, enemy count, charge, nearest enemy) for the Q29/Q33 flee/brazier
// bot, seeds 1/7/42, up to 900 s, under baseline and sustain-organic
// (Q33's best policy). Usage: node scripts/burst-q34-probe.mjs [variant...]
import { Game, BRAZIERS } from '../src/game/game.js';

const DT = 1 / 60;
const BUILDS = {
  guardian: ['bright-pulse', 'bright-pulse', 'wide-lantern', 'heavy-lantern'],
  pyromancer: ['bright-pulse', 'bright-pulse', 'thorn-glow', 'thorn-glow'],
  shadowWalker: ['bright-pulse', 'bright-pulse', 'swift-dash', 'swift-dash'],
  stormkeeper: ['bright-pulse', 'bright-pulse', 'arc-web', 'arc-web'],
  emberReaper: ['bright-pulse', 'bright-pulse', 'comet-heart', 'ember-magnet'],
};

function runSeed(seed, grants, policy, maxSeconds, moveMode = 'nearest') {
  const g = new Game(seed);
  g.startGame();
  for (const id of grants) g.applyBoon(id);
  const hurts = []; // {t, wave, enemies, charge, sourceType, sourceDist, hpDrop}
  let elapsed = 0, vitalPicks = 0;
  // Attribute hurts to the source point hurtPlayer() receives: a contact
  // enemy sits on the point, a spitter projectile passes through it, and
  // a bloom blast uses the bloom's position. Wrapping the instance
  // shadows the prototype method for every internal caller.
  const origHurt = g.hurtPlayer.bind(g);
  const pending = [];
  g.hurtPlayer = (amount, fx, fy, extra) => {
    const before = { t: +elapsed.toFixed(1), wave: g.wave, enemies: g.enemies.length, hp: g.player.hp, charge: Math.round(g.player.charge) };
    const enemyAt = g.enemies.filter((e) => !e.dead)
      .map((e) => ({ type: e.type, d: Math.hypot(e.x - fx, e.y - fy) }))
      .sort((a, b) => a.d - b.d)[0];
    const projAt = g.projectiles.map((pr) => ({ d: Math.hypot(pr.x - fx, pr.y - fy) }))
      .sort((a, b) => a.d - b.d)[0];
    const landed = origHurt(amount, fx, fy, extra);
    if (landed) pending.push({ ...before, hpDrop: before.hp - g.player.hp, source: enemyAt && enemyAt.d < 6 ? `contact:${enemyAt.type}` : projAt && projAt.d < 6 ? 'projectile' : enemyAt ? `point:${enemyAt.type}@${Math.round(enemyAt.d)}` : 'point:none', sourceDist: enemyAt ? Math.round(enemyAt.d) : null });
    return landed;
  };
  for (let i = 0; i < maxSeconds * 60; i++) {
    if (g.state === 'boon') {
      const pick = policy(g) ?? g.offeredBoons[0];
      if (pick === 'vital-ember') vitalPicks++;
      g.chooseBoon(pick);
      continue;
    }
    if (g.state !== 'playing') break;
    elapsed += DT;
    const p = g.player;
    let dx = 0, dy = 0;
    if (p.charge < 25) {
      const b = BRAZIERS.reduce((a, c) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(c.x - p.x, c.y - p.y) ? a : c);
      dx = Math.sign(b.x - p.x); dy = Math.sign(b.y - p.y);
    } else if (g.enemies.length) {
      if (moveMode === 'vector') {
        // Threat-weighted flee from every enemy within 160px, not just
        // the single nearest (which leaves flankers unhandled).
        let vx = 0, vy = 0;
        for (const e of g.enemies) {
          const d = Math.hypot(p.x - e.x, p.y - e.y);
          if (d > 0 && d < 160) { vx += (p.x - e.x) / d / d; vy += (p.y - e.y) / d / d; }
        }
        dx = Math.sign(vx) || 1; dy = Math.sign(vy);
      } else {
        const e = g.enemies.reduce((a, b) => Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b);
        dx = Math.sign(p.x - e.x); dy = Math.sign(p.y - e.y);
        if (dx === 0) dx = 1;
      }
    }
    g.update(DT, { dx, dy, pulse: true, dash: true });
    g.drainEvents();
    hurts.push(...pending.splice(0));
  }
  return { seed, survived: +elapsed.toFixed(1), state: g.state, wave: g.wave, kills: g.kills, hurts, vitalPicks };
}

const basePolicy = (g) => ['bright-pulse', 'thorn-glow'].find((id) => g.offeredBoons.includes(id));
const organicSustain = (g) => (g.offeredBoons.includes('vital-ember') && g.player.hp <= g.player.maxHp - 2
  ? 'vital-ember' : basePolicy(g));

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];

function summarise(name, runs) {
  const stats = runs.map((r) => {
    const ts = r.hurts.map((h) => h.t);
    const final30 = ts.filter((t) => t > r.survived - 30).length;
    const final10 = ts.filter((t) => t > r.survived - 10).length;
    let max30 = 0;
    for (const t of ts) max30 = Math.max(max30, ts.filter((u) => u > t - 30 && u <= t).length);
    const intervals = ts.slice(1).map((t, i) => t - ts[i]);
    return {
      survived: r.survived, wave: r.wave, kills: r.kills, total: ts.length,
      final30, final10, max30,
      medianInterval: intervals.length ? median(intervals) : null,
      shareFinal30: ts.length ? +(final30 / ts.length).toFixed(2) : 0,
      bossWaveHurts: r.hurts.filter((h) => h.wave % 5 === 0).length,
      lowChargeHurts: r.hurts.filter((h) => h.charge < 25).length,
      hpDrops2: r.hurts.filter((h) => h.hpDrop === 2).length,
    };
  });
  console.log(`${name} ALL: deaths=${runs.filter((r) => r.state === 'gameover').length}/${runs.length} medianSurvival=${median(stats.map((s) => s.survived))}s medianWave=${median(stats.map((s) => s.wave))} medianKills=${median(stats.map((s) => s.kills))}`);
  console.log(`${name} hurts: medianTotal=${median(stats.map((s) => s.total))} medianFinal30=${median(stats.map((s) => s.final30))} medianFinal10=${median(stats.map((s) => s.final10))} medianMax30=${median(stats.map((s) => s.max30))} medianShareFinal30=${median(stats.map((s) => s.shareFinal30))} medianInterval=${median(stats.map((s) => s.medianInterval))}s`);
  console.log(`${name} context: medianBossWaveHurts=${median(stats.map((s) => s.bossWaveHurts))} medianLowChargeHurts=${median(stats.map((s) => s.lowChargeHurts))} medianHp2Hits=${median(stats.map((s) => s.hpDrops2))}`);
  for (const [r, s] of runs.map((r, i) => [r, stats[i]])) {
    console.log(`  ${name} s${r.seed}: ${s.survived}s w${s.wave} kills${s.kills} hurts=${s.total} final30=${s.final30} final10=${s.final10} max30=${s.max30} share30=${s.shareFinal30} medInterval=${s.medianInterval}s bossHurts=${s.bossWaveHurts} lowChHurts=${s.lowChargeHurts} hp2=${s.hpDrops2} vital=${r.vitalPicks}`);
    console.log(`    hurt times: ${r.hurts.map((h) => `${h.t}(w${h.wave},${h.enemies}e,ch${h.charge},-${h.hpDrop},${h.source})`).join(' ')}`);
  }
  const sources = {};
  for (const r of runs) for (const h of r.hurts) sources[h.source] = (sources[h.source] ?? 0) + 1;
  console.log(`${name} sources: ${Object.entries(sources).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join(' ')}`);
}

const wanted = process.argv.slice(2);
for (const [vname, policy, moveMode] of [
  ['baseline', basePolicy, 'nearest'],
  ['sustain-organic', organicSustain, 'nearest'],
  ['baseline-vector', basePolicy, 'vector'],
]) {
  if (wanted.length && !wanted.includes(vname)) continue;
  const all = [];
  for (const [name, grants] of Object.entries(BUILDS)) {
    const runs = [1, 7, 42].map((s) => runSeed(s, grants, policy, 900, moveMode));
    all.push(...runs);
    summarise(`${vname}/${name}`, runs);
  }
  summarise(vname, all);
}
