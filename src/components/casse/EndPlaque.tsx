import { useEffect, useRef } from 'react';
import type { GameSnapshot } from '../../game/engine';
import type { Weapon } from '../../game/types';

interface Props {
  snap: GameSnapshot;
  weapon: Weapon;
  onReplay: () => void;
  onChangeWeapon: () => void;
  onQuit: () => void;
}

function formatTime(seconds: number): string {
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function rank(score: number): string {
  if (score >= 9000) return 'Maître du Détour';
  if (score >= 5000) return 'Restaurateur';
  return 'Apprenti conservateur';
}

/** The end plaque (Part 05 §6.4/6.5): a curatorial close, never a red "GAME OVER". */
export function EndPlaque({ snap, weapon, onReplay, onChangeWeapon, onQuit }: Props) {
  const won = snap.status === 'reveal' || snap.status === 'won';
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
  }, []);

  return (
    <div ref={ref} className="end-plaque" role="dialog" aria-modal="true" aria-labelledby="end-plaque-title">
      <div className="end-plaque__panel glass-brass">
        <p className="label">{won ? 'Vitre ouverte' : 'Fin de manche'}</p>
        <h3 id="end-plaque-title" className="end-plaque__title">
          {won ? 'Derrière l’écran' : 'La vitre a gagné cette manche.'}
        </h3>

        {won ? (
          <>
            <p className="end-plaque__text">
              Un écran plat contient du verre, de l’indium, de l’or, du cuivre, du cobalt, du lithium — et
              beaucoup d’eau et d’énergie pour le fabriquer.
            </p>
            <p className="end-plaque__text">
              Le Casse-site ne détruit rien. Il regarde à l’intérieur.
            </p>
          </>
        ) : (
          <p className="end-plaque__text">
            Trois chutes, c’est peu. La vitre est encore là, et le musée vous attend pour une autre manche.
          </p>
        )}

        <dl className="end-plaque__stats">
          <div>
            <dt>Score</dt>
            <dd>{snap.score.toLocaleString('fr-FR')}</dd>
          </div>
          <div>
            <dt>Temps</dt>
            <dd>{formatTime(snap.time)}</dd>
          </div>
          <div>
            <dt>Ouverture</dt>
            <dd>{Math.round(snap.damage * 100)}%</dd>
          </div>
          <div>
            <dt>Outil</dt>
            <dd>{weapon.name}</dd>
          </div>
          <div>
            <dt>Rang</dt>
            <dd>{rank(snap.score)}</dd>
          </div>
        </dl>

        <div className="end-plaque__actions">
          <button type="button" className="btn-brass" onClick={onReplay}>
            {won ? 'Rejouer' : 'Réessayer'}
          </button>
          <button type="button" className="btn-etched" onClick={onChangeWeapon}>
            Changer d’arme
          </button>
          <button type="button" className="btn-etched" onClick={onQuit}>
            Retour au musée
          </button>
        </div>
      </div>
    </div>
  );
}
