import { canPanMedia } from './media-navigation';

const gallerySelector = '.case-covers, .scroll-gallery > [data-media-gallery], .case-card-strip';

function updateFades(gallery: HTMLElement) {
  const { scrollLeft, scrollWidth, clientWidth } = gallery;
  const limit = scrollWidth - clientWidth;
  gallery.toggleAttribute('data-gallery-fade-start', canPanMedia(-1, scrollLeft, limit));
  gallery.toggleAttribute('data-gallery-fade-end', canPanMedia(1, scrollLeft, limit));
}

export function observeGalleryFades(root: HTMLElement) {
  const galleries = root.querySelectorAll<HTMLElement>(gallerySelector);
  const observer = new ResizeObserver((entries) => {
    for (const { target } of entries) updateFades(target as HTMLElement);
  });
  function onScroll(event: Event) {
    updateFades(event.currentTarget as HTMLElement);
  }

  for (const gallery of galleries) {
    updateFades(gallery);
    observer.observe(gallery);
    gallery.addEventListener('scroll', onScroll, { passive: true });
  }

  return () => {
    observer.disconnect();
    for (const gallery of galleries) gallery.removeEventListener('scroll', onScroll);
  };
}
