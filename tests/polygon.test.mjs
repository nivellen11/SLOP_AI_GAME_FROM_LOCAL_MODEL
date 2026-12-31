import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import {
  polygonDistance, regularAxes, inPolygonAnnulus,
  SQUARE_AXES, HEX_AXES, OCTAGON_AXES, OCTAGON_BAND_AXES,
} from '../src/game/game.js';
import {
  SQUARE_COST, SQUARE_COOLDOWN, SQUARE_DAMAGE, SQUARE_FLASH_DURATION, SQUARE_RANGE, SQUARE_RANGE_PER_STACK,
  HEX_COOLDOWN, OCTAGON_COOLDOWN, HEX_RANGE, HEX_RANGE_PER_STACK, OCTAGON_RANGE, OCTAGON_RANGE_PER_STACK,
  FRAME_COST, FRAME_COOLDOWN, FRAME_DAMAGE, FRAME_FLASH_DURATION, FRAME_OUTER, FRAME_OUTER_PER_STACK,
  HEXRING_COOLDOWN, HEXRING_OUTER, HEXRING_OUTER_PER_STACK, OCTRING_COOLDOWN, OCTRING_OUTER, OCTRING_OUTER_PER_STACK,
  DECAGON_COOLDOWN, DECAGON_OUTER, DECAGON_OUTER_PER_STACK, DODECAGON_COOLDOWN, DODECAGON_OUTER, DODECAGON_OUTER_PER_STACK,
  TETRADECAGON_COOLDOWN, TETRADECAGON_OUTER, TETRADECAGON_OUTER_PER_STACK,
  HEXADECAOGON_COST, HEXADECAOGON_COOLDOWN, HEXADECAOGON_DAMAGE, HEXADECAOGON_FLASH_DURATION,
  HEXADECAOGON_OUTER, HEXADECAOGON_OUTER_PER_STACK, POLYGON_RING_COOLDOWN,
} from '../src/game/constants.js';
import { BOONS, boonById, groupHeldBoons, rollBoons } from '../src/game/boons.js';
import { mulberry32 } from '../src/game/rng.js';

const at = (x, y, radius = 10) => ({ x, y, radius });
const origin = { x: 0, y: 0 };

test('Q05 polygonDistance: Chebyshev for square, unnormalized diagonal strips for hex/octagon', () => {
  assert.equal(polygonDistance(150, 0, SQUARE_AXES), 150);
  assert.equal(polygonDistance(150, 50, SQUARE_AXES), 150);
  // (100, 100): diagonal strip |dx + dy| = 200, not the normalized 141.42.
  assert.equal(polygonDistance(100, 100, HEX_AXES), 200);
  assert.equal(polygonDistance(100, -100, HEX_AXES), 100, 'hex keeps the anti-diagonal');
  assert.equal(polygonDistance(100, -100, OCTAGON_AXES), 200, 'octagon cuts both diagonals');
});

test('Q05 regularAxes: unit axes at k*PI/count plus rotation, no mutation of shared axes', () => {
  const axes = regularAxes(5);
  assert.equal(axes.length, 5);
  assert.deepEqual(axes[0], { x: 1, y: 0 });
  for (const a of axes) assert.ok(Math.abs(Math.hypot(a.x, a.y) - 1) < 1e-12);
  const rotated = regularAxes(4, Math.PI / 2);
  assert.ok(Math.abs(rotated[0].x) < 1e-12 && Math.abs(rotated[0].y - 1) < 1e-12);
  const before = JSON.stringify(OCTAGON_AXES);
  polygonDistance(3, 4, OCTAGON_AXES);
  assert.equal(JSON.stringify(OCTAGON_AXES), before);
});

const mkEnemy = (g, type, dx, dy, hp = 99) => ({
  type, x: g.player.x + dx, y: g.player.y + dy, radius: type === 'bloom' ? 14 : 13,
  hp, maxHp: hp, speed: 0, damage: 1, seed: 0, spawnGrace: 0, touchCd: 0, dashHitId: 0,
});

