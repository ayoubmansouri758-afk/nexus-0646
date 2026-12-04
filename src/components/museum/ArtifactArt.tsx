// Original line illustrations for the 24 museum artifacts (rooms.ts).
// One drawing per object, 120×120, two inks: the line (currentColor) and the era accent
// (--art-accent). No product, logo or person is depicted: every object is generic.
import type { CSSProperties, ReactNode } from 'react';

const L = { stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const A = { stroke: 'var(--art-accent)', strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const F = { fill: 'var(--art-accent)', opacity: 0.22 };
const S = { fill: 'var(--art-surface)' };

const DRAWINGS: Record<string, ReactNode> = {
  // ---------- Origines ----------
  'telephone-2006': (
    <g>
      <rect x="40" y="18" width="40" height="38" rx="7" {...S} {...L} />
      <rect x="47" y="25" width="26" height="20" rx="2" {...F} />
      <rect x="47" y="25" width="26" height="20" rx="2" {...A} />
      <path d="M40 56 h40" {...L} />
      <rect x="40" y="58" width="40" height="44" rx="7" {...S} {...L} />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={50 + c * 10} cy={70 + r * 9} r="2.4" {...L} />))}
    </g>
  ),
  'billet-140': (
    <g>
      <path d="M14 44 h92 l-4 32 h-92 z" {...S} {...L} />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${20 + i * 6} 52 v16`} {...A} opacity={i < 9 ? 1 : 0.35} />)}
      <text x="60" y="98" textAnchor="middle" fontSize="12" fill="currentColor" fontFamily="var(--font-sans)" fontWeight="700">140</text>
    </g>
  ),
  moniteur: (
    <g>
      <rect x="18" y="20" width="84" height="66" rx="10" {...S} {...L} />
      <rect x="28" y="29" width="64" height="46" rx="8" {...F} />
      <rect x="28" y="29" width="64" height="46" rx="8" {...A} />
      <path d="M36 42 h22 M36 50 h34 M36 58 h16" {...A} />
      <path d="M44 86 l-6 16 h44 l-6 -16" {...L} />
    </g>
  ),
  'badge-nuit-2007': (
    <g>
      <path d="M48 12 l12 18 l12 -18" {...L} />
      <circle cx="60" cy="68" r="38" {...S} {...L} />
      <circle cx="60" cy="68" r="30" {...A} />
      <path d="M68 50 a18 18 0 1 0 6 28 a14 14 0 0 1 -6 -28 z" {...F} />
      <text x="60" y="76" textAnchor="middle" fontSize="13" fill="currentColor" fontFamily="var(--font-sans)" fontWeight="800">2007</text>
    </g>
  ),
  // ---------- Réseaux ----------
  cable: (
    <g>
      <circle cx="60" cy="60" r="40" {...S} {...L} />
      <circle cx="60" cy="60" r="30" {...L} opacity="0.5" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle key={a} cx={60 + 16 * Math.cos((a * Math.PI) / 180)} cy={60 + 16 * Math.sin((a * Math.PI) / 180)} r="5" {...F} />
      ))}
      <circle cx="60" cy="60" r="5" {...A} />
      <path d="M100 60 h14 M6 60 h14" {...A} />
    </g>
  ),
  'cle-rgpd': (
    <g>
      <circle cx="36" cy="60" r="20" {...S} {...L} />
      <circle cx="36" cy="60" r="8" {...A} />
      <path d="M56 60 h50 M92 60 v14 M102 60 v10" {...L} />
      <path d="M62 52 h24" {...A} opacity="0.6" />
    </g>
  ),
  comete: (
    <g>
      <path d="M100 22 C70 30 40 44 24 62" {...A} opacity="0.5" />
      <path d="M104 34 C76 40 50 52 32 70" {...A} opacity="0.3" />
      <path d="M20 66 a22 18 -20 1 0 40 22 a22 18 -20 1 0 -40 -22 z" {...S} {...L} />
      <path d="M44 62 l6 -10 l6 10 M50 52 v-6 M42 66 l-6 6 M58 66 l6 6" {...A} />
      <rect x="44" y="60" width="12" height="7" {...F} />
    </g>
  ),
  'thermometre-15': (
    <g>
      <rect x="50" y="14" width="20" height="74" rx="10" {...S} {...L} />
      <circle cx="60" cy="94" r="14" {...S} {...L} />
      <circle cx="60" cy="94" r="8" {...F} />
      <path d="M60 86 V44" {...A} strokeWidth="5" />
      <path d="M72 44 h16 M72 32 h16" {...L} />
      <text x="92" y="48" fontSize="9" fill="currentColor" fontFamily="var(--font-sans)">1,5</text>
      <text x="92" y="36" fontSize="9" fill="currentColor" fontFamily="var(--font-sans)">2</text>
    </g>
  ),
  // ---------- Résilience ----------
  'flacon-arnm': (
    <g>
      <rect x="46" y="14" width="28" height="12" rx="2" {...F} />
      <rect x="46" y="14" width="28" height="12" rx="2" {...A} />
      <path d="M50 26 v8 h20 v-8" {...L} />
      <rect x="40" y="34" width="40" height="70" rx="8" {...S} {...L} />
      <rect x="40" y="62" width="40" height="42" rx="8" {...F} />
      <path d="M48 46 c6 -6 18 6 24 0 M48 54 c6 -6 18 6 24 0" {...A} />
    </g>
  ),
  masque: (
    <g>
      <path d="M24 46 c12 -10 60 -10 72 0 v24 c-8 18 -64 18 -72 0 z" {...S} {...L} />
      <path d="M30 56 h60 M30 66 h60" {...A} opacity="0.7" />
      <path d="M24 50 c-12 0 -14 22 2 22 M96 50 c12 0 14 22 -2 22" {...L} />
    </g>
  ),
  'thermometre-2024': (
    <g>
      <rect x="50" y="10" width="20" height="78" rx="10" {...S} {...L} />
      <circle cx="60" cy="94" r="14" {...S} {...L} />
      <circle cx="60" cy="94" r="8" {...F} />
      <path d="M60 86 V20" {...A} strokeWidth="5" />
      <path d="M72 20 h18" {...A} />
      <text x="76" y="34" fontSize="9" fill="currentColor" fontFamily="var(--font-sans)" fontWeight="700">+1,28</text>
    </g>
  ),
  'miroir-webb': (
    <g>
      {[[60, 40], [44, 50], [76, 50], [44, 70], [76, 70], [60, 80], [60, 60]].map(([x, y], i) => (
        <path key={i} d={`M${x - 9} ${y} l4.5 -8 h9 l4.5 8 l-4.5 8 h-9 z`} {...(i === 6 ? F : S)} {...(i === 6 ? A : L)} />
      ))}
      <path d="M60 92 v18 M40 110 h40" {...L} />
    </g>
  ),
  // ---------- 20e anniversaire ----------
  'mur-editions': (
    <g>
      {Array.from({ length: 20 }, (_, i) => (
        <rect key={i} x={16 + (i % 5) * 18} y={20 + Math.floor(i / 5) * 20} width="14" height="14" rx="2" {...(i === 19 ? F : S)} {...(i === 19 ? A : L)} strokeWidth="1.6" />
      ))}
    </g>
  ),
  'medaille-20': (
    <g>
      <path d="M44 10 l16 28 l16 -28" {...A} />
      <circle cx="60" cy="72" r="34" {...S} {...L} />
      <circle cx="60" cy="72" r="26" {...F} />
      <text x="60" y="81" textAnchor="middle" fontSize="26" fill="currentColor" fontFamily="var(--font-display)">20</text>
    </g>
  ),
  'station-meteo': (
    <g>
      <path d="M60 20 v84 M40 104 h40" {...L} />
      <path d="M60 26 l-22 -8 M60 26 l22 -8 M60 26 l0 -14" {...A} />
      <circle cx="38" cy="18" r="5" {...F} /><circle cx="82" cy="18" r="5" {...F} />
      <rect x="44" y="50" width="32" height="26" rx="3" {...S} {...L} />
      <path d="M50 70 l6 -8 l6 4 l8 -10" {...A} />
    </g>
  ),
  tribune: (
    <g>
      <path d="M30 40 h60 l-8 64 h-44 z" {...S} {...L} />
      <path d="M26 40 h68 l-6 -12 h-56 z" {...F} />
      <path d="M26 40 h68 l-6 -12 h-56 z" {...A} />
      <path d="M44 60 h32 M46 72 h28 M48 84 h24" {...L} opacity="0.5" />
    </g>
  ),
  // ---------- Solutions ----------
  'batterie-sodium': (
    <g>
      <rect x="28" y="24" width="64" height="80" rx="8" {...S} {...L} />
      <rect x="48" y="14" width="24" height="10" rx="2" {...L} />
      <rect x="36" y="64" width="48" height="32" rx="4" {...F} />
      <text x="60" y="54" textAnchor="middle" fontSize="20" fill="currentColor" fontFamily="var(--font-display)">Na</text>
      <path d="M54 76 l-4 10 h8 l-4 10" {...A} />
    </g>
  ),
  'indice-reparabilite': (
    <g>
      <rect x="22" y="22" width="76" height="76" rx="10" {...S} {...L} />
      <circle cx="60" cy="60" r="26" {...L} opacity="0.4" />
      <path d="M60 34 a26 26 0 1 1 -24.7 34" {...A} strokeWidth="5" />
      <text x="60" y="67" textAnchor="middle" fontSize="20" fill="currentColor" fontFamily="var(--font-sans)" fontWeight="800">9/10</text>
    </g>
  ),
  'puce-sobre': (
    <g>
      <rect x="34" y="34" width="52" height="52" rx="6" {...S} {...L} />
      <rect x="46" y="46" width="28" height="28" rx="3" {...F} />
      <path d="M52 62 c0 -10 8 -14 16 -14 c0 10 -6 16 -16 14 z M52 72 l8 -10" {...A} />
      {[44, 56, 68, 80].map((x) => <path key={x} d={`M${x - 4} 24 v10 M${x - 4} 86 v10 M24 ${x - 4} h10 M86 ${x - 4} h10`} {...L} />)}
    </g>
  ),
  'maquette-canopee': (
    <g>
      <path d="M14 98 h92" {...L} />
      <rect x="20" y="62" width="18" height="36" {...S} {...L} />
      <rect x="82" y="50" width="20" height="48" {...S} {...L} />
      <circle cx="58" cy="54" r="18" {...F} /><circle cx="58" cy="54" r="18" {...A} />
      <circle cx="40" cy="44" r="12" {...F} /><circle cx="40" cy="44" r="12" {...A} />
      <circle cx="76" cy="40" r="12" {...F} /><circle cx="76" cy="40" r="12" {...A} />
      <path d="M58 72 v26 M40 56 v6" {...L} />
    </g>
  ),
  // ---------- Horizon ----------
  'reacteur-maquette': (
    <g>
      <ellipse cx="60" cy="60" rx="42" ry="24" {...S} {...L} />
      <ellipse cx="60" cy="60" rx="20" ry="9" {...L} />
      <ellipse cx="60" cy="60" rx="32" ry="16" {...A} strokeDasharray="4 5" />
      <circle cx="60" cy="60" r="5" {...F} />
      <path d="M30 84 v18 M90 84 v18 M22 102 h76" {...L} />
    </g>
  ),
  recif: (
    <g>
      <path d="M12 100 h96" {...L} />
      <path d="M30 100 v-26 m0 10 l-10 -10 m10 2 l10 -12" {...A} />
      <path d="M60 100 v-46 m0 14 l-14 -14 m14 4 l12 -18 m-12 36 l14 -8" {...A} />
      <path d="M90 100 v-20 m0 8 l10 -12" {...A} />
      <path d="M44 96 c4 -10 12 -10 16 0 z M72 96 c4 -8 10 -8 14 0 z" {...F} />
      <path d="M20 34 c6 -4 10 4 16 0 M80 26 c6 -4 10 4 16 0" {...L} opacity="0.5" />
    </g>
  ),
  'globe-ozone': (
    <g>
      <circle cx="60" cy="62" r="30" {...S} {...L} />
      <circle cx="60" cy="62" r="42" {...A} strokeDasharray="2 5" />
      <ellipse cx="60" cy="62" rx="30" ry="10" {...L} opacity="0.4" />
      <path d="M60 32 v60" {...L} opacity="0.4" />
      <ellipse cx="60" cy="88" rx="12" ry="4" {...F} />
    </g>
  ),
  'journal-2046': (
    <g>
      <path d="M22 18 h70 l8 8 v78 h-78 z" {...S} {...L} />
      <text x="60" y="38" textAnchor="middle" fontSize="11" fill="currentColor" fontFamily="var(--font-display)">2046</text>
      <path d="M30 44 h60" {...A} />
      <rect x="30" y="52" width="26" height="20" {...F} />
      <path d="M62 54 h28 M62 62 h28 M62 70 h20 M30 80 h60 M30 88 h48" {...L} opacity="0.5" />
    </g>
  ),
  // ---------- objects added with the Part 03 room list ----------
  'smartphone-2007': (
    <g>
      <rect x="38" y="10" width="44" height="100" rx="10" {...S} {...L} />
      <rect x="44" y="22" width="32" height="70" rx="2" {...F} />
      <rect x="44" y="22" width="32" height="70" rx="2" {...A} />
      <circle cx="60" cy="100" r="4.5" {...L} />
      <path d="M54 16 h12" {...L} />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={49 + c * 8} y={30 + r * 9} width="5" height="5" rx="1.2" {...A} strokeWidth="1.2" />))}
    </g>
  ),
  'baie-serveurs': (
    <g>
      <rect x="32" y="10" width="56" height="100" rx="3" {...S} {...L} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x="38" y={18 + i * 15} width="44" height="10" rx="1.5" {...L} strokeWidth="1.6" />
          <circle cx="76" cy={23 + i * 15} r="2" fill="var(--art-accent)" />
          <path d={`M42 ${23 + i * 15} h16`} {...A} strokeWidth="1.4" opacity="0.6" />
        </g>
      ))}
    </g>
  ),
  'modele-crispr': (
    <g>
      <path d="M40 10 C80 30 80 50 40 70 C0 90 40 110 40 110" {...L} />
      <path d="M80 10 C40 30 40 50 80 70 C120 90 80 110 80 110" {...A} />
      {[22, 34, 58, 82, 96].map((y) => <path key={y} d={`M${y < 50 ? 50 : 48} ${y} h20`} {...L} opacity="0.45" />)}
      <path d="M92 40 l-18 12 M92 64 l-18 -12" {...L} />
      <circle cx="96" cy="38" r="6" {...S} {...L} /><circle cx="96" cy="66" r="6" {...S} {...L} />
    </g>
  ),
  'miroir-ligo': (
    <g>
      <path d="M30 10 v26 M90 10 v26 M30 10 h60" {...L} />
      <path d="M38 10 L52 40 M82 10 L68 40" {...L} opacity="0.6" />
      <circle cx="60" cy="72" r="32" {...S} {...L} />
      <circle cx="60" cy="72" r="24" {...F} />
      <path d="M36 72 c8 -8 16 8 24 0 s16 8 24 0" {...A} />
    </g>
  ),
  'plateau-go': (
    <g>
      <rect x="16" y="16" width="88" height="88" rx="3" {...S} {...L} />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${24 + i * 12} 24 v72 M24 ${24 + i * 12} h72`} {...L} strokeWidth="1" opacity="0.5" />)}
      {[[36, 36], [60, 48], [48, 72], [84, 60]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="currentColor" />)}
      {[[48, 36], [72, 48], [60, 72], [36, 60]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" {...S} {...A} />)}
    </g>
  ),
  'fenetre-visio': (
    <g>
      <rect x="12" y="20" width="96" height="72" rx="6" {...S} {...L} />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
        <g key={`${r}${c}`}>
          <rect x={18 + c * 30} y={26 + r * 20} width="26" height="16" rx="2" {...(r === 1 && c === 1 ? F : {})} {...(r === 1 && c === 1 ? A : L)} strokeWidth="1.4" />
          <circle cx={31 + c * 30} cy={32 + r * 20} r="3" {...L} strokeWidth="1.2" opacity="0.5" />
        </g>
      )))}
      <path d="M44 100 h32" {...L} />
    </g>
  ),
  'affiche-2026': (
    <g>
      <rect x="26" y="10" width="68" height="100" rx="2" {...S} {...L} />
      <circle cx="60" cy="48" r="22" {...A} />
      <path d="M60 48 l-14 -4 M60 48 l4 -18" {...L} />
      <path d="M34 82 h52" {...A} />
      <text x="60" y="98" textAnchor="middle" fontSize="11" fill="currentColor" fontFamily="var(--font-sans)" fontWeight="800">20e · 2026</text>
    </g>
  ),
  grainotheque: (
    <g>
      <rect x="16" y="20" width="88" height="84" rx="3" {...S} {...L} />
      {[0, 1, 2].map((r) => [0, 1].map((c) => (
        <g key={`${r}${c}`}>
          <rect x={22 + c * 42} y={28 + r * 25} width="34" height="19" rx="2" {...L} strokeWidth="1.6" />
          <path d={`M${33 + c * 42} ${38 + r * 25} h12`} {...A} />
        </g>
      )))}
      <path d="M60 10 c-6 4 -6 10 0 10 c6 0 6 -6 0 -10 z" {...F} />
    </g>
  ),
  'telephone-reparable': (
    <g>
      <rect x="34" y="10" width="52" height="100" rx="8" {...S} {...L} />
      <path d="M34 44 h52 M34 76 h52" {...L} strokeDasharray="4 3" />
      {[[40, 16], [80, 16], [40, 104], [80, 104], [40, 60], [80, 60]].map(([x, y]) => (
        <g key={`${x}${y}`}><circle cx={x} cy={y} r="3" {...A} /><path d={`M${x - 2} ${y} h4`} {...A} strokeWidth="1" /></g>
      ))}
      <rect x="48" y="52" width="24" height="16" rx="2" {...F} />
    </g>
  ),
  'colonne-carbone': (
    <g>
      <rect x="44" y="14" width="32" height="88" rx="14" {...S} {...L} />
      <rect x="48" y="56" width="24" height="42" rx="10" {...F} />
      {[[54, 30], [64, 40], [58, 50], [66, 26]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3" {...A} />)}
      <path d="M36 102 h48 M76 40 h14 v34 h-14" {...L} />
      <text x="96" y="62" fontSize="9" fill="currentColor" fontFamily="var(--font-sans)">CO₂</text>
    </g>
  ),
  'conservateur-holo': (
    <g>
      <ellipse cx="60" cy="104" rx="30" ry="6" {...S} {...L} />
      <path d="M36 102 L52 46 h16 L84 102" {...A} opacity="0.5" />
      <circle cx="60" cy="38" r="16" {...F} />
      <circle cx="60" cy="38" r="16" {...A} />
      <circle cx="60" cy="38" r="5" {...L} />
      <path d="M48 64 h24 M46 76 h28 M44 88 h32" {...A} strokeDasharray="2 4" />
    </g>
  ),
  'serre-lunaire': (
    <g>
      <path d="M10 102 c20 -8 80 -8 100 0" {...L} />
      <path d="M26 98 a34 34 0 0 1 68 0" {...S} {...L} />
      <path d="M26 98 a34 34 0 0 1 68 0" {...F} />
      <path d="M60 64 v34 M42 72 c6 10 6 18 0 26 M78 72 c-6 10 -6 18 0 26" {...L} opacity="0.4" />
      <path d="M60 96 c0 -12 -10 -16 -16 -14 c0 8 8 14 16 14 z M60 90 c0 -10 8 -14 14 -12 c0 8 -6 12 -14 12 z" {...A} />
      <path d="M96 22 a10 10 0 1 0 8 14 a8 8 0 0 1 -8 -14 z" {...L} />
    </g>
  ),
  'badge-nuit-2046': (
    <g>
      <path d="M48 12 l12 18 l12 -18" {...A} />
      <circle cx="60" cy="68" r="38" {...S} {...A} strokeDasharray="5 4" />
      <circle cx="60" cy="68" r="30" {...L} />
      <text x="60" y="66" textAnchor="middle" fontSize="13" fill="currentColor" fontFamily="var(--font-sans)" fontWeight="800">2046</text>
      <text x="60" y="81" textAnchor="middle" fontSize="9" fill="currentColor" fontFamily="var(--font-sans)">40e</text>
    </g>
  ),
};

/** A museum object drawn in line: currentColor for the line, --art-accent for the glow. */
interface ArtProps {
  id: string;
  className?: string;
  style?: CSSProperties;
  /** Position and size when nested inside another SVG (the 2D gallery's display cases). */
  x?: number;
  y?: number;
  size?: number;
}

export function ArtifactArt({ id, className, style, x, y, size }: ArtProps) {
  const drawing = DRAWINGS[id];
  return (
    <svg
      className={['artifact-art', className].filter(Boolean).join(' ')}
      style={style}
      x={x}
      y={y}
      width={size}
      height={size}
      viewBox="0 0 120 120" fill="none" aria-hidden="true" focusable="false">
      {drawing ?? <circle cx="60" cy="60" r="30" {...L} />}
    </svg>
  );
}

export const ARTIFACT_ART_IDS = Object.keys(DRAWINGS);
