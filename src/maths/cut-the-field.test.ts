import { describe, expect, it } from 'vitest';
import { equalSided, levelArea, sideSquared, threeParts } from './cut-the-field.ts';
import { fromDiagonal, oldRule, rootsNear } from './four-rods.ts';
import { type Num, add, div, equal, frac, mul, sub, toNumber } from './fraction.ts';

const same = (a: Num | null | undefined, b: Num) => { expect(a).toBeTruthy(); expect(equal(a!, b), `${toNumber(a!)} and ${toNumber(b)}`).toBe(true); };
let seed = 1739;
const pick = (low: number, high: number) => { seed = (seed * 48271) % 2147483647; return low + (seed % (high - low + 1)); };

describe('four equal sides (173, 174)', () => {
  it('entry 176: 30 gives 40 and 600, and 14 gives 48 and 336', () => {
    const a = equalSided(25, 30)!, b = equalSided(25, 14)!;
    same(a.fourSquares, 2500); same(a.given, 900); same(a.left, 1600); same(a.other, 40); same(a.area, 600);
    same(b.left, 2304); same(b.other, 48); same(b.area, 336);
  });
  it('entry 176: with equal diagonals each is the root of 1250, and the area 625', () => {
    const s = 2 * 25 * 25;
    same(sub(4 * 625, s), s);
    same(sideSquared(30, 40), 625);
    // Half the product of two diagonals of root 1250 is half of 1250.
    same(div(s, 2), 625);
  });
  it('entry 176: an oblong 6 by 8 has 48, but half the product of its diagonals of 10 is 50', () => {
    same(add(6 * 6, 8 * 8), 10 * 10); same(mul(6, 8), 48); same(div(mul(10, 10), 2), 50);
  });
  it('agrees with two triangles on the diagonal, for 1500 random figures', () => {
    let whole = 0;
    for (let i = 0; i < 1500; i++) {
      // Every third one is made from a right triangle, so that it comes out exactly.
      const m = pick(2, 9), n = pick(1, m - 1), k = frac(pick(1, 5), pick(1, 4));
      const side = i % 3 ? frac(pick(2, 80), pick(1, 6)) : mul(k, m * m + n * n);
      const d = i % 3 ? mul(side, frac(pick(1, 39), 20)) : mul(k, 4 * m * n);
      const a = equalSided(side, d)!, b = fromDiagonal({ base: side, right: side, top: side, left: side }, mul(d, d))!;
      same(b.other.squared, a.left); same(b.areaSquared, a.areaSquared);
      if (a.other) { whole++; same(b.area, a.area!); same(sideSquared(d, a.other), mul(side, side)); same(equalSided(side, a.other)!.other, d); } else expect(b.area).toBeNull();
    }
    expect(whole).toBeGreaterThan(400);
  });
  it('has no answer when the diagonal is as long as two sides, or nothing', () => {
    for (const [s, d] of [[25, 50], [25, 51], [25, 0], [0, 3], [-5, 3], [5, -3]] as const) expect(equalSided(s, d)).toBeNull();
  });
  it('says so when the root is not a fraction', () => {
    const a = equalSided(25, 20)!;
    expect(a.other).toBeNull(); expect(a.area).toBeNull();
    same(a.left, 2100); same(rootsNear([a.left]), frac(458, 10)); same(rootsNear([a.areaSquared]), frac(4583, 10));
  });
});

describe('a level top and base (175, 177)', () => {
  const book = { base: 22, top: 11, left: 13, right: 20, height: 12 };
  it('entry 177: three parts of 30, 72 and 96 make 198, as the rule does', () => {
    const p = threeParts(book)!;
    same(p.leftFoot, -5); same(p.rightFoot, 16); same(p.middle, 6);
    [30, 72, 96].forEach((x, i) => same(p.areas[i], x));
    same(p.area, 198); same(levelArea(22, 11, 12).area, 198); same(levelArea(22, 11, 12).width, frac(33, 2));
  });
  it('entry 177: the old rule gives the root of 62920, which is about 250.8. The book writes 250', () => {
    const r = oldRule([22, 20, 11, 13])!;
    same(r.product, 62920); expect(r.area).toBeNull();
    same(rootsNear([r.product]), frac(2508, 10));
    expect(62920 / (198 * 198)).toBeGreaterThan(1.25 ** 2);
  });
  it('agrees with two triangles on a diagonal, for 1500 random figures', () => {
    let done = 0;
    for (let i = 0; done < 1500 && i < 60000; i++) {
      // Both sides have the same height: a right triangle at each end, made larger until the uprights match.
      const [m, n, u, v] = [pick(2, 6), pick(1, 5), pick(2, 6), pick(1, 5)];
      if (m <= n || u <= v) continue;
      const h1 = 2 * m * n, h2 = u * u - v * v, height = h1 * h2;
      const p = (m * m - n * n) * h2 * (pick(0, 1) ? 1 : -1), q = 2 * u * v * h1 * (pick(0, 1) ? 1 : -1);
      const left = (m * m + n * n) * h2, right = (u * u + v * v) * h1, top = pick(1, 400), base = top + p + q;
      const cut = base > 0 ? threeParts({ base, top, left, right, height }) : null;
      if (!cut) continue;
      done++;
      same(cut.area, levelArea(base, top, height).area);
      const s = fromDiagonal({ base, right, top, left }, (base - p) ** 2 + height ** 2)!;
      same(s.area, cut.area); same(add(cut.leftFoot, cut.rightFoot), base - top);
    }
    expect(done).toBe(1500);
  });
  it('has no answer when the sides don’t fit', () => {
    for (const f of [{ ...book, base: 23 }, { ...book, left: 11 }, { ...book, left: 14 }, { ...book, height: 0 }, { ...book, top: -11 }, { base: 12, top: 1, left: 13, right: 20, height: 12 }]) expect(threeParts(f)).toBeNull();
  });
});