test('Q06 firePolygonRing: one charge debit, cooldown, flash and damage per fire across ring shapes', () => {
  const cases = [
    { run: (g) => g.doSquare(), cd: 'squareCd', cdVal: SQUARE_COOLDOWN, cost: SQUARE_COST, damage: SQUARE_DAMAGE, flash: 'squareFlash', flashVal: SQUARE_FLASH_DURATION, event: 'square', spots: [[180, 0], [0, 180]] },
    { run: (g) => g.doEmberFrame(), cd: 'frameCd', cdVal: FRAME_COOLDOWN, cost: FRAME_COST, damage: FRAME_DAMAGE, flash: 'frameFlash', flashVal: FRAME_FLASH_DURATION, event: 'frame', spots: [[165, 0], [0, 165]] },
    { run: (g) => g.doEmberHexadecagon(), cd: 'hexadecagonCd', cdVal: HEXADECAOGON_COOLDOWN, cost: HEXADECAOGON_COST, damage: HEXADECAOGON_DAMAGE, flash: 'hexadecagonFlash', flashVal: HEXADECAOGON_FLASH_DURATION, event: 'hexadecagon', spots: [[165, 0], [0, 165]] },
  ];
  for (const c of cases) {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    const targets = c.spots.map(([dx, dy]) => mkEnemy(g, 'shade', dx, dy));
    g.enemies.push(...targets);
    assert.equal(c.run(g), true, `${c.event} fires`);
    assert.equal(g.player.charge, 100 - c.cost, `${c.event} debits exactly one cost`);
    assert.equal(g.player[c.cd], c.cdVal, `${c.event} sets its cooldown`);
    assert.equal(g[c.flash], c.flashVal, `${c.event} sets its flash`);
    assert.ok(targets.every((e) => e.hp === 99 - c.damage), `${c.event} damages every in-shape enemy`);
    assert.equal(g.drainEvents().find((e) => e.type === c.event)?.hit, 2, `${c.event} reports two hits`);
  }
});

test('Q06 firePolygonRing: gate failures debit nothing and set no cooldown', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.enemies.push(mkEnemy(g, 'shade', 165, 0), mkEnemy(g, 'shade', 0, 165));
  g.player.frameCd = 1;
  assert.equal(g.doEmberFrame(), false, 'on cooldown');
  assert.equal(g.player.charge, 100);
  g.player.frameCd = 0; g.player.pulseCd = 0;
  assert.equal(g.doEmberFrame(), false, 'pulse ready');
  assert.equal(g.player.charge, 100);
  g.player.pulseCd = 1; g.player.charge = FRAME_COST - 1;
  assert.equal(g.doEmberFrame(), false, 'below cost');
  assert.equal(g.player.charge, FRAME_COST - 1);
  assert.equal(g.frameFlash, 0, 'no flash on a failed gate');
});

test('Q24 firePolygonRing: killed bloom fuses instead of ending the run mid-ring', () => {
  const g = new Game(95); g.startGame(); g.spawnQueue = [];
  g.player.hp = 1; g.player.invuln = 0; g.player.dashTime = 0;
  g.player.charge = 100; g.player.pulseCd = 1;
  const bloom = mkEnemy(g, 'bloom', 10, 0, 1);
  const far = mkEnemy(g, 'shade', 120, 0);
  g.enemies = [bloom, far];
  const fired = g.firePolygonRing({ cdKey: 'frameCd', cost: FRAME_COST, cooldown: FRAME_COOLDOWN, damage: FRAME_DAMAGE, knockback: 24, min: 2, flashKey: 'frameFlash', flashDuration: FRAME_FLASH_DURATION, event: 'frame', inShape: () => true });
  assert.equal(fired, true);
  assert.equal(g.state, 'playing', 'fuse delays the explosion');
  assert.equal(g.pendingExplosions.length, 1, 'killed bloom schedules one fuse');
  assert.equal(far.hp, 99 - FRAME_DAMAGE, 'ring loop continues while the fuse is pending');
  for (let i = 0; i < 31; i++) g.updatePendingExplosions(1 / 60);
  assert.equal(g.state, 'gameover', 'bloom explosion ends the run when the fuse fires');
  // One ring debit (FRAME_COST) plus the flat 8-charge hurt drain from
  // the lethal explosion: no second ring debit after death.
  assert.equal(g.player.charge, 100 - FRAME_COST - 8, 'exactly one debit even when the fuse is lethal');
  assert.equal(far.hp, 99 - FRAME_DAMAGE, 'later enemy takes no blast damage (blast radius not reached)');
});

