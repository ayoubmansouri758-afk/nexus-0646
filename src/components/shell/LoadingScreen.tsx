// Shown only while a lazy route chunk is actually loading. No artificial delay.
export function LoadingScreen() {
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="loading__ring" aria-hidden="true" />
      <span>Ouverture du musée…</span>
    </div>
  );
}
