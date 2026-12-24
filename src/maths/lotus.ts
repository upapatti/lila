import { type Frac, type Num, add, div, floorBig, mul, nearestRoot, sign, sqrt, sub } from './fraction.ts';

const lengths = (...all: Num[]) => { if (all.some((x) => sign(x) <= 0)) throw new RangeError('every length must be more than nothing'); };

/**
 * Entry 151, in its order: the upright and the hypotenuse from the side and their difference.
 * For the lotus of 153 these are the depth, the stalk, the distance and the height above the water.
 * Gives null when the side is not more than the difference, because no upright is left.
 */
export function lotus(above: Num, side: Num) {
  lengths(above, side);
  if (sign(sub(side, above)) <= 0) return null;
  const squared = mul(side, side), sum = div(squared, above);
  const less = sub(sum, above), more = add(sum, above);
  return { squared, sum, less, depth: div(less, 2), more, stalk: div(more, 2) };
}

/** How far from its place a lotus goes under in water of a given depth, by entry 135. `hundredths` is the nearest whole number of them. */
export function reach(depth: Num, above: Num): { squared: Frac; exact: Frac | null; hundredths: number } {
  lengths(depth, above);
  const stalk = add(depth, above), squared = mul(add(stalk, depth), above);
  const large = mul(squared, 10000), near = nearestRoot(floorBig(large));
  // The part that floor drops can carry the root past the half.
  const past = sign(sub(mul(large, 4), (2n * near + 1n) ** 2n)) > 0;
  return { squared, exact: sqrt(squared), hundredths: Number(near) + (past ? 1 : 0) };
}

/** Does a guessed depth take the lotus under before the mark, at it, or beyond it? Compares squares, so it is exact. */
export function judge(depth: Num, above: Num, side: Num): 'shallow' | 'exact' | 'deep' {
  lengths(side);
  return (['shallow', 'exact', 'deep'] as const)[sign(sub(reach(depth, above).squared, mul(side, side))) + 1]!;
}
