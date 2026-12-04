import { useToast } from '../../stores/useToast';

export function ToastRegion() {
  const toasts = useToast((s) => s.toasts);
  const dismiss = useToast((s) => s.dismiss);
  return (
    <div className="toasts" role="status" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => (
        <p key={t.id} className="toast glass-brass">
          <span>{t.text}</span>
          <button type="button" className="toast__close" aria-label="Fermer le message" onClick={() => dismiss(t.id)}>
            ×
          </button>
        </p>
      ))}
    </div>
  );
}
