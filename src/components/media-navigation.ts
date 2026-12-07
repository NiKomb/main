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

export function adjacentSlide(index: number, count: number, offset: number) {
  return ((index + offset) % count + count) % count;
}

export function mediaScrollPosition(scrollLeft: number, origin: number, panLimit: number) {
  const offset = scrollLeft - origin;
  const pan = Math.max(0, Math.min(panLimit, offset));
  return { pan, distance: offset - pan };
}

export type MediaTap = { x: number; y: number; time: number };

export function isMediaDoubleTap(previous: MediaTap | null, next: MediaTap) {
  return previous !== null && next.time - previous.time <= 320 &&
    Math.hypot(next.x - previous.x, next.y - previous.y) <= 28;
}

export function canPanMedia(direction: -1 | 1, scrollLeft: number, scrollLimit: number) {
  return direction === 1 ? scrollLeft < scrollLimit - 1 : scrollLeft > 1;
}
