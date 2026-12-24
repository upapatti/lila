/** Entries 139 to 146: right triangles whose three lengths are all exact. `null` always means that there is no triangle. */
import { type Num, add, div, mul, sign, sub } from './fraction.ts';

const square = (x: Num) => mul(x, x);
const above = (...all: Num[]) => { for (const x of all) if (sign(x) <= 0) throw new RangeError('the numbers must be more than zero'); };

/** Entry 145: any two picks. The order doesn't matter. With equal picks the side is 0, so `flat` says that there is no triangle. */
export function fromPicks(p: Num, q: Num) {
  above(p, q);
  const [larger, smaller] = sign(sub(p, q)) >= 0 ? [add(p, 0), add(q, 0)] : [add(q, 0), add(p, 0)];
  const a = square(larger), b = square(smaller), product = mul(larger, smaller), side = sub(a, b);
  return { larger, smaller, a, b, product, upright: mul(2, product), side, hypotenuse: add(a, b), flat: sign(side) === 0 };
}

/** The small triangle in the notes to 139 and 142. It is entry 145 with a pick of 1 for the second number. */
export const small = (pick: Num) => fromPicks(pick, 1);

/** Entry 139: a side is given. The pick must be more than 1, or the rule divides by zero or by less than nothing. */
export function bySide(side: Num, pick: Num) {
  above(side, pick);
  const twice = mul(2, pick), product = mul(side, twice), divisor = sub(square(pick), 1);
  if (sign(divisor) <= 0) return { twice, product, divisor, found: null };
  const upright = div(product, divisor), both = mul(upright, pick);
  return { twice, product, divisor, found: { upright, both, hypotenuse: sub(both, side) } };
}

/** Entry 140: a side is given, and the pick is how much longer the hypotenuse is than the upright. It must be less than the side. */
export function bySquare(side: Num, pick: Num) {
  above(side, pick);
  const squared = square(side), sum = div(squared, pick), upright = div(sub(sum, pick), 2);
  return sign(upright) <= 0 ? null : { squared, sum, upright, hypotenuse: div(add(sum, pick), 2) };
}

/** Entry 142: the hypotenuse is given. A pick of 1 leaves no side. */
export function byHypotenuse(hypotenuse: Num, pick: Num) {
  above(hypotenuse, pick);
  const doubled = mul(2, hypotenuse), product = mul(doubled, pick), divisor = add(square(pick), 1);
  const upright = div(product, divisor), both = mul(upright, pick), gap = sub(both, hypotenuse);
  return { doubled, product, divisor, upright, both, side: sign(gap) < 0 ? sub(0, gap) : gap };
}

/** Entry 144: the same by another way. The names of the two legs change places. */
export function byQuotient(hypotenuse: Num, pick: Num) {
  above(hypotenuse, pick);
  const quotient = div(mul(2, hypotenuse), add(square(pick), 1)), gap = sub(hypotenuse, quotient);
  return { quotient, upright: sign(gap) < 0 ? sub(0, gap) : gap, side: mul(quotient, pick) };
}

/** Every pair of whole picks up to `most`, the smaller first, for which one length is `wanted`. */
export function picksFor(length: 'side' | 'upright' | 'hypotenuse', wanted: number, most: number) {
  const out: [number, number][] = [];
  for (let b = 1; b <= most; b++) for (let a = b + 1; a <= most; a++) if (sign(sub(fromPicks(a, b)[length], wanted)) === 0) out.push([b, a]);
  return out;
}
