import { describe, expect, it } from 'vitest';
import { crossing, groundParts } from './crossing-strings.ts';
import { type Frac, type Num, add, div, equal, frac, mul, sign, sub } from './fraction.ts';
import type { Rods } from './four-rods.ts';
import { type Upright, below, gapAt, heightOn, leg, missAt, needle, pole, timesAsLarge, uprights } from './needle.ts';

const is = (x: Num, n: number, d = 1) => expect(equal(x, frac(n, d)), `${add(x, 0).n}/${add(x, 0).d}`).toBe(true);
const rods: Rods = { base: 300, right: 260, top: 125, left: 195 };
const { left, right } = uprights(rods, 280 * 280, 315 * 315)!;

describe('the printed numbers', () => {
  it('entries 193 to 196: the uprights, links and complements', () => {
    is(left.height, 189); is(left.link, 48); is(left.complement, 252);
    is(right.height, 224); is(right.link, 132); is(right.complement, 168);
  });
  it('entries 195 and 196: the lower parts', () => {
    const a = below(left, right, 280), b = below(right, left, 315);
    is(a.upright, 64); is(a.diagonal, 80); is(b.upright, 99); is(b.diagonal, 165);
  });
  it('entry 197: the poles and the crossing of the diagonals', () => {
    const p = pole(left, 300), q = pole(right, 300), parts = groundParts(p, q, 300);
    is(p, 225); is(q, 400); is(crossing(p, q).height, 144); is(parts.left, 108); is(parts.right, 192);
  });
  it('entries 198 to 200: the needle, with 1536/17 and not the 1336/17 of 1817', () => {
    const n = needle(300, left, right)!;
    is(n.mean, 891, 8); is(n.divisor, 1275, 8); is(n.left, 1536, 17); is(n.right, 3564, 17); is(n.height, 6048, 17);
    is(leg(195, left, n), 6240, 17); is(leg(260, right, n), 7020, 17);
    is(add(n.left, n.right), 300);
    // Ours: the great needle is 1 15/17 times the small one.
    is(timesAsLarge(300, n), 32, 17); is(mul(189, timesAsLarge(300, n)), 6048, 17); is(missAt(300, n), 1125, 8); is(heightOn(n.divisor, left, n), 189);
  });
  it('the figure of 187, and of Brahmagupta’s commentator (1817, page 304), is a fifth of the size', () => {
    const s = uprights({ base: 60, right: 52, top: 25, left: 39 }, 56 * 56, 63 * 63)!, n = needle(60, s.left, s.right)!;
    is(s.left.height, 189, 5); is(s.right.height, 224, 5);
    is(n.height, 71 * 85 + 13, 85); is(n.left, 18 * 85 + 6, 85); is(n.right, 41 * 85 + 79, 85); is(leg(52, s.right, n), 82 * 17 + 10, 17); is(leg(39, s.left, n), 73 * 17 + 7, 17);
  });
});

type P = readonly [Frac, Frac];
/** Where the lines ab and cd meet, by determinants. Null when they are parallel. */
function meet([ax, ay]: P, [bx, by]: P, [cx, cy]: P, [dx, dy]: P): P | null {
  const ux = sub(bx, ax), uy = sub(by, ay), vx = sub(dx, cx), vy = sub(dy, cy), det = sub(mul(ux, vy), mul(uy, vx));
  if (sign(det) === 0) return null;
  const t = div(sub(mul(sub(cx, ax), vy), mul(sub(cy, ay), vx)), det);
  return [add(ax, mul(t, ux)), add(ay, mul(t, uy))];
}
let seed = 193;
const pick = (low: number, high: number) => { seed = (seed * 48271) % 2147483647; return low + (seed % (high - low + 1)); };
const some = (low: number, high: number) => frac(pick(low, high), pick(1, 6));
const upright = (base: Num, link: Frac, height: Frac): Upright => ({ link, height, complement: sub(base, link) });
const same = (p: P, x: Num, y: Num) => { expect(equal(p[0], x)).toBe(true); expect(equal(p[1], y)).toBe(true); };

