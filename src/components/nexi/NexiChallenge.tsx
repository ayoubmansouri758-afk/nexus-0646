import { useNavigate } from 'react-router-dom';
import { Overlay } from '../shell/Overlay';
import { useAssistant } from '../../stores/useAssistant';
import { useMcp } from '../../stores/useMcp';
import { NexiIcon } from './NexiIcon';

const TOOLS = [
  { name: 'search_timeline', type: 'lecture', text: 'Cherche un événement par texte, année, époque ou nature.' },
  { name: 'get_climate_metric', type: 'lecture', text: 'Température, ozone ou niveau des mers, avec sa source et sa référence.' },
  { name: 'get_room', type: 'lecture', text: 'Décrit une salle, ses objets et ses notes d’accessibilité.' },
  { name: 'explain_challenge', type: 'lecture', text: 'Explique l’un des cinq défis et comment l’essayer.' },
  { name: 'set_era', type: 'action', text: 'Change l’époque du musée connecté, après confirmation.' },
  { name: 'open_exhibit', type: 'action', text: 'Ouvre le climat, le Casse-site, Cyber Escape, GreenSkill, TELEVORA ou Nexi.' },
];

/** The /defi/ia page: the MCP deliverable, explained in the museum's own voice. */
export function NexiChallenge() {
  const navigate = useNavigate();
  const setOpen = useAssistant((s) => s.setOpen);
  const mcpEnabled = useMcp((s) => s.enabled);
  const mcpConnected = useMcp((s) => s.connected);

  return (
    <Overlay title="IA qu’à demander" kicker="Défi · Cyberg">
      <div className="nexi-challenge">
        <p className="overlay-copy">
          Le musée expose un serveur MCP connecté à ses propres données. Nexi, l’archiviste, en est la voix
          publique : il répond sans clé, sans modèle, à partir du catalogue du musée.
        </p>

        <div className="nexi-challenge__hero">
          <span className="nexi-challenge__icon">
            <NexiIcon era="resilience" size={72} title="Nexi, l’archiviste" />
          </span>
          <div>
            <h3>Nexi, l’archiviste</h3>
            <p>
              Un objet de musée qui a appris à parler. Il change d’apparence avec l’époque, cite ses sources
              et dit quand il ne sait pas.
            </p>
          </div>
        </div>

        <div className="nexi-challenge__actions">
          <button type="button" className="btn-brass" onClick={() => setOpen(true)}>
            Parler à Nexi
          </button>
          <button type="button" className="btn-etched" onClick={() => navigate('/musee/2026')}>
            Retour à la salle
          </button>
        </div>

        <h3>Les outils du serveur MCP</h3>
        <div className="nexi-challenge__table-wrap">
          <table className="nexi-challenge__table">
            <thead>
              <tr>
                <th scope="col">Outil</th>
                <th scope="col">Type</th>
                <th scope="col">Ce qu’il fait</th>
              </tr>
            </thead>
            <tbody>
              {TOOLS.map((tool) => (
                <tr key={tool.name}>
                  <td>
                    <code>{tool.name}</code>
                  </td>
                  <td>
                    <span className={tool.type === 'action' ? 'nexi-tag nexi-tag--action' : 'nexi-tag'}>
                      {tool.type}
                    </span>
                  </td>
                  <td>{tool.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3>Essayer en direct</h3>
        <p>
          Le serveur se lance en local, en stdio pour Claude Desktop ou en HTTP avec un jeton. Le site reste
          entièrement fonctionnel sans lui.
        </p>
        <pre className="nexi-challenge__code">
          <code>{`cd mcp-server
npm install
npm run build
npm start        # stdio
npm run start:http -- --token=…`}</code>
        </pre>

        <p className="nexi-challenge__status" role="status">
          {mcpConnected
            ? 'Connexion MCP active : les outils peuvent faire bouger le musée.'
            : mcpEnabled
              ? 'Connexion MCP en attente du serveur local.'
              : 'Connexion MCP désactivée. Ouvrez Nexi pour l’activer.'}
        </p>
      </div>
    </Overlay>
  );
}
