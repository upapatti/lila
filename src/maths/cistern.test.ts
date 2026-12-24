import { describe, expect, it } from 'vitest';
import { type Frac, equal, frac, mul, sign, sub } from './fraction.ts';
import { average, filled, quickest, together, total } from './cistern.ts';

const book = [frac(1), frac(1, 2), frac(1, 3), frac(1, 6)];
const show = (f: Frac) => `${f.n}/${f.d}`;

describe('the printed numbers', () => {
  it('entry 95: a day, a half, a third and a sixth make 1/12 of a day', () => {
    const f = together(book)!;
    expect(f.quotients.map(show)).toEqual(['1/1', '2/1', '3/1', '6/1']);
    expect([show(f.sum), show(f.time)]).toEqual(['12/1', '1/12']);
  });
  it('Colebrooke 1817, page 282, signed Ch.: a day, a half, a quarter and a fifth also make 12 and 1/12', () => {
    const f = together([frac(1), frac(1, 2), frac(1, 4), frac(1, 5)])!;
    expect([show(f.sum), show(f.time)]).toEqual(['12/1', '1/12']);
  });
  it('the same page: an unit in 1/3 and in 1/2 of a day, and three in five days, give 28/5 a day', () => {
    // Three in five days is one in 5/3 of a day.
    const f = together([frac(1, 3), frac(1, 2), frac(5, 3)])!;
    expect([show(f.sum), show(mul(f.time, 100))]).toEqual(['28/5', '125/7']);
  });
  it('the first three together are as quick as the fourth alone (ours)', () => expect(show(together(book.slice(0, 3))!.time)).toBe('1/6'));
  it('the average is half a day, and the four times add up to 2 days (ours)', () => expect([show(average(book)!), show(total(book))]).toEqual(['1/2', '2/1']));
});

describe('any fountains', () => {
  it('agrees with counting whole cisterns over a long stretch of days', () => {
    let seed = 94;
    const pick = (n: number) => { seed = (seed * 48271) % 2147483647; return 1 + (seed % n); };
    for (let i = 0; i < 2000; i++) {
      const times = Array.from({ length: pick(6) }, () => frac(pick(30), pick(30))), f = together(times)!;
      // After as many days as all the numerators multiplied together, every fountain has filled a whole number of cisterns.
      const days = times.reduce((p, t) => p * t.n, 1n), count = times.reduce((s, t) => s + (days / t.n) * t.d, 0n);
      expect(equal(f.time, frac(days, count))).toBe(true);
      expect(equal(filled(times, f.time)!, 1)).toBe(true);
      const quick = quickest(times)!;
      expect(times.every((t) => sign(sub(t, quick)) >= 0) && times.includes(quick)).toBe(true);
      // Never slower than the quickest, which is never slower than the average.
      expect(sign(sub(quick, f.time))).toBe(times.length > 1 ? 1 : 0);
      expect(sign(sub(average(times)!, quick))).toBeGreaterThanOrEqual(0);
    }
  });
  it('has no answer without fountains, or when a time is not more than nothing', () => {
    for (const bad of [[], [frac(0)], [frac(1), frac(-1, 2)]]) { expect(together(bad)).toBeNull(); expect(filled(bad, 1)).toBeNull(); }
    expect(filled(book, -1)).toBeNull();
    expect([average([]), quickest([])]).toEqual([null, null]);
  });
});
