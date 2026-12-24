/** What zero does, entries 44 to 46: a zero that multiplies is kept beside the number, in case a zero divides later. */
import { type Frac, type Num, add, div, frac, mul, sign, sub } from './fraction.ts';
import { type Step, apply } from './working-backwards.ts';

/** The last question of entry 46. */
export const GIVEN = 63;
/** Entry 46: multiply by z, add half of what there is, multiply by 3, divide by z. In the book z is 0. */
export const steps = (z: Num): readonly Step[] => [
  { do: 'times', by: add(z, 0) }, { do: 'more', part: frac(1, 2) }, { do: 'times', by: frac(3) }, { do: 'over', by: add(z, 0) },
];

/** A number with the zeros that stand beside it: above 0 they multiply, below 0 they divide. */
export interface Held { number: Frac; zeros: number }
export const hold = (x: Num): Held => ({ number: add(x, 0), zeros: 0 });

/** The rule of 44 and 45: a zero that multiplies or divides is written down, not worked out, and one of each strike each other out. */
export function keep(step: Step, x: Held): Held {
  if ((step.do === 'times' || step.do === 'over') && sign(step.by) === 0) return { number: x.number, zeros: x.zeros + (step.do === 'times' ? 1 : -1) };
  // Only multiplying, dividing and taking a part leave the zero as it is.
  const simple = 'part' in step || step.do === 'times' || step.do === 'over', number = apply(step, x.number);
  if (!number || (x.zeros && !simple)) throw new RangeError(`can't do ${step.do} here`);
  return { number, zeros: x.zeros };
}
/** What a kept number comes to when nothing more follows. Null when a zero is left below it: 10/0 is no number today. */
export const settle = (x: Held): Frac | null => (x.zeros > 0 ? frac(0) : x.zeros < 0 ? null : x.number);

/** The whole chain in Bhaskara's way, the first number included. */
export function kept(first: Num): Held[] {
  const line = [hold(first)];
  for (const s of steps(0)) line.push(keep(s, line.at(-1)!));
  return line;
}

/** The same chain in today's arithmetic, with any z. The last number is null when z is 0. */
export function today(first: Num, z: Num): (Frac | null)[] {
  const line: (Frac | null)[] = [add(first, 0)];
  for (const s of steps(z)) { const x = line.at(-1)!; line.push(x && apply(s, x)); }
  return line;
}
/** Division today: no value when z is 0. */
export const divided = (x: Num, z: Num): Frac | null => (sign(z) === 0 ? null : div(x, z));

/** The number that ends as `given`, by supposing 1, as the solution to 46 does. */
export function suppose(given: Num) {
  const withHalf = frac(3, 2), ends = mul(withHalf, 3);
  return { withHalf, ends, number: div(given, ends) };
}
/** The same by working backwards, as in the commentary that Taylor gives. */
export function back(given: Num) {
  const third = div(given, 3), half = div(third, 3);
  return { third, half, number: sub(third, half) };
}

/** Vija-ganita 136: a number and its half, times 0, squared, with twice its root added, divided by 0. `struck` is the book's way, which counts the zero of the square once. */
export const algebra = {
  given: 15, answer: 2,
  struck: (x: Num): Frac => { const a = mul(x, frac(3, 2)); return add(mul(a, a), mul(a, 2)); },
  small: (x: Num, z: Num): Frac | null => { const a = mul(mul(x, frac(3, 2)), z); return divided(add(mul(a, a), mul(a, 2)), z); },
};
