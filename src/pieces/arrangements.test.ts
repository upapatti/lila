import { describe, expect, it } from 'vitest';
import { addAll } from '../maths/arrangements.ts';
import { FIG, HIGH, OWN_WRONG, WIDE, afterSwap, colX, colour, drawing, goal, inColumn, inWords, judge, method, numbersOf, opening, over, playable, read, sets, swap, tileStyle } from './arrangements.ts';
import { corners, outside, words } from './drawn.ts';

const three = [3, 9, 8], pairs = [2, 2, 1, 1];
/** Every set that the piece can show. */
const every: number[][] = [three, pairs];
for (let a = 1; a < 10; a++) for (let b = 1; b < 10; b++) for (let c = 1; c < 10; c++) if (playable([a, b, c])) every.push([a, b, c]);

describe('the tiles', () => {
  it('open on Bhaskara’s digits, each set ready to play', () => {
    expect(sets.map((s) => s.tiles)).toEqual([three, pairs, [6, 2, 5]]);
    for (const s of sets) expect(playable(s.tiles)).toBe(true);
  });
  it('take only digits from 1 to 9 that are not all the same', () => {
    for (const t of [[0, 1, 2], [10, 1, 2], [1.5, 1, 2], [NaN, 1, 2], [4, 4, 4]]) expect(playable(t)).toBe(false);
    expect(playable([4, 4, 5])).toBe(true);
    expect(OWN_WRONG).toContain('1 to 9');
  });
  it('swap two at a time and reach every number', () => {
    expect(swap(three, 0, 2)).toEqual([8, 9, 3]);
    for (const t of every) {
      const seen = new Set([read(t)]), next = [t];
      while (next.length) { const now = next.pop()!; for (let a = 0; a < t.length; a++) for (let b = 0; b < a; b++) { const s = swap(now, a, b); if (!seen.has(read(s))) { seen.add(read(s)); next.push(s); } } }
      expect([...seen].sort()).toEqual(numbersOf(t));
    }
  });
  it('look the same when they are alike', () => {
    const s = swap(pairs, 0, 1);
    expect(s.map((_, i) => tileStyle(s, i))).toEqual(pairs.map((_, i) => tileStyle(pairs, i)));
    expect(drawing(s, new Set(['2211']), false)).toBe(drawing(pairs, new Set(['2211']), false));
    expect(new Set(three.map((d) => colour(three, d))).size).toBe(3);
  });
  it('are dropped on the nearest place', () => {
    for (const p of [3, 4]) for (let i = 0; i < p; i++) for (const off of [-30, 0, 30]) expect(over(p, colX(p, i) + off)).toBe(i);
    expect([over(3, -500), over(3, 900)]).toEqual([0, 2]);
  });
});

