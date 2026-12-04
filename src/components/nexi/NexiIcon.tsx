// Part 06 §3.2 — original Nexi cartouche, drawn in the repo.
// Five era variants share one 64×64 geometry: a brass/glass plaque, one lens,
// a paper label. The era changes the construction, not the character.

import { useId } from 'react';
import type { Era } from '../../scenes/eras';
import { cn } from '../../lib/cn';

interface NexiIconProps {
  era: Era;
  size?: number;
  className?: string;
  /** When set, the SVG is exposed as a labelled image; otherwise it is decorative. */
  title?: string;
}

export function NexiIcon({ era, size = 56, className, title }: NexiIconProps) {
  const id = useId().replace(/:/g, '');
  const lensId = `nexi-lens-${id}`;

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={cn('nexi-icon', `nexi-icon--${era}`, className)}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      shapeRendering={era === 'origines' ? 'crispEdges' : 'geometricPrecision'}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <radialGradient id={lensId} cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="var(--nexi-lens, #bff7f1)" />
          <stop offset="62%" stopColor="var(--nexi-glow, #2bb8ad)" />
          <stop offset="100%" stopColor="var(--nexi-surface, #0d1424)" />
        </radialGradient>
      </defs>

      {/* a quiet glow behind the object */}
      <ellipse className="nexi-icon__halo" cx="32" cy="34" rx="24" ry="26" />

      {era === 'origines' ? (
        <g className="nexi-icon__body">
          {/* blocky brass cartouche */}
          <rect className="nexi-icon__frame" x="15" y="6" width="34" height="52" rx="1" />
          <rect className="nexi-icon__bezel" x="18" y="9" width="28" height="46" rx="0" />
          <rect className="nexi-icon__screen" x="21" y="12" width="22" height="22" />
          <circle className="nexi-icon__lens" cx="32" cy="23" r="7" fill={`url(#${lensId})`} />
          <rect className="nexi-icon__scan" x="21" y="16" width="22" height="1" />
          <rect className="nexi-icon__scan" x="21" y="21" width="22" height="1" />
          <rect className="nexi-icon__scan" x="21" y="26" width="22" height="1" />
          <rect className="nexi-icon__label" x="22" y="40" width="20" height="3" />
          <rect className="nexi-icon__label" x="22" y="46" width="12" height="2" />
          <rect className="nexi-icon__led" x="47" y="43" width="3" height="3" />
        </g>
      ) : null}

      {era === 'reseaux' ? (
        <g className="nexi-icon__body">
          <rect className="nexi-icon__frame" x="14" y="5" width="36" height="54" rx="12" />
          <rect className="nexi-icon__bezel" x="17" y="8" width="30" height="48" rx="9" />
          <circle className="nexi-icon__lens" cx="32" cy="27" r="10" fill={`url(#${lensId})`} />
          <circle className="nexi-icon__ring" cx="32" cy="27" r="14" />
          <circle className="nexi-icon__node" cx="18" cy="18" r="1.6" />
          <circle className="nexi-icon__node" cx="46" cy="18" r="1.6" />
          <circle className="nexi-icon__node" cx="18" cy="38" r="1.6" />
          <circle className="nexi-icon__node" cx="46" cy="38" r="1.6" />
          <path className="nexi-icon__link" d="M19 19 L27 24 M45 19 L37 24 M19 37 L27 31 M45 37 L37 31" />
          <rect className="nexi-icon__label" x="23" y="45" width="18" height="3" rx="1.5" />
          <circle className="nexi-icon__led" cx="46" cy="12" r="2" />
        </g>
      ) : null}

      {era === 'resilience' ? (
        <g className="nexi-icon__body">
          <rect className="nexi-icon__frame" x="13" y="4" width="38" height="56" rx="14" />
          <rect className="nexi-icon__bezel" x="16" y="7" width="32" height="50" rx="11" />
          <circle className="nexi-icon__ring" cx="32" cy="27" r="13" />
          <circle className="nexi-icon__lens" cx="32" cy="27" r="9" fill={`url(#${lensId})`} />
          <path className="nexi-icon__bubble" d="M23 43 h12 a3 3 0 0 1 3 3 v2 a3 3 0 0 1 -3 3 h-8 l-4 3 v-8 a3 3 0 0 1 0 -3 z" />
          <circle className="nexi-icon__dot" cx="27" cy="47" r="1" />
          <circle className="nexi-icon__dot" cx="31" cy="47" r="1" />
          <circle className="nexi-icon__dot" cx="35" cy="47" r="1" />
        </g>
      ) : null}

      {era === 'solutions' ? (
        <g className="nexi-icon__body">
          <rect className="nexi-icon__frame" x="14" y="5" width="36" height="54" rx="8" />
          <rect className="nexi-icon__bezel" x="17" y="8" width="30" height="48" rx="6" />
          <circle className="nexi-icon__lens" cx="32" cy="27" r="11" fill={`url(#${lensId})`} />
          <path className="nexi-icon__leaf" d="M32 35 C24 30 25 20 35 17 C41 20 40 30 32 35 Z" />
          <path className="nexi-icon__leaf-vein" d="M32 34 L32 21 M32 26 L27 22 M32 29 L37 24" />
          <rect className="nexi-icon__label" x="22" y="45" width="20" height="3" rx="1.5" />
          <circle className="nexi-icon__led" cx="45" cy="12" r="2" />
        </g>
      ) : null}

      {era === 'horizon' ? (
        <g className="nexi-icon__body">
          <circle className="nexi-icon__orbit" cx="32" cy="32" r="26" />
          <circle className="nexi-icon__orbit nexi-icon__orbit--inner" cx="32" cy="32" r="19" />
          <circle className="nexi-icon__lens" cx="32" cy="32" r="10" fill={`url(#${lensId})`} />
          <circle className="nexi-icon__ring" cx="32" cy="32" r="13" />
          <circle className="nexi-icon__particle" cx="50" cy="18" r="1.2" />
          <circle className="nexi-icon__particle" cx="14" cy="42" r="1" />
          <circle className="nexi-icon__particle" cx="46" cy="48" r="1.4" />
          <path className="nexi-icon__label-line" d="M24 49 H40" />
        </g>
      ) : null}
    </svg>
  );
}
