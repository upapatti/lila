/** Entries 258, 259 and 261-263: the answer for 1, multiplied and cut down to answer for any other number. The pulveriser itself is in pulveriser.ts. */
import { type Pair, pulveriser } from './pulveriser.ts';

/** dividend x multiplier + additive = divisor x quotient. The additive is negative when it is taken away. */
export interface Sum { dividend: number; divisor: number; additive: number }

/** Entry 263: the smallest answer for 1 added, or 1 taken away. Null when a number bigger than 1 divides both, so that 1 can't be reached. */
export function steady(dividend: number, divisor: number, unit: 1 | -1 = 1): Pair | null {
  const s = pulveriser(dividend, divisor, unit);
  return s.kind === 'solved' ? s.answer : null;
}

export const multiplied = (p: Pair, by: number): Pair => ({ quotient: p.quotient * by, multiplier: p.multiplier * by });

/** Entry 262, and 258 when `times` is negative: the divisor goes with the multiplier, the dividend with the quotient. The last argument is for a slide that breaks the rule. */
export const slid = ({ dividend, divisor }: Sum, p: Pair, times: number, quotientTimes = times): Pair =>
  ({ quotient: p.quotient + quotientTimes * dividend, multiplier: p.multiplier + times * divisor });

/** How often each could be cut down on its own. */
export function room({ dividend, divisor }: Sum, p: Pair): Pair {
  if (!Number.isSafeInteger(dividend) || !Number.isSafeInteger(divisor) || dividend < 1 || divisor < 1) throw new RangeError('dividend and divisor must be positive whole numbers');
  return { quotient: Math.floor(p.quotient / dividend), multiplier: Math.floor(p.multiplier / divisor) };
}

export const sides = ({ dividend, divisor, additive }: Sum, p: Pair) =>
  ({ left: dividend * p.multiplier + additive, right: divisor * p.quotient });

export interface FromOne { unit: Pair; scaled: Pair; /** The same for both (entry 258). */ cuts: number; answer: Pair }

/** Entry 263 in full: solve for 1, multiply both, then cut both down as often as the one with less room allows. */
export function fromOne(s: Sum): FromOne | null {
  if (!Number.isSafeInteger(s.additive) || s.additive === 0) throw new RangeError('entry 263 needs a whole number to add or take away');
  const unit = steady(s.dividend, s.divisor, s.additive < 0 ? -1 : 1);
  if (!unit) return null;
  const scaled = multiplied(unit, Math.abs(s.additive));
  if (!Number.isSafeInteger(scaled.quotient) || !Number.isSafeInteger(scaled.multiplier)) throw new RangeError('scaled pair exceeds safe whole numbers');
  const free = room(s, scaled);
  const cuts = Math.min(free.multiplier, free.quotient);
  return { unit, scaled, cuts, answer: slid(s, scaled, -cuts) };
}

/** What is left when some is taken off both numbers of a pair. `lost` is how much each side of the sum goes down by, and `gap` how much longer the right side is then. It is 0 only when both lost the same. */
export function takenOff(s: Sum, p: Pair, off: Pair) {
  const pair: Pair = { quotient: p.quotient - off.quotient, multiplier: p.multiplier - off.multiplier }, { left, right } = sides(s, pair);
  return { pair, left, right, gap: right - left, lost: { left: s.dividend * off.multiplier, right: s.divisor * off.quotient } };
}
