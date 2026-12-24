/** Sharing in proportion: an amount among those who paid into a pool (92, 93), and a sum of money among goods (96 to 98). */
import { type Frac, type Num, add, div, frac, mul, sign, sub } from './fraction.ts';
import { direct } from './rule-of-three.ts';

export const total = (parts: readonly Num[]): Frac => parts.reduce<Frac>((s, p) => add(s, p), frac(0));

export interface Shares {
  /** The sum of the contributions. */
  readonly pool: Frac;
  /** Each contribution times the whole amount, the middle of the working. */
  readonly products: readonly Frac[];
  readonly shares: readonly Frac[];
  /** The whole amount divided by the pool: what one unit of any contribution becomes. */
  readonly scale: Frac;
}

/**
 * The rule of 92: multiply each contribution by the whole amount, then divide by the sum of the contributions.
 * It is the rule of three, with the pool as first term. 51, 68 and 85 share 300 as 75, 100 and 125 (93).
 * Null when a contribution or the amount is less than nothing, or when nothing was put in.
 */
export function share(contributions: readonly Num[], amount: Num): Shares | null {
  const pool = total(contributions);
  if (sign(pool) <= 0 || sign(amount) < 0 || contributions.some((c) => sign(c) < 0)) return null;
  const each = contributions.map((c) => direct(pool, c, amount));
  return { pool, products: each.map((e) => e.product), shares: each.map((e) => e.answer), scale: div(amount, pool) };
}

/** Entry 93, the first way: the shares less what was put in. A loss is less than nothing. Null as above. */
export function gains(contributions: readonly Num[], amount: Num): Frac[] | null {
  return share(contributions, amount)?.shares.map((s, i) => sub(s, contributions[i]!)) ?? null;
}

/** Entry 93, the other way: only the profit is shared. Null as above, and when there is no profit but a loss. */
export function shareProfit(contributions: readonly Num[], amount: Num): Shares | null {
  return share(contributions, sub(amount, total(contributions)));
}

/** Goods on sale: `price` buys `measure` of them, and `portion` is how many parts of the mixture they make. */
export interface Goods { readonly price: Num; readonly measure: Num; readonly portion: Num }
export interface Purchase {
  /** Price times portion, divided by the measure: what the portions themselves would cost. */
  readonly costs: readonly Frac[];
  readonly sum: Frac;
  /** What is paid for each, and how much of each that buys. */
  readonly prices: readonly Frac[];
  readonly quantities: readonly Frac[];
  /** The money divided by the sum of the costs, which scales the costs and the portions alike. */
  readonly scale: Frac;
}

/** The rule of 96: the money is shared as the costs are, and the portions are scaled by the same number. Null when a term is not more than nothing. */
export function purchase(goods: readonly Goods[], money: Num): Purchase | null {
  if (!goods.length || sign(money) <= 0 || goods.some((g) => [g.price, g.measure, g.portion].some((x) => sign(x) <= 0))) return null;
  const costs = goods.map((g) => div(mul(g.price, g.portion), g.measure)), { pool, shares, scale } = share(costs, money)!;
  return { costs, sum: pool, prices: shares, quantities: goods.map((g) => direct(pool, g.portion, money).answer), scale };
}

/** Entry 93: what three traders put in, and what it grew to. */
export const TRADERS93 = [51, 68, 85] as const, AMOUNT93 = 300;
/** Entry 97: rice at 3 1/2 manas for a dramma and beans at 8, two parts to one, for 13 kakinis. Entry 2 makes a dramma 64 kakinis. */
export const MEAL97: readonly Goods[] = [{ price: 1, measure: frac(7, 2), portion: 2 }, { price: 1, measure: 8, portion: 1 }];
export const KAKINIS97 = 13;
/** Entry 98, in drammas and palas: camphor, sandalwood and aloe-wood for one nishka, which is 16 drammas. */
export const PERFUME98: readonly Goods[] = [{ price: 32, measure: 1, portion: 1 }, { price: frac(1, 8), measure: 1, portion: 16 }, { price: frac(1, 8), measure: frac(1, 2), portion: 8 }];
export const MONEY98 = 16;
