import { describe, expect, it } from 'vitest';
import { equal, frac, toNumber } from '../maths/fraction.ts';
import { largest, oldRule, rootsNear, sidesOf } from '../maths/four-rods.ts';
import { corners, outside, words } from './drawn.ts';
import { spokenOf } from './show.ts';
import { ROOM, SIZE, STEPS, board, choices, drawing, fuller, goal, guess, isLargest, leanAt, method, otherDiagonal, place, sceneSpoken, shape } from './four-rods.ts';

const [book, tens] = choices as [typeof choices[0] & object, typeof choices[0] & object];
const range = (c: typeof book) => Array.from({ length: c.high - c.low + 1 }, (_, i) => c.low + i);
const said = (at: number, c = book, best = at) => words(guess(at, best, c).words);

describe('the push', () => {
  it('entry 168: opens on 14, 13, 9 and 12, away from the largest area and from the book’s figure', () => {
    expect(sidesOf(book.rods)).toEqual([14, 13, 9, 12]);
    expect(said(book.start)).toBe('The area is about 127.9. No rod can stretch or shrink. Can the area?');
    for (const c of choices) { expect(isLargest(c.start, c)).toBe(false); expect(c.start).not.toBe(0); }
  });
  it('entry 168: 138 with the left rod upright, and the old rule’s number only at the largest', () => {
    expect(guess(book.start, book.start, book, true)).toMatchObject({ right: false, state: 'idle' });
    expect(said(0, book, 1)).toContain('The figure is now 12 high, as in the book, and the area is exactly 138.');
    expect(guess(4, 4, book)).toMatchObject({ right: true, state: 'right' });
    expect(said(4)).toBe('✓ The area is about 140.7, the most these rods can hold. The old rule says √19800, also about 140.7. But it says so for every shape, and all the others hold less.');
    expect(said(0, tens)).toContain('exactly 100');
    expect(sceneSpoken(13, 13, book)).toContain('leans 6 and 1/2 to the right');
  });
  it('has one right place for each set of rods, and it is the fullest', () => {
    for (const c of choices) {
      const right = range(c).filter((at) => guess(at, at, c).right);
      expect(right).toHaveLength(1);
      for (const at of range(c)) {
        expect(fuller(at, right[0]!, c)).toBe(right[0]);
        const s = shape(at, c);
        if (at !== right[0]) expect(equal(rootsNear([s.lowerSquared, s.upperSquared]), rootsNear([oldRule(sidesOf(c.rods))!.product]))).toBe(false);
      }
    }
    expect(equal(largest(book.rods)!.lean, frac(36, 19))).toBe(true);
  });
  it('gives nothing away while the guess is wrong', () => {
    for (const c of choices) for (const at of range(c)) if (!isLargest(at, c)) {
      expect(guess(at, at, c)).toMatchObject({ right: false, state: 'idle' });
      expect(said(at, c) + goal(c)).not.toMatch(/old rule|19800|square/);
    }
  });
  it('remembers the best, and says so', () => {
    expect(said(16, book, 12)).toContain('The most so far is about 127.9. Can it hold more?');
    expect(said(10, book, 10)).toContain('That is the most so far. Can it hold more?');
    expect(fuller(12, 16, book)).toBe(12);
  });
  it('stops where two rods are almost in line', () => {
    expect(said(book.low)).toContain('9 and the 13 are almost in one line');
    expect(said(book.high)).toContain('12 and the 9 are almost in one line');
    expect(said(tens.high, tens)).toContain('almost folded flat');
    for (const c of choices) for (const at of range(c)) expect(shape(at, c).dented).toBe(false);
  });
  it('names every place', () => {
    expect([-1, 0, 12].map((at) => words(place(at)))).toEqual([expect.stringContaining('to the left'), 'stands upright', 'leans 6 to the right']);
    // A screen reader gets each fraction once.
    expect(spokenOf(place(13))).toBe('leans 6 1/2 to the right');
  });
});

describe('the drawing', () => {
  it('stays inside, with real numbers, and keeps every rod its length', () => {
    for (const c of choices) for (const at of range(c)) {
      const d = drawing(at, c.start, c);
      expect(outside([...corners(d.art), d.handle], SIZE), `${c.name}, ${at}`).toEqual([]);
      expect(d.art + guess(at, at, c).words).not.toMatch(/NaN|undefined|Infinity|null/);
      sidesOf(c.rods).forEach((side, i) => { const a = d.corners[i]!, b = d.corners[(i + 1) % 4]!; expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeCloseTo(toNumber(side) * d.k, 6); });
    }
  });
  it('the polygon really has the area that is written', () => {
    for (const c of choices) for (const at of range(c)) {
      const d = drawing(at, at, c), p = d.corners, a = Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % 4]!; return s + x * v - u * y; }, 0)) / 2 / d.k ** 2;
      const s = shape(at, c);
      expect(Math.abs(a - toNumber(rootsNear([s.lowerSquared, s.upperSquared])))).toBeLessThan(0.051);
      expect(d.art).toContain(toNumber(rootsNear([s.lowerSquared, s.upperSquared])).toFixed(1).replace(at === 0 || (c === tens && [12, 16, -12, -16].includes(at)) ? '.0' : '', ''));
    }
  });
  it('reads a dragged corner back, and stops at the ends', () => {
    for (const c of choices) {
      for (const at of range(c)) expect(leanAt(...drawing(at, at, c).handle, c)).toBe(at);
      expect([leanAt(-900, 180, c), leanAt(900, 180, c)]).toEqual([c.low, c.high]);
      expect(outside(corners(board(c)), SIZE)).toEqual([]);
    }
  });
});

describe('the method', () => {
  const all = (c = book) => Array.from({ length: STEPS }, (_, i) => words(method(c, i).caption));
  it('stays inside its drawing, with real numbers', () => {
    for (const c of choices) for (let i = 0; i < STEPS; i++) {
      const m = method(c, i);
      expect(outside(corners(m.art), ROOM), `${c.name}, step ${i}`).toEqual([]);
      expect(m.art + m.caption).not.toMatch(/NaN|undefined|Infinity|null/);
    }
  });
  it('entry 168: 19800, then 138, then 7056 and 84', () => {
    const s = all();
    expect(method(book, 0).art).toContain('10 × 11 × 15 × 12 = 19800');
    expect(s[0]).toContain('√19800, about 140.7');
    expect(s[1]).toContain('Together they make 138');
    expect(s[3]).toContain('7 × 8 × 6 × 21 = 7056, and its root is 84, exactly');
    expect(s[4]).toContain('84 + 54 = 138');
  });
  it('entries 169 and 170: one diagonal shrinks and the other grows, and the figure says the same as the caption', () => {
    expect(all()[2]).toContain('shrinks from about 18.4 to about 13.1. The other two move apart, so the dashed one grows from 15 to about 19.6. The sides are the same, but the area has gone from 138 to about 127.9');
    for (const c of choices) for (const n of words(method(c, 2).caption).match(/\d+\.\d/g)!) expect(method(c, 2).art).toContain(n);
    for (const at of [0, 12]) {
      const p = drawing(at, at, book), far = Math.hypot(p.corners[0]![0] - p.corners[2]![0], p.corners[0]![1] - p.corners[2]![1]) / p.k;
      expect(Number(otherDiagonal(shape(at, book)).number)).toBeCloseTo(far, 1);
    }
  });
});
