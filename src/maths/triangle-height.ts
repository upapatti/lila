import { type Frac, type Num, add, div, equal, mul, sign, sqrt, sub } from './fraction.ts';

/** Do these three lengths close into a triangle? Entry 161: not if one is as long as the other two together, or longer. */
export function isTriangle(a: Num, b: Num, c: Num): boolean {
  return [a, b, c].every((x) => sign(x) > 0) && [[a, b, c], [b, c, a], [c, a, b]].every(([x, y, z]) => sign(sub(add(x!, y!), z!)) > 0);
}

export interface TriangleHeight {
  /** The two sides added, and the shorter taken from the longer. */
  sum: Frac; difference: Frac;
  /** Sum times difference, which is the difference of the squares of the sides. */
  product: Frac;
  /** The product divided by the base. */
  quotient: Frac;
  /**
   * The parts of the base, from the foot of the height to the left end and to the right end. They always add up to the base.
   * A part is negative when the foot lies outside the base on its side (166), and nothing when it is at the corner.
   */
  leftPart: Frac; rightPart: Frac;
  footIs: 'inside' | 'corner' | 'outside';
  heightSquared: Frac;
  /** Null when the height is not a fraction. Its square is always exact. */
  height: Frac | null;
  areaSquared: Frac;
  /** Null when the height is not a fraction. */
  area: Frac | null;
}

/**
 * Entries 163 and 164, in their order: the parts of the base, the height and the area of a triangle from its three sides.
 * `left` is the side that meets the left end of the base. Null when there is no such triangle.
 */
export function triangleHeight(base: Num, left: Num, right: Num): TriangleHeight | null {
  if (!isTriangle(base, left, right)) return null;
  const leftLonger = sign(sub(left, right)) >= 0, [long, short] = leftLonger ? [left, right] : [right, left];
  const sum = add(long, short), difference = sub(long, short), product = mul(sum, difference), quotient = div(product, base);
  const small = div(sub(base, quotient), 2), large = div(add(base, quotient), 2);
  const heightSquared = sub(mul(long, long), mul(large, large)), height = sqrt(heightSquared), half = div(base, 2);
  return {
    sum, difference, product, quotient,
    leftPart: leftLonger ? large : small, rightPart: leftLonger ? small : large,
    footIs: sign(small) > 0 ? 'inside' : sign(small) < 0 ? 'outside' : 'corner',
    heightSquared, height,
    areaSquared: mul(mul(half, half), heightSquared), area: height && mul(half, height),
  };
}

/**
 * An upright stands on the line of the base, `foot` to the right of the left end, and each side leans on it from its own end.
 * Gives the square of the height at which each touches. It is negative when that side is too short to reach.
 */
export function leanOn(base: Num, left: Num, right: Num, foot: Num): { left: Frac; right: Frac } {
  const other = sub(base, foot);
  return { left: sub(mul(left, left), mul(foot, foot)), right: sub(mul(right, right), mul(other, other)) };
}

/** Do the two sides meet on the upright, does one touch higher, or can one not reach it? */
export function judge(base: Num, left: Num, right: Num, foot: Num): 'meet' | 'left higher' | 'right higher' | 'left short' | 'right short' | 'both short' {
  const at = leanOn(base, left, right, foot), l = sign(at.left) < 0, r = sign(at.right) < 0;
  if (l || r) return l && r ? 'both short' : l ? 'left short' : 'right short';
  return equal(at.left, at.right) ? 'meet' : sign(sub(at.left, at.right)) > 0 ? 'left higher' : 'right higher';
}
