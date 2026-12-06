import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { GridIcon } from '../../components/GridIcon';
import { iconTilePress } from '../../components/icon-tile-press';
import { useComparisonPosition, type createComparisonPosition } from './use-comparison-position';
import './comparison-divider.css';

type Props = {
  before: ReactNode;
  after: ReactNode;
  model: ReturnType<typeof createComparisonPosition>;
  paused?: boolean;
  zoomTrigger?: ReactNode;
  sliderLabel?: string;
  highlightSpeech?: boolean;
};

export function ComparisonDivider({ before, after, model, zoomTrigger, sliderLabel = 'Разделитель «Было / Стало»',
  highlightSpeech, paused = false }: Props) {
  const tile = useRef<HTMLDivElement>(null);
  const control = useRef<HTMLInputElement>(null);
  const beforeFrame = useRef<HTMLDivElement>(null);
  const afterFrame = useRef<HTMLDivElement>(null);
  const { startDrag, stopCoast } = useComparisonPosition(tile, model, paused);

  useLayoutEffect(() => {
    const surface = tile.current;
    const slider = control.current;
    const beforeLayer = beforeFrame.current;
    const afterLayer = afterFrame.current;
    if (paused || !surface || !slider || !beforeLayer || !afterLayer) return;

    const update = () => {
      const position = model.read();
      const rounded = Math.round(position);
      surface.style.setProperty('--comparison-progress', String(position / 100));
      if (slider.valueAsNumber !== rounded) slider.valueAsNumber = rounded;
      const valueText = `Было — ${rounded}%, стало — ${100 - rounded}%`;
      if (slider.getAttribute('aria-valuetext') !== valueText) slider.setAttribute('aria-valuetext', valueText);
      if (beforeLayer.hidden !== (position === 0)) beforeLayer.hidden = position === 0;
      if (afterLayer.hidden !== (position === 100)) afterLayer.hidden = position === 100;
    };

    update();
    return model.subscribe(update);
  }, [model, paused]);

  return (
    <div ref={tile} className="case-cover comparison-tile" data-media-gallery={zoomTrigger ? 'separate' : undefined}
      data-mascot-surface={zoomTrigger ? 'screen' : undefined}
      data-mascot-highlight-speech={highlightSpeech ? '' : undefined}>
      <input ref={control} className="comparison-control" {...iconTilePress} type="range" min="0" max="100"
        aria-label={sliderLabel}
        onInput={(event) => model.moveTo(event.currentTarget.valueAsNumber)}
        onPointerDown={startDrag} onKeyDown={stopCoast} onBlur={stopCoast} />
      <div ref={beforeFrame} className="comparison-frame" data-side="before">{before}</div>
      <div ref={afterFrame} className="comparison-frame" data-side="after">{after}</div>
      {zoomTrigger}
      <span className="comparison-divider" aria-hidden="true" />
      <span className="icon-tile icon-tile--secondary comparison-handle" aria-hidden="true">
        <GridIcon name="grip" />
      </span>
    </div>
  );
}
