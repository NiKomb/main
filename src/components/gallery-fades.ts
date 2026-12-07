import { canPanMedia } from './media-navigation';

function updateFades(gallery: HTMLElement) {
  const { scrollLeft, scrollWidth, clientWidth } = gallery;
  const limit = scrollWidth - clientWidth;
  gallery.toggleAttribute('data-gallery-fade-start', canPanMedia(-1, scrollLeft, limit));
  gallery.toggleAttribute('data-gallery-fade-end', canPanMedia(1, scrollLeft, limit));
}

export function observeGalleryFades(gallery: HTMLElement | null) {
  if (!gallery) return;

  const element = gallery;
  const update = () => updateFades(element);
  const resize = new ResizeObserver(update);
  function observeContents() {
    resize.disconnect();
    resize.observe(element);
    for (const child of element.children) resize.observe(child);
    update();
  }
  const contents = new MutationObserver(observeContents);
  contents.observe(element, { childList: true });
  element.addEventListener('scroll', update, { passive: true });
  observeContents();

  return () => {
    resize.disconnect();
    contents.disconnect();
    element.removeEventListener('scroll', update);
    element.removeAttribute('data-gallery-fade-start');
    element.removeAttribute('data-gallery-fade-end');
  };
}
