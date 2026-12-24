import { describe, expect, it } from 'vitest';
import { type Num, add, div, equal, frac, mul, sub } from './fraction.ts';
import { SPENT, lotuses, number51, purse, scaled, spentOfWhole } from './suppose-a-number.ts';

const ofHeap = (x: Num) => lotuses(x).left, ofPurse = (x: Num) => purse(x).left, of51 = (x: Num) => number51(x).result;

/** Always the same numbers, so a failure can be found again. */
let seed = 52;
const next = (n: number) => { seed = (seed * 48271) % 2147483647; return 1 + (seed % n); };

describe('the printed examples', () => {
  it('entry 51: the trial 3 gives 15, 10, 1 and 17/4, and the number is 48', () => {
    expect(number51(3)).toEqual({ five: frac(15), less: frac(10), tenth: frac(1), third: frac(1), half: frac(3, 2), quarter: frac(3, 4), result: frac(17, 4) });
    expect(scaled(68, 3, of51).answer).toEqual(frac(48));
    expect(scaled(68, 1, of51).answer).toEqual(frac(48));
    expect(number51(48).result).toEqual(frac(68));
  });
  it('entry 52: the trial 1 gives 120 lotuses, with 6 left', () => {
    expect(scaled(6, 1, ofHeap)).toMatchObject({ result: frac(1, 20), answer: frac(120) });
    expect(lotuses(120)).toEqual({ siva: frac(40), vishnu: frac(24), sun: frac(20), bhavani: frac(30), given: frac(114), left: frac(6) });
  });
  it('entry 53: the trial 1 leaves 7/60, and the purse held 540', () => {
    expect(scaled(63, 1, ofPurse)).toMatchObject({ result: frac(7, 60), answer: frac(540) });
    expect(purse(540).stops.map((s) => s.kept)).toEqual([frac(270), frac(210), frac(315, 2), frac(63)]);
  });
  it('entry 53: the parts would be more than the whole purse if each were taken from it', () => {
    expect(spentOfWhole).toEqual(frac(283, 180));
  });
});

describe('any trial', () => {
  it('finds a hidden heap, by a count in sixtieths, in 1500 random cases', () => {
    for (let i = 0; i < 1500; i++) {
      const heap = next(5000), trial = frac(next(900), next(12));
      // In sixtieths of a flower: 20, 12, 10 and 15 parts go, out of 60.
      const left = frac(60 * heap - 20 * heap - 12 * heap - 10 * heap - 15 * heap, 60);
      const s = scaled(left, trial, ofHeap);
      expect(equal(s.answer, heap)).toBe(true);
      expect(equal(mul(s.scale, trial), heap)).toBe(true);
      expect(s.share).toEqual(frac(1, 20));
    }
  });
  it('finds the purse that inversion (entry 47) finds, in 1500 random cases', () => {
    for (let i = 0; i < 1500; i++) {
      const home = frac(next(5000), next(12)), trial = frac(next(900), next(12));
      // Undo the last gift first: what remained is 4/10 of what he had, and so on.
      const back = [...SPENT].reverse().reduce((had, part) => div(had, sub(1, part)), home);
      const s = scaled(home, trial, ofPurse);
      expect(equal(s.answer, back)).toBe(true);
      expect(s.share).toEqual(frac(7, 60));
    }
  });
  it('finds the number of 51 by a search in whole numbers', () => {
    for (let given = 1; given <= 1000; given++) {
      const s = scaled(given, next(500), of51);
      // Twelve times the result is 17 times the number.
      let found = 0;
      for (let x = 1; 17 * x <= 12 * given; x++) if (17 * x === 12 * given) found = x;
      if (found) expect(s.answer).toEqual(frac(found)); else expect(s.answer.d).not.toBe(1n);
    }
  });
  it('shares out everything', () => {
    for (let i = 0; i < 1000; i++) {
      const x = frac(next(900), next(12)), l = lotuses(x), p = purse(x);
      expect(equal(add(l.given, l.left), x)).toBe(true);
      expect(equal(p.stops.reduce((t, s) => add(t, s.gave), p.left), x)).toBe(true);
    }
  });
});

it('refuses a trial of nothing', () => {
  for (const left of [ofHeap, ofPurse, of51]) expect(() => scaled(6, 0, left)).toThrow(RangeError);
});
