import { describe, expect, it } from 'vitest';
import { frac } from '../maths/fraction.ts';
import { corners, outside, words } from './drawn.ts';
import { DONE, LARGEST, SIZE, STAYS, TRY, VIEW, barWords, bars, decimal, drawing, goal, guesses, inWords, judge, method, sizes, told, waiting } from './zero.ts';

const broken = /NaN|undefined|Infinity|null/, tries = Array.from({ length: TRY.max }, (_, i) => i + 1), settings = sizes.map((_, i) => i);
const seen = (svg: string) => [...svg.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1]);

describe('the puzzle', () => {
  it('stays inside the drawing for every number at every step', () => {
    for (const n of tries) for (let at = 0; at <= DONE; at++) {
      const art = drawing(n, at);
      expect(art).not.toMatch(broken);
      expect(outside(corners(art), SIZE)).toEqual([]);
      expect(inWords(n, at)).not.toMatch(broken);
    }
  });
  it('is right for 14 alone (entry 46), and doesn’t open on it', () => {
    expect(tries.filter((n) => judge(n).right)).toEqual([14]);
    expect(TRY.start).toBe(4);
    expect(words(judge(14).words)).toBe('Yes, 14. With its half it is 21, and 3 times that is 63. One zero multiplies and one divides, so both are struck out.');
  });
  it('says how a wrong number ends (4 ends as 18: Taylor 1816, page 30)', () => {
    expect(judge(4).words).toContain('4 ends as 18. That is too small.');
    expect(judge(15).words).toContain('That is too large.');
  });
  it('shows no end and no answer before the number is sent', () => {
    for (const n of tries) expect(seen(drawing(n, 0)).filter((s) => s === '?')).toHaveLength(4);
    expect(`${goal} ${waiting(4)} ${seen(drawing(4, DONE)).join(' ')} ${judge(4).words}`).not.toMatch(/\b14\b/);
  });
  it('writes the kept zero on each leaf, and strikes both out only at the end', () => {
    expect(seen(drawing(14, DONE))).toEqual(['start', '14', '× 0', '14', '×', '0', 'kept beside it', '+ its half', '21', '×', '0', '× 3', '63', '×', '0', '÷ 0', '63', '×', '0', '÷', '0', 'is 63']);
    expect(drawing(14, 4)).not.toContain('<line');
    expect(drawing(14, DONE)).toContain('<line');
  });
  it('explains both ways to 14', () => {
    const said = method().map(words).join(' ');
    expect(said).toContain('times that is 4 1/2');
    expect(said).toContain('63 ÷ 4 1/2 = 14');
    expect(said).toContain('21 − 7 = 14');
  });
});

describe('the small number', () => {
  it('stays inside the drawing at every setting', () => {
    for (const at of settings) {
      expect(bars(at)).not.toMatch(broken);
      expect(outside(corners(bars(at)), VIEW)).toEqual([]);
      expect(barWords(at)).not.toMatch(broken);
    }
  });
  it('ends as 18 for every z but 0, while 10 ÷ z grows', () => {
    const tens = settings.slice(1).map((at) => { expect(barWords(at)).toContain('Divided by z, the red bar: 18.'); return /green bar: ([\d,]+)\./.exec(barWords(at))![1]; });
    expect(tens).toEqual(['100,000', '10,000', '1,000', '100', '20']);
    expect(barWords(0)).toBe('With z = 0. Start 4. Times z: 0. With its half: 0. Times 3: 0. Divided by z, the red bar: no value today. And 10 divided by z, the green bar: no value today. The dashed outlines show 4, 6, 18, the lengths without × z.');
  });
  it('draws the bars to scale, the last one always the same', () => {
    const wide = (at: number) => [...bars(at).matchAll(/<rect x="98" y="[^"]*" width="([^"]*)" height="22" fill="#/g)].map((m) => Number(m[1]));
    expect(wide(5)).toEqual([50, 25, 37.5, 112.5, 225, 250]);
    expect(wide(3)).toEqual([50, 0.5, 0.75, 2.25, 225]);
    expect(wide(0)).toEqual([50, 0, 0, 0]);
  });
  it('doesn’t say what happens before a guess and a move', () => {
    expect(told(null, LARGEST).words + told(0, LARGEST).words).not.toMatch(/18|stays|same/);
    for (const g of guesses.keys()) for (const at of settings) {
      const t = told(g, at);
      expect(t.right).toBe(g === STAYS && at > 0 && at < LARGEST);
      expect(t.words).not.toMatch(broken);
    }
  });
  it('writes exact decimals, and refuses thirds', () => {
    expect([frac(6, 100), frac(18, 10000), 100000, 1000, frac(12346, 1000), 0].map(decimal)).toEqual(['0.06', '0.0018', '100,000', '1,000', '12.346', '0']);
    expect(() => decimal(frac(1, 3))).toThrow(RangeError);
  });
});