test('Q07 polygon rings share one family cooldown: an alias cannot fire twice in a window', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.enemies.push(mkEnemy(g, 'shade', 165, 0), mkEnemy(g, 'shade', 0, 165));
  assert.equal(g.doEmberFrame(), true, 'frame fires');
  assert.equal(g.player.polygonRingCd, POLYGON_RING_COOLDOWN, 'fire starts the family cooldown');
  assert.equal(g.player.frameCd, FRAME_COOLDOWN, 'legacy per-shape field still mirrors the fire');
  const chargeAfterFrame = g.player.charge;
  assert.equal(g.doEmberHexadecagon(), false, 'alias blocked by family cooldown even though hexadecagonCd is 0');
  assert.equal(g.player.charge, chargeAfterFrame, 'blocked alias debits nothing');
  assert.equal(g.player.hexadecagonCd, 0, 'blocked alias sets no cooldown');
  g.player.polygonRingCd = 0; // family window expired
  assert.equal(g.doEmberHexadecagon(), true, 'another shape may fire once the family cooldown expires');
  assert.equal(g.player.polygonRingCd, POLYGON_RING_COOLDOWN, 'second fire restarts the family cooldown');
});

test('Q38 polygon dispatch rotates round-robin: hex and octagon get first crack after square fires', () => {
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  // Silence every non-family between-pulse attack (including the
  // shell/star/... shapes that sit between octagon and frame in the
  // static order); the ten family shapes stay live so rotation decides
  // who fires.
  for (const cd of ['flareCd', 'sparkCd', 'lashCd', 'reprisalCd', 'lanceCd', 'sunfallCd', 'tetherCd', 'sunshotCd', 'javelinCd', 'ringCd', 'crossCd', 'backdraftCd', 'flankCd', 'arcCd', 'xCd', 'envelopCd', 'breakerCd', 'farfallCd', 'scourCd', 'tailCd', 'wakeCd', 'pincerCd', 'diamondCd', 'shellCd', 'starCd', 'rhombusCd', 'crescentCd', 'eclipseCd', 'diagonalCd', 'broadsideCd']) g.player[cd] = 99;
  // Cardinal spots sit in the square, hex and octagon bands alike
  // (square's band is a strict superset of the other two). Fires knock
  // enemies outward, so restage fresh ones before each window.
  const restage = () => {
    g.enemies.length = 0;
    g.enemies.push(mkEnemy(g, 'shade', 165, 0), mkEnemy(g, 'shade', 0, 165));
  };
  const step = () => g.update(1 / 60, { dx: 0, dy: 0, pulse: false, dash: false });
  restage(); step();
  assert.equal(g.attackStats.square?.fires ?? 0, 1, 'cursor 0: square fires first');
  assert.equal(g.player.polygonCursor, 1, 'fire advances the cursor');
  g.player.polygonRingCd = 0; g.player.squareCd = 0; // family window + square expired
  restage(); step();
  assert.equal(g.attackStats.hex?.fires ?? 0, 1, 'cursor 1: hex gets first crack and fires despite square being live again');
  assert.equal(g.player.polygonCursor, 2);
  g.player.polygonRingCd = 0; g.player.hexCd = 0;
  restage(); step();
  assert.equal(g.attackStats.octagon?.fires ?? 0, 1, 'cursor 2: octagon gets first crack and fires');
  assert.equal(g.player.polygonCursor, 3);
  g.player.polygonRingCd = 0; g.player.octagonCd = 0;
  restage(); step();
  assert.equal(g.attackStats.frame?.fires ?? 0, 1, 'cursor 3: rotation continues past the band shapes');
  assert.equal(g.player.polygonCursor, 4);
});

