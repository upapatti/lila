import { describe, expect, it } from 'vitest';
import { type Num, add, equal, frac, mul, sign, sqrt, sub, toNumber } from './fraction.ts';
import { type Rods, corners, fromDiagonal, isFigure, largest, oldRule, pushed, rootsNear, sidesOf } from './four-rods.ts';
import { triangleHeight } from './triangle-height.ts';

const is = (x: Num, y: Num) => expect(equal(x, y), `${toNumber(x)} is not ${toNumber(y)}`).toBe(true);
let seed = 1150;
const rand = (lo: number, hi: number) => { seed = (seed * 48271) % 2147483647; return lo + (seed % (hi - lo + 1)); };
const book: Rods = { base: 14, right: 13, top: 9, left: 12 };
type P = readonly [number, number];
const apart = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const area = (p: readonly P[]) => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]!; return s + x * v - u * y; }, 0) / 2;
const round = (r: Rods, s: NonNullable<ReturnType<typeof pushed>>) => { const c = corners(r, s); return [c.baseLeft, c.baseRight, c.topRight, c.topLeft] as const; };

describe('four rods: printed answers', () => {
  it('entry 162: 2, 3, 6, 12 and 3, 6, 9 are no figures', () => {
    for (const sides of [[2, 3, 6, 12], [12, 6, 2, 3], [3, 6, 9]]) { expect(isFigure(sides)).toBe(false); expect(oldRule(sides)).toBeNull(); }
    expect(isFigure([2, 3, 6, 10])).toBe(true);
  });
  it('entries 167 and 168: 14, 13, 9 and 12 give the surd 19800, a little under 141', () => {
    const o = oldRule(sidesOf(book))!;
    is(o.half, 24);
    expect(o.left.map(toNumber)).toEqual([10, 11, 15, 12]);
    is(o.product, 19800);
    expect(o.area).toBeNull();
    expect([140 ** 2 < 19800, 19800 < 141 ** 2]).toEqual([true, true]);
    is(rootsNear([19800]), frac(1407, 10));
  });
  it('entry 168: with the perpendicular 12 the true area is 138', () => {
    const s = pushed(book, 0)!;
    is(s.heightSquared, 144); is(s.area!, 138); is(s.diagonalSquared, 340); is(s.other.squared!, 225);
    is(s.area!, mul(frac(14 + 9, 2), 12));
  });
  it('entry 168 and note 2 to 167: the triangle 14, 13, 15 gives 84, with the fourth place unchanged', () => {
    const o = oldRule([14, 13, 15])!;
    is(o.half, 21);
    expect(o.left.map(toNumber)).toEqual([7, 8, 6, 21]);
    is(o.product, 7056); is(o.area!, 84);
  });
  it('entries 178 to 184: sides 75, 40, 51, 68 with the diagonal 77 give the height 308/5, the other diagonal 85 and the area 3234', () => {
    const s = fromDiagonal({ base: 75, right: 40, top: 51, left: 68 }, 77 * 77)!;
    is(s.lean, frac(144, 5)); is(sqrt(s.heightSquared)!, frac(308, 5)); is(s.other.squared!, 85 * 85); is(s.area!, 3234);
    expect(s.dented).toBe(false);
  });
  it('entry 176: four sides of 25 with a diagonal of 30 give 40 and 600', () => {
    const s = fromDiagonal({ base: 25, right: 25, top: 25, left: 25 }, 900)!;
    is(s.other.squared!, 1600); is(s.area!, 600);
  });
  it('Chaturveda on Brahmagupta’s rule 21: 14, 13, 4, 13 gives 108 and 60, 39, 25, 52 gives 1764', () => {
    is(oldRule([14, 13, 4, 13])!.area!, 108);
    is(oldRule([60, 39, 25, 52])!.area!, 1764);
  });
});

