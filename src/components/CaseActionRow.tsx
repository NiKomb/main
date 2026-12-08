import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { CaseCard } from './CaseCard';
import { iconTilePress } from './icon-tile-press';

type Action = (ComponentPropsWithoutRef<'a'> & { href: string; 'data-track-id'?: string }) |
  (ComponentPropsWithoutRef<'button'> & { href?: never });

export function CaseRouteAction({ action, aboveRow = false }: { action: Action; aboveRow?: boolean }) {
  const highlight = !action.className?.split(/\s+/).includes('icon-tile--lit');
  const content = (
    <>
      <span className="icon-tile-label">{action.children}</span>
      {highlight && <span className="case-fact-highlight" aria-hidden="true" />}
    </>
  );
  const routeSurface = {
    'data-mascot-surface': aboveRow ? undefined : 'card',
    'data-mascot-finish-button': aboveRow ? '' : undefined,
    'data-mascot-highlight': highlight ? '' : undefined,
  };
  return action.href !== undefined
    ? <a {...iconTilePress} {...action} {...routeSurface}>{content}</a>
    : <button {...iconTilePress} type="button" {...action} {...routeSurface}>{content}</button>;
}

export function CaseActionRow({ className, children, action }: { className: string; children: ReactNode; action: Action }) {
  return (
    <div className={`case-action-row ${className}`} data-mascot-row="">
      <CaseCard className="case-action-approach">{children}</CaseCard>
      <CaseRouteAction action={action} />
    </div>
  );
}
