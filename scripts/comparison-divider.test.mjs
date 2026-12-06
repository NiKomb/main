import assert from 'node:assert/strict';
import test from 'node:test';
import { comparisonCoastTarget, createComparisonPosition } from '../src/effects/comparison-divider/use-comparison-position.ts';

test('the preview and enlarged comparison read the same position after reopening', () => {
  const position = createComparisonPosition();
  const preview = [];
  const enlarged = [];
  position.subscribe(() => preview.push(position.read()));
  position.moveTo(36);
  assert.equal(position.read(), 36);

  const unsubscribe = position.subscribe(() => enlarged.push(position.read()));
  position.moveTo(81);
  unsubscribe();
  position.moveTo(58);

  assert.deepEqual(preview, [36, 81, 58]);
  assert.deepEqual(enlarged, [81]);
  assert.equal(position.read(), 58);
});

test('release momentum follows the drag and stops at the range limits', () => {
  assert.equal(comparisonCoastTarget(50, .5, 600), 61);
  assert.equal(comparisonCoastTarget(50, -.5, 600), 39);
  assert.equal(comparisonCoastTarget(50, 3, 600), 64);
  assert.equal(comparisonCoastTarget(50, .08, 600), 50);
  assert.equal(comparisonCoastTarget(98, .8, 600), 100);
  assert.equal(comparisonCoastTarget(2, -.8, 600), 0);
});
