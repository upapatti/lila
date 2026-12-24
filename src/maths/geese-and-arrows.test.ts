import { describe, expect, it } from 'vitest';
import { type Num, equal, frac, toNumber } from './fraction.ts';
import { solve, trial } from './geese-and-arrows.ts';
import { type RootProblem, rootRule } from './root.ts';

const is = (x: Num, y: Num) => expect(equal(x, y), `${toNumber(x)} should be ${toNumber(y)}`).toBe(true);
const geese: RootProblem = { given: 2, coefficient: frac(7, 2), kind: 'subtracted' };
const cloud: RootProblem = { given: 6, coefficient: 10, fraction: frac(1, 8), kind: 'subtracted' };
const arrows: RootProblem = { given: 10, coefficient: 4, fraction: frac(1, 2), kind: 'subtracted' };
const nine: RootProblem = { given: 1240, coefficient: 9, kind: 'added' };
const third: RootProblem = { given: 1200, coefficient: 18, fraction: frac(1, 3), kind: 'added' };

let seed = 64;
const rand = (lo: number, hi: number) => { seed = (seed * 48271) % 2147483647; return lo + (seed % (hi - lo + 1)); };

describe('the printed answers, put back into the questions', () => {
  it('entry 64: 7/4, 49/16, 81/16, 9/4, 4 and 16. Then 14 leave and 2 stay', () => {
    const s = solve(geese), t = trial(geese, s.root);
    [[s.half, frac(7, 4)], [s.halfSquared, frac(49, 16)], [s.sum, frac(81, 16)], [s.rootOfSum, frac(9, 4)], [s.root, 4], [s.answer, 16], [t.roots, 14], [t.result, 2]].forEach(([a, b]) => is(a as Num, b as Num));
    expect([t.close, t.short, t.whole]).toEqual(['on', false, true]);
  });
  it('entry 65: 961 and 279 make 1240', () => {
    const s = solve(nine), t = trial(nine, s.root);
    is(s.answer, 961); is(t.roots, 279); is(t.result, 1240);
  });
  it('entry 66: 80/7, 48/7, 40/7 and 144. Then 120, 18 and 6', () => {
    const s = solve(cloud), t = trial(cloud, s.root);
    [[s.unity, frac(7, 8)], [s.dividedCoefficient, frac(80, 7)], [s.dividedGiven, frac(48, 7)], [s.half, frac(40, 7)], [s.answer, 144], [t.roots, 120], [t.share, 18], [t.result, 6]].forEach(([a, b]) => is(a as Num, b as Num));
  });
  it('entry 67: 20, 8 and 100. Then 50, 40 and 10', () => {
    const s = solve(arrows), t = trial(arrows, s.root);
    [[s.dividedGiven, 20], [s.dividedCoefficient, 8], [s.answer, 100], [t.share, 50], [t.roots, 40], [t.result, 10]].forEach(([a, b]) => is(a as Num, b as Num));
  });
  it('entry 69: 576, its third 192 and 432 make 1200', () => {
    const s = solve(third), t = trial(third, s.root);
    [[s.answer, 576], [t.share, 192], [t.roots, 432], [t.result, 1200]].forEach(([a, b]) => is(a as Num, b as Num));
  });
});

describe('guesses', () => {
  it('says when too many leave, and when a goose is cut in half', () => {
    expect(trial(geese, 3)).toMatchObject({ short: true, whole: false, close: 'under' });
    expect(trial(geese, 5)).toMatchObject({ short: false, whole: false, close: 'over' });
    expect(trial(geese, 6)).toMatchObject({ short: false, whole: true, close: 'over' });
  });
  it('1500 random questions agree with a count in whole numbers, and with a search for the root', () => {
    for (let i = 0; i < 1500; i++) {
      const m = rand(2, 9), k = rand(0, m - 1), c = rand(1, 24), e = rand(1, 4), r = rand(1, 60), added = rand(0, 1) === 1, way = added ? 1 : -1;
      // Everything times m e, so that no fraction is left.
      const count = (s: number) => m * e * s * s + way * (k * e * s * s + c * m * s);
      const given = count(r);
      if (given <= 0) continue;
      const p: RootProblem = { given: frac(given, m * e), coefficient: frac(c, e), fraction: frac(k, m), kind: added ? 'added' : 'subtracted' };
      const g = rand(1, 80), t = trial(p, g);
      is(t.result, frac(count(g), m * e));
      expect(t.close).toBe(count(g) === given ? 'on' : count(g) < given ? 'under' : 'over');
      const found = Array.from({ length: 80 }, (_, j) => j + 1).filter((s) => count(s) === given);
      expect(found).toEqual([r]);
      is(solve(p).root, r);
    }
  });
  it('checks wholeness accurately above 2^53', () => {
    const bigRoot = 10n ** 10n;
    expect(trial({ given: 1, coefficient: 2, kind: 'added' }, bigRoot).whole).toBe(true);
    expect(trial({ given: 1, coefficient: frac(1, 3), kind: 'added' }, bigRoot).whole).toBe(false);
  });
  it('refuses a question with no exact answer, such as 3 geese left', () => {
    expect(rootRule({ ...geese, given: 3 })).toBeNull();
    expect(() => solve({ ...geese, given: 3 })).toThrow(RangeError);
    expect(() => solve({ ...cloud, fraction: 1 })).toThrow(RangeError);
    for (let s = 1; s < 200; s++) expect(trial({ ...geese, given: 3 }, s).close).not.toBe('on');
  });
});
