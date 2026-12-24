/** Working backwards, entries 47 to 49: a chain of steps, and the step that undoes each one. */
import { type Frac, type Num, add, div, equal, frac, mul, sign, sqrt, sub } from './fraction.ts';

export type Step =
  | { do: 'times' | 'over' | 'plus' | 'minus'; by: Frac }
  /** Add or take away a part of the number itself. */
  | { do: 'more' | 'less'; part: Frac }
  | { do: 'square' | 'root' };

/** Entry 49, in the order the number goes through them. It ends as 2. */
export const book: readonly Step[] = [
  { do: 'times', by: frac(3) }, { do: 'more', part: frac(3, 4) }, { do: 'over', by: frac(7) }, { do: 'less', part: frac(1, 3) }, { do: 'square' },
  { do: 'minus', by: frac(52) }, { do: 'root' }, { do: 'plus', by: frac(8) }, { do: 'over', by: frac(10) },
];

/** What a step makes of a number. Null when it can't be done: a division by zero, or a root that is not a fraction. */
export function apply(step: Step, x: Num): Frac | null {
  switch (step.do) {
    case 'times': return mul(x, step.by);
    case 'over': return sign(step.by) === 0 ? null : div(x, step.by);
    case 'plus': return add(x, step.by);
    case 'minus': return sub(x, step.by);
    case 'more': return add(x, mul(x, step.part));
    case 'less': return sub(x, mul(x, step.part));
    case 'square': return mul(x, x);
    case 'root': return sqrt(x);
  }
}

/** The rule of 47 and 48: the step that undoes this one. Null when nothing does. */
export function undo(step: Step): Step | null {
  switch (step.do) {
    case 'times': return sign(step.by) === 0 ? null : { do: 'over', by: step.by };
    case 'over': return sign(step.by) === 0 ? null : { do: 'times', by: step.by };
    case 'plus': return { do: 'minus', by: step.by };
    case 'minus': return { do: 'plus', by: step.by };
    // The numerator stays. The denominator grows by it for an increase, and shrinks by it for a decrease.
    case 'more': return step.part.d + step.part.n === 0n ? null : { do: 'less', part: frac(step.part.n, step.part.d + step.part.n) };
    case 'less': return step.part.d === step.part.n ? null : { do: 'more', part: frac(step.part.n, step.part.d - step.part.n) };
    case 'square': return { do: 'root' };
    case 'root': return { do: 'square' };
  }
}

/** Every number along the chain, the first one included. Null when a step can't be done. */
export function forwards(steps: readonly Step[], first: Num): Frac[] | null {
  const line = [add(first, 0)];
  for (const s of steps) {
    const next = apply(s, line.at(-1)!);
    if (!next) return null;
    line.push(next);
  }
  return line;
}

/** The same line of numbers, found from the last one. A square is undone by its positive root. Null when no number gives this ending. */
export function backwards(steps: readonly Step[], given: Num): Frac[] | null {
  const line = [add(given, 0)];
  for (const s of [...steps].reverse()) {
    const back = undo(s), now = line[0]!;
    // A root is never below zero, though its square would hide that.
    if (!back || (s.do === 'root' && sign(now) < 0)) return null;
    const before = apply(back, now);
    if (!before) return null;
    line.unshift(before);
  }
  return line;
}

/** Tries a step as the undoing of another: what it gives, and what the first step then makes of that. */
export function attempt(step: Step, choice: Step, now: Num): { before: Frac | null; again: Frac | null; right: boolean } {
  const before = apply(choice, now), again = before && apply(step, before);
  return { before, again, right: !!again && equal(again, now) };
}
