import { ERA_CONFIG } from '../../scenes/eras';
import { KIND_LABEL, type TimelineEntry } from '../../data/timeline';
import { resolveSource } from '../../data/sources';
import { cn } from '../../lib/cn';
import { FigureVisual } from './FigureVisual';
import { IconClimate, IconCulture, IconNuit, IconScience, IconSociety, IconTech } from '../shell/Icons';
import type { Tag } from '../../data/timeline';

const TAG_ICON: Record<Tag, { Icon: typeof IconTech; label: string }> = {
  tech: { Icon: IconTech, label: 'Technologie' },
  climate: { Icon: IconClimate, label: 'Climat' },
  society: { Icon: IconSociety, label: 'Société' },
  science: { Icon: IconScience, label: 'Science' },
  culture: { Icon: IconCulture, label: 'Culture' },
  nuit: { Icon: IconNuit, label: 'Nuit de l’Info' },
};

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

/**
 * One timeline entry as a brass plaque: etched date, kind badge, title in the display serif.
 * Speculative entries show their two faces: the problem (amber), then a possible answer (cyan).
 */
export function EntryPlaque({ entry, level = 3 }: { entry: TimelineEntry; level?: 3 | 4 }) {
  const H = level === 3 ? 'h3' : 'h4';
  const src = entry.source ? resolveSource(entry.source) : null;
  const date = entry.month ? `${MONTHS[entry.month - 1]} ${entry.year}` : String(entry.year);

  return (
    <article className={cn('plaque', `plaque--${entry.kind}`)}>
      <header className="plaque__head">
        <p className="plaque__date">
          <span className="plaque__cat" title={TAG_ICON[entry.tags[0]!].label}>
            {(() => {
              const { Icon } = TAG_ICON[entry.tags[0]!];
              return <Icon />;
            })()}
            <span className="visually-hidden">{TAG_ICON[entry.tags[0]!].label}, </span>
          </span>
          {date} · {ERA_CONFIG[entry.era].label}
        </p>
        <span className={cn('tag', entry.kind === 'real' ? 'tag--real' : entry.kind === 'projection' ? 'tag--projection' : 'tag--fiction')}>
          {KIND_LABEL[entry.kind]}
        </span>
      </header>
      <H className="plaque__title">{entry.title}</H>
      {entry.kind === 'speculative' ? (
        <dl className="plaque__faces">
          <div className="plaque__face plaque__face--a">
            <dt>Le constat</dt>
            <dd>{entry.problem}</dd>
          </div>
          <div className="plaque__face plaque__face--b">
            <dt>Une réponse possible</dt>
            <dd>{entry.solution}</dd>
          </div>
        </dl>
      ) : (
        <p className="plaque__text">{entry.summary}</p>
      )}
      {entry.figure && <FigureVisual figure={entry.figure} />}
      {entry.basis && <p className="plaque__basis">{entry.basis}</p>}
      {src && (
        <p className="plaque__source">
          <a href={src.url} target="_blank" rel="noopener noreferrer" className="link-draw">
            Source : {src.label}
            <span className="visually-hidden"> (nouvel onglet)</span>
          </a>
        </p>
      )}
    </article>
  );
}