describe('what is said', () => {
  it('says what is left to do', () => {
    expect(goal('add', 6)).toContain('all 6 numbers');
    expect(opening(three)).toBe('The tiles read 398, so that number is on the first leaf. There are more to find.');
    expect(afterSwap([9, 3, 8], 0, 1, new Set(['398']))).toBe('938 is new. There are more to find.');
    expect(afterSwap([9, 3, 8], 0, 1, new Set(['398', '938']))).toBe('938 is already on its leaf. There are more to find.');
    const all = new Set(numbersOf(three));
    expect(afterSwap([9, 3, 8], 0, 1, all)).toBe('938 is already on its leaf. All 6 are there. What do all 6 add up to?');
    all.delete('938');
    expect(afterSwap([9, 3, 8], 0, 1, all)).toContain('that is all 6');
  });
  it('doesn’t say how many there are until all are found', () => {
    for (const t of every) {
      const all = numbersOf(t), most = new Set(all.slice(1)), some = new Set([all[0]!]), now = [...all[0]!].map(Number);
      const said = [goal('find', all.length), opening(t), inWords(t, most, false), afterSwap(now, 0, 1, some)].join(' ').replace(/\b\d{3,}\b|two \ds/g, '');
      expect(said).not.toMatch(/\d/);
      expect(inWords(t, new Set(all), false)).toContain(`all ${all.length}.`);
      expect(drawing(t, most, false).match(/stroke-dasharray/g)).toHaveLength(1);
    }
  });
  it('explains a swap of like tiles', () => expect(afterSwap(pairs, 0, 1, new Set(['2211']))).toBe('You swapped two 2s, and the tiles still read 2211. Like tiles give no new number. There are more to find.'));
  it('judges the sum, and never gives it away', () => {
    expect(judge(three, 4440)).toEqual({ right: true, state: 'right', words: '✓ Solved! Yes, 4440. Every column has two 3s, two 9s and two 8s, so every column adds up to 40.' });
    expect(judge(pairs, 9999).words).toContain('three 2s and three 1s');
    for (const t of every) {
      const { sum, column } = addAll(t)!;
      expect(judge(t, Number(sum)).right).toBe(true);
      expect(sum).toBeLessThanOrEqual(99999n);
      for (const g of [1, 40, 120, Number(column), Number(column) * t.length, Number(sum) - 1, Number(sum) + 1]) if (BigInt(g) !== sum) { const told = judge(t, g); expect(told.right).toBe(false); expect(told.words).not.toContain(String(sum)); }
    }
    expect(judge(three, 40).words).toContain('one column');
    expect(judge(three, 120).words).toContain('all the digits');
    expect([judge(three, 4439).words, judge(three, 4441).words].map((w) => /small|large/.exec(w)![0])).toEqual(['small', 'large']);
  });
  it('says one digit without an s', () => expect(inColumn([4, 7, 7])).toBe('one 4 and two 7s'));
  it('hides the sum until it is found', () => {
    for (const t of every) {
      const all = new Set(numbersOf(t)), { sum } = addAll(t)!;
      expect(words(drawing(t, all, false))).not.toContain(String(sum));
      expect(drawing(t, all, true)).toContain(`All together: ${sum}.`);
      expect(inWords(t, all, false)).not.toContain(String(sum));
      expect(inWords(t, all, true)).toContain(String(sum));
    }
  });
});

describe('the drawings', () => {
  it('stay inside for every set, empty and full', () => {
    for (const t of every) {
      for (const found of [new Set([read(t)]), new Set(numbersOf(t))]) for (const solved of [false, true]) expect(outside(corners(drawing(t, found, solved)), { x: 0, y: 0, w: WIDE, h: HIGH })).toEqual([]);
      for (const s of method(t)) { expect(outside(corners(s.art), FIG)).toEqual([]); expect(s.art + s.caption).not.toMatch(/undefined|NaN/); }
      for (let i = 0; i < t.length; i++) expect(tileStyle(t, i)).not.toMatch(/undefined|NaN/);
    }
  });
  it('show the leaves found and one empty one, until all are found', () => {
    expect(drawing(three, new Set(['398']), false).match(/stroke-dasharray/g)).toHaveLength(1);
    expect(drawing(three, new Set(numbersOf(three)), false)).not.toContain('stroke-dasharray');
  });
});

describe('the method', () => {
  it('follows entry 268 with its numbers', () => {
    const c = method(three).map((s) => words(s.caption));
    expect(c).toHaveLength(4);
    expect(c[0]).toContain('That leaves 2 for the next place, then 1. So there are 3 × 2 × 1 = 6 numbers. Bhāskara multiplies upwards, 1 × 2 × 3.');
    expect(c[1]).toContain('6 × 20 ÷ 3 = 40');
    expect(c[3]).toContain('40 hundreds, 40 tens and 40 ones');
    expect(c[3]).toContain('4440');
  });
  it('takes out the repeats for entry 271', () => {
    const c = method(pairs).map((s) => words(s.caption));
    expect(c).toHaveLength(5);
    expect(c[0]).toContain('3 for the next place, then 2, then 1. So there are 4 × 3 × 2 × 1 = 24 orders');
    expect(c[1]).toContain('The two 2s have 1 × 2 = 2 orders and the two 1s have 1 × 2 = 2 orders, so each number turns up 4 times. That leaves 24 ÷ 4 = 6 numbers.');
    expect(c[2]).toContain('6 × 6 ÷ 4 = 9');
    expect(c[4]).toContain('9999');
  });
});
