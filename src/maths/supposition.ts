import { type Frac, type Num, div, frac, mul, sign, sub } from './fraction.ts';

/** Entry 54: where an assumed swarm goes, in the order the book works it. */
export function swarm54(swarm: Num) {
  const fifth = mul(swarm, frac(1, 5));
  const third = mul(swarm, frac(1, 3));
  const difference = sub(third, fifth);
  const triple = mul(difference, 3);
  const left = sub(sub(sub(swarm, fifth), third), triple);
  return { fifth, third, difference, triple, left };
}

/**
 * Entry 50, the rule of supposition. Treat any assumed number as the question says,
 * then: given x assumed / result.
 * Right only when every step multiplies, divides, or takes a fraction of the unknown.
 */
export function supposition(given: Num, assumed: Num, question: (x: Num) => Frac) {
  if (sign(assumed) === 0) throw new RangeError('assume a number other than zero');
  const result = question(assumed);
  if (sign(result) === 0) throw new RangeError('the question leaves nothing of the assumed number');
  const product = mul(given, assumed);
  return { result, product, answer: div(product, result) };
}
