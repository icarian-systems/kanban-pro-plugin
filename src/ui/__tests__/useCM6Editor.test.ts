import { fireEvent, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { useCM6Editor } from '../hooks/useCM6Editor';

const load = vi.hoisted(() => vi.fn());
vi.mock('../hooks/loadCM6', () => ({ loadCM6: load }));

it('only upgrades the latest untouched mount and keeps pending edits', async () => {
  const { result, unmount } = renderHook(() => useCM6Editor({ value: 'initial' }));
  const el = document.createElement('div');
  const destroy = vi.fn();
  const create = vi.fn(() => ({ doc: 'initial' }));
  const facet = { of: vi.fn() };
  class EditorView {
    static updateListener = facet;
    static contentAttributes = facet;
    static domEventHandlers = vi.fn();
    destroy = destroy;
  }
  load.mockResolvedValue({ EditorView, EditorState: { create }, keymap: facet,
    history: vi.fn(), defaultKeymap: [], historyKeymap: [] });
  result.current.mount(el);
  result.current.teardown();
  result.current.mount(el);
  const ta = el.querySelector('textarea')!;
  fireEvent.input(ta, { target: { value: 'typed' } });
  await Promise.resolve();
  expect(create).not.toHaveBeenCalled();
  expect(result.current.getValue()).toBe('typed');
  expect(el.firstChild).toBe(ta);
  result.current.mount(el);
  await Promise.resolve();
  expect(create).toHaveBeenCalledOnce();
  expect(create).toHaveBeenCalledWith(expect.objectContaining({ doc: 'typed' }));
  expect(el.querySelector('textarea')).toBeNull();
  unmount();
  expect(destroy).toHaveBeenCalledOnce();
});

it('keeps the textarea usable when the host lacks a CM6 module', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const onCommit = vi.fn();
  const { result, unmount } = renderHook(() => useCM6Editor({ value: 'before', onCommit }));
  try {
    load.mockRejectedValueOnce(new Error('missing host module'));
    const el = document.createElement('div');
    result.current.mount(el);
    await vi.waitFor(() => expect(warn).toHaveBeenCalledOnce());
    const ta = el.querySelector('textarea')!;
    fireEvent.input(ta, { target: { value: 'after' } });
    fireEvent.blur(ta);
    expect(onCommit).toHaveBeenCalledWith('after');
  } finally {
    unmount();
    warn.mockRestore();
  }
});
