import { useId, useRef, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type WheelEvent } from 'react';
import { useTimeline } from '../../stores/useTimeline';
import { clampYear, ERAS, getWing, yearValueText, YEAR_MAX, YEAR_MIN, YEAR_PRESENT, type Era } from '../../scenes/eras';
import { ENTRY_COUNT } from '../../data/timeline';
import { cn } from '../../lib/cn';
import { useMediaQuery } from '../../hooks/useMediaQuery';

const YEARS = Array.from({ length: YEAR_MAX - YEAR_MIN + 1 }, (_, i) => YEAR_MIN + i);
const LABELLED = new Set([2006, 2010, 2015, 2020, 2026, 2030, 2035, 2040, 2046]);
const MAJOR = new Set([2006, 2026, 2046]);
const SPAN = YEAR_MAX - YEAR_MIN;

function valueText(year: number): string {
  const n = ENTRY_COUNT[year] ?? 0;
  return `${yearValueText(year)}, ${n === 0 ? 'aucun événement' : n === 1 ? '1 événement' : `${n} événements`}`;
}

/**
 * The museum directory: a slider from 2006 to 2046.
 * Vertical rail on desktop, horizontal scrubber on mobile (same element, CSS decides).
 * Click a year, drag the marker, scroll one year per notch, or use the keyboard.
 */
export function Timeline() {
  const year = useTimeline((s) => s.currentYear);
  const setYear = useTimeline((s) => s.setYear);
  const hintId = useId();
  const horizontal = useMediaQuery('(max-width: 768px)');
  const railRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, raf: 0 });
  const wheel = useRef(0);
  const pos = (year - YEAR_MIN) / SPAN;

  const go = (y: number) => setYear(clampYear(y));

  const yearAt = (clientX: number, clientY: number) => {
    const r = railRef.current!.getBoundingClientRect();
    const t = horizontal ? (clientX - r.left) / r.width : (clientY - r.top) / r.height;
    return YEAR_MIN + Math.round(Math.min(1, Math.max(0, t)) * SPAN);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current.active = true;
    railRef.current?.setPointerCapture(e.pointerId);
    go(yearAt(e.clientX, e.clientY));
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(drag.current.raf);
    drag.current.raf = requestAnimationFrame(() => go(yearAt(clientX, clientY)));
  };
  const endDrag = () => {
    drag.current.active = false;
  };

  // one year per wheel notch, not free scroll (trackpads accumulate small deltas)
  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    wheel.current += e.deltaY || e.deltaX;
    if (Math.abs(wheel.current) < 40) return;
    go(year + Math.sign(wheel.current));
    wheel.current = 0;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowDown: year + 1,
      ArrowRight: year + 1,
      ArrowUp: year - 1,
      ArrowLeft: year - 1,
      PageDown: year + 5,
      PageUp: year - 5,
      Home: YEAR_MIN,
      End: YEAR_MAX,
    };
    if (e.key in keys) {
      e.preventDefault();
      go(keys[e.key]!);
    } else if (e.key === 'Enter') {
      // Enter opens the year: focus moves to the panel title, the plaques follow in DOM order
      e.preventDefault();
      document.getElementById('museum-title')?.focus();
    }
  };

  return (
    <nav className="timeline" aria-label="Frise du musée">
      <p id={hintId} className="visually-hidden">
        Flèches pour changer d’année, Page précédente et suivante pour cinq ans, Entrée pour lire l’année.
      </p>
      <div
        ref={railRef}
        className="timeline__rail"
        role="slider"
        tabIndex={0}
        aria-orientation={horizontal ? 'horizontal' : 'vertical'}
        aria-label="Année du musée"
        aria-valuemin={YEAR_MIN}
        aria-valuemax={YEAR_MAX}
        aria-valuenow={year}
        aria-valuetext={valueText(year)}
        aria-describedby={hintId}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onWheel={onWheel}
        style={{ ['--pos' as string]: pos }}
      >
        {(Object.keys(ERAS) as Era[]).map((era) => (
          <span
            key={era}
            className={cn('timeline__band', `timeline__band--${era}`)}
            style={{ ['--from' as string]: (ERAS[era].from - YEAR_MIN - 0.5) / SPAN, ['--to' as string]: (ERAS[era].to - YEAR_MIN + 0.5) / SPAN }}
            aria-hidden="true"
          />
        ))}
        <span className="timeline__now" aria-hidden="true" />
        {YEARS.map((y) => (
          <span
            key={y}
            aria-hidden="true"
            className={cn(
              'timeline__tick',
              LABELLED.has(y) && 'timeline__tick--label',
              MAJOR.has(y) && 'timeline__tick--major',
              y === YEAR_PRESENT && 'timeline__tick--present',
              getWing(y) === 'horizon' && 'timeline__tick--future',
              y === year && 'is-current',
            )}
            style={{ ['--i' as string]: (y - YEAR_MIN) / SPAN }}
          >
            {ENTRY_COUNT[y] ? <span className="timeline__dot" style={{ ['--n' as string]: Math.min(3, ENTRY_COUNT[y]!) }} /> : null}
            {LABELLED.has(y) && <span className="timeline__year">{y}</span>}
            {y === YEAR_PRESENT && <span className="timeline__badge">20e</span>}
            {y === YEAR_MAX && <span className="timeline__portal" />}
          </span>
        ))}
        <span className="timeline__value" aria-hidden="true">{year}</span>
      </div>
    </nav>
  );
}
