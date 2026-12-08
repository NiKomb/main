import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { runnerImport } from 'vite';

const { module: { CaseCard } } = await runnerImport('./src/components/CaseCard.tsx');
const { module: { CaseActionRow, CaseRouteAction } } = await runnerImport('./src/components/CaseActionRow.tsx');
const { module: { CaseCardList, CaseResults } } = await runnerImport('./src/components/CaseCardList.tsx');
const { module: { CaseDecisionCopy } } = await runnerImport('./src/components/CaseDecisionCopy.tsx');
const { module: { CaseEvidence } } = await runnerImport('./src/components/CaseEvidence.tsx');
const { module: { CaseHypotheses } } = await runnerImport('./src/components/CaseHypotheses.tsx');

test('right actions are ordinary route surfaces with native controls', () => {
  for (const [action, expected] of [
    [{ href: '#example', children: 'Example' }, /<a href="#example" data-mascot-surface="card" data-mascot-highlight=""><span class="icon-tile-label">Example/],
    [{ children: 'Open' }, /<button type="button" data-mascot-surface="card" data-mascot-highlight=""><span class="icon-tile-label">Open/],
  ]) {
    const markup = renderToStaticMarkup(createElement(CaseActionRow, { className: 'actions', action }, 'Approach'));
    assert.match(markup, /data-mascot-row=""><div class="case-action-approach" data-mascot-surface="card">Approach<\/div>/);
    assert.match(markup, expected);
    assert.match(markup, /<span class="case-fact-highlight" aria-hidden="true"><\/span>/);
  }

  const lit = renderToStaticMarkup(createElement(CaseActionRow, {
    className: 'actions', action: { href: '#example', className: 'icon-tile icon-tile--lit', children: 'Example' },
  }, 'Approach'));
  assert.match(lit, /<a href="#example" class="icon-tile icon-tile--lit" data-mascot-surface="card"><span class="icon-tile-label">Example<\/span><\/a>/);
  assert.doesNotMatch(lit, /data-mascot-highlight|case-fact-highlight/);

  const above = renderToStaticMarkup(createElement(CaseRouteAction, {
    aboveRow: true, action: { href: '#example', children: 'Example' },
  }));
  assert.match(above, /<a href="#example" data-mascot-finish-button="" data-mascot-highlight=""/);
  assert.doesNotMatch(above, /data-mascot-surface/);
});

test('the shared evidence toggle is marked as a row finish outside the ordinary surfaces', () => {
  const markup = renderToStaticMarkup(createElement(CaseEvidence, {
    headingId: 'research', heading: 'Research', introduction: 'Interviews',
    panelId: 'quotes', panelTitle: 'Quotes', evidence: 'Interview quotes',
  }));

  assert.match(markup, /<section[^>]*data-mascot-finish-group=""/);
  assert.match(markup, /<button[^>]*aria-expanded="false"[^>]*aria-controls="quotes"[^>]*data-mascot-finish-button=""/);
  assert.doesNotMatch(markup, /<button[^>]*data-mascot-surface/);
  assert.doesNotMatch(markup, /data-mascot-highlight/);

  const labeled = renderToStaticMarkup(createElement(CaseEvidence, {
    headingId: 'research', heading: 'Research', introduction: 'Interviews',
    toggleLabel: 'Quotes', panelId: 'quotes', panelTitle: 'Quotes', evidence: 'Interview quotes',
  }));
  assert.match(labeled, /<button[^>]*data-mascot-finish-button=""[^>]*data-mascot-highlight=""/);
});

test('decision cards mark both surfaces through their shared component', () => {
  const markup = renderToStaticMarkup(createElement(CaseDecisionCopy, {
    hypothesisNumber: 1,
    hypothesis: createElement('blockquote', null, 'Hypothesis'),
    solution: createElement('p', null, 'Solution'),
  }));

  assert.match(markup, /<div[^>]*class="dns-decision-copy case-copy-pair"[^>]*data-mascot-row=""/);
  assert.match(markup, /<div[^>]*aria-hidden="true">Гипотеза 1 \/ Решение<\/div><div[^>]*class="case-copy-pair-track case-card-strip"[^>]*tabindex="0"/);
  assert.match(markup, /<h4>Гипотеза 1<\/h4>.*<h4>Решение<\/h4>/);
  assert.match(markup, /<div[^>]*data-mascot-surface="card"><div class="case-decision-card-copy"><blockquote>Hypothesis/);
  assert.match(markup, /<div[^>]*data-mascot-surface="card"><div class="case-decision-card-copy"><p>Solution/);
});

test('the mascot crosses the hypotheses card as one surface', () => {
  const markup = renderToStaticMarkup(createElement(CaseHypotheses, {
    items: [
      { id: 'first', label: 'First', text: ['Description'], highlight: true },
      { id: 'second', label: 'Second', text: ['Description'], comment: 'sample' },
    ],
  }));

  assert.match(markup, /<section[^>]*data-mascot-surface="card"[^>]*data-mascot-comment="sample"[^>]*data-mascot-highlight=""/);
  assert.equal(markup.match(/data-mascot-surface=/g)?.length, 1);
  assert.match(markup, /<dt>First<\/dt><dd>Description<\/dd>/);
});

test('results automatically continue to the end of the row', () => {
  const card = createElement(CaseCard, { as: 'li', comment: 'sample', highlight: true }, 'Metric');
  const results = renderToStaticMarkup(createElement(CaseResults, { 'aria-label': 'Results' }, card));
  const list = renderToStaticMarkup(createElement(CaseCardList, { as: 'ol' }, card));

  assert.match(results, /<ul[^>]*data-mascot-row=""[^>]*data-mascot-group=""/);
  assert.match(results, /<li[^>]*data-mascot-surface="card"[^>]*data-mascot-comment="sample"[^>]*data-mascot-highlight=""/);
  assert.doesNotMatch(results, /case-card-strip|tabindex/);
  assert.match(list, /<ol[^>]*data-mascot-group=""/);
  assert.doesNotMatch(list, /data-mascot-row/);
});

test('lists of multiple cards support keyboard scrolling and preserve list semantics', () => {
  const markup = renderToStaticMarkup(createElement(CaseCardList, { as: 'ol', 'aria-label': 'Findings' },
    createElement(CaseCard, { as: 'li' }, 'First'),
    createElement(CaseCard, { as: 'li' }, 'Second')));

  assert.match(markup, /<ol[^>]*aria-label="Findings"[^>]*class="[^"]*case-card-strip"[^>]*tabindex="0"/);
  assert.match(markup, /<li[^>]*>First<\/li><li[^>]*>Second<\/li>/);
});
