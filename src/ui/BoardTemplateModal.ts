/**
 * "Create board from template" chooser. Plain-DOM Obsidian Modal.
 * Free users see the Pro template row; clicking it creates NO file and
 * routes to the existing paywall via `kanban-pro:open-pro-settings`.
 */
import { App, Modal } from 'obsidian';

export interface BoardTemplateModalCallbacks {
  isPro: () => boolean;
  onBlank: () => void | Promise<void>;
  onPersonalPlan2027: () => void | Promise<void>;
}

export const PERSONAL_PLAN_2027_DESCRIPTION =
  'A personal year plan: Someday → 2027 goals → This quarter → This month → Done, with sample cards for health, money, relationships, learning, home and fun.';

export class BoardTemplateModal extends Modal {
  constructor(app: App, private callbacks: BoardTemplateModalCallbacks) {
    super(app);
  }

  override onOpen(): void {
    const { contentEl, titleEl } = this;
    titleEl.setText('Create board from template');
    contentEl.empty();

    const list = contentEl.createDiv({ cls: 'kp-board-template-list' });

    const blank = list.createEl('button', { cls: 'kp-board-template-row' });
    blank.createDiv({ cls: 'kp-board-template-name', text: 'Blank board' });
    blank.addEventListener('click', () => {
      this.close();
      void this.callbacks.onBlank();
    });

    const plan = list.createEl('button', { cls: 'kp-board-template-row' });
    const name = plan.createDiv({ cls: 'kp-board-template-name' });
    name.createSpan({ text: '2027 Personal Plan' });
    name.createSpan({ cls: 'kp-pro-badge', text: 'Pro' });
    plan.createDiv({
      cls: 'kp-board-template-desc',
      text: PERSONAL_PLAN_2027_DESCRIPTION,
    });
    plan.addEventListener('click', () => {
      if (this.callbacks.isPro()) {
        this.close();
        void this.callbacks.onPersonalPlan2027();
        return;
      }
      window.dispatchEvent(
        new CustomEvent('kanban-pro:open-pro-settings', {
          detail: { feature: 'Board templates' },
        }),
      );
      this.close();
    });
  }

  override onClose(): void {
    this.contentEl.empty();
  }
}
