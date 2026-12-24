import { describe, expect, it } from 'vitest';
import { type Num, add, div, equal, frac, mul, sign, sub, toNumber } from './fraction.ts';
import { against, fromNumber, pair, twoShadows } from './two-shadows.ts';

const show = (x: Num | null) => JSON.stringify(x, (_, v) => (typeof v === 'bigint' ? String(v) : v));
const same = (a: Num | null, b: Num) => expect(a !== null && equal(a, b), `${show(a)} is not ${show(b)}`).toBe(true);

describe('the printed numbers', () => {
  it('entry 239: 192, 3, 4, 2, 26, shadows of 45/2 and 7/2, slanting lines of 51/2 and 25/2', () => {
    const r = twoShadows({ stick: 12, shadows: 19, slants: 13 })!, f = r.found!;
    [r.four, r.between, r.quotient, r.more, f.root, f.sum, f.long, f.short, f.longSlant, f.shortSlant]
      .forEach((x, i) => same(x, [576, 192, 3, 4, 2, 26, frac(45, 2), frac(7, 2), frac(51, 2), frac(25, 2)][i]!));
    // The 1817 translation takes the product from the difference: that is less than nothing (D9).
    same(div(sub(19, f.sum), 2), frac(-7, 2));
  });
  it('note 4 to 238: the differences 11 and 7, whose end we worked out ourselves: sum 21, shadows 16 and 5', () => {
    const r = twoShadows({ stick: 12, shadows: 11, slants: 7 })!, f = r.found!;
    [r.between, r.quotient, r.more, f.root, f.sum, f.long, f.short, f.longSlant, f.shortSlant].forEach((x, i) => same(x, [72, 8, 9, 3, 21, 16, 5, 20, 13][i]!));
    // His two expressions for the greater side, ya 11/14 ru 49/14 and the root of ya v 1/4 ya 22/4 ru 697/4.
    same(add(mul(frac(11, 14), f.sum), frac(49, 14)), f.longSlant);
    same(add(add(mul(frac(1, 4), mul(f.sum, f.sum)), mul(frac(22, 4), f.sum)), frac(697, 4)), mul(f.longSlant, f.longSlant));
  });
});

describe('against an independent method', () => {
  let seed = 238;
  const random = (n: number) => { seed = (seed * 48271) % 2147483647; return (seed % n) + 1; };
  const some = () => frac(random(40), random(9));
  /** A shadow with an exact slanting line: g(m² − 1)/2m and g(m² + 1)/2m, for m above 1. */
  const exact = (g: Num, m: Num) => ({ shadow: mul(g, div(sub(mul(m, m), 1), mul(2, m))), slant: mul(g, div(add(mul(m, m), 1), mul(2, m))) });
  it('finds two hidden shadows again, for any stick', () => {
    let tried = 0;
    while (tried < 3000) {
      const g = some(), m = add(1, some()), k = add(1, some());
      if (equal(m, k)) continue;
      const [a, b] = sign(sub(m, k)) > 0 ? [exact(g, m), exact(g, k)] : [exact(g, k), exact(g, m)];
      const D = sub(a.shadow, b.shadow), H = sub(a.slant, b.slant), f = twoShadows({ stick: g, shadows: D, slants: H })!.found!;
      // The slanting lines always differ by less than the shadows.
      expect(sign(sub(D, H))).toBe(1);
      same(f.long, a.shadow); same(f.short, b.shadow); same(f.longSlant, a.slant); same(f.shortSlant, b.slant);
      same(f.sum, add(a.shadow, b.shadow)); same(f.slantSum, add(a.slant, b.slant));
      // The two equal oblongs, and the squares of twice the long line and twice the long shadow.
      same(mul(D, f.sum), mul(H, f.slantSum));
      expect(against(g, D, b.shadow, H)).toBe(0);
      const p = pair(g, D, b.shadow);
      same(p.gap, H); same(p.long, a.shadow);
      tried++;
    }
  });
  it('agrees with halving an interval, when the root is not a fraction either', () => {
    for (let i = 0; i < 1500; i++) {
      const g = random(30), D = random(60), short = random(400) / 10;
      const gap = (s: number) => Math.hypot(s + D, g) - Math.hypot(s, g), H = gap(short), k = Math.sqrt(1 + (4 * g * g) / (D * D - H * H));
      expect(H).toBeLessThan(D);
      let lo = 0, hi = 1000;
      for (let j = 0; j < 80; j++) { const mid = (lo + hi) / 2; if (gap(mid) < H) lo = mid; else hi = mid; }
      expect((k * H - D) / 2).toBeCloseTo(lo, 4);
    }
  });
  it('the difference of the slanting lines grows all the way out, and is told from any other without a root', () => {
    for (const D of [11, 19, 3, 50]) {
      let last = -1;
      for (let i = 1; i < 200; i++) {
        const now = Math.hypot(i / 2 + D, 12) - Math.hypot(i / 2, 12), other = frac(random(D * 7), 7);
        expect(now).toBeGreaterThan(last);
        expect(now).toBeLessThan(D);
        last = now;
        expect(Math.abs(toNumber(pair(12, D, frac(i, 2)).nearGap) - now)).toBeLessThan(0.0101);
        if (Math.abs(now - toNumber(other)) > 1e-6) expect(against(12, D, frac(i, 2), other)).toBe(Math.sign(now - toNumber(other)));
      }
    }
  });
});

