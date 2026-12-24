/** Chords from arcs without a table, and back again. Entries 213 to 216. The rules are near ones, but their results are exact fractions. */
import { type Frac, type Num, add, div, equal, frac, mul, sign, sqrt, sub, toNumber } from './fraction.ts';

function inside(arc: Num, circumference: Num, diameter: Num) {
  if (sign(circumference) <= 0 || sign(diameter) <= 0) throw new RangeError('the circle must have a size');
  if (sign(arc) <= 0 || sign(sub(circumference, arc)) <= 0) throw new RangeError('the arc must be part of the circle');
}

/** Entry 213, in its order. The circumference and arc may be in any unit, such as eighteenths. */
export function quickChord(arc: Num, circumference: Num, diameter: Num) {
  inside(arc, circumference, diameter);
  const rest = sub(circumference, arc);
  const first = mul(rest, arc);
  const quarter = div(mul(circumference, circumference), 4);
  const five = mul(quarter, 5);
  const remainder = sub(five, first);
  const fourDiameters = mul(diameter, 4);
  const taken = mul(first, fourDiameters);
  return { rest, first, quarter, five, remainder, fourDiameters, taken, chord: div(taken, remainder) };
}

/** Note 2 to 213: the same chord as a proportion, first plain, then with the square of the distance to halfway added to the first term. */
export function byProportion(arc: Num, circumference: Num, diameter: Num) {
  inside(arc, circumference, diameter);
  const half = div(circumference, 2);
  const first = mul(arc, sub(circumference, arc));
  const fourGreatest = mul(4, mul(half, half)), fourDiameters = mul(diameter, 4);
  const complement = sub(half, arc), added = mul(complement, complement), divisor = add(fourGreatest, added);
  const plain = div(mul(first, fourDiameters), fourGreatest);
  return { first, fourGreatest, fourDiameters, complement, added, divisor, plain, chord: div(mul(first, fourDiameters), divisor) };
}

/**
 * Ours: a family of curves through the same top. Without a bend it is the plain proportion. With a bend of 1 it is Bhaskara's rule,
 * because five quarter squares less the first product are four of them and the square of the distance to halfway.
 */
export function bentChord(arc: Num, bend: Num, circumference: Num, diameter: Num): Frac {
  if (sign(bend) < 0) throw new RangeError('the curve bends one way only');
  const { first, fourGreatest, fourDiameters, added } = byProportion(arc, circumference, diameter);
  return div(mul(first, fourDiameters), add(fourGreatest, mul(bend, added)));
}

/** Entry 215. The arc is null when the root is not a fraction; `about` is then only a near value. */
export function quickArc(chord: Num, circumference: Num, diameter: Num) {
  if (sign(circumference) <= 0 || sign(diameter) <= 0) throw new RangeError('the circle must have a size');
  if (sign(chord) <= 0 || sign(sub(diameter, chord)) < 0) throw new RangeError('no chord is longer than the diameter');
  const square = mul(circumference, circumference), quarter = div(square, 4);
  const product = mul(mul(square, div(chord, 4)), 5);
  const divisor = add(chord, mul(diameter, 4));
  const quotient = div(product, divisor);
  const remainder = sub(quarter, quotient);
  const half = div(circumference, 2), root = sqrt(remainder);
  return { square, quarter, product, divisor, quotient, remainder, root, arc: root && sub(half, root), about: toNumber(half) - Math.sqrt(toNumber(remainder)) };
}

/** The true chord, in floating point: always "about". */
export const trueChord = (arc: Num, circumference: Num, diameter: Num): number => {
  inside(arc, circumference, diameter);
  return toNumber(diameter) * Math.sin(Math.PI * toNumber(div(arc, circumference)));
};

/** The true chords known without sines: a radius over a sixth of the circle, and a diameter over half. */
export function knownChord(arc: Num, circumference: Num, diameter: Num): Frac | null {
  inside(arc, circumference, diameter);
  const share = div(arc, circumference);
  if (equal(share, frac(1, 2))) return add(diameter, 0);
  return equal(share, frac(1, 6)) || equal(share, frac(5, 6)) ? div(diameter, 2) : null;
}

/** How much too long the rule is, about. It is exactly 0 where the true chord is known and the same. */
export function gap(arc: Num, circumference: Num, diameter: Num): number {
  const { chord } = quickChord(arc, circumference, diameter), known = knownChord(arc, circumference, diameter);
  return known ? toNumber(sub(chord, known)) : toNumber(chord) - trueChord(arc, circumference, diameter);
}
