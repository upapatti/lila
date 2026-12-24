/** Heaps of grain, entries 233 to 237: the way round gives the height, and the two together give what the heap holds. */
import { acrossOf } from './circle-and-ball.ts';
import { pointed, straight } from './digging.ts';
import { type Frac, type Num, div, frac, mul, sign } from './fraction.ts';

/** 233: the height is this part of the way round. */
export const GRAINS = { coarse: 10, fine: 11, bearded: 9 } as const;
export type Grain = keyof typeof GRAINS;

/** 235: how much of a whole heap stands in each place (note 1 to 235). */
export const PART = { open: frac(1), wall: frac(1, 2), inner: frac(1, 4), outer: frac(3, 4) } as const;
export type Place = keyof typeof PART;

const positive = (x: Num) => { if (sign(x) <= 0) throw new RangeError('a heap needs a length above zero'); };

/** 233 in Bhaskara's order: the height, a sixth of the way round, its square, and that times the height. */
export function heap(round: Num, grain: Grain) {
  positive(round);
  const height = div(round, GRAINS[grain]), sixth = div(round, 6), square = mul(sixth, sixth);
  return { round: mul(round, 1), height, sixth, square, content: mul(square, height) };
}

/** 235: make the measured edge up to a whole heap, find what that holds, and divide by the same multiplier. */
export function leaning(edge: Num, place: Place, grain: Grain) {
  const multiplier = div(1, PART[place]), whole = heap(mul(edge, multiplier), grain);
  return { multiplier, whole, content: div(whole.content, multiplier) };
}

/** Where the sixth comes from, with the way round taken as three times the way across (note 4 to 233): the floor by 203, the straight stack on it, and the third of it by 221. */
export function reason(round: Num, grain: Grain) {
  const { height } = heap(round, grain), across = div(round, 3), floor = mul(div(across, 4), round);
  return { across, floor, stack: straight(floor, height), content: pointed(floor, height) };
}

/** Ours: the same heap with the closer circle of 201. */
export function closer(round: Num, grain: Grain): Frac {
  const { height } = heap(round, grain);
  return pointed(mul(div(acrossOf(round, 'close'), 4), round), height);
}

/** The whole number of cubits nearest to the way round of a heap that holds this much, by the rule. */
export function nearestRound(content: Num, grain: Grain): number {
  positive(content);
  // The content is the cube of the way round over 36 times the divisor.
  const cube = mul(content, 36 * GRAINS[grain]);
  const target = 8n * cube.n, d = cube.d;
  // Past k + 1/2 when 8 times the cube is above (2k + 1) cubed.
  if (target <= d) return 0;
  let lo = 0n, hi = 1n;
  while (target > (2n * hi + 1n) ** 3n * d) [lo, hi] = [hi, hi << 1n];
  while (hi - lo > 1n) {
    const mid = (lo + hi) >> 1n;
    if (target > (2n * mid + 1n) ** 3n * d) lo = mid;
    else hi = mid;
  }
  return Number(hi);
}
