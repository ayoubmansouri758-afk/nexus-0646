// French typography for copy written with plain spaces.
// Narrow no-break space (U+202F) before ; ! ? » and after «, no-break space (U+00A0) before :.
// Data files are written naturally and passed through `fr()` once, at module load.

const NNBSP = ' ';
const NBSP = ' ';

export function fr(text: string): string {
  return text
    .replace(/ ([;!?»])/g, `${NNBSP}$1`)
    .replace(/« /g, `«${NNBSP}`)
    .replace(/ :/g, `${NBSP}:`)
    .replace(/'/g, '’');
}

/** Decimal comma for display: 1.28 → "1,28". */
export function frDecimal(n: number, digits = 2): string {
  return n.toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
