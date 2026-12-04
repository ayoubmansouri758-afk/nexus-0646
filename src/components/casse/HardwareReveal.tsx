import type { DemolitionLayer } from '../../game/demolition';

const LAYERS: Array<{ key: DemolitionLayer; title: string; desc: string }> = [
  { key: 'screen', title: 'Écran', desc: 'verre, indium, polarisant' },
  { key: 'board', title: 'Carte mère', desc: 'cuivre, or, processeur' },
  { key: 'battery', title: 'Batterie & matériaux', desc: 'lithium, cobalt, aluminium' },
];

const PLAQUE_LINES = [
  'Un écran plat contient du verre, de l’indium, de l’or, du cuivre, du cobalt, du lithium…',
  '…et beaucoup d’eau et d’énergie pour le fabriquer.',
  'Le Casse-site ne détruit rien pour de vrai. Il regarde à l’intérieur.',
];

interface Props {
  layers: Record<DemolitionLayer, number>;
  /** 0..1, overall demolition progress. */
  damage: number;
  dataLines: number;
}

/**
 * The layered device cross-section, expressed in the DOM so it stays readable
 * and screen-reader friendly while the fake website is dismantled above it.
 */
export function HardwareReveal({ layers, damage, dataLines }: Props) {
  return (
    <aside className="casse-reveal" aria-label="Coupe du matériel révélée">
      <ul className="casse-reveal__layers">
        {LAYERS.map((layer) => {
          const value = layers[layer.key];
          return (
            <li key={layer.key} className={value > 0 ? 'casse-layer is-open' : 'casse-layer'}>
              <span className="casse-layer__name">{layer.title}</span>
              <span className="casse-layer__track" aria-hidden="true">
                <span className="casse-layer__fill" style={{ width: `${Math.round(value * 100)}%` }} />
              </span>
              <span className="casse-layer__desc">{layer.desc}</span>
            </li>
          );
        })}
      </ul>
      {damage > 0.6 ? (
        <p className="casse-reveal__caption">Vous voyez maintenant ce qu’un écran cache.</p>
      ) : null}
      {dataLines > 0 ? (
        <ol className="casse-reveal__plaque" aria-label="Plaque du matériel">
          {PLAQUE_LINES.slice(0, dataLines).map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ol>
      ) : null}
    </aside>
  );
}
