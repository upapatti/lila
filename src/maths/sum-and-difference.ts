import { type Frac, type Num, add, div, mul, sign, sub } from './fraction.ts';

/**
 * Entry 55, in its order: the sum with the difference added, and taken away, then both halved.
 * Null when the difference is below zero or more than the sum, because the smaller number would be less than nothing.
 */
export function concurrence(sum: Num, difference: Num) {
  if (sign(sum) <= 0 || sign(difference) < 0 || sign(sub(sum, difference)) < 0) return null;
  const more = add(sum, difference), less = sub(sum, difference);
  return { more, less, larger: div(more, 2), smaller: div(less, 2) };
}

/**
 * Entry 57: the difference of the squares, divided by the difference of the numbers, is their sum. Then entry 55.
 * Null when the numbers don't differ, or when the smaller would be less than nothing.
 */
export function dissimilar(difference: Num, squares: Num) {
  if (sign(difference) <= 0) return null;
  const sum = div(squares, difference), pair = concurrence(sum, difference);
  return pair && { sum, ...pair };
}

export type Close = 'under' | 'on' | 'over';
const against = (x: Num, wanted: Num): Close => (['under', 'on', 'over'] as const)[sign(sub(x, wanted)) + 1]!;

/** A strip cut in two, `first` from its left end, and how far apart the two parts are. */
export function cut(total: Num, first: Num, wanted: Num): { first: Frac; second: Frac; gap: Frac; close: Close } {
  const second = sub(total, first);
  if (sign(first) <= 0 || sign(second) <= 0) throw new RangeError('the cut must be inside the strip');
  const d = sub(first, second), gap = sign(d) < 0 ? sub(0, d) : d;
  return { first: add(first, 0), second, gap, close: against(gap, wanted) };
}

/** Two squares whose sides differ by `difference`, and what is left of the larger when the smaller is taken out. */
export function border(smaller: Num, difference: Num, wanted: Num): { larger: Frac; small: Frac; large: Frac; left: Frac; close: Close } {
  if (sign(smaller) <= 0 || sign(difference) <= 0) throw new RangeError('both squares need a side, and one must be larger');
  const larger = add(smaller, difference), small = mul(smaller, smaller), large = mul(larger, larger), left = sub(large, small);
  return { larger, small, large, left, close: against(left, wanted) };
}
