import { Children, type HTMLAttributes } from 'react';
import { observeGalleryFades } from './gallery-fades';

type CaseCardListProps = HTMLAttributes<HTMLElement> & {
  as?: 'ul' | 'ol';
  layout?: 'grid' | 'strip';
  comment?: string;
};

export function CaseCardList({ as: Tag = 'ul', layout = 'grid', comment, className, children, tabIndex, ...props }: CaseCardListProps) {
  const hasMultipleCards = Children.toArray(children).length > 1;
  const classes = ['dns-case-stages', layout === 'grid' && 'dns-case-results', hasMultipleCards && 'case-card-strip', className]
    .filter(Boolean).join(' ');

  return (
    <Tag {...props} ref={hasMultipleCards ? observeGalleryFades : undefined}
      className={classes} tabIndex={tabIndex ?? (hasMultipleCards ? 0 : undefined)}
      data-mascot-group="" data-mascot-comment={comment}>
      {children}
    </Tag>
  );
}

export function CaseResults(props: Omit<CaseCardListProps, 'as' | 'layout'>) {
  return <CaseCardList {...props} data-mascot-row="" />;
}
