/**
 * One-time "Plan 2027 with Kanban Pro" notice (1.0.10).
 *
 * Shown at most once, to existing free-tier users who are updating, before
 * 2027-03-01. No network calls, no telemetry. The "seen" flag is persisted
 * BEFORE the modal opens so a crash or reload can never show it twice.
 */
import { App, Modal } from 'obsidian';
import { openCheckout } from '@/pro/license/checkout';

/** Local-time cutoff: the 2027 pitch must not go stale. */
const noticeCutoff = (): Date => new Date(2027, 2, 1, 0, 0, 0, 0);

export interface ShouldShowPlan2027NoticeInput {
  tier: string;
  hasSeenPlan2027Notice: boolean;
  /** `hasSeenOnboarding` as loaded at boot (true => existing user). */
  hasSeenOnboarding: boolean;
  now: Date;
}

export function shouldShowPlan2027Notice(
  input: ShouldShowPlan2027NoticeInput,
): boolean {
  return (
    input.tier !== 'pro' &&
    !input.hasSeenPlan2027Notice &&
    input.hasSeenOnboarding === true &&
    input.now.getTime() < noticeCutoff().getTime()
  );
}

export interface MaybeShowPlan2027NoticeDeps {
  tier: string;
  wasExistingUser: boolean;
  settings: { hasSeenPlan2027Notice: boolean };
  saveSettings: () => Promise<void>;
  open: () => void;
  now?: Date;
}

/**
 * Re-checks eligibility, persists the seen flag, THEN opens the modal.
 * Returns true if the modal was opened.
 */
export async function maybeShowPlan2027Notice(
  deps: MaybeShowPlan2027NoticeDeps,
): Promise<boolean> {
  if (
    !shouldShowPlan2027Notice({
      tier: deps.tier,
      hasSeenPlan2027Notice: deps.settings.hasSeenPlan2027Notice,
      hasSeenOnboarding: deps.wasExistingUser,
      now: deps.now ?? new Date(),
    })
  ) {
    return false;
  }
  deps.settings.hasSeenPlan2027Notice = true;
  await deps.saveSettings();
  deps.open();
  return true;
}

export class Plan2027NoticeModal extends Modal {
  constructor(app: App) {
    super(app);
  }

  override onOpen(): void {
    const { contentEl, titleEl, modalEl } = this;
    modalEl.addClass('kp-plan2027-notice');
    titleEl.setText('Plan 2027 with Kanban Pro');
    contentEl.empty();

    contentEl.createEl('p', {
      text: 'Plan your 2027: personal planning board template (Pro)',
    });
    const list = contentEl.createEl('ul');
    list.createEl('li', {
      text: 'Recurring cards: weekly reviews and monthly bills come back on their own.',
    });
    list.createEl('li', {
      text: 'Saved views and a dashboard across all your boards.',
    });
    contentEl.createEl('p', { text: '$5.99 one-time, covers all 1.x updates.' });

    const row = contentEl.createDiv({ cls: 'kp-modal-button-row' });
    row.style.display = 'flex';
    row.style.gap = '8px';
    row.style.marginTop = '12px';
    const buy = row.createEl('button', {
      text: 'Buy Kanban Pro',
      cls: 'mod-cta',
    });
    buy.addEventListener('click', () => {
      openCheckout();
      this.close();
    });
    const notNow = row.createEl('button', { text: 'Not now' });
    notNow.addEventListener('click', () => this.close());

    const foot = contentEl.createEl('small', {
      text: "This message won't appear again.",
    });
    foot.style.display = 'block';
    foot.style.marginTop = '12px';
    foot.style.opacity = '0.7';
  }

  override onClose(): void {
    this.contentEl.empty();
  }
}
