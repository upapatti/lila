/** Sums of squares and of cubes: entries 117 and 118. Sums are BigInt, so they are always exact. Lengths of tiles are small whole numbers. */
import { type Frac, add, div, floor, frac, mul } from './fraction.ts';
import { sumTo } from './stacked-sums.ts';

const isPeriod = (n: number) => Number.isSafeInteger(n) && n >= 1;
const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Both rules of entry 117 in Bhaskara's order, with every number on the way. Null when the last number is not a whole number of at least 1. */
export function rule(n: number) {
  if (!isPeriod(n)) return null;
  const plusOne = 2n * BigInt(n) + 1n, third: Frac = div(plusOne, 3), sum = sumTo(n), squares = mul(third, sum);
  if (squares.d !== 1n) throw new RangeError('not a whole number');
  return { plusOne, third, sum, squares: squares.n, cubes: sum * sum };
}

/** A flat piece, counted in small squares from a corner. */
export interface Tile { x: number; y: number; w: number; h: number }
/** One layer of a cube, or half of one, laid flat. `layer` counts the layers of the cube from the bottom, from 0. */
export interface Laid extends Tile { layer: number; half: boolean }

/** Cube k in its k layers, laid round the square that the smaller cubes make. y goes up from the corner that all the squares share. */
export function wrap(k: number) {
  if (!isPeriod(k)) throw new RangeError(`cube ${k}`);
  const before = Number(sumTo(k - 1)), after = before + k;
  // The two sides together are k - 1 layers long, for every k. The last layer fills the corner.
  const both = 2 * before, along = both / k;
  // Each arm is as long as the square before, and takes that many layers: a whole number, or a half more.
  const each = frac(before, k), whole = Number(floor(each)), cut = add(each, -whole).n !== 0n;
  const tiles: Laid[] = [];
  for (const i of upTo(whole)) tiles.push({ x: before, y: i * k, w: k, h: k, layer: i, half: false }, { x: i * k, y: before, w: k, h: k, layer: whole + i, half: false });
  if (cut) tiles.push({ x: before, y: whole * k, w: k, h: k / 2, layer: k - 2, half: true }, { x: whole * k, y: before, w: k / 2, h: k, layer: k - 2, half: true });
  tiles.push({ x: before, y: before, w: k, h: k, layer: k - 1, half: false });
  return { before, after, both, along, each, whole, cut, tiles };
}

/** The small cubes of all the cubes from 1 to n, laid in rows inside a square frame: the full rows, what is left for the last row, and how many are too many or too few. */
export function pour(n: number, side: number) {
  if (!isPeriod(n)) throw new RangeError(`the cubes up to ${n}`);
  if (!isPeriod(side)) throw new RangeError(`a frame of ${side}`);
  const cubes = rule(n)!.cubes, placesBig = BigInt(side) * BigInt(side);
  if (cubes > MAX_SAFE || placesBig > MAX_SAFE) throw new RangeError('too many cubes for a frame');
  const total = Number(cubes), places = Number(placesBig);
  return { total, rows: Math.floor(total / side), rest: total % side, over: Math.max(0, total - places), empty: Math.max(0, places - total) };
}

/** Three sets of the squares of 1 to n, in an oblong as long as the sum of 1 to n and 2n + 1 across. Two sets are whole. In the third, each square is cut into strips of 1, 3, 5 and so on. `square` says which one a piece comes from. */
export function threeSets(n: number): (Tile & { set: 0 | 1 | 2; square: number })[] {
  if (!isPeriod(n)) throw new RangeError(`the squares up to ${n}`);
  return upTo(n).flatMap((i) => {
    const k = i + 1, x = Number(sumTo(i)), across = 2 * n + 1;
    return [
      { x, y: 0, w: k, h: k, set: 0 as const, square: k },
      { x, y: across - k, w: k, h: k, set: 1 as const, square: k },
      ...upTo(k).map((c) => ({ x: x + c, y: k, w: 1, h: across - 2 * k, set: 2 as const, square: n - i + c })),
    ];
  });
}
