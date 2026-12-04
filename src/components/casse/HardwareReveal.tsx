import type { GameSnapshot } from '../../game/engine';

const LAYERS = [
  { key: 'screen', title: 'Écran', desc: 'verre, indium, polarisant' },
  { key: 'board', title: 'Carte mère', desc: 'cuivre, or, processeur' },
  { key: 'battery', title: 'Batterie & matériaux', desc: 'lithium, cobalt, aluminium' },
] as const;

const PLAQUE_LINES = [
  'Un écran plat contient du verre, de l’indium, de l’or, du cuivre, du cobalt, du lithium…',
  '…et beaucoup d’eau et d’énergie pour le fabriquer.',
  'Le Casse-site ne détruit rien. Il regarde à l’intérieur.',
];

/**
 * The layered device cross-section, expressed in the DOM so it stays readable
 * and screen-reader friendly while the canvas keeps the arcade loop (Part 05 §6.4).
 */
export function HardwareReveal({ snap }: { snap: GameSnapshot }) {
  return (
    <aside className="casse-reveal" aria-label="Coupe du matériel révélé">
      <ul className="casse-reveal__layers">
        {LAYERS.map((layer) => {
          const value = snap.layers[layer.key];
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
      {snap.damage > 0.6 ? (
        <p className="casse-reveal__caption">Vous voyez maintenant ce qu’un écran cache.</p>
      ) : null}
      {snap.dataLines > 0 ? (
        <ol className="casse-reveal__plaque" aria-label="Plaque du matériel">
          {PLAQUE_LINES.slice(0, snap.dataLines).map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ol>
      ) : null}
    </aside>
  );
}