test('Q46 rotation reaches hexadecagon: a contested window is decided by cursor, not skipped', () => {
  // Fresh-seed probe (scripts/polygon-q46-probe.mjs, seeds 4-6): every
  // annulus free >=2 step was contested by other annuli and family
  // totals were cooldown-capped (18-20), so hexadecagon 2/2/1 is
  // rotation variance, not starvation. Pin the mechanism: with all ten
  // family shapes live on one contested spot, ten free windows fire
  // each shape exactly once, in cursor order, hexadecagon last.
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  for (const cd of ['flareCd', 'sparkCd', 'lashCd', 'reprisalCd', 'lanceCd', 'sunfallCd', 'tetherCd', 'sunshotCd', 'javelinCd', 'ringCd', 'crossCd', 'backdraftCd', 'flankCd', 'arcCd', 'xCd', 'envelopCd', 'breakerCd', 'farfallCd', 'scourCd', 'tailCd', 'wakeCd', 'pincerCd', 'diamondCd', 'shellCd', 'starCd', 'rhombusCd', 'crescentCd', 'eclipseCd', 'diagonalCd', 'broadsideCd']) g.player[cd] = 99;
  const order = ['square', 'hex', 'octagon', 'frame', 'hexring', 'octring', 'decagon', 'dodecagon', 'tetradecagon', 'hexadecagon'];
  for (const name of order) {
    g.enemies.length = 0;
    g.enemies.push(mkEnemy(g, 'shade', 165, 0), mkEnemy(g, 'shade', 0, 165));
    g.player.polygonRingCd = 0;
    for (const n of order) g.player[n + 'Cd'] = 0;
    g.update(1 / 60, { dx: 0, dy: 0, pulse: false, dash: false });
    assert.equal(g.attackStats[name]?.fires ?? 0, 1, `${name} fires on its own rotated window`);
  }
  assert.equal(g.player.polygonCursor, 0, 'cursor wraps after hexadecagon');
});

test('Q39 octagon band reaches beyond the pulse circle on the diagonals', () => {
  // At the old 185 range the diagonal vertices sat at 185/sqrt(2) ~ 131px,
  // on the pulse circle, so diagonal approaches never entered the band.
  // (110, 110) is Euclidean 155.6px: inside now, outside at 185.
  // (Q47 normalized the diagonal axes, so (130, 130) is inside too.)
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.enemies.push(mkEnemy(g, 'shade', 110, 110), mkEnemy(g, 'shade', 0, 200));
  assert.equal(g.doOctagon(), true, 'diagonal + cardinal targets fire the octagon');
  assert.equal(g.attackStats.octagon?.fires ?? 0, 1);
  const g2 = new Game(31); g2.startGame(); g2.spawnQueue = [];
  g2.player.charge = 100; g2.player.pulseCd = 1;
  g2.enemies.push(mkEnemy(g2, 'shade', 130, 130), mkEnemy(g2, 'shade', -130, -130));
  assert.equal(g2.doOctagon(), true, 'Q47 normalized diagonals reach (130, 130)');
  assert.equal(g2.attackStats.octagon?.fires ?? 0, 1);
});

test('Q47 octagon band diagonals reach OCTAGON_RANGE, not range/sqrt(2)', () => {
  // Normalized diagonal axes: (100, 100) projects to ~141.4, not 200.
  assert.ok(Math.abs(polygonDistance(100, 100, OCTAGON_BAND_AXES) - Math.SQRT1_2 * 200) < 1e-9);
  assert.equal(polygonDistance(100, -100, OCTAGON_BAND_AXES) > 141 && polygonDistance(100, -100, OCTAGON_BAND_AXES) < 142, true);
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.enemies.push(mkEnemy(g, 'shade', 150, 150), mkEnemy(g, 'shade', -150, 150));
  assert.equal(g.doOctagon(), true, 'diagonal pair at Euclidean ~212px fires');
  const g2 = new Game(31); g2.startGame(); g2.spawnQueue = [];
  g2.player.charge = 100; g2.player.pulseCd = 1;
  g2.enemies.push(mkEnemy(g2, 'shade', 180, 180), mkEnemy(g2, 'shade', -180, -180));
  assert.equal(g2.doOctagon(), false, 'diagonal pair past 240+radius stays outside');
  assert.equal(g2.player.charge, 100, 'failed gate debits nothing');
});

