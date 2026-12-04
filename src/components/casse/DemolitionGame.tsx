import { useCallback, useMemo, useState } from 'react';
import { createGame, snapshot, startDemo, togglePause } from '../../game/engine';
import type { Difficulty, Weapon } from '../../game/types';
import { Dialog } from '../shell/Dialog';
import { DemoScript } from './DemoScript';
import { EndPlaque } from './EndPlaque';
import { GameCanvas } from './GameCanvas';
import { GameHUD } from './GameHUD';
import { HardwareReveal } from './HardwareReveal';

interface Props {
  weapon: Weapon;
  difficulty: Difficulty;
  demo: boolean;
  reducedMotion: boolean;
  onQuit: () => void;
  onChangeWeapon: () => void;
}

/** The playable Casse-site, mounted only once the visitor has chosen a tool (Part 05 §6). */
export function DemolitionGame({ weapon, difficulty, demo, reducedMotion, onQuit, onChangeWeapon }: Props) {
  const game = useMemo(() => {
    const created = createGame(weapon, difficulty);
    if (demo) startDemo(created);
    return created;
  }, [weapon, difficulty, demo]);

  const [snap, setSnap] = useState(() => snapshot(game));
  const refresh = useCallback(() => setSnap(snapshot(game)), [game]);

  const restart = useCallback(() => {
    Object.assign(game, createGame(weapon, difficulty));
    if (demo) startDemo(game);
    setSnap(snapshot(game));
  }, [game, weapon, difficulty, demo]);

  const pause = useCallback(() => {
    togglePause(game);
    setSnap(snapshot(game));
  }, [game]);

  const isOver = snap.status === 'reveal' || snap.status === 'won' || snap.status === 'lost';
  const statusText = `Score ${snap.score}. ${snap.remaining} briques restantes. ${snap.lives} vies. Arme : ${weapon.name}.`;

  return (
    <Dialog
      title="Casse-site"
      kicker="Capgemini · la vitre du musée"
      onClose={onQuit}
      className="casse-dialog"
      confirmClose={snap.status === 'playing' ? 'Quitter la partie en cours ?' : undefined}
    >
      <div className="casse-game">
        {demo ? <DemoScript onReset={restart} /> : null}

        <div className="casse-stage">
          <GameCanvas game={game} reducedMotion={reducedMotion} onChange={refresh} />

          {snap.status === 'paused' ? (
            <div className="casse-pause" role="status">
              <p className="casse-pause__title">Pause</p>
              <p className="casse-pause__text">La vitre attend. Reprenez quand vous voulez.</p>
              <button type="button" className="btn-brass" onClick={pause}>
                Reprendre
              </button>
            </div>
          ) : null}

          {isOver ? (
            <EndPlaque
              snap={snap}
              weapon={weapon}
              onReplay={restart}
              onChangeWeapon={onChangeWeapon}
              onQuit={onQuit}
            />
          ) : null}
        </div>

        <HardwareReveal snap={snap} />

        <GameHUD snap={snap} weapon={weapon} onPause={pause} onRestart={restart} onQuit={onQuit} />

        <p className="casse-hint">
          Flèches ou A/D pour la raquette · Espace pour lancer / pause · P pause · Échap quitter
        </p>
        <p role="status" aria-live="polite" className="visually-hidden">
          {statusText}
        </p>
      </div>
    </Dialog>
  );
}
