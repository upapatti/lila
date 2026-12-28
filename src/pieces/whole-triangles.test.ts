import { describe, expect, it } from 'vitest';
import { frac } from '../maths/fraction.ts';
import { picksFor } from '../maths/whole-triangles.ts';
import { corners, outside, words } from './drawn.ts';
import { FIRST, FIT_HIGH, HIGH, MOST, WHY_HIGH, drawing, fitDrawing, fitGoal, fitGuess, fits, fitted, goalWords, goals, guess, method, pairName, spokenFit, spokenPicks, wholePicks, why, whySteps, wide } from './whole-triangles.ts';

const each = Array.from({ length: MOST }, (_, i) => i + 1), pairs = each.flatMap((p) => each.map((q) => [p, q] as const));
interface Label { x: number; y: number; w: number; size: number; words: string }
const labels = (svg: string): Label[] => [...svg.matchAll(/<text x="([^"]*)" y="([^"]*)" text-anchor="(\w+)" font-size="(\d+)"[^>]*>([^<]*)</g)].map(([, x, y, anchor, size, t]) => {
  const w = wide(t!, Number(size));
  return { x: Number(x) - (anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0), y: Number(y), w, size: Number(size), words: t! };
});
const ends = (all: Label[]) => all.flatMap((l) => [[l.x, l.y - l.size * 0.75], [l.x + l.w, l.y]] as [number, number][]);
const crossing = (all: Label[]) => all.flatMap((a, i) => all.slice(i + 1).filter((b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y - a.size * 0.72 < b.y && b.y - b.size * 0.72 < a.y).map((b) => `${a.words} / ${b.words}`));
const sound = (art: string, w: number, h: number, note: string) => {
  expect(outside([...corners(art), ...ends(labels(art))], { x: 0, y: 0, w, h }), note).toEqual([]);
  expect(crossing(labels(art)), note).toEqual([]);
  expect(art, note).not.toMatch(/NaN|undefined|Infinity|null/);
};
const none = new Set<never>();

describe('two picks', () => {
  it('entry 146: opens on 1 and 2, wrong for every goal, and 2 and 3 give 13', () => {
    for (const g of goals) expect(guess(...FIRST, g, none).right).toBe(false);
    expect(words(guess(1, 2, goals[0]!, none).words)).toBe('The hypotenuse is 5, and you want 13. It is too short. Try larger picks.');
    expect(words(guess(...FIRST, goals[0]!, none, true).words)).toBe('Picks 1 and 2 make the hypotenuse 5. The goal is 13.');
    for (const g of goals) { const t = guess(...FIRST, g, none, true); expect(t.state).toBe('idle'); expect(words(t.words)).not.toMatch(/\b(too|not|try)\b/i); }
    for (const [p, q] of [[2, 3], [3, 2]] as const) expect(words(guess(p, q, goals[0]!, new Set([pairName(p, q)])).words)).toBe(`✓ Solved! Picks ${p} and ${q} give sides of 5, 12 and 13, all whole.`);
  });
  it('is right exactly for the pairs that reach the goal, in either order', () => {
    expect(goals.map((g) => picksFor(g.length, g.wanted, MOST))).toEqual([[[2, 3]], [[1, 6]], [[2, 9], [6, 7]]]);
    for (const g of goals) for (const [p, q] of pairs) expect(guess(p, q, g, none).right).toBe(picksFor(g.length, g.wanted, MOST).some(([b, a]) => pairName(a, b) === pairName(p, q)));
  });
  it('counts the two ways to 85', () => {
    expect(guess(2, 9, goals[2]!, new Set(['2 and 9'])).words).toContain('Can you find them?');
    expect(guess(7, 6, goals[2]!, new Set(['2 and 9', '6 and 7'])).words).toContain('found both pairs');
  });
  it('says that equal picks make no triangle', () => { for (const g of goals) expect(guess(4, 4, g, none)).toMatchObject({ right: false, words: expect.stringContaining('the side is 0. The upright and the hypotenuse are both 32') }); });
  it('gives nothing away before a right guess', () => { for (const g of goals) expect(goalWords(g)).not.toMatch(/ \d+ and \d+/); });
  it('draws every pair inside, with no labels crossing, for every goal', () => { for (const g of goals) for (const [p, q] of pairs) sound(drawing(p, q, g).art, 400, HIGH, `${p}, ${q}, ${g.wanted}`); });
  it('draws the triangle in proportion', () => {
    for (const [p, q] of pairs) if (p !== q) {
      const d = drawing(p, q, goals[0]!);
      expect((d.corner[1] - d.top[1]) / (d.end[0] - d.corner[0])).toBeCloseTo((2 * p * q) / Math.abs(p * p - q * q), 8);
    }
  });
});

describe('why it always works', () => {
  it('draws every step of every pair inside, with no labels crossing', () => { for (const [p, q] of pairs) for (let i = 0; i < whySteps(p, q); i++) { sound(why(p, q, i).art, 320, WHY_HIGH, `${p}, ${q}, ${i}`); expect(why(p, q, i).caption).not.toMatch(/NaN|undefined/); } });
  it('keeps the area: the pieces fill the big square, and the tiles cover the same before and after', () => {
    const areas = (art: string) => [...art.matchAll(/<rect [^>]*width="([^"]*)" height="([^"]*)"/g)].map((m) => Number(m[1]) * Number(m[2]));
    const sum = (all: number[]) => all.reduce((m, x) => m + x, 0);
    for (const [p, q] of pairs) {
      expect(sum(areas(why(p, q, 0).art))).toBeCloseTo(172 * 172, 6);
      if (p === q) continue;
      const before = areas(why(p, q, 1).art), after = areas(why(p, q, 2).art);
      expect([before.length, after.length]).toEqual([p * q, p * q]);
      expect(sum(before)).toBeCloseTo(sum(after), 6);
      const [h, s, u] = areas(why(p, q, 4).art) as [number, number, number];
      expect(s + u).toBeCloseTo(h, 6);
    }
  });
  it('writes one row and more', () => { expect(why(1, 2, 1).caption).toContain('1 row'); expect(why(3, 2, 1).caption).toContain('2 rows'); });
  it('stops at once for equal picks', () => { expect(whySteps(3, 3)).toBe(1); expect(why(3, 3, 0).caption).toContain('Nothing is left in the middle'); });
});

describe('a length that is given', () => {
  const [side, hypotenuse] = fits as [typeof fits[0], typeof fits[0]];
  it('entries 141 and 143: the whole picks, the book’s among them', () => {
    expect([wholePicks(side), wholePicks(hypotenuse)]).toEqual([[2, 3, 5], [2, 3, 4]]);
    expect(fitted(2, side)).toEqual({ side: frac(12), upright: frac(16), hypotenuse: frac(20) });
    expect(fitted(4, hypotenuse)).toEqual({ side: frac(75), upright: frac(40), hypotenuse: frac(85) });
    expect(fitGoal(side)).toContain('Three picks from 1 to 9 do.');
  });
  it('opens on a pick that gives fractions, and calls them exact', () => {
    for (const f of fits) expect(fitGuess(f.start, f, none).right).toBe(false);
    expect(words(fitGuess(4, side, none).words)).toBe('Exact, but not whole: the upright is 6 2/5 and the hypotenuse 13 3/5. It is a right triangle all the same.');
  });
  it('counts, and knows that 3 gives the triangle of 2 with the legs changed over', () => {
    expect(fitGuess(3, hypotenuse, new Set([2, 3])).words).toContain('the triangle from 2 with its legs changed over. Picks found: 2 of 3');
    expect(fitGuess(4, hypotenuse, new Set([2, 3, 4])).words).toContain('all three picks from 1 to 9');
  });
  it('says plainly that a pick of 1 fails', () => {
    expect(fitGuess(1, side, none).words).toContain('divide by zero');
    expect(fitGuess(1, hypotenuse, none).words).toContain('no triangle');
    expect(words(method(1, side).at(-1)!)).toContain('1 − 1 = 0');
    expect(words(method(1, hypotenuse).at(-1)!)).toBe('Take away the hypotenuse: 85 − 85 = 0. So there is no side.');
  });
  it('entry 141: 48, 16, 32, 20; entry 143: 340, 68, 136, 51', () => {
    const last = (list: string[]) => list.map((s) => /= <b>(?:<span class="n">)?(\d+)/.exec(s)![1]);
    expect(last(method(2, side))).toEqual(['48', '16', '32', '20']);
    expect(last(method(2, hypotenuse))).toEqual(['340', '68', '136', '51']);
  });
  it('draws every pick inside, with no labels crossing', () => { for (const f of fits) for (const n of each) sound(fitDrawing(n, f).art, 400, FIT_HIGH, `${n}, ${f.length}`); });
  it('speaks scenes without Unicode fractions', () => {
    expect(spokenPicks(2, 3, goals[0]!)).toContain('side 5, upright 12, and hypotenuse 13');
    expect(spokenFit(4, side)).toBe('Pick 4 fits side 12 with side 12, upright 6 and 2/5, and hypotenuse 13 and 3/5.');
    expect(spokenFit(1, side)).toContain('side of 0');
  });
});
