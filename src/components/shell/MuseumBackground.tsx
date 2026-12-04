// Static for now: deep ink, one warm light source, a faint corridor and film grain.
// The 3D museum replaces it on the museum route in Part 03.
export function MuseumBackground() {
  return (
    <div className="museum-bg" aria-hidden="true">
      <div className="museum-bg__light" />
      <svg className="museum-bg__corridor" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <g stroke="rgb(201 164 106 / 0.10)" strokeWidth="1" fill="none">
          <path d="M800 360 L-200 900 M800 360 L1800 900 M800 360 L300 900 M800 360 L1300 900" />
          <path d="M520 900 V420 A280 280 0 0 1 1080 420 V900" />
          <path d="M640 900 V470 A160 160 0 0 1 960 470 V900" opacity="0.7" />
          <path d="M720 900 V500 A80 80 0 0 1 880 500 V900" opacity="0.45" />
        </g>
      </svg>
      <div className="museum-bg__grain" />
    </div>
  );
}
