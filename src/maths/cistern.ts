/** Several fountains filling one cistern, entries 94 and 95. Times are parts of a day, and the flow is steady. */
import { type Frac, type Num, add, div, frac, mul, sign, sub } from './fraction.ts';

export interface Filling {
  /** Each denominator divided by its numerator: the cisterns that fountain fills in a day. */
  readonly quotients: readonly Frac[];
  /** The quotients added together: the cisterns that all of them fill in a day. */
  readonly sum: Frac;
  /** One divided by the sum: the time for one cistern. */
  readonly time: Frac;
}

/** The rule of 94, step by step. Null when there is no fountain, or a time is not more than nothing. */
export function together(times: readonly Num[]): Filling | null {
  if (!times.length || times.some((t) => sign(t) <= 0)) return null;
  const quotients = times.map((t) => { const { n, d } = add(t, 0); return frac(d, n); });
  const sum = quotients.reduce((s, q) => add(s, q), frac(0));
  return { quotients, sum, time: div(1, sum) };
}

/** How much of a cistern is filled after a time. More than 1 means that it has run over. Null as above. */
export function filled(times: readonly Num[], after: Num): Frac | null {
  const f = together(times);
  return f && sign(after) >= 0 ? mul(f.sum, after) : null;
}

export const total = (times: readonly Num[]): Frac => times.reduce<Frac>((s, t) => add(s, t), frac(0));
/** What people tend to answer: the four times added and shared out. Null when there is no time. */
export const average = (times: readonly Num[]): Frac | null => (times.length ? div(total(times), times.length) : null);
/** The shortest of the times. */
export const quickest = (times: readonly Frac[]): Frac | null => times.reduce<Frac | null>((a, t) => (a && sign(sub(t, a)) >= 0 ? a : t), null);