describe('four rods: independent checks', () => {
  it('any figure drawn first, then measured, comes back', () => {
    let made = 0, dents = 0;
    while (made < 1500) {
      // Corners are placed at random round a point, so the figure never crosses itself. The diagonal must lie inside it.
      const turns = [0, 1, 2, 3].map(() => rand(0, 6283) / 1000).sort((a, b) => a - b), p = turns.map((t) => { const q = rand(300, 1000); return [q * Math.cos(t), q * Math.sin(t)] as const; });
      const [A, B, C, D] = p as [P, P, P, P], half = [area([A, B, D]), area([B, C, D])];
      if (half.some((h) => h < 500)) continue;
      const q = 1000, f = (x: number) => frac(Math.round(x * q), q);
      const s = fromDiagonal({ base: f(apart(A, B)), right: f(apart(B, C)), top: f(apart(C, D)), left: f(apart(D, A)) }, f(apart(B, D) ** 2))!;
      const true4 = area(p);
      expect(Math.abs(toNumber(rootsNear([s.lowerSquared, s.upperSquared])) - true4) / true4).toBeLessThan(0.02);
      const other = Math.sqrt(toNumber(s.other.plain) + 2 * Math.sqrt(toNumber(s.other.under)));
      expect(Math.abs(other - apart(A, C))).toBeLessThan(0.5);
      const inward = [area([A, B, C]), area([C, D, A])];
      if (inward.every((x) => Math.abs(x) > 500)) { expect(s.dented).toBe(inward.some((x) => x < 0)); if (s.dented) dents++; }
      made++;
    }
    expect(dents).toBeGreaterThan(100);
  });
  it('ours: no shape holds more than the old rule says, and the largest holds exactly that', () => {
    for (let i = 0; i < 1500; i++) {
      const r: Rods = { base: rand(1, 40), right: rand(1, 40), top: rand(1, 40), left: rand(1, 40) }, o = oldRule(sidesOf(r)), best = largest(r);
      expect(best === null).toBe(o === null);
      if (!o || !best) continue;
      is(best.areaSquared!, o.product);
      expect(best.dented).toBe(false);
      const most = Math.sqrt(toNumber(o.product));
      for (let k = 0; k < 8; k++) {
        const s = pushed(r, frac(rand(-1000, 1000) * Number(r.left), 1000));
        if (!s) continue;
        const holds = area(round(r, s));
        expect(holds).toBeLessThanOrEqual(most * (1 + 1e-9));
        if (Math.abs(toNumber(sub(s.lean, best.lean))) > 0.05 * Number(r.left)) expect(holds).toBeLessThan(most);
      }
    }
  });
  it('ours: a fine sweep of the book’s rods finds the same peak, at 36/19', () => {
    const best = largest(book)!;
    is(best.lean, frac(36, 19)); is(best.areaSquared!, 19800);
    // The page says that a lean of 2 is short of it by less than a hundredth.
    expect(Math.sqrt(19800) - area(round(book, pushed(book, 2)!))).toBeLessThan(0.01);
    let top = [0, 0];
    for (let n = -5140; n <= 9550; n++) { const holds = area(round(book, pushed(book, frac(n, 1000))!)); if (holds > top[0]!) top = [holds, n / 1000]; }
    expect(top[0]).toBeCloseTo(Math.sqrt(19800), 4);
    expect(top[1]).toBeCloseTo(36 / 19, 2);
  });
  it('every shape keeps its four sides, for drawing', () => {
    for (let n = -51; n <= 95; n++) {
      const p = round(book, pushed(book, frac(n, 10))!);
      expect(p.map((a, i) => Math.round(apart(a, p[(i + 1) % 4]!) * 1e6) / 1e6)).toEqual([14, 13, 9, 12]);
    }
  });
  it('for a triangle the old rule agrees with base and height', () => {
    let seen = 0;
    for (let i = 0; i < 1500; i++) {
      const [a, b, c] = [rand(1, 50), rand(1, 50), rand(1, 50)], t = triangleHeight(a, b, c), o = oldRule([a, b, c]);
      expect(o === null).toBe(t === null);
      if (t && o) { is(o.product, t.areaSquared); seen++; }
    }
    expect(seen).toBeGreaterThan(300);
  });
});

describe('four rods: ends of the range', () => {
  it('stops where the top and right rods, or the left and top, come into one line', () => {
    expect(pushed(book, frac(-36, 7))).toBeNull();
    expect(pushed(book, frac(-51, 10))!.dented).toBe(false);
    expect(pushed(book, frac(467, 49))!.dented).toBe(false);
    is(pushed(book, frac(468, 49))!.other.squared!, 21 * 21);
    expect(pushed(book, frac(468, 49))!.dented).toBe(false);
    expect(pushed(book, frac(469, 49))!.dented).toBe(true);
    expect(pushed(book, 12)).toBeNull();
    // A height of 11 fits a lean of the root of 23 either way, and both are inside the range.
    expect([23 * 49 < 36 * 36, 23 * 49 * 49 < 468 * 468]).toEqual([true, true]);
  });
  it('gives nothing for impossible rods, missing sides or no diagonal', () => {
    for (const r of [{ base: 12, right: 2, top: 3, left: 6 }, { base: 0, right: 2, top: 3, left: 4 }, { base: 5, right: -2, top: 3, left: 4 }]) { expect(pushed(r, 0)).toBeNull(); expect(largest(r)).toBeNull(); }
    expect(fromDiagonal(book, 0)).toBeNull();
    expect(isFigure([1, 1])).toBe(false);
    expect(oldRule([1, 1, 1, 1, 1])).toBeNull();
    expect(sign(pushed(book, 5)!.heightSquared)).toBe(1);
  });
  it('the sum of roots is rounded properly', () => {
    is(rootsNear([84 * 84, 54 * 54]), 138); is(rootsNear([2, 3], 3), frac(3146, 1000)); is(rootsNear([add(2, frac(1, 4))]), frac(3, 2));
    // Finding #15: stays exact above 2^53 where Number(floor(...)) drifted to ...04.96.
    is(rootsNear([10n ** 30n + 10n ** 16n], 2), 10n ** 15n + 5n);
    expect(() => rootsNear([2], -1)).toThrow(RangeError);
    expect(() => rootsNear([2], 1.5)).toThrow(RangeError);
  });
});
