import { describe, expect, it } from 'vitest';
import { type Frac, add, equal, frac, mul, sqrt, sub, toNumber } from './fraction.ts';
import { byHypotenuse, byQuotient, bySide, bySquare, fromPicks, picksFor, small } from './whole-triangles.ts';

let seed = 145;
const random = (min: number, max: number) => { seed = (seed * 48271) % 2147483647; return min + (seed % (max - min + 1)); };
const some = () => frac(random(1, 60), random(1, 12));
const F = (...all: number[]) => all.map((x) => frac(x));
const lengths = (t: { side: Frac; upright: Frac; hypotenuse: Frac }) => [t.side, t.upright, t.hypotenuse];

describe('the printed numbers', () => {
  it('entry 146: 1 and 2, 2 and 3, 2 and 4, with the names of the rule in 145', () => {
    expect(lengths(fromPicks(1, 2))).toEqual(F(3, 4, 5));
    expect(lengths(fromPicks(2, 3))).toEqual(F(5, 12, 13));
    expect(lengths(fromPicks(2, 4))).toEqual(F(12, 16, 20));
  });
  it('entry 141, first method: 48, 3, 16, 32, 20, then 9 and 15, 5 and 13', () => {
    expect(bySide(12, 2)).toEqual({ twice: frac(4), product: frac(48), divisor: frac(3), found: { upright: frac(16), both: frac(32), hypotenuse: frac(20) } });
    expect([bySide(12, 3).found!.upright, bySide(12, 3).found!.hypotenuse]).toEqual(F(9, 15));
    expect([bySide(12, 5).found!.upright, bySide(12, 5).found!.hypotenuse]).toEqual(F(5, 13));
  });
  it('entry 141, second method: 144, 72, 35 and 37, then 16 and 20, 9 and 15; and its note, 16 gives 63 and 65', () => {
    expect(bySquare(12, 2)).toEqual({ squared: frac(144), sum: frac(72), upright: frac(35), hypotenuse: frac(37) });
    for (const [s, n, u, h] of [[12, 4, 16, 20], [12, 6, 9, 15], [16, 2, 63, 65]] as const) expect(bySquare(s, n)).toMatchObject({ upright: frac(u), hypotenuse: frac(h) });
  });
  it('entry 143: 170, 340, 5, 68, 136, 51, then 40 and 75', () => {
    expect(byHypotenuse(85, 2)).toEqual({ doubled: frac(170), product: frac(340), divisor: frac(5), upright: frac(68), both: frac(136), side: frac(51) });
    expect(byHypotenuse(85, 4)).toMatchObject({ upright: frac(40), side: frac(75) });
  });
  it('entry 144: 34, 51 and 68, then 75 and 40', () => {
    expect(byQuotient(85, 2)).toEqual({ quotient: frac(34), upright: frac(51), side: frac(68) });
    expect(byQuotient(85, 4)).toMatchObject({ upright: frac(75), side: frac(40) });
  });
});

describe('against other methods', () => {
  it('gives a right triangle for 2000 random picks, whole or not, in either order', () => {
    for (let i = 0; i < 2000; i++) {
      const p = some(), q = some(), t = fromPicks(p, q);
      expect(equal(sqrt(add(mul(t.side, t.side), mul(t.upright, t.upright)))!, t.hypotenuse)).toBe(true);
      expect(fromPicks(q, p)).toEqual(t);
      expect(t.flat).toBe(equal(p, q));
      // Another way: twice the angle whose tangent is q/p.
      expect(toNumber(t.upright) / toNumber(t.hypotenuse)).toBeCloseTo(Math.sin(2 * Math.atan2(toNumber(q), toNumber(p))), 10);
    }
  });
  it('fits 2000 triangles to a side or a hypotenuse, checked with an exact square root', () => {
    for (let i = 0; i < 2000; i++) {
      const given = some(), n = add(some(), 1), s = bySide(given, n).found!;
      expect(equal(sqrt(add(mul(given, given), mul(s.upright, s.upright)))!, s.hypotenuse)).toBe(true);
      const t = small(n), k = toNumber(given) / toNumber(t.side);
      expect(toNumber(s.upright)).toBeCloseTo(toNumber(t.upright) * k, 6);
      const m = some(), h = byHypotenuse(given, m), o = byQuotient(given, m);
      expect(equal(sqrt(sub(mul(given, given), mul(h.upright, h.upright)))!, h.side)).toBe(true);
      expect([o.side, o.upright]).toEqual([h.upright, h.side]);
      const b = bySquare(given, m);
      if (b) {
        expect(equal(sqrt(add(mul(given, given), mul(b.upright, b.upright)))!, b.hypotenuse)).toBe(true);
        expect(equal(sub(b.hypotenuse, b.upright), m)).toBe(true);
      } else expect(toNumber(m)).toBeGreaterThanOrEqual(toNumber(given));
    }
  });
  it('ours: whole triangles with a leg of 12 are the four in 141, and those with a hypotenuse of 85 are four, two of them in 143', () => {
    const twelve: number[][] = [], eightyFive: number[][] = [];
    for (let u = 1; u < 200; u++) { const h = Math.hypot(12, u); if (Number.isInteger(h)) twelve.push([u, h]); }
    for (let s = 1; s < 85; s++) { const u = Math.sqrt(85 * 85 - s * s); if (Number.isInteger(u) && s < u) eightyFive.push([s, u]); }
    expect(twelve).toEqual([[5, 13], [9, 15], [16, 20], [35, 37]]);
    expect(eightyFive).toEqual([[13, 84], [36, 77], [40, 75], [51, 68]]);
    expect(picksFor('hypotenuse', 85, 9)).toEqual([[6, 7], [2, 9]].sort((x, y) => x[0]! - y[0]!));
  });
  it('ours: every whole triangle up to 200 is an enlargement of one from whole picks, but 9, 12, 15 is from no whole picks', () => {
    const made = new Set<string>();
    for (let a = 2; a <= 15; a++) for (let b = 1; b < a; b++) {
      const [s, u, h] = lengths(fromPicks(a, b)).map(toNumber) as [number, number, number];
      for (let k = 1; k * h <= 200; k++) made.add([k * Math.min(s, u), k * Math.max(s, u)].join());
    }
    for (let s = 1; s < 200; s++) for (let u = s; s * s + u * u <= 40000; u++) if (Number.isInteger(Math.sqrt(s * s + u * u))) expect(made.has([s, u].join())).toBe(true);
    expect(picksFor('hypotenuse', 15, 20)).toEqual([]);
  });
});

describe('where there is no triangle', () => {
  it('equal picks leave no side', () => { expect(fromPicks(3, 3)).toMatchObject({ flat: true, side: frac(0), upright: frac(18), hypotenuse: frac(18) }); });
  it('a pick of 1 or less in 139 has nothing to divide by', () => { for (const n of [frac(1), frac(1, 2)]) expect(bySide(12, n).found).toBeNull(); expect(bySide(12, 1).divisor).toEqual(frac(0)); });
  it('a pick of 1 in 142 leaves no side', () => expect(byHypotenuse(85, 1)).toMatchObject({ upright: frac(85), side: frac(0) }));
  it('a pick as large as the side in 140 leaves no upright', () => { expect(bySquare(12, 12)).toBeNull(); expect(bySquare(12, 13)).toBeNull(); });
  it('refuses nothing and less', () => { for (const f of [fromPicks, bySide, bySquare, byHypotenuse, byQuotient]) for (const [a, b] of [[0, 2], [2, 0], [-1, 2], [2, -1]] as const) expect(() => f(a, b)).toThrow(RangeError); });
});
