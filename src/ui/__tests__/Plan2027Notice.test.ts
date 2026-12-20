import { describe, it, expect, vi, beforeEach } from 'vitest';
import { installObsidianDom } from './obsidianDom';

vi.mock('@/pro/license/checkout', () => ({ openCheckout: vi.fn() }));

import { openCheckout } from '@/pro/license/checkout';
import {
  Plan2027NoticeModal,
  maybeShowPlan2027Notice,
  shouldShowPlan2027Notice,
} from '../Plan2027Notice';

installObsidianDom();

const base = {
  tier: 'free',
  hasSeenPlan2027Notice: false,
  hasSeenOnboarding: true,
  now: new Date(2026, 11, 20, 12, 0),
};

describe('shouldShowPlan2027Notice', () => {
  it('true for free + existing + unseen + 2026-12-20', () => {
    expect(shouldShowPlan2027Notice(base)).toBe(true);
  });
  it('false for pro', () => {
    expect(shouldShowPlan2027Notice({ ...base, tier: 'pro' })).toBe(false);
  });
  it('false when already seen', () => {
    expect(
      shouldShowPlan2027Notice({ ...base, hasSeenPlan2027Notice: true }),
    ).toBe(false);
  });
  it('false for a fresh install', () => {
    expect(
      shouldShowPlan2027Notice({ ...base, hasSeenOnboarding: false }),
    ).toBe(false);
  });
  it('false from 2027-03-01 local, true on 2027-02-28', () => {
    expect(
      shouldShowPlan2027Notice({ ...base, now: new Date(2027, 2, 1, 0, 0) }),
    ).toBe(false);
    expect(
      shouldShowPlan2027Notice({ ...base, now: new Date(2027, 1, 28, 23, 59) }),
    ).toBe(true);
  });
});

describe('Plan2027NoticeModal', () => {
  beforeEach(() => vi.mocked(openCheckout).mockClear());

  function make() {
    const m = new Plan2027NoticeModal({} as never);
    const close = vi.spyOn(m, 'close');
    m.onOpen();
    return { m, close };
  }
  const btn = (m: Plan2027NoticeModal, label: string) =>
    Array.from(m.contentEl.querySelectorAll('button')).find(
      (b) => b.textContent === label,
    ) as HTMLButtonElement;

  it('renders the exact copy', () => {
    const { m } = make();
    expect(m.modalEl.classList.contains('kp-plan2027-notice')).toBe(true);
    expect(m.titleEl.textContent).toBe('Plan 2027 with Kanban Pro');
    const text = m.contentEl.textContent ?? '';
    for (const s of [
      'Plan your 2027: personal planning board template (Pro)',
      'Recurring cards: weekly reviews and monthly bills come back on their own.',
      'Saved views and a dashboard across all your boards.',
      '$5.99 one-time, covers all 1.x updates.',
      "This message won't appear again.",
    ]) {
      expect(text).toContain(s);
    }
    expect(m.contentEl.querySelectorAll('li').length).toBe(2);
    expect(btn(m, 'Buy Kanban Pro').classList.contains('mod-cta')).toBe(true);
  });

  it('Buy calls openCheckout then closes', () => {
    const { m, close } = make();
    btn(m, 'Buy Kanban Pro').click();
    expect(openCheckout).toHaveBeenCalledTimes(1);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('Not now closes without checkout', () => {
    const { m, close } = make();
    btn(m, 'Not now').click();
    expect(openCheckout).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledTimes(1);
  });
});

describe('maybeShowPlan2027Notice', () => {
  const deps = () => {
    const calls: string[] = [];
    const settings = { hasSeenPlan2027Notice: false };
    return {
      calls,
      settings,
      d: {
        tier: 'free',
        wasExistingUser: true,
        settings,
        now: new Date(2026, 11, 20),
        saveSettings: async () => {
          calls.push(`save:${settings.hasSeenPlan2027Notice}`);
        },
        open: () => calls.push('open'),
      },
    };
  };

  it('persists the flag BEFORE opening, and only once', async () => {
    const { calls, d } = deps();
    expect(await maybeShowPlan2027Notice(d)).toBe(true);
    expect(calls).toEqual(['save:true', 'open']);
    expect(await maybeShowPlan2027Notice(d)).toBe(false);
    expect(calls).toEqual(['save:true', 'open']);
  });

  it('does nothing for pro users or new installs', async () => {
    const a = deps();
    expect(await maybeShowPlan2027Notice({ ...a.d, tier: 'pro' })).toBe(false);
    const b = deps();
    expect(await maybeShowPlan2027Notice({ ...b.d, wasExistingUser: false })).toBe(false);
    expect(a.calls).toEqual([]);
    expect(b.calls).toEqual([]);
  });
});
