/**
 * useCM6Editor — controlled markdown editor mount point.
 *
 * This hook mounts an Obsidian-host CodeMirror 6 `EditorView` into a caller-
 * supplied DOM node. Per the architecture (Risks & mitigations → "Reuse
 * Obsidian's host CM6 via the editor APIs — avoids duplicate ~30KB"), we
 * never bundle CM6: `@codemirror/*` and `@lezer/*` are all marked external
 * in esbuild.config.mjs and resolve to the running Obsidian instance.
 *
 * Pool-of-one
 * ------------
 * Only one inline editor is open at a time across the entire board (the
 * existing UX broadcasts `kanban-pro:card-clicked` / `kanban-pro:dragstart`
 * to force commits). We exploit that by keeping a *module-level* "active"
 * EditorView reference and destroying it whenever a new one mounts. This
 * is a safety net against split-second mount/unmount races during drag —
 * not a substitute for the explicit commit broadcast.
 *
 * Fallback contingency
 * --------------------
 * If a peer's Obsidian build doesn't expose the CM6 packages at runtime,
 * the lazy import fails and we keep the editable textarea.
 * The first failure path is logged once so plugin debug logs surface it.
 *
 * Signature (stable; do not change without coordination):
 *   useCM6Editor({ value, onChange, onCommit, autoFocus }):
 *     { mount, teardown, focus, getValue }
 *
 * Commit triggers handled inside the hook:
 *   - blur
 *   - Cmd/Ctrl + S
 *   - Cmd/Ctrl + Enter
 *   - `kanban-pro:dragstart` window event (parity with the textarea path)
 *
 * Cancel trigger:
 *   - Escape (the consumer wraps the host and reads this via onKeyDown too;
 *     we don't fire `onCommit` on Esc.)
 *
 * The hook never fires `onCommit` on plain Enter — that's the consumer's
 * decision (single-line cards vs. multi-line detail panel).
 */
import * as React from 'react';
import { licenseFSM } from '@/pro/license/state';

import { loadCM6 } from './loadCM6';
import type { EditorView as EditorViewType } from '@codemirror/view';
import type { Extension } from '@codemirror/state';

let cm6Failed = false;
let latestMount: HTMLTextAreaElement | null = null;

/** Module-level pool-of-one so racing mounts (e.g. fast drag) can't pile up. */
let active: EditorViewType | null = null;

export interface UseCM6EditorOptions {
  value: string;
  onChange?: (next: string) => void;
  onCommit?: (next: string) => void;
  autoFocus?: boolean;
  placeholder?: string;
}

export interface CM6EditorHandle {
  mount: (el: HTMLElement) => void;
  teardown: () => void;
  /** Programmatically focus the underlying input. */
  focus: () => void;
  /** Read the current value without committing. */
  getValue: () => string;
}

