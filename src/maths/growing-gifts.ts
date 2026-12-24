/** Gifts that grow by the same amount each day: entries 119 to 126, and the unnumbered rule after 123. The steps follow Bhaskara's order. */
import { type Frac, type Num, add, div, equal, floor, mul, sign, sqrt, sub } from './fraction.ts';
import { middle } from './stacked-sums.ts';

export interface Stairs { first: Num; increase: Num; days: number }
const isPeriod = (days: number) => Number.isSafeInteger(days) && days >= 1;
const least = (x: Frac, y: Frac) => (sign(sub(x, y)) < 0 ? x : y);
const total = (list: readonly Frac[]) => list.reduce((a, b) => add(a, b), add(0, 0));

/** The gift of one day, counted from 1. */
export const gift = ({ first, increase }: Pick<Stairs, 'first' | 'increase'>, day: number): Frac => add(first, mul(increase, day - 1));

/** Entry 119: the last gift, the mean and the sum, with every number on the way. Null when the days are not a whole number of at least 1. */
export function progression({ first, increase, days }: Stairs) {
  if (!isPeriod(days)) return null;
  const steps = days - 1, added = mul(increase, steps), last = add(added, first);
  const ends = add(last, first), mean = div(ends, 2);
  return { steps, added, last, ends, mean, sum: mul(mean, days) };
}

/** The middle day. With an even number of days there is none, so it gives the two days beside the middle place (entry 121). */
export function middleDays(days: number): [number] | [number, number] {
  const { figure, isStep } = middle(days), before = floor(figure);
  return isStep ? [before] : [before, before + 1];
}

/** Entry 122: the first gift, from the increase, the days and the sum. It is below zero when the sum is too small for such stairs. */
export function firstOf({ increase, days, sum }: { increase: Num; days: number; sum: Num }) {
  if (!isPeriod(days)) return null;
  const mean = div(sum, days), half = div(increase, 2), climb = mul(half, days - 1);
  return { mean, half, climb, first: sub(mean, climb) };
}

/** The rule after entry 123: the increase, from the first gift, the days and the sum. A single day has no increase. */
export function increaseOf({ first, days, sum }: { first: Num; days: number; sum: Num }) {
  if (!isPeriod(days) || days === 1) return null;
  const mean = div(sum, days), climb = sub(mean, first), steps = div(days - 1, 2);
  return { mean, climb, steps, increase: div(climb, steps) };
}

/**
 * Entry 125: the days, from the first gift, the increase and the sum. All three must be above zero, or it gives null.
 * `root` and what follows are null when the square root is not an exact fraction. `near` is the last whole day the sum pays for.
 */
export function daysOf({ first, increase, sum }: { first: Num; increase: Num; sum: Num }) {
  if (sign(first) <= 0 || sign(increase) <= 0 || sign(sum) <= 0) return null;
  const twice = mul(increase, 2), product = mul(sum, twice), half = div(increase, 2), apart = sub(first, half), square = mul(apart, apart);
  const squared = add(product, square), root = sqrt(squared);
  const lessened = root && sub(root, first), grown = lessened && add(lessened, half), days = grown && div(grown, increase);
  // The whole days are found by halving in BigInt, so that this part needs no root and never overflows Number.
  const paid = (n: bigint): Frac => (n === 0n ? add(0, 0) : mul(div(add(add(first, mul(increase, n - 1n)), first), 2), n));
  const fits = (n: bigint) => sign(sub(sum, paid(n))) >= 0;
  const maxSafe = BigInt(Number.MAX_SAFE_INTEGER);
  let low = 0n, high = 1n;
  while (fits(high)) {
    if (high > maxSafe) throw new RangeError('whole days exceed Number.MAX_SAFE_INTEGER');
    [low, high] = [high, high << 1n];
  }
  while (high - low > 1n) { const at = (low + high) >> 1n; if (fits(at)) low = at; else high = at; }
  if (low > maxSafe) throw new RangeError('whole days exceed Number.MAX_SAFE_INTEGER');
  const near = { days: Number(low), paid: paid(low), left: sub(sum, paid(low)), next: add(first, mul(increase, low)) };
  return { twice, product, half, apart, square, squared, root, lessened, grown, days, whole: !!days && days.d === 1n, near };
}

/** The line can stand at every gift and halfway between two: settings 0 to 2 × (days − 1). The mean is always one of them. */
export const settings = (days: number) => 2 * (days - 1);
export const lineAt = ({ first, increase }: Pick<Stairs, 'first' | 'increase'>, setting: number): Frac => add(first, div(mul(increase, setting), 2));

/** A part of one day's gift that is moved to another day. `bottom` and `onto` are where it stood and where it is put. */
export interface Move { from: number; to: number; bottom: Frac; onto: Frac; size: Frac }

/** Cuts the stairs at a line, and fills the gaps below it with what stood above, the largest gift to the smallest first. */
export function level(s: Stairs, line: Num) {
  const heights = Array.from({ length: s.days }, (_, i) => gift(s, i + 1)), none = add(0, 0);
  const over = heights.map((h) => (sign(sub(h, line)) > 0 ? sub(h, line) : none)), gaps = heights.map((h) => (sign(sub(line, h)) > 0 ? sub(line, h) : none));
  const above = total(over), below = total(gaps), stand = [...over], empty = [...gaps], moves: Move[] = [];
  for (let from = s.days - 1, to = 0; from > to;) {
    const size = least(stand[from]!, empty[to]!);
    if (sign(size) > 0) {
      stand[from] = sub(stand[from]!, size);
      moves.push({ from: from + 1, to: to + 1, bottom: add(line, stand[from]!), onto: sub(line, empty[to]!), size });
      empty[to] = sub(empty[to]!, size);
    }
    if (sign(stand[from]!) === 0) from--;
    if (sign(empty[to]!) === 0) to++;
  }
  return { heights, over, gaps, above, below, moves, left: total(stand), room: total(empty), isLevel: equal(above, below) };
}
