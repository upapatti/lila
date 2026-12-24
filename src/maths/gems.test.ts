import { describe, expect, it } from 'vitest';
import { equal, mul, sign, toNumber } from './fraction.ts';
import { STOCKS100, afterGifts, leastWhole, prices, product, remainders, worths } from './gems.ts';

const numbers = (x: readonly Parameters<typeof toNumber>[0][]) => x.map(toNumber);

describe('entry 100, as printed', () => {
  const left = remainders(STOCKS100)!;
  it('leaves 4, 6, 96 and 1', () => expect(left).toEqual([4, 6, 96, 1]));
  it('puts 96, for prices 24, 16, 1 and 96 and an equal stock of 233', () => {
    expect(leastWhole(left)).toBe(96);
    expect(numbers(prices(left, 96))).toEqual([24, 16, 1, 96]);
    expect(numbers(worths(STOCKS100, prices(left, 96)))).toEqual([233, 233, 233, 233]);
  });
  it('or the product, for 576, 384, 24 and 2304 and an equal stock of 5592', () => {
    expect(product(left)).toBe(2304);
    expect(numbers(prices(left, 2304))).toEqual([576, 384, 24, 2304]);
    expect(numbers(worths(STOCKS100, prices(left, 2304)))).toEqual([5592, 5592, 5592, 5592]);
  });
  it('Vija-ganita 111: the stocks after the gifts', () =>
    expect(afterGifts(STOCKS100)).toEqual([[5, 1, 1, 1], [1, 7, 1, 1], [1, 1, 97, 1], [1, 1, 1, 2]]));
});

describe('any stocks', () => {
  let seed = 99;
  const random = (from: number, to: number) => { seed = (seed * 48271) % 2147483647; return from + (seed % (to - from + 1)); };
  it('agrees with gifts made one by one, and with the ratios found from pairs of stocks', () => {
    for (let run = 0; run < 1500; run++) {
      const people = random(2, 6), gift = random(1, 3), stocks = Array.from({ length: people }, () => gift * people + random(1, 40));
      const price = prices(remainders(stocks, gift)!, random(1, 500));
      // Hand the gems over one at a time.
      const held = stocks.map((n, i) => stocks.map((_, k) => (i === k ? n : 0)));
      for (let i = 0; i < people; i++) for (let j = 0; j < people; j++) if (i !== j) for (let g = 0; g < gift; g++) { held[i]![i]!--; held[j]![i]!++; }
      expect(afterGifts(stocks, gift)).toEqual(held);
      const all = worths(stocks, price, gift);
      for (const w of all) expect(equal(w, all[0]!)).toBe(true);
      // Two stocks differ only in their own two gems, which gives the ratio of the prices by itself.
      for (let i = 1; i < people; i++) {
        const a = held[0]![0]! - held[i]![0]!, b = held[i]![i]! - held[0]![i]!;
        expect(sign(a)).toBe(1);
        expect(equal(mul(price[0]!, a), mul(price[i]!, b))).toBe(true);
      }
    }
  });
  it('finds the least number that gives whole prices', () => {
    for (let run = 0; run < 1000; run++) {
      const left = Array.from({ length: 4 }, () => random(1, 12)), least = leastWhole(left);
      let slow = 1;
      while (left.some((n) => slow % n)) slow++;
      expect(least).toBe(slow);
      expect(product(left) % least).toBe(0);
    }
  });
  it('gives nothing when a stock has no gems left over', () => {
    expect(remainders([4, 10, 100, 5])).toBeNull();
    expect(remainders([8, 3, 100, 5])).toBeNull();
    expect(remainders([8, 10, 100, 5], 2)).toBeNull();
    expect(remainders([])).toBeNull();
    expect(remainders([8, 10, 100, 5], 0)).toBeNull();
    expect(remainders([8, 10, 100, 5], -1)).toBeNull();
    expect(remainders([8.5, 10])).toBeNull();
    for (const bad of [[], [0, 4], [-4, 6], [1.5, 2], [NaN]]) {
      expect(() => leastWhole(bad)).toThrow(RangeError);
      expect(() => product(bad)).toThrow(RangeError);
    }
    expect(() => product([1e9, 1e9])).toThrow(RangeError);
  });
});
