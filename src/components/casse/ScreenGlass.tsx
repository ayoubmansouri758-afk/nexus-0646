import { generateCrack } from '../../game/crack';
import type { BackgroundImpact } from '../../game/demolition';

interface Props {
  /** 0..1: how much of the screen glass behind the page has been hit. */
  damage: number;
  broken: boolean;
  hits: BackgroundImpact[];
}

/**
 * The screen under the fake website: a phone/tablet cross-section with its
 * glass, ribbon, board and battery. It sits behind the page; as the glass is
 * hit, the page fades and the destroyed components become windows onto it.
 */
export function ScreenGlass({ damage, broken, hits }: Props) {
  const paths = hits
    .slice(-16)
    .flatMap((hit, index) =>
      generateCrack({ x: hit.x, y: hit.y }, (hit.at + index * 0x9e3779b9) >>> 0, 5),
    );

  return (
    <>
      <div
        className={broken ? 'casse-screen is-broken' : 'casse-screen'}
        style={{ ['--bg-damage' as string]: damage }}
        aria-hidden="true"
      >
        <svg
          className="casse-screen__hardware"
          viewBox="0 0 800 600"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern id="casse-pcb-grid" width="26" height="26" patternUnits="userSpaceOnUse">
              <path d="M26 0H0V26" fill="none" stroke="rgba(95,227,214,0.07)" strokeWidth="1" />
            </pattern>
            <linearGradient id="casse-board" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#07161a" />
              <stop offset="0.55" stopColor="#0a2024" />
              <stop offset="1" stopColor="#051015" />
            </linearGradient>
            <radialGradient id="casse-hardware-glow" cx="0.5" cy="0.45" r="0.7">
              <stop offset="0" stopColor="rgba(95,227,214,0.22)" />
              <stop offset="1" stopColor="rgba(95,227,214,0)" />
            </radialGradient>
          </defs>
          <rect width="800" height="600" fill="url(#casse-board)" />
          <rect width="800" height="600" fill="url(#casse-pcb-grid)" />
          <rect width="800" height="600" fill="url(#casse-hardware-glow)" />

          <g className="casse-screen__traces" fill="none" strokeLinecap="round">
            <path d="M30 120 H210 V260 H360" />
            <path d="M30 150 H180 V300 H340" />
            <path d="M770 110 H610 V230 H470" />
            <path d="M770 145 H570 V280 H460" />
            <path d="M120 520 V420 H300 V370" />
            <path d="M700 530 V440 H540 V390" />
            <path d="M420 500 V430 H390 V380" />
            <path d="M60 330 H150 V360" />
            <path d="M740 320 H650 V350" />
          </g>

          <g className="casse-screen__pads" fill="#d9b35f" opacity="0.75">
            <circle cx="30" cy="120" r="4" />
            <circle cx="770" cy="110" r="4" />
            <circle cx="120" cy="520" r="4" />
            <circle cx="700" cy="530" r="4" />
            <circle cx="60" cy="330" r="3" />
            <circle cx="740" cy="320" r="3" />
          </g>

          <g className="casse-screen__chips">
            <rect x="330" y="240" width="140" height="120" rx="6" fill="#101a1d" stroke="#3b5c5a" />
            <rect x="348" y="258" width="104" height="84" rx="3" fill="#1c2a2c" stroke="#5fe3d6" strokeOpacity="0.45" />
            <text x="400" y="306" textAnchor="middle" className="casse-screen__chip-label">
              NEXUS
            </text>
            <text x="400" y="322" textAnchor="middle" className="casse-screen__chip-label casse-screen__chip-label--small">
              SoC 2046
            </text>
            <g className="casse-screen__pins">
              {Array.from({ length: 9 }, (_, i) => (
                <rect key={`l${i}`} x="316" y={252 + i * 12} width="12" height="4" rx="1" />
              ))}
              {Array.from({ length: 9 }, (_, i) => (
                <rect key={`r${i}`} x="472" y={252 + i * 12} width="12" height="4" rx="1" />
              ))}
            </g>
          </g>

          <g className="casse-screen__battery">
            <rect x="560" y="380" width="150" height="90" rx="8" fill="#101a1d" stroke="#3b5c5a" />
            <rect x="576" y="396" width="118" height="58" rx="4" fill="#142a24" stroke="#6fbf8a" strokeOpacity="0.4" />
            <text x="635" y="430" textAnchor="middle" className="casse-screen__chip-label casse-screen__chip-label--small">
              Li-ion 3.7 V
            </text>
          </g>

          <g className="casse-screen__ribbon">
            <path d="M120 70 H240 V160 H300" fill="none" stroke="#d9b35f" strokeOpacity="0.6" strokeWidth="10" />
            <path d="M122 70 H238 V158 H298" fill="none" stroke="#201408" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="3 4" />
          </g>

          <g className="casse-screen__label">
            <text x="30" y="580">DALLE · VERRE · INDIUM · CUIVRE · COBALT</text>
            <text x="770" y="580" textAnchor="end">NEXUS 0646 — VUE DE DESSOUS</text>
          </g>
        </svg>
        <span className="casse-screen__bezel">Écran fissuré · le matériel apparaît</span>
      </div>

      <svg className={broken ? 'casse-screen__cracks is-broken' : 'casse-screen__cracks'} aria-hidden="true">
        <g className="casse-screen__crack-lines">
          {paths.map((d, index) => (
            <path key={index} d={d} style={{ animationDelay: `${(index % 8) * 16}ms` }} />
          ))}
        </g>
        <g className="casse-screen__crack-glow">
          {paths.map((d, index) => (
            <path key={index} d={d} />
          ))}
        </g>
      </svg>
    </>
  );
}
