/**
 * Counting choices without listing them, entries 110 to 112 and 114.
 * Shared: digit-sum and long-and-short build on `run` and `ways`. All numbers are exact whole numbers (bigint).
 */
export interface Step {
  /** How many things are chosen after this step: 1, 2, 3 and so on. It is also the number to divide by, in the lower row. */
  chosen: number;
  /** The number to multiply by, in the upper row: how many things are left to choose from. */
  left: number;
  /** The ways before this step times `left`. It counts every choice `chosen` times, once for each of its things coming last. */
  counted: bigint;
  /** The ways to choose so many things: `counted` divided by `chosen`, which always comes out whole. */
  ways: bigint;
}

const whole = (x: number) => Number.isSafeInteger(x) && x >= 0;

/**
 * The rule as one running product: things/1, times (things − 1)/2, times (things − 2)/3, and so on.
 * run(8) gives 8, 28, 56, 70, 56, 28, 8, 1 in `ways`. It stops after `most` steps, if given.
 * Null when there is nothing to choose from, or `most` is not a whole number from 0 to `things`.
 */
export function run(things: number, most = things): Step[] | null {
  if (!whole(things) || things < 1 || !whole(most) || most > things) return null;
  const steps: Step[] = [];
  let ways = 1n;
  for (let chosen = 1; chosen <= most; chosen++) {
    // Multiplied first, then divided, so that no fraction comes up on the way.
    const left = things - chosen + 1, counted = ways * BigInt(left);
    ways = counted / BigInt(chosen);
    steps.push({ chosen, left, counted, ways });
  }
  return steps;
}

/** In how many ways so many of the things can be chosen, when the order makes no difference. Choosing none is one way. */
export function ways(things: number, chosen: number): bigint | null {
  const steps = run(things, chosen);
  return steps && (steps.at(-1)?.ways ?? 1n);
}

/** All the ways to choose one or more, added up: 255 for eight doors. The way that chooses none is left out, as in entry 114. */
export function total(things: number): bigint | null {
  return run(things)?.reduce((sum, s) => sum + s.ways, 0n) ?? null;
}

/** In how many orders so many things can be chosen one after another: 8 × 7 = 56 for two doors out of eight. */
export function inOrder(things: number, chosen: number): bigint | null {
  return run(things, chosen)?.reduce((product, s) => product * BigInt(s.left), 1n) ?? null;
}
