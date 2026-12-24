import { describe, expect, it } from 'vitest';
import { type Frac, add, div, equal, frac, mul, sign, sub } from './fraction.ts';
import { FINENESS107, KNOWN105, KNOWN107, LUMPS102, type Lump, MIX105, MIX107, PAIR109, REFINED103, WEIGHT105, mix, plainAverage, refinedFineness, refinedWeight, turning, twoWeights, unknownFineness, unknownWeight } from './gold.ts';

const lumps = (...pairs: [number, number][]): Lump[] => pairs.map(([weight, fineness]) => ({ weight, fineness }));

describe('the printed numbers', () => {
  it('102 and note 6: the products, their sum and fineness 12', () => {
    expect(mix(LUMPS102)).toEqual({ products: [130, 48, 22, 40].map((x) => frac(x)), sum: frac(240), weight: frac(20), fineness: frac(12) });
  });
  it('103: 16 mashas are of touch 15, and at touch 16 there are 15 mashas', () => {
    const m = mix(LUMPS102)!;
    expect(refinedFineness(m, REFINED103.weight)).toEqual(frac(15));
    expect(refinedWeight(m, REFINED103.fineness)).toEqual(frac(15));
  });
  it('105: fineness 15', () => expect(unknownFineness(KNOWN105, WEIGHT105, MIX105)).toEqual({ whole: frac(192), known: frac(102), left: frac(90), divisor: frac(6), answer: frac(15) }));
  it('105: the plain average happens to agree. In 102 and 107 it does not', () => {
    expect(plainAverage([...KNOWN105, { weight: WEIGHT105, fineness: 15 }])).toEqual(frac(12));
    expect(plainAverage(LUMPS102)).toEqual(frac(23, 2));
    expect(plainAverage([...KNOWN107, { weight: 1, fineness: FINENESS107 }])).toEqual(frac(40, 3));
  });
  it('107: 1 masha', () => expect(unknownWeight(KNOWN107, FINENESS107, MIX107)).toEqual({ whole: frac(48), known: frac(44), left: frac(4), divisor: frac(4), answer: frac(1) }));
  it('109: 2 and 4, 4 and 8, 1 and 2', () => {
    const { high, low, mix: m } = PAIR109, w = (t: Frac) => { const a = twoWeights(high, low, m, t)!; return [a.high, a.low]; };
    expect([frac(1), frac(2), frac(1, 2)].map(w)).toEqual([[2, 4], [4, 8], [1, 2]].map((p) => p.map((x) => frac(x))));
  });
  it('1817, page 289: Chaturveda’s 5, 6 and 7 of touch 12, 13 and 14', () => {
    const m = mix(lumps([5, 12], [6, 13], [7, 14]))!;
    expect([m.sum, m.fineness, refinedWeight(m, 16), refinedWeight(m, 15)]).toEqual([frac(236), frac(118, 9), frac(59, 4), frac(236, 15)]);
  });
});

describe('random lumps', () => {
  let seed = 101;
  const next = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n; };
  const some = (n: number): Lump[] => Array.from({ length: n }, () => ({ weight: frac(1 + next(40), 1 + next(4)), fineness: frac(1 + next(64), 1 + next(4)) }));

  it('agrees with pouring the lumps together two at a time, 2000 times', () => {
    for (let i = 0; i < 2000; i++) {
      const all = some(1 + next(5));
      const poured = all.reduce((a, b) => {
        // The pair settles between the two, nearer to the heavier one.
        const w = add(a.weight, b.weight);
        return { weight: w, fineness: add(a.fineness, mul(sub(b.fineness, a.fineness), div(b.weight, w))) };
      });
      const m = mix(all)!;
      expect(equal(m.fineness, poured.fineness) && equal(m.weight, poured.weight)).toBe(true);
      const { left, right } = turning(all, m.fineness);
      expect(equal(left, right)).toBe(true);
      const off = turning(all, add(m.fineness, frac(1, 7)));
      expect(sign(sub(off.left, off.right))).toBe(1);
    }
  });
  it('finds what was hidden, 2000 times', () => {
    for (let i = 0; i < 2000; i++) {
      const all = some(2 + next(3)), hidden = all.at(-1)!, known = all.slice(0, -1), f = mix(all)!.fineness;
      expect(equal(unknownFineness(known, hidden.weight, f)!.answer, hidden.fineness)).toBe(true);
      if (equal(f, hidden.fineness)) expect(unknownWeight(known, hidden.fineness, f)).toBeNull();
      else expect(equal(unknownWeight(known, hidden.fineness, f)!.answer, hidden.weight)).toBe(true);
    }
  });
  it('gives two weights that mix to what was wanted, 2000 times, and none from outside', () => {
    for (let i = 0; i < 2000; i++) {
      const low = frac(next(60), 4), gap = frac(1 + next(40), 4), high = add(low, gap), part = frac(1 + next(8), 9), wanted = add(low, mul(gap, part)), t = frac(1 + next(20), 1 + next(5));
      const w = twoWeights(high, low, wanted, t)!;
      expect(equal(mix([{ weight: w.high, fineness: high }, { weight: w.low, fineness: low }])!.fineness, wanted)).toBe(true);
      expect(equal(div(w.high, add(w.high, w.low)), part)).toBe(true);
      for (const bad of [high, low, add(high, 1), sub(low, 1)]) expect(twoWeights(high, low, bad, t)).toBeNull();
    }
  });
});

describe('no answer', () => {
  it('no gold, or less than nothing', () => {
    for (const bad of [[], lumps([0, 12]), lumps([-1, 12], [3, 10]), lumps([1, -2])]) expect(mix(bad)).toBeNull();
    expect(plainAverage([])).toBeNull();
    expect(turning([], 3)).toEqual({ left: frac(0), right: frac(0) });
  });
  it('refining never adds weight or lowers the fineness', () => {
    const m = mix(LUMPS102)!;
    expect([refinedFineness(m, 21), refinedFineness(m, 0), refinedWeight(m, 11), refinedWeight(m, 0)]).toEqual([null, null, null, null]);
    expect([refinedFineness(m, 20), refinedWeight(m, 12)]).toEqual([frac(12), frac(20)]);
  });
  it('one lump alone can’t always make the mix', () => {
    expect(unknownFineness(lumps([10, 14]), 1, 12)).toBeNull();
    expect(unknownFineness(KNOWN105, 0, 12)).toBeNull();
    // The known gold is too fine already, and so is the gold that would be added.
    expect(unknownWeight(lumps([3, 14]), 16, 12)).toBeNull();
    expect(unknownWeight(KNOWN107, 12, 12)).toBeNull();
    expect(unknownWeight(lumps([3, 12]), 16, 12)!.answer).toEqual(frac(0));
    expect(twoWeights(16, 10, 12, 0)).toBeNull();
  });
});
