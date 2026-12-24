import { describe, expect, it } from 'vitest';
import { type Frac, equal, frac, mul } from './fraction.ts';
import { BENCHES, MANGOES, POMEGRANATES, RATE, SMALLER, barter, barterByThree, benches, carts, clearDenominators, divideOnce, fractions81, interestOn, mangoes, many, missing, monthsFor, oneByOne, principalFor, product, scarves } from './many-terms.ts';
import { MONEY, direct, inUnits } from './rule-of-three.ts';

const whole = (n: number) => frac(n);

describe('the answers printed in the book', () => {
  it('80: 960 by 100 is 9 3/5, and back again to 12 months and to 16', () => {
    const i = interestOn(RATE, 12, 16);
    expect(i.products).toEqual([whole(100), whole(960)]);
    expect(i.larger).toBe(1);
    expect(i.answer).toEqual(frac(48, 5));
    const t = monthsFor(RATE, 16, frac(48, 5)), p = principalFor(RATE, 12, frac(48, 5));
    expect([t.larger, t.answer]).toEqual([0, whole(12)]);
    expect([p.larger, p.answer]).toEqual([0, whole(16)]);
    // Notes 2 and 3, with the denominator moved across: 4800 by 400, and 4800 by 300.
    expect(clearDenominators(...t.columns).map(product)).toEqual([whole(4800), whole(400)]);
    expect(clearDenominators(...p.columns).map(product)).toEqual([whole(4800), whole(300)]);
  });
  it('81: 7 4/5, as in the text, and not the 7 2/5 of note 4', () => {
    const w = fractions81();
    expect(w.answer).toEqual(frac(39, 5));
    expect(equal(w.answer, frac(37, 5))).toBe(false);
    expect(clearDenominators(...w.columns)).toEqual([[4n, 5n, 100n, 2n, 5n], [16n, 3n, 125n, 1n, 26n]]);
  });
  it('82: 700 by 768, so 14 drammas, 9 panas, 1 kakini and 6 2/3 shells', () => {
    const w = scarves();
    expect(clearDenominators(...w.columns).map(product)).toEqual([whole(768), whole(700)]);
    expect(w.larger).toBe(1);
    expect(inUnits(w.answer, MONEY)).toEqual([whole(0), whole(14), whole(9), whole(1), frac(20, 3)]);
  });
  it('83: benches of 12, 16, 14 and of 8, 12, 10, for 16 2/3 nishkas', () => {
    expect([[...BENCHES], SMALLER]).toEqual([[12, 16, 14], [8, 12, 10]]);
    expect(benches().answer).toEqual(frac(50, 3));
  });
  it('84: 8 drammas', () => {
    expect(carts().columns).toEqual([[12, 16, 14, 30, 1], [8, 12, 10, 14, 6, 8]]);
    expect(carts().answer).toEqual(whole(8));
  });
  it('86: 4800 by 300 is 16, and by way of 480 (Suryadasa)', () => {
    const w = mangoes();
    expect(w.columns).toEqual([[1, 300], [16, 30, 10]]);
    expect(w.products).toEqual([whole(300), whole(4800)]);
    expect(w.answer).toEqual(whole(16));
    expect(barterByThree(MANGOES, 10, POMEGRANATES)).toEqual({ lot: whole(480), answer: whole(16) });
  });
});

describe('any numbers', () => {
  let seed = 7986;
  const pick = (n: number) => { seed = (seed * 48271) % 2147483647; return 1 + (seed % n); };
  const some = () => frac(pick(60), pick(12));
  it('agrees with the rule of three used once for each kind of thing, in any order', () => {
    for (let i = 0; i < 1500; i++) {
      const n = 2 + (i % 5), known = Array.from({ length: n }, some), asked = Array.from({ length: n }, some), fruit = some();
      const { answer } = many(known, fruit, asked);
      let step: Frac = fruit;
      for (let k = n - 1; k >= 0; k--) step = direct(known[k]!, step, asked[k]!).answer;
      expect(answer).toEqual(step);
      expect(oneByOne(known, fruit, asked).at(-1)).toEqual(answer);
      const [a, b] = clearDenominators(...many(known, fruit, asked).columns).map(product) as [Frac, Frac];
      expect(b.n * answer.d).toBe(a.n * answer.n);
    }
  });
  it('finds each term again from the answer', () => {
    for (let i = 0; i < 1200; i++) {
      const n = 2 + (i % 4), known = Array.from({ length: n }, some), asked = Array.from({ length: n }, some), fruit = some();
      const { answer } = many(known, fruit, asked), gone = i % n;
      expect(missing(known, fruit, asked.map((x, k) => (k === gone ? null : x)), answer).answer).toEqual(asked[gone]);
    }
  });
  it('agrees with counting coin by coin and month by month', () => {
    for (let i = 0; i < 1000; i++) {
      const coins = pick(20), months = pick(12), each = pick(9);
      let earned = 0;
      for (let m = 0; m < months; m++) for (let c = 0; c < coins; c++) earned += each;
      // 100 coins, each earning so much a month.
      expect(interestOn({ months: 1, principal: 100, interest: 100 * each }, months, coins).answer).toEqual(whole(earned));
    }
  });
  it('keeps the money equal on both sides of a barter', () => {
    for (let i = 0; i < 1200; i++) {
      const mine = { price: some(), count: some() }, theirs = { price: some(), count: some() }, give = some();
      const { answer } = barter(mine, give, theirs);
      const cost = (o: { price: Frac; count: Frac }, x: Frac) => direct(o.count, o.price, x).answer;
      expect(cost(mine, give)).toEqual(cost(theirs, answer));
      expect(barterByThree(mine, give, theirs).answer).toEqual(answer);
    }
  });
});

it('has no answer for a term of nothing, or for columns that don’t fit', () => {
  expect(() => many([0, 100], 5, [12, 16])).toThrow(RangeError);
  expect(() => many([1, 100], 5, [12, -16])).toThrow(RangeError);
  expect(() => many([1, 100], 5, [12])).toThrow(RangeError);
  expect(() => many([], 5, [])).toThrow(RangeError);
  expect(() => divideOnce([1, 2], [3, 4])).toThrow(RangeError);
  expect(() => missing([1, 100], 5, [12, 16], 9)).toThrow(RangeError);
  expect(() => missing([1, 100], 5, [null, null], 9)).toThrow(RangeError);
  expect(() => oneByOne([1, 100], 5, [0, 16])).toThrow(RangeError);
  expect(equal(mul(product([]), 1), 1)).toBe(true);
});
