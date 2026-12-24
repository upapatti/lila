/** Loans at simple interest, entries 87 to 91: one loan that comes back mixed with its interest, and one sum lent in several parts that earn the same. */
import { type Frac, type Num, add, div, frac, mul, sign, sub } from './fraction.ts';
import { share, total } from './fair-shares.ts';
import { RATE, interestOn, principalFor, product } from './many-terms.ts';
import { supposition } from './supposition.ts';

/** `rate` is the interest on a hundred for one month. */
export interface Terms { readonly rate: Num; readonly months: Num }

const rateOf = (t: Terms) => ({ ...RATE, interest: t.rate });
const positive = (...all: Num[]) => all.every((x) => sign(x) > 0);

/** The interest on a loan, by the rule of five (79), as Suryadasa says in note 1 on page 40. */
export const interest = (t: Terms, lent: Num): Frac => interestOn(rateOf(t), t.months, lent).answer;
/** The loan and its interest together. */
export const comesBack = (t: Terms, lent: Num): Frac => add(lent, interest(t, lent));

export interface Split { readonly lent: Frac; readonly interest: Frac }

/**
 * Entry 87, the first way: the argument times its time, and the fruit times the time of the mixed amount. The amount is shared as these two are.
 * 100 and 60 share 1000 as 625 and 375 (89 and note 4 to it). Null when a term is not more than nothing.
 */
export function byProducts(t: Terms, back: Num): (Split & { products: readonly [Frac, Frac]; sum: Frac }) | null {
  if (!positive(t.rate, t.months, back)) return null;
  const products = [product([RATE.principal, RATE.months]), product([t.rate, t.months])] as const, { pool, shares } = share(products, back)!;
  return { products, sum: pool, lent: shares[0]!, interest: shares[1]! };
}

/**
 * Entry 87, the second way: suppose that `trial` was lent, and scale it by the rule of 50. The book supposes 1, which comes back as 8/5 (89).
 * `earns` is the interest on the trial, and `becomes` the two together. Null as above.
 */
export function bySupposition(t: Terms, back: Num, trial: Num = 1): (Split & { earns: Frac; becomes: Frac }) | null {
  if (!positive(t.rate, t.months, back, trial)) return null;
  const { result, answer } = supposition(back, trial, (x) => comesBack(t, x));
  return { earns: interest(t, trial), becomes: result, lent: answer, interest: sub(back, answer) };
}

/** Not in the book: what was lent if the interest is added to the loan every month, and then earns interest too. `months` is a whole number. */
export function lentIfAdded(rate: Num, months: number, back: Num): Frac {
  if (!Number.isSafeInteger(months) || months < 0) throw new RangeError(`months must be a whole number from 0 up: ${months}`);
  if (sign(rate) < 0 || sign(back) < 0) throw new RangeError('rate and amount must not be less than nothing');
  let one = frac(1);
  for (let i = 0; i < months; i++) one = mul(one, add(1, div(rate, RATE.principal)));
  return div(back, one);
}

/**
 * Entry 90: a sum lent in parts on different terms, all earning the same interest. Each part would be `supposed` if it earned 1 (Ganesa, note 3 to 91).
 * `sum` is what those come to, and `scale` is what they must be multiplied by, which is also the interest. Null as above, or with no parts.
 */
export function portions(loans: readonly Terms[], lent: Num): { supposed: readonly Frac[]; sum: Frac; parts: readonly Frac[]; scale: Frac } | null {
  if (!loans.length || !positive(lent, ...loans.flatMap((t) => [t.rate, t.months]))) return null;
  const supposed = loans.map((t) => earning(t, 1)), { pool, shares, scale } = share(supposed, lent)!;
  return { supposed, sum: pool, parts: shares, scale };
}
/** The loan that earns this much. */
export const earning = (t: Terms, earns: Num): Frac => principalFor(rateOf(t), t.months, earns).answer;
/** The parts that each earn this much, and what they come to. */
export function partsEarning(loans: readonly Terms[], earns: Num): { parts: readonly Frac[]; sum: Frac } {
  const parts = loans.map((t) => earning(t, earns));
  return { parts, sum: total(parts) };
}

/** Entry 89: five in the hundred a month for a year, and 1000 comes back. */
export const TERMS89: Terms = { rate: 5, months: 12 }, BACK89 = 1000;
/** The example in the note to Brahmagupta's rule (page 287, note 2): "six times six" after ten months, at the same rate. */
export const TERMS287: Terms = { rate: 5, months: 10 }, BACK287 = 6 * 6;
/** Entry 91: "six less than a hundred" nishkas, in three parts. */
export const TERMS91: readonly Terms[] = [{ rate: 5, months: 7 }, { rate: 3, months: 10 }, { rate: 4, months: 5 }], LENT91 = 100 - 6;