export function useCM6Editor(opts: UseCM6EditorOptions): CM6EditorHandle {
  const { value, onChange, onCommit, autoFocus, placeholder } = opts;

  // CM6 path
  const viewRef = React.useRef<EditorViewType | null>(null);
  // Fallback path
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  // Tracks whether THIS hook instance has acquired the licenseFSM busy
  // hold. Re-mounts replace the editor; we release the prior hold before
  // acquiring a new one. Auto-cleanup useEffect releases on unmount.
  const busyHeldRef = React.useRef(false);

  const valueRef = React.useRef(value);

  // Keep the latest callbacks/value/opts in refs so listeners don't go stale
  // and the returned handle stays referentially stable across re-renders.
  const onChangeRef = React.useRef(onChange);
  const onCommitRef = React.useRef(onCommit);
  const autoFocusRef = React.useRef(autoFocus);
  const placeholderRef = React.useRef(placeholder);
  React.useEffect(() => { onChangeRef.current = onChange; }, [onChange]);
  React.useEffect(() => { onCommitRef.current = onCommit; }, [onCommit]);
  React.useEffect(() => { autoFocusRef.current = autoFocus; }, [autoFocus]);
  React.useEffect(() => { placeholderRef.current = placeholder; }, [placeholder]);

  // Sync external value updates into the active editor without disturbing
  // the user's caret if the value matches.
  React.useEffect(() => {
    valueRef.current = value;
    const v = viewRef.current;
    if (v) {
      const current = v.state.doc.toString();
      if (current !== value) {
        v.dispatch({
          changes: { from: 0, to: current.length, insert: value },
        });
      }
      return;
    }
    if (textareaRef.current && textareaRef.current.value !== value) {
      textareaRef.current.value = value;
    }
  }, [value]);

  // Cross-card commit signal — fire commit when any other card starts a drag.
  React.useEffect(() => {
    const onDragStart = () => {
      onCommitRef.current?.(valueRef.current);
    };
    window.addEventListener('kanban-pro:dragstart', onDragStart);
    return () => window.removeEventListener('kanban-pro:dragstart', onDragStart);
  }, []);

  const handle = React.useMemo<CM6EditorHandle>(() => {
    const mountFallback = (el: HTMLElement) => {
      const ta = el.ownerDocument.createElement('textarea');
      // M1 — the fallback shows when Obsidian's host CM6 fails to resolve at
      // runtime (rare; happens in vitest and on some peer builds). We style
      // it to match the card body via the `.kp-inline-fallback` class
      // defined in card.css, so users never see a "monospaced dev preview".
      ta.className = 'kp-inline-fallback';
      ta.value = valueRef.current;
      if (placeholderRef.current) ta.placeholder = placeholderRef.current;
      ta.spellcheck = true;
      ta.rows = 3;

      ta.addEventListener('input', () => {
        if (latestMount === ta) latestMount = null;
        valueRef.current = ta.value;
        onChangeRef.current?.(ta.value);
      });
      ta.addEventListener('blur', () => {
        if (textareaRef.current !== ta) return;
        onCommitRef.current?.(valueRef.current);
      });
      ta.addEventListener('keydown', (e: KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          onCommitRef.current?.(valueRef.current);
        }
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
          e.preventDefault();
          onCommitRef.current?.(valueRef.current);
        }
      });

      el.appendChild(ta);
      textareaRef.current = ta;

      if (autoFocusRef.current) {
        el.ownerDocument.defaultView?.requestAnimationFrame(() => {
          if (textareaRef.current !== ta) return;
          ta.focus();
          ta.setSelectionRange(ta.value.length, ta.value.length);
        });
      }
      return ta;
    };

    const mountCM6 = (el: HTMLElement, mod: typeof import('./hostCM6')) => {
      const { EditorView, EditorState, keymap, history, defaultKeymap, historyKeymap } = mod;

      // Tear down the pool-of-one survivor if any.
      if (active && active !== viewRef.current) {
        try { active.destroy(); } catch { /* noop */ }
        active = null;
      }

      const commitFromView = () => {
        const v = viewRef.current;
        if (!v) return;
        onCommitRef.current?.(v.state.doc.toString());
      };

      // Shortcut keymap entries — Cmd-S, Cmd-Enter both commit.
      // Returning `true` tells CM6 the keypress was handled.
      const commitKeymap = keymap.of([
        {
          key: 'Mod-s',
          run: () => { commitFromView(); return true; },
          preventDefault: true,
        },
        {
          key: 'Mod-Enter',
          run: () => { commitFromView(); return true; },
          preventDefault: true,
        },
      ]);

      // Domain plugin: report keystroke-level updates and commit-on-blur.
      const updateListener = EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          const next = update.state.doc.toString();
          valueRef.current = next;
          onChangeRef.current?.(next);
        }
      });

      const blurHandler = EditorView.domEventHandlers({
        blur: () => {
          onCommitRef.current?.(viewRef.current?.state.doc.toString() ?? valueRef.current);
          return false;
        },
      });

      const extensions: Extension[] = [
        history(),
        commitKeymap,
        keymap.of([...defaultKeymap, ...historyKeymap]),
        updateListener,
        blurHandler,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          // Aria + spellcheck — light touch.
          spellcheck: 'true',
        }),
      ];

      const state = EditorState.create({
        doc: valueRef.current,
        extensions,
      });

      const view = new EditorView({ state, parent: el, root: el.ownerDocument });
      viewRef.current = view;
      active = view;

      if (autoFocusRef.current) {
        el.ownerDocument.defaultView?.requestAnimationFrame(() => {
          if (active !== view) return;
          try {
            view.focus();
            const len = view.state.doc.length;
            view.dispatch({ selection: { anchor: len, head: len } });
          } catch { /* noop */ }
        });
      }
    };

    const clearEditor = () => {
      if (viewRef.current) {
        try { viewRef.current.destroy(); } catch { /* noop */ }
        if (active === viewRef.current) active = null;
        viewRef.current = null;
      }
      const ta = textareaRef.current;
      textareaRef.current = null;
      if (latestMount === ta) latestMount = null;
      ta?.remove();
    };

    return {
      mount: (el: HTMLElement) => {
        clearEditor();
        // Hold license FSM busy while an editor is open — any queued
        // license transition (revalidate result, grace boundary) waits
        // until the editor closes. Idempotent re-mounts don't double up.
        if (!busyHeldRef.current) {
          licenseFSM.setBusy(true);
          busyHeldRef.current = true;
        }

        const ta = mountFallback(el);
        const pending = !cm6Failed && loadCM6();
        if (!pending) return;
        // Input, teardown or another mount invalidates this upgrade. Never
        // replace a focused input (caret, IME composition or undo history).
        latestMount = ta;
        pending.then((mod) => {
          if (latestMount !== ta || ta.parentNode !== el) return;
          latestMount = null;
          if (ta.ownerDocument.activeElement === ta) return;
          mountCM6(el, mod);
          textareaRef.current = null;
          ta.remove();
        }).catch((err: unknown) => {
          if (latestMount === ta) latestMount = null;
          if (!cm6Failed) console.warn('[kanban-pro] CM6 unavailable, keeping textarea', err);
          cm6Failed = true;
        });
      },
      teardown: () => {
        clearEditor();
        if (busyHeldRef.current) {
          licenseFSM.setBusy(false);
          busyHeldRef.current = false;
        }
      },
      focus: () => {
        if (viewRef.current) {
          try { viewRef.current.focus(); } catch { /* noop */ }
          return;
        }
        textareaRef.current?.focus();
      },
      getValue: () => {
        if (viewRef.current) return viewRef.current.state.doc.toString();
        if (textareaRef.current) return textareaRef.current.value;
        return valueRef.current;
      },
    };
  }, []);

  // Auto-teardown when the consumer unmounts.
  React.useEffect(() => handle.teardown, [handle]);

  return handle;
}
