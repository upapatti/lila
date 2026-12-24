/** The snake and the peacock, entries 149 and 150. All distances are from the snake's hole, at the foot of the pillar. */
import { type Frac, type Num, add, div, floorBig, mul, nearestRoot, sign, sqrt, sub } from './fraction.ts';

/**
 * Entry 149, in Bhaskara's order. Gives null when the snake starts nearer than the pillar is high: it is home first.
 * When the two are equal, they meet at the hole itself.
 */
export function meeting(pillar: Num, snake: Num) {
  if (sign(pillar) <= 0 || sign(snake) <= 0) throw new RangeError('the pillar and the distance must be more than nothing');
  const square = mul(pillar, pillar);
  const quotient = div(square, snake);
  const remainder = sub(snake, quotient);
  if (sign(remainder) < 0) return null;
  const meets = div(remainder, 2);
  /** Note 4 to 150: what is left of the snake's distance is the path of each. */
  return { square, quotient, remainder, meets, path: sub(snake, meets) };
}

/** The tenth nearest to the square root of x, counted in tenths. */
export function nearestTenth(x: Num): bigint {
  // The nearest t has 2t - 1 not above 20 roots of x, so it needs only the whole part of the root of 400 x.
  const n = floorBig(mul(x, 400)), r = nearestRoot(n);
  return ((r * r > n ? r - 1n : r) + 1n) / 2n;
}

/** Both paths to a point on the ground. The peacock's is the root of a sum, and `exact` is null when that is not a fraction. */
export function paths(pillar: Num, snake: Num, at: Num): { snake: Frac; peacock: { square: Frac; exact: Frac | null; tenths: bigint }; longer: 'snake' | 'peacock' | 'neither' } {
  if (sign(at) < 0 || sign(sub(snake, at)) < 0) throw new RangeError('the point must lie between the hole and the snake');
  const crawl = sub(snake, at), square = add(mul(pillar, pillar), mul(at, at));
  // Squares are compared, never roots, so the answer is exact.
  const more = sign(sub(square, mul(crawl, crawl)));
  return { snake: crawl, peacock: { square, exact: sqrt(square), tenths: nearestTenth(square) }, longer: more > 0 ? 'peacock' : more < 0 ? 'snake' : 'neither' };
}
