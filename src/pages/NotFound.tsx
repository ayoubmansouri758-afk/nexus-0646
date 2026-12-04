import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { LogoMark } from '../components/shell/LogoMark';

export default function NotFound() {
  useDocumentTitle('Salle introuvable');
  return (
    <div className="content-page notfound">
      <div className="notfound__logo">
        <LogoMark left="4" right="4" title="Erreur 404" />
      </div>
      <p className="label">Salle introuvable</p>
      <h1 className="notfound__title">Cette salle n’existe pas, ou pas encore.</h1>
      <hr className="brass-rule brass-rule--short brass-rule--left" />
      <p className="measure">Le plan du musée a peut-être changé. Revenez à l’entrée ou entrez directement dans les salles.</p>
      <p className="notfound__actions">
        <Link className="btn-brass" to="/musee">Entrer dans le musée</Link>
        <Link className="link-draw" to="/">Retour à l’accueil</Link>
      </p>
    </div>
  );
}
