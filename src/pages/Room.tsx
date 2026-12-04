import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MuseumLobby } from '../components/museum/MuseumLobby';
import { EntryPlaque } from '../components/museum/EntryPlaque';
import { ArtifactArt } from '../components/museum/ArtifactArt';
import { Overlay } from '../components/shell/Overlay';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useTimeline } from '../stores/useTimeline';
import { EDITIONS, NUMBERS, resolveRoomId, ROOMS, type Room as RoomData } from '../data/rooms';
import { entriesForRoom } from '../data/timeline';
import { CHALLENGES } from '../data/challenges';
import { SOURCES } from '../data/sources';
import { useArtInk } from '../hooks/useEraPalette';
import { getEra } from '../scenes/eras';

const CHALLENGE_CTA: Record<string, string> = {
  'casse-site': 'Jouer',
  'cyber-escape': 'Entrer',
  greenskill: 'Analyser',
  ia: 'Parler à Nexi',
  televora: 'Regarder',
};

function Anniversary() {
  return (
    <>
      <section aria-labelledby="defis" className="room__section">
        <h3 id="defis" className="room__h">Les cinq défis</h3>
        <ul className="challenge-plaques">
          {Object.values(CHALLENGES).map((c) => (
            <li key={c.id} className="challenge-plaque">
              <p className="challenge-plaque__partner">{c.partner}</p>
              <h4 className="challenge-plaque__title">{c.title}</h4>
              <p>{c.summary}</p>
              <Link to={`/defi/${c.id}`} className="btn-etched">{CHALLENGE_CTA[c.id]}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="chiffres" className="room__section">
        <h3 id="chiffres" className="room__h">Le mur des chiffres</h3>
        <dl className="numbers">
          {NUMBERS.map((n) => (
            <div key={n.label} className="numbers__item">
              <dt>{n.label} <span className="numbers__year">({n.year})</span></dt>
              <dd>{n.value}</dd>
            </div>
          ))}
        </dl>
        <p className="room__note">
          Sources : <a className="link-draw" href={SOURCES.nuitHistory.url} target="_blank" rel="noopener noreferrer">{SOURCES.nuitHistory.label}</a>.
        </p>
      </section>

      <section aria-labelledby="editions" className="room__section">
        <h3 id="editions" className="room__h">Le mur des 20 éditions</h3>
        <ol className="editions">
          {EDITIONS.map((e) => (
            <li key={e.year} className={e.sourced ? 'edition edition--sourced' : 'edition'}>
              <span className="edition__n">{e.number}<sup>e</sup></span>
              <span className="edition__year">{e.year}</span>
              <span className="edition__note">{e.note}</span>
            </li>
          ))}
        </ol>
        <p className="room__note">Les plaques sans chiffre sont des mémoires d’édition, pas des faits officiels.</p>
      </section>

      <p className="room__official">
        <a className="link-draw" href={SOURCES.nuit.url} target="_blank" rel="noopener noreferrer">La Nuit de l’Info, site officiel</a>
        <br />
        Site non officiel, réalisé dans le cadre de la Nuit de l’Info 2026.
      </p>
    </>
  );
}

function RoomContent({ room }: { room: RoomData }) {
  const entries = entriesForRoom(room.id);
  const ink = useArtInk(room.id === 'anniversaire' ? null : getEra(room.years[0]));
  return (
    <div className="room">
      <p className="room__promise">{room.promise}</p>
      <p className="overlay-copy">{room.curatorial}</p>
      {room.speculative && (
        <p className="room__warning">
          <span className="tag tag--fiction">Fiction prospective</span> Cette salle propose un futur possible. Les projections scientifiques sont signalées et sourcées.
        </p>
      )}

      {room.id === 'anniversaire' && <Anniversary />}

      <section aria-labelledby="vitrines" className="room__section">
        <h3 id="vitrines" className="room__h">Les vitrines</h3>
        <ul className="artifacts">
          {room.artifacts.map((a) => (
            <li key={a.id} className="artifact" data-material={a.material} style={ink}>
              <ArtifactArt id={a.id} className="artifact__art" />
              <h4 className="artifact__name">{a.name}</h4>
              <p>{a.description}</p>
              {a.id === 'station-meteo' && (
                <Link className="btn-etched" to="/musee/2026?panneau=climat">Ouvrir l’Observatoire</Link>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="entrees" className="room__section">
        <h3 id="entrees" className="room__h">La ligne du temps de la salle</h3>
        <div className="room__entries">
          {entries.map((e) => (
            <EntryPlaque key={e.id} entry={e} level={4} />
          ))}
        </div>
      </section>

      <details className="room__script">
        <summary>Texte de la visite guidée</summary>
        <p>{room.script}</p>
      </details>
      <ul className="room__a11y" aria-label="Accessibilité de la salle">
        {room.accessibility.map((a) => <li key={a}>{a}</li>)}
      </ul>
    </div>
  );
}

export default function Room() {
  const { roomId: param } = useParams();
  const id = resolveRoomId(param);
  const room = id ? ROOMS[id] : null;
  const year = useTimeline((s) => s.currentYear);
  const setYear = useTimeline((s) => s.setYear);
  const navigate = useNavigate();
  useEffect(() => {
    if (param === 'climat') navigate('/musee/2026?panneau=climat', { replace: true });
  }, [param, navigate]);

  // a deep link to a room places the museum in that room's years
  useEffect(() => {
    if (room && (year < room.years[0] || year > room.years[1])) setYear(room.years[0]);
    // only when the room changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.id]);

  useDocumentTitle(room ? room.name : param === 'climat' ? 'Observatoire du climat' : 'Salle introuvable');

  return (
    <>
      <MuseumLobby />
      {room ? (
        <Overlay title={room.name} kicker={`Salle · ${room.years[0] === room.years[1] ? room.years[0] : `${room.years[0]}–${room.years[1]}`}`}>
          <RoomContent room={room} />
        </Overlay>
      ) : param === 'climat' ? null : (
        <Overlay title="Salle introuvable" kicker="Plan du musée">
          <p className="overlay-copy">Cette salle n’existe pas. Voici les salles ouvertes :</p>
          <ul className="room__list">
            {Object.values(ROOMS).map((r) => (
              <li key={r.id}><Link className="link-draw" to={`/salle/${r.id === 'anniversaire' ? '2026' : r.id}`}>{r.name}</Link></li>
            ))}
          </ul>
        </Overlay>
      )}
    </>
  );
}
