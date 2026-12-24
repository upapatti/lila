/**
 * Two shadows of one stick, known only by how much they differ and how much their slanting lines do: entries 238 and 239.
 * A slanting line goes from the top of the stick to the tip of a shadow. All lengths of one call are in the same unit.
 */
import { type Frac, type Num, add, div, frac, mul, sign, sqrt, sub } from './fraction.ts';
import { diagonal, nearRoot } from './triangle.ts';

/** The stick, and by how much the longer shadow and its slanting line exceed the shorter ones. */
export interface Differences { stick: Num; shadows: Num; slants: Num }

/**
 * Entry 238, step by step. 19² − 13² = 192, 576 ÷ 192 = 3, one more is 4, its root 2, and 2 × 13 = 26, the sum of the shadows (239).
 * Then the difference of the shadows is added to that product and taken from it, 26 − 19 and not 19 − 26, and both are halved (D9).
 * 576 is the square of twice the stick, for a stick of 12.
 * Null when the shadows don't differ by more than the slanting lines: no stick has such shadows.
 * `found` is null when the root is not a fraction. A `short` below nothing is a shadow on the other side of the stick.
 */
export function twoShadows({ stick, shadows, slants }: Differences) {
  if ([stick, shadows, slants].some((x) => sign(x) <= 0)) throw new RangeError('every length must be more than nothing');
  const between = sub(mul(shadows, shadows), mul(slants, slants));
  if (sign(between) <= 0) return null;
  const four = mul(4, mul(stick, stick)), quotient = div(four, between), more = add(quotient, 1), root = sqrt(more);
  return { four, between, quotient, more, found: root && shadowsFrom(root, shadows, slants) };
}
/** The end of the rule: the root times the difference of the slanting lines is the sum of the shadows. Times the difference of the shadows, it is the sum of the slanting lines. */
function shadowsFrom(root: Frac, shadows: Num, slants: Num) {
  const sum = mul(root, slants), slantSum = mul(root, shadows);
  return {
    root, sum, slantSum,
    long: div(add(sum, shadows), 2), short: div(sub(sum, shadows), 2),
    longSlant: div(add(slantSum, slants), 2), shortSlant: div(sub(slantSum, slants), 2),
  };
}

/**
 * The rule the other way round, with the stick left out at first. 19 times both shadows is 13 times both lines,
 * so both shadows are some `number` of 13s, and both lines the same number of 19s. Every number gives the two differences, each with a stick of its own.
 * The square of twice that stick is number² − 1 times 19² − 13². At a number of 1 the long line is as long as its shadow, and there is no stick.
 * Null for a number of 1 or less, and when the shadows don't differ by more than the slanting lines. The `short` shadow is above nothing only for a number above shadows ÷ slants.
 */
export function fromNumber(number: Num, shadows: Num, slants: Num) {
  if ([number, shadows, slants].some((x) => sign(x) <= 0)) throw new RangeError('every length must be more than nothing');
  const between = sub(mul(shadows, shadows), mul(slants, slants)), tiles = sub(mul(number, number), 1);
  if (sign(between) <= 0 || sign(tiles) <= 0) return null;
  const four = mul(tiles, between), square = div(four, 4);
  return { ...shadowsFrom(add(number, 0), shadows, slants), between, tiles, four, square, stick: sqrt(square), nearStick: nearRoot(square, 1e6).value };
}

/** A slanting line. The near root is very fine: with 11 and 7, the lines of shadows 8 and 19 differ by 8.04999995, which must not be rounded up. */
function slanting(shadow: Num, stick: Num) {
  if (sign(stick) <= 0) throw new RangeError('every length must be more than nothing');
  const s = sign(shadow) < 0 ? sub(0, shadow) : add(shadow, 0);
  if (sign(s) === 0) {
    const h = add(stick, 0), h2 = mul(h, h), zero = frac(0);
    return { sideSquared: zero, uprightSquared: h2, sumOfSquares: h2, twiceProduct: zero, difference: h, differenceSquared: h2, sum: h2, exact: h as Frac | null, near: nearRoot(h2, 1e12) };
  }
  const d = diagonal(s, stick);
  return { ...d, near: nearRoot(d.sum, 1e12) };
}

/** Two shadows that differ by `shadows`, the shorter one being `short`, with their slanting lines: exact where they are fractions, and near ones for the rest. */
export function pair(stick: Num, shadows: Num, short: Num) {
  if (sign(stick) <= 0) throw new RangeError('every length must be more than nothing');
  if (sign(shadows) <= 0) throw new RangeError('the shadows must differ');
  const long = add(short, shadows), a = slanting(long, stick), b = slanting(short, stick);
  const near = sub(a.exact ?? a.near.value, b.exact ?? b.near.value);
  return { long, short: add(short, 0), longSlant: a, shortSlant: b, gap: a.exact && b.exact ? near : null, nearGap: near };
}

/** Do the slanting lines of this pair differ by less than `slants` (-1), by as much (0) or by more (1)? Decided by squares, without a near root. */
export function against(stick: Num, shadows: Num, short: Num, slants: Num): -1 | 0 | 1 {
  if (sign(slants) <= 0) throw new RangeError('every length must be more than nothing');
  const { longSlant, shortSlant } = pair(stick, shadows, short), h = mul(slants, slants);
  // √A against h + √B, so A − h² − B against 2h√B.
  const left = sub(sub(longSlant.sumOfSquares, h), shortSlant.sumOfSquares);
  if (sign(left) < 0) return -1;
  return sign(sub(mul(left, left), mul(4, mul(h, shortSlant.sumOfSquares))));
}
