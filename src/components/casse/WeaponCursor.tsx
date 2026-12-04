import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { Weapon } from '../../game/types';
import { WeaponSilhouette } from './WeaponCard';

export interface WeaponCursorHandle {
  move: (clientX: number, clientY: number) => void;
  setFiring: (firing: boolean) => void;
  setVisible: (visible: boolean) => void;
}

interface Props {
  weapon: Weapon;
  lastShotAt: number;
  cooldownMs: number;
}

const RING_RADIUS = 20;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/**
 * The pointer is the tool: a DOM cursor with the weapon silhouette and a ring
 * that refills during the cooldown. It ignores pointer events so hit testing
 * still finds the website component underneath.
 */
export const WeaponCursor = forwardRef<WeaponCursorHandle, Props>(function WeaponCursor(
  { weapon, lastShotAt, cooldownMs },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);

  useImperativeHandle(
    ref,
    () => ({
      move(clientX, clientY) {
        const root = rootRef.current;
        if (!root) return;
        root.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;
        root.dataset.visible = 'true';
      },
      setFiring(firing) {
        rootRef.current?.classList.toggle('is-firing', firing);
      },
      setVisible(visible) {
        if (rootRef.current) rootRef.current.dataset.visible = visible ? 'true' : 'false';
      },
    }),
    [],
  );

  useEffect(() => {
    const ring = ringRef.current;
    const root = rootRef.current;
    if (!ring || !root) return;
    ring.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;

    let frame = 0;
    let stopped = false;

    const tick = () => {
      if (stopped) return;
      const elapsed = Date.now() - lastShotAt;
      const remaining = Math.min(1, Math.max(0, 1 - elapsed / Math.max(1, cooldownMs)));
      ring.style.strokeDashoffset = `${RING_CIRCUMFERENCE * remaining}`;
      root.classList.toggle('is-ready', remaining <= 0);
      if (remaining > 0) frame = requestAnimationFrame(tick);
    };

    tick();
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
    };
  }, [lastShotAt, cooldownMs]);

  return (
    <div
      ref={rootRef}
      className="casse-cursor is-ready"
      data-visible="false"
      aria-hidden="true"
      style={{
        ['--cursor-glow' as string]: weapon.palette.glow,
        ['--cursor-body' as string]: weapon.palette.body,
      }}
    >
      <span className="casse-cursor__inner">
        <svg className="casse-cursor__ring" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r={RING_RADIUS} className="casse-cursor__ring-track" />
          <circle ref={ringRef} cx="24" cy="24" r={RING_RADIUS} className="casse-cursor__ring-fill" />
        </svg>
        <span className="casse-cursor__weapon">
          <WeaponSilhouette id={weapon.id} />
        </span>
        <span className="casse-cursor__dot" />
      </span>
      <span className="casse-cursor__reticle" />
    </div>
  );
});
