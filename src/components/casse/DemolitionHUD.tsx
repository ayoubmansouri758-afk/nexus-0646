import { useEffect, useState } from 'react';
import {
  cooldownRatio,
  destroyedCount,
  layerProgress,
  progress,
  type DemolitionLayer,
  type DemolitionState,
} from '../../game/demolition';
import { weaponEffect } from '../../game/weapons';
import { WeaponSilhouette } from './WeaponCard';

interface Props {
  state: DemolitionState;
  onPause: () => void;
  onRestart: () => void;
  onQuit: () => void;
  onStrikeTarget: (id: string) => void;
}

const LAYERS: Array<{ id: DemolitionLayer; label: string }> = [
  { id: 'screen', label: 'Écran & interface' },
  { id: 'board', label: 'Carte mère & commandes' },
  { id: 'battery', label: 'Matériaux & pied de page' },
];

/** Score, recharge, structure progress and the accessible plan. */
export function DemolitionHUD({ state, onPause, onRestart, onQuit, onStrikeTarget }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const cooling = cooldownRatio(state, now);
  const ready = cooling <= 0;

  useEffect(() => {
    if (state.status !== 'playing') return;
    if (cooldownRatio(state, Date.now()) <= 0) return;
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (cooldownRatio(state, t) <= 0) window.clearInterval(id);
    }, 80);
    return () => window.clearInterval(id);
    // A shot updates lastShotAt, which restarts the timer.
  }, [state, state.lastShotAt, state.status]);

  const total = state.targets.length;
  const done = destroyedCount(state);
  const pct = Math.round(progress(state) * 100);
  const layers = layerProgress(state);
  const paused = state.status === 'paused';

  return (
    <div className="casse-demolition-hud">
      <div className="casse-demolition-hud__row">
        <div className="casse-hud__group">
          <span className="casse-hud__label">Score</span>
          <strong className="casse-hud__score">{state.score.toLocaleString('fr-FR')}</strong>
          {state.combo >= 2 ? (
            <span className="casse-hud__combo">×{(1 + 0.15 * Math.min(2, state.combo - 1)).toFixed(1)}</span>
          ) : null}
        </div>

        <div className="casse-hud__group casse-hud__group--weapon">
          <span className="casse-hud__label">Outil</span>
          <span className="casse-hud__toolsilhouette" style={{ color: state.weapon.palette.glow }}>
            <WeaponSilhouette id={state.weapon.id} />
          </span>
          <strong style={{ color: state.weapon.palette.glow }}>{state.weapon.name}</strong>
        </div>

        <div className="casse-hud__group">
          <span className="casse-hud__label">Structure</span>
          <strong className="casse-hud__score">
            {done}
            <span className="casse-hud__of">/{total}</span>
          </strong>
        </div>

        <div className="casse-hud__group">
          <span className="casse-hud__label">Tir</span>
          <strong className={ready ? 'casse-recharge is-ready' : 'casse-recharge'}>
            {ready ? 'Prêt' : 'Recharge'}
          </strong>
        </div>
      </div>

      <div className="casse-damage" aria-hidden="true">
        <span className="casse-damage__label">Site démoli</span>
        <span className="casse-damage__track">
          <span className="casse-damage__fill" style={{ width: `${pct}%` }} />
        </span>
        <span className="casse-damage__pct">{pct}%</span>
      </div>

      <p className="casse-toolbar__effectline casse-demolition-hud__effect">
        <span>Effet</span> {weaponEffect(state.weapon)}
      </p>

      <div className="casse-hud__actions">
        <button type="button" className="btn-etched" onClick={onPause} disabled={state.status === 'won'}>
          {paused ? 'Reprendre' : 'Pause'}
        </button>
        <button type="button" className="btn-etched" onClick={onRestart}>
          Recommencer
        </button>
        <button type="button" className="btn-etched" onClick={onQuit}>
          Quitter
        </button>
      </div>

      <details className="casse-plan">
        <summary>
          Plan de démolition · {done}/{total} · alternative clavier
        </summary>
        <p className="casse-plan__hint">
          Chaque composant est un bouton. Activez-le avec Entrée ou Espace pour le frapper à la
          place de la souris.
        </p>
        <div className="casse-plan__layers">
          {LAYERS.map((layer) => {
            const list = state.targets.filter((target) => target.layer === layer.id);
            if (list.length === 0) return null;
            return (
              <section key={layer.id} className="casse-plan__layer">
                <h4>
                  {layer.label}
                  <span>{Math.round(layers[layer.id] * 100)}%</span>
                </h4>
                <ul>
                  {list.map((target) => (
                    <li key={target.id}>
                      <button
                        type="button"
                        className="casse-plan__target"
                        disabled={target.destroyed || state.status !== 'playing'}
                        onClick={() => onStrikeTarget(target.id)}
                      >
                        <span className="casse-plan__label">{target.label}</span>
                        <span className="casse-plan__hp">
                          {target.destroyed ? 'détruit' : `${Math.ceil(target.hp)}/${target.maxHp}`}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </details>
    </div>
  );
}
