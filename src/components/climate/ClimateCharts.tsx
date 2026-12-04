// SVG charts of the climate instrument. No chart library: three small charts, drawn by hand.
// Observed data: solid cyan line with brass dots. Projections: hatched bands, dashed lines, distinct
// markers per scenario, always to the right of the brass "AUJOURD'HUI" rule (2026).
import { useId } from 'react';
import {
  OZONE_MAX,
  OZONE_MEAN,
  OZONE_MIN,
  OZONE_RECOVERY,
  PROJECTION_PERIOD,
  SCENARIOS,
  SEA_LEVEL,
  TEMPERATURE,
  type Scenario,
} from '../../data/climate';
import { frDecimal } from '../../lib/typo';

const W = 640;
const H = 260;
const PAD = { l: 44, r: 44, t: 18, b: 34 };
const X0 = 2006;
const X1 = 2046;
const x = (year: number) => PAD.l + ((year - X0) / (X1 - X0)) * (W - PAD.l - PAD.r);

function Today({ label = 'AUJOURD’HUI' }: { label?: string }) {
  return (
    <g className="chart__today">
      <line x1={x(2026)} x2={x(2026)} y1={PAD.t - 6} y2={H - PAD.b} />
      <text x={x(2026) + 6} y={PAD.t + 4}>{label}</text>
    </g>
  );
}

function XAxis() {
  return (
    <g className="chart__axis">
      <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} />
      {[2006, 2016, 2026, 2036, 2046].map((y) => (
        <g key={y}>
          <line x1={x(y)} x2={x(y)} y1={H - PAD.b} y2={H - PAD.b + 5} />
          <text x={x(y)} y={H - PAD.b + 18} textAnchor="middle">{y}</text>
        </g>
      ))}
    </g>
  );
}

function Cursor({ year }: { year: number }) {
  return <line className="chart__cursor" x1={x(year)} x2={x(year)} y1={PAD.t} y2={H - PAD.b} />;
}

function Marker({ kind, cx, cy }: { kind: 'circle' | 'square' | 'triangle'; cx: number; cy: number }) {
  if (kind === 'circle') return <circle cx={cx} cy={cy} r="4.5" />;
  if (kind === 'square') return <rect x={cx - 4} y={cy - 4} width="8" height="8" />;
  return <path d={`M ${cx} ${cy - 5} L ${cx + 5} ${cy + 4} L ${cx - 5} ${cy + 4} Z`} />;
}

/** Two aligned axes: left 1951–1980 (observed), right 1850–1900 (AR6 projections). Never one axis. */
export function TemperatureChart({ year, scenario }: { year: number; scenario: Scenario }) {
  const id = useId().replace(/:/g, '');
  const yObs = (v: number) => H - PAD.b - (v / 1.5) * (H - PAD.t - PAD.b);
  const yProj = (v: number) => H - PAD.b - ((v - 1) / 2) * (H - PAD.t - PAD.b);
  const pts = TEMPERATURE.points;
  const path = pts.map((p, i) => `${i ? 'L' : 'M'} ${x(p.year)} ${yObs(p.value)}`).join(' ');
  const pFrom = x(PROJECTION_PERIOD.from);
  const pTo = x(2046);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-labelledby={`${id}-t`}>
      <title id={`${id}-t`}>
        Température mondiale. Mesures NASA de 2006 à 2025, de +0,64 à +1,28 °C par rapport à 1951–1980. Projections du GIEC
        pour 2041–2060, par rapport à 1850–1900 : de +1,7 à +2,4 °C selon le scénario.
      </title>
      <defs>
        <pattern id={`${id}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" className="chart__hatch" />
        </pattern>
      </defs>
      {/* left axis: observed */}
      <g className="chart__axis">
        {[0, 0.5, 1, 1.5].map((v) => (
          <g key={v}>
            <line x1={PAD.l - 4} x2={x(2026)} y1={yObs(v)} y2={yObs(v)} className="chart__grid" />
            <text x={PAD.l - 8} y={yObs(v) + 4} textAnchor="end">{frDecimal(v, 1)}</text>
          </g>
        ))}
        <text x={0} y={PAD.t - 8} className="chart__unit">°C, écart à 1951–1980</text>
      </g>
      {/* right axis: projections */}
      <g className="chart__axis chart__axis--proj">
        {[1, 1.5, 2, 2.5, 3].map((v) => (
          <g key={v}>
            <line x1={x(2026)} x2={W - PAD.r + 4} y1={yProj(v)} y2={yProj(v)} className="chart__grid" />
            <text x={W - PAD.r + 8} y={yProj(v) + 4}>{frDecimal(v, 1)}</text>
          </g>
        ))}
        <text x={W} y={PAD.t - 8} className="chart__unit" textAnchor="end">°C, écart à 1850–1900</text>
      </g>
      <XAxis />
      <text x={(x(2026) + pFrom) / 2} y={yProj(2.85)} textAnchor="middle" className="chart__note">Projection GIEC</text>
      <text x={(x(2026) + pFrom) / 2} y={yProj(2.85) + 14} textAnchor="middle" className="chart__note">pour 2041–2060</text>
      {/* scenario bands */}
      {SCENARIOS.map((s) => {
        const active = s.id === scenario;
        return (
          <g key={s.id} className={active ? 'chart__scenario is-active' : 'chart__scenario'}>
            {active && <rect x={pFrom} width={pTo - pFrom} y={yProj(s.high)} height={yProj(s.low) - yProj(s.high)} fill={`url(#${id}-hatch)`} className="chart__band" />}
            <line x1={pFrom} x2={pTo} y1={yProj(s.best)} y2={yProj(s.best)} strokeDasharray={s.dash} className="chart__proj" />
            <g className="chart__marker"><Marker kind={s.marker} cx={pTo} cy={yProj(s.best)} /></g>
            <text x={pFrom - 6} y={yProj(s.best) + 4} textAnchor="end" className="chart__scen-label">{s.code}</text>
          </g>
        );
      })}
      {/* observed */}
      <path d={path} className="chart__obs" />
      {pts.map((p) => <circle key={p.year} cx={x(p.year)} cy={yObs(p.value)} r="3.5" className="chart__dot" />)}
      <Today />
      <Cursor year={year} />
    </svg>
  );
}

