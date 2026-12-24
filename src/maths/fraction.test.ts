import { describe, expect, it } from 'vitest';
import { add, div, equal, floor, floorBig, frac, mul, nearestRoot, sign, sqrt, sub, toNumber } from './fraction.ts';

describe('fraction basics', () => {
  it('reduces fractions to lowest terms with a positive denominator', () => {
    expect(frac(6, 9)).toEqual({ n: 2n, d: 3n });
    expect(frac(-6, -9)).toEqual({ n: 2n, d: 3n });
    expect(frac(6, -9)).toEqual({ n: -2n, d: 3n });
    expect(frac(0, -5)).toEqual({ n: 0n, d: 1n });
    expect(() => frac(1, 0)).toThrow(RangeError);
  });

  it('performs exact arithmetic, equality and sign checks', () => {
    expect(add(frac(1, 3), frac(1, 6))).toEqual(frac(1, 2));
    expect(sub(frac(1, 3), frac(1, 2))).toEqual(frac(-1, 6));
    expect(mul(frac(3, 4), frac(8, 9))).toEqual(frac(2, 3));
    expect(div(frac(3, 4), frac(9, 8))).toEqual(frac(2, 3));
    expect(() => div(1, 0)).toThrow(RangeError);
    expect(equal(frac(4, 6), frac(2, 3))).toBe(true);
    expect(sign(frac(-1, 9))).toBe(-1);
    expect(sign(0)).toBe(0);
    expect(sign(frac(1, 9))).toBe(1);
  });

  it('computes exact square roots and nearest integer roots', () => {
    expect(sqrt(frac(9, 16))).toEqual(frac(3, 4));
    expect(sqrt(0)).toEqual(frac(0));
    expect(sqrt(2)).toBeNull();
    expect(sqrt(-4)).toBeNull();
    expect(nearestRoot(0n)).toBe(0n);
    expect(nearestRoot(1n)).toBe(1n);
    expect(nearestRoot(2n)).toBe(1n);
    expect(nearestRoot(3n)).toBe(2n);
    expect(nearestRoot(10n ** 40n)).toBe(10n ** 20n);
    expect(() => nearestRoot(-1n)).toThrow(RangeError);
  });
});

describe('floorBig and floor', () => {
  it('floors positive, negative and whole values toward -infinity', () => {
    expect(floorBig(frac(7, 3))).toBe(2n);
    expect(floorBig(frac(6, 3))).toBe(2n);
    expect(floorBig(0)).toBe(0n);
    expect(floorBig(frac(-1, 3))).toBe(-1n);
    expect(floorBig(frac(-6, 3))).toBe(-2n);
    expect(floorBig(frac(-7, 3))).toBe(-3n);
    expect(floor(frac(-7, 3))).toBe(-3);
  });

  it('stays exact above 2^53 where Number loses precision', () => {
    const big = 10n ** 30n + 123456789n;
    expect(floorBig(frac(big * 7n + 6n, 7n))).toBe(big);
    expect(floorBig(frac(-big * 7n - 1n, 7n))).toBe(-big - 1n);
    expect(floorBig(frac(-big * 7n, 7n))).toBe(-big);
    const over53 = (1n << 53n) + 1n;
    expect(floorBig(over53)).toBe(over53);
  });
});

describe('toNumber on large BigInts (Finding #15)', () => {
  it('avoids NaN when numerator and denominator exceed 10^308', () => {
    const huge = 10n ** 309n;
    expect(toNumber(frac(huge, huge + 1n))).toBeCloseTo(1, 12);
    expect(toNumber(frac(3n * huge, 2n * huge))).toBe(1.5);
    expect(toNumber(frac(-huge, 2n * huge))).toBe(-0.5);
    expect(toNumber(frac(huge, huge + 10n ** 300n))).toBeCloseTo(1 / (1 + 1e-9), 12);
  });

  it('handles huge ratios that still fit in finite IEEE-754 range', () => {
    expect(toNumber(frac(10n ** 400n, 10n ** 100n))).toBeCloseTo(1e300, -285);
    expect(toNumber(frac(10n ** 100n, 10n ** 400n))).toBeCloseTo(1e-300, 312);
    expect(toNumber(frac(10n ** 500n, 1n))).toBe(Infinity);
    expect(toNumber(frac(-(10n ** 500n), 1n))).toBe(-Infinity);
    expect(toNumber(frac(1n, 10n ** 500n))).toBe(0);
    expect(toNumber(0)).toBe(0);
  });
});
