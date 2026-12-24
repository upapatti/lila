/** Word by word comparison of two readings. */
export interface Same { same: true; a: string[]; b: string[] }
export interface Clash { same: false; a: string[]; b: string[]; before: string }
export type Part = Same | Clash;

/** Evens out choices the page does not decide: curly or straight quotes, and spaces around signs in a sum or after §. */
export const tidy = (s: string): string => s
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
  .replace(/§ *(?=\d)/g, '§ ')
  .replace(/(?<=[\d)°]) *([×+=]) *(?=[\d(—-])/g, ' $1 ');

/**
 * Paragraph breaks count as words, so a missed break shows up as a difference. A figure is one word, because two
 * readers never describe it alike: it gets one ruling, not one for every phrase.
 */
export const words = (s: string): string[] => tidy(s).trim()
  .replace(/\[Figure:[^\]]*\]/g, (f) => f.replace(/\s+/g, '\0'))
  .replace(/\s*\n\s*/g, ' ¶ ').split(/\s+/).filter(Boolean).map((w) => w.replaceAll('\0', ' '));
export const join = (w: readonly string[]): string => w.join(' ').replace(/ ?¶ ?/g, '\n');

/** Bare lower-case words, for checking a reading against the scan's own text. A long dash separates words. */
export const plainWords = (s: string): string[] => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[—–]/g, ' ').replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);

/**
 * Two words differ only in small ways if they match without accents, case, quote style or closing punctuation.
 * A word holding a digit must match exactly, apart from closing punctuation.
 */
export function close(a: string, b: string): boolean {
  const trim = (w: string) => w.replace(/^[("'‘“[*]+|[)"'’”\].,;:*?!]+$/g, '');
  if (/\d/.test(a + b)) return trim(a) === trim(b) && trim(a) !== '';
  const plain = (w: string) => trim(w).normalize('NFD').replace(/[\u0300-\u036f'’´`-]/g, '').toLowerCase();
  return plain(a) === plain(b) && plain(a) !== '';
}

export function compare(textA: string, textB: string): Part[] {
  const a = words(textA), b = words(textB);
  const long: Uint32Array[] = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) {
    long[i]![j] = close(a[i]!, b[j]!) || a[i] === b[j] ? long[i + 1]![j + 1]! + 1 : Math.max(long[i + 1]![j]!, long[i]![j + 1]!);
  }
  const parts: Part[] = [];
  const push = (same: boolean, x: string[], y: string[], i: number) => {
    const last = parts.at(-1);
    if (last && last.same === same) { last.a.push(...x); last.b.push(...y); return; }
    parts.push(same ? { same: true, a: x, b: y } : { same: false, a: x, b: y, before: a.slice(Math.max(0, i - 5), i).join(' ') });
  };
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && (a[i] === b[j] || close(a[i]!, b[j]!))) { push(true, [a[i]!], [b[j]!], i); i++; j++; }
    else if (j >= b.length || (i < a.length && long[i + 1]![j]! >= long[i]![j + 1]!)) { push(false, [a[i]!], [], i); i++; }
    else { push(false, [], [b[j]!], i); j++; }
  }
  return parts;
}
