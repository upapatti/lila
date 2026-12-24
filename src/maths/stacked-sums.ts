/** Sums of 1, 2, 3 and so on, and the sums of those sums: entries 115 and 116. Whole numbers are BigInt, so they are always exact. */
import { type Frac, add, div, frac, mul } from './fraction.ts';

/** Bhaskara calls the last number the period. */
const isPeriod = (n: number | bigint) => (typeof n === 'bigint' ? n >= 1n : Number.isSafeInteger(n) && n >= 1);
const whole = (x: Frac): bigint => {
  if (x.d !== 1n) throw new RangeError('not a whole number');
  return x.n;
};

/** 1 + 2 + ... + n: a staircase. 0 for no steps at all, so that differences of staircases work too. */
export function sumTo(n: number | bigint): bigint {
  if (n === 0 || n === 0n) return 0n;
  if (!isPeriod(n)) throw new RangeError(`the sum of the numbers up to ${n}`);
  const k = BigInt(n);
  return (k * (k + 1n)) / 2n;
}

/** The sum of the sums, 1 + 3 + 6 + ... up to the sum of 1 to n: a pile of staircases. */
export function sumOfSums(n: number | bigint): bigint {
  return (sumTo(n) * (BigInt(n) + 2n)) / 3n;
}

/** The totals so far of any list: 1, 2, 3 gives 1, 3, 6. */
export function runningSums(list: readonly (number | bigint)[]): bigint[] {
  let so = 0n;
  return list.map((x) => (so += BigInt(x)));
}

/** Both rules of entry 115 in Bhaskara's order, with every number on the way. Null when the last number is not a whole number of at least 1. */
export function rule(n: number) {
  if (!isPeriod(n)) return null;
  const half = frac(n, 2), next = add(n, 1), sum = mul(half, next);
  const plusTwo = add(n, 2), product = mul(sum, plusTwo), summed = div(product, 3);
  return { half, next: whole(next), sum: whole(sum), plusTwo: whole(plusTwo), product: whole(product), summed: whole(summed) };
}

/** Ganesa's reason, in note 5 to 115: the middle figure, half of the first and last together. It is one of the numbers only when n is odd. */
export function middle(n: number) {
  if (!isPeriod(n)) throw new RangeError(`the middle of 1 to ${n}`);
  const figure = div(add(1, n), 2);
  return { figure, isStep: figure.d === 1n, sum: whole(mul(figure, n)) };
}

/** A square in the plane, counted from 0: column, then row from the floor up. */
export type Square = readonly [x: number, y: number];
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);

/** The staircase: columns of 1, 2, ... n squares on the floor. */
export const staircase = (n: number): Square[] => upTo(n).flatMap((x) => upTo(x + 1).map((y) => [x, y] as const));

/** The same staircase turned half round. With `gap` 0 it fills the oblong n wide and n + 1 high above the first. A gap leaves it that many columns to the left, a gap below 0 pushes it too far. */
export const turned = (n: number, gap = 0): Square[] => staircase(n).map(([x, y]) => [n - 1 - x - gap, n - y] as const);

/** How far the two staircases are from an oblong: the columns between them, and the squares covered twice. */
export function meeting(n: number, gap: number) {
  const first = new Set(staircase(n).map(String));
  const twice = turned(n, gap).filter((s) => first.has(String(s))).length;
  return { fits: gap === 0, apart: Math.max(0, gap), over: Math.max(0, -gap), twice };
}

/** A brick in space, counted from 0. z goes up. */
export type Brick = readonly [x: number, y: number, z: number];

/** The pile of staircases on the floor: the one for n at the bottom, then n - 1, and so on, lined up at the end where each has one brick. */
export function pile(n: number): Brick[] {
  return upTo(n).flatMap((z) => upTo(n - z).flatMap((back) => upTo(n - z - back).map((side) => [z + back, z + back + side, z] as const)));
}

export type Way = 'standing' | 'side' | 'hanging';
/** Six piles that fill the block of n by n + 1 by n + 2, in an order that can be watched from the corner at 0, 0. Three are the pile itself, turned, and three are its mirror image. */
export function sixPiles(n: number): { way: Way; mirrored: boolean; bricks: Brick[] }[] {
  // A place in the pile, told by three numbers with a <= b <= c < n. Each pile of the six reads them along other edges of the block.
  const places = pile(n).map(([x, y, z]) => ({ a: n - 1 - y, b: n - 1 - x, c: n - 1 - z }));
  const put = (way: Way, mirrored: boolean, at: (p: { a: number; b: number; c: number }) => Brick) => ({ way, mirrored, bricks: places.map(at) });
  return [
    put('standing', false, ({ a, b, c }) => [n - 1 - b, n - a, n - 1 - c]),
    put('standing', true, ({ a, b, c }) => [n - 1 - a, n - 1 - b, n - 1 - c]),
    put('side', true, ({ a, b, c }) => [a, c + 1, b + 1]),
    put('side', false, ({ a, b, c }) => [n - 1 - a, n - 1 - c, n - b]),
    put('hanging', false, ({ a, b, c }) => [a, b + 1, c + 2]),
    put('hanging', true, ({ a, b, c }) => [b, a, c + 2]),
  ];
}

/** The size of the block that six piles fill, and how many bricks that is. */
export const block = (n: number) => ({ x: n, y: n + 1, z: n + 2, bricks: BigInt(n) * BigInt(n + 1) * BigInt(n + 2) });

/** Which pile, 0 to 5, holds each place of one layer of the block: `rows[y][x]`. */
export function layer(n: number, z: number): number[][] {
  const rows = upTo(n + 1).map(() => new Array<number>(n).fill(-1));
  sixPiles(n).forEach((p, i) => { for (const [x, y, up] of p.bricks) if (up === z) rows[y]![x] = i; });
  return rows;
}
