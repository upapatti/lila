/** Four rods hinged at the ends, entries 161, 162 and 167 to 172: the sides stay, the area does not. */
import { type Frac, type Num, add, div, floorBig, frac, mul, nearestRoot, sign, sqrt, sub, toNumber } from './fraction.ts';

const square = (x: Num) => mul(x, x);
const total = (xs: readonly Num[]) => xs.reduce<Frac>((s, x) => add(s, x), frac(0));

/** Entry 161: straight sides make a figure only if each is shorter than all the others together. */
export function isFigure(sides: readonly Num[]): boolean {
  const all = total(sides);
  return sides.length > 2 && sides.every((s) => sign(s) > 0 && sign(sub(all, mul(s, 2))) > 0);
}

/**
 * Entry 167, the rule of the ancients, for three or four sides. Half the sum is put in four places and the sides are taken away.
 * With three sides nothing is taken from the fourth place (note 2). Null when there is no such figure.
 */
export function oldRule(sides: readonly Num[]) {
  if (sides.length > 4 || !isFigure(sides)) return null;
  const sum = total(sides), half = div(sum, 2), left = [0, 1, 2, 3].map((i) => sub(half, sides[i] ?? 0));
  const product = left.reduce<Frac>((p, x) => mul(p, x), frac(1));
  return { sum, half, left, product, /** Null when the product has no exact root. */ area: sqrt(product) };
}

/** The four sides in order round the figure. `left` and `right` stand on the ends of the base, and `top` joins them. */
export interface Rods { base: Num; right: Num; top: Num; left: Num }
export const sidesOf = (r: Rods) => [r.base, r.right, r.top, r.left] as const;

/** Sixteen times the square of the area of a triangle, from the squares of its sides (entries 163 and 164). It is negative when the sides don't meet. */
const sixteen = (a2: Num, b2: Num, c2: Num): Frac => sub(mul(4, mul(a2, b2)), square(sub(add(a2, b2), c2)));

/** The sign of u times the root of p, and v times the root of q, added together. */
function signOfSum(u: Frac, p: Frac, v: Frac, q: Frac): number {
  const a = sign(u), b = sign(v);
  return a === b || !b ? a : !a ? b : sign(sub(mul(square(u), p), mul(square(v), q))) * a;
}

export interface Shape {
  /** The far end of the left rod: how far it is to the right of the base's left end, and the square of its height over the base. */
  lean: Frac; heightSquared: Frac;
  /** The square of the diagonal from that end to the right end of the base. */
  diagonalSquared: Frac;
  /** The square of the other diagonal is `plain` + 2 x the root of `under`. It is a fraction only when `under` has a root. */
  other: { plain: Frac; under: Frac; squared: Frac | null };
  /** The squares of the areas of the triangles on the two sides of the diagonal: under it, with the base, and over it, with the top. */
  lowerSquared: Frac; upperSquared: Frac;
  /** The two triangles together. Null when that is not a fraction. */
  area: Frac | null;
  /** The square of the area, which can be a fraction when the area is not. */
  areaSquared: Frac | null;
  /** True when a corner points inwards. The areas are still right. */
  dented: boolean;
}

/**
 * The four rods with that diagonal, given by its square. It runs from the top of the left rod to the right end of the base.
 * Crossed figures, and dented ones with this diagonal outside, are never returned.
 * The figure lies on both sides of the diagonal. Null when they can't reach, or lie flat.
 */
