/**
 * SubnavPopover — a tiny, anchor-positioned floating panel used by the
 * Filter / Views / Search controls in the board subnav.
 *
 * Scope:
 *   A small reusable popover shell. It hosts the shipped Saved Views picker
 *   (`SavedViewsPicker`) and card Search (`SearchOverlay`) in the board
 *   subnav. Originally introduced to fix *silent* toolbar
 *   buttons; the real picker/search UIs now live inside it.
 *
 * Behavior:
 *   - Renders as a child of the trigger's containing element (no portal —
 *     `position: absolute` against the nearest positioned ancestor, which
 *     is the .kp-subnav row).
 *   - Closes on outside click (capture-phase document listener) and Escape.
 *   - Listener is registered and torn down in a single `useEffect`; no
 *     leaks.
 *
 * Selector discipline: this component reads no store state. Parents
 * subscribe to whatever primitives they need and pass them in.
 */
import * as React from 'react';

export interface SubnavPopoverProps {
  /** Whether the popover is currently open. Controlled by parent. */
  open: boolean;
  /** Called when the user wants to close (Esc, outside click, close btn). */
  onClose: () => void;
  /** Title shown in the popover header. */
  title: string;
  /** Element id used for aria-labelledby on the panel. */
  labelId?: string;
  /** Popover body content. */
  children: React.ReactNode;
  /** Optional className appended to the panel root. */
  className?: string;
  /**
   * Horizontal anchoring: `left` aligns the panel's left edge to its
   * trigger; `right` aligns the panel's right edge. Defaults to `left`.
   */
  anchor?: 'left' | 'right';
  /**
   * Element whose clicks the outside-close handler must IGNORE — typically
   * the trigger button (or the `.kp-popover-anchor` wrapping it). Without
   * this, clicking the trigger while the popover is open fires BOTH the
   * capture-phase outside-`mousedown` (→ onClose) AND the trigger's own
   * toggle `onClick` — they race, and the popover ends up stuck (the
   * "Views popover won't reopen" bug). Excluding the trigger lets its
   * onClick own the toggle cleanly.
   */
  ignoreRef?: React.RefObject<HTMLElement | null>;
}

export const SubnavPopover: React.FC<SubnavPopoverProps> = ({
  open,
  onClose,
  title,
  labelId,
  children,
  className,
  anchor = 'left',
  ignoreRef,
}) => {
  const panelRef = React.useRef<HTMLDivElement>(null);

  // Outside-click + Escape close. Registered only while `open`.
  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      const panel = panelRef.current;
      if (!panel) return;
      const target = e.target as Node | null;
      if (target && panel.contains(target)) return;
      // Clicks on the trigger (or its wrapping anchor) are owned by the
      // trigger's own toggle handler — DON'T close here, or we race the
      // trigger's onClick and the popover gets stuck open/closed.
      if (target && ignoreRef?.current && ignoreRef.current.contains(target)) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    const doc = panelRef.current?.ownerDocument;
    if (!doc) return;
    const win = doc.defaultView;
    doc.addEventListener('mousedown', onPointerDown, true);
    win?.addEventListener('keydown', onKey);
    return () => {
      doc.removeEventListener('mousedown', onPointerDown, true);
      win?.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, ignoreRef]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      className={`kp-popover${anchor === 'right' ? ' is-anchor-right' : ''}${className ? ' ' + className : ''}`}
      role="dialog"
      aria-modal="false"
      aria-labelledby={labelId}
    >
      <div className="kp-popover-head">
        <span className="kp-popover-title" id={labelId}>{title}</span>
        <button
          type="button"
          className="kp-popover-close"
          aria-label="Close"
          onClick={onClose}
        >
          {/* small × glyph */}
          <svg viewBox="0 0 14 14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.4}>
            <path d="M3 3l8 8M11 3l-8 8" />
          </svg>
        </button>
      </div>
      <div className="kp-popover-body">{children}</div>
    </div>
  );
};
