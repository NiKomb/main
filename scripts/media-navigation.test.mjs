import assert from 'node:assert/strict';
import test from 'node:test';
import { adjacentSlide, canPanMedia, isMediaDoubleTap, slidesInGallery, swipeDirection } from '../src/components/media-navigation.ts';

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

test('horizontal swipes change slides and short or vertical gestures are ignored', () => {
  assert.equal(swipeDirection(-44, 10), 1);
  assert.equal(swipeDirection(44, -10), -1);
  assert.equal(swipeDirection(43, 0), null);
  assert.equal(swipeDirection(60, -60), null);
  assert.equal(swipeDirection(0, 100), null);
});

test('double tap requires two nearby taps in quick succession', () => {
  const first = { x: 100, y: 200, time: 1000 };
  assert.equal(isMediaDoubleTap(null, first), false);
  assert.equal(isMediaDoubleTap(first, { x: 115, y: 210, time: 1320 }), true);
  assert.equal(isMediaDoubleTap(first, { x: 115, y: 210, time: 1321 }), false);
  assert.equal(isMediaDoubleTap(first, { x: 129, y: 200, time: 1200 }), false);
});

test('an enlarged image pans until reaching the edge in the swipe direction', () => {
  assert.equal(canPanMedia(1, 50, 100), true);
  assert.equal(canPanMedia(-1, 50, 100), true);
  assert.equal(canPanMedia(1, 100, 100), false);
  assert.equal(canPanMedia(-1, 0, 100), false);
  assert.equal(canPanMedia(1, 0, 0), false);
});
