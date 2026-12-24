import { describe, expect, it } from 'vitest';
import { type Num, add, div, equal, frac, mul, sign, sub, toNumber } from './fraction.ts';
import { isTriangle, judge, leanOn, triangleHeight } from './triangle-height.ts';

const is = (x: Num, y: Num) => expect(equal(x, y), `${toNumber(x)} is not ${toNumber(y)}`).toBe(true);
let seed = 1150;
const rand = (lo: number, hi: number) => { seed = (seed * 48271) % 2147483647; return lo + (seed % (hi - lo + 1)); };

describe('the height of a triangle: printed answers', () => {
  it('entry 165: base 14 and sides 13 and 15 give 5, 9, 12 and 84', () => {
    const t = triangleHeight(14, 15, 13)!;
    is(t.sum, 28); is(t.difference, 2); is(t.product, 56); is(t.quotient, 4);
    is(t.leftPart, 9); is(t.rightPart, 5); is(t.heightSquared, 144); is(t.height!, 12); is(t.area!, 84);
    expect(t.footIs).toBe('inside');
    expect(judge(14, 15, 13, 9)).toBe('meet');
  });
  it('entry 166: base 9 and sides 10 and 17 give 21, then 6 the other way, 15, 8 and 36', () => {
    const t = triangleHeight(9, 10, 17)!;
    is(t.quotient, 21); is(t.leftPart, -6); is(t.rightPart, 15); is(t.height!, 8); is(t.area!, 36);
    expect(t.footIs).toBe('outside');
    expect(judge(9, 10, 17, -6)).toBe('meet');
    const at = leanOn(9, 10, 17, -6);
    is(at.left, 64); is(at.right, 64);
  });
  it('note 2 to Brahmagupta’s rule 22: base 10 and two sides of 13 give 5, 5 and 12', () => {
    const t = triangleHeight(10, 13, 13)!;
    is(t.quotient, 0); is(t.leftPart, 5); is(t.rightPart, 5); is(t.height!, 12);
  });
  it('entry 162: 3, 6 and 9 make no triangle, whichever is the base', () => {
    for (const [a, b, c] of [[3, 6, 9], [9, 3, 6], [6, 9, 3]] as const) expect(triangleHeight(a, b, c)).toBeNull();
  });
});

describe('the height of a triangle: independent checks', () => {
  it('two right triangles set back to back, or one inside the other, come back', () => {
    // Both have the same height, so the answer is known before the rule is used.
    const seen = new Set<string>();
    for (let i = 0; i < 1500; i++) {
      const p = () => { const n = rand(1, 9), m = n + rand(1, 9); return [2 * m * n, m * m - n * n, m * m + n * n] as const; };
      const [h1, a1, c1] = p(), [h2, a2, c2] = p(), d = rand(1, 12);
      const height = frac(h1 * h2, d), x = frac(a1 * h2 * (rand(0, 1) ? 1 : -1), d), y = frac(a2 * h1, d), base = add(x, y);
      if (sign(base) <= 0) continue;
      const t = triangleHeight(base, frac(c1 * h2, d), frac(c2 * h1, d))!;
      is(t.leftPart, x); is(t.rightPart, y); is(t.height!, height); is(t.area!, div(mul(base, height), 2));
      const u = triangleHeight(base, frac(c2 * h1, d), frac(c1 * h2, d))!;
      is(u.leftPart, y); is(u.rightPart, x);
      seen.add(t.footIs);
    }
    expect([...seen].sort()).toEqual(['inside', 'outside']);
  });
  it('the area agrees with the rule of the half sum (entry 167), for any three sides', () => {
    let made = 0, none = 0, rough = 0;
    for (let i = 0; i < 3000; i++) {
      const q = rand(1, 6), [a, b, c] = [frac(rand(1, 60), q), frac(rand(1, 60), q), frac(rand(1, 60), q)] as const;
      const s = div(add(add(a, b), c), 2), t = triangleHeight(a, b, c);
      const under = [a, b, c].reduce((p, x) => mul(p, sub(s, x)), s);
      expect(t !== null).toBe(sign(under) > 0);
      if (!t) { none++; continue; }
      made++;
      is(t.areaSquared, under);
      is(add(t.leftPart, t.rightPart), a);
      is(sub(mul(c, c), mul(t.rightPart, t.rightPart)), t.heightSquared);
      expect(judge(a, b, c, t.leftPart)).toBe('meet');
      expect(t.area === null).toBe(t.height === null);
      if (!t.height) rough++;
    }
    expect(Math.min(made, none, rough)).toBeGreaterThan(500);
  });
  it('left of the meeting place the left side touches higher, and right of it the right side does', () => {
    const seen = Array.from({ length: 21 }, (_, i) => judge(14, 15, 13, i - 3));
    expect(seen).toEqual([...Array(4).fill('right short'), ...Array(8).fill('left higher'), 'meet', ...Array(6).fill('right higher'), ...Array(2).fill('left short')]);
    expect(judge(14, 8, 7, 100)).toBe('both short');
  });
});

describe('the height of a triangle: ends of the range', () => {
  it('a corner that is square puts the foot at the end of the base', () => {
    const t = triangleHeight(3, 4, 5)!;
    is(t.leftPart, 0); is(t.rightPart, 3); is(t.height!, 4); is(t.area!, 6);
    expect(t.footIs).toBe('corner');
  });
  it('says when the height is not a fraction, and still gives its square', () => {
    const t = triangleHeight(6, 5, 7)!;
    is(t.leftPart, 1); is(t.rightPart, 5); is(t.heightSquared, 24); is(t.areaSquared, 216);
    expect([t.height, t.area]).toEqual([null, null]);
  });
  it('gives nothing for flat, open or missing sides', () => {
    for (const [a, b, c] of [[9, 4, 5], [10, 4, 5], [1, 4, 5], [0, 4, 4], [5, -4, 4], [5, 4, 0]] as const) {
      expect(isTriangle(a, b, c)).toBe(false);
      expect(triangleHeight(a, b, c)).toBeNull();
    }
  });
});
