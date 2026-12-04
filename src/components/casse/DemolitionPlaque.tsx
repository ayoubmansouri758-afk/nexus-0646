import { useEffect, useRef } from 'react';
import {
  destroyedCount,
  durationMs,
  rank,
  type DemolitionState,
} from '../../game/demolition';
import type { Weapon } from '../../game/types';

interface Props {
  state: DemolitionState;
  now: number;
  weapon: Weapon;
  onReplay: () => void;
  onChangeWeapon: () => void;
  onQuit: () => void;
}

function formatTime(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Curatorial close: the fake website is rubble, the museum keeps the materials. */
export function DemolitionPlaque({ state, now, weapon, onReplay, onChangeWeapon, onQuit }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
  }, []);

  const accuracy = state.shots > 0 ? Math.round((state.hits / state.shots) * 100) : 0;

  return (
    <div ref={ref} className="end-plaque" role="dialog" aria-modal="true" aria-labelledby="demolition-title">
      <div className="end-plaque__panel glass-brass">
        <p className="label">Site démonté</p>
        <h3 id="demolition-title" className="end-plaque__title">
          La page est en miettes. La vitre est ouverte.
        </h3>
        <p className="end-plaque__text">
          Derrière le site : du verre, de l’indium, de l’or, du cuivre, du cobalt, du lithium — et
          beaucoup d’eau et d’énergie pour le fabriquer.
        </p>
        <p className="end-plaque__text">
          Le Casse-site ne détruit rien pour de vrai. Il apprend à regarder à l’intérieur.
        </p>

        <dl className="end-plaque__stats">
          <div>
            <dt>Score</dt>
            <dd>{state.score.toLocaleString('fr-FR')}</dd>
          </div>
          <div>
            <dt>Temps</dt>
            <dd>{formatTime(durationMs(state, now))}</dd>
          </div>
          <div>
            <dt>Cibles</dt>
            <dd>
              {destroyedCount(state)}/{state.targets.length}
            </dd>
          </div>
          <div>
            <dt>Précision</dt>
            <dd>{accuracy}%</dd>
          </div>
          <div>
            <dt>Combo max</dt>
            <dd>×{state.maxCombo}</dd>
          </div>
          <div>
            <dt>Outil</dt>
            <dd>{weapon.name}</dd>
          </div>
          <div>
            <dt>Rang</dt>
            <dd>{rank(state)}</dd>
          </div>
        </dl>

        <div className="end-plaque__actions">
          <button type="button" className="btn-brass" onClick={onReplay}>
            Rejouer
          </button>
          <button type="button" className="btn-etched" onClick={onChangeWeapon}>
            Changer d’outil
          </button>
          <button type="button" className="btn-etched" onClick={onQuit}>
            Retour au musée
          </button>
        </div>
      </div>
    </div>
  );
}
