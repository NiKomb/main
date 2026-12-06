import type { ReactNode } from 'react';

type Props = {
  id: string;
  as?: 'h2' | 'h3' | 'h4';
  children: ReactNode;
};

export function CaseHeading({ id, as: Heading = 'h3', children }: Props) {
  return <Heading id={id} tabIndex={-1}>{children}</Heading>;
}
