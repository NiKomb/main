import assert from 'node:assert/strict';
import test from 'node:test';
import { createRefractionTile, glassDepth, glassTileWidth, refractionScale } from '../src/effects/viewport-edges/refraction.ts';

const outerCellSize = 10;

function refractionTile(edge) {
  const data = new Uint8ClampedArray(glassTileWidth * glassDepth * 4);
  createRefractionTile(data, edge);
  return (x, y) => {
    const index = (y * glassTileWidth + x) * 4;
    const offset = (channel) => (data[index + channel] / 255 - .5) * refractionScale;
    return { x: x + .5 + offset(0), y: y + .5 + offset(1) };
  };
}

test('all cells keep the horizontal displacement channel neutral', () => {
  for (const edge of ['top', 'bottom']) {
    const sample = refractionTile(edge);
    for (let y = 0; y < glassDepth; y++) {
      for (let x = 0; x < glassTileWidth; x++) {
        assert.ok(Math.abs(sample(x, y).x - x - .5) < .05);
      }
    }
  }
});

test('vertical refraction grows from the center toward all four sides of a square', () => {
  const sample = refractionTile('top');
  const center = outerCellSize / 2 - 1;
  const last = outerCellSize - 1;
  for (const start of [0, outerCellSize]) {
    const displacement = (x, y) => Math.abs(sample(start + x, y).y - y - .5);
    const centerDisplacement = displacement(center, center);
    assert.ok(centerDisplacement < .05);

    for (const [x, y] of [[0, center], [last, center], [center, 0], [center, last]]) {
      const halfway = displacement(Math.round((x + center) / 2), Math.round((y + center) / 2));
      const side = displacement(x, y);
      assert.ok(halfway > centerDisplacement);
      assert.ok(side > halfway + .3);
    }
  }
});

test('refraction compresses detail without shifting adjacent squares vertically', () => {
  const sample = refractionTile('top');
  const center = outerCellSize / 2 - 1;
  const first = sample(center, 0);
  assert.ok(Math.abs(first.y - sample(center, outerCellSize - 1).y) < 2);
  for (let y = 0; y < outerCellSize; y++) {
    for (let x = 0; x < outerCellSize; x++) {
      assert.equal(sample(x, y).y, sample(x + outerCellSize, y).y);
    }
    assert.equal(sample(outerCellSize - 1, y).y, sample(outerCellSize, y).y);
  }
});

test('the 20-pixel strip uses smaller squares toward the clear viewport', () => {
  assert.equal(glassDepth, 20);
  const sample = refractionTile('top');
  for (const [size, y] of [[10, 4], [6, 12], [4, 17]]) {
    const side = sample(0, y).y;
    const center = sample(size / 2 - 1, y).y;
    assert.equal(sample(size - 1, y).y, side);
    assert.equal(sample(size, y).y, side);
    assert.equal(sample(size + size / 2 - 1, y).y, center);
    assert.ok(Math.abs(side - center) > .05);
  }
});

test('displacement is negligible at the inner seam of the glass', () => {
  const sample = refractionTile('top');
  const y = glassDepth - 1;
  for (let x = 0; x < glassTileWidth; x++) {
    const point = sample(x, y);
    assert.ok(Math.abs(point.y - y - .5) < .05);
  }
});

test('the bottom strip mirrors the top strip', () => {
  const top = refractionTile('top');
  const bottom = refractionTile('bottom');
  for (const y of [0, outerCellSize, glassDepth - 1]) {
    const fromTop = top(outerCellSize, y);
    const fromBottom = bottom(outerCellSize, glassDepth - 1 - y);
    assert.ok(Math.abs(fromTop.y + fromBottom.y - glassDepth) < .1);
  }
});
