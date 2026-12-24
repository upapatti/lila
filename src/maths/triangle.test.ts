import { describe, expect, it } from 'vitest';
import { type Num, add, equal, frac, mul, sign, sub, toNumber } from './fraction.ts';
import { type Point, diagonal, judge, leg, nearRoot, perpendicular, portions } from './triangle.ts';

const is = (x: Num | null, y: Num) => { expect(x).not.toBeNull(); expect(equal(x!, y)).toBe(true); };
let seed = 1150;
const rand = (lo: number, hi: number) => { seed = (seed * 48271) % 2147483647; return lo + (seed % (hi - lo + 1)); };

describe('right triangle: printed answers', () => {
  it('entry 136: 3 and 4 give 5, both ways', () => {
    const d = diagonal(3, 4);
    is(d.sumOfSquares, 25); is(d.twiceProduct, 24); is(d.differenceSquared, 1); is(d.sum, 25); is(d.exact, 5);
  });
  it('entry 136: each leg from the diagonal', () => {
    const u = leg(5, 3);
    is(u.sum, 8); is(u.difference, 2); is(u.product, 16); is(u.exact, 4);
    const s = leg(5, 4);
    is(s.product, 9); is(s.exact, 3);
  });
  it('entries 137-138: 3 1/4 twice (1817 misprints 13520000 as 23520000)', () => {
    const q = frac(13, 4), d = diagonal(q, q);
    is(d.sumOfSquares, frac(338, 16)); is(d.sum, frac(169, 8));
    expect(d.exact).toBeNull();
    expect([d.near.product, d.near.enlarged, d.near.root, d.near.divisor]).toEqual([1352n, 13520000n, 3677n, 800n]);
    is(d.near.value, add(4, frac(477, 800)));
  });
  it('Vija-ganita 146: 15 and 20', () => {
    const d = diagonal(15, 20);
    is(d.twiceProduct, 600); is(d.differenceSquared, 25); is(d.sum, 625); is(d.exact, 25);
    const p = perpendicular(15, 20)!;
    is(p.bySide, 9); is(p.byUpright, 16); is(p.height, 12);
  });
});

describe('right triangle: independent checks', () => {
  it('finds every whole-number triangle up to 60, and no others', () => {
    for (let a = 1; a <= 60; a++) for (let b = 1; b <= 60; b++) {
      let c = 0;
      while (c * c < a * a + b * b) c++;
      const d = diagonal(a, b);
      if (c * c === a * a + b * b) { is(d.exact, c); is(leg(c, a).exact, b); } else expect(d.exact).toBeNull();
      is(d.sum, d.sumOfSquares);
    }
  });
  it('fractions built from m m - n n, 2 m n, m m + n n', () => {
    for (let i = 0; i < 500; i++) {
      const n = rand(1, 20), m = n + rand(1, 20), k = rand(1, 30);
      is(diagonal(frac(m * m - n * n, k), frac(2 * m * n, k)).exact, frac(m * m + n * n, k));
    }
  });
  it('near roots stay within the stated error', () => {
    for (let i = 0; i < 1000; i++) {
      const x = frac(rand(1, 5000), rand(1, 50)), r = nearRoot(x);
      const low = sub(r.value, r.within), high = add(r.value, r.within);
      expect(sign(sub(x, mul(high, high)))).toBeLessThanOrEqual(0);
      if (sign(low) > 0) expect(sign(sub(x, mul(low, low)))).toBeGreaterThanOrEqual(0);
      expect(toNumber(r.value)).toBeCloseTo(Math.sqrt(toNumber(x)), 1);
    }
  });
  it('the segments make up the hypotenuse, and the height fits both small triangles', () => {
    for (const [a, b] of [[3, 4], [5, 12], [8, 15], [20, 21]] as const) {
      const p = perpendicular(a, b)!;
      is(add(p.bySide, p.byUpright), p.hypotenuse);
      is(add(mul(p.bySide, p.bySide), mul(p.height, p.height)), a * a);
      is(add(mul(p.byUpright, p.byUpright), mul(p.height, p.height)), b * b);
    }
  });
  it('judges a guess', () => {
    expect([49, 50, 51].map((t) => judge(t, 3, 4))).toEqual(['short', 'exact', 'long']);
    expect([13, 14, 15].map((t) => judge(t, 1, 1))).toEqual(['short', 'nearest', 'long']);
    for (let a = 1; a <= 20; a++) for (let b = 1; b <= 20; b++) {
      let hits = 0;
      for (let t = 1; t <= 300; t++) if (['exact', 'nearest'].includes(judge(t, a, b))) hits++;
      expect(hits).toBe(1);
    }
  });
  it('refuses impossible triangles', () => {
    expect(() => diagonal(0, 4)).toThrow(RangeError);
    expect(() => leg(3, 5)).toThrow(RangeError);
    for (const bad of [0, -100, 1.5, NaN]) expect(() => nearRoot(2, bad)).toThrow(RangeError);
    expect(() => nearRoot(-1)).toThrow(RangeError);
    expect(() => judge(-50, 3, 4)).toThrow(RangeError);
    expect(() => judge(50, -3, 4)).toThrow(RangeError);
    expect(() => judge(50, 3, 0)).toThrow(RangeError);
    expect(() => judge(NaN, 3, 4)).toThrow(RangeError);
    expect(judge(500000000, 30000000, 40000000)).toBe('exact');
    expect(() => portions(0, 4)).toThrow(RangeError);
    expect(() => portions(-3, 4)).toThrow(RangeError);
  });
});

describe('the portions', () => {
  const inside = ([x, y]: Point, poly: readonly Point[]) => {
    // Works for either turning direction, as every portion is convex.
    const turns = poly.map(([x1, y1], i) => { const [x2, y2] = poly[(i + 1) % poly.length]!; return Math.sign((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)); });
    return turns.every((t) => t > 0) || turns.every((t) => t < 0);
  };
  const square = ([x, y]: Point, n: number): Point[] => [[x, y], [x + n, y], [x + n, y + n], [x, y + n]];

  it('cover the square on the hypotenuse, then the two squares, once each with no gaps', () => {
    for (const [a, b] of [[3, 4], [4, 3], [1, 6], [5, 5], [15, 20], [2, 7]] as const) {
      const p = portions(a, b), { short: s, long: l } = p;
      const before = [...p.triangles.map((t) => t.points), ...(p.inner.side ? [p.inner.points] : [])];
      const after = [...p.triangles.map((t) => t.points.map(([x, y]): Point => [x + t.move[0], y + t.move[1]])), ...(p.inner.side ? [p.inner.points] : [])];
      const tilted: Point[] = [[0, 0], [l, s], [l - s, l + s], [-s, l]];
      const pair = [square(p.shortSquare, s), square(p.longSquare, l)];
      for (let i = 0; i < 4000; i++) {
        // Odd offsets keep the test points off the edges.
        const at: Point = [-s - 1 + ((s + l + 2) * (rand(0, 99990) + 0.137)) / 1e5, -1 + ((s + l + 2) * (rand(0, 99990) + 0.291)) / 1e5];
        expect(before.filter((q) => inside(at, q)).length).toBe(inside(at, tilted) ? 1 : 0);
        expect(after.filter((q) => inside(at, q)).length).toBe(pair.filter((q) => inside(at, q)).length);
      }
    }
  });
});
