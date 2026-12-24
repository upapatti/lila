/**
 * Four sides and one diagonal fix a figure, entries 178 to 189: the feet, the heights, the other diagonal and the area.
 * The sides are `Rods` from four-rods.ts. The first diagonal always runs from the top of the left side to the right end of the base.
 * To start from the other diagonal, turn the figure over with `mirrored` first.
 */
import { type Frac, type Num, add, div, mul, sign, sqrt, sub } from './fraction.ts';
import { type Rods, type Shape, fromDiagonal, isFigure, rootsNear } from './four-rods.ts';
import { type TriangleHeight, triangleHeight } from './triangle-height.ts';

const square = (x: Num) => mul(x, x);
const less = (x: Num, y: Num) => sign(sub(x, y)) < 0;
const least = (x: Num, y: Num): Frac => add(less(y, x) ? y : x, 0);

/** A length as its square, which is always exact, and the length itself, which is null when it is not a fraction. */
export interface Length { squared: Frac; exact: Frac | null }
const length = (squared: Num): Length => ({ squared: add(squared, 0), exact: sqrt(squared) });

export interface Cut {
  first: Length;
  /**
   * How far the foot of each height is from the right end of the base, along the first diagonal, times that diagonal. Always exact.
   * Divide by the diagonal for the distance. It is negative when the foot lies past that end, and above first.squared when it lies past the other.
   */
  footTimesFirst: { lower: Frac; upper: Frac };
  /** The distances themselves. Null when the diagonal is not a fraction. */
  feet: { lower: Frac; upper: Frac } | null;
  /** The distance between the two feet, along the first diagonal. */
  gap: Length;
  /** The heights over the first diagonal: `lower` of the triangle with the base, `upper` of the one with the top. */
  lower: Length; upper: Length;
  /** The two heights together. Null when that is not a fraction. */
  span: Frac | null;
  /** The other diagonal (181 and 182). `squared` is null when it is not a fraction. Its square is always `plain` + 2 x the root of `under`. */
  other: { plain: Frac; under: Frac; squared: Frac | null; exact: Frac | null };
  /** Entry 179: the upright from the top of the left side. `left` and `right` are the parts of the base beside it. */
  standing: { left: Frac; right: Frac; height: Length };
  /** Entry 184: the areas of the two triangles, and their sum, which is null when it is not a fraction. */
  areas: { lower: Length; upper: Length; whole: Frac | null };
  /** True when a corner points inwards. The other diagonal then runs outside the figure. All the numbers still hold. */
  dented: boolean;
  /** For `corners` in four-rods.ts. */
  shape: Shape;
}

/** The figure with these sides and this first diagonal, given by its square. Null when there is none, or it lies flat. */
export function cut(r: Rods, firstSquared: Num): Cut | null {
  const s = fromDiagonal(r, firstSquared);
  if (!s) return null;
  const d2 = s.diagonalSquared, first = length(d2);
  const foot = (beside: Num, across: Num) => div(sub(add(d2, square(beside)), square(across)), 2);
  const lowerFoot = foot(r.base, r.left), upperFoot = foot(r.right, r.top);
  // A height is twice the area over the diagonal.
  const lower = length(div(mul(4, s.lowerSquared), d2)), upper = length(div(mul(4, s.upperSquared), d2));
  return {
    first, footTimesFirst: { lower: lowerFoot, upper: upperFoot },
    feet: first.exact && { lower: div(lowerFoot, first.exact), upper: div(upperFoot, first.exact) },
    gap: length(div(square(sub(lowerFoot, upperFoot)), d2)), lower, upper,
    span: lower.exact && upper.exact && add(lower.exact, upper.exact),
    other: { ...s.other, exact: s.other.squared && sqrt(s.other.squared) },
    standing: { left: s.lean, right: sub(r.base, s.lean), height: length(s.heightSquared) },
    areas: { lower: length(s.lowerSquared), upper: length(s.upperSquared), whole: s.area },
    dented: s.dented, shape: s,
  };
}

/**
 * The same figure seen from behind. Its first diagonal is the other one, from the left end of the base to the top of the right side.
 * In a `cut` of it every left and right is swapped too: the feet are measured from the left end of the original base, and
 * `standing` is the upright from the top of the original right side.
 */
export const mirrored = (r: Rods): Rods => ({ base: r.base, right: r.left, top: r.top, left: r.right });

/** The other diagonal to so many decimal places. Say "about" beside it unless `other.exact` is there. */
export const otherNear = ({ other }: Cut, places = 1): Frac =>
  rootsNear([other.squared ?? add(other.plain, mul(2, rootsNear([other.under], places + 8)))], places);
/** The area to so many decimal places. */
export const areaNear = ({ areas }: Cut, places = 1): Frac => rootsNear([areas.lower.squared, areas.upper.squared], places);

/** Entry 180: the diagonal from the upright that stands beside the left side, by its square. The square is null when the segment is not a fraction. The upright must not fall to the left of the base. */
export function diagonalFromHeight(base: Num, left: Num, height: Num): { segment: Length; diagonalSquared: Frac | null } | null {
  if (sign(base) <= 0 || sign(left) <= 0 || sign(height) <= 0) return null;
  const segment = sub(square(left), square(height));
  if (sign(segment) < 0) return null;
  const part = length(segment);
  return { segment: part, diagonalSquared: part.exact && add(square(sub(base, part.exact)), square(height)) };
}

export interface Limits {
  /** The first diagonal is never longer than this. There two sides lie in one line. */
  longest: Frac;
  /** Entry 183: the shorter pair of sides about the other diagonal, which is the longest that one can be. */
  otherLongest: Frac;
  /** Entry 183: the height of the triangle on `otherLongest`, by its square. The verse says the first diagonal can't be shorter. */
  bookShortestSquared: Frac;
  /** Ours: the length the first diagonal really has when the other is stretched to `otherLongest`. Any shorter, and a corner points inwards. */
  shortestSquared: Frac;
}

/** The limits of the first diagonal in a figure with no corner pointing inwards. */
export function limits(r: Rods): Limits | null {
  if (!isFigure([r.base, r.right, r.top, r.left])) return null;
  const longest = least(add(r.base, r.left), add(r.right, r.top));
  const below = add(r.base, r.right), above = add(r.left, r.top), otherLongest = least(below, above);
  // The shorter pair in one line is the base of a triangle, and the first diagonal goes from its top to the place where the pair joins.
  const [part, near, far] = less(above, below) ? [r.left, r.base, r.right] : [r.base, r.left, r.top];
  const x = div(sub(add(square(otherLongest), square(near)), square(far)), mul(2, otherLongest));
  const bookShortestSquared = sub(square(near), square(x));
  return { longest, otherLongest, bookShortestSquared, shortestSquared: add(bookShortestSquared, square(sub(part, x))) };
}

/** Entries 185 and 186: a figure whose top is level with a longer base. Its four sides fix it. Null when they make no such figure. */
export function levelTop(r: Rods): { triangle: TriangleHeight; heightSquared: Frac; firstSquared: Frac; otherSquared: Frac } | null {
  if (!isFigure([r.base, r.right, r.top, r.left])) return null;
  const triangle = triangleHeight(sub(r.base, r.top), r.left, r.right);
  if (!triangle) return null;
  const h2 = triangle.heightSquared;
  return { triangle, heightSquared: h2, firstSquared: add(square(sub(r.base, triangle.leftPart)), h2), otherSquared: add(square(sub(r.base, triangle.rightPart)), h2) };
}