test('Q43 octagon reaches beyond hex on the cardinals, breaking the subset', () => {
  // Q42 lifted HEX_RANGE to 220, the same as OCTAGON_RANGE, so the
  // octagon band became a strict subset of hex's and never fired
  // (0/0/0, seeds 1-3). At 240 a cardinal pair at 235px is inside
  // the octagon but outside the hex (body-touching edge 220+10);
  // (130, 130) strip 260 stays out.
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.enemies.push(mkEnemy(g, 'shade', 235, 0), mkEnemy(g, 'shade', 0, 235));
  assert.equal(g.doHex(), false, 'cardinal pair at 235 is outside hex 220+10');
  assert.equal(g.doOctagon(), true, 'same pair is inside octagon 240+10');
  assert.equal(g.attackStats.octagon?.fires ?? 0, 1);
});

test('Q42 hex band reaches beyond the pulse circle on the diagonal', () => {
  // At the old 190 range the diagonal vertex sat at 190/sqrt(2) ~ 134px,
  // on the pulse circle, so the band rarely held >=2 enemies (0/2/0 fires,
  // seeds 1-3). (110, 110) is Euclidean 155.6px with strip distance 220:
  // inside now, outside at 190. (130, 130) has strip distance 260: still
  // outside. Cardinal (210, 0) is likewise inside 220 but was outside 190.
  const g = new Game(31); g.startGame(); g.spawnQueue = [];
  g.player.charge = 100; g.player.pulseCd = 1;
  g.enemies.push(mkEnemy(g, 'shade', 110, 110), mkEnemy(g, 'shade', 0, 200));
  assert.equal(g.doHex(), true, 'diagonal + cardinal targets fire the hex');
  assert.equal(g.attackStats.hex?.fires ?? 0, 1);
  const g2 = new Game(31); g2.startGame(); g2.spawnQueue = [];
  g2.player.charge = 100; g2.player.pulseCd = 1;
  g2.enemies.push(mkEnemy(g2, 'shade', 130, 130), mkEnemy(g2, 'shade', -130, -130));
  assert.equal(g2.doHex(), false, 'far-diagonal pair stays outside the band');
  assert.equal(g2.player.charge, 100, 'failed gate debits nothing');
});

test('Q44 dodecagon/tetradecagon/hexadecagon outer edge widened 190 -> 220', () => {
  // At outer 190 the thin annuli almost never held >=2 enemies on a
  // family-cooldown-free step (hexadecagon 0/0/0 fires, seeds 1-3).
  // A cardinal pair at 215px is inside 220+13 but was outside 190+13;
  // a pair at 235px stays outside. Inner edge (140) unchanged.
  const cases = [
    ['dodecagon', (g) => g.doEmberDodecagon()],
    ['tetradecagon', (g) => g.doEmberTetradecagon()],
    ['hexadecagon', (g) => g.doEmberHexadecagon()],
  ];
  for (const [name, run] of cases) {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.enemies.push(mkEnemy(g, 'shade', 215, 0), mkEnemy(g, 'shade', 0, 215));
    assert.equal(run(g), true, `${name} fires at 215px with outer 220`);
    assert.equal(g.attackStats[name]?.fires ?? 0, 1);
    const g2 = new Game(31); g2.startGame(); g2.spawnQueue = [];
    g2.player.charge = 100; g2.player.pulseCd = 1;
    g2.enemies.push(mkEnemy(g2, 'shade', 235, 0), mkEnemy(g2, 'shade', 0, 235));
    assert.equal(run(g2), false, `${name} still spares 235px beyond the outer edge`);
    assert.equal(g2.player.charge, 100, 'failed gate debits nothing');
  }
});

