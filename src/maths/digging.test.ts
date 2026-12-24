import { describe, expect, it } from 'vitest';
import { measures } from './circle-and-ball.ts';
import { averageBox, areaOf, frustum, mean, pieces, pointed, straight } from './digging.ts';
import { type Frac, add, div, equal, frac, mul, sign, sub, toNumber } from './fraction.ts';

const at = (length: Frac | number, breadth: Frac | number) => ({ length, breadth });
let seed = 217;
const random = (from: number, to: number) => { seed = (seed * 48271) % 2147483647; return from + (seed % (to - from + 1)); };
const some = (from: number) => frac(random(from, 60), random(1, 6));

describe('the printed numbers', () => {
  it('219 and 220: average measures 11, 6 and 3, and 198 cubits', () => {
    const [l, b, d] = [[10, 11, 12], [6, 5, 7], [2, 4, 3]].map(mean) as [Frac, Frac, Frac];
    expect([l, b, d]).toEqual([frac(11), frac(6), frac(3)]);
    expect(straight(mul(l, b), d)).toEqual(frac(198));
  });
  it('222: sums 18 and 15, areas 120, 30 and 270, total 420, mean 70, content 490', () => {
    const r = frustum(at(12, 10), at(6, 5), 7);
    expect(r).toEqual({ sums: at(frac(18), frac(15)), areas: { mouth: frac(120), bottom: frac(30), sums: frac(270) }, total: frac(420), meanArea: frac(70), content: frac(490) });
  });
  it('223, square: 144, 1296 and 432', () => {
    expect(straight(144, 9)).toEqual(frac(1296));
    expect(frustum(at(12, 12), at(12, 12), 9).content).toEqual(frac(1296));
    expect(pointed(144, 9)).toEqual(frac(432));
  });
  it('223, round: 3927/10 and 1309/10, or roughly 2750/7 and 2750/21', () => {
    const close = measures(10, 'close').area, rough = measures(10, 'rough').area;
    expect([straight(close, 5), pointed(close, 5)]).toEqual([frac(3927, 10), frac(1309, 10)]);
    expect([straight(rough, 5), pointed(rough, 5)]).toEqual([frac(2750, 7), frac(2750, 21)]);
  });
});

describe('the well of 222, our own numbers', () => {
  const box = averageBox(at(12, 10), at(6, 5), 7), p = pieces(at(12, 10), at(6, 5), 7);
  it('averages to 9 by 7 1/2 and 472 1/2', () => expect(box).toEqual({ length: frac(9), breadth: frac(15, 2), area: frac(135, 2), content: frac(945, 2) }));
  it('comes apart into 210, 2 × 52 1/2, 2 × 52 1/2 and 4 × 17 1/2', () => {
    expect([p.middle, p.longWedge, p.shortWedge, p.corner].map((k) => [k.count, k.each])).toEqual([[1, frac(210)], [2, frac(105, 2)], [2, frac(105, 2)], [4, frac(35, 2)]]);
    expect(p.post.content).toEqual(frac(105, 8));
  });
  it('gives the same average in any number of evenly spaced places', () => {
    for (let n = 2; n < 12; n++) {
      const down = (from: number, to: number) => mean(Array.from({ length: n }, (_, i) => add(from, mul(to - from, frac(i, n - 1)))));
      expect([down(12, 6), down(10, 5)]).toEqual([frac(9), frac(15, 2)]);
    }
  });
});

