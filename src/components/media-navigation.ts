const gallerySelector = '[data-media-gallery]';
const separateGallerySelector = '[data-media-gallery="separate"]';
const mediaSectionSelector = '[data-media-section]';

function mediaGalleryFor(trigger: HTMLButtonElement) {
  return trigger.closest(separateGallerySelector) ?? trigger.closest(mediaSectionSelector) ?? trigger.closest(gallerySelector);
}

export function slidesInGallery(trigger: HTMLButtonElement) {
  const gallery = mediaGalleryFor(trigger);
  if (!gallery) return [trigger];

  return Array.from(gallery.querySelectorAll<HTMLButtonElement>('.case-zoom-trigger'))
    .filter((slide) => mediaGalleryFor(slide) === gallery);
}

export function adjacentSlide(index: number, count: number, direction: -1 | 1) {
  return (index + direction + count) % count;
}

export function swipeDirection(x: number, y: number) {
  if (Math.abs(x) < 44 || Math.abs(x) <= Math.abs(y)) return null;
  return x < 0 ? 1 : -1;
}

export type MediaTap = { x: number; y: number; time: number };

export function isMediaDoubleTap(previous: MediaTap | null, next: MediaTap) {
  return previous !== null && next.time - previous.time <= 320 &&
    Math.hypot(next.x - previous.x, next.y - previous.y) <= 28;
}

export function canPanMedia(direction: -1 | 1, scrollLeft: number, scrollLimit: number) {
  return direction === 1 ? scrollLeft < scrollLimit - 1 : scrollLeft > 1;
}
