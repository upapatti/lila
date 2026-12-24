import { describe, expect, it } from 'vitest';
import { type Frac, type Num, add, div, equal, frac, mul, sign, sub, toNumber } from './fraction.ts';
import { type Recipe, bend, check, recipe, rectangle, roots, tiles, wholePairs } from './square-pairs.ts';

const is = (x: Num, y: Num) => expect(equal(x, y), `${toNumber(x)} is not ${toNumber(y)}`).toBe(true);
let seed = 59;
const rand = (lo: number, hi: number) => { seed = (seed * 48271) % 2147483647; return lo + (seed % (hi - lo + 1)); };
const ALL = [1, 2, 3] as const;

describe('printed answers', () => {
  const printed: [string, Recipe, Frac, Frac, Frac][] = [
    ['59-60', 1, frac(1, 2), frac(1), frac(3, 2)], ['59-60', 1, frac(1), frac(7, 2), frac(57, 8)], ['59-60', 1, frac(2), frac(31, 4), frac(993, 32)],
    ['59-60', 2, frac(1), frac(3, 2), frac(1)], ['59-60', 2, frac(2), frac(9, 4), frac(1)], ['59-60', 2, frac(3), frac(19, 6), frac(1)],
    ['61', 3, frac(1, 2), frac(3, 2), frac(1)], ['61', 3, frac(1), frac(9), frac(8)], ['61', 3, frac(2), frac(129), frac(64)], ['61', 3, frac(3), frac(649), frac(216)],
  ];
  it.each(printed)('entry %s, recipe %i', (_, which, pick, first, second) => {
    const r = recipe(which, pick);
    is(r.first, first); is(r.second, second);
    expect(check(r.larger, r.smaller).both).toBe(true);
  });
  it('entry 60: the working for 1/2 goes 1/4, 2, 1, 1/2, 1, then 1, 1/2, 3/2', () => {
    const r = recipe(1, frac(1, 2));
    [frac(1, 2), frac(1, 4), 2, 1, frac(1, 2), 1].forEach((v, i) => is(r.one[i]!.value, v));
    [1, frac(1, 2), frac(3, 2)].forEach((v, i) => is(r.two[i]!.value, v));
  });
  it('entry 59: rectangles 2, 4 and 6 long give the second recipe with 1, 2 and 3', () => {
    expect([2, 4, 6].map((long) => bend(long, frac(2, long)).outer)).toEqual([frac(3, 2), frac(9, 4), frac(19, 6)]);
  });
  it('entry 61: the working for 1/2 goes 1/16, 1/2, 3/2, then 1/8, 1', () => {
    const r = recipe(3, frac(1, 2));
    [frac(1, 2), frac(1, 4), frac(1, 16), frac(1, 2), frac(3, 2)].forEach((v, i) => is(r.one[i]!.value, v));
    [frac(1, 8), 1].forEach((v, i) => is(r.two[i]!.value, v));
  });
});

