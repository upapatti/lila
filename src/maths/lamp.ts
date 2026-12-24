/**
 * A stick in lamplight: entries 240 to 244.
 * A straight ray goes from the flame over the stick's top to the tip of the shadow. Any three of the stick, its distance from
 * the lamp, the height of the flame and the shadow give the fourth, by the rule of three.
 * All lengths of one call are in the same unit. The book gives the stick and the shadow in fingers and the rest in cubits.
 */
import { type Frac, type Num, div, mul, add, sign, sub } from './fraction.ts';
import { direct } from './rule-of-three.ts';

/** Entry 5: "four times six fingers, a cubit". */
export const FINGERS = 24;
export const toCubits = (fingers: Num): Frac => div(fingers, FINGERS);
export const toFingers = (cubits: Num): Frac => mul(cubits, FINGERS);

function check(stick: Num, ...others: Num[]) {
  if (sign(stick) <= 0) throw new RangeError('the stick must have a length');
  if (others.some((x) => sign(x) < 0)) throw new RangeError('a length can’t be less than nothing');
}

/**
 * Entry 240: the stick times its distance, divided by the flame less the stick, is the shadow.
 * 1/2 × 3 ÷ (7/2 − 1/2) = 1/2 cubit, which is 12 fingers (241).
 * Null when the flame is level with the stick's top or lower: the ray never comes down to the ground.
 */
export function shadowOf(stick: Num, distance: Num, flame: Num) {
  check(stick, distance, flame);
  const above = sub(flame, stick);
  if (sign(above) <= 0) return null;
  const { product, answer } = direct(above, distance, stick);
  return { product, above, shadow: answer };
}

/**
 * Entry 242: the stick times its distance, divided by the shadow, and the stick added, is the height of the flame.
 * 1/2 × 3 ÷ 2/3 + 1/2 = 11/4 cubits (243). Null when there is no shadow.
 */
export function flameOf(stick: Num, distance: Num, shadow: Num) {
  check(stick, distance, shadow);
  if (sign(shadow) === 0) return null;
  const { product, answer } = direct(shadow, stick, distance);
  return { product, above: answer, flame: add(answer, stick) };
}

/**
 * Entry 244: the shadow times the flame less the stick, divided by the stick, is the distance.
 * 2/3 × (11/4 − 1/2) ÷ 1/2 = 3 cubits. Null when the flame is level with the stick's top or lower.
 */
export function distanceOf(stick: Num, shadow: Num, flame: Num) {
  check(stick, shadow, flame);
  const above = sub(flame, stick);
  if (sign(above) <= 0) return null;
  const { product, answer } = direct(stick, shadow, above);
  return { above, product, distance: answer };
}
