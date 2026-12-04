/** 29_400 → "00:30" (rounded up, so the countdown never shows 00:00 early). */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** 12.4 → "00:12" for media timecodes. */
export function formatTimecode(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** French thousands separator: 200000 → "200 000" (narrow no-break space). */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat('fr-FR').format(n);
}
