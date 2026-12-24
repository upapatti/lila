import { describe, expect, it } from 'vitest';
import { type Num, add, div, equal, frac, mul, sign, sub, toNumber } from './fraction.ts';
import { type Rods, corners, largest, oldRule, rootsNear, sidesOf } from './four-rods.ts';
import { areaNear, cut, diagonalFromHeight, levelTop, limits, mirrored, otherNear } from './two-diagonals.ts';

const is = (x: Num | null | undefined, y: Num) => { expect(x).toBeTruthy(); expect(equal(x!, y), `${toNumber(x!)} is not ${toNumber(y)}`).toBe(true); };
let seed = 178;
const rand = (lo: number, hi: number) => { seed = (seed * 48271) % 2147483647; return lo + (seed % (hi - lo + 1)); };
type P = readonly [number, number];
const apart = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const areaOf = (p: readonly P[]) => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]!; return s + x * v - u * y; }, 0) / 2;

/** Entry 178: summit 51, base 75, left side 68, the other twice twenty. */
const book: Rods = { base: 75, right: 40, top: 51, left: 68 };
/** Entry 187: 52 and 39, summit 25, base 60. The figures put 39 on the left. */
const old: Rods = { base: 60, right: 52, top: 25, left: 39 };

describe('two diagonals: printed answers', () => {
  const c = cut(book, 77 * 77)!;
  it('entry 179: the parts 144/5 and 231/5, and the height 308/5, not the 308/3 of the 1817 text', () => {
    is(c.standing.left, frac(144, 5)); is(c.standing.right, frac(231, 5)); is(c.standing.height.exact, frac(308, 5));
    expect(equal(add(mul(frac(308, 3), frac(308, 3)), mul(frac(144, 5), frac(144, 5))), 68 * 68)).toBe(false);
  });
  it('entry 180: back from the height 308/5 to 144/5 and 77', () => {
    const b = diagonalFromHeight(75, 68, frac(308, 5))!;
    is(b.segment.exact, frac(144, 5)); is(b.diagonalSquared, 77 * 77);
  });
  it('entries 181 and 182: heights 24 and 60, parts 45 and 32, 13 between, 84 together, and 85', () => {
    is(c.upper.exact, 24); is(c.lower.exact, 60);
    is(c.feet!.lower, 45); is(sub(77, c.feet!.lower), 32); is(c.feet!.upper, 32); is(sub(77, c.feet!.upper), 45);
    is(c.gap.exact, 13); is(c.gap.squared, 169); is(c.span, 84); is(mul(c.span!, c.span!), 7056);
    is(c.other.squared, 7225); is(c.other.exact, 85); is(otherNear(c), 85);
  });
  it('entry 184: 924 and 2310 make 3234', () => {
    is(c.areas.upper.exact, 924); is(c.areas.lower.exact, 2310); is(c.areas.whole, 3234); is(areaNear(c), 3234);
  });
  it('entry 183: at most 91, and the book’s lower limit is about 15.1 where the true one is about 17.5', () => {
    const l = limits(book)!;
    is(l.longest, 91); is(l.otherLongest, 115); is(l.shortestSquared, frac(7007, 23));
    is(rootsNear([l.bookShortestSquared]), frac(151, 10)); is(rootsNear([l.shortestSquared]), frac(175, 10));
    // The other diagonal, both ways round: at most 115, at least about 55.0 by the book and 56.1 by us.
    const m = limits(mirrored(book))!;
    is(m.longest, 115); is(m.shortestSquared, 3145); is(rootsNear([m.bookShortestSquared]), 55); is(rootsNear([m.shortestSquared]), frac(561, 10));
  });
  it('ours: with 77 the old rule is exact, with every other whole diagonal it is too large, and two corner pairs are square', () => {
    is(oldRule(sidesOf(book))!.area, 3234);
    is(largest(book)!.diagonalSquared, 77 * 77);
    for (let d = 18; d <= 90; d++) if (d !== 77) expect(sign(sub(3234, areaNear(cut(book, d * d)!, 6))), String(d)).toBe(1);
    expect([75 ** 2 + 40 ** 2, 68 ** 2 + 51 ** 2]).toEqual([85 ** 2, 85 ** 2]);
  });
  it('entries 187 to 189: 63 gives 56, and 32 gives the roots of 621 and 2700, about 76 22/25', () => {
    const a = cut(old, 63 * 63)!;
    is(a.other.exact, 56); is(a.gap.squared, 0); is(cut(mirrored(old), 56 * 56)!.other.exact, 63);
    const b = cut(mirrored(old), 32 * 32)!;
    expect([b.lower.squared, b.upper.squared].map(toNumber).sort()).toEqual([2700, 621].sort());
    is(b.gap.squared, 0); expect(b.other.exact).toBeNull(); expect(b.dented).toBe(false);
    is(otherNear(b, 2), frac(7688, 100)); is(add(76, frac(22, 25)), frac(7688, 100));
  });
  it('entries 185 to 189: with a level top, 3/5 and 172/5, the squares 38016/25, 5049 and 2176', () => {
    const l = levelTop(old)!;
    is(l.triangle.leftPart, frac(3, 5)); is(l.triangle.rightPart, frac(172, 5)); is(l.heightSquared, frac(38016, 25));
    is(l.firstSquared, 5049); is(l.otherSquared, 2176);
    is(cut(old, 5049)!.other.squared, 2176); is(cut(old, 5049)!.standing.height.squared, frac(38016, 25));
    // 71 1/25 and 46 16/25 are the roots cut off, not rounded, to 25ths. 38 622/625 likewise to 625ths.
    for (const [n, d, sq] of [[71 * 25 + 1, 25, frac(5049)], [46 * 25 + 16, 25, frac(2176)], [38 * 625 + 622, 625, frac(38016, 25)]] as const) {
      expect(sign(sub(sq, mul(frac(n, d), frac(n, d))))).toBe(1); expect(sign(sub(sq, mul(frac(n + 1, d), frac(n + 1, d))))).toBe(-1);
    }
    expect([39 + 60, 25 + 52]).toEqual([99, 77]);
  });
  it('ours: the areas of the three figures', () => {
    is(cut(old, 63 * 63)!.areas.whole, 1764);
    expect([areaNear(cut(mirrored(old), 32 * 32)!, 0), areaNear(cut(old, 5049)!, 0)].map(toNumber)).toEqual([1230, 1657]);
  });
});

