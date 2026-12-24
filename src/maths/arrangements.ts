/** Arranging digits, entries 267 to 273: how many numbers some digits can make, and what those numbers add up to. All in exact whole numbers. */

const whole = (n: number) => Number.isSafeInteger(n) && n >= 0;

/** 1 × 2 × 3 and so on up to n: the orders of n different things (267, 269). For no things it is 1. */
export function factorial(n: number): bigint {
  if (!whole(n)) throw new RangeError(`factorial of ${n}`);
  let product = 1n;
  for (let i = 2n; i <= BigInt(n); i++) product *= i;
  return product;
}

/** `from` × (from − 1) and so on, for as many factors as there are places (272): the ways to fill the places from `from` different things, each used once. It is 0 when there are too few things. */
export function fillPlaces(from: number, places: number): bigint {
  if (!whole(from) || !whole(places)) throw new RangeError(`${places} places from ${from}`);
  let product = 1n;
  for (let i = 0; i < places; i++) product *= BigInt(Math.max(0, from - i));
  return product;
}

/** Each different thing with how many times it is there, in the order in which they first appear. */
export function tally<T>(things: readonly T[]): { thing: T; times: number }[] {
  const seen = new Map<T, number>();
  for (const t of things) seen.set(t, (seen.get(t) ?? 0) + 1);
  return [...seen].map(([thing, times]) => ({ thing, times }));
}

export interface Total {
  /** The orders of the tiles, as if all were different (267). */
  orders: bigint;
  /** How many of those orders read the same (270). It is 1 when no digits are alike. */
  alike: bigint;
  /** The different numbers: `orders` ÷ `alike`. */
  numbers: bigint;
  /** The sum of the digits. */
  digits: bigint;
  /** `numbers` × `digits`. */
  product: bigint;
  /** `product` ÷ the number of digits: what the digits in any one place add up to. */
  column: bigint;
  /** `column` written once in each place and added: the sum of all the numbers. */
  sum: bigint;
}

/**
 * Bhaskara's steps (267 and 270) for any digits from 0 to 9, or null when there are none or one of them is not a digit.
 * A zero counts as any other digit, so 0 and 5 make 05 and 50.
 */
export function addAll(tiles: readonly number[]): Total | null {
  if (!tiles.length || tiles.some((d) => !whole(d) || d > 9)) return null;
  const orders = factorial(tiles.length);
  const alike = tally(tiles).reduce((p, { times }) => p * factorial(times), 1n);
  const numbers = orders / alike;
  const digits = BigInt(tiles.reduce((a, b) => a + b, 0));
  // Both divisions are always exact: `column` is a whole number of digits added up.
  const product = numbers * digits, column = product / BigInt(tiles.length);
  let sum = 0n;
  for (let i = 0; i < tiles.length; i++) sum += column * 10n ** BigInt(i);
  return { orders, alike, numbers, digits, product, column, sum };
}

/** The most tiles that `everyNumber` writes out. Six tiles make 720 numbers, and eight would make 40320. */
export const MOST_LISTED = 6;

/** Every different number the tiles make, each as its digits, smallest first. */
export function everyNumber(tiles: readonly number[]): number[][] {
  if (tiles.length > MOST_LISTED) throw new RangeError(`${tiles.length} tiles are too many to list`);
  if (!tiles.length) return [[]];
  return tally([...tiles].sort((a, b) => a - b)).flatMap(({ thing }) => {
    const rest = [...tiles];
    rest.splice(rest.indexOf(thing), 1);
    return everyNumber(rest).map((r) => [thing, ...r]);
  });
}

/** The orders of the tiles that read just as they stand now. Each order lists places in `tiles`. */
export function sameReading(tiles: readonly number[]): number[][] {
  return everyNumber(tiles.map((_, i) => i)).filter((order) => order.every((from, i) => tiles[from] === tiles[i]));
}
