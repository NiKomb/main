import assert from 'node:assert/strict';
import test from 'node:test';
import { adjacentSlide, isMediaDoubleTap, mediaScrollPosition, slidesInGallery } from '../src/components/media-navigation.ts';

test('a screenshot outside a gallery opens by itself', () => {
  const screenshot = { closest: () => null };
  assert.deepEqual(slidesInGallery(screenshot), [screenshot]);
});

test('a gallery keeps the order of its own screenshots and skips nested galleries', () => {
  const gallery = { querySelectorAll: () => [first, nested, last] };
  const nestedGallery = { querySelectorAll: () => [nested] };
  const first = { closest: (selector) => selector === '[data-media-gallery]' ? gallery : null };
  const nested = { closest: (selector) => selector === '[data-media-gallery]' ? nestedGallery : null };
  const last = { closest: (selector) => selector === '[data-media-gallery]' ? gallery : null };

  assert.deepEqual(slidesInGallery(last), [first, last]);
  assert.deepEqual(slidesInGallery(nested), [nested]);
});

test('a comparison and the screenshots in its section open in separate galleries', () => {
  const section = { querySelectorAll: () => [detail, secondDetail, comparison, iteration, iterationComparison] };
  const subsection = { querySelectorAll: () => [iteration, iterationComparison] };
  const strip = {};
  const comparisonTile = { querySelectorAll: () => [comparison] };
  const iterationTile = { querySelectorAll: () => [iterationComparison] };
  const screenshot = (scope) => ({ closest: (selector) => ({
    '[data-media-section]': scope,
    '[data-media-gallery]': strip,
  })[selector] });
  const comparisonTrigger = (scope, tile) => ({ closest: (selector) => ({
    '[data-media-section]': scope,
    '[data-media-gallery="separate"]': tile,
  })[selector] });
  const detail = screenshot(section);
  const secondDetail = screenshot(section);
  const comparison = comparisonTrigger(section, comparisonTile);
  const iteration = screenshot(subsection);
  const iterationComparison = comparisonTrigger(subsection, iterationTile);

  assert.deepEqual(slidesInGallery(detail), [detail, secondDetail]);
  assert.deepEqual(slidesInGallery(secondDetail), [detail, secondDetail]);
  assert.deepEqual(slidesInGallery(comparison), [comparison]);
  assert.deepEqual(slidesInGallery(iteration), [iteration]);
  assert.deepEqual(slidesInGallery(iterationComparison), [iterationComparison]);
});

test('slide navigation wraps at both ends', () => {
  assert.equal(adjacentSlide(0, 4, -1), 3);
  assert.equal(adjacentSlide(3, 4, 1), 0);
  assert.equal(adjacentSlide(2, 4, -1), 1);
  assert.equal(adjacentSlide(2, 4, 1), 3);
});

test('a native scroll can step across several snap points and wrap in both directions', () => {
  assert.equal(adjacentSlide(3, 4, 3), 2);
  assert.equal(adjacentSlide(1, 4, -3), 2);
  assert.deepEqual(mediaScrollPosition(700, 400, 0), { pan: 0, distance: 300 });
  assert.deepEqual(mediaScrollPosition(200, 400, 0), { pan: 0, distance: -200 });
});

test('double tap requires two nearby taps in quick succession', () => {
  const first = { x: 100, y: 200, time: 1000 };
  assert.equal(isMediaDoubleTap(null, first), false);
  assert.equal(isMediaDoubleTap(first, { x: 115, y: 210, time: 1320 }), true);
  assert.equal(isMediaDoubleTap(first, { x: 115, y: 210, time: 1321 }), false);
  assert.equal(isMediaDoubleTap(first, { x: 129, y: 200, time: 1200 }), false);
});

test('the wider center snap area preserves the zoom pan and reports pull only past its edges', () => {
  assert.deepEqual(mediaScrollPosition(400, 400, 150), { pan: 0, distance: 0 });
  assert.deepEqual(mediaScrollPosition(460, 400, 150), { pan: 60, distance: 0 });
  assert.deepEqual(mediaScrollPosition(550, 400, 150), { pan: 150, distance: 0 });
  assert.deepEqual(mediaScrollPosition(555, 400, 150), { pan: 150, distance: 5 });
  assert.deepEqual(mediaScrollPosition(650, 400, 150), { pan: 150, distance: 100 });
  assert.deepEqual(mediaScrollPosition(300, 400, 150), { pan: 0, distance: -100 });
});