describe('two diagonals: independent checks', () => {
  it('any figure drawn first, then measured, comes back', () => {
    let made = 0, dents = 0;
    while (made < 1500) {
      // The left end, right end, far right and far left corners, in order round a point, so that the figure never crosses itself.
      const turns = [0, 1, 2, 3].map(() => rand(0, 6283) / 1000).sort((a, b) => a - b);
      const [A, B, C, D] = turns.map((t) => { const q = rand(300, 1000); return [q * Math.cos(t), q * Math.sin(t)] as const; }) as [P, P, P, P];
      if (areaOf([A, B, D]) < 5000 || areaOf([B, C, D]) < 5000) continue;
      const f = (x: number) => frac(Math.round(x * 1e6), 1e6);
      const r: Rods = { base: f(apart(A, B)), right: f(apart(B, C)), top: f(apart(C, D)), left: f(apart(D, A)) }, c = cut(r, f(apart(B, D) ** 2))!;
      const d = apart(B, D), along = (p: P) => ((p[0] - B[0]) * (D[0] - B[0]) + (p[1] - B[1]) * (D[1] - B[1])) / d;
      expect(toNumber(otherNear(c, 3))).toBeCloseTo(apart(A, C), 1);
      expect(toNumber(areaNear(c, 3)) / areaOf([A, B, C, D])).toBeCloseTo(1, 4);
      expect(toNumber(c.footTimesFirst.lower) / d).toBeCloseTo(along(A), 2);
      expect(toNumber(c.footTimesFirst.upper) / d).toBeCloseTo(along(C), 2);
      expect(Math.sqrt(toNumber(c.gap.squared))).toBeCloseTo(Math.abs(along(A) - along(C)), 1);
      expect(toNumber(rootsNear([c.lower.squared], 3))).toBeCloseTo((2 * areaOf([A, B, D])) / d, 1);
      expect(toNumber(rootsNear([c.upper.squared], 3))).toBeCloseTo((2 * areaOf([B, C, D])) / d, 1);
      expect(toNumber(rootsNear([c.standing.height.squared], 3))).toBeCloseTo((2 * areaOf([A, B, D])) / apart(A, B), 1);
      if (c.dented) dents++;
      made++;
    }
    expect(dents).toBeGreaterThan(100);
  });
  it('whole sides: the other diagonal of the figure turned over is the first one, exactly', () => {
    let seen = 0, exact = 0;
    for (let i = 0; i < 24000; i++) {
      const r: Rods = { base: rand(3, 40), right: rand(3, 40), top: rand(3, 40), left: rand(3, 40) }, d = rand(2, 60), c = cut(r, d * d);
      if (!c) continue;
      seen++;
      is(add(c.feet!.lower, sub(d, c.feet!.lower)), d); is(add(c.standing.left, c.standing.right), r.base);
      is(c.gap.squared, mul(sub(c.feet!.lower, c.feet!.upper), sub(c.feet!.lower, c.feet!.upper)));
      // Where two sides lie in one line, the figure turned over is flat on one side.
      if (!c.other.squared || c.dented || equal(c.other.squared, mul(limits(r)!.otherLongest, limits(r)!.otherLongest))) continue;
      exact++;
      const back = cut(mirrored(r), c.other.squared)!;
      is(back.other.squared, d * d);
      if (c.areas.whole && back.areas.whole) is(back.areas.whole, c.areas.whole);
    }
    expect(seen).toBeGreaterThan(1000); expect(exact).toBeGreaterThan(20);
  });
  it('ours: a corner points inwards just below the lower limit, never above it, and the book’s limit is never higher', () => {
    let seen = 0, lower = 0;
    for (let i = 0; i < 1500; i++) {
      const r: Rods = { base: rand(5, 40), right: rand(5, 40), top: rand(5, 40), left: rand(5, 40) }, l = limits(r);
      if (!l) continue;
      seen++;
      expect(sign(sub(l.shortestSquared, l.bookShortestSquared))).toBeGreaterThanOrEqual(0);
      if (sign(sub(l.shortestSquared, l.bookShortestSquared)) > 0) lower++;
      const top2 = mul(l.longest, l.longest), step = (k: number) => add(l.shortestSquared, mul(sub(top2, l.shortestSquared), frac(k, 50)));
      expect(sign(sub(top2, l.shortestSquared))).toBe(1);
      for (let k = 1; k < 50; k += 6) { const c = cut(r, step(k))!; expect(c).not.toBeNull(); expect(c.dented).toBe(false); expect(Number(otherNear(c, 3).n) / Number(otherNear(c, 3).d)).toBeLessThanOrEqual(toNumber(l.otherLongest) + 0.001); }
      expect(cut(r, top2)).toBeNull();
      const under = cut(r, mul(l.shortestSquared, frac(999, 1000)));
      if (under) expect(under.dented).toBe(true);
    }
    expect(seen).toBeGreaterThan(900); expect(lower).toBeGreaterThan(800);
  });
  it('a dented figure still has the right diagonal and area', () => {
    // Below the lower limit of the book’s figure, and even below the limit in 183.
    for (const d of [12, 15, 17]) {
      const c = cut(book, d * d)!, p = corners(book, c.shape);
      expect(c.dented).toBe(true);
      expect(toNumber(otherNear(c, 4))).toBeCloseTo(apart(p.baseLeft, p.topRight), 3);
      expect(toNumber(areaNear(c, 4))).toBeCloseTo(areaOf([p.baseLeft, p.baseRight, p.topRight, p.topLeft]), 3);
    }
  });
  it('a level top: built from its corners, and put back', () => {
    let seen = 0;
    for (let i = 0; i < 2000; i++) {
      const r: Rods = { base: rand(5, 60), right: rand(3, 40), top: rand(2, 40), left: rand(3, 40) }, l = levelTop(r);
      if (!l) continue;
      seen++;
      const x = toNumber(l.triangle.leftPart), h = Math.sqrt(toNumber(l.heightSquared)), D: P = [x, h], C: P = [x + Number(r.top), h];
      expect(apart([0, 0], D)).toBeCloseTo(Number(r.left), 6); expect(apart([Number(r.base), 0], C)).toBeCloseTo(Number(r.right), 6);
      const c = cut(r, l.firstSquared)!;
      is(c.other.squared, l.otherSquared); is(c.standing.height.squared, l.heightSquared);
      // The last line of 186.
      expect(Number(r.base) + Math.min(Number(r.left), Number(r.right))).toBeGreaterThan(Number(r.top) + Math.max(Number(r.left), Number(r.right)));
    }
    expect(seen).toBeGreaterThan(300);
  });
});

