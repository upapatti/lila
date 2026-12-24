import { describe, expect, it } from 'vitest';
import { type Frac, equal, frac } from './fraction.ts';
import { GRAIN, MONEY, PALA, camphor, direct, gold, grain, inUnits, inverse, ox, rice, saffron } from './rule-of-three.ts';

const same = (got: Frac | readonly Frac[], want: readonly [number, number][]) =>
  expect([got].flat()).toEqual(want.map(([n, d]) => frac(n, d)));
const wholes = (...n: number[]) => n.map((x) => [x, 1] as [number, number]);

describe('the answers printed in the book', () => {
  it('71: 3/7 of a nishka buys 5/2 palas, so 9 buy 52 palas and 2 karshas', () => {
    same(saffron(9).product, [[45, 2]]);
    same(saffron(9).answer, [[105, 2]]);
    same(inUnits(saffron(9).answer, PALA), wholes(52, 2));
  });
  it('72: 12 1/4 palas of camphor bring 20 nishkas, 3 drammas, 8 panas, 3 kakinis and 11 1/9 cowries', () => {
    same(inUnits(camphor().answer, MONEY), [...wholes(20, 3, 8, 3), [100, 9]]);
  });
  it('73: 2 drammas are 32 panas, and 70 panas buy 2 kharis, 7 dronas, 1 adhaka and 2 prasthas', () => {
    same(rice().panas, [[32, 1]]);
    same(inUnits(rice().answer, GRAIN), wholes(2, 7, 1, 2));
  });
  it('76: the ox costs 1 1/3, and the first statement comes to 25 3/5', () => {
    same(ox().answer, [[4, 3]]);
    same(inverse(16, 32, 20).answer, [[128, 5]]);
  });
  it('77: gold of touch 15 weighs 2/3', () => same(gold().answer, [[2, 3]]));
  it('78: the heap makes 140 measures of five', () => {
    same(grain(5).product, [[700, 1]]);
    same(grain(5).answer, [[140, 1]]);
  });
});

describe('any numbers', () => {
  let seed = 7078;
  const pick = (n: number) => { seed = (seed * 48271) % 2147483647; return 1 + (seed % n); };
  const big = (f: Frac) => [f.n, f.d] as const;
  it('keeps the ratio in the direct rule and the product in the inverse one, checked on bare whole numbers', () => {
    for (let i = 0; i < 1500; i++) {
      const terms = [1, 2, 3].map(() => frac(pick(200), pick(30))) as [Frac, Frac, Frac];
      const [[an, ad], [fn, fd], [dn, dd]] = terms.map(big) as [readonly [bigint, bigint], readonly [bigint, bigint], readonly [bigint, bigint]];
      const d = direct(...terms).answer, v = inverse(...terms).answer;
      // answer : fruit = demand : argument, multiplied across.
      expect(d.n * fd * an * dd).toBe(fn * d.d * dn * ad);
      // answer x demand = fruit x argument.
      expect(v.n * dn * fd * ad).toBe(fn * an * v.d * dd);
    }
  });
  it('agrees with counting: buying whole lots, and pouring a heap out measure by measure', () => {
    for (let i = 0; i < 1000; i++) {
      const lot = pick(12), brings = pick(20), lots = pick(30);
      let money = 0, goods = 0;
      for (let k = 0; k < lots; k++) { money += lot; goods += brings; }
      expect(equal(direct(lot, brings, money).answer, goods)).toBe(true);
      const small = pick(15), size = pick(15), times = pick(40);
      let left = size * times * small, filled = 0;
      while (left > 0) { left -= small; filled++; }
      expect(equal(inverse(size, times * small, small).answer, filled)).toBe(true);
    }
  });
  it('adds the units back up to the amount', () => {
    for (let i = 0; i < 1000; i++) {
      const x = frac(pick(5000), pick(300)), [n, dr, p, k, c] = inUnits(x, MONEY) as [Frac, Frac, Frac, Frac, Frac];
      const cowries = (((n.n * 16n + dr.n) * 16n + p.n) * 4n + k.n) * 20n;
      expect(equal(frac(cowries * c.d + c.n, c.d * 20480n), x)).toBe(true);
      expect([dr.n < 16n, p.n < 16n, k.n < 4n, c.n < 20n * c.d]).toEqual([true, true, true, true]);
    }
  });
});

it('has no answer for a first term of nothing, or an inverse demand of nothing', () => {
  expect(() => direct(0, 5, 9)).toThrow(RangeError);
  expect(() => inverse(7, 100, 0)).toThrow(RangeError);
  expect(() => direct(3, -1, 9)).toThrow(RangeError);
  expect(() => inUnits(-1, PALA)).toThrow(RangeError);
  for (const bad of [[0], [-4], [1.5], [NaN]]) expect(() => inUnits(10, bad)).toThrow(RangeError);
  expect(inUnits(frac((1n << 60n) * 4n + 3n, 4n), PALA)).toEqual([frac(1n << 60n), frac(3n)]);
  same(direct(3, 5, 0).answer, [[0, 1]]);
  same(inverse(7, 0, 5).answer, [[0, 1]]);
  same(inUnits(0, MONEY), wholes(0, 0, 0, 0, 0));
});
