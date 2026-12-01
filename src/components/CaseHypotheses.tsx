import { CaseCard } from './CaseCard';
import { renderCaseText } from './renderCaseText';

type Hypothesis = {
  id: string;
  label: string;
  text: readonly string[];
  comment?: string;
  highlight?: boolean;
};

export function CaseHypotheses({ items }: { items: readonly Hypothesis[] }) {
  return (
    <CaseCard as="section" className="dns-case-summary case-hypotheses" aria-label="Гипотезы для прототипа"
      comment={items.find(({ comment }) => comment)?.comment} highlight={items.some(({ highlight }) => highlight)}>
      <dl>
        {items.map(({ id, label, text }) => (
          <div key={id}>
            <dt>{label}</dt>
            <dd>{renderCaseText(text.join('**'))}</dd>
          </div>
        ))}
      </dl>
    </CaseCard>
  );
}
