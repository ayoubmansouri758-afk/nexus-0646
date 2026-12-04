import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useToast } from '../../stores/useToast';
import { useCasse } from './useCasse';

/**
 * The hammer in the visitor's hand. Once the dock hammer is clicked, this
 * full-screen layer replaces the cursor with a hammer. The next click or tap
 * breaks the glass; Escape puts the hammer away.
 */
export function HammerStrike() {
  const armed = useCasse((s) => s.armed);
  const strike = useCasse((s) => s.strike);
  const disarm = useCasse((s) => s.disarm);
  const push = useToast((s) => s.push);
  const [pos, setPos] = useState({ x: 0, y: 0, visible: false });
  const [striking, setStriking] = useState(false);
  const busy = useRef(false);

  useEffect(() => {
    if (!armed) return;
    setPos({ x: window.innerWidth / 2, y: window.innerHeight / 2, visible: true });
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      setPos({ x: event.clientX, y: event.clientY, visible: true });
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') disarm();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', onKey);
    };
  }, [armed, disarm]);

  useEffect(() => {
    if (!armed) {
      busy.current = false;
      setStriking(false);
    }
  }, [armed]);

  const hit = useCallback(
    (x: number, y: number) => {
      if (busy.current) return;
      busy.current = true;
      setPos({ x, y, visible: true });
      setStriking(true);
      window.setTimeout(() => {
        const result = strike({ x, y });
        if (result === 'crack') {
          push('La vitre cède. Frappez encore pour choisir un outil.');
        }
        busy.current = false;
        setStriking(false);
      }, 150);
    },
    [strike, push],
  );

  if (!armed) return null;

  return createPortal(
    <div
      className={striking ? 'hammer-stage is-striking' : 'hammer-stage'}
      onPointerDown={(event) => {
        event.preventDefault();
        hit(event.clientX, event.clientY);
      }}
      onPointerMove={(event) => {
        if (event.pointerType === 'touch') return;
        setPos({ x: event.clientX, y: event.clientY, visible: true });
      }}
      role="presentation"
    >
      <span className="hammer-stage__veil" aria-hidden="true" />
      <p className="hammer-stage__plaque" role="status">
        <strong>Marteau en main</strong>
        <span>Cliquez ou touchez pour briser la vitre · Échap pour ranger</span>
      </p>
      <span
        className="hammer-cursor"
        aria-hidden="true"
        data-visible={pos.visible}
        style={{ transform: `translate3d(${pos.x - 8}px, ${pos.y - 18}px, 0)` }}
      >
        <svg viewBox="0 0 64 64" className="hammer-cursor__glyph">
          <rect x="24" y="22" width="9" height="40" rx="3" fill="#b5763a" stroke="#5a3414" strokeWidth="1.5" />
          <rect x="8" y="6" width="40" height="16" rx="3" fill="#8a949e" stroke="#2b3640" strokeWidth="1.5" />
          <rect x="3" y="8" width="7" height="12" rx="2" fill="#5b6670" stroke="#2b3640" strokeWidth="1.5" />
          <rect x="12" y="9" width="30" height="3" rx="1.5" fill="#ffffff" opacity=".45" />
        </svg>
        <span className="hammer-cursor__impact" />
      </span>
    </div>,
    document.body,
  );
}