test('Q45 frame/hexring/decagon outer edge widened 190 -> 220, octring 190 -> 240', () => {
  // At outer 190 the thin annuli almost never held >=2 enemies on a
  // family-cooldown-free step (frame 0/1/0, octring 0/0/0 fires, seeds
  // 1-3). Octring at 220 was still a strict subset of Hexring, so it
  // needs 240 (as Octagon did of Hex in Q43). A cardinal pair at 215px
  // is inside 220+13 but was outside 190+13; 235px stays outside.
  // Octring: 245px inside 240+13, 255px outside. Inner edge unchanged.
  const cases = [
    ['frame', (g) => g.doEmberFrame(), 215, 235],
    ['hexring', (g) => g.doEmberHexring(), 215, 235],
    ['decagon', (g) => g.doEmberDecagon(), 215, 235],
    ['octring', (g) => g.doEmberOctring(), 245, 255],
  ];
  for (const [name, run, inside, outside] of cases) {
    const g = new Game(31); g.startGame(); g.spawnQueue = [];
    g.player.charge = 100; g.player.pulseCd = 1;
    g.enemies.push(mkEnemy(g, 'shade', inside, 0), mkEnemy(g, 'shade', 0, inside));
    assert.equal(run(g), true, `${name} fires at ${inside}px with the widened outer edge`);
    assert.equal(g.attackStats[name]?.fires ?? 0, 1);
    const g2 = new Game(31); g2.startGame(); g2.spawnQueue = [];
    g2.player.charge = 100; g2.player.pulseCd = 1;
    g2.enemies.push(mkEnemy(g2, 'shade', outside, 0), mkEnemy(g2, 'shade', 0, outside));
    assert.equal(run(g2), false, `${name} still spares ${outside}px beyond the outer edge`);
    assert.equal(g2.player.charge, 100, 'failed gate debits nothing');
  }
});

test('Q07 legacy per-shape cooldown constants all equal the family cooldown', () => {
  for (const cd of [SQUARE_COOLDOWN, HEX_COOLDOWN, OCTAGON_COOLDOWN, FRAME_COOLDOWN, HEXRING_COOLDOWN, OCTRING_COOLDOWN, DECAGON_COOLDOWN, DODECAGON_COOLDOWN, TETRADECAGON_COOLDOWN, HEXADECAOGON_COOLDOWN]) {
    assert.equal(cd, POLYGON_RING_COOLDOWN);
  }
});

test('Q05 inPolygonAnnulus: strict inner edge, inclusive body-touching outer edge', () => {
  const axes = regularAxes(5);
  assert.equal(inPolygonAnnulus(at(140, 0), origin, axes, 140, 190), false, 'on the inner edge: spared');
  assert.equal(inPolygonAnnulus(at(141, 0), origin, axes, 140, 190), true);
  assert.equal(inPolygonAnnulus(at(200, 0), origin, axes, 140, 190), true, 'outer + radius (190+10): hit');
  assert.equal(inPolygonAnnulus(at(201, 0), origin, axes, 140, 190), false);
  assert.equal(inPolygonAnnulus(at(200, 0, 9), origin, axes, 140, 190), false, 'smaller body: outer + 9 < 200');
});

const POLYGON_FIELDS = [
  ['squareRange', SQUARE_RANGE, SQUARE_RANGE_PER_STACK, 'sunsquare'],
  ['hexRange', HEX_RANGE, HEX_RANGE_PER_STACK, 'sunhex'],
  ['octagonRange', OCTAGON_RANGE, OCTAGON_RANGE_PER_STACK, 'sunoctagon'],
  ['frameOuter', FRAME_OUTER, FRAME_OUTER_PER_STACK, 'sunframe'],
  ['hexringOuter', HEXRING_OUTER, HEXRING_OUTER_PER_STACK, 'sunhexring'],
  ['octringOuter', OCTRING_OUTER, OCTRING_OUTER_PER_STACK, 'sunoctring'],
  ['decagonOuter', DECAGON_OUTER, DECAGON_OUTER_PER_STACK, 'sundecagon'],
  ['dodecagonOuter', DODECAGON_OUTER, DODECAGON_OUTER_PER_STACK, 'sundodecagon'],
  ['tetradecagonOuter', TETRADECAGON_OUTER, TETRADECAGON_OUTER_PER_STACK, 'suntetradecagon'],
  ['hexadecagonOuter', HEXADECAOGON_OUTER, HEXADECAOGON_OUTER_PER_STACK, 'sunhexadecagon'],
];

