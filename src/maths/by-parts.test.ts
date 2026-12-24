import { describe, expect, it } from 'vitest';
import { byChange, byDigits, byFactor, byParts, places, squareByAssumed, squareByDigits, squareOfParts, squareRoot } from './by-parts.ts';

/** A small repeatable source of whole numbers from low to high. */
let seed = 1817;
const pick = (low: number, high: number) => { seed = (seed * 48271) % 2147483647; return low + (seed % (high - low + 1)); };

describe('multiplying', () => {
  it('entry 16: 135 by 12 is 1620 in every way', () => {
    expect(byParts(135, [12])).toEqual({ multiplier: 12, products: [1620], total: 1620 });
    expect(byParts(135, [8, 4])).toEqual({ multiplier: 12, products: [1080, 540], total: 1620 });
    expect(byFactor(135, 12, 3)).toEqual({ quotient: 4, first: 540, total: 1620 });
    expect(byDigits(135, 12)).toEqual({ rows: [{ digit: 1, place: 10, product: 135 }, { digit: 2, place: 1, product: 270 }], total: 1620 });
    expect(byChange(135, 12, -2)).toEqual({ easy: 10, product: 1350, repair: 270, total: 1620 });
    expect(byChange(135, 12, 8)).toEqual({ easy: 20, product: 2700, repair: 1080, total: 1620 });
  });
  it('entry 16: "eight times the multiplier" would not give 1620', () => expect(2700 - 8 * 12).toBe(2604));
  it('note 1 to 16: 12, 36 and 60 under their own places', () => {
    const rows = places(135).map((p) => p.digit * 12);
    expect(rows).toEqual([12, 36, 60]);
    expect(places(135).reduce((s, p, i) => s + rows[i]! * p.place, 0)).toBe(1620);
  });
  it('agrees with exact multiplication on 2000 random cases', () => {
    for (let i = 0; i < 2000; i++) {
      const a = pick(0, 99999), b = pick(2, 9999), first = pick(1, b - 1), change = pick(-b, b), want = Number(BigInt(a) * BigInt(b));
      expect(byParts(a, [first, b - first])!.total).toBe(want);
      expect(byDigits(a, b)!.total).toBe(want);
      expect(byChange(a, b, change)!.total).toBe(want);
      for (let f = 1; f < 10; f++) expect(byFactor(a, b, f)?.total ?? null).toBe(b % f ? null : want);
    }
  });
  it('has no answer for parts of nothing, fractions and negatives', () => {
    expect([byParts(135, []), byParts(135, [12, 0]), byParts(135, [6.5, 5.5]), byParts(-1, [2]), byParts(135, [14, -2])]).toEqual([null, null, null, null, null]);
    expect([byFactor(135, 12, 5), byFactor(135, 12, 0), byChange(135, 12, -13), byChange(135, 1.5, 1), byDigits(135, -12)]).toEqual([null, null, null, null, null]);
    expect(byParts(2 ** 50, [9, 9])).toBeNull();
    expect(byParts(0, [2 ** 52, 2 ** 52 + 1])).toBeNull();
    // Finding #16: byChange must not silently overflow when product is safe but total exceeds MAX_SAFE_INTEGER.
    expect(byChange(1000000001, 15000001, -7000001)).toBeNull();
    for (const bad of [-1, 1.5, NaN, Infinity, 1e21]) expect(() => places(bad)).toThrow(RangeError);
  });
});

describe('squares', () => {
  it('entry 20: 81, 196, 88209 and 100100025', () => {
    expect([9, 14, 297, 10005].map((n) => squareByDigits(n)!.total)).toEqual([81, 196, 88209, 100100025]);
    expect(squareOfParts(4, 5)).toEqual({ product: 20, doubled: 40, squares: 41, total: 81 });
    expect(squareOfParts(10, 4)).toEqual({ product: 40, doubled: 80, squares: 116, total: 196 });
    expect(squareOfParts(6, 8)).toEqual({ product: 48, doubled: 96, squares: 100, total: 196 });
    expect(squareByAssumed(297, 3)).toEqual({ less: 294, more: 300, product: 88200, corner: 9, total: 88209 });
  });
  it('the 1893 working of 297 by its figures: 4, 388, 81, 126 and 49 in their places', () => {
    expect(squareByDigits(297)!.terms).toEqual([40000, 38800, 8100, 1260, 49]);
  });
  it('agrees with exact multiplication on 2000 random cases', () => {
    for (let i = 0; i < 2000; i++) {
      const n = pick(0, 9999999), part = pick(0, n), want = Number(BigInt(n) * BigInt(n));
      expect(squareByDigits(n)!.total).toBe(want);
      expect(squareOfParts(part, n - part)!.total).toBe(want);
      expect(squareByAssumed(n, part)!.total).toBe(want);
    }
  });
  it('has no answer for fractions, negatives, or more taken away than there is', () => {
    expect([squareOfParts(1.5, 2), squareOfParts(-1, 2), squareByAssumed(9, 10), squareByAssumed(9, -1), squareByDigits(0.5), squareByDigits(1e9)]).toEqual([null, null, null, null, null, null]);
  });
});

describe('the square root', () => {
  it('note 3 to 21: 88209, step by step', () => {
    const r = squareRoot(88209)!;
    expect([r.root, r.left]).toEqual([297, 0]);
    expect(r.steps.map((s) => s.digit)).toEqual([2, 9, 7]);
    expect(r.steps.map((s) => s.line)).toEqual([0, 4, 58]);
    expect(r.steps.map((s) => s.noted)).toEqual([4, 58, 594]);
    expect(r.steps.slice(1).map((s) => s.figures)).toEqual([48, 410]);
    expect(r.steps.map((s) => s.afterStrips)).toEqual([88209, 12209, 49]);
    expect(r.steps.map((s) => s.left)).toEqual([48209, 4109, 0]);
    expect(r.steps.map((s) => s.corner)).toEqual([40000, 8100, 49]);
  });
  it('entry 22: 2, 3, 9, 14, 297 and 10005', () => {
    expect([4, 9, 81, 196, 88209, 100100025].map((n) => squareRoot(n)!)).toMatchObject([2, 3, 9, 14, 297, 10005].map((root) => ({ root, left: 0 })));
  });
  it('gives the largest whole root of 3000 random numbers, and nothing left for squares', () => {
    for (let i = 0; i < 3000; i++) {
      const r = pick(0, 9999999), n = BigInt(r) * BigInt(r);
      expect(squareRoot(Number(n))).toMatchObject({ root: r, left: 0 });
      const any = pick(0, 2147483646), s = squareRoot(any)!, root = BigInt(s.root);
      expect(root * root + BigInt(s.left)).toBe(BigInt(any));
      expect((root + 1n) * (root + 1n) > BigInt(any)).toBe(true);
      expect(s.steps.every((x) => x.digit >= 0 && x.digit <= 9)).toBe(true);
    }
  });
  it('has no answer for negatives and fractions', () => expect([squareRoot(-4), squareRoot(2.25), squareRoot(NaN)]).toEqual([null, null, null]));
});
