import { type Frac, type Num, add, div, mul, sign, sqrt, sub } from './fraction.ts';

/** What is known besides the diagonal: the two legs together, or the longer less the shorter. */
export type Known = 'sum' | 'difference';

/**
 * Entries 156 to 158, in the book's order: twice the square of the diagonal, less the square of the given number, then
 * the root. The root is the other of the two, so the sum is always the larger of the given number and the root.
 * `why` says why there is no triangle. Without it, a root of null means that the root is not a fraction.
 */
export function legs(diagonal: Num, given: Num, known: Known) {
  if (sign(diagonal) <= 0) throw new RangeError('the diagonal must be longer than nothing');
  if (sign(given) < 0) throw new RangeError('the given number can’t be less than nothing');
  const square = mul(diagonal, diagonal), twice = mul(square, 2), givenSquare = mul(given, given), rest = sub(twice, givenSquare);
  const past = sign(sub(given, diagonal));
  const why = known === 'sum' ? (past <= 0 ? 'small' : sign(rest) < 0 ? 'large' : null) : past >= 0 ? 'large' : null;
  const root = sqrt(rest);
  if (why || !root) return { square, twice, givenSquare, rest, why, root, found: null };
  const [sum, difference]: [Num, Num] = known === 'sum' ? [given, root] : [root, given];
  const less = sub(sum, difference), more = add(sum, difference);
  return { square, twice, givenSquare, rest, why, root, found: { less, more, shorter: div(less, 2) as Frac, longer: div(more, 2) as Frac } };
}

/** With these two legs, how do their ends stand for a diagonal of this length? */
export function judge(diagonal: Num, side: Num, upright: Num): 'close' | 'fits' | 'far' {
  const s = sign(sub(add(mul(side, side), mul(upright, upright)), mul(diagonal, diagonal)));
  return s < 0 ? 'close' : s > 0 ? 'far' : 'fits';
}
