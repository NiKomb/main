type SlideSize = Pick<DOMRectReadOnly, 'width' | 'height'>;

function resizeGallerySlide(slide: HTMLElement, from: SlideSize, pan: boolean) {
  const { width, height } = slide.getBoundingClientRect();
  if (!width || !height || (Math.abs(width - from.width) < 1 && Math.abs(height - from.height) < 1)) return;

  // Keep the scrollable layout at its final size while the height-zoomed slide is panned.
  const keyframes = pan ? [{ scale: `${from.width / width} ${from.height / height}` }, { scale: '1' }] : [
    { width: `${from.width}px`, height: `${from.height}px` },
    { width: `${width}px`, height: `${height}px` },
  ];
  const animation = slide.animate(keyframes, { duration: 320, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both' });
  const view = slide.ownerDocument.defaultView;
  const finish = () => {
    view?.removeEventListener('resize', finish);
    animation.cancel();
  };
  animation.onfinish = finish;
  view?.addEventListener('resize', finish, { once: true });
  return finish;
}

export function replaceGallerySlide(content: HTMLElement, next: HTMLElement, direction?: -1 | 1, resizeFrom?: SlideSize) {
  const previous = content.firstElementChild;
  if (!previous || typeof next.animate !== 'function') {
    content.replaceChildren(next);
    return;
  }
  if (!direction) {
    content.replaceChildren(next);
    return resizeFrom && resizeGallerySlide(next, resizeFrom, true);
  }

  const video = previous.querySelector('video');
  if (video) {
    video.pause();
    video.controls = false;
  }
  previous.setAttribute('inert', '');
  previous.setAttribute('data-gallery-outgoing', '');
  content.prepend(next);

  const resize = resizeFrom && resizeGallerySlide(next, resizeFrom, false);
  if (resize) {
    previous.remove();
    return resize;
  }

  const offset = direction * 24;
  const timing = { duration: 160, easing: 'ease-out', fill: 'both' } as const;
  const outgoing = previous.animate([
    { opacity: 1, translate: '0px' },
    { opacity: 0, translate: `${-offset}px` },
  ], timing);
  const incoming = next.animate([
    { opacity: 0, translate: `${offset}px` },
    { opacity: 1, translate: '0px' },
  ], timing);

  const finish = () => {
    previous.remove();
    outgoing.cancel();
    incoming.cancel();
  };

  outgoing.onfinish = finish;
  return finish;
}
