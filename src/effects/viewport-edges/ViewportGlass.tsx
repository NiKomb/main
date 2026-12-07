import { useEffect, useId, useState, type CSSProperties } from 'react';
import { createRefractionTile, glassDepth, glassTileWidth, refractionScale } from './refraction';
import './viewport-glass.css';

const edges = ['top', 'bottom'] as const;

export function ViewportGlass() {
  const id = useId();
  const [maps, setMaps] = useState<string[]>([]);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = glassTileWidth;
    canvas.height = glassDepth;
    const context = canvas.getContext('2d');
    if (!context) return;

    setMaps(edges.map((edge) => {
      const tile = context.createImageData(glassTileWidth, glassDepth);
      createRefractionTile(tile.data, edge);
      context.putImageData(tile, 0, 0);
      return canvas.toDataURL();
    }));
  }, []);

  return (
    <div className="viewport-glass" aria-hidden="true" style={{ '--glass-depth': `${glassDepth}px` } as CSSProperties}>
      <svg className="viewport-glass__filters" width="0" height="0" focusable="false">
        <defs>
          {maps.map((map, index) => (
            <filter key={edges[index]} id={`${id}-${edges[index]}`}
              x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feImage href={map} x="0" y="0" width={glassTileWidth} height={glassDepth} result="tile" />
              <feTile in="tile" result="glass" />
              <feDisplacementMap in="SourceGraphic" in2="glass" scale={refractionScale}
                xChannelSelector="R" yChannelSelector="G" />
            </filter>
          ))}
        </defs>
      </svg>
      {edges.map((edge) => (
        <div key={edge} className={`viewport-glass__pane viewport-glass__pane--${edge}`} style={{
          '--glass-refraction': maps.length ? `url("#${id}-${edge}")` : undefined,
        } as CSSProperties} />
      ))}
    </div>
  );
}