describe('two diagonals: no answer', () => {
  it('gives nothing for a diagonal that doesn’t reach, or for sides that make no figure', () => {
    for (const d of [0, 7, 11, 91, 92, 143, 200]) expect(cut(book, d * d), String(d)).toBeNull();
    const bad: Rods = { base: 12, right: 2, top: 3, left: 6 };
    expect(cut(bad, 25)).toBeNull(); expect(limits(bad)).toBeNull();
    expect(levelTop({ base: 10, right: 5, top: 10, left: 5 })).toBeNull();
    expect(levelTop({ base: 10, right: 1, top: 5, left: 2 })).toBeNull();
    expect(levelTop({ base: 10, right: 5, top: 0, left: 6 })).toBeNull();
    expect(levelTop({ base: 5, right: 5, top: -5, left: 6 })).toBeNull();
    expect(diagonalFromHeight(75, 68, 69)).toBeNull(); expect(diagonalFromHeight(75, 68, 0)).toBeNull();
    expect(diagonalFromHeight(0, 5, 3)).toBeNull(); expect(diagonalFromHeight(-10, 5, 3)).toBeNull(); expect(diagonalFromHeight(10, -5, 3)).toBeNull();
    expect(diagonalFromHeight(10, 5, 2)!.diagonalSquared).toBeNull();
  });
  it('says so when a number is not a fraction', () => {
    const c = cut(book, 60 * 60)!;
    expect([c.lower.exact, c.upper.exact, c.span, c.other.exact, c.areas.whole]).toEqual([null, null, null, null, null]);
    expect(cut(book, 6000)!.feet).toBeNull();
    is(div(cut(book, 6000)!.footTimesFirst.lower, 1), frac(6000 + 5625 - 4624, 2));
  });
});
