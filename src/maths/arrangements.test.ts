import { describe, expect, it } from 'vitest';
import { addAll, everyNumber, factorial, fillPlaces, sameReading, tally } from './arrangements.ts';

const read = (d: readonly number[]) => Number(d.join(''));
/** Another way: go through every order by swapping, and collect what it reads. */
function bruteForce(tiles: number[]): Set<string> {
  const out = new Set<string>(), d = [...tiles];
  const go = (k: number) => {
    if (k === d.length) { out.add(d.join('')); return; }
    for (let i = k; i < d.length; i++) {
      [d[k], d[i]] = [d[i]!, d[k]!];
      go(k + 1);
      [d[k], d[i]] = [d[i]!, d[k]!];
    }
  };
  go(0);
  return out;
}

describe('the printed numbers', () => {
  it('2 and 8 (268)', () => expect(addAll([2, 8])).toEqual({ orders: 2n, alike: 1n, numbers: 2n, digits: 10n, product: 20n, column: 10n, sum: 110n }));
  it('3, 9 and 8 (268)', () => expect(addAll([3, 9, 8])).toEqual({ orders: 6n, alike: 1n, numbers: 6n, digits: 20n, product: 120n, column: 40n, sum: 4440n }));
  it('2 to 9 (268), where 1817 prints 2463999935360', () => {
    const t = addAll([2, 3, 4, 5, 6, 7, 8, 9])!;
    expect(t).toMatchObject({ numbers: 40320n, digits: 44n, product: 1774080n, column: 221760n, sum: 2463999975360n });
    let sum = 0;
    const all = bruteForce([2, 3, 4, 5, 6, 7, 8, 9]);
    for (const s of all) sum += Number(s);
    expect([all.size, sum]).toEqual([40320, 2463999975360]);
  });
  it('ten hands and four (269)', () => expect([factorial(10), factorial(4)]).toEqual([3628800n, 24n]));
  it('2, 2, 1 and 1 (271)', () => {
    expect(addAll([2, 2, 1, 1])).toEqual({ orders: 24n, alike: 4n, numbers: 6n, digits: 6n, product: 36n, column: 9n, sum: 9999n });
    expect(everyNumber([2, 2, 1, 1]).map(read)).toEqual([2211, 2121, 2112, 1212, 1221, 1122].sort((a, b) => a - b));
  });
  it('4, 8, 5, 5 and 5 (271)', () => {
    expect(addAll([4, 8, 5, 5, 5])).toEqual({ orders: 120n, alike: 6n, numbers: 20n, digits: 27n, product: 540n, column: 108n, sum: 1199988n });
    const printed = [48555, 84555, 54855, 58455, 55485, 55845, 55548, 55584, 45855, 45585, 45558, 85455, 85545, 85554, 54585, 58545, 55458, 55854, 54558, 58554];
    expect(everyNumber([4, 8, 5, 5, 5]).map(read)).toEqual(printed.sort((a, b) => a - b));
  });
  it('different digits in two to six places (273 and its note)', () => expect([2, 3, 4, 5, 6].map((n) => fillPlaces(9, n))).toEqual([72n, 504n, 3024n, 15120n, 60480n]));
});

describe('against other ways', () => {
  it('agrees with writing every number out, 1500 times', () => {
    let seed = 7;
    const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    for (let k = 0; k < 1500; k++) {
      const tiles = Array.from({ length: 1 + random(6) }, () => random(10)), all = bruteForce(tiles), t = addAll(tiles)!;
      expect(t.numbers).toBe(BigInt(all.size));
      expect(t.sum).toBe([...all].reduce((a, s) => a + BigInt(s), 0n));
      expect(t.numbers * t.alike).toBe(t.orders);
      expect(t.column * BigInt(tiles.length)).toBe(t.product);
      expect(everyNumber(tiles).map((d) => d.join(''))).toEqual([...all].sort());
      expect(BigInt(sameReading(tiles).length)).toBe(t.alike);
      for (let place = 0; place < tiles.length; place++) expect([...all].reduce((a, s) => a + Number(s[place]), 0)).toBe(Number(t.column));
    }
  });
  it('fills places as a count from 1 to 9 does', () => {
    for (let places = 0; places <= 5; places++) {
      let count = 0n;
      for (let n = places ? 10 ** (places - 1) : 0; n < 10 ** places; n++) { const s = places ? String(n) : ''; if (!s.includes('0') && new Set(s).size === places) count++; }
      expect(fillPlaces(9, places)).toBe(count);
    }
    for (let n = 0; n < 12; n++) expect(fillPlaces(n, n)).toBe(factorial(n));
  });
  it('tallies in order', () => expect(tally([5, 4, 5])).toEqual([{ thing: 5, times: 2 }, { thing: 4, times: 1 }]));
});

describe('no answer', () => {
  it('refuses what is not a digit', () => { for (const t of [[], [10], [-1], [1.5], [NaN, 2]]) expect(addAll(t)).toBeNull(); });
  it('refuses broken counts', () => { for (const n of [-1, 1.5, NaN]) { expect(() => factorial(n)).toThrow(RangeError); expect(() => fillPlaces(9, n)).toThrow(RangeError); } });
  it('has no way to fill ten places from nine digits', () => expect(fillPlaces(9, 10)).toBe(0n));
  it('never lists the 40320', () => expect(() => everyNumber([2, 3, 4, 5, 6, 7, 8, 9])).toThrow(RangeError));
});
