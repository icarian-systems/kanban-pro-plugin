import { expect, it, vi } from 'vitest';
import type { App, Plugin } from 'obsidian';
import { DEFAULT_SETTINGS, KanbanSettingsTab } from './SettingsTab';
import { licenseFSM } from '@/pro/license/state';

it('shares pane routing and subscription cleanup between legacy and searchable settings', () => {
  const tab = new KanbanSettingsTab({} as App, {
    plugin: {} as Plugin, settings: { ...DEFAULT_SETTINGS }, saveSettings: vi.fn(),
  });
  const dispose = vi.fn();
  const subscribe = vi.spyOn(licenseFSM, 'subscribe').mockReturnValue(dispose);
  try {
    tab.openTo('pro');
    const [row] = tab.getSettingDefinitions();
    expect(subscribe).not.toHaveBeenCalled();
    const settingEl = document.createElement('div');
    const cleanup = row.render({ settingEl });
    expect(settingEl.querySelector('h3')?.textContent).toBe('Pro');
    cleanup();
    expect(dispose).toHaveBeenCalledOnce();
    expect(settingEl.childElementCount).toBe(0);
    tab.hide();
    tab.display();
    expect(tab.containerEl.querySelector('h3')?.textContent).toBe('General');
    tab.openTo('pro');
    expect(tab.containerEl.querySelector('h3')?.textContent).toBe('Pro');
    tab.hide();
    expect(dispose).toHaveBeenCalledTimes(2);
  } finally {
    subscribe.mockRestore();
  }
});
