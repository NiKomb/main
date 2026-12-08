import { useRef, type ReactNode, type RefObject } from 'react';
import { CaseActionRow, CaseRouteAction } from '../components/CaseActionRow';
import { CaseEvidence } from '../components/CaseEvidence';
import { CaseCard } from '../components/CaseCard';
import { CaseCardList, CaseResults } from '../components/CaseCardList';
import { CaseCopyPair, CaseDecisionCopy } from '../components/CaseDecisionCopy';
import { renderCaseText } from '../components/renderCaseText';
import { CaseSection } from '../components/CaseSection';
import { CaseHeading } from '../components/CaseHeading';
import { CaseHypotheses } from '../components/CaseHypotheses';
import { CaseTestAccounting } from '../components/CaseTestAccounting';
import { GridIcon } from '../components/GridIcon';
import { ScrollGallery } from '../components/ScrollGallery';
import { observeGalleryFades } from '../components/gallery-fades';
import { iconTilePress } from '../components/icon-tile-press';
import { dnsCase, dnsContents, dnsDecisions, type CaseFact, type CaseFigure, type CaseMetric } from '../data/dnsCase';
import { dnsConfiguratorLink, dnsDemoLink, type ProjectImage } from '../data/projects';
import { RocketShot } from '../effects/rocket-shot/RocketShot';

type Props = {
  jumpToHeading: (id: string) => void;
  renderScreenshot: (image: ProjectImage) => ReactNode;
  renderComparison: (options: {
    frames: readonly [CaseFigure, CaseFigure];
    sliderLabel?: string;
    highlightSpeech?: boolean;
  }) => ReactNode;
  interviewMedia: ReactNode;
  scenarioMedia: ReactNode;
  rocketActor?: RefObject<HTMLSpanElement | null>;
};

function DnsHeading({ id, as }: {
  id: string;
  as?: 'h2' | 'h3';
}) {
  const entry = dnsContents.find((item) => item.id === id);
  if (!entry) return null;

  return <CaseHeading id={id} as={as}>{entry.label}</CaseHeading>;
}

function renderFact({ title, detail, context, comment, highlight }: Omit<CaseFact, 'detail'> & {
  detail: ReactNode;
  context?: string;
}) {
  return (
    <CaseCard as="li" className="dns-case-fact" key={title} comment={comment} highlight={highlight}>
      <p className="dns-case-fact-title">{title}</p>
      <div className="dns-case-card-copy">
        <p>{detail}</p>
        {context && <p>{context}</p>}
      </div>
    </CaseCard>
  );
}

function renderMetric({ value, label, detail, comment, highlight }: CaseMetric) {
  return (
    <CaseCard as="li" className="dns-case-fact dns-case-metric" key={label} comment={comment} highlight={highlight}>
      <p className="dns-case-metric-value">{value}</p>
      <div className="dns-case-card-copy">
        <p className="dns-case-fact-title">{label}</p>
        {detail && <p>{renderCaseText(detail)}</p>}
      </div>
    </CaseCard>
  );
}

