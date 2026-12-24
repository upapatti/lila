import { describe, expect, it } from 'vitest';
import { type Frac, add, div, equal, frac, mul, sign, sub } from './fraction.ts';
import { against, byProportion, crossing, groundParts } from './crossing-strings.ts';

let seed = 160;
const random = (min: number, max: number) => { seed = (seed * 48271) % 2147483647; return min + (seed % (max - min + 1)); };
const some = () => frac(random(1, 400), random(1, 20));

/** Where two lines meet, each given by two points, by determinants. It knows nothing of bamboos. */
type P = readonly [Frac, Frac];
const det = (a: Frac, b: Frac, c: Frac, d: Frac) => sub(mul(a, d), mul(b, c));
function meet([a, b]: [P, P], [c, d]: [P, P]): P {
  const u = [sub(a[0], b[0]), sub(a[1], b[1])] as const, v = [sub(c[0], d[0]), sub(c[1], d[1])] as const;
  const p = det(a[0], a[1], b[0], b[1]), q = det(c[0], c[1], d[0], d[1]), below = det(u[0], u[1], v[0], v[1]);
  return [div(det(p, u[0], q, v[0]), below), div(det(p, u[1], q, v[1]), below)];
}

describe('the printed numbers', () => {
  it('entry 160: bamboos of 15 and 10 give 6', () => expect(crossing(15, 10)).toEqual({ product: frac(150), sum: frac(25), height: frac(6) }));
  it('entry 160: the grounds 5, 10 and 15 split into 3 and 2, 6 and 4, 9 and 6', () => {
    for (const [ground, left, right] of [[5, 3, 2], [10, 6, 4], [15, 9, 6]] as const) {
      expect(groundParts(15, 10, ground)).toEqual({ left: frac(left), right: frac(right) });
      expect(byProportion(15, 10, ground)).toEqual({ fromLeft: frac(6), fromRight: frac(6) });
    }
  });
  it('Vija-ganita 127: a ground of 20 splits into 12 and 8', () => expect(groundParts(15, 10, 20)).toEqual({ left: frac(12), right: frac(8) }));
});

describe('against another method', () => {
  it('agrees with where the two lines meet, for 2000 random cases', () => {
    const zero = frac(0);
    for (let i = 0; i < 2000; i++) {
      const left = some(), right = some(), ground = some();
      const [x, y] = meet([[zero, left], [ground, zero]], [[zero, zero], [ground, right]]);
      const { height } = crossing(left, right), parts = groundParts(left, right, ground), three = byProportion(left, right, ground);
      expect(equal(height, y) && equal(parts.left, x) && equal(add(parts.left, parts.right), ground)).toBe(true);
      expect(equal(three.fromLeft, height) && equal(three.fromRight, height)).toBe(true);
    }
  });
  it('is below the shorter bamboo, and at least half as high', () => {
    for (let i = 0; i < 1000; i++) {
      const left = some(), right = some(), { height } = crossing(left, right);
      const shorter = sign(sub(left, right)) < 0 ? left : right;
      expect(sign(sub(shorter, height))).toBe(1);
      expect(sign(sub(height, div(shorter, 2)))).toBe(equal(left, right) ? 0 : 1);
    }
  });
});

describe('a guess, and lengths that make no figure', () => {
  it('says where the guess lies', () => expect([against(15, 10, 5), against(15, 10, 6), against(15, 10, frac(13, 2))]).toEqual([-1, 0, 1]));
  it('refuses lengths of nothing or less', () => {
    for (const [a, b] of [[0, 10], [15, 0], [-15, 10], [0, 0]] as const) expect(() => crossing(a, b)).toThrow(RangeError);
    for (const g of [0, -5]) { expect(() => groundParts(15, 10, g)).toThrow(RangeError); expect(() => byProportion(15, 10, g)).toThrow(RangeError); }
  });
});
