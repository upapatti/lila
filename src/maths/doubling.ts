/** Entries 127 to 129. The sum of gifts that are multiplied by the same number every day, with the power found by squaring. */
import { type Frac, type Num, add, div, equal, frac, mul, sub } from './fraction.ts';

/** What Bhaskara notes down: "square" where the count was even, "multiply" where it was odd. */
export type Note = 'square' | 'multiply';

/** One note of the way down, with what it gives on the way back up. */
export interface Noted {
  /** The count that is halved or lessened by one. On the way up, how many times the multiplier has been multiplied together once this note is done. */
  count: number;
  note: Note;
  /** The count that is left: half of it, or one less. */
  left: number;
  /** The multiplier taken `count` times. */
  value: Frac;
}
export interface Power { value: Frac; /** In the order they are written, so the last one is the first to be done. */ notes: Noted[] }

const whole = (n: number, from: number) => { if (!Number.isSafeInteger(n) || n < from) throw new RangeError(`not a whole number from ${from} up: ${n}`); };

/**
 * `multiplier` multiplied together `times` times, by squaring (127).
 * Going down: an odd count loses one and is noted "multiply", an even one is halved and is noted "square", until nothing is left.
 * Going up: start from 1 and follow the notes from the last back to the first.
 * power(2, 30).value is 1073741824, and the counts of its notes are 30, 15, 14, 7, 6, 3, 2, 1.
 */
export function power(multiplier: Num, times: number): Power {
  whole(times, 0);
  const down: Omit<Noted, 'value'>[] = [];
  for (let count = times; count > 0;) {
    const odd = count % 2 === 1, left = odd ? count - 1 : count / 2;
    down.push({ count, note: odd ? 'multiply' : 'square', left });
    count = left;
  }
  let value = frac(1);
  const notes: Noted[] = [];
  for (const d of [...down].reverse()) {
    value = d.note === 'square' ? mul(value, value) : mul(value, multiplier);
    notes.unshift({ ...d, value });
  }
  return { value, notes };
}

export interface Sum { power: Power; /** The power less one. */ lessened: Frac; /** The multiplier less one. */ divisor: Frac; quotient: Frac; sum: Frac; /** The gift that would come after the last one. */ next: Frac }

/** The whole rule, in Bhaskara's order. Null when the multiplier is 1: then the rule divides by zero. */
export function progression(first: Num, multiplier: Num, days: number): Sum | null {
  whole(days, 1);
  if (equal(multiplier, 1)) return null;
  const p = power(multiplier, days), lessened = sub(p.value, 1), divisor = sub(multiplier, 1), quotient = div(lessened, divisor);
  return { power: p, lessened, divisor, quotient, sum: mul(quotient, first), next: mul(first, p.value) };
}

/** Every gift and the total so far, one day at a time. */
export function daily(first: Num, multiplier: Num, days: number): { gift: Frac; total: Frac }[] {
  whole(days, 1);
  let gift = add(first, 0), total = frac(0);
  return Array.from({ length: days }, (_, i) => {
    if (i) gift = mul(gift, multiplier);
    total = add(total, gift);
    return { gift, total };
  });
}

/** The money of entry 2, largest coin first, in cowry shells. */
export const COINS = { nishka: 20n * 4n * 16n * 16n, dramma: 20n * 4n * 16n, pana: 20n * 4n, kakini: 20n, shell: 1n } as const;
export type Coin = keyof typeof COINS;
/** A number of shells in the largest coins that fit. */
export function coins(shells: bigint): Record<Coin, bigint> {
  if (shells < 0n) throw new RangeError('fewer than no shells');
  const out = {} as Record<Coin, bigint>;
  for (const [name, worth] of Object.entries(COINS) as [Coin, bigint][]) { out[name] = shells / worth; shells %= worth; }
  return out;
}

/** The fewest presses that, with only "square" and "multiply" to use, lead from the multiplier itself to `times` of them. The first note only sets the multiplier down. */
export function fewest(times: number) {
  whole(times, 1);
  return power(1, times).notes.length - 1;
}
