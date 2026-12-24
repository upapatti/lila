import { type Frac, type Num, add, div, frac, mul, nearestRoot, sign, sqrt, sub } from './fraction.ts';

/**
 * Entry 138: a near root of a fraction. `big` is the root of the large square number, 100 in the book.
 * The root of the product is taken to the nearest whole number, as the printed 3677 requires,
 * so the answer is never out by more than 1 / (2 x denominator x big).
 */
export function nearRoot(x: Num, big = 100): { product: bigint; enlarged: bigint; root: bigint; divisor: bigint; value: Frac; within: Frac } {
  if (!Number.isSafeInteger(big) || big < 1) throw new RangeError('scale must be a positive whole number');
  const { n, d } = add(x, 0);
  if (n < 0n) throw new RangeError('root of a negative number');
  const b = BigInt(big);
  const product = n * d, enlarged = product * b * b, root = nearestRoot(enlarged), divisor = d * b;
  return { product, enlarged, root, divisor, value: frac(root, divisor), within: frac(1n, 2n * divisor) };
}

const gap = (x: Num, y: Num): Frac => { const d = sub(x, y); return sign(d) < 0 ? sub(0, d) : d; };

/** Entries 134 and 135: the diagonal, by both ways of finding the sum of the squares. */
export function diagonal(side: Num, upright: Num) {
  if (sign(side) <= 0 || sign(upright) <= 0) throw new RangeError('the legs must be longer than nothing');
  const sideSquared = mul(side, side), uprightSquared = mul(upright, upright);
  const twiceProduct = mul(mul(side, upright), 2);
  const difference = gap(side, upright), differenceSquared = mul(difference, difference);
  const sum = add(twiceProduct, differenceSquared);
  return { sideSquared, uprightSquared, sumOfSquares: add(sideSquared, uprightSquared), twiceProduct, difference, differenceSquared, sum, exact: sqrt(sum), near: nearRoot(sum) };
}

/** Entries 134 and 135: a leg from the diagonal and the other leg, as sum times difference. */
export function leg(diagonal: Num, other: Num) {
  if (sign(other) <= 0 || sign(sub(diagonal, other)) <= 0) throw new RangeError('the diagonal must be the longest side');
  const sum = add(diagonal, other), difference = sub(diagonal, other), product = mul(sum, difference);
  return { sum, difference, product, exact: sqrt(product) };
}

/** Vija-ganita 146, first argument: the perpendicular cuts the hypotenuse into two segments. Needs an exact hypotenuse. */
export function perpendicular(side: Num, upright: Num) {
  const hypotenuse = diagonal(side, upright).exact;
  if (!hypotenuse) return null;
  return {
    hypotenuse,
    bySide: div(mul(side, side), hypotenuse),
    byUpright: div(mul(upright, upright), hypotenuse),
    height: div(mul(side, upright), hypotenuse),
  };
}

/** Is a guessed diagonal, in tenths, short, long, exact, or the nearest tenth to one with no exact tenth? */
export function judge(tenths: number, side: number, upright: number): 'short' | 'long' | 'exact' | 'nearest' {
  if (!Number.isFinite(side) || !Number.isFinite(upright) || side <= 0 || upright <= 0) throw new RangeError('the legs must be longer than nothing');
  if (!Number.isFinite(tenths) || tenths < 0) throw new RangeError('a guess cannot be below nothing');
  if (Number.isSafeInteger(tenths) && Number.isSafeInteger(side) && Number.isSafeInteger(upright)) {
    const s = BigInt(side), u = BigInt(upright), t2 = 2n * BigInt(tenths), true4 = 400n * (s * s + u * u);
    if (t2 * t2 === true4) return 'exact';
    if (t2 > 0n && (t2 - 1n) ** 2n < true4 && true4 < (t2 + 1n) ** 2n) return 'nearest';
    return t2 * t2 < true4 ? 'short' : 'long';
  }
  const true4 = 400 * (side * side + upright * upright), twice = 2 * tenths;
  if (twice * twice === true4) return 'exact';
  if (twice > 0 && (twice - 1) ** 2 < true4 && true4 < (twice + 1) ** 2) return 'nearest';
  return twice * twice < true4 ? 'short' : 'long';
}

export type Point = readonly [number, number];
export interface Portion { points: Point[]; move: Point }

/**
 * Vija-ganita 146-147. The square on the hypotenuse as four triangles and a small square, drawn so that the
 * legs run straight across and up. Moving two triangles by `move` gives the squares of the two legs, side by side.
 * The legs are taken as short and long, since either may be called the side (entry 133).
 */
export function portions(side: number, upright: number) {
  if (!Number.isFinite(side) || !Number.isFinite(upright) || side <= 0 || upright <= 0) throw new RangeError('the legs must be longer than nothing');
  const s = Math.min(side, upright), l = Math.max(side, upright), still: Point = [0, 0];
  const triangles: Portion[] = [
    { points: [[0, 0], [l, s], [0, s]], move: [-s, l] },
    { points: [[l, s], [l - s, s + l], [l - s, s]], move: still },
    { points: [[l - s, s + l], [-s, l], [l - s, l]], move: still },
    { points: [[-s, l], [0, 0], [0, l]], move: [l, s] },
  ];
  return {
    short: s,
    long: l,
    triangles,
    inner: { points: [[0, s], [l - s, s], [l - s, l], [0, l]] as Point[], side: l - s },
    /** Lower left corners of the two squares that result. */
    shortSquare: [-s, l] as Point,
    longSquare: [0, s] as Point,
  };
}
