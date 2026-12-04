import type { GameSnapshot } from '../../game/engine';
import type { Weapon } from '../../game/types';

interface Props {
  snap: GameSnapshot;
  weapon: Weapon;
  onPause: () => void;
  onRestart: () => void;
  onQuit: () => void;
}

function Hearts({ lives, max }: { lives: number; max: number }) {
  return (
    <span className="casse-hearts" aria-hidden="true">
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={i < lives ? 'casse-heart is-on' : 'casse-heart'}>
          ♥
        </span>
      ))}
    </span>
  );
}

/** The game HUD: score, damage to the pane, lives, weapon and controls (Part 05 §6.6). */
export function GameHUD({ snap, weapon, onPause, onRestart, onQuit }: Props) {
  const paused = snap.status === 'paused';
  return (
    <div className="casse-hud">
      <div className="casse-hud__row">
        <div className="casse-hud__group">
          <span className="casse-hud__label">Score</span>
          <strong className="casse-hud__score">{snap.score.toLocaleString('fr-FR')}</strong>
          {snap.combo >= 2 ? <span className="casse-hud__combo">×{Math.min(3, 1.1 ** (snap.combo - 1)).toFixed(1)}</span> : null}
        </div>

        <div className="casse-hud__group casse-hud__group--weapon">
          <span className="casse-hud__label">Outil</span>
          <strong style={{ color: weapon.palette.glow }}>{weapon.name}</strong>
        </div>

        <div className="casse-hud__group">
          <span className="casse-hud__label">Vies</span>
          <Hearts lives={snap.lives} max={snap.maxLives} />
        </div>

        <div className="casse-hud__group">
          <span className="casse-hud__label">Briques</span>
          <strong className="casse-hud__score">{snap.remaining}</strong>
        </div>
      </div>

      <div className="casse-damage" aria-hidden="true">
        <span className="casse-damage__label">Vitre ouverte</span>
        <span className="casse-damage__track">
          <span className="casse-damage__fill" style={{ width: `${Math.round(snap.damage * 100)}%` }} />
        </span>
        <span className="casse-damage__pct">{Math.round(snap.damage * 100)}%</span>
        {snap.chargeEvery > 0 ? (
          <span className="casse-charge">
            Charge {snap.charge}/{snap.chargeEvery}
          </span>
        ) : null}
      </div>

      <div className="casse-hud__actions">
        <button type="button" className="btn-etched" onClick={onPause}>
          {paused ? 'Reprendre' : 'Pause'}
        </button>
        <button type="button" className="btn-etched" onClick={onRestart}>
          Recommencer
        </button>
        <button type="button" className="btn-etched" onClick={onQuit}>
          Quitter
        </button>
      </div>
    </div>
  );
}
