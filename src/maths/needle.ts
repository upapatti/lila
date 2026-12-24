/**
 * The crossings inside a four-sided figure, and the needle above it, entries 193 to 200.
 * Each flank is given by its upright: how high its top is, and its link, which is the part of the base between the upright and the flank.
 * A link counts as less than nothing when the flank leans outwards (ours).
 */
import { type Frac, type Num, add, div, mul, sign, sub } from './fraction.ts';
import type { Rods } from './four-rods.ts';
import { cut, mirrored } from './two-diagonals.ts';

export interface Upright { height: Frac; link: Frac; /** The base less the link (195). */ complement: Frac }

/**
 * The two uprights of a figure from its sides and the squares of both diagonals.
 * `rising` is the diagonal from the left end of the base, and `falling` the one from the top of the left side.
 * Null when there is no such figure, the diagonals don't belong together, or an upright is not a fraction.
 */
export function uprights(r: Rods, risingSquared: Num, fallingSquared: Num): { left: Upright; right: Upright } | null {
  const a = cut(r, fallingSquared), b = cut(mirrored(r), risingSquared);
  if (!a || !b || !a.other.squared || sign(sub(a.other.squared, risingSquared)) !== 0) return null;
  const of = ({ standing: s }: typeof a): Upright | null => s.height.exact && { height: s.height.exact, link: s.left, complement: s.right };
  const left = of(a), right = of(b);
  return left && right && { left, right };
}

/** Entries 195 and 196: the parts of an upright and of the diagonal it meets, below their crossing. The diagonal starts at this upright's end of the base, and ends on the top of the other upright. */
export const below = (own: Upright, other: Upright, diagonal: Num): { upright: Frac; diagonal: Frac } => ({
  upright: div(mul(own.link, other.height), other.complement), diagonal: div(mul(own.link, diagonal), other.complement),
});

/** Entry 197: the pole at this upright's end of the base, up to the diagonal carried on. Entry 159 then gives the crossing of the diagonals. */
export const pole = (own: Upright, base: Num): Frac => div(mul(own.height, base), own.complement);

export interface Needle {
  /** The link of the right upright, brought down to the height of the left one. */
  mean: Frac;
  /** The mean and the left link together: the base of a small needle that is as high as the left upright. */
  divisor: Frac;
  /** The parts of the base beside the needle's own upright. */
  left: Frac; right: Frac;
  height: Frac;
}

/** Entries 198 to 200. Null when the flanks are parallel, or meet only under the base. */
export function needle(base: Num, l: Upright, r: Upright): Needle | null {
  if (sign(base) <= 0 || sign(l.height) <= 0 || sign(r.height) <= 0) return null;
  const mean = div(mul(r.link, l.height), r.height), divisor = add(mean, l.link);
  if (sign(divisor) <= 0) return null;
  const share = (x: Num) => div(mul(x, base), divisor);
  return { mean, divisor, left: share(l.link), right: share(mean), height: share(l.height) };
}

/** The last step of 198 to 200: a flank stretched to the tip. */
export function leg(flank: Num, own: Upright, n: Needle): Frac {
  if (sign(flank) <= 0 || sign(own.height) <= 0 || sign(n.height) <= 0) throw new RangeError('needle lengths must be above nothing');
  return div(mul(flank, n.height), own.height);
}

/** Ours: how far apart the stretched flanks are at some height. Below nothing when they have crossed. */
export const gapAt = (base: Num, n: Needle, height: Num): Frac => div(mul(base, sub(n.height, height)), n.height);

/** Ours: the needle's height when one flank slides along, without turning, until the base is `shorter`. */
export const heightOn = (shorter: Num, l: Upright, n: Needle): Frac => div(mul(l.height, shorter), n.divisor);

/** Ours: how far the sliding flank passes from the top of the other one, at that height. Below nothing when it has gone too far. */
export const missAt = (shorter: Num, n: Needle): Frac => sub(shorter, n.divisor);

/** Ours: how many times as large as the small needle, which stands on the divisor, the needle on this base is. */
export const timesAsLarge = (base: Num, n: Needle): Frac => div(base, n.divisor);
