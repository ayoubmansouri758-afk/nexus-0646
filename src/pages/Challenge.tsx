import { useParams } from 'react-router-dom';
import { CasseSite } from '../components/casse/CasseSite';
import { GreenSkillLab } from '../components/green/GreenSkillLab';
import { NexiChallenge } from '../components/nexi/NexiChallenge';
import { MuseumLobby } from '../components/museum/MuseumLobby';
import { Overlay } from '../components/shell/Overlay';
import { CHALLENGES, isChallengeId } from '../data/challenges';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import NotFound from './NotFound';

export default function Challenge() {
  const { challengeId } = useParams();
  const challenge = isChallengeId(challengeId) ? CHALLENGES[challengeId] : null;
  useDocumentTitle(challenge ? `Défi ${challenge.title}` : 'Salle introuvable');
  if (!challenge) return <NotFound />;

  if (challenge.id === 'casse-site') {
    return (
      <>
        <MuseumLobby />
        <CasseSite />
      </>
    );
  }

  if (challenge.id === 'ia') {
    return (
      <>
        <MuseumLobby />
        <NexiChallenge />
      </>
    );
  }

  if (challenge.id === 'greenskill') {
    return (
      <>
        <MuseumLobby />
        <GreenSkillLab />
      </>
    );
  }

  return (
    <>
      <MuseumLobby />
      <Overlay title={challenge.title} kicker={`Défi · ${challenge.partner}`}>
        <p className="overlay-copy">{challenge.summary}</p>
        <p className="overlay-soon">
          <span className="tag tag--soon">Bientôt</span> Cette salle ouvre dans une prochaine étape du chantier.
        </p>
      </Overlay>
    </>
  );
}
