import { describe, expect, it } from 'vitest';
import { equal, frac } from '../maths/fraction.ts';
import { ROOM, SIZE, STEPS, drawing, goal, guess, guessAt, lengths, method, questions, reading, sceneSpoken, solve } from './chord-and-arrow.ts';
import { text } from './show.ts';
import { corners, outside, words } from './drawn.ts';

const BAD = /NaN|undefined|Infinity|null/;
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const [arrow, string, circle] = questions as [typeof questions[0], typeof questions[0], typeof questions[0]];
/** The left and right ends of every label, about. */
const labels = (svg: string) => [...svg.matchAll(/<text x="([^"]*)" y="([^"]*)" text-anchor="(\w+)" font-size="(\d+)"[^>]*>([^<]*)</g)].flatMap(([, x, y, anchor, size, t]) => {
  const w = t!.length * Number(size) * 0.56, from = Number(x) - (anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0);
  return [[from, Number(y)], [from + w, Number(y)]] as [number, number][];
});

describe('the guess', () => {
  it('has the true lengths: 1 for entry 208, 8 for the note to Brahmagupta 41, and 13 for ours', () => {
    expect(solve(arrow)).toEqual({ circle: 10, string: 6, arrow: frac(1) });
    expect(solve(string)).toEqual({ circle: 10, arrow: 2, string: frac(8) });
    expect(solve(circle)).toEqual({ string: 12, arrow: 4, circle: frac(13) });
  });
  it('opens wrong, with exactly one right place, and gives nothing away', () => {
    for (const q of questions) {
      const places = range(q.low, q.high), answer = solve(q)[q.find], right = places.filter((i) => guess(i, q).right);
      expect(places).toContain(q.start);
      expect(right).toHaveLength(1);
      expect(equal(lengths(right[0]!, q)[q.find], answer)).toBe(true);
      expect(guess(q.start, q).right).toBe(false);
      for (const i of places) if (i !== right[0]) expect(words(guess(i, q).words)).not.toMatch(/\d/);
      expect(goal(q)).not.toMatch(new RegExp(`\\b${text(answer)}\\b`));
    }
  });
  it('says which way it misses', () => {
    expect(guess(4, arrow, true).state).toBe('idle');
    expect(guess(4, arrow).words).toContain('stop inside');
    expect(guess(1, arrow).words).toContain('stick outside');
    expect(guess(7, string).words).toContain('don’t reach');
    expect(guess(9, string).words).toContain('stick out');
    expect(guess(12, circle).words).toContain('stops short');
    expect(guess(14, circle).words).toContain('pokes past');
  });
  it('sends the circle the right way: bigger from 12, smaller from 17', () => {
    expect(guess(12, circle).words).toBe('The arrow stops short of the circle. Try a bigger circle.');
    expect(guess(17, circle).words).toBe('The arrow pokes past the circle. Try a smaller circle.');
  });
  it('points towards the answer from every wrong setting, whatever is asked for', () => {
    const more = { arrow: 'Try a larger arrow.', string: 'Make the string longer.', circle: 'Try a bigger circle.' };
    const less = { arrow: 'Try a smaller arrow.', string: 'Make the string shorter.', circle: 'Try a smaller circle.' };
    for (const q of questions) {
      const places = range(q.low, q.high), answer = places.find((i) => guess(i, q).right)!;
      for (const i of places) if (i !== answer) expect(guess(i, q).words, `${q.find} ${i}`).toContain((i < answer ? more : less)[q.find]);
    }
  });
  it('names the triangle when it is right', () => {
    expect(words(guess(2, arrow).words)).toContain('The arrow is 1 long. Shaded right triangle: half string 3, radius minus arrow 4, radius 5.');
    expect(words(guess(13, circle).words)).toContain('half string 6, radius minus arrow 2 1/2, radius 6 1/2.');
    expect(reading(3, arrow)).toEqual({ label: 'Your arrow:', words: '1¹⁄₂ long', spoken: '1 and 1/2 long' });
    expect(sceneSpoken(3, arrow)).toBe('Circle 10 across, string 6, arrow 1 and 1/2.');
  });
});

describe('the drawing', () => {
  it('stays inside at every setting, and a drag finds the same place', () => {
    for (const q of questions) for (const at of range(q.low, q.high)) {
      const d = drawing(at, q);
      expect(outside([...corners(d.art), ...labels(d.art), d.handle], SIZE), `${q.find} ${at}`).toEqual([]);
      expect(d.art).not.toMatch(BAD);
      expect(guessAt(...d.handle, q)).toBe(at);
      expect(d.art.includes('#ffd98a')).toBe(guess(at, q).right);
    }
    for (const q of questions) for (const far of [-500, 900]) expect([q.low, q.high]).toContain(guessAt(far, far, q));
  });
  it('shows a near miss: at least 5 units of gap one step from the answer', () => {
    for (const q of questions) for (const at of range(q.low, q.high).filter((i) => !guess(i, q).right)) {
      const art = drawing(at, q).art, [, cx, cy, r] = /<circle cx="([^"]*)" cy="([^"]*)" r="([^"]*)"/.exec(art)!.map(Number) as [number, number, number, number];
      const [end] = corners(/<line[^>]*stroke="#2f6e49"[^>]*>/.exec(art)![0]), tip = corners(/<polygon[^>]*fill="#983f10"[^>]*>/.exec(art)![0])[0]!;
      const gap = q.find === 'circle' ? Math.abs(tip[0] - cx - r) : Math.abs(cy - end![1] - Math.sqrt(r * r - (end![0] - cx) ** 2));
      expect(gap, `${q.find} ${at}`).toBeGreaterThan(5);
    }
  });
});

describe('the method', () => {
  const said = (q: typeof arrow) => range(0, STEPS - 1).map((i) => words(method(q, i).caption));
  it('stays inside at every step', () => {
    for (const q of questions) for (const i of range(0, STEPS - 1)) {
      const m = method(q, i);
      expect(outside([...corners(m.art), ...labels(m.art)], ROOM), `${q.find} ${i}`).toEqual([]);
      expect(m.art + m.caption).not.toMatch(BAD);
    }
  });
  it('entry 208: 16 × 4 = 64, root 8, and half of 2', () => {
    const [, root, half] = said(arrow);
    expect(root).toContain('(10 + 6) × (10 − 6) = 16 × 4 = 64. Square root: 8');
    expect(half).toContain('10 − 8 = 2 for two arrows, so one arrow is 1.');
  });
  it('entry 206, second and third parts', () => {
    expect(said(string)[1]).toContain('(5 + 3) × (5 − 3) = 8 × 2 = 16.');
    expect(said(string)[2]).toContain('2 × 4 = 8.');
    expect(said(circle)[1]).toContain('36 ÷ 4 = 9.');
    expect(said(circle)[2]).toContain('9 + 4 = 13. Check: radius 6 1/2 and 2 1/2 have squares 42 1/4 and 6 1/4, differing by 36.');
  });
});
