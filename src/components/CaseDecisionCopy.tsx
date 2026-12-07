import type { ReactNode } from 'react';
import { CaseCard } from './CaseCard';
import { observeGalleryFades } from './gallery-fades';

export function CaseCopyPair({ firstTitle, first, secondTitle, second, followRow, swipe }: {
  firstTitle: string;
  first: ReactNode;
  secondTitle: string;
  second: ReactNode;
  followRow?: boolean;
  swipe?: boolean;
}) {
  const title = `${firstTitle} / ${secondTitle}`;

  return (
    <div className="dns-decision-copy case-copy-pair" data-mascot-row={followRow ? '' : undefined}>
      <div className="case-copy-pair-label" aria-hidden="true">{title}</div>
      <div ref={swipe ? observeGalleryFades : undefined} className={swipe ? 'case-copy-pair-track case-card-strip' : 'case-copy-pair-track'}
        role={swipe ? 'group' : undefined} aria-label={swipe ? title : undefined} tabIndex={swipe ? 0 : undefined}>
        <div className="dns-case-block">
          <h4>{firstTitle}</h4>
          {first}
        </div>
        <div className="dns-case-block">
          <h4>{secondTitle}</h4>
          {second}
        </div>
      </div>
    </div>
  );
}

export function CaseDecisionCopy({ hypothesisNumber, hypothesis, highlightHypothesis, solution }: {
  hypothesisNumber: number;
  hypothesis: ReactNode;
  highlightHypothesis?: boolean;
  solution: ReactNode;
}) {
  return (
    <CaseCopyPair firstTitle={`Гипотеза ${hypothesisNumber}`} secondTitle="Решение" followRow swipe
      first={(
        <CaseCard className="case-decision-card" highlight={highlightHypothesis}>
          <div className="case-decision-card-copy">{hypothesis}</div>
        </CaseCard>
      )} second={(
        <CaseCard className="case-decision-card">
          <div className="case-decision-card-copy">{solution}</div>
        </CaseCard>
      )} />
  );
}
