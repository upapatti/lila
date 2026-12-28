import { describe, expect, it } from 'vitest';
import { toNumber } from '../maths/fraction.ts';
import { prices, remainders } from '../maths/gems.ts';
import { corners, outside, words } from './drawn.ts';
import { FIGURE, FIRST, MOST, SIZE, STEPS, type Stage, asked, button, drawing, goal, guess, method, nextStage, open, sets, spoken } from './gems.ts';

const right = (stocks: readonly number[]) => { const left = remainders(stocks)!; return prices(left, left[2]!).map(toNumber); };
const start = [FIRST, FIRST, 1, FIRST];
const broken = /NaN|undefined|Infinity|null/;

const stages: readonly Stage[] = ['start', 'given', 'aside', 'back'];
const singular = /\b1 (more )?(rubies|sapphires|pearls|diamonds)|([02-9]|\d\d) (more )?(ruby|sapphire|pearl|diamond)\b/;

describe('the guess', () => {
  it('goes from the gifts to the sets aside, and then to and fro', () => {
    expect(nextStage.start).toBe('given');
    expect(nextStage.given).toBe('aside');
    expect([nextStage.aside, nextStage.back]).toEqual(['back', 'aside']);
    expect(stages.map(open)).toEqual([false, false, true, true]);
    expect(button.given).toBe('Set the four sets aside');
  });
  it('entry 100: is right at 24, 16, 1 and 96, with 96 left and 233 in all', () => {
    expect(right(sets[0]!)).toEqual([24, 16, 1, 96]);
    expect(guess(sets[0]!, 'aside', [24, 16, 1, 96])).toEqual({ right: true, state: 'right', words: '✓ Solved! Equal! The 4 rubies together are worth <b>96</b>, and so are the 6 sapphires, the 96 pearls and the 1 diamond. Put the sets back, and the whole stocks are equal too.' });
    expect(words(guess(sets[0]!, 'back', [24, 16, 1, 96]).words)).toBe('✓ Solved! Equal! Each whole stock is worth 233: 137 for the set, and 96 for what is left.');
    expect(words(guess(sets[1]!, 'aside', [36, 3, 1, 9]).words)).toContain('The 1 ruby is worth 36, and so are the 12 sapphires, the 36 pearls and the 4 diamonds.');
  });
  it('has one right answer in the fields for every set, and never opens there or on two equal bars', () => {
    for (const s of sets) {
      const p = right(s);
      expect(p[2]).toBe(1);
      expect(guess(s, 'aside', start).right).toBe(false);
      expect(new Set(remainders(s)!.map((n, k) => n * start[k]!)).size).toBe(4);
      for (const k of asked) {
        const fits = Array.from({ length: MOST }, (_, i) => i + 1).filter((x) => guess(s, 'aside', p.map((y, i) => (i === k ? x : y))).right);
        expect(fits).toEqual([p[k]]);
      }
    }
  });
  it('gives the reasoning only after a wrong try, one gem at a time', () => {
    const say = (p: number[], tried: boolean) => words(guess(sets[0]!, 'aside', p, { tried }).words);
    expect(say(start, false)).not.toMatch(/\d/);
    expect(say(start, true)).toBe('Not equal yet. 4 rubies must be worth as much as 96 pearls. At your price they come to 40.');
    expect(say([24, 10, 1, 10], true)).toContain('6 sapphires must be worth as much as 96 pearls. At your price they come to 60.');
    expect(say([24, 16, 1, 10], true)).toContain('1 diamond must be worth as much as 96 pearls. At your price it comes to 10.');
  });
  it('says so when a price is not usable, even if the last prices were right', () => {
    const g = guess(sets[0]!, 'aside', right(sets[0]!), { valid: false });
    expect([g.right, g.words]).toEqual([false, 'Each price must be a whole number from 1 to 100. The bars still show the last good prices.']);
  });
  it('gives no price away before the sets are aside', () => {
    for (const stage of ['start', 'given'] as const) { const g = guess(sets[0]!, stage, right(sets[0]!)); expect(g.right || /\d/.test(g.words + goal(stage))).toBe(false); }
  });
  it('writes one gem and many', () => {
    expect(spoken(sets[0]!, 'given', start)).toContain('Jeweller 4 has 1 of each, and 1 more diamond, worth 41.');
    expect(spoken(sets[0]!, 'aside', start)).toContain('Jeweller 1 has 4 rubies left, worth 40.');
    expect(spoken(sets[0]!, 'start', start)).toContain('Jeweller 1 has 8 rubies.');
    for (const s of sets) for (const stage of stages) for (const p of [start, right(s)])
      expect(spoken(s, stage, p) + words(guess(s, stage, p, { tried: true }).words) + drawing(s, stage, p) + method(s).map((m) => m.caption + m.art).join()).not.toMatch(singular);
  });
});

