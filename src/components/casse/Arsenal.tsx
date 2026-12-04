import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { getEra, roomLabel, type Era } from '../../scenes/eras';
import type { Difficulty, Weapon, WeaponId } from '../../game/types';
import { ERA_NAMES, WEAPON_ORDER, WEAPONS, isWeaponUnlocked, weaponEffect, weaponForYear } from '../../game/weapons';
import { useMuseum } from '../../stores/useMuseum';
import { useTimeline } from '../../stores/useTimeline';
import { useToast } from '../../stores/useToast';
import { IconClose } from '../shell/Icons';
import { useCasse } from './useCasse';
import { WeaponSilhouette } from './WeaponCard';

const ERA_ORDER: Era[] = ['origines', 'reseaux', 'resilience', 'solutions', 'horizon'];

const DIFFICULTY_LABELS: Array<{ id: Difficulty; label: string; hint: string }> = [
  { id: 'easy', label: 'Facile', hint: 'Composants fragiles · explosion large' },
  { id: 'normal', label: 'Normal', hint: 'Équilibre · score ×1,25' },
  { id: 'hard', label: 'Difficile', hint: 'Composants renforcés · rayon réduit' },
];

/**
 * Part 05 §3, beat 3 — the Arsenal, rebuilt as the bottom tool bar the visitor
 * asked for. The era-matched tool sits first, every card states its own effect,
 * and choosing a tool starts the game directly from the bar.
 */
