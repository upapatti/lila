import { describe, expect, it } from 'vitest';
import { type Frac, type Num, add, div, equal, frac, mul, sign, sub } from './fraction.ts';
import { daysOf, firstOf, gift, increaseOf, level, lineAt, middleDays, progression, settings } from './growing-gifts.ts';
import { rootRule } from './root.ts';

let seed = 119;
const random = (from: number, to: number) => { seed = (seed * 48271) % 2147483647; return from + (seed % (to - from + 1)); };
const part = () => frac(random(1, 60), random(1, 9));
/** The independent method: one day after another. */
const byHand = (first: Num, increase: Num, days: number) => {
  let today = add(first, 0), sum = add(0, 0), last = today;
  for (let d = 1; d <= days; d++) { sum = add(sum, today); last = today; today = add(today, increase); }
  return { last, sum };
};
const same = (a: Frac | null | undefined, b: Num) => expect(a && equal(a, b)).toBe(true);

describe('the numbers printed in the book', () => {
  it('entry 120: 4, 5 more, 15 days: middle 39, last 74, sum 585', () => {
    const r = progression({ first: 4, increase: 5, days: 15 })!;
    same(r.mean, 39); same(r.last, 74); same(r.sum, 585);
    expect(middleDays(15)).toEqual([8]);
    same(gift({ first: 4, increase: 5 }, 8), 39);
  });
  it('entry 121: 7, 5 more, 8 days: mean 49/2, last 42, sum 196, from the days beside the middle', () => {
    const s = { first: 7, increase: 5, days: 8 }, r = progression(s)!;
    same(r.mean, frac(49, 2)); same(r.last, 42); same(r.sum, 196);
    expect(middleDays(8)).toEqual([4, 5]);
    same(div(add(gift(s, 4), gift(s, 5)), 2), frac(49, 2));
  });
  it('entry 123: sum 105, 7 terms, 3 more: first 6', () => same(firstOf({ increase: 3, days: 7, sum: 105 })?.first, 6));
  it('entry 124: first 2, 7 days, sum 80: increase 22/7', () => same(increaseOf({ first: 2, days: 7, sum: 80 })?.increase, frac(22, 7)));
  it('entry 126: first 3, 2 more, sum 360: 18 days', () => {
    const r = daysOf({ first: 3, increase: 2, sum: 360 })!;
    same(r.days, 18); same(r.root, 38); expect(r.whole).toBe(true);
    expect(r.near.days).toBe(18); same(r.near.left, 0);
    // The negative root would give −20 days, which fits the sum on paper: n × (n + 2) = 360.
    const other = div(add(sub(sub(0, r.root!), 3), r.half), 2);
    same(other, -20); same(mul(other, add(other, 2)), 360);
  });
  it('Chaturveda on Brahmagupta 12.17 and 12.18 (1817, pages 290 to 293)', () => {
    same(progression({ first: 2, increase: 3, days: 5 })?.sum, 40);
    const r = progression({ first: 5, increase: 3, days: 8 })!;
    same(r.last, 26); same(r.mean, frac(31, 2)); same(r.sum, 124);
    same(daysOf({ first: 10, increase: 5, sum: 100 })?.days, 5);
    same(firstOf({ increase: 3, days: 5, sum: 40 })?.first, 2);
    same(increaseOf({ first: 2, days: 7, sum: 77 })?.increase, 3);
  });
});

