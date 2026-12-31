// Q63 probe: does the Q18 charge ledger / Q04 attack tally record the
// charge actually debited when Arc Web lowers the spark cost?
// Expected: ledger and attackStats.charge equal the real debit (4 with
// Arc Web, 6 without). Baseline: both use the static SPARK_COST (6).
import { Game } from '../src/game/game.js';
import { SPARK_COST, SPARK_COST_ARC_WEB } from '../src/game/constants.js';

const DT = 1 / 60;
function run(arcWeb) {
  const g = new Game(31);
  g.startGame();
  g.spawnQueue = [];
  g.setActiveAttacks(['spark']);
  if (arcWeb) g.boonCounts['arc-web'] = arcWeb;
  g.player.pulseCd = 0;
  g.player.charge = 100;
  g.enemies.push({ type: 'shade', x: g.player.x + 150, y: g.player.y, radius: 13, hp: 99, maxHp: 99, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0 });
  const before = g.player.charge;
  g.update(DT, {});
  const debited = before - g.player.charge;
  const ledger = g.chargeLedger.attack ?? 0;
  const tally = g.attackStats.spark?.charge ?? 0;
  const expected = arcWeb ? SPARK_COST_ARC_WEB : SPARK_COST;
  // `debited` also includes this step's passive drain (~0.04), so only
  // the ledger/tally (the Q18/Q04 records) are compared to the cost.
  console.log(`arc-web=${arcWeb}: debited~${debited.toFixed(2)} (incl. drain) ledger.attack=${ledger} attackStats.spark.charge=${tally} expected=${expected} ${ledger === expected && tally === expected ? 'OK' : 'MISMATCH'}`);
}
run(0);
run(1);
