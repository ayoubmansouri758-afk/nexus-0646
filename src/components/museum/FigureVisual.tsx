import type { Figure } from '../../data/timeline';
import { frDecimal } from '../../lib/typo';

const W = 260;

/** Temperature gauge 0 → 2,5 °C, with the 1,5 and 2 °C marks. */
function Gauge({ value, low, high, best, baseline }: { value?: number; low?: number; high?: number; best?: number; baseline: string }) {
  const x = (v: number) => 8 + (v / 2.5) * (W - 16);
  const projection = low !== undefined && high !== undefined;
  return (
    <>
      <svg viewBox={`0 0 ${W} 44`} className="figure__svg" aria-hidden="true">
        <defs>
          <pattern id="figure-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="var(--cyan-400)" strokeWidth="2" />
          </pattern>
        </defs>
        <rect x="8" y="14" width={W - 16} height="10" rx="5" className="figure__track" />
        {value !== undefined && <rect x="8" y="14" width={x(value) - 8} height="10" rx="5" className="figure__fill" />}
        {projection && <rect x={x(low!)} y="12" width={x(high!) - x(low!)} height="14" rx="3" fill="url(#figure-hatch)" stroke="var(--cyan-400)" />}
        {best !== undefined && <line x1={x(best)} x2={x(best)} y1="8" y2="30" className="figure__mark" />}
        {[0, 1, 1.5, 2, 2.5].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1="27" y2="31" className="figure__tick" />
            <text x={x(t)} y="42" textAnchor="middle" className="figure__label">{t === 0 ? '0' : frDecimal(t, t % 1 ? 1 : 0)}</text>
          </g>
        ))}
      </svg>
      <p className="figure__caption">
        <strong>
          {projection ? `+${frDecimal(low!, 1)} à +${frDecimal(high!, 1)} °C` : `+${frDecimal(value!)} °C`}
        </strong>{' '}
        par rapport à {baseline}
        {projection ? ', projection' : ', mesure'}
      </p>
    </>
  );
}

/** One square per year of the record; the ranked year is filled. */
function Rank({ rank, of, label }: { rank: number; of: number; label: string }) {
  const cols = 24;
  return (
    <>
      <svg viewBox={`0 0 ${W} ${Math.ceil(of / cols) * 11 + 2}`} className="figure__svg" aria-hidden="true">
        {Array.from({ length: of }, (_, i) => (
          <rect
            key={i}
            x={1 + (i % cols) * 10.8}
            y={1 + Math.floor(i / cols) * 11}
            width="8"
            height="8"
            rx="1.5"
            className={i === rank - 1 ? 'figure__fill' : i < rank - 1 ? 'figure__dim' : 'figure__track'}
          />
        ))}
      </svg>
      <p className="figure__caption"><strong>{rank}e</strong> {label}</p>
    </>
  );
}

function Ratio({ factor, from, to }: { factor: number; from: string; to: string }) {
  const unit = (W - 80) / factor;
  return (
    <>
      <svg viewBox={`0 0 ${W} 40`} className="figure__svg" aria-hidden="true">
        <text x="0" y="13" className="figure__label">{from}</text>
        <rect x="44" y="4" width={unit} height="10" rx="2" className="figure__dim" />
        <text x="0" y="33" className="figure__label">{to}</text>
        <rect x="44" y="24" width={unit * factor} height="10" rx="2" className="figure__fill" />
      </svg>
      <p className="figure__caption"><strong>×{factor}</strong> : le rythme de hausse du niveau des mers</p>
    </>
  );
}

function Target({ percent, reference, year }: { percent: number; reference: string; year: number }) {
  const full = W - 50;
  return (
    <>
      <svg viewBox={`0 0 ${W} 40`} className="figure__svg" aria-hidden="true">
        <text x="0" y="13" className="figure__label">{reference}</text>
        <rect x="40" y="4" width={full} height="10" rx="2" className="figure__dim" />
        <text x="0" y="33" className="figure__label">{year}</text>
        <rect x="40" y="24" width={full * (1 - percent / 100)} height="10" rx="2" className="figure__fill" />
        <rect x={40 + full * (1 - percent / 100)} y="24" width={full * (percent / 100)} height="10" rx="2" className="figure__ghost" />
      </svg>
      <p className="figure__caption"><strong>−{percent} %</strong> d’émissions nettes, objectif par rapport à {reference}</p>
    </>
  );
}

function Recovery({ year, region }: { year: number; region: string }) {
  const x = (y: number) => 8 + ((y - 2026) / (2070 - 2026)) * (W - 16);
  return (
    <>
      <svg viewBox={`0 0 ${W} 42`} className="figure__svg" aria-hidden="true">
        <line x1="8" x2={W - 8} y1="16" y2="16" className="figure__line" />
        {[2026, 2040, 2045, 2066].map((y) => (
          <g key={y}>
            <circle cx={x(y)} cy="16" r={y === year ? 7 : 3.5} className={y === year ? 'figure__fill' : y === 2026 ? 'figure__mark-dot' : 'figure__dim'} />
            <text x={x(y)} y="38" textAnchor="middle" className="figure__label">{y}</text>
          </g>
        ))}
      </svg>
      <p className="figure__caption"><strong>{region}</strong> : retour de l’ozone aux valeurs de 1980, projection</p>
    </>
  );
}

/** A small instrument that draws the figure of a plaque. The numbers are also in the caption text. */
export function FigureVisual({ figure }: { figure: Figure }) {
  return (
    <figure className={`figure figure--${figure.type}`}>
      {figure.type === 'temperature' && <Gauge value={figure.value} baseline={figure.baseline} />}
      {figure.type === 'temperature-range' && <Gauge low={figure.low} high={figure.high} best={figure.best} baseline={figure.baseline} />}
      {figure.type === 'rank' && <Rank {...figure} />}
      {figure.type === 'ratio' && <Ratio {...figure} />}
      {figure.type === 'target' && <Target {...figure} />}
      {figure.type === 'recovery' && <Recovery {...figure} />}
    </figure>
  );
}
