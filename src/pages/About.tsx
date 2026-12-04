import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function About() {
  useDocumentTitle('À propos, sources et crédits');
  return (
    <div className="content-page about">
      <p className="label">À propos</p>
      <h1 className="about__title">Un musée hors du temps, construit en une nuit.</h1>
      <hr className="brass-rule brass-rule--short brass-rule--left" />
      <section className="measure about__section" aria-labelledby="about-what">
        <h2 id="about-what" className="about__h">Le projet</h2>
        <p>
          NEXUS 0646 relie 2006 à 2046 : vingt ans d’histoire réelle et vingt ans d’avenir imaginé. Les faits réels portent la
          mention « Fait réel » et une source ; l’avenir porte la mention « Fiction prospective » ou « Projection ».
        </p>
      </section>
      <section className="measure about__section" aria-labelledby="about-event">
        <h2 id="about-event" className="about__h">La Nuit de l’Info 2026 — 20e édition</h2>
        <p>
          Site non officiel, réalisé dans le cadre de la Nuit de l’Info 2026.{' '}
          <a className="link-draw" href="https://www.nuitdelinfo.com" target="_blank" rel="noopener noreferrer">
            Site officiel de la Nuit de l’Info
          </a>
        </p>
      </section>
      <section className="measure about__section" aria-labelledby="about-credits">
        <h2 id="about-credits" className="about__h">Crédits et licences</h2>
        <p>
          Polices : Fraunces, Manrope et IBM Plex Mono (licence SIL Open Font). Bibliothèques open source : React, React Router,
          Zustand, Vite, Tailwind CSS. Le film de transmission provisoire, ses sons et ses images sont des créations originales de
          l’équipe. La liste complète est dans le fichier CREDITS.md du dépôt.
        </p>
      </section>
      <p className="about__back">
        <Link className="link-draw" to="/musee">Revenir au musée</Link>
      </p>
    </div>
  );
}