export function fromDiagonal(r: Rods, diagonalSquared: Num): Shape | null {
  if (!isFigure(sidesOf(r)) || sign(diagonalSquared) <= 0) return null;
  const d2 = add(diagonalSquared, 0), [b, c, t, l] = sidesOf(r).map(square) as [Frac, Frac, Frac, Frac];
  const lower = sixteen(b, l, d2), upper = sixteen(c, t, d2);
  if (sign(lower) <= 0 || sign(upper) <= 0) return null;
  const lean = div(sub(add(b, l), d2), mul(2, r.base));
  // Each triangle has a foot on the diagonal, counted from its right end, and a height over it. The other diagonal spans both.
  // Four times the diagonal squared times the square of a height is sixteen times the square of the area.
  const lowerHeight = div(lower, mul(4, d2)), upperHeight = div(upper, mul(4, d2));
  const feet = div(square(sub(sub(b, l), sub(c, t))), mul(4, d2));
  const plain = add(feet, add(lowerHeight, upperHeight)), under = mul(lowerHeight, upperHeight), root = sqrt(under);
  const lowerSquared = div(lower, 16), upperSquared = div(upper, 16), p = sqrt(lowerSquared), q = sqrt(upperSquared), both = sqrt(mul(lowerSquared, upperSquared));
  // The line of the other diagonal crosses the first one between its ends, unless a corner points inwards.
  const inward = (foot: Frac, otherFoot: Frac) => signOfSum(foot, upper, otherFoot, lower) < 0;
  return {
    lean, heightSquared: sub(l, square(lean)), diagonalSquared: d2,
    other: { plain, under, squared: root && add(plain, mul(2, root)) },
    lowerSquared, upperSquared,
    area: p && q && add(p, q), areaSquared: both && add(add(lowerSquared, upperSquared), mul(2, both)),
    dented: inward(add(d2, sub(b, l)), add(d2, sub(c, t))) || inward(add(d2, sub(l, b)), add(d2, sub(t, c))),
  };
}

/** The four rods pushed until the far end of the left one is `lean` to the right of the base's left end. */
export const pushed = (r: Rods, lean: Num): Shape | null =>
  fromDiagonal(r, sub(add(square(r.base), square(r.left)), mul(mul(2, r.base), lean)));

/** Ours: the lean that holds the largest area. There opposite corners make up two right angles, and the old rule is exact. */
export function largest(r: Rods): Shape | null {
  if (!isFigure(sidesOf(r))) return null;
  const [b, c, t, l] = sidesOf(r).map(square) as [Frac, Frac, Frac, Frac];
  return pushed(r, div(mul(r.left, sub(add(b, l), add(c, t))), mul(2, add(mul(r.base, r.left), mul(r.right, r.top)))));
}


const TEN12 = 10n ** 12n;
/** The sum of some square roots, to so many decimal places. Say "about" beside it. */
export function rootsNear(squares: readonly Num[], places = 1): Frac {
  if (!Number.isSafeInteger(places) || places < 0) throw new RangeError('places must be a whole number');
  const scale = places > 8 ? 10n ** BigInt(places + 4) : TEN12;
  const sum = total(squares.map((x) => { const { n, d } = add(x, 0); return frac(nearestRoot(n * d * scale * scale), d * scale); }));
  const unit = 10n ** BigInt(places);
  return frac(floorBig(add(mul(sum, unit), frac(1, 2))), unit);
}

export type Spot = readonly [number, number];
/** For drawing only. The corners with the base's left end at 0, 0 and up as positive: both ends of the base, then the far ends of the right and left rods. */
export function corners(r: Rods, s: Shape): { baseLeft: Spot; baseRight: Spot; topRight: Spot; topLeft: Spot } {
  const base = toNumber(r.base), x = toNumber(s.lean), y = Math.sqrt(toNumber(s.heightSquared)), d2 = toNumber(s.diagonalSquared);
  // From the base's right end along the diagonal to the foot, then square to it, away from the base.
  const along = (d2 + toNumber(r.right) ** 2 - toNumber(r.top) ** 2) / (2 * d2), out = (2 * Math.sqrt(toNumber(s.upperSquared))) / d2;
  const dx = x - base, dy = y;
  return { baseLeft: [0, 0], baseRight: [base, 0], topRight: [base + dx * along + dy * out, dy * along - dx * out], topLeft: [x, y] };
}
