import type { ReactNode } from 'react';
import { GalleryStrip } from './GalleryStrip';
import './CaseCoverGallery.css';

export function CaseCoverGallery({ children }: { children: ReactNode }) {
  return (
    <GalleryStrip className="case-covers" role="region" aria-label="Обложки кейса" tabIndex={0} data-mascot-row="">
      {children}
    </GalleryStrip>
  );
}
