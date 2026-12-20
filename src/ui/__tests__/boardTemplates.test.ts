import { describe, it, expect, vi, afterEach } from 'vitest';
import { parseBoard, serializeBoard } from '@/core/parser';
import { installObsidianDom } from './obsidianDom';
import {
  PERSONAL_PLAN_2027_BASENAME,
  renderPersonalPlan2027Markdown,
} from '../boardTemplates';
import { BoardTemplateModal } from '../BoardTemplateModal';

installObsidianDom();

describe('2027 Personal Plan template', () => {
  it('round-trips byte-equal with 5 lanes and 2/4/3/5/1 cards', () => {
    const src = renderPersonalPlan2027Markdown();
    const { board, errors } = parseBoard(src);
    expect(errors.filter((e) => e.severity === 'error')).toEqual([]);
    if (!board) throw new Error('no board');
    expect(serializeBoard(board, src)).toBe(src);
    const lanes = board.lanes as unknown as Array<{ title: string; cards: unknown[] }>;
    expect(lanes.map((l) => l.title)).toEqual([
      'Someday',
      '2027 goals',
      'This quarter',
      'This month',
      'Done',
    ]);
    expect(lanes.map((l) => l.cards.length)).toEqual([2, 4, 3, 5, 1]);
  });
});

describe('BoardTemplateModal', () => {
  afterEach(() => vi.restoreAllMocks());

  function setup(isPro: boolean) {
    const cb = {
      isPro: () => isPro,
      onBlank: vi.fn(),
      onPersonalPlan2027: vi.fn(),
    };
    const m = new BoardTemplateModal({} as never, cb);
    const close = vi.spyOn(m, 'close');
    m.onOpen();
    const rows = m.contentEl.querySelectorAll<HTMLButtonElement>('.kp-board-template-row');
    return { m, cb, close, rows };
  }

  it('lists a free Blank row and a Pro-badged plan row', () => {
    const { rows } = setup(false);
    expect(rows.length).toBe(2);
    expect(rows[0]!.textContent).toContain('Blank board');
    expect(rows[1]!.textContent).toContain(PERSONAL_PLAN_2027_BASENAME);
    expect(rows[1]!.querySelector('.kp-pro-badge')?.textContent).toBe('Pro');
  });

  it('blank row calls onBlank', () => {
    const { rows, cb } = setup(false);
    rows[0]!.click();
    expect(cb.onBlank).toHaveBeenCalledTimes(1);
  });

  it('free click creates nothing and dispatches the paywall event', () => {
    const { rows, cb, close } = setup(false);
    const events: CustomEvent[] = [];
    const h = (e: Event) => events.push(e as CustomEvent);
    window.addEventListener('kanban-pro:open-pro-settings', h);
    rows[1]!.click();
    window.removeEventListener('kanban-pro:open-pro-settings', h);
    expect(cb.onPersonalPlan2027).not.toHaveBeenCalled();
    expect(events.length).toBe(1);
    expect(events[0]!.detail).toEqual({ feature: 'Board templates' });
    expect(close).toHaveBeenCalled();
  });

  it('pro click creates the plan board', () => {
    const { rows, cb } = setup(true);
    rows[1]!.click();
    expect(cb.onPersonalPlan2027).toHaveBeenCalledTimes(1);
  });
});
