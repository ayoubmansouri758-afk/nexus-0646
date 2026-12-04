import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  canFire,
  createDemolition,
  dataLines,
  destroyedCount,
  findTarget,
  hitBackground,
  layerProgress,
  markShot,
  progress,
  refreshBurning,
  strike,
  togglePause,
  type DemolitionState,
  type NearbyTarget,
  type StrikeOutcome,
} from '../../game/demolition';
import type { Difficulty, Weapon } from '../../game/types';
import { playIgnite } from '../../lib/sfx';
import { useExperience } from '../../stores/useExperience';
import { DemolitionFx, type DemolitionFxHandle, type FxPoint } from './DemolitionFx';
import { DemolitionHUD } from './DemolitionHUD';
import { DemolitionPage } from './DemolitionPage';
import { DemolitionPlaque } from './DemolitionPlaque';
import { DemoScript } from './DemoScript';
import { HardwareReveal } from './HardwareReveal';
import { ScreenGlass } from './ScreenGlass';
import { WeaponCursor, type WeaponCursorHandle } from './WeaponCursor';
import { Dialog } from '../shell/Dialog';

interface Props {
  weapon: Weapon;
  difficulty: Difficulty;
  demo: boolean;
  reducedMotion: boolean;
  onQuit: () => void;
  onChangeWeapon: () => void;
}

