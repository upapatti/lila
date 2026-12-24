import { describe, expect, it } from 'vitest';
import { COINS, coins, daily, fewest, power, progression } from './doubling.ts';
import { type Num, add, equal, frac, mul } from './fraction.ts';
import { passageOf } from '../text/corpus.ts';

const same = (a: Num, b: Num) => expect(equal(a, b), `${String((a as { n: bigint }).n)}`).toBe(true);

describe('the printed numbers', () => {
  it('entry 128: 2 cowries doubled for 30 days', () => {
    const s = progression(2, 2, 30)!;
    same(s.sum, 2147483646);
    expect(s.power.notes.map((n) => n.count)).toEqual([30, 15, 14, 7, 6, 3, 2, 1]);
    expect(s.power.notes.map((n) => n.note)).toEqual(['square', 'multiply', 'square', 'multiply', 'square', 'multiply', 'square', 'multiply']);
    expect(s.power.notes.map((n) => n.value.n)).toEqual([1073741824n, 32768n, 16384n, 128n, 64n, 8n, 4n, 2n]);
  });
  it('entries 2 and 128: 104857 nishkas, 9 drammas, 9 panas, 2 kakinis and 6 shells', () => {
    expect(COINS).toEqual({ nishka: 20480n, dramma: 1280n, pana: 80n, kakini: 20n, shell: 1n });
    expect(coins(2147483646n)).toEqual({ nishka: 104857n, dramma: 9n, pana: 9n, kakini: 2n, shell: 6n });
    expect(passageOf(128).text).toContain('2147483646 cowries; or 104857 nishcas, 9 drammas, 9 pańas, 2 cácinís, and 6 shells');
  });
  it('entry 129: 2 tripled for 7 days makes 2186', () => {
    const s = progression(2, 3, 7)!;
    same(s.sum, 2186);
    same(s.power.value, 2187);
    expect(s.power.notes.map((n) => [n.count, n.note])).toEqual([[7, 'multiply'], [6, 'square'], [3, 'multiply'], [2, 'square'], [1, 'multiply']]);
  });
  it('1817, page 291: both examples of the commentator on Brahmagupta', () => {
    same(progression(6, 3, 10)!.sum, 177144);
    same(progression(frac(7, 2), frac(5, 2), 3)!.sum, frac(273, 8));
  });
});

describe('against other methods', () => {
  let seed = 127;
  const pick = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  it('the sum is the gifts added one by one, 1500 times', () => {
    for (let i = 0; i < 1500; i++) {
      const first = frac(1 + pick(40), 1 + pick(6)), by = frac(1 + pick(30), 1 + pick(6)), days = 1 + pick(24), s = progression(first, by, days), all = daily(first, by, days);
      if (equal(by, 1)) { expect(s).toBeNull(); same(all.at(-1)!.total, mul(first, days)); continue; }
      same(s!.sum, all.at(-1)!.total);
      same(s!.next, mul(all.at(-1)!.gift, by));
      // The picture on the page: the first gift, and each gift taken once less than the multiplier, make the next one.
      same(s!.next, add(first, mul(s!.sum, s!.divisor)));
    }
  });
  it('the power is the built-in one, and each note leads to the next', () => {
    for (let i = 0; i < 1000; i++) {
      const by = BigInt(pick(20) - 6), times = pick(120), p = power(by, times);
      expect(p.value).toEqual({ n: by ** BigInt(times), d: 1n });
      p.notes.forEach((n, j) => {
        expect(n.left).toBe(p.notes[j + 1]?.count ?? 0);
        expect(n.count).toBe(n.note === 'square' ? 2 * n.left : n.left + 1);
        expect(n.value.n).toBe(by ** BigInt(n.count));
      });
      if (times) expect(p.notes.at(-1)).toMatchObject({ count: 1, note: 'multiply' });
    }
  });
  it('no other order of squaring and multiplying is shorter, up to 2000', () => {
    const best = [Infinity, 0];
    // From below: a count is reached by adding one or by doubling.
    for (let n = 2; n <= 2000; n++) { best[n] = 1 + Math.min(best[n - 1]!, n % 2 ? Infinity : best[n / 2]!); expect(fewest(n), String(n)).toBe(best[n]); }
    expect([fewest(30), fewest(7)]).toEqual([7, 4]);
  });
  it('coins add up again', () => {
    for (let i = 0; i < 1000; i++) {
      const n = BigInt(pick(2147483646)), c = coins(n);
      expect(c.nishka * 20480n + c.dramma * 1280n + c.pana * 80n + c.kakini * 20n + c.shell).toBe(n);
      expect([c.dramma < 16n, c.pana < 16n, c.kakini < 4n, c.shell < 20n]).toEqual([true, true, true, true]);
    }
  });
});

describe('no answer', () => {
  it('a multiplier of 1 would divide by zero', () => expect(progression(2, 1, 30)).toBeNull());
  it('refuses days that are not whole or not there', () => {
    for (const n of [0, -1, 1.5, NaN, 1e30]) { expect(() => progression(2, 2, n)).toThrow(RangeError); expect(() => daily(2, 2, n)).toThrow(RangeError); expect(() => fewest(n)).toThrow(RangeError); }
    for (const n of [-1, 1.5, NaN, 1e30]) expect(() => power(2, n)).toThrow(RangeError);
    expect(fewest(1)).toBe(0);
    expect(() => coins(-1n)).toThrow(RangeError);
  });
  it('taken no times, a multiplier gives 1', () => expect(power(7, 0)).toEqual({ value: frac(1), notes: [] }));
});
