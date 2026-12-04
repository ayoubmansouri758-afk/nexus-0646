import { useState, type KeyboardEvent } from 'react';
import { Overlay } from '../shell/Overlay';
import { GREEN_SIGNALS, NUMERIC_ACTIONS, SCOPE_LABEL, type GreenSignalId } from '../../data/green';
import { SOURCES } from '../../data/sources';
import { cn } from '../../lib/cn';

/** The /defi/greenskill lab: a bad climate signal becomes a set of levers. */
export function GreenSkillLab() {
  const [active, setActive] = useState<GreenSignalId>(GREEN_SIGNALS[0]!.id);
  const [plan, setPlan] = useState<string[]>([]);
  const signal = GREEN_SIGNALS.find((s) => s.id === active) ?? GREEN_SIGNALS[0]!;
  const sources = [...new Set(signal.sourceIds)].map((id) => ({ id, ...SOURCES[id] }));

  const select = (id: GreenSignalId) => setActive(id);

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % GREEN_SIGNALS.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + GREEN_SIGNALS.length) % GREEN_SIGNALS.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = GREEN_SIGNALS.length - 1;
    const id = GREEN_SIGNALS[next]!.id;
    setActive(id);
    document.getElementById(`green-tab-${id}`)?.focus();
  };

  const toggle = (id: string) =>
    setPlan((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  return (
    <Overlay title="GreenSkill" kicker="Défi · Salvia Développement">
      <div className="green">
        <p className="overlay-copy">
          Le laboratoire lit les signaux du musée — température, ozone, niveau de la mer — puis transforme chaque
          mauvaise trajectoire en pistes d’action. Les mesures viennent de la NASA et du GIEC ; les solutions sont des
          leviers connus, pas des scores inventés.
        </p>

        <div className="green__tabs" role="tablist" aria-label="Signaux du climat">
          {GREEN_SIGNALS.map((item, index) => (
            <button
              key={item.id}
              id={`green-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={item.id === active}
              aria-controls={`green-panel-${item.id}`}
              tabIndex={item.id === active ? 0 : -1}
              className={cn('green__tab', item.id === active && 'is-active')}
              onClick={() => select(item.id)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
            >
              <span className="green__tab-label">{item.label}</span>
              <span className="green__tab-teaser">{item.teaser}</span>
            </button>
          ))}
        </div>

        <section
          key={signal.id}
          id={`green-panel-${signal.id}`}
          role="tabpanel"
          aria-labelledby={`green-tab-${signal.id}`}
          tabIndex={0}
          className="green__panel"
        >
          <div className="green__reading">
            <p className="green__reading-label">
              {signal.label}
              <span className="tag tag--real">Mesure</span>
            </p>
            <p className="green__big">
              <span>{signal.value}</span>
              <small>{signal.unit}</small>
            </p>
            <p className="green__caption">{signal.caption}</p>
            <p className="green__reading-text">{signal.reading}</p>
          </div>

          <div className="green__outcome">
            <h3>Ce que la donnée annonce</h3>
            <p>{signal.outcome}</p>
            <p className="green__outlook">{signal.outlook}</p>
          </div>

          <div className="green__solutions">
            <h3>Les pistes de GreenSkill</h3>
            <ul className="green__list">
              {signal.solutions.map((solution) => {
                const checked = plan.includes(solution.id);
                return (
                  <li key={solution.id}>
                    <label className={cn('green-solution', checked && 'is-selected')}>
                      <input type="checkbox" checked={checked} onChange={() => toggle(solution.id)} />
                      <span className="green-solution__body">
                        <span className="green-solution__head">
                          <span className="green-solution__title">{solution.title}</span>
                          <span className={cn('green-scope', `green-scope--${solution.scope}`)}>
                            {SCOPE_LABEL[solution.scope]}
                          </span>
                        </span>
                        <span className="green-solution__text">{solution.text}</span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="green__plan" aria-live="polite">
            <p>
              <strong>{plan.length}</strong> {plan.length === 1 ? 'geste retenu' : 'gestes retenus'} dans votre plan.
            </p>
            <button
              type="button"
              className="btn-etched"
              onClick={() => setPlan([])}
              aria-disabled={plan.length === 0}
              disabled={plan.length === 0}
            >
              Vider le plan
            </button>
          </div>

          <footer className="green__sources">
            <p className="label">Sources de ce signal</p>
            <ul>
              {sources.map((source) => (
                <li key={source.id}>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="green__note">
              Les solutions sont des leviers connus, pas une simulation chiffrée. Le musée ne promet pas de résultat.
            </p>
          </footer>
        </section>

        <section className="green__numeric" aria-labelledby="green-numeric-title">
          <h3 id="green-numeric-title">Le chantier numérique</h3>
          <p>
            GreenSkill est aussi une compétence pour le code : une page, une requête ou un serveur qui chauffe pour rien
            pèsent sur le climat. Le laboratoire applique la même méthode au site que vous lisez.
          </p>
          <ul className="green__numeric-list">
            {NUMERIC_ACTIONS.map((action) => (
              <li key={action.id}>
                <strong>{action.title}</strong>
                <span>{action.text}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Overlay>
  );
}
