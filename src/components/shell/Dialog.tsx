import { useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { cn } from '../../lib/cn';
import { IconClose } from './Icons';

interface DialogProps {
  title: string;
  /** small brass label above the title */
  kicker?: string;
  onClose: () => void;
  children: ReactNode;
  /** 'room' unfolds like a museum room, 'sheet' slides from the side */
  variant?: 'room' | 'sheet';
  /** asked before closing from the backdrop (e.g. an unsaved game) */
  confirmClose?: string;
  /** extra class on the dialog wrapper (e.g. a wide game panel) */
  className?: string;
}

/** Modal dialog in the overlay layer: focus trap, Escape, focus return, labelled. */
export function Dialog({ title, kicker, onClose, children, variant = 'room', confirmClose, className }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(ref, true, onClose);
  const target = document.getElementById('overlay-root') ?? document.body;

  const onBackdrop = () => {
    if (confirmClose && !window.confirm(confirmClose)) return;
    onClose();
  };

  return createPortal(
    <div className={cn('dialog', `dialog--${variant}`, className)}>
      <div className="dialog__backdrop" onClick={onBackdrop} aria-hidden="true" />
      <div ref={ref} className="dialog__panel glass-brass" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <header className="dialog__head">
          <div>
            {kicker && <p className="label">{kicker}</p>}
            <h2 id={titleId} className="dialog__title">
              {title}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fermer">
            <IconClose />
          </button>
        </header>
        <hr className="brass-rule" />
        <div className="dialog__body">{children}</div>
      </div>
    </div>,
    target,
  );
}
