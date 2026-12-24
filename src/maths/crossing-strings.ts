/** Two upright bamboos, with a string from the foot of each to the tip of the other. Entries 159 and 160. */
import { type Frac, type Num, add, div, mul, sign, sub } from './fraction.ts';

const positive = (...lengths: Num[]) => { if (lengths.some((x) => sign(x) <= 0)) throw new RangeError('every length must be more than nothing'); };

/** Entry 159, first half: the product of the heights divided by their sum. The ground is not needed. */
export function crossing(left: Num, right: Num): { product: Frac; sum: Frac; height: Frac } {
  positive(left, right);
  const product = mul(left, right), sum = add(left, right);
  return { product, sum, height: div(product, sum) };
}

/** Entry 159, second half: the ground on each side of the crossing. Each part is the one beside that bamboo. */
export function groundParts(left: Num, right: Num, ground: Num): { left: Frac; right: Frac } {
  positive(left, right, ground);
  const sum = add(left, right);
  return { left: div(mul(left, ground), sum), right: div(mul(right, ground), sum) };
}

/** The proof at the end of 160: on the whole ground a bamboo is the upright, so what is the upright on the far part? Once for each bamboo. */
export function byProportion(left: Num, right: Num, ground: Num): { fromLeft: Frac; fromRight: Frac } {
  const parts = groundParts(left, right, ground);
  return { fromLeft: div(mul(left, parts.right), ground), fromRight: div(mul(right, parts.left), ground) };
}

/** Where a guess lies against the crossing: -1 below, 0 on it, 1 above. */
export const against = (left: Num, right: Num, guess: Num): -1 | 0 | 1 => sign(sub(guess, crossing(left, right).height));
