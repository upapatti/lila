/** The two apes, entries 154 and 155. One climbs down the tree and walks to the pond. The other leaps straight up, then goes straight to the pond. */
import { type Frac, type Num, add, div, mul, sign, sqrt, sub } from './fraction.ts';
import { nearestTenth } from './peacock-and-snake.ts';

function measured(tree: Num, pond: Num) {
  if (sign(tree) <= 0 || sign(pond) <= 0) throw new RangeError('the tree and the distance must be more than nothing');
}

/** Entry 154, in Bhaskara's order. Every tree and pond has an answer. */
export function leap(tree: Num, pond: Num) {
  measured(tree, pond);
  const product = mul(tree, pond);
  const divisor = add(mul(2, tree), pond);
  const height = div(product, divisor);
  const each = add(tree, pond);
  /** The note to 155 gives the whole upright and the hypotenuse. */
  return { product, divisor, leap: height, upright: add(tree, height), slant: sub(each, height), each };
}

/** Both journeys for any leap. The slant is a root, and `exact` is null when that is not a fraction. */
export function journeys(tree: Num, pond: Num, height: Num): { climber: Frac; slant: { square: Frac; exact: Frac | null; tenths: bigint }; longer: 'climber' | 'leaper' | 'neither' } {
  measured(tree, pond);
  if (sign(height) < 0) throw new RangeError('the leap goes up');
  const climber = add(tree, pond), upright = add(tree, height);
  const square = add(mul(upright, upright), mul(pond, pond));
  // Squares are compared, never roots, so the answer is exact.
  const spare = sub(climber, height), more = sign(spare) < 0 ? 1 : sign(sub(square, mul(spare, spare)));
  return { climber, slant: { square, exact: sqrt(square), tenths: nearestTenth(square) }, longer: more > 0 ? 'leaper' : more < 0 ? 'climber' : 'neither' };
}