describe('independent checks', () => {
  /** A square root by trying, on whole numbers only: top and bottom of a fraction in lowest terms. */
  const isSquare = (x: Frac) => [x.n, x.d].every((v) => { if (v < 0n) return false; let lo = 0n, hi = v + 1n; while (hi - lo > 1n) { const m = (lo + hi) / 2n; if (m * m <= v) lo = m; else hi = m; } return lo * lo === v; });
  it('no pick fails, in any recipe', () => {
    for (let i = 0; i < 1500; i++) {
      const pick = frac(rand(1, 400), rand(1, 400));
      for (const which of ALL) {
        const r = recipe(which, pick), a = mul(r.larger, r.larger), b = mul(r.smaller, r.smaller);
        const added = sub(add(a, b), 1), taken = sub(sub(a, b), 1);
        expect(isSquare(added) && isSquare(taken)).toBe(true);
        expect(sign(taken)).toBe(1);
        expect(check(r.larger, r.smaller).both).toBe(true);
        // Note 1 to 61, for all three recipes.
        const { long, short } = roots(which, pick), c = check(r.larger, r.smaller);
        is(add(add(mul(long, long), mul(short, short)), 1), a);
        is(mul(mul(long, short), 2), b);
        is(add(long, short), c.addedRoot!); is(sub(long, short), c.takenRoot!);
      }
    }
  });
  it('the first two recipes are rectangles of area 2, bent round a corner', () => {
    for (let i = 0; i < 1500; i++) {
      const pick = frac(rand(1, 400), rand(1, 400)), square = (x: Num) => mul(x, x);
      const two = recipe(2, pick), b = bend(...rectangle(2, pick));
      is(b.area, 2);
      is(sub(square(b.outer), square(b.inner)), 2);
      is(two.larger, b.outer); is(two.smaller, 1);
      const c = check(two.larger, 1);
      is(c.added, square(two.larger)); is(c.taken, square(b.inner));
      // The first: a quarter of the smaller square, and 2, make a square. The larger is half the smaller square, and 1.
      const one = recipe(1, pick), d = bend(...rectangle(1, pick)), y = one.first, half = div(square(y), 2);
      is(d.area, 2);
      is(mul(d.inner, 2), y); is(square(d.outer), add(div(square(y), 4), 2));
      is(one.larger, add(half, 1));
      const e = check(one.larger, y);
      is(e.taken, square(half)); is(e.added, mul(square(y), square(d.outer)));
    }
  });
  it('any rectangle of area 2 gives a number that goes with 1', () => {
    for (let i = 0; i < 1000; i++) {
      const a = frac(rand(1, 900), rand(1, 900)), b = bend(a, div(2, a));
      const c = check(b.outer, 1);
      expect(isSquare(c.added) && isSquare(c.taken)).toBe(true);
    }
  });
  it('Vija-ganita 194: 8 and 9, and 144 and 161, which the third recipe misses', () => {
    expect(check(9, 8).both && check(161, 144).both).toBe(true);
    for (let n = 1; n <= 10; n++) expect(equal(recipe(3, n).second, 144)).toBe(false);
  });
  it('the check agrees with a slow search on pairs that mostly fail', () => {
    let passed = 0;
    for (let x = 1; x <= 40; x++) for (let y = 1; y <= 40; y++) for (const d of [1, 2, 4]) {
      const c = check(frac(x, d), frac(y, d));
      expect(c.both).toBe(isSquare(c.added) && isSquare(c.taken));
      if (c.both) passed++;
    }
    expect(passed).toBeLessThan(20);
  });
  it('the first recipe goes below zero for picks under the root of 1/8, and never lands on zero', () => {
    for (let i = 0; i < 1000; i++) {
      const a = rand(1, 900), b = rand(1, 900);
      expect(sign(recipe(1, frac(a, b)).first)).toBe(8 * a * a > b * b ? 1 : -1);
    }
    is(recipe(1, frac(1, 4)).first, -1);
    is(recipe(1, frac(1, 3)).first, frac(-1, 6));
    is(recipe(1, frac(1, 3)).second, frac(73, 72));
  });
  it('whole picks give whole pairs only in the third recipe', () => {
    for (let n = 1; n <= 200; n++) expect(ALL.map((w) => { const r = recipe(w, n); return r.first.d === 1n && r.second.d === 1n; })).toEqual([false, false, true]);
  });
  it('9 and 8 is the only pair of whole numbers up to 100, out of 4950', () => expect(wholePairs(100)).toEqual({ tried: 4950, found: [[9, 8]] }));
  it('tiles: the largest square and the rest', () => {
    for (let n = 0; n <= 1500; n++) { const t = tiles(n); expect(t.side ** 2 + t.over).toBe(n); expect(t.over).toBeLessThanOrEqual(2 * t.side); expect(t.perfect).toBe(t.over === 0); }
  });
});

describe('no answer', () => {
  it('a pick of zero or less', () => { for (const n of [0, -1, frac(-1, 2)]) for (const w of ALL) expect(() => recipe(w, n)).toThrow(RangeError); });
  it('a rectangle without two sides', () => {
    expect(() => bend(0, 1)).toThrow(RangeError); expect(() => bend(1, -1)).toThrow(RangeError); expect(() => rectangle(1, 0)).toThrow(RangeError);
  });
  it('squares that leave less than zero, or no fraction for a root', () => {
    expect(check(1, 1).takenRoot).toBeNull();
    expect(check(2, 1).both).toBe(false);
    expect(tiles(-1)).toEqual({ count: -1, side: 0, over: 0, perfect: false });
    const maxTiles = tiles(Number.MAX_SAFE_INTEGER);
    expect(maxTiles).toEqual({ count: Number.MAX_SAFE_INTEGER, side: 94906265, over: 118490766, perfect: false });
    expect(BigInt(maxTiles.side) ** 2n + BigInt(maxTiles.over)).toBe(BigInt(Number.MAX_SAFE_INTEGER));
    expect(BigInt(maxTiles.side + 1) ** 2n > BigInt(Number.MAX_SAFE_INTEGER)).toBe(true);
    expect(() => tiles(1.5)).toThrow(RangeError);
    expect(() => tiles(1e32)).toThrow(RangeError);
    expect(() => wholePairs(-1)).toThrow(RangeError);
    expect(() => wholePairs(1.5)).toThrow(RangeError);
  });
});