describe('the drawing', () => {
  const extremes = [start, [1, 1, 1, 1], [MOST, MOST, 1, MOST], [1, MOST, 1, 1], [MOST, 1, 1, 1], [1, 1, 1, MOST]];
  const bars = (stage: Stage, p: number[]) => [...drawing(sets[0]!, stage, p).matchAll(/<rect x="([^"]+)" y="[^"]+" width="([^"]+)" height="9"/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
  it('stays inside its frame at every setting', () => {
    for (const s of sets) for (const p of [...extremes, right(s)]) for (const stage of stages) {
      const art = drawing(s, stage, p, true);
      expect(outside(corners(art), SIZE)).toEqual([]);
      expect(art + spoken(s, stage, p) + guess(s, stage, p).words).not.toMatch(broken);
    }
  });
  it('draws every gem at every stage', () => {
    // A pearl is one circle. Other gems are two polygons.
    for (const s of sets) for (const stage of stages) {
      const art = drawing(s, stage, start);
      expect([...art.matchAll(/<circle/g)]).toHaveLength(s[2]!);
      expect([...art.matchAll(/<polygon/g)]).toHaveLength(2 * (s[0]! + s[1]! + s[3]!));
    }
  });
  it('moves twelve gifts, then four sets, and only when a button is pressed', () => {
    expect(stages.map((stage) => [...drawing(sets[0]!, stage, start, true).matchAll(/class="gift"/g)].length)).toEqual([0, 12, 4, 4]);
    for (const stage of stages) expect(drawing(sets[0]!, stage, start)).not.toContain('class="gift"');
  });
  it('shows only what is left when the sets are aside: 40, 60, 96 and 10 at the start', () => {
    expect([...drawing(sets[0]!, 'aside', start).matchAll(/worth <tspan[^>]*>(\d+)/g)].map((m) => Number(m[1]))).toEqual([40, 60, 96, 10]);
    const wide = bars('aside', start).map(([, w]) => w);
    [40, 60, 96, 10].forEach((n, i) => expect(wide[i]! / wide[2]!).toBeCloseTo(n / 96, 9));
  });
  it('makes the bars one length only when the guess is right', () => {
    const lengths = (stage: Stage, p: number[]) => new Set(bars(stage, p).filter((_, i) => stage === 'aside' || i % 2).map(([x, w]) => (x + w).toFixed(6))).size;
    for (const stage of ['aside', 'back'] as const) expect([lengths(stage, [24, 16, 1, 96]), lengths(stage, [24, 16, 1, 95])]).toEqual([1, 2]);
  });
});

describe('the method', () => {
  it('stays inside its figure for every set', () => {
    for (const s of sets) {
      expect(method(s)).toHaveLength(STEPS);
      for (const { art, caption } of method(s)) { expect(outside(corners(art), FIGURE)).toEqual([]); expect(art + caption).not.toMatch(broken); }
    }
  });
  it('entry 100: says the printed numbers in the order of the book', () => {
    const said = method(sets[0]!).map((m) => words(m.caption));
    expect(said[0]).toContain('leaves 4, 6, 96 and 1.');
    expect(said[1]).toContain('So the 4 rubies together are worth as much as the 6 sapphires, the 96 pearls or the 1 diamond.');
    expect(said[2]).toContain('The book takes 96');
    expect(said[2]).toContain('24, 16, 1 and 96. Each stock, with its set, is worth 233.');
    expect(said[3]).toContain('= 2304');
    expect(said[3]).toContain('576, 384, 24 and 2304. All are 24 times as much as before, so the stocks are still equal, at 5592. Any number can take the place of 96, because only the ratio of the prices is fixed.');
  });
  it('does not credit the book with our numbers', () => expect(method(sets[1]!).map((m) => m.caption).join()).not.toContain('book'));
});
