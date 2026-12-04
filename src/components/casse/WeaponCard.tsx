import type { Weapon } from '../../game/types';
import { ERA_NAMES } from '../../game/weapons';

function Silhouette({ id }: { id: Weapon['id'] }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  switch (id) {
    case 'stylet':
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <path d="M14 50 L44 20 l6 6 -30 30z" {...common} />
          <path d="M44 20 l5 -5 6 6 -5 5" {...common} />
          <path d="M16 48 l-4 8 8 -4" {...common} />
        </svg>
      );
    case 'ecran':
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <rect x="20" y="8" width="24" height="48" rx="4" {...common} />
          <path d="M24 14 l16 30 M34 12 l-8 22" {...common} opacity="0.75" />
          <circle cx="32" cy="50" r="2" {...common} />
        </svg>
      );
    case 'marteau':
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <path d="M14 52 L36 30" {...common} />
          <path d="M30 14 l7 -7 20 20 -7 7z" {...common} />
          <path d="M28 12 l-6 -5" {...common} />
        </svg>
      );
    case 'drone':
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <rect x="26" y="28" width="12" height="10" rx="2" {...common} />
          <path d="M18 20 h8 M38 20 h8 M18 20 l14 10 M46 20 l-14 10" {...common} />
          <circle cx="14" cy="18" r="5" {...common} />
          <circle cx="50" cy="18" r="5" {...common} />
          <path d="M26 42 l-6 8 M38 42 l6 8" {...common} />
        </svg>
      );
    case 'onde':
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="5" {...common} />
          <path d="M22 22 a14 14 0 0 1 20 0" {...common} />
          <path d="M15 15 a24 24 0 0 1 34 0" {...common} opacity="0.7" />
          <path d="M22 42 a14 14 0 0 0 20 0" {...common} />
          <path d="M15 49 a24 24 0 0 0 34 0" {...common} opacity="0.7" />
        </svg>
      );
  }
}

interface Props {
  weapon: Weapon;
  selected: boolean;
  unlocked: boolean;
  recommended: boolean;
  onSelect: () => void;
  index: number;
}

export function WeaponCard({ weapon, selected, unlocked, recommended, onSelect, index }: Props) {
  const stats = [
    { label: 'Vitesse', value: Math.min(1, Math.max(0, (weapon.ballSpeed - 240) / 200)) },
    { label: 'Impact', value: Math.min(1, weapon.brickHp / 3) },
    { label: 'Dispersion', value: Math.min(1, weapon.paddleWidth / 190) },
  ];

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-disabled={!unlocked}
      tabIndex={selected ? 0 : -1}
      className={[
        'weapon-card',
        selected ? 'is-selected' : '',
        !unlocked ? 'is-locked' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        ['--weapon-body' as string]: weapon.palette.body,
        ['--weapon-glow' as string]: weapon.palette.glow,
      }}
      onClick={() => {
        if (unlocked) onSelect();
      }}
      data-index={index}
    >
      <span className="weapon-card__era">{ERA_NAMES[weapon.era]}</span>
      <span className="weapon-card__silhouette">
        <Silhouette id={weapon.id} />
        {!unlocked && <span className="weapon-card__lock" aria-hidden="true">⌑</span>}
      </span>
      <span className="weapon-card__name">{weapon.name}</span>
      {recommended ? <span className="weapon-card__badge">Recommandé pour {weapon.year}</span> : null}
      <span className="weapon-card__desc">{weapon.description}</span>
      <span className="weapon-card__stats">
        {stats.map((s) => (
          <span key={s.label} className="weapon-stat">
            <span className="weapon-stat__label">{s.label}</span>
            <span className="weapon-stat__track" aria-hidden="true">
              <span className="weapon-stat__fill" style={{ width: `${Math.round(s.value * 100)}%` }} />
            </span>
          </span>
        ))}
      </span>
      {!unlocked ? (
        <span className="weapon-card__hint">Visitez {ERA_NAMES[weapon.era]} pour débloquer.</span>
      ) : null}
    </button>
  );
}
