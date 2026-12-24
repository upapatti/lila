/** Mixing gold, entries 101 to 109: weight times fineness is what a lump brings, and the mix brings all of it. */
import { total } from './fair-shares.ts';
import { type Frac, type Num, div, equal, frac, mul, sign, sub } from './fraction.ts';

export interface Lump { readonly weight: Num; readonly fineness: Num }

const good = (lumps: readonly Lump[]) => lumps.every((l) => sign(l.weight) >= 0 && sign(l.fineness) >= 0);
const weightOf = (lumps: readonly Lump[]) => total(lumps.map((l) => l.weight));

export interface Mix {
  /** Each weight times its fineness, and their sum. */
  readonly products: readonly Frac[];
  readonly sum: Frac;
  readonly weight: Frac;
  readonly fineness: Frac;
}

/** The rule of 101: the sum of the products, divided by the whole weight. Null when there is no gold, or a number is less than nothing. */
export function mix(lumps: readonly Lump[]): Mix | null {
  const weight = weightOf(lumps);
  if (!good(lumps) || sign(weight) <= 0) return null;
  const products = lumps.map((l) => mul(l.weight, l.fineness)), sum = total(products);
  return { products, sum, weight, fineness: div(sum, weight) };
}

/** 101, after refining: the same sum, divided by the weight that is left. Null when nothing is left, or more than there was. */
export const refinedFineness = (m: Mix, left: Num): Frac | null => (sign(left) > 0 && sign(sub(m.weight, left)) >= 0 ? div(m.sum, left) : null);
/** 101, after refining: the same sum, divided by the fineness reached. Null when that is lower than before, because refining can't do that. */
export const refinedWeight = (m: Mix, fineness: Num): Frac | null => (sign(fineness) > 0 && sign(sub(fineness, m.fineness)) >= 0 ? div(m.sum, fineness) : null);

export interface Unknown {
  /** What the rule subtracts from. */
  readonly whole: Frac;
  /** The products of the lumps that are known, added. */
  readonly known: Frac;
  readonly left: Frac;
  readonly divisor: Frac;
  readonly answer: Frac;
}

/** The rule of 104: the fineness of one lump, from its weight and the fineness of the mix. Null when no fineness from 0 up will do. */
export function unknownFineness(known: readonly Lump[], weight: Num, fineness: Num): Unknown | null {
  if (!good(known) || sign(weight) <= 0 || sign(fineness) < 0) return null;
  const whole = mul(fineness, total([weightOf(known), weight])), sum = total(known.map((l) => mul(l.weight, l.fineness))), left = sub(whole, sum);
  return sign(left) < 0 ? null : { whole, known: sum, left, divisor: div(weight, 1), answer: div(left, weight) };
}

/**
 * The rule of 106: the weight of one lump, from its fineness and that of the mix. `left` and `divisor` are both less than nothing when the unknown gold is the less fine.
 * Null when its fineness is that of the mix, so that adding it changes nothing, and when it would take less than nothing.
 */
export function unknownWeight(known: readonly Lump[], fineness: Num, mixed: Num): Unknown | null {
  if (!good(known) || sign(fineness) < 0 || sign(mixed) < 0 || equal(fineness, mixed)) return null;
  const whole = mul(mixed, weightOf(known)), sum = total(known.map((l) => mul(l.weight, l.fineness))), left = sub(whole, sum), divisor = sub(fineness, mixed), answer = div(left, divisor);
  return sign(answer) < 0 ? null : { whole, known: sum, left, divisor, answer };
}

/** The rule of 108: the differences change places, and both are multiplied by a number that is chosen. Null unless the mix lies between the two. */
export function twoWeights(high: Num, low: Num, mixed: Num, times: Num = 1): { readonly high: Frac; readonly low: Frac } | null {
  const over = sub(high, mixed), under = sub(mixed, low);
  if (sign(low) < 0 || sign(over) <= 0 || sign(under) <= 0 || sign(times) <= 0) return null;
  return { high: mul(under, times), low: mul(over, times) };
}

/** How strongly the lumps turn a beam on each side of its support: weight times distance, added. They balance when both are the same. */
export function turning(lumps: readonly Lump[], support: Num): { readonly left: Frac; readonly right: Frac } {
  const side = (way: 1 | -1) => total(lumps.map((l) => { const d = mul(sub(l.fineness, support), way); return sign(d) > 0 ? mul(l.weight, d) : frac(0); }));
  return { left: side(-1), right: side(1) };
}

/** The tempting wrong answer: the finenesses added and shared out, whatever the lumps weigh. Null when there is no lump. */
export const plainAverage = (lumps: readonly Lump[]): Frac | null => (lumps.length ? div(total(lumps.map((l) => l.fineness)), lumps.length) : null);

/** Entry 102, and the two questions about refining in 103. */
export const LUMPS102: readonly Lump[] = [{ weight: 10, fineness: 13 }, { weight: 4, fineness: 12 }, { weight: 2, fineness: 11 }, { weight: 4, fineness: 10 }];
export const REFINED103 = { weight: 16, fineness: 16 } as const;
/** Entry 105: 6 of unknown fineness. */
export const KNOWN105: readonly Lump[] = [{ weight: 8, fineness: 10 }, { weight: 2, fineness: 11 }];
export const WEIGHT105 = 6, MIX105 = 12;
/** Entry 107: an unknown weight of fineness 16. */
export const KNOWN107: readonly Lump[] = [{ weight: 3, fineness: 10 }, { weight: 1, fineness: 14 }];
export const FINENESS107 = 16, MIX107 = 12;
/** Entry 109. */
export const PAIR109 = { high: 16, low: 10, mix: 12 } as const;
