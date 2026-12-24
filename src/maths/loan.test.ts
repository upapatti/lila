import { describe, expect, it } from 'vitest';
import { type Num, add, div, equal, frac, mul, sub, toNumber } from './fraction.ts';
import { BACK287, BACK89, LENT91, TERMS287, TERMS89, TERMS91, byProducts, bySupposition, comesBack, earning, interest, lentIfAdded, partsEarning, portions } from './loan.ts';

let seed = 87;
const random = (most: number) => { seed = (seed * 48271) % 2147483647; return 1 + (seed % most); };
const some = () => frac(random(400), random(9));
const same = (a: Num, b: Num) => expect(equal(a, b)).toBe(true);

describe('one loan, entries 87 to 89', () => {
  it('splits 1000 into 625 and 375 by the products 100 and 60 (89 and note 4)', () => {
    expect(byProducts(TERMS89, BACK89)).toEqual({ products: [frac(100), frac(60)], sum: frac(160), lent: frac(625), interest: frac(375) });
  });
  it('supposes 1, which earns 3/5 and becomes 8/5 (89)', () => {
    expect(bySupposition(TERMS89, BACK89)).toEqual({ earns: frac(3, 5), becomes: frac(8, 5), lent: frac(625), interest: frac(375) });
  });
  it('finds the interest from the loan by the rule of five (note 1, page 40)', () => same(interest(TERMS89, 625), 375));
  it('agrees with the example in Brahmagupta’s chapter: 36 after ten months is 24 and 12 (page 287, note 2)', () => {
    const s = bySupposition(TERMS287, BACK287)!;
    expect([s.lent, s.interest]).toEqual([frac(24), frac(12)]);
  });
  it('agrees with Vija-ganita 112: 40 earns 24, and comes back as its double less sixteen', () => {
    same(interest(TERMS89, 40), 24);
    same(comesBack(TERMS89, 40), 2 * 40 - 16);
  });
  it('comes back as the whole amount, in both ways and for any trial, in 1500 random cases', () => {
    for (let i = 0; i < 1500; i++) {
      const t = { rate: some(), months: some() }, back = some();
      const a = byProducts(t, back)!, b = bySupposition(t, back)!, c = bySupposition(t, back, some())!;
      // By an equation: lent (1 + rate months / 100) = back.
      const lent = div(back, add(1, div(mul(t.rate, t.months), 100)));
      for (const s of [a, b, c]) { same(s.lent, lent); same(s.interest, sub(back, lent)); }
      same(mul(mul(lent, t.rate), t.months), mul(b.interest, 100));
    }
  });
  it('would be a smaller loan if the interest earned interest', () => {
    expect(toNumber(lentIfAdded(5, 12, BACK89))).toBeCloseTo(1000 / 1.05 ** 12, 9);
    expect(Math.round(toNumber(lentIfAdded(5, 12, BACK89)))).toBe(557);
    same(lentIfAdded(5, 1, 105), bySupposition({ rate: 5, months: 1 }, 105)!.lent);
    same(lentIfAdded(5, 0, BACK89), BACK89);
    for (const bad of [-1, 1.5, NaN, Infinity]) expect(() => lentIfAdded(5, bad, BACK89)).toThrow(RangeError);
    expect(() => lentIfAdded(-5, 12, BACK89)).toThrow(RangeError);
    expect(() => lentIfAdded(5, 12, -1)).toThrow(RangeError);
  });
  it('has no answer unless every term is more than nothing', () => {
    for (const [rate, months, back] of [[0, 12, 1000], [5, 0, 1000], [5, 12, 0], [-5, 12, 1000], [5, 12, -1]] as const) {
      expect(byProducts({ rate, months }, back)).toBeNull();
      expect(bySupposition({ rate, months }, back)).toBeNull();
    }
    expect(bySupposition(TERMS89, BACK89, 0)).toBeNull();
  });
});

describe('several loans that earn the same, entries 90 and 91', () => {
  it('lends 94 as 24, 28 and 42 (91), by way of 20/7, 20/6 and 20/4, which make 235/21 (note 4)', () => {
    const p = portions(TERMS91, LENT91)!;
    expect(LENT91).toBe(94);
    expect(p.supposed).toEqual([frac(20, 7), frac(20, 6), frac(20, 4)]);
    expect(p.sum).toEqual(frac(235, 21));
    expect(p.sum).toEqual(frac(1880, 168));
    expect(p.parts).toEqual([frac(24), frac(28), frac(42)]);
    expect(p.scale).toEqual(frac(42, 5));
  });
  it('earns 8 2/5 on each (91)', () => { for (const [i, lent] of [24, 28, 42].entries()) same(interest(TERMS91[i]!, lent), frac(42, 5)); });
  it('has equal interest and the right sum, in 1500 random cases', () => {
    for (let i = 0; i < 1500; i++) {
      const loans = Array.from({ length: 1 + random(4) }, () => ({ rate: some(), months: some() })), lent = some(), p = portions(loans, lent)!;
      // By simple proportion: part = 100 interest / (rate months), with the interest from the sum of the parts.
      const inverse = loans.reduce((s, t) => add(s, div(100, mul(t.rate, t.months))), frac(0)), earned = div(lent, inverse);
      same(p.scale, earned);
      p.parts.forEach((x, k) => same(x, div(mul(100, earned), mul(loans[k]!.rate, loans[k]!.months))));
      same(p.parts.reduce((s, x) => add(s, x), frac(0)), lent);
      const again = partsEarning(loans, earned);
      expect(again.parts).toEqual(p.parts);
      same(again.sum, lent);
    }
  });
  it('is the inverse of the interest', () => { for (let i = 0; i < 200; i++) { const t = { rate: some(), months: some() }, x = some(); same(interest(t, earning(t, x)), x); } });
  it('has no answer without loans, or when a term is not more than nothing', () => {
    expect(portions([], 94)).toBeNull();
    expect(portions(TERMS91, 0)).toBeNull();
    expect(portions([{ rate: 0, months: 3 }], 94)).toBeNull();
  });
});
