import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  polygonDistance, regularAxes, inPolygonAnnulus,
  SQUARE_AXES, HEX_AXES, OCTAGON_AXES,
} from '../src/game/game.js';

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

test('Q05 inPolygonAnnulus: strict inner edge, inclusive body-touching outer edge', () => {
  const axes = regularAxes(5);
  assert.equal(inPolygonAnnulus(at(140, 0), origin, axes, 140, 190), false, 'on the inner edge: spared');
  assert.equal(inPolygonAnnulus(at(141, 0), origin, axes, 140, 190), true);
  assert.equal(inPolygonAnnulus(at(200, 0), origin, axes, 140, 190), true, 'outer + radius (190+10): hit');
  assert.equal(inPolygonAnnulus(at(201, 0), origin, axes, 140, 190), false);
  assert.equal(inPolygonAnnulus(at(200, 0, 9), origin, axes, 140, 190), false, 'smaller body: outer + 9 < 200');
});
