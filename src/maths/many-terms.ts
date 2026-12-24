/**
 * The rule of five, seven, nine terms or more, and barter: entries 79 to 86.
 * The terms stand in two columns, kind beside kind. The first column is a known case: its terms, and the fruit they bring.
 * The second column is the case that is asked, with one empty place.
 * Terms cross over until the empty place stands alone. Then each column is multiplied, and there is one division.
 */
import { type Frac, type Num, div, frac, mul, sign } from './fraction.ts';
import { direct } from './rule-of-three.ts';

export type Terms = readonly Num[];
/** The two columns after the terms have crossed, their products, and the quotient. `larger` is the column with more terms: 0 or 1. */
export interface Worked { columns: readonly [Terms, Terms]; products: readonly [Frac, Frac]; larger: 0 | 1; answer: Frac }

const F = (x: Num): Frac => mul(x, 1);
export const product = (terms: Terms): Frac => terms.reduce<Frac>((p, x) => mul(p, x), frac(1));

function positive(terms: Terms) {
  if (terms.some((x) => sign(x) <= 0)) throw new RangeError('every term must be more than nothing');
}

/**
 * The end of the rule in 79: the product of the larger set, divided by the product of the less set.
 * The larger set is the one with more terms (note 4). Its product can be the smaller number, as in 82: 700 divided by 768.
 */
export function divideOnce(first: Terms, second: Terms): Worked {
  positive([...first, ...second]);
  if (first.length === second.length) throw new RangeError('one column must have more terms than the other');
  const larger = first.length > second.length ? 0 : 1, products = [product(first), product(second)] as const;
  return { columns: [first, second], products, larger, answer: div(products[larger], products[larger ? 0 : 1]) };
}

/** Moves the denominators across too, so that only whole numbers are left. It changes no quotient. 81 and note 4 to it, row by row. */
export function clearDenominators(first: Terms, second: Terms): [bigint[], bigint[]] {
  const out: [bigint[], bigint[]] = [[], []];
  for (let i = 0; i < Math.max(first.length, second.length); i++) {
    const a = first[i] === undefined ? null : F(first[i]!), b = second[i] === undefined ? null : F(second[i]!);
    if (a) out[0].push(a.n);
    if (b) { out[1].push(b.n); out[0].push(b.d); }
    if (a) out[1].push(a.d);
  }
  return out;
}

function pairs(known: Terms, asked: Terms) {
  if (!known.length || known.length !== asked.length) throw new RangeError('each known term needs one of the same kind beside it');
}

/**
 * Entry 79: `known` terms bring `fruit`. What do the `asked` terms bring? Only the fruit crosses over.
 * 1 month and 100 bring 5, so 12 months and 16 bring 48/5 (80).
 */
export function many(known: Terms, fruit: Num, asked: Terms): Worked {
  pairs(known, asked);
  return divideOnce(known, [...asked, fruit]);
}

/**
 * The same statement with both fruits known and one of the asked terms missing. Both fruits cross over (notes 2 and 3 to 80).
 * `asked` has null in the empty place.
 */
export function missing(known: Terms, fruit: Num, asked: readonly (Num | null)[], brings: Num): Worked {
  if (known.length !== asked.length || asked.filter((x) => x === null).length !== 1) throw new RangeError('exactly one asked term must be missing');
  return divideOnce([...known, brings], [...asked.filter((x) => x !== null), fruit]);
}

/** The rule of three once for each kind of thing: only one term changes at a time. The last number is the answer of `many`. */
export function oneByOne(known: Terms, fruit: Num, asked: Terms): Frac[] {
  pairs(known, asked);
  positive([...known, ...asked, fruit]);
  const out = [F(fruit)];
  known.forEach((k, i) => out.push(direct(k, out.at(-1)!, asked[i]!).answer));
  return out;
}

/** So many of these goods for this price. The two prices must be in the same coin. */
export interface Offer { price: Num; count: Num }
/** Entry 85, barter: both prices cross over, and so does the amount given. 10 mangoes bring 16 pomegranates (86). */
export const barter = (mine: Offer, give: Num, theirs: Offer): Worked => divideOnce([theirs.price, mine.count], [mine.price, theirs.count, give]);
/** The same with two rules of three (Suryadasa, note 3 to 85): what my lot is worth in the other goods, then what I give. */
export function barterByThree(mine: Offer, give: Num, theirs: Offer): { lot: Frac; answer: Frac } {
  const lot = direct(theirs.price, theirs.count, mine.price).answer;
  return { lot, answer: direct(mine.count, lot, give).answer };
}

/** Simple interest: `interest` on `principal` for `months`. The first is the rate of 80. */
export interface Rate { months: Num; principal: Num; interest: Num }
export const RATE: Rate = { months: 1, principal: 100, interest: 5 };
export const interestOn = (r: Rate, months: Num, principal: Num) => many([r.months, r.principal], r.interest, [months, principal]);
export const monthsFor = (r: Rate, principal: Num, interest: Num) => missing([r.months, r.principal], r.interest, [null, principal], interest);
export const principalFor = (r: Rate, months: Num, interest: Num) => missing([r.months, r.principal], r.interest, [months, null], interest);

/** The other examples. The terms are in the order of the printed columns. */
export const fractions81 = () => interestOn({ months: frac(4, 3), principal: 100, interest: frac(26, 5) }, frac(16, 5), frac(125, 2));
/** 82: width, length and number of scarves, and nishkas. */
export const scarves = () => many([3, 8, 8], 100, [frac(1, 2), frac(7, 2), 1]);
/** 83: thickness and width in fingers, length in cubits, and the number of benches. The width is "square of four". */
export const BENCHES = [12, 4 ** 2, 14] as const, COUNT = 30, FEWER = 14;
/** The second benches are "four less in every dimension". */
export const SMALLER = BENCHES.map((x) => x - 4);
export const benches = () => many([...BENCHES, COUNT], 100, [...SMALLER, FEWER]);
/** 84: the same benches on carts, 1 league and 6 leagues. */
export const carts = () => many([...BENCHES, COUNT, 1], 8, [...SMALLER, FEWER, 6]);
/** 86. A dramma is 16 panas, which brings both prices to panas. */
export const MANGOES: Offer = { price: 16, count: 300 }, POMEGRANATES: Offer = { price: 1, count: 30 };
export const mangoes = () => barter(MANGOES, 10, POMEGRANATES);
