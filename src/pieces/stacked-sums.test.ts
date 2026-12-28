import { describe, expect, it } from 'vitest';
import { corners, outside, words } from './drawn.ts';
import { FAR, FIRST, MOST, OVER, ROOM, SCENE, SIZE, START, STEPS, blockDrawing, blockGuess, drawing, gapAt, guess, method, piles, said, sizes, sumSteps } from './stacked-sums.ts';

const gaps = Array.from({ length: FAR - OVER + 1 }, (_, i) => OVER + i), counts = Array.from({ length: MOST }, (_, i) => i + 1), steps = Array.from({ length: STEPS }, (_, i) => i);
const all = [1, 2, 3, ...sizes];

describe('two staircases', () => {
  it('opens calmly', () => {
    for (const n of sizes) { const g = guess(n, START, true); expect(g).toEqual({ right: false, state: 'idle', words: 'The two staircases are 5 columns apart. Together they can make one rectangle.' }); }
  });
  it('starts on the numbers of entry 116, but not on the answer', () => {
    expect(FIRST).toBe(9);
    for (const n of sizes) { const g = guess(n, START); expect(g.right).toBe(false); expect(g.words).not.toMatch(/45|21|15/); }
  });
  it('stays inside the drawing', () => {
    for (const n of all) for (const gap of gaps) {
      const d = drawing(n, gap);
      expect(outside([...corners(d.art), d.handle], SIZE)).toEqual([]);
    }
  });
  it('is right in one place only, and says the sum there', () => {
    for (const n of sizes) expect(gaps.filter((g) => guess(n, g).right)).toEqual([0]);
    expect(words(guess(9, 0).words)).toContain('9 × 10 = 90 squares. Every column is full, because 9 stands over 1, 8 over 2, and so on: always 10. One staircase is half of it, so 1 to 9 add up to 45.');
  });
  it('shows a near miss as a gap, away from the handle', () => {
    for (const n of sizes) {
      const { art, handle } = drawing(n, 1), gap = [...art.matchAll(/<rect x="([\d.]+)" y="([\d.]+)"[^>]*data-gap/g)];
      expect(gap.length).toBe(n - 1);
      for (const [, x, y] of gap) expect(Math.hypot(Number(x) - handle[0], Number(y) - handle[1])).toBeGreaterThan(10);
    }
    expect(drawing(9, 0).art).not.toContain('data-gap');
  });
  it('reads a dragged handle back', () => {
    for (const n of sizes) { for (const g of gaps) expect(gapAt(n, drawing(n, g).handle[0])).toBe(g); expect([gapAt(n, -999), gapAt(n, 999)]).toEqual([FAR, OVER]); }
  });
  it('minds its plurals', () => {
    expect([said(1), said(2), said(0), said(-1)]).toEqual(['1 column apart', '2 columns apart', 'just touching', 'overlapping']);
    for (const n of sizes) for (const g of gaps) expect(guess(n, g).words).not.toMatch(/\b1 columns|[2-9] column /);
  });
  it('gives the steps of the rule', () => expect(sumSteps(9).map(words).join(' ')).toMatch(/9 ÷ 2 = 4.*9 \+ 1 = 10.*× 10 = 45/));
});

describe('six piles', () => {
  it('opens calmly', () => {
    for (const n of sizes) expect(blockGuess(n, 1, true)).toEqual({ right: false, state: 'idle', words: 'The block has 1 pile of 6 so far. The first pile stands on the floor.' });
  });
  it('stays inside the drawing', () => {
    for (const n of all) for (const c of counts) expect(outside(corners(blockDrawing(n, c)), SCENE)).toEqual([]);
    for (const n of all) for (const s of steps) expect(outside(corners(method(n, s).art), ROOM)).toEqual([]);
  });
  it('is full at six and at no other number, and says nothing of the answer before', () => {
    for (const n of sizes) {
      expect(counts.filter((c) => blockGuess(n, c).right)).toEqual([6]);
      for (const c of counts) if (c !== 6) expect(blockGuess(n, c).words).not.toMatch(/\d{2}/);
    }
    expect(words(blockGuess(9, 6).words)).toContain('9 × 10 × 11 = 990 places');
    expect(words(blockGuess(9, 6).words)).toContain('a sixth: 165 bricks');
  });
  it('draws something new with every pile', () => { for (const n of sizes) expect(new Set(counts.map((c) => blockDrawing(n, c))).size).toBe(MOST); });
  it('goes through the numbers of the rule', () => {
    expect(steps.map((s) => words(method(9, s).caption)).join(' ')).toMatch(/first sum, 45.*2 × 45 = 90.*9 \+ 2 = 11.*45 × 11 = 495.*495 ÷ 3 = 165/);
    expect(steps.map((s) => words(method(5, s).caption)).join(' ')).toMatch(/15 × 7 = 105.*105 ÷ 3 = 35/);
  });
  it('minds its plurals', () => { expect([piles(1), piles(2)]).toEqual(['1 pile', '2 piles']); });
});