function DnsComparison({ frames, headingId, highlightSpeech, sliderLabel,
  renderComparison, ground }: Pick<Props, 'renderComparison'> & {
  frames: readonly [CaseFigure, CaseFigure];
  headingId: string;
  highlightSpeech?: boolean;
  sliderLabel?: string;
  ground?: RefObject<HTMLCanvasElement | null>;
}) {
  const [, after] = frames;

  return (
    <figure className={ground ? 'dns-case-figure rocket-shot-debris' : 'dns-case-figure'}
      aria-labelledby={headingId} data-mascot-comment={after.comment}>
      {renderComparison({ frames, sliderLabel, highlightSpeech })}
      {ground && (
        <span className="rocket-shot-ground" aria-hidden="true">
          <canvas ref={ground} hidden />
        </span>
      )}
      <figcaption className="dns-case-frames">
        {frames.map(({ src, label, caption }) => (
          <span key={src}>
            {label && <strong>{label}</strong>}
            {renderCaseText(caption)}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

export function DnsCase({ jumpToHeading, renderScreenshot, renderComparison, interviewMedia, scenarioMedia, rocketActor }: Props) {
  const { decisionsTitle, research, summary, comparison, scenario, test, reflection } = dnsCase;
  const toggleCaption = useRef<HTMLElement>(null);
  const groundCanvas = useRef<HTMLCanvasElement>(null);

  function renderFigure(figure: CaseFigure, { captionTarget }: {
    captionTarget?: RefObject<HTMLElement | null>;
  } = {}) {
    return (
      <figure className="dns-case-figure" key={figure.src}>
        {renderScreenshot(figure)}
        <figcaption ref={captionTarget} className={captionTarget ? 'rocket-shot-caption' : undefined}>
          {figure.label && <strong>{figure.label}</strong>}
          {renderCaseText(figure.caption)}
        </figcaption>
      </figure>
    );
  }

  return (
    <>
      <header className="case-text dns-case-overview">
        <p className="dns-case-project">DNS Конфигуратор ПК</p>
        <h1 id="projects-heading" tabIndex={-1}>{dnsCase.title}</h1>
        <p className="dns-case-subtitle">{renderCaseText(dnsCase.subtitle)}</p>
        <div className="dns-case-meta">
          <div>
            <h2>Мой вклад</h2>
            <p>{dnsCase.role}</p>
          </div>
          <div>
            <h2>Статус</h2>
            <p>{dnsCase.status}</p>
          </div>
        </div>
        <CaseCard as="section" className="dns-case-summary" aria-labelledby="dns-summary" comment="intro">
          <DnsHeading as="h2" id="dns-summary" />
          <p className="dns-summary-context">{renderCaseText(summary.context)}</p>
          <dl>
            <div><dt>Проблема</dt><dd>{renderCaseText(summary.problem)}</dd></div>
            <div><dt>Решение</dt><dd>{renderCaseText(summary.solution)}</dd></div>
          </dl>
          <CaseActionRow className="dns-summary-actions" action={{
            className: 'icon-tile icon-tile--labeled icon-tile--lit',
            href: dnsDemoLink.href, target: '_blank', rel: 'noopener', 'data-track-id': dnsDemoLink.id,
            children: <>{dnsConfiguratorLink.label}<GridIcon name="link" /></>,
          }}>
            <button className="icon-tile icon-tile--labeled icon-tile--secondary" {...iconTilePress} type="button" onClick={() => jumpToHeading('dns-decisions')}>
              <span className="icon-tile-label">К решениям</span>
            </button>
          </CaseActionRow>
        </CaseCard>
      </header>

      <CaseSection id="dns-research" title={research.title}>
        <section className="dns-case-group" aria-labelledby="dns-desk-research">
          <div className="dns-case-block">
            <DnsHeading id="dns-desk-research" />
            <p>{research.discussionAction}</p>
            <p>{renderCaseText(research.discussionConclusion)}</p>
          </div>
          <div className="dns-case-block">
            <CaseCardList aria-label="Наблюдения из обсуждений сборок" comment="external-review">
              {research.deskMetrics.map(renderMetric)}
            </CaseCardList>
          </div>
        </section>
        <section className="dns-case-group" aria-labelledby="dns-audit">
          <div className="dns-case-block">
            <DnsHeading id="dns-audit" />
            <p>{research.auditAction}</p>
            <p>{renderCaseText(research.auditConclusion)}</p>
          </div>
          <div className="dns-case-block">
            <CaseCardList aria-label="Наблюдения UX-аудита">
              {research.auditProblems.map((fact) => renderFact({ ...fact, detail: renderCaseText(fact.detail) }))}
            </CaseCardList>
          </div>
        </section>
        <CaseEvidence id="dns-interviews" headingId="dns-interview-task" heading={<DnsHeading id="dns-interview-task" />}
          introduction={renderCaseText(research.interviewAction)} conclusion={renderCaseText(research.interviewConclusion)} toggleLabel="Цитаты"
          panelId="dns-interview-quotes" panelTitle={research.interviewDetailsTitle}
          evidence={<>
            {research.interviewQuotes.map(({ title, detail, quote, followUp }) => (
              <div className="case-evidence-entry" key={title}>
                <h5>{title}</h5>
                <blockquote><p>{renderCaseText(quote)}</p></blockquote>
                <p>{renderCaseText(detail)}</p>
                {followUp && <p>{followUp}</p>}
              </div>
            ))}
            <p>{research.interviewPrompt}</p>
            <p>{research.interviewResultsLimit}</p>
          </>}>
          <div className="dns-case-block" id="dns-interview-results">
            <CaseResults aria-label="Наблюдения из интервью">
              {research.interviewFindings.map(renderMetric)}
            </CaseResults>
          </div>
          <div className="dns-case-block" data-mascot-comment="comparison-search">
            <ScrollGallery label={research.framesTitle} stripClassName="interview-gallery-scroll" showProgress>
              {interviewMedia}
              {research.frames.map((figure) => renderFigure(figure))}
            </ScrollGallery>
          </div>
        </CaseEvidence>
        <section className="dns-case-group" aria-labelledby="dns-competitors">
          <div className="dns-case-block">
            <DnsHeading id="dns-competitors" />
            <p>{research.competitors.action}</p>
            <p>{research.competitors.findings}</p>
            <p>{renderCaseText(research.competitors.conclusion)}</p>
          </div>
          <div className="dns-case-block">
            <ScrollGallery label={research.competitors.title} stripClassName="interview-gallery-scroll" showProgress>
              {research.competitors.frames.map((figure) => renderFigure(figure))}
            </ScrollGallery>
          </div>
        </section>
        <section className="dns-case-group" aria-labelledby="dns-prioritization" data-mascot-row="" data-mascot-finish-group="">
          <div className="dns-case-block">
            <DnsHeading id="dns-prioritization" />
            <p>{renderCaseText(research.prioritization.introduction)}</p>
          </div>
          <div className="dns-case-block dns-prioritization-matrix">
            <p>{research.prioritization.limitations}</p>
            <CaseRouteAction aboveRow action={{
              className: 'icon-tile icon-tile--labeled icon-tile--secondary',
              href: research.prioritization.matrix, target: '_blank', rel: 'noopener', 'aria-label': 'Матрица отбора',
              children: <>Матрица<GridIcon name="link" /></>,
            }} />
          </div>
          <CaseHypotheses items={dnsDecisions.map(({ id, contentsLabel, hypothesisText }) => ({
            id, label: contentsLabel, text: hypothesisText,
          }))} />
        </section>
      </CaseSection>

      <CaseSection id="dns-decisions" title={decisionsTitle}>
        {dnsDecisions.map((decision) => {
          return (
            <section className="dns-case-group" key={decision.id} aria-labelledby={decision.id} data-media-section="">
              <div className="dns-case-block">
                <DnsHeading id={decision.id} />
                <div ref={observeGalleryFades} className="dns-case-frames case-card-strip" role="group" aria-label="Скриншоты решения"
                  tabIndex={0} data-media-gallery data-mascot-clip="" data-mascot-comment={decision.comment}>
                  {decision.detailFrames.map((figure) => renderFigure(figure))}
                </div>
              </div>
              <div className="dns-case-block" data-mascot-comment={decision.comment}>
                <DnsComparison frames={decision.comparison} headingId={decision.id}
                  highlightSpeech={decision.id === 'dns-return'} renderComparison={renderComparison} />
              </div>
              <CaseDecisionCopy hypothesisNumber={decision.hypothesis} hypothesis={(
                <blockquote cite={test.journalSource}>
                  <p>{renderCaseText(decision.hypothesisText.join('**'))}</p>
                </blockquote>
              )} solution={<p>{renderCaseText(decision.solution)}</p>} />
              <section className="dns-case-block dns-decision-check">
                <h4>Результат</h4>
                <CaseResults aria-label={`Результат. ${decision.contentsLabel}`}>
                  {decision.metrics.map(renderMetric)}
                </CaseResults>
              </section>
              {decision.id === 'dns-comparison' && (
                <>
                  <section className="dns-case-block" aria-labelledby="dns-comparison-iteration" data-media-section="">
                    <h4 id="dns-comparison-iteration">{comparison.iteration.title}</h4>
                    <div ref={observeGalleryFades} className="dns-case-frames case-card-strip" role="group" aria-label="Скриншоты ранней итерации"
                      tabIndex={0} data-media-gallery data-mascot-clip="">
                      {renderFigure(comparison.iteration.toggleFigure, { captionTarget: toggleCaption })}
                      {renderFigure(comparison.iteration.differencesFigure)}
                    </div>
                    <DnsComparison frames={comparison.iteration.frames} headingId="dns-comparison-iteration"
                      sliderLabel="Разделитель «Было / Стало» для сравнения по наведению" renderComparison={renderComparison}
                      ground={groundCanvas} />
                    {rocketActor && <RocketShot target={toggleCaption} actor={rocketActor} ground={groundCanvas} />}
                  </section>
                  <section className="dns-case-block">
                    <h4>Результат</h4>
                    <CaseCardList layout="strip" aria-label="Результат раннего теста">
                      {renderFact(comparison.iteration.fact)}
                    </CaseCardList>
                  </section>
                </>
              )}
            </section>
          );
        })}
      </CaseSection>

      <CaseSection id="dns-results" title={test.title}>
        <section className="dns-case-group" aria-labelledby="dns-scenario" data-mascot-comment="ryzen-review">
          <div className="dns-case-block">
            <DnsHeading id="dns-scenario" />
            {scenarioMedia}
          </div>
          <CaseCopyPair firstTitle="Шаг покупателя" secondTitle="Результат"
            first={<p>{scenario.action}</p>} second={<p>{scenario.result}</p>} />
        </section>
        <section className="dns-case-block" aria-labelledby="dns-test-overview">
          <DnsHeading id="dns-test-overview" />
          <p>{test.action}</p>
          <CaseCardList aria-label="Основные результаты UX-теста">
            {test.overview.map(renderMetric)}
          </CaseCardList>
          <p>{renderCaseText(test.conclusion)}</p>
          <CaseTestAccounting text={test.accounting} journalHref={test.journalSource} />
        </section>
        <CaseSection as="h3" id="dns-next-test" sectionId="dns-reflection" title={reflection.title} variant="labeled">
          <CaseCardList aria-label="Итоги проверки">
            {reflection.takeaways.map(({ detail, ...fact }) => renderFact({
              ...fact,
              detail: renderCaseText(detail),
            }))}
          </CaseCardList>
        </CaseSection>
      </CaseSection>
    </>
  );
}
