import { type Frac, type Num, div, equal, mul, sign, sub, toNumber } from './fraction.ts';

/** Entries 209 to 211: the side of each regular figure in a circle 120000 across, from three sides to nine. */
export const CIRCLE = 120000;
export const NUMBERS: Readonly<Record<number, number>> = { 3: 103923, 4: 84853, 5: 70534, 6: 60000, 7: 52055, 8: 45922, 9: 41031 };

/** The rule: multiply the diameter by the number for the figure, and divide by 120000. Null when the rule has no number, or there is no circle. */
export function sideByRule(sides: number, diameter: Num): { number: number; product: Frac; side: Frac } | null {
  const number = NUMBERS[sides];
  if (number === undefined || sign(diameter) <= 0) return null;
  const product = mul(diameter, number);
  return { number, product, side: div(product, CIRCLE) };
}

/** The true side, by the modern sine. Not a fraction except for six sides, so this is a near value, good to about 15 digits. */
export function trueSide(sides: number, diameter: Num): number {
  if (!Number.isSafeInteger(sides) || sides < 3 || sign(diameter) <= 0) throw new RangeError('a polygon needs at least three sides and a positive circle');
  return toNumber(diameter) * Math.sin(Math.PI / sides);
}

/**
 * Do so many equal chords come back exactly to where they began, after any number of turns? Decided with fractions alone:
 * c, the cosine of one chord's arc, is a fraction, and the cosine of n arcs follows from it. It is 1 only at the start.
 */
export function returns(sides: number, chord: Num, diameter: Num): boolean {
  if (!Number.isSafeInteger(sides) || sides < 1) throw new RangeError('sides must be a positive whole number');
  if (sign(diameter) <= 0 || sign(chord) <= 0 || sign(sub(diameter, chord)) < 0) return false;
  const s = div(chord, diameter), c = sub(1, mul(2, mul(s, s)));
  let before: Frac = sub(1, 0), now = c;
  for (let i = 1; i < sides; i++) [before, now] = [now, sub(mul(2, mul(c, now)), before)];
  return equal(now, 1);
}

export interface Walk {
  /** The arc over one chord, in radians. */
  arc: number;
  /** How many times round the circle all the chords go. */
  turns: number;
  /** What is left of one turn, measured along the rim. Negative when the chords pass the start. Exactly 0 when they close. */
  rest: number;
}
/** Lays equal chords round a circle, end to end. Null when a chord doesn't fit in the circle. */
export function walkRound(sides: number, chord: Num, diameter: Num): Walk | null {
  if (!Number.isSafeInteger(sides) || sides < 1 || sign(chord) <= 0 || sign(diameter) <= 0 || sign(sub(diameter, chord)) < 0) return null;
  const arc = 2 * Math.asin(Math.min(1, toNumber(div(chord, diameter)))), turns = (sides * arc) / (2 * Math.PI);
  if (Math.abs(turns - 1) < 1e-9 && returns(sides, chord, diameter)) return { arc, turns: 1, rest: 0 };
  return { arc, turns, rest: Math.PI * toNumber(diameter) * (1 - turns) };
}
