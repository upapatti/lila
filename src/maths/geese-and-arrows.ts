/** Entries 64 to 67 and 69: a number, less or plus some multiple of its root, and sometimes a fraction of itself. The rule (62-63) is in root.ts. */
import { type Frac, type Num, add, mul, sign, sub } from './fraction.ts';
import { type RootProblem, rootRule } from './root.ts';

/** What the question makes of a guess, when the root of the number is `root`. */
export function trial(p: RootProblem, root: Num) {
  const number = mul(root, root), roots = mul(p.coefficient, root), share = mul(p.fraction ?? 0, number);
  const parts = add(roots, share), result = p.kind === 'added' ? add(number, parts) : sub(number, parts);
  const gap = sign(sub(result, p.given));
  return {
    number, roots, share, result,
    /** More is taken away than there is. */
    short: sign(result) < 0,
    /** Every part is a whole number, so nothing is cut into pieces. */
    whole: [number, roots, share].every((x: Frac) => x.d === 1n),
    close: gap === 0 ? 'on' as const : gap < 0 ? 'under' as const : 'over' as const,
  };
}

/** The rule's steps. Refuses a question whose answer is not exact. */
export function solve(p: RootProblem) {
  const s = rootRule(p);
  if (!s) throw new RangeError('this question has no exact answer');
  return s;
}
