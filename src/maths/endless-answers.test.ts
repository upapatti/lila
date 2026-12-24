import { describe, expect, it } from 'vitest';
import { fromOne, multiplied, room, sides, slid, steady, takenOff } from './endless-answers.ts';
import { type Solved, another, commonMeasure, pulveriser } from './pulveriser.ts';

const p = (multiplier: number, quotient: number) => ({ quotient, multiplier });
const s = (dividend: number, divisor: number, additive: number) => ({ dividend, divisor, additive });

describe('one answer, then all: printed numbers', () => {
  it('entry 263: 17 and 15, from 1 added to 5 added', () => {
    expect(steady(17, 15)).toEqual(p(7, 8));
    expect(fromOne(s(17, 15, 5))).toEqual({ unit: p(7, 8), scaled: p(35, 40), cuts: 2, answer: p(5, 6) });
  });
  it('entry 263: 17 and 15, from 1 taken away to 5 taken away', () => {
    expect(steady(17, 15, -1)).toEqual(p(8, 9));
    expect(fromOne(s(17, 15, -5))).toEqual({ unit: p(8, 9), scaled: p(40, 45), cuts: 2, answer: p(10, 11) });
  });
  it('entry 259: 23 added to 5 times a number, and why nine cuts are too many', () => {
    const q = s(5, 3, 23), r = fromOne(q)!;
    expect(r.scaled).toEqual(p(23, 46)); // The pair the book reaches from its column.
    expect(room(q, r.scaled)).toEqual(p(7, 9));
    expect([r.cuts, r.answer]).toEqual([7, p(2, 11)]);
    const wrong = slid(q, r.scaled, -7, -9);
    expect(wrong).toEqual(p(2, 1));
    expect(sides(q, wrong)).toEqual({ left: 33, right: 3 });
  });
  it('entry 259: 23 taken away gives 1 and -6, then 7 and 4', () => {
    const q = s(5, 3, -23), low = (pulveriser(5, 3, -23) as Solved).negative!;
    expect(low).toEqual(p(1, -6));
    expect(sides(q, low)).toEqual({ left: -18, right: -18 });
    expect(slid(q, low, 2)).toEqual(p(7, 4));
    expect(fromOne(q)!.answer).toEqual(p(7, 4));
  });
  it('entry 259, second rule: 23 cut down to 2', () => {
    expect(pulveriser(5, 3, 2)).toMatchObject({ answer: p(2, 4) });
    expect(sides(s(5, 3, 23), p(2, 4 + 7)).left).toBe(33);
    expect(slid(s(5, 3, 2), p(0, 0), 1)).toEqual(p(3, 5)); // 3 - 2 = 1 and 5 - 4 = 1
  });
  it('entry 261: nothing added, and 65 added', () => {
    const none = pulveriser(5, 13, 0) as Solved, more = pulveriser(5, 13, 65) as Solved;
    expect([none.answer, another(none, 1), another(none, 2)]).toEqual([p(0, 0), p(13, 5), p(26, 10)]);
    expect([more.answer, another(more, 1), another(more, 2)]).toEqual([p(0, 5), p(13, 10), p(26, 15)]);
  });
  it('entry 261, the rule found in one copy: 17 and 5 cut down by 15', () => {
    const small = pulveriser(17 % 15, 15, 5) as Solved;
    expect(small.found).toEqual(p(35, 5));
    expect(small.answer.multiplier).toBe(5);
    expect((17 * 5 + 5) / 15).toBe(6);
  });
});

it('agrees with trying every multiplier, for 3000 random sums', () => {
  let seed = 263;
  const random = (n: number) => { seed = (seed * 48271) % 2147483647; return 1 + (seed % n); };
  let done = 0;
  while (done < 3000) {
    const a = random(90), b = 1 + random(90), c = random(99) * (random(2) === 1 ? 1 : -1), q = s(a, b, c), r = fromOne(q);
    if (commonMeasure(a, b) > 1) { expect(r).toBeNull(); continue; }
    let m = 0;
    while (a * m + c < 0 || (a * m + c) % b !== 0) m++;
    expect(r!.answer).toEqual(p(m, (a * m + c) / b));
    const k = random(9);
    for (const pair of [r!.scaled, slid(q, r!.answer, k)]) { const e = sides(q, pair); expect(e.left).toBe(e.right); }
    const uneven = sides(q, slid(q, r!.answer, k, k + 1));
    expect(uneven.right - uneven.left).toBe(a * b);
    done++;
  }
});

it('has no answer for 1 when both numbers share a divisor, and refuses 0 or non-whole additives', () => {
  expect(steady(6, 4)).toBeNull();
  expect(fromOne(s(6, 4, 5))).toBeNull();
  for (const bad of [0, 1.5, NaN, Infinity, 1e20, Number.MAX_SAFE_INTEGER]) expect(() => fromOne(s(17, 15, bad))).toThrow(RangeError);
  expect(() => room(s(0, 15, 5), p(1, 1))).toThrow(RangeError);
  expect(multiplied(p(7, 8), 5)).toEqual(p(35, 40));
});

describe('taking some off one side', () => {
  it('only 17 off the 40 goes with 15 off the 35 (263)', () => {
    const q = s(17, 15, 5), from = p(35, 40), gap = (n: number) => takenOff(q, from, p(15, n)).gap;
    expect(sides(q, from)).toEqual({ left: 600, right: 600 });
    expect(takenOff(q, from, p(15, 17))).toEqual({ pair: p(20, 23), left: 345, right: 345, gap: 0, lost: { left: 255, right: 255 } });
    expect([0, 5, 15, 16, 20].map(gap)).toEqual([255, 180, 30, 15, -45]);
    expect(Array.from({ length: 41 }, (_, n) => n).filter((n) => gap(n) === 0)).toEqual([17]);
  });
  it('seven steps from both, not nine (259)', () => {
    const q = s(5, 3, 23), from = p(23, 46);
    expect(takenOff(q, from, p(21, 35))).toMatchObject({ pair: p(2, 11), left: 33, right: 33, gap: 0 });
    expect(takenOff(q, from, p(21, 45))).toMatchObject({ pair: p(2, 1), left: 33, right: 3, gap: -30 });
    expect(takenOff(q, from, p(27, 45))).toMatchObject({ pair: p(-4, 1), left: 3, right: 3, gap: 0 });
  });
  it('nothing smaller than the divisor can be matched, for 1000 random sums', () => {
    let seed = 262;
    const random = (n: number) => { seed = (seed * 48271) % 2147483647; return 1 + (seed % n); };
    for (let done = 0; done < 1000;) {
      const a = random(60), b = 1 + random(40), q = s(a, b, random(50)), r = fromOne(q);
      if (!r) continue;
      let first = 1;
      while ((a * first) % b !== 0) first++;
      expect(first).toBe(b);
      expect(takenOff(q, r.scaled, p(first, (a * first) / b))).toMatchObject({ pair: slid(q, r.scaled, -1), gap: 0 });
      done++;
    }
  });
});
