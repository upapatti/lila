import { describe, expect, it } from 'vitest';
import { type Num, add, equal, frac, mul, sign, sub, toNumber } from './fraction.ts';
import { border, concurrence, cut, dissimilar } from './sum-and-difference.ts';

const is = (x: Num, y: Num) => expect(equal(x, y), `${toNumber(x)} is not ${toNumber(y)}`).toBe(true);
let seed = 1150;
const rand = (lo: number, hi: number) => { seed = (seed * 48271) % 2147483647; return lo + (seed % (hi - lo + 1)); };

describe('printed answers', () => {
  it('entry 56: 101 and 25 give 38 and 63, by the steps of 55', () => {
    const p = concurrence(101, 25)!;
    is(p.more, 126); is(p.less, 76); is(p.larger, 63); is(p.smaller, 38);
    expect(cut(101, 38, 25).close).toBe('on');
  });
  it('entry 58: 8 and 400 give 21 and 29, by the steps of 57', () => {
    const p = dissimilar(8, 400)!;
    is(p.sum, 50); is(p.more, 58); is(p.less, 42); is(p.larger, 29); is(p.smaller, 21);
    expect(border(21, 8, 400).close).toBe('on');
  });
  it('Vija-ganita 148: the squares of 7 and 5 differ by 24, which is 12 times 2', () => {
    const p = dissimilar(2, 24)!;
    is(p.sum, 12); is(p.larger, 7); is(p.smaller, 5);
    is(border(5, 2, 24).left, 24);
  });
});

describe('independent checks', () => {
  it('two numbers chosen first come back from either pair of facts', () => {
    for (let i = 0; i < 1500; i++) {
      const small = frac(rand(1, 900), rand(1, 12)), apart = frac(rand(1, 900), rand(1, 12)), large = add(small, apart);
      const a = concurrence(add(small, large), apart)!, b = dissimilar(apart, sub(mul(large, large), mul(small, small)))!;
      for (const p of [a, b]) { is(p.larger, large); is(p.smaller, small); }
      is(b.sum, add(small, large));
    }
  });
  it('agrees with trying every whole number and half', () => {
    for (let i = 0; i < 1000; i++) {
      const sum = rand(1, 60), apart = rand(0, sum);
      const found = Array.from({ length: 2 * sum + 1 }, (_, h) => h).filter((h) => 2 * sum - h - h === 2 * apart);
      expect(found).toHaveLength(1);
      is(concurrence(sum, apart)!.smaller, frac(found[0]!, 2));
    }
  });
  it('halves appear exactly when one of the two is odd and the other even', () => {
    for (let s = 1; s <= 60; s++) for (let d = 0; d <= s; d++) expect(concurrence(s, d)!.larger.d === 2n).toBe(s % 2 !== d % 2);
  });
  it('what is left of the larger square is the sum times the difference', () => {
    for (let i = 0; i < 1000; i++) {
      const s = frac(rand(1, 200), rand(1, 6)), d = frac(rand(1, 200), rand(1, 6)), b = border(s, d, 1);
      is(b.left, mul(add(b.larger, s), d));
    }
  });
  it('the gap says too close, right or too far, on both sides of the middle', () => {
    expect([10, 38, 40, 50, 60, 63, 90].map((x) => cut(101, x, 25).close)).toEqual(['over', 'on', 'under', 'under', 'under', 'on', 'over']);
    expect([20, 21, 22].map((x) => border(x, 8, 400).close)).toEqual(['under', 'on', 'over']);
  });
});

describe('no answer', () => {
  it('a difference below zero, or more than the sum', () => {
    for (const [s, d] of [[25, 101], [0, 0], [-5, 1], [5, -1]] as const) expect(concurrence(s, d)).toBeNull();
    expect(sign(concurrence(25, 25)!.smaller)).toBe(0);
  });
  it('equal numbers, or squares that differ by less than the square of the difference', () => {
    for (const [d, q] of [[0, 400], [-8, 400], [8, 63], [8, 0], [8, -400]] as const) expect(dissimilar(d, q)).toBeNull();
    is(dissimilar(8, 64)!.smaller, 0);
  });
  it('a cut outside the strip, or a square with no side', () => {
    for (const x of [0, 101, -1, 200]) expect(() => cut(101, x, 25)).toThrow(RangeError);
    expect(() => border(0, 8, 400)).toThrow(RangeError);
    expect(() => border(5, 0, 400)).toThrow(RangeError);
  });
});
