import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App, Modal, TFile, WorkspaceLeaf } from 'obsidian';
import KanbanPlugin from '@/main';

vi.mock('obsidian', async (importOriginal) => {
  const host = await importOriginal<typeof import('obsidian')>();
  return { ...host, FuzzySuggestModal: host.Modal, MarkdownRenderChild: host.Component };
});

let plugin: KanbanPlugin;
const cleanup: Array<() => void> = [];

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 21));
  vi.stubGlobal('activeDocument', document);
  HTMLElement.prototype.setAttr = function (name, value) { this.setAttribute(name, String(value)); };
  const app = new App();
  app.workspace.onLayoutReady = (ready) => { ready(); };
  app.vault.getMarkdownFiles = () => [];
  Object.assign(app.vault, { adapter: { exists: async () => false, write: vi.fn() } });
  plugin = new KanbanPlugin(app, {
    id: 'kanban-pro-boards', name: 'Kanban for Professionals', version: '1.0.11',
    author: 'test', minAppVersion: '1.6.0', description: 'test',
  });
  plugin.registerMarkdownCodeBlockProcessor = vi.fn();
  plugin.register = (dispose) => { cleanup.push(dispose); };
});

afterEach(() => {
  plugin.onunload();
  cleanup.splice(0).reverse().forEach((dispose) => dispose());
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('cancels the initial rebuild if unloaded before the next tick', async () => {
  vi.spyOn(plugin, 'loadData').mockResolvedValue({ hasSeenOnboarding: true });
  await plugin.onload();
  const rebuild = vi.spyOn(plugin.vaultIndex!, 'rebuild');
  plugin.onunload();
  cleanup.splice(0).reverse().forEach((dispose) => dispose());
  await vi.advanceTimersByTimeAsync(1);
  expect(rebuild).not.toHaveBeenCalled();
});

it('focuses an existing dashboard tab without opening another', async () => {
  vi.spyOn(plugin, 'loadData').mockResolvedValue({ hasSeenOnboarding: true });
  const commands = vi.spyOn(plugin, 'addCommand');
  await plugin.onload();
  const workspace = plugin.app.workspace;
  const existing = new WorkspaceLeaf();
  workspace.getLeavesOfType = () => [existing];
  const setActiveLeaf = vi.fn();
  workspace.setActiveLeaf = setActiveLeaf;
  const getLeaf = vi.spyOn(workspace, 'getLeaf');
  const command = commands.mock.calls.find(([c]) => c.id === 'kanban-pro-open-dashboard');
  await command?.[0].callback?.();
  expect(setActiveLeaf).toHaveBeenCalledWith(existing, { focus: true });
  expect(getLeaf).not.toHaveBeenCalled();
});

it.each([
  { seen: true, boards: false, primary: null },
  { seen: false, boards: false, primary: 'Create starter board' },
  { seen: false, boards: true, primary: 'Open my boards' },
])('opens only a nonpromotional walkthrough on first run (seen=$seen, boards=$boards)', async ({ seen, boards, primary }) => {
  vi.spyOn(plugin, 'loadData').mockResolvedValue({ hasSeenOnboarding: seen });
  if (boards) {
    plugin.app.vault.getMarkdownFiles = () => [new TFile()];
    plugin.app.metadataCache.getFileCache = () => ({ frontmatter: { 'kanban-plugin': 'board' } });
  }
  const open = vi.spyOn(Modal.prototype, 'open');
  await plugin.onload();
  await vi.advanceTimersByTimeAsync(5000);
  expect(open).toHaveBeenCalledTimes(primary ? 1 : 0);
  if (primary) {
    const modal = open.mock.contexts[0] as Modal;
    await modal.onOpen();
    expect(modal.contentEl.querySelector('button')?.textContent).toBe(primary);
    expect(modal.contentEl.textContent).not.toMatch(/\bpro\b|upgrade|learn more|buy/i);
  }
});
