const SCRIPT = [
  { time: '0:00', text: 'Le Casse-site est un casse-briques. Mais ici, la vitre est le musée.' },
  { time: '0:30', text: 'Premier clic sur le marteau : la vitre craque. L’interface est fragile.' },
  { time: '1:00', text: 'Deuxième clic : l’Arsenal. Chaque époque a son outil.' },
  { time: '2:00', text: 'On joue. Les rangées du haut révèlent le matériel sous l’écran.' },
  { time: '3:30', text: 'La plaque : on ne casse pas pour casser, on regarde à l’intérieur.' },
  { time: '4:30', text: 'Techniquement : Canvas 2D, 60 fps, clavier et tactile, zéro image lourde.' },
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
