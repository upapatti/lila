import { describe, expect, it } from 'vitest';
import { add, equal, frac, mul, sub } from './fraction.ts';
import { judge, legs } from './sum-of-legs.ts';

const n = (x: number | bigint) => frac(x);

describe('the printed answers', () => {
  it('entry 157: diagonal 17 and sum 23 give 8 and 15', () => {
    const r = legs(17, 23, 'sum');
    expect([r.square, r.twice, r.givenSquare, r.rest, r.root]).toEqual([289, 578, 529, 49, 7].map(n));
    expect(r.found).toEqual({ less: n(16), more: n(30), shorter: n(8), longer: n(15) });
  });
  it('entry 158: diagonal 13 and difference 7 give 5 and 12', () => {
    const r = legs(13, 7, 'difference');
    expect([r.square, r.twice, r.givenSquare, r.rest, r.root]).toEqual([169, 338, 49, 289, 17].map(n));
    expect(r.found).toEqual({ less: n(10), more: n(24), shorter: n(5), longer: n(12) });
  });
});

describe('against other methods', () => {
  let seed = 156;
  const random = (top: number) => { seed = (seed * 48271) % 2147483647; return 1 + (seed % top); };
  it('finds 2000 random triangles, built from two numbers, from their sum and from their difference', () => {
    for (let i = 0; i < 2000; i++) {
      const q = random(40), p = q + random(40), k = frac(random(12), random(12));
      const a = mul(k, p * p - q * q), b = mul(k, 2 * p * q), c = mul(k, p * p + q * q);
      const [s, l] = sub(b, a).n < 0n ? [b, a] : [a, b];
      for (const r of [legs(c, add(s, l), 'sum'), legs(c, sub(l, s), 'difference')]) {
        expect(equal(r.found!.shorter, s) && equal(r.found!.longer, l)).toBe(true);
      }
      expect(judge(c, a, b)).toBe('fits');
      expect(judge(add(c, frac(1, 99)), a, b)).toBe('close');
      expect(judge(sub(c, frac(1, 9999)), a, b)).toBe('far');
    }
  });
  it('agrees with trying every pair of whole legs', () => {
    for (let c = 1; c <= 40; c++) for (let g = 0; g <= 60; g++) {
      let sum = '', difference = '';
      for (let s = 1; s <= 60; s++) for (let l = s; l <= 60; l++) if (s * s + l * l === c * c) {
        if (s + l === g) sum = `${s},${l}`;
        if (l - s === g) difference = `${s},${l}`;
      }
      const said = (r: ReturnType<typeof legs>) => (r.found ? `${r.found.shorter.n},${r.found.longer.n}` : '');
      expect(said(legs(c, g, 'sum')), `${c}, ${g}`).toBe(sum);
      expect(said(legs(c, g, 'difference')), `${c}, ${g}`).toBe(difference);
    }
  });
});

describe('when there is no answer', () => {
  it('says whether the sum is too small or too large', () => {
    expect([16, 17, 18, 24, 25].map((g) => legs(17, g, 'sum').why)).toEqual(['small', 'small', null, null, 'large']);
    expect(legs(17, 25, 'sum').found).toBeNull();
  });
  it('a difference as long as the diagonal is too large', () => expect([12, 13, 14].map((g) => legs(13, g, 'difference').why)).toEqual([null, 'large', 'large']));
  it('17 and 24 leave 2, which has no exact root', () => {
    const r = legs(17, 24, 'sum');
    expect([r.rest, r.root, r.why, r.found]).toEqual([n(2), null, null, null]);
  });
  it('refuses lengths that are not lengths', () => {
    expect(() => legs(0, 1, 'sum')).toThrow(RangeError);
    expect(() => legs(5, -1, 'difference')).toThrow(RangeError);
  });
});
