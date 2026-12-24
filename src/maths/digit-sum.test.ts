import { describe, expect, it } from 'vitest';
import { passageOf } from '../text/corpus.ts';
import { byRule, digitSets, groups, holds, notNumbers, trueCount } from './digit-sum.ts';

/** Goes through every number with so many places and counts those with the right digit sum. */
function lookThrough(places: number, sum: number, zeros = false): bigint {
  let n = 0n;
  for (let v = 10 ** (places - 1); v < 10 ** places; v++) {
    let s = 0, clean = true;
    for (let r = v; r; r = Math.floor(r / 10)) { const d = r % 10; s += d; if (!d) clean = false; }
    if (s === sum && (zeros || clean)) n++;
  }
  return n;
}

describe('entry 275', () => {
  it('goes through Bhaskara’s numbers: 12/1, 11/2, 10/3, 9/4, 11880/24, 495', () => {
    const c = byRule(5, 13)!;
    expect(c.steps.map((s) => [s.left, s.chosen])).toEqual([[12, 1], [11, 2], [10, 3], [9, 4]]);
    expect([c.gaps, c.dividers, c.orders, c.alike, c.count]).toEqual([12, 4, 11880n, 24n, 495n]);
    expect(c.steps.map((s) => s.ways)).toEqual([12n, 66n, 220n, 495n]);
    expect(lookThrough(5, 13)).toBe(495n);
  });
  it('has the 18 sets of digits of note 3, each with its ways', () => {
    const note = passageOf(275).footnotes[0]!.text, word: Record<string, bigint> = { five: 5n, ten: 10n, twenty: 20n, thirty: 30n, sixty: 60n };
    const listed = [...note.matchAll(/([\d, ]+); ?each (\w+) ways/g)].flatMap(([, sets, ways]) => sets!.match(/\d{5}/g)!.map((s) => `${[...s].sort().join('')} ${word[ways!]}`));
    expect(listed).toHaveLength(18);
    const ours = digitSets(5, 13);
    expect(ours.map((s) => `${[...s.digits].sort().join('')} ${s.ways}`).sort()).toEqual(listed.sort());
    expect(ours.reduce((t, s) => t + s.ways, 0n)).toBe(495n);
    expect(note).not.toMatch(/0/);
  });
  it('would have more numbers with zeros', () => {
    expect(trueCount(5, 13, 0)).toBe(lookThrough(5, 13, true));
    expect(trueCount(5, 13, 0)).toBeGreaterThan(495n);
  });
});

describe('the limit in entry 274', () => {
  it('is passed by five places with 14: 715 by the rule, 710 in fact', () => {
    expect([holds(5, 13), holds(5, 14)]).toEqual([true, false]);
    expect([byRule(5, 14)!.count, trueCount(5, 14), lookThrough(5, 14)]).toEqual([715n, 710n, 710n]);
    expect(notNumbers(5, 14)).toEqual([[1, 1, 1, 1, 10], [1, 1, 1, 10, 1], [1, 1, 10, 1, 1], [1, 10, 1, 1, 1], [10, 1, 1, 1, 1]]);
  });
  it('is exact for 2 to 12 places: the rule is right below it and wrong from there on', () => {
    for (let p = 2; p <= 12; p++) for (let s = p; s <= 9 * p + 3; s++) expect(byRule(p, s)!.count === trueCount(p, s), `${p} places, ${s}`).toBe(holds(p, s));
  });
  it('is first missed by one for each place', () => {
    for (let p = 2; p <= 12; p++) expect(byRule(p, p + 9)!.count - trueCount(p, p + 9)).toBe(BigInt(p));
    for (let p = 2; p <= 6; p++) for (let s = p; s <= p + 12; s++) expect(BigInt(notNumbers(p, s).length)).toBe(byRule(p, s)!.count - trueCount(p, s));
  });
  it('is missed by more with every step from 14 to 45, which only 99999 reaches', () => {
    const error = (s: number) => byRule(5, s)!.count - trueCount(5, s);
    for (let s = 14; s <= 45; s++) expect(error(s)).toBeGreaterThan(error(s - 1));
    expect([byRule(5, 45)!.count, trueCount(5, 45)]).toEqual([135751n, 1n]);
  });
});

describe('any places and sum', () => {
  it('agrees with looking through every number, up to five places', () => {
    for (let p = 2; p <= 5; p++) for (let s = p; s < p + 9; s++) expect(byRule(p, s)!.count).toBe(lookThrough(p, s));
  }, 30000);
  it('agrees with a count place by place and with the sets of digits, in 1000 random cases', () => {
    let seed = 275;
    const random = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
    for (let i = 0; i < 1000; i++) {
      const p = 2 + random(6), s = p + random(9), c = byRule(p, s)!;
      expect(c.count).toBe(trueCount(p, s));
      expect(c.count).toBe(digitSets(p, s).reduce((t, x) => t + x.ways, 0n));
      expect(c.orders).toBe(c.count * c.alike);
    }
  });
  it('turns every choice of gaps into its own number', () => {
    const seen = new Set<string>();
    for (let a = 1; a <= 9; a++) for (let b = a + 1; b <= 10; b++) for (let c = b + 1; c <= 11; c++) for (let d = c + 1; d <= 12; d++) {
      const g = groups([a, b, c, d], 13);
      expect(g.reduce((x, y) => x + y)).toBe(13);
      expect(g.every((n) => n >= 1 && n <= 9)).toBe(true);
      seen.add(g.join(''));
    }
    expect(seen.size).toBe(495);
  });
  it('has no answer without two places, or with too few beads', () => {
    for (const [p, s] of [[1, 5], [0, 5], [5, 4], [5, 0], [2.5, 9], [5, NaN], [-2, 3], [5, 13.5]] as const) expect(byRule(p, s)).toBeNull();
    expect([digitSets(0, 5), digitSets(5, 4), digitSets(2, 19), notNumbers(5, 4)]).toEqual([[], [], [], []]);
    expect(() => trueCount(0, 5)).toThrow(RangeError);
    expect(() => trueCount(2, -1)).toThrow(RangeError);
  });
});
