import { useId } from 'react';

interface LogoProps {
  /** Digits on each side of the emblem: "06" / "46" for the museum, "4" / "4" for the 404 page. */
  left?: string;
  right?: string;
  className?: string;
  title?: string;
}

/** The circuit emblem: a ring, NEXUS in the centre, two small circuit traces above and below. */
function Emblem({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const k = r / 100;
  const node = (x: number, y: number) => <circle cx={cx + x * k} cy={cy + y * k} r={5 * k} className="logo-svg__node" />;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} className="logo-svg__ring" strokeWidth={4 * k} />
      <g className="logo-svg__trace" strokeWidth={2.4 * k} fill="none">
        <path d={`M ${cx - 42 * k} ${cy - 42 * k} L ${cx - 32 * k} ${cy - 66 * k} L ${cx} ${cy - 66 * k} L ${cx + 32 * k} ${cy - 66 * k} L ${cx + 42 * k} ${cy - 42 * k}`} />
        <path d={`M ${cx} ${cy - 66 * k} V ${cy - 92 * k}`} />
        <path d={`M ${cx - 42 * k} ${cy + 42 * k} L ${cx - 32 * k} ${cy + 66 * k} L ${cx} ${cy + 66 * k} L ${cx + 32 * k} ${cy + 66 * k} L ${cx + 42 * k} ${cy + 42 * k}`} />
        <path d={`M ${cx} ${cy + 66 * k} V ${cy + 92 * k}`} />
      </g>
      {node(-42, -42)}{node(0, -66)}{node(32, -66)}{node(42, -42)}
      {node(-42, 42)}{node(-20, 66)}{node(0, 66)}{node(42, 42)}{node(0, 92)}
      <text x={cx} y={cy + 12 * k} textAnchor="middle" className="logo-svg__word" fontSize={36 * k} letterSpacing={2 * k}>
        NEXUS
      </text>
    </g>
  );
}

/**
 * The NEXUS logo, redrawn from the team's mark: two glitched numerals around the circuit emblem.
 * Monochrome, inherits `currentColor`, so it works on the light and the dark theme.
 * The glitch is drawn, not animated: horizontal slices of the numerals are shifted and
 * a few speed lines trail them, as in the original.
 */
export function LogoMark({ left = '06', right = '46', className, title = 'NEXUS 0646' }: LogoProps) {
  const id = useId().replace(/:/g, '');
  const wide = left.length > 1;
  const digitW = wide ? 150 : 90;
  const W = digitW * 2 + 230;
  const cxL = digitW / 2;
  const cxR = W - digitW / 2;
  const fs = wide ? 120 : 160;
  const base = wide ? 142 : 156;

  const Numeral = ({ text, cx, side }: { text: string; cx: number; side: 1 | -1 }) => (
    <g>
      <clipPath id={`${id}-top-${side}`}><rect x="0" y="0" width={W} height="86" /></clipPath>
      <clipPath id={`${id}-mid-${side}`}><rect x="0" y="86" width={W} height="18" /></clipPath>
      <clipPath id={`${id}-bot-${side}`}><rect x="0" y="104" width={W} height="96" /></clipPath>
      {(['top', 'mid', 'bot'] as const).map((part) => (
        <text
          key={part}
          x={cx + (part === 'mid' ? side * -9 : part === 'top' ? side * 3 : 0)}
          y={base}
          textAnchor="middle"
          fontSize={fs}
          className="logo-svg__digit"
          clipPath={`url(#${id}-${part}-${side})`}
        >
          {text}
        </text>
      ))}
      <g className="logo-svg__speed">
        <rect x={cx - side * (digitW / 2 + 22) - 26} y={56} width={52} height={3} />
        <rect x={cx - side * (digitW / 2 + 8) - 34} y={94} width={68} height={2} />
        <rect x={cx + side * (digitW / 2 - 6) - 22} y={128} width={44} height={2} />
        <rect x={cx + side * 18} y={70} width={9} height={9} opacity="0.55" />
      </g>
    </g>
  );

  return (
    <svg className={['logo-svg', className].filter(Boolean).join(' ')} viewBox={`-30 0 ${W + 60} 200`} role="img" aria-label={title}>
      <Numeral text={left} cx={cxL} side={1} />
      <Emblem cx={W / 2} cy={100} r={92} />
      <Numeral text={right} cx={cxR} side={-1} />
    </svg>
  );
}

/** The emblem alone, for small sizes (favicon, mobile HUD). */
export function LogoEmblem({ className, title = 'NEXUS' }: { className?: string; title?: string }) {
  return (
    <svg className={['logo-svg', className].filter(Boolean).join(' ')} viewBox="0 0 200 200" role="img" aria-label={title}>
      <Emblem cx={100} cy={100} r={92} />
    </svg>
  );
}
