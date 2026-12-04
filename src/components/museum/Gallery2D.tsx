import { useEffect, useRef } from 'react';
import { ERA_CONFIG, getEra, type EraConfig } from '../../scenes/eras';
import { useTimeline } from '../../stores/useTimeline';
import { useExperience } from '../../stores/useExperience';
import { ROOMS } from '../../data/rooms';
import { roomForYear } from '../../data/timeline';
import { ArtifactArt } from './ArtifactArt';

const ARCHES = 7;

/** Small brass silhouettes of the era's props, drawn in the front display cases. */
function PropGlyph({ prop, color }: { prop: EraConfig['props'][number]; color: string }) {
  switch (prop) {
    case 'crt':
      return (
        <g>
          <rect x="-26" y="-22" width="52" height="40" rx="6" fill="#1b1712" stroke={color} />
          <rect x="-19" y="-16" width="38" height="27" rx="5" fill={color} opacity="0.35" />
          <rect x="-12" y="18" width="24" height="6" fill="#1b1712" stroke={color} />
        </g>
      );
    case 'phone':
      return (
        <g>
          <rect x="-12" y="-26" width="24" height="50" rx="5" fill="#141414" stroke={color} />
          <rect x="-8" y="-20" width="16" height="22" fill={color} opacity="0.45" />
          <line x1="-8" y1="8" x2="8" y2="8" stroke={color} opacity="0.6" />
        </g>
      );
    case 'server':
      return (
        <g>
          <rect x="-18" y="-30" width="36" height="58" fill="#10141f" stroke={color} />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <line x1="-13" y1={-22 + i * 11} x2="13" y2={-22 + i * 11} stroke={color} opacity="0.3" />
              <circle cx="10" cy={-26 + i * 11} r="1.6" fill={color} />
            </g>
          ))}
        </g>
      );
    case 'drone':
      return (
        <g stroke={color} fill="none">
          <rect x="-8" y="-4" width="16" height="8" fill="#10141f" />
          <line x1="-8" y1="0" x2="-22" y2="-8" />
          <line x1="8" y1="0" x2="22" y2="-8" />
          <ellipse cx="-22" cy="-10" rx="10" ry="2" />
          <ellipse cx="22" cy="-10" rx="10" ry="2" />
        </g>
      );
    case 'hologram':
      return (
        <g fill="none" stroke={color}>
          <path d="M-20 24 L0 -10 L20 24 Z" opacity="0.4" />
          <circle cx="0" cy="-16" r="12" />
          <ellipse cx="0" cy="-16" rx="12" ry="4" opacity="0.6" />
        </g>
      );
    case 'seed':
      return (
        <g>
          <rect x="-16" y="-24" width="32" height="48" rx="16" fill="#0e1410" stroke={color} />
          <path d="M0 14 C -10 4 -6 -10 0 -16 C 6 -10 10 4 0 14 Z" fill={color} opacity="0.5" />
        </g>
      );
    default:
      return (
        <g fill="none" stroke={color}>
          <circle r="22" />
          <line x1="0" y1="0" x2="0" y2="-15" />
          <line x1="0" y1="0" x2="11" y2="5" />
        </g>
      );
  }
}

/**
 * The 2D gallery: an illustrated corridor in one-point perspective, lit with the era's palette.
 * Same content as the 3D museum (the plaques live in the YearPanel). Gentle pointer parallax,
 * none with reduced motion.
 */
export function Gallery2D() {
  const year = useTimeline((s) => s.currentYear);
  const reduced = useExperience((s) => s.reducedMotion);
  const theme = useExperience((s) => s.theme);
  const era = ERA_CONFIG[getEra(year)];
  const p = theme === 'light' ? era.paletteLight : era.palette;
  const brass = theme === 'light' ? '#9a7437' : '#c9a46a';
  const ink = theme === 'light' ? '#2b3650' : '#ecd6b0';
  const artifacts = ROOMS[roomForYear(year)].artifacts;
  const ref = useRef<HTMLDivElement>(null);
  // the corridor "advances" a little with the year inside the era
  const depth = (year - era.years[0]) / Math.max(1, era.years[1] - era.years[0]);

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const on = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--px', String(e.clientX / window.innerWidth - 0.5));
        el.style.setProperty('--py', String(e.clientY / window.innerHeight - 0.5));
      });
    };
    window.addEventListener('pointermove', on, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', on);
    };
  }, [reduced]);

  return (
    <div ref={ref} className="gallery2d" aria-hidden="true" data-era={era.id} style={{ ['--depth' as string]: depth }}>
      <svg className="gallery2d__svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="g2d-key" cx="50%" cy="38%" r="55%">
            <stop offset="0" stopColor={p.key} stopOpacity="0.32" />
            <stop offset="1" stopColor={p.fog} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="g2d-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.fog} />
            <stop offset="1" stopColor={p.floor} />
          </linearGradient>
          <radialGradient id="g2d-pool" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor={p.key} stopOpacity="0.45" />
            <stop offset="1" stopColor={p.key} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1600" height="900" fill={p.fog} />
        <polygon points="0,900 1600,900 860,470 740,470" fill="url(#g2d-floor)" />
        <polygon points="0,0 0,900 740,470 740,330" fill={p.wall} opacity="0.55" />
        <polygon points="1600,0 1600,900 860,470 860,330" fill={p.wall} opacity="0.55" />
        <rect width="1600" height="900" fill="url(#g2d-key)" />
        {/* floor lines toward the vanishing point */}
        {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
          <line key={i} x1={800 + i * 330} y1="900" x2={800 + i * 8} y2="470" stroke={p.accent} strokeOpacity="0.08" />
        ))}
        <g className="gallery2d__arches">
          {Array.from({ length: ARCHES }, (_, i) => {
            const k = Math.pow(0.68, i);
            const w = 1180 * k;
            const h = 820 * k;
            const x = 800 - w / 2;
            const y = 470 - h * 0.62;
            return (
              <path
                key={i}
                d={`M ${x} ${y + h} L ${x} ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L ${x + w} ${y + h}`}
                fill="none"
                stroke={brass}
                strokeOpacity={0.55 - i * 0.065}
                strokeWidth={Math.max(1, 4 * k)}
              />
            );
          })}
        </g>
        <circle cx="800" cy="400" r="40" fill={p.accent} opacity="0.35" className="gallery2d__portal" />
        {/* two front display cases with the era's props */}
        {[-1, 1].map((side, i) => (
          <g key={side} transform={`translate(${800 + side * 420} 640)`}>
            <ellipse cx="0" cy="120" rx="190" ry="40" fill="url(#g2d-pool)" />
            <rect x="-90" y="10" width="180" height="110" fill={p.wall} stroke={brass} strokeOpacity="0.6" />
            <rect x="-80" y="-120" width="160" height="130" fill={p.key} fillOpacity={theme === 'light' ? 0.5 : 0.06} stroke={brass} strokeOpacity="0.5" />
            <ArtifactArt
              id={artifacts[i % artifacts.length]!.id}
              x={-60}
              y={-112}
              size={120}
              style={{ color: ink, ['--art-accent' as string]: p.accent, ['--art-surface' as string]: p.key }}
            />
            <line x1="-70" y1="-110" x2="-30" y2="-10" stroke="#fff" strokeOpacity={theme === 'light' ? 0.5 : 0.08} strokeWidth="6" />
          </g>
        ))}
        <g transform="translate(800 520) scale(0.9)" opacity="0.8">
          <PropGlyph prop={era.props[2 % era.props.length]!} color={p.accent} />
        </g>
      </svg>
      <div className="gallery2d__dust" />
    </div>
  );
}
