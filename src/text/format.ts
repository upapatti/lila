/** Turns the checked text into HTML. It only sets the marks of the reading rules in docs/TRANSCRIBE.md; it never changes a word. */
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Fractions stacked, and a minus sign for a hyphen before a number or between two. */
export const numbers = (s: string): string => escape(s)
  .replace(/(^|[\s[(])-(?=\d)/g, '$1−')
  .replace(/(?<=\d) - (?=\d)/g, ' − ')
  .replace(/(?<![\d/])(\d+)\/(\d+)(?![\d/])/g, '<span class="frac" aria-hidden="true"><span>$1</span><span>$2</span></span><span class="sr">$1/$2</span>');

/** `[1 / 7 / 5]` is a column of numbers; `[in the known parcels]` is only Colebrooke's brackets. */
const isColumn = (inside: string) => /^\s*\/ | \/ | \/\s*$/.test(inside);
const column = (inside: string) => {
  const cells = inside.split(/(?:^|\s)\/(?=\s|$)/).map((c) => c.trim());
  return `<span class="column"><span class="sr">column: </span>${cells.map((c) => `<span>${c ? numbers(c) : '<span class="sr">blank</span>&nbsp;'}</span>`).join('<span class="sr">, </span>')}</span>`;
};

export const line = (s: string): string => s.split(/(\[[^\]]*\])/).map((part) => {
  if (!part.startsWith('[') || !part.endsWith(']')) return numbers(part);
  const inside = part.slice(1, -1);
  if (inside.startsWith('Figure:')) return `<span class="drawing"><b>Drawing in the book:</b> ${numbers(inside.slice(7).trim())}</span>`;
  return isColumn(inside) ? column(inside) : numbers(part);
}).join('');

export const paragraphs = (s: string): string => s.split('\n').map((p) => `<p>${line(p)}</p>`).join('');

/** The first few paragraphs of a passage, word for word. */
export const opening = (s: string, count: number): string => {
  const all = s.split('\n');
  if (!Number.isInteger(count) || count < 1 || count > all.length) throw new RangeError(`${count} of ${all.length} paragraphs`);
  return all.slice(0, count).join('\n');
};

/** A verse with a new line after each half. */
export const verseLines = (s: string): string => escape(s).replace(/([।॥]\]?) (?![०-९\]])/g, '$1<br />');
