import { createPortal } from 'react-dom';
import { generateCrack } from '../../game/crack';
import { useExperience } from '../../stores/useExperience';
import { useCasse } from './useCasse';

/**
 * The procedural crack across the viewport (Part 05 §5).
 * One SVG, about ten paths, no bitmap. It sits above the museum but below
 * the dialogs, and never intercepts the pointer.
 */
export function CrackOverlay() {
  const crack = useCasse((s) => s.crack);
  const reducedMotion = useExperience((s) => s.reducedMotion);
  if (!crack) return null;

  const paths = generateCrack(crack.origin, crack.seed, 9);
  const { x, y } = crack.origin;

  return createPortal(
    <div className={reducedMotion ? 'crack-overlay is-reduced' : 'crack-overlay'} aria-hidden="true">
      <svg className="crack-overlay__svg" width="100%" height="100%">
        <defs>
          <filter id="crack-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
        </defs>
        <g className="crack-overlay__glow" filter="url(#crack-glow)">
          {paths.map((d, i) => (
            <path key={`g${i}`} d={d} />
          ))}
        </g>
        <g className="crack-overlay__lines">
          {paths.map((d, i) => (
            <path key={`l${i}`} d={d} style={{ animationDelay: `${reducedMotion ? 0 : i * 18}ms` }} />
          ))}
        </g>
        <circle className="crack-overlay__impact" cx={x} cy={y} r="26" />
      </svg>
    </div>,
    document.body,
  );
}
