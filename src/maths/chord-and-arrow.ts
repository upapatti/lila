/** A chord of a circle and its arrow, the short piece of the diameter between the middle of the chord and the arc. Entries 206 to 208. */
import { type Frac, type Num, add, div, mul, sign, sqrt, sub } from './fraction.ts';

const lengths = (...all: Num[]) => { if (all.some((x) => sign(x) <= 0)) throw new RangeError('every length must be more than nothing'); };

/**
 * Entry 206, first part, in its order. Gives null when the chord is longer than the diameter.
 * `product` is always exact. `root`, `remainder`, `arrow` and `rest` are null when it has no exact square root.
 */
export function arrowOf(diameter: Num, chord: Num) {
  lengths(diameter, chord);
  if (sign(sub(chord, diameter)) > 0) return null;
  const sum = add(diameter, chord), difference = sub(diameter, chord), product = mul(sum, difference), root = sqrt(product);
  const remainder = root && sub(diameter, root), arrow = remainder && div(remainder, 2);
  return { sum, difference, product, root, remainder, arrow, /** The rest of the diameter. */ rest: arrow && sub(diameter, arrow) };
}

/**
 * Entry 206, second part. `product` is the square of half the chord, always exact; `half` and `chord` are null when it has no exact square root.
 * The longer piece of the diameter gives the same chord as the shorter. Gives null when the arrow is not less than the diameter.
 */
export function chordOf(diameter: Num, arrow: Num) {
  lengths(diameter, arrow);
  const rest = sub(diameter, arrow);
  if (sign(rest) <= 0) return null;
  const product = mul(rest, arrow), half = sqrt(product);
  return { rest, product, half, chord: half && mul(half, 2) };
}

/** Entry 206, third part. Any chord and arrow fit exactly one circle. */
export function diameterOf(chord: Num, arrow: Num): { half: Frac; squared: Frac; rest: Frac; diameter: Frac } {
  lengths(chord, arrow);
  const half = div(chord, 2), squared = mul(half, half), rest = div(squared, arrow);
  return { half, squared, rest, diameter: add(rest, arrow) };
}

/** The right triangle in the proof (note 2 to 206): half the chord, the radius less the arrow, and the radius. */
export function halfTriangle(diameter: Num, chord: Num, arrow: Num): { half: Frac; upright: Frac; radius: Frac } {
  lengths(diameter, chord, arrow);
  const radius = div(diameter, 2);
  return { half: div(chord, 2), upright: sub(radius, arrow), radius };
}

/** Is a chord too short (-1), right (0) or too long (1) to cross the circle this far from its edge? Compares squares, so it is exact. */
export function fit(diameter: Num, chord: Num, arrow: Num): -1 | 0 | 1 {
  const there = chordOf(diameter, arrow);
  if (!there) throw new RangeError('the arrow must be less than the diameter');
  return sign(sub(diameterOf(chord, arrow).squared, there.product));
}
