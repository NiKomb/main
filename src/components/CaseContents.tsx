import { useLayoutEffect, useRef, type CSSProperties } from 'react';

export type CaseContentsItem = { id: string; label: string; divider?: string | null };

type Props = {
  items: readonly CaseContentsItem[];
  activeHeading?: string;
  onJump: (id: string) => void;
};

function labelInkBounds(label: HTMLElement, context: CanvasRenderingContext2D, offset = 0) {
  const style = getComputedStyle(label);
  if (label.offsetHeight > Math.ceil(parseFloat(style.lineHeight))) return;

  const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const labelText = label.textContent ?? '';
  const text = style.textTransform === 'uppercase' ? labelText.toUpperCase() : labelText;
  context.font = font;
  const metrics = context.measureText(text);
  const range = document.createRange();
  range.selectNodeContents(label);
  const scale = window.devicePixelRatio || 1;
  const baseline = (range.getBoundingClientRect().top + metrics.fontBoundingBoxAscent - offset) * scale;
  const top = Math.floor(baseline - metrics.fontBoundingBoxAscent * scale);
  const { canvas } = context;
  canvas.width = Math.ceil((metrics.width + 2) * scale);
  canvas.height = Math.ceil(baseline + metrics.fontBoundingBoxDescent * scale - top);
  if (!canvas.width || !canvas.height) return;

  context.scale(scale, scale);
  context.font = font;
  context.fillText(text, 1, (baseline - top) / scale);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  let first = -1;
  let last = -1;
  for (let row = 0; row < canvas.height; row++) {
    const start = row * canvas.width * 4;
    // Measure visible glyph coverage, skipping faint antialiasing at the edges.
    if (!data.subarray(start, start + canvas.width * 4).some((value, index) => index % 4 === 3 && value >= 64)) continue;
    if (first === -1) first = row;
    last = row;
  }
  if (first !== -1) return { top: (top + first) / scale, bottom: (top + last + 1) / scale };
}

export function CaseContents({ items, activeHeading, onJump }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  const activeIndex = items.findIndex(({ id }) => id === activeHeading);
  const activeDivider = items.slice(0, activeIndex + 1).reverse().find(({ divider }) => divider !== undefined);

  useLayoutEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector('button[aria-current="location"]')?.closest('li');
    if (!list || !active) return;

    const previousLabel = active.previousElementSibling?.querySelector<HTMLElement>('.case-contents-text');
    const activeLabel = active.querySelector<HTMLElement>('.case-contents-text');
    const nextItem = active.nextElementSibling;
    const nextLabel = nextItem?.querySelector<HTMLElement>('.case-contents-text');
    const sharesSection = !active.hasAttribute('data-section-start') && !nextItem?.hasAttribute('data-section-start');
    const context = sharesSection && previousLabel && activeLabel && nextLabel
      ? document.createElement('canvas').getContext('2d', { willReadFrequently: true })
      : null;

    const alignLabel = () => {
      if (!context || !previousLabel || !activeLabel || !nextLabel) return;
      const appliedOffset = parseFloat(activeLabel.style.getPropertyValue('--contents-optical-offset')) || 0;
      const previous = labelInkBounds(previousLabel, context);
      const current = labelInkBounds(activeLabel, context, appliedOffset);
      const next = labelInkBounds(nextLabel, context);
      if (!previous || !current || !next) {
        activeLabel.style.removeProperty('--contents-optical-offset');
        return;
      }

      const correction = (next.top - current.bottom - (current.top - previous.bottom)) / 2;
      const offset = Math.max(-2, Math.min(2, correction));
      if (Number.isFinite(offset)) activeLabel.style.setProperty('--contents-optical-offset', `${offset}px`);
    };

    const reveal = () => {
      if (!list.clientWidth) return;
      alignLabel();
      const bounds = list.getBoundingClientRect();
      const item = active.getBoundingClientRect();
      list.scrollBy({
        left: Math.min(0, item.left - bounds.left) + Math.max(0, item.right - bounds.right),
        top: Math.min(0, item.top - bounds.top) + Math.max(0, item.bottom - bounds.bottom),
        behavior: 'instant',
      });
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(list);
    if (context) document.fonts.addEventListener('loadingdone', reveal);
    return () => {
      observer.disconnect();
      if (context) document.fonts.removeEventListener('loadingdone', reveal);
      activeLabel?.style.removeProperty('--contents-optical-offset');
    };
  }, [items, activeHeading]);

  let inSection = false;
  return (
    <ul className="case-contents" ref={listRef}>
      {items.map(({ id, label, divider }) => {
        const current = activeHeading === id;
        if (divider !== undefined) inSection = Boolean(divider);
        return (
          <li key={id} data-section-start={divider !== undefined ? '' : undefined} data-section-item={inSection ? '' : undefined}>
            {divider && <span className="case-contents-divider" data-active={activeDivider?.id === id ? '' : undefined}>{divider}</span>}
            <button type="button" aria-label={label} onClick={() => onJump(id)}
              aria-current={current ? 'location' : undefined}>
              <span className="case-contents-label">
                <span className="case-contents-text">{current ? Array.from(label, (character, index) => (
                  <span className="case-contents-character" key={index}
                    style={{ '--contents-character-index': index } as CSSProperties}>{character}</span>
                )) : label}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
