/**
 * The rule of three, direct and inverse: entries 70 to 78.
 * Three terms stand in a row. The first (the argument) and the last (the demand) are the same kind of thing, in the same unit.
 * The one between them (the fruit) is of the same kind as the answer.
 */
import { type Frac, type Num, add, div, floorBig, frac, mul, sign, sub } from './fraction.ts';

/** `product` is the middle of the working. `answer` is the fruit of the demand. */
export interface Three { product: Frac; answer: Frac }

function check(argument: Num, fruit: Num, demand: Num) {
  if (sign(argument) <= 0 || sign(fruit) < 0 || sign(demand) < 0) throw new RangeError('the first term must be more than nothing, and the others not less than nothing');
}

/**
 * Entry 70, the direct rule: more of the first kind brings more of the second, in the same ratio.
 * Multiply the fruit by the demand, then divide by the argument. 3/7 brings 5/2, so 9 brings 105/2 (71).
 */
export function direct(argument: Num, fruit: Num, demand: Num): Three {
  check(argument, fruit, demand);
  const product = mul(fruit, demand);
  return { product, answer: div(product, argument) };
}

/**
 * Entries 70 and 74, the inverse rule: more of the first kind brings less of the second, and their product stays the same.
 * Multiply the fruit by the argument, then divide by the demand (note 2 to 74). Measures of 7 fill 100 times, so measures of 5 fill 140 times (78).
 */
export function inverse(argument: Num, fruit: Num, demand: Num): Three {
  check(argument, fruit, demand);
  if (sign(demand) === 0) throw new RangeError('the inverse rule can’t divide by a demand of nothing');
  const product = mul(fruit, argument);
  return { product, answer: div(product, demand) };
}

/** Entry 2: 16 drammas in a nishka, 16 panas in a dramma, 4 kakinis in a pana, 20 cowries in a kakini. */
export const MONEY = [16, 16, 4, 20] as const;
/** Entry 8: 16 dronas in a khari, 4 adhakas in a drona, 4 prasthas in an adhaka. */
export const GRAIN = [16, 4, 4] as const;
/** Entry 4: 4 karshas in a pala. */
export const PALA = [4] as const;

/**
 * An amount in smaller and smaller units. 52 1/2 palas is 52 palas and 2 karshas.
 * `amount` is in the largest unit. `sizes` says how many of each smaller unit make the one before it, largest first, as positive whole numbers.
 * Every result is a whole number except the last, which can be a fraction.
 */
export function inUnits(amount: Num, sizes: readonly number[]): Frac[] {
  if (sign(amount) < 0) throw new RangeError('less than nothing');
  if (sizes.some((s) => !Number.isSafeInteger(s) || s < 1)) throw new RangeError('unit sizes must be positive whole numbers');
  let rest = add(amount, 0);
  const out: Frac[] = [];
  for (const size of sizes) {
    const whole = floorBig(rest);
    out.push(frac(whole));
    rest = mul(sub(rest, whole), size);
  }
  return [...out, rest];
}

/** The book's examples. 76 also prices an enslaved girl, which the page doesn't use (D6). */
export const saffron = (spend: Num) => direct(frac(3, 7), frac(5, 2), spend);
export const camphor = () => direct(63, 104, frac(49, 4));
/** Entry 73. The 2 drammas are turned into panas first, so that the first and last terms are in one unit. */
export function rice() {
  const panas = mul(2, MONEY[1]);
  return { panas, ...direct(panas, frac(9, 8), 70) };
}
export const ox = () => inverse(2, 4, 6);
export const gold = () => inverse(10, 1, 15);
export const grain = (measure: Num) => inverse(7, 100, measure);
