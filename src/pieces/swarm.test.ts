import { describe, expect, it } from 'vitest';
import { floor, toNumber } from '../maths/fraction.ts';
import { SPENT, lotuses, purse, scaled } from '../maths/suppose-a-number.ts';
import { spot } from './scene.ts';
import * as first from './swarm.ts';
import { corners, outside, words } from './drawn.ts';

const sensible = (s: string) => expect(s).not.toMatch(/NaN|undefined|Infinity|null/);
const flowers = (svg: string) => [...svg.matchAll(/<use [^>]*x="([^"]+)" y="([^"]+)"/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
const contrastBoth: readonly first.ContrastWhich[] = ['lotuses', 'purse'];
const contrastSlid = (w: first.ContrastWhich) => Array.from({ length: first.CONTRAST_NOTCHES }, (_, i) => (i + 1) * first.contrastProblems[w].notch);
const contrastEvery = contrastBoth.flatMap((which) => first.contrastProblems[which].wants.flatMap((want) => [...contrastSlid(which), ...first.contrastOdd].map((trial) => ({ which, want, trial }))));

describe('the swarm of entry 54', () => {
  it('opens on the book’s supposed 30: 6, 10, 12, and 2 left; the answer is 15', () => {
    const g = first.guess(30, 1, true);
    expect(g.counts).toEqual({ fifth: '6', third: '10', triple: '12', left: '2' });
    expect(g.verdict.right).toBe(false);
    expect(g.verdict.state).toBe('idle');
    expect(words(g.steps[3]!)).toContain('1 × 30 = 30. Divide by what your guess left (2): 30 ÷ 2 = 15 bees');
    expect(first.swarmSpoken(30)).toContain('6 on Kadamba, 10 on Silindhri, 12 on Kutaja, and 2 in the air');
    expect(first.swarmSpoken(1)).not.toMatch(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉⁄]/);
  });
  it('says yes only to the true swarm, and warns when bees are cut', () => {
    for (const want of [1, 2, 3, 4]) for (let n = 1; n <= first.MOST; n++) {
      const g = first.guess(n, want);
      expect(g.verdict.right).toBe(n === 15 * want);
      expect(g.verdict.state).toBe(n === 15 * want ? 'right' : 'wrong');
      expect(g.verdict.words.includes('splits some bees into parts')).toBe(n % 15 !== 0);
      [g.verdict.words, ...g.steps, ...Object.values(g.counts)].forEach(sensible);
    }
  });
});

describe('of the whole vs of the rest (entries 52 and 53)', () => {
  it('entry 52 is right at 120, and entry 53 at 540', () => {
    expect(first.contrastGuess('lotuses', 120, 6).right).toBe(true);
    expect(first.contrastGuess('purse', 540, 63).right).toBe(true);
    expect(first.contrastGuess('lotuses', 240, 6, true).state).toBe('idle');
    expect(words(first.contrastGuess('lotuses', 240, 6).words)).toBe('A heap of 240 flowers leaves 12 (twice the 6 you need). Try a smaller heap, or scale it below.');
    expect(words(first.contrastGuess('lotuses', 1, 6).words)).toContain('A heap of 1 flower leaves  1/20 (far less than 6). Even this tiny guess scales cleanly below.');
    expect(words(first.contrastGuess('purse', 360, 63).words)).toBe('A purse of 360 nishkas brings home 42 ( 2/3 of the 63 you need). Try a bigger purse, or scale it below.');
    expect(first.contrastSpoken('lotuses', 1)).not.toMatch(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉⁄]/);
    expect(first.contrastSpoken('purse', 1)).not.toMatch(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉⁄]/);
  });
  it('has one right place on the slider for every question, never opens on it, and never gives away the answer', () => {
    for (const which of contrastBoth) for (const want of first.contrastProblems[which].wants) {
      const right = contrastSlid(which).filter((t) => first.contrastGuess(which, t, want).right);
      expect(right).toEqual([toNumber(scaled(want, 1, (x) => which === 'lotuses' ? lotuses(x).left : purse(x).left).answer)]);
      expect(right[0]).not.toBe(first.contrastProblems[which].first * first.contrastProblems[which].notch);
    }
    for (const { which, want, trial } of contrastEvery) if (!first.contrastGuess(which, trial, want).right) {
      const answer = first.contrastMethod(which, trial, want)[2]!.caption.match(/<b>(\d+)<\/b>\.$/)![1]!;
      expect(words(first.contrastGuess(which, trial, want).words + first.contrastGoal(which, want)).split(/\D+/)).not.toContain(answer);
    }
  });
  it('draws lotuses in 60 squares and shrinking purse bars inside the frame at every setting', () => {
    expect(first.contrastTrays.reduce((t, x) => t + x.squares, 0)).toBe(60);
    for (const t of first.contrastTrays) expect(toNumber(lotuses(60)[t.key])).toBe(t.squares);
    const digits = (s: string) => [...s].map((c) => { const at = Math.max('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c), '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)); return at < 0 ? '/' : String(at); }).join('');
    expect(first.CONTRAST_STOPS.map((s) => digits(s.part))).toEqual(['1/2', '2/9', '1/4', '6/10']);
    first.CONTRAST_STOPS.forEach((s, i) => { const [n, d] = digits(s.part).split('/').map(Number); expect(n! / d!).toBe(toNumber(SPENT[i]!)); });
    const bars = [...first.contrastDrawing('purse', 360, 63).matchAll(/<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="32"/g)].map((m) => Number(m[3]));
    expect(bars).toHaveLength(8);
    for (const i of [0, 2, 4]) expect(bars[i + 2]! + bars[i + 3]!).toBeCloseTo(bars[i]!, 9);
    for (const { which, want, trial } of contrastEvery) {
      const art = first.contrastDrawing(which, trial, want);
      expect(outside([...corners(art), ...flowers(art).flatMap(([x, y]) => [[x - 6, y - 5], [x + 6, y + 5]] as const)], first.CONTRAST_SIZE)).toEqual([]);
      sensible(art + first.contrastGuess(which, trial, want).words + first.contrastSpoken(which, trial) + first.contrastTrialWords(which, trial));
    }
  });
  it('scales any trial to the same answer in the method, inside its frame', () => {
    for (const { which, want, trial } of contrastEvery) {
      const steps = first.contrastMethod(which, trial, want), answer = first.contrastMethod(which, 1, want)[2]!.caption.match(/<b>(\d+)<\/b>\.$/)![1]!;
      expect(steps[2]!.caption).toContain(`= <b>${answer}</b>.`);
      for (const [at, s] of steps.entries()) {
        expect(outside(corners(s.art), { ...first.CONTRAST_FIGURE, h: first.contrastHigh(at) })).toEqual([]);
        sensible(s.art + s.caption);
      }
    }
  });
});

describe('the bees', () => {
  it('entry 54: there are enough of them, and they stay in the drawing', () => {
    const all = Array.from({ length: first.MOST }, (_, i) => first.guess(i + 1, 1).bees);
    for (const bees of all) {
      expect(bees.reduce((t, b) => t + floor(b), 0)).toBeLessThanOrEqual(first.MOST);
      bees.forEach((count, i) => {
        const at = Array.from({ length: floor(count) + 1 }, (_, k) => spot(first.places[i]!, k));
        expect(outside(at.map((p) => [p.x, p.y]), { x: 0, y: 0, w: 400, h: 290 })).toEqual([]);
      });
    }
  });
});
