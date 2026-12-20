/**
 * Board templates (Pro). Distinct from `src/core/templates`, which holds
 * CARD templates.
 *
 * Contract: `renderPersonalPlan2027Markdown()` MUST round-trip through
 * `parseBoard` → `serializeBoard` byte-equal (see
 * `__tests__/boardTemplates.test.ts`).
 */
import { renderSettingsBlock } from '@/core/parser/settingsBlock';

export const PERSONAL_PLAN_2027_BASENAME = '2027 Personal Plan';

export function renderPersonalPlan2027Markdown(): string {
  return [
    '---',
    'kanban-plugin: board',
    '---',
    '',
    '## Someday',
    '',
    '- [ ] Learn to sail #fun',
    '- [ ] Repaint the spare room #home',
    '',
    '## 2027 goals',
    '',
    '- [ ] Run a 10k without stopping #health ⏫',
    '- [ ] Build a 3-month emergency fund #money ⏫',
    '- [ ] Read 12 books #learning',
    '- [ ] See close friends at least once a month #relationships',
    '',
    '## This quarter',
    '',
    '- [ ] Book dentist and eye test @{2027-01-15} #health',
    '- [ ] File 2026 taxes @{2027-03-15} #money',
    '- [ ] Plan a spring weekend away @{2027-03-31} #fun',
    '',
    '## This month',
    '',
    '- [ ] Weekly review [repeats:: every sunday at 6pm] #planning',
    '- [ ] Set up an automatic monthly transfer to savings #money',
    '- [ ] Call the grandparents #relationships',
    '- [ ] Fix the dripping kitchen tap #home',
    '- [ ] Start a 20-minute evening walk #health',
    '',
    '## Done',
    '',
    '- [x] Choose a planning system for 2027',
    '',
    renderSettingsBlock({ 'kanban-plugin': 'board' }),
  ].join('\n');
}