/** The playable Casse-site: a cursor weapon against a fake museum website. */
export function DemolitionGame({ weapon, difficulty, demo, reducedMotion, onQuit, onChangeWeapon }: Props) {
  const [state] = useState<DemolitionState>(() =>
    createDemolition(weapon, difficulty, Date.now(), demo),
  );
  const [, setVersion] = useState(0);
  const bump = useCallback(() => setVersion((value) => value + 1), []);
  const audioEnabled = useExperience((s) => s.audioEnabled);

  const arenaRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<DemolitionFxHandle>(null);
  const cursorRef = useRef<WeaponCursorHandle>(null);
  const downRef = useRef(false);
  const runId = useRef(0);
  const shakeTimer = useRef(0);

  const [announce, setAnnounce] = useState('');
  const [showPlaque, setShowPlaque] = useState(false);
  const [clock, setClock] = useState(() => Date.now());

  /** Client coordinates → coordinates inside the scrollable fake page. */
  const pagePoint = useCallback((clientX: number, clientY: number): FxPoint => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: clientX, y: clientY };
    return { x: clientX - rect.left, y: clientY - rect.top };
  }, []);

  const targetElement = useCallback((id: string): HTMLElement | null => {
    const stage = stageRef.current;
    if (!stage) return null;
    return stage.querySelector<HTMLElement>(`[data-casse-target="${CSS.escape(id)}"]`);
  }, []);

  const targetAt = useCallback(
    (clientX: number, clientY: number): { id: string; el: HTMLElement } | null => {
      const hit = document.elementFromPoint(clientX, clientY);
      if (!(hit instanceof Element)) return null;
      const el = hit.closest<HTMLElement>('[data-casse-target]');
      if (!el || !stageRef.current?.contains(el)) return null;
      const id = el.dataset.casseTarget;
      if (!id) return null;
      const target = findTarget(state, id);
      if (!target || target.destroyed) return null;
      return { id, el };
    },
    [state],
  );

  const nearbyFor = useCallback(
    (clientX: number, clientY: number): NearbyTarget[] => {
      const stage = stageRef.current;
      if (!stage || state.radius <= 0) return [];
      const nodes = stage.querySelectorAll<HTMLElement>('[data-casse-target]');
      const result: NearbyTarget[] = [];
      for (const node of nodes) {
        const id = node.dataset.casseTarget;
        if (!id) continue;
        const target = findTarget(state, id);
        if (!target || target.destroyed) continue;
        const rect = node.getBoundingClientRect();
        const dx = Math.max(rect.left - clientX, 0, clientX - rect.right);
        const dy = Math.max(rect.top - clientY, 0, clientY - rect.bottom);
        const distance = Math.hypot(dx, dy);
        if (distance <= state.radius) result.push({ id, distance });
      }
      return result;
    },
    [state],
  );

  const shakePage = useCallback(
    (power: number) => {
      if (reducedMotion) return;
      const stage = stageRef.current;
      if (!stage) return;
      stage.classList.remove('is-shaking');
      void stage.offsetWidth;
      stage.style.setProperty('--shake-power', String(power));
      stage.classList.add('is-shaking');
      window.clearTimeout(shakeTimer.current);
      shakeTimer.current = window.setTimeout(() => stage.classList.remove('is-shaking'), 380);
    },
    [reducedMotion],
  );

  const announceOutcome = useCallback((outcome: StrikeOutcome) => {
    if (outcome.won) {
      setAnnounce(
        `Site entièrement démoli. Score ${state.score.toLocaleString('fr-FR')}. Combo maximum ${state.maxCombo}.`,
      );
      return;
    }
    const fragments: string[] = [];
    if (outcome.destroyed.length > 0) {
      fragments.push(
        `${outcome.destroyed.length} composant${outcome.destroyed.length > 1 ? 's' : ''} détruit${outcome.destroyed.length > 1 ? 's' : ''}`,
      );
    }
    if (outcome.damaged.length > 0) {
      fragments.push(
        `${outcome.damaged.length} composant${outcome.damaged.length > 1 ? 's' : ''} endommagé${outcome.damaged.length > 1 ? 's' : ''}`,
      );
    }
    if (outcome.burning.length > 0) {
      fragments.push(
        `${outcome.burning.length} composant${outcome.burning.length > 1 ? 's' : ''} en feu`,
      );
    }
    if (outcome.points > 0) fragments.push(`plus ${outcome.points} points`);
    setAnnounce(fragments.length ? `${fragments.join(', ')}.` : 'Tir dans le vide.');
  }, [state]);

  const spawnDestruction = useCallback(
    (outcome: StrikeOutcome) => {
      const fx = fxRef.current;
      if (!fx) return;
      const rocket = state.weapon.demolition.mode === 'rocket';
      for (const id of outcome.destroyed) {
        const el = targetElement(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const center = pagePoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        fx.burst(center.x, center.y, {
          color: state.weapon.palette.glow,
          power: rocket ? 1.9 : 1,
          reduced: reducedMotion,
          fire: state.weapon.fire === true,
        });
      }
      if (outcome.destroyed.length > 0) shakePage(rocket ? 2 : 1);
    },
    [state, targetElement, pagePoint, reducedMotion, shakePage],
  );

  const detonate = useCallback(
    (targetId: string | null, nearby: NearbyTarget[], impact: FxPoint) => {
      const outcome = strike(state, targetId, nearby, Date.now());
      const fx = fxRef.current;
      const rocket = state.weapon.demolition.mode === 'rocket';

      if (fx) {
        fx.burst(impact.x, impact.y, {
          color: state.weapon.palette.glow,
          power: rocket ? 2 : state.weapon.demolition.mode === 'wave' ? 1.3 : 0.8,
          reduced: reducedMotion,
          fire: state.weapon.fire === true,
        });
        if (state.radius > 0) {
          fx.ring(impact.x, impact.y, state.weapon.palette.glow, state.radius, reducedMotion);
        }
        if (outcome.points > 0) {
          fx.floatText(impact.x, impact.y - 14, `+${outcome.points}`, '#ffd9a8');
        }
      }

      if (outcome.hit) spawnDestruction(outcome);
      announceOutcome(outcome);
      bump();
    },
    [state, reducedMotion, spawnDestruction, announceOutcome, bump],
  );

  const fireAt = useCallback(
    (clientX: number, clientY: number, explicitId?: string) => {
      const now = Date.now();
      if (!canFire(state, now)) {
        if (explicitId) setAnnounce('Outil en recharge. Patientez un instant.');
        return;
      }

      let aimX = clientX;
      let aimY = clientY;
      let found: { id: string; el: HTMLElement | null } | null = null;

      if (explicitId) {
        const el = targetElement(explicitId);
        if (el) {
          const rect = el.getBoundingClientRect();
          aimX = rect.left + rect.width / 2;
          aimY = rect.top + rect.height / 2;
        }
        found = { id: explicitId, el };
      } else {
        found = targetAt(clientX, clientY);
      }

      const target = found ? findTarget(state, found.id) : undefined;
      if (target?.destroyed) return;

      if (!markShot(state, now)) return;
      bump();

      const targetId = target?.id ?? null;
      const nearby = target ? nearbyFor(aimX, aimY) : [];
      const impact = pagePoint(aimX, aimY);
      const run = runId.current;
      const backgroundPower =
        state.weapon.demolition.mode === 'rocket'
          ? 1.8
          : state.weapon.demolition.mode === 'wave'
            ? 1.25
            : 1;

      if (state.weapon.fire && audioEnabled) playIgnite();

      const resolve = () => {
        if (run !== runId.current) return;
        hitBackground(state, impact.x, impact.y, backgroundPower, Date.now());
        detonate(targetId, nearby, impact);
      };

      if (state.weapon.demolition.mode === 'rocket') {
        const viewport = viewportRef.current?.getBoundingClientRect();
        const from = pagePoint(
          (viewport?.left ?? 0) + 26,
          (viewport?.bottom ?? aimY) - 24,
        );
        setAnnounce(state.weapon.fire ? 'Roquette incendiaire partie.' : 'Roquette partie.');
        fxRef.current?.rocket(
          from,
          impact,
          state.weapon.palette.glow,
          resolve,
          reducedMotion,
        );
      } else {
        fxRef.current?.burst(impact.x, impact.y, {
          color: state.weapon.palette.glow,
          power: state.weapon.demolition.mode === 'wave' ? 1.2 : 0.6,
          reduced: reducedMotion,
          fire: state.weapon.fire === true,
        });
        resolve();
      }
    },
    [state, bump, targetElement, targetAt, nearbyFor, pagePoint, detonate, reducedMotion, audioEnabled],
  );

  const restart = useCallback(() => {
    runId.current += 1;
    fxRef.current?.clear();
    Object.assign(state, createDemolition(weapon, difficulty, Date.now(), demo));
    setShowPlaque(false);
    setAnnounce('Nouvelle manche. La page est intacte.');
    bump();
  }, [state, weapon, difficulty, demo, bump]);

  const pause = useCallback(() => {
    togglePause(state);
    bump();
  }, [state, bump]);

  const strikeFromPlan = useCallback(
    (id: string) => {
      const el = targetElement(id);
      if (!el) return;
      el.scrollIntoView({ block: 'nearest', behavior: 'auto' });
      const rect = el.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      cursorRef.current?.move(x, y);
      fireAt(x, y, id);
    },
    [targetElement, fireAt],
  );

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    downRef.current = true;
    cursorRef.current?.setFiring(true);
    try {
      arenaRef.current?.setPointerCapture(event.pointerId);
    } catch {
      /* some browsers refuse capture mid-gesture; dragging still works */
    }
    fireAt(event.clientX, event.clientY);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    cursorRef.current?.move(event.clientX, event.clientY);
    if (downRef.current) fireAt(event.clientX, event.clientY);
  };

  const release = (event: ReactPointerEvent<HTMLDivElement>) => {
    downRef.current = false;
    cursorRef.current?.setFiring(false);
    try {
      arenaRef.current?.releasePointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  };

  const onPointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    cursorRef.current?.move(event.clientX, event.clientY);
    cursorRef.current?.setVisible(true);
  };

  const onPointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (downRef.current) return;
    cursorRef.current?.setFiring(false);
    cursorRef.current?.setVisible(false);
    void event;
  };

  useEffect(() => {
    return () => {
      runId.current += 1;
      window.clearTimeout(shakeTimer.current);
    };
  }, []);

  // Fire weapons leave components burning for a few seconds. The interval only
  // re-renders when a fire dies out, not on every tick.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (refreshBurning(state, Date.now())) bump();
    }, 400);
    return () => window.clearInterval(timer);
  }, [state, bump]);

  useEffect(() => {
    if (state.status !== 'won') {
      setShowPlaque(false);
      return;
    }
    setClock(Date.now());
    const timer = window.setTimeout(
      () => {
        setClock(Date.now());
        setShowPlaque(true);
      },
      reducedMotion ? 0 : 950,
    );
    return () => window.clearTimeout(timer);
  }, [state.status, reducedMotion]);

  const done = destroyedCount(state);
  const total = state.targets.length;
  const statusText = `Score ${state.score}. ${done} composants détruits sur ${total}. Outil ${weapon.name}. Combo ${state.combo}.`;
  const won = state.status === 'won';
  const paused = state.status === 'paused';

  return (
    <Dialog
      title="Casse-site"
      kicker="Capgemini · la vitre du musée"
      onClose={onQuit}
      className="casse-dialog"
      confirmClose={state.status === 'playing' && done > 0 ? 'Quitter la démolition en cours ?' : undefined}
    >
      <div className="casse-game casse-game--demolition">
        {demo ? <DemoScript onReset={restart} /> : null}

        <div
          ref={arenaRef}
          className={won ? 'casse-arena is-won' : 'casse-arena'}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerEnter={onPointerEnter}
          onPointerLeave={onPointerLeave}
          onContextMenu={(event) => event.preventDefault()}
          onDragStart={(event) => event.preventDefault()}
        >
          <div className="casse-browser">
            <div className="casse-browser__chrome" aria-hidden="true">
              <span className="casse-browser__dots">
                <i />
                <i />
                <i />
              </span>
              <span className="casse-browser__url">nexus0646.museum/accueil</span>
              <span className="casse-browser__tool">{weapon.name}</span>
            </div>
            <div ref={viewportRef} className="casse-browser__viewport">
              <div ref={stageRef} className="casse-browser__stage">
                <ScreenGlass
                  damage={state.backgroundDamage}
                  broken={state.backgroundBroken}
                  hits={state.backgroundHits}
                />
                <DemolitionPage targets={state.targets} damage={state.backgroundDamage} />
                <DemolitionFx ref={fxRef} />
              </div>
            </div>
          </div>

          {paused ? (
            <div className="casse-pause" role="status">
              <p className="casse-pause__title">Pause</p>
              <p className="casse-pause__text">La page attend. Reprenez quand vous voulez.</p>
              <button type="button" className="btn-brass" onClick={pause}>
                Reprendre
              </button>
            </div>
          ) : null}

          {won && showPlaque ? (
            <DemolitionPlaque
              state={state}
              now={clock}
              weapon={weapon}
              onReplay={restart}
              onChangeWeapon={onChangeWeapon}
              onQuit={onQuit}
            />
          ) : null}

          <WeaponCursor
            ref={cursorRef}
            weapon={weapon}
            lastShotAt={state.lastShotAt}
            cooldownMs={weapon.demolition.cooldown}
          />
        </div>

        <HardwareReveal
          layers={layerProgress(state)}
          damage={progress(state)}
          dataLines={dataLines(state)}
        />

        <DemolitionHUD
          state={state}
          onPause={pause}
          onRestart={restart}
          onQuit={onQuit}
          onStrikeTarget={strikeFromPlan}
        />

        <p className="casse-hint">
          Cliquez ou maintenez le bouton pour tirer · glissez pour balayer la page · clavier :
          ouvrez le plan de démolition.
        </p>
        <p role="status" aria-live="polite" className="visually-hidden">
          {announce || statusText}
        </p>
      </div>
    </Dialog>
  );
}
