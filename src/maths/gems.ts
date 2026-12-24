/** Entries 99 and 100: jewellers who give each other gems, and the prices that then make their stocks equal. */
import { type Frac, add, div, mul } from './fraction.ts';

/** The stocks of entry 100: rubies, sapphires, pearls and diamonds. */
export const STOCKS100 = [8, 10, 100, 5] as const;

/** Every stock less the gift times the persons. Null when any has nothing left, because the rule then has nothing to divide by. */
export function remainders(stocks: readonly number[], gift = 1): number[] | null {
  if (!stocks.length || !Number.isSafeInteger(gift) || gift < 1 || stocks.some((n) => !Number.isSafeInteger(n))) return null;
  const left = stocks.map((n) => n - gift * stocks.length);
  return left.every((n) => Number.isSafeInteger(n) && n > 0) ? left : null;
}

/** Any number divided by each remainder gives the prices. */
export const prices = (left: readonly number[], chosen: number): Frac[] => left.map((n) => div(chosen, n));

const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);
const gcd = (a: bigint, b: bigint): bigint => { while (b) [a, b] = [b, a % b]; return a; };
/** The least number that every remainder divides, so that the prices are whole. */
export function leastWhole(left: readonly number[]): number {
  if (!left.length || left.some((n) => !Number.isSafeInteger(n) || n < 1)) throw new RangeError('remainders must be positive whole numbers');
  let lcm = 1n;
  for (const n of left) {
    const b = BigInt(n);
    lcm = (lcm / gcd(lcm, b)) * b;
    if (lcm > MAX_SAFE) throw new RangeError('least whole exceeds safe integers');
  }
  return Number(lcm);
}
/** The book's sure way to whole prices. */
export function product(left: readonly number[]): number {
  if (!left.length || left.some((n) => !Number.isSafeInteger(n) || n < 1)) throw new RangeError('remainders must be positive whole numbers');
  let total = 1n;
  for (const n of left) {
    total *= BigInt(n);
    if (total > MAX_SAFE) throw new RangeError('product exceeds safe integers');
  }
  return Number(total);
}

/** What each jeweller holds after the gifts: a row for each, with the number of every kind of gem. */
export const afterGifts = (stocks: readonly number[], gift = 1): number[][] =>
  stocks.map((n, i) => stocks.map((_, k) => (k === i ? n - gift * (stocks.length - 1) : gift)));

/** What each stock is worth after the gifts. */
export const worths = (stocks: readonly number[], price: readonly (Frac | number)[], gift = 1): Frac[] =>
  afterGifts(stocks, gift).map((row) => row.reduce<Frac>((sum, n, k) => add(sum, mul(n, price[k]!)), add(0, 0)));
