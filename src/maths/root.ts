import { type Frac, type Num, add, div, frac, mul, sign, sqrt, sub } from './fraction.ts';

export interface RootProblem {
  given: Num;
  /** How many times the square root is taken. */
  coefficient: Num;
  /** Fraction of the quantity itself that is also added or subtracted. */
  fraction?: Num;
  kind: 'subtracted' | 'added';
}

/**
 * Entries 62-63. Solves x - f x - a sqrt(x) = b ('subtracted') or x + f x + a sqrt(x) = b ('added').
 * Returns null when the root needed is not an exact fraction.
 */
export function rootRule({ given, coefficient, fraction = 0, kind }: RootProblem) {
  if (sign(given) <= 0 || sign(coefficient) < 0 || sign(fraction) < 0) throw new RangeError('the given number must be positive, and the others not negative');
  const unity = kind === 'subtracted' ? sub(1, fraction) : add(1, fraction);
  if (sign(unity) <= 0) throw new RangeError('the fraction subtracted must be less than one');
  const dividedCoefficient = div(coefficient, unity);
  const dividedGiven = div(given, unity);
  const half = div(dividedCoefficient, 2);
  const halfSquared = mul(half, half);
  const sum = add(dividedGiven, halfSquared);
  const rootOfSum = sqrt(sum);
  if (!rootOfSum) return null;
  const root = kind === 'subtracted' ? add(rootOfSum, half) : sub(rootOfSum, half);
  return { unity, dividedCoefficient, dividedGiven, half, halfSquared, sum, rootOfSum, root, answer: mul(root, root) };
}

/** Entry 68: the swarm is twice a square, `side` being the square root of its half. */
export function swarm68(side: Num) {
  const halfSwarm = mul(side, side);
  const swarm = mul(halfSwarm, 2);
  const root = add(side, 0);
  const eightNinths = mul(swarm, frac(8, 9));
  const left: Frac = sub(sub(swarm, root), eightNinths);
  return { halfSwarm, swarm, root, eightNinths, left };
}

/** Entry 68 as the book sets it out: halve the root's coefficient and the given number, solve for half the swarm, double it. */
export function solve68(left: Num) {
  const coefficient = frac(1, 2);
  const given = div(left, 2);
  const steps = rootRule({ given, coefficient, fraction: frac(8, 9), kind: 'subtracted' });
  return steps && { coefficient, given, ...steps, halfSwarm: steps.answer, swarm: mul(steps.answer, 2) };
}
