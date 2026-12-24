import { describe, expect, it } from 'vitest';
import { equal, frac } from '../maths/fraction.ts';
import { backwards, forwards, undo } from '../maths/working-backwards.ts';
import { corners, outside, words } from './drawn.ts';
import { BAR, type Chain, bar, chains, checked, choices, drawing, goal, inWords, judge, label, lineOf, method, question } from './working-backwards.ts';

const book = chains[0]!, broken = /NaN|undefined|Infinity|null/;
const ends = (c: Chain) => (c.ends ? Array.from({ length: c.ends[1] - c.ends[0] + 1 }, (_, i) => c.ends![0] + i) : [c.end]);
const every = chains.flatMap((c) => ends(c).map((end) => ({ c, end, line: lineOf(c, end) })));
const right = (c: Chain, at: number, line = lineOf(c, c.end)) => {
  const s = c.steps[at - 1]!;
  return words(judge(s, undo(s)!, line[at]!).words);
};

describe('the choices', () => {
  it('have three different buttons and exactly one right, at every step of every chain and ending', () => {
    for (const { c, line } of every) c.steps.forEach((s, i) => {
      const three = choices(s, i + 1), told = three.map((o) => judge(s, o.step, line[i + 1]!));
      expect(new Set(three.map((o) => o.words)).size).toBe(3);
      expect(told.filter((t) => t.right)).toHaveLength(1);
      expect(three[told.findIndex((t) => t.right)]!.step).toEqual(undo(s));
      expect(told.map((t) => t.words).join()).not.toMatch(broken);
    });
  });
  it('entry 49: offers the tempting third and three quarters', () => {
    const said = (at: number) => choices(book.steps[at - 1]!, at).map((o) => words(o.words)).sort();
    expect(said(9)).toEqual(['× 10', '÷ 10', '− 10'].sort());
    expect(said(4)).toEqual(['+  1/2 of it', '+  1/3 of it', '+  2/3 of it']);
    expect(said(2)).toEqual(['−  1/4 of it', '−  3/4 of it', '−  3/7 of it']);
  });
  it('note 1 to 49: 14 and its half 7 is 21, and 63 from 147 leaves 84', () => {
    expect(right(book, 9)).toBe('Yes. 2 × 10 = 20.');
    expect(right(book, 7)).toBe('Yes. 12 × 12 = 144.');
    expect(right(book, 5)).toBe('Yes. The root of 196 is 14.');
    expect(right(book, 4)).toBe('Yes. The 14 that is left is 2 of 3 equal parts. The part that went is  1/2 of what is left, which is 7. So 14 + 7 = 21.');
    expect(right(book, 2)).toBe('Yes. The 147 is 7 equal parts: the 4 it had, and 3 more. Those 3 are  3/7 of what is there now, which is 63. So 147 − 63 = 84.');
  });
  it('says why a wrong one fails', () => {
    const wrong = (at: number, i: number) => words(judge(book.steps[at - 1]!, choices(book.steps[at - 1]!, at).filter((o) => o.words !== '' && !judge(book.steps[at - 1]!, o.step, lineOf(book, 2)[at]!).right)[i]!.step, lineOf(book, 2)[at]!).words);
    expect(wrong(9, 0)).toBe('Not that one. That does the same step again. Check it: 2 ÷ 10 =  1/5, but then  1/5 ÷ 10 =  1/50, not 2.');
    expect(wrong(4, 0)).toContain('The  1/3 was of the number before, which was bigger than 14.');
    expect(wrong(4, 0)).toContain('14 +  1/3 of 14 = 18 2/3, but then 18 2/3 −  1/3 of 18 2/3 = 12 4/9, not 14.');
    expect(wrong(7, 0)).toBe('Not that one. That does the same step again. And 12 has no exact root.');
    expect(wrong(7, 1)).toContain('12 × 2 = 24, and the root of that is not 12.');
  });
});