test('Q08 Sunpolygon grows every polygon ring/band; legacy stacks keep their exact effect', () => {
  const g = new Game(31); g.startGame();
  for (const [field, base] of POLYGON_FIELDS) assert.equal(g.derivedStats()[field], base, `${field} base`);
  g.boonCounts.sunpolygon = 1;
  for (const [field, base, perStack] of POLYGON_FIELDS) {
    assert.equal(g.derivedStats()[field], base + perStack, `one Sunpolygon stack grows ${field} by its per-stack amount`);
  }
  // Legacy per-shape stacks still count, and add to Sunpolygon stacks.
  g.boonCounts.sunpolygon = 0; g.boonCounts.sunframe = 2;
  assert.equal(g.derivedStats().frameOuter, FRAME_OUTER + 2 * FRAME_OUTER_PER_STACK, 'legacy Sunframe stacks preserved');
  assert.equal(g.derivedStats().hexringOuter, HEXRING_OUTER, 'other shapes untouched by a legacy stack');
  g.boonCounts.sunpolygon = 1;
  assert.equal(g.derivedStats().frameOuter, FRAME_OUTER + 3 * FRAME_OUTER_PER_STACK, 'legacy + Sunpolygon stacks add');
});

test('Q08 draft offers only sunpolygon for polygons, once, with no legacy duplicates', () => {
  const legacy = POLYGON_FIELDS.map(([, , , id]) => id).filter((id) => id !== 'sunhexadecagon');
  assert.ok(!BOONS.some((b) => legacy.includes(b.id)), 'retired per-shape boons are not in BOONS');
  assert.equal(BOONS.filter((b) => b.id === 'sunpolygon').length, 1, 'exactly one Sunpolygon offer');
  assert.equal(boonById('sunframe').id, 'sunpolygon', 'legacy id resolves to Sunpolygon');
  assert.equal(boonById('sunhexadecagon'), null, 'phantom hexadecagon boon never existed');
  const allUnlocks = BOONS.filter((b) => b.unlock).map((b) => b.unlock);
  let sawSunpolygon = false;
  for (let seed = 0; seed < 200; seed++) {
    const rolled = rollBoons(mulberry32(seed), 3, allUnlocks, 5);
    assert.equal(new Set(rolled).size, rolled.length, `no duplicate draft picks seed ${seed}`);
    assert.ok(!rolled.some((id) => legacy.includes(id)), `no legacy polygon offer seed ${seed}: ${rolled}`);
    sawSunpolygon ||= rolled.includes('sunpolygon');
  }
  assert.ok(sawSunpolygon, 'Sunpolygon actually rolls when unlocked');
  for (let seed = 0; seed < 50; seed++) {
    assert.ok(!rollBoons(mulberry32(seed), 3, allUnlocks.filter((u) => u !== 'sunpolygon')).includes('sunpolygon'),
      'Sunpolygon stays locked without its unlock');
  }
});

test('Q08 pause detail folds legacy polygon stacks into one Sunpolygon entry', () => {
  const groups = groupHeldBoons({ sunframe: 1, sunhexring: 2, sunpolygon: 1, 'wide-lantern': 1 });
  const evolutions = groups.find((g) => g.id === 'evolutions');
  assert.deepEqual(evolutions.items, [{ boon: boonById('sunpolygon'), stacks: 4 }],
    'legacy + new stacks show as one Sunpolygon entry');
});
