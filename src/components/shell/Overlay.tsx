import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog } from './Dialog';

/** Overlay layer target. Overlays render into it through portals. */
export function OverlayRoot() {
  return <div id="overlay-root" />;
}

interface OverlayProps {
  title: string;
  kicker?: string;
  children: ReactNode;
  confirmClose?: string;
}

/**
 * A route-driven room that unfolds over the museum.
 * Closing goes back in history, so the browser back button and Escape agree.
 */
export function Overlay({ title, kicker, children, confirmClose }: OverlayProps) {
  const navigate = useNavigate();
  const close = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate('/musee');
  };
  return (
    <Dialog title={title} kicker={kicker} onClose={close} confirmClose={confirmClose}>
      {children}
    </Dialog>
  );
}
