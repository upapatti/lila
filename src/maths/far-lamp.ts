/**
 * A lamp out of reach, measured with one stick set up in two places: entries 245 and 246.
 * The stick is first put anywhere, then moved straight away from the lamp. All lengths of one call are in the same unit.
 */
import { type Num, add, sign, sub } from './fraction.ts';
import { direct } from './rule-of-three.ts';

/** The stick, its shadow in the first and in the second place, and how far the stick was moved. */
export interface Measured { stick: Num; first: Num; second: Num; moved: Num }

/** How much longer the second shadow is. Null when it isn't longer: then no lamp makes these shadows. */
function longer({ stick, first, second, moved }: Measured) {
  if ([stick, first, second, moved].some((x) => sign(x) <= 0)) throw new RangeError('every length must be more than nothing');
  const difference = sub(second, first);
  return sign(difference) > 0 ? difference : null;
}

/**
 * Entry 245: a shadow times the distance between the tips of the shadows, divided by the difference of the shadows, is the base.
 * The base goes from the foot of the lamp to the tip of that shadow. The base times the stick, divided by the shadow, is the height of the flame.
 * 8 × 52 ÷ 4 = 104 and 12 × 52 ÷ 4 = 156. Both ways the flame is 156 fingers up, 6 1/2 cubits (246).
 */
export function farLamp(m: Measured) {
  const difference = longer(m);
  if (!difference) return null;
  const between = sub(add(m.moved, m.second), m.first);
  const at = (shadow: Num) => {
    const base = direct(difference, between, shadow), flame = direct(shadow, m.stick, base.answer);
    return { shadow, product: base.product, base: base.answer, flame: flame.answer };
  };
  return { between, difference, first: at(m.first), second: at(m.second) };
}

/**
 * The slip of taking the distance between the two places of the stick for the distance between the tips.
 * It gives the distance to the first place of the stick, not to the tip, and a flame that is too low by the length of the stick: 96 and 144.
 */
export function forgotten(m: Measured) {
  const difference = longer(m);
  if (!difference) return null;
  const base = direct(difference, m.moved, m.first).answer;
  return { base, flame: direct(m.first, m.stick, base).answer };
}