describe('the words', () => {
  it('start with the goal and end with a check', () => {
    expect(goal(book, 2)).toBe('Nine steps turned a hidden number into 2. Undo them, last one first.');
    const line = lineOf(book, 2);
    expect(words(question(book, line, 9))).toBe('Step 9 was ÷ 10, and it gave 2. What undoes it?');
    expect(words(checked(book, line))).toContain('28 × 3 = 84. 84 +  3/4 of 84 = 147. 147 ÷ 7 = 21. 21 −  1/3 of 21 = 14. 14 × 14 = 196. 196 − 52 = 144. The root of 144 is 12. 12 + 8 = 20. 20 ÷ 10 = 2.');
    expect(words(checked(book, line))).toContain('It ends as 2, so 28 is right.');
  });
  it('do not give away a number that is not found yet', () => {
    const line = lineOf(book, 2);
    for (let at = 1; at <= 9; at++) {
      const seen = `${question(book, line, at)} ${inWords(book, line, at)} ${drawing(book, line, at).art.replace(/<[^>]*>/g, ' ')}`;
      expect(words(seen).match(/\b28\b/)).toBeNull();
    }
    expect(drawing(book, line, 0).art).toContain('>28<');
  });
  it('writes the steps', () => expect(book.steps.map((s) => label(s))).toEqual(['× 3', '+ ³⁄₄ of it', '÷ 7', '− ¹⁄₃ of it', 'square', '− 52', 'root', '+ 8', '÷ 10']));
});

describe('our chains', () => {
  it('give whole numbers above zero for every ending, and run back to it', () => {
    for (const { c, end, line } of every) {
      expect(line.every((x) => x.d === 1n && x.n > 0n)).toBe(true);
      expect(equal(forwards(c.steps, line[0]!)!.at(-1)!, end)).toBe(true);
    }
  });
  it('refuses an ending that no number gives', () => {
    expect(backwards(book.steps, 3)).toBeNull();
    expect(() => lineOf(book, 3)).toThrow(RangeError);
  });
});

describe('the drawings', () => {
  it('stay inside, with every step undone or not, and every pot lit', () => {
    for (const { c, line } of every) for (let at = 0; at <= c.steps.length; at++) for (let lit = -1; lit < line.length; lit++) {
      const d = drawing(c, line, at, lit);
      expect(outside(corners(d.art), { x: 0, y: 0, w: d.w, h: d.h })).toEqual([]);
      expect(d.art).not.toMatch(broken);
    }
  });
  it('show a bar for the two kinds of part and for nothing else, inside its box', () => {
    for (const { c, line } of every) c.steps.forEach((s, i) => {
      for (const open of [true, false]) {
        const art = bar(s, line[i + 1]!, open);
        expect(art !== '').toBe('part' in s);
        expect(outside(corners(art), BAR)).toEqual([]);
        expect(art).not.toMatch(broken);
      }
    });
    expect(bar(book.steps[3]!, frac(14), true).match(/<rect/g)).toHaveLength(3);
    expect(bar(book.steps[1]!, frac(147), true).match(/>21</g)).toHaveLength(7);
    expect(bar(book.steps[3]!, frac(14), false)).not.toContain('>7<');
  });
  it('the method goes from the last step to the first', () => {
    const m = method(book, lineOf(book, 2)).map((x) => words(x.words));
    expect(m[0]).toBe('÷ 10 becomes × 10. 2 × 10 = 20.');
    expect(m[5]).toBe('−  1/3 of it becomes +  1/2 of it. The top number stays 1. The bottom one, 3, less 1 is 2. 14 +  1/2 of 14 = 21.');
    expect(m[7]).toContain('The top number stays 3. The bottom one, 4, plus 3 is 7. 147 −  3/7 of 147 = 84.');
    expect(m[8]).toBe('× 3 becomes ÷ 3. 84 ÷ 3 = 28.');
  });
});
