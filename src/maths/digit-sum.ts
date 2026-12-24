/** Numbers whose digits add up to a given sum, entries 274 and 275. No digit is zero. All in exact whole numbers. */
import { type Step, run } from './eight-doors.ts';
import { addAll, factorial, fillPlaces } from './arrangements.ts';

const whole = (n: number, least: number) => Number.isSafeInteger(n) && n >= least;

export interface Count {
  /** One less than the sum: where Bhaskara’s row starts, and the gaps in a row of so many beads. */
  gaps: number;
  /** One less than the places: how many numbers the row has, and how many dividers there are. */
  dividers: number;
  /** The row, number by number: 12/1, 11/2 and so on, each multiplied into the result before it. */
  steps: Step[];
  /** The upper row multiplied out: the ways to put the dividers in one after another. */
  orders: bigint;
  /** The lower row multiplied out: how many of those ways fill the same gaps. */
  alike: bigint;
  /** What the rule gives: `orders` ÷ `alike`. */
  count: bigint;
}

/** The rule of 274, whether or not its limit is kept. Null with fewer than two places, or a sum too small to give each place a digit. */
export function byRule(places: number, sum: number): Count | null {
  if (!whole(places, 2) || !whole(sum, places)) return null;
  const gaps = sum - 1, dividers = places - 1, steps = run(gaps, dividers)!;
  return { gaps, dividers, steps, orders: fillPlaces(gaps, dividers), alike: factorial(dividers), count: steps.at(-1)!.ways };
}

/** The limit in 274: the sum must be less than the places added to nine. */
export const holds = (places: number, sum: number) => sum < places + 9;

/** How many numbers there really are, with digits from `least` to 9 after the first, which is never 0. It adds one place at a time and doesn’t use the rule. */
export function trueCount(places: number, sum: number, least: 0 | 1 = 1): bigint {
  if (!whole(places, 1) || !whole(sum, 0)) throw new RangeError(`${places} places with the sum ${sum}`);
  let ways: bigint[] = Array.from({ length: sum + 1 }, (_, s) => (s >= 1 && s <= 9 ? 1n : 0n));
  for (let p = 1; p < places; p++) ways = ways.map((_, s) => { let t = 0n; for (let d = least; d <= Math.min(9, s); d++) t += ways[s - d]!; return t; });
  return ways[sum]!;
}

/** The sizes of the groups when dividers stand in these gaps, in rising order. Gap 1 is after the first bead. */
export const groups = (gaps: readonly number[], sum: number): number[] => [...gaps, sum].map((g, i) => g - (gaps[i - 1] ?? 0));

/** The settings that the rule counts though a group is too large for a digit, each as its groups. */
export function notNumbers(places: number, sum: number): number[][] {
  const fill = (left: number, beads: number): number[][] => (left === 1 ? [[beads]]
    : Array.from({ length: beads - left + 1 }, (_, i) => i + 1).flatMap((n) => fill(left - 1, beads - n).map((rest) => [n, ...rest])));
  return whole(places, 1) && whole(sum, places) ? fill(places, sum).filter((g) => g.some((n) => n > 9)) : [];
}

/** The sets of digits, largest digit first, each with the numbers it makes when its digits change places (note 3 to 275). */
export function digitSets(places: number, sum: number): { digits: number[]; ways: bigint }[] {
  const pick = (left: number, rest: number, most: number): number[][] => {
    if (!left) return rest ? [] : [[]];
    return Array.from({ length: Math.max(0, Math.min(most, rest)) }, (_, i) => Math.min(most, rest) - i).flatMap((d) => pick(left - 1, rest - d, d).map((s) => [d, ...s]));
  };
  return whole(places, 1) && whole(sum, 1) ? pick(places, sum, 9).map((digits) => ({ digits, ways: addAll(digits)!.numbers })) : [];
}
