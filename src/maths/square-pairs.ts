/** Entries 59 to 61: pairs of numbers whose squares, added or subtracted, less one, are squares again. */
import { type Frac, type Num, add, div, frac, mul, sign, sqrt, sub } from './fraction.ts';

export type Recipe = 1 | 2 | 3;
/** What is done to the last number, in the order of the rule. `pick` starts again from the pick. */
export type Op = 'pick' | 'square' | 'fourth' | 'cube' | 'times8' | 'less1' | 'half' | 'byPick' | 'double' | 'under1' | 'plusPick' | 'plus1' | 'one';
export interface Line { op: Op; value: Frac }
const square = (x: Num) => mul(x, x);

/** The numbers in the order the rule names them, with the working for each. Recipes 1 and 2 are entry 59, and 3 is entry 61. */
export function recipe(which: Recipe, pick: Num) {
  const n = add(pick, 0);
  if (sign(n) <= 0) throw new RangeError('the pick must be more than zero');
  const lines = (start: Line[], ...ops: [Op, (x: Frac) => Frac][]) => {
    for (const [op, f] of ops) start.push({ op, value: f(start.at(-1)!.value) });
    return start;
  };
  const from: Line[] = [{ op: 'pick', value: n }];
  let one: Line[], two: Line[];
  if (which === 1) {
    one = lines(from, ['square', square], ['times8', (x) => mul(x, 8)], ['less1', (x) => sub(x, 1)], ['half', (x) => div(x, 2)], ['byPick', (x) => div(x, n)]);
    two = lines([{ op: 'square', value: square(one.at(-1)!.value) }], ['half', (x) => div(x, 2)], ['plus1', (x) => add(x, 1)]);
  } else if (which === 2) {
    one = lines(from, ['double', (x) => mul(x, 2)], ['under1', (x) => div(1, x)], ['plusPick', (x) => add(x, n)]);
    two = [{ op: 'one', value: frac(1) }];
  } else {
    one = lines(from, ['square', square], ['fourth', square], ['times8', (x) => mul(x, 8)], ['plus1', (x) => add(x, 1)]);
    two = lines([{ op: 'cube', value: mul(square(n), n) }], ['times8', (x) => mul(x, 8)]);
  }
  const first = one.at(-1)!.value, second = two.at(-1)!.value;
  // The larger is the one that the 1 is added to, or the one that is not 1.
  const [larger, smaller] = which === 1 ? [second, first] : [first, second];
  return { one, two, first, second, larger, smaller };
}

/** The two checks. A root is null when the result is not the square of a whole number or fraction. */
export function check(larger: Num, smaller: Num) {
  const a = square(larger), b = square(smaller);
  const added = sub(add(a, b), 1), taken = sub(sub(a, b), 1);
  const addedRoot = sqrt(added), takenRoot = sqrt(taken);
  return { a, b, added, taken, addedRoot, takenRoot, both: addedRoot !== null && takenRoot !== null };
}

/**
 * Note 1 to entry 61: the larger number's square is 1 and two more squares, and twice the product of their roots is
 * the smaller number's square. These are the two roots, the longer first.
 */
export function roots(which: Recipe, pick: Num) {
  const n = add(pick, 0), nn = square(n);
  const over = sub(mul(nn, 8), 1), size = sign(over) < 0 ? sub(0, over) : over;
  const [p, q] = which === 1 ? [size, div(size, mul(nn, 8))] : which === 2 ? [n, div(1, mul(n, 2))] : [mul(square(nn), 8), mul(nn, 4)];
  return sign(sub(p, q)) >= 0 ? { long: p, short: q } : { long: q, short: p };
}

/**
 * The two sides of a rectangle of area 2, for the first and second recipes. The one made by multiplying the pick comes
 * first, and it is the shorter one for small picks. This way to the recipes is ours.
 */
export function rectangle(which: 1 | 2, pick: Num): readonly [Frac, Frac] {
  if (sign(pick) <= 0) throw new RangeError('the pick must be more than zero');
  const times = mul(pick, which === 1 ? 4 : 2);
  return [times, div(2, times)];
}

/**
 * A rectangle bent round a corner is the border between two squares: the sides are half the sum and half the difference
 * of its own two sides (entries 55 and 57). `inner` is below zero when `a` is the shorter one.
 */
export function bend(a: Num, b: Num) {
  if (sign(a) <= 0 || sign(b) <= 0) throw new RangeError('a rectangle needs two sides');
  return { area: mul(a, b), outer: div(add(a, b), 2), inner: div(sub(a, b), 2) };
}

/** `count` tiles laid as the largest square they fill, with what is left over. Below zero there is no square. */
export function tiles(count: number) {
  if (!Number.isSafeInteger(count)) throw new RangeError('tiles are whole');
  if (count < 0) return { count, side: 0, over: 0, perfect: false };
  const c = BigInt(count);
  let s = BigInt(Math.floor(Math.sqrt(count)));
  while (s * s > c) s--;
  while ((s + 1n) * (s + 1n) <= c) s++;
  const side = Number(s), over = Number(c - s * s);
  return { count, side, over, perfect: over === 0 };
}

/** Every pair of different whole numbers up to `most` that passes both checks, and how many pairs there are. */
export function wholePairs(most: number) {
  if (!Number.isSafeInteger(most) || most < 0) throw new RangeError('limit must be a whole number');
  const found: [number, number][] = [];
  let tried = 0;
  for (let x = 2; x <= most; x++) for (let y = 1; y < x; y++) {
    tried++;
    if (tiles(x * x + y * y - 1).perfect && tiles(x * x - y * y - 1).perfect) found.push([x, y]);
  }
  return { tried, found };
}