describe('against the meeting of straight lines', () => {
  it('2000 random figures: every crossing, and the needle', () => {
    let needles = 0;
    for (let i = 0; i < 2000; i++) {
      const base = some(20, 300), a = some(-40, 80), b = some(-40, 80);
      const l = upright(base, a, some(5, 200)), r = upright(base, b, some(5, 200));
      if (sign(l.complement) <= 0 || sign(r.complement) <= 0 || sign(sub(r.complement, l.link)) <= 0) continue;
      const A: P = [frac(0), frac(0)], B: P = [add(base, 0), frac(0)], D: P = [l.link, l.height], C: P = [r.complement, r.height];
      const footD: P = [D[0], frac(0)], footC: P = [C[0], frac(0)];
      same(meet(A, C, footD, D)!, l.link, below(l, r, 1).upright);
      same(meet(B, D, footC, C)!, r.complement, below(r, l, 1).upright);
      const p = pole(l, base), q = pole(r, base);
      same(meet(A, C, B, D)!, groundParts(p, q, base).left, crossing(p, q).height);
      const tip = meet(A, D, B, C), n = needle(base, l, r);
      if (!tip || sign(tip[1]) < 0) { expect(n).toBeNull(); continue; }
      needles++;
      same(tip, n!.left, n!.height);
      expect(equal(n!.left, mul(n!.height, div(l.link, l.height)))).toBe(true);
      // The rule may start from either side.
      const back = needle(base, r, l)!;
      expect(equal(back.height, n!.height) && equal(back.left, n!.right)).toBe(true);
      // The gap at some height is what is left between the two lines there.
      const h = some(1, 400), across = sub(sub(base, mul(h, div(r.link, r.height))), mul(h, div(l.link, l.height)));
      expect(equal(gapAt(base, n!, h), across)).toBe(true);
      const s = some(5, 300);
      expect(equal(heightOn(s, l, n!), needle(s, l, r)!.height)).toBe(true);
      expect(equal(mul(l.height, timesAsLarge(s, n!)), heightOn(s, l, n!))).toBe(true);
      // The sliding flank, where a level line through the top of the other one meets it.
      const E: P = [add(s, 0), frac(0)], level = meet(E, [sub(s, r.link), r.height], D, [add(D[0], 1), D[1]])!;
      expect(equal(missAt(s, n!), sub(level[0], D[0]))).toBe(true);
    }
    expect(needles).toBeGreaterThan(1000);
  });
});

describe('no needle', () => {
  it('parallel flanks, or flanks that spread', () => {
    expect(needle(300, upright(300, frac(48), frac(189)), upright(300, frac(-48), frac(189)))).toBeNull();
    expect(needle(10, upright(10, frac(0), frac(7)), upright(10, frac(0), frac(3)))).toBeNull();
    expect(needle(10, upright(10, frac(-1), frac(7)), upright(10, frac(0), frac(3)))).toBeNull();
    // A square and an oblong, with the diagonals they must have.
    for (const [b, h] of [[5, 5], [4, 3]] as const) {
      const u = uprights({ base: b, right: h, top: b, left: h }, b * b + h * h, b * b + h * h)!;
      expect(needle(b, u.left, u.right)).toBeNull();
    }
    expect(needle(0, left, right)).toBeNull();
    expect(needle(-10, left, right)).toBeNull();
    expect(needle(300, upright(300, frac(10), frac(0)), right)).toBeNull();
    expect(needle(300, left, upright(300, frac(10), frac(-5)))).toBeNull();
    const valid = needle(300, left, right)!;
    expect(() => leg(0, left, valid)).toThrow(RangeError);
    expect(() => leg(195, upright(300, frac(48), frac(0)), valid)).toThrow(RangeError);
  });
  it('diagonals that don’t belong to the sides', () => {
    expect(uprights(rods, 281 * 281, 315 * 315)).toBeNull();
    expect(uprights(rods, 280 * 280, 600 * 600)).toBeNull();
    expect(uprights({ ...rods, top: 1000 }, 280 * 280, 315 * 315)).toBeNull();
  });
});
