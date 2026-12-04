import { createElement, type ElementType, type ReactNode } from 'react';
import type { DemolitionTarget } from '../../game/demolition';
import { cn } from '../../lib/cn';

interface TargetProps {
  target: DemolitionTarget;
  as?: ElementType;
  className?: string;
  children?: ReactNode;
}

/**
 * One destroyable component of the fake website. It keeps its box after being
 * destroyed (rubble instead of removal) so the pointer keeps hitting the same
 * page geometry and the layout never jumps under the visitor's cursor.
 */
function Target({ target, as = 'div', className, children }: TargetProps) {
  return createElement(
    as,
    {
      'data-casse-target': target.id,
      'data-casse-kind': target.kind,
      'data-casse-layer': target.layer,
      'data-casse-destroyed': target.destroyed ? 'true' : 'false',
      'data-casse-burning': target.burning ? 'true' : 'false',
      className: cn(
        'casse-target',
        `casse-target--${target.kind}`,
        className,
        target.destroyed && 'is-destroyed',
        target.burning && 'is-burning',
      ),
      style: { ['--casse-damage' as string]: target.damage },
      'aria-hidden': 'true',
    },
    target.burning ? (
      <span className="casse-fire" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    ) : null,
    children,
  );
}

const ORBITS = ['demo-orbit--a', 'demo-orbit--b', 'demo-orbit--c'];

/**
 * A convincing little museum landing page, written in the museum's own type
 * and palette. Every `data-casse-target` element is a real DOM component the
 * weapon can hit; the whole page is decorative for screen readers, which use
 * the keyboard plan in the HUD instead.
 */
export function DemolitionPage({
  targets,
  damage = 0,
}: {
  targets: DemolitionTarget[];
  damage?: number;
}) {
  const byId = new Map(targets.map((target) => [target.id, target]));
  const t = (id: string): DemolitionTarget => byId.get(id) ?? targets[0]!;

  return (
    <div className="casse-browser__page" style={{ ['--bg-damage' as string]: damage }}>
      <Target target={t('topbar')} className="demo-topbar">
        <span>NEXUS 0646 · Site non officiel</span>
        <span>La Nuit de l’Info 2026 — 20e édition</span>
      </Target>

      <header className="demo-header">
        <Target target={t('logo')} as="span" className="demo-logo">
          NEXUS <strong>0646</strong>
        </Target>
        <Target target={t('nav')} as="nav" className="demo-nav">
          <span>Musée</span>
          <span>Chronologie</span>
          <span>Défis</span>
          <span>À propos</span>
        </Target>
        <Target target={t('header-cta')} as="span" className="demo-btn demo-btn--ghost demo-header__cta">
          Billetterie
        </Target>
      </header>

      <section className="demo-hero">
        <div className="demo-hero__copy">
          <Target target={t('hero-kicker')} as="p" className="demo-kicker">
            20 ans · 2006—2046
          </Target>
          <Target target={t('hero-title')} as="h3" className="demo-title">
            Le musée des réussites de l’humanité
          </Target>
          <Target target={t('hero-copy')} as="p" className="demo-lede">
            Traversez vingt ans de climat, de réseaux et de résilience. Une horloge, quatre ailes,
            un futur encore à écrire.
          </Target>
          <div className="demo-hero__actions">
            <Target target={t('hero-primary')} as="span" className="demo-btn demo-btn--primary">
              Entrer dans le musée
            </Target>
            <Target target={t('hero-secondary')} as="span" className="demo-btn">
              Voir le teaser · 30 s
            </Target>
          </div>
        </div>

        <Target target={t('hero-art')} className="demo-hero__art">
          <span className="demo-art__year">2046</span>
          {ORBITS.map((orbit) => (
            <span key={orbit} className={cn('demo-orbit', orbit)} />
          ))}
          <span className="demo-art__caption">Capgemini · La Nuit de l’Info</span>
        </Target>
      </section>

      <section className="demo-stats" aria-hidden="true">
        <Target target={t('stat-1')} className="demo-stat">
          <strong>20</strong>
          <span>ans d’archives</span>
        </Target>
        <Target target={t('stat-2')} className="demo-stat">
          <strong>4</strong>
          <span>ailes à parcourir</span>
        </Target>
        <Target target={t('stat-3')} className="demo-stat">
          <strong>1</strong>
          <span>horloge à remonter</span>
        </Target>
      </section>

      <section className="demo-exhibits">
        <div className="demo-section-head">
          <span>À visiter cette année</span>
          <span>3 salles</span>
        </div>
        <div className="demo-cards">
          <Target target={t('exhibit-1')} as="article" className="demo-card">
            <span className="demo-card__tag">Mémoire</span>
            <h4>Salle des Origines</h4>
            <p>CRT, téléphones à clapet et premiers forums.</p>
            <span className="demo-card__link">Ouvrir la salle →</span>
          </Target>
          <Target target={t('exhibit-2')} as="article" className="demo-card">
            <span className="demo-card__tag">Présent</span>
            <h4>Instrument climatique</h4>
            <p>Température, ozone, niveau des mers : les courbes vérifiées.</p>
            <span className="demo-card__link">Lire les données →</span>
          </Target>
          <Target target={t('exhibit-3')} as="article" className="demo-card">
            <span className="demo-card__tag">Défi</span>
            <h4>Casse-site</h4>
            <p>La vitre du musée cache du verre, du cuivre et du cobalt.</p>
            <span className="demo-card__link">Prendre un outil →</span>
          </Target>
        </div>
      </section>

      <Target target={t('cookie')} className="demo-cookie">
        <span>Ce site utilise des cookies de musée. Aucun traceur, promis.</span>
        <span className="demo-btn demo-btn--small">Tout accepter</span>
      </Target>

      <Target target={t('footer')} as="footer" className="demo-footer">
        <span>NEXUS 0646 — La Nuit de l’Info 2026</span>
        <span>Mentions · Sources · Crédits</span>
      </Target>
    </div>
  );
}
