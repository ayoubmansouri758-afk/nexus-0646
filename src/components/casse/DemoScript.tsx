const SCRIPT = [
  { time: '0:00', text: 'Un site de musée, comme les autres. Sauf que votre curseur est devenu un outil.' },
  { time: '0:20', text: 'Un clic : le logo casse. Un glissement : la page se démonte composant par composant.' },
  { time: '0:45', text: 'Chaque outil a sa façon de frapper : précision, impulsion, onde de choc.' },
  { time: '1:10', text: 'Le RPG de 2046 : une roquette, une explosion, plusieurs composants d’un seul coup.' },
  { time: '1:40', text: 'Le plan de démolition rend la manche entièrement jouable au clavier.' },
  { time: '2:00', text: 'La plaque : sous la page, le verre, le cuivre, le cobalt, le lithium.' },
  { time: '2:30', text: 'Technique : DOM réel, Canvas 2D pour les explosions, zéro image lourde.' },
];

/** Presentation aid for the 5-minute jury demo (Part 05 §7). Never linked publicly. */
export function DemoScript({ onReset }: { onReset: () => void }) {
  return (
    <aside className="demo-script" aria-label="Script de démonstration">
      <div className="demo-script__head">
        <p className="label">Mode démonstration</p>
        <button type="button" className="btn-etched" onClick={onReset}>
          Réinitialiser la démo
        </button>
      </div>
      <ol className="demo-script__list">
        {SCRIPT.map((s) => (
          <li key={s.time}>
            <time>{s.time}</time>
            <span>{s.text}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
}
