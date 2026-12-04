import { useId } from 'react';

interface LogoProps {
  /** Digits on each side of the emblem: "06" / "46" for the museum, "4" / "4" for the 404 page. */
  left?: string;
  right?: string;
  className?: string;
  title?: string;
}

/**
 * The circuit emblem: a ring, NEXUS in the centre, and two circuit bridges
 * above and below, as in the museum's mark.
 */
function Emblem({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const k = r / 100;
  const node = (x: number, y: number) => (
    <circle key={`${x}:${y}`} cx={cx + x * k} cy={cy + y * k} r={4.2 * k} className="logo-svg__node" />
  );
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} className="logo-svg__ring" strokeWidth={3.2 * k} />
      <g className="logo-svg__trace" strokeWidth={2 * k} fill="none">
        <path
          d={`M ${cx - 38 * k} ${cy - 28 * k} L ${cx - 38 * k} ${cy - 46 * k} L ${cx - 20 * k} ${cy - 46 * k} L ${cx} ${cy - 64 * k} L ${cx + 20 * k} ${cy - 46 * k} L ${cx + 38 * k} ${cy - 46 * k} L ${cx + 38 * k} ${cy - 28 * k}`}
        />
        <path
          d={`M ${cx - 38 * k} ${cy + 28 * k} L ${cx - 38 * k} ${cy + 46 * k} L ${cx - 20 * k} ${cy + 46 * k} L ${cx} ${cy + 64 * k} L ${cx + 20 * k} ${cy + 46 * k} L ${cx + 38 * k} ${cy + 46 * k} L ${cx + 38 * k} ${cy + 28 * k}`}
        />
      </g>
      {node(-38, -28)}
      {node(-38, -46)}
      {node(0, -64)}
      {node(38, -46)}
      {node(38, -28)}
      {node(-38, 28)}
      {node(-38, 46)}
      {node(0, 64)}
      {node(38, 46)}
      {node(38, 28)}
      <text
        x={cx}
        y={cy + 10 * k}
        textAnchor="middle"
        className="logo-svg__word"
        fontSize={30 * k}
        letterSpacing={2.4 * k}
      >
        NEXUS
      </text>
    </g>
  );
}

/**
 * The NEXUS logo, redrawn from the team's mark: two glitched numerals around
 * the circuit emblem. Monochrome, inherits `currentColor`, so it works on the
 * light and the dark theme. The glitch is drawn, not animated: thin slices of
 * the numerals are shifted, with a small off-grid block and speed lines.
 */
export function LogoMark({ left = '06', right = '46', className, title = 'NEXUS 0646' }: LogoProps) {
  const id = useId().replace(/:/g, '');
  const wide = left.length > 1;
  const digitW = wide ? 150 : 90;
  const W = digitW * 2 + 230;
  const cxL = digitW / 2;
  const cxR = W - digitW / 2;
  const fs = wide ? 118 : 158;
  const base = wide ? 143 : 156;

  const Numeral = ({ text, cx, side }: { text: string; cx: number; side: 1 | -1 }) => (
    <g>
      <clipPath id={`${id}-top-${side}`}>
        <rect x="0" y="0" width={W} height="86" />
      </clipPath>
      <clipPath id={`${id}-mid-${side}`}>
        <rect x="0" y="86" width={W} height="18" />
      </clipPath>
      <clipPath id={`${id}-bot-${side}`}>
        <rect x="0" y="104" width={W} height="96" />
      </clipPath>
      {(['top', 'mid', 'bot'] as const).map((part) => (
        <text
          key={part}
          x={cx + (part === 'mid' ? side * -7 : part === 'top' ? side * 2 : 0)}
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
        <rect x={cx - side * (digitW / 2 + 26) - 30} y={62} width={58} height={3} />
        <rect x={cx - side * (digitW / 2 + 12) - 38} y={91} width={76} height={2} />
        <rect x={cx + side * (digitW / 2 - 4) - 20} y={126} width={44} height={2} />
        <rect x={cx + side * 20} y={68} width={8} height={8} opacity="0.55" />
      </g>
      {/* The off-grid block that gives the mark its "glitched" edge. */}
      <rect
        x={cx - side * (digitW / 2 + 16) - 5}
        y={base - fs * 0.62}
        width={11}
        height={11}
        className="logo-svg__block"
      />
    </g>
  );

  return (
    <svg
      className={['logo-svg', className].filter(Boolean).join(' ')}
      viewBox={`-30 0 ${W + 60} 200`}
      role="img"
      aria-label={title}
    >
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
