/** Entries 14 to 16 and 18 to 22: products, squares and square roots found from parts. Every number is whole and exact. */

/** Whole, not negative, and small enough to stay exact when it is multiplied out. */
const whole = (...xs: number[]) => xs.every((x) => Number.isSafeInteger(x) && x >= 0);
const safe = (x: number) => Number.isSafeInteger(x);
const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);

/** Entry 14: multiply by each part of the multiplier, and add. Null if the parts are not whole numbers above 0. */
export function byParts(multiplicand: number, parts: readonly number[]) {
  if (!parts.length || !whole(multiplicand, ...parts) || parts.includes(0)) return null;
  const multiplier = parts.reduce((s, p) => s + p, 0);
  const products = parts.map((p) => multiplicand * p), total = products.reduce((s, p) => s + p, 0);
  return safe(multiplier) && safe(total) ? { multiplier, products, total } : null;
}

/** Entry 14: divide the multiplier by one of its factors, then multiply by the quotient and by the factor. Null if it doesn't divide. */
export function byFactor(multiplicand: number, multiplier: number, factor: number) {
  if (!whole(multiplicand, multiplier, factor) || factor === 0 || multiplier % factor) return null;
  const quotient = multiplier / factor, first = multiplicand * quotient, total = first * factor;
  return safe(first) && safe(total) ? { quotient, first, total } : null;
}

/** The figures of a number with the size of their places: 12 is 1 at 10 and 2 at 1. */
export function places(n: number) {
  if (!whole(n)) throw new RangeError(`not a whole number: ${n}`);
  return [...String(n)].map((d, i, all) => ({ digit: Number(d), place: 10 ** (all.length - 1 - i) }));
}

/** Entry 14: multiply by each figure of the multiplier, and add according to the places. */
export function byDigits(multiplicand: number, multiplier: number) {
  if (!whole(multiplicand, multiplier) || !safe(multiplicand * multiplier)) return null;
  const rows = places(multiplier).map((p) => ({ ...p, product: multiplicand * p.digit }));
  return { rows, total: rows.reduce((s, r) => s + r.product * r.place, 0) };
}

/** Entry 14: change the multiplier by an assumed number, then put the difference right. `change` is -2 for "less two". */
export function byChange(multiplicand: number, multiplier: number, change: number) {
  const easy = multiplier + change, size = Math.abs(change);
  if (!whole(multiplicand, multiplier, easy, size)) return null;
  const exactProduct = BigInt(multiplicand) * BigInt(easy), exactRepair = BigInt(multiplicand) * BigInt(size);
  const exactTotal = change < 0 ? exactProduct + exactRepair : exactProduct - exactRepair;
  if (exactProduct > MAX_SAFE || exactRepair > MAX_SAFE || exactTotal > MAX_SAFE) return null;
  return { easy, product: Number(exactProduct), repair: Number(exactRepair), total: Number(exactTotal) };
}

/** Entry 18: twice the product of two parts, added to the sum of their squares. */
export function squareOfParts(a: number, b: number) {
  if (!whole(a, b)) return null;
  const product = a * b, doubled = 2 * product, squares = a * a + b * b, total = doubled + squares;
  return safe(a + b) && safe(total) ? { product, doubled, squares, total } : null;
}

/** Entry 19: the number less and more an assumed one, multiplied, and the square of the assumed one added. */
export function squareByAssumed(n: number, assumed: number) {
  if (!whole(n, assumed) || assumed > n) return null;
  const less = n - assumed, more = n + assumed, product = less * more, corner = assumed * assumed, total = product + corner;
  return safe(more) && safe(total) ? { less, more, product, corner, total } : null;
}

/** Entry 18: the square of the last figure, then its double times the rest, then the same again without that figure. Values with their places. */
export function squareByDigits(n: number) {
  if (!whole(n) || !safe(n * n)) return null;
  const terms: number[] = [];
  let rest = n;
  for (const { digit, place } of places(n)) {
    const part = digit * place;
    rest -= part;
    terms.push(part * part);
    if (place > 1) terms.push(2 * part * rest);
  }
  return { terms, total: terms.reduce((s, t) => s + t, 0) };
}

export interface RootStep {
  /** The figure of the root, and the size of its place. */
  digit: number; place: number;
  /** Twice the root so far, as it stands in Bhaskara's line: 0, 4, 58. */
  line: number;
  /** The figures the line is divided into: 48, 410. */
  figures: number;
  /** What is taken off, with its places, and what is left after each. */
  strips: number; afterStrips: number; corner: number; left: number;
  /** The line once the double of this figure is noted in it: 4, 58, 594. */
  noted: number;
}
/** Entry 21. `left` is 0 when the number is a square. */
export function squareRoot(n: number): { steps: RootStep[]; root: number; left: number } | null {
  if (!whole(n)) return null;
  const steps: RootStep[] = [];
  let root = 0, left = n;
  for (let place = 10 ** Math.floor((String(n).length - 1) / 2); place >= 1; place /= 10) {
    const line = (2 * root) / (place * 10), figures = Math.floor(left / (place * place * 10));
    // In the first place there is nothing to divide by. After that, a quotient too large leaves no room for its own square.
    let digit = line ? Math.min(9, Math.floor(figures / line)) : 9;
    const taken = (d: number) => 2 * root * d * place + d * place * (d * place);
    while (taken(digit) > left) digit--;
    const part = digit * place, strips = 2 * root * part, corner = part * part, afterStrips = left - strips;
    left = afterStrips - corner;
    root += part;
    steps.push({ digit, place, line, figures, strips, afterStrips, corner, left, noted: (2 * root) / place });
  }
  return { steps, root, left };
}