export function Arsenal() {
  const navigate = useNavigate();
  const push = useToast((s) => s.push);
  const open = useCasse((s) => s.arsenalOpen);
  const close = useCasse((s) => s.closeArsenal);
  const year = useTimeline((s) => s.currentYear);
  const visitedEras = useMuseum((s) => s.visitedEras);

  const era = getEra(year);
  const recommended = weaponForYear(year);
  const eraIndex = ERA_ORDER.indexOf(era);

  const tools = useMemo(
    () =>
      WEAPON_ORDER.map((id) => WEAPONS[id]).sort((a, b) => {
        if (!!a.bonus !== !!b.bonus) return a.bonus ? 1 : -1;
        const da = Math.abs(ERA_ORDER.indexOf(a.era) - eraIndex);
        const db = Math.abs(ERA_ORDER.indexOf(b.era) - eraIndex);
        return da - db || a.year - b.year;
      }),
    [eraIndex],
  );

  const unlocked = useMemo(
    () => tools.filter((tool) => isWeaponUnlocked(tool, era, visitedEras)),
    [tools, era, visitedEras],
  );

  const [selectedId, setSelectedId] = useState<WeaponId>(() =>
    isWeaponUnlocked(recommended, era, visitedEras) ? recommended.id : unlocked[0]!.id,
  );
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const groupRef = useRef<HTMLDivElement>(null);
  const buttons = useRef<Partial<Record<WeaponId, HTMLButtonElement | null>>>({});

  // The museum can move while the bar is open: keep a valid, unlocked tool selected.
  useEffect(() => {
    if (!open) return;
    setSelectedId((current) => {
      const tool = WEAPONS[current];
      return isWeaponUnlocked(tool, era, visitedEras) ? current : unlocked[0]!.id;
    });
  }, [open, era, visitedEras, unlocked]);

  // Move focus to the current tool when the bar appears, so keyboard users land in it.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => buttons.current[selectedId]?.focus(), 90);
    return () => window.clearTimeout(t);
  }, [open, selectedId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  const selected = WEAPONS[selectedId];
  const selectedUnlocked = isWeaponUnlocked(selected, era, visitedEras);

  const select = (tool: Weapon) => {
    if (!isWeaponUnlocked(tool, era, visitedEras)) {
      push(`Visitez ${ERA_NAMES[tool.era]} pour débloquer ${tool.name}.`);
      return;
    }
    setSelectedId(tool.id);
  };

  const move = (dir: 1 | -1) => {
    if (unlocked.length === 0) return;
    const index = unlocked.findIndex((tool) => tool.id === selectedId);
    const next = unlocked[(index + dir + unlocked.length) % unlocked.length]!;
    setSelectedId(next.id);
  };

  const onGroupKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(-1);
    }
  };

  const start = () => {
    if (!selectedUnlocked) {
      push(`Visitez ${ERA_NAMES[selected.era]} pour débloquer ${selected.name}.`);
      return;
    }
    close();
    navigate(`/defi/casse-site?weapon=${selected.id}&difficulty=${difficulty}&play=${Date.now()}`);
  };

  if (!open) return null;

  const target = document.getElementById('overlay-root') ?? document.body;

  return createPortal(
    <section
      className="casse-toolbar"
      role="region"
      aria-label={`Outils du Casse-site pour ${year}, ${roomLabel(year)}`}
    >
      <header className="casse-toolbar__head">
        <div>
          <p className="casse-toolbar__kicker">Casse-site · Capgemini</p>
          <p className="casse-toolbar__title">
            Outils pour <strong>{year}</strong> · {roomLabel(year)}
          </p>
        </div>
        <button type="button" className="icon-btn casse-toolbar__close" onClick={close} aria-label="Fermer la barre d’outils">
          <IconClose />
        </button>
      </header>

      <div className="casse-toolbar__body">
        <div
          ref={groupRef}
          className="casse-toolbar__tools"
          role="radiogroup"
          aria-label="Outils disponibles"
          onKeyDown={onGroupKeyDown}
        >
          {tools.map((tool) => {
            const isSelected = tool.id === selectedId;
            const isUnlocked = isWeaponUnlocked(tool, era, visitedEras);
            const isCurrentEra = !tool.bonus && tool.era === era;
            return (
              <button
                key={tool.id}
                ref={(node) => {
                  buttons.current[tool.id] = node;
                }}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-disabled={!isUnlocked}
                tabIndex={isSelected ? 0 : -1}
                className={[
                  'casse-tool',
                  isSelected ? 'is-selected' : '',
                  !isUnlocked ? 'is-locked' : '',
                  isCurrentEra ? 'is-current-era' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{
                  ['--tool-body' as string]: tool.palette.body,
                  ['--tool-glow' as string]: tool.palette.glow,
                }}
                onClick={() => select(tool)}
              >
                <span className="casse-tool__era">
                  {tool.bonus
                    ? 'Bonus · 2046'
                    : isCurrentEra
                      ? 'Salle actuelle'
                      : ERA_NAMES[tool.era].replace('Salle ', '')}
                </span>
                <span className="casse-tool__icon" aria-hidden="true">
                  <WeaponSilhouette id={tool.id} />
                </span>
                <span className="casse-tool__name">{tool.name}</span>
                <span className="casse-tool__effect">{weaponEffect(tool)}</span>
                {!isUnlocked ? (
                  <span className="casse-tool__lock">Visitez {ERA_NAMES[tool.era]}</span>
                ) : tool.bonus ? (
                  <span className="casse-tool__badge">Bonus</span>
                ) : tool.id === recommended.id ? (
                  <span className="casse-tool__badge">Recommandé</span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="casse-toolbar__launch">
          <fieldset className="casse-toolbar__difficulty">
            <legend>Difficulté</legend>
            {DIFFICULTY_LABELS.map((d) => (
              <label key={d.id} className={difficulty === d.id ? 'casse-diff is-on' : 'casse-diff'}>
                <input
                  type="radio"
                  name="casse-bar-difficulty"
                  value={d.id}
                  checked={difficulty === d.id}
                  onChange={() => setDifficulty(d.id)}
                />
                <span className="casse-diff__label">{d.label}</span>
                <span className="casse-diff__hint">{d.hint}</span>
              </label>
            ))}
          </fieldset>

          <p className="casse-toolbar__effectline" role="status" aria-live="polite">
            <span>Effet</span> {weaponEffect(selected)}
          </p>

          <div className="casse-toolbar__actions">
            <button type="button" className="btn-brass" onClick={start}>
              Briser la vitre
            </button>
            <button type="button" className="btn-etched" onClick={close}>
              Pas maintenant
            </button>
          </div>
          <p className="casse-toolbar__note">
            {selectedUnlocked
              ? `${selected.name} · ${selected.bonus ? 'Bonus · toujours disponible' : ERA_NAMES[selected.era]}`
              : `Cet outil se débloque en visitant ${ERA_NAMES[selected.era]}.`}
          </p>
        </div>
      </div>
    </section>,
    target,
  );
}
