import { type Frac, type Num, add, div, equal, mul, sign, sub } from './fraction.ts';

/**
 * Entry 147, in its order: square the ground between root and tip, divide by the bamboo, add to the bamboo and
 * take away, halve both. Null when the tip would have to land as far off as the bamboo is long, or farther:
 * then nothing is left standing.
 */
export function breakOf(bamboo: Num, ground: Num) {
  if (sign(bamboo) <= 0 || sign(ground) <= 0 || sign(sub(bamboo, ground)) <= 0) return null;
  const square = mul(ground, ground), difference = div(square, bamboo);
  const sum = add(bamboo, difference), rest = sub(bamboo, difference);
  return { square, difference, sum, rest, fallen: div(sum, 2), standing: div(rest, 2) };
}

export type Landing =
  /** The fallen part is shorter than the standing part. Hanging straight down, its tip is `gap` above the ground. */
  | { on: 'air'; fallen: Frac; gap: Frac }
  /** The tip is on the ground. `square` is the square of its distance from the root. */
  | { on: 'ground'; fallen: Frac; square: Frac };

/** Where the tip goes when the bamboo breaks `standing` above the root. */
export function landing(bamboo: Num, standing: Num): Landing {
  const fallen = sub(bamboo, standing);
  if (sign(standing) <= 0 || sign(fallen) <= 0) throw new RangeError('the break must be between the root and the tip');
  const gap = sub(standing, fallen);
  if (sign(gap) > 0) return { on: 'air', fallen, gap };
  return { on: 'ground', fallen, square: sub(mul(fallen, fallen), mul(standing, standing)) };
}

/** Does the tip hang in the air, fold down to the root, or land short of the mark, on it, or past it? */
export function judge(bamboo: Num, ground: Num, standing: Num): 'air' | 'root' | 'short' | 'on' | 'past' {
  const l = landing(bamboo, standing);
  if (l.on === 'air') return 'air';
  if (equal(l.square, 0)) return 'root';
  const by = sign(sub(l.square, mul(ground, ground)));
  return by < 0 ? 'short' : by > 0 ? 'past' : 'on';
}