describe('any number of 13s and 19s', () => {
  let seed = 239;
  const random = (n: number) => { seed = (seed * 48271) % 2147483647; return (seed % n) + 1; };
  it('2 gives the stick of 12 in entry 239, and 3 the stick of 12 for the 11 and 7 of note 4 to 238', () => {
    const a = fromNumber(2, 19, 13)!, b = fromNumber(3, 11, 7)!;
    [a.stick, a.tiles, a.four, a.long, a.short].forEach((x, i) => same(x, [12, 3, 576, frac(45, 2), frac(7, 2)][i]!));
    [b.stick, b.tiles, b.four, b.long, b.short].forEach((x, i) => same(x, [12, 8, 576, 16, 5][i]!));
  });
  it('keeps both differences, stands both triangles on one stick, and is undone by the rule', () => {
    let whole = 0;
    for (let i = 0; i < 3000; i++) {
      const H = frac(random(40), random(6)), D = add(H, frac(random(40), random(6)));
      // Half of these numbers make the stick a fraction: with m = (n² + 1)/2n, m² − 1 is a square, and so is 19² − 13² for some pairs.
      const n = add(1, frac(random(30), random(9))), number = i % 2 ? n : div(add(mul(n, n), 1), mul(2, n));
      const d = i % 2 ? D : mul(H, div(5, 4)), f = fromNumber(number, d, H)!;
      same(sub(f.long, f.short), d); same(sub(f.longSlant, f.shortSlant), H);
      same(sub(mul(f.longSlant, f.longSlant), mul(f.long, f.long)), f.square);
      same(sub(mul(f.shortSlant, f.shortSlant), mul(f.short, f.short)), f.square);
      expect(sign(f.short)).toBe(sign(sub(number, div(d, H))));
      expect(toNumber(f.nearStick)).toBeCloseTo(Math.sqrt(toNumber(f.square)), 5);
      // The line less its shadow, times the two together: another way to the square of the stick.
      same(mul(mul(div(sub(d, H), 2), sub(number, 1)), mul(div(add(d, H), 2), add(number, 1))), f.square);
      if (!f.stick) continue;
      whole++;
      const back = twoShadows({ stick: f.stick, shadows: d, slants: H })!;
      same(back.quotient, f.tiles); same(back.found!.root, number); same(back.found!.long, f.long);
    }
    expect(whole).toBeGreaterThan(1000);
  });
  it('a larger number always makes a taller stick, and 1 makes none', () => {
    for (const [D, H] of [[19, 13], [11, 7]] as const) {
      let last = 0;
      for (let i = 101; i < 900; i++) { const now = toNumber(fromNumber(frac(i, 100), D, H)!.square); expect(now).toBeGreaterThan(last); last = now; }
      expect(fromNumber(1, D, H)).toBeNull();
      expect(fromNumber(frac(1, 2), D, H)).toBeNull();
    }
    expect(fromNumber(2, 13, 19)).toBeNull();
    expect(() => fromNumber(0, 19, 13)).toThrow(RangeError);
  });
});

describe('the edges', () => {
  it('no answer when the slanting lines differ by as much as the shadows, or more', () => {
    for (const slants of [19, 20, frac(77, 4)]) expect(twoShadows({ stick: 12, shadows: 19, slants })).toBeNull();
  });
  it('says so when the root is not a fraction', () => {
    const r = twoShadows({ stick: 12, shadows: 19, slants: 14 })!;
    same(r.between, 165);
    expect(r.found).toBeNull();
  });
  it('14 and 2 give 9 and −5: the shadows lie on two sides, as in the triangle of entry 165', () => {
    const f = twoShadows({ stick: 12, shadows: 14, slants: 2 })!.found!;
    [f.long, f.short, f.longSlant, f.shortSlant].forEach((x, i) => same(x, [9, -5, 15, 13][i]!));
    // Finding #16: pair() and against() accept valid short <= 0.
    const neg = pair(12, 14, -5);
    [neg.long, neg.short, neg.longSlant.exact, neg.shortSlant.exact, neg.gap].forEach((x, i) => same(x, [9, -5, 15, 13, 2][i]!));
    expect(against(12, 14, -5, 2)).toBe(0);
    const zero = pair(12, 5, 0);
    [zero.long, zero.short, zero.longSlant.exact, zero.shortSlant.exact, zero.gap].forEach((x, i) => same(x, [5, 0, 13, 12, 1][i]!));
    expect(against(12, 5, 0, 1)).toBe(0);
    const nonExact = pair(12, 19, 0);
    same(nonExact.shortSlant.exact, 12);
    expect(nonExact.gap).toBeNull();
  });
  it('refuses lengths of nothing or less', () => {
    for (const bad of [{ stick: 0 }, { shadows: 0 }, { slants: -1 }]) expect(() => twoShadows({ stick: 12, shadows: 19, slants: 13, ...bad })).toThrow(RangeError);
    expect(() => pair(12, 0, 3)).toThrow(RangeError);
    expect(() => pair(0, 19, 3)).toThrow(RangeError);
    expect(() => against(12, 19, 3, 0)).toThrow(RangeError);
    expect(() => against(12, 19, 3, -1)).toThrow(RangeError);
  });
});