/** Mean area (bars, the ranking measure) and daily maximum (dots), 2006–2026; recovery dates as clocks. */
export function OzoneChart({ year }: { year: number }) {
  const id = useId().replace(/:/g, '');
  const y = (v: number) => H - PAD.b - (v / 32) * (H - PAD.t - PAD.b);
  const bw = (x(2007) - x(2006)) * 0.62;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-labelledby={`${id}-t`}>
      <title id={`${id}-t`}>
        Trou d’ozone antarctique de 2006 à 2026. Aire moyenne record en 2006 (26,6 millions de km²), 9,3 en 2019, 18,7 en 2025,
        environ 25 en 2026. Retour aux valeurs de 1980 prévu vers 2040 hors des pôles, 2045 en Arctique, 2066 en Antarctique.
      </title>
      <g className="chart__axis">
        {[0, 10, 20, 30].map((v) => (
          <g key={v}>
            <line x1={PAD.l - 4} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="chart__grid" />
            <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end">{v}</text>
          </g>
        ))}
        <text x={PAD.l - 8} y={PAD.t - 6} textAnchor="end" className="chart__unit">M km²</text>
      </g>
      <XAxis />
      {OZONE_MEAN.points.map((p) => (
        <rect key={p.year} x={x(p.year) - bw / 2} width={bw} y={y(p.value)} height={H - PAD.b - y(p.value)} className={p.year === year ? 'chart__bar is-current' : 'chart__bar'} />
      ))}
      {OZONE_MAX.points.map((p) => <circle key={p.year} cx={x(p.year)} cy={y(p.value)} r="3" className="chart__dot" />)}
      <Today />
      {/* recovery clocks (projection) */}
      {OZONE_RECOVERY.filter((r) => r.year <= X1).map((r) => (
        <g key={r.region} className="chart__clock" transform={`translate(${x(r.year)} ${y(9)})`}>
          <circle r="11" />
          <path d="M0 0 V-7 M0 0 L5 3" />
          <text y="26" textAnchor="middle">{r.year}</text>
          <text y="38" textAnchor="middle" className="chart__note">{r.region}</text>
        </g>
      ))}
      <text x={W - PAD.r} y={y(30)} textAnchor="end" className="chart__note">Antarctique : vers 2066 →</text>
      <Cursor year={year} />
    </svg>
  );
}

