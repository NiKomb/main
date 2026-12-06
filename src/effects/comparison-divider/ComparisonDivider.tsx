import { useRef, type CSSProperties, type ReactNode } from 'react';
import { GridIcon } from '../../components/GridIcon';
import { iconTilePress } from '../../components/icon-tile-press';
import { useComparisonPosition } from './use-comparison-position';
import './comparison-divider.css';

type Props = {
  before: ReactNode;
  after: ReactNode;
  sliderLabel?: string;
  highlightSpeech?: boolean;
};

export function ComparisonDivider({ before, after, sliderLabel = 'Разделитель «Было / Стало»', highlightSpeech }: Props) {
  const tile = useRef<HTMLDivElement>(null);
  const { position, moveTo, startDrag, stopCoast } = useComparisonPosition(tile);
  const displayedPosition = Math.round(position);
  const style = { '--comparison-progress': position / 100 } as CSSProperties;

  return (
    <div ref={tile} className="case-cover comparison-tile" data-media-gallery data-mascot-surface="screen"
      data-mascot-highlight-speech={highlightSpeech ? '' : undefined} style={style}>
      <input className="comparison-control" {...iconTilePress} type="range" min="0" max="100" value={displayedPosition}
        aria-label={sliderLabel}
        aria-valuetext={`Было — ${displayedPosition}%, стало — ${100 - displayedPosition}%`}
        onChange={(event) => moveTo(event.currentTarget.valueAsNumber)}
        onPointerDown={startDrag} onKeyDown={stopCoast} onBlur={stopCoast} />
      <div className="comparison-frame" data-side="before" hidden={position === 0}>{before}</div>
      <div className="comparison-frame" data-side="after" hidden={position === 100}>{after}</div>
      <span className="comparison-divider" aria-hidden="true" />
      <span className="icon-tile icon-tile--secondary comparison-handle" aria-hidden="true">
        <GridIcon name="left" />
        <GridIcon name="right" />
      </span>
    </div>
  );
}
