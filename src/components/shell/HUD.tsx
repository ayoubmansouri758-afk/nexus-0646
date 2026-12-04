import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useExperience } from '../../stores/useExperience';
import { useTimeline } from '../../stores/useTimeline';
import { roomLabel } from '../../scenes/eras';
import { CHALLENGES } from '../../data/challenges';
import { cn } from '../../lib/cn';
import { Dialog } from './Dialog';
import { HelpPanel } from './HelpPanel';
import { IconHelp, IconMenu, IconMoon, IconSoundOff, IconSoundOn, IconSun } from './Icons';
import { LogoMark } from './LogoMark';

export function isMuseumPath(pathname: string): boolean {
  return /^\/(musee|salle|defi)(\/|$)/.test(pathname);
}

function Logo() {
  return (
    <Link to="/" className="logo" aria-label="NEXUS 0646, retour à l’accueil">
      <span className="logo__mark" aria-hidden="true">
        <LogoMark />
      </span>
      <span className="logo__tag">Musée des réussites de l’Humanité</span>
    </Link>
  );
}

export function HUD() {
  const { pathname } = useLocation();
  const inMuseum = isMuseumPath(pathname);
  const year = useTimeline((s) => s.currentYear);
  const audioEnabled = useExperience((s) => s.audioEnabled);
  const setAudioEnabled = useExperience((s) => s.setAudioEnabled);
  const reset = useExperience((s) => s.reset);
  const theme = useExperience((s) => s.theme);
  const setTheme = useExperience((s) => s.setTheme);
  const [help, setHelp] = useState(false);
  const [menu, setMenu] = useState(false);
  const [hidden, setHidden] = useState(false);

  // hides on scroll down, comes back on scroll up (content routes; the museum does not scroll)
  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const on = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setHidden(y > 120 && y > last);
        last = y;
        ticking = false;
      });
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => setMenu(false), [pathname]);

  return (
    <header className={cn('hud', hidden && 'hud--hidden', inMuseum && 'hud--museum')}>
      <div className="hud__left">
        <Logo />
      </div>

      {inMuseum && (
        <p className="hud__era" aria-live="polite">
          <span>{roomLabel(year)}</span>
          <span className="hud__era-sep" aria-hidden="true" />
          <span className="hud__era-year">{year}</span>
        </p>
      )}

      <div className="hud__right">
        <span className="hud__badge">20e édition</span>
        <button
          type="button"
          className="icon-btn"
          aria-pressed={audioEnabled}
          aria-label={audioEnabled ? 'Couper le son du musée' : 'Activer le son du musée'}
          onClick={() => setAudioEnabled(!audioEnabled)}
        >
          {audioEnabled ? <IconSoundOn /> : <IconSoundOff />}
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={theme === 'light' ? 'Passer au thème sombre' : 'Passer au thème clair'}
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        >
          {theme === 'light' ? <IconMoon /> : <IconSun />}
        </button>
        <button type="button" className="icon-btn hud__help" aria-label="Aide et accessibilité" onClick={() => setHelp(true)}>
          <IconHelp />
        </button>
        <button type="button" className="icon-btn hud__menu" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(true)}>
          <IconMenu />
        </button>
      </div>

      {help && <HelpPanel onClose={() => setHelp(false)} />}
      {menu && (
        <Dialog title="Menu" kicker="NEXUS 0646" onClose={() => setMenu(false)} variant="sheet">
          <nav aria-label="Menu principal" className="menu">
            <NavLink to="/" end className="menu__link">Accueil</NavLink>
            <NavLink to="/musee" className="menu__link">Le musée</NavLink>
            <p className="label menu__label">Les défis de l’édition</p>
            {Object.values(CHALLENGES).map((c) => (
              <NavLink key={c.id} to={`/defi/${c.id}`} className="menu__link menu__link--small">
                {c.title}
              </NavLink>
            ))}
            <NavLink to="/a-propos" className="menu__link">À propos, sources et crédits</NavLink>
            <hr className="brass-rule" />
            <button type="button" className="menu__link menu__btn" onClick={() => { setMenu(false); setHelp(true); }}>
              Aide et accessibilité
            </button>
            <button
              type="button"
              className="menu__link menu__btn"
              onClick={() => { if (window.confirm('Effacer vos préférences et votre progression sur cet appareil ?')) reset(); }}
            >
              Réinitialiser l’expérience
            </button>
          </nav>
        </Dialog>
      )}
    </header>
  );
}