describe('against other methods', () => {
  it('2000 random stairs: the same as adding day by day, and every rule turned round gives the number back', () => {
    for (let i = 0; i < 2000; i++) {
      const first = part(), increase = part(), days = random(1, 40), r = progression({ first, increase, days })!, hand = byHand(first, increase, days);
      same(r.last, hand.last); same(r.sum, hand.sum);
      const mid = middleDays(days).map((d) => gift({ first, increase }, d));
      same(r.mean, div(mid.reduce((a, b) => add(a, b)), mid.length));
      same(firstOf({ increase, days, sum: r.sum })?.first, first);
      if (days > 1) same(increaseOf({ first, days, sum: r.sum })?.increase, increase);
      const back = daysOf({ first, increase, sum: r.sum })!;
      same(back.days, days); expect(back.whole).toBe(true); expect(back.near.days).toBe(days);
    }
  });
  it('1500 random sums: the days agree with the rule for roots in entry 62, and the whole days with paying day by day', () => {
    let exact = 0;
    for (let i = 0; i < 1500; i++) {
      const increase = random(1, 8), first = random(increase, 20), sum = random(1, 900), r = daysOf({ first, increase, sum })!;
      // days × days × half + days × (first − half) = sum, so the square of the days is the quantity in entry 62.
      const half = frac(increase, 2), other = rootRule({ given: div(sum, half), coefficient: div(sub(first, half), half), kind: 'added' });
      expect(r.days === null).toBe(other === null);
      if (r.days && other) { same(r.days, other.root); exact++; }
      let left = sum, day = 0;
      while (left >= first + day * increase) left -= first + day++ * increase;
      expect(r.near.days).toBe(day); same(r.near.left, left); same(r.near.next, first + day * increase);
      expect(r.whole).toBe(left === 0);
    }
    expect(exact).toBeGreaterThan(20);
  });
  it('1000 random lines: nothing is lost, and only the mean levels the stairs', () => {
    for (let i = 0; i < 1000; i++) {
      const s = { first: part(), increase: part(), days: random(2, 20) }, r = progression(s)!, at = i % 3 ? random(0, settings(s.days)) : s.days - 1, line = lineAt(s, at), v = level(s, line);
      expect(v.isLevel).toBe(at === s.days - 1);
      expect(v.isLevel).toBe(equal(line, r.mean));
      same(sub(v.left, v.room), sub(r.sum, mul(line, s.days)));
      expect(sign(v.left) === 0 || sign(v.room) === 0).toBe(true);
      // Move the pieces, and look at every day again.
      const days = [...v.heights];
      for (const m of v.moves) {
        same(m.onto, days[m.to - 1]!); same(add(m.bottom, m.size), days[m.from - 1]!);
        days[m.to - 1] = add(days[m.to - 1]!, m.size); days[m.from - 1] = sub(days[m.from - 1]!, m.size);
      }
      same(days.reduce((a, b) => add(a, b)), r.sum);
      if (v.isLevel) {
        for (const d of days) same(d, r.mean);
        // Each day over the line fills the gap of its partner from the other end.
        expect(v.moves.map((m) => m.from + m.to)).toEqual(v.moves.map(() => s.days + 1));
      } else if (at < s.days - 1) for (const d of days) expect(sign(sub(d, line))).toBeGreaterThanOrEqual(0);
      else for (const d of days) expect(sign(sub(d, line))).toBeLessThanOrEqual(0);
    }
  });
});

describe('where there is no answer', () => {
  it('needs whole days, and at least two of them for an increase', () => {
    for (const days of [0, -3, 2.5, NaN]) {
      expect(progression({ first: 1, increase: 1, days })).toBeNull();
      expect(firstOf({ increase: 1, days, sum: 10 })).toBeNull();
      expect(increaseOf({ first: 1, days, sum: 10 })).toBeNull();
    }
    expect(increaseOf({ first: 5, days: 1, sum: 5 })).toBeNull();
    expect(daysOf({ first: 3, increase: 0, sum: 30 })).toBeNull();
    expect(daysOf({ first: 3, increase: 2, sum: 0 })).toBeNull();
  });
  it('says when the days are not whole: 350 with 3 and 2 more, and 10 with 1 and 4 more', () => {
    const r = daysOf({ first: 3, increase: 2, sum: 350 })!;
    expect([r.root, r.days, r.whole, r.near.days]).toEqual([null, null, false, 17]);
    same(r.near.paid, 323); same(r.near.left, 27); same(r.near.next, 37);
    const half = daysOf({ first: 1, increase: 4, sum: 10 })!;
    same(half.days, frac(5, 2)); expect(half.whole).toBe(false);
    expect(half.near.days).toBe(2); same(half.near.left, 4); same(half.near.next, 9);
  });
  it('with 3 and 2 more, 30 of the sums up to 1000 give whole days', () => {
    expect(Array.from({ length: 1000 }, (_, i) => daysOf({ first: 3, increase: 2, sum: i + 1 })!.whole).filter(Boolean).length).toBe(30);
  });
  it('handles huge BigInt sums in daysOf without overflowing Number when whole days stay safe (Findings #15–#16)', () => {
    const exact = daysOf({ first: 1, increase: 2, sum: 10n ** 30n })!;
    same(exact.days, 10n ** 15n);
    expect(exact.whole).toBe(true);
    expect(exact.near.days).toBe(1e15);
    same(exact.near.paid, 10n ** 30n);
    same(exact.near.left, 0);
    same(exact.near.next, 2n * 10n ** 15n + 1n);
    const extra = daysOf({ first: 1, increase: 2, sum: 10n ** 30n + 5n })!;
    expect(extra.whole).toBe(false);
    expect(extra.near.days).toBe(1e15);
    same(extra.near.paid, 10n ** 30n);
    same(extra.near.left, 5);
    const maxSafe = BigInt(Number.MAX_SAFE_INTEGER);
    const atLimit = daysOf({ first: 1, increase: 2, sum: maxSafe * maxSafe })!;
    expect(atLimit.near.days).toBe(Number.MAX_SAFE_INTEGER);
  });
  it('throws RangeError in daysOf when whole days exceed Number.MAX_SAFE_INTEGER (R2-07)', () => {
    const over = BigInt(Number.MAX_SAFE_INTEGER) + 1n;
    expect(() => daysOf({ first: 1, increase: 2, sum: over * over })).toThrow(RangeError);
    expect(() => daysOf({ first: 1, increase: 2, sum: 10n ** 32n })).toThrow(RangeError);
    expect(() => daysOf({ first: 1, increase: 2, sum: 10n ** 32n + 5n })).toThrow(RangeError);
  });
});