describe('random pits', () => {
  const pits = Array.from({ length: 1500 }, () => ({ mouth: at(some(1), some(1)), bottom: at(some(0), some(0)), depth: some(1) }));
  /** The exact sum of all level areas from the mouth down, each side changing evenly: the integral of (L + pt)(B + qt), times the depth. */
  const summed = ({ mouth: m, bottom: b, depth }: typeof pits[0]) => {
    const p = sub(b.length, m.length), q = sub(b.breadth, m.breadth);
    return mul(depth, add(areaOf(m), add(div(add(mul(m.length, q), mul(m.breadth, p)), 2), div(mul(p, q), 3))));
  };
  it('agree with the sum of all level areas, and with Brahmagupta 45 and 46', () => {
    for (const pit of pits) {
      const r = frustum(pit.mouth, pit.bottom, pit.depth).content, practical = averageBox(pit.mouth, pit.bottom, pit.depth).content;
      const gross = mul(div(add(areaOf(pit.mouth), areaOf(pit.bottom)), 2), pit.depth);
      expect(equal(r, summed(pit))).toBe(true);
      expect(equal(r, add(practical, div(sub(gross, practical), 3)))).toBe(true);
    }
  });
  it('agree with thin slabs added up', () => {
    for (const { mouth, bottom, depth } of pits.slice(0, 200)) {
      const [L, B, l, b, d] = [mouth.length, mouth.breadth, bottom.length, bottom.breadth, depth].map((x) => toNumber(x)) as [number, number, number, number, number];
      let sum = 0;
      for (let i = 0; i < 2000; i++) { const t = (i + 0.5) / 2000; sum += ((L + (l - L) * t) * (B + (b - B) * t) * d) / 2000; }
      const r = toNumber(frustum(mouth, bottom, depth).content);
      expect(Math.abs(sum - r) / r).toBeLessThan(1e-6);
    }
  });
  it('come apart with nothing lost, and the average box is short by at most a quarter', () => {
    let checked = 0;
    for (const { mouth, bottom, depth } of pits) {
      if (sign(sub(mouth.length, bottom.length)) < 0 || sign(sub(mouth.breadth, bottom.breadth)) < 0) { expect(() => pieces(mouth, bottom, depth)).toThrow(RangeError); continue; }
      checked++;
      const p = pieces(mouth, bottom, depth), whole = frustum(mouth, bottom, depth).content, box = averageBox(mouth, bottom, depth).content;
      const total = [p.middle, p.longWedge, p.shortWedge, p.corner].reduce<Frac>((s, k) => add(s, mul(k.each, k.count)), frac(0));
      expect(equal(total, whole)).toBe(true);
      const short = sub(whole, box);
      expect(equal(short, mul(4, sub(p.corner.each, p.post.content)))).toBe(true);
      expect(sign(short)).toBeGreaterThanOrEqual(0);
      expect(sign(sub(div(whole, 4), short))).toBeGreaterThanOrEqual(0);
    }
    expect(checked).toBeGreaterThan(200);
  });
  it('have too large a box when the mouth is longer but narrower than the bottom', () => {
    expect(sub(averageBox(at(12, 5), at(6, 10), 7).content, frustum(at(12, 5), at(6, 10), 7).content)).toEqual(frac(35, 2));
    for (const { mouth: m, bottom: b, depth } of pits) {
      const across = mul(sub(m.length, b.length), sub(m.breadth, b.breadth)), short = sub(frustum(m, b, depth).content, averageBox(m, b, depth).content);
      expect(equal(short, div(mul(across, depth), 12))).toBe(true);
    }
  });
  it('hold a third when the bottom is a point', () => {
    for (const { mouth, depth } of pits) expect(equal(frustum(mouth, at(0, 0), depth).content, pointed(areaOf(mouth), depth))).toBe(true);
  });
});

it('refuses what is no pit', () => {
  for (const [m, b, d] of [[at(0, 5), at(0, 0), 3], [at(5, -1), at(1, 1), 3], [at(5, 5), at(-1, 1), 3], [at(5, 5), at(1, 1), 0]] as const) {
    expect(() => frustum(m, b, d)).toThrow(RangeError);
    expect(() => averageBox(m, b, d)).toThrow(RangeError);
  }
  expect(() => mean([])).toThrow(RangeError);
  expect(() => pointed(0, 3)).toThrow(RangeError);
  expect(() => straight(3, -1)).toThrow(RangeError);
});
