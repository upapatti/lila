/** Entries 248-262. Find whole numbers with dividend x multiplier + additive = divisor x quotient. */

export interface Division { long: number; short: number; quotient: number; remainder: number }
export interface Pair { quotient: number; multiplier: number }
/** One step back up the column, and the pair it leaves. `sign` says which way the check comes out. */
export interface Rise { by: number; upper: number; lower: number; result: number; long: number; short: number; sign: 1 | -1 }

export interface Solved {
  kind: 'solved';
  measure: number;
  dividend: number;
  divisor: number;
  /** Reduced additive without its sign. */
  additive: number;
  /** 'column' is the full method; 'cipher' is entry 260, where the divisor measures the additive. */
  method: 'column' | 'cipher';
  divisions: Division[];
  rises: Rise[];
  found: Pair;
  /** How many times both were cut down (entry 258: the same number for each). */
  cuts: number;
  abraded: Pair;
  /** After the correction for an odd number of quotients (entry 252). */
  positive: Pair;
  /** After the correction for a subtractive quantity (entry 256). Null when the additive is positive. */
  negative: Pair | null;
  /** The smallest multiplier from 0 up whose quotient is not negative. */
  answer: Pair;
}
export interface Impossible { kind: 'impossible'; measure: number }

export function commonMeasure(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

const from = (abrader: Pair, p: Pair): Pair => ({ quotient: abrader.quotient - p.quotient, multiplier: abrader.multiplier - p.multiplier });
const shift = (abrader: Pair, p: Pair, times: number): Pair => ({ quotient: p.quotient + times * abrader.quotient, multiplier: p.multiplier + times * abrader.multiplier });

/** Inputs up to 9999 keep every step far inside exact whole-number range. */
export function pulveriser(dividend: number, divisor: number, additive: number): Solved | Impossible {
  const ok = (n: number) => Number.isInteger(n) && Math.abs(n) <= 9999;
  if (!ok(dividend) || !ok(divisor) || !ok(additive) || dividend < 1 || divisor < 1) throw new RangeError('whole numbers up to 9999, dividend and divisor positive');

  const measure = commonMeasure(dividend, divisor);
  if (additive % measure !== 0) return { kind: 'impossible', measure };
  const a = dividend / measure, b = divisor / measure, c = Math.abs(additive) / measure;
  const abrader: Pair = { quotient: a, multiplier: b };

  const divisions: Division[] = [];
  const rises: Rise[] = [];
  let found: Pair, cuts = 0, abraded: Pair, positive: Pair;
  const method = c % b === 0 ? 'cipher' : 'column';

  if (method === 'cipher') {
    found = abraded = positive = { quotient: c / b, multiplier: 0 };
  } else {
    let long = a, short = b;
    do {
      const quotient = Math.floor(long / short), remainder = long % short;
      divisions.push({ long, short, quotient, remainder });
      [long, short] = [short, remainder];
    } while (short !== 1);

    let upper = c, lower = 0;
    let sign: 1 | -1 = 1;
    for (const d of [...divisions].reverse()) {
      const result = d.quotient * upper + lower;
      sign = sign === 1 ? -1 : 1;
      rises.push({ by: d.quotient, upper, lower, result, long: d.long, short: d.short, sign });
      [upper, lower] = [result, upper];
    }
    found = { quotient: upper, multiplier: lower };
    cuts = Math.min(Math.floor(lower / b), Math.floor(upper / a));
    abraded = shift(abrader, found, -cuts);
    positive = divisions.length % 2 ? from(abrader, abraded) : abraded;
  }

  const negative = additive < 0 ? from(abrader, positive) : null;
  let answer = negative ?? positive;
  while (answer.quotient < 0 || answer.multiplier < 0) answer = shift(abrader, answer, 1);
  while (answer.multiplier >= b && answer.quotient >= a) answer = shift(abrader, answer, -1);
  return { kind: 'solved', measure, dividend: a, divisor: b, additive: c, method, divisions, rises, found, cuts, abraded, positive, negative, answer };
}

/** Entry 262: further answers, adding the reduced dividend and divisor `times` over. */
export const another = (s: Solved, times: number): Pair => shift({ quotient: s.dividend, multiplier: s.divisor }, s.answer, times);

/** One question on the way down: left x multiplier + (sign x additive) = right x quotient. */
export interface Rung { left: number; right: number; multiplier: number; quotient: number }
export interface Ladder {
  /** The reduced question first, then one for every division. The pairs are the ones the column leaves. */
  rungs: Rung[];
  /** Whether the question adds (1) or takes away (-1). */
  asked: 1 | -1;
  /** What the column really answers, on every rung: adding after an even number of divisions, taking away after an odd number (entry 252, note to Vija-ganita 57). */
  answered: 1 | -1;
}
/**
 * Every division leaves the same question with one number smaller. The remainder takes the place of the number divided,
 * first on the left, then on the right, so the multiplier stays the same after an even division and the quotient after an odd one.
 */
export function ladder(s: Solved): Ladder {
  const asked = s.negative ? -1 : 1, answered = s.divisions.length % 2 ? -1 : 1;
  const rungs: Rung[] = [{ left: s.dividend, right: s.divisor, multiplier: 0, quotient: 0 }];
  for (const [i, d] of s.divisions.entries()) {
    const above = rungs[i]!;
    rungs.push(i % 2 ? { ...above, right: d.remainder } : { ...above, left: d.remainder });
  }
  // The last question answers itself. In entry 260 the first one does.
  const foot = rungs.at(-1)!;
  if (s.method === 'cipher') foot.quotient = s.found.quotient;
  else if (answered > 0) foot.quotient = s.additive;
  else foot.multiplier = s.additive;
  for (let i = s.divisions.length - 1; i >= 0; i--) {
    const by = s.divisions[i]!.quotient, { multiplier, quotient } = rungs[i + 1]!;
    Object.assign(rungs[i]!, i % 2 ? { multiplier: by * quotient + multiplier, quotient } : { multiplier, quotient: by * multiplier + quotient });
  }
  return { rungs, asked, answered };
}

/** What a guessed multiplier gives. `over` is what is left after dividing, from 0 to divisor - 1. */
export function tryMultiplier(dividend: number, divisor: number, additive: number, multiplier: number) {
  const product = dividend * multiplier;
  const total = product + additive;
  const over = ((total % divisor) + divisor) % divisor;
  return { product, total, over, quotient: (total - over) / divisor };
}
