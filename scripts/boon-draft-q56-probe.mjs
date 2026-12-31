// Q56 boon-draft audit (measurement only, outside the ring family).
// rollBoons invariants over many RNG streams: distinct picks, epic
// guarantee on every EPIC_EVERY-th draft, damaging guarantee on every
// draft, and pick frequencies for the fresh (classic eight) pool and
// the fully-unlocked pool. Usage: node scripts/boon-draft-q56-probe.mjs
import { rollBoons, BOONS } from '../src/game/boons.js';
import { mulberry32 } from '../src/game/rng.js';
import { EPIC_EVERY } from '../src/game/constants.js';

const DAMAGING = ['bright-pulse', 'thorn-glow'];
const ALL_UNLOCKS = BOONS.filter((b) => b.unlock).map((b) => b.unlock);

function audit(label, unlocked, drafts, streams) {
  let dupes = 0, badSize = 0, noEpicOnGuaranteed = 0, guaranteed = 0, noDamaging = 0, unknown = 0, total = 0;
  const freq = {};
  for (let s = 0; s < streams; s++) {
    const rng = mulberry32(1000 + s);
    for (const draft of drafts) {
      const rolled = rollBoons(rng, 3, unlocked, draft);
      total++;
      if (rolled.length !== 3) badSize++;
      if (new Set(rolled).size !== rolled.length) dupes++;
      if (rolled.some((id) => !BOONS.some((b) => b.id === id))) unknown++;
      if (draft % EPIC_EVERY === 0) {
        guaranteed++;
        if (!rolled.some((id) => BOONS.find((b) => b.id === id)?.rarity === 'epic')) noEpicOnGuaranteed++;
      }
      if (!rolled.some((id) => DAMAGING.includes(id))) noDamaging++;
      for (const id of rolled) freq[id] = (freq[id] ?? 0) + 1;
    }
  }
  console.log(`${label}: rolls=${total} dupes=${dupes} badSize=${badSize} unknown=${unknown} noDamaging=${noDamaging} guaranteedDrafts=${guaranteed} noEpicOnGuaranteed=${noEpicOnGuaranteed}`);
  console.log('  freq:', JSON.stringify(freq));
}

audit('fresh pool (8 boons)', [], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 200);
audit('fully unlocked', ALL_UNLOCKS, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 200);
