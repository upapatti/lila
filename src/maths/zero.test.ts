import { describe, expect, it } from 'vitest';
import { type Frac, equal, frac, sub, toNumber } from './fraction.ts';
import { GIVEN, algebra, back, divided, hold, keep, kept, settle, suppose, today } from './zero.ts';

const zero = frac(0), n = (x: Frac | null) => (x ? `${x.n}/${x.d}` : null);
/** A small generator, so that a failure can be repeated. */
let seed = 46;
const pick = (low: number, high: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return low + (seed % (high - low + 1)); };

describe('the printed answers', () => {
  it('entry 46: 5 and zero make 5, and the powers and roots of zero are zero', () => {
    expect(settle(keep({ do: 'plus', by: frac(5) }, hold(0)))).toEqual(frac(5));
    for (const s of [{ do: 'square' }, { do: 'root' }] as const) expect(settle(keep(s, hold(0)))).toEqual(zero);
    expect(0 ** 3).toBe(0);
  });
  it('entry 46: 5 times zero is zero, and 10 divided by zero is 10 over 0', () => {
    expect(settle(keep({ do: 'times', by: zero }, hold(5)))).toEqual(zero);
    const ten = keep({ do: 'over', by: zero }, hold(10));
    expect(ten).toEqual({ number: frac(10), zeros: -1 });
    expect(settle(ten)).toBeNull();
    expect(divided(10, 0)).toBeNull();
  });
  it('entry 46: 14 ends as 63, and nothing else from 1 to 1000 does', () => {
    expect(GIVEN).toBe(63);
    expect(kept(14).map((x) => [Number(x.number.n), x.zeros])).toEqual([[14, 0], [14, 1], [21, 1], [63, 1], [63, 0]]);
    for (let x = 1; x <= 1000; x++) expect(equal(settle(kept(x).at(-1)!)!, 63)).toBe(x === 14);
  });
  it('entry 46, by supposing 1; Taylor 1816, page 30, by working backwards and from 4', () => {
    expect(suppose(63)).toEqual({ withHalf: frac(3, 2), ends: frac(9, 2), number: frac(14) });
    expect(back(63)).toEqual({ third: frac(21), half: frac(7), number: frac(14) });
    expect(kept(4).map((x) => Number(x.number.n))).toEqual([4, 4, 6, 18, 18]);
  });
  it('Vija-ganita 136: 2 gives 15 when the zeros are struck out', () => {
    expect(algebra.struck(algebra.answer)).toEqual(frac(algebra.given));
  });
});

describe('a small number for the zero', () => {
  it('ends where the struck zeros end, for 2000 random chains, checked on whole numbers alone', () => {
    for (let i = 0; i < 2000; i++) {
      const a = pick(-500, 500), b = pick(1, 60), p = pick(1, 400) * (pick(0, 1) ? 1 : -1), q = pick(1, 10 ** 6), line = today(frac(a, b), frac(p, q)), end = line.at(-1)!;
      // a/b × p/q, and a half more, three times: 9ap / 2bq. Over p/q: 9apq / 2bqp.
      expect(line[3]!.n * BigInt(2 * b) * BigInt(q)).toBe(BigInt(9 * a) * BigInt(p) * line[3]!.d);
      expect(end.n * BigInt(2 * b)).toBe(BigInt(9 * a) * end.d);
      expect(end).toEqual(settle(kept(frac(a, b)).at(-1)!));
    }
  });
  it('gives no value at zero itself, whatever the start, and the same zeros on the way', () => {
    for (const x of [4, 5, 14, 1000]) expect(today(x, 0).slice(1).map(n)).toEqual(['0/1', '0/1', '0/1', null]);
  });
  it('finds the start of any ending both ways, for 1000 random endings', () => {
    for (let i = 0; i < 1000; i++) {
      const given = frac(pick(1, 10 ** 6), pick(1, 1000));
      expect(suppose(given).number).toEqual(back(given).number);
      expect(settle(kept(back(given).number).at(-1)!)).toEqual(given);
    }
  });
  it('makes 10 divided by it grow past any limit', () => {
    for (let k = 1; k <= 60; k++) expect(divided(10, frac(1, 10n ** BigInt(k)))).toEqual(frac(10n ** BigInt(k + 1)));
  });
  it('Vija-ganita 136: takes 2 towards 6, not 15. It is 5 that goes to 15', () => {
    for (const [x, limit] of [[2, 6], [5, 15]] as const) {
      let before = Infinity;
      for (let k = 1; k <= 20; k++) { const off = toNumber(sub(algebra.small(x, frac(1, 10n ** BigInt(k)))!, limit)); expect(off).toBeGreaterThan(0); expect(off).toBeLessThan(before); before = off; }
      expect(before).toBeLessThan(1e-17);
    }
    expect(algebra.small(2, 0)).toBeNull();
  });
});