/** Three sourced points (1993, 2023, 2026) and a dotted floor at today's rate. */
export function SeaLevelChart({ year }: { year: number }) {
  const id = useId().replace(/:/g, '');
  const sx = (yr: number) => PAD.l + ((yr - 1993) / (2046 - 1993)) * (W - PAD.l - PAD.r);
  const y = (v: number) => H - PAD.b - (v / 220) * (H - PAD.t - PAD.b);
  const obs = [
    { year: 1993, value: 0 },
    { year: 2023, value: 111 },
    { year: 2026, value: SEA_LEVEL.latest.value },
  ];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-labelledby={`${id}-t`}>
      <title id={`${id}-t`}>
        Niveau moyen des mers depuis 1993 : 111 mm en 2023, 115,1 mm en novembre 2026. Au rythme actuel de 4,4 mm par an,
        au moins {SEA_LEVEL.floor2046} mm en 2046, calcul du musée.
      </title>
      <g className="chart__axis">
        {[0, 50, 100, 150, 200].map((v) => (
          <g key={v}>
            <line x1={PAD.l - 4} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="chart__grid" />
            <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end">{v}</text>
          </g>
        ))}
        <text x={PAD.l - 8} y={PAD.t - 6} textAnchor="end" className="chart__unit">mm</text>
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} />
        {[1993, 2006, 2026, 2046].map((yr) => (
          <text key={yr} x={sx(yr)} y={H - PAD.b + 18} textAnchor="middle">{yr}</text>
        ))}
      </g>
      <path d={obs.map((p, i) => `${i ? 'L' : 'M'} ${sx(p.year)} ${y(p.value)}`).join(' ')} className="chart__obs" />
      {obs.map((p) => <circle key={p.year} cx={sx(p.year)} cy={y(p.value)} r="3.5" className="chart__dot" />)}
      <line x1={sx(2026)} y1={y(SEA_LEVEL.latest.value)} x2={sx(2046)} y2={y(SEA_LEVEL.floor2046)} strokeDasharray="3 5" className="chart__proj" />
      <text x={sx(2046)} y={y(SEA_LEVEL.floor2046) + 44} textAnchor="end" className="chart__note">≥ {SEA_LEVEL.floor2046} mm en 2046, calcul du musée</text>
      <g className="chart__today">
        <line x1={sx(2026)} x2={sx(2026)} y1={PAD.t - 6} y2={H - PAD.b} />
        <text x={sx(2026) + 6} y={PAD.t + 4}>AUJOURD’HUI</text>
      </g>
      <line className="chart__cursor" x1={sx(year)} x2={sx(year)} y1={PAD.t} y2={H - PAD.b} />
    </svg>
  );
}

/** Same numbers as text, for screen readers. */
export function DataTable({ caption, rows }: { caption: string; rows: Array<[string, string, string]> }) {
  return (
    <table className="visually-hidden">
      <caption>{caption}</caption>
      <thead>
        <tr><th scope="col">Année</th><th scope="col">Valeur</th><th scope="col">Nature</th></tr>
      </thead>
      <tbody>
        {rows.map(([a, b, c]) => (
          <tr key={a + b}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

export const TABLES = {
  temperature: (): Array<[string, string, string]> => [
    ...TEMPERATURE.points.map((p): [string, string, string] => [String(p.year), `+${frDecimal(p.value)} °C (vs 1951–1980)`, 'Mesure NASA']),
    ...SCENARIOS.map((s): [string, string, string] => ['2041–2060', `+${frDecimal(s.best, 1)} °C (${frDecimal(s.low, 1)} à ${frDecimal(s.high, 1)}, vs 1850–1900)`, `Projection ${s.code}`]),
  ],
  ozone: (): Array<[string, string, string]> =>
    OZONE_MEAN.points.map((p) => {
      const max = OZONE_MAX.points.find((m) => m.year === p.year);
      const min = OZONE_MIN.points.find((m) => m.year === p.year);
      return [String(p.year), `moyenne ${frDecimal(p.value, 1)} M km², maximum ${max ? frDecimal(max.value, 1) : '?'} M km²${min ? `, minimum ${min.value} DU` : ''}`, 'Mesure NASA'];
    }),
  sea: (): Array<[string, string, string]> => [
    ['1993', '0 mm', 'Référence'],
    ['2023', '111 mm', 'Mesure NASA'],
    ['2026', `${frDecimal(SEA_LEVEL.latest.value, 1)} mm`, 'Mesure NASA'],
    ['2046', `≥ ${SEA_LEVEL.floor2046} mm`, 'Calcul du musée au rythme actuel'],
  ],
};
